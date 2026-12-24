// =====================================================================
//  KONEKSI KE BACKEND (Google Apps Script REST API) + Mode Demo
// =====================================================================
const GAS_URL = (window.APP_CONFIG && window.APP_CONFIG.GAS_URL || '').trim();
const IS_DEMO = !GAS_URL || /GANTI|XXXX/.test(GAS_URL) || !/^https:\/\/script\.google\.com\//.test(GAS_URL);
const TOKEN_KEY = 'sigma_token';
// Versi tampilan web. Harus sama dengan VERSI_SIGMA di Kode.gs (dicek saat build).
const VERSI_WEB = '2026.12.24.2';

const Sesi = {
  get token() { try { return localStorage.getItem(TOKEN_KEY) || ''; } catch (e) { return ''; } },
  set token(v) { try { v ? localStorage.setItem(TOKEN_KEY, v) : localStorage.removeItem(TOKEN_KEY); } catch (e) { } }
};

let _demoSiap = null;
function siapkanDemo() {
  if (_demoSiap) return _demoSiap;
  _demoSiap = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'js/demo-backend.js';
    s.onload = () => { try { window.SigmaDemo.siapkan(); resolve(); } catch (e) { reject(e); } };
    s.onerror = () => reject(new Error('Gagal memuat mode demo.'));
    document.head.appendChild(s);
  });
  return _demoSiap;
}

// ---------- Cache baca di browser ----------
// Hanya untuk MENAMPILKAN data lebih cepat. Penyimpanan (nilai, kehadiran, jurnal, dll.) selalu langsung
// dikirim ke server/Google Sheets seperti biasa — cache ini tidak pernah menyimpan atau mengubah data.
const AKSI_BACA = new Set(['agenda.data', 'agenda.rekap', 'ttd.saya', 'foto.saya', 'pengingat.jurnal', 'kelengkapan.data', 'kapasitas.data', 'kesehatan.data', 'jurnal.absen', 'peringatan.dini', 'dash.guru', 'dash.kurikulum', 'nilai.lembar', 'hadir.lembar', 'bobot.list', 'rekap.data', 'progress.data',
  'laporan.daftar', 'laporan.data', 'laporan.pratinjau', 'jurnal.bulan', 'perwalian.data', 'arsip.cari', 'guru.list', 'pengajuan.list', 'log.list']);
// Lembar yang diisi guru hanya ditampilkan dari cache bila masih baru (tidak pernah memakai data lama)
const AKSI_ISIAN = new Set(['nilai.lembar', 'hadir.lembar', 'bobot.list']);
// Layar yang boleh tampil seketika dengan data sebelumnya lalu diperbarui otomatis bila ada yang berubah
const AKSI_SEGARKAN_BELAKANG = new Set(['rekap.data', 'progress.data', 'laporan.daftar', 'laporan.pratinjau', 'jurnal.bulan', 'dash.guru']);
const CACHE_BARU_MS = 180000, CACHE_BASI_MS = 1800000;
// Setelah menyimpan, hanya layar yang terpengaruh yang dimuat ulang dari server
const _N = ['nilai.lembar', 'rekap.data', 'progress.data', 'laporan.daftar', 'laporan.data', 'laporan.pratinjau', 'dash.guru', 'dash.kurikulum', 'perwalian.data', 'arsip.cari', 'peringatan.dini'];
const TERDAMPAK = {
  'nilai.simpan': _N, 'nilai.remedial': _N, 'nilai.hapus': _N,
  // kehadiran juga mengisi kolom siswa tidak hadir di Jurnal & Agenda Kelas
  'hadir.simpan': ['hadir.lembar', 'jurnal.absen', 'jurnal.bulan', 'agenda.data'].concat(_N.slice(1)),
  'bobot.simpan': ['bobot.list'].concat(_N.slice(1)),
  'bobot.final': ['bobot.list', 'rekap.data', 'dash.kurikulum', 'peringatan.dini'], 'bobot.ajukan': ['bobot.list', 'pengajuan.list', 'dash.guru', 'dash.kurikulum'],
  'jurnal.simpan': ['jurnal.bulan', 'dash.guru', 'dash.kurikulum', 'agenda.data', 'agenda.rekap', 'pengingat.jurnal'], 'jurnal.hapus': ['jurnal.bulan', 'dash.guru', 'dash.kurikulum', 'agenda.data', 'agenda.rekap', 'pengingat.jurnal'],
  'pengingat.catat': ['pengingat.jurnal'], 'kapasitas.rapikan': ['kapasitas.data'],
  'foto.simpan': ['foto.saya'], 'foto.hapus': ['foto.saya'], 'ttd.simpan': ['ttd.saya', 'agenda.data', 'kelengkapan.data'], 'ttd.hapus': ['ttd.saya', 'agenda.data', 'kelengkapan.data'], 'jurnal.kirim': ['jurnal.bulan', 'dash.guru', 'dash.kurikulum', 'arsip.cari'],
  'rekap.deskripsi': ['rekap.data', 'laporan.data', 'laporan.pratinjau', 'perwalian.data', 'arsip.cari'],
  'rekap.perbaikan': ['rekap.data', 'laporan.data', 'laporan.pratinjau', 'arsip.cari', 'perwalian.data', 'dash.kurikulum', 'peringatan.dini'],
  // materi baru/ganti nama: hanya layar yang menampilkan nama materi yang dimuat ulang (bukan seluruh cache)
  'materi.tambah': ['nilai.lembar', 'progress.data'],
  'materi.ubah': ['nilai.lembar', 'rekap.data', 'progress.data', 'laporan.daftar', 'laporan.data', 'laporan.pratinjau', 'perwalian.data'],
  'rekap.finalisasi': _N.concat(['pengajuan.list']), 'rekap.ajukan': ['rekap.data', 'pengajuan.list', 'dash.guru', 'dash.kurikulum'],
  'laporan.buat': ['laporan.daftar', 'laporan.data', 'laporan.pratinjau', 'arsip.cari', 'dash.guru', 'dash.kurikulum'],
  'laporan.kirim': ['laporan.daftar', 'laporan.data', 'laporan.pratinjau', 'arsip.cari', 'dash.guru', 'dash.kurikulum']
};
const TANPA_EFEK = new Set(['boot', 'ping', 'auth.info', 'batch', 'laporan.html', 'jurnal.html', 'cetak.html', 'email.tes']);
const _cacheBaca = new Map(), _sedangJalan = new Map();
let _genTulis = 0;
function bersihkanCacheBaca() { _cacheBaca.clear(); _genTulis++; }
function buangCache(aksiList) { const set = new Set(aksiList); for (const k of [..._cacheBaca.keys()]) if (set.has(k.split('|')[0])) _cacheBaca.delete(k); _genTulis++; }
// Kunci cache tidak bergantung urutan properti
function jsonUrut(o) { return JSON.stringify(o, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.keys(v).sort().reduce((a, x) => { a[x] = v[x]; return a; }, {}) : v); }
function kunciBaca(action, data) { return action + '|' + Sesi.token.slice(-16) + '|' + jsonUrut(data || {}); }

/**
 * Memanggil aksi API. Token dikirim di body POST (tidak pernah di URL).
 * Mengembalikan objek { success, data, message, code }.
 * opts.segar = true → abaikan cache baca.
 */
async function api(action, data = {}, opts = {}) {
  if (IS_DEMO || !AKSI_BACA.has(action)) {
    const r = await apiKirim(action, data, opts);
    if (!IS_DEMO && !TANPA_EFEK.has(action)) {
      if (TERDAMPAK[action]) buangCache(TERDAMPAK[action]); else bersihkanCacheBaca();
      if (r.success && (typeof App !== 'undefined') && App.setelahSimpan) App.setelahSimpan();
    }
    return r;
  }
  const k = kunciBaca(action, data);
  if ((typeof App !== 'undefined') && App.catatPilihan) App.catatPilihan(data);
  if (!opts.segar) {
    const c = _cacheBaca.get(k), umur = c ? Date.now() - c.t : Infinity;
    if (c && umur < CACHE_BARU_MS) return JSON.parse(c.s);
    if (_sedangJalan.has(k)) { const s = await _sedangJalan.get(k); if (s) return JSON.parse(s); }
    else if (c && umur < CACHE_BASI_MS && AKSI_SEGARKAN_BELAKANG.has(action)) {
      // tampil seketika, perbarui di belakang; layar diperbarui sendiri bila datanya berubah
      const rute = (typeof App !== 'undefined') ? App.rute : '', tok = (typeof App !== 'undefined') ? App.navTok : 0;
      ambilBaca(k, action, data, opts).then(s => { if (s && s !== c.s && (typeof App !== 'undefined') && App.segarkanLayar) App.segarkanLayar(rute, tok); });
      return JSON.parse(c.s);
    }
  }
  const s = await ambilBaca(k, action, data, opts);
  return s ? JSON.parse(s) : apiKirim(action, data, opts);
}
// Satu permintaan baca ke server; hasil sukses disimpan di cache (kecuali ada penyimpanan di tengah jalan)
function ambilBaca(k, action, data, opts) {
  if (_sedangJalan.has(k)) return _sedangJalan.get(k);
  const gen = _genTulis;
  const janji = apiKirim(action, data, opts).then(r => { const s = JSON.stringify(r); if (r.success && gen === _genTulis) _cacheBaca.set(k, { t: Date.now(), s }); return s; });
  _sedangJalan.set(k, janji);
  janji.finally(() => { if (_sedangJalan.get(k) === janji) _sedangJalan.delete(k); });
  return janji;
}
/** Ambil data di latar belakang (tanpa menunggu) agar layar berikutnya terbuka instan */
function apiSiapkan(action, data) { if (!IS_DEMO && AKSI_BACA.has(action)) ambilBaca(kunciBaca(action, data), action, data, {}).catch(() => { }); }
/**
 * Siapkan beberapa layar sekaligus dalam SATU perjalanan ke server (aksi "batch").
 * Hanya yang belum ada di cache yang diminta. Mengembalikan peta kunci → hasil.
 */
function apiSiapkanBanyak(list) {
  if (IS_DEMO) return Promise.resolve({});
  const perlu = list.filter(q => {
    const k = kunciBaca(q.action, q.data), c = _cacheBaca.get(k);
    return AKSI_BACA.has(q.action) && !_sedangJalan.has(k) && !(c && Date.now() - c.t < CACHE_BARU_MS);
  });
  if (!perlu.length) return Promise.resolve({});
  const gen = _genTulis;
  const induk = apiKirim('batch', { reqs: perlu.map(q => ({ action: q.action, data: q.data })) }, { silentAuth: true });
  const hasil = {};
  perlu.forEach((q, i) => {
    const k = kunciBaca(q.action, q.data);
    const janji = induk.then(r => {
      const x = r && r.success && r.data && r.data.hasil ? r.data.hasil[i] : null;
      if (!x || !x.success) return null;                 // gagal → layar memuat sendiri seperti biasa
      const s = JSON.stringify(x);
      if (gen === _genTulis) _cacheBaca.set(k, { t: Date.now(), s });
      hasil[k] = x;
      return s;
    }).catch(() => null);
    _sedangJalan.set(k, janji);
    janji.finally(() => { if (_sedangJalan.get(k) === janji) _sedangJalan.delete(k); });
  });
  return induk.then(() => hasil).catch(() => hasil);
}

// Coba ulang otomatis yang aman:
//  • BUSY  — server sedang dipakai banyak guru dan permintaan belum dikerjakan sama sekali → dikirim ulang (maks. 2x)
//  • NETWORK pada aksi baca — koneksi putus sesaat → dibaca ulang sekali
// Aksi simpan yang putus di tengah jalan TIDAK dikirim ulang otomatis (agar tidak tersimpan ganda).
async function apiKirim(action, data = {}, opts = {}) {
  const baca = AKSI_BACA.has(action) || action === 'boot', t0 = performance.now();
  for (let coba = 0; ; coba++) {
    const res = await apiKirimSekali(action, data, opts);
    const ulang = !IS_DEMO && ((res.code === 'BUSY' && coba < 2) || (baca && res.code === 'NETWORK' && coba < 1));
    if (!ulang) { Perf.catat(action, performance.now() - t0, !res.success && GAGAL_TEKNIS.has(res.code)); return res; }
    Perf.ulang();
    await new Promise(ok => setTimeout(ok, 1500 * (coba + 1)));
  }
}

// ---------- Catatan kecepatan (untuk halaman Kesehatan Aplikasi) ----------
// Lamanya setiap permintaan dicatat di perangkat ini (hanya angka, bukan isi data), lalu dikirim ringkas
// di latar belakang: saat sudah cukup banyak, setiap ±45 menit, atau saat SIGMA ditutup. Guru tidak menunggu.
const GAGAL_TEKNIS = new Set(['NETWORK', 'TIMEOUT', 'SERVER', 'BUSY', 'RESPON']);
// Proses berat & pemeriksaan admin (sama dengan AKSI_BERAT + AKSI_PERAWATAN di server) tidak ikut grafik waktu tunggu per jam
const PERF_TANPA_JAM = new Set(['kesehatan.data', 'kapasitas.data', 'kapasitas.rapikan', 'laporan.buat', 'jurnal.kirim', 'rekap.finalisasi', 'rekap.ajukan',
  'bobot.ajukan', 'pengajuan.proses', 'foto.simpan', 'ttd.simpan', 'siswa.impor', 'siswa.naik', 'semester.ganti']);
const PERF_KEY = 'sigma_perf_v1';
const Perf = {
  hariIni() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; },
  baru() { return { tgl: this.hariIni(), mulai: Date.now(), n: 0, ms: 0, maks: 0, gagal: 0, ulang: 0, jam: {}, aksi: {} }; },
  ambil() { try { const b = JSON.parse(localStorage.getItem(PERF_KEY) || 'null'); if (b && b.tgl && b.aksi && b.jam) return b; } catch (e) { } return this.baru(); },
  simpan(b) { try { localStorage.setItem(PERF_KEY, JSON.stringify(b)); } catch (e) { } },
  catat(action, ms, gagal) {
    if (IS_DEMO || action === 'perf.catat' || !Sesi.token) return;
    let b = this.ambil();
    if (b.tgl !== this.hariIni()) { if (b.n) this.kirim(b); b = this.baru(); }
    const j = String(new Date().getHours()).padStart(2, '0'), a = b.aksi[action] || (b.aksi[action] = [0, 0, 0, 0]);
    ms = Math.max(0, Math.round(ms));
    b.n++; b.ms += ms; b.maks = Math.max(b.maks, ms); a[0]++; a[1] += ms; a[2] = Math.max(a[2], ms);
    if (!PERF_TANPA_JAM.has(action)) { const h = b.jam[j] || (b.jam[j] = [0, 0]); h[0]++; h[1] += ms; }
    if (gagal) { b.gagal++; a[3]++; }
    this.simpan(b);
    clearTimeout(this._t);
    if (b.n >= 25 || Date.now() - b.mulai >= 45 * 60000) this._t = setTimeout(() => this.lepas(1), 6000);
  },
  ulang() { if (IS_DEMO) return; const b = this.ambil(); b.ulang++; this.simpan(b); },
  // kirim isi catatan bila paling sedikit `min` permintaan, lalu mulai catatan baru
  lepas(min, suar) { const b = this.ambil(); if (IS_DEMO || b.n < min) return; this.simpan(this.baru()); this.kirim(b, suar); },
  kirim(b, suar) {
    if (!b || !b.n || !Sesi.token || IS_DEMO) return;
    const body = JSON.stringify({ action: 'perf.catat', token: Sesi.token, data: Object.assign({}, b, { versi: VERSI_WEB, hp: innerWidth < 760 }) });
    if (suar && navigator.sendBeacon) { try { if (navigator.sendBeacon(GAS_URL, new Blob([body], { type: 'text/plain;charset=utf-8' }))) return; } catch (e) { } }
    fetch(GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body, keepalive: true }).catch(() => { });
  }
};
addEventListener('pagehide', () => Perf.lepas(3, true));
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'hidden') return;
  const b = Perf.ambil(); if (b.n >= 8 || (b.n && Date.now() - b.mulai >= 20 * 60000)) Perf.lepas(1, true);
});
async function apiKirimSekali(action, data = {}, opts = {}) {
  const body = { action, token: Sesi.token, data };
  let res;
  try {
    if (IS_DEMO) {
      await siapkanDemo();
      res = await window.SigmaDemo.handle(body);
    } else {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), opts.timeout || 90000);
      const r = await fetch(GAS_URL, {
        method: 'POST',
        // text/plain wajib: application/json memicu CORS preflight yang ditolak Apps Script
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(body),
        redirect: 'follow',
        signal: ctrl.signal
      });
      clearTimeout(timer);
      const text = await r.text();
      try { res = JSON.parse(text); }
      catch (e) { res = { success: false, code: 'RESPON', message: 'Server mengirim jawaban yang tidak dikenal. Pastikan URL /exec benar dan sudah di-deploy ulang.' }; }
    }
  } catch (err) {
    res = { success: false, code: err.name === 'AbortError' ? 'TIMEOUT' : 'NETWORK', message: err.name === 'AbortError' ? 'Server terlalu lama merespons. Coba lagi.' : 'Tidak bisa terhubung ke server. Periksa koneksi internet Anda.' };
  }
  if (!res || typeof res !== 'object') res = { success: false, message: 'Respons kosong dari server.' };
  if (res.code === 'AUTH' && !opts.silentAuth && (typeof App !== 'undefined')) { App.sesiBerakhir(res.message); }
  return res;
}

/** Versi yang melempar galat agar mudah dipakai dengan try/catch */
async function apiOk(action, data, opts) {
  const r = await api(action, data, opts);
  if (!r.success) { const e = new Error(r.message || 'Terjadi kesalahan.'); e.code = r.code; throw e; }
  return r;
}
