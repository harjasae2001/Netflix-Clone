import { useState } from "react";
import "./App.css";
import Rows, { MediaRow } from "./components/Rows";
import requests from "./components/request";
import Banner from "./components/Banner";
import Nav from "./components/Nav";
import Trailer from "./components/TrailerDialog";
import { listKey, readList, toggleSaved } from "./components/catalog";

const categories = [
  ["NETFLIX ORIGINALS", requests.fetchNetflixOriginals],
  ["Trending Now", requests.fetchTrending],
  ["Top Rated", requests.fetchTopRated],
  ["Action Movies", requests.fetchActionMovies],
  ["Comedy Movies", requests.fetchComedyMovies],
  ["Horror Movies", requests.fetchHorrorMovies],
  ["Romance Movies", requests.fetchRomanceMovies],
  ["Documentaries", requests.fetchDocumentaries],
];

export default function App() {
  const [saved, setSaved] = useState(readList);
  const [storageError, setStorageError] = useState(false);
  const [selection, setSelection] = useState(null);

  function toggle(movie) {
    const next = toggleSaved(saved, movie);
    setSaved(next);
    try {
      localStorage.setItem(listKey, JSON.stringify(next));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }

  function play(movie, video) {
    setSelection({ movie, video });
  }

  return (
    <div className="app">
      <Nav />
      <Banner saved={saved} onToggle={toggle} onPlay={play} />
      {storageError && <p role="status">My List changes are only available until you reload.</p>}
      {saved.length > 0 && (
        <MediaRow title="My List" movies={saved} onPlay={play} onRemove={toggle} />
      )}
      {categories.map(([title, fetchUrl]) => (
        <Rows key={title} title={title} fetchUrl={fetchUrl}
          isLargeRow={fetchUrl === requests.fetchNetflixOriginals} onPlay={play} />
      ))}
      {selection && (
        <Trailer {...selection} saved={saved} onToggle={toggle} onClose={() => setSelection(null)} />
      )}
    </div>
  );
}
