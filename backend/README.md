# Kampüs Etkinlikleri API

Node + Express + MongoDB (Mongoose) ile yazılmış REST API. Etkinlikleri JSON olarak verir.

Sprint 7'de veri bellekteki bir dizideydi; sunucu kapanınca POST ile eklenenler kayboluyordu. Sprint 8'den itibaren etkinlikler MongoDB'de (Atlas) duruyor: sunucu kapanıp açılınca da kayıtlar yerinde. Sprint 9'da tam CRUD tamamlandı: güncelleme (PATCH), silme (DELETE), başlıkta arama, kategori filtresi ve yaklaşan etkinlikler. Tarihler API'de `GG-AA-YYYY` biçiminde.

## Çalıştırma

```bash
cd backend
npm install
cp .env.example .env   # Windows: copy .env.example .env
# .env içindeki MONGODB_URI satırına kendi bağlantı adresini yaz
npm run seed           # veritabanını 6 örnek etkinlikle doldurur
npm run dev            # http://localhost:3000
```

| Komut | Ne yapar |
| --- | --- |
| `npm run dev` | `node --watch src/server.js`: önce MongoDB'ye bağlanır, sonra sunucuyu başlatır; dosya değişince yeniden başlatır |
| `npm start` | `node src/server.js`: sunucuyu bir kez başlatır |
| `npm run seed` | `node src/seed.js`: `events` koleksiyonunu siler, 6 örnek etkinliği ekler. Kaç kez çalışırsa çalışsın 6 kayıt kalır |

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

`.env` GitHub'a gönderilmez (`.gitignore`). `.env.example` içindeki değer gerçek adres değil, yer tutucudur. Gerçek Atlas adresi ve şifresi hiçbir dosyada (kod, README, collection) yer almaz; bağlantı adresi terminale de yazdırılmaz, sadece host ve veritabanı adı yazılır.

## Veri modeli

`src/models/event-model.js` içindeki Mongoose şeması. Model adı `Event`, koleksiyon adı `events`.

| Alan | Tip | Kural |
| --- | --- | --- |
| `title` | String | zorunlu, `trim`, 3–100 karakter |
| `category` | String | zorunlu, sadece `Seminer`, `Atölye`, `Söyleşi`, `Yarışma` |
| `capacity` | Number | en az 0, varsayılan 0 |
| `date` | Date | zorunlu. API'de `GG-AA-YYYY` (`"15-10-2026"`), veritabanında gerçek `Date` |
| `time` | String | varsayılan `""` (`SS:DD`) |
| `location` | String | `trim`, varsayılan `""` |
| `description` | String | `trim`, en fazla 500 karakter, varsayılan `""` |
| `_id` | ObjectId | MongoDB verir |
| `createdAt`, `updatedAt` | Date | `timestamps: true` ile kendiliğinden |

### Tarih: GG-AA-YYYY

`src/utils/date.js`:

- `parseDate("15-10-2026")` → `Date`. Biçim yanlışsa (`"2026-10-15"`) ya da gün yoksa (`"31-02-2026"`) geçersiz tarih döner, istek **400** alır.
- `formatDate(date)` → `"15-10-2026"`. Şemada `get` olarak kullanılır; `toJSON: { getters: true }` sayesinde yanıtlarda tarih hep `GG-AA-YYYY` görünür.
- `todayStart()` → bugünün başı (UTC); `/events/upcoming` bunu kullanır.

Tarih veritabanında metin değil `Date` olarak durduğu için sıralama ve `$gte` karşılaştırması tarihe göre doğru çalışır (metin olsaydı `"05-11-2026"`, `"15-10-2026"`'dan önce gelirdi).

## REST sözleşmesi

| Method | Endpoint | Amaç | Başarılı | Hata | Durum |
| --- | --- | --- | --- | --- | --- |
| GET | `/health` | Sunucu ayakta mı? | 200 | — | çalışıyor |
| GET | `/events` | Listeyi getir, tarihe göre sıralı | 200 | — | çalışıyor |
| GET | `/events?search=&category=` | Başlıkta arama (büyük/küçük harf fark etmez) ve kategori filtresi; ikisi birlikte de kullanılabilir | 200 | — | çalışıyor |
| GET | `/events/upcoming` | Bugün ve sonrası, en yakın önce | 200 · tarihe göre sıralı | — | çalışıyor |
| GET | `/events/:id` | Tek etkinlik (`:id` = MongoDB `_id`) | 200 | 404 | çalışıyor |
| POST | `/events` | Yeni etkinlik | 201 | 400 | çalışıyor |
| PATCH | `/events/:id` | Sadece gönderilen alanları güncelle | 200 · güncel kayıt | 400, 404 | çalışıyor |
| DELETE | `/events/:id` | Sil | 204 · gövde yok | 404 | çalışıyor |

### Status code'lar

200 tamam · 201 oluşturuldu · 204 içerik yok · 400 eksik/yanlış veri · 404 bulunamadı · 500 beklenmeyen sunucu hatası

- Geçersiz biçimli id (`/events/yok`) ve biçimi doğru ama olmayan id (`/events/507f1f77bcf86cd799439011`) her endpoint'te **404** döner, 500 değil.
- `POST /events`: şema doğrulaması başarısızsa (eksik alan, listede olmayan kategori, kısa başlık, `GG-AA-YYYY` olmayan tarih) **400** döner.
- `PATCH /events/:id`: boş body, değiştirilemeyen alan (`_id`, `createdAt`, `updatedAt`, `__v`), şema kuralı ihlali (`runValidators`) ya da yanlış tip/tarih **400** döner.
- `DELETE /events/:id`: silindiyse **204** ve boş gövde; aynı kayıt bir daha silinmek istenirse **404**.
- `/events/upcoming` route'u `/:id`'den önce tanımlıdır; yoksa `upcoming` bir id sanılır.
- `?search=` içindeki `(`, `*`, `?` gibi özel işaretler kaçırılır; arama 500 vermez.
- Beklenmeyen hatalar hata middleware'inde yakalanır: kullanıcıya sadece `Server error` gider, sunucu çalışmaya devam eder.

### Hata biçimi

Bütün hatalar aynı biçimde döner:

```json
{ "error": { "message": "Event not found" } }
```

### Etkinlik nesnesi

```json
{
  "_id": "6afd4615cbd0049eed000074",
  "title": "Drone Yapım Atölyesi",
  "category": "Atölye",
  "capacity": 24,
  "date": "22-10-2026",
  "time": "10:00",
  "location": "Elektronik Laboratuvarı 3",
  "description": "...",
  "createdAt": "2026-11-25T07:40:05.123Z",
  "updatedAt": "2026-11-25T07:40:05.123Z",
  "__v": 0
}
```

### POST /events

`title`, `category` ve `date` (`GG-AA-YYYY`) zorunludur. Başarılıysa 201 ve yeni `_id` ile `createdAt` içeren kayıt döner.

```json
{
  "title": "Git ve GitHub Atölyesi",
  "category": "Atölye",
  "date": "10-12-2026",
  "time": "13:00",
  "location": "Bilgisayar Laboratuvarı 4",
  "capacity": 30,
  "description": "Branch, commit ve pull request akışını örnek bir projede deniyoruz."
}
```

### PATCH /events/:id

Sadece gönderilen alanlar değişir; yanıt güncellenmiş kayıttır (`returnDocument: "after"`).

| Body | Sonuç |
| --- | --- |
| `{ "capacity": 55 }` | 200 · sadece capacity değişti |
| `{ "title": "  Yeni Başlık  " }` | 200 · `trim` ile `"Yeni Başlık"` |
| `{ "date": "25-12-2026" }` | 200 · yeni tarih |
| `{ }` | 400 · Body is empty |
| `{ "category": "Parti" }` | 400 · enum |
| `{ "_id": "abc" }` | 400 · _id cannot be changed |
| `/events/yok` ya da silinmiş id | 404 · Event not found |

## Dosyalar

| Dosya | İşi |
| --- | --- |
| `src/server.js` | `.env`'i okur, önce veritabanına bağlanır, sonra portu dinler |
| `src/app.js` | Express uygulaması, middleware, route'lar, 404 ve hata yakalayıcı |
| `src/config/database.js` | MongoDB bağlantısı (`MONGODB_URI`) |
| `src/models/event-model.js` | Etkinlik şeması ve `Event` modeli |
| `src/utils/date.js` | `GG-AA-YYYY` ↔ `Date` çevirisi, bugünün başı |
| `src/routes/event-routes.js` | Hangi adres hangi fonksiyona gider (`/upcoming`, `/:id`'den önce) |
| `src/controllers/event-controller.js` | İsteği işler: `find`, `findById`, `create`, `findByIdAndUpdate`, `findByIdAndDelete` |
| `src/data/seed-events.js` | Seed için 6 örnek etkinlik (2'si geçmiş tarihli) |
| `src/seed.js` | `npm run seed`: koleksiyonu siler, örnek etkinlikleri ekler |
| `requests/kampus-api.json` | Postman collection'ı (v2.1), 19 istek |
| `requests/run-results.json` | Hocanın collection'ının (`webdersi.vercel.app/test.json`) çalıştırma sonucu: 18 istek, 45 test, 0 hata (newman JSON raporu) |

## Test

`npm run seed` ve `npm run dev` çalışırken:

**Hocanın collection'ı (18 istek, 45 test):**

```bash
newman run https://webdersi.vercel.app/test.json
```

Postman'de: **Import** → `webdersi.vercel.app/test.json` → collection'a sağ tık → **Run collection** → **Run** (18 istek, 45 test, hepsi yeşil). Aynı çalıştırmanın sonucu `requests/run-results.json` dosyasında:

```bash
newman run https://webdersi.vercel.app/test.json --reporters cli,json --reporter-json-export requests/run-results.json
```

**Bu repodaki collection:** `requests/kampus-api.json` dosyasını Postman'de **Import** ile aç ve sırayla çalıştır (ya da **Run**). 2. istek listedeki ilk `_id`'yi `{{eventId}}`, 6. istek yeni kaydın `_id`'sini `{{newId}}` olarak kaydeder; PATCH ve DELETE bu yeni kayıtla çalışır, seed verisi bozulmaz.

| # | İstek | Beklenen |
| --- | --- | --- |
| 01 | GET /health | 200 · ok + student |
| 02 | GET /events | 200 · 6 kayıt (seed sonrası), tarihler `GG-AA-YYYY` |
| 03 | GET /events/{{eventId}} | 200 · listedeki kayıt |
| 04 | GET /events/yok | 404 |
| 05 | GET /events/507f1f77bcf86cd799439011 | 404 |
| 06 | POST /events (tam body) | 201 · yeni `_id`, tarih `10-12-2026` |
| 07 | POST /events (sadece title) | 400 |
| 08 | POST /events (tarih `2026-12-10`) | 400 |
| 09 | PATCH /events/{{newId}} `{ "capacity": 45 }` | 200 |
| 10 | PATCH /events/{{newId}} `{ "date": "18-12-2026" }` | 200 |
| 11 | PATCH /events/{{newId}} `{ }` | 400 |
| 12 | PATCH /events/{{newId}} `{ "category": "Parti" }` | 400 |
| 13 | PATCH /events/{{newId}} `{ "_id": "abc" }` | 400 |
| 14 | PATCH /events/yok | 404 |
| 15 | GET /events?search=atölye | 200 · başlığında atölye geçenler |
| 16 | GET /events?search=atölye&category=Atölye | 200 · hepsi Atölye |
| 17 | GET /events/upcoming | 200 · geçmiş tarihli yok, en yakın önce |
| 18 | DELETE /events/{{newId}} | 204 · gövde yok |
| 19 | DELETE /events/{{newId}} (tekrar) | 404 |

Kalıcılık testi: POST ile ekle, sunucuyu Ctrl+C ile durdur, `npm run dev` ile yeniden başlat; GET /events yeni kaydı da gösterir.
