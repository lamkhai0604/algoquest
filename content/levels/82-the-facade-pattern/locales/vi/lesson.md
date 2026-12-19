# Mẫu Facade

## [objectives] Mục tiêu học tập

- Nêu vấn đề facade giải quyết: phía gọi phải biết nhiều lớp và gọi chúng đúng thứ tự.
- Viết facade có một phương thức phối hợp nhiều lớp.
- Giải thích facade đơn giản hóa việc truy cập và không bắt buộc phải che giấu các lớp phía sau.
- Phân biệt facade với adapter và decorator.

### Thuật ngữ chính

- **Facade (mẫu cung cấp điểm truy cập đơn giản vào hệ thống con).** Lớp cung cấp interface nhỏ, đơn giản cho một nhóm lớp.
- **Subsystem (hệ thống con).** Nhóm lớp phía sau facade, ở đây là `Inventory`, `Payment` và `Shipping`.
- **Client (phía dùng).** Mã dùng facade thay vì các lớp của hệ thống con.
- **Orchestration (điều phối).** Gọi nhiều lớp đúng thứ tự và dừng khi một bước thất bại.
- **Coupling (mức phụ thuộc giữa các lớp).** Mức độ một lớp cần biết về lớp khác. Facade giảm mức phụ thuộc giữa client và hệ thống con.
- **Structural pattern (mẫu cấu trúc).** Mẫu về cách ghép lớp và đối tượng với nhau.

## [problem-hook] Vấn đề mở đầu

Để đặt hàng, phía gọi phải giữ hàng trong `Inventory`, thu tiền trong `Payment` rồi mới gọi `Shipping`. Nếu năm màn hình của cửa hàng đều tự viết ba bước đó, một thay đổi (ví dụ thêm một bước kiểm tra trước khi giao) phải sao chép năm lần, và sẽ có một bản sai.

Facade đặt chuỗi bước vào một phương thức, `placeOrder`. Phía gọi chỉ cần một lời gọi và chỉ cần biết một lớp. Ba lớp của hệ thống con giữ nguyên.

## [intuition] Cách hiểu trực quan

Quầy lễ tân khách sạn. Bạn không tự gọi buồng phòng, nhà bếp và bảo trì. Bạn nói với quầy điều cần và nhân viên phối hợp phần còn lại.

Facade là quầy lễ tân. Nó không thay thế nhân viên; nó cho khách một nơi đơn giản để hỏi.

## [when-to-use] Khi nào nên dùng

- Một việc cần gọi nhiều lớp theo thứ tự cố định, và nhiều nơi lặp lại chuỗi đó.
- Bạn muốn phía gọi biết một lớp đơn giản thay vì chi tiết hệ thống con.
- Bạn muốn ranh giới rõ giữa các tầng, ví dụ giữa giao diện và logic đặt hàng.

Không nên dùng khi:

- Phía sau chỉ có một lớp: facade chỉ đổi tên phương thức.
- Phía gọi thật sự cần kiểm soát chi tiết từng lớp của hệ thống con.
- Facade bắt đầu chứa quy tắc nghiệp vụ riêng: nó chỉ nên điều phối.
- Bạn muốn thêm hành vi cho một đối tượng cùng interface: đó là decorator.

| Mẫu | Bọc | Interface | Câu hỏi nó trả lời |
|---|---|---|---|
| Facade | Một nhóm lớp | Mới và đơn giản hơn | Làm sao cho cổng vào đơn giản cho nhóm này? |
| Adapter | Một lớp | Chuyển thành interface mong đợi | Làm sao cho thứ này khớp? |
| Decorator | Một đối tượng | Giống | Làm sao thêm hành vi cho đối tượng này? |

## [template-code] Mã mẫu

```java
class Inventory {
    boolean reserve(String item) {
        System.out.println("inventory: reserved " + item);
        return true;
    }
}

class Payment {
    boolean charge(String customer, int cents) {
        System.out.println("payment: charged " + customer + " " + cents);
        return true;
    }
}

class Shipping {
    void ship(String customer, String item) {
        System.out.println("shipping: " + item + " to " + customer);
    }
}

class OrderFacade {
    private final Inventory inventory = new Inventory();
    private final Payment payment = new Payment();
    private final Shipping shipping = new Shipping();

    boolean placeOrder(String customer, String item, int cents) {
        if (!inventory.reserve(item)) {
            return false;
        }
        if (!payment.charge(customer, cents)) {
            return false;
        }
        shipping.ship(customer, item);
        return true;
    }
}

public class Main {
    public static void main(String[] args) {
        OrderFacade shop = new OrderFacade();
        boolean ok = shop.placeOrder("Ann", "book", 1500);
        System.out.println("done: " + ok);
    }
}
```

Kết quả:

```text
inventory: reserved book
payment: charged Ann 1500
shipping: book to Ann
done: true
```

`OrderFacade` tạo ba đối tượng của hệ thống con và chỉ công khai `placeOrder`. Phương thức giữ hàng, thu tiền và chỉ giao khi cả hai bước thành công; nếu một bước trả `false`, nó dừng và trả `false`. Trong `main`, chỉ cần một lời gọi và không nhắc `Inventory`, `Payment` hay `Shipping`. Các lớp hệ thống con không biết facade tồn tại, nên vẫn dùng trực tiếp được khi cần.

## [complexity] Chi phí và giới hạn

Trong ví dụ này, facade làm đúng các bước nghiệp vụ mà client lẽ ra đã gọi, cộng thêm một lời gọi chuyển tiếp và các kiểm tra giữa các bước. Lợi ích là ít nơi biết chuỗi bước hơn.

Cái giá là thêm một lớp và một rủi ro: nếu facade phình ra thành nơi giữ nhiều quy tắc, nó trở thành lớp lớn mà mọi thứ phụ thuộc. Hãy giữ nó mỏng.

## [common-mistakes] Lỗi thường gặp

- Đặt quy tắc nghiệp vụ vào facade thay vì chỉ điều phối. Quy tắc thuộc về các lớp hệ thống con.
- Che hệ thống con kín đến mức người cần kiểm soát chi tiết không có cách nào.
- Tạo facade cho một lớp duy nhất, chỉ thêm một cái tên.
- Để các lớp hệ thống con gọi lại facade, tạo vòng phụ thuộc.
- Bỏ qua thất bại: khi một bước trả `false`, facade nên dừng và báo.

## [edge-cases] Trường hợp biên

- Trong mã mẫu, cả hai phương thức giả lập luôn trả `true`, nên hai trường hợp thất bại dưới đây là nhánh mã cho phép, không phải nhánh lần chạy này đi qua.
- Nếu `reserve` trả `false`, `placeOrder` trả `false` ngay và không thu tiền.
- Nếu `charge` trả `false`, hàng đã được giữ. Hệ thống thật cần cách hủy giữ hàng; mã mẫu này không minh họa.
- Phía gọi vẫn dùng trực tiếp `Inventory` được khi cần: facade không cấm.
- Có thể có hai facade cho cùng hệ thống con, một đơn giản và một cho quản trị viên.

## [worked-example] Ví dụ giải từng bước

**Bài toán.** Lần theo `shop.placeOrder("Ann", "book", 1500)`.

1. `inventory.reserve("book")` in `inventory: reserved book` và trả `true`.
2. `payment.charge("Ann", 1500)` in `payment: charged Ann 1500` và trả `true`.
3. `shipping.ship("Ann", "book")` in `shipping: book to Ann`.
4. `placeOrder` trả `true`, và `main` in `done: true`.

**Đáp án.** Bốn dòng đã nêu, tạo ra từ một lời gọi trong `main`.

## [check-your-understanding] Nắm vững kiến thức

Hãy đóng bài học và tự trả lời từng câu hỏi dưới đây bằng lời của mình, bằng cách nói thành tiếng hoặc viết vài dòng. Thử trả lời trước, rồi so sánh với phần Điểm đối chiếu. Nếu còn thiếu ý, hãy xem lại phần bài học được nhắc đến rồi thử lại. Đây là phần tự luyện: câu trả lời không được chấm điểm hay lưu lại.

1. Facade giải quyết vấn đề gì?
2. Trong bài này client biết lớp nào?
3. `placeOrder` làm gì khi `reserve` trả `false`?
4. Facade có bắt buộc che hệ thống con không?
5. Facade khác adapter thế nào?
6. Khi nào không đáng thêm facade?

### Điểm đối chiếu

Hãy thử trả lời trước rồi mới so sánh. Cách diễn đạt có thể khác; lập luận cần tương ứng.

1. Nhiều nơi lặp lại chuỗi lời gọi tới nhiều lớp (Vấn đề mở đầu).
2. Chỉ `OrderFacade` (Mã mẫu).
3. Nó dừng và trả `false`; không thu tiền (Trường hợp biên).
4. Không; nó chỉ cho cách vào đơn giản hơn (Thuật ngữ chính; Trường hợp biên).
5. Facade cho interface mới, đơn giản hơn cho một nhóm; adapter chuyển một lớp thành interface mong đợi (Khi nào nên dùng).
6. Khi phía sau chỉ có một lớp, hoặc phía gọi cần kiểm soát chi tiết (Khi nào nên dùng).
