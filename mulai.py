"""Siapkan lingkungan lokal, lalu buka CrossLight AI di peramban."""
from pathlib import Path
import os
import shutil
import subprocess
import sys
import webbrowser

ROOT = Path(__file__).resolve().parent
# Folder pendek untuk TensorFlow pada Windows, termasuk nama pengguna dengan spasi.
if os.name == 'nt' and os.environ.get('LOCALAPPDATA'):
    ENV = Path(os.environ['LOCALAPPDATA']) / 'CrossLightAI' / 'env'
else:
    ENV = ROOT / '.venv'
PY = ENV / ('Scripts/python.exe' if os.name == 'nt' else 'bin/python')
LIBS = ROOT / 'requirements.txt'
READY = ENV / '.crosslight-dependencies'

def compatible(command):
    try:
        proc = subprocess.run([*command, '-c',
            "import struct,sys;sys.exit(0 if sys.version_info[:2] in [(3,11),(3,12),(3,13)] and struct.calcsize('P')==8 else 1)"],
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=15)
        return proc.returncode == 0
    except (OSError, subprocess.TimeoutExpired):
        return False

def python_installation():
    candidates = [[sys.executable]]
    if os.name == 'nt' and shutil.which('py'):
        candidates += [['py','-3.13'],['py','-3.12'],['py','-3.11']]
    candidates.extend([[x] for x in ['python3.13','python3.12','python3.11'] if shutil.which(x)])
    for command in candidates:
        if compatible(command):
            return command
    raise SystemExit('Pasang Python 3.13, 3.12, atau 3.11 versi 64-bit, lalu buka kembali terminal.')

def prepare():
    if not PY.exists():
        print('Membuat lingkungan Python di', ENV, flush=True)
        subprocess.run([*python_installation(),'-m','venv',str(ENV)],check=True)
    if not compatible([str(PY)]):
        raise SystemExit(f'Python di {ENV} tidak sesuai. Pindahkan folder tersebut lalu jalankan kembali.')
    version = subprocess.check_output([str(PY), '-c', 'import sys; print(sys.version.split()[0])'], text=True).strip()
    print(f'Python {version} siap. Lokasi lingkungan {ENV}', flush=True)
    identitas = version.encode() + b'\n' + LIBS.read_bytes()
    if not READY.exists() or READY.read_bytes() != identitas:
        print('Memasang pustaka lokal. Siapkan internet untuk instalasi awal TensorFlow.',flush=True)
        subprocess.run([str(PY),'-m','pip','install','--disable-pip-version-check','-r',str(LIBS)],check=True)
        READY.write_bytes(identitas)

def serve(open_browser=True):
    print('Menyiapkan model lokal ...',flush=True)
    from app import app
    from werkzeug.serving import make_server
    try:
        server=make_server('127.0.0.1',5000,app,threaded=True)
    except (OSError,SystemExit):
        server=make_server('127.0.0.1',0,app,threaded=True)
    address='http://127.0.0.1:'+str(server.server_port)
    print('CrossLight AI siap dibuka di '+address+'\nUntuk berhenti, tekan Ctrl+C.',flush=True)
    if open_browser:
        try:
            webbrowser.open(address)
        except webbrowser.Error:
            print('Buka alamat tersebut secara manual di browser.')
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()

if __name__=='__main__':
    os.chdir(ROOT)
    try:
        if '--langsung' in sys.argv:
            serve('--tanpa-browser' not in sys.argv)
        else:
            prepare()
            args=[str(PY),str(ROOT/'mulai.py'),'--langsung']
            if '--tanpa-browser' in sys.argv:
                args.append('--tanpa-browser')
            raise SystemExit(subprocess.call(args))
    except subprocess.CalledProcessError as e:
        print('Persiapan gagal. Cek pesan pip di atas, versi Python dan koneksi internet.')
        raise SystemExit(e.returncode)
    except KeyboardInterrupt:
        pass
