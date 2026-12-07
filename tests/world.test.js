import test from 'node:test';import assert from 'node:assert/strict';import {makeWorld,random} from '../src/world.js';
test('deterministic seed',()=>{const a=makeWorld({density:.25}),b=makeWorld({density:.25});assert.deepEqual(a,b);});
test('different seeds change content',()=>assert.notDeepEqual(makeWorld({seed:1,density:.25}).splats[0],makeWorld({seed:2,density:.25}).splats[0]));
test('splat fields are valid',()=>{const {splats,anchors}=makeWorld({density:.5});assert.ok(splats.length>10000);assert.ok(anchors.some(a=>a.kind==='terminal'));for(const s of splats){assert.ok([...s.p,...s.s,...s.r,s.a].every(Number.isFinite));assert.ok(s.s.every(v=>v>0));assert.ok(s.a>=0&&s.a<=1);assert.match(s.c,/^#[0-9a-f]{6}$/i);}});
test('density and vegetation controls change count',()=>{assert.ok(makeWorld({density:.5,foliage:1.5}).splats.length>makeWorld({density:.5,foliage:.5}).splats.length);});
test('random is bounded',()=>{const r=random(42);for(let i=0;i<1000;i++){const x=r();assert.ok(x>=0&&x<1);}});
