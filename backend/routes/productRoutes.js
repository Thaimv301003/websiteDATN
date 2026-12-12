const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const Order = require("../models/Order");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const sanitizeQuery = (value) => {
  if (typeof value !== "string") return value;
  return value.trim().replace(/[<>"'%;()&+]/g, "");
};

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// @route GET /api/products
// @desc Lấy tất cả sản phẩm điện máy với bộ lọc + phân trang
// @access Public
router.get("/", async (req, res) => {
  try {
    const {
      collection,
      variant,
      color,
      minWarranty,
      origin,
      minPrice,
      maxPrice,
      sortBy,
      search,
      category,
      brand,
      page = 1,
      limit = 12,
    } = req.query;

    const pageNum = Math.max(1, parseInt(page)) || 1;
    const limitNum = Math.min(100, Math.max(1, parseInt(limit))) || 12;
    const skip = (pageNum - 1) * limitNum;

    let query = {};

    if (collection && collection.toLowerCase() !== "all") {
      query.collections = sanitizeQuery(collection);
    }
    if (category && category.toLowerCase() !== "all") {
      query.category = sanitizeQuery(category);
    }
    if (brand) {
      const brands = sanitizeQuery(brand)
        .split(",")
        .map((b) => b.trim())
        .filter(Boolean);
      if (brands.length) query.brand = { $in: brands };
    }
    if (variant) {
      const variants = sanitizeQuery(variant)
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean);
      if (variants.length) query.variants = { $in: variants };
    }
    if (color) {
      const colors = sanitizeQuery(color)
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean);
      if (colors.length) query.colors = { $in: colors };
    }
    if (origin) {
      query.origin = sanitizeQuery(origin);
    }
    if (minWarranty && !isNaN(Number(minWarranty))) {
      query.warrantyMonths = { $gte: Number(minWarranty) };
    }
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice && !isNaN(Number(minPrice))) {
        query.price.$gte = Number(minPrice);
      }
      if (maxPrice && !isNaN(Number(maxPrice))) {
        query.price.$lte = Number(maxPrice);
      }
    }
    if (search) {
      const sanitizedSearch = sanitizeQuery(search);
      if (sanitizedSearch) {
        const regex = { $regex: escapeRegex(sanitizedSearch), $options: "i" };
        query.$or = [
          { name: regex },
          { brand: regex },
          { sku: regex },
          { modelCode: regex },
        ];
      }
    }

    let sort = { createdAt: -1 };
    if (sortBy) {
      switch (sanitizeQuery(sortBy)) {
        case "priceAsc":
          sort = { price: 1 };
          break;
        case "priceDesc":
          sort = { price: -1 };
          break;
        case "popularity":
          sort = { totalSold: -1, rating: -1 };
          break;
        default:
          sort = { createdAt: -1 };
      }
    }

    const totalProducts = await Product.countDocuments(query);
    const totalPages = Math.ceil(totalProducts / limitNum);

    const products = await Product.find(query)
      .sort(sort)
      .skip(skip)
      .limit(limitNum);

    res.json({
      products,
      pagination: {
        currentPage: pageNum,
        totalPages,
        totalProducts,
        hasNext: pageNum < totalPages,
        hasPrev: pageNum > 1,
        limit: limitNum,
      },
    });
  } catch (error) {
    console.error("Lỗi khi lấy danh sách sản phẩm:", error);
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
});

// @route GET /api/products/top-sellers
router.get("/top-sellers", async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 3;
    let topSellers = await Product.find({ totalSold: { $gt: 0 } })
      .sort({ totalSold: -1 })
      .limit(limit)
      .select("name price discountPrice images totalSold brand warrantyMonths category");

    if (topSellers.length === 0) {
      topSellers = await Product.find()
        .sort({ rating: -1, createdAt: -1 })
        .limit(limit)
        .select("name price discountPrice images totalSold brand warrantyMonths category");
    }

    res.json(topSellers);
  } catch (error) {
    console.error("Lỗi khi lấy sản phẩm bán chạy:", error);
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
});

// @route GET /api/products/new-arrivals
router.get("/new-arrivals", async (req, res) => {
  try {
    const newArrivals = await Product.find().sort({ createdAt: -1 }).limit(8);
    res.json(newArrivals);
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
});

// @route GET /api/products/similar/:id
router.get("/similar/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "ID không hợp lệ" });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }

    let similarProducts = await Product.find({
      _id: { $ne: id },
      category: product.category,
      brand: product.brand,
    }).limit(4);

    if (similarProducts.length === 0 && product.category) {
      similarProducts = await Product.find({
        _id: { $ne: id },
        category: product.category,
      }).limit(4);
    }

    if (similarProducts.length === 0) {
      similarProducts = await Product.find({
        _id: { $ne: id },
      }).limit(4);
    }

    res.json(similarProducts);
  } catch (error) {
    console.error("Lỗi khi lấy sản phẩm tương tự:", error);
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
});

// @route GET /api/products/:id
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ message: "ID không hợp lệ" });
    }

    const product = await Product.findById(id);
    if (product) res.json(product);
    else res.status(404).json({ message: "Không tìm thấy sản phẩm" });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
});

// @route POST /api/products/:id/reviews
// @desc Thêm đánh giá cho sản phẩm (chỉ khi đơn hàng đã Delivered)
// @access Private
router.post("/:id/reviews", protect, async (req, res) => {
  try {
    const { rating, comment, orderId } = req.body;
    const { id: productId } = req.params;

    if (!isValidObjectId(productId)) {
      return res.status(400).json({ message: "ID sản phẩm không hợp lệ" });
    }

    if (!isValidObjectId(orderId)) {
      return res.status(400).json({ message: "ID đơn hàng không hợp lệ" });
    }

    const ratingNum = Number(rating);
    if (isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5) {
      return res.status(400).json({ message: "Số sao đánh giá phải từ 1 đến 5" });
    }

    if (!comment || comment.trim() === "") {
      return res.status(400).json({ message: "Nội dung bình luận không được để trống" });
    }

    if (comment.length > 1000) {
      return res.status(400).json({ message: "Bình luận tối đa 1000 ký tự" });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: "Không tìm thấy đơn hàng" });
    }

    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Bạn không có quyền đánh giá đơn hàng này" });
    }

    if (order.status !== "Delivered") {
      return res.status(400).json({
        message: "Bạn chỉ có thể đánh giá sản phẩm sau khi đơn hàng đã được giao thành công",
      });
    }

    const hasProduct = order.orderItems.some(
      (item) => item.productId.toString() === productId
    );
    if (!hasProduct) {
      return res.status(400).json({ message: "Sản phẩm không tồn tại trong đơn hàng này" });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }

    const alreadyReviewed = product.reviews.some(
      (r) =>
        r.orderId.toString() === orderId.toString() &&
        r.user.toString() === req.user._id.toString()
    );

    if (alreadyReviewed) {
      return res.status(400).json({
        message: "Bạn đã đánh giá sản phẩm này trong đơn hàng này rồi",
      });
    }

    const review = {
      user: req.user._id,
      name: req.user.name,
      rating: ratingNum,
      comment: comment.trim(),
      orderId,
    };

    product.reviews.push(review);
    product.numReviews = product.reviews.length;
    product.rating =
      product.reviews.reduce((acc, item) => item.rating + acc, 0) /
      product.reviews.length;

    await product.save();
    res.status(201).json({ message: "Đánh giá đã được lưu thành công", product });
  } catch (error) {
    console.error("Lỗi khi thêm đánh giá:", error);
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
});

module.exports = router;
