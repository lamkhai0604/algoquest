# Mẫu Singleton và cái giá của nó

## [objectives] Mục tiêu học tập

- Nêu Singleton đảm bảo điều gì: một thể hiện duy nhất với một điểm truy cập toàn cục.
- Viết Singleton bằng `enum` một phần tử.
- Giải thích ba cái giá: trạng thái toàn cục ẩn, phụ thuộc ẩn và kiểm thử khó hơn.
- Thay Singleton bằng đối tượng truyền qua hàm khởi tạo, và nói khi nào dùng cách nào.

### Thuật ngữ chính

- **Singleton.** Lớp có đúng một thể hiện, truy cập được từ mọi nơi trong chương trình.
- **Global state (trạng thái toàn cục).** Dữ liệu mà mọi đoạn mã đều đọc hoặc đổi được, nên một thay đổi ở nơi này ảnh hưởng mã ở rất xa.
- **Hidden dependency (phụ thuộc ẩn).** Lớp dùng một thứ (ở đây là `AppConfig.INSTANCE`) mà thứ đó không xuất hiện trong hàm khởi tạo hay tham số.
- **Dependency injection (truyền đối tượng phụ thuộc từ bên ngoài).** Đưa cho lớp các đối tượng nó cần từ bên ngoài, thường qua hàm khởi tạo, thay vì để lớp tự tìm.
- **Single-element enum (enum một phần tử).** `enum` chỉ có một hằng. Java tạo hằng đó đúng một lần, cho ra Singleton với rất ít mã.
- **Creational pattern (mẫu khởi tạo).** Mẫu về cách tạo đối tượng.

## [problem-hook] Vấn đề mở đầu

Chương trình cần một đối tượng dùng chung, ví dụ cấu hình ứng dụng: ngôn ngữ, giao diện, đường dẫn tệp. Hai bản sẽ không thống nhất. Singleton đảm bảo chỉ có một thể hiện và cho mã trong chương trình một điểm truy cập chung, `AppConfig.INSTANCE`.

Đó cũng chính là điểm nguy hiểm. Lớp nào cũng đọc hoặc đổi được cấu hình mà không nói ra, và một bài kiểm thử đổi ngôn ngữ sẽ để lại thay đổi đó cho bài kiểm thử sau. Bài này cho thấy mẫu và cái giá của nó, để bạn chọn có chủ đích chứ không theo thói quen.

## [intuition] Cách hiểu trực quan

Một thị trấn chỉ có một văn phòng thị trưởng. Ai cũng biết địa chỉ và không thể có hai nơi. Điều đó tiện. Nhưng nếu ai cũng vào được và viết lại luật của thị trấn, bạn không bao giờ chắc luật là gì khi đến nơi.

Singleton là văn phòng duy nhất đó. Truyền cấu hình vào giống như đưa cho mỗi khách một bản luật họ cần.

## [when-to-use] Khi nào nên dùng

- Đúng một thể hiện là quy tắc thật của bài toán, như một kết nối tới thiết bị hoặc một sổ đăng ký.
- Đối tượng được tạo một lần rồi chỉ đọc, nên không có trạng thái thay đổi để lan ra.
- Nền tảng đã cung cấp sẵn: `Runtime.getRuntime()` trả về `Runtime` duy nhất của ứng dụng đang chạy.

Không nên dùng khi:

- Đối tượng giữ dữ liệu thay đổi: mỗi thay đổi lan tới mọi nơi dùng nó.
- Bạn muốn kiểm thử một lớp riêng lẻ: thể hiện dùng chung mang trạng thái từ bài kiểm thử này sang bài sau.
- Bạn chỉ cần "một cái trong chương trình này" cho tiện: hãy tạo một lần và truyền cho các lớp cần.
- Nhiều luồng cùng dùng và bạn chưa làm cho nó an toàn với luồng.

| | Singleton | Đối tượng truyền vào |
|---|---|---|
| Lớp lấy nó bằng cách | `AppConfig.INSTANCE`, từ mọi nơi | Qua hàm khởi tạo |
| Phụ thuộc có thấy được không? | Không | Có, ngay ở hàm khởi tạo |
| Kiểm thử dùng được đối tượng khác? | Khó | Dễ |
| Đảm bảo chỉ một thể hiện? | Có | Không, nơi tạo phải chỉ tạo một |

## [template-code] Mã mẫu

```java
enum AppConfig {
    INSTANCE;

    private String language = "en";

    String language() {
        return language;
    }

    void setLanguage(String language) {
        this.language = language;
    }
}

class Greeter {
    String greet() {
        return AppConfig.INSTANCE.language().equals("vi") ? "Xin chao" : "Hello";
    }
}

class Settings {
    private String language = "en";

    String language() {
        return language;
    }

    void setLanguage(String language) {
        this.language = language;
    }
}

class PassedGreeter {
    private final Settings settings;

    PassedGreeter(Settings settings) {
        this.settings = settings;
    }

    String greet() {
        return settings.language().equals("vi") ? "Xin chao" : "Hello";
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(AppConfig.INSTANCE == AppConfig.INSTANCE);
        Greeter greeter = new Greeter();
        System.out.println(greeter.greet());
        AppConfig.INSTANCE.setLanguage("vi");
        System.out.println(greeter.greet());
        // A second "test" starts from the same shared state.
        System.out.println(new Greeter().greet());

        PassedGreeter first = new PassedGreeter(new Settings());
        Settings other = new Settings();
        other.setLanguage("vi");
        PassedGreeter second = new PassedGreeter(other);
        System.out.println(first.greet());
        System.out.println(second.greet());
    }
}
```

Kết quả:

```text
true
Hello
Xin chao
Xin chao
Hello
Xin chao
```

`AppConfig` là `enum` với một hằng `INSTANCE`, nên Java tạo đúng một đối tượng, và `println` đầu tiên so sánh nó với chính nó: `true`. `Greeter` đọc ngôn ngữ từ đó mà không cần tham số, đó là phụ thuộc ẩn. Sau `setLanguage("vi")`, mọi `Greeter`, kể cả cái mới tạo, đều chào bằng tiếng Việt: trạng thái được dùng chung. `PassedGreeter` nhận `Settings` qua hàm khởi tạo, nên hai bộ chào với hai đối tượng cấu hình cho kết quả khác nhau.

## [complexity] Chi phí và giới hạn

Lúc chạy, Singleton rất rẻ: sau khi lớp được khởi tạo ở lần dùng đầu, đọc nó chỉ là truy cập một trường. Cái giá thật nằm ở thiết kế. Mọi lớp dùng nó đều gắn với đúng một tên toàn cục đó, và mọi thay đổi trạng thái đều thấy được ở khắp nơi.

Với nhiều luồng, câu hỏi trở thành thể hiện được tạo thế nào và trạng thái được bảo vệ ra sao. Java tạo hằng `enum` một lần, khi lớp enum được khởi tạo. Điều đó không làm các thay đổi sau này với dữ liệu bên trong trở nên an toàn: nếu nhiều luồng cùng đổi, vẫn cần đồng bộ hóa.

## [common-mistakes] Lỗi thường gặp

- Tạo Singleton vì "hôm nay chương trình chỉ có một". Đó là sự thật của hiện tại, không phải quy tắc của bài toán.
- Để trạng thái thay đổi được bên trong, khiến các bài kiểm thử và mã không liên quan ảnh hưởng nhau.
- Đọc nó từ sâu bên trong lớp, nên không ai thấy từ hàm khởi tạo rằng lớp phụ thuộc vào nó.
- Viết bản tự làm với hàm khởi tạo không private, hoặc tạo thể hiện muộn mà không bảo vệ khỏi nhiều luồng, nên có thể xuất hiện thể hiện thứ hai.
- Coi nó là nơi chứa mọi thứ dùng chung không liên quan.

## [edge-cases] Trường hợp biên

- `println` đầu so sánh `AppConfig.INSTANCE == AppConfig.INSTANCE`: Singleton luôn là cùng một đối tượng, nên in `true`.
- Trạng thái còn lại giữa các lần dùng: sau `setLanguage("vi")`, một `Greeter` mới cũng in `Xin chao`.
- Các bài kiểm thử chạy theo thứ tự bất kỳ có thể đạt hoặc hỏng tùy bài trước để lại gì trong thể hiện.
- Truyền đối tượng vào không đảm bảo chỉ có một; nơi tạo nó phải lo điều đó.

## [worked-example] Ví dụ giải từng bước

**Bài toán.** Lần theo bốn dòng đầu của đầu ra.

1. `AppConfig.INSTANCE == AppConfig.INSTANCE` so sánh một đối tượng với chính nó: `true`.
2. Ngôn ngữ là `en`, nên `greeter.greet()` in `Hello`.
3. `setLanguage("vi")` đổi đối tượng dùng chung duy nhất. Giờ `greeter.greet()` in `Xin chao`.
4. `new Greeter().greet()` là bộ chào mới, nhưng nó đọc cùng đối tượng dùng chung, nên cũng in `Xin chao`.

Hai dòng cuối dùng `PassedGreeter`. Bộ đầu nhận `Settings` mới (`en`): `Hello`. Bộ thứ hai nhận `Settings` đặt `vi`: `Xin chao`. Mỗi bộ chào có cấu hình riêng nên không có gì lan sang.

**Đáp án.** Sáu dòng đã nêu.

## [check-your-understanding] Nắm vững kiến thức

Hãy đóng bài học và tự trả lời từng câu hỏi dưới đây bằng lời của mình, bằng cách nói thành tiếng hoặc viết vài dòng. Thử trả lời trước, rồi so sánh với phần Điểm đối chiếu. Nếu còn thiếu ý, hãy xem lại phần bài học được nhắc đến rồi thử lại. Đây là phần tự luyện: câu trả lời không được chấm điểm hay lưu lại.

1. Singleton đảm bảo điều gì?
2. `enum` một phần tử tạo ra Singleton bằng cách nào?
3. Vì sao `Greeter` mới in `Xin chao`?
4. Phụ thuộc ẩn là gì?
5. Truyền `Settings` vào giúp kiểm thử thế nào?
6. Khi nào Singleton là lựa chọn hợp lý?

### Điểm đối chiếu

Hãy thử trả lời trước rồi mới so sánh. Cách diễn đạt có thể khác; lập luận cần tương ứng.

1. Một thể hiện với một điểm truy cập (Thuật ngữ chính).
2. Java tạo hằng duy nhất đó một lần, nên chỉ có một đối tượng (Mã mẫu).
3. Nó đọc cùng đối tượng dùng chung vốn đã bị đổi (Trường hợp biên).
4. Lớp dùng thứ không xuất hiện trong hàm khởi tạo hay tham số (Thuật ngữ chính).
5. Bài kiểm thử tự tạo `Settings` và không có gì mang sang bài khác (Khi nào nên dùng; Trường hợp biên).
6. Khi một thể hiện là quy tắc thật và đối tượng được tạo một lần, chỉ đọc (Khi nào nên dùng).
