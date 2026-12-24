# Working notes: Sand & Wave three.js prototype
- Stack chosen by Bảo 2026-12-22: three.js, Rapier 3D, TypeScript, Vite, keyboard+mouse, HTML/CSS. Full game will be Unity.
- Agreements: fixed 50 Hz, all numbers in src/tuning.json (m_ names), rules in src/rules import no three/Rapier.
- Source: /mnt/project-files/prototype-threejs/ (dist/ = build). Live page slug 5e4956ff-2097-4254-8bcc-347e4267ffee, publish with publish_files mode replace.
- Testing: Chrome tools refuse claude.ai pages (final). No local browser. I render with npm `gl` (webgl2) in Node and smoke-test the build in jsdom; page CSP/WASM on the real page UNVERIFIED until Bảo opens it.
- Stage 1 (roll, push, mount, ride, throw, flat, babies, sound, panel, 2nd crab) sent 2026-12-22 ~16:03 local. Asked: is rolling/riding something they want to repeat?
- Next: holes (dent height grid + tunnel pairs within 6 units), wave (pipe-model grid, bed = terrain + wall), wall (wet balls snap, strain), props (slipper raft, beach ball, duck). Bay mouth at x=6.5 z=-2.9, gap 5, yard sunken.
- 2026-12-22 ~16:20 local: holes, wave grid, wall, raft/ball/duck live (version 1797931003-64df). Asked on card: does rolling make you want to play again. Waiting on Bảo.
- First link had a bug (crab froze after idling: Rapier sleep). Fixed: crab setCanSleep(false). Also parked bodies must still push translation.
- Measured in Node: ~3 ms per 50 Hz step with 60 balls; wave small/medium/big vs 1-tier wall keeps 5/2/0 of 5, vs 2-tier keeps 9/9/4 of 9. 20 min run: sand count constant.
- Differences from design Doc for the design thread: medium balls (r 0.5) must be carryable or tier 2 cannot be built (m_CarryRadius 0.56, carrier slower); E places when standing, throws when moving; hole = dent in the height grid (no IgnoreCollision needed), rebuild ~9 ms.
- Unmeasured: real FPS, WASM/module loading on the claude.ai page, audio, hand feel.

## 22/12, sau 5 lượt chơi thử
- Năm người chơi máy xong; so sánh ở prototype-threejs/playtest/tong-hop.md. Lỗi tái hiện được đã sửa, đưa lên cùng link; test/playtest-bugs.ts kiểm lại các lỗi đó.
- Chưa sửa, chờ Bảo chọn: (1) E có phản hồi, (2) báo sóng + sóng mang đồ, (3) nhảy lên dép/viên cát dễ hơn. Mình chọn (1).
- Chưa ai chạy trên máy thật. Người chơi máy không nói được lăn cát có vui không; vẫn cần Bảo chơi.
