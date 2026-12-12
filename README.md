# Website Bán Hàng Điện Máy — Điện máy HuaQuei

Hệ thống thương mại điện tử full-stack (React 19 + Redux Toolkit + Node.js + Express 5 + MongoDB + Socket.io) dành cho **Cửa hàng Điện máy HuaQuei**.

## Chạy nhanh trên máy cá nhân (Không cần cài MongoDB)

Dự án đã tích hợp sẵn **MongoDB nhúng (`mongodb-memory-server`)** và **tự động nạp dữ liệu mẫu** khi khởi động lần đầu. Người nhận chỉ cần máy có sẵn **Node.js (>= 18)**.

### Bước 1: Chạy Backend (port 3000)
```bash
cd backend
npm install
npm run dev
```
*(Lần chạy đầu tiên sẽ tự tải binary MongoDB nhúng mất vài giây, sau đó tự tạo tài khoản Admin và 24 sản phẩm Điện máy HuaQuei vào thư mục `backend/.local-db/`).*

### Bước 2: Chạy Frontend (port 5173)
Mở thêm 1 cửa sổ terminal khác:
```bash
cd frontend
npm install
npm run dev
```
Truy cập trình duyệt: **`http://localhost:5173`**

---

## Tài khoản quản trị (Admin) mặc định
- **Email:** `admin@huaquei.vn`
- **Mật khẩu:** `123456`
- **Trang quản trị:** `http://localhost:5173/admin`

---

## Chuyển sang MongoDB Atlas khi deploy (tùy chọn)
Tạo file `backend/.env` (tham khảo `backend/.env.example`) và điền chuỗi kết nối vào `MONGO_URI=mongodb+srv://...` cùng `JWT_SECRET`. Khi có `MONGO_URI` hợp lệ, hệ thống sẽ ưu tiên dùng MongoDB ngoài thay vì MongoDB nhúng.
