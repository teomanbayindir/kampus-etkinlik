import { startTransition } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

// NavLink açık sayfaya kendisi aria-current="page" ekler.
// Menü oturuma göre değişir: girişsiz → Giriş, Kayıt; girişli → Yönetim, ad, Çıkış
function Navigation() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    // Çıkış ve ana sayfaya geçiş aynı anda çizilsin: yoksa korumalı sayfa (Yönetim)
    // kullanıcının gittiğini önce görür ve giriş sayfasına atar
    startTransition(() => {
      logout(); // token silinir, ad kaybolur
      navigate("/");
    });
  }

  return (
    <nav className="menu">
      <NavLink to="/" end>Ana Sayfa</NavLink>
      <NavLink to="/events">Etkinlikler</NavLink>
      {/* Token kontrolü bitmeden giriş bağlantılarını gösterme (yenilemede yanıp sönmesin) */}
      {!loading && (user ? (
        <>
          <NavLink to="/admin">Yönetim</NavLink>
          <span className="menu-kullanici">{user.name}</span>
          <button type="button" className="menu-cikis" onClick={handleLogout}>Çıkış</button>
        </>
      ) : (
        <>
          <NavLink to="/login">Giriş</NavLink>
          <NavLink to="/register">Kayıt</NavLink>
        </>
      ))}
    </nav>
  );
}

export default Navigation;
