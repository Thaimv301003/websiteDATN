import React, { useState } from "react";
import { IoLogoInstagram } from "react-icons/io";
import { TbBrandMeta, TbBrandThreads } from "react-icons/tb";
import { FiPhoneCall } from "react-icons/fi";
import { Link } from "react-router-dom";
import axios from "axios";

const Footer = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    setMessage("");
    setError("");

    try {
      await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/subscribe`, {
        email,
      });
      setMessage("Đăng ký nhận tin khuyến mãi thành công!");
      setEmail("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Có lỗi xảy ra, vui lòng thử lại sau."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer className="border-t py-12 bg-slate-50">
      <div className="container mx-auto max-w-[1800px] grid grid-cols-1 md:grid-cols-4 gap-8 px-6">
        <div>
          <h3 className="text-lg font-bold text-gray-800 mb-4">
            Bản tin Điện máy HuaQuei
          </h3>
          <p className="text-gray-500 mb-4 text-sm">
            Nhận thông báo sớm nhất về các chương trình giảm giá Tivi, Tủ lạnh,
            Điều hòa và ưu đãi lắp đặt miễn phí.
          </p>
          <p className="font-bold text-sm text-gray-700 mb-4">
            Đăng ký nhận voucher ưu đãi cho đơn hàng đầu tiên.
          </p>
          <form className="flex" onSubmit={handleSubscribe}>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Nhập email của bạn"
              className="p-3 w-full text-sm border-t border-l border-b border-gray-300 rounded-l-md bg-white focus:outline-none focus:ring-2 focus:ring-[#0B3D91] transition-all"
              required
            />
            <button
              type="submit"
              disabled={loading}
              className={`whitespace-nowrap bg-[#0B3D91] text-white px-5 py-3 text-sm font-semibold rounded-r-md hover:bg-blue-900 transition-all ${
                loading ? "opacity-70 cursor-not-allowed" : ""
              }`}
            >
              {loading ? "Đang gửi..." : "Đăng ký"}
            </button>
          </form>
          {message && (
            <p className="text-green-600 text-sm mt-2">{message}</p>
          )}
          {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
        </div>

        {/* Shop links */}
        <div>
          <h3 className="text-lg font-bold text-gray-800 mb-4">Danh mục</h3>
          <ul className="space-y-2 text-gray-600 text-sm">
            <li>
              <Link
                to="/collections/all?category=Tivi"
                className="hover:text-[#0B3D91] transition-colors"
              >
                Tivi 4K & OLED
              </Link>
            </li>
            <li>
              <Link
                to={`/collections/all?category=${encodeURIComponent("Tủ lạnh")}`}
                className="hover:text-[#0B3D91] transition-colors"
              >
                Tủ lạnh Inverter
              </Link>
            </li>
            <li>
              <Link
                to={`/collections/all?category=${encodeURIComponent("Máy giặt")}`}
                className="hover:text-[#0B3D91] transition-colors"
              >
                Máy giặt cửa trước / lồng đứng
              </Link>
            </li>
            <li>
              <Link
                to={`/collections/all?category=${encodeURIComponent("Điều hòa")}`}
                className="hover:text-[#0B3D91] transition-colors"
              >
                Điều hòa tiết kiệm điện
              </Link>
            </li>
            <li>
              <Link
                to={`/collections/all?category=${encodeURIComponent("Gia dụng")}`}
                className="hover:text-[#0B3D91] transition-colors"
              >
                Thiết bị gia dụng
              </Link>
            </li>
          </ul>
        </div>

        {/* Support links */}
        <div>
          <h3 className="text-lg font-bold text-gray-800 mb-4">Hỗ trợ khách hàng</h3>
          <ul className="space-y-2 text-gray-600 text-sm">
            <li>
              <Link
                to="/my-orders"
                className="hover:text-[#0B3D91] transition-colors"
              >
                Tra cứu đơn hàng & Bảo hành
              </Link>
            </li>
            <li>
              <Link
                to="/collections/all"
                className="hover:text-[#0B3D91] transition-colors"
              >
                Chính sách giao hàng & lắp đặt
              </Link>
            </li>
            <li>
              <Link
                to="/profile"
                className="hover:text-[#0B3D91] transition-colors"
              >
                Tài khoản thành viên
              </Link>
            </li>
            <li>
              <span className="text-gray-500">Email: hotro@huaquei.vn</span>
            </li>
          </ul>
        </div>

        {/* Follow us */}
        <div>
          <h3 className="text-lg font-bold text-gray-800 mb-4">
            Kết nối với HuaQuei
          </h3>
          <div className="flex items-center space-x-4 mb-6 text-gray-700">
            <a
              href="https://www.facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#0B3D91]"
            >
              <TbBrandMeta className="h-5 w-5" />
            </a>
            <a
              href="https://www.instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#0B3D91]"
            >
              <IoLogoInstagram className="h-5 w-5" />
            </a>
            <a
              href="https://www.threads.net"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#0B3D91]"
            >
              <TbBrandThreads className="h-5 w-5" />
            </a>
          </div>
          <p className="text-gray-500 text-sm mb-1">
            Tổng đài tư vấn & bảo hành miễn phí:
          </p>
          <p className="font-semibold text-gray-800">
            <FiPhoneCall className="inline-block mr-2 text-[#0B3D91]" />
            <a href="tel:0965639274" className="hover:underline">
              0965639274
            </a>
          </p>
        </div>
      </div>

      <div className="container mx-auto mt-10 px-4 lg:px-0 border-t border-gray-200 pt-6">
        <p className="text-gray-500 text-sm tracking-tight text-center">
          © 2026 Điện máy HuaQuei. Tất cả quyền được bảo lưu.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
