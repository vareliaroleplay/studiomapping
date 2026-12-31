import test from "node:test";
import assert from "node:assert/strict";
import {parsePawnObjects} from "../src/pawn.js";
test("parses signed decimal coordinates and maps Pawn axes", () => {
  const a = parsePawnObjects("CreateObject(19353, -1.5, 2.25, 3, 0, 90, -45);");
  assert.equal(a.length, 1); assert.equal(a[0].modelId, 19353);
  assert.deepEqual(a[0].pos, [-1.5, 3, -2.25]);
  assert.deepEqual(a[0].rotation, [0, -45, -90]);
});
test("parses multiline dynamic calls", () => {
  const a = parsePawnObjects("CreateDynamicObject(\n19400,1,2,3,0,0,0,-1,-1,-1,300.0\n);");
  assert.equal(a.length, 1); assert.equal(a[0].modelId, 19400);
});
test("skips comments and nonnumeric expressions", () => {
  const a = parsePawnObjects("// CreateObject(1,0,0,0,0,0,0);\nCreateObject(model,0,0,0,0,0,0);\nCreateObject(3,.5,1e1,-2,0,0,0);");
  assert.equal(a.length, 1); assert.deepEqual(a[0].pos, [0.5, -2, -10]);
});
