/* SIGMA ISTIQOMAH — backend MODE DEMO (logika sama dengan Kode.gs, data di browser). Tidak dipakai bila GAS_URL sudah diisi. */
(function(){
'use strict';
// Logo sekolah untuk mode demo (JPG 220 px)
var LOGO_DEMO = 'data:image/jpeg;base64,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';
// =====================================================================
//  ADAPTOR MODE DEMO — menjalankan inti logika yang SAMA dengan server,
//  memakai data contoh di memori browser (disimpan di localStorage).
//  Aktif hanya bila GAS_URL di js/config.js belum diisi.
// =====================================================================
var DEMO_KEY = 'sigma_demo_db_v4';   // naik versi bila data contoh berubah (KKM per tingkat, catatan kecepatan)

// SHA-256 sinkron (untuk demo saja)
function sha256_(ascii) {
  function rr(v, a) { return (v >>> a) | (v << (32 - a)); }
  var mp = Math.pow, max = mp(2, 32), res = '', words = [], i, j;
  var s = unescape(encodeURIComponent(ascii)), bitLen = s.length * 8;
  var hash = sha256_.h = sha256_.h || [], k = sha256_.k = sha256_.k || [], pl = k.length;
  var isC = {};
  for (var c = 2; pl < 64; c++) { if (!isC[c]) { for (i = 0; i < 313; i += c) isC[i] = c; hash[pl] = (mp(c, .5) * max) | 0; k[pl++] = (mp(c, 1 / 3) * max) | 0; } }
  hash = hash.slice(0, 8);
  s += '\x80'; while (s.length % 64 - 56) s += '\x00';
  for (i = 0; i < s.length; i++) { j = s.charCodeAt(i); words[i >> 2] |= j << ((3 - i) % 4) * 8; }
  words[words.length] = ((bitLen / max) | 0); words[words.length] = bitLen;
  for (j = 0; j < words.length;) {
    var w = words.slice(j, j += 16), old = hash;
    hash = hash.slice(0, 8);
    for (i = 0; i < 64; i++) {
      var w15 = w[i - 15], w2 = w[i - 2], a = hash[0], e = hash[4];
      var t1 = hash[7] + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & hash[5]) ^ ((~e) & hash[6])) + k[i] +
        (w[i] = i < 16 ? w[i] : (w[i - 16] + (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10))) | 0);
      var t2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
      hash = [(t1 + t2) | 0].concat(hash); hash[4] = (hash[4] + t1) | 0;
    }
    for (i = 0; i < 8; i++) hash[i] = (hash[i] + old[i]) | 0;
  }
  for (i = 0; i < 8; i++) for (j = 3; j + 1; j--) { var b = (hash[i] >> (j * 8)) & 255; res += (b < 16 ? '0' : '') + b.toString(16); }
  return res;
}
function rnd_(n, huruf) {
  huruf = huruf || 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  var a = new Uint8Array(n); (typeof crypto !== 'undefined' && crypto.getRandomValues) ? crypto.getRandomValues(a) : a.forEach(function (_, i) { a[i] = Math.random() * 256; });
  var s = ''; for (var i = 0; i < n; i++) s += huruf[a[i] % huruf.length]; return s;
}
function b64e_(s) { return btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function b64d_(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return decodeURIComponent(escape(atob(s))); }

var MEM = { tables: {}, props: {}, cache: {}, outbox: [] };
function tglJakarta_(d) { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d); }
function hariIniDemo_() {
  try { var o = localStorage.getItem('sigma_demo_today'); if (o && /^\d{4}-\d{2}-\d{2}$/.test(o)) return o; } catch (e) { }
  return tglJakarta_(new Date());
}
var _simpanT = null;
function simpanDemo_() {
  clearTimeout(_simpanT);
  _simpanT = setTimeout(function () {
    try {
      var packed = {}; Object.keys(MEM.tables).forEach(function (t) { var cols = SCHEMA[t]; packed[t] = MEM.tables[t].map(function (r) { return cols.map(function (c) { return r[c]; }); }); });
      localStorage.setItem(DEMO_KEY, JSON.stringify({ t: packed, p: MEM.props, v: 2 }));
    } catch (e) { console.warn('Demo: penyimpanan lokal penuh, perubahan hanya bertahan sampai halaman ditutup.'); }
  }, 300);
}
function muatDemo_() {
  try {
    var raw = localStorage.getItem(DEMO_KEY); if (!raw) return false;
    var o = JSON.parse(raw); if (!o || o.v !== 2) return false;
    Object.keys(SCHEMA).forEach(function (t) { var cols = SCHEMA[t]; MEM.tables[t] = (o.t[t] || []).map(function (a) { var r = {}; cols.forEach(function (c, i) { r[c] = a[i] === undefined || a[i] === null ? '' : a[i]; }); return r; }); });
    MEM.props = o.p || {};
    return true;
  } catch (e) { return false; }
}

var ENV = {
  // tiruan grid spreadsheet untuk mode demo: tab baru 1.000 baris × 26 kolom, bertambah 500 baris bila penuh
  lembar: {
    info: function () {
      var rapi = MEM.props.DEMO_GRID_RAPI === '1', out = Object.keys(SCHEMA).map(function (t) {
        var n = (MEM.tables[t] || []).length, maxB = 1000; while (maxB < n + 1) maxB += 500;
        return { nama: t, baris: n, max_baris: maxB, max_kolom: rapi ? SCHEMA[t].length : 26, kolom_isi: n ? SCHEMA[t].length : 0 };
      });
      out.push({ nama: 'AppConfig', baris: 8, max_baris: 1000, max_kolom: 26, kolom_isi: 3 });
      return out;
    },
    rapikan: function () {
      var info = ENV.lembar.info(), hasil = [];
      info.forEach(function (i) { var sk = SCHEMA[i.nama]; if (sk && i.max_kolom > sk.length) hasil.push({ nama: i.nama, kolom: i.max_kolom - sk.length, sel: (i.max_kolom - sk.length) * i.max_baris }); });
      MEM.props.DEMO_GRID_RAPI = '1'; simpanDemo_();
      return hasil;
    },
    kuota: function () { return { terpakai: 3.2 * 1073741824, batas: 15 * 1073741824 }; }
  },
  // tiruan layanan Google untuk halaman Kesehatan Aplikasi
  sistem: {
    kuotaEmail: function () { return 92; },
    pemicu: function () { return ['pengingatJurnalHarian', 'backupMingguan', 'saatSheetBerubah']; },
    cadangan: function () {
      var d = parseTgl_(hariIniDemo_()); d.setDate(d.getDate() - ((d.getDay() + 7) % 7 || 7));   // Minggu terakhir
      return { terakhir: fmtTgl_(d) + ' 22:04', jumlah: 8 };
    }
  },
  db: {
    all: function (t) { return MEM.tables[t] || (MEM.tables[t] = []); },
    insert: function (t, rows) { var a = ENV.db.all(t); rows.forEach(function (r) { a.push(r); }); simpanDemo_(); },
    update: function (t, key, val, patch) { var r = ENV.db.all(t).filter(function (x) { return String(x[key]) === String(val); })[0]; if (!r) return null; Object.keys(patch).forEach(function (k) { r[k] = patch[k]; }); simpanDemo_(); return r; },
    updateMany: function (t, key, list) { var pos = {}; ENV.db.all(t).forEach(function (r) { pos[String(r[key])] = r; }); list.forEach(function (it) { var r = pos[String(it.id)]; if (r) Object.keys(it.patch).forEach(function (k) { r[k] = it.patch[k]; }); }); simpanDemo_(); },
    remove: function (t, pred) { var a = ENV.db.all(t), keep = a.filter(function (r) { return !pred(r); }), n = a.length - keep.length; MEM.tables[t] = keep; if (n) simpanDemo_(); return n; }
  },
  props: { get: function (k) { return MEM.props[k] || ''; }, set: function (k, v) { MEM.props[k] = String(v); simpanDemo_(); }, del: function (k) { delete MEM.props[k]; simpanDemo_(); } },
  crypto: {
    hashPass: function (p, salt) { var h = String(p); for (var i = 0; i < 20; i++) h = sha256_(h + salt); return h; },
    hmac: function (s) { if (!MEM.props.SESSION_SECRET) MEM.props.SESSION_SECRET = rnd_(48); return sha256_(MEM.props.SESSION_SECRET + '|' + s).slice(0, 43); },
    random: function (n) { return rnd_(n); },
    password: function (n) { var s = rnd_(n || 10); return /\d/.test(s) && /[A-Za-z]/.test(s) ? s : ENV.crypto.password(n); },
    b64url: b64e_, b64urlDecode: b64d_
  },
  cache: {
    get: function (k) { var c = MEM.cache[k]; return c && c.exp > Date.now() ? c.v : null; },
    put: function (k, v, s) { MEM.cache[k] = { v: v, exp: Date.now() + (s || 600) * 1000 }; },
    remove: function (k) { delete MEM.cache[k]; }
  },
  now: function () { return Date.now(); },
  today: hariIniDemo_,
  nowStr: function () {
    var d = new Date(), jam = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hour12: false }).format(d);
    return hariIniDemo_() + ' ' + jam;
  },
  sleep: function () { },
  mail: function (to, subjek) { MEM.outbox.push({ to: to, subjek: subjek, waktu: new Date().toISOString() }); console.info('[Demo] Email ke ' + to + ': ' + subjek); },
  pdf: function () { return null; },   // demo: laporan dibuka sebagai halaman cetak, bukan file Drive
  onJamPengingat: function () { }
};

// =====================================================================
//  DATA CONTOH
// =====================================================================
function seedDemo_() {
  var R = (function (a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })(20261220);
  var pick = function (a) { return a[Math.floor(R() * a.length)]; };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var gauss = function () { return (R() + R() + R() + R() - 2) * 1.7; };
  Object.keys(SCHEMA).forEach(function (t) { MEM.tables[t] = []; });
  MEM.props = { SESSION_SECRET: rnd_(48) };
  var today = hariIniDemo_();
  idxReset_();
  isiDataAwal_();
  // Periode TA demo selalu mencakup hari ini
  var ta = taAktif_();
  var selesai = tambahHari_(today, 12) > ta.tgl_selesai ? tambahHari_(today, 12) : ta.tgl_selesai;
  var mulai = tambahHari_(today, -120) < ta.tgl_mulai ? tambahHari_(today, -120) : ta.tgl_mulai;
  upd_('TahunAjaran', 'ta_id', ta.ta_id, { tgl_selesai: selesai, tgl_mulai: mulai });
  ta = taAktif_();
  var taLama = ins_('TahunAjaran', [{ ta_id: id_('TA'), tahun_ajaran: (Number(ta.tahun_ajaran.slice(0, 4)) - 1) + '/' + ta.tahun_ajaran.slice(0, 4), semester: 'Genap', tgl_mulai: tambahHari_(mulai, -190), tgl_selesai: tambahHari_(mulai, -25), status: 'Arsip' }])[0];
  var set = function (k, v) { upd_('Pengaturan', 'kunci', k, { nilai: v }); };
  // identitas & kop asli sekolah (contoh demo)
  set('nama_sekolah', 'SMPIT Al Istiqomah Global School'); set('alamat', 'Dusun Karanganyar RT 34 RW 10 Desa Duren, Kecamatan Klari,\nKabupaten Karawang');
  set('telepon', '(0267) 000-000'); set('email_sekolah', 'admin@smpit-igs.sch.id'); set('kota_ttd', 'Karawang');
  set('kop_baris1', 'YAYASAN MASJID AL-ISTIQOMAH'); set('kop_baris2', 'Izin Operasional Nomor : 503/2808/11/IPSS/VII/DPMPTSP/2020');
  set('kop_baris3', 'Nomor Pokok Sekolah Nasional (NPSN): 70003629'); set('logo_data', LOGO_DEMO);
  set('nama_kepsek', 'Drs. H. Ahmad Fauzi, M.Pd.'); set('nip_kepsek', '19680514 199403 1 007'); set('hari_sekolah', '1,2,3,4,5,6');

  var kelas = all_('Kelas').slice().sort(urutKelas_), mapelAll = all_('Mapel');
  var M = function (n) { return mapelAll.filter(function (m) { return m.nama_mapel === n; })[0]; };
  var inti = ['Pendidikan Agama Islam', 'PPKn', 'Bahasa Indonesia', 'Matematika', 'IPA', 'IPS', 'Bahasa Inggris', 'Informatika'].map(M);
  var materiNama = {
    'Matematika': { 7: ['Bilangan Bulat', 'Pecahan', 'Bentuk Aljabar', 'PLSV', 'Rasio & Proporsi', 'Geometri Dasar'], 8: ['Pola Bilangan', 'Koordinat Kartesius', 'Relasi & Fungsi', 'Persamaan Garis Lurus', 'SPLDV', 'Teorema Pythagoras'], 9: ['Perpangkatan', 'Persamaan Kuadrat', 'Fungsi Kuadrat', 'Transformasi', 'Kesebangunan', 'Bangun Ruang Sisi Lengkung'] },
    'IPA': { 7: ['Hakikat Sains', 'Zat & Perubahannya', 'Suhu & Kalor', 'Energi', 'Sistem Organisasi Kehidupan'], 8: ['Gerak & Gaya', 'Pesawat Sederhana', 'Sistem Pencernaan', 'Zat Aditif', 'Tekanan Zat'], 9: ['Sistem Reproduksi', 'Pewarisan Sifat', 'Listrik Statis', 'Kemagnetan', 'Bioteknologi'] },
    'Bahasa Indonesia': { 7: ['Teks Deskripsi', 'Teks Narasi', 'Teks Prosedur', 'Teks Laporan Observasi', 'Puisi Rakyat'], 8: ['Teks Berita', 'Teks Iklan', 'Teks Eksposisi', 'Puisi', 'Teks Eksplanasi'], 9: ['Laporan Percobaan', 'Teks Pidato', 'Cerita Pendek', 'Teks Tanggapan', 'Teks Diskusi'] },
    'Bahasa Inggris': { 7: ['Greetings', 'Describing People', 'Daily Activities', 'Things Around Us', 'Simple Present'] },
    'IPS': { 7: ['Keruangan & Interaksi', 'Interaksi Sosial', 'Kegiatan Ekonomi', 'Masa Praaksara', 'Hindu-Buddha'] },
    'Pendidikan Agama Islam': { 7: ['Al-Qur\'an & Hadis', 'Akidah', 'Akhlak', 'Fikih Thaharah', 'Sejarah Islam'] },
    'PPKn': { 7: ['Sejarah Pancasila', 'Norma', 'UUD 1945', 'Keberagaman', 'Gotong Royong'] },
    'Informatika': { 7: ['Berpikir Komputasional', 'TIK', 'Sistem Komputer', 'Jaringan & Internet', 'Algoritma'] }
  };
  var materi = [];
  inti.forEach(function (m) {
    [7, 8, 9].forEach(function (t) {
      var src = materiNama[m.nama_mapel] || {}; var list = src[t] || src[7] || ['Bab 1', 'Bab 2', 'Bab 3', 'Bab 4', 'Bab 5'];
      list.forEach(function (n, i) { materi.push({ materi_id: id_('MTR'), mapel_id: m.mapel_id, tingkat: t, semester: ta.semester, urutan: i + 1, nama_materi: n }); });
    });
  });
  ins_('Materi', materi);

  // Pengguna
  var users = [
    ['Rahma Kurniasih, M.Pd.', 'kurikulum@demo.sch.id', 'KURIKULUM'], ['Siti Aminah, S.Pd.', 'siti.aminah@demo.sch.id', 'GURU'],
    ['Ahmad Fauzi, S.Pd.', 'ahmad.fauzi@demo.sch.id', 'GURU'], ['Nurul Hidayah, M.Pd.', 'nurul@demo.sch.id', 'GURU'],
    ['Budi Santoso, S.Si.', 'budi@demo.sch.id', 'GURU'], ['Dewi Lestari, S.Pd.', 'dewi@demo.sch.id', 'GURU'],
    ['Hendri Gunawan, S.Ag.', 'hendri@demo.sch.id', 'GURU'], ['Fitriani Rahma, S.Pd.', 'fitri@demo.sch.id', 'GURU'],
    ['Rina Marlina, M.Pd.', 'rina@demo.sch.id', 'GURU'], ['Hendra Wijaya, S.Si.', 'hendra@demo.sch.id', 'GURU'],
    ['Yusuf Maulana, S.Kom.', 'yusuf@demo.sch.id', 'GURU'], ['Laila Khairunnisa, S.Pd.', 'laila@demo.sch.id', 'GURU']
  ].map(function (u, i) {
    return { user_id: id_('USR'), nama: u[0], email: u[1], nip: i < 6 ? '1985' + String(1000000000000 + i * 7919).slice(1) : '', no_wa: '6281234' + String(500000 + i * 37), peran: u[2], status: i === 9 ? 'Nonaktif' : 'Aktif', ditinjau: i === 11 ? '' : '1', minta_reset: i === 8 ? '1' : '', dibuat_pada: tambahHari_(today, -200 + i) + ' 08:15', login_terakhir: tambahHari_(today, -(i % 4)) + ' 07:' + (10 + i) };
  });
  ins_('Users', users);
  users.forEach(function (u) { simpanSandi_(u.user_id, 'demo1234'); });
  var U = function (email) { return users.filter(function (u) { return u.email === email; })[0].user_id; };
  var siti = U('siti.aminah@demo.sch.id');
  kelas.forEach(function (k, i) { upd_('Kelas', 'kelas_id', k.kelas_id, { wali_user_id: users[2 + (i % 10)].user_id }); });
  upd_('Kelas', 'kelas_id', kelas[0].kelas_id, { wali_user_id: siti });

  // Siswa (±314)
  var depanL = ['Ahmad', 'Muhammad', 'Rizky', 'Fajar', 'Dimas', 'Bagas', 'Hafizh', 'Kevin', 'Raka', 'Umar', 'Yusuf', 'Tariq', 'Ilham', 'Rafi', 'Farhan', 'Gilang', 'Arya', 'Naufal', 'Zaki', 'Haikal', 'Daffa', 'Alif', 'Bima', 'Fikri'];
  var depanP = ['Aisyah', 'Nadia', 'Citra', 'Eka', 'Gita', 'Intan', 'Jihan', 'Laila', 'Nabila', 'Putri', 'Qoriatul', 'Siti', 'Vina', 'Zahra', 'Hana', 'Fatimah', 'Salsabila', 'Khansa', 'Alya', 'Najwa', 'Tsabita', 'Kirana', 'Annisa', 'Rania'];
  var belakang = ['Pratama', 'Hidayah', 'Nugroho', 'Lestari', 'Saputra', 'Ramadhani', 'Maulana', 'Maharani', 'Al-Farizi', 'Permata', 'Aulia', 'Wijaya', 'Khairunnisa', 'Hakim', 'Azzahra', 'Putra', 'Husna', 'Hasanah', 'Ramadhan', 'Anjani', 'Ibrahim', 'Salsabila', 'Fauzan', 'Rahmawati', 'Setiawan', 'Syahputra'];
  var dipakai = {}, siswa = [], nis = 1;
  kelas.forEach(function (k, ki) {
    var n = ki < 2 ? 27 : 26;
    for (var i = 0; i < n; i++) {
      var p = R() < 0.5, nama;
      do { nama = pick(p ? depanP : depanL) + ' ' + pick(belakang); } while (dipakai[nama]);
      dipakai[nama] = 1;
      var angkatan = 2026 - (Number(k.tingkat) - 7);
      siswa.push({ siswa_id: id_('SSW'), nis: String(angkatan) + ('0' + k.tingkat).slice(-1) + ('00' + (nis++)).slice(-3), nisn: '00' + Math.floor(80000000 + R() * 19999999), nama: nama, jk: p ? 'P' : 'L', kelas_id: k.kelas_id, nama_ortu: (p ? 'Bpk. ' : 'Bpk. ') + pick(depanL) + ' ' + pick(belakang), wa_ortu: R() < 0.94 ? '628' + Math.floor(1100000000 + R() * 899999999) : '', status: 'Aktif' });
    }
  });
  ins_('Siswa', siswa);
  var kemampuan = {}; siswa.forEach(function (s) { kemampuan[s.siswa_id] = clamp(82 + gauss() * 4.5, 62, 98); });

  // Penugasan & jadwal
  var guruMapel = {
    'Matematika': [siti, U('ahmad.fauzi@demo.sch.id'), U('ahmad.fauzi@demo.sch.id')], 'IPA': [U('budi@demo.sch.id'), U('budi@demo.sch.id'), U('hendra@demo.sch.id')],
    'Bahasa Indonesia': [U('nurul@demo.sch.id'), U('rina@demo.sch.id'), U('rina@demo.sch.id')], 'Bahasa Inggris': [U('dewi@demo.sch.id'), U('fitri@demo.sch.id'), U('fitri@demo.sch.id')],
    'IPS': [U('laila@demo.sch.id'), U('laila@demo.sch.id'), U('laila@demo.sch.id')], 'Pendidikan Agama Islam': [U('hendri@demo.sch.id'), U('hendri@demo.sch.id'), U('hendri@demo.sch.id')],
    'PPKn': [U('kurikulum@demo.sch.id'), U('nurul@demo.sch.id'), U('nurul@demo.sch.id')], 'Informatika': [U('yusuf@demo.sch.id'), U('yusuf@demo.sch.id'), U('yusuf@demo.sch.id')]
  };
  var png = [], jadwal = [], slot = {};
  inti.forEach(function (m) {
    kelas.forEach(function (k) {
      var uid = guruMapel[m.nama_mapel][Number(k.tingkat) - 7];
      if (m.nama_mapel === 'Matematika' && k.nama_kelas === '8A') uid = siti;
      if (m.nama_mapel === 'Matematika' && k.nama_kelas === '8B') uid = siti;
      if (m.nama_mapel === 'Matematika' && (k.nama_kelas === '7C' || k.nama_kelas === '7D')) uid = U('ahmad.fauzi@demo.sch.id');
      png.push({ penugasan_id: id_('PNG'), user_id: uid, mapel_id: m.mapel_id, kelas_id: k.kelas_id, ta_id: ta.ta_id });
      png.push({ penugasan_id: id_('PNG'), user_id: uid, mapel_id: m.mapel_id, kelas_id: k.kelas_id, ta_id: taLama.ta_id });
      var hari, jam, guard = 0;
      do { hari = 1 + Math.floor(R() * 6); jam = ['1-2', '3-4', '5-6', '7-8'][Math.floor(R() * 4)]; guard++; } while ((slot[uid + hari + jam] || slot[k.kelas_id + hari + jam]) && guard < 50);
      slot[uid + hari + jam] = slot[k.kelas_id + hari + jam] = 1;
      jadwal.push({ jadwal_id: id_('JDW'), user_id: uid, hari: hari, jam_ke: jam, kelas_id: k.kelas_id, mapel_id: m.mapel_id, ta_id: ta.ta_id });
    });
  });
  // Jadwal Bu Siti: setiap hari sekolah ada kelas (agar demo terasa hidup)
  var matId = M('Matematika').mapel_id, kSiti = kelas.filter(function (k) { return ['7A', '7B', '8A', '8B'].indexOf(k.nama_kelas) >= 0; });
  jadwal = jadwal.filter(function (j) { return j.user_id !== siti; });
  [[1, '1-2', 0], [1, '3-4', 1], [1, '7-8', 2], [2, '1-2', 1], [2, '3-4', 0], [2, '7-8', 3], [3, '3-4', 2], [3, '5-6', 3], [4, '1-2', 0], [4, '5-6', 1], [5, '1-2', 2], [5, '3-4', 3], [6, '1-2', 0], [6, '3-4', 2]].forEach(function (x) {
    jadwal.push({ jadwal_id: id_('JDW'), user_id: siti, hari: x[0], jam_ke: x[1], kelas_id: kSiti[x[2]].kelas_id, mapel_id: matId, ta_id: ta.ta_id });
  });
  ins_('Penugasan', png); ins_('Jadwal', jadwal);
  ins_('Bobot', [{ bobot_id: id_('BBT'), user_id: siti, mapel_id: matId, ta_id: ta.ta_id, b_tugas: 20, b_uh: 25, b_uts: 20, b_uas: 25, b_hadir: 10 }]);

  // Penilaian, nilai, kehadiran
  var hariSekolahDemo = function (t) { return weekday_(t) <= 6; };
  var penilaian = [], nilai = [], hadir = [];
  var jenisUrut = ['TUGAS', 'UH', 'TUGAS', 'UH', 'UTS', 'TUGAS', 'UH', 'UH'];
  png.filter(function (p) { return p.ta_id === ta.ta_id; }).forEach(function (p) {
    var k = by_('Kelas', 'kelas_id', p.kelas_id), isSiti = p.user_id === siti, n = isSiti ? 7 : (Number(k.tingkat) === 8 ? 4 : 5);
    var mats = materi.filter(function (m) { return m.mapel_id === p.mapel_id && String(m.tingkat) === String(k.tingkat); });
    var sw = siswaKelas_(p.kelas_id), kes = (R() - 0.5) * 6;
    for (var i = 0; i < n; i++) {
      var tgl = tambahHari_(today, -(n - i) * 9 - Math.floor(R() * 3)); while (!hariSekolahDemo(tgl)) tgl = tambahHari_(tgl, -1);
      var mat = mats[Math.min(Math.floor(i * mats.length / n), mats.length - 1)];
      var jenis = jenisUrut[i];
      var pid = id_('PNL');
      penilaian.push({ penilaian_id: pid, tanggal: tgl, pertemuan_ke: i + 1, jenis: jenis, judul: (jenis === 'UH' ? 'UH ' : jenis === 'TUGAS' ? 'Tugas ' : '') + (jenis === 'UTS' ? 'Penilaian Tengah Semester' : mat.nama_materi), materi_id: jenis === 'UTS' ? '' : mat.materi_id, mapel_id: p.mapel_id, kelas_id: p.kelas_id, user_id: p.user_id, ta_id: ta.ta_id, dibuat_pada: tgl + ' 10:00' });
      sw.forEach(function (s, si) {
        var tren = (si % 5 === 0 ? 2.2 : si % 7 === 3 ? -2.4 : 0.4) * i;
        if (i === n - 1 && jenis !== 'UTS' && R() < 0.05) return;   // sebagian nilai terakhir belum diisi
        var v = Math.round(clamp(kemampuan[s.siswa_id] + kes + gauss() * 3.5 + tren - (mat.urutan === 1 ? 4 : 0), 45, 100));
        var rem = '', tr = '';
        if (v < 75 && isSiti && R() < 0.6) { rem = Math.round(clamp(v + 8 + R() * 14, 60, 95)); tr = tambahHari_(tgl, 5); }
        nilai.push({ nilai_id: id_('NIL'), penilaian_id: pid, siswa_id: s.siswa_id, nilai_awal: v, nilai_remedial: rem, tgl_remedial: tr, catatan: isSiti && i === n - 1 ? (v < 75 ? 'Perlu latihan soal tambahan' : v > 90 ? 'Sangat baik' : '') : '', diubah_pada: tgl + ' 10:30' });
      });
      if (isSiti || Number(k.tingkat) === 7) {
        sw.forEach(function (s) { var r = R(); hadir.push({ hadir_id: id_('HDR'), tanggal: tgl, pertemuan_ke: i + 1, kelas_id: p.kelas_id, mapel_id: p.mapel_id, user_id: p.user_id, siswa_id: s.siswa_id, status: r < 0.93 ? 'H' : r < 0.96 ? 'S' : r < 0.985 ? 'I' : 'A', keterangan: '', ta_id: ta.ta_id }); });
      }
    }
    // UAS untuk sebagian kelas tingkat 9 agar ada contoh nilai lengkap/final
    if (Number(k.tingkat) === 9 && p.mapel_id !== matId) {
      var tu = tambahHari_(today, -3); while (!hariSekolahDemo(tu)) tu = tambahHari_(tu, -1);
      var uid2 = id_('PNL');
      penilaian.push({ penilaian_id: uid2, tanggal: tu, pertemuan_ke: n + 1, jenis: 'UAS', judul: 'Penilaian Akhir Semester', materi_id: '', mapel_id: p.mapel_id, kelas_id: p.kelas_id, user_id: p.user_id, ta_id: ta.ta_id, dibuat_pada: tu + ' 10:00' });
      sw.forEach(function (s) { nilai.push({ nilai_id: id_('NIL'), penilaian_id: uid2, siswa_id: s.siswa_id, nilai_awal: Math.round(clamp(kemampuan[s.siswa_id] + gauss() * 4, 50, 100)), nilai_remedial: '', tgl_remedial: '', catatan: '', diubah_pada: tu + ' 11:00' }); });
      sw.forEach(function (s) { hadir.push({ hadir_id: id_('HDR'), tanggal: tu, pertemuan_ke: n + 1, kelas_id: p.kelas_id, mapel_id: p.mapel_id, user_id: p.user_id, siswa_id: s.siswa_id, status: R() < 0.95 ? 'H' : 'S', keterangan: '', ta_id: ta.ta_id }); });
    }
  });
  ins_('Penilaian', penilaian); ins_('Nilai', nilai); ins_('Kehadiran', hadir);

  // Finalisasi contoh (beberapa mapel kelas 9) lewat logika inti agar snapshot konsisten
  var ctxAdmin = function (uid) { return { user: by_('Users', 'user_id', uid) }; };
  png.filter(function (p) { var k = by_('Kelas', 'kelas_id', p.kelas_id); return p.ta_id === ta.ta_id && Number(k.tingkat) === 9 && ['IPS', 'Pendidikan Agama Islam', 'Informatika'].indexOf(namaMapel_(p.mapel_id)) >= 0; })
    .forEach(function (p) {
      // bobot difinalisasi dulu (syarat finalisasi nilai akhir)
      try { if (!bobotFinal_(p.user_id, p.mapel_id, ta.ta_id)) apiBobotFinal_(ctxAdmin(p.user_id), { mapel_id: p.mapel_id }); } catch (e) { }
      try { apiFinalisasi_(ctxAdmin(p.user_id), { kelas_id: p.kelas_id, mapel_id: p.mapel_id, mode: 'AKHIR' }); } catch (e) { }
    });
  // Pengajuan perubahan contoh
  var byU = {}, finals = [];
  all_('StatusFinal').forEach(function (f) { if (f.jenis === 'NILAI_AKHIR') (byU[f.user_id] = byU[f.user_id] || []).push(f); });
  for (var rr = 0; rr < 12 && finals.length < 6; rr++) Object.keys(byU).forEach(function (k) { if (byU[k][rr] && finals.length < 6) finals.push(byU[k][rr]); });
  var alasan = ['Kesalahan input nilai UAS untuk 3 siswa karena tertukar baris saat menyalin rekap.', 'Siswa telah menyelesaikan remedial susulan dan memenuhi KKM.', 'Penambahan nilai praktik yang belum terakumulasi di sistem.', 'Perbaikan nilai lisan setelah verifikasi ulang rekaman penilaian.', 'Penyesuaian nilai hafalan yang baru diselesaikan siswa susulan.', 'Permintaan perubahan nilai tanpa melampirkan bukti daftar hadir.'];
  var stat = ['Menunggu', 'Menunggu', 'Menunggu', 'Disetujui', 'Disetujui', 'Ditolak'];
  ins_('PengajuanPerubahan', finals.slice(0, 6).map(function (f, i) {
    return { pengajuan_id: id_('PGJ'), final_id: f.final_id, user_id: f.user_id, alasan: alasan[i], status: stat[i], diproses_oleh: i >= 3 ? U('kurikulum@demo.sch.id') : '', tgl_diajukan: tambahHari_(today, -i - 1) + ' 09:' + (10 + i), tgl_diproses: i >= 3 ? tambahHari_(today, -i) + ' 13:00' : '', catatan_proses: i === 5 ? 'Lampirkan bukti daftar hadir dan rubrik.' : '' };
  }));
  finals.slice(3, 5).forEach(function (f) { upd_('StatusFinal', 'final_id', f.final_id, { status: 'Dibuka' }); });

  // ---------- Agenda Kelas contoh: jadwal 7A penuh satu minggu (semua mapel) ----------
  var k7a = kelas[0], intiAgenda = ['Pendidikan Agama Islam', 'PPKn', 'Bahasa Indonesia', 'IPA', 'IPS', 'Bahasa Inggris', 'Informatika'];
  del_('Jadwal', function (j) { return j.kelas_id === k7a.kelas_id && j.user_id !== siti; });
  var terpakai7a = {}; all_('Jadwal').forEach(function (j) { if (j.kelas_id === k7a.kelas_id) terpakai7a[j.hari + '|' + j.jam_ke] = 1; });
  var urutMapel7a = [0, 2, 3, 5, 1, 4, 6, 2, 0, 3, 4, 5, 6, 1, 2, 3, 4, 5, 6, 0], ki = 0, jdw7a = [];
  [1, 2, 3, 4, 5, 6].forEach(function (h) {
    ['1-2', '3-4', '5-6', '7-8'].forEach(function (jm) {
      if (terpakai7a[h + '|' + jm] || ki >= urutMapel7a.length || (h === 6 && jm === '7-8')) return;
      var mp = M(intiAgenda[urutMapel7a[ki++]]);
      jdw7a.push({ jadwal_id: id_('JDW'), user_id: pengampu_(k7a.kelas_id, mp.mapel_id, ta.ta_id), hari: h, jam_ke: jm, kelas_id: k7a.kelas_id, mapel_id: mp.mapel_id, ta_id: ta.ta_id });
    });
  });
  ins_('Jadwal', jdw7a);

  // Jurnal Bu Siti (beberapa hari sengaja dikosongkan)
  var jurnal = [];
  for (var dd = 45; dd >= 1; dd--) {
    var t = tambahHari_(today, -dd);
    if (!hariSekolah_(t) || t < ta.tgl_mulai) continue;
    if (dd === 6 || dd === 13) continue;
    jadwalHari_(siti, t, ta.ta_id).forEach(function (j) {
      var mats = materi.filter(function (m) { return m.mapel_id === matId && String(m.tingkat) === String(by_('Kelas', 'kelas_id', j.kelas_id).tingkat); });
      var mt = mats[Math.min(Math.floor((45 - dd) / 8), mats.length - 1)];
      jurnal.push({ jurnal_id: id_('JRN'), grup_id: id_('GRP'), tanggal: t, user_id: siti, kelas_id: j.kelas_id, mapel_id: matId, jam_ke: j.jam_ke, materi: mt.nama_materi, tujuan: 'Peserta didik mampu memahami dan menerapkan konsep ' + mt.nama_materi.toLowerCase() + '.', kegiatan: '1. Pendahuluan: salam, doa, apersepsi.\n2. Inti: diskusi kelompok dan latihan terbimbing.\n3. Penutup: refleksi dan tugas.', metode: pick(['Diskusi Kelompok', 'Ceramah & Tanya Jawab', 'Problem Based Learning', 'Latihan Terbimbing']), tidak_hadir: R() < 0.3 ? pick(siswaKelas_(j.kelas_id)).nama + ' (Sakit)' : '-', kendala: R() < 0.3 ? 'Beberapa siswa masih kesulitan operasi dasar.' : '', tindak_lanjut: R() < 0.3 ? 'Klinik matematika 15 menit setelah pelajaran.' : '', ta_id: ta.ta_id, dibuat_pada: t + ' 14:00' });
    });
  }
  users.filter(function (u) { return u.user_id !== siti && u.status === 'Aktif'; }).forEach(function (u, ui) {
    for (var d2 = 40; d2 >= 0; d2--) {
      var t2 = tambahHari_(today, -d2);
      if (!hariSekolah_(t2) || (d2 === 0 && ui % 3 === 0) || R() < 0.08) continue;
      jadwalHari_(u.user_id, t2, ta.ta_id).forEach(function (j) {
        if (j.kelas_id === k7a.kelas_id) return;   // 7A diisi lengkap di bawah (contoh Agenda Kelas)
        jurnal.push({ jurnal_id: id_('JRN'), grup_id: id_('GRP'), tanggal: t2, user_id: u.user_id, kelas_id: j.kelas_id, mapel_id: j.mapel_id, jam_ke: j.jam_ke, materi: 'Materi ' + namaMapel_(j.mapel_id), tujuan: 'Memahami materi pembelajaran.', kegiatan: 'Pendahuluan, kegiatan inti, penutup.', metode: 'Diskusi', tidak_hadir: '-', kendala: '', tindak_lanjut: '', ta_id: ta.ta_id, dibuat_pada: t2 + ' 14:00' });
      });
    }
  });
  // Jurnal 7A semua guru selain Bu Siti, 45 hari terakhir (sesekali terlewat → tampil "Belum diisi" di agenda)
  var sw7aAg = siswaKelas_(k7a.kelas_id), metodeAg = ['Diskusi kelompok', 'Ceramah interaktif', 'Praktik', 'Tanya jawab', 'Presentasi'];
  for (var da = 45; da >= 0; da--) {
    var ta7 = tambahHari_(today, -da);
    if (!hariSekolah_(ta7) || ta7 < ta.tgl_mulai) continue;
    jdw7a.filter(function (j) { return String(j.hari) === String(weekday_(ta7)); }).forEach(function (j, ji) {
      if (R() < 0.06 || (da === 0 && ji > 0)) return;
      var mats = materi.filter(function (m) { return m.mapel_id === j.mapel_id && String(m.tingkat) === '7'; });
      var mt = mats.length ? mats[Math.min(Math.floor((45 - da) / 9), mats.length - 1)].nama_materi : 'Materi ' + namaMapel_(j.mapel_id);
      var th = '';
      if (R() < 0.22) { var sx = sw7aAg[Math.floor(R() * sw7aAg.length)]; th = sx.nama + ' (' + ['S', 'I', 'A', 'S'][Math.floor(R() * 4)] + ')'; }
      jurnal.push({ jurnal_id: id_('JRN'), grup_id: id_('GRP'), tanggal: ta7, user_id: j.user_id, kelas_id: j.kelas_id, mapel_id: j.mapel_id, jam_ke: j.jam_ke, materi: mt,
        tujuan: 'Peserta didik memahami ' + mt.toLowerCase() + '.', kegiatan: 'Pendahuluan, kegiatan inti, penutup.', metode: metodeAg[Math.floor(R() * metodeAg.length)], tidak_hadir: th || '-', kendala: '', tindak_lanjut: '', ta_id: ta.ta_id, dibuat_pada: ta7 + ' ' + (10 + ji) + ':15' });
    });
  }
  ins_('Jurnal', jurnal);
  // Tanda tangan contoh (goresan acak); dua guru sengaja belum membuat tanda tangan
  var ttdDemo = [];
  uniq_(jdw7a.map(function (j) { return j.user_id; }).concat([siti])).forEach(function (uid, ui) {
    if (ui === 2 || ui === 5) return;
    var x = 14, y = 44, pth = 'M' + x + ' ' + y;
    for (var g = 0; g < 7; g++) { var nx = x + 18 + R() * 16, c1 = (y - 30 - R() * 14).toFixed(1), c2 = (y + 10 + R() * 12).toFixed(1); pth += ' C' + (x + 6).toFixed(1) + ' ' + c1 + ' ' + (nx - 4).toFixed(1) + ' ' + c2 + ' ' + nx.toFixed(1) + ' ' + (y - 4 + R() * 8).toFixed(1); x = nx; }
    pth += ' M' + (12 + R() * 10).toFixed(1) + ' ' + (58 + R() * 4).toFixed(1) + ' Q' + (x / 2).toFixed(1) + ' ' + (50 + R() * 6).toFixed(1) + ' ' + (x + 6).toFixed(1) + ' ' + (54 + R() * 4).toFixed(1);
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + Math.ceil(x + 16) + ' 70"><path d="' + pth + '" fill="none" stroke="#1d2a55" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    ttdDemo.push({ user_id: uid, gambar: 'data:image/svg+xml;utf8,' + encodeURIComponent(svg), diubah_pada: today + ' 07:00' });
  });
  ins_('TandaTangan', ttdDemo);
  // contoh data yang belum lengkap, agar kartu "Kelengkapan Data" di Dashboard Kurikulum punya temuan
  var uNama = function (n) { return all_('Users').filter(function (u) { return u.nama === n; })[0]; };
  var rinaU = uNama('Rina Marlina, M.Pd.'); if (rinaU) upd_('Users', 'user_id', rinaU.user_id, { no_wa: '' });
  var ahmadU = uNama('Ahmad Fauzi, S.Pd.');
  if (ahmadU) {
    var pAhmad = all_('Penugasan').filter(function (p) { return p.user_id === ahmadU.user_id && p.ta_id === ta.ta_id; }).pop();
    if (pAhmad) del_('Jadwal', function (j) { return j.user_id === ahmadU.user_id && j.kelas_id === pAhmad.kelas_id && j.mapel_id === pAhmad.mapel_id; });
  }

  // KKM contoh: Matematika berbeda per tingkat, agar kartu KKM di Dashboard Kurikulum punya contoh
  var mtk = all_('Mapel').filter(function (m) { return /matematika/i.test(m.nama_mapel); })[0];
  if (mtk) upd_('Mapel', 'mapel_id', mtk.mapel_id, { kkm_7: 75, kkm_8: 76, kkm_9: 78 });
  // Catatan kecepatan contoh 14 hari terakhir (untuk halaman Kesehatan Aplikasi)
  var guruAktif = all_('Users').filter(function (u) { return u.status === 'Aktif'; }), perf = [];
  var AKSI_CONTOH = [['nilai.lembar', 0.8], ['nilai.simpan', 1.6], ['hadir.lembar', 0.7], ['hadir.simpan', 1.3], ['jurnal.bulan', 0.9], ['jurnal.simpan', 1.4],
    ['dash.guru', 1.1], ['rekap.data', 2.6], ['laporan.buat', 2.2], ['progress.data', 1.2], ['boot', 1.5], ['agenda.data', 0.9], ['dash.kurikulum', 1.9]];
  for (var hp = 13; hp >= 0; hp--) {
    var tg = tambahHari_(today, -hp), dw = parseTgl_(tg).getDay();
    if (dw === 0 || dw === 6) continue;
    guruAktif.forEach(function (u) {
      if (R() < 0.25) return;
      var jamM = {}, aksiM = {}, n = 0, ms = 0, maks = 0, gagal = 0, ulang = 0;
      var sesi = 6 + Math.floor(R() * 18);
      for (var q = 0; q < sesi; q++) {
        var a = AKSI_CONTOH[Math.floor(R() * AKSI_CONTOH.length)], j = R() < 0.35 ? 7 : 6 + Math.floor(R() * 11);
        var dur = Math.round(clamp(a[1] * (0.7 + R() * 0.6) * (j === 7 ? 1.45 : j === 13 ? 1.2 : 1), 0.3, 6) * 1000), g = R() < 0.003 ? 1 : 0;
        var jk = ('0' + j).slice(-2), x = aksiM[a[0]] = aksiM[a[0]] || [0, 0, 0, 0], y = jamM[jk] = jamM[jk] || [0, 0];
        x[0]++; x[1] += dur; x[2] = Math.max(x[2], dur); x[3] += g; y[0]++; y[1] += dur;
        n++; ms += dur; maks = Math.max(maks, dur); gagal += g; if (R() < 0.002) ulang++;
      }
      perf.push({ perf_id: id_('PRF'), tanggal: tg, dikirim_pada: tg + ' 15:' + ('0' + Math.floor(R() * 60)).slice(-2), user_id: u.user_id, peran: u.peran, perangkat: R() < 0.55 ? 'HP' : 'Laptop',
        versi_web: VERSI_SIGMA, jumlah: n, total_ms: ms, maks_ms: maks, gagal: gagal, coba_ulang: ulang, per_jam: JSON.stringify(jamM), per_aksi: JSON.stringify(aksiM) });
    });
  }
  ins_('Performa', perf);

  // Riwayat laporan contoh (7A)
  var lap = [];
  siswaKelas_(kSiti[0].kelas_id).slice(0, 18).forEach(function (s, i) { lap.push({ laporan_id: id_('LPR'), siswa_id: s.siswa_id, user_id: siti, mapel_id: matId, ta_id: ta.ta_id, file_id: '', url: '', dibuat_pada: tambahHari_(today, -(i % 9)) + ' 13:2' + (i % 10), dikirim_wa_pada: i < 15 ? tambahHari_(today, -(i % 9)) + ' 13:3' + (i % 10) : '' }); });
  ins_('RiwayatLaporan', lap);

  // Log contoh
  var logs = [
    [U('ahmad.fauzi@demo.sch.id'), 'Ahmad Fauzi, S.Pd.', 'Perubahan Nilai', 'Nilai UTS Matematika 7C', 'Siswa: ' + siswaKelas_(kelas[2].kelas_id)[3].nama, '72', '84'],
    [U('nurul@demo.sch.id'), 'Nurul Hidayah, M.Pd.', 'Finalisasi', 'Finalisasi Nilai Akhir Bahasa Indonesia 7A', taLabel_(ta), 'Draft', 'Final'],
    [U('kurikulum@demo.sch.id'), 'Rahma Kurniasih, M.Pd.', 'Akun Guru', 'Mengubah wali kelas 8C', '', 'Guru Mapel', 'Wali Kelas 8C'],
    [U('dewi@demo.sch.id'), 'Dewi Lestari, S.Pd.', 'Perubahan Nilai', 'Nilai Tugas Bahasa Inggris 7B', 'Siswa: ' + siswaKelas_(kelas[1].kelas_id)[5].nama, '68', '78'],
    [U('kurikulum@demo.sch.id'), 'Rahma Kurniasih, M.Pd.', 'Akun Guru', 'Mengubah status akun Hendra Wijaya, S.Si.', 'hendra@demo.sch.id', 'Aktif', 'Nonaktif']
  ];
  ins_('LogAktivitas', logs.map(function (l, i) { return { log_id: id_('LOG'), waktu: tambahHari_(today, -i) + ' ' + (9 + i) + ':1' + i, user_id: l[0], nama_user: l[1], kategori: l[2], aksi: l[3], data: l[4], nilai_lama: l[5], nilai_baru: l[6] }; }));
  idxReset_();
  simpanDemo_();
}

// =====================================================================
//  ANTARMUKA UNTUK FRONTEND
// =====================================================================
var SigmaDemo = {
  aktif: true,
  akun: [{ label: 'Guru (Bu Siti Aminah)', email: 'siti.aminah@demo.sch.id', password: 'demo1234' }, { label: 'Kurikulum (Bu Rahma)', email: 'kurikulum@demo.sch.id', password: 'demo1234' }],
  siapkan: function () { if (!muatDemo_()) seedDemo_(); },
  reset: function () { try { localStorage.removeItem(DEMO_KEY); } catch (e) { } seedDemo_(); },
  outbox: function () { return MEM.outbox; },
  handle: function (req) {
    return new Promise(function (resolve) {
      setTimeout(function () {
        var res;
        try { res = handleRequest_(JSON.parse(JSON.stringify(req))); }
        catch (e) { console.error(e); res = fail_('Terjadi kesalahan (demo): ' + e.message); }
        resolve(JSON.parse(JSON.stringify(res)));
      }, 120 + Math.random() * 180);
    });
  }
};

// =====================================================================
//  SIGMA ISTIQOMAH — INTI LOGIKA BISNIS
//  Bagian ini dipakai bersama oleh Kode.gs (Google Apps Script) dan
//  Mode Demo di browser. Semua akses data lewat objek ENV yang
//  disediakan adaptor (ENV.db, ENV.props, ENV.crypto, ENV.mail, ENV.pdf).
// =====================================================================

var SESI_JAM = 8;                       // masa berlaku sesi login (jam)
var HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
var BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
var JENIS_NILAI = { TUGAS: 'Tugas', UH: 'Ulangan Harian', UTS: 'UTS', UAS: 'UAS' };
var BOBOT_DEFAULT = { b_tugas: 20, b_uh: 30, b_uts: 20, b_uas: 25, b_hadir: 5 };

// ---------- Skema tabel (nama sheet → kolom) ----------
var SCHEMA = {
  Pengaturan: ['kunci', 'nilai'],
  TahunAjaran: ['ta_id', 'tahun_ajaran', 'semester', 'tgl_mulai', 'tgl_selesai', 'status'],
  HariLibur: ['libur_id', 'tanggal', 'keterangan'],
  Users: ['user_id', 'nama', 'email', 'nip', 'no_wa', 'peran', 'status', 'ditinjau', 'minta_reset', 'dibuat_pada', 'login_terakhir'],
  Kelas: ['kelas_id', 'nama_kelas', 'tingkat', 'wali_user_id'],
  Siswa: ['siswa_id', 'nis', 'nisn', 'nama', 'jk', 'kelas_id', 'nama_ortu', 'wa_ortu', 'status'],
  // kkm = KKM bawaan semua tingkat; kkm_7/8/9 (boleh kosong) = KKM khusus tingkat tersebut
  Mapel: ['mapel_id', 'nama_mapel', 'kkm', 'urutan', 'kkm_7', 'kkm_8', 'kkm_9'],
  Materi: ['materi_id', 'mapel_id', 'tingkat', 'semester', 'urutan', 'nama_materi'],
  Penugasan: ['penugasan_id', 'user_id', 'mapel_id', 'kelas_id', 'ta_id'],
  Jadwal: ['jadwal_id', 'user_id', 'hari', 'jam_ke', 'kelas_id', 'mapel_id', 'ta_id'],
  Bobot: ['bobot_id', 'user_id', 'mapel_id', 'ta_id', 'b_tugas', 'b_uh', 'b_uts', 'b_uas', 'b_hadir'],
  Penilaian: ['penilaian_id', 'tanggal', 'pertemuan_ke', 'jenis', 'judul', 'materi_id', 'mapel_id', 'kelas_id', 'user_id', 'ta_id', 'dibuat_pada'],
  Nilai: ['nilai_id', 'penilaian_id', 'siswa_id', 'nilai_awal', 'nilai_remedial', 'tgl_remedial', 'catatan', 'diubah_pada'],
  Kehadiran: ['hadir_id', 'tanggal', 'pertemuan_ke', 'kelas_id', 'mapel_id', 'user_id', 'siswa_id', 'status', 'keterangan', 'ta_id'],
  Jurnal: ['jurnal_id', 'grup_id', 'tanggal', 'user_id', 'kelas_id', 'mapel_id', 'jam_ke', 'materi', 'tujuan', 'kegiatan', 'metode', 'tidak_hadir', 'kendala', 'tindak_lanjut', 'ta_id', 'dibuat_pada'],
  CatatanGuru: ['catatan_id', 'siswa_id', 'user_id', 'mapel_id', 'ta_id', 'tanggal', 'isi'],
  DeskripsiRapor: ['desk_id', 'siswa_id', 'mapel_id', 'ta_id', 'mode', 'isi', 'diubah_pada'],
  TemplateDeskripsi: ['template_id', 'nilai_min', 'nilai_maks', 'kalimat'],
  StatusFinal: ['final_id', 'user_id', 'mapel_id', 'kelas_id', 'ta_id', 'jenis', 'periode', 'status', 'tgl_final', 'file_url'],
  PengajuanPerubahan: ['pengajuan_id', 'final_id', 'user_id', 'alasan', 'status', 'diproses_oleh', 'tgl_diajukan', 'tgl_diproses', 'catatan_proses'],
  SnapshotNilai: ['snapshot_id', 'final_id', 'siswa_id', 'rata_tugas', 'rata_uh', 'nilai_uts', 'nilai_uas', 'persen_hadir', 'nilai_akhir', 'predikat', 'status', 'deskripsi', 'dibuat_pada', 'nilai_perbaikan', 'nilai_rapor'],
  RiwayatLaporan: ['laporan_id', 'siswa_id', 'user_id', 'mapel_id', 'ta_id', 'file_id', 'url', 'dibuat_pada', 'dikirim_wa_pada'],
  LogAktivitas: ['log_id', 'waktu', 'user_id', 'nama_user', 'kategori', 'aksi', 'data', 'nilai_lama', 'nilai_baru'],
  // Riwayat anggota kelas per semester (dicatat saat semester berganti / kenaikan kelas) agar arsip tetap menampilkan siswa yang benar
  AnggotaKelas: ['anggota_id', 'ta_id', 'siswa_id', 'kelas_id'],
  // Tanda tangan guru (gambar PNG kecil) untuk Agenda Kelas — dibuat sekali di Profil Saya
  TandaTangan: ['user_id', 'gambar', 'diubah_pada'],
  FotoProfil: ['user_id', 'gambar', 'kecil', 'diubah_pada'],
  // Catatan kapan kurikulum mengingatkan guru lewat WhatsApp soal jurnal yang belum diisi
  PengingatJurnal: ['pengingat_id', 'user_id', 'jumlah_sesi', 'dikirim_oleh', 'dikirim_pada'],
  // Ringkasan kecepatan dari perangkat pengguna (untuk halaman Kesehatan Aplikasi) — hanya lamanya, bukan isi data
  Performa: ['perf_id', 'tanggal', 'dikirim_pada', 'user_id', 'peran', 'perangkat', 'versi_web', 'jumlah', 'total_ms', 'maks_ms', 'gagal', 'coba_ulang', 'per_jam', 'per_aksi']
};

// Versi kode. Harus sama dengan VERSI_WEB di web/js/api.js (dicek saat build) — dipakai untuk mendeteksi
// pembaruan yang baru terpasang sebagian (mis. Kode.gs sudah, deployment belum diperbarui).
var VERSI_SIGMA = '2026.12.24.2';

// Pengaturan bawaan (Kelas C — aman ditampilkan)
var PENGATURAN_DEFAULT = {
  nama_sekolah: 'SMP Islam Istiqomah',
  alamat: 'Jl. Pendidikan No. 1',
  telepon: '',
  email_sekolah: '',
  kop_baris1: 'YAYASAN PENDIDIKAN ISLAM ISTIQOMAH',
  kop_baris2: '',
  kop_baris3: '',                     // baris keterangan kedua di kop (mis. NPSN)
  kota_ttd: 'Bandung',
  nama_kepsek: '',
  nip_kepsek: '',
  logo_data: '',
  jam_pengingat: '15',
  hari_sekolah: '1,2,3,4,5',
  aturan_remedial: 'KKM',
  // Persentase kehadiran: 'alpa' = hanya Alpa yang mengurangi (Hadir ÷ (Hadir + Alpa));
  // 'kecuali_sakit' = Sakit tidak dihitung; 'semua' = Hadir ÷ seluruh pertemuan tercatat
  aturan_hadir: 'alpa',
  // Batas bawah nilai rapor (nilai akhir semester) per tingkat. Kosong = tidak ada batas.
  batas_rapor_7: '83',
  batas_rapor_8: '83',
  batas_rapor_9: '90',
  // Semester uji coba (format "2026/2027 Ganjil", boleh lebih dari satu dipisah koma). Di semester ini
  // finalisasi nilai akhir tidak mensyaratkan bobot final dan cek pergantian semester hanya sebagai catatan evaluasi.
  semester_uji_coba: '2026/2027 Ganjil',
  // Aturan penilaian baru berlaku mulai semester ini (format "2026/2027 Genap"; kosong = tidak dipakai):
  // bobot sekolah seragam (final, tidak diatur guru), tugas perbaikan bertingkat, predikat & deskripsi sesuai capaian asli
  aturan_baru_mulai: '2026/2027 Genap',
  // Bobot sekolah "Tugas,UH,UTS,UAS,Kehadiran" (total 100). Praktik = mapel berbasis keterampilan.
  bobot_akademik: '20,35,15,20,10',
  bobot_praktik: '40,25,10,15,10',
  mapel_praktik: '',                  // id mapel dipisah koma; kosong = otomatis (PJOK, Seni Budaya, Prakarya); '-' = tidak ada
  hijriah: '0',                       // tanggal Hijriah di Beranda: '0' tampil, 'mundur'/'maju' koreksi 1 hari, 'off' sembunyikan
  jam_pelajaran: '07:30-08:10,08:10-08:50,08:50-09:30,09:45-10:25,10:25-11:05,11:05-11:45,12:30-13:10,13:10-13:50,13:50-14:30',
  app_url: ''
};

var TEMPLATE_DESKRIPSI_DEFAULT = [
  [90, 100, 'Sangat baik'],
  [80, 89.99, 'Baik'],
  [70, 79.99, 'Cukup baik'],
  [0, 69.99, 'Masih perlu bimbingan']
];

// =====================================================================
//  UTILITAS UMUM
// =====================================================================
function num_(v) {
  if (v === '' || v === null || v === undefined) return null;
  var n = Number(String(v).replace(',', '.'));
  return isNaN(n) ? null : n;
}
function str_(v) { return v === null || v === undefined ? '' : String(v).trim(); }
function avg_(arr) {
  var a = arr.filter(function (x) { return x !== null && x !== undefined && !isNaN(x); });
  return a.length ? a.reduce(function (s, x) { return s + x; }, 0) / a.length : null;
}
function r1_(v) { return v === null || v === undefined ? null : Math.round(v * 10) / 10; }
function r0_(v) { return v === null || v === undefined ? null : Math.round(v); }
function esc_(s) {
  return String(s === null || s === undefined ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function uniq_(arr) { var seen = {}; return arr.filter(function (x) { if (seen[x]) return false; seen[x] = 1; return true; }); }
function err_(msg) { var e = new Error(msg); e.userFacing = true; throw e; }
function ok_(data, message) { return { success: true, data: data === undefined ? null : data, message: message || '' }; }
function fail_(message, code) { return { success: false, message: message, code: code || '' }; }
function id_(prefix) { return prefix + '_' + ENV.crypto.random(9); }
function samaAman_(a, b) {
  a = String(a); b = String(b);
  if (a.length !== b.length) return false;
  var r = 0; for (var i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
function arr_(v) { return Array.isArray(v) ? v : (v === '' || v === null || v === undefined ? [] : [v]); }

// Tanggal — semua tanggal disimpan sebagai teks 'yyyy-MM-dd' (zona Asia/Jakarta)
function parseTgl_(s) { var p = String(s).split('-'); return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2])); }
function fmtTgl_(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function weekday_(s) { var d = parseTgl_(s).getDay(); return d === 0 ? 7 : d; }     // Senin=1 … Minggu=7
function namaHari_(n) { return HARI[Number(n) % 7]; }
function tglIndo_(s) { if (!s) return '-'; var p = String(s).slice(0, 10).split('-'); if (p.length < 3) return s; return Number(p[2]) + ' ' + BULAN[Number(p[1]) - 1] + ' ' + p[0]; }
function tglPendek_(s) { if (!s) return '-'; var p = String(s).slice(0, 10).split('-'); return Number(p[2]) + ' ' + BULAN[Number(p[1]) - 1].slice(0, 3) + ' ' + p[0]; }
function bulanIndo_(ym) { var p = String(ym).split('-'); return BULAN[Number(p[1]) - 1] + ' ' + p[0]; }
function hariDalamBulan_(ym) {
  var p = ym.split('-'), y = Number(p[0]), m = Number(p[1]);
  var n = new Date(y, m, 0).getDate(), out = [];
  for (var i = 1; i <= n; i++) out.push(ym + '-' + ('0' + i).slice(-2));
  return out;
}
function predikat_(na, kkm) { if (na === null) return '-'; if (na >= 90) return 'A'; if (na >= 80) return 'B'; if (na >= kkm) return 'C'; return 'D'; }
// Persentase kehadiran sesuai aturan sekolah. c = {H,S,I,A}; total = jumlah pertemuan tercatat.
// Bila semua pertemuan berstatus Sakit/Izin (tidak ada yang dihitung), siswa dianggap 100%.
function persenHadir_(c, total) {
  if (!total) return null;
  var a = setting_('aturan_hadir') || 'alpa';
  var dasar = a === 'semua' ? total : a === 'kecuali_sakit' ? total - c.S : c.H + c.A;
  return dasar > 0 ? c.H / dasar * 100 : 100;
}

// Nomor WA → format 62xxxxxxxx
function normWa_(s) {
  var d = String(s || '').replace(/[^\d+]/g, '');
  if (!d) return '';
  if (d.indexOf('+') === 0) d = d.slice(1);
  if (d.indexOf('0') === 0) d = '62' + d.slice(1);
  else if (d.indexOf('8') === 0) d = '62' + d;
  return d;
}
function waValid_(s) { return /^62\d{8,13}$/.test(s); }
function normEmail_(s) { return String(s || '').trim().toLowerCase(); }
function emailValid_(s) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s); }

// Teks aman untuk Sheets (cegah injeksi rumus)
function aman_(v) {
  if (typeof v !== 'string') return v;
  // Teks biasa dibatasi 5.000 karakter; gambar (logo data:image) boleh sampai 49.000 (batas sel Sheets 50.000)
  v = v.slice(0, /^data:image\/(png|jpeg|webp);base64,/.test(v) ? 49000 : 5000);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

// =====================================================================
//  AKSES DATA (dengan indeks memo per permintaan)
// =====================================================================
var _IDX = {};
function idxReset_() { _IDX = {}; }
function all_(t) { return ENV.db.all(t); }
function ins_(t, rows) {
  rows = arr_(rows).map(function (r) { var o = {}; SCHEMA[t].forEach(function (k) { o[k] = r[k] === undefined || r[k] === null ? '' : aman_(r[k]); }); return o; });
  if (rows.length) ENV.db.insert(t, rows);
  idxReset_();
  return rows;
}
function upd_(t, key, val, patch) {
  var p = {}; Object.keys(patch).forEach(function (k) { if (SCHEMA[t].indexOf(k) >= 0) p[k] = patch[k] === null || patch[k] === undefined ? '' : aman_(patch[k]); });
  var r = ENV.db.update(t, key, val, p);
  idxReset_();
  return r;
}
function updMany_(t, key, list) {
  list = list.map(function (it) { var p = {}; Object.keys(it.patch).forEach(function (k) { p[k] = aman_(it.patch[k] === null ? '' : it.patch[k]); }); return { id: it.id, patch: p }; });
  if (list.length) ENV.db.updateMany(t, key, list);
  idxReset_();
}
function del_(t, pred) { var n = ENV.db.remove(t, pred); idxReset_(); return n; }
function by_(t, field, val) {
  var k = t + '|' + field;
  if (!_IDX[k]) { _IDX[k] = {}; all_(t).forEach(function (r) { if (_IDX[k][r[field]] === undefined) _IDX[k][r[field]] = r; }); }
  return _IDX[k][val] || null;
}
function groupBy_(t, field) {
  var k = 'g|' + t + '|' + field;
  if (!_IDX[k]) { _IDX[k] = {}; all_(t).forEach(function (r) { (_IDX[k][r[field]] = _IDX[k][r[field]] || []).push(r); }); }
  return _IDX[k];
}
function settings_() {
  if (_IDX.__set) return _IDX.__set;
  var m = {}; Object.keys(PENGATURAN_DEFAULT).forEach(function (k) { m[k] = PENGATURAN_DEFAULT[k]; });
  all_('Pengaturan').forEach(function (r) { m[r.kunci] = str_(r.nilai); });
  _IDX.__set = m; return m;
}
function setting_(k) { return settings_()[k]; }
function taAktif_() {
  var list = all_('TahunAjaran');
  var a = list.filter(function (t) { return t.status === 'Aktif'; })[0];
  return a || list[list.length - 1] || null;
}
function ujiCoba_(ta) {
  if (!ta) return false;
  var kunci = ta.tahun_ajaran + ' ' + ta.semester;
  return String(setting_('semester_uji_coba') || '').split(',').some(function (x) { return str_(x) === kunci; });
}
function taLabel_(ta) { return ta ? ('Semester ' + ta.semester + ' ' + ta.tahun_ajaran) : '-'; }
function resolveTa_(d) {
  var id = d && d.ta_id ? d.ta_id : '';
  var ta = id ? by_('TahunAjaran', 'ta_id', id) : taAktif_();
  if (!ta) err_('Tahun ajaran belum diatur. Minta bagian kurikulum membuat tahun ajaran aktif.');
  return ta;
}
function assertTaAktif_(ta) { if (ta.status !== 'Aktif') err_('Data tahun ajaran arsip hanya bisa dilihat, tidak bisa diubah.'); }
function nowStr_() { return ENV.nowStr(); }
function today_() { return ENV.today(); }

function namaKelas_(id) { var k = by_('Kelas', 'kelas_id', id); return k ? k.nama_kelas : '-'; }
function namaMapel_(id) { var m = by_('Mapel', 'mapel_id', id); return m ? m.nama_mapel : '-'; }
function namaUser_(id) { var u = by_('Users', 'user_id', id); return u ? u.nama : '-'; }
// KKM: khusus tingkat (kkm_7/8/9) bila diisi, selain itu KKM bawaan mapel, selain itu 75
function kkmTingkat_(m, tingkat) {
  if (!m) return 75;
  if (tingkat !== null && tingkat !== undefined && tingkat !== '') { var t = num_(m['kkm_' + tingkat]); if (t !== null) return t; }
  var k = num_(m.kkm); return k === null ? 75 : k;
}
function tingkatKelas_(kelas_id) { var k = kelas_id ? by_('Kelas', 'kelas_id', kelas_id) : null; return k ? num_(k.tingkat) : null; }
function kkm_(mapel_id, kelas_id) { return kkmTingkat_(by_('Mapel', 'mapel_id', mapel_id), tingkatKelas_(kelas_id)); }
function siswaKelas_(kelas_id, ta_id) {
  // Semester arsip yang anggota kelasnya sudah dicatat → pakai daftar saat itu (siswa yang sudah naik kelas/lulus tetap muncul)
  var ang = ta_id ? anggotaArsip_(ta_id) : null;
  if (ang) return (ang[kelas_id] || []).map(function (id) { return by_('Siswa', 'siswa_id', id); }).filter(Boolean)
    .sort(function (a, b) { return String(a.nama).localeCompare(String(b.nama)); });
  return (groupBy_('Siswa', 'kelas_id')[kelas_id] || []).filter(function (s) { return s.status === 'Aktif' || !s.status; })
    .slice().sort(function (a, b) { return String(a.nama).localeCompare(String(b.nama)); });
}
// kelas_id → [siswa_id] untuk semester arsip yang punya catatan anggota; null bila semester aktif / belum dicatat
function anggotaArsip_(ta_id) {
  var k = 'ang|' + ta_id;
  if (_IDX[k] !== undefined) return _IDX[k];
  var ta = by_('TahunAjaran', 'ta_id', ta_id), rows = ta && ta.status !== 'Aktif' ? groupBy_('AnggotaKelas', 'ta_id')[ta_id] || [] : [];
  var m = null;
  if (rows.length) { m = {}; rows.forEach(function (r) { (m[r.kelas_id] = m[r.kelas_id] || []).push(r.siswa_id); }); }
  _IDX[k] = m; return m;
}
// Simpan daftar anggota kelas sebuah semester (sekali saja; catatan yang sudah ada tidak ditimpa)
function catatAnggota_(ta_id) {
  if (!ta_id || (groupBy_('AnggotaKelas', 'ta_id')[ta_id] || []).length) return 0;
  var rows = all_('Siswa').filter(function (s) { return (s.status === 'Aktif' || !s.status) && s.kelas_id; })
    .map(function (s) { return { anggota_id: id_('AGK'), ta_id: ta_id, siswa_id: s.siswa_id, kelas_id: s.kelas_id }; });
  if (rows.length) ins_('AnggotaKelas', rows);
  return rows.length;
}
// Tanggal yang termasuk periode semester lain yang sudah diarsipkan tidak dicatat ke semester aktif
function cekTanggalSemester_(ta, tgl) {
  if (!ta || !tgl || (tgl >= String(ta.tgl_mulai) && tgl <= String(ta.tgl_selesai))) return;
  var lain = all_('TahunAjaran').filter(function (t) { return t.ta_id !== ta.ta_id && t.status !== 'Aktif' && tgl >= String(t.tgl_mulai) && tgl <= String(t.tgl_selesai); })[0];
  if (lain) err_('Tanggal ' + tglIndo_(tgl) + ' termasuk ' + taLabel_(lain) + ' yang sudah diarsipkan. Pilih tanggal di ' + taLabel_(ta) + ' (mulai ' + tglIndo_(ta.tgl_mulai) + ').');
}
function urutKelas_(a, b) { return (num_(a.tingkat) - num_(b.tingkat)) || String(a.nama_kelas).localeCompare(String(b.nama_kelas)); }

// Jam pelajaran: "1-2" → "07:30 - 08:50"
function jamPelajaran_() { return setting_('jam_pelajaran').split(',').map(function (s) { var p = s.split('-'); return { mulai: str_(p[0]), selesai: str_(p[1]) }; }); }
// Jam ke- disimpan sebagai teks: "3", "1-2", atau beberapa bagian "1-2,5".
function rentangJam_(jamKe) {
  var jp = jamPelajaran_();
  return String(jamKe || '').split(',').map(function (bagian) {
    var p = bagian.split('-'), a = Number(p[0]), b = Number(p[1] || p[0]);
    if (!a || !jp[a - 1]) return '';
    return jp[a - 1].mulai + ' - ' + (jp[b - 1] ? jp[b - 1].selesai : jp[a - 1].selesai);
  }).filter(function (x) { return x; }).join(', ');
}
// Daftar nomor jam dari teks jam ("1-2,5" → [1,2,5])
function daftarJam_(jamKe) {
  var out = [];
  String(jamKe || '').replace(/\s/g, '').split(',').forEach(function (bagian) {
    var p = bagian.split('-'), a = parseInt(p[0], 10), b = parseInt(p[1] || p[0], 10);
    if (!(a > 0) || !(b >= a) || b - a > 20) return;
    for (var i = a; i <= b; i++) if (out.indexOf(i) < 0) out.push(i);
  });
  return out.sort(function (x, y) { return x - y; });
}
// Nomor jam → teks ringkas ([1,2,5] → "1-2,5")
function teksJam_(list) {
  var a = (list || []).slice().sort(function (x, y) { return x - y; }), out = [], i = 0;
  while (i < a.length) {
    var j = i; while (j + 1 < a.length && a[j + 1] === a[j] + 1) j++;
    out.push(j > i ? a[i] + '-' + a[j] : String(a[i])); i = j + 1;
  }
  return out.join(',');
}
function normJam_(jamKe) { return teksJam_(daftarJam_(jamKe)); }
// Batas bawah nilai rapor untuk satu tingkat kelas (null = tidak ada batas)
function batasRapor_(tingkat) {
  var v = num_(setting_('batas_rapor_' + str_(tingkat)));
  return v !== null && v > 0 && v <= 100 ? v : null;
}

// Catatan aktivitas (tanpa data rahasia)
function log_(ctx, kategori, aksi, data, lama, baru) {
  var u = ctx && ctx.user ? ctx.user : null;
  ins_('LogAktivitas', [{
    log_id: id_('LOG'), waktu: nowStr_(), user_id: u ? u.user_id : '-', nama_user: u ? u.nama : 'Sistem',
    kategori: kategori, aksi: aksi, data: data || '', nilai_lama: lama === undefined ? '' : lama, nilai_baru: baru === undefined ? '' : baru
  }]);
}

// =====================================================================
//  HAK AKSES
// =====================================================================
function isAdmin_(u) { return u && u.peran === 'KURIKULUM'; }
function penugasanUser_(uid, ta_id) {
  return (groupBy_('Penugasan', 'user_id')[uid] || []).filter(function (p) { return p.ta_id === ta_id; });
}
function waliKelasIds_(uid) { return all_('Kelas').filter(function (k) { return k.wali_user_id === uid; }).map(function (k) { return k.kelas_id; }); }
function bisaTulis_(u, kelas_id, mapel_id, ta_id) {
  return penugasanUser_(u.user_id, ta_id).some(function (p) { return p.kelas_id === kelas_id && p.mapel_id === mapel_id; });
}
function bisaBaca_(u, kelas_id, mapel_id, ta_id) {
  return isAdmin_(u) || bisaTulis_(u, kelas_id, mapel_id, ta_id) || waliKelasIds_(u.user_id).indexOf(kelas_id) >= 0;
}
function cekTulis_(ctx, kelas_id, mapel_id, ta) {
  if (!bisaTulis_(ctx.user, kelas_id, mapel_id, ta.ta_id)) err_('Anda tidak mengampu ' + namaMapel_(mapel_id) + ' di kelas ' + namaKelas_(kelas_id) + '. Perbarui mapel & kelas di menu Profil.');
}
function cekBaca_(ctx, kelas_id, mapel_id, ta) {
  if (!bisaBaca_(ctx.user, kelas_id, mapel_id, ta.ta_id)) err_('Anda tidak memiliki akses ke data kelas ini.');
}
// Guru pemilik pasangan kelas-mapel (untuk bobot & status final)
function pengampu_(kelas_id, mapel_id, ta_id) {
  var p = all_('Penugasan').filter(function (x) { return x.kelas_id === kelas_id && x.mapel_id === mapel_id && x.ta_id === ta_id; })[0];
  return p ? p.user_id : '';
}

// =====================================================================
//  AUTENTIKASI — token HMAC tanpa state, sandi hash+salt di Script Properties
// =====================================================================
function buatToken_(u) {
  var now = ENV.now();
  var body = ENV.crypto.b64url(JSON.stringify({ u: u.user_id, r: u.peran, i: now, x: now + SESI_JAM * 3600e3 }));
  return body + '.' + ENV.crypto.hmac(body);
}
function sesiDariToken_(t) {
  try {
    var parts = String(t || '').split('.');
    if (parts.length !== 2) return null;
    if (!samaAman_(ENV.crypto.hmac(parts[0]), parts[1])) return null;
    var p = JSON.parse(ENV.crypto.b64urlDecode(parts[0]));
    if (!p.x || p.x < ENV.now()) return null;
    var rev = Number(ENV.props.get('REV_' + p.u) || 0);
    if (p.i < rev) return null;
    var u = by_('Users', 'user_id', p.u);
    if (!u || u.status !== 'Aktif') return null;
    return u;
  } catch (e) { return null; }
}
function cabutSesi_(uid) { ENV.props.set('REV_' + uid, String(ENV.now())); }
function simpanSandi_(uid, pass) {
  var salt = ENV.crypto.random(24);
  ENV.props.set('PWD_' + uid, salt + '$' + ENV.crypto.hashPass(pass, salt));
}
function cocokSandi_(uid, pass) {
  var v = ENV.props.get('PWD_' + uid);
  if (!v || v.indexOf('$') < 0) return false;
  var salt = v.split('$')[0], hash = v.slice(salt.length + 1);
  return samaAman_(ENV.crypto.hashPass(String(pass), salt), hash);
}
function sandiKuat_(p) { return typeof p === 'string' && p.length >= 8 && /[A-Za-z]/.test(p) && /\d/.test(p); }
function userPublik_(u) {
  if (!u) return null;
  return {
    user_id: u.user_id, nama: u.nama, email: u.email, nip: u.nip, no_wa: u.no_wa, peran: u.peran,
    status: u.status, wali_kelas: waliKelasIds_(u.user_id), login_terakhir: u.login_terakhir
  };
}

function apiPing_() { return ok_({ app: 'SIGMA ISTIQOMAH', waktu: nowStr_() }, 'API aktif'); }

function apiInfoPublik_() {
  var s = settings_(), ta = taAktif_();
  return ok_({
    nama_sekolah: s.nama_sekolah, kop_baris1: s.kop_baris1, logo_data: s.logo_data, ta_label: taLabel_(ta),
    ta: ta ? { tahun_ajaran: ta.tahun_ajaran, semester: ta.semester } : null,
    kelas: all_('Kelas').slice().sort(urutKelas_).map(function (k) { return { kelas_id: k.kelas_id, nama_kelas: k.nama_kelas, tingkat: k.tingkat }; }),
    mapel: all_('Mapel').slice().sort(function (a, b) { return (num_(a.urutan) || 99) - (num_(b.urutan) || 99); }).map(function (m) { return { mapel_id: m.mapel_id, nama_mapel: m.nama_mapel }; }),
    jam_pelajaran: jamPelajaran_(),
    setup_selesai: all_('Users').length > 0
  });
}

function apiLogin_(ctx, d) {
  var email = normEmail_(d.email), pass = String(d.password || '');
  if (!email || !pass) return fail_('Email dan kata sandi wajib diisi.');
  var kunci = Number(ENV.cache.get('kunci_' + email) || 0);
  if (kunci > ENV.now()) return fail_('Terlalu banyak percobaan gagal. Coba lagi ' + Math.ceil((kunci - ENV.now()) / 60000) + ' menit lagi.', 'LOCKED');
  var u = all_('Users').filter(function (x) { return normEmail_(x.email) === email; })[0];
  if (!u || !cocokSandi_(u.user_id, pass)) {
    var n = Number(ENV.cache.get('gagal_' + email) || 0) + 1;
    ENV.cache.put('gagal_' + email, String(n), 900);
    if (n >= 5) { ENV.cache.put('kunci_' + email, String(ENV.now() + 15 * 60000), 900); ENV.cache.remove('gagal_' + email); }
    ENV.sleep(400);
    return fail_('Email atau kata sandi salah.' + (n >= 3 && n < 5 ? ' Sisa percobaan: ' + (5 - n) + '.' : ''));
  }
  ENV.cache.remove('gagal_' + email);
  if (u.status !== 'Aktif') return fail_('Akun dinonaktifkan, hubungi bagian kurikulum.');
  upd_('Users', 'user_id', u.user_id, { login_terakhir: nowStr_() });
  log_({ user: u }, 'Akun', 'Masuk ke aplikasi', u.email);
  return ok_({ token: buatToken_(u), user: userPublik_(u) }, 'Selamat datang, ' + u.nama + '!');
}

function validasiPenugasan_(d) {
  var mapelIds = arr_(d.mapel_ids).filter(function (id) { return by_('Mapel', 'mapel_id', id); });
  var kelasIds = arr_(d.kelas_ids).filter(function (id) { return by_('Kelas', 'kelas_id', id); });
  var jadwal = arr_(d.jadwal).filter(function (j) {
    return j && j.hari && j.jam_ke && by_('Kelas', 'kelas_id', j.kelas_id) && by_('Mapel', 'mapel_id', j.mapel_id);
  }).map(function (j) { return { hari: String(j.hari), jam_ke: String(j.jam_ke), kelas_id: j.kelas_id, mapel_id: j.mapel_id }; });
  return { mapelIds: mapelIds, kelasIds: kelasIds, jadwal: jadwal };
}
// Penugasan = pasangan mapel-kelas dari jadwal + kelas/mapel terpilih yang belum punya jadwal
function simpanPenugasan_(uid, v, ta_id) {
  del_('Penugasan', function (p) { return p.user_id === uid && p.ta_id === ta_id; });
  del_('Jadwal', function (j) { return j.user_id === uid && j.ta_id === ta_id; });
  var pairs = {};
  v.jadwal.forEach(function (j) { pairs[j.mapel_id + '|' + j.kelas_id] = 1; });
  var kelasJ = {}, mapelJ = {};
  v.jadwal.forEach(function (j) { kelasJ[j.kelas_id] = 1; mapelJ[j.mapel_id] = 1; });
  v.kelasIds.filter(function (k) { return !kelasJ[k]; }).forEach(function (k) { v.mapelIds.forEach(function (m) { pairs[m + '|' + k] = 1; }); });
  v.mapelIds.filter(function (m) { return !mapelJ[m]; }).forEach(function (m) { v.kelasIds.forEach(function (k) { pairs[m + '|' + k] = 1; }); });
  ins_('Penugasan', Object.keys(pairs).map(function (key) {
    var p = key.split('|'); return { penugasan_id: id_('PNG'), user_id: uid, mapel_id: p[0], kelas_id: p[1], ta_id: ta_id };
  }));
  ins_('Jadwal', v.jadwal.map(function (j) { return { jadwal_id: id_('JDW'), user_id: uid, hari: j.hari, jam_ke: j.jam_ke, kelas_id: j.kelas_id, mapel_id: j.mapel_id, ta_id: ta_id }; }));
}

function apiRegister_(ctx, d) {
  var nama = str_(d.nama), email = normEmail_(d.email), pass = String(d.password || '');
  if (nama.length < 3) return fail_('Nama lengkap minimal 3 huruf.');
  if (!emailValid_(email)) return fail_('Format email tidak valid.');
  if (!sandiKuat_(pass)) return fail_('Kata sandi minimal 8 karakter dan memuat huruf serta angka.');
  var wa = normWa_(d.no_wa);
  if (!waValid_(wa)) return fail_('Nomor WhatsApp tidak valid. Contoh: 081234567890.');
  if (all_('Users').some(function (x) { return normEmail_(x.email) === email; })) return fail_('Email ini sudah terdaftar. Silakan masuk, atau gunakan "Lupa kata sandi".');
  var ta = taAktif_(); if (!ta) return fail_('Tahun ajaran aktif belum diatur oleh bagian kurikulum.');
  var v = validasiPenugasan_(d);
  if (!v.mapelIds.length) return fail_('Pilih minimal satu mata pelajaran yang diampu.');
  if (!v.kelasIds.length) return fail_('Pilih minimal satu kelas yang diajar.');
  var u = ins_('Users', [{
    user_id: id_('USR'), nama: nama, email: email, nip: str_(d.nip), no_wa: wa, peran: 'GURU', status: 'Aktif',
    ditinjau: '', minta_reset: '', dibuat_pada: nowStr_(), login_terakhir: nowStr_()
  }])[0];
  simpanSandi_(u.user_id, pass);
  simpanPenugasan_(u.user_id, v, ta.ta_id);
  log_({ user: u }, 'Akun Guru', 'Pendaftaran guru baru', email);
  return ok_({ token: buatToken_(u), user: userPublik_(by_('Users', 'user_id', u.user_id)) }, 'Akun aktif, selamat datang!');
}

function apiLupa_(ctx, d) {
  var email = normEmail_(d.email);
  var u = all_('Users').filter(function (x) { return normEmail_(x.email) === email; })[0];
  if (u) { upd_('Users', 'user_id', u.user_id, { minta_reset: '1' }); log_({ user: u }, 'Akun', 'Meminta reset kata sandi', email); }
  return ok_(null, 'Permintaan terkirim. Bagian kurikulum akan memberikan kata sandi sementara kepada Anda.');
}

// Data awal setelah login
function apiBoot_(ctx) {
  var u = ctx.user, ta = taAktif_(), admin = isAdmin_(u);
  var semuaTa = all_('TahunAjaran').slice().sort(function (a, b) { return String(b.tgl_mulai).localeCompare(String(a.tgl_mulai)); });
  var taId = ta ? ta.ta_id : '';
  var wali = waliKelasIds_(u.user_id);
  // guru: penugasan sendiri + seluruh mapel di kelas perwaliannya (hanya-lihat)
  var png = all_('Penugasan').filter(function (p) { return p.ta_id === taId && (admin || p.user_id === u.user_id || wali.indexOf(p.kelas_id) >= 0); });
  var pngSemua = all_('Penugasan').filter(function (p) { return p.user_id === u.user_id; });
  var kelasLihat = {};
  png.forEach(function (p) { kelasLihat[p.kelas_id] = 1; });
  wali.forEach(function (k) { kelasLihat[k] = 1; });
  var siswa = all_('Siswa').filter(function (s) { return admin || kelasLihat[s.kelas_id]; });
  var s = settings_();
  var pengaturan = {}; Object.keys(PENGATURAN_DEFAULT).forEach(function (k) { pengaturan[k] = s[k]; });
  var notif = [];
  if (admin) {
    all_('Users').forEach(function (x) {
      if (x.minta_reset === '1') notif.push({ jenis: 'reset', teks: x.nama + ' meminta reset kata sandi', link: '#/guru' });
      if (x.peran === 'GURU' && x.ditinjau !== '1') notif.push({ jenis: 'baru', teks: 'Pendaftar baru: ' + x.nama, link: '#/guru' });
    });
    var n = all_('PengajuanPerubahan').filter(function (p) { return p.status === 'Menunggu'; }).length;
    if (n) notif.push({ jenis: 'pengajuan', teks: n + ' pengajuan perubahan nilai menunggu', link: '#/pengajuan' });
  } else {
    all_('PengajuanPerubahan').filter(function (p) { return p.user_id === u.user_id && p.status !== 'Menunggu' && p.tgl_diproses >= tambahHari_(today_(), -7); })
      .forEach(function (p) { notif.push({ jenis: 'pengajuan', teks: 'Pengajuan perubahan nilai ' + p.status.toLowerCase(), link: '#/nilai-akhir' }); });
  }
  return ok_({
    user: userPublik_(u), pengaturan: pengaturan, ta_aktif: ta, ta_list: semuaTa,
    kelas: all_('Kelas').slice().sort(urutKelas_),
    mapel: all_('Mapel').slice().sort(function (a, b) { return (num_(a.urutan) || 99) - (num_(b.urutan) || 99) || String(a.nama_mapel).localeCompare(b.nama_mapel); }),
    materi: all_('Materi'),
    users: all_('Users').map(function (x) { return admin ? userPublik_(x) : { user_id: x.user_id, nama: x.nama }; }),
    penugasan: png, penugasan_saya: pngSemua, jadwal: all_('Jadwal').filter(function (j) { return j.user_id === u.user_id && j.ta_id === taId; }),
    siswa: siswa, libur: all_('HariLibur'), jam_pelajaran: jamPelajaran_(), today: today_(), notif: notif, versi_server: VERSI_SIGMA,
    foto: petaFotoKecil_(admin ? '' : u.user_id)
  });
}
function tambahHari_(s, n) { var d = parseTgl_(s); d.setDate(d.getDate() + n); return fmtTgl_(d); }

function apiProfilSimpan_(ctx, d) {
  var admin = isAdmin_(ctx.user);
  var uid = admin && d.user_id ? d.user_id : ctx.user.user_id;
  var u = by_('Users', 'user_id', uid); if (!u) return fail_('Pengguna tidak ditemukan.');
  var patch = {};
  if (d.nama !== undefined) { if (str_(d.nama).length < 3) return fail_('Nama minimal 3 huruf.'); patch.nama = str_(d.nama); }
  if (d.nip !== undefined) patch.nip = str_(d.nip);
  if (d.no_wa !== undefined) { var wa = normWa_(d.no_wa); if (wa && !waValid_(wa)) return fail_('Nomor WhatsApp tidak valid.'); patch.no_wa = wa; }
  if (Object.keys(patch).length) upd_('Users', 'user_id', uid, patch);
  if (d.mapel_ids !== undefined) {
    var ta = taAktif_(); if (!ta) return fail_('Tahun ajaran aktif belum diatur.');
    var v = validasiPenugasan_(d);
    var lama = penugasanUser_(uid, ta.ta_id).map(function (p) { return namaMapel_(p.mapel_id) + ' ' + namaKelas_(p.kelas_id); }).join(', ');
    simpanPenugasan_(uid, v, ta.ta_id);
    var baru = penugasanUser_(uid, ta.ta_id).map(function (p) { return namaMapel_(p.mapel_id) + ' ' + namaKelas_(p.kelas_id); }).join(', ');
    if (lama !== baru) log_(ctx, 'Akun Guru', 'Perubahan mapel & kelas diampu', u.nama, lama, baru);
  }
  return ok_({ user: userPublik_(by_('Users', 'user_id', uid)) }, 'Profil tersimpan.');
}

function apiProfilSandi_(ctx, d) {
  if (!cocokSandi_(ctx.user.user_id, d.lama)) return fail_('Kata sandi lama salah.');
  if (!sandiKuat_(d.baru)) return fail_('Kata sandi baru minimal 8 karakter dan memuat huruf serta angka.');
  if (d.baru !== d.konfirmasi) return fail_('Konfirmasi kata sandi tidak sama.');
  simpanSandi_(ctx.user.user_id, d.baru);
  cabutSesi_(ctx.user.user_id);
  upd_('Users', 'user_id', ctx.user.user_id, { minta_reset: '' });
  log_(ctx, 'Akun', 'Mengganti kata sandi', ctx.user.email);
  ENV.sleep(5);
  return ok_({ token: buatToken_(ctx.user) }, 'Kata sandi diperbarui. Sesi di perangkat lain telah dikeluarkan.');
}

// =====================================================================
//  PENILAIAN, KEHADIRAN, BOBOT, REKAP NILAI AKHIR, PERKEMBANGAN
// =====================================================================

function urutPenilaian_(a, b) {
  return String(a.tanggal).localeCompare(String(b.tanggal)) || (num_(a.pertemuan_ke) || 0) - (num_(b.pertemuan_ke) || 0) || String(a.dibuat_pada).localeCompare(String(b.dibuat_pada));
}
// Penilaian berjenis PERBAIKAN (tugas perbaikan nilai rapor) disimpan terpisah dan
// tidak ikut dihitung sebagai tugas/UH/UTS/UAS, grafik, maupun laporan.
var JENIS_PERBAIKAN = 'PERBAIKAN';
function penKM_(ta_id, kelas_id, mapel_id) {
  if (!_IDX.penKM) {
    _IDX.penKM = {}; _IDX.perbKM = {};
    all_('Penilaian').forEach(function (p) {
      var k = p.ta_id + '|' + p.kelas_id + '|' + p.mapel_id;
      if (p.jenis === JENIS_PERBAIKAN) { if (!_IDX.perbKM[k]) _IDX.perbKM[k] = p; return; }
      (_IDX.penKM[k] = _IDX.penKM[k] || []).push(p);
    });
    Object.keys(_IDX.penKM).forEach(function (k) { _IDX.penKM[k].sort(urutPenilaian_); });
  }
  return _IDX.penKM[ta_id + '|' + kelas_id + '|' + mapel_id] || [];
}
// Nilai perbaikan rapor per siswa untuk satu kelas-mapel: { pen, nilai: { siswa_id: angka } }
function perbaikanKM_(ta_id, kelas_id, mapel_id) {
  penKM_(ta_id, kelas_id, mapel_id);
  var pen = _IDX.perbKM[ta_id + '|' + kelas_id + '|' + mapel_id] || null, nilai = {}, tm = {};
  if (pen) (groupBy_('Nilai', 'penilaian_id')[pen.penilaian_id] || []).forEach(function (n) {
    var v = num_(n.nilai_awal);
    if (v !== null) nilai[n.siswa_id] = v;
    else if (n.catatan === 'TM') tm[n.siswa_id] = { tenggat: str_(n.tgl_remedial) };   // ditandai "Tidak mengumpulkan"
  });
  return { pen: pen, nilai: nilai, tm: tm };
}
function hadirKM_(ta_id, kelas_id, mapel_id) {
  if (!_IDX.hadirKM) {
    _IDX.hadirKM = {};
    all_('Kehadiran').forEach(function (h) { var k = h.ta_id + '|' + h.kelas_id + '|' + h.mapel_id; (_IDX.hadirKM[k] = _IDX.hadirKM[k] || []).push(h); });
  }
  return _IDX.hadirKM[ta_id + '|' + kelas_id + '|' + mapel_id] || [];
}
function bobotUser_(user_id, mapel_id, ta_id) {
  var b = all_('Bobot').filter(function (x) { return x.user_id === user_id && x.mapel_id === mapel_id && x.ta_id === ta_id; })[0];
  var o = {}; Object.keys(BOBOT_DEFAULT).forEach(function (k) { o[k] = b && num_(b[k]) !== null ? num_(b[k]) : BOBOT_DEFAULT[k]; });
  o.tersimpan = !!b; return o;
}
// Aturan baru berlaku → bobot sekolah (seragam, final); selain itu bobot guru pengampu
function bobotKM_(kelas_id, mapel_id, ta_id) { return aturanBaruTa_(ta_id) ? bobotSekolah_(mapel_id) : bobotUser_(pengampu_(kelas_id, mapel_id, ta_id), mapel_id, ta_id); }
function bobotMode_(b, mode) {
  var w = { tugas: b.b_tugas, uh: b.b_uh, uts: b.b_uts, uas: b.b_uas, hadir: b.b_hadir };
  if (mode === 'UTS') {
    var sisa = 100 - w.uas, f = sisa > 0 ? 100 / sisa : 0;
    return { tugas: w.tugas * f, uh: w.uh * f, uts: w.uts * f, uas: 0, hadir: w.hadir * f };
  }
  return w;
}
function statusFinal_(kelas_id, mapel_id, ta_id, jenis) {
  return all_('StatusFinal').filter(function (f) { return f.kelas_id === kelas_id && f.mapel_id === mapel_id && f.ta_id === ta_id && f.jenis === jenis; })[0] || null;
}
function terkunci_(kelas_id, mapel_id, ta_id, jenisPenilaian) {
  var akhir = statusFinal_(kelas_id, mapel_id, ta_id, 'NILAI_AKHIR');
  if (akhir && akhir.status === 'Final') return true;
  if (jenisPenilaian === 'UTS') { var uts = statusFinal_(kelas_id, mapel_id, ta_id, 'NILAI_UTS'); if (uts && uts.status === 'Final') return true; }
  return false;
}
function efektif_(n, kkm, aturan) {
  var awal = num_(n.nilai_awal); if (awal === null) return null;
  var rem = num_(n.nilai_remedial); if (rem === null) return awal;
  return aturan === 'PENUH' ? Math.max(awal, rem) : Math.max(awal, Math.min(rem, kkm));
}
function trend_(vals) {
  var v = vals.slice(-3); if (v.length < 3) return v.length === 2 ? (v[1] > v[0] ? 'Meningkat' : v[1] < v[0] ? 'Menurun' : 'Stabil') : 'Stabil';
  if (v[0] < v[1] && v[1] < v[2]) return 'Meningkat';
  if (v[0] > v[1] && v[1] > v[2]) return 'Menurun';
  return 'Stabil';
}
function deskripsiOtomatis_(na, perMateri, kkm, mapelNama) {
  if (na === null) return '';
  var tpl = all_('TemplateDeskripsi').map(function (t) { return [num_(t.nilai_min), num_(t.nilai_maks), t.kalimat]; });
  if (!tpl.length) tpl = TEMPLATE_DESKRIPSI_DEFAULT;
  var buka = (tpl.filter(function (t) { return na >= t[0] && na <= t[1] + 0.001; })[0] || tpl[tpl.length - 1])[2];
  var list = Object.keys(perMateri).map(function (id) { var m = by_('Materi', 'materi_id', id); return { nama: m ? m.nama_materi : '', v: perMateri[id] }; })
    .filter(function (x) { return x.nama; }).sort(function (a, b) { return b.v - a.v; });
  var t = buka + ' dalam menguasai kompetensi ' + mapelNama + '.';
  if (list.length) t += ' Menonjol pada materi ' + list[0].nama + '.';
  var lemah = list.filter(function (x) { return x.v < kkm; });
  if (lemah.length) t += ' Perlu bimbingan pada materi ' + lemah[lemah.length - 1].nama + '.';
  else if (list.length > 1 && list[list.length - 1].v < list[0].v) t += ' Tingkatkan pemahaman materi ' + list[list.length - 1].nama + '.';
  return t;
}

// Inti perhitungan nilai per kelas-mapel
function hitungRekap_(ta_id, kelas_id, mapel_id, mode, opts) {
  opts = opts || {};
  mode = mode === 'UTS' ? 'UTS' : 'AKHIR';
  var kkm = kkm_(mapel_id, kelas_id), aturan = setting_('aturan_remedial') || 'KKM';
  var pen = penKM_(ta_id, kelas_id, mapel_id).filter(function (p) {
    if (mode === 'UTS' && p.jenis === 'UAS') return false;
    if (opts.dari && p.tanggal < opts.dari) return false;
    if (opts.sampai && p.tanggal > opts.sampai) return false;
    return true;
  });
  var nilaiPen = groupBy_('Nilai', 'penilaian_id');
  var hadir = hadirKM_(ta_id, kelas_id, mapel_id).filter(function (h) {
    return !(opts.dari && h.tanggal < opts.dari) && !(opts.sampai && h.tanggal > opts.sampai);
  });
  // Aturan penilaian baru: berlaku menurut semester, atau dipaksa untuk pratinjau (opts.aturanBaru)
  var v2 = opts.aturanBaru !== undefined ? !!opts.aturanBaru : aturanBaruTa_(ta_id);
  var bobot = v2 ? bobotSekolah_(mapel_id) : bobotUser_(pengampu_(kelas_id, mapel_id, ta_id), mapel_id, ta_id), w = bobotMode_(bobot, mode);
  var desk = {}; all_('DeskripsiRapor').forEach(function (x) { if (x.ta_id === ta_id && x.mapel_id === mapel_id && x.mode === mode) desk[x.siswa_id] = x.isi; });
  var mapelNama = namaMapel_(mapel_id), terisi = 0, sel = 0;
  // Nilai akhir semester: batas bawah nilai rapor per tingkat + nilai tugas perbaikan
  var akhir = mode === 'AKHIR', kls = akhir ? by_('Kelas', 'kelas_id', kelas_id) : null;   // Kelas hanya dibaca untuk nilai akhir semester
  var batas = akhir && kls ? batasRapor_(kls.tingkat) : null;
  var perbAll = akhir ? perbaikanKM_(ta_id, kelas_id, mapel_id) : { nilai: {}, tm: {} }, perb = perbAll.nilai, tmKM = perbAll.tm;
  var rows = siswaKelas_(kelas_id, ta_id).map(function (s) {
    var comp = { TUGAS: [], UH: [], UTS: [], UAS: [] }, semua = [], perMateri = {}, series = {}, awal = {};
    pen.forEach(function (p) {
      sel++;
      var n = (nilaiPen[p.penilaian_id] || []).filter(function (x) { return x.siswa_id === s.siswa_id; })[0];
      if (!n || num_(n.nilai_awal) === null) return;
      terisi++;
      var ef = efektif_(n, kkm, aturan);
      if (comp[p.jenis]) comp[p.jenis].push(ef);
      semua.push(ef); series[p.penilaian_id] = ef; awal[p.penilaian_id] = num_(n.nilai_awal);
      if (p.materi_id) (perMateri[p.materi_id] = perMateri[p.materi_id] || []).push(ef);
    });
    Object.keys(perMateri).forEach(function (k) { perMateri[k] = r1_(avg_(perMateri[k])); });
    var hs = hadir.filter(function (h) { return h.siswa_id === s.siswa_id; });
    var rekapH = { H: 0, S: 0, I: 0, A: 0 }; hs.forEach(function (h) { if (rekapH[h.status] !== undefined) rekapH[h.status]++; });
    var persen = persenHadir_(rekapH, hs.length);
    var nilai = { tugas: avg_(comp.TUGAS), uh: avg_(comp.UH), uts: avg_(comp.UTS), uas: avg_(comp.UAS), hadir: persen };
    var label = { tugas: 'Tugas', uh: 'Ulangan Harian', uts: 'UTS', uas: 'UAS', hadir: 'Kehadiran' };
    var kurang = [], jumlah = 0, bobotAda = 0;
    Object.keys(w).forEach(function (k) {
      if (!w[k]) return;
      if (nilai[k] === null) kurang.push(label[k]);
      else { jumlah += nilai[k] * w[k]; bobotAda += w[k]; }
    });
    var lengkap = kurang.length === 0;
    var na = bobotAda ? jumlah / bobotAda : null;
    var naBulat = r0_(na);
    var status = !lengkap ? 'Belum lengkap' : naBulat >= kkm ? 'Tuntas' : 'Belum Tuntas';
    var auto = deskripsiOtomatis_(na, perMateri, kkm, mapelNama);
    // Nilai rapor: nilai asli bila sudah mencapai batas; bila di bawah batas, naik tepat ke batas
    // setelah siswa mengerjakan tugas perbaikan (nilainya dicatat guru). Status tetap dari nilai asli.
    var nPerb = akhir && perb[s.siswa_id] !== undefined ? perb[s.siswa_id] : null;
    var perlu = akhir && lengkap && batas !== null && naBulat < batas;
    // Tidak mengumpulkan tugas perbaikan (ditandai guru): nilai rapor tetap nilai akhir asli
    var tk = perlu && nPerb === null && tmKM[s.siswa_id] ? tmKM[s.siswa_id] : null;
    var rapor = !akhir || !lengkap ? null : !perlu ? naBulat : nPerb !== null ? batas : tk ? naBulat : null;
    var stPerb = v2 ? statusPerbaikan_(perlu, nPerb, tk, kkm) : '';
    if (perlu && nPerb !== null) {
      if (!v2) auto += ' Telah menunjukkan usaha melalui tugas perbaikan dengan nilai ' + r1_(nPerb) + '.';
      else if (stPerb === 'tuntas') auto += ' Tuntas setelah mengerjakan tugas perbaikan dengan nilai ' + r1_(nPerb) + '.';
      else auto += ' Telah mengerjakan tugas perbaikan dengan nilai ' + r1_(nPerb) + ' dan masih memerlukan pendampingan lanjutan di semester berikutnya.';
    }
    return {
      siswa_id: s.siswa_id, nis: s.nis, nisn: s.nisn, nama: s.nama, jk: s.jk,
      rata_tugas: r1_(nilai.tugas), rata_uh: r1_(nilai.uh), nilai_uts: r1_(nilai.uts), nilai_uas: r1_(nilai.uas),
      persen_hadir: r0_(persen), hadir: rekapH, total_hadir: hs.length,
      nilai_akhir: lengkap ? naBulat : null, na_sementara: naBulat, lengkap: lengkap, kurang: kurang,
      status: status, predikat: lengkap ? predikat_(naBulat, kkm) : '-',
      batas: batas, perlu_perbaikan: perlu, nilai_perbaikan: nPerb, tidak_kumpul: !!tk, tenggat_perbaikan: tk ? tk.tenggat : '', nilai_rapor: rapor,
      // aturan baru: nilai yang naik lewat perbaikan predikatnya paling tinggi C (mengikuti capaian asli)
      predikat_rapor: rapor === null ? '-' : v2 && perlu && nPerb !== null ? predikatPerbaikan_(predikat_(rapor, kkm)) : predikat_(rapor, kkm), status_perbaikan: stPerb,
      rata: r1_(avg_(semua)), trend: trend_(semua), series: series, awal: awal, per_materi: perMateri,
      deskripsi: desk[s.siswa_id] !== undefined && desk[s.siswa_id] !== '' ? desk[s.siswa_id] : auto, deskripsi_auto: auto
    };
  });
  return { kkm: kkm, mode: mode, batas: batas, bobot: bobot, w: w, penilaian: pen, rows: rows, kelengkapan: sel ? Math.round(terisi / sel * 100) : 0, aturan_baru: v2 };
}

// ---------- Input nilai ----------
function cariPenilaian_(ta_id, d) {
  return penKM_(ta_id, d.kelas_id, d.mapel_id).filter(function (p) {
    return p.jenis === d.jenis && String(p.tanggal) === String(d.tanggal) && String(p.pertemuan_ke) === String(d.pertemuan_ke) && String(p.materi_id || '') === String(d.materi_id || '');
  })[0] || null;
}
function labelPenilaian_(p) {
  var m = by_('Materi', 'materi_id', p.materi_id);
  return (p.judul || JENIS_NILAI[p.jenis]) + (m ? ' · ' + m.nama_materi : '');
}
function apiNilaiLembar_(ctx, d) {
  var ta = resolveTa_(d);
  cekBaca_(ctx, d.kelas_id, d.mapel_id, ta);
  var pen = d.penilaian_id ? by_('Penilaian', 'penilaian_id', d.penilaian_id) : (d.jenis && d.tanggal ? cariPenilaian_(ta.ta_id, d) : null);
  if (pen && pen.jenis === JENIS_PERBAIKAN) pen = null;
  var nilai = {};
  if (pen) (groupBy_('Nilai', 'penilaian_id')[pen.penilaian_id] || []).forEach(function (n) {
    nilai[n.siswa_id] = { nilai_id: n.nilai_id, nilai_awal: num_(n.nilai_awal), nilai_remedial: num_(n.nilai_remedial), tgl_remedial: n.tgl_remedial, catatan: n.catatan };
  });
  var semua = penKM_(ta.ta_id, d.kelas_id, d.mapel_id);
  var maxP = semua.reduce(function (m, p) { return Math.max(m, num_(p.pertemuan_ke) || 0); }, 0);
  var jml = groupBy_('Nilai', 'penilaian_id');
  return ok_({
    penilaian: pen, kkm: kkm_(d.mapel_id, d.kelas_id), aturan_remedial: setting_('aturan_remedial'),
    siswa: siswaKelas_(d.kelas_id, ta.ta_id).map(function (s) { return { siswa_id: s.siswa_id, nis: s.nis, nama: s.nama }; }),
    nilai: nilai, terkunci: pen ? terkunci_(d.kelas_id, d.mapel_id, ta.ta_id, pen.jenis) : terkunci_(d.kelas_id, d.mapel_id, ta.ta_id, d.jenis),
    bisa_tulis: ta.status === 'Aktif' && bisaTulis_(ctx.user, d.kelas_id, d.mapel_id, ta.ta_id),
    pertemuan_berikut: maxP + 1,
    riwayat: semua.slice().reverse().slice(0, 30).map(function (p) {
      return { penilaian_id: p.penilaian_id, tanggal: p.tanggal, pertemuan_ke: p.pertemuan_ke, jenis: p.jenis, materi_id: p.materi_id, judul: p.judul, label: labelPenilaian_(p), terisi: (jml[p.penilaian_id] || []).filter(function (n) { return num_(n.nilai_awal) !== null; }).length };
    })
  });
}

function apiNilaiSimpan_(ctx, d) {
  var ta = resolveTa_(d); assertTaAktif_(ta);
  var h = d.penilaian || {};
  cekTulis_(ctx, h.kelas_id, h.mapel_id, ta);
  if (!JENIS_NILAI[h.jenis]) return fail_('Jenis penilaian tidak dikenal.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(h.tanggal))) return fail_('Tanggal penilaian tidak valid.');
  cekTanggalSemester_(ta, String(h.tanggal));
  if (terkunci_(h.kelas_id, h.mapel_id, ta.ta_id, h.jenis)) return fail_('Nilai sudah difinalisasi dan terkunci. Ajukan perubahan ke bagian kurikulum.', 'LOCKED');
  var pen = h.penilaian_id ? by_('Penilaian', 'penilaian_id', h.penilaian_id) : cariPenilaian_(ta.ta_id, h);
  if (pen && pen.jenis === JENIS_PERBAIKAN) return fail_('Penilaian tidak ditemukan.');
  if (pen && (pen.kelas_id !== h.kelas_id || pen.mapel_id !== h.mapel_id)) return fail_('Data penilaian tidak cocok.');
  var header = { tanggal: h.tanggal, pertemuan_ke: num_(h.pertemuan_ke) || 1, jenis: h.jenis, judul: str_(h.judul), materi_id: h.materi_id || '' };
  if (!pen) {
    pen = ins_('Penilaian', [Object.assign({ penilaian_id: id_('PNL'), mapel_id: h.mapel_id, kelas_id: h.kelas_id, user_id: ctx.user.user_id, ta_id: ta.ta_id, dibuat_pada: nowStr_() }, header)])[0];
  } else {
    var beda = Object.keys(header).some(function (k) { return String(pen[k]) !== String(header[k]); });
    if (beda) pen = upd_('Penilaian', 'penilaian_id', pen.penilaian_id, header) || pen;
  }
  var kelasSiswa = {}; siswaKelas_(h.kelas_id).forEach(function (s) { kelasSiswa[s.siswa_id] = s; });
  var ada = {}; (groupBy_('Nilai', 'penilaian_id')[pen.penilaian_id] || []).forEach(function (n) { ada[n.siswa_id] = n; });
  var baru = [], ubah = [], hasil = {}, nUbah = 0;
  arr_(d.rows).forEach(function (r) {
    var s = kelasSiswa[r.siswa_id]; if (!s) return;
    var v = r.nilai_awal === '' || r.nilai_awal === null || r.nilai_awal === undefined ? '' : num_(r.nilai_awal);
    if (v !== '' && (v === null || v < 0 || v > 100)) err_('Nilai ' + s.nama + ' harus 0–100.');
    var cat = r.catatan === undefined ? null : str_(r.catatan).slice(0, 300);
    var lama = ada[r.siswa_id];
    if (lama) {
      var patch = { nilai_awal: v, diubah_pada: nowStr_() };
      if (cat !== null) patch.catatan = cat;
      if (String(lama.nilai_awal) !== String(v) || (cat !== null && cat !== String(lama.catatan))) {
        ubah.push({ id: lama.nilai_id, patch: patch });
        if (num_(lama.nilai_awal) !== null && String(lama.nilai_awal) !== String(v)) {
          nUbah++;
          log_(ctx, 'Perubahan Nilai', 'Nilai ' + JENIS_NILAI[pen.jenis] + ' ' + namaMapel_(pen.mapel_id) + ' ' + namaKelas_(pen.kelas_id), 'Siswa: ' + s.nama, lama.nilai_awal, v);
        }
      }
      hasil[r.siswa_id] = lama.nilai_id;
    } else if (v !== '' || cat) {
      var row = { nilai_id: id_('NIL'), penilaian_id: pen.penilaian_id, siswa_id: r.siswa_id, nilai_awal: v, nilai_remedial: '', tgl_remedial: '', catatan: cat || '', diubah_pada: nowStr_() };
      baru.push(row); hasil[r.siswa_id] = row.nilai_id;
    }
  });
  if (ubah.length) updMany_('Nilai', 'nilai_id', ubah);
  if (baru.length) { ins_('Nilai', baru); log_(ctx, 'Input Nilai', 'Input nilai ' + JENIS_NILAI[pen.jenis] + ' ' + namaMapel_(pen.mapel_id) + ' ' + namaKelas_(pen.kelas_id), baru.length + ' siswa · ' + tglIndo_(pen.tanggal)); }
  return ok_({ penilaian_id: pen.penilaian_id, nilai: hasil, diubah: nUbah }, 'Nilai tersimpan.');
}

function apiNilaiRemedial_(ctx, d) {
  var ta = resolveTa_(d); assertTaAktif_(ta);
  var pen = by_('Penilaian', 'penilaian_id', d.penilaian_id); if (!pen || pen.jenis === JENIS_PERBAIKAN) return fail_('Penilaian tidak ditemukan.');
  cekTulis_(ctx, pen.kelas_id, pen.mapel_id, ta);
  if (terkunci_(pen.kelas_id, pen.mapel_id, ta.ta_id, pen.jenis)) return fail_('Nilai sudah terkunci.', 'LOCKED');
  var n = (groupBy_('Nilai', 'penilaian_id')[pen.penilaian_id] || []).filter(function (x) { return x.siswa_id === d.siswa_id; })[0];
  if (!n) return fail_('Isi nilai awal terlebih dahulu.');
  var kkm = kkm_(pen.mapel_id, pen.kelas_id);
  if (num_(n.nilai_awal) >= kkm) return fail_('Remedial hanya untuk nilai di bawah KKM (' + kkm + ').');
  var rem = d.nilai_remedial === '' ? '' : num_(d.nilai_remedial);
  if (rem !== '' && (rem === null || rem < 0 || rem > 100)) return fail_('Nilai remedial harus 0–100.');
  var tgl = rem === '' ? '' : (d.tgl_remedial || today_());
  upd_('Nilai', 'nilai_id', n.nilai_id, { nilai_remedial: rem, tgl_remedial: tgl, diubah_pada: nowStr_() });
  var s = by_('Siswa', 'siswa_id', d.siswa_id);
  log_(ctx, 'Remedial', 'Remedial ' + JENIS_NILAI[pen.jenis] + ' ' + namaMapel_(pen.mapel_id) + ' ' + namaKelas_(pen.kelas_id), 'Siswa: ' + (s ? s.nama : ''), n.nilai_awal, rem);
  var ef = efektif_({ nilai_awal: n.nilai_awal, nilai_remedial: rem }, kkm, setting_('aturan_remedial'));
  return ok_({ nilai_efektif: ef }, 'Nilai remedial tersimpan.');
}

function apiNilaiHapus_(ctx, d) {
  var ta = resolveTa_(d); assertTaAktif_(ta);
  var pen = by_('Penilaian', 'penilaian_id', d.penilaian_id); if (!pen || pen.jenis === JENIS_PERBAIKAN) return fail_('Penilaian tidak ditemukan.');
  cekTulis_(ctx, pen.kelas_id, pen.mapel_id, ta);
  if (terkunci_(pen.kelas_id, pen.mapel_id, ta.ta_id, pen.jenis)) return fail_('Nilai sudah terkunci.', 'LOCKED');
  var n = del_('Nilai', function (x) { return x.penilaian_id === pen.penilaian_id; });
  del_('Penilaian', function (x) { return x.penilaian_id === pen.penilaian_id; });
  log_(ctx, 'Perubahan Nilai', 'Menghapus penilaian ' + labelPenilaian_(pen), namaMapel_(pen.mapel_id) + ' ' + namaKelas_(pen.kelas_id) + ' · ' + n + ' nilai');
  return ok_(null, 'Penilaian dihapus.');
}

function apiMateriTambah_(ctx, d) {
  var ta = taAktif_();
  var nama = str_(d.nama_materi); if (nama.length < 2) return fail_('Nama materi terlalu pendek.');
  if (!by_('Mapel', 'mapel_id', d.mapel_id)) return fail_('Mapel tidak dikenal.');
  if (!isAdmin_(ctx.user) && !penugasanUser_(ctx.user.user_id, ta ? ta.ta_id : '').some(function (p) { return p.mapel_id === d.mapel_id; })) return fail_('Anda tidak mengampu mapel ini.');
  var tingkat = num_(d.tingkat) || '';
  var urutan = all_('Materi').filter(function (m) { return m.mapel_id === d.mapel_id && String(m.tingkat) === String(tingkat); }).length + 1;
  var m = ins_('Materi', [{ materi_id: id_('MTR'), mapel_id: d.mapel_id, tingkat: tingkat, semester: d.semester || (ta ? ta.semester : ''), urutan: urutan, nama_materi: nama }])[0];
  log_(ctx, 'Data Master', 'Menambah materi', namaMapel_(d.mapel_id) + ' kelas ' + tingkat + ': ' + nama);
  return ok_({ materi: m }, 'Materi ditambahkan.');
}
// Guru mengganti nama materi pada mapel yang diampunya (berlaku juga di Input Nilai; jurnal lama tidak berubah)
function apiMateriUbah_(ctx, d) {
  var m = by_('Materi', 'materi_id', d.materi_id); if (!m) return fail_('Materi tidak ditemukan.');
  var nama = str_(d.nama_materi); if (nama.length < 2) return fail_('Nama materi terlalu pendek.');
  var ta = taAktif_();
  if (!isAdmin_(ctx.user) && !penugasanUser_(ctx.user.user_id, ta ? ta.ta_id : '').some(function (p) { return p.mapel_id === m.mapel_id; })) return fail_('Anda tidak mengampu mapel ini.');
  if (all_('Materi').some(function (x) { return x.materi_id !== m.materi_id && x.mapel_id === m.mapel_id && String(x.tingkat) === String(m.tingkat) && str_(x.nama_materi).toLowerCase() === nama.toLowerCase(); })) return fail_('Nama materi itu sudah ada di daftar.');
  if (nama === str_(m.nama_materi)) return ok_({ materi: m }, 'Tidak ada perubahan.');
  upd_('Materi', 'materi_id', m.materi_id, { nama_materi: nama });
  log_(ctx, 'Data Master', 'Mengganti nama materi', namaMapel_(m.mapel_id) + ' kelas ' + m.tingkat + ': ' + m.nama_materi + ' → ' + nama);
  return ok_({ materi: Object.assign({}, m, { nama_materi: nama }) }, 'Nama materi diperbarui.');
}

// ---------- Kehadiran ----------
function apiHadirLembar_(ctx, d) {
  var ta = resolveTa_(d);
  cekBaca_(ctx, d.kelas_id, d.mapel_id, ta);
  var semua = hadirKM_(ta.ta_id, d.kelas_id, d.mapel_id);
  var map = {};
  semua.filter(function (h) { return h.tanggal === d.tanggal && String(h.pertemuan_ke) === String(d.pertemuan_ke); })
    .forEach(function (h) { map[h.siswa_id] = { status: h.status, keterangan: h.keterangan }; });
  var sesi = {}; semua.forEach(function (h) { sesi[h.tanggal + '|' + h.pertemuan_ke] = { tanggal: h.tanggal, pertemuan_ke: num_(h.pertemuan_ke) }; });
  var daftar = Object.keys(sesi).map(function (k) { return sesi[k]; }).sort(function (a, b) { return b.tanggal.localeCompare(a.tanggal); });
  var maxP = daftar.reduce(function (m, x) { return Math.max(m, x.pertemuan_ke || 0); }, 0);
  return ok_({
    siswa: siswaKelas_(d.kelas_id, ta.ta_id).map(function (s) { return { siswa_id: s.siswa_id, nis: s.nis, nama: s.nama }; }),
    data: map, tersimpan: Object.keys(map).length > 0, sesi: daftar, pertemuan_berikut: maxP + 1,
    bisa_tulis: ta.status === 'Aktif' && bisaTulis_(ctx.user, d.kelas_id, d.mapel_id, ta.ta_id) && !terkunci_(d.kelas_id, d.mapel_id, ta.ta_id, '')
  });
}
function apiHadirSimpan_(ctx, d) {
  var ta = resolveTa_(d); assertTaAktif_(ta);
  cekTulis_(ctx, d.kelas_id, d.mapel_id, ta);
  if (terkunci_(d.kelas_id, d.mapel_id, ta.ta_id, '')) return fail_('Nilai akhir sudah final; kehadiran terkunci.', 'LOCKED');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(d.tanggal))) return fail_('Tanggal tidak valid.');
  cekTanggalSemester_(ta, String(d.tanggal));
  var p = num_(d.pertemuan_ke) || 1;
  var kelasSiswa = {}; siswaKelas_(d.kelas_id).forEach(function (s) { kelasSiswa[s.siswa_id] = 1; });
  var ada = {};
  hadirKM_(ta.ta_id, d.kelas_id, d.mapel_id).forEach(function (h) { if (h.tanggal === d.tanggal && String(h.pertemuan_ke) === String(p)) ada[h.siswa_id] = h; });
  var rows = arr_(d.rows).filter(function (r) { return kelasSiswa[r.siswa_id] && ['H', 'S', 'I', 'A'].indexOf(r.status) >= 0; });
  var ubah = [], baru = [];
  rows.forEach(function (r) {
    var ket = str_(r.keterangan).slice(0, 200), lama = ada[r.siswa_id];
    if (lama) { if (lama.status !== r.status || String(lama.keterangan) !== ket) ubah.push({ id: lama.hadir_id, patch: { status: r.status, keterangan: ket, user_id: ctx.user.user_id } }); }
    else baru.push({ hadir_id: id_('HDR'), tanggal: d.tanggal, pertemuan_ke: p, kelas_id: d.kelas_id, mapel_id: d.mapel_id, user_id: ctx.user.user_id, siswa_id: r.siswa_id, status: r.status, keterangan: ket, ta_id: ta.ta_id });
  });
  if (ubah.length) updMany_('Kehadiran', 'hadir_id', ubah);
  if (baru.length) ins_('Kehadiran', baru);
  var c = { H: 0, S: 0, I: 0, A: 0 }; rows.forEach(function (r) { c[r.status]++; });
  log_(ctx, 'Kehadiran', 'Kehadiran ' + namaMapel_(d.mapel_id) + ' ' + namaKelas_(d.kelas_id), tglIndo_(d.tanggal) + ' · H' + c.H + ' S' + c.S + ' I' + c.I + ' A' + c.A);
  return ok_(c, 'Kehadiran tersimpan.');
}

// ---------- Bobot nilai ----------
function bobotTerkunci_(uid, mapel_id, ta_id) {
  return penugasanUser_(uid, ta_id).some(function (p) { return p.mapel_id === mapel_id && terkunci_(p.kelas_id, mapel_id, ta_id, ''); });
}
// Finalisasi bobot dicatat di StatusFinal (jenis 'BOBOT', kelas kosong) — tanpa sheet/kolom baru.
// Status: 'Final' (terkunci) atau 'Dibuka' (pengajuan perubahan disetujui kurikulum); tanpa baris = belum difinalisasi.
var JENIS_BOBOT = 'BOBOT';
function bobotFinalRow_(uid, mapel_id, ta_id) {
  return all_('StatusFinal').filter(function (f) { return f.jenis === JENIS_BOBOT && f.user_id === uid && f.mapel_id === mapel_id && f.ta_id === ta_id; })[0] || null;
}
// Tanpa catatan finalisasi tetapi nilai akhir sudah final di salah satu kelas (data sebelum fitur ini) = bobot sudah terkunci → dianggap final
function bobotFinal_(uid, mapel_id, ta_id) { if (aturanBaruTa_(ta_id)) return true; var f = bobotFinalRow_(uid, mapel_id, ta_id); return f ? f.status === 'Final' : bobotTerkunci_(uid, mapel_id, ta_id); }
function infoBobotFinal_(uid, mapel_id, ta_id) {
  var f = bobotFinalRow_(uid, mapel_id, ta_id);
  // pengajuan terbaru (bila waktunya sama, yang tercatat paling akhir)
  var p = f ? all_('PengajuanPerubahan').filter(function (x) { return x.final_id === f.final_id; }).reduce(function (a, b) { return !a || String(b.tgl_diajukan) >= String(a.tgl_diajukan) ? b : a; }, null) : null;
  return {
    status_bobot: f ? f.status : bobotTerkunci_(uid, mapel_id, ta_id) ? 'Final' : 'Belum', tgl_final_bobot: f && f.status === 'Final' ? f.tgl_final : '',
    pengajuan: p ? { status: p.status, alasan: p.alasan, tgl_diajukan: p.tgl_diajukan, tgl_diproses: p.tgl_diproses, catatan_proses: p.catatan_proses } : null
  };
}
function teksBobot_(o) { return 'T' + o.b_tugas + ' UH' + o.b_uh + ' UTS' + o.b_uts + ' UAS' + o.b_uas + ' H' + o.b_hadir; }
function apiBobotList_(ctx, d) {
  var ta = resolveTa_(d), uid = ctx.user.user_id;
  var mapel = uniq_(penugasanUser_(uid, ta.ta_id).map(function (p) { return p.mapel_id; }));
  return ok_({
    ta_label: taLabel_(ta), uji_coba: ujiCoba_(ta), bobot_sekolah: aturanBaru_(ta), pesan_bobot_sekolah: aturanBaru_(ta) ? pesanBobotSekolah_() : '', aturan_baru_mulai: teksMulaiAturan_(),
    list: mapel.map(function (m) {
      var kelas = penugasanUser_(uid, ta.ta_id).filter(function (p) { return p.mapel_id === m; }).map(function (p) { return by_('Kelas', 'kelas_id', p.kelas_id); }).filter(Boolean).sort(urutKelas_);
      return Object.assign({ mapel_id: m, nama_mapel: namaMapel_(m), kkm: labelKkm_(m, kelas), kelas: kelas.map(function (k) { return k.nama_kelas; }), bobot: aturanBaru_(ta) ? bobotSekolah_(m) : bobotUser_(uid, m, ta.ta_id), terkunci: bobotTerkunci_(uid, m, ta.ta_id),
        bobot_berikut: !aturanBaru_(ta) && str_(setting_('aturan_baru_mulai')) ? bobotSekolah_(m) : null }, aturanBaru_(ta) ? { status_bobot: 'Final', tgl_final_bobot: '', pengajuan: null } : infoBobotFinal_(uid, m, ta.ta_id));
    })
  });
}
function apiBobotSimpan_(ctx, d) {
  var ta = resolveTa_(d); assertTaAktif_(ta);
  var uid = ctx.user.user_id;
  if (aturanBaru_(ta)) return fail_(pesanBobotSekolah_(), 'LOCKED');
  if (!penugasanUser_(uid, ta.ta_id).some(function (p) { return p.mapel_id === d.mapel_id; })) return fail_('Anda tidak mengampu mapel ini.');
  if (bobotTerkunci_(uid, d.mapel_id, ta.ta_id)) return fail_('Bobot terkunci karena nilai sudah final.', 'LOCKED');
  if (bobotFinal_(uid, d.mapel_id, ta.ta_id)) return fail_('Bobot sudah difinalisasi. Untuk mengubahnya, ajukan perubahan ke bagian kurikulum.', 'LOCKED');
  var b = {}, total = 0;
  Object.keys(BOBOT_DEFAULT).forEach(function (k) { var v = num_(d[k]); if (v === null || v < 0 || v > 100) err_('Bobot harus 0–100.'); b[k] = v; total += v; });
  if (Math.abs(total - 100) > 0.001) return fail_('Total bobot harus tepat 100% (sekarang ' + total + '%).');
  var lama = all_('Bobot').filter(function (x) { return x.user_id === uid && x.mapel_id === d.mapel_id && x.ta_id === ta.ta_id; })[0];
  var teks = function (o) { return 'T' + o.b_tugas + ' UH' + o.b_uh + ' UTS' + o.b_uts + ' UAS' + o.b_uas + ' H' + o.b_hadir; };
  if (lama) upd_('Bobot', 'bobot_id', lama.bobot_id, b);
  else ins_('Bobot', [Object.assign({ bobot_id: id_('BBT'), user_id: uid, mapel_id: d.mapel_id, ta_id: ta.ta_id }, b)]);
  log_(ctx, 'Bobot Nilai', 'Mengatur bobot ' + namaMapel_(d.mapel_id), taLabel_(ta), lama ? teks(lama) : 'bawaan', teks(b));
  return ok_(b, 'Bobot nilai tersimpan.');
}
// Guru mengunci bobot. Angka di layar (bila dikirim) disimpan sekaligus dalam satu panggilan.
function apiBobotFinal_(ctx, d) {
  var ta = resolveTa_(d); assertTaAktif_(ta);
  var uid = ctx.user.user_id, nm = namaMapel_(d.mapel_id);
  if (aturanBaru_(ta)) return fail_(pesanBobotSekolah_());
  if (!penugasanUser_(uid, ta.ta_id).some(function (p) { return p.mapel_id === d.mapel_id; })) return fail_('Anda tidak mengampu mapel ini.');
  var f = bobotFinalRow_(uid, d.mapel_id, ta.ta_id);
  if (bobotFinal_(uid, d.mapel_id, ta.ta_id)) return fail_('Bobot ' + nm + ' sudah final.');
  var lama = all_('Bobot').filter(function (x) { return x.user_id === uid && x.mapel_id === d.mapel_id && x.ta_id === ta.ta_id; })[0];
  var kini = bobotUser_(uid, d.mapel_id, ta.ta_id), b = {}, total = 0;
  var kirim = Object.keys(BOBOT_DEFAULT).some(function (k) { return d[k] !== undefined && d[k] !== null && d[k] !== ''; });
  Object.keys(BOBOT_DEFAULT).forEach(function (k) {
    var v = kirim ? num_(d[k]) : kini[k];
    if (v === null || v < 0 || v > 100) err_('Bobot harus 0–100.');
    b[k] = v; total += v;
  });
  if (Math.abs(total - 100) > 0.001) return fail_('Total bobot harus tepat 100% (sekarang ' + total + '%).');
  var berubah = Object.keys(BOBOT_DEFAULT).some(function (k) { return kini[k] !== b[k]; });
  if (berubah && bobotTerkunci_(uid, d.mapel_id, ta.ta_id)) return fail_('Bobot terkunci karena nilai sudah final; angkanya tidak bisa diubah.', 'LOCKED');
  // bobot bawaan pun dicatat sebagai baris tersendiri agar yang dikunci tidak ikut berubah bila bawaan sekolah diganti
  if (lama) { if (berubah) upd_('Bobot', 'bobot_id', lama.bobot_id, b); }
  else ins_('Bobot', [Object.assign({ bobot_id: id_('BBT'), user_id: uid, mapel_id: d.mapel_id, ta_id: ta.ta_id }, b)]);
  var now = nowStr_();
  if (f) upd_('StatusFinal', 'final_id', f.final_id, { status: 'Final', tgl_final: now });
  else ins_('StatusFinal', [{ final_id: id_('FNL'), user_id: uid, mapel_id: d.mapel_id, kelas_id: '', ta_id: ta.ta_id, jenis: JENIS_BOBOT, periode: taLabel_(ta), status: 'Final', tgl_final: now, file_url: '' }]);
  log_(ctx, 'Bobot Nilai', 'Finalisasi bobot ' + nm, taLabel_(ta), lama || f ? teksBobot_(kini) : 'bawaan', teksBobot_(b) + ' (Final)');
  b.tersimpan = true;
  return ok_(Object.assign({ bobot: b }, infoBobotFinal_(uid, d.mapel_id, ta.ta_id)), 'Bobot ' + nm + ' difinalisasi dan dikunci.');
}
// Guru meminta izin kurikulum untuk mengubah bobot yang sudah final
function apiBobotAjukan_(ctx, d) {
  var ta = resolveTa_(d); assertTaAktif_(ta);
  var uid = ctx.user.user_id, nm = namaMapel_(d.mapel_id);
  if (!penugasanUser_(uid, ta.ta_id).some(function (p) { return p.mapel_id === d.mapel_id; })) return fail_('Anda tidak mengampu mapel ini.');
  if (aturanBaru_(ta)) return fail_(pesanBobotSekolah_() + ' Perubahan bobot hanya melalui bagian kurikulum.');
  if (!bobotFinal_(uid, d.mapel_id, ta.ta_id)) return fail_('Bobot belum final; Anda masih bisa mengubahnya langsung.');
  var alasan = str_(d.alasan); if (alasan.length < 10) return fail_('Tuliskan alasan perubahan minimal 10 karakter.');
  var f = bobotFinalRow_(uid, d.mapel_id, ta.ta_id);
  if (!f) f = ins_('StatusFinal', [{ final_id: id_('FNL'), user_id: uid, mapel_id: d.mapel_id, kelas_id: '', ta_id: ta.ta_id, jenis: JENIS_BOBOT, periode: taLabel_(ta), status: 'Final', tgl_final: '', file_url: '' }])[0];
  if (all_('PengajuanPerubahan').some(function (p) { return p.final_id === f.final_id && p.status === 'Menunggu'; })) return fail_('Masih ada pengajuan yang menunggu persetujuan.');
  ins_('PengajuanPerubahan', [{ pengajuan_id: id_('PGJ'), final_id: f.final_id, user_id: uid, alasan: alasan.slice(0, 800), status: 'Menunggu', diproses_oleh: '', tgl_diajukan: nowStr_(), tgl_diproses: '', catatan_proses: '' }]);
  log_(ctx, 'Pengajuan', 'Mengajukan perubahan bobot nilai ' + nm, alasan.slice(0, 120));
  emailPengajuanBaru_(ctx, 'bobot nilai ' + nm, alasan, ta);
  return ok_(infoBobotFinal_(uid, d.mapel_id, ta.ta_id), 'Pengajuan perubahan bobot terkirim ke bagian kurikulum.');
}

// ---------- Rekap nilai akhir & finalisasi ----------
function apiRekap_(ctx, d) {
  var ta = resolveTa_(d);
  cekBaca_(ctx, d.kelas_id, d.mapel_id, ta);
  var mode = d.mode === 'UTS' ? 'UTS' : 'AKHIR';
  // Pratinjau: hitung dengan aturan baru tanpa menyimpan apa pun (untuk uji coba sebelum berlaku)
  var pratinjau = !!d.pratinjau && !aturanBaru_(ta) && !!str_(setting_('aturan_baru_mulai'));
  var rek = hitungRekap_(ta.ta_id, d.kelas_id, d.mapel_id, mode, pratinjau ? { aturanBaru: true } : {});
  var f = statusFinal_(d.kelas_id, d.mapel_id, ta.ta_id, mode === 'UTS' ? 'NILAI_UTS' : 'NILAI_AKHIR');
  var snap = {};
  if (f && f.status === 'Final' && !pratinjau) all_('SnapshotNilai').filter(function (x) { return x.final_id === f.final_id; }).forEach(function (x) { snap[x.siswa_id] = x; });
  rek.rows.forEach(function (r) {
    var s = snap[r.siswa_id]; if (!s) return;
    r.nilai_akhir = num_(s.nilai_akhir); r.status = s.status; r.predikat = s.predikat; r.deskripsi = s.deskripsi; r.lengkap = true; r.dari_snapshot = true;
    // komponen ikut dari arsip agar angka yang tampil sama persis dengan yang dikunci saat finalisasi
    r.rata_tugas = num_(s.rata_tugas); r.rata_uh = num_(s.rata_uh); r.nilai_uts = num_(s.nilai_uts); r.nilai_uas = num_(s.nilai_uas); r.persen_hadir = num_(s.persen_hadir);
    if (mode === 'AKHIR') {
      // Finalisasi lama (sebelum ada batas rapor) tidak punya kolom ini: nilai rapornya = nilai akhir saat itu
      var nr = num_(s.nilai_rapor), np = num_(s.nilai_perbaikan), tmFinal = s.nilai_perbaikan === 'TM';
      r.nilai_rapor = nr !== null ? nr : r.nilai_akhir; r.nilai_perbaikan = np; r.predikat_rapor = predikat_(r.nilai_rapor, rek.kkm);
      r.tidak_kumpul = tmFinal; r.tenggat_perbaikan = tmFinal ? r.tenggat_perbaikan : '';
      r.perlu_perbaikan = r.batas !== null && r.nilai_akhir !== null && r.nilai_akhir < r.batas && nr !== null && (nr > r.nilai_akhir || tmFinal);
      if (rek.aturan_baru) {
        r.status_perbaikan = statusPerbaikan_(r.perlu_perbaikan, np, tmFinal, rek.kkm);
        if (r.perlu_perbaikan && np !== null) r.predikat_rapor = predikatPerbaikan_(r.predikat_rapor);
      }
    }
  });
  var pengajuan = f ? all_('PengajuanPerubahan').filter(function (p) { return p.final_id === f.final_id; }).sort(function (a, b) { return String(b.tgl_diajukan).localeCompare(a.tgl_diajukan); })[0] : null;
  var hitung = { tuntas: 0, belum: 0, kurang: 0, perlu_perbaikan: 0, belum_perbaikan: 0, tidak_kumpul: 0, tuntas_perbaikan: 0, lanjutan: 0 };
  rek.rows.forEach(function (r) {
    if (r.status === 'Tuntas') hitung.tuntas++; else if (r.status === 'Belum Tuntas') hitung.belum++; else hitung.kurang++;
    if (r.perlu_perbaikan) {
      hitung.perlu_perbaikan++;
      if (r.tidak_kumpul) hitung.tidak_kumpul++; else if (r.nilai_perbaikan === null) hitung.belum_perbaikan++;
      if (r.status_perbaikan === 'tuntas') hitung.tuntas_perbaikan++; else if (r.status_perbaikan === 'lanjutan') hitung.lanjutan++;
      // nomor WA orang tua hanya untuk siswa yang perlu tugas perbaikan (tombol "Kabari orang tua")
      var sw = by_('Siswa', 'siswa_id', r.siswa_id) || {}, wa = normWa_(sw.wa_ortu);
      r.wa_ortu = waValid_(wa) ? wa : ''; r.nama_ortu = sw.nama_ortu || '';
    }
  });
  return ok_({
    kkm: rek.kkm, mode: mode, batas: rek.batas, bobot: rek.bobot, bobot_final: bobotFinal_(pengampu_(d.kelas_id, d.mapel_id, ta.ta_id), d.mapel_id, ta.ta_id), uji_coba: ujiCoba_(ta), rows: rek.rows.map(function (r) { delete r.series; delete r.awal; return r; }), ringkas: hitung,
    status: f ? f.status : 'Draft', final: f, pengajuan: pengajuan, ta_label: taLabel_(ta),
    aturan_baru: rek.aturan_baru, pratinjau: pratinjau, aturan_baru_mulai: aturanBaru_(ta) ? '' : teksMulaiAturan_(), bobot_sekolah: !!rek.bobot.sekolah, profil_bobot: rek.bobot.profil || '',
    bisa_tulis: ta.status === 'Aktif' && bisaTulis_(ctx.user, d.kelas_id, d.mapel_id, ta.ta_id)
  });
}
function apiRekapDeskripsi_(ctx, d) {
  var ta = resolveTa_(d); assertTaAktif_(ta);
  cekTulis_(ctx, d.kelas_id, d.mapel_id, ta);
  var mode = d.mode === 'UTS' ? 'UTS' : 'AKHIR';
  var f = statusFinal_(d.kelas_id, d.mapel_id, ta.ta_id, mode === 'UTS' ? 'NILAI_UTS' : 'NILAI_AKHIR');
  if (f && f.status === 'Final') return fail_('Nilai sudah final.', 'LOCKED');
  var ada = all_('DeskripsiRapor').filter(function (x) { return x.siswa_id === d.siswa_id && x.mapel_id === d.mapel_id && x.ta_id === ta.ta_id && x.mode === mode; })[0];
  var isi = str_(d.isi).slice(0, 600);
  if (ada) upd_('DeskripsiRapor', 'desk_id', ada.desk_id, { isi: isi, diubah_pada: nowStr_() });
  else ins_('DeskripsiRapor', [{ desk_id: id_('DSK'), siswa_id: d.siswa_id, mapel_id: d.mapel_id, ta_id: ta.ta_id, mode: mode, isi: isi, diubah_pada: nowStr_() }]);
  return ok_(null, 'Deskripsi tersimpan.');
}
// Nilai tugas perbaikan rapor untuk siswa yang nilai akhir semesternya di bawah batas
// Nilai tugas perbaikan rapor. Satu siswa ({siswa_id, nilai}) atau banyak sekaligus ({rows:[{siswa_id, nilai}]})
// → satu permintaan & satu kali tulis ke Sheets untuk semua baris.
function apiRekapPerbaikan_(ctx, d) {
  var ta = resolveTa_(d); assertTaAktif_(ta);
  cekTulis_(ctx, d.kelas_id, d.mapel_id, ta);
  var f = statusFinal_(d.kelas_id, d.mapel_id, ta.ta_id, 'NILAI_AKHIR');
  if (f && f.status === 'Final') return fail_('Nilai sudah final.', 'LOCKED');
  // Setiap baris: { siswa_id, nilai } untuk nilai tugas perbaikan, atau { siswa_id, tm: true, tenggat: 'YYYY-MM-DD' }
  // untuk menandai "Tidak mengumpulkan" beserta tenggat kesempatan terakhir. Nilai kosong tanpa tm = hapus.
  var satu = !Array.isArray(d.rows), input = satu ? [{ siswa_id: d.siswa_id, nilai: d.nilai, tm: d.tm, tenggat: d.tenggat }] : d.rows;
  if (input.length > 100) return fail_('Terlalu banyak nilai dalam satu kiriman.');
  // validasi semua dulu: bila ada satu yang salah, tidak ada yang ditulis
  var daftar = [], posisi = {};
  for (var i = 0; i < input.length; i++) {
    var it = input[i] || {}, s = by_('Siswa', 'siswa_id', it.siswa_id);
    if (!s || s.kelas_id !== d.kelas_id) return fail_('Siswa tidak ada di kelas ini.');
    var tm = it.tm === true || it.tm === 'true' || it.tm === 1;
    var kosong = it.nilai === '' || it.nilai === null || it.nilai === undefined, v = kosong ? null : num_(it.nilai);
    if (tm && !kosong) return fail_('Pilih salah satu untuk ' + s.nama + ': nilai perbaikan atau tanda Tidak mengumpulkan.');
    if (!kosong && (v === null || v < 0 || v > 100)) return fail_('Nilai perbaikan ' + s.nama + ' harus 0–100.');
    if (v !== null) v = Math.round(v * 10) / 10;
    var tg = tm ? str_(it.tenggat) : '';
    if (tm && !/^\d{4}-\d{2}-\d{2}$/.test(tg)) return fail_('Isi tanggal tenggat kesempatan terakhir untuk ' + s.nama + '.');
    var item = { s: s, v: v, tm: tm, tg: tg };
    if (posisi[s.siswa_id] !== undefined) daftar[posisi[s.siswa_id]] = item;
    else { posisi[s.siswa_id] = daftar.length; daftar.push(item); }
  }
  var keluar = function (x) { return { siswa_id: x.s.siswa_id, nilai: x.v, tm: x.tm, tenggat: x.tg }; };
  var hasil = function (pesan) {
    if (satu) { var x = daftar[0] || { v: null, tm: false, tg: '' }; return ok_({ nilai: x.v, tm: x.tm, tenggat: x.tg }, pesan || (x.tm ? 'Ditandai tidak mengumpulkan tugas perbaikan.' : x.v === null ? 'Nilai perbaikan dihapus.' : 'Nilai perbaikan tersimpan.')); }
    return ok_({ rows: daftar.map(keluar) }, pesan || (daftar.length + ' data perbaikan tersimpan.'));
  };
  if (!daftar.length) return hasil('Tidak ada perubahan.');
  var pen = perbaikanKM_(ta.ta_id, d.kelas_id, d.mapel_id).pen;
  if (!pen) {
    if (daftar.every(function (x) { return x.v === null && !x.tm; })) return hasil();
    pen = ins_('Penilaian', [{ penilaian_id: id_('PNL'), tanggal: today_(), pertemuan_ke: '', jenis: JENIS_PERBAIKAN, judul: 'Perbaikan nilai rapor', materi_id: '', mapel_id: d.mapel_id, kelas_id: d.kelas_id, user_id: ctx.user.user_id, ta_id: ta.ta_id, dibuat_pada: nowStr_() }])[0];
  }
  var ada = {}; (groupBy_('Nilai', 'penilaian_id')[pen.penilaian_id] || []).forEach(function (n) { if (!ada[n.siswa_id]) ada[n.siswa_id] = n; });
  var tambah = [], ubah = [], hapus = {}, logs = [], now = nowStr_(), u = ctx.user, ket = namaMapel_(d.mapel_id) + ' ' + namaKelas_(d.kelas_id);
  daftar.forEach(function (x) {
    var n = ada[x.s.siswa_id], lama = n ? num_(n.nilai_awal) : null;
    var lamaTm = !!(n && lama === null && n.catatan === 'TM'), lamaTg = lamaTm ? str_(n.tgl_remedial) : '';
    if (x.tm ? lamaTm && lamaTg === x.tg : x.v === null ? !n : lama === x.v && !!n) return;      // tidak berubah
    var patch = x.tm ? { nilai_awal: '', catatan: 'TM', tgl_remedial: x.tg, diubah_pada: now } : { nilai_awal: x.v, catatan: '', tgl_remedial: '', diubah_pada: now };
    if (!x.tm && x.v === null) hapus[n.nilai_id] = 1;
    else if (n) ubah.push({ id: n.nilai_id, patch: patch });
    else tambah.push({ nilai_id: id_('NIL'), penilaian_id: pen.penilaian_id, siswa_id: x.s.siswa_id, nilai_awal: patch.nilai_awal, nilai_remedial: '', tgl_remedial: patch.tgl_remedial, catatan: patch.catatan, diubah_pada: now });
    logs.push({ log_id: id_('LOG'), waktu: now, user_id: u.user_id, nama_user: u.nama, kategori: 'Perubahan Nilai',
      aksi: (x.tm ? 'Tidak mengumpulkan tugas perbaikan ' : 'Nilai perbaikan rapor ') + x.s.nama + ' — ' + ket, data: taLabel_(ta),
      nilai_lama: lamaTm ? 'TM s.d. ' + lamaTg : lama === null ? '' : lama, nilai_baru: x.tm ? 'TM s.d. ' + x.tg : x.v === null ? '' : x.v });
  });
  if (tambah.length) ins_('Nilai', tambah);
  if (ubah.length) updMany_('Nilai', 'nilai_id', ubah);
  if (Object.keys(hapus).length) del_('Nilai', function (n) { return hapus[n.nilai_id] === 1; });
  if (logs.length) ins_('LogAktivitas', logs);
  return hasil(logs.length ? '' : 'Tidak ada perubahan.');
}
function emailKurikulum_() {
  return all_('Users').filter(function (u) { return u.peran === 'KURIKULUM' && u.status === 'Aktif' && emailValid_(u.email); }).map(function (u) { return u.email; });
}
// Kurikulum langsung tahu ada pengajuan baru (selain angka di menu Pengajuan Nilai)
function emailPengajuanBaru_(ctx, judul, alasan, ta) {
  kirimEmail_(emailKurikulum_(), '[SIGMA] Pengajuan perubahan ' + judul,
    tplEmail_('Pengajuan perubahan baru', '<p><b>' + esc_(ctx.user.nama) + '</b> mengajukan perubahan <b>' + esc_(judul) + '</b> (' + esc_(taLabel_(ta)) + ').</p><p>Alasan: <i>' + esc_(alasan.slice(0, 400)) + '</i></p><p>Setujui atau tolak di menu Pengajuan Nilai.</p>',
      'Tinjau Pengajuan', setting_('app_url') ? setting_('app_url') + '#/pengajuan' : ''));
}
function apiFinalisasi_(ctx, d) {
  var ta = resolveTa_(d); assertTaAktif_(ta);
  cekTulis_(ctx, d.kelas_id, d.mapel_id, ta);
  var mode = d.mode === 'UTS' ? 'UTS' : 'AKHIR', jenis = mode === 'UTS' ? 'NILAI_UTS' : 'NILAI_AKHIR';
  // Nilai akhir hanya bisa difinalisasi bila bobot nilai mapel ini sudah difinalisasi oleh guru pengampu
  if (mode === 'AKHIR' && !ujiCoba_(ta) && !bobotFinal_(pengampu_(d.kelas_id, d.mapel_id, ta.ta_id) || ctx.user.user_id, d.mapel_id, ta.ta_id))
    return fail_('Bobot nilai ' + namaMapel_(d.mapel_id) + ' belum difinalisasi. Buka menu Atur Bobot Nilai, tekan Finalisasi Bobot, lalu finalisasi nilai akhir.', 'BOBOT_BELUM_FINAL');
  var rek = hitungRekap_(ta.ta_id, d.kelas_id, d.mapel_id, mode);
  if (!rek.rows.length) return fail_('Belum ada siswa di kelas ini.');
  var kurang = rek.rows.filter(function (r) { return !r.lengkap; });
  if (kurang.length) return fail_('Masih ada ' + kurang.length + ' siswa dengan komponen belum lengkap: ' + kurang.slice(0, 3).map(function (r) { return r.nama + ' (' + r.kurang.join(', ') + ')'; }).join('; ') + (kurang.length > 3 ? '; …' : '') + '.');
  var belumPerb = rek.rows.filter(function (r) { return r.perlu_perbaikan && r.nilai_perbaikan === null && !r.tidak_kumpul; });
  if (belumPerb.length) return fail_('Masih ada ' + belumPerb.length + ' siswa di bawah batas nilai rapor (' + rek.batas + ') yang belum diberi nilai perbaikan atau tanda Tidak mengumpulkan: ' + belumPerb.slice(0, 3).map(function (r) { return r.nama + ' (' + r.nilai_akhir + ')'; }).join('; ') + (belumPerb.length > 3 ? '; …' : '') + '.', 'BELUM_PERBAIKAN');
  var f = statusFinal_(d.kelas_id, d.mapel_id, ta.ta_id, jenis);
  if (f && f.status === 'Final') return fail_('Nilai sudah final.');
  if (f) upd_('StatusFinal', 'final_id', f.final_id, { status: 'Final', tgl_final: nowStr_(), user_id: ctx.user.user_id });
  else f = ins_('StatusFinal', [{ final_id: id_('FNL'), user_id: ctx.user.user_id, mapel_id: d.mapel_id, kelas_id: d.kelas_id, ta_id: ta.ta_id, jenis: jenis, periode: taLabel_(ta), status: 'Final', tgl_final: nowStr_(), file_url: '' }])[0];
  del_('SnapshotNilai', function (x) { return x.final_id === f.final_id; });
  ins_('SnapshotNilai', rek.rows.map(function (r) {
    return { snapshot_id: id_('SNP'), final_id: f.final_id, siswa_id: r.siswa_id, rata_tugas: r.rata_tugas, rata_uh: r.rata_uh, nilai_uts: r.nilai_uts, nilai_uas: r.nilai_uas === null ? '' : r.nilai_uas, persen_hadir: r.persen_hadir, nilai_akhir: r.nilai_akhir, predikat: r.predikat, status: r.status, deskripsi: r.deskripsi, dibuat_pada: nowStr_(),
      nilai_perbaikan: r.tidak_kumpul ? 'TM' : r.nilai_perbaikan === null || r.nilai_perbaikan === undefined ? '' : r.nilai_perbaikan, nilai_rapor: r.nilai_rapor === null || r.nilai_rapor === undefined ? '' : r.nilai_rapor };
  }));
  var judul = (mode === 'UTS' ? 'Nilai UTS ' : 'Nilai Akhir ') + namaMapel_(d.mapel_id) + ' ' + namaKelas_(d.kelas_id);
  log_(ctx, 'Finalisasi', 'Finalisasi ' + judul, taLabel_(ta), 'Draft', 'Final');
  var tuntas = rek.rows.filter(function (r) { return r.status === 'Tuntas'; }).length;
  kirimEmail_(emailKurikulum_(), '[SIGMA] ' + judul + ' telah difinalisasi',
    tplEmail_('Nilai telah difinalisasi', '<p><b>' + esc_(ctx.user.nama) + '</b> telah memfinalisasi <b>' + esc_(judul) + '</b> (' + esc_(taLabel_(ta)) + ').</p><p>Jumlah siswa: ' + rek.rows.length + ' · Tuntas: ' + tuntas + ' · Belum tuntas: ' + (rek.rows.length - tuntas) + '</p>', 'Buka Dashboard', setting_('app_url') ? setting_('app_url') + '#/dashboard' : ''));
  return ok_(null, judul + ' berhasil difinalisasi dan dikunci.');
}
function apiAjukan_(ctx, d) {
  var ta = resolveTa_(d); assertTaAktif_(ta);
  cekTulis_(ctx, d.kelas_id, d.mapel_id, ta);
  var jenis = d.mode === 'UTS' ? 'NILAI_UTS' : 'NILAI_AKHIR';
  var f = statusFinal_(d.kelas_id, d.mapel_id, ta.ta_id, jenis);
  if (!f || f.status !== 'Final') return fail_('Nilai belum final; Anda masih bisa mengubahnya langsung.');
  var alasan = str_(d.alasan); if (alasan.length < 10) return fail_('Tuliskan alasan perubahan minimal 10 karakter.');
  if (all_('PengajuanPerubahan').some(function (p) { return p.final_id === f.final_id && p.status === 'Menunggu'; })) return fail_('Masih ada pengajuan yang menunggu persetujuan.');
  ins_('PengajuanPerubahan', [{ pengajuan_id: id_('PGJ'), final_id: f.final_id, user_id: ctx.user.user_id, alasan: alasan.slice(0, 800), status: 'Menunggu', diproses_oleh: '', tgl_diajukan: nowStr_(), tgl_diproses: '', catatan_proses: '' }]);
  var judulAju = (d.mode === 'UTS' ? 'nilai UTS ' : 'nilai akhir ') + namaMapel_(d.mapel_id) + ' ' + namaKelas_(d.kelas_id);
  log_(ctx, 'Pengajuan', 'Mengajukan perubahan ' + judulAju, alasan.slice(0, 120));
  emailPengajuanBaru_(ctx, judulAju, alasan, ta);
  return ok_(null, 'Pengajuan terkirim ke bagian kurikulum.');
}

// ---------- Perkembangan siswa ----------
function apiProgress_(ctx, d) {
  var ta = resolveTa_(d);
  cekBaca_(ctx, d.kelas_id, d.mapel_id, ta);
  var rek = hitungRekap_(ta.ta_id, d.kelas_id, d.mapel_id, 'AKHIR');
  var kelas = by_('Kelas', 'kelas_id', d.kelas_id);
  var perbandingan = all_('Kelas').filter(function (k) { return String(k.tingkat) === String(kelas.tingkat); }).sort(urutKelas_).map(function (k) {
    var r = k.kelas_id === d.kelas_id ? rek : hitungRekap_(ta.ta_id, k.kelas_id, d.mapel_id, 'AKHIR');
    return { kelas_id: k.kelas_id, nama_kelas: k.nama_kelas, rata: r1_(avg_(r.rows.map(function (x) { return x.rata; }))) };
  });
  var materiIds = uniq_(rek.penilaian.map(function (p) { return p.materi_id; }).filter(Boolean));
  return ok_({
    kkm: rek.kkm, ta_label: taLabel_(ta),
    penilaian: rek.penilaian.map(function (p) { var m = by_('Materi', 'materi_id', p.materi_id); return { penilaian_id: p.penilaian_id, tanggal: p.tanggal, pertemuan_ke: p.pertemuan_ke, jenis: p.jenis, judul: p.judul || JENIS_NILAI[p.jenis], materi_id: p.materi_id, materi: m ? m.nama_materi : '-' }; }),
    materi: materiIds.map(function (id) { var m = by_('Materi', 'materi_id', id); return { materi_id: id, nama: m ? m.nama_materi : '-', urutan: m ? num_(m.urutan) : 99 }; }).sort(function (a, b) { return a.urutan - b.urutan; }),
    rows: rek.rows.map(function (r) { return { siswa_id: r.siswa_id, nis: r.nis, nama: r.nama, rata: r.rata, trend: r.trend, persen_hadir: r.persen_hadir, series: r.series, awal: r.awal, per_materi: r.per_materi, na_sementara: r.na_sementara }; }),
    perbandingan: perbandingan
  });
}

// ---------- Dashboard guru ----------
function jurnalHariIni_(uid, tgl) { return all_('Jurnal').filter(function (j) { return j.user_id === uid && j.tanggal === tgl; }); }
function hariSekolah_(tgl) {
  var hs = String(setting_('hari_sekolah') || '1,2,3,4,5').split(',').map(Number);
  if (hs.indexOf(weekday_(tgl)) < 0) return false;
  return !all_('HariLibur').some(function (l) { return l.tanggal === tgl; });
}
function jadwalHari_(uid, tgl, ta_id) {
  var wd = String(weekday_(tgl));
  return all_('Jadwal').filter(function (j) { return j.user_id === uid && j.ta_id === ta_id && String(j.hari) === wd; })
    .sort(function (a, b) { return (num_(String(a.jam_ke).split('-')[0]) || 0) - (num_(String(b.jam_ke).split('-')[0]) || 0); });
}
function statusJadwal_(uid, tgl, ta_id) {
  var jr = jurnalHariIni_(uid, tgl);
  return jadwalHari_(uid, tgl, ta_id).map(function (j) {
    var isi = jr.some(function (x) { return x.kelas_id === j.kelas_id && x.mapel_id === j.mapel_id; });
    var pen = penKM_(ta_id, j.kelas_id, j.mapel_id).filter(function (p) { return p.tanggal <= tgl; });
    var mat = jr.filter(function (x) { return x.kelas_id === j.kelas_id && x.mapel_id === j.mapel_id; })[0];
    return { jam_ke: j.jam_ke, waktu: rentangJam_(j.jam_ke), kelas_id: j.kelas_id, kelas: namaKelas_(j.kelas_id), mapel_id: j.mapel_id, mapel: namaMapel_(j.mapel_id), sudah: isi, materi: mat ? mat.materi : (pen.length ? labelPenilaian_(pen[pen.length - 1]).split(' · ').pop() : '') };
  });
}
function apiDashGuru_(ctx, d) {
  var ta = resolveTa_(d), uid = ctx.user.user_id, tgl = today_();
  var png = penugasanUser_(uid, ta.ta_id).filter(function (p) { return (!d.kelas_id || p.kelas_id === d.kelas_id) && (!d.mapel_id || p.mapel_id === d.mapel_id); });
  var kelasIds = uniq_(png.map(function (p) { return p.kelas_id; }));
  var totalSiswa = kelasIds.reduce(function (n, k) { return n + siswaKelas_(k).length; }, 0);
  var bawah = {}, perhatian = [], lengk = [], hadirP = [], perKelas = {};
  png.forEach(function (p) {
    var rek = hitungRekap_(ta.ta_id, p.kelas_id, p.mapel_id, 'AKHIR', { dari: d.dari, sampai: d.sampai });
    if (rek.penilaian.length) lengk.push(rek.kelengkapan);
    rek.rows.forEach(function (r) {
      if (r.persen_hadir !== null) hadirP.push(r.persen_hadir);
      if (r.rata !== null) (perKelas[p.kelas_id] = perKelas[p.kelas_id] || []).push(r.rata);
      var turun = r.trend === 'Menurun';
      if (r.rata !== null && r.rata < rek.kkm) bawah[r.siswa_id] = 1;
      if (r.rata !== null && (r.rata < rek.kkm || turun)) perhatian.push({ siswa_id: r.siswa_id, nama: r.nama, kelas: namaKelas_(p.kelas_id), kelas_id: p.kelas_id, mapel_id: p.mapel_id, mapel: namaMapel_(p.mapel_id), nilai: r.rata, alasan: r.rata < rek.kkm ? 'Di bawah KKM' : 'Tren menurun' });
    });
  });
  perhatian.sort(function (a, b) { return (a.alasan === b.alasan ? 0 : a.alasan === 'Di bawah KKM' ? -1 : 1) || a.nilai - b.nilai; });
  var jadwal = hariSekolah_(tgl) ? statusJadwal_(uid, tgl, ta.ta_id) : [];
  var bln = tgl.slice(0, 7);
  var lap = all_('RiwayatLaporan').filter(function (l) { return l.user_id === uid && String(l.dikirim_wa_pada).slice(0, 7) === bln; }).length;
  var myFinal = all_('StatusFinal').filter(function (f) { return f.user_id === uid; }).map(function (f) { return f.final_id; });
  var pengajuan = all_('PengajuanPerubahan').filter(function (p) { return p.user_id === uid && p.status === 'Menunggu'; }).length;
  return ok_({
    kpi: {
      kelas: kelasIds.length, siswa: totalSiswa, bawah_kkm: Object.keys(bawah).length,
      jurnal_sudah: jadwal.filter(function (j) { return j.sudah; }).length, jurnal_total: jadwal.length,
      kelengkapan: lengk.length ? Math.round(avg_(lengk)) : 0, kehadiran: hadirP.length ? Math.round(avg_(hadirP)) : null,
      laporan: lap, pengajuan: pengajuan
    },
    perhatian: perhatian.slice(0, 6), jumlah_perhatian: perhatian.length, jadwal: jadwal, hari_sekolah: hariSekolah_(tgl),
    chart: kelasIds.map(function (k) { return by_('Kelas', 'kelas_id', k); }).sort(urutKelas_).map(function (k) { return { label: k.nama_kelas, rata: r1_(avg_(perKelas[k.kelas_id] || [])) }; }),
    kkm: d.mapel_id ? kkm_(d.mapel_id, kelasIds[0]) : (png.length ? kkm_(png[0].mapel_id, png[0].kelas_id) : 75), ta_label: taLabel_(ta), my_final: myFinal.length,
    // KKM per batang grafik (kelas bisa berbeda tingkat → KKM bisa berbeda)
    kkm_kelas: kelasIds.map(function (k) { return by_('Kelas', 'kelas_id', k); }).sort(urutKelas_).map(function (k) {
      var ks = png.filter(function (p) { return p.kelas_id === k.kelas_id; }).map(function (p) { return kkm_(p.mapel_id, k.kelas_id); });
      return ks.length ? Math.max.apply(null, ks) : 75;
    })
  });
}

// =====================================================================
//  LAPORAN SISWA, JURNAL MENGAJAR, REKAP PERWALIAN, ARSIP, TEMPLAT CETAK
// =====================================================================

function bolehLaporan_(ctx, kelas_id, mapel_id, ta) {
  if (!(isAdmin_(ctx.user) || bisaTulis_(ctx.user, kelas_id, mapel_id, ta.ta_id))) err_('Hanya guru pengampu atau bagian kurikulum yang bisa membuat laporan.');
}
function catatanTerakhir_(siswa_id, mapel_id, ta_id) {
  var c = all_('CatatanGuru').filter(function (x) { return x.siswa_id === siswa_id && x.mapel_id === mapel_id && x.ta_id === ta_id; });
  return c.length ? c[c.length - 1].isi : '';
}
function apiLaporanDaftar_(ctx, d) {
  var ta = resolveTa_(d);
  cekBaca_(ctx, d.kelas_id, d.mapel_id, ta);
  var lap = all_('RiwayatLaporan').filter(function (l) { return l.mapel_id === d.mapel_id && l.ta_id === ta.ta_id; });
  var siswa = siswaKelas_(d.kelas_id, ta.ta_id).map(function (s) {
    var mine = lap.filter(function (l) { return l.siswa_id === s.siswa_id; }).sort(function (a, b) { return String(b.dibuat_pada).localeCompare(a.dibuat_pada); });
    var last = mine[0], terkirim = mine.filter(function (l) { return l.dikirim_wa_pada; })[0];
    return { siswa_id: s.siswa_id, nis: s.nis, nama: s.nama, wa_ok: waValid_(normWa_(s.wa_ortu)), terakhir: last ? last.dibuat_pada : '', status: terkirim ? 'Terkirim' : last ? 'Dibuat' : 'Belum', laporan_id: last ? last.laporan_id : '', url: last ? last.url : '' };
  });
  return ok_({ siswa: siswa, terkirim: siswa.filter(function (s) { return s.status === 'Terkirim'; }).length, ta_label: taLabel_(ta), bisa_tulis: ta.status === 'Aktif' && (isAdmin_(ctx.user) || bisaTulis_(ctx.user, d.kelas_id, d.mapel_id, ta.ta_id)) });
}
function dataLaporan_(ta, kelas_id, mapel_id, siswa_id) {
  var rek = hitungRekap_(ta.ta_id, kelas_id, mapel_id, 'AKHIR');
  var r = rek.rows.filter(function (x) { return x.siswa_id === siswa_id; })[0];
  if (!r) err_('Siswa tidak ditemukan di kelas ini.');
  var s = by_('Siswa', 'siswa_id', siswa_id), kelas = by_('Kelas', 'kelas_id', kelas_id);
  var f = statusFinal_(kelas_id, mapel_id, ta.ta_id, 'NILAI_AKHIR');
  if (f && f.status === 'Final') {
    var sn = all_('SnapshotNilai').filter(function (x) { return x.final_id === f.final_id && x.siswa_id === siswa_id; })[0];
    if (sn) { r.nilai_akhir = num_(sn.nilai_akhir); r.status = sn.status; r.predikat = sn.predikat; r.deskripsi = sn.deskripsi; r.lengkap = true; }
  }
  var nilaiPen = groupBy_('Nilai', 'penilaian_id');
  var rincian = [], perMateri = {}, urutMateri = [];
  rek.penilaian.forEach(function (p, i) {
    var n = (nilaiPen[p.penilaian_id] || []).filter(function (x) { return x.siswa_id === siswa_id; })[0];
    if (!n || num_(n.nilai_awal) === null) return;
    var m = by_('Materi', 'materi_id', p.materi_id), mn = m ? m.nama_materi : (p.jenis === 'UTS' || p.jenis === 'UAS' ? JENIS_NILAI[p.jenis] + ' (semua materi)' : 'Umum');
    var ef = r.series[p.penilaian_id];
    rincian.push({ no: i + 1, tanggal: p.tanggal, judul: p.judul || JENIS_NILAI[p.jenis], jenis: JENIS_NILAI[p.jenis], materi: mn, awal: num_(n.nilai_awal), remedial: num_(n.nilai_remedial), efektif: ef });
    if (!perMateri[mn]) { perMateri[mn] = { awal: [], rem: [], ef: [] }; urutMateri.push(mn); }
    perMateri[mn].awal.push(num_(n.nilai_awal)); perMateri[mn].ef.push(ef);
    if (num_(n.nilai_remedial) !== null) perMateri[mn].rem.push(num_(n.nilai_remedial));
  });
  var materi = urutMateri.map(function (mn) {
    var x = perMateri[mn], ef = r1_(avg_(x.ef));
    return { materi: mn, awal: r1_(avg_(x.awal)), remedial: x.rem.length ? r1_(avg_(x.rem)) : null, efektif: ef, tuntas: ef !== null && ef >= rek.kkm };
  });
  var guruId = pengampu_(kelas_id, mapel_id, ta.ta_id), guru = by_('Users', 'user_id', guruId);
  var wali = kelas ? by_('Users', 'user_id', kelas.wali_user_id) : null;
  var hasil = {
    sekolah: settings_(), ta: ta, ta_label: taLabel_(ta), kkm: rek.kkm, bobot: rek.bobot,
    siswa: { siswa_id: s.siswa_id, nama: s.nama, nis: s.nis, nisn: s.nisn, nama_ortu: s.nama_ortu, wa_ortu: normWa_(s.wa_ortu) },
    kelas: kelas ? kelas.nama_kelas : '-', mapel: namaMapel_(mapel_id), guru: guru ? { nama: guru.nama, nip: guru.nip } : { nama: '-', nip: '' },
    wali: wali ? wali.nama : '-', rekap: r, materi: materi, rincian: rincian,
    series: rincian.map(function (x, i) { return { label: 'P' + (i + 1), tanggal: x.tanggal, nilai: x.efektif }; }),
    final: !!(f && f.status === 'Final'), catatan: catatanTerakhir_(siswa_id, mapel_id, ta.ta_id)
  };
  // Catatan guru selalu terisi: versi yang ditulis guru bila ada, selain itu kalimat otomatis dari nilai anak
  hasil.catatan_otomatis = catatanOtomatis_(hasil);
  hasil.catatan_manual = !!str_(hasil.catatan);
  if (!hasil.catatan_manual) hasil.catatan = hasil.catatan_otomatis;
  return hasil;
}
function apiLaporanData_(ctx, d) {
  var ta = resolveTa_(d);
  cekBaca_(ctx, d.kelas_id, d.mapel_id, ta);
  var x = dataLaporan_(ta, d.kelas_id, d.mapel_id, d.siswa_id);
  delete x.sekolah;
  return ok_(x);
}
function cekGambar_(s) { return typeof s === 'string' && s.indexOf('data:image/png;base64,') === 0 && s.length < 600000 ? s : ''; }
// "Bpk. Raka" → "Bapak Raka", "Ibu Sari" → "Ibu Sari", "Raka" → "Bapak/Ibu Raka", kosong → sapaan umum
function sapaanOrtu_(nama) {
  var n = str_(nama).replace(/\s+/g, ' ');
  if (!n) return 'Bapak/Ibu orang tua/wali Ananda';
  var m = n.match(/^(bpk|bapak|pak|bp|tn|tuan)\.?\s+(.+)$/i); if (m) return 'Bapak ' + m[2];
  m = n.match(/^(ibu|ibuk|bu|ny|nyonya)\.?\s+(.+)$/i); if (m) return 'Ibu ' + m[2];
  return 'Bapak/Ibu ' + n;
}
// Pesan WhatsApp ke orang tua: hangat dan personal, untuk menjaga kedekatan sekolah dengan keluarga
function pesanWa_(x, url) {
  var sapa = sapaanOrtu_(x.siswa.nama_ortu) + ' yang kami hormati';
  var t = "Assalamu'alaikum warahmatullahi wabarakatuh.\n\n" +
    sapa + ', semoga senantiasa sehat bersama keluarga dan dalam lindungan Allah SWT. 🤲\n\n' +
    'Izinkan kami berbagi kabar perkembangan belajar Ananda *' + x.siswa.nama + '* (kelas ' + x.kelas + ') pada pelajaran *' + x.mapel + '*, ' + x.ta_label + '.';
  if (x.catatan) t += '\n\n📝 *Catatan dari guru:*\n' + x.catatan;
  if (url) t += '\n\n📄 Laporan lengkapnya dapat Bapak/Ibu lihat di sini:\n' + url;
  t += '\n\nKami percaya, dukungan dan doa Bapak/Ibu di rumah adalah kekuatan terbesar bagi Ananda. 🙏';
  if (!/menghubungi kami/.test(x.catatan || '')) t += ' Bila ada yang ingin didiskusikan, silakan membalas pesan ini kapan saja.';
  t += '\n\nJazakumullahu khairan.\nSalam hangat,\n' + x.guru.nama + ' – Guru ' + x.mapel + '\n' + x.sekolah.nama_sekolah;
  return t;
}
function apiLaporanBuat_(ctx, d) {
  var ta = resolveTa_(d); assertTaAktif_(ta);
  bolehLaporan_(ctx, d.kelas_id, d.mapel_id, ta);
  // catatan_otomatis = guru tidak mengubah kalimat otomatis → tidak disimpan, selalu dibuat ulang mengikuti nilai terbaru
  var otomatis = d.catatan_otomatis === true || d.catatan_otomatis === 'true';
  var catatan = otomatis ? '' : str_(d.catatan).slice(0, 1500);
  var semua = all_('CatatanGuru').filter(function (x) { return x.siswa_id === d.siswa_id && x.mapel_id === d.mapel_id && x.ta_id === ta.ta_id; }), lama = semua[0];
  // PDF dibuat lebih dulu (pekerjaan paling berat) sebelum menulis apa pun → server tidak terkunci selama PDF dibuat.
  // Catatan di PDF sama dengan isi catatan setelah disimpan di bawah; kosong → kalimat otomatis.
  var x = dataLaporan_(ta, d.kelas_id, d.mapel_id, d.siswa_id);
  x.catatan = lama && semua.length > 1 && !otomatis ? semua[semua.length - 1].isi : (catatan || x.catatan_otomatis);
  var html = tplLaporan_(x, { trend: cekGambar_(d.chart_trend), materi: cekGambar_(d.chart_materi) });
  var nama = 'Laporan_' + (x.siswa.nis || x.siswa.siswa_id) + '_' + x.mapel.replace(/[^A-Za-z0-9]+/g, '') + '_' + today_();
  var file = ENV.pdf(html, nama, ['Laporan Siswa', ta.tahun_ajaran.replace('/', '-') + ' ' + ta.semester, x.kelas]);
  if (lama) upd_('CatatanGuru', 'catatan_id', lama.catatan_id, { isi: catatan, tanggal: today_(), user_id: ctx.user.user_id });
  else if (catatan) ins_('CatatanGuru', [{ catatan_id: id_('CTT'), siswa_id: d.siswa_id, user_id: ctx.user.user_id, mapel_id: d.mapel_id, ta_id: ta.ta_id, tanggal: today_(), isi: catatan }]);
  var row = ins_('RiwayatLaporan', [{ laporan_id: id_('LPR'), siswa_id: d.siswa_id, user_id: ctx.user.user_id, mapel_id: d.mapel_id, ta_id: ta.ta_id, file_id: file ? file.file_id : '', url: file ? file.url : '', dibuat_pada: nowStr_(), dikirim_wa_pada: '' }])[0];
  log_(ctx, 'Laporan', 'Membuat laporan ' + x.mapel + ' ' + x.kelas, 'Siswa: ' + x.siswa.nama);
  return ok_({ laporan_id: row.laporan_id, url: row.url, wa: waValid_(x.siswa.wa_ortu) ? x.siswa.wa_ortu : '', pesan: pesanWa_(x, row.url), html: file ? '' : html }, 'Laporan PDF berhasil dibuat.');
}
function apiLaporanHtml_(ctx, d) {
  var ta = resolveTa_(d);
  cekBaca_(ctx, d.kelas_id, d.mapel_id, ta);
  var x = dataLaporan_(ta, d.kelas_id, d.mapel_id, d.siswa_id);
  if (d.catatan !== undefined) x.catatan = str_(d.catatan) || x.catatan_otomatis;
  return ok_({ html: tplLaporan_(x, { trend: cekGambar_(d.chart_trend), materi: cekGambar_(d.chart_materi) }) });
}
// Pratinjau laporan dalam SATU perjalanan: data + HTML sekaligus.
// Grafik dibuat di browser, jadi HTML memakai penanda yang nanti diganti gambar grafik oleh browser.
var PENANDA_TREN = 'data:image/png;base64,GRAFIK_TREN__', PENANDA_MATERI = 'data:image/png;base64,GRAFIK_MATERI__';
function apiLaporanPratinjau_(ctx, d) {
  var ta = resolveTa_(d);
  cekBaca_(ctx, d.kelas_id, d.mapel_id, ta);
  var x = dataLaporan_(ta, d.kelas_id, d.mapel_id, d.siswa_id);
  var adaTren = (x.series || []).some(function (s) { return s.nilai !== null && s.nilai !== undefined; });
  var adaMateri = (x.materi || []).some(function (m) { return m.efektif !== null; });
  var html = tplLaporan_(x, { trend: adaTren ? PENANDA_TREN : '', materi: adaMateri ? PENANDA_MATERI : '' });
  var data = JSON.parse(JSON.stringify(x)); delete data.sekolah;
  return ok_({ data: data, html: html });
}
function apiLaporanKirim_(ctx, d) {
  var l = by_('RiwayatLaporan', 'laporan_id', d.laporan_id); if (!l) return fail_('Laporan tidak ditemukan.');
  var ta = by_('TahunAjaran', 'ta_id', l.ta_id) || taAktif_();
  var s = by_('Siswa', 'siswa_id', l.siswa_id);
  bolehLaporan_(ctx, s ? s.kelas_id : '', l.mapel_id, ta);
  upd_('RiwayatLaporan', 'laporan_id', l.laporan_id, { dikirim_wa_pada: nowStr_() });
  log_(ctx, 'Laporan', 'Mengirim laporan via WhatsApp', 'Siswa: ' + (s ? s.nama : '') + ' · ' + namaMapel_(l.mapel_id));
  return ok_(null, 'Pengiriman WhatsApp dicatat.');
}

// ---------- Jurnal mengajar ----------
function jurnalTerkunci_(uid, bulan) {
  var f = all_('StatusFinal').filter(function (x) { return x.user_id === uid && x.jenis === 'JURNAL_BULANAN' && x.periode === bulan; })[0];
  return f && f.status === 'Final' ? f : null;
}
function apiJurnalSimpan_(ctx, d) {
  var ta = resolveTa_(d); assertTaAktif_(ta);
  var uid = ctx.user.user_id;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(d.tanggal))) return fail_('Tanggal tidak valid.');
  if (d.tanggal > today_()) return fail_('Jurnal tidak bisa diisi untuk tanggal yang akan datang.');
  cekTanggalSemester_(ta, String(d.tanggal));
  if (jurnalTerkunci_(uid, d.tanggal.slice(0, 7))) return fail_('Jurnal bulan ' + bulanIndo_(d.tanggal.slice(0, 7)) + ' sudah dikirim dan terkunci.', 'LOCKED');
  var kelasIds = uniq_(arr_(d.kelas_ids)); if (!kelasIds.length) return fail_('Pilih minimal satu kelas.');
  kelasIds.forEach(function (k) { cekTulis_(ctx, k, d.mapel_id, ta); });
  if (!str_(d.materi)) return fail_('Materi/Bab wajib diisi.');
  if (!str_(d.kegiatan)) return fail_('Kegiatan pembelajaran wajib diisi.');
  var grup = d.grup_id || id_('GRP');
  if (d.grup_id) {
    var lama = all_('Jurnal').filter(function (j) { return j.grup_id === d.grup_id; });
    if (lama.length && lama[0].user_id !== uid) return fail_('Jurnal ini milik guru lain.');
    if (lama.length && jurnalTerkunci_(uid, String(lama[0].tanggal).slice(0, 7))) return fail_('Jurnal bulan tersebut sudah terkunci.', 'LOCKED');
    del_('Jurnal', function (j) { return j.grup_id === d.grup_id; });
  }
  var khusus = d.catatan_kelas || {};
  // Jam ke- boleh berbeda per kelas dan lebih dari satu: { kelas_id: "1-2,5" }. Klien lama mengirim satu jam_ke untuk semua kelas.
  var jamKelas = d.jam_kelas && typeof d.jam_kelas === 'object' ? d.jam_kelas : {};
  var jamUntuk = function (k) { return normJam_(jamKelas[k] !== undefined ? jamKelas[k] : d.jam_ke); };
  ins_('Jurnal', kelasIds.map(function (k) {
    return {
      jurnal_id: id_('JRN'), grup_id: grup, tanggal: d.tanggal, user_id: uid, kelas_id: k, mapel_id: d.mapel_id, jam_ke: jamUntuk(k),
      materi: str_(d.materi), tujuan: str_(d.tujuan), kegiatan: str_(d.kegiatan), metode: str_(d.metode),
      // Kehadiran tanggal itu sudah diisi → yang tersimpan salinan dari Kehadiran; belum → isian guru
      tidak_hadir: (function (a) { return a !== null ? a : str_(khusus[k] && khusus[k].tidak_hadir !== undefined ? khusus[k].tidak_hadir : d.tidak_hadir); })(absenSesi_(ta.ta_id, k, d.mapel_id, String(d.tanggal))), kendala: str_(d.kendala), tindak_lanjut: str_(d.tindak_lanjut),
      ta_id: ta.ta_id, dibuat_pada: nowStr_()
    };
  }));
  log_(ctx, 'Jurnal', d.grup_id ? 'Memperbarui jurnal mengajar' : 'Mengisi jurnal mengajar', tglIndo_(d.tanggal) + ' · ' + namaMapel_(d.mapel_id) + ' ' + kelasIds.map(namaKelas_).join(', '));
  return ok_({ grup_id: grup, bulan: d.tanggal.slice(0, 7), rekap: dataJurnalBulan_(uid, d.tanggal.slice(0, 7)) }, 'Jurnal tersimpan untuk ' + kelasIds.length + ' kelas.');
}
function dataJurnalBulan_(uid, bulan) {
  var ta = taAktif_();
  var rows = all_('Jurnal').filter(function (j) { return j.user_id === uid && String(j.tanggal).slice(0, 7) === bulan; })
    .sort(function (a, b) { return String(a.tanggal).localeCompare(b.tanggal) || (num_(String(a.jam_ke).split('-')[0]) || 0) - (num_(String(b.jam_ke).split('-')[0]) || 0); });
  var grup = {}, urut = [];
  rows.forEach(function (j) {
    if (!grup[j.grup_id]) { grup[j.grup_id] = { grup_id: j.grup_id, tanggal: j.tanggal, hari: namaHari_(weekday_(j.tanggal)), mapel_id: j.mapel_id, mapel: namaMapel_(j.mapel_id), kelas_ids: [], kelas: [], jam_ke: j.jam_ke, waktu: rentangJam_(j.jam_ke), materi: j.materi, tujuan: j.tujuan, kegiatan: j.kegiatan, metode: j.metode, tidak_hadir: j.tidak_hadir, kendala: j.kendala, tindak_lanjut: j.tindak_lanjut }; urut.push(j.grup_id); }
    grup[j.grup_id].kelas_ids.push(j.kelas_id); grup[j.grup_id].kelas.push(namaKelas_(j.kelas_id));
    (grup[j.grup_id]._baris = grup[j.grup_id]._baris || []).push(j);
    (grup[j.grup_id].jam_kelas = grup[j.grup_id].jam_kelas || {})[j.kelas_id] = str_(j.jam_ke);
  });
  // Siswa tidak hadir: dari Kehadiran bila sudah diisi; satu teks bila sama untuk semua kelas, selain itu "7A: … · 7B: …"
  urut.forEach(function (g) {
    var e = grup[g], th = e._baris.map(tidakHadirJurnal_), sama = th.every(function (x) { return x.teks === th[0].teks; });
    e.tidak_hadir = sama ? th[0].teks : th.map(function (x, i) { return e.kelas[i] + ': ' + (x.teks || '-'); }).join(' · ');
    e.tidak_hadir_otomatis = th.every(function (x) { return x.dari === 'kehadiran'; });
    var manual = e._baris.filter(function (j, i) { return th[i].dari === 'jurnal'; })[0];
    e.tidak_hadir_isian = manual ? teksIsianTh_(manual.tidak_hadir) : '';      // isian guru, untuk form ubah jurnal
    delete e._baris;
  });
  // Jam sama untuk semua kelas → "1-2"; berbeda → "7A: 1-2 · 7B: 5-6"
  urut.forEach(function (g) {
    var e = grup[g], jams = e.kelas_ids.map(function (k) { return e.jam_kelas[k] || ''; });
    var sama = jams.every(function (x) { return x === jams[0]; });
    e.jam_ke = sama ? jams[0] : e.kelas_ids.map(function (k, i) { return e.kelas[i] + ': ' + (jams[i] || '-'); }).join(' · ');
    e.waktu = sama ? rentangJam_(jams[0]) : '';
  });
  var tgl = today_(), wajib = 0, isi = 0, hariIsi = 0, hariKurang = 0;
  var kalender = hariDalamBulan_(bulan).map(function (t) {
    var o = { tanggal: t, hari: weekday_(t), status: '' };
    if (!ta || t < ta.tgl_mulai || t > ta.tgl_selesai || !hariSekolah_(t)) { o.status = all_('HariLibur').some(function (l) { return l.tanggal === t; }) ? 'libur' : ''; return o; }
    var st = statusJadwal_(uid, t, ta.ta_id), adaJurnal = rows.some(function (j) { return j.tanggal === t; });
    if (!st.length) { o.status = adaJurnal ? 'terisi' : ''; return o; }
    if (t > tgl) { o.status = 'akan'; return o; }
    var s = st.filter(function (x) { return x.sudah; }).length;
    wajib += st.length; isi += s;
    o.status = s === st.length ? 'terisi' : 'kurang';
    if (o.status === 'terisi') hariIsi++; else hariKurang++;
    return o;
  });
  return { bulan: bulan, label: bulanIndo_(bulan), entri: urut.map(function (g) { return grup[g]; }), jumlah: rows.length, kalender: kalender, persen: wajib ? Math.round(isi / wajib * 100) : (rows.length ? 100 : 0), hari_terisi: hariIsi, hari_kurang: hariKurang, terkunci: jurnalTerkunci_(uid, bulan) };
}
function apiJurnalBulan_(ctx, d) {
  var uid = isAdmin_(ctx.user) && d.user_id ? d.user_id : ctx.user.user_id;
  var bulan = /^\d{4}-\d{2}$/.test(String(d.bulan)) ? d.bulan : today_().slice(0, 7);
  return ok_(dataJurnalBulan_(uid, bulan));
}
function apiJurnalHapus_(ctx, d) {
  var rows = all_('Jurnal').filter(function (j) { return j.grup_id === d.grup_id; });
  if (!rows.length) return fail_('Jurnal tidak ditemukan.');
  if (rows[0].user_id !== ctx.user.user_id) return fail_('Jurnal ini milik guru lain.');
  if (jurnalTerkunci_(ctx.user.user_id, String(rows[0].tanggal).slice(0, 7))) return fail_('Jurnal bulan ini sudah terkunci.', 'LOCKED');
  del_('Jurnal', function (j) { return j.grup_id === d.grup_id; });
  log_(ctx, 'Jurnal', 'Menghapus jurnal mengajar', tglIndo_(rows[0].tanggal));
  return ok_(null, 'Jurnal dihapus.');
}
function apiJurnalHtml_(ctx, d) {
  var uid = isAdmin_(ctx.user) && d.user_id ? d.user_id : ctx.user.user_id;
  return ok_({ html: tplJurnal_(dataJurnalBulan_(uid, d.bulan), by_('Users', 'user_id', uid)) });
}
function apiJurnalKirim_(ctx, d) {
  var uid = ctx.user.user_id, bulan = String(d.bulan || '');
  if (!/^\d{4}-\d{2}$/.test(bulan)) return fail_('Bulan tidak valid.');
  if (jurnalTerkunci_(uid, bulan)) return fail_('Jurnal bulan ini sudah dikirim.');
  var data = dataJurnalBulan_(uid, bulan);
  if (!data.entri.length) return fail_('Belum ada jurnal di bulan ' + data.label + '.');
  var html = tplJurnal_(data, ctx.user), ta = taAktif_();
  var file = ENV.pdf(html, 'Jurnal_' + ctx.user.nama.replace(/[^A-Za-z0-9]+/g, '') + '_' + bulan, ['Jurnal Bulanan', ta ? ta.tahun_ajaran.replace('/', '-') : 'Umum']);
  var ada = all_('StatusFinal').filter(function (x) { return x.user_id === uid && x.jenis === 'JURNAL_BULANAN' && x.periode === bulan; })[0];
  var patch = { status: 'Final', tgl_final: nowStr_(), file_url: file ? file.url : '' };
  if (ada) upd_('StatusFinal', 'final_id', ada.final_id, patch);
  else ins_('StatusFinal', [Object.assign({ final_id: id_('FNL'), user_id: uid, mapel_id: '', kelas_id: '', ta_id: ta ? ta.ta_id : '', jenis: 'JURNAL_BULANAN', periode: bulan }, patch)]);
  log_(ctx, 'Jurnal', 'Mengirim jurnal bulanan ' + data.label, data.jumlah + ' jurnal · ' + data.persen + '% terisi', 'Draft', 'Terkirim');
  kirimEmail_(emailKurikulum_(), '[SIGMA] Jurnal mengajar ' + data.label + ' — ' + ctx.user.nama,
    tplEmail_('Jurnal bulanan terkirim', '<p><b>' + esc_(ctx.user.nama) + '</b> mengirim jurnal mengajar bulan <b>' + esc_(data.label) + '</b>.</p><p>' + data.jumlah + ' entri jurnal · keterisian ' + data.persen + '%.</p>', file && file.url ? 'Buka PDF Jurnal' : '', file ? file.url : ''));
  return ok_({ url: file ? file.url : '', html: file ? '' : html }, 'Jurnal ' + data.label + ' terkirim ke bagian kurikulum.');
}

// ---------- Rekap kelas perwalian ----------
function nilaiMapelKelas_(ta, kelas_id, mapel_id) {
  var f = statusFinal_(kelas_id, mapel_id, ta.ta_id, 'NILAI_AKHIR'), map = {};
  if (f && f.status === 'Final') {
    all_('SnapshotNilai').filter(function (x) { return x.final_id === f.final_id; }).forEach(function (x) {
      map[x.siswa_id] = { v: num_(x.nilai_akhir), final: true };
      if (x.nilai_perbaikan === 'TM') map[x.siswa_id].tk = { tenggat: '' };
    });
    return map;
  }
  hitungRekap_(ta.ta_id, kelas_id, mapel_id, 'AKHIR').rows.forEach(function (r) {
    map[r.siswa_id] = { v: r.na_sementara, final: false };
    if (r.tidak_kumpul) map[r.siswa_id].tk = { tenggat: r.tenggat_perbaikan };    // tidak mengumpulkan tugas perbaikan
  });
  return map;
}
function dataPerwalian_(ta, kelas_id) {
  var mapel = all_('Mapel').slice().sort(function (a, b) { return (num_(a.urutan) || 99) - (num_(b.urutan) || 99); }).filter(function (m) {
    return all_('Penugasan').some(function (p) { return p.ta_id === ta.ta_id && p.kelas_id === kelas_id && p.mapel_id === m.mapel_id; }) || penKM_(ta.ta_id, kelas_id, m.mapel_id).length;
  });
  var nilai = {}; mapel.forEach(function (m) { nilai[m.mapel_id] = nilaiMapelKelas_(ta, kelas_id, m.mapel_id); });
  var semua = [], tuntasSemua = 0, perhatian = [], tindak = [];
  var kls = by_('Kelas', 'kelas_id', kelas_id), batas = kls ? batasRapor_(kls.tingkat) : null;
  var rows = siswaKelas_(kelas_id, ta.ta_id).map(function (s) {
    var v = {}, bawah = [], lengkap = true;
    mapel.forEach(function (m) {
      var x = nilai[m.mapel_id][s.siswa_id] || { v: null, final: false };
      v[m.mapel_id] = x; if (x.v === null) lengkap = false; else { semua.push(x.v); if (x.v < kkm_(m.mapel_id, kelas_id)) bawah.push({ mapel: m.nama_mapel, v: x.v }); }
      if (x.tk) {
        var wa = normWa_(s.wa_ortu), guru = by_('Users', 'user_id', pengampu_(kelas_id, m.mapel_id, ta.ta_id));
        tindak.push({ siswa_id: s.siswa_id, nama: s.nama, mapel: m.nama_mapel, guru: guru ? guru.nama : '', nilai_akhir: x.v, batas: batas, tenggat: x.tk.tenggat, final: x.final, wa_ortu: waValid_(wa) ? wa : '', nama_ortu: s.nama_ortu || '' });
        delete x.tk;
      }
    });
    var rata = r1_(avg_(mapel.map(function (m) { return v[m.mapel_id].v; })));
    if (lengkap && !bawah.length && mapel.length) tuntasSemua++;
    if (bawah.length > 1) perhatian.push({ nama: s.nama, rata: rata, bawah: bawah });
    return { siswa_id: s.siswa_id, nis: s.nis, nama: s.nama, nilai: v, rata: rata, bawah: bawah.length };
  });
  perhatian.sort(function (a, b) { return b.bawah.length - a.bawah.length || a.rata - b.rata; });
  return {
    kelas: by_('Kelas', 'kelas_id', kelas_id), ta_label: taLabel_(ta), mapel: mapel.map(function (m) { return { mapel_id: m.mapel_id, nama: m.nama_mapel, kkm: kkm_(m.mapel_id, kelas_id) }; }),
    rows: rows, rata_mapel: mapel.map(function (m) { return r1_(avg_(rows.map(function (r) { return r.nilai[m.mapel_id].v; }))); }),
    kpi: { total: rows.length, rata: r1_(avg_(semua)), tuntas_semua: tuntasSemua, perhatian: perhatian.length }, perhatian: perhatian,
    tindak_lanjut: tindak.sort(function (a, b) { return String(a.tenggat || '9').localeCompare(String(b.tenggat || '9')) || String(a.nama).localeCompare(b.nama); })
  };
}
function apiPerwalian_(ctx, d) {
  var ta = resolveTa_(d), wali = waliKelasIds_(ctx.user.user_id);
  var kelas_id = d.kelas_id || wali[0];
  if (!kelas_id) return fail_('Anda belum ditetapkan sebagai wali kelas.');
  if (!isAdmin_(ctx.user) && wali.indexOf(kelas_id) < 0) return fail_('Anda bukan wali kelas ini.');
  return ok_(dataPerwalian_(ta, kelas_id));
}

// ---------- Arsip ----------
function apiArsip_(ctx, d) {
  var ta = resolveTa_(d), admin = isAdmin_(ctx.user), uid = ctx.user.user_id;
  var out = { ta_label: taLabel_(ta), nilai: null, laporan: [], jurnal: [] };
  if (d.kelas_id && d.mapel_id) {
    cekBaca_(ctx, d.kelas_id, d.mapel_id, ta);
    var q = str_(d.q).toLowerCase();
    var cari = function (s) { return !q || String(s.nama).toLowerCase().indexOf(q) >= 0 || String(s.nisn).indexOf(q) >= 0 || String(s.nis).indexOf(q) >= 0; };
    var fs = ['NILAI_AKHIR', 'NILAI_UTS'].map(function (j) { return statusFinal_(d.kelas_id, d.mapel_id, ta.ta_id, j); }).filter(function (f) { return f && f.status === 'Final'; });
    if (fs.length) {
      var f = fs[0];
      out.nilai = {
        jenis: f.jenis, tgl_final: f.tgl_final, kkm: kkm_(d.mapel_id, d.kelas_id), mapel: namaMapel_(d.mapel_id), kelas: namaKelas_(d.kelas_id),
        rows: all_('SnapshotNilai').filter(function (x) { return x.final_id === f.final_id; }).map(function (x) {
          var s = by_('Siswa', 'siswa_id', x.siswa_id) || {};
          return { siswa_id: x.siswa_id, nisn: s.nisn, nis: s.nis, nama: s.nama || '-', rata_tugas: num_(x.rata_tugas), rata_uh: num_(x.rata_uh), nilai_uts: num_(x.nilai_uts), nilai_uas: num_(x.nilai_uas), persen_hadir: num_(x.persen_hadir), nilai_akhir: num_(x.nilai_akhir), nilai_perbaikan: num_(x.nilai_perbaikan), tidak_kumpul: x.nilai_perbaikan === 'TM', nilai_rapor: num_(x.nilai_rapor) !== null ? num_(x.nilai_rapor) : num_(x.nilai_akhir), predikat: x.predikat, status: x.status, deskripsi: x.deskripsi };
        }).filter(cari).sort(function (a, b) { return String(a.nama).localeCompare(b.nama); })
      };
    }
    out.laporan = all_('RiwayatLaporan').filter(function (l) {
      var s = by_('Siswa', 'siswa_id', l.siswa_id);
      return l.ta_id === ta.ta_id && l.mapel_id === d.mapel_id && s && s.kelas_id === d.kelas_id && cari(s) && (admin || l.user_id === uid || waliKelasIds_(uid).indexOf(d.kelas_id) >= 0);
    }).sort(function (a, b) { return String(b.dibuat_pada).localeCompare(a.dibuat_pada); }).map(function (l) {
      var s = by_('Siswa', 'siswa_id', l.siswa_id);
      return { laporan_id: l.laporan_id, siswa_id: l.siswa_id, nama: s.nama, nis: s.nis, dibuat_pada: l.dibuat_pada, dikirim: l.dikirim_wa_pada, url: l.url, guru: namaUser_(l.user_id) };
    });
  }
  out.jurnal = all_('StatusFinal').filter(function (f) {
    return f.jenis === 'JURNAL_BULANAN' && f.status === 'Final' && (f.ta_id === ta.ta_id || (f.periode >= String(ta.tgl_mulai).slice(0, 7) && f.periode <= String(ta.tgl_selesai).slice(0, 7))) && (admin || f.user_id === uid);
  }).sort(function (a, b) { return String(b.periode).localeCompare(a.periode); }).map(function (f) { return { final_id: f.final_id, user_id: f.user_id, guru: namaUser_(f.user_id), periode: f.periode, label: bulanIndo_(f.periode), tgl: f.tgl_final, url: f.file_url }; });
  return ok_(out);
}

function apiCetak_(ctx, d) {
  var ta = resolveTa_(d);
  if (d.jenis === 'nilai_akhir') {
    cekBaca_(ctx, d.kelas_id, d.mapel_id, ta);
    var r = apiRekap_(ctx, d).data;
    return ok_({ html: tplNilaiAkhir_(r, ta, d.kelas_id, d.mapel_id) });
  }
  if (d.jenis === 'perwalian') {
    var wali = waliKelasIds_(ctx.user.user_id);
    if (!isAdmin_(ctx.user) && wali.indexOf(d.kelas_id) < 0) return fail_('Anda bukan wali kelas ini.');
    return ok_({ html: tplPerwalian_(dataPerwalian_(ta, d.kelas_id)) });
  }
  return fail_('Jenis cetak tidak dikenal.');
}

// =====================================================================
//  TEMPLAT CETAK / PDF (A4) — memakai tabel agar rapi di konverter PDF Google
// =====================================================================
var CSS_CETAK = '@page{size:A4;margin:14mm 13mm}' +
  'body{font-family:Arial,Helvetica,sans-serif;color:#22301A;font-size:10.5px;margin:0;line-height:1.45}' +
  'table{border-collapse:collapse;width:100%}' +
  '.t th,.t td{border:1px solid #CED3C3;padding:5px 6px;vertical-align:top}' +
  '.t th{background:#EEF0E8;font-weight:bold;text-align:left;font-size:10px}' +
  '.c{text-align:center}.r{text-align:right}.b{font-weight:bold}.mut{color:#6D7562}' +
  '.kop td{border:none;vertical-align:middle}' +
  '.judul{text-align:center;font-size:14px;font-weight:bold;letter-spacing:.3px;margin:14px 0 2px}' +
  '.sub{text-align:center;color:#5C6552;margin-bottom:12px}' +
  '.h{font-size:11.5px;font-weight:bold;margin:14px 0 6px;color:#2F4A1C}' +
  '.box{border:1px solid #CED3C3;padding:8px 10px;background:#FAFAF6}' +
  '.id td{border:none;padding:2px 4px}' +
  '.ok{color:#15803D;font-weight:bold}.no{color:#DC2626;font-weight:bold}' +
  '.ttd td{border:none;text-align:center;vertical-align:top;padding:2px}' +
  'img.chart{width:100%;max-width:340px}';

// Kop surat resmi sekolah (mengikuti kop asli): logo di kiri; nama yayasan & nama sekolah besar tebal;
// baris keterangan (izin operasional, NPSN) dan alamat kecil tebal; garis ganda tebal-tipis. Huruf Times New Roman.
// Alamat boleh dua baris (Enter di Pengaturan). Telepon & email sengaja tidak dicantumkan, sama seperti kop asli.
// PENTING: tampilan pratinjau di Pengaturan (web/js/pages-admin.js → kopCetakHtml) harus sama dengan fungsi ini.
var KOP_HURUF = "'Times New Roman',Times,'Liberation Serif',serif";
function kopHtml_(s) {
  var besar = 'font-size:16pt;font-weight:bold;line-height:1.32', kecil = 'font-size:10pt;font-weight:bold;line-height:1.32';
  var teks = [];
  if (str_(s.kop_baris1)) teks.push('<div style="' + besar + '">' + esc_(str_(s.kop_baris1).toUpperCase()) + '</div>');
  teks.push('<div style="' + besar + '">' + esc_(str_(s.nama_sekolah).toUpperCase()) + '</div>');
  [s.kop_baris2, s.kop_baris3].forEach(function (b) { if (str_(b)) teks.push('<div style="' + kecil + '">' + esc_(str_(b)) + '</div>'); });
  if (str_(s.alamat)) teks.push('<div style="' + kecil + '">' + str_(s.alamat).split(/\r?\n/).map(esc_).join('<br>') + '</div>');
  var logo = s.logo_data ? '<img src="' + s.logo_data + '" alt="" style="width:118px;height:118px;object-fit:contain;display:block">' : '';
  return '<table class="kop" style="width:100%;border-collapse:collapse;font-family:' + KOP_HURUF + ';color:#000"><tr>' +
    '<td style="width:124px;padding:0;border:none;vertical-align:middle">' + logo + '</td>' +
    '<td style="padding:0 4px;border:none;vertical-align:middle;text-align:center">' + teks.join('') + '</td>' +
    '<td style="width:60px;padding:0;border:none"></td></tr></table>' +
    '<div style="border-top:3.5px solid #000;border-bottom:1px solid #000;height:1.5px;margin:7px 0 6px"></div>';
}
function ttdHtml_(s, kananJudul, kananNama, kananNip) {
  return '<table class="ttd" style="margin-top:22px"><tr>' +
    '<td style="width:50%">Mengetahui,<br>Kepala Sekolah<div style="height:58px"></div><b><u>' + esc_(s.nama_kepsek || '........................................') + '</u></b><br>' + (s.nip_kepsek ? 'NIP. ' + esc_(s.nip_kepsek) : '') + '</td>' +
    '<td style="width:50%">' + esc_(s.kota_ttd || '') + ', ' + tglIndo_(today_()) + '<br>' + esc_(kananJudul) + '<div style="height:58px"></div><b><u>' + esc_(kananNama || '........................................') + '</u></b><br>' + (kananNip ? 'NIP. ' + esc_(kananNip) : '') + '</td>' +
    '</tr></table>';
}
function halaman_(judul, isi, landscape) {
  return '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>' + esc_(judul) + '</title><style>' + CSS_CETAK +
    (landscape ? '@page{size:A4 landscape;margin:12mm}' : '') + '</style></head><body>' + isi + '</body></html>';
}
function fmtN_(v) { return v === null || v === undefined || v === '' ? '-' : String(v); }

function tplLaporan_(x, img) {
  var s = x.sekolah, r = x.rekap, kkm = x.kkm;
  var h = kopHtml_(s);
  h += '<div class="judul">LAPORAN PERKEMBANGAN BELAJAR SISWA</div><div class="sub">Mata Pelajaran ' + esc_(x.mapel) + ' • ' + esc_(x.ta_label) + '</div>';
  h += '<table class="box id"><tr><td class="mut" style="width:16%">Nama Siswa</td><td class="b" style="width:34%">' + esc_(x.siswa.nama) + '</td><td class="mut" style="width:16%">Kelas</td><td class="b">' + esc_(x.kelas) + '</td></tr>' +
    '<tr><td class="mut">NIS / NISN</td><td>' + esc_(x.siswa.nis || '-') + ' / ' + esc_(x.siswa.nisn || '-') + '</td><td class="mut">Wali Kelas</td><td>' + esc_(x.wali) + '</td></tr>' +
    '<tr><td class="mut">Guru Mapel</td><td>' + esc_(x.guru.nama) + '</td><td class="mut">KKM</td><td>' + kkm + '</td></tr></table>';
  h += '<div class="h">A. Rekapitulasi Nilai per Materi</div><table class="t"><tr><th>Materi Pokok</th><th class="c" style="width:13%">Nilai Awal</th><th class="c" style="width:13%">Remedial</th><th class="c" style="width:13%">Nilai Efektif</th><th class="c" style="width:16%">Status (KKM ' + kkm + ')</th></tr>';
  if (!x.materi.length) h += '<tr><td colspan="5" class="c mut">Belum ada penilaian.</td></tr>';
  x.materi.forEach(function (m) { h += '<tr><td>' + esc_(m.materi) + '</td><td class="c">' + fmtN_(m.awal) + '</td><td class="c">' + fmtN_(m.remedial) + '</td><td class="c b">' + fmtN_(m.efektif) + '</td><td class="c ' + (m.tuntas ? 'ok' : 'no') + '">' + (m.tuntas ? 'Tuntas' : 'Belum Tuntas') + '</td></tr>'; });
  h += '</table>';
  if (img && (img.trend || img.materi)) {
    h += '<div class="h">B. Grafik Perkembangan</div><table><tr>' +
      '<td style="width:50%;padding-right:6px;vertical-align:top">' + (img.trend ? '<div class="mut" style="margin-bottom:3px">Perkembangan nilai per pertemuan</div><img class="chart" src="' + img.trend + '">' : '') + '</td>' +
      '<td style="width:50%;padding-left:6px;vertical-align:top">' + (img.materi ? '<div class="mut" style="margin-bottom:3px">Nilai per materi</div><img class="chart" src="' + img.materi + '">' : '') + '</td></tr></table>';
  }
  h += '<div class="h">' + (img && (img.trend || img.materi) ? 'C' : 'B') + '. Rincian Penilaian</div><table class="t"><tr><th class="c" style="width:5%">No</th><th style="width:15%">Tanggal</th><th>Penilaian</th><th style="width:18%">Materi</th><th class="c" style="width:9%">Awal</th><th class="c" style="width:10%">Remedial</th><th class="c" style="width:9%">Efektif</th></tr>';
  x.rincian.forEach(function (p, i) { h += '<tr><td class="c">' + (i + 1) + '</td><td>' + tglPendek_(p.tanggal) + '</td><td>' + esc_(p.judul) + ' <span class="mut">(' + esc_(p.jenis) + ')</span></td><td>' + esc_(p.materi) + '</td><td class="c">' + fmtN_(p.awal) + '</td><td class="c">' + fmtN_(p.remedial) + '</td><td class="c b ' + (p.efektif < kkm ? 'no' : '') + '">' + fmtN_(p.efektif) + '</td></tr>'; });
  if (!x.rincian.length) h += '<tr><td colspan="7" class="c mut">Belum ada penilaian.</td></tr>';
  h += '</table>';
  var b = x.bobot;
  h += '<table style="margin-top:12px"><tr><td style="width:48%;vertical-align:top;padding-right:8px"><div class="h" style="margin-top:0">Kehadiran</div><table class="t"><tr><th class="c">Hadir</th><th class="c">Sakit</th><th class="c">Izin</th><th class="c">Alpa</th><th class="c">%</th></tr>' +
    '<tr><td class="c">' + r.hadir.H + '</td><td class="c">' + r.hadir.S + '</td><td class="c">' + r.hadir.I + '</td><td class="c">' + r.hadir.A + '</td><td class="c b">' + fmtN_(r.persen_hadir) + '</td></tr></table></td>' +
    '<td style="width:52%;vertical-align:top;padding-left:8px"><div class="h" style="margin-top:0">Nilai Akhir ' + (x.final ? '(Final)' : '(Sementara)') + '</div><table class="t"><tr><th>Komponen</th><th class="c">Bobot</th><th class="c">Nilai</th></tr>' +
    '<tr><td>Tugas</td><td class="c">' + b.b_tugas + '%</td><td class="c">' + fmtN_(r.rata_tugas) + '</td></tr><tr><td>Ulangan Harian</td><td class="c">' + b.b_uh + '%</td><td class="c">' + fmtN_(r.rata_uh) + '</td></tr>' +
    '<tr><td>UTS</td><td class="c">' + b.b_uts + '%</td><td class="c">' + fmtN_(r.nilai_uts) + '</td></tr><tr><td>UAS</td><td class="c">' + b.b_uas + '%</td><td class="c">' + fmtN_(r.nilai_uas) + '</td></tr>' +
    '<tr><td>Kehadiran</td><td class="c">' + b.b_hadir + '%</td><td class="c">' + fmtN_(r.persen_hadir) + '</td></tr>' +
    '<tr><td class="b">Nilai Akhir</td><td class="c">' + (r.lengkap ? 'Predikat ' + r.predikat : 'Belum lengkap') + '</td><td class="c b">' + fmtN_(r.lengkap ? r.nilai_akhir : r.na_sementara) + '</td></tr></table></td></tr></table>';
  h += '<div class="h">Deskripsi Capaian</div><div class="box">' + esc_(r.deskripsi || '-') + '</div>';
  h += '<div class="h">Catatan Guru untuk Orang Tua</div><div class="box" id="catatan-guru" style="min-height:34px">' + esc_(x.catatan || '-').replace(/\n/g, '<br>') + '</div>';
  h += ttdHtml_(s, 'Guru Mata Pelajaran', x.guru.nama, x.guru.nip);
  return halaman_('Laporan ' + x.siswa.nama + ' - ' + x.mapel, h);
}

function tplJurnal_(data, user) {
  var s = settings_();
  var mapel = uniq_(data.entri.map(function (e) { return e.mapel; })).join(', ');
  var h = kopHtml_(s) + '<div class="judul">JURNAL MENGAJAR GURU</div><div class="sub">Bulan ' + esc_(data.label) + '</div>';
  h += '<table class="id" style="margin-bottom:8px"><tr><td class="mut" style="width:14%">Nama Guru</td><td class="b">' + esc_(user ? user.nama : '-') + '</td><td class="mut" style="width:14%">Mata Pelajaran</td><td>' + esc_(mapel || '-') + '</td></tr>' +
    '<tr><td class="mut">NIP</td><td>' + esc_(user && user.nip ? user.nip : '-') + '</td><td class="mut">Keterisian</td><td>' + data.jumlah + ' jurnal • ' + data.persen + '% jadwal terisi</td></tr></table>';
  h += '<table class="t"><tr><th class="c" style="width:3%">No</th><th style="width:11%">Hari, Tanggal</th><th class="c" style="width:6%">Jam ke</th><th style="width:7%">Kelas</th><th style="width:13%">Materi / Bab</th><th style="width:14%">Tujuan Pembelajaran</th><th>Kegiatan</th><th style="width:9%">Metode</th><th style="width:10%">Tidak Hadir</th><th style="width:12%">Kendala / Tindak Lanjut</th></tr>';
  data.entri.forEach(function (e, i) {
    h += '<tr><td class="c">' + (i + 1) + '</td><td>' + esc_(e.hari) + ', ' + tglPendek_(e.tanggal) + '</td><td class="c">' + esc_(e.jam_ke) + '</td><td>' + esc_(e.kelas.join(', ')) + '</td><td>' + esc_(e.materi) + '</td><td>' + esc_(e.tujuan) + '</td><td>' + esc_(e.kegiatan).replace(/\n/g, '<br>') + '</td><td>' + esc_(e.metode) + '</td><td>' + esc_(e.tidak_hadir || '-') + '</td><td>' + esc_(e.kendala || '-') + (e.tindak_lanjut ? '<br><i>TL: ' + esc_(e.tindak_lanjut) + '</i>' : '') + '</td></tr>';
  });
  if (!data.entri.length) h += '<tr><td colspan="10" class="c mut">Belum ada jurnal.</td></tr>';
  h += '</table>' + ttdHtml_(s, 'Guru Mata Pelajaran', user ? user.nama : '', user ? user.nip : '');
  return halaman_('Jurnal Mengajar ' + data.label, h, true);
}

function tplNilaiAkhir_(r, ta, kelas_id, mapel_id) {
  var s = settings_(), b = r.bobot, guru = by_('Users', 'user_id', pengampu_(kelas_id, mapel_id, ta.ta_id));
  var rapor = r.mode !== 'UTS';
  var h = kopHtml_(s) + '<div class="judul">' + (r.mode === 'UTS' ? 'DAFTAR NILAI TENGAH SEMESTER (UTS)' : 'DAFTAR NILAI AKHIR SEMESTER') + '</div><div class="sub">' + esc_(taLabel_(ta)) + '</div>';
  h += '<table class="id" style="margin-bottom:8px"><tr><td class="mut" style="width:14%">Mata Pelajaran</td><td class="b">' + esc_(namaMapel_(mapel_id)) + '</td><td class="mut" style="width:12%">Kelas</td><td class="b">' + esc_(namaKelas_(kelas_id)) + '</td></tr>' +
    '<tr><td class="mut">Bobot</td><td>Tugas ' + b.b_tugas + '% • UH ' + b.b_uh + '% • UTS ' + b.b_uts + '% • UAS ' + b.b_uas + '% • Hadir ' + b.b_hadir + '%</td><td class="mut">KKM / Status</td><td>' + r.kkm + ' • ' + esc_(r.status) + '</td></tr></table>';
  h += '<table class="t"><tr><th class="c" style="width:3%">No</th><th style="width:8%">NIS</th><th style="width:17%">Nama Siswa</th><th class="c">Tugas</th><th class="c">UH</th><th class="c">UTS</th>' + (r.mode === 'UTS' ? '' : '<th class="c">UAS</th>') + '<th class="c">% Hadir</th><th class="c">Nilai Akhir</th>' + (rapor ? '<th class="c">Nilai Perbaikan</th><th class="c">Nilai Rapor</th>' : '') + '<th class="c">Pred.</th><th class="c">Status</th><th style="width:' + (rapor ? 24 : 28) + '%">Deskripsi Capaian</th></tr>';
  r.rows.forEach(function (x, i) {
    h += '<tr><td class="c">' + (i + 1) + '</td><td>' + esc_(x.nis) + '</td><td>' + esc_(x.nama) + '</td><td class="c">' + fmtN_(x.rata_tugas) + '</td><td class="c">' + fmtN_(x.rata_uh) + '</td><td class="c">' + fmtN_(x.nilai_uts) + '</td>' + (r.mode === 'UTS' ? '' : '<td class="c">' + fmtN_(x.nilai_uas) + '</td>') +
      '<td class="c">' + fmtN_(x.persen_hadir) + '</td><td class="c b ' + (x.nilai_akhir !== null && x.nilai_akhir < r.kkm ? 'no' : '') + '">' + fmtN_(x.lengkap ? x.nilai_akhir : null) + '</td>' + (rapor ? '<td class="c">' + (x.tidak_kumpul ? 'TM' : fmtN_(x.nilai_perbaikan)) + '</td><td class="c b">' + fmtN_(x.nilai_rapor) + '</td>' : '') + '<td class="c">' + esc_(rapor ? x.predikat_rapor : x.predikat) + '</td><td class="c">' + esc_(x.status) + '</td><td>' + esc_(x.deskripsi) + '</td></tr>';
  });
  h += '</table>';
  if (rapor && r.batas !== null && r.batas !== undefined) h += '<div class="mut" style="margin-top:6px">Batas bawah nilai rapor kelas ini: ' + r.batas + '. Siswa yang nilai akhirnya di bawah batas mengerjakan tugas perbaikan, lalu nilai rapornya menjadi ' + r.batas + '. TM = tidak mengumpulkan tugas perbaikan sampai tenggat kesempatan terakhir; nilai rapornya tetap nilai akhir. Predikat mengikuti nilai rapor; status ketuntasan mengikuti nilai akhir.</div>';
  h += ttdHtml_(s, 'Guru Mata Pelajaran', guru ? guru.nama : '', guru ? guru.nip : '');
  return halaman_('Daftar Nilai ' + namaMapel_(mapel_id) + ' ' + namaKelas_(kelas_id), h, true);
}

function tplPerwalian_(x) {
  var s = settings_(), wali = x.kelas ? by_('Users', 'user_id', x.kelas.wali_user_id) : null;
  var h = kopHtml_(s) + '<div class="judul">REKAP NILAI KELAS ' + esc_(x.kelas ? x.kelas.nama_kelas : '') + '</div><div class="sub">' + esc_(x.ta_label) + ' • Rata-rata kelas ' + fmtN_(x.kpi.rata) + '</div>';
  h += '<table class="t"><tr><th class="c" style="width:3%">No</th><th style="width:20%">Nama Siswa</th>' + x.mapel.map(function (m) { return '<th class="c">' + esc_(m.nama) + '</th>'; }).join('') + '<th class="c">Rata-rata</th></tr>';
  x.rows.forEach(function (r, i) {
    h += '<tr><td class="c">' + (i + 1) + '</td><td>' + esc_(r.nama) + '</td>' + x.mapel.map(function (m) { var v = r.nilai[m.mapel_id].v; return '<td class="c ' + (v !== null && v < m.kkm ? 'no' : '') + '">' + fmtN_(v) + '</td>'; }).join('') + '<td class="c b">' + fmtN_(r.rata) + '</td></tr>';
  });
  h += '<tr><td></td><td class="b">Rata-rata Kelas</td>' + x.rata_mapel.map(function (v) { return '<td class="c b">' + fmtN_(v) + '</td>'; }).join('') + '<td class="c b">' + fmtN_(x.kpi.rata) + '</td></tr></table>';
  h += '<div class="mut" style="margin-top:6px">Nilai bertanda merah berada di bawah KKM. Nilai yang belum difinalisasi bersifat sementara.</div>';
  h += ttdHtml_(s, 'Wali Kelas', wali ? wali.nama : '', wali ? wali.nip : '');
  return halaman_('Rekap Kelas ' + (x.kelas ? x.kelas.nama_kelas : ''), h, true);
}

function tplEmail_(judul, isi, tombol, url) {
  var s = settings_();
  return '<div style="font-family:Arial,sans-serif;background:#F6F6F1;padding:24px"><div style="max-width:560px;margin:auto;background:#fff;border-radius:14px;overflow:hidden;border:1px solid #E4E6DC">' +
    '<div style="background:#2F4A1C;color:#fff;padding:18px 22px"><div style="font-size:12px;color:#F6B44A;font-weight:bold">SIGMA ISTIQOMAH</div><div style="font-size:18px;font-weight:bold">' + esc_(judul) + '</div></div>' +
    '<div style="padding:20px 22px;color:#22301A;font-size:14px;line-height:1.6">' + isi +
    (tombol && url ? '<p style="margin-top:18px"><a href="' + esc_(url) + '" style="background:#E39B2C;color:#2F4A1C;text-decoration:none;font-weight:bold;padding:10px 18px;border-radius:10px;display:inline-block">' + esc_(tombol) + '</a></p>' : '') +
    '</div><div style="padding:12px 22px;color:#6D7562;font-size:12px;border-top:1px solid #E4E6DC">' + esc_(s.nama_sekolah) + ' • Email otomatis, mohon tidak dibalas.</div></div></div>';
}
function kirimEmail_(to, subjek, html) {
  arr_(to).forEach(function (t) { try { ENV.mail(t, subjek, html); } catch (e) { log_(null, 'Sistem', 'Email gagal terkirim', String(e.message || e).slice(0, 150)); } });
}

// ---------- Pengingat jurnal harian (dipanggil pemicu waktu) ----------
function jalankanPengingat_(tgl) {
  tgl = tgl || today_();
  if (!hariSekolah_(tgl)) return { dikirim: 0, alasan: 'Bukan hari sekolah / hari libur' };
  var ta = taAktif_();
  if (!ta || tgl < ta.tgl_mulai || tgl > ta.tgl_selesai) return { dikirim: 0, alasan: 'Di luar periode tahun ajaran aktif' };
  var daftar = [];
  all_('Users').filter(function (u) { return u.status === 'Aktif'; }).forEach(function (u) {
    var belum = statusJadwal_(u.user_id, tgl, ta.ta_id).filter(function (j) { return !j.sudah; });
    if (!belum.length || !emailValid_(u.email)) return;
    var isi = '<p>Yth. ' + esc_(u.nama) + ',</p><p>Jurnal mengajar hari ini (<b>' + namaHari_(weekday_(tgl)) + ', ' + tglIndo_(tgl) + '</b>) untuk jadwal berikut belum diisi:</p><ul>' +
      belum.map(function (j) { return '<li>' + esc_(j.mapel) + ' — Kelas ' + esc_(j.kelas) + ' (jam ke ' + esc_(j.jam_ke) + (j.waktu ? ', ' + esc_(j.waktu) : '') + ')</li>'; }).join('') + '</ul><p>Mohon segera dilengkapi. Terima kasih.</p>';
    kirimEmail_([u.email], '[SIGMA] Pengingat: jurnal mengajar hari ini belum diisi', tplEmail_('Pengingat Jurnal Mengajar', isi, 'Isi Jurnal Sekarang', setting_('app_url') ? setting_('app_url') + '#/jurnal' : ''));
    daftar.push(u.nama);
  });
  if (daftar.length) log_(null, 'Sistem', 'Pengingat jurnal terkirim', daftar.length + ' guru: ' + daftar.join(', ').slice(0, 300));
  return { dikirim: daftar.length, daftar: daftar };
}

// =====================================================================
//  KURIKULUM (ADMIN): DASHBOARD, GURU, SISWA, DATA MASTER, PENGATURAN,
//  PENGAJUAN, LOG — serta DISPATCHER API
// =====================================================================

// [{ mapel, kelas: ['7 AL FATIH', …], tingkat: ['7', '8'] }] per mapel yang diampu guru
function daftarMapelKelas_(uid, ta_id) {
  var g = {};
  penugasanUser_(uid, ta_id).forEach(function (p) { (g[p.mapel_id] = g[p.mapel_id] || []).push(by_('Kelas', 'kelas_id', p.kelas_id)); });
  return Object.keys(g).map(function (m) {
    var ks = g[m].filter(Boolean).sort(urutKelas_);
    return { mapel: namaMapel_(m), kelas: ks.map(function (k) { return k.nama_kelas; }), tingkat: uniq_(ks.map(function (k) { return String(k.tingkat || ''); }).filter(Boolean)) };
  });
}
function labelMapelKelas_(uid, ta_id) {
  return daftarMapelKelas_(uid, ta_id).map(function (x) { return x.mapel + ' (' + x.kelas.join(', ') + ')'; }).join('; ');
}

function apiDashKurikulum_(ctx, d) {
  var ta = resolveTa_(d), tgl = today_();
  var users = all_('Users'), aktif = users.filter(function (u) { return u.status === 'Aktif'; });
  var pairs = {};
  all_('Penugasan').forEach(function (p) {
    if (p.ta_id !== ta.ta_id) return;
    if (d.mapel_id && p.mapel_id !== d.mapel_id) return;
    var k = by_('Kelas', 'kelas_id', p.kelas_id); if (!k) return;
    if (d.tingkat && String(k.tingkat) !== String(d.tingkat)) return;
    pairs[p.kelas_id + '|' + p.mapel_id] = pairs[p.kelas_id + '|' + p.mapel_id] || { kelas_id: p.kelas_id, mapel_id: p.mapel_id, users: [] };
    pairs[p.kelas_id + '|' + p.mapel_id].users.push(p.user_id);
  });
  var pairList = Object.keys(pairs).map(function (k) { return pairs[k]; });
  var perhatian = {}, perKelas = {}, hadirAll = [], perUser = {}, final = 0, tindak = [];
  // laporan orang tua yang sudah dikirim bulan ini: siswa|mapel
  var blnIni = tgl.slice(0, 7), lapBulan = {};
  all_('RiwayatLaporan').forEach(function (l) { if (l.ta_id === ta.ta_id && String(l.dikirim_wa_pada).slice(0, 7) === blnIni) lapBulan[l.siswa_id + '|' + l.mapel_id] = 1; });
  pairList.forEach(function (pr) {
    var rek = hitungRekap_(ta.ta_id, pr.kelas_id, pr.mapel_id, 'AKHIR');
    var f = statusFinal_(pr.kelas_id, pr.mapel_id, ta.ta_id, 'NILAI_AKHIR'), isFinal = !!(f && f.status === 'Final');
    if (isFinal) final++;
    rek.rows.forEach(function (r) {
      if (r.rata !== null && r.rata < rek.kkm) perhatian[r.siswa_id] = 1;
      if (r.persen_hadir !== null) hadirAll.push(r.persen_hadir);
      if (r.rata !== null) (perKelas[pr.kelas_id] = perKelas[pr.kelas_id] || []).push(r.rata);
      if (r.tidak_kumpul && !isFinal) tindak.push({ nama: r.nama, kelas: namaKelas_(pr.kelas_id), mapel: namaMapel_(pr.mapel_id), guru: namaUser_(pengampu_(pr.kelas_id, pr.mapel_id, ta.ta_id)), nilai_akhir: r.nilai_akhir, batas: r.batas, tenggat: r.tenggat_perbaikan });
    });
    var nLap = rek.rows.filter(function (r) { return lapBulan[r.siswa_id + '|' + pr.mapel_id]; }).length;
    uniq_(pr.users).forEach(function (u) { (perUser[u] = perUser[u] || []).push({ kelengkapan: rek.penilaian.length ? rek.kelengkapan : 0, final: isFinal, lap: nLap, siswa: rek.rows.length }); });
  });
  var sekolah = hariSekolah_(tgl) && tgl >= ta.tgl_mulai && tgl <= ta.tgl_selesai && ta.status === 'Aktif';
  // status finalisasi bobot per guru × mapel (dari pasangan kelas-mapel yang tersaring)
  var bobotGuru = {}, bobotSeen = {};
  pairList.forEach(function (pr) {
    uniq_(pr.users).forEach(function (u) {
      var k = u + '|' + pr.mapel_id; if (bobotSeen[k]) return; bobotSeen[k] = 1;
      (bobotGuru[u] = bobotGuru[u] || []).push({ mapel_id: pr.mapel_id, final: bobotFinal_(u, pr.mapel_id, ta.ta_id) });
    });
  });
  var statusGuru = aktif.filter(function (u) { return perUser[u.user_id]; }).map(function (u) {
    var st = sekolah ? statusJadwal_(u.user_id, tgl, ta.ta_id) : [], list = perUser[u.user_id];
    var nf = list.filter(function (x) { return x.final; }).length;
    return {
      user_id: u.user_id, nama: u.nama, mapel: labelMapelKelas_(u.user_id, ta.ta_id), mapel_kelas: daftarMapelKelas_(u.user_id, ta.ta_id),
      jurnal: st.length ? (st.every(function (x) { return x.sudah; }) ? 'Sudah' : 'Belum') : '-',
      kelengkapan: Math.round(avg_(list.map(function (x) { return x.kelengkapan; })) || 0),
      final: nf === list.length ? 'Tuntas' : nf ? 'Proses' : 'Belum', final_n: nf, final_total: list.length,
      laporan_n: list.reduce(function (a, x) { return a + x.lap; }, 0), laporan_total: list.reduce(function (a, x) { return a + x.siswa; }, 0),
      bobot_n: (bobotGuru[u.user_id] || []).filter(function (x) { return x.final; }).length, bobot_total: (bobotGuru[u.user_id] || []).length
    };
  }).sort(function (a, b) { return (a.jurnal === 'Belum' ? 0 : 1) - (b.jurnal === 'Belum' ? 0 : 1) || a.kelengkapan - b.kelengkapan; });
  var bln = tgl.slice(0, 7);
  // tren siswa di bawah KKM per bulan
  var tren = [], aturan = setting_('aturan_remedial');
  var bulanList = []; var cur = String(ta.tgl_mulai).slice(0, 7), akhir = (ta.tgl_selesai < tgl ? ta.tgl_selesai : tgl).slice(0, 7);
  var guard = 0;
  while (cur <= akhir && guard++ < 13) { bulanList.push(cur); var p = cur.split('-'), y = Number(p[0]), m = Number(p[1]) + 1; if (m > 12) { m = 1; y++; } cur = y + '-' + ('0' + m).slice(-2); }
  var nilaiPen = groupBy_('Nilai', 'penilaian_id');
  var perBulan = {}; bulanList.forEach(function (b) { perBulan[b] = {}; });
  all_('Penilaian').forEach(function (pn) {
    if (pn.ta_id !== ta.ta_id || pn.jenis === JENIS_PERBAIKAN || !pairs[pn.kelas_id + '|' + pn.mapel_id]) return;
    var b = String(pn.tanggal).slice(0, 7); if (!perBulan[b]) return;
    var kkm = kkm_(pn.mapel_id, pn.kelas_id);
    (nilaiPen[pn.penilaian_id] || []).forEach(function (n) { var ef = efektif_(n, kkm, aturan); if (ef !== null && ef < kkm) perBulan[b][n.siswa_id] = 1; });
  });
  bulanList.forEach(function (b) { tren.push({ label: BULAN[Number(b.split('-')[1]) - 1].slice(0, 3), jumlah: Object.keys(perBulan[b]).length }); });
  var kelasChart = all_('Kelas').filter(function (k) { return !d.tingkat || String(k.tingkat) === String(d.tingkat); }).sort(urutKelas_)
    .map(function (k) { return { label: k.nama_kelas, kelas_id: k.kelas_id, rata: r1_(avg_(perKelas[k.kelas_id] || [])) }; }).filter(function (x) { return x.rata !== null; });
  var baru = users.filter(function (u) { return u.peran === 'GURU' && u.ditinjau !== '1'; });
  return ok_({
    kpi: {
      guru_aktif: aktif.length, belum_jurnal: statusGuru.filter(function (g) { return g.jurnal === 'Belum'; }).length,
      final: final, final_total: pairList.length, perhatian: Object.keys(perhatian).length,
      pengajuan: all_('PengajuanPerubahan').filter(function (p) { return p.status === 'Menunggu'; }).length,
      pendaftar_baru: baru.length, laporan: all_('RiwayatLaporan').filter(function (l) { return String(l.dikirim_wa_pada).slice(0, 7) === bln; }).length,
      kehadiran: hadirAll.length ? Math.round(avg_(hadirAll)) : null,
      bobot_final: Object.keys(bobotSeen).filter(function (k) { var x = k.split('|'); return bobotFinal_(x[0], x[1], ta.ta_id); }).length, bobot_total: Object.keys(bobotSeen).length
    },
    status_guru: statusGuru, tindak_lanjut: tindak.sort(function (a, b) { return String(a.tenggat || '9').localeCompare(String(b.tenggat || '9')); }), bulan_label: bulanIndo_(blnIni), chart_kelas: kelasChart, tren: tren, kkm: d.mapel_id ? kkm_(d.mapel_id, kelasChart.length ? kelasChart[0].kelas_id : '') : 75,
    kkm_kelas: d.mapel_id ? kelasChart.map(function (c) { return kkm_(d.mapel_id, c.kelas_id); }) : null, sistem: peringatanSistem_(),
    reset: users.filter(function (u) { return u.minta_reset === '1'; }).map(function (u) { return { user_id: u.user_id, nama: u.nama }; }),
    baru: baru.map(function (u) { return { user_id: u.user_id, nama: u.nama, dibuat_pada: u.dibuat_pada }; }),
    ta_label: taLabel_(ta), hari_sekolah: sekolah, diperbarui: nowStr_()
  });
}

// ---------- Kelola guru ----------
function adminTersisa_(kecuali) { return all_('Users').filter(function (u) { return u.peran === 'KURIKULUM' && u.status === 'Aktif' && u.user_id !== kecuali; }).length; }
function apiGuruList_(ctx) {
  var ta = taAktif_(), taId = ta ? ta.ta_id : '';
  return ok_(all_('Users').map(function (u) {
    var png = penugasanUser_(u.user_id, taId);
    return {
      user_id: u.user_id, nama: u.nama, email: u.email, nip: u.nip, no_wa: u.no_wa, peran: u.peran, status: u.status,
      baru: u.peran === 'GURU' && u.ditinjau !== '1', minta_reset: u.minta_reset === '1', dibuat_pada: u.dibuat_pada, login_terakhir: u.login_terakhir,
      mapel: uniq_(png.map(function (p) { return namaMapel_(p.mapel_id); })), kelas: uniq_(png.map(function (p) { return p.kelas_id; })).map(namaKelas_).sort(),
      mapel_ids: uniq_(png.map(function (p) { return p.mapel_id; })), kelas_ids: uniq_(png.map(function (p) { return p.kelas_id; })),
      wali: waliKelasIds_(u.user_id).map(namaKelas_), jadwal: all_('Jadwal').filter(function (j) { return j.user_id === u.user_id && j.ta_id === taId; })
    };
  }).sort(function (a, b) { return (b.baru ? 1 : 0) - (a.baru ? 1 : 0) || (b.minta_reset ? 1 : 0) - (a.minta_reset ? 1 : 0) || String(a.nama).localeCompare(b.nama); }));
}
function apiGuruStatus_(ctx, d) {
  var u = by_('Users', 'user_id', d.user_id); if (!u) return fail_('Pengguna tidak ditemukan.');
  if (u.user_id === ctx.user.user_id) return fail_('Anda tidak bisa menonaktifkan akun sendiri.');
  var status = d.status === 'Aktif' ? 'Aktif' : 'Nonaktif';
  if (status === 'Nonaktif' && u.peran === 'KURIKULUM' && !adminTersisa_(u.user_id)) return fail_('Harus ada minimal satu akun kurikulum aktif.');
  upd_('Users', 'user_id', u.user_id, { status: status, ditinjau: '1' });
  if (status === 'Nonaktif') cabutSesi_(u.user_id);
  log_(ctx, 'Akun Guru', 'Mengubah status akun ' + u.nama, u.email, u.status, status);
  return ok_(null, 'Akun ' + u.nama + ' ' + (status === 'Aktif' ? 'diaktifkan' : 'dinonaktifkan') + '.');
}
function apiGuruTinjau_(ctx, d) { upd_('Users', 'user_id', d.user_id, { ditinjau: '1' }); return ok_(null, 'Ditandai sudah ditinjau.'); }
function apiGuruReset_(ctx, d) {
  var u = by_('Users', 'user_id', d.user_id); if (!u) return fail_('Pengguna tidak ditemukan.');
  var sandi = ENV.crypto.password(10);
  simpanSandi_(u.user_id, sandi); cabutSesi_(u.user_id);
  upd_('Users', 'user_id', u.user_id, { minta_reset: '' });
  log_(ctx, 'Akun Guru', 'Reset kata sandi ' + u.nama, u.email);
  return ok_({ sandi: sandi, nama: u.nama, email: u.email }, 'Kata sandi sementara dibuat.');
}
function apiGuruTambah_(ctx, d) {
  var nama = str_(d.nama), email = normEmail_(d.email);
  if (nama.length < 3) return fail_('Nama minimal 3 huruf.');
  if (!emailValid_(email)) return fail_('Format email tidak valid.');
  if (all_('Users').some(function (x) { return normEmail_(x.email) === email; })) return fail_('Email sudah terdaftar.');
  var wa = normWa_(d.no_wa); if (wa && !waValid_(wa)) return fail_('Nomor WhatsApp tidak valid.');
  var u = ins_('Users', [{ user_id: id_('USR'), nama: nama, email: email, nip: str_(d.nip), no_wa: wa, peran: d.peran === 'KURIKULUM' ? 'KURIKULUM' : 'GURU', status: 'Aktif', ditinjau: '1', minta_reset: '', dibuat_pada: nowStr_(), login_terakhir: '' }])[0];
  var sandi = ENV.crypto.password(10); simpanSandi_(u.user_id, sandi);
  if (d.mapel_ids) { var ta = taAktif_(); if (ta) simpanPenugasan_(u.user_id, validasiPenugasan_(d), ta.ta_id); }
  log_(ctx, 'Akun Guru', 'Menambah akun ' + (u.peran === 'KURIKULUM' ? 'kurikulum' : 'guru'), nama + ' · ' + email);
  return ok_({ sandi: sandi, nama: nama, email: email }, 'Akun dibuat.');
}
function apiGuruPeran_(ctx, d) {
  var u = by_('Users', 'user_id', d.user_id); if (!u) return fail_('Pengguna tidak ditemukan.');
  var peran = d.peran === 'KURIKULUM' ? 'KURIKULUM' : 'GURU';
  if (peran === 'GURU' && u.peran === 'KURIKULUM' && !adminTersisa_(u.user_id)) return fail_('Harus ada minimal satu akun kurikulum aktif.');
  upd_('Users', 'user_id', u.user_id, { peran: peran, ditinjau: '1' });
  cabutSesi_(u.user_id);
  log_(ctx, 'Akun Guru', 'Mengubah peran ' + u.nama, u.email, u.peran, peran);
  return ok_(null, 'Peran ' + u.nama + ' menjadi ' + (peran === 'KURIKULUM' ? 'Kurikulum' : 'Guru') + '.');
}

// ---------- Data siswa ----------
function normKelas_(s) {
  var t = String(s || '').toUpperCase().replace(/KELAS/g, '').replace(/[\s.\-_/]/g, '');
  var m = t.match(/^(IX|VIII|VII|X{0,1}I{0,3}V?I{0,3})([A-Z0-9]*)$/);
  var rom = { VII: '7', VIII: '8', IX: '9' };
  if (m && rom[m[1]]) t = rom[m[1]] + m[2];
  return t;
}
function cariKelas_(nama) {
  var n = normKelas_(nama);
  return all_('Kelas').filter(function (k) { return normKelas_(k.nama_kelas) === n; })[0] || null;
}
// Nama kelas untuk disimpan: rapi, huruf besar, tanpa awalan "Kelas"
function namaKelasBersih_(s) { return String(s || '').trim().replace(/\s+/g, ' ').replace(/^KELAS\s+/i, '').toUpperCase().slice(0, 40); }
// Tingkat 7/8/9 dari nama kelas: "7A", "VII Abu Bakar", "7.1", "Ikhwan 8" → 7/7/7/8; tidak terbaca → null
function tingkatDariNama_(nama) {
  var n = normKelas_(nama);
  if (/^[789]/.test(n)) return Number(n.charAt(0));
  var t = ' ' + String(nama || '').toUpperCase().replace(/[^A-Z0-9]+/g, ' ') + ' ';
  var m = t.match(/ (VIII|VII|IX|7|8|9) /);
  if (!m) return null;
  return { VII: 7, VIII: 8, IX: 9 }[m[1]] || Number(m[1]);
}
// Kelas yang sudah dipakai di data mana pun (siswa, penugasan, jadwal, nilai, kehadiran, jurnal, finalisasi, wali kelas)
function kelasDipakai_() {
  var pakai = {};
  ['Siswa', 'Penugasan', 'Jadwal', 'Penilaian', 'Kehadiran', 'Jurnal', 'StatusFinal'].forEach(function (t) {
    all_(t).forEach(function (r) { if (r.kelas_id) pakai[r.kelas_id] = 1; });
  });
  all_('Kelas').forEach(function (k) { if (k.wali_user_id) pakai[k.kelas_id] = 1; });
  return pakai;
}
function apiSiswaSimpan_(ctx, d) {
  var nama = str_(d.nama), nis = str_(d.nis);
  if (!nama) return fail_('Nama siswa wajib diisi.');
  if (!nis) return fail_('NIS wajib diisi.');
  if (!by_('Kelas', 'kelas_id', d.kelas_id)) return fail_('Pilih kelas.');
  var wa = normWa_(d.wa_ortu); if (wa && !waValid_(wa)) return fail_('Nomor WA orang tua tidak valid.');
  var dup = all_('Siswa').filter(function (s) { return String(s.nis) === nis && s.siswa_id !== d.siswa_id; })[0];
  if (dup) return fail_('NIS ' + nis + ' sudah dipakai ' + dup.nama + '.');
  var data = { nis: nis, nisn: str_(d.nisn), nama: nama, jk: d.jk === 'P' ? 'P' : 'L', kelas_id: d.kelas_id, nama_ortu: str_(d.nama_ortu), wa_ortu: wa, status: d.status || 'Aktif' };
  if (d.siswa_id) { var lama = by_('Siswa', 'siswa_id', d.siswa_id); upd_('Siswa', 'siswa_id', d.siswa_id, data); log_(ctx, 'Data Siswa', 'Mengubah data siswa', nama, lama ? namaKelas_(lama.kelas_id) + ' ' + lama.status : '', namaKelas_(d.kelas_id) + ' ' + data.status); }
  else { ins_('Siswa', [Object.assign({ siswa_id: id_('SSW') }, data)]); log_(ctx, 'Data Siswa', 'Menambah siswa', nama + ' · ' + namaKelas_(d.kelas_id)); }
  return ok_(null, 'Data siswa tersimpan.');
}
function apiSiswaHapus_(ctx, d) {
  var s = by_('Siswa', 'siswa_id', d.siswa_id); if (!s) return fail_('Siswa tidak ditemukan.');
  var dipakai = all_('Nilai').some(function (n) { return n.siswa_id === s.siswa_id; }) || all_('Kehadiran').some(function (h) { return h.siswa_id === s.siswa_id; });
  if (dipakai) { upd_('Siswa', 'siswa_id', s.siswa_id, { status: 'Pindah' }); log_(ctx, 'Data Siswa', 'Menandai siswa pindah', s.nama); return ok_(null, s.nama + ' sudah memiliki nilai, jadi ditandai "Pindah" agar riwayatnya tetap tersimpan.'); }
  del_('Siswa', function (x) { return x.siswa_id === s.siswa_id; });
  log_(ctx, 'Data Siswa', 'Menghapus siswa', s.nama);
  return ok_(null, 'Siswa dihapus.');
}
function apiSiswaImpor_(ctx, d) {
  var rows = arr_(d.rows).slice(0, 2000), seen = {}, hasil = [], c = { baru: 0, perbarui: 0, gagal: 0 };
  var adaNis = {}; all_('Siswa').forEach(function (s) { adaNis[String(s.nis)] = s; });
  var kelasBaru = {}, urutBaru = [], disebut = {};      // kelas baru dari file (kunci = nama ternormalisasi)
  rows.forEach(function (r, i) {
    var o = { baris: i + 2, nis: str_(r.nis), nisn: str_(r.nisn), nama: str_(r.nama), jk: /^p/i.test(str_(r.jk)) ? 'P' : 'L', kelas: str_(r.kelas), nama_ortu: str_(r.nama_ortu), wa_ortu: normWa_(r.wa_ortu), wa_asli: str_(r.wa_ortu) };
    var kn = normKelas_(o.kelas), k = o.kelas ? cariKelas_(o.kelas) : null, t = k || !o.kelas ? null : tingkatDariNama_(o.kelas);
    if (o.kelas) disebut[kn] = 1;
    if (!o.nis) o.galat = 'NIS kosong';
    else if (seen[o.nis]) o.galat = 'NIS ganda';
    else if (!o.nama) o.galat = 'Nama kosong';
    else if (!o.kelas) o.galat = 'Kelas kosong';
    else if (!k && !t) o.galat = 'Kelas tidak dikenal (nama kelas harus memuat tingkat 7, 8, atau 9)';
    else if (o.wa_asli && !waValid_(o.wa_ortu)) o.galat = 'No. WA tidak valid';
    seen[o.nis] = 1;
    if (o.galat) { c.gagal++; o.status = o.galat; }
    else {
      if (k) { o.kelas_id = k.kelas_id; o.kelas = k.nama_kelas; }
      else {
        if (!kelasBaru[kn]) { kelasBaru[kn] = { nama_kelas: namaKelasBersih_(o.kelas), tingkat: t }; urutBaru.push(kn); }
        o.kelas = kelasBaru[kn].nama_kelas; o.kelas_kunci = kn;
      }
      if (adaNis[o.nis]) { c.perbarui++; o.status = 'Perbarui'; } else { c.baru++; o.status = 'Siap Impor'; }
      if (!k) o.status += ' · kelas baru';
    }
    hasil.push(o);
  });
  // Bila file membawa nama kelas baru, kelas lama yang KOSONG & tidak disebut di file ikut dirapikan
  // (hanya kelas tanpa siswa, penugasan, jadwal, nilai, kehadiran, jurnal, maupun wali kelas)
  var hapus = [];
  if (urutBaru.length) {
    var dipakai = kelasDipakai_();
    hapus = all_('Kelas').filter(function (k) { return !dipakai[k.kelas_id] && !disebut[normKelas_(k.nama_kelas)]; }).sort(urutKelas_);
  }
  c.kelas_baru = urutBaru.map(function (kn) { return kelasBaru[kn].nama_kelas; });
  c.kelas_hapus = hapus.map(function (k) { return k.nama_kelas; });
  if (!d.commit) return ok_({ rows: hasil, ringkas: c });

  var idBaru = {};
  if (urutBaru.length) ins_('Kelas', urutBaru.map(function (kn) { idBaru[kn] = id_('KLS'); return { kelas_id: idBaru[kn], nama_kelas: kelasBaru[kn].nama_kelas, tingkat: kelasBaru[kn].tingkat, wali_user_id: '' }; }));
  if (hapus.length) { var hid = {}; hapus.forEach(function (k) { hid[k.kelas_id] = 1; }); del_('Kelas', function (x) { return !!hid[x.kelas_id]; }); }
  var baru = [], ubah = [];
  hasil.forEach(function (o) {
    if (o.galat) return;
    if (!o.kelas_id) o.kelas_id = idBaru[o.kelas_kunci];
    delete o.kelas_kunci;
    var data = { nis: o.nis, nisn: o.nisn, nama: o.nama, jk: o.jk, kelas_id: o.kelas_id, nama_ortu: o.nama_ortu, wa_ortu: o.wa_ortu, status: 'Aktif' };
    if (adaNis[o.nis]) ubah.push({ id: adaNis[o.nis].siswa_id, patch: data });
    else baru.push(Object.assign({ siswa_id: id_('SSW') }, data));
  });
  if (baru.length) ins_('Siswa', baru);
  if (ubah.length) updMany_('Siswa', 'siswa_id', ubah);
  if (urutBaru.length) log_(ctx, 'Data Master', 'Membuat kelas dari file impor', c.kelas_baru.join(', '));
  if (hapus.length) log_(ctx, 'Data Master', 'Menghapus kelas kosong yang tidak ada di file impor', c.kelas_hapus.join(', '));
  log_(ctx, 'Data Siswa', 'Impor data siswa dari Excel', 'Ditambah ' + baru.length + ' · Diperbarui ' + ubah.length + ' · Gagal ' + c.gagal);
  return ok_({ rows: hasil, ringkas: { baru: baru.length, perbarui: ubah.length, gagal: c.gagal, kelas_baru: c.kelas_baru, kelas_hapus: c.kelas_hapus } },
    'Impor selesai: ' + baru.length + ' ditambah, ' + ubah.length + ' diperbarui.' + (urutBaru.length ? ' ' + urutBaru.length + ' kelas baru dibuat.' : '') + (hapus.length ? ' ' + hapus.length + ' kelas kosong dihapus.' : ''));
}
function apiNaikKelas_(ctx, d) {
  if (d.konfirmasi !== 'NAIK KELAS') return fail_('Ketik NAIK KELAS untuk konfirmasi.');
  var ta = taAktif_(); if (ta) catatAnggota_(ta.ta_id);       // daftar kelas semester ini tetap tersimpan untuk arsip
  var r = rencanaNaik_();
  updMany_('Siswa', 'siswa_id', r.ubah);
  log_(ctx, 'Data Siswa', 'Proses kenaikan kelas', 'Naik ' + r.naik + ' · Lulus ' + r.lulus + ' · Dilewati ' + r.lewat.length);
  return ok_({ naik: r.naik, lulus: r.lulus, lewat: r.lewat }, r.naik + ' siswa naik kelas, ' + r.lulus + ' siswa lulus.' + (r.lewat.length ? ' ' + r.lewat.length + ' siswa dilewati karena kelas tujuan tidak ada.' : ''));
}
// Rencana kenaikan kelas (belum ditulis): 7→8, 8→9 dengan huruf kelas yang sama; kelas 9 → Lulus
function rencanaNaik_() {
  var kelas = all_('Kelas'), ubah = [], naik = 0, lulus = 0, lewat = [];
  all_('Siswa').forEach(function (s) {
    if (s.status !== 'Aktif') return;
    var k = by_('Kelas', 'kelas_id', s.kelas_id); if (!k) return;
    var t = num_(k.tingkat);
    if (t >= 9) { ubah.push({ id: s.siswa_id, patch: { status: 'Lulus' } }); lulus++; return; }
    // Bagian nama di luar angka tingkat: "7A"→"A", "VII Abu Bakar"→"ABUBAKAR", "7.1"→"1"
    var huruf = normKelas_(k.nama_kelas).replace(String(t), '');
    var tujuan = kelas.filter(function (x) { return num_(x.tingkat) === t + 1 && normKelas_(x.nama_kelas).replace(String(t + 1), '') === huruf; })[0];
    if (!tujuan) { lewat.push(s.nama); return; }
    ubah.push({ id: s.siswa_id, patch: { kelas_id: tujuan.kelas_id } }); naik++;
  });
  return { ubah: ubah, naik: naik, lulus: lulus, lewat: lewat };
}

// ---------- Data master ----------
function apiKelasSimpan_(ctx, d) {
  var nama = str_(d.nama_kelas).toUpperCase(), t = num_(d.tingkat);
  if (!nama) return fail_('Nama kelas wajib diisi.');
  if ([7, 8, 9].indexOf(t) < 0) return fail_('Tingkat harus 7, 8, atau 9.');
  if (all_('Kelas').some(function (k) { return normKelas_(k.nama_kelas) === normKelas_(nama) && k.kelas_id !== d.kelas_id; })) return fail_('Nama kelas sudah ada.');
  if (d.wali_user_id && !by_('Users', 'user_id', d.wali_user_id)) return fail_('Wali kelas tidak dikenal.');
  var data = { nama_kelas: nama, tingkat: t, wali_user_id: d.wali_user_id || '' };
  if (d.kelas_id) { var lama = by_('Kelas', 'kelas_id', d.kelas_id); upd_('Kelas', 'kelas_id', d.kelas_id, data); if (lama && lama.wali_user_id !== data.wali_user_id) log_(ctx, 'Akun Guru', 'Mengubah wali kelas ' + nama, '', namaUser_(lama.wali_user_id), namaUser_(data.wali_user_id)); }
  else { ins_('Kelas', [Object.assign({ kelas_id: id_('KLS') }, data)]); log_(ctx, 'Data Master', 'Menambah kelas', nama); }
  return ok_(null, 'Kelas tersimpan.');
}
function apiKelasHapus_(ctx, d) {
  if (all_('Siswa').some(function (s) { return s.kelas_id === d.kelas_id && s.status === 'Aktif'; })) return fail_('Kelas masih memiliki siswa aktif.');
  if (all_('Penilaian').some(function (p) { return p.kelas_id === d.kelas_id; })) return fail_('Kelas sudah memiliki data penilaian, tidak bisa dihapus.');
  var k = by_('Kelas', 'kelas_id', d.kelas_id);
  del_('Kelas', function (x) { return x.kelas_id === d.kelas_id; });
  log_(ctx, 'Data Master', 'Menghapus kelas', k ? k.nama_kelas : '');
  return ok_(null, 'Kelas dihapus.');
}
function apiMapelSimpan_(ctx, d) {
  var nama = str_(d.nama_mapel), kkm = num_(d.kkm);
  if (!nama) return fail_('Nama mapel wajib diisi.');
  if (kkm === null || kkm < 0 || kkm > 100) return fail_('KKM harus 0–100.');
  if (all_('Mapel').some(function (m) { return String(m.nama_mapel).toLowerCase() === nama.toLowerCase() && m.mapel_id !== d.mapel_id; })) return fail_('Mapel sudah ada.');
  var data = { nama_mapel: nama, kkm: kkm, urutan: num_(d.urutan) || all_('Mapel').length + 1 };
  // KKM khusus tingkat yang semuanya sama ditampilkan sebagai satu isian di Data Master → isian itu menggantikannya.
  // Bila berbeda per tingkat, Data Master tidak mengubahnya (diatur dari Dashboard Kurikulum).
  var lamaM = d.mapel_id ? by_('Mapel', 'mapel_id', d.mapel_id) : null;
  if (lamaM) { var kt = TINGKAT_KKM.map(function (t) { return num_(lamaM['kkm_' + t]); }); if (kt.some(function (v) { return v !== null; }) && uniq_(kt.map(function (v, i) { return v === null ? kkmTingkat_(lamaM, null) : v; })).length === 1) { data.kkm_7 = ''; data.kkm_8 = ''; data.kkm_9 = ''; } }
  if (d.mapel_id) { var lama = by_('Mapel', 'mapel_id', d.mapel_id); upd_('Mapel', 'mapel_id', d.mapel_id, data); if (lama && String(lama.kkm) !== String(kkm)) log_(ctx, 'Data Master', 'Mengubah KKM ' + nama, '', lama.kkm, kkm); }
  else { ins_('Mapel', [Object.assign({ mapel_id: id_('MPL') }, data)]); log_(ctx, 'Data Master', 'Menambah mapel', nama + ' (KKM ' + kkm + ')'); }
  return ok_(null, 'Mapel tersimpan.');
}
function apiMapelHapus_(ctx, d) {
  if (all_('Penilaian').some(function (p) { return p.mapel_id === d.mapel_id; }) || all_('Penugasan').some(function (p) { return p.mapel_id === d.mapel_id; })) return fail_('Mapel sudah dipakai guru/penilaian, tidak bisa dihapus.');
  var m = by_('Mapel', 'mapel_id', d.mapel_id);
  del_('Mapel', function (x) { return x.mapel_id === d.mapel_id; });
  del_('Materi', function (x) { return x.mapel_id === d.mapel_id; });
  log_(ctx, 'Data Master', 'Menghapus mapel', m ? m.nama_mapel : '');
  return ok_(null, 'Mapel dihapus.');
}
function apiMateriSimpan_(ctx, d) {
  var nama = str_(d.nama_materi);
  if (!nama) return fail_('Nama materi wajib diisi.');
  if (!by_('Mapel', 'mapel_id', d.mapel_id)) return fail_('Pilih mapel.');
  var data = { mapel_id: d.mapel_id, tingkat: num_(d.tingkat) || '', semester: d.semester || '', urutan: num_(d.urutan) || 1, nama_materi: nama };
  if (d.materi_id) upd_('Materi', 'materi_id', d.materi_id, data);
  else ins_('Materi', [Object.assign({ materi_id: id_('MTR') }, data)]);
  log_(ctx, 'Data Master', d.materi_id ? 'Mengubah materi' : 'Menambah materi', namaMapel_(d.mapel_id) + ': ' + nama);
  return ok_(null, 'Materi tersimpan.');
}
function apiMateriHapus_(ctx, d) {
  if (all_('Penilaian').some(function (p) { return p.materi_id === d.materi_id; })) return fail_('Materi sudah dipakai di penilaian, tidak bisa dihapus.');
  del_('Materi', function (x) { return x.materi_id === d.materi_id; });
  log_(ctx, 'Data Master', 'Menghapus materi', d.materi_id);
  return ok_(null, 'Materi dihapus.');
}
function apiTaSimpan_(ctx, d) {
  var th = str_(d.tahun_ajaran);
  if (!/^\d{4}\/\d{4}$/.test(th)) return fail_('Format tahun ajaran: 2026/2027.');
  if (['Ganjil', 'Genap'].indexOf(d.semester) < 0) return fail_('Pilih semester Ganjil/Genap.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.tgl_mulai) || !/^\d{4}-\d{2}-\d{2}$/.test(d.tgl_selesai) || d.tgl_selesai <= d.tgl_mulai) return fail_('Periode tanggal tidak valid.');
  if (all_('TahunAjaran').some(function (t) { return t.tahun_ajaran === th && t.semester === d.semester && t.ta_id !== d.ta_id; })) return fail_('Tahun ajaran & semester ini sudah ada.');
  var lamaAktif = taAktif_();
  var data = { tahun_ajaran: th, semester: d.semester, tgl_mulai: d.tgl_mulai, tgl_selesai: d.tgl_selesai, status: d.status === 'Aktif' ? 'Aktif' : 'Arsip' };
  var id = d.ta_id;
  if (id) upd_('TahunAjaran', 'ta_id', id, data);
  else { id = id_('TA'); ins_('TahunAjaran', [Object.assign({ ta_id: id }, data)]); }
  if (data.status === 'Aktif') {
    all_('TahunAjaran').forEach(function (t) { if (t.ta_id !== id && t.status === 'Aktif') upd_('TahunAjaran', 'ta_id', t.ta_id, { status: 'Arsip' }); });
    if (d.salin_penugasan && lamaAktif && lamaAktif.ta_id !== id && !all_('Penugasan').some(function (p) { return p.ta_id === id; })) {
      ins_('Penugasan', all_('Penugasan').filter(function (p) { return p.ta_id === lamaAktif.ta_id; }).map(function (p) { return { penugasan_id: id_('PNG'), user_id: p.user_id, mapel_id: p.mapel_id, kelas_id: p.kelas_id, ta_id: id }; }));
      ins_('Jadwal', all_('Jadwal').filter(function (j) { return j.ta_id === lamaAktif.ta_id; }).map(function (j) { return { jadwal_id: id_('JDW'), user_id: j.user_id, hari: j.hari, jam_ke: j.jam_ke, kelas_id: j.kelas_id, mapel_id: j.mapel_id, ta_id: id }; }));
      ins_('Bobot', all_('Bobot').filter(function (b) { return b.ta_id === lamaAktif.ta_id; }).map(function (b) { return { bobot_id: id_('BBT'), user_id: b.user_id, mapel_id: b.mapel_id, ta_id: id, b_tugas: b.b_tugas, b_uh: b.b_uh, b_uts: b.b_uts, b_uas: b.b_uas, b_hadir: b.b_hadir }; }));
    }
  }
  log_(ctx, 'Data Master', d.ta_id ? 'Mengubah tahun ajaran' : 'Menambah tahun ajaran', th + ' ' + d.semester + ' (' + data.status + ')');
  return ok_(null, 'Tahun ajaran tersimpan.' + (data.status === 'Aktif' && lamaAktif && lamaAktif.ta_id !== id ? ' Tahun ajaran sebelumnya otomatis diarsipkan.' : ''));
}
// ---------- Pergantian semester ----------
// Ganjil → Genap (tahun ajaran sama) atau Genap → Ganjil (tahun ajaran berikutnya)
function semesterBerikut_(ta) {
  var th = String(ta.tahun_ajaran).split('/'), y2 = Number(th[1]) || Number(th[0]) + 1;
  if (ta.semester === 'Ganjil') return { tahun_ajaran: ta.tahun_ajaran, semester: 'Genap', tgl_mulai: y2 + '-01-05', tgl_selesai: y2 + '-06-20' };
  return { tahun_ajaran: y2 + '/' + (y2 + 1), semester: 'Ganjil', tgl_mulai: y2 + '-07-13', tgl_selesai: y2 + '-12-19' };
}
function taBerikut_(lama) {
  var nx = semesterBerikut_(lama);
  var ada = all_('TahunAjaran').filter(function (t) { return t.tahun_ajaran === nx.tahun_ajaran && t.semester === nx.semester; })[0];
  if (ada) { nx.ta_id = ada.ta_id; nx.tgl_mulai = ada.tgl_mulai || nx.tgl_mulai; nx.tgl_selesai = ada.tgl_selesai || nx.tgl_selesai; }
  return nx;
}
// Salin mapel-kelas, jadwal, dan bobot guru ke semester baru. Yang sudah ada di semester tujuan tidak digandakan.
// Bobot disalin tanpa status final: guru meninjau lalu menekan Finalisasi Bobot lagi.
function salinKeTa_(dari, ke) {
  var key = function (o, f) { return f.map(function (k) { return String(o[k]); }).join('|'); };
  var salin = function (tabel, kolom, idPrefix, isi) {
    var ada = {}; all_(tabel).forEach(function (r) { if (r.ta_id === ke) ada[key(r, kolom)] = 1; });
    var baru = all_(tabel).filter(function (r) { return r.ta_id === dari && !ada[key(r, kolom)] && (ada[key(r, kolom)] = 1); })
      .map(function (r) { var o = {}; o[SCHEMA[tabel][0]] = id_(idPrefix); isi.forEach(function (k) { o[k] = r[k]; }); o.ta_id = ke; return o; });
    if (baru.length) ins_(tabel, baru);
    return baru.length;
  };
  return {
    penugasan: salin('Penugasan', ['user_id', 'mapel_id', 'kelas_id'], 'PNG', ['user_id', 'mapel_id', 'kelas_id']),
    jadwal: salin('Jadwal', ['user_id', 'hari', 'jam_ke', 'kelas_id', 'mapel_id'], 'JDW', ['user_id', 'hari', 'jam_ke', 'kelas_id', 'mapel_id']),
    bobot: salin('Bobot', ['user_id', 'mapel_id'], 'BBT', ['user_id', 'mapel_id', 'b_tugas', 'b_uh', 'b_uts', 'b_uas', 'b_hadir'])
  };
}
function apiSemesterCek_(ctx, d) {
  var ta = taAktif_(); if (!ta) return fail_('Belum ada tahun ajaran. Tambahkan di Data Master → Tahun Ajaran.');
  var png = all_('Penugasan').filter(function (p) { return p.ta_id === ta.ta_id; });
  var pairs = {}, gm = {};
  png.forEach(function (p) {
    if (by_('Kelas', 'kelas_id', p.kelas_id)) pairs[p.kelas_id + '|' + p.mapel_id] = { kelas_id: p.kelas_id, mapel_id: p.mapel_id };
    gm[p.user_id + '|' + p.mapel_id] = { user_id: p.user_id, mapel_id: p.mapel_id };
  });
  var nilaiBelum = [], nPair = 0;
  Object.keys(pairs).forEach(function (k) {
    var pr = pairs[k]; nPair++;
    var f = statusFinal_(pr.kelas_id, pr.mapel_id, ta.ta_id, 'NILAI_AKHIR');
    if (!(f && f.status === 'Final')) nilaiBelum.push({ guru: namaUser_(pengampu_(pr.kelas_id, pr.mapel_id, ta.ta_id)), mapel: namaMapel_(pr.mapel_id), kelas: namaKelas_(pr.kelas_id), status: f ? f.status : 'Belum final' });
  });
  var bobotBelum = [];
  Object.keys(gm).forEach(function (k) { var x = gm[k]; if (!bobotFinal_(x.user_id, x.mapel_id, ta.ta_id)) bobotBelum.push({ guru: namaUser_(x.user_id), mapel: namaMapel_(x.mapel_id) }); });
  var finalTa = {}; all_('StatusFinal').forEach(function (f) { if (f.ta_id === ta.ta_id) finalTa[f.final_id] = 1; });
  var menunggu = all_('PengajuanPerubahan').filter(function (p) { return p.status === 'Menunggu' && finalTa[p.final_id]; }).length;
  var urut = function (a, b) { return String(a.guru).localeCompare(b.guru) || String(a.mapel).localeCompare(b.mapel) || String(a.kelas || '').localeCompare(b.kelas || ''); };
  var nx = taBerikut_(ta), guru = uniq_(png.map(function (p) { return p.user_id; }));
  var riwayat = all_('TahunAjaran').slice().sort(function (a, b) { return String(b.tgl_mulai).localeCompare(String(a.tgl_mulai)); })
    .map(function (t) { return { ta_id: t.ta_id, label: taLabel_(t), tgl_mulai: t.tgl_mulai, tgl_selesai: t.tgl_selesai, status: t.status }; });
  return ok_({
    aktif: { ta_id: ta.ta_id, tahun_ajaran: ta.tahun_ajaran, semester: ta.semester, tgl_mulai: ta.tgl_mulai, tgl_selesai: ta.tgl_selesai, label: taLabel_(ta), uji_coba: ujiCoba_(ta) },
    berikut: Object.assign({ label: taLabel_(nx) }, nx),
    cek: {
      nilai: { final: nPair - nilaiBelum.length, total: nPair, belum: nilaiBelum.sort(urut) },
      bobot: { final: Object.keys(gm).length - bobotBelum.length, total: Object.keys(gm).length, belum: bobotBelum.sort(urut) },
      pengajuan: menunggu
    },
    berjalan: today_() <= String(ta.tgl_selesai), naik: nx.semester === 'Ganjil' ? (function () { var r = rencanaNaik_(); return { naik: r.naik, lulus: r.lulus, lewat: r.lewat.length, contoh_lewat: r.lewat.slice(0, 5) }; })() : null,
    salin: { guru: guru.length, penugasan: png.length, jadwal: all_('Jadwal').filter(function (j) { return j.ta_id === ta.ta_id; }).length, bobot: all_('Bobot').filter(function (b) { return b.ta_id === ta.ta_id; }).length },
    riwayat: riwayat, hari_ini: today_()
  });
}
function apiSemesterGanti_(ctx, d) {
  var lama = taAktif_(); if (!lama) return fail_('Belum ada tahun ajaran aktif.');
  var nx = taBerikut_(lama);
  if (str_(d.tahun_ajaran) !== nx.tahun_ajaran || d.semester !== nx.semester) return fail_('Semester berikutnya adalah ' + nx.semester + ' ' + nx.tahun_ajaran + '. Muat ulang halaman lalu coba lagi.');
  var mulai = str_(d.tgl_mulai), selesai = str_(d.tgl_selesai);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(mulai) || !/^\d{4}-\d{2}-\d{2}$/.test(selesai) || selesai <= mulai) return fail_('Tanggal mulai dan selesai semester tidak valid.');
  if (mulai <= String(lama.tgl_mulai)) return fail_('Tanggal mulai semester baru harus setelah ' + tglIndo_(lama.tgl_mulai) + '.');
  catatAnggota_(lama.ta_id);                                 // arsip semester lama tetap menampilkan siswa yang benar
  var id = nx.ta_id;
  if (id) upd_('TahunAjaran', 'ta_id', id, { tgl_mulai: mulai, tgl_selesai: selesai, status: 'Aktif' });
  else { id = id_('TA'); ins_('TahunAjaran', [{ ta_id: id, tahun_ajaran: nx.tahun_ajaran, semester: nx.semester, tgl_mulai: mulai, tgl_selesai: selesai, status: 'Aktif' }]); }
  all_('TahunAjaran').forEach(function (t) { if (t.ta_id !== id && t.status === 'Aktif') upd_('TahunAjaran', 'ta_id', t.ta_id, { status: 'Arsip' }); });
  var hasil = d.salin === false || d.salin === 'false' ? { penugasan: 0, jadwal: 0, bobot: 0 } : salinKeTa_(lama.ta_id, id);
  var naik = null;
  if (nx.semester === 'Ganjil' && (d.naik_kelas === true || d.naik_kelas === 'true')) {
    var rn = rencanaNaik_(); updMany_('Siswa', 'siswa_id', rn.ubah);
    naik = { naik: rn.naik, lulus: rn.lulus, lewat: rn.lewat.length };
    log_(ctx, 'Data Siswa', 'Proses kenaikan kelas', 'Naik ' + rn.naik + ' · Lulus ' + rn.lulus + ' · Dilewati ' + rn.lewat.length);
  }
  var baru = by_('TahunAjaran', 'ta_id', id);
  log_(ctx, 'Data Master', 'Pergantian semester ke ' + taLabel_(baru),
    'Disalin: ' + hasil.penugasan + ' mapel-kelas, ' + hasil.jadwal + ' jadwal, ' + hasil.bobot + ' bobot', taLabel_(lama), taLabel_(baru));
  return ok_({ ta: baru, salin: hasil, naik: naik }, taLabel_(baru) + ' sekarang aktif. ' + taLabel_(lama) + ' menjadi arsip.' + (naik ? ' ' + naik.naik + ' siswa naik kelas, ' + naik.lulus + ' siswa lulus.' : ''));
}
function apiLiburSimpan_(ctx, d) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.tanggal)) return fail_('Tanggal tidak valid.');
  if (all_('HariLibur').some(function (l) { return l.tanggal === d.tanggal; })) return fail_('Tanggal ini sudah ditandai libur.');
  ins_('HariLibur', [{ libur_id: id_('LBR'), tanggal: d.tanggal, keterangan: str_(d.keterangan) || 'Libur' }]);
  log_(ctx, 'Data Master', 'Menandai hari libur', tglIndo_(d.tanggal) + ' · ' + str_(d.keterangan));
  return ok_(null, 'Hari libur ditambahkan.');
}
function apiLiburHapus_(ctx, d) { del_('HariLibur', function (l) { return l.libur_id === d.libur_id; }); return ok_(null, 'Hari libur dihapus.'); }

// ---------- Pengaturan sekolah ----------
function apiPengaturanSimpan_(ctx, d) {
  var lama = settings_(), ubah = [];
  if (d.jam_pengingat !== undefined) { var j = num_(d.jam_pengingat); if (j === null || j < 5 || j > 21) return fail_('Jam pengingat antara 05 dan 21.'); d.jam_pengingat = String(Math.floor(j)); }
  if (d.hari_sekolah !== undefined) { d.hari_sekolah = uniq_(String(d.hari_sekolah).split(',').map(Number).filter(function (x) { return x >= 1 && x <= 7; })).sort().join(','); if (!d.hari_sekolah) return fail_('Pilih minimal satu hari sekolah.'); }
  if (d.aturan_remedial !== undefined && ['KKM', 'PENUH'].indexOf(d.aturan_remedial) < 0) return fail_('Aturan remedial tidak dikenal.');
  var salahBatas = ['7', '8', '9'].filter(function (t) { var k = 'batas_rapor_' + t, v = d[k]; if (v === undefined || str_(v) === '') return false; var n = num_(v); if (n === null || n < 1 || n > 100) return true; d[k] = String(Math.round(n)); return false; });
  if (d.hijriah !== undefined && ['0', 'mundur', 'maju', 'off'].indexOf(String(d.hijriah)) < 0) return fail_('Pilihan tanggal Hijriah tidak dikenal.');
  if (d.aturan_hadir !== undefined && ['alpa', 'kecuali_sakit', 'semua'].indexOf(String(d.aturan_hadir)) < 0) return fail_('Aturan perhitungan kehadiran tidak dikenal.');
  if (d.semester_uji_coba !== undefined && str_(d.semester_uji_coba) !== '' && !String(d.semester_uji_coba).split(',').every(function (x) { return /^\d{4}\/\d{4} (Ganjil|Genap)$/.test(str_(x)); })) return fail_('Format semester uji coba: 2026/2027 Ganjil.');
  if (salahBatas.length) return fail_('Batas nilai rapor kelas ' + salahBatas.join(', ') + ' harus angka 1–100 (kosongkan bila tidak ada batas).');
  if (d.aturan_baru_mulai !== undefined && str_(d.aturan_baru_mulai) !== '' && !/^\d{4}\/\d{4} (Ganjil|Genap)$/.test(str_(d.aturan_baru_mulai))) return fail_('Format semester mulai aturan baru: "2026/2027 Genap".');
  var salahBobot = ['bobot_akademik', 'bobot_praktik'].filter(function (k) { if (d[k] === undefined) return false; var b = uraiBobot_(d[k]); if (!b) return true; d[k] = [b.b_tugas, b.b_uh, b.b_uts, b.b_uas, b.b_hadir].join(','); return false; });
  if (salahBobot.length) return fail_('Bobot sekolah harus 5 angka 0–100 (Tugas, UH, UTS, UAS, Kehadiran) dengan total tepat 100.');
  if (d.mapel_praktik !== undefined && str_(d.mapel_praktik) !== '-') d.mapel_praktik = uniq_(String(d.mapel_praktik).split(',').map(str_).filter(function (id) { return by_('Mapel', 'mapel_id', id); })).join(',') || '-';
  if (d.logo_data !== undefined && d.logo_data !== '' && !(/^data:image\/(png|jpeg|webp);base64,/.test(d.logo_data) && d.logo_data.length < 48000)) return fail_('Logo harus gambar PNG/JPG berukuran kecil.');
  if (d.app_url !== undefined && d.app_url && !/^https:\/\//.test(d.app_url)) return fail_('Alamat aplikasi harus diawali https://');
  if (d.jam_pelajaran !== undefined && !/^(\d{2}:\d{2}-\d{2}:\d{2},?)+$/.test(String(d.jam_pelajaran).replace(/\s/g, ''))) return fail_('Format jam pelajaran tidak valid.');
  var rows = all_('Pengaturan');
  Object.keys(PENGATURAN_DEFAULT).forEach(function (k) {
    if (d[k] === undefined) return;
    var v = k === 'jam_pelajaran' ? String(d[k]).replace(/\s/g, '').replace(/,$/, '') : str_(d[k]);
    if (v === str_(lama[k])) return;
    if (rows.some(function (r) { return r.kunci === k; })) upd_('Pengaturan', 'kunci', k, { nilai: v });
    else ins_('Pengaturan', [{ kunci: k, nilai: v }]);
    ubah.push(k);
  });
  if (ubah.indexOf('jam_pengingat') >= 0 && ENV.onJamPengingat) ENV.onJamPengingat(Number(d.jam_pengingat));
  if (ubah.length) log_(ctx, 'Pengaturan', 'Memperbarui pengaturan sekolah', ubah.join(', ').replace('logo_data', 'logo'));
  return ok_({ diubah: ubah }, ubah.length ? 'Pengaturan tersimpan.' : 'Tidak ada perubahan.');
}

// ---------- Pengajuan perubahan nilai ----------
function apiPengajuanList_(ctx, d) {
  var list = all_('PengajuanPerubahan').map(function (p) {
    var f = by_('StatusFinal', 'final_id', p.final_id) || {};
    var bb = f.jenis === JENIS_BOBOT;
    return { pengajuan_id: p.pengajuan_id, user_id: p.user_id, guru: namaUser_(p.user_id), kelas: bb ? 'Semua kelas' : namaKelas_(f.kelas_id), mapel: namaMapel_(f.mapel_id), jenis: bb ? 'Bobot Nilai' : f.jenis === 'NILAI_UTS' ? 'Nilai UTS' : 'Nilai Akhir', alasan: p.alasan, status: p.status, tgl_diajukan: p.tgl_diajukan, tgl_diproses: p.tgl_diproses, diproses_oleh: namaUser_(p.diproses_oleh), catatan_proses: p.catatan_proses };
  }).sort(function (a, b) { return (a.status === 'Menunggu' ? 0 : 1) - (b.status === 'Menunggu' ? 0 : 1) || String(b.tgl_diajukan).localeCompare(a.tgl_diajukan); });
  var c = { total: list.length, Menunggu: 0, Disetujui: 0, Ditolak: 0 }; list.forEach(function (p) { c[p.status] = (c[p.status] || 0) + 1; });
  return ok_({ list: list, ringkas: c });
}
function apiPengajuanProses_(ctx, d) {
  var p = by_('PengajuanPerubahan', 'pengajuan_id', d.pengajuan_id); if (!p) return fail_('Pengajuan tidak ditemukan.');
  if (p.status !== 'Menunggu') return fail_('Pengajuan sudah diproses.');
  var status = d.setuju ? 'Disetujui' : 'Ditolak';
  upd_('PengajuanPerubahan', 'pengajuan_id', p.pengajuan_id, { status: status, diproses_oleh: ctx.user.user_id, tgl_diproses: nowStr_(), catatan_proses: str_(d.catatan).slice(0, 500) });
  var f = by_('StatusFinal', 'final_id', p.final_id);
  if (d.setuju && f) upd_('StatusFinal', 'final_id', f.final_id, { status: 'Dibuka' });
  var bb = !!(f && f.jenis === JENIS_BOBOT);
  var judul = bb ? 'bobot nilai ' + namaMapel_(f.mapel_id) : (f && f.jenis === 'NILAI_UTS' ? 'nilai UTS ' : 'nilai akhir ') + (f ? namaMapel_(f.mapel_id) + ' ' + namaKelas_(f.kelas_id) : '');
  log_(ctx, 'Pengajuan', (d.setuju ? 'Menyetujui' : 'Menolak') + ' pengajuan perubahan ' + judul, namaUser_(p.user_id), 'Menunggu', status);
  var g = by_('Users', 'user_id', p.user_id);
  if (g && emailValid_(g.email)) kirimEmail_([g.email], '[SIGMA] Pengajuan perubahan ' + judul + ' ' + status.toLowerCase(),
    tplEmail_('Pengajuan ' + status, '<p>Pengajuan perubahan <b>' + esc_(judul) + '</b> telah <b>' + status.toLowerCase() + '</b> oleh bagian kurikulum.</p>' + (d.catatan ? '<p>Catatan: ' + esc_(d.catatan) + '</p>' : '') + (d.setuju ? (bb ? '<p>Bobot sudah dibuka kembali. Silakan ubah lalu tekan Finalisasi Bobot lagi.</p>' : '<p>Nilai sudah dibuka kembali. Silakan perbaiki lalu finalisasi ulang.</p>') : ''), 'Buka Aplikasi', setting_('app_url') ? setting_('app_url') + (bb ? '#/bobot' : '#/nilai-akhir') : ''));
  return ok_(null, 'Pengajuan ' + status.toLowerCase() + '.' + (d.setuju ? (bb ? ' Bobot dibuka kembali untuk guru.' : ' Nilai dibuka kembali untuk guru.') : ''));
}

// ---------- Log aktivitas ----------
function apiLogList_(ctx, d) {
  var all = all_('LogAktivitas'), tgl = today_(), minggu = tambahHari_(tgl, -7);
  var q = str_(d.q).toLowerCase();
  var list = all.filter(function (l) {
    if (d.user_id && l.user_id !== d.user_id) return false;
    if (d.kategori && l.kategori !== d.kategori) return false;
    if (d.dari && String(l.waktu).slice(0, 10) < d.dari) return false;
    if (d.sampai && String(l.waktu).slice(0, 10) > d.sampai) return false;
    if (q && (l.aksi + ' ' + l.data + ' ' + l.nama_user).toLowerCase().indexOf(q) < 0) return false;
    return true;
  }).sort(function (a, b) { return String(b.waktu).localeCompare(a.waktu); });
  return ok_({
    rows: list.slice(0, Math.min(num_(d.limit) || 300, 1000)), total: list.length,
    kpi: {
      total: all.length,
      perubahan: all.filter(function (l) { return l.kategori === 'Perubahan Nilai' && String(l.waktu).slice(0, 10) >= minggu; }).length,
      finalisasi: all.filter(function (l) { return l.kategori === 'Finalisasi'; }).length,
      akun: all.filter(function (l) { return l.kategori === 'Akun Guru'; }).length
    },
    kategori: uniq_(all.map(function (l) { return l.kategori; })).sort()
  });
}
function apiEmailTes_(ctx) {
  if (!emailValid_(ctx.user.email)) return fail_('Email akun Anda tidak valid.');
  ENV.mail(ctx.user.email, '[SIGMA] Uji email berhasil', tplEmail_('Uji email berhasil', '<p>Email otomatis SIGMA ISTIQOMAH berfungsi dengan baik.</p>', '', ''));
  return ok_(null, 'Email uji dikirim ke ' + ctx.user.email + '.');
}

// =====================================================================
//  DATA AWAL (dipakai setup pertama kali)
// =====================================================================
function taDefault_(tgl) {
  var y = Number(tgl.slice(0, 4)), m = Number(tgl.slice(5, 7));
  if (m >= 7) return { tahun_ajaran: y + '/' + (y + 1), semester: 'Ganjil', tgl_mulai: y + '-07-13', tgl_selesai: y + '-12-19' };
  return { tahun_ajaran: (y - 1) + '/' + y, semester: 'Genap', tgl_mulai: y + '-01-05', tgl_selesai: y + '-06-20' };
}
function isiDataAwal_() {
  var dibuat = [];
  if (!all_('Pengaturan').length) { ins_('Pengaturan', Object.keys(PENGATURAN_DEFAULT).map(function (k) { return { kunci: k, nilai: PENGATURAN_DEFAULT[k] }; })); dibuat.push('Pengaturan'); }
  if (!all_('TahunAjaran').length) { ins_('TahunAjaran', [Object.assign({ ta_id: id_('TA'), status: 'Aktif' }, taDefault_(today_()))]); dibuat.push('TahunAjaran'); }
  if (!all_('Kelas').length) {
    var k = []; [7, 8, 9].forEach(function (t) { ['A', 'B', 'C', 'D'].forEach(function (h) { k.push({ kelas_id: id_('KLS'), nama_kelas: t + h, tingkat: t, wali_user_id: '' }); }); });
    ins_('Kelas', k); dibuat.push('Kelas');
  }
  if (!all_('Mapel').length) {
    ins_('Mapel', ['Pendidikan Agama Islam', 'PPKn', 'Bahasa Indonesia', 'Matematika', 'IPA', 'IPS', 'Bahasa Inggris', 'Informatika', 'PJOK', 'Seni Budaya', 'Prakarya'].map(function (n, i) {
      return { mapel_id: id_('MPL'), nama_mapel: n, kkm: 75, urutan: i + 1 };
    }));
    dibuat.push('Mapel');
  }
  if (!all_('TemplateDeskripsi').length) { ins_('TemplateDeskripsi', TEMPLATE_DESKRIPSI_DEFAULT.map(function (t) { return { template_id: id_('TPL'), nilai_min: t[0], nilai_maks: t[1], kalimat: t[2] }; })); dibuat.push('TemplateDeskripsi'); }
  return dibuat;
}
function buatAdminAwal_(email, nama) {
  email = normEmail_(email);
  var ada = all_('Users').filter(function (u) { return normEmail_(u.email) === email; })[0];
  if (ada) return null;
  var u = ins_('Users', [{ user_id: id_('USR'), nama: nama || 'Admin Kurikulum', email: email, nip: '', no_wa: '', peran: 'KURIKULUM', status: 'Aktif', ditinjau: '1', minta_reset: '1', dibuat_pada: nowStr_(), login_terakhir: '' }])[0];
  var sandi = ENV.crypto.password(14);
  simpanSandi_(u.user_id, sandi);
  log_(null, 'Akun Guru', 'Akun kurikulum awal dibuat', email);
  return { user: u, sandi: sandi };
}

// =====================================================================
//  DISPATCHER
// =====================================================================
var ADM = ['KURIKULUM'];
var ROUTES = {
  'ping': { pub: 1, fn: apiPing_ },
  'auth.info': { pub: 1, fn: apiInfoPublik_ },
  'auth.login': { pub: 1, w: 1, fn: apiLogin_ },
  'auth.register': { pub: 1, w: 1, fn: apiRegister_ },
  'auth.lupa': { pub: 1, w: 1, fn: apiLupa_ },
  'boot': { fn: apiBoot_ },
  'profil.simpan': { w: 1, fn: apiProfilSimpan_ },
  'profil.sandi': { w: 1, fn: apiProfilSandi_ },
  'dash.guru': { fn: apiDashGuru_ },
  'dash.kurikulum': { roles: ADM, fn: apiDashKurikulum_ },
  'nilai.lembar': { fn: apiNilaiLembar_ },
  'nilai.simpan': { w: 1, fn: apiNilaiSimpan_ },
  'nilai.remedial': { w: 1, fn: apiNilaiRemedial_ },
  'nilai.hapus': { w: 1, fn: apiNilaiHapus_ },
  'materi.tambah': { w: 1, fn: apiMateriTambah_ },
  'materi.ubah': { w: 1, fn: apiMateriUbah_ },
  'hadir.lembar': { fn: apiHadirLembar_ },
  'hadir.simpan': { w: 1, fn: apiHadirSimpan_ },
  'bobot.list': { fn: apiBobotList_ },
  'bobot.simpan': { w: 1, fn: apiBobotSimpan_ },
  'bobot.final': { w: 1, fn: apiBobotFinal_ },
  'bobot.ajukan': { w: 1, fn: apiBobotAjukan_ },
  'rekap.data': { fn: apiRekap_ },
  'rekap.deskripsi': { w: 1, fn: apiRekapDeskripsi_ },
  'rekap.finalisasi': { w: 1, fn: apiFinalisasi_ },
  'rekap.perbaikan': { w: 1, fn: apiRekapPerbaikan_ },
  'rekap.ajukan': { w: 1, fn: apiAjukan_ },
  'progress.data': { fn: apiProgress_ },
  'laporan.daftar': { fn: apiLaporanDaftar_ },
  'laporan.data': { fn: apiLaporanData_ },
  'laporan.buat': { w: 1, fn: apiLaporanBuat_ },
  'laporan.html': { fn: apiLaporanHtml_ },
  'laporan.pratinjau': { fn: apiLaporanPratinjau_ },
  'batch': { fn: apiBatch_ },
  'laporan.kirim': { w: 1, fn: apiLaporanKirim_ },
  'jurnal.simpan': { w: 1, fn: apiJurnalSimpan_ },
  'jurnal.bulan': { fn: apiJurnalBulan_ },
  'jurnal.hapus': { w: 1, fn: apiJurnalHapus_ },
  'jurnal.html': { fn: apiJurnalHtml_ },
  'jurnal.kirim': { w: 1, fn: apiJurnalKirim_ },
  'perwalian.data': { fn: apiPerwalian_ },
  'arsip.cari': { fn: apiArsip_ },
  'cetak.html': { fn: apiCetak_ },
  'guru.list': { roles: ADM, fn: apiGuruList_ },
  'guru.status': { roles: ADM, w: 1, fn: apiGuruStatus_ },
  'guru.tinjau': { roles: ADM, w: 1, fn: apiGuruTinjau_ },
  'guru.reset': { roles: ADM, w: 1, fn: apiGuruReset_ },
  'guru.tambah': { roles: ADM, w: 1, fn: apiGuruTambah_ },
  'guru.peran': { roles: ADM, w: 1, fn: apiGuruPeran_ },
  'siswa.simpan': { roles: ADM, w: 1, fn: apiSiswaSimpan_ },
  'siswa.hapus': { roles: ADM, w: 1, fn: apiSiswaHapus_ },
  'siswa.impor': { roles: ADM, w: 1, fn: apiSiswaImpor_ },
  'siswa.naik': { roles: ADM, w: 1, fn: apiNaikKelas_ },
  'kelas.simpan': { roles: ADM, w: 1, fn: apiKelasSimpan_ },
  'kelas.hapus': { roles: ADM, w: 1, fn: apiKelasHapus_ },
  'mapel.simpan': { roles: ADM, w: 1, fn: apiMapelSimpan_ },
  'mapel.hapus': { roles: ADM, w: 1, fn: apiMapelHapus_ },
  'materi.simpan': { roles: ADM, w: 1, fn: apiMateriSimpan_ },
  'materi.hapus': { roles: ADM, w: 1, fn: apiMateriHapus_ },
  'ta.simpan': { roles: ADM, w: 1, fn: apiTaSimpan_ },
  'semester.cek': { roles: ADM, fn: apiSemesterCek_ },
  'semester.ganti': { roles: ADM, w: 1, fn: apiSemesterGanti_ },
  'libur.simpan': { roles: ADM, w: 1, fn: apiLiburSimpan_ },
  'libur.hapus': { roles: ADM, w: 1, fn: apiLiburHapus_ },
  'pengaturan.simpan': { roles: ADM, w: 1, fn: apiPengaturanSimpan_ },
  'pengajuan.list': { roles: ADM, fn: apiPengajuanList_ },
  'pengajuan.proses': { roles: ADM, w: 1, fn: apiPengajuanProses_ },
  'log.list': { roles: ADM, fn: apiLogList_ },
  'email.tes': { roles: ADM, fn: apiEmailTes_ }
};
function routeTulis_(action) { var r = ROUTES[action]; return !!(r && r.w); }
// Beberapa permintaan BACA dalam satu perjalanan (dipakai browser untuk menyiapkan layar di latar belakang).
// Hanya aksi baca yang ada di daftar ini; izin peran tetap diperiksa satu per satu.
var BATCH_BOLEH = { 'dash.guru': 1, 'dash.kurikulum': 1, 'nilai.lembar': 1, 'hadir.lembar': 1, 'bobot.list': 1, 'rekap.data': 1, 'progress.data': 1,
  'laporan.daftar': 1, 'laporan.data': 1, 'laporan.pratinjau': 1, 'jurnal.bulan': 1, 'perwalian.data': 1, 'arsip.cari': 1, 'guru.list': 1, 'pengajuan.list': 1 };
function apiBatch_(ctx, d) {
  var hasil = arr_(d.reqs).slice(0, 15).map(function (q) {
    var a = String(q && q.action || ''), r = ROUTES[a];
    if (!r || !BATCH_BOLEH[a] || r.w || r.pub) return fail_('Aksi tidak bisa digabung: ' + a.slice(0, 40));
    if (r.roles && r.roles.indexOf(ctx.user.peran) < 0) return fail_('Akses ditolak untuk peran Anda.', 'FORBIDDEN');
    try { return r.fn(ctx, (q && q.data) || {}); }
    catch (e) { return fail_(e && e.userFacing ? e.message : 'Gagal memuat data: ' + (e && e.message ? e.message : e)); }
  });
  return ok_({ hasil: hasil });
}
function handleRequest_(req) {
  idxReset_();
  req = req || {};
  var r = ROUTES[req.action];
  if (!r) return fail_('Aksi tidak dikenal: ' + String(req.action).slice(0, 40));
  var ctx = { user: null };
  if (!r.pub) {
    var u = sesiDariToken_(req.token);
    if (!u) return fail_('Sesi Anda berakhir. Silakan masuk kembali.', 'AUTH');
    ctx.user = u;
    if (r.roles && r.roles.indexOf(u.peran) < 0) return fail_('Akses ditolak untuk peran Anda.', 'FORBIDDEN');
  }
  try { return r.fn(ctx, req.data || {}); }
  catch (e) { if (e && e.userFacing) return fail_(e.message); throw e; }
}

// =====================================================================
//  AGENDA KELAS — buku agenda harian per kelas, disusun otomatis dari Jurnal Mengajar.
//  Guru tidak mengisi apa pun selain jurnal. Jam di jadwal yang jurnalnya belum diisi ditandai "Belum diisi".
//  Tanda tangan guru digambar sekali di Profil Saya dan dipakai otomatis di agenda.
// =====================================================================
var TTD_MAKS = 45000;   // panjang data gambar (batas satu sel Google Sheets 50.000 karakter)

function taPadaTgl_(tgl) { return all_('TahunAjaran').filter(function (t) { return t.tgl_mulai <= tgl && tgl <= t.tgl_selesai; })[0] || null; }
function jamBentrok_(a, b) { var x = daftarJam_(a); return daftarJam_(b).some(function (j) { return x.indexOf(j) >= 0; }); }
function jamAwal_(j) { return daftarJam_(j)[0] || 99; }
function bulanValid_(b) { return /^\d{4}-(0[1-9]|1[0-2])$/.test(String(b || '')) ? String(b) : today_().slice(0, 7); }
function jumlahHariBulan_(b) { var p = b.split('-'); return new Date(Number(p[0]), Number(p[1]), 0).getDate(); }

// ---------- Siswa tidak hadir: dari Kehadiran bila sudah diisi, selain itu dari isian Jurnal ----------
// Hasil: null = Kehadiran sesi itu belum diisi; '' = semua hadir; 'Ahmad (S), Budi (A)' = yang S/I/A
function absenSesi_(ta_id, kelas_id, mapel_id, tanggal) {
  var rows = hadirKM_(ta_id, kelas_id, mapel_id).filter(function (h) { return h.tanggal === tanggal; });
  if (!rows.length) return null;
  rows.sort(function (a, b) { return (num_(a.pertemuan_ke) || 0) - (num_(b.pertemuan_ke) || 0); });
  var st = {};
  rows.forEach(function (h) { if (['S', 'I', 'A'].indexOf(h.status) >= 0 && !st[h.siswa_id]) st[h.siswa_id] = h.status; });
  return Object.keys(st).map(function (sid) { var s = by_('Siswa', 'siswa_id', sid); return { nama: s ? str_(s.nama) : '-', st: st[sid] }; })
    .sort(function (a, b) { return a.nama.localeCompare(b.nama); })
    .map(function (x) { return x.nama + ' (' + x.st + ')'; }).join(', ');
}
function teksIsianTh_(v) { var t = str_(v).trim().replace(/^'(?=[=+\-@])/, ''); return t === '-' ? '' : t; }   // tanda kutip pelindung rumus dari spreadsheet
// Satu baris jurnal → siswa tidak hadir yang ditampilkan
function tidakHadirJurnal_(j) {
  var a = absenSesi_(j.ta_id, j.kelas_id, j.mapel_id, String(j.tanggal));
  return a !== null ? { teks: a, dari: 'kehadiran' } : { teks: teksIsianTh_(j.tidak_hadir), dari: 'jurnal' };
}

// Guru boleh MELIHAT agenda kelas yang ia ajar; wali kelas dan kurikulum boleh mencetak.
function bolehAgenda_(ctx, kelas_id) {
  var u = ctx.user, k = by_('Kelas', 'kelas_id', kelas_id);
  if (!k) err_('Kelas tidak ditemukan.');
  if (isAdmin_(u) || k.wali_user_id === u.user_id) return { k: k, cetak: true };
  if (!all_('Penugasan').some(function (p) { return p.user_id === u.user_id && p.kelas_id === kelas_id; })) err_('Anda tidak mengajar di kelas ini.');
  return { k: k, cetak: false };
}

// Satu bulan agenda: setiap hari sekolah sampai hari ini, berisi jurnal yang terisi + jam jadwal yang belum diisi
function agendaKelas_(kelas_id, bulan) {
  var hariIni = today_(), n = jumlahHariBulan_(bulan), hs = String(setting_('hari_sekolah') || '1,2,3,4,5').split(',').map(Number);
  var perTgl = {};
  all_('Jurnal').forEach(function (j) { if (j.kelas_id === kelas_id && String(j.tanggal).slice(0, 7) === bulan) (perTgl[j.tanggal] = perTgl[j.tanggal] || []).push(j); });
  var jadwal = all_('Jadwal').filter(function (j) { return j.kelas_id === kelas_id; });
  var libur = {}; all_('HariLibur').forEach(function (l) { libur[l.tanggal] = l.keterangan || 'Libur'; });
  var hari = [];
  for (var d = 1; d <= n; d++) {
    var tgl = bulan + '-' + (d < 10 ? '0' : '') + d;
    if (tgl > hariIni) break;
    var wd = weekday_(tgl), sekolah = hs.indexOf(wd) >= 0, ta = taPadaTgl_(tgl), isi = perTgl[tgl] || [];
    if (!isi.length && (!sekolah || !ta)) continue;
    var baris = isi.map(function (j) {
      var th = tidakHadirJurnal_(j);
      return { isi: true, jurnal_id: j.jurnal_id, jam_ke: j.jam_ke, waktu: rentangJam_(j.jam_ke), mapel_id: j.mapel_id, mapel: namaMapel_(j.mapel_id), user_id: j.user_id, guru: namaUser_(j.user_id),
        materi: str_(j.materi), tidak_hadir: th.teks, tidak_hadir_dari: th.dari };
    });
    var belum = 0;
    if (sekolah && ta && !libur[tgl]) {
      jadwal.filter(function (j) { return j.ta_id === ta.ta_id && String(j.hari) === String(wd); }).forEach(function (j) {
        if (isi.some(function (x) { return x.mapel_id === j.mapel_id || jamBentrok_(x.jam_ke, j.jam_ke); })) return;
        belum++;
        baris.push({ isi: false, jam_ke: j.jam_ke, waktu: rentangJam_(j.jam_ke), mapel_id: j.mapel_id, mapel: namaMapel_(j.mapel_id), user_id: j.user_id, guru: namaUser_(j.user_id), materi: '', tidak_hadir: '' });
      });
    }
    baris.sort(function (a, b) { return jamAwal_(a.jam_ke) - jamAwal_(b.jam_ke); });
    hari.push({ tanggal: tgl, hari: HARI[wd % 7], libur: libur[tgl] || '', baris: baris, terisi: isi.length, belum: belum });
  }
  return hari;
}
function ringkasAgenda_(hari) {
  return hari.reduce(function (a, h) { a.terisi += h.terisi; a.belum += h.belum; if (!h.libur) a.hari++; return a; }, { terisi: 0, belum: 0, hari: 0 });
}

function apiAgendaData_(ctx, d) {
  var b = bolehAgenda_(ctx, d.kelas_id), bulan = bulanValid_(d.bulan), hari = agendaKelas_(b.k.kelas_id, bulan);
  var guru = {}; hari.forEach(function (h) { h.baris.forEach(function (x) { if (x.isi) guru[x.user_id] = 1; }); });
  var ttd = {}; all_('TandaTangan').forEach(function (t) { if (guru[t.user_id] && t.gambar) ttd[t.user_id] = t.gambar; });
  var st = settings_(), wali = by_('Users', 'user_id', b.k.wali_user_id) || {}, ta = taPadaTgl_(bulan + '-15') || taAktif_();
  return ok_({
    kelas: { kelas_id: b.k.kelas_id, nama_kelas: b.k.nama_kelas }, bulan: bulan, bulan_label: bulanIndo_(bulan), ta_label: taLabel_(ta),
    wali: { nama: wali.nama || '', nip: wali.nip || '' }, kepsek: { nama: st.nama_kepsek || '', nip: st.nip_kepsek || '' }, kota: st.kota_ttd || '',
    hari: hari, ringkas: ringkasAgenda_(hari), ttd: ttd, tanpa_ttd: Object.keys(guru).filter(function (u) { return !ttd[u]; }).map(namaUser_),
    ttd_wali: (function () { var t = by_('TandaTangan', 'user_id', b.k.wali_user_id); return t && t.gambar ? t.gambar : ''; })(),
    bisa_cetak: b.cetak, kop: kopHtml_(st), css: CSS_CETAK, tgl_cetak: tglIndo_(today_())
  });
}
// Kurikulum: kelengkapan agenda semua kelas dalam satu bulan
function apiAgendaRekap_(ctx, d) {
  var bulan = bulanValid_(d.bulan);
  var rows = all_('Kelas').slice().sort(urutKelas_).map(function (k) {
    var r = ringkasAgenda_(agendaKelas_(k.kelas_id, bulan)), total = r.terisi + r.belum;
    return { kelas_id: k.kelas_id, nama_kelas: k.nama_kelas, wali: k.wali_user_id ? namaUser_(k.wali_user_id) : '-', terisi: r.terisi, belum: r.belum, persen: total ? Math.round(r.terisi / total * 100) : null };
  });
  return ok_({ bulan: bulan, bulan_label: bulanIndo_(bulan), rows: rows });
}

// ---------- Tanda tangan guru (sekali buat, dipakai di semua agenda) ----------
function apiTtdSaya_(ctx) {
  var t = by_('TandaTangan', 'user_id', ctx.user.user_id);
  return ok_({ gambar: t && t.gambar ? t.gambar : '', diubah_pada: t ? t.diubah_pada : '' });
}
function apiTtdSimpan_(ctx, d) {
  var g = str_(d.gambar);
  if (!/^data:image\/png;base64,[A-Za-z0-9+/]+=*$/.test(g)) return fail_('Gambar tanda tangan tidak valid.');
  if (g.length > TTD_MAKS) return fail_('Gambar tanda tangan terlalu besar. Hapus lalu gambar ulang lebih sederhana.');
  var uid = ctx.user.user_id, ada = by_('TandaTangan', 'user_id', uid);
  if (ada) upd_('TandaTangan', 'user_id', uid, { gambar: g, diubah_pada: nowStr_() });
  else ins_('TandaTangan', [{ user_id: uid, gambar: g, diubah_pada: nowStr_() }]);
  log_(ctx, 'Profil', ada ? 'Mengganti tanda tangan' : 'Membuat tanda tangan', '');
  return ok_({ gambar: g }, 'Tanda tangan tersimpan. Akan tampil otomatis di Agenda Kelas.');
}
function apiTtdHapus_(ctx) {
  var uid = ctx.user.user_id;
  if (!by_('TandaTangan', 'user_id', uid)) return ok_({}, 'Belum ada tanda tangan.');
  del_('TandaTangan', function (t) { return t.user_id === uid; });
  log_(ctx, 'Profil', 'Menghapus tanda tangan', '');
  return ok_({}, 'Tanda tangan dihapus.');
}

// ---------- Foto profil guru (tidak wajib; tanpa foto tetap tampil inisial) ----------
// Dua ukuran dibuat di browser: "gambar" ±256 px untuk halaman Profil, "kecil" ±72 px untuk pojok atas & daftar guru.
var FOTO_MAKS = 45000, FOTO_KECIL_MAKS = 9000;
var POLA_FOTO = /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/;
function petaFotoKecil_(hanyaUid) {
  var peta = {};
  all_('FotoProfil').forEach(function (f) { if (f.kecil && (!hanyaUid || f.user_id === hanyaUid)) peta[f.user_id] = f.kecil; });
  return peta;
}
function apiFotoSaya_(ctx) {
  var f = by_('FotoProfil', 'user_id', ctx.user.user_id);
  return ok_({ gambar: f && f.gambar ? f.gambar : '', kecil: f && f.kecil ? f.kecil : '', diubah_pada: f ? f.diubah_pada : '' });
}
function apiFotoSimpan_(ctx, d) {
  var g = str_(d.gambar), k = str_(d.kecil);
  if (!POLA_FOTO.test(g) || !POLA_FOTO.test(k)) return fail_('Foto tidak valid. Pilih berkas foto JPG atau PNG.');
  if (g.length > FOTO_MAKS || k.length > FOTO_KECIL_MAKS) return fail_('Foto terlalu besar. Coba pilih foto lain.');
  var uid = ctx.user.user_id, ada = by_('FotoProfil', 'user_id', uid);
  if (ada) upd_('FotoProfil', 'user_id', uid, { gambar: g, kecil: k, diubah_pada: nowStr_() });
  else ins_('FotoProfil', [{ user_id: uid, gambar: g, kecil: k, diubah_pada: nowStr_() }]);
  log_(ctx, 'Profil', ada ? 'Mengganti foto profil' : 'Menambah foto profil', '');
  return ok_({ kecil: k }, 'Foto profil tersimpan.');
}
// Guru menghapus fotonya sendiri; kurikulum boleh menghapus foto guru lain (misalnya foto yang tidak pantas)
function apiFotoHapus_(ctx, d) {
  var uid = str_(d && d.user_id) || ctx.user.user_id;
  if (uid !== ctx.user.user_id && !isAdmin_(ctx.user)) return fail_('Anda hanya bisa menghapus foto profil sendiri.');
  if (!by_('FotoProfil', 'user_id', uid)) return ok_({}, 'Belum ada foto profil.');
  del_('FotoProfil', function (f) { return f.user_id === uid; });
  log_(ctx, 'Profil', uid === ctx.user.user_id ? 'Menghapus foto profil' : 'Menghapus foto profil ' + namaUser_(uid), '');
  return ok_({ user_id: uid }, 'Foto profil dihapus.');
}
ROUTES['foto.saya'] = { fn: apiFotoSaya_ };
ROUTES['foto.simpan'] = { w: 1, fn: apiFotoSimpan_ };
ROUTES['foto.hapus'] = { w: 1, fn: apiFotoHapus_ };
BATCH_BOLEH['foto.saya'] = 1;

// Untuk form Jurnal: siswa tidak hadir per kelas menurut Kehadiran tanggal itu
function apiJurnalAbsen_(ctx, d) {
  var ta = resolveTa_(d), tgl = str_(d.tanggal);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tgl)) return fail_('Tanggal tidak valid.');
  return ok_({ kelas: uniq_(arr_(d.kelas_ids)).slice(0, 20).map(function (k) {
    cekBaca_(ctx, k, d.mapel_id, ta);
    var a = absenSesi_(ta.ta_id, k, d.mapel_id, tgl);
    return { kelas_id: k, nama: namaKelas_(k), ada: a !== null, teks: a || '' };
  }) });
}
ROUTES['jurnal.absen'] = { fn: apiJurnalAbsen_ };
BATCH_BOLEH['jurnal.absen'] = 1;
ROUTES['agenda.data'] = { fn: apiAgendaData_ };
ROUTES['agenda.rekap'] = { roles: ADM, fn: apiAgendaRekap_ };
ROUTES['ttd.saya'] = { fn: apiTtdSaya_ };
ROUTES['ttd.simpan'] = { w: 1, fn: apiTtdSimpan_ };
ROUTES['ttd.hapus'] = { w: 1, fn: apiTtdHapus_ };
BATCH_BOLEH['agenda.data'] = 1;
BATCH_BOLEH['agenda.rekap'] = 1;
BATCH_BOLEH['ttd.saya'] = 1;


// =====================================================================
//  PENGINGAT JURNAL VIA WHATSAPP (Dashboard Kurikulum)
//  Jadwal guru yang jurnalnya belum diisi: hari ini (hanya jam yang sudah selesai) + hari sekolah
//  sebelumnya di bulan ini. Pesan dibuka di WhatsApp kurikulum (wa.me) — tanpa layanan berbayar;
//  SIGMA hanya mencatat kapan guru diingatkan. Aturan "sudah diisi" sama dengan pengingat email:
//  guru tersebut punya jurnal untuk kelas & mapel itu pada tanggal itu.
// =====================================================================
var PENGINGAT_MAKS_BARIS = 10;    // baris jadwal yang ditulis di pesan; sisanya diringkas "dan N jadwal lainnya"

function jamSelesai_(jamKe) {
  var jp = jamPelajaran_(), d = daftarJam_(jamKe);
  if (!d.length) return '';
  var akhir = Math.max.apply(null, d);
  return jp[akhir - 1] ? jp[akhir - 1].selesai : '';
}
// { user_id: [ {tanggal, jam_ke, kelas_id, mapel_id} ] } — satu kali baca Jadwal, Jurnal, HariLibur
function tunggakanJurnal_(ta, hariIni, jamKini) {
  var out = {}, awal = hariIni.slice(0, 8) + '01', akhir = hariIni;
  if (awal < String(ta.tgl_mulai)) awal = String(ta.tgl_mulai);
  if (akhir > String(ta.tgl_selesai)) akhir = String(ta.tgl_selesai);
  if (awal > akhir) return out;
  var hs = String(setting_('hari_sekolah') || '1,2,3,4,5').split(',').map(Number);
  var libur = {}; all_('HariLibur').forEach(function (l) { libur[l.tanggal] = 1; });
  var perHari = {}; all_('Jadwal').forEach(function (j) { if (j.ta_id === ta.ta_id) (perHari[String(j.hari)] = perHari[String(j.hari)] || []).push(j); });
  var ada = {}; all_('Jurnal').forEach(function (j) { if (j.tanggal >= awal && j.tanggal <= akhir) ada[j.user_id + '|' + j.tanggal + '|' + j.kelas_id + '|' + j.mapel_id] = 1; });
  for (var tgl = awal, aman = 0; tgl <= akhir && aman < 40; tgl = tambahHari_(tgl, 1), aman++) {
    var wd = weekday_(tgl);
    if (hs.indexOf(wd) < 0 || libur[tgl]) continue;
    (perHari[String(wd)] || []).forEach(function (j) {
      if (ada[j.user_id + '|' + tgl + '|' + j.kelas_id + '|' + j.mapel_id]) return;
      if (tgl === hariIni) { var sel = jamSelesai_(j.jam_ke); if (sel && sel > jamKini) return; }   // jam belum selesai
      (out[j.user_id] = out[j.user_id] || []).push({ tanggal: tgl, jam_ke: str_(j.jam_ke), kelas_id: j.kelas_id, mapel_id: j.mapel_id });
    });
  }
  return out;
}
function tglSingkat_(tgl) { var p = String(tgl).split('-'); return HARI[weekday_(tgl) % 7] + ', ' + Number(p[2]) + ' ' + BULAN[Number(p[1]) - 1].slice(0, 3); }
// Gabungkan jadwal kelas+mapel yang sama di hari yang sama ("jam ke 1-2, 5-6"), urut tanggal terbaru lalu jam
function ringkasSesi_(list) {
  var peta = {}, urut = [];
  list.forEach(function (x) {
    var k = x.tanggal + '|' + x.kelas_id + '|' + x.mapel_id;
    if (!peta[k]) { peta[k] = { tanggal: x.tanggal, hari: HARI[weekday_(x.tanggal) % 7], kelas: namaKelas_(x.kelas_id), mapel: namaMapel_(x.mapel_id), jam: [] }; urut.push(peta[k]); }
    if (x.jam_ke && peta[k].jam.indexOf(x.jam_ke) < 0) peta[k].jam.push(x.jam_ke);
  });
  urut.forEach(function (s) { s.jam.sort(function (a, b) { return jamAwal_(a) - jamAwal_(b); }); s.jam_ke = s.jam.join(', '); s._a = jamAwal_(s.jam[0]); delete s.jam; });
  return urut.sort(function (a, b) { return a.tanggal < b.tanggal ? 1 : a.tanggal > b.tanggal ? -1 : a._a - b._a; })
    .map(function (s) { delete s._a; return s; });
}
function pesanPengingat_(nama, sesi, hariIni, s, pengirim) {
  var baris = function (x, pakaiTgl) { return '• ' + (pakaiTgl ? tglSingkat_(x.tanggal) + ' · ' : '') + x.kelas + ' · ' + x.mapel + (x.jam_ke ? ' · jam ke ' + x.jam_ke : ''); };
  var ini = sesi.filter(function (x) { return x.tanggal === hariIni; }), lalu = sesi.filter(function (x) { return x.tanggal !== hariIni; });
  var muat = PENGINGAT_MAKS_BARIS, t = [];
  t.push("Assalamu'alaikum warahmatullahi wabarakatuh.", 'Yth. Bapak/Ibu ' + nama + ',', '');
  t.push('Kami dari Kurikulum ' + str_(s.nama_sekolah) + ' mengingatkan, jurnal mengajar berikut belum diisi di SIGMA:');
  if (ini.length) { t.push('', '*Hari ini (' + HARI[weekday_(hariIni) % 7] + ', ' + tglIndo_(hariIni) + ')*'); ini.slice(0, muat).forEach(function (x) { t.push(baris(x, false)); }); muat -= Math.min(muat, ini.length); }
  if (lalu.length && muat > 0) { t.push('', '*Sebelumnya bulan ini*'); lalu.slice(0, muat).forEach(function (x) { t.push(baris(x, true)); }); }
  var sisa = sesi.length - Math.min(sesi.length, PENGINGAT_MAKS_BARIS);
  if (sisa > 0) t.push('… dan ' + sisa + ' jadwal lainnya.');
  t.push('', 'Mohon dilengkapi' + (str_(s.app_url) ? ' melalui: ' + str_(s.app_url) + '#/jurnal' : ' melalui menu Jurnal Mengajar di SIGMA.'));
  t.push('Jazakumullahu khairan.', '', pengirim ? pengirim + '\nKurikulum ' + str_(s.nama_sekolah) : 'Kurikulum ' + str_(s.nama_sekolah));
  return t.join('\n');
}

function apiPengingatJurnal_(ctx) {
  var ta = taAktif_(), now = nowStr_(), hariIni = now.slice(0, 10), jamKini = now.slice(11, 16) || '23:59';
  var bulanLabel = bulanIndo_(hariIni.slice(0, 7));
  if (!ta) return ok_({ guru: [], bulan_label: bulanLabel, hari_ini: hariIni, jam: jamKini, total: 0 });
  var t = tunggakanJurnal_(ta, hariIni, jamKini), s = settings_();
  var akhirIngat = {};
  all_('PengingatJurnal').forEach(function (p) { var a = akhirIngat[p.user_id]; if (!a || String(p.dikirim_pada) > String(a.dikirim_pada)) akhirIngat[p.user_id] = p; });
  var guru = [];
  all_('Users').forEach(function (u) {
    if (u.status !== 'Aktif' || !t[u.user_id]) return;
    var sesi = ringkasSesi_(t[u.user_id]), wa = normWa_(u.no_wa), ing = akhirIngat[u.user_id];
    var hariIniN = sesi.filter(function (x) { return x.tanggal === hariIni; }).length;
    guru.push({ user_id: u.user_id, nama: u.nama, wa: waValid_(wa) ? wa : '', jumlah: sesi.length, hari_ini: hariIniN, tunggakan: sesi.length - hariIniN, sesi: sesi,
      diingatkan: ing ? { pada: str_(ing.dikirim_pada), oleh: namaUser_(ing.dikirim_oleh) } : null,
      pesan: pesanPengingat_(u.nama, sesi, hariIni, s, ctx.user.nama) });
  });
  guru.sort(function (a, b) { return b.hari_ini - a.hari_ini || b.jumlah - a.jumlah || String(a.nama).localeCompare(String(b.nama)); });
  return ok_({ guru: guru, bulan_label: bulanLabel, hari_ini: hariIni, jam: jamKini, total: guru.reduce(function (n, g) { return n + g.jumlah; }, 0) });
}
function apiPengingatCatat_(ctx, d) {
  var u = by_('Users', 'user_id', str_(d.user_id));
  if (!u) return fail_('Guru tidak ditemukan.');
  var n = Math.max(0, Math.min(999, Math.floor(num_(d.jumlah) || 0))), pada = nowStr_();
  ins_('PengingatJurnal', [{ pengingat_id: id_('PJW'), user_id: u.user_id, jumlah_sesi: String(n), dikirim_oleh: ctx.user.user_id, dikirim_pada: pada }]);
  log_(ctx, 'Jurnal', 'Mengingatkan guru lewat WhatsApp', u.nama + ' · ' + n + ' jadwal belum diisi');
  return ok_({ pada: pada, oleh: ctx.user.nama }, 'Pengingat dicatat.');
}

ROUTES['pengingat.jurnal'] = { roles: ADM, fn: apiPengingatJurnal_ };
ROUTES['pengingat.catat'] = { roles: ADM, w: 1, fn: apiPengingatCatat_ };
BATCH_BOLEH['pengingat.jurnal'] = 1;


// =====================================================================
//  CEK KELENGKAPAN DATA (Dashboard Kurikulum)
//  Data yang dipakai Agenda Kelas, pengingat WA, dan kop cetak: jadwal mengajar, nomor WA,
//  tanda tangan guru, wali kelas, dan pengaturan sekolah. Hanya membaca — tidak mengubah apa pun.
// =====================================================================
function pesanLengkapi_(nama, isi, s, pengirim) {
  var url = str_(s.app_url) ? ' ' + str_(s.app_url) + '#/profil' : '';
  return ["Assalamu'alaikum warahmatullahi wabarakatuh.", 'Yth. Bapak/Ibu ' + nama + ',', '',
    isi, '', 'Caranya: buka SIGMA → menu Profil Saya' + (url ? ':' + url : '.'),
    'Jazakumullahu khairan.', '', (pengirim ? pengirim + '\n' : '') + 'Kurikulum ' + str_(s.nama_sekolah)].join('\n');
}
function apiKelengkapanData_(ctx) {
  var ta = taAktif_(), s = settings_(), taId = ta ? ta.ta_id : '';
  var users = all_('Users').filter(function (u) { return u.status === 'Aktif'; });
  var png = {}, jdw = {};
  all_('Penugasan').forEach(function (p) { if (p.ta_id === taId) (png[p.user_id] = png[p.user_id] || []).push(p); });
  all_('Jadwal').forEach(function (j) { if (j.ta_id === taId) jdw[j.user_id + '|' + j.kelas_id + '|' + j.mapel_id] = 1; });
  var ttd = {}; all_('TandaTangan').forEach(function (t) { if (str_(t.gambar)) ttd[t.user_id] = 1; });
  var guru = users.filter(function (u) { return png[u.user_id] || u.peran === 'GURU'; })
    .sort(function (a, b) { return String(a.nama).localeCompare(String(b.nama)); });
  var jadwal = [], wa = [], tt = [];
  guru.forEach(function (u) {
    var nowa = normWa_(u.no_wa), waOk = waValid_(nowa), p = png[u.user_id] || [];
    var kosong = p.filter(function (x) { return !jdw[u.user_id + '|' + x.kelas_id + '|' + x.mapel_id]; });
    if (!p.length || kosong.length) {
      var daftar = kosong.map(function (x) { return namaKelas_(x.kelas_id) + ' ' + namaMapel_(x.mapel_id); });
      var ket = !p.length ? 'Belum memilih mata pelajaran & kelas' : kosong.length === p.length ? 'Belum ada jadwal sama sekali (' + p.length + ' kelas-mapel)' : 'Belum ada jadwal: ' + daftar.join(', ');
      jadwal.push({ user_id: u.user_id, nama: u.nama, ket: ket, wa: waOk ? nowa : '',
        pesan: pesanLengkapi_(u.nama, !p.length ? 'Mohon pilih mata pelajaran, kelas, dan jadwal mengajar Bapak/Ibu di SIGMA. Jadwal ini dipakai untuk Agenda Kelas dan pengingat jurnal.'
          : 'Mohon lengkapi Jadwal Mengajar di SIGMA untuk: ' + daftar.join(', ') + '. Jadwal ini dipakai untuk Agenda Kelas dan pengingat jurnal.', s, ctx.user.nama) });
    }
    if (!waOk) wa.push({ user_id: u.user_id, nama: u.nama, ket: str_(u.no_wa) ? 'Nomor tidak valid: ' + str_(u.no_wa) : 'Belum diisi' });
    if (p.length && !ttd[u.user_id]) tt.push({ user_id: u.user_id, nama: u.nama, wa: waOk ? nowa : '',
      pesan: pesanLengkapi_(u.nama, 'Mohon buat tanda tangan digital satu kali di SIGMA (bagian Tanda Tangan Digital). Tanda tangan ini otomatis tampil di Agenda Kelas yang dicetak wali kelas.', s, ctx.user.nama) });
  });
  var aktif = {}; users.forEach(function (u) { aktif[u.user_id] = u.nama; });
  var kelas = all_('Kelas').slice().sort(urutKelas_).filter(function (k) { return !aktif[k.wali_user_id]; })
    .map(function (k) { return { kelas_id: k.kelas_id, nama_kelas: k.nama_kelas, ket: k.wali_user_id ? 'Wali kelas sudah nonaktif' : 'Wali kelas belum ditetapkan' }; });
  var bawaan = function (k) { return !str_(s[k]) || str_(s[k]) === str_(PENGATURAN_DEFAULT[k]); };
  var cek = [['nama_sekolah', 'Nama sekolah', 'Masih isian bawaan'], ['alamat', 'Alamat sekolah', 'Masih isian bawaan'], ['kop_baris1', 'Nama yayasan di kop', 'Masih isian bawaan'],
    ['logo_data', 'Logo sekolah', 'Belum diunggah'], ['nama_kepsek', 'Nama kepala sekolah', 'Belum diisi (tampil di Agenda & laporan)'],
    ['kota_ttd', 'Kota untuk tanggal tanda tangan', 'Masih isian bawaan'], ['app_url', 'Alamat aplikasi', 'Belum diisi (tautan di pesan WA & email tidak muncul)']];
  var pengaturan = cek.filter(function (c) { return bawaan(c[0]); }).map(function (c) { return { kunci: c[0], label: c[1], ket: !str_(s[c[0]]) && c[2] === 'Masih isian bawaan' ? 'Belum diisi' : c[2] }; });
  return ok_({ jadwal: jadwal, wa: wa, ttd: tt, kelas: kelas, pengaturan: pengaturan, jumlah_guru: guru.length, ta_label: ta ? taLabel_(ta) : '' });
}
ROUTES['kelengkapan.data'] = { roles: ADM, fn: apiKelengkapanData_ };
BATCH_BOLEH['kelengkapan.data'] = 1;


// =====================================================================
//  KAPASITAS DATABASE (Pengaturan Sekolah) — dijalankan hanya saat tombol ditekan
//  Google Sheets menghitung SEMUA sel di grid (termasuk kolom kosong) terhadap batas per file.
// =====================================================================
var BATAS_SEL = 20000000;   // batas Google Sheets per spreadsheet sejak September 2026 (sebelumnya 10 juta)
function kapasitasRingkas_() {
  var info = ENV.lembar.info(), ta = taAktif_();
  var tab = info.map(function (i) {
    var sk = SCHEMA[i.nama], pakai = Math.max(i.kolom_isi || 0, sk ? sk.length : (i.kolom_isi || 1));
    return { nama: i.nama, baris: i.baris, kolom: i.max_kolom, kolom_pakai: pakai, max_baris: i.max_baris,
      sel: i.max_baris * i.max_kolom, sel_rapi: i.max_baris * (sk ? Math.min(i.max_kolom, pakai) : i.max_kolom), sigma: !!sk };
  }).sort(function (a, b) { return b.sel - a.sel; });
  var total = 0, rapi = 0; tab.forEach(function (t) { total += t.sel; rapi += t.sel_rapi; });
  // perkiraan pertumbuhan per semester dari data semester aktif (diproyeksikan ke satu semester penuh)
  var tumbuh = null, tumbuhRapi = null;
  if (ta) {
    var hari = function (a, b) { return Math.round((new Date(b + 'T00:00:00Z') - new Date(a + 'T00:00:00Z')) / 864e5); };
    var lama = Math.max(1, hari(ta.tgl_mulai, ta.tgl_selesai)), jalan = Math.min(lama, Math.max(0, hari(ta.tgl_mulai, ENV.today()))), porsi = Math.max(0.15, jalan / lama);
    var pnl = {}; all_('Penilaian').forEach(function (p) { if (p.ta_id === ta.ta_id) pnl[p.penilaian_id] = 1; });
    var baris = {
      Kehadiran: all_('Kehadiran').filter(function (r) { return r.ta_id === ta.ta_id; }).length,
      Nilai: all_('Nilai').filter(function (r) { return pnl[r.penilaian_id]; }).length,
      Jurnal: all_('Jurnal').filter(function (r) { return r.ta_id === ta.ta_id; }).length,
      Penilaian: Object.keys(pnl).length,
      LogAktivitas: all_('LogAktivitas').filter(function (r) { return String(r.waktu).slice(0, 10) >= String(ta.tgl_mulai); }).length
    };
    tumbuh = 0; tumbuhRapi = 0;
    Object.keys(baris).forEach(function (t) {
      var x = tab.filter(function (y) { return y.nama === t; })[0], n = baris[t] / porsi;
      tumbuh += n * (x ? x.kolom : 26); tumbuhRapi += n * (x ? x.kolom_pakai : SCHEMA[t].length);
    });
    tumbuh = Math.round(tumbuh); tumbuhRapi = Math.round(tumbuhRapi);
  }
  var sisa = function (t, per) { return per ? Math.max(0, Math.floor((BATAS_SEL - t) / per)) : null; };
  return { batas: BATAS_SEL, total: total, persen: Math.round(total / BATAS_SEL * 1000) / 10, total_rapi: rapi, hemat: total - rapi,
    per_semester: tumbuh, per_semester_rapi: tumbuhRapi, sisa_semester: sisa(total, tumbuh), sisa_semester_rapi: sisa(rapi, tumbuhRapi),
    tab: tab, kuota: ENV.lembar.kuota ? ENV.lembar.kuota() : null, ta_label: ta ? taLabel_(ta) : '', dicek_pada: nowStr_() };
}
function apiKapasitasData_(ctx) {
  var k = kapasitasRingkas_();
  // hasil terakhir disimpan ringkas agar halaman Kesehatan Aplikasi bisa menampilkannya tanpa memeriksa ulang
  try { ENV.props.set('KAPASITAS_TERAKHIR', JSON.stringify({ persen: k.persen, sisa_semester: k.sisa_semester, sisa_semester_rapi: k.sisa_semester_rapi, hemat: k.hemat, waktu: k.dicek_pada })); } catch (e) { }
  return ok_(k);
}
function apiKapasitasRapikan_(ctx) {
  var hasil = ENV.lembar.rapikan(), kolom = 0, sel = 0;
  hasil.forEach(function (h) { kolom += h.kolom; sel += h.sel; });
  log_(ctx, 'Pengaturan', 'Merapikan kolom kosong spreadsheet', kolom + ' kolom kosong dihapus dari ' + hasil.length + ' tab · hemat ' + sel + ' sel');
  return ok_({ tab: hasil.length, kolom: kolom, sel: sel }, kolom ? kolom + ' kolom kosong dirapikan.' : 'Tidak ada kolom kosong yang perlu dirapikan.');
}
ROUTES['kapasitas.data'] = { roles: ADM, fn: apiKapasitasData_ };
ROUTES['kapasitas.rapikan'] = { roles: ADM, w: 1, fn: apiKapasitasRapikan_ };

// =====================================================================
//  KKM PER TINGKAT · CATATAN KECEPATAN · KESEHATAN APLIKASI
// =====================================================================

function jsonAman_(s) { if (!s) return null; try { return JSON.parse(String(s)); } catch (e) { return null; } }

// ---------- KKM per tingkat ----------
// Label KKM satu mapel untuk daftar kelas seorang guru: "75" atau "kelas 7: 75 · kelas 8: 78"
function labelKkm_(mapel_id, kelasList) {
  var m = by_('Mapel', 'mapel_id', mapel_id), per = {};
  (kelasList || []).forEach(function (k) { var t = num_(k.tingkat); if (t !== null) per[t] = kkmTingkat_(m, t); });
  var t = Object.keys(per).sort(), nilai = uniq_(t.map(function (x) { return per[x]; }));
  if (nilai.length <= 1) return nilai.length ? nilai[0] : kkmTingkat_(m, null);
  return t.map(function (x) { return 'kelas ' + x + ': ' + per[x]; }).join(' · ');
}

var TINGKAT_KKM = [7, 8, 9];
// Simpan KKM banyak mapel sekaligus. Semua tingkat sama → disimpan sebagai KKM bawaan (kolom kkm).
function apiKkmSimpan_(ctx, d) {
  var list = arr_(d.list), rencana = [];
  for (var i = 0; i < list.length; i++) {
    var it = list[i] || {}, m = by_('Mapel', 'mapel_id', it.mapel_id);
    if (!m) return fail_('Mata pelajaran tidak ditemukan. Muat ulang halaman lalu coba lagi.');
    var baru = {}, lama = {};
    for (var j = 0; j < TINGKAT_KKM.length; j++) {
      var t = TINGKAT_KKM[j], v = num_(it['kkm_' + t]);
      if (v === null || v < 0 || v > 100) return fail_('KKM ' + m.nama_mapel + ' kelas ' + t + ' harus angka 0–100.');
      baru[t] = v; lama[t] = kkmTingkat_(m, t);
    }
    var beda = TINGKAT_KKM.filter(function (t) { return lama[t] !== baru[t]; });
    if (beda.length) rencana.push({ m: m, baru: baru, lama: lama, beda: beda });
  }
  if (!rencana.length) return ok_({ diubah: 0 }, 'Tidak ada KKM yang berubah.');
  rencana.forEach(function (r) {
    var b = r.baru, sama = b[7] === b[8] && b[8] === b[9];
    upd_('Mapel', 'mapel_id', r.m.mapel_id, sama ? { kkm: b[7], kkm_7: '', kkm_8: '', kkm_9: '' } : { kkm_7: b[7], kkm_8: b[8], kkm_9: b[9] });
    log_(ctx, 'Data Master', 'Mengubah KKM', r.m.nama_mapel + ': ' + r.beda.map(function (t) { return 'kelas ' + t + ' ' + r.lama[t] + ' → ' + r.baru[t]; }).join(', '));
  });
  return ok_({ diubah: rencana.length }, 'KKM ' + rencana.length + ' mata pelajaran disimpan.');
}

// ---------- Catatan kecepatan dari perangkat pengguna ----------
// Dikirim di latar belakang oleh browser (bukan saat guru menunggu). Hanya angka lamanya; tanpa isi data.
function apiPerfCatat_(ctx, d) {
  var tgl = str_(d.tgl), kini = today_();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tgl) || tgl > kini || tgl < tambahHari_(kini, -7)) return ok_({ dilewati: 1 });
  var bil = function (v, maks) { v = Math.round(Number(v)); return isFinite(v) && v > 0 ? Math.min(v, maks) : 0; };
  var jumlah = bil(d.n, 100000);
  if (!jumlah) return ok_({ dilewati: 1 });
  var jam = {}, aksi = {}, sj = d.jam && typeof d.jam === 'object' ? d.jam : {}, sa = d.aksi && typeof d.aksi === 'object' ? d.aksi : {};
  Object.keys(sj).slice(0, 24).forEach(function (j) { if (/^\d{2}$/.test(j) && Number(j) < 24) { var x = arr_(sj[j]); jam[j] = [bil(x[0], 100000), bil(x[1], 1e9)]; } });
  Object.keys(sa).slice(0, 80).forEach(function (a) {
    if (!ROUTES[a] || a === 'perf.catat') return;
    var x = arr_(sa[a]); aksi[a] = [bil(x[0], 100000), bil(x[1], 1e9), bil(x[2], 600000), bil(x[3], 100000)];
  });
  ins_('Performa', [{
    perf_id: id_('PRF'), tanggal: tgl, dikirim_pada: nowStr_(), user_id: ctx.user.user_id, peran: ctx.user.peran,
    perangkat: d.hp ? 'HP' : 'Laptop', versi_web: str_(d.versi).slice(0, 20), jumlah: jumlah, total_ms: bil(d.ms, 1e9),
    maks_ms: bil(d.maks, 600000), gagal: bil(d.gagal, 100000), coba_ulang: bil(d.ulang, 100000),
    per_jam: JSON.stringify(jam), per_aksi: JSON.stringify(aksi)
  }]);
  return ok_({});
}

// Peringatan sistem untuk Dashboard Kurikulum — murah (hanya membaca Script Properties)
function peringatanSistem_() {
  var out = [], b = jsonAman_(ENV.props.get('BACKUP_TERAKHIR'));
  if (b && b.ok === 0) out.push({ jenis: 'cadangan', teks: 'Cadangan mingguan terakhir gagal dibuat (' + tglPendek_(String(b.waktu).slice(0, 10)) + ').' });
  else if (b && b.waktu && String(b.waktu).slice(0, 10) < tambahHari_(today_(), -9)) out.push({ jenis: 'cadangan', teks: 'Cadangan mingguan belum berjalan lagi sejak ' + tglPendek_(String(b.waktu).slice(0, 10)) + '.' });
  return out;
}

// ---------- Kesehatan Aplikasi (dibuka kurikulum; dihitung saat diminta) ----------
var AKSI_TANPA_UKUR = { 'auth.login': 1, 'auth.register': 1, 'email.tes': 1, 'perf.catat': 1 };   // login sengaja lambat (keamanan)
// Pemeriksaan & perawatan oleh admin: berat dan jarang dipakai, tidak dirasakan guru → tidak ikut rata-rata
var AKSI_PERAWATAN = { 'kesehatan.data': 1, 'kapasitas.data': 1, 'kapasitas.rapikan': 1 };
// Proses berat: membuat PDF, mengirim email, mengunggah gambar, atau memproses banyak data sekaligus → wajar lebih lama
var AKSI_BERAT = { 'laporan.buat': 1, 'jurnal.kirim': 1, 'rekap.finalisasi': 1, 'rekap.ajukan': 1, 'bobot.ajukan': 1, 'pengajuan.proses': 1,
  'foto.simpan': 1, 'ttd.simpan': 1, 'siswa.impor': 1, 'siswa.naik': 1, 'semester.ganti': 1 };
function jenisAksi_(a) { return AKSI_PERAWATAN[a] ? 'perawatan' : AKSI_BERAT[a] ? 'berat' : 'biasa'; }
function apiKesehatanData_(ctx, d) {
  var hari = Number(d.hari) === 30 ? 30 : 7, kini = today_(), dari = tambahHari_(kini, -(hari - 1)), baruSaja = tambahHari_(kini, -2);
  var rows = all_('Performa').filter(function (r) { return r.tanggal >= dari && r.tanggal <= kini; });
  var aksi = {}, jam = {}, users = {}, tot = { n: 0, gagal: 0, ulang: 0 }, baca = [0, 0], tulis = [0, 0], versiUser = {};
  // Perkiraan waktu pembaruan terpasang = catatan pertama yang dikirim tampilan versi ini.
  // Pengguna yang terakhir memakai SIGMA sebelum itu belum membukanya lagi, jadi tidak dihitung "masih memakai tampilan lama".
  var sejak = '';
  rows.forEach(function (r) { var t = String(r.dikirim_pada || ''); if (str_(r.versi_web) === VERSI_SIGMA && t && (!sejak || t < sejak)) sejak = t; });
  rows.forEach(function (r) {
    tot.n += num_(r.jumlah) || 0; tot.gagal += num_(r.gagal) || 0; tot.ulang += num_(r.coba_ulang) || 0;
    users[r.user_id] = 1;
    if (sejak && r.tanggal >= baruSaja && String(r.dikirim_pada) >= sejak) { var vu = versiUser[r.user_id]; if (!vu || String(r.dikirim_pada) > vu.t) versiUser[r.user_id] = { t: String(r.dikirim_pada), v: str_(r.versi_web) }; }
    var pa = jsonAman_(r.per_aksi) || {};
    Object.keys(pa).forEach(function (a) {
      if (AKSI_TANPA_UKUR[a]) return;
      var x = pa[a] || [], g = aksi[a] = aksi[a] || [0, 0, 0, 0];
      g[0] += x[0] || 0; g[1] += x[1] || 0; g[2] = Math.max(g[2], x[2] || 0); g[3] += x[3] || 0;
      if (jenisAksi_(a) !== 'biasa') return;          // rata-rata buka/simpan = yang dirasakan guru sehari-hari
      var w = ROUTES[a] && ROUTES[a].w ? tulis : baca; w[0] += x[0] || 0; w[1] += x[1] || 0;
    });
    var pj = jsonAman_(r.per_jam) || {};
    Object.keys(pj).forEach(function (j) { var g = jam[j] = jam[j] || [0, 0], x = pj[j] || []; g[0] += x[0] || 0; g[1] += x[1] || 0; });
  });
  var dtk = function (ms, n) { return n ? Math.round(ms / n / 100) / 10 : null; };
  var jamAda = Object.keys(jam).map(Number), j0 = Math.min.apply(null, [6].concat(jamAda)), j1 = Math.max.apply(null, [17].concat(jamAda)), perJam = [];
  for (var h = j0; h <= j1; h++) { var k = ('0' + h).slice(-2), g = jam[k] || [0, 0]; perJam.push({ jam: k, n: g[0], rata_dtk: dtk(g[1], g[0]) }); }
  var ramai = perJam.filter(function (x) { return x.n; }).sort(function (a, b) { return b.n - a.n; })[0];
  var baris = function (a) { var g = aksi[a]; return { aksi: a, jenis: jenisAksi_(a), n: g[0], rata_dtk: dtk(g[1], g[0]), maks_dtk: Math.round(g[2] / 100) / 10, gagal: g[3] }; };
  var urut = function (a, b) { return b.rata_dtk - a.rata_dtk; };
  var lambat = Object.keys(aksi).filter(function (a) { return aksi[a][0] >= 3 && jenisAksi_(a) === 'biasa'; }).map(baris).sort(urut).slice(0, 5);
  var berat = Object.keys(aksi).filter(function (a) { return aksi[a][0] >= 1 && jenisAksi_(a) !== 'biasa'; }).map(baris).sort(urut).slice(0, 6);
  var lamaUid = Object.keys(versiUser).filter(function (u) { return versiUser[u].v && versiUser[u].v !== VERSI_SIGMA; });
  var namaLama = lamaUid.map(function (u) { var x = by_('Users', 'user_id', u); return x ? x.nama : ''; }).filter(Boolean).sort().slice(0, 6);
  var cad = ENV.sistem.cadangan(), pemicu = ENV.sistem.pemicu();
  return ok_({
    hari: hari, dari: dari, sampai: kini, ada_data: tot.n > 0,
    permintaan: tot.n, pengguna: Object.keys(users).length,
    buka: { n: baca[0], rata_dtk: dtk(baca[1], baca[0]) }, simpan: { n: tulis[0], rata_dtk: dtk(tulis[1], tulis[0]) },
    gagal: { n: tot.gagal, persen: tot.n ? Math.round(tot.gagal / tot.n * 1000) / 10 : 0 }, coba_ulang: tot.ulang,
    per_jam: perJam, jam_ramai: ramai ? ramai.jam : null, lambat: lambat, berat: berat,
    versi: { server: VERSI_SIGMA, pengguna_lama: lamaUid.length, nama_lama: namaLama, sejak: sejak },
    cadangan: { terakhir: cad ? cad.terakhir : null, jumlah: cad ? cad.jumlah : null, gagal: (function () { var b = jsonAman_(ENV.props.get('BACKUP_TERAKHIR')); return b && b.ok === 0 ? b : null; })(), pemicu: pemicu ? pemicu.indexOf('backupMingguan') >= 0 : null },
    kuota_email: ENV.sistem.kuotaEmail(),
    kapasitas: jsonAman_(ENV.props.get('KAPASITAS_TERAKHIR')),
    diperiksa_pada: nowStr_()
  });
}

ROUTES['kkm.simpan'] = { roles: ADM, w: 1, fn: apiKkmSimpan_ };
ROUTES['perf.catat'] = { w: 1, fn: apiPerfCatat_ };
ROUTES['kesehatan.data'] = { roles: ADM, fn: apiKesehatanData_ };

// =====================================================================
//  ATURAN PENILAIAN BARU (mulai semester tertentu) · PERINGATAN DINI SISWA · CATATAN GURU OTOMATIS
// =====================================================================

// ---------- Aturan penilaian baru ----------
// "2026/2027 Genap" → 20262 (Ganjil = 1, Genap = 2) agar semester bisa dibandingkan
function urutSemester_(s) { var m = /^(\d{4})\/\d{4}\s+(Ganjil|Genap)$/i.exec(str_(s)); return m ? Number(m[1]) * 10 + (/genap/i.test(m[2]) ? 2 : 1) : null; }
function taById_(id) { return id ? by_('TahunAjaran', 'ta_id', id) : null; }
// Aturan baru berlaku untuk semester ini? (semester ≥ semester mulai di Pengaturan)
function aturanBaru_(ta) {
  if (!ta) return false;
  var mulai = urutSemester_(setting_('aturan_baru_mulai')), kini = urutSemester_(ta.tahun_ajaran + ' ' + ta.semester);
  return mulai !== null && kini !== null && kini >= mulai;
}
function aturanBaruTa_(ta_id) { return aturanBaru_(taById_(ta_id)); }
var KUNCI_BOBOT = ['b_tugas', 'b_uh', 'b_uts', 'b_uas', 'b_hadir'];
// "20,35,15,20,10" → objek bobot; null bila tidak valid (total harus 100)
function uraiBobot_(s) {
  var a = String(s === undefined || s === null ? '' : s).split(',').map(num_);
  if (a.length !== 5 || a.some(function (v) { return v === null || v < 0 || v > 100; })) return null;
  if (Math.abs(a.reduce(function (x, y) { return x + y; }, 0) - 100) > 0.001) return null;
  var o = {}; KUNCI_BOBOT.forEach(function (k, i) { o[k] = a[i]; }); return o;
}
var POLA_MAPEL_PRAKTIK = /pjok|penjas|jasmani|olah ?raga|seni|prakarya/i;
function mapelPraktik_(mapel_id) {
  var s = str_(setting_('mapel_praktik'));
  if (s === '-') return false;
  if (s) return s.split(',').map(str_).indexOf(mapel_id) >= 0;
  var m = by_('Mapel', 'mapel_id', mapel_id); return !!(m && POLA_MAPEL_PRAKTIK.test(m.nama_mapel));
}
// Bobot sekolah untuk satu mapel (seragam, final; tidak diatur guru)
function bobotSekolah_(mapel_id) {
  var praktik = mapelPraktik_(mapel_id);
  var b = uraiBobot_(setting_(praktik ? 'bobot_praktik' : 'bobot_akademik')) || uraiBobot_(PENGATURAN_DEFAULT[praktik ? 'bobot_praktik' : 'bobot_akademik']);
  return Object.assign(b, { tersimpan: true, sekolah: true, profil: praktik ? 'praktik' : 'akademik' });
}
function teksMulaiAturan_() { var s = str_(setting_('aturan_baru_mulai')); return s ? 'Semester ' + s.split(' ')[1] + ' ' + s.split(' ')[0] : ''; }
function pesanBobotSekolah_() { return 'Mulai ' + teksMulaiAturan_() + ' bobot nilai ditetapkan sekolah untuk semua mata pelajaran dan sudah final.'; }

// Status tugas perbaikan (aturan baru): tuntas setelah perbaikan / perlu pendampingan lanjutan / belum dikumpulkan
function statusPerbaikan_(perlu, nPerb, tk, kkm) {
  if (!perlu) return '';
  if (nPerb !== null) return nPerb >= kkm ? 'tuntas' : 'lanjutan';
  return tk ? 'tidak_kumpul' : 'menunggu';
}
var URUT_PREDIKAT = { A: 4, B: 3, C: 2, D: 1 };
function predikatPerbaikan_(p) { return URUT_PREDIKAT[p] && URUT_PREDIKAT[p] > URUT_PREDIKAT.C ? 'C' : p; }

// ---------- Peringatan dini siswa ----------
// Otomatis dari nilai & kehadiran yang sudah diisi guru (tanpa isian baru):
//  • rata-rata sementara di bawah KKM, • tren menurun, • alpa ≥ 10% pertemuan, • berpotensi di bawah batas rapor
function apiPeringatanDini_(ctx, d) {
  var ta = resolveTa_(d), u = ctx.user, admin = isAdmin_(u), wali = waliKelasIds_(u.user_id);
  var kelas = all_('Kelas').filter(function (k) { return (admin || wali.indexOf(k.kelas_id) >= 0) && (!d.kelas_id || k.kelas_id === d.kelas_id); }).sort(urutKelas_);
  if (!kelas.length) return fail_(admin ? 'Kelas tidak ditemukan.' : 'Hanya wali kelas atau kurikulum yang bisa melihat peringatan dini.');
  var png = {}; all_('Penugasan').forEach(function (p) { if (p.ta_id === ta.ta_id) (png[p.kelas_id] = png[p.kelas_id] || {})[p.mapel_id] = 1; });
  var siswa = [], ringkas = { tinggi: 0, sedang: 0, batas: 0 };
  kelas.forEach(function (k) {
    var per = {};
    Object.keys(png[k.kelas_id] || {}).forEach(function (m) {
      var rek = hitungRekap_(ta.ta_id, k.kelas_id, m, 'AKHIR'), nm = namaMapel_(m);
      rek.rows.forEach(function (r) {
        var x = per[r.siswa_id] = per[r.siswa_id] || { bawah: [], turun: [], proyeksi: [], alpa: 0, sesi: 0 };
        if (r.rata !== null && r.rata < rek.kkm) x.bawah.push({ mapel: nm, rata: r.rata, kkm: rek.kkm });
        if (r.trend === 'Menurun') x.turun.push(nm);
        if (rek.batas !== null && r.na_sementara !== null && r.na_sementara !== undefined && r.na_sementara < rek.batas) x.proyeksi.push({ mapel: nm, na: r.na_sementara, batas: rek.batas });
        x.alpa += r.hadir.A || 0; x.sesi += r.total_hadir || 0;
      });
    });
    siswaKelas_(k.kelas_id, ta.ta_id).forEach(function (s) {
      var x = per[s.siswa_id]; if (!x) return;
      var pAlpa = x.sesi ? Math.round(x.alpa / x.sesi * 100) : 0, alpaTinggi = x.sesi >= 5 && pAlpa >= 10;
      var tingkat = x.bawah.length >= 2 || (alpaTinggi && x.bawah.length >= 1) ? 'tinggi'
        : x.bawah.length === 1 || alpaTinggi || x.turun.length >= 2 ? 'sedang' : x.proyeksi.length ? 'batas' : '';
      if (!tingkat) return;
      ringkas[tingkat]++;
      siswa.push({ siswa_id: s.siswa_id, nama: s.nama, kelas_id: k.kelas_id, kelas: k.nama_kelas, tingkat: tingkat, bawah: x.bawah, turun: x.turun, proyeksi: x.proyeksi,
        alpa: x.alpa, sesi: x.sesi, persen_alpa: pAlpa, nama_ortu: s.nama_ortu || '', wa_ortu: waValid_(normWa_(s.wa_ortu)) ? normWa_(s.wa_ortu) : '' });
    });
  });
  var urut = { tinggi: 0, sedang: 1, batas: 2 };
  siswa.sort(function (a, b) { return urut[a.tingkat] - urut[b.tingkat] || b.bawah.length - a.bawah.length || b.persen_alpa - a.persen_alpa || String(a.nama).localeCompare(b.nama); });
  return ok_({ siswa: siswa, ringkas: ringkas, kelas: kelas.map(function (k) { return { kelas_id: k.kelas_id, nama_kelas: k.nama_kelas }; }), ta_label: taLabel_(ta), sekolah: str_(setting_('nama_sekolah')) });
}

// ---------- Catatan guru otomatis untuk orang tua ----------
// Disusun dari nilai anak: hangat, tidak menghakimi, dan mengajak orang tua mendampingi belajar di rumah.
var AWALAN_NAMA = /^(muhammad|muhamad|mohammad|mohamad|mochammad|mochamad|moch\.?|moh\.?|muh\.?|m\.|mhd\.?|siti|sitti)$/i;
function namaPanggilan_(nama) {
  var k = str_(nama).split(/\s+/).filter(Boolean); if (!k.length) return 'Ananda';
  var p = k.length > 1 && AWALAN_NAMA.test(k[0]) ? k[1] : k[0];
  return p.charAt(0).toUpperCase() + p.slice(1).toLowerCase();
}
function pilihVariasi_(kunci, list) { var h = 0, s = String(kunci); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 1000003; return list[h % list.length]; }
function catatanOtomatis_(x) {
  var r = x.rekap || {}, kkm = x.kkm, mapel = x.mapel, a = 'Ananda ' + namaPanggilan_(x.siswa.nama), k = x.siswa.siswa_id + '|' + mapel;
  var acuan = r.lengkap && r.nilai_akhir !== null && r.nilai_akhir !== undefined ? r.nilai_akhir : r.rata;
  var materi = (x.materi || []).filter(function (m) { return m.efektif !== null && !/semua materi|^umum$/i.test(m.materi); });
  var urut = materi.slice().sort(function (p, q) { return q.efektif - p.efektif; });
  var kuat = urut.length && urut[0].efektif >= kkm ? urut[0].materi : '';
  var lemah = urut.filter(function (m) { return m.efektif < kkm; }).map(function (m) { return m.materi; });
  var tingkat = urut.length > 1 && urut[urut.length - 1].materi !== kuat ? urut[urut.length - 1].materi : '';
  var v = function (n, list) { return pilihVariasi_(k + '|' + n, list); };
  var t = [], pos = 0;
  if (acuan === null || acuan === undefined) {
    t.push(a + ' sedang memulai perjalanan belajar ' + mapel + ' semester ini.');
    t.push(v('mulai', ['Kami akan terus mengabarkan perkembangannya kepada Bapak/Ibu.', 'Perkembangannya akan kami kabarkan secara berkala kepada Bapak/Ibu.']));
    t.push('Dukungan dan semangat dari rumah sangat berarti bagi Ananda.');
    return t.join(' ');
  }
  if (acuan >= Math.max(kkm + 10, 85)) {
    t.push(v('a1', ['Alhamdulillah, ' + a + ' menunjukkan pemahaman yang sangat baik dalam pelajaran ' + mapel + (kuat ? ', terutama pada materi ' + kuat : '') + '.',
      'MasyaAllah, ' + a + ' belajar ' + mapel + ' dengan sangat baik' + (kuat ? ', khususnya pada materi ' + kuat : '') + '.']));
    t.push(v('a2', ['Kami bangga dengan ketekunannya.', 'Ketekunannya patut kita syukuri bersama.']));
    pos = t.length;
    t.push(v('a3', ['Kami mengajak Bapak/Ibu untuk terus memberi apresiasi di rumah, misalnya dengan menanyakan hal menarik apa yang ia pelajari hari ini.',
      'Mohon Bapak/Ibu terus memberi dukungan di rumah, misalnya dengan mengajak Ananda bercerita tentang pelajaran yang ia sukai.']));
    t.push(v('a4', ['Perhatian sederhana seperti itu membuat Ananda semakin percaya diri.', 'Perhatian kecil seperti itu menjaga semangat belajarnya tetap menyala.']));
  } else if (acuan >= kkm) {
    t.push(v('b1', [a + ' sudah mencapai target belajar ' + mapel + ' dengan baik.', 'Alhamdulillah, ' + a + ' sudah mencapai target belajar ' + mapel + '.']));
    if (kuat && tingkat) t.push('Kemampuannya pada materi ' + kuat + ' sudah kuat, sedangkan materi ' + tingkat + ' masih bisa ditingkatkan.');
    else if (kuat) t.push('Kemampuannya pada materi ' + kuat + ' sudah kuat.');
    pos = t.length;
    t.push(v('b2', ['Kami mengajak Bapak/Ibu meluangkan 15–20 menit di rumah untuk menemani Ananda mengulang latihan' + (tingkat ? ' ' + tingkat : '') + '.',
      'Bila berkenan, mohon Bapak/Ibu menemani Ananda mengulang pelajaran' + (tingkat ? ' ' + tingkat : '') + ' sekitar 15–20 menit di rumah.']));
    t.push(v('b3', ['Kebersamaan kecil seperti ini sangat berarti bagi semangat belajarnya.', 'Waktu bersama seperti ini sangat berarti bagi Ananda.']));
  } else {
    t.push(v('c1', [a + ' sedang berproses dan terus berusaha dalam pelajaran ' + mapel + '.', a + ' sedang terus belajar dan berusaha dalam pelajaran ' + mapel + '.']));
    if (lemah.length) t.push('Saat ini Ananda masih memerlukan penguatan pada materi ' + lemah.slice(-2).join(' dan ') + ', dan di sekolah kami akan mendampinginya melalui pembelajaran ulang.');
    else t.push('Di sekolah kami akan terus mendampinginya melalui pembelajaran ulang.');
    pos = t.length;
    t.push(v('c2', ['Kami berharap Bapak/Ibu berkenan menemani Ananda belajar sekitar 20 menit setiap hari dan meyakinkannya bahwa ia mampu.',
      'Kami sangat berharap Bapak/Ibu dapat menemani Ananda belajar sekitar 20 menit setiap hari sambil terus menyemangatinya.']));
  }
  // kabar tren disisipkan setelah kalimat capaian, sebelum ajakan untuk orang tua
  if (r.trend === 'Meningkat') t.splice(pos, 0, v('tr', ['Kami juga melihat kemajuan yang menggembirakan dibanding pekan-pekan sebelumnya.', 'Nilai-nilai terakhirnya juga menunjukkan kemajuan yang menggembirakan.']));
  else if (r.trend === 'Menurun') t.splice(pos, 0, 'Beberapa nilai terakhirnya sedikit menurun, jadi mohon bantu menanyakan kesulitan belajarnya dengan lembut.');
  if (r.hadir && r.total_hadir >= 5 && (r.hadir.A || 0) >= 3) t.push('Kami juga mengajak Bapak/Ibu bersama-sama menjaga kehadiran Ananda, karena setiap pertemuan sangat berharga.');
  if (r.perlu_perbaikan && (r.nilai_perbaikan === null || r.nilai_perbaikan === undefined)) t.push('Ananda masih memiliki tugas perbaikan yang perlu dikumpulkan' + (r.tenggat_perbaikan ? ' sebelum ' + tglIndo_(r.tenggat_perbaikan) : '') + '; mohon bantu mengingatkannya.');
  else if (r.perlu_perbaikan) t.push('Ananda juga sudah menyelesaikan tugas perbaikannya.');
  if (acuan < kkm) t.push('Bila ada yang ingin dibicarakan, Bapak/Ibu dapat menghubungi kami kapan saja.');
  return t.join(' ');
}

ROUTES['peringatan.dini'] = { fn: apiPeringatanDini_ };
BATCH_BOLEH['peringatan.dini'] = 1;

window.SigmaDemo = SigmaDemo;
})();
