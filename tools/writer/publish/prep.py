"""裝好畫圖需要的套件和字型。用法：python3 prep.py"""
import glob, io, json, os, shutil, subprocess, sys, tarfile, urllib.request
from concurrent.futures import ThreadPoolExecutor

def fonts():
    d = os.path.expanduser('~/.fonts')
    if glob.glob(d + '/NotoSansTC_*.ttf'): return '字型已經有了'
    meta = json.load(urllib.request.urlopen('https://registry.npmjs.org/@expo-google-fonts/noto-sans-tc/latest', timeout=30))
    raw = urllib.request.urlopen(meta['dist']['tarball'], timeout=100).read()
    os.makedirs(d, exist_ok=True)
    with tarfile.open(fileobj=io.BytesIO(raw)) as t:
        for m in t.getmembers():
            n = os.path.basename(m.name)
            if m.isfile() and n in ('NotoSansTC_400Regular.ttf', 'NotoSansTC_500Medium.ttf', 'NotoSansTC_700Bold.ttf'):
                with t.extractfile(m) as src, open(f'{d}/{n}', 'wb') as out: shutil.copyfileobj(src, out)
    subprocess.run(['fc-cache', '-f'], check=False)
    return f"字型 {len(glob.glob(d + '/NotoSansTC_*.ttf'))} 個"

def pips():
    r = subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', 'mitsuba', 'oidn', 'tbb', 'pillow', 'numpy'], capture_output=True, text=True)
    return '套件裝好了' if r.returncode == 0 else '套件失敗：' + r.stderr[-300:]

with ThreadPoolExecutor(2) as ex:
    for f in [ex.submit(fonts), ex.submit(pips)]: print(f.result())
