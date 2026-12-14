const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
dotenv.config();

if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = "huaquei_local_dev_jwt_secret_2026";
}

const http = require("http");
const jwt = require("jsonwebtoken");
const { Server } = require("socket.io");

const connectDB = require("./config/db");
const { startReservationSweeper } = require("./utils/stockReservation");
const userRoutes = require("./routes/userRoutes");
const productRoutes = require("./routes/productRoutes");
const cartRoutes = require("./routes/cartRoutes");
const checkoutRoutes = require("./routes/checkoutRoutes");
const orderRoutes = require("./routes/orderRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const subscribeRoute = require("./routes/subscribeRoute");
const adminRoutes = require("./routes/adminRoutes");
const productAdminRoutes = require("./routes/productAdminRoutes");
const adminOrderRoutes = require("./routes/adminOrderRoutes");
const chatRoutes = require("./routes/chatRoutes");

const Chat = require("./models/Chat");
const User = require("./models/User");

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cors());

const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
  res.send("WELCOME TO DIEN MAY HUAQUEI API");
});

// API routes
app.use("/api/users", userRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/checkout", checkoutRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api", subscribeRoute);

// Admin routes
app.use("/api/admin/users", adminRoutes);
app.use("/api/admin/products", productAdminRoutes);
app.use("/api/admin/orders", adminOrderRoutes);

// Khởi tạo HTTP Server và Socket.io
const server = http.createServer(app);
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  process.env.FRONTEND_URL,
].filter(Boolean);

const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST"],
    credentials: true,
  },
});

// Xác thực Socket.io bằng JWT
io.use(async (socket, next) => {
  try {
    const token =
      socket.handshake.auth?.token ||
      (socket.handshake.headers?.authorization || "").replace(/^Bearer\s+/i, "");

    if (!token) {
      return next(new Error("Thiếu token xác thực Socket"));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.user.id).select("-password");
    if (!user) {
      return next(new Error("Người dùng không tồn tại"));
    }

    socket.user = user;
    next();
  } catch (err) {
    next(new Error("Token Socket không hợp lệ"));
  }
});

io.on("connection", (socket) => {
  const currentUser = socket.user;
  console.log("Client connected:", socket.id, currentUser.email);

  socket.on("join_room", (targetUserId) => {
    const roomUserId =
      currentUser.role === "admin" && targetUserId
        ? targetUserId
        : currentUser._id.toString();
    socket.join(`room_${roomUserId}`);
  });

  socket.on("join_admin", () => {
    if (currentUser.role !== "admin") return;
    socket.join("admin_room");
  });

  socket.on("sendMessage", async ({ userId, text }) => {
    try {
      if (!text || !text.trim()) return;

      const senderRole = currentUser.role === "admin" ? "admin" : "customer";
      const targetUserId =
        senderRole === "admin" ? userId : currentUser._id.toString();
      if (!targetUserId) return;

      let chat = await Chat.findOne({ user: targetUserId });
      if (!chat) {
        chat = new Chat({
          user: targetUserId,
          userName: senderRole === "customer" ? currentUser.name : "Khách hàng",
          messages: [],
        });
      }

      const newMessage = {
        sender: currentUser._id,
        senderName: currentUser.name,
        senderRole,
        text: text.trim(),
      };

      chat.messages.push(newMessage);
      chat.lastMessageAt = new Date();

      if (senderRole === "customer") {
        chat.unreadByAdmin = true;
        chat.unreadByUser = false;
      } else {
        chat.unreadByUser = true;
        chat.unreadByAdmin = false;
      }

      await chat.save();
      const savedMessage = chat.messages[chat.messages.length - 1];

      io.to(`room_${targetUserId}`).emit("messageReceived", {
        userId: targetUserId,
        message: savedMessage,
      });

      io.to("admin_room").emit("messageReceived", {
        userId: targetUserId,
        message: savedMessage,
        userName: chat.userName,
        unreadByAdmin: chat.unreadByAdmin,
      });
    } catch (err) {
      console.error("Lỗi khi xử lý socket sendMessage:", err);
    }
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

const startServer = async () => {
  await connectDB();
  startReservationSweeper(30000);
  server.listen(PORT, () => {
    console.log(`Server Điện máy HuaQuei đang chạy tại http://localhost:${PORT}`);
  });
};

startServer();
