# Sand & Wave (tên tạm)

Game 3D thư giãn trên web: bạn là một con dã tràng tí hon, lăn những viên cát to hơn mình, đào hang và xếp tường đón sóng, một mình hoặc với bạn bè.

Không điểm, không thua, không đếm ngược. Sóng chỉ đổi chỗ viên cát, không lấy mất.

- **Nền tảng:** demo trên web, bản phát hành có cả web và Windows, đăng trên itch.io
- **Người chơi:** chơi đơn không cần mạng, hoặc cùng bạn bè
- **Bản thử:** three.js, Rapier 3D, TypeScript, Vite
- **Bản đầy đủ:** Unity

## Trạng thái

- **Bản thử three.js chơi được:** lăn, cưỡi, ném, đào hang, xếp tường, sóng theo nhịp, hai người chung một bàn phím.
- **Phím E có phản hồi:** món sắp nhặt được viền sáng, bấm hụt thì cua kẹp vào không khí, món quá nặng thì cua gồng lên.
- **Chưa có người thật chơi thử**, nên chưa biết lăn cát có vui không.
- **Chưa bắt đầu:** bản Unity và chơi qua mạng. Thư viện mạng chưa chốt.

## Chạy bản thử

Cần Node 22 trở lên, một máy có bàn phím và chuột.

```
cd prototype-threejs
npm install
npm run dev
```

Mở địa chỉ hiện ra trong terminal.

- `npm test`: chạy thử luật chơi và vật lý, không cần trình duyệt.
- `npm run build`: ra thư mục `dist/`. Nén nội dung bên trong là đăng được lên itch.io.

## Cách chơi

- **WASD:** đi. Đi vào viên cát là đẩy.
- **Space:** nhảy, trèo lên viên cát.
- **E hoặc bấm chuột:** nhặt. Đang chạy thì ném, đứng yên thì đặt xuống.
- **Giữ F:** đào hang. Hai hang gần nhau thì chui qua được.
- **Q:** chào. **Giữ C:** nằm nghỉ.
- **Kéo chuột, lăn chuột:** xoay và phóng góc nhìn.

Bấm "Thêm cua thứ hai" để chơi hai người. Cua thứ hai dùng phím mũi tên để đi, Shift phải để nhảy, Enter để nhặt và ném, giữ Ctrl phải để đào, `/` để chào, giữ `.` để nằm nghỉ.

## Thư mục

- [`docs/`](docs/): tài liệu thiết kế. `docs/lich-su/` là các hướng đã xem trước đó.
- [`prototype-threejs/`](prototype-threejs/): bản thử và kết quả năm lượt chơi máy.
- [`sand-wave-rules/`](sand-wave-rules/): luật sóng và tường viết riêng, để kiểm số trong Node.

## Đọc gì trước

1. [Quyết định](docs/03-quyet-dinh.md): điều đã chốt, đã bác và còn chờ.
2. [Thiết kế gameplay](docs/01-thiet-ke-gameplay.md): luật chơi và danh sách việc trong Unity.
3. [Thiết kế kỹ thuật](docs/02-thiet-ke-ky-thuat.md): dữ liệu, thuật toán, kiến trúc, cách chuyển sang Unity.
4. [Spec dựng project Unity](docs/05-spec-du-an-unity.md): bản nháp, các chặng và mốc kiểm.
5. [Bản thử](prototype-threejs/README.md) và [tổng hợp chơi thử](prototype-threejs/playtest/tong-hop.md).

Quy ước code và luật thiết kế nằm trong [CLAUDE.md](CLAUDE.md).
