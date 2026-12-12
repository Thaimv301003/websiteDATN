# CHƯƠNG 1. TỔNG QUAN VỀ ĐỀ TÀI

## 1.1. Đặt vấn đề và lý do chọn đề tài

Trong những năm gần đây, thị trường bán lẻ hàng điện máy tại Việt Nam (Tivi, Tủ lạnh, Máy giặt, Điều hòa, Thiết bị gia dụng và Âm thanh) phát triển mạnh mẽ cùng với tốc độ đô thị hóa và nhu cầu nâng cao chất lượng sống của hộ gia đình. Người tiêu dùng ngày càng có xu hướng tìm hiểu thông số kỹ thuật, so sánh mức tiêu thụ điện năng (công nghệ Inverter), kiểm tra chính sách bảo hành và đặt mua trực tuyến trước khi quyết định giao nhận, lắp đặt tại nhà.

Đối với **Cửa hàng Điện máy HuaQuei**, quy mô danh mục thiết bị điện máy ngày càng đa dạng theo nhiều hãng sản xuất (HuaQuei, Samsung, LG, Sony, Panasonic, Daikin, Electrolux, Toshiba) và nhiều phiên bản công suất/dung tích/kích thước khác nhau. Việc bán hàng thủ công qua sổ sách, bảng tính hoặc tin nhắn mạng xã hội gặp nhiều hạn chế: khó kiểm soát tồn kho theo mã SKU/Model, mất nhiều thời gian gửi thông số kỹ thuật và báo giá cho khách, khó theo dõi tiến độ giao lắp đặt cũng như lịch sử bảo hành của từng đơn hàng.

Xuất phát từ nhu cầu thực tế đó, đề tài **"Phân tích thiết kế và xây dựng website bán hàng điện máy cho cửa hàng điện máy HuaQuei"** được thực hiện nhằm xây dựng một hệ thống thương mại điện tử full-stack hiện đại, trực quan, chuẩn hóa quy trình từ tư vấn — đặt mua — thanh toán — giao lắp — bảo hành — đánh giá và quản trị tập trung.

## 1.2. Mục tiêu của đề tài

- **Về mặt nghiệp vụ:** Xây dựng website bán lẻ điện máy đáp ứng đầy đủ quy trình mua sắm trực tuyến cho khách hàng (tìm kiếm theo tên/model/SKU, lọc theo danh mục, thương hiệu, thời hạn bảo hành, màu sắc, khoảng giá; xem bảng thông số kỹ thuật chi tiết; chọn phiên bản; đăng ký yêu cầu kỹ thuật viên lắp đặt tận nơi; thanh toán linh hoạt COD/PayPal/ZaloPay/VietQR-SePay; chat tư vấn trực tuyến với nhân viên; theo dõi/hủy đơn hàng và đánh giá sản phẩm sau khi nhận hàng).
- **Về mặt quản trị:** Cung cấp phân hệ quản trị tách biệt cho cửa hàng Điện máy HuaQuei nhằm quản lý tài khoản người dùng, quản lý kho sản phẩm điện máy (thông số kỹ thuật động, thời hạn bảo hành, phiên bản, ảnh Cloudinary), vận hành đơn hàng (cập nhật trạng thái, hoàn tồn kho khi hủy đơn), thống kê doanh thu theo khoảng thời gian và trực tiếp tư vấn khách hàng qua hệ thống chat thời gian thực.
- **Về mặt kỹ thuật:** Áp dụng kiến trúc Client-Server với Frontend SPA (React 19, Vite, Redux Toolkit, Tailwind CSS) và Backend RESTful API + WebSocket (Node.js, Express 5, MongoDB, Mongoose, JWT, Socket.io), đảm bảo tách bạch dữ liệu, bảo mật xác thực và kiểm tra tồn kho/giá phía máy chủ.

## 1.3. Đối tượng và phạm vi nghiên cứu

- **Đối tượng khảo sát và triển khai:** Cửa hàng Điện máy HuaQuei, kinh doanh 6 nhóm ngành hàng chính: Tivi, Tủ lạnh, Máy giặt, Điều hòa, Gia dụng và Âm thanh.
- **Đối tượng sử dụng hệ thống:**
  1. **Khách vãng lai (Guest):** Xem sản phẩm, lọc/tìm kiếm, xem thông số kỹ thuật, thêm sản phẩm vào giỏ hàng tạm (`guestId`).
  2. **Khách hàng đã đăng nhập (Customer):** Hợp nhất giỏ hàng khi đăng nhập, đặt hàng có tùy chọn lắp đặt tận nơi, thanh toán trực tuyến, theo dõi/hủy đơn `Processing`, đánh giá sản phẩm đã giao (`Delivered`), chat trực tuyến với nhân viên hỗ trợ.
  3. **Quản trị viên (Admin):** Toàn quyền quản trị người dùng, sản phẩm, đơn hàng, doanh thu và phòng chat hỗ trợ khách hàng.

## 1.4. Phương pháp thực hiện

1. **Khảo sát thực tế và thu thập yêu cầu** tại cửa hàng Điện máy HuaQuei để xác định cấu trúc sản phẩm điện máy (model, thông số kỹ thuật, bảo hành, lắp đặt) và các nghiệp vụ bán hàng.
2. **Phân tích và thiết kế hệ thống:** Xây dựng biểu đồ Use Case tổng quát, Use Case quản trị, thiết kế kiến trúc ứng dụng và thiết kế 7 collection cơ sở dữ liệu MongoDB.
3. **Lập trình hệ thống:** Phát triển Backend API & Socket.io server trên Node.js/Express và Frontend SPA trên React/Redux Toolkit.
4. **Kiểm thử và đánh giá:** Xây dựng kịch bản kiểm thử các luồng đăng ký/đăng nhập, lọc sản phẩm, giỏ hàng, thanh toán VietQR/ZaloPay/PayPal/COD, hoàn tồn kho khi hủy đơn, đánh giá và chat thời gian thực.
