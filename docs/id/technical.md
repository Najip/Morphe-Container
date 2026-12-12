# Cara kerja

[English](../technical.md) | [简体中文](../zh-CN/technical.md) | [Bahasa Indonesia](technical.md)

## Kenapa menyembunyikan itu aman

Installer root Morphe Manager (`RootInstaller.kt` di [morphe-manager](https://github.com/MorpheApp/morphe-manager)) menyimpan satu modul per aplikasi di `/data/adb/modules/<paket>-morphe`:

| File | Dipakai oleh |
| --- | --- |
| `<paket>.apk`, `<paket>-stock.apk`, split stock | skrip boot me-mount-nya; Morphe mengeceknya untuk tahu aplikasi terpasang lewat root (`hasModuleCopies`) |
| `post-fs-data.sh`, `service.sh`, `action.sh` | dijalankan root manager saat boot; `service.sh` me-mount APK hasil patch dan mengawasi restart framework |
| `stock-paths.txt`, `nomount-only`, `tw_config` | dibaca skrip-skrip itu (dan Treat Wheel) |
| `module.prop` | **hanya ditulis**: Morphe memakai `sed` untuk menulis status ke `description=` dan mengabaikan error |
| `log.txt`, `post-fs-data.log` | log boot yang ditulis skrip |

Dari sisi root manager (KernelSU `ksud`, `module.rs`):

- `foreach_module` menjalankan `post-fs-data.sh` / `service.sh` untuk **setiap folder** di `/data/adb/modules` yang tidak punya file `disable` atau `remove`. Ia tidak melihat `module.prop`.
- `list_module`, sumber daftar modul di manager, **melewati folder tanpa `module.prop`**.

Jadi mengganti nama `module.prop` menjadi `module.prop.hidden` hanya menghilangkan kartunya, yang lain tetap sama: mount saat boot, pengawas restart framework, mount / unmount / update / restore dari Morphe, dan `rm -rf` saat uninstall. Satu-satunya yang hilang selama kartu disembunyikan adalah baris status Morphe, dan modul ini menghitungnya sendiri (di bawah).

Saat Morphe memasang atau memperbarui aplikasi, ia menulis `module.prop` baru. Modul ini menyembunyikannya lagi; `module.prop.hidden` lama di samping `module.prop` baru dibuang, jadi salinan terbaru dari Morphe selalu menang.

## Jenis mount

Untuk tiap aplikasi, modul ini mencari path APK stock (`cmd package path`, utamakan `/data/app/`) lalu mengecek dengan urutan yang sama seperti Morphe:

1. **NoMount:** ada CLI NoMount (`/data/adb/modules/nomount/bin/nm`, `/data/adb/ksu/bin/nm`, `/data/adb/ap/bin/nm`) dan `nm rule list` punya aturan untuk path stock. Kernel mengalihkan path itu ke APK hasil patch untuk semua UID kecuali `system_server`; tidak ada yang muncul di tabel mount. Saat NoMount jalan, Morphe melepas bind mount, karena itu NoMount dicek duluan.
2. **Standar:** path stock adalah mount point di mount namespace init (`/proc/1/mountinfo`): bind mount dari APK hasil patch.
3. **Penyedia lain:** bukan keduanya, tapi ukuran path stock sama dengan APK hasil patch (cek terakhir di `isAppMounted` Morphe), misalnya pengalihan VFS lain.
4. Selain itu **belum ter-mount**. Alasannya diambil dari baris `Not mounting:` terakhir di `log.txt` aplikasi, ditulis oleh `service.sh` Morphe.

`nomount-only` = `1` berarti Morphe diatur ke Hanya NoMount: tanpa cadangan bind mount, jadi tanpa NoMount aplikasi tetap tidak ter-mount.

## Siklus

| Kapan | Skrip | Apa |
| --- | --- | --- |
| instal | `customize.sh` | langsung menyembunyikan kartu; hot install bila bisa |
| post-fs-data | `post-fs-data.sh` | menyembunyikan kartu sebelum manager sempat menampilkannya (hanya rename, tidak menghambat boot) |
| late start | `service.sh` | menunggu `sys.boot_completed`, lalu loop tiap 10 detik: sembunyikan kartu baru, hitung ulang saat ada perubahan (daftar aplikasi, log boot Morphe, file `disable`, pengaturan, catatan update) dan tiap 5 menit |
| hot install | `mc_hot.sh` | menghentikan loop lama, menjalankannya dengan file baru, menyegarkan kartu |
| dinonaktifkan / dihapus | `service.sh` | melihat `disable` / `remove` dalam 10 detik, mengembalikan semua kartu lalu berhenti |
| uninstall | `uninstall.sh` | mengembalikan semua kartu, menghapus `/data/adb/morphe-container` |

Loop hanya satu kali `ls`/`stat` tiap 10 detik. `cmd package path` (bagian yang lambat) hanya jalan saat ada perubahan.

## File

`/data/adb/morphe-container` (mode 700):

| File | Arti |
| --- | --- |
| `shown.list` | id modul yang kartunya tetap tampil |
| `show_all` | ada selama saklar utama mati |
| `webui_prefs` | bahasa, tema, kanal update, cek otomatis |
| `self_update.note` | baris update di kartu status |
| `update.progress`, `update.log`, `install_state` | update terakhir: progres langsung, output installer, hot atau reboot |

## Perintah

`sh /data/adb/modules/morphe-container/mc.sh <perintah>` dipanggil oleh WebUI; bisa juga dari shell root:

| Perintah | Fungsi |
| --- | --- |
| `list` | satu baris per aplikasi, dipisah tab: id, paket, nama, versi, aktif, kartu, status, alasan, mode |
| `status` | hitung ulang dan tulis kartu status |
| `engine` | CLI dan versi NoMount |
| `show-all 1\|0` | saklar utama mati / nyala |
| `card <id> shown\|hidden` | kartu satu aplikasi |
| `enable <id> 1\|0` | mount saat boot |
| `open <id>`, `log <id>` | buka aplikasi, tampilkan log Morphe-nya |

Id dicek (`<paket>-morphe`, hanya huruf, angka, `.` `_` `-`, foldernya harus ada) sebelum apa pun diubah.

## Updater

`selfupdate.sh` adalah updater dari OhMyKeymint-webui-addon yang dipangkas untuk modul ini. Ia hanya menerima zip dari `https://github.com/Najip/Morphe-Container/releases/download/…`, mengunduh dengan `bin/dl.jar` (downloader Java kecil yang dijalankan lewat `app_process`, memakai TLS bawaan Android), lalu curl, lalu `wget` dari busybox root manager. SHA-256 dicocokkan dengan `digest` dari GitHub, `id=morphe-container` dicek, lalu dipasang dengan `ksud module install`, `apd module install` atau `magisk --install-module`.

Versi dan CI sama seperti dua modul lainnya: `base_version.sh` (satu patch di atas rilis terbaru), `versionCode` berbasis waktu, rilis `canary` bergulir untuk setiap push ke `main`, dan `update.json` ditulis saat rilis penuh.
