// Nước nông trên lưới ô vuông: mỗi ô có độ cao đáy và độ sâu, vận tốc nằm ở cạnh giữa hai ô.
// Tường và viên cát đậu chỉ là chỗ đáy cao lên, nên nước tự vòng, tự tràn, tự đọng.
import { T } from '../tuning.ts';
import { ISLE, X0, X1, Z0 } from './terrain.ts';
import type { Terrain } from './terrain.ts';
export const WC = 0.5, WX = (X1 - X0) / WC, WZ = (12 - Z0) / WC, WZ1 = Z0 + WZ * WC;
export const WG = 15;   // trọng lực của riêng nước, không theo thanh chỉnh: sóng chạy nhanh bằng căn của WG nhân độ sâu
const DRY = 0.012, OPEN = (-25 - Z0) / WC, SIDE = (-33 - Z0) / WC;   // số hàng biển khơi, nơi sóng lướt được đặt sẵn
// Ô này theo sóng đặt sẵn chặt cỡ nào: 1 là theo hẳn, lại gần đảo thì nhạt dần về 0 để nước tự chảy quanh đảo.
const LEAD = Float32Array.from({ length: OPEN * WX }, (_, k) => { const v = Math.min(1, Math.max(0, (Math.hypot(X0 + (k % WX) * WC - ISLE.x, Z0 + ((k / WX) | 0) * WC - ISLE.z) - 8.5) / 6)); return k < WX * 4 || v === 1 ? 1 : 0.3 * v * v; });
export class Water {
  readonly bed = new Float32Array(WX * WZ); readonly floor = new Float32Array(WX * WZ); readonly surf = new Float32Array(WX * WZ); readonly depth = new Float32Array(WX * WZ); readonly foam = new Float32Array(WX * WZ);
  readonly u = new Float32Array((WX + 1) * WZ); readonly w = new Float32Array(WX * (WZ + 1));
  private pit = new Uint8Array(WX * WZ);   // ô nằm trong lòng hang
  sea = 0; swell = 0; t = 0; private out = new Float32Array(WX * WZ); private ground: Terrain;
  constructor(ground: Terrain) {
    this.ground = ground; this.setBed([]);
    for (let j = 0; j < WZ; j++) for (let i = 0; i < WX; i++) if (Z0 + (j + 0.5) * WC < -5) this.depth[j * WX + i] = Math.max(0, -this.bed[j * WX + i]);
  }
  // Tô lại đáy: mặt cát cộng các viên đang đậu. Viên tô rộng hơn thật một chút để tường không rò ở góc ô.
  setBed(solid: { x: number; y: number; z: number; r: number }[], holes: { x: number; z: number }[] = []) {
    const { bed, ground } = this; this.pit.fill(0); for (const o of holes) for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const k = this.at(o.x + i * WC, o.z + j * WC); if (k >= 0 && Math.hypot(X0 + (k % WX + 0.5) * WC - o.x, Z0 + (((k / WX) | 0) + 0.5) * WC - o.z) < 1) this.pit[k] = 1; }
    for (let j = 0; j < WZ; j++) for (let i = 0; i < WX; i++) bed[j * WX + i] = this.floor[j * WX + i] = ground.height(X0 + (i + 0.5) * WC, Z0 + (j + 0.5) * WC);
    for (const s of [...solid, ...ground.rocks]) {
      const R = Math.max(0.6, s.r * 1.1), top = s.y + s.r * 0.8;
      for (let j = Math.max(0, Math.floor((s.z - R - Z0) / WC)); j <= Math.min(WZ - 1, (s.z + R - Z0) / WC); j++) for (let i = Math.max(0, Math.floor((s.x - R - X0) / WC)); i <= Math.min(WX - 1, (s.x + R - X0) / WC); i++) {
        if (Math.hypot(X0 + (i + 0.5) * WC - s.x, Z0 + (j + 0.5) * WC - s.z) < R) { const k = j * WX + i; if (top > bed[k]) bed[k] = top; }
      }
    }
  }
  step(dt: number) {
    this.t += dt; const { bed, depth: d, u, w, out, foam } = this, g = WG * dt / WC;
    for (let k = 0; k < LEAD.length; k++) if (LEAD[k]) d[k] += (Math.max(0, this.sea + this.swell * this.pulse(k % WX * WC, ((k / WX) | 0) * WC) - bed[k]) - d[k]) * LEAD[k];
    for (let j = SIDE; j < SIDE + 28; j++) for (let i = WX - 10; i < WX; i++) { const k = j * WX + i, v = (i - WX + 11) / 10 * Math.sin((j - SIDE + 0.5) / 28 * Math.PI); d[k] += (Math.max(0, this.sea + this.swell * this.wrap(i * WC, (j - SIDE) * WC) - bed[k]) - d[k]) * v * v; }
    // Vận tốc ở cạnh: mực nước cao đẩy sang mực nước thấp.
    const face = (v: number, a: number, b: number) => {
      const da = d[a], db = d[b], ha = bed[a] + da, hb = bed[b] + db;
      if ((da < DRY && db < DRY) || (da < DRY && hb <= bed[a]) || (db < DRY && ha <= bed[b])) return 0;
      const thin = Math.max(da, db); v = (v + g * (ha - hb)) * Math.exp(-(0.25 + 0.5 / (thin + 0.12)) * dt); return v > 7 ? 7 : v < -7 ? -7 : v;
    };
    for (let j = 0; j < WZ; j++) for (let i = 1; i < WX; i++) { const k = j * WX + i; u[j * (WX + 1) + i] = face(u[j * (WX + 1) + i], k - 1, k); }
    for (let j = 1; j < WZ; j++) for (let i = 0; i < WX; i++) { const k = j * WX + i; w[k] = face(w[k], k - WX, k); }
    // Không ô nào cho đi nhiều nước hơn nó có.
    const q = dt / WC;
    for (let j = 0; j < WZ; j++) for (let i = 0; i < WX; i++) {
      const k = j * WX + i, e = j * (WX + 1) + i, sum = Math.max(0, -u[e]) + Math.max(0, u[e + 1]) + Math.max(0, -w[k]) + Math.max(0, w[k + WX]);
      out[k] = sum * q > 0.95 ? 0.95 / (sum * q) : 1;
    }
    const nd = this.nd; nd.set(d);
    for (let j = 0; j < WZ; j++) for (let i = 1; i < WX; i++) { const e = j * (WX + 1) + i, k = j * WX + i, v = u[e]; if (v === 0) continue; const s = v > 0 ? k - 1 : k, f = v * d[s] * out[s] * q; nd[k - 1] -= f; nd[k] += f; }
    for (let j = 1; j < WZ; j++) for (let i = 0; i < WX; i++) { const k = j * WX + i, v = w[k]; if (v === 0) continue; const s = v > 0 ? k - WX : k, f = v * d[s] * out[s] * q; nd[k - WX] -= f; nd[k] += f; }
    for (let k = 0; k < nd.length; k++) { // Màng nước mỏng trên cát thì ngấm xuống, chỉ chỗ trũng mới còn lại hồ.
      const seep = nd[k] < 0.09 && bed[k] > 0.02 ? 0.012 * dt * (1 + 40 * (0.09 - nd[k])) : 0, n = nd[k] - seep < 0 ? 0 : nd[k] - seep, rise = (n - d[k]) / dt; foam[k] = LEAD[k] > 0.02 ? 0 : Math.min(d[k] > 1.3 ? 0.35 : 1, Math.max(foam[k] * Math.exp(-0.7 * dt), Math.abs(rise) > 0.5 ? Math.min(1, Math.abs(rise) * 0.7) : 0)); d[k] = n; }   // ngoài khơi nước sâu thì ít bọt
    this.surface();
  }
  // Sóng lướt vào từ mép xa: một gờ nước mỗi m_SurfSeconds, bên trái tới trước nên gờ nằm chéo và lướt ngang theo nó được lâu.
  // Ngoài khơi gờ nước được đặt sẵn từng hàng chứ không để tự chảy, vì lưới thô làm sóng đi xa bị bẹp mất. z tính từ mép xa.
  private beat(x: number, z = 0) { return (this.t + (X1 - X0 - x) * T.m_SurfSlant - z / 5.6 + 9 * T.m_SurfSeconds) % T.m_SurfSeconds; }
  private pulse(x: number, z: number) { const p = this.beat(x, z); return p < 1.4 ? T.m_SurfHeight * Math.min(1, z / 5 + 0.02, x / 4 + 0.1, (X1 - X0 - x) / 4 + 0.1) * Math.sin(p / 1.4 * Math.PI) ** 2 : 0; }   // ở mép bản đồ thì thấp dần, không cụt ngang
  // Sóng vòng qua đảo từ bên phải, nên phía sau đảo cũng có sóng, chỉ khác hướng. z tính từ đầu dải.
  private wrap(x: number, z: number) { const p = (this.t - ((X1 - X0 - x) * 0.85 + z * 0.5) / 5.6 + 9 * T.m_SurfSeconds) % T.m_SurfSeconds; return p < 1.4 ? T.m_SurfHeight * Math.sin(p / 1.4 * Math.PI) ** 2 : 0; }
  // Mặt nước kéo dài thêm một ô qua chỗ khô, để mép nước cắt mặt cát thành đường mượt thay vì răng cưa.
  private surface() {
    const { bed, floor, depth: d, surf } = this;
    for (let j = 0; j < WZ; j++) for (let i = 0; i < WX; i++) {
      const k = j * WX + i; if (d[k] >= DRY && !this.pit[k]) { surf[k] = bed[k] + d[k]; continue; }
      let y = -99; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const x = i + a, z = j + b, q = z * WX + x; if (x >= 0 && z >= 0 && x < WX && z < WZ && d[q] > (bed[q] > floor[q] + 0.05 ? 0.2 : 0.03) && bed[q] + d[q] > y) y = bed[q] + d[q]; }
      if (this.pit[k]) { const r = this.rimLevel(i, j); y = r > -50 ? Math.max(y, r) : Math.min(y, this.rimLow(i, j) - 0.12); }   // hang ngập thì mặt nước phủ liền qua miệng hang
      surf[k] = y < -50 ? floor[k] - 1.2 : this.pit[k] ? y : bed[k] > floor[k] + 0.05 ? y : Math.min(y, floor[k] - 0.02);
    }
  }
  // Mực nước quanh miệng hang, chỉ tính khi nước thật sự bao quanh, không phải một vũng nhỏ kẹt cạnh đó.
  private rimLevel(i: number, j: number) { let y = 0, n = 0, all = 0; for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) { const x = i + a, z = j + b, q = z * WX + x; if (x < 0 || z < 0 || x >= WX || z >= WZ || this.pit[q]) continue; all++; if (this.depth[q] > 0.05 && this.bed[q] < this.floor[q] + 0.05) { n++; y += this.bed[q] + this.depth[q]; } } return n > all * 0.3 ? y / n : -99; }
  // Chỗ thấp nhất trên miệng hang: nước đọng trong hang không cao hơn chỗ này.
  private rimLow(i: number, j: number) { let y = 99; for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) { const x = i + a, z = j + b, q = z * WX + x; if (x >= 0 && z >= 0 && x < WX && z < WZ && !this.pit[q]) y = Math.min(y, this.floor[q]); } return y; }
  private nd = new Float32Array(WX * WZ);
  private at(x: number, z: number) { const i = Math.floor((x - X0) / WC), j = Math.floor((z - Z0) / WC); return i < 0 || j < 0 || i >= WX || j >= WZ ? -1 : j * WX + i; }
  ripple(x: number, z: number) { return 0.05 * Math.sin(this.t * 1.1 + 0.25 * x + 0.5 * z) + 0.03 * Math.sin(this.t * 1.9 - 0.4 * x); }
  depthAt(x: number, z: number) { const k = this.at(x, z); return k < 0 ? 0 : this.depth[k]; }
  // Mặt nước cao hơn mặt cát bao nhiêu tại một điểm, đã làm mượt giữa các ô.
  over(x: number, z: number) {
    const fx = (x - X0) / WC - 0.5, fz = (z - Z0) / WC - 0.5, i = Math.floor(fx), j = Math.floor(fz); if (i < 0 || j < 0 || i >= WX - 1 || j >= WZ - 1) return -1;
    const u = fx - i, v = fz - j, k = j * WX + i, d = this.surf; if (d[k] + d[k + 1] + d[k + WX] + d[k + WX + 1] < -12) return -1; return (d[k] * (1 - u) + d[k + 1] * u) * (1 - v) + (d[k + WX] * (1 - u) + d[k + WX + 1] * u) * v - this.ground.height(x, z);
  }
  // Mực nước tại một điểm, hoặc -99 nếu khô.
  level(x: number, z: number) { const k = this.at(x, z); if (k < 0) return -99; const d = this.depth[k]; return d < 0.04 ? -99 : this.bed[k] + d + this.ripple(x, z) * Math.min(1, d); }
  flow(x: number, z: number, o: { x: number; z: number }) {
    const k = this.at(x, z); o.x = o.z = 0; if (k < 0) return; const j = (k / WX) | 0, i = k % WX, e = j * (WX + 1) + i;
    o.x = (this.u[e] + this.u[e + 1]) / 2; o.z = (this.w[k] + this.w[k + WX]) / 2;
    if (z < -6) { o.x += 0.2 * Math.sin(this.t * 0.6 + x * 0.3); o.z += (z < -12 ? 2 : 1.2) + 0.5 * Math.sin(this.t * 1.1 + 0.25 * x); }  // sóng lăn tăn luôn đưa đồ trở lại bờ
  }
  // Mặt nước nghiêng về đâu, tính trên hai ô kề. Có ô khô thì coi như phẳng.
  slope(x: number, z: number, o: { x: number; z: number }) {
    const a = this.top(x - WC, z), b = this.top(x + WC, z), c = this.top(x, z - WC), d = this.top(x, z + WC); o.x = o.z = 0; if (Math.min(a, b, c, d) < -50) return;
    o.x = (b - a) / (2 * WC); o.z = (d - c) / (2 * WC);
  }
  // Còn bao nhiêu giây nữa đỉnh sóng lướt tới điểm này. Sóng chạy chừng 6 đơn vị mỗi giây ở vùng nước sâu. Sóng thấp quá thì coi như không có. Chỉ tính sóng bên trái đảo.
  nextSwell(x: number, z: number) { return T.m_SurfHeight < 0.4 ? Infinity : (0.9 + (z + 20) / 6 - this.beat(x - X0, -26 - Z0) + 2 * T.m_SurfSeconds) % T.m_SurfSeconds; }
  volume(z0: number) { let v = 0; for (let j = Math.ceil((z0 - Z0) / WC); j < WZ; j++) for (let i = 0; i < WX; i++) v += this.depth[j * WX + i]; return v * WC * WC; }
  // Mực nước đứng yên tại ô này, không tính gợn sóng. -99 nếu khô.
  top(x: number, z: number) { const k = this.at(x, z); return k < 0 || this.depth[k] < 0.03 ? -99 : this.bed[k] + this.depth[k]; }
  pour(x: number, z: number, amount: number) { const k = this.at(x, z); if (k >= 0) this.depth[k] += amount / (WC * WC); }
  drain(x: number, z: number, amount: number) { const k = this.at(x, z); if (k < 0) return 0; const m = Math.min(this.depth[k], amount / (WC * WC)); this.depth[k] -= m; return m * WC * WC; }
}

// Nhịp sóng: êm, rút, sóng, dư âm. Không có số đếm nào hiện cho người chơi.
export type Phase = 'em' | 'rut' | 'song' | 'du';
export class WaveClock {
  phase: Phase = 'em'; t = 0; size = 1; count = 0; private rand: () => number;
  constructor(rand: () => number) { this.rand = rand; this.t = Math.max(0, T.m_CalmSeconds - 45); }   // con sóng đầu tới sau khoảng một phút
  length(p: Phase) { return p === 'em' ? T.m_CalmSeconds : p === 'rut' ? T.m_DrawSeconds : p === 'song' ? T.m_SurgeSeconds : T.m_AfterSeconds; }
  // Trả về true khi vừa sang trạng thái mới.
  step(dt: number): boolean { this.t += dt; if (this.t < this.length(this.phase)) return false; this.next(); return true; }
  next() {
    this.t = 0; this.phase = this.phase === 'em' ? 'rut' : this.phase === 'rut' ? 'song' : this.phase === 'song' ? 'du' : 'em';
    if (this.phase === 'rut') { // con đầu luôn vừa, không bao giờ hai con to liền nhau
      const r = this.rand(); this.size = this.count++ === 0 ? 1 : this.size === 2 ? (r < 0.4 ? 0 : 1) : r < 0.25 ? 0 : r < 0.65 ? 1 : 2;
    }
  }
  get height() { return [T.m_WaveSmall, T.m_WaveMedium, T.m_WaveBig][this.size]; }
  get level() {
    const s = (v: number) => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); }, low = -[0.75, 1.15, 1.6][this.size];
    if (this.phase === 'rut') return low * s(this.t / (this.length('rut') * 0.6));
    if (this.phase !== 'song') return 0;
    const h = this.height, L = this.length('song') / 30, t = this.t / L;
    if (t < 2.2) return low + (h - low) * s(t / 2.2);
    if (t < 9) return h * (1 - 0.35 * s((t - 4) / 3)); if (t < 11.5) return h * (0.65 + 0.3 * s((t - 9) / 1.5)); return h * 0.95 * (1 - s((t - 11.5) / 9));
  }
}
