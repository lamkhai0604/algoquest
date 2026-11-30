# Encapsulation và access modifier

## [objectives] Mục tiêu học tập

- Đặt field (trường dữ liệu của đối tượng) là `private`, chỉ mở thao tác code khác cần.
- Giải thích cách `private` giúp class (lớp (bản mô tả để tạo đối tượng)) bảo vệ quy tắc riêng.
- Viết getter đọc state, method (phương thức) chỉ đổi state sau kiểm tra.
- Trả `false` cho thao tác bị từ chối, như khóa này làm trước khi dạy exception.
- Dự đoán ảnh hưởng của gửi hoặc rút bị từ chối lên số dư.

### Thuật ngữ chính

- **Encapsulation (đóng gói (giữ dữ liệu và quy tắc thay đổi trong lớp)).** Giữ dữ liệu object (đối tượng (gồm dữ liệu và hành vi)) riêng tư, cho code khác dùng qua method để object kiểm soát state thay đổi.
- **Access modifier.** Từ khóa nói ai được dùng thành viên. `private` nghĩa là chỉ code cùng class; không có modifier nghĩa là cùng package.
- **`private`.** Chỉ thấy trong class khai báo. Class khác không đọc, ghi field private được.
- **Getter.** Method trả field, như `getBalanceCents()`, cho đọc mà không cho ghi.
- **Invariant.** Quy tắc luôn đúng với object, như "số dư không bao giờ âm".
- **Validation.** Kiểm tra trước khi chấp nhận. Khoản gửi phải dương và không được làm số dư vượt quá giá trị `long` lớn nhất; khoản rút không được vượt số dư.
- **Public interface.** Method code khác được gọi; phần còn lại là chi tiết nội bộ.
- **Rejected operation.** Lời gọi bị từ chối. Trong khóa này trả `false`, giữ state nguyên.

## [problem-hook] Vấn đề mở đầu

Field public cho phép dòng bất kỳ ghi `account.balanceCents = -999999`. Quy tắc "số dư không âm" trở thành trách nhiệm mọi người lập trình chạm tài khoản; quên một kiểm tra là phá quy tắc.

Encapsulation đưa quy tắc vào class. Field thành `private`, chỉ `deposit` và `withdraw` đổi được sau kiểm tra. Bài có cả class, theo dõi năm lời gọi trên một tài khoản.

## [intuition] Cách hiểu trực quan

Quầy ngân hàng có cửa giao dịch. Bạn nhờ gửi, rút, hỏi số dư, không được đi vào sửa sổ. Giao dịch viên kiểm tra yêu cầu. Cửa là public interface; sổ là private.

Giới hạn: `private` Java nói về tổ chức code, không phải bảo mật trước kẻ tấn công quyết tâm. Bảo vệ chương trình khỏi lỗi của chính nó.

## [when-to-use] Khi nào nên dùng

- Object có quy tắc luôn phải đúng (số dư không âm, số tiền dương).
- Muốn đổi cách lưu sau mà không đổi code dùng object.
- Nhiều phần chương trình dùng object, không phần nào được đưa nó vào state sai.
- Muốn danh sách rõ class cung cấp gì: method public.

## [template-code] Mã mẫu

```java
class BankAccount {
    private long balanceCents;

    BankAccount(long openingCents) {
        balanceCents = openingCents < 0 ? 0 : openingCents;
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

    long getBalanceCents() {
        return balanceCents;
    }
}

public class Main {
    public static void main(String[] args) {
        BankAccount account = new BankAccount(1000);
        System.out.println(account.deposit(500));
        System.out.println(account.withdraw(2000));
        System.out.println(account.withdraw(300));
        System.out.println(account.deposit(-50));
        System.out.println(account.getBalanceCents());
    }
}
```

Kết quả:

```text
true
false
true
false
1200
```

Field `private` nên code class khác, như `Main`, không ghi `account.balanceCents` được; phải gọi `deposit` hoặc `withdraw`. Mỗi method trả `false`, không đổi gì khi không thỏa quy tắc; `deposit` cũng từ chối khoản tiền có thể làm số dư tràn giới hạn `long`. `getBalanceCents()` cho đọc số dư.

## [complexity] Chi phí và giới hạn

Mỗi method có số phép so sánh cố định và một phép gán, nên gửi/rút mất thời gian hằng số. Encapsulation tốn thêm vài dòng method, getter, đổi lại một chỗ kiểm tra mỗi quy tắc.

Theo dõi bằng cách ghi số dư sau mỗi lời gọi, nhớ từ chối thì giữ nguyên. Ví dụ: 1000, 1500, 1500, 1200, 1200.

## [common-mistakes] Lỗi thường gặp

- Đặt field `public` để "tiết kiệm thời gian". Code nào cũng phá invariant, class không ngăn được.
- Tự động thêm getter/setter mọi field. Setter nhận mọi giá trị yếu như field public; mở thao tác, không mở phép ghi thô.
- Quên từ chối phải giữ nguyên state. Kiểm tra trước rồi đổi.
- Chỉ kiểm tra một vế: rút phải dương và không quá số dư.
- Bỏ qua `false` trả về. Bên gọi nên xử lý gửi bị từ chối, không mặc định thành công.

## [edge-cases] Trường hợp biên

- Gửi `0` hoặc âm: từ chối (`false`), số dư nguyên.
- Rút đúng số dư: chấp nhận, số dư thành `0`.
- Rút quá số dư: từ chối, số dư nguyên.
- Số dư mở âm: constructor (hàm khởi tạo) lưu `0`, object hợp lệ từ đầu.

## [worked-example] Ví dụ giải từng bước

**Đề bài.** Theo năm lời gọi mẫu, cho số dư sau mỗi lần.

| Lời gọi                 | Kết quả               | Số dư |
| ----------------------- | --------------------- | ----- |
| `new BankAccount(1000)` | tạo object            | 1000  |
| `deposit(500)`          | `true`                | 1500  |
| `withdraw(2000)`        | `false` (vượt số dư)  | 1500  |
| `withdraw(300)`         | `true`                | 1200  |
| `deposit(-50)`          | `false` (không dương) | 1200  |

`getBalanceCents()` in `1200`.

**Đáp án.** `true false true false 1200`, mỗi giá trị một dòng. Không code ngoài nào đặt được số dư phá quy tắc.

## [check-your-understanding] Nắm vững kiến thức

Hãy đóng bài học và tự trả lời từng câu hỏi dưới đây bằng lời của mình, bằng cách nói thành tiếng hoặc viết vài dòng. Thử trả lời trước, rồi so sánh với phần Điểm đối chiếu. Nếu còn thiếu ý, hãy xem lại phần bài học được nhắc đến rồi thử lại. Đây là phần tự luyện: câu trả lời không được chấm điểm hay lưu lại.

1. `private` cho phép, cấm gì?
2. Vì sao field `balanceCents` public gây rủi ro cho quy tắc "không âm"?
3. `withdraw(2000)` trong ví dụ trả gì, số dư ra sao?
4. Vì sao setter nhận mọi giá trị là encapsulation yếu?
5. Public interface của `BankAccount` trong ví dụ gồm gì?
6. Nêu thay đổi nội bộ không cần đổi code sử dụng class.

### Điểm đối chiếu

Hãy thử trả lời trước rồi mới so sánh. Cách diễn đạt có thể khác; lập luận cần tương ứng.

1. Chỉ code cùng class được đọc, ghi (Thuật ngữ chính).
2. Code nào cũng ghi giá trị sai, class không ngăn được (Vấn đề mở đầu).
3. `false`, số dư giữ 1500 (Ví dụ giải từng bước).
4. Cho phép cùng phép ghi sai như field public, chỉ đi qua tên method (Lỗi thường gặp).
5. Constructor, `deposit`, `withdraw`, `getBalanceCents` (Mã mẫu).
6. Ví dụ cách lưu số dư, miễn method giữ ý nghĩa (Khi nào nên dùng; Cách hiểu trực quan).
