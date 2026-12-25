# Implementation Plan: Kanal sorgulama
## Summary
Astro derlemesinde son imzalı liste ve doğrulanmış değişimlerden tek statik
dizin üret. Geçerli ilk aramada indir, bu sayfa açıkken bellekte tut.
## Technical Context
Node, Astro, TypeScript, Vitest ve Chromium. Yeni bağımlılık yok.
## Constitution Check
Girdi tarayıcıdan çıkmaz. Arşiv boşluğu sınırdır. Liste atfı ve lisans
dizinde ve sayfada korunur. İki tema ve iki dil test edilir.
## Project Structure
src/explorer saf arama ve derleme, src/components/Explorer.astro form,
src/pages/channels.json.ts çıktı. [Model](data-model.md), [sözleşme](contracts/index.md),
[kararlar](research.md), [test](quickstart.md).
## Complexity Tracking
Yeni servis yok.
