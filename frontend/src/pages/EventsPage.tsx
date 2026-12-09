import { useEffect, useState } from "react";
import { CATEGORIES, type CampusEvent, type Category } from "../types/campus-event";
import { getEvents } from "../api/event-service";
import { getErrorMessage } from "../api/client";
import EventFilter from "../components/events/EventFilter";
import EventList from "../components/events/EventList";
import { ErrorMessage, Loading } from "../components/common/LoadStatus";

// Arama ve kategori API'ye parametre olarak gider: /events?search=atölye&category=Seminer
// Süzmeyi backend yapar; liste tarayıcıda filter ile süzülmez
function EventsPage() {
  const [searchText, setSearchText] = useState("");
  const [category, setCategory] = useState<Category | "">("");
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let iptal = false; // eski isteğin yanıtı yenisinin üstüne yazmasın
    // Her harfte değil, yazmaya ara verince istek at
    const zamanlayici = setTimeout(() => {
      setLoading(true);
      setError("");
      getEvents({ search: searchText, category })
        .then((list) => { if (!iptal) setEvents(list); })
        .catch((err) => { if (!iptal) setError(getErrorMessage(err)); })
        .finally(() => { if (!iptal) setLoading(false); });
    }, 250);
    return () => { iptal = true; clearTimeout(zamanlayici); };
  }, [searchText, category]);

  const aramaVar = searchText.trim() !== "" || category !== "";

  return (
    <>
      <h2 className="bolum-baslik">Etkinlikler</h2>
      <EventFilter searchText={searchText} category={category} categories={CATEGORIES}
        onSearchChange={setSearchText} onCategoryChange={setCategory} />
      {loading ? <Loading />
        : error ? <ErrorMessage message={error} />
          : (
            <>
              {events.length > 0 && <p className="sonuc" aria-live="polite">{events.length} etkinlik listeleniyor.</p>}
              <EventList events={events}
                emptyText={aramaVar ? "Aramanıza uygun etkinlik bulunamadı." : "Henüz etkinlik yok."} />
            </>
          )}
    </>
  );
}

export default EventsPage;
