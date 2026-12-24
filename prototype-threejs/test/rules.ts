// Kiểm luật hang, tường, sóng. Chạy: node --experimental-strip-types test/rules.ts [hang|tuong|song]
import { World, STEP } from '../src/rules/world.ts'; import { RapierPhysics } from '../src/physics/rapier.ts'; import { BAY } from '../src/rules/terrain.ts';
import type { Body } from '../src/rules/body.ts';
const phys = await RapierPhysics.create(), which = process.argv[2], F = (v: number) => v.toFixed(2);
class W2 extends World { log: Record<string, number> = {}; }
const run = (w: W2, s: number, f?: (t: number) => void) => { for (let i = 0; i < s * 50; i++) { f && f(i * STEP); for (const e of w.step(STEP + 1e-9)) w.log[e.type] = (w.log[e.type] || 0) + 1; } };
const mk = (empty = true) => { const w = new W2(phys); w.reset(empty); return w; };
const put = (w: W2, x: number, z: number) => { const c = w.crabs[0]; c.x = x; c.z = z; c.y = w.terrain.height(x, z) + .43; return c; };
if (which !== 'tuong' && which !== 'song') {
  const w = mk(), c = put(w, -3, 4); c.dirZ = -1; c.input.dig = true; run(w, 1.2); c.input.dig = false; run(w, 1.5); console.log('đào: hang', w.holes.length, 'viên', w.balls.length, 'r', F(w.balls[0]?.r ?? 0), 'cách miệng', F(Math.hypot(w.balls[0].x - w.holes[0].x, w.balls[0].z - w.holes[0].z)), JSON.stringify(w.log));
  w.addHole(1, 5); const [a, b] = w.holes; console.log('nối nhau', a.pair === b, b.pair === a);
  const s = w.addBall(a.x, a.z, .3, a.y + .8); s.asleep = s.parked = false; run(w, 2.5); console.log('viên nhỏ chui hang: ra gần hang kia', F(Math.hypot(s.x - b.x, s.z - b.z)), 'ẩn', s.hidden, JSON.stringify(w.log));
  put(w, a.x, a.z + 1.6); c.input.z = -1; c.input.x = 0; let seen = 0; run(w, 1.6, () => { if (c.state === 'chui') seen++; }); c.input.z = 0; run(w, .8); console.log('cua chui', seen > 0, 'tới', F(c.x), F(c.z), 'hang b', F(b.x), F(b.z), c.state, 'y trên cát', F(c.y - c.r - w.terrain.height(c.x, c.z)));
  const m = w.addBall(b.x, b.z, .52, b.y + .7); m.asleep = m.parked = false; run(w, 2); console.log('viên vừa ở miệng: lún', F(b.y - (m.y - m.r)), 'bịt', w.plug(b) === m); put(w, a.x, a.z + 1.6); c.input.z = -1; const lg = { ...w.log }; run(w, 1.2); c.input.z = 0; run(w, 2.5); console.log('chui khi bị bịt: húc', (w.log.thump || 0) - (lg.thump || 0), c.state, 'viên văng', F(Math.hypot(m.x - b.x, m.z - b.z)));
  put(w, a.x, a.z + 1.2); c.input.rest = false; const c2 = w.addCrab(a.x, a.z); c2.input.rest = true; run(w, 1.5); console.log('ngồi trong hang: lộ', F(c2.y + c2.r - a.y), c2.state);
}
if (which !== 'hang' && which !== 'song') {
  const w = mk(), c = put(w, 6.5, -1.4), bs: Body[] = []; c.dirZ = -1;
  for (let i = 0; i < 9; i++) { const b = w.addBall(6.5 + (i % 5) - 2, .6, .5); b.wet = 1; bs.push(b); } run(w, .1);
  // đặt từng viên bằng đúng thao tác của người chơi: nhặt, đi tới, đứng lại, thả
  for (const b of bs) { w.unpark(b); b.held = true; phys.enable(b, false); c.carry = b; const i = bs.indexOf(b), tier = i < 5 ? 0 : 1, x = tier ? 4.5 + (i - 5) + .5 : 4.5 + i; c.x = x; c.z = -2.9 + .42 + .5 + .08; c.y = w.terrain.height(c.x, c.z) + .43; c.dirX = 0; c.dirZ = -1; c.vx = c.vz = 0; run(w, .1); c.input.grab = true; run(w, .3); }
  console.log('tường:', bs.map(b => `${F(b.x)},${F(b.y - w.terrain.height(b.x, b.z))}${b.brick ? 'g' : '-'}${b.supA ? '^' : ''}`).join(' ')); run(w, 5); console.log('đứng yên sau 5s:', bs.filter(b => b.brick).length, '/9', JSON.stringify(w.log));
}
if (which !== 'hang' && which !== 'tuong') for (const size of [0, 1, 2]) for (const tiers of [1, 2]) {
  const w = mk(false), bs: Body[] = []; for (const b of w.balls) if (b.brick) { b.x = -14; b.z = 6; b.y = 5; w.unpark(b); }
  for (let k = 0; k < tiers; k++) for (let i = 0; i < 5 - k; i++) { const x = BAY.x - 2 + i + k * .5, z = -2.9, b = w.addBall(x, z, .5); b.wet = 1; b.y += k * .866; b.brick = true; if (k) { b.supA = bs[i]; b.supB = bs[i + 1]; } bs.push(b); }
  put(w, -8, 12); w.skipPhase(); w.clock.size = size; w.clock.t = 24; const n0 = w.sand; let yard = 0; run(w, 60, () => { yard = Math.max(yard, w.water.depthAt(BAY.x, BAY.z)); });
  console.log('sóng', size, 'tường', tiers, 'tầng: còn', bs.filter(b => b.brick && Math.abs(b.z + 2.9) < .1).length, '/', bs.length, 'sân sâu', F(yard), 'viên trước/sau', n0, w.sand, 'viên bung dạt tới z', bs.filter(b => Math.abs(b.z + 2.9) > .1).map(b => F(b.z)).join(' '), 'cót két', w.log.creak || 0, 'vỡ', w.log.burst || 0, 'dép', F(w.raft!.x), F(w.raft!.z));
}
