"""內文示意圖的共用畫法（SVG → PNG）。深色底、紅黃藍重點色，和影製所的燈光、分鏡文章同一套。

    from draw import *
    save('W/out/lens-types.png', panel('三種焦段的差別', R(60,160,1080,300,PANEL,LINE,2,10) + T(96,222,48,'廣角',YEL,700), 700))
    card('W/cards/1.png', s_person(), '1', '廣角')      # 封面桌面用的紙卡

座標以 1200 寬為準。文章在手機上只有約 340px 寬，圖裡的字至少 40，每張不超過 25 個字左右。
"""
import html, json, math, os, subprocess, tempfile
FONT = 'font-family="Noto Sans TC,WenQuanYi Zen Hei,sans-serif"'
BG, PANEL, INK, SUB, RED, BLUE, YEL, GREEN, LINE, PAPER, PEN = '#0d0d0d', '#1d1c1a', '#f4f1ea', '#b9b4a9', '#ef4a3f', '#6ea8fe', '#f5c451', '#63c58a', '#5b574f', '#faf7f0', '#26241f'

def T(x, y, size, text, color=INK, weight=400, anchor='start'):
    return f'<text x="{x}" y="{y}" font-size="{size}" fill="{color}" font-weight="{weight}" text-anchor="{anchor}">{html.escape(str(text))}</text>'
def R(x, y, w, h, fill='none', stroke='none', sw=0, r=0, extra=''):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" {extra}/>'
def P(d, color=PEN, w=5, fill='none', extra=''):
    return f'<path d="{d}" stroke="{color}" stroke-width="{w}" fill="{fill}" stroke-linecap="round" stroke-linejoin="round" {extra}/>'
def O(x, y, r, fill=PAPER, color=PEN, w=5):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" stroke="{color}" stroke-width="{w}"/>'
def G(inner, x=0, y=0, s=1): return f'<g transform="translate({x},{y}) scale({s})">{inner}</g>'
def arrow(x1, y1, x2, y2, w=7, color=RED):
    a, n = math.atan2(y2 - y1, x2 - x1), 14 + w
    p = lambda d: (x2 - n * math.cos(a + d), y2 - n * math.sin(a + d)); (ax, ay), (bx, by) = p(.55), p(-.55)
    return P(f'M{x1},{y1} L{x2},{y2} M{ax:.1f},{ay:.1f} L{x2},{y2} L{bx:.1f},{by:.1f}', color, w)

# 480x270 的線條畫，放在白紙格子裡
def s_person():   # 半身人物
    return P('M150,270 Q152,186 214,172 H266 Q328,186 330,270', PEN, 5, PAPER) + P('M222,172 L240,196 L258,172') + O(240, 110, 50) + P('M226,104 v8 M262,104 v8', PEN, 7) + P('M232,134 Q246,140 258,132') + P('M190,104 Q196,52 244,56 Q288,58 290,100 Q262,86 244,72 Q224,94 190,104 Z', PEN, 4, PEN)
def s_eyes():     # 眼睛特寫
    b = ''
    for x in (134, 346):
        b += P(f'M{x-82},140 Q{x},66 {x+82},140 Q{x},202 {x-82},140 Z', PEN, 6, '#fff') + O(x + 20, 136, 33, PEN) + O(x + 31, 125, 9, '#fff', '#fff', 0) + P(f'M{x-86},76 Q{x},22 {x+84},70', PEN, 13)
    return b + P('M232,206 Q240,214 250,206')
def s_stick(x=240, y=60, s=1):  # 火柴人
    return G(O(0, 24, 24, PAPER, PEN, 7) + P('M0,48 V120 L-28,186 M0,120 L28,186 M0,66 L-46,100 M0,66 L46,100', PEN, 8), x, y, s)
def frame(inner, x, y, w, border=None, bw=0):   # 把 480x270 的畫放進一格
    s, i = w / 480, f'c{abs(hash((inner, x, y))) % 10**9}'
    return f'<clipPath id="{i}"><rect width="480" height="270" rx="8"/></clipPath><g transform="translate({x},{y}) scale({s})"><g clip-path="url(#{i})">{R(0, 0, 480, 270, PAPER)}{inner}</g>{R(0, 0, 480, 270, "none", border, bw / s, 8) if border else ""}</g>'

def panel(title, body, h, w=1200):
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" {FONT}>{R(0, 0, w, h, BG)}{T(60, 112, 66, title, INK, 700)}{body}</svg>'

SHOT = "const {chromium}=require('playwright');(async()=>{const j=JSON.parse(process.argv[2]),b=await chromium.launch(),g=await b.newPage({viewport:{width:j.w,height:j.h}});await g.goto('file://'+j.html);await g.evaluate(()=>document.fonts.ready);const o=await g.evaluate(()=>[...document.querySelectorAll('text')].filter(t=>{const r=t.getBoundingClientRect();return r.left<0||r.right>innerWidth||r.bottom>innerHeight}).map(t=>t.textContent));if(o.length)console.log('超出畫面的字：'+o.join('、'));await g.screenshot({path:j.out});await b.close()})();"
def save(path, svg, colors=128):
    """存成 PNG，並提醒有沒有字超出畫面。"""
    from PIL import Image
    path = os.path.abspath(path); os.makedirs(os.path.dirname(path), exist_ok=True); w, h = (int(svg.split(f'{k}="')[1].split('"')[0]) for k in ('width', 'height'))
    with tempfile.TemporaryDirectory() as d:
        with open(d + '/a.html', 'w') as f: f.write(f'<meta charset="utf-8"><body style="margin:0">{svg}')
        with open(d + '/s.cjs', 'w') as f: f.write(SHOT)
        r = subprocess.run(['node', d + '/s.cjs', json.dumps(dict(html=d + '/a.html', out=path, w=w, h=h))], capture_output=True, text=True, timeout=60)
    if r.returncode: raise RuntimeError(r.stderr[-400:])
    if colors: Image.open(path).convert('RGB').quantize(colors, dither=0).save(path, optimize=True)
    print(os.path.basename(path), f'{w}x{h}', f'{os.path.getsize(path) // 1024}KB', r.stdout.strip())
def card(path, inner, left='', right=''):
    """封面桌面上的一張紙卡：480x270 的線條畫，下方左右各一個短標。"""
    save(path, f'<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="780" viewBox="0 0 520 338" {FONT}>{R(0, 0, 520, 338, PAPER)}{R(20, 20, 480, 270, "none", PEN, 3)}<svg x="20" y="20" width="480" height="270" viewBox="0 0 480 270">{inner}</svg>{T(20, 322, 24, left, PEN, 700)}{T(500, 322, 24, right, PEN, 500, "end")}</svg>', 0)
