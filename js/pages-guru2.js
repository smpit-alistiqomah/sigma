// =====================================================================
//  HALAMAN GURU (2): Laporan, Nilai Akhir, Jurnal, Perwalian, Arsip, Profil
// =====================================================================
var PAGES = window.PAGES || (window.PAGES = {});

function grafikLaporan(d) {
  const out = { trend: '', materi: '' };
  try {
    const s = d.series.filter(x => x.nilai !== null && x.nilai !== undefined);
    if (s.length) out.trend = grafikPng(lineTren, [s.map(x => x.label), s.map(x => x.nilai), d.kkm], 680, 340);
    const m = d.materi.filter(x => x.efektif !== null).sort((a, b) => a.efektif - b.efektif);
    if (m.length) out.materi = grafikPng(hbarMateri, [m.map(x => x.materi.length > 22 ? x.materi.slice(0, 21) + '…' : x.materi), m.map(x => x.efektif), d.kkm], 680, Math.max(260, m.length * 52 + 70));
  } catch (e) { console.warn('Grafik gagal dibuat', e); }
  return out;
}

// ---------------------------------------------------------------- LAPORAN SISWA
PAGES.laporan = {
  title: 'Laporan Siswa',
  async render(v, p, ctx) {
    const pairs = pairsLihat();
    if (!pairs.length) { v.innerHTML = `<div class="page-head"><h1 class="page-title">Laporan Hasil Belajar Siswa</h1></div>` + tanpaPenugasan(); return; }
    const sel = pilihPasangan(pairs, { kelas_id: p.get('kelas'), mapel_id: p.get('mapel') });
    const st = this.st = { kelas_id: sel.kelas_id, mapel_id: sel.mapel_id, siswa_id: p.get('siswa') || '', daftar: null, detail: null, cache: {}, cek: new Set(), grafik: null, ctx };
    v.innerHTML = `
      <div class="page-head"><div><h1 class="page-title">Laporan Hasil Belajar Siswa</h1><p class="page-sub" id="lp-sub"></p></div>
        <div class="head-actions"><select class="select" data-pick="kelas" style="width:150px;height:40px"></select><select class="select" data-pick="mapel" style="width:200px;height:40px"></select><span class="sync-pill" id="lp-pill"><span class="dot"></span><span>-</span></span></div></div>
      <div class="grid g-side">
        <div class="card" style="padding-bottom:0;align-self:start">
          <button class="btn btn-ghost btn-block" id="lp-massal" style="margin:-6px 0 10px">${ic('files', 'ic-sm')} Buat Laporan Massal</button>
          <div class="flex between" style="padding:6px 0 12px"><label class="check"><input type="checkbox" id="lp-all"> <span class="muted" id="lp-all-l">Pilih Semua</span></label><span class="muted" style="font-size:13px">Status WA</span></div>
          <div class="stu-list stu-scroll" id="lp-list">${skelBlock(300)}</div>
        </div>
        <div class="stack" id="lp-right">${skelBlock(160)}${skelBlock(600)}</div>
      </div>`;
    pemilihKelasMapel(v, pairs, st, () => { st.siswa_id = ''; st.cek.clear(); this.muat(); });
    $('#lp-all').onchange = e => { st.cek = new Set(e.target.checked ? st.daftar.siswa.map(s => s.siswa_id) : []); this.daftar(); };
    $('#lp-massal').onclick = () => this.massal();
    await this.muat();
  },
  async muat() {
    const st = this.st;
    $('#lp-sub').textContent = `Kelas ${namaKelas(st.kelas_id)} • ${namaMapel(st.mapel_id)} • ${taLabel(S.boot.ta_aktif)}`;
    const r = await api('laporan.daftar', { kelas_id: st.kelas_id, mapel_id: st.mapel_id });
    if (!st.ctx.alive()) return;
    if (!r.success) { $('#lp-list').innerHTML = errorBox(r.message); return; }
    st.daftar = r.data;
    if (!r.data.siswa.some(s => s.siswa_id === st.siswa_id)) st.siswa_id = r.data.siswa[0] ? r.data.siswa[0].siswa_id : '';
    $('#lp-all-l').textContent = `Pilih Semua (Kelas ${namaKelas(st.kelas_id)})`;
    $('#lp-massal').disabled = !r.data.bisa_tulis;
    this.daftar();
    if (st.siswa_id) this.pilih(st.siswa_id); else $('#lp-right').innerHTML = `<div class="card">${empty({ icon: 'users', title: 'Belum ada siswa' })}</div>`;
  },
  daftar() {
    const st = this.st, d = st.daftar;
    $('#lp-pill span:last-child').textContent = `${d.terkirim} dari ${d.siswa.length} Terkirim WA`;
    $('#lp-list').innerHTML = d.siswa.map(s => `<div class="stu-item ${s.siswa_id === st.siswa_id ? 'sel' : ''}" data-s="${s.siswa_id}"><input type="checkbox" class="check" style="width:20px;height:20px;accent-color:var(--primary)" ${st.cek.has(s.siswa_id) ? 'checked' : ''} aria-label="Pilih ${esc(s.nama)}">
      <div class="grow"><b>${esc(s.nama)}</b><small>${s.terakhir ? 'Terakhir: ' + tglPendek(s.terakhir) : 'Belum dibuat'}${s.wa_ok ? '' : ' • <span class="danger-text">No. WA kosong</span>'}</small></div>${badge(s.status === 'Dibuat' ? 'Dibuat' : s.status, s.status === 'Terkirim' ? 'b-success' : s.status === 'Dibuat' ? 'b-info' : 'b-gray')}</div>`).join('');
    $$('#lp-list .stu-item').forEach(it => {
      it.onclick = e => { if (e.target.type === 'checkbox') return; this.pilih(it.dataset.s); };
      $('input', it).onchange = e => { e.target.checked ? st.cek.add(it.dataset.s) : st.cek.delete(it.dataset.s); };
    });
  },
  async pilih(sid) {
    const st = this.st; st.siswa_id = sid;
    $$('#lp-list .stu-item').forEach(x => x.classList.toggle('sel', x.dataset.s === sid));
    const info = st.daftar.siswa.find(s => s.siswa_id === sid);
    $('#lp-right').innerHTML = `
      <div class="card"><div class="card-head"><div class="flex">${ic('message-square-text')}<h3 class="card-title">Catatan untuk Orang Tua</h3></div><span class="muted" style="font-size:13px">Otomatis tersinkron ke pratinjau A4</span></div>
        <textarea class="textarea" id="lp-cat" placeholder="Tuliskan catatan perkembangan, apresiasi, atau saran untuk orang tua…" maxlength="1500" ${st.daftar.bisa_tulis ? '' : 'disabled'}></textarea>
        <div class="cat-oto" id="lp-oto"></div>
        <div class="sugg"><span class="muted" style="font-size:13px">Saran Kalimat:</span>
          <button data-sg="naik" style="background:var(--chip-lime);color:#7E4A09">+ Peningkatan Konsisten</button><button data-sg="aktif" style="background:var(--chip-blue);color:#2A5966">+ Aktif &amp; Santun</button><button data-sg="damping" style="background:var(--chip-amber);color:#94600A">+ Perlu Pendampingan</button><button data-sg="desk" style="background:var(--surface-2);color:var(--text)">+ Deskripsi Capaian</button></div></div>
      <div class="card"><div class="flex between flex-wrap" style="gap:12px"><div class="flex">${ic('file-text')}<span class="muted">Format:</span><b>A4 Portrait (Siap Cetak)</b></div><span id="lp-res"></span></div>
        <div class="flex flex-wrap mt" style="gap:12px"><button class="btn btn-primary btn-lg" id="lp-pdf" ${st.daftar.bisa_tulis ? '' : 'disabled'}>${ic('file-down')} Buat Laporan PDF</button><button class="btn btn-outline btn-lg" id="lp-print">${ic('printer')} Cetak</button>
        <button class="btn btn-wa btn-lg" id="lp-wa" ${info.wa_ok && st.daftar.bisa_tulis ? '' : 'disabled'} title="${info.wa_ok ? '' : 'Nomor WA orang tua belum diisi'}">${ic('message-circle')} Kirim WA</button></div>
        ${info.wa_ok ? '' : `<div class="note warn mt">${ic('triangle-alert', 'ic-sm')} Nomor WA orang tua ${esc(info.nama)} belum diisi. Minta bagian kurikulum melengkapinya di Data Siswa.</div>`}</div>
      <div class="card"><div class="card-head"><h3 class="card-title">Pratinjau Laporan</h3><span class="muted" style="font-size:13px">Tampilan sama persis dengan PDF</span></div><div class="report-frame-wrap"><div id="lp-prev">${skelBlock(700)}</div></div></div>`;
    // Data + pratinjau dalam satu perjalanan; grafik disisipkan di sini (hasil sama persis dengan sebelumnya)
    const pv = await api('laporan.pratinjau', { kelas_id: st.kelas_id, mapel_id: st.mapel_id, siswa_id: sid });
    if (!st.ctx.alive() || st.siswa_id !== sid) return;
    const r = pv.success ? { success: true, data: pv.data.data } : await api('laporan.data', { kelas_id: st.kelas_id, mapel_id: st.mapel_id, siswa_id: sid });
    if (!st.ctx.alive() || st.siswa_id !== sid) return;
    if (!r.success) { $('#lp-prev').innerHTML = errorBox(r.message); return; }
    st.detail = r.data;
    const cat = $('#lp-cat'); cat.value = r.data.catatan || r.data.catatan_otomatis || '';
    st.grafik = grafikLaporan(r.data);
    const TREN = 'data:image/png;base64,GRAFIK_TREN__', MATERI = 'data:image/png;base64,GRAFIK_MATERI__';
    let h = null;
    if (pv.success) {
      const html = pv.data.html;
      const cocok = html.includes(TREN) === !!st.grafik.trend && html.includes(MATERI) === !!st.grafik.materi;
      if (cocok) h = { success: true, data: { html: html.split(TREN).join(st.grafik.trend || '').split(MATERI).join(st.grafik.materi || '') } };
    }
    if (!h) h = await api('laporan.html', { kelas_id: st.kelas_id, mapel_id: st.mapel_id, siswa_id: sid, catatan: cat.value, chart_trend: st.grafik.trend, chart_materi: st.grafik.materi });
    if (!st.ctx.alive() || st.siswa_id !== sid) return;
    if (!h.success) { $('#lp-prev').innerHTML = errorBox(h.message); return; }
    // siapkan siswa berikutnya di belakang agar perpindahan antarsiswa terasa instan
    const idx = st.daftar.siswa.findIndex(x => x.siswa_id === sid), lanjut = st.daftar.siswa[idx + 1];
    if (lanjut) apiSiapkan('laporan.pratinjau', { kelas_id: st.kelas_id, mapel_id: st.mapel_id, siswa_id: lanjut.siswa_id });
    $('#lp-prev').innerHTML = `<iframe class="report-frame" id="lp-frame" title="Pratinjau laporan"></iframe>`;
    const fr = $('#lp-frame'); fr.srcdoc = h.data.html;
    fr.onload = () => { try { fr.style.height = (fr.contentDocument.documentElement.scrollHeight + 30) + 'px'; } catch (e) { } };
    // Catatan otomatis: disusun dari nilai Ananda; bila guru tidak mengubahnya, selalu mengikuti nilai terbaru
    const auto = r.data.catatan_otomatis || '';
    const statusOto = () => {
      const oto = this.catOtomatis(), el = $('#lp-oto'); if (!el) return;
      el.innerHTML = oto ? `<span class="cat-oto-txt">${ic('sparkles', 'ic-xs')} Disusun otomatis dari nilai Ananda. Boleh diubah sesuai kebutuhan.</span>`
        : `<span class="cat-oto-txt muted">${ic('pencil', 'ic-xs')} Catatan sudah Anda sesuaikan.</span>${cat.disabled || !auto ? '' : `<button class="btn btn-ghost btn-sm" id="lp-ulang">${ic('rotate-ccw', 'ic-xs')} Buat ulang otomatis</button>`}`;
      const u = $('#lp-ulang'); if (u) u.onclick = () => { cat.value = auto; sinkron(); cat.focus(); };
    };
    // kotak catatan menyesuaikan panjang isinya, agar seluruh kalimat terbaca tanpa menggulir
    const pas = () => { cat.style.height = 'auto'; cat.style.height = Math.min(cat.scrollHeight + 2, 460) + 'px'; };
    const sinkron = () => { try { const b = fr.contentDocument.getElementById('catatan-guru'); if (b) b.innerHTML = esc(cat.value.trim() || auto || '-').replace(/\n/g, '<br>'); } catch (e) { } st.cache[sid] = null; statusOto(); pas(); };
    cat.oninput = sinkron; statusOto(); pas();
    const nama = r.data.siswa.nama.split(' ')[0], lemah = r.data.materi.filter(m => !m.tuntas).map(m => m.materi);
    const SG = {
      naik: `Ananda ${nama} menunjukkan peningkatan yang konsisten dalam pemahaman ${r.data.mapel}. Pertahankan semangat belajarnya.`,
      aktif: `Ananda ${nama} aktif berdiskusi di kelas serta bersikap santun kepada guru dan teman.`,
      damping: `Ananda ${nama} masih memerlukan pendampingan${lemah.length ? ' pada materi ' + lemah.slice(0, 2).join(' dan ') : ''}. Mohon Bapak/Ibu membantu mengulang materi tersebut di rumah.`,
      desk: r.data.rekap.deskripsi || ''
    };
    $$('[data-sg]').forEach(b => b.onclick = () => { if (cat.disabled) return; const t = SG[b.dataset.sg]; if (!t) return; cat.value = (cat.value.trim() ? cat.value.trim() + ' ' : '') + t; sinkron(); cat.focus(); });
    $('#lp-print').onclick = () => { try { printHtml('<!DOCTYPE html>' + fr.contentDocument.documentElement.outerHTML); } catch (e) { printHtml(h.data.html); } };
    $('#lp-pdf').onclick = e => this.buat(e.currentTarget);
    $('#lp-wa').onclick = e => this.kirimWa(e.currentTarget);
  },
  // true bila isi kotak catatan masih kalimat otomatis (atau dikosongkan) → tidak disimpan sebagai catatan guru
  catOtomatis() {
    const cat = $('#lp-cat'), auto = ((this.st.detail || {}).catatan_otomatis || '').trim();
    if (!cat) return false; const v = cat.value.trim();
    return !v || (!!auto && v === auto);
  },
  async buat(btn, diam) {
    const st = this.st, sid = st.siswa_id;
    setBusy(btn, true, 'Membuat PDF…');
    const r = await api('laporan.buat', { kelas_id: st.kelas_id, mapel_id: st.mapel_id, siswa_id: sid, catatan: $('#lp-cat').value, catatan_otomatis: this.catOtomatis(), chart_trend: st.grafik.trend, chart_materi: st.grafik.materi });
    setBusy(btn, false);
    if (!r.success) { toast(r.message, 'error'); return null; }
    st.cache[sid] = r.data;
    const it = st.daftar.siswa.find(s => s.siswa_id === sid); if (it && it.status === 'Belum') { it.status = 'Dibuat'; it.terakhir = S.today; this.daftar(); }
    $('#lp-res').innerHTML = r.data.url ? `<a class="badge b-success" href="${esc(r.data.url)}" target="_blank" rel="noopener">${ic('external-link', 'ic-xs')} PDF tersimpan di Drive — Buka</a>` : `<span class="badge b-warning">${ic('info', 'ic-xs')} Mode demo: gunakan Cetak → Simpan sebagai PDF</span>`;
    if (!diam) toast(r.data.url ? r.message : 'Laporan dibuat (mode demo, PDF tidak disimpan ke Drive).');
    return r.data;
  },
  async kirimWa(btn) {
    const st = this.st, sid = st.siswa_id;
    let lap = st.cache[sid];
    const w = window.open('about:blank', '_blank');
    if (!lap) lap = await this.buat($('#lp-pdf'), true);
    if (!lap || !lap.wa) { if (w) w.close(); if (lap && !lap.wa) toast('Nomor WA orang tua tidak valid.', 'error'); return; }
    const url = linkWa(lap.wa, lap.pesan);
    if (w) w.location.href = url; else bukaTab(url);
    const r = await api('laporan.kirim', { laporan_id: lap.laporan_id });
    if (r.success) { const it = st.daftar.siswa.find(s => s.siswa_id === sid); if (it && it.status !== 'Terkirim') { it.status = 'Terkirim'; st.daftar.terkirim++; } it.laporan_id = lap.laporan_id; this.daftar(); }
  },
  massal() {
    const st = this.st, d = st.daftar;
    const target = d.siswa.filter(s => st.cek.size ? st.cek.has(s.siswa_id) : true);
    const hasil = {};
    const m = modal({
      title: 'Buat Laporan Massal', icon: 'files', size: 'lg', sticky: true,
      sub: `${target.length} siswa • Kelas ${esc(namaKelas(st.kelas_id))} • ${esc(namaMapel(st.mapel_id))}`,
      body: `<div id="ms-body"><div class="note info">${ic('info', 'ic-sm')} Laporan dibuat satu per satu memakai catatan terakhir tiap siswa; siswa yang catatannya belum diubah memakai catatan otomatis dari nilainya. Proses ini bisa memakan waktu ±${Math.ceil(target.length * (IS_DEMO ? 0.5 : 5) / 60)} menit. Jangan tutup halaman selama proses berjalan.</div>${st.cek.size ? '' : `<div class="note warn mt">${ic('triangle-alert', 'ic-sm')} Tidak ada siswa yang dicentang, jadi seluruh siswa kelas akan dibuatkan laporan.</div>`}</div>`,
      actions: [{ label: 'Tutup', cls: 'btn-outline', onClick: () => { if (m.jalan) { toast('Tunggu sampai proses selesai.', 'warning'); return false; } } }, { label: `${ic('play', 'ic-sm')} Mulai Buat Laporan`, cls: 'btn-primary', onClick: async (close, el, btn) => { await jalan(el, btn); return false; } }]
    });
    const jalan = async (el, btn) => {
      btn.disabled = true; m.jalan = true;
      const body = $('#ms-body', el);
      body.innerHTML = `<div class="flex between"><b id="ms-txt">Menyiapkan…</b><span class="muted" id="ms-pct">0%</span></div><div class="bar" style="height:10px;margin:10px 0 18px"><i id="ms-bar" style="width:0"></i></div><div id="ms-list"></div>`;
      for (let i = 0; i < target.length; i++) {
        const s = target[i];
        $('#ms-txt', el).textContent = `Membuat ${i + 1} dari ${target.length} laporan… (${s.nama})`;
        const dt = await api('laporan.data', { kelas_id: st.kelas_id, mapel_id: st.mapel_id, siswa_id: s.siswa_id });
        if (dt.success) {
          const g = grafikLaporan(dt.data);
          const r = await api('laporan.buat', { kelas_id: st.kelas_id, mapel_id: st.mapel_id, siswa_id: s.siswa_id, catatan: dt.data.catatan || '', catatan_otomatis: !dt.data.catatan_manual, chart_trend: g.trend, chart_materi: g.materi });
          hasil[s.siswa_id] = r.success ? r.data : { gagal: r.message };
          if (r.success && s.status === 'Belum') { s.status = 'Dibuat'; s.terakhir = S.today; }
        } else hasil[s.siswa_id] = { gagal: dt.message };
        const pct = Math.round((i + 1) / target.length * 100);
        $('#ms-bar', el).style.width = pct + '%'; $('#ms-pct', el).textContent = pct + '%';
      }
      m.jalan = false;
      $('#ms-txt', el).textContent = `Selesai — ${Object.values(hasil).filter(x => !x.gagal).length} laporan dibuat.`;
      $('#ms-list', el).innerHTML = target.map(s => { const h = hasil[s.siswa_id]; return `<div class="list-row" data-s="${s.siswa_id}"><div class="grow"><b>${esc(s.nama)}</b><small>${h.gagal ? `<span class="danger-text">${esc(h.gagal)}</span>` : h.url ? `<a href="${esc(h.url)}" target="_blank" rel="noopener">Buka PDF</a>` : 'Dibuat (mode demo)'}</small></div>${h.gagal ? '' : h.wa ? `<button class="btn btn-wa btn-sm" data-wa>${ic('message-circle', 'ic-sm')} Kirim WA</button>` : badge('WA kosong', 'b-gray')}</div>`; }).join('');
      $$('[data-wa]', el).forEach(b => b.onclick = async () => {
        const sid = b.closest('[data-s]').dataset.s, h = hasil[sid];
        bukaTab(linkWa(h.wa, h.pesan));
        const r = await api('laporan.kirim', { laporan_id: h.laporan_id });
        if (r.success) { b.outerHTML = `<span class="badge b-success">${ic('check', 'ic-xs')} Terkirim</span>`; const it = d.siswa.find(x => x.siswa_id === sid); if (it && it.status !== 'Terkirim') { it.status = 'Terkirim'; d.terkirim++; } this.daftar(); }
      });
      this.daftar();
    };
  }
};

// ---------------------------------------------------------------- NILAI AKHIR RAPOR
PAGES['nilai-akhir'] = {
  title: 'Nilai Akhir Rapor',
  async render(v, p, ctx) {
    const pairs = pairsLihat();
    if (!pairs.length) { v.innerHTML = `<div class="page-head"><h1 class="page-title">Nilai Akhir Rapor</h1></div>` + tanpaPenugasan(); return; }
    const sel = pilihPasangan(pairs, { kelas_id: p.get('kelas'), mapel_id: p.get('mapel') });
    const st = this.st = { kelas_id: sel.kelas_id, mapel_id: sel.mapel_id, mode: p.get('mode') === 'UTS' ? 'UTS' : 'AKHIR', pratinjau: p.get('pratinjau') === '1', data: null, ctx };
    v.innerHTML = `
      <div class="page-head"><div><h1 class="page-title">Nilai Akhir Rapor</h1><p class="page-sub">Rekap otomatis nilai tugas, ulangan harian, UTS, UAS, dan kehadiran berdasarkan bobot. Status ketuntasan KKM dan deskripsi capaian kompetensi.</p></div>
        <div class="head-actions" id="na-act"></div></div>
      <div class="card mb"><div class="flex between flex-wrap" style="gap:16px">
        <div class="fg-pilih"><div class="field"><label>Kelas</label><select class="select" data-pick="kelas"></select></div><div class="field"><label>Mata Pelajaran</label><select class="select" data-pick="mapel"></select></div></div>
        <div class="seg" id="na-mode"><button data-m="UTS">Nilai UTS</button><button data-m="AKHIR">Nilai Akhir Semester</button></div></div>
        <div class="muted" style="font-size:13px;margin-top:14px" id="na-bobot"></div><div id="na-prat"></div></div>
      <div id="na-body">${skelBlock(420)}</div>`;
    pemilihKelasMapel(v, pairs, st, () => this.muat());
    $$('#na-mode button').forEach(b => b.onclick = () => { st.mode = b.dataset.m; this.muat(); });
    await this.muat();
  },
  // Tunggu nilai perbaikan yang masih dalam perjalanan; true bila semua sudah tersimpan
  async tungguPerbaikan() {
    const pb = this.st && this.st.perb; if (!pb) return true;
    if (!pb.busy && Object.keys(pb.dirty).length && pb.kirim) pb.kirim();
    while (pb.busy) await new Promise(r => setTimeout(r, 150));
    return !Object.keys(pb.dirty).length;
  },
  async muat() {
    const st = this.st;
    if (st.perb && (st.perb.busy || Object.keys(st.perb.dirty).length)) { $('#na-body').style.opacity = '.55'; await this.tungguPerbaikan(); }
    $$('#na-mode button').forEach(b => b.classList.toggle('on', b.dataset.m === st.mode));
    $('#na-body').style.opacity = '.55';
    const pr = st.pratinjau && st.mode === 'AKHIR';
    const r = await api('rekap.data', Object.assign({ kelas_id: st.kelas_id, mapel_id: st.mapel_id, mode: st.mode }, pr ? { pratinjau: 1 } : {}));
    if (!st.ctx.alive()) return;
    $('#na-body').style.opacity = '';
    if (!r.success) { $('#na-body').innerHTML = errorBox(r.message, () => this.muat()); return; }
    st.data = r.data; this.gambar();
  },
  gambar() {
    const st = this.st, d = st.data, uts = st.mode === 'UTS', b = d.bobot, final = d.status === 'Final', prat = !!d.pratinjau, bisa = d.bisa_tulis && !prat, v2 = !!d.aturan_baru;
    const pg = d.pengajuan;
    $('#na-bobot').innerHTML = d.bobot_sekolah ? `${ic('sliders-horizontal', 'ic-xs')} Bobot sekolah (${d.profil_bobot === 'praktik' ? 'mapel praktik' : 'mapel akademik'}): Tugas ${b.b_tugas}% • UH ${b.b_uh}% • UTS ${b.b_uts}% • UAS ${b.b_uas}% • Kehadiran ${b.b_hadir}%${uts ? ' — untuk nilai UTS, bobot UAS dibagi proporsional ke komponen lain.' : ''} <span class="badge b-success">${ic('lock', 'ic-xs')} Ditetapkan sekolah</span>`
      : `${ic('sliders-horizontal', 'ic-xs')} Bobot: Tugas ${b.b_tugas}% • UH ${b.b_uh}% • UTS ${b.b_uts}% • UAS ${b.b_uas}% • Kehadiran ${b.b_hadir}%${uts ? ' — untuk nilai UTS, bobot UAS dibagi proporsional ke komponen lain.' : ''} ${b.tersimpan ? '' : '<span class="warning-text">(bobot bawaan — atur di menu Atur Bobot Nilai)</span>'}${uts ? '' : d.bobot_final ? ` <span class="badge b-success">${ic('lock', 'ic-xs')} Bobot final</span>` : d.uji_coba ? ` <span class="muted">· Bobot belum final (semester uji coba, belum wajib).</span>` : ` <span class="warning-text">· Bobot belum difinalisasi — <a href="#/bobot">finalisasi di Atur Bobot Nilai</a> sebelum finalisasi nilai akhir.</span>`}`;
    // Pratinjau aturan baru (selama semester uji coba): hanya melihat, tidak menyimpan apa pun
    const bisaPrat = !uts && d.aturan_baru_mulai && (d.pratinjau || !d.aturan_baru);
    $('#na-prat').innerHTML = bisaPrat ? `<div class="prat-bar${prat ? ' on' : ''}"><label class="prat-sw"><input type="checkbox" id="na-prat-cb" ${prat ? 'checked' : ''}><span>Pratinjau aturan ${esc(d.aturan_baru_mulai)}</span></label>${prat ? '' : '<span class="muted">Lihat hasil kelas ini dengan bobot sekolah dan tugas perbaikan bertingkat.</span>'}</div>` : '';
    const cbPrat = $('#na-prat-cb'); if (cbPrat) cbPrat.onchange = () => { st.pratinjau = cbPrat.checked; this.muat(); };
    const kurang = d.ringkas.kurang;
    $('#na-act').innerHTML = `<button class="btn btn-outline" id="na-print">${ic('printer', 'ic-sm')} Cetak</button><button class="btn btn-outline" id="na-xl">${ic('download', 'ic-sm')} Unduh Excel</button>
      ${final && bisa ? `<button class="btn btn-outline" id="na-aju" ${pg && pg.status === 'Menunggu' ? 'disabled' : ''}>${ic('file-pen-line', 'ic-sm')} Ajukan Perubahan</button>` : ''}
      ${!final && bisa ? `<button class="btn btn-dark" id="na-fin">${ic('lock', 'ic-sm')} Finalisasi Nilai</button>` : ''}`;
    const pesan = { Draft: 'Status: Draft. Lengkapi seluruh komponen nilai sebelum melakukan finalisasi rapor.', Final: `Status: Final sejak ${waktuPendek(d.final && d.final.tgl_final)}. Nilai terkunci; perubahan harus melalui pengajuan ke bagian kurikulum.`, Dibuka: 'Status: Dibuka kembali oleh bagian kurikulum. Perbaiki nilai lalu lakukan finalisasi ulang.' }[d.status];
    const sel = (v, kurangKey, r) => v === null || v === undefined ? (r.kurang.includes(kurangKey) ? badge('Belum lengkap', 'b-gray') : '-') : v;
    const editable = !final && bisa;
    // Nilai akhir semester: batas bawah nilai rapor per tingkat + nilai tugas perbaikan
    const batas = uts ? null : d.batas, pakaiBatas = batas !== null && batas !== undefined;
    // Aturan baru: perbaikan bertingkat — tuntas setelah perbaikan / pendampingan lanjutan; predikat paling tinggi C
    const labelV2 = r => r.status_perbaikan === 'tuntas' ? `<div class="rapor-naik" title="Nilai tugas perbaikan ≥ KKM">tuntas setelah perbaikan</div>`
      : r.status_perbaikan === 'lanjutan' ? `<div class="rapor-lanjut" title="Nilai tugas perbaikan masih di bawah KKM: tetap naik ke batas, dilanjutkan pendampingan di semester berikutnya">pendampingan lanjutan</div>` : '';
    const predV2 = r => v2 && r.perlu_perbaikan && labelV2(r) ? `<span class="pred-mini" title="Predikat rapor (paling tinggi C untuk nilai hasil perbaikan)">${esc(r.predikat_rapor)}</span>` : '';
    const celRapor = r => !r.lengkap ? '<span class="muted">-</span>' : r.nilai_rapor !== null && r.nilai_rapor !== undefined
      ? `<b style="font-size:17px">${r.nilai_rapor}</b>${predV2(r)}${r.tidak_kumpul ? '<div class="rapor-tetap">tetap nilai asli</div>' : r.perlu_perbaikan ? (v2 && labelV2(r) ? labelV2(r) : '<div class="rapor-naik">naik ke batas</div>') : ''}`
      : badge('Perlu perbaikan', 'b-warning');
    // Siswa yang tidak mengumpulkan tugas perbaikan ditandai "TM": nilai rapor tetap nilai akhir, ada tenggat kesempatan terakhir
    const tmIsi = st.tmIsi || (st.tmIsi = {});
    const lewat = tg => !!tg && tg < S.today;
    const celPerb = r => {
      if (!r.perlu_perbaikan) return '<span class="muted">—</span>';
      if (r.tidak_kumpul && !(editable && tmIsi[r.siswa_id])) {
        const tg = r.tenggat_perbaikan;
        return `<div class="perb-tm">${badge('Tidak mengumpulkan', 'b-danger')}${tg ? `<div class="perb-tg ${lewat(tg) ? 'danger-text' : ''}">${lewat(tg) ? 'Tenggat lewat' : 'Kesempatan terakhir s.d.'} ${tglPendek(tg)}</div>` : ''}
          ${editable ? `<div class="perb-aksi">${r.wa_ortu ? `<button class="btn btn-outline btn-sm" data-tm-wa title="Kabari orang tua lewat WhatsApp">${ic('message-circle', 'ic-xs')} Kabari ortu</button>` : '<span class="muted" style="font-size:11.5px">No. WA ortu belum ada</span>'}<button class="btn btn-ghost btn-sm" data-tm-isi title="Tugas sudah dikumpulkan: isi nilainya">${ic('pencil', 'ic-xs')} Isi nilai</button><button class="btn btn-ghost btn-sm" data-tm-ubah title="Ubah tenggat kesempatan terakhir">${ic('calendar', 'ic-xs')} Tenggat</button></div>` : ''}</div>`;
      }
      if (!editable) return r.nilai_perbaikan === null || r.nilai_perbaikan === undefined ? '<span class="muted" style="font-size:12.5px">belum diisi</span>' : `<b>${fmt(r.nilai_perbaikan)}</b>`;
      return `<div class="perb-isi"><input class="input inp-perb" data-perb type="number" inputmode="decimal" min="0" max="100" step="0.1" value="${r.nilai_perbaikan === null || r.nilai_perbaikan === undefined ? '' : r.nilai_perbaikan}" placeholder="0–100" aria-label="Nilai perbaikan ${esc(r.nama)}">${r.tidak_kumpul ? '' : `<button class="btn btn-ghost btn-sm perb-tm-btn" data-tm title="Tandai tidak mengumpulkan tugas perbaikan">TM</button>`}</div>`;
    };
    const infoBatas = () => {
      const perlu = d.rows.filter(r => r.perlu_perbaikan), tk = perlu.filter(r => r.tidak_kumpul), belum = perlu.filter(r => !r.tidak_kumpul && (r.nilai_perbaikan === null || r.nilai_perbaikan === undefined));
      const rinci = [belum.length ? `<b class="warning-text">${belum.length} belum diisi</b>` : '', tk.length ? `<b class="danger-text">${tk.length} tidak mengumpulkan</b>` : ''].filter(Boolean).join(', ');
      if (v2) {
        const tn = perlu.filter(r => r.status_perbaikan === 'tuntas').length, ln = perlu.filter(r => r.status_perbaikan === 'lanjutan').length;
        const rinciV2 = [tn ? `<b class="success-text">${tn} tuntas setelah perbaikan</b>` : '', ln ? `<b class="warning-text">${ln} pendampingan lanjutan</b>` : '', rinci].filter(Boolean).join(', ');
        return `${ic('info', 'ic-sm')} <span>Batas bawah nilai rapor <b>${batas}</b> • KKM <b>${d.kkm}</b>. ${perlu.length ? `<b>${perlu.length} siswa</b> perlu tugas perbaikan${rinciV2 ? ': ' + rinciV2 : ''}.` : 'Semua siswa sudah mencapai batas.'}
          ${perlu.length ? `<small class="note-sub">Nilai rapor hasil perbaikan menjadi ${batas}, tidak lebih. Perbaikan ≥ ${d.kkm}: <b>tuntas setelah perbaikan</b>. Di bawah ${d.kkm}: <b>pendampingan lanjutan</b>. Predikatnya paling tinggi C. Tekan <b>TM</b> bila siswa tidak mengumpulkan.</small>` : ''}</span>`;
      }
      return `${ic('info', 'ic-sm')} <span>Batas bawah nilai rapor kelas ini: <b>${batas}</b>. ${perlu.length ? `<b>${perlu.length} siswa</b> di bawah batas perlu tugas perbaikan${rinci ? ', ' + rinci : ', semua sudah diisi'}. Setelah nilai perbaikan diisi, nilai rapornya menjadi ${batas}. Bila siswa tidak mengumpulkan, tekan <b>TM</b> dan beri tenggat kesempatan terakhir; selama ditandai, nilai rapornya tetap nilai akhir.` : 'Semua siswa sudah mencapai batas.'} Status Tuntas tetap memakai nilai akhir.</span>`;
    };
    $('#na-body').innerHTML = `${prat ? `<div class="note info mb">${ic('eye', 'ic-sm')} <span><b>Mode pratinjau.</b> Angka di bawah dihitung dengan aturan ${esc(d.aturan_baru_mulai)} dan tidak disimpan. Nilai semester ini tetap memakai aturan sekarang. Matikan pratinjau untuk kembali mengisi nilai.</span></div>` : ''}
      <div class="card mb" style="background:var(--surface-2);box-shadow:none;border:1px solid var(--border);padding:18px 22px"><div class="flex between flex-wrap" style="gap:12px">
        <div><div class="muted" style="font-size:13px">${esc(d.ta_label)} • ${esc(namaMapel(st.mapel_id))} • Kelas ${esc(namaKelas(st.kelas_id))}</div><div style="font-weight:500;margin-top:2px">${pesan}</div>
        ${pg ? `<div style="margin-top:8px">${pg.status === 'Menunggu' ? badge('Pengajuan perubahan menunggu persetujuan', 'b-warning') : pg.status === 'Ditolak' ? badge('Pengajuan terakhir ditolak' + (pg.catatan_proses ? ': ' + pg.catatan_proses : ''), 'b-danger') : badge('Pengajuan terakhir disetujui', 'b-success')}</div>` : ''}</div>
        <div class="flex"><span class="muted" style="font-size:13px">Status:</span>${['Draft', 'Final', 'Dibuka'].map(s => `<span class="badge ${s === d.status ? (s === 'Final' ? 'b-dark' : s === 'Dibuka' ? 'b-info' : 'b-outline') : 'b-gray'}" style="${s === d.status ? '' : 'opacity:.45'}">${s}</span>`).join('')}</div></div></div>
      ${pakaiBatas && d.rows.length ? `<div class="note mb" id="na-batas" style="align-items:flex-start">${infoBatas()}</div>` : ''}
      <div class="card">
        ${d.rows.length ? `<div class="table-wrap"><table class="tbl"><thead><tr><th>No</th><th>Nama Siswa</th><th class="n">Rata Tugas</th><th class="n">Rata UH</th><th class="n">UTS</th>${uts ? '' : '<th class="n">UAS</th>'}<th class="n">% Hadir</th><th class="n">Nilai Akhir</th>${pakaiBatas ? '<th class="n">Nilai Perbaikan</th><th class="n">Nilai Rapor</th>' : ''}<th class="n">Status</th><th style="min-width:280px">Deskripsi Capaian ${editable ? '(Dapat Diedit)' : ''}</th></tr></thead><tbody>
        ${d.rows.map((r, i) => `<tr data-s="${r.siswa_id}"><td class="muted">${i + 1}</td><td class="b nowrap">${esc(r.nama)}</td>
          <td class="n">${sel(r.rata_tugas, 'Tugas', r)}</td><td class="n">${sel(r.rata_uh, 'Ulangan Harian', r)}</td><td class="n">${sel(r.nilai_uts, 'UTS', r)}</td>${uts ? '' : `<td class="n">${sel(r.nilai_uas, 'UAS', r)}</td>`}
          <td class="n">${r.persen_hadir === null ? sel(null, 'Kehadiran', r) : r.persen_hadir + '%'}</td>
          <td class="n">${r.lengkap ? `<b style="font-size:17px" class="${r.nilai_akhir < d.kkm ? 'danger-text' : ''}">${r.nilai_akhir}</b>` : `${badge('Belum lengkap', 'b-gray')}<div class="muted" style="font-size:11.5px;margin-top:3px" title="Nilai sementara dari komponen yang ada">sementara ${fmt(r.na_sementara)}</div>`}</td>
          ${pakaiBatas ? `<td class="n" data-perbcel>${celPerb(r)}</td><td class="n" data-rapor>${celRapor(r)}</td>` : ''}
          <td class="n">${badge(r.status)}</td>
          <td>${editable ? `<input class="input" data-desk style="height:40px" value="${esc(r.deskripsi)}" placeholder="${r.lengkap ? '' : 'Tambahkan deskripsi setelah nilai lengkap'}">` : `<span class="muted desk-ro" style="font-size:13px" title="${esc(r.deskripsi || '')}">${esc(r.deskripsi || '-')}</span>`}</td></tr>`).join('')}</tbody></table></div>
        <div class="tbl-foot"><span>Kelas ${esc(namaKelas(st.kelas_id))} • KKM: ${d.kkm}</span><span class="flex flex-wrap" style="gap:16px"><span class="flex"><span class="dot green"></span> Tuntas: ${d.ringkas.tuntas}</span><span class="flex"><span class="dot red"></span> Belum Tuntas: ${d.ringkas.belum}</span><span class="flex"><span class="dot gray"></span> Belum Lengkap: ${kurang}</span>${pakaiBatas ? `<span class="flex"><span class="dot amber"></span> Perlu Perbaikan: ${d.ringkas.perlu_perbaikan || 0}</span>` : ''}</span></div>`
        : empty({ icon: 'users', title: 'Belum ada siswa di kelas ini' })}
      </div>`;
    // Deskripsi panjang (hanya-baca) diringkas 3 baris; ketuk untuk membaca seluruhnya
    $$('.desk-ro').forEach(el => { if (el.scrollHeight > el.clientHeight + 2) { el.classList.add('bisa-buka'); el.onclick = () => el.classList.toggle('buka'); } });
    $$('[data-desk]').forEach(inp => {
      let awal = inp.value;
      inp.onblur = async () => {
        if (inp.value === awal) return;
        const sid = inp.closest('tr').dataset.s;
        const r = await api('rekap.deskripsi', { kelas_id: st.kelas_id, mapel_id: st.mapel_id, mode: st.mode, siswa_id: sid, isi: inp.value });
        if (r.success) { awal = inp.value; inp.style.borderColor = 'var(--success)'; setTimeout(() => inp.style.borderColor = '', 1200); } else toast(r.message, 'error');
      };
    });
    // Nilai perbaikan: diketik bebas, disimpan berkelompok (satu permintaan untuk beberapa siswa) — tidak mengunci kolom
    const pb = st.perb && st.perb.kelas_id === st.kelas_id && st.perb.mapel_id === st.mapel_id ? st.perb : (st.perb = { kelas_id: st.kelas_id, mapel_id: st.mapel_id, dirty: {}, busy: false });
    const tandai = (sid, warna) => { const el = $(`tr[data-s="${sid}"] [data-perb]`); if (el) el.style.borderColor = warna ? `var(--${warna})` : ''; };
    const segarkanBaris = sid => { const tr = $(`tr[data-s="${sid}"]`), row = d.rows.find(x => x.siswa_id === sid); if (tr && row) $('[data-rapor]', tr).innerHTML = celRapor(row); };
    pb.kirim = async () => {
      if (pb.busy) return;
      const ids = Object.keys(pb.dirty); if (!ids.length) return;
      const kirim = pb.dirty; pb.dirty = {}; pb.busy = true;
      const r = await api('rekap.perbaikan', { kelas_id: pb.kelas_id, mapel_id: pb.mapel_id, rows: ids.map(sid => ({ siswa_id: sid, nilai: kirim[sid] === null ? '' : kirim[sid] })) });
      pb.busy = false;
      if (r.success) {
        r.data.rows.forEach(x => {
          const row = d.rows.find(y => y.siswa_id === x.siswa_id); if (!row) return;
          row.nilai_perbaikan = x.nilai; row.tidak_kumpul = !!x.tm; row.tenggat_perbaikan = x.tenggat || '';
          row.nilai_rapor = x.nilai !== null ? batas : x.tm ? row.nilai_akhir : null;
          if (v2) {
            row.status_perbaikan = x.nilai !== null ? (x.nilai >= d.kkm ? 'tuntas' : 'lanjutan') : x.tm ? 'tidak_kumpul' : 'menunggu';
            if (x.nilai !== null && ['A', 'B'].includes(row.predikat_rapor)) row.predikat_rapor = 'C';
          }
          if (x.nilai !== null) delete tmIsi[x.siswa_id];
          if (pb.dirty[x.siswa_id] === undefined) { segarkanBaris(x.siswa_id); tandai(x.siswa_id, 'success'); setTimeout(() => tandai(x.siswa_id, ''), 1200); }
        });
        const nb = $('#na-batas'); if (nb) nb.innerHTML = infoBatas();
      } else {
        ids.forEach(sid => { if (pb.dirty[sid] === undefined) { pb.dirty[sid] = kirim[sid]; tandai(sid, 'danger'); } });
        toast(r.message, 'error');
        if (r.code === 'LOCKED') { pb.dirty = {}; this.muat(); return; }
        return;    // tidak diulang terus-menerus; dikirim lagi saat ada ketikan berikutnya atau saat Finalisasi
      }
      if (Object.keys(pb.dirty).length) pb.kirim();
    };
    $$('[data-perb]').forEach(inp => {
      let awal = inp.value;
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') inp.blur(); });
      inp.onchange = () => {
        const sid = inp.closest('tr').dataset.s;
        const teks = inp.value.trim().replace(',', '.'), v = teks === '' ? null : Number(teks);
        if (v !== null && (isNaN(v) || v < 0 || v > 100)) { toast('Nilai perbaikan harus 0–100.', 'warning'); inp.value = awal; return; }
        awal = inp.value; pb.dirty[sid] = v === null ? null : Math.round(v * 10) / 10;
        tandai(sid, 'warning'); pb.kirim();
      };
    });
    // Nilai yang belum sempat terkirim (mis. koneksi putus) tetap tampil di kolomnya
    Object.keys(pb.dirty).forEach(sid => { const el = $(`tr[data-s="${sid}"] [data-perb]`); if (el) { el.value = pb.dirty[sid] === null ? '' : pb.dirty[sid]; tandai(sid, 'danger'); } });
    // Jangan pindah halaman / finalisasi sebelum nilai perbaikan terkirim
    App.guard = () => Object.keys(pb.dirty).length || pb.busy ? 'Nilai perbaikan masih disimpan. Tunggu sebentar.' : null;
    const barisDari = el => d.rows.find(x => x.siswa_id === el.closest('tr').dataset.s);
    const bukaTM = async (r, ubahSaja) => {
      if (pb.busy || Object.keys(pb.dirty).length) { const beres = await this.tungguPerbaikan(); if (!beres) { toast('Masih ada nilai perbaikan yang gagal tersimpan. Periksa koneksi lalu coba lagi.', 'error'); return; } }
      const awalTg = r.tenggat_perbaikan && !lewat(r.tenggat_perbaikan) ? r.tenggat_perbaikan : st.tenggatTM || tambahHari(S.today, 7);
      const el = await confirmDialog({
        title: ubahSaja ? 'Ubah tenggat kesempatan terakhir' : 'Tandai tidak mengumpulkan?', icon: 'calendar-clock', chip: 'chip-amber',
        text: `<b>${esc(r.nama)}</b> (nilai akhir ${r.nilai_akhir}, batas ${batas}) belum mengumpulkan tugas perbaikan. Selama ditandai, nilai rapornya tetap <b>${r.nilai_akhir}</b>. Bila tugas dikumpulkan sebelum tenggat, tekan <b>Isi nilai</b>; nilai rapornya menjadi ${batas}.`,
        extra: `<div class="field" style="margin-top:14px"><label>Tenggat kesempatan terakhir</label><input class="input" type="date" id="tm-tg" value="${awalTg}" min="${S.today}"></div><p class="hint" style="margin:8px 0 0">Setelah disimpan, kabari orang tua dengan tombol <b>Kabari ortu</b>. Siswa ini juga tampil di Rekap Perwalian dan Dashboard Kurikulum untuk ditindaklanjuti.</p>`,
        ok: 'Simpan', returnEl: true, validate: e => { const ok = !!$('#tm-tg', e).value; if (!ok) $('#tm-tg', e).classList.add('invalid'); return ok; }
      });
      if (!el) return;
      const tg = $('#tm-tg', el).value; st.tenggatTM = tg;
      const res = await api('rekap.perbaikan', { kelas_id: st.kelas_id, mapel_id: st.mapel_id, rows: [{ siswa_id: r.siswa_id, tm: true, tenggat: tg }] });
      if (!res.success) { toast(res.message, 'error'); if (res.code === 'LOCKED') this.muat(); return; }
      Object.assign(r, { tidak_kumpul: true, tenggat_perbaikan: tg, nilai_perbaikan: null, nilai_rapor: r.nilai_akhir, predikat_rapor: r.predikat }, v2 ? { status_perbaikan: 'tidak_kumpul' } : {});
      delete tmIsi[r.siswa_id];
      toast(ubahSaja ? 'Tenggat kesempatan terakhir diperbarui.' : res.message, 'success'); this.gambar();
    };
    const pesanTM = r => `Assalamu'alaikum warahmatullahi wabarakatuh, Bapak/Ibu${r.nama_ortu ? ' ' + r.nama_ortu : ''}.\n\nKami informasikan bahwa Ananda *${r.nama}* (kelas ${namaKelas(st.kelas_id)}) belum mengumpulkan tugas perbaikan mata pelajaran *${namaMapel(st.mapel_id)}*. Nilai akhir Ananda ${r.nilai_akhir}, sedangkan batas bawah nilai rapor ${batas}.\n\nKami memberi kesempatan terakhir sampai *${hariTanggal(r.tenggat_perbaikan)}*. Bila tugas dikumpulkan sebelum tanggal tersebut, nilai rapor Ananda menjadi ${batas}. Bila tidak, nilai rapor tetap ${r.nilai_akhir}.\n\nMohon bantuan Bapak/Ibu mendampingi Ananda. Terima kasih.\n\n${S.user.nama}\nGuru ${namaMapel(st.mapel_id)}${S.boot.pengaturan && S.boot.pengaturan.nama_sekolah ? ' — ' + S.boot.pengaturan.nama_sekolah : ''}`;
    $$('[data-tm]').forEach(b => b.onclick = () => bukaTM(barisDari(b), false));
    $$('[data-tm-ubah]').forEach(b => b.onclick = () => bukaTM(barisDari(b), true));
    $$('[data-tm-wa]').forEach(b => b.onclick = () => { const r = barisDari(b); bukaTab(linkWa(r.wa_ortu, pesanTM(r))); });
    $$('[data-tm-isi]').forEach(b => b.onclick = () => { const r = barisDari(b); tmIsi[r.siswa_id] = true; this.gambar(); const inp = $(`tr[data-s="${r.siswa_id}"] [data-perb]`); if (inp) inp.focus(); });
    $('#na-print').onclick = async e => { const btn = e.currentTarget; setBusy(btn, true, 'Menyiapkan…'); const r = await api('cetak.html', { jenis: 'nilai_akhir', kelas_id: st.kelas_id, mapel_id: st.mapel_id, mode: st.mode }); setBusy(btn, false); r.success ? printHtml(r.data.html) : toast(r.message, 'error'); };
    $('#na-xl').onclick = () => {
      const ketV2 = r => ({ tuntas: 'Tuntas setelah perbaikan', lanjutan: 'Pendampingan lanjutan', tidak_kumpul: 'Tidak mengumpulkan', menunggu: 'Belum diisi' })[r.status_perbaikan] || '';
      const head = ['No', 'NIS', 'Nama Siswa', 'Rata Tugas', 'Rata UH', 'UTS'].concat(uts ? [] : ['UAS']).concat(['% Hadir', 'Nilai Akhir']).concat(pakaiBatas ? ['Nilai Perbaikan', 'Nilai Rapor'] : []).concat(pakaiBatas && v2 ? ['Keterangan Perbaikan'] : []).concat(['Predikat', 'Status', 'Deskripsi']);
      const rows = d.rows.map((r, i) => [i + 1, r.nis, r.nama, r.rata_tugas, r.rata_uh, r.nilai_uts].concat(uts ? [] : [r.nilai_uas]).concat([r.persen_hadir, r.lengkap ? r.nilai_akhir : ''])
        .concat(pakaiBatas ? [r.tidak_kumpul ? 'Tidak mengumpulkan' : r.nilai_perbaikan === null || r.nilai_perbaikan === undefined ? '' : r.nilai_perbaikan, r.nilai_rapor === null || r.nilai_rapor === undefined ? '' : r.nilai_rapor] : [])
        .concat(pakaiBatas && v2 ? [ketV2(r)] : [])
        .concat([pakaiBatas ? r.predikat_rapor : r.predikat, r.status, r.deskripsi]));
      unduhExcel(`${prat ? 'Pratinjau ' : ''}Nilai ${uts ? 'UTS' : 'Akhir'} ${namaMapel(st.mapel_id)} ${namaKelas(st.kelas_id)}`, { 'Nilai': [head].concat(rows) });
    };
    const fin = $('#na-fin');
    if (fin) fin.onclick = async () => {
      if (!uts && !d.bobot_final && !d.uji_coba) { modal({ title: 'Bobot belum difinalisasi', icon: 'lock', chip: 'chip-amber', body: `<p style="margin:0">Nilai akhir baru bisa difinalisasi setelah bobot nilai <b>${esc(namaMapel(st.mapel_id))}</b> difinalisasi. Buka menu <b>Atur Bobot Nilai</b>, periksa angkanya, lalu tekan <b>Finalisasi Bobot</b>.</p>`, actions: [{ label: 'Nanti', cls: 'btn-outline' }, { label: 'Buka Atur Bobot Nilai', cls: 'btn-primary', onClick: () => { location.hash = '#/bobot'; } }] }); return; }
      if (pb.busy || Object.keys(pb.dirty).length) {
        fin.disabled = true; const beres = await this.tungguPerbaikan(); fin.disabled = false;
        if (!beres) { toast('Masih ada nilai perbaikan yang gagal tersimpan. Periksa koneksi lalu coba lagi.', 'error'); return; }
      }
      const belumPerb = pakaiBatas ? d.rows.filter(r => r.perlu_perbaikan && !r.tidak_kumpul && (r.nilai_perbaikan === null || r.nilai_perbaikan === undefined)) : [];
      if (!kurang && belumPerb.length) { modal({ title: 'Belum bisa difinalisasi', icon: 'circle-alert', chip: 'chip-amber', body: `<p style="margin-top:0">${belumPerb.length} siswa di bawah batas nilai rapor (${batas}) belum diberi nilai perbaikan. Isi kolom <b>Nilai Perbaikan</b>, atau tekan <b>TM</b> bila siswa tidak mengumpulkan sampai tenggat, untuk:</p><ul style="padding-left:18px;margin:0">${belumPerb.slice(0, 8).map(r => `<li><b>${esc(r.nama)}</b> — nilai akhir ${r.nilai_akhir}</li>`).join('')}${belumPerb.length > 8 ? '<li>…</li>' : ''}</ul>`, actions: [{ label: 'Mengerti', cls: 'btn-primary' }] }); return; }
      if (kurang) { modal({ title: 'Belum bisa difinalisasi', icon: 'circle-alert', chip: 'chip-rose', body: `<p style="margin-top:0">${kurang} siswa masih memiliki komponen nilai yang belum lengkap:</p><ul style="padding-left:18px;margin:0">${d.rows.filter(r => !r.lengkap).slice(0, 8).map(r => `<li><b>${esc(r.nama)}</b> — ${esc(r.kurang.join(', '))}</li>`).join('')}${kurang > 8 ? '<li>…</li>' : ''}</ul>`, actions: [{ label: 'Mengerti', cls: 'btn-primary' }] }); return; }
      if (!(await confirmDialog({ title: `Finalisasi ${uts ? 'nilai UTS' : 'nilai akhir'}?`, icon: 'lock', chip: 'chip-lime', text: `Nilai ${esc(namaMapel(st.mapel_id))} kelas ${esc(namaKelas(st.kelas_id))} akan dikunci. Tuntas: <b>${d.ringkas.tuntas}</b> • Belum tuntas: <b>${d.ringkas.belum}</b>. Setelah final, perubahan harus melalui izin bagian kurikulum, dan email pemberitahuan dikirim ke kurikulum.`, ok: 'Ya, Finalisasi' }))) return;
      setBusy(fin, true, 'Memfinalisasi…');
      const r = await api('rekap.finalisasi', { kelas_id: st.kelas_id, mapel_id: st.mapel_id, mode: st.mode });
      setBusy(fin, false); toast(r.message, r.success ? 'success' : 'error', 7000);
      if (r.success) this.muat();
    };
    const aju = $('#na-aju');
    if (aju) aju.onclick = async () => {
      const el = await confirmDialog({ title: 'Ajukan perubahan nilai', icon: 'file-pen-line', chip: 'chip-amber', text: `Jelaskan alasan perubahan ${uts ? 'nilai UTS' : 'nilai akhir'} ${esc(namaMapel(st.mapel_id))} kelas ${esc(namaKelas(st.kelas_id))}. Bagian kurikulum akan meninjau pengajuan Anda.`, extra: `<div class="field" style="margin-top:14px"><label>Alasan pengajuan</label><textarea class="textarea" id="aj-alasan" placeholder="Contoh: Terdapat salah input nilai UAS untuk 2 siswa karena baris tertukar." maxlength="800"></textarea></div>`, ok: 'Kirim Pengajuan', returnEl: true, validate: e => { const ok = $('#aj-alasan', e).value.trim().length >= 10; if (!ok) $('#aj-alasan', e).classList.add('invalid'); return ok; } });
      if (!el) return;
      const r = await api('rekap.ajukan', { kelas_id: st.kelas_id, mapel_id: st.mapel_id, mode: st.mode, alasan: $('#aj-alasan', el).value });
      toast(r.message, r.success ? 'success' : 'error'); if (r.success) this.muat();
    };
  }
};

// ---------------------------------------------------------------- JURNAL MENGAJAR
// Jam ke- disimpan sebagai teks ringkas: "1-2,5" ⇄ [1, 2, 5]
function daftarJam(teks) {
  const out = [];
  String(teks || '').replace(/\s/g, '').split(',').forEach(b => { const p = b.split('-'), a = parseInt(p[0], 10), z = parseInt(p[1] || p[0], 10); if (a > 0 && z >= a && z - a <= 20) for (let i = a; i <= z; i++) if (!out.includes(i)) out.push(i); });
  return out.sort((x, y) => x - y);
}
function teksJam(list) {
  const a = (list || []).slice().sort((x, y) => x - y), out = [];
  for (let i = 0; i < a.length;) { let j = i; while (j + 1 < a.length && a[j + 1] === a[j] + 1) j++; out.push(j > i ? a[i] + '-' + a[j] : String(a[i])); i = j + 1; }
  return out.join(',');
}
function rentangJamTeks(list) {
  const jp = S.boot.jam_pelajaran || [];
  return teksJam(list).split(',').filter(Boolean).map(b => { const p = b.split('-'), a = jp[+p[0] - 1], z = jp[+(p[1] || p[0]) - 1]; return a && z ? a.mulai + '–' + z.selesai : ''; }).filter(Boolean).join(', ');
}
// Riwayat jurnal: jam sama → "Jam ke 1-2 · 07:30-08:50" + label kelas; jam berbeda → satu label per kelas ("7A · Jam 1-2,5")
function jamPerKelas(e) {
  const ids = e.kelas_ids || [], jk = e.jam_kelas || {};
  if (ids.length > 1 && new Set(ids.map(k => jk[k])).size > 1) return ids.map((k, i) => badge(`${e.kelas[i]} · Jam ${jk[k] || '-'}`, 'b-lime')).join('');
  return `<span class="badge b-outline">${labelJam(e.jam_ke)}${e.waktu ? ' · ' + esc(e.waktu) : ''}</span>${(e.kelas || []).map(k => badge(k, 'b-lime')).join('')}`;
}
function labelJam(jamKe) { const t = String(jamKe || '-'); return esc(t.includes(':') ? 'Jam ' + t : 'Jam ke ' + t); }
// Selama materi disimpan ke server: kunci pilihan materi agar tidak tampak "macet"
function menungguMateri() {
  const sel = $('#j-materi'), b = $('#j-mubah'); if (b) b.disabled = true;
  if (sel) { sel.disabled = true; const o = sel.options[sel.selectedIndex]; if (o) o.textContent = 'Menyimpan materi…'; }
}
const METODE = ['Ceramah & Tanya Jawab', 'Diskusi Kelompok', 'Diskusi Kelompok & Latihan Terbimbing', 'Problem Based Learning', 'Project Based Learning', 'Discovery Learning', 'Praktikum', 'Presentasi', 'Latihan Soal'];
PAGES.jurnal = {
  title: 'Jurnal Mengajar',
  async render(v, p, ctx) {
    const pairs = pairsTulis(), ta = S.boot.ta_aktif;
    const mapelList = mapelDari(pairs);
    const tgl = p.get('tanggal') && p.get('tanggal') <= S.today ? p.get('tanggal') : S.today;
    const f = this.f = { grup_id: '', tanggal: tgl, mapel_id: p.get('mapel') && mapelList.some(m => m.mapel_id === p.get('mapel')) ? p.get('mapel') : (mapelList[0] || {}).mapel_id, kelas_ids: p.get('kelas') ? [p.get('kelas')] : [], jam_kelas: p.get('kelas') && p.get('jam') ? { [p.get('kelas')]: daftarJam(p.get('jam')) } : {}, materi: '', materi_id: '', metode: '', tujuan: '', kegiatan: '', tidak_hadir: '', kendala: '', tindak_lanjut: '' };
    const st = this.st = { tab: 'isi', bulan: tgl.slice(0, 7), rekap: null, pairs, ctx, ubah: false };
    v.innerHTML = `
      <div class="page-head"><div><h1 class="page-title">Jurnal Mengajar</h1><p class="page-sub">Catat pelaksanaan pembelajaran harian dan pantau rekapitulasi bulanan Anda.</p></div>
        <div class="head-actions"><span class="head-info">${ic('calendar', 'ic-sm')}<small>Semester</small><b>${esc(ta ? ta.semester + ' ' + ta.tahun_ajaran : '-')}</b></span><div class="tabs-box" id="j-tabs"><button data-t="isi" class="on">Isi Jurnal</button><button data-t="riwayat">Riwayat &amp; Rekap Bulanan</button></div></div></div>
      <div id="j-body"></div>`;
    if (!pairs.length) { $('#j-body').innerHTML = tanpaPenugasan(); return; }
    App.guard = () => st.ubah ? 'Jurnal yang sedang diisi belum disimpan.' : null;
    $$('#j-tabs button').forEach(b => b.onclick = () => { st.tab = b.dataset.t; $$('#j-tabs button').forEach(x => x.classList.toggle('on', x === b)); this.gambar(); });
    this.gambar();
  },
  terjadwal(tanggal, mapel_id) {
    const wd = String(weekday(tanggal));
    return (S.boot.jadwal || []).filter(j => String(j.hari) === wd && j.mapel_id === mapel_id);
  },
  gambar() {
    const st = this.st;
    if (st.tab === 'isi') {
      $('#j-body').innerHTML = `<div class="grid" style="grid-template-columns:minmax(0,1.75fr) minmax(300px,1fr);align-items:start" id="j-grid"><div class="card" id="j-form"></div><div class="card" id="j-side">${skelBlock(380)}</div></div>`;
      if (window.innerWidth < 1100) $('#j-grid').style.gridTemplateColumns = '1fr';
      this.form(); this.muatRekap();
    } else {
      $('#j-body').innerHTML = `<div class="grid" style="grid-template-columns:minmax(0,1.75fr) minmax(300px,1fr);align-items:start" id="j-grid"><div class="card" id="j-list">${skelBlock(400)}</div><div class="card" id="j-side">${skelBlock(380)}</div></div>`;
      if (window.innerWidth < 1100) $('#j-grid').style.gridTemplateColumns = '1fr';
      this.muatRekap();
    }
  },
  form() {
    const f = this.f, st = this.st;
    const mapel = mapelDari(st.pairs), kelas = kelasDari(st.pairs.filter(p => p.mapel_id === f.mapel_id));
    const jd = this.terjadwal(f.tanggal, f.mapel_id), jdKelas = jd.map(j => j.kelas_id);
    if (!f.grup_id && !f.kelas_ids.length && jdKelas.length) f.kelas_ids = uniq(jdKelas);
    f.kelas_ids = f.kelas_ids.filter(k => kelas.some(x => x.kelas_id === k));
    // Jam ke- per kelas: terisi dari jadwal hari itu bila belum dipilih
    f.kelas_ids.forEach(k => { if (!f.jam_kelas[k]) f.jam_kelas[k] = daftarJam(jd.filter(j => j.kelas_id === k).map(j => j.jam_ke).join(',')); });
    Object.keys(f.jam_kelas).forEach(k => { if (!f.kelas_ids.includes(k)) delete f.jam_kelas[k]; });
    const nJam = Math.max((S.boot.jam_pelajaran || []).length, 1) || 9, jp = S.boot.jam_pelajaran || [];
    const kelasUrut = kelas.filter(k => f.kelas_ids.includes(k.kelas_id));
    // Daftar materi: sama dengan Input Nilai, menurut tingkat kelas yang dipilih
    const tingkat = uniq((kelasUrut.length ? kelasUrut : kelas.slice(0, 1)).map(k => String(k.tingkat)));
    const grupMateri = tingkat.map(t => { const ms = materiPerSemester(f.mapel_id, t); return { t, list: ms.kini.concat(ms.lain), kini: ms.kini, lain: ms.lain, sem: ms.sem, labelLain: ms.labelLain }; });
    const semuaMateri = grupMateri.flatMap(g => g.list);
    const dipilih = semuaMateri.find(m => m.materi_id === f.materi_id) || (f.materi ? semuaMateri.find(m => m.nama_materi === f.materi) : null);
    f.materi_id = dipilih ? dipilih.materi_id : '';
    // Teks materi lama hanya dipertahankan saat mengubah jurnal tersimpan; jurnal baru yang ganti mapel/kelas → pilih ulang
    if (!dipilih && !f.grup_id) f.materi = '';
    const lamaTeks = f.materi && !dipilih ? f.materi : '';
    // materi semester ini di depan; materi semester lain diberi keterangan/kelompok tersendiri
    const opsi = (list, ket) => list.map(m => `<option value="${m.materi_id}" ${m.materi_id === f.materi_id ? 'selected' : ''}>${esc(m.nama_materi)}${ket ? ' · ' + esc(m.semester) : ''}</option>`).join('');
    const g0 = grupMateri[0];
    const opsiMateri = grupMateri.length > 1
      ? grupMateri.map(g => `<optgroup label="Kelas ${esc(g.t)}">${opsi(g.kini)}${opsi(g.lain, true)}</optgroup>`).join('')
      : !g0 ? '' : g0.lain.length
        ? (g0.kini.length ? `<optgroup label="Semester ${esc(g0.sem)}">${opsi(g0.kini)}</optgroup>` : '') + `<optgroup label="Materi semester ${esc(g0.labelLain)} (sebelumnya)">${opsi(g0.lain)}</optgroup>`
        : opsi(g0.list);
    $('#j-form').innerHTML = `
      <div class="card-head sep"><div class="card-titlebox"><span class="chipic chip-lime">${ic('book-open')}</span><div><h3 class="card-title">${f.grup_id ? 'Ubah Jurnal Mengajar' : 'Form Jurnal Mengajar Harian'}</h3><p class="card-sub">Lengkapi detail pertemuan kelas yang telah dilaksanakan.</p></div></div>
        <div class="flex">${f.grup_id ? `<button class="btn btn-ghost btn-sm" id="j-batal">${ic('x', 'ic-sm')} Batal Ubah</button>` : ''}<button class="btn btn-outline" data-hadir>${ic('clipboard-check', 'ic-sm')} Isi Kehadiran</button></div></div>
      <div class="form-grid fg-3">
        <div class="field"><label>Tanggal</label><input class="input" type="date" id="j-tgl" max="${S.today}" value="${f.tanggal}"></div>
        <div class="field"><label>Mapel</label><select class="select" id="j-mapel">${opts(mapel, 'mapel_id', 'nama_mapel', f.mapel_id)}</select></div>
        <div class="field"><label>Metode</label><input class="input" id="j-metode" list="j-metlist" value="${esc(f.metode)}" placeholder="Pilih atau ketik"><datalist id="j-metlist">${METODE.map(m => `<option value="${esc(m)}">`).join('')}</datalist></div>
        <div class="field span-all"><div class="flex between flex-wrap"><label class="lbl">Pilihan Kelas (bisa lebih dari satu)</label><span class="muted" style="font-size:13px">${jd.length ? 'Kelas terjadwal hari itu otomatis tercentang' : 'Tidak ada jadwal ' + esc(namaMapel(f.mapel_id)) + ' di hari ' + HARI[parseTgl(f.tanggal).getDay()]}</span></div>
          <div class="chips" id="j-kelas" style="margin-top:4px">${kelas.map(k => `<button type="button" class="chip ring ${f.kelas_ids.includes(k.kelas_id) ? 'on' : ''}" data-k="${k.kelas_id}">${ic(f.kelas_ids.includes(k.kelas_id) ? 'circle-check' : 'circle', 'ic-sm')} ${esc(k.nama_kelas)} ${jdKelas.includes(k.kelas_id) ? '<span class="tag">Terjadwal</span>' : ''}</button>`).join('')}</div></div>
        <div class="field span-all" id="j-jam"><div class="flex between flex-wrap"><label class="lbl">Jam ke- <span class="req">*</span></label><span class="muted" style="font-size:13px">Setiap kelas bisa dicentang lebih dari satu jam</span></div>
          ${kelasUrut.length ? kelasUrut.map(k => `<div class="jam-baris" data-jk="${k.kelas_id}"><b class="jam-kls">${esc(k.nama_kelas)}</b><div class="chips jam-chips">${Array.from({ length: nJam }, (_, i) => i + 1).map(n => `<button type="button" class="chip jam ${(f.jam_kelas[k.kelas_id] || []).includes(n) ? 'on' : ''}" data-j="${n}" title="${jp[n - 1] ? esc(jp[n - 1].mulai + ' - ' + jp[n - 1].selesai) : ''}">${n}</button>`).join('')}</div><span class="muted jam-waktu">${esc(rentangJamTeks(f.jam_kelas[k.kelas_id] || []))}</span></div>`).join('') : `<div class="muted" style="font-size:13px">Pilih kelas terlebih dahulu.</div>`}</div>
        <div class="field span-all"><label>Materi / Bab <span class="req">*</span></label>
          <div class="flex" style="gap:8px"><select class="select" id="j-materi" style="flex:1;min-width:0"><option value="">— Pilih materi —</option>${lamaTeks ? `<option value="__lama" selected>${esc(lamaTeks)} (tertulis di jurnal ini)</option>` : ''}${opsiMateri}<option value="__baru">+ Tambah materi baru…</option></select>
            <button type="button" class="btn btn-outline btn-icon" id="j-mubah" title="Ganti nama materi terpilih" aria-label="Ganti nama materi terpilih" ${f.materi_id ? '' : 'disabled'}>${ic('pencil', 'ic-sm')}</button></div>
          <span class="hint">Daftar materi sama dengan di Input Nilai. Pilih <b>+ Tambah materi baru</b> bila belum ada, atau tombol pensil untuk mengganti nama.</span></div>
        <div class="field span-all"><label>Tujuan Pembelajaran</label><input class="input" id="j-tujuan" value="${esc(f.tujuan)}" placeholder="Peserta didik mampu…"></div>
        <div class="field span-all"><label>Kegiatan Pembelajaran <span class="req">*</span></label><textarea class="textarea" id="j-kegiatan" placeholder="1. Pendahuluan: …&#10;2. Inti: …&#10;3. Penutup: …">${esc(f.kegiatan)}</textarea></div>
        <div class="field"><label>Siswa Tidak Hadir</label><input class="input" id="j-th" value="${esc(f.tidak_hadir)}" placeholder="Nama (S/I/A)"><span class="hint" id="j-th-info" hidden></span></div>
        <div class="field"><label>Kendala</label><input class="input" id="j-kendala" value="${esc(f.kendala)}" placeholder="Opsional"></div>
        <div class="field"><label>Tindak Lanjut</label><input class="input" id="j-tl" value="${esc(f.tindak_lanjut)}" placeholder="Opsional"></div>
      </div>
      <div class="flex flex-wrap" style="justify-content:flex-end;border-top:1px solid var(--border);margin-top:22px;padding-top:18px;gap:12px">
        <button class="btn btn-outline" data-hadir>${ic('clipboard-check', 'ic-sm')} Isi Kehadiran</button><button class="btn btn-primary" id="j-save">${ic('save', 'ic-sm')} ${f.grup_id ? 'Simpan Perubahan' : 'Simpan Jurnal'}</button></div>`;
    const baca = () => {
      const mv = $('#j-materi').value;
      if (mv === '__lama') { f.materi = lamaTeks; f.materi_id = ''; }
      else if (mv && mv !== '__baru') { const m = semuaMateri.find(x => x.materi_id === mv); f.materi_id = mv; f.materi = m ? m.nama_materi : ''; }
      else if (!mv) { f.materi = ''; f.materi_id = ''; }
      f.metode = $('#j-metode').value; f.tujuan = $('#j-tujuan').value; f.kegiatan = $('#j-kegiatan').value; if (!$('#j-th').readOnly) f.tidak_hadir = $('#j-th').value; f.kendala = $('#j-kendala').value; f.tindak_lanjut = $('#j-tl').value;
    };
    $$('#j-form input, #j-form textarea, #j-form select').forEach(x => x.addEventListener('input', () => { st.ubah = true; }));
    $('#j-tgl').onchange = e => { baca(); f.tanggal = e.target.value || S.today; if (!f.grup_id) { f.kelas_ids = []; f.jam_kelas = {}; } this.form(); if (f.tanggal.slice(0, 7) !== st.bulan) { st.bulan = f.tanggal.slice(0, 7); this.muatRekap(); } };
    $('#j-mapel').onchange = e => { baca(); f.mapel_id = e.target.value; f.kelas_ids = []; f.jam_kelas = {}; f.materi = ''; f.materi_id = ''; this.form(); };
    $$('#j-kelas .chip').forEach(c => c.onclick = () => { baca(); const k = c.dataset.k; if (f.kelas_ids.includes(k)) { f.kelas_ids.splice(f.kelas_ids.indexOf(k), 1); delete f.jam_kelas[k]; } else f.kelas_ids.push(k); st.ubah = true; this.form(); });
    $$('#j-jam .jam-baris').forEach(row => {
      const k = row.dataset.jk;
      $$('.chip', row).forEach(c => c.onclick = () => {
        const n = +c.dataset.j, a = f.jam_kelas[k] = (f.jam_kelas[k] || []).slice();
        a.includes(n) ? a.splice(a.indexOf(n), 1) : a.push(n); a.sort((x, y) => x - y);
        c.classList.toggle('on', a.includes(n)); $('.jam-waktu', row).textContent = rentangJamTeks(a);
        row.classList.remove('invalid'); st.ubah = true;
      });
    });
    $('#j-materi').onchange = async e => {
      st.ubah = true;
      if (e.target.value !== '__baru') { baca(); $('#j-mubah').disabled = !f.materi_id; e.target.classList.remove('invalid'); return; }
      baca(); const m = await this.tambahMateri(tingkat);
      if (m) { f.materi_id = m.materi_id; f.materi = m.nama_materi; }
      this.form();
    };
    $('#j-mubah').onclick = async () => { baca(); const m = await this.ubahMateri(f.materi_id); if (m) f.materi = m.nama_materi; this.form(); };
    this.isiAbsen();
    $$('[data-hadir]').forEach(b => b.onclick = () => { const k = f.kelas_ids[0]; if (!k) { toast('Pilih kelas terlebih dahulu.', 'warning'); return; } location.hash = `#/kehadiran?kelas=${k}&mapel=${f.mapel_id}&tanggal=${f.tanggal}`; });
    const bt = $('#j-batal'); if (bt) bt.onclick = () => { this.reset(); this.form(); };
    $('#j-save').onclick = async e => {
      baca();
      const salah = [];
      if (!f.kelas_ids.length) salah.push('pilih kelas');
      const tanpaJam = kelasUrut.filter(k => !(f.jam_kelas[k.kelas_id] || []).length);
      if (tanpaJam.length) { salah.push('pilih jam ke- untuk kelas ' + tanpaJam.map(k => k.nama_kelas).join(', ')); tanpaJam.forEach(k => { const r = $(`#j-jam [data-jk="${k.kelas_id}"]`); if (r) r.classList.add('invalid'); }); }
      if (!f.materi.trim()) { salah.push('pilih materi'); $('#j-materi').classList.add('invalid'); }
      if (!f.kegiatan.trim()) { salah.push('isi kegiatan pembelajaran'); $('#j-kegiatan').classList.add('invalid'); }
      if (salah.length) { toast('Mohon ' + salah.join(', ') + '.', 'warning'); return; }
      const jam_kelas = {}; f.kelas_ids.forEach(k => { jam_kelas[k] = teksJam(f.jam_kelas[k] || []); });
      const data = Object.assign({}, f, { jam_kelas, jam_ke: jam_kelas[f.kelas_ids[0]] || '' });
      delete data.materi_id;
      const btn = e.currentTarget; setBusy(btn, true, 'Menyimpan…');
      const r = await api('jurnal.simpan', data);
      setBusy(btn, false); toast(r.message, r.success ? 'success' : 'error');
      if (r.success) { st.ubah = false; this.reset(true); this.form(); if (r.data && r.data.rekap && r.data.bulan === st.bulan) { st.rekap = r.data.rekap; this.sisi(); if (st.tab === 'riwayat') this.daftar(); } else this.muatRekap(); }
    };
  },
  // Siswa tidak hadir diambil dari Kehadiran tanggal itu. Semua kelas terpilih sudah diisi Kehadirannya → kotak terisi
  // otomatis (diubah lewat menu Kehadiran); belum → guru mengetik seperti biasa.
  async isiAbsen() {
    const f = this.f, el = $('#j-th'), info = $('#j-th-info'); if (!el || !info) return;
    const kunci = [f.tanggal, f.mapel_id, f.kelas_ids.join(',')].join('|'); this._absen = kunci;
    const manual = () => { el.readOnly = false; el.classList.remove('otomatis'); el.value = f.tidak_hadir || ''; el.removeAttribute('title'); };
    // "2 siswa: 1 Sakit, 1 Alpa" — ringkasan agar terbaca walau kotaknya sempit
    const ringkas = list => { const n = { S: 0, I: 0, A: 0 }; list.forEach(k => (k.teks.match(/\((S|I|A)\)/g) || []).forEach(x => n[x[1]]++)); const t = n.S + n.I + n.A;
      return t ? `${t} siswa tidak hadir (${[['S', 'Sakit'], ['I', 'Izin'], ['A', 'Alpa']].filter(x => n[x[0]]).map(x => n[x[0]] + ' ' + x[1]).join(', ')})` : 'semua siswa hadir'; };
    if (!f.mapel_id || !f.kelas_ids.length) { manual(); info.hidden = true; return; }
    const r = await api('jurnal.absen', { tanggal: f.tanggal, mapel_id: f.mapel_id, kelas_ids: f.kelas_ids });
    if (this._absen !== kunci || !el.isConnected || !r.success) return;
    const ks = r.data.kelas, ada = ks.filter(k => k.ada), teks = k => k.teks || 'Semua hadir';
    const keHadir = `<a href="#/kehadiran?kelas=${(ada[0] || ks[0]).kelas_id}&mapel=${f.mapel_id}&tanggal=${f.tanggal}">Kehadiran</a>`;
    if (ada.length && ada.length === ks.length) {
      el.readOnly = true; el.classList.add('otomatis');
      el.value = ks.length > 1 && !ks.every(k => k.teks === ks[0].teks) ? ks.map(k => `${k.nama}: ${teks(k)}`).join(' · ') : teks(ks[0]);
      el.title = el.value;
      info.innerHTML = `Otomatis dari ${keHadir}: ${ringkas(ks)}. Ubah lewat menu Kehadiran.`;
      info.hidden = false;
    } else {
      manual();
      info.innerHTML = ada.length ? `${ada.map(k => `${esc(k.nama)}: ${esc(teks(k))}`).join(' · ')} (otomatis dari ${keHadir}). Isian di atas untuk kelas lainnya.` : '';
      info.hidden = !ada.length;
    }
  },
  async tambahMateri(tingkatList) {
    const f = this.f, list = (tingkatList || []).filter(Boolean);
    if (!list.length) { toast('Pilih kelas terlebih dahulu.', 'warning'); return null; }
    const el = await confirmDialog({ title: 'Tambah materi / bab', icon: 'plus', chip: 'chip-lime', text: `${esc(namaMapel(f.mapel_id))}. Materi baru juga muncul di Input Nilai.`,
      extra: `${list.length > 1 ? `<div class="field" style="margin-top:14px"><label>Untuk kelas</label><select class="select" id="mt-tk">${list.map(t => `<option value="${esc(t)}">Kelas ${esc(t)}</option>`).join('')}</select></div>` : ''}<div class="field" style="margin-top:14px"><label>Nama materi</label><input class="input" id="mt-nama" maxlength="120" placeholder="Contoh: Persamaan Linear Satu Variabel"></div>`,
      ok: 'Tambah', returnEl: true, validate: e => { const ok = $('#mt-nama', e).value.trim().length >= 2; if (!ok) $('#mt-nama', e).classList.add('invalid'); return ok; } });
    if (!el) return null;
    menungguMateri();
    const tk = list.length > 1 ? $('#mt-tk', el).value : list[0];
    const r = await api('materi.tambah', { mapel_id: f.mapel_id, tingkat: tk, nama_materi: $('#mt-nama', el).value.trim() });
    if (!r.success) { toast(r.message, 'error'); return null; }
    S.boot.materi.push(r.data.materi); toast(r.message);
    return r.data.materi;
  },
  async ubahMateri(materi_id) {
    const m = (S.boot.materi || []).find(x => x.materi_id === materi_id);
    if (!m) return null;
    const el = await confirmDialog({ title: 'Ganti nama materi', icon: 'pencil', chip: 'chip-lime', text: `${esc(namaMapel(m.mapel_id))} • Kelas ${esc(m.tingkat)}. Nama baru juga berlaku di Input Nilai; jurnal yang sudah tersimpan tetap memakai nama lama.`,
      extra: `<div class="field" style="margin-top:14px"><label>Nama materi</label><input class="input" id="mt-nama" maxlength="120" value="${esc(m.nama_materi)}"></div>`,
      ok: 'Simpan', returnEl: true, validate: e => { const ok = $('#mt-nama', e).value.trim().length >= 2; if (!ok) $('#mt-nama', e).classList.add('invalid'); return ok; } });
    if (!el) return null;
    menungguMateri();
    const r = await api('materi.ubah', { materi_id, nama_materi: $('#mt-nama', el).value.trim() });
    if (!r.success) { toast(r.message, 'error'); return null; }
    m.nama_materi = r.data.materi.nama_materi; toast(r.message);
    return m;
  },
  reset(simpanTanggal) { const f = this.f; Object.assign(f, { grup_id: '', kelas_ids: [], jam_kelas: {}, materi: '', materi_id: '', tujuan: '', kegiatan: '', tidak_hadir: '', kendala: '', tindak_lanjut: '' }); if (!simpanTanggal) f.tanggal = S.today; this.st.ubah = false; },
  async muatRekap() {
    const st = this.st;
    const r = await api('jurnal.bulan', { bulan: st.bulan });
    if (!st.ctx.alive()) return;
    if (!r.success) { $('#j-side').innerHTML = errorBox(r.message); return; }
    st.rekap = r.data; this.sisi(); if (st.tab === 'riwayat') this.daftar();
  },
  sisi() {
    const st = this.st, d = st.rekap;
    const awal = (weekday(d.kalender[0].tanggal) + 6) % 7;
    const bisaMaju = st.bulan < S.today.slice(0, 7);
    $('#j-side').innerHTML = `
      <div class="card-head" style="margin-bottom:6px"><div><h3 class="card-title">Riwayat &amp; Rekap Bulanan</h3><p class="card-sub">${esc(d.label)} · ${d.jumlah} jurnal</p></div><span class="badge b-success" style="font-size:13px">${d.persen}% Terisi</span></div>
      <div class="flex between" style="margin:12px 0"><div class="legend-inline"><span><span class="dot green"></span> Terisi (${d.hari_terisi} hari)</span><span><span class="dot amber"></span> Belum diisi (${d.hari_kurang} hari)</span></div>
        <div class="flex" style="gap:4px"><button class="btn btn-ghost btn-icon sm" id="cal-prev" aria-label="Bulan sebelumnya">${ic('chevron-left', 'ic-sm')}</button><button class="btn btn-ghost btn-icon sm" id="cal-next" aria-label="Bulan berikutnya" ${bisaMaju ? '' : 'disabled'}>${ic('chevron-right', 'ic-sm')}</button></div></div>
      <div class="cal" style="border-top:1px solid var(--border);padding-top:14px">${['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(x => `<div class="dow">${x}</div>`).join('')}
        ${'<div class="d pad"></div>'.repeat(awal)}${d.kalender.map(k => `<button type="button" class="d ${k.status === '' || k.status === 'akan' ? 'off' : k.status} ${k.tanggal === S.today ? 'today' : ''}" data-t="${k.tanggal}" style="cursor:${k.tanggal <= S.today ? 'pointer' : 'default'};border-width:${k.tanggal === S.today ? 2 : 1}px" title="${tglIndo(k.tanggal)}${k.status === 'libur' ? ' (libur)' : ''}">${+k.tanggal.slice(8)}<i></i></button>`).join('')}</div>
      <div style="border-top:1px solid var(--border);margin-top:16px;padding-top:16px" class="stack">
        <button class="btn btn-outline btn-block" id="j-cetak">${ic('printer', 'ic-sm')} Cetak PDF</button>
        ${d.terkunci ? `<div class="note ok">${ic('circle-check', 'ic-sm')} Jurnal ${esc(d.label)} sudah terkirim ke kurikulum ${d.terkunci.file_url ? `· <a href="${esc(d.terkunci.file_url)}" target="_blank" rel="noopener">Buka PDF</a>` : ''}</div>` : `<button class="btn btn-primary btn-block" id="j-kirim" ${d.jumlah ? '' : 'disabled'}>${ic('send', 'ic-sm')} Kirim Jurnal Bulanan</button>`}
      </div>`;
    const geser = n => { const p = st.bulan.split('-'); let y = +p[0], m = +p[1] + n; if (m < 1) { m = 12; y--; } if (m > 12) { m = 1; y++; } st.bulan = `${y}-${String(m).padStart(2, '0')}`; this.muatRekap(); };
    $('#cal-prev').onclick = () => geser(-1); $('#cal-next').onclick = () => geser(1);
    $$('#j-side .cal .d[data-t]').forEach(b => b.onclick = () => { if (b.dataset.t > S.today) return; if (st.tab !== 'isi') { st.tab = 'isi'; $$('#j-tabs button').forEach(x => x.classList.toggle('on', x.dataset.t === 'isi')); this.gambar(); } this.f.tanggal = b.dataset.t; if (!this.f.grup_id) { this.f.kelas_ids = []; this.f.jam_kelas = {}; } this.form(); });
    $('#j-cetak').onclick = async e => { const btn = e.currentTarget; setBusy(btn, true, 'Menyiapkan…'); const r = await api('jurnal.html', { bulan: st.bulan }); setBusy(btn, false); r.success ? printHtml(r.data.html) : toast(r.message, 'error'); };
    const k = $('#j-kirim');
    if (k) k.onclick = async () => {
      if (!(await confirmDialog({ title: `Kirim jurnal ${d.label}?`, icon: 'send', chip: 'chip-lime', text: `${d.jumlah} jurnal (${d.persen}% jadwal terisi) akan dikirim ke bagian kurikulum sebagai PDF. Setelah dikirim, jurnal bulan ini <b>terkunci</b> dan tidak bisa diubah.${d.hari_kurang ? `<br><br><span class="warning-text">Masih ada ${d.hari_kurang} hari dengan jadwal yang belum diisi.</span>` : ''}`, ok: 'Kirim Sekarang' }))) return;
      setBusy(k, true, 'Mengirim…');
      const r = await api('jurnal.kirim', { bulan: st.bulan });
      setBusy(k, false); toast(r.message, r.success ? 'success' : 'error');
      if (r.success) { if (r.data.html) printHtml(r.data.html); this.muatRekap(); }
    };
  },
  daftar() {
    const st = this.st, d = st.rekap;
    $('#j-list').innerHTML = `<div class="card-head"><div><h3 class="card-title">Jurnal ${esc(d.label)}</h3><p class="card-sub">${d.entri.length} entri ${d.terkunci ? '• terkunci (sudah dikirim)' : ''}</p></div></div>
      ${d.entri.length ? d.entri.slice().reverse().map(e => `<div class="entry"><div class="entry-head"><b>${esc(e.hari)}, ${tglPendek(e.tanggal)}</b>${jamPerKelas(e)}<span class="muted" style="font-size:13px">${esc(e.mapel)}</span>
        ${d.terkunci ? '' : `<span class="flex entry-aksi"><button class="btn btn-ghost btn-icon sm" data-ed="${e.grup_id}" title="Ubah">${ic('pencil', 'ic-sm')}</button><button class="btn btn-ghost btn-icon sm" data-del="${e.grup_id}" title="Hapus">${ic('trash-2', 'ic-sm')}</button></span>`}</div>
        <p><b>Materi:</b> ${esc(e.materi)}</p>${e.tujuan ? `<p><b>Tujuan:</b> ${esc(e.tujuan)}</p>` : ''}<p><b>Kegiatan:</b> ${esc(e.kegiatan).replace(/\n/g, ' ')}</p>
        <p>${e.metode ? `<b>Metode:</b> ${esc(e.metode)} · ` : ''}<b>Tidak hadir:</b> ${esc(e.tidak_hadir || '-')}${e.kendala ? ` · <b>Kendala:</b> ${esc(e.kendala)}` : ''}${e.tindak_lanjut ? ` · <b>Tindak lanjut:</b> ${esc(e.tindak_lanjut)}` : ''}</p></div>`).join('')
        : empty({ icon: 'book-open', title: 'Belum ada jurnal di bulan ini', action: '<button class="btn btn-primary" id="j-ke-isi">Isi Jurnal</button>' })}`;
    const ki = $('#j-ke-isi'); if (ki) ki.onclick = () => $('#j-tabs [data-t=isi]').click();
    $$('[data-ed]').forEach(b => b.onclick = () => {
      const e = d.entri.find(x => x.grup_id === b.dataset.ed);
      const jk = {}; e.kelas_ids.forEach(k => { jk[k] = daftarJam(e.jam_kelas && e.jam_kelas[k] !== undefined ? e.jam_kelas[k] : e.jam_ke); });
      Object.assign(this.f, { grup_id: e.grup_id, tanggal: e.tanggal, mapel_id: e.mapel_id, kelas_ids: e.kelas_ids.slice(), jam_kelas: jk, materi: e.materi, materi_id: '', metode: e.metode, tujuan: e.tujuan, kegiatan: e.kegiatan, tidak_hadir: e.tidak_hadir_isian !== undefined ? e.tidak_hadir_isian : (e.tidak_hadir === '-' ? '' : e.tidak_hadir), kendala: e.kendala, tindak_lanjut: e.tindak_lanjut });
      $('#j-tabs [data-t=isi]').click();
    });
    $$('[data-del]').forEach(b => b.onclick = async () => {
      if (!(await confirmDialog({ title: 'Hapus jurnal ini?', icon: 'trash-2', chip: 'chip-rose', text: 'Jurnal untuk semua kelas dalam entri ini akan dihapus.', ok: 'Hapus', okCls: 'btn-danger' }))) return;
      const r = await api('jurnal.hapus', { grup_id: b.dataset.del }); toast(r.message, r.success ? 'success' : 'error'); if (r.success) this.muatRekap();
    });
  }
};

// ---------------------------------------------------------------- REKAP PERWALIAN
PAGES.perwalian = {
  title: 'Rekap Perwalian',
  async render(v, p, ctx) {
    const pilihan = isAdmin() ? S.boot.kelas.slice().sort(urutKelas) : S.user.wali_kelas.map(kelasById).filter(Boolean);
    if (!pilihan.length) { v.innerHTML = `<div class="card">${empty({ icon: 'users', title: 'Anda belum ditetapkan sebagai wali kelas' })}</div>`; return; }
    const st = { kelas_id: p.get('kelas') || (S.user.wali_kelas[0] || pilihan[0].kelas_id), data: null };
    const muat = async () => {
      v.innerHTML = skelPage();
      const r = await api('perwalian.data', { kelas_id: st.kelas_id });
      if (!ctx.alive()) return;
      if (!r.success) { v.innerHTML = errorBox(r.message, muat); return; }
      const d = st.data = r.data, k = d.kpi;
      v.innerHTML = `
        <div class="page-head"><div><div class="flex flex-wrap" style="gap:12px"><h1 class="page-title">Rekap Kelas Perwalian — Kelas ${esc(d.kelas.nama_kelas)}</h1><span class="badge b-outline" style="padding:6px 12px">${ic('eye', 'ic-xs')} Hanya lihat</span></div>
          <p class="page-sub">${esc(d.ta_label)} • ${k.total} siswa terdaftar • Nilai belum final ditampilkan sebagai nilai sementara</p></div>
          <div class="head-actions">${pilihan.length > 1 ? `<select class="select" id="pw-kelas" style="height:42px;width:150px">${opts(pilihan, 'kelas_id', x => 'Kelas ' + x.nama_kelas, st.kelas_id)}</select>` : ''}<button class="btn btn-outline" id="pw-print">${ic('printer', 'ic-sm')} Cetak Rekap</button><button class="btn btn-outline" id="pw-xl">${ic('download', 'ic-sm')} Unduh Excel</button></div></div>
        <div class="grid g-4 mb">
          ${kpi({ alt: false, label: 'Total Siswa', value: k.total, icon: 'users', chip: 'chip-lime' })}${kpi({ label: 'Rata-rata Kelas', value: fmt(k.rata), icon: 'chart-column', chip: 'chip-blue' })}
          ${kpi({ label: 'Tuntas Semua Mapel', value: k.tuntas_semua, icon: 'circle-check', chip: 'chip-mint' })}${kpi({ label: 'Perlu Perhatian (>1 Mapel)', value: k.perhatian, icon: 'triangle-alert', chip: 'chip-rose', valueClass: k.perhatian ? 'danger-text' : '' })}
        </div>
        <div class="card mb" id="pw-dini"></div>
        <div class="grid g-main pw-grid">
          <div class="card"><div class="card-head"><div><h3 class="card-title">Matriks Nilai Akhir / Sementara</h3><p class="card-sub">Nilai seluruh mata pelajaran di kelas ${esc(d.kelas.nama_kelas)}</p></div><div class="legend-inline"><span><i class="lg-box" style="background:#F6E4DC;border:1px solid #E5B6A4"></i> Di Bawah KKM</span><span><i class="lg-box" style="border:1px solid var(--border)"></i> Tuntas</span><span>* sementara</span></div></div>
            ${d.mapel.length ? `<div class="table-wrap" style="max-height:640px;overflow:auto"><table class="tbl"><thead><tr><th>No</th><th>Nama Siswa</th>${d.mapel.map(m => `<th class="n">${esc(m.nama)}</th>`).join('')}<th class="n">Rata-rata</th></tr></thead><tbody>
              ${d.rows.map((r, i) => `<tr><td class="muted">${i + 1}</td><td class="nowrap b">${esc(r.nama)}</td>${d.mapel.map(m => { const x = r.nilai[m.mapel_id]; return `<td class="n ${x.v !== null && x.v < m.kkm ? 'cell-danger' : ''}">${fmt(x.v)}${x.v !== null && !x.final ? '<sup class="muted">*</sup>' : ''}</td>`; }).join('')}<td class="n b">${fmt(r.rata)}</td></tr>`).join('')}</tbody>
              <tfoot><tr><td></td><td>Rata-rata Kelas</td>${d.rata_mapel.map(x => `<td class="n">${fmt(x)}</td>`).join('')}<td class="n">${fmt(k.rata)}</td></tr></tfoot></table></div>` : empty({ icon: 'book', title: 'Belum ada mapel/penilaian di kelas ini' })}</div>
          <div class="pw-samping"><div class="card"><div class="card-head"><div class="card-titlebox"><span class="chipic chip-amber">${ic('triangle-alert')}</span><div><h3 class="card-title">Siswa Perlu Perhatian</h3><p class="card-sub">Nilai di bawah KKM di lebih dari 1 mata pelajaran</p></div></div></div>
            ${d.perhatian.length ? d.perhatian.map(s => `<div class="card-flat card" style="padding:16px;margin-bottom:12px"><div class="flex between"><b style="font-size:15px">${esc(s.nama)}</b>${badge(s.bawah.length + ' Mapel', s.bawah.length > 2 ? 'b-danger' : 'b-warning')}</div><div class="muted" style="font-size:13px;margin:2px 0 8px">Rata-rata: ${fmt(s.rata)}</div><div class="flex flex-wrap" style="gap:6px">${s.bawah.map(x => badge(`${x.mapel}: ${x.v}`, 'b-danger')).join('')}</div></div>`).join('')
            : empty({ icon: 'smile', chip: 'chip-mint', title: 'Tidak ada siswa yang perlu perhatian khusus', kecil: 1 })}</div>
          <div class="card" id="pw-tl"><div class="card-head"><div class="card-titlebox"><span class="chipic chip-rose">${ic('clipboard-x')}</span><div><h3 class="card-title">Belum Mengumpulkan Tugas Perbaikan</h3><p class="card-sub">Nilai rapor tetap nilai asli sampai tugas dikumpulkan</p></div></div></div>
            ${(d.tindak_lanjut || []).length ? d.tindak_lanjut.map((x, i) => { const lewat = x.tenggat && x.tenggat < S.today; return `<div class="card-flat card" style="padding:14px 16px;margin-bottom:10px"><div class="flex between" style="gap:8px"><b style="font-size:15px">${esc(x.nama)}</b>${badge(x.mapel, 'b-gray')}</div><div class="muted" style="font-size:13px;margin-top:4px">Nilai akhir ${fmt(x.nilai_akhir)} · batas rapor ${x.batas}${x.guru ? ' · ' + esc(x.guru) : ''}</div><div class="flex between flex-wrap" style="margin-top:8px;gap:8px"><span style="font-size:12.5px" class="${lewat && !x.final ? 'danger-text' : 'muted'}">${x.final ? 'Sudah difinalisasi' : x.tenggat ? (lewat ? 'Tenggat lewat ' : 'Kesempatan terakhir s.d. ') + tglPendek(x.tenggat) : ''}</span>${x.wa_ortu && !x.final ? `<button class="btn btn-outline btn-sm" data-pw-wa="${i}">${ic('message-circle', 'ic-xs')} Hubungi ortu</button>` : ''}</div></div>`; }).join('')
            : empty({ icon: 'circle-check', chip: 'chip-mint', title: 'Tidak ada siswa yang belum mengumpulkan tugas perbaikan', kecil: 1 })}</div></div>
        </div>`;
      $$('[data-pw-wa]').forEach(b => b.onclick = () => {
        const x = d.tindak_lanjut[+b.dataset.pwWa];
        const pesan = `Assalamu'alaikum warahmatullahi wabarakatuh, Bapak/Ibu${x.nama_ortu ? ' ' + x.nama_ortu : ''}.\n\nSaya ${S.user.nama}, wali kelas ${d.kelas.nama_kelas}. Ananda *${x.nama}* belum mengumpulkan tugas perbaikan mata pelajaran *${x.mapel}* (nilai akhir ${fmt(x.nilai_akhir)}, batas bawah nilai rapor ${x.batas}).${x.tenggat ? `\n\nKesempatan terakhir sampai *${hariTanggal(x.tenggat)}*. Bila tugas dikumpulkan sebelum tanggal tersebut, nilai rapor Ananda menjadi ${x.batas}; bila tidak, nilai rapor tetap ${fmt(x.nilai_akhir)}.` : ''}\n\nMohon Bapak/Ibu berkenan mendampingi Ananda. Bila diperlukan, kami mengundang Bapak/Ibu untuk berdiskusi di sekolah. Terima kasih.`;
        bukaTab(linkWa(x.wa_ortu, pesan));
      });
      peringatanDiniKartu($('#pw-dini'), { kelas_id: st.kelas_id });
      const ks = $('#pw-kelas'); if (ks) ks.onchange = () => { st.kelas_id = ks.value; muat(); };
      $('#pw-print').onclick = async e => { const b = e.currentTarget; setBusy(b, true, 'Menyiapkan…'); const r2 = await api('cetak.html', { jenis: 'perwalian', kelas_id: st.kelas_id }); setBusy(b, false); r2.success ? printHtml(r2.data.html) : toast(r2.message, 'error'); };
      $('#pw-xl').onclick = () => unduhExcel(`Rekap Kelas ${d.kelas.nama_kelas}`, { ['Kelas ' + d.kelas.nama_kelas]: [['No', 'NIS', 'Nama', ...d.mapel.map(m => m.nama), 'Rata-rata']].concat(d.rows.map((r, i) => [i + 1, r.nis, r.nama, ...d.mapel.map(m => r.nilai[m.mapel_id].v), r.rata])) });
    };
    await muat();
  }
};

// ---------------------------------------------------------------- RIWAYAT & ARSIP
PAGES.arsip = {
  title: 'Riwayat & Arsip',
  async render(v, p, ctx) {
    const taList = S.boot.ta_list || [];
    const tahun = uniq(taList.map(t => t.tahun_ajaran));
    const aktif = S.boot.ta_aktif || taList[0];
    const st = { tahun: aktif ? aktif.tahun_ajaran : tahun[0], semester: aktif ? aktif.semester : 'Ganjil', kelas_id: '', mapel_id: '', q: '', tab: 'nilai', data: null };
    const pairsTa = () => {
      const ta = taList.find(t => t.tahun_ajaran === st.tahun && t.semester === st.semester);
      if (!ta) return [];
      if (isAdmin()) return S.boot.kelas.flatMap(k => S.boot.mapel.map(m => ({ kelas_id: k.kelas_id, mapel_id: m.mapel_id })));
      const own = (S.boot.penugasan_saya || []).filter(x => x.ta_id === ta.ta_id);
      const wali = S.user.wali_kelas.flatMap(k => S.boot.mapel.map(m => ({ kelas_id: k, mapel_id: m.mapel_id })));
      return pasanganUnik(own.concat(wali));
    };
    v.innerHTML = `
      <section class="banner"><div><div class="flex flex-wrap" style="gap:12px;margin-bottom:6px"><h1 style="margin:0">Riwayat &amp; Arsip Akademik</h1><span class="badge" style="background:#fff;color:var(--text);padding:5px 12px">${ic('archive', 'ic-xs')} Arsip</span></div><p>Akses data nilai akhir beku, laporan PDF resmi, dan jurnal mengajar bulanan untuk keperluan administrasi dan bukti fisik dinas.</p></div>
        <button class="btn btn-outline" id="ar-print">${ic('printer', 'ic-sm')} Cetak Bukti Fisik</button></section>
      <div class="card mb"><div class="card-head"><div class="flex">${ic('filter')}<h3 class="card-title">Panel Pencarian Arsip</h3></div><span class="badge b-gray">Status Data: Arsip Terkunci (Hanya Baca)</span></div>
        <div class="filter-card">
          <div class="field"><label>Tahun Ajaran</label><select class="select" id="ar-th">${opts(tahun, null, null, st.tahun)}</select></div>
          <div class="field"><label>Semester</label><select class="select" id="ar-sem">${opts(['Ganjil', 'Genap'], null, null, st.semester)}</select></div>
          <div class="field"><label>Kelas</label><select class="select" data-pick="kelas"></select></div>
          <div class="field"><label>Mata Pelajaran</label><select class="select" data-pick="mapel"></select></div>
          <div class="field" style="flex:1.4"><label>Pencarian Siswa</label><div class="input-icon">${ic('user-search')}<input class="input" id="ar-q" placeholder="Nama siswa atau NISN..."></div></div>
          <button class="btn btn-primary" id="ar-go">Cari</button></div></div>
      <div class="card" id="ar-body">${skelBlock(300)}</div>`;
    const pasangPick = () => {
      const pairs = pairsTa();
      if (!pairs.length) { $('[data-pick=kelas]').innerHTML = '<option value="">—</option>'; $('[data-pick=mapel]').innerHTML = '<option value="">—</option>'; st.kelas_id = st.mapel_id = ''; return; }
      if (!pairs.some(x => x.kelas_id === st.kelas_id)) { const s0 = S.pick.kelas_id && pairs.some(x => x.kelas_id === S.pick.kelas_id) ? S.pick : pairs[0]; st.kelas_id = s0.kelas_id; st.mapel_id = s0.mapel_id; }
      if (!pairs.some(x => x.kelas_id === st.kelas_id && x.mapel_id === st.mapel_id)) st.mapel_id = mapelDari(pairs, st.kelas_id)[0].mapel_id;
      pemilihKelasMapel(v, pairs, st, () => { });
    };
    const muat = async () => {
      const ta = taList.find(t => t.tahun_ajaran === st.tahun && t.semester === st.semester);
      if (!ta) { $('#ar-body').innerHTML = empty({ icon: 'archive', chip: 'chip-gray', title: 'Tahun ajaran/semester ini belum ada' }); return; }
      $('#ar-body').style.opacity = '.55';
      const r = await api('arsip.cari', { ta_id: ta.ta_id, kelas_id: st.kelas_id, mapel_id: st.mapel_id, q: st.q });
      if (!ctx.alive()) return;
      $('#ar-body').style.opacity = '';
      if (!r.success) { $('#ar-body').innerHTML = errorBox(r.message, muat); return; }
      st.data = r.data; st.ta = ta; gambar();
    };
    const gambar = () => {
      const d = st.data, n = d.nilai;
      const tabs = [['nilai', 'Nilai Akhir', 'table-2', n ? n.rows.length : 0], ['laporan', 'Laporan PDF', 'file-text', d.laporan.length], ['jurnal', 'Jurnal Bulanan', 'book-open', d.jurnal.length]];
      let isi = '';
      if (st.tab === 'nilai') {
        isi = n ? `<div class="card-head"><div><h3 class="card-title">Snapshot Nilai ${n.jenis === 'NILAI_UTS' ? 'UTS' : 'Akhir'} Beku — ${esc(n.mapel)} (${esc(n.kelas)})</h3><p class="card-sub">Data nilai final yang telah disahkan pada ${tglIndo(n.tgl_final)}. KKM: ${n.kkm}.</p></div></div>
          <div class="table-wrap"><table class="tbl"><thead><tr><th>No</th><th>NISN</th><th>Nama Siswa</th><th class="n">Tugas</th><th class="n">UH</th><th class="n">UTS</th><th class="n">UAS</th><th class="n">Nilai Akhir</th>${n.jenis === 'NILAI_AKHIR' ? '<th class="n">Nilai Rapor</th>' : ''}<th class="n">Predikat</th><th>Status</th><th class="n">Aksi</th></tr></thead><tbody>
          ${n.rows.map((x, i) => `<tr><td class="muted">${i + 1}</td><td class="muted tnum">${esc(x.nisn || x.nis)}</td><td class="b">${esc(x.nama)}</td><td class="n">${fmt(x.rata_tugas)}</td><td class="n">${fmt(x.rata_uh)}</td><td class="n">${fmt(x.nilai_uts)}</td><td class="n">${fmt(x.nilai_uas)}</td><td class="n b ${x.nilai_akhir < n.kkm ? 'danger-text' : ''}">${fmt(x.nilai_akhir)}</td>${n.jenis === 'NILAI_AKHIR' ? `<td class="n b">${fmt(x.nilai_rapor)}${x.nilai_perbaikan !== null && x.nilai_perbaikan !== undefined ? `<div class="muted" style="font-size:11.5px;font-weight:400">perbaikan ${fmt(x.nilai_perbaikan)}</div>` : ''}</td>` : ''}<td class="n b">${esc(x.predikat)}</td><td>${badge(x.status === 'Belum Tuntas' ? 'Di Bawah KKM' : x.status)}</td><td class="n"><button class="btn btn-ghost btn-sm" data-cs="${x.siswa_id}">${ic('printer', 'ic-xs')} Cetak</button></td></tr>`).join('')}</tbody></table></div>`
          : empty({ icon: 'lock-open', chip: 'chip-gray', title: 'Belum ada nilai final', text: st.kelas_id ? 'Nilai kelas & mapel ini belum difinalisasi pada periode tersebut.' : 'Pilih kelas dan mata pelajaran.' });
      } else if (st.tab === 'laporan') {
        isi = d.laporan.length ? `<div class="table-wrap"><table class="tbl"><thead><tr><th>Siswa</th><th>Dibuat</th><th>Dikirim WA</th><th>Guru</th><th class="n">Berkas</th></tr></thead><tbody>${d.laporan.map(l => `<tr><td><div class="person">${avatar(l.nama, 'sm')}<div><b>${esc(l.nama)}</b><small>NIS ${esc(l.nis)}</small></div></div></td><td class="muted">${waktuPendek(l.dibuat_pada)}</td><td>${l.dikirim ? badge('Terkirim ' + tglPendek(l.dikirim), 'b-success') : badge('Belum', 'b-gray')}</td><td class="muted">${esc(l.guru)}</td><td class="n">${l.url ? `<a class="btn btn-outline btn-sm" href="${esc(l.url)}" target="_blank" rel="noopener">${ic('external-link', 'ic-xs')} Buka PDF</a>` : '<span class="muted">—</span>'}</td></tr>`).join('')}</tbody></table></div>` : empty({ icon: 'file-text', chip: 'chip-gray', title: 'Belum ada laporan PDF pada filter ini' });
      } else {
        isi = d.jurnal.length ? `<div class="table-wrap"><table class="tbl"><thead><tr><th>Periode</th><th>Guru</th><th>Dikirim</th><th class="n">Berkas</th></tr></thead><tbody>${d.jurnal.map(j => `<tr><td class="b">${esc(j.label)}</td><td>${esc(j.guru)}</td><td class="muted">${waktuPendek(j.tgl)}</td><td class="n">${j.url ? `<a class="btn btn-outline btn-sm" href="${esc(j.url)}" target="_blank" rel="noopener">${ic('external-link', 'ic-xs')} Buka PDF</a>` : `<button class="btn btn-outline btn-sm" data-jr="${j.periode}" data-u="${j.user_id}">${ic('printer', 'ic-xs')} Cetak</button>`}</td></tr>`).join('')}</tbody></table></div>` : empty({ icon: 'book-open', chip: 'chip-gray', title: 'Belum ada jurnal bulanan terkirim pada periode ini' });
      }
      $('#ar-body').innerHTML = `<div class="flex between flex-wrap" style="border-bottom:1px solid var(--border);margin:-6px -24px 20px;padding:0 24px"><div class="tabs" style="border:0;margin:0">${tabs.map(t => `<button class="tab ${st.tab === t[0] ? 'on' : ''}" data-t="${t[0]}">${ic(t[2], 'ic-sm')} ${t[1]} <span class="count">${t[3]}</span></button>`).join('')}</div>
        <span class="muted hide-m" style="font-size:13px">Menampilkan arsip: <span class="badge b-gray">${esc(st.tahun)} • ${esc(st.semester)}${st.kelas_id ? ' • ' + esc(namaKelas(st.kelas_id)) : ''}</span></span></div>${isi}`;
      $$('#ar-body [data-t]').forEach(b => b.onclick = () => { st.tab = b.dataset.t; gambar(); });
      $$('#ar-body [data-cs]').forEach(b => b.onclick = async () => { setBusy(b, true, ''); const r = await api('laporan.html', { ta_id: st.ta.ta_id, kelas_id: st.kelas_id, mapel_id: st.mapel_id, siswa_id: b.dataset.cs }); setBusy(b, false); r.success ? printHtml(r.data.html) : toast(r.message, 'error'); });
      $$('#ar-body [data-jr]').forEach(b => b.onclick = async () => { const r = await api('jurnal.html', { bulan: b.dataset.jr, user_id: b.dataset.u }); r.success ? printHtml(r.data.html) : toast(r.message, 'error'); });
    };
    $('#ar-th').onchange = e => { st.tahun = e.target.value; pasangPick(); };
    $('#ar-sem').onchange = e => { st.semester = e.target.value; pasangPick(); };
    $('#ar-go').onclick = () => { st.q = $('#ar-q').value.trim(); muat(); };
    $('#ar-q').onkeydown = e => { if (e.key === 'Enter') $('#ar-go').click(); };
    $('#ar-print').onclick = async e => {
      const d = st.data; if (!d) return;
      if (st.tab === 'nilai') { if (!d.nilai) { toast('Belum ada nilai final untuk dicetak.', 'warning'); return; } const b = e.currentTarget; setBusy(b, true, 'Menyiapkan…'); const r = await api('cetak.html', { jenis: 'nilai_akhir', ta_id: st.ta.ta_id, kelas_id: st.kelas_id, mapel_id: st.mapel_id, mode: d.nilai.jenis === 'NILAI_UTS' ? 'UTS' : 'AKHIR' }); setBusy(b, false); r.success ? printHtml(r.data.html) : toast(r.message, 'error'); return; }
      const rows = st.tab === 'laporan' ? d.laporan.map((l, i) => `<tr><td>${i + 1}</td><td>${esc(l.nama)}</td><td>${esc(l.nis)}</td><td>${esc(l.dibuat_pada)}</td><td>${esc(l.dikirim || '-')}</td><td>${esc(l.guru)}</td></tr>`).join('') : d.jurnal.map((j, i) => `<tr><td>${i + 1}</td><td>${esc(j.label)}</td><td>${esc(j.guru)}</td><td>${esc(j.tgl)}</td><td colspan="2">${esc(j.url || '-')}</td></tr>`).join('');
      printHtml(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Arsip</title><style>body{font-family:Arial;font-size:12px;margin:24px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccc;padding:6px;text-align:left}h2{margin:0 0 4px}</style></head><body><h2>${esc(S.boot.pengaturan.nama_sekolah)} — Arsip ${st.tab === 'laporan' ? 'Laporan Siswa' : 'Jurnal Bulanan'}</h2><p>${esc(st.tahun)} • Semester ${esc(st.semester)}${st.kelas_id ? ' • Kelas ' + esc(namaKelas(st.kelas_id)) + ' • ' + esc(namaMapel(st.mapel_id)) : ''}</p><table><tr>${st.tab === 'laporan' ? '<th>No</th><th>Siswa</th><th>NIS</th><th>Dibuat</th><th>Dikirim WA</th><th>Guru</th>' : '<th>No</th><th>Periode</th><th>Guru</th><th>Dikirim</th><th colspan="2">Tautan</th>'}</tr>${rows || '<tr><td colspan="6">Tidak ada data.</td></tr>'}</table></body></html>`);
    };
    pasangPick();
    await muat();
  }
};

// ---------------------------------------------------------------- PROFIL
PAGES.profil = {
  title: 'Profil Saya',
  async render(v, p, ctx) {
    const u = S.user, ta = S.boot.ta_aktif;
    const mine = (S.boot.penugasan || []).filter(x => x.user_id === u.user_id);
    const st = { mapel: uniq(mine.map(x => x.mapel_id)), kelas: uniq(mine.map(x => x.kelas_id)), jadwal: (S.boot.jadwal || []).map(j => ({ hari: String(j.hari), jam_ke: j.jam_ke, kelas_id: j.kelas_id, mapel_id: j.mapel_id })), ubah: false };
    App.guard = () => st.ubah ? 'Perubahan mapel, kelas, atau jadwal belum disimpan.' : null;
    const peran = isAdmin() ? 'Admin Kurikulum' : 'Guru';
    v.innerHTML = `
      <section class="banner"><div><h1>Profil Saya</h1><p>Kelola identitas, mata pelajaran yang diampu, jadwal mengajar, dan keamanan akun Anda.</p></div><div class="banner-box">${ic('calendar', 'ic-sm')}<small>Semester</small><b>${esc(ta ? ta.semester + ' ' + ta.tahun_ajaran : '-')}</b></div></section>
      <div class="grid" style="grid-template-columns:minmax(280px,.85fr) minmax(0,1.6fr)" id="pf-grid">
        <div class="stack">
          <div class="card"><div style="text-align:center;padding-bottom:20px;border-bottom:1px solid var(--border);margin-bottom:20px"><div class="pf-foto" id="pf-foto"></div><div class="pf-foto-aksi"><label class="btn btn-outline btn-sm" for="pf-file">${ic('camera', 'ic-sm')} <span id="pf-foto-lbl">Unggah foto</span></label><input type="file" id="pf-file" accept="image/jpeg,image/png,image/webp" hidden><button class="btn btn-ghost btn-sm" id="pf-foto-hapus" hidden>${ic('trash-2', 'ic-sm')} Hapus</button></div><p class="pf-foto-ket">Tidak wajib. Tanpa foto, inisial nama yang tampil.</p>
            <div style="font-size:19px;font-weight:700">${esc(u.nama)}</div><div class="muted" style="font-size:13.5px">${peran}${isWali() ? ' • Wali Kelas ' + esc(u.wali_kelas.map(namaKelas).join(', ')) : ''}</div><div style="margin-top:10px">${badge('Aktif Mengajar', 'b-lime')}</div></div>
            <div class="form-grid"><div class="field"><label>Nama Lengkap &amp; Gelar</label><input class="input" id="pf-nama" value="${esc(u.nama)}"></div>
              <div class="field"><label>Email</label><input class="input" value="${esc(u.email)}" readonly></div>
              <div class="field"><label>No. WhatsApp</label><input class="input" id="pf-wa" value="${esc(u.no_wa || '')}" inputmode="tel"></div>
              <div class="field"><label>NIP</label><input class="input" id="pf-nip" value="${esc(u.nip || '')}" inputmode="numeric"></div>
              <button class="btn btn-primary btn-block" id="pf-simpan">${ic('save', 'ic-sm')} Simpan Profil</button></div></div>
          <div class="card"><div class="card-head"><div class="card-titlebox"><span class="chipic chip-amber sm">${ic('key-round')}</span><div><h3 class="card-title">Ganti Kata Sandi</h3><p class="card-sub">Disarankan diganti secara berkala</p></div></div></div>
            <div class="form-grid"><div class="field"><label>Kata Sandi Lama</label><input class="input" type="password" id="pw-lama" autocomplete="current-password"></div>
              <div class="field"><label>Kata Sandi Baru</label><input class="input" type="password" id="pw-baru" placeholder="Minimal 8 karakter" autocomplete="new-password"></div>
              <div class="field"><label>Konfirmasi Kata Sandi Baru</label><input class="input" type="password" id="pw-konf" placeholder="Ulangi kata sandi baru" autocomplete="new-password"></div>
              <button class="btn btn-primary btn-block" id="pw-simpan">Simpan Perubahan</button></div></div>
        </div>
        <div class="stack">
          <div class="card"><div class="card-head sep"><div class="card-titlebox"><span class="chipic chip-lime">${ic('graduation-cap')}</span><div><h3 class="card-title">Mapel &amp; Kelas yang Diampu</h3><p class="card-sub">Klik chip untuk memilih atau mengubah mata pelajaran dan kelas</p></div></div><span id="pf-stat">${badge('Tersimpan', 'b-success')}</span></div>
            <div class="pilihan-tumpuk"><div><div class="lbl" style="margin-bottom:10px">Mata Pelajaran</div><div class="chips rapi" id="pf-mapel">${S.boot.mapel.map(m => `<button type="button" class="chip ${st.mapel.includes(m.mapel_id) ? 'on' : ''}" data-id="${m.mapel_id}">${esc(m.nama_mapel)}</button>`).join('')}</div></div>
              <div><div class="lbl" style="margin-bottom:10px">Kelas</div><div class="chips rapi kelas" id="pf-kelas">${S.boot.kelas.slice().sort(urutKelas).map(k => `<button type="button" class="chip dark ${st.kelas.includes(k.kelas_id) ? 'on' : ''}" data-id="${k.kelas_id}">${esc(k.nama_kelas)}</button>`).join('')}</div></div></div></div>
          <div class="card"><div class="card-head"><div class="card-titlebox"><span class="chipic chip-blue">${ic('calendar-days')}</span><div><h3 class="card-title">Jadwal Mengajar</h3><p class="card-sub">Jadwal mingguan aktif — dipakai untuk pengingat jurnal otomatis</p></div></div></div>
            <div id="pf-jadwal"></div>
            <div class="flex flex-wrap" style="justify-content:flex-end;border-top:1px solid var(--border);margin-top:18px;padding-top:18px;gap:10px"><button class="btn btn-primary" id="pf-sj">${ic('save', 'ic-sm')} Simpan Mapel, Kelas &amp; Jadwal</button></div></div>
          <div class="card" id="pf-ttd"></div>
        </div>
      </div>`;
    if (window.innerWidth < 1100) $('#pf-grid').style.gridTemplateColumns = '1fr';
    // Kartu Tanda Tangan ditaruh di kolom yang lebih pendek agar kedua kolom seimbang (jadwal tiap guru beda panjang)
    const seimbangkan = () => {
      const g = $('#pf-grid'), ttd = $('#pf-ttd'); if (!g || !ttd || g.style.gridTemplateColumns === '1fr') return;
      g.classList.add('pf-ukur');   // ukur tinggi asli kartu (tanpa direntangkan)
      const [kiri, kanan] = g.children, tinggi = el => [...el.children].filter(x => x !== ttd).reduce((n, x) => n + x.offsetHeight + 20, 0);
      const hk = tinggi(kiri), hn = tinggi(kanan), t = ttd.offsetHeight + 20;
      g.classList.remove('pf-ukur');
      const tujuan = Math.abs(hk + t - hn) <= Math.abs(hn + t - hk) ? kiri : kanan;
      if (ttd.parentNode !== tujuan) tujuan.appendChild(ttd);
    };
    TtdKartu.pasang($('#pf-ttd'), ctx).then(seimbangkan);
    const jst = { jadwal: st.jadwal, kelas: [], mapel: [], jp: S.boot.jam_pelajaran };
    const segarJ = () => { jst.kelas = S.boot.kelas.filter(k => st.kelas.includes(k.kelas_id)).sort(urutKelas); jst.mapel = S.boot.mapel.filter(m => st.mapel.includes(m.mapel_id)); };
    const tandaUbah = () => { st.ubah = true; $('#pf-stat').innerHTML = badge('Belum disimpan', 'b-warning'); };
    segarJ();
    const ed = editorJadwal($('#pf-jadwal'), jst, tandaUbah);
    seimbangkan();
    const chip = (host, key) => $$('.chip', host).forEach(c => c.onclick = () => { const a = st[key], id = c.dataset.id; a.includes(id) ? a.splice(a.indexOf(id), 1) : a.push(id); c.classList.toggle('on', a.includes(id)); jst.jadwal = st.jadwal = st.jadwal.filter(j => (!j.kelas_id || st.kelas.includes(j.kelas_id)) && (!j.mapel_id || st.mapel.includes(j.mapel_id))); segarJ(); ed.gambar(); tandaUbah(); });
    chip($('#pf-mapel'), 'mapel'); chip($('#pf-kelas'), 'kelas');
    // Foto profil: tampil langsung, disimpan di server, pojok kanan atas ikut berubah
    const pfFoto = { gambar: '' };
    const gambarFoto = () => {
      const el = $('#pf-foto'), src = pfFoto.gambar || fotoKecil(u.user_id);
      el.innerHTML = src ? `<img src="${esc(src)}" alt="Foto profil ${esc(u.nama)}">` : esc(initials(u.nama));
      $('#pf-foto-lbl').textContent = src ? 'Ganti foto' : 'Unggah foto';
      $('#pf-foto-hapus').hidden = !src;
    };
    gambarFoto();
    api('foto.saya', {}).then(r => { if (r.success && r.data.gambar && $('#pf-foto')) { pfFoto.gambar = r.data.gambar; gambarFoto(); } });
    $('#pf-file').onchange = async e => {
      const f = e.target.files[0]; e.target.value = '';
      if (!f) return;
      let hasil;
      try { hasil = await FotoProfil.olah(f); } catch (err) { toast(err.message, 'error'); return; }
      const lama = pfFoto.gambar, el = $('#pf-foto');
      pfFoto.gambar = hasil.gambar; gambarFoto(); el.classList.add('memuat');
      const r = await api('foto.simpan', hasil);
      el.classList.remove('memuat');
      if (r.success) { FotoProfil.pasangLokal(u.user_id, hasil.kecil); toast(r.message, 'success'); }
      else { pfFoto.gambar = lama; gambarFoto(); toast(r.message, 'error'); }
    };
    $('#pf-foto-hapus').onclick = async () => {
      if (!(await confirmDialog({ title: 'Hapus foto profil?', text: 'Foto dihapus dan inisial nama Anda kembali tampil. Anda bisa mengunggah foto baru kapan saja.', ok: 'Hapus Foto', okCls: 'btn-danger', icon: 'image-off', chip: 'chip-rose' }))) return;
      const r = await api('foto.hapus', {});
      toast(r.message, r.success ? 'success' : 'error');
      if (r.success) { pfFoto.gambar = ''; FotoProfil.pasangLokal(u.user_id, ''); gambarFoto(); }
    };
    $('#pf-simpan').onclick = async e => { const b = e.currentTarget; setBusy(b, true); const r = await api('profil.simpan', { nama: $('#pf-nama').value, no_wa: $('#pf-wa').value, nip: $('#pf-nip').value }); setBusy(b, false); toast(r.message, r.success ? 'success' : 'error'); if (r.success) { await App.muatUlang(); } };
    $('#pf-sj').onclick = async e => {
      if (!st.mapel.length || !st.kelas.length) { toast('Pilih minimal satu mapel dan satu kelas.', 'warning'); return; }
      if (st.jadwal.some(j => !jadwalLengkap(j))) { toast('Lengkapi atau hapus baris jadwal yang belum lengkap.', 'warning'); return; }
      const b = e.currentTarget; setBusy(b, true, 'Menyimpan…');
      const r = await api('profil.simpan', { mapel_ids: st.mapel, kelas_ids: st.kelas, jadwal: jst.jadwal });
      setBusy(b, false); toast(r.message, r.success ? 'success' : 'error');
      if (r.success) { st.ubah = false; $('#pf-stat').innerHTML = badge('Tersimpan', 'b-success'); await App.muatUlang(); }
    };
    $('#pw-simpan').onclick = async e => {
      const b = e.currentTarget; setBusy(b, true);
      const r = await api('profil.sandi', { lama: $('#pw-lama').value, baru: $('#pw-baru').value, konfirmasi: $('#pw-konf').value });
      setBusy(b, false); toast(r.message, r.success ? 'success' : 'error', 6000);
      if (r.success) { Sesi.token = r.data.token; $('#pw-lama').value = $('#pw-baru').value = $('#pw-konf').value = ''; }
    };
  }
};
