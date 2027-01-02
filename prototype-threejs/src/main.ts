import * as THREE from 'three';
import { World } from './rules/world.ts';
import { RapierPhysics } from './physics/rapier.ts';
import { View } from './view/view.ts';
import { isle } from './rules/terrain.ts';
import { T } from './tuning.ts';
import { Input } from './input.ts';
import { Sound } from './audio.ts';
import { Panel } from './panel.ts';

const $ = <E extends HTMLElement>(id: string) => document.getElementById(id) as E;
async function boot() {
  const canvas = $<HTMLCanvasElement>('game'), low = matchMedia('(pointer:coarse)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const world = new World(await RapierPhysics.create()), view = new View(renderer, world, low), input = new Input(canvas, world, view), sound = new Sound();
  // Vài con số để biết người chơi tự làm lại điều gì.
  const st = { mount: 0, fall: 0, throw: 0, hole: 0, ride: 0, best: 0, play: 0, stick: 0, blast: 0, fly: 0, high: 0, prize: 0 };
  const gear: Record<string, string> = { vit: 'Dính vịt: viên cát nổi, ra biển không tan', bong: 'Dính bóng: viên cát nảy trên nước, đang bay khó lái', dep: 'Dính dép: viên cát lướt nhanh, khó dừng' }, seen = new Set<string>(); let peel = false;
  const tell = (k = '') => { if (gear[k] && !seen.has(k)) { seen.add(k); say(gear[k], 4); } };
  let flying = false, told = false, surf = 0, hop = false, vent = 0;
  let fps = 60, ms = 0, playing = false;
  const panel = new Panel($('panel'), {
    reset: () => world.reset(),
    more: () => { for (let i = 0; i < 10 && world.sand < 60; i++) world.addBall(-12 + Math.random() * 14, 2 + Math.random() * 12, 0.3 + Math.random() * 0.4, 9 + i).asleep = false; },
    phase: () => world.skipPhase(),
    stats: () => [`${Math.round(fps)} khung hình mỗi giây, tính mất ${ms.toFixed(1)} ms`, `${world.balls.length} viên cát, đã chơi ${Math.floor(st.play / 60)} phút ${Math.floor(st.play % 60)} giây`, `Trèo lên viên ${st.mount} lần, lâu nhất ${st.best.toFixed(1)} giây`, `Ngã ${st.fall} lần, ném ${st.throw} lần, chui hang ${st.hole} lần`, `Dính ${st.stick} món, nổ ${st.blast} lần`, `Bay ${st.fly} lần, cao nhất ${st.high.toFixed(1)}, lấy ô ${st.prize} lần`, `Biển đang ${{ em: 'êm', rut: 'rút', song: 'vào sóng ' + ['nhỏ', 'vừa', 'to'][world.clock.size], du: 'lặng lại' }[world.clock.phase]}`, world.sandAfter ? `Viên cát trước sóng ${world.sandBefore}, sau sóng ${world.sandAfter}` : `Tường: ${world.balls.filter((b) => b.brick).length} viên`],
  });
  const size = () => { view.resize(innerWidth, innerHeight, Math.min(devicePixelRatio || 1, low ? 1.5 : 2)); }; addEventListener('resize', size); size();
  $('tune').onclick = (e) => { const p = $('panel'), b = e.currentTarget as HTMLElement; p.hidden = !p.hidden; b.setAttribute('aria-expanded', String(!p.hidden)); b.blur(); };
  $('sound').onclick = (e) => { const b = e.currentTarget as HTMLElement, on = sound.toggle(); b.textContent = on ? 'Tiếng: bật' : 'Tiếng: tắt'; b.setAttribute('aria-pressed', String(on)); b.blur(); };
  $('two').onclick = (e) => { const b = e.currentTarget as HTMLElement, two = world.crabs.length < 2; if (two) { const c = world.crabs[0]; world.addCrab(c.x + 1.2, c.z); say('Cua xanh: phím mũi tên để đi, Shift phải để nhảy, Enter để nhặt và ném, Ctrl phải để đào', 9); } else { world.removeCrab(); hintT = 0.01; } b.textContent = two ? 'Bớt cua thứ hai' : 'Thêm cua thứ hai'; b.setAttribute('aria-pressed', String(two)); b.blur(); canvas.focus(); };
  let hintT = 0; const say = (t: string, s = 5) => { $('hint').textContent = t; $('hint').classList.add('on'); hintT = s; };
  const play = $<HTMLButtonElement>('play');
  play.onclick = () => { $('start').hidden = true; playing = true; play.textContent = 'Chơi tiếp'; canvas.focus(); try { sound.start(); } catch (e) { console.error(e); } };

  $('help').onclick = (e) => { $('start').hidden = playing && !$('start').hidden; (e.currentTarget as HTMLElement).blur(); canvas.focus(); };   // xem lại phím, bấm lần nữa thì đóng

  let last = performance.now();
  const frame = (now: number) => {
    requestAnimationFrame(frame); const dt = Math.min(0.1, (now - last) / 1000); last = now; if (dt <= 0) return; fps += (1 / dt - fps) * 0.05;
    const t0 = performance.now();
    input.update(); const ev = playing ? world.step(dt) : world.step(Math.min(dt, 0.02));
    view.onEvents(ev); view.camera(dt); if (!playing) view.yaw = Math.sin(now * 0.00015) * 0.25; view.sync(dt); view.render();
    ms += (performance.now() - t0 - ms) * 0.05;
    if (playing) {
      st.play += dt; const me = world.crabs[0]; if (me.ride) { st.ride += dt; st.best = Math.max(st.best, st.ride); } else st.ride = 0;
      for (const e of ev) if (e.type === 'mount') st.mount++; else if (e.type === 'fall' || e.type === 'flat') st.fall++; else if (e.type === 'throw') st.throw++; else if (e.type === 'gulp') st.hole++; else if (e.type === 'stick') st.stick++; else if (e.type === 'blast') st.blast++;
      const up = me.ride || me.grounded ? 0 : me.y - me.r - world.terrain.height(me.x, me.z); if (me.jetT > 0) st.high = Math.max(st.high, up); if (me.jetT > 0 && up > 1 && !flying) { flying = true; st.fly++; } else if (up < 0.3) flying = false;   // chỉ tính lúc vòi phun đẩy lên
      for (const e of ev) if (e.type === 'jet' && !told && e.z > -10) { told = true; say('Đứng lên miệng hang đang phun để bay', 6); } else if (e.type === 'prize' && e.power === 2) say('A D để lái. Bấm E để thả cát, diều sẽ vọt lên', 7); else if (e.type === 'hop' && !hop && surf) { hop = true; say('Lên tới đầu sóng thì bấm Cách, bay cao hơn', 7); } else if (e.type === 'crumble') say('Viên to hơn thì đi được xa hơn', 5); else if (e.type === 'prize' && !st.prize++) say('Cầm ô thì rơi chậm. Giữ phím đi để lượn', 6);
      // Món nào dính lần đầu thì nói nó làm gì. Viên đầu tiên có sẵn vịt thì nói lúc trèo lên. Sau đó, đứng cạnh viên đang dính đồ mới chỉ cách gỡ.
      for (const e of ev) if (e.type === 'stick') tell((world.stuck.at(-1)?.it as { toy?: string } | undefined)?.toy); if (me.ride?.duck) tell('vit');
      if (!peel && seen.size && hintT <= 0) { const o = world.reach(me); if (o && !o.ok && world.stuck.some((s) => s.ball === o.b)) { peel = true; say('Đứng cạnh viên cát, bấm E để gỡ món dính ra', 6); } }
      // Lên đảo thì chỉ cách bịt lỗ. Viên nhỏ quá bị bắn ra thì mới nói thêm.
      if (world.snag && isle(me.x, me.z) > 0.8 && hintT <= 0) { const small = world.balls.some((b) => !b.toy && !b.held && b.jetT > 0 && b.r < T.m_PlugRadius && isle(b.x, b.z) > 0.5); if (!vent) { vent = 1; say('Lăn viên cát bịt một lỗ, lỗ kia sẽ phun cao hơn', 7); } else if (vent === 1 && small) { vent = 2; say('Viên nhỏ quá. Lăn trên cát khô cho to thêm', 6); } }
      if (world.snag && vent && vent < 3 && isle(me.x, me.z) > 0.6 && world.holes.some((o) => o.vent && (world.plug(o)?.r ?? 0) >= T.m_PlugRadius)) { vent = 3; say('Bịt rồi. Nhảy vào lỗ kia, đợi sóng đẩy lên', 8); }
      const sea = world.water;
      if (me.ride && me.ride.sub > 0.3 && me.z < -8 && sea.swell > 0.5) {   // hai câu, mỗi câu đúng lúc cần: ra khơi trước, sóng sắp tới mới bảo lướt và sóng qua là tắt. Nhắc lại ở con sóng thứ hai
        if (!surf) { if (hintT <= 0) { surf = 1; say('Đạp thẳng vào sóng để bay lên', 8); } }
        else if (surf < 3 && me.z < -12 && me.x < -9 && hintT <= (surf === 1 ? 5.5 : 0)) { const s = sea.nextSwell(me.x, me.z); if (s > 1.2 && s < 1.8) { surf++; say('Muốn lướt vào bờ thì đạp ngang theo sóng', s + 1.5); } }
      }
      sound.events(ev, me.x, me.z); sound.update(dt, world);
    }
    if (hintT > 0 && (hintT -= dt) <= 0) $('hint').classList.remove('on');
  };
  requestAnimationFrame(frame); setInterval(() => panel.update(), 400);
  play.disabled = false; play.textContent = 'Ra bãi';
  Object.assign(window, { game: { world, view, st } });
}
boot().catch((e) => { console.error(e); $('play').textContent = 'Không chạy được'; const p = document.createElement('p'); p.textContent = 'Lỗi: ' + String(e?.message ?? e); $('play').after(p); });
