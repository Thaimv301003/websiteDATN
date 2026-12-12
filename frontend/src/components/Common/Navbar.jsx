import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  HiOutlineUser,
  HiOutlineShoppingBag,
  HiBars3BottomRight,
} from "react-icons/hi2";
import SearchBar from "./SearchBar";
import CartDrawer from "../Layout/CartDrawer";
import { IoMdClose } from "react-icons/io";
import { useSelector } from "react-redux";

const navCategories = [
  { label: "Tivi", query: "Tivi" },
  { label: "Tủ lạnh", query: "Tủ lạnh" },
  { label: "Máy giặt", query: "Máy giặt" },
  { label: "Điều hòa", query: "Điều hòa" },
  { label: "Gia dụng", query: "Gia dụng" },
  { label: "Âm thanh", query: "Âm thanh" },
];

const Navbar = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [navDrawerOpen, setNavDrawerOpen] = useState(false);
  const { cart } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.auth);

  const cartItemCount =
    cart?.products?.reduce((total, product) => total + product.quantity, 0) ||
    0;

  const toggleNavDrawer = () => setNavDrawerOpen(!navDrawerOpen);
  const toggleCartDrawer = () => setDrawerOpen(!drawerOpen);

  return (
    <>
      <nav className="container mx-auto max-w-[1800px] flex items-center justify-between py-4 px-6 relative">
        {/* Left - Logo */}
        <div>
          <Link
            to="/"
            className="text-xl sm:text-2xl font-bold tracking-tight flex items-center gap-2 text-slate-900"
          >
            <span className="bg-[#0B3D91] text-white px-2.5 py-0.5 rounded-md text-sm font-extrabold tracking-wider">
              HQ
            </span>
            <span>Điện máy HuaQuei</span>
          </Link>
        </div>

        {/* Center navigation links */}
        <div className="hidden lg:flex space-x-6">
          {navCategories.map((item) => (
            <Link
              key={item.query}
              to={`/collections/all?category=${encodeURIComponent(item.query)}`}
              className="text-gray-700 hover:text-[#0B3D91] text-sm font-semibold uppercase transition"
            >
              {item.label}
            </Link>
          ))}
        </div>

        {/* Right - Icons */}
        <div className="flex items-center space-x-4">
          {user && user.role === "admin" && (
            <Link
              to="/admin"
              className="block bg-[#0B3D91] px-2.5 py-1 rounded text-xs font-semibold text-white hover:bg-blue-900 transition"
            >
              Admin
            </Link>
          )}

          <Link to="/profile" className="hover:text-[#0B3D91]">
            <HiOutlineUser className="h-6 w-6 text-gray-700" />
          </Link>
          <button
            onClick={toggleCartDrawer}
            className="relative hover:text-[#0B3D91]"
          >
            <HiOutlineShoppingBag className="h-6 w-6 text-gray-700" />
            {cartItemCount > 0 && (
              <span className="absolute -top-1.5 -right-2 bg-[#ea2e0e] text-white text-xs rounded-full px-1.5 py-0.5 leading-none">
                {cartItemCount}
              </span>
            )}
          </button>

          <div className="overflow-hidden">
            <SearchBar />
          </div>

          <button onClick={toggleNavDrawer} className="lg:hidden">
            <HiBars3BottomRight className="h-6 w-6 text-gray-700" />
          </button>
        </div>
      </nav>

      <CartDrawer drawerOpen={drawerOpen} toggleCartDrawer={toggleCartDrawer} />

      {/* Mobile navigation */}
      <div
        className={`fixed top-0 left-0 w-3/4 sm:w-1/2 md:w-1/3 h-full bg-white shadow-lg transform transition-transform duration-300 z-50 ${
          navDrawerOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex justify-between items-center p-4 border-b">
          <span className="font-bold text-[#0B3D91]">Điện máy HuaQuei</span>
          <button onClick={toggleNavDrawer}>
            <IoMdClose className="h-6 w-6 text-gray-600" />
          </button>
        </div>
        <div className="p-4">
          <h2 className="text-lg font-semibold mb-4 text-gray-800">Danh mục sản phẩm</h2>
          <nav className="space-y-3">
            <Link
              to="/collections/all"
              onClick={toggleNavDrawer}
              className="block text-gray-700 hover:text-[#0B3D91] font-medium py-1"
            >
              Tất cả sản phẩm
            </Link>
            {navCategories.map((item) => (
              <Link
                key={item.query}
                to={`/collections/all?category=${encodeURIComponent(item.query)}`}
                onClick={toggleNavDrawer}
                className="block text-gray-600 hover:text-[#0B3D91] py-1"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </>
  );
};

export default Navbar;
