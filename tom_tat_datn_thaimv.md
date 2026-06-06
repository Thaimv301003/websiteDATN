# TÓM TẮT NỘI DUNG ĐỒ ÁN TỐT NGHIỆP

## 2. Tên đề tài

**PHÂN TÍCH THIẾT KẾ VÀ XÂY DỰNG WEBSITE BÁN ĐỒ QUẦN ÁO**

Đề tài tập trung vào việc phân tích, thiết kế và xây dựng một website bán hàng thời trang theo mô hình thương mại điện tử. Sản phẩm hướng tới việc hỗ trợ cửa hàng thời trang giới thiệu sản phẩm, tiếp nhận đơn hàng trực tuyến, quản lý người dùng, quản lý sản phẩm, quản lý giỏ hàng, xử lý thanh toán và theo dõi trạng thái đơn hàng. Trong nội dung triển khai, website được nhắc đến với định hướng là hệ thống bán hàng thời trang TD Fashion/Rabbit Store, sử dụng kiến trúc web full-stack gồm frontend, backend và cơ sở dữ liệu.

## 3. Mục tiêu của đề tài

Mục tiêu chính của đề tài là xây dựng một website bán hàng thời trang có thể đáp ứng các nghiệp vụ cơ bản của một cửa hàng trực tuyến. Website cần giải quyết nhu cầu mua sắm của khách hàng trên môi trường Internet, đồng thời hỗ trợ quản trị viên vận hành cửa hàng hiệu quả hơn thông qua hệ thống quản lý tập trung.

Về phía khách hàng, hệ thống hướng tới việc tạo ra một trải nghiệm mua sắm thuận tiện, dễ sử dụng và đầy đủ các bước cơ bản của thương mại điện tử. Người dùng có thể truy cập website để xem danh sách sản phẩm, tìm kiếm sản phẩm, lọc sản phẩm theo các tiêu chí như size, màu sắc, giới tính, thương hiệu hoặc khoảng giá, xem thông tin chi tiết từng sản phẩm, chọn size và màu sắc, thêm sản phẩm vào giỏ hàng, cập nhật số lượng, xóa sản phẩm khỏi giỏ, tiến hành checkout, thanh toán và theo dõi lịch sử đơn hàng. Đối với khách hàng đã đăng nhập, hệ thống còn hỗ trợ xem chi tiết đơn hàng và hủy đơn hàng trong trường hợp đơn còn ở trạng thái đang xử lý.

Về phía quản trị viên, đề tài đặt mục tiêu xây dựng một khu vực quản trị riêng, tách biệt với giao diện mua hàng. Admin có thể quản lý người dùng, quản lý sản phẩm, upload hình ảnh sản phẩm, cập nhật thông tin sản phẩm, xóa sản phẩm không còn kinh doanh, xem danh sách đơn hàng, xem chi tiết đơn hàng và cập nhật trạng thái xử lý đơn hàng. Các chức năng này giúp cửa hàng giảm phụ thuộc vào cách quản lý thủ công, hạn chế sai sót khi số lượng sản phẩm và đơn hàng tăng lên.

Về mặt kỹ thuật, đề tài hướng tới việc áp dụng mô hình client-server với frontend và backend tách biệt. Frontend được xây dựng bằng React, Vite, React Router DOM, Redux Toolkit, React Redux, Axios và Tailwind CSS. Backend được xây dựng bằng Node.js, Express, Mongoose và MongoDB. Hệ thống sử dụng JWT để xác thực người dùng, bcryptjs để mã hóa mật khẩu, Cloudinary/Multer để hỗ trợ upload ảnh và tích hợp các phương thức thanh toán trực tuyến như PayPal, ZaloPay. Cơ sở dữ liệu MongoDB được thiết kế để lưu các nhóm dữ liệu chính gồm người dùng, sản phẩm, giỏ hàng, checkout, đơn hàng và đăng ký nhận tin.

Nhìn chung, mục tiêu của đề tài không chỉ dừng ở việc xây dựng giao diện bán hàng, mà còn bao gồm toàn bộ quy trình phân tích nghiệp vụ, thiết kế chức năng, thiết kế dữ liệu, lập trình hệ thống, kiểm thử các luồng nghiệp vụ chính và tạo ra một sản phẩm web full-stack có khả năng chạy thử, vận hành ở quy mô cơ bản.

## 4. Giới hạn và phạm vi của đề tài

Trong phạm vi đồ án, hệ thống tập trung xây dựng các chức năng cốt lõi của một website bán hàng thời trang. Đối tượng sử dụng chính gồm khách vãng lai, khách hàng đã đăng nhập và quản trị viên.

Đối với khách vãng lai, website cho phép xem trang chủ, xem danh sách sản phẩm, tìm kiếm sản phẩm, lọc sản phẩm, xem chi tiết sản phẩm và thao tác với giỏ hàng tạm thời. Giỏ hàng của khách vãng lai được hỗ trợ thông qua mã định danh khách, giúp người dùng có thể chọn sản phẩm trước khi đăng nhập.

Đối với khách hàng đã đăng nhập, hệ thống hỗ trợ đầy đủ hơn các chức năng mua hàng. Khách hàng có thể quản lý giỏ hàng, thực hiện checkout, nhập địa chỉ giao hàng, chọn phương thức thanh toán, hoàn tất đơn hàng, xem lịch sử đơn hàng, xem chi tiết từng đơn và hủy đơn khi đơn còn ở trạng thái Processing. Khi đăng nhập, hệ thống có thể hợp nhất giỏ hàng tạm thời của khách với giỏ hàng của tài khoản để tránh mất dữ liệu mua sắm.

Đối với quản trị viên, hệ thống cung cấp các chức năng quản lý người dùng, sản phẩm và đơn hàng. Admin có thể xem danh sách tài khoản, thêm hoặc cập nhật người dùng, phân quyền customer/admin, xóa người dùng; quản lý sản phẩm với các thông tin như tên, mô tả, giá, giá giảm, tồn kho, SKU, danh mục, thương hiệu, size, màu sắc, chất liệu, giới tính, hình ảnh; đồng thời theo dõi và cập nhật trạng thái đơn hàng.

Về phạm vi kỹ thuật, website được triển khai theo mô hình web full-stack. Frontend chạy trên trình duyệt và giao tiếp với backend thông qua RESTful API. Backend xử lý nghiệp vụ, xác thực, phân quyền, thao tác cơ sở dữ liệu, upload ảnh và thanh toán. MongoDB được sử dụng làm hệ quản trị cơ sở dữ liệu NoSQL, phù hợp với dữ liệu sản phẩm thời trang có nhiều thuộc tính linh hoạt như size, màu sắc, ảnh, tags, chất liệu, kích thước, giá giảm và tồn kho.

Do giới hạn về thời gian, kinh nghiệm thực tế và phạm vi đồ án tốt nghiệp, hệ thống chưa đi sâu vào các chức năng nâng cao như gợi ý sản phẩm cá nhân hóa bằng AI, chatbot chăm sóc khách hàng, hệ thống mã giảm giá phức tạp, đánh giá/bình luận sản phẩm, tích hợp tự động với đơn vị vận chuyển, thống kê doanh thu chuyên sâu, quản lý kho đa chi nhánh, tối ưu chịu tải ở quy mô lớn hoặc phân tích hành vi khách hàng. Đây là các hướng có thể phát triển thêm sau khi hệ thống cơ bản đã ổn định.

## 5. Nội dung thực hiện

### 5.1. Phần lý thuyết và công nghệ sử dụng

Đề tài bắt đầu từ việc nghiên cứu bối cảnh phát triển của thương mại điện tử và nhu cầu mua sắm thời trang trực tuyến. Trong những năm gần đây, thương mại điện tử tại Việt Nam phát triển mạnh, trở thành kênh mua bán phổ biến nhờ Internet, điện thoại thông minh, ví điện tử, mạng xã hội và các sàn thương mại điện tử. Người tiêu dùng có xu hướng tìm kiếm sản phẩm, xem hình ảnh, so sánh giá, đọc mô tả và đặt hàng trực tuyến thay vì chỉ mua trực tiếp tại cửa hàng.

Thời trang là nhóm sản phẩm có nhu cầu lớn, thay đổi thường xuyên theo xu hướng, mùa vụ, độ tuổi, giới tính và phong cách cá nhân. Các cửa hàng thời trang cần một kênh online để giới thiệu sản phẩm rõ ràng, cập nhật mẫu mới, hỗ trợ khách hàng lựa chọn nhanh và xử lý đơn hàng hiệu quả. Tuy nhiên, nhiều cửa hàng nhỏ và vừa vẫn quản lý sản phẩm, tồn kho, đơn hàng hoặc khách hàng bằng phương pháp thủ công, tin nhắn mạng xã hội hoặc bảng tính. Khi số lượng sản phẩm và đơn hàng tăng lên, cách làm này dễ gây nhầm lẫn, thiếu dữ liệu và mất nhiều thời gian vận hành. Vì vậy, việc xây dựng website bán hàng thời trang là cần thiết để số hóa quy trình bán hàng và quản lý dữ liệu tập trung.

Về nền tảng web, đồ án trình bày các khái niệm cơ bản như website, trình duyệt web, địa chỉ URL và giao thức HTTP. Website là tập hợp các trang thông tin điện tử được liên kết với nhau và được truy cập thông qua trình duyệt. Khi người dùng gửi yêu cầu qua URL, trình duyệt kết nối đến web server, server xử lý yêu cầu, truy vấn cơ sở dữ liệu nếu cần và trả dữ liệu về trình duyệt để hiển thị. HTTP là giao thức trao đổi dữ liệu phổ biến giữa client và server, với các phương thức như GET, POST, PUT, DELETE phục vụ việc lấy dữ liệu, gửi dữ liệu, cập nhật và xóa tài nguyên.

Về kiến trúc hệ thống, website được xây dựng theo mô hình client-server, trong đó frontend và backend tách biệt. Frontend đảm nhận hiển thị giao diện, xử lý thao tác người dùng, điều hướng trang và gọi API. Backend đảm nhận xử lý nghiệp vụ, xác thực người dùng, phân quyền admin, quản lý sản phẩm, giỏ hàng, checkout, đơn hàng, upload ảnh và tích hợp thanh toán. Hai phần giao tiếp với nhau thông qua RESTful API.

Frontend sử dụng React để xây dựng giao diện theo hướng component. Các thành phần như Navbar, Footer, ProductGrid, ProductDetails, CartDrawer, Checkout và AdminLayout được chia thành các component độc lập, giúp dễ tái sử dụng và bảo trì. Vite được sử dụng làm công cụ phát triển và build frontend, hỗ trợ khởi động nhanh và cập nhật giao diện tức thời trong quá trình lập trình. React Router DOM được dùng để quản lý điều hướng trong website, giúp ứng dụng hoạt động theo mô hình single page application với các route như trang chủ, đăng nhập, đăng ký, danh sách sản phẩm, chi tiết sản phẩm, checkout, đơn hàng và trang admin.

Redux Toolkit và React Redux được sử dụng để quản lý trạng thái toàn cục. Trong website bán hàng, nhiều dữ liệu cần được chia sẻ giữa các component như trạng thái đăng nhập, danh sách sản phẩm, giỏ hàng, checkout, đơn hàng và dữ liệu admin. Redux Toolkit giúp chia logic thành các slice như auth, products, cart, checkout, orders, admin, adminProducts và adminOrders. Axios được dùng để gửi HTTP request từ frontend đến backend, xử lý các API như đăng nhập, đăng ký, lấy sản phẩm, thêm vào giỏ hàng, tạo checkout, xem đơn hàng và thao tác quản trị.

Backend sử dụng Node.js và Express. Node.js cho phép chạy JavaScript phía server, còn Express hỗ trợ xây dựng RESTful API, tổ chức route, middleware, đọc dữ liệu request body, cấu hình CORS và trả response dạng JSON. Backend được chia thành nhiều nhóm API như users, products, cart, checkout, orders, upload và admin. Các nghiệp vụ quan trọng như xác thực, phân quyền, tạo đơn hàng, cập nhật trạng thái đơn hàng và upload hình ảnh được triển khai thông qua route và middleware.

Hệ thống sử dụng JWT để xác thực người dùng. Sau khi đăng nhập thành công, backend tạo token chứa thông tin định danh người dùng. Frontend gửi token này trong header Authorization khi gọi các API yêu cầu đăng nhập. Backend kiểm tra token để xác định người dùng hiện tại và quyền truy cập. Bcryptjs được dùng để hash mật khẩu trước khi lưu vào cơ sở dữ liệu, giúp hạn chế rủi ro lộ mật khẩu gốc. Dotenv quản lý các biến môi trường như chuỗi kết nối MongoDB, JWT secret, cấu hình Cloudinary và thông tin cổng thanh toán. CORS được cấu hình để frontend và backend giao tiếp khi chạy ở các domain hoặc port khác nhau.

Tailwind CSS được sử dụng để xây dựng giao diện theo hướng utility-first, hỗ trợ thiết kế bố cục, màu sắc, khoảng cách, responsive và các thành phần như button, form, danh sách sản phẩm, layout admin và trang checkout. Sonner hỗ trợ thông báo trên giao diện; React Icons cung cấp biểu tượng; flatpickr hỗ trợ chọn ngày hoặc khoảng thời gian ở phần admin.

Về thanh toán, hệ thống tích hợp PayPal ở frontend thông qua thư viện @paypal/react-paypal-js để tạo order và capture thanh toán. Backend tích hợp ZaloPay bằng cách tạo yêu cầu thanh toán, ký dữ liệu bằng HMAC SHA256 qua CryptoJS và xử lý callback để cập nhật trạng thái thanh toán. Dự án cũng có định hướng mở rộng với VNPay trong các phiên bản sau.

MongoDB được chọn làm hệ quản trị cơ sở dữ liệu vì phù hợp với dữ liệu thời trang có cấu trúc linh hoạt. Sản phẩm có nhiều thuộc tính như size, màu sắc, hình ảnh, tags, chất liệu, kích thước, khối lượng, giá giảm và trạng thái hiển thị. Giỏ hàng, checkout và đơn hàng thường chứa danh sách sản phẩm lồng nhau, phù hợp với document trong MongoDB. Dự án sử dụng Mongoose để định nghĩa schema và thao tác với các collection chính gồm User, Product, Cart, Checkout, Order và Subscriber.

### 5.2. Khảo sát hệ thống và xác định yêu cầu

Phần khảo sát được thực hiện tại cửa hàng thời trang KRIK, địa chỉ 280 Nguyễn Trãi, Thanh Xuân, Hà Nội. KRIK là thương hiệu thời trang nam tại Việt Nam, hướng tới phong cách trẻ trung, lịch lãm, dễ ứng dụng hằng ngày. Thương hiệu tập trung vào phân khúc smart casual, với các sản phẩm như áo polo, sơ mi, áo thun, quần âu, quần kaki, áo khoác và phụ kiện nam. Đối tượng khách hàng chính là người trẻ từ 18 đến 35 tuổi, đặc biệt là sinh viên, dân văn phòng trẻ và nam giới yêu thích phong cách basic, hiện đại.

Hình thức khảo sát là phỏng vấn trực tiếp tại cửa hàng. Nội dung phỏng vấn nhân viên cho thấy KRIK có quy mô hoạt động khá lớn trong phân khúc thời trang nam tầm trung, đặc biệt ở khu vực miền Bắc. Sản phẩm được phân loại theo mùa, bộ sưu tập hoặc nhóm sản phẩm như đồ mùa hè, đồ mùa đông, đồ thu đông. Khó khăn được ghi nhận là việc cập nhật tồn kho, quản lý nhiều đơn hàng và tư vấn khách hàng khi lượng khách tăng cao. Nhân viên mong muốn hệ thống website có thể hiển thị sản phẩm rõ ràng, hỗ trợ tìm kiếm, lọc sản phẩm, giỏ hàng, đặt hàng và quản lý đơn hàng hiệu quả.

Phỏng vấn khách mua hàng cho thấy khách hàng biết đến thương hiệu qua giới thiệu bạn bè, lựa chọn vì sản phẩm phù hợp form người, thiết kế đẹp, chất lượng vải và độ hoàn thiện tốt, giá cả hợp lý và chất lượng phục vụ ổn. Từ khảo sát này, đồ án xác định rằng website cần vừa đáp ứng nhu cầu giới thiệu sản phẩm trực quan, vừa đảm bảo quy trình mua hàng nhanh, rõ ràng và đáng tin cậy.

Từ khảo sát thực tế, hệ thống được phân tích theo ba nhóm người dùng: admin, người dùng/khách hàng và khách vãng lai. Admin là người có quyền cao nhất, sử dụng các chức năng quản trị và kiểm soát hoạt động của website. Khách hàng là người truy cập và có tài khoản, có thể mua hàng, quản lý giỏ hàng, checkout và xem đơn hàng. Khách vãng lai là người chưa đăng nhập, có thể xem sản phẩm, tìm kiếm, lọc sản phẩm và thao tác với giỏ hàng tạm thời.

Danh sách chức năng được xác định gồm: xem trang chủ, đăng ký tài khoản, đăng nhập, xem danh sách sản phẩm, tìm kiếm/lọc/sắp xếp sản phẩm, xem chi tiết sản phẩm, xem sản phẩm mới và bán chạy, đăng ký nhận tin, quản lý giỏ hàng, hợp nhất giỏ hàng khi đăng nhập, xem thông tin cá nhân, cập nhật thông tin cá nhân và đổi mật khẩu, tạo checkout, thanh toán, hoàn tất checkout và tạo đơn hàng, xem lịch sử đơn cá nhân, xem chi tiết đơn cá nhân, hủy đơn cá nhân, quản lý người dùng, quản lý sản phẩm và quản lý đơn hàng.

### 5.3. Phân tích thiết kế hệ thống

Đồ án xây dựng các biểu đồ use case tổng quát, use case cho admin và use case cho khách hàng nhằm mô tả cách các actor tương tác với hệ thống. Đối với khách hàng, các use case chính gồm đăng ký, đăng nhập, tìm kiếm sản phẩm, thêm sản phẩm vào giỏ hàng, xem giỏ hàng và thanh toán. Đối với admin, các use case chính gồm đăng nhập, quản lý tài khoản, quản lý sản phẩm, sửa sản phẩm, xóa sản phẩm, quản lý danh mục sản phẩm và quản lý đơn hàng.

Use case đăng ký mô tả quy trình khách hàng tạo tài khoản thành viên. Người dùng vào giao diện đăng ký, nhập thông tin cá nhân, hệ thống kiểm tra dữ liệu hợp lệ và tạo tài khoản nếu thông tin đúng. Sau khi đăng ký thành công, khách hàng trở thành thành viên của hệ thống. Use case đăng nhập mô tả quá trình người dùng nhập email và mật khẩu, hệ thống kiểm tra thông tin và cho phép truy cập nếu thông tin chính xác.

Use case tìm kiếm sản phẩm cho phép khách hàng nhập tên sản phẩm cần tìm. Hệ thống kiểm tra dữ liệu sản phẩm và hiển thị kết quả nếu sản phẩm tồn tại, đồng thời thông báo khi không tìm thấy sản phẩm phù hợp. Use case thêm sản phẩm vào giỏ hàng yêu cầu người dùng chọn sản phẩm, size, màu sắc và số lượng hợp lệ. Sau khi thêm, sản phẩm được hiển thị trong giỏ hàng. Use case xem giỏ hàng cho phép khách hàng xem tất cả sản phẩm đã chọn, cập nhật số lượng hoặc xóa sản phẩm. Use case thanh toán mô tả quá trình khách hàng chuyển từ giỏ hàng sang checkout, nhập thông tin nhận hàng, chọn phương thức thanh toán và hoàn tất đơn hàng.

Đối với admin, use case đăng nhập yêu cầu tài khoản quản trị hợp lệ. Sau khi đăng nhập thành công, admin có thể sử dụng các chức năng quản trị. Use case quản lý tài khoản cho phép admin xem danh sách, thêm, sửa hoặc xóa tài khoản người dùng. Use case quản lý sản phẩm cho phép admin thêm sản phẩm mới, nhập thông tin sản phẩm, upload ảnh và lưu vào cơ sở dữ liệu. Use case sửa sản phẩm cho phép admin cập nhật thông tin sản phẩm đã có. Use case xóa sản phẩm cho phép admin loại bỏ sản phẩm khỏi danh mục. Use case quản lý đơn hàng cho phép admin xem danh sách đơn, xem chi tiết, cập nhật trạng thái đơn hàng và xử lý đơn bị hủy.

Thiết kế cơ sở dữ liệu gồm sáu nhóm collection chính. Collection users lưu thông tin người dùng như mã định danh, họ tên, email, mật khẩu đã mã hóa, vai trò và thời điểm tạo/cập nhật. Collection products lưu thông tin sản phẩm gồm tên, mô tả, giá, giá giảm, tồn kho, SKU, danh mục, thương hiệu, size, màu sắc, bộ sưu tập, chất liệu, giới tính, hình ảnh, trạng thái nổi bật, trạng thái công khai, rating, số lượt đánh giá, tags, thông tin SEO, kích thước, khối lượng và số lượng đã bán.

Collection carts lưu thông tin giỏ hàng, có thể gắn với user đã đăng nhập hoặc guestId của khách vãng lai. Mỗi giỏ hàng chứa danh sách sản phẩm gồm productId, tên, ảnh, giá, giá giảm, size, màu sắc, số lượng và tồn kho tại thời điểm cập nhật. Collection checkouts lưu phiên thanh toán trước khi chuyển thành đơn hàng chính thức, gồm danh sách sản phẩm, địa chỉ giao hàng, phương thức thanh toán, tổng tiền, trạng thái thanh toán, thông tin phản hồi từ cổng thanh toán và trạng thái đã finalize hay chưa.

Collection orders lưu đơn hàng chính thức sau khi checkout hoàn tất. Dữ liệu gồm người đặt hàng, danh sách sản phẩm, địa chỉ giao hàng, phương thức thanh toán, tổng tiền, trạng thái thanh toán, trạng thái giao hàng, trạng thái xử lý đơn hàng, lý do hủy và thời điểm hủy nếu có. Collection subscribers lưu email người dùng đăng ký nhận tin.

Cách thiết kế này giúp hệ thống tách rõ các giai đoạn nghiệp vụ: sản phẩm được quản lý trong products, sản phẩm người dùng chọn được lưu trong carts, phiên thanh toán tạm thời được lưu trong checkouts, còn đơn hàng chính thức được lưu trong orders. Việc tách checkout và order đặc biệt hữu ích khi xử lý thanh toán trực tuyến, vì thanh toán có thể thành công, thất bại hoặc bị gián đoạn.

### 5.4. Xây dựng website và demo chức năng

Sản phẩm website đã xây dựng gồm hai nhóm giao diện chính: giao diện khách hàng và giao diện quản trị. Giao diện khách hàng phục vụ quá trình mua sắm, còn giao diện admin phục vụ vận hành và quản lý dữ liệu.

Giao diện đăng nhập cho phép người dùng nhập email và mật khẩu. Backend kiểm tra email, so sánh mật khẩu với mật khẩu đã hash trong cơ sở dữ liệu. Nếu thông tin hợp lệ, hệ thống trả về thông tin người dùng và JWT token. Token được frontend sử dụng cho các request yêu cầu xác thực như checkout, xem thông tin cá nhân, xem đơn hàng hoặc truy cập khu vực quản trị.

Giao diện đăng ký cho phép khách hàng tạo tài khoản mới với họ tên, email và mật khẩu. Hệ thống kiểm tra dữ liệu đầu vào: họ tên chỉ gồm chữ cái và khoảng trắng, email đúng định dạng và không trùng tài khoản đã tồn tại, mật khẩu tối thiểu 6 ký tự và chỉ gồm chữ hoặc số. Sau khi đăng ký thành công, tài khoản được lưu vào collection users, mật khẩu được mã hóa bằng bcryptjs.

Giao diện admin gồm trang tổng quan và các màn hình quản lý. Trang tổng quan là màn hình đầu tiên khi quản trị viên truy cập khu vực quản trị, đóng vai trò điều hướng đến các chức năng quản lý người dùng, sản phẩm và đơn hàng. Layout admin được tách riêng với giao diện mua hàng để admin tập trung vào tác vụ vận hành.

Ở giao diện quản lý người dùng, admin có thể xem danh sách tài khoản, tạo người dùng mới, cập nhật thông tin và xóa người dùng. Bảng danh sách hiển thị các thông tin như tên, email, vai trò và các nút thao tác. Khi admin thêm hoặc sửa người dùng, frontend gửi dữ liệu đến các API quản trị như GET/POST/PUT/DELETE trong nhóm admin users. Chức năng này giúp admin kiểm soát tài khoản và phân quyền trong hệ thống.

Ở giao diện quản lý sản phẩm, admin có thể xem toàn bộ sản phẩm, thêm sản phẩm mới, chỉnh sửa thông tin và xóa sản phẩm không còn kinh doanh. Sản phẩm thời trang có nhiều thuộc tính như tên, mô tả, giá, giá giảm, tồn kho, SKU, danh mục, thương hiệu, kích thước, màu sắc, chất liệu, giới tính và hình ảnh. Chức năng upload hình ảnh sử dụng Multer để nhận file, Streamifier để chuyển dữ liệu ảnh thành stream và Cloudinary để lưu ảnh. SKU được kiểm tra trùng để tránh nhầm lẫn trong quản lý. Sau khi lưu thành công, sản phẩm có thể hiển thị ở trang danh sách dành cho khách hàng.

Ở giao diện quản lý đơn hàng, admin có thể xem danh sách đơn, xem chi tiết từng đơn, cập nhật trạng thái xử lý, hủy đơn hàng hoặc xóa đơn hàng. Mỗi đơn hàng hiển thị thông tin như mã đơn, người đặt, ngày tạo, tổng tiền, trạng thái thanh toán và trạng thái xử lý. Khi xem chi tiết, admin có thể kiểm tra danh sách sản phẩm, địa chỉ giao hàng, số điện thoại, phương thức thanh toán và trạng thái hiện tại. Admin có thể cập nhật trạng thái như Processing, Shipped, Delivered hoặc Cancelled. Khi đơn hàng chuyển sang Delivered, hệ thống ghi nhận đơn đã giao, cập nhật trạng thái thanh toán và tăng số lượng đã bán của sản phẩm.

Giao diện người dùng gồm trang chủ, danh sách sản phẩm, chi tiết sản phẩm, giỏ hàng, checkout, lịch sử đơn hàng và chi tiết đơn hàng. Trang chi tiết sản phẩm hiển thị hình ảnh, tên, mô tả, giá, giá giảm, size, màu sắc và tồn kho. Người dùng cần chọn size, màu sắc và số lượng trước khi thêm vào giỏ. Hệ thống kiểm tra sản phẩm tồn tại, size/màu hợp lệ và số lượng không vượt quá tồn kho. Trang chi tiết còn hỗ trợ hiển thị sản phẩm tương tự dựa trên giới tính và danh mục.

Giao diện giỏ hàng cho phép người dùng xem các sản phẩm đã chọn, cập nhật số lượng hoặc xóa sản phẩm. Hệ thống hỗ trợ cả giỏ hàng cho khách vãng lai và giỏ hàng cho tài khoản đã đăng nhập. Khi người dùng đăng nhập, giỏ hàng tạm có thể được hợp nhất với giỏ hàng tài khoản. Mỗi sản phẩm trong giỏ hiển thị tên, ảnh, giá, size, màu sắc, số lượng, tồn kho và thành tiền. Khi số lượng thay đổi, backend kiểm tra tồn kho và tính lại tổng tiền.

Giao diện checkout cho phép người dùng nhập địa chỉ giao hàng, thành phố, số điện thoại và chọn phương thức thanh toán. Hệ thống hỗ trợ thanh toán khi nhận hàng, PayPal và ZaloPay. Khi checkout được tạo, backend lưu dữ liệu vào collection checkouts. Nếu thanh toán trực tuyến thành công, trạng thái thanh toán được cập nhật. Khi finalize checkout, hệ thống tạo order chính thức, trừ tồn kho sản phẩm và xóa giỏ hàng của người dùng.

Giao diện đơn hàng cho phép khách hàng đã đăng nhập xem lịch sử đơn hàng và chi tiết từng đơn. Nếu đơn còn ở trạng thái Processing, người dùng có thể hủy đơn và nhập lý do hủy. Trang chi tiết đơn hàng hiển thị danh sách sản phẩm, số lượng, giá, địa chỉ giao hàng, phương thức thanh toán và trạng thái đơn hàng. Chức năng này giúp khách hàng theo dõi tiến trình xử lý đơn và chủ động xử lý khi cần hủy đơn.

Website cũng có phần footer và đăng ký nhận tin, cho phép người dùng nhập email để nhận thông tin mới. Email được lưu vào collection subscribers, phục vụ khả năng chăm sóc khách hàng hoặc gửi thông báo trong tương lai.

### 5.5. Kiểm thử hệ thống

Kiểm thử hệ thống được thực hiện nhằm đảm bảo các chức năng chính hoạt động đúng với yêu cầu. Các nhóm chức năng kiểm thử gồm đăng ký, đăng nhập, xem sản phẩm, lọc sản phẩm, chi tiết sản phẩm, giỏ hàng, checkout, thanh toán, đơn hàng và quản trị.

Đối với đăng ký, hệ thống được kiểm thử với dữ liệu hợp lệ để đảm bảo tạo tài khoản thành công, mật khẩu được hash và hệ thống trả token. Các trường hợp lỗi như email đã tồn tại, mật khẩu dưới 6 ký tự hoặc chứa ký tự đặc biệt cũng được kiểm tra để đảm bảo hệ thống từ chối dữ liệu không hợp lệ.

Đối với đăng nhập, hệ thống được kiểm thử với email/mật khẩu đúng để đảm bảo đăng nhập thành công, lưu thông tin người dùng và token. Trường hợp nhập sai email hoặc mật khẩu phải được hệ thống thông báo lỗi và không cho truy cập.

Đối với sản phẩm, hệ thống kiểm thử việc truy cập trang collection, hiển thị danh sách sản phẩm, phân trang, lọc theo size, màu sắc, giới tính, thương hiệu hoặc khoảng giá. Khi chọn một sản phẩm cụ thể, trang chi tiết phải hiển thị đầy đủ thông tin.

Đối với giỏ hàng, hệ thống kiểm thử việc thêm sản phẩm với size, màu sắc và số lượng hợp lệ; từ chối khi số lượng vượt tồn kho; cập nhật số lượng; xóa sản phẩm; tính lại tổng tiền. Đây là nhóm kiểm thử quan trọng vì giỏ hàng ảnh hưởng trực tiếp đến checkout và đơn hàng.

Đối với checkout và thanh toán, hệ thống kiểm thử trường hợp người dùng chưa đăng nhập thực hiện checkout để đảm bảo yêu cầu đăng nhập; kiểm thử nhập đầy đủ địa chỉ, số điện thoại và phương thức thanh toán để tạo checkout; kiểm thử thanh toán PayPal/ZaloPay thành công để cập nhật trạng thái thanh toán; kiểm thử hoàn tất checkout để tạo order, trừ tồn kho và xóa giỏ hàng.

Đối với đơn hàng, hệ thống kiểm thử việc xem lịch sử đơn hàng của người dùng đã đăng nhập, xem chi tiết đơn và hủy đơn khi đơn đang ở trạng thái Processing. Khi hủy đơn, đơn hàng phải chuyển sang Cancelled và lưu lý do hủy.

Đối với admin, hệ thống kiểm thử quyền truy cập khu vực quản trị. Người dùng có vai trò customer khi truy cập /admin phải bị từ chối. Admin được kiểm thử các chức năng thêm, sửa, xóa sản phẩm; thêm, sửa, xóa người dùng; cập nhật trạng thái đơn hàng. Kết quả kiểm thử cho thấy các chức năng chính hoạt động đúng theo yêu cầu đặt ra.

## 6. Kết quả thực hiện

Sau quá trình phân tích, thiết kế, xây dựng và kiểm thử, đồ án đã hoàn thành một website bán hàng thời trang với các chức năng cốt lõi cho cả khách hàng và quản trị viên.

Về sản phẩm phần mềm, hệ thống đã xây dựng được giao diện mua hàng cho khách hàng. Người dùng có thể đăng ký, đăng nhập, xem danh sách sản phẩm, tìm kiếm, lọc sản phẩm, xem chi tiết sản phẩm, chọn size/màu/số lượng, thêm sản phẩm vào giỏ hàng, cập nhật giỏ hàng, checkout, thanh toán và theo dõi đơn hàng. Website hỗ trợ giỏ hàng cho cả khách vãng lai và người dùng đã đăng nhập, đồng thời có cơ chế hợp nhất giỏ hàng khi đăng nhập.

Hệ thống đã xây dựng được giao diện quản trị cho admin. Admin có thể quản lý tài khoản người dùng, phân quyền, quản lý sản phẩm, upload ảnh sản phẩm lên Cloudinary, cập nhật thông tin sản phẩm, xóa sản phẩm, xem danh sách đơn hàng, xem chi tiết đơn hàng và cập nhật trạng thái xử lý đơn. Các chức năng quản trị giúp cửa hàng theo dõi dữ liệu tập trung và xử lý nghiệp vụ bán hàng thuận tiện hơn so với cách làm thủ công.

Về frontend, website đã được xây dựng bằng React theo hướng component. Các màn hình được tổ chức rõ ràng, có route điều hướng bằng React Router DOM, quản lý trạng thái bằng Redux Toolkit và gọi API thông qua Axios. Giao diện sử dụng Tailwind CSS, hỗ trợ hiển thị sản phẩm, form đăng nhập/đăng ký, giỏ hàng, checkout, đơn hàng và layout admin.

Về backend, hệ thống đã xây dựng được các nhóm API chính gồm users, products, cart, checkout, orders, upload và admin. Backend sử dụng Express để tổ chức route, Mongoose để thao tác MongoDB, JWT để xác thực, middleware để phân quyền, bcryptjs để mã hóa mật khẩu, CORS để hỗ trợ giao tiếp frontend-backend và Cloudinary/Multer để upload hình ảnh.

Về cơ sở dữ liệu, hệ thống đã thiết kế và sử dụng các collection phù hợp với nghiệp vụ bán hàng thời trang gồm users, products, carts, checkouts, orders và subscribers. Dữ liệu được tổ chức theo từng nhóm nghiệp vụ, giúp hệ thống quản lý rõ ràng thông tin người dùng, sản phẩm, giỏ hàng, phiên thanh toán, đơn hàng và email đăng ký nhận tin.

Về thanh toán, hệ thống đã hỗ trợ nhiều lựa chọn gồm thanh toán khi nhận hàng, PayPal và ZaloPay. Quy trình checkout được tách riêng với order để phù hợp với thực tế thanh toán trực tuyến. Khi thanh toán hoàn tất, hệ thống có thể finalize checkout, tạo đơn hàng, cập nhật trạng thái thanh toán, trừ tồn kho và xóa giỏ hàng.

Về kiểm thử, đồ án đã kiểm thử các luồng nghiệp vụ chính gồm đăng ký, đăng nhập, xem/lọc sản phẩm, chi tiết sản phẩm, thêm vào giỏ hàng, cập nhật giỏ hàng, checkout, thanh toán, tạo đơn hàng, xem lịch sử đơn, hủy đơn và các thao tác quản trị. Kết quả kiểm thử cho thấy hệ thống đáp ứng được mục tiêu ban đầu ở mức chức năng cơ bản.

Kết quả nổi bật của đề tài là đã tạo ra được một sản phẩm web full-stack có tính thực tế, thể hiện được quy trình từ khảo sát, phân tích yêu cầu, thiết kế use case, thiết kế cơ sở dữ liệu, xây dựng frontend, xây dựng backend, tích hợp thanh toán, upload ảnh, xác thực người dùng, phân quyền admin và kiểm thử hệ thống.

## 7. Kết luận và hướng phát triển

Đề tài đã hoàn thành mục tiêu xây dựng một website bán hàng thời trang phục vụ nhu cầu mua sắm trực tuyến và quản trị cửa hàng. Sản phẩm đã đáp ứng được các nghiệp vụ cơ bản của một hệ thống thương mại điện tử như quản lý tài khoản, quản lý sản phẩm, giỏ hàng, checkout, thanh toán, tạo đơn hàng, theo dõi đơn hàng và quản lý đơn hàng.

Thông qua quá trình thực hiện, sinh viên đã vận dụng được kiến thức về phân tích thiết kế hệ thống, lập trình frontend, lập trình backend, thiết kế cơ sở dữ liệu NoSQL, xây dựng RESTful API, xác thực JWT, mã hóa mật khẩu, upload ảnh và tích hợp thanh toán. Đồ án cũng thể hiện được khả năng kết nối giữa lý thuyết và thực tế khi lấy bối cảnh từ hoạt động kinh doanh thời trang, khảo sát nhu cầu cửa hàng và khách hàng, từ đó xây dựng hệ thống phù hợp với các nghiệp vụ bán hàng trực tuyến.

Sản phẩm đã đạt được các kết quả quan trọng: giao diện khách hàng tương đối đầy đủ, giao diện admin phục vụ quản lý, backend API xử lý các nghiệp vụ chính, cơ sở dữ liệu được thiết kế theo từng collection rõ ràng, quy trình mua hàng được triển khai từ xem sản phẩm đến hoàn tất đơn hàng. Đây là nền tảng tốt để tiếp tục hoàn thiện thành một website thương mại điện tử có khả năng ứng dụng thực tế.

Tuy nhiên, hệ thống vẫn còn một số hạn chế. Website chủ yếu được triển khai và kiểm thử ở quy mô mô phỏng, chưa được đánh giá khả năng chịu tải trong môi trường có lượng truy cập lớn. Các chức năng nâng cao như đánh giá sản phẩm, bình luận sản phẩm, mã giảm giá, thống kê doanh thu, báo cáo bán hàng, email thông báo, quản lý kho nâng cao, quản lý đa chi nhánh và tích hợp vận chuyển tự động chưa được hoàn thiện. Ngoài ra, hệ thống cần tiếp tục tối ưu bảo mật, hiệu năng truy vấn, index cơ sở dữ liệu, xử lý đồng thời khi nhiều người đặt hàng cùng lúc và cải thiện trải nghiệm người dùng trên nhiều thiết bị.

Trong tương lai, đề tài có thể phát triển theo các hướng sau:

- Tối ưu hiệu suất hệ thống bằng caching, phân trang hiệu quả, index MongoDB, tối ưu API và triển khai trên nền tảng cloud.
- Bổ sung hệ thống mã giảm giá, chương trình khuyến mãi, voucher, freeship và quản lý chiến dịch bán hàng.
- Tích hợp đánh giá, bình luận sản phẩm và hình ảnh phản hồi từ khách hàng để tăng độ tin cậy khi mua sắm.
- Xây dựng hệ thống gợi ý sản phẩm thông minh dựa trên lịch sử xem, lịch sử mua, danh mục yêu thích hoặc hành vi người dùng.
- Mở rộng thanh toán với VNPay, Momo, ví điện tử nội địa và các cổng thanh toán quốc tế khác.
- Tích hợp API đơn vị vận chuyển để tự động tính phí ship, tạo vận đơn và theo dõi lộ trình giao hàng theo thời gian thực.
- Nâng cấp phân hệ admin với báo cáo doanh thu, thống kê đơn hàng, sản phẩm bán chạy, tồn kho, khách hàng tiềm năng và hiệu quả kinh doanh.
- Bổ sung quản lý kho đa chi nhánh, kiểm soát nhập/xuất hàng, cảnh báo tồn kho thấp và đồng bộ dữ liệu giữa cửa hàng online với cửa hàng offline.
- Cải thiện bảo mật bằng refresh token, giới hạn số lần đăng nhập sai, kiểm tra quyền chặt chẽ hơn, chống spam API và bảo vệ thông tin thanh toán.

Tổng kết lại, đồ án đã xây dựng được một website bán hàng thời trang có đầy đủ nền tảng chức năng cơ bản, phù hợp với mục tiêu đề tài và có khả năng mở rộng trong tương lai. Sản phẩm thể hiện được quá trình thực hiện đồ án từ khảo sát, phân tích, thiết kế đến triển khai và kiểm thử, đồng thời tạo cơ sở để tiếp tục phát triển thành một hệ thống thương mại điện tử hoàn thiện hơn.
