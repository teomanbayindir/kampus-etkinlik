// API tarihi GG-AA-YYYY verir ve öyle bekler; input type="date" ise YYYY-AA-GG ister

// API → kutu: "15-10-2026" → "2026-10-15" (düzenleme formunu doldururken)
export function apiDateToInput(date: string) {
  const [gun, ay, yil] = date.split("-");
  return yil && ay && gun ? [yil, ay, gun].join("-") : "";
}

// Kutu → API: "2026-10-15" → "15-10-2026" (API'ye gönderirken)
export function inputDateToApi(date: string) {
  const [yil, ay, gun] = date.split("-");
  return yil && ay && gun ? [gun, ay, yil].join("-") : "";
}

// "15-10-2026" -> "15 Ekim 2026"
export function formatDate(date: string) {
  const iso = apiDateToInput(date);
  if (!iso) return date;
  return new Date(`${iso}T00:00`).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
}
