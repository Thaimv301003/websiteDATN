const express = require("express");
const mongoose = require("mongoose");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const { protect } = require("../middleware/authMiddleware");
const router = express.Router();

const getCart = async (userId, guestId) => {
  if (userId && mongoose.Types.ObjectId.isValid(userId)) {
    return await Cart.findOne({ user: userId });
  } else if (guestId) {
    return await Cart.findOne({ guestId });
  }
  return null;
};

const calcTotalPrice = (products) =>
  products.reduce((acc, item) => {
    const unitPrice =
      item.discountPrice && item.discountPrice > 0
        ? item.discountPrice
        : item.price;
    return acc + unitPrice * item.quantity;
  }, 0);

// @route POST /api/cart
// @desc Thêm sản phẩm điện máy vào giỏ hàng
// @access Public
router.post("/", async (req, res) => {
  const { productId, quantity, variant, color, guestId, userId } = req.body;

  try {
    if (!productId || quantity === undefined || quantity === null || !variant || !color) {
      return res.status(400).json({
        message: "Thiếu các trường bắt buộc: productId, quantity, variant, color",
      });
    }
    if (typeof quantity !== "number" || quantity <= 0) {
      return res.status(400).json({ message: "Số lượng phải là số dương" });
    }
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: "productId không hợp lệ" });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Sản phẩm không tồn tại" });
    }

    if (!product.variants.includes(variant)) {
      return res.status(400).json({ message: "Phiên bản sản phẩm không hợp lệ" });
    }
    if (!product.colors.includes(color)) {
      return res.status(400).json({ message: "Màu sắc không hợp lệ" });
    }
    if (quantity > product.countInStock) {
      return res
        .status(400)
        .json({ message: "Số lượng yêu cầu vượt quá tồn kho" });
    }

    let cart = await getCart(userId, guestId);

    // Luôn lấy giá và thông tin chuẩn từ CSDL
    const itemSnapshot = {
      productId,
      name: product.name,
      image: (product.images && product.images[0]?.url) || "",
      price: product.price,
      discountPrice: product.discountPrice || 0,
      variant,
      color,
      warrantyMonths: product.warrantyMonths || 24,
      quantity,
      countInStock: product.countInStock,
    };

    if (cart) {
      const productIndex = cart.products.findIndex(
        (p) =>
          p.productId.toString() === productId &&
          p.variant === variant &&
          p.color === color
      );

      if (productIndex > -1) {
        const nextQty = cart.products[productIndex].quantity + quantity;
        if (nextQty > product.countInStock) {
          return res.status(400).json({
            message: `Tổng số lượng trong giỏ vượt quá tồn kho (${product.countInStock})`,
          });
        }
        cart.products[productIndex].quantity = nextQty;
        cart.products[productIndex].price = product.price;
        cart.products[productIndex].discountPrice = product.discountPrice || 0;
        cart.products[productIndex].countInStock = product.countInStock;
        cart.products[productIndex].warrantyMonths = product.warrantyMonths || 24;
      } else {
        cart.products.push(itemSnapshot);
      }

      cart.totalPrice = calcTotalPrice(cart.products);
      await cart.save();
      return res.status(200).json(cart);
    } else {
      const newCart = await Cart.create({
        user: userId || undefined,
        guestId: guestId || "guest_" + Date.now(),
        products: [itemSnapshot],
        totalPrice: calcTotalPrice([itemSnapshot]),
      });
      return res.status(201).json(newCart);
    }
  } catch (error) {
    console.error("Lỗi trong POST /api/cart:", error.message, error.stack);
    res.status(500).json({ message: "Lỗi máy chủ", error: error.message });
  }
});

// @route PUT /api/cart
// @desc Cập nhật số lượng sản phẩm trong giỏ
// @access Public
router.put("/", async (req, res) => {
  const { productId, quantity, variant, color, guestId, userId } = req.body;

  try {
    if (
      !productId ||
      quantity === undefined ||
      quantity === null ||
      !variant ||
      !color
    ) {
      return res.status(400).json({
        message: "Thiếu các trường bắt buộc: productId, quantity, variant, color",
      });
    }
    if (typeof quantity !== "number" || quantity < 0) {
      return res.status(400).json({ message: "Số lượng phải là số không âm" });
    }
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: "productId không hợp lệ" });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Sản phẩm không tồn tại" });
    }

    if (quantity > 0 && quantity > product.countInStock) {
      return res
        .status(400)
        .json({ message: "Số lượng yêu cầu vượt quá tồn kho" });
    }

    let cart = await getCart(userId, guestId);
    if (!cart) {
      return res.status(404).json({ message: "Giỏ hàng không tồn tại" });
    }

    const productIndex = cart.products.findIndex(
      (p) =>
        p.productId.toString() === productId &&
        p.variant === variant &&
        p.color === color
    );

    if (productIndex > -1) {
      if (quantity > 0) {
        cart.products[productIndex].quantity = quantity;
        cart.products[productIndex].countInStock = product.countInStock;
        cart.products[productIndex].price = product.price;
        cart.products[productIndex].discountPrice = product.discountPrice || 0;
        cart.products[productIndex].warrantyMonths = product.warrantyMonths || 24;
      } else {
        cart.products.splice(productIndex, 1);
      }

      cart.totalPrice = calcTotalPrice(cart.products);
      await cart.save();
      return res.status(200).json(cart);
    } else {
      return res
        .status(404)
        .json({ message: "Sản phẩm không có trong giỏ hàng" });
    }
  } catch (error) {
    console.error("Lỗi trong PUT /api/cart:", error.message, error.stack);
    return res
      .status(500)
      .json({ message: "Lỗi máy chủ", error: error.message });
  }
});

// @route DELETE /api/cart
// @desc Xóa sản phẩm khỏi giỏ hàng
// @access Public
router.delete("/", async (req, res) => {
  const { productId, variant, color, guestId, userId } = req.body;

  try {
    if (!productId || !variant || !color) {
      return res
        .status(400)
        .json({ message: "Thiếu các trường bắt buộc: productId, variant, color" });
    }
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: "productId không hợp lệ" });
    }

    let cart = await getCart(userId, guestId);
    if (!cart) {
      return res.status(404).json({ message: "Giỏ hàng không tồn tại" });
    }

    const productIndex = cart.products.findIndex(
      (p) =>
        p.productId.toString() === productId &&
        p.variant === variant &&
        p.color === color
    );

    if (productIndex > -1) {
      cart.products.splice(productIndex, 1);
      cart.totalPrice = calcTotalPrice(cart.products);
      await cart.save();
      return res.status(200).json(cart);
    } else {
      return res
        .status(404)
        .json({ message: "Sản phẩm không có trong giỏ hàng" });
    }
  } catch (error) {
    console.error("Lỗi trong DELETE /api/cart:", error.message, error.stack);
    return res
      .status(500)
      .json({ message: "Lỗi máy chủ", error: error.message });
  }
});

// @route GET /api/cart
// @desc Lấy giỏ hàng + đồng bộ giá & tồn kho mới nhất
router.get("/", async (req, res) => {
  const { userId, guestId } = req.query;

  try {
    if (!userId && !guestId) {
      return res.status(400).json({ message: "Cần cung cấp userId hoặc guestId" });
    }
    if (userId && !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "userId không hợp lệ" });
    }

    let cart = await getCart(userId, guestId);
    if (!cart) {
      return res.status(200).json({ products: [], totalPrice: 0 });
    }

    let hasChanges = false;
    const removedItems = [];
    const adjustedItems = [];

    for (let i = cart.products.length - 1; i >= 0; i--) {
      const item = cart.products[i];
      const product = await Product.findById(item.productId).select(
        "countInStock name price discountPrice warrantyMonths"
      );

      if (!product) {
        removedItems.push(item.name || item.productId);
        cart.products.splice(i, 1);
        hasChanges = true;
        continue;
      }

      const currentStock = product.countInStock;
      item.price = product.price;
      item.discountPrice = product.discountPrice || 0;
      item.warrantyMonths = product.warrantyMonths || 24;

      if (currentStock === 0) {
        removedItems.push(item.name || "Sản phẩm");
        cart.products.splice(i, 1);
        hasChanges = true;
      } else if (item.quantity > currentStock) {
        adjustedItems.push({
          name: item.name || "Sản phẩm",
          oldQty: item.quantity,
          newQty: currentStock,
        });
        item.quantity = currentStock;
        item.countInStock = currentStock;
        hasChanges = true;
      } else {
        item.countInStock = currentStock;
      }
    }

    cart.totalPrice = calcTotalPrice(cart.products);
    await cart.save();

    res.status(200).json({
      ...cart.toObject(),
      adjusted: hasChanges,
      notifications: {
        removed: removedItems.length > 0 ? removedItems : null,
        adjusted: adjustedItems.length > 0 ? adjustedItems : null,
      },
    });
  } catch (error) {
    console.error("Lỗi trong GET /api/cart:", error.message, error.stack);
    return res.status(500).json({ message: "Lỗi máy chủ" });
  }
});

// @route POST /api/cart/merge
// @desc Hợp nhất giỏ hàng khách vãng lai vào giỏ hàng tài khoản
// @access Private
router.post("/merge", protect, async (req, res) => {
  const { guestId } = req.body;

  try {
    if (!guestId) {
      return res.status(400).json({ message: "Thiếu guestId" });
    }
    if (!mongoose.Types.ObjectId.isValid(req.user._id)) {
      return res.status(400).json({ message: "userId không hợp lệ" });
    }

    const guestCart = await Cart.findOne({ guestId });
    let userCart = await Cart.findOne({ user: req.user._id });

    if (!guestCart && !userCart) {
      userCart = await Cart.create({
        user: req.user._id,
        products: [],
        totalPrice: 0,
      });
      return res.status(200).json(userCart);
    }

    if (!guestCart && userCart) {
      for (const item of userCart.products) {
        const product = await Product.findById(item.productId);
        if (product) {
          item.countInStock = product.countInStock;
          item.price = product.price;
          item.discountPrice = product.discountPrice || 0;
        } else {
          item.countInStock = 0;
        }
      }
      userCart.totalPrice = calcTotalPrice(userCart.products);
      await userCart.save();
      return res.status(200).json(userCart);
    }

    if (guestCart) {
      if (!userCart) {
        guestCart.user = req.user._id;
        guestCart.guestId = undefined;
        for (let i = guestCart.products.length - 1; i >= 0; i--) {
          const item = guestCart.products[i];
          const product = await Product.findById(item.productId);
          if (!product || product.countInStock === 0) {
            guestCart.products.splice(i, 1);
            continue;
          }
          if (item.quantity > product.countInStock) {
            item.quantity = product.countInStock;
          }
          item.countInStock = product.countInStock;
          item.price = product.price;
          item.discountPrice = product.discountPrice || 0;
        }
        guestCart.totalPrice = calcTotalPrice(guestCart.products);
        await guestCart.save();
        return res.status(200).json(guestCart);
      } else {
        for (const guestItem of guestCart.products) {
          const product = await Product.findById(guestItem.productId);
          if (!product || product.countInStock === 0) continue;

          const productIndex = userCart.products.findIndex(
            (item) =>
              item.productId.toString() === guestItem.productId.toString() &&
              item.variant === guestItem.variant &&
              item.color === guestItem.color
          );
          if (productIndex > -1) {
            userCart.products[productIndex].quantity = Math.min(
              product.countInStock,
              userCart.products[productIndex].quantity + guestItem.quantity
            );
            userCart.products[productIndex].countInStock = product.countInStock;
            userCart.products[productIndex].price = product.price;
            userCart.products[productIndex].discountPrice =
              product.discountPrice || 0;
          } else {
            userCart.products.push({
              ...guestItem.toObject(),
              quantity: Math.min(product.countInStock, guestItem.quantity),
              countInStock: product.countInStock,
              price: product.price,
              discountPrice: product.discountPrice || 0,
              warrantyMonths: product.warrantyMonths || 24,
            });
          }
        }
        userCart.totalPrice = calcTotalPrice(userCart.products);
        await userCart.save();
        await Cart.findOneAndDelete({ guestId });
        return res.status(200).json(userCart);
      }
    }
  } catch (error) {
    console.error("Lỗi trong POST /api/cart/merge:", error.message, error.stack);
    return res
      .status(500)
      .json({ message: "Lỗi máy chủ", error: error.message });
  }
});

module.exports = router;
