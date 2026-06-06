# CHƯƠNG 4. XÂY DỰNG WEBSITE VÀ KIỂM THỬ

## 4.1. Giao diện đăng nhập, đăng ký

Giao diện đăng nhập và đăng ký là nhóm chức năng đầu tiên giúp người dùng tạo tài khoản và truy cập vào hệ thống. Đối với website bán hàng thời trang Rabbit Store, tài khoản người dùng là cơ sở để hệ thống lưu thông tin cá nhân, giỏ hàng, checkout, lịch sử đơn hàng và phân quyền truy cập.

### 4.1.1. Giao diện đăng ký

Ở giao diện đăng ký, người dùng nhập các thông tin cơ bản gồm họ tên, email và mật khẩu. Hệ thống kiểm tra dữ liệu đầu vào trước khi tạo tài khoản. Họ tên chỉ được chứa chữ cái và khoảng trắng, email phải đúng định dạng và không được trùng với tài khoản đã tồn tại, mật khẩu phải có tối thiểu 6 ký tự và chỉ chứa chữ cái hoặc số. Sau khi đăng ký thành công, backend tạo tài khoản mới trong collection `users`, mật khẩu được mã hóa bằng `bcryptjs` trước khi lưu vào cơ sở dữ liệu.

Các thành phần chính của giao diện đăng ký gồm ô nhập họ tên, ô nhập email, ô nhập mật khẩu, nút đăng ký và liên kết chuyển sang trang đăng nhập. Khi người dùng nhập dữ liệu, frontend kiểm tra một số điều kiện cơ bản trước khi gửi request đến backend. Nếu dữ liệu không hợp lệ, hệ thống hiển thị thông báo lỗi để người dùng điều chỉnh.

Luồng xử lý đăng ký được thực hiện như sau:

- Người dùng nhập họ tên, email và mật khẩu.
- Frontend kiểm tra định dạng dữ liệu cơ bản.
- Frontend gửi request đến API `POST /api/users/register`.
- Backend kiểm tra email đã tồn tại hay chưa.
- Backend tạo tài khoản mới, hash mật khẩu và lưu vào MongoDB.
- Backend trả về thông tin người dùng và JWT token.
- Frontend lưu thông tin đăng nhập vào Redux store.

### 4.1.2. Giao diện đăng nhập

Ở giao diện đăng nhập, người dùng nhập email và mật khẩu đã đăng ký. Backend kiểm tra email, so sánh mật khẩu người dùng nhập với mật khẩu đã được hash trong cơ sở dữ liệu. Nếu thông tin hợp lệ, hệ thống trả về thông tin người dùng và JWT token. Token này được frontend sử dụng trong các request cần xác thực như xem thông tin cá nhân, checkout, xem đơn hàng hoặc truy cập trang quản trị.

Các thành phần chính của giao diện đăng nhập gồm ô nhập email, ô nhập mật khẩu, nút đăng nhập, thông báo hướng dẫn và liên kết chuyển sang trang đăng ký. Nếu người dùng nhập sai email hoặc mật khẩu, hệ thống trả về thông báo lỗi và không cấp quyền truy cập.

Giao diện đăng nhập và đăng ký được xây dựng bằng React, kết hợp với Redux Toolkit để quản lý trạng thái xác thực. Khi người dùng đăng nhập thành công, thông tin tài khoản được lưu vào state `auth`. Nếu người dùng có vai trò `admin`, hệ thống cho phép truy cập khu vực quản trị. Nếu người dùng là `customer`, hệ thống cho phép sử dụng các chức năng mua hàng thông thường.

### 4.1.3. Giao diện thông tin cá nhân

Sau khi đăng nhập, người dùng có thể truy cập trang thông tin cá nhân. Trang này hiển thị tên, email và cho phép cập nhật một số thông tin tài khoản. Khi người dùng muốn đổi mật khẩu, hệ thống có bước kiểm tra mật khẩu cũ thông qua API `POST /api/users/verify-password`. Nếu mật khẩu cũ đúng, người dùng có thể cập nhật thông tin mới.

Chức năng này giúp người dùng chủ động quản lý tài khoản, đồng thời vẫn đảm bảo tính bảo mật nhờ cơ chế xác thực JWT và kiểm tra mật khẩu trước khi cập nhật.

## 4.2. Giao diện admin

Giao diện admin là khu vực dành cho quản trị viên vận hành hệ thống. Khu vực này được bảo vệ bằng `ProtectedRoute` ở frontend và middleware `protect`, `admin` ở backend. Chỉ người dùng đã đăng nhập và có role `admin` mới có quyền truy cập các trang quản trị.

Giao diện admin của Rabbit Store gồm các màn hình chính: trang tổng quan, quản lý người dùng, quản lý sản phẩm, tạo sản phẩm, chỉnh sửa sản phẩm, quản lý đơn hàng và xem chi tiết đơn hàng. Các chức năng này giúp quản trị viên kiểm soát dữ liệu quan trọng của hệ thống.

### 4.2.1. Trang tổng quan admin

Trang tổng quan admin là màn hình đầu tiên khi quản trị viên truy cập khu vực quản trị. Màn hình này đóng vai trò điều hướng và cung cấp cái nhìn chung về hoạt động của hệ thống. Từ trang tổng quan, admin có thể chuyển sang các chức năng quản lý người dùng, sản phẩm và đơn hàng thông qua sidebar hoặc các liên kết trong layout quản trị.

Giao diện admin sử dụng bố cục riêng, tách biệt với giao diện mua hàng của khách hàng. Điều này giúp quản trị viên tập trung vào tác vụ vận hành, giảm nhầm lẫn giữa chức năng quản trị và chức năng mua hàng.

### 4.2.2. Giao diện quản lý người dùng

Ở chức năng quản lý người dùng, admin có thể xem danh sách tài khoản, tạo người dùng mới, cập nhật thông tin người dùng và xóa người dùng. Khi tạo hoặc cập nhật tài khoản, hệ thống kiểm tra dữ liệu như tên, email, mật khẩu và vai trò. Vai trò người dùng được giới hạn trong hai giá trị chính là `customer` và `admin`.

Giao diện quản lý người dùng thường gồm bảng danh sách người dùng và form nhập liệu. Bảng danh sách hiển thị các thông tin như tên, email, vai trò và các nút thao tác sửa hoặc xóa. Khi admin thêm hoặc sửa người dùng, frontend gửi dữ liệu đến các API quản trị như `GET /api/admin/users`, `POST /api/admin/users`, `PUT /api/admin/users/:id` và `DELETE /api/admin/users/:id`.

Chức năng này giúp admin kiểm soát tài khoản trong hệ thống, tạo tài khoản quản trị khi cần và xử lý các tài khoản không còn sử dụng.

### 4.2.3. Giao diện quản lý sản phẩm

Ở chức năng quản lý sản phẩm, admin có thể xem toàn bộ sản phẩm, thêm sản phẩm mới, chỉnh sửa thông tin sản phẩm và xóa sản phẩm không còn kinh doanh. Thông tin sản phẩm gồm tên, mô tả, giá, giá giảm, tồn kho, SKU, danh mục, thương hiệu, kích thước, màu sắc, chất liệu, giới tính và hình ảnh. Chức năng upload hình ảnh sử dụng Multer để nhận file, Streamifier để chuyển dữ liệu ảnh thành stream và Cloudinary để lưu trữ ảnh trên cloud.

Giao diện danh sách sản phẩm hiển thị các sản phẩm hiện có trong hệ thống, giúp admin theo dõi thông tin cơ bản như tên sản phẩm, giá, tồn kho và hình ảnh. Các nút thao tác cho phép admin chuyển sang trang chỉnh sửa hoặc xóa sản phẩm. Khi thêm sản phẩm mới, admin nhập đầy đủ thông tin bắt buộc như tên, mô tả, giá, số lượng tồn kho và SKU. SKU được kiểm tra trùng để tránh nhầm lẫn trong quản lý sản phẩm.

Giao diện tạo và chỉnh sửa sản phẩm là một phần quan trọng vì sản phẩm thời trang có nhiều thuộc tính như size, màu sắc, chất liệu, giới tính và bộ sưu tập. Những thông tin này được frontend gửi đến backend thông qua API `/api/admin/products`. Sau khi lưu thành công, sản phẩm có thể được hiển thị ở trang danh sách sản phẩm dành cho khách hàng.

### 4.2.4. Giao diện quản lý đơn hàng

Ở chức năng quản lý đơn hàng, admin có thể xem danh sách đơn hàng, xem chi tiết từng đơn, cập nhật trạng thái xử lý, hủy đơn hàng hoặc xóa đơn hàng. Khi đơn hàng được cập nhật sang trạng thái `Delivered`, hệ thống ghi nhận đơn đã giao, cập nhật trạng thái thanh toán và tăng số lượng đã bán của sản phẩm. Điều này giúp hệ thống theo dõi được sản phẩm bán chạy và tình trạng xử lý đơn hàng.

Giao diện danh sách đơn hàng giúp admin theo dõi tất cả đơn hàng trong hệ thống. Mỗi đơn hàng có các thông tin như mã đơn, người đặt, ngày tạo, tổng tiền, trạng thái thanh toán và trạng thái xử lý. Khi chọn một đơn hàng, admin có thể xem chi tiết danh sách sản phẩm, địa chỉ giao hàng, số điện thoại, phương thức thanh toán và trạng thái hiện tại.

Admin có thể cập nhật trạng thái đơn hàng theo các giá trị như `Processing`, `Shipped`, `Delivered` hoặc `Cancelled`. Việc cập nhật trạng thái giúp khách hàng theo dõi tiến trình xử lý đơn. Nếu đơn hàng bị hủy, hệ thống lưu lại lý do hủy và thời điểm hủy để phục vụ việc đối soát sau này.

## 4.3. Giao diện người dùng

Giao diện người dùng là phần trực tiếp phục vụ khách hàng khi truy cập website. Giao diện này được xây dựng theo hướng đơn giản, rõ ràng và phù hợp với website bán hàng thời trang. Người dùng có thể xem sản phẩm, tìm kiếm, lọc sản phẩm, xem chi tiết, thêm vào giỏ hàng, checkout và theo dõi đơn hàng.

### 4.3.1. Bố cục chung của giao diện người dùng

Giao diện người dùng sử dụng layout chung gồm header, navbar, khu vực nội dung chính, cart drawer và footer. Header và navbar giúp người dùng điều hướng đến các trang chính như trang chủ, bộ sưu tập, giỏ hàng, đăng nhập hoặc thông tin cá nhân. Footer chứa thông tin liên hệ, liên kết hỗ trợ, mạng xã hội và form đăng ký nhận tin.

Cart drawer là thành phần hiển thị giỏ hàng nhanh, giúp người dùng xem các sản phẩm đã chọn mà không cần rời khỏi trang hiện tại. Cách thiết kế này giúp trải nghiệm mua sắm liền mạch hơn, đặc biệt khi người dùng đang xem danh sách sản phẩm hoặc chi tiết sản phẩm.

### 4.3.2. Trang chủ

Trang chủ hiển thị các thành phần chính như banner, sản phẩm mới, bộ sưu tập, sản phẩm nổi bật và các khu vực giới thiệu chính của cửa hàng. Từ trang chủ, người dùng có thể điều hướng đến danh sách sản phẩm hoặc trang chi tiết sản phẩm.

Các thành phần trên trang chủ gồm:

- Hero banner: tạo điểm nhấn đầu tiên cho website và giới thiệu phong cách thương hiệu.
- New Arrivals: hiển thị các sản phẩm mới nhất dựa trên thời điểm tạo sản phẩm.
- Gender Collection Section: chia nhóm sản phẩm theo giới tính hoặc bộ sưu tập để người dùng truy cập nhanh.
- Featured Collection: giới thiệu các sản phẩm hoặc bộ sưu tập nổi bật.
- Features Section: trình bày các điểm nổi bật của cửa hàng như chất lượng, giao hàng hoặc hỗ trợ khách hàng.

Trang chủ đóng vai trò thu hút người dùng, giới thiệu sản phẩm và dẫn người dùng đến các luồng mua hàng chính.

### 4.3.3. Trang danh sách sản phẩm

Trang danh sách sản phẩm cho phép người dùng xem nhiều sản phẩm cùng lúc và sử dụng các bộ lọc như collection, category, material, brand, size, color, gender, khoảng giá và sắp xếp theo giá hoặc độ phổ biến. Backend API `/api/products` hỗ trợ phân trang, lọc, tìm kiếm và sắp xếp, giúp frontend hiển thị dữ liệu linh hoạt hơn.

Giao diện danh sách sản phẩm gồm khu vực bộ lọc, tùy chọn sắp xếp, lưới sản phẩm và phân trang. Mỗi sản phẩm trong lưới thường hiển thị hình ảnh, tên sản phẩm, giá và giá giảm nếu có. Khi người dùng chọn một bộ lọc, frontend cập nhật query parameter và gọi lại API để lấy danh sách sản phẩm phù hợp.

Các điều kiện lọc chính gồm:

- Collection hoặc danh mục sản phẩm.
- Giới tính: Nam hoặc Nữ.
- Size và màu sắc.
- Chất liệu và thương hiệu.
- Khoảng giá thấp nhất và cao nhất.
- Từ khóa tìm kiếm theo tên sản phẩm.
- Sắp xếp theo giá tăng dần, giá giảm dần hoặc độ phổ biến.

Chức năng phân trang giúp giới hạn số lượng sản phẩm hiển thị trong một lần tải, từ đó cải thiện khả năng xem dữ liệu và hiệu năng giao diện.

### 4.3.4. Trang chi tiết sản phẩm

Trang chi tiết sản phẩm hiển thị thông tin cụ thể của một sản phẩm, bao gồm hình ảnh, tên sản phẩm, mô tả, giá, giá giảm, size, màu sắc và tình trạng tồn kho. Người dùng cần chọn size, màu sắc và số lượng trước khi thêm sản phẩm vào giỏ hàng. Hệ thống kiểm tra sản phẩm có tồn tại, size và màu sắc hợp lệ, đồng thời số lượng không được vượt quá tồn kho.

Trang chi tiết sản phẩm còn hỗ trợ hiển thị các sản phẩm tương tự dựa trên giới tính và danh mục. Điều này giúp người dùng có thêm lựa chọn nếu sản phẩm hiện tại chưa phù hợp. Khi người dùng bấm thêm vào giỏ hàng, frontend gửi thông tin sản phẩm gồm `productId`, `quantity`, `size`, `color`, `guestId` hoặc `userId` đến API `/api/cart`.

Việc bắt buộc chọn size và màu sắc trước khi thêm vào giỏ hàng giúp hạn chế lỗi đặt hàng sai biến thể sản phẩm. Đây là yêu cầu quan trọng đối với website bán hàng thời trang.

### 4.3.5. Giao diện giỏ hàng

Giỏ hàng cho phép người dùng xem danh sách sản phẩm đã chọn, cập nhật số lượng hoặc xóa sản phẩm. Project hỗ trợ cả giỏ hàng cho khách vãng lai thông qua `guestId` và giỏ hàng cho người dùng đã đăng nhập thông qua `userId`. Khi người dùng đăng nhập, hệ thống có thể hợp nhất giỏ hàng tạm thời với giỏ hàng của tài khoản.

Mỗi sản phẩm trong giỏ hàng hiển thị tên, hình ảnh, giá, size, màu sắc, số lượng, tồn kho và thành tiền. Người dùng có thể tăng hoặc giảm số lượng sản phẩm. Khi số lượng thay đổi, backend kiểm tra lại tồn kho và tính lại tổng tiền giỏ hàng. Nếu người dùng xóa sản phẩm, sản phẩm được loại khỏi mảng `products` trong collection `carts`.

Giỏ hàng là bước trung gian giữa việc chọn sản phẩm và checkout. Vì vậy, hệ thống cần đảm bảo dữ liệu giỏ hàng chính xác để tránh sai lệch khi tạo đơn hàng.

### 4.3.6. Giao diện checkout và thanh toán

Trang checkout cho phép người dùng nhập địa chỉ giao hàng, thành phố, số điện thoại và chọn phương thức thanh toán. Hệ thống hỗ trợ thanh toán khi nhận hàng, PayPal và ZaloPay. Sau khi checkout được hoàn tất, hệ thống tạo đơn hàng chính thức, trừ tồn kho sản phẩm và xóa giỏ hàng của người dùng.

Các thông tin chính trong checkout gồm:

- Thông tin người mua.
- Địa chỉ giao hàng.
- Thành phố/tỉnh giao hàng.
- Số điện thoại.
- Danh sách sản phẩm cần thanh toán.
- Tổng tiền đơn hàng.
- Phương thức thanh toán.

Khi người dùng tạo checkout, backend lưu dữ liệu vào collection `checkouts`. Nếu thanh toán trực tuyến thành công, trạng thái thanh toán được cập nhật. Sau đó hệ thống finalize checkout để tạo bản ghi trong collection `orders`. Quá trình finalize cũng trừ số lượng tồn kho của từng sản phẩm và xóa giỏ hàng hiện tại của người dùng.

Việc tách checkout và order giúp hệ thống xử lý tốt hơn các trường hợp thanh toán trực tuyến, vì quá trình thanh toán có thể thành công, thất bại hoặc bị gián đoạn.

### 4.3.7. Giao diện đơn hàng của người dùng

Người dùng đã đăng nhập có thể xem lịch sử đơn hàng và chi tiết từng đơn hàng. Nếu đơn hàng còn ở trạng thái `Processing`, người dùng có thể gửi yêu cầu hủy đơn và nhập lý do hủy. Chức năng này giúp khách hàng chủ động hơn trong quá trình mua hàng.

Trang lịch sử đơn hàng hiển thị danh sách các đơn hàng của chính người dùng đang đăng nhập. Mỗi đơn hàng có thể hiển thị mã đơn, ngày đặt hàng, tổng tiền, trạng thái thanh toán và trạng thái xử lý. Người dùng có thể bấm vào từng đơn để xem chi tiết.

Trang chi tiết đơn hàng hiển thị đầy đủ thông tin như danh sách sản phẩm, số lượng, giá, địa chỉ giao hàng, phương thức thanh toán và trạng thái đơn hàng. Nếu đơn hàng đang ở trạng thái `Processing`, hệ thống cho phép người dùng hủy đơn. Khi hủy, người dùng cần nhập lý do để hệ thống lưu vào trường `cancelReason`.

### 4.3.8. Giao diện footer và đăng ký nhận tin

Footer của website hiển thị thông tin hỗ trợ, liên kết cửa hàng, liên kết mạng xã hội, số điện thoại liên hệ và form đăng ký nhận tin. Form đăng ký nhận tin cho phép người dùng nhập email để nhận thông tin về sản phẩm mới hoặc ưu đãi.

Ở backend, hệ thống có API `POST /api/subscribe` và collection `subscribers` để lưu email đăng ký nhận tin. Tuy nhiên, trong trạng thái hiện tại của project, frontend footer mới có form giao diện, chưa hoàn thiện phần gọi API đăng ký nhận tin. Vì vậy, chức năng này có thể được xem là phần đã có nền tảng backend và giao diện, nhưng cần hoàn thiện kết nối frontend trong phiên bản sau.

## 4.4. Kiểm thử hệ thống

Kiểm thử hệ thống được thực hiện nhằm đảm bảo các chức năng chính hoạt động đúng với yêu cầu đặt ra. Các trường hợp kiểm thử tập trung vào nhóm chức năng đăng ký, đăng nhập, sản phẩm, giỏ hàng, checkout, đơn hàng và quản trị.

| STT | Chức năng kiểm thử | Dữ liệu/Thao tác kiểm thử | Kết quả mong đợi |
| --- | --- | --- | --- |
| 1 | Đăng ký tài khoản | Nhập tên, email và mật khẩu hợp lệ | Tạo tài khoản thành công, mật khẩu được hash, hệ thống trả về token |
| 2 | Đăng ký tài khoản | Nhập email đã tồn tại | Hệ thống thông báo người dùng đã tồn tại |
| 3 | Đăng ký tài khoản | Nhập mật khẩu dưới 6 ký tự hoặc chứa ký tự đặc biệt | Hệ thống từ chối và hiển thị thông báo lỗi |
| 4 | Đăng nhập | Nhập đúng email và mật khẩu | Đăng nhập thành công, lưu thông tin người dùng và token |
| 5 | Đăng nhập | Nhập sai email hoặc mật khẩu | Hệ thống thông báo thông tin đăng nhập không đúng |
| 6 | Xem danh sách sản phẩm | Truy cập trang collection | Hiển thị danh sách sản phẩm và thông tin phân trang |
| 7 | Lọc sản phẩm | Chọn size, màu sắc, giới tính, thương hiệu hoặc khoảng giá | Danh sách sản phẩm thay đổi theo điều kiện lọc |
| 8 | Xem chi tiết sản phẩm | Chọn một sản phẩm cụ thể | Hiển thị đầy đủ thông tin chi tiết sản phẩm |
| 9 | Thêm vào giỏ hàng | Chọn size, màu sắc, số lượng hợp lệ | Sản phẩm được thêm vào giỏ hàng |
| 10 | Thêm vào giỏ hàng | Chọn số lượng vượt quá tồn kho | Hệ thống từ chối và thông báo lỗi |
| 11 | Cập nhật giỏ hàng | Tăng, giảm số lượng sản phẩm | Tổng tiền giỏ hàng được cập nhật chính xác |
| 12 | Xóa sản phẩm khỏi giỏ | Xóa một sản phẩm khỏi giỏ hàng | Sản phẩm bị xóa và tổng tiền được tính lại |
| 13 | Checkout | Người dùng chưa đăng nhập thực hiện checkout | Hệ thống yêu cầu đăng nhập |
| 14 | Checkout | Nhập đầy đủ địa chỉ, số điện thoại và phương thức thanh toán | Tạo checkout thành công |
| 15 | Thanh toán PayPal/ZaloPay | Thanh toán thành công | Cập nhật trạng thái thanh toán và cho phép tạo đơn hàng |
| 16 | Hoàn tất checkout | Checkout hợp lệ | Tạo order, trừ tồn kho và xóa giỏ hàng |
| 17 | Xem lịch sử đơn hàng | Người dùng đã đăng nhập truy cập trang đơn hàng | Hiển thị danh sách đơn hàng của chính người dùng |
| 18 | Hủy đơn hàng | Hủy đơn đang ở trạng thái Processing | Đơn hàng chuyển sang trạng thái Cancelled và lưu lý do hủy |
| 19 | Truy cập admin | Người dùng customer truy cập `/admin` | Hệ thống từ chối truy cập |
| 20 | Quản lý sản phẩm | Admin thêm, sửa, xóa sản phẩm | Dữ liệu sản phẩm được cập nhật chính xác |
| 21 | Quản lý người dùng | Admin thêm, sửa, xóa người dùng | Dữ liệu người dùng được cập nhật chính xác |
| 22 | Quản lý đơn hàng | Admin cập nhật trạng thái đơn hàng | Trạng thái đơn hàng được cập nhật chính xác |

Kết quả kiểm thử cho thấy các luồng nghiệp vụ chính của hệ thống hoạt động đúng với yêu cầu cơ bản. Các chức năng cần đăng nhập được bảo vệ bằng JWT, các chức năng admin được kiểm tra quyền truy cập, dữ liệu sản phẩm và giỏ hàng được kiểm tra trước khi xử lý checkout.

## 4.5. Kết quả đạt được

Sau quá trình xây dựng và kiểm thử, hệ thống Rabbit Store đã hoàn thành các chức năng chính của một website bán hàng thời trang. Hệ thống cho phép khách hàng xem sản phẩm, tìm kiếm, lọc, xem chi tiết sản phẩm, quản lý giỏ hàng, checkout, thanh toán và theo dõi đơn hàng. Đối với quản trị viên, hệ thống hỗ trợ quản lý người dùng, quản lý sản phẩm, upload hình ảnh sản phẩm và quản lý đơn hàng.

Về frontend, website đã xây dựng được giao diện người dùng và giao diện quản trị bằng React. Các màn hình được tổ chức theo component, sử dụng React Router để điều hướng và Redux Toolkit để quản lý trạng thái. Giao diện có khả năng phản hồi theo thao tác của người dùng và gọi dữ liệu từ backend thông qua Axios.

Về backend, hệ thống đã xây dựng được các nhóm API chính gồm users, products, cart, checkout, orders, upload và admin. Backend sử dụng Express để tổ chức route, JWT để xác thực, bcryptjs để mã hóa mật khẩu, Mongoose để thao tác với MongoDB và Cloudinary để lưu trữ hình ảnh sản phẩm.

Về cơ sở dữ liệu, hệ thống đã thiết kế và sử dụng các collection phù hợp với nghiệp vụ bán hàng như users, products, carts, checkouts, orders và subscribers. Các dữ liệu quan trọng như sản phẩm, giỏ hàng, đơn hàng và thông tin người dùng được lưu trữ rõ ràng, hỗ trợ tốt cho quá trình vận hành website.

Nhìn chung, hệ thống đã đáp ứng được mục tiêu ban đầu là xây dựng một website bán hàng thời trang có đầy đủ các chức năng cơ bản cho khách hàng và quản trị viên. Sản phẩm có thể tiếp tục phát triển thêm các chức năng nâng cao như đánh giá sản phẩm, mã giảm giá, phí vận chuyển tự động, email thông báo, báo cáo doanh thu và tối ưu bảo mật trong các phiên bản sau.
