import jwt from "jsonwebtoken";

function yetkisiz(res, message) {
  return res.status(401).json({ error: { message } });
}

// Korumalı rotalardan önce çalışır: "Bu isteği gönderen kim?"
// Authorization: Bearer <token> yoksa, token bozuksa, başka secret'la imzalanmışsa
// ya da süresi dolmuşsa 401; geçerliyse req.user = { id } ve next()
export function auth(req, res, next) {
  const header = req.headers.authorization;
  if (typeof header !== "string" || !header.startsWith("Bearer ")) {
    return yetkisiz(res, "Authorization token is missing");
  }

  const token = header.slice("Bearer ".length).trim();
  try {
    // decode değil verify: imzayı ve süreyi kontrol eder
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (!payload.sub) return yetkisiz(res, "Invalid or expired token");
    req.user = { id: payload.sub };
    next();
  } catch {
    return yetkisiz(res, "Invalid or expired token");
  }
}
