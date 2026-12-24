// =====================================================================
//  KESEHATAN APLIKASI · KKM PER TINGKAT · PERINGATAN SISTEM (khusus kurikulum)
// =====================================================================

// ---------------------------------------------------------------- KKM PER TINGKAT
const TINGKAT_KKM = [7, 8, 9];
// KKM efektif kelas 7/8/9 satu mapel; khusus = ada isian per tingkat; sama = ketiganya sama
const kkmTiga = m => {
  const o = {}; let khusus = false;
  TINGKAT_KKM.forEach(t => { const v = m['kkm_' + t]; if (v !== '' && v !== undefined && v !== null && !isNaN(+v)) { o[t] = +v; khusus = true; } else o[t] = Number(m.kkm) || 75; });
  o.khusus = khusus; o.sama = o[7] === o[8] && o[8] === o[9];
  return o;
};
// Sel KKM di tabel Data Master
const kkmSelHtml = m => { const k = kkmTiga(m); return k.sama ? `<span class="badge b-lime">${k[7]}</span>` : `<span class="kkm-per">${TINGKAT_KKM.map(t => `<span>${t}: <b>${k[t]}</b></span>`).join('')}</span>`; };

// Kartu "KKM per Tingkat" di Dashboard Kurikulum
function kkmKartu(el) {
  if (!el) return;
  const list = S.boot.mapel || [], beda = list.filter(m => !kkmTiga(m).sama).length;
  el.innerHTML = `<div class="card-head"><div class="card-titlebox"><span class="chipic chip-rose">${ic('target')}</span><div><h3 class="card-title">KKM per Tingkat</h3><p class="card-sub">Batas tuntas tiap mata pelajaran untuk kelas 7, 8, dan 9. Dipakai untuk status tuntas, predikat, dan remedial.</p></div></div>
      <button class="btn btn-outline btn-sm" id="kkm-atur">${ic('pencil', 'ic-sm')} Atur KKM</button></div>
    ${list.length ? `<div class="kkm-grid">${list.map(m => { const k = kkmTiga(m); return `<div class="kkm-sel${k.sama ? '' : ' beda'}"><span class="kkm-nama">${esc(m.nama_mapel)}</span>${k.sama ? `<span class="kkm-nilai"><b>${k[7]}</b> <small>semua tingkat</small></span>` : `<span class="kkm-nilai">${TINGKAT_KKM.map(t => `<span>${t}: <b>${k[t]}</b></span>`).join('')}</span>`}</div>`; }).join('')}</div>
      <p class="muted kkm-kaki">${beda ? `${beda} mata pelajaran memakai KKM berbeda per tingkat.` : 'Semua mata pelajaran memakai KKM yang sama untuk kelas 7, 8, dan 9.'}</p>`
      : empty({ icon: 'book', chip: 'chip-gray', title: 'Belum ada mata pelajaran', text: 'Tambahkan di Data Master → Mata Pelajaran.' })}`;
  const b = $('#kkm-atur', el); if (b) b.onclick = () => aturKkm(() => kkmKartu(el));
}

function aturKkm(setelah) {
  const list = S.boot.mapel || [];
  modal({
    title: 'Atur KKM per Tingkat', icon: 'target', chip: 'chip-rose', size: 'lg', noFocus: true,
    sub: 'Isi KKM tiap mata pelajaran untuk kelas 7, 8, dan 9.',
    body: `<div class="kkm-cepat"><label for="kk-all">Isi semua dengan</label><input class="input" id="kk-all" type="number" min="0" max="100" inputmode="numeric" placeholder="75"><button class="btn btn-outline btn-sm" id="kk-terap" type="button">Terapkan</button></div>
      <div class="table-wrap"><table class="tbl kkm-tbl"><thead><tr><th>Mata Pelajaran</th>${TINGKAT_KKM.map(t => `<th class="c">Kelas ${t}</th>`).join('')}</tr></thead><tbody>
      ${list.map(m => { const k = kkmTiga(m); return `<tr data-m="${m.mapel_id}"><td class="b">${esc(m.nama_mapel)}</td>${TINGKAT_KKM.map(t => `<td class="c"><input class="input kkm-in" type="number" min="0" max="100" step="1" inputmode="numeric" data-t="${t}" data-awal="${k[t]}" value="${k[t]}" aria-label="KKM ${esc(m.nama_mapel)} kelas ${t}"></td>`).join('')}</tr>`; }).join('')}
      </tbody></table></div>
      <p class="muted" style="font-size:12.5px;margin:12px 0 0">Kotak yang diubah ditandai kuning. Nilai yang sudah final tidak berubah. Setiap perubahan dicatat di Jejak Audit.</p>`,
    onOpen: wrap => {
      const tandai = i => i.classList.toggle('berubah', i.value !== i.dataset.awal);
      $$('.kkm-in', wrap).forEach(i => i.addEventListener('input', () => tandai(i)));
      $('#kk-terap', wrap).onclick = () => {
        const v = $('#kk-all', wrap).value.trim();
        if (v === '' || isNaN(+v) || +v < 0 || +v > 100) { toast('Isi angka 0–100 dulu.', 'error'); $('#kk-all', wrap).focus(); return; }
        $$('.kkm-in', wrap).forEach(i => { i.value = String(Math.round(+v)); tandai(i); });
      };
    },
    actions: [{ label: 'Batal' }, {
      label: `${ic('save', 'ic-sm')} Simpan KKM`, cls: 'btn-primary', onClick: async (close, wrap, btn) => {
        const ubah = [];
        for (const tr of $$('tr[data-m]', wrap)) {
          const m = mapelById(tr.dataset.m), it = { mapel_id: tr.dataset.m }, beda = [];
          for (const i of $$('.kkm-in', tr)) {
            const v = i.value.trim();
            if (v === '' || isNaN(+v) || +v < 0 || +v > 100) { toast(`KKM ${m.nama_mapel} kelas ${i.dataset.t} harus angka 0–100.`, 'error'); i.focus(); return false; }
            it['kkm_' + i.dataset.t] = +v;
            if (+v !== +i.dataset.awal) beda.push(`kelas ${i.dataset.t}: ${i.dataset.awal} → <b>${+v}</b>`);
          }
          if (beda.length) ubah.push({ it, nama: m.nama_mapel, beda });
        }
        if (!ubah.length) { toast('Tidak ada KKM yang diubah.'); return true; }
        const ok = await confirmDialog({
          title: 'Simpan perubahan KKM?', icon: 'target', chip: 'chip-amber', ok: 'Ya, simpan',
          text: `KKM ${ubah.length} mata pelajaran akan berubah:`,
          extra: `<ul class="kkm-ubah">${ubah.map(u => `<li><b>${esc(u.nama)}</b> — ${u.beda.join(', ')}</li>`).join('')}</ul>
            <div class="note warn" style="margin-top:12px"><div>${ic('triangle-alert', 'ic-sm')}</div><div>Status Tuntas/Belum Tuntas, predikat, dan batas remedial pada nilai yang <b>belum final</b> langsung mengikuti KKM baru. Nilai yang sudah final tidak berubah.</div></div>`
        });
        if (!ok) return false;
        setBusy(btn, true, 'Menyimpan…');
        const r = await api('kkm.simpan', { list: ubah.map(u => u.it) });
        setBusy(btn, false);
        toast(r.message, r.success ? 'success' : 'error');
        if (!r.success) return false;
        await App.muatUlang();
        if (typeof setelah === 'function') setelah();
        if (App.rute === 'dashboard') App.route(true);
        return true;
      }
    }]
  });
}

// ---------------------------------------------------------------- PERINGATAN SISTEM (Dashboard Kurikulum)
// Muncul hanya bila ada yang perlu ditangani; bila semuanya baik, tidak tampil apa-apa.
function peringatanSistemHtml(d) {
  const item = [];
  if (versiBeda()) item.push(S.boot.versi_server
    ? `Versi server (${esc(S.boot.versi_server)}) berbeda dengan versi tampilan web (${VERSI_WEB}). Pembaruan baru terpasang sebagian.`
    : 'Kode.gs di server belum versi terbaru, atau deployment belum dibuat <b>Versi baru</b>. Pembaruan baru terpasang sebagian.');
  (d && d.sistem || []).forEach(x => item.push(esc(x.teks)));
  if (!item.length) return '';
  return `<a class="note warn mb sistem-awas" href="#/kesehatan">${ic('triangle-alert', 'ic-sm')}<span><b>Perlu ditangani:</b> ${item.join(' ')} <u>Buka Kesehatan Aplikasi</u></span></a>`;
}

// ---------------------------------------------------------------- KAPASITAS DATABASE
// Diperiksa hanya saat tombol ditekan (membaca ukuran semua tab butuh beberapa detik), agar halaman tetap cepat dibuka.
const angkaRingkas = n => n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + ' juta' : n >= 1e3 ? Math.round(n / 1e3) + ' ribu' : String(n);
const gb = b => (b / 1073741824).toFixed(1).replace('.', ',') + ' GB';
function kapasitasDb(el, opsi = {}) {
  if (!el) return;
  const kepala = `<div class="card-head sep"><div class="card-titlebox"><span class="chipic chip-blue">${ic('database')}</span><div><h3 class="card-title">Kapasitas Database</h3><p class="card-sub">Seberapa penuh file database Google Sheets dan penyimpanan akun Google pemiliknya.</p></div></div></div>`;
  const awal = () => { el.innerHTML = kepala + `<div class="kap-awal"><p class="muted">Satu file Google Sheets bisa menampung hingga 20 juta sel. Pemeriksaan membaca ukuran semua tab, butuh beberapa detik.</p><button class="btn btn-outline" id="kap-cek">${ic('gauge', 'ic-sm')} Periksa kapasitas</button></div>`; $('#kap-cek', el).onclick = muat; };
  const warna = p => p < 60 ? 'ok' : p < 85 ? 'waspada' : 'bahaya';
  async function muat() {
    const t = $('#kap-cek', el) || $('#kap-ulang', el); if (t) setBusy(t, true, 'Memeriksa…');
    const r = await api('kapasitas.data', {}, { segar: true });
    if (!el.isConnected) return;
    if (!r.success) { el.innerHTML = kepala + errorBox(r.message, muat); return; }
    const d = r.data, k = d.kuota, pk = k && k.batas ? Math.round(k.terpakai / k.batas * 1000) / 10 : null;
    const semester = (n, m) => n === null ? '' : `Perkiraan cukup untuk <b>±${n} semester</b> lagi${m !== null && m > n ? ` (±${m} semester setelah dirapikan)` : ''}.`;
    el.innerHTML = kepala + `
      <div class="kap-grid">
        <div class="kap-meter"><span class="kap-label">Sel spreadsheet database</span><b class="kap-angka">${angkaRingkas(d.total)} <small>dari ${angkaRingkas(d.batas)} sel</small></b>
          <div class="kap-bar ${warna(d.persen)}"><i style="width:${Math.min(100, d.persen)}%"></i></div>
          <small class="muted">${String(d.persen).replace('.', ',')}% terpakai. ${semester(d.sisa_semester, d.sisa_semester_rapi)}</small></div>
        ${k ? `<div class="kap-meter"><span class="kap-label">Penyimpanan akun Google pemilik</span><b class="kap-angka">${gb(k.terpakai)} <small>dari ${gb(k.batas)}</small></b>
          <div class="kap-bar ${warna(pk)}"><i style="width:${Math.min(100, pk)}%"></i></div>
          <small class="muted">${String(pk).replace('.', ',')}% terpakai, dipakai bersama Gmail dan Google Photos akun tersebut.</small></div>` : ''}
      </div>
      ${d.hemat > 0 ? `<div class="note warn kap-note"><div>${ic('lightbulb', 'ic-sm')}</div><div><b>±${angkaRingkas(d.hemat)} sel kosong bisa dihemat.</b> Setiap tab Google Sheets dibuat dengan 26 kolom, padahal tabel SIGMA hanya memakai sebagian. Kolom kosong itu tetap dihitung. Merapikannya tidak mengubah data apa pun.
        <div style="margin-top:10px"><button class="btn btn-primary btn-sm" id="kap-rapi">${ic('scissors', 'ic-sm')} Rapikan kolom kosong</button></div></div></div>`
        : `<div class="note info kap-note"><div>${ic('circle-check', 'ic-sm')}</div><div>Kolom semua tab sudah rapi; tidak ada sel kosong bawaan yang terbuang.</div></div>`}
      <details class="kap-rinci"><summary>Rincian per tab (${d.tab.length} tab)</summary>
        <div class="table-wrap"><table class="tbl kap-tbl"><thead><tr><th>Tab</th><th class="r">Baris data</th><th class="r">Kolom dipakai / ada</th><th class="r">Sel dihitung</th></tr></thead>
        <tbody>${d.tab.map(t => `<tr><td>${esc(t.nama)}</td><td class="r tnum">${t.baris.toLocaleString('id-ID')}</td><td class="r tnum">${t.kolom_pakai} / ${t.kolom}${t.sigma && t.kolom > t.kolom_pakai ? ' <span class="badge b-warning">bisa dirapikan</span>' : ''}</td><td class="r tnum">${t.sel.toLocaleString('id-ID')}</td></tr>`).join('')}</tbody></table></div></details>
      <div class="kap-kaki"><small class="muted">Diperiksa ${esc(waktuPendek(d.dicek_pada))}${d.per_semester ? ` · bertambah ±${angkaRingkas(d.per_semester)} sel per semester` : ''}</small><button class="btn btn-ghost btn-sm" id="kap-ulang">${ic('refresh-cw', 'ic-sm')} Periksa ulang</button></div>`;
    $('#kap-ulang', el).onclick = muat;
    if (typeof opsi.setelah === 'function') opsi.setelah({ persen: d.persen, sisa_semester: d.sisa_semester, sisa_semester_rapi: d.sisa_semester_rapi, hemat: d.hemat, waktu: d.dicek_pada });
    const rp = $('#kap-rapi', el);
    if (rp) rp.onclick = async () => {
      const ok = await confirmDialog({ title: 'Rapikan kolom kosong?', icon: 'scissors', chip: 'chip-amber', ok: 'Rapikan sekarang',
        text: 'SIGMA akan menghapus kolom kosong di sebelah kanan tabel-tabelnya. Isi data, kolom yang berisi, dan tab lain tidak disentuh. Sebaiknya dilakukan saat guru sedang tidak banyak menyimpan.' });
      if (!ok) return;
      setBusy(rp, true, 'Merapikan…');
      const h = await api('kapasitas.rapikan', {});
      toast(h.success ? `${h.message} Hemat ±${angkaRingkas(h.data.sel)} sel.` : h.message, h.success ? 'success' : 'error');
      if (el.isConnected) muat();
    };
  }
  awal();
}

// ---------------------------------------------------------------- KESEHATAN APLIKASI
// Nama langkah yang mudah dipahami (aksi lain ditampilkan dengan namanya sendiri)
const LABEL_AKSI = {
  'boot': 'Membuka SIGMA', 'batch': 'Menyiapkan beberapa layar sekaligus', 'dash.guru': 'Membuka Beranda Guru', 'dash.kurikulum': 'Membuka Dashboard Kurikulum',
  'nilai.lembar': 'Membuka Input Nilai', 'nilai.simpan': 'Simpan nilai', 'nilai.remedial': 'Simpan nilai remedial', 'nilai.hapus': 'Hapus penilaian',
  'hadir.lembar': 'Membuka Kehadiran', 'hadir.simpan': 'Simpan kehadiran', 'jurnal.bulan': 'Membuka Jurnal Mengajar', 'jurnal.simpan': 'Simpan jurnal',
  'jurnal.kirim': 'Kirim jurnal ke kurikulum', 'bobot.list': 'Membuka Atur Bobot', 'bobot.simpan': 'Simpan bobot nilai',
  'rekap.data': 'Rekap nilai akhir kelas', 'peringatan.dini': 'Peringatan dini siswa', 'rekap.finalisasi': 'Finalisasi nilai', 'rekap.deskripsi': 'Simpan deskripsi rapor', 'rekap.perbaikan': 'Simpan nilai perbaikan',
  'progress.data': 'Membuka Perkembangan Siswa', 'laporan.daftar': 'Membuka Laporan Siswa', 'laporan.data': 'Data laporan siswa', 'laporan.pratinjau': 'Pratinjau laporan',
  'laporan.buat': 'Membuat Laporan Perkembangan (PDF)', 'laporan.kirim': 'Kirim laporan ke orang tua', 'perwalian.data': 'Membuka Rekap Perwalian',
  'agenda.data': 'Membuka Agenda Kelas', 'agenda.rekap': 'Rekap Agenda Kelas', 'arsip.cari': 'Membuka Arsip', 'guru.list': 'Membuka Kelola Guru',
  'siswa.impor': 'Impor data siswa', 'log.list': 'Membuka Jejak Audit', 'pengajuan.list': 'Membuka Pengajuan Nilai', 'pengaturan.simpan': 'Simpan Pengaturan Sekolah',
  'pengingat.jurnal': 'Kartu pengingat jurnal', 'kelengkapan.data': 'Kartu Kelengkapan Data', 'kapasitas.data': 'Periksa kapasitas database', 'kesehatan.data': 'Membuka Kesehatan Aplikasi',
  'kapasitas.rapikan': 'Merapikan kolom kosong', 'foto.simpan': 'Unggah foto profil', 'ttd.simpan': 'Unggah tanda tangan', 'rekap.ajukan': 'Ajukan perubahan nilai',
  'bobot.ajukan': 'Ajukan perubahan bobot', 'pengajuan.proses': 'Proses pengajuan nilai', 'semester.ganti': 'Pergantian semester', 'siswa.naik': 'Kenaikan kelas'
};
const labelAksi = a => LABEL_AKSI[a] || a;
const dtk = v => v === null || v === undefined ? '—' : Number(v).toFixed(1).replace('.', ',');
// tingkat: ok (hijau) · waspada (kuning) · masalah (merah) · kosong (abu-abu)
const KES_BADGE = { ok: 'b-success', waspada: 'b-warning', masalah: 'b-danger', kosong: 'b-gray' };
const MIN_DATA_KES = 20;
// Status satu langkah di tabel. Proses berat (PDF, email, unggah) dan pemeriksaan admin punya batas wajarnya sendiri.
function statusLangkah(x) {
  const b = x.jenis === 'perawatan' ? [3, 20, 40] : x.jenis === 'berat' ? [2, 10, 20] : [1, 2.5, 4], v = x.rata_dtk;
  return v < b[0] ? ['Cepat', 'b-success'] : v < b[1] ? ['Normal', 'b-success'] : v < b[2] ? ['Perlu dipantau', 'b-warning'] : ['Lambat', 'b-danger'];
}
function nilaiKesehatan(d) {
  const tingkat = (v, a, b) => v === null || v === undefined ? 'kosong' : v < a ? 'ok' : v < b ? 'waspada' : 'masalah';
  const buka = d.buka.rata_dtk, simpan = d.simpan.rata_dtk;
  // Rata-rata dari sedikit permintaan mudah tergeser satu-dua kejadian → belum dinilai
  const kurang = x => x.rata_dtk !== null && x.rata_dtk !== undefined && (x.n || 0) < MIN_DATA_KES;
  const kBuka = kurang(d.buka) ? { t: 'kosong', teks: 'Data belum cukup' } : { t: tingkat(buka, 3, 5), teks: buka === null ? 'Belum ada data' : buka < 1.5 ? 'Cepat' : buka < 3 ? 'Normal' : buka < 5 ? 'Agak lambat' : 'Lambat' };
  const kSimpan = kurang(d.simpan) ? { t: 'kosong', teks: 'Data belum cukup' } : { t: tingkat(simpan, 4, 6), teks: simpan === null ? 'Belum ada data' : simpan < 2 ? 'Cepat' : simpan < 4 ? 'Normal' : simpan < 6 ? 'Agak lambat' : 'Lambat' };
  const kGagal = d.permintaan ? { t: tingkat(d.gagal.persen, 2, 5), teks: d.gagal.persen < 2 ? 'Aman' : d.gagal.persen < 5 ? 'Perlu dipantau' : 'Bermasalah' } : { t: 'kosong', teks: 'Belum ada data' };
  const q = d.kuota_email;
  const kEmail = q === null || q === undefined ? { t: 'kosong', teks: 'Tidak terbaca' } : q >= 20 ? { t: 'ok', teks: 'Cukup' } : q > 0 ? { t: 'waspada', teks: 'Menipis' } : { t: 'masalah', teks: 'Habis' };
  const info = [];
  // versi
  const vWeb = VERSI_WEB, vSrv = d.versi && d.versi.server;
  if (vSrv !== vWeb) info.push({ ikon: 'refresh-cw', chip: 'chip-rose', judul: 'Versi server & web', t: 'masalah', label: 'Berbeda', teks: `Server ${esc(vSrv || 'versi lama')}, web ${vWeb}. Pasang ulang bagian yang tertinggal (lihat panduan pembaruan).` });
  else if (d.versi.pengguna_lama) {
    const nm = d.versi.nama_lama || [], siapa = nm.length ? `<b>${nm.map(esc).join(', ')}</b>${d.versi.pengguna_lama > nm.length ? ` dan ${d.versi.pengguna_lama - nm.length} lainnya` : ''}` : `${d.versi.pengguna_lama} pengguna`;
    info.push({ ikon: 'refresh-cw', chip: 'chip-amber', judul: 'Versi server & web', t: 'waspada', label: 'Sebagian lama', teks: `${siapa} masih memakai tampilan lama setelah pembaruan. Minta ${nm.length === 1 && d.versi.pengguna_lama === 1 ? 'beliau' : 'mereka'} menekan Ctrl+Shift+R di laptop, atau menutup lalu membuka ulang SIGMA di HP.` });
  }
  else info.push({ ikon: 'refresh-cw', chip: 'chip-lime', judul: 'Versi server & web', t: 'ok', label: 'Cocok', teks: `Keduanya versi ${vWeb}.` });
  // cadangan
  const c = d.cadangan || {}, umur = c.terakhir ? Math.round((parseTgl(S.today) - parseTgl(c.terakhir.slice(0, 10))) / 864e5) : null;
  const waktuCad = c.terakhir ? `${HARI[parseTgl(c.terakhir.slice(0, 10)).getDay()]}, ${tglPendek(c.terakhir)} pukul ${c.terakhir.slice(11, 16).replace(':', '.')}` : '';
  if (c.gagal) info.push({ ikon: 'archive', chip: 'chip-rose', judul: 'Cadangan mingguan', t: 'masalah', label: 'Gagal', teks: `Percobaan ${tglPendek(c.gagal.waktu)} gagal: ${esc(c.gagal.pesan || '-')}.` });
  else if (c.pemicu === false) info.push({ ikon: 'archive', chip: 'chip-rose', judul: 'Cadangan mingguan', t: 'masalah', label: 'Belum aktif', teks: 'Jadwal cadangan otomatis belum terpasang. Di Apps Script, jalankan fungsi <b>pasangPemicu</b> sekali.' });
  else if (!c.terakhir) info.push({ ikon: 'archive', chip: 'chip-gray', judul: 'Cadangan mingguan', t: 'kosong', label: 'Belum ada', teks: c.jumlah === null || c.jumlah === undefined ? 'Folder cadangan tidak terbaca.' : 'Cadangan pertama dibuat otomatis Minggu malam.' });
  else if (umur > 9) info.push({ ikon: 'archive', chip: 'chip-amber', judul: 'Cadangan mingguan', t: 'waspada', label: 'Terlambat', teks: `Terakhir ${waktuCad}, ${umur} hari lalu.` });
  else info.push({ ikon: 'archive', chip: 'chip-mint', judul: 'Cadangan mingguan', t: 'ok', label: 'Berhasil', teks: `${waktuCad} · ${c.jumlah} salinan tersimpan` });
  // kapasitas
  const k = d.kapasitas;
  if (!k) info.push({ ikon: 'database', chip: 'chip-gray', judul: 'Kapasitas database', t: 'kosong', label: 'Belum dicek', teks: 'Klik <b>Periksa kapasitas</b> di bawah.' });
  else info.push({ ikon: 'database', chip: k.persen < 60 ? 'chip-blue' : 'chip-amber', judul: 'Kapasitas database', t: k.persen < 60 ? 'ok' : k.persen < 85 ? 'waspada' : 'masalah', label: k.persen < 60 ? 'Aman' : k.persen < 85 ? 'Mulai penuh' : 'Hampir penuh', teks: `${String(k.persen).replace('.', ',')}% dari 20 juta sel${k.sisa_semester !== null && k.sisa_semester !== undefined ? ` · cukup ±${k.hemat > 0 && k.sisa_semester_rapi ? k.sisa_semester_rapi : k.sisa_semester} semester lagi${k.hemat > 0 ? ' setelah dirapikan' : ''}` : ''} · diperiksa ${esc(waktuPendek(k.waktu))}` });
  // server sibuk
  const ul = d.coba_ulang || 0;
  info.push(ul && d.permintaan && ul / d.permintaan > 0.02
    ? { ikon: 'hourglass', chip: 'chip-amber', judul: 'Server sibuk (antre)', t: 'waspada', label: 'Sering', teks: `${ul.toLocaleString('id-ID')} kali permintaan harus antre lalu dicoba ulang otomatis.` }
    : { ikon: 'hourglass', chip: 'chip-mint', judul: 'Server sibuk (antre)', t: d.permintaan ? 'ok' : 'kosong', label: d.permintaan ? 'Aman' : 'Belum ada data', teks: ul ? `${ul} kali, semuanya dicoba ulang otomatis.` : 'Tidak ada permintaan yang harus antre.' });
  const semua = [{ judul: 'Waktu membuka', ...kBuka }, { judul: 'Waktu menyimpan', ...kSimpan }, { judul: 'Permintaan gagal', ...kGagal }, { judul: 'Kuota email', ...kEmail }].concat(info.map(x => ({ judul: x.judul, t: x.t, teks: x.label })));
  const masalah = semua.filter(x => x.t === 'masalah'), waspada = semua.filter(x => x.t === 'waspada');
  return { kBuka, kSimpan, kGagal, kEmail, info, masalah, waspada };
}

PAGES.kesehatan = {
  title: 'Kesehatan Aplikasi',
  async render(v, p, ctx) {
    const st = { hari: 7, data: null };
    v.innerHTML = `
      <div class="page-head"><div><div class="crumb">Pengaturan ${ic('chevron-right', 'ic-xs')} <b>Kesehatan Aplikasi</b></div><h1 class="page-title">Kesehatan Aplikasi</h1><p class="page-sub">Seberapa cepat SIGMA terasa bagi guru, dan apakah ada yang perlu ditangani.</p></div>
        <div class="flex kes-aksi"><select class="select" id="ks-hari" aria-label="Rentang waktu"><option value="7">7 hari terakhir</option><option value="30">30 hari terakhir</option></select><button class="btn btn-outline" id="ks-ulang">${ic('refresh-cw', 'ic-sm')} Periksa ulang</button></div></div>
      <div id="ks-body">${skelBlock(96)}<div class="mt">${skelKpis(4)}</div><div class="mt">${skelBlock(300)}</div></div>
      <div class="card mt" id="ks-kapasitas"></div>`;
    kapasitasDb($('#ks-kapasitas'), { setelah: k => { if (st.data && ctx.alive()) { st.data.kapasitas = k; this.gambar(st); } } });
    const muat = async segar => {
      const b = $('#ks-ulang'); if (segar) setBusy(b, true, 'Memeriksa…');
      const r = await api('kesehatan.data', { hari: st.hari }, { segar: !!segar });
      if (!ctx.alive()) return;
      if (segar) setBusy(b, false);
      if (!r.success) {
        $('#ks-body').innerHTML = /tidak dikenal/i.test(r.message || '')
          ? `<div class="note warn">${ic('triangle-alert', 'ic-sm')}<span><b>Kode.gs di server belum versi terbaru.</b> Halaman ini butuh Kode.gs dari paket pembaruan. Tempel Kode.gs terbaru, lalu buat deployment <b>Versi baru</b>.</span></div>`
          : errorBox(r.message, () => muat(true));
        return;
      }
      st.data = r.data; this.gambar(st);
    };
    $('#ks-hari').onchange = e => { st.hari = Number(e.target.value); muat(); };
    $('#ks-ulang').onclick = () => muat(true);
    await muat();
  },
  gambar(st) {
    const d = st.data, n = nilaiKesehatan(d), el = $('#ks-body'); if (!el) return;
    const status = n.masalah.length ? { t: 'masalah', judul: 'Perlu ditangani', chip: 'chip-rose', ikon: 'triangle-alert', badge: 'Perlu ditangani' }
      : n.waspada.length ? { t: 'waspada', judul: 'Perlu dipantau', chip: 'chip-amber', ikon: 'circle-alert', badge: 'Dipantau' }
        : { t: 'ok', judul: 'Kondisi baik', chip: 'chip-mint', ikon: 'shield-check', badge: 'Sehat' };
    const daftar = a => a.map(x => x.judul.toLowerCase()).join(', ');
    const kalimat = (d.ada_data ? `Dalam ${d.hari} hari terakhir SIGMA melayani ${d.permintaan.toLocaleString('id-ID')} permintaan dari ${d.pengguna} pengguna. ` : 'Data kecepatan mulai terkumpul setelah guru memakai SIGMA versi ini; periksa lagi besok. ')
      + (n.masalah.length ? `Perlu ditangani: ${daftar(n.masalah)}.` : n.waspada.length ? `Perlu dipantau: ${daftar(n.waspada)}.` : 'Tidak ada yang perlu ditangani.');
    const satuan = s => ` <small class="kes-satuan">${s}</small>`;
    const maksDtk = Math.max(5, ...d.per_jam.map(j => j.rata_dtk || 0));
    const berat = d.berat || [];
    const barisLangkah = x => { const t = statusLangkah(x); return `<tr><td class="b">${esc(labelAksi(x.aksi))}</td><td class="n tnum" data-l="Rata-rata">${dtk(x.rata_dtk)} dtk</td><td class="n tnum" data-l="Terlama">${dtk(x.maks_dtk)} dtk</td><td class="n tnum" data-l="Dipakai">${x.n.toLocaleString('id-ID')}×</td><td><span class="badge ${t[1]}">${t[0]}</span></td></tr>`; };
    el.innerHTML = `
      <div class="card kes-status kes-${status.t}"><span class="chipic lg ${status.chip}">${ic(status.ikon)}</span>
        <div class="grow"><h3 class="card-title">${status.judul}</h3><p class="card-sub">${kalimat}</p></div><span class="badge ${KES_BADGE[status.t]}">${status.badge}</span></div>
      <div class="grid g-4 mt">
        ${kpi({ alt: 1, label: 'Rata-rata memuat data dari server', value: dtk(d.buka.rata_dtk) + (d.buka.rata_dtk !== null ? satuan('detik') : ''), icon: 'gauge', chip: 'chip-mint', tag: n.kBuka.teks, tagClass: KES_BADGE[n.kBuka.t] })}
        ${kpi({ alt: 1, label: 'Rata-rata menyimpan data', value: dtk(d.simpan.rata_dtk) + (d.simpan.rata_dtk !== null ? satuan('detik') : ''), icon: 'save', chip: 'chip-lime', tag: n.kSimpan.teks, tagClass: KES_BADGE[n.kSimpan.t] })}
        ${kpi({ alt: 1, label: d.permintaan ? `Permintaan gagal (${d.gagal.n.toLocaleString('id-ID')} dari ${d.permintaan.toLocaleString('id-ID')})` : 'Permintaan gagal', value: d.permintaan ? String(d.gagal.persen).replace('.', ',') + '%' : '—', icon: 'circle-alert', chip: 'chip-rose', tag: n.kGagal.teks, tagClass: KES_BADGE[n.kGagal.t] })}
        ${kpi({ alt: 1, label: 'Sisa kuota email hari ini', value: d.kuota_email === null || d.kuota_email === undefined ? '—' : d.kuota_email + satuan('email'), icon: 'mail', chip: 'chip-blue', tag: n.kEmail.teks, tagClass: KES_BADGE[n.kEmail.t] })}
      </div>
      <div class="grid g-main mt">
        <div class="card"><div class="card-head"><div><h3 class="card-title">Waktu tunggu per jam</h3><p class="card-sub">Rata-rata dari klik sampai data tampil di perangkat guru${d.jam_ramai ? `. Paling ramai pukul ${d.jam_ramai}.00–${String(+d.jam_ramai + 1).padStart(2, '0')}.00` : ''}.</p></div></div>
          ${d.ada_data ? `<div class="chart-box sm"><canvas id="ks-jam"></canvas></div>
          <div class="kes-legenda"><span><i style="background:#4F8A31"></i>di bawah 2 detik</span><span><i style="background:#C98A1E"></i>2–4 detik</span><span><i style="background:#B3431F"></i>lebih dari 4 detik</span></div>`
          : empty({ icon: 'chart-column', chip: 'chip-gray', title: 'Belum ada data kecepatan', text: 'Grafik terisi setelah guru memakai SIGMA versi ini.' })}</div>
        <div class="card"><div class="card-head"><div><h3 class="card-title">Yang perlu diketahui</h3><p class="card-sub">Hal di belakang layar yang menjaga data tetap aman.</p></div></div>
          <div class="kes-info">${n.info.map(x => `<div class="kes-item"><span class="chipic sm ${x.chip}">${ic(x.ikon)}</span><div class="grow"><b>${x.judul}</b><div class="muted">${x.teks}</div></div><span class="badge ${KES_BADGE[x.t]}">${x.label}</span></div>`).join('')}</div></div>
      </div>
      <div class="card mt"><div class="card-head sep"><div><h3 class="card-title">Langkah paling lambat</h3><p class="card-sub">Lima langkah guru sehari-hari dengan waktu tunggu terlama. Tidak menampilkan nama guru.</p></div></div>
        ${d.lambat.length || berat.length ? `<div class="table-wrap"><table class="tbl kes-lambat"><thead><tr><th>Langkah</th><th class="n">Rata-rata</th><th class="n">Terlama</th><th class="n">Dipakai</th><th>Status</th></tr></thead><tbody>
          ${d.lambat.length ? d.lambat.map(barisLangkah).join('') : `<tr class="kes-kosong"><td colspan="5" class="muted">Belum ada langkah guru yang dipakai 3 kali atau lebih.</td></tr>`}
          ${berat.length ? `<tr class="kes-grup"><td colspan="5"><b>Proses berat dan pemeriksaan admin</b><span class="muted"> · membuat PDF, mengirim email, mengunggah gambar, atau memeriksa seluruh database. Wajar lebih lama dan tidak dihitung ke rata-rata di atas.</span></td></tr>${berat.map(barisLangkah).join('')}` : ''}
          </tbody></table></div>` : empty({ icon: 'gauge', chip: 'chip-gray', title: 'Belum ada data', text: 'Daftar ini terisi setelah guru memakai SIGMA versi ini.' })}
        <p class="muted" style="font-size:12.5px;margin:14px 0 0">Diukur di perangkat setiap pengguna lalu dikirim ringkas di latar belakang, tanpa menambah waktu tunggu. Yang dicatat hanya lamanya, bukan isi data. Rata-rata di bagian atas belum dinilai sebelum ada ${MIN_DATA_KES} permintaan. Diperiksa ${esc(waktuPendek(d.diperiksa_pada))}.</p>
      </div>`;
    if (d.ada_data) {
      const nilai = d.per_jam.map(j => j.rata_dtk);
      chartOn($('#ks-jam'), {
        type: 'bar', data: { labels: d.per_jam.map(j => innerWidth < 600 ? j.jam : j.jam + '.00'), datasets: [{ data: nilai, borderRadius: 6, maxBarThickness: 34, backgroundColor: nilai.map(v => v === null ? CH.grid : v < 2 ? '#4F8A31' : v <= 4 ? '#C98A1E' : '#B3431F') }] },
        options: {
          scales: { y: { beginAtZero: true, suggestedMax: Math.ceil(maksDtk), ticks: { callback: x => x + ' dtk', stepSize: 1 }, grid: { color: CH.grid }, border: { display: false } }, x: { grid: { display: false }, border: { display: false }, ticks: { maxRotation: 0, autoSkip: true } } },
          plugins: { tooltip: { callbacks: { label: c => c.raw === null ? ' Tidak ada permintaan' : ` ${dtk(c.raw)} detik · ${d.per_jam[c.dataIndex].n.toLocaleString('id-ID')} permintaan` } } }
        }
      });
    }
  }
};

// ---------------------------------------------------------------- PERINGATAN DINI SISWA
// Otomatis dari nilai & kehadiran yang sudah diisi guru; tidak ada isian baru dan tidak ada peringkat.
// Dipakai di Dashboard Kurikulum (semua kelas) dan Rekap Perwalian (kelas perwalian).
const TINGKAT_DINI = {
  tinggi: { label: 'Perlu perhatian segera', cls: 'b-danger', ket: 'Dua mapel atau lebih di bawah KKM, atau sering alpa disertai mapel di bawah KKM' },
  sedang: { label: 'Perlu dipantau', cls: 'b-warning', ket: 'Satu mapel di bawah KKM, sering alpa, atau nilai menurun di beberapa mapel' },
  batas: { label: 'Berpotensi di bawah batas rapor', cls: 'b-info', ket: 'Sudah di atas KKM, tetapi nilai sementaranya masih di bawah batas bawah rapor' }
};
function sapaanOrtu(nama) {
  const n = String(nama || '').trim().replace(/\s+/g, ' ');
  if (!n) return 'Bapak/Ibu orang tua/wali Ananda';
  let m = n.match(/^(bpk|bapak|pak|bp|tn|tuan)\.?\s+(.+)$/i); if (m) return 'Bapak ' + m[2];
  m = n.match(/^(ibu|ibuk|bu|ny|nyonya)\.?\s+(.+)$/i); if (m) return 'Ibu ' + m[2];
  return 'Bapak/Ibu ' + n;
}
// Paling banyak `maks` chip per jenis; sisanya diringkas "+N mapel lain" (nama lengkap di tooltip)
function chipRingkas(list, maks, cls) {
  if (list.length <= maks) return list;
  const sisa = list.slice(maks);
  return list.slice(0, maks).concat([{ t: `+${sisa.length} mapel lain`, title: sisa.map(x => x.title).join('\n'), cls }]);
}
// Alasan dikelompokkan: Di bawah KKM · Kehadiran · Nilai menurun · Di bawah batas rapor (hanya tingkat "batas")
function alasanDini(x) {
  const g = [];
  const bw = x.bawah.slice().sort((p, q) => p.rata - q.rata);
  if (bw.length) g.push({ lbl: 'Di bawah KKM', chips: chipRingkas(bw.map(b => ({ t: `${b.mapel} ${fmt(b.rata)}`, title: `Rata-rata sementara ${b.mapel} ${fmt(b.rata)}, KKM ${b.kkm}`, cls: 'b-danger' })), 4, 'b-danger') });
  if (x.sesi >= 5 && x.persen_alpa >= 10) g.push({ lbl: 'Kehadiran', chips: [{ t: `Alpa ${x.alpa}× (${x.persen_alpa}%)`, title: `${x.alpa} kali tidak hadir tanpa keterangan dari ${x.sesi} catatan kehadiran`, cls: 'b-warning' }] });
  else if (x.alpa >= 3) g.push({ lbl: 'Kehadiran', chips: [{ t: `Alpa ${x.alpa}×`, title: `${x.alpa} kali tidak hadir tanpa keterangan`, cls: 'b-gray' }] });
  if (x.turun.length) g.push({ lbl: 'Nilai menurun', chips: chipRingkas(x.turun.map(m => ({ t: m, title: `Nilai terakhir ${m} lebih rendah dari sebelumnya`, cls: 'b-gray' })), 3, 'b-gray') });
  if (x.tingkat === 'batas' && x.proyeksi.length) g.push({ lbl: `Di bawah batas rapor ${x.proyeksi[0].batas}`, chips: chipRingkas(x.proyeksi.slice().sort((p, q) => p.na - q.na).map(p => ({ t: `${p.mapel} ${fmt(p.na)}`, title: `Nilai sementara ${p.mapel} ${fmt(p.na)}, batas bawah rapor ${p.batas}`, cls: 'b-info' })), 3, 'b-info') });
  return g;
}
function pesanDini(x) {
  // paling banyak 3 pelajaran (yang paling perlu dibantu) agar pesan tidak terasa berat bagi orang tua
  const bw = x.bawah.slice().sort((p, q) => p.rata - q.rata), poin = bw.slice(0, 3).map(b => `• ${b.mapel} (rata-rata sementara ${fmt(b.rata)}, target ${b.kkm})`);
  if (bw.length > 3) poin.push(`• serta ${bw.length - 3} pelajaran lain yang masih sedikit di bawah target`);
  if (x.alpa >= 3) poin.push(`• Kehadiran: ${x.alpa} kali tidak hadir tanpa keterangan`);
  if (x.turun.length) poin.push(`• Nilai terakhir ${x.turun.join(', ')} sedikit menurun`);
  if (x.tingkat === 'batas') x.proyeksi.forEach(p => poin.push(`• ${p.mapel} (nilai sementara ${fmt(p.na)}, masih bisa ditingkatkan)`));
  const wali = (S.user.wali_kelas || []).includes(x.kelas_id), sekolah = (S.boot.pengaturan || {}).nama_sekolah || '';
  return `Assalamu'alaikum warahmatullahi wabarakatuh.\n\n${sapaanOrtu(x.nama_ortu)} yang kami hormati, semoga senantiasa sehat bersama keluarga dan dalam lindungan Allah SWT. 🤲\n\n`
    + `Kami ingin berbagi kabar tentang Ananda *${x.nama}* (kelas ${x.kelas}). Dari catatan belajar sampai hari ini, Ananda masih memerlukan dukungan tambahan pada:\n${poin.join('\n')}\n\n`
    + `Di sekolah, kami akan terus mendampingi Ananda. Kami juga berharap Bapak/Ibu berkenan menemani Ananda belajar di rumah dan menanyakan kesulitannya dengan lembut. Semangat dari orang tua sangat berarti baginya. 🌱\n\n`
    + `Bila berkenan, kami senang sekali bisa berbincang tentang cara terbaik mendukung Ananda. Silakan membalas pesan ini kapan saja. 🙏\n\nJazakumullahu khairan.\nSalam hangat,\n${S.user.nama} – ${wali ? 'Wali Kelas ' + x.kelas : 'Bagian Kurikulum'}${sekolah ? '\n' + sekolah : ''}`;
}
async function peringatanDiniKartu(el, opt) {
  if (!el) return;
  opt = opt || {};
  const st = el._st || (el._st = { kelas_id: opt.kelas_id || '', batas: false, semua: false });
  if (opt.kelas_id) st.kelas_id = opt.kelas_id;
  const kepala = (isi) => `<div class="card-head dini-head"><div class="card-titlebox"><span class="chipic chip-amber">${ic('bell-ring')}</span><div><h3 class="card-title">Peringatan Dini Siswa</h3><p class="card-sub">Dihitung otomatis dari nilai dan kehadiran yang sudah diisi guru, untuk ditindaklanjuti bersama orang tua. Bukan peringkat.</p></div></div>${isi || ''}</div>`;
  if (!el.innerHTML.trim()) el.innerHTML = kepala() + skelBlock(160);
  const r = await api('peringatan.dini', st.kelas_id ? { kelas_id: st.kelas_id } : {});
  if (!el.isConnected) return;
  if (!r.success) { el.innerHTML = kepala() + `<p class="muted" style="margin:0">${esc(r.message)}</p>`; return; }
  const d = r.data, rk = d.ringkas;
  const tampil = d.siswa.filter(x => st.batas || x.tingkat !== 'batas'), MAKS = 8, daftar = st.semua ? tampil : tampil.slice(0, MAKS);
  const pilihKelas = opt.filterKelas ? `<select class="select dini-kelas" aria-label="Pilih kelas"><option value="">Semua kelas</option>${opts((S.boot.kelas || []).slice().sort(urutKelas), 'kelas_id', k => 'Kelas ' + k.nama_kelas, st.kelas_id)}</select>` : '';
  const tile = (t, n) => `<div class="dini-n ${t}" title="${esc(TINGKAT_DINI[t].ket)}"><b>${n}</b><span>${TINGKAT_DINI[t].label}</span></div>`;
  el.innerHTML = kepala(pilihKelas) + `
    <div class="dini-ringkas">${tile('tinggi', rk.tinggi)}${tile('sedang', rk.sedang)}<label class="dini-n batas" title="${esc(TINGKAT_DINI.batas.ket)}"><b>${rk.batas}</b><span>${TINGKAT_DINI.batas.label}</span><span class="dini-cek"><input type="checkbox" ${st.batas ? 'checked' : ''}> Tampilkan</span></label></div>
    ${tampil.length ? `<div class="dini-list">${daftar.map((x, i) => `<div class="dini-row">
        <div class="dini-siswa"><b>${esc(x.nama)}</b><span class="dini-meta">Kelas ${esc(x.kelas)}</span>${badge(TINGKAT_DINI[x.tingkat].label, TINGKAT_DINI[x.tingkat].cls)}</div>
        <div class="dini-alasan">${alasanDini(x).map(gr => `<div class="dini-grup"><span class="dini-lbl">${esc(gr.lbl)}</span><span class="dini-chips">${gr.chips.map(a => `<span class="badge ${a.cls} dini-chip" title="${esc(a.title)}">${esc(a.t)}</span>`).join('')}</span></div>`).join('')}</div>
        <div class="dini-aksi">${x.wa_ortu ? `<button class="btn btn-outline btn-sm" data-dini-wa="${i}" title="Buka WhatsApp dengan pesan untuk orang tua">${ic('message-circle', 'ic-xs')} Kabari ortu</button>` : '<span class="muted dini-nowa">No. WA ortu belum ada</span>'}</div></div>`).join('')}</div>
      ${tampil.length > MAKS ? `<div class="dini-foot"><button class="btn btn-outline btn-sm dini-semua">${st.semua ? 'Tampilkan lebih sedikit' : `Tampilkan semua (${tampil.length} siswa)`}</button></div>` : ''}`
      : empty({ icon: 'smile', chip: 'chip-mint', title: 'Belum ada siswa yang perlu peringatan dini', text: 'Daftar ini terisi otomatis dari nilai dan kehadiran yang sudah diinput.' })}`;
  const ks = $('.dini-kelas', el); if (ks) ks.onchange = () => { st.kelas_id = ks.value; st.semua = false; el.style.opacity = '.6'; peringatanDiniKartu(el, Object.assign({}, opt, { kelas_id: ks.value })).then(() => el.style.opacity = ''); };
  const cb = $('.dini-n.batas input', el); if (cb) cb.onchange = () => { st.batas = cb.checked; peringatanDiniKartu(el, opt); };
  const sm = $('.dini-semua', el); if (sm) sm.onclick = () => { st.semua = !st.semua; peringatanDiniKartu(el, opt); };
  $$('[data-dini-wa]', el).forEach(b => b.onclick = () => { const x = daftar[+b.dataset.diniWa]; bukaTab(linkWa(x.wa_ortu, pesanDini(x))); });
}
