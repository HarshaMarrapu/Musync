import { APP_CSS } from "../appStyles";

function RoomLobby(props) {
  return (
    <div className="entry-page lobby-page">
      <style>{APP_CSS}</style>
      <div className="ambient ambient-one" />
      <section className="lobby-card">
        <div className="top-line">
          <div className="brand-lockup">
            <div className="brand-mark">♫</div>
            <span>Musynx</span>
          </div>
          <button className="text-button" onClick={props.logout}>Sign out</button>
        </div>
        <p className="kicker">WELCOME BACK, {props.username.toUpperCase()}</p>
        <h1>Where are we<br />listening today?</h1>
        <p className="entry-copy">
          Start a fresh listening room or step into one your friends have made.
        </p>
        <div className="lobby-actions">
          <button className="primary-cta" onClick={props.createRoom}>
            <span className="round-plus">+</span> Start a room
          </button>
          <div className="divider"><span>OR JOIN WITH A CODE</span></div>
          <div className="join-row">
            <input
              value={props.roomCodeInput}
              onChange={(event) => props.setRoomCodeInput(event.target.value.toUpperCase())}
              onKeyDown={(event) => {
                if (event.key === "Enter") props.joinRoom();
              }}
              placeholder="e.g. HARMONY"
              maxLength={8}
              aria-label="Room code"
            />
            <button className="join-button" onClick={props.joinRoom}>Join room →</button>
          </div>
        </div>
        {props.error && <div className="form-message error">{props.error}</div>}
        {props.notice && <div className="form-message success">{props.notice}</div>}
      </section>
    </div>
  );
}

export default RoomLobby;
