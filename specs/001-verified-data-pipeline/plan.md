# Implementation Plan: Doğrulanmış AiSList güncellemesi

**Branch**: `001-verified-data-pipeline` | **Date**: 2026-12-25 | **Spec**: [001](spec.md)

## Summary

İmzalı yayını denetle, yerel sürümle karşılaştır ve gerekirse tam listeyi
doğrulayarak tek işlemde kaydet. Sağlam tekrar, bozulma ve ilk kurulum ayrı
kabul senaryolarıdır.

## Technical Context

- Node.js 24+, TypeScript strict, npm, Linux. Zod çalışma zamanı sınırında
  şema kontrolü sağlar. İmza, özet, ağ ve dosya işlemleri Node içindedir.
- Vitest ile geçici dizin, test anahtarı ve sahte ağ yanıtları kullan.
  Gerçek kaynak verisini testlere ekleme.
- Yaklaşık 100 bin kayıt için tek geçişte küme kontrolü yap.
  Her çalıştırmada bir manifest ve en fazla bir tam liste al.
- Yerel tek yazıcı varsayılır. Zamanlama ve kalıcı arşiv sonraki kapsamdadır.

## Constitution Check

Plan öncesi ve sonrası uygun. FR-001–003 doğrulanmış liste ve kaynak atfını,
FR-004–005 hata halinde korumayı ve tekrarlanabilirliği kapsıyor. SC-001–005
çevrimdışı sınanacak. Kullanıcı sorgusu, arayüz veya yayın yok.

## Project Structure

### Documentation (this feature)

[Araştırma](research.md), [model](data-model.md), [sözleşme](contracts/update.md)
ve [doğrulama](quickstart.md).

### Source Code (repository root)

- src/data/verify.ts — zarf, manifest, içerik ve sayaç kontrolleri.
- src/data/update.ts — yerel kayıt, sürüm kararı, indirme ve atomik yazım.
- scripts/sync.ts — dahili npm komutu ve çıktı.
- tests/ — sentetik imzalı örnekler, hata senaryoları ve dosya kontrolleri.

## Complexity Tracking

İlke istisnası yok. Tek kayıt ve tek veri kaynağı kullanılır.
