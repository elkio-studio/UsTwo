// Temporizador comprobable sin DOM. El transporte debe cancelar la visita Inertia.
export function createShelfNavigator({ currentId, request, onState, schedule = setTimeout, unschedule = clearTimeout }) {
  let timer;
  let abort;
  let generation = 0;
  function cancel() {
    generation++;
    unschedule(timer);
    timer = undefined;
    abort?.();
    abort = undefined;
    onState(null);
  }
  function choose(space) {
    cancel();
    if (space.id === currentId()) return;
    const token = generation;
    onState({ phase: "pending", space });
    timer = schedule(() => {
      timer = undefined;
      onState({ phase: "loading", space });
      const current = () => token === generation;
      abort = request(space, {
        current,
        success: () => { if (current()) onState(null); },
        error: () => { if (current()) onState(null); },
      });
    }, 0);
  }
  return { choose, cancel };
}

// La cola sobrevive a los remontes de página; no se destruye una escritura enviada.
export function createShelfPreferenceQueue(send) {
  let account = null;
  let epoch = 0;
  let sequence = 0;
  const tails = new Map();
  return {
    account(next) {
      if (next !== account) { account = next; epoch++; sequence++; }
    },
    remember(userId, spaceId, onError = () => {}) {
      if (userId !== account || !userId) return Promise.resolve();
      const token = epoch;
      const revision = ++sequence;
      const valid = () => token === epoch && userId === account && revision === sequence;
      const previous = tails.get(userId) || Promise.resolve();
      const next = previous.catch(() => {}).then(async () => {
        if (!valid()) return;
        try { await send(spaceId); }
        catch (error) { if (valid()) onError(error); }
      });
      tails.set(userId, next);
      next.finally(() => { if (tails.get(userId) === next) tails.delete(userId); });
      return next;
    },
  };
}

export function moveShelf(ids, id, target) {
  const from = ids.indexOf(id);
  if (from < 0 || target < 0 || target >= ids.length) return ids;
  const result = ids.filter((value) => value !== id);
  result.splice(target, 0, id);
  return result;
}
