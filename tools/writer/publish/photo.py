"""用 Grok（xAI）生成真人感照片。金鑰由環境的網路代理自動帶入 api.x.ai，程式裡不放，也不要去找。

    python3 photo.py W/out/xxx.jpg "英文描述"          橫幅 16:9，存成 1920 寬的 JPEG
    python3 photo.py W/out/xxx.jpg "英文描述" --ratio 4:3

一次只生一張，按張計費，不要大量試做。成功印「好：檔案 寬x高」；連不上或沒有金鑰印「不能用：原因」並以代碼 3 結束，這時改用 scene.py／draw.py。
"""
import base64, io, json, os, sys, urllib.error, urllib.request as R
from PIL import Image
API, MODEL = os.environ.get('XAI_API', 'https://api.x.ai') + '/v1/images/generations', 'grok-imagine-image-2.0'
RULES = ' Photorealistic photograph, natural skin texture, realistic lighting. All people are fictional adults, not resembling any real or famous person. No text, no letters, no logos, no brand names, no watermark.'
def no(m): print('不能用：' + m); sys.exit(3)

def make(out, prompt, ratio='16:9'):
    body = {'model': MODEL, 'prompt': prompt.strip() + RULES, 'n': 1, 'aspect_ratio': ratio, 'response_format': 'b64_json'}
    try:
        with R.urlopen(R.Request(API, data=json.dumps(body).encode(), headers={'Content-Type': 'application/json', 'User-Agent': 'Mozilla/5.0 dcfs-writer'}), timeout=100) as r: d = json.load(r)
    except urllib.error.HTTPError as e:
        t = e.read()[:200].decode('utf8', 'replace'); no({400: '描述或參數不被接受', 401: '環境裡還沒有 Grok 金鑰', 402: 'Grok 額度不足', 403: '金鑰沒有權限或額度不足', 429: '太頻繁或額度用完'}.get(e.code, f'Grok 回應 {e.code}') + '｜' + ' '.join(t.split()))
    except OSError as e: no(f'連不到 api.x.ai（{e}）')
    b = ((d.get('data') or [{}])[0]).get('b64_json') or no('回應裡沒有圖片')
    m = Image.open(io.BytesIO(base64.b64decode(b))).convert('RGB')
    if m.width > 1920: m = m.resize((1920, round(m.height * 1920 / m.width)), Image.LANCZOS)
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    for q in (88, 82, 75, 65):   # wp.py 上限 1.5MB
        m.save(out, 'JPEG', quality=q, optimize=True, progressive=True)
        if os.path.getsize(out) < 900_000: break
    print(f'好：{out} {m.width}x{m.height} {os.path.getsize(out) // 1024}KB')

if __name__ == '__main__':
    a = sys.argv[1:]; ratio = '16:9'
    if '--ratio' in a: i = a.index('--ratio'); ratio = a[i + 1]; del a[i:i + 2]
    if len(a) != 2 or not a[0].endswith('.jpg'): print(__doc__); sys.exit(1)
    make(a[0], a[1], ratio)
