# Trà Mưa (Rain Tea Stall)

Game 2D narrative ấm cúng: một đêm mưa ở quán trà nhỏ trong hẻm Sài Gòn, 8 vị khách lần lượt ghé (22:15 → 04:45).
Với mỗi khách: nghe manh mối, pha trà, xem phản ứng, chọn cách đáp (Lắng nghe / Hỏi / An ủi), khách mở lòng nhiều hay ít, rồi rời đi và một cụm đèn trên tấm bạt bật sáng.

- Engine: Unity **6000.3.7f1**, URP 17.3, Input System
- Nền tảng: WebGL (itch.io)
- Ngôn ngữ: Tiếng Việt / English
- Phiên bản: 0.1.0

## Trạng thái

- Project Unity mới khởi tạo (template URP), chưa có code gameplay.
- Art, UI kit, FX và dữ liệu thoại/chấm điểm cho khách 1 đã xong (ở thư mục art riêng).
- Mốc đầu tiên: vertical slice khách 1, từ lúc đến tới interlude, chơi được trên WebGL.

## Thư mục

| Đường dẫn | Nội dung |
|---|---|
| `Assets/1.Assets/` | Art, font, dữ liệu CSV (copy từ thư mục art) |
| `Assets/2.Scripts/` | Code C# |
| `Assets/3.Scenes/` | Scene |
| `Assets/Settings/` | URP, Input System actions |
| `Packages/`, `ProjectSettings/` | Cấu hình package và project |
| `G:\Unity\Cozy_TeaRains_Art` | Art, tài liệu thiết kế, dữ liệu CSV (nguồn gốc, copy vào `Assets/1.Assets/`) |

Tài liệu thiết kế chính: `Cozy_TeaRains_Art/TraMua_TongKet_ThietKe.md`. Hướng dẫn import asset và kiến trúc code: [CLAUDE.md](CLAUDE.md).

## Mở project

1. Cài Unity 6000.3.7f1 qua Unity Hub.
2. Unity Hub → Add → chọn thư mục này.
3. Mở `Assets/3.Scenes/SampleScene.unity`.

## Build WebGL

File → Build Profiles → Web → Build.
