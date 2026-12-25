# SlopRadar çalışma kuralları

Önce .specify/memory/constitution.md ve aktif specs/<dal>/spec.md dosyasını oku.
Kararları, görevleri ve test sonuçlarını ilgili özelliğin klasöründe tut.
Kapsamı değiştiren belirsizliği kullanıcıyla çöz.

## Tek seferde bir özellik

Delta mesaj kutusunda /speckit- yazıp komutu seç veya tam adından sonra boşluk bırak.
Örnek komut `/speckit-clarify`. Proje skill dosyaları .agents/skills/ altındadır.

1. Spec Kit 1.4.7 ile /speckit-specify çalıştır. Git eklentisi numaralı dalı açar.
   Dal ve specs/<NNN-kisa-ad>/ adı eşleşmeli. Dal değişince yerel
   .specify/feature.json işaretçisini kontrol et. main üzerinde özellik geliştirme.
2. /speckit-clarify → /speckit-plan → /speckit-tasks → /speckit-analyze →
   /speckit-implement. Her aşamada ilgili skill'i oku. Gereksinimleri kabul
   örneklerine ve testlere bağla. Araştırma, veri modeli, sözleşmeler ve
   quickstart bilgilerini plan aşamasında ayrı dosyalarda tut.
3. İlgili testleri ve derlemeyi çalıştır. Başarısızlık varsa düzelt.
   Conventional Commits kullan. Issue ve milestone gerekmez.
4. Testler geçince PR üzerinden main'e birleştir. Birleşen değişiklikleri
   ve sonuçları kullanıcıyla incele. Onay gelmeden sonraki özelliğe geçme.

## Uygulama

- TypeScript strict, sınırda şema kontrolü, saf veri dönüşümleri ve küçük UI bileşenleri.
  Her bağımlılığın güncel bir kullanım nedeni olsun. Kullanılmayan kodu kaldır.
- Tasarım işlerinde frontend-design ve design-taste-frontend skill'lerini oku,
  web-design-guidelines ile denetle. Harici skill kaynaklarını ve talimatlarını
  incele. Gerçek içerikle mobil ve masaüstü ekranlarını, klavye kullanımını,
  kontrastı ve azaltılmış hareketi kontrol et.
- Kaynak verisini kod lisansı altında dağıtma. DATA_LICENSE.md dosyasına bak.
