# Chat Service

## [objectives] Mục tiêu học tập

- Áp dụng đầy đủ quy trình thiết kế chat service: chat trực tiếp và nhóm, giao tin đến điện thoại qua kết nối mở.
- Tạo cùng thứ tự cho mỗi cuộc trò chuyện bằng sequence number (số thứ tự của tin nhắn trong cuộc trò chuyện) từ một writer; giải thích hạn chế của đồng hồ điện thoại, đồng hồ server và counter toàn cục.
- Thiết kế nối lại và catch-up (tải phần tin nhắn còn thiếu sau khi nối lại): số cuối đã thấy mỗi cuộc trò chuyện, quy tắc gap và trùng, cửa sổ nối lại với độ trễ ngẫu nhiên tính từ giới hạn kết nối và đọc.
- Ghi sent, delivered và read bằng một marker “đến số này” mỗi người dùng và cuộc trò chuyện, và tính số lượt ghi tiết kiệm được.

### Thuật ngữ chính

- **Conversation.** Chat trực tiếp giữa hai người hoặc nhóm. Các tin tạo thành một danh sách có thứ tự.
- **Connection gateway (máy chủ giữ các kết nối mở với điện thoại).** Server (máy chủ) giữ kết nối mở (WebSocket, SD 5) của nhiều điện thoại, chuyển tin giữa chúng và chat service.
- **Sequence number.** Dãy số 1, 2, 3, … mà writer duy nhất sở hữu cuộc trò chuyện cấp cho từng tin. Mọi thiết bị sắp theo số đó.
- **Client message ID (mã tin nhắn do ứng dụng tạo).** ID duy nhất ứng dụng gửi tạo trước lần thử đầu. Server lưu cùng tin để nhận ra retry, không tạo bản thứ hai (idempotency key, SD 7).
- **Presence store (nơi lưu người dùng đang nối vào máy chủ nào).** Cache (bộ nhớ đệm) ánh xạ người dùng đến gateway giữ kết nối. Mục thiếu hoặc cũ nghĩa là “có lẽ offline”.
- **Catch-up.** Sau khi nối lại, ứng dụng xin các tin sau sequence number cuối nó có, cho từng cuộc trò chuyện.
- **Gap.** Tin có số lớn hơn số cuối thiết bị có quá một đơn vị. Thiết bị lấy các số thiếu trước khi hiện tin đó.
- **Receipt.** _Sent_: server đã lưu tin. _Delivered_: tin đến thiết bị người nhận. _Read_: người nhận đã thấy tin. Giữ hai số mỗi người dùng và cuộc trò chuyện: delivered number, số cao nhất mà thiết bị giữ đầy đủ mọi tin đến đó; và **read marker (mốc cho biết đã đọc đến tin nhắn nào)**, số cao nhất đã được hiện cho người dùng. Quy tắc read là quy tắc sản phẩm: mở cuộc trò chuyện hiện tin mới nhất và đánh dấu mọi tin đến đó đã đọc. Marker chỉ tăng.
- **Reconnect storm (nhiều thiết bị cùng nối lại một lúc).** Nhiều điện thoại nối lại cùng lúc sau khi gateway hỏng. Độ trễ ngẫu nhiên (jitter, SD 7) rải chúng ra.

## [problem-hook] Vấn đề mở đầu

Ứng dụng chat sắp tin theo giờ trên từng điện thoại. Đồng hồ một người bạn nhanh 3 giây. Cô ấy viết câu hỏi; người có đồng hồ đúng trả lời 1 giây sau. Timestamp câu trả lời sớm hơn câu hỏi 2 giây, nên trên mọi màn hình câu trả lời ở trên câu hỏi. Đường hầm làm một điện thoại mất kết nối. Khi nối lại, ứng dụng hỏi “tin từ 9:41” theo đồng hồ riêng và bỏ sót hai tin. Server còn đánh dấu mọi tin “delivered” ngay khi ghi vào kết nối đã chết, nên người gửi thấy hai dấu tích cho tin người bạn chưa nhận. Cuối cùng, gateway khởi động lại và 100,000 điện thoại nối lại trong cùng giây.

Đó là bốn vấn đề: cùng thứ tự, không mất hoặc trùng khi nối lại, receipt đúng sự thật, và chịu được tải nối lại. Câu hỏi thiết kế là số nào và dấu mốc lưu nào giải quyết từng vấn đề.

## [intuition] Cách hiểu trực quan

Hãy nghĩ về nhật ký chung của chuyến đi gia đình. Một thư ký đánh số từng dòng khi viết: dòng 41, dòng 42. Số thuộc quyển sổ, không thuộc đồng hồ ai, nên mọi người đọc cùng thứ tự. Người thân đi vắng xin “mọi thứ sau dòng 41”, không cần đọc cả sổ. Mỗi người giữ dấu trang ở dòng cuối đã đọc; sổ không cần đóng dấu trên từng dòng để biết mỗi người đến đâu. Nếu chép nhầm một dòng hai lần, số cho biết điều đó.

**Liên hệ bài trước.** WebSocket, cursor và HTTP method nào idempotent từ SD 5; replication và failover từ SD 6; queue, at-least-once delivery, idempotency key, retry kèm jitter từ SD 7; partition theo key từ SD 8; reliability và timeout từ SD 11; push notice cho người offline từ SD 18.

## [when-to-use] Khi nào nên dùng

- **Sequence number mỗi cuộc trò chuyện:** khi mọi người phải thấy cùng thứ tự và ứng dụng cần nhận ra tin thiếu. Cần một writer mỗi cuộc trò chuyện, nên partition theo conversation ID.
- **Lưu trước rồi push:** khi phản hồi cho người gửi nghĩa là “đã giữ”. Kết nối mở chỉ là đường nhanh; kho lưu là nguồn sự thật, điện thoại lỡ push sẽ tìm tin ở đó.
- **Catch-up theo số:** khi điện thoại offline rồi trở lại, tức là luôn cần.
- **Marker “đến số này” cho receipt:** khi nhiều tin cùng một trạng thái như delivered hoặc read.
- **Cửa sổ nối lại với độ trễ ngẫu nhiên:** khi một sự cố làm hàng nghìn điện thoại mất kết nối cùng lúc.

## [template-code] Khung thiết kế

Bài này không có code. Áp dụng **quy trình thiết kế** với các câu hỏi sau cho chat service:

```text
1. Requirements: one-to-one and groups (largest size), same order on
   every device, delivery time to an online recipient, catch-up after
   a failure, receipts, and what is out of scope.
2. Estimates: connections -> gateways, messages per second -> writers,
   deliveries per group message, storage per day, reconnect load,
   receipt writes.
3. API: send(conversation, clientMessageId, text) returning a number;
   fetch(conversation, afterNumber); markDelivered and markRead
   (conversation, upToNumber); a message event pushed on the connection.
4. Data model: messages keyed by (conversation, number) with a unique
   (conversation, client message ID); receipts as two numbers per user
   and conversation; a presence store; the last number on each device.
5. High-level design: phone -> gateway -> chat service (partitioned by
   conversation) -> replicated message store; presence lookup -> the
   recipient's gateway -> phone; offline users -> notification service.
6. Deep dive: ordering, catch-up and the reconnect window, receipts.
7. Failures: a gateway lost, a writer lost, a stale presence entry, the
   store overloaded by catch-up.
8. Summary: each requirement and how it is met.
```

## [complexity] Chi phí và ước lượng

Các số dưới đây là bộ giả định để tính: 100 triệu người dùng mỗi ngày, 20 triệu kết nối cao điểm, mỗi người gửi 40 tin mỗi ngày; gateway giữ 100,000 kết nối; chat partition đánh số và lưu 5,000 tin mỗi giây; tin lưu dài 250 bytes; cao điểm gấp 3 lần trung bình.

**Kết nối.** 20,000,000 ÷ 100,000 = 200 gateway, nên cần từ 201 để chịu mất một gateway.

**Tin nhắn.** 100,000,000 × 40 = 4 tỷ mỗi ngày; 4,000,000,000 ÷ 100,000 giây = trung bình 40,000 mỗi giây, 3 × 40,000 = 120,000 ở cao điểm. Một partition xử lý 5,000, nên 120,000 ÷ 5,000 = tối thiểu 24 partition; 32 để lại dự phòng.

**Lưu trữ.** 4,000,000,000 × 250 bytes = 1 TB mỗi ngày, khoảng 365 TB mỗi năm.

**Nhóm.** Tin trong nhóm 500 người là một lượt ghi, tối đa 499 lượt giao: push cho thành viên online, kho lưu cho người còn lại.

**Nối lại.** Nếu 100,000 điện thoại nối lại trong một giây, đó là 100,000 lần thử trong giây đó. Chờ ngẫu nhiên từ 0 đến 20 giây cho trung bình 100,000 ÷ 20 = 5,000 mỗi giây; độ trễ làm mượt tải nhưng không giới hạn từng giây, nên cam kết cần cả queue và giới hạn (xem ví dụ hoàn chỉnh).

**Receipt.** Người dùng mở cuộc trò chuyện có 150 tin chưa đọc. Theo quy tắc mở là đánh dấu mọi tin đến tin mới nhất đã đọc, một cờ mỗi tin cần 150 lượt ghi, một read marker cần 1 lượt ghi.

| Sắp theo               | Cách làm                      | Không đáp ứng khi                                                                            |
| ---------------------- | ----------------------------- | -------------------------------------------------------------------------------------------- |
| Đồng hồ điện thoại     | Mỗi điện thoại gắn timestamp  | Đồng hồ lệch vài giây, câu trả lời có thể xếp trên câu hỏi                                   |
| Đồng hồ server         | Server gắn timestamp khi nhận | Hai đồng hồ lệch, tin gần nhau đổi chỗ, không phát hiện tin thiếu                            |
| Số mỗi cuộc trò chuyện | Một writer cấp 1, 2, 3, …     | Một cuộc trò chuyện gửi nhanh hơn writer đánh số, hoặc writer mới sau sự cố bắt đầu lại từ 1 |

## [common-mistakes] Lỗi thường gặp

- **Sắp theo đồng hồ điện thoại.** Đồng hồ nhanh hoặc sai đặt tin vào quá khứ. Sắp theo sequence number.
- **Một counter toàn cục cho mọi cuộc trò chuyện.** Mọi tin phụ thuộc một thành phần, điện thoại không phân biệt tin thiếu với số dùng nơi khác. Đánh số riêng từng cuộc trò chuyện.
- **Coi kết nối mở là nguồn sự thật.** Ghi vào kết nối âm thầm chết không chứng minh gì. Lưu trước, chỉ đánh dấu “delivered” khi thiết bị báo, cho điện thoại lỡ push lấy lại từ kho.
- **Trả lời trước khi lưu.** Người gửi được báo “sent”, writer hỏng và tin mất. Trả lời sau khi kho giữ tin, cả bản sao trên node thứ hai.
- **Retry không có ID.** Mất phản hồi, ứng dụng gửi lại và hiện hai lần. Tạo client message ID trước lần thử đầu.
- **Một bản ghi receipt mỗi tin.** Mở cuộc trò chuyện có 150 tin chưa đọc sẽ ghi 150 bản ghi. Giữ một số “đến đây”.
- **Catch-up theo giờ.** “Mọi tin từ 9:41” phụ thuộc đồng hồ. Dùng sequence number cuối thiết bị có.

## [edge-cases] Trường hợp đặc biệt

- **Mất phản hồi cho người gửi.** Ứng dụng gửi lại cùng client message ID. Server tìm tin đã lưu cho cuộc trò chuyện và ID đó, trả cùng số. Chỉ có một bản.
- **Gap.** Thiết bị có 41, nhận 44 thì lấy 42 và 43 trước khi hiện 44. Tin có số đã có thì bỏ qua.
- **Writer hỏng.** Replica tiếp quản, đọc số đã lưu cao nhất mỗi cuộc trò chuyện mới sở hữu rồi tiếp tục; writer cũ bị fence (SD 6) để không ghi thêm, lượt ghi chưa có bản sao thứ hai bị bỏ. Số chưa lưu chưa từng được push hoặc trả lời vì lưu luôn đi trước, nên writer mới an toàn cấp lại cho tin tiếp. Vì thế dãy số không có lỗ hổng, số chưa đọc bằng số mới nhất trừ read marker.
- **Nhiều thiết bị.** Mỗi thiết bị giữ số cuối riêng. Read marker thuộc người dùng, đọc trên một máy xóa số chưa đọc ở máy khác.
- **Báo cáo muộn hoặc lặp.** Server giữ giá trị lớn hơn giữa marker đã lưu và báo cáo mới; báo cáo cũ nhỏ hơn không đổi gì. Thiết bị chỉ báo delivered đến số cao nhất mà mọi tin đến đó đã có; gap giữ marker lại đến khi lấp đầy.
- **Người offline hoặc presence entry cũ.** Tin đã lưu nên không mất. Nếu điện thoại người nhận offline, notification service (SD 18) gửi push notice qua kênh push riêng của điện thoại (APNs hoặc FCM). Push chỉ là nỗ lực gửi thông báo, không phải bảo đảm giao tin: nhà cung cấp có thể giữ thông báo một thời gian rồi gửi sau, nhưng thông báo cũng có thể hết hạn. Vì vậy, khi ứng dụng mở lại và catch-up, ứng dụng dựa vào tin đã lưu chứ không dựa vào thông báo.
- **Nhóm rất lớn.** Receipt từng người không mở rộng được đến hàng nghìn thành viên; chỉ hiện đến quy mô nhóm đã nêu. Read marker vẫn giữ để đếm chưa đọc.
- **Sửa và xóa.** Sửa thay đổi tin đã lưu, giữ số; xóa thay bằng dấu “deleted”, không thêm số hay để lỗ hổng.

### Mở rộng (không bắt buộc): typing indicator và presence

“Đang gõ…” và “thấy lần cuối” không được lưu. Typing event chỉ đi qua kết nối; ứng dụng giới hạn tần suất điện thoại gửi. Mất event không hại vì event tiếp thay thế. Presence dựa vào kết nối và heartbeat nên có thể cũ vài giây.

## [worked-example] Ví dụ hoàn chỉnh

**Bài toán:** Thiết kế nhắn tin cho ứng dụng gia đình và bạn bè. 10 triệu người dùng mỗi ngày, 2 triệu kết nối cao điểm, mỗi người một thiết bị. Mỗi người gửi 30 tin mỗi ngày: 300 triệu mỗi ngày, trung bình khoảng 3,000 mỗi giây; cao điểm đo được 9,000. Tin lưu dài khoảng 300 bytes. Nhóm tối đa 500 người; nhóm bận nhất tối đa 20 tin mỗi giây cao điểm, 40% thành viên online. Gateway giữ tối đa 50,000 kết nối, nhận 1,000 kết nối mới mỗi giây, push tối đa 3,000 tin mỗi giây, phát hiện mất kết nối trong 5 giây. Đo ở cao điểm: tổng 40,000 push mỗi giây, gateway bận nhất tối đa 1,500; công việc gateway mất được chia đều cho phần còn lại. Chat partition đánh số và lưu tối đa 3,000 tin mỗi giây, đã đo; đặt cuộc trò chuyện bằng hash ID thì partition bận nhất nhận tối đa 1.4 lần trung bình. Ghi được sao chép sang node thứ hai trước phản hồi người gửi, mất khoảng 30 ms. Kho tin trả lời 40,000 range read mỗi giây, traffic thường dùng 8,000. Sau khi gateway hỏng, tổng điện thoại nối lại cần 150,000 range read (đã đo). Gateway xếp lần thử vượt tốc độ nhận vào queue, phục vụ theo thứ tự; kho xếp range read vượt capacity dư vào queue, nên queue không bao giờ dài hơn cả burst. Người online phải nhận tin trong 500 ms khi presence entry mới và không có sự cố: mạng từ người gửi đến gateway tối đa 60 ms, đến chat service 20 ms, đánh số và lưu 30 ms, tra presence 2 ms, đến gateway người nhận 5 ms, mạng xuống thiết bị tối đa 150 ms. Sau gateway hỏng, mọi máy catch-up trong 30 giây, gồm 5 giây phát hiện và 2 giây catch-up sau khi lượt đọc được phục vụ. Receipt sent, delivered, read hiện từng người trong cuộc trò chuyện tối đa 20 người; mở hiện tin mới nhất và đánh dấu mọi tin đến đó đã đọc. Kho receipt chịu 20,000 lượt ghi mỗi giây; cao điểm đo được 9,000 lượt ghi read marker và 5,000 delivered marker; trung bình có 10 tin chưa đọc khi mở. Hãy thiết kế.

**Lời giải:**

1. **Yêu cầu.** (F1) Gửi nhận văn bản trực tiếp và nhóm tối đa 500. (F2) Mọi thiết bị cùng thứ tự. (F3) Nối lại rồi catch-up không mất hay trùng. (F4) Receipt sent, delivered, read. (N1) Người online có presence entry mới nhận trong 500 ms khi không có sự cố. (N2) Mọi máy catch-up trong 30 giây sau gateway hỏng. (N3) Không mất tin đã phản hồi, retry không tạo bản thứ hai. Ngoài phạm vi: đính kèm, gọi, tìm kiếm, mã hóa.
2. **Ước lượng.** Gateway: 2,000,000 ÷ 50,000 = 40, cần từ 41 để chịu mất một; chọn 44. Push: gateway bận nhất tối đa 1,500 mỗi giây, mất một gateway thêm tối đa 1,500 ÷ 43 ≈ 35 cho mỗi gateway còn lại, khoảng 1,535, dưới 3,000. Tin: 9,000 ÷ 3,000 = tối thiểu 3 partition; chọn 6, trung bình 1,500 và bận nhất 1.4 × 1,500 = 2,100, dưới 3,000. Nhóm bận nhất 20 tin mỗi giây thấp hơn nhiều so với 3,000, một writer đủ; 20 × 500 × 40% = 4,000 push là một phần tổng 40,000 đã đo. Lưu trữ: 300,000,000 × 300 bytes = 90 GB mỗi ngày. Giao tin: 60 + 20 + 30 + 2 + 5 + 150 = 267 ms, trong 500 khi khỏe như đã nêu. Nối lại: tối đa 2,000,000 ÷ 44 ≈ 45,500 máy mỗi gateway, dưới 50,000, nên mất một làm rơi tối đa 50,000. 43 gateway còn lại nhận 43 × 1,000 = 43,000 mỗi giây, chờ queue tối đa 50,000 ÷ 43,000 ≈ 1.2 giây. Lượt đọc dư 40,000 − 8,000 = 32,000 mỗi giây, chờ tối đa 150,000 ÷ 32,000 ≈ 4.7 giây. Độ trễ ngẫu nhiên tối đa W giây cho trường hợp xấu nhất 5 + W + 1.2 + 4.7 + 2 giây, trong 30 khi W tối đa 17. Để đọc trung bình trong capacity dư, 150,000 ÷ W không quá 32,000, W ít nhất 4.7: chọn tối thiểu 5 giây. Chọn 10: trung bình 5,000 kết nối và 15,000 lượt đọc mỗi giây; xấu nhất 5 + 10 + 1.2 + 4.7 + 2 ≈ 23 giây. Receipt: 9,000 + 5,000 = 14,000 lượt ghi mỗi giây, dưới 20,000; cờ mỗi tin riêng phần read đã là 9,000 × 10 = 90,000 lượt ghi mỗi giây.
3. **API.** `send(conversationId, clientMessageId, text)` trả số. `fetch(conversationId, afterNumber, limit)`. `markDelivered(conversationId, upToNumber)` và `markRead(conversationId, upToNumber)`. Server push `message(conversationId, number, text)` qua kết nối.
4. **Data model (mô hình dữ liệu).** `messages(conversation_id, number, client_message_id, sender, created_at, text)` với key (conversation_id, number), unique (conversation_id, client_message_id); `receipts(conversation_id, user_id, delivered_up_to, read_up_to)`, cập nhật giữ giá trị lớn hơn; presence store từ người dùng đến gateway; mỗi điện thoại giữ số cuối từng cuộc trò chuyện.
5. **High-level design (thiết kế tổng quan).** Điện thoại → gateway → chat service chọn bằng hash conversation ID → kho tin có replication. Chat service tra gateway người nhận trong presence store rồi gửi đến đó; gateway push xuống điện thoại. Người không có kết nối nhận push notice qua notification service (SD 18).
6. **Deep dive (đi sâu vào một phần).** _Thứ tự:_ partition sở hữu cấp `last number + 1`, lưu cùng bản sao node thứ hai, rồi trả lời và push. Client message ID đã lưu được trả cùng số. _Catch-up:_ điện thoại gửi số cuối mỗi cuộc trò chuyện; server so với số mới nhất, máy fetch `after last number` từng trang 100 tin nơi có tin thêm. Push trực tiếp áp dụng theo số: kế tiếp thì hiện; lớn hơn thì lấy gap; đã có thì bỏ. _Nối lại:_ mất kết nối thì chờ ngẫu nhiên 0 đến 10 giây; queue và độ trễ cùng cho giới hạn ở bước 2. _Receipt:_ sent khi kho trả lời; delivered khi thiết bị báo số cao nhất mà mọi tin đến đó đã có, tối đa một lần mỗi giây mỗi cuộc trò chuyện; read khi mở, một marker đặt thành số mới nhất được hiện. Cả hai chỉ tăng. Chỉ hiện receipt từng người trong cuộc trò chuyện tối đa 20 người.
7. **Sự cố.** Mất gateway: máy nối lại trong cửa sổ 10 giây và catch-up, xấu nhất khoảng 23 giây, trong 30 (N2). Mất partition node: replica đọc số đã lưu cao nhất rồi tiếp tục, node cũ bị fence; số chưa lưu được dùng lại an toàn. Presence entry cũ: push lỗi, tin vẫn lưu rồi máy catch-up; mục tiêu 500 ms không áp dụng, nên đã nêu cho entry mới. Tải catch-up tăng: queue đọc và cửa sổ giữ trong 32,000 lượt đọc mỗi giây.
8. **Tổng kết.** F1 và F2 nhờ một writer mỗi cuộc trò chuyện và số; F3 nhờ client message ID, catch-up theo số, quy tắc gap; F4 nhờ hai marker mỗi người và cuộc trò chuyện; N1 nhờ 267 ms các bước đã đo; N2 nhờ queue, cửa sổ 10 giây và khoảng 23 giây xấu nhất; N3 nhờ lưu cùng bản sao node thứ hai trước phản hồi.

**Đáp án:** Một writer mỗi cuộc trò chuyện, chọn bằng hash ID, cấp sequence number rồi lưu cùng bản sao thứ hai trước phản hồi; client message ID làm retry an toàn. Máy catch-up bằng xin tin sau số cuối, lấp gap theo số, nối lại sau chờ ngẫu nhiên tối đa 10 giây, giữ tải trung bình trong giới hạn và xong trong khoảng 23 giây ngay cả xấu nhất. Delivered và read là hai số “đến đây” mỗi người và cuộc trò chuyện, 14,000 lượt ghi mỗi giây thay vì khoảng 90,000.

## [check-your-understanding] Nắm vững kiến thức

Hãy đóng bài học và tự trả lời từng câu hỏi dưới đây bằng lời của mình, bằng cách nói thành tiếng hoặc viết vài dòng. Thử trả lời trước, rồi so sánh với phần Điểm đối chiếu. Nếu còn thiếu ý, hãy xem lại phần bài học được nhắc đến rồi thử lại. Đây là phần tự luyện: câu trả lời không được chấm điểm hay lưu lại.

1. Vì sao không sắp theo đồng hồ điện thoại hoặc server, và sequence number mỗi cuộc trò chuyện cho gì?
2. Vì sao lưu trước khi trả lời người gửi, và client message ID làm gì khi mất phản hồi?
3. Điện thoại có 41, nhận 44 thì làm gì, và catch-up sau offline thế nào?
4. Cao điểm 120,000 tin mỗi giây, mỗi partition chịu 5,000. Cần bao nhiêu partition, vì sao một writer mỗi cuộc trò chuyện đủ?
5. Sau gateway hỏng, 100,000 máy nối lại. Vì sao chờ ngẫu nhiên, điều gì quyết định độ dài cửa sổ, và điều gì bảo đảm mục tiêu 30 giây?
6. Vì sao giữ read marker thay cờ mỗi tin, quy tắc sản phẩm nào làm nó đúng, đọc trên một máy tác động máy khác thế nào?

### Điểm đối chiếu

Hãy so sánh sau khi đã thử trả lời. Bạn có thể diễn đạt khác, miễn là giải thích đúng các ý chính.

1. Đồng hồ điện thoại lệch vài giây khiến trả lời xếp trên câu hỏi; đồng hồ server cũng lệch khiến tin gần nhau đổi chỗ và không cho thấy tin thiếu. Một writer cấp 1, 2, 3, …, mọi máy sắp giống nhau, nhảy số cho biết tin thiếu (Chi phí và ước lượng — bảng; Lỗi thường gặp).
2. Writer hỏng sau trả lời nhưng trước lưu sẽ mất tin, nên chỉ trả lời sau khi kho giữ cùng bản sao node thứ hai. Mất phản hồi thì ứng dụng gửi lại cùng client message ID, server tìm tin đã lưu và trả cùng số, chỉ một bản (Lỗi thường gặp; Trường hợp đặc biệt).
3. Lấy 42 và 43 trước khi hiện 44; bỏ tin có số đã có. Sau offline, gửi số cuối mỗi cuộc trò chuyện để server trả phần sau đó, không hỏi theo giờ (Thuật ngữ chính; Trường hợp đặc biệt; Ví dụ hoàn chỉnh, bước 6).
4. 120,000 ÷ 5,000 = tối thiểu 24 partition; 32 có dự phòng. Một cuộc trò chuyện gửi ít hơn nhiều so với 5,000 tin mỗi giây nên một writer đánh số đủ (Chi phí và ước lượng).
5. 100,000 lần thử trong một giây làm quá tải gateway còn lại; chờ ngẫu nhiên 0 đến 20 giây cho trung bình 100,000 ÷ 20 = 5,000 mỗi giây. Độ trễ chỉ làm mượt, không chặn từng giây; cam kết nhờ queue ở gateway và kho giới hạn từng lần chờ (1.2 và 4.7 giây trong ví dụ), cộng độ trễ tối đa. Cửa sổ phải đủ dài để đọc trung bình trong capacity dư (ít nhất 5 giây), đủ ngắn để 5 + window + 1.2 + 4.7 + 2 trong 30; với 10 giây xấu nhất khoảng 23 (Chi phí và ước lượng; Ví dụ hoàn chỉnh, bước 2).
6. 150 tin chưa đọc cần 150 lượt ghi nếu cờ riêng, 1 nếu marker; ví dụ 90,000 lượt ghi mỗi giây so với 9,000. Đúng vì mở đánh dấu mọi tin đến tin mới nhất đã đọc, marker chỉ tăng. Marker thuộc người dùng nên đọc một máy xóa số chưa đọc ở máy khác (Thuật ngữ chính; Chi phí và ước lượng; Trường hợp đặc biệt; Ví dụ hoàn chỉnh, bước 2).
