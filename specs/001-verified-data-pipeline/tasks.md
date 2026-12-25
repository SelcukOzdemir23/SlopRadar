# 001 — Doğrulanmış AiSList güncellemesi

Yollar repo köküne göredir. [Model](data-model.md) alanları,
[sözleşme](contracts/update.md) girdi ve çıktıları belirler.

## Phase 1: Setup

- [x] T001 package.json, package-lock.json ve tsconfig.json içinde Node, strict TypeScript, Zod ve Vitest komutlarını kur. .gitignore içine .cache/ ekle.

## Phase 2: Foundational

- [x] T002 [P] tests/fixtures.ts içinde geçici anahtarlarla imzalı örnek yayın üret.
- [x] T003 [P] src/data/verify.ts içinde modeldeki zarf, manifest ve liste şemalarını tanımla.

## Phase 3: User Story 1 — İlk kayıt (P1)

- [x] T004 [US1] tests/verify.test.ts içinde FR-001–003 için geçerli yayın, dört sayaç, ek alan ve ilk kayıt testlerini yaz (SC-001).
- [x] T005 [US1] src/data/verify.ts içinde imza, özgün baytlar, boyut, özet ve grup kurallarını doğrula.
- [x] T006 [US1] src/data/update.ts içinde doğrulanmış tam listeyi kaynak bilgileriyle sakla.
- [x] T007 [US1] scripts/sync.ts içinde sözleşmedeki çıktı ve çıkış kodlarını üret.

Kontrol — Temiz dizinde ilk çalıştırma tek kayıt üretir.

## Phase 4: User Story 2 — Hata yönetimi (P1)

- [x] T008 [US2] tests/errors.test.ts içinde spec sınır durumlarını ilk ve sonraki çalıştırmalarda sına (FR-004, SC-002).
- [x] T009 [US2] src/data/update.ts içinde aktarım hatası, zaman aşımı, geçici dosya temizliği ve atomik değişimi uygula.

Kontrol — Her hata örneğinde eski dosya birebir korunur.

## Phase 5: User Story 3 — Tekrar ve onarım (P2)

- [x] T010 [US3] tests/update.test.ts içinde FR-005 için sağlam, eski, çelişkili, yeni ve bozuk yerel kayıtları sına (SC-003–005).
- [x] T011 [US3] src/data/update.ts içinde yerel imza kontrolü, sürüm kararı ve tek indirmeli onarım ekle.

Kontrol — Sağlam tekrarda sıfır, başarılı onarımda tek liste isteği yapılır.

## Phase 6: Polish

- [x] T012 specs/001-verified-data-pipeline/quickstart.md adımlarını çalıştır ve sonuçları kaydet.

## Dependencies & Execution Order

T001 ardından T002 ve T003 bağımsızdır. US1 → US2 → US3 sırasıyla aynı güncelleme
işlevini genişletir. T012 için üç öykü de tamamlanmalı.

## Implementation Strategy

Önce ilk kaydı uçtan uca çalıştır. Her öykünün testini önce başarısız gör,
sonra ilgili değişikliği yap ve tam paketi çalıştır. Üç öykü birlikte teslim edilir.
