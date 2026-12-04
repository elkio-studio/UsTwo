// Coordinación y foco de la confirmación común.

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

function visibleHeading() {
  return [...document.querySelectorAll("main h1")].find(
    (heading) => heading.getClientRects().length,
  );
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
  const heading = visibleHeading();
  heading?.focus();
}

export function focusNoticeReturn(modal) {
  const destination = modal
    ? ([
        ...modal.querySelectorAll(
          "button:not(:disabled), input:not(:disabled), select:not(:disabled)",
        ),
      ].find(
        (node) =>
          !node.closest("[data-ustwo-notice]") && node.getClientRects().length,
      ) ?? modal)
    : visibleHeading();
  if (destination === modal && modal) modal.tabIndex = -1;
  destination?.focus();
  if (modal && document.activeElement !== destination) {
    modal.tabIndex = -1;
    modal.focus();
  }
}
