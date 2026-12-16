# Artır — Gizlilik Politikası

**Son güncelleme:** 16 Aralık 2026
**Uygulama:** Artır (Android paket adı `com.sidaryilmaz.artirapp`)
**Geliştirici:** Sidar Yılmaz
**İletişim:** s.ylmzsidar@gmail.com

Artır, bir üniversite dersi kapsamında geliştirilen, kullanıcıların müzayede açıp teklif verebildiği bir mobil uygulamadır. Bu politika, uygulamanın hangi verileri topladığını, nerede sakladığını ve nasıl silebileceğinizi anlatır.

## 1. Topladığımız veriler

| Veri | Neden | Nerede saklanır |
| --- | --- | --- |
| E-posta adresi ve şifre | Hesap oluşturma ve giriş | Supabase Auth (şifre yalnızca şifrelenmiş özet olarak tutulur) |
| Görünen ad ve rol (alıcı / satıcı / ikisi) | Profil ve teklif listesinde adınızın görünmesi | Supabase veritabanı |
| Açtığınız müzayedeler (başlık, kategori, fiyat, süre, durum notu) | Müzayedenin diğer kullanıcılara gösterilmesi | Supabase veritabanı |
| Verdiğiniz teklifler (tutar, sunucu zaman damgası, benzersiz teklif anahtarı) | Tekliflerin gerçek zamanlı sıralanması, mükerrer tekliflerin önlenmesi ve kazananın belirlenmesi | Supabase veritabanı (PostgreSQL & Realtime) |
| İlan fotoğrafı | Müzayede görseli | **Yalnızca telefonunuzda**, uygulamanın kendi klasöründe. Sunucuya fotoğraf gönderilmez. |
| İnternet yokken verilen teklifler | Bağlantı gelince göndermek | Yalnızca telefonunuzda, gönderilince silinir |

Uygulama konum, rehber, mikrofon, reklam kimliği ya da kullanım analitiği toplamaz. Uygulamada reklam ve uygulama içi satın alma yoktur.

## 2. Verilerin kullanımı ve paylaşımı

Veriler yalnızca uygulamanın çalışması için kullanılır. Görünen adınız ve teklif tutarlarınız, aynı müzayedeyi görüntüleyen diğer kullanıcılara gösterilir. Veriler satılmaz ve üçüncü taraflarla paylaşılmaz. Sunucu hizmeti Supabase (supabase.com) tarafından sağlanır; Supabase verileri yalnızca bizim adımıza işler. Uygulama ile sunucu arasındaki tüm iletişim HTTPS ile şifrelenir.

## 3. Kamera izni

Kamera yalnızca siz "Kamera" butonuna bastığınızda, ilan fotoğrafı çekmek için kullanılır. Galeriden seçim Android'in sistem fotoğraf seçicisiyle yapılır; uygulama galerinizin tamamına erişmez.

## 4. Hesabınızı ve verilerinizi silme

Hesabınızın ve ona bağlı tüm verilerin (profil, müzayedeler, teklifler) silinmesini istemek için kayıtlı e-posta adresinizden **s.ylmzsidar@gmail.com** adresine "Artır hesap silme" konulu bir e-posta gönderin. Talebiniz en geç 30 gün içinde yerine getirilir ve size bilgi verilir. Telefonunuzdaki fotoğraflar ve bekleyen teklifler uygulamayı kaldırdığınızda silinir.

## 5. Saklama süresi

Hesabınız silinene kadar veriler saklanır. Hesap silindiğinde Supabase'teki kayıtlar kalıcı olarak silinir.

## 6. Çocuklar

Uygulama 18 yaş altı kullanıcılara yönelik değildir.

## 7. Değişiklikler

Bu politika değişirse güncel sürüm bu sayfada yayımlanır ve "Son güncelleme" tarihi değişir.
