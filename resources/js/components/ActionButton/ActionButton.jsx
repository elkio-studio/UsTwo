// Botón de acción con tonos compartidos y semántica nativa.

import styles from "./ActionButton.module.css";

export default function ActionButton({
  tone = "secondary",
  type = "button",
  children,
  className = "",
  ref,
  ...props
}) {
  return (
    <button
      {...props}
      ref={ref}
      type={type}
      className={`${styles.action} ${styles[tone]} ${className}`}
    >
      {children}
    </button>
  );
}
