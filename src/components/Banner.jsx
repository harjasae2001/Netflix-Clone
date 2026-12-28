import { useEffect, useState } from "react";
import { fetchMedia, fetchTrailer } from "./axios";
import requests from "./request";
import { titleOf } from "./catalog";
import Artwork from "./Artwork";
import ListButton from "./ListButton";
import "./Banner.css";

export default function Banner({ saved, onToggle, onPlay }) {
  const [feature, setFeature] = useState(null);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function chooseFeature() {
      const { data } = await fetchMedia(requests.fetchNetflixOriginals, signal);
      const movies = data.results;
      if (!movies.length) throw new Error("Empty catalog");
      const start = Math.floor(Math.random() * movies.length);
      // Some shows have no trailer. Bound lookups to avoid scanning the whole feed.
      for (let i = 0; i < Math.min(3, movies.length); i++) {
        const movie = movies[(start + i) % movies.length];
        const video = await fetchTrailer(movie, signal).catch(() => "");
        if (signal.aborted) return;
        if (video) {
          setFeature({ movie, video });
          return;
        }
      }
      setFeature({ movie: movies[start] });
    }
    chooseFeature().catch(() => {
      if (!signal.aborted) setUnavailable(true);
    });
    return () => controller.abort();
  }, []);

  if (unavailable) return <p role="status">Featured titles are unavailable.</p>;
  if (!feature) return <header className="banner" aria-busy="true" />;

  const { movie, video } = feature;
  return (
    <header className="banner">
      <Artwork movie={movie} format="hero" />
      <div className="banner__contents">
        <h1>{titleOf(movie)}</h1>
        <div className="banner__buttons">
          <button className="banner__button play" onClick={() => onPlay(movie, video)}
            title="Play trailer"><span aria-hidden="true">▶</span> Play</button>
          <ListButton movie={movie} saved={saved} onToggle={onToggle} />
        </div>
        <p>{movie.overview}</p>
      </div>
    </header>
  );
}
