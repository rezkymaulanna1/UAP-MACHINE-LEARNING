### Hasil yang perlu dijelaskan saat demo

- **CNN Fokus** terpilih dengan F1 makro validasi **0.8676**. Pada 738 foto uji, 629 foto terklasifikasi benar. Akurasinya **85.23%** dan F1 makronya **0.8216**.
- Pada arsitektur CNN yang sama, selisih F1 validasi antara mosaik dan panorama adalah **+0.2041**. Ini membandingkan dua cara menyiapkan piksel, termasuk perbedaan resolusi masukan.
- Kelas dengan F1 tertinggi ialah **Hijau + hitung mundur** (0.954). Kelas dengan F1 terendah ialah **Tanpa sinyal** (0.648). Kesalahan terbanyak terjadi saat **Hitung mundur saja** diprediksi sebagai **Merah** (17 dari 130 foto kelas tersebut).
- F1 validasi kepala MobileNetV2 mencapai **0.5040** dan fase fine-tuning mencapai **0.5364**. Bobot dari fase dengan nilai lebih tinggi disimpan.
- Model menyimpulkan satu label untuk seluruh foto. Pantulan cahaya dan papan iklan bisa masuk ke mosaik. Uji lapangan terpisah diperlukan untuk gambar dari kota, kamera, atau waktu pengambilan lain.