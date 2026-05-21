from __future__ import annotations

import html
import os
import zipfile
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "docs" / "Bao_cao_DATN_RabbitStore.docx"


def esc(text: object) -> str:
    return html.escape(str(text), quote=False)


def paragraph(text: str = "", style: str | None = None, align: str | None = None) -> str:
    props = []
    if style:
        props.append(f'<w:pStyle w:val="{style}"/>')
    if align:
        props.append(f'<w:jc w:val="{align}"/>')
    ppr = f"<w:pPr>{''.join(props)}</w:pPr>" if props else ""
    if not text:
        return f"<w:p>{ppr}</w:p>"
    return f"<w:p>{ppr}<w:r><w:t xml:space=\"preserve\">{esc(text)}</w:t></w:r></w:p>"


def bullet(text: str) -> str:
    return (
        "<w:p><w:pPr><w:pStyle w:val=\"ListParagraph\"/>"
        "<w:ind w:left=\"720\" w:hanging=\"360\"/></w:pPr>"
        f"<w:r><w:t xml:space=\"preserve\">• {esc(text)}</w:t></w:r></w:p>"
    )


def page_break() -> str:
    return '<w:p><w:r><w:br w:type="page"/></w:r></w:p>'


def table(rows: list[list[str]]) -> str:
    cells = []
    for row in rows:
        row_xml = []
        for value in row:
            row_xml.append(
                "<w:tc><w:tcPr><w:tcW w:w=\"2400\" w:type=\"dxa\"/></w:tcPr>"
                f"{paragraph(value)}</w:tc>"
            )
        cells.append(f"<w:tr>{''.join(row_xml)}</w:tr>")
    return (
        "<w:tbl><w:tblPr><w:tblW w:w=\"0\" w:type=\"auto\"/>"
        "<w:tblBorders>"
        "<w:top w:val=\"single\" w:sz=\"6\"/><w:left w:val=\"single\" w:sz=\"6\"/>"
        "<w:bottom w:val=\"single\" w:sz=\"6\"/><w:right w:val=\"single\" w:sz=\"6\"/>"
        "<w:insideH w:val=\"single\" w:sz=\"6\"/><w:insideV w:val=\"single\" w:sz=\"6\"/>"
        "</w:tblBorders></w:tblPr>"
        f"{''.join(cells)}</w:tbl>"
    )


def page(title: str, body: list[str], bullets: list[str] | None = None, rows: list[list[str]] | None = None) -> str:
    heading_style = "Heading2" if title[:1].isdigit() and "." in title[:4] else "Heading1"
    parts = [paragraph(title, heading_style)]
    for item in body:
        if item == "":
            parts.append(paragraph())
        else:
            parts.append(paragraph(item))
    if bullets:
        for item in bullets:
            parts.append(bullet(item))
    if rows:
        parts.append(table(rows))
    parts.append(page_break())
    return "".join(parts)


def repeated_analysis(topic: str, focus: str) -> list[str]:
    return [
        f"{topic} được xây dựng dựa trên yêu cầu của một website thương mại điện tử thời trang, nơi khách hàng có thể tìm kiếm sản phẩm, thêm vào giỏ hàng, thanh toán và theo dõi đơn hàng. {focus}",
        "Hệ thống được chia thành hai phần chính: frontend React phục vụ giao diện người dùng và backend Express cung cấp API, kiểm tra dữ liệu, xác thực JWT và thao tác với MongoDB thông qua Mongoose.",
        "Cách tổ chức này giúp tách trách nhiệm rõ ràng. Giao diện tập trung vào trải nghiệm sử dụng, quản lý trạng thái và điều hướng, trong khi backend chịu trách nhiệm bảo vệ dữ liệu, xử lý nghiệp vụ và chuẩn hóa phản hồi cho client.",
        "Các chức năng được triển khai theo hướng thực tế: tài khoản có phân quyền customer/admin, giỏ hàng hỗ trợ khách vãng lai, sản phẩm có thuộc tính size, màu, tồn kho, giá giảm, hình ảnh và thống kê bán ra.",
        "Trong quá trình phát triển, nhóm chức năng thanh toán và đơn hàng được xem là trọng tâm vì liên quan trực tiếp đến tính đúng đắn của dữ liệu tồn kho, trạng thái thanh toán và lịch sử mua hàng của người dùng.",
    ]


pages: list[str] = []

pages.append("".join([
    paragraph("TRƯỜNG ĐẠI HỌC/CƠ SỞ ĐÀO TẠO", align="center"),
    paragraph("KHOA CÔNG NGHỆ THÔNG TIN", align="center"),
    paragraph(),
    paragraph("BÁO CÁO ĐỒ ÁN TỐT NGHIỆP", "Title", "center"),
    paragraph("XÂY DỰNG WEBSITE BÁN HÀNG THỜI TRANG RABBIT STORE", "Title", "center"),
    paragraph(),
    paragraph("Sinh viên thực hiện: ................................", align="center"),
    paragraph("Giảng viên hướng dẫn: ..............................", align="center"),
    paragraph("Chuyên ngành: Công nghệ phần mềm", align="center"),
    paragraph("Năm thực hiện: 2026", align="center"),
    page_break(),
]))

pages.append(page("Phiếu Nhận Xét Và Thông Tin Đề Tài", [
    "Tên đề tài: Xây dựng website bán hàng thời trang Rabbit Store.",
    "Mục tiêu: phân tích, thiết kế và triển khai một hệ thống thương mại điện tử có đầy đủ chức năng mua hàng cơ bản, quản trị sản phẩm, quản trị người dùng, quản trị đơn hàng và tích hợp thanh toán trực tuyến.",
    "Phạm vi: hệ thống phục vụ khách hàng mua sản phẩm thời trang và quản trị viên vận hành cửa hàng. Báo cáo tập trung vào phân tích nghiệp vụ, thiết kế dữ liệu, thiết kế API, cài đặt frontend/backend và kiểm thử chức năng.",
    "Sản phẩm bàn giao: mã nguồn project, cơ sở dữ liệu MongoDB, tài liệu báo cáo, hướng dẫn cài đặt và vận hành.",
]))

pages.append(page("Lời Cảm Ơn", [
    "Em xin gửi lời cảm ơn đến thầy cô đã hướng dẫn, góp ý và hỗ trợ trong quá trình thực hiện đồ án. Những góp ý về phân tích yêu cầu, thiết kế dữ liệu và tổ chức mã nguồn là cơ sở quan trọng để hoàn thiện hệ thống.",
    "Em cũng xin cảm ơn gia đình, bạn bè và các tài liệu kỹ thuật đã hỗ trợ trong quá trình tìm hiểu React, Redux Toolkit, Express, MongoDB, JWT và các cổng thanh toán như PayPal, ZaloPay.",
    "Do thời gian và kinh nghiệm còn hạn chế, báo cáo khó tránh khỏi thiếu sót. Em mong nhận được góp ý để tiếp tục hoàn thiện sản phẩm trong các phiên bản sau.",
]))

pages.append(page("Tóm Tắt Đề Tài", [
    "Rabbit Store là website bán hàng thời trang được xây dựng theo mô hình client-server. Frontend dùng React, React Router, Redux Toolkit, Tailwind CSS và Axios. Backend dùng Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs, Cloudinary, PayPal và ZaloPay.",
    "Hệ thống cung cấp các chức năng chính gồm đăng ký, đăng nhập, cập nhật hồ sơ, xem danh sách sản phẩm, lọc theo danh mục, giới tính, kích thước, màu sắc, thương hiệu, chất liệu, khoảng giá, sắp xếp, xem chi tiết sản phẩm, thêm vào giỏ hàng, hợp nhất giỏ hàng khách khi đăng nhập, checkout, thanh toán COD/PayPal/ZaloPay và quản lý đơn hàng.",
    "Đối với quản trị viên, hệ thống có các màn hình quản lý người dùng, sản phẩm và đơn hàng. Backend bảo vệ các API quản trị bằng middleware xác thực và kiểm tra vai trò admin.",
]))

pages.append(page("Mục Lục Dự Kiến", [
    "Chương 1. Tổng quan đề tài",
    "Chương 2. Cơ sở lý thuyết và công nghệ",
    "Chương 3. Phân tích thiết kế và xây dựng cơ sở dữ liệu",
    "Chương 4. Xây dựng website và kiểm thử",
    "Phụ lục. API, cấu trúc thư mục và trích đoạn mã nguồn",
]))

chapters = [
    ("Chương 1. Tổng Quan Về Đề Tài", "Đề tài được lựa chọn vì thương mại điện tử là mô hình phổ biến, có nhiều nghiệp vụ sát thực tế và phù hợp để thể hiện năng lực xây dựng ứng dụng web full-stack."),
    ("1.1 Lý Do Chọn Đề Tài", "Website bán hàng thời trang có các yêu cầu điển hình như quản lý sản phẩm nhiều biến thể, giỏ hàng, thanh toán, đơn hàng và phân quyền quản trị."),
    ("1.2 Mục Tiêu Nghiên Cứu", "Mục tiêu là tạo ra ứng dụng hoạt động được, có giao diện thân thiện, API rõ ràng, lưu trữ dữ liệu ổn định và có thể mở rộng thêm tính năng."),
    ("1.3 Đối Tượng Và Phạm Vi", "Đối tượng sử dụng gồm khách vãng lai, khách hàng đã đăng nhập và quản trị viên. Phạm vi tập trung vào luồng mua hàng và vận hành cửa hàng online."),
    ("1.4 Phương Pháp Thực Hiện", "Quá trình thực hiện đi từ khảo sát nghiệp vụ, phân tích yêu cầu, thiết kế dữ liệu, xây dựng backend, xây dựng frontend, kiểm thử và hoàn thiện báo cáo."),
    ("1.5 Bố Cục Báo Cáo", "Báo cáo được tổ chức thành bốn chương chính gồm tổng quan đề tài, cơ sở lý thuyết và công nghệ, phân tích thiết kế cơ sở dữ liệu, xây dựng website và kiểm thử."),
    ("Chương 2. Cơ Sở Lý Thuyết Và Công Nghệ", "Các công nghệ được chọn đều phổ biến trong phát triển web hiện đại và phù hợp với kiến trúc JavaScript full-stack."),
    ("2.1 React Và Component UI", "React hỗ trợ xây dựng giao diện theo component, giúp tái sử dụng các phần như Navbar, ProductGrid, CartDrawer, Checkout và AdminLayout."),
    ("2.2 Redux Toolkit", "Redux Toolkit quản lý trạng thái tập trung cho auth, products, cart, checkout, orders và các module admin."),
    ("2.3 Node.js Và Express", "Express đảm nhiệm định tuyến API, middleware, đọc JSON body, cấu hình CORS và kết nối các route chức năng."),
    ("2.4 MongoDB Và Mongoose", "MongoDB lưu trữ dữ liệu dạng document, còn Mongoose định nghĩa schema, validation, relationship thông qua ObjectId và timestamp."),
    ("2.5 JWT Và Bảo Mật", "JWT được dùng cho xác thực stateless. Middleware protect đọc Bearer token, verify bằng JWT_SECRET và gắn user vào request."),
    ("2.6 Thanh Toán Điện Tử", "Hệ thống hỗ trợ COD, PayPal và ZaloPay. ZaloPay dùng chữ ký HMAC SHA256 để tạo yêu cầu và xác thực callback."),
    ("2.7 Vite, Tailwind CSS Và Axios", "Vite hỗ trợ môi trường phát triển nhanh, Tailwind CSS giúp xây dựng giao diện bằng utility class, còn Axios chuẩn hóa cách frontend gọi API."),
    ("2.8 Công Cụ Và Thư Viện Hỗ Trợ", "Dự án còn dùng bcryptjs để băm mật khẩu, cors để cho phép frontend/backend giao tiếp, dotenv để quản lý biến môi trường, multer và Cloudinary cho upload hình ảnh."),
    ("Chương 3. Phân Tích Thiết Kế Và Xây Dựng Cơ Sở Dữ Liệu", "Chương này trình bày bài toán nghiệp vụ, yêu cầu chức năng, kiến trúc tổng thể, thiết kế module, thiết kế luồng xử lý và mô hình cơ sở dữ liệu."),
    ("3.1 Khảo Sát Bài Toán", "Cửa hàng cần kênh bán hàng giúp khách hàng xem sản phẩm, đặt mua nhanh và giúp quản trị viên cập nhật dữ liệu vận hành."),
    ("3.2 Tác Nhân Sử Dụng Hệ Thống", "Khách vãng lai có thể xem và thêm sản phẩm vào giỏ, khách đăng nhập có thể checkout và theo dõi đơn, admin quản lý dữ liệu hệ thống."),
    ("3.3 Yêu Cầu Chức Năng Khách Hàng", "Khách hàng cần đăng ký, đăng nhập, xem sản phẩm, lọc, tìm kiếm, xem chi tiết, quản lý giỏ hàng, thanh toán và xem lịch sử đơn hàng."),
    ("3.4 Yêu Cầu Chức Năng Quản Trị Viên", "Admin cần quản lý người dùng, tạo-sửa-xóa sản phẩm, xem danh sách đơn, cập nhật trạng thái, hủy đơn và theo dõi chi tiết đơn hàng."),
    ("3.5 Yêu Cầu Phi Chức Năng", "Hệ thống cần dễ sử dụng, phản hồi JSON nhất quán, phân quyền rõ ràng, kiểm tra dữ liệu đầu vào và có khả năng triển khai trên môi trường cloud."),
    ("3.6 Thiết Kế Kiến Trúc Tổng Thể", "Frontend React chạy trên Vite, backend Express chạy độc lập, cơ sở dữ liệu MongoDB lưu users, products, carts, checkouts, orders và subscribers."),
    ("3.7 Thiết Kế Module Frontend", "Frontend được chia theo pages, components và redux slices. Cách chia này giúp tách màn hình, thành phần dùng lại và logic lấy dữ liệu."),
    ("3.8 Thiết Kế Module Backend", "Backend tổ chức theo routes, models, middleware và config. server.js cấu hình route /api/users, /api/products, /api/cart, /api/checkout, /api/orders và các route admin."),
    ("3.9 Thiết Kế Cơ Sở Dữ Liệu", "Các model chính gồm User, Product, Cart, Checkout, Order và Subscriber. Product là trung tâm cho luồng mua hàng và quản lý tồn kho."),
    ("3.10 Thiết Kế Luồng Xác Thực", "Sau đăng nhập hoặc đăng ký, backend tạo JWT chứa id và role. Frontend lưu token và gửi Authorization Bearer khi gọi API cần bảo vệ."),
    ("3.11 Thiết Kế Luồng Giỏ Hàng", "Giỏ hàng hỗ trợ guestId và userId. Khi người dùng đăng nhập, API /api/cart/merge hợp nhất giỏ khách vào giỏ người dùng."),
    ("3.12 Thiết Kế Luồng Checkout Và Đơn Hàng", "Checkout tạo phiên thanh toán, lưu shippingAddress, paymentMethod, paymentStatus và totalPrice, sau đó finalize để tạo Order và xóa giỏ hàng."),
    ("Chương 4. Xây Dựng Website Và Kiểm Thử", "Chương này trình bày quá trình cài đặt website dựa trên mã nguồn hiện tại, sau đó mô tả các kịch bản kiểm thử chính."),
    ("4.1 Xây Dựng Backend", "Backend sử dụng Express 5.1.0, Mongoose 8.18.0, jsonwebtoken, bcryptjs, cors, dotenv, multer, cloudinary và crypto-js."),
    ("4.2 Xây Dựng Frontend", "Frontend sử dụng React 19, React Router DOM 7, Redux Toolkit, Axios, Tailwind CSS 4, Sonner và PayPal React SDK."),
    ("4.3 Xây Dựng Model User", "User gồm name, email, password và role. Password được hash bằng bcryptjs trong pre-save middleware."),
    ("4.4 Xây Dựng Model Product", "Product gồm tên, mô tả, giá, giá giảm, tồn kho, SKU, category, brand, sizes, colors, collections, gender, images, rating và totalSold."),
    ("4.5 Xây Dựng Model Cart, Checkout Và Order", "Cart lưu dữ liệu giỏ hàng, Checkout lưu phiên thanh toán, Order lưu đơn hàng chính thức và trạng thái xử lý đơn."),
    ("4.6 Xây Dựng API Sản Phẩm", "GET /api/products hỗ trợ lọc theo collection, category, material, brand, size, color, gender, khoảng giá, search, sortBy và phân trang."),
    ("4.7 Xây Dựng API Giỏ Hàng Và Checkout", "API giỏ hàng gồm thêm, sửa số lượng, xóa, lấy giỏ hàng và merge; API checkout gồm tạo checkout, cập nhật paid, finalize và tích hợp ZaloPay."),
    ("4.8 Xây Dựng Chức Năng Quản Trị", "Admin users hỗ trợ CRUD người dùng, admin products hỗ trợ CRUD sản phẩm, admin orders hỗ trợ vận hành đơn hàng."),
    ("4.9 Xây Dựng Giao Diện Website", "Các màn hình chính gồm Home, CollectionPage, ProductDetails, CartDrawer, Checkout, OrderConfirmation, MyOrderPage, Profile và các màn hình quản trị."),
    ("4.10 Kiểm Thử Đăng Ký Đăng Nhập", "Các trường hợp gồm email trùng, mật khẩu ngắn, mật khẩu chứa ký tự không hợp lệ, đăng nhập sai và đăng nhập đúng."),
    ("4.11 Kiểm Thử Danh Sách Sản Phẩm", "Kiểm tra lọc theo giới tính, danh mục, size, màu, giá, thương hiệu, chất liệu, tìm kiếm theo tên và phân trang."),
    ("4.12 Kiểm Thử Giỏ Hàng", "Kiểm tra thêm sản phẩm đúng size/màu, cập nhật số lượng, xóa sản phẩm, vượt tồn kho, sản phẩm hết hàng và merge guest cart."),
    ("4.13 Kiểm Thử Checkout Và Thanh Toán", "Kiểm tra giỏ hàng rỗng, chưa đăng nhập, thiếu địa chỉ, sai số điện thoại, COD, PayPal, ZaloPay và finalize tạo order."),
    ("4.14 Kiểm Thử Chức Năng Admin", "Kiểm tra user customer không vào được /admin, admin tạo/sửa/xóa sản phẩm, cập nhật trạng thái đơn và hủy đơn có lý do."),
    ("4.15 Đánh Giá, Kết Luận Và Hướng Phát Triển", "Hệ thống đáp ứng phần lớn nghiệp vụ thương mại điện tử cơ bản; có thể phát triển thêm đánh giá sản phẩm, mã giảm giá, phí vận chuyển động, thông báo email và dashboard doanh thu."),
]

skip_pages = {
}

for title, focus in chapters:
    if title in skip_pages:
        continue
    pages.append(page(title, repeated_analysis(title, focus)))

pages.append(page("Bảng Tổng Hợp API Chính", [
    "Bảng dưới đây tóm tắt các nhóm API quan trọng trong backend. Các API private yêu cầu Authorization Bearer token; các API admin yêu cầu thêm role admin.",
], rows=[
    ["Nhóm", "Endpoint", "Mục đích"],
    ["Users", "POST /api/users/register", "Đăng ký tài khoản"],
    ["Users", "POST /api/users/login", "Đăng nhập và nhận JWT"],
    ["Products", "GET /api/products", "Lọc, tìm kiếm, phân trang sản phẩm"],
    ["Cart", "POST /api/cart", "Thêm sản phẩm vào giỏ"],
    ["Cart", "POST /api/cart/merge", "Hợp nhất giỏ khách vào user"],
    ["Checkout", "POST /api/checkout/:id/finalize", "Tạo đơn hàng từ checkout"],
    ["Admin", "PUT /api/admin/orders/:id", "Cập nhật trạng thái đơn"],
]))

pages.append(page("Bảng Thiết Kế Dữ Liệu", [
    "Thiết kế dữ liệu sử dụng document trong MongoDB. Một số trường được nhúng trực tiếp trong giỏ hàng, checkout và order để lưu lại thông tin tại thời điểm mua.",
], rows=[
    ["Collection", "Trường chính", "Vai trò"],
    ["users", "name, email, password, role", "Quản lý tài khoản và phân quyền"],
    ["products", "name, price, sku, sizes, colors, countInStock", "Quản lý sản phẩm"],
    ["carts", "user, guestId, products, totalPrice", "Lưu giỏ hàng hiện tại"],
    ["checkouts", "checkoutItems, paymentStatus, isFinalized", "Lưu phiên thanh toán"],
    ["orders", "orderItems, status, isPaid, isDelivered", "Lưu đơn hàng chính thức"],
]))

pages.append(page("Phụ Lục Cấu Trúc Thư Mục", [
    "Cấu trúc mã nguồn hiện tại được tổ chức theo hai thư mục lớn là backend và frontend.",
], bullets=[
    "backend/server.js: cấu hình Express, CORS, JSON parser, kết nối database và mount routes.",
    "backend/models: chứa các schema Mongoose cho User, Product, Cart, Checkout, Order và Subscriber.",
    "backend/routes: chứa API theo từng nhóm nghiệp vụ như users, products, cart, checkout, orders và admin.",
    "backend/middleware/authMiddleware.js: xác thực JWT và kiểm tra quyền admin.",
    "frontend/src/pages: chứa các trang chính của người dùng và admin.",
    "frontend/src/components: chứa component layout, common, product, cart và admin.",
    "frontend/src/redux/slices: chứa logic async thunk và state cho từng module.",
]))

pages.append(page("Phụ Lục Trích Đoạn Mã Nguồn Quan Trọng", [
    "Một số điểm cài đặt nổi bật trong mã nguồn:",
], bullets=[
    "User schema dùng pre-save middleware để hash password bằng bcryptjs trước khi lưu.",
    "authMiddleware verify JWT bằng JWT_SECRET, sau đó nạp user từ MongoDB và loại bỏ password.",
    "productRoutes xử lý nhiều bộ lọc bằng query parameter và trả kèm metadata phân trang.",
    "cartRoutes tự động kiểm tra size, color và countInStock trước khi thêm hoặc cập nhật giỏ hàng.",
    "checkoutRoutes finalize checkout bằng cách trừ tồn kho, tạo Order, đánh dấu checkout đã hoàn tất và xóa cart.",
    "adminOrderRoutes tăng totalSold khi đơn hàng chuyển sang Delivered.",
]))

pages.append(page("Tài Liệu Tham Khảo", [
    "React Documentation.",
    "Redux Toolkit Documentation.",
    "Express.js Documentation.",
    "Mongoose Documentation.",
    "MongoDB Manual.",
    "JSON Web Token Introduction.",
    "PayPal React SDK Documentation.",
    "ZaloPay Sandbox API Documentation.",
]))

document_xml = f'''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    {''.join(pages)}
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="708" w:footer="708" w:gutter="0"/>
    </w:sectPr>
  </w:body>
</w:document>
'''

styles_xml = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal">
    <w:name w:val="Normal"/>
    <w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman"/><w:sz w:val="26"/></w:rPr>
    <w:pPr><w:spacing w:after="120" w:line="360" w:lineRule="auto"/><w:jc w:val="both"/></w:pPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Title">
    <w:name w:val="Title"/>
    <w:basedOn w:val="Normal"/>
    <w:rPr><w:b/><w:sz w:val="36"/></w:rPr>
    <w:pPr><w:spacing w:after="240"/><w:jc w:val="center"/></w:pPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading1">
    <w:name w:val="heading 1"/>
    <w:basedOn w:val="Normal"/>
    <w:rPr><w:b/><w:sz w:val="32"/></w:rPr>
    <w:pPr><w:spacing w:before="240" w:after="180"/><w:outlineLvl w:val="0"/></w:pPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading2">
    <w:name w:val="heading 2"/>
    <w:basedOn w:val="Normal"/>
    <w:rPr><w:b/><w:sz w:val="28"/></w:rPr>
    <w:pPr><w:spacing w:before="180" w:after="120"/><w:outlineLvl w:val="1"/></w:pPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="ListParagraph">
    <w:name w:val="List Paragraph"/>
    <w:basedOn w:val="Normal"/>
  </w:style>
</w:styles>
'''

content_types = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
</Types>
'''

rels = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>
'''

doc_rels = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>
'''


def main() -> None:
    OUT.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(OUT, "w", zipfile.ZIP_DEFLATED) as docx:
        docx.writestr("[Content_Types].xml", content_types)
        docx.writestr("_rels/.rels", rels)
        docx.writestr("word/_rels/document.xml.rels", doc_rels)
        docx.writestr("word/document.xml", document_xml)
        docx.writestr("word/styles.xml", styles_xml)
    print(OUT)


if __name__ == "__main__":
    main()
