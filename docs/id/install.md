# Instal

[English](../install.md) | [简体中文](../zh-CN/install.md) | [Bahasa Indonesia](install.md)

## Instal pertama

1. Patch aplikasimu di Morphe dengan jenis instal **Root mount**. Aplikasi yang di-patch sebelum atau sesudah modul ini dipasang sama-sama bisa.
2. Unduh `Morphe-Container-<versi>.zip` dari [Releases](https://github.com/Najip/Morphe-Container/releases) dan flash di KernelSU, APatch atau Magisk.
3. Installer langsung menyembunyikan kartu Morphe dan menampilkan berapa yang ditampung.
4. Reboot sekali. Loop service dan kartu status mulai saat boot.

Modul Morphe **tidak dipindah**. Tetap di `/data/adb/modules/<paket>-morphe`, tempat Morphe Manager mencarinya.

## Update

Buka WebUI, **Pengaturan > Pembaruan**:

| Kanal | Isinya |
| --- | --- |
| Rilis | Hanya rilis penuh. Bawaan. |
| Pra-rilis | Rilis atau pra-rilis terbaru (`vX.Y.Z-pre.N`). |
| Canary (CI) | Build bergulir dari setiap push ke `main`. Bisa rusak. |

**Periksa pembaruan** bertanya ke GitHub (dua permintaan, tanpa login). Dengan **Periksa saat WebUI dibuka** menyala, pembaruan yang ditemukan juga tampil di kartu modul (`⬆️ Update: vX.Y.Z (Release)`).

**Perbarui ke vX.Y.Z** mengunduh zip hanya dari rilis repositori ini, mencocokkan SHA-256 dengan yang dipublikasi GitHub, memastikan itu modul ini, lalu memasangnya dengan installer root manager-mu sendiri:

- KernelSU dengan API hot install: langsung aktif, loop service mulai ulang dengan file baru.
- Manager lain, saat modul sudah terpasang: file disalin ke modul yang aktif, langsung aktif.
- Selain itu: selesai di reboot berikutnya (WebUI menawarkan tombol Reboot).

Manager KernelSU juga menawarkan update sendiri lewat `updateJson` (hanya rilis penuh).

## Uninstall

Hapus modul di root manager lalu reboot. `uninstall.sh` mengembalikan kartu setiap aplikasi Morphe dan menghapus `/data/adb/morphe-container`. Menonaktifkan modul juga mengembalikan kartu dalam 10 detik, dan pengaturanmu tetap disimpan.

## Build sendiri

```sh
git clone https://github.com/Najip/Morphe-Container
cd Morphe-Container
./build.sh        # menjalankan tes, lalu membuat Morphe-Container-<versi>.zip
```

`bin/dl.jar` (downloader) butuh JDK dan Android build-tools (`d8`). Tanpa itu zip dibuat tanpa downloader, dan update diunduh dengan curl atau busybox milik root manager.
