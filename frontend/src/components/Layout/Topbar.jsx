import React from "react";
import { TbBrandMeta, TbBrandThreads } from "react-icons/tb";
import { IoLogoInstagram } from "react-icons/io";
const Topbar = () => {
  return (
    <div className="bg-[#ea2e02] text-white">
      <div className="container mx-auto max-w-[1800px] flex justify-between items-center py-3 px-4.5">
        <div className="hidden md:flex items-center space-x-4">
          <a
            href="https://www.facebook.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-gray-300"
          >
            <TbBrandMeta className="h-5 w-5" />
          </a>
          <a
            href="https://www.instagram.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-gray-300"
          >
            <IoLogoInstagram className="h-5 w-5" />
          </a>
          <a
            href="https://www.threads.net"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-gray-300"
          >
            <TbBrandThreads className="h-5 w-5" />
          </a>
        </div>
        <div className="text-sm text-center flex-grow">
          <span>
            Chúng tôi giao hàng toàn quốc - Nhanh chóng và đáng tin cậy!
          </span>
        </div>
        <div className="text-sm hidden md:block">
          <a href="tel:0965639274" className="hover:text-gray-300">
            0965639274
          </a>
        </div>
      </div>
    </div>
  );
};

export default Topbar;
