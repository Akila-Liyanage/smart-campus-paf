package backend.Controller;

import backend.Dto.Notification.NotificationResponse;
import backend.Dto.Notification.UnreadCountResponse;
import backend.Model.NotificationModel;
import backend.Model.UserModel;
import backend.Repository.NotificationRepository;
import backend.Repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@CrossOrigin(
        originPatterns = {"http://localhost:*", "http://127.0.0.1:*"},
        allowedHeaders = "*",
        methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.PATCH, RequestMethod.DELETE, RequestMethod.OPTIONS}
)
public class NotificationController {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public NotificationController(NotificationRepository notificationRepository, UserRepository userRepository) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    @GetMapping("/notifications")
    public List<NotificationResponse> list(@RequestParam("userId") Long userId) {
        requireUser(userId);
        return notificationRepository.findTop50ByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @GetMapping("/notifications/unread-count")
    public UnreadCountResponse unreadCount(@RequestParam("userId") Long userId) {
        requireUser(userId);
        long unread = notificationRepository.countByUserIdAndReadFalse(userId);
        return new UnreadCountResponse(unread);
    }

    @PatchMapping("/notifications/{id}/read")
    public NotificationResponse markRead(@PathVariable Long id, @RequestParam("userId") Long userId) {
        UserModel user = requireUser(userId);

        NotificationModel n = notificationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Notification not found"));

        if (n.getUser() == null || n.getUser().getId() == null || !n.getUser().getId().equals(user.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not allowed");
        }

        if (!n.isRead()) {
            n.setRead(true);
            n = notificationRepository.save(n);
        }

        return toResponse(n);
    }

    @PatchMapping("/notifications/read-all")
    public UnreadCountResponse markAllRead(@RequestParam("userId") Long userId) {
        UserModel user = requireUser(userId);

        List<NotificationModel> items = notificationRepository.findByUserIdAndReadFalseOrderByCreatedAtDesc(user.getId());
        for (NotificationModel n : items) {
            n.setRead(true);
        }
        if (!items.isEmpty()) {
            notificationRepository.saveAll(items);
        }

        return new UnreadCountResponse(0);
    }

    private UserModel requireUser(Long userId) {
        if (userId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "userId is required");
        }
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }

    private NotificationResponse toResponse(NotificationModel n) {
        Long userId = n.getUser() == null ? null : n.getUser().getId();
        String created = n.getCreatedAt() == null ? null : n.getCreatedAt().toString();
        return new NotificationResponse(
                n.getId(),
                userId,
                n.getType(),
                n.getMessage(),
                n.isRead(),
                n.getEntityType(),
                n.getEntityId(),
                created
        );
    }
}
