// Cuenta caracteres Unicode sin cortar datos antiguos al editar.
export function textLength(value) {
  return Array.from(String(value ?? "")).length;
}
export function acceptsText(next, previous, maximum) {
  return (
    textLength(next) <= maximum || textLength(next) <= textLength(previous)
  );
}
