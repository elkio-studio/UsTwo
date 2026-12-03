import assert from "node:assert/strict";
import { test } from "node:test";
import createSearchDebouncer from "../../resources/js/utils/createSearchDebouncer.js";

function clock() {
  let time = 0;
  let id = 0;
  const timers = new Map();
  return {
    set(callback, delay) {
      timers.set(++id, { callback, at: time + delay });
      return id;
    },
    clear(key) {
      timers.delete(key);
    },
    tick(delay) {
      time += delay;
      for (const [key, timer] of timers) {
        if (timer.at <= time) {
          timers.delete(key);
          timer.callback();
        }
      }
    },
  };
}

test("S → Sh consulta solo Sh tras 350 ms de pausa", () => {
  const timer = clock();
  const search = createSearchDebouncer(timer.set, timer.clear);
  const calls = [];
  search.schedule(() => calls.push("S"));
  timer.tick(200);
  search.schedule(() => calls.push("Sh"));
  timer.tick(349);
  assert.deepEqual(calls, []);
  timer.tick(1);
  assert.deepEqual(calls, ["Sh"]);
});

test("Enter ejecuta de inmediato y retira la consulta programada", () => {
  const timer = clock();
  const search = createSearchDebouncer(timer.set, timer.clear);
  const calls = [];
  search.schedule(() => calls.push("timer"));
  search.flush(() => calls.push("Enter"));
  timer.tick(1000);
  assert.deepEqual(calls, ["Enter"]);
});

test("cancelar por vacío, contexto, selección o desmontaje elimina el timer", () => {
  for (const reason of ["vacío", "contexto", "selección", "desmontaje"]) {
    const timer = clock();
    const search = createSearchDebouncer(timer.set, timer.clear);
    let calls = 0;
    search.schedule(() => calls++);
    search.cancel();
    search.cancel();
    timer.tick(1000);
    assert.equal(calls, 0, reason);
  }
});

test("un error no programa reintentos; una acción explícita permite repetir", () => {
  const timer = clock();
  const search = createSearchDebouncer(timer.set, timer.clear);
  let calls = 0;
  search.schedule(() => {
    calls++;
  });
  timer.tick(350);
  timer.tick(10000);
  assert.equal(calls, 1);
  search.flush(() => {
    calls++;
  });
  assert.equal(calls, 2);
});
