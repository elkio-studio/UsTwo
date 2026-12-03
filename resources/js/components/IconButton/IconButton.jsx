// Acción iconográfica con nombre accesible y objetivo táctil estable.

import ActionButton from "../ActionButton/ActionButton";
import styles from "./IconButton.module.css";

export default function IconButton({
  label,
  children,
  className = "",
  ...props
}) {
  return (
    <ActionButton
      {...props}
      aria-label={label}
      className={`${styles.icon} ${className}`}
    >
      {children}
    </ActionButton>
  );
}
