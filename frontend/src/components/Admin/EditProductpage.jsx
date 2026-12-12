import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { fetchProductsDetails } from "../../redux/slices/productSlice";
import { updateProduct } from "../../redux/slices/adminProductSlice";
import axios from "axios";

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
const collectionsList = [
  "Phòng Khách",
  "Nhà Bếp",
  "Giặt Sấy",
  "Làm Mát",
  "Gia Dụng Thông Minh",
  "Giải Trí",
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

const EditProductPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();

  const { selectedProduct, loading, error } = useSelector(
    (state) => state.products
  );

  const [productData, setProductData] = useState({
    name: "",
    description: "",
    price: 0,
    discountPrice: 0,
    countInStock: 0,
    sku: "",
    modelCode: "",
    category: "Tivi",
    brand: "HuaQuei",
    colors: [],
    collections: "Phòng Khách",
    warrantyMonths: 24,
    origin: "Việt Nam",
    specifications: [],
    images: [],
  });
  const [variantsInput, setVariantsInput] = useState("Tiêu chuẩn");
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (id) dispatch(fetchProductsDetails(id));
  }, [dispatch, id]);

  useEffect(() => {
    if (selectedProduct) {
      setProductData({
        ...selectedProduct,
        colors: Array.isArray(selectedProduct.colors)
          ? selectedProduct.colors
          : [],
        specifications: Array.isArray(selectedProduct.specifications)
          ? selectedProduct.specifications
          : [],
        warrantyMonths: selectedProduct.warrantyMonths || 24,
        origin: selectedProduct.origin || "Việt Nam",
        modelCode: selectedProduct.modelCode || "",
      });
      setVariantsInput(
        Array.isArray(selectedProduct.variants) &&
          selectedProduct.variants.length > 0
          ? selectedProduct.variants.join(", ")
          : "Tiêu chuẩn"
      );
    }
  }, [selectedProduct]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProductData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSpecChange = (index, field, value) => {
    setProductData((prev) => {
      const nextSpecs = prev.specifications.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      );
      return { ...prev, specifications: nextSpecs };
    });
  };

  const addSpecRow = () => {
    setProductData((prev) => ({
      ...prev,
      specifications: [...prev.specifications, { label: "", value: "" }],
    }));
  };

  const removeSpecRow = (index) => {
    setProductData((prev) => ({
      ...prev,
      specifications: prev.specifications.filter((_, idx) => idx !== index),
    }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("image", file);

    try {
      setUploading(true);
      const token = localStorage.getItem("userToken");
      const { data } = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/api/upload`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const imageUrl = data.imageUrl || data.url || data.path;

      setProductData((prev) => ({
        ...prev,
        images: [...prev.images, { url: imageUrl, altText: file.name }],
      }));
      e.target.value = "";
    } catch (err) {
      setMessage(
        `Upload ảnh thất bại! ${err.response?.data?.message || err.message}`
      );
      setTimeout(() => setMessage(""), 4000);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const parsedVariants = variantsInput
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean);

    const cleanSpecs = (productData.specifications || []).filter(
      (s) => s.label?.trim() && s.value?.trim()
    );

    const payload = {
      ...productData,
      variants: parsedVariants.length > 0 ? parsedVariants : ["Tiêu chuẩn"],
      colors: productData.colors.length > 0 ? productData.colors : ["Đen"],
      warrantyMonths: Number(productData.warrantyMonths) || 24,
      specifications: cleanSpecs,
    };

    try {
      await dispatch(updateProduct({ id, productData: payload })).unwrap();
      navigate("/admin/products", {
        state: { message: "Cập nhật sản phẩm thành công!", type: "success" },
      });
    } catch (err) {
      setMessage(`Cập nhật thất bại! ${err || "Lỗi không xác định"}`);
      setTimeout(() => setMessage(""), 4000);
    }
  };

  if (loading)
    return <div className="text-center py-10 text-xl">Đang tải...</div>;
  if (error)
    return (
      <div className="text-center text-red-500 py-10">Lỗi: {error}</div>
    );

  return (
    <div className="max-w-5xl mx-auto p-6 bg-white shadow-md rounded-xl">
      <h2 className="text-3xl font-bold mb-6 text-slate-900">
        Chỉnh sửa sản phẩm điện máy
      </h2>

      {message && (
        <div
          className={`mb-4 p-3 rounded text-white ${
            message.includes("thất bại") ? "bg-red-500" : "bg-green-500"
          }`}
        >
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block font-semibold mb-2">Tên sản phẩm</label>
          <input
            type="text"
            name="name"
            value={productData.name}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-md p-2.5"
            required
          />
        </div>

        <div>
          <label className="block font-semibold mb-2">Mô tả</label>
          <textarea
            name="description"
            value={productData.description}
            onChange={handleChange}
            rows={4}
            className="w-full border border-gray-300 rounded-md p-2.5"
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block font-semibold mb-2">Giá gốc (VND)</label>
            <input
              type="number"
              value={productData.price}
              onChange={(e) =>
                setProductData((prev) => ({
                  ...prev,
                  price: Number(e.target.value),
                }))
              }
              className="w-full border border-gray-300 rounded-md p-2.5"
              required
            />
          </div>
          <div>
            <label className="block font-semibold mb-2">Giá khuyến mãi</label>
            <input
              type="number"
              value={productData.discountPrice || 0}
              onChange={(e) =>
                setProductData((prev) => ({
                  ...prev,
                  discountPrice: Number(e.target.value),
                }))
              }
              className="w-full border border-gray-300 rounded-md p-2.5"
            />
          </div>
          <div>
            <label className="block font-semibold mb-2">Tồn kho</label>
            <input
              type="number"
              min={0}
              value={productData.countInStock}
              onChange={(e) =>
                setProductData((prev) => ({
                  ...prev,
                  countInStock: Number(e.target.value),
                }))
              }
              className="w-full border border-gray-300 rounded-md p-2.5"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold mb-2">Mã SP (SKU)</label>
            <input
              type="text"
              name="sku"
              value={productData.sku}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-md p-2.5"
              required
            />
          </div>
          <div>
            <label className="block font-semibold mb-2">Mã Model</label>
            <input
              type="text"
              name="modelCode"
              value={productData.modelCode || ""}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-md p-2.5"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block font-semibold mb-2">Danh mục</label>
            <select
              name="category"
              value={productData.category}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-md p-2.5"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-semibold mb-2">Thương hiệu</label>
            <select
              name="brand"
              value={productData.brand}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-md p-2.5"
            >
              {brands.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-semibold mb-2">Nhóm không gian</label>
            <select
              name="collections"
              value={productData.collections}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-md p-2.5"
            >
              {collectionsList.map((col) => (
                <option key={col} value={col}>
                  {col}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block font-semibold mb-2">
              Bảo hành chính hãng (tháng)
            </label>
            <select
              name="warrantyMonths"
              value={productData.warrantyMonths}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-md p-2.5"
            >
              <option value={6}>6 tháng</option>
              <option value={12}>12 tháng</option>
              <option value={24}>24 tháng</option>
              <option value={36}>36 tháng</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold mb-2">Xuất xứ</label>
            <input
              type="text"
              name="origin"
              value={productData.origin || ""}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-md p-2.5"
            />
          </div>
          <div>
            <label className="block font-semibold mb-2">
              Phiên bản (cách nhau dấu phẩy)
            </label>
            <input
              type="text"
              value={variantsInput}
              onChange={(e) => setVariantsInput(e.target.value)}
              className="w-full border border-gray-300 rounded-md p-2.5"
            />
          </div>
        </div>

        <div>
          <label className="block font-semibold mb-3">Màu sắc</label>
          <div className="flex flex-wrap gap-4">
            {colors.map((color) => (
              <div key={color} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  value={color}
                  checked={productData.colors.includes(color)}
                  onChange={(e) => {
                    const { value, checked } = e.target;
                    setProductData((prev) => ({
                      ...prev,
                      colors: checked
                        ? [...prev.colors, value]
                        : prev.colors.filter((c) => c !== value),
                    }));
                  }}
                  className="h-4 w-4 text-[#0B3D91]"
                  id={`edit-color-${color}`}
                />
                <label
                  htmlFor={`edit-color-${color}`}
                  className="flex items-center gap-2 cursor-pointer text-sm"
                >
                  <div
                    className="w-6 h-6 rounded-full border border-gray-400"
                    style={{ backgroundColor: colorMap[color] || "#ccc" }}
                  />
                  <span>{color}</span>
                </label>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="font-semibold">Thông số kỹ thuật</label>
            <button
              type="button"
              onClick={addSpecRow}
              className="text-sm bg-blue-50 text-[#0B3D91] px-3 py-1 rounded font-semibold hover:bg-blue-100"
            >
              + Thêm thông số
            </button>
          </div>
          <div className="space-y-2">
            {(productData.specifications || []).map((spec, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Tên thông số"
                  value={spec.label}
                  onChange={(e) => handleSpecChange(idx, "label", e.target.value)}
                  className="w-2/5 border border-gray-300 rounded-md p-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Giá trị"
                  value={spec.value}
                  onChange={(e) => handleSpecChange(idx, "value", e.target.value)}
                  className="flex-1 border border-gray-300 rounded-md p-2 text-sm"
                />
                <button
                  type="button"
                  onClick={() => removeSpecRow(idx)}
                  className="px-3 py-2 bg-red-50 text-red-600 rounded text-sm hover:bg-red-100"
                >
                  Xóa
                </button>
              </div>
            ))}
          </div>
        </div>

        <div>
          <label className="block font-semibold mb-2">Hình ảnh sản phẩm</label>
          <div className="flex items-center gap-4">
            <label
              htmlFor="file-upload-edit"
              className="cursor-pointer bg-[#0B3D91] text-white px-5 py-2 rounded-md hover:bg-blue-900 text-sm font-semibold"
            >
              Chọn tệp ảnh
            </label>
            <input
              id="file-upload-edit"
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
            {uploading && (
              <span className="text-blue-600 text-sm">Đang tải ảnh lên Cloudinary...</span>
            )}
          </div>
          <div className="flex flex-wrap gap-4 mt-4">
            {(productData.images || []).map((image, index) => (
              <div key={index} className="relative group">
                <img
                  src={image.url}
                  alt="Product"
                  className="w-24 h-24 object-contain bg-gray-50 border rounded-md shadow p-1"
                />
                <button
                  type="button"
                  onClick={() =>
                    setProductData((prev) => ({
                      ...prev,
                      images: prev.images.filter((_, i) => i !== index),
                    }))
                  }
                  className="absolute top-1 right-1 bg-red-500 text-white w-6 h-6 rounded-full text-xs opacity-0 group-hover:opacity-100 transition"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-4 pt-6">
          <button
            type="submit"
            className="flex-1 bg-green-600 text-white py-3 rounded-md hover:bg-green-700 transition text-lg font-semibold"
          >
            Cập nhật sản phẩm
          </button>
          <button
            type="button"
            onClick={() => navigate("/admin/products")}
            className="flex-1 bg-gray-500 text-white py-3 rounded-md hover:bg-gray-600 transition text-lg font-semibold"
          >
            Hủy
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditProductPage;
