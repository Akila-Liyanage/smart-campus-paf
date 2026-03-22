package backend.Config;

import backend.Model.UserModel;
import backend.Repository.UserRepository;
import backend.Util.PasswordUtil;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;

@Component
public class AdminSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final Environment env;

    public AdminSeeder(UserRepository userRepository, Environment env) {
        this.userRepository = userRepository;
        this.env = env;
    }

    @Override
    public void run(String... args) {
        boolean enabled = Boolean.parseBoolean(env.getProperty("app.seed.admin.enabled", "true"));
        if (!enabled) {
            return;
        }

        String username = safeTrim(env.getProperty("app.seed.admin.username", "admin"));
        String email = safeTrim(env.getProperty("app.seed.admin.email", "admin@campus.com"));
        String password = env.getProperty("app.seed.admin.password", "Admin@1234");

        if (isBlank(username) || isBlank(email) || isBlank(password)) {
            System.out.println("AdminSeeder: skipping admin seed (missing username/email/password)");
            return;
        }

        boolean exists = userRepository.findByUsername(username).isPresent() || userRepository.findByEmail(email).isPresent();
        if (exists) {
            System.out.println("AdminSeeder: admin already exists (username/email). Skipping seed.");
            return;
        }

        UserModel admin = new UserModel();
        admin.setUsername(username);
        admin.setEmail(email);
        admin.setPasswordHash(PasswordUtil.sha256(password));
        userRepository.save(admin);

        System.out.println("AdminSeeder: created admin user username='" + username + "', email='" + email + "'.");
    }

    private static boolean isBlank(String s) {
        return s == null || s.trim().isEmpty();
    }

    private static String safeTrim(String s) {
        return s == null ? null : s.trim();
    }
}
