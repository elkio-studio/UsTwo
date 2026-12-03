// Superficie modal de formulario cuyo ciclo de apertura controla el consumidor.

import styles from "./FormDialog.module.css";

export default function FormDialog({
  ref,
  titleId,
  title,
  children,
  className = "",
  ...props
}) {
  return (
    <dialog
      {...props}
      ref={ref}
      aria-labelledby={titleId}
      className={`${styles.dialog} ${className}`}
    >
      <h2 id={titleId}>{title}</h2>
      {children}
    </dialog>
  );
}
