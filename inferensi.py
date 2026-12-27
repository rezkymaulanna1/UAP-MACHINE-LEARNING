from io import BytesIO
from pathlib import Path
import json
import numpy as np
import cv2
from PIL import Image, ImageOps
import tensorflow as tf
from tensorflow import keras

ROOT = Path(__file__).resolve().parent
INFO = json.loads((ROOT / 'metadata.json').read_text(encoding='utf-8'))
LABEL = INFO['label']
W,H = 384,160
cv2.setNumThreads(1)

def muat_model(k=None):
    k = k or INFO['pilihan']
    return keras.models.load_model(ROOT / INFO['model'][k],compile=False)

def potong_rgb(gambar):
    """Fokus tetap ke pita atas foto. Lebar utuh, tinggi mengikuti rasio W:H."""
    img = ImageOps.exif_transpose(gambar).convert('RGB')
    w, h = img.size
    batas = max(1, min(h, round(w * H / W)))
    return img.crop((0, 0, w, batas)).resize((W,H), Image.Resampling.BILINEAR)

def mosaik_rgb(gambar, koordinat=False):
    """Cari 9 daerah kontras dalam pita atas tanpa label atau koordinat anotasi."""
    foto = ImageOps.exif_transpose(gambar).convert('RGB')
    w,h = foto.size
    foto = foto.crop((0,0,w,max(1,min(h,round(w*160/384))))).resize((876,365),Image.Resampling.BILINEAR)
    rgb = np.asarray(foto)
    r,g,b = cv2.split(rgb.astype('float32'))
    terang = cv2.max(r,cv2.max(g,b))
    # LED sering berada pada panel gelap. Bandingkan pusat kecil dan sekelilingnya.
    dasar = cv2.blur(terang,(17,17))
    kontras = cv2.max(terang-dasar,0) * cv2.max(225-dasar,0) / 250
    merah = cv2.max(r-0.60*g-0.40*b,0)
    hijau = cv2.max(g-0.75*r-0.25*b,0)
    putih = cv2.min(r,cv2.min(g,b))
    # Tiga calon per kelompok. Jarak minimum membatasi pemilihan titik berdekatan.
    baris, kotak = [], []
    for warna in (merah, hijau, putih*0.55+cv2.max(cv2.min(r,g)-b,0)):
        peta = cv2.blur(warna*kontras,(3,3))
        kolom = []
        for j in range(3):
            _,_,_,(x0,y0) = cv2.minMaxLoc(peta)
            x,y = min(max(x0,16),860), min(max(y0,24),341)
            kolom.append(rgb[y-24:y+24,x-16:x+16])
            kotak.append((x-16,y-24,32,48))
            cv2.circle(peta,(x0,y0),22,-1,-1)
        baris.append(np.concatenate(kolom,axis=1))
    hasil = np.concatenate(baris, axis=0)
    return (hasil,kotak) if koordinat else hasil

def buka_foto(biner):
    if not biner or len(biner)>10*1024**2:
        raise ValueError('Pilih satu foto hingga 10 MiB.')
    with Image.open(BytesIO(biner)) as img:
        if img.format not in ('JPEG','PNG','WEBP') or img.width*img.height>20000000:
            raise ValueError('Gunakan JPG, PNG, atau WebP hingga 20 megapiksel.')
        if min(img.size)<32:
            raise ValueError('Sisi terpendek gambar perlu berukuran setidaknya 32 piksel.')
        img.load()
        return ImageOps.exif_transpose(img).convert('RGB')

def siapkan_foto(foto,k):
    return mosaik_rgb(foto) if k=='fokus' else np.asarray(potong_rgb(foto))

def prediksi_foto(foto,net,k):
    data = siapkan_foto(foto,k)
    p = net(tf.convert_to_tensor(data[None],dtype=tf.float32),training=False).numpy()[0]
    return {'id':int(p.argmax()),'kelas':LABEL[int(p.argmax())],
            'skor':float(p.max()),'probabilitas':p.tolist()}

def gradcam(foto,net,k,kelas):
    # Ambil gradien logit kelas terhadap fitur spasial model.
    data = siapkan_foto(foto,k)
    x = tf.convert_to_tensor(data[None],dtype=tf.float32)
    if k=='mobile':
        x = net.get_layer('awal_mobilenet')(net.get_layer('skala_mobilenet')(x),training=False)
        bagian = net.get_layer('kepala_mobile')
        keluaran = bagian.get_layer('mobile_skor')
        get_map = keras.Model(bagian.inputs,[bagian.get_layer('peta_mobile').output,keluaran.input])
    else:
        keluaran = net.get_layer('cnn_skor')
        get_map = keras.Model(net.inputs[0],[net.get_layer('peta_cnn').output,keluaran.input])
    with tf.GradientTape() as tape:
        tape.watch(x)
        fitur, v = get_map(x,training=False)
        logits = tf.linalg.matmul(v,keluaran.kernel)+keluaran.bias
        tujuan = logits[:,int(kelas)]
    grad = tape.gradient(tujuan,fitur)
    w = tf.reduce_mean(grad,axis=(1,2),keepdims=True)
    peta = tf.nn.relu(tf.reduce_sum(fitur*w,axis=-1))[0]
    peta = tf.math.divide_no_nan(peta,tf.reduce_max(peta)).numpy()
    peta = cv2.resize(peta,(data.shape[1],data.shape[0]),interpolation=cv2.INTER_LINEAR)
    warna = cv2.applyColorMap(np.uint8(255*peta),cv2.COLORMAP_TURBO)[:,:,::-1]
    alpha = (0.62*peta)[...,None]
    overlay = np.clip((1-alpha)*data+alpha*warna,0,255).astype('uint8')
    return data,overlay,peta
