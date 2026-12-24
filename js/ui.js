// =====================================================================
//  UTILITAS ANTARMUKA: ikon, format, komponen, modal, toast, cetak
// =====================================================================
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

function esc(s) { return String(s === null || s === undefined ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
function ic(name, cls = '') {
  const p = (window.ICONS || {})[name] || (window.ICONS || {})['circle'] || '';
  return `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
}
function fmt(v, dash = '-') { return v === null || v === undefined || v === '' || Number.isNaN(v) ? dash : String(v); }
function tglIndo(s) { if (!s) return '-'; const p = String(s).slice(0, 10).split('-'); return p.length < 3 ? s : `${+p[2]} ${BULAN[+p[1] - 1]} ${p[0]}`; }
function tglPendek(s) { if (!s) return '-'; const p = String(s).slice(0, 10).split('-'); return p.length < 3 ? s : `${+p[2]} ${BULAN[+p[1] - 1].slice(0, 3)} ${p[0]}`; }
function waktuPendek(s) { if (!s) return '-'; const t = String(s); const tg = t.slice(0, 10), jam = t.slice(11, 16); const today = S.today; if (tg === today) return 'Hari ini' + (jam ? ', ' + jam : ''); if (tg === tambahHari(today, -1)) return 'Kemarin' + (jam ? ', ' + jam : ''); return tglPendek(tg) + (jam ? ', ' + jam : ''); }
function bulanIndo(ym) { const p = String(ym).split('-'); return `${BULAN[+p[1] - 1]} ${p[0]}`; }
function parseTgl(s) { const p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
function fmtTgl(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
function tambahHari(s, n) { const d = parseTgl(s); d.setDate(d.getDate() + n); return fmtTgl(d); }
function weekday(s) { const d = parseTgl(s).getDay(); return d === 0 ? 7 : d; }
function hariTanggal(s) { return `${HARI[parseTgl(s).getDay()]}, ${tglIndo(s)}`; }
function initials(name) {
  const w = String(name || '?').replace(/,.*$/, '').replace(/^(Drs?|Hj?|Bpk|Ibu|Bu|Pak)\.?\s+/i, '').split(/\s+/).filter(Boolean);
  return ((w[0] || '?')[0] + (w[1] ? w[1][0] : '')).toUpperCase();
}
function avClass(name) { let h = 0; for (const c of String(name)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return 'av-' + (h % 6); }
function fotoKecil(uid) { try { return (uid && S.boot && S.boot.foto && S.boot.foto[uid]) || ''; } catch (e) { return ''; } }
// uid boleh kosong: tanpa foto tetap tampil inisial seperti biasa
function avatar(name, size = '', uid = '') {
  const f = fotoKecil(uid);
  if (f) return `<span class="avatar ${size} av-foto"><img src="${esc(f)}" alt="" loading="lazy"></span>`;
  return `<span class="avatar ${size} ${avClass(name)}">${esc(initials(name))}</span>`;
}
// Foto dari berkas → dua JPEG persegi (besar untuk Profil, kecil untuk pojok atas & daftar guru)
const FotoProfil = {
  async olah(file) {
    if (!file || !/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error('Pilih berkas foto JPG atau PNG.');
    if (file.size > 15 * 1024 * 1024) throw new Error('Berkas foto terlalu besar (lebih dari 15 MB).');
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((ok, gagal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => gagal(new Error('Foto tidak bisa dibuka. Coba foto lain.')); i.src = url; });
      const sisi = Math.min(img.naturalWidth, img.naturalHeight), sx = (img.naturalWidth - sisi) / 2, sy = (img.naturalHeight - sisi) / 2;
      const buat = (px, maks) => {
        const c = document.createElement('canvas'); c.width = c.height = px;
        const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, px, px);
        g.imageSmoothingQuality = 'high'; g.drawImage(img, sx, sy, sisi, sisi, 0, 0, px, px);
        for (let q = 0.86; q >= 0.5; q -= 0.08) { const d = c.toDataURL('image/jpeg', q); if (d.length <= maks) return d; }
        throw new Error('Foto terlalu rumit untuk diperkecil. Coba foto lain.');
      };
      return { gambar: buat(256, 44000), kecil: buat(72, 8800) };
    } finally { URL.revokeObjectURL(url); }
  },
  // Setelah foto berubah: perbarui data lokal dan foto di pojok kanan atas tanpa memuat ulang halaman
  pasangLokal(uid, kecil) {
    if (!S.boot) return;
    S.boot.foto = Object.assign({}, S.boot.foto || {});
    if (kecil) S.boot.foto[uid] = kecil; else delete S.boot.foto[uid];
    if (typeof simpanBoot === 'function') simpanBoot(S.boot);
    const a = document.querySelector('#tb-user .avatar');
    if (a && S.user && uid === S.user.user_id) a.outerHTML = avatar(S.user.nama, 'sm', uid);
  }
};
function sapaan(user) {
  const nama = String(user.nama || '').replace(/,.*$/, '').trim();
  const depan = nama.split(/\s+/)[0] || nama;
  return depan;
}
function debounce(fn, ms = 400) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; }
function uniq(a) { return Array.from(new Set(a)); }
function avg(a) { const x = a.filter(v => v !== null && v !== undefined && !Number.isNaN(v)); return x.length ? x.reduce((s, v) => s + v, 0) / x.length : null; }
function r1(v) { return v === null || v === undefined ? null : Math.round(v * 10) / 10; }

// ---------- Badge ----------
const STATUS_BADGE = {
  'Tuntas': 'b-success', 'Aktif': 'b-success', 'Sudah diisi': 'b-success', 'Sudah': 'b-success', 'Terkirim': 'b-success', 'Disetujui': 'b-success', 'Siap Impor': 'b-success', 'Meningkat': 'b-success', 'Lengkap': 'b-success',
  'Perlu Perhatian': 'b-warning', 'Belum diisi': 'b-warning', 'Belum': 'b-warning', 'Menunggu': 'b-warning', 'Proses': 'b-warning', 'Tren menurun': 'b-warning', 'Dibuat': 'b-info', 'Perbarui': 'b-info',
  'Di bawah KKM': 'b-danger', 'Di Bawah KKM': 'b-danger', 'Belum Tuntas': 'b-danger', 'Ditolak': 'b-danger', 'Menurun': 'b-danger',
  'Draft': 'b-gray', 'Arsip': 'b-gray', 'Nonaktif': 'b-gray', 'Stabil': 'b-gray', 'Belum lengkap': 'b-gray', 'Belum Lengkap': 'b-gray',
  'Dibuka': 'b-info', 'Info': 'b-info', 'Final': 'b-dark'
};
function badge(text, cls) { return `<span class="badge ${cls || STATUS_BADGE[text] || 'b-gray'}">${esc(text)}</span>`; }

// ---------- Komponen ----------
function kpi(o) {
  const tag = o.tag ? `<span class="kpi-tag ${o.tagClass || 'b-success'}">${o.tag}</span>` : '';
  const bar = o.bar !== undefined ? `<div class="bar ${o.barClass || ''}"><i style="width:${Math.max(0, Math.min(100, o.bar))}%"></i></div>` : '';
  const inner = o.alt
    ? `<div class="kpi-top"><span class="chipic ${o.chip || 'chip-lime'}">${ic(o.icon || 'circle')}</span>${tag}</div><div class="kpi-value ${o.valueClass || ''}">${o.value}</div><div class="kpi-label" style="margin-top:4px">${esc(o.label)}</div>${bar}`
    : `<div class="kpi-top"><span class="kpi-label">${esc(o.label)}</span><span class="chipic ${o.chip || 'chip-lime'}">${ic(o.icon || 'circle')}</span></div><div class="kpi-value ${o.valueClass || ''}">${o.value}</div>${o.foot ? `<div class="kpi-foot">${o.foot}</div>` : ''}${bar}`;
  return o.href ? `<a class="kpi" href="${o.href}">${inner}</a>` : `<div class="kpi">${inner}</div>`;
}
function empty(o) {
  return `<div class="empty${o.kecil ? ' kecil' : ''}"><div class="chipic ${o.chip || 'chip-lime'}">${ic(o.icon || 'inbox', 'ic-lg')}</div><h4>${esc(o.title)}</h4>${o.text ? `<p>${o.text}</p>` : ''}${o.action || ''}</div>`;
}
function skelKpis(n = 4) { return `<div class="grid g-4">${Array.from({ length: n }, () => '<div class="skel skel-kpi"></div>').join('')}</div>`; }
function skelBlock(h = 260) { return `<div class="skel skel-block" style="height:${h}px"></div>`; }
function skelPage() { return `<div class="skel" style="height:56px;width:40%;margin-bottom:20px"></div>${skelKpis()}<div class="grid g-2 mt">${skelBlock()}${skelBlock()}</div>`; }
function errorBox(msg, retry) {
  const id = 'rt' + Math.random().toString(36).slice(2, 7);
  setTimeout(() => { const b = document.getElementById(id); if (b && retry) b.onclick = retry; });
  return `<div class="card">${empty({ icon: 'wifi-off', chip: 'chip-rose', title: 'Data gagal dimuat', text: esc(msg), action: retry ? `<button class="btn btn-outline" id="${id}">${ic('refresh-cw', 'ic-sm')} Coba lagi</button>` : '' })}</div>`;
}
function opts(list, valKey, labelKey, selected, placeholder) {
  let h = placeholder !== undefined ? `<option value="">${esc(placeholder)}</option>` : '';
  list.forEach(x => {
    const v = typeof x === 'object' ? x[valKey] : x, l = typeof x === 'object' ? (typeof labelKey === 'function' ? labelKey(x) : x[labelKey]) : x;
    h += `<option value="${esc(v)}" ${String(v) === String(selected) ? 'selected' : ''}>${esc(l)}</option>`;
  });
  return h;
}
function setBusy(btn, busy, label) {
  if (!btn) return;
  if (busy) { btn.dataset.html = btn.innerHTML; btn.disabled = true; btn.innerHTML = `${ic('loader-circle', 'ic-sm spin')} ${label || 'Memproses…'}`; }
  else { btn.disabled = false; if (btn.dataset.html) btn.innerHTML = btn.dataset.html; }
}

// ---------- Toast ----------
function toast(msg, type = 'success', ms) {
  const root = $('#toast-root');
  const icon = { success: 'circle-check', error: 'circle-alert', warning: 'triangle-alert', info: 'info' }[type] || 'info';
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `${ic(icon)}<div>${esc(msg)}</div>`;
  root.appendChild(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 220); }, ms || (type === 'error' ? 6000 : 3400));
}

// ---------- Modal & drawer ----------
function modal(o) {
  const root = $('#modal-root');
  const wrap = document.createElement('div');
  wrap.className = 'overlay';
  wrap.innerHTML = `<div class="modal ${o.size || ''}" role="dialog" aria-modal="true">
    <div class="modal-head">${o.icon ? `<span class="chipic sm ${o.chip || 'chip-lime'}">${ic(o.icon)}</span>` : ''}<div><h3>${esc(o.title)}</h3>${o.sub ? `<p>${o.sub}</p>` : ''}</div>
    <button class="modal-close" data-x aria-label="Tutup">${ic('x')}</button></div>
    <div class="modal-body">${o.body || ''}</div>
    ${o.actions && o.actions.length ? `<div class="modal-foot">${o.actions.map((a, i) => `<button class="btn ${a.cls || 'btn-outline'}" data-a="${i}">${a.label}</button>`).join('')}</div>` : ''}
  </div>`;
  const close = () => { wrap.remove(); document.removeEventListener('keydown', onKey); if (o.onClose) o.onClose(); };
  const onKey = e => { if (e.key === 'Escape' && !o.sticky) close(); };
  wrap.addEventListener('click', e => { if (e.target === wrap && !o.sticky) close(); });
  $('[data-x]', wrap).onclick = close;
  (o.actions || []).forEach((a, i) => {
    $(`[data-a="${i}"]`, wrap).onclick = async ev => {
      if (!a.onClick) return close();
      const r = await a.onClick(close, wrap, ev.currentTarget);
      if (r !== false) close();
    };
  });
  document.addEventListener('keydown', onKey);
  root.appendChild(wrap);
  if (o.onOpen) o.onOpen(wrap, close);
  const f = $('input,select,textarea', wrap); if (f && !o.noFocus) setTimeout(() => f.focus(), 50);
  return { el: wrap, close };
}
function confirmDialog(o) {
  return new Promise(resolve => {
    let done = false;
    modal({
      title: o.title, icon: o.icon || 'circle-help', chip: o.chip || 'chip-amber', body: `<p style="margin:0">${o.text}</p>${o.extra || ''}`,
      onClose: () => { if (!done) resolve(false); },
      actions: [{ label: o.cancel || 'Batal', cls: 'btn-outline' }, { label: o.ok || 'Ya, lanjutkan', cls: o.okCls || 'btn-primary', onClick: (close, el) => { if (o.validate && !o.validate(el)) return false; done = true; resolve(o.returnEl ? el : true); } }]
    });
  });
}
function drawer(o) {
  const root = $('#modal-root');
  const wrap = document.createElement('div');
  wrap.className = 'drawer-wrap';
  wrap.innerHTML = `<div class="drawer ${o.wide ? 'wide' : ''}" role="dialog" aria-modal="true">
    <div class="modal-head"><div>${o.eyebrow ? `<div class="eyebrow">${esc(o.eyebrow)}</div>` : ''}<h3>${esc(o.title)}</h3>${o.sub ? `<p>${o.sub}</p>` : ''}</div><button class="modal-close" data-x aria-label="Tutup">${ic('x')}</button></div>
    <div class="modal-body">${o.body || ''}</div>${o.foot ? `<div class="modal-foot">${o.foot}</div>` : ''}</div>`;
  const close = () => { wrap.remove(); document.removeEventListener('keydown', onKey); if (o.onClose) o.onClose(); };
  const onKey = e => { if (e.key === 'Escape') close(); };
  wrap.addEventListener('click', e => { if (e.target === wrap) close(); });
  $('[data-x]', wrap).onclick = close;
  document.addEventListener('keydown', onKey);
  root.appendChild(wrap);
  if (o.onOpen) o.onOpen(wrap, close);
  return { el: wrap, close };
}
function popMenu(anchor, items) {
  $$('.menu-pop.float').forEach(m => m.remove());
  const m = document.createElement('div');
  m.className = 'menu-pop float';
  m.style.position = 'fixed';
  m.innerHTML = items.map((it, i) => it === '-' ? '<div style="height:1px;background:var(--border);margin:4px 6px"></div>' : `<button data-i="${i}" class="${it.danger ? 'danger' : ''}">${ic(it.icon || 'circle', 'ic-sm')} ${esc(it.label)}</button>`).join('');
  document.body.appendChild(m);
  const r = anchor.getBoundingClientRect();
  const w = m.offsetWidth, h = m.offsetHeight;
  m.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, r.right - w)) + 'px';
  m.style.top = (r.bottom + h + 8 > window.innerHeight ? r.top - h - 6 : r.bottom + 6) + 'px';
  items.forEach((it, i) => { if (it !== '-') $(`[data-i="${i}"]`, m).onclick = () => { m.remove(); it.onClick(); }; });
  setTimeout(() => document.addEventListener('click', function h(e) { if (!m.contains(e.target)) { m.remove(); document.removeEventListener('click', h); } }), 0);
}

// ---------- Cetak via iframe tersembunyi (tanpa popup) ----------
// Halaman yang dibuka sebagai artifact Claude (mode demo) tidak boleh memicu unduhan/cetak langsung
const DI_ARTIFACT = !!(window.claude && typeof window.claude.use === 'function');
function printHtml(html) {
  if (DI_ARTIFACT) { simpanFile('Cetak SIGMA.html', new Blob([html], { type: 'text/html' })).then(ok => { if (ok) toast('Halaman cetak disimpan sebagai HTML. Buka file itu, lalu cetak dari browser.', 'info', 6000); }); return; }
  const f = $('#print-frame');
  f.onload = () => { setTimeout(() => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { toast('Gagal membuka dialog cetak.', 'error'); } }, 350); f.onload = null; };
  f.srcdoc = html;
}
function bukaTab(url) { const w = window.open(url, '_blank', 'noopener'); if (!w) toast('Popup diblokir browser. Izinkan popup untuk situs ini.', 'warning'); }

// ---------- Pustaka eksternal (dimuat saat dibutuhkan) ----------
const _scripts = {};
function loadScript(src) {
  if (!_scripts[src]) _scripts[src] = new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('Gagal memuat ' + src)); document.head.appendChild(s); });
  return _scripts[src];
}
async function unduhExcel(namaFile, sheets) {
  try {
    await loadScript('js/vendor/xlsx.full.min.js');
    const wb = XLSX.utils.book_new();
    Object.keys(sheets).forEach(n => { const ws = XLSX.utils.aoa_to_sheet(sheets[n]); ws['!cols'] = (sheets[n][0] || []).map((_, i) => ({ wch: Math.min(48, Math.max(8, ...sheets[n].map(r => String(r[i] === null || r[i] === undefined ? '' : r[i]).length + 2))) })); XLSX.utils.book_append_sheet(wb, ws, n.slice(0, 31)); });
    const isi = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    return simpanFile(namaFile.replace(/[^\w\- ]+/g, '').trim() + '.xlsx', new Blob([isi], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
  } catch (e) { toast(e.message, 'error'); return false; }
}
function unduhTeks(nama, isi, tipe = 'text/csv') {
  return simpanFile(nama, new Blob(['\ufeff' + isi], { type: tipe + ';charset=utf-8' }));
}
// Simpan berkas ke perangkat pengguna. true bila diserahkan ke browser/perangkat.
async function simpanFile(nama, blob) {
  if (DI_ARTIFACT) {
    let dl = null; try { dl = await window.claude.use('downloads'); } catch (e) { }
    if (!dl) { toast('Mengunduh berkas tidak tersedia di tampilan ini.', 'warning'); return false; }
    try { await dl.save({ filename: nama, data: blob }); return true; }
    catch (e) { if (e && e.code !== 'declined') toast('Berkas tidak tersimpan: ' + (e.message || e.code || 'gagal'), 'warning'); return false; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nama;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  return true;
}

// ---------- Nomor WhatsApp ----------
function normWa(s) { let d = String(s || '').replace(/[^\d+]/g, ''); if (!d) return ''; if (d[0] === '+') d = d.slice(1); if (d[0] === '0') d = '62' + d.slice(1); else if (d[0] === '8') d = '62' + d; return d; }
function waValid(s) { return /^62\d{8,13}$/.test(s); }
function linkWa(nomor, pesan) { return `https://wa.me/${nomor}?text=${encodeURIComponent(pesan)}`; }

// ---------- Gambar logo diperkecil (agar muat di Sheets & PDF) ----------
function kecilkanGambar(file, maks = 220) {
  return new Promise((resolve, reject) => {
    if (!/^image\/(png|jpe?g|webp)$/.test(file.type)) return reject(new Error('Pilih file PNG atau JPG.'));
    if (file.size > 3 * 1024 * 1024) return reject(new Error('Ukuran gambar maksimal 3 MB.'));
    const fr = new FileReader();
    fr.onload = () => {
      const img = new Image();
      img.onload = () => {
        const sk = Math.min(1, maks / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = Math.round(img.width * sk); c.height = Math.round(img.height * sk);
        const g = c.getContext('2d'); g.drawImage(img, 0, 0, c.width, c.height);
        let out = c.toDataURL('image/png');
        if (out.length > 45000) { g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); out = c.toDataURL('image/jpeg', 0.85); }
        if (out.length > 45000) out = c.toDataURL('image/jpeg', 0.6);
        out.length > 47000 ? reject(new Error('Gambar terlalu detail. Coba logo yang lebih sederhana.')) : resolve(out);
      };
      img.onerror = () => reject(new Error('File gambar tidak bisa dibaca.'));
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
}
