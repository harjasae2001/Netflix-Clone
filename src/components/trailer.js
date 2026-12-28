export function videoRequest(movie) {
  const kind = movie.media_type ?? (movie.title ? "movie" : "tv");
  if (!["tv", "movie"].includes(kind) || !Number.isSafeInteger(movie.id) || movie.id <= 0) {
    return null;
  }
  return { kind, id: movie.id };
}

export function trailerId(videos = []) {
  const trailers = videos.filter(
    (video) => video.site === "YouTube" && video.type === "Trailer" && video.key
  );
  return (trailers.find((video) => video.official) ?? trailers[0])?.key ?? "";
}
