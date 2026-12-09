import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import type { CampusEvent } from "../types/campus-event";
import { getEventById } from "../api/event-service";
import { getErrorMessage } from "../api/client";
import EventDetail from "../components/events/EventDetail";
import { ErrorMessage, Loading } from "../components/common/LoadStatus";

// Detay listeden bulunmaz: sayfa kendi verisini id ile API'den ister
// (adres doğrudan açılsa ya da sayfa yenilense de çalışır)
function EventDetailPage() {
  const { id } = useParams();
  const [event, setEvent] = useState<CampusEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let iptal = false;
    getEventById(id ?? "")
      .then((e) => { if (!iptal) { setEvent(e); setError(""); } })
      .catch((err) => { if (!iptal) { setEvent(null); setError(getErrorMessage(err)); } }) // 404 → "Kayıt bulunamadı."
      .finally(() => { if (!iptal) setLoading(false); });
    return () => { iptal = true; };
  }, [id]);

  if (loading) return <Loading />;

  if (error || !event) {
    return (
      <>
        <ErrorMessage message={error || "Kayıt bulunamadı."} />
        <Link className="buton" to="/events">← Listeye dön</Link>
      </>
    );
  }

  return (
    <>
      <h2 className="bolum-baslik">{event.title}</h2>
      <EventDetail event={event} />
    </>
  );
}

export default EventDetailPage;
