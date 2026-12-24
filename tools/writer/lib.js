// 純函式：不碰畫面，也不連網。瀏覽器和 node 測試共用。
const Lib = (() => {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const str = (x, max = 4000) => (typeof x === 'string' || typeof x === 'number') ? String(x).trim().slice(0, max) : '';
  const isHttps = u => { try { return new URL(u).protocol === 'https:'; } catch { return false; } };
  const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  // ── 文章切成一段一段 ──────────────────────────────
  const kind = l =>
    !l.trim() ? 'blank' :
    /^#{1,6}\s/.test(l) ? 'h' :
    /^\s*\|.*\|\s*$/.test(l) ? 'table' :
    /^\s*[-*•]\s+/.test(l) ? 'ul' :
    /^\s*\d{1,2}[.)、]\s+/.test(l) ? 'ol' :
    /^\s*>/.test(l) ? 'quote' :
    /^\s*([-*_])\1{2,}\s*$/.test(l) ? 'hr' : 'p';

  function split(md) {
    const lines = String(md || '').replace(/\r/g, '').replace(/^\s*```(?:markdown|md)?\s*\n|\n```\s*$/g, '').split('\n');
    const out = []; let cur = null, k0 = null;
    const flush = () => { if (cur) out.push(cur.join('\n').trim()); cur = null; k0 = null; };
    for (const l of lines) {
      const k = kind(l);
      if (k === 'blank' || k === 'hr') { flush(); continue; }
      if (k === 'h') { flush(); if (!/^#\s/.test(l)) out.push(l.trim().replace(/^#{4,}/, '###')); continue; }
      if (cur && (k === k0 || (k === 'p' && (k0 === 'ul' || k0 === 'ol') && /^\s/.test(l)))) { cur.push(l); continue; }
      flush(); cur = [l]; k0 = k;
    }
    flush();
    return out.filter(Boolean);
  }

  function parse(md) {
    const t = String(md || '').trim(), lines = t.split('\n');
    const h = /^(#{2,3})\s+(.+)$/.exec(lines[0]);
    if (h && lines.length === 1) return { type: 'h', level: h[1].length, text: h[2].replace(/\s*#+$/, '').replace(/\*\*/g, '') };
    const ks = lines.map(kind);
    if (ks.every(k => k === 'table') && lines.length > 1) {
      const row = l => l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
      const rows = lines.map(row).filter(r => !r.every(c => /^:?-{2,}:?$/.test(c)));
      return { type: 'table', head: rows[0] || [], rows: rows.slice(1) };
    }
    if (ks[0] === 'ul' || ks[0] === 'ol') {
      const items = [];
      lines.forEach((l, i) => ks[i] === ks[0]
        ? items.push(l.replace(/^\s*(?:[-*•]|\d{1,2}[.)、])\s+/, ''))
        : items.push((items.pop() || '') + ' ' + l.trim()));
      return { type: ks[0], items };
    }
    if (ks.every(k => k === 'quote')) return { type: 'quote', text: lines.map(l => l.replace(/^\s*>\s?/, '')).join('\n').trim() };
    return { type: 'p', text: lines.map(l => l.trim()).join('') };
  }

  // 行內格式：粗體、連結、來源編號 [1]
  const INLINE = /\*\*(.+?)\*\*|\[([^\]\n]+)\]\((https:\/\/(?:[^\s()]|\([^\s()]*\))+)\)|\[(\d{1,2})\]/g;
  function inline(s) {
    const out = []; let i = 0, m; const re = new RegExp(INLINE.source, 'g');
    while ((m = re.exec(s))) {
      if (m.index > i) out.push({ t: 'text', s: s.slice(i, m.index) });
      if (m[1] != null) out.push({ t: 'b', c: inline(m[1]) });
      else if (m[2] != null) out.push({ t: 'a', s: m[2], href: m[3] });
      else out.push({ t: 'cite', n: +m[4] });
      i = re.lastIndex;
    }
    if (i < s.length) out.push({ t: 'text', s: s.slice(i) });
    return out;
  }
  const plain = md => inline(String(md || '')).map(function f(n) { return n.t === 'b' ? n.c.map(f).join('') : n.t === 'cite' ? '' : n.s; }).join('');

  // ── 初稿清理：不讓編造的網址和來源編號留下來 ─────────────
  function clean(md, nFacts, allowed) {
    const ok = new Set(allowed);
    return String(md || '')
      .replace(/【(\d{1,2}(?:\s*[,、，]\s*\d{1,2})*)】/g, '[$1]')
      .replace(/\[(\d{1,2}(?:\s*[,、，]\s*\d{1,2})+)\](?!\()/g, (_, g) => g.split(/[,、，]/).map(n => `[${n.trim()}]`).join(''))
      .replace(/\[(\d{1,2})\](?!\()/g, (m, n) => (+n >= 1 && +n <= nFacts) ? m : '')
      .replace(/\[([^\]\n]+)\]\(((?:[^\s()]|\([^\s()]*\))+)\)/g, (m, t, u) => ok.has(u) ? m : t);
  }

  // ── 照建議修改：建議常連前後文一起寫，要先拿掉重複的部分 ──────
  const PUNC = /[，。：；、！？,.!?:;]/;
  function swap(md, quote, fix) {
    const i = md.indexOf(quote); if (!quote || i < 0) return md;
    let pre = md.slice(0, i), post = md.slice(i + quote.length);
    const enough = s => s.length > 1 || PUNC.test(s);
    if (fix.slice(0, 2) !== quote.slice(0, 2)) {
      const from = Math.max(...['。', '！', '？', '\n', '|'].map(c => pre.lastIndexOf(c))) + 1;
      for (let p = from; p < pre.length; p++) {
        const rest = pre.slice(p); let n = 0; while (n < rest.length && rest[n] === fix[n]) n++;
        if ((n === rest.length && enough(rest)) || (n >= 6 && (p === from || PUNC.test(pre[p - 1])))) { pre = pre.slice(0, p); break; }
      }
    }
    for (let k = Math.min(post.length, fix.length); k > 0; k--) if (fix.endsWith(post.slice(0, k)) && enough(post.slice(0, k))) { post = post.slice(k); break; }
    if (/[。！？：；，]$/.test(fix) && /^[。！？：；，]/.test(post)) post = post.slice(1);
    return pre + fix + post;
  }

  // ── 台灣用語檢查 ────────────────────────────────
  const TERMS = [['視頻', '影片'], ['屏幕', '螢幕'], ['軟件', '軟體'], ['硬件', '硬體'], ['信息', '資訊'], ['默認', '預設'], ['攝像機', '攝影機'], ['攝像頭', '鏡頭'],
    ['剪輯師們', '剪接師'], ['短視頻', '短影音'], ['網絡', '網路'], ['數據庫', '資料庫'], ['服務器', '伺服器'], ['分辨率', '解析度'], ['文檔', '文件'], ['激光', '雷射'],
    ['熒幕', '螢幕'], ['打印', '列印'], ['高清', '高畫質'], ['立馬', '立刻'], ['水平高', '水準高']].sort((a, b) => b[0].length - a[0].length);
  function lint(md) {
    const hit = [], seen = new Set();
    let rest = String(md || '').replace(/\]\([^)]*\)/g, ']');
    for (const [bad, good] of TERMS) if (rest.includes(bad) && !seen.has(bad)) { seen.add(bad); hit.push({ quote: bad, fix: good }); rest = rest.split(bad).join('　'); }
    return hit;
  }

  // ── 站內相關文章 ───────────────────────────────
  const STOP = new Set('怎麼 什麼 如何 一次 看懂 搞懂 拍攝 電影 影片 技巧 教學 形象 打造 一個 哪些 為什 麼拍 麼寫 麼用 導演 影視'.split(' '));
  const grams = s => { const g = new Set(); for (const w of String(s).toLowerCase().match(/[a-z0-9]{2,}|[\u4e00-\u9fff]+/g) || []) { if (/^[a-z0-9]/.test(w)) g.add(w); else for (let i = 0; i < w.length - 1; i++) { const b = w.slice(i, i + 2); if (!STOP.has(b)) g.add(b); } } return g; };
  function related(q, posts, n = 8, skip = 0) {
    const df = new Map(), gs = posts.map(p => grams(p.t));
    gs.forEach(g => g.forEach(x => df.set(x, (df.get(x) || 0) + 1)));
    const Q = grams(q);
    return posts.map((p, i) => { let s = 0; gs[i].forEach(x => { if (Q.has(x)) s += Math.log(1 + posts.length / df.get(x)); }); return { p, s }; })
      .filter(o => o.s > 3 && o.p.id !== skip).sort((a, b) => b.s - a.s || (a.p.d < b.p.d ? 1 : -1)).slice(0, n).map(o => o.p);
  }

  // ── 轉成 WordPress 區塊 ──────────────────────────
  const inHTML = s => inline(s).map(function f(n) {
    if (n.t === 'text') return esc(n.s).replace(/\n/g, '<br>');
    if (n.t === 'b') return `<strong>${n.c.map(f).join('')}</strong>`;
    if (n.t === 'a') { const own = /^https:\/\/(www\.)?dcfilmschool\.com\//.test(n.href); return `<a href="${esc(n.href)}"${own ? '' : ' target="_blank" rel="noreferrer noopener"'}>${esc(n.s)}</a>`; }
    return '';
  }).join('');
  function blockHTML(md, wp) {
    const b = parse(md), w = (name, attr, html) => wp ? `<!-- wp:${name}${attr ? ' ' + attr : ''} -->\n${html}\n<!-- /wp:${name} -->` : html;
    if (b.type === 'h') return w('heading', b.level === 3 ? '{"level":3}' : '', `<h${b.level}${wp ? ' class="wp-block-heading"' : ''}>${inHTML(b.text)}</h${b.level}>`);
    if (b.type === 'ul' || b.type === 'ol') {
      const li = b.items.map(x => w('list-item', '', `<li>${inHTML(x)}</li>`)).join(wp ? '\n\n' : '\n');
      return w('list', b.type === 'ol' ? '{"ordered":true}' : '', `<${b.type}${wp ? ' class="wp-block-list"' : ''}>${li}</${b.type}>`);
    }
    if (b.type === 'quote') return w('quote', '', `<blockquote${wp ? ' class="wp-block-quote"' : ''}>${w('paragraph', '', `<p>${inHTML(b.text)}</p>`)}</blockquote>`);
    if (b.type === 'table') {
      const cols = Math.max(b.head.length, ...b.rows.map(r => r.length)), tr = (r, t) => `<tr>${Array.from({ length: cols }, (_, i) => `<${t}>${inHTML(r[i] || '')}</${t}>`).join('')}</tr>`;
      return w('table', '{"hasFixedLayout":false}', `<figure${wp ? ' class="wp-block-table"' : ''}><table><thead>${tr(b.head, 'th')}</thead><tbody>${b.rows.map(r => tr(r, 'td')).join('')}</tbody></table></figure>`);
    }
    const mid = wp && /^\*\*►\s*延伸閱讀/.test(b.text);   // 舊文章的延伸閱讀都是置中
    return w('paragraph', mid ? '{"align":"center"}' : '', `<p${mid ? ' class="has-text-align-center"' : ''}>${inHTML(b.text)}</p>`);
  }
  // 文末署名，和舊文章同一種寫法：文字：…｜來源：…｜圖片：…
  const credit = (src, name, img) => '文字：影製所編輯部' + (src.length ? '｜來源：' + src.map((f, i, all) => { const nm = x => String(name?.(x) || x.source || x.url).replace(/[\[\]\n*]/g, ' ').split('：')[0].trim(), k = all.slice(0, i).filter(x => nm(x) === nm(f)).length; return `[${nm(f)}${k ? `（${k + 1}）` : ''}](${f.url})`; }).join('、') : '') + (img ? '｜圖片：' + img : '');
  const cited = mds => { const s = new Set(); mds.forEach(m => { for (const x of String(m).matchAll(/\[(\d{1,2})\](?!\()/g)) s.add(+x[1]); }); return [...s].sort((a, b) => a - b); };
  function sources(mds, facts) {
    const seen = new Set(), out = [];
    for (const n of cited(mds)) { const f = facts[n - 1]; if (f && isHttps(f.url) && !seen.has(f.url)) { seen.add(f.url); out.push(f); } }
    return out;
  }
  function toHTML(mds, facts, wp) {
    const src = sources(mds, facts), all = mds.slice();
    if (src.length) all.push(credit(src));
    return all.map(m => blockHTML(m, wp)).join(wp ? '\n\n' : '\n');
  }

  const utm = (u, camp) => u + (u.includes('?') ? '&' : '?') + 'utm_source=facebook&utm_medium=social&utm_campaign=' + camp;
  const count = mds => mds.map(plain).join('').replace(/[\s#|>*-]/g, '').length;
  const slug = s => str(s, 120).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70);

  // Claude 回的 JSON：容許前後多一句話或包在 ``` 裡
  function json(t) {
    t = String(t || '');
    const tries = [t, (/```(?:json)?\s*([\s\S]*?)```/.exec(t) || [])[1], t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)];
    for (const x of tries) { try { const v = JSON.parse(x); if (v && typeof v === 'object') return v; } catch { /* 試下一種 */ } }
    return null;
  }
  const normURL = u => { try { const x = new URL(u); return (x.hostname.replace(/^www\./, '') + decodeURI(x.pathname).replace(/\/$/, '')).toLowerCase(); } catch { return ''; } };
  // searched＝搜尋工具真的回報過的網址。不在裡面的要標記，提醒作者點開確認
  function facts(j, searched) {
    const seen = new Set((searched || []).map(s => normURL(s.url)).filter(Boolean));
    return (Array.isArray(j?.facts) ? j.facts : []).slice(0, 20).map(f => {
      const url = isHttps(f?.url) ? String(f.url) : '', user = f?.from === 'user';
      return { text: str(f?.text, 600), source: str(f?.source, 160) || (user ? '你貼的資料' : ''), url, date: str(f?.date, 30), weak: !!url && !user && seen.size > 0 && !seen.has(normURL(url)), user };
    }).filter(f => f.text && (f.url || f.user) && !/(^|\.)dcfilmschool\.com$/.test(f.url ? new URL(f.url).hostname : ''));
  }
  const VERDICT = { wrong: '寫錯了', unsure: '查不到', overclaim: '寫太滿', term: '用語' };
  function flags(j, blocks) {
    return (Array.isArray(j?.flags) ? j.flags : []).slice(0, 40).map(f => {
      const quote = str(f?.quote, 400); let b = blocks[(+f?.p || 0) - 1];
      if (!b || !b.md.includes(quote)) b = (quote && blocks.find(x => x.md.includes(quote))) || b;
      if (!b) return null;
      const found = !!quote && b.md.includes(quote), fix = str(f?.fix, 600);
      return { id: uid('f'), b: b.id, quote, verdict: VERDICT[f?.verdict] && f.verdict !== 'term' ? f.verdict : 'unsure', why: str(f?.why, 500), fix: found && fix !== quote ? fix : '', url: isHttps(f?.url) ? f.url : '', done: false };
    }).filter(Boolean);
  }

  // 內容指紋：看草稿之後文章有沒有再改過
  const sig = x => { let n = 5381; for (const c of JSON.stringify(x)) n = (Math.imul(n, 33) ^ c.codePointAt(0)) >>> 0; return n.toString(36); };

  return { sig, json, facts, flags, VERDICT, normURL, esc, str, isHttps, uid, split, parse, inline, plain, clean, swap, lint, related, toHTML, blockHTML, credit, sources, cited, utm, count, slug };
})();
if (typeof module !== 'undefined') module.exports = Lib;
