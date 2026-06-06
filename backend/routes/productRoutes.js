const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const Order = require("../models/Order");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// Helper function to sanitize query parameters
const sanitizeQuery = (value) => {
  if (typeof value !== "string") return value;
  return value.trim().replace(/[<>"'%;()&+]/g, "");
};

// @route GET /api/products
// @desc Lấy tất cả sản phẩm với bộ lọc + phân trang
// @access Public
router.get("/", async (req, res) => {
  try {
    const {
      collection,
      size,
      color,
      gender,
      minPrice,
      maxPrice,
      sortBy,
      search,
      category,
      material,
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
    if (material) {
      const materials = sanitizeQuery(material)
        .split(",")
        .filter((m) => m);
      if (materials.length) query.material = { $in: materials };
    }
    if (brand) {
      const brands = sanitizeQuery(brand)
        .split(",")
        .filter((b) => b);
      if (brands.length) query.brand = { $in: brands };
    }
    if (size) {
      const sizes = sanitizeQuery(size)
        .split(",")
        .filter((s) => s);
      if (sizes.length) query.sizes = { $in: sizes };
    }
    if (color) {
      const colors = sanitizeQuery(color)
        .split(",")
        .filter((c) => c);
      if (colors.length) query.colors = { $in: colors };
    }
    if (gender) {
      query.gender = sanitizeQuery(gender);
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
        query.name = { $regex: sanitizedSearch, $options: "i" }; // Chỉ tìm trong name
      }
    }

    let sort = {};
    if (sortBy) {
      switch (sanitizeQuery(sortBy)) {
        case "priceAsc":
          sort = { price: 1 };
          break;
        case "priceDesc":
          sort = { price: -1 };
          break;
        case "popularity":
          sort = { rating: -1 };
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
    const topSellers = await Product.find({ totalSold: { $gt: 0 } })
      .sort({ totalSold: -1 })
      .limit(limit)
      .select("name price discountPrice images totalSold");
    if (topSellers.length > 0) {
      res.json(topSellers);
    } else {
      res.status(404).json({ message: "Không tìm thấy sản phẩm bán chạy" });
    }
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

// @route GET /api/products/:id
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id))
      return res.status(400).json({ message: "ID không hợp lệ" });

    const product = await Product.findById(id);
    if (product) res.json(product);
    else res.status(404).json({ message: "Không tìm thấy sản phẩm" });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
});

// @route GET /api/products/similar/:id
router.get("/similar/:id", async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id))
      return res.status(400).json({ message: "ID không hợp lệ" });

    const product = await Product.findById(id);
    if (!product)
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });

    let similarProducts = await Product.find({
      _id: { $ne: id },
      gender: product.gender,
      category: product.category,
    }).limit(4);

    if (similarProducts.length === 0 && product.category) {
      similarProducts = await Product.find({
        _id: { $ne: id },
        category: product.category,
      }).limit(4);
    }

    if (similarProducts.length === 0 && product.gender) {
      similarProducts = await Product.find({
        _id: { $ne: id },
        gender: product.gender,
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

// @route POST /api/products/:id/reviews
// @desc Thêm đánh giá cho sản phẩm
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

    // 1. Tìm đơn hàng
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: "Không tìm thấy đơn hàng" });
    }

    // 2. Kiểm tra xem đơn hàng có thuộc về user hiện tại không
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Bạn không có quyền đánh giá đơn hàng này" });
    }

    // 3. Kiểm tra xem đơn hàng đã được giao chưa (Delivered)
    if (order.status !== "Delivered") {
      return res.status(400).json({ message: "Bạn chỉ có thể đánh giá sản phẩm sau khi đơn hàng đã được giao thành công" });
    }

    // 4. Kiểm tra sản phẩm có thuộc đơn hàng không
    const hasProduct = order.orderItems.some(
      (item) => item.productId.toString() === productId
    );
    if (!hasProduct) {
      return res.status(400).json({ message: "Sản phẩm không tồn tại trong đơn hàng này" });
    }

    // 5. Kiểm tra sản phẩm
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }

    // 6. Kiểm tra xem đã đánh giá sản phẩm này trong đơn hàng này chưa
    const alreadyReviewed = product.reviews.some(
      (r) =>
        r.orderId.toString() === orderId.toString() &&
        r.user.toString() === req.user._id.toString()
    );

    if (alreadyReviewed) {
      return res.status(400).json({ message: "Bạn đã đánh giá sản phẩm này trong đơn hàng này rồi" });
    }

    // 7. Thêm đánh giá mới
    const review = {
      user: req.user._id,
      name: req.user.name,
      rating: ratingNum,
      comment: comment.trim(),
      orderId: orderId,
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
