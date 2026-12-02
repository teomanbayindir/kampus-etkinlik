import "dotenv/config";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDatabase } from "./config/database.js";
import { Event } from "./models/event-model.js";
import { User } from "./models/user-model.js";
import { seedEvents } from "./data/seed-events.js";

// Önce sil, sonra ekle: kaç kez çalışırsa çalışsın 1 kullanıcı ve 6 etkinlik kalır.
// Kullanıcılar da silinir; yoksa ikinci çalıştırmada aynı e-posta unique hatası verir.
await connectDatabase();
await Event.deleteMany({});
await User.deleteMany({});

// Örnek etkinliklerin sahibi. Parolası bilinmek zorunda değil: rastgele, ama hash olarak saklanır
const seedUser = await User.create({
  name: "Kampüs Etkinlikleri",
  email: "seed@kampus-etkinlik.local",
  passwordHash: await bcrypt.hash(crypto.randomBytes(24).toString("hex"), 10),
});

const created = await Event.insertMany(
  seedEvents.map((e) => ({ ...e, owner: seedUser._id })),
);
console.log(`1 seed kullanıcısı, ${created.length} etkinlik eklendi`);
await mongoose.disconnect();
