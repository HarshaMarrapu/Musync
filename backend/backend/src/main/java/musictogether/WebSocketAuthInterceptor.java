package musictogether;

import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Component;
import java.util.List;

@Component
public class WebSocketAuthInterceptor implements ChannelInterceptor {
    private final JwtService jwtService;
    private final UserRepository userRepository;

    public WebSocketAuthInterceptor(JwtService jwtService, UserRepository userRepository) {
        this.jwtService = jwtService;
        this.userRepository = userRepository;
    }

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
        if (accessor == null) return message;
        StompCommand command = accessor.getCommand();
        if (command == StompCommand.CONNECT || command == StompCommand.STOMP) {
            String authorization = accessor.getFirstNativeHeader("Authorization");
            if (authorization == null || !authorization.startsWith("Bearer ")) {
                throw new AccessDeniedException("Authentication required");
            }
            try {
                String email = jwtService.extractEmail(authorization.substring(7).trim());
                User user = userRepository.findByEmail(email).orElseThrow();
                accessor.setUser(new UsernamePasswordAuthenticationToken(user.getEmail(), null, List.of()));
            } catch (RuntimeException ex) {
                throw new AccessDeniedException("Invalid authentication");
            }
        } else if (command == StompCommand.SEND || command == StompCommand.SUBSCRIBE) {
            if (accessor.getUser() == null) throw new AccessDeniedException("Authentication required");
            String destination = accessor.getDestination();
            if (command == StompCommand.SEND && !List.of("/app/music", "/app/chat").contains(destination)) {
                throw new AccessDeniedException("Invalid send destination");
            }
            if (command == StompCommand.SUBSCRIBE && (destination == null || !destination.matches("/topic/rooms/[A-Za-z0-9_-]+"))) {
                throw new AccessDeniedException("Invalid subscription destination");
            }
        }
        return message;
    }
}
