package musictogether;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RoomMemberRepository
        extends JpaRepository<RoomMember, Long> {

    Optional<RoomMember> findByRoomAndUser(
            Room room,
            User user
    );

    List<RoomMember> findByRoom(
            Room room
    );

    List<RoomMember> findByRoomAndRole(
            Room room,
            RoomRole role
    );

    boolean existsByRoomAndUser(
            Room room,
            User user
    );
}