# LENCO POS

Ứng dụng thu ngân ngoại tuyến cho **LENCO CAFE & BAR**. Bản 1.0 dùng trên một máy, một hồ sơ trình duyệt. Ứng dụng có sẵn 12 cocktail và không cần máy chủ.

## Mở lần đầu

1. [Tải tệp chạy LENCO_POS.html](https://github.com/namsuphu123-hash/lenco-pos/raw/refs/heads/main/LENCO_POS.html). Nếu GitHub hiển thị mã, mở tệp trên GitHub và chọn **Download raw file**. Lưu vào một thư mục cố định trên máy thu ngân.
2. Mở tệp bằng Chrome hoặc Edge ở cửa sổ thường. Dùng cùng trình duyệt, hồ sơ và đường dẫn tệp mỗi ngày. Nhấn **F11** nếu muốn dùng toàn màn hình.
3. Mở **Cài đặt** ở góc phải, chọn **Vào chế độ thử**. Thanh trên cùng chuyển sang màu nâu. Gọi một Vivid Coke và một Lantern Night. Tổng là **280.000đ**. Khách đưa **500.000đ**, quán trả **220.000đ**. Nhấn **Bán thử · Thoát** để quay lại sổ thật. Tải lại cửa sổ cũng kết thúc chế độ thử.
4. Trong sổ thật, vào **Cài đặt** để nhập địa chỉ in trên phiếu, tên thu ngân, số bàn, tiền đầu ca và khổ giấy. Bản công khai để trống địa chỉ. Mặc định có 12 bàn, một đơn mang về, tiền đầu ca 0đ và giấy 80 mm. Chọn **Lưu cài đặt**.
5. Chọn thư mục riêng để sao lưu nếu trình duyệt hỗ trợ. Không chọn thư mục mã nguồn hoặc thư mục được chia sẻ công khai.

## Trong ca

- **Bán hàng** mở ở Bàn 01. Chạm tên bàn để đổi bàn, hoặc dùng **Phòng bàn** để xem số tiền của từng đơn đang mở. Đơn được lưu sau khi chọn món. Có thể chuyển bàn rồi quay lại.
- Chọn món để thêm một ly, dùng nút cộng hoặc trừ để đổi số lượng. Nhấn biểu tượng bút để ghi “ít đá” cho một hoặc nhiều ly. **Ghi chú** áp dụng cho cả đơn. Trong menu ba chấm có thể in phiếu pha chế toàn đơn hoặc hủy đơn đang mở.
- **Chuyển / ghép** chuyển toàn bộ đơn sang một bàn trống hoặc cộng vào đơn đang mở ở bàn khác. **Tách đơn** cho phép thu trước một số món hoặc số ly cụ thể. Phần còn lại vẫn ở bàn cũ.
- **Tạm tính** xem phiếu trước khi thu. **Thanh toán** cho phép giảm theo phần trăm nguyên hoặc số đồng trên phần đang thu. Tiền giảm theo phần trăm được làm tròn đến đồng gần nhất.
- Với tiền mặt, nhập tiền khách đưa hoặc chọn mệnh giá. Nút **Đưa đủ** đặt số tiền bằng số cần thu. Với chuyển khoản hoặc thẻ, kiểm tra tiền đã vào ngân hàng hoặc giao dịch thẻ đã thành công trước khi đánh dấu xác nhận. **Kết hợp** ghi nhận một phần tiền mặt, phần còn lại chuyển khoản.
- Sau khi chọn **Xác nhận đã thu**, có thể in phiếu hoặc in lại từ **Hóa đơn**. Chọn đúng máy in, khổ giấy 58 hoặc 80 mm và tắt tiêu đề, chân trang trong cửa sổ in. In thử trước khi dùng với khách.
- Nếu thu sai, mở **Hóa đơn → Xem → Hủy hóa đơn** khi ca còn mở. Nhập lý do. Ứng dụng giữ lại hóa đơn đã hủy, loại số tiền khỏi báo cáo và không tự hoàn tiền hay mở lại đơn.
- Phím **/** đưa con trỏ vào ô tìm kiếm, **F4** mở thanh toán, **Esc** đóng hộp thoại.

## Thực đơn

Nhấn biểu tượng điều chỉnh bên cạnh ô tìm món hoặc vào **Cài đặt → Quản lý thực đơn**. Thêm món mới và nhập nhóm tùy chọn như Cà phê, Mocktail hoặc Nước ép. Nhập đơn giá theo đồng, chẳng hạn 45000. Bỏ chọn **Đang bán** để ẩn món. Món đã gọi giữ nguyên tên và giá ban đầu khi bạn sửa thực đơn.

| Nhóm | Giá mỗi ly | Món có sẵn |
| --- | ---: | --- |
| Classic | 130.000đ | Vivid Coke, Ti’ Punch, Rhum Jungle, Vivid Passion Mojito, Piña Colada, Planter’s Punch |
| Signature | 150.000đ | Lantern Night, Jungle Flavour, Vivid Tango, Lenco Paradise, Hội An Evening, Stuart Lenco |

## Cuối ca và an toàn dữ liệu

1. Vào **Báo cáo → Ca hiện tại**. So sánh số tiền mặt, chuyển khoản và thẻ với thực tế. Doanh thu được tính theo giờ thu tiền tại Việt Nam. Ca có thể đi qua nửa đêm. Báo cáo ngày tính từ 00 giờ đến hết ngày.
2. **Chốt ca** so sánh tiền đếm được với tiền đầu ca cộng tiền mặt thực thu. Ứng dụng chưa ghi nhận tiền đã rút hoặc chi giữa ca. Nhập số tiền để lại cho ca sau. Sau khi chốt, hóa đơn ca cũ được khóa hủy, các bàn chưa thu vẫn mở. Có thể in lại biên bản trong **Các ca đã chốt**.
3. **Xuất CSV** lưu các hóa đơn đang lọc. Hóa đơn đã hủy có thực thu bằng 0. Để mở trong Excel, nhập dữ liệu UTF-8 và chọn dấu phẩy làm dấu phân cách nếu cần.
4. **Cài đặt → Tải bản sao JSON** lưu cả thực đơn, đơn đang mở, cài đặt, lịch sử ca và hóa đơn. Lưu bản sao thứ hai ở thiết bị riêng. CSV chỉ phục vụ đối soát.
5. Tùy chọn **Chọn thư mục** ghi bản sao trong ngày sau mỗi lần thu, hủy hóa đơn hoặc chốt ca. Kiểm tra quyền ghi đầu ca và xem thời gian sao lưu gần nhất. Các thay đổi sau lần ghi này cần bản sao thủ công nếu muốn chuyển máy ngay.
6. Để chuyển máy, lưu bản sao mới nhất, mở ứng dụng ở máy mới rồi chọn **Khôi phục từ tệp**. Kiểm tra ngày và số hóa đơn trước khi thay dữ liệu. Khôi phục thay thế toàn bộ sổ. Dùng bản sao cũ có thể làm mất giao dịch mới và lặp lại số hóa đơn.

Dữ liệu nằm trong IndexedDB của trình duyệt. Chế độ ẩn danh, xóa dữ liệu duyệt web, đổi hồ sơ, di chuyển tệp hoặc hỏng máy có thể làm mất quyền truy cập. Nếu thấy sổ trống bất ngờ, kiểm tra đúng trình duyệt và hồ sơ trước khi ghi đơn. Giữ kín tệp JSON và CSV. Kho GitHub chỉ chứa mã và thực đơn khởi tạo. Dữ liệu bán hàng không được gửi về GitHub.

## Những lựa chọn từ quy trình KiotViet F&B

| Quy trình tham khảo | Cách áp dụng ở LENCO |
| --- | --- |
| [Màn hình thu ngân](https://www.kiotviet.vn/huong-dan-su-dung-kiotviet/huong-dan-bar-cafe-nha-hang/ban-hang-bar-cafe-nha-hang/) | Đặt thực đơn cạnh phiếu gọi món để thu ngân thêm món và kiểm tra tổng cùng lúc. Phân biệt phiếu chế biến, tạm tính và phiếu đã thu. |
| [Tách đơn và thu một phần](https://www.kiotviet.vn/tach-don-fnb/) | Chọn số ly từng người thanh toán. Việc lưu hóa đơn và trừ món khỏi bàn diễn ra trong cùng giao dịch dữ liệu. |
| [Báo cáo cuối ngày](https://www.kiotviet.vn/huong-dan-su-dung-kiotviet/fnb-bao-cao/he-thong-bao-cao/) | Cho phép xem cả ngày và ca, hữu ích khi quán bar đóng cửa sau nửa đêm. Tách khoản thu theo phương thức để kiểm tiền trong két. |

Đây là ứng dụng độc lập. Phạm vi hiện tại gồm một quầy và một sổ cục bộ. Tên thu ngân là nhãn ghi nhận, chưa có đăng nhập hoặc phân quyền. Chưa có đồng bộ nhiều máy, quản lý tồn kho, xác minh ngân hàng, xuất hóa đơn điện tử hoặc tích hợp trực tiếp với KiotViet. Phiếu in dùng để tính tiền nội bộ.

## Mã nguồn và kiểm thử

Chỉ cần tệp **LENCO_POS.html** để chạy. Các tệp còn lại dành cho phát triển. Tệp index.html là mẫu đầu vào.

- menu.json chứa dữ liệu khởi tạo. engine.js tính tiền và kiểm tra bản sao. storage.js xử lý IndexedDB và sao lưu.
- ui.js, art.js, checkout.js, admin.js, app.js và style.css tạo giao diện, hình minh họa, luồng bán hàng và báo cáo.
- Dùng Node.js 22 trở lên để chạy `node build.cjs`, sau đó `node tests.cjs`. Đầu ra được ghép từ các nguồn cục bộ, không tải phụ thuộc.
- Kiểm thử giao diện tùy chọn cần Playwright và Edge. Chạy `npm install --no-save --package-lock=false playwright` trong bản sao dành cho phát triển rồi chạy `node browser-test.cjs`. Đặt biến môi trường POS_BROWSER thành chrome nếu dùng Chrome. Kiểm thử dùng hồ sơ tạm, ngắt mạng và không thao tác trên sổ thật.
- Sửa menu.json chỉ thay đổi danh sách cho lần khởi tạo mới. Dùng màn hình quản lý thực đơn để sửa sổ đang hoạt động.

