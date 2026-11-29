# Unit test, dependency injection và bài tổng hợp Quản lý thư viện

## [objectives] Mục tiêu học tập

- Viết unit test (kiểm thử đơn vị) nhỏ: chuẩn bị dữ liệu, thực hiện thao tác và kiểm tra một kết quả.
- Giải thích vì sao kiểm thử riêng một lớp giúp tìm lỗi nhanh.
- Truyền đối tượng phụ thuộc vào lớp qua hàm khởi tạo: dependency injection (truyền đối tượng phụ thuộc từ bên ngoài).
- Thay đối tượng phụ thuộc thật bằng fake khi kiểm thử.
- Đọc lần chạy kết thúc bằng `0 failures` và giải thích đầu ra khi kiểm tra thất bại.

### Thuật ngữ chính

- **Unit test.** Phép kiểm tra tự động nhỏ cho một phần mã, như phương thức, với kết quả đạt hoặc không đạt.
- **Arrange, act, assert.** Ba phần: chuẩn bị dữ liệu, chạy mã, kiểm tra kết quả.
- **Dependency (đối tượng phụ thuộc).** Đối tượng khác mà lớp cần để làm việc, như `Notifier`.
- **Dependency injection.** Cấp đối tượng phụ thuộc cho lớp từ bên ngoài, thường qua hàm khởi tạo, thay vì để lớp tự tạo.
- **Fake (đối tượng thay thế đơn giản).** Đối tượng dùng thay khi kiểm thử, như `FakeNotifier`, ghi lại nội dung đã gửi.
- **Test double (đối tượng thế thân khi kiểm thử).** Bất kỳ đối tượng nào dùng thay trong kiểm thử. Fake là một loại.
- **Regression (lỗi hồi quy).** Lỗi đã sửa quay lại, hoặc lỗi mới trong hành vi cũ. Kiểm thử giúp phát hiện.
- **JUnit.** Thư viện kiểm thử Java phổ biến. Bài này dùng `main` thông thường và phương thức `check` nhỏ để không phải cài thêm gì.

## [problem-hook] Vấn đề mở đầu

Một ví cần gửi cảnh báo khi số dư dưới 1000. Kiểm thử bằng lớp email thật sẽ gửi email thật mỗi lần chạy. Nếu không có kiểm thử, thay đổi sau này trong `pay` có thể làm hỏng cảnh báo mà không ai biết cho tới khi khách hàng phàn nàn.

Hai thói quen giải quyết việc này: viết kiểm thử nhỏ chạy nhanh, và cấp bộ thông báo cho ví từ ngoài để kiểm thử truyền fake vào được. Mô-đun kết thúc bằng bài tổng hợp Quản lý thư viện xây theo cách này.

## [intuition] Cách hiểu trực quan

Người ta kiểm tra máy báo khói bằng nút bấm, không phải đốt nhà. Nút bấm thay nguy hiểm thật bằng tín hiệu thay thế an toàn mà vẫn kiểm tra chuông hoạt động.

Fake notifier chính là nút đó: thay email thật bằng đối tượng an toàn ghi lại nội dung đáng lẽ được gửi, để kiểm thử xem xét.

## [when-to-use] Khi nào nên dùng

- Thay mã và muốn biết ngay hành vi cũ còn hoạt động không.
- Lớp dùng thứ chậm, tốn kém hoặc có rủi ro: email, mạng, đồng hồ.
- Muốn ghi lại hành vi mong đợi bằng ví dụ chạy được.
- Refactor (OOP 19) và cần lưới an toàn.

## [template-code] Mã mẫu

```java
interface Notifier {
    void send(String to, String message);
}

class EmailNotifier implements Notifier {
    public void send(String to, String message) {
        System.out.println("email to " + to + ": " + message);
    }
}

class FakeNotifier implements Notifier {
    int sent = 0;
    String lastMessage = "";

    public void send(String to, String message) {
        sent = sent + 1;
        lastMessage = message;
    }
}

class Wallet {
    private final Notifier notifier;
    private long balanceCents;

    Wallet(Notifier notifier, long balanceCents) {
        this.notifier = notifier;
        this.balanceCents = balanceCents;
    }

    boolean pay(long amountCents) {
        if (amountCents <= 0 || amountCents > balanceCents) {
            return false;
        }
        balanceCents = balanceCents - amountCents;
        if (balanceCents < 1000) {
            notifier.send("owner", "low balance: " + balanceCents);
        }
        return true;
    }

    long getBalanceCents() {
        return balanceCents;
    }
}

public class Main {
    static int failures = 0;

    static void check(String name, Object expected, Object actual) {
        if (expected.equals(actual)) {
            System.out.println("PASS " + name);
        } else {
            failures = failures + 1;
            System.out.println("FAIL " + name + ": expected " + expected + " but was " + actual);
        }
    }

    public static void main(String[] args) {
        FakeNotifier fake = new FakeNotifier();
        Wallet wallet = new Wallet(fake, 1500);
        check("pay accepted", true, wallet.pay(200));
        check("no alert above limit", 0, fake.sent);
        check("pay too much rejected", false, wallet.pay(5000));
        check("pay to low balance", true, wallet.pay(400));
        check("alert sent once", 1, fake.sent);
        check("alert text", "low balance: 900", fake.lastMessage);
        check("balance", 900L, wallet.getBalanceCents());
        System.out.println(failures + " failures");
        new Wallet(new EmailNotifier(), 1100).pay(200);
    }
}
```

Đầu ra:

```text
PASS pay accepted
PASS no alert above limit
PASS pay too much rejected
PASS pay to low balance
PASS alert sent once
PASS alert text
PASS balance
0 failures
email to owner: low balance: 900
```

`Wallet` nhận `Notifier` trong hàm khởi tạo, nên không biết mình đang dùng email hay fake. Mỗi `check` so sánh giá trị mong đợi với thực tế và in `PASS` hoặc `FAIL`. Sau kiểm thử, `EmailNotifier` thật được dùng một lần để minh họa cùng ví hoạt động với đối tượng phụ thuộc khác. Số dư đi từ 1500, 1300 đến 900; cảnh báo gửi một lần khi xuống dưới 1000.

## [complexity] Chi phí và giới hạn

Viết test tốn thời gian và mỗi lần chạy cũng tốn một chút thời gian. Test trên một đối tượng với fake thường chạy rất nhanh (thường dưới một millisecond trên máy tính thông thường), nên có thể chạy hàng nghìn test sau mỗi thay đổi.

Chi phí không kiểm thử tăng theo mã: mỗi thay đổi cần kiểm tra thủ công, lỗi phát hiện muộn tốn công tìm hơn. Dependency injection thêm một tham số hàm khởi tạo cho mỗi đối tượng phụ thuộc, chi phí nhỏ so với khả năng linh hoạt mang lại.

## [common-mistakes] Lỗi thường gặp

- Kiểm tra nhiều việc trong một phép kiểm tra. Khi thất bại, không biết hành vi nào hỏng.
- Dùng đối tượng phụ thuộc thật trong unit test. Kiểm thử chậm hoặc gây tác động phụ.
- Để lớp tự tạo đối tượng phụ thuộc trong hàm khởi tạo (`new EmailNotifier()`), khiến không thể truyền fake.
- Viết kiểm thử luôn đạt dù mã làm gì, chẳng hạn không kiểm tra kết quả.
- Bỏ trường hợp bị từ chối. Kiểm tra “thanh toán quá số dư bị từ chối” quan trọng ngang kiểm tra thành công.

## [edge-cases] Trường hợp biên

- Phép kiểm tra dùng `expected.equals(actual)` cần kiểu khớp nhau: `900L` và `900` là các đối tượng khác nhau.
- Fake có thể đếm lời gọi (`sent`) và giữ thông điệp cuối để kiểm tra.
- Hành động bị từ chối không được gửi cảnh báo: kiểm thử kiểm tra `sent` vẫn là `0`.
- Nếu kiểm tra thất bại, dòng `FAIL name: expected ... but was ...` cho thấy cả hai giá trị.

## [worked-example] Ví dụ giải từng bước

**Bài toán.** Lần theo các kiểm thử ví, rồi đọc bài tổng hợp Quản lý thư viện.

1. `Wallet(fake, 1500)`. `pay(200)` được chấp nhận: số dư 1300, trên 1000, nên không cảnh báo: `fake.sent` là `0`.
2. `pay(5000)` bị từ chối: số dư không đổi.
3. `pay(400)`: số dư 900, dưới 1000, nên notifier được gọi một lần với `low balance: 900`. Trong phiên bản này, mọi khoản thanh toán được chấp nhận khiến số dư còn dưới 1000 đều gửi cảnh báo, không chỉ khoản thanh toán vừa vượt qua ngưỡng.
4. Cả bảy phép kiểm tra in `PASS`, lần chạy báo `0 failures`.

**Bài tổng hợp: Quản lý thư viện.** Kết hợp association (OOP 15), thiết kế có thể biểu diễn bằng sơ đồ (OOP 16), lớp chuyên trách (OOP 17), interface và dependency injection (OOP 18, 20), cùng kiểm thử:

```java
import java.util.ArrayList;
import java.util.List;

interface Notifier {
    void send(String to, String message);
}

class FakeNotifier implements Notifier {
    final List<String> messages = new ArrayList<>();

    public void send(String to, String message) {
        messages.add(to + ": " + message);
    }
}

class Book {
    private final String title;
    private Member borrower;

    Book(String title) {
        this.title = title;
    }

    String getTitle() {
        return title;
    }

    boolean isAvailable() {
        return borrower == null;
    }

    void lendTo(Member member) {
        borrower = member;
    }

    void giveBack() {
        borrower = null;
    }
}

class Member {
    private final String name;
    private final List<Book> borrowed = new ArrayList<>();

    Member(String name) {
        this.name = name;
    }

    String getName() {
        return name;
    }

    int borrowedCount() {
        return borrowed.size();
    }

    void add(Book book) {
        borrowed.add(book);
    }

    boolean remove(Book book) {
        return borrowed.remove(book);
    }
}

class Library {
    static final int LIMIT = 2;

    private final List<Book> books = new ArrayList<>();
    private final Notifier notifier;

    Library(Notifier notifier) {
        this.notifier = notifier;
    }

    void addBook(Book book) {
        books.add(book);
    }

    private Book find(String title) {
        for (Book book : books) {
            if (book.getTitle().equals(title)) {
                return book;
            }
        }
        return null;
    }

    boolean lend(String title, Member member) {
        Book book = find(title);
        if (book == null || !book.isAvailable() || member.borrowedCount() >= LIMIT) {
            return false;
        }
        book.lendTo(member);
        member.add(book);
        if (member.borrowedCount() == LIMIT) {
            notifier.send(member.getName(), "loan limit reached");
        }
        return true;
    }

    boolean giveBack(String title, Member member) {
        Book book = find(title);
        if (book == null || !member.remove(book)) {
            return false;
        }
        book.giveBack();
        return true;
    }
}

public class Main {
    static int failures = 0;

    static void check(String name, Object expected, Object actual) {
        if (expected.equals(actual)) {
            System.out.println("PASS " + name);
        } else {
            failures = failures + 1;
            System.out.println("FAIL " + name + ": expected " + expected + " but was " + actual);
        }
    }

    public static void main(String[] args) {
        FakeNotifier fake = new FakeNotifier();
        Library library = new Library(fake);
        library.addBook(new Book("Dune"));
        library.addBook(new Book("Emma"));
        library.addBook(new Book("Ulysses"));
        Member ann = new Member("Ann");
        Member bo = new Member("Bo");

        check("lend Dune", true, library.lend("Dune", ann));
        check("Dune already on loan", false, library.lend("Dune", bo));
        check("unknown title", false, library.lend("Hamlet", ann));
        check("no alert yet", 0, fake.messages.size());
        check("lend Emma", true, library.lend("Emma", ann));
        check("alert at limit", "[Ann: loan limit reached]", fake.messages.toString());
        check("limit blocks third", false, library.lend("Ulysses", ann));
        check("Bo cannot return Ann's book", false, library.giveBack("Dune", bo));
        check("Ann returns Dune", true, library.giveBack("Dune", ann));
        check("Bo can now borrow Dune", true, library.lend("Dune", bo));
        System.out.println(failures + " failures");
    }
}
```

Đầu ra:

```text
PASS lend Dune
PASS Dune already on loan
PASS unknown title
PASS no alert yet
PASS lend Emma
PASS alert at limit
PASS limit blocks third
PASS Bo cannot return Ann's book
PASS Ann returns Dune
PASS Bo can now borrow Dune
0 failures
```

`Library` nhận `Notifier`, nên kiểm thử truyền `FakeNotifier` và đọc các thông điệp của nó. Giới hạn mượn là 2: sách thứ hai gửi cảnh báo, lần mượn thứ ba bị từ chối.

**Đáp án.** Cả hai chương trình đều báo `0 failures`. Thay đổi làm hỏng quy tắc nào sẽ in dòng `FAIL` nêu tên phép kiểm tra đó (helper `check` cần giá trị expected không phải `null`; nếu exception xảy ra trước khi helper chạy, chương trình sẽ dừng).

## [check-your-understanding] Nắm vững kiến thức

Hãy đóng bài học và tự trả lời từng câu hỏi dưới đây bằng lời của mình, bằng cách nói thành tiếng hoặc viết vài dòng. Thử trả lời trước, rồi so sánh với phần Điểm đối chiếu. Nếu còn thiếu ý, hãy xem lại phần bài học được nhắc đến rồi thử lại. Đây là phần tự luyện: câu trả lời không được chấm điểm hay lưu lại.

1. Ba phần của unit test là gì?
2. Vì sao `Wallet` nhận `Notifier` trong hàm khởi tạo?
3. `FakeNotifier` ghi lại gì, và kiểm thử dùng dữ liệu đó thế nào?
4. Vì sao kiểm thử thanh toán bị từ chối quan trọng ngang thanh toán được chấp nhận?
5. Đầu ra sẽ thế nào nếu `pay` quên gửi cảnh báo?
6. Trong bài tổng hợp, làm sao kiểm thử biết đã gửi cảnh báo chạm giới hạn?

### Điểm đối chiếu

Hãy thử trả lời trước rồi mới so sánh. Cách diễn đạt có thể khác; lập luận cần tương ứng.

1. Arrange: chuẩn bị dữ liệu; act: gọi mã; assert: kiểm tra kết quả (Thuật ngữ chính).
2. Để kiểm thử truyền fake và lớp không phụ thuộc vào bộ thông báo cụ thể (Mã mẫu; Thuật ngữ chính).
3. Nó đếm lời gọi và giữ thông điệp cuối, sau đó kiểm thử so sánh chúng (Mã mẫu).
4. Trường hợp bị từ chối bảo vệ quy tắc; lỗi ở đó có thể cho hành động không hợp lệ đi qua (Lỗi thường gặp).
5. Phép kiểm tra `alert sent once` sẽ in `FAIL ... expected 1 but was 0` (Trường hợp biên; Mã mẫu).
6. So sánh toàn bộ danh sách thông báo của fake với `[Ann: loan limit reached]`, nhờ đó thiếu hoặc thừa cảnh báo đều hiện thành một dòng `FAIL` có tên (Ví dụ giải từng bước).
