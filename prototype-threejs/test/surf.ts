// Cưỡi viên cát lướt sóng. Vật lý giả như test/jet.ts. Chạy: node --experimental-strip-types test/surf.ts
import assert from 'node:assert/strict';
import { RapierPhysics } from '../src/physics/rapier.ts'; import { World, STEP } from '../src/rules/world.ts'; import { BAY } from '../src/rules/terrain.ts'; import { T } from '../src/tuning.ts';
import type { Terrain } from '../src/rules/terrain.ts'; import type { Body, Crab, PhysicsPort } from '../src/rules/body.ts';
class Flat implements PhysicsPort {
  private t!: Terrain; add() {} clear() {} enable() {} terrainChanged(t: Terrain) { this.t = t; }
  step(bs: Body[], h: number) { for (const b of bs) { if (b.asleep || b.parked) continue; b.vy -= T.m_Gravity * h; b.x += b.vx * h; b.y += b.vy * h; b.z += b.vz * h; const g = this.t.height(b.x, b.z) + b.r; if (b.y < g) { b.y = g; if (b.vy < 0) b.vy = 0; } } }
  footing() { return { ny: 1, on: null }; }
}
const world = (x: number, z: number, r: number, ph = 0) => {
  const w = new World(new Flat()); w.marks.soak = () => {}; w.clock.step = () => false; w.water.t = ph; w.water.swell = 1;
  const c = w.crabs[0], b = w.addBall(x, z, r); (w as unknown as { mount(c: Crab, b: Body, x: number, z: number): void }).mount(c, b, 0, 0); return { w, c, b };
};
// Đợi ở ngoài xa, sóng tới sau lưng thì đạp chéo theo nó cho tới khi vào bờ hoặc ngã. face: số giây ở mặt trước của sóng.
const ride = (r: number, ph: number, duck = false) => {
  const { w, c, b } = world(-13, -20.5, r, ph), n = w.sand, F = { x: 0, z: 0 }; let on = false, face = 0, blast = 0, under = 0, n0 = 0;
  if (duck) { const v = w.balls.find((o) => o.toy === 'vit')!; w.stuck = []; v.held = false; w.attach(b, v, 0.2); }
  for (let i = 0; i < 18 * 50 && c.ride && b.z < -7; i++) {
    if (!on) { c.input.z = Math.max(-1, Math.min(1, -20.5 - b.z)); on = w.time > 2 && b.sub > 0.1 && b.crestT === 0 && w.water.top(b.x, b.z - 1.5) > 0.45; }
    else { w.water.slope(b.x, b.z, F); c.input.x = 0.8; c.input.z = F.z < -0.1 ? 0.15 : 0.5; if (F.z < -0.12 && b.sub > 0.1) face += STEP; if (n0++ < 100) under += b.sub / 100; }
    for (const e of w.step(STEP + 1e-9)) if (e.type === 'blast') blast++;
  }
  assert.equal(w.sand, n); assert.equal(blast, 0, 'sóng đẩy thì đồ dính không nổ'); return { face, under, fell: !c.ride };
};
const f1 = (v: number) => v.toFixed(1), hold = T.m_SurfHold, melt = T.m_Melt;
for (const r of [0.8, 1.2]) { const q = ride(r, 0); console.log('viên tan dần', r, '| trên sóng', f1(q.face), 'giây'); assert.ok(!q.fell && q.face > 2, 'viên vừa đủ sức đợi sóng rồi lướt vào bờ'); }
T.m_Melt = 0;   // từ đây chỉ kiểm phần lướt, viên không tan
for (const r of [0.5, 0.8, 1.2]) {
  const o = [0, 2.3, 4.6].map((ph) => ride(r, ph)); console.log('viên', r, '| trên sóng', o.map((q) => f1(q.face)).join(' '), 'giây | ngã', o.filter((q) => q.fell).length, '| ngập', o.map((q) => q.under.toFixed(2)).join(' '));
  for (const q of o) assert.ok(q.under < 0.65, 'sóng bắt được thì viên vẫn nổi, không bị nước nuốt mất: ' + f1(q.under)), assert.ok(!q.fell && q.face > (r > 0.6 ? 3 : 2), 'lướt chéo phải đứng vững và ở lại trên sóng, viên nhỏ thì ngắn hơn');
}
ride(0.8, 0, true);
T.m_SurfHold = 0; { const s = ride(1.2, 0).face; console.log('không giữ: viên 1.2', f1(s), 'giây'); assert.ok(s < 2, 'phần giữ của sóng phải có tác dụng'); } T.m_SurfHold = hold;
for (const r of [0.5, 0.8, 1.2]) { // đạp ngược ra khơi thì ra được, dù sóng vẫn tới
  const { w, c, b } = world(-6, -9.5, r); while (w.time < 25 && b.z > -19 && c.ride) { c.input.z = -1; w.step(STEP + 1e-9); } console.log('ra khơi, viên', r, f1(w.time), 'giây, tới z', f1(b.z), c.ride ? '' : 'ngã'); assert.ok(b.z <= -19 || !c.ride);
}
for (const H of [T.m_SurfHeight, 2]) { // một phút êm với Rapier thật, vì cần ma sát: tường, cát và chiếc dép vẫn yên
  const h = T.m_SurfHeight; T.m_SurfHeight = H; const w = new World(await RapierPhysics.create()), n = w.sand, wall = w.balls.filter((b) => b.brick); w.marks.soak = () => {}; w.clock.step = () => false; let wet = -99;
  for (let i = 0; i < 60 * 50; i++) { w.step(STEP + 1e-9); if (i % 10 === 0) for (let x = -18; x <= 18; x += 2) for (let z = -10; z < 12; z += 0.5) if (w.water.depthAt(x, z) > 0.05 && z > wet && Math.hypot(x - BAY.x, z - BAY.z) > 3) wet = z; }
  console.log('sóng cao', H, ': nước tới z', wet, '| dép ở', f1(w.raft!.x), f1(w.raft!.z)); assert.equal(w.sand, n); assert.equal(wall.length, 3); for (const b of wall) assert.ok(b.brick, 'gạch còn trong tường');
  for (const b of [...w.balls, ...w.crabs, w.raft!]) assert.ok(Number.isFinite(b.x + b.y + b.z)); assert.ok(w.raft!.z < BAY.z - 4.7, 'dép không trôi qua tường'); T.m_SurfHeight = h;
}
T.m_Melt = melt;
{ // đạp vào sóng thì được hất lên, bấm nhảy ở đầu sóng thì cao hơn hẳn mà vẫn ngồi trên viên. Để sóng đẩy vào bờ thì không bị hất. Cú bay nào đáp xuống cũng có tiếng nước
  const top = (z: number, press: boolean) => { const { w, c, b } = world(-10, z < 0 ? -13 : -24, 0.9), F = { x: 0, z: 0 }; let hop = 0, y = -9, face = 0, splash = 0; while (w.time < 12 && c.ride && hop < 2 && b.z < -9.5) { c.input.z = z < 0 || w.water.top(b.x, b.z - 1.5) > 0.45 ? z : 0; if (press && b.crestT > 0) c.input.jump = true; w.water.slope(b.x, b.z, F); if (F.z < -0.2 && b.sub > 0.05) face += STEP; for (const e of w.step(STEP + 1e-9)) if (e.type === 'hop') hop++; else if (e.type === 'splash') splash++; if (hop) y = Math.max(y, b.y); } assert.ok(c.ride); return { y: hop ? y : 0, face, splash }; };
  const a = top(-1, false), b = top(-1, true), s = top(1, false); console.log('sóng hất lên', f1(a.y), '| bấm nhảy', f1(b.y), '| theo sóng vào bờ', f1(s.y), 'ở mặt sóng', f1(s.face), 'giây'); assert.ok(a.y > 1.5 && b.y > a.y * 1.3 && a.splash && b.splash && s.y === 0 && s.face > 1);
}
for (const [x, z] of [[-10, -9.5], [5, -22]]) for (const t of [0.1, -0.25]) { // vừa qua sóng đã lên bờ hay lên đảo thì phím nhảy vẫn phải ăn
  const { w, c, b } = world(x, z, 0.8); b.crestT = t; c.input.z = z < -20 ? -1 : 1; while (w.time < 3 && (z < -20 ? b.z > -24 : b.z < -6.5)) w.step(STEP + 1e-9); c.input.jump = true; for (let i = 0; i < 8; i++) w.step(STEP + 1e-9); assert.ok(!c.ride, 'lên bờ rồi thì nhảy khỏi viên được');
}
{ // gợi ý dựa vào nextSwell, nên giờ đoán phải khớp với lúc đỉnh sóng tới thật
  const { w } = world(-6, -9.5, 0.8); while (w.time < 10) w.step(STEP + 1e-9);
  for (const [x, z] of [[-13, -20], [-4, -17]]) {
    const at = w.time + w.water.nextSwell(x, z); let top = -9, real = 0; while (w.time < at + 1.5) { w.step(STEP + 1e-9); if (w.time > at - 1.5 && w.water.top(x, z) > top) { top = w.water.top(x, z); real = w.time; } }
    console.log('đoán sóng tới', x, z, 'lệch', f1(real - at), 'giây'); assert.ok(Math.abs(real - at) < 0.6 && top > 0.5);
  }
}
{ // chỉnh sóng về 0 thì không báo sóng tới; gần bờ thì viên ướt vẫn nằm đáy dù có cua cưỡi
  const { w, b } = world(-6, -6, 0.5), h = T.m_SurfHeight; T.m_SurfHeight = 0; assert.equal(w.water.nextSwell(0, -20), Infinity); T.m_SurfHeight = h;
  w.water.depth.fill(3); b.wet = 1; b.vy = 0; (w as unknown as { float(b: Body, h: number): void }).float(b, STEP); assert.ok(b.sub === 1 && b.vy < T.m_Gravity * STEP, 'viên ướt gần bờ không nổi'); }
{ // sóng lớn sắp tới thì sóng lướt lặng đi
  const w = new World(new Flat()); w.marks.soak = () => {}; for (let i = 0; i < 200; i++) w.step(STEP + 1e-9); assert.ok(w.water.swell > 0.9);
  w.skipPhase(); for (let i = 0; i < 250; i++) w.step(STEP + 1e-9); assert.ok(w.water.swell < 0.05);
}
for (const [name, z] of [['giữ W', -1], ['không bấm gì', 0], ['phanh', 1]] as [string, number][]) { // từ viên đầu tiên trên cồn, người mới phải cưỡi được tới biển
  const w = new World(await RapierPhysics.create()), c = w.crabs[0], b = w.balls[0]; w.marks.soak = () => {};
  c.x = b.x; c.z = b.z; c.y = b.y + b.r + 0.5; (w as unknown as { mount(c: Crab, b: Body, x: number, z: number): void }).mount(c, b, 0, 0);
  let blast = 0;
  while (w.time < 12 && c.ride && b.z > -13) { c.input.z = z === 1 ? (Math.hypot(b.vx, b.vz) > 4 ? 1 : -1) : z; for (const e of w.step(STEP + 1e-9)) if (e.type === 'blast') blast++; } console.log('xuống cồn,', name, f1(w.time), 'giây, tới z', f1(b.z)); assert.ok(c.ride, 'cưỡi xuống cồn không được ngã giữa chừng'); assert.ok(b.z <= (z ? -13 : -8)); assert.equal(blast, 0, 'viên có cua cưỡi xuống nước không nổ');
}
// viên dính vịt lao nhanh dưới nước: không ai cưỡi thì nổ, cua vừa nhảy ra thì chưa
for (const ridden of [false, true]) {
  const { w, c, b } = world(-4, -16, 0.8), v = w.balls.find((o) => o.toy === 'vit')!; let blast = 0; if (!ridden) { c.ride = null; c.x = -10; c.z = 12; }
  for (let i = 0; i < 25; i++) w.step(STEP + 1e-9); w.stuck = []; v.held = false; w.attach(b, v, 0.2); b.stickT = ridden ? b.stickT : 0; b.vx = 9; c.input.jump = ridden;
  for (let i = 0; i < 5; i++) for (const e of w.step(STEP + 1e-9)) if (e.type === 'blast') blast++; assert.equal(blast, ridden ? 0 : 1); assert.ok(!c.ride);
}
