# Search Autocomplete

## [objectives] Mục tiêu học tập

- Áp dụng đầy đủ quy trình thiết kế ô tìm kiếm gợi ý phần hoàn thành khi người dùng gõ.
- Trả lời prefix (tiền tố (phần đầu của từ đang gõ)) nhanh bằng trie (cây tiền tố) giữ ứng viên tốt nhất mỗi node; giải thích vì sao quét database hoặc mọi kết quả khớp lúc request đến không đáp ứng được.
- Giữ gợi ý mới mà không sửa index đang dùng: đếm query log (nhật ký tìm kiếm) theo cửa sổ, dựng index snapshot (bản chụp chỉ mục) mới, kiểm tra và chuyển sang nó.
- Tính quy mô từ request rate, cache hit rate, lookup mỗi server và memory; giới hạn thời gian query mới phổ biến xuất hiện.

### Thuật ngữ chính

- **Prefix.** Ký tự đã gõ, chuẩn hóa (chữ thường, bỏ khoảng trắng đầu cuối, một dấu cách giữa từ), cắt ở độ dài đã nêu.
- **Trie.** Cây mà đi xuống mỗi bước thêm một ký tự; mỗi prefix là một node, query của nó ở bên dưới (cây, Level 8).
- **Candidate list (danh sách gợi ý ứng viên).** Vài phần hoàn thành tốt nhất (ở đây 8) giữ mỗi node, xếp theo điểm. Lookup đi một node mỗi ký tự rồi đọc danh sách, không quét query bên dưới.
- **Query log.** Một dòng mỗi lượt tìm, search service ghi. Đầu vào xếp hạng.
- **Counting window (khung thời gian đếm).** Khoảng cố định (ở đây 10 phút), log trong đó được đếm thành tổng theo query.
- **Index snapshot.** Bản trie đầy đủ, chỉ đọc, kèm candidate list dựng từ số đếm. Server trả từ một snapshot rồi chuyển sang bản mới trong một bước.
- **Edge cache.** Cache (bộ nhớ đệm) gần người dùng, key là prefix, giữ câu trả lời thời gian ngắn (time to live, SD 3).
- **Debounce (chờ người dùng ngừng gõ).** Ứng dụng chờ một khoảng ngắn (ở đây 120 ms) sau phím cuối rồi gửi request.
- **Blocklist (danh sách chặn).** Query không được gợi ý. Áp dụng lúc dựng câu trả lời nên có hiệu lực ngay trên snapshot hiện có.

## [problem-hook] Vấn đề mở đầu

Cửa hàng thêm ô tìm kiếm có gợi ý. Bản đầu chạy `SELECT query FROM searches WHERE query LIKE 'ha%' ORDER BY count DESC LIMIT 5` trên mỗi phím gõ. 2,000 người gõ cùng lúc khiến database quét hàng triệu dòng cho prefix "h" liên tục; gợi ý đến khi người dùng đã gõ xong. Nhóm cache từng người, nhưng mỗi người chỉ gõ vài prefix nên ít giúp ích. Sản phẩm mới lan truyền mạnh mất một ngày mới xuất hiện, một gợi ý xúc phạm không gỡ được nếu chưa rebuild.

Đó là bốn vấn đề: trả nhanh cho mọi prefix, tải tăng theo phím gõ, độ mới, kiểm soát nội dung gợi ý. Câu hỏi thiết kế là tính trước gì, giữ ở đâu, thay thế thường xuyên thế nào.

## [intuition] Cách hiểu trực quan

Thủ thư giữ hộp thẻ phân loại. Sau thẻ "ha" là danh sách ngắn năm tựa mượn nhiều nhất bắt đầu bằng "ha"; sau "har" là danh sách khác. Khách nói chữ đầu, thủ thư đọc một thẻ, không duyệt kệ. Mỗi tối người phụ đếm lượt mượn ngày đó và viết thẻ mới trong hộp riêng. Hộp mới xong và kiểm tra ổn, thủ thư đổi hộp. Tựa không được giới thiệu bị gạch lúc đọc danh sách, biến mất ngay mà không viết lại thẻ.

**Liên hệ bài trước.** Cây từ Level 8; load balancing, chia tải server từ SD 2; cache, time to live, CDN từ SD 3; replication và bản sao từ SD 6; queue, batch, retry từ SD 7; partition từ SD 8; quá tải, fail open từ SD 11; search index từ SD 14.

## [when-to-use] Khi nào nên dùng

- **Trie có candidate list mỗi node:** khi câu trả lời chỉ phụ thuộc prefix, phải về trong vài mili giây, như gợi ý, tìm liên hệ, hoàn thành lệnh.
- **Edge cache theo prefix:** khi nhiều người gõ cùng prefix ngắn, phổ biến với gợi ý do query phổ biến chiếm phần lớn.
- **Đếm cửa sổ và dựng snapshot:** khi thứ hạng được phép cũ vài phút, index đang dùng không được cập nhật dở dang.
- **Kiểm tra trước chuyển:** khi build sai sẽ đến mọi server cùng lúc.
- **Lọc khi dựng câu trả lời:** khi có thứ cần biến mất nhanh hơn rebuild.

## [template-code] Khung thiết kế

Bài này không có code. Áp dụng **quy trình thiết kế** với các câu hỏi sau cho dịch vụ gợi ý:

```text
1. Requirements: what is suggested, how many, from which prefix length,
   latency target, freshness target, filtering, what is out of scope
   (such as personal suggestions).
2. Estimates: requests per second, edge cache hit rate, requests that
   reach servers, servers, index size and memory (two copies during a
   switch), log lines per window, storage of logs.
3. API: suggest(prefix) returning up to 5 completions; the search service
   writes one log line per search.
4. Data model: query -> score; the trie with a candidate list per node;
   snapshots with a version; a blocklist.
5. High-level design: phone -> edge cache -> suggestion servers (the
   whole snapshot in memory); query log -> counting job -> index builder
   -> snapshot store -> servers.
6. Deep dive: the lookup, the window pipeline and the switch, the
   blocklist, answers that arrive out of order.
7. Failures: a server lost, the edge cache lost, a failed or bad build,
   the log pipeline late.
8. Summary: each requirement and how it is met.
```

## [complexity] Chi phí và ước lượng

Bộ giả định: 100 triệu người dùng mỗi ngày, mỗi người 5 lượt tìm, 5 request gợi ý mỗi lượt sau debounce; cao điểm gấp 3 trung bình; edge cache trả 80%; server trả 5,000 lookup mỗi giây từ memory; load balancer cho máy bận nhất tối đa 1.2 lần trung bình; giữ 10 triệu query khoảng 30 ký tự.

**Request.** 100,000,000 × 5 × 5 = 2.5 tỷ mỗi ngày; 2,500,000,000 ÷ 100,000 giây = trung bình 25,000 mỗi giây, 3 × 25,000 = 75,000 cao điểm. Edge trả 80%, nên 20% × 75,000 = 15,000 mỗi giây đến server.

**Server.** Mỗi server chịu 5,000; máy bận nhất nhận 1.2 lần trung bình, nên 1.2 × 15,000 ÷ n ≤ 5,000 cho n ≥ 3.6: 4 server. Mất một còn 3, bận nhất nhận 1.2 × 15,000 ÷ 3 = 6,000, vượt 5,000, nên cần 5 (còn 4, máy bận nhất nhận 4,500).

**Memory.** 10 triệu query chung prefix; giả sử trie có 60 triệu node mỗi node 40 bytes (8 tham chiếu ứng viên và liên kết con). 60,000,000 × 40 bytes = 2.4 GB. Khi chuyển, server giữ snapshot cũ và mới: 4.8 GB.

**Log.** 100,000,000 × 5 = 500 triệu lượt tìm mỗi ngày; 100 bytes một dòng là 50 GB mỗi ngày.

**Gõ.** Gõ "weather" trong khoảng một giây gửi 7 request nếu không chờ, khoảng 2 với debounce 120 ms.

| Phương pháp                      | Cách làm                                 | Không đáp ứng khi                                                |
| -------------------------------- | ---------------------------------------- | ---------------------------------------------------------------- |
| Database `LIKE 'prefix%'`        | Quét hoặc range read mỗi phím            | Prefix ngắn chạm hàng triệu dòng, tải request dồn xuống database |
| Danh sách đã sắp rồi quét khoảng | Binary search rồi xếp mọi query bên dưới | Prefix như "a" khớp một triệu query cần xếp trong vài mili giây  |
| Trie có candidate list           | Đi một node mỗi ký tự, đọc 8 mục         | Thiếu memory hoặc thứ hạng phải đổi nhanh hơn rebuild            |

## [common-mistakes] Lỗi thường gặp

- **Query database chính trên mỗi phím.** Request gấp nhiều lần lượt tìm, prefix ngắn chạm nhiều dòng nhất. Trả từ index tính trước trong memory.
- **Xếp hạng lúc request đến.** Gom và sắp mọi thứ dưới "a" chậm. Xếp khi dựng snapshot, giữ ứng viên tốt nhất từng node.
- **Cập nhật index đang dùng trên mỗi lượt tìm.** Mỗi lượt đổi tối đa 20 node cùng danh sách trên mọi server. Đếm cửa sổ và thay snapshot.
- **Chuyển sang snapshot chưa kiểm tra.** Build lỗi đến mọi server cùng lúc. So với bản hiện tại trước (chẳng hạn ít nhất 90% số node), giữ bản cũ nếu không đạt.
- **Chỉ tính memory một bản.** Khi chuyển giữ hai bản, phải tính cả hai.
- **Cache theo người dùng.** Mỗi người gõ ít prefix khác nhau nên hit rate thấp. Key cache bằng prefix.
- **Hiện câu trả lời muộn.** Phản hồi có thể đảo thứ tự. Chỉ hiện khi prefix khớp văn bản hiện trong ô.
- **Để ô phụ thuộc gợi ý.** Gợi ý lỗi vẫn phải gõ và tìm được.

## [edge-cases] Trường hợp đặc biệt

- **Prefix rất ngắn.** "a" được hỏi nhiều hơn mọi prefix khác. Edge cache trả, candidate list tại một node phục vụ mọi người nên gần như không tốn gì.
- **Prefix chưa biết.** Không có node thì trả danh sách rỗng; ô không hiện gì nhưng tìm kiếm vẫn chạy.
- **Mất server.** Balancer ngừng gửi đến đó. Với 5 server, còn 4 nhận tối đa 4,500 mỗi máy, trong 5,000. Thay bằng server nạp snapshot mới nhất.
- **Mất edge cache.** Toàn bộ 75,000 request mỗi giây đến 5 server chịu 25,000. Server từ chối phần dư, app timeout sau 150 ms, không hiện gợi ý; vẫn tìm được. Đây là fail open (SD 11).
- **Build thất bại.** Snapshot cũ tiếp tục phục vụ, trễ mục tiêu độ mới và cảnh báo. Không chuyển dở dang.
- **Build sai.** Kiểm tra không đạt thì không chuyển; nếu phát hiện muộn thì server chuyển về snapshot trước đã giữ.
- **Gợi ý có hại.** Blocklist gửi mọi server, áp dụng khi dựng câu trả lời. Mỗi node giữ 8 ứng viên, trả 5 đầu qua lọc; nếu hơn 3 trong 8 bị chặn thì trả ít hơn 5, ứng dụng chấp nhận. Câu trả lời đã cache mất khi hết hạn.
- **Hai người cùng prefix.** Câu trả lời giống nhau nên một mục cache phục vụ cả hai. Cá nhân hóa là thiết kế khác.
- **Gõ nhanh.** Debounce và hủy request trước giảm số request; app bỏ phản hồi có prefix không còn khớp ô.
- **Query thịnh hành.** Chỉ vào candidate list nếu điểm thuộc 8 tốt nhất của prefix, sau cửa sổ nơi nó phổ biến được đếm và snapshot tiếp dựng xong; độ trễ bị giới hạn bởi cửa sổ, log delay, build, kiểm tra, sao chép, chuyển và thời gian sống cache entry.

### Mở rộng (không bắt buộc): gợi ý cá nhân

Gợi ý dựa vào lịch sử một người không lấy từ edge cache dùng chung. Cách thường gặp gộp danh sách cá nhân ngắn giữ gần người dùng với danh sách chung. Service riêng này có dữ liệu và quy tắc riêng tư riêng.

## [worked-example] Ví dụ hoàn chỉnh

**Bài toán:** Thiết kế gợi ý tìm kiếm website công thức nấu ăn. 20 triệu người dùng mỗi ngày, 6 lượt tìm mỗi người; đo được 5 request gợi ý mỗi lượt sau khi app chờ ngừng gõ 120 ms; cao điểm đo được 20,000 request mỗi giây. Edge cache key theo prefix trả 75% (đã đo), giữ mục 5 phút. Phần còn lại đến server giữ cả index trong memory, trả tối đa 2,500 lookup mỗi giây (đã đo); balancer chọn ngẫu nhiên, máy bận nhất tối đa 1.2 lần trung bình. Điểm query là số lượt tìm trong 24 giờ gần nhất; index giữ 8 triệu query điểm ít nhất 3 (đã đo); 60 triệu trie node mỗi node 40 bytes, 8 ứng viên tốt nhất mỗi node. Server có 8 GB cho index. Log line khoảng 100 bytes. Gợi ý đến máy trong 100 ms từ khi request rời máy khi tải trong giới hạn, không sự cố: round trip máy–edge tối đa 60 ms, lookup edge 2 ms; miss thêm round trip edge–server 15 ms, balancer 2 ms, chờ server tối đa 8 ms, lookup 1 ms. Query đạt nhóm 5 điểm tốt nhất của prefix phải xuất hiện trong 30 phút khi pipeline khỏe: log đến job đếm trong 1 phút từ khi cửa sổ đóng; đếm theo cửa sổ 10 phút, giữ số đếm mỗi cửa sổ trong 24 giờ, bỏ cửa sổ cũ. Cao điểm cửa sổ có 2.4 triệu log line, worker đọc 200,000 dòng mỗi giây, 2 worker chạy cùng; rebuild từ số đếm mất 3 phút (đã đo), kiểm tra 30 giây, sao chép đồng thời đến mọi server ở 100 MB mỗi giây mỗi máy, chuyển đến mọi máy trong 10 giây. Gợi ý có hại biến mất trong 10 phút từ khi chặn: blocklist đến mọi server trong 1 phút, áp dụng khi dựng câu trả lời. Hãy thiết kế.

**Lời giải:**

1. **Yêu cầu.** (F1) Gợi ý tối đa 5 phần hoàn thành prefix khi gõ. (F2) Xếp theo lượt tìm 24 giờ gần nhất. (F3) Không gợi ý query chặn khi blocklist đến server và cache cũ hết hạn. (N1) Đến máy trong 100 ms từ khi request rời máy trong điều kiện khỏe đã nêu. (N2) Query đạt nhóm 5 tốt nhất xuất hiện trong gợi ý prefix đó trong 30 phút khi pipeline khỏe; nếu không thì cảnh báo. (N3) Gợi ý chặn mất trong 10 phút. (N4) Gợi ý lỗi vẫn gõ và tìm được. Query đủ điều kiện khi điểm ít nhất 3, trong nhóm 8 tốt nhất của prefix. Ngoài phạm vi: cá nhân hóa, sửa chính tả, nhiều hơn một ngôn ngữ.
2. **Ước lượng.** Request: 20,000,000 × 6 × 5 = 600 triệu mỗi ngày, trung bình 6,000 mỗi giây, cao điểm 20,000 (đã đo). Đến server: 25% × 20,000 = 5,000 mỗi giây. Server: 5,000 ÷ 2,500 = ít nhất 2; bận nhất 1.2 lần trung bình nên 1.2 × 5,000 ÷ n ≤ 2,500 cho n ≥ 2.4, tức 3; mất một: 1.2 × 5,000 ÷ (n − 1) ≤ 2,500 cho n − 1 ≥ 2.4, cần 4 (còn 3, bận nhất 1.2 × 5,000 ÷ 3 = 2,000). Memory: 60,000,000 × 40 bytes = 2.4 GB; hai snapshot 4.8 GB trong 8 GB. Log: 120,000,000 lượt tìm × 100 bytes = 12 GB mỗi ngày, 360 GB cho 30 ngày. Latency: hit 60 + 2 = 62 ms; miss 60 + 2 + 15 + 2 + 8 + 1 = 88 ms, cả hai trong 100. Độ mới xấu nhất khi khỏe: query vào nhóm 5 ngay sau cửa sổ đóng, chờ 10 phút; log đến trong 1 phút; đếm 2.4 triệu dòng ở 2 × 200,000 = 400,000 mỗi giây mất 6 giây; rebuild 3 phút; kiểm tra 30 giây; copy 2.4 GB ÷ 100 MB mỗi giây = 24 giây; chuyển 10 giây; phản hồi cũ cuối ở edge thêm 5 phút: 10 + 1 + 0.1 + 3 + 0.5 + 0.4 + 0.17 + 5 ≈ 20.2 phút, trong 30. Blocklist: 1 phút đến server cộng tối đa 5 phút hết hạn edge = 6 phút, trong 10.
3. **API.** `suggest(prefix)` trả tối đa 5 gợi ý và prefix đang trả lời. Search service ghi `(time, normalised query)` vào log mỗi lượt tìm.
4. **Data model (mô hình dữ liệu).** Trie mỗi node giữ tối đa 8 ứng viên (tham chiếu query và điểm) cùng các node con; bảng `query → score`; snapshot có version trong snapshot store; blocklist là tập query; số đếm cửa sổ `(window, query) → count`.
5. **High-level design (thiết kế tổng quan).** Điện thoại → edge cache theo prefix chuẩn hóa → miss đến load balancer → một trong 4 server giữ snapshot trong memory. Nền: query log → job đếm từng cửa sổ → index builder → snapshot store → server.
6. **Deep dive (đi sâu vào một phần).** _Lookup:_ chuẩn hóa prefix, đi một node mỗi ký tự, đọc 8 ứng viên, bỏ mục chặn, trả 5 đầu. _Pipeline:_ mỗi 10 phút job lưu số đếm cửa sổ, bỏ cửa sổ cũ hơn 24 giờ, điểm là tổng 144 cửa sổ cuối; builder viết snapshot mới; kiểm tra ít nhất 90% node hiện tại, mọi candidate list đã sắp; copy đến mọi server, nạp cạnh bản đang dùng rồi chuyển một bước; giữ bản trước để quay lại. _Blocklist:_ push đến mọi server, lọc khi dựng phản hồi. _App:_ debounce 120 ms, hủy request trước, chỉ hiện nếu prefix khớp ô, bỏ chờ sau 150 ms.
7. **Sự cố.** Mất server: 3 máy còn lại tối đa 2,000 mỗi máy, trong 2,500. Mất edge: 20,000 request mỗi giây đến 4 máy chịu 10,000, từ chối dư, máy không gợi ý nhưng vẫn tìm được (N4). Build thất bại: giữ bản cũ, lỡ N2, cảnh báo. Build sai: kiểm tra chặn chuyển. Log muộn hoặc build chậm: gợi ý cũ hơn giới hạn 20.2 phút nhưng vẫn đúng, lỡ N2 và cảnh báo.
8. **Tổng kết.** F1 và F2 nhờ trie có candidate list; F3 và N3 nhờ lọc và cache hết hạn trong 5 phút; N1 nhờ 88 ms các bước đã đo; N2 nhờ cửa sổ 10 phút và khoảng 20.2 phút xấu nhất khi khỏe; N4 nhờ fail open, giới hạn 150 ms.

**Đáp án:** Trie với 8 ứng viên tốt nhất mỗi node giữ trong memory trên 4 server sau edge cache theo prefix, trả 20,000 request mỗi giây nhưng chỉ 5,000 đến server, phản hồi lâu nhất 88 ms. Pipeline đếm log theo cửa sổ 10 phút, dựng, kiểm tra và chuyển snapshot; query đạt nhóm 5 tốt nhất của prefix xuất hiện trong khoảng 20.2 phút xấu nhất khi pipeline khỏe. Blocklist lọc khi dựng phản hồi gỡ gợi ý có hại trong 6 phút.

## [check-your-understanding] Nắm vững kiến thức

Hãy đóng bài học và tự trả lời từng câu hỏi dưới đây bằng lời của mình, bằng cách nói thành tiếng hoặc viết vài dòng. Thử trả lời trước, rồi so sánh với phần Điểm đối chiếu. Nếu còn thiếu ý, hãy xem lại phần bài học được nhắc đến rồi thử lại. Đây là phần tự luyện: câu trả lời không được chấm điểm hay lưu lại.

1. Vì sao query database với `LIKE` mỗi phím gõ là thiết kế kém, trie có candidate list mỗi node thay thế thế nào?
2. Vì sao giữ ứng viên tốt nhất mỗi node thay vì xếp query bên dưới khi request đến?
3. Cao điểm 75,000 request mỗi giây, edge cache trả 80%, server chịu 5,000 lookup mỗi giây, bận nhất 1.2 lần trung bình. Cần bao nhiêu server để chịu mất một, vì sao 4 chưa đủ?
4. Vì sao đếm log theo cửa sổ, dựng snapshot thay sửa index đang dùng mỗi lượt tìm, và điều gì quyết định thời gian query mới phổ biến xuất hiện?
5. Vì sao cần memory cho hai snapshot, kiểm tra gì trước khi chuyển?
6. Vì sao bỏ phản hồi prefix không khớp ô nữa, và người dùng thấy gì nếu gợi ý lỗi?

### Điểm đối chiếu

Hãy so sánh sau khi đã thử trả lời. Bạn có thể diễn đạt khác, miễn là giải thích đúng các ý chính.

1. Request gấp nhiều lần lượt tìm; prefix ngắn như "h" chạm hàng triệu dòng, database quá tải, phản hồi muộn. Trie đi một node mỗi ký tự rồi đọc danh sách đã lưu, chi phí phụ thuộc độ dài prefix, không phụ thuộc số query khớp (Vấn đề mở đầu; Chi phí và ước lượng — bảng).
2. Xếp mọi thứ dưới "a" lúc request đến cần đọc, sắp đến hàng triệu query trong vài mili giây. Dựng danh sách một lần mỗi snapshot đưa việc đó ra khỏi request (Lỗi thường gặp; Chi phí và ước lượng).
3. 20% × 75,000 = 15,000 đến server. Với 4 mất một còn 3, bận nhất 1.2 × 15,000 ÷ 3 = 6,000, vượt 5,000. Với 5 còn 4, bận nhất 1.2 × 15,000 ÷ 4 = 4,500 (Chi phí và ước lượng; Trường hợp đặc biệt).
4. Mỗi lượt tìm đổi tối đa 20 node và danh sách trên mọi server, cần khóa index đang dùng. Cửa sổ gom nhiều lượt tìm thành một build và một lần chuyển. Độ trễ gồm cửa sổ, log delay, đếm, rebuild, kiểm tra, copy, chuyển và thời gian sống edge entry: ví dụ 10 + 1 + 0.1 + 3 + 0.5 + 0.4 + 0.17 + 5 ≈ 20.2 phút (Lỗi thường gặp; Ví dụ hoàn chỉnh, bước 2).
5. Server trả từ bản cũ khi nạp mới, cả hai trong memory: 2 × 2.4 GB = 4.8 GB trong ví dụ. Trước chuyển so snapshot với bản hiện tại (ít nhất 90% số node, danh sách đã sắp), không đạt thì giữ bản cũ (Chi phí và ước lượng; Trường hợp đặc biệt; Ví dụ hoàn chỉnh, bước 6).
6. Phản hồi có thể đảo thứ tự, câu trả lời cũ cho "ha" thay cho "har". App chỉ hiện khi prefix khớp ô hiện tại. Gợi ý lỗi hoặc chậm, sau 150 ms không hiện gì, vẫn gõ và tìm được (Lỗi thường gặp; Trường hợp đặc biệt).
