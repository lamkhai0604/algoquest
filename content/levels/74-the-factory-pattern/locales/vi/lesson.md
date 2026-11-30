# Mẫu Factory

## [objectives] Mục tiêu học tập

- Giải thích design pattern (mẫu thiết kế) là gì và factory (bộ phận tạo đối tượng) giải quyết vấn đề nào.
- Viết static factory đơn giản trả về kiểu interface.
- Giữ mã phía dùng không cần `new` các lớp cụ thể.
- Xử lý yêu cầu không nhận biết bằng đối tượng an toàn thay cho `null`.
- Nêu giới hạn của simple factory: quyết định chọn lớp vẫn nằm ở một nơi.

### Thuật ngữ chính

- **Design pattern.** Giải pháp có tên, dùng lại được cho vấn đề thiết kế thường gặp. Đây là cấu trúc để nhận ra, không phải đoạn mã để sao chép.
- **Factory.** Mã chuyên tạo đối tượng, để mã khác không phải chọn lớp cụ thể.
- **Simple factory (factory đơn giản).** Lớp có phương thức static như `create(format)` trả đối tượng phù hợp. Bài này dùng dạng đó.
- **Product (sản phẩm).** Đối tượng factory trả về, được dùng qua interface như `Exporter`.
- **Client (phía dùng).** Mã yêu cầu sản phẩm từ factory và dùng qua interface.
- **Null object (đối tượng thay null).** Đối tượng an toàn thay cho `null`, như `UnsupportedExporter`.
- **Creational pattern (mẫu khởi tạo).** Mẫu về cách tạo đối tượng.
- **Factory Method.** Mẫu liên quan trong bộ mẫu kinh điển, trong đó lớp con quyết định tạo đối tượng nào. Bài này dạy dạng static đơn giản hơn.

## [problem-hook] Vấn đề mở đầu

Ứng dụng quản lý công việc xuất danh sách ra CSV hoặc văn bản thuần. Mã cần xuất dữ liệu viết `new CsvExporter()` hoặc `new TextExporter()` ở nhiều nơi, kèm `if` để chọn từ chuỗi người dùng nhập. Khi thêm định dạng thứ ba, mọi nơi đó đều phải sửa và có nơi bị bỏ sót.

Factory gom quyết định về một nơi. Client yêu cầu định dạng và nhận đối tượng có thể `export`; không cần nhắc tên lớp cụ thể. Đây là mẫu đầu tiên trong ba mẫu của mô-đun, mỗi mẫu giải quyết vấn đề đã gặp từ OOP 17 đến OOP 20.

## [intuition] Cách hiểu trực quan

Quầy cà phê nhận yêu cầu “một flat white” rồi đưa bạn một cốc. Bạn không tự đến máy chọn hạt; quầy quyết định cách pha. Quán đổi máy cũng không làm yêu cầu của bạn đổi.

Factory là quầy. Client nói cần gì, factory chọn lớp tạo ra sản phẩm đó.

## [when-to-use] Khi nào nên dùng

- Lớp cụ thể cần tạo phụ thuộc vào đầu vào (định dạng, loại, thiết lập).
- Cùng chuỗi `if` chọn lớp xuất hiện ở nhiều nơi.
- Client nên phụ thuộc vào interface thay vì lớp cụ thể (OOP 18, DIP).
- Muốn chỉ có một nơi cần sửa khi thêm loại mới.

## [template-code] Mã mẫu

```java
import java.util.ArrayList;
import java.util.List;

class Task {
    final String title;
    final int priority;

    Task(String title, int priority) {
        this.title = title;
        this.priority = priority;
    }
}

interface Exporter {
    String export(List<Task> tasks);
}

class CsvExporter implements Exporter {
    public String export(List<Task> tasks) {
        StringBuilder out = new StringBuilder("title,priority");
        for (Task t : tasks) {
            out.append("\n").append(t.title).append(",").append(t.priority);
        }
        return out.toString();
    }
}

class TextExporter implements Exporter {
    public String export(List<Task> tasks) {
        StringBuilder out = new StringBuilder();
        for (Task t : tasks) {
            out.append("- ").append(t.title).append(" (p").append(t.priority).append(")\n");
        }
        return out.toString().trim();
    }
}

class UnsupportedExporter implements Exporter {
    private final String format;

    UnsupportedExporter(String format) {
        this.format = format;
    }

    public String export(List<Task> tasks) {
        return "unsupported format: " + format;
    }
}

class ExporterFactory {
    static Exporter create(String format) {
        if (format.equals("csv")) {
            return new CsvExporter();
        }
        if (format.equals("text")) {
            return new TextExporter();
        }
        return new UnsupportedExporter(format);
    }
}

public class Main {
    public static void main(String[] args) {
        List<Task> tasks = new ArrayList<>();
        tasks.add(new Task("Write report", 2));
        tasks.add(new Task("Call Ann", 1));
        System.out.println(ExporterFactory.create("csv").export(tasks));
        System.out.println(ExporterFactory.create("text").export(tasks));
        System.out.println(ExporterFactory.create("xml").export(tasks));
    }
}
```

Đầu ra:

```text
title,priority
Write report,2
Call Ann,1
- Write report (p2)
- Call Ann (p1)
unsupported format: xml
```

`ExporterFactory.create` là nơi duy nhất nhắc tên `CsvExporter`, `TextExporter` và `UnsupportedExporter`. Client trong `main` giữ `Exporter` và gọi `export`. Với định dạng không nhận biết như `xml`, factory trả `UnsupportedExporter`; phương thức `export` của nó báo vấn đề, nên client không bao giờ nhận `null`.

## [complexity] Chi phí và giới hạn

Gọi factory tốn một lời gọi phương thức và một `new`. Quyết định bên trong mất thời gian tỷ lệ với số định dạng được kiểm tra, vốn ít.

Mẫu không xóa chuỗi `if`; nó chuyển chuỗi về một nơi. Thêm định dạng vẫn cần thêm lớp và một dòng trong factory: một lần sửa thay vì nhiều lần. Với tập loại lớn hoặc hay đổi, registry (bảng ánh xạ tên tới bộ tạo) có thể thay chuỗi điều kiện.

## [common-mistakes] Lỗi thường gặp

- Gọi `new` lớp cụ thể khắp mã client, bỏ qua factory.
- Trả `null` cho loại không nhận biết. Trong phiên bản này, truyền `null` làm đối số `format` cho `create` cũng gây lỗi vì gọi `equals` trên `null`. Lời gọi tiếp theo trên một kết quả `null` sẽ thất bại với `NullPointerException`; đối tượng an toàn hoặc kết quả rõ ràng tốt hơn.
- Biến factory thành nơi chứa mọi logic khởi tạo không liên quan. Nó chỉ nên chọn và tạo.
- Dùng factory cho lớp chỉ có một cách triển khai và không bao giờ đổi. `new` trực tiếp rõ hơn.
- Trả kiểu cụ thể thay vì interface, làm phụ thuộc quay lại.

## [edge-cases] Trường hợp biên

- Danh sách công việc rỗng: `CsvExporter` chỉ trả dòng tiêu đề `title,priority`.
- Tên định dạng phân biệt hoa thường: `"CSV"` không khớp `"csv"` và nhận bộ xuất không hỗ trợ.
- Hai client yêu cầu cùng định dạng sẽ nhận hai đối tượng xuất riêng.
- Factory có thể đọc lựa chọn từ thiết lập để client thậm chí không cần biết định dạng.

## [worked-example] Ví dụ giải từng bước

**Bài toán.** Thêm định dạng `json` và chỉ ra phần thay đổi.

1. Viết `class JsonExporter implements Exporter`.
2. Thêm một dòng trong `ExporterFactory.create`: `if (format.equals("json")) { return new JsonExporter(); }`.
3. Client không đổi: yêu cầu `"json"` và nhận `Exporter`.

Lần theo mã mẫu: `create("csv")` trả `CsvExporter`. Nó in tiêu đề `title,priority` và một dòng mỗi công việc: `Write report,2` và `Call Ann,1`. `create("text")` in `- Write report (p2)` và `- Call Ann (p1)`. `create("xml")` trả `UnsupportedExporter`, in `unsupported format: xml`.

**Đáp án.** Đầu ra là sáu dòng đã nêu. Định dạng mới cần một lớp mới và một dòng factory; client giữ nguyên.

## [check-your-understanding] Nắm vững kiến thức

Hãy đóng bài học và tự trả lời từng câu hỏi dưới đây bằng lời của mình, bằng cách nói thành tiếng hoặc viết vài dòng. Thử trả lời trước, rồi so sánh với phần Điểm đối chiếu. Nếu còn thiếu ý, hãy xem lại phần bài học được nhắc đến rồi thử lại. Đây là phần tự luyện: câu trả lời không được chấm điểm hay lưu lại.

1. Factory giải quyết vấn đề gì cho mã client?
2. Chuỗi `if` chọn lớp nằm ở đâu sau khi thêm factory?
3. Vì sao factory trả kiểu `Exporter` thay vì `CsvExporter`?
4. Vì sao trả `UnsupportedExporter` thay cho `null` khi không nhận biết định dạng?
5. Hai thay đổi nào thêm định dạng `json`?
6. Khi nào không đáng thêm factory?

### Điểm đối chiếu

Hãy thử trả lời trước rồi mới so sánh. Cách diễn đạt có thể khác; lập luận cần tương ứng.

1. Client không còn nhắc tên lớp cụ thể hoặc lặp quyết định chọn; chỉ yêu cầu loại rồi dùng interface (Vấn đề mở đầu; Thuật ngữ chính).
2. Bên trong factory, ở một nơi (Chi phí và giới hạn).
3. Để client phụ thuộc vào interface và nhận được bất kỳ bộ xuất nào (Lỗi thường gặp; Mã mẫu).
4. Client vẫn gọi `export` an toàn, kết quả cho biết vấn đề; `null` sẽ gây `NullPointerException` ở lời gọi sau (Lỗi thường gặp; Thuật ngữ chính).
5. Một lớp mới triển khai `Exporter` và một dòng trong factory (Ví dụ giải từng bước).
6. Khi chỉ có một cách triển khai sẽ không đổi, hoặc lựa chọn vốn đã nằm ở một nơi duy nhất (Lỗi thường gặp).
