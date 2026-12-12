const express = require("express");
const User = require("../models/User");
const { protect, admin } = require("../middleware/authMiddleware");

const router = express.Router();

// @desc    Lấy danh sách tất cả người dùng (admin only)
// @route   GET /api/admin/users
// @access  Private/Admin
router.get("/", protect, admin, async (req, res) => {
  try {
    const users = await User.find({}).select("-password");
    res.json(users);
  } catch (error) {
    console.error("Get users error:", error);
    res.status(500).json({ message: "Lỗi server khi lấy danh sách người dùng" });
  }
});

// @desc    Admin tạo người dùng mới
// @route   POST /api/admin/users
// @access  Private/Admin
router.post("/", protect, admin, async (req, res) => {
  const { name, email, password, role } = req.body;

  try {
    if (!name || name.trim().length < 2) {
      return res.status(400).json({ message: "Họ và tên phải có ít nhất 2 ký tự" });
    }
    const nameRegex = /^[\p{L}\s]+$/u;
    if (!nameRegex.test(name.trim())) {
      return res.status(400).json({ message: "Tên chỉ được chứa chữ cái và khoảng trắng" });
    }

    if (!email || !email.trim()) {
      return res.status(400).json({ message: "Email không được để trống" });
    }
    const emailLower = email.toLowerCase().trim();
    if (!/^\S+@\S+\.\S+$/.test(emailLower)) {
      return res.status(400).json({ message: "Email không hợp lệ" });
    }

    const existingUser = await User.findOne({
      email: { $regex: `^${emailLower.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
    });
    if (existingUser) {
      return res.status(400).json({ message: "Email này đã được sử dụng" });
    }

    if (!password || password.length < 6 || /\s/.test(password)) {
      return res.status(400).json({
        message: "Mật khẩu phải có ít nhất 6 ký tự và không chứa khoảng trắng",
      });
    }

    const user = new User({
      name: name.trim(),
      email: emailLower,
      password,
      role: role === "admin" ? "admin" : "customer",
    });

    await user.save();

    res.status(201).json({
      message: "Tạo người dùng thành công",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("Admin create user error:", error);
    res.status(500).json({ message: "Lỗi server khi tạo người dùng" });
  }
});

// @desc    Cập nhật người dùng (admin only)
// @route   PUT /api/admin/users/:id
// @access  Private/Admin
router.put("/:id", protect, admin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "Không tìm thấy người dùng" });
    }

    const { name, email, password, role } = req.body;

    if (name !== undefined) {
      if (name.trim().length < 2) {
        return res.status(400).json({ message: "Tên phải có ít nhất 2 ký tự" });
      }
      if (!/^[\p{L}\s]+$/u.test(name.trim())) {
        return res.status(400).json({ message: "Tên chỉ được chứa chữ cái và khoảng trắng" });
      }
      user.name = name.trim();
    }

    if (email !== undefined) {
      const emailLower = email.toLowerCase().trim();
      if (!/^\S+@\S+\.\S+$/.test(emailLower)) {
        return res.status(400).json({ message: "Email không hợp lệ" });
      }
      const existing = await User.findOne({
        email: { $regex: `^${emailLower.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
        _id: { $ne: user._id },
      });
      if (existing) {
        return res.status(400).json({ message: "Email này đã được sử dụng bởi tài khoản khác" });
      }
      user.email = emailLower;
    }

    if (password) {
      if (password.length < 6 || /\s/.test(password)) {
        return res.status(400).json({
          message: "Mật khẩu phải có ít nhất 6 ký tự và không chứa khoảng trắng",
        });
      }
      user.password = password;
    }

    if (role) {
      user.role = role === "admin" ? "admin" : "customer";
    }

    const updatedUser = await user.save();

    res.json({
      message: "Cập nhật người dùng thành công",
      user: {
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
      },
    });
  } catch (error) {
    console.error("Admin update user error:", error);
    res.status(500).json({ message: "Lỗi server khi cập nhật người dùng" });
  }
});

// @desc    Xóa người dùng
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
router.delete("/:id", protect, admin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "Không tìm thấy người dùng" });
    }

    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: "Không thể tự xóa tài khoản của chính mình" });
    }

    await user.deleteOne();
    res.json({ message: "Xóa người dùng thành công" });
  } catch (error) {
    console.error("Delete user error:", error);
    res.status(500).json({ message: "Lỗi server khi xóa người dùng" });
  }
});

module.exports = router;
