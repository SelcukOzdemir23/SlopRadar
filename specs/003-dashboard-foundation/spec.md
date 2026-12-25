# Feature Specification: Listeye genel bakış

**Branch**: 003-dashboard-foundation | 2026-12-25

## User Scenarios & Testing

### US1 — Son sürümü incele (P1)
Ziyaretçi sayfayı açınca listeyi, son yayın tarihini, kullanıcı adı sayısını
ve son sürümün ekleme, çıkarma ve net değişimini görür. Uyarı ve engel
listeleriyle kullanıcı adı ve kanal kimliği arasında seçim yapabilir.

### US2 — Eğilimi keşfet (P1)
Ziyaretçi grafikte bir sürümü seçince ona ait toplam ve değişimler görünür.
Aynı değerler klavye ve tabloyla bulunabilir. Kopuk sürümler birleştirilmez.

### US3 — Paylaş ve doğrula (P1)
Ziyaretçi Pages adresini telefonda açar, Türkçe ve İngilizce içerik arasında
geçer, temayı değiştirir ve kaynak ile lisans bağlantılarını izler.

### Edge Cases
Tarihsiz sürümde tarih uydurma. İlk kayıtta veya boşlukta farkı bilinmiyor
olarak göster. Hatalı veya eksik kaynakla eski yayını değiştirme.

## Requirements
### Functional Requirements
- FR-001 Dört seriyi ayrı sun. İlk görünüm engel listesindeki kullanıcı adlarıdır.
- FR-002 Grafiği ve tabloyu aynı kaynaktan üret. Kullanıcı seçimiyle güncelle.
- FR-003 İki dil, iki tema, klavye erişimi ve kaynak atfı sağla.
- FR-004 Kod ve doğrulanmış arşiv değiştiğinde statik siteyi yayımla.

### Key Entities
Sürüm, seri, arşivdeki geçiş ve yerelleştirilmiş gösterim.

## Success Criteria
- SC-001 Dört seri de arşivle birebir eşleşir.
- SC-002 Bilinmeyen tarih veya boşluktan türetilen sıfır değer yok.
- SC-003 360 ve 1440 pikselde sayfa taşmaz. Klavye ile seçim çalışır.
- SC-004 Canlı iki sayfa HTTP 200 döner. Ham kanal listesi indirilmez.

## Assumptions
Kanal arama, iki sürümü karşılaştırma ve AI Music sonraki kapsamda.
