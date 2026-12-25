# 001 — Uygulama sonrası doğrulama

Node.js 24+ ve npm kullan.

1. npm ci ile kilitli paketleri kur. npm run typecheck ve npm test çalıştır.
2. npm run sync ile [sözleşmedeki](contracts/update.md) updated sonucunu kontrol et.
3. Aynı sürümde tekrar çalıştır. unchanged ve değişmeyen yerel dosya beklenir.
4. Çevrimdışı testlerde geçici dizinde yalnızca listeyi boz. İmzalı zarf
   sağlamken bir indirmeyle onarım bekle. Zarf bozukken dosya korunmalı.
5. Eski sürüm, tutarsız sayaç, hatalı imza, bozuk aktarım ve yazma hatalarında
   çıkış kodunu ve önceki dosyanın baytlarını kontrol et.

Canlı Flow erişimi yalnızca elle yapılan güncelleme denemesinde gerekir.

## 2026-12-25 doğrulaması

Linux, Node 26.15.0, npm 12.2.3. Temiz npm ci --ignore-scripts kurulumu,
TypeScript kontrolü ve 34 Vitest testi geçti. Canlı v44 ilk çalıştırmada
updated, ikinci çalıştırmada unchanged döndürdü. İki dosya özeti eşleşti.
Sentetik testler hatalı imza, eksik aktarım, HTTP 503, dosya değiştirme
hatası, sürüm gerilemesi ve aynı sürümün onarımını kapsıyor.
