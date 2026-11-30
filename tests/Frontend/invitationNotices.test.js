import assert from "node:assert/strict";
import { test } from "node:test";
import {
  createInvitationStack,
  invitationDuration,
} from "../../resources/js/utils/invitationNotices.js";

function clock() {
  let time = 0;
  let sequence = 0;
  const timers = new Map();
  let notices = [];
  const stack = createInvitationStack({
    now: () => time,
    schedule: (fn, delay) => {
      const id = ++sequence;
      timers.set(id, { fn, at: time + delay });
      return id;
    },
    cancel: (id) => timers.delete(id),
    change: (value) => {
      notices = value;
    },
  });
  return {
    stack,
    get notices() {
      return notices;
    },
    get timerCount() {
      return timers.size;
    },
    tick(ms) {
      const target = time + ms;
      while (timers.size) {
        const [id, timer] = [...timers.entries()].sort(
          (a, b) => a[1].at - b[1].at,
        )[0];
        if (timer.at > target) break;
        time = timer.at;
        timers.delete(id);
        timer.fn();
      }
      time = target;
    },
  };
}

test("todos aparecen desde push con tiempos simultáneos en móvil y escritorio", () => {
  for (const mobile of [false, true]) {
    const c = clock();
    c.stack.resize(mobile);
    const success = c.stack.push("success", "Enviada");
    const error = c.stack.push("error", "Fallo");
    assert.deepEqual(
      c.notices.map((n) => n.id),
      [success, error],
    );
    c.tick(invitationDuration("success", mobile));
    assert.deepEqual(
      c.notices.map((n) => n.id),
      [error],
    );
    c.tick(
      invitationDuration("error", mobile) -
        invitationDuration("success", mobile),
    );
    assert.deepEqual(c.notices, []);
    assert.equal(c.timerCount, 0);
  }
});

test("las llegadas escalonadas y cierres arbitrarios no reinician relojes ajenos", () => {
  const c = clock();
  const first = c.stack.push("success", "Mismo texto");
  c.tick(2000);
  const second = c.stack.push("success", "Mismo texto");
  const error = c.stack.push("error", "Error");
  assert.deepEqual(
    c.notices.map((n) => n.id),
    [first, second, error],
  );
  c.stack.close(second);
  c.tick(3999);
  assert.deepEqual(
    c.notices.map((n) => n.id),
    [first, error],
  );
  c.tick(1);
  assert.deepEqual(
    c.notices.map((n) => n.id),
    [error],
  );
  c.tick(6000);
  assert.equal(c.notices.length, 0);
});

test("pausar un aviso con varias causas no pausa a sus hermanos", () => {
  const c = clock();
  const first = c.stack.push("success", "Pausado");
  const second = c.stack.push("error", "Activo");
  c.tick(1000);
  c.stack.pause(first, "pointer", true);
  c.stack.pause(first, "focus", true);
  c.tick(9000);
  assert.deepEqual(
    c.notices.map((n) => n.id),
    [first],
  );
  c.stack.pause(first, "pointer", false);
  c.tick(5000);
  assert.equal(c.notices.length, 1);
  c.stack.pause(first, "focus", false);
  c.tick(4999);
  assert.equal(c.notices.length, 1);
  c.tick(1);
  assert.equal(c.notices.length, 0);
  c.stack.close(second);
});

test("visibilidad global pausa existentes y nuevos sin perder pausas locales", () => {
  const c = clock();
  const first = c.stack.push("success", "Local");
  c.tick(1000);
  c.stack.pause(first, "focus", true);
  c.stack.setHidden(true);
  const second = c.stack.push("error", "Nuevo oculto");
  c.tick(30000);
  assert.equal(c.notices.length, 2);
  c.stack.setHidden(false);
  c.tick(10000);
  assert.deepEqual(
    c.notices.map((n) => n.id),
    [first],
  );
  c.stack.pause(first, "focus", false);
  c.tick(5000);
  assert.equal(c.notices.length, 0);
  c.stack.close(second);
});

test("clear conserva la visibilidad del documento para el siguiente contexto", () => {
  const c = clock();
  c.stack.setHidden(true);
  const old = c.stack.push("success", "Anterior");
  c.stack.clear();
  const fresh = c.stack.push("success", "Nuevo");
  assert.ok(fresh > old);
  c.tick(30000);
  assert.deepEqual(
    c.notices.map((n) => n.id),
    [fresh],
  );
  c.stack.setHidden(false);
  c.tick(6000);
  assert.equal(c.notices.length, 0);
});

test("resize proporcional por aviso, activo o pausado, con varias pausas", () => {
  const c = clock();
  const success = c.stack.push("success", "Éxito");
  const error = c.stack.push("error", "Fallo");
  c.tick(3000);
  c.stack.pause(success, "focus", true);
  c.stack.pause(success, "pointer", true);
  c.stack.resize(true);
  c.tick(5600);
  assert.deepEqual(
    c.notices.map((n) => n.id),
    [success],
  );
  c.stack.pause(success, "focus", false);
  c.stack.resize(false);
  c.tick(20000);
  assert.equal(c.notices.length, 1);
  c.stack.pause(success, "pointer", false);
  c.tick(2999);
  assert.equal(c.notices.length, 1);
  c.tick(1);
  assert.equal(c.notices.length, 0);
  c.stack.close(error);
});

test("muchos avisos idénticos no se descartan y expiran independientemente", () => {
  const c = clock();
  const ids = Array.from({ length: 30 }, () =>
    c.stack.push("success", "Igual"),
  );
  assert.deepEqual(
    c.notices.map((n) => n.id),
    ids,
  );
  c.stack.close(ids[15]);
  assert.equal(c.notices.length, 29);
  assert.equal(c.timerCount, 29);
  c.tick(6000);
  assert.deepEqual(c.notices, []);
  assert.equal(c.timerCount, 0);
});

test("limpiar cancela todos los relojes y operaciones tardías sobre ids retirados", () => {
  const c = clock();
  const first = c.stack.push("success", "Antes");
  c.stack.push("error", "Antes también");
  c.stack.clear();
  assert.equal(c.timerCount, 0);
  c.stack.pause(first, "focus", true);
  c.stack.close(first);
  c.stack.push("success", "Después");
  c.tick(6000);
  assert.deepEqual(c.notices, []);
  assert.equal(c.timerCount, 0);
});
