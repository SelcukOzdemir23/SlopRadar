# Implementation Plan: Sürüm arşivi

**Branch**: 002-version-archive | [Spec](spec.md) | 2026-12-25

## Summary

001 senkronizasyonunu geçici kopyada çalıştır. Yeni listeyi ve ardışık
geçişleri doğrula, istatistikleri üret ve data dalında tek commit yayımla.

## Technical Context

Node 24+, TypeScript strict, Zod, yerleşik zlib ve Vitest. Standart Linux
Actions çalıştırıcısı, günlük veya elle tetikleme, tek eşzamanlı yazıcı.
En fazla dört geçiş kümesi ve bir önceki doğrulanmış liste bellekte tutulur.

## Constitution Check

Tasarım öncesi ve sonrası uygun. Kaynak atfı, hata halinde yayını durdurma,
ayrı sayaçlar ve eksik geçmiş işaretleri zorunlu. UI ve kullanıcı girdisi yok.

## Project Structure

[Kararlar](research.md), [model](data-model.md), [sözleşme](contracts/archive.md),
[kontrol](quickstart.md). src/data/history.ts geçişleri doğrular,
src/data/archive.ts kayıtları yönetir. scripts/archive.ts yerel giriş,
.github/workflows/archive.yml tek yayın noktasıdır.

## Complexity Tracking

Yeni paket veya veritabanı yok. Önceki tam kayıtlar Git geçmişindedir.
