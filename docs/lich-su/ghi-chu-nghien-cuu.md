# Working notes: cozy animal 3D multiplayer for itch.io (2026-12-22)
Ask: research + judgement + ideas. Then Bao split it: (1) high ratings/reviews first, (2) animal + odd ideas. Write-up only, no prototype.
Output: one Claude Doc in Vietnamese, lists not tables (phone).

Ranking decided: 1 Chim tren day (birds on wires = shared melody, async: birds stay when you leave); 2 Thap ngu (sleeping animals left by leavers become platforms); 3 Dan vit noi duoi (co-op duck line); 4 Cho lua cuu; 5 Cho dai nhieu nguoi lai (long dog); 6 Cau ca (not advised).
Why: median itch game ~590 browser plays lifetime (survey of 169 devs, howtomarketagame May 2025), so two strangers almost never overlap. Needs to be fun alone/async.
Ducklings (Pelican Party) is the strong incumbent for the duck idea.

Tech (claims, from official docs read 22 Dec): Fusion 2 Shared Mode is what Photon recommends for WebGL; free 100 CCU for a released game, one app per account. PUN 2 free tier = 20 CCU dev only; Photon advises Fusion for new projects. NGO + Relay works on web over wss.
itch.io: 500 MB extracted, 200 MB/file, 1000 files. itch does not seem to pass query params to the game iframe (user reports), so use room codes.
Could not: open live itch lists in browser (429); used stored copies via fetch, some undated. Normcore price not found.
Open for Bao: which idea to prototype.
Status 2026-12-22: Claude Doc "Game thú cozy multiplayer 3D cho itch.io" made (id d810264a-7ec6-43d7-8ce0-20506f39b874, body node 4c8c2ded-1479). Re-read before editing.
Waiting on Bao: pick the prototype idea (Chim trên dây / Tháp ngủ / Đàn vịt nối đuôi). After the pick: write the detailed prototype spec. Building it was not asked for.

## 2026-12-22 later: top 20 species (Bao: "sort theo so luong game... top 20", "+ tong rating review luon")
Method: count = header of the plain/newest tag page (NOT the top-rated page: that one lists only rated games, e.g. capybara 143 all vs 53 rated). Ratings = sum of the 36 games on top-rated/tag-X, same for all species. itch merges dog->Dogs, frog->Frogs; duck/ducks, bird/birds, bunny/rabbit are separate.
Ratings top36: cats 24960, dogs 13856, snake 1301, frogs 9308, dino 2569, chicken 1727, fish 656, bird 1963, duck 657, monkey 418, penguin 579, mouse 478, fox 304, bunny 802, sheep 420, spider 661, bee 531, horses 2353, insects 456, gorilla 170.
Below top 20: bear 293 (ratings page unreadable), shark 290, cow 285, rat 279, crab 273, turtle 269, hamster 251, worm 244, wolf 240, raccoon 206.
Odd: pufferfish 12/20, tardigrade 7/2, hermit crab 4/4, garden eel 2/13. salp, decorator crab, weaver bird: tag pages failed.
Fetch limit: ~10 pages per batch, plain pages sometimes generic, newest/ works.
Added to the Doc as "Top 20 loài theo số game", before "So hai hướng và xếp hạng". Rest of Doc left unchanged (still says Chim tren day first).
Open: which animal Bao wants gameplay sketched for (oc muon hon / luon vuon / ech).

## 2026-12-22 later: gameplay design research (Bao: "neu design multiplayer voi theme la animal thi nen design gameplay nhu nao")
New Doc "Design gameplay cho game thú multiplayer": id d4bb3d32-a368-49eb-bc33-a666d5f07fe3, body node b3acf51a-0f78, link https://claude.ai/artifact/TGbrKsFBYNAbgCDFdNnH6i
Recommendation: side by side first, optional shared moment every ~5 min, traces for later players. Rejected: required co-op, pure hangout, competitive, life-sim MMO, voice-chaos co-op.
Otter is only the worked example; Bao has NOT picked an animal.
Correction to earlier talk: otter co-op games exist (That One Otter Game: free, local 2p, 87% of 1385; Otter Chaos has online, Steam page says coming soon; The Two Otters 2028, kelp tether).
Open for Bao: prioritise friends inviting friends (my pick) or strangers meeting. Next after answer: tune the structure and write the prototype spec. Animal still open too.

## 2026-12-22 11:20 VN: Bao chose friends + single player, strangers via waiting room. Gameplay Doc edited (rev 4)
Added section "Bạn bè và chơi đơn trước, người lạ là một cánh cửa mở thêm" (3 states of one world), reordered tests to 7 steps, removed the "Điều bạn cần chọn" section, added unverified tech points to the limits.
Tech findings (docs): Fusion GameMode.Single = offline, not counted in CCU; NetworkRunner is one-use so solo->online needs shutdown + new runner + respawn from own data; hidden->visible room is live (only Shared Mode Master Client can set); rooms are per region so the code must carry region; free 100 CCU is hard-capped, extra clients rejected. itch build path changes per upload, so Unity saves can be lost: use a fixed save folder; Safari in iframe: no IndexedDB per Unity docs. NOT verified: Single mode on WebGL, hidden Fusion room joinable by name, saves on Safari.
Not yet reported to Bao: report together with the next piece.
## Next ask (Bao: "cần research xem animal có nhiều tập tính đưa vào làm game được")
Wide search, ranked shortlist by behaviours that make gameplay, sourced, same questions for every animal, otter gets no head start, closest existing games for the top few, recommend + runner-up + switch conditions. Vietnamese, lists, no tables.

## 2026-12-22 animal behaviour research done
New Doc "Con vật nào có nhiều tập tính làm game được": id 38f60ab1-0da2-4f96-aa3c-bd81617204c2, body 150586b2-a8ae, https://claude.ai/artifact/82xhhRMmRgYkk1Emiq7ryX ; linked from the gameplay Doc.
Top 5: beaver 9 usable behaviours, prairie dog 8, kea 7, sea otter 6, octopus 8 (weak for groups). Others 2-6. Counts are my judgement.
Recommend prairie dog (cầy thảo nguyên); runner-up beaver. Why not beaver first: water tech on web + crowded co-op soon (Best Dam Game online 4p, Dec 2026; DAM IT online 8p, TBA; Beaver Creek solo; Urban Beaver web solo prototype). Prairie dog: only a 2020 jam sim found, no multiplayer.
Switch to beaver if digging is not fun in a 2-minute test, solo matters much more than friends, or a rising-water test runs light on the web.
Open for Bao: pick prairie dog or beaver (or keep otter). Next after pick: write the gameplay for that animal in the gameplay Doc, replacing the otter example. Building a prototype still not asked for.

## 2026-12-22 prairie dog deep dive (Bao: sketch + deeper behaviour for multiplayer + gameplay design). Exploring, NOT locked.
New Doc "Game cầy thảo nguyên: tập tính và gameplay": id 5ce32682-9c32-4467-9527-e26ba7385bd3, body d0cd1cce-25de, https://claude.ai/artifact/CUGVAnD4ZP8zXt8nYkRd6J ; linked from the animal ranking Doc.
Core: dug earth becomes the mound that keeps rain out; ~20 min session = one day (morning, midday dig, afternoon rain huddle, dusk jump-yip, sleep). Cutaway slice: 3D meadow above, burrow below in one frame. Grid digging drawn rounded. Rooms all do something, no inventory, no shovel upgrades. Burrow belongs to the room opener; guest room + sleeping friend stay behind.
Main risk: grid digging may not feel good; test 1 = dig 2 min, 5 people, at least 3 keep going.
Uncertain science: jump-yip meaning debated (Hoogland all-clear vs Hare probing, 27 initiators); alarm-call shirt colour claim is one group's, no critique found to read.
Coordinator draws the cute sketch in the main chat, not here.
Open for Bao, first: cutaway view (my pick) or 3D tunnels. Then: whose burrow, 4 vs 8 players, any scare, an ending. Next after answer: detail the digging test spec. Building not asked for.

## 2026-12-22 prairie dog gameplay v2 (Doc rev 4)
Bao: v1 "chưa đủ fun, chill, relax, chưa đủ multiplayer"; then "đang phân tích sâu cho cầy thảo nguyên mà" (stay on this animal, no switching). Camera/cutaway question dropped.
v2 replaces the whole gameplay part; behaviour part kept with new "Thành cách chơi" lines. v1 text is in the Doc's history.
Base loop: "Lỗ vừa một con rưỡi" (1 slips through, 2 get stuck, 3+ pop like a cork, then everyone lies in the sun). Alternatives compared: Trốn chen (sardines), Dàn hú (holes as notes). 4 buttons: chui, hú, ôm, nằm. Lying player can't be pranked. No underground camera: a moving grass bump shows who is in the tunnel. Alarms only by players. Tower stacking postponed (network + no source). Digging = 3 s to open a hole.
Solo: about 8 machine neighbours, goal is to fit the whole town in one hole. Strangers need a nose touch before pranks.
Network: no shared physics; hole = ordered occupant list, pop = one event. Untested.
First test: 2 gamepads, 1 machine, 4 holes, 2 neighbours, capsule characters, 3 pairs of friends.
Main risk: the pop joke wears thin. Open for Bao: which loop is the base.

## 22/12 Dã tràng (đang làm)
- Bao: "Đào sâu dã tràng". Cầy CHƯA bị bỏ; câu hỏi vòng chơi cầy vẫn treo.
- Tập tính đã đọc: con nhỏ giữ hang bằng cách ngồi im 100%, chạy về hang 88,5%, đánh tay đôi 38,2% (J Ethol 2001, abstract, link.springer.com/doi/10.1007/s101640170004); khoảng nửa số cua giữ hang cũ, số còn lại chiếm hang trống, đào mới hoặc nhập đàn đi lang thang (Cambridge J Zool, abstract, Dotilla Kenya); hình trang trí có loại của từng con và loại cả nhóm (palaeo-electronica 2024); vẽ như kim đồng hồ, chừa lối chạy về hang (arxiv 1709.00410); đực vẫy càng (JCB 25/4), giao phối cưỡng ép (JCB 13/4) = mặt khắc nghiệt.
- Không thấy nguồn nào nói nhiều con chung một hang: ý "cả đám chen một hang" là bịa thêm.
- Rất giống: Before the Tide (becher.itch.io, LD51): multiplayer, web, vẽ cát, sóng 10 giây; Theme hạng 2, Innovation 13, Fun 274. Sandvas: vẽ cát một mình trên web. Dã Tràng (datranggame.games) 2027, một người chơi, tên đã bị dùng.
- Steam Sandcastle 15/12/2026, một người, 95% của 639 review.
- XONG tài liệu dã tràng: artifact LfWpFQcGS9k2KCBRM3UjMu (project 9f3e458f-3c34-423a-b76a-808213a0937c, body 032bbfb6-eb52). Tài liệu cầy không đổi.
- Luật nền: "Viên cát nào cũng có thể là bạn mình" (cuộn tròn ngồi im = viên cát; bị bưng thì mở mắt). Nút: rải, cuộn, bưng, giơ càng. Sóng do cả nhóm cùng giơ càng gọi, không phải hạn chót. Sóng xóa cát, để lại bạn bè.
- Bỏ: vòng bức tranh chung đứng một mình (Before the Tide: vui thấp), vòng chung một hang (sóng thành hạn chót, trùng ý cầy).
- Mình nghiêng về dã tràng CÓ ĐIỀU KIỆN; thua cầy ở chạm nhau, bầy đàn thật, đối thủ (Dã Tràng 2027, Meccha Chameleon 91%/52.140), và thử cần 2 màn hình sớm hơn.
- Đang chờ: Bao chọn dã tràng hay cầy. Nếu cầy: còn câu hỏi vòng nền. Bước sau: viết chi tiết bài thử vui đầu tiên.
- Tên game chưa đặt; "Dã Tràng" đã bị dùng.

## 22/12 Dã tràng: mở rộng hướng design (Bao CHỌN dã tràng)
- Bao: se cát + đào hang, single vs multiplayer, ưu tiên fun/relax/chill, góc nhìn rộng, đa dạng, đặc sắc. Chưa nói thích hay không "viên cát là bạn mình". Viết tài liệu MỚI, giữ nguyên tài liệu so sánh.
- Đào hang (palaeo-electronica 2024): Dotilla hang I/J, 5-6 cm, vài mm, cổ thắt; bịt cửa trước triều; mái igloo ở cát rất ướt, xoay người bọc bọng khí. MEPS 354: hang chỉ đào được ở độ ẩm vừa.
- Cảm hứng đã đọc: bóng tennis lăn trên lâu đài cát (secondthoughts.ai) = hầm là "teleportation device", trẻ lạ tự nhập nhóm; trống đất hát trống quân (nhandan.vn post998824) = đào hố, ván, dây, hát đối đáp; pháo đất (nhandan post998414, vietnamplus post1137914); Sea Organ Zadar (Wikipedia); dorodango (mentalfloss, Wikipedia); ô ăn quan (Wikipedia); Townscaper (pcgamer).
- Đối thủ: A Game About Digging A Hole Together 4/12/2026, bãi biển nhiệt đới, 4 người, $5.99, đào-bán-nâng cấp. Marble World 89%/1.276 chơi đơn; marblebuilds; Golf It! 89%/12.137 multi + editor.
- Digger: WebGL limited no persistence; gửi tham số đào thay vì voxel.
- XONG tài liệu bảy hướng: artifact 5eTArm7Yh5TcqYbjLKURzV (project 259f33b2-9372-4426-a2db-e2f2d415971e, body e9c95ae7-4854, rev 5). Bản so dã tràng/cầy giữ nguyên.
- Bảy hướng: Máng cát, Bãi cát biết hát, Viên cát là bạn mình, Cát có nhân, Viên cát khổng lồ, Hội làng trên cát, Sóng trả lời.
- Mình chọn 1+2: cụ còng thả viên cát liên tục, đào = chạy, đổi dòng ngay lập tức, hang kêu nốt, cả nhóm gọi sóng thì mọi viên chạy qua mọi đường rồi phẳng lì. Hướng 3 giờ chỉ là gia vị.
- Kỹ thuật (chưa thử): không voxel, gửi nét đào, viên cát chạy theo rãnh, hầm = hai cửa nối nhau. Rủi ro: lệch viên cát giữa hai máy lúc đào chặn.
- Đang chờ: Bao chọn 1 hoặc 2 hướng. Bước sau: viết chi tiết bài thử vui đầu tiên (thử máng trước, nhạc sau).

## 22/12 Bao BỎ cả bảy hướng
- Lời Bao: "7 ý này đều chưa thấy đạt fun, chill, relax => vẫn đang nhấn mạnh và đi theo ý nghĩa của câu thành ngữ là làm việc công cốc".
- Cách hiểu của chat (Bao CHƯA xác nhận): bỏ nghĩa công cốc, dã tràng chỉ là cua nhỏ dễ thương, thành quả ở lại; cần một chỗ để la cà với bạn, không phải một luật chơi.
- Ba ý mới do chat đưa ra: Xóm dép lạc (chat chọn), Công viên cát, Bãi biển đêm (2 và 3 có thể nằm trong 1).
- Đang chờ Bao trả lời. Trước đó KHÔNG viết tài liệu mới, KHÔNG viết bài thử vui. Khi tiếp: tránh sóng xóa, cụ còng se mãi, "công cốc".

## 22/12 Phân tích sâu gameplay (Bao: "vậy bắt đầu phân tích sâu thiết kế gameplay")
- Nền theo lời Bao: lăn cát chắn sóng, Hybrid, đơn + bạn bè, phòng chờ người lạ, fun/chill/relax. Xóm dép lạc là đề xuất của chat, phải bỏ được. Đọc /channel_private/gpt-da-trang.md + 3 phác thảo.
- ĐỐI THỦ SÁT: Dam Fools (Steam 5575120, sắp ra; playtest 5/12/2026): 1-4 hải ly góc nhìn thứ nhất, xúc cát đắp đập chắn nước, đồng hồ, 3 sao, Extra Time. Khác: có giờ, có thắng thua, không sandbox tự do được nhắc tới.
- SandFlow (đơn, sắp ra), Sand Siege, Against the Tide (itch, đơn), Sandcastle (đơn, 95%/639).
- Khen chê: Sandcastle: thích sóng gặm lâu đài; chê sập quá nhanh, mục tiêu bắt buộc chán; sóng đầu quá mạnh, chế độ êm vui hơn. WEBFISHING: hay với bạn; chê bản đồ nhỏ, lặp, phòng công cộng bị phá, mất save.
- Kitfox: phần thưởng bên ngoài + áp lực + bị ép xã giao làm mất cozy.
- Kỹ thuật: Fusion 2 Shared: docs khuyên Forecast Physics cho vật lý đẩy chung (doc/fusion/2-shared/manual/physics); Physics Addon chỉ Client/Server. Trang forecast không nói rõ WebGL. Unity web: vật lý không giống hệt giữa nền tảng; rigidbody ngủ thì gần như miễn phí.
- Bao (08:01): "ý bên GPT sẽ nắm chủ đạo". Xóm dép lạc chỉ còn vài món bối cảnh.
- XONG tài liệu "Sand & Wave: thiết kế gameplay": artifact BjFBHjkJdvmpUp3AexWzg6 (project 56e15cb0-61a7-436d-bbaf-30f4d674e137, body 5423e266-016c). "Sand & Wave" là tên tạm của GPT.
- Thay đổi so với GPT: sóng lớn gọi bằng vỏ ốc (có tùy chọn theo nhịp); vạch rong biển chia vùng an toàn; vỡ tường không mất viên nào; vũng khách cho người lạ; thử mạng sớm; không chế độ riêng; 3 cua con khán giả.
- Cát: cách A (viên vật lý, 40-60 viên) + vết/hố làm sẵn; nước lưới thô. Mạng: Fusion Shared + Forecast Physics, chưa thử trên WebGL.
- Đang chờ Bao: sóng gọi (mình chọn) hay theo nhịp (GPT). Để sau: bạn bè phá tường nhau tới đâu.
- Bước sau: chia bài thử thành danh sách việc trong Unity. Chưa được yêu cầu dựng prototype.

## 22/12 15:13 Bao CHỐT: "Sóng tự tới theo nhịp"
- Đã sửa bản thiết kế (artifact BjFBHjkJdvmpUp3AexWzg6, rev 23): vòng 4 phút theo GPT (êm 2 phút, rút 30 giây, sóng 30 giây, dư âm 1 phút), không số đếm, tường còn đứng ở lại, chủ phòng chỉnh nhịp. Bỏ vỏ ốc gọi sóng.
- Thêm "Danh sách việc trong Unity": 43 việc, chặng 0 khung, 1 viên cát và dốc, 2 hang, 3 nhịp sóng/nước/tường, và chặng mạng song song. Con số là ước lượng, chưa đo.
- Nguồn mới: Photon có mẫu nhiều xe đẩy chung quả bóng lớn (advanced-forecast-vehicle-physics, 2.1.1): máy của xe gần nhất giữ bóng; trang không nói tới WebGL. Forecast cần Fusion 2.1; mass phải tự đồng bộ, isKinematic tự đồng bộ; vật không có drag dễ lắc.
- Đang hỏi Bao: có muốn mình viết code C# chặng 0 và 1 không. CHƯA được đồng ý. Ở đây không chạy được Unity nên code sẽ chưa được chạy thử.

## 22/12 15:36 Bao: "cần phân tích tiếp cho Data Structure, Algorithm, Design Pattern, Software Architecture, Game Design Technique"
Kế hoạch: một tài liệu MỚI tiếng Việt, liên kết với bản Sand & Wave. Câu hỏi viết code C# gác lại, hỏi sau.
Đã đo (C# .NET 8 và JS trên máy chủ Xeon 2.1GHz, CHƯA đo trong Unity web): lưới nước 64x64 kiểu ống ảo: 0,04 ms (C#), 0,1 ms (JS) mỗi bước, 64,5 KB, không cấp phát, giữ nguyên thể tích sau 10 phút. So mọi cặp 60 viên: 2,4 micro giây, khỏi cần spatial hash. Ma sát phải exp(-k*dt).
PHÁT HIỆN: tường 5 viên giữa bãi trống gần như vô ích (độ sâu sau tường 0,39 -> 0,39; 0,71 -> 0,69), nước vòng qua hai đầu; 12 viên cũng chỉ giảm chút. Phải có cửa vịnh hẹp (5 đơn vị giữa hai mỏm đá): khi đó 5 viên chặn hết sóng vừa. Và sân sau phải trũng nông (0,35) thì nước mới đọng thành hồ, không trũng thì rút sạch.
Độ bền chỉnh được: gốc 1,0, +0,1 mỗi viên kề, +0,15 viên đè trên, chịu quá 2 giây thì bung: sóng 1,2 giữ hết; 1,8 một tầng vỡ 2/5, hai tầng giữ; 2,4 một tầng vỡ hết, hai tầng vỡ 4/9.
Viên tô vào lưới nước bán kính >= 0,6 (viên bán kính 0,5) mới kín: 0,5 rò 227/500, 0,6 rò 0/500.
Sửa việc: đẩy lệch bên phải trộn hướng cua với pháp tuyến cua->tâm viên (đặt lực ở điểm chạm chỉ làm viên xoáy). Nước không phải chỗ nặng nên đừng giảm lưới trước.
Photon: Shared giới hạn 32 tick; Host trên WebGL tắt mặc định, không ổn định; master treo cần RequestMasterClientReassign. Giá: free 100 CCU (1 app, 1 lần/tài khoản, trần cứng), 200 CCU 8 USD/tháng.
itch: SharedArrayBuffer mất localStorage, Safari phải popup -> tắt đa luồng. Bộ nhớ: GC web chỉ chạy cuối khung hình.
- 15:43 Bao: "prototype sẽ cần làm = threejs cho nhanh". Thread khác dựng ở /mnt/project-files/prototype-threejs/, mình KHÔNG đụng vào. Bỏ hẳn câu hỏi code C#. Bao chưa nói engine cho bản đầy đủ.
- XONG tài liệu kỹ thuật: artifact BCDtk5Lu8BnizccHMVGMbK (project 528c835b-b473-4bfb-99ba-371e2df981ae, body 49792bae-5e5e, rev 5). Mỗi phần có dòng "Dùng cho".
- Đã sửa bản gameplay (rev 35): cửa vịnh, sân trũng, đẩy lệch bên, đứng trên viên, đo hiệu năng.
- Luật không cần engine: /mnt/project-files/sand-wave-rules/rules.js + README (bản JS ra cùng số viên vỡ với C#). Tin nhắn cho thread prototype bị từ chối gửi, nên báo qua chat chính.
- Chờ Bao: engine cho bản đầy đủ (mình nghiêng Unity, nên chọn sau khi chơi thử prototype); rồi mới tới thư viện mạng.
- 15:50 Bao CHỐT: bản đầy đủ làm bằng "Unity" (bản thử three.js, stack Rapier + TypeScript + Vite). Hai tài liệu đã chỉnh: thêm ba quy ước chuyển (tuning.json, bước 1/50, đổi dấu z) và "Khi nào mở Unity".
- Đang hỏi Bao: phần mạng dùng Photon Fusion? Nếu đồng ý thì viết hướng dẫn từng bước chạy mẫu đẩy bóng của Photon trên web với hai trình duyệt. Tài khoản và App ID là Bao tự tạo.

## 22/12 16:20 Chat chuyển kết quả từ bản thử three.js (Bao KHÔNG hỏi gì mới)
- Đã đưa vào hai tài liệu: hố là chỗ lõm trong một lưới độ cao; cua bê viên bán kính tới 0,56, chậm còn 0,68; đứng yên = đặt, đang đi = ném; sức chịu 0,92 x (0,72 + 0,1 kề (tối đa 2) + 0,24 mỗi viên đè), 1,5 giây. Ghi rõ "đo trong Node, chưa ai chơi thử". Danh sách việc giờ thêm một việc (bê viên) ở chặng 1.
- Số còn đứng: bản thử 5,2,0 / 9,9,4; bộ số đầu của mình 5,3,0 / 9,9,5 (KHÔNG trùng hẳn, lệch 1 viên). Code bản thử có thêm lệch ngẫu nhiên ±0,12 theo id viên. Mình chạy lại phần luật với PhysicsPort giả (không Rapier), 12 bức tường: sóng nhỏ và hai tầng/sóng vừa luôn giữ; một tầng/sóng vừa còn 2-5; hai tầng/sóng to 0 hoặc 9. Đừng coi số viên là cố định.
- Đào ~9 ms trong Node: phần luật (lưới, dấu vết, đáy nước) ~1 ms, còn lại suy ra là Rapier dựng cả heightfield 177x209. Unity: thử TerrainCollider + SetHeightsDelayLOD vùng nhỏ, đường lùi IgnoreCollision. Tài liệu Unity không nói lúc nào collider cập nhật.
- Chưa cài Rapier ở đây (cần Bao đồng ý nếu muốn chạy test của bản thử), nên 3 ms và 9 ms là số của thread kia.
- Câu hỏi Photon Fusion vẫn đang chờ trên thẻ.
