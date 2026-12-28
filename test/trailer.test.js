import test from "node:test";
import assert from "node:assert/strict";
import { trailerId, videoRequest } from "../src/components/trailer.js";

test("sends only media type and ID to the local video endpoint", () => {
  assert.deepEqual(videoRequest({ name: "Series", id: 1 }), { kind: "tv", id: 1 });
  assert.deepEqual(videoRequest({ title: "Film", id: 3 }), { kind: "movie", id: 3 });
  assert.equal(videoRequest({ id: 7, media_type: "person" }), null);
});

test("prefers official YouTube trailers and handles missing trailers", () => {
  const trailer = { site: "YouTube", type: "Trailer", key: "first" };
  assert.equal(trailerId([trailer, { ...trailer, key: "second", official: true }]), "second");
  assert.equal(trailerId([trailer]), "first");
  assert.equal(trailerId([{ ...trailer, site: "Vimeo" }]), "");
  assert.equal(trailerId([]), "");
});
