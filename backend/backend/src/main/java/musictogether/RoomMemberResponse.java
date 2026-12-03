package musictogether;

public class RoomMemberResponse {

    private Long userId;
    private String username;
    private RoomRole role;

    public RoomMemberResponse() {
    }

    public RoomMemberResponse(
            Long userId,
            String username,
            RoomRole role
    ) {
        this.userId = userId;
        this.username = username;
        this.role = role;
    }

    public Long getUserId() {
        return userId;
    }

    public String getUsername() {
        return username;
    }

    public RoomRole getRole() {
        return role;
    }
}