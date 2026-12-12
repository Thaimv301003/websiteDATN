# BÁO CÁO PHẦN CƠ SỞ LÝ THUYẾT, CÔNG NGHỆ VÀ KHẢO SÁT — ĐIỆN MÁY HUAQUEI

## 1. Cơ Sở Lý Thuyết

### 1.1. Tổng quan bài toán thương mại điện tử ngành điện máy
Hệ thống bán lẻ điện máy trực tuyến cần đảm bảo tính chính xác cao về **giá bán, tồn kho, thông số kỹ thuật, thời hạn bảo hành** và **dịch vụ giao lắp tận nơi**. Việc tách bạch phiên thanh toán (`Checkout`) và đơn hàng chính thức (`Order`) giúp xử lý an toàn các giao dịch trực tuyến bất đồng bộ từ cổng thanh toán hoặc webhook ngân hàng.

### 1.2. Mô hình Client-Server, RESTful API và WebSocket
- RESTful API xử lý các thao tác CRUD dữ liệu người dùng, sản phẩm, giỏ hàng, đơn hàng.
- WebSocket (Socket.io) xử lý luồng tư vấn khách hàng thời gian thực, đẩy tin nhắn tức thời giữa khách hàng và bộ phận CSKH/Kỹ thuật của Điện máy HuaQuei.

### 1.3. Xác thực, phân quyền và bảo mật nghiệp vụ
- Xác thực JWT qua middleware `protect` và phân quyền `admin`.
- Tính toán giá sản phẩm và tổng tiền `totalPrice` hoàn toàn phía backend từ collection `products`, không tin cậy giá trị giá tiền do client gửi lên.
- Hoàn trả tồn kho tự động khi đơn hàng bị hủy ở trạng thái hợp lệ.

## 2. Công Nghệ Sử Dụng

| Thành phần | Công nghệ / Thư viện | Vai trò trong dự án Điện máy HuaQuei |
|---|---|---|
| Frontend UI | React 19, Vite 7, Tailwind CSS v4 | Xây dựng giao diện bán hàng & trang quản trị responsive |
| State & Routing | Redux Toolkit, React Router v7, Axios | Quản lý 9 slice trạng thái và điều hướng SPA |
| Backend Runtime | Node.js, Express 5 | Xây dựng RESTful API xử lý nghiệp vụ điện máy |
| Cơ sở dữ liệu | MongoDB, Mongoose 8 | Lưu trữ 7 collection (`users`, `products`, `carts`, `checkouts`, `orders`, `chats`, `subscribers`) |
| Thời gian thực | Socket.io 4 | Chat trực tuyến Customer ↔ Admin có xác thực JWT |
| Bảo mật | JWT, bcryptjs, dotenv, CORS | Mã hóa mật khẩu, xác thực token, bảo vệ API |
| Lưu trữ ảnh | Cloudinary, Multer, Streamifier | Upload & lưu trữ ảnh sản phẩm điện máy |
| Thanh toán | COD, PayPal SDK, ZaloPay, VietQR/SePay | Hỗ trợ đa dạng phương thức thanh toán nội địa & quốc tế |

## 3. Khảo Sát Và Phân Tích Hiện Trạng Tại Cửa Hàng Điện Máy HuaQuei

### 3.1. Khảo sát bài toán thực tế
Cửa hàng **Điện máy HuaQuei** kinh doanh thiết bị điện tử — điện lạnh — gia dụng phục vụ khách hàng hộ gia đình và văn phòng với 6 nhóm mặt hàng chủ lực: **Tivi, Tủ lạnh, Máy giặt, Điều hòa, Gia dụng, Âm thanh** từ các thương hiệu lớn (HuaQuei, Samsung, LG, Sony, Panasonic, Daikin, Electrolux, Toshiba).

Qua khảo sát quy trình bán hàng tại cửa hàng:
- Nhân viên bán hàng thường xuyên phải tra cứu thủ công bảng thông số kỹ thuật (công suất BTU, dung tích lít, kích thước màn hình inch, chuẩn inverter, gas lạnh) và thời hạn bảo hành (12/24/36 tháng) để trả lời khách.
- Khách mua các thiết bị cồng kềnh như điều hòa, máy giặt, tủ lạnh, tivi cỡ lớn đều có nhu cầu **đăng ký lắp đặt tận nơi** cùng đơn hàng.
- Khi có nhiều đơn hàng cùng lúc, việc đối chiếu chuyển khoản ngân hàng thủ công dễ sai sót và mất thời gian xác nhận đơn.

### 3.2. Đối tượng sử dụng hệ thống
1. **Khách vãng lai:** Xem trang chủ, duyệt danh mục, tìm kiếm theo tên/hãng/SKU/model, lọc sản phẩm, xem thông số kỹ thuật, thêm vào giỏ tạm (`guestId`).
2. **Khách hàng đã đăng nhập:** Đồng bộ giỏ hàng khi đăng nhập, đặt hàng kèm tùy chọn lắp đặt tận nơi, thanh toán COD/PayPal/ZaloPay/VietQR-SePay, theo dõi tiến trình đơn hàng, hủy đơn khi đang xử lý (`Processing`), đánh giá sản phẩm sau khi nhận (`Delivered`) và chat trực tuyến với tư vấn viên.
3. **Quản trị viên (Admin):** Quản lý người dùng, thêm/sửa/xóa sản phẩm điện máy (kèm bảng thông số kỹ thuật động và thời hạn bảo hành), quản lý và cập nhật trạng thái đơn hàng, thống kê doanh thu theo khoảng ngày và trả lời chat khách hàng.

### 3.3. Yêu cầu chức năng của hệ thống
- Quản lý tài khoản (đăng ký, đăng nhập, đổi mật khẩu, cập nhật hồ sơ).
- Tìm kiếm đa trường (`name`, `brand`, `sku`, `modelCode`) và bộ lọc điện máy (danh mục, thương hiệu, thời hạn bảo hành tối thiểu, màu sắc, khoảng giá đến 50 triệu VND, sắp xếp).
- Giỏ hàng hỗ trợ khách vãng lai + tự động kiểm tra tồn kho và đồng bộ giá khi lấy giỏ hàng.
- Checkout bảo mật phía server, hỗ trợ tùy chọn lắp đặt tận nơi và 4 cổng thanh toán.
- Đánh giá sản phẩm gắn chặt với đơn hàng `Delivered` chống spam đánh giá ảo.
- Chat trực tuyến Customer ↔ Admin lưu lịch sử theo phòng chat trong MongoDB.

### 3.4. Yêu cầu phi chức năng
- **Hiệu năng & Trải nghiệm:** Tốc độ tải nhanh với Vite, phân trang danh sách sản phẩm/đơn hàng, giao diện tương thích cả máy tính và điện thoại.
- **Bảo mật & Toàn vẹn dữ liệu:** Hash mật khẩu `bcryptjs`, kiểm tra quyền sở hữu tài nguyên (IDOR protection) trên checkout, đơn hàng và chat; chống cộng dồn `totalSold` khi bấm cập nhật giao hàng lặp lại; hoàn tồn kho tự động khi hủy đơn.
