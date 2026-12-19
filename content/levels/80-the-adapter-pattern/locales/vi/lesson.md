# Mẫu Adapter

## [objectives] Mục tiêu học tập

- Nêu vấn đề adapter giải quyết: hai đoạn mã làm cùng một việc nhưng có hình dạng phương thức khác nhau.
- Viết adapter cài đặt interface (giao diện, tức tập phương thức) mà mã của bạn mong đợi và gọi lớp có sẵn bên trong.
- Giữ nguyên lớp cũ và client (mã gọi dùng interface đó).
- Phân biệt adapter, decorator và facade bằng câu hỏi mà mỗi mẫu trả lời.

### Thuật ngữ chính

- **Adapter (mẫu chuyển đổi giao diện).** Lớp cài đặt interface mà client mong đợi và chuyển mỗi lời gọi sang một lớp khác có interface khác.
- **Target interface (interface đích).** Interface mà mã client dùng, ở đây là `Logger`.
- **Adaptee (lớp được chuyển đổi).** Lớp có sẵn làm được việc nhưng không khớp giao diện mà mã gọi cần, ở đây là `LegacyPrinter`.
- **Client (mã gọi trong cùng chương trình).** Mã dùng interface đích, ở đây là `Service`.
- **Wrapping (bọc).** Giữ một đối tượng khác trong một trường và chuyển các lời gọi cho nó.
- **Structural pattern (mẫu cấu trúc).** Mẫu về cách ghép lớp và đối tượng với nhau.

## [problem-hook] Vấn đề mở đầu

Một dịch vụ ghi thông điệp bằng `logger.log("warn", "disk almost full")`. Công ty đã có `LegacyPrinter` in văn bản bằng `printLine(String)`. Nó chạy được, nhưng không có mức log và tên phương thức khác, và bạn không được sửa vì chương trình khác đang dùng.

Bạn có thể sửa dịch vụ để gọi thẳng `printLine`, nhưng khi đó dịch vụ bị gắn với lớp cũ. Adapter là một lớp nhỏ trông như `Logger` với dịch vụ và gọi `printLine` bên trong. Không phía nào phải đổi.

## [intuition] Cách hiểu trực quan

Ổ chuyển phích cắm khi đi du lịch không đổi sạc laptop hay ổ điện trên tường. Nó nằm giữa và làm hai hình dạng khác nhau vừa với nhau.

Adapter trong mã làm đúng việc đó: `PrinterLogger` có hình dạng `Logger` ở một phía và giữ một `LegacyPrinter` ở phía kia.

## [when-to-use] Khi nào nên dùng

- Một lớp làm đúng việc bạn cần, nhưng phương thức không khớp interface mã của bạn dùng.
- Bạn không thể hoặc không nên sửa lớp có sẵn (thư viện, mô-đun cũ, mã của nhóm khác).
- Bạn muốn client phụ thuộc interface của chính mình để sau này thay được lớp cũ.

Không nên dùng khi:

- Bạn sở hữu cả hai lớp và làm chúng khớp được: hãy đổi tên phương thức.
- Lớp cũ đã cài đặt interface rồi: không có gì để chuyển đổi.
- Bạn cần thêm hành vi (ghi log, bộ nhớ đệm) cho lớp cùng interface: đó là decorator.
- Bạn muốn một cổng vào dễ dùng cho nhiều lớp: đó là facade.

| Mẫu | Câu hỏi nó trả lời | Interface so với đối tượng được bọc |
|---|---|---|
| Adapter | Làm sao để thứ này khớp interface tôi mong đợi? | Khác: nó chuyển đổi |
| Decorator | Làm sao thêm hành vi cho đối tượng này? | Giống |
| Facade | Làm sao có một cổng vào đơn giản cho một nhóm lớp? | Mới và đơn giản hơn |

## [template-code] Mã mẫu

```java
interface Logger {
    void log(String level, String message);
}

class LegacyPrinter {
    void printLine(String text) {
        System.out.println(text);
    }
}

class PrinterLogger implements Logger {
    private final LegacyPrinter printer;

    PrinterLogger(LegacyPrinter printer) {
        this.printer = printer;
    }

    public void log(String level, String message) {
        printer.printLine("[" + level.toUpperCase(java.util.Locale.ROOT) + "] " + message);
    }
}

class Service {
    private final Logger logger;

    Service(Logger logger) {
        this.logger = logger;
    }

    void run() {
        logger.log("info", "service started");
        logger.log("warn", "disk almost full");
    }
}

public class Main {
    public static void main(String[] args) {
        Logger logger = new PrinterLogger(new LegacyPrinter());
        new Service(logger).run();
    }
}
```

Kết quả:

```text
[INFO] service started
[WARN] disk almost full
```

`Service` chỉ biết interface `Logger`. `PrinterLogger` cài đặt `Logger` và giữ một `LegacyPrinter`. Khi gọi `log("info", "service started")`, nó tạo văn bản `[INFO] service started` bằng cách viết hoa mức log rồi gọi `printLine`. Truyền `Locale.ROOT` giúp nhãn giống nhau trên mọi máy: nếu dùng locale mặc định, máy cài tiếng Thổ Nhĩ Kỳ sẽ biến `info` thành `İNFO`. `LegacyPrinter` không bị đổi và `Service` cũng không; chỉ `main` biết cả hai phần và nối chúng lại.

## [complexity] Chi phí và giới hạn

Adapter thêm một lời gọi phương thức và một phép chuyển đổi nhỏ cho mỗi lời gọi. Chi phí lúc chạy gần như không đáng kể. Chi phí là thêm một lớp để duy trì, và bạn phải giữ nó khớp với lớp cũ nếu lớp đó đổi.

Nếu phép chuyển đổi lớn hoặc làm mất thông tin (ví dụ lớp cũ không có khái niệm mức log), adapter phải chọn cách xử lý, và lựa chọn đó nên được ghi lại.

## [common-mistakes] Lỗi thường gặp

- Sửa lớp cũ thay vì chuyển đổi, làm hỏng các chương trình khác đang dùng nó.
- Để client tự tạo adaptee, khiến phụ thuộc quay lại.
- Đặt quy tắc nghiệp vụ vào adapter. Việc của nó chỉ là chuyển đổi.
- Gọi là adapter khi thực ra nó thêm hành vi vào cùng interface. Đó là decorator.
- Giấu việc mất thông tin: nếu lớp cũ không biểu diễn được mức log, hãy nói adapter xử lý thế nào.

## [edge-cases] Trường hợp biên

- Mức `"warn"` thành `WARN` nhờ `toUpperCase(java.util.Locale.ROOT)`; mức lạ như `"verbose"` sẽ in thành `[VERBOSE]`.
- Thông điệp `null` sẽ in `[INFO] null`, vì ghép chuỗi viết ra `null`; adapter không kiểm tra. Mức log `null` thì ném `NullPointerException` trước khi in gì.
- Có thể đổi lớp cũ sau này: chỉ `PrinterLogger` thay đổi.
- Adapter cũng có thể làm theo chiều ngược lại, chuyển interface của bạn sang lớp cũ, nhưng bài này trình bày chiều thường gặp.

## [worked-example] Ví dụ giải từng bước

**Bài toán.** Lần theo `new Service(logger).run()`.

1. `main` tạo `LegacyPrinter`, bọc nó trong `PrinterLogger` và đưa cho `Service` như một `Logger`.
2. `run` gọi `logger.log("info", "service started")`. Adapter tạo `[INFO] service started` và gọi `printer.printLine`, in ra dòng đó.
3. `run` gọi `logger.log("warn", "disk almost full")`. Adapter tạo `[WARN] disk almost full` và in ra.

**Đáp án.** Hai dòng `[INFO] service started` và `[WARN] disk almost full`.

## [check-your-understanding] Nắm vững kiến thức

Hãy đóng bài học và tự trả lời từng câu hỏi dưới đây bằng lời của mình, bằng cách nói thành tiếng hoặc viết vài dòng. Thử trả lời trước, rồi so sánh với phần Điểm đối chiếu. Nếu còn thiếu ý, hãy xem lại phần bài học được nhắc đến rồi thử lại. Đây là phần tự luyện: câu trả lời không được chấm điểm hay lưu lại.

1. Adapter giải quyết vấn đề gì?
2. Lớp nào cài đặt interface mà client mong đợi?
3. Vì sao không sửa `LegacyPrinter` hay `Service`?
4. Việc duy nhất của adapter là gì?
5. Adapter khác decorator thế nào?
6. Khi nào không cần adapter?

### Điểm đối chiếu

Hãy thử trả lời trước rồi mới so sánh. Cách diễn đạt có thể khác; lập luận cần tương ứng.

1. Hai lớp làm cùng việc nhưng có hình dạng phương thức khác nhau (Vấn đề mở đầu).
2. Adapter, tức `PrinterLogger` (Mã mẫu).
3. Chương trình khác dùng lớp cũ, và dịch vụ nên phụ thuộc interface của chính nó (Vấn đề mở đầu; Khi nào nên dùng).
4. Chuyển lời gọi từ interface này sang interface khác (Thuật ngữ chính; Lỗi thường gặp).
5. Decorator giữ nguyên interface và thêm hành vi; adapter đổi interface (Khi nào nên dùng).
6. Khi bạn chỉ cần đổi một trong hai lớp, hoặc khi các interface đã khớp (Khi nào nên dùng).
