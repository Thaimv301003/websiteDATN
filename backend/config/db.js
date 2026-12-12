const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const autoSeedIfEmpty = require("./autoSeed");

let mongodInstance = null;
let shutdownHooked = false;

const stopEmbeddedDB = async () => {
  try {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
    if (mongodInstance) {
      await mongodInstance.stop();
      mongodInstance = null;
      console.log("Đã dừng MongoDB nhúng an toàn.");
    }
  } catch (err) {
    console.error("Lỗi khi dừng MongoDB nhúng:", err.message);
  }
};

const registerShutdownHooks = () => {
  if (shutdownHooked) return;
  shutdownHooked = true;

  const handleExit = async (signal) => {
    await stopEmbeddedDB();
    if (signal === "SIGUSR2") {
      process.kill(process.pid, "SIGUSR2");
    } else {
      process.exit(0);
    }
  };

  process.once("SIGINT", () => handleExit("SIGINT"));
  process.once("SIGTERM", () => handleExit("SIGTERM"));
  process.once("SIGUSR2", () => handleExit("SIGUSR2"));
};

const startEmbeddedMongo = async () => {
  const { MongoMemoryServer } = require("mongodb-memory-server");
  const dbPath = path.resolve(__dirname, "..", ".local-db");
  fs.mkdirSync(dbPath, { recursive: true });

  try {
    mongodInstance = await MongoMemoryServer.create({
      instance: {
        dbName: "dien_may_huaquei",
        dbPath,
        storageEngine: "wiredTiger",
      },
    });
    console.log(`Đã khởi chạy MongoDB nhúng (lưu dữ liệu tại ${dbPath})`);
  } catch (persistentErr) {
    console.warn(
      "Không thể khởi chạy MongoDB nhúng lưu đĩa, chuyển sang chế độ RAM tạm:",
      persistentErr.message
    );
    mongodInstance = await MongoMemoryServer.create({
      instance: {
        dbName: "dien_may_huaquei",
      },
    });
    console.log("Đã khởi chạy MongoDB nhúng (chế độ RAM tạm)");
  }

  registerShutdownHooks();
  return mongodInstance.getUri("dien_may_huaquei");
};

const connectDB = async () => {
  const externalUri = process.env.MONGO_URI;
  const forceEmbedded = process.env.USE_EMBEDDED_DB === "true";

  if (externalUri && !forceEmbedded) {
    try {
      await mongoose.connect(externalUri, { serverSelectionTimeoutMS: 3000 });
      console.log("Đã kết nối MongoDB ngoài thành công!");
      await autoSeedIfEmpty();
      return;
    } catch (err) {
      console.warn(
        `Không kết nối được MongoDB ngoài (${err.message}). Đang tự động chuyển sang MongoDB nhúng...`
      );
    }
  } else {
    console.log("Đang khởi chạy MongoDB nhúng mặc định...");
  }

  try {
    const embeddedUri = await startEmbeddedMongo();
    await mongoose.connect(embeddedUri);
    console.log("Đã kết nối MongoDB nhúng thành công!");
    await autoSeedIfEmpty();
  } catch (err) {
    console.error("Không thể kết nối MongoDB:", err);
    process.exit(1);
  }
};

connectDB.stopEmbeddedDB = stopEmbeddedDB;

module.exports = connectDB;
