# Tổng kết: chọn một mẫu thiết kế

## [objectives] Mục tiêu học tập

- Bắt đầu từ vấn đề chứ không phải từ tên mẫu.
- Dùng một danh sách câu hỏi ngắn để chọn giữa các mẫu của phần tùy chọn này, hoặc không chọn mẫu nào.
- Phân biệt các nhóm mẫu dễ nhầm: Adapter, Decorator và Facade; State và Strategy; Template Method và Strategy.
- Kết hợp hai mẫu, builder và decorator, trong một chương trình nhỏ.

### Thuật ngữ chính

- **Problem first (vấn đề trước).** Gọi tên vấn đề cụ thể (chuỗi `if` lặp, nhiều tham số hàm khởi tạo, một lớp không tương thích) trước khi gọi tên mẫu.
- **Pattern name as vocabulary (tên mẫu như từ vựng).** Một từ ngắn hai lập trình viên cùng hiểu, như "decorator", để không phải giải thích cấu trúc mỗi lần.
- **Over-engineering (thiết kế quá mức).** Thêm cấu trúc mà bài toán không cần. Sự linh hoạt không dùng tới có cái giá về mã và thời gian đọc.
- **Combining patterns (kết hợp mẫu).** Dùng hai hay nhiều mẫu trong một thiết kế, mỗi mẫu cho vấn đề riêng.
- **Rule of three (quy tắc ba lần).** Một kinh nghiệm thực hành, không phải quy tắc của Java hay của danh mục mẫu: chờ vấn đề xuất hiện hai hoặc ba lần rồi mới thêm trừu tượng.
- **Look-alike patterns (mẫu giống nhau).** Các mẫu có sơ đồ lớp gần giống nhưng mục đích khác nhau.

## [problem-hook] Vấn đề mở đầu

Giờ bạn đã biết tám mẫu, và nguy cơ mới là: thấy mẫu ở mọi nơi. Một nhóm thêm factory, builder và ba decorator vào chương trình 40 dòng đã làm nó khó đọc hơn mà không an toàn hơn.

Bài này đảo thứ tự. Bạn bắt đầu từ vấn đề trước mắt, hỏi vài câu, và thường câu trả lời đúng là một phương thức hoặc lớp thường. Khi có mẫu phù hợp, bạn gọi được tên và nói được vì sao.

## [intuition] Cách hiểu trực quan

Một thợ máy có hộp đồ nghề đầy đủ không chọn dụng cụ bằng cách nhìn hộp. Cô nhìn con ốc. Đôi khi dụng cụ đúng là bàn tay.

Các mẫu là hộp đồ nghề. Vấn đề là con ốc.

## [when-to-use] Khi nào nên dùng

- Hỏi theo thứ tự này. Kết quả khớp đầu tiên chỉ là ứng viên, không phải mệnh lệnh.
- **Vấn đề cụ thể là về tạo đối tượng?** Nhiều giá trị tùy chọn: Builder (DP 1). Lớp cần tạo phụ thuộc đầu vào: Factory (OOP 21). Đúng một thể hiện là quy tắc: Singleton (DP 2), cần cẩn thận.
- **Vấn đề cụ thể là lớp không khớp giao diện?** Tên hoặc kiểu phương thức khác: Adapter (DP 3). Nhiều lời gọi tới nhiều lớp bị lặp ở khắp nơi: Facade (DP 5). Hành vi tùy chọn để thêm hoặc kết hợp trên cùng interface: Decorator (DP 4).
- **Vấn đề cụ thể là về hành vi?** Hành động cần lưu, xếp hàng hoặc hoàn tác: Command (DP 6). Hành vi phụ thuộc trạng thái có quy tắc: State (DP 7). Cùng các bước với vài khác biệt: Template Method (DP 8). Chọn một trong nhiều cách làm một việc: Strategy (OOP 22). Thông báo cho nhiều bên nghe: Observer (OOP 23).

Không nên dùng khi:

- Vấn đề nhỏ và một phương thức hay lớp thường giải quyết được: hãy viết cái đó.
- Lý do duy nhất là mẫu có trong sách hoặc trong danh sách tuyển dụng.
- Bạn không nói được trong một câu mẫu đó gỡ vấn đề cụ thể nào.
- Thay đổi bạn lo chưa từng xảy ra và không có dấu hiệu sẽ xảy ra.

| Nếu bạn thấy... | Hãy xem | Đừng nhầm với |
|---|---|---|
| Một lớp có tên phương thức sai | Adapter | Decorator (cùng interface, thêm hành vi) |
| Nhiều nơi lặp cùng các lời gọi tới nhiều lớp | Facade | Adapter (chuyển một lớp) |
| Các lớp tùy chọn trên một interface | Decorator | Một lớp con cho mỗi tổ hợp |
| Hành vi đổi theo trạng thái của đối tượng | State | Strategy (người gọi chọn) |
| Cùng các bước, vài bước khác | Template Method | Strategy (thay cả thuật toán) |
| Hoàn tác hoặc hàng đợi hành động | Command | Strategy (một cách làm một việc) |

## [template-code] Mã mẫu

```java
class Alert {
    private final String text;
    private final String level;

    private Alert(Builder b) {
        this.text = b.text;
        this.level = b.level;
    }

    String text() {
        return text;
    }

    String level() {
        return level;
    }

    static class Builder {
        private String text;
        private String level = "info";

        Builder text(String text) {
            this.text = text;
            return this;
        }

        Builder level(String level) {
            this.level = level;
            return this;
        }

        Alert build() {
            if (text == null) {
                throw new IllegalStateException("text is required");
            }
            return new Alert(this);
        }
    }
}

interface Sender {
    String send(Alert alert);
}

class ConsoleSender implements Sender {
    public String send(Alert alert) {
        return alert.level() + ": " + alert.text();
    }
}

class TimestampSender implements Sender {
    private final Sender inner;

    TimestampSender(Sender inner) {
        this.inner = inner;
    }

    public String send(Alert alert) {
        return "12:00 " + inner.send(alert);
    }
}

public class Main {
    public static void main(String[] args) {
        Alert alert = new Alert.Builder().text("disk full").level("warn").build();
        Sender plain = new ConsoleSender();
        Sender stamped = new TimestampSender(plain);
        System.out.println(plain.send(alert));
        System.out.println(stamped.send(alert));
    }
}
```

Kết quả:

```text
warn: disk full
12:00 warn: disk full
```

Chương trình kết hợp hai mẫu cho hai vấn đề khác nhau. `Alert.Builder` giải quyết việc tạo cảnh báo với mức độ tùy chọn và nội dung bắt buộc; `build()` kiểm tra nội dung. `Sender` là interface, `ConsoleSender` là bộ gửi thường, và `TimestampSender` là decorator thêm `12:00 ` phía trước bất cứ thứ gì bộ gửi được bọc trả về. Builder nói cách tạo cảnh báo; decorator nói cách gửi. Chúng không biết nhau.

## [complexity] Chi phí và giới hạn

Mỗi mẫu thêm lớp và tầng gián tiếp, nên trong ví dụ này, cái giá của việc kết hợp gần bằng hai cái giá cộng lại, vì mỗi mẫu giải một vấn đề riêng. Hai mẫu nhỏ ổn khi mỗi mẫu gỡ một vấn đề thật. Cái giá lộ ra ở thời gian đọc: lập trình viên mới phải theo nhiều tệp hơn để hiểu một hành động.

Một phép thử hữu ích: bạn giải thích được cấu trúc bằng một câu cho mỗi lớp không? Nếu không, thiết kế có lẽ nặng hơn vấn đề.

## [common-mistakes] Lỗi thường gặp

- Chọn mẫu trước rồi mới tìm chỗ để dùng.
- Thêm mẫu cho một thay đổi có thể đến vào một ngày nào đó. Hãy chờ khi nó đã xuất hiện.
- Nhầm các mẫu giống nhau: gọi decorator là adapter vì cả hai đều bọc một đối tượng.
- Dùng tên mẫu với người chưa biết mà không giải thích cấu trúc.
- Coi mẫu là mục tiêu. Mục tiêu là mã dễ đọc và dễ đổi.

## [edge-cases] Trường hợp biên

- Một vấn đề có thể không cần mẫu nào. Một phương thức thường là đáp án đúng.
- Một vấn đề có thể hợp với hai mẫu. Strategy và State có chung cấu trúc; khác nhau ở chỗ ai quyết định.
- Cùng một mẫu có thể nhỏ hoặc lớn: decorator với một đối tượng được bọc vẫn ổn.
- Có thể gỡ mẫu đi. Nếu mẫu không còn giúp ích, hãy đơn giản hóa mã.

## [worked-example] Ví dụ giải từng bước

**Bài toán.** Chọn một mẫu, hoặc không mẫu nào, cho mỗi tình huống.

1. "Một màn hình tạo báo cáo với tiêu đề, chân trang tùy chọn, ngày tùy chọn và phông chữ." Nhiều giá trị tùy chọn: **Builder**.
2. "Ta phải dùng thư viện thanh toán có `charge(cents)` không đổi được; mã ta gọi `pay(amount)`." Sai hình dạng: **Adapter**.
3. "Năm màn hình đều lặp lại ba bước: giữ hàng, thu tiền và giao hàng." Chuỗi lặp qua nhiều lớp: **Facade**.
4. "Một phiếu chuyển từ mở sang đóng, và vài hành động bị từ chối ở vài trạng thái." Quy tắc trạng thái: **State**.
5. "Ta in một số với hai chữ số thập phân." Một phương thức thường. **Không cần mẫu.**

Trong chương trình, `plain.send(alert)` trả về `warn: disk full`, và `main` in nó ra. `stamped.send(alert)` gọi bộ gửi bên trong và thêm `12:00 ` (tiền tố cố định để minh họa, không phải giờ thật): `12:00 warn: disk full`.

**Đáp án.** Builder, Adapter, Facade, State và không mẫu; cùng hai dòng đầu ra của chương trình.

## [check-your-understanding] Nắm vững kiến thức

Hãy đóng bài học và tự trả lời từng câu hỏi dưới đây bằng lời của mình, bằng cách nói thành tiếng hoặc viết vài dòng. Thử trả lời trước, rồi so sánh với phần Điểm đối chiếu. Nếu còn thiếu ý, hãy xem lại phần bài học được nhắc đến rồi thử lại. Đây là phần tự luyện: câu trả lời không được chấm điểm hay lưu lại.

1. Vì sao bắt đầu từ vấn đề chứ không phải từ mẫu?
2. Mẫu nào phù hợp với "nhiều giá trị tùy chọn và đối tượng hợp lệ"?
3. Phân biệt adapter với facade thế nào?
4. Phân biệt State với Strategy thế nào?
5. Builder và decorator trong chương trình mẫu làm gì, và chúng có phụ thuộc nhau không?
6. Khi nào không dùng mẫu nào là đáp án đúng?

### Điểm đối chiếu

Hãy thử trả lời trước rồi mới so sánh. Cách diễn đạt có thể khác; lập luận cần tương ứng.

1. Nếu không, bạn đi tìm chỗ để dùng mẫu và thêm cấu trúc mà vấn đề không cần (Vấn đề mở đầu; Lỗi thường gặp).
2. Builder (Khi nào nên dùng).
3. Adapter chuyển một lớp thành interface mong đợi; facade cho cổng vào đơn giản hơn tới một nhóm lớp (Bảng so sánh).
4. Trong State, đối tượng tự đổi trạng thái theo quy tắc riêng; trong Strategy, người gọi chọn cách làm (Bảng so sánh).
5. Builder tạo cảnh báo, decorator thêm mốc giờ khi gửi; chúng không biết nhau (Mã mẫu).
6. Khi một phương thức hoặc lớp thường giải quyết được vấn đề (Khi nào nên dùng; Trường hợp biên).
