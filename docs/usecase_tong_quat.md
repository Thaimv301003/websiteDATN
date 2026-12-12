# BIỂU ĐỒ USE CASE TỔNG QUÁT — WEBSITE ĐIỆN MÁY HUAQUEI

## Mô tả Actor
- **Khách vãng lai (Guest):** Người dùng chưa đăng nhập, có thể duyệt, lọc, tìm kiếm thiết bị điện máy và thao tác giỏ hàng tạm (`guestId`).
- **Khách hàng (Customer):** Người dùng đã đăng nhập, kế thừa toàn bộ quyền của Khách vãng lai và có thêm quyền hợp nhất giỏ hàng, thanh toán, quản lý đơn hàng cá nhân, đánh giá sản phẩm đã mua và chat trực tuyến với Admin.
- **Quản trị viên (Admin):** Người vận hành cửa hàng Điện máy HuaQuei, quản lý tài khoản, sản phẩm điện máy, đơn hàng, thống kê doanh thu và tư vấn khách hàng trực tuyến.

## Sơ đồ Use Case Tổng Quát (Mermaid)

```mermaid
flowchart LR
    Guest["Khách vãng lai"]
    Customer["Khách hàng"]
    Admin["Quản trị viên (Admin)"]

    Customer --> Guest

    subgraph "Hệ thống Website Điện máy HuaQuei"
        UC1["Xem / Tìm kiếm / Lọc sản phẩm điện máy"]
        UC2["Xem chi tiết & Thông số kỹ thuật"]
        UC3["Quản lý giỏ hàng"]
        UC4["Đăng ký / Đăng nhập / Quản lý hồ sơ"]
        UC5["Đăng ký nhận bản tin khuyến mãi"]
        UC6["Đặt hàng & Tùy chọn lắp đặt tận nơi"]
        UC7["Thanh toán (COD, VietQR/SePay, ZaloPay, PayPal)"]
        UC8["Theo dõi & Hủy đơn hàng (Processing)"]
        UC9["Đánh giá sản phẩm (khi đơn Delivered)"]
        UC10["Chat tư vấn trực tuyến với cửa hàng"]
        UC11["Quản trị người dùng, sản phẩm, đơn hàng & chat"]
    end

    Guest --- UC1
    Guest --- UC2
    Guest --- UC3
    Guest --- UC4
    Guest --- UC5

    Customer --- UC6
    Customer --- UC7
    Customer --- UC8
    Customer --- UC9
    Customer --- UC10

    Admin --- UC11
    Admin --- UC10
```

## Danh sách Use Case chính

| Mã UC | Tên Use Case | Actor chính | Mô tả nghiệp vụ |
|---|---|---|---|
| UC-01 | Tìm kiếm & lọc điện máy | Khách vãng lai, Khách hàng | Tìm theo tên, hãng, SKU, modelCode; lọc theo danh mục (Tivi, Tủ lạnh, Máy giặt, Điều hòa, Gia dụng, Âm thanh), thương hiệu, bảo hành tối thiểu, màu sắc và mức giá |
| UC-02 | Xem chi tiết & thông số | Khách vãng lai, Khách hàng | Xem ảnh, giá bán/giá giảm, phiên bản (`variants`), màu sắc, thời hạn bảo hành, xuất xứ và bảng thông số kỹ thuật |
| UC-03 | Quản lý giỏ hàng & Merge | Khách vãng lai, Khách hàng | Thêm/sửa số lượng/xóa sản phẩm theo `variant` + `color`; tự kiểm tra tồn kho và hợp nhất giỏ khách khi đăng nhập |
| UC-04 | Đăng ký, đăng nhập & hồ sơ | Khách vãng lai, Khách hàng | Xác thực bằng JWT, đổi mật khẩu (xác minh mật khẩu cũ) và cập nhật tên |
| UC-05 | Đặt hàng & Thanh toán | Khách hàng | Nhập địa chỉ, chọn dịch vụ lắp đặt tận nơi (`needInstallation`), tạo phiên Checkout phía server và thanh toán qua COD / VietQR-SePay / ZaloPay / PayPal |
| UC-06 | Theo dõi & Hủy đơn hàng | Khách hàng | Xem danh sách đơn, chi tiết từng đơn và hủy đơn kèm lý do khi ở trạng thái `Processing` (tự động hoàn tồn kho) |
| UC-07 | Đánh giá sản phẩm | Khách hàng | Gửi số sao (1-5) và nhận xét cho sản phẩm thuộc đơn hàng đã giao (`Delivered`) |
| UC-08 | Chat tư vấn trực tuyến | Khách hàng, Admin | Nhắn tin real-time qua Socket.io trong phòng chat riêng, lưu lịch sử và trạng thái chưa đọc |
