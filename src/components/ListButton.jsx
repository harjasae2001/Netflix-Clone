import { mediaKey } from "./catalog";

export default function ListButton({ movie, saved, onToggle }) {
  const included = saved.some(item => mediaKey(item) === mediaKey(movie));
  return (
    <button className="banner__button" aria-pressed={included}
      title={included ? "Remove from My List" : "Add to My List"}
      onClick={() => onToggle(movie)}>
      <span aria-hidden="true">{included ? "✓" : "+"}</span> My List
    </button>
  );
}
