// Enlaces de estanterías compartidos por el índice y el selector del header.

import { Link } from "@inertiajs/react";
import styles from "./ShelfChoices.module.css";

export default function ShelfChoices({ spaces, activeSlug, children }) {
  return (
    <ul className={styles.choices}>
      {spaces.map(({ id, name, slug }) => (
        <li key={id}>
          <Link
            href={`/${slug}`}
            aria-current={activeSlug === slug ? "page" : undefined}
          >
            <span>{name}</span>
            {activeSlug === slug && <small>Actual</small>}
          </Link>
        </li>
      ))}
      {children}
    </ul>
  );
}
