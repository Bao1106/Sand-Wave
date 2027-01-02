// Dính đồ theo cỡ và nổ tung.
import assert from 'node:assert/strict';
import { World, STEP } from '../src/rules/world.ts'; import { RapierPhysics } from '../src/physics/rapier.ts'; import { T } from '../src/tuning.ts'; import type { Body } from '../src/rules/body.ts';
const phys = await RapierPhysics.create();
const mk = () => { const w = new World(phys); w.reset(true); const c = w.crabs[0]; c.x = 14; c.z = 4; c.y = w.terrain.height(14, 4) + .43; return w; };
const run = (w: World, s: number, f?: () => void) => { const log: string[] = []; for (let i = 0; i < s * 50; i++) { f?.(); for (const e of w.step(STEP + 1e-9)) log.push(e.type); } return log; };
const shove = (w: World, r: number, v = 4) => { const b = w.addBall(-2, 4, r); b.asleep = b.parked = false; b.vx = v; return b; };
const ahead = (r: number) => -2 + r + 1;

for (const [toy, r, need] of [['vit', .36, 'm_StickSmall'], ['bong', .55, 'm_StickMedium']] as const) for (const big of [false, true]) {
  const w = mk(), R = T[need] + (big ? .05 : -.08), b = shove(w, R), o = w.addToy(toy, ahead(R) + r, 4, r); run(w, .8, () => { if (!w.stuck.length) b.vx = 4; });
  assert.equal(w.stuck.length === 1 && o.held, big, `${toy} với viên ${R.toFixed(2)}`);
}
for (const big of [false, true]) { const w = mk(), f = w.addRaft(1.6, 4), b = shove(w, T.m_StickMedium + (big ? .05 : -.08)); run(w, .8, () => { if (!f.held) b.vx = 4; }); assert.equal(f.held, big, 'viên vừa mới dính được dép'); }
{ // dính rồi thì đi theo viên cát, nổ thì văng ra hết, cát không mất
  const w = mk(), b = shove(w, .8), o = w.addToy('vit', ahead(.8) + .36, 4, .36), n = w.sand, log = run(w, 1.5, () => { b.vx = 4; });
  assert.ok(log.includes('stick') && log.includes('quack')); assert.ok(Math.abs(Math.hypot(o.x - b.x, o.y - b.y, o.z - b.z) - b.r - .2) < .02);
  b.y += 5; b.vx = 7; b.vy = -6; const l2 = run(w, 1.5); assert.ok(l2.includes('blast'), 'rơi mạnh thì nổ'); assert.equal(w.stuck.length, 0); assert.equal(o.held, false); assert.ok(b.r < T.m_StickSmall, 'nổ xong thì chưa dính lại ngay'); assert.equal(w.sand, n); assert.ok(Math.hypot(o.x - b.x, o.z - b.z) > 1, 'vịt văng ra xa');
}
{ // sóng lớn không làm nổ
  const w = mk(), b = shove(w, .8); w.addToy('vit', ahead(.8) + .36, 4, .36); run(w, .8, () => { if (!w.stuck.length) b.vx = 4; }); while (w.clock.phase !== 'song') w.skipPhase();
  b.y += 5; b.vx = 7; b.vy = -6; assert.ok(!run(w, 1.2).includes('blast')); assert.equal(w.stuck.length, 1);
}
{ // viên của bạn thì cuốn mình theo, bấm nhảy là thoát. Viên của chính mình thì không.
  for (const mine of [false, true]) {
    const w = mk(), a = w.crabs[0], d = w.addCrab(14, 7), b = shove(w, 1.3); b.by = mine ? a : d; a.x = 1; a.z = 4; a.y = w.terrain.height(1, 4) + .43; run(w, .5, () => { if (a.state === 'di') { b.vx = 4; } });
    assert.equal(a.state === 'dinh', !mine); if (mine) continue; run(w, 1, () => { b.vx = 3; }); a.input.jump = true; run(w, .1); assert.equal(a.state, 'nga'); assert.equal(w.stuck.length, 0); run(w, 2.5); assert.equal(a.state, 'di');
  }
}
console.log('dính đồ: đạt hết');
