"""Jalankan dengan python -m unittest discover -s tests."""
import csv
from io import BytesIO
import unittest
import numpy as np
from app import app, INFO, contoh, konfigurasi, ROOT

class TestCrossLight(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        app.testing=True
        cls.client=app.test_client()

    def test_halaman(self):
        response=self.client.get('/')
        self.assertEqual(response.status_code,200)
        self.assertIn('lima isyarat',response.get_data(as_text=True))
        self.assertEqual(konfigurasi()['info']['pilihan'],INFO['pilihan'])
        for k,m in konfigurasi()['matriks'].items():
            self.assertEqual(sum(map(sum,m)),INFO['data']['test'])
            self.assertEqual(sum(m[i][i] for i in range(5)),konfigurasi()['metrik'][k]['benar'])

    def test_masukan_salah(self):
        api='/api/predict'
        self.assertEqual(self.client.post(api).status_code,400)
        self.assertEqual(self.client.post(api,data={'model':'tidak-ada'}).status_code,400)
        self.assertEqual(self.client.post(api,data={'foto':(BytesIO(b'abc'),'rusak.jpg')}).status_code,400)
        self.assertEqual(self.client.get('/contoh/30').status_code,404)

    def test_prediksi_colab(self):
        for k in INFO['model']:
            with (ROOT/'results'/f'prediksi_{k}.csv').open(encoding='utf-8-sig') as f:
                hasil={row['file_name']:row for row in csv.DictReader(f)}
            for sumber in contoh:
                with self.subTest(model=k, gambar=sumber['file']):
                    data=(ROOT/'contoh'/sumber['file']).read_bytes()
                    r=self.client.post('/api/predict',data={'model':k,'foto':(BytesIO(data),'uji.jpg')})
                    self.assertEqual(r.status_code,200)
                    d=r.get_json()
                    self.assertTrue(d['gradcam'].startswith('data:image/png;base64,'))
                    self.assertEqual(len(d['kotak']),9 if k=='fokus' else 0)
                    row=hasil[sumber['asal']]
                    target=[float(row[name]) for name in INFO['kode']]
                    np.testing.assert_allclose(d['probabilitas'],target,atol=1e-4)
                    self.assertEqual(d['kelas'],row['prediksi'])

if __name__=='__main__':
    unittest.main()
