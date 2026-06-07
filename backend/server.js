const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
dotenv.config();

const connectDB = require("./config/db");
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

const http = require("http");
const { Server } = require("socket.io");
const Chat = require("./models/Chat");

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cors());

const PORT = process.env.PORT || 3000;

//connect to mongodb
connectDB();

app.get("/", (req, res) => {
  res.send("WELLCOME TO RABBITSTORE API");
});

//API routes
app.use("/api/users", userRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/checkout", checkoutRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api", subscribeRoute);

//admin
app.use("/api/admin/users", adminRoutes);
app.use("/api/admin/products", productAdminRoutes);
app.use("/api/admin/orders", adminOrderRoutes);

// Khởi tạo HTTP Server và Socket.io
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: ["http://localhost:5173", "http://localhost:5174"],
    methods: ["GET", "POST"],
    credentials: true,
  },
});

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  // User join room riêng
  socket.on("join_room", (userId) => {
    socket.join(`room_${userId}`);
    console.log(`User ${userId} joined room_${userId}`);
  });

  // Admin join room chung
  socket.on("join_admin", () => {
    socket.join("admin_room");
    console.log("Admin joined admin_room");
  });

  // Xử lý gửi tin nhắn
  socket.on("sendMessage", async ({ userId, text, senderId, senderName, senderRole }) => {
    try {
      let chat = await Chat.findOne({ user: userId });
      if (!chat) {
        chat = new Chat({
          user: userId,
          userName: senderRole === "customer" ? senderName : "Khách hàng",
          messages: [],
        });
      }

      const newMessage = {
        sender: senderId,
        senderName,
        senderRole,
        text,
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

      // Gửi tin nhắn real-time
      io.to(`room_${userId}`).emit("messageReceived", {
        userId,
        message: savedMessage,
      });

      io.to("admin_room").emit("messageReceived", {
        userId,
        message: savedMessage,
        userName: chat.userName,
        unreadByAdmin: chat.unreadByAdmin,
      });

      console.log(`Message broadcasted for room_${userId}`);
    } catch (err) {
      console.error("Lỗi khi xử lý socket sendMessage:", err);
    }
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
