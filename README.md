# SIGMA ISTIQOMAH

**Sistem Informasi Penilaian, Perkembangan Siswa & Jurnal Mengajar Guru** untuk SMP Islam Istiqomah.

Frontend statis (HTML/CSS/JS murni) untuk GitHub Pages, dengan backend Google Apps Script sebagai REST API (Google Sheets, Drive, dan Gmail).

## Fitur
- **Guru:** beranda ringkasan, input nilai dengan simpan otomatis, remedial, kehadiran, atur bobot nilai, grafik perkembangan siswa per pertemuan dan per materi, laporan PDF + kirim WhatsApp ke orang tua, nilai akhir rapor otomatis dengan finalisasi, jurnal mengajar multi-kelas dengan rekap bulanan, rekap kelas perwalian, serta riwayat dan arsip.
- **Kurikulum:** dashboard sekolah, kelola akun guru, impor data siswa dari Excel, data master (kelas, mapel & KKM, materi, tahun ajaran, hari libur), persetujuan perubahan nilai, jejak audit, dan pengaturan sekolah (kop, logo, kepala sekolah, pengingat jurnal, aturan remedial).
- **Otomatis:** email pengingat jurnal harian, email ke kurikulum saat nilai difinalisasi atau jurnal bulanan dikirim, dan backup mingguan.

## Struktur
```
index.html            ← halaman utama
css/style.css         ← tampilan (design system hijau hutan & lime)
js/config.js          ← ISI URL /exec Apps Script di sini
js/api.js             ← koneksi ke backend
js/app.js, auth.js, ui.js, charts.js, pages-*.js
js/demo-backend.js    ← Mode Demo (dipakai hanya bila config belum diisi)
js/icons.js, js/vendor/  ← ikon Lucide, Chart.js, SheetJS
```

## Mulai
Baca **PANDUAN-INSTALASI.md**. Sebelum `js/config.js` diisi, aplikasi berjalan dalam Mode Demo:
- Guru: `siti.aminah@demo.sch.id` / `demo1234`
- Kurikulum: `kurikulum@demo.sch.id` / `demo1234`

Lisensi pihak ketiga: Chart.js (MIT), SheetJS Community Edition (Apache-2.0), Lucide Icons (ISC).
