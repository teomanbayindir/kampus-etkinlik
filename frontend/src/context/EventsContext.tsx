import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { CampusEvent, Category, EventFormData, EventPayload } from "../types/campus-event";
import * as eventService from "../api/event-service";
import { getErrorMessage } from "../api/client";
import { inputDateToApi } from "../utils/format-date";

interface EventsContextValue {
  events: CampusEvent[];
  loading: boolean;
  error: string;
  addEvent: (data: EventFormData) => Promise<CampusEvent>;
  updateEvent: (id: string, data: EventFormData) => Promise<CampusEvent>;
  deleteEvent: (id: string) => Promise<void>;
}

const EventsContext = createContext<EventsContextValue | null>(null);

// Form verisini API'nin beklediği gövdeye çevirir: kontenjan sayı, tarih GG-AA-YYYY, owner yok
function toPayload(data: EventFormData): EventPayload {
  return {
    title: data.title.trim(),
    category: data.category as Category,
    capacity: Number(data.capacity),
    date: inputDateToApi(data.date),
    time: data.time,
    location: data.location.trim(),
    description: data.description.trim(),
  };
}

export function EventsProvider({ children }: { children: ReactNode }) {
  // Başlangıç sahte liste değil, boş dizi; veri API'den gelir
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Bileşen ilk açıldığında bir kez (bağımlılık dizisi boş)
  useEffect(() => {
    eventService.getEvents()
      .then((list) => setEvents(list))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  // Önce API, sonra state; listeye form verisini değil backend'in yanıtını (_id, owner) koy
  async function addEvent(data: EventFormData) {
    const created = await eventService.createEvent(toPayload(data));
    setEvents((prev) => [...prev, created]);
    return created;
  }

  async function updateEvent(id: string, data: EventFormData) {
    const updated = await eventService.updateEvent(id, toPayload(data));
    setEvents((prev) => prev.map((e) => (e._id === id ? updated : e)));
    return updated;
  }

  async function deleteEvent(id: string) {
    await eventService.deleteEvent(id);
    setEvents((prev) => prev.filter((e) => e._id !== id));
  }

  return (
    <EventsContext.Provider value={{ events, loading, error, addEvent, updateEvent, deleteEvent }}>
      {children}
    </EventsContext.Provider>
  );
}

// eslint-disable-next-line react/only-export-components
export function useEvents() {
  const value = useContext(EventsContext);
  if (value === null) throw new Error("Provider yok");
  return value;
}
