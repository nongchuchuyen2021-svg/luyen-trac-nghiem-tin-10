import type { LessonTheory } from "@/lib/types";

// Bài 16. Ngôn ngữ lập trình bậc cao và Python
// SGK trang 86–90, Chủ đề 5: Giải quyết vấn đề với sự trợ giúp của máy tính
const theory: LessonTheory = {
  intro:
    "Từ bài này, em bước vào Chủ đề 5 để làm quen với **lập trình** — cách viết các chỉ dẫn để máy tính giải quyết bài toán. Bài học giúp em hiểu **ngôn ngữ lập trình bậc cao**, đặc điểm nổi bật của **Python**, phân biệt **hai chế độ làm việc** của môi trường Python và tự tạo, chạy chương trình đầu tiên `Bai1.py`.",
  minutes: 10,
  sections: [
    // ───────────────────────── MỤC 1 ─────────────────────────
    {
      id: "ngon-ngu-lap-trinh-bac-cao",
      emoji: "⚙️",
      heading: "Ngôn ngữ lập trình bậc cao và Python",
      blocks: [
        {
          kind: "text",
          text: "Để máy tính thực hiện công việc, con người viết chương trình bằng **ngôn ngữ lập trình**. Các lệnh viết bằng **ngôn ngữ máy** (dạng mã nhị phân 0 và 1) hay **hợp ngữ** (Assembly — dùng một số từ viết tắt tiếng Anh) không thuận tiện cho việc viết hoặc đọc hiểu chương trình. Khó khăn đó được giảm bớt nhờ **ngôn ngữ lập trình bậc cao** (như Java, C/C++, Python…) với câu lệnh gần với ngôn ngữ tự nhiên; tuy nhiên, để máy tính hiểu và thực hiện được, chương trình cần được dịch sang ngôn ngữ máy nhờ **chương trình dịch**.",
        },
        {
          kind: "figure",
          diagram: "ngon-ngu-may-vs-bac-cao",
          caption: "Hình 16.1. Ngôn ngữ bậc cao gần ngôn ngữ tự nhiên, cần chương trình dịch sang ngôn ngữ máy",
        },
        {
          kind: "cards",
          tone: "mint",
          items: [
            {
              emoji: "👨‍💻",
              title: "Ra đời năm 1991",
              text: "Do **Guido van Rossum** (người Hà Lan) tạo ra, là ngôn ngữ lập trình bậc cao có cú pháp đơn giản, dễ học.",
            },
            {
              emoji: "💻",
              title: "Không phụ thuộc hệ điều hành",
              text: "Môi trường lập trình dễ sử dụng, chạy trên nhiều loại máy tính, điện thoại thông minh và robot giáo dục.",
            },
            {
              emoji: "🔓",
              title: "Mã nguồn mở",
              text: "Thu hút đông đảo các nhà khoa học cùng tham gia phát triển và mở rộng hệ sinh thái công cụ.",
            },
            {
              emoji: "📚",
              title: "Thư viện phong phú",
              text: "Hỗ trợ mạnh trí tuệ nhân tạo, phân tích dữ liệu, kĩ thuật robot; rất phổ biến trong **nghiên cứu và giáo dục**.",
            },
          ],
        },
        {
          kind: "note",
          text: "Ngôn ngữ lập trình bậc cao có các câu lệnh được viết gần với ngôn ngữ tự nhiên giúp cho việc đọc, hiểu chương trình dễ dàng hơn. Python là một ngôn ngữ lập trình bậc cao phổ biến trong nghiên cứu và giáo dục.",
        },
        {
          kind: "check",
          q: "Vì sao chương trình viết bằng ngôn ngữ lập trình bậc cao như Python cần có chương trình dịch?",
          options: [
            "Vì bộ xử lí của máy tính chỉ hiểu trực tiếp ngôn ngữ máy dạng nhị phân",
            "Vì chương trình dịch giúp rút gọn đoạn mã nguồn còn ít dòng lệnh hơn",
            "Vì ngôn ngữ bậc cao chỉ chạy được trên máy tính đã có mạng Internet",
            "Vì hợp ngữ và ngôn ngữ bậc cao đều bị cấm chạy thẳng trên máy tính",
          ],
          answer: 0,
          explain:
            "Bộ xử lí chỉ thực hiện được các lệnh ở dạng ngôn ngữ máy (mã nhị phân). Chương trình dịch làm nhiệm vụ chuyển các câu lệnh bậc cao sang ngôn ngữ máy.",
        },
        {
          kind: "check",
          q: "Phát biểu nào sau đây đúng về ngôn ngữ lập trình Python theo SGK?",
          options: [
            "Cú pháp phức tạp, chỉ viết được trên hệ điều hành Windows",
            "Là ngôn ngữ bậc cao mã nguồn mở, phổ biến trong nghiên cứu",
            "Là hợp ngữ dùng các từ viết tắt tiếng Anh cho từng dòng CPU",
            "Là ngôn ngữ máy dùng dãy bit 0 và 1 do một hãng giữ bản quyền",
          ],
          answer: 1,
          explain:
            "Theo SGK trang 87, Python là ngôn ngữ lập trình bậc cao có cú pháp đơn giản, mã nguồn mở, không phụ thuộc hệ điều hành và phổ biến trong nghiên cứu, giáo dục.",
        },
      ],
    },

    // ───────────────────────── MỤC 2 ─────────────────────────
    {
      id: "moi-truong-lap-trinh-python",
      emoji: "🐍",
      heading: "Môi trường lập trình Python",
      blocks: [
        {
          kind: "text",
          text: "Phần mềm Python (IDLE) là một môi trường lập trình cho phép soạn thảo chương trình bằng ngôn ngữ Python, hỗ trợ gỡ lỗi, phân tích cú pháp dòng lệnh và thực hiện chương trình hoàn chỉnh hoặc từng câu lệnh. Môi trường lập trình Python có **hai chế độ** làm việc riêng biệt.",
        },
        {
          kind: "figure",
          diagram: "moi-truong-python",
          caption: "Hình 16.2. Hai chế độ làm việc trong môi trường lập trình Python (IDLE)",
        },
        {
          kind: "compare",
          left: {
            title: "Chế độ gõ lệnh trực tiếp",
            emoji: "⚡",
            items: [
              "Hiển thị dấu nhắc **>>>** để nhập từng lệnh.",
              "Gõ xong một lệnh, nhấn **Enter** để thực hiện và xem kết quả ngay.",
              "Thường dùng để **tính toán và kiểm tra nhanh** các câu lệnh.",
            ],
          },
          right: {
            title: "Chế độ soạn thảo",
            emoji: "📝",
            items: [
              "Mở bằng cách chọn **File/New File** (cửa sổ trắng không có **>>>**).",
              "Viết mỗi lệnh trên một dòng để tạo chương trình hoàn chỉnh.",
              "Dùng cho **chương trình có nhiều dòng lệnh**; lưu tệp **.py** rồi chọn **Run** để chạy.",
            ],
          },
        },
        {
          kind: "text",
          text: "*Chú ý:* Dấu nhắc **>>>** chỉ xuất hiện ở chế độ gõ lệnh trực tiếp — **không phải** con trỏ soạn thảo chương trình. Ngoài IDLE đi kèm Python, người ta còn có thể soạn thảo chương trình bằng trình soạn thảo văn bản hoặc các phần mềm lập trình như **Wingware, PyCharm, Thonny, Visual Studio…**",
        },
        {
          kind: "note",
          text: "Môi trường lập trình của Python có hai chế độ: chế độ gõ lệnh trực tiếp và chế độ soạn thảo.",
        },
        {
          kind: "check",
          q: "Khi muốn viết chương trình dài gồm nhiều dòng lệnh để lưu lại dùng nhiều lần, em nên chọn chế độ nào?",
          options: [
            "Chế độ gõ lệnh trực tiếp ngay sau dấu nhắc >>> rồi nhấn Enter",
            "Chế độ soạn thảo (File/New File), viết xong lưu tệp rồi chạy",
            "Chế độ xem trước của trình duyệt web để tự động lưu mã nguồn",
            "Chế độ dòng lệnh của hệ điều hành bằng cách gõ từng dãy bit 0/1",
          ],
          answer: 1,
          explain:
            "Chế độ gõ lệnh trực tiếp chỉ hợp để tính toán và thử nhanh từng lệnh; muốn viết và lưu chương trình nhiều dòng cần dùng chế độ soạn thảo (File/New File).",
        },
        {
          kind: "check",
          q: "Nhận xét nào đúng về dấu nhắc >>> trong môi trường lập trình Python (IDLE)?",
          options: [
            "Đây là con trỏ soạn thảo luôn xuất hiện ở đầu mỗi dòng trong tệp .py",
            "Đây là phím tắt dùng để lưu tệp chương trình Python trước khi chạy",
            "Đây là dấu nhắc của chế độ gõ lệnh trực tiếp, không có khi soạn tệp",
            "Đây là kí hiệu báo lỗi cú pháp khi người dùng viết sai câu lệnh",
          ],
          answer: 2,
          explain:
            "Dấu nhắc >>> chỉ là dấu hiệu chờ nhập lệnh ở chế độ gõ lệnh trực tiếp, hoàn toàn không phải con trỏ soạn thảo trong cửa sổ soạn thảo tệp .py.",
        },
      ],
    },

    // ───────────────────────── MỤC 3 ─────────────────────────
    {
      id: "mot-so-lenh-dau-tien",
      emoji: "🖨️",
      heading: "Một số lệnh Python đầu tiên",
      blocks: [
        {
          kind: "text",
          text: "Khi gõ trực tiếp giá trị vào dòng lệnh, **Python tự nhận biết kiểu dữ liệu** (số nguyên, số thực hay xâu kí tự đặt trong cặp dấu nháy) và thực hiện được các phép toán số học thông thường: cộng, trừ, nhân, chia, chia lấy nguyên và luỹ thừa. Riêng phép chia bằng dấu gạch chéo đơn luôn cho kết quả là **số thực**, ngay cả khi hai số chia hết cho nhau.",
        },
        {
          kind: "code",
          caption: "Thử nghiệm các kiểu dữ liệu, phép toán và lệnh print() ở chế độ gõ lệnh trực tiếp (SGK tr. 88–89)",
          code: `>>> 5                    # số nguyên -> 5
>>> 2.6                  # số thực -> 2.6
>>> "học sinh lớp 10"    # xâu kí tự -> 'học sinh lớp 10'
>>> 5 / 2                # phép chia cho số thực -> 2.5
>>> 10 + 7 // 2          # chia lấy nguyên (7 // 2 = 3) -> 13
>>> 13 + 10*3//2 - 3**2  # 13 + 15 - 9 -> 19
>>> print(10, 3.4 + 4.1, "hoà bình")
10 7.5 hoà bình
>>> print("3 + 7 =", 3 + 7)
3 + 7 = 10`,
        },
        {
          kind: "text",
          text: "Trong Python, câu lệnh **print(v1, v2, ..., vn)** có chức năng **đưa dữ liệu ra màn hình** (xuất dữ liệu). Nếu truyền nhiều giá trị cách nhau bởi dấu phẩy, mặc định chúng được in trên **cùng một dòng**, ngăn cách nhau bằng một **dấu cách**. Nếu nội dung nằm trong cặp dấu nháy, Python in nguyên văn xâu kí tự; nếu là biểu thức không có dấu nháy, Python tính giá trị rồi mới in kết quả.",
        },
        {
          kind: "figure",
          diagram: "print-va-bieu-thuc",
          caption: "Hình 16.3. Phân biệt xâu kí tự, biểu thức số học và in nhiều giá trị trong print()",
        },
        {
          kind: "example",
          title: "Tình huống: In vừa lời dẫn vừa kết quả phép tính",
          text: "Làm bài tập tính tổng điểm ba môn 8, 9 và 7, bạn My gõ print(\"8 + 9 + 7\") nên màn hình chỉ hiện đúng dòng chữ 8 + 9 + 7 thay vì 24. Sau khi hiểu quy tắc, My bỏ dấu nháy thành print(8 + 9 + 7) để máy tính ra 24, rồi kết hợp cả hai thành print(\"Tổng điểm:\", 8 + 9 + 7) để màn hình in gọn gàng: Tổng điểm: 24.",
        },
        {
          kind: "note",
          text: "Khi nhập giá trị số hoặc xâu kí tự từ dòng lệnh, Python tự nhận biết kiểu dữ liệu. Python có thể thực hiện các phép toán thông thường với số, phân biệt số thực và số nguyên. Lệnh print() có chức năng in dữ liệu ra màn hình, có thể in ra một hoặc nhiều giá trị đồng thời.",
        },
        {
          kind: "check",
          q: "Kết quả hiển thị trên màn hình của lệnh print(\"3 + 7 =\", 3 + 7) là gì?",
          options: [
            "3 + 7 = 3 + 7",
            "3 + 7 = 10",
            "10 = 10",
            "Báo lỗi cú pháp",
          ],
          answer: 1,
          explain:
            "Giá trị thứ nhất \"3 + 7 =\" là xâu kí tự nên in nguyên văn; giá trị thứ hai 3 + 7 là biểu thức nên tính ra 10. Hai giá trị cách nhau bởi một dấu cách thành 3 + 7 = 10.",
        },
        {
          kind: "check",
          q: "Khi thực hiện phép tính 5 / 2 ở chế độ gõ lệnh trực tiếp, Python trả về kết quả và kiểu dữ liệu nào?",
          options: [
            "Giá trị 2.5, thuộc kiểu dữ liệu số thực",
            "Giá trị 2, thuộc kiểu dữ liệu số nguyên",
            "Giá trị 2.5, thuộc kiểu xâu kí tự cố định",
            "Báo lỗi vì số 5 không chia hết cho số 2",
          ],
          answer: 0,
          explain:
            "Phép chia bằng dấu / trong Python luôn trả về kết quả kiểu số thực (5 / 2 = 2.5). Khi cần lấy phần nguyên của phép chia mới dùng phép // (chia lấy nguyên).",
        },
      ],
    },

    // ───────────────────────── MỤC 4 ─────────────────────────
    {
      id: "thuc-hanh-chuong-trinh-dau-tien",
      emoji: "💻",
      heading: "Thực hành: Tạo và chạy chương trình Python đầu tiên",
      blocks: [
        {
          kind: "text",
          text: "Để làm quen với chế độ soạn thảo, SGK hướng dẫn tạo tệp chương trình đầu tiên tên **Bai1.py**. Trong tệp có thể viết dòng **chú thích** bắt đầu bằng kí hiệu **#** — phần sau dấu **#** trên dòng đó chỉ để con người đọc hiểu, Python sẽ bỏ qua khi thực hiện chương trình.",
        },
        {
          kind: "code",
          caption: "Nội dung tệp Bai1.py (SGK trang 89)",
          code: `# Chương trình đầu tiên
print("Xin chào!")`,
        },
        {
          kind: "steps",
          items: [
            {
              label: "Bước 1",
              title: "Khởi động phần mềm Python",
              text: "Nháy đúp chuột vào biểu tượng của Python (IDLE) để mở cửa sổ làm việc.",
            },
            {
              label: "Bước 2",
              title: "Mở cửa sổ chế độ soạn thảo",
              text: "Trong thanh bảng chọn, chọn **File/New File** (một số hướng dẫn viết gọn là **File/New**).",
            },
            {
              label: "Bước 3",
              title: "Nhập nội dung chương trình",
              text: "Gõ dòng chú thích `# Chương trình đầu tiên` và lệnh `print(\"Xin chào!\")` vào cửa sổ soạn thảo.",
            },
            {
              label: "Bước 4",
              title: "Lưu tệp chương trình",
              text: "Chọn **File/Save** hoặc nhấn tổ hợp phím **Ctrl + S**, đặt tên tệp là `Bai1.py`.",
            },
            {
              label: "Bước 5",
              title: "Thực hiện chương trình",
              text: "Chọn **Run/Run Module** hoặc nhấn phím **F5** để xem kết quả chạy ở cửa sổ chính.",
            },
            {
              label: "Bước 6",
              title: "Kết thúc phiên làm việc",
              text: "Nháy nút đóng cửa sổ **X** ở góc trên bên phải màn hình, hoặc gõ lệnh `quit()` / `exit()` rồi nhấn **Enter**.",
            },
          ],
        },
        {
          kind: "code",
          caption: "Lưu ý từ Luyện tập & Vận dụng (SGK tr. 90): lỗi cú pháp hay gặp và xâu nhiều dòng",
          code: `# Lỗi 1: viết sai cú pháp toán học (hai toán tử liền nhau)
>>> 3 + * 5          # SyntaxError

# Lỗi 2: đặt dấu nháy kép bên trong xâu dùng nháy kép mà không xử lí
>>> "Bạn là học sinh, bạn tên là "Nguyễn Việt Anh""   # SyntaxError

# Vận dụng: dùng cặp ba dấu nháy kép """ để viết xâu nhiều dòng
>>> print("""Không có việc gì khó
Chỉ sợ lòng không bền
Đào núi và lấp biển
Quyết chí ắt làm nên""")`,
        },
        {
          kind: "note",
          text: "Trong Python, kí hiệu # bắt đầu một dòng chú thích. Quy trình tạo và chạy chương trình trong IDLE: mở File/New File → gõ lệnh → lưu tệp .py bằng Ctrl + S → chạy bằng Run/Run Module (F5) → kết thúc bằng nút đóng cửa sổ hoặc quit(), exit().",
        },
        {
          kind: "check",
          q: "Trong môi trường Python (IDLE), để chạy chương trình đang mở ở chế độ soạn thảo, ta thực hiện thao tác nào?",
          options: [
            "Nhấn tổ hợp phím Ctrl + S hoặc chọn lệnh File/Save",
            "Chọn Run/Run Module hoặc nhấn trực tiếp phím F5",
            "Gõ trực tiếp tên tệp .py vào ngay sau dấu nhắc >>>",
            "Nháy nút X ở góc trên bên phải cửa sổ soạn thảo",
          ],
          answer: 1,
          explain:
            "Ctrl + S dùng để lưu tệp, còn lệnh chạy tệp chương trình đang soạn thảo trong IDLE là Run/Run Module hoặc phím F5.",
        },
        {
          kind: "check",
          q: "Vai trò của dòng bắt đầu bằng kí hiệu # (ví dụ # Chuong trinh dau tien) trong tệp Python là gì?",
          options: [
            "Là dòng chú thích cho người đọc, Python bỏ qua không chạy",
            "Là câu lệnh bắt buộc phải có để in tiêu đề ra màn hình",
            "Là kí hiệu báo cho máy tính biết tệp sắp kết thúc ngay",
            "Là dấu nhắc tương tác thay thế cho kí hiệu >>> quen thuộc",
          ],
          answer: 0,
          explain:
            "Kí hiệu # là vị trí bắt đầu dòng chú thích lệnh của Python; trình dịch bỏ qua phần chú thích này khi thực hiện chương trình.",
        },
      ],
    },
  ],

  summary: [
    "**Ngôn ngữ lập trình bậc cao** có câu lệnh gần ngôn ngữ tự nhiên, dễ đọc và dễ viết hơn ngôn ngữ máy (mã nhị phân) và hợp ngữ; cần **chương trình dịch** để chuyển sang ngôn ngữ máy.",
    "**Python** (Guido van Rossum, 1991) là ngôn ngữ bậc cao cú pháp đơn giản, mã nguồn mở, không phụ thuộc hệ điều hành, thư viện phong phú, phổ biến trong **nghiên cứu và giáo dục**.",
    "Môi trường lập trình Python có **hai chế độ**: **gõ lệnh trực tiếp** (dấu nhắc **>>>**, nhấn Enter chạy ngay) và **soạn thảo** (**File/New File**, viết nhiều dòng, lưu **.py**).",
    "Python tự nhận biết kiểu dữ liệu (số nguyên, số thực, xâu kí tự); lệnh **print(v1, v2, ..., vn)** in một hoặc nhiều giá trị ra màn hình; phép chia đơn luôn trả về số thực.",
    "Trong Python, **#** bắt đầu dòng chú thích. Thực hành trong IDLE: mở **File/New File**, gõ lệnh, lưu bằng **Ctrl + S**, chạy bằng **F5** (**Run/Run Module**) và thoát bằng **quit()** hoặc **exit()**.",
  ],
};

export default theory;
