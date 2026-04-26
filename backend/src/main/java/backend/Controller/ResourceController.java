package backend.Controller;

import backend.Dto.Resource.ResourceRequest;
import backend.Dto.Resource.ResourceResponse;
import backend.Dto.Resource.ResourceStatusUpdateRequest;
import backend.Model.ResourceModel;
import backend.Model.ResourceStatus;
import backend.Model.ResourceType;
import backend.Model.UserModel;
import backend.Model.UserRole;
import backend.Repository.ResourceRepository;
import backend.Repository.UserRepository;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalTime;
import java.time.format.DateTimeParseException;
import java.util.List;

@RestController
@CrossOrigin(
    originPatterns = {"http://localhost:*", "http://127.0.0.1:*"},
        allowedHeaders = "*",
        methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.PATCH, RequestMethod.DELETE, RequestMethod.OPTIONS}
)
public class ResourceController {

    private final ResourceRepository resourceRepository;
    private final UserRepository userRepository;

    public ResourceController(ResourceRepository resourceRepository, UserRepository userRepository) {
        this.resourceRepository = resourceRepository;
        this.userRepository = userRepository;
    }

    @PostMapping("/resources")
    public ResourceResponse create(@RequestParam("adminUserId") Long adminUserId, @RequestBody ResourceRequest req) {
        requireAdmin(adminUserId);
        ResourceModel model = new ResourceModel();
        apply(model, req, true);
        ResourceModel saved = resourceRepository.save(model);
        return toResponse(saved);
    }

    @GetMapping("/resources")
    public List<ResourceResponse> list(
            @RequestParam(value = "q", required = false) String q,
            @RequestParam(value = "type", required = false) ResourceType type,
            @RequestParam(value = "minCapacity", required = false) Integer minCapacity,
            @RequestParam(value = "location", required = false) String location,
            @RequestParam(value = "status", required = false) ResourceStatus status
    ) {
        Specification<ResourceModel> spec = (root, query, cb) -> cb.conjunction();

        String qNorm = normalize(q);
        if (!isBlank(qNorm)) {
            String like = "%" + qNorm.toLowerCase() + "%";
            spec = spec.and((root, query, cb) -> cb.or(
                    cb.like(cb.lower(root.get("name")), like),
                    cb.like(cb.lower(root.get("location")), like)
            ));
        }

        if (type != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("type"), type));
        }

        if (status != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("status"), status));
        }

        String locNorm = normalize(location);
        if (!isBlank(locNorm)) {
            String like = "%" + locNorm.toLowerCase() + "%";
            spec = spec.and((root, query, cb) -> cb.like(cb.lower(root.get("location")), like));
        }

        if (minCapacity != null) {
            spec = spec.and((root, query, cb) -> cb.or(
                    cb.isNull(root.get("capacity")),
                    cb.greaterThanOrEqualTo(root.get("capacity"), minCapacity)
            ));
        }

        return resourceRepository.findAll(spec).stream().map(this::toResponse).toList();
    }

    @GetMapping("/resources/{id}")
    public ResourceResponse get(@PathVariable Long id) {
        ResourceModel model = resourceRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Resource not found"));
        return toResponse(model);
    }

    @PutMapping("/resources/{id}")
    public ResourceResponse update(
            @PathVariable Long id,
            @RequestParam("adminUserId") Long adminUserId,
            @RequestBody ResourceRequest req
    ) {
        requireAdmin(adminUserId);
        ResourceModel model = resourceRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Resource not found"));
        apply(model, req, false);
        ResourceModel saved = resourceRepository.save(model);
        return toResponse(saved);
    }

    @PatchMapping("/resources/{id}/status")
    public ResourceResponse updateStatus(
            @PathVariable Long id,
            @RequestParam("adminUserId") Long adminUserId,
            @RequestBody ResourceStatusUpdateRequest req
    ) {
        requireAdmin(adminUserId);
        if (req == null || req.getStatus() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "status is required");
        }
        ResourceModel model = resourceRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Resource not found"));
        model.setStatus(req.getStatus());
        ResourceModel saved = resourceRepository.save(model);
        return toResponse(saved);
    }

    @DeleteMapping("/resources/{id}")
    public void delete(@PathVariable Long id, @RequestParam("adminUserId") Long adminUserId) {
        requireAdmin(adminUserId);
        if (!resourceRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Resource not found");
        }
        resourceRepository.deleteById(id);
    }

    private void requireAdmin(Long adminUserId) {
        if (adminUserId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "adminUserId is required");
        }

        UserModel user = userRepository.findById(adminUserId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        boolean isAdmin = user.getRole() == UserRole.ADMIN || isAdminIdentity(user);
        if (!isAdmin) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Admin access required");
        }
    }

    private static boolean isAdminIdentity(UserModel user) {
        String u = user.getUsername() == null ? "" : user.getUsername().trim().toLowerCase();
        String e = user.getEmail() == null ? "" : user.getEmail().trim().toLowerCase();
        return "admin".equals(u) || "admin@campus.com".equals(e);
    }

    private void apply(ResourceModel model, ResourceRequest req, boolean isCreate) {
        if (req == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "body is required");
        }

        String name = normalize(req.getName());
        String location = normalize(req.getLocation());

        if (isBlank(name)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "name is required");
        }
        if (req.getType() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "type is required");
        }

        Integer capacity = req.getCapacity();
        if (capacity == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "capacity is required");
        }
        if (capacity <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "capacity must be greater than 0");
        }
        if (isBlank(location)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "location is required");
        }

        model.setName(name);
        model.setType(req.getType());
        model.setCapacity(capacity);
        model.setLocation(location);

        model.setAvailabilityStart(parseTimeOrNull(req.getAvailabilityStart()));
        model.setAvailabilityEnd(parseTimeOrNull(req.getAvailabilityEnd()));
        model.setAvailabilityDays(normalize(req.getAvailabilityDays()));

        if (req.getStatus() != null) {
            model.setStatus(req.getStatus());
        } else if (isCreate) {
            model.setStatus(ResourceStatus.ACTIVE);
        }

        if (model.getAvailabilityStart() != null && model.getAvailabilityEnd() != null) {
            if (!model.getAvailabilityEnd().isAfter(model.getAvailabilityStart())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "availabilityEnd must be after availabilityStart");
            }
        }
    }

    private ResourceResponse toResponse(ResourceModel m) {
        return new ResourceResponse(
                m.getId(),
                m.getName(),
                m.getType(),
                m.getCapacity(),
                m.getLocation(),
                m.getAvailabilityStart() == null ? null : m.getAvailabilityStart().toString(),
                m.getAvailabilityEnd() == null ? null : m.getAvailabilityEnd().toString(),
                m.getAvailabilityDays(),
                m.getStatus()
        );
    }

    private static LocalTime parseTimeOrNull(String raw) {
        String val = normalize(raw);
        if (isBlank(val)) return null;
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
