import mongoose from "mongoose";

// Düz parola hiç yazılmaz; alanın adı da içinde ne olduğunu söyler: hash
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true,
    lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
}, {
  timestamps: true,
  // JSON'a çevrilirken hash ve __v silinir: register, login, /me hepsinde gizli
  toJSON: {
    transform(doc, ret) {
      delete ret.passwordHash;
      delete ret.__v;
      return ret;
    },
  },
});

export const User = mongoose.model("User", userSchema);
