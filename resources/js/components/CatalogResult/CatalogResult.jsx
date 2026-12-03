// Resultado seleccionable de catálogo, independiente del proveedor.

import styles from "./CatalogResult.module.css";

export default function CatalogResult({
  poster,
  title,
  context,
  selected,
  disabled,
  onSelect,
}) {
  return (
    <li>
      <button
        type="button"
        disabled={disabled}
        aria-pressed={selected}
        onClick={onSelect}
      >
        {poster}
        <span>
          <span className={styles.title}>{title}</span>
          {context && <small className={styles.context}>{context}</small>}
        </span>
      </button>
    </li>
  );
}
