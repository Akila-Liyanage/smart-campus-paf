package backend.Controller;

import backend.Dto.AuthResponse;
import backend.Dto.LoginRequest;
import backend.Dto.RegisterRequest;
import backend.Dto.UserResponse;
import backend.Model.UserModel;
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

        UserModel saved = userRepository.save(user);
        System.out.println("Registered user saved: id=" + saved.getId() + ", username=" + saved.getUsername() + ", email=" + saved.getEmail());
        return new AuthResponse(true, "Registered successfully", saved.getId(), saved.getUsername(), saved.getEmail());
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

        return new AuthResponse(true, "Login successful", user.getId(), user.getUsername(), user.getEmail());
    }

    private static boolean isBlank(String s) {
        return s == null || s.trim().isEmpty();
    }

    private static String normalize(String s) {
        return s == null ? null : s.trim();
    }
}
