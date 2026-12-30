// Chơi bằng đúng các nút như người thật, không đặt vị trí sẵn trừ lúc bắt đầu.
import { World, STEP } from '../src/rules/world.ts'; import { RapierPhysics } from '../src/physics/rapier.ts';
const w = new World(await RapierPhysics.create()), F = (v: number) => v.toFixed(2), c = w.crabs[0]; const log: Record<string, number> = {};
const run = (s: number, f?: () => boolean | void) => { for (let i = 0; i < s * 50; i++) { if (f && f()) return true; for (const e of w.step(STEP + 1e-9)) log[e.type] = (log[e.type] || 0) + 1; } return false; };
const go = (x: number, z: number, near = 0.15, s = 8) => { const ok = run(s, () => { const dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz); if (d < near) return true; const k = Math.min(1, d); c.input.x = dx / d * k; c.input.z = dz / d * k; }); c.input.x = c.input.z = 0; return ok; };
const put = (x: number, z: number) => { if (c.ride) { c.input.jump = true; run(.1); run(2, () => !c.ride); } c.x = x; c.z = z; c.y = w.terrain.height(x, z) + .5; c.vx = c.vy = c.vz = 0; run(.3); };
{ const z0 = c.z; run(6); c.input.z = -1; run(.6); c.input.z = 0; console.log('đứng yên 6s rồi đi:', F(z0 - c.z)); run(1); }
put(6.5, 4.6); const b = w.balls.find(q => Math.hypot(q.x - 4.4, q.z - 3.6) < .1)!, n0 = w.balls.filter(q => q.brick).length;
go(b.x + 0.3, b.z + 1.15); c.dirX = b.x - c.x; c.dirZ = b.z - c.z; c.input.grab = true; run(.2); console.log('nhặt viên trong sân:', c.carry === b, 'r', F(b.r), 'ướt', F(b.wet));
go(4.2, .5, .3); go(6.5, -1.6, .1); go(6.5, -1.75, .06); run(.3); c.input.grab = true; run(.6); console.log('đặt vào tường: gạch', n0, '->', w.balls.filter(q => q.brick).length, 'tại', F(b.x), F(b.z), b.brick);
console.log('ra khỏi sân qua gờ:', (go(4.2, .5, .3), go(4.2, 8, .3, 5)), F(c.x), F(c.z)); run(.3);
put(-3, 4); c.dirX = 0; c.dirZ = -1; c.input.dig = true; run(1.1); c.input.dig = false; const h = w.holes.at(-1)!; go(h.x, h.z, .2, 2); run(1); console.log('trong hang lẻ: sâu', F(h.y - (c.y - c.r))); const out = go(h.x + 2.5, h.z, .3, 4); console.log('đi ra được:', out);
const lone = w.addBall(-12, -5, .5); lone.wet = 1; run(.8); const br = lone.brick; put(-12, -3.6); c.input.z = -1; run(1); c.input.z = 0; console.log('viên ướt lẻ: thành gạch', br, 'đẩy đi được', F(-5 - lone.z));
const k = w.balls.filter(q => q.brick && q.z < -2 && q.x > 3); const t = k[0]; put(t.x, t.z + 1.2); c.input.z = -1; let when = 0, T0 = w.time; run(2.5, () => { if (!t.brick && !when) when = w.time - T0; }); c.input.z = 0; console.log('rút gạch khỏi tường sau', F(when), 's', k.length, F(t.x), F(t.z), t.brick, F(c.z), !!c.pushing, F(t.pull));
// đổi hướng, chạy lung tung 60 giây qua một nhịp sóng, xem có kẹt hay văng khỏi bãi không
let a = 0, bad = 0, last = [c.x, c.z], stuck = 0; const seen = new Set<string>(); w.skipPhase(); w.clock.t = 24;
run(60, () => { if (Math.random() < .02) a = Math.random() * 6.28; if (Math.random() < .01) c.input.jump = true; if (Math.random() < .006) c.input.grab = true; c.input.dig = Math.random() < .3 && Math.floor(w.time) % 9 === 0; c.input.x = Math.cos(a); c.input.z = Math.sin(a); seen.add(c.state); if (!Number.isFinite(c.x + c.y + c.z) || c.y < -4 || c.y > 14) bad++; if (Math.hypot(c.x - last[0], c.z - last[1]) < .002) stuck++; last = [c.x, c.z]; for (const q of w.balls) if (!Number.isFinite(q.x + q.y) || (!q.hidden && q.y - w.terrain.height(q.x, q.z) < -.3)) bad++; });
console.log('chạy bừa 60s: lỗi vị trí', bad, 'đứng im', F(stuck / 50), 's, trạng thái', [...seen].join(','), 'hang', w.holes.length, 'viên cát', w.sand, JSON.stringify(log));
