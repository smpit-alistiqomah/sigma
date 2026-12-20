# 📋 Panduan Instalasi — SIGMA ISTIQOMAH

Aplikasi ini terdiri dari **dua bagian** yang dipasang terpisah:

| Bagian | Isi | Dipasang di |
|---|---|---|
| **Backend** | Berkas `Kode.gs` | Google Apps Script (akun Google sekolah) |
| **Frontend** (tampilan) | Folder `sigma-istiqomah` (hasil ekstrak ZIP) | GitHub Pages |

Kerjakan **berurutan**: Backend dulu (untuk mendapat alamat `/exec`), lalu Frontend.

> 💡 **Mode Demo.** Selama alamat backend belum diisi di `js/config.js`, aplikasi berjalan dalam *Mode Demo* dengan data contoh di browser. Akun demo: `siti.aminah@demo.sch.id` (guru) dan `kurikulum@demo.sch.id` (kurikulum), kata sandi `demo1234`. Mode Demo otomatis mati begitu alamat backend diisi.

---

## BAGIAN A — Backend (Google Apps Script)

**Sebaiknya pakai akun Google Workspace sekolah**, karena kuota email harian lebih besar (±1.500 per hari, dibanding ±100 untuk Gmail biasa).

### A1. Buat proyek & tempel kode
1. Buka **https://script.google.com** → **Proyek baru**.
2. Klik judul "Proyek tanpa judul" → ganti menjadi **SIGMA ISTIQOMAH API**.
3. Di berkas `Kode.gs`, **hapus semua isi bawaan**, lalu **tempel seluruh isi** berkas `Kode.gs` yang Anda terima.
4. Tekan **Ctrl + S** untuk menyimpan.
5. *(Disarankan)* ⚙️ **Setelan Proyek** → **Zona waktu** → pilih **(GMT+07:00) Jakarta**.

### A2. Jalankan setup (aman diulang)
1. Di bilah atas, pilih fungsi **`setupAppEnvironment`** → klik **▶ Jalankan**.
2. Muncul permintaan izin → **Tinjau izin** → pilih akun Anda.
3. Jika muncul *"Google belum memverifikasi aplikasi ini"*: klik **Lanjutan** → **Buka SIGMA ISTIQOMAH API (tidak aman)** → **Izinkan**. Ini normal untuk skrip buatan sendiri.
4. Buka **Log eksekusi** di bawah. Pastikan muncul tanda ✅ dan bagian berikut:

```
🔐 AKUN KURIKULUM PERTAMA (catat sekarang — hanya tampil sekali)
   Email      : (email akun Google Anda)
   Kata sandi : XXXXXXXXXXXXXX
```

5. **Catat email dan kata sandi tersebut.** Itulah akun admin kurikulum untuk login pertama. Segera ganti kata sandinya di menu **Profil** setelah masuk.

Hasil setup otomatis:
- Folder **📁 SIGMA ISTIQOMAH** di Google Drive (berisi subfolder Laporan Siswa, Jurnal Bulanan, Aset, Backup).
- Spreadsheet **🗃️ Database — SIGMA ISTIQOMAH** dengan semua sheet, 12 kelas (7A–9D), 11 mapel (KKM 75), dan tahun ajaran aktif.
- Pemicu otomatis: **pengingat jurnal harian** (±15.00 WIB) dan **backup mingguan** (Minggu ±22.00 WIB).

### A3. Deploy sebagai Aplikasi Web
1. Klik **Terapkan** → **Deployment baru**.
2. Klik ikon ⚙️ di samping "Pilih jenis" → **Aplikasi web**.
3. Isi:
   - **Jalankan sebagai:** *Saya*
   - **Yang memiliki akses:** *Siapa saja*
4. Klik **Terapkan** → **salin URL** yang berakhiran **`/exec`**.
5. Uji: tempel URL itu di tab browser baru. Harus muncul teks seperti `{"success":true,"data":{"app":"SIGMA ISTIQOMAH",...},"message":"API aktif"}`.

> ❓ *Aman memilih "Siapa saja"?* Ya. URL `/exec` bukan rahasia. Semua data dilindungi login, token sesi, dan pemeriksaan peran di server.

---

## BAGIAN B — Frontend (GitHub Pages)

### B1. Isi alamat backend
1. Ekstrak ZIP `sigma-istiqomah.zip`. Hasilnya folder **`sigma-istiqomah`** yang langsung berisi `index.html`, folder `css`, dan folder `js`.
2. Buka **`js/config.js`** dengan Notepad, lalu ganti `https://script.google.com/macros/s/GANTI_DENGAN_ID_DEPLOYMENT/exec` dengan URL `/exec` dari langkah A3:

```js
window.APP_CONFIG = {
  GAS_URL: 'https://script.google.com/macros/s/AKfy...panjang.../exec'
};
```
3. Simpan.

### B2. Unggah ke GitHub Pages (lewat terminal)
> ⚠️ **Jangan** memakai tombol "Upload files" di situs GitHub. Cara itu merusak struktur folder `css/` dan `js/`, sehingga tampilan rusak.

1. **Pasang Git**: https://git-scm.com/download/win (Windows; cukup pengaturan bawaan). Cek dengan perintah `git --version`.
2. **Buat akun GitHub** di https://github.com. Username Anda akan menjadi bagian alamat situs: `username.github.io`.
3. **Atur identitas Git** (sekali saja):
   ```bash
   git config --global user.name "Nama Anda"
   git config --global user.email "email-akun-github@contoh.com"
   ```
4. **Buat repository** di GitHub: tombol **+** → **New repository** → nama `sigma-istiqomah` → pilih **Public** → **jangan** centang README, .gitignore, atau license → **Create repository**.
5. **Buka terminal di folder yang BENAR.** Folder yang benar adalah `sigma-istiqomah` yang langsung berisi `index.html`. Di Windows: buka folder itu di File Explorer → klik address bar → ketik `powershell` → Enter. Lalu cek:
   ```powershell
   dir
   ```
   ✅ Yang harus terlihat: `index.html`, `css`, `js`, `README.md`, `PANDUAN-INSTALASI.md`.
   ❌ Jika yang terlihat malah folder `sigma-istiqomah` lagi, masuk dulu: `cd sigma-istiqomah`.
6. **Kirim ke GitHub** (satu per satu):
   ```bash
   git init
   git add .
   git commit -m "Upload pertama SIGMA ISTIQOMAH"
   git branch -M main
   git remote add origin https://github.com/USERNAME/sigma-istiqomah.git
   git push -u origin main
   ```
   Saat diminta kata sandi, yang dimasukkan adalah **Personal Access Token**, bukan kata sandi akun GitHub. Buat di https://github.com/settings/tokens → *Generate new token (classic)* → centang **repo** → salin token `ghp_...`. Saat Anda menempelkan token, layar tetap kosong. Itu **normal**; tekan Enter saja.
7. **Aktifkan Pages**: di repository → **Settings** → **Pages** → Source: *Deploy from a branch* → Branch: **main** / **(root)** → **Save**. Tunggu 1–2 menit, lalu buka alamat **`https://USERNAME.github.io/sigma-istiqomah/`**.

### B3. Memperbarui frontend di kemudian hari
Dari folder `sigma-istiqomah`, jalankan:
```bash
git add .
git commit -m "Pembaruan"
git push
```
Jika tampilan masih versi lama, tekan **Ctrl + Shift + R**.

---

## BAGIAN C — Pengaturan Awal Setelah Online (oleh Kurikulum)

1. Masuk dengan akun kurikulum dari langkah A2 → menu **Profil Saya** → **Ganti Kata Sandi**.
2. **Pengaturan Sekolah**: isi identitas sekolah, kop surat, logo, nama dan NIP kepala sekolah, kota tanda tangan, serta **Alamat aplikasi** (alamat GitHub Pages Anda, dipakai di tombol email). Tekan **Kirim Email Uji** untuk memastikan email berfungsi.
3. **Data Master**:
   - *Tahun Ajaran & Hari Libur*: cek tanggal mulai dan selesai semester, lalu tambahkan hari libur.
   - *Kelas & Wali Kelas*: sesuaikan nama kelas. Wali kelas ditetapkan setelah guru mendaftar.
   - *Mapel & KKM*: sesuaikan daftar mapel dan KKM.
   - *Materi/Bab*: isi materi per mapel dan tingkat. Guru juga bisa menambah materi sendiri dari halaman Input Nilai.
4. **Data Siswa** → **Impor Excel** → unduh template → isi → unggah → periksa pratinjau → **Simpan Data Valid**.
5. Bagikan alamat aplikasi ke para guru. Guru memilih **Daftar**, mengisi data diri, memilih mapel dan kelas, lalu mengisi jadwal. Akun guru langsung aktif.
6. Di **Kelola Guru**, tinjau pendaftar baru (bertanda *Baru*) dan nonaktifkan akun yang tidak dikenal. Lalu tetapkan **wali kelas** di Data Master.

---

## BAGIAN D — Memperbarui Backend (bila ada versi baru `Kode.gs`)
1. Tempel `Kode.gs` versi baru di editor Apps Script → **Simpan**.
2. **Terapkan** → **Kelola deployment** → ikon ✏️ (Edit) → **Versi: Versi baru** → **Terapkan**.
   Dengan cara ini **URL `/exec` tetap sama**, sehingga `config.js` tidak perlu diubah.

---

## 🔐 Keamanan & Rahasia

| Yang disimpan | Di mana | Diisi oleh |
|---|---|---|
| `SESSION_SECRET` (kunci token login) | Script Properties | Otomatis oleh setup |
| Hash kata sandi tiap pengguna (`PWD_…`) | Script Properties | Otomatis saat daftar/ganti sandi |
| `SPREADSHEET_ID`, `ROOT_FOLDER_ID`, `FOLDER_…` | Script Properties | Otomatis oleh setup |
| Alamat `/exec` | `js/config.js` (publik, bukan rahasia) | Anda (langkah B1) |

- Kata sandi **tidak pernah** disimpan dalam bentuk asli, tidak ada di Sheets, dan tidak ditulis ke log aktivitas.
- Melihat Script Properties: editor Apps Script → ⚙️ **Setelan Proyek** → **Properti skrip**. **Jangan menambah editor proyek sembarangan**, karena editor bisa melihat properti ini.
- **Jangan bagikan spreadsheet database** ke banyak orang. Semua orang cukup memakai aplikasi.
- Akun terkunci 15 menit setelah 5 kali salah kata sandi.

Fungsi pemeliharaan (jalankan dari editor Apps Script):

| Fungsi | Kegunaan |
|---|---|
| `resetSandiKurikulum` | Lupa kata sandi admin → kata sandi baru muncul di Log eksekusi |
| `rotasiSecretSesi` | Bila curiga ada kebocoran → semua pengguna harus login ulang |
| `cekInstalasi` | Memeriksa isi sheet, properti, pemicu, dan sisa kuota email |
| `pasangPemicu` | Memasang ulang pemicu pengingat jurnal & backup |

---

## 🛠️ Pemecahan Masalah

| Gejala | Penyebab & solusi |
|---|---|
| Masih tampil **Mode Demo** setelah online | `js/config.js` belum disimpan atau belum di-push. Periksa isinya di GitHub, lalu tekan Ctrl+Shift+R. |
| "Tidak bisa terhubung ke server" | Akses deployment belum *Siapa saja*, URL salah (harus berakhiran `/exec`), atau kode belum di-deploy ulang. |
| "Server mengirim jawaban yang tidak dikenal" | URL yang dipakai adalah `/dev`, bukan `/exec`, atau deployment dihapus. Buat deployment baru. |
| Halaman GitHub Pages 404 | `git init` dijalankan di folder yang salah. Pastikan `index.html` terlihat di halaman depan repository. |
| Tampilan tanpa warna/berantakan | File diunggah lewat web GitHub sehingga folder `css/` & `js/` hilang. Unggah ulang lewat terminal. |
| Email pengingat tidak masuk | Kuota email harian habis (`cekInstalasi` menampilkan sisanya), atau email masuk ke folder Spam. |
| Orang tua tidak bisa membuka link PDF | Kebijakan Workspace sekolah melarang berbagi ke luar domain. Minta admin Workspace mengizinkan "siapa saja yang memiliki link", atau pasang backend dengan akun yang mengizinkannya. |
| Guru lupa kata sandi | Guru menekan "Lupa kata sandi?" → kurikulum membuka **Kelola Guru** → ⋮ → **Buat Kata Sandi Sementara**. |

---

## ℹ️ Catatan Teknis
- **Impor Excel** dibaca langsung di browser (pustaka SheetJS), sehingga tidak perlu mengaktifkan Drive Advanced Service.
- **Nilai efektif** (setelah remedial) selalu dihitung ulang dari nilai awal dan aturan remedial yang berlaku. Saat finalisasi, nilai akhir dibekukan di sheet `SnapshotNilai` sebagai arsip resmi.
- **Grafik di PDF** dibuat di browser lalu disisipkan sebagai gambar ke laporan.
- Laporan massal dibuat satu per satu agar tidak melewati batas waktu eksekusi Apps Script (6 menit).
