// Identitas aplikasi — tampil di halaman login, pendaftaran, sidebar, dan kaki halaman
const APP_KEPANJANGAN = 'Sistem Informasi Guru & Monitoring Akademik';
const APP_PEMBUAT = 'Lukman Nurhakim';
function kreditHtml(kelas) {
  return `<div class="${kelas}"><span><b>SIGMA ISTIQOMAH</b> — ${esc(APP_KEPANJANGAN)}</span><span>Dikembangkan oleh <b>${esc(APP_PEMBUAT)}</b> · © ${new Date().getFullYear()}</span></div>`;
}
// =====================================================================
//  HALAMAN MASUK, DAFTAR GURU, LUPA KATA SANDI + editor jadwal bersama
// =====================================================================
let INFO_PUBLIK = null;
async function infoPublik() {
  if (INFO_PUBLIK) return INFO_PUBLIK;
  const r = await api('auth.info', {}, { silentAuth: true });
  if (r.success) INFO_PUBLIK = r.data;
  return r.success ? r.data : null;
}

// ---------- Editor jadwal (dipakai di Daftar, Profil, Kelola Guru) ----------
function opsiJam(jp) {
  const n = (jp || []).length || 9, out = [];
  const lbl = (a, b) => { const x = jp && jp[a - 1], y = jp && jp[b - 1]; return x && y ? ` (${x.mulai} - ${y.selesai})` : ''; };
  for (let i = 1; i < n; i += 2) out.push({ v: `${i}-${i + 1}`, l: `${i} - ${i + 1}${lbl(i, i + 1)}` });
  for (let i = 1; i <= n; i++) out.push({ v: String(i), l: `${i}${lbl(i, i)}` });
  for (let i = 2; i < n; i += 2) out.push({ v: `${i}-${i + 1}`, l: `${i} - ${i + 1}${lbl(i, i + 1)}` });
  for (let i = 1; i <= n - 2; i++) out.push({ v: `${i}-${i + 2}`, l: `${i} - ${i + 2}${lbl(i, i + 2)}` });
  return out;
}
const HARI_SEKOLAH = [[1, 'Senin'], [2, 'Selasa'], [3, 'Rabu'], [4, 'Kamis'], [5, 'Jumat'], [6, 'Sabtu']];
function editorJadwal(host, st, onChange) {
  // st = { jadwal:[{hari,jam_ke,kelas_id,mapel_id}], kelas:[{kelas_id,nama_kelas}], mapel:[{mapel_id,nama_mapel}], jp:[...] }
  const jam = opsiJam(st.jp);
  const gambar = () => {
    host.innerHTML = (st.jadwal.length ? st.jadwal.map((j, i) => `
      <div class="jadwal-row" data-i="${i}">
        <div class="field"><label>Hari</label><select class="select" data-f="hari">${opts(HARI_SEKOLAH.map(h => ({ v: h[0], l: h[1] })), 'v', 'l', j.hari, 'Pilih')}</select></div>
        <div class="field"><label>Jam ke-</label><select class="select" data-f="jam_ke">${opts(jam, 'v', 'l', j.jam_ke, 'Pilih')}</select></div>
        <div class="field"><label>Kelas</label><select class="select" data-f="kelas_id">${opts(st.kelas, 'kelas_id', 'nama_kelas', j.kelas_id, 'Pilih')}</select></div>
        <div class="field"><label>Mapel</label><select class="select" data-f="mapel_id">${opts(st.mapel, 'mapel_id', 'nama_mapel', j.mapel_id, 'Pilih')}</select></div>
        <button type="button" class="btn btn-ghost btn-icon" data-del title="Hapus baris">${ic('trash-2')}</button>
      </div>`).join('') : `<div class="note" style="margin-bottom:12px">${ic('info', 'ic-sm')} Belum ada jadwal. Tambahkan jadwal mingguan agar pengingat jurnal berjalan otomatis.</div>`) +
      `<button type="button" class="btn btn-outline" data-add>${ic('plus', 'ic-sm')} Tambah Jadwal</button>`;
    $$('.jadwal-row', host).forEach(row => {
      const i = +row.dataset.i;
      $$('select', row).forEach(s => s.onchange = () => { st.jadwal[i][s.dataset.f] = s.value; onChange && onChange(); });
      $('[data-del]', row).onclick = () => { st.jadwal.splice(i, 1); gambar(); onChange && onChange(); };
    });
    $('[data-add]', host).onclick = () => {
      const last = st.jadwal[st.jadwal.length - 1] || {};
      st.jadwal.push({ hari: last.hari ? String(Math.min(6, +last.hari + 1)) : '', jam_ke: last.jam_ke || '', kelas_id: st.kelas.length === 1 ? st.kelas[0].kelas_id : '', mapel_id: st.mapel.length === 1 ? st.mapel[0].mapel_id : (last.mapel_id || '') });
      gambar(); onChange && onChange();
    };
  };
  gambar();
  return { gambar };
}
function jadwalLengkap(j) { return j.hari && j.jam_ke && j.kelas_id && j.mapel_id; }

// ---------- Ilustrasi gedung sekolah (garis) ----------
const SVG_SEKOLAH = `<svg viewBox="0 0 640 330" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round">
  <path d="M10 328h620"/><path d="M110 328V188h420v140"/><path d="M240 188v-62h160v62"/><path d="M225 126l95-62 95 62"/><path d="M320 64V24l26 9-26 9"/>
  <circle cx="320" cy="150" r="26"/><path d="M320 136v15l9 7"/><rect x="292" y="250" width="56" height="78"/><path d="M320 250v78"/>
  <rect x="140" y="215" width="32" height="40"/><rect x="186" y="215" width="32" height="40"/><rect x="140" y="275" width="32" height="40"/><rect x="186" y="275" width="32" height="40"/>
  <rect x="422" y="215" width="32" height="40"/><rect x="468" y="215" width="32" height="40"/><rect x="422" y="275" width="32" height="40"/><rect x="468" y="275" width="32" height="40"/>
</svg>`;

const Auth = {
  async tampil(mode, pesan, sukses) {
    $('#boot').hidden = true; $('#app').hidden = true;
    const root = $('#auth-root'); root.hidden = false;
    root.innerHTML = `<div class="boot" style="position:static;min-height:100vh"><div class="boot-inner"><div class="boot-logo">${ic('graduation-cap')}</div>Memuat…</div></div>`;
    const info = await infoPublik();
    if (mode === 'daftar') return this.daftar(info);
    this.login(info, pesan, sukses);
  },

  login(info, pesan, sukses) {
    if (location.hash && !/login/.test(location.hash) && !/^#\/?$/.test(location.hash)) this._tujuan = location.hash;
    const sekolah = info ? info.nama_sekolah : 'Sekolah';
    const th = new Date().getFullYear();
    $('#auth-root').innerHTML = `
      <div class="auth">
        <section class="auth-left">
          <div class="auth-brand"><div class="auth-logo">${info && info.logo_data ? `<img src="${info.logo_data}" alt="Logo">` : ic('graduation-cap')}</div>
            <div><h1>SIGMA ISTIQOMAH</h1><p class="auth-kep">${esc(APP_KEPANJANGAN)}</p><p>${esc(sekolah)}</p></div></div>
          <div class="auth-copy">
            <span class="banner-chip">${ic('badge-check', 'ic-sm')} Portal Akademik Terpadu</span>
            <h2>Pantau perkembangan siswa, adil dan terukur</h2>
            <p>Kelola penilaian, kehadiran, jurnal mengajar, dan laporan capaian belajar siswa dengan akurat dalam satu platform terintegrasi.</p>
          </div>
          <div class="auth-illus">${SVG_SEKOLAH}</div>
          <div class="auth-foot"><span>© ${th} ${esc(sekolah)}</span><span>${info && info.ta ? 'Tahun Ajaran ' + esc(info.ta.tahun_ajaran) : ''}</span></div>
        </section>
        <section class="auth-right">
          <form class="auth-form" id="f-login" novalidate>
            <div class="auth-mbrand"><div class="sb-logo">${info && info.logo_data ? `<img src="${info.logo_data}" alt="">` : ic('graduation-cap', 'ic-lg')}</div>
              <div><b>SIGMA ISTIQOMAH</b><span>${esc(APP_KEPANJANGAN)}</span><small>${esc(sekolah)}</small></div></div>
            <h2>Masuk ke Akun Anda</h2>
            <p>Masukkan email dan kata sandi Anda untuk melanjutkan ke dashboard.</p>
            ${!info ? `<div class="alert">${ic('wifi-off')} <span>Server belum bisa dihubungi. Periksa koneksi internet atau URL <code>GAS_URL</code> di js/config.js.</span></div>` : ''}
            <div id="login-alert">${pesan ? `<div class="alert ${sukses ? 'ok' : ''}">${ic(sukses ? 'circle-check' : 'circle-alert')} <span>${esc(pesan)}</span></div>` : ''}</div>
            <div class="field"><label for="l-email">Email</label><div class="input-icon">${ic('mail')}<input class="input" id="l-email" type="email" autocomplete="username" placeholder="nama@sekolah.sch.id" required></div></div>
            <div class="field"><div class="flex between"><label for="l-pass" class="lbl">Kata Sandi</label><button type="button" class="link-btn" id="l-lupa" style="color:var(--text)">Lupa kata sandi?</button></div>
              <div class="input-icon">${ic('lock')}<input class="input" id="l-pass" type="password" autocomplete="current-password" placeholder="••••••••" required><button type="button" class="eye" id="l-eye" aria-label="Tampilkan kata sandi">${ic('eye')}</button></div></div>
            <button class="btn btn-primary btn-lg btn-block" id="l-btn" type="submit">Masuk</button>
            <div class="auth-alt">Belum punya akun? &nbsp;<a href="#/daftar">Daftar</a></div>
            ${IS_DEMO ? `<div class="demo-accounts"><b>${ic('flask-conical', 'ic-sm')} Mode Demo — coba masuk sebagai:</b><div class="flex flex-wrap">${[['Guru (Bu Siti Aminah)', 'siti.aminah@demo.sch.id'], ['Kurikulum (Bu Rahma)', 'kurikulum@demo.sch.id']].map(a => `<button type="button" class="btn btn-outline btn-sm" data-demo="${a[1]}">${a[0]}</button>`).join('')}</div><div class="muted" style="font-size:12.5px;margin-top:8px">Kata sandi demo: <b>demo1234</b></div></div>` : ''}
            ${kreditHtml('auth-credit')}
          </form>
        </section>
      </div>`;
    const f = $('#f-login'), email = $('#l-email'), pass = $('#l-pass');
    $('#l-eye').onclick = () => { pass.type = pass.type === 'password' ? 'text' : 'password'; $('#l-eye').innerHTML = ic(pass.type === 'password' ? 'eye' : 'eye-off'); };
    $('#l-lupa').onclick = () => this.lupa(email.value);
    $$('[data-demo]').forEach(b => b.onclick = () => { email.value = b.dataset.demo; pass.value = 'demo1234'; f.requestSubmit(); });
    f.onsubmit = async e => {
      e.preventDefault();
      const al = $('#login-alert');
      if (!email.value.trim() || !pass.value) { al.innerHTML = `<div class="alert">${ic('circle-alert')} <span>Email dan kata sandi wajib diisi.</span></div>`; return; }
      const btn = $('#l-btn'); setBusy(btn, true, 'Memeriksa…');
      const r = await api('auth.login', { email: email.value, password: pass.value }, { silentAuth: true });
      if (!r.success) { setBusy(btn, false); al.innerHTML = `<div class="alert">${ic('circle-alert')} <span>${esc(r.message)}</span></div>`; pass.select(); return; }
      Sesi.token = r.data.token;
      const b = await api('boot');
      setBusy(btn, false);
      if (!b.success) { al.innerHTML = `<div class="alert">${ic('circle-alert')} <span>${esc(b.message)}</span></div>`; return; }
      if (this._tujuan) { history.replaceState(null, '', this._tujuan); this._tujuan = null; } else history.replaceState(null, '', '#/');
      App.masuk(b.data, r.message);
    };
    setTimeout(() => email.focus(), 80);
  },

  lupa(emailAwal) {
    modal({
      title: 'Lupa kata sandi?', icon: 'key-round', sub: 'Permintaan akan diteruskan ke bagian kurikulum.',
      body: `<div class="field"><label>Email akun Anda</label><input class="input" id="lp-email" type="email" value="${esc(emailAwal || '')}" placeholder="nama@sekolah.sch.id"></div>
        <div class="note" style="margin-top:14px">${ic('info', 'ic-sm')} Bagian kurikulum akan membuatkan kata sandi sementara dan memberikannya kepada Anda secara langsung.</div>`,
      actions: [{ label: 'Batal' }, {
        label: 'Kirim Permintaan', cls: 'btn-primary', onClick: async (close, el, btn) => {
          const v = $('#lp-email', el).value.trim(); if (!v) { $('#lp-email', el).classList.add('invalid'); return false; }
          setBusy(btn, true); const r = await api('auth.lupa', { email: v }, { silentAuth: true }); setBusy(btn, false);
          toast(r.message, r.success ? 'success' : 'error', 6000);
        }
      }]
    });
  },

  daftar(info) {
    if (!info) { this.login(info, 'Server belum bisa dihubungi, pendaftaran belum tersedia.'); return; }
    const st = { nama: '', email: '', no_wa: '', password: '', nip: '', mapel: [], kelas: [], jadwal: [] };
    $('#auth-root').innerHTML = `
      <div class="reg-page">
        <div class="reg-head"><div class="sb-logo">${info.logo_data ? `<img src="${info.logo_data}" alt="">` : ic('graduation-cap', 'ic-lg')}</div>
          <h1>SIGMA ISTIQOMAH</h1><p class="reg-kep">${esc(APP_KEPANJANGAN)}</p><p>Pendaftaran Akun Guru · ${esc(info.nama_sekolah)}</p></div>
        <form class="reg-card" id="f-reg" novalidate>
          <div class="stepper" id="r-steps"></div>
          <div class="step-bar"><i id="r-bar" style="width:33%"></i></div>
          <div id="r-alert"></div>
          <section class="reg-sec" id="sec1">
            <div class="reg-sec-head"><div><h3>Langkah 1: Data Diri Guru</h3><p>Lengkapi identitas dasar untuk akses portal akademik.</p></div><span data-badge="1"></span></div>
            <div class="form-grid fg-2">
              <div class="field span-all"><label>Nama Lengkap &amp; Gelar <span class="req">*</span></label><input class="input" id="r-nama" placeholder="Contoh: Siti Aminah, S.Pd." autocomplete="name"></div>
              <div class="field"><label>Email Sekolah / Pribadi <span class="req">*</span></label><input class="input" id="r-email" type="email" placeholder="nama@gmail.com" autocomplete="email"></div>
              <div class="field"><label>No. WhatsApp <span class="req">*</span></label><input class="input" id="r-wa" inputmode="tel" placeholder="081234567890" autocomplete="tel"></div>
              <div class="field"><label>Kata Sandi <span class="req">*</span></label><div class="input-icon"><input class="input" id="r-pass" type="password" placeholder="Minimal 8 karakter, huruf & angka" autocomplete="new-password" style="padding-left:14px;padding-right:44px"><button type="button" class="eye" id="r-eye" aria-label="Tampilkan">${ic('eye')}</button></div>
                <div class="strength" id="r-str"><i></i><i></i><i></i><i></i></div><div class="hint" id="r-str-t">Gunakan kombinasi huruf dan angka.</div></div>
              <div class="field"><label>NIP <span class="opt">(Opsional)</span></label><input class="input" id="r-nip" inputmode="numeric" placeholder="198504122010012015"></div>
            </div>
          </section>
          <section class="reg-sec" id="sec2">
            <div class="reg-sec-head"><div><h3>Langkah 2: Mapel &amp; Kelas</h3><p>Pilih mata pelajaran yang diampu dan kelas yang diajar.</p></div><span data-badge="2"></span></div>
            <div class="lbl" style="margin-bottom:10px">Mata Pelajaran (bisa lebih dari satu)</div>
            <div class="chips" id="r-mapel">${info.mapel.map(m => `<button type="button" class="chip" data-id="${m.mapel_id}">${esc(m.nama_mapel)}</button>`).join('')}</div>
            <div class="lbl" style="margin:22px 0 10px">Kelas yang Diajar</div>
            <div class="kelas-grid" id="r-kelas">${info.kelas.map(k => `<button type="button" class="chip" data-id="${k.kelas_id}">${esc(k.nama_kelas)}</button>`).join('')}</div>
          </section>
          <section class="reg-sec" id="sec3" style="border-bottom:0">
            <div class="reg-sec-head"><div><h3>Langkah 3: Jadwal Mengajar</h3><p>Atur jadwal mingguan untuk pengingat jurnal otomatis.</p></div><span data-badge="3"></span></div>
            <div id="r-jadwal"></div>
          </section>
          <div class="flex between flex-wrap" style="border-top:1px solid var(--border);padding-top:22px;gap:14px">
            <span class="muted">Sudah memiliki akun guru? <a href="#/login" style="font-weight:700;color:var(--text);text-decoration:none">Masuk di sini</a></span>
            <button type="submit" class="btn btn-primary btn-lg" id="r-btn">Daftar &amp; Masuk ${ic('arrow-right', 'ic-sm')}</button>
          </div>
        </form>
        ${kreditHtml('auth-credit reg-credit')}
      </div>`;
    const el = id => $('#' + id);
    const kekuatan = p => { let s = 0; if (p.length >= 8) s++; if (/[A-Za-z]/.test(p) && /\d/.test(p)) s++; if (p.length >= 12) s++; if (/[^A-Za-z0-9]/.test(p) || /[A-Z]/.test(p) && /[a-z]/.test(p)) s++; return p ? Math.max(1, s) : 0; };
    let jEditor;
    const pilihanKelas = () => info.kelas.filter(k => st.kelas.includes(k.kelas_id));
    const pilihanMapel = () => info.mapel.filter(m => st.mapel.includes(m.mapel_id));
    const segarkan = () => {
      st.nama = el('r-nama').value.trim(); st.email = el('r-email').value.trim(); st.no_wa = el('r-wa').value.trim(); st.password = el('r-pass').value; st.nip = el('r-nip').value.trim();
      const s1 = st.nama.length >= 3 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(st.email) && waValid(normWa(st.no_wa)) && st.password.length >= 8 && /[A-Za-z]/.test(st.password) && /\d/.test(st.password);
      const s2 = st.mapel.length > 0 && st.kelas.length > 0;
      const s3 = st.jadwal.length > 0 && st.jadwal.every(jadwalLengkap);
      const done = [s1, s2, s3], cur = done.indexOf(false);
      const nama = ['Data Diri', 'Mapel & Kelas', 'Jadwal Mengajar'];
      el('r-steps').innerHTML = nama.map((n, i) => `<div class="step ${done[i] ? 'done' : (i === cur ? 'on' : '')}"><span class="step-num">${done[i] ? ic('check', 'ic-sm') : i + 1}</span><div><b>${i + 1}. ${n}</b><small>${done[i] ? 'Lengkap' : i === cur ? 'Sedang diisi' : 'Berikutnya'}</small></div></div>`).join('');
      el('r-bar').style.width = (done.filter(Boolean).length / 3 * 100 || 8) + '%';
      $$('[data-badge]').forEach(b => { const i = +b.dataset.badge - 1; b.innerHTML = done[i] ? badge('Lengkap', 'b-success') : i === cur ? badge('Aktif', 'b-lime') : badge('Berikutnya', 'b-gray'); });
      const k = kekuatan(st.password); el('r-str').className = 'strength s' + k;
      el('r-str-t').textContent = ['Gunakan kombinasi huruf dan angka.', 'Kekuatan kata sandi: Lemah', 'Kekuatan kata sandi: Cukup', 'Kekuatan kata sandi: Kuat', 'Kekuatan kata sandi: Sangat Kuat'][k];
      el('r-str-t').style.color = k >= 3 ? '#16A34A' : '';
      return done;
    };
    ['r-nama', 'r-email', 'r-wa', 'r-pass', 'r-nip'].forEach(id => el(id).addEventListener('input', segarkan));
    el('r-eye').onclick = () => { const p = el('r-pass'); p.type = p.type === 'password' ? 'text' : 'password'; };
    const pasangChip = (host, key) => $$('.chip', host).forEach(c => c.onclick = () => {
      const id = c.dataset.id, a = st[key];
      a.includes(id) ? a.splice(a.indexOf(id), 1) : a.push(id);
      c.classList.toggle('on', a.includes(id));
      st.jadwal = st.jadwal.filter(j => (!j.kelas_id || st.kelas.includes(j.kelas_id)) && (!j.mapel_id || st.mapel.includes(j.mapel_id)));
      jst.kelas = pilihanKelas(); jst.mapel = pilihanMapel(); jst.jadwal = st.jadwal; jEditor.gambar(); segarkan();
    });
    const jst = { jadwal: st.jadwal, kelas: [], mapel: [], jp: info.jam_pelajaran };
    jEditor = editorJadwal(el('r-jadwal'), jst, () => { st.jadwal = jst.jadwal; segarkan(); });
    pasangChip(el('r-mapel'), 'mapel'); pasangChip(el('r-kelas'), 'kelas');
    segarkan();
    el('f-reg').onsubmit = async e => {
      e.preventDefault();
      const d = segarkan(), al = el('r-alert');
      const salah = [];
      if (!d[0]) salah.push('lengkapi data diri (nama, email, WhatsApp, kata sandi minimal 8 karakter berisi huruf & angka)');
      if (!d[1]) salah.push('pilih minimal satu mapel dan satu kelas');
      if (!d[2]) salah.push('isi minimal satu baris jadwal mengajar dengan lengkap');
      if (salah.length) { al.innerHTML = `<div class="alert">${ic('circle-alert')} <span>Mohon ${salah.join('; ')}.</span></div>`; al.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      const btn = el('r-btn'); setBusy(btn, true, 'Mendaftarkan…');
      const r = await api('auth.register', { nama: st.nama, email: st.email, no_wa: st.no_wa, password: st.password, nip: st.nip, mapel_ids: st.mapel, kelas_ids: st.kelas, jadwal: st.jadwal }, { silentAuth: true });
      if (!r.success) { setBusy(btn, false); al.innerHTML = `<div class="alert">${ic('circle-alert')} <span>${esc(r.message)}</span></div>`; al.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      Sesi.token = r.data.token;
      const b = await api('boot'); setBusy(btn, false);
      if (b.success) { history.replaceState(null, '', '#/beranda'); App.masuk(b.data, r.message); }
      else al.innerHTML = `<div class="alert">${ic('circle-alert')} <span>${esc(b.message)}</span></div>`;
    };
  }
};
