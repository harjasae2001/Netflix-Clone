import React from "react";
import { useState, useEffect } from "react";
import axios from "./axios";
import "./Row.css";
import Youtube from "react-youtube";
import { trailerId, videoRequest } from "./trailer";
const base_url = "https://image.tmdb.org/t/p/original/";
const Rows = ({ title, fetchUrl, isLargeRow }) => {
  const [movies, setMovies] = useState([]);
  const [trailerUrl, setTrailerUrl] = useState("");
  useEffect(() => {
    async function fetchMovies() {
      const requests = await axios.get(fetchUrl);
      // console.log(requests);
      setMovies(requests.data.results);
      return requests;
    }
    fetchMovies();
  }, [fetchUrl]);
  // console.log(movies);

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
    const request = videoRequest(movie, fetchUrl);
    if (!request) return;
    try {
      const { data } = await axios.get(request.url, { params: request.params });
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
