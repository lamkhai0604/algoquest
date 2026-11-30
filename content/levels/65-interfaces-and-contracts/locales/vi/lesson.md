# Interface và hợp đồng

## [objectives] Mục tiêu học tập

- Khai báo `interface` như hợp đồng gồm các chữ ký method (dạng dùng trong khóa này; Java còn cho phép default method, không học ở đây).
- Triển khai một hoặc nhiều interface (giao diện (hợp đồng phương thức)) trong class (lớp (bản mô tả để tạo đối tượng)) bằng `implements`.
- Dùng kiểu interface cho biến, mảng hoặc tham số.
- Giải thích vì sao class implements nhiều interface nhưng extends một class.
- Chọn interface hay abstract class (lớp trừu tượng).

### Thuật ngữ chính

- **Interface.** Danh sách có tên các chữ ký method class cam kết cung cấp. Trong khóa này chỉ chứa chữ ký; không bao giờ có instance field.
- **`implements`.** Từ khóa class dùng để cam kết cung cấp mọi method interface.
- **Contract.** Điều bên gọi dựa vào: tên method, tham số, ý nghĩa. Interface nêu, class thực hiện.
- **Implementation.** Code class cung cấp thân mỗi method interface.
- **Interface type.** Tên interface làm kiểu biến, như `Healer h`, giữ được object (đối tượng (gồm dữ liệu và hành vi)) của mọi class implements nó.
- **Capability.** Khả năng như hồi máu, bay. Interface thích hợp đặt tên khả năng.
- **Multiple interfaces.** Class implements nhiều interface: `implements Flyer, Healer`.
- **`public`.** Các abstract method của interface được dùng ở đây là public, nên class phải khai báo method triển khai là `public`.

## [problem-hook] Vấn đề mở đầu

Vài nhân vật hồi máu được: giáo sĩ và sư tử đầu chim hồi ít máu. Không quan hệ IS-A với nhau, sư tử đầu chim đã extends loại khác. Game muốn một vòng "mọi người hồi máu cho anh hùng bị thương", không cần biết họ là gì.

Interface diễn đạt: `Healer` nói "có method `heal(target)`", class nào cũng cam kết được. Vòng dùng kiểu `Healer`, không biết gì khác về object.

## [intuition] Cách hiểu trực quan

Ổ điện là hợp đồng: hai lỗ có hình, điện áp nhất định. Thiết bị có phích khớp đều dùng được, đèn hay sạc điện thoại. Ổ không quan tâm thiết bị là gì, thiết bị không quan tâm tường nào.

Interface là hình ổ, class là thiết bị. Thiết bị cần hai loại nguồn có hai phích: class implements hai interface.

## [when-to-use] Khi nào nên dùng

- Class không liên quan cần cùng thao tác (hồi máu, bay, lưu).
- Class có superclass (lớp cha), cần vai trò nữa.
- Muốn code phụ thuộc khả năng object, không phải bản chất nó.
- Muốn hợp đồng nhỏ, rõ, dễ thay trong test (OOP 20).

## [template-code] Mã mẫu

```java
interface Healer {
    int heal(GameCharacter target);
}

interface Flyer {
    String altitude();
}

abstract class GameCharacter {
    String name;
    int health;

    GameCharacter(String name, int health) {
        this.name = name;
        this.health = health;
    }
}

class Cleric extends GameCharacter implements Healer {
    Cleric(String name) {
        super(name, 80);
    }

    @Override
    public int heal(GameCharacter target) {
        target.health = target.health + 25;
        return target.health;
    }
}

class Griffin extends GameCharacter implements Flyer, Healer {
    Griffin(String name) {
        super(name, 100);
    }

    @Override
    public String altitude() {
        return "high";
    }

    @Override
    public int heal(GameCharacter target) {
        target.health = target.health + 5;
        return target.health;
    }
}

public class Main {
    public static void main(String[] args) {
        Cleric cleric = new Cleric("Mira");
        Griffin griffin = new Griffin("Aero");
        Healer[] healers = { cleric, griffin };
        GameCharacter hurt = new Cleric("Tom");
        hurt.health = 10;
        for (Healer h : healers) {
            System.out.println(h.heal(hurt));
        }
        Flyer f = griffin;
        System.out.println(f.altitude());
    }
}
```

Kết quả:

```text
35
40
high
```

`Cleric`, `Griffin` cùng implements `Healer`, vào mảng `Healer[]` được. Vòng gọi `h.heal(hurt)`, mỗi object chạy method riêng: giáo sĩ thêm 25 (10 thành 35), sư tử đầu chim thêm 5 (35 thành 40). `Griffin` cũng implements `Flyer`; qua biến `Flyer` chỉ có `altitude()`.

## [complexity] Chi phí và giới hạn

Lời gọi qua kiểu interface chọn lúc chạy như method ghi đè, thời gian hằng số. Implements nhiều interface không tốn thêm gì.

Chi phí thiết kế: hợp đồng khó đổi khi nhiều class triển khai, vì mỗi bản phải đổi. Giữ interface nhỏ, một khả năng, đặt tên theo nhu cầu bên gọi.

## [common-mistakes] Lỗi thường gặp

- Quên `public` ở method triển khai. Các method interface dùng trong bài này là public, class không được giảm quyền truy cập nên code không biên dịch.
- Thêm instance field vào interface. Khai báo hành vi, không phải state.
- Concrete class chỉ triển khai một phần method của interface. Concrete class phải cung cấp tất cả, tự triển khai hoặc kế thừa từ superclass; abstract class có thể để subclass triển khai phần còn lại.
- Một interface lớn làm mọi thứ. Bên gọi phụ thuộc method không dùng.
- Dùng interface khi abstract class có state chung sẽ loại code trùng.

## [edge-cases] Trường hợp biên

- Class vừa implements vừa extends: `Cleric extends GameCharacter implements Healer`.
- Biến kiểu interface có thể `null`, gọi qua đó ném `NullPointerException`.
- `healers[1] instanceof Flyer` là `true` với sư tử đầu chim vì class implements cả hai.
- Interface extends interface khác được.

## [worked-example] Ví dụ giải từng bước

**Đề bài.** Theo dõi vòng hồi máu.

1. `hurt` là `Cleric` tên Tom, `health = 10`.
2. Phần tử đầu: `cleric.heal(hurt)` thêm 25, máu 35, trả 35.
3. Phần tử sau: `griffin.heal(hurt)` thêm 5, máu 40, trả 40.
4. `Flyer f = griffin;` hợp lệ vì implements `Flyer`; `f.altitude()` trả `high`.

**Đáp án.** `35`, `40`, `high`. Vòng chỉ dùng kiểu `Healer`; vai trò thứ hai (`Flyer`) dùng qua biến khác.

## [check-your-understanding] Nắm vững kiến thức

Hãy đóng bài học và tự trả lời từng câu hỏi dưới đây bằng lời của mình, bằng cách nói thành tiếng hoặc viết vài dòng. Thử trả lời trước, rồi so sánh với phần Điểm đối chiếu. Nếu còn thiếu ý, hãy xem lại phần bài học được nhắc đến rồi thử lại. Đây là phần tự luyện: câu trả lời không được chấm điểm hay lưu lại.

1. Interface chứa gì, không chứa gì?
2. Class viết `implements Healer` cam kết gì?
3. Vì sao implements nhiều interface nhưng chỉ extends một class?
4. Vì sao `heal` trong `Cleric` phải `public`?
5. Vì sao `Cleric`, `Griffin` chung mảng được?
6. Khi nào chọn abstract class thay interface?

### Điểm đối chiếu

Hãy thử trả lời trước rồi mới so sánh. Cách diễn đạt có thể khác; lập luận cần tương ứng.

1. Chữ ký method (hợp đồng), không instance field, không state object (Thuật ngữ chính; Lỗi thường gặp).
2. Cung cấp thân mọi method interface (Thuật ngữ chính).
3. Extends class nhận state, code, hai cha có thể xung đột; interface chỉ cam kết hành vi (Thuật ngữ chính; Cách hiểu trực quan).
4. Method interface public, triển khai không được giảm quyền truy cập (Thuật ngữ chính; Lỗi thường gặp).
5. Cùng implements `Healer`, kiểu mảng `Healer` (Mã mẫu).
6. Gốc có state chung, code hoàn chỉnh hoặc thứ tự bước cố định (Chi phí và giới hạn; bài abstract class).
