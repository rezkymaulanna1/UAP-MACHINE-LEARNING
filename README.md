# CrossLight AI

**Satu foto, lima isyarat.** Web lokal untuk mengklasifikasikan lampu penyeberangan pejalan kaki.  
Muhammad Rezky Maulana · 202310370311020 · UAP Pembelajaran Mesin

## Mulai di Windows

1. Ekstrak seluruh ZIP. Buka direktori **CrossLight_AI** yang berisi `app.py` dan `Jalankan.bat` melalui **File → Open Folder** di VS Code.
2. Gunakan Python **3.13, 3.12, atau 3.11 versi 64-bit**. Jika diperlukan, unduh dari [python.org](https://www.python.org/downloads/windows/). Aktifkan penambahan Python ke PATH saat instalasi.
3. Tekan **Ctrl+Shift+B**. Cara lain adalah mengeklik dua kali **Jalankan.bat** di File Explorer atau menjalankan perintah berikut di terminal VS Code.

```powershell
.\Jalankan.bat
```

Untuk pengguna Windows dengan Python 3.13, perintah langsung di folder proyek juga tersedia.

```powershell
py -3.13 .\mulai.py
```

Paket ini memakai TensorFlow 2.20.0 untuk Python 3.13 dan TensorFlow 2.19.1 untuk Python 3.11 atau 3.12. Kode inferensi dan bobot Keras dari Colab tetap sama. Gunakan berkas `mulai.py` dan `requirements.txt` dari paket ini bersama-sama.

Saat pertama kali dipakai, peluncur membuat lingkungan Python di `%LOCALAPPDATA%\CrossLightAI\env` pada Windows atau `.venv` pada macOS/Linux dan memasang pustaka dari `requirements.txt`. Proses ini membutuhkan internet dan bisa memakan waktu beberapa menit. Semua model, foto contoh, grafik, dan aset animasi sudah tersedia di proyek. Pelatihan ulang tidak diperlukan.

Peramban akan terbuka di [http://127.0.0.1:5000](http://127.0.0.1:5000). Jika port tersebut sedang digunakan, ikuti alamat lain yang muncul di terminal. Biarkan terminal terbuka selama demo. Tekan **Ctrl+C** untuk berhenti.

**macOS atau Linux** — Buka direktori proyek, gunakan Python 3.11, 3.12, atau 3.13 yang mendukung TensorFlow dan jalankan `python3 mulai.py`. Jika Python di Linux belum mendukung lingkungan virtual, pasang paket venv untuk versi Python yang digunakan.

**Menjalankan secara manual** — Jika semua pustaka telah dipasang di lingkungan aktif, jalankan `python app.py` lalu buka alamat lokal di terminal. Halaman utama diproses oleh Flask. Membuka `templates/index.html` melalui Live Server tidak menjalankan model.

## Coba saat presentasi

1. Pada **Beranda**, pilih **Malam** untuk mengganti suasana. Tekan tombol jeda pada pojok ilustrasi untuk menghentikan atau melanjutkan gerakan. Perangkat yang menggunakan pengurangan gerak akan memulai dengan animasi dijeda.
2. Tekan **Coba contoh** untuk melihat foto lampu hijau atau **Unggah foto** untuk mencoba gambar sendiri. Format JPG, PNG dan WebP diterima hingga 10 MiB dan 20 megapiksel. Kedua sisi foto minimal 32 piksel. Foto mendatar dengan sinyal di separuh atas paling sesuai untuk prapemrosesan ini.
3. Pilih CNN Fokus, lalu buka **Area fokus**. Sembilan kotak adalah kandidat area kontras. **Input model** menampilkan hasil penyusunannya menjadi mosaik 96 × 144 piksel. **Grad-CAM** memperlihatkan respons kelas prediksi pada mosaik tersebut.
4. Klik contoh **Hijau + angka** lalu pilih **Bandingkan model**. Pada model yang disertakan, CNN Fokus memprediksi merah sedangkan MobileNetV2 mengenali label asli. Ada sinyal lain dalam foto yang sama. Gunakan contoh ini untuk mendiskusikan kesalahan dan keterbatasan interpretasi Grad-CAM.
5. Klik ikon unduh untuk menyimpan PNG berisi foto, Grad-CAM, prediksi utama, dan skor semua kelas. Foto yang diunggah diproses di komputer lokal. Aplikasi tidak membuat arsip unggahan.
6. Di **Performa**, ubah metrik dan pilih model. Klik sel matriks untuk membaca jumlah dan persentase prediksi. Kolom M, H, H+, A, dan Ø berturut-turut berarti merah, hijau, hijau dengan angka, angka saja, dan tanpa sinyal.

## Hasil dari notebook

| Konfigurasi | Akurasi uji | F1 makro uji | Prediksi benar |
|---|---:|---:|---:|
| CNN Fokus | 85,23% | 0,8216 | 629 dari 738 |
| CNN panorama | 66,80% | 0,6431 | 493 dari 738 |
| MobileNetV2 | 51,36% | 0,5100 | 379 dari 738 |

Pembagian data setelah audit mencakup 3.452 foto latih, 864 foto validasi, dan 738 foto uji. CNN Fokus dipilih dari F1 makro validasi tertinggi. Skor yang muncul untuk foto tunggal adalah hasil softmax dan belum dikalibrasi sebagai peluang kebenaran.

**Batas penggunaan** — Ilustrasi berjalan secara mandiri dan angka hitung mundurnya adalah simulasi. Model mengklasifikasikan status lampu pada foto, tanpa membaca jumlah detik yang tersisa. Dataset PTL berasal dari Shanghai. Hasil sistem ini hanya untuk demonstrasi akademik. Jangan menggunakannya untuk memutuskan kapan menyeberang.

## Mengubah tampilan di VS Code

| Lokasi | Isi |
|---|---|
| `templates/index.html` | Struktur halaman, judul, navigasi, dialog bantuan |
| `templates/icons.html` dan `static/icon.svg` | Ikon antarmuka dan identitas visual |
| `static/styles.css` | Palet warna di bagian awal, tata letak dan tampilan ponsel |
| `static/js/city.js` | Langit, gedung, lampu jalan, marka, papan LED dan pengendali animasi |
| `static/js/walkers.js` | Gerak sendi, langkah, arah, pakaian dan warna kedua karakter |
| `static/js/studio.js` | Unggah, perbandingan, Grad-CAM, unduhan PNG dan metrik |
| `app.py` dan `inferensi.py` | API lokal serta pengolahan dan prediksi yang digunakan pada Colab |
| `models`, `contoh`, `results` | Model terlatih, sampel PTL, prediksi tiap foto, matriks, dan riwayat pelatihan |

Sesudah mengubah tampilan, muat ulang dengan **Ctrl+F5**. Untuk mengubah durasi lampu, selaraskan waktu pada `light` dan `paint` dalam `city.js` dengan jadwal `traverse` dalam `walkers.js`.

## Model, pengujian dan sumber

Jalankan `python -m unittest discover -s tests` dari lingkungan yang telah dipasangi pustaka. Di Windows setelah instalasi otomatis, gunakan `& "$env:LOCALAPPDATA\CrossLightAI\env\Scripts\python.exe" -m unittest discover -s tests`. Tes memeriksa halaman, validasi masukan, matriks dan hasil 15 pasangan foto-model terhadap CSV dari Colab.

Untuk menggunakan pelatihan baru dari notebook CrossLight AI, salin `models`, `results`, `contoh`, `metadata.json`, `labels.json` dan `inferensi.py` dari ekspor tahap 7.5 yang kompatibel, lalu mulai ulang server. Pertahankan susunan kelas dan ketiga nama model. Demo HTML mandiri berisi hasil versi awal yang tetap.

Lihat [MODEL.md](MODEL.md) untuk contoh pemanggilan fungsi, [ImVisible PTL](https://github.com/samuelyu2002/ImVisible) untuk data sumber, serta [LICENSE_ImVisible.txt](LICENSE_ImVisible.txt) untuk lisensi. Aplikasi hanya mendengarkan alamat lokal. Server pengembangan ini disiapkan untuk demonstrasi di komputer sendiri.
