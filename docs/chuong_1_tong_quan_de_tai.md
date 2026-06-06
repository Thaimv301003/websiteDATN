# CHƯƠNG 1. TỔNG QUAN VỀ ĐỀ TÀI

**1.1 Lý do chọn đề tài**

Trong những năm gần đây, thương mại điện tử tại Việt Nam phát triển mạnh mẽ và trở thành một kênh mua bán quen thuộc đối với người tiêu dùng. Cùng với sự phổ biến của Internet, điện thoại thông minh, ví điện tử và các nền tảng mạng xã hội, thói quen mua sắm của khách hàng đã có nhiều thay đổi. Người mua không chỉ đến cửa hàng trực tiếp mà còn có xu hướng tìm kiếm sản phẩm, so sánh giá, xem hình ảnh, đọc thông tin mô tả và đặt hàng trực tuyến.

Thời trang là một trong những nhóm sản phẩm có nhu cầu tiêu dùng lớn và thường xuyên. Các mặt hàng như quần áo, phụ kiện, giày dép luôn thay đổi theo xu hướng, mùa vụ, độ tuổi và phong cách cá nhân. Điều này tạo ra nhiều cơ hội cho các cửa hàng thời trang phát triển kênh bán hàng online. Tuy nhiên, lĩnh vực này cũng có mức độ cạnh tranh cao, đòi hỏi cửa hàng phải có hệ thống giới thiệu sản phẩm rõ ràng, hình ảnh trực quan, thao tác mua hàng thuận tiện và khả năng quản lý đơn hàng hiệu quả.

Trong thực tế, nhiều cửa hàng nhỏ và vừa vẫn còn quản lý sản phẩm, đơn hàng hoặc khách hàng bằng phương pháp thủ công, qua tin nhắn mạng xã hội hoặc bảng tính đơn giản. Cách làm này dễ dẫn đến sai sót khi số lượng sản phẩm và đơn hàng tăng lên, ví dụ như nhầm lẫn tồn kho, thiếu thông tin khách hàng, khó theo dõi trạng thái đơn hàng hoặc mất nhiều thời gian khi cập nhật sản phẩm mới.

Từ thực trạng trên, việc xây dựng một website bán hàng thời trang là cần thiết. Website giúp cửa hàng số hóa quy trình bán hàng, quản lý dữ liệu tập trung, hỗ trợ khách hàng mua sắm thuận tiện hơn và giúp quản trị viên dễ dàng vận hành hệ thống. Vì vậy, em lựa chọn đề tài “Xây dựng website bán hàng thời trang Rabbit Store” nhằm áp dụng kiến thức đã học vào việc xây dựng một hệ thống thương mại điện tử có tính thực tế, bao gồm các chức năng như xem sản phẩm, tìm kiếm, lọc sản phẩm, giỏ hàng, thanh toán, quản lý đơn hàng và quản trị hệ thống.

**1.2 Mục tiêu của đề tài**

Mục tiêu tổng quát của đề tài là xây dựng một website bán hàng thời trang có thể đáp ứng các nghiệp vụ cơ bản của một cửa hàng trực tuyến. Hệ thống cần hỗ trợ khách hàng trong quá trình tìm kiếm, lựa chọn, đặt mua sản phẩm và hỗ trợ quản trị viên trong việc quản lý sản phẩm, người dùng và đơn hàng.

Các mục tiêu cụ thể của đề tài gồm:

- Xây dựng giao diện website bán hàng thời trang thân thiện, dễ sử dụng và phù hợp với nhu cầu mua sắm trực tuyến.
- Cho phép khách hàng đăng ký, đăng nhập, xem thông tin sản phẩm, tìm kiếm, lọc sản phẩm theo nhiều tiêu chí và xem chi tiết từng sản phẩm.
- Xây dựng chức năng giỏ hàng, cho phép khách hàng thêm sản phẩm, cập nhật số lượng, xóa sản phẩm và kiểm tra tổng tiền trước khi thanh toán.
- Xây dựng quy trình checkout và đặt hàng, lưu lại thông tin giao hàng, phương thức thanh toán, trạng thái thanh toán và trạng thái xử lý đơn hàng.
- Xây dựng chức năng quản lý tài khoản người dùng, phân quyền giữa khách hàng và quản trị viên.
- Xây dựng khu vực quản trị cho admin, hỗ trợ quản lý người dùng, quản lý sản phẩm, upload hình ảnh sản phẩm và quản lý đơn hàng.
- Thiết kế cơ sở dữ liệu phù hợp với nghiệp vụ bán hàng thời trang, bao gồm các thông tin về người dùng, sản phẩm, giỏ hàng, checkout và đơn hàng.
- Áp dụng mô hình client-server, sử dụng React cho frontend, Node.js/Express cho backend và MongoDB cho cơ sở dữ liệu.
- Đảm bảo các API quan trọng được xác thực bằng JWT, mật khẩu người dùng được mã hóa và các chức năng quản trị được kiểm tra quyền truy cập.

**1.3 Giới hạn và phạm vi**

Trong phạm vi đề tài, hệ thống tập trung xây dựng các chức năng cốt lõi của một website bán hàng thời trang. Đối tượng sử dụng chính của hệ thống gồm khách vãng lai, khách hàng đã đăng nhập và quản trị viên.

Đối với khách vãng lai, hệ thống cho phép xem trang chủ, xem danh sách sản phẩm, tìm kiếm, lọc sản phẩm, xem chi tiết sản phẩm và thêm sản phẩm vào giỏ hàng. Đối với khách hàng đã đăng nhập, hệ thống hỗ trợ thêm các chức năng như quản lý giỏ hàng, checkout, đặt hàng, xem lịch sử đơn hàng, xem chi tiết đơn hàng và hủy đơn hàng khi đơn còn ở trạng thái đang xử lý. Đối với quản trị viên, hệ thống cung cấp các chức năng quản lý người dùng, quản lý sản phẩm và quản lý đơn hàng.

Về mặt kỹ thuật, đề tài được triển khai dưới dạng ứng dụng web full-stack. Frontend được xây dựng bằng React, React Router, Redux Toolkit, Axios và Tailwind CSS. Backend được xây dựng bằng Node.js, Express, Mongoose và MongoDB. Hệ thống có sử dụng JWT để xác thực người dùng, bcryptjs để mã hóa mật khẩu, Cloudinary/Multer để hỗ trợ upload hình ảnh và tích hợp một số phương thức thanh toán trực tuyến.

Do giới hạn về thời gian và phạm vi đồ án, hệ thống chưa tập trung vào các chức năng nâng cao như gợi ý sản phẩm cá nhân hóa, chatbot chăm sóc khách hàng, hệ thống mã giảm giá phức tạp, tích hợp đơn vị vận chuyển tự động, thống kê doanh thu chuyên sâu, đánh giá sản phẩm hoặc bình luận sản phẩm. Các chức năng này có thể được bổ sung trong các phiên bản phát triển tiếp theo.

**1.4 Kết quả dự kiến đạt được**

Sau khi hoàn thành đề tài, hệ thống dự kiến đạt được các kết quả sau:

- Xây dựng được một website bán hàng thời trang có giao diện rõ ràng, hỗ trợ người dùng xem sản phẩm, tìm kiếm, lọc sản phẩm và xem chi tiết sản phẩm.
- Xây dựng được chức năng đăng ký, đăng nhập, xác thực người dùng và phân quyền giữa khách hàng với quản trị viên.
- Xây dựng được chức năng giỏ hàng, cho phép thêm sản phẩm theo size, màu sắc, số lượng, cập nhật số lượng và xóa sản phẩm khỏi giỏ hàng.
- Xây dựng được quy trình checkout và đặt hàng, lưu trữ thông tin giao hàng, phương thức thanh toán, tổng tiền và trạng thái đơn hàng.
- Xây dựng được khu vực quản trị để admin quản lý người dùng, sản phẩm và đơn hàng.
- Thiết kế được cơ sở dữ liệu MongoDB gồm các collection chính như users, products, carts, checkouts, orders và subscribers.
- Xây dựng được backend API phục vụ các nghiệp vụ chính của hệ thống, có kiểm tra dữ liệu đầu vào và bảo vệ các route yêu cầu đăng nhập.
- Vận dụng được các công nghệ đã học và tìm hiểu như React, Redux Toolkit, Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs, Cloudinary và các thư viện hỗ trợ thanh toán.
- Hoàn thiện được sản phẩm ở mức có thể chạy thử, kiểm thử các luồng nghiệp vụ chính và làm cơ sở để phát triển thêm các chức năng nâng cao trong tương lai.

Nhìn chung, kết quả dự kiến của đề tài không chỉ là một website có thể sử dụng cho hoạt động bán hàng thời trang cơ bản, mà còn là sản phẩm thể hiện quá trình phân tích, thiết kế, xây dựng và kiểm thử một hệ thống web full-stack theo hướng thực tế.
