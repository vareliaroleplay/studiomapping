import test from 'node:test';import assert from 'node:assert';
import {parseText,decodeDxt} from '../src/gta.js';
test('IDE dan IPL terbaca',()=>{const ide=new Map(),inst=[];parseText('objs\n1337, BinNt07, dyn, 100, 0\nend\ninst\n1337, BinNt07, 0, 1, 2, 3, 0, 0, 0, 1, -1\nend',ide,inst);assert.equal(ide.get(1337).model,'binnt07');assert.deepEqual(inst[0].p,[1,2,3])});
test('DXT1 merah',()=>{const px=decodeDxt(new Uint8Array([0,0xf8,0,0,0,0,0,0]),4,4,1);assert.deepEqual([...px.slice(0,4)],[255,0,0,255])});
