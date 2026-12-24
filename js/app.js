// =====================================================================
//  SHELL APLIKASI: status, menu, router, topbar, pencarian, notifikasi
// =====================================================================
var PAGES = window.PAGES || (window.PAGES = {});
const S = { boot: null, user: null, today: '', pick: {} };

// ---------- Helper data ----------
const isAdmin = () => S.user && S.user.peran === 'KURIKULUM';
const isWali = () => S.user && S.user.wali_kelas && S.user.wali_kelas.length > 0;
const kelasById = id => (S.boot.kelas || []).find(k => k.kelas_id === id);
const mapelById = id => (S.boot.mapel || []).find(m => m.mapel_id === id);
const namaKelas = id => (kelasById(id) || {}).nama_kelas || '-';
const namaMapel = id => (mapelById(id) || {}).nama_mapel || '-';
// KKM sesuai tingkat kelas (kkm_7/8/9) bila diatur, selain itu KKM bawaan mapel
const kkmMapel = (id, kelasId) => {
  const m = mapelById(id) || {}, k = kelasId ? kelasById(kelasId) : null, t = k ? m['kkm_' + Number(k.tingkat)] : '';
  return t !== '' && t !== undefined && t !== null && !isNaN(+t) ? +t : (Number(m.kkm) || 75);
};
// Teks KKM untuk legenda grafik: "75" atau "75–78"
const teksKkm = (kkm, perKelas) => { const v = (perKelas && perKelas.length ? perKelas : [kkm]).filter(x => x !== null && x !== undefined); const a = Math.min(...v), b = Math.max(...v); return a === b ? String(a) : `${a}–${b}`; };
// Versi server ≠ versi web → pembaruan baru terpasang sebagian. Hanya dinilai dari data awal yang baru diambil dari server.
let BOOT_DARI_SERVER = false;
const versiBeda = () => !IS_DEMO && BOOT_DARI_SERVER && !!S.boot && S.boot.versi_server !== VERSI_WEB;
const taLabel = ta => ta ? `Semester ${ta.semester} ${ta.tahun_ajaran}` : '-';
const siswaKelas = id => (S.boot.siswa || []).filter(s => s.kelas_id === id && s.status === 'Aktif').sort((a, b) => a.nama.localeCompare(b.nama));
// Kartu "Saring data" yang dilipat di HP: ketuk untuk membuka/menutup
function pasangSaring(root) {
  $$('.saring', root).forEach(c => { const t = $('.saring-tog', c); if (t) t.onclick = () => { const b = c.classList.toggle('buka'); t.setAttribute('aria-expanded', b); }; });
}
// Materi semester aktif (atau tanpa semester) di depan; materi semester lain dipisah agar tidak tercampur saat dipilih
const materiPerSemester = (mapel_id, tingkat) => {
  const sem = (S.boot.ta_aktif || {}).semester || '', list = materiMapel(mapel_id, tingkat);
  const kini = list.filter(m => !sem || !m.semester || m.semester === sem), lain = list.filter(m => !kini.includes(m));
  return { kini, lain, sem, labelLain: [...new Set(lain.map(m => m.semester))].join('/') };
};
const materiMapel = (mapel_id, tingkat) => (S.boot.materi || []).filter(m => m.mapel_id === mapel_id && (!tingkat || String(m.tingkat) === String(tingkat))).sort((a, b) => (+a.urutan || 0) - (+b.urutan || 0));
function urutKelas(a, b) { return (+a.tingkat - +b.tingkat) || String(a.nama_kelas).localeCompare(b.nama_kelas); }
function pasanganUnik(list) { const m = {}; list.forEach(p => { m[p.kelas_id + '|' + p.mapel_id] = { kelas_id: p.kelas_id, mapel_id: p.mapel_id }; }); return Object.values(m); }
function pairsLihat() { return pasanganUnik(S.boot.penugasan || []); }
function pairsTulis() { return pasanganUnik((S.boot.penugasan || []).filter(p => p.user_id === S.user.user_id)); }
function kelasDari(pairs) { return uniq(pairs.map(p => p.kelas_id)).map(kelasById).filter(Boolean).sort(urutKelas); }
function mapelDari(pairs, kelas_id) {
  const milik = S.boot && S.user ? new Set((S.boot.penugasan || []).filter(p => p.user_id === S.user.user_id && (!kelas_id || p.kelas_id === kelas_id)).map(p => p.mapel_id)) : new Set();
  return uniq(pairs.filter(p => !kelas_id || p.kelas_id === kelas_id).map(p => p.mapel_id)).map(mapelById).filter(Boolean).sort((a, b) => (milik.has(b.mapel_id) - milik.has(a.mapel_id)) || (+a.urutan || 99) - (+b.urutan || 99));
}
function pilihPasangan(pairs, pref = {}) {
  if (!pairs.length) return { kelas_id: '', mapel_id: '' };
  // utamakan pasangan yang bisa diisi guru sendiri (bukan sekadar hanya-lihat sebagai wali)
  const tulis = pairsTulis().filter(t => pairs.some(p => p.kelas_id === t.kelas_id && p.mapel_id === t.mapel_id));
  const dasar = tulis.length ? tulis : pairs;
  let k = pref.kelas_id || S.pick.kelas_id;
  if (!pairs.some(p => p.kelas_id === k)) k = kelasDari(dasar)[0].kelas_id;
  let m = pref.mapel_id || S.pick.mapel_id;
  if (!pairs.some(p => p.kelas_id === k && p.mapel_id === m)) { const mt = mapelDari(dasar, k); m = (mt[0] || mapelDari(pairs, k)[0]).mapel_id; }
  S.pick = { kelas_id: k, mapel_id: m };
  return S.pick;
}
/** Dua dropdown kelas & mapel yang saling terhubung */
function pemilihKelasMapel(root, pairs, sel, onChange, o = {}) {
  const ks = $(o.kelasSel || '[data-pick=kelas]', root), ms = $(o.mapelSel || '[data-pick=mapel]', root);
  const isi = () => {
    ks.innerHTML = opts(kelasDari(pairs), 'kelas_id', k => (o.prefix === false ? '' : 'Kelas ') + k.nama_kelas, sel.kelas_id);
    ms.innerHTML = opts(mapelDari(pairs, sel.kelas_id), 'mapel_id', 'nama_mapel', sel.mapel_id);
  };
  isi();
  ks.onchange = () => { sel.kelas_id = ks.value; const m = mapelDari(pairs, sel.kelas_id); if (!m.some(x => x.mapel_id === sel.mapel_id)) sel.mapel_id = m[0] ? m[0].mapel_id : ''; isi(); S.pick = { ...sel }; onChange(sel); };
  ms.onchange = () => { sel.mapel_id = ms.value; S.pick = { ...sel }; onChange(sel); };
}
function tanpaPenugasan() {
  return `<div class="card">${empty({ icon: 'book-open', title: 'Belum ada kelas & mapel yang diampu', text: 'Atur mata pelajaran, kelas, dan jadwal mengajar Anda terlebih dahulu di halaman Profil.', action: '<a class="btn btn-primary" href="#/profil">Atur di Profil</a>' })}</div>`;
}

// ---------- Menu ----------
const MENU = [
  { group: 'Ringkasan', admin: true, items: [{ r: 'dashboard', label: 'Dashboard Kurikulum', icon: 'shield-check' }] },
  { group: 'Mengajar', items: [{ r: 'beranda', label: 'Beranda Guru', icon: 'layout-grid' }, { r: 'nilai', label: 'Input Nilai', icon: 'notebook-pen' }, { r: 'kehadiran', label: 'Kehadiran', icon: 'clipboard-check' }, { r: 'jurnal', label: 'Jurnal Mengajar', icon: 'book-open' }, { r: 'agenda', label: 'Agenda Kelas', icon: 'notebook-text' }] },
  { group: 'Akademik', items: [{ r: 'bobot', label: 'Atur Bobot Nilai', icon: 'sliders-horizontal' }, { r: 'perkembangan', label: 'Perkembangan Siswa', icon: 'trending-up' }, { r: 'laporan', label: 'Laporan Siswa', icon: 'chart-column' }, { r: 'nilai-akhir', label: 'Nilai Akhir Rapor', icon: 'award' }, { r: 'perwalian', label: 'Rekap Perwalian', icon: 'users', wali: true }, { r: 'arsip', label: 'Riwayat & Arsip', icon: 'archive' }] },
  { group: 'Data Sekolah', admin: true, items: [{ r: 'guru', label: 'Kelola Guru', icon: 'user-cog' }, { r: 'siswa', label: 'Data Siswa', icon: 'graduation-cap' }, { r: 'master', label: 'Data Master', icon: 'database' }, { r: 'semester', label: 'Pergantian Semester', icon: 'calendar-sync' }] },
  { group: 'Pemantauan', admin: true, items: [{ r: 'pengajuan', label: 'Pengajuan Nilai', icon: 'file-pen-line', count: 'pengajuan' }, { r: 'log', label: 'Jejak Audit', icon: 'history' }] },
  { group: 'Pengaturan', admin: true, items: [{ r: 'pengaturan', label: 'Pengaturan Sekolah', icon: 'settings' }, { r: 'kesehatan', label: 'Kesehatan Aplikasi', icon: 'gauge' }] },
  { group: 'Akun', items: [{ r: 'profil', label: 'Profil Saya', icon: 'user' }] }
];
function bolehRute(r) {
  for (const g of MENU) for (const it of g.items) if (it.r === r) { if (g.admin && !isAdmin()) return false; if (it.wali && !isWali() && !isAdmin()) return false; return true; }
  return !!PAGES[r];
}
const ruteAwal = () => isAdmin() ? 'dashboard' : 'beranda';

// ---------- Data awal tersimpan di perangkat (aplikasi terbuka instan) ----------
const BOOT_KEY = 'sigma_boot';
function hariIniWIB() { try { return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Jakarta' }).format(new Date()); } catch (e) { return ''; } }
function simpanBoot(d) { if (IS_DEMO) return; try { localStorage.setItem(BOOT_KEY, JSON.stringify({ t: Sesi.token, at: Date.now(), d })); } catch (e) { /* penyimpanan penuh — abaikan */ } }
function ambilBoot() {
  if (IS_DEMO) return null;
  try { const o = JSON.parse(localStorage.getItem(BOOT_KEY) || 'null'); if (o && o.t && o.t === Sesi.token && Date.now() - o.at < 8 * 3600e3) return o.d; } catch (e) { }
  return null;
}
function hapusBoot() { try { localStorage.removeItem(BOOT_KEY); } catch (e) { } }

const App = {
  navTok: 0, guard: null, rute: '', disentuh: false,
  async start() {
    if (IS_DEMO) this.tampilBannerDemo();
    if (Sesi.token) {
      const lama = ambilBoot();
      if (lama) {
        // tampilkan langsung dari data tersimpan, lalu perbarui diam-diam dari server
        const hari = hariIniWIB(); if (hari) lama.today = hari;
        this.masuk(lama);
        BOOT_DARI_SERVER = false;
        this.segarkanBoot();
        return;
      }
      const r = await api('boot', {}, { silentAuth: true });
      if (r.success) { this.masuk(r.data); return; }
      Sesi.token = '';
    }
    $('#boot').hidden = true;
    Auth.tampil(location.hash.indexOf('daftar') >= 0 ? 'daftar' : 'login');
  },
  masuk(boot, msg) {
    BOOT_DARI_SERVER = true;
    S.boot = boot; S.user = boot.user; S.today = boot.today;
    simpanBoot(boot);
    $('#boot').hidden = true; $('#auth-root').hidden = true; $('#auth-root').innerHTML = ''; $('#app').hidden = false;
    try { if (localStorage.getItem('sigma_sb') === '1') document.body.classList.add('sb-collapsed'); } catch (e) { }
    this.renderSidebar(); this.renderTopbar(); this.renderBottom();
    if (!$('#app-foot')) $('#view').insertAdjacentHTML('afterend', kreditHtml('app-foot').replace('class="app-foot"', 'class="app-foot" id="app-foot"'));
    if (!location.hash || /^#\/?(login|daftar)?$/.test(location.hash)) location.hash = '#/' + ruteAwal();
    this.disentuh = false;
    if (!this._pantau) { this._pantau = true; ['pointerdown', 'keydown'].forEach(ev => $('#app').addEventListener(ev, () => { this.disentuh = true; }, { passive: true })); }
    this.route();
    if (msg) toast(msg);
    clearTimeout(this._tSiap); this._tSiap = setTimeout(() => this.siapkanLayar(), 1500);
  },
  async segarkanBoot() {
    const r = await api('boot', {}, { silentAuth: true });
    if (!r.success) { if (r.code === 'AUTH') { hapusBoot(); this.sesiBerakhir(r.message); } return; }
    const beda = JSON.stringify(S.boot) !== JSON.stringify(r.data);
    simpanBoot(r.data); BOOT_DARI_SERVER = true;
    if (!beda && versiBeda() && this.rute === 'dashboard' && !this.disentuh) { this.route(true); return; }
    if (!beda || !S.user) return;
    S.boot = r.data; S.user = r.data.user; S.today = r.data.today;
    this.renderSidebar(); this.renderTopbar(); this.renderBottom();
    if (!this.disentuh && !(this.guard && this.guard())) this.route(true);
  },
  // Siapkan data semua layar utama dalam SATU kiriman ke server, di latar belakang.
  // Hanya membaca data — tidak ada yang disimpan atau diubah.
  siapkanLayar(pas) {
    if (IS_DEMO || !S.boot || !S.user) return;
    try {
      const list = [], ta = S.boot.ta_aktif, lihat = pairsLihat(), tulis = pairsTulis();
      let q = null;
      if (lihat.length) {
        const sel = pas && lihat.some(p => p.kelas_id === pas.kelas_id && p.mapel_id === pas.mapel_id) ? pas : pilihPasangan(lihat);
        q = { kelas_id: sel.kelas_id, mapel_id: sel.mapel_id };
        this._pasSiap = q.kelas_id + '|' + q.mapel_id;
        list.push({ action: 'nilai.lembar', data: q },
          { action: 'hadir.lembar', data: { kelas_id: q.kelas_id, mapel_id: q.mapel_id, tanggal: S.today, pertemuan_ke: 0 } },
          { action: 'rekap.data', data: { kelas_id: q.kelas_id, mapel_id: q.mapel_id, mode: 'AKHIR' } },
          { action: 'progress.data', data: q },
          { action: 'laporan.daftar', data: q });
      }
      if (tulis.length) {
        list.push({ action: 'bobot.list', data: {} }, { action: 'jurnal.bulan', data: { bulan: S.today.slice(0, 7) } },
          { action: 'dash.guru', data: { ta_id: ta ? ta.ta_id : '', kelas_id: '', mapel_id: '', dari: '', sampai: '' } });
      }
      if ((S.user.wali_kelas || []).length) list.push({ action: 'perwalian.data', data: { kelas_id: S.user.wali_kelas[0] } });
      if (isAdmin()) list.push({ action: 'dash.kurikulum', data: { ta_id: ta ? ta.ta_id : '', tingkat: '', mapel_id: '' } }, { action: 'pengingat.jurnal', data: {} }, { action: 'kelengkapan.data', data: {} }, { action: 'pengajuan.list', data: {} }, { action: 'guru.list', data: {} });
      if (!list.length) return;
      apiSiapkanBanyak(list).then(() => {
        // tahap 2: pratinjau laporan siswa pertama (layar Laporan Siswa langsung tampil lengkap)
        if (!q) return;
        const c = _cacheBaca.get(kunciBaca('laporan.daftar', q));
        const d = c ? JSON.parse(c.s).data : null;
        if (d && d.siswa && d.siswa[0]) apiSiapkan('laporan.pratinjau', { kelas_id: q.kelas_id, mapel_id: q.mapel_id, siswa_id: d.siswa[0].siswa_id });
      });
    } catch (e) { /* hanya percepatan */ }
  },
  // Guru pindah kelas/mapel → siapkan layar lain untuk pilihan baru itu
  catatPilihan(data) {
    if (!data || !data.kelas_id || !data.mapel_id || !S.boot) return;
    const kunci = data.kelas_id + '|' + data.mapel_id;
    if (kunci === this._pasSiap) return;
    this._pasSiap = kunci;
    clearTimeout(this._tPilih);
    this._tPilih = setTimeout(() => this.siapkanLayar({ kelas_id: data.kelas_id, mapel_id: data.mapel_id }), 800);
  },
  // Setelah menyimpan → layar yang terdampak disiapkan ulang di belakang
  setelahSimpan() {
    clearTimeout(this._tSimpan);
    this._tSimpan = setTimeout(() => { const p = (this._pasSiap || '').split('|'); this.siapkanLayar(p[1] ? { kelas_id: p[0], mapel_id: p[1] } : null); }, 1500);
  },
  // Data baru tiba untuk layar yang sedang dibuka & belum disentuh → tampilkan versi terbaru
  segarkanLayar(rute, tok) {
    if (this.rute === rute && this.navTok === tok && !this.disentuh && !(this.guard && this.guard())) this.route(true);
  },
  async muatUlang() {
    const r = await api('boot');
    if (r.success) { S.boot = r.data; S.user = r.data.user; S.today = r.data.today; simpanBoot(r.data); BOOT_DARI_SERVER = true; this.renderSidebar(); this.renderTopbar(); this.renderBottom(); }
    return r;
  },
  sesiBerakhir(msg) {
    hapusBoot(); bersihkanCacheBaca();
    const tr = $('#toast-root'); if (tr) tr.innerHTML = '';      // pesan milik akun sebelumnya tidak ikut terlihat
    Sesi.token = ''; S.boot = null; S.user = null;
    $('#app').hidden = true; $('#modal-root').innerHTML = '';
    Auth.tampil('login', msg || 'Sesi Anda berakhir. Silakan masuk kembali.');
  },
  async keluar() {
    if (this.guard && this.guard() && !(await confirmDialog({ title: 'Keluar dari aplikasi?', text: this.guard() }))) return;
    this.guard = null;
    hapusBoot(); bersihkanCacheBaca();
    const tr = $('#toast-root'); if (tr) tr.innerHTML = '';
    Sesi.token = ''; S.boot = null; S.user = null; S.pick = {};
    $('#app').hidden = true; location.hash = '';
    Auth.tampil('login', 'Anda telah keluar.', true);
  },
  tampilBannerDemo() {
    const b = $('#demo-banner');
    b.className = 'demo-banner'; b.hidden = false;
    b.innerHTML = `${ic('flask-conical', 'ic-sm')}<span><b>Mode Demo</b> — memakai data contoh di browser ini, belum tersambung ke Google Sheets. Isi <code>GAS_URL</code> di <code>js/config.js</code> untuk memakai data asli.</span><button id="demo-reset">Atur ulang data demo</button>`;
    $('#demo-reset').onclick = async () => { if (await confirmDialog({ title: 'Atur ulang data demo?', text: 'Semua perubahan di mode demo akan dihapus dan diganti data contoh baru.' })) { await siapkanDemo(); window.SigmaDemo.reset(); location.reload(); } };
  },

  // ---------- Sidebar ----------
  renderSidebar() {
    const p = S.boot.pengaturan, cur = this.rute;
    const counts = { pengajuan: (S.boot.notif || []).filter(n => n.jenis === 'pengajuan').length ? ((S.boot.notif.find(n => n.jenis === 'pengajuan').teks.match(/^\d+/) || [''])[0]) : '' };
    let nav = '';
    const urut = isAdmin() ? MENU.filter(g => g.admin).concat(MENU.filter(g => !g.admin)) : MENU;
    urut.forEach(g => {
      if (g.admin && !isAdmin()) return;
      const items = g.items.filter(it => !(it.wali && !isWali() && !isAdmin()));
      if (!items.length) return;
      nav += `<div class="sb-group">${g.group}</div>`;
      items.forEach(it => { nav += `<a class="sb-item ${cur === it.r ? 'active' : ''}" href="#/${it.r}" data-r="${it.r}" title="${esc(it.label)}">${ic(it.icon)}<span>${esc(it.label)}</span>${it.count && counts[it.count] ? `<b class="sb-count">${counts[it.count]}</b>` : ''}</a>`; });
    });
    $('#sidebar').innerHTML = `
      <div class="sb-brand"><div class="sb-logo">${p.logo_data ? `<img src="${p.logo_data}" alt="">` : ic('graduation-cap', 'ic-lg')}</div>
        <div style="min-width:0"><div class="sb-name">SIGMA ISTIQOMAH</div><div class="sb-kep">${esc(APP_KEPANJANGAN)}</div></div></div>
      <nav class="sb-nav">${nav}</nav>
      <div class="sb-foot">
        <button class="sb-item" id="sb-collapse" title="${document.body.classList.contains('sb-collapsed') ? 'Perbesar menu' : 'Perkecil menu'}">${ic('chevron-left', 'ic-collapse')}<span>Perkecil</span></button>
        <button class="sb-item" id="sb-logout" title="Keluar">${ic('log-out')}<span>Keluar</span></button>
      </div>`;
    $('#sb-collapse').onclick = e => { const kecil = document.body.classList.toggle('sb-collapsed'); e.currentTarget.title = kecil ? 'Perbesar menu' : 'Perkecil menu'; try { localStorage.setItem('sigma_sb', document.body.classList.contains('sb-collapsed') ? '1' : '0'); } catch (e) { } };
    $('#sb-logout').onclick = () => this.keluar();
    $('#sb-backdrop').onclick = () => document.body.classList.remove('sb-open');
    $$('#sidebar .sb-item[data-r]').forEach(a => a.addEventListener('click', () => document.body.classList.remove('sb-open')));
  },
  renderBottom() {
    const items = [[isAdmin() ? 'dashboard' : 'beranda', 'Beranda', 'house'], ['nilai', 'Nilai', 'star'], ['jurnal', 'Jurnal', 'book-open'], ['laporan', 'Laporan', 'file-text'], ['profil', 'Profil', 'user']];
    $('#bottom-nav').innerHTML = items.map(([r, l, i]) => `<a class="bn-item ${this.rute === r ? 'active' : ''}" href="#/${r}" data-r="${r}">${ic(i)}<span>${l}</span></a>`).join('');
  },

  // ---------- Topbar ----------
  renderTopbar() {
    const u = S.user, notif = S.boot.notif || [];
    $('#topbar').innerHTML = `
      <button class="tb-icon tb-burger" id="tb-burger" aria-label="Buka menu">${ic('menu')}</button>
      <div class="tb-title">SIGMA ISTIQOMAH</div>
      <div class="tb-search">${ic('search')}<input id="tb-q" type="search" placeholder="Cari siswa, kelas, atau menu…" autocomplete="off" aria-label="Pencarian"><div class="tb-results" id="tb-res" hidden></div></div>
      <div class="tb-right">
        <button class="tb-icon tb-refresh" id="tb-refresh" title="Muat ulang data" aria-label="Muat ulang">${ic('refresh-cw')}</button>
        <div style="position:relative"><button class="tb-icon" id="tb-bell" aria-label="Notifikasi">${ic('bell')}${notif.length ? '<span class="tb-dot"></span>' : ''}</button></div>
        <span class="tb-sep"></span>
        <div style="position:relative"><button class="tb-user" id="tb-user">${avatar(u.nama, 'sm', u.user_id)}<span class="tb-user-text"><div class="tb-user-name">${esc(u.nama.replace(/,.*$/, ''))}</div><div class="tb-user-role">${isAdmin() ? 'Admin Kurikulum' : (isWali() ? 'Guru • Wali Kelas ' + u.wali_kelas.map(namaKelas).join(', ') : 'Guru')}</div></span></button></div>
      </div>`;
    $('#tb-burger').onclick = () => document.body.classList.toggle('sb-open');
    $('#tb-refresh').onclick = async e => { const b = e.currentTarget; b.querySelector('.ic').classList.add('spin'); bersihkanCacheBaca(); await this.muatUlang(); this.route(true); setTimeout(() => b.querySelector('.ic') && b.querySelector('.ic').classList.remove('spin'), 400); };
    $('#tb-bell').onclick = e => {
      e.stopPropagation();
      const host = e.currentTarget.parentElement, old = $('.notif-panel', host); if (old) { old.remove(); return; }
      const p = document.createElement('div'); p.className = 'notif-panel';
      p.innerHTML = `<h4>Notifikasi</h4>${notif.length ? notif.map(n => `<a class="notif-item" href="${n.link}"><span class="chipic sm ${n.jenis === 'reset' ? 'chip-amber' : n.jenis === 'baru' ? 'chip-lime' : 'chip-blue'}">${ic(n.jenis === 'reset' ? 'key-round' : n.jenis === 'baru' ? 'user-plus' : 'file-pen-line', 'ic-sm')}</span><span>${esc(n.teks)}</span></a>`).join('') : '<div class="muted" style="padding:8px 10px 12px">Tidak ada notifikasi baru.</div>'}`;
      host.appendChild(p);
      setTimeout(() => document.addEventListener('click', function h(ev) { if (!p.contains(ev.target)) { p.remove(); document.removeEventListener('click', h); } }), 0);
    };
    $('#tb-user').onclick = e => popMenu(e.currentTarget, [
      { label: 'Profil Saya', icon: 'user', onClick: () => location.hash = '#/profil' },
      { label: 'Ganti Kata Sandi', icon: 'key-round', onClick: () => { location.hash = '#/profil'; setTimeout(() => { const f = $('#pw-lama'); if (f) { f.scrollIntoView({ behavior: 'smooth', block: 'center' }); f.focus(); } }, 600); } },
      '-',
      { label: 'Keluar', icon: 'log-out', danger: true, onClick: () => this.keluar() }
    ]);
    this.pasangPencarian();
  },
  pasangPencarian() {
    const q = $('#tb-q'), res = $('#tb-res');
    let sel = -1, hasil = [];
    const tampil = () => {
      const t = q.value.trim().toLowerCase();
      if (t.length < 2) { res.hidden = true; return; }
      const menu = [];
      MENU.forEach(g => { if (g.admin && !isAdmin()) return; g.items.forEach(it => { if (!(it.wali && !isWali() && !isAdmin()) && it.label.toLowerCase().includes(t)) menu.push({ href: '#/' + it.r, label: it.label, icon: it.icon, ket: 'Menu' }); }); });
      const sw = (S.boot.siswa || []).filter(s => s.status === 'Aktif' && (s.nama.toLowerCase().includes(t) || String(s.nis).includes(t))).slice(0, 8)
        .map(s => ({ href: `#/perkembangan?kelas=${s.kelas_id}&siswa=${s.siswa_id}`, label: s.nama, icon: 'user', ket: 'Kelas ' + namaKelas(s.kelas_id) }));
      const kl = (S.boot.kelas || []).filter(k => ('kelas ' + k.nama_kelas).toLowerCase().includes(t)).slice(0, 4).map(k => ({ href: `#/perkembangan?kelas=${k.kelas_id}`, label: 'Kelas ' + k.nama_kelas, icon: 'school', ket: siswaKelas(k.kelas_id).length + ' siswa' }));
      hasil = [...menu, ...kl, ...sw].slice(0, 12); sel = -1;
      res.innerHTML = hasil.length ? hasil.map((h, i) => `<a href="${h.href}" data-i="${i}">${ic(h.icon, 'ic-sm')}<span>${esc(h.label)}</span><small>${esc(h.ket)}</small></a>`).join('') : '<div class="muted" style="padding:10px">Tidak ditemukan.</div>';
      res.hidden = false;
    };
    q.oninput = debounce(tampil, 150);
    q.onfocus = tampil;
    q.onkeydown = e => {
      const a = $$('a', res);
      if (e.key === 'ArrowDown') { sel = Math.min(a.length - 1, sel + 1); e.preventDefault(); }
      else if (e.key === 'ArrowUp') { sel = Math.max(0, sel - 1); e.preventDefault(); }
      else if (e.key === 'Enter' && a[Math.max(0, sel)]) { location.hash = a[Math.max(0, sel)].getAttribute('href'); res.hidden = true; q.blur(); return; }
      else if (e.key === 'Escape') { res.hidden = true; q.blur(); return; }
      a.forEach((x, i) => x.classList.toggle('sel', i === sel));
    };
    res.onclick = () => { res.hidden = true; q.value = ''; };
    document.addEventListener('click', e => { if (!e.target.closest('.tb-search')) res.hidden = true; });
  },

  // ---------- Router ----------
  async route(force) {
    if (!S.boot) return;
    const h = location.hash.replace(/^#\/?/, '');
    const [name, qs] = h.split('?');
    const r = name || ruteAwal();
    if (!bolehRute(r) || !PAGES[r]) { location.replace('#/' + ruteAwal()); return; }
    if (!force && this.guard && this.rute !== r) {
      const msg = this.guard();
      if (msg && !(await confirmDialog({ title: 'Tinggalkan halaman?', text: msg, ok: 'Tinggalkan', okCls: 'btn-danger' }))) { history.replaceState(null, '', '#/' + this.rute); return; }
    }
    this.guard = null;
    this.rute = r;
    this.disentuh = false;
    const tok = ++this.navTok;
    $$('#sidebar .sb-item[data-r]').forEach(a => a.classList.toggle('active', a.dataset.r === r));
    $$('#bottom-nav .bn-item').forEach(a => a.classList.toggle('active', a.dataset.r === r));
    const v = $('#view');
    v.className = 'view view-enter';
    v.innerHTML = skelPage();
    document.title = (PAGES[r].title || 'SIGMA') + ' — SIGMA ISTIQOMAH';
    window.scrollTo(0, 0);
    try { await PAGES[r].render(v, new URLSearchParams(qs || ''), { alive: () => tok === this.navTok }); }
    catch (e) { console.error(e); if (tok === this.navTok) v.innerHTML = errorBox(e.message || String(e), () => this.route(true)); }
  }
};

window.addEventListener('hashchange', () => { if (S.boot) App.route(); else if (/daftar/.test(location.hash)) Auth.tampil('daftar'); else if (/login/.test(location.hash) || !location.hash) Auth.tampil('login'); });
window.addEventListener('beforeunload', e => { const m = App.guard && App.guard(); if (m) { e.preventDefault(); e.returnValue = m; } });
document.addEventListener('DOMContentLoaded', () => App.start());
