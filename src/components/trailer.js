// Use the same TMDB credentials as the row, without forwarding discovery filters.
export function videoRequest(movie, rowUrl) {
  const kind = movie.media_type ?? (movie.title ? "movie" : "tv");
  if (!["tv", "movie"].includes(kind) || !Number.isSafeInteger(movie.id)) {
    return null;
  }
  const query = new URLSearchParams(rowUrl.split("?")[1]);
  return {
    url: `/${kind}/${movie.id}/videos`,
    params: { api_key: query.get("api_key") },
  };
}

export function trailerId(videos = []) {
  const trailers = videos.filter(
    (video) => video.site === "YouTube" && video.type === "Trailer" && video.key
  );
  return (trailers.find((video) => video.official) ?? trailers[0])?.key ?? "";
}
