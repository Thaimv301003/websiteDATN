import React from "react";
import { RiDeleteBin3Line } from "react-icons/ri";
import { useDispatch } from "react-redux";
import {
  removeFromCart,
  updateCartItemQuantity,
} from "../../redux/slices/cartSlice";

const CartContents = ({ cart = { products: [] }, userId, guestId }) => {
  const dispatch = useDispatch();

  const handleUpdateQty = (
    productId,
    delta,
    quantity,
    variant,
    color,
    countInStock
  ) => {
    if (countInStock === 0) {
      alert("Sản phẩm đã hết hàng và sẽ sớm bị xóa khỏi giỏ.");
      return;
    }

    const newQuantity = quantity + delta;

    if (newQuantity >= 1 && newQuantity <= countInStock) {
      dispatch(
        updateCartItemQuantity({
          productId,
          quantity: newQuantity,
          guestId,
          userId,
          variant,
          color,
        })
      );
    } else if (newQuantity > countInStock) {
      alert(`Chỉ còn ${countInStock} sản phẩm trong kho.`);
    }
  };

  const handleRemoveFromCart = (productId, variant, color) => {
    dispatch(removeFromCart({ productId, guestId, userId, variant, color }));
  };

  if (!cart || !cart.products || cart.products.length === 0) {
    return <div className="text-center py-4">Giỏ hàng của bạn đang trống.</div>;
  }

  return (
    <div className="space-y-4">
      {cart.products.map((product, index) => {
        const variant = product.variant || "Tiêu chuẩn";
        return (
          <div
            key={`${product.productId}-${variant}-${product.color}-${index}`}
            className="flex items-start justify-between py-4 border-b"
          >
            <div className="flex items-start">
              <img
                src={product.image || "/images/products/tv-qled-55.jpg"}
                alt={product.name || "Sản phẩm"}
                className="w-20 h-20 object-contain bg-gray-50 border p-1 mr-4 rounded"
              />
              <div>
                <h3 className="text-sm font-semibold text-gray-900">
                  {product.name || "Sản phẩm không xác định"}
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Phiên bản: {variant} | Màu sắc: {product.color}
                </p>
                <p className="text-xs text-[#0B3D91] font-medium">
                  Bảo hành: {product.warrantyMonths || 24} tháng • Tồn kho:{" "}
                  {product.countInStock ?? "—"}
                </p>
                {product.countInStock === 0 && (
                  <p className="text-xs text-red-600 font-medium mt-1">
                    Hết hàng
                  </p>
                )}
                <div className="flex items-center mt-2">
                  <button
                    onClick={() =>
                      handleUpdateQty(
                        product.productId,
                        -1,
                        product.quantity,
                        variant,
                        product.color,
                        product.countInStock
                      )
                    }
                    className="border rounded px-2.5 py-0.5 text-base font-medium disabled:opacity-50"
                    disabled={product.quantity <= 1 || product.countInStock === 0}
                  >
                    -
                  </button>
                  <span className="mx-3 text-sm font-semibold">
                    {product.quantity}
                  </span>
                  <button
                    onClick={() =>
                      handleUpdateQty(
                        product.productId,
                        1,
                        product.quantity,
                        variant,
                        product.color,
                        product.countInStock
                      )
                    }
                    className="border rounded px-2.5 py-0.5 text-base font-medium disabled:opacity-50"
                    disabled={
                      product.quantity >= product.countInStock ||
                      product.countInStock === 0
                    }
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
            <div className="text-right ml-2">
              <p className="text-sm font-bold text-gray-900">
                {product.discountPrice > 0
                  ? `${product.discountPrice.toLocaleString("vi-VN")} VND`
                  : `${product.price.toLocaleString("vi-VN")} VND`}
              </p>
              {product.discountPrice > 0 && (
                <p className="text-xs text-gray-400 line-through">
                  {product.price.toLocaleString("vi-VN")} VND
                </p>
              )}
              <button
                onClick={() =>
                  handleRemoveFromCart(
                    product.productId,
                    variant,
                    product.color
                  )
                }
                className="mt-2"
                aria-label="Xóa sản phẩm"
              >
                <RiDeleteBin3Line className="h-5 w-5 text-red-600" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default CartContents;
