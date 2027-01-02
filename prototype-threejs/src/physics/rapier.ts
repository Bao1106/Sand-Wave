// Cầu nối giữa luật chơi và Rapier. Bản Unity chỉ cần thay file này.
import RAPIER from '@dimforge/rapier3d-compat';
import { T } from '../tuning.ts';
import { BUCKET, NX, NZ, X0, X1, Z0, Z1 } from '../rules/terrain.ts';
import type { Terrain } from '../rules/terrain.ts';
import type { Body, PhysicsPort } from '../rules/body.ts';

interface Rec { rb: RAPIER.RigidBody; col: RAPIER.Collider; r: number; m: number; x: number; y: number; z: number; vx: number; vy: number; vz: number; wx: number; wy: number; wz: number; sleep: boolean; parked: boolean; e: number }
export class RapierPhysics implements PhysicsPort {
  static async create() { await RAPIER.init(); return new RapierPhysics(); }
  private world = new RAPIER.World({ x: 0, y: -T.m_Gravity, z: 0 }); private recs = new Map<Body, Rec>(); private ground: RAPIER.Collider | null = null; private rocks: RAPIER.Collider[] = [];
  private back = new Map<number, Body>(); private ray = new RAPIER.Ray({ x: 0, y: 0, z: 0 }, { x: 0, y: -1, z: 0 });

  add(b: Body) {
    const crab = b.kind === 'crab', raft = b.kind === 'raft', d = RAPIER.RigidBodyDesc.dynamic().setTranslation(b.x, b.y, b.z).setRotation({ x: b.qx, y: b.qy, z: b.qz, w: b.qw }).setCcdEnabled(!crab);
    if (crab) d.lockRotations().setCanSleep(false);
    const rb = this.world.createRigidBody(d);
    // Cua không ma sát: chân cua là lực do luật chơi đặt, nên thân cua phải trượt êm qua viên cát.
    const cd = (raft ? RAPIER.ColliderDesc.roundCuboid(1.45, 0.08, 0.55, 0.1) : RAPIER.ColliderDesc.ball(b.r)).setMass(b.m).setRestitution(crab || raft ? 0 : b.toy === 'bong' ? 0.72 : b.toy ? 0.3 : T.m_BallBounce).setFriction(crab ? 0 : 0.9);
    cd.setFrictionCombineRule(crab ? RAPIER.CoefficientCombineRule.Min : RAPIER.CoefficientCombineRule.Average).setRestitutionCombineRule(crab ? RAPIER.CoefficientCombineRule.Min : RAPIER.CoefficientCombineRule.Max);
    this.back.set(rb.handle, b);
    this.recs.set(b, { rb, col: this.world.createCollider(cd, rb), r: b.r, m: b.m, x: b.x, y: b.y, z: b.z, vx: 0, vy: 0, vz: 0, wx: 0, wy: 0, wz: 0, sleep: b.asleep, parked: false, e: T.m_BallBounce });
  }
  clear() { for (const r of this.recs.values()) this.world.removeRigidBody(r.rb); this.recs.clear(); this.back.clear(); }
  enable(b: Body, on: boolean) { const r = this.recs.get(b); if (r) { r.rb.setEnabled(on); r.x = NaN; if (on && b.kind !== 'crab') r.rb.setRotation({ x: b.qx, y: b.qy, z: b.qz, w: b.qw }, true); } }
  terrainChanged(t: Terrain) {

    if (this.ground) this.world.removeCollider(this.ground, true);
    const h = new Float32Array((NX + 1) * (NZ + 1)); for (let i = 0; i <= NX; i++) for (let j = 0; j <= NZ; j++) h[i * (NZ + 1) + j] = t.h[j * (NX + 1) + i];
    const d = RAPIER.ColliderDesc.heightfield(NZ, NX, h, { x: X1 - X0, y: 1, z: Z1 - Z0 }, RAPIER.HeightFieldFlags.FIX_INTERNAL_EDGES).setTranslation((X0 + X1) / 2, 0, (Z0 + Z1) / 2).setFriction(0.9).setRestitution(0);
    this.ground = this.world.createCollider(d);
    if (!this.rocks.length) {
      const y = t.height(BUCKET.x, BUCKET.z) - 0.4, add = (d: RAPIER.ColliderDesc) => this.rocks.push(this.world.createCollider(d.setFriction(0.9)));
      add(RAPIER.ColliderDesc.cylinder(BUCKET.top / 2, BUCKET.r - 0.1).setTranslation(BUCKET.x, y + BUCKET.top / 2, BUCKET.z));
      for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; add(RAPIER.ColliderDesc.cuboid(0.09, BUCKET.rim / 2, 0.4).setTranslation(BUCKET.x + Math.cos(a) * BUCKET.r, y + BUCKET.rim / 2, BUCKET.z + Math.sin(a) * BUCKET.r).setRotation({ x: 0, y: Math.sin(-a / 2), z: 0, w: Math.cos(-a / 2) })); }
    }
    if (this.rocks.length < 20) for (const k of t.rocks) this.rocks.push(this.world.createCollider(RAPIER.ColliderDesc.ball(k.r).setTranslation(k.x, k.y, k.z).setFriction(0.9)));
  }
  step(bodies: Body[], h: number) {
    this.world.gravity = { x: 0, y: -T.m_Gravity, z: 0 }; this.world.timestep = h;
    for (const b of bodies) {
      const r = this.recs.get(b)!;
      if (b.parked !== r.parked) { r.parked = b.parked; r.rb.setBodyType(b.parked ? RAPIER.RigidBodyType.Fixed : RAPIER.RigidBodyType.Dynamic, true); r.x = b.parked ? r.x : NaN; r.sleep = false; }
      if (b.kind === 'ball' && Math.abs(b.r - r.r) > r.r * 0.01) { r.col.setRadius(b.r); r.r = b.r; }
      const e = b.bouncy ? T.m_Bounce : T.m_BallBounce; if (b.kind === 'ball' && !b.toy && e !== r.e) { r.col.setRestitution(e); r.e = e; }
      if (Math.abs(b.m - r.m) > r.m * 0.01) { r.col.setMass(b.m); r.m = b.m; }
      if (b.x !== r.x || b.y !== r.y || b.z !== r.z) { r.rb.setTranslation(b, true); r.x = b.x; r.y = b.y; r.z = b.z; }   // kể cả gạch đứng yên: vừa đặt xuống là phải có khối thật ở đó
      if (b.asleep) continue;
      if (r.sleep) r.rb.wakeUp();
      if (b.vx !== r.vx || b.vy !== r.vy || b.vz !== r.vz) r.rb.setLinvel({ x: b.vx, y: b.vy, z: b.vz }, true);
      if (b.kind !== 'crab' && (b.wx !== r.wx || b.wy !== r.wy || b.wz !== r.wz)) r.rb.setAngvel({ x: b.wx, y: b.wy, z: b.wz }, true);
    }
    this.world.step();
    for (const b of bodies) {
      if (b.parked) continue;
      const r = this.recs.get(b)!, rb = r.rb; if (b.sub > 0.2 && rb.isSleeping()) rb.wakeUp(); r.sleep = b.asleep = rb.isSleeping();
      if (b.asleep) { b.vx = b.vy = b.vz = b.wx = b.wy = b.wz = 0; r.vx = r.vy = r.vz = r.wx = r.wy = r.wz = 0; continue; }
      const p = rb.translation(), v = rb.linvel(); b.x = r.x = p.x; b.y = r.y = p.y; b.z = r.z = p.z; b.vx = r.vx = v.x; b.vy = r.vy = v.y; b.vz = r.vz = v.z;
      if (b.kind !== 'crab') { const w = rb.angvel(), q = rb.rotation(); b.wx = r.wx = w.x; b.wy = r.wy = w.y; b.wz = r.wz = w.z; b.qx = q.x; b.qy = q.y; b.qz = q.z; b.qw = q.w; }
    }
  }
  private none = { ny: 0, on: null }; private foot: { ny: number; on: Body | null } = { ny: 0, on: null };
  footing(b: Body): { ny: number; on: Body | null } {
    const o = this.ray.origin; o.x = b.x; o.y = b.y; o.z = b.z;
    const none = this.none, hit = this.world.castRayAndGetNormal(this.ray, (b.r + 0.07) / 0.45, true, undefined, undefined, undefined, this.recs.get(b)!.rb);
    if (!hit) return none; const n = hit.normal.y, p = hit.collider.parent(); this.foot.ny = hit.timeOfImpact * n <= b.r + 0.07 ? n : 0; this.foot.on = p ? this.back.get(p.handle) ?? null : null; return this.foot;
  }
}
