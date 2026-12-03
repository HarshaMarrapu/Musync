package musictogether;

public class RoomMusicState {

    private String song;
    private double position;
    private boolean playing;

    // Server timestamp when playback should start
    private long startAt;

    public RoomMusicState() {
    }

    public RoomMusicState(
            String song,
            double position,
            boolean playing,
            long startAt
    ) {
        this.song = song;
        this.position = position;
        this.playing = playing;
        this.startAt = startAt;
    }

    public String getSong() {
        return song;
    }

    public void setSong(String song) {
        this.song = song;
    }

    public double getPosition() {
        return position;
    }

    public void setPosition(double position) {
        this.position = position;
    }

    public boolean isPlaying() {
        return playing;
    }

    public void setPlaying(boolean playing) {
        this.playing = playing;
    }

    public long getStartAt() {
        return startAt;
    }

    public void setStartAt(long startAt) {
        this.startAt = startAt;
    }
}