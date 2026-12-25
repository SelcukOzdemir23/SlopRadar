# Feature Specification: Doğrulanmış AiSList güncellemesi

**Feature Branch**: `001-verified-data-pipeline`

**Created**: 2026-12-25

**Status**: Draft

**Input**: Flow üzerinden güncel AiSList sürümünü doğrula ve hatalı güncellemede son geçerli veriyi koru.

## Clarifications

### Session 2026-12-25

- Q: Yerel liste bozulmuşsa aynı sürüm nasıl ele alınır? → A: İmzalı yerel sürüm bilgisi geçerliyse aynı sürüm ve aynı içerik özetiyle yeniden indirip doğrula. Güvenilir sürüm bilgisi kaybolmuşsa hata bildir.

## User Scenarios & Testing

### User Story 1 - İlk güvenilir listeyi edinme (Priority: P1)

Bakım sorumlusu olarak ilk çalıştırmada listenin kaynağını ve sürümünü
görebilmek istiyorum. Böylece sonraki özellikler güvenilir bir başlangıç alır.

**Independent Test**: Kayıt bulunmayan ortamda geçerli bir sürümle başla.

1. **Given** geçerli bir yayın, **When** kontrol biter, **Then** güncel liste,
   sürüm, kaynak değişiklik kimliği, lisans, üretim ve kontrol zamanları saklanır.
2. **Given** aynı kanala ait bir kullanıcı adı ve kimlik, **When** özet üretilir,
   **Then** her biri kendi grubunda bir kez sayılır. Engel ve uyarı grupları ayrıdır.

### User Story 2 - Hatalı yayından korunma (Priority: P1)

Ziyaretçi olarak kaynak erişilemez olduğunda son geçerli sürümün korunmasını istiyorum.

**Independent Test**: Geçerli bir kayıtla başla ve tek bir dosyayı değiştir.

1. **Given** geçersiz veya eksik veri, **When** güncelleme denenir, **Then** işlem
   hata nedenini bildirir ve önceki geçerli kaydın hiçbir parçası değişmez.
2. **Given** hiç kayıt yok, **When** doğrulama başarısız olur, **Then** geçerli
   kayıt oluşturulmaz ve boş liste başarı olarak raporlanmaz.

### User Story 3 - Güncellemeyi yineleme (Priority: P2)

Bakım sorumlusu olarak aynı sürümü tekrar çalıştırdığımda değişmeyen bir
yayın için yeni çıktı üretmek istemiyorum.

**Independent Test**: Aynı sürümü iki kez çalıştır, ardından eski ve yeni sürümleri dene.

1. **Given** sağlam yerel liste ve aynı doğrulanmış sürüm ve içerik özeti, **When** kontrol tekrarlanır,
   **Then** sonuç değişmedi olur ve yeni liste indirilmez.
2. **Given** daha eski bir sürüm veya aynı sürümde farklı içerik özeti,
   **When** kontrol yapılır, **Then** güncelleme reddedilir.
3. **Given** daha yeni geçerli bir sürüm, **When** tüm kontroller tamamlanır,
   **Then** önceki kayıt tek adımda yeni kayıtla değiştirilir.
4. **Given** bozuk yerel liste ve sağlam imzalı sürüm bilgisi, **When** aynı
   sürüm ve özet doğrulanır, **Then** tam listeyi bir kez indir ve yalnızca
   tüm kontroller geçerse değiştir. Onarım başarısızsa bozuk veriyi kullanma.

### Edge Cases

Bilinmeyen imza anahtarı, bozuk imza, yanlış liste, desteklenmeyen biçim,
kesilen bağlantı, boyut veya bütünlük uyuşmazlığı, yinelenen tanımlayıcı,
aynı türde aynı tanımlayıcının iki grupta bulunması, tutarsız toplamlar ve
yarım kalan kayıt işlemi ikinci öyküdeki hata davranışını izler.

## Requirements

### Functional Requirements

- **FR-001** Yalnızca beklenen yayıncının imzasıyla doğrulanan AiSList sürüm bilgisini kullan.
- **FR-002** Tam listenin boyutunu, bütünlüğünü, biçimini, sürümünü ve dört ayrı
  sayacını doğrula. Bilinmeyen ek alanları desteklenen biçimde yok say.
- **FR-003** İlk öyküdeki kaynak bilgilerini, doğrulanmış listeyi ve sayaçları birlikte sakla.
- **FR-004** Hata durumunda mevcut kaydı koru ve başarısız kontrolü bildir.
- **FR-005** Tekrarlı, çelişkili, eski ve yeni sürümleri üçüncü öyküye göre işle.

### Key Entities

- **Yayın bilgisi** — Kaynağın imzaladığı sürüm, dosya özeti ve atıf bilgileri.
- **Doğrulanmış kayıt** — Tam liste, kaynak bilgileri ve doğrulama zamanı.
- **Kontrol sonucu** — Güncellendi, değişmedi veya nedeni belirtilen hata.

## Success Criteria

### Measurable Outcomes

- **SC-001** Geçerli örneklerde dört sayacın tamamı yayımlanan sayılarla eşleşir.
- **SC-002** Her hata örneğinde eski kayıtta değişen bayt sayısı sıfırdır.
  İlk çalıştırmada aynı hatalar sıfır geçerli kayıt üretir.
- **SC-003** Sağlam yerel kayıtla tekrar denemesinde ek tam liste indirme ve kayıt sayısı sıfırdır.
- **SC-004** Geçerli yeni sürüm yalnızca bir kez etkinleşir. Hiçbir eski veya
  çelişkili sürüm etkinleşmez.
- **SC-005** Aynı sürümün başarılı onarımında tek indirme ve tek değişim yapılır.
  Yerel imza doğrulanamıyorsa hiçbir değişim yapılmaz.

## Assumptions

Flow imzalı yayın bilgisi ve tam liste sağlar. İlk özellik yalnızca son geçerli
durumu tutar. Geçmiş arşivi, sürüm farkları, AI Music, arayüz ve Pages yayını
sonraki özelliklerin kapsamındadır.
