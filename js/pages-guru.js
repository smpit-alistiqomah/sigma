// =====================================================================
//  HALAMAN GURU (1): Beranda, Input Nilai, Kehadiran, Bobot, Perkembangan
// =====================================================================
var PAGES = window.PAGES || (window.PAGES = {});
const JENIS = { TUGAS: 'Tugas', UH: 'Ulangan Harian', UTS: 'UTS', UAS: 'UAS' };

// ---------------------------------------------------------------- SAPAAN & PENYEMANGAT
// Sapaan mengikuti jam (WIB); kalimat penyemangat berganti setiap hari & berbeda tiap pengguna.
function jamWIB() {
  try { return Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', hourCycle: 'h23' }).format(new Date())) % 24; }
  catch (e) { return new Date().getHours(); }
}
function sapaanWaktu() {
  const j = jamWIB();
  if (j >= 3 && j < 11) return { salam: 'Selamat pagi', ikon: '🌤️' };
  if (j >= 11 && j < 15) return { salam: 'Selamat siang', ikon: '☀️' };
  if (j >= 15 && j < 18) return { salam: 'Selamat sore', ikon: '🌇' };
  return { salam: 'Selamat malam', ikon: '🌙' };
}
const SEMANGAT_GURU = [
  'Mengajar dengan sabar hari ini, menuai generasi hebat esok hari.',
  'Setiap nilai yang Anda catat adalah jejak perjalanan belajar seorang anak. Terima kasih telah mencatatnya dengan adil.',
  'Guru yang istiqomah melahirkan murid yang tangguh. Semangat mengajar hari ini!',
  'Ilmu yang diajarkan dengan ikhlas akan terus mengalir pahalanya. Barakallahu fiikum.',
  'Tidak ada murid yang tertinggal selama ada guru yang peduli.',
  'Senyum dan sapaan hangat Anda bisa menjadi alasan seorang murid bersemangat belajar hari ini.',
  'Kemajuan kecil di setiap pertemuan tetaplah kemajuan. Rayakan setiap langkah murid Anda.',
  'Jurnal yang rapi hari ini memudahkan evaluasi esok hari. Terima kasih atas ketelitian Anda.',
  'Mendidik adalah ibadah yang panjang. Nikmati setiap prosesnya.',
  'Remedial bukan hukuman, melainkan kesempatan kedua untuk tumbuh.',
  'Satu murid yang merasa dipercaya bisa melampaui target yang kita bayangkan.',
  'Setiap kelas punya ceritanya sendiri. Semoga hari ini penuh cerita baik.',
  'Sebaik-baik manusia adalah yang paling bermanfaat bagi sesamanya, dan mengajar adalah salah satu jalannya.',
  'Lelah Anda hari ini adalah investasi untuk masa depan murid-murid kita.',
  'Data yang lengkap membantu kita melihat siapa yang perlu dibantu lebih dulu.',
  'Konsistensi kecil setiap hari lebih berarti daripada usaha besar yang sesekali.',
  'Terima kasih telah hadir untuk murid-murid hari ini. Kehadiran Anda sangat berarti.',
  'Ajarkan dengan hati, nilai dengan adil, doakan dengan tulus.',
  'Murid yang hari ini kesulitan bisa jadi yang paling bersinar esok hari, berkat kesabaran Anda.',
  'Semoga setiap ilmu yang dibagikan hari ini menjadi amal jariyah yang tak terputus.'
];
const SEMANGAT_KURIKULUM = [
  'Terima kasih telah menjaga mutu pembelajaran tetap terarah dan terukur.',
  'Data yang rapi hari ini adalah dasar keputusan yang bijak esok hari.',
  'Di balik setiap guru yang bersemangat, ada pendampingan kurikulum yang peduli.',
  'Pantau dengan teliti, dampingi dengan hangat. Semangat memimpin pembelajaran!',
  'Setiap pengajuan yang ditindaklanjuti tepat waktu meringankan langkah para guru.',
  'Kurikulum yang istiqomah melahirkan sekolah yang terus bertumbuh.',
  'Satu apresiasi kecil untuk guru bisa menjadi energi besar di dalam kelas.',
  'Evaluasi bukan untuk mencari kesalahan, tetapi untuk menemukan jalan perbaikan.',
  'Kelengkapan data hari ini meringankan laporan akhir semester nanti.',
  'Semoga setiap kebijakan yang diambil membawa keberkahan bagi seluruh warga sekolah.',
  'Tim yang solid lahir dari komunikasi yang baik. Semangat berkolaborasi hari ini!',
  'Terima kasih telah memastikan setiap murid mendapat penilaian yang adil.'
];
function kalimatSemangat(untukKurikulum) {
  const j = jamWIB(), tgl = S.today || hariIniWIB(), hari = new Date(tgl + 'T00:00:00').getDay();
  const sekolah = String((S.boot && S.boot.pengaturan && S.boot.pengaturan.hari_sekolah) || '1,2,3,4,5').split(',').map(Number);
  if (j >= 21 || j < 3) return 'Sudah larut malam. Jangan lupa beristirahat agar esok kembali segar.';
  if (sekolah.indexOf(hari) < 0) return 'Selamat menikmati hari libur. Luangkan waktu untuk istirahat dan keluarga, pekan depan kita lanjutkan bersama.';
  if (hari === 5) return 'Jumat berkah! Semoga setiap ilmu dan ikhtiar hari ini dibalas dengan kebaikan yang berlipat.';
  if (hari === 1 && j < 12) return 'Awal pekan yang baru. Mari mulai dengan niat yang lurus dan semangat yang penuh.';
  const list = untukKurikulum ? SEMANGAT_KURIKULUM : SEMANGAT_GURU;
  const id = String((S.user && S.user.user_id) || ''); let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 9973;
  return list[(Math.floor(Date.parse(tgl) / 864e5) + h) % list.length];
}
function sapaanHtml(untukKurikulum) {
  const w = sapaanWaktu();
  return { judul: `${w.salam}, ${esc(sapaan(S.user))} ${w.ikon}`,
    semangat: `<p style="margin-top:10px;color:var(--lime-bright);font-style:italic;font-weight:500;font-size:14.5px;max-width:720px">“${esc(kalimatSemangat(untukKurikulum))}”</p>` };
}

// Tanggal Hijriah (kalender Umm al-Qura di browser). Kurikulum bisa mengoreksi ±1 hari agar sama dengan
// penetapan Kemenag, atau menyembunyikannya, di Pengaturan Sekolah.
function tglHijriah(iso, aturan) {
  const atur = String(aturan !== undefined ? aturan : (S.boot && S.boot.pengaturan && S.boot.pengaturan.hijriah) || '0');
  if (atur === 'off') return '';
  try {
    const t = new Date(iso + 'T12:00:00'); t.setDate(t.getDate() + (atur === 'mundur' ? -1 : atur === 'maju' ? 1 : 0));
    const f = new Intl.DateTimeFormat('id-ID-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' });
    if (!/^islamic/.test(f.resolvedOptions().calendar)) return '';      // browser lama tanpa kalender Hijriah → tidak ditampilkan
    return ' · ' + f.format(t).replace(/\s*(H|AH)$/, '') + ' H';
  } catch (e) { return ''; }
}
// Panel "Ringkasan hari ini" di sisi kanan banner (dipakai Beranda Guru & Dashboard Kurikulum).
// o = { persen, labelCincin, judulCincin, baris:[{ikon, warna, teks, href|aksi, ekor}], pil:[{ikon, warna, teks, href|aksi}] }
function gambarRingkasan(el, o) {
  if (!el) return;
  const pct = Math.max(0, Math.min(100, Math.round(o.persen || 0))), r = 21, kel = 2 * Math.PI * r;
  const cincin = `<svg class="rk-cincin" viewBox="0 0 54 54" aria-hidden="true"><circle cx="27" cy="27" r="${r}" class="rk-c0"/>${pct ? `<circle cx="27" cy="27" r="${r}" class="rk-c1" stroke-dasharray="${(kel * pct / 100).toFixed(1)} ${kel.toFixed(1)}" transform="rotate(-90 27 27)"/>` : ''}<text x="27" y="31.5" text-anchor="middle">${pct}%</text></svg>`;
  const buka = x => x.href ? `a href="${x.href}"` : x.aksi ? `button type="button" data-rk="${x.aksi}"` : 'div';
  const tutup = x => x.href ? 'a' : x.aksi ? 'button' : 'div';
  const baris = x => `<${buka(x)} class="rk-row">${ic(x.ikon, 'ic-sm rk-i ' + (x.warna || 'putih'))}<span class="rk-t">${x.teks}</span>${x.ekor || ''}${x.href || x.aksi ? ic('chevron-right', 'ic-xs rk-go') : ''}</${tutup(x)}>`;
  const pil = x => `<${buka(x)} class="rk-pill ${x.warna || ''}">${ic(x.ikon, 'ic-xs')}<span class="rk-pt">${x.teks}</span></${tutup(x)}>`;
  el.innerHTML = `
    <div class="rk-panel"><span class="rk-label">Ringkasan hari ini</span>
      <div class="rk-body"><div class="rk-ring" title="${esc(o.judulCincin || '')}">${cincin}<small>${esc(o.labelCincin)}</small></div>
        <div class="rk-rows">${o.baris.map(baris).join('')}</div></div></div>
    <div class="rk-pills">${o.pil.map(pil).join('')}</div>`;
}
// Beranda Guru
function isiRingkasan(d) {
  const k = d.kpi, jd = d.jadwal || [], belum = jd.filter(j => !j.sudah), b0 = belum[0];
  const jurnalHref = b0 ? `#/jurnal?tanggal=${S.today}&kelas=${b0.kelas_id}&mapel=${b0.mapel_id}&jam=${encodeURIComponent(b0.jam_ke)}` : '#/jurnal';
  const teksJadwal = !d.hari_sekolah ? 'Bukan hari sekolah' : jd.length ? `${jd.length} jadwal hari ini` : 'Tidak ada jadwal';
  // label kelas (maks. 3 + sisanya); hijau = jurnal kelas itu sudah diisi
  const chips = jd.slice(0, 3).map(j => `<i class="${j.sudah ? 'ok' : ''}" title="Kelas ${esc(j.kelas)}: jurnal ${j.sudah ? 'sudah' : 'belum'} diisi">${esc(j.kelas)}</i>`).join('') + (jd.length > 3 ? `<i class="lagi">+${jd.length - 3}</i>` : '');
  const jurnal = !jd.length ? { ikon: 'circle-check', warna: 'hijau', teks: 'Tidak ada jurnal hari ini' }
    : belum.length ? { ikon: 'book-open', warna: 'amber', teks: `${belum.length} jurnal belum diisi`, href: jurnalHref } : { ikon: 'circle-check', warna: 'hijau', teks: 'Jurnal hari ini lengkap', href: '#/jurnal' };
  const kkm = k.bawah_kkm ? { ikon: 'triangle-alert', warna: 'merah', teks: `${k.bawah_kkm} siswa di bawah KKM`, href: '#/perkembangan' } : { ikon: 'smile', warna: 'hijau', teks: 'Semua siswa di atas KKM', href: '#/perkembangan' };
  gambarRingkasan($('#b-ringkas'), {
    persen: k.kelengkapan, labelCincin: 'nilai lengkap', judulCincin: 'Kelengkapan nilai seluruh kelas Anda',
    baris: [{ ikon: 'calendar', teks: teksJadwal, ekor: chips ? `<span class="rk-chips">${chips}</span>` : '' }, jurnal, kkm],
    pil: [jd.length ? Object.assign({}, jurnal, { teks: belum.length ? `${belum.length} jurnal belum diisi` : 'Jurnal lengkap' }) : { ikon: 'calendar', teks: teksJadwal },
      Object.assign({}, kkm, { teks: k.bawah_kkm ? `${k.bawah_kkm} di bawah KKM` : 'Semua ≥ KKM' })]
  });
}

// ---------------------------------------------------------------- BERANDA
PAGES.beranda = {
  title: 'Beranda',
  async render(v, p, ctx) {
    const pairs = pairsTulis(), ta = S.boot.ta_aktif;
    const st = { ta_id: ta ? ta.ta_id : '', kelas_id: '', mapel_id: '', dari: '', sampai: '' };
    v.innerHTML = `
      <section class="banner banner-ringkas">
        <div class="banner-kiri"><h1>${sapaanHtml(false).judul}</h1><p>${hariTanggal(S.today)}${tglHijriah(S.today)} · ${esc(taLabel(ta))}</p>${sapaanHtml(false).semangat}
          <div class="banner-actions"><a class="btn btn-primary" href="#/jurnal">${ic('book-open', 'ic-sm')} Isi Jurnal</a><a class="btn btn-outline-light" href="#/nilai">${ic('notebook-pen', 'ic-sm')} Input Nilai</a></div></div>
        ${pairs.length ? `<aside class="ringkas" id="b-ringkas" aria-label="Ringkasan hari ini"><div class="rk-skel"></div><div class="rk-skel"></div><div class="rk-skel"></div></aside>` : ''}
      </section>
      ${pairs.length ? `<div class="card mb saring"><button class="btn btn-outline saring-tog" type="button" aria-expanded="false"><span class="flex">${ic('filter', 'ic-sm')} Saring data</span>${ic('chevron-down', 'ic-sm')}</button><div class="filter-card">
        <div class="field"><label>Tahun Ajaran</label><select class="select" id="f-ta">${opts(S.boot.ta_list, 'ta_id', t => `${t.tahun_ajaran} ${t.semester}`, st.ta_id)}</select></div>
        <div class="field"><label>Kelas</label><select class="select" id="f-kelas">${opts(kelasDari(pairs), 'kelas_id', k => k.nama_kelas, '', 'Semua Kelas')}</select></div>
        <div class="field"><label>Mapel</label><select class="select" id="f-mapel">${opts(mapelDari(pairs), 'mapel_id', 'nama_mapel', '', 'Semua Mapel')}</select></div>
        <div class="field hide-m"><label>Dari Tanggal</label><input class="input" type="date" id="f-dari"></div>
        <div class="field hide-m"><label>Sampai Tanggal</label><input class="input" type="date" id="f-sampai"></div>
        <button class="btn btn-dark" id="f-go">${ic('filter', 'ic-sm')} Terapkan</button></div></div>` : ''}
      <div id="dash-body">${pairs.length ? skelKpis(8) : tanpaPenugasan()}</div>`;
    if (!pairs.length) return;
    const muat = async () => {
      $('#dash-body').innerHTML = skelKpis(8) + `<div class="grid g-2 mt">${skelBlock(300)}${skelBlock(300)}</div>`;
      const r = await api('dash.guru', st);
      if (!ctx.alive()) return;
      if (!r.success) { $('#dash-body').innerHTML = errorBox(r.message, muat); const rk = $('#b-ringkas'); if (rk && !rk.querySelector('.rk-panel')) rk.remove(); return; }
      // ringkasan banner = keadaan hari ini, jadi hanya diisi dari data tanpa filter
      if (!st.kelas_id && !st.mapel_id && !st.dari && !st.sampai && st.ta_id === (ta ? ta.ta_id : '')) isiRingkasan(r.data);
      this.gambar(r.data);
    };
    pasangSaring(v);
    $('#f-go').onclick = () => { st.ta_id = $('#f-ta').value; st.kelas_id = $('#f-kelas').value; st.mapel_id = $('#f-mapel').value; st.dari = $('#f-dari').value; st.sampai = $('#f-sampai').value; muat(); };
    await muat();
  },
  gambar(d) {
    const k = d.kpi;
    $('#dash-body').innerHTML = `
      <div class="grid g-4">
        ${kpi({ label: 'Kelas Diajar', value: k.kelas, icon: 'graduation-cap', chip: 'chip-lime' })}
        ${kpi({ label: 'Total Siswa', value: k.siswa, icon: 'users', chip: 'chip-blue' })}
        ${kpi({ label: 'Siswa di Bawah KKM', value: k.bawah_kkm, icon: 'triangle-alert', chip: 'chip-rose', valueClass: k.bawah_kkm ? 'danger-text' : '', href: '#/perkembangan' })}
        ${kpi({ label: 'Jurnal Hari Ini', value: d.hari_sekolah ? `${k.jurnal_sudah}/${k.jurnal_total}` : '—', icon: 'book-open', chip: 'chip-amber', foot: d.hari_sekolah ? (k.jurnal_total && k.jurnal_sudah < k.jurnal_total ? 'Masih ada jadwal yang belum diisi' : '') : 'Bukan hari sekolah', href: '#/jurnal' })}
        ${kpi({ label: 'Kelengkapan Nilai', value: k.kelengkapan + '%', icon: 'circle-check', chip: 'chip-lime', bar: k.kelengkapan })}
        ${kpi({ label: 'Rata-rata Kehadiran', value: k.kehadiran === null ? '—' : k.kehadiran + '%', icon: 'clipboard-check', chip: 'chip-mint' })}
        ${kpi({ label: 'Laporan Terkirim Bulan Ini', value: k.laporan, icon: 'send', chip: 'chip-blue', href: '#/laporan' })}
        ${kpi({ label: 'Pengajuan Perubahan', value: k.pengajuan, icon: 'file-pen-line', chip: 'chip-amber', foot: k.pengajuan ? 'Menunggu persetujuan kurikulum' : '' })}
      </div>
      <div class="grid g-2 mt">
        <div class="card"><div class="card-head"><h3 class="card-title">Siswa Perlu Perhatian</h3>${d.jumlah_perhatian > d.perhatian.length ? `<a class="link-btn" href="#/perkembangan">Lihat Semua (${d.jumlah_perhatian})</a>` : ''}</div>
          ${d.perhatian.length ? d.perhatian.map(s => `<a class="list-row" style="text-decoration:none" href="#/perkembangan?kelas=${s.kelas_id}&mapel=${s.mapel_id}&siswa=${s.siswa_id}">${avatar(s.nama)}<div class="grow"><b>${esc(s.nama)}</b><small>Kelas ${esc(s.kelas)} · ${esc(s.mapel)} · Nilai <b class="${s.alasan === 'Di bawah KKM' ? 'danger-text' : 'warning-text'}" style="display:inline">${fmt(s.nilai)}</b></small></div>${badge(s.alasan, s.alasan === 'Di bawah KKM' ? 'b-danger' : 'b-warning')}<span class="muted">${ic('chevron-right', 'ic-sm')}</span></a>`).join('')
        : empty({ icon: 'smile', chip: 'chip-mint', title: 'Semua siswa aman', text: 'Belum ada siswa yang nilainya di bawah KKM atau menurun.' })}
        </div>
        <div class="card"><div class="card-head"><h3 class="card-title">Jadwal Hari Ini</h3><span class="muted">${d.jadwal.length} Sesi Mengajar</span></div>
          ${d.jadwal.length ? d.jadwal.map(j => `<a class="slot" style="text-decoration:none" href="#/jurnal?tanggal=${S.today}&kelas=${j.kelas_id}&mapel=${j.mapel_id}&jam=${encodeURIComponent(j.jam_ke)}"><span class="dot ${j.sudah ? 'green' : 'amber'}"></span><div class="grow"><b>${esc(j.waktu || 'Jam ke ' + j.jam_ke)} · Kelas ${esc(j.kelas)}</b><small>${esc(j.mapel)}${j.materi ? ' · ' + esc(j.materi) : ''}</small></div>${badge(j.sudah ? 'Sudah diisi' : 'Belum diisi')}</a>`).join('')
        : empty({ icon: 'calendar', chip: 'chip-gray', title: d.hari_sekolah ? 'Tidak ada jadwal mengajar hari ini' : 'Hari ini bukan hari sekolah', text: d.hari_sekolah ? 'Jadwal mengajar bisa diatur di halaman Profil.' : 'Selamat beristirahat.' })}
        </div>
      </div>
      <div class="card mt"><div class="card-head"><div><h3 class="card-title">Rata-rata Nilai per Kelas</h3><p class="card-sub">Perbandingan capaian nilai rata-rata kelas terhadap batas KKM (${d.kkm})</p></div>
        <div class="legend-inline"><span><i class="lg-box" style="background:${CH.lime}"></i> Rata-rata Nilai</span><span><i class="lg-dash"></i> KKM (${teksKkm(d.kkm, d.kkm_kelas)})</span></div></div>
        <div class="chart-box lg"><canvas id="ch-kelas"></canvas></div></div>`;
    barKelas($('#ch-kelas'), d.chart.map(c => 'Kelas ' + c.label), d.chart.map(c => c.rata), d.kkm_kelas && d.kkm_kelas.length === d.chart.length ? d.kkm_kelas : d.kkm);
  }
};

// ---------------------------------------------------------------- INPUT NILAI
PAGES.nilai = {
  title: 'Input Nilai',
  async render(v, p, ctx) {
    const pairs = pairsLihat();
    if (!pairs.length) { v.innerHTML = `<div class="page-head"><div><h1 class="page-title">Input Nilai</h1></div></div>` + tanpaPenugasan(); return; }
    const sel = pilihPasangan(pairs, { kelas_id: p.get('kelas'), mapel_id: p.get('mapel') });
    const st = this.st = { kelas_id: sel.kelas_id, mapel_id: sel.mapel_id, jenis: 'UH', materi_id: '', tanggal: S.today, pertemuan_ke: 1, penilaian_id: null, data: null, dirty: {}, state: {}, busy: false, antre: false, gagal: false };
    v.innerHTML = `
      <div class="page-head"><div><h1 class="page-title">Input Nilai</h1><p class="page-sub">Kelola nilai harian, tugas, dan evaluasi siswa secara real-time.</p></div><span class="sync-pill" id="sync"><span class="dot"></span><span>Sinkronisasi Otomatis Aktif</span></span></div>
      <div class="card mb">
        <div class="form-grid fg-5 n-filter">
          <div class="field"><label>Kelas</label><select class="select" data-pick="kelas"></select></div>
          <div class="field"><label>Mapel</label><select class="select" data-pick="mapel"></select></div>
          <div class="field"><label>Materi / Bab</label><select class="select" id="n-materi"></select></div>
          <div class="field"><label>Tanggal</label><input class="input" type="date" id="n-tgl" max="${S.today}"></div>
          <div class="field"><label>Pertemuan ke-</label><input class="input" type="number" min="1" max="60" id="n-pert"></div>
        </div>
        <div class="flex between flex-wrap" style="border-top:1px solid var(--border);margin-top:20px;padding-top:18px;gap:14px">
          <div class="flex flex-wrap" style="gap:14px"><span class="muted">Jenis Penilaian:</span><div class="seg" id="n-jenis">${Object.keys(JENIS).map(j => `<button type="button" data-j="${j}">${JENIS[j]}</button>`).join('')}</div></div>
          <div class="flex flex-wrap"><select class="select" id="n-riwayat" style="width:320px;max-width:100%;height:40px"></select><button class="btn btn-ghost btn-icon" id="n-hapus" title="Hapus penilaian ini" hidden>${ic('trash-2')}</button></div>
        </div>
      </div>
      <div class="card" id="n-card"><div class="skel skel-line" style="width:40%"></div>${Array.from({ length: 8 }, () => '<div class="skel" style="height:48px;margin:10px 0"></div>').join('')}</div>
      <div class="sticky-foot" id="n-foot"><span class="flex">${ic('chart-column', 'ic-sm')} <span id="n-sum">Memuat…</span></span><button class="btn btn-primary" id="n-save">${ic('save', 'ic-sm')} Simpan Semua</button></div>`;
    App.guard = () => (Object.keys(st.dirty).length || st.busy) ? 'Ada nilai yang belum tersimpan. Tunggu sinkronisasi selesai atau tekan Simpan Semua.' : null;
    pemilihKelasMapel(v, pairs, st, () => { this.isiMateri(); this.muat(ctx, true); });
    this.isiMateri();
    $('#n-materi').onchange = async e => {
      if (e.target.value === '__baru') { const m = await this.tambahMateri(); e.target.value = m || st.materi_id; if (!m) return; }
      st.materi_id = e.target.value; this.muat(ctx);
    };
    $('#n-tgl').onchange = e => { st.tanggal = e.target.value || S.today; this.muat(ctx); };
    $('#n-pert').onchange = e => { st.pertemuan_ke = Math.max(1, +e.target.value || 1); this.muat(ctx); };
    $$('#n-jenis button').forEach(b => b.onclick = () => { st.jenis = b.dataset.j; this.tandaiJenis(); this.isiMateri(); this.muat(ctx); });
    $('#n-riwayat').onchange = e => {
      const r = (st.data.riwayat || []).find(x => x.penilaian_id === e.target.value);
      if (!r) return;
      Object.assign(st, { jenis: r.jenis, materi_id: r.materi_id || '', tanggal: r.tanggal, pertemuan_ke: +r.pertemuan_ke || 1, penilaian_id: r.penilaian_id });
      this.tandaiJenis(); this.isiMateri(); this.muat(ctx, false, r.penilaian_id);
    };
    $('#n-hapus').onclick = () => this.hapus(ctx);
    $('#n-save').onclick = () => { if (!Object.keys(st.dirty).length && !st.busy) toast('Semua nilai sudah tersimpan.'); this.flush(true); };
    this.tandaiJenis();
    await this.muat(ctx, true);
  },
  tandaiJenis() { $$('#n-jenis button').forEach(b => b.classList.toggle('on', b.dataset.j === this.st.jenis)); },
  isiMateri() {
    const st = this.st, k = kelasById(st.kelas_id), ms = materiPerSemester(st.mapel_id, k && k.tingkat), list = ms.kini.concat(ms.lain);
    if (st.materi_id && !list.some(m => m.materi_id === st.materi_id)) st.materi_id = '';
    // pilihan otomatis hanya dari materi semester ini
    if (!st.materi_id && st.jenis !== 'UTS' && st.jenis !== 'UAS' && ms.kini.length) st.materi_id = (this._lastMateri && ms.kini.some(m => m.materi_id === this._lastMateri)) ? this._lastMateri : ms.kini[0].materi_id;
    const isi = ms.lain.length
      ? (ms.kini.length ? `<optgroup label="Semester ${esc(ms.sem)}">${opts(ms.kini, 'materi_id', 'nama_materi', st.materi_id)}</optgroup>` : '') + `<optgroup label="Materi semester ${esc(ms.labelLain)} (sebelumnya)">${opts(ms.lain, 'materi_id', 'nama_materi', st.materi_id)}</optgroup>`
      : opts(list, 'materi_id', 'nama_materi', st.materi_id);
    $('#n-materi').innerHTML = `<option value="">${st.jenis === 'UTS' || st.jenis === 'UAS' ? '— Semua materi (tanpa bab) —' : '— Pilih materi —'}</option>` + isi + `<option value="__baru">+ Tambah materi baru…</option>`;
  },
  async tambahMateri() {
    const st = this.st, k = kelasById(st.kelas_id);
    const el = await confirmDialog({ title: 'Tambah materi / bab', icon: 'plus', chip: 'chip-lime', text: `${esc(namaMapel(st.mapel_id))} • Kelas ${esc(k.tingkat)}`, extra: `<div class="field" style="margin-top:14px"><label>Nama materi</label><input class="input" id="mt-nama" placeholder="Contoh: Persamaan Linear Satu Variabel"></div>`, ok: 'Tambah', returnEl: true, validate: e => !!$('#mt-nama', e).value.trim() });
    if (!el) return null;
    const r = await api('materi.tambah', { mapel_id: st.mapel_id, tingkat: k.tingkat, nama_materi: $('#mt-nama', el).value });
    if (!r.success) { toast(r.message, 'error'); return null; }
    S.boot.materi.push(r.data.materi); st.materi_id = r.data.materi.materi_id; this.isiMateri(); toast(r.message);
    return r.data.materi.materi_id;
  },
  async muat(ctx, awal, penilaian_id) {
    const st = this.st;
    await this.flush(true);
    st.dirty = {}; st.state = {};
    const q = awal ? { kelas_id: st.kelas_id, mapel_id: st.mapel_id } : { kelas_id: st.kelas_id, mapel_id: st.mapel_id, jenis: st.jenis, materi_id: st.materi_id, tanggal: st.tanggal, pertemuan_ke: st.pertemuan_ke, penilaian_id };
    $('#n-card').style.opacity = '.55';
    const r = await api('nilai.lembar', q);
    if (!ctx.alive()) return;
    $('#n-card').style.opacity = '';
    if (!r.success) { $('#n-card').innerHTML = errorBox(r.message, () => this.muat(ctx, awal)); return; }
    st.data = r.data;
    if (awal) { st.pertemuan_ke = r.data.pertemuan_berikut; st.tanggal = S.today; st.penilaian_id = null; }
    else st.penilaian_id = r.data.penilaian ? r.data.penilaian.penilaian_id : null;
    if (st.materi_id) this._lastMateri = st.materi_id;
    $('#n-tgl').value = st.tanggal; $('#n-pert').value = st.pertemuan_ke;
    $('#n-riwayat').innerHTML = `<option value="">${ic ? '' : ''}Buka penilaian sebelumnya (${r.data.riwayat.length})</option>` + r.data.riwayat.map(x => `<option value="${x.penilaian_id}" ${x.penilaian_id === st.penilaian_id ? 'selected' : ''}>${tglPendek(x.tanggal)} · P${x.pertemuan_ke} · ${esc(x.label)} (${x.terisi})</option>`).join('');
    $('#n-hapus').hidden = !(st.penilaian_id && r.data.bisa_tulis && !r.data.terkunci);
    this.gambar();
  },
  gambar() {
    const st = this.st, d = st.data, kkm = d.kkm, bisa = d.bisa_tulis && !d.terkunci;
    const baris = d.siswa.map((s, i) => {
      const n = d.nilai[s.siswa_id] || {}, val = n.nilai_awal, below = val !== null && val !== undefined && val < kkm;
      const ef = val === null || val === undefined ? null : (n.nilai_remedial !== null && n.nilai_remedial !== undefined ? (d.aturan_remedial === 'PENUH' ? Math.max(val, n.nilai_remedial) : Math.max(val, Math.min(n.nilai_remedial, kkm))) : val);
      return `<div class="g-row ${below ? 'below' : ''}" data-s="${s.siswa_id}">
        <div class="g-no muted">${i + 1}</div><div class="g-nis muted tnum">${esc(s.nis)}</div>
        <div class="g-namecell"><div class="g-name">${esc(s.nama)}</div><small class="muted g-sub" style="display:none">NIS: ${esc(s.nis)}</small></div>
        <div class="g-val"><input class="g-input" inputmode="numeric" maxlength="5" value="${val === null || val === undefined ? '' : val}" ${bisa ? '' : 'disabled'} aria-label="Nilai ${esc(s.nama)}"></div>
        <div class="g-stcell"><div class="g-st">${this.stHtml(val, n, kkm, ef)}</div></div>
        <div class="g-notecell"><input class="g-note" value="${esc(n.catatan || '')}" placeholder="Tambah catatan..." ${bisa ? '' : 'disabled'} maxlength="300"></div>
        <div class="g-statecell g-state">${val !== null && val !== undefined ? `<span class="ok">${ic('circle-check', 'ic-sm')}</span>` : ''}</div>
      </div>`;
    }).join('');
    $('#n-card').innerHTML = `
      ${d.terkunci ? `<div class="locked-bar">${ic('lock', 'ic-sm')} Nilai kelas ini sudah difinalisasi dan terkunci. Ajukan perubahan melalui halaman Nilai Akhir Rapor.</div>` : ''}
      ${!d.bisa_tulis ? `<div class="note info mb">${ic('eye', 'ic-sm')} Anda hanya dapat melihat nilai ini (bukan guru pengampu kelas & mapel ini).</div>` : ''}
      <div class="card-head"><h3 class="card-title">Daftar Nilai Siswa — Kelas ${esc(namaKelas(st.kelas_id))}</h3><span class="muted">KKM: <b style="color:var(--text)">${kkm}</b></span></div>
      ${d.siswa.length ? `<div class="gtable"><div class="g-head"><div>No</div><div>NIS</div><div>Nama Siswa</div><div>Nilai</div><div>Status</div><div>Catatan</div><div style="text-align:right">Simpan</div></div>${baris}</div>`
        : empty({ icon: 'users', title: 'Belum ada siswa di kelas ini', text: 'Bagian kurikulum perlu mengimpor data siswa terlebih dahulu.' })}`;
    $('#n-save').disabled = !bisa;
    $$('#n-card .g-row').forEach(row => {
      const sid = row.dataset.s, inp = $('.g-input', row), note = $('.g-note', row);
      inp.addEventListener('input', () => {
        inp.value = inp.value.replace(/[^\d.,]/g, '');
        const v = inp.value === '' ? '' : Number(inp.value.replace(',', '.'));
        if (v !== '' && (Number.isNaN(v) || v > 100)) { inp.classList.add('invalid'); return; }
        inp.classList.remove('invalid');
        this.tandai(sid, { nilai_awal: v });
        const below = v !== '' && v < kkm; row.classList.toggle('below', below);
        const n = st.data.nilai[sid] || {}; $('.g-st', row).innerHTML = this.stHtml(v === '' ? null : v, n, kkm, v === '' ? null : v);
        this.ikatRemedial(row);
      });
      inp.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === 'ArrowDown') { e.preventDefault(); const nx = row.nextElementSibling; if (nx) $('.g-input', nx).focus(); } if (e.key === 'ArrowUp') { e.preventDefault(); const pv = row.previousElementSibling; if (pv && pv.classList.contains('g-row')) $('.g-input', pv).focus(); } });
      inp.addEventListener('focus', () => inp.select());
      note.addEventListener('input', () => this.tandai(sid, { catatan: note.value }, 1500));
      this.ikatRemedial(row);
    });
    this.ringkas();
  },
  stHtml(val, n, kkm, ef) {
    if (val === null || val === undefined || val === '') return '<span class="muted">—</span>';
    if (val >= kkm) return badge('Tuntas', 'b-success');
    const rem = n.nilai_remedial !== null && n.nilai_remedial !== undefined;
    return `${badge('Di Bawah KKM', 'b-danger')}<button type="button" class="link-danger" data-rem>${rem ? 'Remedial: ' + n.nilai_remedial + ' → ' + ef : 'Remedial'}</button>`;
  },
  ikatRemedial(row) { const b = $('[data-rem]', row); if (b) b.onclick = () => this.remedial(row.dataset.s); },
  tandai(sid, patch, delay) {
    const st = this.st;
    st.dirty[sid] = Object.assign(st.dirty[sid] || {}, patch);
    this.setState(sid, 'busy');
    clearTimeout(st.timer); st.timer = setTimeout(() => this.flush(), delay || 900);
    this.ringkas();
  },
  setState(sid, s) {
    this.st.state[sid] = s;
    const cell = $(`.g-row[data-s="${sid}"] .g-state`);
    if (!cell) return;
    cell.innerHTML = s === 'busy' ? `<span class="busy">menyimpan…</span>` : s === 'ok' ? `<span class="ok">${ic('circle-check', 'ic-sm')}</span>` : s === 'fail' ? `<button class="fail" title="Gagal menyimpan. Klik untuk ulangi.">${ic('triangle-alert', 'ic-xs')} Ulangi</button>` : '';
    const f = $('.fail', cell); if (f) f.onclick = () => this.flush(true);
    this.syncPill();
  },
  syncPill() {
    const st = this.st, pill = $('#sync'); if (!pill) return;
    const fail = Object.values(st.state).includes('fail');
    pill.className = 'sync-pill' + (st.busy || Object.keys(st.dirty).length ? ' busy' : '') + (fail ? ' err' : '');
    $('span:last-child', pill).textContent = fail ? 'Ada nilai gagal tersimpan' : (st.busy || Object.keys(st.dirty).length) ? 'Menyimpan perubahan…' : 'Sinkronisasi Otomatis Aktif';
  },
  async flush(segera) {
    const st = this.st; if (!st || !st.data) return;
    clearTimeout(st.timer);
    if (st.busy) { st.antre = true; if (segera) await new Promise(r => { const t = setInterval(() => { if (!st.busy) { clearInterval(t); r(); } }, 120); }); if (!segera) return; }
    const ids = Object.keys(st.dirty); if (!ids.length) return;
    const kirim = st.dirty; st.dirty = {}; st.busy = true; this.syncPill();
    const rows = ids.map(sid => Object.assign({ siswa_id: sid }, kirim[sid]));
    rows.forEach(r => { if (r.nilai_awal === undefined) { const n = st.data.nilai[r.siswa_id]; r.nilai_awal = n && n.nilai_awal !== null && n.nilai_awal !== undefined ? n.nilai_awal : ''; } });
    const r = await api('nilai.simpan', { penilaian: { penilaian_id: st.penilaian_id, kelas_id: st.kelas_id, mapel_id: st.mapel_id, jenis: st.jenis, materi_id: st.materi_id, tanggal: st.tanggal, pertemuan_ke: st.pertemuan_ke }, rows });
    st.busy = false;
    if (r.success) {
      const baru = !st.penilaian_id;
      st.penilaian_id = r.data.penilaian_id;
      rows.forEach(x => { const n = st.data.nilai[x.siswa_id] = st.data.nilai[x.siswa_id] || {}; if (x.nilai_awal !== undefined) n.nilai_awal = x.nilai_awal === '' ? null : x.nilai_awal; if (x.catatan !== undefined) n.catatan = x.catatan; n.nilai_id = r.data.nilai[x.siswa_id] || n.nilai_id; if (!st.dirty[x.siswa_id]) this.setState(x.siswa_id, n.nilai_awal === null ? '' : 'ok'); });
      if (baru) { $('#n-hapus').hidden = false; const rw = $('#n-riwayat'); if (rw) { const o = document.createElement('option'); o.value = st.penilaian_id; o.textContent = `${tglPendek(st.tanggal)} · P${st.pertemuan_ke} · ${JENIS[st.jenis]}${st.materi_id ? ' · ' + ((S.boot.materi.find(m => m.materi_id === st.materi_id) || {}).nama_materi || '') : ''} (baru)`; o.selected = true; rw.insertBefore(o, rw.options[1] || null); st.data.riwayat.unshift({ penilaian_id: st.penilaian_id, jenis: st.jenis, materi_id: st.materi_id, tanggal: st.tanggal, pertemuan_ke: st.pertemuan_ke, label: o.textContent, terisi: rows.length }); } }
    } else {
      ids.forEach(sid => { st.dirty[sid] = Object.assign({}, kirim[sid], st.dirty[sid] || {}); this.setState(sid, 'fail'); });
      toast(r.message, 'error');
      if (r.code === 'LOCKED') { st.dirty = {}; this.muat({ alive: () => true }, false, st.penilaian_id); }
    }
    this.ringkas(); this.syncPill();
    if (st.antre) { st.antre = false; if (Object.keys(st.dirty).length) this.flush(); }
  },
  ringkas() {
    const st = this.st, d = st.data; if (!d) return;
    const vals = d.siswa.map(s => { const dr = st.dirty[s.siswa_id]; if (dr && dr.nilai_awal !== undefined) return dr.nilai_awal === '' ? null : dr.nilai_awal; const n = d.nilai[s.siswa_id]; return n ? n.nilai_awal : null; });
    const terisi = vals.filter(v => v !== null && v !== undefined), bawah = terisi.filter(v => v < d.kkm).length;
    $('#n-sum').innerHTML = `KKM: <b>${d.kkm}</b><span class="hide-m"> · ${d.siswa.length} siswa · ${terisi.length} terisi</span> · <b class="danger-text">${bawah}</b> di bawah KKM<span class="hide-m">${terisi.length ? ' · rata-rata ' + r1(avg(terisi)) : ''}</span>`;
  },
  remedial(sid) {
    const st = this.st, d = st.data, n = d.nilai[sid] || {}, s = d.siswa.find(x => x.siswa_id === sid), kkm = d.kkm;
    if (!st.penilaian_id || n.nilai_awal === null || n.nilai_awal === undefined || st.dirty[sid]) { toast('Tunggu nilai awal tersimpan terlebih dahulu.', 'warning'); this.flush(true); return; }
    const hitung = rem => rem === '' || rem === null || rem === undefined || Number.isNaN(+rem) ? n.nilai_awal : (d.aturan_remedial === 'PENUH' ? Math.max(n.nilai_awal, rem) : Math.max(n.nilai_awal, Math.min(rem, kkm)));
    const dr = drawer({
      eyebrow: 'Remedial', title: s.nama, sub: `${JENIS[st.jenis]} · ${esc(namaMapel(st.mapel_id))} · Kelas ${esc(namaKelas(st.kelas_id))}`,
      body: `<div class="grid g-2" style="gap:14px">
          <div class="kpi" style="min-height:auto;box-shadow:none;border:1px solid var(--border)"><span class="kpi-label">Nilai Awal</span><div class="kpi-value danger-text" style="padding-top:8px">${n.nilai_awal}</div></div>
          <div class="kpi" style="min-height:auto;box-shadow:none;border:1px solid var(--border)"><span class="kpi-label">KKM</span><div class="kpi-value" style="padding-top:8px">${kkm}</div></div></div>
        <div class="form-grid mt"><div class="field"><label>Nilai Remedial</label><input class="input" id="rm-v" inputmode="numeric" value="${n.nilai_remedial === null || n.nilai_remedial === undefined ? '' : n.nilai_remedial}" placeholder="0–100"></div>
        <div class="field"><label>Tanggal Remedial</label><input class="input" type="date" id="rm-t" max="${S.today}" value="${n.tgl_remedial || S.today}"></div></div>
        <div class="note info mt">${ic('info', 'ic-sm')} ${d.aturan_remedial === 'PENUH' ? 'Aturan sekolah: nilai efektif mengikuti nilai remedial penuh.' : `Aturan sekolah: nilai efektif setelah remedial maksimal sama dengan KKM (${kkm}).`} Nilai awal tetap tersimpan sebagai bukti.</div>
        <div class="flex between mt" style="background:var(--surface-2);border-radius:12px;padding:14px 16px"><span class="b">Nilai Efektif</span><span class="badge b-success" style="font-size:16px;padding:5px 16px" id="rm-ef">${hitung(n.nilai_remedial)}</span></div>`,
      foot: `${n.nilai_remedial !== null && n.nilai_remedial !== undefined ? '<button class="btn btn-danger-outline" id="rm-del">Hapus Remedial</button>' : ''}<button class="btn btn-outline" data-close>Batal</button><button class="btn btn-primary" id="rm-ok">${ic('save', 'ic-sm')} Simpan</button>`,
      onOpen: (el, close) => {
        const inp = $('#rm-v', el); setTimeout(() => inp.focus(), 60);
        inp.oninput = () => { const v = inp.value === '' ? '' : Number(inp.value); $('#rm-ef', el).textContent = v === '' || Number.isNaN(v) ? n.nilai_awal : hitung(v); };
        $('[data-close]', el).onclick = close;
        const simpan = async (nilai, btn) => {
          setBusy(btn, true);
          const r = await api('nilai.remedial', { penilaian_id: st.penilaian_id, siswa_id: sid, nilai_remedial: nilai, tgl_remedial: $('#rm-t', el).value });
          setBusy(btn, false);
          if (!r.success) { toast(r.message, 'error'); return; }
          n.nilai_remedial = nilai === '' ? null : Number(nilai); n.tgl_remedial = $('#rm-t', el).value;
          const row = $(`.g-row[data-s="${sid}"]`); if (row) { $('.g-st', row).innerHTML = this.stHtml(n.nilai_awal, n, kkm, r.data.nilai_efektif); this.ikatRemedial(row); }
          toast(r.message); close();
        };
        $('#rm-ok', el).onclick = e => { const v = inp.value.trim(); if (v !== '' && (Number.isNaN(+v) || +v < 0 || +v > 100)) { inp.classList.add('invalid'); return; } simpan(v === '' ? '' : +v, e.currentTarget); };
        const del = $('#rm-del', el); if (del) del.onclick = e => simpan('', e.currentTarget);
      }
    });
    return dr;
  },
  async hapus(ctx) {
    const st = this.st;
    if (!(await confirmDialog({ title: 'Hapus penilaian ini?', icon: 'trash-2', chip: 'chip-rose', text: `Semua nilai ${JENIS[st.jenis]} tanggal ${tglIndo(st.tanggal)} untuk kelas ${esc(namaKelas(st.kelas_id))} akan dihapus permanen. Tindakan ini tercatat di jejak audit.`, ok: 'Hapus', okCls: 'btn-danger' }))) return;
    const r = await api('nilai.hapus', { penilaian_id: st.penilaian_id });
    toast(r.message, r.success ? 'success' : 'error');
    if (r.success) this.muat(ctx, true);
  }
};

// ---------------------------------------------------------------- KEHADIRAN
PAGES.kehadiran = {
  title: 'Kehadiran',
  async render(v, p, ctx) {
    const pairs = pairsLihat();
    if (!pairs.length) { v.innerHTML = `<div class="page-head"><h1 class="page-title">Kehadiran Siswa</h1></div>` + tanpaPenugasan(); return; }
    const sel = pilihPasangan(pairs, { kelas_id: p.get('kelas'), mapel_id: p.get('mapel') });
    const st = { kelas_id: sel.kelas_id, mapel_id: sel.mapel_id, tanggal: p.get('tanggal') || S.today, pertemuan_ke: 0, data: null, rows: {}, ubah: false };
    v.innerHTML = `
      <div class="page-head"><div><h1 class="page-title">Kehadiran Siswa</h1><p class="page-sub">Catat dan kelola presensi harian siswa per pertemuan mata pelajaran.</p></div></div>
      <div class="card mb"><div class="form-grid fg-4">
        <div class="field"><label>Kelas</label><select class="select" data-pick="kelas"></select></div>
        <div class="field"><label>Mata Pelajaran</label><select class="select" data-pick="mapel"></select></div>
        <div class="field"><label>Tanggal</label><input class="input" type="date" id="h-tgl" max="${S.today}" value="${st.tanggal}"></div>
        <div class="field"><label>Pertemuan</label><select class="select" id="h-pert"></select></div>
      </div></div>
      <div class="flex between flex-wrap mb" style="gap:10px"><div class="flex flex-wrap" id="h-count"></div><button class="btn btn-outline btn-sm" id="h-all">${ic('check-check', 'ic-sm')} Tandai Semua Hadir</button></div>
      <div class="card" id="h-card">${skelBlock(400)}</div>`;
    App.guard = () => st.ubah ? 'Perubahan kehadiran belum disimpan.' : null;
    const muat = async (pert) => {
      $('#h-card').style.opacity = '.55';
      const r = await api('hadir.lembar', { kelas_id: st.kelas_id, mapel_id: st.mapel_id, tanggal: st.tanggal, pertemuan_ke: pert || 0 });
      if (!ctx.alive()) return;
      $('#h-card').style.opacity = '';
      if (!r.success) { $('#h-card').innerHTML = errorBox(r.message, () => muat(pert)); return; }
      if (!pert) {
        const hariIni = r.data.sesi.find(s => s.tanggal === st.tanggal);
        if (hariIni) return muat(hariIni.pertemuan_ke);
        st.pertemuan_ke = r.data.pertemuan_berikut;
      } else st.pertemuan_ke = pert;
      st.data = r.data; st.ubah = false;
      st.rows = {}; r.data.siswa.forEach(s => { const x = r.data.data[s.siswa_id]; st.rows[s.siswa_id] = { status: x ? x.status : 'H', keterangan: x ? x.keterangan : '' }; });
      const sesi = r.data.sesi;
      const adaSesi = sesi.some(x => x.tanggal === st.tanggal && x.pertemuan_ke === st.pertemuan_ke);
      $('#h-pert').innerHTML = (adaSesi ? '' : `<option value="baru">Pertemuan ke-${st.pertemuan_ke} (baru)</option>`) + sesi.map(x => `<option value="${x.tanggal}|${x.pertemuan_ke}" ${x.tanggal === st.tanggal && x.pertemuan_ke === st.pertemuan_ke ? 'selected' : ''}>Pertemuan ke-${x.pertemuan_ke} · ${tglPendek(x.tanggal)}</option>`).join('');
      gambar();
    };
    const hitung = () => {
      const c = { H: 0, S: 0, I: 0, A: 0 }; Object.values(st.rows).forEach(r => c[r.status]++);
      $('#h-count').innerHTML = `<span class="count-chip b-success"><span class="dot green"></span>Hadir <b>${c.H}</b></span><span class="count-chip b-info"><span class="dot blue"></span>Sakit <b>${c.S}</b></span><span class="count-chip b-warning"><span class="dot amber"></span>Izin <b>${c.I}</b></span><span class="count-chip b-danger"><span class="dot red"></span>Alpa <b>${c.A}</b></span>${st.data && st.data.tersimpan && !st.ubah ? `<span class="muted" style="font-size:13px">${ic('circle-check', 'ic-xs')} Tersimpan</span>` : st.ubah ? '<span class="warning-text" style="font-size:13px;font-weight:600">• Belum disimpan</span>' : ''}`;
    };
    const gambar = () => {
      const d = st.data, bisa = d.bisa_tulis;
      $('#h-card').innerHTML = `${!bisa ? `<div class="note info mb">${ic('eye', 'ic-sm')} Mode lihat saja.</div>` : ''}
        ${d.siswa.length ? `<div class="hadir-head"><div>No</div><div>NIS</div><div>Nama Siswa</div><div>Status Kehadiran</div><div>Keterangan</div></div>
        ${d.siswa.map((s, i) => `<div class="hadir-row" data-s="${s.siswa_id}"><div class="h-no muted">${i + 1}</div><div class="h-nis muted tnum">${esc(s.nis)}</div><div class="h-name">${esc(s.nama)}</div>
          <div class="h-hs"><div class="hs">${['H', 'S', 'I', 'A'].map(k => `<button type="button" class="${k} ${st.rows[s.siswa_id].status === k ? 'on' : ''}" data-k="${k}" ${bisa ? '' : 'disabled'} title="${{ H: 'Hadir', S: 'Sakit', I: 'Izin', A: 'Alpa' }[k]}">${k}</button>`).join('')}</div></div>
          <div class="h-ket"><input class="input" style="height:38px" placeholder="Tambah catatan..." value="${esc(st.rows[s.siswa_id].keterangan)}" ${bisa ? '' : 'disabled'} maxlength="200"></div></div>`).join('')}
        <div class="tbl-foot lekat"><span>Menampilkan <b>${d.siswa.length}</b> siswa kelas ${esc(namaKelas(st.kelas_id))}</span><button class="btn btn-primary" data-save ${bisa ? '' : 'disabled'}>${ic('save', 'ic-sm')} Simpan Kehadiran</button></div>`
          : empty({ icon: 'users', title: 'Belum ada siswa di kelas ini' })}`;
      $$('.hadir-row', v).forEach(row => {
        const sid = row.dataset.s;
        $$('.hs button', row).forEach(b => b.onclick = () => { st.rows[sid].status = b.dataset.k; $$('.hs button', row).forEach(x => x.classList.toggle('on', x === b)); st.ubah = true; hitung(); });
        $('input', row).oninput = e => { st.rows[sid].keterangan = e.target.value; st.ubah = true; hitung(); };
      });
      $$('[data-save]', v).forEach(b => b.onclick = simpan);
      $('#h-all').disabled = !bisa;
      hitung();
    };
    const simpan = async e => {
      const btn = e.currentTarget; setBusy(btn, true, 'Menyimpan…');
      const r = await api('hadir.simpan', { kelas_id: st.kelas_id, mapel_id: st.mapel_id, tanggal: st.tanggal, pertemuan_ke: st.pertemuan_ke, rows: Object.keys(st.rows).map(sid => ({ siswa_id: sid, ...st.rows[sid] })) });
      setBusy(btn, false);
      toast(r.message, r.success ? 'success' : 'error');
      if (r.success) { st.ubah = false; muat(st.pertemuan_ke); }
    };
    pemilihKelasMapel(v, pairs, st, () => muat(0));
    $('#h-tgl').onchange = e => { st.tanggal = e.target.value || S.today; muat(0); };
    $('#h-pert').onchange = e => { if (e.target.value === 'baru') return; const [t, pk] = e.target.value.split('|'); st.tanggal = t; $('#h-tgl').value = t; muat(+pk); };
    $('#h-all').onclick = () => { Object.values(st.rows).forEach(r => r.status = 'H'); st.ubah = true; gambar(); };
    $$('[data-save]', v).forEach(b => b.onclick = simpan);
    await muat(0);
  }
};

// ---------------------------------------------------------------- BOBOT NILAI
const KOMP = [['b_tugas', 'Tugas', '#4F8A31'], ['b_uh', 'Ulangan Harian', '#9BBF5A'], ['b_uts', 'UTS', '#2F6573'], ['b_uas', 'UAS', '#C98A1E'], ['b_hadir', 'Kehadiran', '#2F4A1C']];
PAGES.bobot = {
  title: 'Atur Bobot Nilai',
  async render(v, p, ctx) {
    const ta = S.boot.ta_aktif;
    v.innerHTML = `<section class="banner"><div><span class="banner-chip">${ic('sliders-horizontal', 'ic-sm')} Konfigurasi Penilaian Akademik</span><h1>Atur Bobot Nilai</h1><p>Sesuaikan proporsi komponen penilaian per mata pelajaran agar total bobot mencapai tepat 100%, lalu tekan <b>Finalisasi Bobot</b>.</p></div>
      <div class="banner-box">${ic('calendar', 'ic-sm')}<small>Semester</small><b>${esc(ta ? ta.semester + ' ' + ta.tahun_ajaran : '-')}</b></div></section><div id="b-list">${skelBlock(420)}</div>`;
    const r = await api('bobot.list', {});
    if (!ctx.alive()) return;
    if (!r.success) { $('#b-list').innerHTML = errorBox(r.message); return; }
    if (!r.data.list.length) { $('#b-list').innerHTML = tanpaPenugasan(); return; }
    this.ujiCoba = !!r.data.uji_coba; this.mulai = r.data.aturan_baru_mulai || '';
    if (r.data.bobot_sekolah) $('.banner p', v).innerHTML = `Bobot nilai <b>ditetapkan sekolah</b>, sama untuk semua guru, dan sudah final.`;
    $('#b-list').innerHTML = r.data.list.map((m, i) => `
      <div class="card ${m.terkunci ? 'locked-card' : ''}" data-i="${i}">
        ${m.terkunci ? `<div class="lock-veil"><span class="lock-pill">${ic('lock')} Terkunci — nilai sudah final</span></div>` : ''}
        <div class="card-head sep"><div class="card-titlebox"><span class="chipic chip-lime">${ic('calculator')}</span><div><h3 class="card-title">${esc(m.nama_mapel)} — ${esc(r.data.ta_label.replace('Semester ', 'Semester '))}</h3><p class="card-sub">Kelas ${esc(m.kelas.join(', '))} • KKM: ${m.kkm}</p></div></div>
          <span data-badge>${this.badge(m)}</span></div>
        <div class="grid" style="grid-template-columns:minmax(0,1.6fr) minmax(280px,1fr);gap:28px" data-body></div>
      </div>`).join('');
    r.data.list.forEach((m, i) => this.kartu($(`[data-i="${i}"]`), m));
  },
  // Status bobot: Terkunci (nilai sudah final) · Final (dikunci guru) · Dibuka (izin kurikulum) · belum final
  badge(m) {
    if (m.bobot && m.bobot.sekolah) return `<span class="badge b-success">${ic('lock', 'ic-xs')} Ditetapkan sekolah</span>`;
    if (m.terkunci) return badge('Terkunci', 'b-gray');
    if (m.status_bobot === 'Final') return `<span class="badge b-success">${ic('lock', 'ic-xs')} Final</span>`;
    if (m.status_bobot === 'Dibuka') return `<span class="badge b-warning">${ic('lock-open', 'ic-xs')} Dibuka kurikulum</span>`;
    return `<span class="badge b-success">${ic('pencil', 'ic-xs')} ${m.bobot.tersimpan ? 'Aktif Diedit' : 'Masih Bawaan'}</span>`;
  },
  perbarui(card, m) { $('[data-badge]', card).innerHTML = this.badge(m); this.kartu(card, m); },
  kartu(card, m) {
    const nilai = {}; KOMP.forEach(([k]) => nilai[k] = +m.bobot[k] || 0);
    const body = $('[data-body]', card);
    if (body._chart) { try { body._chart.destroy(); } catch (e) { } }
    const sekolah = !!m.bobot.sekolah, final = sekolah || m.status_bobot === 'Final', bisaUbah = !m.terkunci && !final;
    const pola = b => KOMP.map(([k, l]) => `${l} <b>${b[k]}%</b>`).join(' • ');
    const aju = m.pengajuan, menunggu = !!(aju && aju.status === 'Menunggu');
    const catatanKur = aju && aju.catatan_proses ? ` Catatan kurikulum: <i>${esc(aju.catatan_proses)}</i>.` : '';
    const aksi = sekolah ? '' : m.terkunci ? `<button class="btn btn-outline" disabled>${ic('save', 'ic-sm')} Simpan Bobot</button>`
      : final ? (menunggu ? `<span class="badge b-warning" style="font-size:14px;padding:8px 16px">${ic('hourglass', 'ic-sm')} Menunggu persetujuan kurikulum</span>` : `<button class="btn btn-outline" data-aju>${ic('file-pen-line', 'ic-sm')} Ajukan Perubahan</button>`)
      : `<button class="btn btn-outline" data-save>${ic('save', 'ic-sm')} Simpan Bobot</button><button class="btn btn-dark" data-final>${ic('lock', 'ic-sm')} Finalisasi Bobot</button>`;
    const catatan = sekolah ? `<div class="note ok" style="grid-column:1/-1">${ic('lock', 'ic-sm')}<span>Bobot ${m.bobot.profil === 'praktik' ? '<b>mapel praktik</b>' : '<b>mapel akademik</b>'} ditetapkan sekolah dan berlaku sama untuk semua guru. Nilai akhir langsung dihitung dengan bobot ini, tanpa perlu finalisasi bobot.</span></div>`
      : m.terkunci ? ''
      : final ? (menunggu ? `<div class="note info" style="grid-column:1/-1">${ic('info', 'ic-sm')}<span>Pengajuan perubahan dikirim ${tglPendek(aju.tgl_diajukan)}. Alasan: <i>${esc(aju.alasan)}</i></span></div>`
        : aju && aju.status === 'Ditolak' ? `<div class="note danger" style="grid-column:1/-1">${ic('circle-x', 'ic-sm')}<span>Pengajuan perubahan terakhir ditolak kurikulum.${catatanKur}</span></div>`
        : `<div class="note ok" style="grid-column:1/-1">${ic('lock', 'ic-sm')}<span>Bobot sudah final dan dipakai untuk menghitung nilai akhir. Untuk mengubahnya, tekan <b>Ajukan Perubahan</b> dan tunggu izin bagian kurikulum.</span></div>`)
      : m.status_bobot === 'Dibuka' ? `<div class="note warn" style="grid-column:1/-1">${ic('lock-open', 'ic-sm')}<span>Pengajuan perubahan disetujui kurikulum.${catatanKur} Ubah bobot, lalu tekan <b>Finalisasi Bobot</b> lagi.</span></div>`
      : this.ujiCoba && m.bobot_berikut ? `<div class="note info" style="grid-column:1/-1">${ic('info', 'ic-sm')}<span>Semester ini masa <b>uji coba</b>, bobot Anda tetap dipakai. Mulai <b>${esc(this.mulai)}</b> bobot ditetapkan sekolah untuk ${m.bobot_berikut.profil === 'praktik' ? 'mapel praktik' : 'mapel akademik'}: ${pola(m.bobot_berikut)}. Hasilnya bisa dicoba lewat <b>Pratinjau aturan</b> di Nilai Akhir Rapor.</span></div>`
      : this.ujiCoba ? `<div class="note info" style="grid-column:1/-1">${ic('info', 'ic-sm')}<span>Semester ini masa <b>uji coba</b>: Finalisasi Bobot boleh dicoba dan belum wajib. Mulai semester berikutnya, bobot wajib final sebelum nilai akhir bisa difinalisasi, dan perubahan setelah final harus seizin kurikulum.</span></div>`
      : `<div class="note info" style="grid-column:1/-1">${ic('info', 'ic-sm')}<span>Setelah difinalisasi, bobot terkunci dan perubahan harus seizin kurikulum. Bobot wajib final sebelum nilai akhir bisa difinalisasi.</span></div>`;
    body.style.gridTemplateColumns = window.innerWidth < 900 ? '1fr' : 'minmax(0,1.6fr) minmax(280px,1fr)';
    if (sekolah) {
      // Bobot sekolah: hanya ditampilkan (tanpa penggeser), sama untuk semua guru
      body.innerHTML = `<div><div class="lbl">Bobot ${m.bobot.profil === 'praktik' ? 'mapel praktik' : 'mapel akademik'}</div><div class="bobot-sekolah">${KOMP.map(([k, l, c]) => `<div><span><i class="dot" style="background:${c}"></i>${l}</span><b>${nilai[k]}%</b></div>`).join('')}</div></div>
        <div class="donut-box"><div class="muted">Proporsi Bobot Nilai</div><div class="donut-wrap"><canvas></canvas><div class="donut-center"><div><b>100%</b><small>Total Bobot</small></div></div></div></div>${catatan}`;
      body._chart = donut($('canvas', body), KOMP.map(([k]) => nilai[k]), KOMP.map(x => x[2]), KOMP.map(x => x[1]));
      return;
    }
    body.innerHTML = `<div>${KOMP.map(([k, l, c]) => `<div class="w-row"><div class="w-row-top"><label><span class="dot" style="background:${c};width:10px;height:10px"></span>${l}</label><input class="w-num" data-k="${k}" type="number" min="0" max="100" value="${nilai[k]}" ${bisaUbah ? '' : 'disabled'}> <span class="muted">%</span></div><input type="range" class="range" data-r="${k}" min="0" max="100" step="5" value="${nilai[k]}" ${bisaUbah ? '' : 'disabled'}></div>`).join('')}</div>
      <div class="donut-box"><div class="muted">Proporsi Bobot Nilai</div><div class="donut-wrap"><canvas></canvas><div class="donut-center"><div><b data-total>100%</b><small>Total Bobot</small></div></div></div>
        <div class="legend">${KOMP.map(([k, l, c]) => `<span><i class="dot" style="background:${c}"></i>${l}</span>`).join('')}</div></div>
      <div class="flex between flex-wrap span-all" style="grid-column:1/-1;border-top:1px solid var(--border);padding-top:20px;gap:12px"><span data-status></span><div class="flex flex-wrap" style="gap:10px">${aksi}</div></div>${catatan}`;
    const chart = body._chart = donut($('canvas', body), KOMP.map(([k]) => nilai[k]), KOMP.map(x => x[2]), KOMP.map(x => x[1]));
    const segar = () => {
      const total = KOMP.reduce((s, [k]) => s + (nilai[k] || 0), 0);
      chart.data.datasets[0].data = KOMP.map(([k]) => nilai[k]); chart.update();
      $('[data-total]', body).textContent = total + '%';
      $('[data-total]', body).style.color = total === 100 ? '' : 'var(--danger)';
      $('[data-status]', body).innerHTML = sekolah ? `<span class="badge b-success" style="font-size:14px;padding:8px 16px">${ic('lock', 'ic-sm')} Ditetapkan sekolah • Total 100%</span>` : final ? `<span class="badge b-success" style="font-size:14px;padding:8px 16px">${ic('lock', 'ic-sm')} Final${m.tgl_final_bobot ? ' sejak ' + tglPendek(m.tgl_final_bobot) : ''}</span>`
        : total === 100 ? `<span class="badge b-success" style="font-size:14px;padding:8px 16px">${ic('circle-check', 'ic-sm')} Total 100% ✓</span>` : `<span class="badge b-danger" style="font-size:14px;padding:8px 16px">${ic('circle-alert', 'ic-sm')} Total ${total}% — harus 100%</span>`;
      $$('[data-save],[data-final]', body).forEach(b => { b.disabled = !bisaUbah || total !== 100; });
    };
    $$('[data-k]', body).forEach(inp => inp.oninput = () => { const k = inp.dataset.k; nilai[k] = Math.max(0, Math.min(100, +inp.value || 0)); $(`[data-r="${k}"]`, body).value = nilai[k]; segar(); });
    $$('[data-r]', body).forEach(rg => rg.oninput = () => { const k = rg.dataset.r; nilai[k] = +rg.value; $(`[data-k="${k}"]`, body).value = nilai[k]; segar(); });
    const sv = $('[data-save]', body);
    if (sv) sv.onclick = async e => {
      const btn = e.currentTarget; setBusy(btn, true, 'Menyimpan…');
      const r = await api('bobot.simpan', Object.assign({ mapel_id: m.mapel_id }, nilai));
      setBusy(btn, false); toast(r.message, r.success ? 'success' : 'error');
      if (r.success) { m.bobot = Object.assign({}, m.bobot, nilai, { tersimpan: true }); segar(); }
    };
    const fin = $('[data-final]', body);
    if (fin) fin.onclick = async () => {
      const ringkas = KOMP.map(([k, l]) => `${l} <b>${nilai[k]}%</b>`).join(' • ');
      if (!(await confirmDialog({ title: `Finalisasi bobot ${esc(m.nama_mapel)}?`, icon: 'lock', chip: 'chip-lime', text: `${ringkas}<br><br>Bobot ini dikunci untuk kelas ${esc(m.kelas.join(', '))}. Setelah final, perubahan bobot harus melalui izin bagian kurikulum.`, ok: 'Ya, Finalisasi' }))) return;
      setBusy(fin, true, 'Memfinalisasi…');
      const r = await api('bobot.final', Object.assign({ mapel_id: m.mapel_id }, nilai));
      setBusy(fin, false); toast(r.message, r.success ? 'success' : 'error');
      if (r.success) { Object.assign(m, r.data); this.perbarui(card, m); }
    };
    const aj = $('[data-aju]', body);
    if (aj) aj.onclick = async () => {
      const el = await confirmDialog({ title: 'Ajukan perubahan bobot', icon: 'file-pen-line', chip: 'chip-amber', text: `Jelaskan alasan perubahan bobot ${esc(m.nama_mapel)}. Bagian kurikulum akan meninjau pengajuan Anda; bila disetujui, bobot terbuka untuk diubah lalu difinalisasi lagi.`, extra: `<div class="field" style="margin-top:14px"><label>Alasan pengajuan</label><textarea class="textarea" id="bb-alasan" placeholder="Contoh: Ulangan harian semester ini hanya dua kali, bobot UH perlu dikurangi." maxlength="800"></textarea></div>`, ok: 'Kirim Pengajuan', returnEl: true, validate: e => { const ok = $('#bb-alasan', e).value.trim().length >= 10; if (!ok) $('#bb-alasan', e).classList.add('invalid'); return ok; } });
      if (!el) return;
      setBusy(aj, true, 'Mengirim…');
      const r = await api('bobot.ajukan', { mapel_id: m.mapel_id, alasan: $('#bb-alasan', el).value });
      setBusy(aj, false); toast(r.message, r.success ? 'success' : 'error');
      if (r.success) { Object.assign(m, r.data); this.perbarui(card, m); }
    };
    segar();
  }
};

// ---------------------------------------------------------------- PERKEMBANGAN SISWA
PAGES.perkembangan = {
  title: 'Perkembangan Siswa',
  async render(v, p, ctx) {
    const pairs = pairsLihat();
    if (!pairs.length) { v.innerHTML = `<div class="page-head"><h1 class="page-title">Perkembangan Siswa</h1></div>` + tanpaPenugasan(); return; }
    const sel = pilihPasangan(pairs, { kelas_id: p.get('kelas'), mapel_id: p.get('mapel') });
    const st = this.st = { kelas_id: sel.kelas_id, mapel_id: sel.mapel_id, siswa_id: p.get('siswa') || '', data: null, q: '', fstatus: '' };
    v.innerHTML = `
      <div class="page-head"><div><h1 class="page-title">Perkembangan Siswa</h1><p class="page-sub">Pantau capaian akademik, tren nilai per pertemuan, dan penguasaan materi siswa secara menyeluruh.</p></div>
        <span class="head-info">${ic('calendar', 'ic-sm')}<small>Semester</small><b>${esc(taLabel(S.boot.ta_aktif).replace(/^Semester /, ''))}</b></span></div>
      <div class="grid g-side mb">
        <div class="card"><div class="card-head"><h3 class="card-title">Pemilih Siswa</h3><span class="badge b-lime" id="pk-badge"></span></div>
          <div class="form-grid" style="grid-template-columns:1fr 1fr;gap:12px"><select class="select" data-pick="kelas"></select><select class="select" data-pick="mapel"></select>
          <select class="select span-all" id="pk-siswa"></select></div></div>
        <div id="pk-head">${skelBlock(124)}</div>
      </div>
      <div id="pk-body">${`<div class="grid g-main">${skelBlock(340)}${skelBlock(340)}</div>`}</div>`;
    pemilihKelasMapel(v, pairs, st, () => { st.siswa_id = ''; this.muat(ctx); });
    $('#pk-siswa').onchange = e => { st.siswa_id = e.target.value; this.gambarSiswa(); };
    await this.muat(ctx);
  },
  async muat(ctx) {
    const st = this.st;
    $('#pk-badge').textContent = `${namaMapel(st.mapel_id)} • KKM ${kkmMapel(st.mapel_id, st.kelas_id)}`;
    const r = await api('progress.data', { kelas_id: st.kelas_id, mapel_id: st.mapel_id });
    if (!ctx.alive()) return;
    if (!r.success) { $('#pk-body').innerHTML = errorBox(r.message, () => this.muat(ctx)); return; }
    st.data = r.data;
    const rows = r.data.rows;
    if (!rows.some(x => x.siswa_id === st.siswa_id)) st.siswa_id = rows.length ? rows.slice().sort((a, b) => (a.rata === null ? 999 : a.rata) - (b.rata === null ? 999 : b.rata))[0].siswa_id : '';
    $('#pk-siswa').innerHTML = opts(rows, 'siswa_id', x => `${x.nama} (${x.nis})`, st.siswa_id);
    $('#pk-badge').textContent = `${namaMapel(st.mapel_id)} • KKM ${r.data.kkm}`;
    if (!rows.length) { $('#pk-head').innerHTML = ''; $('#pk-body').innerHTML = `<div class="card">${empty({ icon: 'users', title: 'Belum ada siswa di kelas ini' })}</div>`; return; }
    $('#pk-body').innerHTML = `
      <div class="grid g-main">
        <div class="card"><div class="card-head"><div><h3 class="card-title">Perkembangan Nilai per Pertemuan</h3><p class="card-sub">Tren nilai tugas, ulangan harian, UTS terhadap batas KKM (${r.data.kkm})</p></div><div class="legend-inline"><span><i class="lg-line"></i> Nilai Siswa</span><span><i class="lg-dash"></i> KKM (${r.data.kkm})</span></div></div><div class="chart-box"><canvas id="pk-line"></canvas></div></div>
        <div class="card"><div class="card-head"><div><h3 class="card-title">Nilai per Materi</h3><p class="card-sub">Diurutkan dari nilai terendah ke tertinggi</p></div><span id="pk-rem"></span></div><div class="chart-box" id="pk-hbar-box"><canvas id="pk-hbar"></canvas></div></div>
      </div>
      <div class="grid g-main mt">
        <div class="card"><div class="card-head"><div><h3 class="card-title">Peta Kelas per Materi</h3><p class="card-sub">Distribusi penguasaan materi siswa Kelas ${esc(namaKelas(st.kelas_id))} · klik baris untuk memilih siswa</p></div><div class="legend-inline"><span><i class="lg-box" style="background:#F6E4DC"></i> &lt;${r.data.kkm}</span><span><i class="lg-box" style="background:#F8ECD3"></i> ${r.data.kkm}–84</span><span><i class="lg-box" style="background:#E6EFDB"></i> ≥85</span></div></div>
          <div class="table-wrap" style="max-height:420px;overflow:auto">${this.heatmap()}</div></div>
        <div class="card"><div class="card-head"><div><h3 class="card-title">Perbandingan Kelas</h3><p class="card-sub">Rata-rata nilai ${esc(namaMapel(st.mapel_id))} antar rombongan belajar</p></div></div><div class="chart-box"><canvas id="pk-bar"></canvas></div></div>
      </div>
      <div class="card mt"><div class="card-head"><div><h3 class="card-title">Rincian Penilaian Siswa</h3><p class="card-sub">Daftar lengkap nilai per penilaian yang dapat disaring dan diekspor</p></div>
        <div class="flex flex-wrap"><div class="input-icon" style="width:240px">${ic('search')}<input class="input" style="height:40px" id="pk-q" placeholder="Cari penilaian atau materi..."></div>
        <select class="select" id="pk-fs" style="height:40px;width:170px"><option value="">Semua Status</option><option>Tuntas</option><option>Perlu Perhatian</option><option>Di Bawah KKM</option></select>
        <button class="btn btn-outline btn-sm" id="pk-xl" style="height:40px">${ic('download', 'ic-sm')} Ekspor Excel</button></div></div>
        <div class="table-wrap" id="pk-tbl"></div></div>`;
    const idx = r.data.perbandingan.findIndex(k => k.kelas_id === st.kelas_id);
    barKelas($('#pk-bar'), r.data.perbandingan.map(k => k.nama_kelas), r.data.perbandingan.map(k => k.rata), r.data.kkm, { highlight: idx, min: 50, deep: true });
    $$('#pk-body [data-hs]').forEach(tr => tr.onclick = () => { st.siswa_id = tr.dataset.hs; $('#pk-siswa').value = st.siswa_id; this.gambarSiswa(); });
    $('#pk-q').oninput = debounce(e => { st.q = e.target.value.toLowerCase(); this.tabel(); }, 200);
    $('#pk-fs').onchange = e => { st.fstatus = e.target.value; this.tabel(); };
    $('#pk-xl').onclick = () => this.ekspor();
    this.gambarSiswa();
  },
  heat(v, kkm) { if (v === null || v === undefined) return `<span class="heat na">-</span>`; return `<span class="heat ${v < kkm ? 'lo' : v < 85 ? 'mid' : 'hi'}">${Math.round(v)}</span>`; },
  heatmap() {
    const d = this.st.data;
    if (!d.materi.length) return empty({ icon: 'layers', chip: 'chip-gray', title: 'Belum ada penilaian per materi' });
    return `<table class="tbl compact"><thead><tr><th>Nama Siswa</th>${d.materi.map(m => `<th class="n" title="${esc(m.nama)}">${esc(m.nama.length > 14 ? m.nama.slice(0, 13) + '…' : m.nama)}</th>`).join('')}</tr></thead><tbody>
      ${d.rows.map(r => `<tr data-hs="${r.siswa_id}" style="cursor:pointer"><td class="nowrap">${esc(r.nama)}</td>${d.materi.map(m => `<td class="n">${this.heat(r.per_materi[m.materi_id], d.kkm)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  },
  gambarSiswa() {
    const st = this.st, d = st.data, r = d.rows.find(x => x.siswa_id === st.siswa_id); if (!r) return;
    const tr = r.trend === 'Meningkat' ? '' : r.trend === 'Menurun' ? 'down' : 'flat';
    $('#pk-head').innerHTML = `<div class="stu-card" style="height:100%"><div class="stu-av">${esc(initials(r.nama))}</div>
      <div><h3>${esc(r.nama)}</h3><div class="stu-meta"><span class="trend-pill ${tr}">${ic(r.trend === 'Meningkat' ? 'trending-up' : r.trend === 'Menurun' ? 'trending-down' : 'minus', 'ic-xs')} ${r.trend}</span><span>${ic('id-card', 'ic-xs')} NIS: <b>${esc(r.nis)}</b></span><span>${ic('school', 'ic-xs')} Kelas: <b>${esc(namaKelas(st.kelas_id))}</b></span></div></div>
      <div class="stu-stats"><div><small>Rata-rata Nilai</small><b style="color:${r.rata !== null && r.rata < d.kkm ? '#E5B6A4' : 'var(--lime-bright)'}">${fmt(r.rata)}</b></div><span class="sep"></span><div><small>Kehadiran</small><b>${r.persen_hadir === null ? '—' : r.persen_hadir + '%'}</b></div></div></div>`;
    const ps = d.penilaian;
    lineTren($('#pk-line'), ps.map(p => 'P' + p.pertemuan_ke), ps.map(p => r.series[p.penilaian_id] === undefined ? null : r.series[p.penilaian_id]), d.kkm, { titles: ps.map(p => `${p.judul} · ${tglPendek(p.tanggal)}`) });
    const mat = d.materi.map(m => ({ n: m.nama, v: r.per_materi[m.materi_id] })).filter(x => x.v !== undefined && x.v !== null).sort((a, b) => a.v - b.v);
    $('#pk-hbar-box').style.height = Math.max(230, mat.length * 46 + 60) + 'px';
    hbarMateri($('#pk-hbar'), mat.map(x => x.n), mat.map(x => x.v), d.kkm);
    const rem = mat.filter(x => x.v < d.kkm).length;
    $('#pk-rem').innerHTML = rem ? badge(rem + ' Perlu Remedial', 'b-danger') : badge('Semua tuntas', 'b-success');
    $$('#pk-body [data-hs]').forEach(tr => tr.style.background = tr.dataset.hs === st.siswa_id ? '#FEF8EC' : '');
    this.tabel();
  },
  statusNilai(v, kkm) { return v === null || v === undefined ? '-' : v < kkm ? 'Di Bawah KKM' : v < kkm + 3 ? 'Perlu Perhatian' : 'Tuntas'; },
  baris() {
    const st = this.st, d = st.data, r = d.rows.find(x => x.siswa_id === st.siswa_id); if (!r) return [];
    return d.penilaian.slice().reverse().filter(p => r.series[p.penilaian_id] !== undefined).map(p => ({ p, ef: r.series[p.penilaian_id], awal: r.awal[p.penilaian_id], status: this.statusNilai(r.series[p.penilaian_id], d.kkm) }))
      .filter(x => (!st.q || (x.p.judul + ' ' + x.p.materi).toLowerCase().includes(st.q)) && (!st.fstatus || x.status === st.fstatus));
  },
  tabel() {
    const d = this.st.data, list = this.baris();
    $('#pk-tbl').innerHTML = list.length ? `<table class="tbl"><thead><tr><th>Tanggal</th><th>Nama Penilaian</th><th>Materi</th><th>Jenis</th><th class="n">Nilai</th><th>Status</th></tr></thead><tbody>
      ${list.map(x => `<tr><td class="muted nowrap">${tglPendek(x.p.tanggal)}</td><td class="b">${esc(x.p.judul)}</td><td class="muted">${esc(x.p.materi)}</td><td class="muted">${JENIS[x.p.jenis]}</td><td class="n b ${x.ef < d.kkm ? 'danger-text' : ''}">${x.awal !== x.ef ? `<span class="strike" style="font-weight:500">${x.awal}</span> → ` : ''}${x.ef}</td><td>${badge(x.status)}</td></tr>`).join('')}</tbody></table>`
      : empty({ icon: 'search', chip: 'chip-gray', title: 'Tidak ada penilaian', text: 'Belum ada nilai atau tidak cocok dengan filter.' });
  },
  ekspor() {
    const st = this.st, d = st.data, r = d.rows.find(x => x.siswa_id === st.siswa_id);
    const rinci = [['Tanggal', 'Penilaian', 'Materi', 'Jenis', 'Nilai Awal', 'Nilai Efektif', 'Status']].concat(this.baris().map(x => [x.p.tanggal, x.p.judul, x.p.materi, JENIS[x.p.jenis], x.awal, x.ef, x.status]));
    const peta = [['NIS', 'Nama', ...d.materi.map(m => m.nama), 'Rata-rata', 'Tren', '% Hadir']].concat(d.rows.map(x => [x.nis, x.nama, ...d.materi.map(m => x.per_materi[m.materi_id] === undefined ? '' : x.per_materi[m.materi_id]), x.rata, x.trend, x.persen_hadir]));
    unduhExcel(`Perkembangan ${namaMapel(st.mapel_id)} ${namaKelas(st.kelas_id)} - ${r ? r.nama : ''}`, { ['Rincian ' + (r ? r.nama : '')]: rinci, 'Peta Kelas': peta });
  }
};
