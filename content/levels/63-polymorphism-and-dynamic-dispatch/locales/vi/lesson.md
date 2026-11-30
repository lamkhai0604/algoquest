# Polymorphism và dynamic dispatch

## [objectives] Mục tiêu học tập

- Dùng biến kiểu superclass (lớp cha) giữ object (đối tượng (gồm dữ liệu và hành vi)) của nhiều subclass (lớp con).
- Giải thích class (lớp (bản mô tả để tạo đối tượng)) thực tế, không phải kiểu biến, quyết định method (phương thức) overriding (ghi đè phương thức kế thừa) nào chạy.
- Giải thích kiểu biến quyết định method trình biên dịch cho gọi.
- Xử lý mảng object khác loại bằng một vòng lặp.
- Dùng `instanceof`, ép kiểu để gọi method riêng subclass an toàn.

### Thuật ngữ chính

- **Polymorphism (đa hình).** Code cho superclass dùng được với mọi object subclass, mỗi object trả lời theo cách riêng.
- **Dynamic dispatch (chọn phương thức lúc chạy theo class thực tế).** Chọn bản method lúc chạy theo class thực tế của object.
- **Static type.** Kiểu ghi khi khai báo, như `GameCharacter c`. Trình biên dịch dùng để quyết định được gọi gì.
- **Dynamic type.** Class thực tế của object biến tham chiếu, như `Warrior`. Quyết định bản ghi đè chạy.
- **Cast.** Ép kiểu tường minh như `(Archer) first`, được kiểm tra lúc chạy.
- **`ClassCastException`.** Lỗi khi ép sang class mà object không thuộc về.
- **Heterogeneous collection.** Tập hợp subclass khác nhau giữ qua một kiểu superclass, như đội nhân vật hỗn hợp.
- **Substitution.** Object subclass dùng được nơi cần object superclass.

## [problem-hook] Vấn đề mở đầu

Vòng game cho mỗi nhân vật tấn công một lần. Không polymorphism, phải hỏi "chiến binh? cung thủ? nhân vật thường?", gọi method tương ứng. Mỗi class mới thêm `if`, sửa vòng liên tục.

Có polymorphism, vòng gọi `c.attack()` cho mỗi `GameCharacter`, mỗi object làm đúng phần mình. Subclass mới không đổi vòng. Đổi lại nhớ quy tắc: trình biên dịch kiểm tra kiểu biến, lúc chạy chọn theo class object.

## [intuition] Cách hiểu trực quan

Quản lý nói "mọi người trình bày báo cáo". Nhà thiết kế đưa bản mẫu, phân tích viên đưa biểu đồ, người viết đọc trang. Không kiểm tra ai là ai, mỗi người biết trình bày.

Chỉ yêu cầu việc mọi nhân viên hiểu. Muốn bảng màu nhà thiết kế thì kiểm tra đúng nhà thiết kế trước. Đó là ép kiểu với `instanceof`.

## [when-to-use] Khi nào nên dùng

- Vòng lặp/method cần xử lý nhiều loại object cùng cách.
- Muốn thêm subclass mà không sửa code dùng superclass.
- Danh sách hoặc mảng chứa các subclass khác nhau.
- Công việc chung diễn đạt được bằng method mọi subclass ghi đè.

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
        return 12;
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

    int aimedShot() {
        return 20;
    }
}

public class Main {
    public static void main(String[] args) {
        GameCharacter[] party = {
            new Warrior("Bron"),
            new Archer("Sera"),
            new GameCharacter("Rookie")
        };
        int total = 0;
        for (GameCharacter c : party) {
            System.out.println(c.name + " attacks for " + c.attack());
            total = total + c.attack();
        }
        System.out.println(total);
        GameCharacter first = party[1];
        if (first instanceof Archer) {
            Archer a = (Archer) first;
            System.out.println(a.aimedShot());
        }
    }
}
```

Kết quả:

```text
Bron attacks for 12
Sera attacks for 9
Rookie attacks for 5
26
20
```

Mảng giữ ba object ba class qua kiểu `GameCharacter`. `c.attack()` chạy bản class thực tế: 12, 9, 5. `aimedShot()` chỉ có ở `Archer`, trình biên dịch không cho `first.aimedShot()` trên biến `GameCharacter`; kiểm tra `instanceof` rồi ép kiểu cho phép gọi an toàn.

## [complexity] Chi phí và giới hạn

Một lời gọi dynamic dispatch tốn gần như lời gọi method thông thường: chương trình tra method theo class của object trong thời gian hằng số. Vòng lặp dưới đây gọi `attack()` hai lần cho mỗi phần tử: một lần để in và một lần để cộng vào tổng (chương trình thực tế sẽ lưu kết quả một lần). Vì vậy, xử lý `n` nhân vật vẫn mất thời gian tỷ lệ thuận với `n`.

Lợi ích là ít code cần đổi: loại nhân vật thứ tư chỉ cần class mới, giữ nguyên vòng. Không polymorphism, mọi vòng trong game cần nhánh mới.

## [common-mistakes] Lỗi thường gặp

- Gọi method riêng subclass qua biến superclass. Từ chối `first.aimedShot()` vì static type là `GameCharacter`.
- Ép kiểu không kiểm tra. `(Archer) party[0]` là chiến binh, nên ném `ClassCastException`.
- Mong kiểu biến chọn bản method. Class thực tế của object chọn.
- Dùng nhiều `instanceof` nơi một method ghi đè đủ. Mang nhánh điều kiện trở lại.
- Quên field không ghi đè như method; đặt hành vi trong method.

## [edge-cases] Trường hợp biên

- Phần tử `null` làm `c.attack()` ném `NullPointerException`.
- Nếu `first` giữ `party[0]`, tức một chiến binh, thì `first instanceof Archer` là `false` và khối ép kiểu được bỏ qua.
- `GameCharacter` thường dùng `attack()` gốc: 5.
- Mảng rỗng: vòng không chạy, tổng giữ `0`.

## [worked-example] Ví dụ giải từng bước

**Đề bài.** Theo dõi vòng và ép kiểu.

| Phần tử    | Class thực tế   | `attack()` | Tổng hiện tại |
| ---------- | --------------- | ---------- | ------------- |
| `party[0]` | `Warrior`       | 12         | 12            |
| `party[1]` | `Archer`        | 9          | 21            |
| `party[2]` | `GameCharacter` | 5          | 26            |

Vòng in một dòng mỗi nhân vật rồi `26`. Ép kiểu: `first = party[1]` giữ cung thủ, nên `first instanceof Archer` là `true`; ép kiểu cho biến `Archer`, `aimedShot()` trả 20.

**Đáp án.** `12`, `9`, `5`, rồi `26`, `20`. Vòng không nhắc subclass; chỉ ép kiểu nhắc, sau kiểm tra.

## [check-your-understanding] Nắm vững kiến thức

Hãy đóng bài học và tự trả lời từng câu hỏi dưới đây bằng lời của mình, bằng cách nói thành tiếng hoặc viết vài dòng. Thử trả lời trước, rồi so sánh với phần Điểm đối chiếu. Nếu còn thiếu ý, hãy xem lại phần bài học được nhắc đến rồi thử lại. Đây là phần tự luyện: câu trả lời không được chấm điểm hay lưu lại.

1. Một câu giải thích polymorphism?
2. Kiểu biến hay class thực tế quyết định `attack()` nào chạy?
3. Vì sao từ chối `first.aimedShot()` khi `first` là `GameCharacter`?
4. Ép `party[0]` sang `Archer` thì sao?
5. Vì sao thêm subclass không phải đổi vòng?
6. Khi nào nên kiểm tra `instanceof` rồi ép kiểu?

### Điểm đối chiếu

Hãy thử trả lời trước rồi mới so sánh. Cách diễn đạt có thể khác; lập luận cần tương ứng.

1. Code superclass dùng được với mọi object subclass, mỗi object trả lời riêng (Thuật ngữ chính).
2. Class thực tế của object (Thuật ngữ chính; Ví dụ giải từng bước).
3. Static type quyết định được gọi gì, `aimedShot()` không có trong `GameCharacter` (Thuật ngữ chính; Lỗi thường gặp).
4. Ném `ClassCastException` lúc chạy, object là chiến binh (Thuật ngữ chính; Lỗi thường gặp).
5. Vòng chỉ gọi method superclass mà class mới ghi đè (Chi phí và giới hạn).
6. Cần method riêng subclass, không biểu diễn được bằng ghi đè; kiểm tra trước, ép sau (Cách hiểu trực quan; Mã mẫu).
