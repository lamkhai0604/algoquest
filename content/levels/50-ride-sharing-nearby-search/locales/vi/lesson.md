# Gọi xe và tìm tài xế gần đó

## [objectives] Mục tiêu học tập

- Áp dụng quy trình thiết kế đầy đủ cho dịch vụ gọi xe: tài xế gửi vị trí, hành khách yêu cầu chuyến đi, và mỗi tài xế chỉ được nhận một offer (lời đề nghị chuyến đi gửi cho tài xế) cho một hành khách tại một thời điểm.
- Tìm tài xế gần đó bằng lưới cell (ô (vùng lưới) trên bản đồ), và giải thích vì sao quét mọi tài xế hoặc chỉ sắp xếp theo vĩ độ đều không đáp ứng được.
- Tách hai công việc: chọn ứng viên (tìm kiếm) và quyết định ghép chuyến (quyết định phải độc quyền), mỗi việc có kho dữ liệu và quy tắc riêng.
- Nêu vị trí cần mới đến mức nào, tính quy mô index (chỉ mục) từ tốc độ cập nhật và tìm kiếm, giới hạn thời gian đến khi hành khách được ghép chuyến hoặc được báo rằng không có tài xế rảnh.

### Thuật ngữ chính

- **Location update (bản cập nhật vị trí).** Message (thông điệp) từ điện thoại tài xế chứa vị trí, gửi mỗi vài giây.
- **Cell.** Một ô vuông trên bản đồ có cạnh cố định, ở đây là 500 m, được định danh bằng số tính từ vĩ độ và kinh độ (geohash hoặc lưới như H3 cũng dùng cùng ý tưởng). Mỗi tài xế thuộc một cell tại một thời điểm.
- **Geospatial index (chỉ mục theo vị trí địa lý).** Cấu trúc ánh xạ cell tới các tài xế bên trong, giúp tìm tài xế gần đó bằng cách đọc cell thay vì so sánh mọi tài xế.
- **Ring (vòng ô xung quanh).** Các cell quanh cell trung tâm: ring 1 gồm 8 cell tiếp giáp, ring 2 gồm 16 cell bao quanh chúng. Tìm kiếm với k ring đọc (2k + 1)² cell.
- **Candidate search (tìm các ứng viên gần đó).** Đọc các cell quanh hành khách, loại tài xế nằm ngoài bán kính tìm kiếm, giữ vài người gần nhất để xếp hạng theo thời gian đến dự kiến (ETA).
- **Freshness window (khoảng thời gian vị trí còn được coi là mới).** Ngưỡng tuổi mà vị trí đã lưu vượt qua sẽ bị bỏ qua, ở đây là 10 giây. Tuổi tính từ lúc điện thoại lấy mẫu vị trí (bài này bỏ qua chênh lệch đồng hồ).
- **Offer.** Yêu cầu gửi tới một tài xế để nhận một chuyến đi, có hiệu lực trong thời gian ngắn (ở đây là 12 giây).
- **Claim (đặt chỗ độc quyền cho một tài xế).** Giữ độc quyền tài xế cho một hành khách bằng phép ghi có điều kiện ("chỉ chuyển trạng thái sang offered nếu đang free", tức compare-and-set, SD 4) trên kho dữ liệu nhỏ, bền vững. Claim mang offer ID; chấp nhận, từ chối và hết hạn đều phải kiểm tra ID đó.

## [problem-hook] Vấn đề mở đầu

Dịch vụ gọi xe giữ mọi tài xế trong một bảng và thực hiện "tìm 10 tài xế gần nhất" bằng cách tính khoảng cách tới cả 50,000 dòng cho mỗi yêu cầu. Với 400 yêu cầu mỗi giây, hệ thống tính khoảng cách 20 triệu lần mỗi giây, và trả lời chậm đúng lúc bắt đầu cao điểm buổi tối. Hai hành khách yêu cầu xe trong cùng một giây, cả hai đều thấy cùng tài xế gần nhất và đều nhận thông báo "tài xế đang đến". Hôm sau, nhóm tăng tốc bảng vị trí, nhưng tài xế mất sóng trong đường hầm vẫn hiện trên bản đồ 4 phút sau, và hành khách được ghép với chiếc xe không còn ở đó. Cuối cùng, hành khách đứng ở góc phố thấy tài xế cách một dãy nhà bị coi là "ngoài vùng tìm kiếm", vì hệ thống chỉ tìm trong ô của hành khách.

Có bốn vấn đề: tìm tài xế gần đó với chi phí thấp, giao mỗi tài xế cho một hành khách, chỉ dùng vị trí còn mới, và tìm qua ranh giới cell. Câu hỏi thiết kế là dữ liệu nào được lập index theo cell, quyết định nào phải độc quyền, và vị trí được phép cũ đến mức nào.

## [intuition] Cách hiểu trực quan

Hãy nghĩ đến bãi taxi ở nhà ga lớn, có bản đồ đường phố treo trên tường và chia thành các ô có nhãn. Mỗi tài xế báo qua bộ đàm sẽ đặt một nam châm vào ô của mình, rồi chuyển nó khi chạy sang ô kế tiếp. Khi hành khách hỏi, điều phối viên nhìn ô của hành khách và các ô quanh đó, không nhìn cả thành phố, rồi gọi chiếc xe phù hợp nhất. Nam châm lâu không di chuyển bị gỡ xuống, vì tài xế có thể đã rời đi. Điều phối viên cũng ghi tên tài xế vào sổ cạnh điện thoại trước khi gọi, để đồng nghiệp ở bàn bên không gọi cùng người đó.

**Liên hệ bài trước.** Phép ghi có điều kiện (compare-and-set) và index từ SD 4; replication (sao chép dữ liệu sang nhiều máy chủ) và failover (chuyển sang máy chủ dự phòng) từ SD 6; queue (hàng đợi) và timeout (hết thời gian chờ) từ SD 7; partitioning (chia dữ liệu thành nhiều phần trên nhiều máy chủ) theo khóa từ SD 8; tính nhất quán từ SD 9; overload (quá tải) từ SD 11; index tìm kiếm và ID từ SD 14.

## [when-to-use] Khi nào nên dùng

- **Index lưới theo cell:** khi cần tìm nhiều điểm di chuyển theo tiêu chí "gần đây", và mỗi lần cập nhật hay tìm kiếm chỉ nên chạm tới vài cell.
- **Trạng thái vị trí có thể dựng lại, trạng thái claim phải bền vững:** khi dữ liệu vốn được thay thế mỗi vài giây (vị trí), nhưng quyết định không bao giờ được mất hoặc trùng (ai nhận offer cho chuyến nào).
- **Freshness window:** khi dữ liệu đến từ thiết bị có thể biến mất mà không báo trước.
- **Claim bằng compare-and-set cho từng tài xế:** khi một tài nguyên chỉ được giao cho một bên yêu cầu, và yêu cầu cho các tài nguyên khác nhau không phải chờ nhau.
- **Offer có hạn và giới hạn số lần:** khi quyết định phụ thuộc vào người có thể không trả lời.

## [template-code] Khung thiết kế

Bài này không có code. Áp dụng **quy trình thiết kế** với các câu hỏi sau cho dịch vụ điều phối xe:

```text
1. Requirements: location updates, searching nearby, one offer per driver
   at a time, time to the first offer, time until matched or "no
   driver", freshness of positions, behaviour when a node fails, and
   what is out of scope (pricing, payments, routing).
2. Estimates: drivers x update rate = updates per second (plus extra
   writes when a driver changes cell); requests x cells per search =
   cell reads per second; index nodes with a busiest-node factor and
   one spare; time to the first offer; worst-case time to "no driver".
3. API: updateLocation(driver, lat, lon); requestRide(rider, lat, lon);
   offer events to drivers; accept(driver, ride).
4. Data model: cell -> drivers with last position and time; a driver
   state record (free, offered, on a ride) with the claim; ride records.
5. High-level design: phone -> gateway -> location index (partitioned by
   cell) ; request -> candidate search -> ETA -> claim -> offer.
6. Deep dive: the cell grid and rings, the candidate search versus the
   claim, and the freshness window.
7. Failures: an index node lost, a driver who never answers, a hot cell,
   two riders choosing the same driver.
8. Summary: each requirement and how it is met.
```

## [complexity] Chi phí và ước lượng

Các số dưới đây là một bộ giả định để tính: 200,000 tài xế trực tuyến lúc cao điểm, mỗi người gửi vị trí mỗi 5 giây; 20% bản cập nhật chuyển tài xế sang cell khác (mỗi lần như vậy cần hai phép ghi index: xóa và thêm); 1,000 yêu cầu chuyến đi mỗi giây lúc cao điểm; cell cạnh 500 m, bán kính tìm kiếm 1 km; mỗi node của index xử lý 8,000 phép ghi mỗi giây và 10,000 lượt đọc cell mỗi giây, node bận nhất nhận tối đa 1.5 lần trung bình.

**Cập nhật.** 200,000 ÷ 5 = 40,000 bản cập nhật mỗi giây; 20% cần hai phép ghi: 40,000 × 1.2 = 48,000 phép ghi index mỗi giây.

**Node của index cho phép ghi.** 1.5 × 48,000 ÷ n ≤ 8,000 cho n ≥ 9. Sau khi mất một node, 1.5 × 48,000 ÷ (n − 1) ≤ 8,000 cho n − 1 ≥ 9, nên cần 10 node.

**Số cell mỗi lần tìm.** Hành khách có thể ở bất cứ đâu trong cell trung tâm. Với k ring, vùng tìm kiếm vươn ít nhất k × 500 m ra ngoài cell trung tâm theo mọi hướng, nên bán kính 1 km cần k = 2 (2 × 500 = 1,000 m): (2 × 2 + 1)² = 25 cell. Với 1 ring, chỉ bảo đảm 500 m.

**Đọc cell.** 1,000 × 25 = 25,000 lượt đọc cell mỗi giây; 1.5 × 25,000 ÷ 10,000 = 3.75 node cho tải đọc (có 10 node và mất một, node còn lại bận nhất nhận 1.5 × 25,000 ÷ 9 ≈ 4,167 lượt đọc mỗi giây), nên tải ghi quyết định số node. Bộ nhớ nhỏ: 200,000 × 100 byte = 20 MB.

**Ứng viên.** Cell diện tích 0.25 km² ở khu đông với 25 tài xế (100 người mỗi km²) cho 25 × 25 = 625 tài xế trong 25 cell; hình tròn bán kính 1 km chiếm π ÷ 6.25 ≈ 0.503 diện tích đó (3.14 km² so với 6.25 km²), nên còn khoảng 314 tài xế để xếp hạng.

| Phương pháp                           | Cách làm                                          | Không đáp ứng khi                                                                                   |
| ------------------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Quét mọi tài xế                       | tính khoảng cách tới cả 200,000 người mỗi yêu cầu | 1,000 yêu cầu mỗi giây nghĩa là 200 triệu phép tính mỗi giây                                        |
| Chỉ sắp xếp hoặc lập index theo vĩ độ | đọc một dải vĩ độ rồi lọc theo kinh độ            | dải đó kéo ngang cả thành phố, nên phần lớn dữ liệu đọc ở rất xa                                    |
| Lưới cell với ring                    | đọc (2k + 1)² cell quanh hành khách               | mật độ chênh lệch lớn (sân bay có số tài xế gấp 10 lần ngoại ô), nên một cell bị dồn tải hoặc trống |
| Cây chia nhỏ khu đông                 | cell nhỏ hơn ở nơi đông tài xế                    | mỗi lần cập nhật có thể phải tách hoặc gộp cell, khó giữ đúng hơn khi tài xế di chuyển              |

## [common-mistakes] Lỗi thường gặp

- **So sánh hành khách với mọi tài xế.** Chi phí tăng theo số tài xế và tốc độ yêu cầu. Hãy đọc vài cell quanh hành khách.
- **Chỉ tìm trong cell của hành khách.** Bỏ sót tài xế cách 100 m bên kia ranh giới. Đọc các ring bao phủ bán kính.
- **Tính ring từ khoảng cách trung bình.** Hành khách có thể đứng ở mép cell. Dùng k × cạnh ≥ bán kính.
- **Lưu vị trí thành bản ghi bền vững.** Vị trí được thay mỗi 5 giây. Giữ trong bộ nhớ và dựng lại từ các cập nhật tiếp theo.
- **Kiểm tra rồi mới ghi.** Đọc "free" rồi ghi "offered" cho phép hai hành khách cùng đọc "free". Dùng phép ghi có điều kiện để một bên thất bại và chuyển sang ứng viên khác.
- **Một lock (khóa) cho cả thành phố.** Mọi claim phải chờ nhau. Claim cho các tài xế khác nhau không xung đột, nên đặt điều kiện riêng từng tài xế.
- **Tin vị trí cũ.** Điện thoại trong đường hầm ngừng gửi, vị trí cuối cùng vẫn còn. Bỏ qua vị trí cũ hơn freshness window.
- **Chấp nhận hoặc giải phóng vô điều kiện.** Offer X hết hạn, tài xế được claim cho offer Y, rồi yêu cầu chấp nhận X đến muộn. Nếu chấp nhận và giải phóng bỏ qua offer ID, X sẽ chiếm tài xế hoặc lệnh giải phóng cũ xóa Y. Mỗi chuyển trạng thái phải kiểm tra offer ID hiện tại có khớp không.
- **Gửi offer tới nhiều tài xế cùng lúc.** Nhiều người chấp nhận, nhưng tất cả trừ một người đều thất vọng. Gửi từng người, với giới hạn số lần.

## [edge-cases] Trường hợp biên

- **Tài xế qua ranh giới cell.** Bản cập nhật xóa tài xế khỏi cell cũ và thêm vào cell mới. Nếu bước sau bị mất, bản cập nhật tiếp theo sửa lại trong một chu kỳ.
- **Cell bị dồn tải.** Cell ở sân bay có thể chứa số tài xế gấp 10 lần trung bình. Phân cell tới node bằng hash của cell ID giúp trải các cell khác nhau lên nhiều node, nhưng mọi cập nhật cho cùng cell vẫn đến node giữ nó; nếu một cell vượt giới hạn node, khu đó phải dùng cell nhỏ hơn, được hash tới các node khác nhau.
- **Không có tài xế gần đó.** Nếu không tìm thấy tài xế rảnh, có thể báo hành khách ngay, hoặc mở rộng thêm một ring (mỗi ring thêm cell và thời gian).
- **Mất bản cập nhật.** Mất một bản cập nhật khiến vị trí cũ tối đa 9.5 giây trong ví dụ dưới, vẫn trong cửa sổ 10 giây; mất hai bản khiến tài xế bị bỏ qua từ lúc mẫu vị trí đủ 10 giây đến khi có cập nhật mới.
- **Hai hành khách chọn cùng tài xế.** Cả hai thử phép ghi có điều kiện; một bên thành công. Hành khách kia lấy ứng viên tiếp theo trong danh sách đã xếp hạng.
- **Tài xế không trả lời.** Offer hết hạn sau 12 giây, claim chỉ được giải phóng nếu vẫn mang ID của offer đó, rồi gửi offer cho ứng viên tiếp. Chấp nhận muộn cho offer cũ không thỏa điều kiện, ứng dụng tài xế được báo offer đã hết hạn. Sau 4 offer, hành khách được báo không có tài xế.
- **Mất node của index.** Các cell được chuyển sang node khác; chúng trống đến khi có cập nhật tiếp theo của tài xế. Claim nằm trong kho khác, nên offer đã gửi không mất.
- **Sai lệch vị trí.** Vị trí cũ 9.5 giây có thể lệch 190 m ở tốc độ 20 m/s. Tìm kiếm chính xác theo vị trí đã lưu, không phải vị trí thật hiện tại, nên kết quả là danh sách ngắn xếp theo thời gian đến dự kiến từ các mẫu vị trí còn hợp lệ, không phải lời hứa tìm ra tài xế gần nhất trên toàn hệ thống.

### Mở rộng (tùy chọn): đi chung xe

Ghép nhiều hành khách cùng chuyến thêm một quyết định nữa: ai có thể đi chung mà không phải vòng quá xa. Vẫn dùng tìm kiếm gần đó nhưng cần lập tuyến đường, nên đây là thiết kế riêng.

## [worked-example] Ví dụ giải từng bước

**Đề bài:** Thiết kế điều phối dịch vụ gọi xe cho một thành phố. Số đo: 50,000 tài xế trực tuyến lúc cao điểm, mỗi người gửi vị trí mỗi 4 giây; 15% bản cập nhật chuyển sang cell khác và cần hai phép ghi index. Yêu cầu chuyến đi: 400 mỗi giây lúc cao điểm. Cell cạnh 500 m, bán kính tìm kiếm 1 km, mỗi lần đọc cell trung tâm và 2 ring. Node của index trong bộ nhớ xử lý 5,000 phép ghi mỗi giây và 8,000 lượt đọc cell mỗi giây (giới hạn riêng, đã đo); cell được phân tới node bằng hash của cell ID, node bận nhất nhận tối đa 1.4 lần trung bình. Số đo: trung bình 25 tài xế mỗi cell trong một lần tìm; hình tròn theo bán kính giữ lại khoảng 314 trong 625 tài xế ở 25 cell. ETA service (dịch vụ) trả lời cho 10 ứng viên trong 40 ms (đã đo). Độ trễ: yêu cầu của hành khách tới service trong tối đa 100 ms; đọc 25 cell và lọc mất 5 ms; bước claim (kiểm tra lại thời điểm vị trí của ứng viên và ghi có điều kiện lên kho trạng thái tài xế, đã đo) mất 10 ms, kho xử lý 5,000 phép ghi có điều kiện mỗi giây mỗi node, được replication trên 3 node; mỗi yêu cầu thử claim tối đa 10 lần tổng cộng, theo thứ tự ứng viên đã xếp hạng và không tìm lại; message tới điện thoại, dù là offer hay "không có tài xế", tới trong tối đa 150 ms. Cập nhật của tài xế mất tối đa 1 giây để đến và 0.5 giây để đưa vào index; tài xế chạy tối đa 20 m/s. Offer cho tài xế có hiệu lực 12 giây; mỗi hành khách nhận tối đa 4 offer, từng offer một. Phát hiện mất node của index mất 5 giây. Yêu cầu: offer đầu được đẩy trong 1 giây từ yêu cầu khi không có sự cố đang diễn ra và có ứng viên hợp lệ; hành khách được gửi offer hoặc báo không có tài xế rảnh trong 60 giây; không bao giờ dùng vị trí cũ hơn 10 giây; một tài xế không bao giờ nhận offer cho hai hành khách cùng lúc; sau khi mất một node của index, một khu vực có thể thiếu tài xế tối đa 12 giây (giả sử không đồng thời mất cập nhật trong lúc khôi phục) và offer đã gửi không được mất. Hãy thiết kế điều phối.

**Lời giải:**

1. **Yêu cầu.** (F1) Tài xế gửi vị trí. (F2) Hành khách yêu cầu chuyến đi, service tìm các tài xế rảnh gần nhất trong 1 km. (F3) Mỗi tài xế chỉ nhận offer cho một hành khách tại một thời điểm. (N1) Offer đầu được đẩy trong 1 giây từ yêu cầu khi không có sự cố đang diễn ra và có ứng viên hợp lệ. (N2) Hành khách có tài xế hoặc được báo không ai rảnh trong 60 giây, tính cả message. (N3) Không bao giờ dùng vị trí cũ hơn 10 giây. (N4) Sau khi mất một node của index, một khu vực có thể thiếu tài xế tối đa 12 giây (giả sử không đồng thời mất cập nhật trong lúc khôi phục), offer đã gửi không mất. Ngoài phạm vi: giá cước, thanh toán, tuyến đường, đi chung xe.
2. **Ước lượng.** Cập nhật: 50,000 ÷ 4 = 12,500 mỗi giây; với 15% chuyển cell, 12,500 × 1.15 = 14,375 phép ghi index mỗi giây. Node của index: 1.4 × 14,375 ÷ n ≤ 5,000 cho n ≥ 4.03, nên cần 5; sau khi mất một, n − 1 ≥ 4.03, nên cần 6 node (5 node còn lại nhận tối đa 1.4 × 14,375 ÷ 5 = 4,025 phép ghi mỗi giây). Đọc: 400 × 25 = 10,000 lượt đọc cell mỗi giây; với 5 node còn lại, 1.4 × 10,000 ÷ 5 = 2,800, trong giới hạn 8,000. Bộ nhớ: 50,000 × 100 byte = 5 MB. Ứng viên: 25 cell × 25 tài xế = 625, khoảng 314 trong hình tròn; 10 người gần nhất đến ETA service. Offer đầu khi claim đầu thành công: 100 + 5 + 40 + 10 + 150 = 305 ms; nếu có tối đa 9 claim thất bại trước đó, 305 + 9 × 10 = 395 ms, trong 1 giây. Claim: tối đa 10 lần thử mỗi yêu cầu, nên 400 × 10 = 4,000 mỗi giây, trong giới hạn 5,000. Thời gian đến kết thúc: offer đầu ở 0.305 s, mỗi offer trong 4 offer kéo dài 12 s, mỗi offer sau mất 10 + 150 = 160 ms để claim và đẩy, message "không có tài xế" mất 150 ms: 0.305 + 4 × 12 + 3 × 0.16 + 0.15 = 48.935 s; 6 lần thử có thể thất bại bên cạnh 4 lần thành công thêm 60 ms, nên tối đa 48.995 s, khoảng 49.0 giây, trong 60. Độ mới: vị trí cũ tối đa 4 + 1 + 0.5 = 5.5 giây ở index; mất một cập nhật là 9.5 giây, trong 10; mất hai cập nhật thì tuổi mẫu vượt 10 giây tại thời điểm 0.5 giây sau lúc cập nhật thứ hai đáng lẽ đã đến, tài xế bị bỏ qua từ đó đến khi có cập nhật mới. Sai lệch khoảng cách: 20 m/s × 9.5 s = 190 m. Mất node: 5 s để phát hiện, tối đa 4 s cho cập nhật tiếp của tài xế, 1 s để đến và 0.5 s để đưa vào index là 10.5 giây, trong 12.
3. **API (giao diện lập trình ứng dụng).** `updateLocation(driverId, lat, lon)`; `requestRide(riderId, lat, lon)`; server (máy chủ) đẩy `offer(rideId, rider, pickup)` tới tài xế, tài xế trả lời `accept(offerId)` hoặc `decline(offerId)`.
4. **Data model (mô hình dữ liệu).** Index vị trí: `cell → {driver, lat, lon, updatedAt}` và `driver → cell`, trong bộ nhớ. Kho trạng thái tài xế: `drivers(id, state, offerId, offerExpiresAt)` với các trạng thái free, offered và on-ride, được replication trên 3 node, có phép ghi có điều kiện; `offerId` định danh offer hiện tại. Chuyến đi: `rides(id, rider, driver, status)`.
5. **High-level design (thiết kế tổng quan).** Điện thoại tài xế → gateway → node của index chọn bằng hash của cell ID. Điện thoại hành khách → service xử lý yêu cầu → đọc 25 cell từ các node của index → ETA service cho 10 người gần nhất → claim trong kho trạng thái tài xế → đẩy offer tới gateway của tài xế.
6. **Deep dive (đi sâu vào một phần).** _Cell và ring:_ vị trí trở thành số hiệu cell; tìm trong bán kính 1 km với cell cạnh 500 m đọc cell trung tâm và 2 ring, không bỏ sót tài xế trong bán kính. _Chọn ứng viên và quyết định:_ index chỉ đề xuất ứng viên; quyết định nằm ở claim, phép ghi có điều kiện chỉ chuyển tài xế từ free sang offered với hạn 12 giây nếu vẫn free, và lưu ID của offer. Nếu thất bại, service lấy ứng viên tiếp, tối đa 10 lần thử tổng cộng. _Chuyển trạng thái offer:_ chấp nhận chỉ thành công khi tài xế đang offered với cùng ID và offer chưa hết hạn; từ chối và hết hạn chỉ giải phóng tài xế nếu ID đã lưu khớp, nên chấp nhận hoặc giải phóng muộn cho offer cũ không thay đổi gì, ứng dụng tài xế nhận offer cũ được báo offer đã hết hạn; chuyến đi chỉ được tạo khi chấp nhận thành công, chấp nhận lặp lại bị bỏ qua. _Offer:_ từng tài xế một; khi bị từ chối hoặc sau 12 giây, giải phóng claim rồi thử ứng viên tiếp, tối đa 4 offer, sau đó đẩy "không có tài xế" tới hành khách. Trước mỗi offer sau, bước claim kiểm tra lại thời điểm vị trí của ứng viên, nên bỏ qua vị trí đã cũ hơn 10 giây. _Độ mới:_ mọi vị trí đã lưu có thời điểm; tìm kiếm bỏ qua vị trí cũ hơn 10 giây. _Cập nhật:_ tài xế đổi cell được xóa khỏi cell cũ và thêm vào cell mới.
7. **Sự cố.** Mất node của index: các cell được giao cho node khác sau 5 giây và được điền lại từ cập nhật tiếp theo của tài xế, nên khu vực có thể thiếu tài xế khoảng 10.5 giây; claim ở kho trạng thái tài xế nên offer vẫn còn. Hai hành khách chọn cùng tài xế: một phép ghi có điều kiện thất bại, hành khách đó lấy ứng viên tiếp. Tài xế không trả lời: offer hết hạn sau 12 giây. Cell dồn tải: hash trải các cell khác nhau lên các node, nhưng một cell ở một node, nên cell vượt giới hạn node phải chia nhỏ hơn. Trên 400 yêu cầu mỗi giây: service xử lý yêu cầu đưa chúng vào queue, các yêu cầu phải chờ không đạt N1, hệ thống phát cảnh báo.
8. **Tổng kết.** F1 nhờ cập nhật index; F2 nhờ tìm cell; F3 nhờ claim có điều kiện; N1 nhờ các bước đã đo tổng 305 ms (395 ms với 9 claim thất bại); N2 nhờ offer 12 giây, tối đa 4 offer và tối đa 10 lần thử claim, 49.0 giây tính cả message cuối; N3 nhờ cửa sổ 10 giây và tối đa 9.5 giây khi mất một cập nhật; N4 nhờ 6 node, cell điền lại trong 10.5 giây và claim nằm ở kho riêng.

**Đáp án:** Vị trí tài xế vào lưới cell cạnh 500 m trong bộ nhớ trên 6 node (14,375 phép ghi mỗi giây, 5 node đủ sau khi mất một), yêu cầu chuyến đi đọc 25 cell, xếp hạng khoảng 10 ứng viên theo ETA và claim một người bằng phép ghi có điều kiện trên kho nhỏ có replication, nên một tài xế không bao giờ nhận offer cho hai hành khách. Offer đầu đến sau khoảng 305 ms nếu claim đầu thành công, hành khách nghe "không có tài xế" trong tối đa 49.0 giây, không bao giờ dùng vị trí cũ hơn 10 giây.

## [check-your-understanding] Nắm vững kiến thức

Hãy đóng bài học và tự trả lời từng câu hỏi dưới đây bằng lời của mình, bằng cách nói thành tiếng hoặc viết vài dòng. Thử trả lời trước, rồi so sánh với phần Điểm đối chiếu. Nếu còn thiếu ý, hãy xem lại phần bài học được nhắc đến rồi thử lại. Đây là phần tự luyện: câu trả lời không được chấm điểm hay lưu lại.

1. Vì sao quét mọi tài xế là cách tìm tài xế gần đó kém hiệu quả, và lưới cell mang lại điều gì?
2. Cell cạnh 500 m, bán kính 1 km. Mỗi lần tìm phải đọc bao nhiêu ring và bao nhiêu cell, vì sao một ring chưa đủ?
3. 200,000 tài xế gửi vị trí mỗi 5 giây, 20% cập nhật đổi cell và cần hai phép ghi, node xử lý 8,000 phép ghi mỗi giây, node bận nhất nhận 1.5 lần trung bình. Cần bao nhiêu node để vẫn đủ tải sau khi mất một?
4. Hai hành khách thấy cùng tài xế gần nhất tại cùng thời điểm. Thiết kế giao tài xế cho một người bằng cách nào, vì sao lock cả thành phố là lựa chọn kém?
5. Vì sao phải bỏ qua vị trí cũ hơn freshness window, điều gì xảy ra khi tài xế mất một cập nhật hoặc mất hai lần liên tiếp?
6. Vì sao giữ index vị trí trong bộ nhớ không có bản sao, nhưng giữ trạng thái tài xế trong kho có replication?

### Điểm đối chiếu

Hãy thử trả lời trước rồi mới so sánh. Cách diễn đạt có thể khác; lập luận cần tương ứng.

1. Quét so sánh hành khách với mọi tài xế, nên chi phí tăng theo số tài xế và tốc độ yêu cầu: 200,000 × 1,000 = 200 triệu phép tính mỗi giây. Lưới chỉ đọc các cell quanh hành khách và tài xế trong đó (Vấn đề mở đầu; bảng Chi phí và ước lượng).
2. Hành khách có thể đứng ở mép cell trung tâm, nên k ring chỉ vươn k × 500 m ra ngoài; 1 km cần k = 2, tức (2 × 2 + 1)² = 25 cell. Một ring chỉ vươn 500 m, nên có thể bỏ sót tài xế cách 800 m (Thuật ngữ chính; Chi phí và ước lượng).
3. 40,000 cập nhật mỗi giây × 1.2 = 48,000 phép ghi mỗi giây; 1.5 × 48,000 ÷ n ≤ 8,000 cho n ≥ 9; sau khi mất một, n − 1 ≥ 9, nên cần 10 node (Chi phí và ước lượng).
4. Mỗi hành khách thử phép ghi có điều kiện chỉ chuyển tài xế từ free sang offered nếu vẫn free; một bên thành công, bên kia lấy ứng viên tiếp. Lock cả thành phố khiến claim cho các tài xế khác nhau phải chờ nhau dù chúng không xung đột (Lỗi thường gặp; Ví dụ giải từng bước, bước 6).
5. Điện thoại ngừng gửi để lại vị trí trông như hiện tại. Với cập nhật mỗi 4 s, độ trễ 1 s và đưa vào index mất 0.5 s, vị trí cũ tối đa 5.5 s, mất một cập nhật là 9.5 s (vẫn dùng); khi mẫu cũ hơn 10 s thì bỏ qua, nên sau hai lần mất cập nhật, tài xế bị loại tại thời điểm 0.5 s sau lúc cập nhật thứ hai đáng lẽ đã đến, đến khi có bản mới (Trường hợp biên; Ví dụ giải từng bước, bước 2).
6. Vị trí được thay mỗi vài giây và dựng lại từ cập nhật tiếp theo, nên có thể chấp nhận mất chúng vài giây, bản sao chỉ tăng chi phí ghi. Claim là quyết định liên quan tới một người; mất nó có thể gửi offer trùng tài xế hoặc làm mất offer, nên nó nằm trong kho có replication và phép ghi có điều kiện (Khi nào nên dùng; Trường hợp biên).
