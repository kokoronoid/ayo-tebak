# Ayo Tebak!
Game tebak kata dari gambar: 5 bab x 50 level. Level 15, 25, 35 agak susah (60 detik), level 50 bos (30 detik).

## Online-kan lewat GitHub Pages
1. Buat repository baru (public).
2. Upload `index.html`, `levels.js`, `README.md` (Add file > Upload files).
3. Settings > Pages > Source: Deploy from a branch > `main` / root > Save.
4. Tunggu sebentar, game ada di `https://USERNAME.github.io/NAMA-REPO/`.

3 nyawa per bab. Kalau habis, turun 10 level dan soalnya diganti dari cadangan.js (upload file ini juga).

## Aktifkan login (simpan progres online)
Upload juga `akun.js` dan `firebase-config.js`.
1. Buka https://console.firebase.google.com, buat project (paket gratis Spark).
2. Tambah aplikasi Web, salin `firebaseConfig`, tempel di `firebase-config.js`.
3. Authentication > Sign-in method > aktifkan Google.
4. Authentication > Settings > Authorized domains > tambah `USERNAME.github.io`.
5. Firestore Database > Create database (production mode) > tab Rules, isi lalu Publish:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /pemain/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```
