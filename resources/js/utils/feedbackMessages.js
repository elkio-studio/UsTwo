// Catálogo común de las dos presentaciones: confirmación y notificación.

const resources = {
  space: "estantería",
  invitation: "invitación",
  member: "acceso",
  account: "cuenta",
  drawer: "cajón",
  movie: "película",
  series: "serie",
  reading: "lectura",
  place: "sitio",
  place_list: "lista de sitios",
  wish: "deseo",
  wish_list: "lista de deseos",
  rating: "valoración",
};
const verbs = {
  created: "creado",
  saved: "guardado",
  updated: "actualizado",
  deleted: "borrado",
  sent: "enviado",
  withdrawn: "retirado",
  accepted: "aceptado",
  rejected: "rechazado",
  left: "abandonado",
  member_removed: "retirado",
  placed: "colocado",
  moved: "movido",
};
export const destructiveActions = new Set([
  "deleted",
  "withdrawn",
  "rejected",
  "left",
  "member_removed",
]);
export const feedbackText = {
  stackKeyboard:
    "Pulsa Intro o Espacio para desplegar o plegar la pila; Escape para plegarla.",
  close: "Cerrar notificación",
  cancel: "Cancelar",
  processing: "Procesando…",
  progress: "Acción en curso. Espera al resultado.",
  uncertain:
    "No se ha podido confirmar el resultado. Comprueba el estado antes de volver a intentarlo.",
  connection:
    "No se pudo conectar. Conservamos los datos para que puedas reintentarlo.",
  session: "Tu sesión ha caducado. Vuelve a iniciar sesión antes de continuar.",
  permission:
    "El elemento ya no está disponible o no tienes permiso para realizar esta acción.",
  limit: "Has hecho demasiadas peticiones. Inténtalo de nuevo en un momento.",
  failure: "No se pudo completar la operación. Conservamos los datos.",
  conflict:
    "El contenido ha cambiado. Revísalo y vuelve a confirmar antes de continuar.",
  duplicate:
    "Hay una ficha con datos parecidos. Revisa las coincidencias antes de guardarla otra vez.",
  alreadySaved: "Esta ficha del catálogo ya está guardada en la estantería.",
  selection:
    "La ficha seleccionada ya no está disponible. Elige otra ficha antes de guardar.",
  catalog:
    "No se pudo consultar el catálogo. Puedes volver a intentarlo o añadir la ficha manualmente.",
  geocodingSearch:
    "No se pudo completar la búsqueda. Conservamos lo escrito; pulsa Buscar para reintentarlo o elige un punto en el mapa.",
  geocodingReverse:
    "No se pudo obtener un nombre para ese punto. Las coordenadas seleccionadas se conservan; escribe el nombre para guardarlo.",
};
export function resultMessage(result) {
  if (
    !result ||
    typeof result.id !== "string" ||
    !result.id ||
    !Object.hasOwn(resources, result.scope?.type) ||
    !Object.hasOwn(verbs, result.action)
  )
    return null;
  const label =
    typeof result.label === "string" && result.label
      ? ` «${result.label}»`
      : "";
  if (result.outcome === "already_pending")
    return `Ese usuario ya está invitado${label}.`;
  if (result.outcome === "already_absent")
    return `Ese acceso o invitación ya no está disponible${label}.`;
  if (result.outcome === "unchanged")
    return `El elemento ya estaba guardado${label}; no se ha realizado otro cambio.`;
  if (result.outcome !== "completed") return null;
  const masculine = ["member", "drawer", "place", "wish"].includes(
    result.scope.type,
  );
  const verb = masculine
    ? verbs[result.action]
    : verbs[result.action].replace(/o$/, "a");
  return `${resources[result.scope.type][0].toUpperCase()}${resources[result.scope.type].slice(1)}${label} ${verb} correctamente.`;
}
export function confirmationMessage({
  action = "deleted",
  type = "space",
  label = "",
  spaceName,
  count,
  step = 1,
}) {
  const name = label ? `«${label}»` : `esta ${resources[type] || "entrada"}`;
  const verb =
    action === "left"
      ? "Salir de"
      : action === "member_removed"
        ? "Retirar el acceso a"
        : action === "withdrawn"
          ? "Retirar"
          : action === "rejected"
            ? "Rechazar"
            : action === "duplicate"
              ? "Guardar igualmente"
              : "Borrar";
  const details =
    type === "space" && action === "deleted"
      ? "Se borrarán definitivamente la estantería, películas, series, lecturas, valoraciones, sitios, deseos, listas, miembros e invitaciones. No se puede deshacer."
      : action === "left" || action === "member_removed"
        ? "Se perderá el acceso. El contenido se conserva; hará falta otra invitación para volver."
        : action === "withdrawn" || action === "rejected"
          ? "Esta invitación dejará de estar pendiente. Será necesaria otra invitación para acceder."
          : action === "duplicate"
            ? "Ya existe una ficha con esos datos. Revisa las coincidencias antes de continuar."
            : count > 0
              ? `La lista contiene ${count} elementos. ${step === 1 ? "El siguiente paso confirma también su borrado." : "Se borrarán definitivamente junto con la lista."}`
              : "Se borrará definitivamente este elemento y sus datos relacionados. No se puede deshacer.";
  return {
    title: `¿${verb} ${name}${spaceName ? ` en «${spaceName}»` : ""}?`,
    description: details,
    confirm: count > 0 && step === 1 ? "Continuar" : verb,
    tone: action === "duplicate" ? "success" : "error",
  };
}
export function httpMessage(status) {
  return status === 401 || status === 419
    ? feedbackText.session
    : status === 403 || status === 404
      ? feedbackText.permission
      : status === 429
        ? feedbackText.limit
        : feedbackText.uncertain;
}
export function generalErrorMessage(message) {
  if (Object.values(feedbackText).includes(message)) return message;
  if (/ya hay|ya existe|ese título|mismo título|coincid/i.test(message))
    return feedbackText.duplicate;
  if (/selecci[oó]n/i.test(message)) return feedbackText.selection;
  if (
    /ha cambiado|han cambiado|recarga|revisa|coincid|mismo título/i.test(
      message,
    )
  )
    return feedbackText.conflict;
  return feedbackText.failure;
}
