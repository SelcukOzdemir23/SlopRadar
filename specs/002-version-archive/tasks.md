# 002 — Arşiv görevleri

## Setup ve ortak temel

- [x] T001 package.json içinde archive komutunu tanımla.
- [x] T002 src/data/verify.ts ve src/data/update.ts içinde doğrulama ve indirme işlevlerini paylaş.

## US1 — Başlangıç

- [x] T003 [US1] tests/archive.test.ts içinde imzalı geçiş, sayaç ve atıf testi yaz (FR-001–002, SC-001).
- [x] T004 [US1] src/data/history.ts içinde geriye doğru küme işlemlerini uygula.
- [x] T005 [US1] src/data/archive.ts ve scripts/archive.ts ile ilk arşivi ve DATA_LICENSE.md kopyasını üret.

## US2 — İlerleme

- [x] T006 [US2] tests/archive.test.ts içinde tekrar, bağlantı ve boşlukları sına (FR-003, SC-002, SC-004).
- [x] T007 [US2] src/data/archive.ts içinde eski geçmişi koru ve yeni satırları ekle.

## US3 — Hata ve yayın

- [x] T008 [US3] tests/archive.test.ts içinde bozuk veya eksik yanıtları ve sürüm gerilemesini sına (FR-004, SC-003).
- [x] T009 [US3] .github/workflows/archive.yml içinde başarılı güncellemeyi data dalına gönder.

## Son kontrol

- [x] T010 README.md ve specs/002-version-archive/quickstart.md içinde kullanım ve doğrulama sonuçlarını belgele.

T001 ve T002 bağımsızdır. Öyküleri sırayla, testleri uygulamadan önce çalıştır.
