from __future__ import annotations

import html
import zipfile
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "docs" / "Bao_cao_DATN_DienMayHuaQuei.docx"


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
    return f'<w:p>{ppr}<w:r><w:t xml:space="preserve">{esc(text)}</w:t></w:r></w:p>'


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


def section_text(topic: str, focus: str) -> list[str]:
    return [
        f"{topic} được xây dựng dựa trên yêu cầu thực tế của website bán hàng điện máy cho Cửa hàng Điện máy HuaQuei, nơi khách hàng có thể tìm kiếm thiết bị theo model/SKU, xem thông số kỹ thuật, chọn phiên bản, yêu cầu lắp đặt tận nơi, thanh toán trực tuyến và theo dõi đơn hàng. {focus}",
        "Hệ thống được tổ chức theo mô hình client-server tách biệt: frontend React phục vụ giao diện người dùng và quản trị, backend Node.js/Express cung cấp RESTful API và Socket.io thời gian thực, dữ liệu lưu trữ trên MongoDB thông qua Mongoose.",
        "Thiết kế dữ liệu điện máy hỗ trợ các thuộc tính đặc thù như thời hạn bảo hành chính hãng (warrantyMonths), xuất xứ (origin), mã model (modelCode), danh sách phiên bản (variants), bảng thông số kỹ thuật động (specifications) và tùy chọn lắp đặt tại nhà (needInstallation).",
    ]


pages: list[str] = []

pages.append("".join([
    paragraph("TRƯỜNG ĐẠI HỌC / CƠ SỞ ĐÀO TẠO", align="center"),
    paragraph("KHOA CÔNG NGHỆ THÔNG TIN", align="center"),
    paragraph(),
    paragraph("BÁO CÁO ĐỒ ÁN TỐT NGHIỆP", "Title", "center"),
    paragraph("PHÂN TÍCH THIẾT KẾ VÀ XÂY DỰNG WEBSITE BÁN HÀNG ĐIỆN MÁY CHO CỬA HÀNG ĐIỆN MÁY HUAQUEI", "Title", "center"),
    paragraph(),
    paragraph("Sinh viên thực hiện: ................................", align="center"),
    paragraph("Giảng viên hướng dẫn: ..............................", align="center"),
    paragraph("Chuyên ngành: Công nghệ phần mềm", align="center"),
    paragraph("Năm thực hiện: 2026", align="center"),
    page_break(),
]))

pages.append(page("Tóm Tắt Đề Tài", [
    "Website Điện máy HuaQuei là hệ thống thương mại điện tử bán lẻ các thiết bị điện tử - điện lạnh - gia dụng gồm 6 nhóm sản phẩm chính: Tivi, Tủ lạnh, Máy giặt, Điều hòa, Gia dụng và Âm thanh.",
    "Frontend sử dụng React 19, Vite 7, React Router DOM v7, Redux Toolkit, Axios và Tailwind CSS v4. Backend sử dụng Node.js, Express 5, MongoDB, Mongoose 8, JWT, bcryptjs, Cloudinary, Socket.io 4 và tích hợp 4 phương thức thanh toán: COD, PayPal, ZaloPay và VietQR (SePay).",
    "Hệ thống hỗ trợ đầy đủ luồng mua sắm cho khách vãng lai/khách hàng (giỏ hàng guest merge, kiểm tra tồn kho, tùy chọn lắp đặt tận nơi, đánh giá sản phẩm sau khi nhận hàng, chat trực tuyến với cửa hàng) và phân hệ quản trị toàn diện cho Admin.",
]))

chapters = [
    ("Chương 1. Tổng Quan Về Đề Tài", "Đề tài giải quyết bài toán số hóa hoạt động kinh doanh thiết bị điện máy tại Cửa hàng Điện máy HuaQuei, giúp chuẩn hóa quản lý tồn kho, thông số kỹ thuật, bảo hành và xử lý đơn hàng trực tuyến."),
    ("1.1 Lý Do Chọn Đề Tài", "Ngành hàng điện máy có giá trị đơn hàng cao và nhiều thông số kỹ thuật phức tạp, đòi hỏi hệ thống bán hàng trực tuyến minh bạch thông số, bảo hành và hỗ trợ tư vấn trực tiếp."),
    ("1.2 Mục Tiêu Và Phạm Vi", "Xây dựng website hoàn chỉnh cho khách vãng lai, khách hàng đăng nhập và quản trị viên trên 6 nhóm sản phẩm điện máy từ 8 thương hiệu lớn."),
    ("Chương 2. Cơ Sở Lý Thuyết Và Công Nghệ", "Trình bày nền tảng thương mại điện tử, mô hình client-server, RESTful API, WebSocket (Socket.io), bảo mật JWT/bcryptjs, NoSQL MongoDB và thanh toán trực tuyến."),
    ("2.1 Kiến Trúc Frontend Và Backend", "Frontend dùng React 19 + Redux Toolkit (9 slices); Backend dùng Express 5 + Mongoose 8 + Socket.io 4 có xác thực JWT."),
    ("2.2 Cơ Sở Dữ Liệu MongoDB Cho Điện Máy", "Cơ sở dữ liệu gồm 7 collections: users, products, carts, checkouts, orders, chats và subscribers."),
    ("Chương 3. Phân Tích Thiết Kế Hệ Thống", "Khảo sát hiện trạng tại Cửa hàng Điện máy HuaQuei, xây dựng biểu đồ Use Case tổng quát, Use Case quản trị và đặc tả chi tiết cơ sở dữ liệu."),
    ("3.1 Thiết Kế Bảo Mật Và Toàn Vẹn Dữ Liệu", "Backend tính toán lại giá từ DB khi tạo giỏ hàng và checkout, kiểm tra quyền sở hữu tài nguyên, hoàn trả tồn kho khi hủy đơn và chống cộng dồn totalSold."),
    ("Chương 4. Xây Dựng Website Và Kiểm Thử", "Mô tả giao diện storefront, trang chi tiết có bảng thông số kỹ thuật và bảo hành, luồng thanh toán VietQR/SePay, ZaloPay, PayPal, COD, Admin Chat và kết quả kiểm thử 9 kịch bản trọng tâm."),
]

for title, focus in chapters:
    pages.append(page(title, section_text(title, focus)))

pages.append(page("Bảng Tổng Hợp API Chính", [
    "Các API private yêu cầu header Authorization: Bearer <token>; các API quản trị yêu cầu thêm vai trò admin.",
], rows=[
    ["Nhóm", "Endpoint", "Mục đích"],
    ["Users", "POST /api/users/login", "Đăng nhập và cấp JWT"],
    ["Products", "GET /api/products", "Lọc theo danh mục, hãng, bảo hành, màu, giá"],
    ["Cart", "POST /api/cart/merge", "Hợp nhất giỏ khách vào giỏ user"],
    ["Checkout", "POST /api/checkout", "Tạo phiên thanh toán và kiểm tra giá từ DB"],
    ["VietQR", "POST /api/checkout/sepay/webhook", "Nhận webhook SePay và tự động tạo Order"],
    ["Orders", "POST /api/orders/:id/cancel", "Hủy đơn Processing và hoàn tồn kho"],
    ["Chat", "GET /api/chat/admin/rooms", "Lấy danh sách phòng chat hỗ trợ khách hàng"],
]))

pages.append(page("Bảng Thiết Kế 7 Collections MongoDB", [
    "Thiết kế dữ liệu sử dụng document trong MongoDB giúp lưu trữ linh hoạt thông số kỹ thuật và chi tiết giao dịch.",
], rows=[
    ["Collection", "Trường chính", "Vai trò"],
    ["users", "name, email, password, role", "Tài khoản và phân quyền"],
    ["products", "name, sku, brand, variants, warrantyMonths, specifications", "Danh mục sản phẩm điện máy"],
    ["carts", "user, guestId, products, totalPrice", "Lưu giỏ hàng hiện tại"],
    ["checkouts", "checkoutItems, needInstallation, paymentStatus, isFinalized", "Phiên thanh toán tạm"],
    ["orders", "orderItems, needInstallation, status, paymentDetails", "Đơn hàng chính thức"],
    ["chats", "user, userName, messages, unreadByAdmin, unreadByUser", "Lịch sử chat trực tuyến"],
    ["subscribers", "email, subscribedAt", "Email nhận tin khuyến mãi"],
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
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.relationships+xml"/>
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
