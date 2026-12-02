import mongoose from "mongoose";
import { Event } from "../models/event-model.js";
import { todayStart } from "../utils/date.js";

// Değiştirilemeyen alanlar: MongoDB, timestamps ve sahiplik (owner) yönetir
const KORUNAN_ALANLAR = ["_id", "createdAt", "updatedAt", "__v", "owner"];

// Aynı 404 tek yerde
function notFound(res) {
  return res.status(404)
    .json({ error: { message: "Event not found" } });
}

// Token geçerli ama etkinlik başkasının: "Seni tanıyorum ama bu senin değil"
function forbidden(res) {
  return res.status(403)
    .json({ error: { message: "You can only change your own events" } });
}

// owner bir ObjectId, req.user.id bir metin: === öncesi ikisi de metne çevrilir
function sahibiMi(event, userId) {
  return event.owner.toString() === String(userId);
}

// GET /events (?search=atölye & ?category=Atölye isteğe bağlı), tarihe göre sıralı
export async function getEvents(req, res, next) {
  try {
    const { category, search } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (search) {
      // ( * ? gibi işaretler aramayı bozmasın
      const guvenli = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.title = { $regex: guvenli, $options: "i" };
    }
    const events = await Event.find(filter).sort({ date: 1 });
    res.json(events);
  } catch (err) {
    next(err);
  }
}

// GET /events/upcoming: bugün ve sonrası, en yakın önce
export async function getUpcomingEvents(req, res, next) {
  try {
    const events = await Event
      .find({ date: { $gte: todayStart() } })
      .sort({ date: 1, time: 1 });
    res.json(events);
  } catch (err) {
    next(err);
  }
}

// GET /events/:id: geçersiz biçimli id de 404 (500 değil)
export async function getEventById(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
    const event = await Event.findById(req.params.id);
    if (!event) return notFound(res);
    res.json(event);
  } catch (err) {
    next(err);
  }
}

// POST /events: doğrulamayı schema yapar, hatası 400'e çevrilir
// owner body'den değil token'dan gelir; önce body sonra owner: body'deki sahte owner ezilir
export async function createEvent(req, res, next) {
  try {
    const event = await Event.create({ ...req.body, owner: req.user.id });
    res.status(201).json(event);
  } catch (err) {
    if (err.name === "ValidationError" || err.name === "CastError") {
      return res.status(400)
        .json({ error: { message: err.message } });
    }
    next(err);
  }
}

// PATCH /events/:id: sadece gönderilen alanlar değişir, sadece sahibi değiştirebilir.
// Sıra: önce bul (yoksa 404), sonra sahibine bak (değilse 403), sonra güncelle
export async function updateEvent(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);

    const mevcut = await Event.findById(req.params.id);
    if (!mevcut) return notFound(res);
    if (!sahibiMi(mevcut, req.user.id)) return forbidden(res);

    const body = req.body ?? {};
    if (Object.keys(body).length === 0) {
      return res.status(400).json({ error: { message: "Body is empty" } });
    }

    const korunan = Object.keys(body).filter((k) => KORUNAN_ALANLAR.includes(k));
    if (korunan.length > 0) {
      return res.status(400)
        .json({ error: { message: `${korunan.join(", ")} cannot be changed` } });
    }

    const event = await Event.findByIdAndUpdate(req.params.id, body, {
      returnDocument: "after", // güncellenmiş kaydı döndür
      runValidators: true, // schema kuralları burada da çalışsın
    });
    if (!event) return notFound(res);
    res.json(event);
  } catch (err) {
    // Kural ihlali (enum, minlength...) ya da yanlış tip/tarih → 400
    if (err.name === "ValidationError" || err.name === "CastError") {
      return res.status(400)
        .json({ error: { message: err.message } });
    }
    next(err);
  }
}

// DELETE /events/:id: silindiyse 204, gövde yok; sadece sahibi silebilir
export async function deleteEvent(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
    const event = await Event.findById(req.params.id);
    if (!event) return notFound(res); // ikinci silme de buraya
    if (!sahibiMi(event, req.user.id)) return forbidden(res);
    await event.deleteOne();
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}
