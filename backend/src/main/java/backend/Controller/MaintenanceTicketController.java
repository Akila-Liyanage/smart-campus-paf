package backend.Controller;

import backend.Dto.Ticket.MaintenanceTicketActionRequest;
import backend.Dto.Ticket.MaintenanceTicketCommentCreateRequest;
import backend.Dto.Ticket.MaintenanceTicketCommentResponse;
import backend.Dto.Ticket.MaintenanceTicketCommentUpdateRequest;
import backend.Dto.Ticket.MaintenanceTicketResponse;
import backend.Model.*;
import backend.Repository.MaintenanceTicketCommentRepository;
import backend.Repository.MaintenanceTicketRepository;
import backend.Repository.NotificationRepository;
import backend.Repository.UserRepository;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.Instant;
import java.util.List;

@RestController
@CrossOrigin(
    originPatterns = {"http://localhost:*", "http://127.0.0.1:*"},
        allowedHeaders = "*",
        methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.PATCH, RequestMethod.DELETE, RequestMethod.OPTIONS}
)
public class MaintenanceTicketController {

    private final MaintenanceTicketRepository ticketRepository;
    private final MaintenanceTicketCommentRepository commentRepository;
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;

    public MaintenanceTicketController(MaintenanceTicketRepository ticketRepository, MaintenanceTicketCommentRepository commentRepository, UserRepository userRepository, NotificationRepository notificationRepository) {
        this.ticketRepository = ticketRepository;
        this.commentRepository = commentRepository;
        this.userRepository = userRepository;
        this.notificationRepository = notificationRepository;
    }

    // Users create tickets (multipart, optional photo)
    @PostMapping(value = "/maintenance-tickets", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public MaintenanceTicketResponse create(
            @RequestParam("userId") Long userId,
            @RequestParam("category") MaintenanceCategory category,
            @RequestParam("priority") MaintenancePriority priority,
            @RequestParam("resourceLocation") String resourceLocation,
            @RequestParam("contactNumber") String contactNumber,
            @RequestParam("description") String description,
            @RequestPart(value = "photo", required = false) MultipartFile photo
    ) {
        if (userId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "userId is required");
        }

        UserModel user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        String location = normalize(resourceLocation);
        String contact = normalize(contactNumber);
        String desc = normalize(description);

        if (isBlank(location)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "resourceLocation is required");
        }
        if (isBlank(contact)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "contactNumber is required");
        }
        if (!isValidPhone(contact)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid contactNumber (expected 9–15 digits)");
        }
        if (isBlank(desc)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "description is required");
        }

        Instant now = Instant.now();

        MaintenanceTicketModel model = new MaintenanceTicketModel();
        model.setUser(user);
        model.setCategory(category);
        model.setPriority(priority);
        model.setStatus(MaintenanceTicketStatus.OPEN);
        model.setResourceLocation(location);
        model.setContactNumber(normalizePhone(contact));
        model.setDescription(desc);
        model.setAdminReply(null);
        model.setAssignedTechnician(null);
        model.setResolutionNotes(null);
        model.setPhotoPath(null);
        model.setPhotoOriginalName(null);
        model.setCreatedAt(now);
        model.setUpdatedAt(now);

        MaintenanceTicketModel saved = ticketRepository.save(model);

        if (photo != null && !photo.isEmpty()) {
            savePhoto(saved, photo);
            saved.setUpdatedAt(Instant.now());
            saved = ticketRepository.save(saved);
        }

        return toResponse(saved);
    }

    // List tickets. If admin=true, show all; otherwise require userId and show own.
    @GetMapping("/maintenance-tickets")
    public List<MaintenanceTicketResponse> list(
            @RequestParam(value = "admin", required = false, defaultValue = "false") boolean admin,
            @RequestParam(value = "technician", required = false, defaultValue = "false") boolean technician,
            @RequestParam(value = "userId", required = false) Long userId,
            @RequestParam(value = "status", required = false) MaintenanceTicketStatus status,
            @RequestParam(value = "category", required = false) MaintenanceCategory category,
            @RequestParam(value = "priority", required = false) MaintenancePriority priority
    ) {
        if (admin && technician) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose either admin=true or technician=true");
        }

        if (!admin && !technician && userId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "userId is required for non-admin view");
        }

        Specification<MaintenanceTicketModel> spec = (root, query, cb) -> cb.conjunction();

        if (!admin && !technician) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("user").get("id"), userId));
        } else if (admin) {
            if (userId == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "userId is required for admin view");
            }
            requireAdmin(userId);
        } else {
            if (userId == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "userId is required for technician view");
            }
            requireTechnician(userId);
            spec = spec.and((root, query, cb) -> cb.equal(root.get("assignedTechnician").get("id"), userId));
        }

        if (status != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("status"), status));
        }
        if (category != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("category"), category));
        }
        if (priority != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("priority"), priority));
        }

        return ticketRepository.findAll(spec).stream().map(this::toResponse).toList();
    }

    // Technician updates ticket (status only, limited transitions)
    @PatchMapping("/maintenance-tickets/{id}/technician")
    public MaintenanceTicketResponse technicianUpdate(
            @PathVariable Long id,
            @RequestParam("technicianUserId") Long technicianUserId,
            @RequestBody MaintenanceTicketActionRequest req
    ) {
        requireTechnician(technicianUserId);

        MaintenanceTicketModel model = ticketRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ticket not found"));
        MaintenanceTicketStatus prevStatus = model.getStatus();

        if (model.getAssignedTechnician() == null || model.getAssignedTechnician().getId() == null) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Ticket is not assigned to a technician");
        }
        if (!model.getAssignedTechnician().getId().equals(technicianUserId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Ticket is assigned to another technician");
        }

        if (req == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "body is required");
        }

        String notes = normalize(req.getResolutionNotes());
        if (notes != null && notes.length() > 2000) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "resolutionNotes is too long");
        }
        if (req.getResolutionNotes() != null) {
            model.setResolutionNotes(notes);
        }

        if (req.getStatus() != null) {
            MaintenanceTicketStatus next = req.getStatus();
            if (!isValidTechnicianTransition(model.getStatus(), next)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid status transition for technician: " + model.getStatus() + " → " + next);
            }
            model.setStatus(next);
        }

        if (req.getStatus() == null && req.getResolutionNotes() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "status or resolutionNotes is required");
        }

        model.setUpdatedAt(Instant.now());
        MaintenanceTicketModel saved = ticketRepository.save(model);

        if (prevStatus != null && saved.getStatus() != null && prevStatus != saved.getStatus()) {
            createNotification(
                    saved.getUser(),
                    "TICKET_STATUS_CHANGED",
                    "Your maintenance ticket #" + saved.getId() + " status changed to " + saved.getStatus() + ".",
                    "TICKET",
                    saved.getId()
            );
        }

        return toResponse(saved);
    }

    // Admin updates ticket (status and/or reply)
    @PatchMapping("/maintenance-tickets/{id}")
    public MaintenanceTicketResponse adminUpdate(
            @PathVariable Long id,
            @RequestParam("adminUserId") Long adminUserId,
            @RequestBody MaintenanceTicketActionRequest req
    ) {
        requireAdmin(adminUserId);

        MaintenanceTicketModel model = ticketRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ticket not found"));
        MaintenanceTicketStatus prevStatus = model.getStatus();

        if (req == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "body is required");
        }

        String reply = normalize(req.getAdminReply());
        if (reply != null && reply.length() > 1000) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "adminReply is too long");
        }

        String notes = normalize(req.getResolutionNotes());
        if (notes != null && notes.length() > 2000) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "resolutionNotes is too long");
        }

        if (req.getStatus() != null) {
            MaintenanceTicketStatus next = req.getStatus();
            if (!isValidTransition(model.getStatus(), next)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid status transition: " + model.getStatus() + " → " + next);
            }
            model.setStatus(next);
        }

        if (reply != null) {
            model.setAdminReply(reply);
        }

        if (req.getResolutionNotes() != null) {
            model.setResolutionNotes(notes);
        }

        model.setUpdatedAt(Instant.now());
        MaintenanceTicketModel saved = ticketRepository.save(model);

        if (prevStatus != null && saved.getStatus() != null && prevStatus != saved.getStatus()) {
            createNotification(
                    saved.getUser(),
                    "TICKET_STATUS_CHANGED",
                    "Your maintenance ticket #" + saved.getId() + " status changed to " + saved.getStatus() + ".",
                    "TICKET",
                    saved.getId()
            );
        }

        return toResponse(saved);
    }

    // Admin assigns a technician to a ticket
    @PatchMapping("/maintenance-tickets/{id}/assign")
    public MaintenanceTicketResponse assignTechnician(
            @PathVariable Long id,
            @RequestParam("adminUserId") Long adminUserId,
            @RequestParam("technicianUserId") Long technicianUserId
    ) {
        requireAdmin(adminUserId);

        if (technicianUserId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "technicianUserId is required");
        }

        UserModel tech = userRepository.findById(technicianUserId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Technician not found"));
        if (tech.getRole() != UserRole.TECHNICIAN) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "User is not a technician");
        }

        MaintenanceTicketModel model = ticketRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ticket not found"));

        model.setAssignedTechnician(tech);
        model.setUpdatedAt(Instant.now());
        return toResponse(ticketRepository.save(model));
    }

    // Download/view ticket photo
    @GetMapping("/maintenance-tickets/{id}/photo")
    public ResponseEntity<Resource> photo(@PathVariable Long id) {
        MaintenanceTicketModel model = ticketRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ticket not found"));

        if (isBlank(model.getPhotoPath())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "No photo attached");
        }

        Path path = Paths.get(model.getPhotoPath());
        if (!Files.exists(path)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Photo file not found");
        }

        Resource resource;
        try {
            resource = new UrlResource(path.toUri());
        } catch (MalformedURLException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Invalid photo URL");
        }

        String contentType;
        try {
            contentType = Files.probeContentType(path);
        } catch (IOException e) {
            contentType = null;
        }
        if (isBlank(contentType)) {
            contentType = MediaType.APPLICATION_OCTET_STREAM_VALUE;
        }

        String originalName = model.getPhotoOriginalName();
        String downloadName = isBlank(originalName) ? ("ticket-" + model.getId() + "-photo") : originalName;

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType))
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + downloadName.replaceAll("\\\"", "") + "\"")
                .body(resource);
    }

    // List comments for a ticket (ticket owner, assigned technician, or admin)
    @GetMapping("/maintenance-tickets/{id}/comments")
    public List<MaintenanceTicketCommentResponse> listComments(
            @PathVariable Long id,
            @RequestParam("userId") Long userId
    ) {
        MaintenanceTicketModel ticket = ticketRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ticket not found"));

        UserModel viewer = requireUser(userId);
        requireTicketAccess(ticket, viewer);

        return commentRepository.findByTicketIdOrderByCreatedAtAsc(id)
                .stream()
                .map(this::toCommentResponse)
                .toList();
    }

    // Add a comment (ticket owner, assigned technician, or admin)
    @PostMapping("/maintenance-tickets/{id}/comments")
    public MaintenanceTicketCommentResponse addComment(
            @PathVariable Long id,
            @RequestParam("userId") Long userId,
            @RequestBody MaintenanceTicketCommentCreateRequest req
    ) {
        MaintenanceTicketModel ticket = ticketRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ticket not found"));

        UserModel author = requireUser(userId);
        requireTicketAccess(ticket, author);

        if (req == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "body is required");
        }

        String body = normalize(req.getBody());
        if (isBlank(body)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "body is required");
        }
        if (body.length() > 2000) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "body is too long");
        }

        Instant now = Instant.now();
        MaintenanceTicketCommentModel c = new MaintenanceTicketCommentModel();
        c.setTicket(ticket);
        c.setAuthor(author);
        c.setBody(body);
        c.setCreatedAt(now);
        c.setUpdatedAt(now);

        MaintenanceTicketCommentModel saved = commentRepository.save(c);

        UserModel owner = ticket.getUser();
        if (owner != null && owner.getId() != null && author.getId() != null && !owner.getId().equals(author.getId())) {
            createNotification(
                    owner,
                    "TICKET_COMMENT",
                    "New comment on your maintenance ticket #" + ticket.getId() + ".",
                    "TICKET",
                    ticket.getId()
            );
        }

        return toCommentResponse(saved);
    }

    // Edit a comment (owner or admin)
    @PutMapping("/maintenance-tickets/{ticketId}/comments/{commentId}")
    public MaintenanceTicketCommentResponse updateComment(
            @PathVariable Long ticketId,
            @PathVariable Long commentId,
            @RequestParam("userId") Long userId,
            @RequestBody MaintenanceTicketCommentUpdateRequest req
    ) {
        MaintenanceTicketModel ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ticket not found"));

        UserModel viewer = requireUser(userId);
        requireTicketAccess(ticket, viewer);

        MaintenanceTicketCommentModel comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Comment not found"));

        if (comment.getTicket() == null || comment.getTicket().getId() == null || !comment.getTicket().getId().equals(ticketId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Comment does not belong to this ticket");
        }

        if (!isAdminUser(viewer) && (comment.getAuthor() == null || comment.getAuthor().getId() == null || !comment.getAuthor().getId().equals(userId))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only edit your own comments");
        }

        if (req == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "body is required");
        }

        String body = normalize(req.getBody());
        if (isBlank(body)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "body is required");
        }
        if (body.length() > 2000) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "body is too long");
        }

        comment.setBody(body);
        comment.setUpdatedAt(Instant.now());
        return toCommentResponse(commentRepository.save(comment));
    }

    // Delete a comment (owner or admin)
    @DeleteMapping("/maintenance-tickets/{ticketId}/comments/{commentId}")
    public ResponseEntity<Void> deleteComment(
            @PathVariable Long ticketId,
            @PathVariable Long commentId,
            @RequestParam("userId") Long userId
    ) {
        MaintenanceTicketModel ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ticket not found"));

        UserModel viewer = requireUser(userId);
        requireTicketAccess(ticket, viewer);

        MaintenanceTicketCommentModel comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Comment not found"));

        if (comment.getTicket() == null || comment.getTicket().getId() == null || !comment.getTicket().getId().equals(ticketId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Comment does not belong to this ticket");
        }

        if (!isAdminUser(viewer) && (comment.getAuthor() == null || comment.getAuthor().getId() == null || !comment.getAuthor().getId().equals(userId))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only delete your own comments");
        }

        commentRepository.delete(comment);
        return ResponseEntity.noContent().build();
    }

    private void createNotification(UserModel user, String type, String message, String entityType, Long entityId) {
        if (user == null || user.getId() == null) return;

        String t = normalize(type);
        if (isBlank(t)) t = "INFO";

        String msg = normalize(message);
        if (msg == null) msg = "";
        if (msg.length() > 500) {
            msg = msg.substring(0, 497) + "...";
        }

        NotificationModel n = new NotificationModel();
        n.setUser(user);
        n.setType(t);
        n.setMessage(msg);
        n.setRead(false);
        n.setEntityType(normalize(entityType));
        n.setEntityId(entityId);
        n.setCreatedAt(Instant.now());
        notificationRepository.save(n);
    }

    private void savePhoto(MaintenanceTicketModel model, MultipartFile photo) {
        Path dir = ensureUploadDir();

        String original = photo.getOriginalFilename();
        String ext = safeExt(original);
        String fileName = "ticket_" + model.getId() + "_" + System.currentTimeMillis() + ext;

        Path dest = dir.resolve(fileName).normalize();
        if (!dest.startsWith(dir)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid photo filename");
        }

        try {
            photo.transferTo(dest.toFile());
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to save photo");
        }

        model.setPhotoPath(dest.toAbsolutePath().toString());
        model.setPhotoOriginalName(original == null ? null : original.trim());
    }

    private Path ensureUploadDir() {
        Path dir = Paths.get("uploads", "maintenance-tickets").toAbsolutePath().normalize();
        try {
            Files.createDirectories(dir);
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to create upload directory");
        }
        return dir;
    }

    private boolean isValidTransition(MaintenanceTicketStatus from, MaintenanceTicketStatus to) {
        if (from == null || to == null) return false;
        if (from == to) return true;

        return switch (from) {
            case OPEN -> to == MaintenanceTicketStatus.IN_PROGRESS || to == MaintenanceTicketStatus.REJECTED;
            case IN_PROGRESS -> to == MaintenanceTicketStatus.RESOLVED || to == MaintenanceTicketStatus.REJECTED;
            case RESOLVED -> to == MaintenanceTicketStatus.CLOSED;
            case CLOSED, REJECTED -> false;
        };
    }

    private void requireAdmin(Long adminUserId) {
        if (adminUserId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "adminUserId is required");
        }

        UserModel user = userRepository.findById(adminUserId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        String u = user.getUsername() == null ? "" : user.getUsername().trim().toLowerCase();
        String e = user.getEmail() == null ? "" : user.getEmail().trim().toLowerCase();
        boolean isAdmin = user.getRole() == UserRole.ADMIN || "admin".equals(u) || "admin@campus.com".equals(e);

        if (!isAdmin) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Admin access required");
        }
    }

    private void requireTechnician(Long technicianUserId) {
        if (technicianUserId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "technicianUserId is required");
        }

        UserModel user = userRepository.findById(technicianUserId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        if (user.getRole() != UserRole.TECHNICIAN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Technician access required");
        }
    }

    private UserModel requireUser(Long userId) {
        if (userId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "userId is required");
        }
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }

    private boolean isAdminUser(UserModel user) {
        if (user == null) return false;
        if (user.getRole() == UserRole.ADMIN) return true;
        String u = user.getUsername() == null ? "" : user.getUsername().trim().toLowerCase();
        String e = user.getEmail() == null ? "" : user.getEmail().trim().toLowerCase();
        return "admin".equals(u) || "admin@campus.com".equals(e);
    }

    private void requireTicketAccess(MaintenanceTicketModel ticket, UserModel viewer) {
        if (ticket == null || viewer == null || viewer.getId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid request");
        }

        if (isAdminUser(viewer)) return;
        if (ticket.getUser() != null && ticket.getUser().getId() != null && ticket.getUser().getId().equals(viewer.getId())) return;
        if (ticket.getAssignedTechnician() != null && ticket.getAssignedTechnician().getId() != null && ticket.getAssignedTechnician().getId().equals(viewer.getId())) return;

        throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied");
    }

    private MaintenanceTicketCommentResponse toCommentResponse(MaintenanceTicketCommentModel c) {
        Long ticketId = c.getTicket() == null ? null : c.getTicket().getId();
        UserModel author = c.getAuthor();
        Long authorId = author == null ? null : author.getId();
        String authorName = author == null ? null : author.getUsername();
        String authorEmail = author == null ? null : author.getEmail();

        return new MaintenanceTicketCommentResponse(
                c.getId(),
                ticketId,
                authorId,
                authorName,
                authorEmail,
                c.getBody(),
                c.getCreatedAt() == null ? null : c.getCreatedAt().toString(),
                c.getUpdatedAt() == null ? null : c.getUpdatedAt().toString()
        );
    }

    private boolean isValidTechnicianTransition(MaintenanceTicketStatus from, MaintenanceTicketStatus to) {
        if (from == null || to == null) return false;
        if (from == to) return true;

        return switch (from) {
            case OPEN -> to == MaintenanceTicketStatus.IN_PROGRESS;
            case IN_PROGRESS -> to == MaintenanceTicketStatus.RESOLVED;
            default -> false;
        };
    }

    private MaintenanceTicketResponse toResponse(MaintenanceTicketModel t) {
        boolean hasPhoto = !isBlank(t.getPhotoPath());
        UserModel tech = t.getAssignedTechnician();
        Long techId = tech == null ? null : tech.getId();
        String techName = tech == null ? null : tech.getUsername();
        String techEmail = tech == null ? null : tech.getEmail();
        return new MaintenanceTicketResponse(
                t.getId(),
                t.getUser().getId(),
                t.getUser().getUsername(),
                t.getUser().getEmail(),
                t.getCategory(),
                t.getPriority(),
                t.getStatus(),
                t.getResourceLocation(),
                t.getContactNumber(),
                t.getDescription(),
                t.getAdminReply(),
            techId,
            techName,
            techEmail,
            t.getResolutionNotes(),
                hasPhoto,
                t.getPhotoOriginalName(),
                t.getCreatedAt() == null ? null : t.getCreatedAt().toString(),
                t.getUpdatedAt() == null ? null : t.getUpdatedAt().toString()
        );
    }

    private static String safeExt(String fileName) {
        if (fileName == null) return "";
        String name = fileName.trim();
        int idx = name.lastIndexOf('.');
        if (idx <= 0 || idx == name.length() - 1) return "";
        String ext = name.substring(idx).toLowerCase();

        return switch (ext) {
            case ".png", ".jpg", ".jpeg", ".gif", ".webp" -> ext;
            default -> "";
        };
    }

    private static String normalizePhone(String raw) {
        String trimmed = normalize(raw);
        if (trimmed == null) return null;
        boolean hasPlus = trimmed.startsWith("+");
        String digits = trimmed.replaceAll("\\D", "");
        return hasPlus ? ("+" + digits) : digits;
    }

    private static boolean isValidPhone(String raw) {
        String trimmed = normalize(raw);
        if (isBlank(trimmed)) return false;
        String digits = trimmed.replaceAll("\\D", "");
        return digits.length() >= 9 && digits.length() <= 15;
    }

    private static boolean isBlank(String s) {
        return s == null || s.trim().isEmpty();
    }

    private static String normalize(String s) {
        return s == null ? null : s.trim();
    }
}
