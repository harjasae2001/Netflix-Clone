import { trailerId, videoRequest } from "./trailer";
import axios from "axios";

export function fetchMedia(params, signal) {
  return axios.get("/api/tmdb", { params, signal });
}

export async function fetchTrailer(movie, signal) {
  const params = videoRequest(movie);
  if (!params) return "";
  const { data } = await fetchMedia(params, signal);
  return trailerId(data.results);
}
