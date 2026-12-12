# TÓM TẮT NỘI DUNG ĐỒ ÁN TỐT NGHIỆP — ĐIỆN MÁY HUAQUEI

## 1. Tên đề tài

**PHÂN TÍCH THIẾT KẾ VÀ XÂY DỰNG WEBSITE BÁN HÀNG ĐIỆN MÁY CHO CỬA HÀNG ĐIỆN MÁY HUAQUEI**

Đề tài tập trung vào việc khảo sát nghiệp vụ, phân tích thiết kế hệ thống và xây dựng website thương mại điện tử cho **Cửa hàng Điện máy HuaQuei**, phục vụ kinh doanh 6 nhóm thiết bị điện máy chủ lực: **Tivi, Tủ lạnh, Máy giặt, Điều hòa, Gia dụng và Âm thanh** từ các thương hiệu uy tín (HuaQuei, Samsung, LG, Sony, Panasonic, Daikin, Electrolux, Toshiba).

## 2. Mục tiêu và phạm vi của đề tài

- **Về phía khách hàng:** Cung cấp trải nghiệm mua sắm thiết bị điện máy trực tuyến đầy đủ: tìm kiếm theo tên/hãng/SKU/model; lọc theo danh mục, thương hiệu, thời hạn bảo hành, màu sắc, mức giá (tối đa 50 triệu VND); xem bảng thông số kỹ thuật chi tiết, chọn phiên bản (`variants`); quản lý giỏ hàng khách vãng lai (`guestId`) và tự động hợp nhất khi đăng nhập; đặt hàng kèm yêu cầu kỹ thuật viên lắp đặt tận nơi (`needInstallation`); thanh toán qua 4 phương thức (COD, VietQR/SePay, ZaloPay, PayPal); theo dõi/hủy đơn hoàn kho; đánh giá sản phẩm sau khi giao và chat tư vấn trực tuyến với cửa hàng.
- **Về phía quản trị viên:** Cung cấp phân hệ quản trị tách biệt gồm Dashboard thống kê doanh thu theo khoảng ngày, quản lý tài khoản, quản lý sản phẩm điện máy (thông số kỹ thuật động, bảo hành, phiên bản, upload ảnh Cloudinary), vận hành đơn hàng (cập nhật trạng thái, hủy đơn hoàn tồn kho) và màn hình trả lời chat khách hàng theo thời gian thực.

## 3. Kiến trúc và công nghệ sử dụng

- **Frontend:** React 19, Vite 7, React Router DOM v7, Redux Toolkit (9 slices), Axios, Tailwind CSS v4, Sonner, Flatpickr, Socket.io Client, `@paypal/react-paypal-js`.
- **Backend:** Node.js, Express 5, MongoDB, Mongoose 8, JWT, bcryptjs, Multer, Streamifier, Cloudinary, CryptoJS (HMAC-SHA256 cho ZaloPay), Socket.io 4.
- **Cơ sở dữ liệu MongoDB (7 collections):** `users`, `products`, `carts`, `checkouts`, `orders`, `chats` và `subscribers`.

## 4. Điểm nổi bật trong thiết kế và cài đặt

1. **Thiết kế dữ liệu đặc thù ngành điện máy:** Tách bỏ thuộc tính thời trang, bổ sung `variants`, `warrantyMonths`, `origin`, `modelCode`, mảng thông số kỹ thuật `specifications` và tùy chọn `needInstallation` trong checkout/đơn hàng.
2. **An toàn giao dịch và tồn kho:** Server tự tính lại giá và tổng tiền từ bảng `products`, kiểm tra tồn kho trước khi chốt đơn, hoàn trả tồn kho khi hủy đơn và chống cộng dồn `totalSold` khi cập nhật trạng thái `Delivered`.
3. **Tích hợp thanh toán VietQR + SePay Webhook & ZaloPay + PayPal + COD:** Cho phép xác nhận chuyển khoản ngân hàng tự động trong vài giây qua polling + webhook.
4. **Tư vấn trực tuyến Socket.io có xác thực JWT:** Kết nối ổn định giữa `Chatbox` khách hàng và `AdminChatPage` của quản trị viên.
