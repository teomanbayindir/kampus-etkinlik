// Veri gösteren sayfaların ortak iki durumu: yükleniyor ve hata
export function Loading() {
  return <p className="sonuc" aria-live="polite">Yükleniyor…</p>;
}

export function ErrorMessage({ message }: { message: string }) {
  return <p className="hata-kutusu" role="alert">{message}</p>;
}
