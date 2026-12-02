import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { User } from "../models/user-model.js";

const MIN_PAROLA = 6;
// Kullanıcı yok ve parola yanlış aynı mesajı alır: kimin kayıtlı olduğu sızmasın
const GIRIS_HATASI = "Invalid email or password";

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

// POST /auth/login: doğru parolaya 200 { token, user }, aksi halde 401
export async function login(req, res, next) {
  try {
    const { email, password } = req.body ?? {};
    if (typeof email !== "string" || typeof password !== "string") {
      return hata(res, 401, GIRIS_HATASI);
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) return hata(res, 401, GIRIS_HATASI);

    // Hash'ler salt yüzünden hep farklı: === değil compare
    const dogru = await bcrypt.compare(password, user.passwordHash);
    if (!dogru) return hata(res, 401, GIRIS_HATASI);

    // Payload'a sadece kullanıcının _id'si (sub); parola asla
    const token = jwt.sign(
      { sub: user._id.toString() },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "1h" },
    );

    res.json({ token, user });
  } catch (err) {
    next(err);
  }
}

// GET /auth/me: token sahibini döndürür (auth middleware'inden sonra çalışır)
export async function me(req, res, next) {
  try {
    const user = mongoose.isValidObjectId(req.user.id)
      ? await User.findById(req.user.id) : null;
    // Token geçerli ama kullanıcı silinmiş olabilir
    if (!user) return hata(res, 401, "User no longer exists");
    res.json(user);
  } catch (err) {
    next(err);
  }
}
