// Bir etkinlik neye benzer: API'nin döndürdüğü nesneyle aynı
export type Category = "Seminer" | "Atölye" | "Söyleşi" | "Yarışma";

// Kategori seçenekleri: filtre ve form aynı listeyi kullanır
export const CATEGORIES: Category[] = ["Seminer", "Atölye", "Söyleşi", "Yarışma"];

export interface CampusEvent {
  _id: string; // MongoDB kimliği (id değil _id)
  title: string;
  category: Category;
  capacity: number;
  date: string; // GG-AA-YYYY ("15-10-2026")
  time: string; // SS:DD
  location: string;
  description: string;
  owner: string; // etkinliği oluşturan kullanıcının _id'si
  image?: string;
  createdAt?: string;
  updatedAt?: string;
}

// Formdaki değerler: input hep metin verir; tarih kutusu YYYY-AA-GG ister
export interface EventFormData {
  title: string;
  category: Category | "";
  capacity: string;
  date: string; // YYYY-AA-GG (input type="date")
  time: string;
  location: string;
  description: string;
}

// API'ye giden gövde: kontenjan sayı, tarih GG-AA-YYYY; owner yok (backend token'dan koyar)
export interface EventPayload {
  title: string;
  category: Category;
  capacity: number;
  date: string;
  time: string;
  location: string;
  description: string;
}

// Her alana en fazla bir hata mesajı
export type EventFormErrors = Partial<Record<keyof EventFormData, string>>;
