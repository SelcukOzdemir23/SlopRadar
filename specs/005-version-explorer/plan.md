# Implementation Plan: Sürümler
## Summary
004 dizinini paylaş. Geriye doğru değişimleri birleştir, aynı duruma dönenleri ele.
## Technical Context
Astro, TypeScript, Vitest ve Chromium. Ek bağımlılık yok.
## Constitution Check
İmzalı değişimlerden türetilen veriler, sorgusuz URL, atıflı dışa aktarım,
klavye erişimi ve mobil kontroller tasarıma dahil.
## Project Structure
src/compare ve src/components/Compare.astro. [Araştırma](research.md),
[model](data-model.md), [sözleşme](contracts/compare.md), [test](quickstart.md).
## Complexity Tracking
Yeni hizmet veya veri isteği gerekmez.
