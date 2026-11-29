import type { LessonTheory } from "@/lib/types";

// Bài 17. Biến và lệnh gán
// SGK trang 91–96, Chủ đề 5: Giải quyết vấn đề với sự trợ giúp của máy tính
const theory: LessonTheory = {
  intro:
    "Muốn lưu dữ liệu để tính toán và dùng lại trong chương trình, ta cần **biến**. Bài học này giúp em nắm vững **cách thiết lập biến và lệnh gán**, **quy tắc đặt tên biến**, **các phép toán trên kiểu số và xâu kí tự**, cùng cách phân biệt **biến với từ khoá** trong Python.",
  minutes: 10,
  sections: [
    // ───────────────────────── MỤC 1 ─────────────────────────
    {
      id: "bien-va-lenh-gan",
      emoji: "📦",
      heading: "Biến, lệnh gán và quy tắc đặt tên",
      blocks: [
        {
          kind: "text",
          text: "**Biến** là tên (định danh) của một vùng nhớ dùng để lưu trữ giá trị (dữ liệu) và giá trị đó có thể được thay đổi khi thực hiện chương trình. Trong Python, biến được khởi tạo ngay khi thực hiện **lệnh gán** với cú pháp `<biến> = <biểu thức>` — không cần khai báo trước kiểu dữ liệu như một số ngôn ngữ khác. Máy tính tính giá trị của biểu thức bên phải rồi mới gán cho biến bên trái, vì vậy mọi biến xuất hiện ở vế phải đều phải được xác định giá trị trước đó.",
        },
        {
          kind: "text",
          text: "Sau câu lệnh gán, **kiểu dữ liệu của biến được xác định** (ví dụ số nguyên, số thực hoặc xâu kí tự). Cần lưu ý không thực hiện phép cộng giữa biến kiểu số và biến kiểu xâu kí tự vì Python sẽ báo lỗi. Ngoài gán một biến, Python còn hỗ trợ **gán đồng thời** nhiều biến với một giá trị hoặc nhiều giá trị (số biến ở vế trái phải bằng số giá trị ở vế phải).",
        },
        {
          kind: "code",
          caption: "Các cách gán biến trong Python (SGK trang 91–92)",
          code: `>>> x = 5                  # x có kiểu số nguyên
>>> y = "Tin học 10"       # y có kiểu xâu kí tự (x + y sẽ báo lỗi khác kiểu)
>>> x = y = 1              # gán đồng thời nhiều biến cùng một giá trị
>>> x = y + 1              # x = 2
>>> z = (x + y) ** x       # z = 9 (biểu thức tính bên phải trước)
>>> x, y, z = 10, 5, 1     # gán đồng thời nhiều giá trị cho nhiều biến
>>> x, y = y, x            # hoán đổi giá trị x và y không cần biến trung gian`,
        },
        {
          kind: "figure",
          diagram: "bien-va-gan",
          caption: "Hình 17.1. Biến đổi giá trị qua lệnh gán, gán đồng thời và sao chép giá trị độc lập",
        },
        {
          kind: "list",
          items: [
            "Chỉ gồm **các chữ cái tiếng Anh**, **các chữ số từ 0 đến 9** và **kí tự gạch dưới `_`**",
            "**Không bắt đầu bằng chữ số** (nhưng có thể bắt đầu bằng dấu gạch dưới, ví dụ `_name`)",
            "**Phân biệt chữ hoa và chữ thường** (`diem`, `Diem`, `DIEM` là ba biến khác nhau)",
            "**Không chứa dấu cách hay kí tự đặc biệt** (`My country`, `m123&b` đều không hợp lệ); nên đặt tên dễ nhớ, có ý nghĩa",
          ],
        },
        {
          kind: "figure",
          diagram: "quy-tac-dat-ten",
          caption: "Hình 17.2. Phân biệt tên biến hợp lệ, không hợp lệ và lưu ý chữ hoa/thường",
        },
        {
          kind: "note",
          text: "Biến là tên của một vùng nhớ dùng để lưu trữ giá trị (dữ liệu) và giá trị đó có thể được thay đổi khi thực hiện chương trình. Cú pháp lệnh gán: <biến> = <biểu thức>. Quy tắc đặt tên biến (định danh): chỉ gồm các chữ cái tiếng Anh, các chữ số từ 0 đến 9 và kí tự gạch dưới \"_\"; không bắt đầu bằng chữ số; phân biệt chữ hoa và chữ thường.",
        },
        {
          kind: "check",
          q: "Theo quy tắc đặt tên biến trong Python, tên nào sau đây là hợp lệ?",
          options: ["12abc", "_name", "My country", "m123&b"],
          answer: 1,
          explain:
            "_name chỉ gồm dấu gạch dưới và chữ cái tiếng Anh, không bắt đầu bằng chữ số nên hợp lệ. Các tên còn lại vi phạm: bắt đầu bằng số (12abc), chứa dấu cách (My country) hoặc kí tự & (m123&b).",
        },
        {
          kind: "check",
          q: "Sau hai lệnh gán đồng thời a, b = 2, 3 rồi a, b = a + b, a - b, giá trị mới của a và b là bao nhiêu?",
          options: ["a = 5, b = 1", "a = 3, b = 2", "a = 5, b = -1", "a = 2, b = 3"],
          answer: 2,
          explain:
            "Python tính cả hai biểu thức ở vế phải bằng giá trị cũ (a = 2, b = 3): a + b = 5 và a - b = -1, rồi mới gán đồng thời cho a và b nên được a = 5, b = -1.",
        },
      ],
    },

    // ───────────────────────── MỤC 2 ─────────────────────────
    {
      id: "cac-phep-toan-co-ban",
      emoji: "🧮",
      heading: "Các phép toán trên kiểu số và kiểu xâu kí tự",
      blocks: [
        {
          kind: "text",
          text: "Với **dữ liệu kiểu số** (số thực và số nguyên), Python cung cấp **bảy phép toán cơ bản**: cộng, trừ, nhân, chia, lấy thương nguyên, lấy số dư và luỹ thừa. Thứ tự ưu tiên như sau: biểu thức trong ngoặc thực hiện trước; tiếp theo **phép luỹ thừa có ưu tiên cao nhất**; rồi đến nhân, chia, chia lấy thương nguyên và chia lấy số dư; cuối cùng là cộng và trừ. Tất cả phép toán thực hiện từ trái sang phải, **riêng phép luỹ thừa thực hiện từ phải sang trái**.",
        },
        {
          kind: "text",
          text: "Với **dữ liệu kiểu xâu kí tự**, Python có **hai phép toán** thường dùng là **nối hai xâu** (bằng dấu cộng) và **lặp xâu** (bằng dấu nhân với một số nguyên `n`; nếu lặp với `n <= 0` thì kết quả là **xâu rỗng**). Ngoài ra, nếu trong một biểu thức số học có cả **số thực và số nguyên** thì kết quả nhận được sẽ có **kiểu số thực**.",
        },
        {
          kind: "figure",
          diagram: "phep-toan-python",
          caption: "Hình 17.3. Các phép toán trên dữ liệu kiểu số, kiểu xâu kí tự và thứ tự ưu tiên",
        },
        {
          kind: "code",
          caption: "Ví dụ 1 & 2: Phép toán trên kiểu số và kiểu xâu kí tự (SGK trang 93–94)",
          code: `>>> a, b = 10, 3
>>> (a + b)**2 + (a - b)*10     # 13**2 + 7*10 -> 239
>>> (a // b)*b + a % b          # 3*3 + 1 -> 10
>>> c = b / 2                   # c = 1.5 (kiểu số thực)
>>> 4**2**3                     # tính từ phải sang trái: 4**(2**3) -> 65536
>>> (4**2)**3                   # có ngoặc: 16**3 -> 4096

>>> s1 = "Hà Nội"; s2 = "Việt Nam"
>>> s1 + s2                     # nối xâu -> 'Hà NộiViệt Nam'
>>> "123" * 5                   # lặp xâu -> '123123123123123'
>>> s1 * 0                      # lặp với n <= 0 -> '' (xâu rỗng)
>>> "10" + "0" * 5              # lặp trước, nối sau -> '1000000'`,
        },
        {
          kind: "note",
          text: "Các phép toán trên dữ liệu kiểu số gồm cộng, trừ, nhân, chia, lấy thương nguyên, lấy số dư và luỹ thừa (xem đầy đủ kí hiệu trong Hình 17.3). Các phép toán trên dữ liệu kiểu xâu gồm phép nối hai xâu (dấu cộng) và phép lặp xâu (dấu nhân). Trong biểu thức có cả số thực và số nguyên thì kết quả có kiểu số thực.",
        },
        {
          kind: "check",
          q: "Khi tính luỹ thừa liên tiếp với cơ số 4 và các số mũ 2, 3 không có dấu ngoặc (như Ví dụ 1 SGK trang 93), kết quả là bao nhiêu?",
          options: [
            "4096, tính từ trái sang phải",
            "65536, tính từ phải sang trái",
            "24, lấy cơ số nhân với hai số mũ",
            "512, tính tích hai số mũ trước",
          ],
          answer: 1,
          explain:
            "Theo SGK trang 93–94, mọi phép toán tính từ trái sang phải, riêng phép luỹ thừa tính từ phải sang trái: tính 2 luỹ thừa 3 bằng 8 trước, rồi 4 luỹ thừa 8 bằng 65536.",
        },
        {
          kind: "check",
          q: "Kết quả nào đúng khi nối xâu \"10\" với kết quả lặp 5 lần xâu \"0\" (như câu hỏi 2 SGK trang 94)?",
          options: [
            "Xâu \"1000000\" gồm 10 và năm số 0",
            "Xâu \"100\" chỉ lặp đúng một lần",
            "Số nguyên 1000000 dùng tính toán",
            "Báo lỗi không lặp được chữ số",
          ],
          answer: 0,
          explain:
            "Phép lặp xâu ưu tiên cao hơn phép nối xâu: \"0\" lặp 5 lần tạo ra \"00000\", sau đó nối vào sau \"10\" cho kết quả là xâu kí tự \"1000000\".",
        },
      ],
    },

    // ───────────────────────── MỤC 3 ─────────────────────────
    {
      id: "tu-khoa",
      emoji: "🔑",
      heading: "Từ khoá trong Python",
      blocks: [
        {
          kind: "text",
          text: "Trong Python cũng như mọi ngôn ngữ lập trình bậc cao, có một tập hợp các từ tiếng Anh đặc biệt được sử dụng vào mục đích riêng, gọi là **từ khoá (keyword)**. Khi viết chương trình, **không được đặt tên biến hay định danh trùng với từ khoá** (ví dụ gán `if = 12` hoặc `with = \"Độ rộng\"` sẽ bị báo lỗi `SyntaxError: invalid syntax`).",
        },
        {
          kind: "text",
          text: "Vì Python phân biệt chữ hoa và chữ thường nên cần chú ý đúng dạng chữ của từng từ khoá: `True`, `False`, `None` viết hoa chữ cái đầu là từ khoá, còn `true`, `_if`, `nolocal` hay tên hàm `print` **không phải** từ khoá.",
        },
        {
          kind: "code",
          caption: "Bảng 33 từ khoá trong Python phiên bản 3.x (SGK trang 95)",
          code: `False    None     True     and      as       assert   break
class    continue def      del      elif     else     except
finally  for      from     global   if       import   in
is       lambda   nonlocal not      or       pass     raise
return   try      while    with     yield

>>> if = 12
SyntaxError: invalid syntax    # vì 'if' là từ khoá`,
        },
        {
          kind: "note",
          text: "Từ khoá là các từ đặc biệt tham gia vào cấu trúc của ngôn ngữ lập trình. Không được phép đặt tên biến hay các định danh trùng với từ khoá.",
        },
        {
          kind: "check",
          q: "Trong các tên sau đây, tên nào được phép dùng làm tên biến trong Python?",
          options: ["global", "return", "_if", "while"],
          answer: 2,
          explain:
            "global, return và while đều nằm trong bảng từ khoá của Python nên không được đặt làm tên biến. Còn _if bắt đầu bằng dấu gạch dưới, khác với từ khoá if nên hợp lệ.",
        },
        {
          kind: "check",
          q: "Vì sao gán true = 1 trong Python thì hợp lệ, còn gán True = 1 lại bị báo lỗi SyntaxError?",
          options: [
            "Vì Python phân biệt chữ hoa với thường, chỉ True là từ khoá",
            "Vì số 1 chỉ gán được cho các biến có toàn chữ viết thường",
            "Vì lệnh gán không cho phép gán số nguyên cho chữ cái hoa",
            "Vì cả true và True đều là từ khoá nhưng Python bỏ qua 1 từ",
          ],
          answer: 0,
          explain:
            "Trong Python, True (viết hoa chữ T) là từ khoá nên không được làm tên biến; còn true (viết thường) không phải từ khoá vì Python phân biệt chữ hoa và chữ thường.",
        },
      ],
    },

    // ───────────────────────── MỤC 4 ─────────────────────────
    {
      id: "thuc-hanh-va-van-dung",
      emoji: "💻",
      heading: "Thực hành và vận dụng với biến, phép toán",
      blocks: [
        {
          kind: "text",
          text: "Kết hợp biến, lệnh gán và các phép toán, ta có thể giải ngay nhiều bài toán thực tế như **tính chu vi, diện tích hình tròn** hay **đổi tổng số giây sang ngày, giờ, phút, giây** (SGK trang 95–96) bằng cặp phép toán chia lấy thương nguyên và chia lấy số dư.",
        },
        {
          kind: "code",
          caption: "Nhiệm vụ 2 & Vận dụng 1–2 (SGK trang 96)",
          code: `# 1. Tính chu vi và diện tích hình tròn (Nhiệm vụ 2)
R = 4.5
pi = 3.14
print("Chu vi hình tròn là:", 2 * R * pi)
print("Diện tích hình tròn là:", pi * R * R)

# 2. Đổi ss = 684500 giây sang ngày, giờ, phút, giây (Vận dụng 1)
ss = 684500
ngay = ss // 86400
du = ss % 86400
gio = du // 3600
du = du % 3600
phut = du // 60
giay = du % 60
print(ss, "giây =", ngay, "ngày", gio, "giờ", phut, "phút", giay, "giây")
# Kết quả: 684500 giây = 7 ngày 22 giờ 8 phút 20 giây`,
        },
        {
          kind: "example",
          title: "Mẹo dùng phép chia nguyên và chia dư để đổi thời gian",
          text: "Với 684 500 giây: biết 1 ngày = 86 400 giây, ta lấy thương nguyên cho 86 400 được 7 ngày và lấy số dư còn lại (79 700 giây). Tiếp tục lấy thương nguyên phần dư đó cho 3 600 được 22 giờ, còn dư 500 giây; lấy 500 chia nguyên cho 60 được 8 phút và số dư cuối cùng là 20 giây.",
        },
        {
          kind: "check",
          q: "Có 130 giây; muốn biết bằng bao nhiêu phút và còn dư bao nhiêu giây, ta dùng cặp phép toán nào?",
          options: [
            "Phép chia lấy thương nguyên và phép chia lấy số dư cho 60",
            "Phép chia thông thường và phép cộng thêm hằng số 60",
            "Phép luỹ thừa cơ số 60 và phép nhân với số giây còn lại",
            "Phép chia lấy phần dư hai lần liên tiếp với cùng số 60",
          ],
          answer: 0,
          explain:
            "Chia lấy thương nguyên cho 60 cho số phút (130 // 60 = 2), còn chia lấy số dư cho 60 cho số giây dư ra (130 % 60 = 10) → 2 phút 10 giây.",
        },
        {
          kind: "check",
          q: "Cho trước x, y = 10, 7 rồi thực hiện lệnh x, y = y, x. Giá trị của x và y sau lệnh trên là gì?",
          options: [
            "Hai biến đều giữ nguyên giá trị x = 10, y = 7",
            "Cả hai biến cùng nhận giá trị mới x = 7, y = 7",
            "Giá trị hai biến hoán đổi thành x = 7, y = 10",
            "Cả hai biến cùng nhận giá trị cũ x = 10, y = 10",
          ],
          answer: 2,
          explain:
            "Lệnh x, y = y, x gán đồng thời giá trị cũ của y cho x và giá trị cũ của x cho y, giúp hoán đổi giá trị hai biến chỉ bằng một dòng lệnh.",
        },
      ],
    },
  ],

  summary: [
    "**Biến** là tên của một vùng nhớ lưu dữ liệu có thể thay đổi khi chạy chương trình. Cú pháp lệnh gán `<biến> = <biểu thức>`: tính biểu thức bên phải trước rồi gán cho biến bên trái; có thể gán đồng thời nhiều biến.",
    "**Quy tắc đặt tên biến**: chỉ gồm chữ cái tiếng Anh, chữ số 0–9 và dấu gạch dưới `_`; không bắt đầu bằng chữ số; phân biệt chữ hoa/thường; **không trùng với từ khoá**.",
    "Python có **7 phép toán kiểu số** (cộng, trừ, nhân, chia, lấy thương nguyên, lấy số dư, luỹ thừa) và **2 phép toán kiểu xâu** (nối xâu và lặp xâu). Phép luỹ thừa thực hiện từ **phải sang trái**; biểu thức pha số nguyên và số thực cho kết quả **số thực**.",
    "**Từ khoá** là các từ đặc biệt tham gia cấu trúc ngôn ngữ (`if`, `for`, `while`, `global`, `True`, `False`, `None`…). Chú ý phân biệt với tên hợp lệ như `_if`, `true`, `print`.",
  ],
};

export default theory;
