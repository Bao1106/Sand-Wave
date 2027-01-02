// Chuyến ra đảo: cưỡi viên cát, bịt lỗ phun, bám diều bay về. Rapier thật. Chạy: node --experimental-strip-types test/isle.ts
import assert from 'node:assert/strict';
import { RapierPhysics } from '../src/physics/rapier.ts'; import { World, STEP } from '../src/rules/world.ts'; import { ISLE, SHORE, isle } from '../src/rules/terrain.ts'; import { T } from '../src/tuning.ts';
import type { Body, Crab } from '../src/rules/body.ts';
const f1 = (v: number) => v.toFixed(1), f2 = (v: number) => v.toFixed(2), phys = await RapierPhysics.create();
const make = () => { const w = new World(phys); w.marks.soak = () => {}; w.clock.step = () => false; w.water.swell = 1; return w; };
const mount = (w: World, b: Body) => (w as unknown as { mount(c: Crab, b: Body, x: number, z: number): void }).mount(w.crabs[0], b, 0, 0);
const go = (c: Crab, x: number, z: number) => { const dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz), k = d < 0.15 ? 0 : 1 / d; c.input.x = dx * k; c.input.z = dz * k; return d; };
const put = (w: World, x: number, z: number, y = w.terrain.height(x, z) + 0.43) => { const c = w.crabs[0]; c.x = x; c.z = z; c.y = y; c.vx = c.vy = c.vz = 0; return c; };
const step = (w: World) => w.step(STEP + 1e-9);

for (const [r, x] of [[0.55, -8], [0.8, -8], [0.8, 14], [1.1, -8], [1.1, 14]]) {   // ra đảo: viên nhỏ tan dọc đường, còn lại tới nơi đủ bịt lỗ, và lần nào cũng được sóng hất
  const w = make(), c = w.crabs[0], n = w.sand + 1, b = w.addBall(x, -8.5, r); mount(w, b); let hop = 0, gone = false;
  while (w.time < 16 && c.ride && isle(b.x, b.z) < 0.5) { go(c, ISLE.x, ISLE.z + 2); for (const e of step(w)) if (e.type === 'hop') hop++; else if (e.type === 'crumble') gone = true; }
  console.log('ra đảo, viên', r, 'từ x', x, '|', f1(w.time), 'giây, còn', f2(b.r), '| sóng hất', hop, gone ? '| tan dọc đường' : ''); assert.ok(hop); assert.equal(w.sand, n); assert.equal(c.ride === b && isle(b.x, b.z) >= 0.5 && b.r >= T.m_PlugRadius, r > 0.6);
}
for (const r of [0.65, 1.1]) {   // tới đảo rồi thì viên to cũng phải lên được bãi
  const w = make(), c = w.crabs[0], b = w.addBall(5, -20.5, r); mount(w, b); while (w.time < 8 && c.ride && isle(b.x, b.z) < 0.95) { go(c, ISLE.x, ISLE.z); step(w); } console.log('lên bãi đảo, viên', r, f1(w.time), 'giây'); assert.ok(isle(b.x, b.z) >= 0.95);
}
{ // không có viên cát thì bơi hay nhảy đều không ra được đảo
  const w = make(), c = put(w, 2, -9); let far = 0; while (w.time < 20) { go(c, ISLE.x, ISLE.z); c.input.jump = true; step(w); far = Math.min(far, c.z); } console.log('bơi không: xa nhất z', f1(far)); assert.ok(isle(c.x, far) < 0.4);
}
for (const size of [1, 2]) { // biển rút cạn trước sóng lớn thì lội ra được: để vậy, vì vẫn phải lăn theo một viên mới bịt được lỗ. Chỉ ghi lại, không chặn
  const w = make(), c = put(w, 2, -9); w.clock.size = size; w.clock.phase = 'rut'; w.clock.t = 14.9; w.water.swell = 0; let far = 0; while (w.time < 25) { go(c, ISLE.x, ISLE.z); c.input.jump = true; step(w); far = Math.min(far, c.z); } console.log('biển rút cỡ', size, ': xa nhất z', f1(far));
}
const vents = (w: World) => w.holes.filter((o) => o.vent);
for (const r of [0, 0.5, 0.62, 0.8]) {   // bịt một lỗ thì lỗ kia đẩy tới con diều, viên nhỏ quá thì bị bắn ra
  const w = make(), [a, b] = vents(w), c = put(w, b.x, b.z); let top = 0, got = 0, pop = false; const s = r ? w.addBall(a.x, a.z, r, a.y + r) : null; if (s) s.asleep = s.parked = false;
  while (w.time < 24 && !got) { if (b.jet > T.m_JetMin && c.y > ISLE.kite.y - 1.2) go(c, ISLE.kite.x, ISLE.kite.z); else go(c, b.x, b.z); for (const e of step(w)) if (e.type === 'prize') got = e.power; top = Math.max(top, c.y - c.r - b.y); if (s && s.y > a.y + s.r + 0.6) pop = true; }
  console.log('viên bịt', r, '| cua lên cao', f2(top), '| lấy được diều', !!got, 'lúc', f1(w.time), '| bị bắn ra', pop); assert.equal(got === 2, r >= T.m_PlugRadius); assert.equal(pop, r > 0 && r < T.m_PlugRadius);
}
{ // nút đã chặt: chạy ngang đụng vào thì còn nguyên, đẩy liền vài giây thì rút được
  const w = make(), [a] = vents(w), b = w.addBall(a.x, a.z, 0.75, a.y + 0.75), c = put(w, a.x - 2.2, a.z); b.asleep = b.parked = false; while (w.time < 2) step(w);
  c.input.x = 1; while (w.time < 2.7) step(w); c.input.x = 0; while (w.time < 3.5) step(w); assert.ok(w.plug(a) === b, 'lỡ đụng thì nút không bật ra'); c.input.x = 1; while (w.time < 8 && w.plug(a) === b) step(w); console.log('rút nút sau', f1(w.time - 3.5), 'giây'); assert.ok(w.plug(a) !== b);
}
{ // bịt cả hai lỗ thì cả hai viên bị bật ra, không kẹt
  const w = make(), v = vents(w), bs = v.map((o) => { const b = w.addBall(o.x, o.z, 0.7, o.y + 0.7); b.asleep = b.parked = false; return b; }); put(w, -7, 10); const out = new Set<number>();
  while (w.time < 40 && !out.size) { step(w); v.forEach((o, i) => { if (Math.hypot(bs[i].x - o.x, bs[i].z - o.z) > 1) out.add(i); }); } console.log('bịt cả hai: viên bật ra lúc', f1(w.time)); assert.ok(out.size);
}
{ // viên tan hết thì đồ dính rơi ra, hai cua cưỡi chung thì viên không tan nhanh gấp đôi
  const melt = (two: boolean) => { const w = make(), b = w.addBall(-10, -20, 0.5), v = w.balls.find((o) => o.toy === 'bong')!; mount(w, b); w.attach(b, v, 0.2); if (two) (w as unknown as { mount(c: Crab, b: Body, x: number, z: number): void }).mount(w.addCrab(), b, 0, 0); while (w.time < 12 && w.crabs[0].ride) step(w); assert.ok(!w.crabs[0].ride && !v.held && !w.stuck.some((s) => s.ball === b)); return w.time; };
  const a = melt(false), b = melt(true); console.log('một cua', f1(a), 'giây, hai cua', f1(b), 'giây'); assert.ok(b > a * 0.75);
}
for (const [name, at] of [['không thả cát', 99], ['thả sớm', 0.3], ['thả muộn', 4]] as [string, number][]) {
  const w = make(), c = put(w, ISLE.kite.x, ISLE.kite.z, ISLE.kite.y - 0.4), n = w.sand; w.crabs[0].jetT = 3; let t0 = 0, top = 0; step(w); assert.ok(c.carry?.toy === 'dieu' && c.ballast && !w.snag); c.input.z = 1;
  while (w.time < 20 && !c.grounded) { t0 += STEP; if (t0 > at && c.ballast) c.input.grab = true; step(w); top = Math.max(top, c.y); }
  console.log('bay về,', name, '|', f1(w.time), 'giây, tới z', f1(c.z), 'cao nhất', f1(top)); assert.ok(c.z > SHORE, 'bay từ đảo phải về tới bãi'); assert.equal(w.sand, n); assert.ok(at > 90 || !c.ballast);
}
{ // trên bãi: buộc viên nhỏ, nhảy lên lượn, thả viên, rồi thả diều
  const w = make(), c = put(w, -2, 4), k = w.snag!; w.snag = null; c.carry = k; const b = w.addBall(-2, 3.2, 0.3); w.step(STEP); c.input.grab = true; for (let i = 0; i < 10; i++) step(w); assert.equal(c.ballast, b);
  c.input.jump = true; step(w); c.input.x = 1; const x = c.x; let up = 0; for (let i = 0; i < 40; i++) step(w); c.input.grab = true; while (w.time < 9 && !c.grounded) { step(w); up = Math.max(up, c.y); } console.log('nhảy từ bãi: bay ngang', f1(c.x - x), 'cao', f1(up)); assert.ok(!c.ballast && !b.held && c.x - x > 5);
  c.input.x = 0; for (let i = 0; i < 20; i++) step(w); w.addBall(c.x, c.z - 0.9, 0.3); step(w); c.input.grab = true; for (let i = 0; i < 5; i++) step(w); assert.ok(c.ballast); c.input.grab = true; for (let i = 0; i < 5; i++) step(w); assert.ok(!c.carry && !c.ballast && !k.held);
}
