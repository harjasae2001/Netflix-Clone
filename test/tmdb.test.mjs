import test from "node:test";
import assert from "node:assert/strict";
import { serve } from "../netlify/functions/tmdb.mjs";

const key = "test-only-placeholder";
function request(query = "list=trending", method = "GET") {
  return new Request("https://example.org/api/tmdb?" + query, { method });
}

test("rejects missing keys, unknown parameters and non-GET requests locally", async () => {
  let called = false;
  const send = () => { called = true; };
  assert.equal((await serve(request(), "", send)).status, 503);
  assert.equal((await serve(request("list=trending&extra=1"), key, send)).status, 400);
  assert.equal((await serve(request("bad=1"), key, send)).status, 400);
  assert.equal((await serve(request(undefined, "POST"), key, send)).status, 405);
  assert.equal(called, false);
});

test("keeps provider errors and reflected credentials out of responses", async () => {
  for (const send of [
    () => Response.json({ info: key }),
    () => Response.json({ error: key }, { status: 403 }),
    () => { throw new Error(key); },
  ]) {
    const result = await serve(request(), key, send);
    assert.equal(result.status, 502);
    assert.ok(!(await result.text()).includes(key));
  }
});

test("uses only supported provider routes and never follows redirects", async () => {
  const routes = [
    ["list=top-rated", "api.themoviedb.org", "/3/movie/top_rated"],
    ["list=originals", "api.themoviedb.org", "/3/discover/tv"],
    ["kind=movie&id=3", "api.themoviedb.org", "/3/movie/3/videos"],
    ["kind=tv&id=4", "api.themoviedb.org", "/3/tv/4/videos"],
  ];
  for (const [query, host, path] of routes) {
    let upstream;
    const result = await serve(request(query), key, (url, options) => {
      upstream = { url, options };
      return Response.json({ results: [] }, { headers: { "x-private": key } });
    });
    assert.equal(result.status, 200);
    assert.equal(upstream.url.origin, "https://" + host);
    assert.equal(upstream.url.pathname, path);
    assert.equal(upstream.options.redirect, "error");
    assert.equal(upstream.url.searchParams.get("api_key"), key);
    assert.equal(result.headers.get("x-private"), null);
    assert.deepEqual(await result.json(), { results: [] });
  }
});
