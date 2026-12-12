const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Product = require("./models/Product");
const User = require("./models/User");
const Cart = require("./models/Cart");

const products = require("./products");

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    await Product.deleteMany();
    await User.deleteMany();
    await Cart.deleteMany();

    // Tạo tài khoản Admin mặc định cho Điện máy HuaQuei
    const createdUser = await User.create({
      name: "Quản trị viên HuaQuei",
      email: "admin@huaquei.vn",
      password: "123456",
      role: "admin",
    });

    const userID = createdUser._id;

    const sampleProducts = products.map((product) => ({
      ...product,
      user: userID,
    }));

    await Product.insertMany(sampleProducts);

    console.log(`Đã khởi tạo ${sampleProducts.length} sản phẩm Điện máy HuaQuei thành công!`);
    process.exit(0);
  } catch (error) {
    console.error("Lỗi khi seed dữ liệu:", error);
    process.exit(1);
  }
};

seedData();
