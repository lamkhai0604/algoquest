# Tập hợp object, vòng đời và Game Character Simulator

## [objectives] Mục tiêu học tập

- Giữ nhiều object (đối tượng (gồm dữ liệu và hành vi)) trong `List<GameCharacter>`, dùng `add`, `get`, `size`, `remove`.
- Duyệt danh sách bằng for-each và chỉ số.
- Xóa an toàn bằng vòng chỉ số đi lùi.
- Mô tả đời object từ `new` tới không còn truy cập được.
- Kết hợp inheritance (kế thừa), interface (giao diện (hợp đồng phương thức)), polymorphism (đa hình), collection trong mô phỏng nhỏ.

### Thuật ngữ chính

- **List (danh sách có thứ tự, có thể thêm và xóa phần tử).** Tập hợp có thứ tự, lớn/nhỏ dần. `ArrayList` là triển khai thông thường.
- **`List<GameCharacter>`.** Danh sách phần tử là reference (tham chiếu (giá trị dùng để tìm đến đối tượng)) `GameCharacter`. Trong ngoặc nhọn là kiểu phần tử.
- **Index.** Vị trí bắt đầu 0. `party.get(0)` là phần tử đầu.
- **For-each loop.** `for (GameCharacter c : party)` thăm mọi phần tử theo thứ tự, không dùng chỉ số.
- **Lifecycle.** Các giai đoạn: tạo bằng `new`, sử dụng, không còn truy cập được.
- **Reachable.** Object còn truy cập được nếu có thể đi tới nó từ biến của method đang chạy, static field hoặc một object reachable khác. Reference chỉ được giữ bởi một object không reachable thì không được tính.
- **Garbage collection.** Java có thể thu hồi bộ nhớ của object không còn reachable vào thời điểm Java tự chọn. Bạn không tự xóa object.
- **Simulation.** Chương trình mô phỏng tình huống từng bước. Mô phỏng game ở đây chạy Java thông thường, chỉ mô phỏng quy tắc đã viết.

## [problem-hook] Vấn đề mở đầu

Trận chiến có số nhân vật thay đổi: anh hùng tham gia, quái chết rời đi. Mảng kích thước cố định không thu nhỏ được. Cần collection lớn/nhỏ dần vẫn dùng polymorphism OOP 10.

`List<GameCharacter>` giữ reference tới object mọi subclass (lớp con). Xóa nhân vật chết chỉ một lời gọi, nhưng xóa trong for-each phá vòng, nên bài chỉ cách an toàn. Cuối module là mô phỏng anh hùng/quái chiến tới khi một bên hết.

## [intuition] Cách hiểu trực quan

Danh sách khách dự tiệc: thêm tên khi nhận lời, gạch tên khi hủy. Gạch không khiến người đó biến mất; chỉ chủ tiệc không còn biết họ. Nếu không ai khác biết, họ ra khỏi thế giới chủ tiệc.

Danh sách giữ reference tương tự. Xóa reference không hủy object, nhưng không còn reference ở đâu nữa thì không dùng object được, Java dọn bộ nhớ sau.

## [when-to-use] Khi nào nên dùng

- Số object đổi lúc chạy.
- Cần xử lý nhóm cùng cách (polymorphism).
- Muốn thêm/xóa không tự viết code dịch phần tử.
- Cần giữ thứ tự thêm object.

## [template-code] Mã mẫu

```java
import java.util.ArrayList;
import java.util.List;

class GameCharacter {
    String name;
    int health;

    GameCharacter(String name, int health) {
        this.name = name;
        this.health = health;
    }

    boolean isAlive() {
        return health > 0;
    }

    void takeDamage(int amount) {
        health = Math.max(0, health - amount);
    }
}

public class Main {
    public static void main(String[] args) {
        List<GameCharacter> party = new ArrayList<>();
        party.add(new GameCharacter("Bron", 30));
        party.add(new GameCharacter("Sera", 15));
        party.add(new GameCharacter("Ilyra", 40));
        System.out.println(party.size());
        for (GameCharacter c : party) {
            c.takeDamage(20);
        }
        for (int i = party.size() - 1; i >= 0; i--) {
            if (!party.get(i).isAlive()) {
                party.remove(i);
            }
        }
        System.out.println(party.size());
        for (GameCharacter c : party) {
            System.out.println(c.name + " " + c.health);
        }
    }
}
```

Kết quả:

```text
3
2
Bron 10
Ilyra 20
```

Thêm ba nhân vật, mỗi người nhận 20 sát thương. Sera có 15 máu nên chết. Vòng sau đi từ chỉ số cuối về đầu, xóa `party.get(i)` không dịch phần tử chưa thăm. Còn hai nhân vật.

## [complexity] Chi phí và giới hạn

`get(i)` mất thời gian hằng số, còn `add` ở cuối có thời gian hằng số khấu hao (thỉnh thoảng một lần `add` phải mở rộng vùng nhớ bên trong nên lâu hơn, nhưng tính trung bình trên nhiều lần thêm thì chi phí mỗi lần vẫn hằng số). `remove(i)` mất thời gian tỷ lệ với số phần tử phía sau vì chúng phải dịch trái. Vòng `n` phần tử kèm xóa tốn tối đa khoảng `n²` bước trường hợp xấu nhất, ổn cho đội nhỏ, tệ cho triệu phần tử.

Java giải phóng bộ nhớ: reference cuối tới object đã xóa mất đi thì object không còn truy cập được, bộ nhớ có thể dùng lại. Không có `delete`.

## [common-mistakes] Lỗi thường gặp

- Xóa khỏi danh sách trong vòng for-each. Java thường ném `ConcurrentModificationException`, nhưng đôi khi (chẳng hạn khi xóa phần tử áp chót) âm thầm bỏ qua phần tử. Hãy duyệt lùi bằng chỉ số hoặc dùng `removeIf`.
- Xóa khi duyệt tới mà không chỉnh `i`: bỏ qua phần tử sau chỗ xóa.
- Chỉ số không tồn tại: `get(3)` trên danh sách ba phần tử ném `IndexOutOfBoundsException`.
- Tin `remove` hủy object. Biến khác có thể còn tham chiếu.
- Dùng `==` tìm theo nội dung. So tên bằng `.equals()` (OOP 6).

## [edge-cases] Trường hợp biên

- Rỗng: `size()` là 0, vòng không chạy, `get(0)` ném lỗi.
- Hai mục có thể cùng tham chiếu một object (aliasing).
- `remove(i)` trả phần tử xóa, giữ vào biến được.
- `ArrayList` cho thêm `null`, gọi method (phương thức) trên đó sau gây lỗi.

## [worked-example] Ví dụ giải từng bước

**Đề bài.** Theo mẫu rồi chạy mô phỏng.

1. Sau ba `add`: Bron 30, Sera 15, Ilyra 40; `size()` là 3.
2. Mỗi người nhận 20: Bron 10, Sera 0 (máu không dưới 0 nhờ `Math.max`), Ilyra 20.
3. Vòng lùi: `i = 2` Ilyra sống; `i = 1` Sera chết, xóa chỉ số 1; `i = 0` Bron sống. `size()` là 2.

Mô phỏng milestone:

```java
import java.util.ArrayList;
import java.util.List;

interface Healer {
    int heal(GameCharacter target);
}

abstract class GameCharacter {
    private final String name;
    private int health;

    GameCharacter(String name, int health) {
        this.name = name;
        this.health = health;
    }

    String getName() {
        return name;
    }

    int getHealth() {
        return health;
    }

    boolean isAlive() {
        return health > 0;
    }

    void takeDamage(int amount) {
        health = Math.max(0, health - amount);
    }

    void restore(int amount) {
        if (isAlive()) {
            health = health + amount;
        }
    }

    abstract int attack();
}

class Warrior extends GameCharacter {
    Warrior(String name) {
        super(name, 100);
    }

    @Override
    int attack() {
        return 12;
    }
}

class Mage extends GameCharacter {
    Mage(String name) {
        super(name, 60);
    }

    @Override
    int attack() {
        return 18;
    }
}

class Cleric extends GameCharacter implements Healer {
    Cleric(String name) {
        super(name, 70);
    }

    @Override
    int attack() {
        return 6;
    }

    @Override
    public int heal(GameCharacter target) {
        target.restore(20);
        return target.getHealth();
    }
}

class Monster extends GameCharacter {
    private final int power;

    Monster(String name, int health, int power) {
        super(name, health);
        this.power = power;
    }

    @Override
    int attack() {
        return power;
    }
}

public class Main {
    static GameCharacter firstAlive(List<GameCharacter> side) {
        for (GameCharacter c : side) {
            if (c.isAlive()) {
                return c;
            }
        }
        return null;
    }

    static int countAlive(List<GameCharacter> side) {
        int count = 0;
        for (GameCharacter c : side) {
            if (c.isAlive()) {
                count = count + 1;
            }
        }
        return count;
    }

    public static void main(String[] args) {
        List<GameCharacter> heroes = new ArrayList<>();
        heroes.add(new Warrior("Bron"));
        heroes.add(new Mage("Ilyra"));
        Cleric cleric = new Cleric("Mira");
        heroes.add(cleric);
        List<GameCharacter> monsters = new ArrayList<>();
        monsters.add(new Monster("Goblin", 40, 9));
        monsters.add(new Monster("Ogre", 90, 20));

        int round = 1;
        while (firstAlive(heroes) != null && firstAlive(monsters) != null) {
            for (GameCharacter hero : heroes) {
                GameCharacter target = firstAlive(monsters);
                if (hero.isAlive() && target != null) {
                    target.takeDamage(hero.attack());
                }
            }
            for (GameCharacter monster : monsters) {
                GameCharacter target = firstAlive(heroes);
                if (monster.isAlive() && target != null) {
                    target.takeDamage(monster.attack());
                }
            }
            if (cleric.isAlive() && firstAlive(heroes) != null) {
                cleric.heal(firstAlive(heroes));
            }
            System.out.println("Round " + round + ": " + countAlive(heroes) + " heroes, "
                + countAlive(monsters) + " monsters");
            round = round + 1;
        }
        System.out.println(firstAlive(heroes) == null ? "Monsters win" : "Heroes win");
    }
}
```

Kết quả:

```text
Round 1: 3 heroes, 2 monsters
Round 2: 3 heroes, 1 monsters
Round 3: 3 heroes, 1 monsters
Round 4: 3 heroes, 0 monsters
Heroes win
```

Abstract class (lớp trừu tượng) giữ state private, quy tắc; `Cleric` implements `Healer`; anh hùng/quái trong danh sách; mỗi vòng anh hùng sống đánh quái sống đầu, quái đánh anh hùng sống đầu, giáo sĩ hồi máu. Đây là chương trình Java thông thường theo quy tắc viết trong nó; đầu ra do code tạo, không dự đoán game thực nào.

**Đáp án.** `3`, `2`, `Bron 10`, `Ilyra 20` cho ví dụ danh sách; anh hùng thắng sau bốn vòng mô phỏng.

## [check-your-understanding] Nắm vững kiến thức

Hãy đóng bài học và tự trả lời từng câu hỏi dưới đây bằng lời của mình, bằng cách nói thành tiếng hoặc viết vài dòng. Thử trả lời trước, rồi so sánh với phần Điểm đối chiếu. Nếu còn thiếu ý, hãy xem lại phần bài học được nhắc đến rồi thử lại. Đây là phần tự luyện: câu trả lời không được chấm điểm hay lưu lại.

1. `List<GameCharacter>` là kiểu gì, giữ được gì?
2. Vì sao vòng xóa đi từ cuối về đầu?
3. `remove(i)` làm gì với phần tử và các phần tử sau?
4. Xóa object khỏi danh sách, không gì khác tham chiếu, thì sao?
5. Phần nào mô phỏng dùng polymorphism, phần nào interface?
6. Vì sao dùng `firstAlive(...)`, không xóa nhân vật chết trong vòng?

### Điểm đối chiếu

Hãy thử trả lời trước rồi mới so sánh. Cách diễn đạt có thể khác; lập luận cần tương ứng.

1. Danh sách reference `GameCharacter`, giữ được mọi object subclass (Thuật ngữ chính).
2. Xóa dịch phần tử sau sang trái; đi lùi thì phần tử chưa thăm không di chuyển (Mã mẫu; Lỗi thường gặp).
3. Xóa và trả phần tử, phần tử sau dịch trái một vị trí (Chi phí và giới hạn; Trường hợp biên).
4. Không còn truy cập được, Java giải phóng sau, không xóa thủ công (Thuật ngữ chính; Cách hiểu trực quan).
5. `attack()` chọn theo class (lớp (bản mô tả để tạo đối tượng)) thực tế (polymorphism), `Cleric` dùng `Healer` (interface) (Ví dụ giải từng bước).
6. Giữ nhân vật chết trong danh sách giúp vòng đơn giản, không xóa khi duyệt (Ví dụ giải từng bước; Lỗi thường gặp).
