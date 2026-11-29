# Video Streaming

## [objectives] Mục tiêu học tập

- Áp dụng quy trình thiết kế đầy đủ cho dịch vụ video: upload, chuẩn bị, lưu trữ, phát trên điện thoại và laptop có kết nối rất khác nhau.
- Giải thích vì sao video giữ thành nhiều segment (đoạn video ngắn) ở nhiều chất lượng kèm manifest (tệp danh sách đoạn video), và vì sao một file lớn không đáp ứng được.
- Mô tả player chọn chất lượng từng segment từ tốc độ tải đo được và buffer; chọn độ dài segment từ mục tiêu khởi động.
- Tính egress, origin sau CDN, lưu trữ mọi chất lượng và transcoding (chuyển mã video) workers cần để xuất bản đúng hạn.

### Thuật ngữ chính

- **Transcoding.** Chuyển video upload thành kích thước và bitrate khác, mỗi bản player đọc được.
- **Rendition (phiên bản chất lượng của video).** Một bản video ở một chất lượng, như 480p tại 1 Mbps. Video có nhiều bản.
- **Bitrate ladder (bậc chất lượng (các mức bitrate)).** Tập rendition từ bitrate thấp đến cao mà video nào cũng có. Ở đây: 0.4, 1, 2.5 và 5 Mbps.
- **Segment.** Một phần ngắn của rendition, ở đây 4 giây, lưu và giao thành file riêng. Bắt đầu bằng keyframe (khung hình gốc (giải mã không cần khung trước)).
- **Keyframe.** Frame giải mã không cần frame trước. Mỗi segment bắt đầu bằng nó nên player đổi rendition được ở mọi ranh giới segment.
- **Manifest.** File văn bản nhỏ liệt kê rendition và địa chỉ mọi segment theo thứ tự (HLS và MPEG-DASH dùng ý tưởng này).
- **Adaptive bitrate (tự điều chỉnh chất lượng theo tốc độ mạng) (ABR).** Quy tắc player chọn rendition cho segment sau từ tốc độ tải đo được và số giây video đã buffer.
- **Origin và CDN (mạng phân phối nội dung).** Origin giữ mọi segment; CDN server gần người xem giữ bản sao phần vừa được hỏi (SD 3).
- **Signed URL (đường dẫn có chữ ký).** Địa chỉ có thời hạn và chữ ký, chỉ người giữ bản hợp lệ lấy được manifest cùng segment.

## [problem-hook] Vấn đề mở đầu

Trường đưa bài giảng lên mạng dạng một file 1080p mỗi bài, 5 Mbps. Sinh viên trên tàu chỉ có 2 Mbps; player quay vòng chờ vài giây một lần. Người kéo thanh đến phút 40 phải chờ lấy khoảng lớn của file. Ngày ra bài mới, 200,000 sinh viên bấm phát trong một phút, server lưu file duy nhất hết bandwidth. Hôm sau upload 100 bài sau lớp khiến encoder chạy cả đêm, không ai xem được hàng giờ. Cuối cùng, link chia sẻ trong nhóm vẫn hoạt động cho người không nên có nó.

Đó là bốn vấn đề: phát thích ứng kết nối, tải origin, thời gian chuẩn bị và kiểm soát truy cập. Câu hỏi thiết kế là cắt video thế nào, lưu gì, ai phục vụ phần nào.

## [intuition] Cách hiểu trực quan

Hãy nghĩ sách gửi từng chương. Nhà xuất bản in ba bản: chữ lớn, thường và bỏ túi. Mục lục chỉ nơi lấy mỗi bản của mỗi chương. Người đọc xin bản mà hộp thư, đôi lúc nhận chậm, tải được; bắt đầu chương 7 không cần nhận 1 đến 6. Bưu điện địa phương (CDN) giữ chương phổ biến, kho nhà xuất bản (origin) chỉ được hỏi bản đầu mỗi chương. Ngày mạng chậm, nhận bản bỏ túi, câu chuyện tiếp tục.

**Liên hệ bài trước.** Cache, time to live, CDN từ SD 3; queue, worker, retry từ SD 7; truy cập có chữ ký và hạn từ SD 13; object storage (kho lưu đối tượng (file)) từ SD 14; quá tải và shedding từ SD 11; chia công việc thành task từ SD 8.

## [when-to-use] Khi nào nên dùng

- **Segment và manifest:** khi nhiều người có kết nối khác nhau cùng xem video, cần tua và CDN caching.
- **Bitrate ladder với adaptive bitrate:** khi tốc độ khác nhau giữa người xem hoặc thay đổi trong lúc xem.
- **Transcoding bằng chunk task trong queue:** khi upload theo đợt và từng video phải xuất bản trong thời gian đã nêu.
- **CDN trước origin:** khi nhiều người yêu cầu cùng object, như video phổ biến.
- **Signed URL:** khi chỉ token hợp lệ, chưa hết hạn mới cho truy cập; link chia sẻ vẫn dùng được đến khi hết hạn.

## [template-code] Khung thiết kế

Bài này không có code. Áp dụng **quy trình thiết kế** với các câu hỏi sau cho dịch vụ video:

```text
1. Requirements: upload, playback, seeking, start-up time, publish time
   after an upload, access control, what is out of scope (live video,
   comments, recommendations).
2. Estimates: concurrent viewers x delivered bitrate = egress; CDN hit
   rate -> origin bandwidth -> origin servers; storage of all
   renditions and of the source; transcoding work per upload ->
   workers; start-up time.
3. API: upload(video); play(video) returning a signed manifest address;
   segment addresses listed in the manifest.
4. Data model: the source file; renditions as numbered segments in
   object storage; a manifest per video; video metadata and state
   (uploaded, preparing, ready, failed).
5. High-level design: viewer -> CDN -> origin -> object storage;
   uploader -> source storage -> task queue -> transcoders -> object
   storage -> manifest published.
6. Deep dive: the segment and manifest layout, adaptive bitrate, the
   transcoding tasks and the publish step.
7. Failures: a transcoder lost, an origin server lost, a CDN miss
   storm on a new release, an expired or stolen link.
8. Summary: each requirement and how it is met.
```

## [complexity] Chi phí và ước lượng

Bộ giả định: 1 triệu người xem cao điểm, bitrate giao trung bình 2.5 Mbps, CDN phục vụ 95% số byte từ cache (byte hit rate đã đo), origin server gửi 5 Gbps, bận nhất 1.2 lần trung bình, thư viện 100,000 video dài 30 phút, ladder 0.4, 1, 2.5 và 5 Mbps.

**Egress.** 1,000,000 × 2.5 Mbps = 2,500,000 Mbps = 2.5 Tbps tại edge. CDN phục vụ 95% số byte, nên 5% × 2,500 Gbps = 125 Gbps đến origin. Tốc độ byte quyết định bandwidth origin; request rate quyết định tải edge và xử lý mỗi request.

**Origin server.** 1.2 × 125 ÷ n ≤ 5 cho n ≥ 30. Mất một: 1.2 × 125 ÷ (n − 1) ≤ 5 cho n − 1 ≥ 30, cần 31 server.

**Request.** Segment 4 giây, mỗi người xin một segment mỗi 4 giây: 1,000,000 ÷ 4 = 250,000 segment request mỗi giây tại edge.

**Lưu trữ.** Một rendition video 30 phút (1,800 s) là bitrate × 1,800 s. Cả ladder: 0.4 + 1 + 2.5 + 5 = 8.9 Mbps; 8.9 × 1,800 = 16,020 Mb = 2,002.5 MB, khoảng 2.0 GB mỗi video; file 5 Mbps đơn là 5 × 1,800 ÷ 8 = 1,125 MB. Nguồn 10 Mbps thêm 2,250 MB. Cho 100,000 video, ladder khoảng 200 TB, nguồn 225 TB.

**Chọn rendition.** Player chọn mức cao nhất không quá 0.8 lần throughput đo được. 3 Mbps cho giới hạn 2.4 Mbps, nên chọn 1 Mbps (rendition 2.5 Mbps cần 3.125 Mbps).

**Khởi động.** Thiết lập kết nối 0.3 s, manifest 0.1 s, request đầu 0.1 s, segment đầu rendition 1 Mbps (4 s × 1 Mbps = 4 Mb) tại 5 Mbps mất 0.8 s; 0.3 + 0.1 + 0.1 + 0.8 = 1.3 s.

| Phương pháp               | Cách làm                             | Không đáp ứng khi                                                                   |
| ------------------------- | ------------------------------------ | ----------------------------------------------------------------------------------- |
| Một file, một chất lượng  | Mọi người đọc byte range file 1080p  | Dưới 5 Mbps bị khựng, không có cách đổi chất lượng                                  |
| Một file mỗi rendition    | Player đổi bằng xin range khác       | Cần index keyframe; CDN cache range bất kỳ kém hơn file nguyên                      |
| Segment, ladder, manifest | File ngắn mỗi rendition, có manifest | Số object tăng (segment × rendition × video), phải chuẩn bị xong hết trước xuất bản |

## [common-mistakes] Lỗi thường gặp

- **Một file một chất lượng.** Người mạng chậm bị khựng, người mạng nhanh không được tốt hơn. Chuẩn bị ladder, để player chọn.
- **Chọn theo giây cuối.** Một segment tải nhanh làm player tăng mức rồi khựng. Dùng throughput đo kèm biên (ở đây 0.8), giảm khi buffer thấp.
- **Segment không bắt đầu bằng keyframe.** Không chuyển mượt được. Cắt cùng ranh giới ở mọi rendition, mỗi đoạn bắt đầu bằng keyframe.
- **Mọi người đến origin.** Origin phải tải 2.5 Tbps. CDN phục vụ segment, origin chỉ tính phần miss.
- **Một task cả video.** Worker hỏng lặp hàng giờ công việc; đợt upload chờ sau task dài. Chia thành chunk task.
- **Xuất manifest trước khi đủ segment.** Người xem lỗi giữa chừng. Chỉ xuất khi mọi rendition xong và đã kiểm tra.
- **Địa chỉ công khai vĩnh viễn.** Link chia sẻ dùng mãi. Ký địa chỉ có hạn.

## [edge-cases] Trường hợp đặc biệt

- **Tua.** Đọc manifest, tính segment chứa thời điểm rồi lấy nó; không cần phần trước.
- **Ra video mới.** Nhiều người xin cùng segment đầu. CDN gửi một request origin mỗi segment tại mỗi điểm, giữ người còn lại chờ, nên origin thấy miss, không phải từng người xem.
- **Mạng chậm hoặc đứt.** Buffer khoảng 20 giây, 5 segment, che mất mạng ngắn. Dưới 8 giây thì giảm rendition; cạn thì dừng chờ segment tiếp.
- **Transcoding task lỗi.** Về queue, worker khác lặp. Output tên `(video, rendition, chunk)` nên lặp ghi đè, không trùng. Sau 3 lần lỗi đánh dấu video failed và báo người tải.
- **Mất origin server.** Balancer bỏ nó, phần còn lại tải 1.2 × 125 ÷ 30 = 5 Gbps mỗi máy trong ví dụ (31 máy, còn 30).
- **CDN lỗi.** Manifest có thể liệt kê host thứ hai mỗi rendition, player thử sau timeout.
- **Link hết hạn.** Địa chỉ ký dừng hoạt động, player xin service bản mới. CDN kiểm chữ ký tại edge, request sai không đến origin.
- **Nguồn và rendition.** Giữ nguồn để tạo rendition mới sau (codec mới hoặc chất lượng cao hơn).

### Mở rộng (không bắt buộc): video trực tiếp

Live stream tạo segment theo thời gian, cập nhật manifest mỗi vài giây; vẫn dùng segment và ladder nhưng trễ xuất bản là độ dài segment cộng thời gian chuẩn bị. Đây là thiết kế riêng.

## [worked-example] Ví dụ hoàn chỉnh

**Bài toán:** Thiết kế dịch vụ video khóa học. Đo được 200,000 người cao điểm, bitrate giao trung bình 2 Mbps. CDN phục vụ 95% số byte từ cache (byte hit rate đo được), origin gửi phần còn lại, tối đa 4 Gbps mỗi server; balancer cho bận nhất tối đa 1.2 lần trung bình. Video 30 phút; ladder 0.4, 1, 2.5 và 5 Mbps; segment 4 giây; nguồn 10 Mbps; thư viện 20,000 video, thêm 400 mỗi ngày. Upload cao điểm đo được 100 video kết thúc trong 5 phút sau lớp; lấy xấu nhất cả 100 kết thúc cùng lúc, mọi worker rảnh, queue rỗng (đợt cách ít nhất 2 giờ, đã đo). Chuẩn bị: chunk 1 phút, mỗi chunk mã hóa ở cả 4 rendition; mỗi task mất 21 giây (20 giây mã hóa, 1 giây overhead, đã đo), queue giao theo thứ tự cho worker rảnh. Sau task cuối, kiểm tra và xuất manifest của cả 100 video mất tổng 60 giây (đã đo, gồm chờ). Worker hỏng được nhận ra trong 30 giây, task đưa lại vào queue thành một task thêm. Phát bắt đầu trong 2 giây từ bấm play cho người có throughput ít nhất 5 Mbps khi manifest, segment đầu ở CDN: thiết lập tối đa 0.3 s, manifest 0.1 s, request đầu 0.1 s. Video xem được trong 30 phút sau upload ở cao điểm đã nêu. Chỉ người giữ địa chỉ ký hợp lệ xem được; hết hạn sau 2 giờ. Một origin server hỏng, hoặc tối đa 10 transcoding worker không sẵn sàng từ đầu cộng một hỏng trong đợt, không dừng phát hay vượt thời gian xuất bản. Hãy thiết kế.

**Lời giải:**

1. **Yêu cầu.** (F1) Upload video. (F2) Phát thích ứng trên mạng ít nhất 0.5 Mbps (rendition thấp nhất 0.4 Mbps, quy tắc 0.8 cần 0.4 ÷ 0.8 = 0.5 Mbps); dưới đó có thể khựng. (F3) Tua bất kỳ điểm. (N1) Bắt đầu trong 2 giây theo điều kiện đã nêu. (N2) Xem được trong 30 phút sau upload ở cao điểm đã nêu. (N3) Chỉ người giữ địa chỉ ký hợp lệ xem đến khi hết hạn; link chia sẻ dùng được đến đó. (N4) Một origin server hoặc tối đa 10 transcoding worker không sẵn sàng từ đầu cộng một hỏng trong đợt không làm dừng phát hay vi phạm N2. Ngoài phạm vi: live, bình luận, gợi ý, phụ đề.
2. **Ước lượng.** Egress: 200,000 × 2 Mbps = 400,000 Mbps = 400 Gbps; CDN phục vụ 95% byte, nên 5% × 400 = 20 Gbps đến origin. Server: 1.2 × 20 ÷ n ≤ 4 cho n ≥ 6; mất một n − 1 ≥ 6, cần 7 (còn 6, bận nhất 1.2 × 20 ÷ 6 = 4 Gbps). Request segment edge: 200,000 ÷ 4 = 50,000 mỗi giây. Lưu trữ: ladder 8.9 Mbps, 8.9 × 1,800 = 16,020 Mb ≈ 2.0 GB mỗi video; nguồn 10 × 1,800 ÷ 8 = 2,250 MB ≈ 2.25 GB; khoảng 4.25 GB mỗi video, 20,000 × 4.25 = 85 TB, thêm 400 × 4.25 = 1.7 TB mỗi ngày. Chuẩn bị: video 30 phút là 30 chunk × 4 rendition = 120 task × 21 s = 2,520 worker-giây; 100 video là 252,000 worker-giây. 12,000 task bằng nhau, không chia nhỏ; N worker rảnh cần ceil(12,000 ÷ N) lượt mỗi lượt 21 giây; ceil(12,000 ÷ N) × 21 + 60 ≤ 1,800 cho tối đa 82 lượt, nên N ≥ 12,000 ÷ 82 = 146.3, ít nhất 147; chọn 160: 75 lượt × 21 = 1,575 s, cộng thành 1,635 s ≈ 27.3 phút; 10 không sẵn sàng, còn 150 cần 80 lượt × 21 = 1,680 s, tổng 1,740 s = 29 phút; một hỏng trong đợt thêm tối đa 30 + 21 = 51 s, thành 1,791 s, trong 1,800. Khởi động: bắt đầu 1 Mbps, 4 s × 1 Mbps = 4 Mb ÷ 5 Mbps = 0.8 s; 0.3 + 0.1 + 0.1 + 0.8 = 1.3 s, trong 2.
3. **API.** `upload(video)` trả ID; `play(videoId)` trả địa chỉ manifest ký, hợp lệ 2 giờ; manifest liệt kê bitrate và địa chỉ segment theo thứ tự mỗi rendition (cùng token ký từng địa chỉ).
4. **Data model (mô hình dữ liệu).** `videos(id, owner, state, duration)` có trạng thái `uploaded`, `preparing`, `ready` hoặc `failed`; nguồn trong object storage; rendition là object tên `(video, rendition, chunk or segment number)`; một manifest mỗi video; task queue giữ `(video, rendition, chunk)`.
5. **High-level design (thiết kế tổng quan).** Người xem → CDN kiểm chữ ký → miss đến origin → object storage. Người tải → kho nguồn → task queue → transcoder → object storage → bước xuất bản kiểm output và ghi manifest.
6. **Deep dive (đi sâu vào một phần).** _Segment và manifest:_ mọi rendition cắt cùng ranh giới 4 giây, mỗi đoạn bắt đầu bằng keyframe để đổi mức mọi ranh giới. _Adaptive bitrate:_ bắt đầu 1 Mbps; sau mỗi segment chọn mức cao nhất không quá 0.8 × throughput đo được; buffer dưới 8 giây thì giảm, mục tiêu 20 giây. _Chuẩn bị:_ worker lấy chunk task, ghi output tên cố định, acknowledge; chưa ack thì về queue, sau 3 lỗi đánh dấu failed. _Xuất bản:_ đủ 120 task của video được ack thì kiểm mọi segment tồn tại, ghi manifest, đặt trạng thái `ready`. _Ra mắt:_ CDN gửi một request mỗi segment thiếu tại từng điểm, giữ request khác chờ.
7. **Sự cố.** Mất origin: 6 còn lại tối đa 4 Gbps mỗi máy. Worker hỏng: task về queue, giới hạn trên áp dụng tối đa 10 không sẵn sàng cộng một hỏng trong đợt (1,791 s). Link sai hoặc bị lấy: hết hạn trong 2 giờ, CDN từ chối chữ ký sai. Đợt trên 100 video hoặc đợt thứ hai khi queue chưa rỗng: video chờ lâu hơn, lỡ N2, cảnh báo. CDN host hỏng: manifest có host thứ hai, player thử sau timeout.
8. **Tổng kết.** F1 và F3 nhờ upload và segment; F2 nhờ ladder và adaptive bitrate; N1 nhờ 1.3 giây các bước đã đo; N2 nhờ 160 worker: 27.3 phút, 29 với 10 không sẵn sàng, 29.9 nếu thêm một hỏng; N3 nhờ địa chỉ ký có hạn kiểm tại edge; N4 nhờ 7 origin và task quay lại queue.

**Đáp án:** Mỗi video lưu dạng segment 4 giây ở bốn rendition (khoảng 2.0 GB mỗi video) cùng manifest, chuẩn bị bằng chunk task trên 160 worker, xuất bản 100 upload trong khoảng 27 phút. Người xem lấy manifest và segment có chữ ký qua CDN phục vụ 95% của 400 Gbps, còn 20 Gbps cho 7 origin; player chọn rendition mỗi đoạn từ tốc độ đo để bắt đầu trong khoảng 1.3 giây.

## [check-your-understanding] Nắm vững kiến thức

Hãy đóng bài học và tự trả lời từng câu hỏi dưới đây bằng lời của mình, bằng cách nói thành tiếng hoặc viết vài dòng. Thử trả lời trước, rồi so sánh với phần Điểm đối chiếu. Nếu còn thiếu ý, hãy xem lại phần bài học được nhắc đến rồi thử lại. Đây là phần tự luyện: câu trả lời không được chấm điểm hay lưu lại.

1. Vì sao lưu video thành segment ngắn ở nhiều rendition cùng manifest thay một file một chất lượng?
2. Người xem đo 3 Mbps. Với ladder 0.4, 1, 2.5 và 5 Mbps, quy tắc 0.8 chọn rendition nào, vì sao không chọn cao nhất tải được?
3. 1,000,000 người cao điểm nhận trung bình 2.5 Mbps, CDN phục vụ 95% byte, origin gửi 5 Gbps với hệ số bận nhất 1.2. Bao nhiêu origin chịu mất một?
4. Vì sao mỗi segment bắt đầu bằng keyframe, mọi rendition cắt cùng ranh giới?
5. Vì sao chia transcoding thành chunk task, tính worker để xuất 100 upload đúng hạn thế nào khi task không chia nhỏ được?
6. Vì sao chỉ xuất manifest sau khi mọi segment tồn tại, địa chỉ ký bảo vệ gì?

### Điểm đối chiếu

Hãy so sánh sau khi đã thử trả lời. Bạn có thể diễn đạt khác, miễn là giải thích đúng các ý chính.

1. Một file một mức khiến mạng chậm khựng, mạng nhanh không tốt hơn, tua cần range lớn, CDN cache range tùy ý kém. Segment trong ladder cho chọn mỗi đoạn, tua bằng một segment, CDN giữ file nhỏ nguyên (Vấn đề mở đầu; Chi phí và ước lượng — bảng).
2. 0.8 × 3 = 2.4 Mbps nên chọn 1 Mbps; 2.5 Mbps cần 3.125 Mbps. Biên tránh buffer cạn khi throughput đổi (Chi phí và ước lượng; Lỗi thường gặp).
3. 1,000,000 × 2.5 Mbps = 2.5 Tbps; 5% = 125 Gbps origin; 1.2 × 125 ÷ 5 = 30 server chịu tải, nên 31 chịu mất một (Chi phí và ước lượng).
4. Player chỉ giải mã segment nếu frame đầu không cần phần trước; đổi mức ở ranh giới segment. Cắt khác thời điểm sẽ lặp hay bỏ video (Thuật ngữ chính; Lỗi thường gặp).
5. Task cả video phải lặp hàng giờ sau sự cố, đợt upload chờ lâu. Chunk ngắn độc lập: 30 chunk × 4 rendition × 21 s = 2,520 worker-giây mỗi video, 252,000 cho 100 video. Task không chia nhỏ, N worker cần ceil(12,000 ÷ N) lượt 21 s; ceil(12,000 ÷ N) × 21 + 60 ≤ 1,800 cần N ≥ 147; chia 252,000 cho 1,740 cho 145 nhưng bỏ qua lượt cuối chưa đầy (Trường hợp đặc biệt; Ví dụ hoàn chỉnh, bước 2).
6. Manifest liệt kê segment thiếu gây lỗi giữa lúc xem. Địa chỉ ký có hạn, mang chữ ký CDN kiểm tại edge, link chia sẻ hết hạn sẽ dừng, request sai không đến origin (Lỗi thường gặp; Trường hợp đặc biệt).
