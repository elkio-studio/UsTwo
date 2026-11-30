// Contrato efímero y mensajes de las tres acciones de estantería de #54.

export function shelfActionMessage(result) {
  if (
    !result ||
    typeof result.id !== "string" ||
    !result.id ||
    !Number.isInteger(result.spaceId) ||
    typeof result.spaceName !== "string" ||
    !["completed", "already_absent"].includes(result.outcome)
  )
    return null;
  if (result.outcome === "already_absent")
    return result.action === "member_removed" &&
      Number.isInteger(result.memberId)
      ? `Ese acceso ya no existe en «${result.spaceName}».`
      : null;
  if (result.action === "deleted")
    return `Estantería «${result.spaceName}» borrada.`;
  if (result.action === "left") return `Has salido de «${result.spaceName}».`;
  if (
    result.action === "member_removed" &&
    Number.isInteger(result.memberId) &&
    typeof result.username === "string"
  )
    return `Acceso de @${result.username} retirado de «${result.spaceName}».`;
  return null;
}

export function matchesShelfAction(result, intent) {
  return (
    !!shelfActionMessage(result) &&
    result.action === intent.action &&
    result.spaceId === intent.spaceId &&
    (intent.action !== "member_removed" || result.memberId === intent.memberId)
  );
}

// El bloqueo es síncrono: dos clics del mismo render no crean dos peticiones.
export function createShelfActionGate() {
  let intent = null;
  let pending = false;
  let generation = 0;
  return {
    get intent() {
      return intent;
    },
    open(next) {
      if (intent) return false;
      intent = next;
      return true;
    },
    cancel() {
      if (pending) return false;
      intent = null;
      generation++;
      return true;
    },
    start() {
      if (!intent || pending) return null;
      pending = true;
      return ++generation;
    },
    current(token) {
      return token === generation && intent !== null;
    },
    complete(token) {
      if (token === generation) intent = null;
    },
    finish(token) {
      if (token !== generation) return false;
      pending = false;
      return true;
    },
    invalidate() {
      intent = null;
      pending = false;
      generation++;
    },
  };
}

export function focusShelfOrigin(trigger) {
  if (trigger?.isConnected && !trigger.disabled) {
    trigger.focus();
    if (document.activeElement === trigger) return;
  }
  let panel = trigger?.closest("details");
  while (panel) {
    const summary = panel.querySelector(":scope > summary");
    summary?.focus();
    if (document.activeElement === summary) return;
    panel = panel.parentElement?.closest("details");
  }
  const heading = document.querySelector("main h1");
  heading?.focus();
}
