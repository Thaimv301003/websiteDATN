const express = require("express");
const mongoose = require("mongoose");
const Order = require("../models/Order");
const Product = require("../models/Product");
const { protect, admin } = require("../middleware/authMiddleware");

const router = express.Router();

const VALID_ORDER_STATUSES = ["Processing", "Shipped", "Delivered", "Cancelled"];

const restoreOrderStock = async (orderItems = []) => {
  for (const item of orderItems) {
    await Product.findByIdAndUpdate(item.productId, {
      $inc: { countInStock: item.quantity },
    });
  }
};

// GET: Lấy tất cả đơn hàng
router.get("/", protect, admin, async (req, res) => {
  try {
    const orders = await Order.find({})
      .populate("user", "name email")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    console.error("Lỗi GET /api/admin/orders:", error);
    res.status(500).json({ message: "Lỗi server" });
  }
});

// GET: Lấy đơn hàng theo ID
router.get("/:id", protect, admin, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate(
      "user",
      "name email"
    );
    if (!order)
      return res.status(404).json({ message: "Không tìm thấy đơn hàng" });
    res.json(order);
  } catch (error) {
    console.error("Lỗi GET /:id:", error);
    res.status(500).json({ message: "Lỗi server" });
  }
});

// PUT: Cập nhật trạng thái đơn hàng
router.put("/:id", protect, admin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, reason } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "ID không hợp lệ" });
    }

    if (!status || !VALID_ORDER_STATUSES.includes(status)) {
      return res.status(400).json({ message: "Trạng thái đơn hàng không hợp lệ" });
    }

    const existing = await Order.findById(id);
    if (!existing) {
      return res.status(404).json({ message: "Không tìm thấy đơn hàng" });
    }

    if (status === "Cancelled") {
      const cancelledOrder = await Order.findOneAndUpdate(
        { _id: id, status: { $in: ["Processing", "Shipped"] } },
        {
          $set: {
            status: "Cancelled",
            cancelReason: reason?.trim() || "Admin hủy đơn",
            cancelledAt: new Date(),
          },
        },
        { new: true }
      );

      if (!cancelledOrder) {
        return res
          .status(400)
          .json({ message: "Không thể hủy đơn hàng ở trạng thái hiện tại" });
      }

      await restoreOrderStock(cancelledOrder.orderItems);
      return res.json(cancelledOrder);
    }

    if (status === "Delivered") {
      const deliveredOrder = await Order.findOneAndUpdate(
        { _id: id, status: { $in: ["Processing", "Shipped"] } },
        {
          $set: {
            status: "Delivered",
            isDelivered: true,
            deliveredAt: new Date(),
            isPaid: true,
            paidAt: existing.paidAt || new Date(),
            paymentStatus: "paid",
          },
        },
        { new: true }
      );

      if (!deliveredOrder) {
        return res
          .status(400)
          .json({ message: "Không thể chuyển sang Đã giao ở trạng thái hiện tại" });
      }

      for (const item of deliveredOrder.orderItems) {
        await Product.findByIdAndUpdate(
          item.productId,
          { $inc: { totalSold: item.quantity } },
          { new: true }
        );
      }

      return res.json(deliveredOrder);
    }

    // Processing / Shipped: chỉ cho phép chuyển khi đơn chưa kết thúc (Delivered / Cancelled)
    const updated = await Order.findOneAndUpdate(
      { _id: id, status: { $in: ["Processing", "Shipped"] } },
      { $set: { status } },
      { new: true }
    );

    if (!updated) {
      return res
        .status(400)
        .json({ message: "Không thể cập nhật đơn hàng đã giao hoặc đã hủy" });
    }

    res.json(updated);
  } catch (error) {
    console.error("Lỗi PUT /:id:", error);
    res.status(500).json({ message: "Lỗi server" });
  }
});

// POST: HỦY ĐƠN HÀNG BỞI ADMIN & hoàn tồn kho
router.post("/:id/cancel", protect, admin, async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "ID không hợp lệ" });
    }

    if (!reason?.trim()) {
      return res.status(400).json({ message: "Vui lòng cung cấp lý do hủy" });
    }

    const cancelledOrder = await Order.findOneAndUpdate(
      { _id: id, status: { $in: ["Processing", "Shipped"] } },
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
      return res
        .status(400)
        .json({ message: "Chỉ hủy được đơn đang xử lý hoặc đang giao" });
    }

    await restoreOrderStock(cancelledOrder.orderItems);
    res.json({ message: "Hủy đơn thành công", order: cancelledOrder });
  } catch (error) {
    console.error("Lỗi POST /:id/cancel:", error);
    res.status(500).json({ message: "Lỗi server" });
  }
});

// DELETE: Xóa đơn hàng
router.delete("/:id", protect, admin, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "ID không hợp lệ" });
    }

    const deletedOrder = await Order.findOneAndDelete({ _id: id });
    if (!deletedOrder) {
      return res.status(404).json({ message: "Không tìm thấy đơn hàng" });
    }

    if (["Processing", "Shipped"].includes(deletedOrder.status)) {
      await restoreOrderStock(deletedOrder.orderItems);
    }

    res.json({ message: "Xóa đơn hàng thành công" });
  } catch (error) {
    console.error("Lỗi DELETE /:id:", error);
    res.status(500).json({ message: "Lỗi server" });
  }
});

module.exports = router;
