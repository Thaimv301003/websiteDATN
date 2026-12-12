import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { registerUser, clearError } from "../redux/slices/authSlice";
import { mergeCart } from "../redux/slices/cartSlice";
import { useDispatch, useSelector } from "react-redux";

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nameError, setNameError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, guestId, error } = useSelector((state) => state.auth);
  const { cart } = useSelector((state) => state.cart);

  const redirect = new URLSearchParams(location.search).get("redirect") || "/";
  const isCheckoutRedirect = redirect.includes("checkout");

  useEffect(() => {
    if (user) {
      if (cart?.products?.length > 0 && guestId) {
        dispatch(mergeCart({ guestId })).then(() => {
          navigate(isCheckoutRedirect ? "/checkout" : "/");
        });
      } else {
        navigate(isCheckoutRedirect ? "/checkout" : "/");
      }
    }
  }, [user, guestId, cart, navigate, isCheckoutRedirect, dispatch]);

  const validateName = (val) => {
    const nameRegex = /^[\p{L}\s]+$/u;
    if (!val.trim()) return "Họ và tên không được để trống!";
    if (val.trim().length < 2) return "Họ và tên phải có ít nhất 2 ký tự!";
    if (!nameRegex.test(val.trim()))
      return "Tên chỉ được chứa chữ cái và khoảng trắng!";
    return "";
  };

  const validatePassword = (val) => {
    if (val.length < 6) return "Mật khẩu phải có ít nhất 6 ký tự!";
    if (/\s/.test(val)) return "Mật khẩu không được chứa khoảng trắng!";
    return "";
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "name") {
      setName(value);
      setNameError(validateName(value));
    } else if (name === "email") setEmail(value);
    else if (name === "password") {
      setPassword(value);
      setPasswordError(validatePassword(value));
    }
    dispatch(clearError());
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nameErr = validateName(name);
    const passErr = validatePassword(password);
    if (nameErr || passErr || !email.includes("@")) {
      setNameError(nameErr);
      setPasswordError(passErr);
      return;
    }
    dispatch(
      registerUser({
        name: name.trim(),
        email: email.toLowerCase().trim(),
        password,
      })
    );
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
              <h2 className="text-2xl font-bold text-gray-800">
                Tạo tài khoản mới
              </h2>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs px-3 py-2 rounded text-center">
                {error}
              </div>
            )}

            <div>
              <input
                type="text"
                name="name"
                value={name}
                onChange={handleChange}
                placeholder="Họ và tên"
                className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-[#0B3D91] text-sm"
              />
              {nameError && (
                <p className="text-red-500 text-xs mt-1">{nameError}</p>
              )}
            </div>

            <input
              type="email"
              name="email"
              value={email}
              onChange={handleChange}
              placeholder="you@example.com"
              className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-[#0B3D91] text-sm"
            />

            <div>
              <input
                type="password"
                name="password"
                value={password}
                onChange={handleChange}
                placeholder="Mật khẩu (tối thiểu 6 ký tự)"
                className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-[#0B3D91] text-sm"
              />
              {passwordError && (
                <p className="text-red-500 text-xs mt-1">{passwordError}</p>
              )}
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-xs">
              <p className="font-semibold text-[#0B3D91] mb-1">
                Yêu cầu đăng ký:
              </p>
              <ul className="text-blue-800 space-y-0.5 list-disc pl-4">
                <li>Họ tên không chứa số hoặc ký tự đặc biệt</li>
                <li>Mật khẩu tối thiểu 6 ký tự, không có khoảng trắng</li>
                <li>Email hợp lệ và chưa từng đăng ký</li>
              </ul>
            </div>

            <button className="w-full bg-[#0B3D91] text-white py-3.5 rounded-xl font-bold hover:bg-blue-900 transition">
              Đăng ký ngay
            </button>

            <p className="text-center text-sm text-gray-600">
              Đã có tài khoản?{" "}
              <Link
                to={`/login?redirect=${encodeURIComponent(redirect)}`}
                className="text-[#0B3D91] font-semibold hover:underline"
              >
                Đăng nhập tại đây
              </Link>
            </p>
          </form>
        </div>

        {/* Showcase bên phải */}
        <div className="hidden lg:flex flex-1 bg-gradient-to-br from-slate-950 via-[#0B3D91] to-sky-700 text-white p-10 flex-col justify-between">
          <div>
            <p className="text-sky-300 text-xs font-bold uppercase tracking-wider">
              Thành viên Điện máy HuaQuei
            </p>
            <h3 className="text-3xl font-extrabold mt-2 leading-snug">
              Đăng ký ngay để nhận ưu đãi lắp đặt & bảo hành chính hãng
            </h3>
          </div>
          <div className="grid grid-cols-2 gap-4 my-6">
            <img
              src="/images/products/washer-front-gray.jpg"
              alt="Máy giặt Inverter"
              className="w-full h-36 object-contain bg-white rounded-xl p-2"
            />
            <img
              src="/images/products/ac-inverter-hq.jpg"
              alt="Điều hòa Gas R32"
              className="w-full h-36 object-contain bg-white rounded-xl p-2"
            />
          </div>
          <p className="text-sm text-blue-100">
            Tự động đồng bộ giỏ hàng, thanh toán VietQR/ZaloPay nhanh chóng và
            được tư vấn kỹ thuật trực tiếp.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
