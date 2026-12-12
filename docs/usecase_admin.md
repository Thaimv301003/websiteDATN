# BIỂU ĐỒ USE CASE CHO ADMIN — ĐIỆN MÁY HUAQUEI

## Mô tả Actor
- **Quản trị viên (Admin):** Tài khoản có `role = "admin"`, được bảo vệ bởi middleware `protect` và `admin` ở backend cùng `ProtectedRoute` ở frontend (`/admin/*`).

## Sơ đồ Use Case Quản trị (Mermaid)

```mermaid
flowchart LR
    Admin["Quản trị viên (Admin)"]

    subgraph "Phân hệ Quản trị Điện máy HuaQuei"
        UA1["Xem Dashboard & Thống kê doanh thu theo ngày"]
        UA2["Quản lý người dùng (CRUD & phân quyền)"]
        UA3["Quản lý sản phẩm điện máy (CRUD + Thông số kỹ thuật + Bảo hành)"]
        UA4["Tải ảnh sản phẩm lên Cloudinary"]
        UA5["Quản lý đơn hàng (Xem chi tiết, cập nhật trạng thái)"]
        UA6["Hủy đơn hàng & Hoàn tồn kho"]
        UA7["Tư vấn khách hàng qua Chat trực tuyến (AdminChatPage)"]
    end

    Admin --- UA1
    Admin --- UA2
    Admin --- UA3
    Admin --- UA4
    Admin --- UA5
    Admin --- UA6
    Admin --- UA7
```

## Danh sách Use Case của Admin

| Mã UC | Tên Use Case | Endpoint / Màn hình | Mô tả chi tiết |
|---|---|---|---|
| UA-01 | Thống kê tổng quan & doanh thu | `AdminHomePage` | Hiển thị tổng doanh thu đơn `Delivered`, tổng đơn hàng, tổng sản phẩm và lọc doanh thu theo khoảng ngày bằng Flatpickr |
| UA-02 | Quản lý tài khoản người dùng | `/api/admin/users` (`UserManagement`) | Xem danh sách, thêm tài khoản, sửa tên/email/mật khẩu/vai trò (`customer`/`admin`), xóa tài khoản (chặn tự xóa chính mình) |
| UA-03 | Quản lý sản phẩm điện máy | `/api/admin/products` (`ProductManagement`, `CreateProductpage`, `EditProductpage`) | Tạo, sửa, xóa sản phẩm với các trường điện máy: danh mục, hãng, SKU, modelCode, bảo hành (`warrantyMonths`), xuất xứ, phiên bản (`variants`), màu sắc và bảng thông số kỹ thuật động (`specifications`) |
| UA-04 | Upload hình ảnh sản phẩm | `POST /api/upload` | Chỉ Admin mới được phép upload ảnh (`image/*`, tối đa 5MB) qua Multer + Streamifier lên Cloudinary |
| UA-05 | Vận hành & cập nhật đơn hàng | `/api/admin/orders` (`OrderManagement`, `Orderdetailpage`) | Xem thông tin giao lắp (`needInstallation`), chi tiết sản phẩm, chuyển trạng thái `Processing` -> `Shipped` -> `Delivered` (chỉ tăng `totalSold` đúng 1 lần khi sang `Delivered`) |
| UA-06 | Hủy đơn hàng & hoàn kho | `POST /api/admin/orders/:id/cancel` | Hủy đơn ở trạng thái `Processing` hoặc `Shipped` kèm lý do và tự động cộng lại `countInStock` cho từng sản phẩm |
| UA-07 | Hỗ trợ Chat trực tuyến | `/api/chat/admin/*` (`AdminChatPage`) | Xem danh sách phòng chat có thông báo chưa đọc, xem lịch sử hội thoại và phản hồi real-time qua Socket.io |

## Ghi chú phân quyền
- Mọi API dưới `/api/admin/*`, `/api/upload` và `/api/chat/admin/*` đều yêu cầu JWT hợp lệ (`protect`) và `req.user.role === "admin"` (`admin`).
- Kết nối Socket.io của Admin phải vượt qua middleware xác thực JWT trước khi được phép tham gia phòng `admin_room`.
