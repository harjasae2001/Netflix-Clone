const lists = new Map([
  ["trending", "trending/all/week?language=en-US"],
  ["originals", "discover/tv?with_networks=213"],
  ["top-rated", "movie/top_rated?language=en-US"],
  ["action", "discover/movie?with_genres=28"],
  ["comedy", "discover/movie?with_genres=35"],
  ["horror", "discover/movie?with_genres=27"],
  ["romance", "discover/movie?with_genres=10749"],
  ["documentaries", "discover/movie?with_genres=99"],
]);

function upstream(params) {
  const list = params.get("list");
  if (params.size === 1 && lists.has(list)) return lists.get(list);
  const kind = params.get("kind");
  const id = params.get("id");
  if (params.size === 2 && ["movie", "tv"].includes(kind) && /^[1-9]\d{0,11}$/.test(id)) {
    return `${kind}/${id}/videos`;
  }
}

export const config = { path: "/api/tmdb" };

export default function handler(request) {
  return serve(request, process.env.TMDB_API_KEY);
}

export async function serve(request, key, send = fetch) {
  if (request.method !== "GET") return new Response(null, { status: 405, headers: { Allow: "GET" } });
  const path = upstream(new URL(request.url).searchParams);
  if (!path) return Response.json({ error: "Invalid request" }, { status: 400 });
  if (!key) return Response.json({ error: "Service not configured" }, { status: 503 });

  const url = new URL(path, "https://api.themoviedb.org/3/");
  url.searchParams.set("api_key", key);
  const headers = { Accept: "application/json" };
  try {
    const response = await send(url, {
      headers,
      redirect: "error",
      signal: AbortSignal.timeout(8000),
    });
    if (response.ok) {
      const data = await response.json();
      // Never forward provider headers, diagnostics or reflected credentials.
      if (!JSON.stringify(data).includes(key)) {
        return Response.json(data, { headers: { "Cache-Control": "public, max-age=60" } });
      }
    }
  } catch {
    // Upstream exceptions can contain the full authenticated request URL.
  }
  return Response.json({ error: "Service unavailable" }, { status: 502 });
}
