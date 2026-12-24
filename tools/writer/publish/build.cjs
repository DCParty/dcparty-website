// 把寫稿台的文章轉成 WordPress 內容。內文一字不改，只拿掉來源編號、插入圖片、加上版面樣式。
// 用法：node build.cjs 工作資料夾   需要 art.json（文章）、plan.json（圖片安排），上傳後會有 media.json；產出 post.json
const fs = require('fs'), path = require('path'), W = path.resolve(process.argv[2] || '.');
const lib = [__dirname + '/lib.js', __dirname + '/../lib.js'].find(fs.existsSync); if (!lib) throw Error('找不到 lib.js');
const L = require(lib), J = f => JSON.parse(fs.readFileSync(W + '/' + f)), has = f => fs.existsSync(W + '/' + f), stop = m => { console.error('停止：' + m); process.exit(1); };
let a = J('art.json'); a = a.data || a; const plan = J('plan.json'), pub = has('pub.json') ? J('pub.json') : {}, kept = (pub.data || pub).media || [], s = a.seo;
const M = has('media.json') ? J('media.json') : Object.fromEntries(kept.map(({ name, ...m }) => [name, m]));
if (!s?.title || !s.slug || !s.desc || !s.cat) stop('標題、網址代稱、摘要、分類要先填好');
if (a.oldId) stop('更新舊文不能一鍵上稿');
const bare = m => String(m).replace(/^[#>\-|\s\d.]+/, '').replace(/[*_]/g, '').trim(), mds = a.blocks.map(b => b.md);
const strip = m => m.replace(/。\*\* /g, '。**').replace(/\s*\[\d{1,2}\](?!\()/g, ''), all = [plan.cover, ...plan.images];
for (const i of all) if (!/^[a-z0-9-]+$/.test(i.name) || !i.alt?.trim() || !(i.keep ? M[i.name] : has(i.file))) stop(`圖片資料不完整：${i.name}（檔名用英文小寫、要有替代文字和檔案；keep 只能用在上次上傳過的圖）`);
const spots = plan.images.map(i => { const hit = mds.flatMap((m, n) => bare(m).startsWith(bare(i.after)) ? [n] : []); if (!i.after || hit.length !== 1) stop(`「${i.after}」對到 ${hit.length} 段，請換成更完整的段落開頭`); return hit[0]; });
const img = i => { const m = M[i.name] || { id: 0, url: 'local:' + i.name }; return `<!-- wp:image {"id":${m.id},"sizeSlug":"full","linkDestination":"none"} -->\n<figure class="wp-block-image size-full"><img src="${L.esc(m.url)}" alt="${L.esc(i.alt)}" class="wp-image-${m.id}"/>${i.caption ? `<figcaption class="wp-element-caption">${L.esc(i.caption)}</figcaption>` : ''}</figure>\n<!-- /wp:image -->`; };
const out = mds.flatMap((m, n) => [L.blockHTML(strip(m), true), ...plan.images.filter((_, k) => spots[k] === n).map(img)]);
const src = L.sources(mds, a.facts || []), name = f => plan.sources?.[f.url];
out.push(L.blockHTML(L.credit(src, name, !all.length ? '' : all.every(i => i.ai) ? 'AI生成示意圖' : all.some(i => i.ai) ? '影製所繪製、AI生成示意圖' : '影製所繪製'), true).replace('<p>', '<p class="dcfs-credit">').replace('<!-- wp:paragraph -->', '<!-- wp:paragraph {"className":"dcfs-credit"} -->'));
// 這個佈景的文章頁沒有表格、圖說、清單的樣式，所以跟著文章帶
const CSS = '.dcfs-post figure{margin:2em 0}.dcfs-post figure img{margin:0;display:block;height:auto}.dcfs-post figcaption{margin-top:.6em;font-size:.85em;line-height:1.5;color:#66635c}.dcfs-post ol,.dcfs-post ul{margin:0 0 1.6em;padding-left:1.5em}.dcfs-post li{margin-bottom:.4em}.dcfs-post .wp-block-table{overflow-x:auto}.dcfs-post table{width:100%;border-collapse:collapse;font-size:.95em;line-height:1.6}.dcfs-post th,.dcfs-post td{border:1px solid #d9d6ce;padding:.6em .75em;text-align:left;vertical-align:top;min-width:4.5em}.dcfs-post th{background:#edeae2;font-weight:700}.dcfs-post td:empty{height:2.6em}.dcfs-post blockquote{margin:1.8em 0;padding:.2em 0 .2em 1.1em;border-left:3px solid #d63a2f}.dcfs-post blockquote p{margin:0;font-size:1.05em;line-height:1.9}.dcfs-post .dcfs-credit{margin-top:3em;padding-top:1.2em;border-top:1px solid #d9d6ce;font-size:.85em;line-height:1.8;color:#66635c}';
const content = `<!-- wp:group {"className":"entry-content dcfs-post"} -->\n<div class="wp-block-group entry-content dcfs-post">${out.join('\n\n')}</div>\n<!-- /wp:group -->\n\n<!-- wp:html -->\n<style>${CSS}</style>\n<!-- /wp:html -->`;
fs.writeFileSync(W + '/post.json', JSON.stringify({ title: s.title.trim(), slug: L.slug(s.slug), excerpt: s.desc.trim(), cat: s.cat, cover: plan.cover.name, images: all, content }));
console.log(`${s.title}｜${L.count(mds)} 字｜${mds.length} 段｜內文圖 ${plan.images.length}｜來源 ${src.length}｜還沒上傳的圖 ${(content.match(/"local:/g) || []).length}｜殘留編號 ${(content.replace(/<style>[\s\S]*/, '').match(/\[\d{1,2}\]/g) || []).length}`);
