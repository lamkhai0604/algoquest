# Mẫu State

## [objectives] Mục tiêu học tập

- Nêu vấn đề mẫu State giải quyết: các phương thức đầy kiểm tra `if` trên trường trạng thái.
- Viết interface trạng thái và mỗi trạng thái một lớp, trong đó các phương thức hành động (`pay` và `ship`) trả về trạng thái kế tiếp.
- Để context giữ trạng thái hiện tại và chuyển tiếp lời gọi cho nó.
- Phân biệt State với Strategy: ai thay đổi đối tượng, và vì sao.

### Thuật ngữ chính

- **State pattern (mẫu trạng thái).** Mỗi trạng thái của đối tượng là một lớp. Đối tượng chuyển lời gọi phương thức cho đối tượng trạng thái hiện tại.
- **Context (ngữ cảnh).** Đối tượng có hành vi phụ thuộc trạng thái, ở đây là `Order`.
- **State object (đối tượng trạng thái).** Đối tượng đại diện cho một trạng thái, ở đây là `NewState`, `PaidState` và `ShippedState`.
- **Transition (chuyển trạng thái).** Bước đi từ trạng thái này sang trạng thái khác, như thanh toán một đơn mới.
- **Invalid transition (chuyển trạng thái không hợp lệ).** Hành động không được phép ở trạng thái hiện tại, như giao một đơn chưa thanh toán.
- **Behavioral pattern (mẫu hành vi).** Mẫu về cách các đối tượng chia việc và giao tiếp.

## [problem-hook] Vấn đề mở đầu

Đơn hàng có thể là mới, đã thanh toán hoặc đã giao. Với chuỗi `status`, mỗi phương thức bắt đầu bằng một chuỗi kiểm tra: `if (status.equals("NEW")) ... else if (status.equals("PAID")) ...`. Thêm trạng thái thứ tư nghĩa là sửa mọi phương thức, và một nhánh bị quên cho phép đơn chưa thanh toán được giao.

Với mẫu State, mỗi trạng thái là một lớp biết điều gì được phép ở trạng thái đó và trạng thái kế tiếp là gì. Đơn hàng chỉ hỏi trạng thái hiện tại của nó.

## [intuition] Cách hiểu trực quan

Đèn giao thông không kiểm tra "tôi đang màu gì?" trước mỗi hành động. Mỗi màu có hành vi riêng và quy tắc cho điều theo sau. Đỏ thì chờ; xanh thì cho xe đi.

Mỗi lớp trạng thái là một màu. Đơn hàng giữ màu hiện tại và đổi khi được yêu cầu.

## [when-to-use] Khi nào nên dùng

- Đối tượng cư xử khác nhau tùy trạng thái, và cùng các kiểm tra xuất hiện ở nhiều phương thức.
- Có quy tắc rõ về hành động nào được phép ở trạng thái nào.
- Có khả năng thêm trạng thái mới.

Không nên dùng khi:

- Chỉ có hai trạng thái đơn giản và một `boolean` đã rõ.
- Các trạng thái gần như không khác hành vi: một trường là đủ.
- Bạn đang hoán đổi các cách làm cùng một việc, chứ không đi theo quy tắc vòng đời: đó là strategy.

| | State | Strategy |
|---|---|---|
| Ai chọn đối tượng? | Quy tắc chuyển trạng thái, ở bài này nằm trong các lớp trạng thái (ngữ cảnh cũng có thể giữ chúng) | Thường là người gọi hoặc cấu hình |
| Các đối tượng có biết nhau? | Thường có: trạng thái nêu tên trạng thái kế | Không: chúng độc lập |
| Điều gì đổi theo thời gian? | Trạng thái hiện tại, theo vòng đời | Có thể thay strategy, nhưng chỉ khi có người chọn thuật toán khác |
| Câu hỏi | Giờ tôi làm được gì, và tiếp theo là gì? | Việc này nên làm theo cách nào? |

## [template-code] Mã mẫu

```java
interface OrderState {
    OrderState pay();

    OrderState ship();

    String name();
}

class NewState implements OrderState {
    public OrderState pay() {
        return new PaidState();
    }

    public OrderState ship() {
        System.out.println("cannot ship an unpaid order");
        return this;
    }

    public String name() {
        return "NEW";
    }
}

class PaidState implements OrderState {
    public OrderState pay() {
        System.out.println("already paid");
        return this;
    }

    public OrderState ship() {
        return new ShippedState();
    }

    public String name() {
        return "PAID";
    }
}

class ShippedState implements OrderState {
    public OrderState pay() {
        System.out.println("already paid");
        return this;
    }

    public OrderState ship() {
        System.out.println("already shipped");
        return this;
    }

    public String name() {
        return "SHIPPED";
    }
}

class Order {
    private OrderState state = new NewState();

    void pay() {
        state = state.pay();
    }

    void ship() {
        state = state.ship();
    }

    String status() {
        return state.name();
    }
}

public class Main {
    public static void main(String[] args) {
        Order order = new Order();
        System.out.println(order.status());
        order.ship();
        order.pay();
        System.out.println(order.status());
        order.pay();
        order.ship();
        System.out.println(order.status());
        order.ship();
    }
}
```

Kết quả:

```text
NEW
cannot ship an unpaid order
PAID
already paid
SHIPPED
already shipped
```

`OrderState` có `pay`, `ship` và `name`. Mỗi phương thức trả về trạng thái mà đơn hàng nên ở sau đó. `NewState.pay()` trả về `PaidState`; `NewState.ship()` in thông báo và trả `this`, nghĩa là không đổi. `Order` giữ một trường `state` và thay nó bằng giá trị trả về: `state = state.pay()`. `Order` không có chuỗi `if`. Chương trình in `NEW`, rồi một `ship` bị từ chối, rồi `PAID`, một `pay` lặp lại bị từ chối, `SHIPPED` và một `ship` lặp lại bị từ chối.

## [complexity] Chi phí và giới hạn

Mỗi lời gọi tốn một lời gọi phương thức trên trạng thái hiện tại, cộng việc tạo đối tượng trạng thái mới khi trạng thái đổi. Đó là thời gian hằng số.

Cái giá là số lớp: mỗi trạng thái một lớp, và mỗi trạng thái cài đặt mọi hành động. Với vài trạng thái có quy tắc thật, cách này rõ hơn chuỗi `if`. Với máy trạng thái rất nhỏ, nó nhiều mã hơn cần thiết. Đối tượng trạng thái không có trường cũng có thể dùng chung thay vì tạo lại, nhưng bài này không làm vậy.

## [common-mistakes] Lỗi thường gặp

- Dùng State cho hai trạng thái mà một `boolean` xử lý rõ.
- Quên lưu trạng thái được trả về, nên đơn hàng không bao giờ đổi: chỉ `state.pay();` không làm gì với `state`.
- Đặt lại quy tắc của mọi trạng thái vào context, đưa chuỗi `if` quay lại.
- Để các trạng thái phụ thuộc nhiều chi tiết của context, nên không hiểu được riêng lẻ.
- Coi State là Strategy. Trong State, đối tượng tự di chuyển giữa các trạng thái theo quy tắc của mình.

## [edge-cases] Trường hợp biên

- Giao đơn mới in `cannot ship an unpaid order` và đơn vẫn là `NEW`.
- Thanh toán hai lần in `already paid` và trạng thái vẫn là `PAID`.
- Trạng thái cuối (`SHIPPED`) từ chối mọi thay đổi tiếp theo.
- Thêm trạng thái như `CANCELLED` nghĩa là một lớp mới và sửa các trạng thái có thể dẫn tới nó; `Order` không đổi.

## [worked-example] Ví dụ giải từng bước

**Bài toán.** Lần theo chương trình `main`.

1. `Order` mới ở `NewState`: `status()` là `NEW`.
2. `ship()`: `NewState.ship()` in `cannot ship an unpaid order` và trả về chính nó.
3. `pay()`: `NewState.pay()` trả về `PaidState`. `status()` là `PAID`.
4. `pay()`: `PaidState.pay()` in `already paid`.
5. `ship()`: `PaidState.ship()` trả về `ShippedState`. `status()` là `SHIPPED`.
6. `ship()`: `ShippedState.ship()` in `already shipped`.

**Đáp án.** `NEW`, `cannot ship an unpaid order`, `PAID`, `already paid`, `SHIPPED`, `already shipped`.

## [check-your-understanding] Nắm vững kiến thức

Hãy đóng bài học và tự trả lời từng câu hỏi dưới đây bằng lời của mình, bằng cách nói thành tiếng hoặc viết vài dòng. Thử trả lời trước, rồi so sánh với phần Điểm đối chiếu. Nếu còn thiếu ý, hãy xem lại phần bài học được nhắc đến rồi thử lại. Đây là phần tự luyện: câu trả lời không được chấm điểm hay lưu lại.

1. Mẫu State giải quyết vấn đề gì?
2. Mỗi phương thức của trạng thái trả về gì?
3. Vì sao `Order` phải lưu trạng thái được trả về?
4. Điều gì xảy ra khi giao một đơn mới?
5. State khác Strategy thế nào?
6. Khi nào một `boolean` hoặc `enum` đơn giản là đủ?

### Điểm đối chiếu

Hãy thử trả lời trước rồi mới so sánh. Cách diễn đạt có thể khác; lập luận cần tương ứng.

1. Các kiểm tra `if` lặp lại trên trường trạng thái ở nhiều phương thức (Vấn đề mở đầu).
2. Trạng thái mà đơn hàng nên ở sau đó, thường là `this` (Mã mẫu).
3. Nếu không, đơn hàng không bao giờ đổi trạng thái (Lỗi thường gặp).
4. Nó in thông báo và đơn vẫn là mới (Trường hợp biên).
5. Trong State, đối tượng đi qua một vòng đời theo quy tắc chuyển trạng thái; trong Strategy, ai đó chọn một cách thay thế được để làm một việc (Khi nào nên dùng).
6. Khi có hai trạng thái đơn giản hoặc các trạng thái gần như không khác nhau (Khi nào nên dùng).
