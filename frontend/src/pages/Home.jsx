import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import Hero from "../components/Layout/Hero";
import CategoryCollectionSection from "../components/Products/CategoryCollectionSection";
import NewArrivals from "../components/Products/NewArrivals";
import ProductGrid from "../components/Products/ProductGrid";
import FeaturedCollection from "../components/Products/FeaturedCollection";
import FeaturesSection from "../components/Products/FeaturesSection";
import { fetchProductsByFilters } from "../redux/slices/productSlice";
import axios from "axios";

const Home = () => {
  const dispatch = useDispatch();
  const { products, loading, error } = useSelector((state) => state.products);
  const [topSellers, setTopSellers] = useState([]);
  const [topSellersLoading, setTopSellersLoading] = useState(false);
  const [topSellersError, setTopSellersError] = useState(null);

  useEffect(() => {
    dispatch(
      fetchProductsByFilters({
        limit: 8,
      })
    );

    const fetchTopSellers = async () => {
      setTopSellersLoading(true);
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_BACKEND_URL}/api/products/top-sellers?limit=3`
        );
        setTopSellers(response.data);
      } catch (error) {
        setTopSellersError(
          error.response?.data?.message || "Lỗi khi tải sản phẩm bán chạy"
        );
      } finally {
        setTopSellersLoading(false);
      }
    };
    fetchTopSellers();
  }, [dispatch]);

  return (
    <div>
      <Hero />
      <CategoryCollectionSection />
      <NewArrivals />

      {/* Best Sellers */}
      <div className="container mx-auto max-w-[1200px] py-10 px-6">
        <h2 className="text-2xl md:text-3xl text-center font-bold mb-6 text-slate-900">
          Sản Phẩm Bán Chạy Nhất
        </h2>
        {topSellersLoading ? (
          <p className="text-center">Đang tải...</p>
        ) : topSellersError ? (
          <p className="text-red-500 text-center">Lỗi: {topSellersError}</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 justify-items-center">
            {Array.isArray(topSellers) && topSellers.length > 0 ? (
              topSellers.map((product) => (
                <Link
                  key={product._id}
                  to={`/product/${product._id}`}
                  className="block w-full"
                >
                  <div className="bg-white border border-gray-200 p-5 rounded-2xl shadow-sm hover:shadow-lg transition h-full flex flex-col justify-between">
                    <div>
                      <div className="w-full h-64 mb-4 bg-gray-50 border border-gray-100 rounded-xl flex items-center justify-center p-3">
                        <img
                          src={
                            product.images?.[0]?.url || "/images/products/tv-qled-55.jpg"
                          }
                          alt={
                            product.images?.[0]?.altText ||
                            product.name ||
                            "Sản phẩm"
                          }
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-semibold text-[#0B3D91]">
                          {product.brand || "HuaQuei"}
                        </span>
                        <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-semibold">
                          Đã bán {product.totalSold || 0}
                        </span>
                      </div>
                      <h3 className="text-base font-semibold mb-2 text-gray-900 line-clamp-2">
                        {product.name || "Không có tên"}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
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
              <p className="text-center col-span-3">Không có sản phẩm</p>
            )}
          </div>
        )}
      </div>

      {/* Featured Electronics Grid */}
      <div className="container mx-auto max-w-[1600px] py-10 px-6">
        <h2 className="text-2xl md:text-3xl text-center font-bold mb-6 text-slate-900">
          Sản Phẩm Điện Máy Nổi Bật
        </h2>
        <ProductGrid products={products} loading={loading} error={error} />
      </div>

      <FeaturedCollection />
      <FeaturesSection />
    </div>
  );
};

export default Home;
