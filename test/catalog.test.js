import test from "node:test";
import assert from "node:assert/strict";
import { artwork, mediaKey, readList, toggleSaved } from "../src/components/catalog.js";

const movie = { id: 3, title: "Film", poster_path: "/p.jpg", backdrop_path: "/b.jpg" };
const show = { id: 3, name: "Series" };

test("artwork tries the alternate image after an error and skips absent paths", () => {
  const paths = (item, format) => artwork(item, format).map(url => new URL(url).pathname);
  assert.deepEqual(paths(movie, "landscape"), ["/t/p/w780/b.jpg", "/t/p/w342/p.jpg"]);
  assert.deepEqual(paths(movie, "poster"), ["/t/p/w342/p.jpg", "/t/p/w780/b.jpg"]);
  assert.deepEqual(paths({ ...movie, backdrop_path: null }, "hero"), ["/t/p/w780/p.jpg"]);
  assert.deepEqual(paths({ ...movie, poster_path: null }, "poster"), ["/t/p/w780/b.jpg"]);
  assert.deepEqual(paths(show, "landscape"), []);
  assert.deepEqual(paths({ poster_path: "https://example.org/image" }, "poster"), []);
});

test("My List distinguishes films and shows with matching IDs and toggles without duplicates", () => {
  const first = toggleSaved([], movie);
  const both = toggleSaved(first, show);
  assert.deepEqual(both.map(mediaKey), ["tv:3", "movie:3"]);
  assert.deepEqual(toggleSaved(both, both[0]), first);
  assert.deepEqual(toggleSaved(first, movie), []);
  assert.equal(toggleSaved(first, {}), first);
});

test("saved titles survive a reload and invalid or inaccessible storage is tolerated", t => {
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  t.after(() => {
    if (original) Object.defineProperty(globalThis, "localStorage", original);
    else delete globalThis.localStorage;
  });
  let value;
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true, value: { getItem: () => value },
  });
  const saved = toggleSaved([], show);
  value = JSON.stringify([...saved, null, {}, { id: 0, title: "Invalid" }]);
  assert.deepEqual(readList(), saved);
  value = "malformed";
  assert.deepEqual(readList(), []);
  Object.defineProperty(globalThis, "localStorage", { get() { throw Error("Blocked"); } });
  assert.deepEqual(readList(), []);
});
