import type { Question, TFQuestion, EssayQuestion } from "@/lib/types";
import mc1 from "@/data/questions/bai-01"; import ex1 from "@/data/extra/bai-01";
import mc2 from "@/data/questions/bai-02"; import ex2 from "@/data/extra/bai-02";
import mc7 from "@/data/questions/bai-07"; import ex7 from "@/data/extra/bai-07";
import mc8 from "@/data/questions/bai-08"; import ex8 from "@/data/extra/bai-08";
import mc9 from "@/data/questions/bai-09"; import ex9 from "@/data/extra/bai-09";
import mc10 from "@/data/questions/bai-10"; import ex10 from "@/data/extra/bai-10";
import mc11 from "@/data/questions/bai-11"; import ex11 from "@/data/extra/bai-11";
export type ReviewLevel = "nhan-biet" | "thong-hieu" | "van-dung" | "van-dung-cao";
export const REVIEW_VERSION = "tin10-bai1-2-7-11-v1";
export const REVIEW_ID = "on-tap-7-bai";
export const REVIEW_TITLE = "Ôn tập bài 1, 2, 7–11 — Tin học 10";
export const REVIEW_TOTAL = 89;
export const REVIEW_LESSON_NUMBERS = [1,2,7,8,9,10,11];
export const REVIEW_LESSONS = ["Thông tin và xử lí thông tin","Vai trò của thiết bị thông minh và tin học đối với xã hội","Thực hành sử dụng thiết bị số thông dụng","Mạng máy tính trong cuộc sống hiện đại","An toàn trên không gian mạng","Thực hành khai thác tài nguyên trên Internet","Ứng xử trên môi trường số. Nghĩa vụ tôn trọng bản quyền"];
export const REVIEW_LEVELS: Record<ReviewLevel,string> = {"nhan-biet":"Nhận biết","thong-hieu":"Thông hiểu","van-dung":"Vận dụng","van-dung-cao":"Vận dụng cao"};
type Meta = {id:string;sourceId:string;lesson:number;level:ReviewLevel;adapted?:string};
export type ReviewMC = Omit<Question,"difficulty"> & Meta & {kind:"mc"};
export type ReviewTF = TFQuestion & Meta & {kind:"tf"};
export type ReviewEssay = EssayQuestion & Meta & {kind:"essay";rubric:string[]};
export type ReviewQuestion = ReviewMC | ReviewTF | ReviewEssay;
const banks:Record<number,Question[]>={1:mc1,2:mc2,7:mc7,8:mc8,9:mc9,10:mc10,11:mc11};
const extras={1:ex1,2:ex2,7:ex7,8:ex8,9:ex9,10:ex10,11:ex11};
const selection:Record<number,Record<ReviewLevel,number[]>>={
 1:{"nhan-biet":[1,2,4,5],"thong-hieu":[7,8,11,12],"van-dung":[6,10],"van-dung-cao":[]},
 2:{"nhan-biet":[1,3,4],"thong-hieu":[5,6,8,7],"van-dung":[10,12],"van-dung-cao":[11]},
 7:{"nhan-biet":[1,2,7,9],"thong-hieu":[5,8,4],"van-dung":[3,6],"van-dung-cao":[10]},
 8:{"nhan-biet":[1,2,3,8],"thong-hieu":[5,10,4],"van-dung":[7,9],"van-dung-cao":[12]},
 9:{"nhan-biet":[1,3,6],"thong-hieu":[2,4,8,5],"van-dung":[7,11],"van-dung-cao":[10]},
 10:{"nhan-biet":[1,2,3,5,10],"thong-hieu":[4,9,6],"van-dung":[8],"van-dung-cao":[7]},
 11:{"nhan-biet":[3,7,9],"thong-hieu":[1,10,11,4,6],"van-dung":[5],"van-dung-cao":[8]},
};
const advanced:Record<string,Pick<Question,"q"|"options"|"answer"|"explain">>={
 "b2-11":{q:"Lớp muốn dùng đồng hồ thông minh theo dõi vận động nhưng một số bạn không có Internet, số đo đôi khi sai và dữ liệu có thể kèm vị trí cá nhân. Phương án nào cân bằng được tính hữu ích, khả năng tiếp cận và quyền riêng tư?",options:["Dùng kết quả để tham khảo, có cách ghi vận động thủ công tương đương; chỉ chia sẻ dữ liệu tối thiểu khi được đồng ý và kiểm tra số đo bất thường","Bắt buộc đồng bộ toàn bộ dữ liệu và vị trí lên nhóm lớp để giáo viên kiểm tra sự trung thực mỗi ngày","Chỉ đánh giá các bạn dùng đúng một mẫu đồng hồ vì dữ liệu điện tử luôn chính xác hơn tự ghi","Công khai số đo của từng bạn rồi dùng xếp hạng tự động, vì công khai sẽ bù được sai số cảm biến"],answer:0,explain:"Cần xét đồng thời lợi ích, sai số, sự khác biệt thiết bị và riêng tư. Thiết bị thông minh hỗ trợ ghi nhận, không bảo đảm mọi số đo đều đúng hay mọi bạn đều có cùng điều kiện."},
 "b7-10":{q:"Khi dùng Wi-Fi công cộng, điện thoại yêu cầu cài chứng chỉ lạ để truy cập, đồng thời em cần đăng nhập tài khoản học tập quan trọng. Có sẵn dữ liệu di động và em đã biết địa chỉ trang chính thức. Phương án nào phù hợp nhất?",options:["Không cài chứng chỉ không rõ nguồn; chuyển sang kết nối tin cậy, tự mở đúng địa chỉ chính thức và kiểm tra đăng nhập","Cài chứng chỉ theo yêu cầu vì chỉ cần thấy biểu tượng Wi-Fi là kết nối đã được trường xác thực","Tiếp tục qua liên kết trong cửa sổ quảng cáo vì bật chế độ ẩn danh sẽ tự ngăn mọi hành vi đánh cắp tài khoản","Nhờ bạn đăng nhập hộ rồi gửi mật khẩu qua nhóm lớp để không phải gõ trên mạng công cộng"],answer:0,explain:"Phải đánh giá cả kết nối, yêu cầu cài đặt và địa chỉ đăng nhập. Không cài chứng chỉ lạ, không chia sẻ mật khẩu; chế độ ẩn danh không biến một đường dẫn hay kết nối giả thành đáng tin cậy."},
 "b8-12":{q:"Nhóm phải tải 120 MB ảnh gốc lên đám mây trong 60 giây, cấp quyền sửa cho đúng thành viên và không công khai ảnh. Quy ước 1 MB = 8 Mb; tốc độ thực tế có thể thấp hơn tốc độ gói cước. Giải pháp nào hợp lí nhất trong các phương án sau?",options:["Chọn đường tải lên 32 Mbps để có khoảng dự phòng, chia sẻ theo tài khoản nhóm với quyền phù hợp và kiểm tra tải xong","Chọn tải lên 8 Mbps vì 120 chia 8 bằng 15 giây, sau đó gửi liên kết công khai cho cả lớp","Chọn tải lên 16 Mbps và khẳng định chắc chắn xong trước 60 giây vì không cần xét độ trễ hay hao hụt","Chọn đường 32 Mbps nhưng cấp quyền sửa cho bất kì ai có liên kết để bỏ qua bước xác định thành viên"],answer:0,explain:"120 MB = 960 Mb; ở 16 Mbps cần đúng 60 giây trong điều kiện lí tưởng, chưa có dự phòng. 32 Mbps lí tưởng khoảng 30 giây và phân quyền theo tài khoản đáp ứng tốt hơn cả thời gian lẫn phạm vi chia sẻ; vẫn cần kiểm tra thực tế."},
 "b9-10":{q:"Sau khi cài phần mềm từ trang lạ, máy gia đình bị mã hóa tệp và đòi tiền chuộc. Ổ sao lưu vẫn đang cắm vào máy; trên đám mây có lịch sử phiên bản nhưng chưa thử khôi phục. Nên ưu tiên kế hoạch nào?",options:["Ngắt máy nghi nhiễm khỏi mạng, báo người hỗ trợ, bảo vệ bản sao lưu rồi kiểm tra phiên bản sạch và khả năng khôi phục trước khi nối lại","Trả tiền ngay rồi tiếp tục làm việc trên máy vì kẻ tấn công đã hứa gửi khóa giải mã","Cắm thêm mọi ổ sao lưu vào máy đang nhiễm để phần mềm tìm được bản tài liệu mới nhất","Chỉ đổi tên đuôi tệp và bật đồng bộ liên tục vì bản đám mây không thể bị ghi đè hay ảnh hưởng"],answer:0,explain:"Dấu hiệu phù hợp với ransomware. Cần hạn chế lây lan và giữ bản sao sạch; sao lưu đang kết nối hay đồng bộ không mặc nhiên an toàn. Việc trả tiền không bảo đảm phục hồi; cần nhờ người có trách nhiệm kiểm tra trước khi dùng lại."},
 "b10-07":{q:"Một bài đăng dẫn tới trang có chữ gov.vn trong đường dẫn, kèm ảnh thông báo nghỉ học nhưng không rõ ngày. Nhóm định chia sẻ ngay vì cho rằng như vậy đã đủ đáng tin. Phương án kiểm chứng nào có căn cứ nhất?",options:["Xem đúng tên miền thực, tìm thông báo hiện hành trên kênh chính thức và đối chiếu với giáo viên; chưa xác minh thì chưa chia sẻ","Chỉ cần đường dẫn chứa gov.vn ở bất kì vị trí nào là có thể coi toàn bộ nội dung là thông báo chính thức","Đếm lượt chia sẻ và bình luận; nếu nhiều hơn trang trường thì ưu tiên tin đang lan truyền","Tải ảnh về rồi đăng lại với câu ghi nguồn để khỏi cần kiểm tra ngày và nội dung thông báo"],answer:0,explain:"Tên miền, nguồn gốc, thời điểm và nội dung phải được kiểm tra cùng nhau. Một chuỗi chữ trong đường dẫn, ảnh chụp hay số lượt chia sẻ không tự xác nhận thông báo còn hiệu lực."},
 "b11-08":{q:"Một tài khoản quen gửi lời kêu gọi quyên góp, giục chuyển ngay và yêu cầu gửi ảnh giao dịch kèm số điện thoại lên nhóm lớp. Chưa kiểm chứng đơn vị tiếp nhận. Cách ứng xử nào vừa hỗ trợ đúng nơi vừa hạn chế lừa đảo và lộ dữ liệu?",options:["Xác minh qua kênh độc lập của đơn vị tổ chức; chỉ hỗ trợ qua thông tin đã xác nhận và không công khai ảnh giao dịch chứa dữ liệu cá nhân","Chuyển một khoản nhỏ trước rồi nhờ cả lớp chuyển tiếp, vì tài khoản quen không thể bị chiếm đoạt","Đăng nguyên ảnh giao dịch và số điện thoại mọi người lên nhóm để việc quyên góp minh bạch hơn","Chỉ xem số lượt thích của bài viết; nếu đủ nhiều thì không cần kiểm tra đơn vị hay người nhận"],answer:0,explain:"Cần kiểm chứng độc lập nguồn kêu gọi và nơi tiếp nhận, đồng thời giảm dữ liệu cá nhân bị công khai. Tài khoản quen có thể bị chiếm đoạt; sự khẩn cấp hay lượt thích không thay thế được xác minh."},
};
export const REVIEW_MC:ReviewMC[]=Object.entries(selection).flatMap(([n,groups])=>Object.entries(groups).flatMap(([level,ids])=>ids.map(index=>{
 const lesson=Number(n),sourceId="b"+n+"-"+String(index).padStart(2,"0"),source=banks[lesson].find(q=>q.id===sourceId);if(!source)throw Error(sourceId);
 return {...source,...advanced[sourceId],id:"review-"+sourceId,sourceId,lesson,level:level as ReviewLevel,kind:"mc" as const,...(advanced[sourceId]?{adapted:"Mở rộng tình huống câu gốc để đánh giá nhiều yếu tố."}:{})};
})));
REVIEW_MC.find(q=>q.sourceId==='b1-10')!.q += " Dùng quy ước 1 GB = 1024 MB và bỏ qua phần dung lượng hệ thống.";
REVIEW_MC.find(q=>q.sourceId==='b10-08')!.explain="Ghi lại nguồn và tác giả giúp trích dẫn trung thực; trước khi tái sử dụng tài liệu còn cần xem giấy phép/điều kiện áp dụng. Chỉ ghi nguồn không tự tạo quyền sao chép toàn bộ tác phẩm.";
REVIEW_MC.find(q=>q.sourceId==='b10-09')!.explain="Tìm bằng ảnh có thể gợi ý tên vật/địa danh và giúp đối chiếu nơi ảnh từng xuất hiện. Kết quả chỉ là căn cứ tham khảo, không tự chứng minh ảnh thật hay xác định đúng mọi đối tượng.";
REVIEW_MC.find(q=>q.sourceId==='b11-05')!.explain="Ưu tiên tư liệu tự tạo hoặc giấy phép phù hợp và làm đúng điều kiện sử dụng, như ghi công tác giả khi giấy phép yêu cầu. Không phải mọi giấy phép mở đều có cùng điều kiện; ghi nguồn không thay thế quyền sử dụng.";
REVIEW_MC.find(q=>q.sourceId==='b11-11')!.explain="Trích phần cần thiết và ghi đúng tác giả/nguồn là cách làm trung thực trong các lựa chọn. Đồng thời phải tôn trọng điều kiện sử dụng; không suy ra cứ ghi nguồn là được sao chép tùy ý.";
const tfPicks:[number,number,ReviewLevel][]=[[1,1,"nhan-biet"],[1,2,"thong-hieu"],[2,1,"nhan-biet"],[2,2,"thong-hieu"],[7,1,"nhan-biet"],[7,2,"van-dung"],[8,1,"nhan-biet"],[8,2,"thong-hieu"],[9,3,"nhan-biet"],[9,2,"van-dung-cao"],[10,3,"van-dung"],[11,2,"thong-hieu"]];
export const REVIEW_TF:ReviewTF[]=tfPicks.map(([lesson,n,level])=>{const sourceId="b"+lesson+"-tf"+n,source=extras[lesson as keyof typeof extras].tf.find(q=>q.id===sourceId);if(!source)throw Error(sourceId);return {...source,statements:source.statements.map(s=>({...s})),id:"review-"+sourceId,sourceId,lesson,level,kind:"tf"};});
const tf2=REVIEW_TF.find(q=>q.sourceId==='b2-tf1')!;
tf2.context += " Trong tình huống này, camera dùng mô hình nhận dạng hình ảnh đã được huấn luyện để phân biệt người quen và người lạ, không chỉ bật đèn theo cảm biến sáng.";
const tf7=REVIEW_TF.find(q=>q.sourceId==='b7-tf1')!;
tf7.context += " Trước khi xóa video, Phương đã kiểm tra bản sao lưu độc lập trên Drive đã hoàn tất và mở lại được.";
const tf9=REVIEW_TF.find(q=>q.sourceId==='b9-tf2')!;
tf9.adapted="Mở rộng tình huống gốc: đánh giá lây lan, bản sao và trình tự khôi phục.";
tf9.context="Sau khi cài phần mềm không rõ nguồn, máy của Long bị mã hóa dữ liệu và hiện thông báo đòi tiền chuộc. Ổ sao lưu vẫn đang cắm vào máy; thư mục đám mây tự đồng bộ. Gia đình chưa kiểm tra lịch sử phiên bản và chưa thử khôi phục. Hãy đánh giá các nhận định dưới đây.";
tf9.statements=[
 {text:"Nên ngắt máy nghi nhiễm khỏi mạng và nhờ người có trách nhiệm hỗ trợ để hạn chế ảnh hưởng sang thiết bị khác.",answer:true,explain:"Cần hạn chế lây lan và được hỗ trợ kiểm tra, không tiếp tục chia sẻ dữ liệu từ máy nghi nhiễm."},
 {text:"Bản sao trên ổ vẫn cắm vào máy hoặc thư mục đồng bộ chắc chắn không thể bị mã hóa hay ghi đè.",answer:false,explain:"Bản sao đang kết nối/đồng bộ vẫn có thể bị ảnh hưởng; cần kiểm tra khả năng khôi phục bản sạch."},
 {text:"Có lịch sử phiên bản là một căn cứ để kiểm tra khôi phục, nhưng phải thử bản sạch trước khi dùng lại hệ thống.",answer:true,explain:"Không mặc nhiên coi mọi bản sao là sạch; kiểm thử phục hồi giúp đánh giá khả năng sử dụng thực tế."},
 {text:"Chuyển tiền theo yêu cầu bảo đảm lấy lại toàn bộ tệp nên có thể bỏ bước kiểm tra sao lưu.",answer:false,explain:"Không có bảo đảm kẻ tấn công sẽ khôi phục đầy đủ dữ liệu; không bỏ qua bảo vệ và kiểm tra bản sao."}
];
const tf11=REVIEW_TF.find(q=>q.sourceId==='b11-tf2')!;
tf11.context += " Quy định cuộc thi yêu cầu tác phẩm do thí sinh tự thiết kế; Hội chưa xác định quyền tái sử dụng mẫu gốc.";
tf11.statements[0]={text:"Đổi tên rồi nộp gần như nguyên mẫu của người khác như tác phẩm tự thiết kế là không trung thực và trái yêu cầu cuộc thi.",answer:true,explain:"Cần phân biệt quyền tái sử dụng tài nguyên với việc đứng tên như người tự sáng tạo theo quy định dự thi."};
tf11.statements[2].explain="Dùng tư liệu tự tạo hoặc giấy phép phù hợp, tuân thủ điều kiện giấy phép và ghi công đúng là cách tôn trọng công sức sáng tạo. Không phải mọi giấy phép mở đều cho mọi cách sử dụng.";
// Keep the wording and suggested answer in sync with the lesson bank.
const essayPicks:[number,number,ReviewLevel,string[]][]=[
 [1,2,"nhan-biet",["Nêu bước tiếp nhận và thiết bị vào phù hợp.","Nêu bước xử lí và chức năng của CPU/chương trình.","Nêu lưu trữ, truyền thông tin và thiết bị/chức năng hỗ trợ.","Nêu bước đưa ra kết quả và thiết bị ra phù hợp."]],
 [2,1,"nhan-biet",["Nêu đặc điểm thiết bị thông minh: bộ xử lí, phần mềm, tự chủ ở mức độ nhất định và thường có kết nối.","Ví dụ thiết bị thứ nhất đúng; chỉ ra cả tính tự chủ và kết nối với mạng/thiết bị nào.","Ví dụ thiết bị thứ hai đúng; chỉ ra cả tính tự chủ và kết nối với mạng/thiết bị nào.","Ví dụ thiết bị thứ ba đúng; chỉ ra cả tính tự chủ và kết nối với mạng/thiết bị nào."]],
 [7,2,"van-dung",["Nêu cách chuyển qua cáp USB và phân tích cả ưu, nhược điểm.","Nêu cách chuyển qua dịch vụ đám mây và phân tích cả ưu, nhược điểm.","Nêu cách chuyển qua ứng dụng chat/truyền tệp và phân tích cả ưu, nhược điểm.","Chọn cách phù hợp điều kiện phòng máy, giải thích dựa trên cáp, kết nối mạng và chất lượng ảnh; không bắt buộc một lựa chọn khi điều kiện chưa được ấn định."]],
 [8,1,"thong-hieu",["Phân biệt LAN và Internet về phạm vi và quy mô.","Xác định mạng nội bộ của trường là LAN, có thể kết nối ra Internet.","Nêu ít nhất ba lợi ích cụ thể của mạng máy tính đối với dạy và học.","Các ví dụ lợi ích phù hợp, trình bày rõ như chia sẻ tài nguyên, học trực tuyến, tra cứu hoặc quản lí thông tin."]],
 [9,1,"nhan-biet",["Nêu đúng loại phần mềm độc hại thứ nhất và đặc điểm của nó.","Nêu đúng loại phần mềm độc hại thứ hai và đặc điểm của nó.","Nêu đúng loại phần mềm độc hại thứ ba và đặc điểm của nó; chấp nhận loại hợp lí ngoài ví dụ gợi ý.","Nêu các biện pháp phòng tránh học sinh có thể thực hiện, phù hợp với đáp án gợi ý."]],
 [10,2,"thong-hieu",["Nêu tiêu chí đánh giá nguồn đăng và tác giả.","Nêu các tiêu chí thời gian, bằng chứng, đối chiếu nguồn và mục đích thông tin.","Vận dụng kiểm tra thông báo nghỉ học qua kênh chính thức của trường hoặc xác nhận với giáo viên.","Nêu không chia sẻ khi chưa xác minh; không coi chỉ riêng ảnh chụp là đủ bằng chứng."]],
 [11,2,"van-dung",["Nêu khái niệm bản quyền/quyền tác giả.","Giải thích vì sao cần tôn trọng bản quyền trên môi trường số.","Nêu những việc học sinh làm trong học tập để tôn trọng bản quyền, như không đạo văn, dùng phần mềm hợp pháp.","Nêu cách sử dụng tài liệu, ảnh, nhạc phù hợp: ghi nguồn, tuân thủ giấy phép hoặc xin phép khi cần; không yêu cầu tình huống video hay giấy phép CC BY riêng."]]
];
export const REVIEW_ESSAYS:ReviewEssay[]=essayPicks.map(([lesson,n,level,rubric])=>{const sourceId="b"+lesson+"-es"+n,source=extras[lesson as keyof typeof extras].essay.find(q=>q.id===sourceId);if(!source)throw Error(sourceId);return {...source,rubric,id:"review-"+sourceId,sourceId,lesson,level,kind:"essay"};});
export const REVIEW_QUESTIONS:ReviewQuestion[]=[...REVIEW_MC,...REVIEW_TF,...REVIEW_ESSAYS];
