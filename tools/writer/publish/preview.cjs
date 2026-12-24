// 把草稿內容放進正式站的文章版型，拍電腦和手機截圖。用法：node preview.cjs 工作資料夾  → preview-d.png、preview-m.png
const { chromium } = require('playwright'), fs = require('fs'), W = require('path').resolve(process.argv[2]), J = f => JSON.parse(fs.readFileSync(W + '/' + f)), P = J('post.json'), M = J('media.json'), c = fs.readFileSync(W + '/rendered.html', 'utf8');
(async () => {
  const b = await chromium.launch();
  await Promise.all([['d', 1280], ['m', 390]].map(async ([n, w]) => {
    const g = await b.newPage({ viewport: { width: w, height: 900 } });
    await g.route('**/*', r => /googletag|googlesynd|doubleclick|google-analytics|gravatar/.test(r.request().url()) ? r.abort() : r.continue());
    await g.goto('https://dcfilmschool.com/film-lighting-tutorial/', { waitUntil: 'load', timeout: 40000 });
    const r = await g.evaluate(async ({ c, t, u, cat }) => {
      const el = document.querySelector('.dcfs-post').parentElement; el.innerHTML = c; document.querySelector('h1').textContent = t;
      const box = document.querySelector('main > div'); box.innerHTML = '<img style="width:100%;height:520px;object-fit:cover;display:block">'; box.firstChild.src = u;
      document.querySelectorAll('main a').forEach(a => { if (a.textContent.trim() === '攝影剪輯音效') a.textContent = cat; });
      const I = [...el.querySelectorAll('img')]; I.forEach(i => { i.loading = 'eager'; }); await Promise.all([...I, box.firstChild].map(i => i.decode().catch(() => 0)));
      return { 橫向溢出: document.documentElement.scrollWidth - innerWidth, 圖片寬: I.map(i => i.naturalWidth), 內文高: Math.round(el.getBoundingClientRect().bottom + scrollY) };
    }, { c, t: P.title, u: M[P.cover].url, cat: P.cat });
    await g.screenshot({ path: `${W}/preview-${n}.png`, clip: { x: 0, y: 0, width: w, height: Math.min(r.內文高, 16000) }, fullPage: true }); console.log(n === 'd' ? '電腦' : '手機', JSON.stringify(r));
  }));
  await b.close();
})();
