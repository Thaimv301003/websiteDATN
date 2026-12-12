import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import ProductGrid from "./ProductGrid";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchProductsDetails,
  fetchSimilarProducts,
} from "../../redux/slices/productSlice";
import { addToCart, fetchCart } from "../../redux/slices/cartSlice";

const colorMap = {
  Đen: "#111827",
  Bạc: "#C0C0C0",
  Trắng: "#F9FAFB",
  "Xám Titan": "#4B5563",
  "Xanh Đen": "#1E3A5F",
  "Vàng Đồng": "#B48A5A",
  Inox: "#9CA3AF",
};

const ProductDetails = ({ productId }) => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    selectedProduct,
    similarProducts,
    loading: productLoading,
    similarProductsLoading,
    error: productError,
  } = useSelector((state) => state.products);

  const { user, guestId } = useSelector((state) => state.auth);
  const { loading: cartLoading } = useSelector((state) => state.cart);

  const [mainImage, setMainImage] = useState("");
  const [selectedVariant, setSelectedVariant] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);

  const productFetchId = productId || id;

  useEffect(() => {
    if (productFetchId) {
      dispatch(fetchProductsDetails(productFetchId));
      dispatch(fetchSimilarProducts({ id: productFetchId }));
    }
  }, [dispatch, productFetchId]);

  useEffect(() => {
    if (selectedProduct) {
      if (selectedProduct.images?.length > 0) {
        setMainImage(selectedProduct.images[0].url);
      }
      setSelectedVariant(selectedProduct.variants?.[0] || "Tiêu chuẩn");
      setSelectedColor(selectedProduct.colors?.[0] || "Đen");
      setQuantity(1);
    }
  }, [selectedProduct]);

  const handleQuantityChange = (action) => {
    if (action === "plus" && quantity < selectedProduct.countInStock) {
      setQuantity((prev) => prev + 1);
    }
    if (action === "minus" && quantity > 1) {
      setQuantity((prev) => prev - 1);
    }
  };

  const handleAddToCart = () => {
    if (!selectedVariant || !selectedColor) {
      toast.error("Vui lòng chọn phiên bản và màu sắc trước khi thêm vào giỏ!", {
        duration: 1500,
      });
      return;
    }

    dispatch(
      addToCart({
        productId: productFetchId,
        quantity,
        variant: selectedVariant,
        color: selectedColor,
        guestId,
        userId: user?._id,
      })
    )
      .unwrap()
      .then(() => {
        toast.success("Đã thêm sản phẩm vào giỏ hàng!", { duration: 1500 });
      })
      .catch((error) => {
        toast.error("Lỗi khi thêm vào giỏ hàng: " + error, { duration: 2000 });
      });
  };

  const handleBuyNow = () => {
    if (!selectedVariant || !selectedColor) {
      toast.error("Vui lòng chọn phiên bản và màu sắc trước khi thanh toán!", {
        duration: 1500,
      });
      return;
    }

    dispatch(
      addToCart({
        productId: productFetchId,
        quantity,
        variant: selectedVariant,
        color: selectedColor,
        guestId,
        userId: user?._id,
      })
    )
      .unwrap()
      .then(() => {
        dispatch(fetchCart({ userId: user?._id, guestId }));
        if (!user) {
          navigate("/login?redirect=checkout");
        } else {
          navigate("/checkout");
        }
      })
      .catch((error) => {
        toast.error("Lỗi khi thêm vào giỏ hàng: " + error, { duration: 2000 });
      });
  };

  if (productLoading) return <p className="text-center py-12">Đang tải thông tin thiết bị...</p>;
  if (productError) return <p className="text-center py-12 text-red-500">Lỗi: {productError}</p>;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {selectedProduct && (
        <div className="max-w-6xl mx-auto bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex flex-col md:flex-row">
            {/* Thumbnails */}
            <div className="hidden md:flex flex-col space-y-4 mr-6">
              {selectedProduct.images?.map((image, index) => (
                <img
                  key={index}
                  src={image.url}
                  alt={image.altText || `Ảnh ${index + 1}`}
                  className={`w-20 h-20 object-contain bg-gray-50 rounded-lg cursor-pointer border p-1 ${
                    mainImage === image.url ? "border-[#0B3D91] ring-2 ring-[#0B3D91]" : "border-gray-300"
                  }`}
                  onClick={() => setMainImage(image.url)}
                />
              ))}
            </div>

            {/* Main image */}
            <div className="md:w-1/2">
              <div className="bg-gray-50 border border-gray-200 rounded-2xl p-6 flex items-center justify-center mb-4 h-[360px] md:h-[440px]">
                <img
                  src={mainImage || "/images/products/tv-qled-55.jpg"}
                  alt={selectedProduct.name}
                  className="max-h-full w-auto object-contain"
                />
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs bg-blue-50/70 p-4 rounded-xl border border-blue-100">
                <div>
                  <span className="text-gray-500 block">Bảo hành chính hãng</span>
                  <span className="font-bold text-[#0B3D91] text-sm">
                    {selectedProduct.warrantyMonths || 24} tháng
                  </span>
                </div>
                <div>
                  <span className="text-gray-500 block">Xuất xứ</span>
                  <span className="font-bold text-slate-800 text-sm">
                    {selectedProduct.origin || "Việt Nam"}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500 block">Mã Model</span>
                  <span className="font-semibold text-slate-800">
                    {selectedProduct.modelCode || selectedProduct.sku}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500 block">Lắp đặt</span>
                  <span className="font-semibold text-emerald-700">
                    Hỗ trợ tận nơi
                  </span>
                </div>
              </div>
            </div>

            {/* Product info */}
            <div className="md:w-1/2 md:ml-10 mt-6 md:mt-0">
              <div className="flex items-center gap-2 mb-2">
                <span className="bg-blue-100 text-[#0B3D91] text-xs font-bold px-2.5 py-1 rounded-full">
                  {selectedProduct.brand}
                </span>
                <span className="bg-gray-100 text-gray-700 text-xs font-medium px-2.5 py-1 rounded-full">
                  {selectedProduct.category}
                </span>
                <span className="text-xs text-gray-400 font-mono">
                  SKU: {selectedProduct.sku}
                </span>
              </div>

              <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mb-3">
                {selectedProduct.name}
              </h1>

              {selectedProduct.rating > 0 ? (
                <div className="flex items-center space-x-2 mb-4">
                  <div className="flex text-yellow-400">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <svg
                        key={star}
                        className={`w-5 h-5 ${
                          star <= Math.round(selectedProduct.rating)
                            ? "fill-current"
                            : "text-gray-300"
                        }`}
                        viewBox="0 0 20 20"
                        fill="none"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1.5"
                          d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"
                        />
                      </svg>
                    ))}
                  </div>
                  <span className="text-sm font-semibold text-gray-600">
                    {selectedProduct.rating.toFixed(1)} / 5 ({selectedProduct.numReviews} đánh giá)
                  </span>
                </div>
              ) : (
                <p className="text-xs text-gray-500 mb-4 italic">
                  Chưa có đánh giá nào cho sản phẩm này.
                </p>
              )}

              {selectedProduct.discountPrice > 0 && (
                <p className="text-base text-gray-400 line-through">
                  {selectedProduct.price.toLocaleString("vi-VN")} VND
                </p>
              )}
              <p className="text-2xl text-red-600 font-extrabold mb-4">
                {selectedProduct.discountPrice > 0
                  ? `${selectedProduct.discountPrice.toLocaleString("vi-VN")} VND`
                  : `${selectedProduct.price.toLocaleString("vi-VN")} VND`}
              </p>

              <p className="text-gray-600 mb-5 leading-relaxed text-sm">
                {selectedProduct.description}
              </p>

              {/* Color selector */}
              <div className="mb-4">
                <p className="text-gray-700 text-sm font-semibold">
                  Màu sắc: <span className="text-slate-900">{selectedColor}</span>
                </p>
                <div className="flex gap-2.5 mt-2">
                  {selectedProduct.colors?.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() =>
                        selectedProduct.countInStock > 0 && setSelectedColor(color)
                      }
                      disabled={selectedProduct.countInStock === 0}
                      className={`w-8 h-8 rounded-full border ${
                        selectedColor === color
                          ? "ring-2 ring-[#0B3D91] ring-offset-2 border-black"
                          : "border-gray-300"
                      } ${
                        selectedProduct.countInStock === 0
                          ? "opacity-50 cursor-not-allowed"
                          : ""
                      }`}
                      style={{ backgroundColor: colorMap[color] || "#CCCCCC" }}
                      title={color}
                    />
                  ))}
                </div>
              </div>

              {/* Variant selector */}
              <div className="mb-5">
                <p className="text-gray-700 text-sm font-semibold">
                  Phiên bản / Dung tích / Công suất:
                </p>
                <div className="flex flex-wrap gap-2 mt-2">
                  {selectedProduct.variants?.map((variant) => (
                    <button
                      key={variant}
                      type="button"
                      onClick={() =>
                        selectedProduct.countInStock > 0 &&
                        setSelectedVariant(variant)
                      }
                      disabled={selectedProduct.countInStock === 0}
                      className={`px-4 py-2 rounded-lg text-sm font-medium border transition ${
                        selectedVariant === variant
                          ? "bg-[#0B3D91] text-white border-[#0B3D91]"
                          : "bg-white text-gray-800 border-gray-300 hover:border-[#0B3D91]"
                      } ${
                        selectedProduct.countInStock === 0
                          ? "opacity-50 cursor-not-allowed"
                          : ""
                      }`}
                    >
                      {variant}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity */}
              <div className="mb-6">
                <p className="text-gray-700 text-sm font-semibold">Số lượng:</p>
                <div className="flex items-center space-x-4 mt-2">
                  <button
                    type="button"
                    onClick={() => handleQuantityChange("minus")}
                    disabled={quantity <= 1 || selectedProduct.countInStock === 0}
                    className="px-3 py-1 bg-gray-200 rounded text-lg disabled:opacity-50"
                  >
                    -
                  </button>
                  <span className="text-lg font-semibold">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => handleQuantityChange("plus")}
                    disabled={
                      quantity >= selectedProduct.countInStock ||
                      selectedProduct.countInStock === 0
                    }
                    className="px-3 py-1 bg-gray-200 rounded text-lg disabled:opacity-50"
                  >
                    +
                  </button>
                  <span className="text-gray-600 text-sm ml-4">
                    Còn {selectedProduct.countInStock} sản phẩm trong kho
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
                <button
                  onClick={handleAddToCart}
                  disabled={cartLoading || selectedProduct.countInStock === 0}
                  className={`bg-slate-900 text-white py-3 px-6 rounded-xl font-semibold ${
                    cartLoading || selectedProduct.countInStock === 0
                      ? "cursor-not-allowed opacity-50"
                      : "hover:bg-slate-800"
                  }`}
                >
                  {selectedProduct.countInStock === 0
                    ? "HẾT HÀNG"
                    : cartLoading
                    ? "Đang thêm..."
                    : "THÊM VÀO GIỎ"}
                </button>
                <button
                  onClick={handleBuyNow}
                  disabled={cartLoading || selectedProduct.countInStock === 0}
                  className={`bg-[#0B3D91] text-white py-3 px-6 rounded-xl font-semibold ${
                    cartLoading || selectedProduct.countInStock === 0
                      ? "cursor-not-allowed opacity-50"
                      : "hover:bg-blue-900"
                  }`}
                >
                  MUA NGAY
                </button>
              </div>

              {/* Specifications Table */}
              <div className="mt-6 text-gray-700 border-t pt-6">
                <h3 className="text-lg font-bold mb-3 text-slate-900">
                  Thông số kỹ thuật
                </h3>
                <div className="rounded-xl overflow-hidden border border-gray-200">
                  <table className="w-full text-left text-sm">
                    <tbody>
                      <tr className="bg-gray-50 border-b">
                        <td className="py-2.5 px-4 font-medium text-gray-600 w-2/5">
                          Thương hiệu
                        </td>
                        <td className="py-2.5 px-4 font-semibold text-gray-900">
                          {selectedProduct.brand}
                        </td>
                      </tr>
                      <tr className="bg-white border-b">
                        <td className="py-2.5 px-4 font-medium text-gray-600">
                          Bảo hành chính hãng
                        </td>
                        <td className="py-2.5 px-4 font-semibold text-[#0B3D91]">
                          {selectedProduct.warrantyMonths || 24} tháng
                        </td>
                      </tr>
                      <tr className="bg-gray-50 border-b">
                        <td className="py-2.5 px-4 font-medium text-gray-600">
                          Xuất xứ
                        </td>
                        <td className="py-2.5 px-4 text-gray-900">
                          {selectedProduct.origin || "Việt Nam"}
                        </td>
                      </tr>
                      {Array.isArray(selectedProduct.specifications) &&
                        selectedProduct.specifications.map((spec, idx) => (
                          <tr
                            key={idx}
                            className={`${
                              idx % 2 === 0 ? "bg-white" : "bg-gray-50"
                            } border-b last:border-b-0`}
                          >
                            <td className="py-2.5 px-4 font-medium text-gray-600">
                              {spec.label}
                            </td>
                            <td className="py-2.5 px-4 text-gray-900">
                              {spec.value}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          {/* Reviews Section */}
          <div className="mt-16 border-t pt-10">
            <h3 className="text-xl sm:text-2xl font-bold mb-6 text-gray-800">
              Đánh giá từ khách hàng ({selectedProduct.reviews?.length || 0})
            </h3>

            {selectedProduct.reviews && selectedProduct.reviews.length > 0 ? (
              <div className="space-y-6">
                {selectedProduct.reviews.map((review) => (
                  <div
                    key={review._id}
                    className="p-5 bg-gray-50 rounded-2xl border border-gray-100 flex flex-col sm:flex-row gap-4"
                  >
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 rounded-full bg-blue-100 text-[#0B3D91] font-bold flex items-center justify-center text-lg shadow-inner">
                        {review.name?.charAt(0).toUpperCase() || "U"}
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2">
                        <h4 className="font-semibold text-gray-800">{review.name}</h4>
                        <span className="text-xs text-gray-400">
                          {new Date(review.createdAt).toLocaleDateString("vi-VN", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })}
                        </span>
                      </div>
                      <div className="flex text-yellow-400 mb-2.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <svg
                            key={star}
                            className={`w-4 h-4 ${
                              star <= review.rating ? "fill-current" : "text-gray-300"
                            }`}
                            viewBox="0 0 20 20"
                            fill="none"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="1.5"
                              d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"
                            />
                          </svg>
                        ))}
                      </div>
                      <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">
                        {review.comment}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                <p className="text-gray-500 text-sm italic">
                  Sản phẩm này chưa có đánh giá nào. Hãy đặt hàng và trải nghiệm để là người đầu tiên đánh giá!
                </p>
              </div>
            )}
          </div>

          {/* Similar Products */}
          <div className="mt-16">
            <h2 className="text-2xl text-center font-bold mb-6 text-slate-900">
              Sản Phẩm Điện Máy Tương Tự
            </h2>
            <ProductGrid
              products={similarProducts || []}
              loading={similarProductsLoading || productLoading}
              error={productError}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetails;
