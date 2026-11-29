# Overriding và `super`

## [objectives] Mục tiêu học tập

- Dùng overriding (ghi đè phương thức kế thừa) để subclass (lớp con) đổi hành vi method (phương thức).
- Dùng `@Override` để trình biên dịch kiểm tra có thật sự ghi đè không.
- Gọi bản superclass (lớp cha) bằng `super.method()`, thêm hành vi.
- Phân biệt overriding (cùng chữ ký ở subclass) và overloading (cùng tên, khác tham số).
- Dự đoán lời gọi method đã ghi đè trên các kiểu object (đối tượng (gồm dữ liệu và hành vi)).

### Thuật ngữ chính

- **Overriding.** Subclass khai báo method cùng tên, tham số với method kế thừa, để object subclass dùng bản mới.
- **`@Override`.** Annotation yêu cầu trình biên dịch kiểm tra ghi đè. Gõ sai trở thành lỗi biên dịch.
- **`super.method()`.** Gọi bản method superclass từ trong subclass.
- **Signature.** Tên method và kiểu tham số. Overriding cần cùng chữ ký.
- **Overloading.** Nhiều method cùng tên, khác tham số trong một class (lớp (bản mô tả để tạo đối tượng)). Khác overriding.
- **Base behavior.** Hành vi mặc định superclass, subclass giữ, mở rộng hoặc thay.
- **Mở rộng method.** Ghi đè, gọi `super.method()` để giữ hành vi gốc rồi thêm.
- **Thay method.** Ghi đè không gọi `super`, chỉ hành vi mới chạy.

## [problem-hook] Vấn đề mở đầu

`GameCharacter` gốc tấn công 5. Chiến binh mạnh hơn, cung thủ đánh cách khác. Sao `attack` rồi đổi tên trong từng class làm hỏng phần còn lại đang gọi `attack()` không cần biết loại nhân vật.

Overriding giữ tên, cung cấp hành vi riêng. Gõ sai một chữ âm thầm tạo method khác, bản gốc vẫn chạy; thói quen `@Override` ngăn lỗi này.

## [intuition] Cách hiểu trực quan

Chuỗi cà phê có quy trình chuẩn. Một cửa hàng làm chuẩn rồi thêm siro; cửa hàng khác bỏ quy trình, dùng máy riêng. Khách vẫn yêu cầu "pha cà phê".

Mở rộng là "làm chuẩn rồi thêm": `super.attack() + 7`. Thay thế là "theo cách tôi": `return 9`. Cả hai bên gọi yêu cầu cùng việc.

## [when-to-use] Khi nào nên dùng

- Subclass cần làm cùng việc theo cách khác superclass.
- Cần hành vi gốc cộng phần thêm.
- Muốn một tên method cho mọi loại object.
- Muốn trình biên dịch bắt tên sai hoặc không khớp (dùng `@Override`).

## [template-code] Mã mẫu

```java
class GameCharacter {
    String name;

    GameCharacter(String name) {
        this.name = name;
    }

    int attack() {
        return 5;
    }
}

class Warrior extends GameCharacter {
    Warrior(String name) {
        super(name);
    }

    @Override
    int attack() {
        return super.attack() + 7;
    }
}

class Archer extends GameCharacter {
    Archer(String name) {
        super(name);
    }

    @Override
    int attack() {
        return 9;
    }
}

public class Main {
    public static void main(String[] args) {
        GameCharacter base = new GameCharacter("Rookie");
        Warrior warrior = new Warrior("Bron");
        Archer archer = new Archer("Sera");
        System.out.println(base.attack());
        System.out.println(warrior.attack());
        System.out.println(archer.attack());
    }
}
```

Kết quả:

```text
5
12
9
```

`Warrior.attack()` mở rộng gốc: gọi `super.attack()` (5), thêm 7, được 12. `Archer.attack()` thay gốc, trả 9. Object gốc vẫn trả 5. `@Override` kiểm tra mỗi method thực sự ghi đè.

## [complexity] Chi phí và giới hạn

Gọi method ghi đè có chi phí như lời gọi thường. Java chọn bản lúc chạy từ class thực tế của object trong thời gian hằng số.

Chi phí là hiểu: muốn biết `attack()` của `Warrior`, đọc subclass rồi qua `super` về gốc. Giữ phần ghi đè nhỏ, ghi chú nếu chủ ý thay vì mở rộng gốc.

## [common-mistakes] Lỗi thường gặp

- Bỏ `@Override`. Gõ `Attack()` hoặc khác kiểu tham số tạo method mới, bản gốc vẫn chạy.
- Nhầm overloading với overriding. `attack(int boost)` cạnh `attack()` là method khác, không ghi đè.
- Quên `super.attack()` khi cần giữ gốc. Mất logic mà không báo.
- Gọi `super.attack()` rồi lặp lại logic gốc, chạy hai lần.
- Đổi ý nghĩa khiến bên gọi bất ngờ. Subclass nên giữ cam kết method superclass.

## [edge-cases] Trường hợp biên

- Gọi `super.attack()` khi cha chưa ghi đè sẽ tới class tiếp trên chuỗi.
- Đôi khi ghi đè trả kiểu cụ thể hơn; khóa này giữ cùng kiểu trả về.
- Method `private` không kế thừa, không ghi đè được.
- Object gốc không bị ảnh hưởng: `base.attack()` vẫn 5 sau khi subclass ghi đè.

## [worked-example] Ví dụ giải từng bước

**Đề bài.** Dự đoán kết quả, chọn bản nào mở rộng, bản nào thay gốc.

1. `base.attack()`: object `GameCharacter` thường, method gốc chạy: `5`.
2. `warrior.attack()`: gọi `super.attack()` trả 5, thêm 7: `12`. Mở rộng gốc.
3. `archer.attack()`: trả 9 không gọi `super`. Thay gốc: `9`.

**Đáp án.** `5`, `12`, `9`. Mở rộng giữ kết quả gốc làm một phần; thay thế bỏ qua. Cả hai bên gọi viết cùng `attack()`.

## [check-your-understanding] Nắm vững kiến thức

Hãy đóng bài học và tự trả lời từng câu hỏi dưới đây bằng lời của mình, bằng cách nói thành tiếng hoặc viết vài dòng. Thử trả lời trước, rồi so sánh với phần Điểm đối chiếu. Nếu còn thiếu ý, hãy xem lại phần bài học được nhắc đến rồi thử lại. Đây là phần tự luyện: câu trả lời không được chấm điểm hay lưu lại.

1. Ghi đè method nghĩa là gì?
2. `@Override` bảo vệ khỏi gì?
3. Trong `Warrior.attack()`, `super.attack()` trả gì, vì sao cộng 7?
4. Mở rộng và thay thế khác gì?
5. `attack(int boost)` cạnh `attack()` khác ghi đè ra sao?
6. Cần giữ gốc nhưng quên `super` thì sao?

### Điểm đối chiếu

Hãy thử trả lời trước rồi mới so sánh. Cách diễn đạt có thể khác; lập luận cần tương ứng.

1. Subclass cung cấp bản riêng method kế thừa, cùng chữ ký (Thuật ngữ chính).
2. Gõ sai hoặc khác tham số tạo method mới âm thầm; nay thành lỗi biên dịch (Thuật ngữ chính; Lỗi thường gặp).
3. 5 là kết quả gốc; chiến binh thêm 7, thành 12 (Ví dụ giải từng bước).
4. Mở rộng gọi `super.method()` rồi thêm; thay thế không gọi gốc (Thuật ngữ chính; Ví dụ giải từng bước).
5. Khác danh sách tham số nên là overloading, method riêng (Thuật ngữ chính).
6. Hành vi gốc mất, không báo lỗi (Lỗi thường gặp).
