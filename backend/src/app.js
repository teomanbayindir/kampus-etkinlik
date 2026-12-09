import express from "express";
import cors from "cors";
import eventRoutes from "./routes/event-routes.js";
import authRoutes from "./routes/auth-routes.js";

const app = express();

// Yalnızca kendi frontend adresimize izin ver (CORS_ORIGIN); tanımlı değilse hiçbir siteye izin verme
app.use(cors({ origin: process.env.CORS_ORIGIN || false }));
app.use(express.json()); // body → req.body

// Sunucu ayakta mı?
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    time: new Date().toISOString(),
    student: "2311012047",
  });
});

app.use("/auth", authRoutes);
app.use("/events", eventRoutes);

app.use((req, res) => { // eşleşme yoksa
  res.status(404).json({ error: { message: "Route not found" } });
});

app.use((err, req, res, next) => { // hata yakalayıcı
  console.error(err.message);
  res.status(500).json({ error: { message: "Server error" } });
});

export default app;
