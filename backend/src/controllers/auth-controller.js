import bcrypt from "bcryptjs";
import { User } from "../models/user-model.js";

const MIN_PAROLA = 6;

function hata(res, status, message) {
  return res.status(status).json({ error: { message } });
}

// POST /auth/register: eksik alan 400, kısa parola 400, aynı e-posta 409, başarılı 201
export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body ?? {};

    const metin = (v) => typeof v === "string" && v.trim() !== "";
    if (!metin(name) || !metin(email) || typeof password !== "string" || password === "") {
      return hata(res, 400, "name, email and password are required");
    }
    if (password.length < MIN_PAROLA) {
      return hata(res, 400, `Password must be at least ${MIN_PAROLA} characters`);
    }

    // Şemadaki lowercase + trim ile aynı biçimde ara
    const normalEmail = email.trim().toLowerCase();
    if (await User.findOne({ email: normalEmail })) {
      return hata(res, 409, "Email is already registered");
    }

    // Tek yönlü hash; await unutulursa veritabanına Promise yazılır
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email: normalEmail, passwordHash });

    res.status(201).json(user); // toJSON passwordHash'i siler
  } catch (err) {
    if (err.code === 11000) return hata(res, 409, "Email is already registered");
    if (err.name === "ValidationError") return hata(res, 400, err.message);
    next(err);
  }
}
