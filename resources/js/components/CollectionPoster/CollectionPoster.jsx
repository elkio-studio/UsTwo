// Portada de TMDB con una alternativa para películas y series sin imagen.

import { useState } from "react";
import styles from "./CollectionPoster.module.css";

export default function CollectionPoster({
  path,
  title,
  size = "w342",
  eager = false,
  sizes = "auto, (max-width: 37rem) calc((100vw - 3rem) / 3), 18rem",
}) {
  return (
    <span data-collection-poster className={styles.poster} aria-hidden="true">
      <PosterImage
        key={`${path}:${size}`}
        {...{ path, title, size, eager, sizes }}
      />
    </span>
  );
}

function PosterImage({ path, title, size, eager, sizes }) {
  const [failure, setFailure] = useState(0);
  const source = `https://image.tmdb.org/t/p/${size}${path}`;

  if (!path || failure === 2) {
    return (
      <span data-poster-placeholder className={styles.placeholder}>
        <span>{title}</span>
        <small>Sin portada</small>
      </span>
    );
  }

  return (
    <img
      src={source}
      srcSet={
        failure === 0
          ? [92, 154, 185, 342, 500, 780]
              .map(
                (width) =>
                  `https://image.tmdb.org/t/p/w${width}${path} ${width}w`,
              )
              .join(", ")
          : undefined
      }
      sizes={failure === 0 ? sizes : undefined}
      alt=""
      width="342"
      height="513"
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailure((current) => Math.min(current + 1, 2))}
    />
  );
}
