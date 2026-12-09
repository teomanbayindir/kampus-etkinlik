import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import type { CampusEvent } from "../types/campus-event";
import { useEvents } from "../context/EventsContext";
import { useAuth } from "../context/AuthContext";
import { getEventById } from "../api/event-service";
import { getErrorMessage } from "../api/client";
import { apiDateToInput } from "../utils/format-date";
import EventForm from "../components/forms/EventForm";
import { ErrorMessage, Loading } from "../components/common/LoadStatus";

// Adres elle yazılarak da açılabilir: etkinliği id ile API'den ister, sahibine bakar
function EditEventPage() {
  const { id } = useParams();
  const { updateEvent } = useEvents();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [event, setEvent] = useState<CampusEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let iptal = false;
    getEventById(id ?? "")
      .then((e) => { if (!iptal) { setEvent(e); setError(""); } })
      .catch((err) => { if (!iptal) { setEvent(null); setError(getErrorMessage(err)); } })
      .finally(() => { if (!iptal) setLoading(false); });
    return () => { iptal = true; };
  }, [id]);

  if (loading) return <Loading />;

  const geriDon = <Link className="buton" to="/admin">← Yönetime dön</Link>;
  if (error || !event) return <><ErrorMessage message={error || "Kayıt bulunamadı."} />{geriDon}</>;

  // Sahibi değilse form yerine mesaj
  if (user?._id !== event.owner) {
    return <><ErrorMessage message="Bu etkinlik size ait değil." />{geriDon}</>;
  }

  return (
    <>
      <h2 className="bolum-baslik">Etkinlik Güncelle</h2>
      {/* Etkinlikte kontenjan sayı, formda metin; tarih kutusu YYYY-AA-GG ister */}
      <EventForm
        key={event._id}
        initialData={{
          title: event.title,
          category: event.category,
          capacity: String(event.capacity),
          date: apiDateToInput(event.date),
          time: event.time,
          location: event.location,
          description: event.description,
        }}
        submitText="Güncelle"
        onSubmit={async (data) => {
          // Önce API, sonra state: listede eski etkinlik backend'in yanıtıyla değişir
          await updateEvent(event._id, data);
          navigate("/admin");
        }}
      />
    </>
  );
}

export default EditEventPage;
