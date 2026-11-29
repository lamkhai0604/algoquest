# Class, object và reference

## [objectives] Mục tiêu học tập

- Phân biệt class (lớp (bản mô tả để tạo đối tượng)), object (đối tượng (gồm dữ liệu và hành vi)) và biến reference (tham chiếu (giá trị dùng để tìm đến đối tượng)): bản thiết kế, thứ tạo từ nó, và tên trỏ tới thứ đó.
- Tạo hai object cùng class, chỉ ra mỗi object có giá trị field (trường dữ liệu của đối tượng) riêng.
- Đọc, ghi field bằng dấu chấm.
- Dự đoán giá trị mặc định của field chưa gán.
- Giải thích từng phần của `Car car1 = new Car();`.

### Thuật ngữ chính

- **Class.** Bản thiết kế liệt kê field và method (phương thức) của mọi object cùng loại. Code chỉ viết một lần.
- **Object (instance).** Một thứ tạo từ bản thiết kế, có giá trị field riêng. Một class tạo được nhiều object. Object và instance cùng nghĩa ở đây.
- **`new`.** Từ khóa tạo object từ class, trả cách tìm tới nó.
- **Reference variable.** Biến không giữ chính object, mà giữ cách tìm nó. `car1` là biến reference; object ở nơi khác trong bộ nhớ.
- **Dot operator.** Viết `car1.color` để tới field `color` của object mà `car1` tham chiếu.
- **Default value.** Giá trị field trước khi gán: `0` cho số, `false` cho `boolean`, `null` (không có object) cho kiểu object như `String`.
- **Type.** Kiểu của biến. Trong `Car car1`, `Car` là kiểu của biến reference.
- **Field.** Biến thuộc mỗi object của class.

## [problem-hook] Vấn đề mở đầu

Chương trình gara mô tả hai xe: xe đỏ chạy 50 km/h, xe xanh chưa chạy. Hai bộ biến (`color1`, `speed1`, `color2`, `speed2`) lặp cùng ý tưởng, mỗi xe cần thêm một bộ.

Class giải quyết bằng cách mô tả xe một lần, tạo bao nhiêu xe tùy cần. Khó khăn mới là từ vựng: người ta nói "xe" cho bản thiết kế, chiếc xe và biến. Bài tách ba từ, cho mỗi từ hình ảnh riêng.

## [intuition] Cách hiểu trực quan

Bản vẽ nhà là class. Mỗi nhà xây theo đó là object, có sơn và đồ đạc riêng. Thẻ địa chỉ trong túi là biến reference: không phải nhà, nhưng chỉ nơi tìm nhà.

Giới hạn: đổi bản vẽ sau không đổi nhà đã xây, và nhiều thẻ địa chỉ có thể trỏ cùng nhà. OOP 6 dùng ý thứ hai.

## [when-to-use] Khi nào nên dùng

- Cần nhiều thứ cùng loại, mỗi thứ giữ giá trị riêng.
- Muốn viết field của một khái niệm một lần, dùng ở mọi nơi.
- Cần phân biệt "loại" (class) với "thứ cụ thể này" (object).
- Muốn truyền cả thứ, như một xe, vào method bằng một reference.

## [template-code] Mã mẫu

```java
class Car {
    String color;
    int speed;
}

public class Main {
    public static void main(String[] args) {
        Car car1 = new Car();
        Car car2 = new Car();
        car1.color = "red";
        car1.speed = 50;
        car2.color = "blue";
        System.out.println(car1.color + " " + car1.speed);
        System.out.println(car2.color + " " + car2.speed);
    }
}
```

Kết quả:

```text
red 50
blue 0
```

`class Car` khai báo hai field. `new Car()` tạo object có field mặc định (`null` và `0`). `Car car1` khai báo biến reference, `=` cho nó tham chiếu object mới. Xe thứ hai là object riêng, nên `car2.speed` vẫn mặc định `0`.

## [complexity] Chi phí và giới hạn

Tạo object tốn ít bộ nhớ cho field; tạo hàng nghìn object nhỏ là bình thường trong Java. Đọc field qua reference mất thời gian hằng số: Java theo reference một lần.

Cần nhớ số lượng. Một class có thể có bao nhiêu object cũng được, mỗi `new` tạo thêm một. Hai biến reference khai báo riêng, nhận biểu thức `new` riêng, tham chiếu hai object khác nhau.

## [common-mistakes] Lỗi thường gặp

- Nói "car1 là object". `car1` là biến reference; object là thứ nó tham chiếu.
- Mong hai object cùng class chia sẻ giá trị field. Mỗi object có bản riêng của từng field.
- Quên field có mặc định, không ngẫu nhiên. Field `String` là `null` tới khi gán; `null` khác chuỗi rỗng.
- Dùng reference đang giữ `null`, ví dụ `Car spare = null;` rồi `spare.speed = 10;`. Không có object, nên chương trình lỗi khi chạy. Biến cục bộ chưa được gán gì cả thì không biên dịch được.
- Nhầm tên class và tên biến. `Car` là kiểu; `car1` là biến.

## [edge-cases] Trường hợp biên

- Field chưa gán giữ mặc định: `0` cho `int`, `false` cho `boolean`, `null` cho `String`.
- Hai lời gọi `new Car()` tạo hai object dù mọi giá trị field bằng nhau.
- Khai báo biến reference chưa có object: `Car spare = null;` nghĩa là "chưa có xe".
- Gán `car1.speed = 50` chỉ đổi object mà `car1` tham chiếu.

## [worked-example] Ví dụ giải từng bước

**Đề bài.** Theo dõi chương trình mẫu. `car1`, `car2` giữ gì sau mỗi câu lệnh?

1. `Car car1 = new Car();` tạo object A có `color = null`, `speed = 0`. `car1` tham chiếu A.
2. `Car car2 = new Car();` tạo object B cùng mặc định. `car2` tham chiếu B.
3. `car1.color = "red"; car1.speed = 50;` chỉ đổi A: `red`, `50`.
4. `car2.color = "blue";` chỉ đổi B: `blue`, `0`.
5. Hai lời gọi `println` in A rồi B.

**Đáp án.** `red 50` và `blue 0`. A và B không ảnh hưởng nhau, mỗi field thuộc object riêng.

## [check-your-understanding] Nắm vững kiến thức

Hãy đóng bài học và tự trả lời từng câu hỏi dưới đây bằng lời của mình, bằng cách nói thành tiếng hoặc viết vài dòng. Thử trả lời trước, rồi so sánh với phần Điểm đối chiếu. Nếu còn thiếu ý, hãy xem lại phần bài học được nhắc đến rồi thử lại. Đây là phần tự luyện: câu trả lời không được chấm điểm hay lưu lại.

1. Class và object khác gì?
2. `Car car1 = new Car();` làm gì từng bước?
3. `car1` có phải chính xe không? Giải thích.
4. Sau `car1.speed = 50;`, `car2.speed` trong mẫu là gì, vì sao?
5. Mặc định của field `int`, `boolean`, `String` chưa gán là gì?
6. Vì sao `Car spare = null;` rồi ngay `spare.speed = 10;` bị lỗi?

### Điểm đối chiếu

Hãy thử trả lời trước rồi mới so sánh. Cách diễn đạt có thể khác; lập luận cần tương ứng.

1. Class là bản thiết kế viết một lần; object là thứ tạo theo đó, có giá trị field riêng (Thuật ngữ chính; Cách hiểu trực quan).
2. `Car car1` khai báo biến reference, `new Car()` tạo object với field mặc định, `=` cho biến tham chiếu object đó (Mã mẫu).
3. Không. Là biến reference cho Java biết nơi tìm object (Thuật ngữ chính; Lỗi thường gặp).
4. `0`, vì `car2` tham chiếu object khác có field `speed` riêng (Mã mẫu; Ví dụ giải từng bước).
5. `0`, `false` và `null` (Thuật ngữ chính; Trường hợp biên).
6. `spare` giữ `null`, nên không có object và không có field để ghi; chương trình ném `NullPointerException` khi chạy. Biến cục bộ chưa được gán thì không biên dịch được (Lỗi thường gặp; Trường hợp biên).
