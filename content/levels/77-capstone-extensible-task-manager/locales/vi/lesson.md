# Dự án tổng hợp: Trình quản lý công việc dễ mở rộng

## [objectives] Mục tiêu học tập

- Kết hợp lớp, interface, composition, factory, strategy và observer trong một chương trình nhỏ.
- Giải thích trách nhiệm từng lớp và vì sao các phụ thuộc trỏ tới interface.
- Thêm định dạng xuất, thứ tự và listener mới mà không sửa `TaskManager` (ngoại trừ một dòng factory).
- Đọc lần kiểm thử hành vi của trình quản lý bằng listener ghi nhận sự kiện.
- Đối chiếu thiết kế với cohesion, coupling và SOLID ở Mô-đun 3.

### Thuật ngữ chính

- **Capstone (dự án tổng hợp).** Dự án cuối kết hợp các ý tưởng của toàn khóa.
- **Extensibility (khả năng mở rộng hành vi).** Mức dễ thêm hành vi mới mà không sửa mã đang hoạt động.
- **Manager class (lớp điều phối).** Lớp phối hợp các đối tượng khác, ở đây là `TaskManager`, không tự làm mọi việc.
- **Recording listener (listener ghi nhận).** Listener kiểm thử lưu mọi sự kiện để kiểm tra.
- **Responsibility (trách nhiệm).** Một nhiệm vụ của lớp: `Task` giữ dữ liệu, `TaskManager` điều phối, `Exporter` định dạng.
- **Extension point (điểm mở rộng).** Nơi gắn hành vi mới: `TaskOrder`, `TaskListener`, `Exporter`.
- **Design review (rà soát thiết kế).** Đọc thiết kế và hỏi mỗi lớp có một nhiệm vụ, có phụ thuộc interface không.
- **Trade-off (sự đánh đổi).** Thêm interface và lớp tốn thời gian đọc. Chúng đem lại lợi ích khi có khả năng thêm hành vi.

## [problem-hook] Vấn đề mở đầu

Bạn đã biết đóng gói, kế thừa, interface, composition, SOLID, kiểm thử và ba mẫu. Dự án tổng hợp cho thấy các phần này liên quan với nhau. Trình quản lý cần thêm, hoàn thành, sắp thứ tự công việc, xuất nhiều định dạng và báo thay đổi cho phần khác của chương trình. Phép thử thiết kế là yêu cầu: “thêm định dạng xuất, thứ tự và phản ứng mới”. Cần sửa bao nhiêu lớp hiện có?

Với thiết kế tốt, đáp án là không lớp nào hoặc một dòng nhỏ. Bài này đọc một thiết kế như vậy và chỉ ra nơi xuất hiện từng ý tưởng đã học.

## [intuition] Cách hiểu trực quan

Căn bếp có ổ cắm tiêu chuẩn cho phép thêm máy xay, ấm đun hoặc máy trộn mà không đi lại dây. Công thiết kế đã làm một lần: ổ cắm (interface) và mạch điện an toàn (lớp quản lý).

Trình quản lý có ba ổ cắm: cách sắp công việc, cách xuất chúng và ai lắng nghe thay đổi. Cắm thiết bị mới vào, dây giữ nguyên.

## [when-to-use] Khi nào nên dùng

- Thiết kế hệ thống nhỏ sẽ phát triển bằng các biến thể (định dạng, quy tắc, phản ứng).
- Cần giải thích thiết kế khi phỏng vấn: lớp, trách nhiệm, điểm mở rộng.
- Muốn kiểm tra thiết kế trước đó theo cohesion, coupling và SOLID.
- Muốn có ví dụ để áp dụng vào dự án riêng.

## [template-code] Mã mẫu

Chương trình đầy đủ khoảng 190 dòng; mã đầy đủ ở phần ví dụ giải từng bước. Các lớp và nhiệm vụ:

```text
class Task                 data of one task (id, title, priority, done)
interface TaskOrder        how tasks are ordered          (Strategy)
  ByPriority, ByTitle
interface TaskListener     who hears about changes        (Observer)
  RecordingListener
interface Exporter         how tasks are written out      (Factory product)
  TextExporter, CsvExporter
class ExporterFactory      chooses the exporter by name   (Factory)
class TaskManager          adds, completes, sorts, exports, publishes events

TaskManager o-- Task              (aggregation: the manager keeps tasks)
TaskManager --> TaskOrder         (uses one strategy)
TaskManager --> TaskListener      (publishes to many)
ExporterFactory ..> Exporter      (creates)
```

Lớp quản lý không nhắc tên listener hay bộ xuất cụ thể; thứ tự cụ thể duy nhất mà nó nhắc tới là `ByPriority` mặc định. Factory là nơi nhắc tên bộ xuất. Kiểm thử dùng `RecordingListener` và `check` như OOP 20.

## [complexity] Chi phí và giới hạn

`add` thêm task với thời gian hằng số khấu hao, rồi gọi từng listener nên công việc của listener cũng cộng vào chi phí; `complete` duyệt các task nên thời gian tỷ lệ với số lượng task, cộng thêm công việc của listener; `sorted` dùng vòng lặp chèn từ OOP 22, tới khoảng `n²` phép so sánh và sao chép mỗi task một lần; `export` sắp xếp rồi ghi mỗi task một lần. Với danh sách cá nhân vài trăm task, các chi phí này nhỏ.

Chi phí thiết kế là số kiểu: khoảng một chục interface và lớp nhỏ (mười một trong chương trình này) cho chương trình vốn có thể chỉ cần một lớp. Lợi ích là các thay đổi ít tốn công trong ví dụ giải từng bước.

## [common-mistakes] Lỗi thường gặp

- Thêm mọi mẫu vào mọi chương trình. Dùng mẫu khi có khả năng thêm biến thể, không phải để tỏ ra phức tạp.
- Để `TaskManager` tự tạo lớp thứ tự hoặc listener cụ thể, làm nó phụ thuộc vào chúng.
- Bỏ kiểm thử trường hợp bị từ chối như hoàn thành một việc hai lần.
- Đưa danh sách công việc nội bộ hoặc chính các object `Task` mà nó giữ ra ngoài. Bên gọi có thể thay dữ liệu của trình quản lý mà nó không biết và bỏ qua sự kiện. Ở đây, `add` chỉ trả về id, còn `sorted` trả về các bản sao.
- Viết sơ đồ lớp dài không ai đọc. Chỉ giữ các lớp quan trọng.

## [edge-cases] Trường hợp biên

- Hoàn thành việc đã xong trả `false` và không phát sự kiện.
- Hoàn thành id không có trả `false`.
- Định dạng xuất không nhận biết sẽ dùng bộ xuất văn bản ở phiên bản này; thiết kế nghiêm ngặt hơn có thể trả đối tượng không hỗ trợ như OOP 21.
- Không có listener thì không ai nhận sự kiện và chương trình vẫn hoạt động.

## [worked-example] Ví dụ giải từng bước

**Bài toán.** Đọc chương trình, rồi lên ba thay đổi mà không sửa `TaskManager`.

```java
import java.util.ArrayList;
import java.util.List;

class Task {
    private final int id;
    private final String title;
    private final int priority;
    private boolean done;

    Task(int id, String title, int priority) {
        this.id = id;
        this.title = title;
        this.priority = priority;
    }

    int getId() {
        return id;
    }

    String getTitle() {
        return title;
    }

    int getPriority() {
        return priority;
    }

    boolean isDone() {
        return done;
    }

    void markDone() {
        done = true;
    }

    Task copy() {
        Task result = new Task(id, title, priority);
        result.done = done;
        return result;
    }
}

interface TaskOrder {
    boolean before(Task a, Task b);
}

class ByPriority implements TaskOrder {
    public boolean before(Task a, Task b) {
        return a.getPriority() < b.getPriority();
    }
}

class ByTitle implements TaskOrder {
    public boolean before(Task a, Task b) {
        return a.getTitle().compareTo(b.getTitle()) < 0;
    }
}

interface TaskListener {
    void onEvent(String event);
}

class RecordingListener implements TaskListener {
    final List<String> events = new ArrayList<>();

    public void onEvent(String event) {
        events.add(event);
    }
}

interface Exporter {
    String export(List<Task> tasks);
}

class TextExporter implements Exporter {
    public String export(List<Task> tasks) {
        StringBuilder out = new StringBuilder();
        for (Task t : tasks) {
            out.append(t.isDone() ? "[x] " : "[ ] ").append(t.getTitle()).append("\n");
        }
        return out.toString().trim();
    }
}

class CsvExporter implements Exporter {
    public String export(List<Task> tasks) {
        StringBuilder out = new StringBuilder("id,title,priority,done");
        for (Task t : tasks) {
            out.append("\n").append(t.getId()).append(",").append(t.getTitle()).append(",")
                .append(t.getPriority()).append(",").append(t.isDone());
        }
        return out.toString();
    }
}

class ExporterFactory {
    static Exporter create(String format) {
        if (format.equals("csv")) {
            return new CsvExporter();
        }
        return new TextExporter();
    }
}

class TaskManager {
    private final List<Task> tasks = new ArrayList<>();
    private final List<TaskListener> listeners = new ArrayList<>();
    private TaskOrder order = new ByPriority();
    private int nextId = 1;

    void addListener(TaskListener listener) {
        listeners.add(listener);
    }

    void setOrder(TaskOrder order) {
        this.order = order;
    }

    int add(String title, int priority) {
        Task task = new Task(nextId, title, priority);
        nextId = nextId + 1;
        tasks.add(task);
        publish("added " + task.getId());
        return task.getId();
    }

    boolean complete(int id) {
        for (Task task : tasks) {
            if (task.getId() == id && !task.isDone()) {
                task.markDone();
                publish("done " + id);
                return true;
            }
        }
        return false;
    }

    List<Task> sorted() {
        List<Task> result = new ArrayList<>();
        for (Task task : tasks) {
            int position = result.size();
            while (position > 0 && order.before(task, result.get(position - 1))) {
                position = position - 1;
            }
            result.add(position, task.copy());
        }
        return result;
    }

    String export(String format) {
        return ExporterFactory.create(format).export(sorted());
    }

    private void publish(String event) {
        for (TaskListener listener : listeners) {
            listener.onEvent(event);
        }
    }
}

public class Main {
    static int failures = 0;

    static void check(String name, Object expected, Object actual) {
        if (expected.equals(actual)) {
            System.out.println("PASS " + name);
        } else {
            failures = failures + 1;
            System.out.println("FAIL " + name + ": expected " + expected + " but was " + actual);
        }
    }

    public static void main(String[] args) {
        TaskManager manager = new TaskManager();
        RecordingListener recorder = new RecordingListener();
        manager.addListener(recorder);
        manager.add("Write report", 2);
        manager.add("Call Ann", 3);
        manager.add("Plan week", 1);
        check("events after adds", "[added 1, added 2, added 3]", recorder.events.toString());
        check("complete existing", true, manager.complete(2));
        check("complete twice", false, manager.complete(2));
        check("complete unknown", false, manager.complete(9));
        check("rejected calls publish nothing", "[added 1, added 2, added 3, done 2]", recorder.events.toString());
        check("event for done", "done 2", recorder.events.get(3));
        check("text by priority", "[ ] Plan week\n[ ] Write report\n[x] Call Ann", manager.export("text"));
        manager.setOrder(new ByTitle());
        check("text by title", "[x] Call Ann\n[ ] Plan week\n[ ] Write report", manager.export("text"));
        check("csv header", "id,title,priority,done", manager.export("csv").split("\n")[0]);
        manager.sorted().get(1).markDone();
        check("a copy cannot bypass the manager", "[ ] Plan week", manager.export("text").split("\n")[1]);
        System.out.println(failures + " failures");
        System.out.println(manager.export("csv"));
    }
}
```

Đầu ra:

```text
PASS events after adds
PASS complete existing
PASS complete twice
PASS complete unknown
PASS rejected calls publish nothing
PASS event for done
PASS text by priority
PASS text by title
PASS csv header
PASS a copy cannot bypass the manager
0 failures
id,title,priority,done
2,Call Ann,3,true
3,Plan week,1,false
1,Write report,2,false
```

Lần kiểm thử thêm ba việc và kiểm tra các sự kiện `added 1`, `added 2`, `added 3`. Nó hoàn thành task 2 một lần (được chấp nhận, phát sự kiện `done 2`), rồi thử hoàn thành lần nữa và một id không tồn tại (cả hai trả về `false`), đồng thời xác nhận recorder vẫn giữ đúng bốn sự kiện. Tiếp theo, nó kiểm tra bản xuất văn bản theo ưu tiên, đổi strategy sang `ByTitle` và kiểm tra thứ tự mới, rồi kiểm tra tiêu đề CSV. Cuối cùng, nó đánh dấu hoàn tất một task trên bản sao do `sorted()` trả về và xác nhận task bên trong manager không thay đổi. Các dòng cuối hiển thị CSV theo tên.

**Ba thay đổi.**

1. Thứ tự mới, `PriorityDescending implements TaskOrder`: một lớp mới, dùng với `setOrder`. Không sửa `TaskManager`.
2. Listener mới, `ConsoleListener implements TaskListener`: một lớp mới, đăng ký qua `addListener`. Không sửa `TaskManager`.
3. Định dạng xuất mới, `JsonExporter implements Exporter`: một lớp mới và một dòng trong `ExporterFactory`. Không sửa `TaskManager`.

**Đáp án.** Mỗi thay đổi thêm một lớp và sửa nhiều nhất một dòng factory. Đó là bằng chứng thiết kế dễ mở rộng hành vi.

## [check-your-understanding] Nắm vững kiến thức

Hãy đóng bài học và tự trả lời từng câu hỏi dưới đây bằng lời của mình, bằng cách nói thành tiếng hoặc viết vài dòng. Thử trả lời trước, rồi so sánh với phần Điểm đối chiếu. Nếu còn thiếu ý, hãy xem lại phần bài học được nhắc đến rồi thử lại. Đây là phần tự luyện: câu trả lời không được chấm điểm hay lưu lại.

1. Nêu ba điểm mở rộng của trình quản lý và mẫu mỗi điểm dùng.
2. Lớp nào quyết định bộ xuất cụ thể, và vì sao không phải `TaskManager`?
3. Kiểm tra `complete twice` chứng minh gì, phát sự kiện nào?
4. Thêm thứ tự `PriorityDescending` cần sửa bao nhiêu lớp hiện có?
5. Thiết kế theo các nguyên tắc Mô-đun 3 nào, ở đâu?
6. Nêu một chỗ thiết kế có thể phức tạp hơn cần thiết cho chương trình rất nhỏ.

### Điểm đối chiếu

Hãy thử trả lời trước rồi mới so sánh. Cách diễn đạt có thể khác; lập luận cần tương ứng.

1. Sắp thứ tự (Strategy, `TaskOrder`), phản ứng (Observer, `TaskListener`) và định dạng xuất (Factory, `Exporter`) (Mã mẫu).
2. `ExporterFactory`; tách việc tạo khỏi lớp quản lý giúp nó độc lập với bộ xuất cụ thể (Mã mẫu; OOP 21).
3. Việc đã xong không thể hoàn thành lại: lời gọi trả `false` và không phát sự kiện; bài kiểm thử xác nhận điều đó bằng cách so sánh toàn bộ danh sách sự kiện (Ví dụ giải từng bước).
4. Không lớp nào; thêm lớp và gọi `setOrder` (Ví dụ giải từng bước).
5. SRP: mỗi lớp một việc; OCP: hành vi mới là lớp mới; DIP: lớp quản lý phụ thuộc các interface listener, exporter và `TaskOrder`; lớp cụ thể duy nhất nó nhắc đến là `ByPriority` mặc định, và một composition root có thể tiêm lớp khác thay vào (Ví dụ giải từng bước; OOP 18).
6. Danh sách cá nhân chỉ có một định dạng và thứ tự thì ba interface cùng factory làm tăng công đọc (Chi phí và giới hạn).
