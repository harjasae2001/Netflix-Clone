import test from "node:test";
import assert from "node:assert/strict";
import { trailerId, videoRequest } from "../src/components/trailer.js";

test("uses the movie or TV endpoint without carrying over row filters", () => {
  const row = "/discover/tv?api_key=demo&with_networks=213";
  assert.deepEqual(videoRequest({ name: "Series", id: 1 }, row), {
    url: "/tv/1/videos",
    params: { api_key: "demo" },
  });
  assert.equal(videoRequest({ title: "Film", id: 3 }, row).url, "/movie/3/videos");
  assert.equal(videoRequest({ id: 7, media_type: "person" }, row), null);
});

test("prefers official YouTube trailers and handles missing trailers", () => {
  const trailer = { site: "YouTube", type: "Trailer", key: "first" };
  assert.equal(trailerId([trailer, { ...trailer, key: "second", official: true }]), "second");
  assert.equal(trailerId([trailer]), "first");
  assert.equal(trailerId([{ ...trailer, site: "Vimeo" }]), "");
  assert.equal(trailerId([]), "");
});
