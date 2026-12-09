# Plan Update Fitur LeanMode

## Tujuan
Meningkatkan konsistensi pencatatan harian tanpa menambah kompleksitas berlebihan.

## Prioritas 1 (kecil, langsung dampak)
- Streak harian + badge milestone.
- Personal best (berat turun, workout volume, puasa terpanjang).
- Challenge mingguan sederhana (target aktif, workout, puasa).
- Share recap mingguan (gambar/teks).

## Prioritas 2 (visual motivasi)
- Reward visual ringan (badge/coin) dari XP yang sudah ada.
- Toast/celebration saat rekor baru.
- In-app nudge (bukan push) untuk habit yang belum selesai.

## Prioritas 3 (opsional, validasi dulu)
- Komunitas/social feed.
- Battle/kompetisi dengan teman.
- Kostumisasi avatar/room.

## Teknis
- Reuse XP/badge/milestone yang sudah ada.
- Tambah field minimal ke Prisma hanya jika perlu (streak, personalBest).
- Jangan tambah dependency baru.
- Tambah test/assert untuk logic streak/challenge.

## Metrik sukses
- Daily log completion rate naik.
- Streak median naik.
- Retensi 7 hari naik.

## Out of scope
- Payment, marketplace, multi-user penuh, barcode, kalori detail.
