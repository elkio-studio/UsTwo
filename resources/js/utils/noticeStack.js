// Pila compartida con relojes independientes de la presentación visual.

// Solo orden de presentación entre pilas; no almacena avisos ni sus relojes.
let arrivalSequence = 0;

export function noticeDuration(kind, mobile) {
  return kind === "error" ? (mobile ? 8000 : 10000) : mobile ? 4000 : 6000;
}

export function noticePresentation(notices, mobile, expanded) {
  const ordered = [...notices].sort((a, b) => a.arrival - b.arrival);
  if (mobile) ordered.reverse();
  return ordered.map((notice, index) => {
    const depth = mobile ? index : ordered.length - index - 1;
    return { notice, depth, covered: !expanded && depth > 0 };
  });
}

export function noticeReadingPause({
  mobile,
  pointer,
  focused,
  keyboard,
  opened,
  suppressed,
}) {
  return mobile
    ? focused && keyboard
    : pointer || focused || (opened && !suppressed);
}

export function syncNoticePauses(
  previous,
  notices,
  stack,
  { expanded, reading },
) {
  const current = new Set(notices.map(({ notice }) => notice.id));
  for (const id of previous) {
    if (!current.has(id)) {
      stack.pause(id, "stack-reading", false);
      stack.pause(id, "stack-covered", false);
    }
  }
  for (const { notice, covered } of notices) {
    // Añadir causas antes de retirarlas evita un arranque entre dos pausas.
    if (covered) stack.pause(notice.id, "stack-covered", true);
    if (reading || expanded) stack.pause(notice.id, "stack-reading", true);
    if (!covered) stack.pause(notice.id, "stack-covered", false);
    if (!reading && !expanded) stack.pause(notice.id, "stack-reading", false);
  }
  return current;
}

// Combina presentación; los relojes y callbacks siguen perteneciendo al origen.
export function updateNoticeSource(previous, source, notices, stack, closeRef) {
  const own = new Map(
    previous
      .filter((item) => item.source === source)
      .map((item) => [item.localId, item]),
  );
  if (!notices.length && !own.size) return previous;
  const entries = notices.map((notice) => ({
    source,
    localId: notice.id,
    order: own.get(notice.id)?.order ?? notice.arrival,
    notice: { ...notice, id: `${source}/${notice.id}` },
    stack,
    closeRef,
  }));
  return [
    ...previous.filter((item) => item.source !== source),
    ...entries,
  ].sort((a, b) => a.order - b.order);
}

export function createNoticeStack({ now, schedule, cancel, change }) {
  const entries = new Map();
  let mobile = false;
  let hidden = false;
  let sequence = 0;

  function publish() {
    change(
      [...entries.values()].map(({ id, kind, message, tone, arrival }) => ({
        id,
        kind,
        message,
        tone,
        arrival,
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
    push(kind, message, tone = kind) {
      const entry = {
        id: ++sequence,
        arrival: ++arrivalSequence,
        kind,
        message,
        tone,
        remaining: noticeDuration(kind, mobile),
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
          noticeDuration(entry.kind, nextMobile) /
          noticeDuration(entry.kind, mobile);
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
