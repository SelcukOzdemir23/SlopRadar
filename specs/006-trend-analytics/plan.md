# Implementation Plan: Trendler
## Summary
Statik son sürüm grafiği ve tarayıcıda dönem hesabı. Karşılaştırmanın
mevcut tek dizinini yalnızca ayrıntı açıldığında yükle.
## Technical Context
Astro, TypeScript, D3, SVG, Vitest ve Chromium.
## Constitution Check
İmzalı arşiv, ayrı seriler, tarih tahmini yok. Grafiklerin sayısal karşılığı
ve yerel arama korunur. İki dil, iki tema, klavye ve dar ekran denetimi.
## Project Structure
src/dashboard/trends.ts, src/components/Pulse.astro, src/compare ve src/styles.
[Araştırma](research.md), [model](data-model.md), [bağlantı](contracts/link.md), [test](quickstart.md).
## Complexity Tracking
Paket ve hizmet eklenmez.
