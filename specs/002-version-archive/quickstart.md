# Yerel kontrol

Node 24+ üzerinde npm ci, npm run typecheck ve npm test çalıştır.
Boş .cache/archive dizininde npm run archive çalıştır. history.json
satırlarını ve kaynak atfını kontrol et. Tekrar çalıştırmada unchanged bekle.
Mevcut arşivle çalışmak için boş dizin yerine data dalının temiz kopyasını kullan.
Yerel komut uzak dalı değiştirmez.

## 2026-12-25 doğrulaması

Node 26.15.0 üzerinde typecheck ve 38 Vitest testi geçti. Canlı ilk çalışma
v44 için 30 doğrulanmış geçişten v14–v44 arasında 31 satır oluşturdu.
30 × 4 sayaç denklemi sağlandı. İkinci çalıştırmada unchanged döndü.
