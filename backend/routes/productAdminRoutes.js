const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const { protect, admin } = require("../middleware/authMiddleware");

const router = express.Router();
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const UPDATABLE_FIELDS = [
  "name",
  "description",
  "price",
  "discountPrice",
  "countInStock",
  "sku",
  "modelCode",
  "category",
  "brand",
  "variants",
  "colors",
  "collections",
  "warrantyMonths",
  "origin",
  "specifications",
  "images",
  "isFeatured",
  "isPublished",
  "tags",
  "metaTitle",
  "metaDescription",
  "metaKeywords",
  "dimensions",
  "weight",
];

// @route GET /api/admin/products
router.get("/", protect, admin, async (req, res) => {
  try {
    const products = await Product.find({}).sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    console.error("Error fetching products:", error);
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
});

// @route POST /api/admin/products
router.post("/", protect, admin, async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      countInStock,
      sku,
      category,
      brand,
      variants,
      colors,
      collections,
      warrantyMonths,
    } = req.body;

    if (
      !name ||
      !description ||
      price === undefined ||
      price === null ||
      countInStock === undefined ||
      countInStock === null ||
      !sku
    ) {
      return res.status(400).json({
        message: "Thiếu các trường bắt buộc: name, description, price, countInStock, sku",
      });
    }

    const existingProduct = await Product.findOne({ sku: sku.trim() });
    if (existingProduct) {
      return res.status(400).json({ message: "Mã SKU đã tồn tại" });
    }

    const payload = {};
    for (const field of UPDATABLE_FIELDS) {
      if (req.body[field] !== undefined) {
        payload[field] = req.body[field];
      }
    }

    payload.sku = sku.trim();
    payload.category = category || "Gia dụng";
    payload.brand = brand || "HuaQuei";
    payload.collections = collections || "Gia Dụng Thông Minh";
    payload.warrantyMonths = Number(warrantyMonths) || 24;
    payload.variants =
      Array.isArray(variants) && variants.length > 0 ? variants : ["Tiêu chuẩn"];
    payload.colors =
      Array.isArray(colors) && colors.length > 0 ? colors : ["Đen"];

    const product = new Product({ ...payload, user: req.user._id });
    const created = await product.save();
    res.status(201).json(created);
  } catch (error) {
    console.error("Error creating product:", error);
    res.status(500).json({ message: "Không thể tạo sản phẩm", error: error.message });
  }
});

// @route PUT /api/admin/products/:id
router.put("/:id", protect, admin, async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "ID không hợp lệ" });
    }
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }

    for (const field of UPDATABLE_FIELDS) {
      if (req.body[field] !== undefined) {
        product[field] = req.body[field];
      }
    }

    if (!Array.isArray(product.variants) || product.variants.length === 0) {
      product.variants = ["Tiêu chuẩn"];
    }
    if (!Array.isArray(product.colors) || product.colors.length === 0) {
      product.colors = ["Đen"];
    }

    const updated = await product.save();
    res.json(updated);
  } catch (error) {
    console.error("Error updating product:", error);
    res.status(500).json({ message: "Không thể cập nhật", error: error.message });
  }
});

// @route DELETE /api/admin/products/:id
router.delete("/:id", protect, admin, async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "ID không hợp lệ" });
    }
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }
    await product.deleteOne();
    res.json({ message: "Đã xóa sản phẩm" });
  } catch (error) {
    console.error("Error deleting product:", error);
    res.status(500).json({ message: "Không thể xóa", error: error.message });
  }
});

module.exports = router;
