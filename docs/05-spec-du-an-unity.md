# Sand & Wave: spec dựng project Unity

25/12/2026 · bản nháp, chờ Bảo duyệt

**Mục tiêu: một project Unity chạy lại đúng bản thử three.js trên web, để từ đó làm tiếp game thật.** Chưa thêm luật mới, chưa làm mạng, chưa làm hình đẹp.

Spec này nói cách dựng project. Luật chơi vẫn theo `docs/01`. Chỗ nào khác `docs/02` thì theo spec này, vì `docs/02` viết trước khi bản thử có thêm nhiều thứ (xem mục "Khác gì `docs/02`").

Câu ghi "đã đo" là số lấy từ máy này. Câu ghi "chưa thử" là suy luận, chặng nào kiểm thì ghi ở chặng đó.

## Phạm vi

**Làm:**
- Project Unity nằm ngay trong repo này, build ra web được từ ngày đầu.
- Dịch luật chơi từ TypeScript sang C#, thay Rapier bằng Rigidbody.
- Một và hai cua chung một máy, đủ các trò đang có: lăn, cưỡi, ném, hang, tường, sóng, dính đồ và nổ.
- Hình khối đơn giản, tiếng tạm, bảng chỉnh số trong game.

**Chưa làm:**
- Mạng, phòng chờ, menu, lưu bãi, mũ và màu mai, hình vẽ đẹp.
- Trò mới. Ý mới vẫn thử ở three.js trước, vì sửa ở đó rẻ hơn.

**Coi là hỏng nếu:** chạy được trong Editor nhưng bản web giật, hoặc lăn viên cát kém vui hơn bản three.js.

## Điều phải biết trước khi bắt tay

`docs/02` ghi: chỉ làm game thật trong Unity sau khi bản three.js qua được chặng viên cát và chặng sóng. Hiện **chưa có người thật nào báo kết quả chơi**. Vì vậy các chặng được xếp theo độ an toàn:

- **Chặng 0 và 1** không phụ thuộc vào việc trò có vui không. Làm bây giờ được.
- **Từ chặng 2** thì nên có ít nhất lượt Bảo tự chơi. Nếu lượt đó dẫn tới đổi luật, đổi ở three.js xong rồi mới dịch phần đó.

## Cách làm: ba lựa chọn

1. **Dịch thẳng từ bản thử (chọn).** Giữ nguyên cách chia `World`, `Water`, `Terrain`, `PhysicsPort`. Test cũ dịch theo, nên có số để so. Đổi lại, code mang dáng của bản thử, và `World` là một file dài cần cắt ra.
2. **Viết lại theo `docs/02`** với `struct Ball[60]` và số thứ tự. Gọn cho mạng và bản lưu hơn, nhưng phải thiết kế lại mọi chỗ đang trỏ thẳng tới vật (viên đỡ, viên đang cưỡi, đồ dính), và không so được từng bước với bản thử.
3. **Làm theo kiểu Unity thuần**, mỗi viên một component, luật nằm trong `OnCollisionEnter`. Quen tay nhất, nhưng thứ tự chạy khó đoán và luật dính chặt vào Rigidbody.

Chọn cách 1 vì rủi ro lớn nhất là cảm giác lăn bị khác đi, và chỉ cách này cho biết khác ở đâu.

## Nền tảng

Bảo chốt ngày 25/12: **demo trên web, release cả web lẫn Windows**, từ cùng một project.

- **Web là chuẩn.** Trò nào web không chạy nổi thì không làm. Windows chỉ hơn ở độ nét, bóng đổ và khung hình.
- **Hai bản cùng luật, cùng nội dung,** để bạn bè khác bản vẫn chơi chung được.
- **Build Windows lần đầu ở chặng 4,** không đợi tới lúc release. So hai bản cũng cho biết game chậm là do web hay do chính game.
- **Bản lưu không tự chuyển** giữa web và Windows. Tính tiếp khi làm phần lưu bãi.
- **File Windows chưa ký số** thường bị SmartScreen hỏi lại khi mở. Tính tiếp trước khi release.

## Môi trường

- **Unity 6000.3.7f1**, đã cài sẵn ở `G:\Unity\Editor`, có đủ bộ build web. Năm project khác của Bảo cũng đang dùng bản này. Không tải thêm gì.
- **Giấy phép:** Unity Personal, đang hoạt động (đã kiểm).
- **URP 17.3, 3D**, WebGL2.
- **Gói cần có:** Input System 1.18.0, Test Framework 1.6.0, uGUI 2.0.0 (đã gồm TextMeshPro). Cùng phiên bản với Rain Tea Stall.
- **Unity MCP** (`com.ivanmurzak.unity.mcp`): thêm nếu muốn Claude thao tác thẳng trong Editor, như ở Rain Tea Stall.
- **Chưa cài:** DOTween (chờ tới lúc có hiệu ứng cần nó), Fusion, Cinemachine, Addressables, UniTask.

### Hai rủi ro của máy, phải kiểm ở chặng 0

- **Tên thư mục có dấu `&`.** Unity từng có lỗi build web vì [dấu nháy đơn](https://issuetracker.unity3d.com/issues/webgl-build-fails-with-apostrophe-in-path) và [chữ có dấu](https://issuetracker.unity3d.com/issues/if-project-path-contains-letters-aceeisuuz-webgl-doesnt-build) trong đường dẫn. Dấu `&` thì mình chưa thấy ai báo, nhưng chính nó đã làm hỏng lệnh `npm` của bản thử. Build thử project trống trước. Nếu hỏng thì đổi tên thư mục thành `SandWave`, lúc đó chưa mất gì.
- **Ổ C chỉ còn 4,3 GB** (đã đo ngày 25/12). Thư mục `Library` nằm ở ổ G, còn 57 GB. Lần build đầu trỏ thư mục tạm (`TEMP`, `TMP`) sang ổ G, và xem lại chỗ trống ổ C trước và sau khi build.

## Đặt project ở đâu

Project nằm ở gốc repo, `docs/` và `prototype-threejs/` nằm cạnh `Assets/`. Unity chỉ đọc `Assets/` và `Packages/` nên không đụng tới bản thử.

Repo đã có sẵn file, nên tạo project ở một thư mục tạm trên ổ G, rồi chuyển `Assets/`, `Packages/`, `ProjectSettings/` vào. Xong thì xóa thư mục tạm.

```text
Assets/
  1.Assets/      Materials, Shaders, Audio, Data/tuning.json
  2.Scripts/
    Core/        luật thuần, không biết tới Unity
    Game/        Rigidbody, điều khiển, máy quay, vòng lặp
      Feel/      hình, tiếng, bụi cát, bảng chỉnh số
    Tests/       chạy trong Edit Mode
  3.Scenes/      Beach.unity
  Settings/      URP
docs/  prototype-threejs/  sand-wave-rules/
```

Cách đánh số thư mục theo Rain Tea Stall và FpsMultiplayer.

### Git, vì repo này công khai

- Thêm `.gitignore` ở gốc **trước** khi chép project vào: `Library`, `Temp`, `Obj`, `Build(s)`, `Logs`, `UserSettings`, `*.csproj`, `*.sln`, và `.mcp.json` vì file này chứa token.
- Mỗi file trong `Assets/` commit kèm file `.meta`.
- **Không đưa asset mua từ Asset Store lên repo.** Nếu sau này cần thì để trong `Assets/4.ThirdParties/` và cho vào `.gitignore`.

## Kiến trúc

Luật chơi nằm ở giữa và không biết tới Unity, Unity cắm vào từ bên ngoài. Ba assembly:

```text
Core  -> (không gì cả, bật "No Engine References")
Game  -> Core, Input System
Tests -> Game, Core
```

Ba điều phải giữ:

1. **Luật nằm trong `Core`,** không đụng tới Unity.
2. **`World` chạy mọi thứ theo một thứ tự cố định.** Không luật nào có `Update` riêng.
3. **Hình và tiếng chỉ đọc kết quả, không sửa luật.** `Feel` là thư mục trong `Game`, nên điều này giữ bằng quy ước, trình biên dịch không chặn.

Khối `Net` thêm sau, khi đã chọn thư viện mạng.

### Pattern

Chỉ thêm pattern khi code đang vướng thật, không thêm để phòng xa.

**Dùng:**
- **Adapter:** `UnityPhysics` đứng sau `IPhysicsPort`. Đây là cái duy nhất tốn công thật. Đổi lại, so được với bản thử và test luật không cần bấm Play.
- **Bước cố định:** 50 bước mỗi giây, hình nội suy giữa hai bước.
- **State:** một `enum` và `switch`.
- **Danh sách sự kiện:** luật ghi chuyện vừa xảy ra vào một `List` dùng lại. `Feel` đọc sau mỗi lần `World.Step`. Không dùng C# event cho việc này.
- **Dirty Flag:** một `bool` để chỉ tính lại đáy nước khi viên cát đậu xuống, rời chỗ, hoặc khi đào hang.

**Không dùng:**
- **Object Pool:** viên cát không bao giờ bị xóa nên tạo ra rồi giữ luôn. Bụi cát dùng Particle System. Tiếng dùng lại vài `AudioSource`.
- **Singleton, DI framework, event bus toàn cục, ECS, Behaviour Tree.**

### File nào thành file nào

- `rules/terrain.ts` → `Core/Terrain.cs`, `Core/Marks.cs`
- `rules/water.ts` → `Core/Water.cs`, `Core/WaveClock.cs`
- `rules/body.ts` → `Core/Body.cs`, `Core/Crab.cs`, `Core/IPhysicsPort.cs`
- `rules/world.ts` → `Core/World.cs` là `partial class`, cắt theo các mục có sẵn trong file: `World.Crab`, `World.Balls`, `World.Holes`, `World.Walls`, `World.Stick`, `World.Babies`
- `tuning.json` → `1.Assets/Data/tuning.json` và `Core/Tuning.cs`
- `physics/rapier.ts` → `Game/UnityPhysics.cs`
- `main.ts` → `Game/BeachLoop.cs`
- `input.ts` → `Game/CrabInput.cs`
- phần máy quay trong `view.ts` → `Game/BeachCamera.cs`
- phần còn lại của `view.ts`, `crab-model.ts`, `audio.ts`, `panel.ts` → `Game/Feel/`, viết lại

`IPhysicsPort` chỉ có một bản là `UnityPhysics`. Vẫn cần interface này vì Core không được biết tới Unity.

### Vòng lặp

`BeachLoop` gọi `World.Step(Time.deltaTime)` trong `Update`. `World` tự chia thành các bước 0,02 giây như bản thử. Đặt `Physics.simulationMode = Script`, và `UnityPhysics.Step` gọi `Physics.Simulate(0.02f)`, đúng chỗ bản thử gọi `phys.step`.

- **Vì:** thứ tự luật, vật lý, luật giữ y như bản thử. Test chạy được cả phút chơi trong vài giây mà không cần bấm Play.
- **Vẽ mượt:** `Body` đã nhớ vị trí bước trước, phần hình tự nội suy giữa hai bước. Tắt `Rigidbody.interpolation`. Cách này cũng đúng cho cua đang cưỡi và đồ đang dính, là những thứ không do Rigidbody lái.
- **Đánh đổi:** thư viện mạng có thể đòi tự chạy vật lý. Khi đó chỉ `BeachLoop` và `UnityPhysics` phải đổi. Chưa thử.

### Số chỉnh cảm giác

- `Tuning` là class thường, tên trường trùng tên trong JSON. `BeachLoop` đọc `tuning.json` bằng `JsonUtility.FromJsonOverwrite` lúc khởi động.
- Bảng thanh trượt trong game sửa thẳng object đó, có nút chép JSON ra để dán lại vào file.
- Chép `tuning.json` sang **một lần**. Từ đó hai bản đi riêng, vì hai bộ vật lý cần số khác nhau.

### Trục z

Core giữ nguyên tọa độ của bản thử: biển ở phía z âm. Việc đổi dấu z chỉ xảy ra trong một file `Game/Axis.cs`, lúc chép qua lại với Unity:

- vị trí, vận tốc: `(x, y, -z)`
- góc xoay: `(-x, -y, z, w)`
- vận tốc xoay: `(-x, -y, z)`

Nhờ vậy số trong Core so thẳng được với bản thử. Điều khiển và máy quay cũng phải đi qua file này.

## Từ Rapier sang Rigidbody

Những chỗ dễ sai nhất, theo `rapier.ts`:

- **Giới hạn tốc độ xoay.** Unity mặc định chặn ở [7 radian mỗi giây](https://docs.unity3d.com/ScriptReference/Rigidbody-maxAngularVelocity.html). Viên bán kính 0,3 lăn bằng tốc độ cua cần khoảng 18, xuống dốc cần hơn 30. Đặt `maxAngularVelocity` = 60, không thì viên nhỏ trượt thay vì lăn.
- **Lực cản:** `linearDamping` và `angularDamping` đặt 0. Cản lăn do luật chơi tính.
- **Ma sát:** viên cát và mặt bãi 0,9, kiểu Average. Cua 0, kiểu Minimum. Độ nảy của viên và đồ chơi kiểu Maximum.
- **Độ nảy khi chậm:** kiểm `Physics.bounceThreshold` (mặc định 2), vì viên cát thường rơi nhẹ.
- **Khối lượng:** đặt bằng tay theo `Body.setMass`, không để Unity tính từ thể tích.
- **Cua** là quả cầu bán kính 0,42 khóa xoay và không ngủ, không phải viên thuốc như `docs/01` ghi.
- **Chiếc dép:** `BoxCollider` cỡ 3,1 x 0,36 x 1,3. Bản thử bo góc 0,1, Unity không có sẵn hộp bo góc. Nếu viên cát vấp cạnh dép thì mới sửa.
- **Va chạm liên tục:** chỉ bật cho viên và đồ chơi. Tắt trước khi chuyển sang `isKinematic`.
- **Viên đang đậu và gạch:** `isKinematic = true`. Viên bị bê, đang dính hay đang trong hang: tắt GameObject vật lý.
- **Đổi cỡ:** chỉ sửa `SphereCollider.radius` khi lệch quá 1 phần trăm, như bản thử.
- **Chỗ đứng (`footing`):** một tia bắn xuống, bỏ qua chính con cua. Dùng bản không cấp phát bộ nhớ.

### Mặt bãi

- `TerrainCollider` với lưới 257 x 257 điểm, rộng 64 x 64 đơn vị. Khoảng cách điểm đúng 0,25, trùng khít lưới của bản thử, nên chép thẳng được. Bãi thật là 44 x 52, phần dư ở rìa kéo phẳng. Độ cao trong `TerrainData` chỉ từ 0 tới 1, nên hạ cả khối xuống dưới mực biển rồi đổi thang.
- Hình vẽ mặt bãi là một `Mesh` riêng dựng từ cùng lưới, không dùng phần vẽ của Terrain.
- **Đào hố:** ghi lại đúng ô vuông quanh miệng hố bằng `SetHeightsDelayLOD`, rồi gọi `SyncHeightmap`. Mình đọc tài liệu vẫn chưa rõ khối va chạm đổi ngay hay trễ, nên chặng 2 có test riêng: đào xong, thả một viên vào, nó phải rơi xuống ở bước kế tiếp.
- **Đường lùi** nếu đào làm khựng hình trên web: hố giả với `Physics.IgnoreCollision`, như `docs/02`.

## Luật cho code

- C# theo `CLAUDE.md`: `m_` cho serialized private field, không căn cột, comment tiếng Anh, ưu tiên coroutine và `DOVirtual.DelayedCall`. Riêng `Tuning` dùng trường public có `m_` vì phải trùng tên trong JSON.
- Tên trạng thái đổi sang enum tiếng Anh: `CrabState { Walk, Fall, Flat, Tunnel, Stuck }`, `WavePhase { Calm, Draw, Surge, After }`. Sự kiện cũng thành enum, không so chuỗi.
- **Trong bước vật lý không cấp phát bộ nhớ.** Bản thử dùng nhiều `filter`, `some`, `find`. Khi dịch thì viết thành vòng `for`. Kiểm bằng Profiler, cột GC Alloc phải là 0.
- `World` không có biến static. `nextId` của bản thử thành biến của `World`, để mỗi test bắt đầu lại từ 1 (độ cứng từng viên gạch tính từ id).
- Luật "không mất cát" sai thì `Debug.LogError`, không tự sửa.

## Hình, tiếng, điều khiển

- **Hình:** mỗi vật một GameObject dùng mesh có sẵn hoặc dựng bằng code. Ba shader cần viết: cát (đọc vệt lăn và độ ướt), nước, viền sáng cho món sắp nhặt.
- **Vệt và độ ướt:** giữ mảng 512 x 512 ở phía CPU vì luật chơi có đọc độ ướt, chép lên một `Texture2D` mỗi khung hình. Khoảng 1 MB mỗi lần, đo ở chặng 4.
- **Tiếng:** bản thử tạo tiếng bằng code qua Web Audio. Unity web [chỉ hỗ trợ âm thanh cơ bản](https://docs.unity3d.com/6/Documentation/Manual/webgl-audio.html), nên bộ lọc tiếng không dùng được. Cách làm: xuất từng tiếng của bản thử ra file WAV, trong Unity chỉ đổi cao độ và âm lượng.
- **Điều khiển:** Input System, một file actions có hai bản đồ phím `Crab1` và `Crab2`, giữ đúng phím của bản thử và thêm tay cầm.
- **Máy quay:** tự viết, chép công thức từ `view.ts`.

## Các chặng

Mỗi chặng xong thì dừng cho Bảo xem rồi mới qua chặng sau.

### Chặng 0: khung và build web

- [ ] `.gitignore`, tạo project, ba assembly, scene `Beach` chỉ có đèn, máy quay và một mặt phẳng.
- [ ] Build web: tắt đa luồng, nén Gzip kèm Decompression Fallback, bật Run In Background, Exception chỉ ở mức Explicitly Thrown.
- [ ] Ghi lại thời gian build, cỡ gói, chỗ trống ổ C.

**Qua khi:** bản web của scene trống mở được trong trình duyệt, không lỗi console. `git status` không có `Library/`.

### Chặng 1: luật thuần

- [ ] Dịch `Terrain`, `Marks`, `Water`, `WaveClock`, bộ sinh số ngẫu nhiên và `Tuning`.
- [ ] Viết `prototype-threejs/test/golden.ts` xuất số mốc từ bản thử ra `Tests/golden.json`.

**Qua khi** test Edit Mode đạt hết:
- 10 số ngẫu nhiên đầu với seed 7: trùng tuyệt đối.
- Độ cao bãi ở 200 điểm, có và không có hố: lệch dưới 0,001.
- Độ sâu nước ở 5 điểm qua ba cỡ sóng: lệch dưới 0,02.
- 200 con sóng: con đầu là sóng vừa, không có hai con to liền nhau.

### Chặng 2: viên cát lăn trong Unity

- [ ] Dịch `World` và viết `UnityPhysics`.
- [ ] Hình khối đơn giản: bãi, viên cát, cua, đồ chơi, mặt nước phẳng theo lưới.
- [ ] Điều khiển, máy quay, bảng chỉnh số.
- [ ] Dịch `run`, `grab`, `stick`, `rules`, `playtest-bugs` thành test Edit Mode.

**Qua khi:** `grab` và `stick` đạt hết, các số dưới đây nằm trong khoảng, và Bảo chơi hai bản cạnh nhau thấy bản Unity không kém.

Số bản thử là đã đo ngày 25/12. Khoảng chấp nhận là mình đặt:

- Đẩy viên 0,5 trong 1,6 giây: bản thử đạt tốc độ 5,27, đi 7,18. Chấp nhận lệch 15 phần trăm.
- Đẩy viên 1,3 trong 1,6 giây: tốc độ 5,01, đi 4,03. Chấp nhận lệch 15 phần trăm.
- Thả viên 0,6 xuống dốc: nhanh nhất 10,1. Chấp nhận 8,5 tới 11,5.
- Đẩy lên cồn: viên 0,8 qua được đỉnh, viên 1,0 thì không.
- Trèo lên viên 0,5 tới 1,3 rồi giữ phím đi tới: đứng được ít nhất 4 giây trong 5 giây.
- Bị viên bán kính 1 lao vào: cua bị cán dẹt rồi bật dậy.

### Chặng 3: sóng, tường và phần cảm giác

- [ ] Nước, bọt, bụi cát, vệt lăn, cát ướt, viền sáng, rung máy quay.
- [ ] Tiếng, dấu hiệu biển rút, cua con reo và bỏ chạy.
- [ ] Màn bắt đầu có bảng phím, nút "Phím" và nút tắt tiếng.

**Qua khi:** chạy qua một nhịp sóng, tổng viên cát không đổi, và tường ra đúng kiểu:
- Sóng nhỏ: tường một và hai tầng còn nguyên.
- Sóng vừa: tường một tầng vỡ một phần (bản thử còn 2 trong 5), hai tầng còn nguyên.
- Sóng to: tường một tầng vỡ gần hết. Hai tầng không chốt số, vì kết quả lệch theo từng bức tường.

### Chặng 4: bản web cho người chơi thử, bản Windows đầu tiên

- [ ] Đo bản web thật trên máy này với 60 viên cùng lăn, so với bản three.js trên cùng trình duyệt.
- [ ] Build bản Windows từ cùng project, chơi hết một nhịp sóng, đo cùng cảnh 60 viên.
- [ ] Đưa bản web lên một trang kín để thử.

**Qua khi:**
- Từ 30 khung hình mỗi giây trở lên lúc nặng nhất. Mục tiêu bình thường là 60.
- Bản web tải lần đầu dưới 30 MB.
- Bản Windows chạy cùng luật, không lỗi, không cần sửa code riêng trong Core.
- Đào hang và đổi cỡ viên không làm khựng hình thấy được.

Nếu chậm: xem Profiler trước, rồi giảm bóng đổ, cho viên xa ngủ sớm, giảm số viên lăn cùng lúc.

## Khác gì `docs/02`

- **Dữ liệu viên cát:** class `Body` như bản thử, không phải `struct Ball[60]`. Mỗi vật có `Id` để sau này lưu và gửi mạng.
- **60 viên là mức trần, không phải số có sẵn.** Bản thử bắt đầu với 15 viên, đào hang thì thêm tới 60. Sóng không làm mất viên nào, luật chính vẫn giữ.
- **Cỡ bãi** 44 x 52, không phải 30 x 40.
- **Lưới nước** 88 x 76 ô rộng 0,5, chạy 50 lần mỗi giây, không phải 64 x 64 ô chạy 25 lần.
- **Vệt lăn** nằm ở CPU, không phải RenderTexture.
- **Hang nối nhau** trong 7 đơn vị, không phải 6.
- **Số chỉnh** là class thường đọc từ JSON, không cần ScriptableObject.
- **Ba khối** `Core`, `Game`, `Tests`, không phải sáu.
- **Sự kiện** là một danh sách đọc sau mỗi lần `World.Step`, không phải C# event.
- **Không có Object Pool,** và không chia vật thành component `WaterBody`, `Pushable`, `Carryable`. Loại vật nằm trong `Body`.
- **Chưa có** `IBallOwner`, `BeachSnapshot` và khối `Net`. Thêm khi làm tới mạng và bản lưu.

## Còn chờ Bảo

1. **Kết quả tự chơi bản thử** (mục 1 trong `docs/03`). Cần trước chặng 2.
2. **Thư viện mạng** (mục 3 trong `docs/03`). Phải cho người chơi web và Windows vào chung phòng. Không chặn chặng nào ở đây.
3. **Tên game.** Đang dùng "Sand & Wave" làm Product Name, đổi sau được.

## Chưa kiểm

- Mọi thứ cần mở Unity: chưa tạo project, chưa build, chưa chạy dòng C# nào.
- Dấu `&` trong đường dẫn có làm hỏng build web không.
- `SyncHeightmap` có đổi khối va chạm ngay trong cùng bước không.
- Tốc độ Rigidbody với 60 viên trên bản web. Bản thử tốn 3,35 mili giây mỗi bước với 60 viên trong Node, nhưng số đó không nói gì về Unity.
