# Thành viên static, instance và dự án BankAccount

## [objectives] Mục tiêu học tập

- Phân biệt instance member (mỗi object (đối tượng (gồm dữ liệu và hành vi)) một bản) với thành viên `static` (mỗi class (lớp (bản mô tả để tạo đối tượng)) một bản).
- Dùng bộ đếm `static` cho mỗi object mới một số duy nhất.
- Gọi method (phương thức) `static` qua tên class.
- Nhận ra lỗi khi đặt giá trị riêng từng object là `static`.
- Kết hợp constructor (hàm khởi tạo), encapsulation (đóng gói (giữ dữ liệu và quy tắc thay đổi trong lớp)), reference (tham chiếu (giá trị dùng để tìm đến đối tượng)) và `static` trong class `BankAccount` đầy đủ.

### Thuật ngữ chính

- **Instance member.** Field (trường dữ liệu của đối tượng) hoặc method thuộc một object. Mỗi object có bản riêng của mỗi instance field.
- **`static` member (thành viên thuộc lớp, dùng chung giữa các đối tượng).** Field hoặc method thuộc chính class. Một bản, chia sẻ giữa mọi object.
- **Class name call.** `Ticket.totalIssued()` gọi static method qua class, không cần object.
- **Shared state.** Giá trị mọi object cùng class thấy. Đổi một chỗ là đổi cho tất cả.
- **`final`.** Field chỉ được gán một lần: khi khai báo hoặc trong constructor. Sau đó không thể gán lại, dù object mà field tham chiếu tới vẫn có thể thay đổi. Dùng cho giá trị như ID tài khoản.
- **Counter.** Field `static` tăng mỗi khi tạo object, ở đây sinh số duy nhất.
- **Milestone.** Dự án kết hợp ý tưởng module. Ở đây là class `BankAccount` đầy đủ.
- **Utility method.** Method `static` chỉ dùng tham số, không dùng state object.

## [problem-hook] Vấn đề mở đầu

Quầy vé cho mỗi vé số riêng: 1, 2, 3. Nhớ tổng đã phát ở đâu? Không phải trong object vé; mỗi vé chỉ biết số của nó. Số đếm thuộc khái niệm "vé", không thuộc riêng vé nào.

Từ khóa `static` đánh dấu thành viên thuộc class. Cũng gây lỗi cổ điển: đặt field đáng lẽ riêng từng object là `static`, mọi object chung một giá trị. Sau hai ví dụ nhỏ, module kết thúc bằng dự án BankAccount dùng mọi thứ từ OOP 1 đến 7.

## [intuition] Cách hiểu trực quan

Trường có nhiều học sinh (object), mỗi em có tên riêng. Tổng học sinh không lưu ở em nào; đó là thông tin về trường. Nếu mỗi em giữ bản riêng, các bản có thể khác nhau.

Instance field là tên học sinh. Field `static` là tổng của trường. Giới hạn: Java cho đọc static field qua tên object, che việc dùng chung, nên ưu tiên tên class.

## [when-to-use] Khi nào nên dùng

- Giá trị nói về cả class: bộ đếm, hằng số, cài đặt chung.
- Method hỗ trợ không cần state object, như đổi đơn vị.
- Cần ID riêng cho mỗi object tạo ra.
- Cần quyết định field thuộc một object hay tất cả.

## [template-code] Mã mẫu

```java
class Ticket {
    static int issued = 0;
    int number;
    String owner;

    Ticket(String owner) {
        issued = issued + 1;
        this.number = issued;
        this.owner = owner;
    }

    static int totalIssued() {
        return issued;
    }
}

public class Main {
    public static void main(String[] args) {
        Ticket t1 = new Ticket("Mai");
        Ticket t2 = new Ticket("Long");
        System.out.println(t1.number + " " + t1.owner);
        System.out.println(t2.number + " " + t2.owner);
        System.out.println(Ticket.totalIssued());
    }
}
```

Kết quả:

```text
1 Mai
2 Long
2
```

`issued` là `static`: một bản dùng chung. Mỗi constructor tăng nó, sao giá trị mới vào `number` riêng của object. `owner` là instance field, mỗi vé có riêng.

Áp dụng cùng ý tưởng cho nhầm field:

```java
class Ticket {
    static String owner;
    Ticket(String o) { owner = o; }
}
public class Main {
    public static void main(String[] args) {
        Ticket a = new Ticket("Mai");
        Ticket b = new Ticket("Long");
        System.out.println(a.owner);
        System.out.println(b.owner);
    }
}
```

In `Long` hai lần, vì `owner` là `static`: một `owner`, constructor thứ hai ghi đè.

## [complexity] Chi phí và giới hạn

Đọc hoặc ghi static field mất thời gian hằng số như instance field. Khác biệt nằm ở thời gian tồn tại và việc chia sẻ: static field có một bản cho mỗi class đã được nạp (trong chương trình nhỏ như ví dụ này là một bản suốt lần chạy), còn instance field có một bản cho mỗi object.

Cần chú ý liên kết ẩn: mọi nhánh code đổi static field ảnh hưởng mọi object, nên ít chỗ đổi và phải rõ. Ở đây chỉ constructor đổi `issued`.

## [common-mistakes] Lỗi thường gặp

- Đặt field riêng từng object là `static`. Mọi object chung một giá trị, như `owner`.
- Gọi instance method từ code `static` không có object. Static method không có `this`.
- Đọc static field qua object (`t1.issued`). Biên dịch được nhưng trông như riêng object; viết `Ticket.issued` hoặc dùng static method.
- Dùng bộ đếm static cho ID, quên mọi object dùng chung, cả object tạo trong test.
- Đặt mọi thứ `static` để tránh tạo object. Quay lại procedural style nhưng mất lợi ích của nó.

## [edge-cases] Trường hợp biên

- Chưa tạo object: bộ đếm static còn `0`, static method gọi được.
- Tạo hai object: bộ đếm là `2`, mỗi object giữ số riêng (`1` và `2`).
- Field `final` không được gán lần hai, kể cả trong method khác.
- Static method không dùng trực tiếp `this` hoặc instance field.

## [worked-example] Ví dụ giải từng bước

**Đề bài.** Theo dõi chương trình vé.

1. Trước mọi `new`, `Ticket.issued` là `0`.
2. `new Ticket("Mai")`: `issued` thành 1, `number` là 1, `owner` là `Mai`.
3. `new Ticket("Long")`: `issued` thành 2, `number` là 2, `owner` là `Long`.
4. Hai `println` đầu đọc field riêng mỗi object: `1 Mai` và `2 Long`.
5. `Ticket.totalIssued()` đọc bộ đếm chung: `2`.

**Đáp án.** `1 Mai`, `2 Long`, `2`. Bản lỗi đặt `owner` static, nên cả hai vé hiện `Long`.

**Milestone.** Class dưới kết hợp Module 1: constructor, field `private`, ID `final`, bộ đếm static, validation, các getter, tham số reference và kiểm tra `null`.

```java
class BankAccount {
    private static long nextId = 1;
    private static int accountsOpened = 0;

    private final long id;
    private final String owner;
    private long balanceCents;

    BankAccount(String owner, long openingCents) {
        this.id = nextId;
        nextId = nextId + 1;
        accountsOpened = accountsOpened + 1;
        this.owner = owner;
        this.balanceCents = openingCents < 0 ? 0 : openingCents;
    }

    boolean deposit(long amountCents) {
        if (amountCents <= 0 || amountCents > Long.MAX_VALUE - balanceCents) {
            return false;
        }
        balanceCents = balanceCents + amountCents;
        return true;
    }

    boolean withdraw(long amountCents) {
        if (amountCents <= 0 || amountCents > balanceCents) {
            return false;
        }
        balanceCents = balanceCents - amountCents;
        return true;
    }

    boolean transferTo(BankAccount target, long amountCents) {
        if (target == null || target == this
                || amountCents > Long.MAX_VALUE - target.balanceCents) {
            return false;
        }
        if (!withdraw(amountCents)) {
            return false;
        }
        target.deposit(amountCents);
        return true;
    }

    long getId() {
        return id;
    }

    String getOwner() {
        return owner;
    }

    long getBalanceCents() {
        return balanceCents;
    }

    static int getAccountsOpened() {
        return accountsOpened;
    }
}

public class Main {
    public static void main(String[] args) {
        BankAccount anna = new BankAccount("Anna", 10000);
        BankAccount ben = new BankAccount("Ben", 2500);
        System.out.println(anna.getId() + " " + anna.getOwner() + " " + anna.getBalanceCents());
        System.out.println(ben.getId() + " " + ben.getOwner() + " " + ben.getBalanceCents());
        System.out.println(anna.transferTo(ben, 4000));
        System.out.println(anna.transferTo(ben, 9000));
        System.out.println(anna.transferTo(null, 100));
        System.out.println(anna.getBalanceCents() + " " + ben.getBalanceCents());
        System.out.println(BankAccount.getAccountsOpened());
    }
}
```

Kết quả method main:

```text
1 Anna 10000
2 Ben 2500
true
false
false
6000 6500
2
```

Chuyển 4000 thành công; chuyển 9000 bị từ chối vì Anna chỉ còn 6000; chuyển tới `null` cũng bị từ chối. `transferTo` còn từ chối khoản tiền mà tài khoản đích không thể nhận nếu không làm tràn `long`, nên không mất giá trị giữa hai tài khoản. Bộ đếm class cho biết đã mở hai tài khoản.

## [check-your-understanding] Nắm vững kiến thức

Hãy đóng bài học và tự trả lời từng câu hỏi dưới đây bằng lời của mình, bằng cách nói thành tiếng hoặc viết vài dòng. Thử trả lời trước, rồi so sánh với phần Điểm đối chiếu. Nếu còn thiếu ý, hãy xem lại phần bài học được nhắc đến rồi thử lại. Đây là phần tự luyện: câu trả lời không được chấm điểm hay lưu lại.

1. Instance field khác static field thế nào?
2. Trong chương trình vé, vì sao `Ticket.totalIssued()` trả 2?
3. Vì sao ví dụ lỗi in `Long` hai lần?
4. Vì sao static method không dùng `this` được?
5. Trong milestone, field nào `final`, vì sao?
6. Trong `transferTo`, hai kiểm tra nào ngăn đích `null` và chuyển cho chính tài khoản?

### Điểm đối chiếu

Hãy thử trả lời trước rồi mới so sánh. Cách diễn đạt có thể khác; lập luận cần tương ứng.

1. Instance field một bản mỗi object; static field một bản cho cả class (Thuật ngữ chính).
2. Hai constructor chạy, mỗi lần tăng bộ đếm chung (Ví dụ giải từng bước).
3. `owner` static nên một bản, constructor thứ hai ghi đè giá trị đầu (Mã mẫu).
4. Static method chạy không có object, không có gì để `this` tham chiếu (Trường hợp biên).
5. `id` và `owner`: đặt một lần trong constructor, không được đổi (Code milestone).
6. `target == null` và `target == this` (Code milestone).
