package backend.Controller;

import backend.Dto.Booking.BookingCreateRequest;
import backend.Dto.Booking.BookingDecisionRequest;
import backend.Dto.Booking.BookingResponse;
import backend.Model.BookingModel;
import backend.Model.BookingStatus;
import backend.Model.NotificationModel;
import backend.Model.UserModel;
import backend.Model.ResourceModel;
import backend.Repository.BookingRepository;
import backend.Repository.NotificationRepository;
import backend.Repository.ResourceRepository;
import backend.Repository.UserRepository;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeParseException;
import java.util.List;

@RestController  
@CrossOrigin(
    originPatterns = {"http://localhost:*", "http://127.0.0.1:*"},
        allowedHeaders = "*",
        methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.PATCH, RequestMethod.DELETE, RequestMethod.OPTIONS}
) //  To create REST APIs that return data in JSON format
public class BookingController {

    private final BookingRepository bookingRepository;
    private final ResourceRepository resourceRepository;
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;

    public BookingController(BookingRepository bookingRepository, ResourceRepository resourceRepository, UserRepository userRepository, NotificationRepository notificationRepository) {
        this.bookingRepository = bookingRepository;
        this.resourceRepository = resourceRepository;
        this.userRepository = userRepository;
        this.notificationRepository = notificationRepository;
    }

    
    @PostMapping("/bookings")
    public BookingResponse create(@RequestBody BookingCreateRequest req) {
        if (req == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "body is required");
        }
        if (req.getResourceId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "resourceId is required");
        } // Users request booking
        if (req.getUserId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "userId is required");
        }

        LocalDate date = parseDate(req.getDate());
        LocalTime start = parseTime(req.getStartTime());
        LocalTime end = parseTime(req.getEndTime());

        if (!end.isAfter(start)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "endTime must be after startTime");
        }

        ResourceModel resource = resourceRepository.findById(req.getResourceId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Resource not found"));

        UserModel user = userRepository.findById(req.getUserId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        
        boolean hasConflict = bookingRepository.count(conflictSpec(resource.getId(), date, start, end)) > 0;
        if (hasConflict) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Scheduling conflict: resource already booked in that time range");
        }
        // Prevent conflicts with APPROVED bookings for same resource.
        BookingModel model = new BookingModel();
        model.setResource(resource);
        model.setUser(user);
        model.setDate(date);
        model.setStartTime(start);
        model.setEndTime(end);
        model.setPurpose(normalize(req.getPurpose()));
        model.setExpectedAttendees(req.getExpectedAttendees());
        model.setStatus(BookingStatus.PENDING);
        model.setDecisionReason(null);

        BookingModel saved = bookingRepository.save(model);
        return toResponse(saved);
    }

   
    @GetMapping("/bookings")
    public List<BookingResponse> list(
            @RequestParam(value = "admin", required = false, defaultValue = "false") boolean admin,
            @RequestParam(value = "userId", required = false) Long userId,
            @RequestParam(value = "resourceId", required = false) Long resourceId,
            @RequestParam(value = "status", required = false) BookingStatus status,
            @RequestParam(value = "date", required = false) String date
            
             // List bookings. If admin=true, show all; otherwise require userId and show own.
    ) {
        if (!admin && userId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "userId is required for non-admin view");
        }

        Specification<BookingModel> spec = (root, query, cb) -> cb.conjunction();

        if (!admin) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("user").get("id"), userId));
        } else {
            // Very simple admin gate: userId must be provided and be the seeded admin, otherwise reject.
            // NOTE: This is NOT secure auth; it matches the current project approach.
            if (userId == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "userId is required for admin view");
            }
            UserModel user = userRepository.findById(userId)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
            String u = user.getUsername() == null ? "" : user.getUsername().trim().toLowerCase();
            String e = user.getEmail() == null ? "" : user.getEmail().trim().toLowerCase();
            boolean isAdmin = "admin".equals(u) || "admin@campus.com".equals(e);
            if (!isAdmin) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Admin access required");
            }
        }

        if (resourceId != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("resource").get("id"), resourceId));
        }

        if (status != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("status"), status));
        }

        if (!isBlank(date)) {
            LocalDate d = parseDate(date);
            spec = spec.and((root, query, cb) -> cb.equal(root.get("date"), d));
        }

        return bookingRepository.findAll(spec).stream().map(this::toResponse).toList();
    }

    @PatchMapping("/bookings/{id}/approve")
    public BookingResponse approve(@PathVariable Long id, @RequestParam("adminUserId") Long adminUserId) {
        requireAdmin(adminUserId);

        BookingModel model = bookingRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Booking not found"));

        if (model.getStatus() != BookingStatus.PENDING) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only PENDING bookings can be approved");
        }

        // Re-check conflicts right before approval
        boolean hasConflict = bookingRepository.count(conflictSpec(model.getResource().getId(), model.getDate(), model.getStartTime(), model.getEndTime(), model.getId())) > 0;
        if (hasConflict) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Scheduling conflict: another approved booking overlaps");
        }

        model.setStatus(BookingStatus.APPROVED);
        model.setDecisionReason(null);

        BookingModel saved = bookingRepository.save(model);
        createNotification(
                saved.getUser(),
                "BOOKING_APPROVED",
                "Your booking request for " + saved.getResource().getName() + " on " + saved.getDate() + " (" + saved.getStartTime() + "–" + saved.getEndTime() + ") was approved.",
                "BOOKING",
                saved.getId()
        );

        return toResponse(saved);
    }

    @PatchMapping("/bookings/{id}/reject")
    public BookingResponse reject(@PathVariable Long id, @RequestParam("adminUserId") Long adminUserId, @RequestBody BookingDecisionRequest req) {
        requireAdmin(adminUserId);

        BookingModel model = bookingRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Booking not found"));

        if (model.getStatus() != BookingStatus.PENDING) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only PENDING bookings can be rejected");
        }

        String reason = req == null ? null : normalize(req.getReason());
        if (isBlank(reason)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "reason is required");
        }

        model.setStatus(BookingStatus.REJECTED);
        model.setDecisionReason(reason);

        BookingModel saved = bookingRepository.save(model);
        createNotification(
                saved.getUser(),
                "BOOKING_REJECTED",
                "Your booking request for " + saved.getResource().getName() + " on " + saved.getDate() + " (" + saved.getStartTime() + "–" + saved.getEndTime() + ") was rejected." + (isBlank(reason) ? "" : (" Reason: " + reason)),
                "BOOKING",
                saved.getId()
        );

        return toResponse(saved);
    }

    @PatchMapping("/bookings/{id}/cancel")
    public BookingResponse cancel(@PathVariable Long id, @RequestParam("userId") Long userId) {
        BookingModel model = bookingRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Booking not found"));

        if (model.getStatus() != BookingStatus.APPROVED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only APPROVED bookings can be cancelled");
        }

        if (!model.getUser().getId().equals(userId)) {
            // Allow admin to cancel too
            if (!isAdminUserId(userId)) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not allowed");
            }
        }

        model.setStatus(BookingStatus.CANCELLED);
        model.setDecisionReason(null);
        return toResponse(bookingRepository.save(model));
    }

    private Specification<BookingModel> conflictSpec(Long resourceId, LocalDate date, LocalTime start, LocalTime end) {
        return conflictSpec(resourceId, date, start, end, null);
    }

    private Specification<BookingModel> conflictSpec(Long resourceId, LocalDate date, LocalTime start, LocalTime end, Long excludeBookingId) {
        return (root, query, cb) -> {
            var p = cb.conjunction();
            p = cb.and(p, cb.equal(root.get("resource").get("id"), resourceId));
            p = cb.and(p, cb.equal(root.get("date"), date));
            p = cb.and(p, cb.equal(root.get("status"), BookingStatus.APPROVED));

            // overlap: start < existingEnd AND end > existingStart
            p = cb.and(p, cb.lessThan(root.get("startTime"), end));
            p = cb.and(p, cb.greaterThan(root.get("endTime"), start));

            if (excludeBookingId != null) {
                p = cb.and(p, cb.notEqual(root.get("id"), excludeBookingId));
            }

            return p;
        };
    }

    private BookingResponse toResponse(BookingModel b) {
        return new BookingResponse(
                b.getId(),
                b.getResource().getId(),
                b.getResource().getName(),
                b.getResource().getLocation(),
                b.getUser().getId(),
                b.getUser().getUsername(),
                b.getUser().getEmail(),
                b.getDate().toString(),
                b.getStartTime().toString(),
                b.getEndTime().toString(),
                b.getPurpose(),
                b.getExpectedAttendees(),
                b.getStatus(),
                b.getDecisionReason()
        );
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

    private void requireAdmin(Long adminUserId) {
        if (adminUserId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "adminUserId is required");
        }
        if (!isAdminUserId(adminUserId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Admin access required");
        }
    }

    private boolean isAdminUserId(Long userId) {
        if (userId == null) return false;
        UserModel user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        String u = user.getUsername() == null ? "" : user.getUsername().trim().toLowerCase();
        String e = user.getEmail() == null ? "" : user.getEmail().trim().toLowerCase();
        return "admin".equals(u) || "admin@campus.com".equals(e);
    }

    private static LocalDate parseDate(String raw) {
        String val = normalize(raw);
        if (isBlank(val)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "date is required (YYYY-MM-DD)");
        }
        try {
            return LocalDate.parse(val);
        } catch (DateTimeParseException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid date format (expected YYYY-MM-DD)");
        }
    }

    private static LocalTime parseTime(String raw) {
        String val = normalize(raw);
        if (isBlank(val)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "startTime/endTime are required (HH:mm)");
        }
        try {
            return LocalTime.parse(val);
        } catch (DateTimeParseException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid time format (expected HH:mm)");
        }
    }

    private static boolean isBlank(String s) {
        return s == null || s.trim().isEmpty();
    }

    private static String normalize(String s) {
        return s == null ? null : s.trim();
    }
}
