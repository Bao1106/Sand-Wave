// Luật chơi. Không dùng three.js, không dùng Rapier: chỉ đọc và sửa Body, rồi nhờ PhysicsPort chạy một bước.
import { T } from '../tuning.ts';
import { Terrain, Marks, BAY, ISLE, SHORE, isle, X0, X1, Z0, Z1 } from './terrain.ts';
import { Water, WaveClock, WG } from './water.ts';
import { Body, Crab, CRAB_M, CRAB_R } from './body.ts';
import type { Baby, GameEvent, Hole, PhysicsPort, Quat, Stuck } from './body.ts';
import type { Vec } from './terrain.ts';

export const STEP = 0.02;   // 50 bước mỗi giây, bằng mặc định của Unity
const F = { x: 0, z: 0 }, N = { x: 0, y: 1, z: 0 };
const c0 = (b: Body) => b as Crab;
const AROUND = [[0, 0], [0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]];
const turn = (q: Quat, v: Vec): Vec => { const x = 2 * (q.y * v.z - q.z * v.y), y = 2 * (q.z * v.x - q.x * v.z), z = 2 * (q.x * v.y - q.y * v.x); return { x: v.x + q.w * x + q.y * z - q.z * y, y: v.y + q.w * y + q.z * x - q.x * z, z: v.z + q.w * z + q.x * y - q.y * x }; };
const clamp = (v: number, a: number, b: number) => v < a ? a : v > b ? b : v;

export function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export class World {
  terrain = new Terrain(); marks = new Marks(this.terrain); water = new Water(this.terrain);
  balls: Body[] = []; crabs: Crab[] = []; babies: Baby[] = []; events: GameEvent[] = []; holes: Hole[] = []; raft: Body | null = null; stuck: Stuck[] = []; clock: WaveClock; sandBefore = 0; sandAfter = 0; private bedDirty = true;
  prize: Body | null = null; pole = { x: BAY.x - 0.9, y: 4.7, z: BAY.z + 1.1 };   // chiếc ô mắc trên cọc, chưa ai lấy
  snag: Body | null = null; tail: Body | null = null;   // con diều còn mắc trên đảo, và viên cát nhỏ buộc ở dây
  time = 0; alpha = 1; private acc = 0; private rand = rng(7); private phys: PhysicsPort; private live: Body[] = [];
  constructor(phys: PhysicsPort) { this.phys = phys; this.clock = new WaveClock(this.rand); this.reset(); }

  reset(empty = false) {
    const two = this.crabs.length > 1;
    this.phys.clear(); this.balls = []; this.crabs = []; this.travel = []; this.babies = []; this.holes = []; this.stuck = []; this.raft = null; this.prize = null; this.clock = new WaveClock(this.rand); this.bedDirty = true; this.acc = this.press = 0; this.snag = this.tail = null;
    this.terrain = new Terrain(); this.marks = new Marks(this.terrain); this.water = new Water(this.terrain); this.phys.terrainChanged(this.terrain);
    this.addCrab(); if (two) this.addCrab();
    if (empty) return;
    // Viên đầu tiên nằm sát mép dốc, ngay trước mặt cua: chạm nhẹ là nó lăn đi.
    // Vịt dính sẵn trên đó: người mới thấy ngay cát dính được đồ, đẩy xuống dốc là thấy nổ.
    const first = this.addBall(-6.1, 9.7, 0.65); first.qy = 0; first.qw = 1; this.attach(first, this.addToy('vit', first.x + 0.25, first.z + 0.45, 0.36), 0.2, 1);
    for (const [x, z, r] of [[-11, 9.8, 0.5], [-10.4, 14.4, 0.95], [-11.5, 3.5, 0.55], [0.4, 1.2, 0.32], [1.4, 7.4, 0.28],
      [12, 11, 0.7], [13.5, 0.5, 0.45], [-13.5, -1, 0.5], [-12, -4.5, 0.35], [4.4, 3.6, 0.5], [8.2, 1.4, 0.42]]) this.addBall(x, z, r);
    // Cửa vịnh có sẵn ba viên và thiếu đúng hai: ai thấy sóng cũng tự hiểu phải làm gì.
    for (const dx of [-2, -1, 2]) { const b = this.addBall(BAY.x + dx, BAY.z - 4.7, 0.5); b.wet = 1; b.brick = true; }
    // Một cặp hang có sẵn, một trước tường một trong sân: sóng đầu tiên là thấy vòi phun.
    this.addHole(BAY.x, BAY.z - 6.2); this.addHole(BAY.x, BAY.z + 0.5);
    for (const [x, z] of ISLE.vents) this.holes.push({ x: ISLE.x + x, z: ISLE.z + z, y: this.terrain.height(ISLE.x + x, ISLE.z + z), pair: null, age: 0, jet: 0, vent: true }); this.dent();
    const o = this.prize = this.addToy('o', this.pole.x, this.pole.z, 0.34); o.held = true; o.y = o.py = this.pole.y; this.phys.enable(o, false);
    const k = this.snag = this.addToy('dieu', ISLE.kite.x, ISLE.kite.z, 0.34), s = this.tail = this.addBall(ISLE.kite.x, ISLE.kite.z, 0.3, ISLE.kite.y - 1.5); k.y = k.py = ISLE.kite.y;
    for (const b of [k, s]) { b.held = true; this.phys.enable(b, false); }
    this.addToy('bong', 3.2, 9.4, 0.55); this.addRaft(-5.4, -7.2);
    for (const [x, z, size] of [[-4.2, 7.4, 0.42], [-3.3, 6.6, 0.36], [-3.6, 8.6, 0.33]])
      this.babies.push({ x, z, y: this.terrain.height(x, z), hx: x, hz: z, size, vx: 0, vy: 0, vz: 0, hop: 0, look: 0, cheer: 0, seed: this.rand(), on: false, stickT: 0 });
  }
  addCrab(x = -7.4 - this.crabs.length * 1.4, z = 10.6) {
    const c = new Crab(x, this.terrain.height(x, z) + CRAB_R, z); this.crabs.push(c); this.phys.add(c); return c;
  }
  removeCrab() { const c = this.crabs.pop(); if (c) { this.stuck = this.stuck.filter((s) => s.it !== c); if (c.carry) this.drop(c, 0); this.phys.enable(c, false); } }
  addBall(x: number, z: number, r: number, y?: number) {
    const b = new Body('ball', x, y ?? this.terrain.height(x, z) + r, z, r), a = this.rand() * 6.28;
    b.qy = Math.sin(a / 2); b.qw = Math.cos(a / 2); b.wet = this.marks.wet(x, z) > 0.6 ? 1 : 0; b.asleep = b.parked = y === undefined;
    this.balls.push(b); this.phys.add(b); return b;
  }
  addToy(toy: 'bong' | 'vit' | 'o' | 'dieu', x: number, z: number, r: number) { const b = new Body('ball', x, this.terrain.height(x, z) + r, z, r, toy); this.balls.push(b); this.phys.add(b); return b; }
  addRaft(x: number, z: number) { const b = this.raft = new Body('raft', x, this.terrain.height(x, z) + 0.4, z, 0.2, 'dep'); b.qy = Math.sin(0.4); b.qw = Math.cos(0.4); this.phys.add(b); return b; }
  get sand() { let n = 0; for (const b of this.balls) if (!b.toy) n++; return n; }
  emit(type: string, b: { x: number; y: number; z: number; r?: number; id?: number }, power = 1) { this.events.push({ type, x: b.x, y: b.y, z: b.z, r: b.r ?? 0.4, power, id: b.id ?? 0 }); }

  // dt là giây thật. Trả về các chuyện vừa xảy ra để âm thanh, bụi cát và cua con dùng.
  step(dt: number): GameEvent[] {
    this.events = []; this.acc += Math.min(dt, 0.08);
    while (this.acc >= STEP) { this.fixed(STEP); this.acc -= STEP; this.time += STEP; }
    this.alpha = this.acc / STEP; return this.events;
  }

  private fixed(h: number) {
    const live = this.live; live.length = 0;
    for (const b of this.balls) { b.px = b.x; b.py = b.y; b.pz = b.z; if (!b.held) live.push(b); }
    if (this.raft) { const b = this.raft; b.px = b.x; b.py = b.y; b.pz = b.z; if (!b.held) live.push(b); }
    for (const c of this.crabs) { c.px = c.x; c.py = c.y; c.pz = c.z; if (!c.ride && (c.state === 'di' || c.state === 'nga')) live.push(c); }
    for (const c of this.crabs) this.control(c, h);
    for (const c of this.crabs) this.meet(c, h);
    this.touch(h); this.stick(h);
    for (const b of live) if (b.kind === 'raft') this.floatRaft(b, h); else if (!b.asleep) this.float(b, h);
    const n = live.length, pre = this.pre; for (let i = 0; i < n; i++) { const b = live[i]; pre[i * 3] = b.vx; pre[i * 3 + 1] = b.vy; pre[i * 3 + 2] = b.vz; }
    this.phys.step(live, h);
    for (let i = 0; i < n; i++) {
      const b = live[i]; if (b.kind !== 'ball' || b.asleep) continue;
      const hit = Math.hypot(b.vx - pre[i * 3], b.vy - pre[i * 3 + 1] + T.m_Gravity * h, b.vz - pre[i * 3 + 2]);
      if (hit > 2 && b.toy === 'vit') this.emit('quack', b, hit); else if (hit > 2) { b.squash = Math.min(0.28, hit * 0.035); this.emit('land', b, hit * Math.min(3, b.m) / 3); }
    }
    for (let i = 0; i < n; i++) if (live[i].kind === 'ball' && !live[i].toy) this.shock(live[i], Math.hypot(pre[i * 3], pre[i * 3 + 1], pre[i * 3 + 2]), Math.hypot(live[i].vx - pre[i * 3], live[i].vy - pre[i * 3 + 1] + T.m_Gravity * h, live[i].vz - pre[i * 3 + 2]));
    for (const b of this.balls) if (!b.held && !b.asleep) { this.roll(b, h); this.bounds(b); }
    if (this.raft && !this.raft.held) this.bounds(this.raft);
    for (const c of this.crabs) {
      if (c.ride) this.riding(c, h);
      else if (c.state === 'di' || c.state === 'nga') { const f = this.phys.footing(c); c.grounded = f.ny > 0.45; c.on = c.grounded ? f.on : null; if (c.grounded) c.coyote = 0.1; }
      if (c.carry) this.carrying(c); if (c.state !== 'dinh') this.bounds(c);
    }
    this.haul(); this.umbrella(h);
    this.jets(h); this.vents(h); this.tunnels(h); this.walls(h); this.sea(h); this.marks.fade(); this.stepBabies(h);
  }
  private pre = new Float32Array(600);
  // Viên đang đậu (nằm yên trên dốc, hoặc là gạch trong tường) chỉ thành vật lý khi có thứ chạm vào.
  private touch(h: number) {
    for (const b of this.balls) {
      if (!b.parked) continue; b.pull = Math.max(0, b.pull - h);
      for (const a of this.live) {
        if (a === b || a.parked || (a.kind !== 'crab' && a.speed < 0.3 && !this.crabs.some((c) => c.pushing === a))) continue;
        // Gạch trong tường không bung ra chỉ vì cua dựa vào hay viên khác lăn nhẹ tới.
        if (b.brick && a.kind === 'raft') continue; if (b.brick && a.kind === 'ball' && a.speed * a.m < 9 && this.walled(b)) continue;
        if (a.kind === 'crab' && (b.brick ? this.walled(b) : this.corks(b))) {   // rút gạch khỏi tường, hay rút nút khỏi lỗ phun: phải đẩy liền một giây (nút thì hai giây rưỡi, vì lỗ kia nằm ngay phía sau nó), có tiếng cót két
          if (c0(a).pushing !== b) continue; if (b.pull === 0) this.emit('creak', b); b.pull += (b.brick ? 2 : 1.4) * h; if (b.pull < 1) continue; b.loose = 0.8; if (!b.brick) { b.vx = c0(a).dirX * 3; b.vy = 5; b.vz = c0(a).dirZ * 3; }
        }
        const R = a.r + b.r + 0.05; if ((a.x + a.vx * h - b.x) ** 2 + (a.y + a.vy * h - b.y) ** 2 + (a.z + a.vz * h - b.z) ** 2 < R * R) { this.unpark(b); break; }
      }
    }
  }
  // Chỉ gạch ở cửa vịnh, hoặc đang chồng lên nhau, mới tính là tường. Hai viên ướt nằm cạnh nhau ở chỗ khác vẫn đẩy được.
  private walled(b: Body) { const gate = Math.abs(b.z - BAY.z + 4.7) < 1.1 && Math.abs(b.x - BAY.x) < 3.2; if (!gate && !b.supA && !this.balls.some((o) => o.supA === b || o.supB === b)) return false; return this.balls.some((o) => o !== b && o.brick && (o.supA === b || o.supB === b || Math.hypot(o.x - b.x, o.y - b.y, o.z - b.z) < (o.r + b.r) * 1.12)); }
  private corks(b: Body) { return this.holes.some((o) => o.vent && this.plug(o) === b); }
  unpark(b: Body) { if (b.parked) this.bedDirty = true; b.parked = b.asleep = b.brick = false; b.supA = b.supB = null; b.strain = b.pull = b.still = 0; }

  // Nước: nâng vật lên và kéo theo dòng. Viên khô nổi, viên ướt nặng hơn nên chỉ bị đẩy.
  private float(b: Body, h: number) {
    const lv = this.water.level(b.x, b.z), was = b.sub; b.sub = 0; if (lv < -50) return;
    const f = clamp((lv - (b.y - b.r)) / (2 * b.r), 0, 1); b.sub = f; if (f <= 0) return; if (was === 0 && b.vy < -3) { this.emit('splash', b, -b.vy); if (b.bouncy) { b.vy *= -T.m_Bounce; this.emit('boing', b, b.vy); return; } }
    this.water.flow(b.x, b.z, F); const crab = b.kind === 'crab';
    // Ngoài biển, viên có cua cưỡi nổi cao và nổi nhanh, không thì sóng dâng lên nuốt mất viên, trông như cua đứng trên không.
    b.vy += T.m_Gravity * f * (crab ? 1.7 : b.toy ? 3 : b.duck ? 2.6 : b.z < -8.5 ? (this.crabs.some((c) => c.ride === b) ? 1.9 : 1.35) : 1.9 - 1.15 * b.wet) * h; b.vy *= Math.exp(-3.2 * f * h);
    const k = 1 - Math.exp(-(crab ? (c0(b).rest ? 3 : 1.6) : b.toy ? 3 : 1.8 / Math.max(0.7, b.r) * (b.slick ? T.m_Slide : 1)) * f * h);
    b.vx += (F.x - b.vx) * k; b.vz += (F.z - b.vz) * k;
  }

  // Chiếc dép nổi như cái bè: bốn góc tự tìm mặt nước của mình.
  private floatRaft(b: Body, h: number) {
    b.sub = 0; let wet = 0, tx = 0, tz = 0; const { qx, qy, qz, qw } = b;
    const ux = 1 - 2 * (qy * qy + qz * qz), uy = 2 * (qx * qy + qz * qw), uz = 2 * (qx * qz - qy * qw), sx = 2 * (qx * qz + qy * qw), sy = 2 * (qy * qz - qx * qw), sz = 1 - 2 * (qx * qx + qy * qy);
    for (const [a, c] of [[1.2, 0.45], [1.2, -0.45], [-1.2, 0.45], [-1.2, -0.45]]) {
      const ox = ux * a + sx * c, oy = uy * a + sy * c, oz = uz * a + sz * c, lv = this.water.level(b.x + ox, b.z + oz); if (lv < -50) continue;
      const f = clamp((lv - (b.y + oy) + 0.2) / 0.4, 0, 1); if (f <= 0) continue; wet += f / 4; this.water.flow(b.x + ox, b.z + oz, F);
      const up = T.m_Gravity * f * 0.62 * h; b.vy += up; tx += -oz * up; tz += ox * up; const k = (1 - Math.exp(-2.6 * f * h)) / 4; b.vx += (F.x - b.vx) * k; b.vz += (F.z - b.vz) * k;
    }
    if (!wet) return; b.sub = wet; b.asleep = false; b.wx += tx * 1.6; b.wz += tz * 1.6; const k = Math.exp(-4 * wet * h); b.wx *= k; b.wz *= k; b.wy *= Math.exp(-1.2 * wet * h); b.vy *= Math.exp(-3 * wet * h);
  }

  // ---------- Hang ----------
  private dig(c: Crab, h: number) {
    if (!c.input.dig || c.ride || c.carry || !c.grounded) { c.digT = 0; if (!c.input.dig) c.dug = false; return false; }
    if (c.dug) return false;
    if (c.digT === 0) this.emit('dig', c); c.digT += h; if (c.digT < T.m_DigSeconds) return true;
    c.digT = 0; c.dug = true; this.addHole(c.x + c.dirX * 0.95, c.z + c.dirZ * 0.95, c); return false;
  }
  addHole(x: number, z: number, c?: Crab): Hole | null {
    if (Math.abs(x) > 17 || z < -9 || z > 20 || this.holes.some((o) => Math.hypot(o.x - x, o.z - z) < 1.9) || this.terrain.rocks.some((o) => Math.hypot(o.x - x, o.z - z) < o.r + 0.9)) { if (c) this.emit('miss', c); return null; }
    const dug = this.holes.filter((o) => !o.vent); if (dug.length >= 8) this.fillHole(dug[0]);
    const o: Hole = { x, z, y: this.terrain.height(x, z), pair: null, age: this.time, jet: 0 }; let best = T.m_TunnelRange;
    for (const p of this.holes) if (!p.pair && !p.vent) { const d = Math.hypot(p.x - x, p.z - z); if (d < best) { best = d; o.pair = p; } }
    if (o.pair) o.pair.pair = o; this.holes.push(o); this.dent();
    for (const b of this.balls) if (b.parked && Math.hypot(b.x - x, b.z - z) < b.r + 1) this.unpark(b);
    this.emit('hole', { x, y: o.y, z, r: 0.5 }, o.pair ? 2 : 1);
    if (c && this.sand < 60) { const b = this.addBall(x, z, 0.3, o.y + 0.7), a = this.rand() * 6.28; b.asleep = b.parked = false; b.vx = c.dirX * 2.2 + Math.cos(a); b.vz = c.dirZ * 2.2 + Math.sin(a); b.vy = 5.5; b.tunnelT = 1.5; b.wet = this.marks.wet(x, z) > 0.6 ? 1 : 0; }
    return o;
  }
  private fillHole(o: Hole) { this.holes.splice(this.holes.indexOf(o), 1); if (o.pair) { o.pair.pair = null; o.pair.jet = 0; } this.dent(); }
  private dent() { this.terrain.setHoles(this.holes); this.marks.setHoles(this.holes); this.phys.terrainChanged(this.terrain); this.bedDirty = true; }
  plug(o: Hole): Body | null { for (const b of this.balls) if (!b.held && !b.hidden && b.r > 0.44 && Math.hypot(b.x - o.x, b.z - o.z) < 0.5 && b.y - o.y < b.r + 0.3) return b; return null; }
  private tunnels(h: number) {
    for (const o of this.holes) {
      if ((!o.pair || this.clock.phase === 'em') && !this.plug(o)) { const got = this.water.drain(o.x, o.z, 1.0 * h * 2); if (got > 0.004 && this.rand() < 0.1) this.emit('gurgle', o); }
      if (!o.pair) continue;
      for (const b of this.balls) if (!b.held && !b.hidden && b.tunnelT <= 0 && b.r <= 0.44 && o.jet <= T.m_JetMin && Math.hypot(b.x - o.x, b.z - o.z) < 0.45 && b.y - b.r < o.y - 0.62) {
        b.hidden = b.held = true; this.phys.enable(b, false); b.tunnelT = 0.5; this.travel.push([b, o]); this.emit('gulp', o);
      }
      for (const c of this.crabs) if (c.state === 'di' && !c.ride && !c.input.rest && c.tunnelT <= 0 && o.jet <= T.m_JetMin && Math.hypot(c.x - o.x, c.z - o.z) < 0.5 && c.y - c.r < o.y + 0.25 && c.vy < 1.5) {
        if (c.carry) this.drop(c, 0); c.state = 'chui'; c.hidden = true; c.timer = 0.5; c.exit = o.pair; c.bumps = 0; c.vx = c.vy = c.vz = 0; this.phys.enable(c, false); this.emit('gulp', o);
      }
    }
    for (const b of this.balls) if (!b.hidden && b.tunnelT > 0) b.tunnelT -= h; for (const c of this.crabs) if (c.state !== 'chui' && c.tunnelT > 0) c.tunnelT -= h;
    for (let i = this.travel.length - 1; i >= 0; i--) {
      const [b, o] = this.travel[i]; b.tunnelT -= h; if (b.tunnelT > 0) continue; this.travel.splice(i, 1);
      const e = o.pair && !this.plug(o.pair) ? o.pair : o, dx = e.x - o.x, dz = e.z - o.z, l = Math.hypot(dx, dz), a = l > 0.1 ? Math.atan2(dz, dx) : this.rand() * 6.28;
      b.hidden = b.held = false; this.phys.enable(b, true); b.x = e.x; b.z = e.z; b.y = e.y + b.r + 0.1; b.px = b.x; b.py = b.y; b.pz = b.z; b.vx = Math.cos(a) * 2.6; b.vz = Math.sin(a) * 2.6; b.vy = Math.max(7, this.jetSpeed(e)); b.tunnelT = 0.9; this.emit('spit', e);
    }
    for (const c of this.crabs) if (c.state === 'chui') {
      c.timer -= h; const e = c.exit!; c.x = c.px = e.x; c.z = c.pz = e.z; c.y = c.py = e.y - 1; if (c.timer > 0) continue;
      const p = this.plug(e);
      if (p && c.bumps < 2) { c.bumps++; c.timer = 0.45; this.unpark(p); p.vy = 2.6; p.squash = 0.15; this.emit('thump', e, c.bumps); continue; }   // có viên bịt: húc vài cái mới bật ra
      if (p) { this.unpark(p); p.vy = 7.5; p.vx = c.dirX * 2.4; p.vz = c.dirZ * 2.4; }
      c.state = 'di'; c.hidden = false; c.exit = null; this.phys.enable(c, true); c.y = c.py = e.y + c.r; c.vy = Math.max(6.4, 1.15 * this.jetSpeed(e)); if (this.jetSpeed(e)) c.jetT = 3; c.vx = c.dirX * 2.6; c.vz = c.dirZ * 2.6; c.tunnelT = 0.9; c.grace = 0.8; c.remount = 0.3; c.grounded = false; this.emit('spit', e);
    }
  }
  private travel: [Body, Hole][] = [];

  // ---------- Vòi phun ----------
  // Hai hang nối nhau là hai bình thông nhau: nước ở bên cao chạy qua đường hầm rồi phụt lên ở bên thấp.
  // Tường giữ được nước thì hai bên còn chênh, nên vòi phun lâu. Tường hở thì sân đầy, vòi tự tắt.
  private jetSpeed(o: Hole) { return o.jet > T.m_JetMin ? Math.sqrt(2 * T.m_Gravity * T.m_JetLift * o.jet) : 0; }
  private jets(h: number) {
    for (const b of [...this.balls, ...this.crabs]) if (b.jetT > 0) b.jetT -= h;
    for (const o of this.holes) {
      if (o.vent) continue; const p = o.pair; if (!p) { o.jet = 0; continue; }
      const from = this.water.top(p.x, p.z), head = this.plug(p) ? 0 : Math.max(0, from - Math.max(o.y, this.water.top(o.x, o.z)));
      if (head > 0) {   // chia ra năm ô để không ô nào cạn đột ngột
        const want = T.m_JetFlow * Math.sqrt(head) * h / 5; for (const [dx, dz] of AROUND) this.water.pour(o.x + dx, o.z + dz, this.water.drain(p.x + dx, p.z + dz, want));
      }
      this.blow(o, head, h);
    }
  }
  private blow(o: Hole, head: number, h: number) {
    const was = o.jet; o.jet += (head - o.jet) * Math.min(1, 6 * h);
    if (was <= T.m_JetMin && o.jet > T.m_JetMin) this.emit('jet', o, o.jet); else if (was > T.m_JetMin && o.jet <= T.m_JetMin) this.emit('jet-off', o);
    if (o.jet > T.m_JetMin) this.lift(o, h);
  }
  // Sóng dội vào lưng đảo thì dồn nước lên hai lỗ phun. Áp chia đều cho các lỗ còn hở, nên bịt một lỗ là lỗ kia phun gấp đôi.
  private press = 0;
  private vents(h: number) {
    const vs = this.holes.filter((o) => o.vent), push = T.m_VentLift * Math.max(0, this.water.top(ISLE.x, ISLE.z - 6)); this.press += (push - this.press) * Math.min(1, (push > this.press ? 6 : 0.7) * h);
    const open = vs.filter((o) => { const b = this.plug(o); if (!b || b.r < T.m_PlugRadius) return true; if (b.loose <= 0 && !this.crabs.some((c) => c.ride === b)) { if (b.speed < 0.8) b.parked = b.asleep = true; else { const k = Math.exp(-8 * h); b.vx *= k; b.vz *= k; } } return false; });   // viên lọt vào lỗ thì chặt lại, lỡ đụng không bật ra
    for (const o of vs) this.blow(o, !open.length ? this.press : open.includes(o) ? this.press * vs.length / open.length : 0, h);   // bịt cả hai thì cả hai cùng bật nút ra, không ai làm kẹt con diều được
  }
  private lift(o: Hole, h: number) {
    const H = T.m_JetLift * o.jet;
    for (const b of this.balls) if (b.parked && !b.held && Math.hypot(b.x - o.x, b.z - o.z) < 0.9) this.unpark(b);
    for (const b of this.live) {
      const dx = b.x - o.x, dz = b.z - o.z, d = Math.hypot(dx, dz), crab = b.kind === 'crab'; if (d > 0.9 || b.held) continue;
      const top = o.y + b.r + H * (crab || b.toy ? 1 : Math.min(1, Math.sqrt(5 / b.m))), left = top - b.y; if (left <= 0) continue;
      const v = Math.sqrt(2 * T.m_Gravity * left); b.asleep = false; if (b.vy < v) b.vy += (v - b.vy) * Math.min(1, 12 * h); b.jetT = 3;
      if (crab) { b.tunnelT = 1;   // vòi vừa tắt thì có một giây để bước ra, không bị hút xuống hang ngay
        if (c0(b).input.x === 0 && c0(b).input.z === 0) { b.vx -= (b.vx * 3 + dx * 8) * h; b.vz -= (b.vz * 3 + dz * 8) * h; } }   // đứng yên thì ngồi được trên đầu cột nước
      else { b.vx += (dx * 5 + (this.rand() - 0.5) * 12) * h; b.vz += (dz * 5 + (this.rand() - 0.5) * 12) * h; }   // đồ thì chao dần rồi văng ra
    }
  }
  // Kéo dần về đúng tốc độ m_GlideFall. Phải bù trọng lực của bước sau, không thì rơi nhanh gấp đôi con số đã chỉnh.
  private glide(b: Body, h: number, fall = T.m_GlideFall) { if (b.vy < -fall) b.vy += (-fall - b.vy) * Math.min(1, 10 * h) + T.m_Gravity * h; }
  private umbrella(h: number) {
    for (const c of this.crabs) {
      for (const o of [this.prize, this.snag]) if (o && c.state === 'di' && c.jetT > 0 && !c.grounded && Math.hypot(c.x - o.x, c.y + 0.4 - o.y, c.z - o.z) < 0.95) {
        if (c.carry) this.drop(c, 0); c.carry = o; if (o === this.prize) this.prize = null; else { this.snag = null; c.ballast = this.tail; this.tail = null; } this.emit('prize', c, o.toy === 'dieu' ? 2 : 1);
      }
      if (c.carry?.toy === 'o' && !c.grounded) this.glide(c, h); else if (c.carry?.toy === 'dieu' && !c.grounded && c.sub < 0.3) this.fly(c, h);
    }
    for (const b of this.balls) if ((b.toy === 'o' || b.toy === 'dieu') && !b.held) this.glide(b, h);
  }
  // ---------- Con diều ----------
  // Ngoài biển gió luôn thổi vào bờ, trên bãi thì lặng dần nên lái được mọi hướng.
  private fly(c: Crab, h: number) {
    const i = c.input, l = Math.max(1, Math.hypot(i.x, i.z)), wind = T.m_KiteWind * clamp((-4 - c.z) / 8, 0, 1), k = Math.min(1, 2.5 * h);
    c.vx += (i.x / l * T.m_KiteTurn - c.vx) * k; c.vz += (wind + i.z / l * (T.m_KiteTurn - 0.35 * wind) - c.vz) * k; this.glide(c, h, T.m_KiteSink);
  }
  private tie(c: Crab, b: Body) { this.unpark(b); b.held = true; this.phys.enable(b, false); c.ballast = b; this.emit('grab', c); }
  // Cắt viên cát dằn: đang bay thì diều nhẹ đi, vọt lên một đoạn.
  private untie(c: Crab, pop: boolean) {
    const b = c.ballast!; c.ballast = null; b.held = false; this.phys.enable(b, true); b.vx = c.vx; b.vy = Math.min(0, c.vy); b.vz = c.vz; b.thrower = c; b.throwT = 0.4; b.y = Math.max(b.y, this.terrain.height(b.x, b.z) + b.r);
    if (pop) { c.vy = Math.max(c.vy, T.m_KitePop); this.emit('swoop', c); } else this.emit('put', b);
  }

  // ---------- Tường ----------
  // Chỗ đặt gần nhất cho một viên ướt: khe trên hai viên gạch, hoặc sát cạnh một viên gạch.
  slot(x: number, z: number, r: number, reach: number, floor = true): { x: number; y: number; z: number; a: Body; b: Body | null } | null {
    let best = reach, out: ReturnType<World['slot']> = null; const br = this.balls.filter((b) => b.brick && !b.held);
    const free = (sx: number, sy: number, sz: number, a: Body, b: Body | null) => !this.balls.some((o) => o !== a && o !== b && !o.held && !o.toy && (o.brick || o.speed < 0.3) && Math.hypot(o.x - sx, o.y - sy, o.z - sz) < (o.r + r) * 0.82) && !this.terrain.rocks.some((o) => Math.hypot(o.x - sx, o.y - sy, o.z - sz) < (o.r + r) * 0.7);
    for (let i = 0; i < br.length; i++) for (let j = i + 1; j < br.length; j++) {
      const a = br[i], b = br[j], dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, d = Math.hypot(dx, dy, dz), A = a.r + r, B = b.r + r; if (d > (a.r + b.r) * 1.3 || d >= (A + B) * 0.95 || Math.abs(dy) > 0.4) continue;
      const t = (A * A - B * B + d * d) / (2 * d), hh = Math.sqrt(Math.max(0, A * A - t * t)), sx = a.x + dx / d * t, sz = a.z + dz / d * t, sy = a.y + dy / d * t + hh; if (sy - this.terrain.height(sx, sz) > 3.2) continue;
      const q = Math.hypot(sx - x, sz - z) - 0.25; if (q < best && free(sx, sy, sz, a, b)) { best = q; out = { x: sx, y: sy, z: sz, a, b }; }
    }
    if (floor) for (const a of br) { if (a.supA) continue; const dx = x - a.x, dz = z - a.z, d = Math.hypot(dx, dz) || 1, R = (a.r + r) * 0.97, sx = a.x + dx / d * R, sz = a.z + dz / d * R, sy = this.terrain.height(sx, sz) + r, q = Math.hypot(sx - x, sz - z) + 0.05; if (q < best && free(sx, sy, sz, a, null)) { best = q; out = { x: sx, y: sy, z: sz, a, b: null }; } }
    return out;
  }
  setBrick(b: Body, s: { x: number; y: number; z: number; a: Body; b: Body | null } | null) {
    if (s) { b.x = s.x; b.y = s.y; b.z = s.z; if (s.b) { b.supA = s.a; b.supB = s.b; } }
    b.vx = b.vy = b.vz = b.wx = b.wy = b.wz = 0; b.brick = b.parked = b.asleep = true; b.strain = 0; this.bedDirty = true; this.emit('set', b);
  }
  private walls(h: number) {
    const big = this.clock.phase === 'song';
    for (const b of this.balls) {
      if (b.toy || b.held) continue;
      if (b.loose > 0) { b.loose -= h; continue; }
      if (!b.parked) {   // viên ướt nằm yên một lúc thì thành gạch, và tự hít vào chỗ trống sát bên
        if (b.wet > 0.55 && b.speed < 0.5 && b.r >= 0.28 && b.z > -8.5 && this.water.depthAt(b.x, b.z) < 0.5 && !this.crabs.some((c) => c.pushing === b || c.ride === b)) { b.still += h; if (b.still > 0.35) { const s = this.slot(b.x, b.z, b.r, 0.35); if (s && (s.b ? Math.abs(s.y - b.y) < 0.4 : true)) this.setBrick(b, s); else if (b.grounded && b.y - b.r - this.terrain.height(b.x, b.z) < 0.1) this.setBrick(b, null); } }
        else b.still = 0;
        continue;
      }
      if (!b.brick) { if (this.water.depthAt(b.x, b.z) > 0.12 && big && !this.corks(b)) this.unpark(b); continue; }
      if ((b.supA && (!b.supA.brick || b.supA.held)) || (b.supB && (!b.supB.brick || b.supB.held))) { this.unpark(b); b.loose = 0.6; b.vz = 0.3; continue; }
      if (!big) { b.strain = Math.max(0, b.strain - h); b.load = 0; continue; }
      // Tải: mực nước bên cao trừ mực nước bên thấp, chỉ tính phần ngang tầm viên.
      let hi = -99, lo = 99; const bot = b.y - b.r;
      for (let k = 0; k < 8; k++) { const a = k * 0.7854, R = Math.max(0.6, b.r * 1.1) + 0.55, x = b.x + Math.cos(a) * R, z = b.z + Math.sin(a) * R; if (this.balls.some((o) => o !== b && o.brick && Math.hypot(o.x - x, o.z - z) < o.r + 0.2)) continue; const v = Math.max(bot, this.water.level(x, z)); if (v > hi) hi = v; if (v < lo) lo = v; }
      if (hi < lo) continue; const load = b.load = clamp(hi - lo, 0, 2 * b.r + 0.7) / Math.max(0.35, 2 * b.r);
      let near = 0, above = 0; for (const o of this.balls) { if (o === b || !o.brick) continue; if (o.supA === b || o.supB === b) above++; else if (Math.hypot(o.x - b.x, o.y - b.y, o.z - b.z) < (o.r + b.r) * 1.12) near++; }
      const strong = T.m_WallStrength * (0.72 + 0.1 * Math.min(2, near) + 0.24 * above + 0.12 * Math.sin(b.id * 12.9898));
      if (load > strong) { if (b.strain === 0) this.emit('creak', b); b.strain += h; if (b.strain > 1.5) { this.water.flow(b.x, b.z - 1, F); this.unpark(b); b.loose = 4; b.vy = 2.6; b.vz = 3.2; b.vx = (this.rand() - 0.5) * 2; this.emit('burst', b, 3); } } else b.strain = Math.max(0, b.strain - h * 0.5);
    }
  }

  // ---------- Biển ----------
  private sea(h: number) {
    if (this.bedDirty) { this.bedDirty = false; this.water.setBed(this.balls.filter((b) => b.parked && !b.held && !b.toy && b.r > 0.33 && !this.holes.some((o) => (o.pair || o.vent) && Math.hypot(o.x - b.x, o.z - b.z) < 0.9)), this.holes); }   // viên nằm trên miệng hang không phải là tường, nước từ dưới vẫn đẩy nó lên được
    if (this.clock.step(h)) this.phaseChanged();
    const calm = this.clock.phase === 'em' || this.clock.phase === 'du'; this.water.swell += ((calm ? 1 : 0) - this.water.swell) * h;   // sóng lớn sắp tới thì sóng lướt lặng dần
    this.water.sea = this.clock.level; this.water.step(h); this.marks.soak((x, z) => this.water.over(x, z), T.m_DrySeconds);
  }
  private phaseChanged() { const p = this.clock.phase; this.emit('phase-' + p, { x: 0, y: 0, z: -8 }, this.clock.size); if (p === 'song') this.sandBefore = this.sand; if (p === 'du') this.sandAfter = this.sand; }
  skipPhase() { this.clock.next(); this.phaseChanged(); }

  // ---------- Cua ----------
  private control(c: Crab, h: number) {
    const i = c.input; let mx = i.x, mz = i.z; let l = Math.hypot(mx, mz); if (l > 1) { mx /= l; mz /= l; l = 1; }
    c.timer -= h; c.coyote -= h; c.jumpBuf -= h; c.waveT -= h; c.grace -= h; c.remount -= h; c.snapT -= h; c.heaveT -= h; if (c.heaveT <= 0 || c.state !== 'di') c.heave = null;
    if (i.jump) { c.jumpBuf = 0.12; i.jump = false; }
    if (c.state === 'chui') { i.grab = i.wave = false; c.jumpBuf = 0; if (i.x || i.z) { const q = Math.hypot(i.x, i.z); c.dirX = i.x / q; c.dirZ = i.z / q; } c.pushing = null; return; }
    if (c.state === 'dinh') { i.grab = i.wave = false; c.pushing = null; if (c.jumpBuf > 0) { c.jumpBuf = 0; const s = this.stuck.find((o) => o.it === c); if (s) this.fling(s, 0.6); } return; }   // dính thì bấm nhảy là thoát
    if (c.state !== 'di') {
      i.grab = i.wave = false; c.pushing = null;
      if (c.state === 'nga' && c.grounded) { const k = Math.exp(-2.5 * h); c.vx *= k; c.vz *= k; }
      if (c.timer <= 0) { const flat = c.state === 'det'; c.state = 'di'; c.grace = 0.7; if (flat) { this.phys.enable(c, true); c.vx = c.vz = 0; c.vy = 6; this.emit('pop', c); } }
      return;
    }
    c.rest = i.rest && l < 0.1 && !c.ride;
    if (i.wave) { i.wave = false; c.waveT = 0.9; this.emit('wave', c); }
    if (i.grab) { i.grab = false; this.grab(c); }
    if (l > 0.1) { c.dirX = mx / l; c.dirZ = mz / l; c.idle = 0; } else c.idle += h;

    if (c.ride) {
      const b = c.ride, go = b.vx * mx + b.vz * mz, top = 1 - clamp(go / (T.m_CrabSpeed * (b.slick ? T.m_SlideSpeed : 1.25)), 0, 1), weak = b.slick && go < 0 || b.bouncy && !b.sub && !b.grounded ? 0.35 : 1;   // dính dép thì phanh yếu, dính bóng thì đang bay khó lái
      if (l > 0.1) { const f = T.m_RideForce * (1 + isle(b.x, b.z)) / b.m * top * weak * h; b.vx += mx * f; b.vz += mz * f; }   // bãi đảo dốc, đạp khỏe hơn để viên to cũng lên được
      // Lướt: ở mặt trước của sóng thì sóng kéo viên theo tốc độ của nó, dốc càng đứng kéo càng chắc. Đạp ngược ra khơi thì chui qua sóng, không bị kéo.
      if (b.sub > 0 && mz > -0.3) {
        this.water.slope(b.x, b.z, F); const g = Math.hypot(F.x, F.z);
        if (F.z < -0.1) {
          const d = Math.sqrt(WG * this.water.depthAt(b.x, b.z)) + (b.vx * F.x + b.vz * F.z) / g, k = Math.max(0, d) * (1 - Math.exp(-T.m_SurfHold * g * h)) / g;
          b.vx -= F.x * k; b.vz -= F.z * k;
        }
      }
      if (c.jumpBuf > 0) {   // ở đầu sóng thì nhảy cùng viên cát, bấm sớm hay muộn một chút vẫn tính. Chỗ khác thì nhảy khỏi viên
        if (b.crestT > 0) { b.pump = true; c.jumpBuf = 0; }
        else if (b.crestT < -0.18) { if (!b.pump) b.vy *= T.m_HopPump; b.pump = true; c.jumpBuf = 0; }
        else { this.water.slope(b.x, b.z - 1.2, F); if (b.sub < 0.05 || b.z > SHORE - 1 || F.z > -0.2 || c.jumpBuf < 1.5 * h) this.dismount(c); }
      }
      return;
    }
    if (this.dig(c, h)) { mx = mz = 0; l = 0; }
    const v0 = T.m_CrabSpeed * (c.carry && c.carry.r > 0.42 ? 0.68 : 1) * (c.sub > 0.7 ? 0.7 : 1), rx = c.on?.kind === 'raft' ? c.on.vx : 0, rz = c.on?.kind === 'raft' ? c.on.vz : 0;
    let tx = mx * v0 + rx, tz = mz * v0 + rz;
    // Đẩy: cua tự vòng ra sau viên cát theo hướng người chơi muốn, nên đổi hướng được mà không tuột.
    const was0 = c.pushing; c.pushing = null;
    if (l > 0.1 && c.grounded) {
      let best = -9;
      for (const b of this.balls) {
        if (b.held) continue;
        const dx = b.x - c.x, dz = b.z - c.z, d = Math.hypot(dx, dz) || 1e-6, was = was0 === b, gap = Math.hypot(dx, b.y - c.y, dz) - b.r - c.r;
        if (gap > (was ? 0.7 : 0.14)) continue;
        const nx = dx / d, nz = dz / d, f = (nx * mx + nz * mz) / l;
        if (f > (was ? -0.45 : 0.25) && f + +was > best) { best = f + +was; c.pushing = b; c.pnx = nx; c.pnz = nz; c.pf = f; c.pgap = gap; }
      }
      const b = c.pushing;
      if (b) {
        b.by = c;
        const ux = mx / l, uz = mz / l, w = Math.max(0, c.pf), qx = ux - c.pf * c.pnx, qz = uz - c.pf * c.pnz, keep = 1 - w;
        const go = T.m_CrabSpeed * l * w, side = -T.m_SteerAssist * T.m_CrabSpeed * l, close = Math.max(0, c.pgap) * 8 * keep;
        tx = c.pnx * (go + close) + qx * side + b.vx * keep; tz = c.pnz * (go + close) + qz * side + b.vz * keep;
        const s = b.vx * -uz + b.vz * ux, k = 1 - Math.exp(-4 * T.m_SteerAssist * h);
        if (!b.asleep) { b.vx -= s * -uz * k; b.vz -= s * ux * k; }
      }
    }
    // Chân cua: một lực có giới hạn kéo vận tốc về vận tốc mong muốn, dọc theo mặt cát.
    const on = c.grounded || c.coyote > 0; if (c.sub > 0.5 && !c.grounded) { this.water.flow(c.x, c.z, F); const lim = 9 * h; if (l > 0.1) { c.vx += clamp(tx + F.x * 0.7 - c.vx, -lim, lim); c.vz += clamp(tz + F.z * 0.7 - c.vz, -lim, lim); } }
    if (on) {
      this.terrain.normal(c.x, c.z, N); const low = c.y - c.r - this.terrain.height(c.x, c.z) < 0.15;
      const ty = low ? -(tx * N.x + tz * N.z) / N.y : 0;
      let ax = tx - c.vx, ay = low ? ty - c.vy + T.m_Gravity * h * 0.98 : 0, az = tz - c.vz;
      if (low) { const n = ax * N.x + ay * N.y + az * N.z; ax -= n * N.x; ay -= n * N.y; az -= n * N.z; }
      const a = Math.hypot(ax, ay, az), lim = T.m_PushForce * h / CRAB_M, k = (a > lim ? lim / a : 1) * (1 - 0.75 * c.sub); c.vx += ax * k; c.vy += ay * k; c.vz += az * k;
    } else if (l > 0.1 && c.carry?.toy !== 'dieu') {
      const lim = 7 * h; c.vx += clamp(tx - c.vx, -lim * 2, lim * 2); c.vz += clamp(tz - c.vz, -lim * 2, lim * 2);
    }
    // Đang ở trên không, ngay phía trên một viên cát, thì được kéo nhẹ về đỉnh viên đó.
    if (!on && c.remount <= 0) for (const b of this.balls) {
      if (b.held || b.r < 0.45 || b.brick || b.toy) continue;
      const dx = b.x - c.x, dz = b.z - c.z, d = Math.hypot(dx, dz), up = c.y - b.y;
      if (d > b.r + 0.35 || up < b.r * 0.5 || up > b.r + 2.4) continue;
      const k = Math.min(1, 7 * h); c.vx += (b.vx + dx * 3 - c.vx) * k; c.vz += (b.vz + dz * 3 - c.vz) * k; break;
    }
    // Ở dưới hố thì bò lên được, không ai bị kẹt.
    const pit = this.holes.find((o) => !o.pair && Math.hypot(o.x - c.x, o.z - c.z) < 1 && c.y - c.r < o.y - 0.2); c.pitT = pit ? c.pitT + h : 0;
    if (l > 0.1 && !c.pushing && c.pitT > 0.4) { c.vy = Math.max(c.vy, 3.4); c.vx += (tx * 0.6 - c.vx) * 0.2; c.vz += (tz * 0.6 - c.vz) * 0.2; }
    // Ngoài khơi mà không có viên cát thì dòng nước đẩy vào bờ, không bơi ra đảo được.
    if (c.sub > 0.1 && c.z < SHORE - 3 && isle(c.x, c.z) < 0.4) { c.jumpBuf = 0; c.vz += (3.4 - c.vz) * Math.min(1, 7 * h); }
    if (c.jumpBuf > 0 && (on || c.sub > 0.5)) { c.vy = T.m_JumpSpeed; c.coyote = 0; c.jumpBuf = 0; c.grounded = false; this.emit('jump', c); }
  }

  // Xét cua với từng viên cát trước khi vật lý chạy: trèo lên, bị húc ngã, hay bị cán dẹt.
  private meet(c: Crab, h: number) {
    if (c.ride || c.state !== 'di') return;
    for (const b of this.balls) {
      if (b.held || (b.throwT > 0 && b.thrower === c) || b.toy) { b.throwT -= h; continue; }
      const dx = c.x + c.vx * h - b.x - b.vx * h, dy = c.y + c.vy * h - b.y - b.vy * h, dz = c.z + c.vz * h - b.z - b.vz * h, d = Math.hypot(dx, dy, dz) || 1e-6;
      if (d > b.r + c.r + 0.04) continue;
      const nx = dx / d, ny = dy / d, nz = dz / d;
      if (ny > 0.55 && b.r >= 0.45 && !b.brick && c.remount <= 0 && !this.holes.some((o) => Math.hypot(o.x - b.x, o.z - b.z) < 0.5 && b.y - o.y < b.r) && !(c.grounded && c.y - c.r - this.terrain.height(c.x, c.z) < 0.1)) { this.mount(c, b, nx, nz); return; }
      const toward = b.vx * nx + b.vy * ny + b.vz * nz;
      if (b.by && b.by !== c && b.r >= T.m_StickBig && toward > 1.5 && c.grace <= 0) { this.attach(b, c, c.r * 0.8); return; }   // viên của bạn mình thì cuốn mình theo
      if (toward > T.m_KnockSpeed && b.r > 0.38 && c.grace <= 0) {
        if (b.r > 0.72 && c.grounded && toward > T.m_KnockSpeed * 1.15 && ny < 0.5) {
          if (c.carry) this.drop(c, 0);
          c.state = 'det'; c.timer = 1.1; c.vx = c.vy = c.vz = 0; c.y = this.terrain.height(c.x, c.z) + c.r; this.phys.enable(c, false);
          const i = this.live.indexOf(c); if (i >= 0) this.live.splice(i, 1); this.emit('flat', c); return;
        }
        this.knock(c, b.vx * 0.9 + nx * 2, 4.5, b.vz * 0.9 + nz * 2); return;
      }
      // Đang nhảy mà vướng vai viên cát thì trèo tiếp lên.
      if (!c.grounded && ny > -0.1 && c.input.x * -nx + c.input.z * -nz > 0.2 && b.r >= 0.45) c.vy = Math.max(c.vy, 4.6);
    }
  }
  private mount(c: Crab, b: Body, nx: number, nz: number) {
    if (!this.crabs.some((q) => q.ride === b)) { b.crestT = 0; b.pump = false; }
    c.ride = b; b.by = c; this.unpark(b); c.ox = nx * 0.8; c.oz = nz * 0.8; c.ovx = (c.vx - b.vx) * 0.25; c.ovz = (c.vz - b.vz) * 0.25; c.lvx = b.vx; c.lvz = b.vz; b.squash = 0.12;
    if (b.speed < 0.02) b.vy = -0.02;
    this.phys.enable(c, false); const i = this.live.indexOf(c); if (i >= 0) this.live.splice(i, 1); this.emit('mount', c);
  }
  knock(c: Crab, vx: number, vy: number, vz: number, t = 0.9) {
    if (c.carry) this.drop(c, 0);
    if (c.ride) { c.ride = null; this.phys.enable(c, true); c.remount = 0.4; }
    c.state = 'nga'; c.timer = t; c.vx = vx; c.vy = vy; c.vz = vz; c.grounded = false; this.emit('fall', c);
  }
  private dismount(c: Crab) {
    const b = c.ride!; c.ride = null; this.phys.enable(c, true); c.grounded = false; c.coyote = 0; c.jumpBuf = 0; c.remount = 0.6;
    c.vx = b.vx + c.dirX * 1.5; c.vz = b.vz + c.dirZ * 1.5; c.vy = Math.max(0, b.vy) + T.m_JumpSpeed * 0.95; this.emit('jump', c);
  }
  private riding(c: Crab, h: number) {
    const b = c.ride!;
    // Độ lệch khỏi đỉnh viên: gia tốc của viên hất cua về phía sau, chân cua tự kéo lại.
    // Dốc kéo cả cua lẫn viên như nhau nên lúc đi xuống thì trừ phần dốc đang kéo ra (khối cầu lăn không trượt thì nhiều nhất 5/7), không thì cứ xuống dốc là ngã.
    this.terrain.normal(b.x, b.z, N); const n2d = N.x * N.x + N.z * N.z;
    if (n2d > 1e-6 && b.vx * N.x + b.vz * N.z > 0) { const g = clamp(((b.vx - c.lvx) * N.x + (b.vz - c.lvz) * N.z) / n2d, 0, T.m_Gravity * N.y * 5 / 7 * h); c.lvx += N.x * g; c.lvz += N.z * g; }
    if (b.z < SHORE - 1 && isle(b.x, b.z) < 0.5) { if (this.crabs.find((q) => q.ride === b) === c) { this.launch(b, h); if (b.sub > 0.1) this.melt(b, h); } b.stickT = Math.max(b.stickT, 0.3); if (b.r < 0.45) { this.crumble(c); return; } }   // đang bay cũng giữ stickT, để lúc đáp đồ dính không nổ
    else { b.crestT = 0; b.pump = false; }
    if (b.sub > 0) b.stickT = Math.max(b.stickT, 0.3);   // có cua cưỡi thì lao xuống nước không nổ, kể cả ngay sau khi cua nhảy ra
    const ax = clamp((b.vx - c.lvx) / h, -90, 90), az = clamp((b.vz - c.lvz) / h, -90, 90); c.lvx = b.vx; c.lvz = b.vz;
    const lag = 0.33 * (1 - 0.75 * Math.min(1, b.sub / 0.3)) * T.m_RideWobble;   // càng ngập thì nước càng đệm bớt cú giật
    const wob = Math.min(8, Math.hypot(b.vx, b.vz)) * 0.55 * T.m_RideWobble, n1 = Math.sin(this.time * 7.3 + c.id) * wob, n2 = Math.cos(this.time * 6.1 + c.id * 2) * wob;
    c.ovx += (-T.m_Balance * c.ox - 3.2 * c.ovx - ax * lag + n1) * h; c.ovz += (-T.m_Balance * c.oz - 3.2 * c.ovz - az * lag + n2) * h;
    c.ox += c.ovx * h; c.oz += c.ovz * h; const o = Math.hypot(c.ox, c.oz);
    if (o > 0.85 || b.held) { this.knock(c, b.vx * 0.6 + c.ox * 3, 4, b.vz * 0.6 + c.oz * 3, 0.8); return; }
    const y = Math.sqrt(1 - o * o * 0.8), R = b.r + c.r * 0.92, k = R / Math.hypot(c.ox, y, c.oz);
    c.x = b.x + c.ox * k; c.y = b.y + y * k; c.z = b.z + c.oz * k; c.vx = b.vx; c.vy = b.vy; c.vz = b.vz; c.grounded = true;
  }

  // Cưỡi trên biển thì viên cát tan dần.
  private melt(b: Body, h: number) { if (b.duck) return; b.r -= T.m_Melt * h; b.wet = 1; b.setMass(); if (this.rand() < 6 * h) this.emit('melt', b); }
  // Leo mặt trước của sóng rồi qua đỉnh thì sóng hất cả cua lẫn viên lên, lao thẳng vào sóng càng nhanh bay càng cao. crestT: đang leo thì trên 0, lúc đó bấm nhảy thì bật cao thêm. Vừa bay xong thì dưới 0, chưa tính con sóng mới.
  // Đang được sóng đẩy vào bờ thì không tính là leo.
  private launch(b: Body, h: number) {
    this.water.slope(b.x, b.z, F); const g = Math.hypot(F.x, F.z), up = g > 0.01 ? (b.vx * F.x + b.vz * F.z) / g : 0;
    if (b.crestT < 0) { b.crestT = Math.min(0, b.crestT + h); if (b.crestT === 0) b.pump = false; return; }
    if (b.sub > 0.05 && F.z < (b.crestT > 0 ? -0.05 : -0.2) && up > -1) { b.hop = Math.max(b.crestT > 0 ? b.hop : 0, up); b.crestT = 0.3; }
    else if (b.crestT > 0 && F.z > -0.06 && b.sub > 0.05) { const v = T.m_Hop * (2.5 + b.hop) * (b.pump ? T.m_HopPump : 1) * (b.duck ? T.m_DuckHop : 1); if (v > b.vy) { b.vy = v; this.emit('hop', b, v); } b.crestT = -0.3; }
    else if ((b.crestT = Math.max(0, b.crestT - h)) === 0) b.pump = false;
  }
  private crumble(c: Crab) { const b = c.ride!; c.ride = null; this.phys.enable(c, true); c.grounded = false; c.remount = 0.6; c.vy = 2; for (const s of this.stuck.filter((s) => s.ball === b)) this.fling(s, 0.5); this.emit('crumble', b); }

  // Món mà bấm nhặt lúc này sẽ trúng. ok = false là với tới nhưng không nhấc nổi. Phần hình dùng chung để sáng viền.
  reach(c: Crab): { b: Body; ok: boolean } | null {
    if (c.state !== 'di' || c.carry || c.ride) return null;
    let best: Body | null = null, ok = false, bd = 0.9;
    for (const b of this.balls) {
      if (b.held) continue; const d = Math.hypot(b.x - c.x - c.dirX * 0.3, (b.y - c.y) * 0.7, b.z - c.z - c.dirZ * 0.3) - b.r; if (d >= 0.9) continue;
      const can = (b.r <= T.m_CarryRadius || !!b.toy) && !this.balls.some((o) => o.supA === b || o.supB === b);   // viên đang đỡ viên khác thì không nhấc được
      if (can === ok ? d < bd : can) { best = b; ok = can; bd = d; }
    }
    return best && { b: best, ok };
  }
  private grab(c: Crab) {
    if (c.carry?.toy === 'dieu') {   // đang bay thì E chỉ thả viên dằn. Dưới đất: đang có viên dằn thì đặt cả diều xuống, chưa có mà đứng cạnh viên nhỏ thì buộc vào
      if (!c.grounded) { if (c.ballast) this.untie(c, true); return; }
      if (c.ballast) { this.drop(c, 0); return; }
      const b = this.balls.find((o) => !o.toy && !o.held && o.r <= 0.44 && Math.hypot(o.x - c.x, o.y - c.y, o.z - c.z) < o.r + c.r + 0.5 && !this.balls.some((q) => q.supA === o || q.supB === o)); if (b) { this.tie(c, b); return; }
    }
    if (c.carry) { if (Math.hypot(c.input.x, c.input.z) < 0.1 && c.grounded) this.place(c); else this.drop(c, c.carry.r > 0.42 && !c.carry.toy ? 0.72 : 1); return; }
    const hit = this.reach(c);
    if (!hit?.ok) {
      const s = hit && this.stuck.filter((s) => s.ball === hit.b).pop(); if (s) { this.fling(s, 0.5); return; }   // viên to không nhấc nổi nhưng đang dính đồ thì gỡ món dính sau cùng
      if (c.heaveT > 0 || c.snapT > 0) return;   // bấm dồn thì không diễn lại từ đầu
      if (hit) { c.heave = hit.b; c.heaveT = T.m_HeaveSeconds; this.emit('heavy', c); } else { c.snapT = T.m_SnapSeconds; this.emit('snap', c); }
      return;
    }
    const best = hit.b; c.snapT = c.heaveT = 0; c.heave = null; best.held = true; this.unpark(best); this.phys.enable(best, false); c.carry = best; this.emit('grab', c);
  }
  private carrying(c: Crab) {
    const b = c.carry!, s = c.ballast;
    if (s) { const g = c.grounded, k = 0.25, y = Math.max(this.terrain.height(s.x, s.z) + s.r, c.y - (g ? 0.6 : 1.25)); s.x += (c.x - (g ? c.dirX * 0.95 : c.vx * 0.05) - s.x) * k; s.y += (y - s.y) * k; s.z += (c.z - (g ? c.dirZ * 0.95 : c.vz * 0.05) - s.z) * k; s.vx = s.vy = s.vz = 0; }
    b.x = c.x; b.y = c.y + c.r + b.r + 0.3; b.z = c.z; b.vx = b.vy = b.vz = b.wx = b.wy = b.wz = 0; if (b.toy === 'dieu') b.y += 0.9;
  }
  // Đang đứng yên mà thả thì đặt nhẹ xuống trước mặt. Viên ướt sẽ hít vào chỗ trống gần đó.
  private place(c: Crab) {
    const b = c.carry!, x = c.x + c.dirX * (c.r + b.r + 0.08), z = c.z + c.dirZ * (c.r + b.r + 0.08), s = b.wet > 0.55 && !b.toy ? this.slot(x, z, b.r, 1.1) : null;
    c.carry = null; b.held = false; b.vx = b.vy = b.vz = 0; this.phys.enable(b, true);
    if (s) { this.setBrick(b, s); if (Math.hypot(c.x - b.x, c.y - b.y, c.z - b.z) < c.r + b.r) { c.vx = -c.dirX * 3; c.vz = -c.dirZ * 3; } return; }
    b.x = x; b.z = z; b.y = Math.max(this.terrain.height(x, z), c.y - c.r - 0.15) + b.r + 0.03; b.thrower = c; b.throwT = 0.2; this.emit('put', b);
  }
  drop(c: Crab, power: number) {
    if (c.ballast) this.untie(c, false);
    const b = c.carry!; c.carry = null; b.held = false; this.phys.enable(b, true);
    b.x = c.x + c.dirX * 0.25; b.z = c.z + c.dirZ * 0.25; b.vx = c.vx + c.dirX * 7.5 * power; b.vz = c.vz + c.dirZ * 7.5 * power; b.vy = 4.6 * power + 1;
    b.thrower = c; b.throwT = 0.25; if (power) this.emit('throw', c);
  }

  // ---------- Dính đồ ----------
  // Viên cát đủ to thì cuốn món nó chạm phải. Khối va chạm vẫn là quả cầu, đồ dính chỉ đi theo cho rẻ và dễ lăn.
  private stick(h: number) {
    for (const b of this.balls) if (b.stickT > 0) b.stickT -= h; if (this.raft && this.raft.stickT > 0) this.raft.stickT -= h;
    for (const b of this.balls) {
      if (b.toy || b.held || b.parked || b.r < T.m_StickSmall || b.speed < 0.5) continue;
      const near = (o: Vec, r: number) => (o.x - b.x - b.vx * h) ** 2 + (o.y - b.y - b.vy * h) ** 2 + (o.z - b.z - b.vz * h) ** 2 < (b.r + r + 0.08) ** 2;
      for (const o of this.balls) if (o.toy && !o.held && o.stickT <= 0 && b.r >= (o.toy === 'vit' ? T.m_StickSmall : T.m_StickMedium) && near(o, o.r)) this.attach(b, o, o.r * 0.55);
      for (const k of this.babies) if (!k.on && k.stickT <= 0 && near(k, 0.42 * k.size)) this.attach(b, k, 0.36 * k.size);
      const f = this.raft; if (f && !f.held && f.stickT <= 0 && b.r >= T.m_StickMedium) {
        const p = turn({ x: -f.qx, y: -f.qy, z: -f.qz, w: f.qw }, { x: b.x - f.x, y: b.y - f.y, z: b.z - f.z }), q = turn({ x: f.qx, y: f.qy, z: f.qz, w: f.qw }, { x: clamp(p.x, -1.45, 1.45), y: 0, z: clamp(p.z, -0.55, 0.55) });
        if (near({ x: f.x + q.x, y: f.y + q.y, z: f.z + q.z }, 0.18)) this.attach(b, f, 0.12);
      }
    }
  }
  attach(b: Body, it: Body | Baby, lift: number, up = 0) {
    const dx = it.x - b.x, dy = it.y + up - b.y, dz = it.z - b.z, d = Math.hypot(dx, dy, dz) || 1, n = turn({ x: -b.qx, y: -b.qy, z: -b.qz, w: b.qw }, { x: dx / d, y: dy / d, z: dz / d });
    const l = Math.hypot(n.z, 1 + n.y, n.x), lq = l > 1e-3 ? { x: n.z / l, y: 0, z: -n.x / l, w: (1 + n.y) / l } : { x: 1, y: 0, z: 0, w: 0 };   // xoay cho đầu món đồ hướng ra ngoài
    if (it instanceof Body) {
      if (it instanceof Crab) { if (it.carry) this.drop(it, 0); it.state = 'dinh'; it.pushing = null; } else it.held = true;
      this.phys.enable(it, false); const i = this.live.indexOf(it); if (i >= 0) this.live.splice(i, 1);
    } else it.on = true;
    this.stuck.push({ ball: b, it, lift, n, lq, q: { x: 0, y: 0, z: 0, w: 1 }, up: true }); this.refit(b);
    b.squash = 0.12; this.emit('stick', { x: it.x, y: it.y, z: it.z, r: b.r }, this.stuck.filter((s) => s.ball === b).length);
  }
  // Món đang dính làm viên cát đổi tính: vịt thì nổi và không tan, bóng thì nảy, dép thì lướt. Dính nhiều món thì cộng cả hay lẫn dở.
  private refit(b: Body) { const on = (toy: string) => this.stuck.some((s) => s.ball === b && (s.it as Body).toy === toy); b.duck = on('vit'); b.bouncy = on('bong'); b.slick = on('dep'); }
  private haul() {
    for (const s of this.stuck) {
      const b = s.ball, a = { x: b.qx, y: b.qy, z: b.qz, w: b.qw }, l = s.lq, v = turn(a, s.n), R = b.r + s.lift, o = s.it, q = s.q;
      q.x = a.w * l.x + a.x * l.w + a.y * l.z - a.z * l.y; q.y = a.w * l.y - a.x * l.z + a.y * l.w + a.z * l.x; q.z = a.w * l.z + a.x * l.y - a.y * l.x + a.z * l.w; q.w = a.w * l.w - a.x * l.x - a.y * l.y - a.z * l.z;
      o.x = b.x + v.x * R; o.y = b.y + v.y * R; o.z = b.z + v.z * R; o.vx = b.vx; o.vy = b.vy; o.vz = b.vz;
      if (o instanceof Body) { o.qx = q.x; o.qy = q.y; o.qz = q.z; o.qw = q.w; if (o.toy === 'vit' && s.up && v.y < -0.5) this.emit('quack', o, 3); }   // mỗi vòng vịt bị đè một lần
      if (v.y < -0.5) s.up = false; else if (v.y > 0.5) s.up = true;
    }
  }
  // Lăn nhanh hơn sức cua chạy rồi va mạnh hoặc lao xuống nước thì nổ. Va nhẹ hơn thì rơi một món.
  // Sóng xô thì không tính, trừ viên vừa được vòi phun nhấc lên. Có cua cưỡi hay dính bóng cũng không nổ, để món đã chọn theo được xuống biển.
  private shock(b: Body, speed: number, hit: number) {
    if ((this.clock.phase === 'song' && b.jetT <= 0) || b.stickT > 0 || b.bouncy || this.crabs.some((c) => c.ride === b)) return; const l = this.stuck.filter((s) => s.ball === b); if (!l.length) return;
    if (speed > T.m_BurstSpeed && (hit > T.m_BurstHit || b.sub > 0.3)) this.blast(b, l); else if (hit > T.m_BurstHit) { b.stickT = 0.5; this.fling(l[l.length - 1], 0.5); }
  }
  private blast(b: Body, l: Stuck[]) {
    this.emit('blast', b, l.length); for (const s of l) this.fling(s, 1);
    b.vx *= 0.3; b.vz *= 0.3; b.vy = 3; b.r = Math.min(b.r, T.m_BurstRadius); b.setMass(); b.stickT = 1;
  }
  private fling(s: Stuck, power: number) {
    const b = s.ball, o = s.it, v = turn({ x: b.qx, y: b.qy, z: b.qz, w: b.qw }, s.n), a = Math.hypot(v.x, v.z) > 0.2 ? Math.atan2(v.z, v.x) : this.rand() * 6.28, up = Math.max(0.35, v.y), R = b.r + 0.5;
    this.stuck.splice(this.stuck.indexOf(s), 1); this.refit(b);
    o.x = b.x + Math.cos(a) * R * 0.8; o.z = b.z + Math.sin(a) * R * 0.8; o.y = Math.max(b.y + up * R, this.terrain.height(o.x, o.z) + 0.5); o.stickT = 1.2;
    o.vx = b.vx * 0.4 + Math.cos(a) * 5 * power; o.vz = b.vz * 0.4 + Math.sin(a) * 5 * power; o.vy = (5 + 3 * this.rand()) * (0.4 + 0.6 * power);
    if (!(o instanceof Body)) { o.on = false; o.cheer = 1.8; return; }
    this.phys.enable(o, true); if (o instanceof Crab) { this.knock(o, o.vx, o.vy, o.vz); return; }
    o.held = o.asleep = false; o.wx = 6 * this.rand(); o.wz = 6 * this.rand(); this.emit(power < 1 ? 'loose' : 'spill', o);
  }

  // ---------- Viên cát ----------
  private roll(b: Body, h: number) {
    if (b.squash > 0) b.squash = Math.max(0, b.squash - h * 1.2);
    b.grounded = b.y - b.r - this.terrain.height(b.x, b.z) < 0.12;
    if (!b.grounded) { b.air += h; return; }
    if (b.toy) { const k = Math.exp(-(b.toy === 'vit' ? 1.6 : 0.35) * h); b.vx *= k; b.vz *= k; b.wx *= k; b.wy *= k; b.wz *= k; b.air = 0; return; }
    if (b.air > 0.35) this.emit('landed', b, b.air); b.air = 0;
    const s = b.speed, w = this.marks.wet(b.x, b.z);
    if (w > 0.6) b.wet = Math.min(1, b.wet + 0.4 * s * h);
    const res = ((w > 0.5 && !(b.sub > 0.1 && this.crabs.some((c) => c.ride === b)) ? T.m_RollDragWet : T.m_RollDragDry) + s * 0.1) * (1 - 0.9 * b.sub) * (b.slick ? T.m_Slide : 1), k = s > 1e-5 ? Math.max(0, 1 - res * h / s) : 0;
    b.vx *= k; b.vy *= k; b.vz *= k; b.wx *= k; b.wz *= k; b.wy *= Math.exp(-2 * h);
    if (s < 0.15) return;
    const d = s * h;
    if (w < 0.5) { b.wet = Math.max(0, b.wet - 0.03 * d); if (b.r < T.m_BallMaxRadius) { const dr = T.m_GrowPerUnit * d * Math.max(0.12, 1 - b.r / T.m_BallMaxRadius); const was = b.r; b.r += dr; b.y += dr; if (b.by) for (const t of [T.m_StickSmall, T.m_StickMedium, T.m_StickBig]) if (was < t && b.r >= t) this.emit('ready', b); } }
    b.setMass(); b.trail += d; if (b.trail > b.r * 0.22) { b.trail = 0; this.marks.stamp(b.x, b.z, b.r * 0.62, 90 + 150 * Math.min(1, b.r)); }
  }
  private bounds(b: Body) {
    const m = 1.2;
    if (b.x < X0 + m) { b.x = X0 + m; b.vx = Math.abs(b.vx) * 0.4; } else if (b.x > X1 - m) { b.x = X1 - m; b.vx = -Math.abs(b.vx) * 0.4; }
    if (b.z < Z0 + m + 3) { b.vz += 0.2; if (b.z < Z0 + m) { b.z = Z0 + m; b.vz = Math.abs(b.vz); } } else if (b.z > Z1 - m) { b.z = Z1 - m; b.vz = -Math.abs(b.vz) * 0.4; }
    const g = this.terrain.height(b.x, b.z); if (b.y < g - 0.4) { b.y = g + b.r; b.vy = 0; }
  }

  // ---------- Cua con: chỉ nhìn, né và reo ----------
  private stepBabies(dt: number) {
    let joy = 0; for (const e of this.events) if (e.type === 'fall' || e.type === 'flat' || e.type === 'blast') joy = 1.6; else if (e.type === 'mount' || e.type === 'stick') joy = Math.max(joy, 0.7);
    const p = this.crabs[0], flee = this.clock.phase === 'rut' || this.clock.phase === 'song';
    for (const k of this.babies) {
      if (k.on) continue; k.stickT -= dt;
      if (joy && k.cheer <= 0) k.cheer = joy + k.seed * 0.5; k.cheer -= dt;
      let tx = k.hx - (flee ? 2.6 : 0) - k.x, tz = k.hz + (flee ? 4.6 : 0) - k.z, sp = Math.hypot(tx, tz) > 0.3 ? (flee ? 2.6 : 1.3) : 0;
      const show = flee ? undefined : this.stuck.find((s) => Math.hypot(s.ball.x - k.x, s.ball.z - k.z) < 11)?.ball;   // có viên đang dính đồ thì chạy theo xem, giữ một quãng
      if (show) { const dx = show.x - k.x, dz = show.z - k.z, d = Math.hypot(dx, dz) || 1; if (d > show.r + 3.2) { tx = dx; tz = dz; sp = 3.4; } else sp = 0; }
      for (const b of this.balls) {
        const dx = k.x - b.x, dz = k.z - b.z, d = Math.hypot(dx, dz) || 1, v = b.speed;
        if (b.held || v < 0.4 || d > b.r + 1.3 + Math.min(1.5, v * 0.25)) continue;
        tx = dx / d - dz / d * 0.5; tz = dz / d + dx / d * 0.5; sp = b.r >= T.m_StickSmall ? 3.2 : 5; if (k.vy === 0 && k.hop <= 0) { k.vy = 3.2; k.hop = 0.6; this.emit('eek', k); }
      }
      const l = Math.hypot(tx, tz) || 1, q = k.stickT > 0 && k.y > this.terrain.height(k.x, k.z) + 0.05 ? 0 : Math.min(1, 8 * dt); k.vx += (tx / l * sp - k.vx) * q; k.vz += (tz / l * sp - k.vz) * q; k.x += k.vx * dt; k.z += k.vz * dt; k.x = clamp(k.x, X0 + 2, X1 - 2); k.z = clamp(k.z, SHORE - 9, Z1 - 2); k.hop -= dt;
      const g = this.terrain.height(k.x, k.z); if (k.cheer > 0 && k.y <= g + 0.01) k.vy = 3 + k.seed;
      k.vy -= T.m_Gravity * dt; k.y += k.vy * dt; if (k.y < g) { k.y = g; k.vy = 0; } k.look = Math.atan2(p.x - k.x, p.z - k.z);
    }
  }
}
