# Composition hay inheritance

## [objectives] Mục tiêu học tập

- Phân biệt IS-A (inheritance (kế thừa)) với HAS-A (composition (kết hợp đối tượng theo quan hệ có-một)).
- Cho nhân vật field (trường dữ liệu của đối tượng) `Weapon`, không tạo subclass (lớp con) cho mỗi vũ khí.
- Đổi hành vi object (đối tượng (gồm dữ liệu và hành vi)) lúc chạy bằng thay bộ phận giữ bên trong.
- Giải thích cây kế thừa sâu dễ vỡ.
- Áp dụng "ưu tiên composition" như hướng dẫn, không phải luật.

### Thuật ngữ chính

- **Composition.** Object giữ object khác làm field và dùng nó làm một phần việc; ví dụ nhân vật có vũ khí. Trong bài này, từ này mang nghĩa rộng là object composition hoặc delegation. Nghĩa UML chặt hơn, trong đó một tổng thể sở hữu độc quyền các thành phần, sẽ học ở OOP 15.
- **HAS-A.** Phép thử composition: nhân vật có vũ khí.
- **Delegation.** Chuyển yêu cầu cho object được giữ: `attack()` gọi `weapon.damage()`.
- **Strategy by field.** Chọn hành vi theo object field giữ, thay được lúc chạy.
- **Fragile base class.** Đổi superclass (lớp cha) làm hỏng subclass ngoài dự kiến tác giả.
- **Class explosion.** Tạo nhiều class (lớp (bản mô tả để tạo đối tượng)) cho mọi tổ hợp, như `SwordWarrior`, `BowWarrior`, `SwordMage`.
- **Prefer composition.** Ưu tiên HAS-A, dùng inheritance khi IS-A rõ ràng đúng và ổn định.
- **Dependency on an interface.** Giữ interface (giao diện (hợp đồng phương thức)) `Weapon`, không phải `Sword` cụ thể, để vũ khí nào cũng phù hợp.

## [problem-hook] Vấn đề mở đầu

Game muốn chiến binh, pháp sư mang kiếm hoặc cung, đổi vũ khí giữa trận. Inheritance tạo class mỗi tổ hợp: `SwordWarrior`, `BowWarrior`, `SwordMage`, `BowMage`. Đổi vũ khí phải thay object bằng object class khác, mỗi vũ khí mới thêm một class cho mỗi loại nhân vật.

Composition dùng một `GameCharacter` và field kiểu interface `Weapon`. Vũ khí là object khác, thay bằng một phép gán.

## [intuition] Cách hiểu trực quan

Người dùng công cụ, không phải một loại công cụ. Thợ mộc hôm nay cầm búa, mai cầm cưa. Kế thừa sẽ cần "HammerCarpenter", "SawCarpenter", đổi dụng cụ nghĩa là thành người khác.

Field giữ bộ phận, như `Weapon weapon`, là ổ cắm: nhân vật chỉ cần công cụ có `damage()`, không quan tâm loại nào.

## [when-to-use] Khi nào nên dùng

- Quan hệ "có" hoặc "dùng", không phải "là".
- Hành vi đổi lúc chương trình chạy.
- Tổ hợp đặc điểm tạo quá nhiều subclass.
- Bộ phận có thể chia sẻ, test riêng khỏi tổng thể.

## [template-code] Mã mẫu

```java
interface Weapon {
    int damage();
}

class Sword implements Weapon {
    public int damage() {
        return 10;
    }
}

class Bow implements Weapon {
    public int damage() {
        return 7;
    }
}

class GameCharacter {
    String name;
    Weapon weapon;

    GameCharacter(String name, Weapon weapon) {
        this.name = name;
        this.weapon = weapon;
    }

    int attack() {
        return weapon.damage();
    }

    void equip(Weapon weapon) {
        this.weapon = weapon;
    }
}

public class Main {
    public static void main(String[] args) {
        GameCharacter hero = new GameCharacter("Bron", new Sword());
        System.out.println(hero.attack());
        hero.equip(new Bow());
        System.out.println(hero.attack());
    }
}
```

Kết quả:

```text
10
7
```

`GameCharacter` có field `Weapon`. `attack()` chuyển cho vũ khí: `weapon.damage()`. `equip(new Bow())` thay field, cùng nhân vật sau đánh 7. `Sword`, `Bow` là hai class nhỏ implements interface `Weapon` từ OOP 12.

## [complexity] Chi phí và giới hạn

Delegation thêm một lời gọi method (phương thức), không đáng kể. Composition thêm vài dòng so kế thừa: field, tham số constructor (hàm khởi tạo), method chuyển tiếp.

Đổi lại linh hoạt: `n` class, `m` vũ khí có thể cần tới `n × m` class theo kế thừa; composition cần `n + m`. Bộ phận thay được: test truyền vũ khí giả.

## [common-mistakes] Lỗi thường gặp

- Kế thừa để bớt gõ khi IS-A sai.
- Giữ class cụ thể (`Sword weapon`) thay interface (`Weapon weapon`) cho mọi vũ khí.
- Quên gán field: vũ khí `null` làm `attack()` ném `NullPointerException`.
- Lộ object bên trong để code ngoài đổi sau lưng chủ.
- Hiểu "ưu tiên composition" là "không kế thừa bao giờ". IS-A ổn định, chung state vẫn phù hợp kế thừa.

## [edge-cases] Trường hợp biên

- `equip(null)` lưu `null`, `attack()` tiếp ném lỗi. Class thật sẽ từ chối `null` (OOP 5).
- Hai nhân vật có thể chung vũ khí, đổi vũ khí cả hai thấy (aliasing, OOP 6).
- Vũ khí có thể giữ object khác, như bùa.
- Cùng field `Weapon` dùng cho chiến binh, pháp sư, quái vật không cần subclass mới.

## [worked-example] Ví dụ giải từng bước

**Đề bài.** Đếm class cho 3 loại nhân vật, 4 vũ khí, có và không composition.

1. Kế thừa: mỗi tổ hợp một class, 3 × 4 = 12; vũ khí mới thêm 3.
2. Composition: 3 class nhân vật (hoặc một) cộng 4 vũ khí = 7; vũ khí mới thêm 1.
3. Mẫu: hero bắt đầu với `Sword`, `attack()` trả `weapon.damage()` = 10.
4. `equip(new Bow())` gán object mới cho field. `attack()` tiếp trả 7.

**Đáp án.** Composition: 7 class thay 12, đổi vũ khí lúc chạy được. In `10` rồi `7`.

## [check-your-understanding] Nắm vững kiến thức

Hãy đóng bài học và tự trả lời từng câu hỏi dưới đây bằng lời của mình, bằng cách nói thành tiếng hoặc viết vài dòng. Thử trả lời trước, rồi so sánh với phần Điểm đối chiếu. Nếu còn thiếu ý, hãy xem lại phần bài học được nhắc đến rồi thử lại. Đây là phần tự luyện: câu trả lời không được chấm điểm hay lưu lại.

1. IS-A khác HAS-A thế nào?
2. Vì sao `attack()` trả khác trước/sau `equip`?
3. Vì sao field kiểu `Weapon`, không `Sword`?
4. 3 loại nhân vật, 4 vũ khí cần bao nhiêu class theo kế thừa, composition?
5. Fragile base class là gì?
6. Nêu trường hợp kế thừa vẫn đúng.

### Điểm đối chiếu

Hãy thử trả lời trước rồi mới so sánh. Cách diễn đạt có thể khác; lập luận cần tương ứng.

1. IS-A: Warrior là GameCharacter (kế thừa). HAS-A: nhân vật có vũ khí (composition) (Thuật ngữ chính).
2. Field giữ object khác, `attack()` chuyển tới object đang giữ (Ví dụ giải từng bước).
3. Để mọi class implements `Weapon` dùng được (Thuật ngữ chính; Lỗi thường gặp).
4. 12 với kế thừa, 7 với composition (Ví dụ giải từng bước).
5. Thay superclass làm hỏng subclass ngoài dự kiến tác giả (Thuật ngữ chính).
6. IS-A rõ đúng, phần chung ổn định, subclass chung state và code (Lỗi thường gặp; OOP 8).
