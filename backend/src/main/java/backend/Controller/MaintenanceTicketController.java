package backend.Controller;

import backend.Dto.Ticket.MaintenanceTicketActionRequest;
import backend.Dto.Ticket.MaintenanceTicketResponse;
import backend.Model.*;
import backend.Repository.MaintenanceTicketRepository;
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
    private final UserRepository userRepository;

    public MaintenanceTicketController(MaintenanceTicketRepository ticketRepository, UserRepository userRepository) {
        this.ticketRepository = ticketRepository;
        this.userRepository = userRepository;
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

        if (req == null || req.getStatus() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "status is required");
        }

        MaintenanceTicketStatus next = req.getStatus();
        if (!isValidTechnicianTransition(model.getStatus(), next)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid status transition for technician: " + model.getStatus() + " → " + next);
        }

        model.setStatus(next);
        model.setUpdatedAt(Instant.now());
        return toResponse(ticketRepository.save(model));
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

        if (req == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "body is required");
        }

        String reply = normalize(req.getAdminReply());
        if (reply != null && reply.length() > 1000) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "adminReply is too long");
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
        boolean isAdmin = "admin".equals(u) || "admin@campus.com".equals(e);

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
