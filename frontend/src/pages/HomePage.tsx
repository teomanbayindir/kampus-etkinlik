import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { CampusEvent } from "../types/campus-event";
import { getUpcomingEvents } from "../api/event-service";
import { getErrorMessage } from "../api/client";
import EventList from "../components/events/EventList";
import { ErrorMessage, Loading } from "../components/common/LoadStatus";

function HomePage() {
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Yaklaşanlar /events/upcoming'ten: bugün ve sonrası, en yakın önce
  useEffect(() => {
    getUpcomingEvents()
      .then(setEvents)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="yaklasan">
      <h2 className="bolum-baslik">Yaklaşan Etkinlikler</h2>
      {loading ? <Loading />
        : error ? <ErrorMessage message={error} />
          : <EventList events={events.slice(0, 2)} emptyText="Henüz etkinlik yok." />}
      <Link className="buton" to="/events">Tüm etkinlikleri gör</Link>
    </section>
  );
}

export default HomePage;
