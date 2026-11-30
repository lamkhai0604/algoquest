# Sơ đồ lớp UML

## [objectives] Mục tiêu học tập

- Đọc hộp lớp: tên, trường và phương thức, với `+` là public và `-` là private.
- Đọc đường quan hệ: association, aggregation, composition, kế thừa và triển khai interface.
- Đọc số lượng liên kết như `1` và `0..*`.
- Chuyển một sơ đồ nhỏ thành các lớp và trường Java.
- Chuyển mã Java nhỏ thành sơ đồ và kiểm tra cả hai mô tả cùng một cấu trúc.

### Thuật ngữ chính

- **UML (ngôn ngữ mô hình hóa thống nhất).** Unified Modeling Language: bộ ký hiệu sơ đồ tiêu chuẩn. Khóa học chỉ dùng sơ đồ lớp.
- **Class diagram (sơ đồ lớp).** Hình mô tả các lớp và quan hệ giữa chúng. Nó thể hiện cấu trúc, không mô tả diễn biến từng bước.
- **Class box (hộp lớp).** Hộp chứa tên lớp, các trường và phương thức.
- **Visibility marker (ký hiệu phạm vi truy cập).** `+` là public (hoặc truy cập trong package ở ví dụ của khóa học), `-` là private.
- **Multiplicity (số lượng liên kết).** Số đối tượng ở một phía của quan hệ: `1`, `0..1`, `0..*`.
- **Relationship line (đường quan hệ).** Đường nối hai hộp; ký hiệu ở đầu đường cho biết loại quan hệ.
- **Text diagram (sơ đồ dạng văn bản).** Sơ đồ viết bằng văn bản thuần, dạng mà các công cụ như Mermaid và PlantUML chấp nhận. Khóa học dùng một dạng văn bản đơn giản tương tự.
- **Abstraction level (mức trừu tượng).** Mức chi tiết của sơ đồ. Sơ đồ dùng để thảo luận thiết kế chỉ liệt kê thành viên quan trọng.

## [problem-hook] Vấn đề mở đầu

Một nhóm bốn người sẽ xây hệ thống thư viện. Trước khi viết mã, mọi người cần thống nhất các lớp và cách nối chúng. Mô tả bằng câu chữ có thể tạo ra bốn hình dung khác nhau; mã lại quá chi tiết để so sánh nhanh.

Sơ đồ lớp là bản phác chung: vài hộp và đường mà ai cũng đọc được trong một phút. Kỹ năng cần có là đọc, viết một sơ đồ nhỏ đúng cấu trúc và đối chiếu với mã.

## [intuition] Cách hiểu trực quan

Bản đồ tàu điện không vẽ mọi con phố. Nó vẽ các ga (hộp) và đường nối, vừa đủ để lên lộ trình. Nếu thêm mọi đường ống và dây điện, sẽ chẳng ai đọc nổi.

Sơ đồ lớp là bản đồ tàu điện của mã: các lớp và kết nối, cùng những thành viên quan trọng cho cuộc thảo luận.

## [when-to-use] Khi nào nên dùng

- Cần giải thích cấu trúc thiết kế cho đồng đội hoặc người phỏng vấn.
- Muốn kiểm tra thiết kế trước khi viết mã: mỗi hộp có nhiệm vụ rõ ràng không?
- Cần đọc nhanh cấu trúc mã chưa quen.
- Cần ghi lại quan hệ (ai sở hữu ai) mà chỉ đọc mã khó thấy được.

## [template-code] Mã mẫu

Một hệ thống thư viện nhỏ, đầu tiên là sơ đồ văn bản, sau đó là mã.

```text
class Library
  - books: List<Book>
  + addBook(book: Book): void
  + lend(title: String, member: Member): boolean

class Book
  - title: String
  - onLoan: boolean
  + getTitle(): String
  + isOnLoan(): boolean
  + setOnLoan(onLoan: boolean): void

class Member
  - name: String
  - borrowed: List<Book>
  + add(book: Book): void
  + borrowedCount(): int

Library "1" o-- "0..*" Book      (aggregation)
Member  "0..1" --> "0..*" Book    (association: borrowed)
```

Mã Java tương ứng:

```java
import java.util.ArrayList;
import java.util.List;

class Book {
    private final String title;
    private boolean onLoan;

    Book(String title) {
        this.title = title;
    }

    String getTitle() {
        return title;
    }

    boolean isOnLoan() {
        return onLoan;
    }

    void setOnLoan(boolean onLoan) {
        this.onLoan = onLoan;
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

    void add(Book book) {
        borrowed.add(book);
    }

    int borrowedCount() {
        return borrowed.size();
    }
}

class Library {
    private final List<Book> books = new ArrayList<>();

    void addBook(Book book) {
        books.add(book);
    }

    boolean lend(String title, Member member) {
        for (Book book : books) {
            if (book.getTitle().equals(title) && !book.isOnLoan()) {
                book.setOnLoan(true);
                member.add(book);
                return true;
            }
        }
        return false;
    }
}

public class Main {
    public static void main(String[] args) {
        Library library = new Library();
        library.addBook(new Book("Dune"));
        Member ann = new Member("Ann");
        System.out.println(library.lend("Dune", ann));
        System.out.println(library.lend("Dune", ann));
        System.out.println(library.lend("Emma", ann));
        System.out.println(ann.borrowedCount());
    }
}
```

Đầu ra:

```text
true
false
false
1
```

`-` đánh dấu trường private, `+` đánh dấu phương thức bên khác được gọi. `o--` là aggregation, `-->` là association thông thường; các số là số lượng liên kết. Mã khớp sơ đồ: `Library` giữ danh sách `Book`, còn `Member` giữ danh sách sách đã mượn. Số `0..1` ở phía `Member` nghĩa là một `Book` được cho tối đa một thành viên mượn (cờ `onLoan` bảo đảm điều này) hoặc không ai mượn. Số `1` ở phía `Library` là cách đơn giản hóa của ví dụ này: mỗi cuốn sách thuộc về đúng một thư viện lưu nó.

## [complexity] Chi phí và giới hạn

Sơ đồ không tốn chi phí khi chương trình chạy. Chi phí nằm ở việc cập nhật: sơ đồ không còn khớp mã còn tệ hơn không có sơ đồ. Hãy giữ sơ đồ nhỏ (chỉ vài lớp) và cập nhật cùng lần sửa mã.

Một cách kiểm tra kích thước hữu ích: nếu cần hơn khoảng bảy hộp để diễn đạt một ý, hãy tách thành nhiều sơ đồ theo chủ đề.

## [common-mistakes] Lỗi thường gặp

- Vẽ mọi trường và phương thức. Sơ đồ dài bằng mã và không ai đọc.
- Dùng sai đường: mũi tên kế thừa cho quan hệ có-một, hoặc aggregation thay cho composition.
- Bỏ số lượng liên kết, khiến người đọc không biết một hay nhiều.
- Để sơ đồ dần lệch khỏi mã sau các thay đổi.
- Coi sơ đồ là sản phẩm. Sơ đồ giúp thống nhất cấu trúc; chương trình mới là sản phẩm.

## [edge-cases] Trường hợp biên

- Interface xuất hiện dưới dạng hộp có nhãn `<<interface>>`, nối bằng đường nét đứt tới lớp triển khai.
- Lớp trừu tượng có tên in nghiêng hoặc nhãn `<<abstract>>`.
- UML đầy đủ gạch chân thành viên static; khóa học đánh dấu bằng `static`.
- Getter và setter thường được lược khỏi sơ đồ thiết kế.

## [worked-example] Ví dụ giải từng bước

**Bài toán.** Kiểm tra sơ đồ khớp mã, rồi lần theo chương trình.

1. `Library` có `books: List<Book>`: sơ đồ ghi `Library "1" o-- "0..*" Book`. Khớp.
2. `Member` có `borrowed: List<Book>`: sơ đồ ghi `Member "0..1" --> "0..*" Book`. Khớp: một cuốn sách được cho tối đa một thành viên mượn, và sách chưa mượn thì không có.
3. `lend` là `+`, nên các class khác có thể gọi (code mẫu để method ở phạm vi package, cũng được biểu diễn bằng `+` ở đây); `books` là `-`, nên chỉ `Library` dùng được.
4. Trong `main`: lần đầu `lend("Dune", ann)` tìm thấy sách còn rảnh: `true`. Lần hai thấy sách đang được mượn: `false`. `lend("Emma", ann)` không tìm thấy sách đó: `false`.
5. `ann` đã mượn một sách, nên `borrowedCount()` là `1`.

**Đáp án.** `true`, `false`, `false`, `1`. Mỗi hộp và đường đều có phần tương ứng trong mã.

## [check-your-understanding] Nắm vững kiến thức

Hãy đóng bài học và tự trả lời từng câu hỏi dưới đây bằng lời của mình, bằng cách nói thành tiếng hoặc viết vài dòng. Thử trả lời trước, rồi so sánh với phần Điểm đối chiếu. Nếu còn thiếu ý, hãy xem lại phần bài học được nhắc đến rồi thử lại. Đây là phần tự luyện: câu trả lời không được chấm điểm hay lưu lại.

1. `+` và `-` trước một thành viên có nghĩa gì?
2. `"1" o-- "0..*"` nói gì về thư viện và sách?
3. Trong sơ đồ văn bản của khóa học, đường aggregation khác association thông thường như thế nào?
4. Sơ đồ sẽ đổi thế nào nếu `Library` tự tạo các đối tượng `Book` và không ai khác giữ chúng?
5. Vì sao sơ đồ thiết kế nên lược phần lớn getter và setter?
6. Sơ đồ không cập nhật cùng mã gây nguy hiểm gì?

### Điểm đối chiếu

Hãy thử trả lời trước rồi mới so sánh. Cách diễn đạt có thể khác; lập luận cần tương ứng.

1. `+` là thành viên bên khác được dùng; `-` là thành viên private của lớp (Thuật ngữ chính).
2. Một thư viện có từ không đến nhiều sách, và thư viện tập hợp chúng theo aggregation (Mã mẫu; Ví dụ giải từng bước).
3. Aggregation dùng `o--`, association thông thường dùng `-->` (Mã mẫu).
4. Quan hệ trở thành composition: thư viện sở hữu sách (OOP 15; Ví dụ giải từng bước).
5. Chúng làm rối và che cấu trúc mà sơ đồ cần thể hiện (Lỗi thường gặp; Trường hợp biên).
6. Nó khiến người đọc hiểu sai và còn tệ hơn không có sơ đồ (Chi phí và giới hạn).
