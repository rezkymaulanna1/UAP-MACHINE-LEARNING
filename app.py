"""CrossLight AI untuk pemakaian lokal melalui Flask."""
import os
os.environ.setdefault('TF_CPP_MIN_LOG_LEVEL', '2')
import base64
import csv
from functools import lru_cache
from io import BytesIO
import json
from threading import Lock
from flask import Flask, Response, render_template, request, jsonify, send_from_directory, abort
from PIL import Image
from inferensi import ROOT, INFO, muat_model, prediksi_foto, buka_foto, gradcam, mosaik_rgb

app = Flask(__name__)
app.config['MAX_CONTENT_LENGTH'] = 11 * 1024**2
contoh = json.loads((ROOT/'contoh'/'sumber.json').read_text(encoding='utf-8'))
metrik = json.loads((ROOT/'results'/'metrik.json').read_text(encoding='utf-8'))
kunci = Lock()
ambil_net = lru_cache(maxsize=3)(muat_model)

def matriks(k):
    with (ROOT/'results'/f'matriks_{k}.csv').open(encoding='utf-8-sig',newline='') as f:
        baris = list(csv.reader(f))
    assert baris[0][1:] == INFO['label']
    assert [r[0] for r in baris[1:]] == INFO['label']
    isi = [list(map(int,r[1:])) for r in baris[1:]]
    assert sum(map(sum,isi)) == INFO['data']['test']
    assert sum(isi[i][i] for i in range(5)) == metrik[k]['benar']
    return isi

def konfigurasi():
    return dict(info=INFO, contoh=contoh, metrik=metrik,
                matriks={k:matriks(k) for k in INFO['model']}, demo=False)

def png(arr):
    with BytesIO() as buf:
        Image.fromarray(arr).save(buf, format='PNG')
        return 'data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode('ascii')

@app.get('/')
def beranda():
    return render_template('index.html', konfigurasi=konfigurasi())

@app.get('/contoh/<int:i>')
def foto_contoh(i):
    if i >= len(contoh):
        abort(404)
    return send_from_directory(ROOT/'contoh',contoh[i]['file'],mimetype='image/jpeg')

@app.get('/api/metrics')
def metrics():
    return jsonify(metrik)

@app.errorhandler(413)
def besar(_):
    return jsonify(error='Ukuran unggahan terlalu besar. Batas foto 10 MiB.'),413

def analisis(foto,k):
    with kunci:
        net = ambil_net(k)
        hasil = prediksi_foto(foto,net,k)
        data,overlay,peta = gradcam(foto,net,k,hasil['id'])
    boxes=mosaik_rgb(foto,koordinat=True)[1] if k=='fokus' else []
    return dict(**hasil, model=k, masukan=png(data), gradcam=png(overlay),
                aktif=bool(peta.max()>0),kotak=boxes,peringatan=INFO['peringatan'])

@app.post('/api/predict')
def proses():
    k = request.form.get('model',INFO['pilihan'])
    if k not in INFO['model']:
        return jsonify(error='Model tidak tersedia.'),400
    if 'foto' not in request.files:
        return jsonify(error='Pilih satu foto yang akan dianalisis.'),400
    try:
        foto = buka_foto(request.files['foto'].read(10*1024**2+1))
    except (ValueError,OSError,Image.DecompressionBombError,SyntaxError) as e:
        pesan = str(e) if isinstance(e,ValueError) else 'Foto tidak terbaca. Pilih JPG, PNG atau WebP.'
        return jsonify(error=pesan),400
    return jsonify(analisis(foto,k))

@app.after_request
def header(response: Response):
    if request.path.startswith('/api/'):
        response.headers['Cache-Control']='no-store'
    response.headers['X-Content-Type-Options']='nosniff'
    return response

if __name__=='__main__':
    print('Buka http://127.0.0.1:5000 di peramban.')
    app.run(host='127.0.0.1',port=5000,debug=False)
