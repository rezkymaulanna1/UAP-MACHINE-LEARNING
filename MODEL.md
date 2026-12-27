# CrossLight AI
## Klasifikasi lima status lampu penyeberangan pejalan kaki dengan CNN dan MobileNetV2

**Satu foto, lima isyarat.** Prototipe akademik untuk analisis gambar. Jangan mengandalkannya untuk memutuskan kapan menyeberang.

Model terpilih ialah CNN Fokus dengan F1 makro validasi 0.8676.
Dari 738 foto uji, 629 terklasifikasi benar. Akurasi 85.23% dan F1 makro 0.8216.

## Menggunakan model

Ekstrak ZIP dan gunakan Python 3.11 atau 3.12 dalam lingkungan virtual. Jalankan `python -m pip install -r requirements.txt`.
Simpan kode berikut dalam berkas Python di folder yang juga berisi inferensi.py.

```python
from pathlib import Path
from inferensi import INFO, buka_foto, muat_model, prediksi_foto, gradcam

k = INFO['pilihan']
model = muat_model(k)
foto = buka_foto(Path('contoh/2_countdown_green.jpg').read_bytes())
hasil = prediksi_foto(foto, model, k)
print(hasil)
masukan, overlay, peta = gradcam(foto, model, k, hasil['id'])
```

## Cara kerja

- Folder models berisi tiga berkas Keras. Dua arsitektur dibandingkan, CNN khusus dengan dua tipe masukan dan MobileNetV2 dengan fitur lokal serta konteks.
- Kirim foto RGB biasa melalui inferensi.py. Normalisasi sudah ada di setiap model. Jangan membagi nilai piksel dengan 255 lagi.
- CNN panorama dan MobileNetV2 menerima pita atas 384 × 160 piksel. CNN Fokus menerima mosaik 96 × 144 piksel dari sembilan area kontras. Urutan dimensi tensor adalah tinggi, lebar, kanal.
- Skor adalah softmax lima kelas. Skor tinggi tetap bisa keliru dan belum dikalibrasi. Grad-CAM menyoroti respons kelas pada masukan, termasuk mosaik jika dipilih. Pada MobileNetV2, peta hanya menjelaskan cabang detail.
- metadata.json memuat konfigurasi, labels.json memetakan indeks, dan results memuat log pelatihan, audit data, grafik, metrik, serta prediksi per foto. Contoh berasal dari bagian uji dan hanya untuk demonstrasi.
- Bandingkan hasil model menggunakan pembagian yang sama. Model utama dipilih berdasarkan F1 makro validasi, sebelum pengujian. Perangkat dan versi pustaka dapat memengaruhi hasil.

## Sumber

Data [PTL ImVisible](https://github.com/samuelyu2002/ImVisible), Samuel Yu dan rekan, 2019. Metadata [PTL Crossing Check](https://huggingface.co/datasets/ngqtrung/ptl-crossing-check).
Lihat LICENSE_ImVisible.txt serta contoh/sumber.json. Publikasi [LytNet](https://arxiv.org/abs/1907.09706) dan [LytNet V2](https://arxiv.org/abs/1909.09598).
Semua foto berasal dari Shanghai. Kinerja pada kondisi lalu lintas di Indonesia belum dinilai.
