# Vì sao dùng lập trình hướng đối tượng?

## [objectives] Mục tiêu học tập

- Mô tả cách object (đối tượng (gồm dữ liệu và hành vi)) nhóm dữ liệu (trạng thái) và code xử lý dữ liệu đó (hành vi).
- So sánh chương trình dùng biến và hàm riêng với chương trình dùng object.
- Nêu một lợi ích và một chi phí khi tổ chức code quanh object.
- Nhận ra chương trình nhỏ mà object ít giúp ích, hàm thông thường là đủ.
- Đọc class (lớp (bản mô tả để tạo đối tượng)) Java ngắn, chỉ ra phần dữ liệu và phần hành vi.

### Thuật ngữ chính

- **Procedural style.** Tổ chức chương trình thành dữ liệu trong biến và hàm nhận dữ liệu cần dùng. Hàm và dữ liệu tách biệt.
- **Object.** Đơn vị giữ chung dữ liệu riêng và thao tác trên dữ liệu đó. Tài khoản ngân hàng có số dư và thao tác gửi tiền là một object.
- **Class.** Bản mô tả (bản thiết kế) để tạo object. OOP 2 giải thích kỹ sự khác biệt.
- **State.** Dữ liệu object đang giữ, như số dư 5,000 cent. State có thể đổi theo thời gian.
- **Behavior.** Điều object làm được: các thao tác, được viết thành method (phương thức) trong Java. Method có thể đọc hoặc đổi state.
- **Method.** Hàm thuộc class. Chạy trên một object và dùng được dữ liệu object đó.
- **Field (trường dữ liệu của đối tượng).** Biến thuộc object, giữ một phần state.
- **Trade-off (sự đánh đổi).** Lựa chọn đạt lợi ích này nhưng mất thứ khác. Mọi lựa chọn thiết kế trong khóa đều có trade-off.
- **Cent.** Tiền lưu bằng số cent nguyên (`long`), nên 5,000 nghĩa là 50.00. Số nguyên tránh bất ngờ làm tròn của kiểu số thập phân.

## [problem-hook] Vấn đề mở đầu

Chương trình ngân hàng giữ số dư từng khách. Ban đầu hai khách nên hai biến và một hàm là đủ. Rồi thêm tên, hạn mức, lịch sử thao tác, quy tắc ai được rút. Mỗi hàm cần danh sách tham số dài, không có gì chỉ ra biến nào thuộc cùng khách. Truyền nhầm số dư Anna với hạn mức Ben gây sai tiền mà không báo lỗi.

Lập trình hướng đối tượng (OOP) là một cách ngăn điều này: đặt dữ liệu của một khách và thao tác trên đó vào cùng chỗ, để nói "tài khoản này" thay vì "số dư này, hạn mức kia, lịch sử nọ". Bài dùng ví dụ nhỏ nhất, nói rõ khi cách này không giúp ích.

## [intuition] Cách hiểu trực quan

Nghĩ tới ấm đun nước. Bạn không truyền nước, bộ đốt và công tắc vào máy khác; ấm giữ các bộ phận riêng, bạn yêu cầu nó đun. Dùng vài thao tác (đổ nước, bật), không cần biết bố trí bên trong.

Object cũng giữ dữ liệu riêng, cung cấp thao tác. Giới hạn so sánh: ấm được làm một lần trong nhà máy, còn chương trình tạo object khi cần bằng `new`, nhiều object cùng loại tồn tại cùng lúc, mỗi object có trạng thái riêng.

## [when-to-use] Khi nào nên dùng

- Nhiều phần dữ liệu luôn đi cùng nhau (số dư, chủ, hạn mức), cùng thao tác áp dụng cho mỗi nhóm.
- Nhiều thứ cùng loại, mỗi thứ có state riêng, như tài khoản hoặc nhân vật game.
- Quy tắc đổi dữ liệu (rút không quá số dư) nên ở một nơi, không lặp trong mọi hàm.
- Muốn đổi cách hoạt động bên trong mà không đổi code sử dụng.

## [template-code] Mã mẫu

```java
class BankAccount {
    long balanceCents;

    void deposit(long amountCents) {
        balanceCents = balanceCents + amountCents;
    }
}

public class Main {
    public static void main(String[] args) {
        BankAccount anna = new BankAccount();
        BankAccount ben = new BankAccount();
        anna.deposit(5000);
        ben.deposit(1200);
        System.out.println("Anna: " + anna.balanceCents);
        System.out.println("Ben: " + ben.balanceCents);
    }
}
```

Cùng chương trình viết theo procedural style:

```java
public class Main {
    static long deposit(long balanceCents, long amountCents) {
        return balanceCents + amountCents;
    }

    public static void main(String[] args) {
        long balanceAnna = 0;
        long balanceBen = 0;
        balanceAnna = deposit(balanceAnna, 5000);
        balanceBen = deposit(balanceBen, 1200);
        System.out.println("Anna: " + balanceAnna);
        System.out.println("Ben: " + balanceBen);
    }
}
```

Hai chương trình in hai dòng giống nhau. Bản object có `balanceCents` là **field** của mỗi `BankAccount`, `deposit` là **method** đổi field của object nhận lời gọi. Bản thủ tục có số dư là biến riêng, `deposit` nhận nó, trả giá trị mới.

## [complexity] Chi phí và giới hạn

Object không khiến chương trình nhanh hơn; ví dụ làm cùng công việc ở cả hai cách. Thay đổi là lượng thông tin người đọc phải nhớ. Bản thủ tục theo dõi một biến mỗi khách, nhớ biến nào đi với lời gọi nào. Bản object trả lời "số dư của ai?" bằng tên `anna` hoặc `ben` trước dấu chấm.

Có chi phí: class thêm vài dòng, người mới phải học class, object, field, method trước khi thấy ích lợi. Chương trình mười dòng với một số thì bản thủ tục rõ hơn; đó là câu trả lời tốt khi hỏi có cần OOP không.

## [common-mistakes] Lỗi thường gặp

- Tin OOP luôn tốt hơn. Có ích khi state và quy tắc lớn lên; tính toán nhỏ dùng một lần thì hàm ngắn hơn, vẫn đúng.
- Nghĩ object chỉ là túi biến. Không có thao tác bảo vệ và dùng dữ liệu, object ít giá trị.
- Viết class cho mọi danh từ. Class cần có lý do bằng state hoặc quy tắc, không chỉ đặt tên.
- Dùng `double` cho tiền. Cent nguyên trong `long` cộng trừ chính xác miễn là giá trị nằm trong giới hạn của `long`.
- Mong hai chương trình trên khác hành vi. Kết quả giống, chỉ khác tổ chức.

## [edge-cases] Trường hợp biên

- Không có khách: không có object cần tạo, không hỏng gì.
- Nhiều object cùng class: mỗi object có `balanceCents` riêng, nên `anna.deposit(1)` không bao giờ đổi `ben`.
- Một tài khoản không quy tắc: class đúng, nhưng một biến cũng đủ.
- Số dư rất lớn: `long` giữ tới khoảng 9 × 10¹⁸ cent, lớn hơn nhiều mọi tài khoản thực.

## [worked-example] Ví dụ giải từng bước

**Đề bài.** Chương trình cửa hàng giữ giá hai sản phẩm, giảm 10%. Chọn có dùng object không, giải thích.

1. Dữ liệu: hai giá. Thao tác: áp dụng một quy tắc giảm giá.
2. Dữ liệu không mang quy tắc riêng, một thao tác áp dụng giống nhau cho hai số.
3. Hàm `discounted(priceCents)` trả `priceCents * 90 / 100` là đủ.
4. Nếu thêm tên, tồn kho và quy tắc dừng bán khi hết hàng cho mỗi sản phẩm, dữ liệu và quy tắc thuộc về nhau, class `Product` đáng viết.

**Đáp án.** Hiện dùng hàm; dùng object khi mỗi sản phẩm cần state và quy tắc riêng. Trade-off là thêm vài dòng hiện tại để rõ quyền sở hữu sau này.

## [check-your-understanding] Nắm vững kiến thức

Hãy đóng bài học và tự trả lời từng câu hỏi dưới đây bằng lời của mình, bằng cách nói thành tiếng hoặc viết vài dòng. Thử trả lời trước, rồi so sánh với phần Điểm đối chiếu. Nếu còn thiếu ý, hãy xem lại phần bài học được nhắc đến rồi thử lại. Đây là phần tự luyện: câu trả lời không được chấm điểm hay lưu lại.

1. Hai thứ object giữ chung là gì?
2. Trong `BankAccount anna = new BankAccount();`, phần nào là dữ liệu, phần nào là hành vi (khi đọc cả class)?
3. Bản thủ tục có 50 khách, mỗi số dư là biến riêng, có thể sai gì?
4. Nêu trường hợp không đáng viết class, giải thích.
5. Vì sao lưu tiền bằng cent `long`, không bằng `double`?
6. Object có làm chương trình nhanh hơn không? Thay đổi điều gì?

### Điểm đối chiếu

Hãy thử trả lời trước rồi mới so sánh. Cách diễn đạt có thể khác; lập luận cần tương ứng.

1. Dữ liệu (state) và thao tác trên nó (behavior) (Thuật ngữ chính; Cách hiểu trực quan).
2. Field `balanceCents` là dữ liệu; method `deposit` là hành vi (Mã mẫu).
3. Có thể truyền sai biến vào hàm mà không báo lỗi, vì không ràng buộc số dư với chủ (Vấn đề mở đầu).
4. Vài dòng, một giá trị, một quy tắc, như giảm hai giá; hàm ngắn hơn, vẫn đúng (Ví dụ giải từng bước; Lỗi thường gặp).
5. Cent nguyên trong `long` cộng trừ chính xác trong giới hạn của kiểu này; kiểu thập phân có thể có sai số làm tròn nhỏ (Thuật ngữ chính).
6. Không, công việc giống nhau; thay đổi lượng thông tin phải nhớ và nơi đặt quy tắc (Chi phí và giới hạn).
