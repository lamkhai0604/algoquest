# Aliasing, truyền theo giá trị và null

## [objectives] Mục tiêu học tập

- Giải thích biến reference (tham chiếu (giá trị dùng để tìm đến đối tượng)) giữ cách tìm object (đối tượng (gồm dữ liệu và hành vi)), hai biến có thể cùng tham chiếu một object.
- Dự đoán thay đổi thấy qua alias (bí danh (tham chiếu khác tới cùng đối tượng)).
- Nêu Java truyền đối số theo giá trị; với đối số object, giá trị được sao chép là reference.
- Phân biệt đổi object qua tham số với gán lại tham số.
- Dùng `.equals()` thay `==` so nội dung hai chuỗi, nhận biết `NullPointerException`.

### Thuật ngữ chính

- **Aliasing.** Hai biến reference cùng tham chiếu một object. Thay đổi qua một biến thấy được qua biến kia.
- **Pass-by-value.** Java truyền đối số theo giá trị: method (phương thức) nhận bản sao giá trị đối số. Với đối số object, giá trị được sao chép là reference, nên method tìm tới cùng object.
- **Reassignment.** Cho biến tham chiếu object khác. Gán lại tham số trong method không đổi biến bên gọi.
- **`null`.** Giá trị reference không tham chiếu object nào. Dùng instance field (trường dữ liệu của đối tượng) hoặc instance method qua `null` sẽ thất bại.
- **`NullPointerException`.** Lỗi Java báo khi dùng instance member qua reference `null`.
- **`==` trên reference.** Hỏi hai biến có cùng tham chiếu một object không, không phải nội dung bằng nhau không.
- **`.equals()`.** Hỏi hai object có bằng nhau theo quy tắc của class hay không. Với `String`, nó so sánh ký tự; bản mặc định của `Object` kiểm tra danh tính, nên class phải tự định nghĩa quy tắc nếu muốn so nội dung.
- **Immutable.** Nội dung object không đổi sau khi tạo. `String` là immutable.

## [problem-hook] Vấn đề mở đầu

Hai người chung một tài khoản, nên một người gửi thì người kia phải thấy. Trong code, `Account b = a;` trông như sao chép, nhưng cả hai tên cùng tham chiếu một object. Nhóm mất hàng giờ vì method "đổi" thứ phải giữ nguyên, hoặc không đổi được thứ cần đổi.

Bài có quy tắc chính xác cho alias, truyền đối số vào method và `null`. So chuỗi là trường hợp thứ tư gây bất ngờ tương tự.

## [intuition] Cách hiểu trực quan

Reference như chìa khóa nhà. Sao chìa không sao nhà. Hai chìa mở cùng cửa, thay đổi bên trong cả hai chủ đều thấy. Method nhận chìa có thể vào chuyển đồ; nhưng nếu bỏ bản chìa của mình, lấy chìa nhà khác, chìa chủ ban đầu không đổi.

Reference `null` như tay không: không chìa, không có gì để mở.

## [when-to-use] Khi nào nên dùng

- Truyền object vào method, cần biết method đổi được nó không (có, qua reference).
- Hai biến cần đồng bộ vì đại diện cùng một thứ.
- Cần chọn `==` hay `.equals()` so object.
- Chương trình lỗi `NullPointerException`, cần tìm biến không giữ object nào.

## [template-code] Mã mẫu

```java
class Account {
    long balanceCents;

    Account(long balanceCents) {
        this.balanceCents = balanceCents;
    }
}

public class Main {
    static void clear(Account acct) {
        acct.balanceCents = 0;
    }

    static void swapIn(Account acct) {
        acct = new Account(999);
    }

    public static void main(String[] args) {
        Account a = new Account(500);
        Account b = a;
        b.balanceCents = 700;
        System.out.println(a.balanceCents);
        swapIn(a);
        System.out.println(a.balanceCents);
        clear(a);
        System.out.println(b.balanceCents);
        String s1 = new String("hi");
        String s2 = new String("hi");
        System.out.println(s1 == s2);
        System.out.println(s1.equals(s2));
        Account none = null;
        try {
            none.balanceCents = 1;
        } catch (NullPointerException e) {
            System.out.println("NullPointerException");
        }
    }
}
```

Kết quả:

```text
700
700
0
false
true
NullPointerException
```

`b = a` sao reference, nên `b.balanceCents = 700` thấy qua `a`. `swapIn` gán lại bản reference riêng, nên `a` bên gọi vẫn tới object cũ. `clear` dùng bản reference đổi cùng object, nên `b` thấy `0`. `==` trên hai chuỗi riêng là `false`, `.equals()` là `true`, dùng field qua `null` ném lỗi.

## [complexity] Chi phí và giới hạn

Sao reference mất thời gian hằng số dù object lớn bao nhiêu, vì chỉ sao reference. Do đó truyền object lớn vào method rẻ.

Chi phí là suy nghĩ: muốn biết kết quả phải theo biến nào tham chiếu object nào. Vẽ một hộp mỗi object, một mũi tên mỗi biến, vẽ lại mũi tên sau từng câu lệnh.

## [common-mistakes] Lỗi thường gặp

- Tin `Account b = a;` sao object. Chỉ thêm tên cho cùng object.
- Tin Java truyền object theo tham chiếu. Java truyền reference theo giá trị: gán lại tham số không đổi biến bên gọi.
- So chuỗi bằng `==`. So danh tính, nên hai chuỗi bằng nội dung có thể trả `false`; dùng `.equals()`.
- Dùng biến có thể là `null` mà không kiểm tra. Nếu không được bắt, `NullPointerException` sẽ làm chương trình kết thúc.
- Nghĩ method nhận object không đổi được nó. Đổi được qua reference đã sao.

## [edge-cases] Trường hợp biên

- Cả hai biến `null`: `a == b` là `true`, nhưng `a.equals(b)` ném lỗi vì `a` không có object.
- Chuỗi literal như `"hi"` có thể được dùng chung, `==` có thể `true` cho literal, `false` cho `new String("hi")`; không dựa vào điều đó.
- Truyền `null` vào method: nhận `null`, dùng nó gây lỗi.
- Gán lại tham số rồi dùng: method thấy object mới, bên gọi không.

## [worked-example] Ví dụ giải từng bước

**Đề bài.** Theo dõi phần đầu mẫu.

1. `Account a = new Account(500);` tạo object A (500). `a` tham chiếu A.
2. `Account b = a;` sao reference. `b` cũng tham chiếu A.
3. `b.balanceCents = 700;` đổi A. `println(a.balanceCents)` in `700`.
4. `swapIn(a)` sao reference vào `acct`. Dòng `acct = new Account(999)` cho `acct` tham chiếu object B mới. `a` vẫn tới A, nên `println` tiếp in `700`.
5. `clear(a)` đặt số dư A về `0` qua reference đã sao. `println(b.balanceCents)` in `0`.

**Đáp án.** `700`, `700`, `0`. Method đổi được object nhận vào, không thể cho biến bên gọi tham chiếu object khác.

## [check-your-understanding] Nắm vững kiến thức

Hãy đóng bài học và tự trả lời từng câu hỏi dưới đây bằng lời của mình, bằng cách nói thành tiếng hoặc viết vài dòng. Thử trả lời trước, rồi so sánh với phần Điểm đối chiếu. Nếu còn thiếu ý, hãy xem lại phần bài học được nhắc đến rồi thử lại. Đây là phần tự luyện: câu trả lời không được chấm điểm hay lưu lại.

1. `Account b = a;` làm gì?
2. Chạy `b.balanceCents = 700;` thì `a.balanceCents` hiện gì, vì sao?
3. Java truyền đối số theo giá trị. Với đối số object, giá trị sao chép là gì?
4. Vì sao `swapIn(a)` không đổi nơi `a` tham chiếu, còn `clear(a)` đổi số dư?
5. Vì sao `new String("hi") == new String("hi")` có thể `false`, nên dùng gì?
6. Viết `none.balanceCents = 1;` khi `none` là `null` thì sao?

### Điểm đối chiếu

Hãy thử trả lời trước rồi mới so sánh. Cách diễn đạt có thể khác; lập luận cần tương ứng.

1. Sao reference, hai biến tham chiếu cùng object (Thuật ngữ chính).
2. 700, vì chỉ có một object (Ví dụ giải từng bước).
3. Reference tới object (Thuật ngữ chính; Mã mẫu).
4. `swapIn` gán lại bản reference riêng; `clear` dùng bản sao đổi object dùng chung (Ví dụ giải từng bước).
5. `==` kiểm tra cùng object không, ở đây là hai object; dùng `.equals()` (Thuật ngữ chính).
6. Ném `NullPointerException`, vì không có object để dùng (Thuật ngữ chính).
