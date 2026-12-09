import { useNavigate, useParams } from "react-router-dom";
import { useEvents } from "../context/EventsContext";
import { apiDateToInput } from "../utils/format-date";
import EventForm from "../components/forms/EventForm";
import NotFoundPage from "./NotFoundPage";

function EditEventPage() {
  const { id } = useParams();
  const { events, updateEvent } = useEvents();
  const navigate = useNavigate();
  const event = events.find((e) => e._id === id);

  if (!event) return <NotFoundPage />;

  return (
    <>
      <h2 className="bolum-baslik">Etkinlik Güncelle</h2>
      {/* Etkinlikte kontenjan sayı, formda metin; tarih kutusu YYYY-AA-GG ister */}
      <EventForm
        key={event._id}
        initialData={{ ...event, capacity: String(event.capacity), date: apiDateToInput(event.date) }}
        submitText="Güncelle"
        onSubmit={async (data) => {
          await updateEvent(event._id, data);
          navigate("/admin");
        }}
      />
    </>
  );
}

export default EditEventPage;
