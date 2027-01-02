// Dữ liệu thuần của một vật. Lớp vật lý chép vị trí thật vào đây sau mỗi bước.
import type { Terrain, Vec } from './terrain.ts';
import { T } from '../tuning.ts';
export const CRAB_R = 0.42, CRAB_M = 2;
let nextId = 1;
export class Body {
  readonly id = nextId++;
  readonly kind: 'ball' | 'crab' | 'raft'; readonly toy: '' | 'bong' | 'vit' | 'dep' | 'o' | 'dieu'; r: number; m = 1;
  x: number; y: number; z: number; vx = 0; vy = 0; vz = 0; wx = 0; wy = 0; wz = 0; qx = 0; qy = 0; qz = 0; qw = 1;
  px: number; py: number; pz: number;                    // vị trí bước trước, để vẽ mượt giữa hai bước
  asleep = false; parked = false; grounded = false; held = false;
  squash = 0; wet = 0; air = 0; sub = 0; trail = 0; throwT = 0; thrower: Crab | null = null; still = 0; tunnelT = 0; stickT = 0; jetT = 0; crestT = 0; hop = 0; pump = false; by: Crab | null = null; hidden = false;
  duck = false; bouncy = false; slick = false;   // viên đang dính vịt, bóng, dép thì đổi tính
  // Gạch trong tường: nhớ tối đa hai viên đỡ nó.
  brick = false; supA: Body | null = null; supB: Body | null = null; strain = 0; pull = 0; loose = 0; load = 0;
  constructor(kind: 'ball' | 'crab' | 'raft', x: number, y: number, z: number, r: number, toy: '' | 'bong' | 'vit' | 'dep' | 'o' | 'dieu' = '') {
    this.kind = kind; this.toy = toy; this.r = r; this.x = this.px = x; this.y = this.py = y; this.z = this.pz = z; this.setMass();
  }
  // Không tính theo thể tích: viên to đúng thể tích sẽ nặng gấp 64 lần viên nhỏ và không ai đẩy nổi.
  setMass() { this.m = this.kind === 'crab' ? CRAB_M : this.toy === 'dep' ? 5 : this.toy ? 0.6 : T.m_BallMass * 3 * Math.pow(2 * this.r, T.m_BallMassPower); }
  get speed() { return Math.hypot(this.vx, this.vy, this.vz); }
}
export type CrabState = 'di' | 'nga' | 'det' | 'chui' | 'dinh';
export interface Hole { x: number; z: number; y: number; pair: Hole | null; age: number; jet: number; vent?: boolean }   // jet: độ chênh nước đang đẩy ra ở miệng này, 0 là không phun. vent: lỗ phun có sẵn trên đảo, không ai lấp
export class Crab extends Body {
  input = { x: 0, z: 0, jump: false, grab: false, wave: false, rest: false, dig: false };
  dirX = 0; dirZ = -1; state: CrabState = 'di'; timer = 0; grace = 0;
  pushing: Body | null = null; pnx = 0; pnz = 0; pf = 0; pgap = 0;
  ride: Body | null = null; ox = 0; oz = 0; ovx = 0; ovz = 0; lvx = 0; lvz = 0; remount = 0;
  carry: Body | null = null; ballast: Body | null = null; coyote = 0; jumpBuf = 0; waveT = 0; idle = 0; rest = false; digT = 0; dug = false; exit: Hole | null = null; bumps = 0; pitT = 0; on: Body | null = null;
  // ballast: viên cát nhỏ buộc dưới dây diều
  snapT = 0; heaveT = 0; heave: Body | null = null;   // bấm nhặt mà không được: kẹp hụt, hoặc gồng với món quá nặng
  constructor(x: number, y: number, z: number) { super('crab', x, y, z, CRAB_R); }
}
export interface Baby { x: number; y: number; z: number; hx: number; hz: number; size: number; vx: number; vy: number; vz: number; hop: number; look: number; cheer: number; seed: number; on: boolean; stickT: number }
// Một món đang dính trên viên cát: hướng tính theo viên cát, và góc xoay hiện giờ.
export interface Stuck { ball: Body; it: Body | Baby; lift: number; n: Vec; lq: Quat; q: Quat; up: boolean }
export interface Quat { x: number; y: number; z: number; w: number }
export interface GameEvent { type: string; x: number; y: number; z: number; r: number; power: number; id: number }

// Những gì luật chơi cần từ thư viện vật lý. Bản thử dùng Rapier, bản Unity sẽ dùng Rigidbody.
export interface PhysicsPort {
  add(b: Body): void;
  clear(): void;
  enable(b: Body, on: boolean): void;
  step(bodies: Body[], h: number): void;
  // Có gì ngay dưới chân không: trả về độ dốc (ny) của chỗ đứng, hoặc 0 nếu đang ở trên không.
  footing(b: Body): { ny: number; on: Body | null };
  terrainChanged(t: Terrain): void;
}
