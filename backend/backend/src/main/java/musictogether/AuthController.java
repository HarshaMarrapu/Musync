package musictogether;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(
        origins = {
                "http://localhost:5173",
                "http://localhost:5174"
        }
)
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthController(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @PostMapping("/register")
    public User register(@RequestBody RegisterRequest request) {
        if (request.username() == null || request.username().isBlank() ||
                request.email() == null || request.email().isBlank() ||
                request.password() == null || request.password().isBlank() ||
                request.password().getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid registration details");
        }
        String username = request.username().trim();
        String email = request.email().trim();
        if (userRepository.findByUsername(username).isPresent() || userRepository.findByEmail(email).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Username or email already exists");
        }
        return userRepository.save(new User(username, email, passwordEncoder.encode(request.password())));
    }

    public record RegisterRequest(String username, String email, String password) {}

    @PostMapping("/login")
    public LoginResponse login(
            @RequestBody LoginRequest request
    ) {

        String loginValue =
                request.username();

        User user =
                userRepository
                        .findByUsername(loginValue)
                        .or(() ->
                                userRepository.findByEmail(
                                        loginValue
                                )
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Invalid username/email or password"
                                )
                        );

        if (!passwordEncoder.matches(
                request.password(),
                user.getPassword()
        )) {

            throw new RuntimeException(
                    "Invalid username/email or password"
            );
        }

        String token =
                jwtService.generateToken(user);

        return new LoginResponse(
                token,
                user.getUsername()
        );
    }

    public record LoginRequest(
            String username,
            String password
    ) {
    }

    public record LoginResponse(
            String token,
            String username
    ) {
    }
}