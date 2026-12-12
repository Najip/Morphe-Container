# WebUI

[English](../webui.md) | [简体中文](../zh-CN/webui.md) | [Bahasa Indonesia](webui.md)

Buka dari kartu modul (tombol WebUI) di KernelSU, APatch, MMRL, WebUI X atau KsuWebUI.

## Tab Aplikasi

![Tab Aplikasi](../images/apps.png)

- **Ringkasan:** jumlah aplikasi Morphe, yang ter-mount (dipisah NoMount dan standar), belum ter-mount, dan mati saat boot.
- **Mesin mount:** apakah NoMount ada di ponsel, dengan versinya (`22 (605)`). Dengan NoMount, Morphe mengalihkan APK di kernel dan tidak ada yang muncul di tabel mount. Tanpanya, Morphe memakai bind mount (standar).
- **Tampung kartu Morphe:** saklar utama. Mati = semua kartu Morphe kembali ke daftar modul.
- **Satu kartu per aplikasi:**
  - status: *Ter-mount*, *Belum ter-mount* (dengan alasan dari Morphe, misalnya update store mengganti versinya), *Aplikasi tidak terpasang*, *Mati saat boot*
  - **Jenis mount:** *NoMount*, *Standar* atau *Penyedia lain* (lihat [Cara kerja](technical.md#jenis-mount))
  - *Hanya NoMount*: diatur di Morphe; aplikasi tidak pernah kembali ke bind mount
  - **Mount saat boot:** sama dengan saklar di kartu aplikasinya sendiri (membuat atau menghapus file `disable`; berlaku di boot berikutnya)
  - **Tampilkan kartunya sendiri:** mengembalikan kartu aplikasi ini saja ke daftar modul
  - **Buka aplikasi**, dan **Log** (log boot Morphe untuk aplikasi ini: `log.txt` dan `post-fs-data.log`)

Untuk mount ulang, update atau hapus aplikasi, pakai Morphe Manager seperti biasa. Modul ini menyesuaikan sendiri.

## Tab Pengaturan

![Tab Pengaturan](../images/settings.png)

- **Bahasa:** Sistem, English, 简体中文, Bahasa Indonesia.
- **Tema:** Sistem, Terang, Gelap, AMOLED (hitam pekat).
- **Pembaruan:** kanal, versi terpasang dan terbaru, periksa dan pasang. Lihat [Instal](install.md#update).
- **Bantuan:** dokumentasi ini, **Laporkan masalah** (membuka issue GitHub dengan perangkat, root manager, versi modul dan mesin mount sudah terisi), repositori dan situs Morphe.

Pilihan disimpan di WebUI dan di `/data/adb/morphe-container/webui_prefs`, jadi tetap ada walau data WebView dihapus.

## Kartu status dan tombol Action

Teks kartu modul ini adalah statusnya, diperbarui oleh loop service:

```
📦 3 of 4 Morphe apps root mounted (2 NoMount, 1 standard) · ⚠️ 1 not mounted
```

Bagian lain yang bisa muncul: `⏸️ N disabled`, `cards shown` (saklar utama mati), `⬆️ Update: vX.Y.Z (Release)`.
Tepat setelah boot tertulis `⏳ Checking Morphe mounts...` selama skrip Morphe sendiri menunggu aplikasinya (sampai 3 menit).

Tombol **Action** menampilkan baris yang sama, mesin mount, dan satu baris per aplikasi.
