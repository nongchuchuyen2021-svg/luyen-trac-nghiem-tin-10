import type { LessonExtra } from "@/lib/types";

// Bài 17. Biến và lệnh gán (SGK trang 91–96)
const extra: LessonExtra = {
  tf: [
    {
      id: "b17-tf1",
      context:
        "Chợ phiên xã họp vào chủ nhật hằng tuần, mẹ bạn Trà mang mật ong rừng xuống bán với giá 150 nghìn đồng một chai. Mọi lần mẹ đều nhẩm tính rồi ghi sổ, có hôm vội quá cộng nhầm. Sau khi học Bài 17, Trà viết một đoạn chương trình nhỏ bằng Python để tính tiền khi khách mua 3 chai và lưu kết quả vào biến.",
      code: "gia = 150\nso_chai = 3\ntien = gia * so_chai\nprint(tien)",
      statements: [
        {
          text: "Chương trình sử dụng ba biến là gia, so_chai và tien.",
          answer: true,
          explain: "Cả ba tên đều được khởi tạo bằng lệnh gán để lưu giữ giá trị dùng trong chương trình.",
        },
        {
          text: "Sau câu lệnh gán gia = 150, kiểu dữ liệu của biến gia được Python tự xác định là số nguyên.",
          answer: true,
          explain: "Biến trong Python được xác định kiểu dữ liệu tại thời điểm gán giá trị, không cần khai báo kiểu trước.",
        },
        {
          text: "Dấu = trong lệnh tien = gia * so_chai dùng để kiểm tra xem hai vế có bằng nhau hay không.",
          answer: false,
          explain: "Dấu = là lệnh gán: tính giá trị biểu thức bên phải trước rồi lưu kết quả vào biến bên trái.",
        },
        {
          text: "Tên biến so_chai hợp lệ vì chỉ gồm chữ cái tiếng Anh và kí tự gạch dưới.",
          answer: true,
          explain: "Tên biến hợp lệ gồm chữ cái tiếng Anh, chữ số 0–9 và gạch dưới _, không bắt đầu bằng chữ số.",
        },
      ],
    },
    {
      id: "b17-tf2",
      context:
        "Bạn Páo theo dõi số bước chân đi bộ mỗi ngày và dùng Python để cộng dồn cũng như thử hoán đổi chỉ tiêu bước chân của hai ngày. Páo viết đoạn lệnh sau rồi đố bạn cùng bàn đoán giá trị cuối cùng của các biến.",
      code: "tong = 0\ntong = tong + 5200\ntong = tong + 6800\nx, y = 10, 7\nx, y = y, x",
      statements: [
        {
          text: "Sau khi chạy hết ba dòng đầu, biến tong có giá trị 12000.",
          answer: true,
          explain: "Ban đầu tong = 0, cộng thêm 5200 được 5200, rồi cộng tiếp 6800 được 12000.",
        },
        {
          text: "Lệnh tong = tong + 6800 là vô lí về mặt toán học nên Python sẽ báo lỗi cú pháp.",
          answer: false,
          explain: "Trong Python, đây là lệnh gán: lấy giá trị hiện tại của tong cộng 6800 rồi gán lại vào biến tong.",
        },
        {
          text: "Nếu bỏ dòng tong = 0 ở đầu, dòng thứ hai vẫn chạy bình thường và tự coi tong ban đầu bằng 0.",
          answer: false,
          explain: "Mọi biến có mặt trong biểu thức bên phải đều phải được xác định giá trị trước; chưa gán mà đọc sẽ báo lỗi.",
        },
        {
          text: "Sau hai dòng cuối, giá trị hai biến được hoán đổi thành x = 7 và y = 10.",
          answer: true,
          explain: "Python hỗ trợ gán đồng thời nhiều biến: số biến bên trái bằng số giá trị bên phải, giúp hoán đổi x và y trong một dòng.",
        },
      ],
    },
    {
      id: "b17-tf3",
      context:
        "Ôn tập về các phép toán trên kiểu số và kiểu xâu kí tự (SGK trang 93–94), nhóm bạn Dở viết các biểu thức dưới đây vào chế độ gõ lệnh trực tiếp để kiểm tra quy tắc ưu tiên và kiểu kết quả của Python.",
      code: `a = 17 // 5
b = 17 % 5
c = 4 ** 2 ** 3
d = "đô rê mi " * 2 + "pha"`,
      statements: [
        {
          text: "Giá trị của a bằng 3 và giá trị của b bằng 2.",
          answer: true,
          explain: "17 chia lấy thương nguyên cho 5 được 3 (//), còn phần dư là 2 (%).",
        },
        {
          text: "Biểu thức c = 4 ** 2 ** 3 được tính từ trái sang phải nên cho kết quả bằng 4096.",
          answer: false,
          explain: "Riêng phép luỹ thừa ** thực hiện từ phải sang trái: 4 ** (2 ** 3) = 4 ** 8 = 65536.",
        },
        {
          text: "Biểu thức d sử dụng cả phép lặp xâu (*) và phép nối xâu (+), cho kết quả 'đô rê mi đô rê mi pha'.",
          answer: true,
          explain: "Phép lặp xâu thực hiện trước tạo ra 'đô rê mi đô rê mi ', rồi nối thêm 'pha'.",
        },
        {
          text: "Nếu thực hiện phép tính a + d (cộng biến kiểu số a với biến kiểu xâu d), Python tự động ghép thành xâu '3đô rê mi...'.",
          answer: false,
          explain: "Không thể thực hiện phép cộng giữa dữ liệu kiểu số và dữ liệu kiểu xâu kí tự — Python sẽ báo lỗi.",
        },
      ],
    },
    {
      id: "b17-tf4",
      context:
        "Trong giờ thực hành phân biệt biến và từ khoá, cô giáo đưa ra danh sách các tên định danh gồm: _if, global, nolocal, return, true và True rồi yêu cầu các nhóm xác định tên nào hợp lệ để đặt làm tên biến trong Python phiên bản 3.x.",
      statements: [
        {
          text: "Từ khoá là các từ đặc biệt tham gia vào cấu trúc của ngôn ngữ lập trình nên không được đặt làm tên biến.",
          answer: true,
          explain: "Đặt tên biến trùng từ khoá (như if = 12 hay global = 1) sẽ bị Python báo lỗi SyntaxError.",
        },
        {
          text: "Trong danh sách trên, tên _if là tên biến hợp lệ vì không trùng với từ khoá if.",
          answer: true,
          explain: "_if bắt đầu bằng dấu gạch dưới và gồm các chữ cái tiếng Anh, khác với từ khoá if.",
        },
        {
          text: "Cả hai tên true và True đều là từ khoá của Python nên đều bị cấm dùng làm tên biến.",
          answer: false,
          explain: "Python phân biệt chữ hoa/thường: True là từ khoá, còn true (chữ t thường) không phải từ khoá nên vẫn đặt tên biến được.",
        },
        {
          text: "Hai tên global và return đều là từ khoá của Python 3.x nên không hợp lệ để đặt tên biến.",
          answer: true,
          explain: "Cả global và return đều nằm trong bảng từ khoá Python 3.x ở SGK trang 95.",
        },
      ],
    },
  ],
  essay: [
    {
      id: "b17-es1",
      q: "Phân biệt khái niệm biến và từ khoá trong Python. Nêu quy tắc đặt tên biến và giải thích vì sao _if, true là tên biến hợp lệ còn 12abc, My country, True không hợp lệ.",
      answer:
        "- Biến là tên (định danh) của một vùng nhớ dùng để lưu trữ giá trị có thể thay đổi khi thực hiện chương trình.\n- Từ khoá là các từ tiếng Anh đặc biệt tham gia vào cấu trúc của ngôn ngữ lập trình; không được phép đặt tên biến trùng với từ khoá.\n- Quy tắc đặt tên biến: chỉ gồm các chữ cái tiếng Anh, chữ số 0–9 và dấu gạch dưới (_); không bắt đầu bằng chữ số; phân biệt chữ hoa và chữ thường; không trùng từ khoá.\n- Giải thích ví dụ:\n  + _if hợp lệ vì bắt đầu bằng _, khác với từ khoá if.\n  + true hợp lệ vì Python phân biệt hoa/thường nên true không trùng với từ khoá True.\n  + 12abc sai vì bắt đầu bằng chữ số.\n  + My country sai vì chứa dấu cách.\n  + True sai vì trùng với từ khoá True.",
    },
    {
      id: "b17-es2",
      q: "Viết chương trình Python giải bài toán đổi thời gian (Vận dụng 1, SGK trang 96): gán ss = 684500 (giây), sử dụng phép chia lấy thương nguyên (//) và chia lấy số dư (%) để đổi sang số ngày, giờ, phút, giây rồi in ra màn hình. Biết 1 ngày = 86 400 giây, 1 giờ = 3 600 giây, 1 phút = 60 giây.",
      answer:
        "ss = 684500\nngay = ss // 86400\ndu = ss % 86400\ngio = du // 3600\ndu = du % 3600\nphut = du // 60\ngiay = du % 60\nprint(ss, \"giây =\", ngay, \"ngày\", gio, \"giờ\", phut, \"phút\", giay, \"giây\")\n\nGiải thích: phép // lấy phần nguyên của đơn vị lớn hơn (ngày, giờ, phút), còn phép % giữ lại số giây còn dư để tiếp tục quy đổi sang đơn vị nhỏ hơn. Kết quả in ra: 684500 giây = 7 ngày 22 giờ 8 phút 20 giây.",
    },
  ],
};

export default extra;
