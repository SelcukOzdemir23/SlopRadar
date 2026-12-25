# Feature Specification: AiSList sürüm arşivi

**Feature Branch**: `002-version-archive` | **Created**: 2026-12-25

## User Scenarios & Testing

### User Story 1 - Geçmişi başlat (P1)

Bakım sorumlusu doğrulanmış listeyi ayrı data dalına kaydeder.
Boş bir arşivle bağımsız sınanır.

1. Geçerli sürüm ve kesintisiz geçmiş varsa her sürümün dört ayrı sayacı,
   her geçişin ekleme ve çıkarma sayıları kaydedilir.
2. Önceki sürümün tarihi bilinmiyorsa tarih boş kalır. En eski kaydın bilinmeyen değişimi sıfır gösterilmez.
3. Kaynak, lisans ve dönüşümler arşivle birlikte bulunur.

### User Story 2 - Yeni sürümü ekle (P1)

Bakım sorumlusu kayıtları tekrar yazmadan ilerler. Mevcut bir arşivle sınanır.

1. Aynı sağlam sürümde yeni veri indirilmez (sürüm kontrolü hariç), commit oluşmaz.
2. Yeni sürüm gelince eski geçmiş korunur. Arada erişilemeyen sürümler varsa boşluk açıkça gösterilir.
3. Önceki sürümle bağlantı kurulabiliyorsa geriye hesaplanan üyelikler eski kayıtla eşleşmelidir.

### User Story 3 - Hatalı güncellemeyi durdur (P1)

Bozuk geçiş veya kesilmiş aktarımda kullanıcı son geçerli arşivi görür.
Tek dosyası değiştirilmiş yayınla sınanır.

1. İmza, dosya, sürüm sırası, üyelik veya aktarım hatasında yeni arşiv yayımlanmaz.
2. Daha eski sürüm veya aynı sürümde farklı liste reddedilir.

### Edge Cases

İlk sürümde geçmiş olmayabilir. Kaynak penceresinin dışındaki eksik geçiş
boşluk oluşturur. Kaynağın sunduğu dosyanın indirilememesi hatadır.

## Requirements

### Functional Requirements

- FR-001 Doğrulanmış listeyi ve erişilebilir geçişleri kaynak atfıyla sakla.
- FR-002 Engel ve uyarı için kullanıcı adlarıyla kimlikleri ayrı say. Eklenen,
  çıkarılan ve net değişimi sürüme bağla.
- FR-003 Tekrarları atla, önceki sürümleri koru ve boşlukları işaretle.
- FR-004 Hatalı veriyi yayımlama. Günlük ve elle güncellemeyi destekle.

### Key Entities

Yayın, sürüm özeti, iki ardışık sürümün geçişi ve eksik geçiş aralığı.

## Success Criteria

### Measurable Outcomes

- SC-001 Her geçişte dört grupta da önceki sayı + ekleme − çıkarma = sonraki sayı.
- SC-002 Sağlam tekrarda sıfır yeni dosya ve commit.
- SC-003 Hatalı çalıştırmada uzak arşivde sıfır değişiklik.
- SC-004 Her kopukluk için bir açık aralık. Bilinmeyen tarihlerde sıfır tahmin.

## Assumptions

Yalnızca AiSList. Kanal sorgusu, görselleştirme, müzik ve Pages kapsam dışı.
