# CHƯƠNG 2. CƠ SỞ LÝ THUYẾT VÀ CÁC VẤN ĐỀ CẦN NGHIÊN CỨU

## 2.1. Tổng quan về thương mại điện tử ngành điện máy

Thương mại điện tử (E-Commerce) cho phép doanh nghiệp bán lẻ đưa toàn bộ danh mục thiết bị, thông số kỹ thuật, chương trình khuyến mãi và quy trình đặt hàng lên môi trường Internet. Khác với hàng tiêu dùng nhanh hay thời trang, **sản phẩm điện máy** có các đặc thù riêng:
- **Giá trị đơn hàng cao:** Thường dao động từ vài triệu đến vài chục triệu đồng, đòi hỏi quy trình thanh toán an toàn, minh bạch và đa dạng phương thức (COD, chuyển khoản QR tự động, ví điện tử, thẻ quốc tế).
- **Thông số kỹ thuật phức tạp và khác biệt theo từng nhóm hàng:** Tivi cần độ phân giải, tần số quét, hệ điều hành; Tủ lạnh cần dung tích, công nghệ Inverter, khử mùi; Điều hòa cần công suất BTU, loại gas R32, phạm vi phòng. Do đó cần cấu trúc dữ liệu linh hoạt thay vì các cột cứng nhắc.
- **Nhu cầu tư vấn và dịch vụ đi kèm:** Khách hàng thường cần hỏi kỹ thuật viên về công suất phù hợp diện tích phòng, kích thước lắp đặt thực tế (tính năng Chat trực tuyến), chính sách bảo hành chính hãng (`warrantyMonths`) và yêu cầu lắp đặt tận nơi (`needInstallation`).

## 2.2. Kiến trúc hệ thống Client-Server và RESTful API

Website Điện máy HuaQuei được xây dựng theo kiến trúc **Client-Server tách biệt**:
- **Frontend (Client):** Single Page Application (SPA) viết bằng React 19, xử lý giao diện người dùng, điều hướng phía client bằng React Router DOM v7, quản lý trạng thái toàn cục bằng Redux Toolkit và giao tiếp API qua Axios.
- **Backend (Server):** Máy chủ Node.js kết hợp framework Express 5 cung cấp RESTful API theo chuẩn JSON (`GET`, `POST`, `PUT`, `DELETE`) và kênh giao tiếp hai chiều thời gian thực qua Socket.io.

## 2.3. Công nghệ sử dụng trong hệ thống

### 2.3.1. Công nghệ Frontend
- **React 19 & Vite 7:** Xây dựng giao diện theo hướng component tái sử dụng (`Navbar`, `Hero`, `CategoryCollectionSection`, `ProductGrid`, `ProductDetails`, `FilterSidebar`, `CartDrawer`, `Checkout`, `VietQRModal`, `Chatbox`, `AdminLayout`). Vite tối ưu tốc độ phát triển và đóng gói bundle.
- **Redux Toolkit & React Redux:** Tổ chức trạng thái toàn cục thành 9 slice độc lập: `auth`, `products`, `cart`, `checkout`, `orders`, `admin`, `adminProducts`, `adminOrders` và `chat`.
- **Tailwind CSS v4, Sonner & Flatpickr:** Xây dựng giao diện đáp ứng đa thiết bị (responsive), hiển thị thông báo toast và bộ chọn khoảng ngày thống kê doanh thu trong trang quản trị.

### 2.3.2. Công nghệ Backend và Cơ sở dữ liệu
- **Node.js & Express 5:** Định tuyến API rõ ràng theo từng phân hệ (`/api/users`, `/api/products`, `/api/cart`, `/api/checkout`, `/api/orders`, `/api/chat`, `/api/upload`, `/api/admin/*`).
- **MongoDB & Mongoose 8:** Lưu trữ dữ liệu dạng document (NoSQL). Mô hình NoSQL đặc biệt phù hợp với ngành hàng điện máy vì mỗi sản phẩm có mảng thông số kỹ thuật (`specifications: [{ label, value }]`), mảng phiên bản (`variants`) và danh sách đánh giá (`reviews`) có cấu trúc đa dạng mà không cần join nhiều bảng phức tạp.
- **JWT & bcryptjs:** Mã hóa mật khẩu một chiều bằng `bcryptjs` trong hook `pre("save")` và xác thực phiên truy cập stateless bằng JSON Web Token (Bearer Token).
- **Multer, Streamifier & Cloudinary:** Tiếp nhận tệp ảnh tải lên bộ nhớ tạm qua Multer và truyền luồng trực tiếp lên Cloudinary để lưu trữ CDN an toàn (chỉ cho phép tài khoản `admin` và tệp `image/*` <= 5MB).
- **Socket.io 4:** Thiết lập phòng chat thời gian thực (`room_<userId>` và `admin_room`) có xác thực JWT ngay tại bước bắt tay kết nối (`io.use`), đảm bảo khách hàng và nhân viên Điện máy HuaQuei trao đổi trực tiếp không cần tải lại trang.

### 2.3.3. Công nghệ thanh toán trực tuyến
Hệ thống tích hợp đồng thời 4 phương thức thanh toán:
1. **COD (Thanh toán khi nhận hàng):** Tạo phiên checkout và chốt đơn trực tiếp sau khi kiểm tra tồn kho phía máy chủ.
2. **PayPal:** Tích hợp SDK `@paypal/react-paypal-js` ở frontend, quy đổi VND sang USD và ghi nhận mã giao dịch khi capture thành công.
3. **ZaloPay Sandbox:** Tạo đơn thanh toán từ backend ký chữ ký số `HMAC-SHA256` bằng `crypto-js` (`key1`), xác thực chữ ký callback (`key2`) và tự động sinh `Order`.
4. **VietQR + SePay Webhook:** Tạo mã QR chuyển khoản động theo chuẩn VietQR (`img.vietqr.io`) với nội dung định danh `HUAQUEI<12 ký tự cuối CheckoutId>`. Khi ngân hàng báo biến động số dư qua webhook SePay (`/api/checkout/sepay/webhook`), backend đối chiếu API Key, mã nội dung và số tiền để tự động chốt đơn, trừ tồn kho và cập nhật trạng thái thanh toán trên giao diện qua cơ chế polling.
