# Feature Specification: Kanal sorgulama

**Branch**: 004-channel-explorer | 2026-12-25

## User Scenarios & Testing
### US1 — Kanalını kontrol et (P1)
Ziyaretçi @ad, kanal kimliği veya YouTube kanal bağlantısı girince tam eşleşen
tanımlayıcının güncel AiSList durumu ile sürümünü görür. Video bağlantısında
düzeltme önerisi, ağ hatasında tekrar deneme alır.

### US2 — Durum geçmişini oku (P1)
Kayıt silinmişse son listede bulunmadığı ve önceki değişim görünür.
Kapsama başlangıcındaki üyelik ilk eklenme gibi sunulmaz.

### US3 — Örneği dene (P2)
Bağlantısı olmayan ziyaretçi arşivden bir örnekle sonuç ekranına ulaşabilir.

### Edge Cases
Benzer adlar, geçersiz kodlama ve farklı siteler eşleşmez. Boşluktan önceki
geçmiş kapsam dışıdır. Bir kaydın yokluğu kanal hakkında güvence vermez.

## Requirements
### Functional Requirements
- FR-001 Girdiyi doğrula, yalnızca tam tanımlayıcıyı cihazda ara.
- FR-002 Son doğrulanmış kesintisiz aralığı ve durum değişimlerini göster.
- FR-003 İki dilde örnek, temizleme, hata ve yükleme durumları sun.

### Key Entities
Tanımlayıcı, liste durumu, geçiş ve kapsanan sürüm aralığı.

## Success Criteria
- SC-001 Arama metni hiçbir ağ isteğine veya kalıcı depoya girmez.
- SC-002 Ekleme, çıkarma ve liste değiştirme örnekleri doğru sürümde görünür.
- SC-003 360 ve 1440 pikselde form ve sonuçlar klavyeyle kullanılabilir.

## Assumptions
Kanal adı ve ID ilişkilendirilmez. İçerik sınıflandırması yapılmaz.
