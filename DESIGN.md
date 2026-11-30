# Arah desain kinglight-download

Status: portal rilis live pada 2026-11-26 dengan tema konsol biru gelap (dark blue) yang diselaraskan dengan mixer lighting King Kong 256A dan aplikasi desktop Kinglight.

## Design Read

Portal unduhan aplikasi desktop untuk operator pencahayaan, memakai bahasa visual instrumen konsol Kinglight dan King Kong 256A: kanvas panggung hitam pekat (`#040814`), panel konsol royal navy (`#091b56` dan `#06123c`), garis batas instrumen biru presisi (`#4d70c9`), teks terang dingin (`#f1f5ff`), aksen tombol aktif sky blue (`#6e9df8`), tombol taktil silver-white (`#e8ecf4`), serta indikator fokus kuning amber (`#f0c35a`). Pengunjung langsung melihat identitas produk, tangkapan layar asli simulator, lalu panel rilis tervalidasi tanpa elemen pemasaran yang bertele-tele.

Dial: `DESIGN_VARIANCE 8` (komposisi asimetris), `MOTION_INTENSITY 2` (umpan balik kontrol saja), `VISUAL_DENSITY 5` (padat untuk metadata rilis dan artefak, bebas dekorasi berlebih).

Arahan ini menggantikan tema kertas terang dan vermilion sebelumnya sesuai keputusan pemilik agar portal web seragam dengan tampilan konsol King Kong 256A dan aplikasi desktop Kinglight.

## Override terhadap panduan komponen

`.needmcp/state.json` mencatat `blueprint-technical` sebagai dasar disiplin komponen: kontrol bersudut tajam, fokus keyboard kontras tinggi, `active` scale `0.98`, dan `disabled` opacity `0.5`. Palet warna mengikuti identitas konsol biru gelap King Kong 256A dan Kinglight. Tidak ada orb berpendar ungu/biru, tidak ada glassmorphism bertumpuk, tidak ada tombol pil `rounded-full` pada CTA persegi panjang, dan tidak ada perangkat keras tiruan di sekitar tangkapan layar.

## Sistem visual

| Peran | Token | Nilai | Rasio kontras & fungsi |
|---|---|---|---|
| Kanvas panggung | `--bg` | `#040814` | Latar belakang utama menyerupai area panggung gelap aplikasi Kinglight. |
| Permukaan panggung terangkat | `--bg-elevated` | `#07112e` | Kartu spesifikasi persyaratan dan permukaan sekunder. |
| Panel konsol utama | `--console` | `#091b56` | Royal navy utama dari panel konsol Kinglight / King Kong 256A. |
| Panel konsol dalam | `--console-deep` | `#06123c` | Header sticky, footer, status bar, blok `code`, dan baris artefak. |
| Permukaan tombol sekunder | `--console-soft` | `#0f2775` | Tombol kontrol konsol sekunder (`12.28:1` untuk `#f1f5ff`). |
| Garis pemisah | `--line` | `#233c82` | Garis pemisah `1px` antarbagian dan daftar. |
| Garis batas instrumen | `--line-strong` | `#4d70c9` | Border kontrol dan panel (`3.44:1` pada `--console`, `4.26:1` pada `--bg`). |
| Tinta utama | `--ink` | `#f1f5ff` | Judul dan teks utama (`18.33:1` pada `--bg`, `14.77:1` pada `--console`). |
| Tinta sekunder | `--ink-2` | `#c1d0f5` | Paragraf dan label nav (`12.96:1` pada `--bg`, `10.45:1` pada `--console`). |
| Tinta redup | `--ink-3` | `#8fa6df` | Label metadata `dt` dan `figcaption` (`8.27:1` pada `--bg`, `6.67:1` pada `--console`). |
| Aksen tombol aktif | `--accent` | `#6e9df8` | Tautan, wordmark `light`, dan tombol utama (`7.47:1` pada `--bg`). |
| Aksen hover | `--accent-hover` | `#8cb2fb` | Keadaan hover aksen dan tombol utama (`8.52:1` dengan `--accent-ink`). |
| Tinta tombol utama | `--accent-ink` | `#071338` | Teks di atas `--accent` (`6.76:1`). |
| Tombol taktil silver | `--key-face` | `#e8ecf4` | Lencana nomor langkah konsol (`15.10:1` dengan `--key-ink: #0b1536`). |
| Indikator siap | `--ok` | `#34d399` | Status rilis `available` dan feedback salin SHA-256 (`8.39:1` pada `--console`). |
| Indikator fokus / muat | `--amber` | `#f0c35a` | Outline `focus-visible` `2px` dan status `loading` (`9.72:1` pada `--console`). |
| Indikator gagal | `--danger` / `--danger-text` | `#ef4444` / `#fca5a5` | Border dan teks status `error` / `invalid` di atas `--danger-surface: #250b18`. |

Tipografi display memakai Barlow Condensed Bold yang disimpan lokal di `assets/fonts/BarlowCondensed-Bold.ttf` dengan lisensi SIL Open Font License 1.1 di `assets/fonts/OFL.txt`. Tidak ada permintaan font eksternal. Judul produk memakai `letter-spacing: -0.04em`. Teks tubuh memakai font sistem Windows, dan seluruh angka teknis, ukuran berkas, tanggal rilis, serta hash memakai `font-variant-numeric: tabular-nums`.

Radius konsol: `3px` untuk kontrol dan tombol (`--radius-control`), `6px` untuk panel rilis, kartu persyaratan, dan bingkai tangkapan layar (`--radius-panel` dan `--radius-frame`). Garis batas `1px`, kecuali garis indikator atas header (`2px` `--accent`) dan garis status atas panel rilis (`3px`).

## Susunan halaman

1. Header sticky solid (`--console-deep`) dengan aksen atas `2px`, wordmark `KL Kinglight`, dan tautan navigasi.
2. Hero asimetris: kiri memuat kicker, display `KINGLIGHT`, ringkasan fungsi, pembaca status `#hero-status`, dan aksi `#hero-actions`; kanan memuat tangkapan layar asli `./assets/simulator.webp` dalam `.screenshot-frame`.
3. Panel rilis `#release`: menampilkan status (`loading`, `available`, `unreleased`, `invalid`, `error`), ringkasan versi, tombol unduhan installer `.exe` dan portable `.zip`, daftar artefak, serta `<details>` tertutup untuk metadata commit dan verifikasi SHA-256.
4. Alur kerja tiga langkah dengan lencana angka bergaya tombol taktil konsol (`1`, `2`, `3`).
5. Daftar persyaratan dua kolom dengan blok spesifikasi bernuansa instrumen.
6. Sumber repositori dan footer konsol di tiga halaman pendukung (`privacy.html`, `terms.html`, `data-deletion.html`), seluruhnya memakai `<meta name="color-scheme" content="dark">` dan `site.css?design=remake`.

## Interaksi dan kondisi

Semua tautan, tombol, dan `summary` memenuhi kontrak lima keadaan: `default`, `hover`, `focus-visible` (`outline: 2px solid var(--amber); outline-offset: 2px`), `active` (`scale(0.98)`), dan `disabled` (`opacity: 0.5`). Target sentuh minimal `44px`; tombol aksi utama `48px`. `prefers-reduced-motion: reduce` menonaktifkan transisi, smooth scroll, dan transformasi tekan.

## Aset visual

`favicon.svg` memakai ikon `KL` konsol biru gelap (`#06123c` dasar, `#091b56` panel, `#4d70c9` bezel, `K` `#f1f5ff`, dan `L` `#6e9df8`). `assets/simulator.webp` tetap menggunakan tangkapan layar asli simulator Kinglight tanpa bingkai perangkat keras tiruan.
