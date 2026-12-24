"""影製所 WordPress 上稿。帳號密碼由環境的網路代理自動帶入，程式裡不放，也不要去找。

    python3 wp.py save W       上傳圖片並建立或更新「草稿」，結果寫進 W/result.json
    python3 wp.py publish W    把草稿公開（只有 Jeremy 按了「公開」才執行）
    python3 wp.py check 網址    檢查公開頁

W 是工作資料夾，W/pub.json 是寫稿台 pub 集合裡這篇的資料（第一次上稿可以沒有）。
"""
import glob, hashlib, html, json, os, re, subprocess, sys, urllib.error, urllib.request as R
from concurrent.futures import ThreadPoolExecutor
SITE = 'https://dcfilmschool.com'; API = SITE + '/wp-json/wp/v2/'; UA = {'User-Agent': 'Mozilla/5.0 dcfs-writer'}; HERE = os.path.dirname(os.path.abspath(__file__))
KEEP = {}
def rows(M): return [{'name': k, **v} for k, v in M.items()]   # 存成清單，寫回資料庫時才會整份換掉
def stop(m):
    if KEEP.get('W'): dump(KEEP['W'] + '/result.json', {'media': rows(KEEP['M'])})   # 失敗也留下已上傳的圖，下次不用重傳
    print('停止：' + m); sys.exit(1)
def call(p, d=None, h={}, m=None):
    raw = d if isinstance(d, (bytes, type(None))) else json.dumps(d).encode()
    try:
        with R.urlopen(R.Request(API + p, data=raw, method=m, headers={**UA, 'Content-Type': 'application/json', **h}), timeout=60) as r: return json.load(r)
    except urllib.error.HTTPError as e:
        t = e.read()[:300].decode('utf8', 'replace'); stop({401: 'WordPress 不接受登入，請 Jeremy 檢查環境設定裡的「影製所 WordPress 上稿」密碼。', 403: 'WordPress 帳號沒有權限。'}.get(e.code, f'WordPress 回應 {e.code}') + f'（{p.split("?")[0]}：{t}）')
def load(f, d=None): return json.load(open(f)) if os.path.exists(f) else d
def dump(f, x):
    with open(f, 'w') as o: json.dump(x, o, ensure_ascii=False)
sha = lambda b: hashlib.sha256(b if isinstance(b, bytes) else b.strip().encode()).hexdigest()
def remove(x):
    try: R.urlopen(R.Request(f'{API}media/{x}?force=true', headers=UA, method='DELETE'), timeout=60).close()
    except urllib.error.HTTPError as e: print('舊圖沒刪掉', x, e.code)
def pub(W): p = load(W + '/pub.json', {}) or {}; return p.get('data', p)

def save(W):
    old = pub(W); post = load(W + '/post.json') or stop('先跑 build.cjs'); M = load(W + '/media.json') or {m['name']: {k: v for k, v in m.items() if k != 'name'} for m in old.get('media') or []}; drop = []; KEEP.update(W=W, M=M)
    cats = {html.unescape(c['name']): c['id'] for c in call('categories?per_page=100&_fields=id,name')}
    if post['cat'] not in cats: stop(f"網站上沒有「{post['cat']}」這個分類")
    pid = old.get('postId')
    if pid:
        g = call(f'posts/{pid}?context=edit&_fields=status,content')
        if g['status'] == 'publish': stop('這篇已經公開，不會再覆蓋。')
        if g['status'] == 'trash': pid = None
        elif old.get('hash') and sha(g['content']['raw']) != old['hash']: stop('Jeremy 在 WordPress 改過這篇草稿，沒有覆蓋。請直接在 WordPress 繼續改。')
    clash = [x['id'] for x in call(f"posts?slug={post['slug']}&status=any&context=edit&_fields=id") if x['id'] != pid]
    if clash: stop(f"網址代稱 {post['slug']} 已經被文章 {clash[0]} 使用，請換一個。")
    for i in post['images']:
        n = i['name']; have = M.get(n)
        if i.get('keep') and have: continue
        b = open(f"{W}/{i['file']}", 'rb').read(); ext = i['file'].rsplit('.', 1)[1].lower()
        if have and have.get('sha') == sha(b): continue
        if len(b) > 1_500_000: stop(f'{n} 超過 1.5MB，先壓縮')
        r = call('media', b, {'Content-Type': 'image/png' if ext == 'png' else 'image/jpeg', 'Content-Disposition': f'attachment; filename="{n}.{ext}"'})
        if have: drop.append(have['id'])
        M[n] = {'id': r['id'], 'url': r['source_url'], 'sha': sha(b)}; dump(W + '/media.json', M); call(f"media/{r['id']}", {'alt_text': i['alt']}); print('圖', r['id'], n)
    dump(W + '/media.json', M); r = subprocess.run(['node', HERE + '/build.cjs', W], capture_output=True, text=True); print((r.stdout + r.stderr).strip()); post = load(W + '/post.json')
    if r.returncode or '"local:' in post['content']: stop('內容裡還有沒上傳的圖')
    d = {k: post[k] for k in ('title', 'slug', 'excerpt', 'content')}; d.update(categories=[cats[post['cat']]], featured_media=M[post['cover']]['id'], status='draft')
    pid = call('posts' + (f'/{pid}' if pid else ''), d)['id']; g = call(f'posts/{pid}?context=edit')
    if g['content']['raw'].strip() != post['content'].strip(): print('注意：WordPress 存下來的內容和送出的不同，請比對')
    open(W + '/rendered.html', 'w').write(g['content']['rendered'])
    names = {i['name'] for i in post['images']}; used = {k: v for k, v in M.items() if k in names}
    for x in drop + [v['id'] for k, v in M.items() if k not in names]: remove(x)   # 只刪這套工具為這篇傳過、已經不用的圖
    res = dict(postId=pid, previewUrl=f'{SITE}/?p={pid}&preview=true', editUrl=f'{SITE}/wp-admin/post.php?post={pid}&action=edit', hash=sha(g['content']['raw']), media=rows(used), plan=json.dumps(load(W + '/plan.json'), ensure_ascii=False)); dump(W + '/result.json', res)
    links = sorted({html.unescape(u) for u in re.findall(r'href="(https?://[^"]+)"', post['content'])}); bad = [x for x in status([u for u in links if re.search(r'//(www\.)?(dcfilmschool\.com|dcfilms\.tv)', u)]) if x[0] != 200]
    print('草稿', pid, g['status'], g['slug'], '分類', post['cat'], '｜站內與 DC Films 連結有問題：', bad or '無', '｜外部連結', len(links), '個含站內')

def status(urls):
    def one(u):
        try:
            with R.urlopen(R.Request(u, headers=UA), timeout=25) as r: return r.status, u
        except Exception as e: return getattr(e, 'code', str(e)[:60]), u
    with ThreadPoolExecutor(6) as ex: return list(ex.map(one, urls))

def publish(W, to='publish'):
    p = pub(W); pid = p.get('postId') or stop('找不到草稿，請先一鍵上稿。'); g = call(f'posts/{pid}?context=edit&_fields=status,link')
    if g['status'] not in ('draft', 'publish', 'private'): stop(f"文章目前的狀態是 {g['status']}，沒有公開。")
    if g['status'] == 'draft': g = call(f'posts/{pid}', {'status': to})   # 只改狀態，Jeremy 在後台改過的內容會保留
    dump(W + '/result.json', {'postId': pid, 'liveUrl': g['link']}); print(g['status'], g['link'])

def check(u):
    try:
        with R.urlopen(R.Request(u, headers=UA), timeout=40) as r: code, t = r.status, r.read().decode('utf8', 'replace')
    except urllib.error.HTTPError as e: stop(f'公開頁打不開，回應 {e.code}')
    one = lambda p: (re.findall(p, t, re.S) or ['無'])[0]; b = t[t.find('dcfs-post'):]; b = re.sub(r'<noscript>.*?</noscript>', '', b[:b.find('</style>')], flags=re.S); im = re.findall(r'<img[^>]*>', b)
    files = sorted(set(re.findall(SITE + r'/wp-content/uploads/[^"\s,]+?\.(?:png|jpg)', b))); own = sorted({html.unescape(x) for x in re.findall(r'href="(https?://[^"]+)"', b) if re.search(r'//(www\.)?(dcfilmschool\.com|dcfilms\.tv)', x)})
    print(code, '｜標題', one(r'<title>(.*?)</title>'), '｜摘要', len(one(r'<meta name="description" content="([^"]*)"')), '字｜canonical', one(r'rel="canonical" href="([^"]*)"') == u, '｜分享圖', one(r'property="og:image" content="([^"]*)"')[-60:], '｜noindex', 'noindex' in one(r'<meta name=.robots. content=.([^"\']*)'), '｜h1', len(re.findall('<h1', t)), '｜內文圖', len(im), '缺替代文字', sum('alt=""' in i or 'alt=' not in i for i in im), '｜連結和圖片失敗', [x for x in status(own + files) if x[0] != 200] or '無', '｜在網站地圖', u in R.urlopen(R.Request(SITE + '/wp-sitemap-posts-post-1.xml', headers=UA), timeout=30).read().decode())

if __name__ == '__main__':
    if len(sys.argv) < 3 or sys.argv[1] not in ('save', 'publish', 'check'): sys.exit(__doc__)
    {'save': save, 'check': check, 'publish': publish}[sys.argv[1]](sys.argv[2].rstrip('/') if sys.argv[1] != 'check' else sys.argv[2], *sys.argv[3:4])
