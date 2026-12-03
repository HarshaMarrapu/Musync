import { useState } from "react";
import { API_BASE } from "./musicConfig";
import AuthScreen from "./components/AuthScreen";
import RoomLobby from "./components/RoomLobby";
import MusicRoom from "./components/MusicRoom";

function App() {
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [username, setUsername] = useState(
    () => localStorage.getItem("username") || ""
  );
  const [room, setRoom] = useState(null);
  const [authMode, setAuthMode] = useState("login");
  const [authUsername, setAuthUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [roomCodeInput, setRoomCodeInput] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const clearFeedback = () => {
    setError("");
    setNotice("");
  };

  const saveSession = (jwt, name) => {
    localStorage.setItem("token", jwt);
    localStorage.setItem("username", name);
    setToken(jwt);
    setUsername(name);
    setPassword("");
  };

  const login = async () => {
    clearFeedback();
    try {
      const response = await fetch(API_BASE + "/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: authUsername, password }),
      });
      if (!response.ok) throw new Error("Login failed. Check your details.");
      const data = await response.json();
      const jwt = data.token || data.jwt || data.accessToken;
      if (!jwt) throw new Error("The server did not return a login token.");
      saveSession(jwt, data.username || authUsername);
    } catch (err) {
      setError(err.message || "Login failed.");
    }
  };

  const register = async () => {
    clearFeedback();
    try {
      const response = await fetch(API_BASE + "/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: authUsername,
          email,
          password,
        }),
      });
      if (!response.ok) {
        const responseText = await response.text();
        throw new Error(responseText || "Registration failed.");
      }
      setNotice("Account created. Sign in to start listening together.");
      setAuthMode("login");
      setPassword("");
    } catch (err) {
      setError(err.message || "Registration failed.");
    }
  };

  const createRoom = async () => {
    clearFeedback();
    const roomCode = Math.random().toString(36).slice(2, 8).toUpperCase();
    try {
      const response = await fetch(API_BASE + "/api/rooms", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify({
          roomCode,
          roomName: "My Music Room",
        }),
      });
      if (!response.ok) throw new Error("Could not create the room.");
      setRoom(await response.json());
    } catch (err) {
      setError(err.message || "Could not create the room.");
    }
  };

  const joinRoom = async () => {
    clearFeedback();
    const code = roomCodeInput.trim().toUpperCase();
    if (!code) {
      setError("Enter a room code first.");
      return;
    }
    try {
      const response = await fetch(API_BASE + "/api/rooms/" + code, {
        headers: { Authorization: "Bearer " + token },
      });
      if (!response.ok) throw new Error("We could not find that room.");
      setRoom(await response.json());
    } catch (err) {
      setError(err.message || "We could not join that room.");
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    setToken(null);
    setUsername("");
    setRoom(null);
  };

  if (!token) {
    return (
      <AuthScreen
        authMode={authMode}
        setAuthMode={setAuthMode}
        authUsername={authUsername}
        setAuthUsername={setAuthUsername}
        email={email}
        setEmail={setEmail}
        password={password}
        setPassword={setPassword}
        login={login}
        register={register}
        error={error}
        notice={notice}
      />
    );
  }

  if (!room) {
    return (
      <RoomLobby
        username={username}
        roomCodeInput={roomCodeInput}
        setRoomCodeInput={setRoomCodeInput}
        createRoom={createRoom}
        joinRoom={joinRoom}
        logout={logout}
        error={error}
        notice={notice}
      />
    );
  }

  return (
    <MusicRoom
      room={room}
      username={username}
      token={token}
      leaveRoom={() => setRoom(null)}
      logout={logout}
    />
  );
}

export default App;
