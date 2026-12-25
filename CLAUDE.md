# Sand & Wave (tên tạm)

Game 3D thư giãn trên itch.io: bạn là một con dã tràng tí hon, lăn viên cát, đào hang và xếp tường đón sóng, một mình hoặc với bạn bè. Không điểm, không thua, không đếm ngược.

Gói này do Claude Duet (kênh multiplayer-3d) bàn giao ngày 23/12/2026.

## Đọc gì trước
1. `docs/03-quyet-dinh.md`: điều Bảo đã chốt, đã bác và còn chờ.
2. `docs/01-thiet-ke-gameplay.md`: thiết kế gameplay hiện hành, có danh sách việc trong Unity.
3. `docs/02-thiet-ke-ky-thuat.md`: dữ liệu, thuật toán, pattern, kiến trúc, cách chuyển từ three.js sang Unity.
4. `prototype-threejs/README.md` và `prototype-threejs/playtest/tong-hop.md`: bản thử và kết quả năm lượt chơi máy.
5. `docs/04-ghi-chu-phien-gpt.md`: khung ý tưởng gốc từ phiên ChatGPT.
6. `docs/05-spec-du-an-unity.md`: spec dựng project Unity, bản nháp chờ Bảo duyệt.

`docs/lich-su/` và `concept/` là các hướng đã xem trước đó. Chỉ mở khi cần biết vì sao một ý bị bỏ. Chỗ nào khác `docs/01` tới `03` thì theo `docs/01` tới `03`.

## Trạng thái
- **Bản thử three.js** đã có lăn, cưỡi, ném, đào hang, chồng cát, sóng theo nhịp, tường ở cửa vịnh và cua thứ hai chung bàn phím.
- Luật chơi đã chạy trong Node. Năm người chơi máy (AI xem ảnh chụp) đều hiểu cách chơi, và dừng sau 3 đến 4 phút vì hết việc để làm.
- **Chưa có số đo trên máy thật:** khung hình, âm thanh, cảm giác tay. Chưa biết lăn cát có vui không.
- **Bản Unity và phần mạng chưa bắt đầu.**

## Chạy bản thử
```
cd prototype-threejs
npm install
npm run dev
```
`npm test` cần Node 22 trở lên. `npm run build` ra `dist/`, nén nội dung thư mục đó là đăng được lên itch.io.

## Luật thiết kế không được phá
- Vui, chill, relax là trên hết. Không việc vặt, không hạn chót, không giục.
- Sóng chỉ đổi chỗ viên cát, không lấy mất. Tổng luôn là 60 viên.
- Tường đứng hay vỡ đều mở ra chỗ chơi mới.
- Chơi đơn phải chạy khi không có mạng.

## Quy ước code
- `src/rules/` không import three.js hay Rapier, vì phần này sẽ dịch sang C#.
- Mọi số chỉnh cảm giác nằm trong `src/tuning.json`, tên có `m_` để Unity đọc thẳng.
- Vật lý cố định 50 bước mỗi giây. Một con cua cao 1 đơn vị. Sang Unity thì đổi dấu trục z.
- C#: tiền tố `m_` cho serialized private field, không căn cột khai báo, ưu tiên coroutine và `DOVirtual.DelayedCall` hơn `async/await`, comment bằng tiếng Anh.

## Cách làm việc với Bảo
- Trả lời tiếng Việt, ngắn, dùng danh sách thay cho bảng.
- Ba câu đầu trong mục "Còn chờ Bảo trả lời" chưa có đáp án. Đừng tự chốt thay.
