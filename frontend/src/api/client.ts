import axios from "axios";

// Token localStorage'da bu anahtarla durur: sayfa yenilenince state sıfırlanır ama bu kalır
export const TOKEN_KEY = "token";

// Bütün istekler bu tek istemciden geçer. Adres yalnızca .env'den gelir (yedek adres yok)
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
});

// Her istekten hemen önce çalışır: token varsa Authorization başlığına ekler
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// API yerine bir HTML sayfası dönerse (adres yanlış ya da API yok) bunu "ulaşılamadı" say:
// liste yerine sayfa metni gelip ekran bembeyaz kalmasın
api.interceptors.response.use((response) => {
  if (typeof response.data === "string" && response.data.trimStart().startsWith("<")) {
    return Promise.reject(new axios.AxiosError("API yanıtı alınamadı", "ERR_BAD_RESPONSE", response.config, response.request));
  }
  return response;
});

// Hatanın HTTP durum kodu (yanıt yoksa undefined): sayfalar Axios'u bilmeden kullanır
export function getErrorStatus(err: unknown): number | undefined {
  return axios.isAxiosError(err) ? err.response?.status : undefined;
}

// Yakalanan hatayı kullanıcıya gösterilecek tek cümleye çevirir
export function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    // response yoksa sunucuya hiç ulaşılamamıştır
    if (!err.response) return "Sunucuya ulaşılamadı.";
    const { status, data } = err.response;
    if (status === 401) return "Giriş yapmalısınız.";
    if (status === 403) return "Bu etkinlik size ait değil.";
    if (status === 404) return "Kayıt bulunamadı.";
    const message = (data as { error?: { message?: string } } | undefined)?.error?.message;
    if (message) return message;
  }
  return "Beklenmeyen bir hata oluştu.";
}
