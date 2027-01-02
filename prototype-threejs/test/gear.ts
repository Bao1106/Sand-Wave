// Món dính làm viên cát đổi tính. Chạy: node --experimental-strip-types test/gear.ts
import assert from 'node:assert/strict';
import { World, STEP } from '../src/rules/world.ts'; import { RapierPhysics } from '../src/physics/rapier.ts'; import type { Body, Crab } from '../src/rules/body.ts';
const phys = await RapierPhysics.create(), f1 = (v: number) => v.toFixed(1);
type Inner = { mount(c: Crab, b: Body, x: number, z: number): void };
const mk = (x: number, z: number, r: number, toy: string, ride = true) => {
  const w = new World(phys), c = w.crabs[0], b = w.addBall(x, z, r); w.marks.soak = () => {}; w.clock.step = () => false; w.water.swell = 1; b.parked = b.asleep = false;
  if (ride) (w as unknown as Inner).mount(c, b, 0, 0); else { c.x = 14; c.z = 12; c.y = w.terrain.height(14, 12) + 0.43; }
  if (toy) { const it = toy === 'dep' ? w.raft! : w.balls.find((o) => o.toy === toy)!; w.stuck = w.stuck.filter((s) => s.it !== it); w.attach(b, it, 0.2); } return { w, c, b };
};
const run = (w: World, s: number, f?: () => void) => { const log: string[] = []; for (let i = 0; i < s * 50; i++) { f?.(); for (const e of w.step(STEP + 1e-9)) log.push(e.type); } return log; };

const sea = Object.fromEntries(['', 'vit', 'bong', 'dep'].map((toy) => { // ra khơi: mỗi món phải khác hẳn viên trơn
  const { w, c, b } = mk(-10, -12, 0.95, toy); let top = 0, boing = 0, fast = 0; while (w.time < 8 && c.ride && b.z > -37) { c.input.z = -1; for (const e of w.step(STEP + 1e-9)) if (e.type === 'boing') boing++; top = Math.max(top, b.y); fast = Math.max(fast, Math.hypot(b.vx, b.vz)); }
  console.log((toy || 'trơn').padEnd(5), 'cao', f1(top), 'nhanh', f1(fast), 'nảy', boing, 'còn cỡ', b.r.toFixed(2)); assert.ok(c.ride, toy + ': không ngã khi ra khơi'); return [toy, { top, boing, fast, r: b.r }];
}));
assert.ok(sea[''].r < 0.9 && sea.vit.r >= 0.95, 'vịt thì không tan'); assert.ok(sea.vit.top < sea[''].top, 'vịt thì sóng hất thấp hơn'); assert.ok(sea.bong.boing > 1 && !sea[''].boing, 'bóng thì nảy trên nước'); assert.ok(sea.dep.fast > sea[''].fast * 1.3, 'dép thì nhanh hơn hẳn');

{ // trên cát khô, lấy đà rồi đạp ngược: dính dép thì lâu dừng hơn hẳn
  const brake = (toy: string) => { const { w, c, b } = mk(-10, 18, 0.95, toy); b.vx = c.lvx = 5; c.input.x = 1; run(w, 1.2); c.input.x = -1; let t = 0; while (t < 2.5 && b.vx > 0.5 && c.ride) { w.step(STEP + 1e-9); t += STEP; } assert.ok(c.ride, 'phanh không được ngã'); return t; };
  const a = brake(''), d = brake('dep'); console.log('phanh: trơn', f1(a), 'giây, dép', f1(d), 'giây'); assert.ok(d > a * 1.5);
}
{ // rơi mạnh: dính vịt thì nổ, dính bóng thì nảy lên mà không nổ
  for (const toy of ['vit', 'bong']) { const { w, b } = mk(-2, 4, 0.95, toy, false); b.stickT = 0; b.y += 4; b.vx = 7; b.vy = -5; let up = 0; const log = run(w, 1.2, () => { up = Math.max(up, b.vy); }); assert.equal(log.includes('blast'), toy === 'vit'); if (toy === 'bong') assert.ok(up > 3 && b.bouncy, 'bóng phải nảy lên'); else assert.ok(!b.duck, 'nổ rồi thì hết tính nổi'); }
}
{ // đứng cạnh viên to bấm E thì gỡ từng món, món sau cùng trước. Viên trơn thì vẫn gồng như cũ
  const { w, c, b } = mk(-2, 12, 0.95, 'vit', false), n = w.sand, ball = w.balls.find((o) => o.toy === 'bong')!; w.attach(b, ball, 0.2); assert.ok(b.duck && b.bouncy); run(w, 1);
  const press = () => { c.x = b.x - b.r - 0.6; c.z = b.z; c.y = w.terrain.height(c.x, c.z) + 0.43; c.dirX = 1; c.dirZ = 0; c.vx = c.vz = 0; c.state = 'di'; c.heaveT = c.snapT = 0; c.input.grab = true; return run(w, 0.04); };
  ball.stickT = 9; assert.ok(press().includes('loose')); assert.ok(b.duck && !b.bouncy && !ball.held); for (const o of w.balls) if (o.toy && !o.held) { o.x = 18; o.z = 20; }
  assert.ok(press().includes('loose')); assert.ok(!b.duck && !w.stuck.length); for (const o of w.balls) if (o.toy && !o.held) { o.x = 18; o.z = 20; } assert.ok(press().includes('heavy')); assert.equal(w.sand, n);
}
for (const toy of ['vit', 'bong', 'dep']) { // cưỡi từ cồn cát xuống biển, đâm viên khác dọc đường cũng không mất món đang dính. Lao nhanh quá thì lâu lâu mới té
  let up = 0; for (const x of [-8, -6.1, -4]) for (const z of [9.7, 12]) { const { w, c, b } = mk(x, z, 0.95, toy); w.balls[0].x = 16; w.balls[0].z = 20; while (w.time < 9 && c.ride && b.z > -13) { c.input.z = -1; w.step(STEP + 1e-9); } assert.ok(w.stuck.some((s) => s.ball === b), toy + ' phải còn dính'); if (c.ride) up++; }
  console.log('xuống cồn còn ngồi trên viên', toy, up, '/ 6'); assert.ok(up >= 5);
}
console.log('món dính đổi tính: đạt hết');
