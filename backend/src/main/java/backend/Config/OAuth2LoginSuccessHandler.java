package backend.Config;

import backend.Dto.AuthResponse;
import backend.Model.UserModel;
import backend.Model.UserRole;
import backend.Repository.UserRepository;
import tools.jackson.databind.ObjectMapper;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.Optional;

@Component
public class OAuth2LoginSuccessHandler implements AuthenticationSuccessHandler {

    private final UserRepository userRepository;
    private final ObjectMapper objectMapper;
    private final String frontendBaseUrl;

    public OAuth2LoginSuccessHandler(
            UserRepository userRepository,
            ObjectMapper objectMapper,
            @Value("${app.frontend.base-url:http://localhost:5173}") String frontendBaseUrl
    ) {
        this.userRepository = userRepository;
        this.objectMapper = objectMapper;
        this.frontendBaseUrl = stripTrailingSlash(frontendBaseUrl);
    }

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response, Authentication authentication)
            throws IOException, ServletException {
        if (!(authentication instanceof OAuth2AuthenticationToken oauthToken)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "OAuth2 authentication required");
        }

        OAuth2User oauthUser = oauthToken.getPrincipal();
        String email = normalize(attr(oauthUser, "email"));
        if (isBlank(email)) {
            // Google should always provide email with openid+email scopes.
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Google account email not available");
        }

        UserModel user = userRepository.findByEmail(email).orElseGet(() -> {
            UserModel u = new UserModel();
            u.setEmail(email);
            u.setUsername(generateUniqueUsername(email));
            u.setPasswordHash(null);
            u.setRole(UserRole.USER);
            return u;
        });

        // Ensure role is present for older records.
        if (user.getRole() == null) {
            user.setRole(UserRole.USER);
        }

        // Preserve existing username if present; otherwise set a generated one.
        if (isBlank(user.getUsername())) {
            user.setUsername(generateUniqueUsername(email));
        }

        // Admin identity parity with existing AuthController behavior.
        if (isAdminIdentity(user)) {
            user.setRole(UserRole.ADMIN);
        }

        UserModel saved = userRepository.save(user);

        AuthResponse auth = new AuthResponse(
                true,
                "Login successful",
                saved.getId(),
                saved.getUsername(),
                saved.getEmail(),
                roleForResponse(saved)
        );

        String json = objectMapper.writeValueAsString(auth);
        String b64Url = Base64.getUrlEncoder().withoutPadding().encodeToString(json.getBytes(StandardCharsets.UTF_8));

        String redirect = frontendBaseUrl + "/#login?oauth=google&payload=" + URLEncoder.encode(b64Url, StandardCharsets.UTF_8);
        response.setStatus(HttpServletResponse.SC_FOUND);
        response.setHeader("Location", redirect);
    }

    private String generateUniqueUsername(String email) {
        String base = normalize(email);
        if (base == null) {
            base = "user";
        } else {
            int at = base.indexOf('@');
            base = at > 0 ? base.substring(0, at) : base;
        }

        base = base.replaceAll("[^a-zA-Z0-9._-]", "");
        if (isBlank(base)) base = "user";

        String candidate = base;
        int attempt = 0;
        while (attempt < 50) {
            Optional<UserModel> existing = userRepository.findByUsername(candidate);
            if (existing.isEmpty()) return candidate;
            attempt++;
            candidate = base + attempt;
        }
        // Fallback: keep it deterministic-ish.
        return base + System.currentTimeMillis();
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

    private static String attr(OAuth2User user, String key) {
        Object v = user.getAttributes().get(key);
        return v == null ? null : String.valueOf(v);
    }

    private static boolean isBlank(String s) {
        return s == null || s.trim().isEmpty();
    }

    private static String normalize(String s) {
        return s == null ? null : s.trim();
    }

    private static String stripTrailingSlash(String s) {
        if (s == null) return "";
        String v = s.trim();
        if (v.endsWith("/")) return v.substring(0, v.length() - 1);
        return v;
    }
}
