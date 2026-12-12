import React from "react";
import { useNavigate } from "react-router-dom";

const FeaturedCollection = () => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate("/collections/all");
    window.scrollTo(0, 0);
  };

  return (
    <section className="py-12 px-6 lg:px-0">
      <div className="container mx-auto max-w-[1600px] flex flex-col-reverse lg:flex-row items-center bg-gradient-to-r from-blue-50 to-sky-100 rounded-3xl overflow-hidden border border-blue-100">
        <div className="lg:w-1/2 p-8 lg:p-12 text-center lg:text-left">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#0B3D91] mb-2">
            Giải Pháp Nhà Thông Minh HuaQuei
          </h2>
          <h3 className="text-3xl lg:text-5xl font-extrabold text-slate-900 mb-5 leading-tight">
            Trang bị trọn gói, lắp đặt tận nơi
          </h3>
          <p className="text-base lg:text-lg text-gray-600 mb-7 leading-relaxed">
            Từ phòng khách giải trí 4K đến căn bếp tiện nghi chuẩn Inverter —
            Điện máy HuaQuei đồng hành cùng kỹ thuật viên chuyên nghiệp giao
            nhận và lắp đặt nhanh chóng tại nhà.
          </p>
          <button
            onClick={handleClick}
            className="bg-[#0B3D91] text-white px-7 py-3.5 rounded-lg text-base font-semibold hover:bg-blue-900 transition shadow"
          >
            Xem toàn bộ sản phẩm
          </button>
        </div>

        <div className="lg:w-1/2 w-full bg-slate-900 p-8 grid grid-cols-2 gap-4">
          <div className="bg-white rounded-xl p-2 h-44 flex items-center justify-center overflow-hidden">
            <img
              src="/images/products/ap-airfryer.jpg"
              alt="Gia dụng thông minh"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="bg-white rounded-xl p-2 h-44 flex items-center justify-center overflow-hidden">
            <img
              src="/images/products/audio-soundbar.jpg"
              alt="Âm thanh giải trí"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="bg-white rounded-xl p-2 h-44 flex items-center justify-center overflow-hidden">
            <img
              src="/images/products/tv-oled-lg.jpg"
              alt="Smart Tivi"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="bg-white rounded-xl p-2 h-44 flex items-center justify-center overflow-hidden">
            <img
              src="/images/products/ac-daikin.jpg"
              alt="Điều hòa Inverter"
              className="w-full h-full object-contain"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeaturedCollection;
