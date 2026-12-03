import assert from "node:assert/strict";
import { test } from "node:test";
import { textLength, acceptsText } from "../../resources/js/utils/textLimit.js";
test("el contador y el límite cuentan Unicode, incluidos emojis", () => {
  assert.equal(textLength("á🙂"), 2);
  assert.equal(acceptsText("🙂".repeat(500), "", 500), true);
  assert.equal(acceptsText("🙂".repeat(501), "", 500), false);
});
test("el límite permite reducir datos antiguos y bloquea ampliarlos", () => {
  assert.equal(acceptsText("a".repeat(699), "a".repeat(700), 500), true);
  assert.equal(acceptsText("a".repeat(701), "a".repeat(700), 500), false);
  assert.equal(acceptsText("a".repeat(50), "", 50), true);
  assert.equal(acceptsText("a".repeat(51), "", 50), false);
});
