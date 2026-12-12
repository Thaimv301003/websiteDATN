import React from "react";
import { Link } from "react-router-dom";

const ProductGrid = ({ products = [], loading, error }) => {
  if (loading) {
    return <p className="text-center py-8 text-gray-600">Đang tải sản phẩm...</p>;
  }

  if (error) {
    return <p className="text-red-500 text-center py-8">Lỗi: {error}</p>;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {Array.isArray(products) && products.length > 0 ? (
        products.map((product) => (
          <Link key={product._id} to={`/product/${product._id}`} className="block group">
            <div className="bg-white border border-gray-200 p-4 rounded-xl shadow-sm hover:shadow-lg transition h-full flex flex-col justify-between">
              <div>
                <div className="w-full h-60 mb-4 bg-gray-50 border border-gray-100 rounded-lg overflow-hidden flex items-center justify-center p-2">
                  <img
                    src={product.images?.[0]?.url || "/images/products/tv-qled-55.jpg"}
                    alt={
                      product.images?.[0]?.altText || product.name || "Sản phẩm điện máy"
                    }
                    className="w-full h-full object-contain group-hover:scale-105 transition duration-300"
                  />
                </div>

                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-semibold text-[#0B3D91]">
                    {product.brand || "HuaQuei"}
                  </span>
                  <span className="bg-blue-50 text-[#0B3D91] px-2 py-0.5 rounded font-medium">
                    BH {product.warrantyMonths || 24} tháng
                  </span>
                </div>

                <h3 className="text-sm font-semibold mb-2 text-gray-900 line-clamp-2 min-h-[2.5rem]">
                  {product.name || "Không có tên"}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-100">
                {product.discountPrice > 0 ? (
                  <>
                    <span className="text-red-600 font-bold text-base">
                      {product.discountPrice.toLocaleString("vi-VN")} VND
                    </span>
                    <span className="text-gray-400 line-through text-xs">
                      {product.price.toLocaleString("vi-VN")} VND
                    </span>
                  </>
                ) : (
                  <span className="text-gray-900 font-bold text-base">
                    {product.price.toLocaleString("vi-VN")} VND
                  </span>
                )}
              </div>
            </div>
          </Link>
        ))
      ) : (
        <p className="col-span-full text-center text-gray-500 py-8">
          Không tìm thấy sản phẩm điện máy phù hợp.
        </p>
      )}
    </div>
  );
};

export default ProductGrid;
