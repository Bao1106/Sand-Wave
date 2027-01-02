// Toàn bộ âm thanh tự tạo bằng Web Audio, không dùng file nào.
import { T } from './tuning.ts';
import type { World } from './rules/world.ts';
import type { GameEvent } from './rules/body.ts';
const FAR = 25;   // lỗ phun ngoài đảo phun suốt, đứng trên bãi thì không nghe
export class Sound {
  on = true; private c: AudioContext | null = null; private out!: GainNode; private noise!: AudioBuffer; private wetBus!: GainNode;
  private seaG!: GainNode; private rollG!: GainNode; private rollF!: BiquadFilterNode; private jetG!: GainNode; private jetF!: BiquadFilterNode; private musicG!: GainNode; private strings: AudioBuffer[] = []; private next = 0; private beat = 0; private stepT = 0; music = 1;
  start() {
    if (this.c) { void this.c.resume(); return; }
    const c = this.c = new AudioContext(), comp = c.createDynamicsCompressor(); this.out = c.createGain(); this.out.gain.value = this.on ? 0.9 : 0; this.out.connect(comp).connect(c.destination);
    this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const ir = c.createBuffer(2, c.sampleRate * 1.8, c.sampleRate); for (let k = 0; k < 2; k++) { const a = ir.getChannelData(k); for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length) ** 3; }
    const rev = c.createConvolver(); rev.buffer = ir; this.wetBus = c.createGain(); this.wetBus.gain.value = 0.28; this.wetBus.connect(rev).connect(this.out);
    const loop = (type: BiquadFilterType, f: number, q: number) => { const s = c.createBufferSource(); s.buffer = this.noise; s.loop = true; const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const g = c.createGain(); g.gain.value = 0; s.connect(b).connect(g).connect(this.out); s.start(0, Math.random()); return [g, b] as const; };
    [this.seaG] = loop('lowpass', 520, 0.3); [this.rollG, this.rollF] = loop('bandpass', 500, 0.8); [this.jetG, this.jetF] = loop('bandpass', 1500, 0.5);
    this.musicG = c.createGain(); this.musicG.gain.value = 0.24; this.musicG.connect(this.out); this.musicG.connect(this.wetBus);
    // Dây đàn gảy theo thuật toán Karplus-Strong
    for (const m of [48, 53, 55, 57, 60, 62, 64, 67, 69, 72, 74, 76]) {
      const n = Math.round(c.sampleRate / (440 * 2 ** ((m - 69) / 12))), b = c.createBuffer(1, c.sampleRate * 2.4, c.sampleRate), a = b.getChannelData(0), q = new Float32Array(n);
      let p = 0; for (let i = 0; i < n; i++) { p = p * 0.55 + (Math.random() * 2 - 1) * 0.45; q[i] = p; }
      for (let i = 0; i < a.length; i++) { const j = i % n, v = q[j]; q[j] = 0.4985 * (v + q[(j + 1) % n]); a[i] = v * Math.min(1, (a.length - i) / 4000); } this.strings.push(b);
    }
    this.next = c.currentTime + 0.6;
  }
  toggle() { this.on = !this.on; if (this.c) this.out.gain.setTargetAtTime(this.on ? 0.9 : 0, this.c.currentTime, 0.05); return this.on; }
  private pluck(i: number, t: number, g: number) { const c = this.c!, s = c.createBufferSource(), v = c.createGain(); s.buffer = this.strings[i]; v.gain.value = g; s.connect(v).connect(this.musicG); s.start(t); }
  private tone(type: OscillatorType, f0: number, f1: number, dur: number, g: number, delay = 0) {
    const c = this.c!, t = c.currentTime + delay, o = c.createOscillator(), v = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(Math.max(0.0002, g), t + 0.015); v.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(v); v.connect(this.out); v.connect(this.wetBus); o.start(t); o.stop(t + dur + 0.02);
  }
  private burst(f: number, dur: number, g: number, type: BiquadFilterType = 'lowpass') {
    const c = this.c!, t = c.currentTime, s = c.createBufferSource(), b = c.createBiquadFilter(), v = c.createGain(); s.buffer = this.noise; b.type = type; b.frequency.value = f; v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(b).connect(v).connect(this.out); s.start(t, Math.random(), dur + 0.05);
  }
  events(ev: GameEvent[], x: number, z: number) {
    if (!this.c) return;
    for (const e of ev) {
      const far = Math.hypot(e.x - x, e.z - z); if (far > FAR && e.type.startsWith('jet')) continue;
      const near = 1 / (1 + far * 0.12), big = Math.min(1.4, e.r);
      switch (e.type) {
        case 'land': { const g = Math.min(0.5, e.power * 0.05) * near; this.tone('sine', 190 - big * 70, 48, 0.12 + big * 0.12, g); this.burst(900 - big * 350, 0.12 + big * 0.1, g * 0.7); break; }
        case 'dig': this.burst(1300, 0.7, 0.16, 'bandpass'); break;
        case 'hole': this.tone('sine', 160, 420, 0.16, 0.2); this.burst(700, 0.2, 0.25); if (e.power > 1) { this.tone('triangle', 523, 523, 0.18, 0.07, 0.15); this.tone('triangle', 784, 784, 0.25, 0.07, 0.28); } break;
        case 'gulp': this.tone('sine', 520, 130, 0.2, 0.2 * near); break;
        case 'spit': this.tone('sine', 170, 760, 0.2, 0.22 * near); break;
        case 'jet': this.tone('sine', 70, 260, 0.35, 0.34 * near); this.burst(900, 0.5, 0.4 * near, 'bandpass'); break;
        case 'jet-off': for (let i = 0; i < 3; i++) this.tone('sine', 300 - i * 60, 170 - i * 35, 0.1, 0.1 * near, i * 0.13); break;
        case 'prize': for (let i = 0; i < 4; i++) this.tone('triangle', [523, 659, 784, 1047][i], [523, 659, 784, 1047][i], 0.22, 0.1, i * 0.08); this.burst(2400, 0.12, 0.12, 'highpass'); break;
        case 'hop': this.burst(1900, 0.4, 0.22 * near, 'bandpass'); this.tone('triangle', 200 + e.power * 14, 420 + e.power * 45, 0.28, 0.1 * near); break;
        case 'boing': this.tone('sine', 150, 150 + e.power * 45, 0.24, 0.24 * near); this.tone('triangle', 300, 300 + e.power * 80, 0.18, 0.07 * near, 0.03); break;
        case 'crumble': this.burst(700, 0.45, 0.35 * near); this.tone('sine', 260, 90, 0.3, 0.16 * near); break;
        case 'swoop': this.burst(1800, 0.45, 0.22, 'bandpass'); this.tone('triangle', 330, 990, 0.35, 0.12); break;
        case 'thump': this.tone('sine', 120, 60, 0.14, 0.4); break;
        case 'set': this.tone('sine', 210, 120, 0.09, 0.22 * near); this.burst(800, 0.08, 0.16 * near); break;
        case 'put': this.burst(700, 0.1, 0.14 * near); break;
        case 'creak': this.tone('sawtooth', 95 + Math.random() * 40, 150, 0.5, 0.05 * near); this.tone('sawtooth', 140, 90, 0.4, 0.04 * near, 0.45); break;
        case 'burst': this.burst(1100, 0.7, 0.5 * near); this.tone('sine', 150, 45, 0.3, 0.35 * near); break;
        case 'splash': this.burst(1700, 0.35, Math.min(0.3, 0.05 * e.power) * near, 'bandpass'); break;
        case 'gurgle': this.tone('sine', 180 + Math.random() * 160, 320 + Math.random() * 200, 0.09, 0.06 * near); break;
        case 'quack': this.tone('square', 420, 300, 0.12, 0.05 * near); this.tone('square', 640, 480, 0.12, 0.03 * near); break;
        case 'phase-song': this.burst(420, 5, 0.5); break;
        case 'jump': this.tone('triangle', 380, 720, 0.13, 0.09); break;
        case 'mount': this.tone('triangle', 520, 880, 0.12, 0.1); this.tone('triangle', 660, 1050, 0.14, 0.09, 0.1); break;
        case 'fall': this.tone('triangle', 900, 260, 0.4, 0.14); break;
        case 'flat': this.tone('square', 220, 60, 0.2, 0.09); this.burst(500, 0.25, 0.4); break;
        case 'pop': this.tone('sine', 180, 900, 0.22, 0.25); break;
        case 'stick': { const k = 1 + 0.12 * Math.min(6, e.power - 1); this.tone('sine', 240 * k, 820 * k, 0.1, 0.3 * near); this.burst(900, 0.07, 0.2 * near); this.tone('triangle', 660 * k, 990 * k, 0.14, 0.08 * near, 0.08); break; }
        case 'ready': this.tone('triangle', 784, 784, 0.12, 0.05 * near); this.tone('triangle', 1175, 1175, 0.2, 0.05 * near, 0.09); break;
        case 'loose': this.tone('sine', 500, 260, 0.12, 0.16 * near); break;
        case 'blast': this.burst(1300, 0.6, 0.55 * near); this.tone('sine', 170, 38, 0.4, 0.5 * near); for (let i = 0; i <= Math.min(5, e.power); i++) this.tone('triangle', 523 * 2 ** (i * 0.25), 660 * 2 ** (i * 0.25), 0.16, 0.08 * near, 0.08 + i * 0.07); break;
        case 'grab': this.tone('triangle', 420, 560, 0.08, 0.1); break;
        case 'snap': this.tone('square', 1500, 900, 0.03, 0.05 * near); this.tone('square', 1700, 1000, 0.03, 0.05 * near, 0.2); break;
        case 'heavy': this.tone('triangle', 150, 200, 0.4, 0.2 * near); this.tone('sawtooth', 88, 104, 0.5, 0.05 * near, 0.05); break;
        case 'throw': this.burst(1500, 0.16, 0.13, 'bandpass'); this.tone('triangle', 700, 420, 0.12, 0.06); break;
        case 'wave': this.tone('triangle', 620, 700, 0.12, 0.13); this.tone('triangle', 830, 960, 0.2, 0.13, 0.14); break;
        case 'eek': this.tone('triangle', 1250, 1700, 0.1, 0.06 * near); break;
      }
    }
  }
  update(dt: number, w: World) {
    const c = this.c; if (!c) return; const t = c.currentTime, p = w.crabs[0];
    const ph = w.clock.phase, loud = ph === 'rut' ? 0.12 : ph === 'song' ? 3.2 * Math.max(0.3, 1 - w.clock.t / 26) : 1; this.music = ph === 'rut' || ph === 'song' ? 0 : ph === 'du' ? 0.7 : 1;
    this.seaG.gain.setTargetAtTime((0.05 + 0.035 * Math.sin(w.time * 0.7) + 0.02 * Math.sin(w.time * 0.31)) * (p.z < 0 ? 1.5 : 1) * loud, t, ph === 'rut' ? 1.5 : 0.4);
    let best = 0, r = 0.5; for (const b of w.balls) { if (b.held || !b.grounded || b.asleep) continue; const v = Math.min(1, b.speed / 8) * Math.sqrt(b.r) / (1 + Math.hypot(b.x - p.x, b.z - p.z) * 0.13); if (v > best) { best = v; r = b.r; } }
    this.rollG.gain.setTargetAtTime(best * 0.75, t, 0.06); this.rollF.frequency.setTargetAtTime(330 / Math.max(0.25, r) * (0.8 + best * 0.5), t, 0.08);
    let jet = 0, jh = 0; for (const o of w.holes) if (o.jet > T.m_JetMin && Math.hypot(o.x - p.x, o.z - p.z) < FAR) { const v = Math.min(1, 0.4 + o.jet) / (1 + Math.hypot(o.x - p.x, o.z - p.z) * 0.14); if (v > jet) { jet = v; jh = o.jet; } }
    this.jetG.gain.setTargetAtTime(jet * 0.4, t, 0.12); this.jetF.frequency.setTargetAtTime(1100 + 900 * jh, t, 0.15);
    const sp = Math.hypot(p.vx, p.vz); this.stepT -= dt * sp; if (sp > 1 && p.grounded && !p.ride && p.state === 'di' && this.stepT < 0) { this.stepT = 0.62; this.burst(2600, 0.03, 0.035, 'highpass'); }
    this.musicG.gain.setTargetAtTime(0.24 * this.music, t, 0.8);
    while (this.next < t + 0.2) {
      const b = this.beat++, bar = (b >> 3) % 4, root = [0, 3, 1, 2][bar], at = this.next + Math.random() * 0.02; this.next += 0.36;
      if (b % 8 === 0) this.pluck(root, at, 0.8); if (b % 8 === 4) this.pluck(root, at, 0.4);
      if (Math.random() < (b % 2 ? 0.28 : 0.5) && (b >> 5) % 3 !== 2) this.pluck(4 + Math.floor(Math.random() * 8), at, 0.35 + Math.random() * 0.3);
    }
  }
}
