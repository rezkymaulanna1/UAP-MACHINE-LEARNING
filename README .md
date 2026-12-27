# CrossLight AI

**Klasifikasi Lima Status Lampu Penyeberangan Pejalan Kaki dengan CNN Berbasis Mosaik dan MobileNetV2**

*Satu foto, lima isyarat.*

Muhammad Rezky Maulana · 202310370311020  
UAP Pembelajaran Mesin · Informatika · Universitas Muhammadiyah Malang  
Tema **Transportation** · Jenis data **Image Data** · Klasifikasi multikelas

[Notebook Colab](CrossLight_AI_Colab.ipynb) · [Hasil eksperimen](results/perbandingan.csv) · [Panduan deployment](DEPLOY.md) · [Status demo](#5-live-demo-link)

## 1. Project Description

### Latar belakang dan tujuan

Lampu penyeberangan sering hanya menempati sebagian kecil foto jalan. Saat seluruh pemandangan diperkecil, bentuk ikon pejalan kaki dan angka hitung mundur bisa sulit dibedakan. Jika ada beberapa lampu dalam satu foto, model juga bisa memilih sinyal yang keliru.

CrossLight AI menguji apakah menyusun sembilan area kontras menjadi satu mosaik membantu CNN mengenali **status sinyal utama**. Sebagai pembanding, CNN dengan arsitektur yang sama dan MobileNetV2 menerima potongan panorama. Aplikasi web memungkinkan pengguna mengunggah foto, membandingkan prediksi, dan memeriksa area yang berpengaruh melalui Grad-CAM.

### Dataset dan pembagian data

Foto berasal dari *Pedestrian Traffic Light* (PTL) dalam [ImVisible](https://github.com/samuelyu2002/ImVisible) karya Samuel Yu dan rekan. Foto diambil di Shanghai, Tiongkok. Proyek menggunakan [metadata PTL Crossing Check](https://huggingface.co/datasets/ngqtrung/ptl-crossing-check) untuk menyiapkan label. Setiap foto memiliki satu label target. Model hanya menerima piksel gambar.

Dari 5.059 foto berlabel, audit menemukan lima salinan dengan piksel identik. Setelah menghapus salinan tersebut, tersedia **5.054 foto unik dalam lima kelas**. Pembagian mengikuti kelompok data sumber dengan prioritas mempertahankan foto uji saat ditemukan duplikat lintas kelompok.

| Kelas target | Latih | Validasi | Uji | Total |
|---|---:|---:|---:|---:|
| Merah | 1.016 | 235 | 225 | 1.476 |
| Hijau | 877 | 239 | 185 | 1.301 |
| Hijau + hitung mundur | 647 | 171 | 144 | 962 |
| Hitung mundur saja | 620 | 153 | 130 | 903 |
| Tanpa sinyal | 292 | 66 | 54 | 412 |
| **Total** | **3.452** | **864** | **738** | **5.054** |

[Contoh per kelas](results/02_sampel_latih.png) · [Audit data](results/audit.csv) · [Distribusi kelas](results/distribusi.csv) · [Lisensi ImVisible](LICENSE_ImVisible.txt)

## 2. Installation Steps

Aplikasi menggunakan Flask, TensorFlow/Keras, OpenCV, Pillow, HTML, CSS, dan JavaScript. Folder `models/` berisi ketiga model terlatih sehingga aplikasi dapat langsung menjalankan prediksi setelah instalasi.

### Windows dan VS Code

1. Pilih **Code → Download ZIP** di GitHub, lalu ekstrak seluruh isinya.
2. Di VS Code, pilih **File → Open Folder**. Buka folder yang langsung berisi `app.py`, `mulai.py`, `requirements.txt`, dan `models/`.
3. Gunakan [Python 64-bit](https://www.python.org/downloads/windows/) versi 3.11, 3.12, atau 3.13. Buka **Terminal → New Terminal**. Untuk Python 3.13, jalankan perintah berikut di PowerShell.

```powershell
py -3.13 .\mulai.py
```

Untuk versi lain, ganti `-3.13` dengan `-3.12` atau `-3.11` sesuai hasil `py -0p`. Pilihan lain di Windows adalah mengeklik dua kali `Jalankan.bat`.

Saat pertama dijalankan, `mulai.py` membuat lingkungan virtual di `%LOCALAPPDATA%\CrossLightAI\env` dan memasang pustaka dari [requirements.txt](requirements.txt). Siapkan koneksi internet. Proyek menggunakan TensorFlow 2.20.0 untuk Python 3.13 dan TensorFlow 2.19.1 untuk Python 3.11 atau 3.12.

Buka [http://127.0.0.1:5000](http://127.0.0.1:5000) atau alamat yang tercetak di terminal. Biarkan terminal terbuka selama demo. Tekan **Ctrl+C** untuk menghentikan server. Gunakan Flask untuk menjalankan prediksi. Live Server hanya dapat menyajikan berkas statis.

<details>
<summary>macOS, Linux, dan instalasi manual</summary>

Di macOS atau Linux, jalankan perintah ini dari folder proyek. Peluncur menyiapkan lingkungan `.venv`.

```bash
python3 mulai.py
```

Jika sudah mengaktifkan lingkungan virtual sendiri, pasang dependensi dan jalankan Flask secara manual.

```bash
python -m pip install -r requirements.txt
python app.py
```

</details>

### Mencoba aplikasi

1. Klik **Coba contoh** atau **Unggah foto**. Gunakan JPG, PNG, atau WebP hingga 10 MiB dan 20 megapiksel. Panjang setiap sisi minimal 32 piksel. Foto mendatar dengan sinyal di bagian atas paling sesuai.
2. Pilih **CNN Fokus**. Buka **Area fokus**, **Input model**, lalu **Grad-CAM** untuk melihat hubungan antara foto asli, sembilan potongan, dan bagian mosaik yang disorot.
3. Klik **Bandingkan model** untuk melihat prediksi ketiga konfigurasi pada foto yang sama. Ikon unduh menyimpan ringkasan sebagai PNG.
4. Buka **Performa** dan klik sel matriks untuk memeriksa jumlah dan persentase prediksi. Pada **Beranda**, pengguna juga dapat mengganti suasana siang atau malam dan menjeda animasi pejalan kaki.

### Mengulang eksperimen di Google Colab

Unduh [CrossLight_AI_Colab.ipynb](CrossLight_AI_Colab.ipynb) dan unggah ke [Google Colab](https://colab.research.google.com/). Gunakan runtime baru dengan GPU jika tersedia, biarkan `DEMO_CEPAT = False`, lalu pilih **Runtime → Run all**. Notebook memuat tahapan pengambilan data, audit, prapemrosesan, pelatihan, evaluasi, dan ekspor.

Untuk memakai bobot baru, aktifkan `UNDUH_ZIP` pada tahap 7.5. Ganti `models/`, `results/`, `contoh/`, `metadata.json`, `labels.json`, dan `inferensi.py` dengan berkas dari satu ekspor yang sama. Mulai ulang server dan perbarui tabel hasil sesuai eksperimen baru.

## 3. Model Description

Eksperimen memakai **dua arsitektur dan tiga konfigurasi**. Kedua CNN memiliki 92.185 parameter, sehingga perbandingannya memperlihatkan pengaruh cara menyiapkan gambar, termasuk perbedaan resolusi masukan.

| Konfigurasi | Masukan RGB (lebar × tinggi) | Cara kerja |
|---|---|---|
| CNN panorama | 384 × 160 | Memperkecil bagian atas foto sambil mempertahankan konteks jalan. Konfigurasi ini menjadi acuan awal. |
| CNN Fokus | 96 × 144 | Memilih tiga area untuk setiap kelompok warna merah, hijau, dan terang atau kekuningan. Sembilan potongan berukuran 32 × 48 disusun menjadi mosaik 3 × 3. |
| MobileNetV2 | 384 × 160 | Menggunakan bobot awal ImageNet dengan pengali lebar 0,5. Model menggabungkan detail lokal dan konteks, lalu menjalani pelatihan kepala klasifikasi dan *fine-tuning*. |

![Perbandingan foto asli, panorama, serta sembilan bagian mosaik CNN Fokus](results/03_panorama_fokus.png)

Kedua CNN dilatih dari awal dengan lima lapisan konvolusi, normalisasi batch, ReLU, dan pooling. Hasil *global average pooling* dan *global max pooling* digabungkan sebelum lapisan padat, *dropout* 0,28, dan keluaran *softmax* lima kelas.

Pelatihan memakai Adam, *categorical cross-entropy*, dan ukuran batch 32. Pergeseran kecil hanya diterapkan pada data latih. Setiap mosaik tetap mewakili satu foto. Pembobotan berdasarkan frekuensi kelas membantu mengurangi dominasi kelas yang lebih sering muncul.

Model utama dipilih **sebelum pengujian** berdasarkan F1 makro validasi tertinggi. F1 makro memberi bobot yang sama kepada setiap kelas, termasuk kelas *tanpa sinyal* yang jumlahnya paling sedikit.

[Detail inferensi](MODEL.md) · Kurva pelatihan [CNN panorama](results/04_kurva_cnn.png), [CNN Fokus](results/05_kurva_fokus.png), dan [MobileNetV2](results/06_kurva_mobile.png)

## 4. Results and Analysis

**CNN Fokus** memperoleh F1 makro validasi tertinggi, yaitu **0,8676**. Pada 738 foto uji yang sama, model ini mengklasifikasikan **629 foto dengan benar** dan mencapai **akurasi 85,23%**.

| Konfigurasi | F1 makro validasi | Akurasi uji | Presisi makro uji | Recall makro uji | F1 makro uji | Benar |
|---|---:|---:|---:|---:|---:|---:|
| **CNN Fokus** | **0,8676** | **85,23%** | **0,8220** | **0,8223** | **0,8216** | **629** |
| CNN panorama | 0,6635 | 66,80% | 0,6520 | 0,6397 | 0,6431 | 493 |
| MobileNetV2 | 0,5364 | 51,36% | 0,5237 | 0,5035 | 0,5100 | 379 |

### Apa yang berubah saat menggunakan mosaik?

CNN Fokus menjawab **136 foto lebih banyak dengan benar** dibandingkan CNN panorama. Selisih akurasinya **18,43 poin persentase**. Hasil ini mendukung penggunaan potongan yang mempertahankan detail sinyal kecil pada dataset PTL. Pengaruh pemilihan area dan perubahan resolusi belum diuji secara terpisah.

Pada MobileNetV2, *fine-tuning* meningkatkan F1 makro validasi dari 0,5040 menjadi 0,5364. Dalam eksperimen ini, hasilnya masih di bawah kedua CNN khusus.

![Perbandingan F1 tiap kelas untuk ketiga konfigurasi](results/08_f1_kelas.png)

### Kapan model keliru?

- **Hijau + hitung mundur** paling mudah dikenali CNN Fokus. Model menjawab 134 dari 144 foto dengan benar dan mencapai F1 sebesar 0,9537.
- **Tanpa sinyal** memiliki F1 terendah, yaitu 0,6481. Hanya 35 dari 54 foto dikenali dengan benar.
- Kesalahan terbanyak terjadi ketika model memprediksi **merah** pada 17 dari 130 foto **hitung mundur saja**. Model juga salah mengenali 7 dari 225 foto merah sebagai hijau.

Pada [contoh hijau + hitung mundur](contoh/2_countdown_green.jpg), CNN Fokus memprediksi merah dengan skor 82,5%. MobileNetV2 mengenali kelas yang benar dengan skor 45,0%. Sinyal lain dalam foto mungkin ikut terpilih saat penyusunan mosaik. Grad-CAM membantu memeriksa area yang disorot, tetapi tidak membuktikan penyebab kesalahan. Skor *softmax* belum dikalibrasi sebagai peluang prediksi benar.

[Matriks konfusi](results/07_matriks_konfusi.png) · [Laporan CNN Fokus](results/laporan_fokus.csv) · [Contoh Grad-CAM](results/10_gradcam.png) · [Prediksi per foto](results/prediksi_fokus.csv)

> **Batas penggunaan**  
> Prototipe ini hanya untuk demonstrasi akademik. Data berasal dari Shanghai dan performa di Indonesia belum diuji. Model mengenali jenis sinyal tanpa membaca sisa detik. Animasi berjalan dan hitung mundur pada beranda merupakan simulasi. Jangan gunakan hasil prediksi untuk memutuskan kapan menyeberang.

## 5. Live Demo Link

**Demo daring belum tersedia.**

<!-- Setelah aplikasi berhasil diakses tanpa login, ganti baris status di atas dengan tautan Markdown ke URL publik aplikasi. -->

Lihat [panduan deployment](DEPLOY.md) untuk menjalankan aplikasi di server publik. Untuk pratinjau tanpa instalasi, unduh [demo HTML](CrossLight_AI_Demo.html) lalu buka di peramban. Pratinjau ini terbatas pada lima contoh dengan hasil yang sudah dihitung. Fitur unggah foto baru memerlukan aplikasi Flask.

Pada versi lokal, foto diproses di komputer pengguna. Pada versi daring, foto dikirim ke server untuk dianalisis. Gunakan gambar tanpa informasi pribadi.

---

<details>
<summary>Struktur proyek dan pengujian</summary>

| Lokasi | Fungsi |
|---|---|
| `app.py` dan `inferensi.py` | Rute Flask, validasi gambar, prapemrosesan, klasifikasi, dan Grad-CAM |
| `models/`, `metadata.json`, `labels.json` | Bobot Keras, konfigurasi, dan urutan kelas |
| `contoh/` dan `results/` | Foto contoh, audit, grafik, matriks, dan hasil eksperimen |
| `templates/` dan `static/styles.css` | Halaman, ikon, dan tampilan responsif |
| `static/js/city.js` dan `static/js/walkers.js` | Animasi kota, lampu, dan pejalan kaki |
| `static/js/studio.js` | Unggahan, perbandingan model, metrik, dan unduhan PNG |
| `Dockerfile` | Menjalankan Flask melalui Gunicorn di server |
| `tests/` | Pengujian halaman, validasi data, matriks, dan 15 pasangan foto–model |

Setelah instalasi otomatis di Windows, jalankan pengujian dari folder proyek melalui PowerShell.

```powershell
& "$env:LOCALAPPDATA\CrossLightAI\env\Scripts\python.exe" -m unittest discover -s tests -v
```

Untuk macOS dan Linux dengan lingkungan otomatis, gunakan `.venv/bin/python -m unittest discover -s tests -v`.

</details>
