const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Middleware xác thực người dùng bằng JWT
const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      req.user = await User.findById(decoded.user.id).select("-password");
      if (!req.user) {
        return res.status(401).json({ message: "Người dùng không tồn tại" });
      }
      next();
    } catch (error) {
      console.error("Token verification failed:", error);
      res.status(401).json({ message: "Không có quyền truy cập, token không hợp lệ" });
    }
  } else {
    res.status(401).json({ message: "Không có quyền truy cập, thiếu token" });
  }
};

// Middleware kiểm tra quyền quản trị viên
const admin = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    res.status(403).json({ message: "Không có quyền quản trị viên (Admin)" });
  }
};

module.exports = { protect, admin };
