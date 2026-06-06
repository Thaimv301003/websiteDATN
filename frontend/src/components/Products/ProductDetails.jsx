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

const ProductDetails = ({ productId }) => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  // SỬA: Lấy thêm similarProducts từ Redux store
  const { 
    selectedProduct, 
    similarProducts, 
    loading: productLoading, 
    similarProductsLoading, 
    error: productError 
  } = useSelector((state) => state.products);
  
  const { user, guestId } = useSelector((state) => state.auth);
  const { loading: cartLoading } = useSelector((state) => state.cart);
  
  const [mainImage, setMainImage] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);

  const colorMap = {
    Trắng: "#FFFFFF",
    Đen: "#000000",
    "Xanh Dương": "#0000FF",
    Xám: "#808080",
    "Xanh Đậm": "#003087",
    "Xanh Nhạt": "#ADD8E6",
    "Xanh Lá": "#008000",
    "Xanh Ô Liu": "#808000",
    Đỏ: "#FF0000",
    "Xám Nhạt": "#D3D3D3",
    "Xám Đậm": "#A9A9A9",
    "Xanh Lục": "#008000",
    "Hồng Phấn": "#FFB6C1",
    Be: "#F5F5DC",
    Nâu: "#A52A2A",
    "Nâu Nhạt": "#DEB887",
    Kaki: "#C3B091",
  };

  const productFetchId = productId || id;

  useEffect(() => {
    if (productFetchId) {
      dispatch(fetchProductsDetails(productFetchId));
      dispatch(fetchSimilarProducts({ id: productFetchId }));
    }
  }, [dispatch, productFetchId]);

  useEffect(() => {
    if (selectedProduct?.images?.length > 0) {
      setMainImage(selectedProduct.images[0].url);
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
    if (!selectedSize || !selectedColor) {
      toast.error("Vui lòng chọn kích cỡ và màu trước khi thêm vào giỏ hàng!", {
        duration: 1000,
      });
      return;
    }

    dispatch(
      addToCart({
        productId: productFetchId,
        quantity,
        size: selectedSize,
        color: selectedColor,
        guestId,
        userId: user?._id,
        name: selectedProduct.name,
        price: selectedProduct.price,
        discountPrice: selectedProduct.discountPrice || null,
        image: mainImage,
      })
    ).catch((error) => {
      toast.error("Lỗi khi thêm vào giỏ hàng: " + error.message, {
        duration: 1000,
      });
    });
  };

  const handleBuyNow = () => {
    if (!selectedSize || !selectedColor) {
      toast.error("Vui lòng chọn kích cỡ và màu trước khi thanh toán!", {
        duration: 1000,
      });
      return;
    }

    dispatch(
      addToCart({
        productId: productFetchId,
        quantity,
        size: selectedSize,
        color: selectedColor,
        guestId,
        userId: user?._id,
        name: selectedProduct.name,
        price: selectedProduct.price,
        discountPrice: selectedProduct.discountPrice || null,
        image: mainImage,
      })
    )
      .then(() => {
        dispatch(fetchCart({ userId: user?._id, guestId }));
        if (!user) {
          navigate("/login?redirect=checkout");
        } else {
          navigate("/checkout");
        }
      })
      .catch((error) => {
        toast.error("Lỗi khi thêm vào giỏ hàng: " + error.message, {
          duration: 1000,
        });
      });
  };

  // SỬA: Thêm log để debug
  useEffect(() => {
    console.log("similarProducts:", similarProducts);
    console.log("similarProductsLoading:", similarProductsLoading);
  }, [similarProducts, similarProductsLoading]);

  if (productLoading) return <p>Đang tải...</p>;
  if (productError) return <p>Lỗi: {productError}</p>;

  return (
    <div className="p-6">
      {selectedProduct && (
        <div className="max-w-6xl mx-auto bg-white p-8 rounded-lg">
          <div className="flex flex-col md:flex-row">
            <div className="hidden md:flex flex-col space-y-4 mr-6">
              {selectedProduct.images.map((image, index) => (
                <img
                  key={index}
                  src={image.url}
                  alt={image.altText || `Thumbnail ${index}`}
                  className={`w-20 h-20 object-cover rounded-lg cursor-pointer border ${
                    mainImage === image.url ? "border-black" : "border-gray-300"
                  }`}
                  onClick={() => setMainImage(image.url)}
                />
              ))}
            </div>
            <div className="md:w-1/2">
              <img
                src={mainImage}
                alt="Main Product"
                className="w-full h-auto object-cover rounded-lg mb-4"
              />
            </div>
            <div className="md:w-1/2 md:ml-10">
              <h1 className="text-2xl md:text-3xl font-semibold mb-2">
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
                <p className="text-xs text-gray-500 mb-4 italic">Chưa có đánh giá nào cho sản phẩm này.</p>
              )}
              <p className="text-lg text-gray-600 mb-1 line-through">
                {selectedProduct.discountPrice &&
                  `${selectedProduct.price.toLocaleString("vi-VN")} VND`}
              </p>
              <p className="text-xl text-red-500 font-semibold mb-2">
                {selectedProduct.discountPrice
                  ? `${selectedProduct.discountPrice.toLocaleString("vi-VN")} VND`
                  : `${selectedProduct.price.toLocaleString("vi-VN")} VND`}
              </p>
              <p className="text-gray-600 mb-4">{selectedProduct.description}</p>
              <div className="mb-4">
                <p className="text-gray-700">Màu:</p>
                <div className="flex gap-2 mt-2">
                  {selectedProduct.colors.map((color) => (
                    <button
                      key={color}
                      onClick={() =>
                        selectedProduct.countInStock > 0 &&
                        setSelectedColor(color)
                      }
                      disabled={selectedProduct.countInStock === 0}
                      className={`w-8 h-8 rounded-full border ${
                        selectedColor === color
                          ? "border-4 border-black"
                          : "border-gray-300"
                      } ${
                        selectedProduct.countInStock === 0
                          ? "opacity-50 cursor-not-allowed"
                          : ""
                      }`}
                      style={{
                        backgroundColor: colorMap[color] || "#CCCCCC",
                      }}
                      title={color}
                    ></button>
                  ))}
                </div>
              </div>
              <div className="mb-4">
                <p className="text-gray-700">Kích cỡ:</p>
                <div className="flex gap-2 mt-2">
                  {selectedProduct.sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() =>
                        selectedProduct.countInStock > 0 &&
                        setSelectedSize(size)
                      }
                      disabled={selectedProduct.countInStock === 0}
                      className={`px-4 py-2 rounded border ${
                        selectedSize === size ? "bg-black text-white" : ""
                      } ${
                        selectedProduct.countInStock === 0
                          ? "opacity-50 cursor-not-allowed"
                          : ""
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mb-6">
                <p className="text-gray-700">Số lượng:</p>
                <div className="flex items-center space-x-4 mt-2">
                  <button
                    onClick={() => handleQuantityChange("minus")}
                    disabled={quantity <= 1 || selectedProduct.countInStock === 0}
                    className={`px-2 py-1 bg-gray-200 rounded text-lg ${
                      quantity <= 1 || selectedProduct.countInStock === 0
                        ? "opacity-50 cursor-not-allowed"
                        : "hover:bg-gray-300"
                    }`}
                  >
                    -
                  </button>
                  <span className="text-lg">{quantity}</span>
                  <button
                    onClick={() => handleQuantityChange("plus")}
                    disabled={quantity >= selectedProduct.countInStock || selectedProduct.countInStock === 0}
                    className={`px-2 py-1 bg-gray-200 rounded text-lg ${
                      quantity >= selectedProduct.countInStock || selectedProduct.countInStock === 0
                        ? "opacity-50 cursor-not-allowed"
                        : "hover:bg-gray-300"
                    }`}
                  >
                    +
                  </button>
                  <span className="text-gray-600 text-sm ml-4">
                    Còn {selectedProduct.countInStock} sản phẩm trong kho
                  </span>
                </div>
              </div>
              <button
                onClick={handleAddToCart}
                disabled={cartLoading || selectedProduct.countInStock === 0}
                className={`bg-black text-white py-2 px-6 rounded w-full mb-4 ${
                  cartLoading || selectedProduct.countInStock === 0
                    ? "cursor-not-allowed opacity-50"
                    : "hover:bg-gray-900"
                }`}
              >
                {selectedProduct.countInStock === 0
                  ? "HẾT HÀNG"
                  : cartLoading
                  ? "Đang thêm vào giỏ..."
                  : "THÊM VÀO GIỎ HÀNG"}
              </button>
              <button
                onClick={handleBuyNow}
                disabled={cartLoading || selectedProduct.countInStock === 0}
                className={`bg-green-600 text-white py-2 px-6 rounded w-full mb-6 ${
                  cartLoading || selectedProduct.countInStock === 0
                    ? "cursor-not-allowed opacity-50"
                    : "hover:bg-green-700"
                }`}
              >
                THANH TOÁN NGAY
              </button>
              <div className="mt-10 text-gray-700">
                <h3 className="text-xl font-bold mb-4">Đặc điểm</h3>
                <table className="w-full text-left text-sm text-gray-600">
                  <tbody>
                    <tr>
                      <td className="py-1">Hãng</td>
                      <td className="py-1">{selectedProduct.brand}</td>
                    </tr>
                    <tr>
                      <td className="py-1">Chất liệu</td>
                      <td className="py-1">{selectedProduct.material}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Section Đánh giá từ khách hàng */}
          <div className="mt-16 border-t pt-10">
            <h3 className="text-xl sm:text-2xl font-bold mb-6 text-gray-800">
              Đánh giá từ khách hàng ({selectedProduct.reviews?.length || 0})
            </h3>
            
            {selectedProduct.reviews && selectedProduct.reviews.length > 0 ? (
              <div className="space-y-6">
                {selectedProduct.reviews.map((review) => (
                  <div key={review._id} className="p-5 bg-gray-50 rounded-2xl border border-gray-100 flex flex-col sm:flex-row gap-4">
                    {/* User Avatar Placeholder */}
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 rounded-full bg-yellow-100 text-yellow-800 font-bold flex items-center justify-center text-lg shadow-inner">
                        {review.name?.charAt(0).toUpperCase() || "U"}
                      </div>
                    </div>
                    {/* Review Content */}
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
                      
                      {/* Rating Stars */}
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
                      
                      <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">{review.comment}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                <svg className="mx-auto h-12 w-12 text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                <p className="text-gray-500 text-sm italic">Sản phẩm này chưa có đánh giá nào. Hãy là người mua hàng đầu tiên đánh giá nhé!</p>
              </div>
            )}
          </div>

          {/* SỬA: Sử dụng similarProducts thay vì selectedProduct.similarProducts */}
          <div className="mt-20">
            <h2 className="text-2xl text-center font-medium mb-4">
              Có Thể Bạn Sẽ Thích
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
