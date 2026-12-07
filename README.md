# Undangan Walimatul Khitan — Angga Pratama

Undangan digital statis (HTML + CSS + JavaScript murni) dengan RSVP dan ucapan yang tersimpan di **Google Sheets** lewat **Google Apps Script**. Siap diunggah ke **GitHub Pages**.

```
walimatul-khitan-angga/
├── index.html            halaman undangan
├── style.css             tampilan
├── script.js             logika (tidak perlu diedit)
├── config.js             SEMUA data yang boleh diedit
├── generator.html        pembuat link tamu personal + WhatsApp
├── .nojekyll             agar GitHub Pages menyajikan file apa adanya
├── assets/
│   ├── keluarga.webp     foto sampul
│   ├── angga.webp        foto profil
│   ├── backsound.mp3     musik latar
│   └── og-image.jpg      gambar pratinjau saat link dibagikan
└── google-apps-script/
    └── Code.gs           backend Google Sheets
```

---

## 1. Menyiapkan Google Sheets (database RSVP & ucapan)

1. Buka <https://sheets.google.com> dan buat spreadsheet baru. Beri nama, misalnya **RSVP Walimatul Khitan Angga**.
2. Klik menu **Ekstensi → Apps Script**. Editor Apps Script terbuka (skrip ini otomatis *terhubung* ke spreadsheet tadi).
3. Hapus isi `Code.gs` bawaan, lalu **tempel seluruh isi** `google-apps-script/Code.gs` dari proyek ini. Klik **Simpan** (ikon disket).
4. Di dropdown fungsi (atas editor) pilih **`setup`**, lalu klik **Jalankan**.
   - Pertama kali, Google meminta izin: **Tinjau izin** → pilih akun Anda → jika muncul "Google belum memverifikasi aplikasi ini", klik **Lanjutan** → **Buka (nama proyek) (tidak aman)** → **Izinkan**. Ini normal untuk skrip pribadi milik Anda sendiri.
   - `setup` membuat sheet **RSVP** (judul kolom, filter, validasi) dan sheet **Ringkasan** (jumlah hadir, tidak hadir, total tamu).

### Struktur sheet `RSVP`

| Timestamp | Guest Name | Attendance | Guest Count | Wishes | Tampilkan |
|---|---|---|---|---|---|
| 2026-12-07 12:00:00 | Bapak Ahmad | Hadir | 3 | Semoga Angga… | YA |

- Setiap kiriman = satu baris baru. Timestamp memakai WIB.
- Kolom **Tampilkan** (tambahan) mengatur moderasi: ubah ke `TIDAK` untuk menyembunyikan ucapan dari website tanpa menghapus datanya.
- Untuk menyaring Hadir / Tidak Hadir, pakai ikon filter di baris judul. Untuk ekspor: **File → Unduh → CSV / Excel**.

## 2. Deploy sebagai Web App

1. Di editor Apps Script klik **Terapkan (Deploy) → Deployment baru**.
2. Klik ikon roda gigi → pilih jenis **Aplikasi web**.
3. Isi:
   - **Jalankan sebagai (Execute as):** *Saya (akun Anda)*
   - **Yang memiliki akses (Who has access):** ***Siapa saja (Anyone)***
4. Klik **Terapkan** dan salin **URL aplikasi web** (berakhiran `/exec`).

> Wajib memilih **Siapa saja**. Jika dipilih "Hanya saya", tamu tidak bisa mengirim RSVP.
> Setiap kali Anda mengubah `Code.gs`, buat **Deployment baru** atau pilih **Kelola deployment → Edit → Versi baru**; URL `/exec` yang sama akan tetap dipakai.

Tes cepat: buka URL `/exec?action=ping` di browser. Harus tampil `{"ok":true,"message":"Walimatul Khitan backend aktif"}`.

## 3. Menyambungkan ke website

Buka `config.js`, isi:

```js
appsScriptUrl: "https://script.google.com/macros/s/XXXXXXXX/exec",
```

Simpan, unggah ulang ke GitHub, lalu tes kirim RSVP dari website. Baris baru harus muncul di sheet `RSVP`, dan ucapan muncul di bagian **Ucapan & Doa** (diperbarui otomatis tiap 30 detik).

## 4. Mengedit isi undangan

Semua ada di **`config.js`**: nama, orang tua, tanggal dan jam, alamat, link Google Maps, daftar "Turut Mengundang", rekening hadiah (ganti `XXX`), path musik, dan URL Apps Script.

- **Link Google Maps yang tepat:** buka lokasi di Google Maps → **Bagikan → Salin link** → tempel ke `event.mapsUrl`. Jika dikosongkan, tombol memakai pencarian alamat.
- **Jam selesai kalender:** acara "s/d selesai", jadi `endISO` hanyalah perkiraan (default 12:00 WIB). Ubah sesuai kebutuhan.
- **Tambah rekening:** salin satu baris di `gift.accounts`.

## 5. Mengganti musik

Ganti file `assets/backsound.mp3` dengan MP3 baru **bernama sama**, atau letakkan file baru di `assets/` dan ubah `music.src` di `config.js`. Musik otomatis mulai setelah tamu menekan "Buka Undangan" (aturan browser mengharuskan ada ketukan dari tamu).

> Catatan: file musik asli yang diunggah ber-ekstensi `.mp3` tetapi sebenarnya berformat AAC/M4A. Di proyek ini sudah dikonversi menjadi MP3 sungguhan (96 kbps, ±3,9 MB) agar jalan di semua browser. Musik yang lebih pendek (1–3 menit) akan memuat lebih cepat.

## 6. Link tamu personal & WhatsApp

Tambahkan `?to=Nama Tamu` di akhir alamat undangan; spasi menjadi `%20`:

```
https://USERNAME.github.io/walimatul-khitan-angga/?to=Bapak%20Ahmad
https://USERNAME.github.io/walimatul-khitan-angga/?to=Keluarga%20Besar%20Pak%20RT
```

Cara mudah: buka `https://USERNAME.github.io/walimatul-khitan-angga/generator.html`, tulis satu nama per baris (opsional `Nama | 0812xxxx` untuk langsung membuka chat WhatsApp ke nomor itu), klik **Buat link**. Halaman ini tidak ditautkan dari undangan dan diberi `noindex`, tetapi bukan halaman rahasia; jangan taruh data sensitif di dalamnya.

Tombol **Bagikan lewat WhatsApp** di akhir undangan membagikan link umum (tanpa nama).

## 7. Deploy ke GitHub Pages

1. Buat akun di <https://github.com> (jika belum ada), lalu **New repository** bernama `walimatul-khitan-angga`, set **Public**.
2. Unggah semua isi folder proyek (termasuk folder `assets` dan `.nojekyll`): **Add file → Upload files** → seret semuanya → **Commit changes**. (Atau pakai Git: `git init`, `git add .`, `git commit`, `git remote add origin …`, `git push -u origin main`.)
3. Buka **Settings → Pages**. Pada **Build and deployment → Source** pilih **Deploy from a branch**, branch **main**, folder **/ (root)**, lalu **Save**.
4. Tunggu 1–3 menit. Alamat situs: `https://USERNAME.github.io/walimatul-khitan-angga/`.

**Memperbarui situs:** edit file (misalnya `config.js`) di GitHub (ikon pensil) → **Commit changes**; situs diperbarui dalam beberapa menit. Jika perubahan belum terlihat, muat ulang paksa (Ctrl+Shift+R) atau buka lewat tab privat.

**Pratinjau link di WhatsApp:** setelah situs online, di `index.html` ubah `og:image` menjadi alamat penuh, misalnya `https://USERNAME.github.io/walimatul-khitan-angga/assets/og-image.jpg`, dan isi `og:url` dengan alamat undangan. WhatsApp menyimpan pratinjau di cache, jadi gambar baru mungkin butuh waktu muncul.

## 8. Pemeliharaan & keamanan

- Siapa pun yang memegang URL `/exec` bisa mengirim data. Karena itu skrip membatasi panjang input, membuang karakter kontrol, menolak data tidak valid, mencegah duplikat, memakai kolom jebakan bot, dan melindungi sel dari injeksi rumus. Ini tidak sama dengan perlindungan penuh dari spam yang disengaja; pantau sheet dan sembunyikan ucapan tak pantas lewat kolom `Tampilkan`.
- Daftar ucapan di website hanya memuat nama, ucapan, dan waktu. Jumlah tamu dan data lain tidak dibuka ke publik.
- Pastikan Anda memegang akses edit ke spreadsheet dan jangan membagikan sheet ke publik.
- Backup: **File → Unduh → Excel/CSV** secara berkala, terutama sebelum dan setelah hari acara.

## 9. Checklist pengujian

Lihat bagian "Hasil pengujian" di pesan penyerahan proyek. Setelah deploy, uji ulang di HP Anda sendiri:

- [ ] Link dengan `?to=` menampilkan nama yang benar di sampul
- [ ] Tombol "Buka Undangan" membuka undangan dan musik berbunyi
- [ ] Tombol musik memutar dan menjeda
- [ ] Hitung mundur berjalan
- [ ] "Buka Google Maps" membuka lokasi yang benar (Android & iPhone)
- [ ] "Simpan Tanggal" membuka Google Calendar: 27 Des 2026, 08:00 WIB, lokasi terisi
- [ ] RSVP Hadir dan Tidak Hadir masing-masing menambah satu baris di Sheet
- [ ] Ucapan yang dikirim muncul di "Ucapan & Doa"
- [ ] Salin nomor rekening berhasil
- [ ] Tombol WhatsApp membuka WhatsApp dengan pesan dan link yang benar
