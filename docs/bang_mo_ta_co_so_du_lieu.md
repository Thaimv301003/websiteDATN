# BẢNG MÔ TẢ CƠ SỞ DỮ LIỆU

Project Rabbit Store sử dụng MongoDB nên dữ liệu được lưu theo dạng collection/document. Dưới đây là bảng mô tả các collection chính của hệ thống, gồm tên trường, kiểu dữ liệu, ràng buộc và mô tả.

## 1. Bảng người dùng (`users`)

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| `_id` | ObjectId | Khóa chính, tự sinh | Mã định danh duy nhất của người dùng |
| `name` | String | Bắt buộc, trim | Họ tên người dùng |
| `email` | String | Bắt buộc, duy nhất, trim, đúng định dạng email | Email đăng nhập của người dùng |
| `password` | String | Bắt buộc, tối thiểu 6 ký tự, chỉ gồm chữ và số, được hash trước khi lưu | Mật khẩu đã mã hóa của người dùng |
| `role` | String | Enum: `customer`, `admin`; mặc định `customer` | Vai trò của người dùng trong hệ thống |
| `createdAt` | Date | Tự sinh bởi timestamps | Thời điểm tạo tài khoản |
| `updatedAt` | Date | Tự sinh bởi timestamps | Thời điểm cập nhật tài khoản gần nhất |

## 2. Bảng sản phẩm (`products`)

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| `_id` | ObjectId | Khóa chính, tự sinh | Mã định danh duy nhất của sản phẩm |
| `name` | String | Bắt buộc, trim | Tên sản phẩm |
| `description` | String | Bắt buộc | Mô tả chi tiết sản phẩm |
| `price` | Number | Bắt buộc | Giá bán gốc của sản phẩm |
| `discountPrice` | Number | Không bắt buộc | Giá sau giảm nếu có |
| `countInStock` | Number | Bắt buộc, mặc định `0` | Số lượng sản phẩm còn trong kho |
| `sku` | String | Bắt buộc, duy nhất | Mã SKU của sản phẩm |
| `category` | String | Bắt buộc | Danh mục sản phẩm |
| `brand` | String | Không bắt buộc | Thương hiệu sản phẩm |
| `sizes` | Array<String> | Bắt buộc | Danh sách kích thước sản phẩm |
| `colors` | Array<String> | Bắt buộc | Danh sách màu sắc sản phẩm |
| `collections` | String | Bắt buộc | Bộ sưu tập hoặc nhóm sản phẩm |
| `material` | String | Không bắt buộc | Chất liệu sản phẩm |
| `gender` | String | Enum: `Nam`, `Nữ` | Giới tính phù hợp của sản phẩm |
| `images` | Array<Object> | Không bắt buộc | Danh sách hình ảnh sản phẩm |
| `images.url` | String | Bắt buộc nếu có phần tử image | Đường dẫn hình ảnh sản phẩm |
| `images.altText` | String | Không bắt buộc | Văn bản thay thế cho hình ảnh |
| `isFeatured` | Boolean | Mặc định `false` | Đánh dấu sản phẩm nổi bật |
| `isPublished` | Boolean | Mặc định `false` | Trạng thái hiển thị/công khai sản phẩm |
| `rating` | Number | Mặc định `0` | Điểm đánh giá trung bình |
| `numReviews` | Number | Mặc định `0` | Số lượng đánh giá |
| `tags` | Array<String> | Không bắt buộc | Danh sách từ khóa/tags của sản phẩm |
| `user` | ObjectId | Bắt buộc, ref `User` | Người tạo hoặc quản lý sản phẩm |
| `metaTitle` | String | Không bắt buộc | Tiêu đề SEO |
| `metaDescription` | String | Không bắt buộc | Mô tả SEO |
| `metaKeywords` | String | Không bắt buộc | Từ khóa SEO |
| `dimensions.length` | Number | Không bắt buộc | Chiều dài sản phẩm |
| `dimensions.width` | Number | Không bắt buộc | Chiều rộng sản phẩm |
| `dimensions.height` | Number | Không bắt buộc | Chiều cao sản phẩm |
| `weight` | Number | Không bắt buộc | Khối lượng sản phẩm |
| `totalSold` | Number | Mặc định `0` | Tổng số lượng đã bán |
| `createdAt` | Date | Tự sinh bởi timestamps | Thời điểm tạo sản phẩm |
| `updatedAt` | Date | Tự sinh bởi timestamps | Thời điểm cập nhật sản phẩm gần nhất |

## 3. Bảng giỏ hàng (`carts`)

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| `_id` | ObjectId | Khóa chính, tự sinh | Mã định danh duy nhất của giỏ hàng |
| `user` | ObjectId | Không bắt buộc, ref `User` | Người dùng sở hữu giỏ hàng nếu đã đăng nhập |
| `guestId` | String | Không bắt buộc | Mã định danh giỏ hàng cho khách vãng lai |
| `products` | Array<Object> | Không bắt buộc | Danh sách sản phẩm trong giỏ hàng |
| `products.productId` | ObjectId | Bắt buộc, ref `Product` | Mã sản phẩm trong giỏ hàng |
| `products.name` | String | Bắt buộc | Tên sản phẩm tại thời điểm thêm vào giỏ |
| `products.image` | String | Bắt buộc | Ảnh đại diện sản phẩm |
| `products.price` | Number | Bắt buộc | Giá sản phẩm |
| `products.discountPrice` | Number | Không bắt buộc | Giá giảm của sản phẩm nếu có |
| `products.size` | String | Bắt buộc | Kích thước được chọn |
| `products.color` | String | Bắt buộc | Màu sắc được chọn |
| `products.quantity` | Number | Bắt buộc, mặc định `1` | Số lượng sản phẩm trong giỏ |
| `products.countInStock` | Number | Bắt buộc | Số lượng tồn kho tại thời điểm cập nhật giỏ |
| `totalPrice` | Number | Bắt buộc, mặc định `0` | Tổng giá trị giỏ hàng |
| `createdAt` | Date | Tự sinh bởi timestamps | Thời điểm tạo giỏ hàng |
| `updatedAt` | Date | Tự sinh bởi timestamps | Thời điểm cập nhật giỏ hàng gần nhất |

## 4. Bảng checkout/thanh toán (`checkouts`)

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| `_id` | ObjectId | Khóa chính, tự sinh | Mã định danh phiên checkout |
| `user` | ObjectId | Bắt buộc, ref `User` | Người dùng thực hiện checkout |
| `checkoutItems` | Array<Object> | Không bắt buộc | Danh sách sản phẩm trong phiên checkout |
| `checkoutItems.productId` | ObjectId | Bắt buộc, ref `Product` | Mã sản phẩm checkout |
| `checkoutItems.name` | String | Bắt buộc | Tên sản phẩm |
| `checkoutItems.image` | String | Bắt buộc | Ảnh sản phẩm |
| `checkoutItems.price` | Number | Bắt buộc | Giá sản phẩm |
| `checkoutItems.discountPrice` | Number | Mặc định `0` | Giá giảm của sản phẩm |
| `checkoutItems.quantity` | Number | Bắt buộc | Số lượng sản phẩm |
| `checkoutItems.size` | String | Không bắt buộc | Kích thước được chọn |
| `checkoutItems.color` | String | Không bắt buộc | Màu sắc được chọn |
| `shippingAddress.address` | String | Bắt buộc | Địa chỉ giao hàng |
| `shippingAddress.city` | String | Bắt buộc | Thành phố/tỉnh giao hàng |
| `shippingAddress.phone` | String | Bắt buộc | Số điện thoại nhận hàng |
| `paymentMethod` | String | Bắt buộc | Phương thức thanh toán |
| `totalPrice` | Number | Bắt buộc | Tổng tiền checkout |
| `isPaid` | Boolean | Mặc định `false` | Trạng thái đã thanh toán hay chưa |
| `paidAt` | Date | Không bắt buộc | Thời điểm thanh toán |
| `paymentStatus` | String | Bắt buộc, enum: `paid`, `unpaid` | Trạng thái thanh toán |
| `paymentDetails` | Mixed | Không bắt buộc | Thông tin phản hồi từ cổng thanh toán |
| `isFinalized` | Boolean | Mặc định `false` | Trạng thái đã chuyển checkout thành đơn hàng hay chưa |
| `finalizedAt` | Date | Không bắt buộc | Thời điểm hoàn tất checkout |
| `createdAt` | Date | Tự sinh bởi timestamps | Thời điểm tạo checkout |
| `updatedAt` | Date | Tự sinh bởi timestamps | Thời điểm cập nhật checkout gần nhất |

## 5. Bảng đơn hàng (`orders`)

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| `_id` | ObjectId | Khóa chính, tự sinh | Mã định danh đơn hàng |
| `user` | ObjectId | Bắt buộc, ref `User` | Người dùng đặt hàng |
| `orderItems` | Array<Object> | Không bắt buộc | Danh sách sản phẩm trong đơn hàng |
| `orderItems.productId` | ObjectId | Bắt buộc, ref `Product` | Mã sản phẩm trong đơn hàng |
| `orderItems.name` | String | Bắt buộc | Tên sản phẩm tại thời điểm đặt hàng |
| `orderItems.image` | String | Bắt buộc | Ảnh sản phẩm |
| `orderItems.price` | Number | Bắt buộc | Giá sản phẩm |
| `orderItems.discountPrice` | Number | Mặc định `0` | Giá giảm của sản phẩm |
| `orderItems.size` | String | Không bắt buộc | Kích thước được chọn |
| `orderItems.color` | String | Không bắt buộc | Màu sắc được chọn |
| `orderItems.quantity` | Number | Bắt buộc | Số lượng đặt mua |
| `shippingAddress.address` | String | Bắt buộc | Địa chỉ giao hàng |
| `shippingAddress.city` | String | Bắt buộc | Thành phố/tỉnh giao hàng |
| `shippingAddress.phone` | String | Bắt buộc | Số điện thoại nhận hàng |
| `paymentMethod` | String | Bắt buộc | Phương thức thanh toán |
| `totalPrice` | Number | Bắt buộc | Tổng tiền đơn hàng |
| `isPaid` | Boolean | Mặc định `false` | Trạng thái đã thanh toán hay chưa |
| `paidAt` | Date | Không bắt buộc | Thời điểm thanh toán |
| `isDelivered` | Boolean | Mặc định `false` | Trạng thái đã giao hàng hay chưa |
| `deliveredAt` | Date | Không bắt buộc | Thời điểm giao hàng |
| `paymentStatus` | String | Mặc định `pending` | Trạng thái thanh toán của đơn hàng |
| `status` | String | Enum: `Processing`, `Shipped`, `Delivered`, `Cancelled`; mặc định `Processing` | Trạng thái xử lý đơn hàng |
| `cancelReason` | String | Không bắt buộc | Lý do hủy đơn hàng |
| `cancelledAt` | Date | Không bắt buộc | Thời điểm hủy đơn hàng |
| `createdAt` | Date | Tự sinh bởi timestamps | Thời điểm tạo đơn hàng |
| `updatedAt` | Date | Tự sinh bởi timestamps | Thời điểm cập nhật đơn hàng gần nhất |

## 6. Bảng đăng ký nhận tin (`subscribers`)

| Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| --- | --- | --- | --- |
| `_id` | ObjectId | Khóa chính, tự sinh | Mã định danh người đăng ký nhận tin |
| `email` | String | Bắt buộc, duy nhất, trim, lowercase | Email đăng ký nhận tin |
| `subscribedAt` | Date | Mặc định `Date.now` | Thời điểm đăng ký nhận tin |
