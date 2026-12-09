# Kampüs Etkinlikleri

**Canlı adres:** https://ahmetteomanbayindir-frontend.vercel.app

Sprint 4'te site `frontend/` klasöründe Vite + React + TypeScript ile yeniden yazıldı. `sprint1/`, `sprint2/` ve `sprint3/` klasörleri olduğu gibi duruyor.

Sprint 5'te tek büyük `App.tsx` bileşenlere bölündü: her parça kendi dosyasında, verisini props ile alıyor.

Sprint 6 (vize) ile uygulama gerçek adreslere kavuştu: React Router ile 10 sayfa, `EventsContext` ile ortak etkinlik listesi, controlled form ve doğrulama, yönetim panelinde ekle / güncelle / sil (silmeden önce onay), giriş, kayıt ve şifremi unuttum sayfaları.

Sprint 7'de repoya ikinci bir uygulama eklendi: `backend/` klasöründe Node + Express ile yazılmış, etkinlikleri JSON olarak veren REST API. API'nin komutları ve REST sözleşmesi [backend/README.md](backend/README.md) dosyasında.

Sprint 8'de API'nin verisi bellekteki diziden MongoDB'ye (Atlas) taşındı: Mongoose şeması ve modeli, `npm run seed` ile örnek veri, sunucu yeniden başlayınca da duran kayıtlar.

Sprint 9'da API tam CRUD oldu: `PATCH /events/:id` (sadece gönderilen alanlar), `DELETE /events/:id` (204), `?search=` ve `?category=` ile arama ve filtre, `GET /events/upcoming` ile yaklaşan etkinlikler. Tarihler API'de `GG-AA-YYYY` biçiminde, veritabanında gerçek `Date`.

Sprint 10'da kimlik ve yetki eklendi: `POST /auth/register` (parola bcrypt hash olarak saklanır), `POST /auth/login` (JWT token), `GET /auth/me`. Etkinlik oluşturma, güncelleme ve silme `Authorization: Bearer <token>` istiyor; her etkinliğin bir sahibi (`owner`) var ve onu yalnızca sahibi değiştirebilir (başkası 403 alır).

Sprint 11'de frontend backend'e bağlandı: sahte veri (`src/data`) silindi, arayüz bütün istekleri **Axios** ile tek ortak istemciden (`src/api/client.ts`) kendi API'sine atıyor.

- **Etkinlikler API'den:** liste, detay ve ana sayfadaki yaklaşanlar (`/events/upcoming`) backend'den gelir. Arama ve kategori API'ye parametre olarak gider (`/events?search=atölye&category=Atölye`); süzmeyi backend yapar.
- **Üç durum:** veri beklenirken "Yükleniyor…", liste boşsa "Henüz etkinlik yok.", API'ye ulaşılamazsa `role="alert"` taşıyan bir hata mesajı; olmayan etkinlikte "Kayıt bulunamadı.".
- **Kayıt ve giriş:** formlar gerçekten kullanıcı oluşturur ve giriş yapar. Aynı e-postada "Bu e-posta zaten kayıtlı.", yanlış şifrede "E-posta ya da şifre hatalı." çıkar. İstek sürerken düğme kilitlenir.
- **Oturum:** token `localStorage`'da durur; istek interceptor'ı her isteğe `Authorization: Bearer` ekler. Sayfa yenilenince `GET /auth/me` ile kullanıcı geri yüklenir. Menüde kullanıcının adı ve **Çıkış** düğmesi görünür; çıkış token'ı siler.
- **Yetki:** yönetim, ekleme ve düzenleme sayfaları giriş ister; giriş yapmayan giriş sayfasına gider. Düzenle ve Sil düğmeleri yalnızca etkinliğin sahibine görünür (asıl kontrol backend'de: 401, 403).
- **Ekleme, düzenleme, silme:** önce API, sonra state; backend'in yanıtı listeye yazılır, sayfa yenilemeden güncellenir. Kaydet'e iki kez basmak tek etkinlik oluşturur.
- **CORS:** backend yalnızca `CORS_ORIGIN` adresine (frontend) izin verir.

| Klasör | Uygulama | Adres |
| --- | --- | --- |
| `frontend/` | React + Vite + Axios | http://localhost:5173 |
| `backend/` | Node + Express + MongoDB (Mongoose) | http://localhost:3000 |

## Kurulum

İki ayrı sunucu var; ikisi de açık olmalı (iki terminal).

**Backend** (önce `.env.example`'ı `.env` olarak kopyalayıp `MONGODB_URI`, `JWT_SECRET` ve `CORS_ORIGIN`'i doldur):

```bash
cd backend
npm install
npm run seed     # 1 seed kullanıcısı + 6 örnek etkinlik
npm run dev      # http://localhost:3000
```

**Frontend** (önce `.env.example`'ı `.env` olarak kopyala):

```bash
cd frontend
npm install
npm run dev      # http://localhost:5173
```

Yayın için:

```bash
npm run build
npm run preview
```

### Ortam değişkenleri

| Dosya | Değişken | Örnek | Açıklama |
| --- | --- | --- | --- |
| `frontend/.env` | `VITE_API_BASE_URL` | `http://localhost:3000` | API adresi. Kodda sabit adres ve yedek değer yok; yalnızca buradan okunur. `.env` değişince Vite yeniden başlatılmalı. |
| `backend/.env` | `CORS_ORIGIN` | `http://localhost:5173` | İzin verilen tek frontend adresi (sonunda `/` yok, port doğru). |
| `backend/.env` | `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `PORT` | | Bkz. [backend/README.md](backend/README.md) |

`.env` dosyaları repoya girmez (`.gitignore`); `.env.example` dosyaları girer.

## Route listesi

| Adres | Sayfa | İçerik | Giriş |
| --- | --- | --- | --- |
| `/` | `HomePage` | Yaklaşan etkinlikler (`/events/upcoming`) | — |
| `/events` | `EventsPage` | Tüm etkinlikler; arama ve kategori API'ye parametre olarak gider | — |
| `/events/:id` | `EventDetailPage` | Etkinlik detayı (id ile API'den); "Bu etkinliği güncelle" yalnızca sahibine | — |
| `/login` | `LoginPage` | Giriş formu (e-posta, şifre) | — |
| `/register` | `RegisterPage` | Kayıt formu (ad soyad, e-posta, şifre, şifre tekrar) | — |
| `/forgot-password` | `ForgotPasswordPage` | Şifre yenileme bağlantısı formu (demo) | — |
| `/admin` | `AdminPage` | Etkinlik tablosu; Düzenle ve Sil yalnızca sahibine | gerekli |
| `/admin/new` | `AddEventPage` | Yeni etkinlik formu | gerekli |
| `/admin/:id/edit` | `EditEventPage` | Etkinlik güncelleme formu; sahibi değilse mesaj | gerekli |
| `*` | `NotFoundPage` | Sayfa bulunamadı | — |

## Klasör yapısı

```
frontend/
  .env.example      VITE_API_BASE_URL
  src/
    api/            client.ts event-service.ts auth-service.ts
    components/
      auth/         ProtectedRoute
      common/       LoadStatus (Yükleniyor, hata)
      layout/       Header Navigation Footer
      events/       EventCard EventList EventFilter EventDetail
      forms/        EventForm
    context/        AuthContext.tsx EventsContext.tsx
    pages/
      HomePage EventsPage EventDetailPage
      AdminPage AddEventPage EditEventPage
      LoginPage RegisterPage ForgotPasswordPage
      NotFoundPage
    types/          campus-event.ts user.ts
    utils/          format-date validate-event
    App.tsx App.css index.css main.tsx
```

## frontend dosyaları

| Dosya | Görevi |
| --- | --- |
| `package.json` | Proje adını, `dev` / `build` / `preview` komutlarını ve paket listesini tutar (`react-router-dom`, `axios` dahil). |
| `package-lock.json` | Yüklenen paketlerin tam sürümlerini kaydeder, herkes aynı sürümü kurar. |
| `node_modules/` | `npm install` ile indirilen paketlerdir; GitHub'a gönderilmez. |
| `.env.example` | Gerekli ortam değişkeni: `VITE_API_BASE_URL`. Kopyalanıp `.env` yapılır; `.env` repoya girmez. |
| `tsconfig*.json` | TypeScript'in kodu nasıl denetleyeceğini belirleyen ayarlardır. |
| `vite.config.ts` | Vite ayarlarıdır; React eklentisini burada açar. |
| `vercel.json` | Vercel'de her adresi `index.html`'e yönlendirir; `/events` gibi adresler yenilenince de açılır. |
| `index.html` | Uygulamanın tek HTML dosyasıdır; içinde React'in çizeceği boş `div#root` vardır. |
| `src/main.tsx` | React'i başlatır; `App`'i `BrowserRouter`, `AuthProvider` ve `EventsProvider` ile sarar. |
| `src/App.tsx` | Header, Navigation, Routes ve Footer. Yönetim, ekleme ve düzenleme rotaları `ProtectedRoute` ile sarılı. |
| `src/App.css` | Sprint 3'teki CSS'tir; renk ve font öğrenci numarasından gelir. Tablo, mesaj, hata ve menü (ad, Çıkış) stilleri eklendi. |
| `src/index.css` | Tüm sayfaya genel stil dosyasıdır; boştur. |
| `src/api/client.ts` | Tek ortak Axios istemcisi (`baseURL` = `VITE_API_BASE_URL`), token ekleyen istek interceptor'ı, `getErrorMessage` ve `getErrorStatus`. |
| `src/api/event-service.ts` | `getEvents`, `getUpcomingEvents`, `getEventById`, `createEvent`, `updateEvent`, `deleteEvent`. |
| `src/api/auth-service.ts` | `register`, `login`, `getCurrentUser` (`GET /auth/me`). |
| `src/context/AuthContext.tsx` | Giriş yapan kullanıcı, `loading`, `login`, `logout`; açılışta token varsa `/auth/me` ile oturumu geri yükler. `useAuth()` hook'u. |
| `src/context/EventsContext.tsx` | API'den gelen etkinlik listesi, `loading`, `error`; `addEvent`, `updateEvent`, `deleteEvent` önce API'ye gider, sonra state'i günceller. `useEvents()` hook'u. |
| `src/pages/*.tsx` | Adrese bağlı 10 sayfa; yükleniyor, hata ve boş durumlarını gösterir. |
| `src/components/auth/ProtectedRoute.tsx` | Giriş isteyen sayfaları sarar: token kontrolü sürüyorsa "Yükleniyor…", kullanıcı yoksa giriş sayfasına yönlendirir. |
| `src/components/common/LoadStatus.tsx` | Ortak "Yükleniyor…" ve `role="alert"` hata mesajı. |
| `src/components/layout/Header.tsx` | Site başlığı; props almaz. |
| `src/components/layout/Navigation.tsx` | `NavLink` ile menü; oturuma göre Giriş/Kayıt ya da Yönetim, kullanıcının adı ve Çıkış. |
| `src/components/layout/Footer.tsx` | Alt bilgi; props almaz. |
| `src/components/events/EventCard.tsx` | Tek etkinlik kartı; props: `event`. |
| `src/components/events/EventList.tsx` | Her etkinlik için bir `EventCard` çizer; props: `events`, `emptyText`. |
| `src/components/events/EventFilter.tsx` | Arama kutusu ve kategori seçimi; props: `searchText`, `category`, `categories`, `onSearchChange`, `onCategoryChange`. |
| `src/components/events/EventDetail.tsx` | Etkinlik detayı ve künyesi; props: `event`, `canEdit`. |
| `src/components/forms/EventForm.tsx` | Controlled form; props: `initialData`, `submitText`, `onSubmit(data)` (Promise). İstek sürerken düğme kilitli ("Gönderiliyor…"), hata formun üstünde. |
| `src/types/campus-event.ts` | `CampusEvent` (`_id`, `owner`), `Category`, `CATEGORIES`, `EventFormData`, `EventPayload`, `EventFormErrors`. |
| `src/types/user.ts` | `User` tipi: `_id`, `name`, `email`. |
| `src/utils/format-date.ts` | `apiDateToInput` (`"15-10-2026"` → `"2026-10-15"`), `inputDateToApi` (tersi), `formatDate` (`"15 Ekim 2026"`). |
| `src/utils/validate-event.ts` | Etkinlik formunu doğrular, hata nesnesi döndürür. |
| `public/` | Olduğu gibi kopyalanan dosyalardır (`afis.svg`, `favicon.svg`). |
