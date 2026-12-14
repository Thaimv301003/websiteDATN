import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import PayPalButton from "./PayPalButton";
import VietQRModal from "./VietQRModal";
import { useDispatch, useSelector } from "react-redux";
import { createCheckout } from "../../redux/slices/checkoutSlice";
import axios from "axios";

const Checkout = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { cart, loading, error } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.auth);

  const [showPaymentOptions, setShowPaymentOptions] = useState(false);
  const [showVietQR, setShowVietQR] = useState(false);
  const [vietqrCheckoutId, setVietqrCheckoutId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [needInstallation, setNeedInstallation] = useState(true);
  const [shippingAddress, setShippingAddress] = useState({
    firstName: "",
    lastName: "",
    address: "",
    city: "",
    phone: "",
  });
  const [phoneError, setPhoneError] = useState("");

  const phoneRegex = /^\d{10}$/;

  const validatePhone = (phone) => {
    if (!phone) return "Vui lòng nhập số điện thoại";
    if (!phoneRegex.test(phone)) return "Số điện thoại phải có đúng 10 chữ số";
    return "";
  };

  useEffect(() => {
    if (
      !cart ||
      !cart.products ||
      !Array.isArray(cart.products) ||
      cart.products.length === 0
    ) {
      alert(
        "Giỏ hàng của bạn đang trống. Vui lòng thêm sản phẩm trước khi thanh toán."
      );
      navigate("/");
    }
  }, [cart, navigate]);

  const handleConfirmShipping = (e) => {
    e.preventDefault();
    const phoneValidationError = validatePhone(shippingAddress.phone);
    if (phoneValidationError) {
      setPhoneError(phoneValidationError);
      return;
    }
    setPhoneError("");
    if (!localStorage.getItem("userToken")) {
      alert("Bạn cần đăng nhập để thực hiện thanh toán.");
      navigate("/login");
      return;
    }
    setShowPaymentOptions(true);
  };

  const createCheckoutSession = async (paymentMethod) => {
    const phoneValidationError = validatePhone(shippingAddress.phone);
    if (phoneValidationError) {
      setPhoneError(phoneValidationError);
      return null;
    }
    if (!localStorage.getItem("userToken")) {
      alert("Bạn cần đăng nhập để thực hiện thanh toán.");
      navigate("/login");
      return null;
    }

    const checkoutItems = cart.products.map((product) => ({
      productId: product.productId || product._id,
      name: product.name,
      price: product.price,
      variant: product.variant || "Tiêu chuẩn",
      color: product.color || "Đen",
      warrantyMonths: product.warrantyMonths || 24,
      image: product.image,
      quantity: product.quantity || 1,
      discountPrice: product.discountPrice || 0,
    }));

    const payload = {
      checkoutItems,
      shippingAddress: {
        address: shippingAddress.address,
        city: shippingAddress.city,
        phone: shippingAddress.phone,
      },
      needInstallation,
      paymentMethod,
      totalPrice: cart.totalPrice,
    };

    try {
      const res = await dispatch(createCheckout(payload)).unwrap();
      if (res && res._id) {
        return res._id;
      }
      throw new Error("Không nhận được checkoutId từ phản hồi API");
    } catch (err) {
      alert(
        `Có lỗi xảy ra khi tạo đơn thanh toán: ${
          err?.message || err || "Vui lòng thử lại."
        }`
      );
      return null;
    }
  };

  const handlePaymentSuccess = async (details) => {
    try {
      const checkoutId = await createCheckoutSession("PayPal");
      if (!checkoutId) throw new Error("Không thể tạo checkout cho PayPal");

      await axios.put(
        `${import.meta.env.VITE_BACKEND_URL}/api/checkout/${checkoutId}/pay`,
        { paymentStatus: "paid", paymentDetails: details },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("userToken")}`,
          },
        }
      );

      await handleFinalizeCheckout(checkoutId, "PayPal");
    } catch (error) {
      alert("Thanh toán PayPal thất bại: " + error.message);
    }
  };

  const handleCODPayment = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const checkoutId = await createCheckoutSession("COD");
      if (!checkoutId) return;

      await handleFinalizeCheckout(
        checkoutId,
        "Thanh toán khi nhận hàng (COD)"
      );
    } catch (error) {
      alert("Thanh toán COD thất bại: " + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleVietQRPayment = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const newCheckoutId = await createCheckoutSession("VietQR");
      if (!newCheckoutId) return;
      setVietqrCheckoutId(newCheckoutId);
      setShowVietQR(true);
    } catch (err) {
      alert("Lỗi VietQR: " + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleZaloPayPayment = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const checkoutId = await createCheckoutSession("ZaloPay");
      if (!checkoutId) return;

      const response = await fetch(
        `${import.meta.env.VITE_BACKEND_URL}/api/checkout/zalopay/create`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("userToken")}`,
          },
          body: JSON.stringify({ checkoutId }),
        }
      );

      const data = await response.json();
      if (data.success && data.order_url) {
        window.location.href = data.order_url;
      } else {
        alert(data.message || "Lỗi tạo link ZaloPay");
      }
    } catch (err) {
      alert("Lỗi ZaloPay: " + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleFinalizeCheckout = async (checkoutId, paymentMethod) => {
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/api/checkout/${checkoutId}/finalize`,
        {},
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("userToken")}`,
          },
        }
      );

      if (response.status === 200 || response.status === 201) {
        navigate("/order-confirmation", {
          state: { paymentMethod, shippingAddress, checkoutId },
        });
      }
    } catch (error) {
      alert(
        "Hoàn tất đơn hàng thất bại: " +
          (error.response?.data?.message || error.message)
      );
    }
  };

  if (loading) return <p className="text-center py-10">Đang tải giỏ hàng...</p>;
  if (error) return <p className="text-center py-10 text-red-500">Lỗi: {error}</p>;
  if (!cart?.products?.length)
    return <p className="text-center py-10">Giỏ hàng của bạn đang trống.</p>;

  const paypalAmount = (cart.totalPrice / 25000).toFixed(2);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-7xl mx-auto py-10 px-6">
      {/* Form thanh toán */}
      <div className="bg-white rounded-2xl p-6 border shadow-sm">
        <h2 className="text-2xl font-bold uppercase mb-6 text-slate-900">
          Thanh toán đơn hàng Điện máy HuaQuei
        </h2>
        <form onSubmit={handleConfirmShipping}>
          <h3 className="text-lg font-semibold mb-3">Chi tiết liên hệ</h3>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm mb-1">Email</label>
            <input
              type="email"
              value={user ? user.email : ""}
              className="w-full p-2.5 border rounded-lg bg-gray-50"
              disabled
            />
          </div>

          <h3 className="text-lg font-semibold mb-3">
            Thông tin giao hàng & lắp đặt
          </h3>
          <div className="mb-4 grid grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-700 text-sm mb-1">Họ</label>
              <input
                type="text"
                value={shippingAddress.lastName}
                onChange={(e) =>
                  setShippingAddress({
                    ...shippingAddress,
                    lastName: e.target.value,
                  })
                }
                className="w-full p-2.5 border rounded-lg"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 text-sm mb-1">Tên</label>
              <input
                type="text"
                value={shippingAddress.firstName}
                onChange={(e) =>
                  setShippingAddress({
                    ...shippingAddress,
                    firstName: e.target.value,
                  })
                }
                className="w-full p-2.5 border rounded-lg"
                required
              />
            </div>
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm mb-1">
              Địa chỉ nhận hàng
            </label>
            <input
              type="text"
              value={shippingAddress.address}
              onChange={(e) =>
                setShippingAddress({
                  ...shippingAddress,
                  address: e.target.value,
                })
              }
              className="w-full p-2.5 border rounded-lg"
              required
            />
          </div>
          <div className="mb-4 grid grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-700 text-sm mb-1">
                Tỉnh / Thành phố
              </label>
              <input
                type="text"
                value={shippingAddress.city}
                onChange={(e) =>
                  setShippingAddress({
                    ...shippingAddress,
                    city: e.target.value,
                  })
                }
                className="w-full p-2.5 border rounded-lg"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 text-sm mb-1">
                Số điện thoại
              </label>
              <input
                type="tel"
                value={shippingAddress.phone}
                onChange={(e) => {
                  setShippingAddress({
                    ...shippingAddress,
                    phone: e.target.value,
                  });
                  setPhoneError(validatePhone(e.target.value));
                }}
                className={`w-full p-2.5 border rounded-lg ${
                  phoneError ? "border-red-500" : ""
                }`}
                required
                placeholder="Ví dụ: 0965639274"
              />
              {phoneError && (
                <p className="text-red-500 text-xs mt-1">{phoneError}</p>
              )}
            </div>
          </div>

          <label className="flex items-start gap-2.5 p-3.5 bg-blue-50 border border-blue-100 rounded-xl cursor-pointer mb-5">
            <input
              type="checkbox"
              checked={needInstallation}
              onChange={(e) => setNeedInstallation(e.target.checked)}
              className="mt-1 h-4 w-4 text-[#0B3D91] rounded"
            />
            <span className="text-sm text-gray-700">
              <strong className="text-[#0B3D91]">
                Yêu cầu kỹ thuật viên HuaQuei giao hàng & lắp đặt tận nơi
              </strong>{" "}
              (Miễn phí công lắp đặt cơ bản cho Tivi, Tủ lạnh, Máy giặt, Điều hòa)
            </span>
          </label>

          {!showPaymentOptions && (
            <button
              type="submit"
              className="w-full bg-[#0B3D91] text-white py-3.5 rounded-xl font-semibold hover:bg-blue-900 disabled:bg-gray-400 transition"
              disabled={!!phoneError}
            >
              Tiếp tục chọn phương thức thanh toán
            </button>
          )}
        </form>

        {showPaymentOptions && (
          <div className="mt-6 pt-6 border-t">
            <h3 className="text-lg font-semibold mb-4">
              Chọn phương thức thanh toán
            </h3>
            <div className="flex flex-col gap-3.5">
              <PayPalButton
                amount={paypalAmount}
                onSuccess={handlePaymentSuccess}
                onError={(err) =>
                  alert("Thanh toán PayPal thất bại. Hãy thử lại: " + err)
                }
              />

              <button
                type="button"
                onClick={handleCODPayment}
                disabled={submitting}
                className="w-full bg-green-600 text-white py-3.5 rounded-xl font-semibold hover:bg-green-700 disabled:opacity-60 disabled:cursor-not-allowed transition"
              >
                {submitting ? "Đang xử lý..." : "Thanh toán trực tiếp khi nhận hàng (COD)"}
              </button>

              <button
                type="button"
                onClick={handleZaloPayPayment}
                disabled={submitting}
                className="w-full bg-gradient-to-r from-[#0165E1] to-[#014bb3] text-white py-3.5 rounded-xl font-semibold hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed transition shadow"
              >
                Thanh toán bằng ví ZaloPay
              </button>

              <button
                type="button"
                onClick={handleVietQRPayment}
                disabled={submitting}
                className="w-full bg-gradient-to-r from-emerald-600 to-emerald-700 text-white py-3.5 rounded-xl font-semibold hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed transition shadow"
              >
                Thanh toán QR ngân hàng (VietQR / SePay)
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-4">
              Thanh toán PayPal sẽ được quy đổi sang USD (ước tính: {paypalAmount} USD)
            </p>
          </div>
        )}
      </div>

      {/* Tóm tắt đơn hàng */}
      <div className="bg-gray-50 p-6 rounded-2xl border h-fit">
        <h3 className="text-lg font-bold mb-4 text-slate-900">
          Tóm tắt đơn hàng
        </h3>
        <div className="border-t py-4 mb-4 space-y-3">
          {cart.products.map((product, index) => (
            <div
              key={index}
              className="flex items-start justify-between py-2 border-b last:border-b-0"
            >
              <div className="flex items-start">
                <img
                  src={product.image || "/images/products/tv-qled-55.jpg"}
                  alt={product.name}
                  className="w-20 h-20 object-contain bg-gray-50 border p-1 rounded-lg mr-4"
                />
                <div>
                  <h4 className="text-sm font-semibold text-gray-900">
                    {product.name}
                  </h4>
                  <p className="text-xs text-gray-500">
                    Phiên bản: {product.variant || "Tiêu chuẩn"}
                  </p>
                  <p className="text-xs text-gray-500">Màu: {product.color}</p>
                  <p className="text-xs text-gray-500">
                    Số lượng: {product.quantity} • BH {product.warrantyMonths || 24} tháng
                  </p>
                </div>
              </div>
              <div className="text-right ml-2">
                {product.discountPrice > 0 ? (
                  <>
                    <p className="text-sm font-bold text-red-600">
                      {product.discountPrice.toLocaleString("vi-VN")} VND
                    </p>
                    <p className="text-xs text-gray-400 line-through">
                      {product.price.toLocaleString("vi-VN")} VND
                    </p>
                  </>
                ) : (
                  <p className="text-sm font-bold text-gray-900">
                    {product.price?.toLocaleString("vi-VN")} VND
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
        <div className="flex justify-between items-center text-sm mb-2">
          <p>Tạm tính</p>
          <p className="font-semibold">
            {cart.totalPrice?.toLocaleString("vi-VN")} VND
          </p>
        </div>
        <div className="flex justify-between items-center text-sm mb-2">
          <p>Phí vận chuyển & công lắp cơ bản</p>
          <p className="text-emerald-600 font-semibold">Miễn phí</p>
        </div>
        <div className="flex justify-between items-center text-lg font-bold mt-4 border-t pt-4 text-[#0B3D91]">
          <p>Tổng thanh toán</p>
          <p>{cart.totalPrice?.toLocaleString("vi-VN")} VND</p>
        </div>
      </div>

      {showVietQR && vietqrCheckoutId && (
        <VietQRModal
          checkoutId={vietqrCheckoutId}
          onClose={() => setShowVietQR(false)}
        />
      )}
    </div>
  );
};

export default Checkout;
