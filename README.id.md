<p align="center">
  <img src="module/webroot/logo.png" width="128" alt="Morphe Container">
</p>

<h1 align="center">Morphe Container</h1>

<p align="center">
  <a href="https://github.com/Najip/Morphe-Container/releases"><img src="https://img.shields.io/github/v/release/Najip/Morphe-Container?include_prereleases&label=release" alt="release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/Najip/Morphe-Container" alt="license"></a>
  <img src="https://img.shields.io/badge/root-KernelSU%20%7C%20APatch%20%7C%20Magisk-3d85f8" alt="root">
</p>

<p align="center"><a href="README.md">English</a> | <a href="README.zh-CN.md">简体中文</a> | <a href="README.id.md">Bahasa Indonesia</a></p>

Modul KernelSU / APatch / Magisk yang menaruh semua aplikasi root mount [Morphe](https://morphe.software) ke **satu kartu modul**.

Setiap aplikasi yang kamu patch di Morphe dengan **root mount** punya modulnya sendiri (`<paket>-morphe`), jadi daftar modul penuh kartu. Morphe Container menyembunyikan kartu-kartu itu tanpa memindah atau mengubahnya. Morphe Manager tetap memegang kendali penuh: patch, update, mount ulang, unmount dan hapus tetap jalan seperti biasa.

<table align="center">
  <tr>
    <td><img src="docs/images/apps.png" width="280" alt="Tab Aplikasi"></td>
    <td><img src="docs/images/settings.png" width="280" alt="Tab Pengaturan"></td>
  </tr>
</table>

## Fitur

- **Satu kartu.** Kartu aplikasi Morphe disembunyikan; kartu modul ini menunjukkan berapa yang ter-mount, misalnya `📦 3 of 4 Morphe apps root mounted (2 NoMount, 1 standard) · ⚠️ 1 not mounted`.
- **Jenis mount per aplikasi.** NoMount (dialihkan di kernel, tidak ada di tabel mount), standar (bind mount) atau penyedia lain, ditambah pengaturan "Hanya NoMount" dari Morphe dan versi NoMount di ponsel.
- **Aplikasi baru ditampung otomatis.** Aplikasi yang baru kamu patch atau update di Morphe ditampung dalam sekitar 10 detik, tanpa reboot.
- **WebUI.** Status dan alasan "belum ter-mount" dari Morphe per aplikasi, saklar mount saat boot, tampilkan lagi kartu satu aplikasi, buka aplikasi, baca log mount-nya.
- **Pengaturan.** English, 简体中文 dan Bahasa Indonesia (atau ikut sistem), tema Sistem / Terang / Gelap / AMOLED.
- **Updater.** Kanal Rilis, Pra-rilis dan Canary, dicek di GitHub, dipasang hot dengan root manager-mu (tanpa reboot di KernelSU).
- **Tidak ada yang hilang.** Nonaktifkan atau hapus modul ini dan semua kartu Morphe kembali.

## Mulai cepat

1. Patch aplikasi di Morphe dengan jenis instal **Root mount**, seperti biasa.
2. Unduh `Morphe-Container-<versi>.zip` dari [Releases](https://github.com/Najip/Morphe-Container/releases) dan flash di KernelSU, APatch atau Magisk.
3. Reboot sekali setelah instal pertama. Update berikutnya dipasang hot.
4. Buka WebUI modul untuk melihat dan mengatur aplikasimu. Tombol Action menampilkan status yang sama dalam teks.

Ada masalah? Di WebUI buka **Pengaturan > Laporkan masalah**.

## Dokumentasi

| Halaman | Isinya |
| --- | --- |
| [Instal](docs/id/install.md) | Instal, kanal update, uninstall, apa yang terjadi pada kartu Morphe |
| [WebUI](docs/id/webui.md) | Tab Aplikasi dan Pengaturan, kartu status, tombol Action |
| [Cara kerja](docs/id/technical.md) | Kenapa Morphe tetap jalan, deteksi jenis mount, loop service, file |
| [Pemecahan masalah](docs/id/troubleshooting.md) | Kode MC-xx, artinya dan apa yang harus dilakukan |

## Kompatibilitas

- Root: KernelSU (resmi, Next, SukiSU dan fork lain), APatch, Magisk. Instal hot butuh KernelSU dengan API hot install; di tempat lain update disalin langsung, atau menunggu reboot.
- WebUI: KernelSU dan fork-nya, APatch, MMRL, WebUI X, KsuWebUI.
- Morphe Manager dengan modul root mount bernama `<paket>-morphe` (Morphe saat ini). Instal root dari ReVanced Manager tidak disentuh.
- NoMount opsional; tanpanya Morphe memakai bind mount dan modul ini menampilkannya sebagai standar.

## Komunitas

- Kabar dan rilis: [Najip Akar Community](https://t.me/najipakar), channel Telegram
- Tanya jawab dan bantuan: [Najip Akar Chats](https://t.me/najipakar_chat), chat Telegram

## Kredit

- [Morphe](https://github.com/MorpheApp) untuk Morphe Manager dan modul root mount-nya. Morphe Container bukan bagian dari proyek Morphe; ia hanya menyembunyikan dan membaca kartunya.
- Tampilan WebUI, updater dan downloader bersama berasal dari [OhMyKeymint-webui-addon](https://github.com/Najip/OhMyKeymint-webui-addon) dan [RKP-Mfr-Auto-Match](https://github.com/Najip/RKP-Mfr-Auto-Match) milikku.

## Lisensi

[GPL-3.0](LICENSE)
