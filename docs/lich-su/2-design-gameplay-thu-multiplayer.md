# Design gameplay cho game thú multiplayer

Dec 22, 2026 · @Bao

**Nên để người chơi chơi cạnh nhau trước, rồi thỉnh thoảng gặp nhau ở một khoảnh khắc chung.** Mỗi người luôn có việc vui để làm một mình. Có thêm người thì vui hơn, nhưng không bao giờ bị kẹt vì thiếu người. Thứ tự ưu tiên là chơi đơn và bạn bè, rồi mới mở cửa cho người lạ.

Tài liệu này dùng được cho mọi con vật, rái cá chỉ là ví dụ. [Bản nhận định trước](https://claude.ai/artifact/TgTqQTTEYPYtxCK3J7x9Kh) xếp Chim trên dây số 1, nhưng bản đó viết trước khi bàn tới thú lạ và rái cá.

Chỗ nào ghi **Bằng chứng** là từ game hoặc bài viết có link. Chỗ nào ghi **Quyết định** là suy luận của mình.

## Cấu trúc nên dùng

1. **Lớp một mình:** một động tác của con vật, lặp lại 10 đến 30 giây vẫn đã tay.
2. **Lớp cạnh nhau:** làm cùng việc đó gần người khác thì đẹp hơn, nhanh hơn hoặc buồn cười hơn.
3. **Lớp khoảnh khắc chung:** khoảng 5 phút một lần, có một dịp kéo mọi người lại. Một người cũng làm được, tám người thì thành cảnh đáng nhớ.
4. **Lớp dấu vết:** người đã thoát để lại thứ gì đó cho người đến sau.

### Những cấu trúc mình đã loại

- **Bắt buộc phối hợp** (KeyWe, PHOGS!): rất vui với bạn thân, nhưng người lạ dễ bực và chơi một mình thì yếu.
- **Chỉ để đi dạo và gặp nhau** (Idyll, một phần của Meadow): đẹp, nhưng nhanh hết việc.
- **Thi đấu hoặc party game:** dễ hiểu, nhưng mất phần relax.
- **Life sim kiểu MMO** (Spirit Crossing): cần quá nhiều nội dung cho một người làm.
- **Co-op hỗn loạn có voice** (kiểu PEAK): rất mạnh với nhóm bạn, nhưng [nhiều người thấy kém vui hẳn khi chơi một mình](https://en.wikipedia.org/wiki/Friendslop).

## Mổ xẻ các game đã có

### Meadow

- **Vòng chơi:** làm con vật, chạy trong đồng cỏ, nhặt đồ để mở bộ lông và biểu cảm.
- **Cùng nhau:** [khoảng 30 con thành một đàn](https://www.engadget.com/2016/11/08/might-and-magic-meadow-shelter-mmo-preview/), không cần ai giải thích. Vài khối đá cần đúng loài mới phá được.
- **Vì sao bỏ:** [review chê](https://steamcommunity.com/app/486310/negativereviews/?browsefilter=toprated) lặp lại, ít mục tiêu, không mở đá được khi một mình, và sau vài năm chỉ còn khoảng 10 người.

### WEBFISHING

- **Vòng chơi:** câu, bán, mua cần và đồ trang trí. Phòng tối đa 12 người.
- **Cùng nhau:** đàn guitar, vẽ phấn, trải khăn picnic. Một [bài phân tích](https://hyperfixt.neocities.org/games/webfishing) gọi nó là chỗ tụ tập: câu cá chỉ để tay có việc trong lúc nói chuyện.
- **Vì sao bỏ:** [game ngừng cập nhật, mất file save, phòng công khai thiếu an toàn, lặp lại](https://vaporlens.app/app/3146520/webfishing).
- **Đáng nhớ:** ở đây con vật chủ yếu là ngoại hình, mà game vẫn thành công. Hoạt động chung quan trọng hơn con vật.

### Sheepherds!

- **Vòng chơi:** chó lùa cừu, nhuộm và xén lông, không giới hạn thời gian.
- **Cùng nhau:** mỗi người chặn một phía. Nút sủa cũng được khen.
- **Vì sao bực:** [chơi một mình quá khó và cừu không nghe lời](https://vaporlens.app/app/3006280/sheepherds.md).

### KeyWe và PHOGS!

- **Cùng nhau:** chia nút bấm trong bưu điện, hoặc hai đầu của một con chó.
- **Điểm mạnh:** cười vì lỡ nhịp.
- **Điểm yếu:** KeyWe [hợp nhất với hai người](https://shacknews.com/article/126417/keywe-review-two-birds-one-job). Người review PHOGS! gặp [lỗi và mất kết nối khi chơi online](https://pcgamer.com/phogs-review).

### Ducklings

- **Vòng chơi:** gom vịt con, dắt về tổ, nâng cấp tổ. Hiểu trong vài giây.
- **Một mình:** các con vịt khác có vẻ là máy, và [có người tưởng là người thật](https://pelicanparty.itch.io/ducklings).
- **Vì sao bỏ:** mất tiến trình, và lên cấp tối đa trong chưa tới hai giờ.

### Flock

- **Vòng chơi:** bay, tìm sinh vật, thêm vào đàn.
- **Điểm yếu:** [đàn chủ yếu để ngắm](https://www.gamesradar.com/games/adventure/flock-review), nên việc sưu tầm thành thủ tục. Thứ gom được phải đổi cách chơi.

### Spirit Crossing

- **Điểm mạnh:** người chơi khen là [ở cạnh nhau mà không bị ép](https://steamcommunity.com/app/2321960/reviews/?browsefilter=toprated).
- **Vì sao bỏ:** nhiệm vụ khóa theo thời gian, giới hạn mỗi ngày, xếp hàng vào server và gói trả phí.

### Tóm lại, người chơi bỏ vì

1. Hết việc để làm.
2. Không còn ai online.
3. Bị kẹt vì thiếu người.
4. Điều khiển khó chịu.
5. Bị ép quay lại hoặc bị ép trả tiền.

## Chín nguyên tắc và quyết định đi kèm

### 1. Động tác trước, con vật là lý do

- **Bằng chứng:** ngỗng trong Untitled Goose Game chỉ làm việc ngỗng làm: [kêu, chạy, vươn cổ, vỗ cánh](https://www.gamedeveloper.com/game-platforms/road-to-the-igf-house-house-s-i-untitled-goose-game-i-). Snake Pass bắt đầu từ [một sợi dây rơi trông giống rắn](https://www.nintendo.com/en-gb/News/2017/April/The-Making-Of-Snake-Pass-1213865.html).
- **Quyết định:** một cách di chuyển, một nút hành động, một nút kêu. Chưa vui trong phòng trống thì chưa thêm gì.

### 2. Cạnh nhau trước, cần nhau sau

- **Bằng chứng:** Raph Koster kể nghiên cứu của nhóm mình cho thấy [hợp tác với người lạ là kiểu chơi ít được thích nhất](https://www.gamedeveloper.com/design/the-trust-spectrum). Người chưa tin nhau hợp với việc làm song song, vai trò dễ thay nhau.
- **Quyết định:** mọi thứ làm được một mình. Thêm người chỉ thêm tốc độ, vẻ đẹp hoặc trò vui.

### 3. Không ai lấy mất phần của ai

- **Bằng chứng:** khi thử Journey, người chơi [xô nhau xuống hố](https://www.siliconera.com/journey-producer-reveals-how-gamer-reactions-influenced-the-game/) nên nhóm bỏ va chạm. Họ cũng [cho vật phẩm hiện lại cho người thứ hai](https://mcvuk.com/development-news/jenova-chen-reveals-secrets-of-journey-design/).
- **Quyết định:** mỗi người có vật phẩm riêng của mình. Chọc nhau được, nhưng không ai mất gì.

### 4. Cho lý do dừng lại cạnh nhau

- **Bằng chứng:** ở Sky, [mục tiêu rõ và đường thẳng làm người chơi lờ nhau đi](https://gamedeveloper.com/design/using-emotion-to-drive-social-play-in-i-sky-children-of-the-light-i-). Big Walk [cố ý kéo dài lúc nghỉ sau câu đố](https://kotaku.com/the-creators-of-big-walk-break-down-the-goty-contenders-development-puzzles-and-stunning-ending-2000725133) để mọi người kể chuyện.
- **Quyết định:** bản đồ nhỏ, một chỗ tụ ở giữa, và một phút không có việc gì sau mỗi khoảnh khắc chung.

### 5. Nói bằng thân thể và tiếng kêu

- **Bằng chứng:** tín hiệu có sẵn [khó bị lạm dụng hơn chat](https://lostgarden.com/2023/07/08/kind-games-designing-for-prosocial-multiplayer/). Nhưng Meadow cho thấy biểu cảm mơ hồ thì [không nói nổi là mình phải đi](https://pcgamer.com/meadow-mmo).
- **Cái giá:** nhóm của Daniel Cook ước tính bỏ chat là mất [phần lớn hành vi xã hội tốt](https://lostgarden.com/2017/01/27/game-design-patterns-for-building-friendships/).
- **Quyết định:** sáu tín hiệu rõ nghĩa: chào, lại đây, nhìn kìa, cảm ơn, nghỉ chút, tạm biệt. Bạn bè tự dùng Discord.

### 6. Chạm nhau phải do cả hai muốn

- **Bằng chứng:** nắm tay là [một trong những nét nổi tiếng nhất của Sky](https://gonintendo.com/stories/366469-thatgamecompany-discusses-sky-children-of-the-light-s-social-pla), người đi trước dẫn người đi sau. Spirit Crossing có ghế ngồi chung, [ai muốn rời lúc nào cũng được](https://spryfox.com/2025/09/17/the-challenge-of-open-communication-in-online-games/).
- **Quyết định:** một người chìa tay, người kia nhận thì mới nối. Buông bằng một nút.

### 7. Nhóm nhỏ và nhận ra nhau

- **Bằng chứng:** Daniel Cook khuyên thiết kế hoạt động chính cho [khoảng 5 đến 7 người](https://lostgarden.com/2018/12/29/social-design-practices-for-human-scale-online-games/). Journey từng thử 4 người và thấy [ba người bỏ rơi người thứ tư](https://www.destructoid.com/journey-inspired-by-world-of-warcraft-loneliness/).
- **Quyết định:** tối đa 8 người một phòng. Mỗi con có màu và một món đồ riêng để lần sau nhận ra.

### 8. Phần thưởng là đồ để chơi cùng

- **Bằng chứng:** Kitfox xếp [phần thưởng bên ngoài và trách nhiệm](https://medium.com/kitfox-games/designing-for-coziness-d33d2519a59e) vào nhóm phá hỏng cảm giác cozy.
- **Quyết định:** mở nhạc cụ, đồ chơi, chỗ ngồi. Không điểm danh, không nhiệm vụ hằng ngày, không khóa giờ.

### 9. Vui vì vụng, không vì thua

- **Bằng chứng:** PHOGS! vui khi [lỡ nhịp rồi đổ lỗi cho nhau](https://pcgamer.com/phogs-review), còn cừu không nghe lời trong Sheepherds! thì gây bực. Khác nhau ở chỗ lỗi do mình hay do máy.
- **Quyết định:** cơ thể vụng về nhưng nút bấm phản hồi ngay. Hỏng thì cười, không mất tiến trình.

## Biến một con vật thành cách chơi

Trả lời sáu câu này trước khi vẽ con vật.

1. **Thân thể:** nó di chuyển khác người ở đâu? Câu trả lời là cách điều khiển.
2. **Giác quan:** nó nhận ra gì mà người không thấy? Câu trả lời là thông tin trên màn hình.
3. **Tiếng và cử chỉ:** nó báo hiệu ra sao? Câu trả lời là cách giao tiếp.
4. **Bầy đàn:** nhiều con cạnh nhau thì chuyện gì xảy ra? Câu trả lời là luật nhiều người chơi.
5. **Đồ và chỗ ở:** nó giữ gì, để lại gì? Câu trả lời là tiến trình và dấu vết.
6. **Nhịp sống:** khi nào nó ăn, nghỉ, trốn? Câu trả lời là nhịp của một phiên chơi.

**Phép thử:** thay con vật bằng người mà game không đổi thì con vật chỉ là ngoại hình. Như WEBFISHING cho thấy, vậy vẫn ổn nếu hoạt động chung đủ vui, nhưng game sẽ khó khác biệt nhờ con vật.

Câu số 4 quan trọng nhất. Vì chơi đơn cũng là cách chơi chính, câu số 1 quan trọng không kém: động tác phải vui khi không có ai.

### Bốn con để so sánh

**Rái cá**

- **Ngoài đời:** [nghỉ thành bè, quấn rong để khỏi trôi, đập sò bằng đá, có túi da dưới nách](https://marinesanctuary.org/blog/sea-otter-fun-facts).
- **Luật nhóm:** nối nhau thành bè để trôi cùng.
- **Một mình:** lặn, tìm, đập vẫn đủ việc.
- **Dấu vết:** rái cá ngủ lại trong rong.
- **Yếu ở:** nước đẹp mà nhẹ trên web là việc khó.

**Ốc mượn hồn**

- **Ngoài đời:** [xếp hàng từ lớn đến nhỏ rồi đổi vỏ dây chuyền](https://www.discovermagazine.com/hermit-crabs-line-up-by-size-to-exchange-shells-11313).
- **Luật nhóm:** khi một người lên vỏ mới, cả hàng cùng lên theo.
- **Một mình:** tìm và thử vỏ, có ốc máy xếp hàng.
- **Dấu vết:** vỏ cũ của mình thành nhà của người sau. Mạnh nhất trong bốn con.
- **Yếu ở:** bò chậm, và màn đổi vỏ cần đủ người mới đã.

**Lươn vườn**

- **Ngoài đời:** [sống thành đàn lớn, cùng lắc theo dòng nước, giật mình là thụt xuống cát](https://calacademy.org/explore-science/spotted-garden-eel).
- **Luật nhóm:** một con thụt là cả đàn thụt theo, cùng nhô lên thì thành nhạc.
- **Một mình:** yếu, vì đứng yên một chỗ.
- **Dấu vết:** giai điệu của người trước.
- **Yếu ở:** ít việc để làm. Hợp làm trò nhỏ hơn là cả game.

**Capybara**

- **Ngoài đời:** sống theo nhóm vài chục con, và [con khác hay ngồi lên lưng nó](https://www.smithsonianmag.com/smart-news/capybaras-are-basically-natures-chairs-180949677/).
- **Luật nhóm:** ngồi chồng lên nhau trong suối nước nóng.
- **Một mình:** chim, vịt, khỉ tới ngồi lên lưng.
- **Dấu vết:** một chỗ còn ấm trong suối.
- **Yếu ở:** bản thân nó ít hành động, dễ thành game ngồi ngắm.

**So lại:** rái cá cân bằng nhất. Ốc mượn hồn có luật nhóm độc đáo nhất. Lươn vườn và capybara nên là một góc trong game hơn là cả game.

So rộng hơn trên nhiều loài thì cầy thảo nguyên và hải ly vượt rái cá. Xem [Con vật nào có nhiều tập tính làm game được](https://claude.ai/artifact/82xhhRMmRgYkk1Emiq7ryX).

## Ví dụ: Bè rái cá

### Đã có những game rái cá nào

- **[Otterly Lost](https://store.steampowered.com/app/3861710):** 99% của 360 review khen, chỉ một người chơi.
- **[That One Otter Game](https://store.steampowered.com/app/3823460/That_One_Otter_Game/):** miễn phí, hai người trên cùng máy, 87% của 1.385 review khen. Thiếu co-op online là một trong [các điều bị chê nhiều nhất](https://niklasnotes.com/dashboard/game/214379/that_one_otter_game).
- **[Otter Chaos](https://store.steampowered.com/app/1891240/Otter_Chaos/):** party game có online, trang Steam vẫn ghi sắp ra mắt.
- **[The Two Otters](https://store.steampowered.com/app/5222780/The_Two_Otters/):** hành động, hai con nối nhau bằng dây rong, dự kiến 2028.

Vậy rái cá nhiều người chơi không còn là ý trống. Chỗ còn trống mình thấy là bản online, thư giãn, chơi ngay trên web.

### Từng giây

- Bơi ngửa, lăn người, lặn xuống. Nước đẩy nhẹ nên người chơi luôn trôi một chút.
- Chộp sò, trồi lên, đặt sò lên bụng.
- Đập bằng hòn đá của mình. Mỗi cú đập là một tiếng gõ, đập đúng nhịp thì sò mở đẹp hơn.

### Từng phút

- Lặn, tìm, nổi lên, đập, ăn hoặc cất vào túi. Khoảng 30 đến 60 giây một vòng.
- Lặn trong game chỉ nên 10 đến 15 giây. Ngoài đời là [50 đến 90 giây](https://animaldiversity.org/accounts/enhydra_lutris/), quá lâu để chơi.
- Khoảng 5 phút một lần, thủy triều đổi. Mọi người trôi về rừng rong, quấn rong, nối thành bè.
- Trên bè không có việc phải làm. Gõ đá thành nhịp chung, chuyền sò, ngắm trời, rồi bè tan.

### Từng phiên

- Một phiên 15 đến 20 phút: rừng rong, ghềnh đá, vịnh ngủ.
- Kết thúc bằng một giấc ngủ. Người chơi thoát mà vẫn thấy trọn vẹn.

### Hai người bạn

- Ném sò cho nhau, trèo lên bụng nhau, cùng kéo một sợi rong.
- Giấu hòn đá của bạn. Vài giây sau đá tự về túi, nên chỉ là trò đùa.

### Người lạ

- Bơi gần nhau thì tự trôi cùng hướng, không cần bấm gì.
- Một con tìm ra ổ sò thì kêu, cả nhóm thấy ổ đó. Mỗi người có phần riêng.
- Muốn gần hơn thì chìa tay. Rái cá hoang dã [hiếm khi nắm tay](https://www.discovermagazine.com/sea-otters-hold-hands-while-sleeping-and-they-even-cuddle-46115), nên đây là chi tiết cho dễ thương, còn quấn rong mới là thật.

### Một mình

- Vòng lặn và đập vẫn đủ, và có mục tiêu riêng cho người chơi đơn.
- Bè gồm những con ngủ lại của bạn từng chơi cùng, cộng vài con dân địa phương được ghi rõ là máy.

### Lý do quay lại

- **Hòn đá riêng:** mòn, dán vỏ sò, đổi tiếng gõ theo thời gian.
- **Tin nhắn khi quay lại:** hôm qua có ba con ngủ cạnh bạn.
- **Sò lạ** đổi theo thủy triều, không theo ngày thật, nên không ai thấy bị lỡ.

### Chi phí mạng

- **Rẻ:** vị trí của tối đa 8 con, tiếng kêu, tiếng gõ.
- **Không cần đồng bộ:** sò, vì mỗi người có phần riêng. Sóng cũng vậy nếu tính từ cùng một đồng hồ.
- **Khó nhất:** cái bè. Nên coi bè là một vật trôi theo đường có sẵn, mỗi con giữ một chỗ trên đó, không mô phỏng vật lý giữa các con. Nhóm Dino Party làm tương tự với [bệ di chuyển, chỉ gửi thời điểm bắt đầu](https://blog.photonengine.com/?p=7206).

### Điều dễ làm nó chán nhất

Sau ba lượt bè, người chơi đã thấy hết. Cách đỡ là làm bơi và đập thật đã tay, rồi cho mỗi lượt thủy triều một bất ngờ nhỏ như sương, mưa hay một thùng nhạc trôi qua. Nếu bơi không vui thì không gì cứu được.

## Lỗi hay gặp

- Vẽ con vật trước, tìm cách chơi sau.
- Có mục tiêu cần đúng số người.
- Cho người chơi giành vật phẩm.
- Bản đồ rộng làm mọi người lạc nhau.
- Biểu cảm nhiều nhưng không rõ nghĩa.
- Giả máy thành người.
- Dùng điểm danh để giữ chân.
- Chỉ đo số người vào, không đo họ có chơi lại với nhau không.
- Làm mạng trước khi biết động tác có vui.

## Bạn bè và chơi đơn trước, người lạ là một cánh cửa mở thêm

Bạn chọn ưu tiên bạn bè và single player, vẫn có phòng chờ cho người lạ. Mình đề xuất làm cả ba thành **một thế giới có ba trạng thái**, không làm ba chế độ riêng.

1. **Một mình:** vào game là chơi ngay, không màn chờ, không cần mạng.
2. **Mở cho bạn:** bấm một nút, nhận mã phòng ngắn, gửi cho bạn bè. Phòng này không hiện với người lạ.
3. **Mở cho người lạ:** bấm thêm một nút, ai tìm phòng cũng vào được.

### Về kỹ thuật: được, nhưng không liền mạch hoàn toàn

- **Chơi đơn không cần mạng:** Fusion có chế độ [chạy cùng code mà không mở kết nối](https://doc.photonengine.com/fusion/v2/manual/network-topologies). Người chơi đơn cũng [không bị tính vào 100 chỗ miễn phí](https://doc.photonengine.com/photon/current/pricing).
- **Phiên đang chơi đơn không tự biến thành phòng online:** mỗi bộ chạy mạng của Fusion (NetworkRunner) [chỉ dùng được một lần](https://doc.photonengine.com/fusion/2-shared/manual/network-runner). Lúc mở phòng phải tắt bộ cũ, bật bộ mới, rồi dựng lại con vật từ dữ liệu của mình.
- **Từ phòng bạn bè sang phòng người lạ thì liền mạch:** chỉ cần [bật cho phòng hiện ra](https://doc.photonengine.com/fusion/current/manual/matchmaking), không ai bị văng.
- **Mã phòng phải kèm khu vực:** phòng nằm riêng theo từng khu vực, và khu vực tự chọn [có thể khác nhau giữa hai người bạn](https://doc.photonengine.com/fusion/2-shared/manual/matchmaking-basics).

**Quyết định:** chơi đơn chạy offline, đến lúc mở phòng mới chuyển. Che lúc chuyển bằng một động tác tự nhiên, ví dụ rái cá lặn xuống rồi trồi lên. Rớt mạng cũng dùng đúng cách đó để đưa người chơi về chơi một mình.

**Cách khác đã cân nhắc:** luôn ở trong một phòng ẩn, kể cả khi chơi đơn. Mở phòng sẽ liền mạch, nhưng mỗi người chơi đơn chiếm một chỗ. Gói miễn phí đầy thì người mới [bị từ chối](https://doc.photonengine.com/photon/current/pricing), và rớt mạng là hỏng cả lúc chơi một mình.

### Chơi đơn phải tự đứng được

- **Mục tiêu ngắn:** mỗi lượt thủy triều có một thứ lạ để tìm.
- **Mục tiêu vừa:** hoàn thiện hòn đá riêng và gom các tiếng gõ.
- **Mục tiêu dài:** vịnh của mình đầy dần, có một cái kết nhỏ, rồi chơi tự do.
- **Độ dài:** nhắm 2 đến 3 giờ cho bản đầu. Đây là ước lượng của mình, vì người chơi Ducklings đã chê lên cấp tối đa trong chưa tới hai giờ.
- **Không khóa gì sau multiplayer:** chơi cùng nhau cho kỷ niệm, không cho sức mạnh hay đồ độc quyền.
- **Lưu game là phần bắt buộc:** trên itch.io, mỗi bản cập nhật [đổi đường dẫn nên có thể làm mất file save của Unity](https://itch.io/t/140214/persistent-data-in-updatable-webgl-games). Cần lưu vào một thư mục cố định do mình đặt.
- **Safari là rủi ro riêng:** Unity ghi rằng Safari [không hỗ trợ nơi lưu này khi game nằm trong khung nhúng](https://docs.unity.com/en-us/engine/6000.7/manual/platform-specific/webgl/intro/browsercompatibility). Nên có một mã lưu để người chơi tự chép lại.

### Bạn vào giữa chừng

- **Vào lúc nào cũng được:** nhập mã, trồi lên cạnh người mở phòng. Nếu mọi người đang ở trên bè thì có ngay một chỗ trống.
- **Đi theo từng người:** hòn đá, màu, tiếng gõ, đồ đã mở và sò trong túi.
- **Thuộc về phòng:** thủy triều, thời tiết, vị trí bè. Người vào sau theo nhịp của phòng.
- **Khi về:** giữ nguyên mọi thứ kiếm được. Không ai phải chờ chủ phòng online mới chơi tiếp, đúng chỗ [co-op lưu theo chủ phòng hay gây bực](https://gamespot.com/articles/multiplayer-co-op-saves-get-a-brilliant-reimagining-with-groundeds-shared-worlds-system/1100-6508797/).
- **Dấu vết không cần server:** bạn từng chơi cùng để lại một con ngủ trong vịnh của mình, lưu ngay trên máy mình.

### Phòng chờ là chính cái vịnh

**Bằng chứng:** người làm Mischess thấy người chơi mở phòng, chờ rồi [bỏ đi sau 2 đến 9 giây](https://mischess.itch.io/mischess/devlog/1810722/my-multiplayer-game-had-a-matchmaking-problem-there-was-nobody-to-match-with) vì không có ai.

- **Một nút duy nhất:** có phòng đang mở thì vào, không có thì mở vịnh của mình. Không có danh sách phòng để thấy nó trống.
- **Vừa chơi vừa chờ:** không vòng xoay, không đếm giờ. Màn hình chỉ ghi vịnh đang mở, cứ chơi tiếp.
- **Có người tới:** nghe tiếng kêu từ xa, rồi con vật bơi vào từ rìa bản đồ.
- **Không ai tới:** không mất gì, và vẫn còn nút gửi mã cho bạn.
- **Nói thật:** cư dân máy luôn được ghi rõ là máy.

Với lượng người của một game nhỏ trên itch.io, phần lớn lần mở cửa có thể không gặp ai. Vì vậy cửa này chỉ là phần thêm. Hẹn một buổi chơi chung khi ra bản mới sẽ dễ gặp nhau hơn.

### Khi trong phòng có người lạ

- **Tín hiệu:** chỉ sáu tín hiệu có sẵn, không chat, không tự gõ tên. Tên ghép từ danh sách, như Rái cá Rêu.
- **Đùa nhẹ tay hơn:** tắt trò giấu đá và trèo lên bụng, trừ khi cả hai đã nối tay.
- **Ẩn một con:** bấm là con đó biến mất và im tiếng trên máy mình, không cần giải thích.
- **Rời đi:** một nút, có tín hiệu tạm biệt, về lại vịnh của mình và không mất gì.
- **Bạn bè được báo trước:** mở cửa thì cả phòng đều thấy. Người mở rời đi thì cửa tự đóng với người lạ.
- **Đóng cửa lại được bất cứ lúc nào:** người đang ở trong vẫn ở lại.

## Test rẻ trước khi làm mạng

1. **Một con, một vùng nước trống.** Chỉ có bơi, lặn và đập. Đưa cho 5 người, không giải thích. Cần thấy họ tự nghịch quá 2 phút.
2. **Thử kỹ thuật bằng hai khối vuông.** Trên một trang itch.io để riêng tư: chơi offline, mở phòng, người thứ hai vào bằng mã, ngắt mạng, về lại offline. Làm sớm vì Dino Party để bản cùng máy nhiều năm rồi phải [viết lại phần lớn game](https://blog.photonengine.com/?p=7206).
3. **Bản chơi đơn 20 phút, có lưu game.** Cần thấy vài người tự mở lại vào hôm sau mà không ai nhắc.
4. **Hai người, một máy, không được nói chuyện.** Xem họ có tự lại gần nhau không. Cấm nói là quan trọng, vì [chơi chung một máy vốn đã vui sẵn](https://gamedeveloper.com/programming/state-of-the-stallions-prototyping) và dễ làm mình tưởng game vui.
5. **Bạn bè online, 2 đến 4 người, vào bằng mã.** Đây là bản đầu tiên nên phát hành, cùng với chơi đơn.
6. **Người giả online.** Ghi lại đường bơi của lần test trước rồi phát lại thành con khác. So xem người chơi ở lại lâu hơn khi có bóng người không.
7. **Mở cửa cho người lạ.** Làm sau cùng, vì dùng lại phòng của bước 5 và chỉ thêm nút mở, nút ẩn và luật đùa nhẹ.

### Khi nào dừng

- **Bước 1 không đạt:** đổi động tác, chưa đổi con vật.
- **Bước 2 chuyển không mượt:** dùng cách phòng ẩn luôn mở, và chấp nhận chơi đơn cần mạng.
- **Bước 3 không ai quay lại:** thêm mục tiêu cho chơi đơn trước khi làm tiếp phần mạng.
- **Bước 4 không ai lại gần ai:** luật nhóm chưa đủ mạnh, đổi luật hoặc đổi con vật.
- **Bước 6 không khác gì:** để cửa cho người lạ thật đơn giản, dồn công cho bạn bè và chơi đơn.

Các ngưỡng này là đề xuất của mình, không phải chuẩn ngành.

## Giới hạn của tài liệu

- Phần lý do người chơi bỏ dựa trên review và bản tóm tắt review, không phải số liệu giữ chân.
- Nhiều nguyên tắc đến từ chính người làm game kể lại, nên có thể thiên về điều đã thành công.
- Mình chưa tự chơi game nào ở đây, và chưa ai chơi thử Bè rái cá.

Phần mạng và lưu game mới dựa trên tài liệu, chưa chạy thử. Bước 2 ở trên cần xác nhận ba điều:

- Chế độ offline của Fusion chạy được trên bản web. Mình chưa thấy trang nào nói rõ.
- Phòng ẩn vẫn vào được bằng mã. Diễn đàn Photon hướng dẫn vậy cho [thư viện đời trước](https://forum.photonengine.com/discussion/18459/how-to-setup-photon-room-code-join-system), tài liệu Fusion không ghi rõ.
- File save còn nguyên sau khi cập nhật bản mới, và trên Safari.
