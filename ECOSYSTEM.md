# ECOSYSTEM.md | kinglight-download

Portal unduhan publik Kinglight. Menyajikan installer dan portable zip yang diterbitkan repo aplikasi.

Dokumen ini adalah kontrak lintas repo. Setiap angka dan hash di sini diambil dari berkas aktual pada 8 Desember 2026.

---

## 1. Posisi dalam ekosistem

| Repo | Peran | Lokal | Remote |
|:---|:---|:---|:---|
| kinglight | Aplikasi + installer (sumber) | `D:\ANDREAS\PERSONAL\kinglight` | [github](https://github.com/zzdevxx/kinglight) |
| **kinglight-download** | Portal unduhan (konsumsi) | `D:\ANDREAS\PERSONAL\kinglight-download` | [github](https://github.com/zzdevxx/kinglight-download) |

Portal live: [https://zzdree.my.id/kinglight/](https://zzdree.my.id/kinglight/)

Sisi aplikasi: [../kinglight/ECOSYSTEM.md](../kinglight/ECOSYSTEM.md)

---

## 2. Berkas yang menjadi kontrak

| Berkas | Peran |
|:---|:---|
| `release.json` | Metadata rilis: versi, tag, commit sumber, artefak, ukuran, sha256 |
| `site.js` | Pengisi halaman dari `release.json` |
| `site.css` | Gaya portal |
| `index.html` | Halaman unduhan |
| `privacy.html` | Kebijakan privasi |
| `data-deletion.html` | Halaman permintaan hapus data |
| `assets/` | Gambar dan ikon |

Isi `release.json` pada 8 Desember 2026:

| Field | Nilai |
|:---|:---|
| `schemaVersion` | `1` |
| `status` | `available` |
| `version` | `0.3.1` |
| `tag` | `v0.3.1` |
| `sourceCommit` | `043c54f005313eeb2379aca559b556f2ad8c4c78` |
| `publishedAt` | `2026-12-07T20:31:37Z` |
| `channel` | `stable` |
| `releaseUrl` | `https://github.com/zzdevxx/kinglight/releases/tag/v0.3.1` |

Artefak:

| Platform | Arsitektur | Berkas | Ukuran | SHA-256 |
|:---|:---|:---|---:|:---|
| windows | x64 | `Kinglight_0.3.1_x64-setup.exe` | 2.209.817 | `735d9317428f16a4d9827f2e3f056a33d824c0df87fd24e44042a7665f7665f7` |
| windows | x64 | `Kinglight_0.3.1_x64-portable.zip` | 2.486.213 | `51e86c6ac3b2852002296245f50f9c75d8ed0c5eecacd5514c1164198749c152` |

---

## 3. Aturan sinkronisasi

1. Portal tidak menentukan versi. Versi datang dari `VERSION` dan rilis repo `kinglight`.
2. Setiap rilis baru di repo aplikasi wajib diikuti pembaruan `release.json` di repo ini.
3. Jangan mengarang hash. Ambil dari aset rilis yang benar-benar diterbitkan.
4. Setelah mengubah `release.json`, buka halaman secara lokal dan pastikan tombol unduhan menampilkan versi baru.
5. Klaim yang tidak boleh dilebihkan: pengujian node fisik Art-Net belum dilakukan, dan portal tidak boleh menyiratkan bahwa sudah.

---

## 4. Status verifikasi terakhir

| Pemeriksaan | Hasil |
|:---|:---|
| `release.json` version | `0.3.1`, cocok dengan `kinglight/VERSION` |
| `sourceCommit` | ada dan berformat SHA penuh |
| Dua artefak | installer dan portable, keduanya ber-hash |
| Branch | `main`, tersinkron ke tiga remote |
| Remote | `origin`, `codeberg`, `github` |

---

## 5. Bagian lain ekosistem

| Ekosistem | Repo | Dokumen |
|:---|:---|:---|
| Banklycs | banklycs, banklycs-download | [../banklycs/ECOSYSTEM.md](../banklycs/ECOSYSTEM.md) |
| Kinglight | kinglight, kinglight-download | dokumen ini |
| ZZLUXORA (skripsi) | esp32-artnet-dmx, zz-fixture, zzluxora, zzluxora-download, zzluxora-thesis | [../zzluxora/ECOSYSTEM.md](../zzluxora/ECOSYSTEM.md) |
