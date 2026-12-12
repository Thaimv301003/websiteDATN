import React from "react";
import { Link } from "react-router-dom";

const Hero = () => {
  return (
    <section className="relative bg-gradient-to-br from-slate-950 via-[#0B3D91] to-sky-700 text-white overflow-hidden">
      <div className="container mx-auto max-w-[1600px] px-6 py-16 md:py-24 lg:py-28 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        <div>
          <span className="inline-block bg-amber-400 text-slate-950 text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full mb-5">
            Siêu thị điện máy chính hãng
          </span>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight mb-5">
            Điện máy HuaQuei
            <span className="block text-sky-300 mt-1">
              Công Nghệ Cho Mọi Nhà
            </span>
          </h1>
          <p className="text-base md:text-lg text-slate-200 mb-8 max-w-xl leading-relaxed">
            Chuyên cung cấp Tivi 4K/OLED, Tủ lạnh Inverter, Máy giặt, Điều hòa và
            thiết bị gia dụng thông minh. Bảo hành chính hãng đến 36 tháng, giao
            hàng và lắp đặt tận nơi toàn quốc.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link
              to="/collections/all"
              className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-7 py-3.5 rounded-lg text-base transition shadow-lg"
            >
              Khám phá sản phẩm
            </Link>
            <Link
              to="/collections/all?category=Tivi"
              className="border border-white/40 hover:bg-white/10 text-white font-semibold px-7 py-3.5 rounded-lg text-base transition"
            >
              Xem Tivi & Âm thanh
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-4 flex flex-col justify-between">
            <div className="bg-white rounded-xl p-2 h-36 flex items-center justify-center mb-3 overflow-hidden">
              <img
                src="/images/products/tv-qled-55.jpg"
                alt="Smart Tivi 4K"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <p className="text-xs text-sky-300 font-semibold uppercase">Giải trí 4K</p>
              <p className="font-bold text-base">Smart Tivi QLED & OLED</p>
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-4 flex flex-col justify-between">
            <div className="bg-white rounded-xl p-2 h-36 flex items-center justify-center mb-3 overflow-hidden">
              <img
                src="/images/products/fridge-sbs-black.jpg"
                alt="Tủ lạnh Inverter"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <p className="text-xs text-sky-300 font-semibold uppercase">Tiết kiệm điện</p>
              <p className="font-bold text-base">Tủ lạnh Side by Side</p>
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-4 flex flex-col justify-between">
            <div className="bg-white rounded-xl p-2 h-36 flex items-center justify-center mb-3 overflow-hidden">
              <img
                src="/images/products/washer-front-gray.jpg"
                alt="Máy giặt lồng ngang"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <p className="text-xs text-sky-300 font-semibold uppercase">Giặt hơi nước</p>
              <p className="font-bold text-base">Máy giặt AI Inverter</p>
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-4 flex flex-col justify-between">
            <div className="bg-white rounded-xl p-2 h-36 flex items-center justify-center mb-3 overflow-hidden">
              <img
                src="/images/products/ac-inverter-hq.jpg"
                alt="Điều hòa Inverter"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <p className="text-xs text-sky-300 font-semibold uppercase">Làm lạnh nhanh</p>
              <p className="font-bold text-base">Điều hòa Gas R32</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
