const express = require("express");
const mongoose = require("mongoose");
const Order = require("../models/Order");
const Product = require("../models/Product");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// @route   GET /api/orders/my-orders?page=1&limit=10
// @desc    Lấy danh sách đơn hàng của user (có phân trang)
// @access  Private
router.get("/my-orders", protect, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const totalOrders = await Order.countDocuments({ user: req.user._id });

    const orders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalPages = Math.ceil(totalOrders / limit);

    res.json({
      orders,
      pagination: {
        currentPage: page,
        totalPages,
        totalOrders,
      },
    });
  } catch (error) {
    console.error("Lỗi ở /my-orders:", error);
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
});

// @route   GET /api/orders/:id
// @desc    Lấy chi tiết đơn hàng
// @access  Private
router.get("/:id", protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Không tìm thấy đơn hàng" });
    }

    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Không có quyền" });
    }

    const orderItemsWithReviewStatus = await Promise.all(
      order.orderItems.map(async (item) => {
        const product = await Product.findById(item.productId).select("reviews");
        const isReviewed = product
          ? product.reviews.some(
              (r) =>
                r.orderId.toString() === order._id.toString() &&
                r.user.toString() === req.user._id.toString()
            )
          : false;
        return {
          productId: item.productId,
          name: item.name,
          image: item.image,
          price: item.price,
          discountPrice: item.discountPrice,
          variant: item.variant,
          color: item.color,
          warrantyMonths: item.warrantyMonths || 24,
          quantity: item.quantity,
          isReviewed,
        };
      })
    );

    const orderObj = order.toObject();
    orderObj.orderItems = orderItemsWithReviewStatus;

    res.json(orderObj);
  } catch (error) {
    console.error("Lỗi ở GET /:id:", error);
    res.status(500).json({ message: "Lỗi server" });
  }
});

// @route   POST /api/orders/:id/cancel
// @desc    Hủy đơn hàng (chỉ khi Processing) & hoàn tồn kho
// @access  Private
router.post("/:id/cancel", protect, async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "ID đơn hàng không hợp lệ" });
    }

    if (!reason || reason.trim() === "") {
      return res
        .status(400)
        .json({ message: "Vui lòng cung cấp lý do hủy đơn" });
    }

    // Cập nhật nguyên tử để tránh cộng đúp tồn kho khi gửi đồng thời nhiều request
    const cancelledOrder = await Order.findOneAndUpdate(
      { _id: id, user: req.user._id, status: "Processing" },
      {
        $set: {
          status: "Cancelled",
          cancelReason: reason.trim(),
          cancelledAt: new Date(),
        },
      },
      { new: true }
    );

    if (!cancelledOrder) {
      const existingOrder = await Order.findById(id);
      if (!existingOrder) {
        return res.status(404).json({ message: "Không tìm thấy đơn hàng" });
      }
      if (existingOrder.user.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: "Không có quyền hủy đơn này" });
      }
      return res
        .status(400)
        .json({ message: "Chỉ có thể hủy đơn hàng đang xử lý" });
    }

    // Hoàn trả tồn kho
    for (const item of cancelledOrder.orderItems) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { countInStock: item.quantity },
      });
    }

    res.json({ message: "Hủy đơn hàng thành công", order: cancelledOrder });
  } catch (error) {
    console.error("Lỗi khi hủy đơn:", error);
    res.status(500).json({ message: "Lỗi server" });
  }
});

module.exports = router;
