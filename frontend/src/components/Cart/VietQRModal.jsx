import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { clearCart } from "../../redux/slices/cartSlice";
import { fetchUserOrders } from "../../redux/slices/orderSlice";

const COUNTDOWN_SECONDS = 15 * 60; // 15 phút
const POLL_INTERVAL_MS = 3000;

const VietQRModal = ({ checkoutId, onClose }) => {
  const [qrData, setQrData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [timeLeft, setTimeLeft] = useState(COUNTDOWN_SECONDS);
  const [paid, setPaid] = useState(false);
  const intervalRef = useRef(null);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // 1. Gọi backend tạo QR khi mở modal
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
        if (!cancelled) setQrData(res.data);
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message || err.message || "Lỗi tạo QR"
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

  // 2. Đếm ngược
  useEffect(() => {
    if (paid || timeLeft <= 0) return;
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, paid]);

  // 3. Poll trạng thái thanh toán
  useEffect(() => {
    if (!checkoutId || paid || timeLeft <= 0) return;

    intervalRef.current = setInterval(async () => {
      try {
        const res = await axios.get(
          `${import.meta.env.VITE_BACKEND_URL}/api/checkout/sepay/status/${checkoutId}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("userToken")}`,
            },
          }
        );
        if (res.data.isPaid) {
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
    }, POLL_INTERVAL_MS);

    return () => clearInterval(intervalRef.current);
  }, [checkoutId, paid, timeLeft, dispatch, navigate]);

  const mm = String(Math.floor(timeLeft / 60)).padStart(2, "0");
  const ss = String(timeLeft % 60).padStart(2, "0");

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full p-6 max-h-[90vh] overflow-y-auto relative">
        <button
          onClick={onClose}
          className="absolute top-3 right-4 text-2xl text-gray-400 hover:text-gray-700"
          aria-label="Đóng"
        >
          ✕
        </button>

        <h2 className="text-xl font-bold mb-1">Thanh toán bằng QR ngân hàng</h2>
        <p className="text-sm text-gray-500 mb-4">
          Mở app banking, quét mã bên dưới (hoặc chuyển khoản thủ công).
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
            {paid ? (
              <div className="py-10 text-center">
                <div className="text-5xl mb-3">✅</div>
                <p className="text-emerald-700 text-lg font-semibold">
                  Đã nhận thanh toán!
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  Đang chuyển sang trang đơn hàng...
                </p>
              </div>
            ) : (
              <>
                <div className="text-center mb-4">
                  <img
                    src={qrData.qrUrl}
                    alt="VietQR"
                    className="mx-auto w-64 h-64 object-contain border rounded"
                  />
                </div>

                <div className="bg-gray-50 rounded p-4 mb-3 space-y-2 text-sm">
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

                <div className="bg-yellow-50 border border-yellow-200 text-yellow-900 p-3 rounded text-xs mb-3">
                  ⚠️ Vui lòng chuyển khoản <b>đúng số tiền</b> và{" "}
                  <b>đúng nội dung</b>. Đơn sẽ được xác nhận tự động sau vài giây.
                </div>

                <div className="text-center text-sm">
                  {timeLeft > 0 ? (
                    <p className="text-gray-700">
                      ⏳ Đang chờ thanh toán...{" "}
                      <span className="font-mono font-semibold">
                        {mm}:{ss}
                      </span>
                    </p>
                  ) : (
                    <p className="text-red-500">
                      ⏰ Hết thời gian. Vui lòng đóng và tạo lại đơn.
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
