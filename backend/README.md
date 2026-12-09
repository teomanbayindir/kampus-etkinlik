# Kampüs Etkinlikleri API

Node + Express + MongoDB (Mongoose) ile yazılmış REST API. Etkinlikleri JSON olarak verir.

- **Sprint 7:** Express, `/health`, GET ve POST (veri bellekte).
- **Sprint 8:** Veri MongoDB'de (Atlas); sunucu kapanıp açılınca da kayıtlar yerinde.
- **Sprint 9:** Tam CRUD: PATCH, DELETE, arama, kategori filtresi, yaklaşan etkinlikler. Tarihler API'de `GG-AA-YYYY`.
- **Sprint 10:** Kayıt, giriş ve JWT. Parolalar bcrypt hash olarak saklanır; etkinlik yazma işlemleri token ister ve etkinliği yalnızca sahibi (`owner`) değiştirebilir. Okuma (GET) herkese açık.
- **Sprint 11:** Frontend bu API'ye bağlandı (Axios). Tek backend değişikliği: CORS artık yalnızca `CORS_ORIGIN` adresine izin veriyor.

## Çalıştırma

```bash
cd backend
npm install
cp .env.example .env   # Windows: copy .env.example .env
# .env içindeki MONGODB_URI ve JWT_SECRET satırlarını doldur
npm run seed           # 1 seed kullanıcısı + 6 örnek etkinlik
npm run dev            # http://localhost:3000
```

| Komut | Ne yapar |
| --- | --- |
| `npm run dev` | `node --watch src/server.js`: önce MongoDB'ye bağlanır, sonra sunucuyu başlatır; dosya değişince yeniden başlatır |
| `npm start` | `node src/server.js`: sunucuyu bir kez başlatır |
| `npm run seed` | `node src/seed.js`: etkinlikleri ve kullanıcıları siler, bir seed kullanıcısı ve onun sahibi olduğu 6 örnek etkinliği ekler. Kaç kez çalışırsa çalışsın aynı sonuç |

Başarılı başlangıçta terminalde şunlar görünür:

```
MongoDB bağlandı (Atlas): ac-...mongodb.net/kampus
API: http://localhost:3000
```

## Ortam değişkenleri

| Değişken | Örnek (`.env.example`) | Açıklama |
| --- | --- | --- |
| `PORT` | `3000` | Sunucunun dinlediği port. Tanımlı değilse 3000. |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/kampus` | MongoDB bağlantı adresi. Atlas için Atlas › Connect › Drivers'tan alınan adres, sonuna `/kampus` eklenerek. Tanımlı değilse sunucu başlamaz. |
| `JWT_SECRET` | `buraya-uzun-rastgele-bir-deger-yazin` | Token'ları imzalayan gizli anahtar. Uzun ve rastgele olmalı. **Tanımlı değilse sunucu başlamaz**; kodda yedek değer yoktur. |
| `JWT_EXPIRES_IN` | `1h` | Token'ın geçerlilik süresi. Süresi dolan token'la istek 401 alır. |
| `CORS_ORIGIN` | `http://localhost:5173` | İzin verilen tek frontend adresi (protokol + alan adı + port; sonunda `/` yok). Tarayıcı yalnızca bu adresten gelen isteklerin yanıtını okuyabilir; tanımlı değilse hiçbir siteye izin verilmez. |

Rastgele bir `JWT_SECRET` üretmek için:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

`.env` GitHub'a gönderilmez (`.gitignore`). `.env.example` içindeki değerler gerçek değil, yer tutucudur. Gerçek Atlas adresi, parolası ve `JWT_SECRET` hiçbir dosyada (kod, README, collection) yer almaz; secret her zaman `process.env`'den okunur. Bağlantı adresi terminale de yazdırılmaz, sadece host ve veritabanı adı yazılır.

## Veri modeli

### User (`src/models/user-model.js`, koleksiyon `users`)

| Alan | Tip | Kural |
| --- | --- | --- |
| `name` | String | zorunlu, `trim` |
| `email` | String | zorunlu, **benzersiz** (`unique`), `lowercase`, `trim` |
| `passwordHash` | String | zorunlu. Parolanın bcrypt hash'i (`$2b$10$…`); düz parola hiç saklanmaz |
| `createdAt`, `updatedAt` | Date | `timestamps: true` |

`toJSON` ayarı `passwordHash` ve `__v` alanlarını siler: register, login ve `/auth/me` dahil **hiçbir yanıtta `passwordHash` görünmez**.

### Event (`src/models/event-model.js`, koleksiyon `events`)

| Alan | Tip | Kural |
| --- | --- | --- |
| `title` | String | zorunlu, `trim`, 3–100 karakter |
| `category` | String | zorunlu, sadece `Seminer`, `Atölye`, `Söyleşi`, `Yarışma` |
| `capacity` | Number | en az 0, varsayılan 0 |
| `date` | Date | zorunlu. API'de `GG-AA-YYYY` (`"15-10-2026"`), veritabanında gerçek `Date` |
| `time` | String | varsayılan `""` (`SS:DD`) |
| `location` | String | `trim`, varsayılan `""` |
| `description` | String | `trim`, en fazla 500 karakter, varsayılan `""` |
| `owner` | ObjectId → User | zorunlu. Etkinliği oluşturan kullanıcının `_id`'si; **her zaman token'dan gelir** |
| `_id`, `createdAt`, `updatedAt` | | MongoDB ve `timestamps` verir |

`src/utils/date.js`: `parseDate("15-10-2026")` → `Date` (biçim yanlışsa ya da gün yoksa 400), `formatDate(date)` → `"15-10-2026"`, `todayStart()` → bugünün başı (UTC).

## Kimlik doğrulama (JWT)

1. **Kayıt:** `POST /auth/register` → parola `bcryptjs` ile hash'lenir (maliyet 10), kullanıcı oluşur.
2. **Giriş:** `POST /auth/login` → parola `bcrypt.compare` ile hash'e karşılaştırılır; doğruysa `jsonwebtoken` ile imzalı bir token verilir. Payload'da sadece kullanıcının `_id`'si (`sub`) ve süresi var; parola asla.
3. **Korumalı istek:** İstemci token'ı her istekte `Authorization: Bearer <token>` başlığıyla gönderir.
4. **Middleware** (`src/middleware/auth.js`): başlık yoksa ya da `Bearer ` ile başlamıyorsa **401**; token `jwt.verify` ile (decode değil) doğrulanır. Bozuk, başka secret'la imzalanmış ya da süresi dolmuş token **401**. Geçerliyse `req.user = { id }` ve istek controller'a geçer.

**401 mi, 403 mü?** 401: "Seni tanımıyorum" (token yok/geçersiz). 403: "Seni tanıyorum ama bu senin değil" (B, A'nın etkinliğini değiştirmeye çalışıyor).

## REST sözleşmesi

### Auth

| Method | Endpoint | Token | Başarılı | Hata |
| --- | --- | --- | --- | --- |
| POST | `/auth/register` | — | 201 · `{ _id, name, email }` | 400 eksik alan / parola < 6, 409 aynı e-posta |
| POST | `/auth/login` | — | 200 · `{ token, user }` | 401 · yanlış parola ve kayıtsız e-posta **aynı mesaj** |
| GET | `/auth/me` | gerekli | 200 · `{ _id, name, email }` | 401 · token yok, bozuk, `Bearer` öneki yok, başka secret, süresi dolmuş |

```json
// POST /auth/register
{ "name": "Ayşe", "email": "ayse@ornek.com", "password": "gizli123" }
// → 201
{ "_id": "…", "name": "Ayşe", "email": "ayse@ornek.com", "createdAt": "…", "updatedAt": "…" }

// POST /auth/login
{ "email": "ayse@ornek.com", "password": "gizli123" }
// → 200
{ "token": "eyJhbGciOi…", "user": { "_id": "…", "name": "Ayşe", "email": "ayse@ornek.com", … } }
```

### Etkinlikler

| Method | Endpoint | Token | Başarılı | Hata |
| --- | --- | --- | --- | --- |
| GET | `/health` | — | 200 | — |
| GET | `/events` | — | 200 · tarihe göre sıralı | — |
| GET | `/events?search=&category=` | — | 200 · başlıkta arama (büyük/küçük harf fark etmez), kategori filtresi | — |
| GET | `/events/upcoming` | — | 200 · bugün ve sonrası, en yakın önce | — |
| GET | `/events/:id` | — | 200 | 404 |
| POST | `/events` | gerekli | 201 · `owner` = token sahibi | 401, 400 |
| PATCH | `/events/:id` | gerekli · sahibi | 200 · güncel kayıt | 401, 404, 403, 400 |
| DELETE | `/events/:id` | gerekli · sahibi | 204 · gövde yok | 401, 404, 403 |

- **owner token'dan gelir:** POST'ta body'ye yazılan `owner` yok sayılır (`{ ...body, owner: req.user.id }`: önce body, sonra owner). PATCH'te `owner` değiştirilemez (400).
- **Sahiplik sırası (PATCH, DELETE):** etkinliği bul → yoksa **404** → `owner` token sahibi değilse **403** → güncelle (200) / sil (204). `owner` (ObjectId) ile `req.user.id` (metin) karşılaştırılmadan önce ikisi de metne çevrilir.
- **PATCH:** sadece gönderilen alanlar değişir. Boş body, değiştirilemeyen alan (`_id`, `createdAt`, `updatedAt`, `__v`, `owner`), şema kuralı ihlali ya da yanlış tarih/tip **400**.
- Geçersiz biçimli id (`/events/yok`) ve olmayan id her endpoint'te **404**, 500 değil.
- `/events/upcoming` route'u `/:id`'den önce tanımlıdır.
- Beklenmeyen hatalar hata middleware'inde yakalanır: kullanıcıya sadece `Server error` gider, sunucu çalışmaya devam eder.

### Hata biçimi

Bütün hatalar aynı biçimde döner:

```json
{ "error": { "message": "…" } }
```

## Dosyalar

| Dosya | İşi |
| --- | --- |
| `src/server.js` | `.env`'i okur; `JWT_SECRET` yoksa durur; önce veritabanına bağlanır, sonra portu dinler |
| `src/app.js` | Express uygulaması, CORS (yalnızca `CORS_ORIGIN`), middleware, `/auth` ve `/events` route'ları, 404 ve hata yakalayıcı |
| `src/config/database.js` | MongoDB bağlantısı (`MONGODB_URI`) |
| `src/middleware/auth.js` | `Authorization: Bearer` token'ını doğrular, `req.user`'ı doldurur; aksi halde 401 |
| `src/models/user-model.js` | User şeması; `toJSON` `passwordHash`'i gizler |
| `src/models/event-model.js` | Event şeması (`owner` dahil) |
| `src/controllers/auth-controller.js` | `register`, `login`, `me` |
| `src/controllers/event-controller.js` | Etkinlik CRUD, arama, upcoming, sahiplik kontrolü |
| `src/routes/auth-routes.js` | `/auth/register`, `/auth/login`, `/auth/me` |
| `src/routes/event-routes.js` | GET'ler açık; POST, PATCH, DELETE önünde `auth` |
| `src/utils/date.js` | `GG-AA-YYYY` ↔ `Date` çevirisi, bugünün başı |
| `src/data/seed-events.js` | Seed için 6 örnek etkinlik (2'si geçmiş tarihli) |
| `src/seed.js` | `npm run seed`: kullanıcı ve etkinlikleri temizler, hash'li parolalı seed kullanıcısı ve 6 etkinlik ekler |
| `requests/kampus-api.json` | Postman collection'ı (v2.1), 30 istek |
| `requests/run-results.json` | Sprint 9 test collection'ının çalıştırma sonucu (18 istek, 45 test) |

## Test

`npm run seed` ve `npm run dev` çalışırken `requests/kampus-api.json`'ı Postman'de **Import** ile aç ve **Run** ile çalıştır (ya da `newman run requests/kampus-api.json`). Kayıt istekleri her çalıştırmada yeni e-posta üretir; giriş istekleri token'ı `{{tokenA}}` / `{{tokenB}}` değişkenlerine kaydeder, korumalı istekler **Authorization › Bearer Token** ile bunları kullanır. Sonuç: 30 istek, 62 test, 0 hata.

| # | İstek | Beklenen |
| --- | --- | --- |
| 01–06 | `/health`, liste, tek, `/events/yok`, arama + kategori, upcoming (token'sız) | 200, 200, 200, 404, 200, 200 |
| 07 | Register A | 201, `passwordHash` yok |
| 08 | Register aynı e-posta | 409 |
| 09–10 | Register eksik alan / kısa parola | 400 |
| 11 | Register B | 201 |
| 12–13 | Login A / B | 200 · `{ token, user }`, token değişkene kaydedilir |
| 14–15 | Login yanlış parola / kayıtsız e-posta | 401, **aynı mesaj** |
| 16 | `/auth/me` token'la | 200 |
| 17–20 | `/auth/me` token'sız / bozuk / `Bearer`'sız / başka secret | 401 |
| 21 | POST `/events` token'sız | 401 |
| 22 | POST `/events` A token, body'de `owner` = B | 201, `owner` = A |
| 23 | POST `/events` eksik veri | 400 |
| 24–25 | B token ile A'nın etkinliğine PATCH / DELETE | 403 |
| 26 | A token ile `owner` değiştirme | 400 |
| 27 | A token ile PATCH | 200 |
| 28 | Olmayan id PATCH | 404 |
| 29–30 | A token ile DELETE / tekrar | 204 / 404 |

Süresi dolmuş token da 401 alır (`JWT_EXPIRES_IN` sonrası).
