import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { CATEGORIES, type EventFormData, type EventFormErrors } from "../../types/campus-event";
import { validateEvent } from "../../utils/validate-event";
import { getErrorMessage } from "../../api/client";

const categories = CATEGORIES;

interface EventFormProps {
  initialData: EventFormData;
  submitText: string;
  onSubmit: (data: EventFormData) => Promise<unknown>;
}

// Form kaydetmeyi bilmez; geçerli veriyi sayfaya verir ve cevabı bekler.
// Hata olursa (400, 401, 403...) mesajı formun üstünde gösterir, yazılanlar silinmez
function EventForm({ initialData, submitText, onSubmit }: EventFormProps) {
  const [data, setData] = useState<EventFormData>(initialData);
  const [errors, setErrors] = useState<EventFormErrors>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  // Çift tıklamada ikinci gönderimi, düğme kilitlenmeden önce bile durdurur
  const gonderiliyor = useRef(false);

  // Tek fonksiyon bütün alanlara yeter: name'e bakar
  function handleChange(e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    setData({ ...data, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (gonderiliyor.current) return;
    const found = validateEvent(data);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    gonderiliyor.current = true;
    setSubmitting(true);
    setServerError("");
    try {
      await onSubmit(data); // başarılıysa sayfa yönetime geçer
    } catch (err) {
      setServerError(getErrorMessage(err));
      gonderiliyor.current = false; // hata olursa düğme yeniden açılır
      setSubmitting(false);
    }
  }

  return (
    <>
    {serverError && <p className="hata-kutusu" role="alert">{serverError}</p>}
    <form className="form" noValidate onSubmit={handleSubmit}>
      <label htmlFor="title">Etkinlik Adı</label>
      <input type="text" id="title" name="title" maxLength={80} placeholder="Örn. Kariyer Günleri 2026"
        value={data.title} onChange={handleChange} aria-invalid={errors.title ? true : undefined} />
      <span className="hata-metni">{errors.title}</span>

      <label htmlFor="category">Kategori</label>
      <select id="category" name="category"
        value={data.category} onChange={handleChange} aria-invalid={errors.category ? true : undefined}>
        <option value="">Seçiniz</option>
        {categories.map((c) => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>
      <span className="hata-metni">{errors.category}</span>

      <label htmlFor="date">Tarih</label>
      <input type="date" id="date" name="date"
        value={data.date} onChange={handleChange} aria-invalid={errors.date ? true : undefined} />
      <span className="hata-metni">{errors.date}</span>

      <label htmlFor="time">Saat</label>
      <input type="time" id="time" name="time"
        value={data.time} onChange={handleChange} aria-invalid={errors.time ? true : undefined} />
      <span className="hata-metni">{errors.time}</span>

      <label htmlFor="location">Yer</label>
      <input type="text" id="location" name="location" placeholder="Örn. A Blok Konferans Salonu"
        value={data.location} onChange={handleChange} aria-invalid={errors.location ? true : undefined} />
      <span className="hata-metni">{errors.location}</span>

      <label htmlFor="capacity">Kontenjan</label>
      <input type="number" id="capacity" name="capacity" min={1} max={1000} step={1}
        value={data.capacity} onChange={handleChange} aria-invalid={errors.capacity ? true : undefined} />
      <span className="hata-metni">{errors.capacity}</span>

      <label htmlFor="description">Açıklama</label>
      <textarea id="description" name="description" rows={5}
        value={data.description} onChange={handleChange} aria-invalid={errors.description ? true : undefined} />
      <span className="hata-metni">{errors.description}</span>

      {/* İstek sürerken kilitli: çift tıklama iki kayıt oluşturmaz */}
      <button type="submit" disabled={submitting}>
        {submitting ? "Gönderiliyor…" : submitText}
      </button>
    </form>
    </>
  );
}

export default EventForm;
