import assert from "node:assert/strict";
import { test } from "node:test";
import {
  shelfActionMessage,
  matchesShelfAction,
  createShelfActionGate,
  focusShelfOrigin,
} from "../../resources/js/utils/shelfActions.js";

test("un disparador oculto no retiene el foco: se comprueba el resumen visible", () => {
  const original = globalThis.document;
  const doc = { activeElement: null };
  globalThis.document = doc;
  const visibleSummary = {
    focus: () => {
      doc.activeElement = visibleSummary;
    },
  };
  const hiddenSummary = { focus: () => {} };
  const outer = { querySelector: () => visibleSummary, parentElement: null };
  const inner = {
    querySelector: () => hiddenSummary,
    parentElement: { closest: () => outer },
  };
  const trigger = {
    isConnected: true,
    disabled: false,
    focus: () => {},
    closest: () => inner,
  };
  try {
    focusShelfOrigin(trigger);
    assert.equal(doc.activeElement, visibleSummary);
  } finally {
    globalThis.document = original;
  }
});

test("si desaparece el disparador, el foco vuelve al título de destino", () => {
  const original = globalThis.document;
  const heading = {
    focus: () => {
      globalThis.document.activeElement = heading;
    },
  };
  globalThis.document = { activeElement: null, querySelector: () => heading };
  try {
    focusShelfOrigin({ isConnected: false, closest: () => null });
    assert.equal(globalThis.document.activeElement, heading);
  } finally {
    globalThis.document = original;
  }
});

const result = {
  id: "server-id",
  action: "deleted",
  spaceId: 4,
  spaceName: "Casa",
  outcome: "completed",
};

test("abrir y cancelar no envían; durante envío se bloquean doble confirmación y cancelación", () => {
  const gate = createShelfActionGate();
  assert.equal(gate.start(), null);
  gate.open({ spaceId: 4 });
  assert.equal(gate.cancel(), true);
  assert.equal(gate.start(), null);
  gate.open({ spaceId: 4 });
  const token = gate.start();
  assert.notEqual(token, null);
  assert.equal(gate.start(), null);
  assert.equal(gate.cancel(), false);
  assert.equal(gate.open({ spaceId: 5 }), false);
  assert.equal(gate.intent.spaceId, 4);
  gate.finish(token);
  assert.equal(gate.cancel(), true);
});

test("error permite reintento explícito y callbacks obsoletos no afectan al nuevo destino", () => {
  const gate = createShelfActionGate();
  gate.open({ spaceId: 4 });
  const old = gate.start();
  gate.finish(old);
  const retry = gate.start();
  assert.equal(gate.current(old), false);
  assert.equal(gate.current(retry), true);
  gate.invalidate();
  gate.open({ spaceId: 5 });
  const next = gate.start();
  gate.complete(retry);
  gate.finish(retry);
  assert.equal(gate.intent.spaceId, 5);
  assert.equal(gate.start(), null);
  assert.equal(gate.current(next), true);
  gate.complete(next);
  gate.finish(next);
  assert.equal(gate.intent, null);
});

test("solo resultados completos de las tres acciones comunican éxito", () => {
  assert.equal(shelfActionMessage(result), "Estantería «Casa» borrada.");
  assert.equal(
    shelfActionMessage({ ...result, action: "left" }),
    "Has salido de «Casa».",
  );
  assert.match(
    shelfActionMessage({
      ...result,
      action: "member_removed",
      memberId: 8,
      username: "Maria",
    }),
    /@Maria/,
  );
  for (const invalid of [
    null,
    {},
    { ...result, id: null },
    { ...result, action: "unknown" },
    { ...result, outcome: "failed" },
    { ...result, action: "member_removed" },
  ]) {
    assert.equal(shelfActionMessage(invalid), null);
  }
});

test("un acceso ya ausente no afirma una eliminación nueva ni usa un nombre ajeno", () => {
  const absent = {
    ...result,
    action: "member_removed",
    memberId: 8,
    outcome: "already_absent",
    username: null,
  };
  assert.equal(
    shelfActionMessage(absent),
    "Ese acceso ya no existe en «Casa».",
  );
  assert.equal(shelfActionMessage({ ...absent, action: "deleted" }), null);
});

test("la confirmación solo acepta resultados del destino y operación capturados", () => {
  assert.equal(
    matchesShelfAction(result, { action: "deleted", spaceId: 4 }),
    true,
  );
  assert.equal(
    matchesShelfAction(result, { action: "deleted", spaceId: 5 }),
    false,
  );
  assert.equal(
    matchesShelfAction(result, { action: "left", spaceId: 4 }),
    false,
  );
  const member = {
    ...result,
    action: "member_removed",
    memberId: 8,
    username: "Maria",
  };
  assert.equal(
    matchesShelfAction(member, {
      action: "member_removed",
      spaceId: 4,
      memberId: 9,
    }),
    false,
  );
  assert.equal(
    matchesShelfAction(member, {
      action: "member_removed",
      spaceId: 4,
      memberId: 8,
    }),
    true,
  );
});
