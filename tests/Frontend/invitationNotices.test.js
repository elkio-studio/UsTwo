import assert from "node:assert/strict";
import { test } from "node:test";
import {
  createNoticeStack,
  noticeDuration,
  updateNoticeSource,
  noticePresentation,
  noticeReadingPause,
  syncNoticePauses,
} from "../../resources/js/utils/noticeStack.js";

function clock() {
  let time = 0;
  let sequence = 0;
  const timers = new Map();
  let notices = [];
  const stack = createNoticeStack({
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

test("una sola presentación intercala orígenes con ids locales coincidentes", () => {
  const a = clock();
  const b = clock();
  let presented = [];
  const publish = (source, c) => {
    presented = updateNoticeSource(presented, source, c.notices, c.stack, {
      current: (_event, id) => c.stack.close(id),
    });
  };
  a.stack.push("success", "A1");
  publish("invitation", a);
  b.stack.push("success", "B1", "error");
  publish("shelf", b);
  a.stack.push("error", "A2");
  publish("invitation", a);
  assert.deepEqual(
    presented.map((item) => item.notice.message),
    ["A1", "B1", "A2"],
  );
  assert.equal(new Set(presented.map((item) => item.notice.id)).size, 3);
  const ids = presented.map((item) => item.notice.id);
  publish("invitation", a);
  assert.deepEqual(
    presented.map((item) => item.notice.id),
    ids,
  );
  const middle = presented[1];
  middle.closeRef.current(null, middle.localId);
  publish("shelf", b);
  assert.deepEqual(
    presented.map((item) => item.notice.message),
    ["A1", "A2"],
  );
  assert.equal(a.timerCount, 2);
  a.tick(6000);
  publish("invitation", a);
  assert.deepEqual(
    presented.map((item) => item.notice.message),
    ["A2"],
  );
});

test("retirar un origen no borra ni reinicia el reloj y pausa del otro", () => {
  const a = clock();
  const b = clock();
  a.stack.push("success", "Invitación");
  const id = b.stack.push("success", "Acceso retirado", "error");
  let presented = updateNoticeSource([], "a", a.notices, a.stack, null);
  presented = updateNoticeSource(presented, "b", b.notices, b.stack, null);
  b.tick(2000);
  b.stack.pause(id, "focus", true);
  presented = updateNoticeSource(presented, "a", [], null, null);
  assert.equal(presented.length, 1);
  assert.equal(presented[0].stack, b.stack);
  b.tick(20000);
  assert.equal(b.notices.length, 1);
  b.stack.pause(id, "focus", false);
  b.tick(3999);
  assert.equal(b.notices.length, 1);
  b.tick(1);
  assert.equal(b.notices.length, 0);
});

test("el orden de llegada se conserva aunque React agrupe publicaciones por origen", () => {
  const a = clock();
  const b = clock();
  a.stack.push("success", "A1");
  b.stack.push("success", "B1");
  a.stack.push("success", "A2");
  // La publicación de A llega junta y la de B se registra después.
  let presented = updateNoticeSource([], "a", a.notices, a.stack, null);
  presented = updateNoticeSource(presented, "b", b.notices, b.stack, null);
  assert.deepEqual(
    presented.map((item) => item.notice.message),
    ["A1", "B1", "A2"],
  );
});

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
    c.tick(noticeDuration("success", mobile));
    assert.deepEqual(
      c.notices.map((n) => n.id),
      [error],
    );
    c.tick(noticeDuration("error", mobile) - noticeDuration("success", mobile));
    assert.deepEqual(c.notices, []);
    assert.equal(c.timerCount, 0);
  }
});

test("éxito rojo conserva su semántica y duración frente al fallo rojo", () => {
  for (const mobile of [false, true]) {
    const c = clock();
    c.stack.resize(mobile);
    c.stack.push("success", "Borrada", "error");
    c.stack.push("error", "No confirmado", "error");
    assert.deepEqual(
      c.notices.map(({ kind, tone }) => [kind, tone]),
      [
        ["success", "error"],
        ["error", "error"],
      ],
    );
    c.tick(noticeDuration("success", mobile));
    assert.deepEqual(
      c.notices.map((n) => n.kind),
      ["error"],
    );
    c.tick(noticeDuration("error", mobile) - noticeDuration("success", mobile));
    assert.deepEqual(c.notices, []);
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

test("la presentación retiene todos los avisos y solo cubre los antiguos al plegar", () => {
  for (const mobile of [false, true]) {
    for (const count of [0, 1, 2, 3, 20]) {
      const c = clock();
      c.stack.resize(mobile);
      for (let i = 0; i < count; i++) c.stack.push("success", "Igual");
      for (const expanded of [false, true]) {
        const items = noticePresentation(c.notices, mobile, expanded);
        assert.equal(items.length, count);
        assert.deepEqual(
          items.map(({ notice }) => notice.id),
          mobile
            ? c.notices.map((n) => n.id).reverse()
            : c.notices.map((n) => n.id),
        );
        assert.equal(
          items.filter((item) => !item.covered).length,
          expanded ? count : Math.min(count, 1),
        );
        assert.equal(
          items.filter((item) => item.depth < 3).length,
          Math.min(3, count),
        );
      }
      assert.equal(c.notices.length, count);
    }
  }
});

test("la cobertura conserva restante y expone el anterior al vencer el frente", () => {
  const c = clock();
  const first = c.stack.push("success", "Primero");
  c.tick(1000);
  const last = c.stack.push("success", "Último");
  let paused = syncNoticePauses(
    new Set(),
    noticePresentation(c.notices, true, false),
    c.stack,
    { expanded: false, reading: false },
  );
  c.tick(6000);
  assert.deepEqual(
    c.notices.map((n) => n.id),
    [first],
  );
  paused = syncNoticePauses(
    paused,
    noticePresentation(c.notices, true, false),
    c.stack,
    { expanded: false, reading: false },
  );
  c.tick(4999);
  assert.equal(c.notices.length, 1);
  c.tick(1);
  assert.equal(c.notices.length, 0);
  assert.equal(c.timerCount, 0);
  assert.ok(paused.has(first));
  assert.ok(!paused.has(last));
});

test("lectura de grupo, cobertura, foco y pestaña oculta no liberan causas ajenas", () => {
  const c = clock();
  const id = c.stack.push("error", "Fallo");
  c.tick(2000);
  c.stack.pause(id, "focus", true);
  let paused = syncNoticePauses(
    new Set(),
    noticePresentation(c.notices, false, true),
    c.stack,
    { expanded: true, reading: true },
  );
  c.stack.setHidden(true);
  const next = c.stack.push("success", "Nuevo durante lectura");
  paused = syncNoticePauses(
    paused,
    noticePresentation(c.notices, false, true),
    c.stack,
    { expanded: true, reading: true },
  );
  c.tick(20000);
  assert.equal(c.notices.length, 2);
  c.stack.setHidden(false);
  paused = syncNoticePauses(
    paused,
    noticePresentation(c.notices, false, false),
    c.stack,
    { expanded: false, reading: false },
  );
  c.tick(6000);
  assert.deepEqual(
    c.notices.map((n) => n.id),
    [id],
  );
  paused = syncNoticePauses(
    paused,
    noticePresentation(c.notices, false, false),
    c.stack,
    { expanded: false, reading: false },
  );
  c.tick(20000);
  assert.equal(c.notices.length, 1);
  c.stack.pause(id, "focus", false);
  c.tick(7999);
  assert.equal(c.notices.length, 1);
  c.tick(1);
  assert.equal(c.notices.length, 0);
  assert.ok(!paused.has(next));
});

test("la política usa IDs compuestos sin pausar ni cerrar el origen equivocado", () => {
  const a = clock(),
    b = clock();
  a.stack.push("error", "A");
  b.stack.push("success", "B");
  let entries = updateNoticeSource([], "a", a.notices, a.stack, null);
  entries = updateNoticeSource(entries, "b", b.notices, b.stack, null);
  const proxy = {
    pause(id, reason, value) {
      const entry = entries.find((item) => item.notice.id === id);
      entry?.stack.pause(entry.localId, reason, value);
    },
  };
  syncNoticePauses(
    new Set(),
    noticePresentation(
      entries.map((item) => item.notice),
      true,
      false,
    ),
    proxy,
    { expanded: false, reading: false },
  );
  a.tick(20000);
  b.tick(6000);
  assert.equal(a.notices.length, 1);
  assert.equal(b.notices.length, 0);
  syncNoticePauses(new Set(entries.map((item) => item.notice.id)), [], proxy, {
    expanded: false,
    reading: false,
  });
  a.tick(10000);
  assert.equal(a.notices.length, 0);
});

test("la apertura táctil móvil consume cooldown sin heredar la pausa explícita de escritorio", () => {
  const state = {
    pointer: false,
    focused: false,
    keyboard: false,
    opened: true,
    suppressed: false,
  };
  assert.equal(noticeReadingPause({ ...state, mobile: false }), true);
  assert.equal(noticeReadingPause({ ...state, mobile: true }), false);
  assert.equal(
    noticeReadingPause({
      ...state,
      mobile: true,
      focused: true,
      keyboard: true,
    }),
    true,
  );
  assert.equal(
    noticeReadingPause({
      ...state,
      mobile: true,
      focused: true,
      keyboard: false,
    }),
    false,
  );
  const c = clock();
  c.stack.resize(true);
  const success = c.stack.push("success", "Guardado");
  const error = c.stack.push("error", "Fallo");
  syncNoticePauses(
    new Set(),
    noticePresentation(c.notices, true, true),
    c.stack,
    {
      expanded: false,
      reading: noticeReadingPause({ ...state, mobile: true }),
    },
  );
  c.tick(4000);
  assert.deepEqual(
    c.notices.map((n) => n.id),
    [error],
  );
  c.tick(4000);
  assert.equal(c.notices.length, 0);
  assert.equal(c.timerCount, 0);
  assert.notEqual(success, error);
});

test("plegar móvil tras consumir parte del tiempo conserva pausas cubiertas y el restante", () => {
  const c = clock();
  c.stack.resize(true);
  const first = c.stack.push("success", "Primero");
  c.stack.push("success", "Último");
  let paused = syncNoticePauses(
    new Set(),
    noticePresentation(c.notices, true, true),
    c.stack,
    { expanded: false, reading: false },
  );
  c.tick(1000);
  paused = syncNoticePauses(
    paused,
    noticePresentation(c.notices, true, false),
    c.stack,
    { expanded: false, reading: false },
  );
  c.tick(3000);
  assert.deepEqual(
    c.notices.map((n) => n.id),
    [first],
  );
  syncNoticePauses(
    paused,
    noticePresentation(c.notices, true, false),
    c.stack,
    { expanded: false, reading: false },
  );
  c.tick(2999);
  assert.equal(c.notices.length, 1);
  c.tick(1);
  assert.equal(c.notices.length, 0);
});
