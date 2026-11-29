# Mẫu Observer

## [objectives] Mục tiêu học tập

- Mô tả Observer (mẫu thông báo cho đối tượng theo dõi): publisher (đối tượng phát thông báo) thông báo cho bên đăng ký mà không cần biết họ là ai.
- Viết interface listener (đối tượng lắng nghe sự kiện) và hai lớp listener.
- Đăng ký và hủy đăng ký listener lúc chạy.
- Dự đoán mỗi listener nhận các sự kiện nào.
- Nêu hai rủi ro: sửa danh sách trong lúc thông báo và quên hủy đăng ký.

### Thuật ngữ chính

- **Observer pattern.** Publisher giữ danh sách listener và báo cho tất cả khi có việc xảy ra.
- **Publisher (subject).** Đối tượng có những thay đổi mà bên khác quan tâm, ở đây là `Board`.
- **Listener (observer).** Đối tượng muốn được báo sự kiện, ở đây là mọi đối tượng triển khai `TaskListener`.
- **Event (sự kiện).** Thông điệp mô tả việc đã xảy ra, như `added Write`.
- **Subscribe (đăng ký).** Đăng ký listener bằng `addListener`.
- **Unsubscribe (hủy đăng ký).** Xóa listener bằng `removeListener`. Nó không nhận sự kiện nữa.
- **Loose coupling (phụ thuộc lỏng).** Bảng chỉ biết interface `TaskListener`, không biết listener làm gì.
- **Push (đẩy).** Publisher gửi sự kiện tới listener, thay vì để listener hỏi lặp đi lặp lại.

## [problem-hook] Vấn đề mở đầu

Bảng công việc cần ghi nhật ký khi thêm việc, cập nhật bộ đếm trên dashboard và sau này gửi cảnh báo. Nếu bảng gọi trực tiếp mã nhật ký, bộ đếm và cảnh báo, nó phụ thuộc vào tất cả và phải sửa mỗi khi thêm phản ứng mới.

Observer đổi cách làm. Bảng chỉ giữ danh sách listener và nói với từng đối tượng “có việc vừa xảy ra”. Phản ứng mới là lớp listener mới, bảng không đổi.

## [intuition] Cách hiểu trực quan

Bản tin: bên phát hành gửi từng số tới danh sách người nhận. Người đọc có thể tham gia hoặc rời đi, bên phát hành không viết chương trình riêng cho từng người. Họ chỉ cần danh sách và cam kết mỗi người đọc có thể nhận bản tin.

Bảng là publisher, listener là người đọc, còn `addListener` và `removeListener` là tham gia và rời đi.

## [when-to-use] Khi nào nên dùng

- Nhiều phần chương trình cần phản ứng khi một thứ thay đổi.
- Publisher không nên biết ai phản ứng hoặc có bao nhiêu bên.
- Các phản ứng sẽ được thêm hoặc gỡ theo thời gian.
- Muốn kiểm thử publisher và phản ứng riêng biệt.

## [template-code] Mã mẫu

```java
import java.util.ArrayList;
import java.util.List;

interface TaskListener {
    void onEvent(String event);
}

class Board {
    private final List<String> tasks = new ArrayList<>();
    private final List<TaskListener> listeners = new ArrayList<>();

    void addListener(TaskListener listener) {
        listeners.add(listener);
    }

    void removeListener(TaskListener listener) {
        listeners.remove(listener);
    }

    void add(String title) {
        tasks.add(title);
        publish("added " + title);
    }

    void complete(String title) {
        if (tasks.remove(title)) {
            publish("completed " + title);
        }
    }

    private void publish(String event) {
        for (TaskListener listener : listeners) {
            listener.onEvent(event);
        }
    }
}

class LogListener implements TaskListener {
    public void onEvent(String event) {
        System.out.println("log: " + event);
    }
}

class CountListener implements TaskListener {
    int count = 0;

    public void onEvent(String event) {
        count = count + 1;
    }
}

public class Main {
    public static void main(String[] args) {
        Board board = new Board();
        LogListener log = new LogListener();
        CountListener counter = new CountListener();
        board.addListener(log);
        board.addListener(counter);
        board.add("Write");
        board.add("Call");
        board.removeListener(log);
        board.complete("Write");
        board.complete("Missing");
        System.out.println(counter.count);
    }
}
```

Đầu ra:

```text
log: added Write
log: added Call
3
```

`Board` là publisher. Nó giữ các đối tượng `TaskListener` và gọi `onEvent` trên từng đối tượng trong `publish`. `LogListener` in, `CountListener` đếm. Sau `removeListener(log)`, bộ nhật ký không nhận thêm gì. Bộ đếm nhận ba sự kiện: `added Write`, `added Call` và `completed Write`. Hoàn thành công việc không có trên bảng (`Missing`) không phát sự kiện.

## [complexity] Chi phí và giới hạn

Phát sự kiện mất thời gian tỷ lệ với số listener, vì mỗi đối tượng được gọi một lần. Với `k` listener và `n` sự kiện, chi phí khoảng `n × k` lời gọi.

Listener chậm làm publisher chậm vì các lời gọi chạy lần lượt trên cùng luồng. Publisher không nên giả định listener làm gì; listener nên chạy nhanh và không được sửa danh sách listener khi đang chuyển sự kiện.

## [common-mistakes] Lỗi thường gặp

- Gọi listener theo lớp cụ thể bên trong publisher, làm mất lợi ích của mẫu.
- Sửa danh sách listener trong `onEvent` khi `publish` đang lặp. Có thể ném ngoại lệ hoặc bỏ qua listener.
- Đăng ký cùng một listener hai lần rồi chỉ gỡ một lần: `remove` chỉ xóa kết quả khớp đầu tiên, nên listener vẫn nhận sự kiện. Chỉ đăng ký mỗi listener một lần, hoặc gỡ đúng số lần đã thêm.
- Quên gỡ listener không còn cần. Bảng vẫn giữ tham chiếu, nên đối tượng vẫn tồn tại và tiếp tục nhận sự kiện.
- Phụ thuộc thứ tự gọi listener. `Board` trong ví dụ này gọi theo thứ tự đăng ký, nhưng thiết kế không nên phụ thuộc vào thứ tự đó.
- Gửi sự kiện cho thay đổi chưa xảy ra, như `completed Missing`.

## [edge-cases] Trường hợp biên

- Không có listener: `publish` không làm gì và bảng vẫn hoạt động.
- Thêm cùng listener hai lần khiến nó nhận mỗi sự kiện hai lần.
- Xóa listener chưa từng thêm không gây thay đổi trong mã này.
- Listener ném ngoại lệ sẽ dừng vòng lặp; hệ thống thực tế cần bảo vệ trường hợp này (ngoại lệ sẽ học sau).

## [worked-example] Ví dụ giải từng bước

**Bài toán.** Lần theo sự kiện và số đếm cuối.

| Lời gọi               | Sự kiện phát ra              | Nhật ký có in? | Bộ đếm |
| --------------------- | ---------------------------- | -------------- | ------ |
| `add("Write")`        | `added Write`                | có             | 1      |
| `add("Call")`         | `added Call`                 | có             | 2      |
| `removeListener(log)` | không có                     |                | 2      |
| `complete("Write")`   | `completed Write`            | không (đã gỡ)  | 3      |
| `complete("Missing")` | không có (không ở trên bảng) |                | 3      |

**Đáp án.** Nhật ký in hai dòng, bộ đếm kết thúc ở `3`. Bảng không bao giờ nhắc tên `LogListener` hoặc `CountListener`.

## [check-your-understanding] Nắm vững kiến thức

Hãy đóng bài học và tự trả lời từng câu hỏi dưới đây bằng lời của mình, bằng cách nói thành tiếng hoặc viết vài dòng. Thử trả lời trước, rồi so sánh với phần Điểm đối chiếu. Nếu còn thiếu ý, hãy xem lại phần bài học được nhắc đến rồi thử lại. Đây là phần tự luyện: câu trả lời không được chấm điểm hay lưu lại.

1. Publisher biết gì về các listener?
2. Listener bắt đầu và ngừng nhận sự kiện như thế nào?
3. Vì sao nhật ký chỉ in hai dòng trong mã mẫu?
4. Vì sao bộ đếm là 3 thay vì 4?
5. Có thể xảy ra gì nếu listener sửa danh sách listener trong lúc `publish`?
6. Vì sao quên hủy đăng ký có thể gây vấn đề?

### Điểm đối chiếu

Hãy thử trả lời trước rồi mới so sánh. Cách diễn đạt có thể khác; lập luận cần tương ứng.

1. Chỉ biết chúng triển khai `TaskListener` và có `onEvent` (Thuật ngữ chính; Mã mẫu).
2. Dùng `addListener` và `removeListener` (Mã mẫu).
3. Bộ nhật ký được gỡ trước sự kiện thứ ba (Ví dụ giải từng bước).
4. `complete("Missing")` không phát gì, nên chỉ có ba sự kiện (Ví dụ giải từng bước).
5. Vòng lặp có thể bỏ qua listener hoặc ném ngoại lệ (Lỗi thường gặp).
6. Publisher giữ tham chiếu, khiến listener tiếp tục tồn tại và nhận sự kiện (Lỗi thường gặp).
