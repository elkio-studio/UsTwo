import assert from "node:assert/strict";
import { test } from "node:test";
import {
  createShelfActionGate,
  focusShelfOrigin,
  focusNoticeReturn,
} from "../../resources/js/utils/shelfActions.js";

test("al cerrar un error durante reintento no se enfoca la cruz que va a desaparecer", () => {
  const original = globalThis.document;
  const doc = { activeElement: null };
  globalThis.document = doc;
  const cross = {
    closest: () => true,
    getClientRects: () => [1],
    focus: () => {
      doc.activeElement = cross;
    },
  };
  const modal = {
    querySelectorAll: () => [cross],
    focus: () => {
      doc.activeElement = modal;
    },
  };
  try {
    focusNoticeReturn(modal);
    assert.equal(doc.activeElement, modal);
    assert.equal(modal.tabIndex, -1);
  } finally {
    globalThis.document = original;
  }
});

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
    getClientRects: () => [1],
    focus: () => {
      globalThis.document.activeElement = heading;
    },
  };
  globalThis.document = {
    activeElement: null,
    querySelectorAll: () => [heading],
  };
  try {
    focusShelfOrigin({ isConnected: false, closest: () => null });
    assert.equal(globalThis.document.activeElement, heading);
  } finally {
    globalThis.document = original;
  }
});

test("el retorno ignora el título de escritorio oculto y enfoca el título móvil visible", () => {
  const original = globalThis.document;
  const hidden = {
    getClientRects: () => [],
    focus: () => assert.fail("Título oculto"),
  };
  const visible = {
    getClientRects: () => [1],
    focus: () => {
      document.activeElement = visible;
    },
  };
  globalThis.document = {
    activeElement: null,
    querySelectorAll: () => [hidden, visible],
  };
  try {
    focusShelfOrigin(null);
    assert.equal(document.activeElement, visible);
    document.activeElement = null;
    focusNoticeReturn(null);
    assert.equal(document.activeElement, visible);
  } finally {
    globalThis.document = original;
  }
});

test("cerrar un aviso sin encabezado visible no intenta enfocar contenido oculto", () => {
  const original = globalThis.document;
  const current = {};
  globalThis.document = {
    activeElement: current,
    querySelectorAll: () => [
      { getClientRects: () => [], focus: () => assert.fail("Oculto") },
    ],
  };
  try {
    focusNoticeReturn(null);
    assert.equal(document.activeElement, current);
  } finally {
    globalThis.document = original;
  }
});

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
