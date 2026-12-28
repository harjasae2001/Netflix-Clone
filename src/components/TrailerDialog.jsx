import { useEffect, useRef, useState } from "react";
import YouTube from "react-youtube";
import { fetchTrailer } from "./axios";
import { titleOf } from "./catalog";
import ListButton from "./ListButton";

const options = { width: "100%", height: "100%", playerVars: { autoplay: 1, playsinline: 1 } };

export default function TrailerDialog({ movie, video, saved, onToggle, onClose }) {
  const dialog = useRef(null);
  const [id, setId] = useState(video);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    const controller = new AbortController();
    const { signal } = controller;
    if (!video) {
      fetchTrailer(movie, signal)
        .then(key => { if (!signal.aborted) setId(key); })
        .catch(() => { if (!signal.aborted) setFailed(true); });
    }
    return () => {
      controller.abort();
      element.close();
    };
  }, [movie, video]);

  return (
    <dialog ref={dialog} className="trailer" aria-labelledby="trailer-title" onCancel={onClose}>
      <div className="trailer__header">
        <h2 id="trailer-title">{titleOf(movie)}</h2>
        <button className="banner__button" onClick={onClose} aria-label="Close trailer">×</button>
      </div>
      {failed ? (
        <p role="alert">Unable to play this trailer. Please try again later.</p>
      ) : id ? (
        <YouTube className="trailer__player" videoId={id} opts={options}
          title={titleOf(movie) + " trailer"} onError={() => setFailed(true)} />
      ) : (
        <p role="status">{id === "" ? "No trailer available for this title." : "Loading trailer…"}</p>
      )}
      <div className="trailer__actions">
        <ListButton movie={movie} saved={saved} onToggle={onToggle} />
        {id && <a href={"https://www.youtube.com/watch?v=" + encodeURIComponent(id)}
          target="_blank" rel="noreferrer">Watch on YouTube ↗</a>}
      </div>
    </dialog>
  );
}
