# Pemecahan masalah

[English](../troubleshooting.md) | [简体中文](../zh-CN/troubleshooting.md) | [Bahasa Indonesia](troubleshooting.md)

| Kode | Yang terlihat | Kenapa | Yang dilakukan |
| --- | --- | --- | --- |
| MC-01 | Kartu Morphe muncul lagi di daftar modul | Morphe baru memasang atau memperbarui aplikasi itu dan menulis `module.prop` baru | Tunggu 10 detik lalu muat ulang daftar. Kalau tetap ada: loop service tidak jalan (instal pertama tanpa reboot, atau modul ini nonaktif). Reboot sekali. |
| MC-02 | **Belum ter-mount**, dengan alasan | Skrip boot Morphe sendiri gagal me-mount; alasannya dari Morphe | Biasanya update store mengganti versi aplikasi: buka Morphe lalu restore atau patch ulang. Detail ada di **Log**. |
| MC-03 | **Aplikasi tidak terpasang** | Android tidak punya aplikasi dengan paket itu untuk user ini | Pasang lagi lewat Morphe, atau hapus aplikasinya di Morphe. |
| MC-04 | Kartu menulis `⏳ Checking Morphe mounts...` selama beberapa menit | Skrip Morphe menunggu package manager sampai 3 menit per aplikasi | Tunggu. Kalau tidak pernah berubah, buka WebUI (menghitung ulang) dan laporkan. |
| MC-05 | Jenis mount **Penyedia lain** | Aplikasi membaca APK hasil patch, tapi bukan lewat NoMount atau bind mount | Biasanya aman (modul VFS lain yang mengalihkan). Pastikan hanya ada satu instal root untuk aplikasi itu. |
| MC-06 | **Belum ter-mount**, mode *Hanya NoMount* | Morphe diatur Hanya NoMount dan NoMount tidak ada atau terlalu lama (Morphe butuh protokol 22+) | Pasang atau update NoMount, atau matikan Hanya NoMount di Morphe lalu mount ulang. |
| MC-07 | **Gagal memeriksa (http 403)** | Batas GitHub untuk permintaan tanpa login (60 per jam per IP) | Coba lagi nanti, atau dari jaringan lain. |
| MC-08 | **Pembaruan gagal: checksum mismatch** | File unduhan bukan file yang dipublikasi GitHub | Coba lagi; file yang salah sudah dihapus. Kalau berulang, laporkan. |
| MC-09 | **Pembaruan gagal: nodownloader / nodownload** | Tidak ada downloader yang jalan, atau tidak ada jaringan | Cek jaringan. Zip selalu bisa di-flash manual dari Releases. |
| MC-10 | Semua kartu Morphe kembali | Modul ini dinonaktifkan atau dihapus, atau saklar utama mati | Memang begitu. Nyalakan saklarnya, atau aktifkan lagi modul ini. |

Masih buntu? **Pengaturan > Laporkan masalah** membuka issue GitHub dengan perangkat, root manager, versi modul dan mesin mount sudah terisi. Masalah patch-nya sendiri ke [Morphe](https://github.com/MorpheApp/morphe-manager/issues).
