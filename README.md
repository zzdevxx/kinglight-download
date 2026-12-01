# kinglight-download

[![Live](https://img.shields.io/badge/live-zzdree.my.id%2Fkinglight-FF6200?style=flat-square)](https://zzdree.my.id/kinglight/)
[![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-live-181717?style=flat-square&logo=github)](https://zzdevxx.github.io/kinglight-download/)
[![Version](https://img.shields.io/badge/release-v0.2.0-16a34a?style=flat-square)](https://github.com/zzdevxx/kinglight/releases/latest)
[![Tests](https://img.shields.io/badge/node_--test-31_passing-brightgreen?style=flat-square&logo=nodedotjs&logoColor=white)](tests/release-contract.test.js)
[![License](https://img.shields.io/badge/license-MIT-success?style=flat-square)](LICENSE)

Status: portal v0.2.0 live di GitHub Pages. Snapshot dan tautan aset cocok dengan rilis GitHub yang terverifikasi.

Portal statis untuk halaman unduhan Kinglight. Halaman utama menampilkan tangkapan layar simulator, tombol unduhan dari metadata rilis, rincian dan SHA-256 yang dapat disalin, alur kerja, persyaratan, serta tautan ke sumber resmi. Tiga halaman pendukung tersedia untuk privasi, ketentuan, dan penghapusan data lokal.

Tautan kanonik:

- Portal kanonik: https://zzdree.my.id/kinglight/
- Portal GitHub Pages: https://zzdevxx.github.io/kinglight-download/
- Sumber portal: https://github.com/zzdevxx/kinglight-download
- Desktop: https://github.com/zzdevxx/kinglight

## Menjalankan lokal

Tidak ada dependensi npm. Dari direktori repo:

```sh
python -m http.server 4174 --bind 127.0.0.1
node --test
```

Buka `http://127.0.0.1:4174/`. Port 4174 dipakai agar tidak bentrok dengan layanan lain di workspace.

## Struktur

- `index.html`: halaman utama dengan canonical URL `https://zzdree.my.id/kinglight/`, hero asimetris, screenshot `1440x810`, unduhan, alur kerja, persyaratan, sumber, tautan hub `zzdree.my.id/home`, dan footer lintas ekosistem.
- `site.css`: tema konsol biru gelap (`#040814` kanvas panggung, `#091b56` / `#06123c` panel konsol, `#6e9df8` aksen, `#f0c35a` fokus amber `2 px`), radius `6 px` untuk panel dan bingkai serta `3 px` untuk kontrol, font display lokal, lima state kontrol, tata letak responsif 320 px sampai 1920 px, dan reduced motion.
- `site.js`: validator kontrak rilis, pemilih artefak, render status, hero CTA, copy hash, dan fallback screenshot.
- `privacy.html`, `terms.html`, `data-deletion.html`: hukum dan batas data lokal dengan tema konsol biru gelap, navigasi hub, dan footer lintas ekosistem yang sama.
- `release.json`: snapshot v0.2.0 yang dibuat setelah ukuran dan hash aset GitHub Release diverifikasi.
- `assets/simulator.webp`: screenshot 1440x810 dari executable portable v0.2.0 yang benar-benar dijalankan.
- `assets/fonts/`: Barlow Condensed Bold dari Google Fonts beserta `OFL.txt` dan `SOURCE.md`.
- `tests/release-contract.test.js`: uji kontrak, metadata rilis, pemilih artefak, dan semantik halaman.
- `docs/RELEASE-CONTRACT.md`: kontrak snapshot rilis.
- `DESIGN.md`, `HANDOFF.md`, `DOCUMENTATION.md`: status implementasi dan arah desain terkini.

## Rilis dan unduhan

Portal membaca `release.json` lewat `fetch('./release.json')` lalu memvalidasi schema dan URL resmi sebelum menampilkan tautan. Versi, tanggal, ukuran, hash, dan nama berkas tidak ditulis manual di HTML, CSS, atau JavaScript.

Bila snapshot `available`, hero memakai `.exe` sebagai "Unduh untuk Windows" dan menampilkan "Versi portable" bila artefak `.zip` tersedia. Status `loading`, `unreleased`, `invalid`, dan `error` tidak memasang tautan biner. Artefak tetap berada di GitHub Release Kinglight. Installer biner tidak masuk Git portal.

Kinglight pada Windows memerlukan Microsoft Edge WebView2 Runtime. Jaringan hanya diperlukan bila ingin mengirim Art-Net ke lampu fisik.

Tautan CSS dan JavaScript memakai `?design=remake` sebagai cache key stabil. Ini bukan nomor versi aplikasi dan tidak menggantikan validasi URL rilis.

## Aset visual

`index.html` merujuk screenshot asli 1440x810 di `assets/simulator.webp`, diambil dari aplikasi portable yang dijalankan. Bila gambar gagal dimuat, halaman menampilkan `Pratinjau belum dapat ditampilkan. Coba muat ulang halaman.`. Aturan `[hidden]` global memastikan gambar rusak dan fallback tidak tampil bersamaan.

Tidak ada gambar yang dihasilkan, video yang disalin, logo baru, antarmuka konsol tiruan, atau tangkapan layar tiruan dari sesi ini. Bingkai screenshot memakai border `1 px` (`--line-strong`), radius `6 px`, dan bayangan gelap.

Font display disimpan lokal. Tidak ada permintaan font ke pihak ketiga saat halaman dibuka. Lisensi font berada di `assets/fonts/OFL.txt`.

## Batasan

Portal tidak memiliki akun, basis data, server aplikasi, analitik, AI, atau backend penghapusan data. Browser tidak mengirim UDP Art-Net 6454 mentah. Konfigurasi jaringan dan fixture menjadi tanggung jawab operator.

Sinkronisasi tiga remote hanya menyamakan ref Git. Remote: `origin`, `codeberg`, `github`. Aset GitHub Release dan halaman deploy tidak ikut tersalin otomatis. Push paksa, mirror, reset, dan rewrite riwayat dilarang.

## Verifikasi

```sh
node --test
git status --short --branch
```

Hasil lokal terakhir: 31 pengujian `node --test` lulus, 0 gagal, serta pemeriksaan `check-anti-slop.js --strict` lulus (0 error, 0 warning). Render browser sebelumnya pada 320, 375, 768, 1024, 1440, dan 1920 px tidak menunjukkan overflow horizontal; kontrol terkecil 44 px. Uji state gambar sukses dan gagal menunjukkan hanya satu visual yang tampil. Console browser tidak memuat error setelah rute asli dan fixture disiapkan.

Rilis aplikasi v0.2.0 tersedia di GitHub dan portal live di GitHub Pages. `node ../kinglight/scripts/verify-portal.mjs` memeriksa halaman, snapshot, ukuran, dan hash aset.
