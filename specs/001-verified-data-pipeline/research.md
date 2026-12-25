# 001 — Kararlar ve dayanaklar

- [Flow](https://ailist.flow-tube.org/) üzerinden incelenen v44 örneği 4.154.600 bayt.
  Engel grubunda 92.439 kullanıcı adı ve 90.554 kimlik var. Uyarı grubuyla
  aynı türde ortak kayıt bulunmadı. Sayaçları tekil kanal sayısına çevirmiyoruz.
- İmzalanan veri, zarfın base64 çözülmüş payload baytlarıdır. JSON'u yeniden
  yazmak baytları değiştirebilir. Node crypto ile doğruladıktan sonra ayrıştır.
  Anahtarı yayıncı dokümanından sabitle. Bilinmeyen anahtar için güncellemeyi durdur.
- v1'de tek doğrulanmış durum yeterli. Sürüm değişince tam listeyi indir.
  Delta zinciri ve tarihçe arşiv özelliğine ait. Sağlam kayıtta aynı sürüm için
  yalnızca manifest isteği gerekir.
- Tek dosyada özgün zarf ve liste baytlarını tutmak her başlangıçta yerel
  doğrulamayı mümkün kılar. Base64 boyutu artırır ancak iki dosyanın farklı
  sürümlerde kalmasını önler. Kayıt siteye ve Git'e dahil edilmez.
- Mevcut dosyanın imzası doğrulanamıyorsa eski sürüme dönüşü engelleyecek
  güvenilir referans kalmaz. Bu durumda otomatik sıfırlama yapılmaz.
