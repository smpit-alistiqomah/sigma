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

/**
 * Memanggil aksi API. Token dikirim di body POST (tidak pernah di URL).
 * Mengembalikan objek { success, data, message, code }.
 */
async function api(action, data = {}, opts = {}) {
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
