# Arşiv modeli

- latest.json, 001'in imzalı zarf ve tam liste içeren son kaydıdır.
- history.json sürüm sıralı satırlar içerir. version, generatedAt (UTC veya null),
  counts, changes ve gapAfterVersion alanları bulunur. Boşluk varsa
  gapAfterVersion önceki bilinen sürümü belirtir. İlk satırda ve boşluk
  sonrasında changes null olur.
- counts ve changes aynı dört anahtarı kullanır. block_handles, block_ids,
  warn_handles ve warn_ids. Her değişimde added, removed, net bulunur.
- releases/N.json imzalı zarfı, deltas/N.json.gz hedefi N olan özgün
  baytları gzip içinde tutar. Bir geçişin kaynağı onu içeren imzalı zarftır.
- DATA_LICENSE.md kaynak ve dönüşüm bilgisini taşır.
