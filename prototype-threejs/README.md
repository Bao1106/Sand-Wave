# Sand & Wave, bản thử three.js

Chạy trên máy: `npm install`, rồi `npm run dev` và mở địa chỉ nó in ra.

- `npm run build`: ra thư mục `dist/`. Đường dẫn tương đối, nén nội dung `dist/` là tải lên itch.io được.
- `npm test`: chạy luật chơi và Rapier trong Node (cần Node 22 trở lên), không cần trình duyệt.

Cách chia:

- `src/rules/`: luật chơi, TypeScript thuần, không dùng three.js hay Rapier. Phần này dịch sang C#.
- `src/tuning.json`: mọi số chỉnh cảm giác, tên trùng trường bên Unity.
- `src/physics/rapier.ts`: cầu nối với Rapier. Bản Unity thay file này bằng Rigidbody.
- `src/view/`, `src/audio.ts`, `src/input.ts`, `src/panel.ts`: hình, tiếng, điều khiển, bảng chỉnh.

Vật lý chạy cố định 50 bước mỗi giây. Hình được nội suy giữa hai bước.
Hình và tiếng đều tạo bằng code. Thư viện: three.js (MIT), Rapier (Apache-2.0). Chữ Baloo 2 lấy từ Google Fonts (OFL).
