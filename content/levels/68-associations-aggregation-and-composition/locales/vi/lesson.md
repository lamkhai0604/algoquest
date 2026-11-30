# Association, aggregation và composition

## [objectives] Mục tiêu học tập

- Mô tả ba cách các đối tượng liên hệ: association (liên kết giữa các đối tượng), aggregation (tập hợp các đối tượng tồn tại độc lập) và composition (sở hữu độc quyền các thành phần theo UML).
- Dựa vào vòng đời của thành phần để phân biệt aggregation với composition.
- Viết một lớp giữ danh sách các đối tượng khác mà nó không sở hữu (aggregation).
- Viết một lớp tự tạo và sở hữu các thành phần (composition).
- Dự đoán điều gì xảy ra với thành phần khi đối tượng tổng thể không còn được dùng.

### Thuật ngữ chính

- **Association.** Một đối tượng biết hoặc dùng đối tượng khác, chẳng hạn thành viên mượn sách. Đây là quan hệ tổng quát.
- **Aggregation.** Đối tượng tổng thể có những thành phần có thể tồn tại độc lập và được dùng chung, chẳng hạn cầu thủ trong các đội.
- **Composition (sở hữu độc quyền theo nghĩa UML).** Một tổng thể sở hữu độc quyền các thành phần: tự tạo chúng, không chia sẻ chúng, và chúng không có ý nghĩa khi thiếu tổng thể, chẳng hạn các dòng hàng của đơn hàng. Đây là nghĩa UML chặt hơn (composite aggregation); ở OOP 13, cùng từ này có nghĩa rộng hơn: một object giữ object khác làm field và ủy quyền công việc cho nó. Việc tạo thành phần bên trong tổng thể thường là dấu hiệu sở hữu, nhưng ownership là quy tắc thiết kế do bạn ghi ra và thực thi, Java không kiểm tra điều đó.
- **Lifetime (vòng đời).** Khoảng thời gian một đối tượng tồn tại. So sánh vòng đời của thành phần và tổng thể giúp phân biệt aggregation với composition.
- **Multiplicity (số lượng liên kết).** Mỗi phía của quan hệ có thể có bao nhiêu đối tượng: một, nhiều (`0..*`), v.v.
- **Ownership (quyền sở hữu).** Tổng thể chịu trách nhiệm tạo và quản lý thành phần; mã bên ngoài không giữ tham chiếu tới chúng.
- **Navigability (hướng truy cập).** Phía nào giữ tham chiếu. Một `Team` biết các đối tượng `Player` của mình; một `Player` không nhất thiết biết các đội của mình.
- **Shared part (thành phần dùng chung).** Thành phần được nhiều tổng thể tham chiếu tới. Nếu có chia sẻ thì quan hệ không phải composition.

## [problem-hook] Vấn đề mở đầu

Một chương trình thể thao quản lý đội và cầu thủ. Một cầu thủ có thể ở hai đội, và khi một đội giải thể, cầu thủ vẫn tồn tại. Một cửa hàng trực tuyến quản lý đơn hàng và các dòng hàng. Một dòng hàng không có ý nghĩa nếu thiếu đơn hàng; khi xóa đơn hàng, các dòng hàng cũng đi theo.

Trong mã, cả hai đều là quan hệ “có-một”: một trường giữ các đối tượng khác, nên trông giống nhau trong Java. Khác biệt nằm ở quyết định thiết kế về vòng đời và việc dùng chung. Ghi rõ điều đó sẽ ảnh hưởng đến cách tạo thành phần, ai được giữ tham chiếu tới chúng và cần dọn dẹp những gì.

## [intuition] Cách hiểu trực quan

Một thẻ thư viện giữ danh sách sách đã mượn: sách tồn tại độc lập và sẽ được trả về kệ, nên thẻ chỉ tập hợp chúng theo aggregation. Một cuốn sách có các trang: xé bỏ cuốn sách thì các trang cũng mất đi, không ai khác dùng các trang đó, nên sách được tạo thành từ các trang theo composition.

Câu hỏi nhanh là: “Nếu tổng thể biến mất, thành phần có nên biến mất theo không?” Java không tự động hủy thành phần; một thành phần “biến mất” khi không còn reference còn sống nào tới nó, nên thiết kế phải ngăn reference rò rỉ ra ngoài. Có: composition. Không: aggregation hoặc association thông thường.

## [when-to-use] Khi nào nên dùng

- Cần chọn cách tạo một trường giữ các đối tượng khác và ai khác được giữ tham chiếu tới chúng.
- Yêu cầu có các từ “thuộc về” hoặc “được tạo thành từ” (composition).
- Yêu cầu có từ “có” hoặc “ở trong”, và thành phần tồn tại độc lập (aggregation).
- Muốn ghi lại thiết kế để đồng đội biết lớp nào chịu trách nhiệm về thành phần.

## [template-code] Mã mẫu

```java
import java.util.ArrayList;
import java.util.List;

class Player {
    private final String name;

    Player(String name) {
        this.name = name;
    }

    String getName() {
        return name;
    }
}

class Team {
    private final String name;
    private final List<Player> players = new ArrayList<>();

    Team(String name) {
        this.name = name;
    }

    void add(Player player) {
        players.add(player);
    }

    int size() {
        return players.size();
    }
}

class OrderLine {
    private final String item;
    private final int quantity;
    private final long unitCents;

    OrderLine(String item, int quantity, long unitCents) {
        this.item = item;
        this.quantity = quantity;
        this.unitCents = unitCents;
    }

    long totalCents() {
        return quantity * unitCents;
    }
}

class Order {
    private final List<OrderLine> lines = new ArrayList<>();

    void addLine(String item, int quantity, long unitCents) {
        lines.add(new OrderLine(item, quantity, unitCents));
    }

    long totalCents() {
        long total = 0;
        for (OrderLine line : lines) {
            total = total + line.totalCents();
        }
        return total;
    }
}

public class Main {
    public static void main(String[] args) {
        Player mai = new Player("Mai");
        Team reds = new Team("Reds");
        Team blues = new Team("Blues");
        reds.add(mai);
        blues.add(mai);
        reds = null;
        System.out.println(blues.size() + " " + mai.getName());

        Order order = new Order();
        order.addLine("pen", 3, 150);
        order.addLine("book", 1, 1200);
        System.out.println(order.totalCents());
    }
}
```

Đầu ra:

```text
1 Mai
1650
```

`Team` dùng aggregation với cầu thủ: cầu thủ được tạo ở ngoài và truyền vào qua `add`; cùng một `mai` ở trong hai đội. Sau `reds = null`, `blues` vẫn có cô ấy. `Order` dùng composition với các dòng hàng: `addLine` tạo từng `OrderLine` bên trong đơn hàng, và không có mã bên ngoài giữ tham chiếu tới nó. Tổng là 3 × 150 + 1 × 1200 = 1650 cent.

## [complexity] Chi phí và giới hạn

Bản thân quan hệ không thêm chi phí thời gian: trường trỏ tới đối tượng khác là một tham chiếu, và danh sách `n` thành phần dùng bộ nhớ tỷ lệ với `n`. Duyệt các thành phần mất thời gian tỷ lệ với `n`.

Chi phí nằm ở việc suy luận. Với aggregation, thay đổi một thành phần dùng chung (tên cầu thủ) sẽ hiện ở mọi đội giữ thành phần đó, như trong OOP 6. Với composition, tổng thể chỉ nên trả ra giá trị hoặc bản sao, để không ai tự ý thay đổi thành phần bên trong.

## [common-mistakes] Lỗi thường gặp

- Coi mọi quan hệ có-một là composition. Nếu thành phần được dùng chung thì composition không phù hợp, vì xóa một tổng thể không được xóa luôn thành phần.
- Để thành phần thuộc composition lọt ra ngoài: phương thức trả về danh sách nội bộ cho phép mã bên ngoài thay đổi thành phần.
- Tạo thành phần ở ngoài rồi truyền vào trong khi tổng thể phải sở hữu nó. Hai tổng thể có thể vô tình dùng chung thành phần đó.
- Nghĩ rằng `reds = null` xóa `mai`. Đội còn lại vẫn tham chiếu tới cô ấy.
- Vẽ sơ đồ trước rồi viết mã sau mà không kiểm tra vòng đời. Mã quyết định điều thực sự xảy ra.

## [edge-cases] Trường hợp biên

- Một thành phần ở trong hai tổng thể (cầu thủ ở hai đội) là aggregation, không phải composition.
- Tổng thể rỗng (đơn hàng chưa có dòng hàng) được phép tồn tại và có tổng là `0`.
- Composition có thể giữ một danh sách ban đầu rỗng rồi được điền qua các phương thức của chính tổng thể.
- Tổng thể có thể giữ cùng một thành phần hai lần; khi đó danh sách chứa cùng tham chiếu hai lần.

## [worked-example] Ví dụ giải từng bước

**Bài toán.** Chọn quan hệ cho từng cặp và lần theo chương trình mẫu.

1. Team và Player: cầu thủ tồn tại không cần đội và có thể ở nhiều đội: aggregation.
2. Order và OrderLine: dòng hàng không có ý nghĩa nếu thiếu đơn hàng và do đơn hàng tạo ra: composition.
3. Member và Book (được mượn): thành viên biết cuốn sách trong một thời gian: association.
4. Trong `main`, `mai` được thêm vào `reds` và `blues`. Gán `reds = null` bỏ một tham chiếu tới đội; `blues` vẫn có một phần tử và `mai` vẫn tồn tại, nên chương trình in `1 Mai`.
5. Đơn hàng giữ hai dòng: 3 × 150 = 450 và 1 × 1200 = 1200, nên `totalCents()` là 1650.

**Đáp án.** `1 Mai` và `1650`. Aggregation cho phép thành phần sống lâu hơn tổng thể; composition gắn vòng đời của chúng với nhau.

## [check-your-understanding] Nắm vững kiến thức

Hãy đóng bài học và tự trả lời từng câu hỏi dưới đây bằng lời của mình, bằng cách nói thành tiếng hoặc viết vài dòng. Thử trả lời trước, rồi so sánh với phần Điểm đối chiếu. Nếu còn thiếu ý, hãy xem lại phần bài học được nhắc đến rồi thử lại. Đây là phần tự luyện: câu trả lời không được chấm điểm hay lưu lại.

1. Câu hỏi nào giúp phân biệt composition với aggregation?
2. Vì sao quan hệ giữa đội và cầu thủ là aggregation?
3. Vì sao quan hệ giữa đơn hàng và các dòng hàng là composition?
4. Trong mã mẫu, vì sao `blues.size()` vẫn là 1 sau `reds = null`?
5. Điều gì không ổn nếu đơn hàng trả danh sách dòng hàng nội bộ cho mã bên ngoài?
6. Thành viên mượn sách có phải composition không? Giải thích.

### Điểm đối chiếu

Hãy thử trả lời trước rồi mới so sánh. Cách diễn đạt có thể khác; lập luận cần tương ứng.

1. Thành phần có nên biến mất khi tổng thể biến mất không, và bên khác có được dùng chung nó không? (Cách hiểu trực quan; Thuật ngữ chính).
2. Cầu thủ tồn tại độc lập với đội và có thể ở nhiều đội (Ví dụ giải từng bước).
3. Dòng hàng không có ý nghĩa nếu thiếu đơn hàng; chỉ đơn hàng tạo và giữ nó (Ví dụ giải từng bước; Mã mẫu).
4. `reds = null` chỉ bỏ một tham chiếu tới đội; cầu thủ và đội còn lại không đổi (Ví dụ giải từng bước).
5. Mã bên ngoài có thể tự ý sửa hoặc xóa dòng hàng, khiến đơn hàng không đảm bảo được tổng tiền (Lỗi thường gặp).
6. Không. Thành viên và sách tồn tại riêng, chỉ biết nhau trong một thời gian; đó là association (Ví dụ giải từng bước).
