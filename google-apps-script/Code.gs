/**
 * Walimatul Khitan Angga Pratama — backend RSVP & Ucapan
 * Tempel seluruh isi file ini di Apps Script yang TERHUBUNG ke Google Sheet
 * (Sheet → Ekstensi → Apps Script). Lihat README.md untuk langkah lengkap.
 *
 * Endpoint:
 *   POST  (body JSON, Content-Type text/plain)  → simpan RSVP
 *   GET   ?action=wishes                         → daftar ucapan untuk ditampilkan
 *   GET   ?action=ping                           → cek bahwa deploy berjalan
 */

const SHEET_NAME = 'RSVP';
const SUMMARY_SHEET = 'Ringkasan';
const TIMEZONE = 'Asia/Jakarta';
const HEADERS = ['Timestamp', 'Guest Name', 'Attendance', 'Guest Count', 'Wishes', 'Tampilkan'];
const MAX_WISHES_RETURNED = 100;
const DUPLICATE_WINDOW_MS = 2 * 60 * 1000;   // kiriman identik dalam 2 menit dianggap ganda
const MAX_GUESTS = 10;

/* ------------------------------------------------------------------
 * JALANKAN SEKALI secara manual (pilih "setup" lalu Run) untuk
 * membuat sheet, judul kolom, filter, dan sheet Ringkasan.
 * ------------------------------------------------------------------ */
function setup() {
  const sh = getSheet_();

  // Validasi data kolom Attendance & Tampilkan
  const rows = sh.getMaxRows() - 1;
  sh.getRange(2, 3, rows, 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(['Hadir', 'Tidak Hadir'], true).setAllowInvalid(false).build());
  sh.getRange(2, 6, rows, 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(['YA', 'TIDAK'], true).setAllowInvalid(false).build());

  // Filter (untuk menyaring Hadir / Tidak Hadir)
  if (!sh.getFilter()) {
    try { sh.getRange(1, 1, sh.getMaxRows(), HEADERS.length).createFilter(); } catch (e) { /* abaikan */ }
  }

  // Sheet Ringkasan
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sum = ss.getSheetByName(SUMMARY_SHEET);
  if (!sum) sum = ss.insertSheet(SUMMARY_SHEET);
  sum.clear();
  sum.getRange('A1:B5').setValues([
    ['Ringkasan RSVP', ''],
    ['Total konfirmasi masuk', '=COUNTA(RSVP!B2:B)'],
    ['Konfirmasi Hadir', '=COUNTIF(RSVP!C2:C,"Hadir")'],
    ['Konfirmasi Tidak Hadir', '=COUNTIF(RSVP!C2:C,"Tidak Hadir")'],
    ['Total tamu yang hadir (jumlah orang)', '=SUMIF(RSVP!C2:C,"Hadir",RSVP!D2:D)']
  ]);
  sum.getRange('A1').setFontWeight('bold').setFontSize(13);
  sum.setColumnWidth(1, 300);
  SpreadsheetApp.flush();
  Logger.log('Setup selesai. Sheet "%s" dan "%s" siap.', SHEET_NAME, SUMMARY_SHEET);
}

/* ------------------------------ POST ------------------------------ */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);

    if (!e || !e.postData || !e.postData.contents) return json_({ ok: false, error: 'Data kosong' });
    if (e.postData.contents.length > 5000) return json_({ ok: false, error: 'Data terlalu besar' });

    let data;
    try { data = JSON.parse(e.postData.contents); }
    catch (err) { return json_({ ok: false, error: 'Format data tidak valid' }); }

    // Jebakan bot: kolom "website" harus kosong. Bot dibuat merasa berhasil, data tidak disimpan.
    if (data.website) return json_({ ok: true });

    const name = clean_(data.name, 80);
    const attendance = String(data.attendance || '');
    const wishes = cleanMultiline_(data.wishes, 500);

    if (name.length < 2) return json_({ ok: false, error: 'Nama wajib diisi' });
    if (attendance !== 'Hadir' && attendance !== 'Tidak Hadir') return json_({ ok: false, error: 'Kehadiran tidak valid' });

    let count = parseInt(data.count, 10);
    if (attendance === 'Tidak Hadir') count = 0;
    else if (!(count >= 1 && count <= MAX_GUESTS)) return json_({ ok: false, error: 'Jumlah tamu tidak valid' });

    const sh = getSheet_();

    // Cegah duplikat berturut-turut (mis. tombol ditekan dua kali / jaringan lambat)
    const last = sh.getLastRow();
    if (last > 1) {
      const from = Math.max(2, last - 19);
      const recent = sh.getRange(from, 1, last - from + 1, 5).getValues();
      const now = Date.now();
      for (let i = recent.length - 1; i >= 0; i--) {
        const r = recent[i];
        const t = new Date(String(r[0]).replace(' ', 'T') + '+07:00').getTime();
        if (now - t < DUPLICATE_WINDOW_MS &&
            norm_(r[1]) === norm_(name) && r[2] === attendance &&
            Number(r[3]) === count && norm_(stripFormulaGuard_(r[4])) === norm_(wishes)) {
          return json_({ ok: true, duplicate: true });
        }
      }
    }

    const ts = Utilities.formatDate(new Date(), TIMEZONE, 'yyyy-MM-dd HH:mm:ss');
    // formulaGuard_: mencegah isi sel dianggap rumus oleh Sheets (=, +, -, @)
    sh.appendRow([ts, formulaGuard_(name), attendance, count, formulaGuard_(wishes), 'YA']);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: 'Server sibuk, coba lagi' });
  } finally {
    try { lock.releaseLock(); } catch (e2) { /* abaikan */ }
  }
}

/* ------------------------------ GET ------------------------------- */
function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || 'ping';

  if (action === 'ping') return json_({ ok: true, message: 'Walimatul Khitan backend aktif' });

  if (action === 'wishes') {
    const sh = getSheet_();
    const last = sh.getLastRow();
    const out = [];
    if (last > 1) {
      const values = sh.getRange(2, 1, last - 1, HEADERS.length).getValues();
      for (let i = values.length - 1; i >= 0 && out.length < MAX_WISHES_RETURNED; i--) {
        const v = values[i];
        const wish = stripFormulaGuard_(v[4]);
        const visible = String(v[5] || 'YA').toUpperCase() !== 'TIDAK';
        if (visible && String(wish).trim() !== '') {
          // Hanya nama, ucapan, dan waktu yang dikirim ke publik (jumlah tamu tidak dibuka)
          out.push({
            name: stripFormulaGuard_(v[1]),
            wishes: wish,
            attendance: v[2],
            timestamp: v[0] instanceof Date ? Utilities.formatDate(v[0], TIMEZONE, 'yyyy-MM-dd HH:mm:ss') : String(v[0])
          });
        }
      }
    }
    return json_({ ok: true, wishes: out });
  }

  return json_({ ok: false, error: 'Aksi tidak dikenal' });
}

/* ----------------------------- Helper ----------------------------- */
function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS])
      .setFontWeight('bold').setBackground('#0a3d31').setFontColor('#f7f1e3');
    sh.setFrozenRows(1);
    sh.setColumnWidths(1, 1, 150);
    sh.setColumnWidths(2, 1, 200);
    sh.setColumnWidths(3, 2, 110);
    sh.setColumnWidths(5, 1, 420);
    sh.setColumnWidths(6, 1, 90);
    // Kolom A (Timestamp) disimpan sebagai teks agar format tidak berubah
    sh.getRange('A:A').setNumberFormat('@');
  }
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
function clean_(s, max) {
  return String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/[ \t]+/g, ' ').trim().substring(0, max);
}
function cleanMultiline_(s, max) {
  return String(s == null ? '' : s).replace(/\r/g, '').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ')
    .replace(/\n{3,}/g, '\n\n').trim().substring(0, max);
}
function norm_(s) { return String(s == null ? '' : s).toLowerCase().replace(/\s+/g, ' ').trim(); }
function formulaGuard_(s) { return /^[=+\-@]/.test(s) ? "'" + s : s; }
function stripFormulaGuard_(s) {
  s = String(s == null ? '' : s);
  return s.charAt(0) === "'" && /^'[=+\-@]/.test(s) ? s.substring(1) : s;
}
