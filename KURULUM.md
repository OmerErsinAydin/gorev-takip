# Kurulum — Adım 1: Takım, Rol, Kullanıcı Adı ile Giriş

## Ne değişti?
- **Roller:** `admin` (tüm takımları ve koçları yönetir), `coach` (kendi takımı + oyuncu ekleme), `player` (kendi takımını okur, kendi telefon/yaş/boy/kilo alanlarını günceller).
- **Takım izolasyonu:** `teams` / `profiles` tabloları ve RLS. Takımlar arası bağlantı yoktur. Bir kişi iki takımda görev alacaksa her takım için ayrı hesap açılır.
- **Giriş:** Yalnızca Kullanıcı Adı + Şifre. Kullanıcı adı, [lib/auth/username.ts](lib/auth/username.ts) ile `<kullanıcıadı>@app.local` auth e-postasına çevrilir. Serbest "Kayıt ol" kaldırıldı; hesapları yalnızca admin (takım oluşturma ve takıma koç ekleme; bir takımda birden fazla koç olabilir) ve koç (oyuncu) sunucu eylemleriyle açar ([app/actions/users.ts](app/actions/users.ts), `SUPABASE_SERVICE_ROLE_KEY` yalnızca sunucuda).
- **Demo hesaplar:** Giriş ekranında kart + "Doldur" butonları.
- `middleware.ts` → `proxy.ts` (Next.js 16 adlandırması). E-posta doğrulama rotası (`/auth/callback`) kaldırıldı. Eski görev listesi `/tasks` adresinde.
- CLAUDE.md'deki `auth.uid() = user_id` kuralı `profiles` tablosunda `auth.uid() = id` olarak uygulanır.

## 1. Ortam değişkenleri
```
cp .env.example .env.local
```
`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` ve `SUPABASE_SERVICE_ROLE_KEY` değerlerini doldurun (Supabase > Project Settings > API). `SUPABASE_SERVICE_ROLE_KEY` gizlidir; `NEXT_PUBLIC_` ile başlamamalı ve git'e girmemelidir.

## 2. Supabase'de SQL sırası (SQL Editor)
1. `supabase/schema.sql` — görev tablosu (zaten çalıştırıldıysa atlayın).
2. `supabase/001_teams_and_profiles.sql` — takımlar, profiller, roller, RLS, sütun koruma tetikleyicisi.
3. `supabase/002_seed_demo.sql` — *yalnızca geliştirme/deneme*: 2 demo takım ve 6 demo kullanıcı.
4. `supabase/003_calendar_module.sql` — Takvim modülü (`/calendar`): etkinlikler, yoklama, maç istatistik tanımları ve değerleri.
5. `supabase/004_announcements_module.sql` — Duyurular ve mevki yönetimi (`/announcements`). `001`'e bağlıdır, `003`'ten bağımsızdır.
6. `supabase/005_inventory_module.sql` — Envanter ve zimmet takibi (`/inventory`). `001`'e bağlıdır, diğer modüllerden bağımsızdır.

Hepsi tekrar çalıştırılabilir (idempotent).

### Kapalı kayıt
Supabase Dashboard > Authentication > Sign In / Providers > **Allow new users to sign up** seçeneğini **kapatın**. Hesaplar zaten yalnızca service role ile açılır; bu ayar dışarıdan `signUp` çağrılarını da engeller. E-posta doğrulaması gerekmez (hesaplar onaylı oluşturulur).

### Demo kullanıcılar nasıl oluşur, şifre nerede?
`002_seed_demo.sql`, kullanıcıları `auth.users` / `auth.identities` içine `crypt(şifre, gen_salt('bf'))` ile ekler; şifre dosyanın başındaki `demo_password` değeridir (`Demo1234!`). Şifreyi değiştirirseniz [lib/demo-users.ts](lib/demo-users.ts) içindeki `DEMO_PASSWORD` değerini de değiştirin. SQL ile auth satırı eklemek GoTrue sürümüne bağlıdır; hata alırsanız Dashboard > Authentication > Users > *Add user* ile `<kullanıcıadı>@app.local` + şifre (Auto Confirm açık) olarak elle oluşturup betiği tekrar çalıştırın (var olan kullanıcı atlanır, profiller eklenir).

| Kullanıcı adı | Rol | Takım |
|---|---|---|
| `admin` | Admin | — |
| `koc_a`, `oyuncu_a1`, `oyuncu_a2` | Koç / Oyuncu | Demo Takım A |
| `koc_b`, `oyuncu_b1` | Koç / Oyuncu | Demo Takım B |

Ortak şifre: `Demo1234!`

### İlk gerçek admin (demo olmadan)
1. Dashboard > Authentication > Users > *Add user*: e-posta `<kullanıcıadınız>@app.local`, şifre, Auto Confirm açık.
2. SQL Editor:
```sql
insert into public.profiles (id, username, first_name, last_name, role)
select id, '<kullanıcıadınız>', 'Ad', 'Soyad', 'admin'
from auth.users where email = '<kullanıcıadınız>@app.local';
```

### Demo hesapları kaldırma (canlıya geçerken)
```sql
delete from auth.users where email in (
  'admin@app.local','koc_a@app.local','oyuncu_a1@app.local','oyuncu_a2@app.local',
  'koc_b@app.local','oyuncu_b1@app.local');  -- profiller cascade ile silinir
delete from public.teams where name in ('Demo Takım A','Demo Takım B');
```
Ardından `NEXT_PUBLIC_SHOW_DEMO_USERS=false` yapıp yeniden derleyin.

## 3. Doğrulama
```
npm install
npm run build
npm run dev
```
Elle kontrol listesi:
1. `/login` → demo kartında `admin` için **Doldur** → **Giriş yap** → önce **Yeni takım**, sonra **Takıma koç ekle** ile (aynı takıma birden fazla) koç oluşturun.
2. `koc_a` ile girin → yalnızca Demo Takım A oyuncularını görür, oyuncu ekleyebilir.
3. `oyuncu_a1` ile girin → takım arkadaşları ve koçu görür, yalnızca telefon/yaş/boy/kilo kaydeder.
4. Kendi takımınız dışındaki veri görünmemeli (ör. `koc_a` ile B takımı oyuncuları listelenmez).
5. `/login` sayfasında "Kayıt ol" bağlantısı yoktur.

## Taşınabilirlik / Mobil
- Sabit `localhost` / `vercel.app` adresi yoktur; bağlantılar ortam değişkenlerinden okunur. Docker/Coolify'da `NEXT_PUBLIC_*` değişkenleri **derleme (build) sırasında** da tanımlı olmalıdır; `SUPABASE_SERVICE_ROLE_KEY` yalnızca çalışma zamanında yeterlidir.
- Capacitor: sunucu eylemleri bir Node sunucusu gerektirdiğinden statik export yapılmaz; mobil kabuk, yayına alınmış uygulama adresini `server.url` ile gösterir.

## Takvim modülü (`/calendar`)
`003_calendar_module.sql` Supabase SQL Editor'de `001`'den sonra çalıştırılır (idempotent; `002` demo verisi için gerekli değil ama aşağıdaki testler demo hesaplarla yapılır). Dört tablo da `team_id` taşır; RLS: koç kendi takımında okur/yazar, oyuncu yalnızca okur, `anon` erişemez, admin (takımsız) satır görmez. Etkinlik ve parametre ile bağlı satırlar birleşik FK ile aynı takımda tutulur; yoklama/istatistikteki oyuncunun aynı takımın oyuncusu olması bir tetikleyiciyle doğrulanır.

Test:
1. `koc_a` ile girin → **Takvim** → bir güne tıklayın → *Yeni etkinlik*'ten antrenman ekleyin; plan yazıp kaydedin, yoklamada oyuncu durumlarını seçip kaydedin.
2. Maç ekleyin → kadroyu kaydedin → *İstatistik parametreleri*'nde `Kart`, `Tackle`, `Tutulan top` tanımlayın → **Maçı bitti olarak işaretle** → oyuncu başına değerleri girip kaydedin (boş hücre kaydı siler).
3. `oyuncu_a1` ile girin → aynı etkinlikleri, planı, kadroyu, yoklamayı ve istatistikleri görür; hiçbir düzenleme formu yoktur.
4. `koc_b` / `oyuncu_b1` ile girin → A takımının hiçbir etkinliği görünmez. `admin` takvim sayfasında bilgi mesajı görür.

## Duyurular ve mevkiler (`/announcements`)
`004_announcements_module.sql` `001`'den sonra çalıştırılır (idempotent). `team_positions` ve `team_announcements` tabloları `team_id` taşır. RLS: koç kendi takımında tam yetkili; oyuncu takımın mevkilerini okur, duyurulardan yalnızca "Tüm Takım" olanları ve hedefi **kendi mevkisiyle eşleşenleri** görür (eşleşme `lower(btrim())` ile büyük/küçük harf ve boşluktan bağımsızdır). Admin takımsız olduğundan satır görmez; `anon` erişemez.

Mevki yönetimi: koç `/announcements` sayfasında mevki ekler/siler. Mevki silmek mevcut duyuruları ve oyuncuların mevki bilgisini değiştirmez, yalnızca seçenekten kaldırır. Oyuncu eklerken mevki alanı bu listeden öneri sunar (listede olmayan metin de yazılabilir; duyuru eşleşmesi için oyuncunun mevkisi listedeki adla aynı yazılmalıdır).

Test (demo hesaplarla; demo oyuncuların mevkileri `Forvet`, `Defans`, `Orta Saha`):
1. `koc_a` → **Duyurular** → mevki olarak `Forvet` ve `Defans` ekleyin.
2. Bir "Tüm Takım" duyurusu ve bir "Mevki: Forvet" duyurusu yayınlayın; silme için önce onay adımını deneyin.
3. `oyuncu_a1` (Forvet) → iki duyuruyu da görür. `oyuncu_a2` (Defans) → yalnızca "Tüm Takım" duyurusunu görür.
4. `koc_b` / `oyuncu_b1` → A takımının mevki ve duyurularından hiçbirini görmez. `admin` sayfada bilgi mesajı görür.
5. Koçun *Yeni oyuncu ekle* formunda mevki alanına tıklayınca tanımlı mevkiler önerilir.

## Sorun giderme: "Profil/Takım oluşturulamadı"
Sunucu günlüğünde `permission denied for table profiles` (kod `42501`) görüyorsanız `service_role` tablo yetkisi eksiktir. SQL Editor'de şunu çalıştırın (ya da `001`, `003`, `004` dosyalarını yeniden çalıştırın; artık bu yetkiyi içerirler):
```sql
grant all on table public.teams, public.profiles to service_role;
-- 003 / 004 kurulduysa:
grant all on table public.team_events, public.event_attendance,
  public.match_stat_definitions, public.match_stat_values,
  public.team_positions, public.team_announcements to service_role;
```

## Envanter ve zimmet (`/inventory`)
`005_inventory_module.sql` `001`'den sonra çalıştırılır (idempotent). Tablolar: `inventory_items`, `inventory_assignments`; ikisi de `team_id` taşır. RLS: koç kendi takımında tam yetkili, oyuncu yalnızca okur, admin takımsız olduğundan satır görmez, `anon` erişemez. Veritabanı düzeyinde bütünlük:
- Zimmetin malzemesi ve oyuncusu aynı takımdandır (birleşik FK `(item_id, team_id)` + tetikleyici); oyuncunun rolü `player` olmalıdır.
- Bir malzemenin **aktif zimmetleri toplamı `total_quantity`'yi aşamaz** (malzeme satırı kilitlenerek eşzamanlı verme de güvenlidir); `total_quantity` aktif zimmet toplamının altına düşürülemez. İhlalde tetikleyicinin Türkçe mesajı arayüzde gösterilir.
- Durum `returned` olunca `returned_at` otomatik doldurulur; `active` iken boştur.
- Malzeme silinirse zimmet kayıtları (geçmiş dahil) da silinir.

Test (demo hesaplarla):
1. `koc_a` → **Envanter** → "Top" (kategori "Ekipman", adet 5, durum Yeni) ekleyin; özet kartları 1 çeşit / 5 stok / 0 zimmet / 5 müsait göstermeli.
2. *Zimmet ver*: Top → `oyuncu_a1`, adet 3 → kartlar 3 zimmet / 2 müsait, doluluk %60.
3. Stok sınırı: aynı malzemeden `oyuncu_a2`'ye 3 adet vermeyi deneyin → "Yetersiz stok: müsait adet 2, istenen 3." Malzemeyi düzenleyip toplam adedi 2'ye düşürmeyi deneyin → "Toplam adet, aktif zimmet toplamından (3) az olamaz."
4. *İade al* → zimmet "İade edildi" olur, müsait adet 5'e döner.
5. `oyuncu_a1` ile girin → "Üzerimdeki Zimmetler" kartında kendi aktif zimmetlerini, altta takım envanterini salt okunur görür; hiçbir düzenleme formu yoktur.
6. `koc_b` / `oyuncu_b1` → A takımının malzeme ve zimmetlerini görmez. `admin` sayfada bilgi mesajı görür.
