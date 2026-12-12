import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import { clearCart } from "../redux/slices/cartSlice";
import { fetchUserOrders } from "../redux/slices/orderSlice";

const OrderConfirmationPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { paymentMethod } = location.state || {};
  const { checkout } = useSelector((state) => state.checkout);

  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const zalopayStatusFromUrl = urlParams.get("status");
    const appTransIdFromUrl = urlParams.get("apptransid");

    if (zalopayStatusFromUrl === "1" && appTransIdFromUrl) {
      dispatch(clearCart());
      localStorage.removeItem("cart");
      dispatch(fetchUserOrders());
      navigate("/my-orders", { replace: true });
      return;
    }

    if (location.state?.checkoutId || checkout?._id) {
      dispatch(clearCart());
      localStorage.removeItem("cart");
      dispatch(fetchUserOrders());
      return;
    }

    navigate("/my-orders");
  }, [dispatch, navigate, location, checkout]);

  const calculatedEstimatedDelivery = (createdAt) => {
    const orderDate = new Date(createdAt);
    orderDate.setDate(orderDate.getDate() + 2);
    return orderDate.toLocaleDateString("vi-VN");
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white my-8">
      <h1 className="text-3xl md:text-4xl font-bold text-center text-[#0B3D91] mb-8">
        Cảm ơn bạn đã đặt hàng tại Điện máy HuaQuei!
      </h1>

      {checkout && (
        <div className="p-6 rounded-2xl border shadow-sm">
          <div className="flex flex-col sm:flex-row justify-between mb-8 gap-2">
            <div>
              <h2 className="text-xl font-semibold">
                Mã phiên đơn: {checkout._id}
              </h2>
              <p className="text-gray-500 text-sm">
                Ngày đặt:{" "}
                {new Date(checkout.createdAt).toLocaleDateString("vi-VN")}
              </p>
            </div>
            <div className="sm:text-right">
              <p className="text-emerald-700 text-sm font-semibold">
                Dự kiến giao & lắp đặt:{" "}
                {calculatedEstimatedDelivery(checkout.createdAt)}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {checkout.needInstallation
                  ? "Có yêu cầu kỹ thuật viên lắp đặt tận nơi"
                  : "Giao hàng tiêu chuẩn"}
              </p>
            </div>
          </div>

          <div className="mb-8 space-y-4">
            {checkout.checkoutItems.map((item, idx) => {
              const price =
                typeof item.discountPrice === "number" && item.discountPrice > 0
                  ? item.discountPrice
                  : item.price || 0;
              const total = price * item.quantity;

              return (
                <div
                  key={`${item.productId}-${idx}`}
                  className="flex items-center border-b pb-3"
                >
                  <img
                    src={item.image || "/images/products/tv-qled-55.jpg"}
                    alt={item.name}
                    className="w-16 h-16 object-contain bg-gray-50 border p-1 rounded-md mr-4"
                  />
                  <div>
                    <h4 className="text-md font-semibold">{item.name}</h4>
                    <p className="text-sm text-gray-500">
                      {item.variant || "Tiêu chuẩn"} | {item.color} | BH{" "}
                      {item.warrantyMonths || 24} tháng
                    </p>
                  </div>
                  <div className="ml-auto text-right">
                    <p className="text-md font-semibold">
                      {price.toLocaleString("vi-VN")} VND
                    </p>
                    <p className="text-sm text-gray-500">
                      SL: {item.quantity} • Tổng: {total.toLocaleString("vi-VN")} VND
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            <div>
              <h4 className="text-lg font-semibold mb-2">
                Phương thức thanh toán
              </h4>
              <p className="text-gray-600">
                {paymentMethod || checkout.paymentMethod || "Không xác định"}
              </p>
            </div>

            <div>
              <h4 className="text-lg font-semibold mb-2">
                Thông tin giao hàng
              </h4>
              <p className="text-gray-600">{checkout.shippingAddress.address}</p>
              <p className="text-gray-600">{checkout.shippingAddress.city}</p>
              <p className="text-gray-600">
                Số điện thoại: {checkout.shippingAddress.phone}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderConfirmationPage;
