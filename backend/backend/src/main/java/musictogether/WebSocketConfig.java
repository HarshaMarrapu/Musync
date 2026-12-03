package musictogether;

import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageBuilder;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    private final JwtService jwtService;
    private final UserRepository userRepository;

    public WebSocketConfig(
            JwtService jwtService,
            UserRepository userRepository) {

        this.jwtService = jwtService;
        this.userRepository = userRepository;
    }

    @Override
    public void configureMessageBroker(MessageBrokerRegistry config) {
        config.enableSimpleBroker("/topic");
        config.setApplicationDestinationPrefixes("/app");
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        registry
                .addEndpoint("/ws")
                .setAllowedOriginPatterns("*");
    }

    @Override
    public void configureClientInboundChannel(
            ChannelRegistration registration) {

        registration.interceptors(new ChannelInterceptor() {

            @Override
            public Message<?> preSend(
                    Message<?> message,
                    MessageChannel channel) {

                StompHeaderAccessor accessor =
                        StompHeaderAccessor.wrap(message);

                if (StompCommand.CONNECT.equals(accessor.getCommand())) {

                    String authorization =
                            accessor.getFirstNativeHeader("Authorization");

                    if (authorization == null ||
                            !authorization.startsWith("Bearer ")) {

                        System.out.println(
                                "WS CONNECT rejected: missing Bearer token"
                        );

                        return message;
                    }

                    try {
                        String token =
                                authorization.substring(7).trim();

                        String email =
                                jwtService.extractEmail(token);

                        User user =
                                userRepository.findByEmail(email)
                                        .orElse(null);

                        if (user == null) {
                            System.out.println(
                                    "WS CONNECT rejected: user not found"
                            );
                            return message;
                        }

                        // Put the authenticated user into the STOMP session.
                        accessor.setUser(
                                new org.springframework.security.authentication.UsernamePasswordAuthenticationToken(
                                        email,
                                        null,
                                        java.util.List.of()
                                )
                        );

                        System.out.println(
                                "WS CONNECT authenticated: "
                                        + user.getUsername()
                        );

                        // Return the SAME STOMP headers with the Principal.
                        return MessageBuilder.createMessage(
                                message.getPayload(),
                                accessor.getMessageHeaders()
                        );

                    } catch (Exception e) {
                        System.out.println(
                                "WS CONNECT JWT failed: "
                                        + e.getMessage()
                        );
                    }
                }

                return message;
            }
        });
    }
}
