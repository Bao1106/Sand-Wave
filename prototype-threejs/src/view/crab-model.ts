// Con dã tràng dựng từ khối cầu và ống, tự cử động theo trạng thái trong sim.
import * as THREE from 'three';

const SPH = new THREE.SphereGeometry(1, 20, 14);
const LOW = new THREE.SphereGeometry(1, 10, 8);
const mat = (c: number, o: THREE.MeshPhongMaterialParameters = {}) => new THREE.MeshPhongMaterial({ color: c, shininess: 34, specular: 0x333333, ...o });
const EYE = mat(0xffffff, { shininess: 90 }), PUP = mat(0x33262e, { shininess: 120, specular: 0x999999 }), MOUTH = mat(0x7a2f3a), BLUSH = mat(0xff8f86, { transparent: true, opacity: 0.75 });
const GLINT = new THREE.MeshBasicMaterial({ color: 0xffffff });

export const COLORS = [
  { main: 0xff9a5c, dark: 0xe8763c, belly: 0xffd3a8 },
  { main: 0x66c7a4, dark: 0x3e9f7f, belly: 0xc4f1dc },
  { main: 0xf6838f, dark: 0xd95a6c, belly: 0xffcdd0 },
  { main: 0x9d8fe6, dark: 0x7463c4, belly: 0xdcd5ff },
  { main: 0xf8cd52, dark: 0xd9a427, belly: 0xffefb8 },
];

function ball(m: THREE.Material, sx: number, sy: number, sz: number, x: number, y: number, z: number, parent: THREE.Object3D, geo: THREE.BufferGeometry = SPH) {
  const o = new THREE.Mesh(geo, m); o.scale.set(sx, sy, sz); o.position.set(x, y, z); o.castShadow = true; parent.add(o); return o;
}
const UP = new THREE.Vector3(0, 1, 0), V = new THREE.Vector3();
const TUBE = new THREE.CylinderGeometry(1, 0.8, 1, 7);
function limb(m: THREE.Material, parent: THREE.Object3D) { const o = new THREE.Mesh(TUBE, m); o.castShadow = true; parent.add(o); return o; }
function stretch(o: THREE.Mesh, ax: number, ay: number, az: number, bx: number, by: number, bz: number, r: number) {
  V.set(bx - ax, by - ay, bz - az); const l = V.length() || 1e-3;
  o.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2); o.scale.set(r, l, r); o.quaternion.setFromUnitVectors(UP, V.divideScalar(l));
}

export interface Pose { mode: string; speed: number; yaw: number; t: number; lookX: number; lookY: number; air?: boolean; pushing?: boolean; carry?: boolean; umbrella?: boolean; wave?: boolean; dig?: boolean; happy?: boolean; balance?: number; tilt?: number; heave?: boolean; snap?: number }
interface Eye { g: THREE.Group; e: THREE.Group; p: THREE.Group; lid: THREE.Mesh; s: number }
interface Leg { s: number; i: number; a: THREE.Mesh; b: THREE.Mesh }
interface Claw { g: THREE.Group; arm: THREE.Mesh; f1: THREE.Mesh; f2: THREE.Mesh; s: number; x: number; y: number; z: number }
export class CrabModel {
  root: THREE.Group; body: THREE.Group; mouth: THREE.Mesh; eyes: Eye[]; legs: Leg[]; claws: Claw[];
  yaw: number; phase: number; blink: number; sq: number; spin: number; want = 0; side = 0;
  constructor(col: { main: number; dark: number; belly: number }) {
    const main = mat(col.main), dark = mat(col.dark), belly = mat(col.belly);
    this.root = new THREE.Group(); this.body = new THREE.Group(); this.root.add(this.body);
    ball(main, 0.52, 0.4, 0.42, 0, 0, 0, this.body);
    ball(belly, 0.42, 0.27, 0.3, 0, -0.1, 0.17, this.body);
    ball(BLUSH, 0.075, 0.05, 0.03, -0.3, 0.02, 0.36, this.body, LOW); ball(BLUSH, 0.075, 0.05, 0.03, 0.3, 0.02, 0.36, this.body, LOW);
    this.mouth = ball(MOUTH, 0.08, 0.03, 0.04, 0, 0.0, 0.42, this.body, LOW);
    this.eyes = [];
    for (const s of [-1, 1]) {
      const g = new THREE.Group(); g.position.set(0.19 * s, 0.32, 0.1); this.body.add(g);
      const st = limb(dark, g); stretch(st, 0, -0.05, 0, 0.02 * s, 0.24, 0, 0.055);
      const e = new THREE.Group(); e.position.set(0.02 * s, 0.34, 0); g.add(e);
      ball(EYE, 0.17, 0.18, 0.16, 0, 0, 0, e);
      const p = new THREE.Group(); e.add(p);
      ball(PUP, 0.095, 0.115, 0.05, -0.02 * s, 0, 0.125, p, SPH); ball(GLINT, 0.032, 0.032, 0.02, 0.03 - 0.02 * s, 0.05, 0.168, p, LOW);
      const lid = ball(main, 0.18, 0.19, 0.17, 0, 0, -0.012, e); lid.visible = false;
      this.eyes.push({ g, e, p, lid, s });
    }
    this.legs = [];
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) this.legs.push({ s, i, a: limb(dark, this.body), b: limb(dark, this.body) });
    this.claws = [];
    for (const s of [-1, 1]) {
      const g = new THREE.Group(); this.body.add(g);
      const arm = limb(dark, this.body);
      ball(main, 0.17, 0.2, 0.13, 0, 0.08, 0, g);
      const f1 = ball(main, 0.075, 0.15, 0.08, 0.085, 0.27, 0, g, LOW), f2 = ball(main, 0.075, 0.15, 0.08, -0.085, 0.27, 0, g, LOW);
      f1.rotation.z = 0.25; f2.rotation.z = -0.25;
      this.claws.push({ g, arm, f1, f2, s, x: 0.5 * s, y: 0.1, z: 0.25 });
    }
    this.yaw = 0; this.phase = 0; this.blink = 1 + Math.random() * 3; this.sq = 1; this.spin = 0;
  }
  update(dt: number, p: Pose) {
    const t = p.t, k = 1 - Math.exp(-12 * dt);
    let d = p.yaw - this.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); this.yaw += d * k; this.root.rotation.y = this.yaw;
    this.phase += p.speed * dt * 3.6;
    const run = Math.min(1, p.speed / 3), bob = Math.abs(Math.sin(this.phase)) * 0.07 * run;
    let sy = 1 + Math.sin(t * 2.3) * 0.018, y = bob;
    if (p.air) sy = 1.1; if (p.mode === 'nam') { sy = 0.78; y = -0.1; }
    if (p.mode === 'det') { sy = 0.13; y = -0.34; }
    this.sq += (sy - this.sq) * (p.mode === 'det' ? 0.6 : k);
    const w = p.mode === 'det' ? 1.45 : 1 / Math.sqrt(this.sq); this.body.scale.set(w, this.sq, w); this.body.position.y += (y - this.body.position.y) * (p.mode === 'det' ? 0.6 : k);
    if (p.mode === 'nga') { this.spin += dt * 11; this.body.rotation.x = this.spin; this.body.rotation.z = Math.sin(this.spin * 0.7) * 0.6; }
    else { this.spin = 0; this.body.rotation.x += ((p.pushing ? 0.22 : 0) - this.body.rotation.x) * k; this.body.rotation.z += (Math.sin(this.phase) * 0.06 * run + (p.tilt || 0) - this.body.rotation.z) * k; if (Math.abs(this.body.rotation.x) > 3.2) this.body.rotation.x = 0; }
    this.blink -= dt; if (this.blink < 0) this.blink = 2 + Math.random() * 3.5;
    const shut = this.blink < 0.12 || p.mode === 'nam' || !!p.happy || !!p.heave;
    this.body.position.x = p.heave ? Math.sin(t * 60) * 0.022 : 0;
    for (const e of this.eyes) {
      e.lid.visible = shut; e.p.visible = !shut;
      e.g.rotation.z = -Math.sin(this.phase + e.s) * 0.1 * run + Math.sin(t * 1.4 + e.s) * 0.03 - e.s * (p.mode === 'nga' ? 0.5 : 0.06);
      e.p.rotation.y += (p.lookX - e.p.rotation.y) * k; e.p.rotation.x += (p.lookY - e.p.rotation.x) * k;
      if (p.mode === 'nga') e.p.rotation.z += dt * 14; else e.p.rotation.z = 0;
    }
    const o = p.mode === 'nga' || p.happy || p.air ? 0.085 : p.speed > 3 ? 0.045 : 0.026;
    this.mouth.scale.y += (o - this.mouth.scale.y) * k;
    for (const l of this.legs) {
      const a = this.phase + l.i * 2.1 + (l.s > 0 ? Math.PI : 0), lift = Math.max(0, Math.sin(a)) * 0.16 * run + (p.mode === 'nga' ? 0.25 + 0.15 * Math.sin(t * 25 + l.i) : 0) + (p.air ? 0.1 : 0);
      const sw = Math.cos(a) * 0.14 * run, z = (l.i - 1) * 0.24 - 0.04, ex = l.s * (0.64 + 0.05 * (1 - Math.abs(l.i - 1)));
      const kx = l.s * 0.62, ky = -0.02 + lift * 0.6, fx = ex + l.s * 0.08 + sw, fy = -0.42 / Math.max(0.5, this.sq) + lift - bob;
      stretch(l.a, l.s * 0.36, -0.12, z * 0.7, kx, ky, z, 0.062); stretch(l.b, kx, ky, z, fx, fy, z * 1.15, 0.05);
    }
    for (const c of this.claws) {
      let x = 0.6 * c.s, y = 0.02 + Math.sin(this.phase + c.s) * 0.05 * run, z = 0.3, r = -0.35 * c.s;
      if (p.pushing) { x = 0.34 * c.s; y = 0.12 + Math.sin(this.phase + c.s * 1.5) * 0.12; z = 0.5; r = 0; }
      if (p.carry) { x = 0.36 * c.s; y = 0.62; z = 0.05; r = 0.1 * c.s; }
      if (p.air || p.mode === 'nga' || p.happy) { x = 0.68 * c.s; y = 0.45 + Math.sin(t * 16 + c.s) * 0.06; z = 0.1; r = -0.5 * c.s; }
      if (p.balance) { x = 0.8 * c.s; y = 0.2 + p.balance * c.s * 0.35; z = 0.05; r = -0.9 * c.s; }
      if (p.umbrella) { x = 0.1 * c.s; y = 0.72 + 0.09 * c.s; z = -0.14; r = 0; }
      if (p.wave) { x = 0.6 * c.s; y = 0.6; z = 0.15; r = Math.sin(t * 13) * 0.45 - 0.15 * c.s; }
      if (p.dig) { x = 0.3 * c.s; y = -0.22 + Math.sin(t * 26 + c.s * 1.57) * 0.16; z = 0.45; r = Math.PI * 0.8; }
      if (p.heave) { x = 0.36 * c.s; y = -0.02 + Math.sin(t * 60 + c.s) * 0.02; z = 0.52; r = 0; }
      if (p.snap) { x = 0.26 * c.s; y = 0.14; z = 0.62; r = 0; }
      c.x += (x - c.x) * k * 1.3; c.y += (y - c.y) * k * 1.3; c.z += (z - c.z) * k * 1.3;
      c.g.position.set(c.x, c.y, c.z); c.g.rotation.z += (r - c.g.rotation.z) * k;
      const pinch = p.snap ? 0.08 - 0.3 * Math.cos(p.snap * Math.PI * 4) : Math.max(0, Math.sin(t * 2.2 + c.s)) ** 8 * 0.18;   // kẹp hụt: há ra kẹp vào hai lần c.f1.rotation.z = 0.25 - pinch; c.f2.rotation.z = -0.25 + pinch;
      stretch(c.arm, 0.38 * c.s, 0.0, 0.2, c.x, c.y - 0.05, c.z, 0.07);
    }
  }
}
