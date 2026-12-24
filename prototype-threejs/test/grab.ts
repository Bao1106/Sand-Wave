// Phím E: món nào sẽ được nhặt, và cua báo lại thế nào khi không nhặt được.
import assert from 'node:assert/strict';
import { World, STEP } from '../src/rules/world.ts'; import { RapierPhysics } from '../src/physics/rapier.ts';
const phys = await RapierPhysics.create();
const mk = () => { const w = new World(phys); w.reset(true); const c = w.crabs[0]; c.x = -3; c.z = 4; c.y = w.terrain.height(-3, 4) + .43; c.dirX = 0; c.dirZ = -1; return { w, c }; };
const press = (w: World, s = .1) => { const log: string[] = []; w.crabs[0].input.grab = true; for (let i = 0; i < s * 50; i++) for (const e of w.step(STEP + 1e-9)) log.push(e.type); return log; };

{ const { w, c } = mk(), b = w.addBall(-3, 3, .4); assert.deepEqual(w.reach(c), { b, ok: true }); const log = press(w); assert.equal(c.carry, b); assert.ok(log.includes('grab')); assert.equal(w.reach(c), null, 'đang bê thì không sáng viền gì'); }
{ const { w, c } = mk(); w.addBall(-3, -1, .4); assert.equal(w.reach(c), null); const log = press(w); assert.ok(log.includes('snap')); assert.ok(c.snapT > 0); assert.equal(c.carry, null); }
{ const { w, c } = mk(), b = w.addBall(-3, 2.5, 1); assert.deepEqual(w.reach(c), { b, ok: false }); const log = press(w); assert.ok(log.includes('heavy')); assert.equal(c.heave, b); assert.equal(c.carry, null); press(w); assert.equal(press(w).filter((e) => e === 'heavy').length, 0, 'bấm dồn thì không gồng chồng lên nhau'); for (let i = 0; i < 60; i++) w.step(STEP + 1e-9); assert.equal(c.heave, null, 'gồng xong thì buông'); }
{ const { w, c } = mk(); w.addBall(-3, 2.6, 1); const s = w.addBall(-2.3, 4, .3); assert.equal(w.reach(c)?.b, s, 'có món nhặt được thì ưu tiên nó'); press(w); assert.equal(c.carry, s); }
{ const { w, c } = mk(), a = w.addBall(-3, 3, .5), top = w.addBall(-3, 3, .3, 9); a.brick = top.brick = true; top.supA = a; top.held = true; assert.deepEqual(w.reach(c), { b: a, ok: false }, 'viên đang đỡ viên khác thì gồng chứ không im lặng'); }
{ const { w, c } = mk(); w.addBall(-3, 3, .4); for (const s of ['nga', 'det', 'chui'] as const) { c.state = s; assert.equal(w.reach(c), null); } }
console.log('phím E: đạt hết');
