# BÁO CÁO PHẦN CƠ SỞ LÝ THUYẾT, CÔNG NGHỆ VÀ KHẢO SÁT

Đề tài: Xây dựng website bán hàng thời trang Rabbit Store

## 1. Cơ Sở Lý Thuyết

### 1.1. Tổng quan về thương mại điện tử

Thương mại điện tử là hình thức thực hiện các hoạt động mua bán, trao đổi sản phẩm và dịch vụ thông qua môi trường Internet. Thay vì đến cửa hàng trực tiếp, người dùng có thể xem thông tin sản phẩm, so sánh giá, thêm sản phẩm vào giỏ hàng, thanh toán và theo dõi trạng thái đơn hàng trên website hoặc ứng dụng.

Trong lĩnh vực bán hàng thời trang, website thương mại điện tử cần xử lý nhiều đặc thù nghiệp vụ như sản phẩm có nhiều kích thước, màu sắc, giá bán, giá giảm, hình ảnh, số lượng tồn kho và phân loại theo giới tính, danh mục, chất liệu hoặc bộ sưu tập. Vì vậy, hệ thống không chỉ cần giao diện dễ sử dụng mà còn phải đảm bảo tính đúng đắn của dữ liệu giỏ hàng, thanh toán, đơn hàng và tồn kho.

### 1.2. Mô hình client-server trong ứng dụng web

Website Rabbit Store được xây dựng theo mô hình client-server. Phía client là ứng dụng React chạy trên trình duyệt, đảm nhận việc hiển thị giao diện, điều hướng trang, quản lý trạng thái người dùng và gửi yêu cầu đến server. Phía server là ứng dụng Node.js/Express, đảm nhận việc cung cấp API, xử lý nghiệp vụ, xác thực người dùng và thao tác với cơ sở dữ liệu MongoDB.

Mô hình này giúp tách rõ trách nhiệm:

- Frontend tập trung vào trải nghiệm người dùng, hiển thị dữ liệu và tương tác.
- Backend tập trung vào xử lý logic nghiệp vụ, bảo mật, kiểm tra dữ liệu đầu vào và truy xuất cơ sở dữ liệu.
- Database lưu trữ dữ liệu lâu dài như tài khoản, sản phẩm, giỏ hàng, checkout và đơn hàng.

### 1.3. RESTful API

RESTful API là cách thiết kế API dựa trên tài nguyên và các phương thức HTTP như GET, POST, PUT và DELETE. Trong project, backend cung cấp các nhóm API chính:

- `/api/users`: đăng ký, đăng nhập, thông tin tài khoản.
- `/api/products`: danh sách sản phẩm, lọc, tìm kiếm, chi tiết sản phẩm, sản phẩm mới, sản phẩm bán chạy.
- `/api/cart`: thêm, sửa, xóa, lấy giỏ hàng và hợp nhất giỏ hàng.
- `/api/checkout`: tạo phiên thanh toán, cập nhật trạng thái thanh toán, hoàn tất checkout thành đơn hàng.
- `/api/orders`: lịch sử đơn hàng, chi tiết đơn hàng, hủy đơn.
- `/api/admin/*`: quản lý người dùng, sản phẩm và đơn hàng cho quản trị viên.

Cách tổ chức API theo nhóm nghiệp vụ giúp mã nguồn dễ bảo trì, dễ mở rộng và phù hợp với cách frontend gọi dữ liệu bằng Axios và Redux Toolkit.

### 1.4. Xác thực và phân quyền

Hệ thống sử dụng JSON Web Token (JWT) để xác thực người dùng. Sau khi đăng nhập thành công, backend tạo token và frontend gửi token này trong header `Authorization: Bearer <token>` khi truy cập các API cần bảo vệ.

Phân quyền được chia thành hai vai trò chính:

- Customer: xem sản phẩm, quản lý giỏ hàng, thanh toán, xem và hủy đơn hàng của chính mình.
- Admin: quản lý người dùng, quản lý sản phẩm và quản lý đơn hàng.

Middleware `protect` dùng để kiểm tra token hợp lệ, còn middleware `admin` dùng để kiểm tra người dùng có vai trò quản trị viên hay không. Cách làm này giúp hạn chế việc người dùng thường truy cập vào các chức năng quản trị.

### 1.5. Quản lý giỏ hàng và đơn hàng

Giỏ hàng là một thành phần quan trọng trong website bán hàng. Project hỗ trợ cả giỏ hàng cho khách vãng lai thông qua `guestId` và giỏ hàng cho người dùng đã đăng nhập thông qua `userId`. Khi thêm sản phẩm vào giỏ, backend kiểm tra sản phẩm có tồn tại hay không, size và màu có hợp lệ hay không, đồng thời kiểm tra số lượng không vượt quá tồn kho.

Quy trình đơn hàng được chia thành hai bước:

1. Tạo checkout: lưu danh sách sản phẩm, địa chỉ giao hàng, phương thức thanh toán, tổng tiền và trạng thái thanh toán.
2. Finalize checkout: tạo đơn hàng chính thức, trừ tồn kho sản phẩm và xóa giỏ hàng của người dùng.

Cách tách checkout và order giúp hệ thống xử lý tốt hơn các trường hợp thanh toán trực tuyến, vì quá trình thanh toán có thể thành công, thất bại hoặc bị gián đoạn.

### 1.6. Cơ sở dữ liệu NoSQL và MongoDB

MongoDB là hệ quản trị cơ sở dữ liệu NoSQL lưu trữ dữ liệu dưới dạng document JSON/BSON. Đối với website bán hàng thời trang, MongoDB phù hợp vì sản phẩm có thể có nhiều thuộc tính linh hoạt như sizes, colors, images, tags, dimensions, material, brand và collections.

Project sử dụng Mongoose để định nghĩa schema và kiểm tra dữ liệu. Các model chính gồm:

- User: lưu thông tin tài khoản, email, mật khẩu đã hash và role.
- Product: lưu thông tin sản phẩm, giá, tồn kho, SKU, hình ảnh, size, màu và thông tin phân loại.
- Cart: lưu giỏ hàng hiện tại của người dùng hoặc khách vãng lai.
- Checkout: lưu phiên thanh toán trước khi tạo đơn hàng.
- Order: lưu đơn hàng chính thức và trạng thái xử lý.
- Subscriber: lưu email đăng ký nhận tin.

## 2. Công Nghệ Sử Dụng

### 2.1. Frontend

#### React

React là thư viện JavaScript dùng để xây dựng giao diện người dùng theo hướng component. Project sử dụng React để chia giao diện thành các thành phần độc lập như `Navbar`, `Footer`, `ProductGrid`, `ProductDetails`, `CartDrawer`, `Checkout`, `AdminLayout` và các trang riêng cho người dùng/admin.

Lợi ích của React trong project:

- Tái sử dụng component ở nhiều màn hình.
- Cập nhật giao diện nhanh khi state thay đổi.
- Dễ tách giao diện theo page, layout và component nghiệp vụ.

#### Vite

Vite được sử dụng làm công cụ build và dev server cho frontend. Vite có tốc độ khởi động nhanh, hỗ trợ hot module replacement và phù hợp với ứng dụng React hiện đại.

#### React Router DOM

React Router DOM đảm nhận điều hướng trong ứng dụng single page application. Project có các route cho người dùng như trang chủ, đăng nhập, đăng ký, danh sách sản phẩm, chi tiết sản phẩm, checkout, đơn hàng và các route admin được bảo vệ bằng `ProtectedRoute`.

#### Redux Toolkit và React Redux

Redux Toolkit được sử dụng để quản lý state toàn cục. Store của project gồm các slice:

- `auth`: trạng thái đăng nhập và thông tin người dùng.
- `products`: danh sách sản phẩm, lọc, tìm kiếm.
- `cart`: giỏ hàng.
- `checkout`: phiên thanh toán.
- `orders`: đơn hàng của người dùng.
- `admin`, `adminProducts`, `adminOrders`: các chức năng quản trị.

Redux Toolkit giúp viết logic bất đồng bộ gọn hơn thông qua async thunk, đồng thời giúp các component truy cập dữ liệu thống nhất.

#### Axios

Axios được sử dụng để gửi HTTP request từ frontend đến backend API. Việc dùng Axios giúp xử lý request/response rõ ràng, dễ cấu hình base URL và header token.

#### Tailwind CSS

Tailwind CSS được sử dụng để xây dựng giao diện nhanh bằng các utility class. Cách tiếp cận này giúp thiết kế responsive, tạo layout, spacing, màu sắc và typography trực tiếp trong component.

#### Sonner và React Icons

Sonner được dùng để hiển thị thông báo thao tác như đăng nhập, thêm vào giỏ hàng, đặt hàng thành công hoặc báo lỗi. React Icons cung cấp icon cho các thành phần giao diện.

#### PayPal React SDK

Project có tích hợp `@paypal/react-paypal-js` để hỗ trợ thanh toán PayPal trên frontend. Thanh toán trực tuyến giúp nâng cao tính thực tế của website thương mại điện tử.

### 2.2. Backend

#### Node.js

Node.js là môi trường chạy JavaScript phía server. Project dùng Node.js để xây dựng backend cung cấp API cho frontend và xử lý các nghiệp vụ như xác thực, sản phẩm, giỏ hàng, checkout, đơn hàng và quản trị.

#### Express

Express là framework web cho Node.js, được sử dụng để khai báo route, middleware, đọc request body, cấu hình CORS và trả về JSON response. File `backend/server.js` là điểm khởi tạo server và mount các route chính.

#### MongoDB và Mongoose

MongoDB lưu trữ dữ liệu chính của hệ thống. Mongoose giúp định nghĩa schema, ràng buộc dữ liệu, quan hệ ObjectId và middleware như hash password trước khi lưu user.

#### JSON Web Token

JWT được sử dụng cho cơ chế đăng nhập không trạng thái. Backend tạo token sau khi đăng nhập, sau đó verify token trong middleware khi người dùng truy cập API private.

#### bcryptjs

bcryptjs được sử dụng để băm mật khẩu trước khi lưu vào database. Khi đăng nhập, hệ thống so sánh mật khẩu người dùng nhập với mật khẩu đã được hash trong database.

#### Cloudinary, Multer và Streamifier

Nhóm công nghệ này được dùng cho chức năng upload ảnh sản phẩm. Multer xử lý file upload, Streamifier chuyển buffer thành stream, Cloudinary lưu trữ ảnh trên cloud và trả về URL để lưu trong sản phẩm.

#### ZaloPay, CryptoJS và PayPal

Project có tích hợp thanh toán trực tuyến. ZaloPay sử dụng chữ ký HMAC SHA256 thông qua CryptoJS để tạo và xác thực request thanh toán. PayPal được tích hợp qua SDK phía frontend và lưu kết quả thanh toán vào checkout/order.

#### dotenv và cors

dotenv được sử dụng để đọc biến môi trường như MongoDB URI, JWT secret, cấu hình Cloudinary và cấu hình cổng thanh toán. cors cho phép frontend gọi API từ domain/port khác trong quá trình phát triển.

### 2.3. Công cụ phát triển và triển khai

Project sử dụng npm để quản lý package, ESLint để kiểm tra coding convention phía frontend, Nodemon để tự động restart backend khi phát triển và Vercel/serverless-http để hỗ trợ triển khai backend theo môi trường serverless.

## 3. Khảo Sát Và Phân Tích Hiện Trạng

### 3.1. Khảo sát bài toán

Trong hoạt động kinh doanh thời trang, cửa hàng cần một kênh bán hàng online để tiếp cận khách hàng, giới thiệu sản phẩm, xử lý đơn hàng và quản lý dữ liệu tập trung. Nếu chỉ bán qua mạng xã hội hoặc xử lý thủ công, cửa hàng dễ gặp các vấn đề:

- Thông tin sản phẩm phân tán, khó tìm kiếm và khó cập nhật.
- Khách hàng không có trải nghiệm mua sắm liền mạch.
- Việc quản lý tồn kho, giỏ hàng, đơn hàng và thanh toán dễ sai sót.
- Quản trị viên tốn nhiều thời gian để cập nhật sản phẩm và theo dõi đơn hàng.
- Khách hàng khó theo dõi lịch sử mua hàng và trạng thái đơn.

Vì vậy, việc xây dựng website bán hàng thời trang giúp số hóa quy trình mua bán, giảm thao tác thủ công và tạo nên kênh bán hàng chuyên nghiệp hơn.

### 3.2. Đối tượng sử dụng

Hệ thống có ba nhóm người dùng chính:

- Khách vãng lai: có thể xem sản phẩm, tìm kiếm, lọc sản phẩm và thêm sản phẩm vào giỏ hàng bằng `guestId`.
- Khách hàng đã đăng nhập: có thể quản lý giỏ hàng, thanh toán, xem lịch sử đơn hàng, xem chi tiết đơn và hủy đơn khi đơn còn đang xử lý.
- Quản trị viên: có thể quản lý người dùng, sản phẩm và đơn hàng thông qua khu vực admin.

### 3.3. Khảo sát chức năng cần có của website bán hàng

Một website bán hàng thời trang cần đáp ứng các chức năng cơ bản sau:

- Quản lý tài khoản: đăng ký, đăng nhập, xác thực và phân quyền.
- Quản lý sản phẩm: hiển thị danh sách, chi tiết, ảnh, giá, giá giảm, size, màu và tồn kho.
- Tìm kiếm và lọc: lọc theo danh mục, giới tính, kích thước, màu sắc, chất liệu, thương hiệu, khoảng giá và sắp xếp.
- Giỏ hàng: thêm sản phẩm, cập nhật số lượng, xóa sản phẩm, tính tổng tiền.
- Thanh toán: nhập địa chỉ giao hàng, chọn phương thức thanh toán và ghi nhận trạng thái thanh toán.
- Đơn hàng: tạo đơn hàng, xem lịch sử, xem chi tiết, cập nhật trạng thái và hủy đơn theo điều kiện.
- Quản trị: quản lý user, product và order.

### 3.4. Yêu cầu chức năng của hệ thống

#### Nhóm chức năng khách hàng

- Đăng ký tài khoản với email hợp lệ và mật khẩu từ 6 ký tự trở lên.
- Đăng nhập bằng email và mật khẩu.
- Xem trang chủ, bộ sưu tập, sản phẩm mới và sản phẩm nổi bật.
- Xem danh sách sản phẩm có phân trang.
- Lọc sản phẩm theo nhiều tiêu chí và tìm kiếm theo tên.
- Xem chi tiết sản phẩm, chọn size, màu sắc và số lượng.
- Thêm sản phẩm vào giỏ hàng và cập nhật giỏ hàng.
- Tạo checkout, thanh toán và tạo đơn hàng.
- Xem danh sách đơn hàng, chi tiết đơn hàng và hủy đơn khi còn ở trạng thái Processing.

#### Nhóm chức năng quản trị viên

- Đăng nhập vào khu vực admin với role `admin`.
- Xem dashboard quản trị.
- Quản lý người dùng.
- Tạo mới, chỉnh sửa và xóa sản phẩm.
- Upload hình ảnh sản phẩm.
- Xem danh sách đơn hàng, chi tiết đơn hàng và cập nhật trạng thái đơn.

### 3.5. Yêu cầu phi chức năng

- Giao diện dễ sử dụng, có bố cục rõ ràng cho người mua và quản trị viên.
- API trả về dữ liệu JSON nhất quán, có thông báo lỗi rõ ràng.
- Mật khẩu phải được hash trước khi lưu vào database.
- Các API cần bảo vệ phải yêu cầu token hợp lệ.
- API admin phải kiểm tra role admin.
- Giỏ hàng và checkout phải kiểm tra tồn kho để hạn chế đặt quá số lượng có sẵn.
- Hệ thống có khả năng mở rộng thêm các tính năng như đánh giá sản phẩm, mã giảm giá, email thông báo và báo cáo doanh thu.

### 3.6. Phân tích ưu điểm của giải pháp

Giải pháp Rabbit Store có một số ưu điểm:

- Sử dụng kiến trúc tách frontend và backend, dễ phát triển độc lập.
- Frontend dùng React và Redux Toolkit nên dễ quản lý giao diện nhiều trang và state phức tạp.
- Backend dùng Express và Mongoose nên phù hợp với ứng dụng JavaScript full-stack.
- Có cơ chế xác thực JWT và phân quyền admin.
- Có luồng giỏ hàng cho cả khách vãng lai và người dùng đăng nhập.
- Có checkout riêng trước khi tạo order, phù hợp với nghiệp vụ thanh toán online.
- Có chức năng quản trị sản phẩm, người dùng và đơn hàng.

### 3.7. Hạn chế và hướng phát triển

Bên cạnh các chức năng đã có, hệ thống có thể tiếp tục phát triển:

- Bổ sung đánh giá và bình luận sản phẩm.
- Bổ sung mã giảm giá, phí vận chuyển và voucher.
- Bổ sung dashboard thống kê doanh thu, số lượng đơn, sản phẩm bán chạy theo thời gian.
- Bổ sung email xác nhận đơn hàng và thông báo cập nhật trạng thái.
- Cải thiện kiểm thử tự động cho backend API và frontend.
- Tối ưu bảo mật như rate limit, helmet, validate dữ liệu chi tiết hơn và refresh token.
- Cải thiện SEO cho trang sản phẩm và bộ sưu tập.

## 4. Tóm Tắt Công Nghệ Theo Bảng

| Nhóm | Công nghệ | Vai trò trong project |
| --- | --- | --- |
| Frontend | React | Xây dựng giao diện theo component |
| Frontend | Vite | Dev server và build frontend |
| Frontend | React Router DOM | Điều hướng trang người dùng và admin |
| Frontend | Redux Toolkit | Quản lý state toàn cục |
| Frontend | Axios | Gọi API backend |
| Frontend | Tailwind CSS | Xây dựng giao diện responsive |
| Backend | Node.js | Môi trường chạy JavaScript phía server |
| Backend | Express | Xây dựng REST API |
| Database | MongoDB | Lưu trữ dữ liệu document |
| Database | Mongoose | Định nghĩa schema và truy vấn MongoDB |
| Bảo mật | JWT | Xác thực API private |
| Bảo mật | bcryptjs | Hash mật khẩu |
| Upload | Multer, Cloudinary | Upload và lưu ảnh sản phẩm |
| Thanh toán | PayPal, ZaloPay | Thanh toán trực tuyến |

## 5. Gợi Ý Đưa Vào Báo Cáo Chính

Phần nội dung này có thể đặt trong báo cáo theo cấu trúc:

- Chương 1: Tổng quan và khảo sát hiện trạng.
- Chương 2: Cơ sở lý thuyết và công nghệ sử dụng.
- Chương 3: Phân tích thiết kế hệ thống.
- Chương 4: Cài đặt, kiểm thử và đánh giá.

Nếu cần viết theo format đồ án tốt nghiệp, có thể bổ sung thêm các sơ đồ:

- Sơ đồ use case cho khách hàng và admin.
- Sơ đồ kiến trúc tổng thể client-server.
- Sơ đồ luồng đặt hàng và thanh toán.
- Sơ đồ ERD hoặc collection relationship của MongoDB.
