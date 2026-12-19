# Mẫu Command

## [objectives] Mục tiêu học tập

- Nêu vấn đề command giải quyết: các hành động cần lưu, xếp hàng hoặc hoàn tác.
- Viết interface `Command` có `execute` và `undo`, và một command cụ thể làm việc trên một receiver.
- Giữ lịch sử command để hỗ trợ hoàn tác.
- Giải thích vì sao hoàn tác cần command nhớ những gì nó đã đổi.

### Thuật ngữ chính

- **Command (lệnh).** Đối tượng biểu diễn một hành động và biết cách chạy nó (`execute`) và, nếu cần, đảo ngược (`undo`).
- **Receiver (bên nhận).** Đối tượng mà command tác động lên, ở đây là `Document`.
- **Invoker (bên chạy lệnh).** Đối tượng chạy các command và giữ lịch sử, ở đây là `Editor`.
- **History (lịch sử).** Ngăn xếp các command đã chạy, cái gần nhất ở trên cùng.
- **Undo (hoàn tác).** Đảo ngược tác động của command gần nhất bằng những gì command đó nhớ, tức hoàn tác thao tác gần nhất.
- **Behavioral pattern (mẫu hành vi).** Mẫu về cách các đối tượng chia việc và giao tiếp.

## [problem-hook] Vấn đề mở đầu

Một trình soạn thảo văn bản nối thêm chữ. Người dùng muốn Undo. Nếu trình soạn thảo gọi thẳng `doc.text.append("Hello")`, thiết kế đó không có gì nhớ việc đã làm nên không có gì để đảo ngược. Không có bản ghi nào cho từng hành động thì bạn cũng không xếp hàng hay phát lại chúng được.

Command biến mỗi hành động thành một đối tượng: `AppendCommand(doc, "Hello")`. Trình soạn thảo chạy nó rồi cất vào ngăn xếp. Undo lấy command cuối ra và bảo nó tự đảo ngược.

## [intuition] Cách hiểu trực quan

Phiếu gọi món ở nhà hàng. Người phục vụ không hét vào bếp; anh ghi món vào một phiếu. Phiếu có thể chờ trong hàng đợi, được chuyển tay, hoặc bị hủy, vì hành động giờ đã là một vật.

Command là tờ phiếu. Bếp (receiver) làm việc khi phiếu được chạy.

## [when-to-use] Khi nào nên dùng

- Bạn cần hoàn tác hoặc làm lại.
- Bạn muốn đưa hành động vào hàng đợi, ghi lại, hoặc chạy sau.
- Mã yêu cầu hành động không cần biết nó được thực hiện thế nào.

Không nên dùng khi:

- Hành động chỉ là một lời gọi đơn lẻ không ai hoàn tác, xếp hàng hay ghi lại: gọi phương thức thường rõ hơn.
- Hành động không đảo ngược được mà bạn cần hoàn tác: trước hết phải quyết định hoàn tác nghĩa là gì với nó.
- Bạn chỉ cần chọn giữa các thuật toán: đó là strategy.

| | Command | Strategy |
|---|---|---|
| Đối tượng biểu diễn | Một hành động, cùng dữ liệu của nó | Một cách làm một việc |
| Thường tồn tại | Cho tới khi hành động được chạy hoặc hoàn tác | Chừng nào ngữ cảnh còn dùng nó |
| Dùng thường gặp | Hoàn tác, xếp hàng, ghi log | Đổi thuật toán |

## [template-code] Mã mẫu

```java
import java.util.ArrayDeque;
import java.util.Deque;

class Document {
    final StringBuilder text = new StringBuilder();
}

interface Command {
    void execute();

    void undo();
}

class AppendCommand implements Command {
    private final Document doc;
    private final String added;

    AppendCommand(Document doc, String added) {
        this.doc = doc;
        this.added = added;
    }

    public void execute() {
        doc.text.append(added);
    }

    public void undo() {
        doc.text.setLength(doc.text.length() - added.length());
    }
}

class Editor {
    private final Deque<Command> history = new ArrayDeque<>();

    void run(Command command) {
        command.execute();
        history.push(command);
    }

    void undo() {
        if (!history.isEmpty()) {
            history.pop().undo();
        }
    }
}

public class Main {
    public static void main(String[] args) {
        Document doc = new Document();
        Editor editor = new Editor();
        editor.run(new AppendCommand(doc, "Hello"));
        editor.run(new AppendCommand(doc, ", world"));
        System.out.println(doc.text);
        editor.undo();
        System.out.println(doc.text);
        editor.undo();
        editor.undo();
        System.out.println("[" + doc.text + "]");
    }
}
```

Kết quả:

```text
Hello, world
Hello
[]
```

`Command` có `execute` và `undo`. `AppendCommand` giữ tài liệu và đoạn chữ nó thêm. `execute` nối chữ; `undo` bỏ đúng số ký tự đó ở cuối. `Editor` chạy từng command và đẩy vào ngăn xếp. Sau hai command, văn bản là `Hello, world`. `undo` đầu lấy `AppendCommand(", world")`, còn `Hello`. Lần hai bỏ `Hello`, còn văn bản rỗng. `undo` thứ ba thấy ngăn xếp rỗng và không làm gì, nên lần in cuối ra `[]`.

## [complexity] Chi phí và giới hạn

Chạy một command tốn chính hành động đó cộng một lần đẩy vào ngăn xếp. Hoàn tác tốn hành động ngược lại. Với `AppendCommand`, nối thêm sẽ chép đoạn chữ mới (và khi bộ đệm phải nới rộng thì đôi khi chép cả văn bản cũ), còn hoàn tác chỉ rút ngắn độ dài nên rất rẻ. Đẩy vào và lấy ra trên `ArrayDeque` tốn O(1) khấu hao.

Lịch sử lớn dần theo mỗi command, nên phiên dài cần giới hạn hoặc cách bỏ command cũ. Hoàn tác chỉ đúng nếu mỗi command thật sự đảo ngược được tác động của chính nó.

## [common-mistakes] Lỗi thường gặp

- Command không nhớ thứ cần để hoàn tác, như giá trị cũ mà nó thay.
- Hoàn tác sai thứ tự. Lịch sử phải là ngăn xếp: vào sau, ra trước.
- Gọi `undo` trên lịch sử rỗng mà không kiểm tra. Ở đây trình soạn thảo kiểm tra `isEmpty()`.
- Đặt toàn bộ logic chương trình trong command thay vì receiver. Command nên gọi receiver.
- Tạo command cho hành động không bao giờ cần hoàn tác, xếp hàng hay ghi log.

## [edge-cases] Trường hợp biên

- Hoàn tác trên lịch sử rỗng không làm gì, như `undo` thứ ba cho thấy.
- Hoàn tác bỏ đúng độ dài đã thêm, nên thêm chuỗi rỗng rồi hoàn tác không đổi gì.
- Command mới sau một lần hoàn tác nằm trên đỉnh các command trước. Ngăn xếp thứ hai là một cách thường gặp để hỗ trợ làm lại; danh sách lịch sử kèm con trỏ là cách khác.
- Nếu có thứ khác ngoài command đổi tài liệu, lịch sử hoàn tác không còn khớp với văn bản.

## [worked-example] Ví dụ giải từng bước

**Bài toán.** Lần theo `main`.

1. Chạy `AppendCommand(doc, "Hello")`: văn bản là `Hello`; lịch sử có một command.
2. Chạy `AppendCommand(doc, ", world")`: văn bản là `Hello, world`; lịch sử có hai. `println` in `Hello, world`.
3. `undo()`: lấy command thứ hai, bỏ 7 ký tự (`, world` có 7): văn bản `Hello`. `println` in `Hello`.
4. `undo()`: lấy command đầu, bỏ 5 ký tự: văn bản rỗng.
5. `undo()`: lịch sử rỗng, không có gì xảy ra.
6. `println("[" + doc.text + "]")` in `[]`.

**Đáp án.** `Hello, world`, `Hello` và `[]`.

## [check-your-understanding] Nắm vững kiến thức

Hãy đóng bài học và tự trả lời từng câu hỏi dưới đây bằng lời của mình, bằng cách nói thành tiếng hoặc viết vài dòng. Thử trả lời trước, rồi so sánh với phần Điểm đối chiếu. Nếu còn thiếu ý, hãy xem lại phần bài học được nhắc đến rồi thử lại. Đây là phần tự luyện: câu trả lời không được chấm điểm hay lưu lại.

1. Đối tượng command biểu diễn điều gì?
2. `Command` có hai phương thức nào?
3. Vì sao `AppendCommand` giữ đoạn chữ đã thêm?
4. Vì sao lịch sử là ngăn xếp?
5. Điều gì xảy ra khi `undo` trên lịch sử rỗng?
6. Khi nào không đáng dùng command?

### Điểm đối chiếu

Hãy thử trả lời trước rồi mới so sánh. Cách diễn đạt có thể khác; lập luận cần tương ứng.

1. Một hành động, được lưu như một đối tượng (Thuật ngữ chính).
2. `execute` và `undo` (Mã mẫu).
3. Để bỏ đúng những gì nó đã thêm khi bị hoàn tác (Mã mẫu; Lỗi thường gặp).
4. Command gần nhất phải được hoàn tác trước (Lỗi thường gặp).
5. Không có gì xảy ra, vì trình soạn thảo kiểm tra lịch sử không rỗng (Trường hợp biên).
6. Khi hành động là một lời gọi đơn giản mà không ai hoàn tác, xếp hàng hay ghi lại (Khi nào nên dùng).
