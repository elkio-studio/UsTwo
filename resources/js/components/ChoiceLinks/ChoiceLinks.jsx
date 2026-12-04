// Opciones de navegación con indicación de la selección actual.

import { Link } from "@inertiajs/react";
import styles from "./ChoiceLinks.module.css";

export default function ChoiceLinks({ options, activeValue, children }) {
  return (
    <ul className={styles.choices}>
      {options.map(({ value, label, href }) => (
        <li key={value}>
          <Link
            href={href}
            aria-current={
              String(activeValue) === String(value) ? "page" : undefined
            }
          >
            <span>{label}</span>
            {String(activeValue) === String(value) && <small>Actual</small>}
          </Link>
        </li>
      ))}
      {children}
    </ul>
  );
}
