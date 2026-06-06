# BIỂU ĐỒ USE CASE CHO ADMIN

Biểu đồ use case cho actor Quản trị viên trong hệ thống Rabbit Store:

```mermaid
flowchart LR
    admin["Quản trị viên"]

    subgraph system["Hệ thống Rabbit Store"]
        UC1["Đăng nhập"]
        UC2["Truy cập trang quản trị"]
        UC3["Xem dashboard"]

        UC4["Quản lý người dùng"]
        UC4_1["Xem danh sách người dùng"]
        UC4_2["Thêm người dùng"]
        UC4_3["Cập nhật người dùng"]
        UC4_4["Xóa người dùng"]

        UC5["Quản lý sản phẩm"]
        UC5_1["Xem danh sách sản phẩm"]
        UC5_2["Thêm sản phẩm"]
        UC5_3["Cập nhật sản phẩm"]
        UC5_4["Xóa sản phẩm"]
        UC5_5["Upload hình ảnh sản phẩm"]

        UC6["Quản lý đơn hàng"]
        UC6_1["Xem danh sách đơn hàng"]
        UC6_2["Xem chi tiết đơn hàng"]
        UC6_3["Cập nhật trạng thái đơn hàng"]
        UC6_4["Hủy đơn hàng"]
        UC6_5["Xóa đơn hàng"]
    end

    admin --> UC1
    admin --> UC2
    admin --> UC3
    admin --> UC4
    admin --> UC5
    admin --> UC6

    UC2 -. "yêu cầu" .-> UC1

    UC4 -. "bao gồm" .-> UC4_1
    UC4 -. "bao gồm" .-> UC4_2
    UC4 -. "bao gồm" .-> UC4_3
    UC4 -. "bao gồm" .-> UC4_4

    UC5 -. "bao gồm" .-> UC5_1
    UC5 -. "bao gồm" .-> UC5_2
    UC5 -. "bao gồm" .-> UC5_3
    UC5 -. "bao gồm" .-> UC5_4
    UC5 -. "bao gồm" .-> UC5_5

    UC6 -. "bao gồm" .-> UC6_1
    UC6 -. "bao gồm" .-> UC6_2
    UC6 -. "bao gồm" .-> UC6_3
    UC6 -. "bao gồm" .-> UC6_4
    UC6 -. "bao gồm" .-> UC6_5
```

## Mô tả actor

| Actor | Mô tả |
| --- | --- |
| Quản trị viên | Người dùng có role `admin`, được phép truy cập khu vực quản trị và thực hiện các chức năng quản lý dữ liệu hệ thống. |

## Danh sách use case của admin

| STT | Use case | Mô tả |
| --- | --- | --- |
| 1 | Đăng nhập | Admin đăng nhập bằng email và mật khẩu để nhận JWT. |
| 2 | Truy cập trang quản trị | Hệ thống kiểm tra token và role admin trước khi cho phép truy cập `/admin`. |
| 3 | Xem dashboard | Admin xem trang tổng quan quản trị. |
| 4 | Xem danh sách người dùng | Admin xem toàn bộ người dùng trong hệ thống. |
| 5 | Thêm người dùng | Admin tạo tài khoản mới cho người dùng hoặc admin khác. |
| 6 | Cập nhật người dùng | Admin chỉnh sửa tên, email, mật khẩu hoặc vai trò người dùng. |
| 7 | Xóa người dùng | Admin xóa tài khoản người dùng khỏi hệ thống. |
| 8 | Xem danh sách sản phẩm | Admin xem toàn bộ sản phẩm đang có trong hệ thống. |
| 9 | Thêm sản phẩm | Admin tạo sản phẩm mới với thông tin tên, mô tả, giá, SKU, tồn kho, danh mục, size, màu sắc và hình ảnh. |
| 10 | Cập nhật sản phẩm | Admin chỉnh sửa thông tin sản phẩm. |
| 11 | Xóa sản phẩm | Admin xóa sản phẩm không còn kinh doanh. |
| 12 | Upload hình ảnh sản phẩm | Admin tải ảnh sản phẩm lên Cloudinary thông qua API upload. |
| 13 | Xem danh sách đơn hàng | Admin xem danh sách tất cả đơn hàng trong hệ thống. |
| 14 | Xem chi tiết đơn hàng | Admin xem thông tin chi tiết của một đơn hàng. |
| 15 | Cập nhật trạng thái đơn hàng | Admin cập nhật trạng thái như Processing, Shipped hoặc Delivered. |
| 16 | Hủy đơn hàng | Admin hủy đơn hàng khi đơn đang ở trạng thái được phép hủy. |
| 17 | Xóa đơn hàng | Admin xóa đơn hàng khỏi hệ thống. |

## Ghi chú phân quyền

Các chức năng quản trị đều yêu cầu người dùng đã đăng nhập và có role `admin`. Backend kiểm tra quyền thông qua middleware `protect` và `admin`. Nếu người dùng chưa đăng nhập hoặc không có quyền admin, hệ thống sẽ từ chối truy cập.
