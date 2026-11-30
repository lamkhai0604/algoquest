# Abstract class

## [objectives] Mục tiêu học tập

- Khai báo class (lớp (bản mô tả để tạo đối tượng)) `abstract`, method (phương thức) `abstract`.
- Giải thích vì sao abstract class (lớp trừu tượng) không tạo instance được.
- Viết subclass (lớp con) cụ thể triển khai mọi method abstract.
- Dùng abstract class chung state, thứ tự bước cố định, subclass cung cấp một bước.
- Chọn abstract class hay class thường làm kiểu gốc.

### Thuật ngữ chính

- **Abstract class.** Class đánh dấu `abstract`, mô tả ý tưởng chung, không tạo bằng `new`.
- **Abstract method.** Có chữ ký, không thân, như `abstract int attack();`. Subclass phải cung cấp thân.
- **Concrete class.** Tạo bằng `new` được, phải triển khai mọi abstract method kế thừa.
- **Template method.** Method trong abstract class cố định thứ tự bước, gọi abstract method cho bước khác biệt. `report()` là ví dụ.
- **Shared state.** Field (trường dữ liệu của đối tượng) trong abstract class, mọi subclass dùng, như `name`.
- **Contract.** Cam kết mọi subclass có `attack()`, dù gốc chưa biết cách.
- **Partial implementation.** Abstract class chứa được method hoàn chỉnh và chưa hoàn chỉnh.
- **Instantiate.** Tạo object (đối tượng (gồm dữ liệu và hành vi)) bằng `new`. Abstract class không tạo instance được.

## [problem-hook] Vấn đề mở đầu

OOP 9 có `GameCharacter.attack()` gốc trả 5. Nhưng nhân vật "chung chung" đánh bao nhiêu? Game không có sinh vật đó; 5 chỉ giữ chỗ, quên ghi đè sẽ có nhân vật lạ đánh 5.

Abstract class nói rõ: gốc chưa có tấn công, nhân vật thật phải định nghĩa, không tạo `GameCharacter` thường. Trình biên dịch ép hai quy tắc; thiếu `attack()` thành lỗi biên dịch, không bất ngờ giữa game.

## [intuition] Cách hiểu trực quan

"Phương tiện" là ý tưởng. Không ai đỗ "phương tiện" chung chung, mà đỗ ô tô, xe đạp, xe tải. Mẫu thuê xe có trường chung (biển số, giá ngày) và ô trống mỗi loại phải điền (tính bảo hiểm).

Abstract class là mẫu có ô trống: phần chung đã điền, đánh dấu phần trống, chưa dùng tới khi loại cụ thể điền.

## [when-to-use] Khi nào nên dùng

- Kiểu gốc là ý tưởng chưa có hành vi hoàn chỉnh riêng.
- Subclass chung field, vài method hoàn chỉnh, khác vài bước.
- Muốn trình biên dịch buộc subclass cung cấp method.
- Muốn thứ tự bước cố định (template method), để mở vài bước.

## [template-code] Mã mẫu

```java
abstract class GameCharacter {
    String name;

    GameCharacter(String name) {
        this.name = name;
    }

    abstract int attack();

    String report() {
        return name + " hits for " + attack();
    }
}

class Warrior extends GameCharacter {
    Warrior(String name) {
        super(name);
    }

    @Override
    int attack() {
        return 12;
    }
}

class Mage extends GameCharacter {
    Mage(String name) {
        super(name);
    }

    @Override
    int attack() {
        return 15;
    }
}

public class Main {
    public static void main(String[] args) {
        GameCharacter[] party = { new Warrior("Bron"), new Mage("Ilyra") };
        for (GameCharacter c : party) {
            System.out.println(c.report());
        }
    }
}
```

Kết quả:

```text
Bron hits for 12
Ilyra hits for 15
```

`GameCharacter` là `abstract`, `new GameCharacter("X")` không biên dịch. `attack()` không thân, `Warrior`, `Mage` phải ghi đè. `report()` hoàn chỉnh viết một lần ở gốc, gọi `attack()` chạy bản subclass.

## [complexity] Chi phí và giới hạn

Abstract class không thêm chi phí lúc chạy so class thường; abstract method được chọn lúc chạy như OOP 10. Lợi ích lúc biên dịch: subclass quên abstract method bị từ chối.

Giới hạn: class chỉ extends một class, dùng chỗ kế thừa duy nhất cho gốc chỉ khai báo hành vi là phí. Nếu không có state chung hay code hoàn chỉnh, interface (giao diện (hợp đồng phương thức)) (OOP 12) thường tốt hơn.

## [common-mistakes] Lỗi thường gặp

- Thử `new GameCharacter("X")`: bị từ chối vì abstract.
- Không triển khai abstract method trong concrete subclass. Không biên dịch trừ khi cũng đánh dấu `abstract`.
- Cho abstract method có thân hoặc method thông thường không có thân. Trong phạm vi code của khóa này, chỉ abstract method bỏ thân (native method là ngoại lệ hiếm).
- Đặt class abstract dù hành vi mặc định hoàn chỉnh có ý nghĩa độc lập.
- Quên constructor (hàm khởi tạo) abstract class vẫn chạy qua `super(name)` khi tạo subclass.

## [edge-cases] Trường hợp biên

- Abstract class có thể không có abstract method, chỉ là gốc không cho tạo instance.
- Biến kiểu abstract được giữ concrete subclass: `GameCharacter c = new Warrior("Bron");`.
- Abstract subclass có thể để subclass tiếp triển khai vài abstract method kế thừa.
- Abstract class có field, constructor, method hoàn chỉnh được.

## [worked-example] Ví dụ giải từng bước

**Đề bài.** Theo `report()` của từng nhân vật.

1. Mảng giữ `Warrior`, `Mage` qua kiểu abstract `GameCharacter`.
2. Chiến binh: `c.report()` chạy method hoàn chỉnh gốc: `name + " hits for " + attack()`. `name` là `Bron`.
3. Trong `report()`, `attack()` chọn theo class thực tế: `Warrior.attack()`, là 12.
4. Pháp sư chạy cùng code với `Ilyra`, `Mage.attack()`, là 15.

**Đáp án.** `Bron hits for 12`, `Ilyra hits for 15`. Thứ tự (tên, văn bản, tấn công) cố định một lần trong abstract class, subclass chỉ cung cấp số.

## [check-your-understanding] Nắm vững kiến thức

Hãy đóng bài học và tự trả lời từng câu hỏi dưới đây bằng lời của mình, bằng cách nói thành tiếng hoặc viết vài dòng. Thử trả lời trước, rồi so sánh với phần Điểm đối chiếu. Nếu còn thiếu ý, hãy xem lại phần bài học được nhắc đến rồi thử lại. Đây là phần tự luyện: câu trả lời không được chấm điểm hay lưu lại.

1. Không làm được gì với abstract class?
2. Abstract method là gì, concrete subclass phải làm gì?
3. Vì sao `new GameCharacter("X")` không biên dịch?
4. `report()` làm gì, vì sao là template method?
5. Khi nào interface tốt hơn abstract class?
6. Biến kiểu abstract giữ `Warrior` được không? Giải thích.

### Điểm đối chiếu

Hãy thử trả lời trước rồi mới so sánh. Cách diễn đạt có thể khác; lập luận cần tương ứng.

1. Tạo bằng `new` (Thuật ngữ chính).
2. Method không thân; subclass phải triển khai hoặc cũng abstract (Thuật ngữ chính; Lỗi thường gặp).
3. Class abstract không tạo instance được (Mã mẫu).
4. Cố định bước ở gốc, gọi abstract `attack()` mỗi subclass cung cấp (Thuật ngữ chính; Ví dụ giải từng bước).
5. Gốc không có state chung/code hoàn chỉnh, chỉ khai báo hành vi (Chi phí và giới hạn).
6. Có. Biến kiểu abstract tham chiếu được object concrete subclass (Trường hợp biên).
