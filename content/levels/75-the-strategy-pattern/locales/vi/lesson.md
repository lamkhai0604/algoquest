# Mẫu Strategy

## [objectives] Mục tiêu học tập

- Mô tả Strategy (mẫu hoán đổi thuật toán): họ thuật toán thay thế được cho nhau qua một interface.
- Thay chuỗi kiểm tra kiểu bằng đối tượng strategy được context giữ.
- Đổi strategy khi chương trình đang chạy.
- Viết hai strategy sắp xếp công việc và dùng với một `TaskList`.
- Nêu khi nào strategy là quá mức và phương thức thông thường đã đủ.

### Thuật ngữ chính

- **Strategy.** Mẫu đặt mỗi biến thể thuật toán trong lớp riêng qua một interface chung.
- **Strategy interface.** Hợp đồng mọi biến thể triển khai, ở đây là `TaskOrder.before(a, b)`.
- **Concrete strategy (strategy cụ thể).** Một biến thể, như `ByPriority` hoặc `ByTitle`.
- **Context (ngữ cảnh sử dụng).** Lớp dùng strategy mà không biết đang có loại nào, ở đây là `TaskList`.
- **Runtime swap (đổi lúc chạy).** Thay strategy trong khi chương trình chạy bằng `setOrder`.
- **Comparator.** Cách Java cung cấp sẵn ý tưởng này cho việc sắp thứ tự. Bài tự viết interface nhỏ để thể hiện rõ mẫu.
- **Insertion (chèn).** Đặt từng phần tử mới vào vị trí đúng trong danh sách kết quả.
- **Family of algorithms (họ thuật toán).** Nhiều cách làm cùng một việc, như nhiều cách sắp thứ tự.

## [problem-hook] Vấn đề mở đầu

Danh sách công việc cần sắp theo ưu tiên ở màn hình này, theo tên ở màn hình khác, và màn hình mới cần theo hạn chót. Nếu phương thức sắp xếp chứa `if (mode.equals("priority")) ... else if (mode.equals("title")) ...`, mỗi thứ tự mới đều phải sửa nó, còn mã sắp xếp và quy tắc cho từng thứ tự bị trộn lẫn.

Strategy cho mỗi thứ tự một lớp nhỏ có phương thức `before(a, b)`. Danh sách giữ một đối tượng đó, dùng nó và đổi sang đối tượng khác bằng một lời gọi.

## [intuition] Cách hiểu trực quan

Ứng dụng dẫn đường cho chọn đường nhanh nhất, ngắn nhất hoặc đẹp nhất. Nó không tự viết lại cho từng lựa chọn; nó yêu cầu cách tìm đường đã chọn đưa ra lộ trình. Bạn đổi cách bất cứ lúc nào, phần còn lại vẫn hoạt động.

Các cách tìm đường là strategy, còn ứng dụng là context.

## [when-to-use] Khi nào nên dùng

- Có nhiều cách làm cùng một việc và lựa chọn có thể đổi lúc chạy.
- Chuỗi `if / else if` dài chọn giữa các thuật toán.
- Muốn thêm biến thể mà không sửa mã dùng nó (OOP 18, OCP).
- Muốn kiểm thử riêng từng biến thể.

## [template-code] Mã mẫu

```java
import java.util.ArrayList;
import java.util.List;

class Task {
    final String title;
    final int priority;

    Task(String title, int priority) {
        this.title = title;
        this.priority = priority;
    }
}

interface TaskOrder {
    boolean before(Task a, Task b);
}

class ByPriority implements TaskOrder {
    public boolean before(Task a, Task b) {
        return a.priority < b.priority;
    }
}

class ByTitle implements TaskOrder {
    public boolean before(Task a, Task b) {
        return a.title.compareTo(b.title) < 0;
    }
}

class TaskList {
    private final List<Task> tasks = new ArrayList<>();
    private TaskOrder order;

    TaskList(TaskOrder order) {
        this.order = order;
    }

    void setOrder(TaskOrder order) {
        this.order = order;
    }

    void add(Task task) {
        tasks.add(task);
    }

    List<Task> sorted() {
        List<Task> result = new ArrayList<>();
        for (Task task : tasks) {
            int position = result.size();
            while (position > 0 && order.before(task, result.get(position - 1))) {
                position = position - 1;
            }
            result.add(position, task);
        }
        return result;
    }
}

public class Main {
    static String titles(List<Task> tasks) {
        StringBuilder out = new StringBuilder();
        for (Task t : tasks) {
            out.append(t.title).append(" ");
        }
        return out.toString().trim();
    }

    public static void main(String[] args) {
        TaskList list = new TaskList(new ByPriority());
        list.add(new Task("Write", 2));
        list.add(new Task("Call", 3));
        list.add(new Task("Plan", 1));
        System.out.println(titles(list.sorted()));
        list.setOrder(new ByTitle());
        System.out.println(titles(list.sorted()));
    }
}
```

Đầu ra:

```text
Plan Write Call
Call Plan Write
```

`TaskList` là context: giữ `TaskOrder` và dùng trong `sorted()`. `ByPriority` sắp theo số (Plan 1, Write 2, Call 3). Sau `setOrder(new ByTitle())`, cùng danh sách được sắp theo chữ cái (Call, Plan, Write). Vòng lặp sắp xếp không đổi; chỉ strategy đổi.

## [complexity] Chi phí và giới hạn

Mỗi lời gọi `before` mất thời gian hằng số. Vòng lặp chèn so từng công việc mới với những công việc đã đặt, nên sắp `n` công việc cần tới khoảng `n²` phép so sánh ở trường hợp xấu nhất (mỗi lần so tên có thể phải đọc một tiền tố chung dài, nên công việc thực tế khoảng `n²` nhân với độ dài tên), phù hợp với một màn hình công việc. Với danh sách lớn, nên dùng hàm sắp xếp thư viện chuẩn với `Comparator`; nó cũng dùng ý tưởng này.

Mẫu thêm một interface và một lớp mỗi biến thể. Giá trị của nó là thứ tự mới chỉ cần một lớp mới, không sửa `TaskList`.

## [common-mistakes] Lỗi thường gặp

- Viết interface strategy với nhiều phương thức không liên quan. Mỗi strategy nên làm một việc.
- Đặt lựa chọn strategy trong context bằng chuỗi `if`, khiến chuỗi điều kiện quay lại.
- Vô tình để strategy giữ trạng thái được nhiều danh sách dùng chung.
- Dùng Strategy cho hai biến thể không bao giờ đổi. Tham số hoặc phương thức đơn giản rõ hơn.
- Quên cấp strategy mặc định cho context, khiến `order` là `null` khi chạy `sorted()`.

## [edge-cases] Trường hợp biên

- Danh sách rỗng trả kết quả rỗng và không gọi strategy.
- Hai công việc bằng nhau theo thứ tự sẽ giữ thứ tự tương đối ban đầu, vì vòng lặp chèn sau phần tử bằng nhau.
- Nhiều danh sách dùng chung strategy được nếu strategy không giữ trạng thái.
- Đặt thứ tự thành `null` khiến `sorted()` thất bại ngay khi cần so sánh hai công việc trở lên (danh sách có 0 hoặc 1 công việc không cần so sánh); mã thực tế nên từ chối giá trị đó.

## [worked-example] Ví dụ giải từng bước

**Bài toán.** Lần theo `sorted()` với Write (2), Call (3), Plan (1) và `ByPriority`.

1. Bắt đầu với kết quả rỗng. Thêm `Write`: `[Write]`.
2. `Call` (3): 3 có đứng trước 2 không? Không. Để cuối: `[Write, Call]`.
3. `Plan` (1): 1 có đứng trước 3 không? Có, dịch trái. 1 có đứng trước 2 không? Có, dịch trái. Vị trí 0: `[Plan, Write, Call]`.
4. Đổi sang `ByTitle`: Write; Call trước Write (C < W): `[Call, Write]`; Plan sau Call và trước Write (P < W): `[Call, Plan, Write]`.

**Đáp án.** `Plan Write Call`, rồi `Call Plan Write`. Một vòng lặp tạo cả hai kết quả vì strategy cung cấp phép so sánh.

## [check-your-understanding] Nắm vững kiến thức

Hãy đóng bài học và tự trả lời từng câu hỏi dưới đây bằng lời của mình, bằng cách nói thành tiếng hoặc viết vài dòng. Thử trả lời trước, rồi so sánh với phần Điểm đối chiếu. Nếu còn thiếu ý, hãy xem lại phần bài học được nhắc đến rồi thử lại. Đây là phần tự luyện: câu trả lời không được chấm điểm hay lưu lại.

1. Strategy thay thế phần nào trong mã?
2. Lớp nào là context, lớp nào là strategy?
3. Đổi strategy khi chương trình đang chạy như thế nào?
4. Vì sao thêm thứ tự mới là ví dụ của Open/Closed Principle?
5. `sorted()` sẽ thế nào nếu `order` là `null`?
6. Khi nào phương thức thông thường phù hợp hơn Strategy?

### Điểm đối chiếu

Hãy thử trả lời trước rồi mới so sánh. Cách diễn đạt có thể khác; lập luận cần tương ứng.

1. Chuỗi điều kiện chọn giữa các thuật toán (Vấn đề mở đầu; Thuật ngữ chính).
2. `TaskList` là context; `ByPriority` và `ByTitle` là các strategy (Mã mẫu).
3. Gọi `setOrder` với đối tượng strategy khác (Mã mẫu).
4. Thứ tự mới là lớp mới triển khai `TaskOrder`, không sửa `TaskList` (Ví dụ giải từng bước; OOP 18).
5. Ném `NullPointerException` khi gọi `before` (Trường hợp biên; Lỗi thường gặp).
6. Khi chỉ có vài biến thể ổn định và không cần đổi qua lại (Lỗi thường gặp).
