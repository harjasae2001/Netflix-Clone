import React from "react";
import { useState, useEffect } from "react";
import { fetchMedia } from "./axios";
import "./Row.css";
import Youtube from "react-youtube";
import { trailerId, videoRequest } from "./trailer";
const base_url = "https://image.tmdb.org/t/p/original/";
const Rows = ({ title, fetchUrl, isLargeRow }) => {
  const [movies, setMovies] = useState([]);
  const [trailerUrl, setTrailerUrl] = useState("");
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    setUnavailable(false);
    fetchMedia(fetchUrl, controller.signal)
      .then(({ data }) => setMovies(data.results))
      .catch(() => {
        if (!controller.signal.aborted) setUnavailable(true);
      });
    return () => controller.abort();
  }, [fetchUrl]);

  if (unavailable) return <p role="status">{title} is unavailable.</p>;

  const opts = {
    height: "390",
    width: "100%",
    playerVars: {
      autoplay: 1,
    },
  };
  const handleClick = async (movie) => {
    if (trailerUrl) {
      setTrailerUrl("");
      return;
    }
    const request = videoRequest(movie);
    if (!request) return;
    try {
      const { data } = await fetchMedia(request);
      setTrailerUrl(trailerId(data.results));
    } catch {
      setTrailerUrl("");
    }
  };
  return (
    <div className="row">
      <h2>{title}</h2>

      {/* container */}
      <div className="row__posters">
        {movies.map((movie) => (
          <img
            className={`row__poster ${isLargeRow && "row__posterLarge"}`}
            onClick={() => handleClick(movie)}
            key={movie.id}
            src={`${base_url}${
              isLargeRow ? movie.poster_path : movie.backdrop_path
            }`}
            alt={movie.name}
          />
        ))}
      </div>
      {trailerUrl && <Youtube videoId={trailerUrl} opts={opts} />}
    </div>
  );
};

export default Rows;
