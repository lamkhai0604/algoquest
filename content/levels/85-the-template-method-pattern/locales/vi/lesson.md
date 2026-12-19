# Mẫu Template Method

## [objectives] Mục tiêu học tập

- Nêu vấn đề Template Method giải quyết: nhiều lớp lặp lại cùng chuỗi bước và chỉ khác vài bước.
- Viết lớp cơ sở có phương thức `final` cố định thứ tự bước, các bước trừu tượng và hook tùy chọn.
- Thêm lớp con chỉ điền các bước.
- Phân biệt Template Method với Strategy: kế thừa so với composition (kết hợp đối tượng).

### Thuật ngữ chính

- **Template method (phương thức khuôn mẫu).** Phương thức trong lớp cơ sở gọi một chuỗi bước cố định, trong đó có bước do lớp con cung cấp.
- **Abstract step (bước trừu tượng).** Bước mà lớp cơ sở khai báo nhưng không cài đặt, ở đây là `header` và `line`.
- **Hook (bước tùy chọn có cài đặt mặc định).** Bước có thân mặc định (thường rỗng) mà lớp con có thể ghi đè, ở đây là `footer` và `showTotal`.
- **Final method (phương thức final).** Phương thức lớp con không ghi đè được. Nó giữ chuỗi bước cố định.
- **Inversion of control (đảo ngược điều khiển).** Lớp cơ sở gọi lớp con, không phải ngược lại.
- **Behavioral pattern (mẫu hành vi).** Mẫu về cách các đối tượng chia việc và giao tiếp.

## [problem-hook] Vấn đề mở đầu

Một chương trình tạo báo cáo văn bản và báo cáo CSV. Cả hai làm cùng việc: viết tiêu đề, viết một dòng cho mỗi giá trị, có thể viết tổng và chân trang. Nếu mỗi lớp báo cáo lặp lại vòng lặp, sửa vòng lặp hoặc thêm quy tắc mới (luôn viết tổng) phải sao chép vào mọi lớp.

Template Method đặt chuỗi bước vào một chỗ. Lớp cơ sở sở hữu `generate`, gọi `header`, `line` cho mỗi giá trị, tổng tùy chọn và `footer`. Lớp con chỉ điền phần khác nhau.

## [intuition] Cách hiểu trực quan

Một thẻ công thức nướng bánh: làm nóng lò, trộn, nướng, để nguội. Bánh nào cũng theo bốn bước đó theo thứ tự đó. Bánh sô-cô-la và bánh chanh chỉ khác bước "trộn".

Thẻ công thức là phương thức khuôn mẫu. Mỗi loại bánh điền bước trộn của riêng mình.

## [when-to-use] Khi nào nên dùng

- Nhiều lớp dùng chung một chuỗi bước và chỉ khác vài bước.
- Thứ tự các bước không được để lớp con đổi.
- Bạn muốn mã dùng chung nằm một chỗ và lớp con chỉ thêm phần khác biệt.

Không nên dùng khi:

- Thuật toán cần được thay trên cùng một đối tượng, độc lập với phần còn lại: strategy (composition, kết hợp đối tượng) phù hợp hơn. (Với Template Method, vẫn chọn được một lớp con có sẵn lúc chạy.)
- Hệ thống lớp sẽ sâu chỉ để thay một bước nhỏ.
- Lớp con cần tự đổi thứ tự các bước.
- Chỉ có một cách cài đặt và không có dấu hiệu sẽ thêm.

| | Template Method | Strategy |
|---|---|---|
| Cơ chế | Kế thừa: lớp con điền các bước | Composition: truyền vào một đối tượng |
| Cái thay đổi | Vài bước trong một chuỗi cố định | Cả thuật toán |
| Chọn khi nào | Các bước cố định theo lớp con; vẫn chọn được lớp con lúc chạy | Có thể thay strategy trên cùng đối tượng lúc chạy |
| Điều khiển | Lớp cơ sở gọi lớp con | Đối tượng ngữ cảnh gọi Strategy |

## [template-code] Mã mẫu

```java
import java.util.List;

abstract class Report {
    final String generate(List<Integer> values) {
        StringBuilder out = new StringBuilder(header());
        for (int v : values) {
            out.append(line(v));
        }
        if (showTotal()) {
            int total = 0;
            for (int v : values) {
                total += v;
            }
            out.append(line(total));
        }
        return out.append(footer()).toString();
    }

    abstract String header();

    abstract String line(int value);

    String footer() {
        return "";
    }

    boolean showTotal() {
        return false;
    }
}

class TextReport extends Report {
    String header() {
        return "Sales\n";
    }

    String line(int value) {
        return "- " + value + "\n";
    }
}

class CsvReport extends Report {
    String header() {
        return "value\n";
    }

    String line(int value) {
        return value + "\n";
    }

    String footer() {
        return "end";
    }

    boolean showTotal() {
        return true;
    }
}

public class Main {
    public static void main(String[] args) {
        List<Integer> values = List.of(5, 7);
        System.out.println(new TextReport().generate(values));
        System.out.println(new CsvReport().generate(values));
    }
}
```

Kết quả:

```text
Sales
- 5
- 7

value
5
7
12
end
```

`Report.generate` là `final`: lớp con không đổi được thứ tự. Nó viết tiêu đề, viết một `line` cho mỗi giá trị, thêm dòng tổng khi `showTotal()` cho phép, rồi nối `footer`. `header` và `line` là trừu tượng, nên mọi lớp con phải cung cấp. `footer` và `showTotal` là hook có mặc định (chân trang rỗng, không có tổng). `TextReport` cung cấp hai bước bắt buộc. `CsvReport` còn ghi đè cả hai hook để thêm dòng tổng và chân trang `end`.

## [complexity] Chi phí và giới hạn

`generate` duyệt các giá trị một lượt để viết dòng, và một lượt nữa để cộng khi cần tổng, nên tỉ lệ với số giá trị. Gọi một bước bị ghi đè là một lời gọi phương thức ảo.

Cái giá là thiết kế: lớp cơ sở và các lớp con gắn với nhau. Đổi khuôn mẫu có thể làm hỏng mọi lớp con, và hệ thống lớp sâu khó theo dõi.

## [common-mistakes] Lỗi thường gặp

- Cho lớp con ghi đè chính phương thức khuôn mẫu. Hãy đánh dấu `final` để thứ tự cố định.
- Làm mọi bước đều trừu tượng, nên mỗi lớp con phải viết nhiều phương thức gần như luôn giống nhau. Hãy dùng hook có mặc định.
- Gọi bước có thể ghi đè từ hàm khởi tạo, khi lớp con chưa sẵn sàng.
- Dùng kế thừa để thay đổi thứ cần hoán đổi trên một đối tượng đã có. Strategy phù hợp hơn ở đó.
- Đặt quá nhiều bước vào khuôn mẫu, khiến lớp con khó theo dõi chuỗi.

## [edge-cases] Trường hợp biên

- Danh sách giá trị rỗng: `TextReport` chỉ in tiêu đề; `CsvReport` in tiêu đề, dòng tổng `0` và chân trang.
- Hook như `footer` có mặc định là chuỗi rỗng, nên `TextReport` không cần mã cho nó.
- Tổng của `5` và `7` là `12`, được viết bằng cùng phương thức `line` như các giá trị khác.
- Loại báo cáo mới là một lớp con mới; `generate` không đổi.

## [worked-example] Ví dụ giải từng bước

**Bài toán.** Lần theo `new CsvReport().generate(List.of(5, 7))`.

1. `header()` trả về `value` và xuống dòng.
2. Với `5`, `line(5)` trả về `5` và xuống dòng. Với `7`, tương tự cho `7`.
3. `showTotal()` là `true` với `CsvReport`, nên tổng `12` được thêm bằng `line(12)`.
4. `footer()` trả về `end`.

Báo cáo văn bản dùng `showTotal()` mặc định (false) và `footer` rỗng mặc định, nên chỉ viết tiêu đề và hai dòng: `Sales`, `- 5`, `- 7`. Văn bản đó đã kết thúc bằng xuống dòng, và `println` thêm một lần nữa, nên có một dòng trống theo sau.

**Đáp án.** Báo cáo văn bản in ba dòng rồi một dòng trống; báo cáo CSV in `value`, `5`, `7`, `12` và `end`.

## [check-your-understanding] Nắm vững kiến thức

Hãy đóng bài học và tự trả lời từng câu hỏi dưới đây bằng lời của mình, bằng cách nói thành tiếng hoặc viết vài dòng. Thử trả lời trước, rồi so sánh với phần Điểm đối chiếu. Nếu còn thiếu ý, hãy xem lại phần bài học được nhắc đến rồi thử lại. Đây là phần tự luyện: câu trả lời không được chấm điểm hay lưu lại.

1. Template Method giải quyết vấn đề gì?
2. Vì sao `generate` là `final`?
3. Bước trừu tượng và hook khác nhau thế nào?
4. Bước nào của `CsvReport` thêm tổng?
5. Template Method khác Strategy thế nào?
6. Khi nào Template Method không phù hợp?

### Điểm đối chiếu

Hãy thử trả lời trước rồi mới so sánh. Cách diễn đạt có thể khác; lập luận cần tương ứng.

1. Nhiều lớp lặp lại cùng chuỗi và chỉ khác vài bước (Vấn đề mở đầu).
2. Để lớp con không đổi được thứ tự các bước (Thuật ngữ chính; Mã mẫu).
3. Lớp con phải cài đặt bước trừu tượng; hook có mặc định mà lớp con có thể ghi đè (Thuật ngữ chính).
4. Hook `showTotal` trả `true`, nên `generate` thêm dòng tổng (Mã mẫu).
5. Template Method dùng kế thừa và cố định chuỗi; Strategy truyền vào một đối tượng và thay cả thuật toán (Khi nào nên dùng).
6. Khi bước cần hoán đổi trên một đối tượng đã có hoặc hệ thống lớp sẽ sâu chỉ để thay một bước nhỏ (Khi nào nên dùng).
