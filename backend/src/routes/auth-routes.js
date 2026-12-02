import { Router } from "express";
import { login, me, register } from "../controllers/auth-controller.js";
import { auth } from "../middleware/auth.js";

const router = Router();

// app.js'te "/auth" öneki verildi: /register aslında /auth/register
router.post("/register", register);
router.post("/login", login);
router.get("/me", auth, me); // önce middleware, sonra me

export default router;
