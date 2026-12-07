// Sección común de edición que conserva la apertura nativa ante errores.

import styles from "./MetadataSection.module.css";

export default function MetadataSection({
  children,
  summary = "Editar datos comunes",
  description = "Los datos del catálogo están protegidos. Puedes completar los que faltan y corregir los añadidos a mano.",
  ...props
}) {
  return (
    <details {...props}>
      <summary>{summary}</summary>
      {description && <p className={styles.annotation}>{description}</p>}
      {children}
    </details>
  );
}
