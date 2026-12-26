// =====================================================================
//  HALAMAN KURIKULUM: Dashboard, Guru, Siswa, Data Master, Pengajuan,
//  Jejak Audit, Pengaturan Sekolah
// =====================================================================
var PAGES = window.PAGES || (window.PAGES = {});

// ---------------------------------------------------------------- DASHBOARD KURIKULUM
// Ringkasan hari ini untuk kurikulum: jurnal seluruh guru, pengajuan, akun yang perlu ditindaklanjuti
function isiRingkasanKurikulum(d) {
  const k = d.kpi, sg = d.status_guru || [], terjadwal = sg.filter(g => g.jurnal !== '-'), sudah = terjadwal.filter(g => g.jurnal === 'Sudah').length;
  const libur = !d.hari_sekolah, belumGuru = terjadwal.find(g => g.jurnal === 'Belum');
  const jurnal = libur ? { ikon: 'calendar', teks: 'Bukan hari sekolah' }
    : !terjadwal.length ? { ikon: 'calendar', teks: 'Tidak ada jadwal mengajar' }
    : { ikon: sudah < terjadwal.length ? 'book-open' : 'circle-check', warna: sudah < terjadwal.length ? 'amber' : 'hijau', teks: `Jurnal guru hari ini ${sudah}/${terjadwal.length}`, aksi: 'jurnal' };
  const pengajuan = k.pengajuan ? { ikon: 'file-clock', warna: 'amber', teks: `${k.pengajuan} pengajuan menunggu`, href: '#/pengajuan' } : { ikon: 'circle-check', warna: 'hijau', teks: 'Tidak ada pengajuan', href: '#/pengajuan' };
  const akun = (d.reset || []).length + (d.baru || []).length;
  const ketiga = akun ? { ikon: 'user-plus', warna: 'merah', teks: `${akun} akun guru perlu ditinjau`, href: '#/guru' }
    : k.perhatian ? { ikon: 'triangle-alert', warna: 'merah', teks: `${k.perhatian} siswa di bawah KKM` } : { ikon: 'smile', warna: 'hijau', teks: 'Semua siswa di atas KKM' };
  const el = $('#b-ringkas');
  gambarRingkasan(el, {
    persen: k.final_total ? k.final / k.final_total * 100 : 0, labelCincin: 'nilai final', judulCincin: `Nilai akhir yang sudah difinalisasi: ${k.final} dari ${k.final_total} kelas-mapel`,
    baris: [jurnal, pengajuan, ketiga],
    pil: [terjadwal.length && !libur ? Object.assign({}, jurnal, { teks: sudah < terjadwal.length ? `Jurnal guru ${sudah}/${terjadwal.length}` : 'Jurnal guru lengkap' }) : jurnal,
      Object.assign({}, pengajuan, { teks: k.pengajuan ? `${k.pengajuan} pengajuan` : 'Pengajuan nihil' })]
  });
  // langsung tampilkan guru pertama yang jurnal hari ini belum lengkap
  if (el) $$('[data-rk="jurnal"]', el).forEach(b => b.onclick = () => pantauJurnal(belumGuru ? belumGuru.user_id : undefined));
}
PAGES.dashboard = {
  title: 'Dashboard Kurikulum',
  async render(v, p, ctx) {
    const ta = S.boot.ta_aktif, st = { ta_id: ta ? ta.ta_id : '', tingkat: '', mapel_id: '' };
    v.innerHTML = `
      <section class="banner banner-ringkas">
        <div class="banner-kiri"><h1>${sapaanHtml(true).judul}</h1><p>${hariTanggal(S.today)}${tglHijriah(S.today)} · ${esc(taLabel(ta))}</p>${sapaanHtml(true).semangat}
          <div class="banner-actions"><a class="btn btn-primary" href="#/siswa?impor=1">${ic('file-up', 'ic-sm')} Impor Siswa</a><button class="btn btn-outline-light" id="d-jurnal">${ic('book-open', 'ic-sm')} Pantau Jurnal</button></div></div>
        <aside class="ringkas" id="b-ringkas" aria-label="Ringkasan hari ini"><div class="rk-skel"></div><div class="rk-skel"></div><div class="rk-skel"></div></aside>
      </section>
      <div class="card mb saring" style="padding:16px 20px"><button class="btn btn-outline saring-tog" type="button" aria-expanded="false"><span class="flex">${ic('filter', 'ic-sm')} Saring data</span>${ic('chevron-down', 'ic-sm')}</button><div class="flex flex-wrap saring-isi" style="gap:12px"><span class="muted flex hide-m">${ic('filter', 'ic-sm')} Filter:</span>
        <select class="select" id="d-ta" style="width:auto;min-width:200px">${opts(S.boot.ta_list, 'ta_id', t => `Tahun Ajaran ${t.tahun_ajaran} (${t.semester})`, st.ta_id)}</select>
        <select class="select" id="d-tk" style="width:auto;min-width:170px"><option value="">Semua Tingkat Kelas</option><option value="7">Kelas 7</option><option value="8">Kelas 8</option><option value="9">Kelas 9</option></select>
        <select class="select" id="d-mp" style="width:auto;min-width:190px">${opts(S.boot.mapel, 'mapel_id', 'nama_mapel', '', 'Semua Mata Pelajaran')}</select>
        <span class="muted" style="margin-left:auto;font-size:13px" id="d-upd"></span></div></div>
      <div id="d-body">${skelKpis(8)}</div>`;
    const muat = async () => {
      $('#d-body').style.opacity = '.6';
      const r = await api('dash.kurikulum', st);
      if (!ctx.alive()) return;
      $('#d-body').style.opacity = '';
      if (!r.success) { $('#d-body').innerHTML = errorBox(r.message, muat); const rk = $('#b-ringkas'); if (rk && !rk.querySelector('.rk-panel')) rk.remove(); return; }
      // ringkasan banner = keadaan hari ini di seluruh sekolah, jadi hanya diisi dari data tanpa filter
      if (!st.tingkat && !st.mapel_id && st.ta_id === (ta ? ta.ta_id : '')) isiRingkasanKurikulum(r.data);
      this.gambar(r.data, st);
    };
    pasangSaring(v);
    ['d-ta', 'd-tk', 'd-mp'].forEach(id => $('#' + id).onchange = () => { st.ta_id = $('#d-ta').value; st.tingkat = $('#d-tk').value; st.mapel_id = $('#d-mp').value; muat(); });
    $('#d-jurnal').onclick = () => pantauJurnal();
    await muat();
  },
  gambar(d, st) {
    const k = d.kpi, pctFinal = k.final_total ? Math.round(k.final / k.final_total * 100) : 0;
    $('#d-upd').textContent = 'Diperbarui: ' + waktuPendek(d.diperbarui) + ' WIB';
    const hadirTag = k.kehadiran === null ? '' : k.kehadiran >= 95 ? 'Sangat Baik' : k.kehadiran >= 90 ? 'Baik' : 'Perlu Perhatian';
    $('#d-body').innerHTML = `
      ${peringatanSistemHtml(d)}
      ${d.reset.length || d.baru.length ? `<div class="catatan-tumpuk mb">${d.reset.length ? catatanAkun('warn', 'key-round', d.reset.length + ' guru meminta reset kata sandi', 'Buka Kelola Guru untuk membuat kata sandi sementara.', d.reset) : ''}${d.baru.length ? catatanAkun('ok', 'user-plus', d.baru.length + ' pendaftar baru menunggu ditinjau', 'Pastikan semuanya guru sekolah ini. Nonaktifkan akun yang tidak dikenal.', d.baru) : ''}</div>` : ''}
      <div class="grid g-4">
        ${kpi({ alt: 1, label: 'Guru Aktif', value: k.guru_aktif, icon: 'users', chip: 'chip-lime', tag: 'Aktif', tagClass: 'b-success', href: '#/guru' })}
        ${kpi({ alt: 1, label: 'Belum Isi Jurnal Hari Ini', value: d.hari_sekolah ? k.belum_jurnal : '—', icon: 'calendar-x', chip: 'chip-amber', tag: d.hari_sekolah ? (k.belum_jurnal ? 'Perlu Diingatkan' : 'Lengkap') : 'Libur', tagClass: k.belum_jurnal ? 'b-warning' : 'b-success' })}
        ${kpi({ alt: 1, label: 'Nilai Final', value: `${k.final}/${k.final_total}`, icon: 'circle-check', chip: 'chip-mint', tag: pctFinal + '%', tagClass: 'b-gray', bar: pctFinal, barClass: 'green' })}
        ${kpi({ alt: 1, label: 'Siswa Perlu Perhatian', value: k.perhatian, icon: 'triangle-alert', chip: 'chip-rose', tag: 'Di Bawah KKM', tagClass: 'b-danger', valueClass: k.perhatian ? 'danger-text' : '' })}
        ${kpi({ alt: 1, label: 'Pengajuan Perubahan Menunggu', value: k.pengajuan, icon: 'file-clock', chip: 'chip-blue', tag: 'Tinjau →', tagClass: 'b-info', href: '#/pengajuan' })}
        ${kpi({ alt: 1, label: 'Pendaftar Baru', value: k.pendaftar_baru, icon: 'user-plus', chip: 'chip-lime', tag: k.pendaftar_baru ? '● Baru' : '', tagClass: 'b-lime', href: '#/guru' })}
        ${kpi({ alt: 1, label: 'Laporan Terkirim Bulan Ini', value: k.laporan, icon: 'send', chip: 'chip-blue' })}
        ${kpi({ alt: 1, label: 'Rata-rata Kehadiran Sekolah', value: k.kehadiran === null ? '—' : k.kehadiran + '%', icon: 'user-round-check', chip: 'chip-mint', tag: hadirTag, tagClass: hadirTag === 'Perlu Perhatian' ? 'b-warning' : 'b-success' })}
      </div>
      <div class="card mt" id="d-lengkap"><div class="card-head"><div class="card-titlebox"><span class="chipic chip-lime">${ic('list-checks')}</span><div><h3 class="card-title">Kelengkapan Data</h3><p class="card-sub">Memeriksa data guru, kelas, dan pengaturan…</p></div></div></div>${skelBlock(90)}</div>
      <div class="card mt" id="d-ingat"><div class="card-head"><div class="card-titlebox"><span class="chipic chip-amber">${ic('message-circle')}</span><div><h3 class="card-title">Guru Belum Mengisi Jurnal</h3><p class="card-sub">Memuat jadwal yang belum diisi…</p></div></div></div>${skelBlock(120)}</div>
      <div class="card mt"><div class="card-head"><div><h3 class="card-title">Status Guru</h3><p class="card-sub">Pemantauan jurnal harian, kelengkapan nilai rapor, dan laporan orang tua bulan ini</p></div><button class="btn btn-outline btn-sm" id="d-xl">${ic('download', 'ic-sm')} Unduh Rekap</button></div>
        ${d.status_guru.length ? `<div class="table-wrap"><table class="tbl"><thead><tr><th>Nama Guru</th><th>Mata Pelajaran</th><th>Jurnal Hari Ini</th><th style="min-width:200px">Kelengkapan Nilai</th><th title="Mapel yang bobot nilainya sudah difinalisasi guru">Bobot Nilai</th><th>Status Final</th><th style="min-width:170px" title="Siswa yang sudah menerima laporan perkembangan lewat WhatsApp bulan ini, dari seluruh siswa yang diajar">Laporan Ortu ${esc(d.bulan_label || '')}</th><th class="n">Aksi</th></tr></thead><tbody>
        ${d.status_guru.map(g => `<tr><td class="sg-nama"><div class="person">${avatar(g.nama, 'sm', g.user_id)}<b>${esc(g.nama)}</b></div></td><td class="sg-mapel">${mapelKelasHtml(g)}</td><td class="nowrap">${g.jurnal === '-' ? '<span class="muted sg-kecil">Tidak ada jadwal</span>' : badge(g.jurnal)}</td>
          <td><div class="bar-row"><div class="bar ${g.kelengkapan >= 90 ? 'green' : g.kelengkapan >= 60 ? 'amber' : 'red'}"><i style="width:${g.kelengkapan}%"></i></div><b class="sg-angka">${g.kelengkapan}%</b></div></td>
          <td>${g.bobot_total ? statSel(g.bobot_n >= g.bobot_total ? 'Final' : g.bobot_n ? 'Sebagian' : 'Belum', g.bobot_n >= g.bobot_total ? 'b-success' : g.bobot_n ? 'b-warning' : 'b-gray', g.bobot_n, g.bobot_total) : '<span class="muted">—</span>'}</td>
          <td>${statSel(g.final === 'Tuntas' ? 'Tuntas' : g.final === 'Proses' ? 'Proses' : 'Belum', g.final === 'Tuntas' ? 'b-success' : g.final === 'Proses' ? 'b-warning' : 'b-gray', g.final_n, g.final_total)}</td>
          <td>${g.laporan_total ? (() => { const pl = Math.round(g.laporan_n / g.laporan_total * 100); return `<div class="bar-row"><div class="bar ${pl >= 100 ? 'green' : pl >= 50 ? 'amber' : 'red'}"><i style="width:${pl}%"></i></div><b class="sg-angka">${g.laporan_n}/${g.laporan_total}</b></div>`; })() : '<span class="muted">—</span>'}</td>
          <td class="n"><button class="btn btn-ghost btn-icon sm" data-g="${g.user_id}" aria-label="Aksi">${ic('ellipsis-vertical', 'ic-sm')}</button></td></tr>`).join('')}</tbody></table></div>`
        : empty({ icon: 'users', title: 'Belum ada guru dengan penugasan', text: 'Guru mengisi mapel & kelas saat mendaftar.' })}</div>
      <div class="card mt"><div class="card-head"><div class="card-titlebox"><span class="chipic chip-rose">${ic('clipboard-x')}</span><div><h3 class="card-title">Tindak Lanjut Tugas Perbaikan</h3><p class="card-sub">Siswa yang ditandai tidak mengumpulkan tugas perbaikan; nilai rapornya tetap nilai asli sampai tugas dikumpulkan</p></div></div></div>
        ${(d.tindak_lanjut || []).length ? `<div class="table-wrap"><table class="tbl"><thead><tr><th>Siswa</th><th>Kelas</th><th>Mata Pelajaran</th><th>Guru</th><th class="n">Nilai Akhir</th><th class="n">Batas</th><th>Kesempatan Terakhir</th></tr></thead><tbody>
          ${d.tindak_lanjut.map(x => { const lewat = x.tenggat && x.tenggat < S.today; return `<tr><td class="b nowrap">${esc(x.nama)}</td><td>${esc(x.kelas)}</td><td>${esc(x.mapel)}</td><td class="muted">${esc(x.guru)}</td><td class="n danger-text b">${fmt(x.nilai_akhir)}</td><td class="n">${x.batas}</td><td>${x.tenggat ? `<span class="${lewat ? 'danger-text b' : ''}">${lewat ? 'Lewat · ' : ''}${tglPendek(x.tenggat)}</span>` : '-'}</td></tr>`; }).join('')}</tbody></table></div>`
          : empty({ icon: 'circle-check', chip: 'chip-mint', title: 'Tidak ada siswa yang belum mengumpulkan tugas perbaikan' })}</div>
      <div class="card mt" id="d-dini"></div>
      <div class="grid g-2 mt">
        <div class="card"><div class="card-head"><div><h3 class="card-title">Perbandingan Rata-rata Kelas${st.mapel_id ? ' — ' + esc(namaMapel(st.mapel_id)) : ''}</h3><p class="card-sub">Garis putus-putus menandakan batas KKM (${teksKkm(d.kkm, d.kkm_kelas)})</p></div></div><div class="chart-box">${d.chart_kelas.length ? '<canvas id="d-ch1"></canvas>' : empty({ icon: 'chart-column', chip: 'chip-gray', title: 'Belum ada data nilai' })}</div></div>
        <div class="card"><div class="card-head"><div><h3 class="card-title">Tren Siswa di Bawah KKM per Bulan</h3><p class="card-sub">${esc(d.ta_label)}</p></div></div><div class="chart-box">${d.tren.length ? '<canvas id="d-ch2"></canvas>' : empty({ icon: 'chart-line', chip: 'chip-gray', title: 'Belum ada data' })}</div></div>
      </div>
      <div class="card mt" id="d-kkm"></div>`;
    if (d.chart_kelas.length) barKelas($('#d-ch1'), d.chart_kelas.map(c => c.label), d.chart_kelas.map(c => c.rata), d.kkm_kelas && d.kkm_kelas.length === d.chart_kelas.length ? d.kkm_kelas : d.kkm, { min: 50 });
    if (d.tren.length) lineJumlah($('#d-ch2'), d.tren.map(t => t.label), d.tren.map(t => t.jumlah));
    $$('[data-g]').forEach(b => b.onclick = () => popMenu(b, [{ label: 'Lihat Jurnal Bulan Ini', icon: 'book-open', onClick: () => pantauJurnal(b.dataset.g) }, { label: 'Kelola Akun Guru', icon: 'user-cog', onClick: () => location.hash = '#/guru' }]));
    kelengkapanData($('#d-lengkap'));
    pengingatJurnal($('#d-ingat'));
    kkmKartu($('#d-kkm'));
    peringatanDiniKartu($('#d-dini'), { filterKelas: true });
    $('#d-xl').onclick = () => unduhExcel('Status Guru ' + S.today, { 'Status Guru': [['Nama Guru', 'Mapel & Kelas', 'Jurnal Hari Ini', 'Kelengkapan Nilai (%)', 'Bobot Final', 'Status Final', 'Kelas-Mapel Final', 'Laporan Ortu ' + (d.bulan_label || 'Bulan Ini')]].concat(d.status_guru.map(g => [g.nama, g.mapel, g.jurnal, g.kelengkapan, `${g.bobot_n || 0}/${g.bobot_total || 0}`, g.final, `${g.final_n}/${g.final_total}`, `${g.laporan_n || 0}/${g.laporan_total || 0}`])) });
  }
};
// Status Guru: mapel ringkas (nama mapel + kelas), daftar lengkap kelas ada di tooltip
function mapelKelasHtml(g) {
  if (!Array.isArray(g.mapel_kelas)) return `<span class="muted sg-kecil">${esc(g.mapel)}</span>`;
  if (!g.mapel_kelas.length) return '<span class="muted">—</span>';
  return g.mapel_kelas.map(x => {
    const t = x.tingkat || [], n = x.kelas.length, tk = t.length > 1 ? t.slice(0, -1).join(', ') + ' dan ' + t[t.length - 1] : t.join('');
    const ket = n <= 2 ? x.kelas.join(', ') : `${n} kelas${tk ? ' · tingkat ' + tk : ''}`;
    return `<div class="mk" title="${esc(x.mapel + ': ' + x.kelas.join(', '))}"><b>${esc(x.mapel)}</b><span>${esc(ket)}</span></div>`;
  }).join('');
}
// Lencana status + jumlah dalam satu baris (mis. "Belum 0/16")
function statSel(label, cls, n, total) { return `<div class="stat-sel">${badge(label, cls)}<span>${n}/${total}</span></div>`; }
// Kartu pengingat jurnal lewat WhatsApp: jadwal hari ini yang jamnya sudah selesai + tunggakan bulan ini.
// "Kirim WA" membuka WhatsApp dengan pesan terisi; kurikulum tinggal menekan Kirim. Catatan "sudah diingatkan"
// tampil seketika lalu disimpan ke server di latar belakang.
async function pengingatJurnal(el) {
  if (!el) return;
  const r = await api('pengingat.jurnal', {});
  if (!el.isConnected) return;
  const kepala = (sub, kanan = '') => `<div class="card-head"><div class="card-titlebox"><span class="chipic chip-amber">${ic('message-circle')}</span><div><h3 class="card-title">Guru Belum Mengisi Jurnal</h3><p class="card-sub">${sub}</p></div></div>${kanan}</div>`;
  if (!r.success) { el.innerHTML = kepala('Jadwal hari ini yang jamnya sudah selesai dan tunggakan bulan ini') + errorBox(r.message, () => pengingatJurnal(el)); return; }
  const d = r.data, g = d.guru || [], AWAL = 6;
  let semua = false;
  const ingatTeks = x => x ? `${ic('check', 'ic-xs')}<span>Diingatkan ${esc(waktuPendek(x.pada).replace(/^Hari ini/, 'hari ini').replace(/^Kemarin/, 'kemarin'))}${x.oleh ? ' · ' + esc(x.oleh) : ''}</span>` : '';
  const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const tglRingkas = t => `${esc(String(x0hari(t)))}, ${+t.slice(8, 10)} ${BLN[+t.slice(5, 7) - 1]}`;
  const x0hari = t => ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'][new Date(t + 'T00:00:00').getDay()];
  const sesiTeks = x => `${x.tanggal === d.hari_ini ? 'Hari ini' : tglRingkas(x.tanggal)} · ${esc(x.kelas)} · ${esc(x.mapel)}${x.jam_ke ? ' · jam ' + esc(x.jam_ke) : ''}`;
  const baris = x => `<div class="ingat-row" data-u="${x.user_id}">
      <div class="ingat-guru">${avatar(x.nama, 'sm', x.user_id)}<div><b>${esc(x.nama)}</b><div class="ingat-angka">${x.hari_ini ? badge('Hari ini ' + x.hari_ini, 'b-warning') : ''}${x.tunggakan ? badge('Tunggakan ' + x.tunggakan, 'b-gray') : ''}</div></div></div>
      <div class="ingat-sesi">${x.sesi.slice(0, 2).map(y => `<span>${sesiTeks(y)}</span>`).join('')}${x.sesi.length > 2 ? `<details><summary>+${x.sesi.length - 2} jadwal lainnya</summary>${x.sesi.slice(2).map(y => `<span>${sesiTeks(y)}</span>`).join('')}</details>` : ''}</div>
      <div class="ingat-aksi"><small class="ingat-status">${ingatTeks(x.diingatkan)}</small>${x.wa ? `<button class="btn btn-wa btn-sm" data-ingat-wa>${ic('message-circle', 'ic-sm')} Kirim WA</button>` : `<a class="btn btn-outline btn-sm" href="#/guru" title="Lengkapi nomor WhatsApp guru di Kelola Guru">${ic('phone-off', 'ic-sm')} No. WA kosong</a>`}</div>
    </div>`;
  const gambar = () => {
    const tampil = semua ? g : g.slice(0, AWAL);
    el.innerHTML = kepala(g.length ? `Jadwal hari ini yang jamnya sudah selesai dan tunggakan ${esc(d.bulan_label)}. Tekan <b>Kirim WA</b>: pesan sudah terisi, tinggal tekan Kirim di WhatsApp.` : `Hari ini (sampai pukul ${esc(d.jam)}) dan ${esc(d.bulan_label)}`,
      g.length ? `<span class="badge b-warning">${g.length} guru · ${d.total} jadwal</span>` : '') +
      (g.length ? `<div class="ingat-list">${tampil.map(baris).join('')}</div>${g.length > AWAL ? `<button class="btn btn-ghost btn-sm mt" id="ingat-semua">${semua ? 'Tampilkan lebih sedikit' : `Tampilkan semua (${g.length} guru)`}</button>` : ''}`
        : empty({ icon: 'circle-check', chip: 'chip-mint', title: 'Semua jurnal sesuai jadwal sudah terisi', text: 'Tidak ada guru yang perlu diingatkan saat ini.' }));
    const sm = $('#ingat-semua', el); if (sm) sm.onclick = () => { semua = !semua; gambar(); };
    $$('[data-ingat-wa]', el).forEach(b => b.onclick = () => {
      const x = g.find(y => y.user_id === b.closest('[data-u]').dataset.u); if (!x) return;
      bukaTab(linkWa(x.wa, x.pesan));
      // tampil seketika; dicatat ke server di latar belakang
      x.diingatkan = { pada: S.today + ' ' + new Date().toTimeString().slice(0, 5), oleh: S.user.nama };
      const st = $('.ingat-status', b.closest('[data-u]')); if (st) st.innerHTML = ingatTeks(x.diingatkan);
      api('pengingat.catat', { user_id: x.user_id, jumlah: x.jumlah }).then(h => { if (!h.success) toast('Catatan pengingat belum tersimpan: ' + h.message, 'warning'); });
    });
  };
  gambar();
}
// Kartu cek kelengkapan data: jadwal mengajar, nomor WA, tanda tangan, wali kelas, pengaturan sekolah.
// Hanya membaca. Nomor WA bisa langsung diisi di sini; jadwal membuka jendela penugasan yang sama dengan Kelola Guru.
async function kelengkapanData(el, segar) {
  if (!el) return;
  const r = await api('kelengkapan.data', {}, segar ? { segar: true } : {});
  if (!el.isConnected) return;
  const kepala = (sub, kanan = '') => `<div class="card-head"><div class="card-titlebox"><span class="chipic chip-lime">${ic('list-checks')}</span><div><h3 class="card-title">Kelengkapan Data</h3><p class="card-sub">${sub}</p></div></div>${kanan}</div>`;
  if (!r.success) { el.innerHTML = kepala('Data yang dipakai Agenda Kelas, pengingat WA, dan kop cetak') + errorBox(r.message, () => kelengkapanData(el, true)); return; }
  const d = r.data, buka = new Set(el._buka || []);
  const BAG = [
    { k: 'jadwal', icon: 'calendar-days', judul: 'Jadwal mengajar guru', ok: 'Semua guru sudah mengisi jadwal untuk kelas & mapel yang diampu.', desc: 'Dipakai Agenda Kelas dan pengingat jurnal. Guru yang jadwalnya kosong tidak akan muncul di keduanya.', satuan: 'guru', list: d.jadwal, href: '#/guru', tautan: 'Kelola Guru' },
    { k: 'wa', icon: 'phone', judul: 'Nomor WhatsApp guru', ok: 'Semua guru sudah punya nomor WhatsApp.', desc: 'Dipakai tombol Kirim WA. Nomor bisa langsung diisi di sini.', satuan: 'guru', list: d.wa },
    { k: 'ttd', icon: 'signature', judul: 'Tanda tangan digital guru', ok: 'Semua guru yang mengajar sudah membuat tanda tangan.', desc: 'Dibuat guru sendiri di Profil Saya; tampil di cetak Agenda Kelas.', satuan: 'guru', list: d.ttd },
    { k: 'kelas', icon: 'school', judul: 'Wali kelas', ok: 'Semua kelas sudah punya wali kelas aktif.', desc: 'Nama wali kelas tampil di cetak Agenda Kelas dan Rekap Perwalian.', satuan: 'kelas', list: d.kelas, href: '#/master', tautan: 'Data Master' },
    { k: 'pengaturan', icon: 'settings', judul: 'Identitas sekolah & kop surat', ok: 'Identitas, kop, kepala sekolah, dan alamat aplikasi sudah diisi.', desc: 'Dipakai kop surat, tanda tangan cetak, dan tautan di pesan WA.', satuan: 'isian', list: d.pengaturan, href: '#/pengaturan', tautan: 'Pengaturan Sekolah' }
  ];
  const item = (b, x) => {
    const kiri = `<div class="leng-nama"><b>${esc(x.nama || x.nama_kelas || x.label)}</b><small>${esc(x.ket || (b.k === 'ttd' ? 'Belum membuat tanda tangan' : ''))}</small></div>`;
    let aksi = '';
    if (b.k === 'jadwal') aksi = `<button class="btn btn-outline btn-sm" data-atur>${ic('calendar-days', 'ic-sm')} Atur jadwal</button>${x.wa ? `<button class="btn btn-wa btn-sm" data-kirim>${ic('message-circle', 'ic-sm')} Kirim WA</button>` : ''}`;
    if (b.k === 'wa') aksi = `<input class="input" inputmode="tel" autocomplete="off" placeholder="08xxxxxxxxxx" aria-label="Nomor WhatsApp ${esc(x.nama)}" data-nowa><button class="btn btn-primary btn-sm" data-simpan-wa>${ic('save', 'ic-sm')} Simpan</button>`;
    if (b.k === 'ttd') aksi = x.wa ? `<button class="btn btn-wa btn-sm" data-kirim>${ic('message-circle', 'ic-sm')} Minta lewat WA</button>` : '<span class="muted" style="font-size:12.5px">No. WA kosong</span>';
    return `<div class="leng-item" data-id="${esc(x.user_id || x.kelas_id || x.kunci)}">${kiri}${aksi ? `<div class="leng-aksi">${aksi}</div>` : ''}</div>`;
  };
  const gambar = () => {
    const lengkap = BAG.filter(b => !b.list.length).length;
    el.innerHTML = kepala(`Data yang dipakai Agenda Kelas, pengingat WA, dan kop cetak${d.ta_label ? ' · ' + esc(d.ta_label) : ''}.`,
      lengkap === BAG.length ? '<span class="badge b-success">Semua lengkap</span>' : `<span class="badge b-warning">${lengkap} dari ${BAG.length} lengkap</span>`) +
      `<div class="leng-list">${BAG.map(b => {
        const n = b.list.length, terbuka = n && buka.has(b.k);
        return `<div class="leng-row ${n ? 'kurang' : 'ok'}" data-k="${b.k}"><div class="leng-head"><span class="leng-ic">${ic(n ? 'triangle-alert' : 'circle-check', 'ic-sm')}</span>
          <div class="leng-teks"><b>${b.judul}</b><small>${n ? b.desc : b.ok}</small></div>
          ${n ? `<span class="badge b-warning">${n} ${b.satuan}</span><button class="btn btn-ghost btn-sm" data-tog aria-expanded="${terbuka ? 'true' : 'false'}">${terbuka ? 'Tutup' : 'Lihat'}</button>` : '<span class="badge b-success">Lengkap</span>'}</div>
          ${terbuka ? `<div class="leng-isi">${b.list.map(x => item(b, x)).join('')}${b.href ? `<a class="leng-tautan" href="${b.href}">${ic('arrow-right', 'ic-xs')} Buka ${b.tautan}</a>` : ''}</div>` : ''}</div>`;
      }).join('')}</div>`;
    const cari = (tombol) => { const row = tombol.closest('[data-k]'), b = BAG.find(x => x.k === row.dataset.k), id = tombol.closest('[data-id]').dataset.id; return { b, x: b.list.find(y => (y.user_id || y.kelas_id || y.kunci) === id) }; };
    $$('[data-tog]', el).forEach(t => t.onclick = () => { const k = t.closest('[data-k]').dataset.k; buka.has(k) ? buka.delete(k) : buka.add(k); el._buka = [...buka]; gambar(); });
    $$('[data-kirim]', el).forEach(t => t.onclick = () => { const { x } = cari(t); if (!x) return; bukaTab(linkWa(x.wa, x.pesan)); t.classList.replace('btn-wa', 'btn-outline'); t.innerHTML = `${ic('check', 'ic-sm')} WA dibuka`; });
    $$('[data-atur]', el).forEach(t => t.onclick = async () => {
      const { x } = cari(t); if (!x) return; setBusy(t, true, 'Membuka…');
      const gl = await api('guru.list', {}); setBusy(t, false);
      const g = gl.success && gl.data.find(y => y.user_id === x.user_id);
      if (!g) { toast(gl.message || 'Data guru tidak ditemukan.', 'error'); return; }
      PAGES.guru.penugasan(g, () => { kelengkapanData(el, true); pengingatJurnal($('#d-ingat')); });
    });
    $$('[data-simpan-wa]', el).forEach(t => t.onclick = async () => {
      const { x } = cari(t), inp = $('[data-nowa]', t.closest('.leng-item')), nomor = inp.value.trim();
      if (!nomor) { toast('Isi nomor WhatsApp dulu.', 'warning'); inp.focus(); return; }
      setBusy(t, true, 'Menyimpan…');
      const h = await api('profil.simpan', { user_id: x.user_id, no_wa: nomor });
      setBusy(t, false); toast(h.message === 'Profil tersimpan.' ? `Nomor WA ${x.nama} tersimpan.` : h.message, h.success ? 'success' : 'error');
      if (h.success) { kelengkapanData(el, true); pengingatJurnal($('#d-ingat')); }
    });
  };
  gambar();
}
function pantauJurnal(uidAwal) {
  const guru = (S.boot.users || []).filter(u => u.status === 'Aktif' && (S.boot.penugasan || []).some(p => p.user_id === u.user_id)).sort((a, b) => a.nama.localeCompare(b.nama));
  const st = { uid: uidAwal || (guru[0] || {}).user_id, bulan: S.today.slice(0, 7) };
  drawer({
    eyebrow: 'Pemantauan', title: 'Pantau Jurnal Mengajar', wide: true, sub: 'Lihat keterisian jurnal setiap guru per bulan.',
    body: `<div class="form-grid fg-2"><div class="field"><label>Guru</label><select class="select" id="pj-u">${opts(guru, 'user_id', 'nama', st.uid)}</select></div><div class="field"><label>Bulan</label><input class="input" type="month" id="pj-b" value="${st.bulan}" max="${S.today.slice(0, 7)}"></div></div><div id="pj-body" class="mt">${skelBlock(300)}</div>`,
    foot: `<button class="btn btn-outline" id="pj-print">${ic('printer', 'ic-sm')} Cetak Jurnal</button>`,
    onOpen: el => {
      const muat = async () => {
        $('#pj-body', el).innerHTML = skelBlock(300);
        const r = await api('jurnal.bulan', { user_id: st.uid, bulan: st.bulan });
        if (!r.success) { $('#pj-body', el).innerHTML = errorBox(r.message); return; }
        const d = r.data, awal = (weekday(d.kalender[0].tanggal) + 6) % 7;
        $('#pj-body', el).innerHTML = `<div class="flex flex-wrap mb" style="gap:8px">${badge(d.persen + '% jadwal terisi', d.persen >= 90 ? 'b-success' : d.persen >= 60 ? 'b-warning' : 'b-danger')}${badge(d.jumlah + ' jurnal', 'b-gray')}${d.terkunci ? badge('Sudah dikirim', 'b-dark') : badge('Belum dikirim', 'b-outline')}</div>
          <div class="cal mb">${['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(x => `<div class="dow">${x}</div>`).join('')}${'<div class="d pad"></div>'.repeat(awal)}${d.kalender.map(k => `<div class="d ${k.status === '' || k.status === 'akan' ? 'off' : k.status}">${+k.tanggal.slice(8)}<i></i></div>`).join('')}</div>
          ${d.entri.slice().reverse().slice(0, 30).map(e => `<div class="entry"><div class="entry-head"><b>${esc(e.hari)}, ${tglPendek(e.tanggal)}</b>${e.kelas.map(x => badge(x, 'b-lime')).join('')}<span class="muted" style="font-size:13px">${esc(e.mapel)} · ${labelJam(e.jam_ke)}</span></div><p><b>Materi:</b> ${esc(e.materi)}</p><p><b>Kegiatan:</b> ${esc(e.kegiatan).replace(/\n/g, ' ')}</p></div>`).join('') || empty({ icon: 'book-open', chip: 'chip-gray', title: 'Belum ada jurnal bulan ini' })}`;
      };
      $('#pj-u', el).onchange = e => { st.uid = e.target.value; muat(); };
      $('#pj-b', el).onchange = e => { st.bulan = e.target.value || S.today.slice(0, 7); muat(); };
      $('#pj-print', el).onclick = async () => { const r = await api('jurnal.html', { user_id: st.uid, bulan: st.bulan }); r.success ? printHtml(r.data.html) : toast(r.message, 'error'); };
      muat();
    }
  });
}

// ---------------------------------------------------------------- KELOLA GURU
function tampilSandiSementara(d, judul) {
  modal({
    title: judul || 'Kata sandi sementara', icon: 'key-round', chip: 'chip-amber', sticky: true,
    body: `<p style="margin-top:0">Berikan kata sandi berikut kepada <b>${esc(d.nama)}</b> (${esc(d.email)}) secara langsung, lalu minta ia menggantinya di menu Profil.</p><div class="secret-box" id="sandi-box">${esc(d.sandi)}</div><div class="note warn">${ic('triangle-alert', 'ic-sm')} Kata sandi ini hanya tampil sekali dan tidak tersimpan di mana pun dalam bentuk asli.</div>`,
    actions: [{ label: `${ic('copy', 'ic-sm')} Salin`, cls: 'btn-outline', onClick: () => { navigator.clipboard && navigator.clipboard.writeText(d.sandi).then(() => toast('Disalin ke papan klip.')); return false; } }, { label: 'Selesai', cls: 'btn-primary' }]
  });
}
PAGES.guru = {
  title: 'Kelola Guru',
  async render(v, p, ctx) {
    const st = { q: '', status: '', list: [] };
    v.innerHTML = `
      <div class="page-head"><div><h1 class="page-title">Kelola Akun Guru</h1><p class="page-sub">Kelola akses, penugasan mata pelajaran, dan status akun tenaga pendidik ${esc(S.boot.pengaturan.nama_sekolah)}.</p></div>
        <div class="head-actions"><div class="input-icon" style="width:260px">${ic('search')}<input class="input" id="g-q" placeholder="Cari nama atau email guru..."></div>
          <select class="select" id="g-st" style="width:160px"><option value="">Semua Status</option><option>Aktif</option><option>Nonaktif</option><option value="baru">Pendaftar Baru</option><option value="reset">Minta Reset</option></select>
          <button class="btn btn-primary" id="g-add">${ic('user-plus', 'ic-sm')} Tambah Guru</button></div></div>
      <div class="card" id="g-body">${skelBlock(400)}</div>`;
    const muat = async () => {
      const r = await api('guru.list', {});
      if (!ctx.alive()) return;
      if (!r.success) { $('#g-body').innerHTML = errorBox(r.message, muat); return; }
      st.list = r.data; gambar();
    };
    const gambar = () => {
      const q = st.q.toLowerCase();
      const list = st.list.filter(g => (!q || (g.nama + ' ' + g.email).toLowerCase().includes(q)) && (!st.status || (st.status === 'baru' ? g.baru : st.status === 'reset' ? g.minta_reset : g.status === st.status)));
      $('#g-body').innerHTML = list.length ? `<div class="table-wrap"><table class="tbl"><thead><tr><th>Guru</th><th class="hide-m">Email</th><th>Mapel</th><th>Kelas</th><th class="hide-m">Tanggal Daftar</th><th class="hide-m">Login Terakhir</th><th class="n">Status</th><th class="n">Aksi</th></tr></thead><tbody>
        ${list.map(g => `<tr data-u="${g.user_id}"><td><div class="person">${avatar(g.nama, '', g.user_id)}<div><b>${esc(g.nama)} ${g.baru ? badge('Baru', 'b-lime') : ''} ${g.minta_reset ? badge('Minta reset', 'b-warning') : ''}</b><small>${g.peran === 'KURIKULUM' ? '<b style="display:inline;color:#A15F0C">Kurikulum</b> · ' : ''}${g.nip ? 'NIP. ' + esc(g.nip) : 'NIP belum diisi'}${g.wali.length ? ' · Wali ' + esc(g.wali.join(', ')) : ''}</small></div></div></td>
          <td class="muted hide-m">${esc(g.email)}</td><td class="td-daftar">${esc(g.mapel.join(', ') || '-')}</td><td class="td-daftar">${esc(g.kelas.join(', ') || '-')}</td><td class="muted nowrap hide-m">${tglPendek(g.dibuat_pada)}</td><td class="muted nowrap hide-m">${g.login_terakhir ? waktuPendek(g.login_terakhir) : 'Belum pernah'}</td>
          <td class="n"><label class="switch" title="${g.status}"><input type="checkbox" data-sw ${g.status === 'Aktif' ? 'checked' : ''} ${g.user_id === S.user.user_id ? 'disabled' : ''}><span></span></label></td>
          <td class="n"><button class="btn btn-ghost btn-icon sm" data-m aria-label="Aksi">${ic('ellipsis-vertical', 'ic-sm')}</button></td></tr>`).join('')}</tbody></table></div><div class="tbl-foot"><span>${list.length} dari ${st.list.length} akun</span></div>`
        : empty({ icon: 'users', title: 'Tidak ada guru yang cocok' });
      $$('#g-body tr[data-u]').forEach(tr => {
        const g = st.list.find(x => x.user_id === tr.dataset.u);
        $('[data-sw]', tr).onchange = async e => {
          const aktif = e.target.checked;
          if (!aktif && !(await confirmDialog({ title: `Nonaktifkan ${esc(g.nama)}?`, icon: 'user-x', chip: 'chip-rose', text: 'Guru tidak akan bisa masuk dan sesi yang sedang berjalan akan diakhiri. Data nilai dan jurnalnya tetap tersimpan.', ok: 'Nonaktifkan', okCls: 'btn-danger' }))) { e.target.checked = true; return; }
          const r = await api('guru.status', { user_id: g.user_id, status: aktif ? 'Aktif' : 'Nonaktif' });
          toast(r.message, r.success ? 'success' : 'error'); if (!r.success) e.target.checked = !aktif; else { g.status = aktif ? 'Aktif' : 'Nonaktif'; g.baru = false; }
        };
        $('[data-m]', tr).onclick = e => popMenu(e.currentTarget, [
          { label: 'Ubah Mapel, Kelas & Jadwal', icon: 'calendar-days', onClick: () => this.penugasan(g, muat) },
          { label: 'Buat Kata Sandi Sementara', icon: 'key-round', onClick: async () => { if (!(await confirmDialog({ title: 'Reset kata sandi?', text: `Kata sandi lama <b>${esc(g.nama)}</b> tidak berlaku lagi dan sesi aktifnya diakhiri.`, ok: 'Buat Kata Sandi' }))) return; const r = await api('guru.reset', { user_id: g.user_id }); if (r.success) { tampilSandiSementara(r.data); muat(); App.muatUlang(); } else toast(r.message, 'error'); } },
          fotoKecil(g.user_id) ? { label: 'Hapus Foto Profil', icon: 'image-off', onClick: async () => { if (!(await confirmDialog({ title: 'Hapus foto profil?', text: `Foto profil <b>${esc(g.nama)}</b> dihapus. Guru tetap tampil dengan inisial dan bisa mengunggah foto baru.`, ok: 'Hapus Foto', okCls: 'btn-danger', icon: 'image-off', chip: 'chip-rose' }))) return; const r = await api('foto.hapus', { user_id: g.user_id }); toast(r.message, r.success ? 'success' : 'error'); if (r.success) { FotoProfil.pasangLokal(g.user_id, ''); muat(); } } } : null,
          g.baru ? { label: 'Tandai Sudah Ditinjau', icon: 'badge-check', onClick: async () => { const r = await api('guru.tinjau', { user_id: g.user_id }); toast(r.message); muat(); App.muatUlang(); } } : null,
          g.user_id !== S.user.user_id ? { label: g.peran === 'KURIKULUM' ? 'Jadikan Guru Biasa' : 'Jadikan Admin Kurikulum', icon: 'shield-check', onClick: async () => { if (!(await confirmDialog({ title: 'Ubah peran?', text: `${esc(g.nama)} akan menjadi <b>${g.peran === 'KURIKULUM' ? 'Guru' : 'Admin Kurikulum'}</b> dan perlu masuk ulang.` }))) return; const r = await api('guru.peran', { user_id: g.user_id, peran: g.peran === 'KURIKULUM' ? 'GURU' : 'KURIKULUM' }); toast(r.message, r.success ? 'success' : 'error'); muat(); } } : null
        ].filter(Boolean));
      });
    };
    $('#g-q').oninput = debounce(e => { st.q = e.target.value; gambar(); }, 150);
    $('#g-st').onchange = e => { st.status = e.target.value; gambar(); };
    $('#g-add').onclick = () => modal({
      title: 'Tambah Akun Guru', icon: 'user-plus', sub: 'Akun langsung aktif. Kata sandi sementara akan ditampilkan setelah disimpan.',
      body: `<div class="form-grid fg-2"><div class="field span-all"><label>Nama Lengkap &amp; Gelar <span class="req">*</span></label><input class="input" id="ga-nama"></div><div class="field"><label>Email <span class="req">*</span></label><input class="input" id="ga-email" type="email"></div><div class="field"><label>No. WhatsApp</label><input class="input" id="ga-wa"></div><div class="field"><label>NIP</label><input class="input" id="ga-nip"></div><div class="field"><label>Peran</label><select class="select" id="ga-peran"><option value="GURU">Guru</option><option value="KURIKULUM">Admin Kurikulum</option></select></div></div>`,
      actions: [{ label: 'Batal' }, { label: 'Simpan', cls: 'btn-primary', onClick: async (close, el, btn) => { setBusy(btn, true); const r = await api('guru.tambah', { nama: $('#ga-nama', el).value, email: $('#ga-email', el).value, no_wa: $('#ga-wa', el).value, nip: $('#ga-nip', el).value, peran: $('#ga-peran', el).value }); setBusy(btn, false); if (!r.success) { toast(r.message, 'error'); return false; } close(); tampilSandiSementara(r.data, 'Akun dibuat'); muat(); App.muatUlang(); } }]
    });
    await muat();
  },
  penugasan(g, selesai) {
    const st = { mapel: g.mapel_ids.slice(), kelas: g.kelas_ids.slice() };
    const jst = { jadwal: g.jadwal.map(j => ({ hari: String(j.hari), jam_ke: j.jam_ke, kelas_id: j.kelas_id, mapel_id: j.mapel_id })), kelas: [], mapel: [], jp: S.boot.jam_pelajaran };
    drawer({
      eyebrow: 'Penugasan', title: g.nama, wide: true, sub: 'Mapel, kelas, dan jadwal mengajar pada tahun ajaran aktif.',
      body: `<div class="lbl" style="margin-bottom:10px">Mata Pelajaran</div><div class="chips rapi" id="pg-m">${S.boot.mapel.map(m => `<button class="chip ${st.mapel.includes(m.mapel_id) ? 'on' : ''}" data-id="${m.mapel_id}">${esc(m.nama_mapel)}</button>`).join('')}</div>
        <div class="lbl" style="margin:20px 0 10px">Kelas</div><div class="chips rapi kelas" id="pg-k">${S.boot.kelas.slice().sort(urutKelas).map(k => `<button class="chip dark ${st.kelas.includes(k.kelas_id) ? 'on' : ''}" data-id="${k.kelas_id}">${esc(k.nama_kelas)}</button>`).join('')}</div>
        <div class="lbl" style="margin:22px 0 10px">Jadwal Mengajar</div><div id="pg-j"></div>`,
      foot: `<button class="btn btn-outline" data-x2>Batal</button><button class="btn btn-primary" id="pg-ok">${ic('save', 'ic-sm')} Simpan</button>`,
      onOpen: (el, close) => {
        const segar = () => { jst.kelas = S.boot.kelas.filter(k => st.kelas.includes(k.kelas_id)).sort(urutKelas); jst.mapel = S.boot.mapel.filter(m => st.mapel.includes(m.mapel_id)); };
        segar(); const ed = editorJadwal($('#pg-j', el), jst);
        [['#pg-m', 'mapel'], ['#pg-k', 'kelas']].forEach(([s, key]) => $$('.chip', $(s, el)).forEach(c => c.onclick = () => { const a = st[key], id = c.dataset.id; a.includes(id) ? a.splice(a.indexOf(id), 1) : a.push(id); c.classList.toggle('on', a.includes(id)); jst.jadwal = jst.jadwal.filter(j => (!j.kelas_id || st.kelas.includes(j.kelas_id)) && (!j.mapel_id || st.mapel.includes(j.mapel_id))); segar(); ed.gambar(); }));
        $('[data-x2]', el).onclick = close;
        $('#pg-ok', el).onclick = async e => {
          if (jst.jadwal.some(j => !jadwalLengkap(j))) { toast('Lengkapi atau hapus baris jadwal yang kosong.', 'warning'); return; }
          const b = e.currentTarget; setBusy(b, true);
          const r = await api('profil.simpan', { user_id: g.user_id, mapel_ids: st.mapel, kelas_ids: st.kelas, jadwal: jst.jadwal });
          setBusy(b, false); toast(r.message, r.success ? 'success' : 'error');
          if (r.success) { close(); selesai && selesai(); App.muatUlang(); }
        };
      }
    });
  }
};

// ---------------------------------------------------------------- DATA SISWA
PAGES.siswa = {
  title: 'Data Siswa',
  async render(v, p, ctx) {
    const st = { kelas_id: '', status: 'Aktif', q: '' };
    v.innerHTML = `
      <div class="page-head"><div><div class="crumb">Data Sekolah ${ic('chevron-right', 'ic-xs')} <b>Data Siswa</b></div><h1 class="page-title">Data Siswa</h1><p class="page-sub">Kelola data siswa, kelas, dan kontak WhatsApp orang tua.</p></div>
        <div class="head-actions"><button class="btn btn-outline" id="s-naik">${ic('arrow-up-circle', 'ic-sm')} Naik Kelas</button><button class="btn btn-outline" id="s-add">${ic('plus', 'ic-sm')} Tambah Siswa</button><button class="btn btn-primary" id="s-imp">${ic('file-up', 'ic-sm')} Impor Excel</button></div></div>
      <div class="card mb" style="padding:16px 20px"><div class="flex flex-wrap" style="gap:12px">
        <select class="select" id="s-k" style="width:170px">${opts(S.boot.kelas.slice().sort(urutKelas), 'kelas_id', k => 'Kelas ' + k.nama_kelas, '', 'Semua Kelas')}</select>
        <select class="select" id="s-s" style="width:150px"><option>Aktif</option><option>Pindah</option><option>Lulus</option><option value="">Semua Status</option></select>
        <div class="input-icon grow" style="min-width:220px">${ic('search')}<input class="input" id="s-q" placeholder="Cari nama, NIS, atau NISN…"></div>
        <button class="btn btn-ghost" id="s-xl">${ic('download', 'ic-sm')} Ekspor</button></div></div>
      <div class="card" id="s-body"></div>`;
    const gambar = () => {
      const q = st.q.toLowerCase();
      const list = (S.boot.siswa || []).filter(s => (!st.kelas_id || s.kelas_id === st.kelas_id) && (!st.status || s.status === st.status) && (!q || (s.nama + ' ' + s.nis + ' ' + s.nisn).toLowerCase().includes(q)))
        .sort((a, b) => urutKelas(kelasById(a.kelas_id) || {}, kelasById(b.kelas_id) || {}) || a.nama.localeCompare(b.nama));
      const tampil = list.slice(0, 400);
      $('#s-body').innerHTML = list.length ? `<div class="table-wrap"><table class="tbl"><thead><tr><th class="hide-m">No</th><th>NIS</th><th class="hide-m">NISN</th><th>Nama Siswa</th><th class="n">L/P</th><th>Kelas</th><th class="hide-m">Orang Tua</th><th>No. WA</th><th>Status</th><th class="n">Aksi</th></tr></thead><tbody>
        ${tampil.map((s, i) => `<tr><td class="muted hide-m">${i + 1}</td><td class="tnum">${esc(s.nis)}</td><td class="muted tnum hide-m">${esc(s.nisn || '-')}</td><td class="b">${esc(s.nama)}</td><td class="n">${esc(s.jk)}</td><td>${badge(namaKelas(s.kelas_id), 'b-lime')}</td><td class="muted hide-m">${esc(s.nama_ortu || '-')}</td><td class="tnum">${s.wa_ortu ? esc(s.wa_ortu) : '<span class="danger-text">Kosong</span>'}</td><td>${badge(s.status, s.status === 'Aktif' ? 'b-success' : 'b-gray')}</td>
          <td class="n nowrap"><button class="btn btn-ghost btn-icon sm" data-e="${s.siswa_id}" title="Ubah">${ic('pencil', 'ic-sm')}</button><button class="btn btn-ghost btn-icon sm" data-d="${s.siswa_id}" title="Hapus">${ic('trash-2', 'ic-sm')}</button></td></tr>`).join('')}</tbody></table></div>
        <div class="tbl-foot"><span>${list.length} siswa${list.length > tampil.length ? ` (menampilkan ${tampil.length} pertama — gunakan filter)` : ''}</span><span>${list.filter(s => !s.wa_ortu).length} tanpa nomor WA</span></div>`
        : empty({ icon: 'graduation-cap', title: (S.boot.siswa || []).length ? 'Tidak ada siswa yang cocok' : 'Belum ada data siswa', text: 'Impor data siswa sekaligus dari file Excel.', action: `<button class="btn btn-primary" onclick="document.getElementById('s-imp').click()">${ic('file-up', 'ic-sm')} Impor Excel</button>` });
      $$('[data-e]').forEach(b => b.onclick = () => this.form(S.boot.siswa.find(s => s.siswa_id === b.dataset.e), gambar));
      $$('[data-d]').forEach(b => b.onclick = async () => { const s = S.boot.siswa.find(x => x.siswa_id === b.dataset.d); if (!(await confirmDialog({ title: `Hapus ${esc(s.nama)}?`, icon: 'trash-2', chip: 'chip-rose', text: 'Jika siswa sudah memiliki nilai, data tidak dihapus melainkan ditandai "Pindah" agar riwayat tetap tersimpan.', ok: 'Hapus', okCls: 'btn-danger' }))) return; const r = await api('siswa.hapus', { siswa_id: s.siswa_id }); toast(r.message, r.success ? 'success' : 'error'); if (r.success) { await App.muatUlang(); gambar(); } });
    };
    $('#s-k').onchange = e => { st.kelas_id = e.target.value; gambar(); };
    $('#s-s').onchange = e => { st.status = e.target.value; gambar(); };
    $('#s-q').oninput = debounce(e => { st.q = e.target.value; gambar(); }, 150);
    $('#s-add').onclick = () => this.form(null, gambar);
    $('#s-imp').onclick = () => this.impor(gambar);
    $('#s-naik').onclick = () => this.naik(gambar);
    $('#s-xl').onclick = () => unduhExcel('Data Siswa ' + S.today, { 'Siswa': [['NIS', 'NISN', 'Nama', 'L/P', 'Kelas', 'Nama Orang Tua', 'No. WA Orang Tua', 'Status']].concat((S.boot.siswa || []).map(s => [s.nis, s.nisn, s.nama, s.jk, namaKelas(s.kelas_id), s.nama_ortu, s.wa_ortu, s.status])) });
    gambar();
    if (p.get('impor')) this.impor(gambar);
  },
  form(s, selesai) {
    const x = s || { nis: '', nisn: '', nama: '', jk: 'L', kelas_id: '', nama_ortu: '', wa_ortu: '', status: 'Aktif' };
    drawer({
      eyebrow: 'Data Siswa', title: s ? 'Ubah Data Siswa' : 'Tambah Siswa',
      body: `<div class="form-grid fg-2"><div class="field span-all"><label>Nama Lengkap <span class="req">*</span></label><input class="input" id="sf-nama" value="${esc(x.nama)}"></div>
        <div class="field"><label>NIS <span class="req">*</span></label><input class="input" id="sf-nis" value="${esc(x.nis)}"></div><div class="field"><label>NISN</label><input class="input" id="sf-nisn" value="${esc(x.nisn)}"></div>
        <div class="field"><label>Jenis Kelamin</label><select class="select" id="sf-jk"><option value="L" ${x.jk === 'L' ? 'selected' : ''}>Laki-laki</option><option value="P" ${x.jk === 'P' ? 'selected' : ''}>Perempuan</option></select></div>
        <div class="field"><label>Kelas <span class="req">*</span></label><select class="select" id="sf-k">${opts(S.boot.kelas.slice().sort(urutKelas), 'kelas_id', 'nama_kelas', x.kelas_id, 'Pilih kelas')}</select></div>
        <div class="field span-all"><label>Nama Orang Tua / Wali</label><input class="input" id="sf-ortu" value="${esc(x.nama_ortu)}"></div>
        <div class="field"><label>No. WA Orang Tua</label><input class="input" id="sf-wa" value="${esc(x.wa_ortu)}" placeholder="081234567890" inputmode="tel"></div>
        <div class="field"><label>Status</label><select class="select" id="sf-st">${opts(['Aktif', 'Pindah', 'Lulus'], null, null, x.status)}</select></div></div>`,
      foot: `<button class="btn btn-outline" data-c>Batal</button><button class="btn btn-primary" id="sf-ok">${ic('save', 'ic-sm')} Simpan</button>`,
      onOpen: (el, close) => {
        $('[data-c]', el).onclick = close;
        $('#sf-ok', el).onclick = async e => {
          const b = e.currentTarget; setBusy(b, true);
          const r = await api('siswa.simpan', { siswa_id: s ? s.siswa_id : '', nama: $('#sf-nama', el).value, nis: $('#sf-nis', el).value, nisn: $('#sf-nisn', el).value, jk: $('#sf-jk', el).value, kelas_id: $('#sf-k', el).value, nama_ortu: $('#sf-ortu', el).value, wa_ortu: $('#sf-wa', el).value, status: $('#sf-st', el).value });
          setBusy(b, false); toast(r.message, r.success ? 'success' : 'error');
          if (r.success) { close(); await App.muatUlang(); selesai(); }
        };
      }
    });
  },
  impor(selesai) {
    let baris = null;
    const m = modal({
      title: 'Impor Data Siswa dari Excel', icon: 'sheet', size: 'lg', sub: 'Ikuti 3 langkah berikut untuk mengunggah dan memvalidasi data siswa',
      body: `<div class="flex between flex-wrap mb" style="gap:10px"><div class="flex"><span class="step-num" style="background:var(--primary);color:#fff;border:0">1</span><b style="font-size:16px">Siapkan &amp; Unggah File Excel</b></div><button class="btn btn-outline btn-sm" id="im-tpl">${ic('download', 'ic-sm')} Unduh Template</button></div>
        <label class="drop" id="im-drop"><input type="file" id="im-file" accept=".xlsx,.xls,.csv" hidden><span class="chipic chip-lime" style="margin:0 auto 10px;border-radius:50%">${ic('cloud-upload')}</span><b>Tarik file Excel ke sini</b><small>atau klik untuk memilih file (.xlsx, .xls, .csv, maksimal 5 MB)</small></label>
        <div id="im-step2"></div>`,
      actions: [{ label: 'Tutup' }, { label: `${ic('circle-check', 'ic-sm')} Simpan Data Valid`, cls: 'btn-primary', onClick: async (close, el, btn) => {
        if (!baris) { toast('Unggah file Excel terlebih dahulu.', 'warning'); return false; }
        setBusy(btn, true, 'Menyimpan…');
        const r = await api('siswa.impor', { rows: baris, commit: true });
        setBusy(btn, false);
        if (!r.success) { toast(r.message, 'error'); return false; }
        toast(r.message, 'success', 6000); await App.muatUlang(); selesai();
      } }],
      onOpen: el => {
        const simpanBtn = $('.modal-foot .btn-primary', el); simpanBtn.disabled = true;
        $('#im-tpl', el).onclick = () => unduhExcel('Template Impor Siswa', { 'Data Siswa': [['NIS', 'NISN', 'Nama', 'L/P', 'Kelas', 'Nama Orang Tua', 'No. WA Orang Tua'], ['2026701', '0012345678', 'Contoh Nama Siswa', 'L', '7A', 'Bpk. Contoh', '081234567890']], 'Daftar Kelas': [['Kelas yang tersedia saat ini — nama kelas lain (mis. "VII Abu Bakar", "7.1") akan dibuat otomatis asalkan memuat tingkat 7, 8, atau 9']].concat(S.boot.kelas.slice().sort(urutKelas).map(k => [k.nama_kelas])) });
        const drop = $('#im-drop', el), file = $('#im-file', el);
        ['dragover', 'dragenter'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('over'); }));
        ['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('over'); }));
        drop.addEventListener('drop', e => { if (e.dataTransfer.files[0]) baca(e.dataTransfer.files[0]); });
        file.onchange = () => file.files[0] && baca(file.files[0]);
        const baca = async f => {
          if (f.size > 5 * 1024 * 1024) { toast('Ukuran file maksimal 5 MB.', 'error'); return; }
          $('#im-step2', el).innerHTML = skelBlock(200);
          try {
            await loadScript('js/vendor/xlsx.full.min.js');
            const wb = XLSX.read(await f.arrayBuffer(), { type: 'array' });
            const raw = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: '', raw: false });
            const kunci = k => String(k).toLowerCase().replace(/[^a-z]/g, '');
            const ambil = (o, cands) => { for (const k of Object.keys(o)) { const n = kunci(k); if (cands.some(c => n === c || n.startsWith(c))) return String(o[k]).trim(); } return ''; };
            baris = raw.map(o => ({ nis: ambil(o, ['nis']).replace(/\.0$/, ''), nisn: ambil(o, ['nisn']), nama: ambil(o, ['namasiswa', 'nama', 'namalengkap']), jk: ambil(o, ['lp', 'jk', 'jeniskelamin']), kelas: ambil(o, ['kelas', 'rombel']), nama_ortu: ambil(o, ['namaorangtua', 'orangtua', 'namaortu', 'wali', 'namawali']), wa_ortu: ambil(o, ['nowaorangtua', 'nowa', 'wa', 'whatsapp', 'nohp', 'hp', 'telepon']) }))
              .map(r => { if (r.nis && r.nisn && r.nis === r.nisn) r.nisn = ''; return r; }).filter(r => r.nis || r.nama);
            if (!baris.length) throw new Error('Tidak ada baris data. Pastikan baris pertama berisi judul kolom seperti pada template.');
            const r = await api('siswa.impor', { rows: baris, commit: false });
            if (!r.success) throw new Error(r.message);
            const c = r.data.ringkas, rows = r.data.rows;
            $('#im-step2', el).innerHTML = `<div style="border-top:1px solid var(--border);margin-top:22px;padding-top:20px"><div class="flex between mb"><div class="flex"><span class="step-num" style="background:var(--primary);color:#fff;border:0">2</span><b style="font-size:16px">Pratinjau &amp; Validasi Data</b></div>${c.gagal ? `<span class="danger-text" style="font-size:13px">${c.gagal} baris perlu diperbaiki</span>` : '<span class="success-text" style="font-size:13px">Semua baris valid</span>'}</div>
              <div class="table-wrap" style="max-height:300px;overflow:auto;border:1px solid var(--border);border-radius:12px;margin:0"><table class="tbl compact"><thead><tr><th>Baris</th><th>NIS</th><th>Nama</th><th>Kelas</th><th>No. WA</th><th>Status Validasi</th></tr></thead><tbody>
              ${rows.slice(0, 300).map(x => `<tr style="${x.galat ? 'background:#FBF1EC;color:#8F3214' : ''}"><td>${x.baris}</td><td>${esc(x.nis)}</td><td>${esc(x.nama)}</td><td>${esc(x.kelas)}</td><td>${esc(x.wa_asli)}</td><td>${badge(x.status, x.galat ? 'b-danger' : x.status === 'Perbarui' ? 'b-info' : 'b-success')}</td></tr>`).join('')}</tbody></table></div>
              <div class="flex mt" style="margin-top:22px"><span class="step-num" style="background:var(--primary);color:#fff;border:0">3</span><b style="font-size:16px">Ringkasan Hasil</b></div>
              <div class="flex flex-wrap" style="gap:12px;margin-top:12px"><span class="count-chip b-success" style="font-size:15px;padding:9px 18px"><span class="dot green"></span>Ditambah: ${c.baru} Siswa</span><span class="count-chip b-info" style="font-size:15px;padding:9px 18px"><span class="dot blue"></span>Diperbarui: ${c.perbarui} Siswa</span><span class="count-chip b-danger" style="font-size:15px;padding:9px 18px"><span class="dot red"></span>Gagal: ${c.gagal} Baris</span></div>
              ${(c.kelas_baru || []).length ? `<div class="alert ok" style="margin:16px 0 0;align-items:flex-start">${ic('plus')}<span><b>${c.kelas_baru.length} kelas baru akan dibuat otomatis</b> mengikuti file Anda: ${c.kelas_baru.map(esc).join(', ')}</span></div>` : ''}
              ${(c.kelas_hapus || []).length ? `<div class="alert" style="margin:12px 0 0;align-items:flex-start;background:#F8ECD3;border-color:#E3C27A;color:#7A4F08">${ic('trash-2')}<span><b>${c.kelas_hapus.length} kelas kosong yang tidak ada di file akan dihapus</b> (belum punya siswa, guru, jadwal, maupun nilai): ${c.kelas_hapus.map(esc).join(', ')}</span></div>` : ''}</div>`;
            simpanBtn.disabled = !(c.baru + c.perbarui);
          } catch (e) { baris = null; simpanBtn.disabled = true; $('#im-step2', el).innerHTML = `<div class="alert mt">${ic('circle-alert')} <span>${esc(e.message)}</span></div>`; }
        };
      }
    });
    return m;
  },
  async naik(selesai) {
    const el = await confirmDialog({ title: 'Proses kenaikan kelas', icon: 'arrow-up-circle', chip: 'chip-amber', text: 'Semua siswa aktif kelas 7 → 8 dan 8 → 9 (huruf kelas sama, misalnya 7A → 8A). Siswa kelas 9 ditandai <b>Lulus</b>. Lakukan sekali saja setelah tahun ajaran baru dibuat.', extra: '<div class="field" style="margin-top:14px"><label>Ketik <b>NAIK KELAS</b> untuk konfirmasi</label><input class="input" id="nk-k" autocomplete="off"></div>', ok: 'Proses', okCls: 'btn-danger', returnEl: true, validate: e => $('#nk-k', e).value.trim().toUpperCase() === 'NAIK KELAS' });
    if (!el) return;
    const r = await api('siswa.naik', { konfirmasi: 'NAIK KELAS' });
    toast(r.message, r.success ? 'success' : 'error', 8000);
    if (r.success) { await App.muatUlang(); selesai(); }
  }
};

// Catatan akun guru di Dashboard: judul, keterangan, lalu nama-nama dalam kisi rapi (paling banyak 12, sisanya diringkas)
function catatanAkun(jenis, ikon, judul, ket, list) {
  const tampil = list.slice(0, 12), sisa = list.length - tampil.length;
  return `<div class="note ${jenis} catatan-akun">${ic(ikon, 'ic-sm')}<div class="grow">
    <div class="ca-head"><div><b>${esc(judul)}</b><p>${esc(ket)}</p></div><a class="btn btn-outline btn-sm" href="#/guru">Tinjau di Kelola Guru</a></div>
    <ul class="ca-nama">${tampil.map(x => `<li>${esc(x.nama)}</li>`).join('')}${sisa > 0 ? `<li class="lebih">dan ${sisa} lainnya</li>` : ''}</ul></div></div>`;
}

// ---------------------------------------------------------------- DATA MASTER
PAGES.master = {
  title: 'Data Master',
  async render(v, p, ctx) {
    const st = this.st = { tab: p.get('tab') || 'kelas', edit: null, fMapel: (S.boot.mapel[0] || {}).mapel_id, fTingkat: '7' };
    v.innerHTML = `
      <div class="page-head"><div><div class="crumb">Pengaturan Sekolah ${ic('chevron-right', 'ic-xs')} <b>Data Master</b></div><h1 class="page-title">Data Master Sekolah</h1><p class="page-sub">Kelola struktur kelas, mata pelajaran, materi pembelajaran, serta tahun ajaran aktif.</p></div><button class="btn btn-primary" id="m-add">${ic('plus', 'ic-sm')} Tambah</button></div>
      <div class="grid master-grid" id="m-grid">
        <div><div class="card mb" style="padding:8px"><div class="seg light master-tabs" id="m-tabs">${[['kelas', 'Kelas & Wali Kelas'], ['mapel', 'Mapel & KKM'], ['materi', 'Materi / Bab'], ['ta', 'Tahun Ajaran & Hari Libur']].map(t => `<button data-t="${t[0]}">${t[1]}</button>`).join('')}</div></div><div id="m-main"></div></div>
        <aside class="editor-panel" id="m-ed"></aside>
      </div>`;
    $$('#m-tabs button').forEach(b => b.onclick = () => { st.tab = b.dataset.t; st.edit = null; this.gambar(); });
    $('#m-add').onclick = () => { st.edit = {}; this.editor(); $('#m-ed').scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    this.gambar();
  },
  async simpan(aksi, data, btn) {
    setBusy(btn, true); const r = await api(aksi, data); setBusy(btn, false);
    toast(r.message, r.success ? 'success' : 'error');
    if (r.success) { await App.muatUlang(); this.st.edit = null; this.gambar(); }
    return r.success;
  },
  gambar() {
    const st = this.st;
    $$('#m-tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === st.tab));
    const tombol = (id, kind) => `<button class="btn btn-outline btn-sm" data-ed="${id}">${ic('pencil', 'ic-xs')} Ubah</button> <button class="btn btn-ghost btn-icon sm" data-del="${id}" data-kind="${kind}" title="Hapus">${ic('trash-2', 'ic-sm')}</button>`;
    let h = '';
    if (st.tab === 'kelas') {
      const list = S.boot.kelas.slice().sort(urutKelas);
      h = `<div class="card"><div class="card-head"><div><h3 class="card-title">Daftar Kelas</h3><p class="card-sub">Tetapkan wali kelas agar rekap perwalian aktif.</p></div><span class="muted">${list.length} kelas</span></div><div class="table-wrap"><table class="tbl"><thead><tr><th>Kelas</th><th class="n">Tingkat</th><th>Wali Kelas</th><th class="n">Siswa Aktif</th><th class="n">Aksi</th></tr></thead><tbody>
        ${list.map(k => `<tr><td class="b nowrap">${esc(k.nama_kelas)}</td><td class="n">${k.tingkat}</td><td>${k.wali_user_id ? esc((S.boot.users.find(u => u.user_id === k.wali_user_id) || {}).nama || '-') : '<span class="badge b-warning nowrap">Belum ditetapkan</span>'}</td><td class="n">${siswaKelas(k.kelas_id).length}</td><td class="n nowrap">${tombol(k.kelas_id, 'kelas')}</td></tr>`).join('')}</tbody></table></div></div>`;
    } else if (st.tab === 'mapel') {
      const list = S.boot.mapel;
      h = `<div class="card"><div class="card-head"><div><h3 class="card-title">Mata Pelajaran &amp; KKM</h3><p class="card-sub">KKM dipakai untuk status tuntas dan batas nilai remedial.</p></div></div><div class="table-wrap"><table class="tbl"><thead><tr><th class="n">Urutan</th><th>Mata Pelajaran</th><th class="n">KKM</th><th class="n">Materi</th><th class="n">Aksi</th></tr></thead><tbody>
        ${list.map(m => `<tr><td class="n muted">${m.urutan}</td><td class="b">${esc(m.nama_mapel)}</td><td class="n">${kkmSelHtml(m)}</td><td class="n">${S.boot.materi.filter(x => x.mapel_id === m.mapel_id).length}</td><td class="n nowrap">${tombol(m.mapel_id, 'mapel')}</td></tr>`).join('')}</tbody></table></div></div>`;
    } else if (st.tab === 'materi') {
      const list = materiMapel(st.fMapel, st.fTingkat).filter(m => !st.fSem || m.semester === st.fSem || !m.semester);
      h = `<div class="card"><div class="card-head"><div><h3 class="card-title">Materi / Bab</h3><p class="card-sub">Dasar grafik kelemahan siswa per materi. Guru juga bisa menambah materi dari halaman Input Nilai. Materi semester aktif tampil paling atas di pilihan guru.</p></div>
        <div class="flex flex-wrap" style="gap:8px"><select class="select" id="mt-m" style="height:40px;width:200px">${opts(S.boot.mapel, 'mapel_id', 'nama_mapel', st.fMapel)}</select><select class="select" id="mt-t" style="height:40px;width:120px">${opts([7, 8, 9].map(t => ({ v: t, l: 'Kelas ' + t })), 'v', 'l', st.fTingkat)}</select><select class="select" id="mt-s" style="height:40px;width:170px">${opts([{ v: '', l: 'Semua semester' }, { v: 'Ganjil', l: 'Ganjil' }, { v: 'Genap', l: 'Genap' }], 'v', 'l', st.fSem || '')}</select></div></div>
        ${list.length ? `<div class="table-wrap"><table class="tbl"><thead><tr><th class="n">Urutan</th><th>Nama Materi</th><th>Semester</th><th class="n">Aksi</th></tr></thead><tbody>${list.map(m => `<tr><td class="n muted">${m.urutan}</td><td class="b">${esc(m.nama_materi)}</td><td class="muted">${esc(m.semester || '-')}</td><td class="n nowrap">${tombol(m.materi_id, 'materi')}</td></tr>`).join('')}</tbody></table></div>` : empty({ icon: 'layers', title: 'Belum ada materi', text: 'Tambahkan materi dengan tombol "Tambah".' })}</div>`;
    } else {
      const ta = S.boot.ta_aktif, libur = (S.boot.libur || []).slice().sort((a, b) => a.tanggal.localeCompare(b.tanggal));
      let efektif = 0;
      if (ta) { const hs = String(S.boot.pengaturan.hari_sekolah).split(',').map(Number); for (let t = ta.tgl_mulai; t <= ta.tgl_selesai; t = tambahHari(t, 1)) if (hs.includes(weekday(t)) && !libur.some(l => l.tanggal === t)) efektif++; }
      const liburTa = ta ? libur.filter(l => l.tanggal >= ta.tgl_mulai && l.tanggal <= ta.tgl_selesai).length : 0;
      h = `<div class="grid g-3 mb">${kpi({ label: 'Tahun Ajaran Aktif', value: `<span style="font-size:22px">${esc(ta ? ta.tahun_ajaran : '-')}<br><span style="font-size:16px">(${esc(ta ? ta.semester : '-')})</span></span>`, icon: 'calendar', chip: 'chip-mint' })}${kpi({ label: 'Hari Efektif Belajar', value: efektif + ' <span style="font-size:16px">Hari</span>', icon: 'calendar-check', chip: 'chip-lime' })}${kpi({ label: 'Hari Libur Terjadwal', value: liburTa + ' <span style="font-size:16px">Hari</span>', icon: 'tree-palm', chip: 'chip-amber' })}</div>
        <div class="note info mb">${ic('calendar-sync', 'ic-sm')}<span>Untuk pindah ke semester berikutnya, gunakan menu <a href="#/semester"><b>Pergantian Semester</b></a>: ada cek kesiapan, salin jadwal &amp; bobot, dan kenaikan kelas sekaligus. Tab ini untuk memperbaiki tanggal atau mengaktifkan kembali semester bila terlanjur.</span></div>
        <div class="card"><div class="card-head"><div><h3 class="card-title">Daftar Tahun Ajaran</h3><p class="card-sub">Pilih baris untuk mengubah periode atau status tahun ajaran.</p></div><span class="muted">Total: ${S.boot.ta_list.length} periode</span></div>
          <div class="table-wrap"><table class="tbl"><thead><tr><th>Tahun Ajaran</th><th>Semester</th><th>Periode Efektif</th><th>Status</th><th class="n">Aksi</th></tr></thead><tbody>
          ${S.boot.ta_list.map(t => `<tr style="${t.status === 'Aktif' ? 'background:#FEF8EC' : ''}"><td class="b">${esc(t.tahun_ajaran)}</td><td>${esc(t.semester)}</td><td class="muted">${tglPendek(t.tgl_mulai)} – ${tglPendek(t.tgl_selesai)}</td><td>${t.status === 'Aktif' ? `<span class="badge b-success"><span class="dot green"></span> Aktif</span>` : badge('Arsip')}</td><td class="n"><button class="btn btn-outline btn-sm" data-ed="${t.ta_id}">${ic('pencil', 'ic-xs')} Ubah</button></td></tr>`).join('')}</tbody></table></div></div>
        <div class="card"><div class="card-head"><div><h3 class="card-title">Hari Libur</h3><p class="card-sub">Pengingat jurnal tidak dikirim pada hari libur.</p></div></div>
          <div class="flex flex-wrap mb" style="gap:10px"><input class="input" type="date" id="lb-t" style="width:180px"><input class="input grow" id="lb-k" placeholder="Keterangan, misal: Libur Nasional"><button class="btn btn-dark" id="lb-add">${ic('plus', 'ic-sm')} Tambah</button></div>
          ${libur.length ? libur.map(l => `<div class="list-row"><span class="chipic sm chip-rose">${ic('calendar-x', 'ic-sm')}</span><div class="grow"><b>${hariTanggal(l.tanggal)}</b><small>${esc(l.keterangan)}</small></div><button class="btn btn-ghost btn-icon sm" data-lb="${l.libur_id}">${ic('trash-2', 'ic-sm')}</button></div>`).join('') : '<div class="muted">Belum ada hari libur.</div>'}</div>`;
    }
    $('#m-main').innerHTML = h;
    $$('#m-main [data-ed]').forEach(b => b.onclick = () => { const id = b.dataset.ed; st.edit = st.tab === 'kelas' ? S.boot.kelas.find(x => x.kelas_id === id) : st.tab === 'mapel' ? S.boot.mapel.find(x => x.mapel_id === id) : st.tab === 'materi' ? S.boot.materi.find(x => x.materi_id === id) : S.boot.ta_list.find(x => x.ta_id === id); this.editor(); if (window.innerWidth < 1280) $('#m-ed').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    $$('#m-main [data-del]').forEach(b => b.onclick = async () => { if (!(await confirmDialog({ title: 'Hapus data ini?', icon: 'trash-2', chip: 'chip-rose', text: 'Data yang sudah dipakai di penilaian tidak bisa dihapus.', ok: 'Hapus', okCls: 'btn-danger' }))) return; const k = b.dataset.kind, r = await api(k + '.hapus', { [k + '_id']: b.dataset.del }); toast(r.message, r.success ? 'success' : 'error'); if (r.success) { await App.muatUlang(); this.gambar(); } });
    const mm = $('#mt-m'); if (mm) { mm.onchange = () => { st.fMapel = mm.value; this.gambar(); }; $('#mt-t').onchange = e => { st.fTingkat = e.target.value; this.gambar(); }; $('#mt-s').onchange = e => { st.fSem = e.target.value; this.gambar(); }; }
    const la = $('#lb-add'); if (la) la.onclick = async e => { const b = e.currentTarget; setBusy(b, true); const r = await api('libur.simpan', { tanggal: $('#lb-t').value, keterangan: $('#lb-k').value }); setBusy(b, false); toast(r.message, r.success ? 'success' : 'error'); if (r.success) { await App.muatUlang(); this.gambar(); } };
    $$('[data-lb]').forEach(b => b.onclick = async () => { const r = await api('libur.hapus', { libur_id: b.dataset.lb }); toast(r.message); await App.muatUlang(); this.gambar(); });
    this.editor();
  },
  editor() {
    const st = this.st, e = st.edit, el = $('#m-ed');
    if (!e) { el.innerHTML = `<div class="eyebrow">Panel Editor</div><h3 style="margin:6px 0 10px;font-size:19px">Pilih data</h3><p class="muted" style="margin:0">Klik <b>Ubah</b> pada salah satu baris, atau tekan <b>Tambah</b> untuk membuat data baru.</p>`; return; }
    const baru = !Object.keys(e).length;
    let f = '';
    if (st.tab === 'kelas') f = `<div class="field"><label>Nama Kelas</label><input class="input" id="e1" value="${esc(e.nama_kelas || '')}" placeholder="Contoh: 7A"></div><div class="field"><label>Tingkat</label><select class="select" id="e2">${opts([7, 8, 9], null, null, e.tingkat || 7)}</select></div><div class="field"><label>Wali Kelas</label><select class="select" id="e3">${opts(S.boot.users.filter(u => u.status === 'Aktif').sort((a, b) => a.nama.localeCompare(b.nama)), 'user_id', 'nama', e.wali_user_id, '— Belum ditetapkan —')}</select></div>`;
    else if (st.tab === 'mapel') f = `<div class="field"><label>Nama Mata Pelajaran</label><input class="input" id="e1" value="${esc(e.nama_mapel || '')}"></div><div class="field"><label>KKM</label>${(() => { const k = kkmTiga(e); return k.khusus && !k.sama ? `<div class="note info" style="margin:0"><div>${ic('info', 'ic-sm')}</div><div>Berbeda per tingkat (kelas 7: <b>${k[7]}</b> · kelas 8: <b>${k[8]}</b> · kelas 9: <b>${k[9]}</b>). Ubah lewat <b>Dashboard Kurikulum → KKM per Tingkat</b>.</div></div><input type="hidden" id="e2" value="${esc(String(e.kkm || 75))}">` : `<input class="input" id="e2" type="number" min="0" max="100" value="${k[7]}">`; })()}</div><div class="field"><label>Urutan Tampil</label><input class="input" id="e3" type="number" min="1" value="${e.urutan || S.boot.mapel.length + 1}"></div>`;
    else if (st.tab === 'materi') f = `<div class="field"><label>Mata Pelajaran</label><select class="select" id="e1">${opts(S.boot.mapel, 'mapel_id', 'nama_mapel', e.mapel_id || st.fMapel)}</select></div><div class="form-grid fg-2"><div class="field"><label>Tingkat</label><select class="select" id="e2">${opts([7, 8, 9], null, null, e.tingkat || st.fTingkat)}</select></div><div class="field"><label>Urutan</label><input class="input" id="e3" type="number" min="1" value="${e.urutan || materiMapel(st.fMapel, st.fTingkat).length + 1}"></div></div><div class="field"><label>Semester</label><select class="select" id="e4">${opts(['Ganjil', 'Genap'], null, null, e.semester || (S.boot.ta_aktif || {}).semester)}</select></div><div class="field"><label>Nama Materi / Bab</label><input class="input" id="e5" value="${esc(e.nama_materi || '')}"></div>`;
    else f = `<div class="field"><label>Tahun Ajaran</label><input class="input" id="e1" value="${esc(e.tahun_ajaran || '')}" placeholder="2026/2027"></div><div class="field"><label>Semester</label><select class="select" id="e2">${opts(['Ganjil', 'Genap'], null, null, e.semester || 'Ganjil')}</select></div>
      <div class="form-grid fg-2"><div class="field"><label>Tanggal Mulai</label><input class="input" type="date" id="e3" value="${e.tgl_mulai || ''}"></div><div class="field"><label>Tanggal Selesai</label><input class="input" type="date" id="e4" value="${e.tgl_selesai || ''}"></div></div>
      <div class="field"><label>Status Periode</label><div class="form-grid fg-2"><label class="radio-card ${e.status !== 'Arsip' ? 'on' : ''}" style="margin:0;padding:12px 14px"><input type="radio" name="e5" value="Aktif" ${e.status !== 'Arsip' ? 'checked' : ''}><b>Aktif</b></label><label class="radio-card ${e.status === 'Arsip' ? 'on' : ''}" style="margin:0;padding:12px 14px"><input type="radio" name="e5" value="Arsip" ${e.status === 'Arsip' ? 'checked' : ''}><b>Arsip</b></label></div></div>
      ${e.status !== 'Aktif' ? `<label class="check"><input type="checkbox" id="e6" checked> <span>Salin penugasan, jadwal &amp; bobot guru dari tahun ajaran aktif saat ini</span></label>` : ''}
      <div class="note">${ic('info', 'ic-sm')} Mengaktifkan tahun ajaran ini akan otomatis mengarsipkan tahun ajaran sebelumnya. Data lama tetap bisa dilihat di Riwayat &amp; Arsip.</div>`;
    el.innerHTML = `<div class="eyebrow">Panel Editor</div><h3 style="margin:6px 0 20px;font-size:20px">${baru ? 'Tambah' : 'Ubah'} ${{ kelas: 'Kelas', mapel: 'Mata Pelajaran', materi: 'Materi', ta: 'Tahun Ajaran' }[st.tab]}</h3><div class="form-grid" style="border-top:1px solid var(--border);padding-top:20px">${f}</div>
      <div class="form-grid fg-2 mt"><button class="btn btn-outline" id="e-batal">Batal</button><button class="btn btn-primary" id="e-ok">Simpan Perubahan</button></div>`;
    $$('.radio-card input', el).forEach(r => r.onchange = () => $$('.radio-card', el).forEach(c => c.classList.toggle('on', $('input', c).checked)));
    $('#e-batal').onclick = () => { st.edit = null; this.editor(); };
    const val = id => { const x = $('#' + id, el); return x ? x.value : ''; };
    $('#e-ok').onclick = ev => {
      const b = ev.currentTarget;
      if (st.tab === 'kelas') this.simpan('kelas.simpan', { kelas_id: e.kelas_id, nama_kelas: val('e1'), tingkat: val('e2'), wali_user_id: val('e3') }, b);
      else if (st.tab === 'mapel') this.simpan('mapel.simpan', { mapel_id: e.mapel_id, nama_mapel: val('e1'), kkm: val('e2'), urutan: val('e3') }, b);
      else if (st.tab === 'materi') { st.fMapel = val('e1'); st.fTingkat = val('e2'); this.simpan('materi.simpan', { materi_id: e.materi_id, mapel_id: val('e1'), tingkat: val('e2'), urutan: val('e3'), semester: val('e4'), nama_materi: val('e5') }, b); }
      else this.simpan('ta.simpan', { ta_id: e.ta_id, tahun_ajaran: val('e1'), semester: val('e2'), tgl_mulai: val('e3'), tgl_selesai: val('e4'), status: ($('input[name=e5]:checked', el) || {}).value, salin_penugasan: $('#e6', el) ? $('#e6', el).checked : false }, b);
    };
  }
};

// ---------------------------------------------------------------- PENGAJUAN PERUBAHAN
PAGES.pengajuan = {
  title: 'Pengajuan Perubahan',
  async render(v, p, ctx) {
    const st = { f: 'Semua', sort: 'baru', data: null };
    v.innerHTML = `<section class="banner"><div><span class="banner-chip">${ic('shield-check', 'ic-sm')} Panel Admin Kurikulum • ${esc(taLabel(S.boot.ta_aktif))}</span><h1>Pengajuan Perubahan Nilai</h1><p>Tinjau, setujui, atau tolak permohonan revisi nilai rapor yang sudah final dari dewan guru.</p></div><div class="banner-box">${ic('calendar', 'ic-sm')}<b>${tglIndo(S.today)}</b></div></section><div id="pg-body">${skelKpis()}</div>`;
    const muat = async () => {
      const r = await api('pengajuan.list', {});
      if (!ctx.alive()) return;
      if (!r.success) { $('#pg-body').innerHTML = errorBox(r.message, muat); return; }
      st.data = r.data; gambar();
    };
    const gambar = () => {
      const c = st.data.ringkas;
      let list = st.data.list.filter(x => st.f === 'Semua' || x.status === st.f);
      list = list.slice().sort((a, b) => st.sort === 'lama' ? String(a.tgl_diajukan).localeCompare(b.tgl_diajukan) : String(b.tgl_diajukan).localeCompare(a.tgl_diajukan));
      $('#pg-body').innerHTML = `
        <div class="grid g-4 mb">${kpi({ label: 'Total Pengajuan', value: c.total, icon: 'clipboard-list', chip: 'chip-blue' })}${kpi({ label: 'Menunggu', value: c.Menunggu || 0, icon: 'hourglass', chip: 'chip-amber', valueClass: 'warning-text' })}${kpi({ label: 'Disetujui', value: c.Disetujui || 0, icon: 'circle-check', chip: 'chip-mint', valueClass: 'success-text' })}${kpi({ label: 'Ditolak', value: c.Ditolak || 0, icon: 'circle-x', chip: 'chip-rose', valueClass: 'danger-text' })}</div>
        <div class="card mb" style="padding:14px 18px"><div class="flex between flex-wrap" style="gap:10px"><div class="pills">${['Semua', 'Menunggu', 'Disetujui', 'Ditolak'].map(x => `<button class="pill ${st.f === x ? 'on' : ''}" data-f="${x}">${x}</button>`).join('')}</div><div class="flex"><span class="muted">Urutkan:</span><select class="select" id="pg-sort" style="height:40px;width:190px"><option value="baru" ${st.sort === 'baru' ? 'selected' : ''}>Terbaru Diajukan</option><option value="lama" ${st.sort === 'lama' ? 'selected' : ''}>Terlama Diajukan</option></select></div></div></div>
        ${list.length ? `<div class="grid g-3">${list.map(x => `<div class="req-card"><div class="req-top">${avatar(x.guru, 'lg', x.user_id)}<div class="grow"><b>${esc(x.guru)}</b><small>${x.jenis === 'Bobot Nilai' ? 'Semua kelas' : 'Kelas ' + esc(x.kelas)} • ${esc(x.mapel)} • ${esc(x.jenis)}</small></div>${badge(x.status)}</div>
          <div class="req-reason"><small>Alasan Pengajuan</small>${esc(x.alasan)}${x.catatan_proses ? `<div style="margin-top:8px;font-size:13px" class="muted"><b>Catatan kurikulum:</b> ${esc(x.catatan_proses)}</div>` : ''}</div>
          <div class="req-meta"><span class="flex">${ic('clock', 'ic-xs')} ${tglPendek(x.tgl_diajukan)}</span><span>${x.status === 'Menunggu' ? '' : 'Diproses ' + tglPendek(x.tgl_diproses) + ' oleh ' + esc(x.diproses_oleh)}</span></div>
          ${x.status === 'Menunggu' ? `<div class="req-actions"><button class="btn btn-primary" data-ok="${x.pengajuan_id}">${ic('check', 'ic-sm')} Setujui</button><button class="btn btn-danger-outline" data-no="${x.pengajuan_id}">${ic('x', 'ic-sm')} Tolak</button></div>` : ''}</div>`).join('')}</div>`
          : `<div class="card">${empty({ icon: 'inbox', chip: 'chip-gray', title: 'Tidak ada pengajuan', text: st.f === 'Semua' ? 'Belum ada guru yang mengajukan perubahan nilai.' : 'Tidak ada pengajuan dengan status ini.' })}</div>`}`;
      $$('[data-f]').forEach(b => b.onclick = () => { st.f = b.dataset.f; gambar(); });
      $('#pg-sort').onchange = e => { st.sort = e.target.value; gambar(); };
      const proses = async (id, setuju) => {
        const x = st.data.list.find(y => y.pengajuan_id === id);
        const el = await confirmDialog({ title: setuju ? 'Setujui pengajuan?' : 'Tolak pengajuan?', icon: setuju ? 'circle-check' : 'circle-x', chip: setuju ? 'chip-mint' : 'chip-rose', text: setuju ? (x.jenis === 'Bobot Nilai' ? `Bobot nilai ${esc(x.mapel)} (semua kelas) akan <b>dibuka kembali</b> untuk ${esc(x.guru)}. Guru wajib memfinalisasi bobot lagi setelah mengubahnya.` : `Nilai ${esc(x.jenis.toLowerCase())} ${esc(x.mapel)} kelas ${esc(x.kelas)} akan <b>dibuka kembali</b> untuk ${esc(x.guru)}. Guru wajib memfinalisasi ulang setelah memperbaiki.`) : `Berikan alasan penolakan agar ${esc(x.guru)} dapat melengkapi pengajuannya.`, extra: `<div class="field" style="margin-top:14px"><label>Catatan ${setuju ? '(opsional)' : '<span class="req">*</span>'}</label><textarea class="textarea" id="pp-c" style="min-height:80px"></textarea></div>`, ok: setuju ? 'Setujui' : 'Tolak', okCls: setuju ? 'btn-primary' : 'btn-danger', returnEl: true, validate: e => setuju || !!$('#pp-c', e).value.trim() });
        if (!el) return;
        const r = await api('pengajuan.proses', { pengajuan_id: id, setuju, catatan: $('#pp-c', el).value });
        toast(r.message, r.success ? 'success' : 'error'); if (r.success) { muat(); App.muatUlang(); }
      };
      $$('[data-ok]').forEach(b => b.onclick = () => proses(b.dataset.ok, true));
      $$('[data-no]').forEach(b => b.onclick = () => proses(b.dataset.no, false));
    };
    await muat();
  }
};

// ---------------------------------------------------------------- JEJAK AUDIT
const KAT_LOG = { 'Perubahan Nilai': ['b-info', 'file-pen-line'], 'Finalisasi': ['b-success', 'badge-check'], 'Akun Guru': ['b-warning', 'user-cog'], 'Akun': ['b-gray', 'log-in'], 'Input Nilai': ['b-lime', 'notebook-pen'], 'Remedial': ['b-danger', 'rotate-ccw'], 'Jurnal': ['b-lime', 'book-open'], 'Laporan': ['b-info', 'send'], 'Pengaturan': ['b-gray', 'settings'], 'Data Siswa': ['b-success', 'graduation-cap'], 'Data Master': ['b-gray', 'database'], 'Pengajuan': ['b-warning', 'file-clock'], 'Bobot Nilai': ['b-lime', 'sliders-horizontal'], 'Kehadiran': ['b-success', 'clipboard-check'], 'Sistem': ['b-gray', 'cpu'] };
PAGES.log = {
  title: 'Jejak Audit',
  async render(v, p, ctx) {
    const st = { user_id: '', kategori: '', dari: '', sampai: '', data: null };
    v.innerHTML = `<section class="banner"><div><h1>Jejak Audit</h1><p>Catatan perubahan nilai siswa, finalisasi rapor, dan pengelolaan akun guru secara transparan.</p></div><div class="banner-actions"><span class="head-info">${ic('calendar', 'ic-sm')}<small>Semester</small><b>${esc(taLabel(S.boot.ta_aktif).replace(/^Semester /, ''))}</b></span><button class="btn btn-outline" id="lg-csv">${ic('download', 'ic-sm')} Ekspor CSV</button></div></section><div id="lg-body">${skelKpis()}</div>`;
    const muat = async () => {
      const r = await api('log.list', st);
      if (!ctx.alive()) return;
      if (!r.success) { $('#lg-body').innerHTML = errorBox(r.message, muat); return; }
      st.data = r.data; gambar();
    };
    const gambar = () => {
      const d = st.data, k = d.kpi;
      $('#lg-body').innerHTML = `
        <div class="grid g-4 mb">${kpi({ label: 'Total Aktivitas', value: k.total, icon: 'history', chip: 'chip-lime', foot: 'Sejak aplikasi dipasang' })}${kpi({ label: 'Perubahan Nilai', value: k.perubahan, icon: 'file-pen-line', chip: 'chip-blue', foot: '7 hari terakhir' })}${kpi({ label: 'Finalisasi Rapor', value: k.finalisasi, icon: 'badge-check', chip: 'chip-mint', foot: '<span class="success-text">Kelas terkunci</span>' })}${kpi({ label: 'Akun Guru', value: k.akun, icon: 'user-cog', chip: 'chip-amber', foot: '<span class="warning-text">Pembaruan hak akses</span>' })}</div>
        <div class="card mb"><div class="filter-card">
          <div class="field"><label>Pengguna</label><select class="select" id="lf-u">${opts(S.boot.users.slice().sort((a, b) => a.nama.localeCompare(b.nama)), 'user_id', 'nama', st.user_id, 'Semua Pengguna')}</select></div>
          <div class="field"><label>Kategori Aksi</label><select class="select" id="lf-k">${opts(d.kategori, null, null, st.kategori, 'Semua Aksi')}</select></div>
          <div class="field"><label>Dari Tanggal</label><input class="input" type="date" id="lf-d" value="${st.dari}"></div><div class="field"><label>Sampai Tanggal</label><input class="input" type="date" id="lf-s" value="${st.sampai}"></div>
          <button class="btn btn-outline" id="lf-r">${ic('filter-x', 'ic-sm')} Reset</button></div></div>
        <div class="card"><div class="card-head"><div><h3 class="card-title">Riwayat Aktivitas Sistem</h3><p class="card-sub">${d.total} catatan${d.total > d.rows.length ? ` · menampilkan ${d.rows.length} terbaru` : ''}</p></div><div class="legend-inline"><span><span class="dot gray"></span> Nilai Lama</span><span><span class="dot green"></span> Nilai Baru</span></div></div>
          ${d.rows.length ? `<div class="table-wrap"><table class="tbl"><thead><tr><th>Pengguna</th><th>Aksi</th><th>Data</th><th>Nilai Lama → Nilai Baru</th><th>Waktu</th></tr></thead><tbody>
          ${d.rows.map(l => { const kt = KAT_LOG[l.kategori] || ['b-gray', 'circle']; return `<tr><td><div class="person">${avatar(l.nama_user, 'sm', l.user_id)}<b style="font-size:14px">${esc(l.nama_user)}</b></div></td><td><span class="badge ${kt[0]}">${ic(kt[1], 'ic-xs')} ${esc(l.kategori)}</span></td><td><b style="font-weight:600">${esc(l.aksi)}</b><div class="muted" style="font-size:13px">${esc(l.data)}</div></td>
            <td class="nowrap">${l.nilai_lama !== '' || l.nilai_baru !== '' ? `<span class="strike">${esc(fmt(l.nilai_lama, '∅'))}</span> ${ic('arrow-right', 'ic-xs')} <b class="success-text" style="font-size:15px">${esc(fmt(l.nilai_baru, '∅'))}</b>` : '<span class="muted">—</span>'}</td><td class="muted nowrap">${waktuPendek(l.waktu)}</td></tr>`; }).join('')}</tbody></table></div>`
            : empty({ icon: 'history', chip: 'chip-gray', title: 'Belum ada aktivitas pada filter ini' })}</div>`;
      const ubah = () => { st.user_id = $('#lf-u').value; st.kategori = $('#lf-k').value; st.dari = $('#lf-d').value; st.sampai = $('#lf-s').value; muat(); };
      ['lf-u', 'lf-k', 'lf-d', 'lf-s'].forEach(id => $('#' + id).onchange = ubah);
      $('#lf-r').onclick = () => { Object.assign(st, { user_id: '', kategori: '', dari: '', sampai: '' }); muat(); };
    };
    $('#lg-csv').onclick = () => {
      if (!st.data) return;
      const q = x => '"' + String(x === null || x === undefined ? '' : x).replace(/"/g, '""') + '"';
      unduhTeks(`jejak-audit-${S.today}.csv`, [['Waktu', 'Pengguna', 'Kategori', 'Aksi', 'Data', 'Nilai Lama', 'Nilai Baru']].concat(st.data.rows.map(l => [l.waktu, l.nama_user, l.kategori, l.aksi, l.data, l.nilai_lama, l.nilai_baru])).map(r => r.map(q).join(',')).join('\n'));
    };
    await muat();
  }
};

// ---------------------------------------------------------------- PENGATURAN SEKOLAH
// ---------------------------------------------------------------- KOP SURAT (pratinjau)
// Salinan kopHtml_ di server (src/core-3-laporan.js) agar pratinjau = hasil cetak. Diuji kesamaannya di test/test-kop.js.
/*KOP-AWAL*/
function kopCetakHtml(s) {
  const e = t => String(t === null || t === undefined ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const st = v => v === null || v === undefined ? '' : String(v).trim();
  const besar = 'font-size:16pt;font-weight:bold;line-height:1.32', kecil = 'font-size:10pt;font-weight:bold;line-height:1.32';
  const teks = [];
  if (st(s.kop_baris1)) teks.push('<div style="' + besar + '">' + e(st(s.kop_baris1).toUpperCase()) + '</div>');
  teks.push('<div style="' + besar + '">' + e(st(s.nama_sekolah).toUpperCase()) + '</div>');
  [s.kop_baris2, s.kop_baris3].forEach(b => { if (st(b)) teks.push('<div style="' + kecil + '">' + e(st(b)) + '</div>'); });
  if (st(s.alamat)) teks.push('<div style="' + kecil + '">' + st(s.alamat).split(/\r?\n/).map(e).join('<br>') + '</div>');
  const logo = s.logo_data ? '<img src="' + s.logo_data + '" alt="" style="width:118px;height:118px;object-fit:contain;display:block">' : '';
  return '<table class="kop" style="width:100%;border-collapse:collapse;font-family:' + "'Times New Roman',Times,'Liberation Serif',serif" + ';color:#000"><tr>' +
    '<td style="width:124px;padding:0;border:none;vertical-align:middle">' + logo + '</td>' +
    '<td style="padding:0 4px;border:none;vertical-align:middle;text-align:center">' + teks.join('') + '</td>' +
    '<td style="width:60px;padding:0;border:none"></td></tr></table>' +
    '<div style="border-top:3.5px solid #000;border-bottom:1px solid #000;height:1.5px;margin:7px 0 6px"></div>';
}
/*KOP-AKHIR*/
// Lebar isi halaman A4 cetak (210 mm − 2 × 13 mm) dalam piksel layar; pratinjau diperkecil sesuai lebar kotak
const LEBAR_KERTAS_PX = 695;
function skalakanKop(box) {
  const isi = box && box.firstElementChild; if (!isi) return;
  const k = Math.min(1, box.clientWidth / LEBAR_KERTAS_PX);
  isi.style.transform = `scale(${k})`;
  box.style.height = Math.ceil(isi.offsetHeight * k) + 'px';
}


PAGES.pengaturan = {
  title: 'Pengaturan Sekolah',
  async render(v, p, ctx) {
    const s = Object.assign({}, S.boot.pengaturan), ta = S.boot.ta_aktif;
    const hari = new Set(String(s.hari_sekolah).split(',').map(Number));
    v.innerHTML = `
      <section class="banner"><div><span class="banner-chip">${ic('sliders-horizontal', 'ic-sm')} Konfigurasi Sistem</span><h1>Pengaturan Sekolah</h1><p>Kelola identitas institusi, kop surat resmi, data kepala sekolah, pengingat jurnal, dan kebijakan nilai remedial.</p></div>
        <div class="banner-box">${ic('calendar', 'ic-sm')}<small>Semester aktif</small><b>${esc(ta ? ta.semester + ' ' + ta.tahun_ajaran : '-')}</b></div></section>
      <div class="grid g-main pg-kolom">
        <div class="card"><div class="card-head sep"><div class="card-titlebox"><span class="chipic chip-lime">${ic('school')}</span><div><h3 class="card-title">1. Identitas Sekolah</h3><p class="card-sub">Informasi dasar sekolah yang tampil pada sistem dan dokumen resmi.</p></div></div></div>
          <div class="form-grid fg-2"><div class="field span-all"><label>Nama Sekolah</label><input class="input" data-k="nama_sekolah" value="${esc(s.nama_sekolah)}"></div>
            <div class="field span-all"><label>Alamat Lengkap</label><textarea class="textarea" data-k="alamat" style="min-height:76px">${esc(s.alamat)}</textarea><span class="hint">Tekan Enter untuk memecah alamat menjadi dua baris di kop surat.</span></div>
            <div class="field"><label>Telepon Sekolah</label><input class="input" data-k="telepon" value="${esc(s.telepon)}"></div><div class="field"><label>Email Sekolah</label><input class="input" data-k="email_sekolah" value="${esc(s.email_sekolah)}"></div>
            <div class="field span-all"><label>Tanggal Hijriah di Beranda</label><select class="select" data-k="hijriah">${opts([{ v: '0', l: 'Tampilkan (perhitungan otomatis)' }, { v: 'mundur', l: 'Tampilkan, mundur 1 hari' }, { v: 'maju', l: 'Tampilkan, maju 1 hari' }, { v: 'off', l: 'Sembunyikan' }], 'v', 'l', s.hijriah || '0')}</select><span class="hint">Hari ini terbaca: <b id="pg-hijri">${esc(tglHijriah(S.today).replace(' · ', '') || '—')}</b>. Bila berbeda satu hari dari penetapan Kemenag, pilih mundur/maju 1 hari.</span></div></div></div>
        <div class="card"><div class="card-head sep"><div class="card-titlebox"><span class="chipic chip-blue">${ic('contact')}</span><div><h3 class="card-title">3. Kepala Sekolah</h3><p class="card-sub">Data pimpinan untuk pengesahan dokumen A4.</p></div></div></div>
          <div class="form-grid"><div class="field"><label>Nama Kepala Sekolah</label><input class="input" data-k="nama_kepsek" value="${esc(s.nama_kepsek)}"></div><div class="field"><label>NIP / NUPTK</label><input class="input" data-k="nip_kepsek" value="${esc(s.nip_kepsek)}"></div>
            <div class="field"><label>Kota (untuk tanggal tanda tangan)</label><input class="input" data-k="kota_ttd" value="${esc(s.kota_ttd)}"></div>
            <div class="note">${ic('info', 'ic-sm')} Ruang kosong untuk tanda tangan basah disediakan otomatis pada laporan, rapor, dan jurnal bulanan.</div></div></div>
      </div>
      <div class="card mt"><div class="card-head sep"><div class="card-titlebox"><span class="chipic chip-mint">${ic('file-text')}</span><div><h3 class="card-title">2. Kop &amp; Logo</h3><p class="card-sub">Unggah logo resmi dan atur teks kop surat dengan pratinjau langsung.</p></div></div></div>
        <div class="grid g-2 kop-kolom" style="gap:28px"><div class="form-grid" style="align-content:start">
          <div class="field"><label>Nama Yayasan (di atas nama sekolah)</label><input class="input" data-k="kop_baris1" value="${esc(s.kop_baris1)}" placeholder="YAYASAN MASJID AL-ISTIQOMAH"></div>
          <div class="field"><label>Baris keterangan 1</label><input class="input" data-k="kop_baris2" value="${esc(s.kop_baris2)}" placeholder="Izin Operasional Nomor : …"></div>
          <div class="field"><label>Baris keterangan 2</label><input class="input" data-k="kop_baris3" value="${esc(s.kop_baris3 || '')}" placeholder="Nomor Pokok Sekolah Nasional (NPSN): …"><span class="hint">Nama sekolah dan alamat diambil dari bagian 1. Kosongkan baris yang tidak dipakai.</span></div></div>
          <div class="form-grid" style="align-content:start"><div><div class="flex between" style="margin-bottom:8px"><span class="lbl">Pratinjau Langsung Kop Surat</span><span class="badge b-lime"><span class="dot green"></span> Live Preview</span></div><div class="kop-preview" id="pg-kop"></div></div>
          <div class="field"><label>Logo Sekolah</label><label class="drop drop-kecil" id="pg-drop"><input type="file" accept="image/png,image/jpeg,image/webp" hidden id="pg-file"><div id="pg-logo"></div><div><b>Klik untuk unggah logo</b><small>PNG atau JPG (rasio 1:1 disarankan). Gambar diperkecil otomatis.</small></div></label>${s.logo_data ? '<button class="link-danger" id="pg-hapus-logo" style="justify-self:start">Hapus logo</button>' : ''}</div></div></div></div>
      <div class="grid g-2 mt pg-kolom"><div class="pg-tumpuk">
        <div class="card"><div class="card-head sep"><div class="card-titlebox"><span class="chipic chip-amber">${ic('clock')}</span><div><h3 class="card-title">4. Pengingat Jurnal</h3><p class="card-sub">Jadwal email otomatis untuk guru yang belum mengisi jurnal.</p></div></div></div>
          <div class="form-grid"><div class="field"><label>Jam Pengingat (WIB)</label><select class="select" data-k="jam_pengingat">${opts(Array.from({ length: 17 }, (_, i) => ({ v: String(i + 5), l: String(i + 5).padStart(2, '0') + '.00' })), 'v', 'l', s.jam_pengingat)}</select><span class="hint">Email dikirim antara pukul tersebut hingga 1 jam sesudahnya bila jurnal belum diisi.</span></div>
            <div class="field"><label>Hari Sekolah Aktif</label><div class="chips" id="pg-hari">${[[1, 'Senin'], [2, 'Selasa'], [3, 'Rabu'], [4, 'Kamis'], [5, 'Jumat'], [6, 'Sabtu'], [7, 'Minggu']].map(([n, l]) => `<button type="button" class="chip ${hari.has(n) ? 'on' : ''}" data-h="${n}">${l}</button>`).join('')}</div></div>
            <div class="field"><label>Jam Pelajaran</label><input class="input" data-k="jam_pelajaran" value="${esc(s.jam_pelajaran)}"><span class="hint">Format: 07:30-08:10,08:10-08:50,… (jam ke-1, ke-2, dst.)</span></div></div></div>
        <div class="card"><div class="card-head sep"><div class="card-titlebox"><span class="chipic chip-gray">${ic('globe')}</span><div><h3 class="card-title">6. Alamat Aplikasi &amp; Email</h3><p class="card-sub">Dipakai untuk tombol di email pengingat dan notifikasi.</p></div></div></div>
          <div class="form-grid"><div class="field"><label>Alamat aplikasi (GitHub Pages)</label><input class="input" data-k="app_url" value="${esc(s.app_url)}" placeholder="https://namaanda.github.io/sigma-istiqomah/"></div>
            <button class="btn btn-outline" id="pg-tes" style="justify-self:start">${ic('mail', 'ic-sm')} Kirim Email Uji ke ${esc(S.user.email)}</button></div></div></div>
        <div class="card"><div class="card-head sep"><div class="card-titlebox"><span class="chipic chip-rose">${ic('list-x')}</span><div><h3 class="card-title">5. Aturan Remedial</h3><p class="card-sub">Kebijakan nilai setelah remedial, batas bawah nilai rapor, dan perhitungan kehadiran.</p></div></div></div>
          <label class="radio-card ${s.aturan_remedial !== 'PENUH' ? 'on' : ''}"><input type="radio" name="rem" value="KKM" ${s.aturan_remedial !== 'PENUH' ? 'checked' : ''}><div><b>Nilai maksimal = KKM</b><small>Nilai siswa setelah remedial dibatasi maksimal sebesar KKM mata pelajaran (misal: 75).</small></div></label>
          <label class="radio-card ${s.aturan_remedial === 'PENUH' ? 'on' : ''}"><input type="radio" name="rem" value="PENUH"><div><b>Nilai penuh sesuai hasil remedial</b><small>Nilai yang dipakai adalah nilai tertinggi antara nilai awal dan nilai remedial.</small></div></label>
          <div class="field" style="margin-top:18px"><label>Batas bawah nilai rapor (nilai akhir semester)</label>
            <div class="form-grid" style="grid-template-columns:repeat(3,minmax(0,1fr));gap:10px">${['7', '8', '9'].map(t => `<div class="field"><span class="hint" style="margin:0 0 4px">Kelas ${t}</span><input class="input" type="number" min="1" max="100" step="1" inputmode="numeric" data-k="batas_rapor_${t}" value="${esc(s['batas_rapor_' + t] || '')}" placeholder="tanpa batas"></div>`).join('')}</div>
            <span class="hint">Siswa yang nilai akhirnya di bawah batas wajib mengerjakan tugas perbaikan; setelah nilainya diisi guru, nilai rapornya menjadi batas ini. Bila guru menandai "Tidak mengumpulkan" (TM), nilai rapornya tetap nilai akhir. Kosongkan bila tidak ada batas.</span></div>
          <div class="field" style="margin-top:18px"><label>Persentase kehadiran (komponen nilai Kehadiran)</label><select class="select" data-k="aturan_hadir">${opts([{ v: 'alpa', l: 'Hanya Alpa yang mengurangi — Hadir ÷ (Hadir + Alpa)' }, { v: 'kecuali_sakit', l: 'Sakit tidak mengurangi — Hadir ÷ (Hadir + Izin + Alpa)' }, { v: 'semua', l: 'Sakit, Izin, dan Alpa mengurangi — Hadir ÷ semua pertemuan' }], 'v', 'l', s.aturan_hadir || 'alpa')}</select>
            <span class="hint">Berlaku untuk nilai yang belum difinalisasi. Nilai yang sudah final tidak berubah.</span></div>
</div>
      </div>
      ${aturanBaruHtml(s, ta)}
      <div class="save-bar"><span class="muted flex">${ic('circle-check', 'ic-sm')} <span id="pg-stat">Semua perubahan tersimpan.</span></span><div class="flex"><button class="btn btn-outline" id="pg-batal">Batal</button><button class="btn btn-primary" id="pg-ok">${ic('save', 'ic-sm')} Simpan Pengaturan</button></div></div>`;
    let ubah = false;
    App.guard = () => ubah ? 'Pengaturan belum disimpan.' : null;
    const tanda = () => { ubah = true; $('#pg-stat').textContent = 'Ada perubahan yang belum disimpan.'; };
    const kop = () => {
      $('#pg-logo').innerHTML = s.logo_data ? `<img src="${s.logo_data}" alt="Logo">` : `<span class="chipic chip-lime" style="margin:0 auto 10px;border-radius:50%">${ic('image-up')}</span>`;
      $('#pg-kop').innerHTML = `<div class="kop-skala"><div class="kop-kertas">${kopCetakHtml(s)}</div></div><div class="skel" style="height:8px;width:30%;margin:10px 0;animation:none"></div><div class="skel" style="height:8px;margin:8px 0;animation:none"></div><div class="skel" style="height:8px;width:82%;animation:none"></div>`;
      skalakanKop($('#pg-kop .kop-skala'));
      const img = $('#pg-kop img'); if (img && !img.complete) img.onload = () => skalakanKop($('#pg-kop .kop-skala'));
    };
    // kotak pratinjau ikut menyesuaikan saat lebar layar berubah
    if (window.ResizeObserver) { const ro = new ResizeObserver(() => { const b = $('#pg-kop .kop-skala'); if (b) skalakanKop(b); else ro.disconnect(); }); ro.observe($('#pg-kop')); }
    $$('[data-k]').forEach(i => i.addEventListener('input', () => { s[i.dataset.k] = i.value; tanda(); kop(); }));
    const hj = $('[data-k="hijriah"]'); if (hj) hj.addEventListener('change', () => { $('#pg-hijri').textContent = tglHijriah(S.today, hj.value).replace(' · ', '') || '—'; });
    pasangAturanBaru(s, tanda);
    $$('#pg-hari .chip').forEach(c => c.onclick = () => { const n = +c.dataset.h; hari.has(n) ? hari.delete(n) : hari.add(n); c.classList.toggle('on', hari.has(n)); tanda(); });
    $$('input[name=rem]').forEach(r => r.onchange = () => { s.aturan_remedial = r.value; $$('.radio-card').forEach(c => { const x = $('input[name=rem]', c); if (x) c.classList.toggle('on', x.checked); }); tanda(); });
    $('#pg-file').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { s.logo_data = await kecilkanGambar(f); kop(); tanda(); } catch (er) { toast(er.message, 'error'); } };
    const hl = $('#pg-hapus-logo'); if (hl) hl.onclick = e => { e.preventDefault(); s.logo_data = ''; kop(); tanda(); };
    $('#pg-batal').onclick = () => { ubah = false; App.route(true); };
    $('#pg-tes').onclick = async e => { const b = e.currentTarget; setBusy(b, true, 'Mengirim…'); const r = await api('email.tes', {}); setBusy(b, false); toast(IS_DEMO ? 'Mode demo: email tidak benar-benar dikirim.' : r.message, r.success ? 'success' : 'error'); };
    $('#pg-ok').onclick = async e => {
      const b = e.currentTarget; setBusy(b, true, 'Menyimpan…');
      const data = {}; ['nama_sekolah', 'alamat', 'telepon', 'email_sekolah', 'nama_kepsek', 'nip_kepsek', 'kota_ttd', 'kop_baris1', 'kop_baris2', 'kop_baris3', 'jam_pengingat', 'jam_pelajaran', 'app_url', 'aturan_remedial', 'logo_data', 'batas_rapor_7', 'batas_rapor_8', 'batas_rapor_9', 'hijriah', 'aturan_hadir', 'aturan_baru_mulai', 'bobot_akademik', 'bobot_praktik', 'mapel_praktik'].forEach(k => data[k] = s[k]);
      data.hari_sekolah = Array.from(hari).sort().join(',');
      const r = await api('pengaturan.simpan', data);
      setBusy(b, false); toast(r.message, r.success ? 'success' : 'error');
      if (r.success) { ubah = false; $('#pg-stat').textContent = 'Terakhir diperbarui hari ini, ' + new Date().toTimeString().slice(0, 5) + ' WIB.'; INFO_PUBLIK = null; await App.muatUlang(); }
    };
    kop();
  }
};

// ---------------------------------------------------------------- 7. ATURAN PENILAIAN BARU (bobot sekolah + perbaikan bertingkat)
const POLA_PRAKTIK = /pjok|penjas|jasmani|olah ?raga|seni|prakarya/i;
function pilihanSemester(ta) {
  const th = ta ? +String(ta.tahun_ajaran).slice(0, 4) : new Date().getFullYear(), out = [];
  for (let y = th; y <= th + 1; y++) ['Ganjil', 'Genap'].forEach(sm => out.push(`${y}/${y + 1} ${sm}`));
  return out;
}
function praktikAktif(s, m) { const v = String(s.mapel_praktik || ''); return v === '-' ? false : v ? v.split(',').includes(m.mapel_id) : POLA_PRAKTIK.test(m.nama_mapel); }
function aturanBaruHtml(s, ta) {
  const sem = pilihanSemester(ta); if (s.aturan_baru_mulai && !sem.includes(s.aturan_baru_mulai)) sem.unshift(s.aturan_baru_mulai);
  const baris = (k, label) => { const v = String(s[k] || '').split(','); return `<div class="field"><label>${label}</label><div class="ab-bobot" data-bobot="${k}">${KOMP.map(([kk, l], i) => `<div><span>${l === 'Ulangan Harian' ? 'UH' : l}</span><input class="input" type="number" min="0" max="100" step="1" inputmode="numeric" value="${esc(v[i] || '0')}" aria-label="${l} ${label}"></div>`).join('')}<div class="ab-total"><span>Total</span><b data-total></b></div></div></div>`; };
  return `<div class="card mt" id="pg-aturan"><div class="card-head sep"><div class="card-titlebox"><span class="chipic chip-lime">${ic('scale')}</span><div><h3 class="card-title">7. Aturan Penilaian Baru</h3><p class="card-sub">Bobot nilai ditetapkan sekolah (seragam untuk semua guru) dan tugas perbaikan bertingkat.</p></div></div></div>
    <div class="grid g-2" style="gap:28px;align-items:start"><div class="form-grid">
      <div class="field"><label>Mulai berlaku</label><select class="select" data-k="aturan_baru_mulai">${opts([{ v: '', l: 'Tidak dipakai (aturan lama)' }].concat(sem.map(x => ({ v: x, l: 'Semester ' + x.split(' ')[1] + ' ' + x.split(' ')[0] }))), 'v', 'l', s.aturan_baru_mulai || '')}</select><span class="hint">Semester sebelumnya tetap memakai aturan lama. Selama masa uji coba, guru bisa melihat hasilnya lewat <b>Pratinjau aturan</b> di Nilai Akhir Rapor tanpa mengubah nilai.</span></div>
      ${baris('bobot_akademik', 'Bobot mapel akademik (%)')}
      ${baris('bobot_praktik', 'Bobot mapel praktik (%)')}</div>
      <div class="form-grid"><div class="field"><label>Mapel praktik</label><div class="chips rapi" id="pg-praktik">${(S.boot.mapel || []).map(m => `<button type="button" class="chip ${praktikAktif(s, m) ? 'on' : ''}" data-m="${m.mapel_id}">${esc(m.nama_mapel)}</button>`).join('')}</div><span class="hint" id="pg-praktik-h">${s.mapel_praktik ? 'Mapel yang dipilih memakai bobot praktik; lainnya memakai bobot akademik.' : 'Dipilih otomatis dari nama mapel (PJOK, Seni Budaya, Prakarya). Ketuk untuk mengubah.'}</span></div>
        <div class="note info">${ic('info', 'ic-sm')}<span>Saat aturan ini berlaku: guru tidak lagi mengatur atau memfinalisasi bobot. Nilai rapor hasil tugas perbaikan tetap tepat di batas bawah. Bila nilai perbaikan ≥ KKM ditandai <b>tuntas setelah perbaikan</b>, bila di bawah KKM ditandai <b>pendampingan lanjutan</b>. Predikatnya paling tinggi C dan deskripsinya mengikuti capaian sebenarnya. Tidak ada peringkat siswa.</span></div></div></div></div>`;
}
function pasangAturanBaru(s, tanda) {
  $$('#pg-aturan [data-bobot]').forEach(box => {
    const k = box.dataset.bobot, inps = $$('input', box);
    const segar = () => { const a = inps.map(i => Math.max(0, Math.min(100, Math.round(+i.value || 0)))), t = a.reduce((x, y) => x + y, 0); const el = $('[data-total]', box); el.textContent = t + '%'; el.classList.toggle('danger-text', t !== 100); return a; };
    inps.forEach(i => i.addEventListener('input', () => { s[k] = segar().join(','); tanda(); }));
    segar();
  });
  $$('#pg-praktik .chip').forEach(c => c.onclick = () => {
    c.classList.toggle('on');
    const on = $$('#pg-praktik .chip.on').map(x => x.dataset.m);
    s.mapel_praktik = on.length ? on.join(',') : '-';
    $('#pg-praktik-h').textContent = 'Mapel yang dipilih memakai bobot praktik; lainnya memakai bobot akademik.'; tanda();
  });
  const mulai = $('#pg-aturan [data-k="aturan_baru_mulai"]'); if (mulai) mulai.addEventListener('change', () => { s.aturan_baru_mulai = mulai.value; tanda(); });
}

// ---------------------------------------------------------------- PERGANTIAN SEMESTER (kurikulum)
// Cek kesiapan semester aktif, lalu pindah ke semester berikutnya dengan satu tombol.
PAGES.semester = {
  title: 'Pergantian Semester',
  async render(v, p, ctx) {
    const ta = S.boot.ta_aktif;
    v.innerHTML = `<section class="banner"><div><span class="banner-chip">${ic('shield-check', 'ic-sm')} Panel Admin Kurikulum</span><h1>Pergantian Semester</h1><p>Pindahkan SIGMA ke semester berikutnya. Semester lama disimpan sebagai arsip: tetap bisa dilihat di Riwayat &amp; Arsip, tidak bisa diubah.</p></div>
      <div class="banner-box">${ic('calendar', 'ic-sm')}<small>Semester aktif</small><b>${esc(ta ? ta.semester + ' ' + ta.tahun_ajaran : '-')}</b></div></section><div id="sm-body">${skelBlock(420)}</div>`;
    const r = await api('semester.cek', {}, { segar: true });
    if (!ctx.alive()) return;
    if (!r.success) { $('#sm-body').innerHTML = errorBox(r.message, () => this.render(v, p, ctx)); return; }
    this.gambar(v, p, ctx, r.data);
  },
  gambar(v, p, ctx, d) {
    const c = d.cek, nx = d.berikut, uji = !!d.aktif.uji_coba;
    const siapNilai = c.nilai.final >= c.nilai.total, siapBobot = c.bobot.final >= c.bobot.total, siapAju = !c.pengajuan, siapWaktu = !d.berjalan, siap = siapNilai && siapBobot && siapAju && siapWaktu;
    // Semester uji coba: yang belum final tidak dianggap masalah — ditampilkan sebagai catatan evaluasi
    const baris = (ok, ikon, judul, angka, ket, daftar, tegas) => { const lunak = uji && !tegas; return `<div class="sm-cek ${ok ? 'ok' : lunak ? 'info' : 'warn'}">
      <span class="chipic sm ${ok ? 'chip-mint' : lunak ? 'chip-blue' : 'chip-amber'}">${ic(ok ? 'circle-check' : ikon)}</span>
      <div class="grow"><div class="flex between flex-wrap" style="gap:8px"><b>${judul}</b><span class="badge ${ok ? 'b-success' : lunak ? 'b-gray' : 'b-warning'}">${angka}</span></div><p class="muted" style="margin:4px 0 0;font-size:13px">${ket}</p>${daftar || ''}</div></div>`; };
    const tabel = (list, kolom) => list.length ? `<details class="sm-detail"><summary>Lihat ${list.length} yang belum</summary><div class="table-wrap"><table class="tbl"><thead><tr>${kolom.map(k => `<th>${k[1]}</th>`).join('')}</tr></thead><tbody>${list.map(x => `<tr>${kolom.map(k => `<td>${esc(x[k[0]])}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>` : '';
    $('#sm-body').innerHTML = `<div class="grid g-main mb">
      <div class="card"><div class="card-head sep"><div class="card-titlebox"><span class="chipic chip-lime">${ic('clipboard-check')}</span><div><h3 class="card-title">${uji ? 'Catatan Uji Coba' : 'Cek Kesiapan'} ${esc(d.aktif.label)}</h3><p class="card-sub">${uji ? 'Semester uji coba: daftar ini untuk evaluasi, tidak menghalangi pindah semester' : 'Selesaikan yang masih kuning sebelum pindah semester'}</p></div></div></div>
        <div class="sm-list">
          ${baris(siapWaktu, 'clock', 'Semester ini sudah selesai', siapWaktu ? 'Selesai' : 'Berjalan s.d. ' + tglPendek(d.aktif.tgl_selesai), siapWaktu ? `Periode ${esc(d.aktif.label)} berakhir ${tglPendek(d.aktif.tgl_selesai)}.` : `Setelah pindah, nilai, kehadiran, dan jurnal bertanggal sampai ${tglPendek(d.aktif.tgl_selesai)} tidak bisa diisi lagi. Sebaiknya pindah setelah rapor dibagikan.`, '', true)}
          ${baris(siapNilai, 'award', 'Nilai akhir rapor sudah final', `${c.nilai.final}/${c.nilai.total} kelas-mapel`, siapNilai ? 'Semua nilai akhir sudah difinalisasi guru.' : uji ? 'Bahan evaluasi: guru dan kelas yang belum sampai finalisasi selama uji coba.' : 'Nilai yang belum final tidak bisa difinalisasi lagi setelah semester berganti.', tabel(c.nilai.belum, [['guru', 'Guru'], ['mapel', 'Mapel'], ['kelas', 'Kelas'], ['status', 'Status']]))}
          ${baris(siapBobot, 'sliders-horizontal', 'Bobot nilai sudah final', `${c.bobot.final}/${c.bobot.total} guru-mapel`, siapBobot ? 'Semua guru sudah memfinalisasi bobot.' : uji ? 'Bahan evaluasi: di semester berikutnya bobot wajib final sebelum nilai akhir.' : 'Bobot wajib final sebelum nilai akhir bisa difinalisasi.', tabel(c.bobot.belum, [['guru', 'Guru'], ['mapel', 'Mapel']]))}
          ${baris(siapAju, 'file-pen-line', 'Tidak ada pengajuan yang menunggu', c.pengajuan ? `${c.pengajuan} menunggu` : 'Beres', siapAju ? 'Tidak ada pengajuan perubahan yang perlu diproses.' : 'Proses dulu di menu <a href="#/pengajuan">Pengajuan Nilai</a>.')}
        </div>
        <div class="note ${siap ? 'ok' : uji ? 'info' : 'warn'}" style="margin-top:16px">${ic(siap ? 'circle-check' : 'info', 'ic-sm')}<span>${siap ? 'Semua siap. Semester bisa dipindahkan.' : uji ? `${esc(d.aktif.label)} adalah masa <b>uji coba</b>: yang belum final tidak masalah dan semester bisa langsung dipindahkan. Datanya tetap tersimpan di arsip sebagai bahan evaluasi. Aturan finalisasi berlaku penuh mulai ${esc(nx.label)}.` : 'Pindah semester tetap bisa dilakukan, tetapi data yang belum selesai ikut terkunci di arsip. Bila terlanjur, semester lama bisa diaktifkan kembali di <a href="#/master">Data Master → Tahun Ajaran</a>.'}</span></div>
      </div>
      <div class="card"><div class="card-head sep"><div class="card-titlebox"><span class="chipic chip-amber">${ic('calendar-sync')}</span><div><h3 class="card-title">Semester Berikutnya</h3><p class="card-sub">${esc(d.aktif.label)} → ${esc(nx.label)}</p></div></div></div>
        <div class="sm-tujuan"><small>Pindah ke</small><b>${esc(nx.semester)} ${esc(nx.tahun_ajaran)}</b></div>
        <div class="form-grid fg-2" style="margin-top:16px"><div class="field"><label>Tanggal mulai</label><input class="input" type="date" id="sm-mulai" value="${esc(nx.tgl_mulai)}"></div><div class="field"><label>Tanggal selesai</label><input class="input" type="date" id="sm-selesai" value="${esc(nx.tgl_selesai)}"></div></div>
        <label class="check" style="margin-top:6px;align-items:flex-start"><input type="checkbox" id="sm-salin" checked> <span>Salin mapel, kelas, jadwal mengajar &amp; bobot guru<br><span class="muted" style="font-size:13px">${d.salin.guru} guru • ${d.salin.penugasan} mapel-kelas • ${d.salin.jadwal} jadwal • ${d.salin.bobot} bobot</span></span></label>
        ${d.naik ? `<label class="check" style="margin-top:10px;align-items:flex-start"><input type="checkbox" id="sm-naik" checked> <span>Sekalian <b>kenaikan kelas</b> (7→8, 8→9, kelas 9 lulus)<br><span class="muted" style="font-size:13px">${d.naik.naik} siswa naik • ${d.naik.lulus} siswa lulus${d.naik.lewat ? ` • <span class="warning-text">${d.naik.lewat} dilewati (kelas tujuan belum ada${d.naik.contoh_lewat.length ? ': ' + esc(d.naik.contoh_lewat.join(', ')) : ''})</span>` : ''}</span></span></label>` : ''}
        <ul class="sm-ket">
          <li>${esc(d.aktif.label)} menjadi <b>arsip</b>: bisa dilihat, tidak bisa diubah.${d.naik ? ' Daftar siswa per kelas di arsip tetap seperti semester itu.' : ''}</li>
          <li>Bobot nilai terbawa tetapi <b>terbuka</b>; guru meninjau lalu menekan Finalisasi Bobot lagi.</li>
          <li>Guru bisa menyesuaikan jadwal baru di menu Profil Saya.</li>
        </ul>
        <button class="btn btn-dark btn-block" id="sm-go" style="margin-top:8px">${ic('calendar-sync', 'ic-sm')} Pindah ke ${esc(nx.semester)} ${esc(nx.tahun_ajaran)}</button>
      </div></div>
      <div class="card"><div class="card-head"><div><h3 class="card-title">Riwayat Semester</h3><p class="card-sub">Periode dan status setiap semester. Ubah tanggal atau aktifkan kembali di <a href="#/master">Data Master → Tahun Ajaran</a>.</p></div></div>
        <div class="table-wrap"><table class="tbl"><thead><tr><th>Semester</th><th>Periode</th><th>Status</th></tr></thead><tbody>
        ${d.riwayat.map(t => `<tr style="${t.status === 'Aktif' ? 'background:#FEF8EC' : ''}"><td class="b">${esc(t.label)}</td><td class="muted">${tglPendek(t.tgl_mulai)} – ${tglPendek(t.tgl_selesai)}</td><td>${t.status === 'Aktif' ? `<span class="badge b-success"><span class="dot green"></span> Aktif</span>` : badge('Arsip')}</td></tr>`).join('')}</tbody></table></div></div>`;
    $('#sm-go').onclick = async e => {
      const btn = e.currentTarget, mulai = $('#sm-mulai').value, selesai = $('#sm-selesai').value, salin = $('#sm-salin').checked, naik = !!($('#sm-naik') && $('#sm-naik').checked);
      if (!mulai || !selesai || selesai <= mulai) { toast('Isi tanggal mulai dan selesai semester dengan benar.', 'warning'); return; }
      const sisa = [];
      if (!siapWaktu && !uji) sisa.push(`<li>${esc(d.aktif.label)} masih berjalan sampai <b>${tglPendek(d.aktif.tgl_selesai)}</b></li>`);
      if (uji) { /* semester uji coba: tidak perlu peringatan */ }
      else if (!siapNilai) sisa.push(`<li><b>${c.nilai.total - c.nilai.final}</b> nilai akhir kelas-mapel belum final</li>`);
      if (!uji && !siapBobot) sisa.push(`<li><b>${c.bobot.total - c.bobot.final}</b> bobot guru-mapel belum final</li>`);
      if (!uji && !siapAju) sisa.push(`<li><b>${c.pengajuan}</b> pengajuan masih menunggu</li>`);
      const el = await confirmDialog({
        title: `Pindah ke ${nx.semester} ${nx.tahun_ajaran}?`, icon: 'calendar-sync', chip: sisa.length ? 'chip-amber' : 'chip-lime',
        text: `Semester baru berlaku <b>${tglPendek(mulai)} – ${tglPendek(selesai)}</b>. ${esc(d.aktif.label)} menjadi arsip${uji ? ' (data uji coba tetap tersimpan untuk evaluasi)' : ''} dan tidak bisa diubah lagi.${salin ? ' Mapel, kelas, jadwal, dan bobot guru disalin; bobot perlu difinalisasi ulang.' : ' Guru mengatur mapel, kelas, dan jadwal dari awal di Profil Saya.'}${naik ? ` <b>${d.naik.naik} siswa naik kelas dan ${d.naik.lulus} siswa lulus.</b>` : ''}${uji && !siapWaktu ? `<br><br>Catatan: ${esc(d.aktif.label)} masih berjalan sampai ${tglPendek(d.aktif.tgl_selesai)}; tanggal sebelum itu tidak bisa diisi lagi setelah pindah.` : ''}`,
        extra: sisa.length ? `<div class="note warn" style="margin-top:14px">${ic('circle-alert', 'ic-sm')}<div>Masih ada yang belum selesai:<ul style="margin:6px 0 0;padding-left:18px">${sisa.join('')}</ul></div></div><label class="check" style="margin-top:12px"><input type="checkbox" id="sm-paham"> <span>Saya mengerti dan tetap ingin pindah semester</span></label>` : '',
        ok: 'Ya, Pindah Semester', returnEl: true, validate: el => { const cb = $('#sm-paham', el); if (cb && !cb.checked) { toast('Centang pernyataan dulu bila tetap ingin pindah.', 'warning'); return false; } return true; }
      });
      if (!el) return;
      setBusy(btn, true, 'Memindahkan…');
      const r = await api('semester.ganti', { tahun_ajaran: nx.tahun_ajaran, semester: nx.semester, tgl_mulai: mulai, tgl_selesai: selesai, salin, naik_kelas: naik });
      if (!r.success) { setBusy(btn, false); toast(r.message, 'error', 7000); return; }
      await App.muatUlang();
      toast(r.message + (salin ? ` Disalin: ${r.data.salin.penugasan} mapel-kelas, ${r.data.salin.jadwal} jadwal, ${r.data.salin.bobot} bobot.` : ''), 'success', 8000);
      if (ctx.alive()) this.render(v, p, ctx);
    };
  }
};
