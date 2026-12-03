// Mensaje de una colección que todavía no contiene entradas.

import styles from "./CollectionEmptyState.module.css";

export default function CollectionEmptyState({ children }) {
  return <p className={styles.empty}>{children}</p>;
}
