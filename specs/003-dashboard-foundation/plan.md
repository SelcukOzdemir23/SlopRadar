# Implementation Plan: Genel bakış
## Summary
Astro statik sayfaları üretir. Sayfaya yalnızca özetler girer. Etkileşimi küçük
bir TypeScript modülü yönetir. [Spec](spec.md) ve [tasarım](../../DESIGN.md).
## Technical Context
Node 24+, Astro, yerel fontlar, SVG, D3 ölçekleri, CSS, Vitest ve Chromium.
## Constitution Check
Kaynak kontrolü, atıf, gizlilik, klavye, kontrast ve iki tema zorunlu. Tasarım
öncesi ve sonrası uygun. Kullanıcı verisi dışarı gönderilmez.
## Project Structure
src/pages, src/components, src/styles, src/dashboard. [Araştırma](research.md),
[model](data-model.md), [yayın](contracts/pages.md), [kontrol](quickstart.md).
## Complexity Tracking
Ek sunucu veya istemci framework'ü yok.
