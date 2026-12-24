// Bàn phím và chuột. Chỉ ghi ý muốn vào crab.input, luật chơi tự quyết phần còn lại.
import type { World } from './rules/world.ts';
import type { View } from './view/view.ts';
const MOVE = ['KeyW', 'KeyS', 'KeyA', 'KeyD'], ARROWS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
export class Input {
  private down = new Set<string>(); used = new Set<string>(); private w: World; private v: View;
  constructor(canvas: HTMLElement, w: World, v: View) {
    this.w = w; this.v = v;
    addEventListener('keydown', (e) => {
      if ((e.target as HTMLElement).tagName === 'INPUT' || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
      if (e.repeat) return; this.down.add(e.code); this.press(e.code);
    });
    addEventListener('keyup', (e) => this.down.delete(e.code)); addEventListener('blur', () => this.down.clear());
    let px = 0, py = 0, moved = 0, held = false;
    canvas.addEventListener('pointerdown', (e) => { held = true; moved = 0; px = e.clientX; py = e.clientY; canvas.setPointerCapture(e.pointerId); canvas.focus(); });
    canvas.addEventListener('pointermove', (e) => { if (!held) return; const dx = e.clientX - px, dy = e.clientY - py; px = e.clientX; py = e.clientY; moved += Math.abs(dx) + Math.abs(dy); if (moved > 6) { v.yaw -= dx * 0.006; v.pitch = Math.min(0.9, Math.max(-0.35, v.pitch + dy * 0.004)); } });
    canvas.addEventListener('pointerup', (e) => { held = false; if (moved <= 6 && e.button === 0) this.one().input.grab = true; });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    canvas.addEventListener('wheel', (e) => { e.preventDefault(); v.zoom = Math.min(2.2, Math.max(0.55, v.zoom * Math.exp(e.deltaY * 0.001))); }, { passive: false });
  }
  private one() { return this.w.crabs[0]; }
  private press(k: string) {
    const a = this.one().input, b = this.w.crabs[1]?.input; this.used.add(k);
    if (k === 'KeyF') this.used.add('F'); if (k === 'Space') a.jump = true; else if (k === 'KeyE') a.grab = true; else if (k === 'KeyQ') a.wave = true;
    if (b) { if (k === 'ShiftRight' || k === 'Numpad0') b.jump = true; else if (k === 'Enter' || k === 'NumpadEnter') b.grab = true; else if (k === 'Slash') b.wave = true; }
  }
  update() {
    const two = this.w.crabs.length > 1, d = this.down, on = (l: string[], i: number) => d.has(l[i]) ? 1 : 0;
    const set = (n: number, lists: string[][]) => {
      let x = 0, y = 0; for (const l of lists) { y += on(l, 0) - on(l, 1); x += on(l, 3) - on(l, 2); } x = Math.sign(x); y = Math.sign(y);
      const s = Math.sin(this.v.yaw), c = Math.cos(this.v.yaw), i = this.w.crabs[n].input; i.x = x * c - y * s; i.z = -x * s - y * c;
    };
    set(0, two ? [MOVE] : [MOVE, ARROWS]); if (two) set(1, [ARROWS]);
    const a = this.one().input; a.rest = d.has('KeyC'); a.dig = d.has('KeyF'); if (two) { const b = this.w.crabs[1].input; b.rest = d.has('Period'); b.dig = d.has('ControlRight') || d.has('Numpad1') || d.has('Quote'); }
  }
}
