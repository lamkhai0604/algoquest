# Mẫu Builder

## [objectives] Mục tiêu học tập

- Nêu vấn đề mà builder giải quyết: hàm khởi tạo có nhiều tham số, nhiều tham số tùy chọn.
- Viết builder với các phương thức đặt giá trị nối chuỗi và phương thức `build()` trả về đối tượng bất biến.
- Đặt giá trị mặc định cho phần tùy chọn và kiểm tra phần bắt buộc trong `build()`.
- Giải thích vì sao không cần builder cho đối tượng chỉ có hai hoặc ba trường đơn giản.

### Thuật ngữ chính

- **Builder (mẫu tạo đối tượng theo từng bước).** Đối tượng gom từng phần của một đối tượng khác rồi tạo nó bằng `build()`.
- **Telescoping constructors (các hàm khởi tạo quá tải với số tham số tăng dần).** Nhiều hàm khởi tạo với số tham số tăng dần, như `Order(a)`, `Order(a, b)` và `Order(a, b, c, d)`. Chúng khó đọc và dễ gọi sai thứ tự.
- **Fluent interface (giao diện nối chuỗi).** Các phương thức trả về `this` nên có thể gọi liền nhau: `builder.size("large").quantity(2)`.
- **Immutable object (đối tượng bất biến).** Đối tượng có các trường không đổi sau khi tạo.
- **Giá trị bắt buộc và tùy chọn.** Giá trị bắt buộc phải có (ở đây là khách hàng); giá trị tùy chọn có mặc định.
- **Creational pattern (mẫu khởi tạo).** Mẫu về cách tạo đối tượng.

## [problem-hook] Vấn đề mở đầu

Một tiệm pizza tạo đơn hàng gồm khách, cỡ, thêm phô mai và số lượng. Với hàm khởi tạo thường, lời gọi trông như `new Order("Ben", "large", true, 2)`. Nhìn `true`, bạn có biết nó ứng với tùy chọn nào không? Thêm tùy chọn thứ năm thì phải viết thêm một hàm khởi tạo nữa, hoặc sửa mọi lời gọi. Cách thông thường là viết một hàm khởi tạo cho mỗi tổ hợp, nhưng số lượng tăng rất nhanh.

Builder cho phép người gọi đặt tên từng giá trị khi gán: `.size("large").extraCheese(true)`. Giá trị bỏ qua giữ mặc định, và một lời gọi `build()` kiểm tra toàn bộ đơn hàng trước khi nó tồn tại.

## [intuition] Cách hiểu trực quan

Gọi bánh mì ở quầy: bạn nói từng ý một, "bánh mì nguyên cám, không hành, thêm phô mai", và đầu bếp lắp ráp khi bạn nói xong. Bạn không phải đưa một tờ giấy có mười hai ô theo thứ tự cố định.

Builder là tờ phiếu gọi món bạn điền từng câu trả lời. `build()` là lúc đầu bếp bắt đầu làm.

## [when-to-use] Khi nào nên dùng

- Đối tượng có nhiều giá trị tùy chọn và bạn muốn nơi gọi dễ đọc.
- Đối tượng phải hợp lệ và không đổi sau khi tạo, nên mọi kiểm tra nên nằm ở một nơi.
- Cùng một loại đối tượng được tạo nhiều hình dạng (đơn nhỏ, đơn lớn có thêm).
- Nếu không dùng builder bạn phải viết nhiều hàm khởi tạo cho từng tổ hợp tham số.

Không nên dùng khi:

- Đối tượng chỉ có hai hoặc ba trường đơn giản: hàm khởi tạo thường ngắn và rõ hơn.
- Mọi giá trị đều bắt buộc: hàm khởi tạo với tham số đúng thứ tự là đủ.
- Đối tượng chỉ là nơi chứa dữ liệu và thay đổi thường xuyên: builder thêm một lớp mà không có lợi.
- Ngôn ngữ đã có tham số có tên và giá trị mặc định, nên nơi gọi đã dễ đọc mà không cần builder.

Không phải `StringBuilder`. `StringBuilder` là lớp Java nối văn bản và trả về chính nó, nên nhìn giống builder, nhưng nó là vùng đệm văn bản có thể thay đổi, không phải mẫu Builder kinh điển tạo ra một đối tượng khác đã hoàn chỉnh.

## [template-code] Mã mẫu

```java
class Order {
    private final String customer;
    private final String size;
    private final boolean extraCheese;
    private final int quantity;

    private Order(Builder b) {
        this.customer = b.customer;
        this.size = b.size;
        this.extraCheese = b.extraCheese;
        this.quantity = b.quantity;
    }

    public String toString() {
        return quantity + " x " + size + " pizza for " + customer
                + (extraCheese ? " with extra cheese" : "");
    }

    static class Builder {
        private String customer;
        private String size = "medium";
        private boolean extraCheese = false;
        private int quantity = 1;

        Builder customer(String customer) {
            this.customer = customer;
            return this;
        }

        Builder size(String size) {
            this.size = size;
            return this;
        }

        Builder extraCheese(boolean extraCheese) {
            this.extraCheese = extraCheese;
            return this;
        }

        Builder quantity(int quantity) {
            this.quantity = quantity;
            return this;
        }

        Order build() {
            if (customer == null) {
                throw new IllegalStateException("customer is required");
            }
            if (quantity < 1) {
                throw new IllegalStateException("quantity must be at least 1");
            }
            return new Order(this);
        }
    }
}

public class Main {
    public static void main(String[] args) {
        Order simple = new Order.Builder().customer("Ann").build();
        Order big = new Order.Builder()
                .customer("Ben")
                .size("large")
                .extraCheese(true)
                .quantity(2)
                .build();
        System.out.println(simple);
        System.out.println(big);
        try {
            new Order.Builder().size("small").build();
        } catch (IllegalStateException e) {
            System.out.println("error: " + e.getMessage());
        }
    }
}
```

Kết quả:

```text
1 x medium pizza for Ann
2 x large pizza for Ben with extra cheese
error: customer is required
```

`Order` có hàm khởi tạo private, nên mã bên ngoài lớp `Order` chỉ tạo được đơn hàng qua `Order.Builder`. Mỗi phương thức đặt giá trị trả về builder, nên các lời gọi nối chuỗi được. `build()` kiểm tra đã có khách và số lượng ít nhất là 1, rồi mới tạo `Order`. Lời gọi thứ ba trong `main` bỏ qua khách, nên `build()` ném lỗi và chương trình in thông báo. Đơn hàng không có phương thức đặt giá trị, nên không đổi được về sau.

## [complexity] Chi phí và giới hạn

Tạo một đơn hàng tốn một lời gọi cho mỗi giá trị cộng một lời gọi `build()`, nên thời gian tỉ lệ với số giá trị được đặt, vốn nhỏ. Cái giá của mẫu là mã: thêm một lớp lồng với một phương thức cho mỗi trường.

Lợi ích là nơi gọi dễ đọc và một chỗ duy nhất để kiểm tra hợp lệ. Với ba trường đơn giản, lớp thêm này tốn nhiều hơn lợi.

## [common-mistakes] Lỗi thường gặp

- Dùng builder cho lớp chỉ có hai hoặc ba trường. Hàm khởi tạo đơn giản hơn.
- Quên kiểm tra trong `build()`, nên đối tượng không hợp lệ vẫn tồn tại được.
- Để đối tượng hoàn chỉnh giữ tham chiếu tới builder hoặc có phương thức đặt giá trị, khiến nó lại thay đổi được.
- Dùng lại một builder cho hai đối tượng khác nhau mà không đặt lại, nên giá trị của đối tượng đầu lọt sang đối tượng sau.
- Nhầm với `StringBuilder`, vốn là vùng đệm văn bản, không phải cách tạo đối tượng đã kiểm tra hợp lệ.

## [edge-cases] Trường hợp biên

- Thiếu giá trị bắt buộc: `build()` ném `IllegalStateException` kèm thông báo rõ, như lời gọi thứ ba.
- Đặt một giá trị hai lần: lời gọi sau thắng, vì mỗi phương thức ghi đè trường.
- Không đặt giá trị tùy chọn nào: dùng mặc định, nên `new Order.Builder().customer("Ann").build()` cho một pizza cỡ medium.
- Dùng lại builder sau `build()`: nó vẫn giữ giá trị, nên `build()` lần hai tạo đơn hàng thứ hai có cùng giá trị (là một đối tượng khác; `Order` không ghi đè `equals`).

## [worked-example] Ví dụ giải từng bước

**Bài toán.** Cho biết `new Order.Builder().customer("Ben").size("large").extraCheese(true).quantity(2).build()` tạo ra gì.

1. `customer` đặt `Ben`; `size` đặt `large`; `extraCheese` đặt `true`; `quantity` đặt `2`. Mặc định `medium` và `1` bị ghi đè.
2. `build()` kiểm tra khách không phải `null` và số lượng ít nhất là 1. Cả hai đều đạt.
3. Hàm khởi tạo private sao chép bốn giá trị vào `Order` mới.
4. `toString` in `2 x large pizza for Ben with extra cheese`.

Với đơn đầu chỉ đặt khách, nên mặc định cho `1 x medium pizza for Ann`. Với đơn thứ ba không đặt khách, nên `build()` ném lỗi và chương trình in `error: customer is required`.

**Đáp án.** Đầu ra là ba dòng đã nêu.

## [check-your-understanding] Nắm vững kiến thức

Hãy đóng bài học và tự trả lời từng câu hỏi dưới đây bằng lời của mình, bằng cách nói thành tiếng hoặc viết vài dòng. Thử trả lời trước, rồi so sánh với phần Điểm đối chiếu. Nếu còn thiếu ý, hãy xem lại phần bài học được nhắc đến rồi thử lại. Đây là phần tự luyện: câu trả lời không được chấm điểm hay lưu lại.

1. Nhiều tham số trong hàm khởi tạo gây ra vấn đề gì?
2. Vì sao `Order` có hàm khởi tạo private?
3. Mỗi phương thức đặt giá trị của builder trả về gì, và vì sao?
4. Các kiểm tra để đơn hàng hợp lệ nằm ở đâu?
5. Builder làm gì khi một giá trị tùy chọn không được đặt?
6. Khi nào không đáng viết builder?

### Điểm đối chiếu

Hãy thử trả lời trước rồi mới so sánh. Cách diễn đạt có thể khác; lập luận cần tương ứng.

1. Lời gọi khó đọc, dễ sai thứ tự, và mỗi tùy chọn mới cần thêm hàm khởi tạo hoặc sửa mọi lời gọi (Vấn đề mở đầu).
2. Để mã bên ngoài chỉ tạo được đơn hàng qua builder, nơi kiểm tra trước (Mã mẫu).
3. Trả về `this`, nên các lời gọi nối chuỗi được (Thuật ngữ chính).
4. Trong `build()`, ở một nơi (Mã mẫu; Chi phí và giới hạn).
5. Trường giữ giá trị mặc định (Trường hợp biên).
6. Khi đối tượng chỉ có vài trường đơn giản hoặc mọi giá trị đều bắt buộc (Khi nào nên dùng).
