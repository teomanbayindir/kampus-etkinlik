import { api } from "./client";
import type { CampusEvent, Category, EventPayload } from "../types/campus-event";

// Component'ler Axios'u doğrudan çağırmaz; bu fonksiyonları çağırır. Hepsi yanıtın data kısmını döndürür.

export interface EventQuery {
  search?: string;
  category?: Category | "";
}

// GET /events?search=&category= (süzmeyi backend yapar; boş değerler gönderilmez)
export async function getEvents(query: EventQuery = {}) {
  const params: Record<string, string> = {};
  if (query.search?.trim()) params.search = query.search.trim();
  if (query.category) params.category = query.category;
  const { data } = await api.get<CampusEvent[]>("/events", { params });
  return data;
}

// GET /events/upcoming: bugün ve sonrası, en yakın önce
export async function getUpcomingEvents() {
  const { data } = await api.get<CampusEvent[]>("/events/upcoming");
  return data;
}

// GET /events/:id
export async function getEventById(id: string) {
  const { data } = await api.get<CampusEvent>(`/events/${id}`);
  return data;
}

// POST /events (token interceptor'dan gelir)
export async function createEvent(payload: EventPayload) {
  const { data } = await api.post<CampusEvent>("/events", payload);
  return data;
}

// PATCH /events/:id
export async function updateEvent(id: string, payload: EventPayload) {
  const { data } = await api.patch<CampusEvent>(`/events/${id}`, payload);
  return data;
}

// DELETE /events/:id (204, gövde yok)
export async function deleteEvent(id: string) {
  await api.delete(`/events/${id}`);
}
