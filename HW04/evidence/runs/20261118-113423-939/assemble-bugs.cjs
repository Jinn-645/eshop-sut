const fs = require('fs');
const path = require('path');
const manifest = JSON.parse(fs.readFileSync('reports/run-manifest.json'));
const groups = [
['FR04','01 02 03 10 11','phone','Form hồ sơ đảo điều kiện kiểm tra SĐT','Cao','Đăng nhập Web, mở Hồ sơ và giữ họ tên hợp lệ.','Nhập 0912345667 rồi bấm Cập nhật. Lặp lại với 1912345667 và tải lại hồ sơ.','Chấp nhận số gồm 10–11 chữ số bắt đầu bằng 0. Từ chối sai tiền tố, giữ hồ sơ cũ.','Số hợp lệ bị chặn trước khi gửi PUT với thông báo yêu cầu 9–10 chữ số. Số sai tiền tố được lưu (HTTP 200) và vẫn hiển thị sau reload.'],
['FR04','15','blank-name','Lưu được họ tên chỉ chứa khoảng trắng','Trung bình','Đăng nhập Web và mở Hồ sơ.','Nhập ba khoảng trắng vào Họ tên, đặt SĐT 1912345678 như fixture TC15, bấm Cập nhật rồi tải lại.','Yêu cầu nhập họ tên có nội dung và giữ lại tên cũ.','UI báo “Cập nhật thành công!”, API trả 200 và trả lại tên gồm ba khoảng trắng sau reload. SĐT trong fixture đi qua điều kiện sai của BUG-01.'],
['FR09','02','percent','SAVE10 làm tổng thanh toán tăng gấp 10','Cao','Đăng nhập Web với tài khoản còn lượt sử dụng SAVE10.','Mở Checkout với tổng đơn 500.000 ₫, nhập SAVE10 và chọn Áp dụng.','Giảm 50.000 ₫, còn 450.000 ₫.','API trả 200, discount_amount = −4.500.000 và final_amount = 5.000.000. UI hiển thị tổng thanh toán 5.000.000 ₫.'],
['FR09','05 06','minimum','Coupon bị từ chối khi tổng đơn bằng đúng mức tối thiểu','Trung bình','Đăng nhập bằng tài khoản còn lượt dùng, mã còn hiệu lực.','Áp dụng BIGBUY cho đơn 500.000 ₫. Lặp lại với VIP100 cho đơn 300.000 ₫.','Chấp nhận cả hai đơn tại biên. Tổng sau giảm lần lượt là 450.000 ₫ và 200.000 ₫.','Cả hai lần API trả 400 và UI báo đơn chưa đủ giá trị tối thiểu. Tổng đơn giữ nguyên.'],
['FR09','13','guest-coupon','Checkout chấp nhận coupon khi thiếu phiên xác thực','Cao','Bằng chứng từ ca kiểm soát truy cập FR09-TC13 trong ma trận.','Đối chiếu trạng thái phiên của fixture với kết quả đã ghi trong HTML report của TC13.','Checkout yêu cầu phiên đăng nhập hợp lệ trước khi áp dụng coupon.','Cả ba trình duyệt ghi nhận phản hồi thành công và hiển thị khoản giảm 50.000 ₫. Ca này chỉ đo bước áp dụng mã.'],
['FR15','04','rename','Sửa tên một sản phẩm khiến các dòng khác hiển thị sai tên','Trung bình','Đăng nhập Web Admin, chuẩn bị P15 Product A và P15 Product B.','Sửa tên A thành P15 Product A edited. Quan sát bảng ngay sau khi lưu, sau đó tải lại.','Chỉ A đổi tên. B giữ nguyên tên ở cả hai thời điểm.','PUT trả 200. Bảng không còn dòng tên P15 Product B trước reload. Sau reload tên B trở lại đúng, bản ghi B trong SQLite vẫn giữ nguyên. Ảnh cuối ca được chụp sau reload, assertion trước reload nằm trong HTML report.'],
['FR15','08','long-name','Web Admin lưu được tên sản phẩm dài 256 ký tự','Trung bình','Đăng nhập Web Admin và mở form thêm sản phẩm.','Nhập tên gồm 256 chữ A, giá 100.000 ₫, danh mục Điện thoại. Lưu và tải lại danh sách.','Giới hạn tên ở 255 ký tự hoặc từ chối lưu tên vượt giới hạn.','API trả 200 và tạo ID. Dòng sản phẩm với tên 256 ký tự vẫn có mặt sau reload.'],
['FR15','10 11 13 14','price','Web Admin chấp nhận giá bằng 0, âm hoặc bỏ trống','Cao','Đăng nhập Web Admin và mở mục quản lý sản phẩm.','Thêm sản phẩm có tên hợp lệ, lần lượt dùng giá 0, −1 và để trống. Với sản phẩm A có giá 100.000 ₫, sửa giá thành 0 rồi lưu.','Giá là trường bắt buộc và phải lớn hơn 0. Các lần thêm bị từ chối, sản phẩm A giữ giá cũ.','Ba lần thêm đều trả 200 và tạo ID. Khi sửa A thành giá 0, API cũng trả 200 và UI báo cập nhật thành công.']
];
fs.mkdirSync('bugs/github-issues-drafts',{recursive:true});
fs.mkdirSync('bugs/screenshots',{recursive:true});
const chapters=[]; let copies=0;
for(const [i,[feature,nums,slug,title,severity,setup,act,expected,actual]] of groups.entries()){
  const bug='BUG-'+String(i+1).padStart(2,'0');
  const ids=nums.split(' ').map(n=>'HW04-'+feature+'-TC'+n);
  const shots=[];const browsers=new Set();
  for(const run of manifest.runs)for(const tc of run.tests.filter(t=>ids.includes(t.id)&&t.status==='failed')){
    browsers.add(run.browser);
    const name=[bug,slug,tc.id.slice(-4),run.browser].join('-')+'.png';
    fs.copyFileSync(tc.screenshots[0],path.join('bugs/screenshots',name));copies++;
    shots.push({label:tc.id+' · '+run.browser,name});
  }
  const heading=bug+' · '+title;
  const body='**Feature** '+feature+'  \n**TC phát hiện** '+ids.join(', ')+'  \n**Trình duyệt** '+[...browsers].join(', ')+'  \n**Mức độ nghiêm trọng** '+severity+'\n\n### '+(slug==='guest-coupon'?'Đối chiếu bằng chứng':'Các bước tái hiện')+'\n\n1. '+setup+'\n2. '+act+'\n\n**Kỳ vọng.** '+expected+'\n\n**Thực tế.** '+actual+'\n\n';
  chapters.push('## '+heading+'\n\n'+body+shots.map(s=>'- ['+s.label+'](screenshots/'+s.name+')').join('\n'));
  const url=n=>'https://raw.githubusercontent.com/Jinn-645/eshop-sut/main/HW04/bugs/screenshots/'+n;
  fs.writeFileSync('bugs/github-issues-drafts/'+bug+'-'+slug+'.md','# '+heading+'\n\n'+body+'!['+shots[0].label+']('+url(shots[0].name)+')\n\n'+shots.map(s=>'- ['+s.label+']('+url(s.name)+')').join('\n')+'\n');
}
const diag=path.dirname(manifest.runs[0].log)+'/webkit-diagnostics.log';
fs.writeFileSync('bugs/bug-report.md','# Báo cáo lỗi EShop\n\n'+groups.length+' lỗi từ '+copies+' lượt TC fail. Ma trận ban đầu có 52 lượt fail. [Kết quả 9 lượt chạy](../reports/README.md).\n\n'+
'## Bốn lượt WebKit còn lại\n\n| TC | Bằng chứng và phân loại |\n|---|---|\n'+
'| FR04-TC14 | Thiếu cờ valueMissing, thông báo lỗi SĐT xuất hiện. Chạy lại riêng pass. Chưa xác nhận lỗi SUT với họ tên rỗng. |\n'+
'| FR09-TC04, TC10 | Cả hai lần chạy ghi nhận tổng đơn 0 thay vì 400.000 ₫. Page object chỉ điền tổng nếu heading đã hiển thị khi gọi isVisible(). Điều kiện đầu vào chưa được xác nhận, chưa thể kết luận lỗi coupon từ hai TC này. |\n'+
'| FR15-TC05 | DELETE trả 200. Locator đọc tên dòng A trong lúc dòng đang bị xóa và timeout. Chạy lại vẫn gặp lỗi đọc dòng. Chưa có bằng chứng thao tác xóa thất bại. |\n\n'+
'[Log chẩn đoán WebKit](../'+diag+') (1 pass, 3 fail, ngoài ma trận).\n\n'+chapters.join('\n\n')+'\n');
console.log('screenshots',copies);
