# Feature Specification: Sürümleri karşılaştır

**Branch**: 005-version-explorer | 2026-12-25

## User Scenarios & Testing
### US1 — Değişiklikleri keşfet (P1)
Özetten son iki sürümün farkını açan ziyaretçi eklenen, çıkarılan ve liste
değiştiren kayıtları ayrı görür. Başlangıç ve bitişi değiştirince yalnızca
iki uçta durumu farklı kayıtlar kalır.

### US2 — Kaydı incele (P1)
Ziyaretçi kullanıcı adı veya kimlik serisi seçer, değişim türüne ve metne göre
süzüp geçmişi yerel olarak açar. Arama metni cihazda kalır.

### US3 — Paylaş (P2)
Sürüm aralığı, seri ve değişim filtresi bağlantıyla paylaşılır. Ziyaretçi
süzülmüş sonuçları atıflı CSV veya JSON olarak indirebilir.

### Edge Cases
Kopuk aralıkta sonuç üretme. Desteklenmeyen bağlantıyı açıkla. Aynı duruma
dönen kayıtlar sayılmaz. Boş sonuç ve bağlantı hatası ayırt edilir.

## Requirements
### Functional Requirements
- FR-001 İki farklı sürümü son kesintisiz aralıkta karşılaştır.
- FR-002 Erişilebilir, iki dilli liste ve yerel ayrıntı sun.
- FR-003 Filtrelenmiş çıktı ve sorguyu içermeyen bağlantı üret.

### Key Entities
Aralık, tanımlayıcı türü, başlangıç ve bitiş durumu, değişim türü.

## Success Criteria
- SC-001 Her tanımlayıcı en fazla bir satırdır. İki yönlü geçişler doğru sayılır.
- SC-002 360 ve 1440 pikselde klavye ve iki tema çalışır. Arama ağda yoktur.
- SC-003 Paylaşılan aralık yeniden açılır. İndirilen kayıt sayısı filtreye eşittir.

## Assumptions
Aynı kişinin farklı adları eşleştirilmez. Karşılaştırma AiSList kapsamındadır.
