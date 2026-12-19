# Mẫu Decorator

## [objectives] Mục tiêu học tập

- Nêu vấn đề decorator giải quyết: thêm hành vi tùy chọn mà không cần lớp con cho mọi tổ hợp.
- Viết decorator cài đặt cùng interface với đối tượng được bọc và gọi nó bên trong.
- Xếp chồng decorator và dự đoán thứ tự làm kết quả thay đổi thế nào.
- Phân biệt decorator với adapter và facade.

### Thuật ngữ chính

- **Decorator.** Lớp cài đặt một interface, giữ một đối tượng khác cùng interface, và thêm hành vi trước hoặc sau khi chuyển tiếp cho nó.
- **Component (thành phần).** Interface dùng chung, ở đây là `Message`.
- **Concrete component (thành phần cụ thể).** Đối tượng cung cấp hành vi cơ bản, ở đây là `PlainMessage`.
- **Wrapping (bọc).** Giữ một đối tượng khác trong một trường và gọi nó từ phương thức của mình.
- **Stacking (xếp chồng).** Bọc một decorator trong decorator khác. Lớp ngoài cùng được gọi trước.
- **Structural pattern (mẫu cấu trúc).** Mẫu về cách ghép lớp và đối tượng với nhau.

## [problem-hook] Vấn đề mở đầu

Hệ thống build gửi thông điệp: "build passed". Một số kênh cần cắt văn bản còn năm ký tự, một số cần ngoặc vuông, một số cần cả hai. Với lớp con, bạn sẽ viết `CutMessage`, `BracketMessage`, `CutBracketMessage` và `BracketCutMessage`, và mỗi tùy chọn mới làm danh sách nhân đôi.

Decorator là một lớp bọc nhỏ chỉ làm một việc và có cùng interface với thứ nó bọc. Bạn chọn các lớp bọc mong muốn khi tạo đối tượng, và kết hợp theo thứ tự tùy ý.

## [intuition] Cách hiểu trực quan

Một cốc cà phê thường có thể thêm sữa, rồi rắc cacao, rồi đậy nắp. Mỗi thứ thêm là một lớp quanh cốc, và bạn vẫn uống từ cùng cốc đó. Bạn chọn các lớp; không ai chế tạo riêng một máy "cà phê có sữa và cacao".

Mỗi decorator là một lớp. Thứ tự thêm các lớp là một phần của kết quả.

## [when-to-use] Khi nào nên dùng

- Bạn muốn thêm hành vi cho từng đối tượng, không phải cho cả lớp.
- Hành vi kết hợp được theo nhiều cách, nên lớp con cho mọi tổ hợp sẽ bùng nổ.
- Client tiếp tục dùng cùng interface mà không cần biết có bao nhiêu lớp bọc.

Không nên dùng khi:

- Chỉ có một tổ hợp cố định: lớp thường đơn giản hơn.
- Lớp được bọc có nhiều phương thức và decorator phải chuyển tiếp từng cái bằng tay.
- Bạn cần đổi interface: đó là adapter.
- Mã kiểm tra kiểu lúc chạy của đối tượng (bằng `instanceof` hoặc `getClass()`): lớp bọc là một đối tượng khác thuộc lớp khác.

| Mẫu | Interface của lớp bọc | Mục đích |
|---|---|---|
| Decorator | Giống đối tượng được bọc | Thêm hành vi |
| Adapter | Khác: nó chuyển đổi | Làm cho khớp |
| Facade | Mới và đơn giản hơn, cho một nhóm lớp | Cho cổng vào đơn giản |

Cả ba đều dùng ý "một đối tượng giữ đối tượng khác" trong Java. Câu hỏi bạn đặt ra mới phân biệt chúng.

## [template-code] Mã mẫu

```java
interface Message {
    String text();
}

class PlainMessage implements Message {
    private final String text;

    PlainMessage(String text) {
        this.text = text;
    }

    public String text() {
        return text;
    }
}

class Cut implements Message {
    private final Message inner;

    Cut(Message inner) {
        this.inner = inner;
    }

    public String text() {
        String t = inner.text();
        return t.length() > 5 ? t.substring(0, 5) : t;
    }
}

class Bracket implements Message {
    private final Message inner;

    Bracket(Message inner) {
        this.inner = inner;
    }

    public String text() {
        return "[" + inner.text() + "]";
    }
}

public class Main {
    public static void main(String[] args) {
        Message base = new PlainMessage("build passed");
        System.out.println(base.text());
        System.out.println(new Cut(base).text());
        System.out.println(new Bracket(new Cut(base)).text());
        System.out.println(new Cut(new Bracket(base)).text());
    }
}
```

Kết quả:

```text
build passed
build
[build]
[buil
```

`Message` là interface dùng chung và `PlainMessage` là đối tượng cơ bản. `Cut` và `Bracket` đều giữ một `Message` và cài đặt `Message`, nên decorator có thể bọc một thông điệp thường hoặc một decorator khác. `new Bracket(new Cut(base))` cắt trước (bên trong) rồi thêm ngoặc sau (bên ngoài), nên kết quả là `[build]`. `new Cut(new Bracket(base))` thêm ngoặc trước, được `[build passed]`, rồi cắt còn năm ký tự: `[buil`. Cùng hai decorator nhưng khác thứ tự cho văn bản khác nhau.

## [complexity] Chi phí và giới hạn

Mỗi lớp bọc thêm một lời gọi phương thức và chút việc, nên chi phí tăng theo số lớp. Với vài lớp thì không đáng kể.

Chi phí chính là khả năng đọc: chồng dài khó gỡ lỗi vì phải đọc từ ngoài vào trong. Mỗi decorator nên làm một việc rõ ràng để chồng đọc như một công thức.

## [common-mistakes] Lỗi thường gặp

- Viết decorator làm đổi interface. Khi đó nó không còn là decorator và client phải sửa.
- Quên gọi đối tượng được bọc, nên mất hành vi bên trong.
- Mong thứ tự nào cũng cho cùng kết quả. Cắt rồi thêm ngoặc không giống thêm ngoặc rồi cắt.
- Để một decorator làm nhiều việc, đưa vấn đề tổ hợp quay lại.
- Dùng decorator khi một `if` hoặc một tham số đơn giản hơn.

## [edge-cases] Trường hợp biên

- Thông điệp từ năm ký tự trở xuống đi qua `Cut` không đổi, nên `Cut` trả tối đa năm ký tự, không phải lúc nào cũng đủ năm.
- `length()` và `substring` đếm theo đơn vị UTF-16. Với văn bản ASCII này, năm đơn vị là năm chữ, nhưng với emoji hay ký tự ngoài vùng cơ bản, phép cắt có thể tách đôi một ký tự.
- Không bọc decorator nào cho ra thông điệp thường: `build passed`.
- Có thể dùng cùng decorator hai lần: `new Cut(new Cut(base))` vẫn cho `build`.
- Decorator có thể bọc decorator khác vì cả hai đều là `Message`; đó là điều làm việc xếp chồng khả thi.

## [worked-example] Ví dụ giải từng bước

**Bài toán.** Tính hai dòng cuối của đầu ra.

1. `base.text()` là `build passed`.
2. `new Bracket(new Cut(base)).text()`: `Bracket` ngoài hỏi `Cut` trong; `Cut` hỏi `base` được `build passed`, rồi giữ năm ký tự đầu, `build`; `Bracket` thêm `[` và `]`: `[build]`.
3. `new Cut(new Bracket(base)).text()`: `Cut` ngoài hỏi `Bracket` trong; `Bracket` hỏi `base` và trả `[build passed]`; `Cut` giữ năm ký tự đầu: `[buil`.

**Đáp án.** `[build]` và `[buil`. Thứ tự các lớp làm kết quả khác đi.

## [check-your-understanding] Nắm vững kiến thức

Hãy đóng bài học và tự trả lời từng câu hỏi dưới đây bằng lời của mình, bằng cách nói thành tiếng hoặc viết vài dòng. Thử trả lời trước, rồi so sánh với phần Điểm đối chiếu. Nếu còn thiếu ý, hãy xem lại phần bài học được nhắc đến rồi thử lại. Đây là phần tự luyện: câu trả lời không được chấm điểm hay lưu lại.

1. Decorator giải quyết vấn đề gì?
2. Decorator cài đặt interface nào?
3. Vì sao có thể xếp chồng decorator?
4. Vì sao `[build]` và `[buil` khác nhau?
5. Decorator khác adapter thế nào?
6. Khi nào không đáng dùng decorator?

### Điểm đối chiếu

Hãy thử trả lời trước rồi mới so sánh. Cách diễn đạt có thể khác; lập luận cần tương ứng.

1. Thêm hành vi tùy chọn mà không cần lớp con cho mọi tổ hợp (Vấn đề mở đầu).
2. Cùng interface với đối tượng nó bọc (Thuật ngữ chính).
3. Decorator tự nó là `Message`, nên bọc được decorator khác (Trường hợp biên).
4. Các lớp chạy theo thứ tự khác: lớp ngoài cùng được áp dụng sau cùng (Mã mẫu; Ví dụ giải từng bước).
5. Decorator giữ interface và thêm hành vi; adapter đổi interface (Khi nào nên dùng).
6. Khi chỉ có một tổ hợp cố định, hoặc lớp được bọc quá lớn để chuyển tiếp bằng tay (Khi nào nên dùng).
