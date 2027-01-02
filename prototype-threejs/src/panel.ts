import { GROUPS, DEFAULTS, T } from './tuning.ts';
import type { Key } from './tuning.ts';
const SAVE = 'sand-wave-tuning-3';
export interface PanelActions { reset(): void; more(): void; phase(): void; stats(): string[] }
export class Panel {
  private live: HTMLElement; private el: HTMLElement; private a: PanelActions;
  constructor(el: HTMLElement, a: PanelActions) {
    this.el = el; this.a = a;
    try { const s = JSON.parse(localStorage.getItem(SAVE) || '{}'); for (const k in s) if (k in T && Number.isFinite(s[k])) T[k as Key] = s[k]; } catch { /* không có chỗ lưu thì thôi */ }
    this.live = document.createElement('div'); el.append(this.live);
    const row = document.createElement('div'); row.className = 'row'; el.append(row);
    const btn = (t: string, f: (b: HTMLButtonElement) => void) => { const b = document.createElement('button'); b.textContent = t; b.onclick = () => { f(b); b.blur(); }; row.append(b); };
    btn('Đặt lại bãi', () => a.reset()); btn('Thả thêm 10 viên', () => a.more()); btn('Sang nhịp sóng kế tiếp', () => a.phase());
    btn('Chép số', (b) => { const s = JSON.stringify(T, null, 2); (navigator.clipboard?.writeText(s) ?? Promise.reject()).then(() => { b.textContent = 'Đã chép'; }, () => { b.textContent = 'Không chép được'; }); setTimeout(() => { b.textContent = 'Chép số'; }, 1500); });
    btn('Về số ban đầu', () => { Object.assign(T, DEFAULTS); this.save(); this.fill(); });
    for (const [name, rows] of GROUPS) {
      const h = document.createElement('h2'); h.textContent = name; el.append(h);
      for (const [k, label, lo, hi, st] of rows) {
        const l = document.createElement('label'), o = document.createElement('output'), i = document.createElement('input'); i.type = 'range'; i.id = k; i.min = String(lo); i.max = String(hi); i.step = String(st);
        l.append(label, o, i); el.append(l); i.oninput = () => { T[k] = +i.value; o.textContent = i.value; this.save(); }; i.onchange = () => i.blur();
      }
    }
    this.fill();
  }
  private save() { try { localStorage.setItem(SAVE, JSON.stringify(T)); } catch { /* như trên */ } }
  private fill() { for (const i of this.el.querySelectorAll('input')) { i.value = String(T[i.id as Key]); (i.previousElementSibling as HTMLElement).textContent = String(T[i.id as Key]); } }
  update() { if (this.el.hidden) return; this.live.replaceChildren(...this.a.stats().map((s) => { const p = document.createElement('p'); p.textContent = s; return p; })); }
}
