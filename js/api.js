// =====================================================================
//  KONEKSI KE BACKEND (Google Apps Script REST API) + Mode Demo
// =====================================================================
const GAS_URL = (window.APP_CONFIG && window.APP_CONFIG.GAS_URL || '').trim();
const IS_DEMO = !GAS_URL || /GANTI|XXXX/.test(GAS_URL) || !/^https:\/\/script\.google\.com\//.test(GAS_URL);
const TOKEN_KEY = 'sigma_token';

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
// Data layar yang baru dibuka disimpan sebentar di memori: kembali ke layar yang sama terasa instan.
// Setiap penyimpanan (aksi tulis) membuang seluruh cache ini agar tidak ada data usang.
const AKSI_BACA = new Set(['dash.guru', 'dash.kurikulum', 'nilai.lembar', 'hadir.lembar', 'bobot.list', 'rekap.data', 'progress.data',
  'laporan.daftar', 'laporan.data', 'jurnal.bulan', 'perwalian.data', 'arsip.cari', 'guru.list', 'pengajuan.list', 'log.list']);
const CACHE_BACA_MS = 120000;
const _cacheBaca = new Map(), _sedangJalan = new Map();
let _genTulis = 0;
function bersihkanCacheBaca() { _cacheBaca.clear(); _genTulis++; }

/**
 * Memanggil aksi API. Token dikirim di body POST (tidak pernah di URL).
 * Mengembalikan objek { success, data, message, code }.
 * opts.segar = true → abaikan cache baca.
 */
async function api(action, data = {}, opts = {}) {
  if (IS_DEMO || !AKSI_BACA.has(action)) {
    const r = await apiKirim(action, data, opts);
    if (!AKSI_BACA.has(action) && action !== 'boot' && action !== 'ping' && action !== 'auth.info') bersihkanCacheBaca();
    return r;
  }
  const k = action + '|' + Sesi.token.slice(-16) + '|' + JSON.stringify(data);
  if (!opts.segar) {
    const c = _cacheBaca.get(k);
    if (c && Date.now() - c.t < CACHE_BACA_MS) return JSON.parse(c.s);
    if (_sedangJalan.has(k)) return JSON.parse(await _sedangJalan.get(k));
  }
  const gen = _genTulis;
  const janji = apiKirim(action, data, opts).then(r => { const s = JSON.stringify(r); if (r.success && gen === _genTulis) _cacheBaca.set(k, { t: Date.now(), s }); return s; });
  _sedangJalan.set(k, janji);
  try { return JSON.parse(await janji); } finally { _sedangJalan.delete(k); }
}
/** Ambil data di latar belakang (tanpa menunggu) agar layar berikutnya terbuka instan */
function apiSiapkan(action, data) { if (!IS_DEMO && AKSI_BACA.has(action)) api(action, data).catch(() => { }); }

async function apiKirim(action, data = {}, opts = {}) {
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
      catch (e) { res = { success: false, message: 'Server mengirim jawaban yang tidak dikenal. Pastikan URL /exec benar dan sudah di-deploy ulang.' }; }
    }
  } catch (err) {
    res = { success: false, code: 'NETWORK', message: err.name === 'AbortError' ? 'Server terlalu lama merespons. Coba lagi.' : 'Tidak bisa terhubung ke server. Periksa koneksi internet Anda.' };
  }
  if (!res || typeof res !== 'object') res = { success: false, message: 'Respons kosong dari server.' };
  if (res.code === 'AUTH' && !opts.silentAuth && window.App) { App.sesiBerakhir(res.message); }
  return res;
}

/** Versi yang melempar galat agar mudah dipakai dengan try/catch */
async function apiOk(action, data, opts) {
  const r = await api(action, data, opts);
  if (!r.success) { const e = new Error(r.message || 'Terjadi kesalahan.'); e.code = r.code; throw e; }
  return r;
}
