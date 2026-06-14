# Sistem Penentuan Tingkat Stres Mahasiswa

Aplikasi ini merupakan sistem penilaian tingkat stres mahasiswa menggunakan metode Logika Fuzzy Mamdani. Sistem dapat menyimpan data mahasiswa, menampilkan riwayat, serta mendukung operasi CRUD penuh.

## Fitur
- Input nilai `Jam Tidur`, `Beban Tugas`, `Tingkat Konsentrasi`
- Inference fuzzy dengan 11 aturan Mamdani
- Defuzzifikasi centroid untuk menghasilkan skor stres
- Kategori: `Rendah`, `Sedang`, `Tinggi`
- Sistem CRUD: simpan, tampilkan, edit, hapus, dan hapus semua rekor
- Penyimpanan menggunakan `localStorage` sehingga data tersimpan di browser

## Cara Pakai
1. Buka `index.html` di browser.
2. Isi `Nama Mahasiswa` dan atur slider input.
3. Klik `Simpan Rekor`.
4. Hasil analisis akan tampil di bagian hasil.
5. Riwayat rekor akan muncul di tabel. Gunakan tombol `Edit` atau `Hapus` sesuai kebutuhan.

## Struktur Berkas
- `index.html` : antarmuka pengguna dan tata letak aplikasi.
- `style.css` : gaya tampilan modern dan responsif.
- `script.js` : logika fuzzy Mamdani, defuzzifikasi, dan CRUD localStorage.

## Penjelasan Metode
Proses sistem:
1. Fuzzifikasi input menjadi nilai keanggotaan untuk setiap label linguistik.
2. Evaluasi aturan Mamdani untuk menurunkan tingkat stres.
3. Agregasi output fuzzy per kategori.
4. Defuzzifikasi centroid untuk memperoleh nilai numerik akhir.

## Catatan
Data tersimpan otomatis di browser. Jika ingin mengosongkan semua data, gunakan tombol `Hapus Semua Rekor`.
