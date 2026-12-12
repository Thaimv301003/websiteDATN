# CHƯƠNG 4. XÂY DỰNG WEBSITE VÀ KIỂM THỬ — ĐIỆN MÁY HUAQUEI

## 4.1. Giao diện đăng nhập, đăng ký và hồ sơ cá nhân

### 4.1.1. Giao diện đăng ký (`Register.jsx`)
- Cho phép khách hàng tạo tài khoản mới với họ tên, email và mật khẩu (tối thiểu 6 ký tự, không chứa khoảng trắng).
- Nếu trước khi đăng ký khách vãng lai đã có sản phẩm trong giỏ (`guestId`), hệ thống tự động gọi `POST /api/cart/merge` để hợp nhất vào giỏ hàng tài khoản.

### 4.1.2. Giao diện đăng nhập (`Login.jsx`)
- Xác thực qua `POST /api/users/login`, nhận JWT token lưu tại `localStorage` và điều hướng về trang chủ hoặc trang thanh toán (`?redirect=checkout`).

### 4.1.3. Giao diện thông tin cá nhân (`Profile.jsx`)
- Hiển thị thông tin tài khoản, cho phép đổi tên hoặc đổi mật khẩu (yêu cầu xác thực mật khẩu cũ qua `POST /api/users/verify-password` bằng chính `req.user._id`), kèm danh sách đơn hàng cá nhân (`MyOrderPage`).

## 4.2. Giao diện quản trị (Admin)

### 4.2.1. Trang tổng quan (`AdminHomePage.jsx`)
- Thống kê tổng doanh thu các đơn ở trạng thái `Delivered`, tổng số đơn hàng, tổng số sản phẩm điện máy.
- Tích hợp `flatpickr` chọn khoảng ngày (`dateRangePicker`) để lọc danh sách đơn đã giao và tính doanh thu theo khoảng thời gian có phân trang.

### 4.2.2. Giao diện quản lý người dùng (`UserManagement.jsx`)
- Hỗ trợ xem danh sách, tìm hiểu vai trò (`customer` / `admin`), thêm mới, chỉnh sửa thông tin/phân quyền và xóa tài khoản (không cho phép admin tự xóa tài khoản đang đăng nhập).

### 4.2.3. Giao diện quản lý sản phẩm điện máy (`ProductManagement.jsx`, `CreateProductpage.jsx`, `EditProductpage.jsx`)
- Quản lý sản phẩm với các thuộc tính chuyên biệt ngành điện máy: danh mục (`Tivi`, `Tủ lạnh`, `Máy giặt`, `Điều hòa`, `Gia dụng`, `Âm thanh`), thương hiệu, mã SKU, mã Model (`modelCode`), thời hạn bảo hành (`warrantyMonths`), xuất xứ, phiên bản (`variants`), màu sắc và trình chỉnh sửa bảng thông số kỹ thuật động (`specifications`).
- Tích hợp upload ảnh lên Cloudinary qua `POST /api/upload` (yêu cầu quyền Admin).

### 4.2.4. Giao diện quản lý đơn hàng (`OrderManagement.jsx`, `Orderdetailpage.jsx`)
- Hiển thị thông tin giao hàng, yêu cầu lắp đặt tận nơi (`needInstallation`), phiên bản (`variant`), thời hạn bảo hành từng sản phẩm.
- Cho phép cập nhật trạng thái `Processing` -> `Shipped` -> `Delivered` (chỉ tăng `totalSold` đúng 1 lần khi chuyển sang `Delivered`).
- Hỗ trợ Admin hủy đơn có lý do (`Processing` / `Shipped`) và tự động hoàn trả số lượng tồn kho (`countInStock`).

### 4.2.5. Giao diện hỗ trợ chat trực tuyến (`AdminChatPage.jsx`)
- Duy trì kết nối Socket.io ổn định qua `admin_room`, hiển thị danh sách phòng chat sắp xếp theo tin nhắn mới nhất, đánh dấu phòng chưa đọc và phản hồi khách hàng theo thời gian thực.

## 4.3. Giao diện khách hàng (Storefront)

### 4.3.1. Bố cục chung (`Topbar.jsx`, `Navbar.jsx`, `Footer.jsx`, `Chatbox.jsx`)
- Thanh điều hướng hiển thị thương hiệu **Điện máy HuaQuei**, liên kết nhanh đến 6 danh mục điện máy, thanh tìm kiếm đa trường (`name`, `brand`, `sku`, `modelCode`), nút giỏ hàng (`CartDrawer`) và bong bóng chat tư vấn trực tuyến (`Chatbox`).

### 4.3.2. Trang chủ (`Home.jsx`)
- Gồm `Hero` giới thiệu Điện máy HuaQuei, `CategoryCollectionSection` (4 danh mục trọng điểm), `NewArrivals` (sản phẩm mới về), **Sản phẩm bán chạy nhất** (`top-sellers`), **Sản phẩm điện máy nổi bật**, `FeaturedCollection` và `FeaturesSection` (giao lắp miễn phí, bảo hành đến 36 tháng, thanh toán linh hoạt).

### 4.3.3. Trang danh sách sản phẩm (`CollectionPage.jsx`, `FilterSidebar.jsx`, `SortOption.jsx`)
- Hỗ trợ lọc theo danh mục, nhiều thương hiệu cùng lúc, thời hạn bảo hành tối thiểu (12/24/36 tháng), màu sắc thiết bị, thanh trượt mức giá tối đa đến 50.000.000 VND, sắp xếp theo giá/độ phổ biến và phân trang.

### 4.3.4. Trang chi tiết sản phẩm (`ProductDetails.jsx`)
- Hiển thị ảnh sản phẩm, thương hiệu, mã Model, SKU, xuất xứ, thời hạn bảo hành, giá gốc/giá khuyến mãi, bộ chọn màu sắc và phiên bản (`variants`), số lượng tồn kho.
- Hiển thị **Bảng Thông Số Kỹ Thuật** rõ ràng và danh sách **Đánh giá từ khách hàng** cùng các sản phẩm tương tự.

### 4.3.5. Giỏ hàng, Checkout và Đơn hàng (`CartDrawer.jsx`, `Checkout.jsx`, `VietQRModal.jsx`, `OrderDetailsPage.jsx`)
- `GET /api/cart` tự động đồng bộ giá mới nhất từ CSDL và điều chỉnh hoặc xóa các sản phẩm vượt tồn kho.
- Trang `Checkout` cho phép nhập thông tin giao hàng, đánh dấu yêu cầu lắp đặt tận nơi (`needInstallation`) và chọn 1 trong 4 phương thức: COD, PayPal, ZaloPay, VietQR (SePay).
- `VietQRModal` hiển thị mã QR chuyển khoản tự động và polling `/api/checkout/sepay/status/:checkoutId` mỗi 3 giây cho đến khi webhook xác nhận thanh toán.
- `OrderDetailsPage` cho phép hủy đơn khi ở trạng thái `Processing` (tự động hoàn tồn kho) và mở `ReviewModal` đánh giá từng sản phẩm khi đơn đã `Delivered`.

## 4.4. Kiểm thử hệ thống

| Mã Test | Nhóm chức năng | Kịch bản kiểm thử | Kết quả mong đợi |
|---|---|---|---|
| TC-01 | Xác thực | Đăng ký với email mới, mật khẩu >= 6 ký tự và đăng nhập | Tạo user thành công, mật khẩu được hash, trả về JWT token hợp lệ |
| TC-02 | Tìm kiếm & Lọc | Lọc danh mục `Điều hòa`, hãng `Daikin`, bảo hành >= 24 tháng, giá <= 15 triệu | Trả về đúng danh sách điều hòa Daikin khớp điều kiện kèm thông tin phân trang |
| TC-03 | Giỏ hàng & Merge | Khách thêm sản phẩm vào giỏ (`guestId`), sau đó đăng nhập | `POST /api/cart/merge` gộp sản phẩm vào giỏ user và đồng bộ tồn kho mới nhất |
| TC-04 | Bảo mật giá Checkout | Giả lập sửa `price` / `totalPrice` trong payload gửi lên `POST /api/checkout` | Server bỏ qua giá client, tính lại đúng giá từ bảng `products` trong DB |
| TC-05 | Thanh toán VietQR | Tạo đơn VietQR, quét mã chuyển khoản đúng nội dung `HUAQUEI...` và số tiền | Webhook SePay xác thực, trừ tồn kho, tạo `Order` và `VietQRModal` chuyển sang `/my-orders` |
| TC-06 | Hủy đơn & Hoàn kho | Khách hàng hoặc Admin hủy đơn ở trạng thái `Processing` kèm lý do | Đơn chuyển `Cancelled`, số lượng `countInStock` của sản phẩm được cộng trả lại |
| TC-07 | Cập nhật Delivered | Admin bấm chuyển trạng thái đơn sang `Delivered` 2 lần liên tiếp | `totalSold` của sản phẩm chỉ tăng đúng 1 lần duy nhất |
| TC-08 | Đánh giá sản phẩm | Khách đánh giá sản phẩm thuộc đơn đã `Delivered`, sau đó thử đánh giá lại | Lần 1 lưu đánh giá và cập nhật `rating`; lần 2 trả lỗi 400 đã đánh giá |
| TC-09 | Chat thời gian thực | Khách nhắn tin trên `Chatbox`, Admin mở `AdminChatPage` và phản hồi | Tin nhắn hiển thị tức thời 2 chiều qua Socket.io, không rớt kết nối khi đổi phòng |

## 4.5. Kết quả đạt được

Hệ thống Website **Điện máy HuaQuei** đã hoàn thiện đầy đủ luồng nghiệp vụ thương mại điện tử ngành điện máy từ phía khách hàng đến quản trị viên, khắc phục các lỗ hổng bảo mật tính giá/phân quyền và đồng bộ chặt chẽ giữa mã nguồn thực tế với tài liệu phân tích thiết kế hệ thống.
