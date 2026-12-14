const Checkout = require("../models/Checkout");
const Product = require("../models/Product");

const RESERVE_DURATION_MS =
  (Number(process.env.STOCK_RESERVE_MINUTES) || 15) * 60 * 1000;
const MAX_ACTIVE_RESERVATIONS_PER_USER =
  Number(process.env.MAX_ACTIVE_RESERVATIONS) || 2;

/**
 * Gom tổng số lượng theo productId để tránh trùng lặp cùng 1 sản phẩm khác phiên bản/màu trong 1 đơn.
 */
const aggregateQuantities = (items = []) => {
  const map = new Map();
  for (const item of items) {
    if (!item || !item.productId) continue;
    const key = item.productId.toString();
    const qty = Number(item.quantity) || 0;
    if (qty <= 0) continue;
    map.set(key, (map.get(key) || 0) + qty);
  }
  return Array.from(map.entries()).map(([productId, quantity]) => ({
    productId,
    quantity,
  }));
};

/**
 * Hoàn trả tồn kho nguyên tử cho danh sách sản phẩm đã gom nhóm.
 */
const restoreStockAtomic = async (items = []) => {
  const grouped = aggregateQuantities(items);
  for (const { productId, quantity } of grouped) {
    await Product.findByIdAndUpdate(productId, {
      $inc: { countInStock: quantity },
    });
  }
};

/**
 * Trừ tồn kho nguyên tử có điều kiện ($gte) và tự động rollback nếu bất kỳ sản phẩm nào không đủ hàng.
 */
const deductStockAtomic = async (items = []) => {
  const grouped = aggregateQuantities(items);
  if (grouped.length === 0) {
    throw Object.assign(new Error("Đơn hàng không có sản phẩm hợp lệ"), {
      statusCode: 400,
    });
  }

  const deducted = [];
  for (const { productId, quantity } of grouped) {
    const updatedProduct = await Product.findOneAndUpdate(
      { _id: productId, countInStock: { $gte: quantity } },
      { $inc: { countInStock: -quantity } },
      { new: true }
    );

    if (!updatedProduct) {
      await restoreStockAtomic(deducted);
      const product = await Product.findById(productId);
      if (!product) {
        throw Object.assign(
          new Error(`Không tìm thấy sản phẩm: ${productId}`),
          { statusCode: 404 }
        );
      }
      throw Object.assign(
        new Error(
          `Sản phẩm "${product.name}" không đủ tồn kho (còn ${product.countInStock})`
        ),
        { statusCode: 400 }
      );
    }

    deducted.push({ productId, quantity });
  }

  return deducted;
};

/**
 * Quét và giải phóng nguyên tử các phiên giữ chỗ đã quá hạn.
 */
const releaseExpiredReservations = async () => {
  const now = new Date();
  const expiredDocs = await Checkout.find({
    stockReserved: true,
    isFinalized: false,
    reserveExpiresAt: { $lte: now },
  }).select("_id");

  let releasedCount = 0;
  for (const doc of expiredDocs) {
    const claimed = await Checkout.findOneAndUpdate(
      {
        _id: doc._id,
        stockReserved: true,
        isFinalized: false,
        reserveExpiresAt: { $lte: now },
      },
      {
        $set: {
          stockReserved: false,
          reserveExpiresAt: null,
        },
      },
      { new: false }
    );

    if (claimed) {
      await restoreStockAtomic(claimed.checkoutItems);
      releasedCount += 1;
    }
  }

  return releasedCount;
};

/**
 * Giữ chỗ tồn kho nguyên tử cho một phiên Checkout thanh toán Online/QR.
 */
const reserveCheckoutStock = async (
  checkoutId,
  userId,
  durationMs = RESERVE_DURATION_MS
) => {
  await releaseExpiredReservations();

  const existing = await Checkout.findById(checkoutId);
  if (!existing) {
    throw Object.assign(new Error("Checkout không tồn tại"), {
      statusCode: 404,
    });
  }
  if (existing.user.toString() !== userId.toString()) {
    throw Object.assign(new Error("Không có quyền thao tác phiên thanh toán này"), {
      statusCode: 403,
    });
  }
  if (existing.isFinalized) {
    throw Object.assign(new Error("Đơn đã thanh toán"), {
      statusCode: 400,
    });
  }

  const now = new Date();
  if (
    existing.stockReserved &&
    existing.reserveExpiresAt &&
    existing.reserveExpiresAt > now
  ) {
    return { checkout: existing, alreadyReserved: true };
  }

  const activeCount = await Checkout.countDocuments({
    user: userId,
    stockReserved: true,
    isFinalized: false,
    _id: { $ne: checkoutId },
  });

  if (activeCount >= MAX_ACTIVE_RESERVATIONS_PER_USER) {
    throw Object.assign(
      new Error(
        "Bạn đang có quá nhiều phiên thanh toán chưa hoàn tất. Vui lòng hoàn tất hoặc đóng phiên cũ trước."
      ),
      { statusCode: 429 }
    );
  }

  const expiresAt = new Date(Date.now() + durationMs);
  const claimed = await Checkout.findOneAndUpdate(
    {
      _id: checkoutId,
      user: userId,
      isFinalized: false,
      stockReserved: false,
    },
    {
      $set: {
        stockReserved: true,
        reserveExpiresAt: expiresAt,
      },
    },
    { new: true }
  );

  if (!claimed) {
    const fresh = await Checkout.findById(checkoutId);
    if (
      fresh &&
      !fresh.isFinalized &&
      fresh.stockReserved &&
      fresh.user.toString() === userId.toString()
    ) {
      return { checkout: fresh, alreadyReserved: true };
    }
    throw Object.assign(
      new Error("Không thể giữ chỗ phiên thanh toán ở trạng thái hiện tại"),
      { statusCode: 400 }
    );
  }

  try {
    await deductStockAtomic(claimed.checkoutItems);
  } catch (err) {
    await Checkout.findByIdAndUpdate(checkoutId, {
      $set: {
        stockReserved: false,
        reserveExpiresAt: null,
      },
    });
    throw err;
  }

  return { checkout: claimed, alreadyReserved: false };
};

/**
 * Nhả giữ chỗ tồn kho chủ động khi khách hủy hoặc đóng modal thanh toán QR.
 */
const releaseCheckoutStock = async (checkoutId, userId) => {
  const released = await Checkout.findOneAndUpdate(
    {
      _id: checkoutId,
      user: userId,
      stockReserved: true,
      isFinalized: false,
    },
    {
      $set: {
        stockReserved: false,
        reserveExpiresAt: null,
      },
    },
    { new: false }
  );

  if (!released) {
    return false;
  }

  await restoreStockAtomic(released.checkoutItems);
  return true;
};

/**
 * Khởi chạy bộ quét định kỳ dọn các phiên giữ chỗ quá hạn.
 */
const startReservationSweeper = (intervalMs = 30000) => {
  const timer = setInterval(() => {
    releaseExpiredReservations().catch((err) => {
      console.error("Lỗi quét phiên giữ chỗ hết hạn:", err.message);
    });
  }, intervalMs);
  if (typeof timer.unref === "function") {
    timer.unref();
  }
  return timer;
};

module.exports = {
  RESERVE_DURATION_MS,
  MAX_ACTIVE_RESERVATIONS_PER_USER,
  aggregateQuantities,
  restoreStockAtomic,
  deductStockAtomic,
  releaseExpiredReservations,
  reserveCheckoutStock,
  releaseCheckoutStock,
  startReservationSweeper,
};
