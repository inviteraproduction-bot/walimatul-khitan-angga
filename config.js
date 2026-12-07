/* =========================================================
   config.js — SATU-SATUNYA FILE YANG PERLU DIEDIT
   Semua teks, tanggal, lokasi, rekening, musik, dan alamat
   Google Apps Script diatur dari sini.
   ========================================================= */
window.INVITATION_CONFIG = {

  /* ---------- Anak & orang tua ---------- */
  child: {
    fullName: "Angga Pratama",
    nickname: "Angga"
  },
  parents: {
    father: "Bpk Burhan (Anggok)",
    mother: "Ibu Wiwin Anita Sari"
  },

  /* ---------- Acara ---------- */
  event: {
    name: "Walimatul Khitan",

    // Waktu mulai & perkiraan selesai (WIB = +07:00). Format: YYYY-MM-DDTHH:MM:SS+07:00
    // Hitung mundur menuju startISO. Google Calendar memakai startISO s/d endISO.
    // Acara "sampai selesai", jadi endISO hanyalah perkiraan agar kalender punya durasi.
    startISO: "2026-12-27T08:00:00+07:00",
    endISO:   "2026-12-27T12:00:00+07:00",
    timezone: "Asia/Jakarta",

    dateLabel: "Minggu (Ahad), 27 Desember 2026",
    dateShort: "27 Desember 2026",
    timeLabel: "08:00 WIB s/d Selesai",

    venueLines: [
      "Dusun II, Desa Solok RT.07",
      "Kecamatan Kumpeh Ulu",
      "Kabupaten Muaro Jambi"
    ],
    venueOneLine: "Dusun II, Desa Solok RT.07, Kumpeh Ulu, Muaro Jambi",

    /* Google Maps.
       - Cara terbaik: buka lokasi di Google Maps → Bagikan → Salin link → tempel di mapsUrl.
       - Jika mapsUrl dikosongkan, tombol memakai pencarian alamat di atas. */
    mapsUrl: "https://maps.app.goo.gl/KRrhtTMg3xLUihAJ8",

    calendarTitle: "Walimatul Khitan Angga Pratama",
    calendarDescription: "Undangan acara tasyakuran Walimatul Khitan Angga Pratama, putra dari Bpk Burhan (Anggok) dan Ibu Wiwin Anita Sari."
  },

  /* ---------- Turut mengundang ---------- */
  invited: [
    { name: "M. Patoni",          role: "Kades Desa Solok RT 07" },
    { name: "Sulastri",           role: "Kadus Desa Solok RT 07" },
    { name: "Sogol S.Ag",         role: "Ketua RT 07" },
    { name: "Misijan",            role: "Mbah" },
    { name: "Daeng Macening (Alm)", role: "Kakek" },
    { name: "Hj. Napisah",        role: "Nenek" },
    { name: "H. Mansyur",         role: "Paman" },
    { name: "Hj. Saodah",         role: "Tante" },
    { name: "Rudi Antomi",        role: "Pakde" },
    { name: "Pawerangi",          role: "Paman" },
    { name: "Ernawati",           role: "Tante" },
    { name: "Selong",             role: "Paman" },
    { name: "Seni",               role: "Paman" },
    { name: "M. Sanik",           role: "" },
    { name: "Askandar",           role: "" },
    { name: "Triyani",            role: "Bude" }
  ],

  /* ---------- Hadiah & tanda kasih (ganti XXX) ---------- */
  gift: {
    accounts: [
      { bank: "BCA", number: "7870711896", holder: "Wiwin" },
      { bank: "BCA", number: "857540971", holder: "Burhan" }
      // Tambah rekening lain dengan menyalin baris di atas, contoh:
      // , { bank: "BRI", number: "1234567890", holder: "Nama Pemilik" }
    ],
    address: "Dusun II, Desa Solok RT.07, Kumpeh Ulu, Muaro Jambi"
  },

  /* ---------- Google Apps Script (RSVP & ucapan) ----------
     Tempel URL Web App (berakhiran /exec) di sini setelah deploy.
     Selama kosong, form RSVP menampilkan pesan "belum terhubung". */
  appsScriptUrl: "https://script.google.com/macros/s/AKfycbzQYKfoypMyKFsdriUl6JYVMLcvDXWlO0wLn_pd5LE/dev",

  // Berapa detik sekali daftar ucapan diperbarui otomatis.
  wishesRefreshSeconds: 30,

  /* ---------- Musik latar ---------- */
  music: {
    src: "assets/backsound.mp3",   // ganti file ini, atau ubah path-nya
    volume: 0.6
  },

  /* ---------- Foto ---------- */
  assets: {
    cover: "assets/keluarga.webp",
    portrait: "assets/angga.webp"
  },

  /* ---------- Tamu personal ---------- */
  guestParam: "to",                      // ?to=Bapak%20Ahmad
  defaultGuest: "Bapak/Ibu/Saudara/i",

  /* ---------- WhatsApp ---------- */
  share: {
    // Kosongkan agar otomatis memakai alamat situs yang sedang dibuka.
    siteUrl: "",
    message:
      "Assalamu’alaikum Warahmatullahi Wabarakatuh.\n\n" +
      "Dengan memohon rahmat dan ridho Allah SWT, kami mengundang {guest} " +
      "untuk hadir di acara Walimatul Khitan putra kami, Angga Pratama.\n\n" +
      "Hari/Tanggal: Minggu (Ahad), 27 Desember 2026\n" +
      "Waktu: 08:00 WIB s/d Selesai\n\n" +
      "Detail undangan:\n{url}\n\n" +
      "Atas doa dan kehadirannya, kami ucapkan terima kasih."
  }
};
