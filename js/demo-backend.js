/* SIGMA ISTIQOMAH — backend MODE DEMO (logika sama dengan Kode.gs, data di browser). Tidak dipakai bila GAS_URL sudah diisi. */
(function(){
'use strict';
// =====================================================================
//  ADAPTOR MODE DEMO — menjalankan inti logika yang SAMA dengan server,
//  memakai data contoh di memori browser (disimpan di localStorage).
//  Aktif hanya bila GAS_URL di js/config.js belum diisi.
// =====================================================================
var DEMO_KEY = 'sigma_demo_db_v2';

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
  set('nama_sekolah', 'SMP Islam Istiqomah'); set('alamat', 'Jl. Pendidikan Raya No. 45, Kec. Sukajadi, Kota Bandung, Jawa Barat 40161');
  set('telepon', '(022) 2034-5678'); set('email_sekolah', 'admin@smpislamistiqomah.sch.id'); set('kop_baris2', 'TERAKREDITASI A • NPSN: 20219876');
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
    for (var d2 = 12; d2 >= 0; d2--) {
      var t2 = tambahHari_(today, -d2);
      if (!hariSekolah_(t2) || (d2 === 0 && ui % 3 === 0) || R() < 0.08) continue;
      jadwalHari_(u.user_id, t2, ta.ta_id).forEach(function (j) {
        jurnal.push({ jurnal_id: id_('JRN'), grup_id: id_('GRP'), tanggal: t2, user_id: u.user_id, kelas_id: j.kelas_id, mapel_id: j.mapel_id, jam_ke: j.jam_ke, materi: 'Materi ' + namaMapel_(j.mapel_id), tujuan: 'Memahami materi pembelajaran.', kegiatan: 'Pendahuluan, kegiatan inti, penutup.', metode: 'Diskusi', tidak_hadir: '-', kendala: '', tindak_lanjut: '', ta_id: ta.ta_id, dibuat_pada: t2 + ' 14:00' });
      });
    }
  });
  ins_('Jurnal', jurnal);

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
  Mapel: ['mapel_id', 'nama_mapel', 'kkm', 'urutan'],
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
  AnggotaKelas: ['anggota_id', 'ta_id', 'siswa_id', 'kelas_id']
};

// Pengaturan bawaan (Kelas C — aman ditampilkan)
var PENGATURAN_DEFAULT = {
  nama_sekolah: 'SMP Islam Istiqomah',
  alamat: 'Jl. Pendidikan No. 1',
  telepon: '',
  email_sekolah: '',
  kop_baris1: 'YAYASAN PENDIDIKAN ISLAM ISTIQOMAH',
  kop_baris2: '',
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
function kkm_(mapel_id) { var m = by_('Mapel', 'mapel_id', mapel_id); var k = m ? num_(m.kkm) : null; return k === null ? 75 : k; }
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
    siswa: siswa, libur: all_('HariLibur'), jam_pelajaran: jamPelajaran_(), today: today_(), notif: notif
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
function bobotKM_(kelas_id, mapel_id, ta_id) { return bobotUser_(pengampu_(kelas_id, mapel_id, ta_id), mapel_id, ta_id); }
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
  var kkm = kkm_(mapel_id), aturan = setting_('aturan_remedial') || 'KKM';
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
  var bobot = bobotKM_(kelas_id, mapel_id, ta_id), w = bobotMode_(bobot, mode);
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
    if (perlu && nPerb !== null) auto += ' Telah menunjukkan usaha melalui tugas perbaikan dengan nilai ' + r1_(nPerb) + '.';
    return {
      siswa_id: s.siswa_id, nis: s.nis, nisn: s.nisn, nama: s.nama, jk: s.jk,
      rata_tugas: r1_(nilai.tugas), rata_uh: r1_(nilai.uh), nilai_uts: r1_(nilai.uts), nilai_uas: r1_(nilai.uas),
      persen_hadir: r0_(persen), hadir: rekapH, total_hadir: hs.length,
      nilai_akhir: lengkap ? naBulat : null, na_sementara: naBulat, lengkap: lengkap, kurang: kurang,
      status: status, predikat: lengkap ? predikat_(naBulat, kkm) : '-',
      batas: batas, perlu_perbaikan: perlu, nilai_perbaikan: nPerb, tidak_kumpul: !!tk, tenggat_perbaikan: tk ? tk.tenggat : '', nilai_rapor: rapor, predikat_rapor: rapor !== null ? predikat_(rapor, kkm) : '-',
      rata: r1_(avg_(semua)), trend: trend_(semua), series: series, awal: awal, per_materi: perMateri,
      deskripsi: desk[s.siswa_id] !== undefined && desk[s.siswa_id] !== '' ? desk[s.siswa_id] : auto, deskripsi_auto: auto
    };
  });
  return { kkm: kkm, mode: mode, batas: batas, bobot: bobot, w: w, penilaian: pen, rows: rows, kelengkapan: sel ? Math.round(terisi / sel * 100) : 0 };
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
    penilaian: pen, kkm: kkm_(d.mapel_id), aturan_remedial: setting_('aturan_remedial'),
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
  var kkm = kkm_(pen.mapel_id);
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
function bobotFinal_(uid, mapel_id, ta_id) { var f = bobotFinalRow_(uid, mapel_id, ta_id); return f ? f.status === 'Final' : bobotTerkunci_(uid, mapel_id, ta_id); }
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
    ta_label: taLabel_(ta), uji_coba: ujiCoba_(ta),
    list: mapel.map(function (m) {
      var kelas = penugasanUser_(uid, ta.ta_id).filter(function (p) { return p.mapel_id === m; }).map(function (p) { return by_('Kelas', 'kelas_id', p.kelas_id); }).filter(Boolean).sort(urutKelas_);
      return Object.assign({ mapel_id: m, nama_mapel: namaMapel_(m), kkm: kkm_(m), kelas: kelas.map(function (k) { return k.nama_kelas; }), bobot: bobotUser_(uid, m, ta.ta_id), terkunci: bobotTerkunci_(uid, m, ta.ta_id) }, infoBobotFinal_(uid, m, ta.ta_id));
    })
  });
}
function apiBobotSimpan_(ctx, d) {
  var ta = resolveTa_(d); assertTaAktif_(ta);
  var uid = ctx.user.user_id;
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
  var rek = hitungRekap_(ta.ta_id, d.kelas_id, d.mapel_id, mode);
  var f = statusFinal_(d.kelas_id, d.mapel_id, ta.ta_id, mode === 'UTS' ? 'NILAI_UTS' : 'NILAI_AKHIR');
  var snap = {};
  if (f && f.status === 'Final') all_('SnapshotNilai').filter(function (x) { return x.final_id === f.final_id; }).forEach(function (x) { snap[x.siswa_id] = x; });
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
    }
  });
  var pengajuan = f ? all_('PengajuanPerubahan').filter(function (p) { return p.final_id === f.final_id; }).sort(function (a, b) { return String(b.tgl_diajukan).localeCompare(a.tgl_diajukan); })[0] : null;
  var hitung = { tuntas: 0, belum: 0, kurang: 0, perlu_perbaikan: 0, belum_perbaikan: 0, tidak_kumpul: 0 };
  rek.rows.forEach(function (r) {
    if (r.status === 'Tuntas') hitung.tuntas++; else if (r.status === 'Belum Tuntas') hitung.belum++; else hitung.kurang++;
    if (r.perlu_perbaikan) {
      hitung.perlu_perbaikan++;
      if (r.tidak_kumpul) hitung.tidak_kumpul++; else if (r.nilai_perbaikan === null) hitung.belum_perbaikan++;
      // nomor WA orang tua hanya untuk siswa yang perlu tugas perbaikan (tombol "Kabari orang tua")
      var sw = by_('Siswa', 'siswa_id', r.siswa_id) || {}, wa = normWa_(sw.wa_ortu);
      r.wa_ortu = waValid_(wa) ? wa : ''; r.nama_ortu = sw.nama_ortu || '';
    }
  });
  return ok_({
    kkm: rek.kkm, mode: mode, batas: rek.batas, bobot: rek.bobot, bobot_final: bobotFinal_(pengampu_(d.kelas_id, d.mapel_id, ta.ta_id), d.mapel_id, ta.ta_id), uji_coba: ujiCoba_(ta), rows: rek.rows.map(function (r) { delete r.series; delete r.awal; return r; }), ringkas: hitung,
    status: f ? f.status : 'Draft', final: f, pengajuan: pengajuan, ta_label: taLabel_(ta),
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
    kkm: d.mapel_id ? kkm_(d.mapel_id) : (png.length ? kkm_(png[0].mapel_id) : 75), ta_label: taLabel_(ta), my_final: myFinal.length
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
  return {
    sekolah: settings_(), ta: ta, ta_label: taLabel_(ta), kkm: rek.kkm, bobot: rek.bobot,
    siswa: { siswa_id: s.siswa_id, nama: s.nama, nis: s.nis, nisn: s.nisn, nama_ortu: s.nama_ortu, wa_ortu: normWa_(s.wa_ortu) },
    kelas: kelas ? kelas.nama_kelas : '-', mapel: namaMapel_(mapel_id), guru: guru ? { nama: guru.nama, nip: guru.nip } : { nama: '-', nip: '' },
    wali: wali ? wali.nama : '-', rekap: r, materi: materi, rincian: rincian,
    series: rincian.map(function (x, i) { return { label: 'P' + (i + 1), tanggal: x.tanggal, nilai: x.efektif }; }),
    final: !!(f && f.status === 'Final'), catatan: catatanTerakhir_(siswa_id, mapel_id, ta.ta_id)
  };
}
function apiLaporanData_(ctx, d) {
  var ta = resolveTa_(d);
  cekBaca_(ctx, d.kelas_id, d.mapel_id, ta);
  var x = dataLaporan_(ta, d.kelas_id, d.mapel_id, d.siswa_id);
  delete x.sekolah;
  return ok_(x);
}
function cekGambar_(s) { return typeof s === 'string' && s.indexOf('data:image/png;base64,') === 0 && s.length < 600000 ? s : ''; }
function pesanWa_(x, url) {
  var t = "Assalamu'alaikum Bapak/Ibu " + (x.siswa.nama_ortu || 'Orang Tua/Wali') + ",\n\n" +
    'Berikut laporan perkembangan belajar ananda *' + x.siswa.nama + '* kelas ' + x.kelas + ' pada mata pelajaran *' + x.mapel + '* (' + x.ta_label + ').';
  if (x.catatan) t += '\n\nCatatan guru:\n' + x.catatan;
  if (url) t += '\n\nLaporan lengkap (PDF):\n' + url;
  t += '\n\nTerima kasih atas perhatian dan kerja samanya.\n' + x.guru.nama + '\n' + x.sekolah.nama_sekolah;
  return t;
}
function apiLaporanBuat_(ctx, d) {
  var ta = resolveTa_(d); assertTaAktif_(ta);
  bolehLaporan_(ctx, d.kelas_id, d.mapel_id, ta);
  var catatan = str_(d.catatan).slice(0, 1500);
  var lama = all_('CatatanGuru').filter(function (x) { return x.siswa_id === d.siswa_id && x.mapel_id === d.mapel_id && x.ta_id === ta.ta_id; })[0];
  if (lama) upd_('CatatanGuru', 'catatan_id', lama.catatan_id, { isi: catatan, tanggal: today_(), user_id: ctx.user.user_id });
  else if (catatan) ins_('CatatanGuru', [{ catatan_id: id_('CTT'), siswa_id: d.siswa_id, user_id: ctx.user.user_id, mapel_id: d.mapel_id, ta_id: ta.ta_id, tanggal: today_(), isi: catatan }]);
  var x = dataLaporan_(ta, d.kelas_id, d.mapel_id, d.siswa_id);
  var html = tplLaporan_(x, { trend: cekGambar_(d.chart_trend), materi: cekGambar_(d.chart_materi) });
  var nama = 'Laporan_' + (x.siswa.nis || x.siswa.siswa_id) + '_' + x.mapel.replace(/[^A-Za-z0-9]+/g, '') + '_' + today_();
  var file = ENV.pdf(html, nama, ['Laporan Siswa', ta.tahun_ajaran.replace('/', '-') + ' ' + ta.semester, x.kelas]);
  var row = ins_('RiwayatLaporan', [{ laporan_id: id_('LPR'), siswa_id: d.siswa_id, user_id: ctx.user.user_id, mapel_id: d.mapel_id, ta_id: ta.ta_id, file_id: file ? file.file_id : '', url: file ? file.url : '', dibuat_pada: nowStr_(), dikirim_wa_pada: '' }])[0];
  log_(ctx, 'Laporan', 'Membuat laporan ' + x.mapel + ' ' + x.kelas, 'Siswa: ' + x.siswa.nama);
  return ok_({ laporan_id: row.laporan_id, url: row.url, wa: waValid_(x.siswa.wa_ortu) ? x.siswa.wa_ortu : '', pesan: pesanWa_(x, row.url), html: file ? '' : html }, 'Laporan PDF berhasil dibuat.');
}
function apiLaporanHtml_(ctx, d) {
  var ta = resolveTa_(d);
  cekBaca_(ctx, d.kelas_id, d.mapel_id, ta);
  var x = dataLaporan_(ta, d.kelas_id, d.mapel_id, d.siswa_id);
  if (d.catatan !== undefined) x.catatan = str_(d.catatan);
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
      tidak_hadir: str_(khusus[k] && khusus[k].tidak_hadir !== undefined ? khusus[k].tidak_hadir : d.tidak_hadir), kendala: str_(d.kendala), tindak_lanjut: str_(d.tindak_lanjut),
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
    (grup[j.grup_id].jam_kelas = grup[j.grup_id].jam_kelas || {})[j.kelas_id] = str_(j.jam_ke);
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
      v[m.mapel_id] = x; if (x.v === null) lengkap = false; else { semua.push(x.v); if (x.v < kkm_(m.mapel_id)) bawah.push({ mapel: m.nama_mapel, v: x.v }); }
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
    kelas: by_('Kelas', 'kelas_id', kelas_id), ta_label: taLabel_(ta), mapel: mapel.map(function (m) { return { mapel_id: m.mapel_id, nama: m.nama_mapel, kkm: kkm_(m.mapel_id) }; }),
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
        jenis: f.jenis, tgl_final: f.tgl_final, kkm: kkm_(d.mapel_id), mapel: namaMapel_(d.mapel_id), kelas: namaKelas_(d.kelas_id),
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

function kopHtml_(s) {
  var logo = s.logo_data ? '<img src="' + s.logo_data + '" style="width:64px;height:64px;object-fit:contain">' : '';
  return '<table class="kop"><tr><td style="width:72px">' + logo + '</td><td style="text-align:center">' +
    (s.kop_baris1 ? '<div style="font-size:10.5px;letter-spacing:.5px;color:#334">' + esc_(s.kop_baris1) + '</div>' : '') +
    '<div style="font-size:17px;font-weight:bold;letter-spacing:.4px">' + esc_(String(s.nama_sekolah).toUpperCase()) + '</div>' +
    (s.kop_baris2 ? '<div style="font-size:10px">' + esc_(s.kop_baris2) + '</div>' : '') +
    '<div style="font-size:9.5px;color:#445">' + esc_(s.alamat) + (s.telepon ? ' • Telp. ' + esc_(s.telepon) : '') + (s.email_sekolah ? ' • ' + esc_(s.email_sekolah) : '') + '</div>' +
    '</td><td style="width:72px"></td></tr></table>' +
    '<div style="border-top:2.5px solid #22301A;border-bottom:1px solid #22301A;height:2px;margin:6px 0 4px"></div>';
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

function labelMapelKelas_(uid, ta_id) {
  var g = {};
  penugasanUser_(uid, ta_id).forEach(function (p) { (g[p.mapel_id] = g[p.mapel_id] || []).push(by_('Kelas', 'kelas_id', p.kelas_id)); });
  return Object.keys(g).map(function (m) { return namaMapel_(m) + ' (' + g[m].filter(Boolean).sort(urutKelas_).map(function (k) { return k.nama_kelas; }).join(', ') + ')'; }).join('; ');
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
      user_id: u.user_id, nama: u.nama, mapel: labelMapelKelas_(u.user_id, ta.ta_id),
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
    var kkm = kkm_(pn.mapel_id);
    (nilaiPen[pn.penilaian_id] || []).forEach(function (n) { var ef = efektif_(n, kkm, aturan); if (ef !== null && ef < kkm) perBulan[b][n.siswa_id] = 1; });
  });
  bulanList.forEach(function (b) { tren.push({ label: BULAN[Number(b.split('-')[1]) - 1].slice(0, 3), jumlah: Object.keys(perBulan[b]).length }); });
  var kelasChart = all_('Kelas').filter(function (k) { return !d.tingkat || String(k.tingkat) === String(d.tingkat); }).sort(urutKelas_)
    .map(function (k) { return { label: k.nama_kelas, rata: r1_(avg_(perKelas[k.kelas_id] || [])) }; }).filter(function (x) { return x.rata !== null; });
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
    status_guru: statusGuru, tindak_lanjut: tindak.sort(function (a, b) { return String(a.tenggat || '9').localeCompare(String(b.tenggat || '9')); }), bulan_label: bulanIndo_(blnIni), chart_kelas: kelasChart, tren: tren, kkm: d.mapel_id ? kkm_(d.mapel_id) : 75,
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

window.SigmaDemo = SigmaDemo;
})();
