import { APP_CSS } from "../appStyles";

function AuthScreen(props) {
  const submit = props.authMode === "login" ? props.login : props.register;
  return (
    <div className="entry-page">
      <style>{APP_CSS}</style>
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <section className="auth-card">
        <div className="brand-lockup">
          <div className="brand-mark">♫</div>
          <span>Musynx</span>
        </div>
        <p className="kicker">LISTEN, TOGETHER</p>
        <h1>Your music sounds<br />better in good company.</h1>
        <p className="entry-copy">
          Create a room, invite your people, and keep every beat in sync.
        </p>

        <div className="auth-tabs" role="tablist" aria-label="Account mode">
          <button
            className={props.authMode === "login" ? "active" : ""}
            onClick={() => props.setAuthMode("login")}
          >
            Sign in
          </button>
          <button
            className={props.authMode === "register" ? "active" : ""}
            onClick={() => props.setAuthMode("register")}
          >
            Create account
          </button>
        </div>

        <label className="field-label">
          Username
          <input
            value={props.authUsername}
            onChange={(event) => props.setAuthUsername(event.target.value)}
            placeholder="Your listening name"
            autoComplete="username"
          />
        </label>
        {props.authMode === "register" && (
          <label className="field-label">
            Email
            <input
              value={props.email}
              onChange={(event) => props.setEmail(event.target.value)}
              placeholder="you@example.com"
              type="email"
              autoComplete="email"
            />
          </label>
        )}
        <label className="field-label">
          Password
          <input
            value={props.password}
            onChange={(event) => props.setPassword(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") submit();
            }}
            placeholder="••••••••"
            type="password"
            autoComplete={
              props.authMode === "login" ? "current-password" : "new-password"
            }
          />
        </label>

        {props.error && <div className="form-message error">{props.error}</div>}
        {props.notice && <div className="form-message success">{props.notice}</div>}

        <button className="primary-cta" onClick={submit}>
          {props.authMode === "login" ? "Enter Music Together" : "Create my account"}
          <span>→</span>
        </button>
      </section>

      <aside className="entry-art" aria-hidden="true">
        <div className="entry-record">
          <div className="record-groove groove-a" />
          <div className="record-groove groove-b" />
          <div className="record-label">M</div>
        </div>
        <div className="entry-quote">
          <span>“</span> One room. One soundtrack.<br />All in perfect time.
        </div>
      </aside>
    </div>
  );
}

export default AuthScreen;
