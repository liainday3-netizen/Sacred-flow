import test from "node:test";
import assert from "node:assert/strict";
import { GATES, FREQUENCIES } from "../src/data/gates.js";

test("the seven gates are complete and ordered", () => {
  assert.equal(GATES.length, 7);
  assert.deepEqual(GATES.map((gate) => gate.id), ["earth", "water", "fire", "air", "ether", "crystal", "one"]);
  assert.equal(GATES.at(-1).name, "THE ONE");
});

test("every gate has a valid symbolic tone and colour", () => {
  for (const gate of GATES) {
    assert.ok(Number.isFinite(gate.tone) && gate.tone > 0);
    assert.match(gate.color, /^#[0-9a-f]{6}$/i);
    assert.ok(gate.description.length > 20);
  }
  assert.equal(new Set(FREQUENCIES.map((tone) => tone.hz)).size, 7);
});
