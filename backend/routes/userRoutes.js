const express = require("express");
const User = require("../models/User");
const jwt = require("jsonwebtoken");
const { protect } = require("../middleware/authMiddleware");
const bcrypt = require("bcryptjs");

const router = express.Router();

// @route POST /api/users/register
// @desc Đăng ký người dùng mới
// @access Public
router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const nameRegex = /^[\p{L}\s]+$/u;
    if (!name || !nameRegex.test(name.trim())) {
      return res
        .status(400)
        .json({ message: "Tên chỉ được chứa chữ cái và khoảng trắng" });
    }

    if (!password || password.length < 6 || /\s/.test(password)) {
      return res.status(400).json({
        message: "Mật khẩu phải có ít nhất 6 ký tự và không chứa khoảng trắng",
      });
    }

    const emailNormalized = (email || "").toLowerCase().trim();
    let user = await User.findOne({ email: emailNormalized });
    if (user) {
      return res.status(400).json({ message: "Người dùng đã tồn tại" });
    }

    user = new User({ name: name.trim(), email: emailNormalized, password });
    await user.save();

    const payload = { user: { id: user._id, role: user.role } };
    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: "40h" },
      (err, token) => {
        if (err) throw err;
        res.status(201).json({
          user: {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
          },
          token,
        });
      }
    );
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({ message: "Lỗi server: " + error.message });
  }
});

// @route POST /api/users/login
// @desc Đăng nhập người dùng
// @access Public
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const emailNormalized = (email || "").toLowerCase().trim();
    const user = await User.findOne({ email: emailNormalized });
    if (!user) {
      return res
        .status(400)
        .json({ message: "Thông tin đăng nhập không đúng!" });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res
        .status(400)
        .json({ message: "Thông tin đăng nhập không đúng!" });
    }

    const payload = { user: { id: user._id, role: user.role } };
    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: "40h" },
      (err, token) => {
        if (err) throw err;
        res.json({
          user: {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
          },
          token,
        });
      }
    );
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Lỗi server: " + error.message });
  }
});

// @route GET /api/users/profile
// @desc Lấy thông tin tài khoản hiện tại
// @access Private
router.get("/profile", protect, async (req, res) => {
  try {
    res.json(req.user);
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({ message: "Lỗi server: " + error.message });
  }
});

// @route POST /api/users/verify-password
// @desc Xác thực mật khẩu cũ của chính user đang đăng nhập
// @access Private
router.post("/verify-password", protect, async (req, res) => {
  try {
    const { password } = req.body;
    if (!password) {
      return res.status(400).json({ message: "Vui lòng cung cấp mật khẩu" });
    }
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "Không tìm thấy người dùng" });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res
        .status(400)
        .json({ valid: false, message: "Mật khẩu không đúng" });
    }
    res.json({ valid: true });
  } catch (error) {
    console.error("Verify-password error:", error);
    res.status(500).json({ message: "Lỗi server: " + error.message });
  }
});

// @route PUT /api/users/profile
// @desc Cập nhật thông tin tài khoản hiện tại (không trả về password)
// @access Private
router.put("/profile", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "Không tìm thấy người dùng" });
    }

    if (req.body.name) {
      const nameRegex = /^[\p{L}\s]+$/u;
      if (!nameRegex.test(req.body.name.trim())) {
        return res
          .status(400)
          .json({ message: "Tên chỉ được chứa chữ cái và khoảng trắng" });
      }
      user.name = req.body.name.trim();
    }

    if (req.body.password) {
      if (req.body.password.length < 6 || /\s/.test(req.body.password)) {
        return res.status(400).json({
          message: "Mật khẩu phải có ít nhất 6 ký tự và không chứa khoảng trắng",
        });
      }
      user.password = req.body.password;
    }

    if (req.body.email) {
      user.email = req.body.email.toLowerCase().trim();
    }

    const updatedUser = await user.save();
    res.json({
      message: "Cập nhật thông tin thành công",
      user: {
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
      },
    });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({ message: "Lỗi server: " + error.message });
  }
});

module.exports = router;
