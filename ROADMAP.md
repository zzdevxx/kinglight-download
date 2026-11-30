# Roadmap
Status: AKTIF (P0 sampai P3 selesai pada portal statis HTML/CSS/JS v0.2.0; P4 opsional).

Detail kontrak ada di [docs/RELEASE-CONTRACT.md](docs/RELEASE-CONTRACT.md). Fase P0 sampai P3 telah diimplementasikan untuk rilis v0.2.0.

## P0: Dokumentasi
Tujuan: mengunci ruang lingkup sebelum kode atau aset dibuat.

Keluaran: berkas perencanaan dan kontrak `schemaVersion: 1` dengan status awal `unreleased`, tanpa data rilis palsu.

Gate: pemilik menyetujui portal statis tanpa akun, basis data, server, analitik, dan AI; implementasi statis HTML/CSS/JS dan lisensi MIT ditetapkan; tidak ada aset visual atau biner tiruan.

Status: selesai.

## P1: Scaffold portal
Tujuan: membuat situs statis minimal.

Keluaran: portal statis HTML, CSS, dan JavaScript tanpa dependensi npm, halaman `index.html` dengan keadaan `loading`, `unreleased`, `invalid`, `error`, dan `available`, serta halaman `privacy.html`, `terms.html`, dan `data-deletion.html`. Arah visual mengikuti `DESIGN.md` (tema konsol biru gelap).

Gate: pilihan stack HTML/CSS/JS statis tercatat, tidak ada tautan ke halaman yang belum ada, tidak ada angka atau klaim tanpa sumber, tampilan responsif 320 px sampai 1920 px terverifikasi.

Status: selesai.

## P2: Uji kontrak rilis
Tujuan: memastikan portal hanya menampilkan data yang sah.

Keluaran: fixture `unreleased` tanpa artefak, fixture `available` untuk pengujian lokal, pemeriksaan field wajib dan tipe data, penolakan snapshot tidak valid, pemeriksaan canonical/hub/ekosistem, serta pemeriksaan versi tunggal di tampilan (`tests/release-contract.test.js`).

Gate: semua pengujian `node --test` lulus, snapshot tidak valid ditolak sebelum publish, tidak ada installer biner di Git.

Status: selesai (31 pengujian lulus).

## P3: Rilis nyata dan deploy
Tujuan: menerbitkan rilis Kinglight yang diakui portal.

Keluaran: versi dari satu sumber, aset GitHub Release kekal (`v0.2.0`), snapshot `release.json` dari rilis terverifikasi, screenshot asli `1440x810`, dan deploy ke GitHub Pages.

Gate: aset selesai diunggah sebelum snapshot, ukuran dan hash diukur dari aset yang dipublikasikan, pemeriksaan tautan lulus, commit portal menjadi langkah publish terakhir, tidak ada perubahan proyek lain.

Status: selesai pada rilis v0.2.0.

## P4: Pengerasan rilis
Tujuan: memperkuat rilis tanpa layanan tambahan yang tidak dibutuhkan.

Keluaran yang mungkin: penandatanganan dengan sertifikat nyata, opsi pembaruan native bila diaktifkan dengan Minisign, pemeriksaan otomatis kecocokan hash, dan prosedur rotasi bila sertifikat dipakai.

Gate: tidak ada sertifikat palsu, hash contoh sebagai bukti rilis, klaim kepatuhan, protokol Cosign khusus, PKI buatan, atau layanan berbayar. Sinkronisasi tiga remote diverifikasi dengan commit sama. Kegagalan satu remote dihentikan dan dilaporkan tanpa push paksa.

Status: opsional / menunggu kebutuhan rilis mendatang.
