# 001 — Veri modeli

| Nesne | Gerekli alanlar | Kural |
|---|---|---|
| Zarf | key_id, payload, sig | Tanınan anahtar ve geçerli imza |
| Manifest | schema, list, version, generated_at, snapshot, counts, source | Şema 1, aislist, pozitif güvenli tamsayı sürüm, geçerli UTC zamanı |
| Snapshot tanımı | path, bytes, sha256 | Sürüme ait sabit yol, pozitif boyut, 64 küçük hex karakter |
| Kaynak | name, homepage, repo, commit, license | AiSList, bağlantılar, Git kimliği, CC BY-NC 4.0 |
| Liste | schema, list, version, block, warn | Manifest ile tutarlı |
| Grup | handles, ids | Tekil diziler, aynı türde gruplar arası kesişim yok |
| Yerel durum | envelope, snapshotBase64, verifiedAt | İmzalı zarf, tam liste baytları ve doğrulama zamanı |

Dört sayaç block_handles, block_ids, warn_handles ve warn_ids için ayrı uzunluk
kontrolü yapılır. Kimlikler UC ve 22 URL güvenli karakter içerir. Kullanıcı
adlarını kaynak biçiminde koru. Yeni alanları yok say.

Dosya yoksa ilk kurulum yapılır. Geçerli yerel manifest sürüm tabanını belirler.
Sağlam kayıt aynı sürümde korunur. Liste bozuksa aynı özetle onarılabilir.
Daha yeni geçerli sürüm iki durumda da kabul edilir. Geçersiz yerel zarf,
eski sürüm ve aynı sürümde farklı özet hata üretir.
