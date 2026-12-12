# BẢNG MÔ TẢ CƠ SỞ DỮ LIỆU — ĐIỆN MÁY HUAQUEI

Hệ thống sử dụng MongoDB gồm 7 collection chính: `users`, `products`, `carts`, `checkouts`, `orders`, `chats` và `subscribers`.

## 1. Bảng người dùng (`users`)

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `_id` | ObjectId | Khóa chính, tự sinh | Mã định danh duy nhất của người dùng |
| `name` | String | Bắt buộc, trim | Họ và tên hiển thị của người dùng |
| `email` | String | Bắt buộc, duy nhất, định dạng email | Email đăng nhập và nhận thông báo đơn hàng |
| `password` | String | Bắt buộc, tối thiểu 6 ký tự, không khoảng trắng | Mật khẩu đã mã hóa bằng bcryptjs |
| `role` | String | Enum: customer, admin; mặc định customer | Vai trò phân quyền trong hệ thống |
| `createdAt` | Date | Tự động (timestamps) | Thời điểm tạo tài khoản |
| `updatedAt` | Date | Tự động (timestamps) | Thời điểm cập nhật gần nhất |

## 2. Bảng sản phẩm điện máy (`products`)

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `_id` | ObjectId | Khóa chính, tự sinh | Mã định danh sản phẩm điện máy |
| `name` | String | Bắt buộc, trim | Tên thiết bị điện máy (kèm công suất/kích thước) |
| `description` | String | Bắt buộc | Mô tả tính năng nổi bật của sản phẩm |
| `price` | Number | Bắt buộc | Giá niêm yết (VND) |
| `discountPrice` | Number | Tùy chọn | Giá khuyến mãi (VND) |
| `countInStock` | Number | Bắt buộc, mặc định 0 | Số lượng tồn kho hiện có |
| `sku` | String | Bắt buộc, duy nhất, trim | Mã quản lý kho SKU |
| `modelCode` | String | Tùy chọn, trim | Mã model của nhà sản xuất |
| `category` | String | Bắt buộc | Danh mục (Tivi, Tủ lạnh, Máy giặt, Điều hòa, Gia dụng, Âm thanh) |
| `brand` | String | Bắt buộc | Thương hiệu (HuaQuei, Samsung, LG, Sony, Panasonic, Daikin, Electrolux, Toshiba) |
| `variants` | Array[String] | Bắt buộc, mặc định ["Tiêu chuẩn"] | Danh sách phiên bản (VD: 55 inch, 540 Lít, 1.5 HP) |
| `colors` | Array[String] | Bắt buộc, mặc định ["Đen"] | Danh sách màu sắc thiết bị |
| `collections` | String | Bắt buộc | Nhóm không gian (Phòng Khách, Nhà Bếp, Giặt Sấy, Làm Mát, Gia Dụng Thông Minh, Giải Trí) |
| `warrantyMonths` | Number | Bắt buộc, mặc định 24 | Thời hạn bảo hành chính hãng (tháng) |
| `origin` | String | Mặc định "Việt Nam" | Xuất xứ sản xuất |
| `specifications` | Array[Object] | Gồm label (String), value (String) | Bảng thông số kỹ thuật động của thiết bị |
| `images` | Array[Object] | url (bắt buộc), altText | Danh sách hình ảnh sản phẩm |
| `reviews` | Array[Object] | user, name, rating (1-5), comment, orderId | Đánh giá gắn với đơn hàng đã giao thành công |
| `rating` | Number | Mặc định 0 | Điểm đánh giá trung bình |
| `numReviews` | Number | Mặc định 0 | Tổng số lượt đánh giá |
| `totalSold` | Number | Mặc định 0 | Tổng số lượng đã bán (tăng khi đơn đạt Delivered) |
| `user` | ObjectId | Ref: users, bắt buộc | Admin tạo sản phẩm |

## 3. Bảng giỏ hàng (`carts`)

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `_id` | ObjectId | Khóa chính, tự sinh | Mã định danh giỏ hàng |
| `user` | ObjectId | Ref: users | Chủ sở hữu giỏ hàng (nếu đã đăng nhập) |
| `guestId` | String | Tùy chọn | Mã định danh khách vãng lai |
| `products` | Array[Object] | productId, name, image, price, discountPrice, variant, color, warrantyMonths, quantity, countInStock | Danh sách thiết bị điện máy trong giỏ |
| `totalPrice` | Number | Bắt buộc, mặc định 0 | Tổng tiền tạm tính được tính lại phía server |
| `createdAt` | Date | Tự động (timestamps) | Thời điểm tạo giỏ hàng |
| `updatedAt` | Date | Tự động (timestamps) | Thời điểm cập nhật gần nhất |

## 4. Bảng phiên thanh toán (`checkouts`)

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `_id` | ObjectId | Khóa chính, tự sinh | Mã phiên thanh toán |
| `user` | ObjectId | Ref: users, bắt buộc | Khách hàng thực hiện thanh toán |
| `checkoutItems` | Array[Object] | productId, name, image, price, discountPrice, variant, color, warrantyMonths, quantity | Danh sách sản phẩm xác thực giá từ DB |
| `shippingAddress` | Object | address, city, phone (bắt buộc) | Địa chỉ và SĐT nhận hàng |
| `needInstallation` | Boolean | Mặc định false | Có yêu cầu kỹ thuật viên lắp đặt tận nơi |
| `paymentMethod` | String | Bắt buộc | Phương thức thanh toán (COD, PayPal, ZaloPay, VietQR) |
| `totalPrice` | Number | Bắt buộc | Tổng tiền chốt phía server |
| `isPaid` | Boolean | Mặc định false | Trạng thái đã thanh toán |
| `paidAt` | Date | Tùy chọn | Thời điểm xác nhận thanh toán |
| `paymentStatus` | String | Enum: paid, unpaid; bắt buộc | Trạng thái thanh toán phiên checkout |
| `paymentDetails` | Mixed | Tùy chọn | Mã giao dịch PayPal / ZaloPay / VietQR-SePay (`transferContent`) |
| `isFinalized` | Boolean | Mặc định false | Đã chuyển thành đơn hàng chính thức chưa |
| `finalizedAt` | Date | Tùy chọn | Thời điểm hoàn tất checkout |

## 5. Bảng đơn hàng (`orders`)

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `_id` | ObjectId | Khóa chính, tự sinh | Mã đơn hàng chính thức |
| `user` | ObjectId | Ref: users, bắt buộc | Khách hàng đặt mua |
| `orderItems` | Array[Object] | productId, name, image, price, discountPrice, variant, color, warrantyMonths, quantity | Chi tiết thiết bị đã đặt và thời hạn bảo hành |
| `shippingAddress` | Object | address, city, phone (bắt buộc) | Địa chỉ giao lắp |
| `needInstallation` | Boolean | Mặc định false | Yêu cầu lắp đặt tận nơi |
| `paymentMethod` | String | Bắt buộc | Phương thức thanh toán đã chọn |
| `totalPrice` | Number | Bắt buộc | Tổng giá trị đơn hàng (VND) |
| `isPaid` | Boolean | Mặc định false | Đã thanh toán hay chưa |
| `paidAt` | Date | Tùy chọn | Thời điểm thanh toán |
| `isDelivered` | Boolean | Mặc định false | Đã giao hàng hay chưa |
| `deliveredAt` | Date | Tùy chọn | Thời điểm giao hàng thành công |
| `paymentStatus` | String | Mặc định "pending" | Trạng thái thanh toán |
| `paymentDetails` | Mixed | Tùy chọn | Thông tin đối soát từ cổng thanh toán |
| `status` | String | Enum: Processing, Shipped, Delivered, Cancelled; mặc định Processing | Trạng thái xử lý đơn hàng |
| `cancelReason` | String | Tùy chọn | Lý do hủy đơn hàng |
| `cancelledAt` | Date | Tùy chọn | Thời điểm hủy đơn |

## 6. Bảng chat tư vấn trực tuyến (`chats`)

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `_id` | ObjectId | Khóa chính, tự sinh | Mã phòng chat |
| `user` | ObjectId | Ref: users, bắt buộc, duy nhất | Khách hàng của phòng chat (1-1 với Admin) |
| `userName` | String | Bắt buộc | Tên khách hàng hiển thị ở trang Admin |
| `messages` | Array[Object] | sender, senderName, senderRole (customer/admin), text, timestamps | Lịch sử tin nhắn giữa khách hàng và nhân viên HuaQuei |
| `unreadByAdmin` | Boolean | Mặc định false | Cờ báo Admin chưa đọc tin nhắn mới |
| `unreadByUser` | Boolean | Mặc định false | Cờ báo khách hàng chưa đọc phản hồi mới |
| `lastMessageAt` | Date | Mặc định Date.now | Thời điểm tin nhắn cuối cùng để sắp xếp phòng chat |

## 7. Bảng đăng ký nhận tin (`subscribers`)

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `_id` | ObjectId | Khóa chính, tự sinh | Mã bản ghi đăng ký |
| `email` | String | Bắt buộc, duy nhất, trim, lowercase | Email nhận bản tin khuyến mãi Điện máy HuaQuei |
| `subscribedAt` | Date | Mặc định Date.now | Thời điểm đăng ký |
