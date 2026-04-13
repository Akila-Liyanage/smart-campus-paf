package backend.Controller;

import backend.Dto.AuthResponse;
import backend.Dto.CreateTechnicianRequest;
import backend.Dto.LoginRequest;
import backend.Dto.RegisterRequest;
import backend.Dto.UserResponse;
import backend.Model.UserModel;
import backend.Model.UserRole;
import backend.Repository.UserRepository;
import backend.Util.PasswordUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@CrossOrigin(
    originPatterns = {"http://localhost:*", "http://127.0.0.1:*"},
        allowedHeaders = "*",
        methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.DELETE, RequestMethod.OPTIONS}
)
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/register")
    public AuthResponse register(@RequestBody RegisterRequest req) {
        String username = normalize(req.getUsername());
        String email = normalize(req.getEmail());
        String password = req.getPassword();

        if (isBlank(username) || isBlank(email) || isBlank(password)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "username, email and password are required");
        }

        if (userRepository.findByUsername(username).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Username already exists");
        }

        if (userRepository.findByEmail(email).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already exists");
        }

        UserModel user = new UserModel();
        user.setUsername(username);
        user.setEmail(email);
        user.setPasswordHash(PasswordUtil.sha256(password));
        user.setRole(UserRole.USER);

        UserModel saved = userRepository.save(user);
        System.out.println("Registered user saved: id=" + saved.getId() + ", username=" + saved.getUsername() + ", email=" + saved.getEmail());
        return new AuthResponse(true, "Registered successfully", saved.getId(), saved.getUsername(), saved.getEmail(), roleForResponse(saved));
    }

    @GetMapping("/admin/technicians")
    public List<UserResponse> listTechnicians(@RequestParam("adminUserId") Long adminUserId) {
        requireAdmin(adminUserId);
        return userRepository.findByRole(UserRole.TECHNICIAN)
                .stream()
                .map(u -> new UserResponse(u.getId(), u.getUsername(), u.getEmail()))
                .collect(Collectors.toList());
    }

    @PostMapping("/admin/technicians")
    public UserResponse createTechnician(
            @RequestParam("adminUserId") Long adminUserId,
            @RequestBody CreateTechnicianRequest req
    ) {
        requireAdmin(adminUserId);

        if (req == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "body is required");
        }

        String username = normalize(req.getUsername());
        String email = normalize(req.getEmail());
        String password = req.getPassword();

        if (isBlank(username) || isBlank(email) || isBlank(password)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "username, email and password are required");
        }

        if (userRepository.findByUsername(username).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Username already exists");
        }

        if (userRepository.findByEmail(email).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already exists");
        }

        UserModel tech = new UserModel();
        tech.setUsername(username);
        tech.setEmail(email);
        tech.setPasswordHash(PasswordUtil.sha256(password));
        tech.setRole(UserRole.TECHNICIAN);

        UserModel saved = userRepository.save(tech);
        return new UserResponse(saved.getId(), saved.getUsername(), saved.getEmail());
    }

    @GetMapping("/users")
    public List<UserResponse> users() {
        return userRepository.findAll()
                .stream()
                .map(u -> new UserResponse(u.getId(), u.getUsername(), u.getEmail()))
                .collect(Collectors.toList());
    }

    @PostMapping("/login")
    public AuthResponse login(@RequestBody LoginRequest req) {
        String usernameOrEmail = normalize(req.getUsernameOrEmail());
        String password = req.getPassword();

        if (isBlank(usernameOrEmail) || isBlank(password)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "usernameOrEmail and password are required");
        }

        Optional<UserModel> userOpt = usernameOrEmail.contains("@")
                ? userRepository.findByEmail(usernameOrEmail)
                : userRepository.findByUsername(usernameOrEmail);

        UserModel user = userOpt.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));

        String candidateHash = PasswordUtil.sha256(password);
        if (user.getPasswordHash() == null || !user.getPasswordHash().equals(candidateHash)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
        }

        return new AuthResponse(true, "Login successful", user.getId(), user.getUsername(), user.getEmail(), roleForResponse(user));
    }

    private void requireAdmin(Long adminUserId) {
        if (adminUserId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "adminUserId is required");
        }

        UserModel user = userRepository.findById(adminUserId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        if (!isAdminIdentity(user)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Admin access required");
        }
    }

    private static boolean isAdminIdentity(UserModel user) {
        String u = user.getUsername() == null ? "" : user.getUsername().trim().toLowerCase();
        String e = user.getEmail() == null ? "" : user.getEmail().trim().toLowerCase();
        return "admin".equals(u) || "admin@campus.com".equals(e);
    }

    private static UserRole roleForResponse(UserModel user) {
        if (user == null) return UserRole.USER;
        if (isAdminIdentity(user)) return UserRole.ADMIN;
        return user.getRole() == null ? UserRole.USER : user.getRole();
    }

    private static boolean isBlank(String s) {
        return s == null || s.trim().isEmpty();
    }

    private static String normalize(String s) {
        return s == null ? null : s.trim();
    }
}
