import { useState, useEffect } from "react";
import { fetchMedia } from "./axios";
import Artwork from "./Artwork";
import { mediaKey, titleOf } from "./catalog";
import "./Row.css";

export function MediaRow({ title, movies, isLargeRow, onPlay, onRemove }) {
  return (
    <section className="row" aria-label={title}>
      <h2>{title}</h2>
      <div className="row__posters">
        {movies.map(movie => (
          <div className={isLargeRow ? "card card--poster" : "card"} key={mediaKey(movie)}>
            <button className="card__play" aria-label={"Play trailer for " + titleOf(movie)}
              onClick={() => onPlay(movie)}>
              <Artwork movie={movie} format={isLargeRow ? "poster" : "landscape"} />
            </button>
            {onRemove && (
              <button className="card__remove" onClick={() => onRemove(movie)}
                aria-label={"Remove " + titleOf(movie) + " from My List"}>×</button>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

export default function Rows({ fetchUrl, ...props }) {
  const [movies, setMovies] = useState([]);
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetchMedia(fetchUrl, controller.signal)
      .then(({ data }) => setMovies(data.results))
      .catch(() => {
        if (!controller.signal.aborted) setUnavailable(true);
      });
    return () => controller.abort();
  }, [fetchUrl]);

  if (unavailable) return <p role="status">{props.title} is unavailable.</p>;
  return <MediaRow {...props} movies={movies} />;
}
