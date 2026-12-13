import test from "node:test";
import assert from "node:assert/strict";
import { createShelfNavigator, createShelfPreferenceQueue, moveShelf } from "../../resources/js/utils/shelfNavigation.js";

function clock() {
  let time = 0;
  let id = 0;
  const jobs = new Map();
  return {
    schedule(fn, delay) { const key = ++id; jobs.set(key, { fn, at: time + delay }); return key; },
    unschedule(key) { jobs.delete(key); },
    advance(delay) {
      time += delay;
      for (const [key, job] of jobs) if (job.at <= time) { jobs.delete(key); job.fn(); }
    },
  };
}
const flush = () => new Promise((resolve) => setImmediate(resolve));

test("sin espera artificial: agrupa el turno y solo solicita el último destino", () => {
  const timer = clock();
  const requests = [];
  const states = [];
  let aborted = 0;
  const nav = createShelfNavigator({ ...timer, currentId: () => 1, onState: (value) => states.push(value),
    request: (space, handlers) => { requests.push({ space, handlers }); return () => aborted++; } });
  nav.choose({ id: 2 });
  assert.equal(requests.length, 0);
  nav.choose({ id: 3 });
  assert.equal(requests.length, 0);
  timer.advance(0);
  assert.equal(requests.length, 1);
  assert.equal(requests[0].space.id, 3);
  nav.choose({ id: 4 });
  assert.equal(aborted, 1);
  const length = states.length;
  requests[0].handlers.success();
  assert.equal(states.length, length);
  assert.equal(requests[0].handlers.current(), false);
  timer.advance(0);
  assert.equal(requests[1].space.id, 4);
  requests[1].handlers.success();
  assert.equal(states.at(-1), null);
});

test("elegir actual o desmontar cancela timer y nunca solicita", () => {
  const timer = clock();
  let calls = 0;
  const nav = createShelfNavigator({ ...timer, currentId: () => 1, onState: () => {}, request: () => calls++ });
  nav.choose({ id: 2 }); nav.choose({ id: 1 }); timer.advance(2000);
  assert.equal(calls, 0);
  nav.choose({ id: 3 }); nav.cancel(); timer.advance(2000);
  assert.equal(calls, 0);
});

test("confirmaciones serializadas sobreviven remonte y logout sin enviar destinos antiguos", async () => {
  const calls = [];
  const pending = [];
  const queue = createShelfPreferenceQueue((id) => { calls.push(id); return new Promise((resolve) => pending.push(resolve)); });
  queue.account(1);
  queue.remember(1, 10);
  await flush();
  // Otra instancia de la página usa la misma cola.
  queue.remember(1, 20);
  queue.remember(1, 30);
  await flush();
  assert.deepEqual(calls, [10]);
  pending.shift()(); await flush();
  assert.deepEqual(calls, [10, 30]);
  queue.remember(1, 40);
  queue.account(null);
  queue.account(2);
  queue.remember(2, 50);
  await flush();
  assert.deepEqual(calls, [10, 30, 50]);
  pending.shift()(); await flush();
  assert.equal(calls.includes(40), false);
  pending.shift()(); await flush();
});

test("volver a la misma cuenta espera la escritura enviada antes de confirmar nueva", async () => {
  let release;
  const calls = [];
  const queue = createShelfPreferenceQueue((id) => { calls.push(id); return id === 10 ? new Promise((resolve) => { release = resolve; }) : Promise.resolve(); });
  queue.account(1); queue.remember(1, 10); await flush();
  queue.account(null); queue.account(1); queue.remember(1, 20); await flush();
  assert.deepEqual(calls, [10]);
  release(); await flush();
  assert.deepEqual(calls, [10, 20]);
});

test("orden conserva conjunto y no muta origen; índices inválidos no alteran", () => {
  const ids = [1, 2, 3];
  assert.deepEqual(moveShelf(ids, 3, 0), [3, 1, 2]);
  assert.deepEqual(moveShelf(ids, 1, 2), [2, 3, 1]);
  assert.deepEqual(ids, [1, 2, 3]);
  assert.equal(moveShelf(ids, 8, 0), ids);
  assert.equal(moveShelf(ids, 1, -1), ids);
});

test("fallo de preferencia antigua no notifica a otra cuenta", async () => {
  let reject;
  const errors = [];
  const queue = createShelfPreferenceQueue(() => new Promise((resolve, fail) => { reject = fail; }));
  queue.account(1); queue.remember(1, 10, (error) => errors.push(error));
  await flush(); queue.account(2); reject(new Error("fallo antiguo"));
  await flush(); assert.deepEqual(errors, []);
});

test("mutaciones personales usan PUT/CSRF, aceptan 204 y comunican conflicto o red", async () => {
  const { default: request } = await import("../../resources/js/utils/shelfRequest.js");
  const originalFetch = globalThis.fetch;
  const originalDocument = globalThis.document;
  try {
    globalThis.document = { cookie: "XSRF-TOKEN=token%20local" };
    let captured;
    globalThis.fetch = async (url, options) => { captured = { url, options }; return { ok: true, status: 204 }; };
    await request("/mi/estanteria-activa", { space_id: 3 });
    assert.equal(captured.options.method, "PUT");
    assert.equal(captured.options.credentials, "same-origin");
    assert.equal(captured.options.headers["X-XSRF-TOKEN"], "token local");
    assert.deepEqual(JSON.parse(captured.options.body), { space_id: 3 });
    globalThis.fetch = async () => ({ ok: false, status: 409, json: async () => ({ message: "Orden cambiado" }) });
    await assert.rejects(request("/mi/estanterias/orden", {}), (error) => error.status === 409 && error.message === "Orden cambiado");
    globalThis.fetch = async () => { throw new Error("network"); };
    await assert.rejects(request("/mi/estanteria-activa", {}), /No se pudo conectar/);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalDocument === undefined) delete globalThis.document;
    else globalThis.document = originalDocument;
  }
});
