package musictogether;

import org.springframework.http.HttpStatus;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/room-members")
@CrossOrigin(origins = {
        "http://localhost:5173",
        "http://localhost:5174"
})
public class RoomMemberController {

    private final RoomMemberRepository roomMemberRepository;
    private final UserRepository userRepository;
    private final RoomRepository roomRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public RoomMemberController(
            RoomMemberRepository roomMemberRepository,
            UserRepository userRepository,
            RoomRepository roomRepository,
            SimpMessagingTemplate messagingTemplate) {

        this.roomMemberRepository = roomMemberRepository;
        this.userRepository = userRepository;
        this.roomRepository = roomRepository;
        this.messagingTemplate = messagingTemplate;
    }

    @GetMapping("/room/{roomCode}")
    public List<RoomMemberResponse> getRoomMembers(
            @PathVariable String roomCode,
            Authentication authentication) {

        Room room = getRoom(roomCode);
        User currentUser = getCurrentUser(authentication);

        requireMembership(room, currentUser);

        return roomMemberRepository.findByRoom(room)
                .stream()
                .map(member ->
                        new RoomMemberResponse(
                                member.getUser().getId(),
                                member.getUser().getUsername(),
                                member.getRole()
                        )
                )
                .toList();
    }

    @GetMapping("/room/{roomCode}/me")
    public RoomMemberResponse getMyMembership(
            @PathVariable String roomCode,
            Authentication authentication) {

        Room room = getRoom(roomCode);
        User currentUser = getCurrentUser(authentication);

        RoomMember member =
                roomMemberRepository
                        .findByRoomAndUser(room, currentUser)
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.FORBIDDEN,
                                        "You are not a member of this room"
                                )
                        );

        return new RoomMemberResponse(
                currentUser.getId(),
                currentUser.getUsername(),
                member.getRole()
        );
    }

    @PostMapping("/{roomCode}/{userId}/promote")
    public RoomMember promoteMember(
            @PathVariable String roomCode,
            @PathVariable Long userId,
            Authentication authentication) {

        Room room = getRoom(roomCode);
        requireAdmin(room, authentication);

        User targetUser = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));

        RoomMember target = roomMemberRepository
                .findByRoomAndUser(room, targetUser)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User is not a member of this room"
                ));

        target.setRole(RoomRole.ADMIN);

        RoomMember saved =
                roomMemberRepository.save(target);

        broadcastMembersChanged(roomCode);

        return saved;
    }

    @PostMapping("/{roomCode}/{userId}/demote")
    public RoomMember demoteMember(
            @PathVariable String roomCode,
            @PathVariable Long userId,
            Authentication authentication) {

        Room room = getRoom(roomCode);
        requireAdmin(room, authentication);

        User targetUser = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));

        RoomMember target = roomMemberRepository
                .findByRoomAndUser(room, targetUser)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User is not a member of this room"
                ));

        if (target.getRole() == RoomRole.ADMIN) {

            long count =
                    roomMemberRepository
                            .findByRoomAndRole(
                                    room,
                                    RoomRole.ADMIN
                            )
                            .size();

            if (count <= 1) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "A room must always have at least one admin"
                );
            }

            target.setRole(RoomRole.MEMBER);
        }

        RoomMember saved =
                roomMemberRepository.save(target);

        broadcastMembersChanged(roomCode);

        return saved;
    }

    @DeleteMapping("/{roomCode}/{userId}")
    public void removeMember(
            @PathVariable String roomCode,
            @PathVariable Long userId,
            Authentication authentication) {

        Room room = getRoom(roomCode);
        User currentUser = requireAdmin(room, authentication);

        User targetUser = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));

        RoomMember target =
                roomMemberRepository
                        .findByRoomAndUser(room, targetUser)
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "User is not a member of this room"
                                )
                        );

        if (currentUser.getId().equals(targetUser.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "You cannot remove yourself as an admin"
            );
        }

        if (target.getRole() == RoomRole.ADMIN) {

            long count =
                    roomMemberRepository
                            .findByRoomAndRole(
                                    room,
                                    RoomRole.ADMIN
                            )
                            .size();

            if (count <= 1) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "A room must always have at least one admin"
                );
            }
        }

        roomMemberRepository.delete(target);

        broadcastMembersChanged(roomCode);
    }

    private Room getRoom(String roomCode) {
        return roomRepository.findByRoomCode(roomCode)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Room not found"
                        )
                );
    }

    private User getCurrentUser(
            Authentication authentication) {

        if (authentication == null ||
                !authentication.isAuthenticated()) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Authentication required"
            );
        }

        return userRepository
                .findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.UNAUTHORIZED,
                                "User not found"
                        )
                );
    }

    private void requireMembership(
            Room room,
            User user) {

        if (!roomMemberRepository
                .existsByRoomAndUser(room, user)) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not a member of this room"
            );
        }
    }

    private User requireAdmin(
            Room room,
            Authentication authentication) {

        User currentUser =
                getCurrentUser(authentication);

        RoomMember member =
                roomMemberRepository
                        .findByRoomAndUser(
                                room,
                                currentUser
                        )
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.FORBIDDEN,
                                        "You are not a member of this room"
                                )
                        );

        if (member.getRole() != RoomRole.ADMIN) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only room admins can perform this action"
            );
        }

        return currentUser;
    }

    private void broadcastMembersChanged(
            String roomCode) {

        MusicMessage message =
                new MusicMessage();

        message.setType("MEMBERS");
        message.setRoomCode(roomCode);

        messagingTemplate.convertAndSend(
                "/topic/rooms/" + roomCode,
                message
        );
    }
}
