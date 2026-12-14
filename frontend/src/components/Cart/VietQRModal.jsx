import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { clearCart } from "../../redux/slices/cartSlice";
import { fetchUserOrders } from "../../redux/slices/orderSlice";

const COUNTDOWN_SECONDS = 15 * 60;
const POLL_INTERVAL_MS = 3000;

const VietQRModal = ({ checkoutId, onClose }) => {
  const [qrData, setQrData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [timeLeft, setTimeLeft] = useState(COUNTDOWN_SECONDS);
  const [paid, setPaid] = useState(false);
  const [needRefund, setNeedRefund] = useState(false);
  const intervalRef = useRef(null);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const isExpired = timeLeft <= 0;

  // 1. Tạo mã QR khi mở modal
  useEffect(() => {
    let cancelled = false;
    const generate = async () => {
      try {
        const res = await axios.post(
          `${import.meta.env.VITE_BACKEND_URL}/api/checkout/sepay/create`,
          { checkoutId },
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("userToken")}`,
            },
          }
        );
        if (!cancelled) {
          setQrData(res.data);
          if (res.data.reserveExpiresAt) {
            const remaining = Math.max(
              0,
              Math.floor(
                (new Date(res.data.reserveExpiresAt).getTime() - Date.now()) / 1000
              )
            );
            setTimeLeft(remaining);
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message || err.message || "Lỗi tạo mã QR"
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    generate();
    return () => {
      cancelled = true;
    };
  }, [checkoutId]);

  // 2. Đếm ngược thời gian
  useEffect(() => {
    if (paid || needRefund || isExpired) return;
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, paid, needRefund, isExpired]);

  // 3. Poll trạng thái thanh toán mỗi 3 giây (tách khỏi timeLeft để không bị reset interval)
  useEffect(() => {
    if (!checkoutId || paid || needRefund || isExpired) return;

    const checkPaymentStatus = async () => {
      try {
        const res = await axios.get(
          `${import.meta.env.VITE_BACKEND_URL}/api/checkout/sepay/status/${checkoutId}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("userToken")}`,
            },
          }
        );
        if (res.data.paymentStatus === "need_refund") {
          setNeedRefund(true);
          clearInterval(intervalRef.current);
          dispatch(clearCart());
          localStorage.removeItem("cart");
        } else if (res.data.isPaid) {
          setPaid(true);
          clearInterval(intervalRef.current);
          dispatch(clearCart());
          localStorage.removeItem("cart");
          dispatch(fetchUserOrders());
          setTimeout(() => navigate("/my-orders"), 1500);
        }
      } catch (err) {
        console.error("Status poll error:", err);
      }
    };

    intervalRef.current = setInterval(checkPaymentStatus, POLL_INTERVAL_MS);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [checkoutId, paid, needRefund, isExpired, dispatch, navigate]);

  const handleClose = async () => {
    if (!paid && !needRefund && checkoutId) {
      try {
        await axios.post(
          `${import.meta.env.VITE_BACKEND_URL}/api/checkout/${checkoutId}/release`,
          {},
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("userToken")}`,
            },
          }
        );
      } catch (err) {
        console.error("Release stock error:", err);
      }
    }
    onClose();
  };

  const mm = String(Math.floor(timeLeft / 60)).padStart(2, "0");
  const ss = String(timeLeft % 60).padStart(2, "0");

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto relative shadow-2xl">
        <button
          onClick={handleClose}
          className="absolute top-3 right-4 text-2xl text-gray-400 hover:text-gray-700"
          aria-label="Đóng"
        >
          ✕
        </button>

        <h2 className="text-xl font-bold mb-1 text-slate-900">
          Thanh toán VietQR — Điện máy HuaQuei
        </h2>
        <p className="text-sm text-gray-500 mb-4">
          Mở ứng dụng ngân hàng và quét mã bên dưới để thanh toán tự động.
        </p>

        {loading && (
          <div className="py-10 text-center text-gray-500">
            Đang tạo mã QR...
          </div>
        )}

        {error && (
          <div className="py-6 text-center text-red-500">{error}</div>
        )}

        {qrData && !loading && (
          <>
            {needRefund ? (
              <div className="py-8 text-center">
                <div className="text-5xl mb-3">⚠️</div>
                <p className="text-amber-700 text-lg font-semibold">
                  Đã nhận chuyển khoản nhưng hết thời gian giữ hàng
                </p>
                <p className="text-sm text-gray-600 mt-2">
                  Sản phẩm đã hết hàng sau khi phiên giữ chỗ kết thúc. Giao dịch
                  đã được ghi nhận trạng thái cần hoàn tiền, nhân viên Điện máy
                  HuaQuei sẽ liên hệ hỗ trợ hoàn tiền cho bạn trong thời gian
                  sớm nhất.
                </p>
                <button
                  type="button"
                  onClick={handleClose}
                  className="mt-5 px-5 py-2.5 bg-[#0B3D91] text-white rounded-lg text-sm font-medium hover:bg-blue-900 transition"
                >
                  Đóng
                </button>
              </div>
            ) : paid ? (
              <div className="py-10 text-center">
                <div className="text-5xl mb-3">✅</div>
                <p className="text-emerald-700 text-lg font-semibold">
                  Đã nhận thanh toán thành công!
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  Đang chuyển sang trang đơn hàng của bạn...
                </p>
              </div>
            ) : (
              <>
                <div className="text-center mb-4">
                  <img
                    src={qrData.qrUrl}
                    alt="VietQR"
                    className="mx-auto w-64 h-64 object-contain border rounded-lg"
                  />
                </div>

                <div className="bg-gray-50 rounded-xl p-4 mb-3 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Ngân hàng (BIN):</span>
                    <span className="font-semibold">{qrData.bankId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Số tài khoản:</span>
                    <span className="font-semibold font-mono">
                      {qrData.accountNo}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Chủ TK:</span>
                    <span className="font-semibold">{qrData.accountName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Số tiền:</span>
                    <span className="font-semibold text-emerald-700">
                      {qrData.amount.toLocaleString("vi-VN")} VND
                    </span>
                  </div>
                  <div className="flex justify-between items-start">
                    <span className="text-gray-600">Nội dung CK:</span>
                    <span className="font-semibold font-mono text-right break-all">
                      {qrData.content}
                    </span>
                  </div>
                </div>

                <div className="bg-yellow-50 border border-yellow-200 text-yellow-900 p-3 rounded-lg text-xs mb-3">
                  Vui lòng giữ nguyên <b>số tiền</b> và <b>nội dung chuyển khoản</b>. Hệ thống sẽ tự động xác nhận sau vài giây.
                </div>

                <div className="text-center text-sm">
                  {!isExpired ? (
                    <p className="text-gray-700">
                      Đang chờ thanh toán...{" "}
                      <span className="font-mono font-semibold text-[#0B3D91]">
                        {mm}:{ss}
                      </span>
                    </p>
                  ) : (
                    <p className="text-red-500">
                      Hết thời gian chờ. Vui lòng đóng và tạo lại giao dịch.
                    </p>
                  )}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default VietQRModal;
