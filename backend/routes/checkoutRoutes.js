const express = require("express");
const mongoose = require("mongoose");
const Checkout = require("../models/Checkout");
const Cart = require("../models/Cart");
const Order = require("../models/Order");
const Product = require("../models/Product");
const { protect } = require("../middleware/authMiddleware");
const CryptoJS = require("crypto-js");
const {
  deductStockAtomic,
  restoreStockAtomic,
  releaseExpiredReservations,
  reserveCheckoutStock,
  releaseCheckoutStock,
} = require("../utils/stockReservation");

const router = express.Router();

const mapCheckoutItemsToOrderItems = (checkoutItems = []) =>
  checkoutItems.map((item) => ({
    productId: item.productId,
    name: item.name,
    image: item.image,
    price: item.price,
    discountPrice: item.discountPrice || 0,
    variant: item.variant,
    color: item.color,
    warrantyMonths: item.warrantyMonths || 24,
    quantity: item.quantity,
  }));

// @route POST /api/checkout
// @desc Tạo phiên checkout mới (tính giá & kiểm tra tồn kho phía server)
// @access Private
router.post("/", protect, async (req, res) => {
  const { checkoutItems, shippingAddress, paymentMethod, needInstallation } =
    req.body;

  if (
    !checkoutItems ||
    !Array.isArray(checkoutItems) ||
    checkoutItems.length === 0
  ) {
    return res.status(400).json({ message: "Không có sản phẩm trong đơn thanh toán" });
  }
  if (
    !shippingAddress ||
    !shippingAddress.address ||
    !shippingAddress.city ||
    !shippingAddress.phone ||
    !paymentMethod
  ) {
    return res.status(400).json({
      message: "Thiếu thông tin giao hàng hoặc phương thức thanh toán",
    });
  }

  try {
    await releaseExpiredReservations();

    const verifiedItems = [];
    const requestedQtyByProduct = new Map();
    let computedTotalPrice = 0;

    for (const item of checkoutItems) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res
          .status(404)
          .json({ message: `Không tìm thấy sản phẩm: ${item.name || item.productId}` });
      }
      const qty = Number(item.quantity) || 1;
      const productKey = product._id.toString();
      const totalRequestedForProduct = (requestedQtyByProduct.get(productKey) || 0) + qty;
      requestedQtyByProduct.set(productKey, totalRequestedForProduct);

      if (qty <= 0 || product.countInStock < totalRequestedForProduct) {
        return res.status(400).json({
          message: `Sản phẩm "${product.name}" không đủ số lượng trong kho`,
        });
      }

      const unitPrice =
        product.discountPrice && product.discountPrice > 0
          ? product.discountPrice
          : product.price;
      computedTotalPrice += unitPrice * qty;

      verifiedItems.push({
        productId: product._id,
        name: product.name,
        image: item.image || (product.images && product.images[0]?.url) || "",
        price: product.price,
        discountPrice: product.discountPrice || 0,
        quantity: qty,
        variant: item.variant || product.variants?.[0] || "Tiêu chuẩn",
        color: item.color || product.colors?.[0] || "Đen",
        warrantyMonths: product.warrantyMonths || 24,
      });
    }

    const newCheckout = await Checkout.create({
      user: req.user._id,
      checkoutItems: verifiedItems,
      shippingAddress: {
        address: shippingAddress.address,
        city: shippingAddress.city,
        phone: shippingAddress.phone,
      },
      needInstallation: Boolean(needInstallation),
      paymentMethod,
      paymentStatus: "unpaid",
      totalPrice: computedTotalPrice,
      isPaid: false,
      paidAt: null,
    });

    res.status(201).json(newCheckout);
  } catch (error) {
    console.error("Error creating checkout:", error.message, error.stack);
    return res.status(500).json({ message: `Server error: ${error.message}` });
  }
});

// @route PUT /api/checkout/:id/pay
// @desc Cập nhật trạng thái thanh toán của checkout (chỉ chủ sở hữu)
// @access Private
router.put("/:id/pay", protect, async (req, res) => {
  const { paymentStatus, paymentDetails } = req.body;

  if (paymentStatus !== "paid") {
    return res
      .status(400)
      .json({ message: "Trạng thái thanh toán không hợp lệ" });
  }

  try {
    const checkout = await Checkout.findById(req.params.id);
    if (!checkout) {
      return res.status(404).json({ message: "Không tìm thấy phiên thanh toán" });
    }

    if (checkout.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Không có quyền thao tác phiên thanh toán này" });
    }

    checkout.isPaid = true;
    checkout.paymentStatus = "paid";
    checkout.paymentDetails = paymentDetails;
    checkout.paidAt = Date.now();

    await checkout.save();
    res.status(200).json(checkout);
  } catch (error) {
    console.error("Error updating checkout payment:", error.message);
    return res.status(500).json({ message: `Server error: ${error.message}` });
  }
});

// @route POST /api/checkout/:id/finalize
// @desc Hoàn tất checkout và tạo đơn hàng chính thức (chống race condition)
// @access Private
router.post("/:id/finalize", protect, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "ID phiên thanh toán không hợp lệ" });
    }

    await releaseExpiredReservations();

    const checkout = await Checkout.findOneAndUpdate(
      { _id: id, user: req.user._id, isFinalized: false },
      { $set: { isFinalized: true, finalizedAt: new Date() } },
      { new: true }
    );

    if (!checkout) {
      const existing = await Checkout.findById(id);
      if (!existing) {
        return res.status(404).json({ message: "Không tìm thấy phiên thanh toán" });
      }
      if (existing.user.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: "Không có quyền hoàn tất đơn hàng này" });
      }
      return res.status(400).json({ message: "Phiên thanh toán đã được hoàn tất trước đó" });
    }

    const wasReserved = Boolean(checkout.stockReserved);

    if (!wasReserved) {
      try {
        await deductStockAtomic(checkout.checkoutItems);
      } catch (stockErr) {
        await Checkout.findByIdAndUpdate(checkout._id, {
          $set: { isFinalized: false, finalizedAt: null },
        });
        return res
          .status(stockErr.statusCode || 400)
          .json({ message: stockErr.message });
      }
    }

    let finalOrder;
    try {
      finalOrder = await Order.create({
        user: checkout.user,
        orderItems: mapCheckoutItemsToOrderItems(checkout.checkoutItems),
        shippingAddress: checkout.shippingAddress,
        needInstallation: Boolean(checkout.needInstallation),
        paymentMethod: checkout.paymentMethod,
        totalPrice: checkout.totalPrice,
        isPaid: checkout.isPaid,
        paidAt: checkout.paidAt,
        isDelivered: false,
        paymentStatus: checkout.paymentStatus,
        paymentDetails: checkout.paymentDetails || null,
      });
    } catch (orderErr) {
      if (!wasReserved) {
        await restoreStockAtomic(checkout.checkoutItems);
      }
      await Checkout.findByIdAndUpdate(checkout._id, {
        $set: { isFinalized: false, finalizedAt: null },
      });
      throw orderErr;
    }

    if (wasReserved) {
      await Checkout.findByIdAndUpdate(checkout._id, {
        $set: { stockReserved: false, reserveExpiresAt: null },
      });
    }

    await Cart.findOneAndDelete({ user: checkout.user });

    res.status(201).json(finalOrder);
  } catch (error) {
    console.error("Finalize checkout error:", error);
    return res.status(500).json({ message: `Server error: ${error.message}` });
  }
});

// @route POST /api/checkout/:id/release
// @desc Chủ động giải phóng tồn kho đang giữ chỗ khi khách đóng/hủy giao dịch QR
// @access Private
router.post("/:id/release", protect, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "ID phiên thanh toán không hợp lệ" });
    }

    const released = await releaseCheckoutStock(id, req.user._id);
    return res.json({
      released,
      message: released
        ? "Đã giải phóng tồn kho giữ chỗ"
        : "Không có giữ chỗ cần giải phóng",
    });
  } catch (error) {
    console.error("Release checkout stock error:", error);
    return res.status(500).json({ message: `Server error: ${error.message}` });
  }
});

/* =========================================================
 *  ZALOPAY SANDBOX
 * ======================================================= */
const ZALOPAY_CONFIG = {
  app_id: process.env.ZALOPAY_APP_ID,
  key1: process.env.ZALOPAY_KEY1,
  key2: process.env.ZALOPAY_KEY2,
  endpoint:
    process.env.ZALOPAY_ENDPOINT || "https://sb-openapi.zalopay.vn/v2/create",
};

const validateZaloPayConfig = () =>
  ZALOPAY_CONFIG.app_id && ZALOPAY_CONFIG.key1 && ZALOPAY_CONFIG.key2;

router.post("/zalopay/create", protect, async (req, res) => {
  let checkoutIdRef = null;
  let reservedNewly = false;

  try {
    if (!validateZaloPayConfig()) {
      return res.status(500).json({ message: "Thiếu cấu hình ZaloPay" });
    }

    const { checkoutId } = req.body;
    if (!checkoutId || !mongoose.Types.ObjectId.isValid(checkoutId)) {
      return res.status(400).json({ message: "checkoutId không hợp lệ" });
    }
    checkoutIdRef = checkoutId;

    let reserveResult;
    try {
      reserveResult = await reserveCheckoutStock(checkoutId, req.user._id);
    } catch (reserveErr) {
      return res
        .status(reserveErr.statusCode || 400)
        .json({ message: reserveErr.message });
    }

    const { checkout, alreadyReserved } = reserveResult;
    reservedNewly = !alreadyReserved;

    const items = checkout.checkoutItems.map((item) => ({
      itemid: item.productId.toString(),
      itemname: item.name,
      itemprice: item.discountPrice || item.price,
      itemquantity: item.quantity,
    }));

    const order = {
      app_id: ZALOPAY_CONFIG.app_id,
      app_trans_id: `${new Date()
        .toISOString()
        .slice(2, 10)
        .replace(/-/g, "")}_${Date.now()}`,
      app_user: "huaquei",
      app_time: Date.now(),
      amount: Math.round(checkout.totalPrice),
      description: `Thanh toán đơn hàng Điện máy HuaQuei #${checkoutId}`,
      title: "Điện máy HuaQuei",
      item: JSON.stringify(items),
      embed_data: JSON.stringify({
        redirecturl: `${
          process.env.FRONTEND_URL || "http://localhost:5173"
        }/order-confirmation`,
        checkoutId: checkoutId.toString(),
      }),
      bank_code: "",
      callback_url: `${
        process.env.BACKEND_URL || "http://localhost:3000"
      }/api/checkout/zalopay/callback`,
    };

    const dataString = `${order.app_id}|${order.app_trans_id}|${order.app_user}|${order.amount}|${order.app_time}|${order.embed_data}|${order.item}`;
    order.mac = CryptoJS.HmacSHA256(dataString, ZALOPAY_CONFIG.key1).toString();

    const response = await fetch(ZALOPAY_CONFIG.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(order),
    });

    const result = await response.json();
    if (result.return_code === 1) {
      res.json({
        success: true,
        order_url: result.order_url,
        reserveExpiresAt: checkout.reserveExpiresAt,
      });
    } else {
      if (reservedNewly) {
        await releaseCheckoutStock(checkoutId, req.user._id);
      }
      res.status(400).json({ message: result.return_message || "Lỗi ZaloPay" });
    }
  } catch (err) {
    if (reservedNewly && checkoutIdRef) {
      await releaseCheckoutStock(checkoutIdRef, req.user._id).catch(() => {});
    }
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/zalopay/callback", async (req, res) => {
  try {
    if (!validateZaloPayConfig()) {
      return res.json({
        return_code: 0,
        return_message: "missing zalopay config",
      });
    }

    const { data, mac } = req.body;
    const calculatedMac = CryptoJS.HmacSHA256(
      data,
      ZALOPAY_CONFIG.key2
    ).toString();

    if (calculatedMac !== mac) {
      return res.json({ return_code: -1, return_message: "mac not equal" });
    }

    const result = JSON.parse(data);
    const embedData = JSON.parse(result.embed_data || "{}");
    const checkoutId = embedData.checkoutId;

    let createdOrderId = null;
    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";

    if (checkoutId && mongoose.Types.ObjectId.isValid(checkoutId)) {
      const checkout = await Checkout.findOneAndUpdate(
        { _id: checkoutId, isFinalized: false },
        { $set: { isFinalized: true, finalizedAt: new Date() } },
        { new: true }
      );

      if (checkout) {
        if (!checkout.stockReserved) {
          try {
            await deductStockAtomic(checkout.checkoutItems);
          } catch (stockErr) {
            checkout.isPaid = true;
            checkout.paidAt = Date.now();
            checkout.paymentStatus = "need_refund";
            checkout.paymentDetails = {
              ...(checkout.paymentDetails || {}),
              gateway: "ZaloPay",
              apptransid: result.app_trans_id,
              note: "Thanh toán sau khi hết giữ chỗ và sản phẩm đã hết hàng - cần hoàn tiền",
            };
            checkout.markModified("paymentDetails");
            await checkout.save();

            return res.json({
              return_code: 1,
              return_message: "need_refund",
              redirecturl: `${frontendUrl}/order-confirmation?needRefund=true&method=ZaloPay`,
            });
          }
        }

        checkout.paymentStatus = "paid";
        checkout.isPaid = true;
        checkout.paidAt = Date.now();
        checkout.stockReserved = false;
        checkout.reserveExpiresAt = null;
        checkout.paymentDetails = {
          ...(checkout.paymentDetails || {}),
          gateway: "ZaloPay",
          apptransid: result.app_trans_id,
        };
        checkout.markModified("paymentDetails");
        await checkout.save();

        const newOrder = await Order.create({
          user: checkout.user,
          orderItems: mapCheckoutItemsToOrderItems(checkout.checkoutItems),
          shippingAddress: checkout.shippingAddress,
          needInstallation: Boolean(checkout.needInstallation),
          paymentMethod: checkout.paymentMethod,
          totalPrice: checkout.totalPrice,
          isPaid: true,
          paidAt: checkout.paidAt,
          paymentStatus: "paid",
          paymentDetails: checkout.paymentDetails,
        });

        createdOrderId = newOrder._id;
        await Cart.findOneAndDelete({ user: checkout.user });
      }
    }

    return res.json({
      return_code: 1,
      return_message: "success",
      redirecturl: `${frontendUrl}/order-confirmation?orderId=${createdOrderId}&method=ZaloPay`,
    });
  } catch (err) {
    console.error("ZaloPay callback error:", err);
    return res.json({ return_code: 0, return_message: "error" });
  }
});

/* =========================================================
 *  SEPAY + VietQR – Thanh toán bằng QR ngân hàng cá nhân
 * ======================================================= */
const SEPAY_CONFIG = {
  bankId: process.env.SEPAY_BANK_ID,
  accountNo: process.env.SEPAY_ACCOUNT_NO,
  accountName: process.env.SEPAY_ACCOUNT_NAME,
  apiKey: process.env.SEPAY_API_KEY,
  prefix: process.env.SEPAY_PREFIX || "HUAQUEI",
};

const validateSepayConfig = () =>
  SEPAY_CONFIG.bankId && SEPAY_CONFIG.accountNo && SEPAY_CONFIG.accountName;

const buildTransferContent = (checkoutId) =>
  `${SEPAY_CONFIG.prefix}${checkoutId.toString().slice(-12).toUpperCase()}`;

router.post("/sepay/create", protect, async (req, res) => {
  try {
    if (!validateSepayConfig()) {
      return res
        .status(500)
        .json({ message: "Thiếu cấu hình Sepay/Bank trong .env" });
    }

    const { checkoutId } = req.body;
    if (!checkoutId || !mongoose.Types.ObjectId.isValid(checkoutId)) {
      return res.status(400).json({ message: "checkoutId không hợp lệ" });
    }

    let reserveResult;
    try {
      reserveResult = await reserveCheckoutStock(checkoutId, req.user._id);
    } catch (reserveErr) {
      return res
        .status(reserveErr.statusCode || 400)
        .json({ message: reserveErr.message });
    }

    const { checkout } = reserveResult;

    const content = buildTransferContent(checkoutId);
    const amount = Math.round(checkout.totalPrice);

    const qrUrl =
      `https://img.vietqr.io/image/${SEPAY_CONFIG.bankId}-${SEPAY_CONFIG.accountNo}-compact2.png` +
      `?amount=${amount}` +
      `&addInfo=${encodeURIComponent(content)}` +
      `&accountName=${encodeURIComponent(SEPAY_CONFIG.accountName)}`;

    checkout.paymentDetails = {
      ...(checkout.paymentDetails || {}),
      gateway: "VietQR-Sepay",
      transferContent: content,
      bankId: SEPAY_CONFIG.bankId,
      accountNo: SEPAY_CONFIG.accountNo,
    };
    checkout.markModified("paymentDetails");
    await checkout.save();

    return res.json({
      success: true,
      qrUrl,
      content,
      amount,
      bankId: SEPAY_CONFIG.bankId,
      accountNo: SEPAY_CONFIG.accountNo,
      accountName: SEPAY_CONFIG.accountName,
      checkoutId: checkoutId.toString(),
      reserveExpiresAt: checkout.reserveExpiresAt,
    });
  } catch (err) {
    console.error("Sepay create error:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

router.post("/sepay/webhook", async (req, res) => {
  try {
    if (SEPAY_CONFIG.apiKey) {
      const authHeader = req.headers.authorization || "";
      const expected = `Apikey ${SEPAY_CONFIG.apiKey}`;
      if (authHeader !== expected) {
        return res.status(401).json({ success: false, message: "Unauthorized" });
      }
    }

    const { content, transferAmount, transferType, referenceCode, id } =
      req.body;

    if (transferType !== "in") {
      return res.json({ success: true, message: "Ignored outgoing" });
    }
    if (!content) {
      return res.json({ success: true, message: "Empty content" });
    }

    const prefix = SEPAY_CONFIG.prefix;
    const match = content.match(new RegExp(`${prefix}([A-F0-9]+)`, "i"));
    if (!match) {
      return res.json({ success: true, message: "No matching content" });
    }
    const shortId = match[1].toUpperCase();
    const fullContent = `${prefix}${shortId}`;

    const checkout = await Checkout.findOneAndUpdate(
      {
        "paymentDetails.transferContent": fullContent,
        isFinalized: false,
      },
      {
        $set: {
          isFinalized: true,
          finalizedAt: new Date(),
        },
      },
      { new: true }
    );

    if (!checkout) {
      return res.json({ success: true, message: "Checkout not found or finalized" });
    }

    if (Math.round(checkout.totalPrice) !== Math.round(transferAmount)) {
      checkout.isFinalized = false;
      checkout.finalizedAt = null;
      await checkout.save();
      return res.json({ success: true, message: "Amount mismatch" });
    }

    if (!checkout.stockReserved) {
      try {
        await deductStockAtomic(checkout.checkoutItems);
      } catch (stockErr) {
        checkout.paymentStatus = "need_refund";
        checkout.isPaid = true;
        checkout.paidAt = Date.now();
        checkout.paymentDetails = {
          ...(checkout.paymentDetails || {}),
          gateway: "VietQR-Sepay",
          sepayTxId: id,
          referenceCode,
          paidAmount: transferAmount,
          note: "Thanh toán sau khi hết giữ chỗ và sản phẩm đã hết hàng - cần hoàn tiền",
        };
        checkout.markModified("paymentDetails");
        await checkout.save();

        return res.json({
          success: true,
          needRefund: true,
          message: "Hết hàng sau khi hết giữ chỗ - đã đánh dấu cần hoàn tiền",
        });
      }
    }

    checkout.stockReserved = false;
    checkout.reserveExpiresAt = null;
    checkout.paymentStatus = "paid";
    checkout.isPaid = true;
    checkout.paidAt = Date.now();
    checkout.paymentDetails = {
      ...(checkout.paymentDetails || {}),
      gateway: "VietQR-Sepay",
      sepayTxId: id,
      referenceCode,
      paidAmount: transferAmount,
    };
    checkout.markModified("paymentDetails");
    await checkout.save();

    const newOrder = await Order.create({
      user: checkout.user,
      orderItems: mapCheckoutItemsToOrderItems(checkout.checkoutItems),
      shippingAddress: checkout.shippingAddress,
      needInstallation: Boolean(checkout.needInstallation),
      paymentMethod: checkout.paymentMethod,
      totalPrice: checkout.totalPrice,
      isPaid: true,
      paidAt: checkout.paidAt,
      paymentStatus: "paid",
      paymentDetails: checkout.paymentDetails,
    });

    await Cart.findOneAndDelete({ user: checkout.user });

    return res.json({ success: true, orderId: newOrder._id });
  } catch (err) {
    console.error("Sepay webhook error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

router.get("/sepay/status/:checkoutId", protect, async (req, res) => {
  try {
    const { checkoutId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(checkoutId)) {
      return res.status(400).json({ message: "checkoutId không hợp lệ" });
    }

    await releaseExpiredReservations();

    const checkout = await Checkout.findById(checkoutId);
    if (!checkout || checkout.user.toString() !== req.user._id.toString()) {
      return res.status(404).json({ message: "Checkout không tồn tại" });
    }
    return res.json({
      isPaid: checkout.isPaid,
      isFinalized: checkout.isFinalized,
      paymentStatus: checkout.paymentStatus,
      stockReserved: checkout.stockReserved,
      reserveExpiresAt: checkout.reserveExpiresAt,
    });
  } catch (err) {
    console.error("Sepay status error:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
