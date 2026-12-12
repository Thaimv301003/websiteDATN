const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      match: [/.+\@.+\..+/, "Vui lòng nhập địa chỉ email hợp lệ"],
    },
    password: {
      type: String,
      required: true,
      minlength: [6, "Mật khẩu phải có ít nhất 6 ký tự!"],
      validate: {
        validator: function (value) {
          return this.isModified("password") ? /^\S{6,}$/.test(value) : true;
        },
        message: "Mật khẩu phải có ít nhất 6 ký tự và không chứa khoảng trắng!",
      },
    },
    role: {
      type: String,
      enum: ["customer", "admin"],
      default: "customer",
    },
  },
  { timestamps: true }
);

// Password hash middleware
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Match user entered password to hashed password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
