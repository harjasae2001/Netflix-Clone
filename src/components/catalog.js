import { videoRequest } from "./trailer.js";

export const listKey = "loadflix.my-list.v1";

export function titleOf(movie) {
  return movie.title || movie.name || movie.original_name || "Untitled";
}

export function mediaKey(movie) {
  const request = movie && videoRequest(movie);
  return request && request.kind + ":" + request.id;
}

export function artwork(movie, format) {
  const poster = movie.poster_path;
  const backdrop = movie.backdrop_path;
  const paths = format === "poster" ? [poster, backdrop] : [backdrop, poster];
  return [...new Set(paths)]
    .filter(path => typeof path === "string" && /^\/[\w.-]+$/.test(path))
    .map(path => {
      const sizes = path === poster ? ["w342", "w780"] : ["w780", "w1280"];
      const size = sizes[format === "hero" ? 1 : 0];
      return "https://image.tmdb.org/t/p/" + size + path;
    });
}

export function toggleSaved(list, movie) {
  const key = mediaKey(movie);
  if (!key) return list;
  if (list.some(item => mediaKey(item) === key)) {
    return list.filter(item => mediaKey(item) !== key);
  }
  // Store only the metadata needed to render a card and request a trailer.
  return [{
    id: movie.id,
    media_type: videoRequest(movie).kind,
    title: titleOf(movie),
    poster_path: movie.poster_path ?? null,
    backdrop_path: movie.backdrop_path ?? null,
  }, ...list];
}

export function readList() {
  try {
    const parsed = JSON.parse(localStorage.getItem(listKey));
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(item => mediaKey(item) && typeof item.title === "string");
  } catch {
    return [];
  }
}
