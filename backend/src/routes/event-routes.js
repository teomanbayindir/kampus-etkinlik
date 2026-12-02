import { Router } from "express";
import { createEvent, deleteEvent, getEventById, getEvents,
  getUpcomingEvents, updateEvent,
} from "../controllers/event-controller.js";
import { auth } from "../middleware/auth.js";

const router = Router();

// app.js'te "/events" öneki verildi; buradaki yollar onun devamı.
// Sabit adres (/upcoming) /:id'den önce: yoksa "upcoming" bir id sanılır → 404
// Okuma herkese açık; yazma (POST, PATCH, DELETE) token ister
router.get("/", getEvents);
router.get("/upcoming", getUpcomingEvents); // önce
router.get("/:id", getEventById);
router.post("/", auth, createEvent);
router.patch("/:id", auth, updateEvent);
router.delete("/:id", auth, deleteEvent);

export default router;
