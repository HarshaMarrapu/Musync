package musictogether;

public class ChatMessage {

    private String type;
    private String roomCode;
    private String username;
    private String message;
    private Long timestamp;

    public ChatMessage() {
    }

    public ChatMessage(
            String type,
            String roomCode,
            String username,
            String message,
            Long timestamp
    ) {
        this.type = type;
        this.roomCode = roomCode;
        this.username = username;
        this.message = message;
        this.timestamp = timestamp;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getRoomCode() {
        return roomCode;
    }

    public void setRoomCode(String roomCode) {
        this.roomCode = roomCode;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public Long getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(Long timestamp) {
        this.timestamp = timestamp;
    }
}