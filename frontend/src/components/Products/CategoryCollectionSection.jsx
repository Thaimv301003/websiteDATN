import React from "react";
import { useNavigate } from "react-router-dom";

const categories = [
  {
    name: "Tivi 4K & OLED",
    category: "Tivi",
    subtitle: "Hình ảnh sắc nét, âm thanh vòm rạp chiếu phim",
    image: "/images/products/tv-qled-55.jpg",
  },
  {
    name: "Tủ lạnh Inverter",
    category: "Tủ lạnh",
    subtitle: "Tiết kiệm điện, bảo quản thực phẩm tươi lâu",
    image: "/images/products/fridge-sbs-black.jpg",
  },
  {
    name: "Máy giặt & Sấy",
    category: "Máy giặt",
    subtitle: "Giặt hơi nước diệt khuẩn 99.9%, bảo vệ sợi vải",
    image: "/images/products/washer-front-gray.jpg",
  },
  {
    name: "Điều hòa Tiết kiệm điện",
    category: "Điều hòa",
    subtitle: "Làm lạnh tức thì, lọc bụi mịn PM2.5",
    image: "/images/products/ac-inverter-hq.jpg",
  },
];

const CategoryCollectionSection = () => {
  const navigate = useNavigate();

  const handleClick = (category) => {
    navigate(`/collections/all?category=${encodeURIComponent(category)}`);
    window.scrollTo(0, 0);
  };

  return (
    <section className="py-12 px-4 lg:px-0">
      <div className="container mx-auto max-w-[1600px] px-6">
        <div className="text-center mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
            Danh Mục Điện Máy Nổi Bật
          </h2>
          <p className="text-gray-600 mt-2">
            Chọn nhanh nhóm thiết bị phù hợp cho gia đình bạn
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat) => (
            <div
              key={cat.category}
              onClick={() => handleClick(cat.category)}
              className="group cursor-pointer bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition"
            >
              <div className="bg-gray-50 p-4 flex items-center justify-center h-56 overflow-hidden border-b border-gray-100">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="h-48 w-full object-contain group-hover:scale-105 transition duration-300"
                />
              </div>
              <div className="p-5">
                <h3 className="text-lg font-bold text-slate-900 mb-1">
                  {cat.name}
                </h3>
                <p className="text-sm text-gray-500 mb-3">{cat.subtitle}</p>
                <span className="text-sm font-semibold text-[#0B3D91] group-hover:underline">
                  Xem ngay →
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CategoryCollectionSection;
