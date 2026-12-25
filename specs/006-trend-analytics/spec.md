# Feature Specification: Sürüm trendleri

**Branch**: 006-trend-analytics | 2026-12-25

## User Scenarios & Testing
### US1 — Son sürüm (P1)
Ziyaretçi kanal sorgusunun yanında son sürümün engel listesindeki kullanıcı
adı ekleme ve çıkarma sayılarını görüp karşılaştırmayı açar.
### US2 — Dönemi incele (P1)
Son 10, 20 veya tüm kesintisiz sürümler için dört seriden birini seçer.
Grafik, dönem farkı ve en büyük net artış ve azalış birlikte güncellenir.
### US3 — Hareketin kaynağını bul (P1)
En büyük artış veya azalış bağlantısı o iki sürüm arasında seçili listeye
giren veya listeden çıkan kayıtları açar. Liste değiştirenler dahil edilir.

### Edge Cases
Eşitlikte en yeni sürüm kazanır. Boşluk üzerinden hesap yapılmaz. Eksik
geçiş, sıfır hareket ve tek sürüm ayırt edilir. İlk nokta dönem başlangıcıdır.

## Requirements
### Functional Requirements
- FR-001 Son sürüm özetiyle sorguyu masaüstü ve mobilde birlikte sun.
- FR-002 Sayıları ve uçları yalnızca seçilen dönemden hesapla.
- FR-003 Bağlantı seri, yön ve sürüm çiftini taşısın. İki dil ve temayı koru.

### Key Entities
Dönem, kullanıcı adı veya kimlik serisi, net fark, yönlü liste geçişi.

## Success Criteria
- SC-001 Son toplam eksi ilk toplam dönem farkına eşit.
- SC-002 Her uç bağlantısında sonuç sayısı ilgili ekleme veya çıkarma sayısına eşit.
- SC-003 Klavye ile dönem seçilir. Mobilde yatay taşma olmaz.

## Assumptions
Takvim günü ve YouTube genelindeki yaygınlık ölçülmez.
