/* Susun Kata — permainan membentuk kata Bahasa Indonesia dari huruf kata awal. */
{
  'use strict';

  // ---------- data ----------
  const KAMUS = new Set((window.KAMUS_KBBI || '').split(' ').filter(Boolean));
  const SARAN = ['LITERASI', 'INDONESIA', 'PENDIDIKAN', 'PERPUSTAKAAN', 'NUSANTARA', 'PAHLAWAN',
    'MATAHARI', 'KEMERDEKAAN', 'PENGETAHUAN', 'PERSAHABATAN', 'LINGKUNGAN', 'PETUALANGAN'];
  const WARNA = ['var(--p0)', 'var(--p1)', 'var(--p2)', 'var(--p3)'];
  const KUNCI = 'susunKata.atur.v1';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const acak = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const bersih = s => String(s || '').toLowerCase().replace(/[^a-z]/g, '');
  const fmtWaktu = d => { d = Math.max(0, Math.ceil(d)); return `${Math.floor(d / 60)}:${String(d % 60).padStart(2, '0')}`; };
  const poinKata = k => k.length;

  function hitung(kata) { const m = {}; for (const c of kata) m[c] = (m[c] || 0) + 1; return m; }

  /** Semua kata KBBI yang dapat dibentuk dari huruf kata awal. */
  function kataMungkin(awal, minH, ulang) {
    const stok = hitung(awal), hasil = [];
    for (const k of KAMUS) {
      if (k.length < minH || k === awal) continue;
      if (!ulang && k.length > awal.length) continue;
      const pakai = {};
      let ok = true;
      for (const c of k) {
        if (!stok[c]) { ok = false; break; }
        if (!ulang && (pakai[c] = (pakai[c] || 0) + 1) > stok[c]) { ok = false; break; }
      }
      if (ok) hasil.push(k);
    }
    return hasil;
  }

  // ---------- suara ----------
  let audio = null;
  function nada(frek, dur = 0.12, tipe = 'sine', vol = 0.15, tunda = 0) {
    if (!atur.suara) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const t = audio.currentTime + tunda, o = audio.createOscillator(), g = audio.createGain();
      o.type = tipe; o.frequency.value = frek;
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g).connect(audio.destination); o.start(t); o.stop(t + dur);
    } catch (e) { /* suara tidak tersedia */ }
  }
  const bunyi = {
    benar: () => { nada(660); nada(880, 0.16, 'sine', 0.15, 0.09); },
    salah: () => nada(180, 0.22, 'square', 0.08),
    detak: () => nada(1000, 0.05, 'square', 0.05),
    habis: () => { nada(520, 0.25, 'triangle', 0.2); nada(390, 0.25, 'triangle', 0.2, 0.22); nada(260, 0.5, 'triangle', 0.2, 0.44); },
  };

  // ---------- pengaturan ----------
  const bawaan = { kata: 'LITERASI', pemain: 1, nama: ['Pemain 1', 'Pemain 2', 'Pemain 3', 'Pemain 4'], mode: 'gilir', detik: 180, minHuruf: 2, ulang: false, suara: true };
  let atur = { ...bawaan };
  try { atur = { ...bawaan, ...JSON.parse(localStorage.getItem(KUNCI) || '{}') }; } catch (e) { /* abaikan */ }
  const simpan = () => { try { localStorage.setItem(KUNCI, JSON.stringify(atur)); } catch (e) { /* abaikan */ } };

  const form = $('#form-atur'), inKata = $('#in-kata');

  function isiForm() {
    inKata.value = atur.kata;
    $$('input[name=pemain]').forEach(r => { r.checked = +r.value === atur.pemain; });
    $$('input[name=mode]').forEach(r => { r.checked = r.value === atur.mode; });
    const preset = [60, 120, 180, 300].includes(atur.detik);
    $$('input[name=waktu]').forEach(r => { r.checked = preset ? +r.value === atur.detik : r.value === 'lain'; });
    $('#in-menit').value = Math.floor(atur.detik / 60);
    $('#in-detik').value = atur.detik % 60;
    $('#in-min').value = atur.minHuruf;
    $('#in-ulang').checked = atur.ulang;
    $('#in-suara').checked = atur.suara;
    $('#saran-kata').innerHTML = SARAN.map(k => `<button type="button" class="chip" data-kata="${k}">${k}</button>`).join('');
    perbaruiForm();
  }

  function bacaForm() {
    const p = +$('input[name=pemain]:checked').value;
    const w = $('input[name=waktu]:checked').value;
    const detik = w === 'lain'
      ? Math.min(1800, Math.max(15, (+$('#in-menit').value || 0) * 60 + (+$('#in-detik').value || 0)))
      : +w;
    const nama = atur.nama.slice();
    $$('#nama-pemain input').forEach((el, i) => { nama[i] = el.value.trim() || `Pemain ${i + 1}`; });
    atur = {
      kata: bersih(inKata.value).toUpperCase(), pemain: p, nama,
      mode: $('input[name=mode]:checked').value, detik,
      minHuruf: +$('#in-min').value, ulang: $('#in-ulang').checked, suara: $('#in-suara').checked,
    };
  }

  let tundaInfo = 0;
  function perbaruiForm() {
    const p = +$('input[name=pemain]:checked').value;
    const wadah = $('#nama-pemain');
    const lama = $$('input', wadah).map(el => el.value);
    wadah.innerHTML = Array.from({ length: p }, (_, i) =>
      `<label style="--warna:${WARNA[i]}"><input type="text" maxlength="16" value="${esc(lama[i] ?? atur.nama[i] ?? `Pemain ${i + 1}`)}" aria-label="Nama pemain ${i + 1}"></label>`).join('');
    $('#baris-mode').hidden = p === 1;
    $('#info-mode').textContent = $('input[name=mode]:checked').value === 'gilir'
      ? 'Pemain bermain satu per satu dengan kata awal yang sama; masing-masing mendapat waktu penuh. Cocok untuk satu laptop atau proyektor.'
      : 'Layar dibagi untuk semua pemain dan waktu berjalan bersamaan. Cocok untuk layar sentuh atau papan interaktif. Dengan papan ketik, ketuk panel pemain dulu sebelum mengetik.';
    $('#waktu-lain').hidden = $('input[name=waktu]:checked').value !== 'lain';
    const k = bersih(inKata.value);
    $$('#saran-kata .chip').forEach(c => c.setAttribute('aria-pressed', String(c.dataset.kata.toLowerCase() === k)));
    $('#pratinjau-ubin').innerHTML = k.toUpperCase().split('').map(c =>
      `<span class="ubin" style="--rot:${(Math.random() * 10 - 5).toFixed(1)}deg">${c}</span>`).join('');
    clearTimeout(tundaInfo);
    tundaInfo = setTimeout(infoKata, 150);
  }

  function infoKata() {
    const k = bersih(inKata.value), info = $('#info-kata'), btn = $('#btn-mulai');
    if (k.length < 3) { info.innerHTML = 'Kata awal minimal 3 huruf, hanya huruf A–Z.'; btn.disabled = true; return; }
    const minH = +$('#in-min').value, ulang = $('#in-ulang').checked;
    const n = kataMungkin(k, minH, ulang).length;
    const bukanKbbi = KAMUS.has(k) ? '' : ' Kata awal ini tidak ada di KBBI, tetapi tetap bisa dipakai.';
    const sedikit = n < 5 ? ' Pilih kata yang lebih panjang agar lebih seru.' : '';
    info.innerHTML = `Sekitar <b>${n} kata</b> KBBI dapat dibentuk (info untuk guru, tidak tampil saat bermain).${bukanKbbi}${sedikit}`;
    btn.disabled = false;
  }

  form.addEventListener('input', e => { if (e.target.closest('#nama-pemain')) return; perbaruiForm(); });
  form.addEventListener('change', e => { if (e.target.closest('#nama-pemain')) return; perbaruiForm(); });
  inKata.addEventListener('input', () => {
    const pos = inKata.selectionStart;
    inKata.value = inKata.value.toUpperCase().replace(/[^A-Z]/g, '');
    inKata.setSelectionRange(pos, pos);
  });
  $('#saran-kata').addEventListener('click', e => {
    const c = e.target.closest('.chip'); if (!c) return;
    inKata.value = c.dataset.kata; perbaruiForm();
  });
  $('#btn-acak-kata').addEventListener('click', () => {
    const lain = SARAN.filter(k => k !== inKata.value);
    inKata.value = lain[Math.floor(Math.random() * lain.length)]; perbaruiForm();
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    bacaForm();
    if (atur.kata.length < 3) return;
    simpan();
    mulaiPermainan();
  });

  // ---------- layar ----------
  function tampil(id) {
    $$('.layar').forEach(l => l.classList.toggle('aktif', l.id === id));
    window.scrollTo(0, 0);
  }

  // ---------- permainan ----------
  let main = null;   // keadaan permainan berjalan
  let panels = [];   // panel yang sedang tampil

  function mulaiPermainan() {
    const awal = atur.kata.toLowerCase();
    main = {
      awal, huruf: awal.split(''),
      pemain: Array.from({ length: atur.pemain }, (_, i) => ({ nama: atur.nama[i], warna: WARNA[i], kata: [], ditolak: [], disetujui: new Set() })),
      gilir: atur.pemain > 1 && atur.mode === 'gilir',
      giliran: 0, sisa: atur.detik, akhir: 0, interval: 0, jeda: false, detakTerakhir: -1,
    };
    $('#bilah-kata').innerHTML = main.huruf.map(c => `<span class="ubin">${c.toUpperCase()}</span>`).join('');
    $('#btn-stop').textContent = main.gilir ? 'Akhiri giliran' : 'Akhiri';
    if (main.gilir) layarGiliran('');
    else mulaiRonde(main.pemain.map((_, i) => i));
  }

  function layarGiliran(sebelum) {
    const p = main.pemain[main.giliran];
    $('#giliran-sebelum').innerHTML = sebelum;
    $('#giliran-judul').textContent = `Giliran ${p.nama}`;
    $('#giliran-judul').style.color = p.warna;
    $('#giliran-sub').textContent = `Waktu ${fmtWaktu(atur.detik)}. Pemain lain jangan melihat layar dulu, ya.`;
    tampil('layar-giliran');
    $('#btn-giliran').focus();
  }

  $('#btn-giliran').addEventListener('click', () => mulaiRonde([main.giliran]));

  function mulaiRonde(idx) {
    const arena = $('#arena');
    arena.className = `arena n${idx.length}`;
    arena.innerHTML = '';
    panels = idx.map(i => buatPanel(i, arena));
    fokuskan(panels[0]);
    tampil('layar-main');
    main.sisa = atur.detik; main.jeda = false; main.detakTerakhir = -1;
    $('#tirai-jeda').hidden = true;
    jalankanJam();
  }

  // ---------- jam ----------
  function jalankanJam() {
    main.akhir = Date.now() + main.sisa * 1000;
    clearInterval(main.interval);
    main.interval = setInterval(detakJam, 200);
    detakJam();
  }
  function detakJam() {
    main.sisa = Math.max(0, (main.akhir - Date.now()) / 1000);
    gambarJam();
    const s = Math.ceil(main.sisa);
    if (s <= 10 && s > 0 && s !== main.detakTerakhir) { main.detakTerakhir = s; bunyi.detak(); }
    if (main.sisa <= 0) selesaiRonde(true);
  }
  function gambarJam() {
    $('#jam-teks').textContent = fmtWaktu(main.sisa);
    $('#jam-isi').style.width = `${(main.sisa / atur.detik) * 100}%`;
    $('#jam').classList.toggle('kritis', main.sisa <= 10);
  }
  function jeda(ya) {
    if (!main || main.sisa <= 0) return;
    main.jeda = ya;
    if (ya) { clearInterval(main.interval); main.sisa = Math.max(0, (main.akhir - Date.now()) / 1000); }
    else jalankanJam();
    $('#tirai-jeda').hidden = !ya;
    $('#btn-jeda').textContent = ya ? 'Lanjut' : 'Jeda';
    if (ya) $('#btn-lanjut').focus();
  }
  $('#btn-jeda').addEventListener('click', () => jeda(!main.jeda));
  $('#btn-lanjut').addEventListener('click', () => jeda(false));
  $('#btn-layar').addEventListener('click', () => {
    try {
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen().catch(() => {});
    } catch (e) { /* tidak didukung */ }
  });

  let jedaSebelumKonfirm = false;
  $('#btn-stop').addEventListener('click', () => {
    jedaSebelumKonfirm = main.jeda;
    if (!main.jeda) jeda(true);
    $('#tirai-jeda').hidden = true;
    $('#konfirm-judul').textContent = main.gilir ? 'Akhiri giliran ini sekarang?' : 'Akhiri permainan sekarang?';
    $('#tirai-konfirm').hidden = false;
    $('#btn-konfirm-tidak').focus();
  });
  $('#btn-konfirm-tidak').addEventListener('click', () => {
    $('#tirai-konfirm').hidden = true;
    if (!jedaSebelumKonfirm) jeda(false); else $('#tirai-jeda').hidden = false;
  });
  $('#btn-konfirm-ya').addEventListener('click', () => {
    $('#tirai-konfirm').hidden = true;
    selesaiRonde(false);
  });

  function selesaiRonde(habis) {
    clearInterval(main.interval);
    main.sisa = 0; main.jeda = false;
    $('#btn-jeda').textContent = 'Jeda';
    $('#tirai-jeda').hidden = true;
    gambarJam();
    if (habis) bunyi.habis();
    panels = [];
    if (main.gilir && main.giliran < main.pemain.length - 1) {
      const p = main.pemain[main.giliran];
      main.giliran++;
      layarGiliran(`${habis ? 'Waktu habis!' : 'Giliran selesai.'} ${esc(p.nama)} menemukan <b>${p.kata.length} kata</b>.`);
    } else {
      tampilHasil();
    }
  }

  // ---------- panel pemain ----------
  function buatPanel(i, arena) {
    const p = main.pemain[i];
    const el = document.createElement('section');
    el.className = 'panel';
    el.style.setProperty('--warna', p.warna);
    el.style.setProperty('--n', Math.max(main.huruf.length, 6));
    el.setAttribute('aria-label', `Panel ${p.nama}`);
    el.innerHTML = `
      <div class="panel-kepala">
        <h3>${esc(p.nama)}</h3>
        <div class="skor"><span data-skor>0</span><small data-jml>0 kata</small></div>
      </div>
      <div class="panel-badan">
        <div class="susunan" data-susunan aria-live="polite"></div>
        <div class="papan" data-papan></div>
        <div class="kendali">
          <button type="button" class="btn" data-aksi="hapus" title="Backspace">Hapus</button>
          <button type="button" class="btn" data-aksi="kosong" title="Esc">Ulang</button>
          <button type="button" class="btn" data-aksi="acak" title="Spasi">Acak</button>
          <button type="button" class="btn kirim" data-aksi="kirim" title="Enter">Kirim</button>
        </div>
        <p class="pesan" data-pesan aria-live="polite"></p>
        <p class="temuan-judul" data-judul-temuan>Kata yang ditemukan</p>
        <ul class="temuan" data-temuan></ul>
      </div>`;
    arena.appendChild(el);
    const pn = { i, p, el, urutan: acak(main.huruf.map((_, j) => j)), susunan: [] };
    el.addEventListener('pointerdown', () => fokuskan(pn));
    // klik tetikus tidak memindahkan fokus ke tombol, agar Enter/Spasi tetap untuk permainan
    el.addEventListener('mousedown', e => { if (e.target.closest('button')) e.preventDefault(); });
    el.addEventListener('click', e => {
      const u = e.target.closest('[data-ubin]');
      if (u) return tambahHuruf(pn, +u.dataset.ubin);
      const a = e.target.closest('[data-aksi]');
      if (a) aksi(pn, a.dataset.aksi);
    });
    gambarPapan(pn); gambarSusunan(pn); gambarTemuan(pn);
    return pn;
  }

  function fokuskan(pn) {
    panels.forEach(x => x.el.classList.toggle('fokus', x === pn && panels.length > 1));
    main.aktif = pn;
  }

  function gambarPapan(pn) {
    const dipakai = new Set(pn.susunan.map(s => s.ubin));
    $('[data-papan]', pn.el).innerHTML = pn.urutan.map(j => {
      const c = main.huruf[j];
      const mati = !atur.ulang && dipakai.has(j);
      return `<button type="button" class="ubin" data-ubin="${j}" ${mati ? 'disabled' : ''} aria-label="Huruf ${c.toUpperCase()}">${c.toUpperCase()}</button>`;
    }).join('');
  }

  function gambarSusunan(pn) {
    const kata = pn.susunan.map(s => s.huruf).join('');
    $('[data-susunan]', pn.el).innerHTML = kata
      ? kata.toUpperCase().split('').map(c => `<span class="ubin">${c}</span>`).join('')
      : '<span class="kosong">Ketuk huruf atau ketik untuk menyusun kata</span>';
  }

  function gambarTemuan(pn, baru) {
    const p = pn.p;
    const skor = p.kata.reduce((t, k) => t + poinKata(k), 0);
    $('[data-skor]', pn.el).textContent = skor;
    $('[data-jml]', pn.el).textContent = `${p.kata.length} kata`;
    $('[data-temuan]', pn.el).innerHTML = p.kata.slice().reverse().map(k =>
      `<li class="${k === baru ? 'baru' : ''}">${k.toUpperCase()}<small>+${poinKata(k)}</small></li>`).join('');
  }

  function tambahHuruf(pn, j) {
    if (main.jeda || main.sisa <= 0) return;
    if (!atur.ulang && pn.susunan.some(s => s.ubin === j)) return;
    if (pn.susunan.length >= 24) return;
    pn.susunan.push({ huruf: main.huruf[j], ubin: j });
    gambarPapan(pn); gambarSusunan(pn); pesan(pn, '');
  }

  function aksi(pn, a) {
    if (main.jeda || main.sisa <= 0) return;
    if (a === 'hapus') pn.susunan.pop();
    else if (a === 'kosong') pn.susunan = [];
    else if (a === 'acak') pn.urutan = acak(pn.urutan);
    else if (a === 'kirim') return kirim(pn);
    gambarPapan(pn); gambarSusunan(pn);
  }

  function pesan(pn, teks, jenis = '') {
    const el = $('[data-pesan]', pn.el);
    el.textContent = teks; el.className = `pesan ${jenis}`;
  }

  function tolak(pn, teks) {
    pesan(pn, teks, 'salah'); bunyi.salah();
    const s = $('[data-susunan]', pn.el);
    s.classList.remove('goyang'); void s.offsetWidth; s.classList.add('goyang');
  }

  function kirim(pn) {
    const kata = pn.susunan.map(s => s.huruf).join('');
    const p = pn.p;
    if (!kata) return;
    if (kata.length < atur.minHuruf) return tolak(pn, `Kata minimal ${atur.minHuruf} huruf.`);
    const gagal = teks => { pn.susunan = []; gambarPapan(pn); gambarSusunan(pn); tolak(pn, teks); };
    if (kata === main.awal) return gagal('Kata awal tidak dihitung. Cari kata lain!');
    if (p.kata.includes(kata)) return gagal(`${kata.toUpperCase()} sudah ditemukan.`);
    if (!KAMUS.has(kata)) {
      if (!p.ditolak.includes(kata)) p.ditolak.push(kata);
      return gagal(`${kata.toUpperCase()} tidak ada di KBBI. Guru dapat meninjaunya di akhir.`);
    }
    p.kata.push(kata);
    pn.susunan = [];
    bunyi.benar();
    pesan(pn, `Bagus! ${kata.toUpperCase()} +${poinKata(kata)} poin`, 'ok');
    gambarPapan(pn); gambarSusunan(pn); gambarTemuan(pn, kata);
  }

  // papan ketik: diarahkan ke panel yang sedang aktif
  document.addEventListener('keydown', e => {
    if (!$('#layar-main').classList.contains('aktif') || !main || !main.aktif) return;
    if (!$('#tirai-konfirm').hidden) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (main.jeda) { if (e.key === 'Escape' || e.key === ' ') { e.preventDefault(); jeda(false); } return; }
    const pn = main.aktif;
    const k = e.key.toLowerCase();
    if (e.key === 'Enter') { e.preventDefault(); kirim(pn); }
    else if (e.key === 'Backspace') { e.preventDefault(); aksi(pn, 'hapus'); }
    else if (e.key === 'Escape') { e.preventDefault(); aksi(pn, 'kosong'); }
    else if (e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); aksi(pn, 'acak'); }
    else if (/^[a-z]$/.test(k)) {
      const dipakai = new Set(pn.susunan.map(s => s.ubin));
      const j = pn.urutan.find(x => main.huruf[x] === k && (atur.ulang || !dipakai.has(x)));
      if (j === undefined) tolak(pn, main.huruf.includes(k) ? `Huruf ${k.toUpperCase()} sudah terpakai semua.` : `Tidak ada huruf ${k.toUpperCase()}.`);
      else tambahHuruf(pn, j);
    }
  });

  // ---------- hasil ----------
  const skorPemain = p => p.kata.reduce((t, k) => t + poinKata(k), 0) + [...p.disetujui].reduce((t, k) => t + poinKata(k), 0);
  const semuaKata = p => p.kata.concat([...p.disetujui]);

  function tampilHasil() {
    tampil('layar-hasil');
    $('#hasil-sub').textContent = `Kata awal ${main.awal.toUpperCase()} · ${fmtWaktu(atur.detik)} ${main.gilir ? 'per pemain' : ''}`.trim();
    gambarHasil();
    gambarTinjau();
    gambarMungkin();
  }

  function gambarHasil() {
    const urut = main.pemain.map((p, i) => ({ p, i, skor: skorPemain(p) })).sort((a, b) => b.skor - a.skor || b.p.kata.length - a.p.kata.length);
    const tertinggi = urut[0].skor;
    let peringkat = 0, sebelum = null;
    $('#podium').innerHTML = urut.map((u, n) => {
      if (u.skor !== sebelum) { peringkat = n + 1; sebelum = u.skor; }
      const juara = main.pemain.length > 1 && u.skor === tertinggi && tertinggi > 0;
      const kata = semuaKata(u.p);
      const terpanjang = kata.slice().sort((a, b) => b.length - a.length)[0];
      return `<div class="podium-item ${juara ? 'juara' : ''}" style="--warna:${u.p.warna}">
        <div class="peringkat">${main.pemain.length > 1 ? (juara ? 'Juara' : `Peringkat ${peringkat}`) : 'Skor kamu'}</div>
        <h3>${esc(u.p.nama)}</h3>
        <div class="angka">${u.skor}</div>
        <p>${kata.length} kata${terpanjang ? ` · terpanjang <b>${terpanjang.toUpperCase()}</b>` : ''}</p>
      </div>`;
    }).join('');
    $('#rincian').innerHTML = main.pemain.map(p => {
      const kata = semuaKata(p).sort((a, b) => b.length - a.length || a.localeCompare(b));
      return `<section class="kartu-hasil pemain" style="--warna:${p.warna}">
        <h3>${esc(p.nama)}</h3>
        ${kata.length ? `<ul class="temuan">${kata.map(k => `<li>${k.toUpperCase()}<small>+${poinKata(k)}</small></li>`).join('')}</ul>` : '<p class="info">Belum ada kata yang diterima.</p>'}
      </section>`;
    }).join('');
  }

  function gambarTinjau() {
    const ada = main.pemain.some(p => p.ditolak.length);
    $('#kotak-tinjau').hidden = !ada;
    $('#tinjau').innerHTML = main.pemain.map((p, i) => !p.ditolak.length ? '' :
      `<div class="tinjau-baris" style="--warna:${p.warna}"><span class="siapa">${esc(p.nama)}</span>
        ${p.ditolak.map(k => {
          const ok = p.disetujui.has(k);
          return `<span class="tinjau-kata ${ok ? 'setuju' : ''}">${k.toUpperCase()}<button type="button" data-p="${i}" data-k="${k}" aria-pressed="${ok}">${ok ? 'Disetujui' : 'Setujui'}</button></span>`;
        }).join('')}</div>`).join('');
  }

  $('#tinjau').addEventListener('click', e => {
    const b = e.target.closest('button[data-k]'); if (!b) return;
    const p = main.pemain[+b.dataset.p], k = b.dataset.k;
    if (p.disetujui.has(k)) p.disetujui.delete(k); else p.disetujui.add(k);
    gambarHasil(); gambarTinjau(); gambarMungkin();
    const lagi = $(`#tinjau button[data-p="${b.dataset.p}"][data-k="${k}"]`);
    if (lagi) lagi.focus();
  });

  function gambarMungkin() {
    const daftar = kataMungkin(main.awal, atur.minHuruf, atur.ulang);
    const ketemu = new Set(main.pemain.flatMap(semuaKata));
    const nKetemu = daftar.filter(k => ketemu.has(k)).length;
    $('#mungkin-judul').textContent = `Kata yang bisa dibentuk: ${daftar.length} kata, ditemukan ${nKetemu}`;
    const grup = {};
    daftar.forEach(k => { (grup[k.length] = grup[k.length] || []).push(k); });
    const panjang = Object.keys(grup).map(Number).sort((a, b) => b - a);
    $('#mungkin').innerHTML = panjang.map(n => {
      const isi = grup[n].sort();
      const dapat = isi.filter(k => ketemu.has(k)).length;
      return `<details class="mungkin-grup semua" ${isi.length <= 40 ? 'open' : ''}>
        <summary>${n} huruf · ${isi.length} kata${dapat ? ` (ditemukan ${dapat})` : ''}</summary>
        <ul class="temuan">${isi.map(k => `<li class="${ketemu.has(k) ? 'ketemu' : ''}">${k.toUpperCase()}</li>`).join('')}</ul>
      </details>`;
    }).join('') || '<p class="info">Tidak ada kata KBBI yang dapat dibentuk.</p>';
  }

  $('#btn-ulang').addEventListener('click', mulaiPermainan);
  $('#btn-atur').addEventListener('click', () => { main = null; isiForm(); tampil('layar-atur'); });

  // ---------- mulai ----------
  isiForm();
  const memuat = $('#memuat');
  if (KAMUS.size) memuat.remove();
  else memuat.textContent = 'Kamus gagal dimuat. Pastikan berkas js/kamus.js ada.';
}
