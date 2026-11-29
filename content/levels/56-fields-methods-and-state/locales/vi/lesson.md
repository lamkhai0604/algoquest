# Field, method và state

## [objectives] Mục tiêu học tập

- Phân biệt field (trường dữ liệu của đối tượng) với method (phương thức): dữ liệu và hành vi trong class (lớp (bản mô tả để tạo đối tượng)).
- Theo dõi cách method đổi field của object (đối tượng (gồm dữ liệu và hành vi)) nhận lời gọi.
- Giải thích vì sao hai object cùng class có thể trả lời cùng lời gọi method khác nhau.
- Viết method đổi state và method chỉ đọc state.
- Dự đoán state sau chuỗi lời gọi method.

### Thuật ngữ chính

- **State.** Giá trị field của object tại một thời điểm, có thể đổi khi method chạy.
- **Method.** Khối code có tên trong class, được gọi trên object, đọc và đổi được field object đó.
- **Method call.** Viết `a.increment()` chạy method `increment` trên object mà `a` tham chiếu.
- **Side effect.** Thay đổi method gây ra ngoài biến cục bộ của nó, như đổi field.
- **Return value.** Giá trị trả bằng `return`. Method có kiểu trả về `void` không trả gì.
- **Query method.** Chỉ đọc state, trả giá trị, như `current()` trong ví dụ.
- **Command method.** Đổi state, như `increment()`.
- **Parameter.** Biến ở phần khai báo method, nhận giá trị từ bên gọi.
- **Local variable.** Biến khai báo trong method, chỉ tồn tại khi method chạy, khác field.

## [problem-hook] Vấn đề mở đầu

Cổng xoay đếm khách. Một biến đếm đủ cho một cửa, nhưng bảo tàng có hai cửa, mỗi cửa phải đếm riêng. Nhóm muốn mọi thay đổi qua một thao tác, tránh ai đó vô tình gán sai số đếm.

Bài cho thấy class giữ số đếm (field) và thao tác (method), cách theo dõi state mỗi object từng dòng: kỹ năng chính khi đọc code object.

## [intuition] Cách hiểu trực quan

Máy tính bỏ túi có màn hình hiện số (state), phím đổi hoặc đọc số (behavior). Bấm phím không tạo máy mới, mà đổi máy trong tay. Hai máy trên hai bàn có màn hình riêng, có thể hiện số khác nhau sau cùng thao tác bấm.

Giới hạn: máy tính có phím cố định, còn bạn quyết định method của class.

## [when-to-use] Khi nào nên dùng

- Object có giá trị thay đổi theo thời gian, theo quy tắc.
- Muốn đặt tên thao tác (`increment`, `deposit`) thay vì sửa biến trực tiếp.
- Cần hiểu kết quả in bất ngờ: theo dõi state sau mỗi lời gọi.
- Hai phần chương trình cần đọc cùng giá trị qua một thao tác.

## [template-code] Mã mẫu

```java
class Counter {
    int count;

    void increment() {
        count = count + 1;
    }

    int current() {
        return count;
    }
}

public class Main {
    public static void main(String[] args) {
        Counter a = new Counter();
        Counter b = new Counter();
        a.increment();
        a.increment();
        b.increment();
        System.out.println(a.current());
        System.out.println(b.current());
    }
}
```

Kết quả:

```text
2
1
```

Field `count` là state. `increment()` là command method: đổi field, không trả gì (`void`). `current()` là query method: trả field, không đổi gì. Mỗi object `Counter` có `count` riêng, nên `a` kết thúc ở 2, `b` ở 1.

## [complexity] Chi phí và giới hạn

Lời gọi method đọc hoặc gán field mất thời gian hằng số. Chi phí cần chú ý là người đọc: muốn biết state phải theo mọi lời gọi theo thứ tự. Bảng nhỏ mỗi object một dòng, mỗi field một cột, cập nhật từng dòng code là cách thông thường.

Quy trình cố định: mỗi câu lệnh xác định biến reference (tham chiếu (giá trị dùng để tìm đến đối tượng)) trỏ tới object nào, chạy method trên object đó, ghi giá trị field mới. Object không chạm tới giữ nguyên.

## [common-mistakes] Lỗi thường gặp

- Cập nhật nhầm object trong bảng theo dõi. Object trước dấu chấm quyết định field đổi.
- Nghĩ gọi method đổi mọi object cùng class. Method làm việc trên một object.
- Nhầm biến cục bộ với field. Biến cục bộ mất khi method kết thúc, field ở cùng object.
- Quên `return`. Method khai báo trả `int` phải trả giá trị trên mọi nhánh kết thúc bình thường; method không thể chạy đến dấu ngoặc đóng mà không trả giá trị.
- Đọc `count = count + 1` như phương trình. Là phép gán: tính vế phải rồi lưu.

## [edge-cases] Trường hợp biên

- Không gọi command method lần nào thì state mặc định giữ nguyên (`count` là `0`).
- Method không tham số gọi bằng ngoặc rỗng: `a.increment()`.
- Hai reference tới một object thấy cùng field; hai object thấy field riêng (OOP 6 cho trường hợp đầu).
- Method có thể đọc và trả field không đổi gì, gọi hai lần có cùng đáp án.

## [worked-example] Ví dụ giải từng bước

**Đề bài.** Theo dõi `a`, `b` trong mẫu, tìm kết quả.

| Sau câu lệnh     | `a.count` | `b.count` |
| ---------------- | --------- | --------- |
| tạo `a` và `b`   | 0         | 0         |
| `a.increment();` | 1         | 0         |
| `a.increment();` | 2         | 0         |
| `b.increment();` | 2         | 1         |

`a.current()` trả 2, `b.current()` trả 1.

**Đáp án.** In `2` rồi `1`. Cùng method cho kết quả khác vì hai object có state khác.

## [check-your-understanding] Nắm vững kiến thức

Hãy đóng bài học và tự trả lời từng câu hỏi dưới đây bằng lời của mình, bằng cách nói thành tiếng hoặc viết vài dòng. Thử trả lời trước, rồi so sánh với phần Điểm đối chiếu. Nếu còn thiếu ý, hãy xem lại phần bài học được nhắc đến rồi thử lại. Đây là phần tự luyện: câu trả lời không được chấm điểm hay lưu lại.

1. Field và biến cục bộ khác gì?
2. Method nào của `Counter` là command, method nào là query? Nhận biết thế nào?
3. Sau `a.increment(); a.increment(); b.increment();`, hai số đếm là gì?
4. Vì sao cùng lời gọi `current()` trả khác cho `a`, `b`?
5. `count = count + 1;` làm gì theo thứ tự?
6. Nếu `increment` không ảnh hưởng `count` thì sao? Method nào sai?

### Điểm đối chiếu

Hãy thử trả lời trước rồi mới so sánh. Cách diễn đạt có thể khác; lập luận cần tương ứng.

1. Field thuộc object, ở đó khi object tồn tại; biến cục bộ chỉ tồn tại lúc method chạy (Thuật ngữ chính; Lỗi thường gặp).
2. `increment` là command vì đổi `count`, trả `void`; `current` là query vì trả `count`, không đổi gì (Mã mẫu).
3. 2 và 1 (Ví dụ giải từng bước).
4. Mỗi object có `count` riêng, method đọc field object trước dấu chấm (Mã mẫu; Cách hiểu trực quan).
5. Tính vế phải từ giá trị cũ, thêm 1, lưu vào field (Lỗi thường gặp).
6. `increment` sai vì mục đích là đổi state; `current` vẫn trả đúng field (Thuật ngữ chính).
