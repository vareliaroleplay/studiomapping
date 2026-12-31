import test from 'node:test';
import assert from 'node:assert/strict';
import {normalize,makeArray,toPawn} from '../src/tools.js';
import {parsePawnObjects} from '../src/pawn.js';
test('normalize mengisi rotation yang hilang',()=>{
  assert.deepEqual(normalize([{id:1,pos:[1,2,3]}])[0].rotation,[0,0,0]);
});
test('export lalu import mempertahankan posisi dan rotasi',()=>{
  const [a]=parsePawnObjects(toPawn(normalize([{pos:[1,2,3],rotation:[10,20,30]}])));
  assert.deepEqual(a.pos,[1,2,3]); assert.deepEqual(a.rotation,[10,20,30]);
});
test('array membuat id unik',()=>{
  const r=makeArray(normalize([{id:1},{id:2}]),{mode:'grid',count:3},3);
  assert.deepEqual(r.map(o=>o.id),[3,4,5,6,7,8]);
});
import {removeLines} from '../src/area.js';
test('area menghasilkan RemoveBuildingForPlayer',()=>{
  const p=[{x:0,y:0,z:13},{x:50,y:0,z:13},{x:50,y:50,z:13}];
  assert.ok(removeLines(p,20).length>0); assert.equal(removeLines(p.slice(0,2)).length,0);
});
