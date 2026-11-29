import type { Question } from "@/lib/types";

// Bài 16. Ngôn ngữ lập trình bậc cao và Python (SGK trang 86–90)
const questions: Question[] = [
  {
    id: "b16-01",
    difficulty: "nhan-biet",
    q: "Ngôn ngữ lập trình bậc cao có đặc điểm nào sau đây?",
    options: [
      "Câu lệnh dùng các thẻ đánh dấu để mô tả bố cục của trang web",
      "Câu lệnh gồm các dãy bit 0 và 1 mà bộ xử lí thực hiện được ngay",
      "Câu lệnh gần ngôn ngữ tự nhiên, giúp đọc và hiểu chương trình dễ hơn",
      "Câu lệnh viết bằng từ viết tắt tiếng Anh gắn chặt một loại vi xử lí",
    ],
    answer: 2,
    explain:
      "Ngôn ngữ lập trình bậc cao (như Java, C/C++, Python...) có câu lệnh gần với ngôn ngữ tự nhiên nên dễ viết, dễ đọc và dễ hiểu hơn ngôn ngữ máy hay hợp ngữ.",
  },
  {
    id: "b16-02",
    difficulty: "nhan-biet",
    q: "Điểm khác biệt cơ bản giữa ngôn ngữ máy và hợp ngữ là gì?",
    options: [
      "Ngôn ngữ máy dùng mã nhị phân, còn hợp ngữ dùng một số từ viết tắt",
      "Ngôn ngữ máy viết bằng tiếng Việt, còn hợp ngữ dùng hoàn toàn tiếng Anh",
      "Ngôn ngữ máy cần chương trình dịch, còn hợp ngữ máy hiểu trực tiếp ngay",
      "Ngôn ngữ máy chỉ dùng cho web, còn hợp ngữ chỉ dùng cho lập trình robot",
    ],
    answer: 0,
    explain:
      "Theo SGK trang 86, ngôn ngữ máy viết dưới dạng mã nhị phân (0 và 1), còn hợp ngữ sử dụng một số từ viết tắt (thường là tiếng Anh) cho các lệnh máy.",
  },
  {
    id: "b16-03",
    difficulty: "thong-hieu",
    q: "Vì sao chương trình viết bằng ngôn ngữ lập trình bậc cao cần có chương trình dịch trước khi máy tính thực hiện?",
    options: [
      "Vì quá trình dịch giúp rút gọn đoạn mã nguồn còn ít dòng lệnh hơn",
      "Vì máy tính chỉ hiểu và thực hiện được lệnh viết bằng ngôn ngữ máy",
      "Vì mã nguồn bậc cao phải được mã hoá lại để không ai đọc trộm được",
      "Vì chương trình chỉ chạy được sau khi đã gửi qua mạng tới máy chủ",
    ],
    answer: 1,
    explain:
      "Bộ xử lí chỉ hiểu và thực hiện được ngôn ngữ máy. Do đó, chương trình viết bằng ngôn ngữ bậc cao cần được dịch sang ngôn ngữ máy nhờ chương trình dịch.",
  },
  {
    id: "b16-04",
    difficulty: "nhan-biet",
    q: "Phát biểu nào sau đây đúng về ngôn ngữ lập trình Python theo SGK?",
    options: [
      "Là phần mềm soạn thảo văn bản chỉ chạy trên hệ điều hành Windows",
      "Là hợp ngữ dùng để thiết kế bảng tính và trình chiếu văn phòng",
      "Là ngôn ngữ đóng bản quyền, không có thư viện hỗ trợ trí tuệ nhân tạo",
      "Là ngôn ngữ bậc cao mã nguồn mở, phổ biến trong nghiên cứu và giáo dục",
    ],
    answer: 3,
    explain:
      "Python do Guido van Rossum tạo ra (1991), có cú pháp đơn giản, mã nguồn mở, không phụ thuộc hệ điều hành, giàu thư viện và phổ biến trong nghiên cứu, giáo dục.",
  },
  {
    id: "b16-05",
    difficulty: "nhan-biet",
    q: "Môi trường lập trình của Python có hai chế độ làm việc nào?",
    options: [
      "Chế độ gõ lệnh trực tiếp và chế độ soạn thảo",
      "Chế độ biên dịch tệp và chế độ chạy trên trình duyệt",
      "Chế độ vẽ đồ hoạ và chế độ chỉnh sửa bảng tính",
      "Chế độ tìm kiếm từ khoá và chế độ chia sẻ tệp",
    ],
    answer: 0,
    explain:
      "SGK trang 87–88 nêu rõ: môi trường lập trình của Python có hai chế độ là chế độ gõ lệnh trực tiếp và chế độ soạn thảo.",
  },
  {
    id: "b16-06",
    difficulty: "thong-hieu",
    q: "Khi cần viết một chương trình hoàn chỉnh có nhiều dòng lệnh để lưu lại và sử dụng lại nhiều lần, em nên chọn chế độ nào?",
    options: [
      "Chế độ gõ lệnh trực tiếp ngay sau dấu nhắc >>> trên màn hình chính",
      "Chế độ dòng lệnh nhanh, gõ lần lượt từng câu rồi đóng cửa sổ lại",
      "Chế độ soạn thảo (chọn File/New File), lưu thành tệp .py rồi chạy",
      "Chế độ gõ từng lệnh vào khung tìm kiếm của trình duyệt web có sẵn",
    ],
    answer: 2,
    explain:
      "Chế độ gõ lệnh trực tiếp dùng để tính toán và kiểm tra nhanh các lệnh; muốn viết chương trình có nhiều dòng lệnh và lưu lại thì phải dùng chế độ soạn thảo.",
  },
  {
    id: "b16-07",
    difficulty: "nhan-biet",
    q: "Phát biểu nào sau đây đúng về dấu nhắc >>> trong môi trường lập trình Python (IDLE)?",
    options: [
      "Là con trỏ soạn thảo luôn xuất hiện ở đầu mỗi dòng khi viết tệp .py",
      "Là dấu nhắc ở chế độ gõ lệnh trực tiếp, gõ lệnh xong nhấn Enter để chạy",
      "Là kí hiệu bắt buộc gõ trước mọi tên tệp khi lưu chương trình Python",
      "Là biểu tượng báo chương trình đang bị lỗi cú pháp cần phải sửa ngay",
    ],
    answer: 1,
    explain:
      "Trong cửa sổ làm việc trực tiếp của IDLE, sau dấu nhắc >>> ta nhập từng lệnh và nhấn Enter để thực hiện ngay. Ở cửa sổ soạn thảo không có dấu nhắc >>>.",
  },
  {
    id: "b16-08",
    difficulty: "nhan-biet",
    q: "Ngoài IDLE đi kèm Python, nhóm phần mềm nào sau đây dùng để soạn thảo và lập trình Python?",
    options: [
      "Microsoft Paint, Inkscape, GIMP và Adobe Illustrator",
      "Microsoft Excel, Google Sheets và phần mềm trình chiếu",
      "Trình duyệt Chrome, Firefox khi chưa cài môi trường lập trình",
      "Wingware, PyCharm, Thonny hoặc Visual Studio",
    ],
    answer: 3,
    explain:
      "Chú ý ở SGK trang 88 liệt kê: có thể soạn thảo chương trình Python bằng phần mềm soạn thảo văn bản hoặc phần mềm lập trình như Wingware, PyCharm, Thonny, Visual Studio...",
  },
  {
    id: "b16-09",
    difficulty: "nhan-biet",
    q: "Trong IDLE, tệp chương trình Python thường có phần mở rộng nào và dùng thao tác nào để chạy chương trình đang soạn thảo?",
    options: [
      "Đuôi .py; chọn Run/Run Module hoặc nhấn phím F5",
      "Đuôi .doc; chọn File/Save hoặc nhấn phím Ctrl + S",
      "Đuôi .html; chọn Edit/Copy hoặc nhấn phím Ctrl + C",
      "Đuôi .exe; gõ trực tiếp quit() rồi nhấn phím Enter",
    ],
    answer: 0,
    explain:
      "Tệp mã nguồn Python lưu với phần mở rộng .py (ví dụ Bai1.py); sau khi lưu bằng Ctrl + S, ta chọn Run/Run Module hoặc nhấn F5 để thực hiện chương trình.",
  },
  {
    id: "b16-10",
    difficulty: "nhan-biet",
    q: "Kí hiệu # trong chương trình Python có ý nghĩa gì?",
    options: [
      "Đánh dấu câu lệnh cần chạy lặp lại nhiều lần liên tiếp",
      "Báo cho Python biết đây là phép toán chia lấy phần nguyên",
      "Là vị trí bắt đầu một dòng chú thích lệnh của Python",
      "Dùng để kết thúc và thoát khỏi phiên làm việc của Python",
    ],
    answer: 2,
    explain:
      "Theo hướng dẫn thực hành SGK trang 89, kí hiệu # là vị trí bắt đầu dòng chú thích lệnh của Python; máy tính sẽ bỏ qua phần chú thích này khi chạy.",
  },
  {
    id: "b16-11",
    difficulty: "thong-hieu",
    q: "Ở chế độ gõ lệnh trực tiếp, khi nhập 5 / 2 rồi nhấn Enter, Python trả về kết quả và kiểu dữ liệu nào?",
    options: [
      "Kết quả là 2, thuộc kiểu dữ liệu số nguyên",
      "Kết quả là 2.5, thuộc kiểu dữ liệu số thực",
      "Kết quả là 2.5, thuộc kiểu dữ liệu xâu kí tự",
      "Kết quả là 3, thuộc kiểu dữ liệu số nguyên",
    ],
    answer: 1,
    explain:
      "Python tự nhận biết kiểu dữ liệu và phân biệt số thực, số nguyên. Phép chia / luôn trả về số thực (5 / 2 cho 2.5); phép chia lấy nguyên // mới cho phần nguyên.",
  },
  {
    id: "b16-12",
    difficulty: "thong-hieu",
    q: "Kết quả của câu lệnh sau hiển thị trên màn hình là gì?",
    code: 'print("5 + 3")',
    options: ["8", '"8"', "Báo lỗi", "5 + 3"],
    answer: 3,
    explain:
      "Vì 5 + 3 được đặt trong cặp dấu nháy kép nên Python hiểu là một xâu kí tự và in nguyên văn 5 + 3 ra màn hình.",
  },
  {
    id: "b16-13",
    difficulty: "thong-hieu",
    q: "Kết quả hiển thị trên màn hình của câu lệnh sau là gì?",
    code: 'print("3 + 7 =", 3 + 7)',
    options: ["3 + 7 = 3 + 7", "10 = 10", "3 + 7 = 10", "3 + 7 =10"],
    answer: 2,
    explain:
      "Lệnh print() có thể in nhiều giá trị trên một dòng, giữa các giá trị mặc định có một dấu cách. Xâu \"3 + 7 =\" in nguyên văn, 3 + 7 tính thành 10 → kết quả 3 + 7 = 10.",
  },
  {
    id: "b16-14",
    difficulty: "van-dung",
    q: "Câu lệnh sau sẽ in ra kết quả gì trên màn hình?",
    code: 'print("KQ:", 13 + 10*3//2 - 3**2)',
    options: ["KQ: 19", "KQ: 22", "KQ: 25", "KQ: 16"],
    answer: 0,
    explain:
      "Thứ tự tính trong biểu thức: luỹ thừa 3**2 = 9; nhân và chia lấy nguyên từ trái sang phải: 10*3 = 30, 30//2 = 15; cuối cùng 13 + 15 - 9 = 19 → in ra KQ: 19.",
  },
  {
    id: "b16-15",
    difficulty: "van-dung",
    q: "Trong các dòng lệnh sau (theo bài tập Luyện tập SGK), dòng nào bị báo lỗi cú pháp khi thực hiện trong Python?",
    options: [
      'print("Xin chào lớp 10")',
      "print(10 + 7 // 2)",
      'print("3 + 7 =", 3 + 7)',
      "3 + * 5",
    ],
    answer: 3,
    explain:
      "Biểu thức 3 + * 5 đặt hai phép toán + và * liền nhau không hợp lệ nên Python báo lỗi cú pháp (SyntaxError). Các lệnh còn lại đều đúng cú pháp.",
  },
];

export default questions;
