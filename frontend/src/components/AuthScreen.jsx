
import { useState, useEffect, useRef } from "react";
import { API_BASE } from "../musicConfig";
import { APP_CSS } from "../appStyles";

function AuthScreen(props) {
  const [serverStatus, setServerStatus] = useState("connecting");
  const [remaining, setRemaining] = useState(50);
  const [submitting, setSubmitting] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [localError, setLocalError] = useState("");

  const submitLock = useRef(false);

  // Wake up Render backend when the page opens
  useEffect(() => {
    const controller = new AbortController();
    const started = Date.now();
    let disposed = false;

    setServerStatus("connecting");
    setRemaining(50);

    const timer = setInterval(() => {
      const seconds = Math.floor(
        (Date.now() - started) / 1000
      );

      setRemaining(Math.max(0, 50 - seconds));
    }, 1000);

    const timeout = setTimeout(() => {
      controller.abort();
    }, 120000);

    async function wakeServer() {
      while (!controller.signal.aborted) {
        try {
          const response = await fetch(
            API_BASE + "/api/songs?size=1",
            {
              signal: controller.signal,
              cache: "no-store",
            }
          );

          if (
            response.ok &&
            response.headers
              .get("content-type")
              ?.includes("application/json")
          ) {
            await response.json();

            if (disposed || controller.signal.aborted) {
              return;
            }

            clearInterval(timer);
            clearTimeout(timeout);

            setServerStatus("ready");
            return;
          }
        } catch {
          // Retry while the backend is starting
        }

        if (controller.signal.aborted) break;

        await new Promise((resolve) =>
          setTimeout(resolve, 2000)
        );
      }

      clearInterval(timer);
      clearTimeout(timeout);

      if (!disposed) {
        setServerStatus("failed");
      }
    }

    wakeServer();

    return () => {
      disposed = true;
      controller.abort();
      clearInterval(timer);
      clearTimeout(timeout);
    };
  }, [attempt]);

  // Display elapsed time during registration/login
  useEffect(() => {
    if (!submitting) return;

    const started = Date.now();

    const timer = setInterval(() => {
      setElapsed(
        Math.floor((Date.now() - started) / 1000)
      );
    }, 1000);

    return () => clearInterval(timer);
  }, [submitting]);

  // Prevent multiple registration requests
  const submit = async () => {
    if (
      serverStatus !== "ready" ||
      submitLock.current
    ) {
      return;
    }

    submitLock.current = true;

    setSubmitting(true);
    setElapsed(0);
    setLocalError("");

    try {
      if (props.authMode === "login") {
        await props.login();
      } else {
        await props.register();
      }
    } catch {
      setLocalError(
        "Unable to complete the request. Please try again."
      );
    } finally {
      submitLock.current = false;
      setSubmitting(false);
    }
  };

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

        <h1>
          Your music sounds
          <br />
          better in good company.
        </h1>

        <p className="entry-copy">
          Create a room, invite your people,
          and keep every beat in sync.
        </p>

        <div
          className="auth-tabs"
          role="tablist"
          aria-label="Account mode"
        >
          <button
            className={
              props.authMode === "login" ? "active" : ""
            }
            disabled={submitting}
            onClick={() => {
              setLocalError("");
              props.setAuthMode("login");
            }}
          >
            Sign in
          </button>

          <button
            className={
              props.authMode === "register" ? "active" : ""
            }
            disabled={submitting}
            onClick={() => {
              setLocalError("");
              props.setAuthMode("register");
            }}
          >
            Create account
          </button>
        </div>

        <label className="field-label">
          Username

          <input
            value={props.authUsername}
            disabled={submitting}
            onChange={(event) =>
              props.setAuthUsername(event.target.value)
            }
            placeholder="Your listening name"
            autoComplete="username"
          />
        </label>

        {props.authMode === "register" && (
          <label className="field-label">
            Email

            <input
              value={props.email}
              disabled={submitting}
              onChange={(event) =>
                props.setEmail(event.target.value)
              }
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
            disabled={submitting}
            onChange={(event) =>
              props.setPassword(event.target.value)
            }
            onKeyDown={(event) => {
              if (event.key === "Enter") submit();
            }}
            placeholder="••••••••"
            type="password"
            autoComplete={
              props.authMode === "login"
                ? "current-password"
                : "new-password"
            }
          />
        </label>

        {/* Backend startup countdown */}

        {serverStatus === "connecting" && (
          <div
            role="status"
            style={{
              background: "rgba(239,190,112,0.06)",
              border: "1px solid rgba(239,190,112,0.2)",
              borderRadius: "12px",
              padding: "15px",
              margin: "12px 0",
              textAlign: "center",
              color: "#efbe70",
            }}
          >
            <strong>Connecting to Musync...</strong>

            <div
              style={{
                fontSize: "30px",
                fontWeight: "bold",
                margin: "8px 0",
              }}
            >
              {remaining > 0
                ? `00:${String(remaining).padStart(2, "0")}`
                : "Still connecting..."}
            </div>

            <div
              style={{
                height: "6px",
                background: "#333",
                borderRadius: "10px",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  height: "100%",
                  width: `${((50 - remaining) / 50) * 100}%`,
                  background: "#efbe70",
                  transition: "width 1s linear",
                }}
              />
            </div>

            <p
              style={{
                fontSize: "12px",
                opacity: 0.8,
                marginTop: "10px",
              }}
            >
              Starting our cloud server.
              Estimated startup time: 50 seconds or more.
              You can fill in your details meanwhile.
            </p>
          </div>
        )}

        {/* Backend connection failure */}

        {serverStatus === "failed" && (
          <div className="form-message error">
            Server is temporarily unavailable.

            <button
              type="button"
              onClick={() => setAttempt((a) => a + 1)}
              style={{
                display: "block",
                margin: "10px auto",
                cursor: "pointer",
              }}
            >
              Retry connection
            </button>
          </div>
        )}

        {/* Registration progress */}

        {submitting && (
          <div
            role="status"
            style={{
              textAlign: "center",
              color: "#efbe70",
              padding: "12px",
              fontSize: "14px",
            }}
          >
            <strong>
              {props.authMode === "login"
                ? "Signing you in..."
                : "Creating your account..."}
            </strong>

            <p>
              Elapsed time: {elapsed}s
            </p>

            <p>
              Please keep this page open.
              Do not submit again.
            </p>
          </div>
        )}

        {/* Existing messages */}

        {props.error && (
          <div className="form-message error">
            {props.error}
          </div>
        )}

        {localError && (
          <div className="form-message error">
            {localError}
          </div>
        )}

        {props.notice && (
          <div className="form-message success">
            {props.notice}
          </div>
        )}

        {/* Protected submit button */}

        <button
          className="primary-cta"
          onClick={submit}
          disabled={
            serverStatus !== "ready" || submitting
          }
          style={{
            opacity:
              serverStatus !== "ready" || submitting
                ? 0.6
                : 1,
            cursor:
              serverStatus !== "ready" || submitting
                ? "not-allowed"
                : "pointer",
          }}
        >
          {serverStatus === "connecting"
            ? "Connecting to server..."
            : serverStatus === "failed"
            ? "Server unavailable"
            : submitting
            ? props.authMode === "login"
              ? "Signing in..."
              : "Creating your account..."
            : props.authMode === "login"
            ? "Enter Music Together"
            : "Create my account"}

          <span>{submitting ? "⏳" : "→"}</span>
        </button>

      </section>

      <aside className="entry-art" aria-hidden="true">

        <div className="entry-record">
          <div className="record-groove groove-a" />
          <div className="record-groove groove-b" />
          <div className="record-label">M</div>
        </div>

        <div className="entry-quote">
          <span>“</span> One room. One soundtrack.
          <br />
          All in perfect time.
        </div>

      </aside>
    </div>
  );
}

export default AuthScreen;
