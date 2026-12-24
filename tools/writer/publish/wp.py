"""影製所 WordPress 上稿。帳號密碼由環境的網路代理自動帶入，程式裡不放，也不要去找。

    python3 wp.py save W       上傳圖片並建立或更新「草稿」，結果寫進 W/result.json
    python3 wp.py publish W    把草稿公開（只有 Jeremy 按了「公開」才執行）。社群同步有開時，第一次公開會送貼文
                               --skip-social 這次不同步   --dry-social 文章照樣公開，貼文只印出來不送
    python3 wp.py social W     只印出要給 Pabbly 的內容，不公開也不送出。加 --send 才送（文章要已經公開，而且沒送過）
    python3 wp.py check 網址    檢查公開頁

W 是工作資料夾，W/pub.json 是寫稿台 pub 集合裡這篇的資料（第一次上稿可以沒有）。
社群同步的設定在 W/social.json：{"mode":"live|dry|off","hook":"Pabbly webhook 網址"}，沒有這個檔案就是關閉。
webhook 網址等於發文的鑰匙，這個 repo 是公開的，所以不要寫進程式、記錄或回報。
"""
import glob, hashlib, html, json, os, re, subprocess, sys, time, urllib.error, urllib.request as R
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
    if (load(W + '/social.json') or {}).get('mode') in ('live', 'dry') and (old.get('social') or {}).get('state') not in GONE: res['social'] = sync(W, pid, 'preview'); dump(W + '/result.json', res)
    links = sorted({html.unescape(u) for u in re.findall(r'href="(https?://[^"]+)"', post['content'])}); bad = [x for x in status([u for u in links if re.search(r'//(www\.)?(dcfilmschool\.com|dcfilms\.tv)', u)]) if x[0] != 200]
    print('草稿', pid, g['status'], g['slug'], '分類', post['cat'], '｜站內與 DC Films 連結有問題：', bad or '無', '｜外部連結', len(links), '個含站內')

def status(urls):
    def one(u):
        try:
            with R.urlopen(R.Request(u, headers=UA), timeout=25) as r: return r.status, u
        except Exception as e: return getattr(e, 'code', str(e)[:60]), u
    with ThreadPoolExecutor(6) as ex: return list(ex.map(one, urls))

# ── 社群同步：文章第一次公開時，把貼文交給 Pabbly（再由它發到 FB 粉專和 IG）─────────
GONE = ('sent', 'unknown')   # 已經送出，或逾時不確定有沒有送到：都不再送，寧可漏發也不要重複發文
HOST = 'https://connect.pabbly.com/webhook-listener/webhook/'
def get(p):
    with R.urlopen(R.Request(API + p, headers=UA), timeout=20) as r: return json.load(r)

def picture(mid):
    """選一張 IG 收得下的圖：JPEG、寬 320 以上、8MB 以內、長寬比 4:5 到 1.91:1。原圖不合就找 WordPress 裁好的尺寸。"""
    if not mid: return '', '文章沒有精選圖片'
    m = get(f'media/{mid}?_fields=source_url,mime_type,media_details'); d = m.get('media_details') or {}
    full = {**d, 'source_url': m['source_url'], 'mime_type': m['mime_type']}; rest = sorted((v for k, v in (d.get('sizes') or {}).items() if k != 'full' and v.get('width', 0) >= 600), key=lambda v: -v['width'])
    ok = lambda v: v.get('mime_type') == 'image/jpeg' and v.get('width', 0) >= 320 and v.get('height') and .8 <= v['width'] / v['height'] <= 1.91 and int(v.get('filesize') or 0) <= 8_000_000 and v.get('source_url', '').startswith('https://')
    v = next((v for v in [full, *rest] if ok(v)), None)
    if not v: return '', f"精選圖片不符合 IG 規格（{m['mime_type']}，{d.get('width')}×{d.get('height')}），要 JPEG、長寬比 4:5 到 1.91:1"
    code = status([v['source_url']])[0][0]
    return (v['source_url'], '') if code == 200 else ('', f'精選圖片打不開（{code}）')

def payload(W, pid):
    """組出 Pabbly 要的 6 個欄位。標題、網址、標籤、圖片以 WordPress 現在的內容為準，貼文文字用寫稿台的。"""
    g = get(f'posts/{pid}?context=edit&_fields=status,title,slug,link,permalink_template,categories,tags,featured_media'); a = load(W + '/art.json', {}) or {}; s = a.get('data', a).get('seo') or {}
    link = g['link'] if g['status'] == 'publish' else re.sub(r'%(postname|pagename)%', g['slug'], g.get('permalink_template') or g['link'])
    kind = 'tags' if g.get('tags') else 'categories'; names = [html.unescape(x['name']) for x in get(f"{kind}?include={','.join(map(str, g[kind]))}&per_page=100&_fields=name")] if g.get(kind) else []
    title = html.unescape(g['title']['raw']).strip(); fb = (s.get('fb') or '').strip() or f"{title}\n\n{s.get('desc') or ''}".strip(); img, why = picture(g.get('featured_media'))
    ig = re.sub(r'\n{3,}', '\n\n', re.sub(r'https?://[!-~]+', '', (s.get('ig') or '').strip() or fb)).strip()   # IG 內文的網址點不了，結尾的首頁網址由 Pabbly 加
    bad = [why] if why else []
    if not title: bad.append('文章沒有標題')
    if len(ig) > 2100 or ig.count('#') > 30: bad.append('IG 貼文超過 2,200 字或 30 個標籤的上限')
    return dict(title=title, tags=','.join(names), permalink=link, image_url=img, fb_content=fb if link in fb else f'{fb}\n\n{link}', ig_caption=ig), bad, g['status']

def post_hook(hook, d):
    q = R.Request(hook, data=json.dumps(d, ensure_ascii=False).encode(), headers={**UA, 'Content-Type': 'application/json'}, method='POST')
    try:
        with R.urlopen(q, timeout=15) as r: return 'sent', f'Pabbly 已收到（{r.status}）'
    except urllib.error.HTTPError as e: return ('unknown' if e.code >= 500 else 'failed'), f'Pabbly 回應 {e.code}'
    except urllib.error.URLError as e: return 'failed', '環境沒有開放 connect.pabbly.com' if 'Tunnel' in str(e.reason) else f'連不到 Pabbly（{type(e.reason).__name__}）'   # 還沒送出去就失敗
    except Exception as e: return 'unknown', f'Pabbly 沒有回應（{type(e).__name__}），不確定有沒有收到'

def sync(W, pid, mode):
    """回傳 {state, msg, at, payload}。任何錯誤都只記錄，不會往外丟，上稿流程照常走完。"""
    r = {'state': 'failed', 'msg': '', 'payload': None}
    try:
        d, bad, st = payload(W, pid); r['payload'] = d; hook = (load(W + '/social.json') or {}).get('hook') or ''
        if bad: r.update(state='blocked', msg='；'.join(bad))
        elif mode != 'live': r.update(state=mode, msg='只產生內容，沒有送出')
        elif st != 'publish': r.update(state='blocked', msg=f'文章狀態是 {st}，還沒公開')
        elif not hook.startswith(HOST): r.update(state='blocked', msg='沒有設定 Pabbly webhook')
        else: r['state'], r['msg'] = post_hook(hook, d)
    except (Exception, SystemExit) as e: r['msg'] = f'準備貼文時出錯（{type(e).__name__} {getattr(e, "code", "")}）'.replace(' ）', '）')
    r['at'] = int(time.time() * 1000)
    try:
        with open(W + '/social.log', 'a') as o: o.write(f"{time.strftime('%F %T')} 文章 {pid} {mode} → {r['state']} {r['msg']}\n")
    except OSError: pass
    print('社群同步：', r['state'], '｜', r['msg']); return r

def social(W, *flags):
    p = pub(W); pid = p.get('postId') or stop('找不到草稿，請先一鍵上稿。'); was = (p.get('social') or {}).get('state'); go = '--send' in flags
    if go and was in GONE: stop('這篇已經送過社群，或上次不確定有沒有送到。請先看 FB 和 IG，不會再送。')
    r = sync(W, pid, 'live' if go else 'preview'); print(json.dumps(r['payload'], ensure_ascii=False, indent=2))
    if go: dump(W + '/result.json', {**(load(W + '/result.json') or {}), 'social': r})

def publish(W, *flags):
    p = pub(W); pid = p.get('postId') or stop('找不到草稿，請先一鍵上稿。'); g = call(f'posts/{pid}?context=edit&_fields=status,link')
    if g['status'] not in ('draft', 'publish', 'private'): stop(f"文章目前的狀態是 {g['status']}，沒有公開。")
    first = g['status'] == 'draft' and not p.get('liveUrl') and (p.get('social') or {}).get('state') not in GONE   # 曾經公開過、送過的都不算第一次
    if g['status'] == 'draft': g = call(f'posts/{pid}', {'status': 'publish'})   # 只改狀態，Jeremy 在後台改過的內容會保留
    res = {'postId': pid, 'liveUrl': g['link']}; dump(W + '/result.json', res); print(g['status'], g['link'])
    if not first or g['status'] != 'publish': print('社群同步： 不是第一次公開，不送'); return
    mode = 'off' if '--skip-social' in flags else 'dry' if '--dry-social' in flags else (load(W + '/social.json') or {}).get('mode')
    if mode not in ('live', 'dry'): print('社群同步： 關閉'); return
    res['social'] = sync(W, pid, mode); dump(W + '/result.json', res)

def check(u):
    try:
        with R.urlopen(R.Request(u, headers=UA), timeout=40) as r: code, t = r.status, r.read().decode('utf8', 'replace')
    except urllib.error.HTTPError as e: stop(f'公開頁打不開，回應 {e.code}')
    one = lambda p: (re.findall(p, t, re.S) or ['無'])[0]; b = t[t.find('dcfs-post'):]; b = re.sub(r'<noscript>.*?</noscript>', '', b[:b.find('</style>')], flags=re.S); im = re.findall(r'<img[^>]*>', b)
    files = sorted(set(re.findall(SITE + r'/wp-content/uploads/[^"\s,]+?\.(?:png|jpg)', b))); own = sorted({html.unescape(x) for x in re.findall(r'href="(https?://[^"]+)"', b) if re.search(r'//(www\.)?(dcfilmschool\.com|dcfilms\.tv)', x)})
    print(code, '｜標題', one(r'<title>(.*?)</title>'), '｜摘要', len(one(r'<meta name="description" content="([^"]*)"')), '字｜canonical', one(r'rel="canonical" href="([^"]*)"') == u, '｜分享圖', one(r'property="og:image" content="([^"]*)"')[-60:], '｜noindex', 'noindex' in one(r'<meta name=.robots. content=.([^"\']*)'), '｜h1', len(re.findall('<h1', t)), '｜內文圖', len(im), '缺替代文字', sum('alt=""' in i or 'alt=' not in i for i in im), '｜連結和圖片失敗', [x for x in status(own + files) if x[0] != 200] or '無', '｜在網站地圖', u in R.urlopen(R.Request(SITE + '/wp-sitemap-posts-post-1.xml', headers=UA), timeout=30).read().decode())

if __name__ == '__main__':
    FLAGS = {'save': (), 'check': (), 'publish': ('--skip-social', '--dry-social'), 'social': ('--send',)}; c, x = sys.argv[1:2], sys.argv[3:]
    if len(sys.argv) < 3 or c[0] not in FLAGS or any(f not in FLAGS[c[0]] for f in x): sys.exit(__doc__)   # 打錯參數就停，不要當成沒加
    {'save': save, 'check': check, 'publish': publish, 'social': social}[c[0]](sys.argv[2] if c[0] == 'check' else sys.argv[2].rstrip('/'), *x)
