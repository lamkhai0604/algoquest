# Constructor và `this`

## [objectives] Mục tiêu học tập

- Viết constructor (hàm khởi tạo) cho object (đối tượng (gồm dữ liệu và hành vi)) trạng thái ban đầu hợp lệ.
- Giải thích vì sao constructor không có kiểu trả về, cùng tên class (lớp (bản mô tả để tạo đối tượng)).
- Dùng `this` phân biệt field (trường dữ liệu của đối tượng) và tham số cùng tên.
- Dự đoán khi tham số constructor che field.
- Từ chối giá trị ban đầu không hợp lệ trong constructor, chẳng hạn lưu `0` nếu số dư mở âm (bài tập cuối).

### Thuật ngữ chính

- **Constructor.** Code đặc biệt chạy một lần khi `new` tạo object. Cùng tên class, không kiểu trả về, nhiệm vụ là đặt state ban đầu.
- **`this`.** Tên luôn tham chiếu object mà code đang chạy trên đó. `this.balanceCents` là field của object ấy.
- **Shadowing.** Tham số hoặc biến cục bộ cùng tên field che field trong khối đó. Viết `balanceCents` lúc này nghĩa là tham số.
- **Default constructor.** Constructor không tham số mà Java cung cấp chỉ khi bạn không viết constructor nào; nó gọi constructor của superclass và không làm gì khác. Khi bạn tự viết constructor, default constructor không còn được cung cấp.
- **Valid state.** State theo quy tắc khái niệm. Số dư âm không hợp lệ trong ví dụ khóa này.
- **Parameter.** Biến trong phần khai báo nhận giá trị bên gọi. Ở đây là số dư mở tài khoản.
- **Initialization.** Cho field giá trị đầu tiên, thường trong constructor.
- **Argument.** Giá trị truyền khi gọi: trong `new Account(2500)`, 2500 là argument.

## [problem-hook] Vấn đề mở đầu

Tài khoản mới không nên tồn tại mà chưa có số dư. Trong OOP 3, field bắt đầu mặc định `0`, bên gọi phải gán giá trị thật ở dòng tiếp. Quên dòng đó thì tài khoản sai mà không báo.

Constructor giải quyết bằng cách chạy ngay lúc tạo. Nó cũng chứa lỗi phổ biến: tham số cùng tên field. Chương trình biên dịch, chạy, số dư vẫn `0`. Bài cho thấy lỗi, dự đoán kết quả, sửa bằng `this`.

## [intuition] Cách hiểu trực quan

Khi trẻ sinh ra, bệnh viện ghi tên và cân nặng ngay; không được ra viện với hồ sơ chưa có tên. Constructor là bước đăng ký đó: object không được dùng trước khi bước ấy chạy.

Với `this`: nói "số dư của tôi", "tôi" chỉ bạn, không phải người khác. Trong method (phương thức) hoặc constructor, `this` tương tự cho object chạy code.

## [when-to-use] Khi nào nên dùng

- Mọi object phải bắt đầu bằng giá trị bắt buộc, như chủ hay số dư mở.
- Muốn từ chối hoặc sửa giá trị ban đầu sai ở một nơi.
- Tên tham số trùng field, cần nói rõ muốn cái nào.
- Muốn tạo object một dòng thay vì tạo rồi gán.

## [template-code] Mã mẫu

Hai class dưới nhận số dư mở. Class đầu mắc lỗi shadowing.

```java
class BrokenAccount {
    long balanceCents;

    BrokenAccount(long balanceCents) {
        balanceCents = balanceCents;
    }
}

class Account {
    long balanceCents;

    Account(long balanceCents) {
        this.balanceCents = balanceCents;
    }
}

public class Main {
    public static void main(String[] args) {
        BrokenAccount broken = new BrokenAccount(2500);
        Account fixed = new Account(2500);
        System.out.println(broken.balanceCents);
        System.out.println(fixed.balanceCents);
    }
}
```

Kết quả:

```text
0
2500
```

Trong `BrokenAccount`, `balanceCents = balanceCents;` gán tham số cho chính nó, vì tham số che field. Field giữ mặc định `0`. Trong `Account`, `this.balanceCents` là field, `balanceCents` là tham số, nên giá trị được lưu đúng.

## [complexity] Chi phí và giới hạn

Constructor chạy một lần mỗi `new`, thời gian tỷ lệ công việc bên trong, thường chỉ vài phép gán. Dùng `this` không có chi phí ẩn, chỉ là tên.

Lỗi này âm thầm: trình biên dịch chấp nhận tự gán, nên cần đọc "`balanceCents` ở mỗi vế là cái nào?", in field một lần lúc phát triển.

## [common-mistakes] Lỗi thường gặp

- Viết `balanceCents = balanceCents;`, tưởng field đổi. Tham số che field nên không đổi gì.
- Thêm kiểu trả về, như `void Account()`. Khi đó là method thường, `new` không gọi.
- Định nghĩa constructor có tham số rồi gọi `new Account()`. Java không còn cung cấp constructor rỗng, không biên dịch được.
- Chỉ đặt vài field. Field khác còn mặc định, có thể không hợp lệ.
- Quen thêm `this` trước mọi tên. Chỉ bắt buộc khi tên bị che, nơi khác tùy chọn.

## [edge-cases] Trường hợp biên

- Số dư mở âm: constructor có thể lưu `0` thay thế (quy tắc ở một nơi).
- Tham số `String` là `null`: constructor nhận nguyên giá trị; bài sau thêm kiểm tra.
- Cho phép hai constructor khác tham số; mỗi `new` chọn cái khớp.
- Không dùng `this` trong method `static`, vì không có object chạy nó (OOP 7).

## [worked-example] Ví dụ giải từng bước

**Đề bài.** Dự đoán kết quả mẫu trước khi chạy.

1. `new BrokenAccount(2500)` tạo object; field `balanceCents` bắt đầu mặc định `0`.
2. Constructor chạy. Vế phải `balanceCents` là tham số (2500). Vế trái cũng là tham số vì che field. Field không đổi.
3. `new Account(2500)` tạo object khác; `this.balanceCents = balanceCents;` lưu tham số vào field.
4. `println` đầu đọc field lỗi: `0`. Lần sau đọc field đã sửa: `2500`.

**Đáp án.** `0` rồi `2500`. Sửa bằng `this.` trước field.

## [check-your-understanding] Nắm vững kiến thức

Hãy đóng bài học và tự trả lời từng câu hỏi dưới đây bằng lời của mình, bằng cách nói thành tiếng hoặc viết vài dòng. Thử trả lời trước, rồi so sánh với phần Điểm đối chiếu. Nếu còn thiếu ý, hãy xem lại phần bài học được nhắc đến rồi thử lại. Đây là phần tự luyện: câu trả lời không được chấm điểm hay lưu lại.

1. Constructor có nhiệm vụ gì, chạy khi nào?
2. Vì sao không có kiểu trả về?
3. Trong `BrokenAccount`, `balanceCents = balanceCents;` gán gì cho gì?
4. `this` tham chiếu gì trong constructor?
5. Viết `Account(long balanceCents)` rồi gọi `new Account()` thì sao, vì sao?
6. Làm sao cho constructor lưu `0` khi số dư mở âm?

### Điểm đối chiếu

Hãy thử trả lời trước rồi mới so sánh. Cách diễn đạt có thể khác; lập luận cần tương ứng.

1. Đặt state ban đầu, chạy một lần khi `new` tạo object (Thuật ngữ chính).
2. Tên là tên class, `new` gọi nó; thêm kiểu trả về biến thành method thường (Lỗi thường gặp).
3. Gán tham số cho chính nó vì tham số che field, field giữ `0` (Mã mẫu; Ví dụ giải từng bước).
4. Object đang được tạo (Thuật ngữ chính).
5. Không biên dịch được vì viết constructor bất kỳ làm mất constructor rỗng mặc định (Lỗi thường gặp).
6. Dùng điều kiện: `this.balanceCents = balanceCents < 0 ? 0 : balanceCents;` (Trường hợp biên).
