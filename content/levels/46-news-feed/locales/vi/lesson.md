# News Feed

## [objectives] Mục tiêu học tập

- Áp dụng đầy đủ quy trình thiết kế cho home feed (bảng tin chính của người dùng): bài từ các tài khoản đang theo dõi, mới nhất trước.
- So sánh fan-out on write (đẩy bài vào bảng tin của từng người theo dõi khi đăng) với fan-out on read (gom bài khi người dùng mở bảng tin), dùng các số liệu cho thấy khi nào mỗi cách không đáp ứng được.
- Chọn follower threshold (ngưỡng số người theo dõi) cụ thể cho thiết kế hybrid, từ ngân sách thời gian ghi và ngân sách công việc khi đọc.
- Tính kích thước feed cache (bộ nhớ đệm bảng tin), và giải thích điều gì xảy ra khi tài khoản vượt ngưỡng, người theo dõi không hoạt động hoặc một cache (bộ nhớ đệm) node bị mất.

### Thuật ngữ chính

- **Home feed (home timeline).** Danh sách người dùng thấy khi mở ứng dụng: bài gần đây từ các tài khoản đang theo dõi, mới nhất trước hoặc theo thứ hạng.
- **Fan-out.** Sao chép hoặc gom một bài đăng cho nhiều người theo dõi. **Fan-out on write (push):** khi tài khoản đăng bài, worker (tiến trình xử lý công việc từ hàng đợi) thêm ID của bài vào bảng tin từng người theo dõi. **Fan-out on read (pull):** khi người dùng mở bảng tin, hệ thống đọc bài mới nhất của từng tài khoản đang theo dõi rồi gộp lại.
- **Follow graph (đồ thị ai theo dõi ai).** Ai theo dõi ai: với mỗi tài khoản, là những người theo dõi nó; với mỗi người dùng, là các tài khoản họ theo dõi.
- **Feed cache.** Kho trong memory giữ ID của vài trăm bài mới nhất trong bảng tin từng người dùng, không giữ nội dung bài.
- **Large account (tài khoản rất nhiều người theo dõi).** Tài khoản có rất nhiều người theo dõi, như ca sĩ nổi tiếng. Trên follower threshold đã chọn, bài của tài khoản không dùng push; người theo dõi dùng pull khi đọc.
- **Hybrid fan-out (kết hợp đẩy và gom bài).** Push cho tài khoản dưới ngưỡng, pull cho tài khoản trên ngưỡng, rồi gộp hai phần khi đọc bảng tin.
- **Cursor (con trỏ đánh dấu vị trí trang trước).** Dấu mốc giúp ứng dụng tải trang tiếp theo mà không đếm lại từ đầu (SD 5). Bảng tin sắp theo thời gian, nên cursor giữ cặp của mục cũ nhất đã hiện, như (created_at, post ID): các mục sắp theo thời gian, nếu trùng thời gian thì theo ID. Bài đến sau khi đã đọc một trang sẽ xuất hiện trên trang đầu mới, không chen vào các trang đã đọc.

## [problem-hook] Vấn đề mở đầu

Một ứng dụng ảnh push mọi bài đăng vào bảng tin từng người theo dõi. Cách này chạy tốt đến khi ca sĩ có 50 triệu người theo dõi đăng ảnh: 50 triệu lượt ghi bảng tin. Fan-out workers xử lý 100,000 lượt ghi mỗi giây cần hơn 8 phút, và mọi bài khác chờ phía sau. Nhóm chuyển sang pull: mỗi lần mở bảng tin đọc bài mới nhất của mọi tài khoản đang theo dõi. Giờ đây, người theo dõi 500 tài khoản tạo 500 lượt đọc mỗi lần mở; với 50,000 lượt mở mỗi giây, kho dữ liệu nhận 25 triệu lượt đọc mỗi giây.

Cả hai cách thuần túy đều không đáp ứng được ở quy mô này. Câu hỏi thiết kế là đặt ranh giới giữa chúng ở đâu, và dựa vào con số nào.

## [intuition] Cách hiểu trực quan

Hãy nghĩ về dịch vụ giao báo. Với câu lạc bộ địa phương có 200 thành viên, bỏ bản tin vào hộp thư từng người ngay khi in xong rất dễ: đó là push. Với báo toàn quốc có 50 triệu độc giả, không thể nhét báo vào mọi hộp thư cùng lúc; thay vào đó, mọi người đến quầy báo gần nhà lấy khi muốn: đó là pull. Chồng báo buổi sáng của một người gồm thư trong hộp cộng một chuyến đến các quầy của vài tờ báo lớn họ đọc. Ranh giới ở 10,000 bản hay một triệu phụ thuộc tốc độ bỏ báo vào hộp thư và số quầy mà một độc giả chấp nhận ghé.

**Liên hệ với các bài trước.** Cache và kích thước của chúng từ SD 3; chia kho dữ liệu lớn trên nhiều node và hot key (khóa được truy cập rất nhiều) từ SD 8; queue (hàng đợi) và background worker (tiến trình xử lý nền) từ SD 7; cursor từ SD 5.

## [when-to-use] Khi nào nên dùng

- **Fan-out on write:** cho tài khoản có số người theo dõi vừa phải, khi lượt đọc nhiều hơn lượt đăng rất nhiều. Đọc bảng tin chỉ còn một lượt cache lookup.
- **Fan-out on read:** cho tài khoản có quá nhiều người theo dõi, khiến push một bài lâu hơn mục tiêu độ mới cho phép hoặc tạo nhiều lượt ghi hơn hệ thống xử lý được.
- **Ngưỡng cụ thể:** khi có cả hai loại tài khoản. Suy ra ngưỡng từ hai ngân sách: một bài được mất bao lâu để đến mọi người theo dõi, và một lần đọc bảng tin được gộp bao nhiêu tài khoản dùng pull.
- **Bỏ qua người theo dõi không hoạt động:** khi nhiều người theo dõi không mở ứng dụng nhiều tuần; dựng bảng tin bằng pull khi họ quay lại.

## [template-code] Khung thiết kế

Bài này không có code. Áp dụng **quy trình thiết kế** với các câu hỏi sau cho news feed:

```text
1. Requirements: who sees which posts, how fresh (seconds after
   posting), how fast a feed loads, paging, ranking in or out.
2. Estimates: feed reads per second, posts per second, fan-out writes
   = posts x followers, cache size = users x IDs kept x bytes.
3. API: post(content); getFeed(cursor) returning post IDs and a next
   cursor.
4. Data model: posts by ID; follow graph both ways; feed cache of post
   IDs per user; recent posts per large account.
5. High-level design: post service -> fan-out queue -> fan-out workers
   -> feed cache; feed service merges the cache with large accounts'
   posts.
6. Deep dive: push, pull or hybrid; the threshold and how it was
   chosen; merging at read time.
7. Failures: fan-out backlog, a lost cache node, an account crossing
   the threshold.
8. Summary: each requirement and how it is met.
```

## [complexity] Chi phí và ước lượng

Các số dưới đây là một bộ giả định để tính: 100 triệu người dùng mỗi ngày, mỗi người mở bảng tin 10 lần mỗi ngày; 10 triệu bài đăng mỗi ngày; trung bình 200 người theo dõi mỗi tài khoản; fan-out workers thêm 100,000 mục bảng tin mỗi giây cho một bài.

**Lượt đọc bảng tin.** 100,000,000 × 10 = 1 tỷ mỗi ngày ÷ 100,000 giây ≈ trung bình 10,000 mỗi giây; giả sử cao điểm gấp 5×, khoảng 50,000 mỗi giây.

**Push cho mọi tài khoản.** 10,000,000 bài × 200 người theo dõi = 2 tỷ lượt ghi bảng tin mỗi ngày, trung bình khoảng 20,000 mỗi giây: hệ thống đáp ứng được. Nhưng một bài của tài khoản có 50 triệu người theo dõi cần 50,000,000 ÷ 100,000 = 500 giây, khoảng 8 phút, trước khi người theo dõi cuối cùng thấy bài.

**Pull cho mọi tài khoản.** Người dùng theo dõi 500 tài khoản cần 500 lượt đọc mỗi lần mở bảng tin. Với 50,000 lượt mở mỗi giây, có thể lên đến 25 triệu lượt đọc mỗi giây.

**Hybrid.** Giả sử bài đăng phải đến bảng tin mọi người theo dõi trong 15 giây, dành 5 giây cho chờ queue và công việc khác. Fan-out của một bài được dùng 10 giây, nên push chỉ đáp ứng tài khoản có tối đa 10 × 100,000 = 1,000,000 người theo dõi: đó là ngưỡng. Nó giới hạn một bài; tự nó chưa chứng minh được độ mới khi có tải, vì tổng công việc fan-out còn phải nằm trong khả năng xử lý của workers để thời gian chờ queue không vượt 5 giây. Một lần đọc bảng tin khi đó là một lượt cache lookup cộng một lượt đọc cho mỗi tài khoản đang theo dõi trên ngưỡng. Nếu người dùng theo dõi tối đa 20 tài khoản như vậy, một lần đọc bảng tin tốn tối đa 21 lượt lookup, thay vì 500.

| Phương án           | Chi phí cho một bài với F người theo dõi | Chi phí một lần đọc bảng tin (theo dõi N tài khoản, L tài khoản lớn) | Không đáp ứng khi                                       |
| ------------------- | ---------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------- |
| Push                | F lượt ghi bảng tin                      | 1 lượt lookup                                                        | F quá lớn: chậm và tốn kém                              |
| Pull                | 1 lượt ghi                               | N lượt lookup                                                        | N lớn và thường xuyên đọc                               |
| Hybrid với ngưỡng T | F lượt ghi nếu F ≤ T, nếu không là 1     | 1 + L lượt lookup                                                    | T được chọn mà không dựa vào ngân sách thời gian và đọc |

**Kích thước feed cache.** Giữ 500 ID bài mới nhất, mỗi ID 8 bytes, cho mỗi người dùng hằng ngày: 500 × 8 = 4,000 bytes, × 100,000,000 = 400 GB, chia theo ID người dùng trên nhiều cache node, mỗi node có một replica (bản sao).

## [common-mistakes] Lỗi thường gặp

- **Push cho mọi tài khoản.** Một tài khoản rất lớn làm mọi bài khác chậm nhiều phút.
- **Pull cho mọi tài khoản.** Mỗi lần mở bảng tin tạo hàng trăm lượt đọc.
- **Ngưỡng không có lý do.** “Một triệu người theo dõi” chỉ là đáp án khi xuất phát từ ngân sách thời gian và ngân sách đọc.
- **Lưu cả bài trong từng bảng tin.** Bảng tin giữ ID; bài được lấy một lần theo batch từ cache bài đăng. Sửa hoặc xóa khi đó có hiệu lực ở mọi nơi cùng lúc.
- **Đổi chế độ của tài khoản tại đúng một con số.** Tài khoản gần ngưỡng có thêm rồi mất người theo dõi sẽ đổi qua đổi lại; chuyển sang pull trên T và chỉ về push khi xuống dưới, chẳng hạn, 0.8 T. Những tài khoản vẫn dùng pull trong khoảng từ 0.8 T đến T cũng tính vào giới hạn đọc, nên phải giới hạn số tài khoản đang theo dõi trên 0.8 T, không chỉ trên T.

## [edge-cases] Trường hợp đặc biệt

- **Tài khoản vượt ngưỡng.** Khi tăng lên, bài mới dùng pull từ đó; bài đã push vẫn ở trong bảng tin, bước gộp loại trùng theo ID. Khi giảm xuống, trước tiên push các bài mà bảng tin vẫn giữ (chẳng hạn 7 ngày gần nhất) vào bảng tin người theo dõi, và tiếp tục pull đến khi xong để không bài nào biến mất. Tính cả tài khoản đang bàn giao vào giới hạn đọc, và dành riêng capacity cho backfill.
- **Người theo dõi không hoạt động.** Push cho người không mở ứng dụng trong 30 ngày gây lãng phí lượt ghi; bỏ qua họ, rồi dựng bảng tin bằng pull khi họ trở lại, đổi lại lần tải đầu chậm hơn.
- **Lượt theo dõi mới.** Bài gần đây của tài khoản vừa theo dõi chưa có trong bảng tin; sao chép vài bài mới nhất vào lúc theo dõi, hoặc gộp chúng khi đọc cho đến khi có bài mới.
- **Bỏ theo dõi và xóa bài.** Lọc khi đọc để bảng tin không hiện chúng ngay cả khi cache chưa dọn xong. Sau lọc có thể còn ít hơn một trang vì cache giữ 500 ứng viên, không phải 500 bài đủ điều kiện; tác vụ nền dựng lại từ kho bài đăng để bổ sung, trước khi xong trang có thể ít bài. Hãy nêu rõ cam kết này, hoặc chỉ cam kết các ứng viên đã cache.

### Mở rộng (không bắt buộc): xếp hạng

Nhiều bảng tin sắp theo thứ hạng thay vì mới nhất trước. Cách thường gặp: gom vài trăm ID bài ứng viên (bằng push, pull hoặc cả hai như trên), chấm điểm bằng mô hình với tín hiệu như ai đăng và người khác phản ứng thế nào, rồi hiện bài có điểm cao nhất. Gom ứng viên vẫn là bài toán fan-out; xếp hạng thêm tính toán cho mỗi lần đọc bảng tin, nên thường chỉ làm cho trang đầu.

## [worked-example] Ví dụ hoàn chỉnh

**Bài toán:** Thiết kế home feed của ứng dụng video ngắn. 50 triệu người dùng mỗi ngày, mỗi người mở bảng tin 8 lần mỗi ngày; cao điểm đo được: 15,000 lượt mở mỗi giây. 5 triệu bài mỗi ngày, cao điểm 300 mỗi giây. Tài khoản có trung bình 300 người theo dõi; 5,000 tài khoản có hơn 100,000 người theo dõi và tài khoản lớn nhất có 40 triệu. Người dùng theo dõi tối đa 1,000 tài khoản, trung bình 4 tài khoản có hơn 100,000 người theo dõi, tối đa 25. Fan-out workers cung cấp tổng cộng 200,000 mục bảng tin mỗi giây và 100,000 mỗi giây cho một bài, đo dưới tải cao điểm; một bài trong queue bắt đầu fan-out trong 7.5 giây bất kể kích thước; đọc danh sách người theo dõi và đưa vào queue mất tổng cộng tối đa 2.5 giây. Bài mới phải xuất hiện trong bảng tin mọi người theo dõi trong 30 giây. Trang bảng tin phải tải trong 200 ms; một lượt cache lookup khoảng 2 ms, chạy song song; gộp tối đa 26 danh sách mất khoảng 10 ms, lấy nội dung theo batch khoảng 15 ms, mạng và công việc khác khoảng 30 ms. Danh sách của 5,000 tài khoản trên 100,000 người theo dõi (mỗi danh sách 4,000 bytes, tổng cộng 20 MB) có thể sao chép lên mọi cache node. Hãy thiết kế bảng tin.

**Lời giải:**

1. **Yêu cầu.** (F1) Hiện bài từ tài khoản đang theo dõi, mới nhất trước, có phân trang. (F2) Người dùng đăng bài. (N1) Bài xuất hiện trong bảng tin mọi người theo dõi trong 30 giây. (N2) Trang bảng tin tải trong 200 ms. (N3) Hệ thống chịu được việc mất một cache node. Ngoài phạm vi: xếp hạng, bình luận.
2. **Ước lượng.** Cao điểm 15,000 lượt mở bảng tin mỗi giây. Push mọi bài: 5,000,000 × 300 = 1.5 tỷ lượt ghi mỗi ngày, trung bình khoảng 15,000 mỗi giây; tại cao điểm 300 bài mỗi giây, khoảng 90,000 mỗi giây, dưới 200,000. Một bài của tài khoản có 40 triệu người theo dõi, ở tốc độ 100,000 mỗi giây, mất 400 giây, vượt xa 30. Sau 7.5 giây chờ queue và 2.5 giây công việc khác, một bài được dùng 20 giây, nên push chỉ đáp ứng đến 20 × 100,000 = 2,000,000 người theo dõi. Cả thời gian bắt đầu trong 7.5 giây lẫn tốc độ 100,000 mỗi giây đều là số đo, không suy ra từ trung bình; tải trung bình, khoảng 90,000 mục mỗi giây ở cao điểm, chỉ để kiểm tra sơ bộ so với 200,000. Cache: 500 ID × 8 bytes × 50 triệu người dùng = 200 GB.
3. **API.** `post(content)`; `getFeed(cursor)` trả tối đa 20 ID bài kèm nội dung và cursor tiếp theo.
4. **Data model (mô hình dữ liệu).** `posts(post_id, author_id, created_at, content)`; `follows(follower, followee)` có index (chỉ mục) theo cả hai chiều; feed cache: 500 ID bài mới nhất mỗi người dùng; cache large account: 500 ID bài mới nhất của mỗi tài khoản trên ngưỡng.
5. **High-level design (thiết kế tổng quan).** Post service → kho bài đăng và fan-out queue → fan-out workers, đọc danh sách người theo dõi và thêm ID bài vào bảng tin đã cache của từng người. Feed service → bảng tin đã cache của người dùng cộng bài gần đây đã cache của mỗi large account đang theo dõi → gộp theo thời gian → lấy nội dung bài theo một batch.
6. **Deep dive (đi sâu vào một phần).** _Ngưỡng:_ chọn T = 1,000,000 người theo dõi, dưới giới hạn 2,000,000 suy ra từ N1: bài của tài khoản tại T mất tối đa 10 giây, cộng chờ queue và công việc khác thì xong trong 20. Tài khoản trên T dùng pull, nên bài hiện ngay khi được lưu, cũng đáp ứng N1. _Chi phí đọc:_ người dùng theo dõi tối đa 25 tài khoản trên 100,000 người theo dõi, nên tối đa 25 tài khoản dùng pull, kể cả những tài khoản trong khoảng từ 0.8 T đến T và đang bàn giao; một lần đọc bảng tin có tối đa 26 lượt lookup song song, khoảng 2 ms mỗi lượt, cộng khoảng 10 ms gộp, 15 ms lấy nội dung theo batch và khoảng 30 ms công việc khác, tổng khoảng 57 ms, thấp hơn nhiều so với 200 ms. Vì danh sách large account được sao chép lên mọi cache node, không node nào phải trả lời mọi lượt lookup cho một nhóm tài khoản nổi tiếng. _Gộp:_ service lấy 20 ID mới nhất từ bảng tin đã cache và danh sách large account, bỏ trùng và bài của tài khoản đã bỏ theo dõi, rồi trả cursor giữ cặp (created_at, post ID) cũ nhất đã hiện, sắp theo thời gian rồi ID. Nếu lọc còn ít hơn 20, tác vụ nền dựng lại để bổ sung bảng tin. _Đổi chế độ:_ tài khoản chuyển sang pull khi vượt 1,000,000 và về push khi dưới 800,000, sau khi bài của 7 ngày gần nhất đã được push; người đọc tiếp tục pull đến khi xong.
7. **Sự cố.** Nếu fan-out workers xử lý không kịp, bài chờ trong queue và bảng tin cũ hơn, nhưng vẫn đọc được; cảnh báo khi bài đã chờ 5 giây trong queue. Nếu mất một cache node, replica tiếp quản (N3); nếu mất cả hai bản sao, bảng tin bị ảnh hưởng được dựng lại bằng pull từ kho bài đăng khi người dùng mở lần tiếp theo, chậm hơn nhưng đúng.
8. **Tổng kết.** F1 và F2 nhờ post service và feed service; N1 nhờ chỉ push dưới T = 1,000,000, tối đa 10 giây mỗi bài với thời gian chờ queue có giới hạn; N2 nhờ tối đa 26 lượt lookup song song, gộp và lấy theo một batch, khoảng 57 ms; N3 nhờ cache replica và dựng lại bằng pull.

**Đáp án:** Hybrid fan-out với ngưỡng 1,000,000 người theo dõi, suy ra từ mục tiêu độ mới 30 giây trừ thời gian chờ queue và công việc khác, cùng tốc độ 100,000 lượt ghi mỗi giây cho một bài, cho phép tối đa 2,000,000. Dưới ngưỡng, ID bài được push vào bảng tin đã cache của từng người dùng; trên ngưỡng, người theo dõi pull bài gần đây của tài khoản khi đọc. Một lần đọc gộp bảng tin đã cache với tối đa 25 large account, khoảng 26 lượt lookup song song, khoảng 57 ms tính cả gộp và lấy nội dung, đáp ứng 200 ms.

## [check-your-understanding] Nắm vững kiến thức

Hãy đóng bài học và tự trả lời từng câu hỏi dưới đây bằng lời của mình, bằng cách nói thành tiếng hoặc viết vài dòng. Thử trả lời trước, rồi so sánh với phần Điểm đối chiếu. Nếu còn thiếu ý, hãy xem lại phần bài học được nhắc đến rồi thử lại. Đây là phần tự luyện: câu trả lời không được chấm điểm hay lưu lại.

1. Push bài từ tài khoản 50 triệu người theo dõi ở 100,000 lượt ghi mỗi giây mất bao lâu, và các bài khác ra sao? Vì sao pull cho mọi người cũng gây vấn đề?
2. Bài phải đến người theo dõi trong 15 giây, dành 5 giây cho queue và công việc khác. Suy ra ngưỡng 1,000,000 người theo dõi thế nào?
3. Thiết kế hybrid xử lý tài khoản dưới và trên ngưỡng ra sao, đọc bảng tin tốn gì?
4. Vì sao feed cache giữ ID bài, và kích thước bao nhiêu cho 100 triệu người dùng mỗi ngày, mỗi người 500 ID, mỗi ID 8 bytes?
5. Vì sao chỉ chuyển tài khoản về push khi dưới 0.8 T, và vẫn cần giới hạn gì?
6. Vì sao dùng cursor (created_at, post ID) thay offset, và điều gì làm trang thiếu bài?

### Điểm đối chiếu

Hãy so sánh sau khi đã thử trả lời. Bạn có thể diễn đạt khác, miễn là giải thích đúng các ý chính.

1. 50,000,000 ÷ 100,000 = 500 giây, khoảng 8 phút, mọi bài khác chờ phía sau. Pull cho mọi người khiến người theo dõi 500 tài khoản đọc 500 lần mỗi lượt mở; với 50,000 lượt mở mỗi giây là tối đa 25 triệu lượt đọc mỗi giây (Vấn đề mở đầu; Chi phí và ước lượng).
2. 15 − 5 = 10 giây cho fan-out một bài, 10 × 100,000 = 1,000,000 người theo dõi là mức push tối đa trong thời gian đó. Giới hạn này cho một bài; tổng công việc fan-out cũng phải nằm trong khả năng workers (Chi phí và ước lượng).
3. Tài khoản ở hoặc dưới ngưỡng được push vào bảng tin người theo dõi (F lượt ghi, rồi một lookup mỗi lần đọc). Trên ngưỡng dùng pull khi đọc: một lượt ghi mỗi bài, đọc bảng tin tốn 1 + L lookup, L là số large account đang theo dõi (Chi phí và ước lượng — bảng).
4. Bảng tin giữ ID, nội dung được lấy một lần theo batch, nên sửa và xóa có hiệu lực mọi nơi cùng lúc. 500 × 8 = 4,000 bytes mỗi người, × 100,000,000 = 400 GB, chia theo ID người dùng trên các cache node kèm replica (Lỗi thường gặp; Chi phí và ước lượng).
5. Tài khoản gần ngưỡng tăng giảm người theo dõi sẽ đổi qua đổi lại nếu chỉ dùng một số. Tài khoản vẫn pull giữa 0.8 T và T tính vào giới hạn đọc, nên phải giới hạn số tài khoản đang theo dõi trên 0.8 T, không chỉ trên T (Lỗi thường gặp).
6. Bài mới liên tục đến nên offset lệch, gây lặp hoặc bỏ sót; cursor chỉ mục cũ nhất đã hiện. Lọc bài từ tài khoản đã bỏ theo dõi và bài đã xóa có thể làm thiếu một trang vì cache giữ 500 ứng viên, không phải 500 bài đủ điều kiện, cho đến khi tác vụ nền dựng lại bổ sung (Thuật ngữ chính; Trường hợp đặc biệt).
