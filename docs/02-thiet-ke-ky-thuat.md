# Sand & Wave: thiết kế kỹ thuật

Dec 22, 2026 · @Bao

**Game này nhỏ về dữ liệu và khó về cảm giác.** Mọi thứ cần tính nằm gọn trong vài trăm KB, nên phần lớn công sức nên dồn vào lăn viên cát và vào chuyện hai người cùng đẩy một viên.

Tài liệu này đi cùng bản [Sand & Wave: thiết kế gameplay](https://claude.ai/artifact/BjFBHjkJdvmpUp3AexWzg6). Câu có link là điều nguồn nói. Câu ghi “đã đo” là mình chạy thử bằng C# và JavaScript, ngoài engine. Còn lại là suy luận, chưa ai chạy.

## Tóm tắt

- **Data Structure:** một mảng cố định 60 viên cát, không tạo thêm và không xóa. Nhờ vậy luật “sóng không lấy mất cát” đúng ngay từ cấu trúc.
- **Algorithm:** nước là lưới 64 x 64 kiểu ống nối giữa các ô, đã đo rất nhẹ. Tường vỡ theo chênh lệch mực nước hai bên.
- **Design Pattern:** chỉ bảy pattern đáng dùng. Không ECS, không DI framework, không event bus.
- **Software Architecture:** luật chơi tách khỏi engine và khỏi mạng. Chơi đơn không cần internet.
- **Game Design Technique:** mỗi kỹ thuật đi kèm một dấu hiệu quan sát được khi cho người chơi thử.
- **Rủi ro lớn nhất:** hai người đẩy chung một viên trên bản web. Vẫn chưa ai kiểm chứng được bằng tài liệu.

## Lỗi thiết kế mình tìm ra khi chạy thử

Mình chạy lưới nước với vài kiểu bãi và tường. Kết quả làm bản gameplay phải sửa hai chỗ:

- **Tường ngắn giữa bãi trống gần như vô ích.** Nước vòng qua hai đầu. Với sóng vừa, độ sâu sau bức tường 5 viên chỉ giảm từ 0,71 xuống 0,69. Tường 12 viên cũng chỉ xuống 0,62.
- **Nước không tự đọng thành hồ.** Bãi dốc đều thì sóng rút là sạch nước.

Cách sửa, cũng đã đo:

- **Cửa vịnh:** hai mỏm đá chừa một khe rộng 5 đơn vị. Cùng năm viên đó giờ bịt kín khe, và tường hai tầng gần như giữ khô phía sau trước sóng vừa.
- **Sân trũng:** phía sau cửa vịnh lõm nông 0,35 đơn vị. Sóng rút rồi vẫn còn một hồ để nằm.

Mình đã sửa bản gameplay và danh sách việc theo hai điều này.

## Từ bản thử three.js sang Unity

Bạn đã chốt ngày 22/12: bản thử làm bằng three.js cho nhanh, bản đầy đủ làm bằng Unity. Mỗi phần dưới đây mở đầu bằng một dòng “Dùng cho”, để biết phần nào thử được ngay trên bản three.js.

### Đúng với mọi engine

- Cấu trúc dữ liệu, lưới nước, luật tường vỡ, nhịp sóng và bản lưu.
- Cách đẩy, cách to ra và cách giữ thăng bằng.
- Ranh giới giữa luật, cảm giác và mạng.
- Toàn bộ phần 5.

### Chỉ của Unity

- Rigidbody, ScriptableObject, assembly definition, DOTween, Input System và Photon Fusion.

### Chỉ của three.js

- three.js chỉ lo vẽ hình, nên vật lý là một thư viện riêng. Bản thử dùng Rapier, và bản JavaScript của nó [cho kết quả giống nhau giữa các máy](https://rapier.rs/docs/user_guides/javascript/determinism/) nếu đầu vào giống nhau. Unity thì [không hứa điều đó trên web](https://docs.unity3d.com/6000.2/Documentation/Manual/webgl-technical-overview.html).
- Mảng `float[]` thành `Float32Array`. Vẽ 60 viên bằng một `InstancedMesh`. Dùng lại `Vector3`, đừng tạo mới mỗi khung hình.

### Từ prototype sang bản đầy đủ

- **Mang theo gần nguyên:** hình bãi và cửa vịnh, nhịp sóng, sức chịu của tường, âm thanh, và mọi điều học được khi cho người chơi thử.
- **Dịch từng dòng:** luật nước, tường và sóng. Mình đã viết cả bản C# lẫn JavaScript, và hai bản cho cùng số viên vỡ ở cả ba cỡ sóng.
- **Phải chỉnh lại:** lực đẩy và độ trơn. Hai bộ vật lý khác nhau, nên cùng con số vẫn ra cảm giác khác.
- **Viết lại:** vẽ hình, điều khiển, máy quay, menu và mạng.

### Ba quy ước để chuyển cho nhẹ

1. **Số chỉnh cảm giác nằm trong một file `tuning.json`.** Unity đọc thẳng file đó vào ScriptableObject bằng [`JsonUtility.FromJsonOverwrite`](https://docs.unity.com/en-us/engine/6000.5/script-reference/unityengine/jsonutility/fromjsonoverwrite). Tên trong JSON phải trùng tên trường, kể cả tiền tố `m_`.
2. **Hai bên cùng bước vật lý 1/50 giây.** Rapier [mặc định 1/60](https://rapier.rs/docs/user_guides/javascript/integration_parameters/), còn Unity mặc định 0,02.
3. **Cùng đơn vị, khác chiều trục z.** Một con cua cao 1 đơn vị ở cả hai. three.js theo hệ tay phải, Unity theo hệ tay trái, nên khi chép hình bãi phải đổi dấu z và kiểm lại góc xoay.

### Khi nào mở Unity

- **Ngay bây giờ, chỉ để thử mạng:** bản three.js chơi một mình nên không trả lời được rủi ro lớn nhất. Mẫu đẩy bóng của Photon chạy được riêng, không cần đợi bản thử.
- **Làm game thật:** sau khi bản three.js qua được chặng viên cát và chặng sóng. Nếu lăn cát không vui thì đổi thiết kế ở three.js rẻ hơn nhiều.

## 1. Data Structure

**Dùng cho:** mọi engine. Riêng chỗ lưu, gói mạng và rác bộ nhớ là chuyện của Unity.

### Viên cát

```csharp
public enum BallState : byte
{
    Buried,
    Loose,
    Carried,
    Stacked,
    Creaking,
    InBurrow
}

public struct Ball
{
    public BallState State;
    public float X;
    public float Y;
    public float Z;
    public float Radius;
    public float Wetness;
    public sbyte SupportA; // -1 = sand
    public sbyte SupportB;
    public float Strain;
}
```

- **Chọn:** `Ball[60]` cấp một lần, số thứ tự trong mảng chính là id. Mỗi viên 32 byte, cả mảng chưa tới 2 KB, đã đo.
- **Vì:** mỗi bước vật lý đều duyệt hết 60 viên, nên mảng liền nhau là nhanh và đơn giản nhất. Đào hang thì lấy một viên đang `Buried`, lấp hang thì trả lại. Tổng luôn là 60.
- **Đánh đổi:** hết viên `Buried` thì đào vẫn ra hố nhưng không có viên mới. Struct dễ bị sửa nhầm bản sao, nên luôn dùng `ref Ball ball = ref m_Balls[i]`.
- **Ai giữ vị trí:** Rigidbody giữ. Mảng chỉ chép lại một lần đầu mỗi bước để luật chơi đọc.

### Xếp chồng

- **Chọn:** mỗi viên nhớ tối đa hai viên đỡ nó, bằng hai số `sbyte`.
- **Vì:** viên trên luôn nằm ở khe giữa hai viên dưới. Không cần cây hay đồ thị.
- **Đánh đổi:** chỉ xếp được kiểu tường ba tầng. Muốn xây tháp tự do thì phải đổi, và đó là một game khác.

### Hang

- **Chọn:** mảng 8 hang, mỗi hang có vị trí, viên đang bịt và số của hang nối với nó.
- **Vì:** hang mới ghép đôi ngay lúc đào với hang lẻ gần nhất trong 6 đơn vị. Đường đi không đổi nữa, nên người chơi học được.
- **Đánh đổi:** không có mạng hang nhiều nhánh.

### Hố là chỗ lõm thật

- **Chọn:** cả bãi là một lưới độ cao duy nhất. Đào hố là hạ lưới xuống ở chỗ đó. Vật lý, nước và hình vẽ cùng đọc lưới này, nên không phải tắt va chạm với mặt bãi. Bản thử three.js đã chạy theo cách này.
- **Trong Unity vẫn giữ cách đó:** dùng `TerrainCollider`, và chỉ ghi lại một ô vuông nhỏ quanh miệng hố bằng [SetHeightsDelayLOD](https://docs.unity.com/en-us/engine/6000.0/script-reference/unityengine/terraindata/setheightsdelaylod). Đào xong thì gọi `SyncHeightmap`.
- **Con số 9 mili giây không mang sang được:** bản thử tốn khoảng 9 mili giây mỗi lần đào trong Node. Mình đo riêng phần luật thì chỉ khoảng 1 mili giây. Phần còn lại mình suy ra là Rapier dựng lại cả mặt bãi, gần 37.000 điểm. Một hố chỉ chạm chừng 150 điểm.
- **Đừng dùng MeshCollider cho mặt bãi:** Unity xếp loại không lồi vào nhóm [tốn nhất](https://docs.unity.com/en-us/engine/6000.6/manual/physics-section/physics-overview/physics-optimization/cpu/collider-types), và dựng lại nó lúc đang chơi có thể làm khựng hình.
- **Phải thử trước:** trang của Unity không nói collider đổi ngay hay phải chờ `SyncHeightmap`. Một người trên diễn đàn đo được [khoảng 2 mili giây cho 7.000 đến 8.000 điểm](https://discussions.unity.com/t/best-deformable-terrain-collider/755645), nhưng đó là năm 2019 và không phải bản web.
- **Đường lùi:** hố giả với `Physics.IgnoreCollision`, nếu đào làm khựng hình trên bản web.
- **Đánh đổi:** hố có vách nghiêng, không có hàm ếch. Đường nối hai hang vẫn là giả.

### Lưới nước và độ ẩm

- **Chọn:** mảng `float[]` một chiều cho độ cao đáy, độ sâu nước và hai chiều chảy. Ô rộng 0,625 đơn vị. Tổng 64,5 KB, đã đo.
- **Độ ẩm mặt cát:** thêm một `float[4096]` dùng chung chỉ số ô, 16 KB. Có nước thì bằng 1, sau đó khô dần trong khoảng 40 giây.
- **Vì:** mọi câu hỏi đều có dạng “ở chỗ này thì sao”, tính ra chỉ số là xong.
- **Đánh đổi:** nước không thấy chi tiết nhỏ hơn một ô. Khô quá chậm thì sau sóng không ai lăn cho viên to ra được, nên số 40 giây phải thử.

### Vệt lăn trên cát

- **Chọn:** một RenderTexture 512 x 512 một kênh, khoảng 256 KB. Mỗi máy tự vẽ, không lưu, không gửi qua mạng.
- **Vì:** vệt chỉ để nhìn. Lưu từng vệt thành danh sách thì vừa tốn vừa không ai cần.
- **Đánh đổi:** bạn vào sau sẽ không thấy vệt cũ.

### Đồ trôi và nhịp sóng

- **Dép, bóng, vịt:** mỗi món là một GameObject bình thường. Có vài món nên không cần cấu trúc riêng.
- **Nhịp sóng:** chỉ lưu giờ bắt đầu và một số seed. Pha và cỡ sóng đều tính ra được, nên mọi máy tự ra cùng một con sóng.

### Bản lưu

- **Chọn:** một `BeachSnapshot` có số phiên bản, gồm viên cát, hang, đồ và giờ sóng. Ghi bằng JSON, ước chừng vài KB.
- **Dùng ba lần:** lưu bãi, mở bãi thành phòng online, và viết test.
- **Chỗ lưu:** một thư mục cố định dưới `idbfs`. Đường dẫn mặc định của Unity [sinh từ địa chỉ trang](https://docs.unity.com/en-us/engine/6000.6/script-reference/unityengine/application/persistentdatapath), và có người làm game gặp cảnh [mất bản lưu sau mỗi lần đăng bản mới trên itch.io](https://ddmeow.itch.io/psycho-bathroom/devlog/270828/how-to-make-your-save-persistent-through-different-builds-at-itchio-unitys-webgl).
- **Nhớ đồng bộ:** Unity mặc định [không tự ghi xuống trình duyệt](https://docs.unity3d.com/6000.2/Documentation/Manual/web-templates-build-configuration.html), phải gọi `JS_FileSystem_Sync()`. Chế độ tự đồng bộ chỉ nói tới thư mục mặc định.
- **Đừng dùng PlayerPrefs cho ảnh:** trên web nó [chỉ chứa 1 MB](https://docs.unity.com/en-us/engine/6000.7/script-reference/unityengine/playerprefs).

### Gói mạng

- **Phần hay đổi:** vị trí và góc xoay, để NetworkTransform lo.
- **Phần ít đổi:** trạng thái, cỡ, độ ẩm và hai viên đỡ gói vừa trong một `int`: 3, 8, 6, 6 và 6 bit.
- **Ước tính:** 8 viên đang lăn, mỗi viên chừng 40 byte, 32 lần mỗi giây là khoảng 10 KB mỗi giây cho mỗi người nhận. Số này chưa đo.
- **Không gửi:** nước, vệt, âm thanh, cua con. Mỗi máy tự tính.

### Rác bộ nhớ trên web

Trên web, bộ dọn rác [chỉ chạy vào cuối mỗi khung hình](https://docs.unity.com/en-us/engine/6000.6/manual/platform-specific/webgl/develop/memory). Một vòng lặp tạo nhiều rác trong cùng khung hình sẽ phình bộ nhớ ngay.

- Vòng `FixedUpdate` không cấp phát gì. Bước nước đã đo là 0 byte.
- Dùng bản [NonAlloc](https://docs.unity3d.com/6000.0/Documentation/Manual/physics-optimization-raycasts-queries.html) cho truy vấn vật lý, và giữ [Reuse Collision Callbacks](https://docs.unity.com/en-us/engine/6000.6/manual/physics-section/physics-overview/physics-optimization/memory/collision-callbacks) đang bật sẵn.
- Giữ sẵn `WaitForSeconds` của coroutine. Không LINQ, không ghép chuỗi mỗi khung hình.

## 2. Algorithm

**Dùng cho:** mọi engine. Riêng mục “Ai giữ viên cát” viết theo Photon, nhưng ý “người ở gần nhất giữ” dùng được với thư viện khác.

Một khung hình 60 fps có 16,7 mili giây. Các số “đã đo” lấy trên một máy chủ 2,1 GHz, chưa phải Unity web. Vật lý của Unity và phần vẽ hình thì chưa đo, và mình đoán đó mới là chỗ nặng.

### Đẩy và rẽ

```csharp
// Runs only on the machine that owns the ball.
void Push(Rigidbody ball, Vector3 crab, Vector3 input)
{
    Vector3 toBall = ball.position - crab;
    toBall.y = 0f;
    Vector3 dir = Vector3.Lerp(
        input, toBall.normalized, m_SteerBlend);
    if (Vector3.Dot(dir, toBall) <= 0f) return;
    ball.AddForce(dir.normalized * m_PushForce);
}
```

- **Chọn:** hướng lực trộn giữa hướng bạn bấm và hướng từ cua tới tâm viên. Đứng lệch trái thì viên rẽ phải.
- **Vì:** danh sách việc cũ bảo đặt lực ở điểm chạm. Cách đó sai: hướng lực không đổi, nó chỉ làm viên xoáy tại chỗ. Mình đã sửa.
- **Chỉnh:** bắt đầu với `m_SteerBlend` 0,6. Ngừng đẩy khi viên đã nhanh bằng cua.
- **Chi phí:** vài phép tính cho mỗi cặp cua và viên đang chạm.

### Lớn lên

```text
if on dry sand and rolling:
    radius += distance * 0.0125
    when it grew by 2 percent:
        apply scale, mass, and lift the center
```

- **Vì:** với tốc độ 4 đơn vị mỗi giây, viên nhỏ thành viên vừa sau khoảng 5 giây.
- **Khối lượng:** nội suy theo đường cong 1, 3, 8 thay vì theo thể tích.
- **Đánh đổi:** đổi cỡ từng nấc 2 phần trăm để khỏi dựng lại collider mỗi bước. Mắt gần như không thấy.

### Đứng trên viên

```text
ball rolls toward input
lean += (lean * fall + ballAccel - input * save) * dt
if lean length > 1: slip off
```

- **Chọn:** giả lập thăng bằng bằng một vector nghiêng, cua dính trên đỉnh viên. Bấm hướng nào viên lăn hướng đó, cua lùi chân cho hợp mắt.
- **Vì:** để vật lý thật giữ một viên thuốc trên quả cầu đang lăn thì rất dễ rung, và qua mạng càng tệ.
- **Đánh đổi:** không ngã kiểu ngẫu nhiên. Phải tự thêm động tác vung càng cho buồn cười.

### Hít vào chỗ

- **Chọn:** viên ướt, đi chậm hơn 0,5 và cách một chỗ trống dưới 0,35 đơn vị thì trượt vào trong 0,15 giây, rồi bật `isKinematic`.
- **Vì:** gạch đứng yên không tốn vật lý và không tự rung sập.
- **Chi phí:** xét hết các viên đang là gạch, không đáng kể.

**Bê viên vừa:** muốn có tầng hai thì cua phải bê được viên bán kính tới 0,56, đi chậm lại còn khoảng hai phần ba. Đứng yên mà bấm nút càng là đặt, đang đi mà bấm là ném. Bản thử đã làm vậy.

### Tường vỡ

```csharp
public static void Press(
    ref Ball ball, float load, float strength, float dt)
{
    ball.Strain = load > strength
        ? ball.Strain + dt
        : MathF.Max(0f, ball.Strain - dt);
    ball.State = ball.Strain <= 0f
        ? BallState.Stacked
        : ball.Strain < 1.5f
            ? BallState.Creaking
            : BallState.Loose;
}
```

- **Tải:** mực nước phía biển trừ mực nước phía sau, tính ở tầm cao của viên.
- **Sức chịu:** 0,92 x (0,72 + 0,1 cho mỗi viên kề, tính tối đa hai viên, + 0,24 cho mỗi viên đè lên). Quá sức 1,5 giây thì bung. Đây là số của bản thử three.js. Bộ số đầu của mình là 1,0, 0,1, 0,15 và 2 giây.
- **Viên nào rơi:** viên nào mất một viên đỡ thì rơi theo. Quét mảng hai lần là đủ cho ba tầng, đã thử 20.000 bức tường ngẫu nhiên mà không còn viên nào lơ lửng.

Ở cửa vịnh rộng 5, hai bộ số cho cùng một kiểu kết quả, chỉ lệch một viên. Đo bằng số, chưa ai chơi thử:

- **Sóng nhỏ:** tường một tầng giữ được hết.
- **Sóng vừa:** tường một tầng vỡ 3 trong 5 viên ở bản thử, 2 viên với bộ số đầu. Tường hai tầng đứng vững.
- **Sóng to:** tường một tầng vỡ hết. Tường hai tầng vỡ 5 trong 9 viên ở bản thử, 4 viên với bộ số đầu.

**Đừng coi đó là số cố định.** Trong bản thử, sức chịu của mỗi viên lệch ngẫu nhiên một chút. Mình chạy lại phần luật với 12 bức tường khác nhau, không có Rapier. Sóng nhỏ và tường hai tầng gặp sóng vừa thì lần nào cũng giữ hết. Tường một tầng gặp sóng vừa còn 2 đến 5 viên. Gặp sóng to thì tường hai tầng có lúc đứng nguyên, có lúc sập hết. Như vậy tốt cho game, vì không ai thuộc trước được kết quả.

Đánh đổi: đây là luật bịa cho dễ đọc, không phải vật lý của cát.

### Nước chảy

```text
each step, dt = 0.04 s:
1. flow = flow * exp(-friction * dt)
        + level difference * k * dt
2. scale down flow leaving a cell
   so it never exceeds its water
3. water += inflow - outflow
4. set sea cells to the wave level
```

- **Chọn:** mô hình [ống ảo giữa các ô](https://www.old.cescg.org/CESCG-2011/papers/TUBudapest-Jako-Balazs.pdf), 25 lần mỗi giây, tức hai bước vật lý một lần.
- **Đã đo:** mỗi bước 0,04 mili giây bằng C# và 0,1 bằng JavaScript. Sau 10 phút trong bể kín, thể tích nước không đổi. Đổi bước thời gian từ 1/60 tới 1/15 giây ra kết quả gần như nhau.
- **Bẫy:** ma sát phải viết bằng `exp(-k * dt)`. Lần đầu mình nhân 0,98 mỗi bước, và nước chảy khác hẳn khi đổi bước thời gian.
- **Tường trong lưới:** viên bán kính 0,5 phải tô rộng ít nhất 0,6 đơn vị. Tô đúng 0,5 thì 227 trong 500 bức tường xoay ngẫu nhiên bị rò.
- **Đánh đổi:** không có sóng cuộn đổ xuống. Bọt và tia nước phải vẽ giả.

### Nổi và trôi

- **Chọn:** cua, viên cát và đồ chơi dùng chung một component đọc độ sâu và hướng chảy ở chỗ mình.
- **Lực nâng:** trọng lượng nhân phần chìm nhân hệ số nổi. Bắt đầu với 1,3 cho cát khô và 0,6 cho cát ướt.
- **Lực kéo:** kéo vận tốc của vật về phía vận tốc nước.
- **Chi phí:** khoảng 70 lần đọc lưới mỗi bước.

### Nước xuống hang

- **Chọn:** mỗi hang chưa bị bịt lấy bớt nước ở ô của nó, tối đa 1 đơn vị khối mỗi giây.
- **Vì:** hồ sau cửa vịnh đo được khoảng 18 đơn vị khối, vậy một hang tháo cạn trong chừng 18 giây. Đủ để thấy và để cười.

### Tìm viên gần nhau

- **Chọn:** so mọi cặp. 60 viên là 1.770 cặp, đã đo khoảng 2,4 micro giây.
- **Không cần:** quadtree hay spatial hash, cho tới khi có vài trăm viên.

### Kiểm không mất cát

- **Chọn:** sau mỗi sóng, đếm viên theo trạng thái, tổng phải là 60. Viên nào ra khỏi bãi thì con sóng sau đẩy nó vào vạch rong biển.
- **Khi sai:** báo lỗi đỏ trong bản thử. Đừng tự sửa lặng lẽ, vì đó là bug.

### Máy quay

- **Chung một máy:** nhìn vào điểm giữa hai người, lùi theo khoảng cách, làm mượt bằng `SmoothDamp`.
- **Online:** mỗi người một máy quay, lùi theo cỡ viên đang đẩy.

### Ai giữ viên cát

```text
every 0.25 s, for each loose ball:
    if my crab is nearer than the owner's
       by 0.5 units: ask for the ball
    ignore crabs whose tab is hidden
```

- **Chọn:** máy của con cua gần nhất giữ viên. Đây là cách trong [mẫu nhiều xe đẩy bóng của Photon](https://doc.photonengine.com/fusion/2-shared/technical-samples/advanced-forecast-vehicle-physics).
- **Vì sao có 0,5 và 0,25:** Photon khuyên [đừng xin quyền mỗi bước](https://doc.photonengine.com/fusion/v2/video-tutorials/forecast-physics), nên có khoảng nghỉ và độ trễ. Hai con số là của mình.
- **Hai người cùng đẩy:** máy giữ viên tính lực cho mọi con cua đang chạm, kể cả cua của bạn mình. Vì vậy hướng bấm của mỗi con cua phải được gửi qua mạng.
- **Gạch trong tường:** máy đang giữ viên nào thì quyết định viên đó vỡ hay không. Mỗi viên luôn có đúng một nơi quyết định.
- **Dự đoán:** Forecast Physics đoán chuyển động ở các máy khác. Photon nói trước đó là [gần đúng](https://doc.photonengine.com/fusion/v2/manual/physics/physics-overview), không phải chính xác.

## 3. Design Pattern

**Dùng cho:** mọi engine. Trong three.js, ScriptableObject thành một file JSON, còn Component thành object thường.

### Nên dùng

- **State bằng enum:** cho viên cát và nhịp sóng. Quá tay khi mỗi trạng thái có một lớp riêng. Game Programming Patterns cũng nói enum [đủ dùng cho nhiều trường hợp](https://gameprogrammingpatterns.com/state.html). Riêng cua có dữ liệu riêng theo trạng thái, như độ nghiêng khi đứng trên viên, nên tách lớp khi `switch` bắt đầu dài.
- **Object Pool:** cho 60 viên cát, bọt nước và tiếng động. Pool [cố định thì phải tính trước lúc hết chỗ](https://gameprogrammingpatterns.com/object-pool.html). Ở đây hết chỗ là luật chơi, không phải lỗi.
- **Component:** `WaterBody`, `Pushable`, `Carryable`. Món đồ mới là ghép lại các component cũ. Quá tay khi một component chỉ có một nơi dùng.
- **Observer bằng C# event:** `WaveClock.PhaseChanged`, `Wall.Creaked`, `Ball.Bumped`. Âm thanh, bọt nước và cua con chỉ nghe. Nhớ hủy đăng ký trong `OnDisable`. Quá tay khi luật chơi cũng chạy bằng event, vì lúc đó không đọc được thứ tự.
- **Type Object bằng ScriptableObject:** `BallTuning`, `WaveTimes`, `WallTuning`. Chỉnh số khi đang chạy. Quá tay khi dùng nó để giữ trạng thái lúc chơi.
- **Dirty Flag:** chỉ tô lại tường vào lưới nước khi có viên vào hoặc rời tường.
- **Memento:** `BeachSnapshot` cho lưu bãi, mở phòng và viết test.

### Nên tránh

- **ECS, DOTS:** sinh ra cho hàng nghìn vật. Ở đây có 60.
- **DI framework:** một lớp `BeachBoot` nối tay các phần là đủ cho một người làm.
- **Singleton khắp nơi:** bản online có thể chạy hai phiên trong Editor, biến tĩnh sẽ lẫn. Photon cũng cảnh báo điều này trong [một mẫu của họ](https://doc.photonengine.com/fusion/v2/game-samples/pirate-adventure/tech-design).
- **Event bus toàn cục:** khó tìm ai gửi, ai nghe.
- **Command để hoàn tác:** không có nút hoàn tác. Sóng làm việc đó vui hơn.
- **Behaviour Tree cho cua con:** ba con cua với bốn hành động thì một `switch` là đủ.

## 4. Software Architecture

**Dùng cho:** chiều phụ thuộc, vòng lặp và cách test đúng với mọi engine. Asmdef, Fusion, build và gói là cho bản Unity.

### Các khối và chiều phụ thuộc

Mỗi khối là một assembly definition. Mũi tên là “biết tới”:

```text
Core   -> (nothing)
Play   -> Core
Feel   -> Play, Core
Net    -> Play, Core, Fusion
App    -> all
Tests  -> Core
```

- **Core:** luật thuần: viên cát, tường, nước, nhịp sóng, bản lưu. Không MonoBehaviour, không `Time`, không `Physics`. Thời gian được đưa vào qua tham số.
- **Play:** Rigidbody, cua, máy quay, nối Core với Unity.
- **Feel:** âm thanh, bọt, rung, cua con, DOTween. Xóa cả khối này thì game vẫn đúng luật.
- **Net:** nơi duy nhất biết tới Fusion.
- **App:** khởi động, menu, lưu, bảng chỉnh số.

**Vì:** luật khó như tường vỡ và nước test được trong vài mili giây, không cần mở scene. **Đánh đổi:** phải chép vị trí giữa Rigidbody và mảng mỗi bước, và nhiều file asmdef hơn. Với Fusion, nhớ thêm assembly Net vào [Assemblies to Weave](https://doc.photonengine.com/fusion/current/manual/advanced/network-object-weaving).

### Đường ranh với mạng

```csharp
public interface IBallOwner
{
    bool IsMine(int ballId);
    void AskFor(int ballId);
}

public sealed class LocalOwner : IBallOwner
{
    public bool IsMine(int ballId) => true;
    public void AskFor(int ballId) { }
}
```

- **Chơi đơn:** dùng `LocalOwner`. Không tạo NetworkRunner, không cần internet.
- **Mở phòng:** chụp `BeachSnapshot`, vào phòng, dựng lại bãi từ đó. Một NetworkRunner [chỉ dùng được một lần](https://doc.photonengine.com/fusion/v2/manual/network-runner), nên lần nào cũng là phiên mới.
- **Cách mình không chọn:** chạy chơi đơn bằng chế độ Single của Fusion. Ít code hơn một chút, nhưng bản chơi đơn sẽ phụ thuộc vào Photon.

### Vì sao Fusion kiểu Shared, không phải máy chủ phòng

- GPT gợi ý một máy tính hết vật lý. Với Fusion trên web, kiểu đó [bị tắt mặc định vì chậm và hay rớt](https://doc.photonengine.com/fusion/v2/manual/network-project-config).
- Kiểu Shared chia viên cát cho người ở gần, nên ai đẩy thì thấy phản hồi ngay.
- **Đánh đổi:** tối đa [32 tick mỗi giây](https://doc.photonengine.com/fusion/v2/manual/network-project-config), và dễ gian lận hơn. Game này không có điểm nên gian lận chỉ là phá phòng, và chủ phòng có nút mời ra.
- **Khi máy giữ nhịp bị treo:** người khác phải [tự xin thay](https://doc.photonengine.com/fusion/v2/manual/shared-mode-master-client), Fusion không tự đổi nếu máy đó chưa rớt hẳn. Nhịp sóng chỉ là giờ bắt đầu và seed, nên sóng vẫn chạy đúng trong lúc chờ.

### Một vòng lặp duy nhất

`BeachLoop` gọi mọi thứ theo thứ tự cố định trong `FixedUpdate`:

1. Đọc vị trí từ Rigidbody vào mảng.
2. Cập nhật nhịp sóng.
3. Chạy nước, hai bước một lần.
4. Tính tường: cót két, vỡ, rơi.
5. Đặt lực: đẩy, nổi, trôi.

Đánh đổi: thêm luật mới phải sửa một chỗ chung. Đổi lại, lúc có bug bạn biết chắc cái gì chạy trước.

### Thư mục

```text
Assets/SandWave/
  Core/
  Play/
  Feel/
  Net/
  App/
  Tests/
  Data/     (ScriptableObject)
  Art/  Audio/  Scenes/
```

Hai scene là đủ: `Boot` và `Beach`.

### Test

- **Edit mode, chạy mỗi lần sửa Core:** không viên nào lơ lửng, tổng luôn là 60, nước giữ thể tích, không có hai sóng to liền nhau, lưu rồi mở lại y như cũ.
- **Play mode, một bài:** mở bãi, chạy nhanh ba con sóng, không lỗi.
- **Mạng:** thử tay với hai trình duyệt và độ trễ giả. Tự động hóa phần này chưa đáng công.
- **Không test:** cảm giác lăn. Cái đó cần người chơi.

### Công cụ gỡ lỗi

- Bảng thanh trượt nối thẳng vào các ScriptableObject, có nút chép số ra bộ nhớ tạm.
- Nút tua pha sóng, nút gọi sóng to, nút lưu và mở snapshot.
- Lớp hiện độ sâu nước, tải và sức chịu của từng viên, màu theo máy đang giữ viên.
- Chỉ có trong Editor và bản phát triển.

### Build và đăng itch.io

- **Giới hạn của itch.io:** [500 MB sau khi giải nén, 1.000 file, mỗi file 200 MB](https://itch.io/docs/creators/html5). Game này nên nhỏ hơn nhiều. Mục tiêu của mình là tải lần đầu dưới 30 MB.
- **Tắt đa luồng ở bản đầu:** nó cần SharedArrayBuffer. Trên itch.io, bật mục đó có thể làm [mất quyền đọc bản lưu và Safari phải mở cửa sổ riêng](https://itch.io/t/2025776/experimental-sharedarraybuffer-support).
- **Run In Background:** bật, vì có bạn bè đang chờ ở tab khác. Trình duyệt vẫn có thể làm chậm tab ẩn.
- **Đăng bản:** dùng [butler với `--userversion`](https://itch.io/docs/butler/pushing.html). Một trang kín để thử, một trang công khai.
- **Khác phiên bản:** đưa số bản vào phiên phòng, để hai người khác bản không vào chung.
- **Đo trên máy yếu:** dùng Profiler trên bản build web ngay từ chặng 1.

### Gói cần dùng

- **Unity Personal:** miễn phí khi doanh thu và vốn [dưới 200.000 USD trong 12 tháng](https://unity.com/products/unity-personal).
- **Input System:** [Unity Companion License](https://github.com/Unity-Technologies/InputSystem), miễn phí trong dự án Unity.
- **DOTween bản thường:** [dùng được cho cả dự án thương mại](https://dotween.demigiant.com/license.php), không được phát hành lại bản đã sửa.
- **Photon Fusion 2.1:** [miễn phí 100 người cùng lúc](https://www.photonengine.com/fusion/pricing), cho một game, mỗi tài khoản một lần, đầy là chặn chứ không tính tiền. Mức kế tiếp là 200 người, 8 USD một tháng. Mình xem giá ngày 22/12.
- **Không cần:** Cinemachine, Addressables, UniTask, thư viện lưu game.

## 5. Game Design Technique

**Dùng cho:** mọi engine, và nên thử ngay trên prototype.

Mỗi mục có một dấu hiệu để biết nó có tác dụng. Các ngưỡng là của mình, để bạn bớt phải đoán.

### Phản hồi và juice

- **Dùng vào viên cát:** chạm là có tiếng lạo xạo, bụi cát và viên lún nhẹ. Steve Swink viết rằng [không có phản hồi tức thì thì không có cảm giác](https://www.gamedeveloper.com/design/principles-of-virtual-sensation).
- **Dành chỗ cho im lặng:** viên to thì tiếng trầm và máy quay rung rất nhẹ. Biển rút thì tắt hết. Lúc nào cũng rung thì con sóng không còn gì đặc biệt.
- **Biết là được khi:** người thử lăn viên cát qua lại mà không nhằm mục đích gì.

### Dễ đọc

- **Dùng vào tường:** nước rỉ qua viên sắp vỡ, viên sẫm màu và rung. Khoảng cách biển rút báo cỡ sóng.
- **Hai kênh cho mỗi tín hiệu:** vừa nhìn vừa nghe, để người tắt tiếng hay khó phân biệt màu vẫn hiểu.
- **Biết là được khi:** dừng game ngay trước sóng và hỏi “tường này giữ được không”, từ 7 trong 10 người đoán đúng.

### Luật tự ghép với nhau

- **Học từ Zelda:** đội Breath of the Wild dùng ba luật ngắn cho [nguyên tố và vật liệu](https://gamesbeat.com/the-legend-of-zelda-breath-of-the-wild-makes-chemistry-just-as-important-as-physics/). Nguyên tố đổi được vật liệu, còn vật liệu không đổi được nhau.
- **Dùng vào bãi cát:** nước làm ướt cát. Viên cát đổi đường nước. Nhưng viên ướt không làm ướt viên khô, vì thêm luật đó thì không ai đoán nổi.
- **Biết là được khi:** cứ khoảng 10 phút lại có một chuyện bạn không viết sẵn.

### Nhịp căng và chùng

- **Dùng vào sóng:** hai phút êm để nghịch, ba mươi giây im lặng để hồi hộp, rồi vỡ ra và thả lỏng.
- **Biết là được khi:** trong quãng êm, ít nhất nửa thời gian người ta làm việc khác ngoài xây tường. Ai cũng chỉ xây thì nhịp đang thành hạn chót.

### Động lực từ bên trong

- **Nền:** một nghiên cứu với 1.000 người chơi cho rằng game giữ chân người vì cảm giác [tự chủ, làm được và gắn bó](https://www.rochester.edu/news/printable.php?id=2719).
- **Tự chủ:** bỏ qua sóng cũng được. **Làm được:** đi trên viên cát lâu hơn lần trước. **Gắn bó:** cùng đẩy viên to lên cồn.
- **Không làm:** quà theo sóng, chuỗi ngày đăng nhập, thanh tiến độ.
- **Biết là được khi:** tắt hết đồ sưu tầm mà người thử vẫn chơi lâu như cũ.

### Dạy bằng chỗ đứng

- **Dùng vào phút đầu:** viên đầu tiên nằm sẵn trên dốc, chạm là lăn. Cửa vịnh đầu tiên có sẵn ba viên và thiếu đúng hai.
- **Biết là được khi:** người thử đẩy viên đầu trong 10 giây và tự lấp chỗ thiếu, không cần chữ.

### Chơi thử

- **Cách làm:** theo kiểu RITE, tức là [sửa ngay sau từng người](https://jpattonassociates.com/wp-content/uploads/2015/04/rite_method.pdf) nếu lỗi và cách sửa đều rõ. Đội Age of Empires II đã đổi ngay sau người thứ nhất.
- **Đừng giải thích, đừng hỏi có vui không.** Hỏi “kể lại một chuyện vừa xảy ra”.
- **Ghi bốn số:** lần trèo lên viên, giây nằm nghỉ, viên trong tường trước mỗi sóng, và lần chạm bạn mình mỗi phút.
- **Biết là được khi:** người thử tự kể một chuyện có tên người trong đó.

## Rủi ro kỹ thuật, xếp theo độ nặng

1. **Đẩy chung qua mạng trên web.** Mẫu của Photon rất giống, nhưng không nơi nào mình đọc nói nó chạy trên WebGL ra sao. Thử trước khi vẽ gì cả.
2. **Vật lý Unity trên bản web với 60 viên.** Chưa đo. Bản thử với Rapier tốn khoảng 3 mili giây mỗi bước trong Node, nhưng số đó không cho biết Unity nhanh hay chậm. Đường lùi: giảm số viên lăn cùng lúc, cho viên xa ngủ sớm.
3. **Đứng trên viên qua mạng.** Người đứng và người đẩy ở hai máy khác nhau. Đường lùi: người đứng trên luôn được giữ viên.

## Đã chốt và còn chờ bạn

- **Đã chốt, 22/12:** bản đầy đủ làm bằng Unity, bản thử làm bằng three.js.
- **Còn chờ bạn:** thư viện mạng. Mình chọn Photon Fusion kiểu Shared vì lý do ở phần 4. Nếu bạn đã quen một thư viện khác thì nói mình biết, vì chỉ khối Net phải đổi.

## Đã kiểm và chưa kiểm

- **Đã chạy:** nước, tường vỡ, viên rơi theo và nhịp sóng, bằng C# và JavaScript trên máy chủ. Bản thử three.js cũng đã chạy hang, bê xếp, tường và sóng với Rapier trong Node.
- **Chưa chạy:** mọi thứ cần engine Unity và mọi thứ cần người chơi: tốc độ khung hình thật, âm thanh, cảm giác tay và mạng. Đoạn code có `Rigidbody` chưa được biên dịch trong Unity.
- **Ước tính:** băng thông, cỡ bản lưu, cỡ tải lần đầu và mọi ngưỡng ở phần 5.
- **Unity Personal:** trang của Unity ghi 200.000 USD, nhưng phần mô tả ẩn của trang còn ghi 100.000. Bạn nên xem lại điều khoản trước khi bán game.
