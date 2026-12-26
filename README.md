# EL ARJAWY AL-QURAN TAJWID

Aplikasi Al-Qur'an tajwid berwarna yang ringan, lengkap dengan terjemahan bahasa Indonesia (Kemenag RI), audio murottal per ayat (5 qari), mode gelap untuk kenyamanan membaca malam hari, pencarian ayat cepat, penanda ayat, dan tata letak ringkas satu layar.

## Cara Mengubah Menjadi APK Otomatis di GitHub

Project ini sudah dilengkapi **Capacitor 8**, ikon aplikasi khusus, dukungan **PWA/Offline**, dan file workflow **`.github/workflows/build-apk.yml`**.

1. **Push / Hubungkan** repository ini ke GitHub (branch `main` atau `master`).
2. Buka tab **Actions** di repository GitHub Anda — workflow **Build Android APK** akan berjalan otomatis (atau klik **Run workflow** untuk menjalankan manual).
3. Setelah selesai (tanda centang hijau), buka hasil run tersebut lalu unduh file **`EL-ARJAWY-AL-QURAN-TAJWID-APK`** (berisi `EL-ARJAWY-AL-QURAN-TAJWID.apk`) dan pasang langsung di HP Android.

### Opsional: Release APK Bertanda Tangan (Signed)
Tanpa secret tambahan, workflow otomatis membuat APK yang langsung bisa dipasang di HP. Jika ingin membuat Release APK resmi yang ditandatangani (misalnya untuk distribusi jangka panjang atau Play Store), tambahkan 4 GitHub Repository Secrets berikut:
- `KEYSTORE_BASE64` — isi file `.jks`/`.keystore` dalam format Base64
- `KEYSTORE_PASSWORD` — password keystore
- `KEY_ALIAS` — nama alias key
- `KEY_PASSWORD` — password alias key

### Build Otomatis ke GitHub Releases
Cukup buat tag versi baru (contoh `v1.0.0`), lalu push tag tersebut:
```bash
git tag v1.0.0
git push origin v1.0.0
```
File `EL-ARJAWY-AL-QURAN-TAJWID.apk` akan otomatis dilampirkan di halaman **Releases**.

## Pengembangan Lokal
```bash
npm install
npm run dev
npm run build
```
