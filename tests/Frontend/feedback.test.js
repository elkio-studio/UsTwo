import assert from "node:assert/strict";
import { test } from "node:test";
import {
  splitErrors,
  createResultConsumer,
  createRequestGate,
  readCurrentJson,
  STALE_RESPONSE,
  callIfCurrent,
} from "../../resources/js/utils/feedback.js";

test("iniciar otra visita antes de cancelar la antigua no borra el movimiento nuevo ni publica avisos viejos", () => {
  const gate = createRequestGate();
  const previous = gate.begin("actor:space");
  const effects = [];
  let movement = "saving previous";
  const onCancel = (reason) => {
    movement = null;
    effects.push(reason);
  };
  const cancelPrevious = (...args) =>
    callIfCurrent(
      () => gate.current(previous, "actor:space"),
      onCancel,
      ...args,
    );
  // Inertia interrumpe la visita anterior después de comenzar la siguiente.
  const next = gate.begin("actor:space");
  movement = "saving next";
  cancelPrevious("old uncertainty");
  assert.equal(movement, "saving next");
  assert.deepEqual(effects, []);
  callIfCurrent(
    () => gate.current(next, "actor:space"),
    onCancel,
    "current cancellation",
  );
  assert.equal(movement, null);
  assert.deepEqual(effects, ["current cancellation"]);
  gate.dispose();
  callIfCurrent(
    () => gate.current(next, "actor:space"),
    onCancel,
    "after unmount",
  );
  assert.deepEqual(effects, ["current cancellation"]);
});

test("una respuesta fallida cancelada durante JSON se descarta antes de clasificar sus errores", async () => {
  const controller = new AbortController();
  let complete;
  const response = {
    ok: false,
    json: () =>
      new Promise((resolve) => {
        complete = resolve;
      }),
  };
  const pending = readCurrentJson(response, controller.signal);
  controller.abort();
  complete({ errors: { q: ["Error antiguo"] } });
  assert.equal(await pending, STALE_RESPONSE);
});

test("una respuesta vigente conserva sus datos y errores para clasificarlos", async () => {
  const controller = new AbortController();
  const data = { errors: { q: ["Revisa la búsqueda"] } };
  assert.equal(
    await readCurrentJson({ json: async () => data }, controller.signal),
    data,
  );
});

test("la navegación propia permite resolver, pero navegación ajena y desmontaje retiran callbacks", () => {
  const gate = createRequestGate();
  const first = gate.begin("actor:space");
  gate.started("visit-one");
  assert.equal(gate.navigate("visit-one"), false);
  assert.equal(gate.current(first, "actor:space"), true);
  assert.equal(gate.navigate("visit-other"), true);
  assert.equal(gate.current(first, "actor:space"), false);
  const second = gate.begin("actor:space");
  assert.equal(gate.current(second, "other:space"), false);
  gate.dispose();
  assert.equal(gate.current(second, "actor:space"), false);
});

test("un finish antiguo no puede desbloquear ni modificar el intento nuevo", () => {
  const gate = createRequestGate();
  const first = gate.begin("actor:space");
  gate.navigate("other-visit");
  const second = gate.begin("actor:space");
  let pending = true;
  const finish = (ticket) => {
    if (gate.current(ticket, "actor:space")) pending = false;
  };
  finish(first);
  assert.equal(pending, true);
  finish(second);
  assert.equal(pending, false);
});
import {
  confirmationMessage,
  resultMessage,
  destructiveActions,
  generalErrorMessage,
  feedbackText,
  httpMessage,
} from "../../resources/js/utils/feedbackMessages.js";

test("los errores de controles y alias quedan inline; claves generales no se inventan como campos", () => {
  const errors = splitErrors(
    {
      username_key: "Ocupado",
      name: ["Obligatorio"],
      save: "Conflicto",
      confirmed_count: "Ha cambiado",
    },
    ["username", "name"],
  );
  assert.deepEqual(errors.inline, { username: "Ocupado", name: "Obligatorio" });
  assert.deepEqual(errors.general, ["Conflicto", "Ha cambiado"]);
});
test("varios campos e intentos conservan sus errores sin notificaciones por campo", () => {
  const payload = { title: "Obligatorio", url: "Obligatorio" };
  for (let attempt = 0; attempt < 2; attempt++) {
    const errors = splitErrors(payload, ["title", "url"]);
    assert.equal(Object.keys(errors.inline).length, 2);
    assert.deepEqual(errors.general, []);
  }
});
test("el mismo resultado se consume una vez; operaciones con igual texto no se fusionan", () => {
  const consumer = createResultConsumer();
  assert.equal(consumer.accept("one"), true);
  assert.equal(consumer.accept("one"), false);
  assert.equal(consumer.accept("two"), true);
  assert.equal(consumer.accept(null), false);
});
test("el catálogo distingue resultados reales, no cambio, retiro y contratos inválidos", () => {
  const result = {
    id: "one",
    action: "created",
    scope: { type: "wish_list" },
    outcome: "completed",
    label: "Viajes",
  };
  assert.equal(
    resultMessage(result),
    "Lista de deseos «Viajes» creada correctamente.",
  );
  assert.match(resultMessage({ ...result, action: "deleted" }), /borrada/);
  assert.equal(destructiveActions.has("deleted"), true);
  assert.equal(destructiveActions.has("created"), false);
  assert.match(
    resultMessage({ ...result, outcome: "unchanged" }),
    /no se ha realizado otro cambio/,
  );
  for (const invalid of [
    null,
    {},
    { ...result, id: "" },
    { ...result, outcome: "failed" },
    { ...result, action: "constructor" },
    { ...result, scope: { type: "__proto__" } },
  ])
    assert.equal(resultMessage(invalid), null);
});
test("el popup de lista conserva los dos pasos y los datos del conteo revisado", () => {
  const first = confirmationMessage({
    action: "deleted",
    type: "wish_list",
    label: "Casa",
    count: 3,
    step: 1,
  });
  const final = confirmationMessage({
    action: "deleted",
    type: "wish_list",
    label: "Casa",
    count: 3,
    step: 2,
  });
  assert.equal(first.confirm, "Continuar");
  assert.match(final.description, /3/);
  assert.match(final.description, /definitivamente/);
  assert.equal(final.tone, "error");
  assert.equal(
    confirmationMessage({ action: "duplicate", type: "reading", label: "Casa" })
      .tone,
    "success",
  );
});
test("errores HTTP y generales se traducen sin exponer mensajes internos", () => {
  assert.equal(httpMessage(419), feedbackText.session);
  assert.equal(httpMessage(404), feedbackText.permission);
  assert.equal(httpMessage(429), feedbackText.limit);
  assert.equal(httpMessage(500), feedbackText.uncertain);
  assert.equal(
    generalErrorMessage("SQLSTATE internal exception"),
    feedbackText.failure,
  );
  assert.equal(
    generalErrorMessage("El conteo ha cambiado"),
    feedbackText.conflict,
  );
});

test("un registro de catálogo ya guardado se explica sin confundirlo con un fallo ni con una coincidencia de título", () => {
  const message = "Esta ficha del catálogo ya está guardada en la estantería.";
  assert.equal(generalErrorMessage(message), message);
  assert.notEqual(generalErrorMessage(message), feedbackText.failure);
  assert.notEqual(generalErrorMessage(message), feedbackText.duplicate);
  assert.equal(
    generalErrorMessage("SQLSTATE duplicate key internal"),
    feedbackText.failure,
  );
});

test("los fallos de búsqueda e inversa conservan mensajes distintos y reconocidos", () => {
  assert.notEqual(feedbackText.geocodingSearch, feedbackText.geocodingReverse);
  assert.match(feedbackText.geocodingSearch, /pulsa Buscar/);
  assert.match(
    feedbackText.geocodingReverse,
    /coordenadas seleccionadas se conservan/,
  );
  assert.equal(
    generalErrorMessage(feedbackText.geocodingSearch),
    feedbackText.geocodingSearch,
  );
  assert.equal(
    generalErrorMessage(feedbackText.geocodingReverse),
    feedbackText.geocodingReverse,
  );
});
