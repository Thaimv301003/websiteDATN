const Product = require("../models/Product");
const User = require("../models/User");
const Cart = require("../models/Cart");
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
      return;
    }

    // Tự động nâng cấp ảnh .svg cũ sang ảnh chụp .jpg mới trong DB hiện có
    let upgradedCount = 0;
    const skuToImages = new Map(products.map((p) => [p.sku, p.images]));
    const existingProducts = await Product.find({});

    for (const prod of existingProducts) {
      const firstUrl = prod.images?.[0]?.url || "";
      if (firstUrl.endsWith(".svg") && skuToImages.has(prod.sku)) {
        prod.images = skuToImages.get(prod.sku);
        await prod.save();
        upgradedCount += 1;
      }
    }

    if (upgradedCount > 0) {
      console.log(
        `Auto-upgrade: Đã cập nhật ảnh thật (.jpg) cho ${upgradedCount} sản phẩm.`
      );
    }

    // Đồng bộ ảnh giỏ hàng nếu vẫn trỏ tới .svg cũ
    const carts = await Cart.find({ "products.image": /\.svg$/ });
    for (const cart of carts) {
      let modified = false;
      for (const item of cart.products) {
        if (item.image && item.image.endsWith(".svg")) {
          const prod = await Product.findById(item.productId).select("images");
          if (prod?.images?.[0]?.url) {
            item.image = prod.images[0].url;
            modified = true;
          }
        }
      }
      if (modified) await cart.save();
    }
  } catch (error) {
    console.error("Lỗi auto-seed dữ liệu:", error.message);
  }
};

module.exports = autoSeedIfEmpty;
