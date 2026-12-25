<!-- Sync Impact Report
Initial adoption 1.0.0 on 2026-12-25. Added five principles, delivery and governance.
Aligned plan and tasks templates and AGENTS.md. Spec template already covers acceptance scenarios.
-->
# SlopRadar Constitution

## Core Principles

### I. Kullanıcı değeri
Her özellik bir kullanıcının listeyi sorgulama, değişimi anlama veya kaynağı
kontrol etme işini kolaylaştırmalı. v1 kapsamını gereksiz altyapıyla genişletme.

### II. Doğrulanmış veri
Yalnızca imzası, kaynağı, şeması ve dosya bütünlüğü doğrulanan sürümleri kabul et.
Hatalarda son doğrulanmış durumu koru. Eksik geçmişi işaretle. Handle ve ID
sayılarını ayrı tut. Sınıflandırmayı kaynağa atfet. Tahminleri ve sahte canlı
veriyi yayımlama.

### III. Gizlilik ve atıf
Kanal sorgularını tarayıcıda işle. Aramaları kaydetme ve telemetri ekleme.
Her listenin kaynağını, lisansını ve dönüşümlerini göster.

### IV. Sade mühendislik
Sorumlulukları ayır. Tekrarlanan iş kurallarını tek yerde tut. Harici girdileri
doğrula. Gerekçesiz any ve gelecekteki ihtiyaçlar için soyutlama ekleme.
Kabul senaryolarını test et. Testi geçirmek için beklentileri zayıflatma.

### V. Erişilebilir tasarım
WCAG 2.2 AA hedefle. Grafikler için metin veya tablo sağla. Durumları renge
bağlama. Açık ve koyu temayı, dar ekranları ve klavye erişimini doğrula.

## Delivery
Astro ile statik yayın ve GitHub Pages kullan. Standart Actions üzerinde
değişmeyen veri için yeniden yayın yapma. Arşivi yayın çıktısından ayır.

## Workflow
AGENTS.md içindeki Spec Kit sırasını izle. Bir özellik için bir numaralı dal ve
aynı adlı spec klasörü kullan. Testten sonra merge, inceleme ve kullanıcı onayı
ile döngüyü tamamla.

## Governance
Plan ve incelemede bu ilkeleri kontrol et. Kural değişikliklerini gerekçesiyle
belgele. Uyumsuz değişiklikte ana, yeni ilkede alt, açıklamada yama sürümünü artır.

**Version**: 1.0.0 | **Ratified**: 2026-12-25 | **Last Amended**: 2026-12-25
