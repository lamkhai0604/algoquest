# Phỏng vấn thử thiết kế hệ thống

## [objectives] Mục tiêu học tập

- Làm mock interview (buổi phỏng vấn thử có tính giờ) với unseen prompt (đề chưa từng làm), theo quy trình đầy đủ, có đồng hồ và không có sẵn tiêu đề để dựa vào.
- Điều chỉnh độ sâu câu trả lời theo track (lộ trình (junior hoặc mid-level)): thiết kế junior giới hạn trong một service (dịch vụ), thiết kế mid-level có nhiều service, sự đánh đổi về tính nhất quán, sự cố và chi phí.
- Tự kiểm tra câu trả lời theo rubric (thang chấm điểm) trước khi đọc feedback: năm hạng mục, chuẩn đạt và mức trần khi vi phạm hard requirement (yêu cầu bắt buộc phải đạt).
- Dùng feedback và thiết kế tham khảo để chọn unseen prompt tiếp theo, biết khi nào mình sẵn sàng cho một track.

### Thuật ngữ chính

- **Mock.** Buổi phỏng vấn thử có tính giờ với đề chưa từng thấy, chấm theo rubric thiết kế. Kiểm tra quy trình, không dạy thành phần mới.
- **Track.** Cấp độ phỏng vấn. **Junior:** một service với cache (bộ nhớ đệm), database (cơ sở dữ liệu) và queue (hàng đợi). **Mid-level:** nhiều service, sự đánh đổi về tính nhất quán, sự cố và chi phí. **Advanced (tùy chọn):** đi sâu vào lưu trữ phân tán, sau Level 52.
- **Unseen prompt.** Đề có câu chuyện, số liệu và hard requirement mà bạn chưa từng làm. Sau mock không đạt, làm đề khác cùng track.
- **Hard requirement.** Mục tiêu đã nêu mà thiết kế phải đáp ứng, như giới hạn thời gian hoặc "không bán một ghế hai lần". Thiết kế vi phạm một yêu cầu như vậy được tối đa 60 điểm và không đạt.
- **Rubric.** Năm hạng mục có điểm: yêu cầu và phạm vi 20, ước lượng 15, thiết kế tổng quan 25, dữ liệu và mở rộng 20, đánh đổi và sự cố 20; tổng 100.
- **Chuẩn đạt.** Ít nhất 70 trên 100 điểm và ít nhất một nửa số điểm của từng hạng mục.
- **Sẵn sàng.** Người học sẵn sàng cho một track sau khi đạt ba mock với đề chưa từng làm thuộc track đó.
- **Time box (khung thời gian cố định cho từng bước).** Số phút cố định cho mỗi bước của quy trình, để kết thúc phỏng vấn với thiết kế hoàn chỉnh.

## [problem-hook] Vấn đề mở đầu

Ứng viên làm tốt mọi case study. Trong mock, đề mới và không có tiêu đề gợi ý. Cô bắt đầu vẽ ngay, dành 25 trong 45 phút cho hộp và mũi tên, không hề ghi con số đề đã cho: phản hồi trong 200 ms. Thiết kế có cache, queue và replica, câu trả lời cho "database ngừng hoạt động thì sao?" chỉ xuất hiện khi còn hai phút. Bộ chấm đánh giá thiết kế khá tốt, nhưng nó không đáp ứng giới hạn 200 ms, nên tổng điểm bị giới hạn ở 60 và mock không đạt.

Kiến thức của cô đủ. Điểm yếu là quy trình: không ghi yêu cầu có số liệu, không theo dõi đồng hồ, không kiểm tra thiết kế với hard requirement của đề.

## [intuition] Cách hiểu trực quan

Hãy nghĩ thi lái xe. Trong các buổi học, bạn luyện riêng từng kỹ năng: đỗ xe, giao lộ, đường cao tốc. Ngày thi, giám khảo chọn tuyến, bạn lái trong thời gian cố định; vài lỗi khiến trượt ngay (vượt đèn đỏ), lỗi khác chỉ bị trừ điểm. Không ai đỗ bằng cách lái rất đẹp trong mười phút rồi quên nhìn gương. Mock cũng vậy: đề được chọn cho bạn, thời gian cố định, vi phạm một hard requirement là không đạt lượt đó; thứ được kiểm tra là quy trình, không phải việc biết thêm một thành phần.

**Liên hệ bài trước.** Quy trình từ Level 42 (SD 15); case study trong Levels 43 đến 51 cho thấy cách áp dụng; ước lượng, queue, cache, database và phân tích sự cố từ SD 1 đến SD 14; tính nhất quán và partitioning (chia dữ liệu thành nhiều phần trên nhiều máy chủ) từ SD 8 và SD 9. Không bắt buộc Level 52.

## [when-to-use] Khi nào nên dùng

- **Junior mock:** sau junior track (phần cốt lõi SD 1 đến SD 9, SD 11, SD 14 và SD 15), các case study SD 16 đến SD 20; giới hạn câu trả lời trong một service.
- **Mid-level mock:** sau toàn bộ SD 1 đến SD 15, các case study SD 16 đến SD 24; cần nhiều service và điều kiện cho mọi sự cố.
- **Mock thứ hai cùng track:** sau mock không đạt, đọc feedback và thiết kế tham khảo, sửa hạng mục yếu nhất, rồi thử unseen prompt khác.
- **Tự chấm trước khi đọc feedback:** sau mỗi mock, tự chấm từng hạng mục; chênh lệch giữa điểm của mình và bộ chấm chỉ ra bước bạn chưa tự đánh giá được.

## [template-code] Khung thiết kế

Bài này không có code. Dùng quy trình của Level 42 với đồng hồ và phần tự kiểm tra:

```text
Clock for 45 minutes (check the time at each mark):
 0-5   1. Requirements and scope: numbers for load, latency, freshness;
          write down every hard requirement the prompt states.
 5-10  2. Estimates: requests per second (average and peak), storage,
          the number of nodes.
10-13  3. API.
13-17  4. Data model: records, keys, the queries.
17-25  5. High-level design: one request from the client to the store.
25-35  6. Deep dive on the part where the hardest requirement is.
35-40  7. Failures: what fails, under which condition, what users see.
40-43  8. Summary: each requirement and how it is met.
43-45  Buffer: read the hard requirements once more against the design.

Self-check after the interview:
 - Is every hard requirement from the prompt met by a number or a mechanism?
 - Does each category have at least half of its points?
 - Did extra components earn anything? (They do not.)
```

## [complexity] Chi phí và ước lượng

Rubric là mô hình chi phí. Giả định: mock chấm trên 100 điểm với năm hạng mục dưới; đạt khi ít nhất 70 điểm và ít nhất một nửa số điểm từng hạng mục; thiết kế vi phạm hard requirement được tối đa 60 điểm.

| Hạng mục                               | Điểm | Một nửa (tối thiểu) |
| -------------------------------------- | ---- | ------------------- |
| Yêu cầu và phạm vi                     | 20   | 10                  |
| Ước lượng                              | 15   | 7.5                 |
| High-level design (thiết kế tổng quan) | 25   | 12.5                |
| Dữ liệu và mở rộng                     | 20   | 10                  |
| Đánh đổi và sự cố                      | 20   | 10                  |

Hai ví dụ. Điểm 18, 12, 22, 16 và 8 cộng thành 76, trên 70, nhưng đánh đổi và sự cố có 8, dưới 10, nên mock không đạt. Điểm 14, 7, 20, 15 và 15 cộng thành 71, nhưng ước lượng có 7, dưới 7.5, nên cũng không đạt. Tổng điểm cao không che được bước bị bỏ qua.

| Cách dùng 45 phút                                    | Điểm nhận được                       | Không đáp ứng khi                                         |
| ---------------------------------------------------- | ------------------------------------ | --------------------------------------------------------- |
| Vẽ trước, hỏi sau                                    | điểm thiết kế tổng quan              | yêu cầu và ước lượng dưới một nửa số điểm                 |
| Theo đồng hồ của quy trình                           | một phần điểm ở mọi hạng mục         | một bước quá lâu, không tới được phần sự cố hoặc tổng kết |
| Dành 25 phút cho một deep dive (đi sâu vào một phần) | một phần đào sâu tốt                 | các hạng mục khác dưới một nửa                            |
| Kiểm tra hard requirement cuối buổi                  | thiết kế đáp ứng mọi mục tiêu đã nêu | phát hiện vi phạm mà không còn thời gian đổi thiết kế     |

## [common-mistakes] Lỗi thường gặp

- **Bắt đầu bằng các hộp.** Năm phút đầu dành cho số liệu; mọi lựa chọn sau phải dựa vào chúng.
- **Bỏ sót hard requirement.** Ghi từng mục tiêu đã nêu vào phần yêu cầu, xem lại trước tổng kết; vi phạm khiến tổng điểm tối đa 60.
- **Thêm thành phần để thể hiện.** Thiết kế đáp ứng đề bằng ít thành phần hơn vẫn được điểm tối đa; shard (một phần dữ liệu nằm trên một máy chủ), queue và service thêm không tự mang lại điểm.
- **Đọc thuộc case study.** Unseen prompt có số liệu và hard requirement riêng; thiết kế Level 47 hoặc 51 có thể không phù hợp.
- **Liệt kê sự cố không kèm điều kiện.** Sự cố được điểm nhờ lý do và điều kiện (cái gì hỏng, khi nào, người dùng thấy gì), không phải số lượng.
- **Hết giờ.** Rút ngắn một bước trước khi bỏ hẳn; thiết kế không có sự cố hoặc tổng kết mất cả một hạng mục.
- **Mở phạm vi junior mock quá rộng.** Một service với cache, database và queue là toàn bộ phạm vi; nhiều service thuộc mid-level track.

## [edge-cases] Trường hợp biên

- **Đề trông giống bài đã biết.** So số liệu và hard requirement; học cách làm, không chép đáp án.
- **Đề quá lớn cho 45 phút.** Nêu phần bỏ ngoài phạm vi và lý do trong phần yêu cầu; phạm vi được nói rõ có điểm, im lặng thì không.
- **Bí một con số.** Nói giả định thành tiếng, đánh dấu là xấp xỉ, tiếp tục; sửa nếu bước sau cho thấy sai.
- **Yêu cầu đổi giữa chừng.** Tính lại ước lượng cho số mới, rồi đổi lựa chọn bị ảnh hưởng; không vẽ lại mọi thứ.
- **Mock không đạt.** Đọc feedback theo rubric, mở thiết kế tham khảo, ghi hạng mục ít điểm nhất, rồi làm unseen prompt khác cùng track, không làm lại cùng đề.
- **Đạt với 70 đến 75.** Bạn sát ngưỡng; mock tiếp theo ưu tiên hạng mục yếu nhất.

### Mở rộng (tùy chọn): đề nâng cao

Sau Level 52, đề advanced yêu cầu đi sâu lưu trữ phân tán: vị trí dữ liệu, quorum (số bản sao tối thiểu phải đồng ý), repair và bảo đảm client (máy khách (chương trình gửi yêu cầu)) có thể dựa vào. Dùng cùng đồng hồ và rubric.

## [worked-example] Ví dụ giải từng bước

**Đề bài:** (Junior track.) Thiết kế bảng thông báo cho trường có 3,000 học sinh và 150 giáo viên, theo quy trình và đồng hồ. Số đo: mỗi giáo viên đăng khoảng 4 thông báo mỗi ngày học, tối đa 2 KB mỗi thông báo; mỗi học sinh mở bảng 5 lần mỗi ngày, 60% lượt mở rơi vào 30 phút trước tiết đầu; cao điểm ngắn tối đa 4 lần mức trung bình đó; bảng hiển thị 50 thông báo mới nhất; thông báo mới phải hiển thị trong 1 phút; push notification phải tới 3,000 điện thoại trong 2 phút từ lúc đăng; bảng phải tiếp tục hiển thị thông báo tối đa 10 phút khi database ngừng hoạt động; một server (máy chủ) xử lý 300 yêu cầu trang mỗi giây; notification sender xử lý 50 message (thông điệp) mỗi giây; toàn trường đăng tối đa một thông báo trong bất kỳ phút nào (đã đo); sender hỏng khởi động lại trong 30 giây; sweeper có thể quét database mỗi 10 giây; push bắt buộc trong hoạt động bình thường và khi một server hoặc sender hỏng, queue có replication (sao chép dữ liệu sang nhiều máy chủ) và giả định luôn khả dụng; yêu cầu trang kèm phản hồi mất tối đa 100 ms với cache; có 180 ngày học. Phạm vi: một service với cache, database và queue; không có tài khoản phụ huynh, không có trả lời.

**Lời giải:**

1. **Yêu cầu (0–5 phút).** (F1) Giáo viên đăng thông báo. (F2) Học sinh xem 50 thông báo mới nhất. (F3) Học sinh nhận push notification. (N1) Hiển thị trong 1 phút. (N2) Push trong 2 phút từ lúc đăng. (N3) Bảng tiếp tục hiển thị thông báo tối đa 10 phút khi database ngừng hoạt động. Ngoài phạm vi: phụ huynh, trả lời, tìm kiếm.
2. **Ước lượng (5–10).** Đọc: 3,000 × 5 = 15,000 mỗi ngày; 60% trong 1,800 s là 9,000 ÷ 1,800 = 5 mỗi giây; cao điểm ngắn gấp 4 là 20 mỗi giây, thấp hơn nhiều so với 300 mỗi server, nên một server đủ, server thứ hai để failover (chuyển sang máy chủ dự phòng). Ghi: 150 × 4 = 600 mỗi ngày, cao điểm tối đa một mỗi phút. Lưu trữ: 600 × 2 KB = 1.2 MB mỗi ngày; × 180 ngày = 216 MB. Push: 3,000 message ÷ 50 mỗi giây = 60 giây mỗi bài đăng; các bài cách nhau ít nhất một phút, nên không tích backlog (lượng việc đang chờ); sender hỏng thêm 30 giây, sweeper thêm tối đa 10 nữa, nên tối đa 100 giây, trong 2 phút.
3. **API (giao diện lập trình ứng dụng) (10–13).** `POST /announcements {text}` (giáo viên đã đăng nhập) trả 201; `GET /announcements?limit=50` trả 50 thông báo mới nhất.
4. **Data model (mô hình dữ liệu) (13–17).** `announcements(id, teacher_id, text, created_at, pushed)`; query (truy vấn) là "50 mới nhất theo `created_at`", với index (chỉ mục) trên `created_at`.
5. **High-level design (17–25).** Điện thoại → hai server sau load balancer (bộ cân bằng tải) → một database có replica. Cache 50 thông báo mới nhất thành một mục trong 30 giây, xóa cache khi giáo viên đăng, nên thông báo mới hiển thị ngay, luôn trong 30 giây, đáp ứng N1. Bài đăng lưu dòng với `pushed = false`, thêm message vào queue; sender lấy message từ queue, gửi push ở 50 mỗi giây.
6. **Deep dive (25–35): bảng khi database ngừng hoạt động.** Server giữ danh sách cuối đã phục vụ thành bản sao không hết hạn. Database không trả lời thì trả bản đó, nên đọc tiếp tục miễn server còn chạy, bao phủ 10 phút của N3. Server vừa khởi động chưa có bản sao tới khi đọc thành công lần đầu, nên chỉ tham gia load balancer sau lần đọc đó. Trong sự cố, đăng bài trả lỗi; chấp nhận được vì N3 nói về đọc.
7. **Sự cố (35–40).** Database ngừng: đọc trả danh sách cuối, đăng bài thất bại, giáo viên thấy lỗi và retry (thử lại) sau. Sender ngừng: message trở lại queue, sender khởi động lại trong 30 giây, nên push mất tối đa 60 + 30 = 90 giây. Server hỏng giữa lưu bài và thêm message: dòng có `pushed = false`, sweeper thêm message trong 10 giây, push mất tối đa 10 + 60 = 70 giây. Một server ngừng: server kia gánh 20 mỗi giây dễ dàng. Cache mất: phép đọc tiếp theo nạp lại từ database, trung bình 5 lượt đọc mỗi giây.
8. **Tổng kết (40–43).** F1 và F2 nhờ API và index; F3 nhờ queue và sender; N1 nhờ xóa cache mỗi bài đăng (tối đa 30 giây); N2 nhờ 3,000 ÷ 50 = 60 giây, tối đa 100 giây khi có sự cố; N3 nhờ danh sách cuối giữ ở mỗi server. Kiểm tra rubric: mọi số lấy từ đề, không thành phần nào để thể hiện, mỗi hard requirement có cơ chế.

**Đáp án:** Tải cao điểm 20 yêu cầu mỗi giây, 216 MB mỗi năm, nên hai server, một database có replica, cache 50 thông báo mới nhất và một queue cho push message là đủ. Đăng bài xóa cache; sender cần 60 giây cho 3,000 điện thoại; danh sách cuối ở mỗi server giúp đọc tiếp tục khi database ngừng. Không thêm gì khác.

## [check-your-understanding] Nắm vững kiến thức

Hãy đóng bài học và tự trả lời từng câu hỏi dưới đây bằng lời của mình, bằng cách nói thành tiếng hoặc viết vài dòng. Thử trả lời trước, rồi so sánh với phần Điểm đối chiếu. Nếu còn thiếu ý, hãy xem lại phần bài học được nhắc đến rồi thử lại. Đây là phần tự luyện: câu trả lời không được chấm điểm hay lưu lại.

1. Mock kiểm tra điều gì, không kiểm tra điều gì?
2. Điểm 20, 14, 24, 19 và 9 cộng thành 86. Mock có đạt không? Vì sao?
3. Đề nói "phản hồi trong 200 ms". Ghi ở đâu, kiểm tra lúc nào?
4. Thiết kế junior có ba service, hai queue và một cache. Phần thêm được điểm gì?
5. Mock không đạt. Tiếp theo làm gì?
6. Khi nào sẵn sàng cho mid-level track?

### Điểm đối chiếu

Hãy thử trả lời trước rồi mới so sánh. Cách diễn đạt có thể khác; lập luận cần tương ứng.

1. Mock kiểm tra quy trình với unseen prompt có đồng hồ: yêu cầu có số liệu, ước lượng, thiết kế, dữ liệu, sự cố và tổng kết. Không dạy thành phần mới, biết case study không thay thế quy trình (Thuật ngữ chính; Vấn đề mở đầu).
2. Không. Tổng trên 70, nhưng đánh đổi và sự cố có 9, dưới tối thiểu 10 (một nửa của 20), mỗi hạng mục cần ít nhất một nửa số điểm (Chi phí và ước lượng).
3. Trong bước yêu cầu dưới dạng hard requirement, rồi kiểm tra lại với thiết kế trong phút dự phòng; thiết kế vi phạm được tối đa 60 điểm (Khung thiết kế; Lỗi thường gặp).
4. Không tự được thêm điểm: thiết kế đáp ứng phạm vi bằng ít thành phần hơn vẫn được điểm tối đa, junior mock giới hạn một service với cache, database và queue (Lỗi thường gặp).
5. Đọc feedback theo rubric, mở thiết kế tham khảo, ghi hạng mục ít điểm nhất, rồi thử unseen prompt khác cùng track, không làm lại cùng đề (Trường hợp biên).
6. Sau khi đạt ba mock với đề chưa từng làm thuộc mid-level track; đạt junior mock không được tính thay (Thuật ngữ chính; Khi nào nên dùng).
