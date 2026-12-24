"""3D 封面（1920x1080）。預設是「桌上攤開的紙卡＋紅鉛筆」，卡片換成這篇文章的圖。

    python3 scene.py W/out/xxx-cover.jpg W/cards/1.png … 5.png          # 正式版，約 2 分鐘
    python3 scene.py W/test.jpg W/cards/*.png --draft                    # 小圖測試，約 10 秒

想自己搭場景：from scene import * ，用 box/cyl/ball/cone/plane/lamp 加東西，再呼叫 render()。
單位是公分，y 朝上，z 朝觀眾。封面在網站上會被裁成 1280x520 取中間、手機取正中央，重點放中間。
"""
import ctypes, glob, math, os, sys, tempfile, time
import numpy as np
for so in glob.glob('/usr/local/lib/libtbb.so.12') + glob.glob(sys.prefix + '/lib/libtbb.so.12'):
    try: ctypes.CDLL(so, mode=ctypes.RTLD_GLOBAL); break
    except OSError: pass
import mitsuba as mi
mi.set_variant('scalar_rgb')
from mitsuba import ScalarTransform4f as X
from PIL import Image
TMP = tempfile.mkdtemp(); S = {'type': 'scene'}; _n = [0]

def mat(c, alpha=.35, spec=.5): return {'type': 'roughplastic', 'diffuse_reflectance': {'type': 'rgb', 'value': list(c)}, 'alpha': alpha, 'specular_reflectance': spec}
BLACK, GREY, WHITE, RED, WOOD, METAL, PAPER = mat([.022, .022, .024]), mat([.16, .155, .15]), mat([.72, .69, .64], .45), mat([.66, .03, .02], .22, .6), mat([.36, .2, .1], .5, .3), mat([.3, .3, .31], .2, .9), mat([.8, .78, .73], .5, .2)
def add(d): _n[0] += 1; S[f'o{_n[0]}'] = d
def box(c, size, m, ry=0): add({'type': 'cube', 'to_world': X().translate(list(c)) @ X().rotate([0, 1, 0], ry) @ X().scale([v / 2 for v in size]), 'bsdf': m})
def ball(c, r, m): add({'type': 'sphere', 'center': list(c), 'radius': r, 'bsdf': m})
def cone(a, b, ra, rb, m, N=48):
    a, b = np.array(a, float), np.array(b, float); d = (b - a) / np.linalg.norm(b - a); u = np.cross(d, [0, 1, 0] if abs(d[1]) < .9 else [1, 0, 0]); u /= np.linalg.norm(u); v = np.cross(d, u)
    ring = lambda p, r: [p + r * (u * math.cos(t) + v * math.sin(t)) for t in np.linspace(0, 2 * math.pi, N + 1)[:-1]]
    V = ring(a, ra) + ring(b, rb) + [a, b]; F = []
    for i in range(N): j = (i + 1) % N; F += [(i, j, N + i), (j, N + j, N + i), (i, 2 * N, j), (N + i, N + j, 2 * N + 1)]
    path = f'{TMP}/m{_n[0]}.ply'
    with open(path, 'w') as f:
        f.write(f'ply\nformat ascii 1.0\nelement vertex {len(V)}\nproperty float x\nproperty float y\nproperty float z\nelement face {len(F)}\nproperty list uchar int vertex_indices\nend_header\n')
        f.writelines('%f %f %f\n' % tuple(p) for p in V); f.writelines('3 %d %d %d\n' % t for t in F)
    add({'type': 'ply', 'filename': path, 'face_normals': True, 'bsdf': {'type': 'twosided', 'b': m}})
def cyl(a, b, r, m): cone(a, b, r, r, m)
def plane(m, y=0, size=400): add({'type': 'rectangle', 'to_world': X().translate([0, y, 0]) @ X().rotate([1, 0, 0], -90) @ X().scale(size), 'bsdf': m})
def lamp(pos, target, size, rgb): add({'type': 'rectangle', 'to_world': X().look_at(origin=list(pos), target=list(target), up=[0, 1, .01]) @ X().scale(size), 'emitter': {'type': 'area', 'radiance': {'type': 'rgb', 'value': list(rgb)}}})
def paper_card(png, x, z, ry, y=.35, w=30, h=19.5):
    t = f'{TMP}/t{_n[0]}.png'; im = Image.open(png).convert('RGB'); r = w / h
    if abs(im.width / im.height - r) > .02:   # 比例不同就補白邊，不拉伸
        W, H = (im.width, round(im.width / r)) if im.width / im.height > r else (round(im.height * r), im.height); bg = Image.new('RGB', (W, H), '#faf7f0'); bg.paste(im, ((W - im.width) // 2, (H - im.height) // 2)); im = bg
    im.transpose(Image.FLIP_TOP_BOTTOM).save(t); M = X().translate([x, y, z]) @ X().rotate([0, 1, 0], ry)
    add({'type': 'cube', 'to_world': M @ X().scale([w / 2, .16, h / 2]), 'bsdf': PAPER})
    add({'type': 'rectangle', 'to_world': M @ X().translate([0, .175, 0]) @ X().rotate([1, 0, 0], -90) @ X().scale([w / 2, h / 2, 1]), 'bsdf': {'type': 'diffuse', 'reflectance': {'type': 'bitmap', 'filename': t}}})

def denoise(a):
    try:
        import oidn
        h, w = a.shape[:2]; c, al, nn = (np.ascontiguousarray(v) for v in (a[..., :3], np.clip(a[..., 3:6], 0, 1), a[..., 6:9])); out = np.zeros_like(c)
        dv = oidn.NewDevice(); oidn.CommitDevice(dv); f = oidn.NewFilter(dv, 'RT')
        for k, v in (('color', c), ('albedo', al), ('normal', nn), ('output', out)): oidn.SetSharedFilterImage(f, k, v, oidn.FORMAT_FLOAT3, w, h)
        for fn in ('SetFilter1b', 'SetFilterBool'):
            if hasattr(oidn, fn): getattr(oidn, fn)(f, 'hdr', True); break
        oidn.CommitFilter(f); oidn.ExecuteFilter(f)
        if out.mean() > 0: return out
    except Exception as e: print('降噪沒有作用，改用原圖：', repr(e)[:120])
    return a[..., :3]
def render(path, eye, target, fov, draft=False, ev=.85, size=(1920, 1080), spp=48):
    w, h, n = (size[0] // 2, size[1] // 2, 16) if draft else (*size, spp); t0 = time.time(); s = dict(S); s.setdefault('amb', {'type': 'constant', 'radiance': .03})
    s['integrator'] = {'type': 'aov', 'aovs': 'al:albedo,nn:sh_normal', 'img': {'type': 'path', 'max_depth': 6}}
    s['cam'] = {'type': 'perspective', 'fov': fov, 'fov_axis': 'x', 'to_world': X().look_at(origin=list(eye), target=list(target), up=[0, 1, 0]), 'film': {'type': 'hdrfilm', 'width': w, 'height': h, 'pixel_format': 'rgb', 'rfilter': {'type': 'box'}}, 'sampler': {'type': 'independent', 'sample_count': n}}
    x = np.clip(denoise(np.array(mi.render(mi.load_dict(s))).astype('float32')) * 2 ** ev, 0, None); x = np.clip(x * (1 + x / 9) / (1 + x) * 1.22, 0, 1)
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    Image.fromarray((np.where(x <= .0031308, 12.92 * x, 1.055 * x ** (1 / 2.4) - .055) * 255 + .5).astype('uint8')).save(path, quality=90, optimize=True, progressive=True); print(path, f'{w}x{h}', f'{time.time() - t0:.0f} 秒')

def desk(cards):
    plane(mat([.045, .043, .042], .28, .5))
    for p, (x, z, ry, y) in zip(cards, ((.5, -14.5, -2, .35), (3.5, 11.8, 6, 1.6), (-34, -13, 3, .35), (34.5, -12.5, 2.2, .35), (-33, 11.5, -2.6, .35))): paper_card(p, x, z, ry, y)   # 前兩張在正中間，手機也看得到
    for i in range(6): add({'type': 'cube', 'to_world': X().translate([36, .3 + i * .34, 12.5]) @ X().rotate([0, 1, 0], -7 + i * 1.9) @ X().scale([15, .16, 9.75]), 'bsdf': PAPER})
    tip, d = np.array([16.5, 2.3, 8.]), np.array([.80, .055, .60]); d /= np.linalg.norm(d); L = lambda s: tip + d * s + np.array([0, .55 * min(s / 4, 1), 0])
    cone(L(0), L(1.2), .04, .3, BLACK); cone(L(1.2), L(4), .3, .95, mat([.72, .5, .3], .5, .2)); cyl(L(4), L(29), .95, RED); cyl(L(29), L(31), 1., METAL); cyl(L(31), L(33.5), .92, mat([.75, .32, .3], .6, .2))
    lamp([-95, 85, -70], [0, 0, 0], 20, [23, 20.5, 17]); lamp([80, 110, 60], [0, 0, 0], 45, [.55, .62, .75])
if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if x != '--draft']
    if len(a) != 6: sys.exit('用法：scene.py 輸出.jpg 卡1.png 卡2.png 卡3.png 卡4.png 卡5.png [--draft]')
    desk(a[1:]); render(a[0], [2, 92, 58], [1, 0, .5], 50, '--draft' in sys.argv)
