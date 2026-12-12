import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

const categories = ["Tivi", "Tủ lạnh", "Máy giặt", "Điều hòa", "Gia dụng", "Âm thanh"];
const brands = [
  "HuaQuei",
  "Samsung",
  "LG",
  "Sony",
  "Panasonic",
  "Daikin",
  "Electrolux",
  "Toshiba",
];
const warranties = [
  { label: "Từ 12 tháng trở lên", value: "12" },
  { label: "Từ 24 tháng trở lên", value: "24" },
  { label: "Từ 36 tháng trở lên", value: "36" },
];
const colors = [
  "Đen",
  "Bạc",
  "Trắng",
  "Xám Titan",
  "Xanh Đen",
  "Vàng Đồng",
  "Inox",
];

const colorMap = {
  Đen: "#111827",
  Bạc: "#C0C0C0",
  Trắng: "#F9FAFB",
  "Xám Titan": "#4B5563",
  "Xanh Đen": "#1E3A5F",
  "Vàng Đồng": "#B48A5A",
  Inox: "#9CA3AF",
};

const MAX_PRICE = 50000000;

const FilterSidebar = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [filters, setFilters] = useState({
    category: "",
    minWarranty: "",
    color: "",
    brand: [],
    minPrice: 0,
    maxPrice: MAX_PRICE,
  });

  const [priceRange, setPriceRange] = useState([0, MAX_PRICE]);

  useEffect(() => {
    const params = Object.fromEntries([...searchParams]);

    setFilters({
      category: params.category || "",
      minWarranty: params.minWarranty || "",
      color: params.color || "",
      brand: params.brand ? params.brand.split(",") : [],
      minPrice: Number(params.minPrice) || 0,
      maxPrice: Number(params.maxPrice) || MAX_PRICE,
    });
    setPriceRange([0, Number(params.maxPrice) || MAX_PRICE]);
  }, [searchParams]);

  const updateURLParams = (newFilters) => {
    const params = new URLSearchParams();
    const search = searchParams.get("search");
    const sortBy = searchParams.get("sortBy");
    if (search) params.set("search", search);
    if (sortBy) params.set("sortBy", sortBy);

    Object.keys(newFilters).forEach((key) => {
      if (Array.isArray(newFilters[key]) && newFilters[key].length > 0) {
        params.append(key, newFilters[key].join(","));
      } else if (
        newFilters[key] &&
        !(key === "maxPrice" && Number(newFilters[key]) === MAX_PRICE) &&
        !(key === "minPrice" && Number(newFilters[key]) === 0)
      ) {
        params.append(key, newFilters[key]);
      }
    });
    setSearchParams(params);
    navigate(`?${params.toString()}`);
  };

  const handleFilterChange = (e) => {
    const { name, value, checked, type } = e.target;
    let newFilters = { ...filters };

    if (type === "checkbox") {
      if (checked) {
        newFilters[name] = [...(newFilters[name] || []), value];
      } else {
        newFilters[name] = newFilters[name].filter((item) => item !== value);
      }
    } else {
      newFilters[name] = newFilters[name] === value && name === "color" ? "" : value;
    }

    setFilters(newFilters);
    updateURLParams(newFilters);
  };

  const handlePriceChange = (e) => {
    const newPrice = Number(e.target.value);
    setPriceRange([0, newPrice]);
    const newFilters = { ...filters, minPrice: 0, maxPrice: newPrice };
    setFilters(newFilters);
    updateURLParams(newFilters);
  };

  const handleClearFilters = () => {
    const cleared = {
      category: "",
      minWarranty: "",
      color: "",
      brand: [],
      minPrice: 0,
      maxPrice: MAX_PRICE,
    };
    setFilters(cleared);
    setPriceRange([0, MAX_PRICE]);
    setSearchParams({});
    navigate("/collections/all");
  };

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-gray-800">Bộ lọc</h3>
        <button
          type="button"
          onClick={handleClearFilters}
          className="text-xs text-[#0B3D91] font-semibold hover:underline"
        >
          Xóa tất cả
        </button>
      </div>

      {/* Category */}
      <div className="mb-6">
        <label className="block text-gray-700 font-semibold mb-2 text-sm">
          Danh mục điện máy
        </label>
        <div className="flex items-center mb-1.5">
          <input
            type="radio"
            name="category"
            value=""
            checked={filters.category === ""}
            onChange={handleFilterChange}
            className="mr-2 h-4 w-4 text-[#0B3D91]"
          />
          <span className="text-sm text-gray-700">Tất cả</span>
        </div>
        {categories.map((category) => (
          <div key={category} className="flex items-center mb-1.5">
            <input
              type="radio"
              name="category"
              value={category}
              checked={filters.category === category}
              onChange={handleFilterChange}
              className="mr-2 h-4 w-4 text-[#0B3D91]"
            />
            <span className="text-sm text-gray-700">{category}</span>
          </div>
        ))}
      </div>

      {/* Brand */}
      <div className="mb-6">
        <label className="block text-gray-700 font-semibold mb-2 text-sm">
          Thương hiệu
        </label>
        {brands.map((brand) => (
          <div key={brand} className="flex items-center mb-1.5">
            <input
              type="checkbox"
              name="brand"
              value={brand}
              checked={filters.brand.includes(brand)}
              onChange={handleFilterChange}
              className="mr-2 h-4 w-4 text-[#0B3D91] rounded"
            />
            <span className="text-sm text-gray-700">{brand}</span>
          </div>
        ))}
      </div>

      {/* Warranty */}
      <div className="mb-6">
        <label className="block text-gray-700 font-semibold mb-2 text-sm">
          Thời gian bảo hành
        </label>
        {warranties.map((w) => (
          <div key={w.value} className="flex items-center mb-1.5">
            <input
              type="radio"
              name="minWarranty"
              value={w.value}
              checked={filters.minWarranty === w.value}
              onChange={handleFilterChange}
              className="mr-2 h-4 w-4 text-[#0B3D91]"
            />
            <span className="text-sm text-gray-700">{w.label}</span>
          </div>
        ))}
      </div>

      {/* Color */}
      <div className="mb-6">
        <label className="block text-gray-700 font-semibold mb-2 text-sm">
          Màu sắc thiết bị
        </label>
        <div className="flex flex-wrap gap-2">
          {colors.map((color) => (
            <button
              key={color}
              type="button"
              name="color"
              value={color}
              onClick={handleFilterChange}
              className={`w-7 h-7 rounded-full border border-gray-300 cursor-pointer transition hover:scale-105 ${
                filters.color === color ? "ring-2 ring-[#0B3D91] ring-offset-1" : ""
              }`}
              style={{ backgroundColor: colorMap[color] || "#CCCCCC" }}
              title={color}
            />
          ))}
        </div>
      </div>

      {/* Price range */}
      <div className="mb-8">
        <label className="block text-gray-700 font-semibold mb-2 text-sm">
          Mức giá tối đa
        </label>
        <input
          type="range"
          name="priceRange"
          min={0}
          max={MAX_PRICE}
          step={500000}
          value={priceRange[1]}
          onChange={handlePriceChange}
          className="w-full h-2 bg-gray-300 rounded-lg appearance-none cursor-pointer"
        />
        <div className="flex justify-between text-xs text-gray-600 mt-2">
          <span>0 đ</span>
          <span className="font-semibold text-[#0B3D91]">
            {priceRange[1].toLocaleString("vi-VN")} VND
          </span>
        </div>
      </div>
    </div>
  );
};

export default FilterSidebar;
