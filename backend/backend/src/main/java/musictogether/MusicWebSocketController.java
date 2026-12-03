package musictogether;

import org.springframework.context.event.EventListener;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.stereotype.Controller;
import org.springframework.web.socket.messaging.SessionDisconnectEvent;

import java.security.Principal;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

@Controller
public class MusicWebSocketController {

    private final SimpMessagingTemplate messagingTemplate;

    private final RoomRepository roomRepository;
    private final RoomMemberRepository roomMemberRepository;
    private final UserRepository userRepository;
    private final JwtService jwtService;

    private final Map<String, Set<String>> roomMembers =
            new ConcurrentHashMap<>();

    private final Map<String, RoomMusicState> roomStates =
            new ConcurrentHashMap<>();

    private final Map<String, List<String>> roomQueues =
            new ConcurrentHashMap<>();

    /*
     * Chat history for each room.
     *
     * This is kept in backend memory.
     * Maximum 100 messages per room.
     */
    private final Map<String, List<ChatMessage>> roomChatHistory =
            new ConcurrentHashMap<>();

    /*
     * WebSocket session -> room/user.
     * Used for disconnect handling.
     */
    private final Map<String, String> sessionRooms =
            new ConcurrentHashMap<>();

    private final Map<String, String> sessionUsers =
            new ConcurrentHashMap<>();

    public MusicWebSocketController(
            SimpMessagingTemplate messagingTemplate,
            RoomRepository roomRepository,
            RoomMemberRepository roomMemberRepository,
            UserRepository userRepository,
            JwtService jwtService) {

        this.messagingTemplate = messagingTemplate;
        this.roomRepository = roomRepository;
        this.roomMemberRepository = roomMemberRepository;
        this.userRepository = userRepository;
        this.jwtService = jwtService;
    }

    // =========================================================
    // AUTHENTICATION
    // =========================================================

    private User authenticate(
            StompHeaderAccessor accessor,
            Principal principal) {

        try {

            /*
             * Prefer the JWT sent with the individual STOMP message.
             */
            String authorization =
                    accessor.getFirstNativeHeader("Authorization");

            if (authorization != null &&
                    authorization.startsWith("Bearer ")) {

                String token =
                        authorization.substring(7).trim();

                String email =
                        jwtService.extractEmail(token);

                return userRepository
                        .findByEmail(email)
                        .orElse(null);
            }

            /*
             * Fallback to authenticated STOMP Principal.
             */
            if (principal != null) {

                return userRepository
                        .findByEmail(principal.getName())
                        .orElse(null);
            }

        } catch (Exception e) {

            System.out.println(
                    "WebSocket authentication failed: "
                            + e.getMessage()
            );
        }

        return null;
    }

    // =========================================================
    // MUSIC WEBSOCKET
    // =========================================================

    @MessageMapping("/music")
    public void handleMusicMessage(
            MusicMessage message,
            StompHeaderAccessor accessor,
            Principal principal) {

        if (message == null ||
                message.getRoomCode() == null ||
                message.getType() == null) {

            return;
        }

        User user =
                authenticate(accessor, principal);

        if (user == null) {

            System.out.println(
                    "MUSIC rejected: no authenticated user"
            );

            return;
        }

        /*
         * Always use the authenticated username.
         */
        message.setUsername(
                user.getUsername()
        );

        String roomCode =
                message.getRoomCode();

        String type =
                message.getType();

        /*
         * JOIN is the only message allowed
         * before membership exists.
         */
        if (!"JOIN".equals(type) &&
                !isRoomMember(roomCode, user)) {

            System.out.println(
                    user.getUsername()
                            + " is not a member of room "
                            + roomCode
            );

            return;
        }

        /*
         * Admin-only actions.
         */
        boolean adminRequired =
                switch (type) {

                    case "PLAY",
                         "PAUSE",
                         "SEEK",
                         "SONG_CHANGE",
                         "NEXT",
                         "PREVIOUS",
                         "QUEUE_ADD",
                         "QUEUE_REMOVE" -> true;

                    default -> false;
                };

        if (adminRequired &&
                !isRoomAdmin(roomCode, user)) {

            System.out.println(
                    "ADMIN action rejected: "
                            + user.getUsername()
                            + " -> "
                            + type
            );

            return;
        }

        /*
         * Initialize room state.
         */
        roomStates.computeIfAbsent(
                roomCode,
                code -> new RoomMusicState(
                        "",
                        0,
                        false,
                        0
                )
        );

        /*
         * Initialize queue.
         */
        roomQueues.computeIfAbsent(
                roomCode,
                code -> new ArrayList<>()
        );

        /*
         * Initialize chat history.
         */
        roomChatHistory.computeIfAbsent(
                roomCode,
                code -> new ArrayList<>()
        );

        /*
         * Handle message.
         */
        switch (type) {

            case "JOIN" ->
                    handleJoin(message);

            case "LEAVE" ->
                    handleLeave(message);

            case "PLAY" ->
                    handlePlay(message);

            case "PAUSE" ->
                    handlePause(message);

            case "SEEK" ->
                    handleSeek(message);

            case "SONG_CHANGE" ->
                    handleSongChange(message);

            case "NEXT" ->
                    handleNextPrevious(
                            message,
                            true
                    );

            case "PREVIOUS" ->
                    handleNextPrevious(
                            message,
                            false
                    );

            case "QUEUE_ADD" ->
                    handleQueueAdd(message);

            case "QUEUE_REMOVE" ->
                    handleQueueRemove(message);

            case "QUEUE_NEXT" ->
                    handleQueueNext(message);

            default -> {
                // Ignore unknown message types.
            }
        }
    }

    // =========================================================
    // ROOM MEMBERSHIP SECURITY
    // =========================================================

    private boolean isRoomMember(
            String roomCode,
            User user) {

        Room room =
                roomRepository
                        .findByRoomCode(roomCode)
                        .orElse(null);

        return room != null &&
                roomMemberRepository
                        .findByRoomAndUser(
                                room,
                                user
                        )
                        .isPresent();
    }

    private boolean isRoomAdmin(
            String roomCode,
            User user) {

        Room room =
                roomRepository
                        .findByRoomCode(roomCode)
                        .orElse(null);

        if (room == null) {
            return false;
        }

        return roomMemberRepository
                .findByRoomAndUser(
                        room,
                        user
                )
                .map(member ->
                        member.getRole()
                                == RoomRole.ADMIN
                )
                .orElse(false);
    }

    // =========================================================
    // JOIN
    // =========================================================

    private void handleJoin(
            MusicMessage message) {

        String roomCode =
                message.getRoomCode();

        String username =
                message.getUsername();

        Room room =
                roomRepository
                        .findByRoomCode(roomCode)
                        .orElse(null);

        User user =
                userRepository
                        .findByUsername(username)
                        .orElse(null);

        if (room == null ||
                user == null) {

            System.out.println(
                    "JOIN failed: room/user not found"
            );

            return;
        }

        RoomMember member =
                roomMemberRepository
                        .findByRoomAndUser(
                                room,
                                user
                        )
                        .orElse(null);

        if (member == null) {

            boolean hasAdmin =
                    !roomMemberRepository
                            .findByRoomAndRole(
                                    room,
                                    RoomRole.ADMIN
                            )
                            .isEmpty();

            member =
                    new RoomMember(
                            user,
                            room,
                            hasAdmin
                                    ? RoomRole.MEMBER
                                    : RoomRole.ADMIN
                    );

            roomMemberRepository.save(
                    member
            );

        } else {

            boolean hasAdmin =
                    !roomMemberRepository
                            .findByRoomAndRole(
                                    room,
                                    RoomRole.ADMIN
                            )
                            .isEmpty();

            /*
             * Recovery:
             * If the room somehow has no admin,
             * promote the joining user.
             */
            if (!hasAdmin) {

                member.setRole(
                        RoomRole.ADMIN
                );

                roomMemberRepository.save(
                        member
                );
            }
        }

        /*
         * Add user to online members.
         */
        roomMembers
                .computeIfAbsent(
                        roomCode,
                        code ->
                                ConcurrentHashMap
                                        .newKeySet()
                )
                .add(username);

        /*
         * Broadcast updated members.
         */
        broadcastMembers(
                roomCode
        );

        /*
         * Send current music state.
         */
        sendRoomStateToJoiningClient(
                message
        );

        /*
         * Send current queue.
         */
        sendQueueToJoiningClient(
                message
        );

        /*
         * NEW:
         * Send previous chat messages.
         */
        sendChatHistoryToJoiningClient(
                message
        );
    }

    // =========================================================
    // LEAVE
    // =========================================================

    private void handleLeave(
            MusicMessage message) {

        Set<String> members =
                roomMembers.get(
                        message.getRoomCode()
                );

        if (members != null) {

            members.remove(
                    message.getUsername()
            );
        }

        broadcastMembers(
                message.getRoomCode()
        );
    }

    // =========================================================
    // PLAY
    // =========================================================

    private void handlePlay(
            MusicMessage message) {

        RoomMusicState state =
                roomStates.get(
                        message.getRoomCode()
                );

        long startAt =
                System.currentTimeMillis()
                        + 1000;

        state.setSong(
                message.getSong()
        );

        state.setPosition(
                message.getPosition()
        );

        state.setPlaying(
                true
        );

        state.setStartAt(
                startAt
        );

        message.setStartAt(
                startAt
        );

        broadcast(
                message
        );
    }

    // =========================================================
    // PAUSE
    // =========================================================

    private void handlePause(
            MusicMessage message) {

        RoomMusicState state =
                roomStates.get(
                        message.getRoomCode()
                );

        state.setSong(
                message.getSong()
        );

        state.setPosition(
                message.getPosition()
        );

        state.setPlaying(
                false
        );

        state.setStartAt(
                0
        );

        message.setStartAt(
                0
        );

        broadcast(
                message
        );
    }

    // =========================================================
    // SEEK
    // =========================================================

    private void handleSeek(
            MusicMessage message) {

        RoomMusicState state =
                roomStates.get(
                        message.getRoomCode()
                );

        state.setSong(
                message.getSong()
        );

        state.setPosition(
                message.getPosition()
        );

        if (state.isPlaying()) {

            state.setStartAt(
                    System.currentTimeMillis()
            );

        } else {

            state.setStartAt(
                    0
            );
        }

        message.setStartAt(
                state.getStartAt()
        );

        broadcast(
                message
        );
    }

    // =========================================================
    // SONG CHANGE
    // =========================================================

    private void handleSongChange(
            MusicMessage message) {

        RoomMusicState state =
                roomStates.get(
                        message.getRoomCode()
                );

        state.setSong(
                message.getSong()
        );

        state.setPosition(
                0
        );

        state.setPlaying(
                false
        );

        state.setStartAt(
                0
        );

        message.setPosition(
                0
        );

        message.setStartAt(
                0
        );

        broadcast(
                message
        );
    }

    // =========================================================
    // NEXT / PREVIOUS
    // =========================================================

    private void handleNextPrevious(
            MusicMessage message,
            boolean next) {

        RoomMusicState state =
                roomStates.get(
                        message.getRoomCode()
                );

        long startAt =
                System.currentTimeMillis()
                        + 1000;

        state.setSong(
                message.getSong()
        );

        state.setPosition(
                0
        );

        state.setPlaying(
                true
        );

        state.setStartAt(
                startAt
        );

        message.setPosition(
                0
        );

        message.setStartAt(
                startAt
        );

        broadcast(
                message
        );
    }

    // =========================================================
    // QUEUE ADD
    // =========================================================

    private void handleQueueAdd(
            MusicMessage message) {

        List<String> queue =
                roomQueues.get(
                        message.getRoomCode()
                );

        if (message.getSong() == null ||
                message.getSong().isBlank()) {

            return;
        }

        synchronized (queue) {

            if (!queue.contains(
                    message.getSong()
            )) {

                queue.add(
                        message.getSong()
                );
            }
        }

        broadcastQueue(
                message.getRoomCode()
        );
    }

    // =========================================================
    // QUEUE REMOVE
    // =========================================================

    private void handleQueueRemove(
            MusicMessage message) {

        List<String> queue =
                roomQueues.get(
                        message.getRoomCode()
                );

        if (message.getSong() == null) {
            return;
        }

        synchronized (queue) {

            queue.remove(
                    message.getSong()
            );
        }

        broadcastQueue(
                message.getRoomCode()
        );
    }

    // =========================================================
    // QUEUE NEXT
    // =========================================================

    private void handleQueueNext(
            MusicMessage message) {

        String roomCode =
                message.getRoomCode();

        RoomMusicState state =
                roomStates.get(
                        roomCode
                );

        List<String> queue =
                roomQueues.get(
                        roomCode
                );

        if (state == null ||
                queue == null) {

            return;
        }

        /*
         * Ignore duplicate END notifications.
         */
        if (message.getSong() == null ||
                !message.getSong().equals(
                        state.getSong()
                )) {

            return;
        }

        String nextSong;

        synchronized (queue) {

            if (queue.isEmpty()) {

                state.setPlaying(
                        false
                );

                state.setPosition(
                        0
                );

                state.setStartAt(
                        0
                );

                return;
            }

            nextSong =
                    queue.remove(0);
        }

        long startAt =
                System.currentTimeMillis()
                        + 1000;

        state.setSong(
                nextSong
        );

        state.setPosition(
                0
        );

        state.setPlaying(
                true
        );

        state.setStartAt(
                startAt
        );

        broadcastQueue(
                roomCode
        );

        MusicMessage next =
                new MusicMessage();

        next.setType(
                "NEXT"
        );

        next.setRoomCode(
                roomCode
        );

        next.setSong(
                nextSong
        );

        next.setPosition(
                0
        );

        next.setStartAt(
                startAt
        );

        next.setAction(
                "QUEUE"
        );

        broadcast(
                next
        );
    }

    // =========================================================
    // SEND ROOM STATE TO NEW CLIENT
    // =========================================================

    private void sendRoomStateToJoiningClient(
            MusicMessage joinMessage) {

        String roomCode =
                joinMessage.getRoomCode();

        RoomMusicState state =
                roomStates.get(
                        roomCode
                );

        if (state == null) {
            return;
        }

        MusicMessage response =
                new MusicMessage();

        response.setType(
                "ROOM_STATE"
        );

        response.setRoomCode(
                roomCode
        );

        response.setSong(
                state.getSong()
        );

        response.setTargetClientId(
                joinMessage.getClientId()
        );

        response.setAction(
                state.isPlaying()
                        ? "PLAY"
                        : "PAUSE"
        );

        if (state.isPlaying()) {

            long now =
                    System.currentTimeMillis();

            double position =
                    state.getPosition()
                            + Math.max(
                                    0,
                                    now - state.getStartAt()
                            ) / 1000.0;

            /*
             * Account for the 1-second
             * synchronization delay.
             */
            response.setPosition(
                    position + 1.0
            );

            response.setStartAt(
                    now + 1000
            );

        } else {

            response.setPosition(
                    state.getPosition()
            );

            response.setStartAt(
                    0
            );
        }

        messagingTemplate.convertAndSend(
                "/topic/rooms/" + roomCode,
                response
        );
    }

    // =========================================================
    // SEND QUEUE TO NEW CLIENT
    // =========================================================

    private void sendQueueToJoiningClient(
            MusicMessage joinMessage) {

        String roomCode =
                joinMessage.getRoomCode();

        List<String> queue =
                roomQueues.get(
                        roomCode
                );

        MusicMessage response =
                new MusicMessage();

        response.setType(
                "QUEUE_UPDATE"
        );

        response.setRoomCode(
                roomCode
        );

        response.setTargetClientId(
                joinMessage.getClientId()
        );

        synchronized (queue) {

            response.setQueue(
                    new ArrayList<>(
                            queue
                    )
            );
        }

        messagingTemplate.convertAndSend(
                "/topic/rooms/" + roomCode,
                response
        );
    }

    // =========================================================
    // SEND CHAT HISTORY TO NEW CLIENT
    // =========================================================

    private void sendChatHistoryToJoiningClient(
            MusicMessage joinMessage) {

        String roomCode =
                joinMessage.getRoomCode();

        List<ChatMessage> history =
                roomChatHistory.get(
                        roomCode
                );

        MusicMessage response =
                new MusicMessage();

        response.setType(
                "CHAT_HISTORY"
        );

        response.setRoomCode(
                roomCode
        );

        response.setTargetClientId(
                joinMessage.getClientId()
        );

        List<ChatMessage> messages;

        if (history == null) {

            messages =
                    new ArrayList<>();

        } else {

            synchronized (history) {

                messages =
                        new ArrayList<>(
                                history
                        );
            }
        }

        response.setMessages(
                messages
        );

        messagingTemplate.convertAndSend(
                "/topic/rooms/" + roomCode,
                response
        );
    }

    // =========================================================
    // BROADCAST MEMBERS
    // =========================================================

    private void broadcastMembers(
            String roomCode) {

        Set<String> online =
                roomMembers.get(
                        roomCode
                );

        List<RoomMemberResponse> members =
                new ArrayList<>();

        if (online != null) {

            Room room =
                    roomRepository
                            .findByRoomCode(
                                    roomCode
                            )
                            .orElse(null);

            if (room != null) {

                for (String username :
                        online) {

                    User user =
                            userRepository
                                    .findByUsername(
                                            username
                                    )
                                    .orElse(null);

                    if (user == null) {
                        continue;
                    }

                    RoomMember member =
                            roomMemberRepository
                                    .findByRoomAndUser(
                                            room,
                                            user
                                    )
                                    .orElse(null);

                    if (member != null) {

                        members.add(
                                new RoomMemberResponse(
                                        user.getId(),
                                        user.getUsername(),
                                        member.getRole()
                                )
                        );
                    }
                }
            }
        }

        MusicMessage response =
                new MusicMessage();

        response.setType(
                "MEMBERS"
        );

        response.setRoomCode(
                roomCode
        );

        response.setMembers(
                members
        );

        messagingTemplate.convertAndSend(
                "/topic/rooms/" + roomCode,
                response
        );
    }

    // =========================================================
    // BROADCAST QUEUE
    // =========================================================

    private void broadcastQueue(
            String roomCode) {

        List<String> queue =
                roomQueues.get(
                        roomCode
                );

        MusicMessage response =
                new MusicMessage();

        response.setType(
                "QUEUE_UPDATE"
        );

        response.setRoomCode(
                roomCode
        );

        synchronized (queue) {

            response.setQueue(
                    new ArrayList<>(
                            queue
                    )
            );
        }

        broadcast(
                response
        );
    }

    // =========================================================
    // BROADCAST MUSIC MESSAGE
    // =========================================================

    private void broadcast(
            MusicMessage message) {

        messagingTemplate.convertAndSend(
                "/topic/rooms/"
                        + message.getRoomCode(),
                message
        );
    }

    // =========================================================
    // REAL-TIME DISCONNECT HANDLING
    // =========================================================

    @EventListener
    public void handleWebSocketDisconnect(
            SessionDisconnectEvent event) {

        String sessionId =
                event.getSessionId();

        String roomCode =
                sessionRooms.remove(
                        sessionId
                );

        String username =
                sessionUsers.remove(
                        sessionId
                );

        if (roomCode == null ||
                username == null) {

            return;
        }

        Set<String> members =
                roomMembers.get(
                        roomCode
                );

        if (members == null) {
            return;
        }

        members.remove(
                username
        );

        if (members.isEmpty()) {

            roomMembers.remove(
                    roomCode
            );
        }

        broadcastMembers(
                roomCode
        );

        System.out.println(
                username
                        + " disconnected from room "
                        + roomCode
        );
    }

    // =========================================================
    // CHAT WEBSOCKET
    // =========================================================

    @MessageMapping("/chat")
    public void handleChat(
            ChatMessage message,
            StompHeaderAccessor accessor,
            Principal principal) {

        if (message == null ||
                message.getRoomCode() == null ||
                message.getMessage() == null ||
                message.getMessage().isBlank()) {

            return;
        }

        User user =
                authenticate(
                        accessor,
                        principal
                );

        if (user == null) {

            System.out.println(
                    "CHAT rejected: no authenticated user"
            );

            return;
        }

        /*
         * Verify room membership.
         */
        if (!isRoomMember(
                message.getRoomCode(),
                user
        )) {

            System.out.println(
                    "CHAT rejected: user is not a room member"
            );

            return;
        }

        /*
         * Never trust username from browser.
         */
        message.setUsername(
                user.getUsername()
        );

        message.setMessage(
                message.getMessage().trim()
        );

        message.setTimestamp(
                System.currentTimeMillis()
        );

        /*
         * Initialize history if necessary.
         */
        List<ChatMessage> history =
                roomChatHistory.computeIfAbsent(
                        message.getRoomCode(),
                        code -> new ArrayList<>()
                );

        /*
         * Store the message.
         */
        synchronized (history) {

            history.add(
                    new ChatMessage(
                            "CHAT",
                            message.getRoomCode(),
                            message.getUsername(),
                            message.getMessage(),
                            message.getTimestamp()
                    )
            );

            /*
             * Keep only the latest 100 messages.
             */
            if (history.size() > 100) {

                history.remove(0);
            }
        }

        /*
         * Send the new message to everyone
         * currently connected to the room.
         */
        messagingTemplate.convertAndSend(
                "/topic/rooms/"
                        + message.getRoomCode(),
                message
        );
    }
}