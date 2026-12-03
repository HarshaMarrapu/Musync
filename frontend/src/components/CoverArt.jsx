function CoverArt({ song, className = "" }) {
  return (
    <span className={"cover-art " + className} style={{ background: song.color, ...(song.coverUrl ? { backgroundImage: `url(${song.coverUrl})`, backgroundSize: "cover", backgroundPosition: "center" } : {}) }}>
      {!song.coverUrl && <i>{song.cover || "♫"}</i>}
      {!song.coverUrl && <b />}
    </span>
  );
}

export default CoverArt;
