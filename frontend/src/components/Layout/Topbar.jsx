import React from "react";
import { TbBrandMeta, TbBrandThreads } from "react-icons/tb";
import { IoLogoInstagram } from "react-icons/io";

const Topbar = () => {
  return (
    <div className="bg-[#0B3D91] text-white">
      <div className="container mx-auto max-w-[1800px] flex justify-between items-center py-2.5 px-4">
        <div className="hidden md:flex items-center space-x-4">
          <a
            href="https://www.facebook.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-blue-200"
          >
            <TbBrandMeta className="h-5 w-5" />
          </a>
          <a
            href="https://www.instagram.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-blue-200"
          >
            <IoLogoInstagram className="h-5 w-5" />
          </a>
          <a
            href="https://www.threads.net"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-blue-200"
          >
            <TbBrandThreads className="h-5 w-5" />
          </a>
        </div>
        <div className="text-xs sm:text-sm text-center flex-grow font-medium">
          <span>
            Điện máy HuaQuei — Giao hàng & Lắp đặt tận nơi toàn quốc • Bảo hành chính hãng 100%
          </span>
        </div>
        <div className="text-sm hidden md:block font-semibold">
          <a href="tel:0965639274" className="hover:text-blue-200">
            Hotline: 0965639274
          </a>
        </div>
      </div>
    </div>
  );
};

export default Topbar;
