# Code smell và refactoring

## [objectives] Mục tiêu học tập

- Nhận ra các code smell (dấu hiệu thiết kế mã có vấn đề) thường gặp: phương thức dài, mã lặp, giá trị mang ý nghĩa ngầm và chuỗi kiểm tra kiểu.
- Giải thích vì sao smell là gợi ý cần xem xét, không phải bằng chứng có lỗi.
- Refactor chuỗi kiểm tra kiểu thành đa hình mà không đổi hành vi.
- Giữ hành vi bằng cách so sánh đầu ra trước và sau.
- Chọn các bước refactoring nhỏ và chạy kiểm tra sau mỗi bước.

### Thuật ngữ chính

- **Code smell.** Dấu hiệu bên ngoài cho thấy thiết kế có thể yếu, như phương thức rất dài. Nó chỉ chỗ cần xem xét.
- **Refactoring.** Cải thiện cấu trúc mã mà không đổi điều mã thực hiện.
- **Magic value (giá trị mang ý nghĩa ngầm).** Số hoặc chuỗi đứng riêng nhưng ẩn ý nghĩa, như `-1` là “loại không xác định” hoặc `"express"`.
- **Duplicated code (mã lặp).** Cùng logic được viết ở nhiều nơi, nên sửa lỗi phải sửa tất cả.
- **Long method (phương thức dài).** Phương thức làm quá nhiều việc khiến khó đọc hoặc kiểm thử.
- **Replace conditional with polymorphism (thay điều kiện bằng đa hình).** Thay chuỗi `if / else if` xét theo kiểu bằng phương thức mà mỗi lớp ghi đè.
- **Safety net (lưới an toàn).** Phép kiểm tra báo nhanh hành vi có đổi không, như kết quả in ra hoặc kiểm thử (OOP 20).
- **Small step (bước nhỏ).** Thay đổi có thể kiểm chứng trong một phút. Nhiều bước nhỏ an toàn hơn một bước lớn.

## [problem-hook] Vấn đề mở đầu

Một lớp đơn hàng quyết định phí vận chuyển bằng chuỗi: `"standard"`, `"express"`, `"pickup"`. Nó trả `-1` cho loại khác; bên gọi quên kiểm tra `-1` sẽ cộng số âm vào tổng. Mỗi kiểu vận chuyển mới thêm một nhánh.

Hiện chưa có lỗi, nhưng mã khó mở rộng và dễ dùng sai. Các dấu hiệu đó gọi là smell. Refactoring loại bỏ chúng từng bước trong khi chương trình vẫn cho cùng câu trả lời.

## [intuition] Cách hiểu trực quan

Bàn làm việc bừa bộn chưa hỏng, nhưng bạn tốn thời gian tìm đồ và đôi khi để lạc giấy tờ quan trọng. Dọn bàn không thêm việc mới: vẫn làm các việc cũ với ít rủi ro hơn.

Refactoring là dọn mã. Quy tắc là không đổi công việc trong lúc dọn: nếu đầu ra đổi, bạn đã sửa hành vi chứ không chỉ dọn.

## [when-to-use] Khi nào nên dùng

- Phải thêm biến thể trong khi mã có chuỗi `if / else if` dài xét theo loại hoặc chuỗi.
- Cùng những dòng mã xuất hiện ở nhiều nơi.
- Phương thức quá dài, khó mô tả trong một câu.
- Giá trị như `-1` hoặc `"express"` mang ý nghĩa chỉ tác giả nhớ.

## [template-code] Mã mẫu

```java
class OrderBefore {
    String kind;
    long priceCents;

    OrderBefore(String kind, long priceCents) {
        this.kind = kind;
        this.priceCents = priceCents;
    }

    long shipping() {
        if (kind.equals("standard")) {
            return 500;
        } else if (kind.equals("express")) {
            return 1500;
        } else if (kind.equals("pickup")) {
            return 0;
        }
        return -1;
    }
}

interface Shipping {
    long cost();
}

class Standard implements Shipping {
    public long cost() {
        return 500;
    }
}

class Express implements Shipping {
    public long cost() {
        return 1500;
    }
}

class Pickup implements Shipping {
    public long cost() {
        return 0;
    }
}

class OrderAfter {
    private final Shipping shipping;
    private final long priceCents;

    OrderAfter(Shipping shipping, long priceCents) {
        this.shipping = shipping;
        this.priceCents = priceCents;
    }

    long totalCents() {
        return priceCents + shipping.cost();
    }
}

public class Main {
    public static void main(String[] args) {
        OrderBefore before = new OrderBefore("express", 2000);
        System.out.println(before.priceCents + before.shipping());
        OrderAfter after = new OrderAfter(new Express(), 2000);
        System.out.println(after.totalCents());
        System.out.println(new OrderBefore("drone", 2000).shipping());
    }
}
```

Đầu ra:

```text
3500
3500
-1
```

`OrderBefore` chọn vận chuyển bằng chuỗi điều kiện và trả `-1` cho loại không xác định. `OrderAfter` giữ đối tượng `Shipping`, mỗi loại là một lớp nhỏ. Với giá 2000 và giao nhanh, cả hai phiên bản đều cho 2000 + 1500 = 3500. Loại không xác định `"drone"` ở bản cũ âm thầm trả `-1`; trong bản mới không có lớp `Shipping` nào cho `"drone"`, nên không thể tạo loại đó nếu chưa viết thêm lớp. Chuỗi do người dùng nhập vẫn phải được chuyển thành đối tượng `Shipping`, và chính bước chuyển đó xử lý chuỗi không xác định (như factory ở OOP 21).

## [complexity] Chi phí và giới hạn

Refactoring đổi cấu trúc nên thời gian chạy gần như không đổi. Bản mới thêm lời gọi phương thức qua interface, chi phí không đáng kể.

Chi phí là công thay đổi và nguy cơ làm hỏng chức năng. Giảm rủi ro bằng bước nhỏ và kiểm tra nhanh sau mỗi bước. Nếu chưa kiểm chứng được hành vi giữ nguyên, hãy viết phép kiểm tra trước (OOP 20), rồi mới refactor.

## [common-mistakes] Lỗi thường gặp

- Refactor và đổi hành vi cùng bước. Nếu đầu ra đổi, khó biết thay đổi nào gây ra.
- Refactor không có phép kiểm tra. Smell là lý do xem xét, không phải giấy phép viết lại thiếu căn cứ.
- Sửa smell không đáng kể, như phương thức dài nhưng sẽ không bao giờ đổi.
- Thay chuỗi kiểm tra bằng đa hình khi chỉ có hai trường hợp ổn định và chuỗi đã rõ ràng.
- Để mã cũ cạnh mã mới. Hãy xóa phần không còn dùng.

## [edge-cases] Trường hợp biên

- Loại không xác định như `"drone"` trả `-1` trong bản cũ; đây là thất bại ẩn mà bên gọi có thể quên xử lý.
- Có thể thêm loại thứ ba vào bản mới bằng một lớp, không cần mở `OrderAfter` để sửa.
- Hai kiểu vận chuyển cùng phí có thể là hai đối tượng hoặc một lớp có tham số.
- Nếu chuỗi loại đến từ người dùng, chuyển nó thành đối tượng một lần ở ranh giới chương trình.

## [worked-example] Ví dụ giải từng bước

**Bài toán.** Refactor chuỗi vận chuyển từng bước và chứng minh kết quả không đổi.

1. Các smell: chuỗi kiểm tra giá trị chuỗi, `-1` mang ý nghĩa ngầm, mỗi loại mới đều buộc sửa lớp.
2. Kiểm tra trước: chạy mã cũ với `express`, giá 2000. Kết quả 2000 + 1500 = 3500.
3. Bước 1: thêm `interface Shipping { long cost(); }` và một lớp cho mỗi loại.
4. Bước 2: để `OrderAfter` giữ `Shipping` và tính `priceCents + shipping.cost()`.
5. Chạy lại: 3500. Cùng kết quả với đầu vào này, nên bước này có vẻ an toàn. Kiểm tra đầy đủ hơn cũng sẽ chạy `standard` và `pickup`.
6. Trong phiên bản mới, trường hợp `-1` đã biến mất đối với những loại có thể tạo: loại không xác định không thể đi tới `price`. Văn bản nhập từ bên ngoài chương trình vẫn phải được chuyển thành loại hợp lệ và kiểm tra ở ranh giới đó (một thay đổi riêng, không thuộc phần tái cấu trúc này).

**Đáp án.** `3500` trước và sau. Cấu trúc tốt hơn, kết quả giữ nguyên.

## [check-your-understanding] Nắm vững kiến thức

Hãy đóng bài học và tự trả lời từng câu hỏi dưới đây bằng lời của mình, bằng cách nói thành tiếng hoặc viết vài dòng. Thử trả lời trước, rồi so sánh với phần Điểm đối chiếu. Nếu còn thiếu ý, hãy xem lại phần bài học được nhắc đến rồi thử lại. Đây là phần tự luyện: câu trả lời không được chấm điểm hay lưu lại.

1. Code smell là gì, có giống lỗi không?
2. `OrderBefore.shipping()` có các smell nào?
3. “Thay điều kiện bằng đa hình” có nghĩa gì trong ví dụ này?
4. Làm sao biết refactoring không đổi hành vi?
5. Vì sao trả `-1` để báo loại không xác định là rủi ro?
6. Khi nào bạn có thể quyết định không refactor một smell?

### Điểm đối chiếu

Hãy thử trả lời trước rồi mới so sánh. Cách diễn đạt có thể khác; lập luận cần tương ứng.

1. Dấu hiệu thiết kế có thể yếu; nó không phải lỗi, chỉ là nơi cần xem xét (Thuật ngữ chính).
2. Chuỗi kiểm tra loại, giá trị mang ý nghĩa ngầm `-1` và phải sửa với mỗi loại mới (Ví dụ giải từng bước).
3. Mỗi kiểu vận chuyển thành một lớp có `cost()` riêng, chuỗi điều kiện biến mất (Ví dụ giải từng bước).
4. Chạy cùng đầu vào trước và sau, so sánh đầu ra (Ví dụ giải từng bước).
5. Bên gọi quên kiểm tra sẽ âm thầm cộng số âm (Trường hợp biên; Lỗi thường gặp).
6. Khi mã rõ ràng, ổn định và sẽ không đổi, công sức bỏ ra không xứng đáng (Lỗi thường gặp).
