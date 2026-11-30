import type { Question } from "@/lib/types";

// Bài 17. Biến và lệnh gán (SGK trang 91–96)
const questions: Question[] = [
  {
    id: "b17-01",
    difficulty: "nhan-biet",
    q: "Biến trong chương trình Python là gì?",
    options: [
      "Một ô nhớ chỉ lưu trữ được duy nhất các giá trị số nguyên",
      "Một hằng số cố định, không thể thay đổi khi chạy chương trình",
      "Tên của một vùng nhớ lưu trữ giá trị có thể thay đổi khi chạy",
      "Tên tệp chương trình có đuôi .py do người lập trình đặt ra",
    ],
    answer: 2,
    explain:
      "Theo SGK trang 93, biến là tên của một vùng nhớ dùng để lưu trữ giá trị (dữ liệu) và giá trị đó có thể được thay đổi khi thực hiện chương trình.",
  },
  {
    id: "b17-02",
    difficulty: "nhan-biet",
    q: "Cú pháp tổng quát của câu lệnh gán trong Python là gì?",
    options: [
      "<biểu thức> = <biến>",
      "<biến> = <biểu thức>",
      "<biến> == <biểu thức>",
      "<biến> := <biểu thức>",
    ],
    answer: 1,
    explain:
      "Lệnh gán có cú pháp <biến> = <biểu thức>: tính giá trị của biểu thức bên phải trước rồi gán kết quả cho biến bên trái. Kí hiệu == là phép so sánh bằng.",
  },
  {
    id: "b17-03",
    difficulty: "nhan-biet",
    q: "Theo quy tắc đặt tên biến trong Python, tên nào sau đây HỢP LỆ?",
    options: ["_name", "12abc", "My country", "m123&b"],
    answer: 0,
    explain:
      "_name chỉ gồm dấu gạch dưới và các chữ cái tiếng Anh, không bắt đầu bằng chữ số nên hợp lệ. 12abc bắt đầu bằng số, My country có dấu cách, m123&b chứa kí tự &.",
  },
  {
    id: "b17-04",
    difficulty: "nhan-biet",
    q: "Trong các tên sau, tên nào là TỪ KHOÁ nên không được đặt làm tên biến trong Python?",
    options: ["_if", "nolocal", "true", "global"],
    answer: 3,
    explain:
      "global nằm trong bảng từ khoá của Python 3.x (SGK trang 95). Còn _if, nolocal (viết khác nonlocal) và true (viết khác True) không phải từ khoá nên đều đặt làm tên biến được.",
  },
  {
    id: "b17-05",
    difficulty: "nhan-biet",
    q: "Vì Python phân biệt chữ hoa và chữ thường trong tên biến, hai biến Diem và diem được hiểu như thế nào?",
    options: [
      "Là hai biến hoàn toàn khác nhau",
      "Là cùng một biến duy nhất",
      "Đều bị báo lỗi không hợp lệ",
      "Tuỳ thuộc vào giá trị được gán",
    ],
    answer: 0,
    explain:
      "Quy tắc đặt tên biến trong Python có phân biệt chữ hoa và chữ thường, nên Diem, diem và DIEM là ba biến độc lập khác nhau.",
  },
  {
    id: "b17-06",
    difficulty: "thong-hieu",
    q: "Sau khi thực hiện đoạn lệnh sau, giá trị của biến x và y lần lượt là bao nhiêu?",
    code: "x = 10\ny = x\nx = 20",
    options: [
      "x = 20, y = 20",
      "x = 10, y = 20",
      "x = 20, y = 10",
      "x = 10, y = 10",
    ],
    answer: 2,
    explain:
      "Lệnh y = x sao chép giá trị hiện tại của x (là 10) vào y. Sau đó x được gán lại thành 20 nhưng giá trị của y vẫn là 10.",
  },
  {
    id: "b17-07",
    difficulty: "thong-hieu",
    q: "Sau các lệnh sau (SGK trang 93), hai biến a và b nhận giá trị là gì?",
    code: "a, b = 2, 3\na, b = a + b, a - b",
    options: [
      "a = 5, b = 2",
      "a = 5, b = -1",
      "a = 3, b = 2",
      "a = 2, b = 3",
    ],
    answer: 1,
    explain:
      "Ở lệnh thứ hai, Python tính cả hai biểu thức bên phải theo giá trị cũ (a = 2, b = 3): a + b = 5 và a - b = -1, rồi gán đồng thời cho a và b → a = 5, b = -1.",
  },
  {
    id: "b17-08",
    difficulty: "thong-hieu",
    q: "Sau hai lệnh gán đồng thời dưới đây, giá trị của x và y là gì?",
    code: "x, y = 10, 7\nx, y = y, x",
    options: [
      "x = 10, y = 7",
      "x = 7, y = 7",
      "x = 10, y = 10",
      "x = 7, y = 10",
    ],
    answer: 3,
    explain:
      "Lệnh x, y = y, x thực hiện hoán đổi đồng thời giá trị hai biến x và y mà không cần biến trung gian → x = 7, y = 10.",
  },
  {
    id: "b17-09",
    difficulty: "nhan-biet",
    q: "Trong Python, cặp phép toán nào dùng để lấy thương nguyên và lấy số dư của phép chia hai số nguyên?",
    options: [
      "// (lấy thương nguyên) và % (lấy số dư)",
      "/ (lấy thương nguyên) và // (lấy số dư)",
      "% (lấy thương nguyên) và ** (lấy số dư)",
      "/ (lấy thương nguyên) và % (lấy số dư)",
    ],
    answer: 0,
    explain:
      "Theo SGK trang 94, phép chia lấy thương nguyên là // (ví dụ 17 // 5 = 3) và phép chia lấy số dư là % (17 % 5 = 2).",
  },
  {
    id: "b17-10",
    difficulty: "thong-hieu",
    q: "Kết quả của biểu thức luỹ thừa liên tiếp sau trong Python là bao nhiêu?",
    code: "2 ** 3 ** 2",
    options: ["64", "512", "12", "36"],
    answer: 1,
    explain:
      "Theo SGK trang 93–94, phép luỹ thừa ** thực hiện từ phải sang trái: 2 ** 3 ** 2 tương đương 2 ** (3 ** 2) = 2 ** 9 = 512 (khác với (2 ** 3) ** 2 = 64).",
  },
  {
    id: "b17-11",
    difficulty: "thong-hieu",
    q: "Kết quả và kiểu dữ liệu của biểu thức sau trong Python là gì?",
    code: "12 + 3 / 2",
    options: [
      "13, kiểu dữ liệu số nguyên",
      "13.5, kiểu dữ liệu số thực",
      "7.5, kiểu dữ liệu số thực",
      "15, kiểu dữ liệu số nguyên",
    ],
    answer: 1,
    explain:
      "Phép chia / ưu tiên trước + và trả về số thực: 3 / 2 = 1.5. Biểu thức có cả số nguyên và số thực nên kết quả có kiểu số thực: 12 + 1.5 = 13.5.",
  },
  {
    id: "b17-12",
    difficulty: "thong-hieu",
    q: "Trong chế độ gõ lệnh trực tiếp, câu lệnh sau trả về kết quả là xâu kí tự nào?",
    code: '"10" + "0" * 3',
    options: ["'10000'", "'101010'", "'1000'", "'100'"],
    answer: 0,
    explain:
      "Phép lặp xâu * ưu tiên hơn phép nối xâu +: \"0\" * 3 cho '000', sau đó \"10\" + '000' nối thành '10000'.",
  },
  {
    id: "b17-13",
    difficulty: "thong-hieu",
    q: "Khi lặp một xâu kí tự với số nguyên n <= 0 như lệnh dưới đây, kết quả thu được là gì?",
    code: '"Tin10" * 0',
    options: [
      "Báo lỗi cú pháp vì không nhân được với 0",
      "Trả về số nguyên 0",
      "Trả về xâu rỗng ''",
      "Giữ nguyên xâu 'Tin10'",
    ],
    answer: 2,
    explain:
      "Theo Ví dụ 2 SGK trang 94, phép * trên xâu kí tự với số n <= 0 luôn cho kết quả là xâu rỗng ('').",
  },
  {
    id: "b17-14",
    difficulty: "van-dung",
    q: "Điều gì xảy ra khi thực hiện lần lượt ba câu lệnh Python sau (theo SGK trang 92)?",
    code: 'x = 5\ny = "Tin học 10"\nz = x + y',
    options: [
      "Biến z có giá trị là '5Tin học 10'",
      "Biến z có giá trị là 15",
      "Biến z nhận giá trị là xâu rỗng ''",
      "Python báo lỗi vì cộng số với xâu",
    ],
    answer: 3,
    explain:
      "Sau lệnh gán, x có kiểu số nguyên còn y có kiểu xâu kí tự. SGK trang 92 nêu rõ Python sẽ thông báo lỗi do không thực hiện được phép cộng giữa kiểu số và kiểu xâu kí tự.",
  },
  {
    id: "b17-15",
    difficulty: "van-dung",
    q: "Cho biến ss = 135 (tổng số giây). Sau hai lệnh dưới đây, giá trị của phut và giay lần lượt là bao nhiêu?",
    code: "phut = ss // 60\ngiay = ss % 60",
    options: [
      "phut = 2, giay = 15",
      "phut = 2.25, giay = 15",
      "phut = 15, giay = 2",
      "phut = 2, giay = 25",
    ],
    answer: 0,
    explain:
      "135 chia lấy thương nguyên cho 60 được 2 phút (2 × 60 = 120), còn phần dư 135 % 60 = 15 giây.",
  },
];

export default questions;
