// Portada de lectura con tamaño de proveedor y respaldo al recurso guardado.

import { useState } from "react";
import readingCoverUrl from "../../../utils/readingCoverUrl";
import styles from "./ReadingCover.module.css";

export default function ReadingCover({
  title,
  url,
  eager = false,
  detail = false,
}) {
  return (
    <div data-collection-poster className={styles.cover} aria-hidden="true">
      <CoverImage key={`${url}:${detail}`} {...{ title, url, eager, detail }} />
    </div>
  );
}

function CoverImage({ title, url, eager, detail }) {
  const [failure, setFailure] = useState(0);
  const preferred = readingCoverUrl(url, detail);
  if (!url || failure === 2) return <span>{title}</span>;

  return (
    <img
      src={failure ? url : preferred}
      alt=""
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={() =>
        setFailure((current) =>
          preferred === url ? 2 : Math.min(current + 1, 2),
        )
      }
    />
  );
}
