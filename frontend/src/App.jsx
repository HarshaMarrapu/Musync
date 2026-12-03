import { useEffect, useMemo, useRef, useState } from "react";
import { Client } from "@stomp/stompjs";

/*
 * Musynx / Music Together frontend
 * --------------------------------
 * Songs are loaded only from the Spring Boot /api/songs endpoint.
 * No demo/random songs are hardcoded in this file. Add more songs later in
 * the database and the same library will automatically display them.
 */

const API_BASE = "http://localhost:8080";

const resolveAudioUrl = (value) => {
  if (!value) return "";
  if (/^https?:\/\//i.test(value)) return value;
  return `${API_BASE}${value.startsWith("/") ? value : `/${value}`}`;
};

const EMPTY_SONG = {
  id: null,
  title: "No song selected",
  artist: "Select a song from your library",
  album: "",
  duration: 0,
  audioUrl: "",
  file: "",
  coverUrl: "",
  cover: "♫",
  color: "linear-gradient(135deg, #111827 0%, #1e293b 50%, #312e81 100%)",
};

const INITIAL_CHAT = [
  {
    id: 1,
    username: "Aisha",
    text: "This transition is so good.",
    time: "9:42 PM",
    mine: false,
  },
  {
    id: 2,
    username: "You",
    text: "Adding it to the shared queue!",
    time: "9:43 PM",
    mine: true,
  },
];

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

function MusicRoom({ room, username, token, leaveRoom, logout }) {
  const audioRef = useRef(null);
  const clientRef = useRef(null);
  const syncTimeoutRef = useRef(null);
  const shuffleRef = useRef(false);
  const repeatRef = useRef("off");
  const clientIdRef = useRef(crypto.randomUUID());
  const currentSongRef = useRef(null);
  const songsRef = useRef([]);
  const chatEndRef = useRef(null);

  const [connected, setConnected] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  // Members are now objects:
  // {
  //   userId,
  //   username,
  //   role
  // }
  const [members, setMembers] = useState([]);

  const [queue, setQueue] = useState([]);
  const [currentSong, setCurrentSong] = useState(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [needsSync, setNeedsSync] = useState(false);
  const [error, setError] = useState("");

  // ---- Chat state ----
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");

  // ---- Admin action state ----
  const [memberActionLoading, setMemberActionLoading] = useState(null);
  const [myRole, setMyRole] = useState("");

  const [search, setSearch] = useState("");

const [songs, setSongs] = useState([]);
const [songsLoading, setSongsLoading] = useState(false);
const [songSearchError, setSongSearchError] = useState("");
  const [likedIds, setLikedIds] = useState([]);
  const [activeMobilePanel, setActiveMobilePanel] = useState("music");
  const [volume, setVolume] = useState(72);
  const [notice, setNotice] = useState("");
  const [memberMenuId, setMemberMenuId] = useState(null);
  const [activeSection, setActiveSection] = useState("home");
  const [activeCollection, setActiveCollection] = useState("all");
  const [profileOpen, setProfileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [collapsedNowPlaying, setCollapsedNowPlaying] = useState(false);
  const [showPlaylistModal, setShowPlaylistModal] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState("");
  const [playlists, setPlaylists] = useState(["Night drives", "Good energy"]);
  const [playlistSongs, setPlaylistSongs] = useState({});
  const [shuffleOn, setShuffleOn] = useState(false);
  const [repeatMode, setRepeatMode] = useState("off");

  /*
   * Find the current logged-in user's room membership.
   */
  const currentMember = members.find(
    (member) => member.username === username
  );

  const displaySong = currentSong || EMPTY_SONG;

  /*
   * Current user's role.
   */
  const isAdmin = myRole === "ADMIN" || currentMember?.role === "ADMIN";

  /*
   * Song library filtered by the search box.
   * Recomputed only when the search text (or the library itself) changes,
   * so typing in a 150-song list stays snappy.
   */
  const filteredSongs = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return songs;
    }

    return songs.filter((song) =>
      (song.title + " " + (song.artist || "") + " " + (song.album || "")).toLowerCase().includes(query)
    );
  }, [search, songs]);

  const visibleSongs = useMemo(() => {
    if (activeCollection === "liked") {
      return filteredSongs.filter((song) => likedIds.includes(song.id));
    }
    if (activeCollection.startsWith("playlist:")) {
      const name = activeCollection.slice("playlist:".length);
      const ids = playlistSongs[name] || [];
      return filteredSongs.filter((song) => ids.includes(song.id));
    }
    return filteredSongs;
  }, [activeCollection, filteredSongs, likedIds, playlistSongs]);

  const scrollToSection = (id, section = "home") => {
    setActiveSection(section);
    if (section === "room") setActiveMobilePanel("room");
    if (section === "library" || section === "discover") setActiveMobilePanel("music");
    if (section === "home") setActiveMobilePanel("music");
    window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 0);
  };

  const openCollection = (name) => {
    setActiveCollection(name === "Liked Songs" ? "liked" : `playlist:${name}`);
    scrollToSection("song-library", "library");
    showNotice(`${name} opened`);
  };

  const createPlaylist = () => {
    const name = newPlaylistName.trim();
    if (!name) return;
    if (playlists.some((item) => item.toLowerCase() === name.toLowerCase())) {
      showNotice("That playlist already exists.");
      return;
    }
    setPlaylists((items) => [...items, name]);
    setPlaylistSongs((items) => ({ ...items, [name]: [] }));
    setNewPlaylistName("");
    setShowPlaylistModal(false);
    openCollection(name);
  };

  useEffect(() => {
    currentSongRef.current = currentSong;
  }, [currentSong]);

  useEffect(() => {
  if (!songs.length) return;

  let cancelled = false;

  songs.forEach((song) => {
    if (!song.audioUrl || song.duration > 0) return;

    const tempAudio = new Audio();
    tempAudio.preload = "metadata";

    tempAudio.onloadedmetadata = () => {
      if (cancelled) return;

      const realDuration = tempAudio.duration;

      if (!Number.isFinite(realDuration) || realDuration <= 0) {
        return;
      }

      setSongs((items) =>
        items.map((item) =>
          item.id === song.id
            ? { ...item, duration: realDuration }
            : item
        )
      );

      if (currentSongRef.current?.id === song.id) {
        setDuration(realDuration);

        setCurrentSong((current) =>
          current
            ? { ...current, duration: realDuration }
            : current
        );
      }
    };

    tempAudio.src = song.audioUrl;
  });

  return () => {
    cancelled = true;
  };
}, [songs]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [chatMessages]);

  useEffect(() => {
    songsRef.current = songs;
  }, [songs]);

useEffect(() => {
  if (!songs.length) return;

  let cancelled = false;

  songs.forEach((song) => {
    if (!song.audioUrl || song.duration > 0) return;

    const audio = new Audio();
    audio.preload = "metadata";

    audio.onloadedmetadata = () => {
      if (cancelled || !Number.isFinite(audio.duration)) return;

      const realDuration = audio.duration;

      setSongs((items) =>
        items.map((item) =>
          item.id === song.id
            ? { ...item, duration: realDuration }
            : item
        )
      );

      if (currentSongRef.current?.id === song.id) {
        setCurrentSong((current) =>
          current
            ? { ...current, duration: realDuration }
            : current
        );

        setDuration(realDuration);
      }

      audio.src = "";
    };

    audio.onerror = () => {
      audio.src = "";
    };

    audio.src = song.audioUrl;
  });

  return () => {
    cancelled = true;
  };
}, [songs]);

  useEffect(() => {
    shuffleRef.current = shuffleOn;
  }, [shuffleOn]);

  useEffect(() => {
    repeatRef.current = repeatMode;
  }, [repeatMode]);

  useEffect(() => {
    const controller = new AbortController();
    setSongsLoading(true);
    setSongSearchError("");
    fetch(`${API_BASE}/api/songs`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Failed to load songs (${response.status})`);
        return response.json();
      })
      .then((data) => {
        const rows = Array.isArray(data) ? data : (Array.isArray(data?.content) ? data.content : []);
        const normalized = rows.map((song, index) => ({
          id: song.id ?? index + 1,
          title: song.title || "Untitled track",
          artist: song.artist || "Music Together",
          album: song.album || "Your Library",
          genre: song.genre || "",
          duration: Number(song.duration) || 0,
          audioUrl: resolveAudioUrl(song.audioUrl || song.file || ""),
          file: resolveAudioUrl(song.audioUrl || song.file || ""),
          coverUrl:
            song.coverUrl ||
            ({
              "01-andala-aakashamanta.mp3": "/covers/01-andala-aakashamanta.jpg",
              "02-o-range.mp3": "/covers/02-o-range.png",
              "03-rooba-rooba.mp3": "/covers/03-rooba-rooba.png",
              "04-undiporaadhey-sad.mp3": "/covers/04-undiporaadhey-sad.png",
              "05-undiporaadhey.mp3": "/covers/05-undiporaadhey.png",
              "06-mallepoola-pallaki.mp3": "/covers/06-mallepoola-pallaki.png",
            }[(song.audioUrl || song.file || "").split("/").pop()] || ""),
          cover: song.cover || "♫",
          color: song.color || "linear-gradient(135deg, #111827 0%, #1e293b 50%, #312e81 100%)",
        }));
        setSongs(normalized);
        songsRef.current = normalized;
        setPlaylistSongs((existing) => ({
          "Night drives": existing["Night drives"]?.length ? existing["Night drives"] : normalized.filter((_, index) => index % 2 === 0).map((song) => song.id),
          "Good energy": existing["Good energy"]?.length ? existing["Good energy"] : normalized.filter((_, index) => index % 2 === 1).map((song) => song.id),
          ...existing,
        }));
        if (normalized.length && !currentSongRef.current) {
          const firstSong = normalized[0];
          currentSongRef.current = firstSong;
          setCurrentSong(firstSong);

          const audio = audioRef.current;
          if (audio && firstSong.file) {
            audio.src = firstSong.file;
            audio.load();
          }
        }
      })
      .catch((err) => {
        if (err.name !== "AbortError") setSongSearchError(err.message || "Could not load songs");
      })
      .finally(() => setSongsLoading(false));
    return () => controller.abort();
  }, [token]);

  const findSong = (title) =>
    songsRef.current.find((song) => song.title === title);

  const clearScheduledPlayback = () => {
    if (syncTimeoutRef.current) {
      window.clearTimeout(syncTimeoutRef.current);
      syncTimeoutRef.current = null;
    }
  };

  /*
   * Load all members from the backend.
   */
  const loadRoomMembers = async (attempt = 0) => {
    try {
      const response = await fetch(
        `${API_BASE}/api/room-members/room/${room.roomCode}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401) {
        leaveRoom();
        return;
      }

      if (response.status === 403 && attempt < 8) {
        window.setTimeout(() => loadRoomMembers(attempt + 1), 300);
        return;
      }

      if (!response.ok) {
        throw new Error(`Failed to load room members (${response.status})`);
      }

      const data = await response.json();
      const list = Array.isArray(data) ? data : [];
      setMembers(list);

      const me = list.find((member) => member.username === username);
      if (me?.role) setMyRole(me.role);
    } catch (err) {
      console.error("Failed to load room members:", err);
      if (attempt < 8) {
        window.setTimeout(() => loadRoomMembers(attempt + 1), 500);
      }
    }
  };

  const loadMyRole = async (attempt = 0) => {
    try {
      const response = await fetch(
        `${API_BASE}/api/room-members/room/${room.roomCode}/me`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401) {
        leaveRoom();
        return;
      }

      if (response.status === 403 && attempt < 8) {
        window.setTimeout(() => loadMyRole(attempt + 1), 300);
        return;
      }

      if (!response.ok) {
        throw new Error(`Failed to load your room role (${response.status})`);
      }

      const me = await response.json();
      if (me?.role) setMyRole(me.role);
    } catch (err) {
      console.error("Failed to load your room role:", err);
      if (attempt < 8) {
        window.setTimeout(() => loadMyRole(attempt + 1), 500);
      }
    }
  };

  /*
   * Load members when entering the room.
   */
  useEffect(() => {
    loadRoomMembers();
    loadMyRole();
  }, [room.roomCode, token]);

  /*
   * ADMIN ONLY:
   * Promote a member to ADMIN.
   */
  const promoteMember = async (userId) => {
    if (!isAdmin) return;

    try {
      setMemberActionLoading(userId);

      const response = await fetch(
        `${API_BASE}/api/room-members/${room.roomCode}/${userId}/promote`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401) {
        leaveRoom();
        return;
      }

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || "Failed to promote member");
      }

      await loadRoomMembers();
      await loadMyRole();
    } catch (err) {
      console.error("Promote member failed:", err);
      setError(err.message || "Failed to promote member");
    } finally {
      setMemberActionLoading(null);
    }
  };

  /*
   * ADMIN ONLY:
   * Demote an ADMIN to MEMBER.
   *
   * Backend must reject this operation if it would
   * leave the room without any admins.
   */
  const demoteMember = async (userId) => {
    if (!isAdmin) return;

    const adminCount = members.filter(
      (member) => member.role === "ADMIN"
    ).length;

    if (adminCount <= 1) {
      setError("The room must always have at least one admin.");
      return;
    }

    try {
      setMemberActionLoading(userId);

      const response = await fetch(
        `${API_BASE}/api/room-members/${room.roomCode}/${userId}/demote`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401) {
        leaveRoom();
        return;
      }

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || "Failed to demote member");
      }

      await loadRoomMembers();
      await loadMyRole();
    } catch (err) {
      console.error("Demote member failed:", err);
      setError(err.message || "Failed to demote member");
    } finally {
      setMemberActionLoading(null);
    }
  };

  /*
   * ADMIN ONLY:
   * Remove a member from the room.
   */
  const removeMember = async (userId) => {
    if (!isAdmin) return;

    const member = members.find(
      (item) => item.userId === userId
    );

    if (!member) return;

    if (member.username === username) {
      setError("You cannot remove yourself from the room.");
      return;
    }

    if (member.role === "ADMIN") {
      const adminCount = members.filter(
        (item) => item.role === "ADMIN"
      ).length;

      if (adminCount <= 1) {
        setError("The room must always have at least one admin.");
        return;
      }
    }

    const confirmed = window.confirm(
      `Remove ${member.username} from this room?`
    );

    if (!confirmed) return;

    try {
      setMemberActionLoading(userId);

      const response = await fetch(
        `${API_BASE}/api/room-members/${room.roomCode}/${userId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401) {
        leaveRoom();
        return;
      }

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || "Failed to remove member");
      }

      await loadRoomMembers();
    } catch (err) {
      console.error("Remove member failed:", err);
      setError(err.message || "Failed to remove member");
    } finally {
      setMemberActionLoading(null);
    }
  };

  /*
   * Load an audio file.
   */
  const loadSong = (
    song,
    position = 0,
    shouldPlay = false
  ) => {
    const audio = audioRef.current;

    if (!audio || !song) return;

    clearScheduledPlayback();

    currentSongRef.current = song;
    setCurrentSong(song);

    audio.src = resolveAudioUrl(song.file || song.audioUrl);
    audio.load();

    const handleLoaded = async () => {
      audio.removeEventListener(
        "loadedmetadata",
        handleLoaded
      );

      try {
        audio.currentTime = Math.max(
          0,
          Number(position) || 0
        );

        if (shouldPlay) {
          await audio.play();

          setIsPlaying(true);
          setNeedsSync(false);
        }
      } catch (err) {
        console.error("Audio play failed:", err);

        setIsPlaying(false);
        setNeedsSync(true);
      }
    };

    audio.addEventListener(
      "loadedmetadata",
      handleLoaded
    );
  };

  /*
   * Synchronized playback.
   */
  const schedulePlayback = (
    song,
    position = 0,
    startAt = 0
  ) => {
    const audio = audioRef.current;

    if (!audio || !song) return;

    clearScheduledPlayback();

    currentSongRef.current = song;
    setCurrentSong(song);
    setIsPlaying(false);

    const targetStart =
      Number(startAt) || Date.now();

    const basePosition = Math.max(
      0,
      Number(position) || 0
    );

    const startPlayback = async () => {
      syncTimeoutRef.current = null;

      const currentAudio = audioRef.current;

      if (!currentAudio) return;

      try {
        const elapsed =
          startAt > 0
            ? Math.max(
                0,
                (Date.now() - targetStart) / 1000
              )
            : 0;

        currentAudio.currentTime =
          Math.max(
            0,
            basePosition + elapsed
          );

        await currentAudio.play();

        setIsPlaying(true);
        setNeedsSync(false);
      } catch (err) {
        console.error(
          "Synchronized playback failed:",
          err
        );

        setIsPlaying(false);
        setNeedsSync(true);
      }
    };

    const delay = Math.max(
      0,
      targetStart - Date.now()
    );

    syncTimeoutRef.current =
      window.setTimeout(
        startPlayback,
        delay
      );
  };

  /*
   * Send music WebSocket message.
   */
  const sendMusicMessage = (
    type,
    song = currentSongRef.current,
    position = 0
  ) => {
    const client = clientRef.current;

    if (!client || !client.connected) {
      return;
    }

    client.publish({
      destination: "/app/music",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        type,
        roomCode: room.roomCode,
        song: song ? song.title : "",
        position: Number(position) || 0,
        username,
        clientId: clientIdRef.current,
      }),
    });
  };

  /*
   * Send queue WebSocket message.
   *
   * Queue modifications are ADMIN ONLY.
   */
  const sendQueueMessage = (
    type,
    songTitle
  ) => {
    if (!isAdmin) {
      setError(
        "Only admins can manage the shared queue."
      );
      return;
    }

    const client = clientRef.current;

    if (
      !client ||
      !client.connected ||
      !songTitle
    ) {
      return;
    }

    client.publish({
      destination: "/app/music",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        type,
        roomCode: room.roomCode,
        song: songTitle,
        username,
        clientId: clientIdRef.current,
      }),
    });
  };

  /*
   * CHAT
   */
  const sendChatMessage = () => {
    const client = clientRef.current;
    const text = chatInput.trim();

    if (!text) {
      return;
    }

    if (!client || !client.connected) {
      setError("Chat is not connected to the room yet.");
      return;
    }

    client.publish({
      destination: "/app/chat",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        type: "CHAT",
        roomCode: room.roomCode,
        username,
        message: text,
      }),
    });

    setChatInput("");
  };

  const handleChatKeyDown = (e) => {
    if (
      e.key === "Enter" &&
      !e.shiftKey
    ) {
      e.preventDefault();
      sendChatMessage();
    }
  };

  /*
   * ADMIN ONLY:
   * Add song to queue.
   */
  const addToQueue = (song) => {
    if (!isAdmin) {
      setError(
        "Only admins can add songs to the shared queue."
      );
      return;
    }

    if (!song) return;

    if (queue.some((item) => item && item.title === song.title)) {
      return;
    }

    sendQueueMessage(
      "QUEUE_ADD",
      song.title
    );
  };

  /*
   * ADMIN ONLY:
   * Remove song from queue.
   */
  const removeFromQueue = (songTitle) => {
    if (!isAdmin) {
      setError(
        "Only admins can remove songs from the shared queue."
      );
      return;
    }

    sendQueueMessage(
      "QUEUE_REMOVE",
      songTitle
    );
  };

  /*
   * WebSocket connection.
   */
  useEffect(() => {
    const client = new Client({
      brokerURL:
        "ws://localhost:8080/ws",

      connectHeaders: {
        Authorization: `Bearer ${token}`,
      },

      reconnectDelay: 5000,

      debug: () => {},
    });

    clientRef.current = client;

    client.onConnect = () => {
      console.log(
        "WebSocket connected"
      );

      setConnected(true);
      setError("");

      /*
       * Subscribe to room topic.
       */
      client.subscribe(
        `/topic/rooms/${room.roomCode}`,
        (message) => {
          try {
            const musicMessage =
              JSON.parse(message.body);

            /*
             * CHAT
             */
            if (
              musicMessage.type === "CHAT"
            ) {
              setChatMessages(
                (prev) => [
                  ...prev,
                  {
                    username:
                      musicMessage.username,

                    message:
                      musicMessage.message,

                    timestamp:
                      musicMessage.timestamp ||
                      Date.now(),

                    mine:
                      musicMessage.username ===
                      username,
                  },
                ]
              );

              return;
            }

            /*
             * CHAT HISTORY
             */
            if (
              musicMessage.type ===
              "CHAT_HISTORY"
            ) {
              if (
                musicMessage.targetClientId &&
                musicMessage.targetClientId !==
                  clientIdRef.current
              ) {
                return;
              }

              const history =
                Array.isArray(
                  musicMessage.messages
                )
                  ? musicMessage.messages.map(
                      (m) => ({
                        username:
                          m.username,

                        message:
                          m.message,

                        timestamp:
                          m.timestamp ||
                          Date.now(),

                        mine:
                          m.username ===
                          username,
                      })
                    )
                  : [];

              setChatMessages(history);

              return;
            }

            /*
             * MEMBERS
             *
             * Backend broadcasts a MEMBERS
             * event when someone joins/leaves.
             *
             * The actual member details including
             * role are loaded through REST.
             */
            if (
              musicMessage.type ===
              "MEMBERS"
            ) {
              if (Array.isArray(musicMessage.members)) {
                const mappedMembers = musicMessage.members.map(
                  (member, index) => ({
                    ...member,
                    id: member.userId,
                    name: member.username,
                    color:
                      member.color ||
                      ["#e8b66a", "#a8b9e9", "#d09ace", "#79c5b4"][
                        index % 4
                      ],
                    online: true,
                  })
                );

                setMembers(mappedMembers);

                const me = mappedMembers.find(
                  (member) => member.username === username
                );
                if (me?.role) setMyRole(me.role);

                loadRoomMembers();
                loadMyRole();
              } else {
                loadRoomMembers();
                loadMyRole();
              }
              return;
            }

            /*
             * QUEUE
             */
            if (
              musicMessage.type ===
              "QUEUE_UPDATE"
            ) {
              if (
                musicMessage.targetClientId &&
                musicMessage.targetClientId !==
                  clientIdRef.current
              ) {
                return;
              }

              const incomingQueue =
                Array.isArray(
                  musicMessage.queue
                )
                  ? musicMessage.queue.filter(
                      Boolean
                    )
                  : [];

              setQueue(incomingQueue.map((item) => typeof item === "string" ? findSong(item) : (item?.title ? (findSong(item.title) || item) : null)).filter(Boolean));

              return;
            }

            /*
             * ROOM STATE
             */
            if (
              musicMessage.type ===
              "ROOM_STATE"
            ) {
              if (
                musicMessage.targetClientId !==
                clientIdRef.current
              ) {
                return;
              }

              const incomingSong =
                findSong(
                  musicMessage.song
                );

              if (!incomingSong) {
                return;
              }

              const position =
                Number(
                  musicMessage.position
                ) || 0;

             if (musicMessage.action === "PLAY") {
  const audio = audioRef.current;

  if (!audio) {
    return;
  }

  currentSongRef.current = incomingSong;
  setCurrentSong(incomingSong);
  setCurrentTime(position);

  audio.src = resolveAudioUrl(
    incomingSong.file || incomingSong.audioUrl
  );

  audio.load();

  const startAt =
    Number(musicMessage.startAt) || 0;

  const handleRoomStateLoaded = () => {
    audio.removeEventListener(
      "loadedmetadata",
      handleRoomStateLoaded
    );

    schedulePlayback(
      incomingSong,
      position,
      startAt
    );
  };

  audio.addEventListener(
    "loadedmetadata",
    handleRoomStateLoaded
  );
} else {
  loadSong(
    incomingSong,
    position,
    false
  );

  setIsPlaying(false);
}

              return;
            }

            /*
             * PLAY
             */
            if (
              musicMessage.type === "PLAY"
            ) {
              const incomingSong =
                findSong(
                  musicMessage.song
                );

              if (!incomingSong) {
                return;
              }

              const position =
                Number(
                  musicMessage.position
                ) || 0;

              const startAt =
                Number(
                  musicMessage.startAt
                ) || 0;

              const audio =
                audioRef.current;

              if (!audio) return;

              const expectedSrc =
                resolveAudioUrl(
                  incomingSong.file || incomingSong.audioUrl
                );

              if (
                audio.src !==
                expectedSrc
              ) {
                audio.src =
                  resolveAudioUrl(incomingSong.file || incomingSong.audioUrl);

                audio.load();

                audio.addEventListener(
                  "loadedmetadata",
                  () => {
                    schedulePlayback(
                      incomingSong,
                      position,
                      startAt
                    );
                  },
                  { once: true }
                );
              } else {
                schedulePlayback(
                  incomingSong,
                  position,
                  startAt
                );
              }

              return;
            }

            /*
             * PAUSE
             */
            if (
              musicMessage.type ===
              "PAUSE"
            ) {
              clearScheduledPlayback();

              const incomingSong =
                findSong(
                  musicMessage.song
                );

              if (!incomingSong) {
                return;
              }

              const audio =
                audioRef.current;

              if (!audio) return;

              currentSongRef.current =
                incomingSong;

              setCurrentSong(
                incomingSong
              );

              const position =
                Number(
                  musicMessage.position
                ) || 0;

              const expectedSrc =
                resolveAudioUrl(
                  incomingSong.file || incomingSong.audioUrl
                );

              if (
                audio.src !==
                expectedSrc
              ) {
                audio.src =
                  resolveAudioUrl(incomingSong.file || incomingSong.audioUrl);

                audio.load();

                audio.addEventListener(
                  "loadedmetadata",
                  () => {
                    audio.currentTime =
                      position;

                    setCurrentTime(
                      position
                    );
                  },
                  { once: true }
                );
              } else {
                audio.currentTime =
                  position;

                setCurrentTime(
                  position
                );
              }

              audio.pause();

              setIsPlaying(false);
              setNeedsSync(false);

              return;
            }

            /*
             * SEEK
             */
            if (
              musicMessage.type ===
              "SEEK"
            ) {
              const audio =
                audioRef.current;

              if (!audio) return;

              const incomingSong =
                findSong(
                  musicMessage.song
                );

              if (!incomingSong) {
                return;
              }

              currentSongRef.current =
                incomingSong;

              setCurrentSong(
                incomingSong
              );

              const position =
                Number(
                  musicMessage.position
                ) || 0;

              const expectedSrc =
                resolveAudioUrl(
                  incomingSong.file || incomingSong.audioUrl
                );

              if (
                audio.src !==
                expectedSrc
              ) {
                audio.src =
                  resolveAudioUrl(incomingSong.file || incomingSong.audioUrl);

                audio.load();

                audio.addEventListener(
                  "loadedmetadata",
                  () => {
                    audio.currentTime =
                      position;

                    setCurrentTime(
                      position
                    );
                  },
                  { once: true }
                );
              } else {
                audio.currentTime =
                  position;

                setCurrentTime(
                  position
                );
              }

              return;
            }

            /*
             * SONG CHANGE
             */
            if (
              musicMessage.type ===
              "SONG_CHANGE"
            ) {
              clearScheduledPlayback();

              const incomingSong =
                findSong(
                  musicMessage.song
                );

              if (!incomingSong) {
                return;
              }

              loadSong(
                incomingSong,
                0,
                false
              );

              setCurrentTime(0);
              setIsPlaying(false);

              return;
            }

            /*
             * NEXT / PREVIOUS
             */
            if (
              musicMessage.type ===
                "NEXT" ||
              musicMessage.type ===
                "PREVIOUS"
            ) {
              const incomingSong =
                findSong(
                  musicMessage.song
                );

              if (!incomingSong) {
                return;
              }

              const startAt =
                Number(
                  musicMessage.startAt
                ) || 0;

              const audio =
                audioRef.current;

              if (!audio) return;

              currentSongRef.current =
                incomingSong;

              setCurrentSong(
                incomingSong
              );

              setCurrentTime(0);

              audio.src =
                resolveAudioUrl(incomingSong.file || incomingSong.audioUrl);

              audio.load();

              audio.addEventListener(
                "loadedmetadata",
                () => {
                  schedulePlayback(
                    incomingSong,
                    0,
                    startAt
                  );
                },
                { once: true }
              );

              return;
            }
          } catch (err) {
            console.error(
              "Invalid WebSocket message:",
              err
            );
          }
        }
      );

      /*
       * JOIN ROOM
       */
      client.publish({
        destination: "/app/music",
        headers: {
          Authorization: `Bearer ${token}`,
        },

        body: JSON.stringify({
          type: "JOIN",
          roomCode: room.roomCode,
          username,
          clientId:
            clientIdRef.current,
        }),
      });
    };

    client.onStompError = (
      frame
    ) => {
      console.error(
        "STOMP error:",
        frame
      );

      setError(
        "WebSocket connection error"
      );

      setConnected(false);
    };

    client.onWebSocketError = (
      webSocketError
    ) => {
      console.error(
        "WebSocket error:",
        webSocketError
      );

      setError(
        "WebSocket connection error"
      );

      setConnected(false);
    };

    client.onDisconnect = () => {
      setConnected(false);
    };

    client.activate();

    return () => {
      clearScheduledPlayback();

      try {
        if (client.connected) {
          client.publish({
            destination:
              "/app/music",
            headers: {
              Authorization: `Bearer ${token}`,
            },

            body: JSON.stringify({
              type: "LEAVE",
              roomCode:
                room.roomCode,
              username,
              clientId:
                clientIdRef.current,
            }),
          });
        }
      } catch (err) {
        console.error(
          "Leave error:",
          err
        );
      }

      client.deactivate();

      clientRef.current = null;

      setConnected(false);
    };
  }, [
    room.roomCode,
    username,
    token,
    songs.length,
  ]);

  /*
   * ADMIN ONLY:
   * Change current song.
   */
  const selectSong = (song) => {
    if (!isAdmin) {
      setError(
        "Only admins can change the current song."
      );
      return;
    }

    const audio =
      audioRef.current;

    if (!audio) return;

    clearScheduledPlayback();

    currentSongRef.current =
      song;

    setCurrentSong(song);

    audio.src = resolveAudioUrl(song.file || song.audioUrl);
    audio.load();

    audio.addEventListener(
      "loadedmetadata",
      () => {
        audio.currentTime = 0;
        setCurrentTime(0);
      },
      { once: true }
    );

    audio.pause();

    setIsPlaying(false);

    sendMusicMessage(
      "SONG_CHANGE",
      song,
      0
    );
  };

  /*
   * ADMIN ONLY:
   * Play.
   */
  const playSong = () => {
    if (!isAdmin) {
      setError(
        "Only admins can control playback."
      );
      return;
    }

    const audio =
      audioRef.current;

    if (
      !audio ||
      !currentSong
    ) {
      return;
    }

    const position =
      Number(
        audio.currentTime
      ) || 0;

    setNeedsSync(false);
    setIsPlaying(false);

    sendMusicMessage(
      "PLAY",
      currentSong,
      position
    );
  };

  /*
   * ADMIN ONLY:
   * Pause.
   */
  const pauseSong = () => {
    if (!isAdmin) {
      setError(
        "Only admins can control playback."
      );
      return;
    }

    const audio =
      audioRef.current;

    if (
      !audio ||
      !currentSong
    ) {
      return;
    }

    clearScheduledPlayback();

    audio.pause();

    setIsPlaying(false);

    sendMusicMessage(
      "PAUSE",
      currentSong,
      audio.currentTime
    );
  };

  /*
   * ADMIN ONLY:
   * Next song.
   *
   * IMPORTANT:
   * We do NOT locally load the next song.
   * The server broadcasts the authoritative
   * NEXT message to everybody.
   */
  const nextSong = () => {
    if (!isAdmin) {
      setError(
        "Only admins can control playback."
      );
      return;
    }

    if (!currentSong || songsRef.current.length === 0) return;

    const currentIndex =
      songsRef.current.findIndex(
        (song) =>
          song.id ===
          currentSong.id
      );

    if (currentIndex < 0) return;

    let nextIndex;
    if (shuffleRef.current && songsRef.current.length > 1) {
      do {
        nextIndex = Math.floor(Math.random() * songsRef.current.length);
      } while (nextIndex === currentIndex);
    } else {
      nextIndex = (currentIndex + 1) % songsRef.current.length;
    }

    const next = songsRef.current[nextIndex];

    clearScheduledPlayback();

    sendMusicMessage(
      "NEXT",
      next,
      0
    );
  };

  /*
   * ADMIN ONLY:
   * Previous song.
   */
  const previousSong = () => {
    if (!isAdmin) {
      setError(
        "Only admins can control playback."
      );
      return;
    }

    if (!currentSong || songsRef.current.length === 0) return;

    const currentIndex =
      songsRef.current.findIndex(
        (song) =>
          song.id ===
          currentSong.id
      );

    if (currentIndex < 0) return;

    const previousIndex =
      (currentIndex -
        1 +
        songsRef.current.length) %
      songsRef.current.length;

    const previous =
      songsRef.current[previousIndex];

    clearScheduledPlayback();

    sendMusicMessage(
      "PREVIOUS",
      previous,
      0
    );
  };

  /*
   * Song ended.
   */
  const handleAudioError = (event) => {
    const audio = event.currentTarget;
    console.error(
      "Audio element error:",
      audio?.error,
      "src:",
      audio?.currentSrc || audio?.src
    );
    setIsPlaying(false);
    setNeedsSync(false);
    if (audio?.currentSrc) {
      setError(`Audio file could not be loaded: ${audio.currentSrc}`);
    }
  };

  const handleSongEnded = () => {
    /*
     * Only an admin should decide what happens
     * after a song ends.
     *
     * Otherwise every client could simultaneously
     * send QUEUE_NEXT / NEXT.
     */
    if (!isAdmin) {
      return;
    }

    if (repeatRef.current === "one" && currentSong) {
      sendMusicMessage("PLAY", currentSong, 0);
      return;
    }

    if (queue.length > 0) {
      sendMusicMessage(
        "QUEUE_NEXT",
        currentSong,
        0
      );

      return;
    }

    nextSong();
  };

  /*
   * ADMIN ONLY:
   * Seek.
   */
  const handleSeek = (e) => {
    if (!isAdmin) {
      setError(
        "Only admins can seek the song."
      );
      return;
    }

    const audio =
      audioRef.current;

    if (!audio) return;

    const position =
      Number(e.target.value);

    audio.currentTime =
      position;

    setCurrentTime(
      position
    );

    sendMusicMessage(
      "SEEK",
      currentSong,
      position
    );
  };

  /*
   * Audio event listeners.
   */
useEffect(() => {
  const audio = audioRef.current;

  if (!audio) return;

  const updateTime = () => {
    if (Number.isFinite(audio.currentTime)) {
      setCurrentTime(audio.currentTime);
    }
  };

  const updateDuration = () => {
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      setDuration(audio.duration);
    }
  };

  const handlePlay = () => {
    setIsPlaying(true);
  };

  const handlePause = () => {
    setIsPlaying(false);
  };

  audio.addEventListener("timeupdate", updateTime);
  audio.addEventListener("loadedmetadata", updateDuration);
  audio.addEventListener("durationchange", updateDuration);
  audio.addEventListener("loadeddata", updateDuration);
  audio.addEventListener("play", handlePlay);
  audio.addEventListener("pause", handlePause);

  // In case metadata was already loaded before the listeners attached
  updateTime();
  updateDuration();

  return () => {
    audio.removeEventListener("timeupdate", updateTime);
    audio.removeEventListener("loadedmetadata", updateDuration);
    audio.removeEventListener("durationchange", updateDuration);
    audio.removeEventListener("loadeddata", updateDuration);
    audio.removeEventListener("play", handlePlay);
    audio.removeEventListener("pause", handlePause);
  };
}, []);
  /*
   * Browser autoplay recovery.
   */
  const syncAndPlay =
    async () => {
      const audio =
        audioRef.current;

      if (!audio) return;

      try {
        await audio.play();

        setIsPlaying(true);
        setNeedsSync(false);
      } catch (err) {
        console.error(
          "Sync play failed:",
          err
        );

        setNeedsSync(true);
      }
    };

  const formatTime =
    (seconds) => {
      if (
        !Number.isFinite(
          seconds
        ) ||
        seconds < 0
      ) {
        return "0:00";
      }

      const minutes =
        Math.floor(
          seconds / 60
        );

      const remaining =
        Math.floor(
          seconds % 60
        );

      return `${minutes}:${String(
        remaining
      ).padStart(2, "0")}`;
    };

  const formatChatTime =
    (ts) => {
      try {
        return new Date(
          ts
        ).toLocaleTimeString(
          [],
          {
            hour: "2-digit",
            minute: "2-digit",
          }
        );
      } catch {
        return "";
      }
    };

  const elapsed = currentTime;
  const setElapsed = setCurrentTime;

  const showNotice = (text) => {
    setNotice(text);
    window.setTimeout(() => setNotice(""), 2800);
  };

  const toggleLiked = (songId) => {
    if (songId == null) return;
    setLikedIds((ids) => ids.includes(songId) ? ids.filter((id) => id !== songId) : [...ids, songId]);
  };

  const changeSong = (direction) => {
    if (direction > 0) nextSong();
    else previousSong();
  };

  const updateVolume = (value) => {
    const next = Number(value);
    setVolume(next);
    if (audioRef.current) audioRef.current.volume = next / 100;
  };

  const removeQueueItem = (songOrId) => {
    const item = typeof songOrId === "object" ? songOrId : queue.find((q) => q.id === songOrId);
    if (item) removeFromQueue(item.title);
  };

  const progress = displaySong.duration ? Math.min(100, (currentTime / displaySong.duration) * 100) : 0;

  const roomName =
    room.roomName ||
    room.name ||
    "Music Room";

  const adminCount =
    members.filter(
      (member) =>
        member.role === "ADMIN"
    ).length;

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = Number(volume) / 100;
  }, [volume]);

  return (
    <div className="music-app">
      <style>{APP_CSS}</style>
      <header className="app-header">
        <div className="header-start">
          <div className="brand-lockup app-brand">
            <div className="brand-mark">♫</div>
            <span>Musynx</span>
          </div>
          <div className="header-arrows">
            <button aria-label="Go back" onClick={() => window.history.back()}>‹</button>
            <button aria-label="Go forward" onClick={() => window.history.forward()}>›</button>
          </div>
        </div>
        <div className="header-search">
          <span>⌕</span>
          <input
            value={search}
            onChange={(event) => { setSearch(event.target.value); setActiveCollection("all"); }}
            onFocus={() => setActiveSection("search")}
            placeholder="Search songs, artists, albums..."
          />
          {search && <button onClick={() => setSearch("")} aria-label="Clear search">×</button>}
          {search.trim() && (
            <div className="search-results">
             {filteredSongs.slice(0, 6).map((song) => (
  <button
    key={song.id}
    onClick={() => {
      setSearch("");
      selectSong(song);
    }}
  >
    <div
      className="search-result-cover"
      style={{
        backgroundImage: song.coverUrl
          ? `url(${song.coverUrl})`
          : undefined,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      {!song.coverUrl && "♫"}
    </div>

    <span>
      <strong>{song.title}</strong>
      <small>{song.artist || song.album}</small>
    </span>

    <em>▶</em>
  </button>
))}
              {!filteredSongs.length && <div className="search-empty">No matching songs found.</div>}
              {filteredSongs.length > 6 && <button className="search-see-all" onClick={() => { setSearch(""); scrollToSection("song-library", "library"); }}>See all {filteredSongs.length} results →</button>}
            </div>
          )}
        </div>
        <div className="header-end">
          <span className="sync-chip"><i /> {connected ? "In sync" : "Connecting..."}</span>
          <div className="profile-wrap">
            <button className="profile-button" title="Your account" onClick={() => setProfileOpen((value) => !value)}>
              <span>{(username || "Y").slice(0, 1).toUpperCase()}</span>
              <b>{username || "You"}</b>
              <small>{isAdmin ? "ADMIN" : "MEMBER"}</small>
            </button>
            {profileOpen && (
              <div className="profile-menu">
                <strong>{username || "You"}</strong>
                <small>{isAdmin ? "Room admin" : "Room member"}</small>
                <button onClick={() => { setProfileOpen(false); showNotice(`Signed in as ${username}`); }}>Account</button>
                <button onClick={() => { setProfileOpen(false); leaveRoom(); }}>Leave room</button>
                <button className="danger" onClick={() => { setProfileOpen(false); logout(); }}>Sign out</button>
              </div>
            )}
          </div>
          <button className="leave-room-button" onClick={leaveRoom}>Leave room</button>
        </div>
      </header>

      <nav className="mobile-tabs" aria-label="Room sections">
        <button className={activeMobilePanel === "library" ? "active" : ""} onClick={() => setActiveMobilePanel("library")}>Library</button>
        <button className={activeMobilePanel === "music" ? "active" : ""} onClick={() => setActiveMobilePanel("music")}>Now playing</button>
        <button className={activeMobilePanel === "room" ? "active" : ""} onClick={() => setActiveMobilePanel("room")}>Room</button>
      </nav>

      <div className={"workspace" + (" show-" + activeMobilePanel)}>
        <aside className="left-rail">
          <div className="room-summary">
            <div className="room-orb">♪</div>
            <div>
              <span className="rail-eyebrow">LISTENING ROOM</span>
              <strong>{roomName}</strong>
              <button className="room-code" onClick={() => {
                navigator.clipboard?.writeText(room.roomCode);
                showNotice("Room code copied: " + room.roomCode);
              }}>
                <span>#</span> {room.roomCode} <em>⌄</em>
              </button>
            </div>
          </div>

          <nav className="side-nav" aria-label="Music navigation">
<button
  className={`nav-item ${activeSection === "home" ? "active" : ""}`}
  onClick={() => {
    setActiveCollection("all");
    setSearch("");
    scrollToSection("home-section", "home");
  }}
>
  <span>⌂</span> Home
</button>        
            <button className={`nav-item ${activeSection === "discover" ? "active" : ""}`} onClick={() => scrollToSection("discover-section", "discover")}><span>⌕</span> Discover</button>
<button
  className={`nav-item ${activeSection === "library" ? "active" : ""}`}
  onClick={() => {
    setActiveCollection("all");
    setSearch("");
    scrollToSection("song-library", "library");
  }}
>
  <span>♬</span> Your Library
</button>          </nav>

          <div className="side-heading">
            <span>ROOM SPACE</span>
            <button title="Create a playlist" onClick={() => setShowPlaylistModal(true)}>+</button>
          </div>
          <nav className="side-nav room-nav">
            <button className="nav-item" onClick={() => scrollToSection("queue-panel", "room")}><span>≋</span> Shared Queue <b>{queue.length}</b></button>
            <button className="nav-item" onClick={() => scrollToSection("people-panel", "room")}><span>◎</span> People <b>{members.length}</b></button>
            <button className="nav-item" onClick={() => scrollToSection("chat-panel", "room")}><span>◌</span> Room Chat <b>{chatMessages.length}</b></button>
          </nav>

          <div className="rail-divider" />
          <div className="playlist-label">YOUR COLLECTION</div>
          <button className="collection-item" onClick={() => openCollection("Liked Songs")}><span className="liked-icon">♥</span> Liked Songs</button>
          <button className="collection-item" onClick={() => openCollection("Night drives")}><span className="collection-cover cover-a">◒</span> Night drives</button>
          <button className="collection-item" onClick={() => openCollection("Good energy")}><span className="collection-cover cover-b">✦</span> Good energy</button>
          {playlists.slice(2).map((name) => (
            <button className="collection-item" key={name} onClick={() => openCollection(name)}><span className="collection-cover cover-b">♫</span> {name}</button>
          ))}

          <div className="rail-footer">
            <span className="tiny-sync"><i /> Connected to room</span>
            <button className="admin-switch" type="button" onClick={() => showNotice(isAdmin ? "Admin controls are enabled for your account." : "Member permissions are controlled by the room admin.")}>
              {isAdmin ? "Admin controls on" : "Member view"} <span>↗</span>
            </button>
          </div>
        </aside>

        <main className="music-main">
          <section className="hero-section" id="home-section">
            <div className="hero-backdrop" style={{ background: displaySong.color }} />
            <div className="hero-content">
              <div className="hero-topline">
                <span className="live-indicator"><i /> LIVE LISTENING</span>
                <span>{members.length} friends in this room</span>
              </div>
              <div className="hero-details">
                <CoverArt song={displaySong} className="hero-cover" />
                <div className="hero-copy">
                  <p>NOW PLAYING IN {roomName.toUpperCase()}</p>
                  <h1>{displaySong.title}</h1>
                  <div className="artist-line">
                    <span>{displaySong.artist}</span>
                    <span>•</span>
                    <span>{displaySong.album}</span>
                    <span>•</span>
                    <span>{formatTime(displaySong.duration)}</span>
                  </div>
                  <div className="hero-actions">
                    <button className="round-control primary" onClick={isPlaying ? pauseSong : playSong} title={isPlaying ? "Pause" : "Play"}>
                      {isPlaying ? "Ⅱ" : "▶"}
                    </button>
                    <button className="round-control" onClick={() => addToQueue(currentSong)} title="Add to shared queue">+</button>
                    <button
                      className={likedIds.includes(displaySong.id) ? "round-control liked" : "round-control"}
                      onClick={() => toggleLiked(displaySong.id)}
                      title="Like song"
                    >
                      ♥
                    </button>
                    <div className="more-wrap">
                      <button className="more-button" title="More song actions" onClick={() => setMoreOpen((value) => !value)}>•••</button>
                      {moreOpen && (
                        <div className="more-menu">
                          <button onClick={() => { setMoreOpen(false); addToQueue(displaySong); }}>Add to shared queue</button>
                          <button onClick={() => { setMoreOpen(false); toggleLiked(displaySong.id); }}>{likedIds.includes(displaySong.id) ? "Unlike song" : "Like song"}</button>
                          <button onClick={() => { setMoreOpen(false); navigator.clipboard?.writeText(displaySong.title); showNotice("Song title copied"); }}>Copy song title</button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="library-section" id="discover-section">
            <div className="section-heading">
              <div>
                <p className="kicker">MADE FOR THIS ROOM</p>
                <h2>Keep the feeling going</h2>
              </div>
              <button className="see-all-button" onClick={() => scrollToSection("song-library", "library")}>See all <span>→</span></button>
            </div>
            <div className="recommendation-grid">
              {songs.slice(1, 5).map((song) => (
                <button className="recommendation-card" key={song.id} onClick={() => selectSong(song)}>
                  <CoverArt song={song} />
                  <strong>{song.title}</strong>
                  <span>{song.artist}</span>
                  <i className="quick-play">▶</i>
                </button>
              ))}
            </div>
          </section>

          <section className="library-section song-library" id="song-library">
            <div className="section-heading">
              <div>
                <p className="kicker">YOUR PLAYLIST</p>
                <h2>Song Library</h2>
              </div>
              <span className="song-total">{visibleSongs.length} songs</span>
            </div>
            <div className="library-table" role="table" aria-label="Song library">
              <div className="song-row table-header" role="row">
                <span>#</span><span>TITLE</span><span>ALBUM</span><span>TIME</span><span />
              </div>
              {visibleSongs.map((song, index) => {
                const selected = song.id === displaySong.id;
                const queued = queue.some((item) => item.id === song.id);
                return (
                  <div className={"song-row" + (selected ? " selected" : "")} key={song.id} role="row">
                    <button className="song-index" onClick={() => selectSong(song)} title="Play this song">
                      {selected && isPlaying ? "▶" : String(index + 1).padStart(2, "0")}
                    </button>
                    <button className="song-title-cell" onClick={() => selectSong(song)}>
                      <CoverArt song={song} className="row-cover" />
                      <span><strong>{song.title}</strong><small>{song.artist}</small></span>
                    </button>
                    <span className="album-cell">{song.album}</span>
                    <span className="time-cell">{formatTime(song.duration)}</span>
                    <button
                      className={queued ? "queue-action queued" : "queue-action"}
                      onClick={() => addToQueue(song)}
                      title={queued ? "Already in shared queue" : "Add to shared queue"}
                    >
                      {queued ? "✓ Queued" : "+ Queue"}
                    </button>
                  </div>
                );
              })}
              {visibleSongs.length === 0 && (
                <div className="empty-library">No songs match “{search}”. Try another search.</div>
              )}
            </div>
          </section>
        </main>

        <aside className="right-panel">
          <section className={`side-panel now-panel ${collapsedNowPlaying ? "collapsed" : ""}`} id="now-playing-panel">
            <div className="panel-header">
              <span>NOW PLAYING</span>
              <button title={collapsedNowPlaying ? "Expand panel" : "Collapse panel"} onClick={() => setCollapsedNowPlaying((value) => !value)}>{collapsedNowPlaying ? "⌄" : "⌃"}</button>
            </div>
            {!collapsedNowPlaying && <>
            <CoverArt song={displaySong} className={"now-cover" + (isPlaying ? " spinning" : "")} />
            <div className="now-track-info">
              <div>
                <h3>{displaySong.title}</h3>
                <p>{displaySong.artist}</p>
              </div>
              <button
                className={likedIds.includes(displaySong.id) ? "heart-button liked" : "heart-button"}
                onClick={() => toggleLiked(displaySong.id)}
              >
                ♥
              </button>
            </div>
            <div className="mini-progress">
              <input
                type="range"
                min="0"
                max={displaySong.duration}
                value={elapsed}
                style={{ "--range-progress": progress + "%" }}
                onChange={handleSeek}
                aria-label="Song progress"
              />
              <span>{formatTime(elapsed)}</span><span>{formatTime(displaySong.duration)}</span>
            </div>
            <div className="mini-controls">
              <button onClick={() => changeSong(-1)} aria-label="Previous track">↶</button>
              <button className="mini-play" onClick={isPlaying ? pauseSong : playSong} aria-label={isPlaying ? "Pause" : "Play"}>{isPlaying ? "Ⅱ" : "▶"}</button>
              <button onClick={() => changeSong(1)} aria-label="Next track">↷</button>
            </div>
            <div className="sync-note"><i /> Playback is synchronized</div>
            </>}
          </section>

          <section className="side-panel people-panel" id="people-panel">
            <div className="panel-header">
              <span>PEOPLE</span>
              <button className="panel-count">{members.length}</button>
            </div>
            <div className="people-list">
              {members.map((member) => (
                <div className="person-row" key={member.id}>
                  <span className="avatar" style={{ background: member.color }}>{member.username.slice(0, 1)}</span>
                  <div><strong>
  {member.username}
  {member.username === username ? " (you)" : ""}
</strong><small>{member.role === "ADMIN" ? "Room admin" : "Listening now"}</small></div>
                  <i className="online-dot" />
                  {isAdmin && member.username !== username && (
                    <button
                      className="member-more"
                      title="Member controls"
                      onClick={() => setMemberMenuId(memberMenuId === member.userId ? null : member.userId)}
                    >
                      •••
                    </button>
                  )}
                  {memberMenuId === member.userId && isAdmin && member.username !== username && (
                      <div className="member-menu">
                        {member.role === "ADMIN" ? (
                          <button onClick={() => { demoteMember(member.userId); setMemberMenuId(null); }}>Demote</button>
                        ) : (
                          <button onClick={() => { promoteMember(member.userId); setMemberMenuId(null); }}>Promote</button>
                        )}
                        <button className="danger" onClick={() => { removeMember(member.userId); setMemberMenuId(null); }}>Remove</button>
                      </div>
                    )}
                </div>
              ))}
            </div>
          </section>

          <section className="side-panel queue-panel" id="queue-panel">
            <div className="panel-header">
              <span>SHARED QUEUE</span>
              <button className="panel-count">{queue.length}</button>
            </div>
            {queue.length ? (
              <div className="queue-list">
                {queue.map((song, index) => (
                  <div className="queue-row" key={song.id}>
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    <CoverArt song={song} className="queue-cover" />
                    <div><strong>{song.title}</strong><small>{song.artist}</small></div>
                    {isAdmin && <button onClick={() => removeQueueItem(song)} aria-label="Remove from queue">×</button>}
                  </div>
                ))}
              </div>
            ) : <p className="empty-queue">The shared queue is ready for your picks.</p>}
          </section>

          <section className="side-panel chat-panel" id="chat-panel">
            <div className="panel-header">
              <span>ROOM CHAT</span>
              <button className="panel-count">{chatMessages.length}</button>
            </div>
            <div className="chat-list">
              {chatMessages.map((message) => (
                <article className={"chat-message" + (message.mine ? " mine" : "")} key={message.id}>
                  {!message.mine && <span className="chat-avatar">{message.username.slice(0, 1)}</span>}
                  <div><strong>{message.mine ? "You" : message.username}</strong><p>{message.message}</p><small>{formatChatTime(message.timestamp)}</small></div>
                </article>
              ))}
            </div>
            <div className="chat-compose">
              <input
                value={chatInput}
                onChange={(event) => setChatInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") sendChatMessage();
                }}
                placeholder="Message the room..."
              />
              <button onClick={sendChatMessage} disabled={!chatInput.trim()} aria-label="Send message">↑</button>
            </div>
          </section>
        </aside>
      </div>

      <audio ref={audioRef} onEnded={handleSongEnded} preload="metadata" />
      {needsSync && <button className="sync-recovery" onClick={syncAndPlay}>Sync &amp; Play</button>}

      <footer className="bottom-player">
        <div className="bottom-song">
          <CoverArt song={displaySong} className="bottom-cover" />
          <div><strong>{displaySong.title}</strong><span>{displaySong.artist}</span></div>
          <button className={likedIds.includes(displaySong.id) ? "bottom-like liked" : "bottom-like"} onClick={() => toggleLiked(displaySong.id)}>♥</button>
        </div>
        <div className="bottom-controls">
          <div className="bottom-buttons">
            <button className={shuffleOn ? "active-control" : ""} onClick={() => { const next = !shuffleOn; setShuffleOn(next); showNotice(next ? "Shuffle on" : "Shuffle off"); }} aria-label="Shuffle">⌘</button>
            <button onClick={() => changeSong(-1)} aria-label="Previous">↶</button>
            <button className="bottom-play" onClick={isPlaying ? pauseSong : playSong}>{isPlaying ? "Ⅱ" : "▶"}</button>
            <button onClick={() => changeSong(1)} aria-label="Next">↷</button>
            <button className={repeatMode !== "off" ? "active-control" : ""} onClick={() => { const next = repeatMode === "off" ? "one" : repeatMode === "one" ? "all" : "off"; setRepeatMode(next); showNotice(next === "off" ? "Repeat off" : next === "one" ? "Repeat one" : "Repeat all"); }} aria-label="Repeat">↻</button>
          </div>
          <div className="bottom-progress">
            <span>{formatTime(elapsed)}</span>
            <input type="range" min="0" max={displaySong.duration} value={elapsed} style={{ "--range-progress": progress + "%" }} onChange={handleSeek} />
            <span>{formatTime(displaySong.duration)}</span>
          </div>
        </div>
        <div className="bottom-tools">
          <button title="Queue" onClick={() => scrollToSection("queue-panel", "room")}>≋</button>
          <button title="Connect to a device" onClick={() => showNotice("Device connection is not configured yet.")}>▣</button>
          <span>◖</span><input type="range" min="0" max="100" value={volume} style={{ "--range-progress": volume + "%" }} onChange={(event) => updateVolume(event.target.value)} aria-label="Volume" />
          <button title="Full screen" onClick={async () => { try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen(); else await document.exitFullscreen(); } catch { showNotice("Fullscreen is not available in this browser context."); } }}>⛶</button>
        </div>
      </footer>
      {showPlaylistModal && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowPlaylistModal(false); }}>
          <div className="playlist-modal" role="dialog" aria-modal="true" aria-label="Create playlist">
            <div className="playlist-modal-head"><div><span className="kicker">YOUR COLLECTION</span><h3>Create playlist</h3></div><button onClick={() => setShowPlaylistModal(false)} aria-label="Close">×</button></div>
            <input autoFocus value={newPlaylistName} onChange={(event) => setNewPlaylistName(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") createPlaylist(); }} placeholder="Playlist name" />
            <div className="playlist-modal-actions"><button onClick={() => setShowPlaylistModal(false)}>Cancel</button><button className="primary" onClick={createPlaylist}>Create</button></div>
          </div>
        </div>
      )}
      {notice && <div className="toast" role="status">{notice}</div>}
    </div>
  );
}

function CoverArt({ song, className = "" }) {
  return (
    <span className={"cover-art " + className} style={{ background: song.color, ...(song.coverUrl ? { backgroundImage: `url(${song.coverUrl})`, backgroundSize: "cover", backgroundPosition: "center" } : {}) }}>
      {!song.coverUrl && <i>{song.cover || "♫"}</i>}
      {!song.coverUrl && <b />}
    </span>
  );
}

function formatTime(seconds) {
  const value = Number(seconds) || 0;
  return Math.floor(value / 60) + ":" + String(Math.floor(value % 60)).padStart(2, "0");
}

const APP_CSS = `
  :root { color-scheme: dark; font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
  * { box-sizing: border-box; }
  html, body, #root { width: 100%; min-width: 0; min-height: 100%; margin: 0; }
  button, input { font: inherit; }
  button { color: inherit; }
  button:focus-visible, input:focus-visible { outline: 2px solid #e8b66a; outline-offset: 2px; }

  .entry-page { min-height: 100vh; width: 100vw; overflow: hidden; position: relative; display: grid; grid-template-columns: minmax(360px, .92fr) minmax(380px, 1.08fr); background: #11110f; color: #fcfaf3; }
  .entry-page::before { content: ""; position: absolute; inset: 0; opacity: .24; pointer-events: none; background-image: linear-gradient(rgba(255,255,255,.018) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.014) 1px, transparent 1px); background-size: 36px 36px; }
  .ambient { position: absolute; border-radius: 50%; filter: blur(18px); pointer-events: none; }
  .ambient-one { height: 460px; width: 460px; left: -180px; top: -160px; background: radial-gradient(circle, rgba(230,147,80,.25), transparent 69%); }
  .ambient-two { height: 520px; width: 520px; right: -160px; bottom: -250px; background: radial-gradient(circle, rgba(90,158,138,.22), transparent 67%); }
  .auth-card, .lobby-card { align-self: center; justify-self: center; width: min(430px, calc(100% - 48px)); position: relative; z-index: 1; }
  .brand-lockup { display: inline-flex; align-items: center; gap: 10px; font-size: 21px; font-weight: 800; letter-spacing: -.04em; }
  .brand-mark { width: 34px; height: 34px; border-radius: 11px; display: grid; place-items: center; color: #171613; background: #e8b66a; font-size: 21px; line-height: 1; box-shadow: 0 8px 22px rgba(232,182,106,.25); }
  .auth-card .brand-lockup { margin-bottom: 73px; }
  .kicker { margin: 0 0 11px; color: #e8b66a; font-size: 10px; letter-spacing: .17em; font-weight: 800; }
  .auth-card h1, .lobby-card h1 { margin: 0; font-size: clamp(35px, 4.2vw, 54px); letter-spacing: -.065em; line-height: .98; }
  .entry-copy { color: #a8a59c; line-height: 1.65; margin: 19px 0 30px; font-size: 14px; max-width: 390px; }
  .auth-tabs { height: 43px; padding: 4px; display: grid; grid-template-columns: 1fr 1fr; border-radius: 10px; background: #20201c; margin-bottom: 23px; }
  .auth-tabs button { border: 0; border-radius: 7px; cursor: pointer; background: transparent; color: #98958c; font-weight: 700; font-size: 13px; }
  .auth-tabs button.active { background: #34332d; color: #fffdf8; box-shadow: 0 2px 6px rgba(0,0,0,.15); }
  .field-label { display: grid; gap: 8px; margin: 14px 0; color: #cfcbc0; font-size: 11px; letter-spacing: .05em; font-weight: 700; }
  .field-label input, .join-row input { height: 49px; width: 100%; border: 1px solid #35342d; border-radius: 9px; padding: 0 14px; background: #1a1a17; color: #fffdf7; font-size: 14px; outline: none; }
  .field-label input::placeholder, .join-row input::placeholder { color: #69675f; }
  .field-label input:focus, .join-row input:focus { border-color: #e8b66a; box-shadow: 0 0 0 3px rgba(232,182,106,.09); }
  .primary-cta { height: 50px; width: 100%; border: 0; border-radius: 9px; padding: 0 16px; display: flex; align-items: center; justify-content: center; gap: 13px; cursor: pointer; background: #e8b66a; color: #1c1914; font-size: 13px; font-weight: 850; transition: transform .18s, background .18s; }
  .primary-cta:hover { transform: translateY(-1px); background: #f1c47f; }
  .primary-cta span:last-child { font-size: 19px; font-weight: 400; }
  .preview-button, .text-button { margin: 15px auto 0; display: flex; gap: 8px; border: 0; background: none; color: #9f9b91; cursor: pointer; font-size: 12px; }
  .preview-button:hover, .text-button:hover { color: #f4f0e7; }
  .form-message { margin: 14px 0; padding: 10px 12px; border-radius: 8px; font-size: 12px; line-height: 1.4; }
  .form-message.error { color: #ffbbb7; background: rgba(176,61,55,.16); border: 1px solid rgba(234,107,101,.25); }
  .form-message.success { color: #b9e2c6; background: rgba(59,125,83,.16); border: 1px solid rgba(112,193,138,.22); }
  .entry-art { position: relative; z-index: 1; display: grid; place-items: center; overflow: hidden; background: linear-gradient(128deg, #1c2020 0%, #31453f 100%); }
  .entry-art::before { content: ""; position: absolute; width: 88%; aspect-ratio: 1; border-radius: 50%; border: 1px solid rgba(232,214,168,.08); box-shadow: 0 0 0 55px rgba(232,214,168,.035), 0 0 0 113px rgba(232,214,168,.025), 0 0 0 180px rgba(232,214,168,.02); }
  .entry-record { width: min(42vw, 390px); aspect-ratio: 1; display: grid; place-items: center; position: relative; border-radius: 50%; background: repeating-radial-gradient(circle at center, #151918 0 2px, #29302c 3px 5px, #151918 6px 8px); box-shadow: 0 27px 45px rgba(0,0,0,.43), inset 0 0 25px rgba(0,0,0,.65); transform: rotate(-12deg); }
  .record-groove { position: absolute; border: 1px solid rgba(255,255,255,.06); border-radius: 50%; }
  .groove-a { inset: 16%; } .groove-b { inset: 31%; }
  .record-label { width: 35%; aspect-ratio: 1; border: 8px solid rgba(231,185,106,.28); border-radius: 50%; display: grid; place-items: center; background: #e8b66a; color: #1e322d; font-size: 62px; font-family: Georgia, serif; }
  .entry-quote { position: absolute; left: 11%; bottom: 11%; color: #eae5d9; font-family: Georgia, serif; font-size: clamp(18px, 2vw, 27px); line-height: 1.35; }
  .entry-quote span { color: #e8b66a; font-size: 54px; vertical-align: -20px; margin-right: 5px; }
  .lobby-page { grid-template-columns: 1fr; }
  .lobby-card { max-width: 510px; }
  .top-line { display: flex; align-items: center; justify-content: space-between; margin-bottom: 82px; }
  .text-button { margin: 0; }
  .lobby-actions { margin-top: 33px; }
  .round-plus { width: 20px; height: 20px; display: grid; place-items: center; border-radius: 50%; color: #e8b66a; background: #24221c; font-size: 17px; }
  .divider { display: flex; align-items: center; gap: 10px; margin: 24px 0; color: #77746c; font-size: 9px; font-weight: 800; letter-spacing: .14em; }
  .divider::before, .divider::after { content: ""; height: 1px; flex: 1; background: #36342e; }
  .join-row { display: flex; gap: 9px; }
  .join-row input { text-transform: uppercase; letter-spacing: .09em; }
  .join-button { flex: 0 0 auto; height: 49px; padding: 0 18px; border: 1px solid #4b483e; border-radius: 9px; cursor: pointer; background: #26251f; color: #f5f0e4; font-size: 12px; font-weight: 750; }
  .join-button:hover { border-color: #e8b66a; }

  .music-app { --bg: #11110f; --surface: #191916; --surface-hi: #22221e; --line: #2c2c27; --muted: #96948c; --cream: #f8f5ed; --accent: #e8b66a; min-height: 100vh; width: 100vw; overflow: hidden; color: var(--cream); background: var(--bg); padding-bottom: 90px; }
  .app-header { height: 69px; display: flex; align-items: center; gap: 22px; padding: 0 22px; border-bottom: 1px solid var(--line); background: rgba(17,17,15,.97); position: relative; z-index: 10; }
  .header-start { display: flex; align-items: center; gap: 27px; flex: 0 0 246px; }
  .app-brand { font-size: 19px; } .app-brand .brand-mark { width: 29px; height: 29px; border-radius: 9px; font-size: 17px; }
  .header-arrows { display: flex; gap: 6px; }
  .header-arrows button, .round-control, .more-button, .mini-controls button, .bottom-buttons button, .bottom-tools button { border: 0; cursor: pointer; background: transparent; }
  .header-arrows button { width: 28px; height: 28px; display: grid; place-items: center; border-radius: 50%; color: #b6b2a8; background: #23231f; font-size: 22px; line-height: 1; }
  .header-search { position: relative; height: 37px; min-width: 160px; max-width: 505px; flex: 1; display: flex; align-items: center; gap: 9px; padding: 0 12px; border: 1px solid #36352f; border-radius: 7px; background: #20201c; color: #86837a; }
  .header-search span { font-size: 22px; transform: rotate(-18deg); }
  .header-search input { min-width: 0; width: 100%; border: 0; outline: 0; background: transparent; color: #f8f5ed; font-size: 12px; }
  .header-search input::placeholder { color: #77746c; } .header-search button { border: 0; cursor: pointer; color: #aaa69a; background: transparent; font-size: 20px; }
  .header-end { margin-left: auto; display: flex; align-items: center; gap: 14px; }
  .sync-chip, .live-indicator, .tiny-sync, .sync-note { display: inline-flex; align-items: center; gap: 6px; color: #b8d8bd; font-size: 10px; font-weight: 750; }
  .sync-chip { padding: 7px 9px; border-radius: 7px; border: 1px solid rgba(107,183,129,.17); background: rgba(44,91,55,.19); }
  .sync-chip i, .live-indicator i, .tiny-sync i, .sync-note i, .online-dot { height: 6px; width: 6px; flex: 0 0 6px; border-radius: 50%; display: inline-block; background: #74d28d; box-shadow: 0 0 0 3px rgba(116,210,141,.09); }
  .profile-button { display: grid; grid-template-columns: 27px max-content; column-gap: 7px; align-items: center; padding: 0; border: 0; cursor: pointer; background: transparent; text-align: left; }
  .profile-button > span { width: 27px; height: 27px; grid-row: span 2; display: grid; place-items: center; border-radius: 50%; background: #ba8064; color: #251b16; font-size: 11px; font-weight: 900; }
  .profile-button b { font-size: 11px; } .profile-button small { color: #a69977; font-size: 8px; font-weight: 800; letter-spacing: .09em; }
  .leave-room-button { border: 1px solid #51473c; border-radius: 6px; padding: 7px 9px; cursor: pointer; background: transparent; color: #d2c4ae; font-size: 10px; font-weight: 750; }
  .leave-room-button:hover { border-color: #d4877e; color: #f0aca1; }
  .mobile-tabs { display: none; }
  .workspace { min-height: calc(100vh - 159px); display: grid; grid-template-columns: 247px minmax(390px, 1fr) 337px; }
  .left-rail { display: flex; min-height: 0; flex-direction: column; padding: 23px 15px 14px; border-right: 1px solid var(--line); background: #151512; }
  .room-summary { display: grid; grid-template-columns: 39px 1fr; gap: 10px; align-items: center; margin: 0 5px 25px; }
  .room-orb { height: 39px; width: 39px; display: grid; place-items: center; border-radius: 12px; background: linear-gradient(145deg, #1a4d47, #74a986); color: #edf5ce; font-size: 19px; box-shadow: inset 0 1px rgba(255,255,255,.18); }
  .rail-eyebrow { display: block; margin-bottom: 3px; color: #8a877d; font-size: 8px; font-weight: 800; letter-spacing: .1em; }
  .room-summary strong { display: block; overflow: hidden; color: #e9e5da; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; }
  .room-code { display: flex; gap: 4px; margin: 5px 0 0; padding: 0; border: 0; cursor: pointer; background: transparent; color: #9d998e; font-size: 9px; letter-spacing: .05em; }
  .room-code span { color: #e8b66a; } .room-code em { font-size: 11px; font-style: normal; }
  .side-nav { display: grid; gap: 3px; }
  .nav-item { height: 36px; width: 100%; display: flex; align-items: center; gap: 11px; padding: 0 9px; border: 0; border-radius: 6px; cursor: pointer; background: transparent; color: #98958b; text-align: left; font-size: 12px; font-weight: 650; }
  .nav-item > span { width: 15px; color: #aaa79c; font-size: 17px; text-align: center; } .nav-item b { margin-left: auto; color: #aca89c; font-size: 10px; }
  .nav-item:hover { background: #21211d; color: #eeeadf; } .nav-item.active { background: #26251f; color: #f4eee2; }
  .nav-item.active span { color: #e8b66a; }
  .side-heading { display: flex; justify-content: space-between; align-items: center; margin: 27px 9px 8px; color: #807d74; font-size: 9px; font-weight: 800; letter-spacing: .12em; }
  .side-heading button { border: 0; cursor: pointer; background: none; color: #a8a396; font-size: 18px; } .room-nav .nav-item { height: 35px; }
  .rail-divider { height: 1px; margin: 22px 8px 14px; background: var(--line); }
  .playlist-label { margin: 0 9px 8px; color: #807d74; font-size: 9px; font-weight: 800; letter-spacing: .12em; }
  .collection-item { height: 37px; display: flex; align-items: center; gap: 10px; padding: 0 9px; border: 0; cursor: pointer; background: transparent; color: #a09d93; text-align: left; font-size: 11px; }
  .collection-item:hover { color: #f4f1e9; } .liked-icon { color: #e8b66a; font-size: 16px; }
  .collection-cover { width: 20px; height: 20px; display: grid; place-items: center; border-radius: 4px; color: #fff; font-size: 11px; }
  .cover-a { background: linear-gradient(135deg,#4865a2,#dca6ce); } .cover-b { background: linear-gradient(135deg,#b77942,#f1d66f); }
  .rail-footer { margin-top: auto; padding: 16px 8px 1px; } .tiny-sync { color: #919f86; font-size: 9px; }
  .tiny-sync i { width: 5px; height: 5px; flex-basis: 5px; box-shadow: none; }
  .admin-switch { display: flex; justify-content: space-between; width: 100%; margin-top: 13px; padding: 0; border: 0; cursor: pointer; background: transparent; color: #b1aa98; font-size: 9px; }
  .admin-switch span { color: var(--accent); }
  .music-main { min-width: 0; overflow-y: auto; background: #181815; }
  .hero-section { min-height: 307px; position: relative; overflow: hidden; padding: 25px clamp(24px, 4vw, 52px) 30px; border-bottom: 1px solid var(--line); }
  .hero-backdrop { position: absolute; inset: 0; opacity: .17; filter: saturate(.8); }
  .hero-backdrop::after { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, #181815 0%, rgba(24,24,21,.55) 55%, #181815 100%), linear-gradient(0deg, #181815 0%, transparent 50%); }
  .hero-content { position: relative; } .hero-topline { display: flex; justify-content: space-between; align-items: center; color: #aaa69a; font-size: 10px; }
  .live-indicator { padding: 5px 7px; border-radius: 5px; background: rgba(57,111,68,.21); color: #b8d8bd; font-size: 9px; letter-spacing: .08em; }
  .hero-details { display: flex; align-items: end; gap: clamp(18px, 3vw, 30px); margin-top: 30px; }
  .cover-art { position: relative; flex: 0 0 auto; display: grid; place-items: center; overflow: hidden; color: rgba(255,255,255,.83); border-radius: 7px; box-shadow: 0 12px 25px rgba(0,0,0,.25); isolation: isolate; }
  .cover-art::before { content: ""; position: absolute; width: 87%; height: 87%; border: 1px solid rgba(255,255,255,.22); border-radius: 50%; opacity: .6; }
  .cover-art::after { content: ""; position: absolute; inset: 0; background: linear-gradient(135deg, rgba(255,255,255,.19), transparent 42%, rgba(0,0,0,.22)); mix-blend-mode: overlay; }
  .cover-art i { position: relative; z-index: 1; font-style: normal; font-family: Georgia, serif; font-size: 34%; } .cover-art b { position: absolute; height: 9%; aspect-ratio: 1; border-radius: 50%; background: #ede7da; }
  .hero-cover { width: clamp(118px, 13vw, 155px); border-radius: 10px; aspect-ratio: 1; } .hero-cover i { font-size: 59px; }
  .hero-copy { min-width: 0; padding-bottom: 1px; } .hero-copy p { margin: 0 0 7px; color: #d8d0bf; font-size: 9px; font-weight: 800; letter-spacing: .13em; }
  .hero-copy h1 { overflow: hidden; margin: 0; color: #fffdf5; text-overflow: ellipsis; white-space: nowrap; font-size: clamp(31px, 4vw, 52px); letter-spacing: -.065em; line-height: .97; }
  .artist-line { display: flex; flex-wrap: wrap; gap: 7px; margin-top: 12px; color: #cac6bb; font-size: 12px; } .artist-line span:nth-child(even) { color: #e8b66a; }
  .hero-actions { display: flex; align-items: center; gap: 10px; margin-top: 20px; }
  .round-control { width: 32px; height: 32px; display: grid; place-items: center; border: 1px solid #514d43; border-radius: 50%; color: #d9d3c7; font-size: 15px; }
  .round-control:hover, .more-button:hover { border-color: #e8b66a; color: #fff; } .round-control.primary { width: 38px; height: 38px; border: 0; background: var(--accent); color: #211b14; font-size: 14px; } .round-control.liked, .heart-button.liked, .bottom-like.liked { color: #e8b66a; }
  .more-button { width: 30px; color: #c4bdaf; font-size: 16px; letter-spacing: 1px; }
  .library-section { padding: 29px clamp(24px, 4vw, 52px) 0; } .song-library { padding-bottom: 43px; }
  .section-heading { display: flex; align-items: flex-end; justify-content: space-between; gap: 10px; margin-bottom: 17px; } .section-heading .kicker { margin-bottom: 5px; color: #9b978d; font-size: 8px; }
  .section-heading h2 { margin: 0; color: #f5f1e8; font-size: 20px; letter-spacing: -.04em; }
  .see-all-button { border: 0; cursor: pointer; background: transparent; color: #c7a875; font-size: 10px; font-weight: 750; } .see-all-button span { margin-left: 5px; font-size: 15px; }
  .recommendation-grid { display: grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap: 11px; }
  .recommendation-card { min-width: 0; position: relative; padding: 10px; border: 1px solid transparent; border-radius: 8px; cursor: pointer; background: #22221e; text-align: left; transition: background .18s, transform .18s; }
  .recommendation-card:hover { transform: translateY(-2px); background: #2a2a25; border-color: #3b392f; }
  .recommendation-card .cover-art { width: 100%; aspect-ratio: 1.05; } .recommendation-card strong, .recommendation-card > span { display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  .recommendation-card strong { margin-top: 10px; color: #eeeae0; font-size: 11px; } .recommendation-card > span { margin-top: 3px; color: #99968b; font-size: 9px; }
  .quick-play { height: 29px; width: 29px; display: grid; place-items: center; position: absolute; right: 16px; bottom: 35px; border-radius: 50%; opacity: 0; transform: translateY(4px); background: var(--accent); color: #2a2116; font-size: 11px; font-style: normal; transition: opacity .15s, transform .15s; }
  .recommendation-card:hover .quick-play { opacity: 1; transform: translateY(0); }
  .song-total { color: #99958a; font-size: 10px; }
  .library-table { min-width: 0; overflow: hidden; border-top: 1px solid var(--line); }
  .song-row { min-height: 57px; display: grid; grid-template-columns: 30px minmax(155px,1.7fr) minmax(88px,.8fr) 39px 71px; align-items: center; gap: 8px; padding: 0 5px; border-bottom: 1px solid rgba(54,53,47,.7); }
  .song-row:not(.table-header):hover, .song-row.selected { background: #24241f; } .song-row.selected { box-shadow: inset 2px 0 var(--accent); }
  .table-header { min-height: 31px; color: #77746b; font-size: 8px; font-weight: 800; letter-spacing: .11em; } .table-header span:first-child { text-align: center; }
  .song-index { height: 30px; border: 0; cursor: pointer; background: transparent; color: #878379; font-size: 10px; } .selected .song-index { color: var(--accent); }
  .song-title-cell { min-width: 0; display: flex; align-items: center; gap: 10px; padding: 0; border: 0; cursor: pointer; background: transparent; color: inherit; text-align: left; }
  .row-cover { width: 33px; aspect-ratio: 1; border-radius: 5px; } .row-cover i { font-size: 12px; }
  .song-title-cell > span { min-width: 0; } .song-title-cell strong, .song-title-cell small { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .song-title-cell strong { color: #e7e2d7; font-size: 11px; } .selected .song-title-cell strong { color: #efc67f; } .song-title-cell small { margin-top: 3px; color: #939086; font-size: 9px; }
  .album-cell, .time-cell { overflow: hidden; color: #929086; text-overflow: ellipsis; white-space: nowrap; font-size: 10px; } .time-cell { text-align: right; }
  .queue-action { justify-self: end; height: 25px; border: 1px solid #504d43; border-radius: 4px; cursor: pointer; background: transparent; color: #c4beaf; font-size: 9px; font-weight: 750; }
  .queue-action:hover { border-color: var(--accent); color: var(--accent); } .queue-action.queued { border-color: rgba(101,186,126,.44); color: #9dd3a8; }
  .empty-library { padding: 35px 10px; color: #969186; font-size: 12px; text-align: center; }

  .right-panel { min-height: 0; overflow-y: auto; padding: 17px 15px 20px; border-left: 1px solid var(--line); background: #151512; }
  .side-panel { border-bottom: 1px solid var(--line); padding: 0 0 18px; margin-bottom: 17px; } .chat-panel { border: 0; margin-bottom: 0; }
  .panel-header { height: 21px; display: flex; align-items: center; justify-content: space-between; margin-bottom: 13px; color: #aaa69a; font-size: 9px; font-weight: 850; letter-spacing: .12em; }
  .panel-header button { border: 0; cursor: pointer; background: transparent; color: #b8b2a4; } .panel-count { min-width: 19px; height: 19px; border-radius: 50%; background: #292923 !important; font-size: 9px; }
  .now-cover { width: 100%; aspect-ratio: 1.22; border-radius: 8px; } .now-cover i { font-size: 58px; }
  .now-cover.spinning::before { animation: subtlePulse 2.2s ease-in-out infinite; }
  @keyframes subtlePulse { 50% { transform: scale(.88); opacity: .35; } }
  .now-track-info { display: flex; align-items: center; justify-content: space-between; gap: 9px; margin-top: 12px; } .now-track-info h3 { margin: 0; color: #f3eee3; font-size: 13px; letter-spacing: -.02em; } .now-track-info p { margin: 3px 0 0; color: #a19d92; font-size: 10px; }
  .heart-button { border: 0; cursor: pointer; background: transparent; color: #918d81; font-size: 17px; }
  .mini-progress { display: grid; grid-template-columns: 1fr 1fr; gap: 3px; margin-top: 14px; color: #89857a; font-size: 8px; } .mini-progress input { grid-column: 1 / -1; width: 100%; } .mini-progress span:last-child { text-align: right; }
  input[type="range"] { height: 3px; appearance: none; cursor: pointer; border-radius: 2px; background: linear-gradient(90deg, var(--accent) 0%, var(--accent) var(--range-progress, 36%), #514e45 var(--range-progress, 36%), #514e45 100%); accent-color: var(--accent); }
  input[type="range"]::-webkit-slider-thumb { width: 9px; height: 9px; appearance: none; border-radius: 50%; background: #f4e6cb; } input[type="range"]::-moz-range-thumb { width: 9px; height: 9px; border: 0; border-radius: 50%; background: #f4e6cb; }
  .mini-controls { display: flex; align-items: center; justify-content: center; gap: 18px; margin-top: 13px; } .mini-controls button { color: #d7d0c3; font-size: 18px; } .mini-controls .mini-play { width: 34px; height: 34px; display: grid; place-items: center; border-radius: 50%; background: var(--accent); color: #261f17; font-size: 13px; }
  .sync-note { justify-content: center; margin-top: 13px; color: #94af98; font-size: 8px; } .sync-note i { width: 4px; height: 4px; flex-basis: 4px; box-shadow: none; }
  .people-list { display: grid; gap: 10px; }.person-row { min-width: 0; display: grid; grid-template-columns: 26px minmax(0,1fr) 6px auto; gap: 8px; align-items: center; }
  .avatar, .chat-avatar { width: 26px; aspect-ratio: 1; display: grid; place-items: center; border-radius: 50%; color: #1a1a17; font-size: 10px; font-weight: 900; }
  .person-row strong, .person-row small { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .person-row strong { color: #dfdbd0; font-size: 10px; } .person-row small { margin-top: 2px; color: #87847b; font-size: 8px; } .online-dot { height: 5px; width: 5px; box-shadow: none; }
  .member-more { padding: 2px; border: 0; cursor: pointer; background: transparent; color: #89857a; font-size: 11px; letter-spacing: 1px; }
  .queue-list { display: grid; gap: 9px; } .queue-row { display: grid; grid-template-columns: 16px 29px minmax(0,1fr) 18px; gap: 8px; align-items: center; }
  .queue-row > span { color: #77746a; font-size: 9px; } .queue-cover { width: 29px; aspect-ratio: 1; border-radius: 4px; } .queue-cover i { font-size: 11px; }
  .queue-row strong, .queue-row small { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }.queue-row strong { color: #dad5ca; font-size: 10px; }.queue-row small { margin-top: 2px; color: #88847a; font-size: 8px; }
  .queue-row button { border: 0; cursor: pointer; background: transparent; color: #a39e92; font-size: 16px; }.queue-row button:hover { color: #ed9a8e; }.empty-queue { margin: 0; color: #89867c; font-size: 10px; line-height: 1.5; }
  .chat-panel { display: flex; flex-direction: column; min-height: 190px; } .chat-list { display: grid; gap: 10px; max-height: 160px; overflow-y: auto; padding-right: 2px; }
  .chat-message { display: grid; grid-template-columns: 23px minmax(0,1fr); gap: 7px; }.chat-message.mine { grid-template-columns: 1fr; text-align: right; }.chat-avatar { width: 23px; background: #92b2ba; font-size: 8px; }
  .chat-message strong { display: block; color: #b9b4a9; font-size: 8px; }.chat-message p { display: inline-block; max-width: 100%; margin: 3px 0 2px; padding: 6px 8px; border-radius: 2px 7px 7px 7px; background: #282823; color: #e3ddd1; font-size: 10px; line-height: 1.35; text-align: left; }.chat-message.mine p { border-radius: 7px 2px 7px 7px; background: #3d3427; }.chat-message small { color: #77736b; font-size: 7px; }
  .chat-compose { display: flex; gap: 6px; margin-top: 12px; padding-top: 10px; border-top: 1px solid rgba(54,53,47,.72); }.chat-compose input { min-width: 0; flex: 1; height: 30px; border: 1px solid #3a3932; border-radius: 5px; padding: 0 8px; outline: 0; background: #20201b; color: #eee9de; font-size: 10px; }.chat-compose button { width: 30px; border: 0; border-radius: 5px; cursor: pointer; background: var(--accent); color: #302516; font-size: 16px; }.chat-compose button:disabled { cursor: default; opacity: .38; }

  .bottom-player { height: 90px; position: fixed; right: 0; bottom: 0; left: 0; z-index: 20; display: grid; grid-template-columns: minmax(225px,1fr) minmax(280px,1.3fr) minmax(190px,1fr); align-items: center; gap: 20px; padding: 10px 20px; border-top: 1px solid #35342e; background: #1b1b17; box-shadow: 0 -8px 21px rgba(0,0,0,.14); }
  .bottom-song { min-width: 0; display: flex; align-items: center; gap: 10px; }.bottom-cover { width: 51px; aspect-ratio: 1; border-radius: 5px; }.bottom-cover i { font-size: 18px; }.bottom-song > div { min-width: 0; }.bottom-song strong, .bottom-song span { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }.bottom-song strong { color: #eae4d8; font-size: 11px; }.bottom-song span { margin-top: 4px; color: #8f8b80; font-size: 9px; }.bottom-like { margin-left: 1px; border: 0; cursor: pointer; background: transparent; color: #7f7c72; font-size: 15px; }
  .bottom-controls { display: grid; justify-items: center; gap: 7px; }.bottom-buttons { display: flex; align-items: center; gap: 17px; }.bottom-buttons button { color: #c5bfb2; font-size: 16px; }.bottom-buttons button:hover { color: var(--accent); }.bottom-buttons .bottom-play { width: 31px; height: 31px; display: grid; place-items: center; border-radius: 50%; background: var(--accent); color: #2d2317; font-size: 12px; }
  .bottom-progress { width: min(100%, 440px); display: grid; grid-template-columns: 28px 1fr 28px; gap: 6px; align-items: center; color: #88847a; font-size: 8px; }.bottom-progress input { width: 100%; }.bottom-progress span:last-child { text-align: right; }
  .bottom-tools { justify-self: end; display: flex; align-items: center; gap: 10px; color: #b0aa9d; }.bottom-tools button { color: #b0aa9d; font-size: 15px; }.bottom-tools > span { color: #9b978d; font-size: 13px; }.bottom-tools input { width: 65px; }  .profile-wrap { position: relative; }
  .profile-menu { position: absolute; right: 0; top: calc(100% + 9px); z-index: 80; min-width: 170px; padding: 10px; border: 1px solid #3a3933; border-radius: 10px; background: #22221e; box-shadow: 0 16px 35px rgba(0,0,0,.45); }
  .profile-menu strong, .profile-menu small { display: block; }
  .profile-menu strong { color: #f5f0e7; font-size: 12px; }
  .profile-menu small { margin: 3px 0 8px; color: #8f8b80; font-size: 9px; }
  .profile-menu button, .more-menu button { width: 100%; border: 0; border-radius: 6px; padding: 8px 9px; background: transparent; color: #ded9ce; text-align: left; cursor: pointer; font-size: 10px; }
  .profile-menu button:hover, .more-menu button:hover { background: #302f29; }
  .profile-menu .danger, .more-menu .danger { color: #efaaa0; }
  .more-wrap { position: relative; }
  .more-menu { position: absolute; left: 0; top: calc(100% + 6px); z-index: 70; min-width: 170px; padding: 6px; border: 1px solid #3a3933; border-radius: 9px; background: #22221e; box-shadow: 0 15px 30px rgba(0,0,0,.42); }
  .search-results { position: absolute; left: 0; right: 0; top: calc(100% + 7px); z-index: 100; padding: 6px; border: 1px solid #3a3933; border-radius: 9px; background: #22221e; box-shadow: 0 18px 35px rgba(0,0,0,.45); }
  .search-results > button { width: 100%; display: flex; align-items: center; gap: 9px; border: 0; border-radius: 6px; padding: 7px; background: transparent; color: #eee9df; cursor: pointer; text-align: left; }
  .search-results > button:hover { background: #302f29; }
.search-result-cover {
  width: 48px !important;
  height: 48px !important;
  min-width: 48px !important;
  min-height: 48px !important;
  flex: 0 0 48px !important;

  border-radius: 5px !important;
  overflow: hidden !important;

  transform: none !important;
  rotate: none !important;
  scale: 1 !important;

  background-color: #2a2925;
  background-size: cover !important;
  background-position: center !important;
  background-repeat: no-repeat !important;

  position: relative !important;
}


/* FIX SEARCH RESULT SLANT */
.search-results,
.search-results > button,
.search-results > button > *,
.search-results .search-result-cover,
.search-results .search-result-cover > *,
.search-results span,
.search-results strong,
.search-results small,
.search-results em {
  transform: none !important;
  rotate: none !important;
  scale: 1 !important;
  skew: none !important;
}

.search-results {
  transform-origin: top center !important;
}

.search-results > button {
  position: relative !important;
  display: flex !important;
  flex-direction: row !important;
  align-items: center !important;
  width: 100% !important;
  min-height: 54px !important;
  padding: 7px !important;
  gap: 10px !important;
}

.search-results .search-result-cover {
  width: 48px !important;
  height: 48px !important;
  min-width: 48px !important;
  min-height: 48px !important;
  flex: 0 0 48px !important;
  border-radius: 6px !important;
  overflow: hidden !important;
  background-size: cover !important;
  background-position: center !important;
  background-repeat: no-repeat !important;
}

.search-results button > span {
  flex: 1 !important;
  min-width: 0 !important;
  transform: none !important;
}

.search-results strong,
.search-results small {
  transform: none !important;
  writing-mode: horizontal-tb !important;
  white-space: nowrap !important;
}

.search-results em {
  flex: 0 0 auto !important;
  transform: none !important;
}

    .search-results button > span { min-width: 0; flex: 1; }
  .search-results strong, .search-results small { display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  .search-results strong { font-size: 10px; }
  .search-results small { margin-top: 2px; color: #8e8a80; font-size: 8px; }
  .search-results em { font-style: normal; color: #e8b66a; font-size: 10px; }
  .search-results .search-see-all { justify-content: center; color: #e8b66a; font-weight: 750; font-size: 9px; }
  .search-empty { padding: 12px 9px; color: #9b978d; font-size: 10px; }
  .active-control { color: #e8b66a !important; }
  .now-panel.collapsed .panel-header { margin-bottom: 0; }
  .modal-backdrop { position: fixed; inset: 0; z-index: 120; display: grid; place-items: center; padding: 20px; background: rgba(0,0,0,.58); backdrop-filter: blur(4px); }
  .playlist-modal { width: min(390px, 100%); padding: 18px; border: 1px solid #45433b; border-radius: 13px; background: #1c1c18; box-shadow: 0 25px 70px rgba(0,0,0,.55); }
  .playlist-modal-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 15px; }
  .playlist-modal-head h3 { margin: 0 0 15px; color: #f5f0e7; font-size: 20px; letter-spacing: -.03em; }
  .playlist-modal-head button { border: 0; background: transparent; color: #aaa59a; cursor: pointer; font-size: 20px; }
  .playlist-modal > input { width: 100%; height: 43px; border: 1px solid #393831; border-radius: 8px; padding: 0 11px; background: #131310; color: #f4efe5; outline: none; }
  .playlist-modal > input:focus { border-color: #e8b66a; }
  .playlist-modal-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 14px; }
  .playlist-modal-actions button { border: 1px solid #444239; border-radius: 7px; padding: 8px 13px; background: #27261f; color: #ddd7cb; cursor: pointer; font-size: 10px; }
  .playlist-modal-actions .primary { border-color: #e8b66a; background: #e8b66a; color: #211b14; font-weight: 800; }
.toast { position: fixed; right: 22px; bottom: 107px; z-index: 30; max-width: min(360px, calc(100vw - 44px)); padding: 10px 13px; border: 1px solid #605641; border-radius: 7px; background: #2a281f; color: #ede2cb; box-shadow: 0 12px 30px rgba(0,0,0,.33); font-size: 11px; }

  @media (max-width: 1150px) {
    .workspace { grid-template-columns: 218px minmax(370px,1fr); }
    .right-panel { grid-column: 1 / -1; display: grid; grid-template-columns: minmax(0,1.15fr) minmax(0,1fr) minmax(0,.9fr) minmax(0,1.15fr); gap: 15px; overflow: visible; padding: 16px 18px 20px; border-top: 1px solid var(--line); border-left: 0; }
    .right-panel .side-panel { min-width: 0; margin: 0; padding: 0; border: 0; }.now-cover { aspect-ratio: 1.65; }.chat-list { max-height: 120px; }
    .workspace { min-height: auto; }.music-main { overflow: visible; }.bottom-player { grid-template-columns: minmax(200px,1fr) minmax(270px,1.2fr) minmax(165px,.7fr); }
  }
  @media (max-width: 780px) {
    .entry-page { grid-template-columns: 1fr; }.entry-art { display: none; }.auth-card .brand-lockup { margin-bottom: 50px; }.entry-page { padding: 35px 0; }.lobby-card { align-self: start; margin-top: 18px; }.top-line { margin-bottom: 56px; }
    .music-app { padding-bottom: 75px; }.app-header { height: 60px; gap: 10px; padding: 0 13px; }.header-start { flex: 0 0 auto; gap: 0; }.header-arrows, .profile-button b, .profile-button small, .leave-room-button { display: none; }.header-search { height: 33px; }.header-end { gap: 8px; }.sync-chip { padding: 6px; font-size: 0; }.sync-chip i { margin: 1px; }
    .mobile-tabs { height: 41px; display: grid; grid-template-columns: repeat(3,1fr); border-bottom: 1px solid var(--line); background: #151512; }.mobile-tabs button { border: 0; border-bottom: 2px solid transparent; cursor: pointer; background: transparent; color: #8e8a7f; font-size: 10px; font-weight: 800; }.mobile-tabs button.active { border-bottom-color: var(--accent); color: #f2ecdf; }
    .workspace { display: block; min-height: calc(100vh - 176px); }.left-rail, .right-panel, .music-main { display: none; }.workspace.show-library .left-rail { display: flex; min-height: calc(100vh - 176px); border-right: 0; }.workspace.show-music .music-main { display: block; }.workspace.show-room .right-panel { display: block; min-height: calc(100vh - 176px); border-left: 0; }.workspace.show-room .right-panel .side-panel { margin-bottom: 18px; padding-bottom: 17px; border-bottom: 1px solid var(--line); }.workspace.show-room .right-panel .chat-panel { border-bottom: 0; }.right-panel { padding: 18px 14px; }.now-cover { aspect-ratio: 1.5; }.chat-list { max-height: 190px; }
    .hero-section { min-height: 265px; padding: 21px 18px 25px; }.hero-details { margin-top: 23px; }.hero-topline > span:last-child { display: none; }.hero-cover { width: 106px; }.hero-copy h1 { font-size: 33px; }.artist-line { font-size: 10px; }.library-section { padding: 25px 18px 0; }.song-library { padding-bottom: 25px; }.recommendation-grid { grid-template-columns: repeat(2,minmax(0,1fr)); gap: 9px; }.recommendation-card:nth-child(n+3) { display: none; }.song-row { grid-template-columns: 28px minmax(130px,1fr) 55px; gap: 6px; }.song-row .album-cell, .song-row .time-cell, .table-header span:nth-child(3), .table-header span:nth-child(4) { display: none; }.queue-action { font-size: 0; width: 28px; }.queue-action::first-letter { font-size: 14px; }.queue-action.queued { font-size: 0; }.queue-action.queued::first-letter { font-size: 13px; }
    .bottom-player { height: 75px; grid-template-columns: minmax(0,1fr) auto; gap: 8px; padding: 8px 12px; }.bottom-controls { display: contents; }.bottom-song { min-width: 0; }.bottom-cover { width: 43px; }.bottom-buttons { grid-column: 2; gap: 8px; }.bottom-buttons button:not(.bottom-play) { display: none; }.bottom-progress, .bottom-tools { display: none; }
  }
  @media (max-width: 390px) { .app-brand > span { display: none; }.header-search { min-width: 0; }.hero-cover { width: 92px; }.hero-copy h1 { font-size: 29px; }.hero-actions { gap: 6px; }.round-control { width: 29px; height: 29px; } }

  .member-row-wrap { position: relative; }
  .person-row { position: relative; }
  .member-menu { position: absolute; right: 0; top: 30px; z-index: 40; display: grid; min-width: 110px; padding: 5px; border: 1px solid var(--line); border-radius: 7px; background: #22221e; box-shadow: 0 12px 25px rgba(0,0,0,.35); }
  .member-menu button { border: 0; padding: 7px 9px; cursor: pointer; border-radius: 5px; background: transparent; color: #ddd7ca; text-align: left; font-size: 10px; }
  .member-menu button:hover { background: #302f29; }
  .member-menu .danger { color: #efaaa0; }
  .sync-recovery { position: fixed; right: 20px; bottom: 104px; z-index: 31; border: 1px solid #605641; border-radius: 7px; padding: 9px 12px; cursor: pointer; background: var(--accent); color: #2a2116; font-size: 11px; font-weight: 800; }

  /* Musync UI refresh: visual styles only. */
  html { background: #11110f; }
  #root { border: 0; text-align: left; max-width: none; }
  .entry-page, .music-app { width: 100%; }
  .entry-page { min-height: 100svh; }
  .field-label { font-size: 13px; }
  .entry-copy { font-size: 15px; }
  .primary-cta, .join-button { font-size: 14px; }
  .header-search input, .nav-item, .collection-item { font-size: 13px; }
  .header-search { border-radius: 12px; }
  .nav-item { min-height: 40px; border-radius: 9px; }
  .nav-item.active { box-shadow: inset 3px 0 var(--accent); }
  .side-heading, .playlist-label, .rail-eyebrow { font-size: 10px; color: #aaa69b; }
  .room-summary strong, .song-title-cell strong, .bottom-song strong { font-size: 13px; }
  .song-title-cell small, .album-cell, .time-cell, .bottom-song span { font-size: 12px; color: #b6b1a5; }
  .section-heading h2 { font-size: 23px; }
  .recommendation-card { border-radius: 12px; border-color: var(--line); padding: 11px; }
  .recommendation-card strong { font-size: 13px; }
  .recommendation-card > span { font-size: 11px; color: #b6b1a5; }
  .recommendation-card:focus-visible .quick-play { opacity: 1; transform: none; }
  .song-row { min-height: 64px; }
  .table-header { min-height: 36px; font-size: 10px; color: #b0aba0; }
  .queue-action { min-height: 32px; border-radius: 7px; }
  .panel-header { font-size: 11px; color: #d0cabe; }
  .now-track-info h3 { font-size: 15px; }
  .now-track-info p, .person-row small, .queue-row small, .empty-queue { font-size: 11px; color: #b6b1a5; }
  .person-row strong, .queue-row strong, .chat-message strong { font-size: 12px; }
  .chat-message p { font-size: 13px; overflow-wrap: anywhere; padding: 8px 10px; }
  .chat-message small { font-size: 10px; color: #b6b1a5; }
  .chat-compose input { height: 40px; font-size: 13px; }
  .chat-compose button { width: 40px; }
  .bottom-buttons .bottom-play, .mini-controls .mini-play { width: 40px; height: 40px; }
  .bottom-progress, .mini-progress { font-size: 10px; color: #b6b1a5; }
  input[type="range"] { height: 5px; }
  input[type="range"]::-webkit-slider-thumb { width: 14px; height: 14px; }
  input[type="range"]::-moz-range-thumb { width: 14px; height: 14px; }
  .toast { font-size: 13px; }
  button:focus-visible, input:focus-visible { outline: 2px solid #f4ce90; outline-offset: 3px; }
  @media (min-width: 781px) and (max-width: 1150px) {
    .right-panel { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (max-width: 780px) {
    .music-app { padding-bottom: 108px; }
    .mobile-tabs button { font-size: 12px; }
    .header-search { min-width: 0; }
    .bottom-player { height: 108px; grid-template-columns: minmax(0,1fr) auto; grid-template-rows: 55px 25px; gap: 4px 8px; padding: 8px 12px; }
    .bottom-progress { display: grid; grid-column: 1 / -1; grid-row: 2; width: 100%; }
    .bottom-buttons { grid-row: 1; }
    .bottom-song { grid-row: 1; }
    .song-row { grid-template-columns: 28px minmax(0,1fr) 42px; }
    .hero-actions .round-control { min-width: 36px; min-height: 36px; }
    .queue-action { width: 32px; }
    .chat-compose input, .header-search input { font-size: 16px; }
    .toast, .sync-recovery { bottom: 120px; }
    .workspace, .workspace.show-library .left-rail, .workspace.show-room .right-panel { min-height: calc(100svh - 209px); }
  }
  @media (prefers-reduced-motion: reduce) {
    .music-app *, .entry-page * { animation-duration: .01ms !important; transition-duration: .01ms !important; scroll-behavior: auto !important; }
  }

`;

export default App;
