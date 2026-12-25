# 001 — Güncelleme sözleşmesi

Girdi, tek yazıcının eriştiği yerel kayıt yolu. Varsayılan yol .cache/aislist.json.
İlk istek https://ailist.flow-tube.org/v1/aislist/manifest.json adresine gider.
Yalnızca aynı kökte snapshot/{version}.json yolunu kabul et. Yönlendirme,
başarısız HTTP yanıtı, zaman aşımı ve yarım aktarım hata sayılır.
SHA-256 kontrolünü açılmış yanıt baytları üzerinde yap.

| Sonuç | Çıkış | Etki |
|---|---|---|
| updated | 0 | İlk kayıt, yeni sürüm veya doğrulanmış onarım |
| unchanged | 0 | Sağlam aynı sürüm, yazma yok |
| error | 1 | Hata aşaması stderr'e yazılır, önceki dosya korunur |

Başarıda stdout üzerinde durum, sürüm ve dört sayaç yer alır. Hata çıktısına
listeyi dökme. Yazmayı aynı dizinde benzersiz geçici dosyada tamamla, ardından
tek yeniden adlandırmayla değiştir. Hata halinde geçici dosyayı temizle.
