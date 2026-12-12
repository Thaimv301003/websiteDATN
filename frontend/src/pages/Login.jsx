import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { loginUser, clearError } from "../redux/slices/authSlice";
import { fetchCart, mergeCart } from "../redux/slices/cartSlice";
import { useDispatch, useSelector } from "react-redux";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, guestId, error } = useSelector((state) => state.auth);
  const { cart, error: cartError } = useSelector((state) => state.cart);

  const redirect = new URLSearchParams(location.search).get("redirect") || "/";
  const isCheckoutRedirect = redirect.includes("checkout");

  useEffect(() => {
    let currentGuestId = guestId || localStorage.getItem("guestId");
    if (!currentGuestId) {
      currentGuestId = "guest_" + Date.now();
      localStorage.setItem("guestId", currentGuestId);
    }

    if (user) {
      if (currentGuestId && cart?.products?.length > 0) {
        dispatch(mergeCart({ guestId: currentGuestId }))
          .unwrap()
          .then(() => dispatch(fetchCart({ userId: user._id })))
          .finally(() => navigate(isCheckoutRedirect ? "/checkout" : "/"));
      } else {
        dispatch(fetchCart({ userId: user._id })).finally(() =>
          navigate(isCheckoutRedirect ? "/checkout" : "/")
        );
      }
    }
  }, [user, cart, guestId, navigate, isCheckoutRedirect, dispatch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(clearError());
    dispatch(loginUser({ email: email.toLowerCase().trim(), password }));
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-8">
      <div className="flex w-full max-w-5xl min-h-[620px] shadow-2xl rounded-3xl overflow-hidden bg-white">
        {/* Form bên trái */}
        <div className="w-full lg:w-[420px] p-8 lg:p-10 flex flex-col justify-center bg-white">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="text-center">
              <span className="inline-block bg-[#0B3D91] text-white text-xs font-bold px-3 py-1 rounded-full mb-2">
                ĐIỆN MÁY HUAQUEI
              </span>
              <h2 className="text-2xl font-bold text-gray-800">Đăng nhập</h2>
              <p className="text-sm text-gray-500 mt-1">
                Quản lý đơn hàng & bảo hành chính hãng
              </p>
            </div>

            {(error || cartError) && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs px-3 py-2 rounded text-center">
                {error || cartError}
              </div>
            )}

            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                dispatch(clearError());
              }}
              className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-[#0B3D91] text-sm"
              placeholder="you@example.com"
              required
            />

            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                dispatch(clearError());
              }}
              className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-[#0B3D91] text-sm"
              placeholder="••••••••"
              required
            />

            <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-xs">
              <p className="font-semibold text-[#0B3D91] mb-1">Hỗ trợ tài khoản:</p>
              <ul className="text-blue-800 space-y-0.5 list-disc pl-4">
                <li>Liên hệ tổng đài 0965639274 nếu quên mật khẩu</li>
                <li>Đảm bảo nhập đúng email đã đăng ký</li>
              </ul>
            </div>

            <button className="w-full bg-[#0B3D91] text-white py-3.5 rounded-xl font-bold hover:bg-blue-900 transition">
              Đăng nhập
            </button>

            <p className="text-center text-sm text-gray-600">
              Chưa có tài khoản?{" "}
              <Link
                to={`/register?redirect=${encodeURIComponent(redirect)}`}
                className="text-[#0B3D91] font-semibold hover:underline"
              >
                Đăng ký ngay
              </Link>
            </p>
          </form>
        </div>

        {/* Showcase bên phải */}
        <div className="hidden lg:flex flex-1 bg-gradient-to-br from-slate-950 via-[#0B3D91] to-sky-700 text-white p-10 flex-col justify-between">
          <div>
            <p className="text-sky-300 text-xs font-bold uppercase tracking-wider">
              Hệ thống điện máy thông minh
            </p>
            <h3 className="text-3xl font-extrabold mt-2 leading-snug">
              Trải nghiệm mua sắm thiết bị điện máy chính hãng cùng HuaQuei
            </h3>
          </div>
          <div className="grid grid-cols-2 gap-4 my-6">
            <img
              src="/images/products/tv-qled-55.jpg"
              alt="Smart Tivi"
              className="w-full h-36 object-contain bg-white rounded-xl p-2"
            />
            <img
              src="/images/products/fridge-sbs-black.jpg"
              alt="Tủ lạnh Inverter"
              className="w-full h-36 object-contain bg-white rounded-xl p-2"
            />
          </div>
          <p className="text-sm text-blue-100">
            Theo dõi đơn hàng trực tuyến, bảo hành điện tử lên đến 36 tháng và
            tư vấn kỹ thuật 1-1 ngay trên website.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
