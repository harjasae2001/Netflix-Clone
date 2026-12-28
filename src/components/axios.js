import axios from "axios";

export function fetchMedia(params, signal) {
  return axios.get("/api/tmdb", { params, signal });
}
