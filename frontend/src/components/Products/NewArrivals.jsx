import React, { useEffect, useRef, useState } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { Link } from "react-router-dom";
import axios from "axios";

const NewArrivals = () => {
  const scrollRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [newArrivals, setNewArrivals] = useState([]);

  useEffect(() => {
    const fetchNewArrivals = async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_BACKEND_URL}/api/products/new-arrivals`
        );
        setNewArrivals(response.data);
      } catch (error) {
        console.error(error);
      }
    };
    fetchNewArrivals();
  }, []);

  const handleMouseDown = (e) => {
    setIsDragging(true);
    setStartX(e.pageX - scrollRef.current.offsetLeft);
    setScrollLeft(scrollRef.current.scrollLeft);
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    const x = e.pageX - scrollRef.current.offsetLeft;
    const walk = x - startX;
    scrollRef.current.scrollLeft = scrollLeft - walk;
  };

  const handleMouseUpOrLeave = () => setIsDragging(false);

  const scroll = (direction) => {
    const scrollAmount = direction === "left" ? -340 : 340;
    scrollRef.current?.scrollBy({ left: scrollAmount, behavior: "smooth" });
  };

  const updateScrollButtons = () => {
    const container = scrollRef.current;
    if (container) {
      const leftScroll = container.scrollLeft;
      const rightScrollable =
        container.scrollWidth > leftScroll + container.clientWidth + 1;
      setCanScrollLeft(leftScroll > 0);
      setCanScrollRight(rightScrollable);
    }
  };

  useEffect(() => {
    const container = scrollRef.current;
    if (container) {
      container.addEventListener("scroll", updateScrollButtons);
      updateScrollButtons();
      return () => container.removeEventListener("scroll", updateScrollButtons);
    }
  }, [newArrivals]);

  return (
    <section className="py-12 px-4 lg:px-0">
      <div className="container mx-auto max-w-[1600px] text-center mb-10 relative px-6">
        <h2 className="text-2xl md:text-3xl font-bold mb-2 text-slate-900">
          Sản Phẩm Điện Máy Mới Về
        </h2>
        <p className="text-base text-gray-600 mb-6">
          Cập nhật các model mới nhất, công nghệ tiết kiệm điện và bảo hành chính hãng.
        </p>

        <div className="flex justify-end space-x-2">
          <button
            onClick={() => scroll("left")}
            disabled={!canScrollLeft}
            className={`p-2 rounded border ${
              canScrollLeft
                ? "bg-white text-black hover:bg-gray-100"
                : "bg-gray-200 text-gray-400 cursor-not-allowed"
            }`}
          >
            <FiChevronLeft className="text-2xl" />
          </button>
          <button
            onClick={() => scroll("right")}
            disabled={!canScrollRight}
            className={`p-2 rounded border ${
              canScrollRight
                ? "bg-white text-black hover:bg-gray-100"
                : "bg-gray-200 text-gray-400 cursor-not-allowed"
            }`}
          >
            <FiChevronRight className="text-2xl" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className={`container mx-auto max-w-[1600px] px-6 overflow-x-auto flex space-x-6 relative ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
      >
        {newArrivals.map((product) => (
          <div
            key={product._id}
            className="min-w-[85%] sm:min-w-[45%] lg:min-w-[28%] bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition flex flex-col"
          >
            <Link to={`/product/${product._id}`} className="block">
              <div className="bg-gray-50 border-b border-gray-100 h-64 flex items-center justify-center p-3">
                <img
                  src={product.images?.[0]?.url || "/images/products/tv-qled-55.jpg"}
                  alt={product.images?.[0]?.altText || product.name}
                  className="w-full h-full object-contain"
                  draggable="false"
                />
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between text-xs text-gray-500 mb-1.5">
                  <span className="font-semibold text-[#0B3D91]">{product.brand}</span>
                  <span className="bg-blue-50 text-[#0B3D91] px-2 py-0.5 rounded font-medium">
                    BH {product.warrantyMonths || 24}T
                  </span>
                </div>
                <h4 className="font-semibold text-gray-900 truncate mb-2">
                  {product.name}
                </h4>
                <div className="flex items-center gap-2">
                  {product.discountPrice > 0 ? (
                    <>
                      <span className="text-red-600 font-bold">
                        {product.discountPrice.toLocaleString("vi-VN")} VND
                      </span>
                      <span className="text-gray-400 line-through text-xs">
                        {product.price.toLocaleString("vi-VN")} VND
                      </span>
                    </>
                  ) : (
                    <span className="text-gray-900 font-bold">
                      {product.price.toLocaleString("vi-VN")} VND
                    </span>
                  )}
                </div>
              </div>
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
};

export default NewArrivals;
