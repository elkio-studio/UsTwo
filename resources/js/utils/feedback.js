// Contratos y deduplicación sin dependencias de React ni almacenamiento.

export const STALE_RESPONSE = Symbol("stale-response");
export function callIfCurrent(current, callback, ...args) {
  if (current()) return callback?.(...args);
}

export async function readCurrentJson(response, signal) {
  const data = await response.json();
  return signal.aborted ? STALE_RESPONSE : data;
}

export function splitErrors(errors, fields) {
  const inline = {},
    general = [];
  for (const [key, value] of Object.entries(errors || {})) {
    const message = Array.isArray(value) ? value[0] : value;
    const target = key === "username_key" ? "username" : key;
    if (fields.includes(target)) inline[target] = message;
    else if (typeof message === "string" && !general.includes(message))
      general.push(message);
  }
  return { inline, general };
}
export function createResultConsumer() {
  const seen = new Set();
  return {
    accept(id) {
      if (!id || seen.has(id)) return false;
      seen.add(id);
      return true;
    },
    clear() {
      seen.clear();
    },
  };
}

export function createRequestGate() {
  let generation = 0;
  let alive = true;
  let visitId = null;
  return {
    mount() {
      alive = true;
    },
    begin(scope) {
      return { generation: ++generation, scope };
    },
    started(id) {
      visitId = id;
    },
    current(ticket, scope) {
      return (
        alive && ticket.generation === generation && ticket.scope === scope
      );
    },
    navigate(id) {
      if (id === visitId) return false;
      generation++;
      return true;
    },
    dispose() {
      alive = false;
      generation++;
    },
  };
}
