# Cohesion và coupling

## [objectives] Mục tiêu học tập

- Định nghĩa cohesion (mức gắn kết nội bộ của lớp) và coupling (mức phụ thuộc giữa các lớp), nêu mức nào nên cao và mức nào nên thấp.
- Nhận ra lớp làm nhiều việc không liên quan.
- Tách lớp có cohesion thấp thành các lớp chuyên trách nhưng giữ nguyên hành vi.
- Giảm coupling bằng cách phụ thuộc vào interface thay vì lớp cụ thể.
- Kiểm tra refactoring (tái cấu trúc mà giữ nguyên hành vi) không làm đổi đầu ra.

### Thuật ngữ chính

- **Cohesion.** Mức liên quan giữa các phần trong một lớp. Cohesion cao: một nhiệm vụ rõ ràng.
- **Coupling.** Mức một lớp phụ thuộc vào chi tiết của các lớp khác. Coupling thấp: ít phụ thuộc, mỗi phụ thuộc nhỏ.
- **Responsibility (trách nhiệm).** Một lý do khiến lớp phải thay đổi. Lớp làm ba việc có ba lý do để thay đổi.
- **Dependency (sự phụ thuộc).** Một lớp dùng lớp khác, nên khi lớp kia đổi thì lớp này có thể phải đổi theo.
- **Concrete dependency (phụ thuộc cụ thể).** Phụ thuộc vào một lớp xác định, như `ConsoleOutput`.
- **Abstract dependency (phụ thuộc trừu tượng).** Phụ thuộc vào interface như `Output`, để mọi lớp triển khai phù hợp đều dùng được.
- **Refactoring.** Thay đổi cấu trúc mã mà không thay đổi điều mã thực hiện.
- **Behavior preserved (giữ nguyên hành vi).** Cùng đầu vào cho cùng đầu ra trước và sau refactoring.

## [problem-hook] Vấn đề mở đầu

Một lớp `Report` cộng doanh thu, định dạng văn bản rồi ghi ra console. Nó hoạt động được. Sau đó nhóm cần ghi ra tệp, đổi định dạng tiền và đổi cách tính tổng. Mỗi yêu cầu đều đụng cùng một lớp, và mỗi lần sửa đều có nguy cơ ảnh hưởng hai việc còn lại.

Tách lớp để mỗi phần làm một việc (cohesion cao), đồng thời để báo cáo dùng interface `Output` thay vì lớp console (coupling thấp), sẽ biến ba thay đổi rủi ro thành ba thay đổi nhỏ riêng biệt.

## [intuition] Cách hiểu trực quan

Một căn bếp chỉ có một người vừa nấu, phục vụ và rửa bát có thể phục vụ hai khách nhưng khó phục vụ hai mươi khách. Nhà hàng giao mỗi việc cho một vai trò. Cohesion là “mỗi vai trò có một việc”.

Coupling là mức các vai trò phụ thuộc chặt vào nhau. Nếu đầu bếp phải biết chính xác tên người phục vụ mới giao được đĩa, thay người phục vụ sẽ làm gián đoạn đầu bếp. Nếu đầu bếp đặt đĩa lên quầy mà ai phục vụ cũng lấy được, các vai trò ít phụ thuộc chặt vào nhau.

## [when-to-use] Khi nào nên dùng

- Một lớp thay đổi vì nhiều lý do không liên quan.
- Khó đặt tên lớp mà không có chữ “và” (“tính và in và lưu”).
- Sửa một lớp buộc phải sửa nhiều lớp khác.
- Muốn kiểm thử một nhiệm vụ riêng khỏi các nhiệm vụ còn lại (OOP 20).

## [template-code] Mã mẫu

Cùng một báo cáo trong hai thiết kế.

```java
class ReportBad {
    long[] salesCents = { 1200, 800, 500 };

    String run() {
        long total = 0;
        for (long s : salesCents) {
            total = total + s;
        }
        String text = "Total: " + total / 100 + "." + String.format(java.util.Locale.ROOT, "%02d", total % 100);
        System.out.println("saved: " + text);
        return text;
    }
}

class SalesTotal {
    long total(long[] salesCents) {
        long total = 0;
        for (long s : salesCents) {
            total = total + s;
        }
        return total;
    }
}

class MoneyFormat {
    String format(long cents) {
        return "Total: " + cents / 100 + "." + String.format(java.util.Locale.ROOT, "%02d", cents % 100);
    }
}

interface Output {
    void write(String text);
}

class ConsoleOutput implements Output {
    public void write(String text) {
        System.out.println("saved: " + text);
    }
}

class Report {
    private final SalesTotal calculator = new SalesTotal();
    private final MoneyFormat formatter = new MoneyFormat();
    private final Output output;

    Report(Output output) {
        this.output = output;
    }

    String run(long[] salesCents) {
        String text = formatter.format(calculator.total(salesCents));
        output.write(text);
        return text;
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new ReportBad().run());
        System.out.println(new Report(new ConsoleOutput()).run(new long[] { 1200, 800, 500 }));
    }
}
```

Đầu ra:

```text
saved: Total: 25.00
Total: 25.00
saved: Total: 25.00
Total: 25.00
```

`ReportBad` cộng, định dạng và ghi trong một phương thức: ba việc, cohesion thấp. `Report` giao từng việc cho lớp chuyên trách và nhận một `Output`, nên không biết nơi ghi thực tế là console. Đầu ra hoàn toàn giống nhau: 1200 + 800 + 500 = 2500 cent là `25.00`.

## [complexity] Chi phí và giới hạn

Tách thành các lớp thêm vài đối tượng và lời gọi, chi phí thời gian không đáng kể. Chi phí dễ thấy là có thêm tệp và tên cần đọc.

Lợi ích nằm ở chi phí thay đổi: định dạng đầu ra mới chỉ cần sửa một lớp nhỏ, các lớp khác giữ nguyên. Một thước đo thực tế là hỏi mỗi yêu cầu thay đổi buộc sửa bao nhiêu lớp. Coupling thấp và cohesion cao giúp số đó nhỏ.

## [common-mistakes] Lỗi thường gặp

- Tách quá nhiều lớp tí hon mà mỗi lớp không có nhiệm vụ rõ ràng. Cohesion cao nghĩa là nhiệm vụ rõ, không phải kích thước nhỏ.
- Giấu coupling sau hàm hỗ trợ `static` hoặc trạng thái toàn cục. Phụ thuộc vẫn còn đó.
- Phụ thuộc vào lớp cụ thể trong khi interface đáp ứng được, khiến thay lớp đó phải sửa khắp nơi.
- Refactoring mà không có cách kiểm tra đầu ra không đổi.
- Gộp refactoring với thay đổi hành vi trong một bước, khiến khó tìm lỗi.

## [edge-cases] Trường hợp biên

- Lớp chỉ có một phương thức vẫn có thể cohesion thấp nếu phương thức đó làm ba việc.
- Một lớp rất nhỏ có nhiệm vụ rõ (`MoneyFormat`) là hợp lý, không phải quá nhỏ.
- Hai lớp có thể phụ thuộc lẫn nhau (tạo chu trình), là dấu hiệu cấu trúc chưa tốt.
- Phụ thuộc vào interface chỉ có một lớp triển khai vẫn hữu ích khi kiểm thử cần đối tượng thay thế (OOP 20).

## [worked-example] Ví dụ giải từng bước

**Bài toán.** Refactor `ReportBad` và chứng minh hành vi không đổi.

1. Liệt kê các việc trong `run()`: cộng doanh thu, định dạng văn bản, ghi kết quả. Ba việc.
2. Chuyển phép cộng vào `SalesTotal.total(...)`, định dạng vào `MoneyFormat.format(...)`, và việc ghi ra sau interface `Output`.
3. `Report.run` giờ chỉ nối ba phần: `formatter.format(calculator.total(sales))`, rồi `output.write(text)`.
4. Chạy cả hai phiên bản với cùng dữ liệu. Cả hai in `saved: Total: 25.00` và trả về `Total: 25.00`.

**Đáp án.** Đầu ra giống hệt, nên hành vi được giữ nguyên. Để thêm đầu ra mới (tệp), chỉ cần một lớp mới triển khai `Output`, không sửa `Report`.

## [check-your-understanding] Nắm vững kiến thức

Hãy đóng bài học và tự trả lời từng câu hỏi dưới đây bằng lời của mình, bằng cách nói thành tiếng hoặc viết vài dòng. Thử trả lời trước, rồi so sánh với phần Điểm đối chiếu. Nếu còn thiếu ý, hãy xem lại phần bài học được nhắc đến rồi thử lại. Đây là phần tự luyện: câu trả lời không được chấm điểm hay lưu lại.

1. Cohesion là gì, nên cao hay thấp?
2. Coupling là gì, nên cao hay thấp?
3. Ba việc trong `ReportBad.run()` là gì?
4. Interface `Output` giảm coupling của `Report` như thế nào?
5. Làm sao biết refactoring không đổi hành vi?
6. Vì sao lớp có nhiều phương thức nhỏ không liên quan chưa chắc có cohesion cao?

### Điểm đối chiếu

Hãy thử trả lời trước rồi mới so sánh. Cách diễn đạt có thể khác; lập luận cần tương ứng.

1. Mức liên quan giữa các phần của lớp; nên cao (Thuật ngữ chính).
2. Mức lớp phụ thuộc vào chi tiết của lớp khác; nên thấp (Thuật ngữ chính).
3. Cộng doanh thu, định dạng văn bản và ghi kết quả (Ví dụ giải từng bước).
4. `Report` chỉ biết interface, nên có thể dùng bất kỳ đầu ra nào mà không sửa nó (Mã mẫu).
5. Hai phiên bản in cùng đầu ra với cùng dữ liệu (Ví dụ giải từng bước).
6. Kích thước không phải mục tiêu. Cohesion đòi hỏi mọi thành viên cùng phục vụ một nhiệm vụ rõ ràng (Lỗi thường gặp; Trường hợp biên).
