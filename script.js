/* =========================================================
   script.js — logika undangan. Jangan edit data di sini;
   semua pengaturan ada di config.js
   ========================================================= */
(() => {
  'use strict';

  const C = window.INVITATION_CONFIG;
  if (!C) { console.error('config.js tidak termuat.'); return; }

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  /* ---------- Toast ---------- */
  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('is-show'), 2600);
  }

  /* ---------- Data binding dari config ---------- */
  const lookup = (path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), C);
  $$('[data-bind]').forEach((n) => {
    const p = n.dataset.bind;
    if (p === 'child.fullNameUpper') n.textContent = C.child.fullName.toUpperCase();
    else { const v = lookup(p); if (v != null) n.textContent = v; }
  });
  document.title = 'Undangan ' + C.event.name + ' ' + C.child.fullName;

  ['coverBg', 'coverFrame'].forEach((id) => { $('#' + id).src = C.assets.cover; });
  $('#portrait').src = C.assets.portrait;

  const venue = $('#venue');
  C.event.venueLines.forEach((line, i) => {
    if (i) venue.appendChild(document.createElement('br'));
    venue.appendChild(document.createTextNode(line));
  });

  /* ---------- Nama tamu dari URL ---------- */
  function getGuest() {
    const raw = new URLSearchParams(location.search).get(C.guestParam || 'to') || '';
    // buang karakter kontrol, rapikan spasi, batasi panjang
    return raw.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
  }
  const guest = getGuest();
  $('#guestName').textContent = guest || C.defaultGuest;       // textContent => aman dari HTML injection
  if (guest) $('#fName').value = guest;

  /* ---------- Google Maps ---------- */
  function mapsUrl() {
    if (C.event.mapsUrl) return C.event.mapsUrl;
    return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(C.event.venueOneLine);
  }
  $('#mapsBtn').href = mapsUrl();

  /* ---------- Google Calendar ---------- */
  function calUrl() {
    // Format UTC (…Z) tidak ambigu di zona waktu apa pun; Google menampilkannya sesuai zona pengguna.
    const fmt = (iso) => new Date(iso).toISOString().replace(/[-:]|\.\d{3}/g, '');
    const q = new URLSearchParams({
      action: 'TEMPLATE',
      text: C.event.calendarTitle,
      dates: fmt(C.event.startISO) + '/' + fmt(C.event.endISO),
      ctz: C.event.timezone,
      details: C.event.calendarDescription,
      location: C.event.venueOneLine
    });
    return 'https://calendar.google.com/calendar/render?' + q.toString();
  }
  $('#calBtn').href = calUrl();

  /* ---------- Turut mengundang ---------- */
  const invitedList = $('#invitedList');
  C.invited.forEach((p) => {
    const li = el('li');
    li.appendChild(el('b', '', p.name));
    if (p.role) li.appendChild(el('span', '', p.role));
    invitedList.appendChild(li);
  });

  /* ---------- Hadiah ---------- */
  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return true; }
    } catch (_) { /* lanjut ke fallback */ }
    const ta = el('textarea');
    ta.value = text; ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.appendChild(ta);
    ta.select(); ta.setSelectionRange(0, text.length);
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (_) { ok = false; }
    ta.remove();
    return ok;
  }
  const accounts = $('#accounts');
  C.gift.accounts.forEach((a) => {
    const box = el('div', 'account');
    box.appendChild(el('p', 'account__bank', a.bank));
    box.appendChild(el('p', 'account__no', a.number));
    box.appendChild(el('p', 'account__holder', 'a.n. ' + a.holder));
    const b = el('button', 'btn btn--outline');
    b.type = 'button';
    b.innerHTML = '<svg><use href="#i-copy"/></svg><span>Salin nomor rekening</span>';
    b.addEventListener('click', async () => {
      const ok = await copyText(String(a.number));
      toast(ok ? 'Nomor rekening disalin' : 'Gagal menyalin. Salin nomor secara manual.');
    });
    box.appendChild(b);
    accounts.appendChild(box);
  });
  $('#giftAddress').textContent = C.gift.address;

  /* ---------- WhatsApp ---------- */
  function baseUrl() {
    if (C.share.siteUrl) return C.share.siteUrl;
    return location.origin + location.pathname;
  }
  $('#shareBtn').addEventListener('click', () => {
    const text = C.share.message.replace('{guest}', 'Bapak/Ibu/Saudara/i').replace('{url}', baseUrl());
    window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
  });

  /* ---------- Hitung mundur ---------- */
  const target = new Date(C.event.startISO).getTime();
  const pad = (n) => String(n).padStart(2, '0');
  let cdTimer;
  function tick() {
    const diff = target - Date.now();
    if (diff <= 0) {
      clearInterval(cdTimer);
      $('#countdown').hidden = true;
      $('#countDone').hidden = false;
      return;
    }
    const s = Math.floor(diff / 1000);
    $('#cdDays').textContent = Math.floor(s / 86400);
    $('#cdHours').textContent = pad(Math.floor((s % 86400) / 3600));
    $('#cdMins').textContent = pad(Math.floor((s % 3600) / 60));
    $('#cdSecs').textContent = pad(s % 60);
  }
  tick();
  cdTimer = setInterval(tick, 1000);

  /* ---------- Musik ---------- */
  const musicBtn = $('#musicBtn');
  const audio = new Audio();
  audio.src = C.music.src;
  audio.loop = true;
  audio.preload = 'auto';
  audio.volume = Math.min(1, Math.max(0, C.music.volume ?? 0.6));
  let wantPlaying = false;

  function syncMusicUi() {
    const on = !audio.paused;
    musicBtn.classList.toggle('is-playing', on);
    musicBtn.setAttribute('aria-pressed', String(on));
  }
  audio.addEventListener('play', syncMusicUi);
  audio.addEventListener('pause', syncMusicUi);
  audio.addEventListener('error', () => { console.warn('Musik gagal dimuat:', C.music.src); });

  async function playMusic() {
    try { await audio.play(); wantPlaying = true; }
    catch (e) { wantPlaying = false; toast('Musik tidak bisa diputar. Ketuk tombol musik untuk mencoba lagi.'); }
    syncMusicUi();
  }
  musicBtn.addEventListener('click', () => {
    if (audio.paused) playMusic();
    else { audio.pause(); wantPlaying = false; }
  });
  // Jeda otomatis saat tab disembunyikan, lanjut jika sebelumnya berbunyi
  let resumeOnShow = false;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { resumeOnShow = !audio.paused; audio.pause(); }
    else if (resumeOnShow) { audio.play().catch(() => {}); resumeOnShow = false; }
  });

  /* ---------- Buka undangan ---------- */
  const cover = $('#cover');
  $('#openBtn').addEventListener('click', () => {
    document.body.classList.remove('is-locked');
    cover.classList.add('is-open');
    cover.setAttribute('inert', '');
    window.scrollTo(0, 0);
    musicBtn.hidden = false;
    playMusic();
    loadWishes();
  });

  /* ---------- Animasi muncul ---------- */
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    $$('.reveal').forEach((n) => io.observe(n));
  } else {
    $$('.reveal').forEach((n) => n.classList.add('is-in'));
  }

  /* =======================================================
     Google Apps Script (RSVP & ucapan)
     ======================================================= */
  const API = (C.appsScriptUrl || '').trim();

  async function apiFetch(init, query) {
    if (!API) { const e = new Error('NOT_CONFIGURED'); e.code = 'NOT_CONFIGURED'; throw e; }
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 20000);
    try {
      const url = query ? API + (API.includes('?') ? '&' : '?') + query : API;
      const res = await fetch(url, { ...init, signal: ctrl.signal, redirect: 'follow' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.json();
    } finally { clearTimeout(timer); }
  }

  /* ---------- Ucapan & doa ---------- */
  const list = $('#wishesList');
  const moreBtn = $('#moreWishes');
  const PAGE = 6;
  let wishes = [];
  let shown = PAGE;
  let signature = '';
  let loadedOnce = false;

  function parseTs(ts) {
    const d = new Date(String(ts).replace(' ', 'T') + '+07:00');   // server mencatat waktu WIB
    return isNaN(d) ? null : d;
  }
  function ago(d) {
    if (!d) return '';
    const sec = Math.round((d.getTime() - Date.now()) / 1000);
    const rtf = new Intl.RelativeTimeFormat('id', { numeric: 'auto' });
    const steps = [[60, 'second'], [60, 'minute'], [24, 'hour'], [30, 'day'], [12, 'month'], [Infinity, 'year']];
    let v = sec;
    for (const [lim, unit] of steps) {
      if (Math.abs(v) < lim) return rtf.format(Math.round(v), unit);
      v /= lim;
    }
    return '';
  }

  function emptyState() {
    const box = el('div', 'empty');
    box.innerHTML = '<svg><use href="#i-star"/></svg>';
    box.appendChild(el('b', '', 'Belum ada ucapan'));
    box.appendChild(el('p', '', 'Jadilah yang pertama mengirimkan doa untuk Angga dan keluarga melalui formulir di atas.'));
    return box;
  }

  function renderWishes() {
    list.replaceChildren();
    if (!wishes.length) { list.appendChild(emptyState()); moreBtn.hidden = true; return; }
    wishes.slice(0, shown).forEach((w) => {
      const card = el('article', 'wish');
      card.appendChild(el('div', 'wish__avatar', (w.name || '?').trim().charAt(0).toUpperCase()));
      const body = el('div');
      body.appendChild(el('p', 'wish__name', w.name));
      body.appendChild(el('p', 'wish__meta', ago(parseTs(w.timestamp))));
      body.appendChild(el('p', 'wish__text', w.wishes));
      card.appendChild(body);
      list.appendChild(card);
    });
    moreBtn.hidden = wishes.length <= shown;
  }
  moreBtn.addEventListener('click', () => { shown += PAGE; renderWishes(); });

  async function loadWishes() {
    if (!loadedOnce) {
      list.replaceChildren(el('div', 'skeleton'), el('div', 'skeleton'));
    }
    if (!API) { loadedOnce = true; wishes = []; renderWishes(); return; }
    try {
      const data = await apiFetch({ method: 'GET' }, 'action=wishes&_=' + Date.now());
      if (!data || !data.ok || !Array.isArray(data.wishes)) throw new Error('Respons tidak valid');
      const sig = JSON.stringify(data.wishes);
      if (sig !== signature || !loadedOnce) { signature = sig; wishes = data.wishes; renderWishes(); }
      loadedOnce = true;
    } catch (err) {
      console.warn('Gagal memuat ucapan:', err);
      if (!loadedOnce) {
        list.replaceChildren();
        const box = el('div', 'empty');
        box.appendChild(el('b', '', 'Ucapan belum bisa dimuat'));
        box.appendChild(el('p', '', 'Periksa koneksi internet Anda, lalu muat ulang halaman ini.'));
        list.appendChild(box);
      }
    }
  }
  const refreshMs = Math.max(10, C.wishesRefreshSeconds || 30) * 1000;
  setInterval(() => { if (!document.hidden && cover.classList.contains('is-open')) loadWishes(); }, refreshMs);

  /* ---------- Form RSVP ---------- */
  const form = $('#rsvpForm');
  const submitBtn = $('#submitBtn');
  const status = $('#formStatus');
  const countField = $('#countField');
  const wishesInput = $('#fWishes');
  let submitting = false;

  wishesInput.addEventListener('input', () => { $('#wishCount').textContent = wishesInput.value.length; });

  $$('input[name=attendance]', form).forEach((r) => r.addEventListener('change', () => {
    const hadir = form.attendance.value === 'Hadir';
    countField.hidden = !hadir;
  }));

  function setError(name, msg) {
    const p = $('[data-error-for="' + name + '"]', form);
    if (p) { p.textContent = msg || ''; p.closest('.field').classList.toggle('has-error', !!msg); }
  }
  function showStatus(msg, kind) {
    status.textContent = msg || '';
    status.className = 'form-status' + (kind ? ' is-' + kind : '');
  }

  const clean = (s, max) => String(s || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/[ \t]+/g, ' ').trim().slice(0, max);
  const cleanMultiline = (s, max) => String(s || '').replace(/\r/g, '').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').replace(/\n{3,}/g, '\n\n').trim().slice(0, max);

  function validate() {
    let ok = true;
    ['name', 'attendance', 'count', 'wishes'].forEach((n) => setError(n, ''));
    const name = clean(form.name.value, 80);
    if (name.length < 2) { setError('name', 'Tulis nama lengkap Anda (minimal 2 huruf).'); ok = false; }
    if (!form.attendance.value) { setError('attendance', 'Pilih Hadir atau Tidak Hadir.'); ok = false; }
    if (form.attendance.value === 'Hadir') {
      const n = Number(form.count.value);
      if (!Number.isInteger(n) || n < 1 || n > 10) { setError('count', 'Pilih jumlah tamu antara 1 dan 10.'); ok = false; }
    }
    if (wishesInput.value.length > 500) { setError('wishes', 'Ucapan maksimal 500 karakter.'); ok = false; }
    return ok;
  }

  // Cegah kiriman ganda: tombol dikunci saat proses + sidik jari kiriman terakhir disimpan 10 menit
  const FP_KEY = 'wk_last_submit';
  const fingerprint = (p) => [p.name, p.attendance, p.count, p.wishes].join('|').toLowerCase();
  function recentlySent(fp) {
    try {
      const v = JSON.parse(localStorage.getItem(FP_KEY) || 'null');
      return !!v && v.fp === fp && Date.now() - v.t < 10 * 60 * 1000;
    } catch (_) { return false; }
  }
  function rememberSent(fp) { try { localStorage.setItem(FP_KEY, JSON.stringify({ fp, t: Date.now() })); } catch (_) {} }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (submitting) return;
    showStatus('');
    if (!validate()) {
      const firstErr = $('.has-error', form);
      if (firstErr) firstErr.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const hadir = form.attendance.value === 'Hadir';
    const payload = {
      name: clean(form.name.value, 80),
      attendance: form.attendance.value,
      count: hadir ? Number(form.count.value) : 0,
      wishes: cleanMultiline(wishesInput.value, 500),
      website: form.website.value            // jebakan bot
    };
    const fp = fingerprint(payload);
    if (recentlySent(fp)) { showStatus('Konfirmasi ini sudah terkirim. Terima kasih.', 'ok'); return; }

    submitting = true;
    submitBtn.disabled = true;
    submitBtn.querySelector('span').textContent = 'Mengirim…';
    try {
      const res = await apiFetch({
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },   // "simple request": tanpa preflight CORS
        body: JSON.stringify(payload)
      });
      if (!res || !res.ok) throw new Error((res && res.error) || 'Server menolak data');
      rememberSent(fp);
      showStatus(hadir ? 'Terima kasih, konfirmasi kehadiran Anda sudah kami terima.' : 'Terima kasih atas konfirmasinya. Doa Anda sangat berarti bagi kami.', 'ok');
      toast('Konfirmasi terkirim');
      if (payload.wishes) {
        const now = new Date();
        const wib = new Date(now.getTime() + 7 * 3600 * 1000).toISOString().slice(0, 19).replace('T', ' ');
        wishes.unshift({ name: payload.name, wishes: payload.wishes, timestamp: wib });
        signature = JSON.stringify(wishes);
        renderWishes();
      }
      form.reset();
      $('#wishCount').textContent = '0';
      countField.hidden = false;
    } catch (err) {
      console.warn('RSVP gagal:', err);
      if (err.code === 'NOT_CONFIGURED') showStatus('Formulir belum terhubung ke Google Sheets. Silakan hubungi keluarga untuk konfirmasi.', 'err');
      else if (err.name === 'AbortError') showStatus('Koneksi terlalu lama. Periksa internet Anda lalu coba lagi.', 'err');
      else showStatus('Konfirmasi belum terkirim. Periksa koneksi internet Anda lalu coba lagi.', 'err');
    } finally {
      submitting = false;
      submitBtn.disabled = false;
      submitBtn.querySelector('span').textContent = 'Kirim Konfirmasi';
    }
  });
})();
