# Arşiv sözleşmesi

npm run archive tek yazıcılı .cache/archive dizininde çalışır. Bu dizine
yalnızca data dalı bağlanır. Çıktı updated veya unchanged, sürüm ve satır
sayısıdır. Hata çıkışı 1. Kod ve arşiv aynı commit içinde bulunmaz.

Manifestteki delta/N.json yalnızca N-1 → N geçişini temsil eder. Önce
eklenenleri geri al, sonra çıkarılanları geri koy. Aynı grupta tekrarlı
ve çelişkili işlem, geçersiz tanımlayıcı, gruplar arası çakışma ya da
yanlış boyut veya özet reddedilir. Geçiş mevcut geçmişe bağlanırsa
tüm üyelikler eşleşir. Sonuç yalnızca başarılı Git push ile yayımlanır.
