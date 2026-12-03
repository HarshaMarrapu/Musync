// src/data/songs.js
//
// Central song library used by the whole app (playback, queue, search).
// Nothing else needs to change when you edit this file.
//
// Each song needs:
//   id    - a unique number (used as the React key and to find "the current song")
//   title - shown to users, and the exact value sent over the WebSocket
//   file  - path or URL to the actual audio file (put files in /public/audio/
//           and reference them as "/audio/your-file.mp3")
//
// -----------------------------------------------------------------------
// OPTION A - list your real songs by hand (recommended once you have them)
// -----------------------------------------------------------------------
// export const SONGS = [
//   { id: 1, title: "Chinnamma Chilakamma", file: "/audio/chinnamma-chilakamma.mp3" },
//   { id: 2, title: "Butta Bomma",          file: "/audio/butta-bomma.mp3" },
//   { id: 3, title: "Ramuloo Ramulaa",      file: "/audio/ramuloo-ramulaa.mp3" },
//   // ...add as many as you like, ids just need to stay unique
// ];
//
// -----------------------------------------------------------------------
// OPTION B - generate placeholders now, rename later
// -----------------------------------------------------------------------
// This gives you SONG_COUNT working entries immediately, so search, the
// queue, and sync-playback all work end to end. Swap each `title`/`file`
// for a real song whenever you're ready - everything else keeps working.

const SONG_COUNT = 150;

export const SONGS = Array.from({ length: SONG_COUNT }, (_, index) => {
  const number = index + 1;
  const padded = String(number).padStart(3, "0");

  return {
    id: number,
    title: `Track ${padded}`,
    file: `/audio/track-${padded}.mp3`,
  };
});