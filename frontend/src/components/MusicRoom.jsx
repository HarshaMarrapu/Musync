import { useEffect, useMemo, useRef, useState } from "react";
import { Client } from "@stomp/stompjs";
import { API_BASE, resolveAudioUrl, EMPTY_SONG } from "../musicConfig";
import { APP_CSS } from "../appStyles";
import CoverArt from "./CoverArt";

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

export default MusicRoom;
