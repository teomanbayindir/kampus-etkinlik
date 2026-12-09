import { useState } from "react";
import { Link } from "react-router-dom";
import { useEvents } from "../context/EventsContext";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../api/client";
import { formatDate } from "../utils/format-date";
import { ErrorMessage, Loading } from "../components/common/LoadStatus";

function AdminPage() {
  const { events, loading, error, deleteEvent } = useEvents();
  const { user } = useAuth();
  const [actionError, setActionError] = useState("");
  const [deletingId, setDeletingId] = useState("");

  // Önce onay, sonra API, başarılıysa state (context listeden çıkarır).
  // Düğme gizli olsa da son sözü backend söyler: 403 → "Bu etkinlik size ait değil."
  async function handleDelete(id: string, title: string) {
    if (!window.confirm(`"${title}" silinsin mi?`)) return;
    setActionError("");
    setDeletingId(id);
    try {
      await deleteEvent(id);
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setDeletingId("");
    }
  }

  return (
    <>
      <h2 className="bolum-baslik">Etkinlik Yönetimi</h2>
      <p><Link className="buton" to="/admin/new">+ Yeni etkinlik</Link></p>

      {actionError && <ErrorMessage message={actionError} />}

      {loading ? <Loading />
        : error ? <ErrorMessage message={error} />
          : events.length === 0 ? (
            <p className="sonuc">Henüz etkinlik yok.</p>
          ) : (
            <table className="tablo">
              <thead>
                <tr>
                  <th>Etkinlik</th>
                  <th>Tarih</th>
                  <th>Kategori</th>
                  <th>İşlemler</th>
                </tr>
              </thead>
              <tbody>
                {events.map((event) => {
                  // Düzenle ve Sil yalnızca etkinliğin sahibine
                  const sahibi = user?._id === event.owner;
                  return (
                    <tr key={event._id}>
                      <td data-baslik="Etkinlik">{event.title}</td>
                      <td data-baslik="Tarih">{formatDate(event.date)}</td>
                      <td data-baslik="Kategori">{event.category}</td>
                      <td className="islemler">
                        {sahibi && (
                          <>
                            <Link className="buton" to={`/admin/${event._id}/edit`}>Düzenle</Link>
                            <button type="button" className="buton buton-sil"
                              disabled={deletingId === event._id}
                              onClick={() => handleDelete(event._id, event.title)}>
                              {deletingId === event._id ? "Siliniyor…" : "Sil"}
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
    </>
  );
}

export default AdminPage;
