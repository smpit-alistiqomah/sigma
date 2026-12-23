// ================================================================ AGENDA KELAS
// Buku agenda harian per kelas, disusun otomatis dari Jurnal Mengajar (guru tidak mengisi apa pun lagi).
// Guru melihat agenda kelas yang ia ajar (tanpa bisa mengubah); wali kelas & kurikulum mencetak per bulan.

// Bulan-bulan di semester aktif sampai bulan ini, terbaru dulu
function bulanAgenda() {
  const ta = S.boot.ta_aktif || {}, akhir = String(S.today < (ta.tgl_selesai || S.today) ? S.today : ta.tgl_selesai).slice(0, 7);
  let b = String(ta.tgl_mulai || S.today).slice(0, 7); const out = [];
  while (b <= akhir && out.length < 14) { out.push(b); const [y, m] = b.split('-').map(Number); b = m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}`; }
  if (!out.length) out.push(S.today.slice(0, 7));
  return out.reverse();
}
const labelBulan = b => { const [y, m] = b.split('-'); return `${BULAN[+m - 1]} ${y}`; };
const namaHariTgl = (h, t) => `${h}, ${tglIndo(t)}`;

PAGES.agenda = {
  title: 'Agenda Kelas',
  async render(v, p, ctx) {
    const admin = isAdmin(), saya = S.user.user_id;
    const ajar = uniq((S.boot.penugasan || []).filter(x => x.user_id === saya).map(x => x.kelas_id));
    let pilihan = admin ? S.boot.kelas.slice().sort(urutKelas) : S.boot.kelas.filter(k => (S.user.wali_kelas || []).includes(k.kelas_id) || ajar.includes(k.kelas_id))
      .sort((a, b) => ((S.user.wali_kelas || []).includes(b.kelas_id) - (S.user.wali_kelas || []).includes(a.kelas_id)) || urutKelas(a, b));
    if (!pilihan.length) { v.innerHTML = `<div class="page-head"><h1 class="page-title">Agenda Kelas</h1></div><div class="card">${empty({ icon: 'notebook-text', title: 'Belum ada kelas', text: 'Agenda kelas tampil setelah Anda mengajar di suatu kelas atau menjadi wali kelas.' })}</div>`; return; }
    const bulan = bulanAgenda();
    const st = this.st = { kelas_id: p.get('kelas') !== null ? p.get('kelas') : (admin ? '' : pilihan[0].kelas_id), bulan: bulan.includes(p.get('bulan')) ? p.get('bulan') : bulan[0], saring: 'semua', ctx, data: null };
    v.innerHTML = `
      <div class="page-head"><div><h1 class="page-title">Agenda Kelas</h1><p class="page-sub">Tersusun otomatis dari jurnal mengajar setiap guru. Wali kelas mencetaknya per bulan untuk dikumpulkan ke kurikulum.</p></div>
        <div class="head-actions ag-pilih">
          <select class="select" id="ag-kelas" aria-label="Kelas">${admin ? `<option value="" ${st.kelas_id === '' ? 'selected' : ''}>Semua kelas (rekap)</option>` : ''}${opts(pilihan, 'kelas_id', k => 'Kelas ' + k.nama_kelas + ((S.user.wali_kelas || []).includes(k.kelas_id) ? ' (wali)' : ''), st.kelas_id)}</select>
          <select class="select" id="ag-bulan" aria-label="Bulan">${opts(bulan.map(b => ({ b, l: labelBulan(b) })), 'b', 'l', st.bulan)}</select>
          <button class="btn btn-primary" id="ag-cetak" hidden>${ic('printer', 'ic-sm')} Cetak Agenda</button>
        </div></div>
      <div id="ag-body">${skelBlock(420)}</div>`;
    $('#ag-kelas').onchange = e => { st.kelas_id = e.target.value; st.saring = 'semua'; this.muat(); };
    $('#ag-bulan').onchange = e => { st.bulan = e.target.value; this.muat(); };
    $('#ag-cetak').onclick = () => this.cetak();
    this.muat();
  },
  async muat() {
    const st = this.st, body = $('#ag-body'); body.style.opacity = '.55';
    const r = st.kelas_id ? await api('agenda.data', { kelas_id: st.kelas_id, bulan: st.bulan }) : await api('agenda.rekap', { bulan: st.bulan });
    if (!st.ctx.alive()) return;
    body.style.opacity = '';
    if (!r.success) { body.innerHTML = errorBox(r.message, () => this.muat()); return; }
    st.data = r.data;
    $('#ag-cetak').hidden = !(st.kelas_id && r.data.bisa_cetak);
    st.kelas_id ? this.gambar() : this.rekap();
  },
  // ---------- kurikulum: kelengkapan semua kelas ----------
  rekap() {
    const d = this.st.data, rows = d.rows, total = rows.reduce((a, x) => a + x.belum, 0);
    $('#ag-body').innerHTML = `
      <div class="grid g-3 mb ag-kpi">
        ${kpi({ label: 'Kelas', value: rows.length, icon: 'school', chip: 'chip-lime' })}
        ${kpi({ label: 'Jam Pelajaran Terisi', value: rows.reduce((a, x) => a + x.terisi, 0), icon: 'notebook-text', chip: 'chip-mint' })}
        ${kpi({ label: 'Belum Diisi Guru', value: total, icon: 'clock-alert', chip: total ? 'chip-rose' : 'chip-mint', valueClass: total ? 'danger-text' : '' })}
      </div>
      <div class="card"><div class="card-head"><div><h3 class="card-title">Kelengkapan Agenda Kelas — ${esc(d.bulan_label)}</h3><p class="card-sub">Jam pelajaran di jadwal yang sudah diisi jurnalnya oleh guru. Buka kelas untuk melihat atau mencetak agendanya.</p></div></div>
        <div class="table-wrap"><table class="tbl ag-rekap"><thead><tr><th>Kelas</th><th>Wali Kelas</th><th class="n">Terisi</th><th class="n">Belum Diisi</th><th style="min-width:180px">Kelengkapan</th><th></th></tr></thead><tbody>
        ${rows.map(x => `<tr><td class="b nowrap">${esc(x.nama_kelas)}</td><td>${esc(x.wali)}</td><td class="n">${x.terisi}</td><td class="n ${x.belum ? 'danger-text b' : ''}">${x.belum}</td>
          <td>${x.persen === null ? '<span class="muted">Belum ada jadwal</span>' : `<div class="ag-bar"><div class="bar ${x.persen >= 95 ? 'green' : 'amber'}"><i style="width:${x.persen}%"></i></div><b>${x.persen}%</b></div>`}</td>
          <td class="r"><button class="btn btn-outline btn-sm" data-buka="${x.kelas_id}">${ic('eye', 'ic-sm')} Buka</button></td></tr>`).join('')}
        </tbody></table></div></div>`;
    $$('[data-buka]').forEach(b => b.onclick = () => { this.st.kelas_id = b.dataset.buka; $('#ag-kelas').value = b.dataset.buka; this.muat(); });
  },
  // ---------- agenda satu kelas ----------
  gambar() {
    const st = this.st, d = st.data, saya = S.user.user_id, r = d.ringkas;
    const hari = d.hari.slice().reverse();     // terbaru di atas
    const tampil = st.saring === 'belum' ? hari.filter(h => h.belum) : hari;
    const sel = b => {
      const ttd = b.isi && d.ttd[b.user_id];
      return `<tr class="${b.isi ? '' : 'ag-belum'}${b.user_id === saya ? ' ag-saya' : ''}">
        <td class="nowrap ag-jam"><b>${esc(b.jam_ke)}</b><div class="muted">${esc(b.waktu || '')}</div></td>
        <td class="b">${esc(b.mapel)}</td>
        <td>${b.isi ? esc(b.materi || '-') : `<span class="badge b-warning">${ic('clock-alert', 'ic-xs')} Belum diisi</span>${b.user_id === saya ? ` <a class="btn btn-primary btn-sm ag-isi" href="#/jurnal?tanggal=${b.tanggal}&kelas=${d.kelas.kelas_id}&mapel=${b.mapel_id}&jam=${encodeURIComponent(b.jam_ke)}">${ic('pencil', 'ic-sm')} Isi Jurnal</a>` : ''}`}</td>
        <td class="ag-th">${b.tidak_hadir ? esc(b.tidak_hadir) : '<span class="muted">-</span>'}</td>
        <td class="nowrap">${esc(b.guru)}</td>
        <td class="ag-ttd">${ttd ? `<img src="${esc(ttd)}" alt="Tanda tangan ${esc(b.guru)}">` : b.isi ? '<span class="muted" title="Guru belum membuat tanda tangan digital">—</span>' : ''}</td></tr>`;
    };
    $('#ag-body').innerHTML = `
      <div class="card mb ag-id"><div class="ag-id-isi">
        <div><span class="lbl">Kelas</span><b>${esc(d.kelas.nama_kelas)}</b></div>
        <div><span class="lbl">Wali Kelas</span><b>${esc(d.wali.nama || '-')}</b></div>
        <div><span class="lbl">Kepala Sekolah</span><b>${esc(d.kepsek.nama || '-')}</b></div>
        <div><span class="lbl">Periode</span><b>${esc(d.bulan_label)}</b><span class="muted">${esc(d.ta_label)}</span></div>
      </div></div>
      <div class="grid g-3 mb ag-kpi">
        ${kpi({ label: 'Hari Sekolah', value: r.hari, icon: 'calendar-days', chip: 'chip-lime' })}
        ${kpi({ label: 'Jam Pelajaran Terisi', value: r.terisi, icon: 'notebook-text', chip: 'chip-mint' })}
        ${kpi({ label: 'Belum Diisi Guru', value: r.belum, icon: 'clock-alert', chip: r.belum ? 'chip-rose' : 'chip-mint', valueClass: r.belum ? 'danger-text' : '' })}
      </div>
      ${!d.bisa_cetak ? `<div class="note mb">${ic('eye', 'ic-sm')} <span>Anda melihat agenda kelas ini tanpa bisa mengubahnya. Isi jurnal Anda sendiri melalui menu <b>Jurnal Mengajar</b>, nanti otomatis tercatat di sini.</span></div>` : ''}
      ${!d.ttd[saya] && d.hari.some(h => h.baris.some(b => b.isi && b.user_id === saya)) ? `<div class="note warn mb" style="align-items:center">${ic('signature', 'ic-sm')}<span style="flex:1">Anda belum membuat tanda tangan digital. Buat sekali di Profil Saya, lalu otomatis tampil di semua agenda.</span><a class="btn btn-outline btn-sm" href="#/profil">Buat Tanda Tangan</a></div>` : ''}
      ${d.bisa_cetak && d.tanpa_ttd.length ? `<p class="hint mb">${ic('info', 'ic-xs')} Belum punya tanda tangan digital: ${d.tanpa_ttd.map(esc).join(', ')}. Kolom TTD mereka kosong di cetakan dan bisa ditandatangani langsung.</p>` : ''}
      <div class="flex between flex-wrap mb" style="gap:10px;align-items:center">
        <div class="seg" id="ag-saring"><button data-s="semua" class="${st.saring === 'semua' ? 'on' : ''}">Semua hari</button><button data-s="belum" class="${st.saring === 'belum' ? 'on' : ''}">Ada yang belum diisi${r.belum ? ` (${hari.filter(h => h.belum).length})` : ''}</button></div>
        <span class="muted" style="font-size:13px">Terbaru di atas</span>
      </div>
      ${tampil.length ? tampil.map(h => `
        <div class="card mb ag-hari">
          <div class="ag-hari-head"><h3>${esc(namaHariTgl(h.hari, h.tanggal))}${h.tanggal === S.today ? ' <span class="badge b-dark">Hari ini</span>' : ''}</h3>
            ${h.libur ? badge('Libur: ' + h.libur, 'b-gray') : h.belum ? `<span class="badge b-warning">${h.belum} jam belum diisi</span>` : h.baris.length ? badge('Lengkap', 'b-success') : badge('Tidak ada jadwal', 'b-gray')}</div>
          ${h.baris.length ? `<div class="table-wrap"><table class="tbl ag-tbl"><thead><tr><th>Jam ke</th><th>Mata Pelajaran</th><th>Materi</th><th>Siswa Tidak Hadir</th><th>Guru</th><th>TTD</th></tr></thead>
            <tbody>${h.baris.map(b => sel(Object.assign({ tanggal: h.tanggal }, b))).join('')}</tbody></table></div>` : `<p class="muted" style="margin:0">${h.libur ? 'Tidak ada kegiatan belajar.' : 'Belum ada jurnal.'}</p>`}
        </div>`).join('') : `<div class="card">${empty({ icon: 'circle-check', chip: 'chip-mint', title: st.saring === 'belum' ? 'Semua jam sudah diisi' : 'Belum ada agenda bulan ini', text: st.saring === 'belum' ? 'Tidak ada jam pelajaran yang jurnalnya belum diisi.' : 'Agenda muncul setelah guru mengisi jurnal mengajar.' })}</div>`}`;
    $$('#ag-saring button').forEach(b => b.onclick = () => { st.saring = b.dataset.s; this.gambar(); });
  },
  // ---------- cetak per bulan (dibuat di perangkat; tanda tangan tidak dikirim berulang dari server) ----------
  htmlCetak() {
    const d = this.st.data, e = esc, akhirBulan = d.bulan < S.today.slice(0, 7);
    const tglTtd = akhirBulan ? tglIndo(d.hari.length ? d.hari[d.hari.length - 1].tanggal : d.bulan + '-28') : d.tgl_cetak;
    let no = 0, rows = '';
    d.hari.forEach(h => {
      if (h.libur && !h.baris.length) { rows += `<tr><td class="c">${++no}</td><td>${e(h.hari)},<br>${e(tglIndo(h.tanggal))}</td><td colspan="6" class="mut"><i>Libur: ${e(h.libur)}</i></td></tr>`; return; }
      if (!h.baris.length) return;
      h.baris.forEach((b, i) => {
        const ttd = b.isi && d.ttd[b.user_id];
        rows += `<tr>${i === 0 ? `<td class="c" rowspan="${h.baris.length}">${++no}</td><td rowspan="${h.baris.length}" class="nowrap">${e(h.hari)},<br>${e(tglIndo(h.tanggal))}</td>` : ''}
          <td class="c">${e(b.jam_ke)}</td><td>${e(b.mapel)}</td><td>${b.isi ? e(b.materi || '-') : '<i class="mut">Belum diisi</i>'}</td><td>${b.tidak_hadir ? e(b.tidak_hadir) : '-'}</td><td>${e(b.guru)}</td>
          <td class="c" style="height:30px">${ttd ? `<img src="${e(ttd)}" style="height:26px;max-width:92px;object-fit:contain">` : ''}</td></tr>`;
      });
    });
    const ttdWali = d.ttd_wali ? `<img src="${e(d.ttd_wali)}" style="height:46px;max-width:150px;object-fit:contain;display:block;margin:6px auto 6px">` : '<div style="height:58px"></div>';
    const isi = `${d.kop}
      <div class="judul">AGENDA KELAS</div><div class="sub">Bulan ${e(d.bulan_label)} • ${e(d.ta_label)}</div>
      <table class="box id" style="margin-bottom:10px"><tr><td class="mut" style="width:14%">Kelas</td><td class="b" style="width:36%">${e(d.kelas.nama_kelas)}</td><td class="mut" style="width:18%">Jam terisi</td><td>${d.ringkas.terisi} jam pelajaran</td></tr>
        <tr><td class="mut">Wali Kelas</td><td class="b">${e(d.wali.nama || '-')}</td><td class="mut">Belum diisi</td><td>${d.ringkas.belum} jam pelajaran</td></tr></table>
      <table class="t ag"><thead><tr><th class="c" style="width:4%">No</th><th style="width:13%">Hari / Tanggal</th><th class="c" style="width:7%">Jam ke</th><th style="width:15%">Mata Pelajaran</th><th>Materi</th><th style="width:15%">Siswa Tidak Hadir</th><th style="width:15%">Nama Guru</th><th class="c" style="width:11%">TTD</th></tr></thead>
        <tbody>${rows || '<tr><td colspan="8" class="c mut">Belum ada agenda.</td></tr>'}</tbody></table>
      <table class="ttd" style="margin-top:22px;page-break-inside:avoid"><tr>
        <td style="width:50%">Mengetahui,<br>Kepala Sekolah<div style="height:58px"></div><b><u>${e(d.kepsek.nama || '........................................')}</u></b><br>${d.kepsek.nip ? 'NIP. ' + e(d.kepsek.nip) : ''}</td>
        <td style="width:50%">${e(d.kota)}, ${e(tglTtd)}<br>Wali Kelas ${e(d.kelas.nama_kelas)}${ttdWali}<b><u>${e(d.wali.nama || '........................................')}</u></b><br>${d.wali.nip ? 'NIP. ' + e(d.wali.nip) : ''}</td>
      </tr></table>`;
    return `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>Agenda Kelas ${e(d.kelas.nama_kelas)} ${e(d.bulan_label)}</title><style>${d.css}
      .ag td{font-size:9.5px}.ag thead{display:table-header-group}.ag tr{page-break-inside:avoid}.nowrap{white-space:nowrap}</style></head><body>${isi}</body></html>`;
  },
  cetak() {
    const d = this.st.data, html = this.htmlCetak();
    modal({
      title: `Agenda Kelas ${d.kelas.nama_kelas} — ${d.bulan_label}`, size: 'xl', icon: 'printer', chip: 'chip-lime', noFocus: true,
      sub: `Pratinjau cetak A4 • ${d.ringkas.terisi} jam terisi${d.ringkas.belum ? ` • <b>${d.ringkas.belum} belum diisi</b>` : ''}`,
      body: `<div class="ag-pratinjau"><iframe title="Pratinjau agenda kelas"></iframe></div>`,
      // halaman A4 (±820px) diperkecil agar muat di layar, termasuk HP
      onOpen: el => { const w = $('.ag-pratinjau', el), f = $('iframe', w); f.srcdoc = html; const s = Math.min(1, w.clientWidth / 820); f.style.transform = `scale(${s})`; f.style.height = Math.round(w.clientHeight / s) + 'px'; f.style.left = Math.max(0, (w.clientWidth - 820 * s) / 2) + 'px'; },
      actions: [{ label: 'Tutup', cls: 'btn-outline' }, { label: `${ic('printer', 'ic-sm')} Cetak / Simpan PDF`, cls: 'btn-primary', onClick: () => { printHtml(html); return false; } }]
    });
  }
};

// ================================================================ TANDA TANGAN DIGITAL (Profil Saya)
const TtdKartu = {
  async pasang(el, ctx) {
    if (!el) return;
    el.innerHTML = `<div class="card-head"><div class="card-titlebox"><span class="chipic chip-blue sm">${ic('signature')}</span><div><h3 class="card-title">Tanda Tangan Digital</h3><p class="card-sub">Dibuat sekali, tampil otomatis di Agenda Kelas</p></div></div></div>${skelBlock(150)}`;
    const r = await api('ttd.saya', {});
    if (!ctx.alive()) return;
    this.gambarKartu(el, r.success ? r.data.gambar : '');
  },
  gambarKartu(el, gambar, sedangGambar) {
    const head = el.querySelector('.card-head').outerHTML;
    if (gambar && !sedangGambar) {
      el.innerHTML = head + `<div class="ttd-lihat"><img src="${esc(gambar)}" alt="Tanda tangan Anda"></div>
        <div class="flex" style="gap:10px;margin-top:14px"><button class="btn btn-outline" id="ttd-ganti" style="flex:1">${ic('pencil', 'ic-sm')} Ganti</button><button class="btn btn-ghost danger-text" id="ttd-hapus">${ic('trash-2', 'ic-sm')} Hapus</button></div>`;
      $('#ttd-ganti', el).onclick = () => this.gambarKartu(el, gambar, true);
      $('#ttd-hapus', el).onclick = async e => {
        if (!(await confirmDialog({ title: 'Hapus tanda tangan?', icon: 'trash-2', text: 'Kolom TTD Anda di Agenda Kelas akan kosong sampai Anda membuat tanda tangan baru.', ok: 'Hapus', danger: true }))) return;
        const b = e.currentTarget; setBusy(b, true); const r = await api('ttd.hapus', {}); setBusy(b, false);
        toast(r.message, r.success ? 'success' : 'error'); if (r.success) this.gambarKartu(el, '');
      };
      return;
    }
    el.innerHTML = head + `<p class="muted" style="font-size:13.5px;margin:0 0 10px">Tanda tangani di kotak di bawah dengan jari (HP) atau mouse.</p>
      <div class="ttd-pad"><canvas aria-label="Kotak tanda tangan"></canvas><span class="ttd-garis"></span><span class="ttd-petunjuk">Tanda tangan di sini</span></div>
      <div class="flex" style="gap:10px;margin-top:12px"><button class="btn btn-ghost" id="ttd-ulang">${ic('rotate-ccw', 'ic-sm')} Ulangi</button>${gambar ? `<button class="btn btn-ghost" id="ttd-batal">Batal</button>` : ''}<button class="btn btn-primary" id="ttd-simpan" style="flex:1">${ic('save', 'ic-sm')} Simpan Tanda Tangan</button></div>`;
    const cv = $('canvas', el), pad = $('.ttd-pad', el), petunjuk = $('.ttd-petunjuk', el), dpr = Math.min(window.devicePixelRatio || 1, 2);
    const ukur = () => { const w = pad.clientWidth, h = pad.clientHeight; cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + 'px'; cv.style.height = h + 'px'; const c = cv.getContext('2d'); c.scale(dpr, dpr); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = '#1d2a55'; c.lineWidth = 2.6; };
    ukur();
    const c = cv.getContext('2d'); let jalan = false, ada = false, titik = [];
    const pos = e => { const b = cv.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
    cv.addEventListener('pointerdown', e => { e.preventDefault(); cv.setPointerCapture(e.pointerId); jalan = true; titik = [pos(e)]; petunjuk.hidden = true; });
    cv.addEventListener('pointermove', e => {
      if (!jalan) return; e.preventDefault(); const p = pos(e); titik.push(p);
      if (titik.length >= 3) { const [a, b2] = titik.slice(-3, -1), m1 = { x: (a.x + b2.x) / 2, y: (a.y + b2.y) / 2 }, m2 = { x: (b2.x + p.x) / 2, y: (b2.y + p.y) / 2 }; c.beginPath(); c.moveTo(m1.x, m1.y); c.quadraticCurveTo(b2.x, b2.y, m2.x, m2.y); c.stroke(); ada = true; }
    });
    const henti = () => { if (jalan && titik.length < 3 && titik.length) { const p = titik[0]; c.beginPath(); c.arc(p.x, p.y, 1.3, 0, Math.PI * 2); c.fillStyle = '#1d2a55'; c.fill(); ada = true; } jalan = false; };
    cv.addEventListener('pointerup', henti); cv.addEventListener('pointercancel', henti); cv.addEventListener('pointerleave', henti);
    $('#ttd-ulang', el).onclick = () => { c.clearRect(0, 0, cv.width, cv.height); ada = false; petunjuk.hidden = false; };
    const batal = $('#ttd-batal', el); if (batal) batal.onclick = () => this.gambarKartu(el, gambar);
    $('#ttd-simpan', el).onclick = async e => {
      if (!ada) return toast('Tanda tangani kotak terlebih dahulu.', 'warning');
      const data = this.potong(cv);
      const b = e.currentTarget; setBusy(b, true, 'Menyimpan…');
      const r = await api('ttd.simpan', { gambar: data }); setBusy(b, false);
      toast(r.message, r.success ? 'success' : 'error', 4500);
      if (r.success) this.gambarKartu(el, r.data.gambar);
    };
  },
  // Potong ke area goresan, perkecil (maks 360×120), simpan sebagai PNG transparan
  potong(cv) {
    const c = cv.getContext('2d'), w = cv.width, h = cv.height, px = c.getImageData(0, 0, w, h).data;
    let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (px[(y * w + x) * 4 + 3] > 10) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const m = 8; x0 = Math.max(0, x0 - m); y0 = Math.max(0, y0 - m); x1 = Math.min(w, x1 + m); y1 = Math.min(h, y1 + m);
    const sw = x1 - x0, sh = y1 - y0, s = Math.min(1, 360 / sw, 120 / sh);
    const o = document.createElement('canvas'); o.width = Math.max(1, Math.round(sw * s)); o.height = Math.max(1, Math.round(sh * s));
    o.getContext('2d').drawImage(cv, x0, y0, sw, sh, 0, 0, o.width, o.height);
    return o.toDataURL('image/png');
  }
};
