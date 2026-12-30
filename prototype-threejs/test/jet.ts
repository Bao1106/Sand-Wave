// Vòi phun, chiếc ô và cú nổ khi rơi. Vật lý giả, chỉ rơi và chạm mặt cát, nên chạy được không cần Rapier.
// Chạy: node --experimental-strip-types test/jet.ts [bay|no|lau]. Không ghi gì thì chỉ chạy hai ca quyết định và kiểm bằng assert.
import assert from 'node:assert/strict';
import { World, STEP } from '../src/rules/world.ts'; import { BAY } from '../src/rules/terrain.ts'; import { T } from '../src/tuning.ts';
import type { Terrain } from '../src/rules/terrain.ts'; import type { Body, PhysicsPort } from '../src/rules/body.ts';
class Flat implements PhysicsPort {
  private t!: Terrain; add() {} clear() {} enable() {} terrainChanged(t: Terrain) { this.t = t; }
  step(bs: Body[], h: number) { for (const b of bs) { if (b.asleep || b.parked) continue; b.vy -= T.m_Gravity * h; b.x += b.vx * h; b.y += b.vy * h; b.z += b.vz * h; const g = this.t.height(b.x, b.z) + b.r; if (b.y < g) { b.y = g; if (b.vy < 0) b.vy = 0; b.vx *= 0.97; b.vz *= 0.97; } } }
  footing(b: Body) { return { ny: b.y - b.r - this.t.height(b.x, b.z) < 0.1 ? 1 : 0, on: null }; }
}
const F = (v: number) => +v.toFixed(2);
// xs: viên tầng dưới, up: viên tầng trên, đều tính từ giữa cửa vịnh
const make = (xs: number[], up: number[] = []) => {
  const w = new World(new Flat()), by = new Map<number, Body>(); w.marks.soak = () => {};   // quét cát ướt chiếm nhiều thời gian mà không đụng tới vòi
  for (const b of w.balls) if (b.brick) { b.x = b.px = -14; b.z = b.pz = 9; w.unpark(b); }
  for (const dx of xs) { const b = w.addBall(BAY.x + dx, -2.9, 0.5); b.wet = 1; b.brick = true; by.set(dx, b); }
  for (const dx of up) { const b = w.addBall(BAY.x + dx, -2.9, 0.5); b.wet = 1; b.y += 0.866; b.brick = true; b.supA = by.get(dx - 0.5)!; b.supB = by.get(dx + 0.5)!; }
  return w;
};
const WALLS: [string, number[], number[]][] = [['không tường', [], []], ['3/5', [-2, -1, 2], []], ['một tầng', [-2, -1, 0, 1, 2], []], ['hai tầng', [-2, -1, 0, 1, 2], [-1.5, -0.5, 0.5, 1.5]]];
const surge = (w: World, size: number) => { w.skipPhase(); w.clock.size = size; w.clock.t = T.m_DrawSeconds - 1; };
const only = process.argv[2];
if (!only || only === 'bay') for (const size of only ? [0, 1, 2] : [1]) for (const [name, xs, up] of only ? WALLS : WALLS.slice(1, 3)) {
  const w = make(xs, up), c = w.crabs[0], e = w.holes[1]; c.x = e.x; c.z = e.z; c.y = e.y + 0.2; surge(w, size); const n = w.sand; let top = 0, air = 0, on = 0, got = false, went = false;
  for (let i = 0; i < 42 * 50 && w.clock.phase !== 'du'; i++) {
    c.input.rest = top < 0.5 && e.jet <= T.m_JetMin; if (c.input.rest) { c.x = e.x; c.z = e.z; }   // ngồi trong miệng hang mà đợi. Vật lý giả không có ma sát nên phải giữ chỗ
    if (!went && w.prize && c.y > w.prize.y - 1 && c.vy < 0.6) went = true;
    if (went && w.prize) { const dx = w.pole.x - c.x, dz = w.pole.z - c.z, d = Math.hypot(dx, dz) || 1; c.input.x = dx / d; c.input.z = dz / d; } else c.input.x = c.input.z = 0;
    for (const ev of w.step(STEP + 1e-9)) if (ev.type === 'prize') got = true;
    top = Math.max(top, c.y - c.r - e.y); if (e.jet > T.m_JetMin) on += STEP; if (c.y - c.r > w.terrain.height(c.x, c.z) + 0.5) air += STEP; assert.ok(Number.isFinite(c.y + c.x));
  }
  assert.equal(w.sand, n); console.log('sóng', size, name, '| vòi', F(on), 'giây | cua cao nhất', F(top), '| ở trên không', F(air), 'giây | lấy được ô', got);
  if (size === 1) assert.equal(got, xs.length === 5, 'sóng vừa: bịt đủ cửa vịnh mới với tới ô');
}
if (!only) {   // nhảy cao mà không nhờ vòi thì không lấy được ô
  const w = make([]), c = w.crabs[0]; const pass = (jetT: number) => { c.jetT = jetT; c.x = w.pole.x; c.z = w.pole.z; c.y = w.pole.y - 0.3; c.vy = 0; w.step(STEP + 1e-9); return !w.prize; };
  assert.equal(pass(0), false); assert.equal(pass(1), true);
}
if (!only) {   // hai hang chỉ chuyển nước cho nhau, và lấp một hang thì hang kia tắt vòi
  const w = make([]), [a, b] = w.holes; w.water.depth.fill(0); w.water.pour(a.x, a.z, 0.5); const v = w.water.volume(-26); w.water.pour(b.x, b.z, w.water.drain(a.x, a.z, 0.2)); assert.ok(Math.abs(w.water.volume(-26) - v) < 1e-4); assert.ok(w.water.depthAt(b.x, b.z) > 0);
  b.jet = 1; for (const [x, z] of [[-14, 3], [-14, 8], [-14, 13], [-3, 13], [3, 13], [9, 13], [-6, 3]]) w.addHole(x, z); assert.ok(!w.holes.includes(a)); assert.equal(b.pair === a, false); assert.equal(b.jet, 0);
}
if (!only) {   // sóng qua rồi thì hang cạn, viên khô lại chui được
  const w = make([]), [a, b] = w.holes; for (const o of [a, b]) w.water.pour(o.x, o.z, 0.3); for (let i = 0; i < 250; i++) w.step(STEP + 1e-9); const s = w.addBall(b.x, b.z, 0.3, b.y + 0.5); s.asleep = s.parked = false; let gulp = false;
  for (let i = 0; i < 100; i++) for (const e of w.step(STEP + 1e-9)) if (e.type === 'gulp') gulp = true; assert.ok(gulp, 'viên khô chui qua hang sau khi nước rút');
}
if (!only) {   // cầm ô thì rơi đúng tốc độ đã chỉnh
  const w = make([]), c = w.crabs[0]; c.carry = w.prize; w.prize = null; c.x = -2; c.z = 4; c.y = 9; for (let i = 0; i < 100; i++) w.step(STEP + 1e-9);
  assert.ok(Math.abs(c.vy + T.m_GlideFall) < 0.35, `lượn với tốc độ ${F(c.vy)}`); assert.ok(!c.grounded);
}
if (!only || only === 'no') for (const r of only ? [0.7, 0.9, 1.2] : [0.9]) {
  const w = make([-2, -1, 0, 1, 2], [-1.5, -0.5, 0.5, 1.5]), e = w.holes[1], b = w.addBall(e.x, e.z, r), v = w.balls.find((o) => o.toy === 'vit')!; w.stuck = []; v.held = false; w.attach(b, v, 0.2); b.asleep = false; b.parked = true;
  const c = w.crabs[0]; c.x = -10; c.z = 12; surge(w, 1); let top = 0, blast = 0; for (let i = 0; i < 40 * 50; i++) { for (const ev of w.step(STEP + 1e-9)) if (ev.type === 'blast') blast++; top = Math.max(top, b.y - b.r - e.y); }
  if (!only) assert.ok(blast > 0, 'viên dính đồ được vòi hất lên thì rơi xuống phải nổ');
  console.log('viên dính vịt, bán kính', r, '| cao nhất', F(top), '| nổ', blast);
}
if (only === 'lau') { const w = new World(new Flat()), n = w.sand, sizes: number[] = []; const t0 = performance.now(); let first = 0; for (let i = 0; i < 480 * 50; i++) for (const ev of w.step(STEP + 1e-9)) { if (ev.type === 'phase-song') { sizes.push(ev.power); first ||= w.time; } } assert.equal(w.sand, n); console.log('8 phút: sóng', sizes.join(' '), '| sóng đầu ở giây', F(first), '| ms mỗi bước', F((performance.now() - t0) / 24000), '| ô còn trên cọc', !!w.prize); }
