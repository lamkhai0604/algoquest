# Inheritance và quan hệ IS-A

## [objectives] Mục tiêu học tập

- Viết subclass (lớp con) bằng `extends`, dùng lại field (trường dữ liệu của đối tượng) và method (phương thức) của superclass (lớp cha).
- Gọi constructor (hàm khởi tạo) lớp cha bằng `super(...)`, giải thích vì sao phải đứng đầu.
- Dùng phép thử IS-A để quyết định inheritance (kế thừa) có phù hợp không.
- Gán object (đối tượng (gồm dữ liệu và hành vi)) lớp con cho biến lớp cha, dự đoán dùng được gì qua biến đó.
- Dùng `instanceof` hỏi reference (tham chiếu (giá trị dùng để tìm đến đối tượng)) giữ object loại nào.

### Thuật ngữ chính

- **Inheritance.** Class (lớp (bản mô tả để tạo đối tượng)) nhận field, method từ class khác, thêm phần riêng. Java dùng `extends`.
- **Superclass.** Class được mở rộng, còn gọi lớp cha. Ở đây là `GameCharacter`.
- **Subclass.** Class mở rộng class khác, còn gọi lớp con. Ở đây là `Warrior`, `Mage`.
- **IS-A.** Phép thử kế thừa: `Warrior` là `GameCharacter`. Câu sai thì inheritance không phù hợp.
- **`super(...)`.** Gọi constructor lớp cha. Phải là câu lệnh đầu constructor lớp con.
- **Upcast.** Giữ object lớp con trong biến kiểu lớp cha, như `GameCharacter c = w;`. Không cần ép kiểu.
- **`instanceof`.** Toán tử trả `true` khi object mà reference giữ thuộc class đã cho hoặc lớp con của nó.
- **Single inheritance.** Class Java chỉ extends tối đa một class.

## [problem-hook] Vấn đề mở đầu

Game nhập vai có chiến binh, pháp sư. Cả hai có tên, máu, tự mô tả được. Sao field và method `describe` vào hai class chạy được, tới khi thêm quy tắc như hiện tên viết hoa: phải tìm sửa mọi bản, có bản bị quên.

Inheritance đặt phần chung một lần trong `GameCharacter`. Mỗi subclass chỉ thêm phần riêng: giáp chiến binh, mana pháp sư. Bài cũng nói khi không nên dùng vì đây là công cụ bị lạm dụng nhất trong OOP.

## [intuition] Cách hiểu trực quan

Sách công thức gia đình có công thức bánh mì gốc. Bánh lúa mạch và bánh ngọt nói "làm bánh gốc, thêm hạt" hoặc "thêm đường", không chép lại. Công thức gốc đổi, cả hai nhận thay đổi.

Phép thử là câu "bánh lúa mạch là bánh mì". "Bánh xe là xe hơi" nghe sai, nên bánh xe không extends xe; xe có bánh, đó là quan hệ HAS-A hay object composition (kết hợp đối tượng) (OOP 13).

## [when-to-use] Khi nào nên dùng

- Hai class trở lên chung field, hành vi, câu "X là Y" đúng.
- Muốn code dùng kiểu chung (mọi `GameCharacter`) làm việc với mọi kiểu cụ thể.
- Phần chung ổn định, ít đổi theo cách phá một subclass.
- Cần dùng lại class, thêm vài field/method mà không sửa bản gốc.

## [template-code] Mã mẫu

```java
class GameCharacter {
    String name;
    int health;

    GameCharacter(String name, int health) {
        this.name = name;
        this.health = health;
    }

    String describe() {
        return name + " (" + health + " hp)";
    }
}

class Warrior extends GameCharacter {
    int armor;

    Warrior(String name, int health, int armor) {
        super(name, health);
        this.armor = armor;
    }
}

class Mage extends GameCharacter {
    int mana;

    Mage(String name, int health, int mana) {
        super(name, health);
        this.mana = mana;
    }
}

public class Main {
    public static void main(String[] args) {
        Warrior w = new Warrior("Bron", 120, 8);
        Mage m = new Mage("Ilyra", 70, 50);
        System.out.println(w.describe());
        System.out.println(m.describe());
        System.out.println(w.armor + " " + m.mana);
        GameCharacter c = w;
        System.out.println(c.name);
        System.out.println(w instanceof GameCharacter);
        System.out.println(c instanceof Mage);
    }
}
```

Kết quả:

```text
Bron (120 hp)
Ilyra (70 hp)
8 50
Bron
true
false
```

`Warrior` và `Mage` có `name`, `health`, `describe()` không phải lặp lại. Mỗi constructor bắt đầu `super(name, health)`, chạy constructor `GameCharacter`, rồi đặt field riêng. `GameCharacter c = w;` hợp lệ vì chiến binh là nhân vật; qua `c` chỉ dùng thành viên `GameCharacter`.

## [complexity] Chi phí và giới hạn

Inheritance không thêm chi phí lúc chạy đáng đo: object `Warrior` là một object chứa field kế thừa và riêng. Gọi method kế thừa nhanh như method khai báo trong chính class.

Chi phí là phụ thuộc: subclass dựa vào chi tiết superclass, đổi `GameCharacter` có thể ảnh hưởng mọi subclass. Chuỗi sâu (A extends B extends C extends D) khó đọc vì phải mở mọi cấp mới biết object làm được gì. Ưu tiên cây nông.

## [common-mistakes] Lỗi thường gặp

- Dùng `extends` chỉ để tái dùng code khi IS-A sai, như `Stack` extends `ArrayList`. Subclass mở thao tác phá quy tắc riêng.
- Bỏ `super(...)` khi superclass không có constructor không tham số. Subclass không biên dịch.
- Đặt `super(...)` sau câu khác. Phải đứng đầu.
- Mong dùng `w.armor` qua biến `GameCharacter`. Biến lớp cha chỉ thấy thành viên lớp cha.
- Xây cây dài cho khác biệt nhỏ. Field hoặc tham số thường đủ.

## [edge-cases] Trường hợp biên

- Subclass không thêm field vẫn hợp lệ, hữu ích khi có overriding (ghi đè phương thức kế thừa) (OOP 9).
- `c instanceof Mage` là `false` khi `c` giữ chiến binh, `true` với `Mage`.
- `instanceof` trả `false` cho `null`, nên an toàn trước ép kiểu.
- Class chỉ extends một class; nhiều vai trò thì dùng interface (giao diện (hợp đồng phương thức)) (OOP 12).

## [worked-example] Ví dụ giải từng bước

**Đề bài.** Chọn mỗi cặp có nên inheritance không, rồi theo dõi mẫu.

1. `Warrior` là `GameCharacter`: đúng, dùng `extends` phù hợp.
2. `Sword` là `GameCharacter`: sai. Nhân vật có kiếm, đó là HAS-A (object composition).
3. `new Warrior("Bron", 120, 8)` chạy `super("Bron", 120)` trước, đặt `name`, `health`, rồi đặt `armor` là 8.
4. `w.describe()` kế thừa, in `Bron (120 hp)`; `m.describe()` in `Ilyra (70 hp)`.
5. `GameCharacter c = w;` thêm reference tới chiến binh. `c.name` là `Bron`.
6. `c instanceof Mage` là `false`, object là chiến binh.

**Đáp án.** In sáu dòng trong mẫu. Inheritance phù hợp khi IS-A đúng, phần chung ổn định.

## [check-your-understanding] Nắm vững kiến thức

Hãy đóng bài học và tự trả lời từng câu hỏi dưới đây bằng lời của mình, bằng cách nói thành tiếng hoặc viết vài dòng. Thử trả lời trước, rồi so sánh với phần Điểm đối chiếu. Nếu còn thiếu ý, hãy xem lại phần bài học được nhắc đến rồi thử lại. Đây là phần tự luyện: câu trả lời không được chấm điểm hay lưu lại.

1. `extends` cho subclass gì?
2. Nêu IS-A, áp dụng cho `Warrior`, `GameCharacter`.
3. Vì sao `super(name, health)` đứng đầu constructor `Warrior`?
4. Sau `GameCharacter c = w;`, viết `c.armor` được không, vì sao?
5. `c instanceof Mage` là gì khi `c` giữ chiến binh?
6. Nêu một vấn đề của chuỗi kế thừa dài.

### Điểm đối chiếu

Hãy thử trả lời trước rồi mới so sánh. Cách diễn đạt có thể khác; lập luận cần tương ứng.

1. Field, method superclass, có thể dùng và mở rộng (Thuật ngữ chính).
2. "Warrior là GameCharacter" đúng, nên inheritance phù hợp (Cách hiểu trực quan; Ví dụ giải từng bước).
3. Phần lớp cha phải tạo trước, Java yêu cầu lời gọi đứng đầu (Thuật ngữ chính; Lỗi thường gặp).
4. Không: qua biến `GameCharacter` chỉ có thành viên `GameCharacter`; `armor` thuộc `Warrior` (Lỗi thường gặp).
5. `false`, vì object là `Warrior` (Trường hợp biên; Ví dụ giải từng bước).
6. Phải đọc mọi cấp để biết object làm gì; đổi cấp cao có thể phá nhiều class (Chi phí và giới hạn).
