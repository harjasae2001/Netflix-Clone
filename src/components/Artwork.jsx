import { useState } from "react";
import { artwork, titleOf } from "./catalog";

export default function Artwork({ movie, format }) {
  const [index, setIndex] = useState(0);
  const src = artwork(movie, format)[index];
  const label = format === "hero" ? "" : titleOf(movie);
  if (!src) {
    return (
      <span className="artwork artwork--illustrated" style={{ "--hue": (movie.id * 47) % 360 }}>
        {label}
      </span>
    );
  }
  return (
    <img
      className="artwork"
      key={src}
      src={src}
      alt={label}
      onError={() => setIndex(index + 1)}
    />
  );
}
