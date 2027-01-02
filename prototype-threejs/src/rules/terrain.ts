// Hình bãi biển, giữ trong một lưới độ cao. Biển ở phía z âm, cồn cát ở phía z dương.
// Vật lý, nước, hình vẽ đều đọc cùng lưới này, nên đào một hố là mọi thứ cùng thấy.
export const X0 = -22, X1 = 22, Z0 = -44, Z1 = 26, CELL = 0.25;
export const NX = (X1 - X0) / CELL, NZ = (Z1 - Z0) / CELL;
export const SHORE = -8;        // nơi mặt cát cao bằng mặt biển lúc êm
export const SEAWEED_Z = 7.6;   // vạch rong biển, sóng không vượt qua
export const DUNE = { x: -8.5, z: 13, r: 11.5, h: 5.2 };
export const BAY = { x: 6.5, z: 1.8, r: 4.7, gap: 2.5 }; // sân trũng sau cửa vịnh, khe rộng 5 đơn vị
// Hòn đảo ngoài khơi. top là mặt đảo. Hai lỗ phun nằm hai bên, chồng đá phía sau, con diều mắc ở giữa phía trên.
export const ISLE = { x: 5, z: -30, r: 8, top: 1.2, vents: [[-1.7, 0.5], [1.7, 0.5]], cairn: -2.1, kite: { x: 5, y: 6.2, z: -29.6 } };
// Cái xô đầy cát: đứng lên được, ném đồ vào được. top là mặt cát trong xô, rim là miệng xô.
export const BUCKET = { x: 17, z: 14.5, r: 2.05, top: 2.5, rim: 3.35 };
export interface Rock { x: number; y: number; z: number; r: number }
export interface Vec { x: number; y: number; z: number }

export const HOLE_R = 0.82, HOLE_D = 1.15;
const smooth = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const bump = (d2: number) => Math.exp(-d2);

// Đang ở trên đảo tới mức nào: 0 là ngoài biển, 1 là giữa đảo. Phía quay vào bờ thoải hơn để đẩy viên cát lên được.
export const isle = (x: number, z: number) => smooth(ISLE.r, 2.8, Math.hypot(x - ISLE.x, (z - ISLE.z) * (z > ISLE.z ? 0.52 : 1)));

function shape(x: number, z: number): number {
  const t = z - SHORE; let h = t > 0 ? 0.072 * t : Math.max(-2.2, 0.115 * t);
  // Cửa vịnh: gờ cát ôm quanh sân trũng, hở về phía biển.
  const bx = x - BAY.x, bz = z - BAY.z, d = Math.hypot(bx, bz);
  h += (0.12 - h) * smooth(4.3, 2.6, d);
  const open = bz < 0 ? smooth(BAY.gap - 0.1, BAY.gap + 0.9, Math.abs(bx)) : 1;
  h += 1.35 * bump(((d - BAY.r) / 0.95) ** 2) * open;
  const u = Math.hypot(x - DUNE.x, z - DUNE.z) / DUNE.r;
  if (u < 1) { const s = 1 - u; h += DUNE.h * s * s * (3 - 2 * s); }
  h += 0.55 * bump(((x + 7) / 2.6) ** 2 + ((z + 0.2) / 1.25) ** 2);    // gờ bật dưới chân cồn
  h -= 0.8 * bump(((x - 12) / 2.8) ** 2 + ((z - 11) / 2.8) ** 2);       // lòng chảo gom viên cát
  h += 0.06 * Math.sin(0.7 * x + 1) * Math.sin(0.55 * z);
  const sx = Math.abs(x) - 15; if (sx > 0) h += 0.085 * sx * sx * smooth(-20, -10, z);   // ra xa thì hai bên cũng là biển
  const sz = z - 20; if (sz > 0) h += 0.1 * sz * sz;
  h += (ISLE.top - h) * isle(x, z);
  for (const [a, b] of ISLE.vents) h -= 0.35 * bump(((x - ISLE.x - a) ** 2 + (z - ISLE.z - b) ** 2) / 2.2);   // trũng quanh lỗ phun, viên cát tới gần là tự lăn vào
  return h;
}

export class Terrain {
  readonly h = new Float32Array((NX + 1) * (NZ + 1));
  private readonly base = new Float32Array((NX + 1) * (NZ + 1)); readonly rocks: Rock[] = [];
  version = 0;
  constructor() {
    for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) this.h[j * (NX + 1) + i] = shape(X0 + i * CELL, Z0 + j * CELL);
    this.base.set(this.h);
    for (const s of [-1, 1]) for (const [ox, oz, r] of [[3.75, -3.35, 1.0], [4.9, -2.6, 0.75], [3.6, -4.5, 0.6]]) {
      const x = BAY.x + s * ox, z = BAY.z + oz; this.rocks.push({ x, z, r, y: this.height(x, z) + r * 0.25 });
    }
    let y = this.height(ISLE.x, ISLE.z + ISLE.cairn) - 0.25; for (const r of [1.05, 0.82, 0.62, 0.45]) { y += r * 0.88; this.rocks.push({ x: ISLE.x + 0.12 * Math.sin(r * 40), z: ISLE.z + ISLE.cairn, r, y }); y += r * 0.88; }
  }
  // Đào hố: lõm lưới độ cao xuống, thêm một vành cát nhỏ quanh miệng. Lấp hố thì trả về như cũ.
  setHoles(holes: { x: number; z: number }[]) {
    this.h.set(this.base); this.version++;
    for (const o of holes) for (let j = Math.floor((o.z - 1.4 - Z0) / CELL); j <= (o.z + 1.4 - Z0) / CELL; j++) for (let i = Math.floor((o.x - 1.4 - X0) / CELL); i <= (o.x + 1.4 - X0) / CELL; i++) {
      if (i < 0 || j < 0 || i > NX || j > NZ) continue; const d = Math.hypot(X0 + i * CELL - o.x, Z0 + j * CELL - o.z);
      this.h[j * (NX + 1) + i] += 0.13 * bump(((d - 0.92) / 0.22) ** 2) - HOLE_D * smooth(HOLE_R, 0.22, d);
    }
  }
  height(x: number, z: number): number {
    const fx = Math.min(NX - 1e-3, Math.max(0, (x - X0) / CELL)), fz = Math.min(NZ - 1e-3, Math.max(0, (z - Z0) / CELL));
    const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * (NX + 1) + i, h = this.h;
    return (h[k] * (1 - u) + h[k + 1] * u) * (1 - v) + (h[k + NX + 1] * (1 - u) + h[k + NX + 2] * u) * v;
  }
  normal(x: number, z: number, out: Vec): Vec {
    const e = 0.2, gx = (this.height(x + e, z) - this.height(x - e, z)) / (2 * e), gz = (this.height(x, z + e) - this.height(x, z - e)) / (2 * e);
    const l = 1 / Math.sqrt(gx * gx + 1 + gz * gz); out.x = -gx * l; out.y = l; out.z = -gz * l; return out;
  }
}

// Lớp dấu vết để nhìn và để biết chỗ nào ướt. R = vệt lăn, G = độ ướt.
export const MAP = 512;
export class Marks {
  readonly data = new Uint8Array(MAP * MAP * 4); private readonly base = new Uint8Array(MAP * MAP);
  private row = 0; private wrow = 0;
  constructor(t: Terrain) {
    for (let j = 0; j < MAP; j++) for (let i = 0; i < MAP; i++) {
      const h = t.height(X0 + (i + 0.5) / MAP * (X1 - X0), Z0 + (j + 0.5) / MAP * (Z1 - Z0)), k = (j * MAP + i) * 4;
      this.data[k + 1] = this.base[j * MAP + i] = 255 * Math.min(1, Math.max(0, 1 - (h - 0.05) / 0.35)); this.data[k + 3] = 255;
    }
  }
  wet(x: number, z: number): number {
    const i = ((x - X0) / (X1 - X0) * MAP) | 0, j = ((z - Z0) / (Z1 - Z0) * MAP) | 0;
    return i < 0 || j < 0 || i >= MAP || j >= MAP ? 0 : this.data[(j * MAP + i) * 4 + 1] / 255;
  }
  stamp(x: number, z: number, r: number, v: number) {
    const sx = MAP / (X1 - X0), sz = MAP / (Z1 - Z0), ci = (x - X0) * sx, cj = (z - Z0) * sz, ri = r * sx, rj = r * sz;
    const i0 = Math.max(0, Math.floor(ci - ri)), i1 = Math.min(MAP - 1, Math.ceil(ci + ri)), j0 = Math.max(0, Math.floor(cj - rj)), j1 = Math.min(MAP - 1, Math.ceil(cj + rj));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const u = (i + 0.5 - ci) / ri, w = (j + 0.5 - cj) / rj, q = 1 - u * u - w * w; if (q <= 0) continue;
      const k = (j * MAP + i) * 4, t = v * Math.min(1, q * 1.6); if (t > this.data[k]) this.data[k] = t;
    }
  }
  // B = lòng hố, chỉ để tô tối.
  setHoles(holes: { x: number; z: number }[]) {
    for (let k = 2; k < this.data.length; k += 4) this.data[k] = 0;
    const sx = MAP / (X1 - X0), sz = MAP / (Z1 - Z0);
    for (const o of holes) for (let j = Math.floor((o.z - 0.85 - Z0) * sz); j < (o.z + 0.85 - Z0) * sz; j++) for (let i = Math.floor((o.x - 0.85 - X0) * sx); i < (o.x + 0.85 - X0) * sx; i++) {
      if (i < 0 || j < 0 || i >= MAP || j >= MAP) continue; const d = Math.hypot((i + 0.5) / sx + X0 - o.x, (j + 0.5) / sz + Z0 - o.z); this.data[(j * MAP + i) * 4 + 2] = 255 * smooth(0.8, 0.42, d);
    }
  }
  // Có nước thì ướt ngay và mất vệt, hết nước thì khô dần. Quét cả bãi trong nửa giây.
  soak(depth: (x: number, z: number) => number, drySeconds: number) {
    const rows = 20, dry = Math.max(1, Math.round(255 / drySeconds * (MAP / rows) * 0.02));
    for (let n = 0; n < rows; n++) {
      const j = this.wrow, z = Z0 + (j + 0.5) / MAP * (Z1 - Z0); this.wrow = (this.wrow + 1) % MAP; if (z > 12) continue;
      for (let i = 0; i < MAP; i++) { const k = (j * MAP + i) * 4, d = depth(X0 + (i + 0.5) / MAP * (X1 - X0), z); if (d > 0) { this.data[k + 1] = 255; this.data[k] = this.data[k] * 0.6; } else { const v = this.data[k + 1] - dry, b = this.base[j * MAP + i]; this.data[k + 1] = v < b ? b : v; } }
    }
  }
  // Mỗi bước làm mờ vài hàng, vệt mất dần sau khoảng hai phút.
  fade() {
    for (let n = 0; n < 7; n++) {
      const o = this.row * MAP * 4;
      for (let i = 0; i < MAP; i++) { const v = this.data[o + i * 4]; if (v > 0) this.data[o + i * 4] = v - 1 - (v >> 6); }
      this.row = (this.row + 1) % MAP;
    }
  }
}
