import type { LessonExtra } from "@/lib/types";

// Bài 16. Ngôn ngữ lập trình bậc cao và Python (SGK trang 86–90)
const extra: LessonExtra = {
  tf: [
    {
      id: "b16-tf1",
      context:
        "Đầu tiết Tin học, cô giáo chiếu ba đoạn chương trình cùng thực hiện một công việc trên bảng: đoạn thứ nhất chỉ toàn các dãy bit 0 và 1; đoạn thứ hai dùng các từ viết tắt tiếng Anh như LDA, STA; đoạn thứ ba viết bằng Python với dòng lệnh gần với ngôn ngữ tự nhiên như input() và print(). Cô hỏi cả lớp xem đoạn nào dễ đọc hiểu nhất.",
      statements: [
        {
          text: "Đoạn thứ nhất gồm các dãy bit 0 và 1 được viết bằng ngôn ngữ máy.",
          answer: true,
          explain: "Ngôn ngữ máy biểu diễn các lệnh dưới dạng mã nhị phân (0 và 1) mà máy tính thực hiện trực tiếp.",
        },
        {
          text: "Đoạn thứ hai sử dụng các từ viết tắt tiếng Anh thuộc loại hợp ngữ.",
          answer: true,
          explain: "Theo SGK trang 86, hợp ngữ dùng một số từ viết tắt (thường là tiếng Anh) nên vẫn không thuận tiện khi viết hoặc hiểu chương trình.",
        },
        {
          text: "Đoạn chương trình Python có thể chạy trực tiếp trên bộ xử lí mà không cần chương trình dịch.",
          answer: false,
          explain: "Máy tính chỉ thực hiện được ngôn ngữ máy; chương trình viết bằng ngôn ngữ bậc cao như Python cần được chuyển sang ngôn ngữ máy nhờ chương trình dịch.",
        },
        {
          text: "Ngôn ngữ lập trình bậc cao có câu lệnh gần ngôn ngữ tự nhiên nên giúp việc đọc, hiểu chương trình dễ dàng hơn.",
          answer: true,
          explain: "Đó là ưu điểm cốt lõi của ngôn ngữ lập trình bậc cao so với ngôn ngữ máy và hợp ngữ.",
        },
      ],
    },
    {
      id: "b16-tf2",
      context:
        "Trong giờ thực hành đầu tiên làm quen với phần mềm Python (IDLE), bạn Sảng thấy cửa sổ hiện dòng chữ thông báo phiên bản cùng dấu nhắc >>>. Sảng gõ thử 3 + 7 rồi nhấn Enter thì màn hình trả về 10 ngay lập tức. Sau đó, để viết và lưu lại chương trình Bai1.py gồm nhiều dòng lệnh theo yêu cầu của cô giáo, Sảng vào bảng chọn File/New File để mở một cửa sổ trắng mới.",
      statements: [
        {
          text: "Cửa sổ có dấu nhắc >>> là chế độ gõ lệnh trực tiếp, thường dùng để tính toán và kiểm tra nhanh các lệnh.",
          answer: true,
          explain: "Chế độ gõ lệnh trực tiếp nhận lệnh sau dấu nhắc >>> và thực hiện ngay khi nhấn phím Enter.",
        },
        {
          text: "Dấu nhắc >>> cũng chính là con trỏ soạn thảo của cửa sổ soạn thảo chương trình Python.",
          answer: false,
          explain: "Dấu nhắc >>> chỉ có ở chế độ gõ lệnh trực tiếp; trong cửa sổ soạn thảo chương trình (File/New File) không có dấu nhắc >>>.",
        },
        {
          text: "Khi viết xong chương trình nhiều dòng ở cửa sổ soạn thảo, cần lưu tệp có đuôi .py (Ctrl + S) rồi chọn Run/Run Module (F5) để chạy.",
          answer: true,
          explain: "Đây là quy trình chuẩn trong mục Thực hành SGK trang 89–90 để lưu và thực hiện tệp chương trình Python.",
        },
        {
          text: "Nếu Sảng gõ thử biểu thức sai cú pháp như 3 + * 5 sau dấu nhắc >>>, Python sẽ tự động sửa lại thành phép cộng rồi tính tiếp.",
          answer: false,
          explain: "Python kiểm tra cú pháp câu lệnh; biểu thức sai quy tắc như 3 + * 5 sẽ bị báo lỗi (SyntaxError).",
        },
      ],
    },
    {
      id: "b16-tf3",
      context:
        "Bạn An viết một tệp chương trình nhỏ tên Bai1.py trong chế độ soạn thảo để thử các lệnh đầu tiên của Python như đoạn mã bên dưới rồi nhấn F5 để chạy.",
      code: `# Chương trình đầu tiên của An
print("Tổng của 3 và 7 là:", 3 + 7)
print("Thương 5 / 2 =", 5 / 2)
print("Chia nguyên 7 // 2 =", 7 // 2)`,
      statements: [
        {
          text: "Khi chạy chương trình trên, dòng chữ # Chương trình đầu tiên của An cũng được in ra màn hình ở dòng đầu tiên.",
          answer: false,
          explain: "Kí hiệu # đánh dấu đầu dòng chú thích lệnh của Python; trình dịch bỏ qua dòng chú thích này khi chạy.",
        },
        {
          text: "Lệnh print() đầu tiên in ra nhiều giá trị trên cùng một dòng, cách nhau bởi dấu cách: Tổng của 3 và 7 là: 10.",
          answer: true,
          explain: "Lệnh print(v1, v2, ..., vn) mặc định in các giá trị trên một dòng, giữa các dữ liệu có một dấu cách.",
        },
        {
          text: "Kết quả của biểu thức 5 / 2 là 2.5 thuộc kiểu số thực, còn 7 // 2 cho phần nguyên là 3 thuộc kiểu số nguyên.",
          answer: true,
          explain: "Python phân biệt số thực và số nguyên: phép / cho kết quả số thực (2.5), còn phép // chia lấy phần nguyên (3).",
        },
        {
          text: "Khi nhập giá trị số hoặc xâu kí tự (đặt trong cặp dấu nháy) ở dòng lệnh, Python có khả năng tự nhận biết kiểu dữ liệu.",
          answer: true,
          explain: "Ví dụ nhập 5 là số nguyên, 2.6 là số thực và \"học sinh lớp 10\" là xâu kí tự — Python tự nhận biết kiểu dữ liệu.",
        },
      ],
    },
    {
      id: "b16-tf4",
      context:
        "Trong buổi sinh hoạt hướng nghiệp ở trường, một cựu học sinh nay là kĩ sư phần mềm chia sẻ: \"Từ năm lớp 10 anh đã học lập trình bằng Python. Ngôn ngữ này ra đời từ năm 1991 do Guido van Rossum tạo ra, cú pháp rất gọn gàng, chạy trên nhiều hệ điều hành và có mã nguồn mở nên phát triển cực nhanh. Ngày nay Python còn rất mạnh trong phân tích dữ liệu, trí tuệ nhân tạo và kĩ thuật robot.\"",
      statements: [
        {
          text: "Python là ngôn ngữ lập trình bậc cao do Guido van Rossum (người Hà Lan) tạo ra và ra mắt lần đầu năm 1991.",
          answer: true,
          explain: "Thông tin này khớp đúng phần giới thiệu về Python ở SGK trang 87.",
        },
        {
          text: "Python có mã nguồn mở, không phụ thuộc vào hệ điều hành và phổ biến trong nghiên cứu, giáo dục.",
          answer: true,
          explain: "Python chạy trên nhiều loại máy tính, điện thoại thông minh, robot giáo dục và thu hút nhiều nhà khoa học cùng phát triển.",
        },
        {
          text: "Các chương trình viết bằng Python chỉ chạy được trên máy tính để bàn, không điều khiển được robot giáo dục.",
          answer: false,
          explain: "Theo SGK trang 87, Python chạy trên nhiều loại máy tính, điện thoại thông minh và cả robot giáo dục.",
        },
        {
          text: "Ngoài Python, hiện nay còn có hàng chục ngôn ngữ lập trình bậc cao khác thông dụng như Java, C/C++.",
          answer: true,
          explain: "SGK trang 86 nêu rõ có hàng chục ngôn ngữ lập trình bậc cao khác nhau, trong đó Java, C/C++, Python... rất thông dụng.",
        },
      ],
    },
  ],
  essay: [
    {
      id: "b16-es1",
      q: "Phân biệt ngôn ngữ máy, hợp ngữ và ngôn ngữ lập trình bậc cao. Nêu tên và công dụng của hai chế độ làm việc trong môi trường lập trình Python.",
      answer:
        "- Phân biệt ba loại ngôn ngữ lập trình:\n  + Ngôn ngữ máy: viết dưới dạng mã nhị phân (0 và 1), máy tính thực hiện trực tiếp nhưng rất khó viết và khó hiểu.\n  + Hợp ngữ: dùng một số từ viết tắt (thường là tiếng Anh) thay cho mã nhị phân, vẫn không thuận tiện khi viết hoặc đọc hiểu.\n  + Ngôn ngữ lập trình bậc cao (Java, C/C++, Python...): câu lệnh gần ngôn ngữ tự nhiên nên dễ viết, dễ đọc hiểu; cần chương trình dịch chuyển sang ngôn ngữ máy để máy tính thực hiện.\n- Hai chế độ của môi trường lập trình Python:\n  + Chế độ gõ lệnh trực tiếp (có dấu nhắc >>>): gõ từng lệnh và nhấn Enter để chạy ngay, dùng tính toán và kiểm tra nhanh.\n  + Chế độ soạn thảo (mở bằng File/New File): viết chương trình có nhiều dòng lệnh, lưu tệp .py rồi chạy toàn bộ chương trình.",
    },
    {
      id: "b16-es2",
      q: "Trình bày các bước tạo, lưu, chạy và kết thúc phiên làm việc với một tệp chương trình Python đầu tiên trong IDLE. Viết ví dụ chương trình có sử dụng dòng chú thích (#) và lệnh print() nhiều giá trị để in ra dòng chữ: \"Bạn Hoa năm nay 16 tuổi.\" (tính 16 từ phép tính 2026 - 2010).",
      answer:
        "- Các bước thực hiện trong IDLE:\n  1. Khởi động phần mềm Python (IDLE).\n  2. Chọn File/New File để mở cửa sổ chế độ soạn thảo.\n  3. Nhập nội dung chương trình (mỗi lệnh trên một dòng).\n  4. Chọn File/Save hoặc nhấn Ctrl + S để lưu tệp (đuôi .py).\n  5. Chọn Run/Run Module hoặc nhấn phím F5 để chạy chương trình.\n  6. Kết thúc phiên làm việc bằng cách nháy nút X đóng cửa sổ hoặc gõ lệnh quit() hay exit() rồi nhấn Enter.\n- Chương trình ví dụ:\n# Chương trình giới thiệu tuổi\nprint(\"Bạn Hoa năm nay\", 2026 - 2010, \"tuổi.\")\nKết quả in ra màn hình: Bạn Hoa năm nay 16 tuổi.",
    },
  ],
};

export default extra;
