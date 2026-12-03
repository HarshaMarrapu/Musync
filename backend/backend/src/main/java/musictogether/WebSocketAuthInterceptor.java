package musictogether;

import io.jsonwebtoken.JwtException;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class WebSocketAuthInterceptor implements ChannelInterceptor {

    private final JwtService jwtService;
    private final UserRepository userRepository;

    public WebSocketAuthInterceptor(
            JwtService jwtService,
            UserRepository userRepository
    ) {
        this.jwtService = jwtService;
        this.userRepository = userRepository;
    }

    @Override
    public Message<?> preSend(
            Message<?> message,
            MessageChannel channel
    ) {

        StompHeaderAccessor accessor =
                StompHeaderAccessor.wrap(message);

        /*
         * Authenticate only when the STOMP client connects.
         */
        if (StompCommand.CONNECT.equals(accessor.getCommand())) {

            String authorization =
                    accessor.getFirstNativeHeader("Authorization");

            if (authorization == null ||
                    !authorization.startsWith("Bearer ")) {

                throw new IllegalArgumentException(
                        "Missing Authorization header"
                );
            }

            String token =
                    authorization.substring(7);

            try {

                String email =
                        jwtService.extractEmail(token);

                if (email == null || email.isBlank()) {
                    throw new IllegalArgumentException(
                            "Invalid JWT"
                    );
                }

                User user =
                        userRepository.findByEmail(email)
                                .orElseThrow(() ->
                                        new IllegalArgumentException(
                                                "User not found"
                                        )
                                );

                UserDetails userDetails =
                        org.springframework.security.core.userdetails.User
                                .withUsername(user.getEmail())
                                .password(user.getPassword())
                                .authorities("USER")
                                .build();

                UsernamePasswordAuthenticationToken authentication =
                        new UsernamePasswordAuthenticationToken(
                                userDetails,
                                null,
                                userDetails.getAuthorities()
                        );

                /*
                 * This is extremely important.
                 *
                 * Spring will use this Principal for the
                 * rest of the WebSocket/STOMP session.
                 */
                accessor.setUser(authentication);

            } catch (JwtException | IllegalArgumentException e) {

                throw new IllegalArgumentException(
                        "WebSocket authentication failed",
                        e
                );
            }
        }

        return message;
    }
}