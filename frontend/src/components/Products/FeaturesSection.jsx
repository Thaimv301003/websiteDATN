import React from "react";
import {
  HiOutlineCreditCard,
  HiOutlineShieldCheck,
  HiOutlineTruck,
} from "react-icons/hi2";

const FeaturesSection = () => {
  return (
    <section className="py-14 px-6 bg-white border-t">
      <div className="container mx-auto max-w-[1600px] grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
        <div className="flex flex-col items-center p-4">
          <div className="p-4 rounded-full bg-blue-50 text-[#0B3D91] mb-4">
            <HiOutlineTruck className="text-2xl" />
          </div>
          <h4 className="font-bold tracking-tight mb-2 text-slate-900">
            MIỄN PHÍ GIAO HÀNG & LẮP ĐẶT
          </h4>
          <p className="text-gray-600 text-sm">
            Áp dụng cho đơn hàng điện máy từ 5.000.000 VND
          </p>
        </div>

        <div className="flex flex-col items-center p-4">
          <div className="p-4 rounded-full bg-blue-50 text-[#0B3D91] mb-4">
            <HiOutlineShieldCheck className="text-2xl" />
          </div>
          <h4 className="font-bold tracking-tight mb-2 text-slate-900">
            BẢO HÀNH CHÍNH HÃNG ĐẾN 36 THÁNG
          </h4>
          <p className="text-gray-600 text-sm">
            1 đổi 1 trong 30 ngày nếu có lỗi kỹ thuật từ nhà sản xuất
          </p>
        </div>

        <div className="flex flex-col items-center p-4">
          <div className="p-4 rounded-full bg-blue-50 text-[#0B3D91] mb-4">
            <HiOutlineCreditCard className="text-2xl" />
          </div>
          <h4 className="font-bold tracking-tight mb-2 text-slate-900">
            THANH TOÁN LINH HOẠT & BẢO MẬT
          </h4>
          <p className="text-gray-600 text-sm">
            Hỗ trợ COD, VietQR chuyển khoản tự động, ZaloPay & PayPal
          </p>
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
