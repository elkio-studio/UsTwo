// Pila y relojes independientes de los avisos exclusivos de invitación.

export function invitationDuration(kind, mobile) {
  return kind === "error" ? (mobile ? 8000 : 10000) : mobile ? 4000 : 6000;
}

export function createInvitationStack({ now, schedule, cancel, change }) {
  const entries = new Map();
  let mobile = false;
  let hidden = false;
  let sequence = 0;

  function publish() {
    change(
      [...entries.values()].map(({ id, kind, message }) => ({
        id,
        kind,
        message,
      })),
    );
  }

  function stop(entry) {
    if (entry.started !== null)
      entry.remaining = Math.max(0, entry.remaining - (now() - entry.started));
    entry.started = null;
    cancel(entry.timer);
  }

  function run(entry) {
    if (hidden || entry.pauses.size) return;
    entry.started = now();
    entry.timer = schedule(() => close(entry.id), entry.remaining);
  }

  function close(id) {
    const entry = entries.get(id);
    if (!entry) return;
    stop(entry);
    entries.delete(id);
    publish();
  }

  return {
    push(kind, message) {
      const entry = {
        id: ++sequence,
        kind,
        message,
        remaining: invitationDuration(kind, mobile),
        started: null,
        timer: undefined,
        pauses: new Set(),
      };
      entries.set(entry.id, entry);
      publish();
      run(entry);
      return entry.id;
    },
    close,
    pause(id, reason, paused) {
      const entry = entries.get(id);
      if (!entry || entry.pauses.has(reason) === paused) return;
      stop(entry);
      if (paused) entry.pauses.add(reason);
      else entry.pauses.delete(reason);
      run(entry);
    },
    setHidden(nextHidden) {
      if (hidden === nextHidden) return;
      for (const entry of entries.values()) stop(entry);
      hidden = nextHidden;
      for (const entry of entries.values()) run(entry);
    },
    resize(nextMobile) {
      if (mobile === nextMobile) return;
      for (const entry of entries.values()) {
        stop(entry);
        entry.remaining *=
          invitationDuration(entry.kind, nextMobile) /
          invitationDuration(entry.kind, mobile);
      }
      mobile = nextMobile;
      for (const entry of entries.values()) run(entry);
    },
    clear() {
      for (const entry of entries.values()) stop(entry);
      entries.clear();
      publish();
      // La visibilidad pertenece al documento, no al contexto que se retira.
    },
  };
}
