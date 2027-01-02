# Sand & Wave, bản thử three.js

Chạy trên máy: `npm install`, rồi `npm run dev` và mở địa chỉ nó in ra.

- `npm run build`: ra thư mục `dist/`. Đường dẫn tương đối, nén nội dung `dist/` là tải lên itch.io được.
- `npm test`: chạy luật chơi và Rapier trong Node (cần Node 22 trở lên), không cần trình duyệt.

Chuyến ra đảo (bản thử, chưa chốt):

- Cưỡi viên cát ra khơi thì viên tan dần. Viên to đi được xa hơn.
- Qua đầu sóng thì sóng hất cả cua lẫn viên cát bay lên. Đạp thẳng vào sóng càng nhanh bay càng cao, bấm `Cách` ở đầu sóng thì cao thêm. Đang bay mà bấm `Cách` thì cua nhảy khỏi viên.
- Món dính lên viên cát làm nó đổi tính. Vịt thì nổi, không tan, sóng hất thấp hơn. Bóng thì nảy trên nước và trên cát, không nổ, đang bay khó lái. Dép thì lướt nhanh, khó dừng. Dính nhiều món thì cộng cả hay lẫn dở. Đứng cạnh viên to bấm `E` để gỡ món dính sau cùng.
- Trên đảo có hai lỗ phun. Lăn viên cát bịt một lỗ thì lỗ kia đẩy cua lên tới con diều.
- Bám diều, gió biển thổi về bờ. `E` thả viên cát dằn để vọt lên. Đứng cạnh viên nhỏ mà bấm `E` thì buộc viên khác vào.
- `test/gear.ts` thử ba món dính, `test/isle.ts` chạy thử cả chuyến. Số chỉnh nằm ở mục “Chuyến ra đảo” và “Món dính đổi tính viên cát” trong bảng Chỉnh số.

Cách chia:

- `src/rules/`: luật chơi, TypeScript thuần, không dùng three.js hay Rapier. Phần này dịch sang C#.
- `src/tuning.json`: mọi số chỉnh cảm giác, tên trùng trường bên Unity.
- `src/physics/rapier.ts`: cầu nối với Rapier. Bản Unity thay file này bằng Rigidbody.
- `src/view/`, `src/audio.ts`, `src/input.ts`, `src/panel.ts`: hình, tiếng, điều khiển, bảng chỉnh.

Vật lý chạy cố định 50 bước mỗi giây. Hình được nội suy giữa hai bước.
Hình và tiếng đều tạo bằng code. Thư viện: three.js (MIT), Rapier (Apache-2.0). Chữ Baloo 2 lấy từ Google Fonts (OFL).
