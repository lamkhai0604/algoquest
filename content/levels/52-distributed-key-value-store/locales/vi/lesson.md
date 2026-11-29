# Kho khóa và giá trị phân tán

## [objectives] Mục tiêu học tập

- Áp dụng quy trình thiết kế đầy đủ cho kho giữ rất nhiều giá trị nhỏ trên nhiều máy, mỗi giá trị có ba bản sao, vẫn trả lời trong vài mili giây khi một máy hỏng.
- Đặt khóa bằng consistent hashing (hash nhất quán trên vòng) và virtual node (nút ảo), để thêm hoặc mất node chỉ chuyển một phần nhỏ dữ liệu, không node nào gánh tải cao hơn nhiều so với trung bình.
- Chọn số bản sao N và quorum (số bản sao tối thiểu phải đồng ý) đọc, ghi R và W; nói rõ R + W > N bảo đảm gì và không bảo đảm gì.
- Sửa bản sao bỏ lỡ phép ghi (hint, read repair (sửa bản sao cũ khi đọc), anti-entropy (so sánh định kỳ để đồng bộ các bản sao) bằng cây hash), giới hạn thời gian và lượng dữ liệu của mỗi lần sửa.

### Thuật ngữ chính

- **Key-value store (kho lưu dữ liệu theo cặp khóa và giá trị).** Kho có thao tác `put(key, value)` và `get(key)`; khóa quyết định nơi giữ giá trị.
- **Consistent hashing.** Khóa và node được hash lên một vòng số; khóa thuộc node đầu tiên theo chiều kim đồng hồ từ giá trị hash của nó. Thêm hoặc bỏ node chỉ chuyển những khóa cạnh node đó trên vòng.
- **Virtual node.** Một node vật lý sở hữu nhiều điểm trên vòng (ở đây là 128), để phần của nó được trải đều, khóa của node mất đi chuyển sang nhiều node khác.
- **Replication factor (số bản sao của mỗi khóa) (N).** Số bản sao của mỗi khóa (ở đây N = 3). Vòng quyết định replica đầu; hai node vật lý khác nhau tiếp theo theo chiều kim đồng hồ giữ các bản còn lại.
- **Quorum (W và R).** Phép ghi thành công khi W replica đã lưu; phép đọc hỏi R replica và trả giá trị mới nhất. Với R + W > N, mỗi tập đọc có ít nhất một replica chung với mỗi tập ghi đã xác nhận.
- **Coordinator (bên điều phối).** Node nhận yêu cầu của client (máy khách (chương trình gửi yêu cầu)) và liên lạc với các replica; bất kỳ node nào cũng có thể làm coordinator.
- **Hinted handoff (nút khác giữ hộ bản ghi (gợi ý) rồi chuyển lại khi nút hỏng quay về).** Khi replica ngừng hoạt động, coordinator giữ phép ghi thành hint trên đĩa của mình, chuyển lại khi replica trở về. Cửa sổ hint (ở đây 1 giờ) tính từ phép ghi đầu tiên replica bỏ lỡ; giữ hint đến khi chuyển xong nếu replica trở về trong cửa sổ, bỏ hint sau cửa sổ đó. Hint không được tính vào W.
- **Read repair.** Phép đọc thấy giá trị cũ trên một replica sẽ ghi giá trị mới nhất vào nó.
- **Anti-entropy.** So sánh nền giữa các replica bằng cây hash (Merkle tree): bỏ qua cây con giống nhau, nên chỉ chuyển những khóa khác nhau.
- **Last-write-wins (bản ghi có dấu thời gian lớn hơn thắng) (LWW).** Giá trị có timestamp lớn hơn thắng (nếu bằng nhau, phân định bằng request ID). Client gắn timestamp từ đồng hồ của mình vào put khi tạo yêu cầu lần đầu, gửi lại cùng request ID và timestamp mỗi lần retry (thử lại); đồng hồ chênh nhau tối đa một sai số đã đo. Replica bỏ qua version (số phiên bản) đã có, giữ version mới hơn, nên retry không bao giờ ghi đè phép ghi sau.

## [problem-hook] Vấn đề mở đầu

Nhóm lưu tùy chọn người dùng trên một database (cơ sở dữ liệu) server (máy chủ). Khi bảng đạt 600 GB, server không chứa nổi, nên chia khóa bằng `hash(key) mod 8` trên tám server. Một tháng sau thêm server thứ chín; công thức đổi cho gần như mọi khóa, nên khoảng 8 khóa trong 9 phải chuyển cùng lúc, cụm mất một ngày sao chép dữ liệu trong khi trả lời bằng dữ liệu cũ. Sau đó nhóm thêm bản sao thứ hai cho an toàn, nhưng ghi bản sao bất đồng bộ: server chết thì các phép ghi mới nhất mất theo, người dùng thấy cài đặt đã đổi bị quay lại. Cuối cùng, một vùng khóa phổ biến khiến server gánh tải gấp bốn lần các server khác.

Bốn câu hỏi đặt ra: khóa nằm đâu để mở rộng chỉ chuyển ít dữ liệu, bao nhiêu bản sao phải xác nhận ghi và trả lời đọc, bản sao bỏ lỡ phép ghi bắt kịp thế nào, client thật sự dựa vào bảo đảm gì khi node ngừng hoạt động.

## [intuition] Cách hiểu trực quan

Hãy nghĩ thư viện xếp sách theo số trên gáy, quanh hành lang hình tròn có các kệ. Mỗi thủ thư phụ trách đoạn kệ giữa mốc của mình và mốc tiếp theo. Thủ thư mới tiếp quản một phần của một đoạn; những người khác không chuyển cuốn sách nào. Mỗi sách có ba bản, do ba thủ thư tiếp theo dọc hành lang giữ. Muốn đổi sách, nhân viên phải lấy chữ ký của hai trong ba thủ thư; muốn đọc, hỏi hai người và lấy bản mới nhất. Bất kỳ hai người ký và hai người đọc đều có ít nhất một người chung, nên người đọc luôn gặp người đã ký. Nếu thủ thư vắng, người khác viết giấy nhắc cho người đó ("hint"), trao lại khi trở về; thỉnh thoảng hai thủ thư so gáy sách trên kệ, từng phần một, sửa những chỗ khác nhau.

Bảo đảm áp dụng cho tập ba replica cố định, khi không có phép ghi cạnh tranh cho cùng khóa nằm trong khoảng sai số đồng hồ.

**Liên hệ bài trước.** Hashing và cây từ Level 8; replication (sao chép dữ liệu sang nhiều máy chủ) và failover (chuyển sang máy chủ dự phòng) từ SD 6; partitioning (chia dữ liệu thành nhiều phần trên nhiều máy chủ) và consistent hashing từ SD 8; tính nhất quán và quorum từ SD 9; overload (quá tải) và timeout (hết thời gian chờ) từ SD 11; phép ghi có điều kiện từ SD 4.

## [when-to-use] Khi nào nên dùng

- **Consistent hashing với virtual node:** khi dữ liệu trải trên nhiều máy có thể tham gia hoặc rời đi, tra cứu bằng khóa chính xác.
- **N = 3 với W = 2 và R = 2:** khi phép đọc cần thấy phép ghi đã xác nhận dù một bản sao ngừng hoạt động, phép ghi vẫn tiếp tục, miễn tập replica cố định và không có phép ghi cạnh tranh trong khoảng sai số đồng hồ (5 ms trong mô hình bài này).
- **Hinted handoff:** khi thời gian ngừng hoạt động ngắn so với khoảng node có thể giữ backlog (lượng việc đang chờ) các phép ghi cho node đó.
- **Anti-entropy bằng cây hash:** khi replica có thể khác nhau vì ngừng lâu hoặc mất message (thông điệp), so sánh toàn bộ sẽ phải chuyển quá nhiều dữ liệu.
- **Last-write-wins:** khi hiếm có ghi đồng thời vào một khóa, đôi khi sai thứ tự vẫn chấp nhận được (cài đặt, hồ sơ, cache (bộ nhớ đệm)), không bao giờ dùng cho bộ đếm hoặc số dư.

## [template-code] Khung thiết kế

Bài này không có code. Áp dụng **quy trình thiết kế** với các câu hỏi sau cho key-value store:

```text
1. Requirements: put and get; time to answer; what a read must see after
   an acknowledged write and under which failures; behaviour when a node
   is lost; repair time after an outage; out of scope (range scans,
   transactions across keys, secondary indexes).
2. Estimates: keys x size x N = bytes -> nodes by storage (busiest-node
   factor, one spare); operations per second x replicas contacted ->
   nodes by throughput; hint volume and replay time; hash-tree build and
   transfer time; latency in the normal and the failure case.
3. API: put(key, value), get(key); a put carries a request ID and a
   timestamp that every retry repeats; an error means "outcome unknown".
4. Data model: key -> (value, timestamp); ring of virtual nodes; hints.
5. High-level design: client -> any coordinator -> N replicas on the
   ring; gossip for membership; background repair.
6. Deep dive: placement and virtual nodes, the quorum and what it
   guarantees, repair (hints, read repair, anti-entropy).
7. Failures: one replica down, the coordinator down, two replicas of one
   key down, a slow replica, a long outage, a node added.
8. Summary: each requirement and how it is met.
```

## [complexity] Chi phí và ước lượng

Bộ giả định: 200 triệu khóa, mỗi giá trị 1 KB; N = 3, nên 600 GB; node lưu tối đa 100 GB; node xử lý 15,000 thao tác replica mỗi giây (đọc và ghi cộng lại); tải cao điểm 30,000 phép đọc và 10,000 phép ghi mỗi giây; mọi phép ghi tới 3 replica, mọi phép đọc tới 3 replica, trả lời khi có 2 phản hồi; với 128 virtual node, node bận nhất nhận tối đa 1.25 lần trung bình.

**Lưu trữ.** 1.25 × 600 ÷ n ≤ 100 cho n ≥ 7.5, nên cần 8; sau khi mất một, 1.25 × 600 ÷ (n − 1) ≤ 100 cho n − 1 ≥ 7.5, nên cần 9 node.

**Throughput (thông lượng).** Thao tác replica: 10,000 × 3 + 30,000 × 3 = 120,000 mỗi giây. 1.25 × 120,000 ÷ n ≤ 15,000 cho n ≥ 10; sau khi mất một, n − 1 ≥ 10, nên cần 11 node. Throughput quyết định, không phải lưu trữ (còn 10 node, mỗi node giữ tối đa 1.25 × 600 ÷ 10 = 75 GB).

| Phương pháp                                                                   | Cách làm                                                                            | Không đáp ứng khi                                                                                                                                |
| ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Chia khóa bằng `hash(key) mod n`                                              | n server, khóa tới server theo số dư                                                | n thay đổi: khoảng n khóa trong n + 1 phải chuyển                                                                                                |
| Một điểm mỗi node trên vòng                                                   | mỗi node giữ một cung                                                               | các cung dài ngắn rất khác nhau (node bận nhất có thể nhận khoảng gấp đôi trung bình), toàn bộ cung của node mất đi chuyển sang một node lân cận |
| Virtual node trên vòng                                                        | mỗi node giữ 128 cung nhỏ                                                           | quá ít virtual node khiến tải không đều; quá nhiều làm bảng vòng lớn                                                                             |
| Một leader (máy chủ chính nhận mọi lệnh ghi) mỗi partition (một phần dữ liệu) | một replica phục vụ, follower (máy chủ bản sao áp dụng thay đổi từ leader) sao chép | mất leader: khóa của nó không khả dụng tới khi bầu được leader mới                                                                               |

## [common-mistakes] Lỗi thường gặp

- **`hash(key) mod n`.** Mở rộng chuyển gần như mọi khóa. Dùng vòng để node mới nhận khoảng 1 ⁄ (n + 1) số khóa.
- **Một điểm mỗi node.** Cung không đều, node mất đi làm quá tải một node lân cận. Cho mỗi node nhiều virtual node.
- **Đặt các bản sao của khóa trên cùng một máy.** N điểm tiếp theo trên vòng có thể thuộc cùng node vật lý. Chọn N node vật lý khác nhau tiếp theo.
- **Tin R + W > N mà không xét điều kiện.** Chỉ bảo đảm giao nhau cho phép ghi đã xác nhận dưới strict quorum trên tập replica cố định, chỉ trả giá trị mới nhất nếu xác định đúng giá trị nào mới nhất (xem LWW). Tính hint vào W làm hỏng sự giao nhau.
- **Retry put như phép ghi mới.** Nếu retry nhận timestamp mới, nó có thể ghi đè phép ghi sau. Gửi lại cùng request ID và timestamp.
- **Hiểu lỗi là "chưa lưu".** Put timeout có thể nằm trên không replica nào, vài replica hoặc tất cả; repair có thể lan truyền nó sau. Lỗi nghĩa là chưa rõ kết quả.
- **Tính hint vào W.** Hint nằm trên node không phải replica của khóa; tập đọc gồm 2 replica có thể bỏ lỡ hoàn toàn.
- **Last-write-wins cho bộ đếm.** Hai lần tăng trong khoảng sai số đồng hồ làm mất một lần. Chỉ dùng LWW cho giá trị được thay thế.
- **Chờ mọi replica.** Một replica chậm sẽ làm chậm mọi yêu cầu. Trả lời khi đủ quorum phản hồi.
- **Không repair cho lần ngừng lâu.** Hint hết hạn sau cửa sổ hint; read repair chỉ chạm khóa được đọc. Chạy anti-entropy.

## [edge-cases] Trường hợp biên

- **Một replica của khóa ngừng hoạt động.** Phép ghi vẫn tới 2 replica, đọc vẫn trả khi có 2 phản hồi; bản sao của replica ngừng hoạt động có hint.
- **Hai replica của khóa ngừng hoạt động.** Phép ghi không đạt W = 2 và trả lỗi; phép đọc không đạt R = 2 và trả lỗi. Kho ưu tiên lỗi hơn câu trả lời không an toàn.
- **Coordinator ngừng hoạt động.** Client timeout sau 20 ms, gửi cùng yêu cầu (cùng request ID và timestamp) tới node khác. Replica đã giữ version đó bỏ qua nó, replica giữ version mới hơn giữ nguyên, nên retry không thể ghi đè phép ghi sau.
- **Put trả lỗi.** Chưa rõ kết quả: phép ghi có thể ở 0 đến 3 replica, repair về sau có thể làm nó hiển thị. Client gửi lại cùng version hoặc đọc khóa; kho không bao giờ báo "chưa lưu".
- **Replica trở về sau lần ngừng hoạt động.** Tham gia ngay mọi phép ghi và đọc mới. Bản sao cũ không ảnh hưởng tính đúng đắn: phép ghi đã xác nhận nằm trên ít nhất 2 replica, nên bất kỳ phép đọc 2 replica nào cũng có một bản giữ nó, timestamp mới nhất thắng. Repair khôi phục bản sao thứ ba.
- **Replica chậm.** Coordinator trả lời ngay khi có phản hồi từ 2 trong 3 replica.
- **Hai phép ghi cùng khóa trong khoảng sai số đồng hồ.** Thứ tự do timestamp quyết định, có thể khác thứ tự thật; bảo đảm khả năng thấy phép ghi không bao phủ trường hợp này.
- **Network partition (mạng bị chia cắt).** Phía có ít nhất 2 replica của khóa có thể phục vụ; phía kia trả lỗi cho khóa đó.
- **Thêm hoặc thay node.** Node mới chưa là replica: nó nhận luồng dữ liệu của các vùng từ replica hiện tại, đồng thời nhận mọi phép ghi mới tới các vùng đó như bản sao thêm, không được tính vào W. Khi đã áp dụng xong luồng và các bản sao thêm, bảng membership có version mới cho nó trở thành replica, replica thứ ba cũ bỏ vùng; trước đó quorum dùng ba replica cũ, replica từ chối yêu cầu mang version bảng cũ hơn. Node mất đi vẫn ở vòng tới khi người vận hành thay bằng quy trình này; khóa của nó được hai replica kia phục vụ.
- **Khóa bị xóa.** Delete ghi tombstone kèm timestamp, giữ lâu hơn chu kỳ repair, để replica cũ không khôi phục khóa đã xóa.
- **Đồng hồ nhảy.** Node có đồng hồ đi trước quá sai số đã đo có thể khiến phép ghi thắng sai; node vượt sai số bị đưa khỏi phục vụ.

### Mở rộng (tùy chọn): người ghi đồng thời

Nếu hai bên có thể cập nhật cùng khóa cùng lúc và cả hai cập nhật phải tồn tại, last-write-wins chưa đủ. Version vector giữ cả hai giá trị để ứng dụng gộp, đây là thiết kế riêng.

## [worked-example] Ví dụ giải từng bước

**Đề bài:** Thiết kế kho hồ sơ và phiên người dùng. Số đo: 100 triệu khóa với giá trị 2 KB; N = 3; cao điểm 20,000 phép đọc và 5,000 phép ghi mỗi giây. Node lưu tối đa 120 GB, xử lý 10,000 thao tác replica mỗi giây (đọc và ghi cộng lại); với 128 virtual node, node bận nhất nhận tối đa 1.2 lần trung bình. Phép ghi tới cả 3 replica, thành công khi 2 đã lưu (W = 2); phép đọc tới cả 3 replica, trả khi 2 phản hồi (R = 2), timestamp mới nhất thắng; đây là strict quorum, hint không được tính. Một chặng mạng mất 0.5 ms một chiều; ghi replica mất 3 ms, đọc replica 2 ms; replica không phản hồi trong 40 ms bị coi là lỗi; mỗi lần thử của client timeout sau 20 ms, client retry một lần ở coordinator khác, gửi lại cùng request ID và timestamp (client đóng dấu put bằng đồng hồ của mình); đồng hồ client và node chênh nhau tối đa 5 ms. Phát hiện sự cố: node được tuyên bố chết 5 giây sau heartbeat cuối. Hệ số node bận nhất 1.2 cũng giới hạn phần luồng ghi của một node. Hint được lưu trên đĩa coordinator (chỗ trống), replay ở 20 MB/s; cửa sổ hint 1 giờ tính từ phép ghi đầu tiên replica bỏ lỡ. Cây hash được dựng ở 200 MB/s mỗi node; anti-entropy chạy mỗi giờ; luồng repair ở 100 MB/s. Những tốc độ repair này đo dưới tải cao điểm, dùng bandwidth dành riêng cho repair, ngoài giới hạn 10,000 thao tác replica mỗi giây. Node mới nhận luồng các vùng ở 100 MB/s, đồng thời nhận mọi phép ghi mới tới chúng như bản sao thêm. Yêu cầu: tối đa một thành phần lỗi mỗi yêu cầu (replica chậm, replica chết hoặc coordinator chết), thao tác thành công hoặc trả lỗi trong 50 ms; phép đọc bắt đầu sau phép ghi được xác nhận trả lại phép ghi đó hoặc mới hơn khi tối đa một replica của khóa không khả dụng, không có phép ghi khác cho khóa trong 5 ms, trên tập replica cố định; sau khi mất một node, không thao tác nào trên khóa của nó thất bại trừ yêu cầu đang xử lý tại thời điểm đó; replica trở về trong 1 giờ từ phép ghi bỏ lỡ đầu tiên được hint cập nhật đầy đủ, không cần bước thủ công (nếu node giữ hint cũng mất, áp dụng yêu cầu N5); node trở về sau bất kỳ lần ngừng nào đạt nhất quán trong 90 phút; khi hai replica của khóa không khả dụng, ghi và đọc khóa đó trả lỗi thay vì câu trả lời không an toàn. Hãy thiết kế kho.

**Lời giải:**

1. **Yêu cầu.** (F1) `put(key, value)`. (F2) `get(key)`. (N1) Tối đa một lỗi mỗi yêu cầu, thao tác thành công hoặc client nhận lỗi trong 50 ms; lỗi từ put nghĩa là chưa rõ kết quả. (N2) Phép đọc sau phép ghi đã xác nhận trả lại nó hoặc mới hơn, với tối đa một replica của khóa không khả dụng, không có phép ghi cạnh tranh trong 5 ms, trên tập replica cố định. (N3) Sau khi mất một node, không thao tác nào trên khóa của nó thất bại trừ yêu cầu đang xử lý. (N4) Replica trở về trong 1 giờ từ phép ghi bỏ lỡ đầu tiên được hint cập nhật đầy đủ. (N5) Node trở về sau bất kỳ lần ngừng nào đạt nhất quán trong 90 phút. (N6) Với hai replica của khóa không khả dụng, thao tác trên khóa đó trả lỗi an toàn. Ngoài phạm vi: quét theo khoảng, transaction (giao dịch) qua nhiều khóa, index (chỉ mục) phụ, người ghi đồng thời mà cả hai cập nhật phải tồn tại.
2. **Ước lượng.** Lưu trữ: 100 triệu × 2 KB = 200 GB; × 3 = 600 GB; 1.2 × 600 ÷ n ≤ 120 cho n ≥ 6; sau một lần mất node là 7. Thao tác replica: 5,000 × 3 + 20,000 × 3 = 75,000 mỗi giây; 1.2 × 75,000 ÷ n ≤ 10,000 cho n ≥ 9; sau khi mất một, n − 1 ≥ 9, nên cần 10 node (còn 9, node bận nhất giữ 1.2 × 600 ÷ 9 = 80 GB, trong 120). Latency (độ trễ) bình thường: 0.5 + 0.5 + 3 + 0.5 + 0.5 = 5 ms cho put, 0.5 + 0.5 + 2 + 0.5 + 0.5 = 4 ms cho get; replica chết hoặc chậm không đổi điều này, vì 2 trong 3 phản hồi đủ. Không đạt quorum: coordinator ngừng chờ sau 0.5 + 0.5 + 40 + 0.5 = 41.5 ms, nhưng client bỏ mỗi lần thử sau 20 ms, nên nhận lỗi sau 20 + 20 = 40 ms (chưa rõ kết quả), trong 50. Coordinator chết: 20 + 5 = 25 ms, trong 50. Phát hiện: 5 s, sau đó node định tuyến tránh node chết. Hint: node bận nhất nhận tối đa 1.2 × 5,000 × 3 ÷ 10 = 1,800 phép ghi replica mỗi giây × 2 KB = 3.6 MB/s; trong 1 giờ (cửa sổ) là 12.96 GB, trải trên 9 node khác (trung bình 1.44 GB mỗi node, so với ít nhất 120 − 72 = 48 GB chỗ trống mỗi node, vì node bận nhất trong 10 giữ 1.2 × 600 ÷ 10 = 72 GB); replay ở 20 MB/s mất 12,960 MB ÷ 20 = 648 s sau khi node trở về. Anti-entropy: dựng cây cho tối đa 72 GB mất 72,000 MB ÷ 200 = 360 s; chuyển cả vùng nếu mọi thứ khác nhau mất 72,000 ÷ 100 = 720 s; quét mỗi giờ cho node trở về đạt nhất quán trong 3,600 + 360 + 720 = 4,680 s = 78 phút, trong 90. Phép ghi sau khi cây đã dựng tới node trở về như phép ghi bình thường, giá trị truyền theo luồng chỉ được áp dụng nếu timestamp mới hơn, nên không còn phần nào phải bắt kịp. Thêm node thứ 11: nhận luồng khoảng 600 ÷ 11 ≈ 54.5 GB trong 545 s ở 100 MB/s, đồng thời nhận mọi phép ghi mới tới các vùng như bản sao thêm, sau đó gia nhập tập replica.
3. **API (giao diện lập trình ứng dụng).** `put(key, value, requestId, timestamp)` trả ok hoặc lỗi (chưa rõ kết quả), mọi retry lặp lại request ID và timestamp; `get(key)` trả giá trị cùng timestamp hoặc lỗi.
4. **Data model (mô hình dữ liệu).** `key → (value, timestamp, tombstone flag)` trên mỗi replica; vòng có 128 virtual node mỗi node vật lý; bản ghi hint `(target node, key, value, timestamp)`; bảng membership có version lan truyền qua gossip.
5. **High-level design (thiết kế tổng quan).** Client → node bất kỳ (coordinator) → 3 replica theo sau hash của khóa trên vòng (node vật lý khác nhau); gossip lan truyền membership; tiến trình nền chạy anti-entropy.
6. **Deep dive (đi sâu vào một phần).** _Vị trí:_ hash khóa lên vòng, lấy 3 node vật lý khác nhau tiếp theo; node mới lấy trung bình khoảng 1 ⁄ (n + 1) số khóa, vùng của node mất đi trải sang nhiều node; vòng cho replica đầu, hai node vật lý khác nhau tiếp theo theo chiều kim đồng hồ giữ bản còn lại, tập replica của khóa chỉ đổi qua bước nhận luồng rồi gia nhập của thay đổi membership có kế hoạch. _Quorum:_ coordinator gửi put tới cả 3 replica với timestamp của client, trả lời khi 2 đã lưu; get hỏi cả 3, trả khi 2 phản hồi, lấy giá trị có timestamp mới nhất. Bất kỳ tập đọc 2 replica nào cũng chung một replica với bất kỳ tập ghi 2 replica nào, vì 2 + 2 > 3, nên mọi phép đọc sau thấy phép ghi đã xác nhận khi tối đa một replica của khóa không khả dụng và không có phép ghi cạnh tranh trong 5 ms; timestamp quyết định mới nhất. _Repair:_ replica ngừng hoạt động thì coordinator giữ hint tối đa 1 giờ, replay khi node trở về; get thấy giá trị cũ trên replica sẽ ghi giá trị mới nhất trở lại (read repair); anti-entropy so cây hash mỗi vùng hàng giờ, chỉ chuyển khóa khác nhau, cũng sửa lần ngừng lâu hơn cửa sổ hint, hint hết hạn và hint mất cùng coordinator. Node trở về tham gia phép ghi mới ngay, giá trị truyền theo luồng không bao giờ ghi đè giá trị mới hơn. _Retry:_ lặp lại request ID và timestamp, nên vẫn là phép ghi đó, không thể ghi đè phép ghi sau; lỗi nghĩa là chưa rõ kết quả.
7. **Sự cố.** Một replica ngừng: thao tác tiếp tục ở 5 ms và 4 ms, hint tích lũy tối đa 3.6 MB/s. Coordinator chết: 25 ms với retry. Hai replica của khóa ngừng: coordinator bỏ cuộc sau 41.5 ms, client nhận lỗi sau 40 ms (kết quả put chưa rõ); khóa có tối đa một replica ngừng không bị ảnh hưởng. Ngừng lâu: hint bị bỏ sau cửa sổ 1 giờ, anti-entropy đưa node tới trạng thái cập nhật đầy đủ trong 78 phút từ lúc trở về. Mất node giữ hint: anti-entropy bao phủ khóa của nó. Replica chậm: hai bản kia trả lời. Thêm node: nhận luồng 545 s rồi gia nhập. Overload trên 75,000 thao tác replica mỗi giây: yêu cầu chờ hoặc thất bại, hệ thống phát cảnh báo.
8. **Tổng kết.** F1 và F2 nhờ coordinator và replica; N1 nhờ 5 ms, 4 ms, 25 ms và lỗi client ở 40 ms; N2 nhờ W + R > N với strict quorum trên tập replica cố định và timestamp (không có phép ghi cạnh tranh trong 5 ms); N3 nhờ quorum 2 trong 3 và retry 25 ms; N4 nhờ hint (replay 648 s); N5 nhờ anti-entropy trong 78 phút; N6 nhờ strict quorum trả lỗi.

**Đáp án:** Khóa được đặt trên vòng có 128 virtual node mỗi máy, tổng 10 máy (9 máy gánh cao điểm 75,000 thao tác replica mỗi giây, mỗi máy tối đa 10,000), với 3 bản sao mỗi khóa. Put thành công khi 2 replica lưu, get trả bản mới nhất trong 2 phản hồi, nên đọc thấy mọi phép ghi đã xác nhận dù một bản ngừng (khi không có phép ghi cạnh tranh trong khoảng sai số đồng hồ 5 ms), ở 5 ms và 4 ms. Hint bao phủ lần ngừng tối đa một giờ, anti-entropy hàng giờ bằng cây hash đưa node trở về tới trạng thái cập nhật đầy đủ trong 78 phút. Khi hai bản của khóa ngừng, thao tác trên khóa đó trả lỗi thay vì trả lời không an toàn.

## [check-your-understanding] Nắm vững kiến thức

Hãy đóng bài học và tự trả lời từng câu hỏi dưới đây bằng lời của mình, bằng cách nói thành tiếng hoặc viết vài dòng. Thử trả lời trước, rồi so sánh với phần Điểm đối chiếu. Nếu còn thiếu ý, hãy xem lại phần bài học được nhắc đến rồi thử lại. Đây là phần tự luyện: câu trả lời không được chấm điểm hay lưu lại.

1. Vì sao `hash(key) mod n` khiến mở rộng tốn kém, vòng với virtual node thay đổi điều gì?
2. Với N = 3, vì sao W = 2 và R = 2 cho phép đọc thấy phép ghi đã xác nhận, chuyện gì xảy ra khi hai replica của khóa ngừng?
3. 30,000 phép đọc và 10,000 phép ghi mỗi giây, mỗi phép tới 3 replica, node xử lý 15,000 thao tác replica mỗi giây, node bận nhất nhận 1.25 lần trung bình. Cần bao nhiêu node để vẫn đủ tải sau khi mất một?
4. Vì sao không được tính hint vào W?
5. Replica ngừng 5 giờ. Vì sao hint và read repair chưa đủ, cái gì sửa nó?
6. Khi nào last-write-wins chấp nhận được, khi nào không?

### Điểm đối chiếu

Hãy thử trả lời trước rồi mới so sánh. Cách diễn đạt có thể khác; lập luận cần tương ứng.

1. Khi n đổi, số dư của gần như mọi khóa đổi, nên khoảng n khóa trong n + 1 phải chuyển. Trên vòng, node mới chỉ lấy các vùng cạnh điểm của nó, khoảng 1 ⁄ (n + 1) số khóa, virtual node trải đều tải lẫn vùng của node mất đi (Vấn đề mở đầu; bảng Chi phí và ước lượng).
2. Tập đọc 2 và tập ghi 2 trong 3 replica phải có một replica chung (2 + 2 > 3), nên đọc gặp phép ghi đã xác nhận, lấy timestamp mới nhất, với điều kiện không có phép ghi cạnh tranh trong khoảng sai số đồng hồ. Hai replica của khóa ngừng thì không đạt quorum nào, thao tác trên khóa đó trả lỗi (Ví dụ giải từng bước, bước 6; Trường hợp biên).
3. 30,000 × 3 + 10,000 × 3 = 120,000 thao tác replica mỗi giây; 1.25 × 120,000 ÷ n ≤ 15,000 cho n ≥ 10; sau khi mất một, n − 1 ≥ 10, nên cần 11 node (Chi phí và ước lượng).
4. Hint ở node không phải replica của khóa, nên phép đọc 2 replica có thể bỏ lỡ; tính nó vào W cho phép xác nhận ghi khi chưa có 2 replica thật giữ, làm hỏng sự giao nhau (Thuật ngữ chính; Lỗi thường gặp).
5. Hint được giữ 1 giờ, nên phần lớn phép ghi bị thiếu ở replica, read repair chỉ chạm khóa được đọc. Anti-entropy so cây hash, tìm các vùng khác nhau, chuyển chỉ các khóa đó, trong khoảng quét hàng giờ cộng dựng cây và chuyển dữ liệu (Ví dụ giải từng bước, bước 2 và 6).
6. Chấp nhận được khi thay thế giá trị, hiếm ghi đồng thời cùng khóa, thứ tự hai phép ghi trong sai số đồng hồ không quan trọng (cài đặt, hồ sơ). Không phù hợp cho bộ đếm hoặc số dư, nơi cả hai cập nhật trong sai số đồng hồ đều phải được tính (Khi nào nên dùng; Lỗi thường gặp).
