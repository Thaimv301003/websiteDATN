# BIỂU ĐỒ USE CASE TỔNG QUÁT

Biểu đồ use case tổng quát của website bán hàng thời trang Rabbit Store:

```mermaid
flowchart LR
    guest["Khách vãng lai"]
    customer["Khách hàng"]
    admin["Quản trị viên"]
    payment["Cổng thanh toán"]

    subgraph system["Hệ thống Rabbit Store"]
        UC1["Xem trang chủ"]
        UC2["Xem danh sách sản phẩm"]
        UC3["Tìm kiếm, lọc, sắp xếp sản phẩm"]
        UC4["Xem chi tiết sản phẩm"]
        UC5["Đăng ký tài khoản"]
        UC6["Đăng nhập"]
        UC7["Quản lý giỏ hàng"]
        UC8["Hợp nhất giỏ hàng"]
        UC9["Quản lý thông tin cá nhân"]
        UC10["Checkout"]
        UC11["Thanh toán đơn hàng"]
        UC12["Tạo đơn hàng"]
        UC13["Xem lịch sử đơn hàng"]
        UC14["Xem chi tiết đơn hàng"]
        UC15["Hủy đơn hàng"]
        UC16["Đăng ký nhận tin"]
        UC17["Quản lý người dùng"]
        UC18["Quản lý sản phẩm"]
        UC19["Upload hình ảnh sản phẩm"]
        UC20["Quản lý đơn hàng"]
        UC21["Cập nhật trạng thái đơn hàng"]
        UC22["Hủy hoặc xóa đơn hàng"]
        UC23["Xử lý kết quả thanh toán"]
    end

    guest --> UC1
    guest --> UC2
    guest --> UC3
    guest --> UC4
    guest --> UC5
    guest --> UC6
    guest --> UC7
    guest --> UC16

    customer --> UC1
    customer --> UC2
    customer --> UC3
    customer --> UC4
    customer --> UC7
    customer --> UC8
    customer --> UC9
    customer --> UC10
    customer --> UC11
    customer --> UC12
    customer --> UC13
    customer --> UC14
    customer --> UC15
    customer --> UC16

    admin --> UC1
    admin --> UC2
    admin --> UC3
    admin --> UC4
    admin --> UC9
    admin --> UC17
    admin --> UC18
    admin --> UC19
    admin --> UC20
    admin --> UC21
    admin --> UC22

    payment --> UC11
    payment --> UC23

    UC10 -. "bao gồm" .-> UC11
    UC11 -. "sau khi thành công" .-> UC12
    UC18 -. "bao gồm" .-> UC19
    UC20 -. "bao gồm" .-> UC21
    UC20 -. "bao gồm" .-> UC22
```

## Mô tả actor

| Actor | Mô tả |
| --- | --- |
| Khách vãng lai | Người truy cập website nhưng chưa đăng nhập. Có thể xem sản phẩm, tìm kiếm, lọc sản phẩm, thao tác giỏ hàng tạm thời, đăng ký và đăng nhập. |
| Khách hàng | Người dùng đã đăng nhập. Có thể quản lý giỏ hàng, checkout, thanh toán, xem lịch sử đơn hàng, xem chi tiết đơn hàng và hủy đơn hàng khi còn được phép. |
| Quản trị viên | Người dùng có quyền admin. Có thể quản lý người dùng, sản phẩm, hình ảnh sản phẩm và đơn hàng. |
| Cổng thanh toán | Hệ thống bên ngoài như PayPal hoặc ZaloPay, tham gia xử lý và trả kết quả thanh toán. |

## Danh sách use case chính

| Nhóm chức năng | Use case |
| --- | --- |
| Sản phẩm | Xem trang chủ, xem danh sách sản phẩm, tìm kiếm/lọc/sắp xếp, xem chi tiết sản phẩm |
| Tài khoản | Đăng ký, đăng nhập, quản lý thông tin cá nhân |
| Giỏ hàng | Thêm sản phẩm, cập nhật số lượng, xóa sản phẩm, xem giỏ hàng, hợp nhất giỏ hàng |
| Checkout và thanh toán | Checkout, thanh toán đơn hàng, tạo đơn hàng, xử lý kết quả thanh toán |
| Đơn hàng khách hàng | Xem lịch sử đơn hàng, xem chi tiết đơn hàng, hủy đơn hàng |
| Quản trị | Quản lý người dùng, quản lý sản phẩm, upload hình ảnh sản phẩm, quản lý đơn hàng, cập nhật trạng thái đơn hàng, hủy hoặc xóa đơn hàng |
