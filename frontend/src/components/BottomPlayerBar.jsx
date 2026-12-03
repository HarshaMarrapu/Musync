import "./BottomPlayerBar.css";

function PlayerIcon({ name }) {
  const shapes = {
    shuffle: <><path d="M3 6h2c5 0 7 12 12 12h4M17 14l4 4-4 4M3 18h2c2 0 4-3 5-5M14 8c1-1 2-2 3-2h4M17 2l4 4-4 4" /></>,
    previous: <><path d="M5 5h2v14H5zM19 5 8 12l11 7z" fill="currentColor" stroke="none" /></>,
    next: <><path d="M17 5h2v14h-2zM5 5l11 7-11 7z" fill="currentColor" stroke="none" /></>,
    play: <path d="M8 4l13 8-13 8z" fill="currentColor" stroke="none" />,
    pause: <><rect x="6" y="4" width="4" height="16" rx=".7" fill="currentColor" stroke="none" /><rect x="14" y="4" width="4" height="16" rx=".7" fill="currentColor" stroke="none" /></>,
    repeat: <><path d="m17 2 4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4m14-1v2a3 3 0 0 1-3 3H3" /></>,
  };
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{shapes[name]}</svg>;
}

function formatTime(seconds) {
  const safe = Number.isFinite(seconds) && seconds >= 0 ? Math.floor(seconds) : 0;
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, "0")}`;
}

export default function BottomPlayerBar({
  currentTime, duration, isPlaying, isAdmin, shuffleOn, repeatMode,
  onPlayPause, onPrev, onNext, onShuffle, onRepeat, onSeek,
}) {
  const total = Number.isFinite(duration) && duration > 0 ? duration : 0;
  const elapsed = Number.isFinite(currentTime) ? Math.max(0, currentTime) : 0;
  const position = total ? Math.min(elapsed, total) : 0;
  const progress = total ? (position / total) * 100 : 0;
  const repeatLabel = repeatMode === "one" ? "Repeat one" : repeatMode === "all" ? "Repeat all" : "Repeat off";

  return (
    <div className="bottom-controls premium-player-controls">
      <div className="bottom-buttons">
        <button type="button" className={shuffleOn ? "active-control" : ""} onClick={onShuffle} disabled={!isAdmin} aria-label="Shuffle" aria-pressed={shuffleOn} title={shuffleOn ? "Shuffle on" : "Shuffle off"}>
          <PlayerIcon name="shuffle" />
        </button>
        <button type="button" onClick={onPrev} disabled={!isAdmin} aria-label="Previous track" title="Previous track"><PlayerIcon name="previous" /></button>
        <button type="button" className="bottom-play" onClick={onPlayPause} disabled={!isAdmin} aria-label={isPlaying ? "Pause" : "Play"} title={isPlaying ? "Pause" : "Play"}><PlayerIcon name={isPlaying ? "pause" : "play"} /></button>
        <button type="button" onClick={onNext} disabled={!isAdmin} aria-label="Next track" title="Next track"><PlayerIcon name="next" /></button>
        <button type="button" className={repeatMode !== "off" ? "active-control" : ""} onClick={onRepeat} disabled={!isAdmin} aria-label={repeatLabel} aria-pressed={repeatMode !== "off"} title={repeatLabel}>
          <PlayerIcon name="repeat" />{repeatMode === "one" && <span className="repeat-one" aria-hidden="true">1</span>}
        </button>
      </div>
      <div className="bottom-progress">
        <span>{formatTime(elapsed)}</span>
        <input type="range" min="0" max={total || 1} step="any" value={position} style={{ "--player-progress": `${progress}%` }} onChange={onSeek} disabled={!isAdmin || !total} aria-label="Seek song" aria-valuetext={`${formatTime(position)} of ${formatTime(total)}`} />
        <span>{formatTime(total)}</span>
      </div>
    </div>
  );
}
