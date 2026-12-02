import mongoose from "mongoose";
import { formatDate, parseDate } from "../utils/date.js";

// Kurallar schema'da: zorunlu alanlar, boşluk silme, uzunluk ve değer sınırları
const eventSchema = new mongoose.Schema({
  title: { type: String, required: true,
    trim: true, minlength: 3, maxlength: 100 },
  category: { type: String, required: true,
    enum: ["Seminer", "Atölye", "Söyleşi", "Yarışma"] },
  capacity: { type: Number, min: 0, default: 0 },
  // API'de "GG-AA-YYYY", veritabanında Date: sıralama ve $gte tarihe göre çalışır
  date: { type: Date, required: true,
    set: parseDate, get: formatDate },
  time: { type: String, default: "" },
  location: { type: String, trim: true, default: "" },
  description: { type: String, trim: true,
    maxlength: 500, default: "" },
  // Etkinliği oluşturan kullanıcı; değeri her zaman token'dan gelir
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User",
    required: true },
}, { timestamps: true,
  toJSON: { getters: true }, id: false });

// Model adı "Event" → collection adı "events"
export const Event = mongoose.model("Event", eventSchema);
