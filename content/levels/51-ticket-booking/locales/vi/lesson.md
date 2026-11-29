# Đặt vé

## [objectives] Mục tiêu học tập

- Áp dụng quy trình thiết kế đầy đủ cho dịch vụ đặt vé: nhiều người cùng muốn những ghế có số lượng giới hạn tại cùng thời điểm, và mỗi ghế phải được bán đúng một lần.
- Giữ ghế bằng hold (giữ chỗ tạm thời) tự hết hạn với một phép ghi có điều kiện; giải thích vì sao đọc ghế rồi mới ghi, hoặc khóa ghế trong lúc khách thanh toán, không đáp ứng được.
- Sắp xếp thanh toán và xác nhận để khách không bao giờ bị thu tiền cho ghế không nhận được, giới hạn thời gian và chi phí của mọi nhánh xử lý sự cố.
- Tính quy mô kho ghế từ tốc độ yêu cầu hold, chứng minh hold đủ lâu cho thanh toán chậm và failover (chuyển sang máy chủ dự phòng) của kho.

### Thuật ngữ chính

- **Inventory (lượng hàng có sẵn để bán).** Những thứ có số lượng giới hạn được bán, ở đây là ghế; mỗi ghế có trạng thái free, held hoặc sold.
- **Hold.** Giữ tạm một ghế cho một khách. Hold mang hold ID và thời điểm hết hạn; ghế trở lại danh sách có thể đặt khi hold hết hạn.
- **Atomic claim (chiếm chỗ nguyên tử).** Phép ghi có điều kiện chỉ chuyển ghế sang held nếu đang free hoặc hold trước đã hết hạn, nên đúng một trong nhiều yêu cầu đồng thời thành công.
- **Oversell (bán vượt số lượng).** Bán một ghế cho nhiều khách.
- **Authorization (tạm giữ tiền trên thẻ) và capture (thu tiền).** Nhà cung cấp thanh toán có thể authorize một khoản trước (tạm giữ khoản đó trên thẻ, chưa chuyển tiền), rồi capture, hoặc void authorization. Void giải phóng khoản tạm giữ.
- **Idempotency key (khoá để lặp lại thao tác mà không đổi kết quả).** Mã gửi kèm yêu cầu để retry (thử lại) cùng yêu cầu có hiệu ứng giống lần đầu.
- **Compensation (hành động bù trừ).** Hành động hoàn tác bước trước khi bước sau thất bại, như void authorization.
- **Waiting room (phòng chờ).** Queue (hàng đợi) trước service (dịch vụ), chỉ cho khách vào ở tốc độ service xử lý được.

## [problem-hook] Vấn đề mở đầu

Nhà hát mở bán 50,000 ghế vào buổi trưa. Trong một phút, 400,000 người mở sơ đồ ghế. Phiên bản đầu đọc ghế, thấy "free", hiển thị biểu mẫu thanh toán rồi ghi "sold" sau thanh toán. Hai khách chọn ghế 12C trong cùng một giây; cả hai đọc "free", cả hai trả tiền, cả hai được báo ghế là của mình. Cách sửa là giữ lock (khóa) của database (cơ sở dữ liệu) trong lúc khách nhập số thẻ, nhưng giờ 10,000 khách giữ lock nhiều phút, connection pool hết kết nối, và người khác không xem nổi sơ đồ. Cách sửa tiếp theo thu tiền thẻ trước rồi mới tìm ghế; 30,000 khách thua tranh chấp bị thu tiền rồi hoàn tiền, công ty thẻ nhận một loạt giao dịch đảo ngược.

Câu hỏi thiết kế là giữ ghế thế nào mà không giữ lock trong lúc thanh toán, hold kết thúc thế nào khi khách không trả tiền, và chuyện gì xảy ra khi thanh toán tranh chấp với thời điểm hold hết hạn.

## [intuition] Cách hiểu trực quan

Hãy nghĩ quầy vé có sơ đồ ghế trên tường. Nhân viên cắm chốt màu vào ghế khi khách nói "ghế này", rồi ghi thời gian. Khách sang quầy thu ngân trả tiền. Nếu khách quay lại khi chốt đã hết hạn và người khác lấy ghế, thu ngân trả lại tiền. Quầy vé khéo sẽ thu tiền sau cùng: thu ngân kiểm tra chốt vẫn của khách trước, rồi thu tiền, rồi xé vé. Chốt là hold; kiểm tra và cắm chốt trong cùng một thao tác là atomic claim.

**Liên hệ bài trước.** Phép ghi có điều kiện và transaction (giao dịch) từ SD 4; replication (sao chép dữ liệu sang nhiều máy chủ) và failover từ SD 6; queue và retry từ SD 7; partitioning (chia dữ liệu thành nhiều phần trên nhiều máy chủ) từ SD 8; tính nhất quán từ SD 9; tính idempotent (gửi lại nhiều lần vẫn giữ cùng trạng thái dự kiến) và overload (quá tải) từ SD 11; cache (bộ nhớ đệm) từ SD 3.

## [when-to-use] Khi nào nên dùng

- **Hold có thời điểm hết hạn:** khi giữ tài nguyên khan hiếm trong lúc một người hoặc hệ thống chậm hoàn tất bước tiếp.
- **Phép ghi có điều kiện trên bản ghi ghế:** khi một trong nhiều yêu cầu đồng thời phải thắng, những yêu cầu còn lại phải được báo ngay.
- **Lazy expiry (coi hold đã hết hạn là free khi claim tiếp theo đọc nó):** khi tác vụ dọn riêng sẽ thêm một bên ghi và độ trễ.
- **Authorize, confirm, capture:** khi tiền và tài nguyên có hạn được lấy trong hai hệ thống không thể dùng chung transaction.
- **Idempotency key:** khi client (máy khách (chương trình gửi yêu cầu)) có thể retry sau timeout (hết thời gian chờ).

## [template-code] Khung thiết kế

Bài này không có code. Áp dụng **quy trình thiết kế** với các câu hỏi sau cho dịch vụ đặt vé:

```text
1. Requirements: browse the seat map, hold a seat, pay, receive a ticket,
   the hold expiring; time to answer a hold; time from pay to ticket;
   never sell a seat twice; never charge for a seat not received;
   behaviour when a node fails; out of scope (pricing, resale, refunds
   policy).
2. Estimates: hold attempts per second -> store nodes (busiest factor,
   one spare); memory; hold answer time; pay-to-ticket time in the worst
   case; margin between the hold deadline and the slowest payment.
3. API: getSeatMap, holdSeat, pay (with an idempotency key), getTicket.
4. Data model: seat (state, hold ID, expiry, order); order; payment by key.
5. High-level design: customer -> booking service -> seat store;
   seat map cache from change events; payment provider; ticket issuer.
6. Deep dive: the atomic claim and lazy expiry, the extension at pay
   time, authorize then confirm then capture, retries.
7. Failures: a node lost, a hold expiring during payment, authorization
   succeeded but confirm failed, capture failed, a double click.
8. Summary: each requirement and how it is met.
```

## [complexity] Chi phí và ước lượng

Các số dưới đây là bộ giả định chỉ cho hold (ví dụ giải từng bước bổ sung các phép ghi khi thanh toán): 50,000 ghế; cao điểm 20,000 lần thử hold mỗi giây; node của kho ghế xử lý 5,000 phép ghi có điều kiện mỗi giây, node bận nhất nhận tối đa 1.5 lần trung bình (ghế được phân tới node bằng hash của seat ID; mỗi node làm leader (máy chủ chính nhận mọi lệnh ghi) cho một số partition (một phần dữ liệu) của ghế và follower (máy chủ bản sao áp dụng thay đổi từ leader) cho phần khác, nên sau khi mất node, các leader chuyển sang những node còn lại); bản ghi ghế chiếm 200 byte; hold kéo dài 300 giây.

**Node.** 1.5 × 20,000 ÷ n ≤ 5,000 cho n ≥ 6. Sau khi mất một, 1.5 × 20,000 ÷ (n − 1) ≤ 5,000 cho n − 1 ≥ 6, nên cần 7 node.

**Bộ nhớ.** 50,000 × 200 byte = 10 MB, nên toàn bộ inventory vừa trên một node; tải ghi quyết định số node, không phải kích thước.

**Hold đang có hiệu lực.** Chỉ lấy hold cho ghế free, nên tối đa 50,000 hold tồn tại cùng lúc, bất kể số lần thử. Mỗi lần thử thất bại tốn một phép ghi có điều kiện và không đổi gì.

| Phương pháp                         | Cách làm                                                         | Không đáp ứng khi                                                                       |
| ----------------------------------- | ---------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Đọc ghế rồi mới ghi                 | đọc "free", rồi ghi "sold" sau thanh toán                        | hai khách cùng đọc "free" và đều trả tiền: oversell                                     |
| Lock ghế trong lúc khách thanh toán | giữ lock trên dòng từ lúc chọn "ghế này" đến khi thanh toán xong | 10,000 khách giữ lock nhiều phút; connection pool hết kết nối, sơ đồ ngừng phản hồi     |
| Trả tiền trước rồi mới tìm ghế      | authorize hoặc thu tiền, rồi claim ghế                           | phần lớn khách thua sau khi trả tiền, phải void hoặc hoàn tiền; nhà cung cấp bị dồn tải |
| Hold có điều kiện tự hết hạn        | đặt held nếu free (hoặc đã hết hạn), rồi thanh toán, rồi confirm | hold quá ngắn cho thanh toán chậm, hoặc hai bước không kiểm tra điều kiện hold ID       |

## [common-mistakes] Lỗi thường gặp

- **Đọc rồi mới ghi.** Hai yêu cầu đọc "free" trước khi bên nào ghi. Biến claim thành một phép ghi có điều kiện.
- **Giữ lock trong lúc thanh toán.** Thanh toán mất từ vài giây đến vài phút. Giữ ghế bằng dữ liệu (hold ID và thời điểm hết hạn), không dùng lock.
- **Tác vụ dọn là cách duy nhất kết thúc hold.** Ghế còn bị chặn tới khi tác vụ chạy, và tác vụ là bên ghi thứ hai tranh chấp với khách. Cho claim tiếp theo coi hold đã hết hạn là free.
- **Hold kết thúc giữa lúc thanh toán.** Khách bị thu tiền nhưng ghế đã thuộc người khác. Gia hạn hold khi bắt đầu thanh toán, đủ lâu cho thanh toán chậm nhất và một lần failover.
- **Thu tiền trước khi confirm.** Authorize trước, confirm ghế bằng phép ghi có điều kiện trên hold ID, capture sau cùng. Khi đó thua tranh chấp chỉ cần void, không phải hoàn tiền.
- **Confirm không có hold ID.** Yêu cầu cũ cho hold đã hết hạn có thể lấy ghế đang được giữ cho khách khác. Chỉ confirm nếu ghế đang held với hold ID này và chưa hết hạn.
- **Retry thanh toán không có khóa ổn định.** Bấm hai lần hoặc retry sau timeout sẽ authorize hai lần. Đăng ký một attempt (lần thử) cho mỗi hold bằng phép chèn có điều kiện, gửi khóa riêng cho từng thao tác được suy ra từ attempt đó (như `hold:auth`, `order:capture`, `order:void`); bấm hai lần dùng lại cùng attempt, retry đồng thời thấy attempt đang pending sẽ chờ kết quả.
- **Hiển thị sơ đồ ghế trực tiếp từ kho.** 400,000 người đọc primary làm claim chậm. Phục vụ sơ đồ từ cache, để claim quyết định.

## [edge-cases] Trường hợp biên

- **Hai yêu cầu claim cùng ghế.** Một phép ghi có điều kiện thành công, bên kia thất bại, khách được báo chọn lại.
- **Sơ đồ cũ.** Cache có thể hiển thị ghế free tối đa 2 giây sau khi đã được giữ. Kho vẫn quyết định claim, nên khách thấy "đã có người lấy", không xảy ra oversell.
- **Hold đã hết hạn nhưng chưa dọn.** Claim tiếp thấy trạng thái held với thời điểm hết hạn trong quá khứ, coi ghế là free.
- **Bấm trả tiền sau khi hold hết hạn.** Gia hạn phải kiểm tra cùng hold ID và hold chưa hết hạn; phép ghi thất bại, không authorize khoản nào, khách được báo ghế đã được giải phóng.
- **Authorization thành công, confirm thất bại.** Failover của kho kéo dài hơn khoảng thời gian dự phòng, hoặc lỗi phần mềm đã giải phóng hold. Authorization được void, không chuyển tiền, khách được báo đã mất ghế.
- **Lời gọi thanh toán bị timeout.** Timeout không phải thất bại: nhà cung cấp có thể đã authorize hoặc capture. Service hỏi nhà cung cấp trạng thái của cùng khóa (tối đa 1 giây) trước khi quyết định. Nếu trạng thái là authorized hoặc captured, tiếp tục; nếu nhà cung cấp báo không có khoản thanh toán đó, attempt thất bại, khách được báo; nếu không liên lạc được nhà cung cấp, đơn được đánh dấu pending, ghế vẫn được claim (không bao giờ giải phóng khi tiền có thể đã chuyển), tác vụ đối soát hỏi lại mỗi 10 giây. Đơn pending chưa giải quyết trong 10 phút được chuyển cho người xử lý.
- **Capture bị từ chối dứt khoát sau khi bán.** Chỉ khi nhà cung cấp báo capture thất bại (bị từ chối hoặc authorization hết hạn), mới hủy giao dịch bán bằng phép ghi có điều kiện chuyển sold sang free cho đơn đó, rồi void authorization. Mất phản hồi capture không bao giờ bị coi là từ chối.
- **Mất node của kho.** Ghế trên node đó không thể claim đến khi bầu được leader mới (khoảng 10 giây trong ví dụ dưới); hold và giao dịch bán đã commit vẫn còn vì phép ghi được đa số trong 3 bản sao xác nhận.
- **Số lần thử vượt công suất.** Yêu cầu dư chờ trong waiting room, chỉ cho khách vào ở tốc độ kho phục vụ được; khách phải chờ không đạt N1, hệ thống phát cảnh báo.
- **Chênh lệch đồng hồ.** So thời điểm hết hạn với đồng hồ của node sở hữu ghế, nên một đồng hồ quyết định cho mỗi ghế.

### Mở rộng (tùy chọn): chọn ghế bất kỳ trong một cụm

Cho khách nói "bất kỳ 2 ghế cạnh nhau" nghĩa là claim nhiều ghế cùng lúc. Nếu ghế ở các node khác nhau, cần transaction qua chúng hoặc claim cả cụm thành một bản ghi, đây là thiết kế riêng.

## [worked-example] Ví dụ giải từng bước

**Đề bài:** Thiết kế bán vé cho một buổi hòa nhạc. Số đo: 30,000 ghế; 200,000 khách trong 60 giây đầu; tối đa 12,000 lần thử hold mỗi giây và tối đa 600 khách bấm trả tiền mỗi giây. Ghế được phân tới node kho ghế bằng hash của seat ID, mỗi node làm leader cho một số partition ghế và follower cho phần khác, nên sau khi mất node các leader chuyển sang những node còn lại; node xử lý 4,000 phép ghi có điều kiện mỗi giây, node bận nhất nhận tối đa 1.3 lần trung bình. Mọi phép ghi được đa số trong 3 bản sao xác nhận, mất 25 ms; bản ghi chiếm 200 byte. Độ trễ: yêu cầu tới service trong tối đa 100 ms; kiểm tra tiếp nhận mất 5 ms; phản hồi tới điện thoại trong tối đa 100 ms. Sơ đồ ghế được phục vụ từ cache dựng lại bằng sự kiện thay đổi của kho, chậm tối đa 2 giây. Hold kéo dài 300 giây. Khi khách bấm trả tiền, nếu hold vẫn của khách, gia hạn để hết hạn sau 45 giây từ lúc phép ghi gia hạn commit (không bao giờ rút ngắn); mỗi lần thanh toán tốn 2 phép ghi (gia hạn và confirm). Nhà cung cấp thanh toán xử lý 800 authorization mỗi giây (trên 600 lượt bấm trả tiền); authorization trả lời tối đa trong 30 giây (timeout phía client; thường là 2 giây); capture mất tối đa 2 giây, void tối đa 2 giây, tra cứu trạng thái theo khóa tối đa 1 giây; bộ cấp vé mất tối đa 500 ms, idempotent theo đơn; mọi lời gọi mang idempotency key riêng cho thao tác. Mất node của kho được phát hiện trong 5 giây, bầu leader mới trong 5 giây; trong khoảng đó, phép ghi cho ghế trên node trả lỗi "retry". Yêu cầu: khi kho và nhà cung cấp hoạt động bình thường (nhà cung cấp trả lời trong giới hạn), lần thử hold được trả lời trong 500 ms, vé được cấp trong 60 giây từ lúc bấm trả tiền kể cả một lần failover của kho kéo dài 10 giây xảy ra trong bước confirm; trong failover, lần thử hold nhận câu trả lời "retry" trong 500 ms; mọi trường hợp khác, khách được báo trong 60 giây rằng ghế không thuộc mình và chưa bị thu tiền, hoặc thanh toán đang pending, thanh toán pending được giải quyết trong 10 phút bằng đối soát hoặc chuyển cho người xử lý; ghế không bao giờ được bán hai lần, không bao giờ được giải phóng khi tiền có thể đã chuyển; sơ đồ chậm tối đa 2 giây; sau khi mất một node, ghế của nó không khả dụng tối đa 15 giây, không mất hold hoặc giao dịch bán nào. Hãy thiết kế đặt vé.

**Lời giải:**

1. **Yêu cầu.** (F1) Khách xem sơ đồ ghế. (F2) Khách hold ghế. (F3) Khách trả tiền và nhận vé. (F4) Hold chưa thanh toán hết hạn, ghế được trả lại. (N1) Khi kho và nhà cung cấp hoạt động bình thường, lần thử hold được trả lời trong 500 ms (trả lời "retry" trong failover). (N2) Ghế không bao giờ bán hai lần, không bao giờ được giải phóng khi tiền có thể đã chuyển, khách không bao giờ bị thu tiền cho ghế không nhận được. (N3) Sơ đồ chậm tối đa 2 giây. (N4) Vé trong 60 giây từ lúc bấm trả tiền khi hoạt động bình thường (kể cả một lần failover 10 giây trong bước confirm); trường hợp khác, trong 60 giây nhận thất bại không thu tiền hoặc "pending", pending giải quyết trong 10 phút. (N5) Sau khi mất một node, ghế của nó không khả dụng tối đa 15 giây, không mất hold hoặc giao dịch bán nào. Ngoài phạm vi: giá vé, bán lại, chính sách hoàn tiền, chọn ghế theo cụm.
2. **Ước lượng.** Phép ghi cao điểm: 12,000 hold + 2 × 600 phép ghi thanh toán = 13,200 mỗi giây. Node: 1.3 × 13,200 ÷ n ≤ 4,000 cho n ≥ 4.29, nên cần 5; sau khi mất một, n − 1 ≥ 4.29, nên cần 6 node (5 node còn lại nhận tối đa 1.3 × 13,200 ÷ 5 = 3,432 phép ghi mỗi giây). Node là node vật lý giữ bản sao, 6 ≥ 3 đáp ứng đa số trong 3 bản sao. Bộ nhớ: 30,000 × 200 byte = 6 MB. Trả lời hold: 100 + 5 + 25 + 100 = 230 ms, trong 500. Từ trả tiền tới vé khi hoạt động bình thường: 100 (yêu cầu) + 25 (gia hạn) + 30,000 (authorization tại timeout) + 25 (confirm) + 2,000 (capture) + 500 (vé) + 100 (phản hồi) = 32,750 ms, 32.75 s; với failover 10 s trong bước confirm là 42.75 s, trong 60. Khoảng dự phòng: hold kéo dài 45 s sau lúc gia hạn commit, confirm được ghi tối đa 30 s + 25 ms sau đó, nên còn 45 − 30.025 = 14.975 s tính từ lần commit ấy (125 ms sau lúc bấm), dài hơn failover 10 s, nên confirm retry sau failover vẫn gặp hold còn hiệu lực. Kết quả chưa rõ: sau timeout authorization 30 s, tra trạng thái mất 1 s cho "pending" hoặc câu trả lời dứt khoát tại 100 + 25 + 30,000 + 1,000 + 100 = 31.225 s, trong 60. Nhà cung cấp: 600 lượt bấm trả tiền mỗi giây dưới 800.
3. **API (giao diện lập trình ứng dụng).** `getSeatMap(event)`; `holdSeat(event, seat)` trả hold ID hoặc "đã có người lấy"; `pay(holdId, card, key)`; `getTicket(order)`.
4. **Data model (mô hình dữ liệu).** `seats(id, event, state, holdId, holdExpiresAt, orderId)` có trạng thái free, held hoặc sold, partitioning bằng hash của seat ID và replication trên 3 node; `orders(id, holdId, seat, status, attempt)` có trạng thái paying, authorized, sold, captured, ticketed, pending hoặc failed, được ghi bằng phép chèn có điều kiện cho mỗi hold và attempt; thanh toán được định danh bằng idempotency key riêng cho từng thao tác.
5. **High-level design (thiết kế tổng quan).** Ứng dụng khách → service đặt vé → kho ghế (hold, confirm); sự kiện thay đổi từ kho ghế → cache sơ đồ ghế → ứng dụng khách (sơ đồ); service đặt vé → nhà cung cấp thanh toán (authorize, capture, void); service đặt vé → bộ cấp vé.
6. **Deep dive (đi sâu vào một phần).** _Atomic claim:_ `holdSeat` là một phép ghi có điều kiện chỉ chuyển ghế sang held với hold ID mới và thời điểm hết hạn là hiện tại + 300 s nếu trạng thái free, hoặc trạng thái held và đã qua thời điểm hết hạn. Một trong nhiều yêu cầu đồng thời thành công, những yêu cầu còn lại được báo "đã có người lấy". Vì hold hết hạn được coi là free, không cần tác vụ dọn, không giữ lock trong lúc khách trả tiền. _Thanh toán:_ đăng ký attempt trước (chèn có điều kiện; bấm hai lần tìm thấy và dùng lại, retry đồng thời chờ kết quả). Rồi gia hạn hold để hết hạn sau 45 s từ lúc phép ghi commit, không bao giờ sớm hơn hạn hiện có, bằng phép ghi có điều kiện yêu cầu cùng hold ID và hold chưa hết hạn; nếu thất bại, báo khách rồi dừng. Sau đó authorize (khóa `hold:auth`), rồi confirm: phép ghi có điều kiện chuyển ghế sang sold với order ID chỉ khi đang held với hold ID này và chưa hết hạn, đồng thời cũng chấp nhận nếu ghế đã sold với order ID này, nên retry sau mất phản hồi vẫn an toàn; rồi capture (khóa `order:capture`) và cấp vé (idempotent theo đơn). Nếu confirm thất bại dứt khoát, void authorization (khóa `order:void`). _Kết quả chưa rõ:_ sau timeout, hỏi nhà cung cấp trạng thái của khóa trước khi quyết định, như ở phần trường hợp biên; ghế không bao giờ được giải phóng khi authorization hoặc capture có thể tồn tại.
7. **Sự cố.** Mất node: ghế của nó trả lỗi "retry" khoảng 10 s, rồi leader mới phục vụ; hold và giao dịch bán nằm trong các bản sao đa số. Hold hết hạn trong lúc thanh toán: ngăn bằng gia hạn, dư khoảng 15 s. Authorization timeout: tra trạng thái, rồi tiếp tục, báo thất bại không thu tiền, hoặc pending với đối soát mỗi 10 s, chuyển cho người xử lý sau 10 phút; ghế vẫn được claim trong lúc đó. Authorization thành công nhưng confirm thất bại dứt khoát: void, không chuyển tiền, báo khách đã mất ghế. Capture timeout: tra trạng thái và retry idempotent; chỉ từ chối dứt khoát mới hủy giao dịch bán và void. Bấm hai lần hoặc retry: cùng attempt và khóa. Trên 12,000 lần thử hold mỗi giây: waiting room, khách phải chờ không đạt N1, cảnh báo.
8. **Tổng kết.** F1 nhờ cache; F2 nhờ atomic claim; F3 nhờ gia hạn, authorize, confirm, capture, vé; F4 nhờ lazy expiry; N1 nhờ 230 ms; N2 nhờ phép ghi có điều kiện trên hold ID, confirm trước capture, và không bao giờ giải phóng ghế khi tiền có thể đã chuyển; N3 nhờ sự kiện thay đổi trong 2 s; N4 nhờ 32.75 s (42.75 s với failover), tra trạng thái và đối soát cho trường hợp khác; N5 nhờ 6 node, failover 10 s và phép ghi được đa số xác nhận.

**Đáp án:** Ghế nằm trong kho 6 node (5 node gánh cao điểm 13,200 phép ghi mỗi giây, gồm hold và phép ghi lúc thanh toán, mỗi node tối đa 3,432), hold là một phép ghi có điều kiện tự hết hạn sau 300 giây. Khi khách trả tiền, hold được gia hạn tới 45 giây sau khi phép ghi gia hạn commit, thanh toán được authorize, ghế được confirm bằng phép ghi có điều kiện trên hold ID, rồi mới capture tiền, nên thua tranh chấp cần void chứ không thu tiền, lời gọi thanh toán timeout được giải quyết bằng cách hỏi nhà cung cấp trước khi giải phóng bất kỳ ghế nào. Hold được trả lời trong khoảng 230 ms, vé được cấp trong 32.75 giây khi hoạt động bình thường (42.75 giây với failover), khoảng dự phòng 15 giây bao phủ failover 10 giây.

## [check-your-understanding] Nắm vững kiến thức

Hãy đóng bài học và tự trả lời từng câu hỏi dưới đây bằng lời của mình, bằng cách nói thành tiếng hoặc viết vài dòng. Thử trả lời trước, rồi so sánh với phần Điểm đối chiếu. Nếu còn thiếu ý, hãy xem lại phần bài học được nhắc đến rồi thử lại. Đây là phần tự luyện: câu trả lời không được chấm điểm hay lưu lại.

1. Vì sao "đọc ghế rồi mới ghi" gây oversell, và thao tác đơn lẻ nào ngăn được?
2. Vì sao giữ lock của database trong lúc khách trả tiền là cách giữ ghế kém hiệu quả?
3. 20,000 lần thử hold mỗi giây, node xử lý 5,000 phép ghi có điều kiện mỗi giây, node bận nhất nhận 1.5 lần trung bình. Cần bao nhiêu node để vẫn đủ tải sau khi mất một?
4. Khách bấm trả tiền khi hold sắp hết hạn. Thiết kế giữ ghế cho khách trong lúc thanh toán bằng cách nào?
5. Authorization thành công nhưng ghế không còn confirm được. Điều gì xảy ra, và vì sao thứ tự authorize, confirm, capture tốt hơn thu tiền trước?
6. Khách bấm trả tiền hai lần hoặc điện thoại retry sau timeout. Thiết kế tránh thu tiền hai lần thế nào?

### Điểm đối chiếu

Hãy thử trả lời trước rồi mới so sánh. Cách diễn đạt có thể khác; lập luận cần tương ứng.

1. Hai yêu cầu có thể cùng đọc "free" trước khi bên nào ghi, nên cả hai cùng bán. Một phép ghi có điều kiện chỉ chuyển ghế sang held nếu free (hoặc hold đã hết hạn) cho đúng một bên thành công (Vấn đề mở đầu; Lỗi thường gặp).
2. Thanh toán mất từ vài giây đến vài phút, nhiều khách giữ lock cùng lúc, connection pool hết kết nối; việc giữ ghế nên là dữ liệu có thời điểm hết hạn, không dùng lock (Lỗi thường gặp; bảng Chi phí và ước lượng).
3. 1.5 × 20,000 ÷ n ≤ 5,000 cho n ≥ 6; sau khi mất một, n − 1 ≥ 6, nên cần 7 node (Chi phí và ước lượng).
4. Gia hạn là phép ghi có điều kiện trên cùng hold ID, chưa hết hạn, cho hold hết hạn sau 45 giây từ lúc phép ghi commit (không sớm hơn hạn hiện có); dài hơn authorization 30 giây cộng confirm, dư khoảng 15 giây. Nếu hold đã hết hạn, gia hạn thất bại, không authorize khoản nào (Ví dụ giải từng bước, bước 2 và 6; Trường hợp biên).
5. Authorization được void, không chuyển tiền, khách được báo đã mất ghế. Thu tiền trước khiến mọi lần thua tranh chấp thành hoàn tiền, làm nhà cung cấp bị dồn tải (Lỗi thường gặp; Trường hợp biên).
6. Một attempt được đăng ký cho mỗi hold bằng phép chèn có điều kiện, nên bấm hai lần dùng lại nó; mỗi authorize, capture và void mang khóa riêng cho thao tác suy ra từ attempt đó, nên lặp lại có hiệu ứng giống lần gọi đầu; retry đồng thời chờ kết quả pending (Thuật ngữ chính; Ví dụ giải từng bước, bước 6).
