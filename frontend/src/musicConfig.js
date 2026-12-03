export const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:8080").replace(/\/+$/, "");
export const WS_URL = `${API_BASE.replace(/^http/i, "ws")}/ws`;

export const resolveAudioUrl = (value) => {
  if (!value) return "";
  if (/^https?:\/\//i.test(value)) return value;
  return `${API_BASE}${value.startsWith("/") ? value : `/${value}`}`;
};

export const EMPTY_SONG = {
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

