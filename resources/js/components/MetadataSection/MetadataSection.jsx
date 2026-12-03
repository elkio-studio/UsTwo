// Sección común de edición que conserva la apertura nativa ante errores.

export default function MetadataSection({
  children,
  summary = "Editar datos comunes",
  description = "Los datos del catálogo están protegidos. Puedes completar los que faltan y corregir los añadidos a mano.",
  ...props
}) {
  return (
    <details {...props}>
      <summary>{summary}</summary>
      {description && <p>{description}</p>}
      {children}
    </details>
  );
}
