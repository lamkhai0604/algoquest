# Nền tảng SOLID

## [objectives] Mục tiêu học tập

- Nêu các nguyên tắc Single Responsibility (mỗi lớp một lý do thay đổi), Open/Closed (mở rộng mà không sửa mã đang hoạt động) và Dependency Inversion (phụ thuộc vào trừu tượng), rồi áp dụng từng nguyên tắc vào ví dụ nhỏ.
- Thêm hành vi bằng một lớp mới thay vì sửa mã hiện có.
- Giải thích `Checkout` phụ thuộc vào interface như thế nào và lợi ích của việc đó.
- Nhận ra vi phạm Liskov Substitution Principle (lớp con giữ cam kết của lớp cha) khi lớp con phá vỡ cam kết gốc.
- Mô tả Interface Segregation Principle (tách interface nhỏ, chuyên trách) là giữ interface nhỏ và tập trung.

### Thuật ngữ chính

- **SOLID.** Năm nguyên tắc thiết kế: Single responsibility, Open/closed, Liskov substitution, Interface segregation, Dependency inversion.
- **Single Responsibility (SRP).** Một lớp có một lý do để thay đổi.
- **Open/Closed (OCP).** Mã mở cho việc mở rộng (thêm hành vi) và đóng với việc sửa đổi (không sửa mã đang hoạt động).
- **Liskov Substitution (LSP).** Đối tượng lớp con có thể thay đối tượng lớp cha mà không phá vỡ điều bên gọi mong đợi. Bài này giới thiệu nguyên tắc đó.
- **Interface Segregation (ISP).** Nhiều interface nhỏ, chuyên trách tốt hơn một interface lớn. Bài này giới thiệu nguyên tắc đó.
- **Dependency Inversion (DIP).** Mã cấp cao phụ thuộc vào interface thay vì lớp cụ thể; chi tiết phụ thuộc vào trừu tượng.
- **Extension point (điểm mở rộng).** Vị trí được thiết kế để thêm hành vi, chẳng hạn interface cho các lớp mới triển khai.
- **Principle (nguyên tắc).** Hướng dẫn hữu ích trong phần lớn trường hợp. Nó không phải luật và có thể bị áp dụng quá mức.

## [problem-hook] Vấn đề mở đầu

Một chức năng thanh toán áp dụng giảm giá. Ban đầu chỉ có một quy tắc. Sau đó tiếp thị thêm “giảm 25 phần trăm”, rồi “giảm 500 cent”. Nếu `Checkout` chứa `if (type.equals("percent")) ... else if (type.equals("flat")) ...`, mỗi quy tắc mới đều buộc sửa và kiểm thử lại chức năng thanh toán; một sơ suất có thể làm sai giá của mọi người.

SOLID đặt tên cho một số thói quen giúp giảm chi phí thay đổi. Bài này dùng ba nguyên tắc (SRP, OCP, DIP) trong một ví dụ và giới thiệu hai nguyên tắc còn lại (LSP và ISP) để bạn nhận ra chúng. Đây là hướng dẫn thiết kế khi thay đổi, không phải quy tắc của Java.

## [intuition] Cách hiểu trực quan

Ổ cắm điện nhiều lỗ mở cho việc mở rộng và đóng với việc sửa đổi: bạn cắm thiết bị mới mà không cần mở ổ cắm hay đi lại dây điện trong nhà. Ổ cắm phụ thuộc vào hình dạng đầu cắm (interface), không phụ thuộc thiết bị cụ thể.

Nếu cắm một chiếc đèn hỏng ngay khi bật ổ điện (lớp con vi phạm cam kết), ta không còn tin cậy được hệ thống: đó là ý tưởng của Liskov.

## [when-to-use] Khi nào nên dùng

- Có khả năng sẽ cần thêm biến thể hành vi (kiểu giảm giá khác, hình dạng khác).
- Chuỗi `if / else if` dài xét theo kiểu hoặc chuỗi cứ tiếp tục lớn lên.
- Khó kiểm thử lớp vì nó tự tạo các đối tượng cộng tác.
- Lớp con ghi đè phương thức theo cách khiến bên gọi lớp cha bất ngờ.

## [template-code] Mã mẫu

```java
interface DiscountPolicy {
    long apply(long priceCents);
}

class NoDiscount implements DiscountPolicy {
    public long apply(long priceCents) {
        return priceCents;
    }
}

class PercentOff implements DiscountPolicy {
    private final int percent;

    PercentOff(int percent) {
        this.percent = Math.max(0, Math.min(100, percent));
    }

    public long apply(long priceCents) {
        return priceCents * (100 - percent) / 100;
    }
}

class FlatOff implements DiscountPolicy {
    private final long offCents;

    FlatOff(long offCents) {
        this.offCents = Math.max(0, offCents);
    }

    public long apply(long priceCents) {
        return Math.max(0, priceCents - offCents);
    }
}

class Checkout {
    private final DiscountPolicy policy;

    Checkout(DiscountPolicy policy) {
        this.policy = policy;
    }

    long total(long priceCents) {
        return policy.apply(priceCents);
    }
}

public class Main {
    public static void main(String[] args) {
        System.out.println(new Checkout(new NoDiscount()).total(2000));
        System.out.println(new Checkout(new PercentOff(25)).total(2000));
        System.out.println(new Checkout(new FlatOff(500)).total(2000));
        System.out.println(new Checkout(new FlatOff(5000)).total(2000));
    }
}
```

Đầu ra:

```text
2000
1500
1500
0
```

`Checkout` chỉ biết interface `DiscountPolicy` (**DIP**). Thêm quy tắc nghĩa là thêm lớp như `FlatOff`, không sửa `Checkout` (**OCP**). Mỗi lớp làm một việc (**SRP**). `PercentOff(25)` đổi 2000 thành 1500; `FlatOff(5000)` sẽ khiến giá âm, nên dừng ở 0. Mỗi policy cũng tự giữ đầu vào trong phạm vi hợp lệ: phần trăm được giới hạn từ 0 đến 100, còn khoản giảm cố định không thể âm. Bài giả định giá là số cent không âm, nhỏ hơn rất nhiều so với giới hạn `long`, nên phép nhân không bị tràn.

Một lớp con phá cam kết của lớp cha (vi phạm **LSP**):

```java
class Account {
    protected long balanceCents;

    Account(long balanceCents) {
        this.balanceCents = balanceCents;
    }

    boolean withdraw(long amountCents) {
        if (amountCents <= 0 || amountCents > balanceCents) {
            return false;
        }
        balanceCents = balanceCents - amountCents;
        return true;
    }
}

class OverdraftAccount extends Account {
    OverdraftAccount(long balanceCents) {
        super(balanceCents);
    }

    @Override
    boolean withdraw(long amountCents) {
        balanceCents = balanceCents - amountCents;
        return true;
    }
}

public class Main {
    static void spend(Account account) {
        boolean ok = account.withdraw(500);
        System.out.println(ok + " " + account.balanceCents);
    }

    public static void main(String[] args) {
        spend(new Account(300));
        spend(new OverdraftAccount(300));
    }
}
```

Đầu ra:

```text
false 300
true -200
```

Lớp cha `Account` cam kết `withdraw` từ chối số tiền vượt số dư. `OverdraftAccount` lại chấp nhận và số dư thành -200. Mã viết cho `Account`, như `spend`, giờ nhận kết quả khác khi thay bằng đối tượng lớp con.

## [complexity] Chi phí và giới hạn

Các nguyên tắc thêm lớp và bước trung gian, nên có nhiều thứ cần đọc hơn: bốn lớp nhỏ thay vì một phương thức có chuỗi `if`. Lợi ích rõ khi số biến thể tăng: mỗi biến thể mới là một lớp mới, không sửa các lớp cũ.

Đừng áp dụng vào mã sẽ không bao giờ đổi. Chương trình chỉ có một quy tắc giảm giá và không định thêm thì không cần `DiscountPolicy`. Kỹ năng nằm ở chỗ biết thay đổi sẽ đến từ đâu.

## [common-mistakes] Lỗi thường gặp

- Tạo interface cho mọi lớp “phòng khi cần”. Hãy thêm điểm mở rộng ở nơi có khả năng thay đổi.
- Coi SOLID là danh sách phải đánh dấu đủ thay vì cách giảm chi phí thay đổi.
- Viết lớp con âm thầm nới lỏng hoặc phá quy tắc của lớp cha, như `OverdraftAccount`.
- Tạo một interface lớn khiến lớp triển khai phải có các phương thức nó không dùng (ISP).
- Đã có `DiscountPolicy` mà vẫn sửa `Checkout` với mỗi giảm giá mới, làm mất mục đích thiết kế.

## [edge-cases] Trường hợp biên

- `FlatOff(5000)` áp dụng cho 2000 trả về 0 nhờ `Math.max`, nên policy này không tạo giá âm. `PercentOff(125)` bị giới hạn ở 100 phần trăm và trả về 0; khoản giảm cố định âm được xem là 0. Mỗi policy phải tự thực thi quy tắc của mình; một `Math.max` không bảo vệ các policy khác.
- `NoDiscount` là một chính sách hợp lệ: trường hợp “không làm gì” cũng là một đối tượng.
- Lớp con có thể thêm hành vi và vẫn tuân thủ LSP nếu giữ cam kết của lớp cha.
- Nếu `OverdraftAccount` là sản phẩm thực tế, nó không nên kế thừa `Account`, hoặc phải phát biểu lại cam kết của lớp cha.

## [worked-example] Ví dụ giải từng bước

**Bài toán.** Thêm giảm giá “mua một, giảm 10 phần trăm” mà không sửa mã hiện có, rồi gọi tên các nguyên tắc đã dùng.

1. Viết `class TenPercentOff implements DiscountPolicy` với `apply(price)` trả về `price * 90 / 100`.
2. Dùng nó: `new Checkout(new TenPercentOff()).total(2000)` trả về 1800.
3. Không sửa `Checkout`, `NoDiscount`, `PercentOff` và `FlatOff`: **OCP**.
4. `Checkout` giữ một `DiscountPolicy`, không phải lớp cụ thể: **DIP**.
5. Mỗi lớp có một lý do để thay đổi: **SRP**.

Kiểm tra Liskov: `spend(new OverdraftAccount(300))` in `true -200`, trong khi cam kết của lớp cha là `false 300`. Đối tượng thay thế phá vỡ mong đợi của bên gọi.

**Đáp án.** Giảm giá mới cần một lớp mới và không sửa lớp cũ. Ví dụ `OverdraftAccount` thể hiện điều LSP cảnh báo.

## [check-your-understanding] Nắm vững kiến thức

Hãy đóng bài học và tự trả lời từng câu hỏi dưới đây bằng lời của mình, bằng cách nói thành tiếng hoặc viết vài dòng. Thử trả lời trước, rồi so sánh với phần Điểm đối chiếu. Nếu còn thiếu ý, hãy xem lại phần bài học được nhắc đến rồi thử lại. Đây là phần tự luyện: câu trả lời không được chấm điểm hay lưu lại.

1. Open/Closed Principle yêu cầu điều gì?
2. Vì sao `Checkout` phụ thuộc vào `DiscountPolicy` thay vì `PercentOff`?
3. Mỗi lớp `NoDiscount`, `PercentOff` và `FlatOff` có một lý do thay đổi nào?
4. `OverdraftAccount` vi phạm Liskov Substitution Principle như thế nào?
5. Nêu Interface Segregation Principle trong một câu.
6. Nêu một trường hợp lợi ích của các nguyên tắc này không xứng với số lớp thêm vào.

### Điểm đối chiếu

Hãy thử trả lời trước rồi mới so sánh. Cách diễn đạt có thể khác; lập luận cần tương ứng.

1. Thêm hành vi bằng cách thêm mã (lớp mới), không sửa mã đang hoạt động (Thuật ngữ chính; Ví dụ giải từng bước).
2. Để dùng bất kỳ chính sách nào mà không sửa `Checkout`; đó là dependency inversion (Mã mẫu; Thuật ngữ chính).
3. Mỗi lớp có một quy tắc; chỉ thay đổi quy tắc đó mới khiến lớp thay đổi (Thuật ngữ chính; Mã mẫu).
4. Nó chấp nhận lần rút mà lớp cha từ chối, khiến mã viết cho `Account` nhận kết quả khác (Mã mẫu; Ví dụ giải từng bước).
5. Ưu tiên các interface nhỏ, chuyên trách thay cho một interface lớn (Thuật ngữ chính).
6. Mã chỉ có một quy tắc ít khả năng đổi; thêm lớp chỉ làm tăng công đọc hiểu (Chi phí và giới hạn).
