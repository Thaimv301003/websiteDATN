const express = require("express");
const Chat = require("../models/Chat");
const { protect, admin } = require("../middleware/authMiddleware");

const router = express.Router();

// @route   GET /api/chat/my-chat
// @desc    Lấy lịch sử chat của khách hàng hiện tại (Tự tạo nếu chưa có)
// @access  Private
router.get("/my-chat", protect, async (req, res) => {
  try {
    let chat = await Chat.findOne({ user: req.user._id });
    if (!chat) {
      chat = new Chat({
        user: req.user._id,
        userName: req.user.name,
        messages: [],
      });
      await chat.save();
    }
    res.json(chat);
  } catch (error) {
    console.error("Lỗi lấy lịch sử chat:", error);
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
});

// @route   GET /api/chat/admin/rooms
// @desc    Lấy danh sách tất cả các phòng chat (Chỉ Admin)
// @access  Private/Admin
router.get("/admin/rooms", protect, admin, async (req, res) => {
  try {
    const rooms = await Chat.find()
      .populate("user", "name email")
      .sort({ lastMessageAt: -1 });
    res.json(rooms);
  } catch (error) {
    console.error("Lỗi lấy danh sách phòng chat:", error);
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
});

// @route   GET /api/chat/admin/room/:userId
// @desc    Lấy chi tiết phòng chat của một user (Chỉ Admin)
// @access  Private/Admin
router.get("/admin/room/:userId", protect, admin, async (req, res) => {
  try {
    const chat = await Chat.findOne({ user: req.params.userId }).populate(
      "user",
      "name email"
    );
    if (!chat) {
      return res.status(404).json({ message: "Không tìm thấy phòng chat" });
    }
    res.json(chat);
  } catch (error) {
    console.error("Lỗi lấy chi tiết phòng chat:", error);
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
});

// @route   POST /api/chat/mark-read/:userId
// @desc    Đánh dấu đã đọc bởi admin hoặc chính user đó
// @access  Private
router.post("/mark-read/:userId", protect, async (req, res) => {
  try {
    if (
      req.user.role !== "admin" &&
      req.user._id.toString() !== req.params.userId
    ) {
      return res.status(403).json({ message: "Không có quyền truy cập phòng chat này" });
    }

    const chat = await Chat.findOne({ user: req.params.userId });
    if (!chat) {
      return res.status(404).json({ message: "Không tìm thấy phòng chat" });
    }

    if (req.user.role === "admin") {
      chat.unreadByAdmin = false;
    } else {
      chat.unreadByUser = false;
    }

    await chat.save();
    res.json({ message: "Đánh dấu đã đọc thành công", chat });
  } catch (error) {
    console.error("Lỗi đánh dấu đã đọc:", error);
    res.status(500).json({ message: "Lỗi server", error: error.message });
  }
});

module.exports = router;
