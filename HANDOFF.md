# HANDOFF

Status: snapshot portal menunjuk rilis v0.3.1 dari aset GitHub Release yang terverifikasi. Screenshot portal diganti dengan tangkapan konsol penuh v0.3.1 berukuran 1440x810. Halaman live mengikuti deploy GitHub Pages setelah commit ini tersinkron.

## Yang sudah dikerjakan

- `index.html`: hero asimetris, nama produk dengan tracking `-0.04em`, `<link rel="canonical" href="https://zzdree.my.id/kinglight/">`, screenshot asli `1440x810`, status rilis, hero CTA dari snapshot tervalidasi (`btn--quiet` / `btn--primary`), alur kerja tiga langkah, persyaratan, sumber, tautan hub `https://zzdree.my.id/home`, dan footer hukum serta lintas ekosistem (`home`, `banklycs/`, `zzluxora/`).
- `site.css`: tema konsol biru gelap (`#040814` kanvas panggung, `#091b56` / `#06123c` panel konsol royal navy, `#6e9df8` aksen sky blue, `#e8ecf4` tombol taktil silver, `#f1f5ff` tinta utama), Barlow Condensed Bold self-hosted, radius panel dan bingkai `6 px` serta kontrol `3 px`, kontrol `44 px` dan `48 px`, focus ring amber `2 px` (`#f0c35a`), active `scale(0.98)`, disabled `0.5`, `[hidden]` global, reduced motion, dan reflow 320 px sampai 1920 px.
- `site.js`: validator kontrak tidak dilemahkan, pemilih artefak `.exe` dan `.zip`, hero "Unduh untuk Windows" serta "Versi portable", tombol status `btn--quiet` konsisten, render `loading`, `available`, `unreleased`, `invalid`, dan `error`, copy SHA-256 dengan status sukses dan gagal, serta fallback screenshot yang jujur.
- `privacy.html`, `terms.html`, `data-deletion.html`: tema konsol biru gelap yang sama, header dengan tautan hub `https://zzdree.my.id/home`, footer lintas ekosistem, dan suffix tab baru hanya untuk pembaca layar.
- `favicon.svg`: tanda tipografi KL konsol biru gelap (`#06123c`, `#091b56`, `#4d70c9`, `#f1f5ff`, `#6e9df8`).
- `assets/fonts/`: `BarlowCondensed-Bold.ttf`, `OFL.txt`, dan `SOURCE.md` dari repositori Google Fonts.
- Tautan CSS dan JavaScript memakai `?design=remake` sebagai cache key stabil tanpa nomor versi manual.
- `tests/release-contract.test.js`: 31 pengujian lulus, termasuk uji kontrak lama tanpa pelemahan, skema warna konsol biru gelap, canonical URL, dimensi screenshot `1440x810`, tautan hub serta lintas ekosistem, state gambar, hero CTA, font, dan suffix aksesibel.
- `assets/simulator.webp`: screenshot 1440x810 dari executable v0.3.1 yang benar-benar dijalankan.
- `DESIGN.md`, `README.md`, `DOCUMENTATION.md`, `PRD.md`, `ERD.md`, `ROADMAP.md`, `docs/RELEASE-CONTRACT.md`: status implementasi dan keputusan desain diperbarui.
- `.needmcp/state.json`: style `blueprint-technical`, `dna: null`, sesuai arahan sesi induk. Panduan komponen dipakai, tetapi warna dan komposisi mengikuti brief pemilik.

## Hasil publish

1. `node --test`: 31 lulus, 0 gagal.
2. `verify-portal.mjs`: 9 pemeriksaan live lulus, termasuk ukuran dan SHA-256 dua aset pada publish v0.2.0.
3. HEAD kedua repo sama di GitLab, Codeberg, dan GitHub saat rilis v0.2.0; tag `v0.2.0` menunjuk commit build.
4. GitHub Pages menampilkan v0.2.0 dengan screenshot asli, installer dan portable ZIP.

Catatan: installer NSIS belum dipasang karena instalasi uji v0.1.0 harus tetap dipertahankan.

## Kebutuhan yang sudah dicatat

- Windows x64 sesuai artefak rilis.
- Microsoft Edge WebView2 Runtime tersedia pada perangkat.
- Jaringan opsional. Art-Net dipakai hanya bila ingin mengirim ke lampu fisik.
- Tidak ada akun, basis data, server aplikasi, analitik, AI, atau backend penghapusan data.

## Verifikasi lokal

- `node --test`: 39 lulus, 0 gagal.
- Pemeriksaan anti-slop mengikuti aturan repo; tidak ada klaim lisensi atau versi manual di berkas situs.
- Render browser pada 320, 375, 768, 1024, 1440, dan 1920 px: tidak ada overflow horizontal, kontrol terkecil 44 px.
- Screenshot aktual 1440x810: `naturalWidth` 1440, gambar `display: block`, fallback `display: none`.
- State gambar gagal: gambar `display: none`, fallback `display: flex`. Hanya satu visual tampil.
- Fixture dua artefak: hero menampilkan "Unduh untuk Windows" dari `.exe` dan "Versi portable" dari `.zip`.
- Font Barlow Condensed terbaca terpakai di browser lokal. Console error 0.

## Bukti browser

Browser lokal dan live diuji pada 320, 375, 768, 1024, 1440, dan 1920 px. Tidak ada horizontal overflow. Screenshot 1440x810 dimuat, kedua CTA menuju aset rilis dari snapshot aktif, rincian dapat dibuka dan ditutup, tombol SHA-256 memberi umpan balik sukses, dan console tidak mencatat error.

## Batas tetap

Sesi induk mengubah hanya repo `kinglight` dan `kinglight-download`. Tidak ada perubahan pada `banklycs`, `banklycs-download`, `zzluxora-download`, atau repo referensi. Tidak ada installer biner di Git, screenshot tiruan, video, logo baru, angka rilis buatan, atau perubahan lisensi font.

Tautan: https://github.com/zzdevxx/kinglight-download dan https://github.com/zzdevxx/kinglight
