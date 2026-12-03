// Enlace interno con la presentación compartida de las acciones.

import { Link } from "@inertiajs/react";
import styles from "../ActionButton/ActionButton.module.css";

export default function ActionLink({
  tone = "secondary",
  children,
  className = "",
  ref,
  ...props
}) {
  return (
    <Link
      {...props}
      ref={ref}
      className={`${styles.action} ${styles[tone]} ${className}`}
    >
      {children}
    </Link>
  );
}
