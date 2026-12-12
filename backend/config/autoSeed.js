const Product = require("../models/Product");
const User = require("../models/User");
const products = require("../products");

const autoSeedIfEmpty = async () => {
  try {
    let adminUser = await User.findOne({ role: "admin" });
    if (!adminUser) {
      adminUser = await User.create({
        name: "Quản trị viên HuaQuei",
        email: "admin@huaquei.vn",
        password: "123456",
        role: "admin",
      });
      console.log("Auto-seed: Đã tạo tài khoản Admin (admin@huaquei.vn / 123456)");
    }

    const productCount = await Product.countDocuments();
    if (productCount === 0) {
      const sampleProducts = products.map((product) => ({
        ...product,
        user: adminUser._id,
      }));
      await Product.insertMany(sampleProducts);
      console.log(
        `Auto-seed: Đã tự động nạp ${sampleProducts.length} sản phẩm Điện máy HuaQuei`
      );
    }
  } catch (error) {
    console.error("Lỗi auto-seed dữ liệu:", error.message);
  }
};

module.exports = autoSeedIfEmpty;
