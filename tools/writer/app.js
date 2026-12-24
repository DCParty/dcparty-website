{
const NOTION = 'Notion', DS = 'collection://43ecb760-e921-818a-b2e2-000b0282620a', LIB_URL = 'https://app.notion.com/p/43ecb760e921818dab95efa9812d8b26';
const SITE = 'https://dcfilmschool.com', WP = SITE + '/wp-admin/';
// true＝網站外掛會在這個分類的文章結尾自動放 DC Films 連結
const CATS = { '攝影剪輯音效': true, '前製編劇導演': true, '短片動畫廣告MV': true, '產業聚焦': true, '器材使用鏡頭分析': true, '美術妝髮特效': true, 'AI影像製作': true, '影視專題': false, '影視新聞': false, '業界趨勢活動消息': false, '創意分享': false, '平面攝影設計': false, '職人特寫人物分享': false, '特別企劃幕後趣聞': false };
const PRI = { 高: 0, 中: 1, 低: 2 }, STAT = { 採用: 0, 製作中: 1, 待選: 2 };

// 一鍵上稿：按鈕啟動這個工作，工作只存草稿；進度寫在 pub/<文章id>
const CCR = 'Claude Code Remote', JOB = 'trig_01LL7Z1yWJScqaW3SZYoQ3X4', STUCK = 20 * 60e3;

const S = { pubs: new Map(), job: null, firing: '', arts: new Map(), loaded: false, noStore: false, topics: null, terr: '', filter: '全部', run: null, pack: null, edit: null, hist: [], step: null, db: null, mcp: null, sample: null, limits: {}, ready: false };
const main = document.getElementById('main'), savedEl = document.getElementById('saved'), toastEl = document.getElementById('toast');

// ── 小工具 ───────────────────────────────────────
function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'value') e.value = v;
    else if (k === 'checked') e.checked = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...kids.flat(9).filter(x => x != null && x !== false));
  return e;
}
const btn = (label, fn, cls, props) => h('button', { type: 'button', class: cls, onclick: fn, ...props }, label);
const ext = (label, url, cls) => !Lib.isHttps(url) ? h('span', null, label) : h('a', { href: url, target: '_blank', rel: 'noopener', class: cls }, label);
let toastT;
function toast(t) { toastEl.textContent = t; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 3200); }
function sure(label, ask, fn, cls) { let on = false, t; const b = btn(label, () => { if (on) { clearTimeout(t); fn(); } else { on = true; b.textContent = ask; t = setTimeout(() => { on = false; b.textContent = label; }, 5000); } }, cls); return b; }
async function copy(text, what) {
  try { await navigator.clipboard.writeText(text); }
  catch {
    const t = h('textarea', { style: 'position:fixed;top:0;opacity:0' }); t.value = text; document.body.append(t); t.select();
    const ok = document.execCommand('copy'); t.remove();
    if (!ok) return toast('瀏覽器不讓網頁複製，請手動選取');
  }
  toast(`已複製${what}`);
}
const clone = x => JSON.parse(JSON.stringify(x));
const art = () => { const m = /^#art-(.+)$/.exec(location.hash); return m ? S.arts.get(m[1]) || null : null; };
const go = hash => { if (location.hash === hash) render(); else location.hash = hash; };

const SAMPLE_ERR = {
  not_granted: '你還沒允許這個頁面使用 Claude。重新整理頁面後再按一次，出現詢問時選允許。', sampling_disabled: '這個帳號目前不能在頁面裡使用 Claude。',
  rate_limited: '用量到上限，或短時間內用太多次。過一陣子再試。', session_expired: '登入過期了，請重新登入 claude.ai。', refused: 'Claude 不願意處理這個內容，請調整題目或參考資料。',
  prompt_too_large: '貼的資料太長，請刪短一點。', empty_completion: 'Claude 沒有寫出內容，請再試一次。', bad_json: 'Claude 回覆的格式不對，請再試一次。', no_facts: '找不到可靠的資料。請在「參考資料」貼內文，或寫下你的經驗，再試一次。'
};
const sErr = e => SAMPLE_ERR[e?.code] || '連線中斷了，請再試一次。';
const MCP_ERR = {
  needs_reauth: 'Notion 的登入過期了，請到 claude.ai 的「設定 → 連接器」重新連線。', server_not_connected: '這個帳號還沒連上 Notion，請到 claude.ai 的「設定 → 連接器」加入。',
  selection_required: '你有兩個 Notion 連接器，請先選一個。', not_in_manifest: '你沒有允許這個頁面使用 Notion。重新整理頁面後，出現詢問時選允許。', approval_required: '這個動作需要你按允許。',
  consent_required: '這個頁面需要你允許使用 Notion。', not_granted: '這個頁面需要你允許使用 Notion。', tool_error: 'Notion 沒有接受這個要求，選題庫的欄位可能改過。', blocked_by_policy: '這個帳號不能從頁面使用 Notion 的這項功能。'
};
const mErr = e => MCP_ERR[e?.code] || '暫時連不上 Notion，請稍後再試。';

// ── 儲存 ────────────────────────────────────────
const dirty = new Set(), seen = new Set(); let saveT, writing = null, tries = 0;
const say = t => { savedEl.textContent = t; };
function touch(a) { a.updatedAt = Date.now(); dirty.add(a.id); if (S.noStore) return say('這次不能儲存'); say('儲存中…'); clearTimeout(saveT); saveT = setTimeout(flush, 700); }
async function flush() {
  if (!S.db || writing || !S.loaded || !dirty.size) return;
  while (dirty.size) {
    const id = dirty.values().next().value, a = S.arts.get(id); dirty.delete(id); if (!a) continue;
    writing = id;
    try { await S.db.doc('articles/' + id).set(clone(a)); seen.add(id); tries = 0; }
    catch (e) {
      writing = null; dirty.add(id);
      if (e?.code === 'invalid_argument' || e?.code === 'quota_exceeded' || tries >= 3) say('沒有存到，請先把內容複製出來');
      else { tries++; say('還沒存到，稍後再試'); saveT = setTimeout(flush, 4000 * tries); }
      return;
    }
    writing = null;
  }
  say('已儲存'); paintPub();
}
async function remove(a) {
  S.arts.delete(a.id); dirty.delete(a.id); if (S.run?.id === a.id) S.run.ctl.abort(); go('#home');
  while (writing === a.id) await new Promise(r => setTimeout(r, 150));
  try { await S.db?.doc('articles/' + a.id).delete(); toast('已刪除'); } catch { toast('刪除失敗，請稍後再試'); }
}
function watchStore() {
  const slow = setTimeout(() => { if (!S.loaded) { say('還讀不到已存的文章'); } }, 10000);
  S.db.collection('articles').onSnapshot(snap => {
    let changed = !S.loaded; const ids = new Set();
    for (const d of snap.docs) {
      ids.add(d.id); seen.add(d.id);
      if (dirty.has(d.id) || writing === d.id) continue;
      const r = d.data(), l = S.arts.get(d.id);
      if (!l || (r.updatedAt || 0) > (l.updatedAt || 0)) { S.arts.set(d.id, { ...clone(r), id: d.id }); changed = true; }
    }
    if (!snap.metadata.fromCache) {
      clearTimeout(slow);
      for (const id of [...S.arts.keys()]) if (seen.has(id) && !ids.has(id) && !dirty.has(id) && writing !== id) { S.arts.delete(id); seen.delete(id); changed = true; }
    }
    if (!S.loaded && (!snap.metadata.fromCache || snap.docs.length)) { S.loaded = true; say(''); flush(); render(); return; }
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '');
    if (changed && S.loaded && !typing && !S.edit && !S.run) render();
  }, () => { clearTimeout(slow); S.noStore = true; S.loaded = true; say('這次不能儲存'); render(); });
}

// ── 一鍵上稿 ────────────────────────────────────
const JOB_ERR = {
  needs_reauth: 'Claude Code 的登入過期了，請到 claude.ai 的「設定 → 連接器」重新連線。', server_not_connected: '這個帳號的頁面連不到 Claude Code，暫時不能一鍵上稿。請用下面的手動方式。', server_not_found: '這個帳號的頁面連不到 Claude Code，暫時不能一鍵上稿。請用下面的手動方式。',
  consent_required: '要先允許這個頁面使用 Claude Code。再按一次，出現詢問時選允許。', not_granted: '要先允許這個頁面使用 Claude Code。再按一次，出現詢問時選允許。', not_in_manifest: '要先允許這個頁面使用 Claude Code。重新整理頁面後再按一次。', approval_required: '這個動作需要你按允許。再按一次，出現詢問時選允許。',
  blocked_by_policy: '這個帳號不能從頁面啟動 Claude Code。請用下面的手動方式。', tool_error: '上稿工作沒有啟動，可能已被刪除或停用。請告訴 Claude「一鍵上稿按了沒反應」。', cancelled: '已取消。', store: '文章還沒存好，請稍後再按一次。'
};
const sig = a => Lib.sig([a.seo.title, a.seo.slug, a.seo.desc, a.seo.cat, a.blocks.map(b => b.md)]);
const busy = p => /^(queued|working)$/.test(p?.state || ''), stuck = p => busy(p) && Date.now() - (p.at || 0) > STUCK;
const setPub = (id, d) => { const p = { ...S.pubs.get(id), ...d }; S.pubs.set(id, p); return S.db.doc('pub/' + id).set(clone(p)); };
function watchPubs() {
  let first = true;
  S.db.collection('pub').onSnapshot(snap => {
    let changed = first; first = false;
    for (const d of snap.docs) { const r = clone(d.data()), l = S.pubs.get(d.id); if (JSON.stringify(r) !== JSON.stringify(l)) { S.pubs.set(d.id, r); changed = true; } landed(d.id); }
    if (changed) paintPub();
  }, () => {});
}
// 社群同步的開關。Pabbly 的網址放在 secrets/pabbly，只有上稿工作會讀，這一頁不碰
const SOCIAL = { dry: '先看內容，不送出', live: '公開後自動發 FB 和 IG', off: '關閉' };
const SOCIAL_END = { sent: '貼文已交給 Pabbly。請到 FB 粉專和 IG 看有沒有出現。', dry: '這次只產生貼文內容，沒有送出。', blocked: '貼文沒有送出：', failed: '貼文沒有送出：', unknown: '不確定貼文有沒有送到，請先到 FB 粉專和 IG 看。為了避免重複發文，不會自動再送。' };
function watchSocial() {
  S.db.collection('settings').onSnapshot(snap => { const d = snap.docs.find(x => x.id === 'social')?.data(), m = d?.mode in SOCIAL ? d.mode : 'off'; if (m !== S.social) { S.social = m; paintPub(); } }, () => {});
}
async function setSocial(m) {
  const old = S.social; S.social = m; paintPub();
  try { await S.db.doc('settings/social').set({ mode: m, at: Date.now() }); toast(m === 'live' ? '之後公開文章，會自動發到 FB 和 IG' : m === 'off' ? '社群同步已關閉' : '之後公開文章，只產生貼文內容'); } catch { S.social = old; paintPub(); toast('設定沒有存到，請再試一次'); }
}
// 送出前的樣子：標題、網址、圖片來自草稿，貼文文字用這一頁最新的
function socialBox(a, p) {
  const m = S.social || 'off', d = m !== 'off' && p.social?.payload, s = a.seo, fb = (s.fb || '').trim(), ig = (s.ig || '').trim() || fb, warn = p.social?.state === 'blocked' ? p.social.msg : '', row = (k, v) => [h('dt', null, k), h('dd', null, v || '（空白）')];
  return h('div', { class: 'soc' }, h('label', { for: 'soc-mode' }, '公開時同步 FB 和 IG'), h('select', { id: 'soc-mode', onchange: e => setSocial(e.target.value) }, Object.entries(SOCIAL).map(([k, t]) => h('option', { value: k, selected: k === m }, t))),
    warn && m !== 'off' ? h('p', { class: 'err' }, `貼文現在送不出去：${warn}。`) : null,
    d ? h('details', { id: 'soc-see' }, h('summary', null, '看會送出的內容'), h('dl', null, row('標題', d.title), row('標籤', d.tags), row('文章網址', d.permalink), row('圖片', d.image_url ? ext(d.image_url.split('/').pop(), d.image_url) : ''), row('FB 貼文', fb ? (fb.includes(d.permalink) ? fb : `${fb}\n\n${d.permalink}`) : d.fb_content), row('IG 貼文', ig || d.ig_caption)), h('p', { class: 'hint' }, 'IG 結尾的首頁網址由 Pabbly 自動加上。貼文文字在下面修改。')) : null);
}
// 公開完成後，文章和 Notion 由這一頁標成已發布
async function landed(id) {
  const a = S.arts.get(id), p = S.pubs.get(id);
  if (!a || p?.state !== 'live' || !Lib.isHttps(p.liveUrl) || (a.step === 'done' && a.liveUrl)) return;
  a.liveUrl = p.liveUrl; a.step = 'done'; if (art() === a) S.step = 'post'; touch(a); render();
  if (a.notionUrl && S.mcp) try { await setNotion(a.notionUrl, { 狀態: '已發布', 成品網址: p.liveUrl }); S.topics = S.topics?.filter(t => t.url !== a.notionUrl) || null; } catch (e) { toast('Notion 沒有更新：' + mErr(e)); }
}
async function fire(a, act) {
  const old = clone(S.pubs.get(a.id) || {}); if (S.firing || (busy(old) && !stuck(old))) return;
  S.firing = a.id; paintPub(); const run = Date.now().toString(36); let sent = false;
  try {
    clearTimeout(saveT); await flush(); for (let i = 0; i < 40 && writing; i++) await new Promise(r => setTimeout(r, 150));
    if (S.noStore || dirty.has(a.id) || writing) throw { code: 'store' };
    try { await setPub(a.id, { act, run, state: 'queued', step: '', msg: '', at: Date.now(), sig: sig(a), title: a.seo.title }); } catch { throw { code: 'store' }; }
    sent = true; await S.mcp.callTool(CCR, 'fire_trigger', { trigger_id: JOB, text: `${act} ${a.id} ${run}` });
  } catch (e) {
    // 回應斷掉時工作可能已經啟動，所以保留等待狀態，不讓人重複按
    if (sent && /^(upstream_error|server_unavailable)$/.test(e?.code || '') && !e.retryable) toast('已送出，等工作回報進度');
    else { const p = { ...old, state: 'error', step: '', at: Date.now(), msg: JOB_ERR[e?.code] || '沒有送出去，請再試一次。', act }; S.pubs.set(a.id, p); if (sent) S.db.doc('pub/' + a.id).set(clone(p)).catch(() => {}); }
  }
  S.firing = ''; paintPub();
}
function pubBox(a) {
  const p = S.pubs.get(a.id) || {}, box = (...k) => h('section', { id: 'pub', class: 'pub', 'aria-live': 'polite' }, ...k), n = left(a).length, s = a.seo;
  if (a.oldId > 0 || (a.step === 'done' && p.state !== 'live')) return null;
  const links = p.postId ? [Lib.isHttps(p.previewUrl) ? ext('看預覽', p.previewUrl, 'btn') : null, Lib.isHttps(p.editUrl) ? ext('在 WordPress 修改', p.editUrl, 'btn') : null] : [];
  const notes = p.notes?.length ? h('div', null, h('b', null, '請你看一下'), h('ul', null, p.notes.map(t => h('li', null, String(t))))) : null;
  const can = S.mcp && S.job !== false && !S.noStore, off = S.firing === a.id, miss = !s.title.trim() || !s.slug.trim() || !s.desc.trim() ? '標題、網址代稱和摘要都要填。' : !s.cat ? '請先在下面選分類。' : '';
  const up = (label, cls) => btn(off ? '送出中…' : label, () => fire(a, '上稿'), cls, { id: 'pub-up', disabled: off || !!miss });
  const pubBtn = () => { const b = sure('公開文章', S.social === 'live' ? '確定公開，並發到 FB 和 IG？再按一次' : '確定公開？再按一次', () => fire(a, '公開'), 'main'); b.disabled = off; return b; };
  if (p.state === 'live') return box(h('h2', null, '已公開'), h('p', null, ext(p.liveUrl, p.liveUrl)), p.social?.state in SOCIAL_END ? h('p', { class: /^(blocked|failed|unknown)$/.test(p.social.state) ? 'err' : 'hint' }, SOCIAL_END[p.social.state] + (/^(blocked|failed)$/.test(p.social.state) ? `${p.social.msg}。可以用下面的按鈕複製後自己發。` : '')) : null, notes);
  if (busy(p) && !stuck(p)) return box(h('h2', null, p.act === '公開' ? '正在公開' : '正在上稿'), h('p', { class: 'spin' }, h('i'), p.state === 'queued' ? '已送出，等 Claude 開始' : p.step || '處理中'), h('p', { class: 'hint' }, p.act === '公開' ? '通常幾分鐘內完成。' : '配圖要一點時間，可以先關掉這一頁。做完會通知你。'));
  if (!can) return box(h('h2', null, '一鍵上稿'), h('p', { class: 'hint' }, S.noStore ? '這次不能儲存，所以不能一鍵上稿。請用下面的手動方式。' : S.mcp === null && !S.ready ? '正在連線…' : JOB_ERR.server_not_connected));
  if (n) return box(h('h2', null, '一鍵上稿'), h('p', null, `還有 ${n} 處沒有確認，處理完才能上稿。`), h('div', { class: 'row' }, btn('回到看稿', () => { S.step = 'review'; render(); }, 'main')));
  const bad = stuck(p) ? '超過 20 分鐘沒有回報，可能中斷了。先看 WordPress 有沒有草稿，再重新上稿。' : p.state === 'error' ? p.msg || '上稿沒有完成。' : '', err = bad ? h('p', { class: 'err' }, bad) : null, warn = miss ? h('p', { class: 'hint' }, miss) : null;
  if (!p.postId) return box(h('h2', null, '一鍵上稿'), err, h('p', null, 'Claude 會畫封面和內文圖，把文章存成 WordPress 草稿。你看過再公開。'), h('div', { class: 'row' }, up(bad ? '重新上稿' : '上稿到 WordPress', 'main')), warn, h('p', { class: 'hint' }, '每按一次都會用到你的 Claude 用量。'));
  const old = p.srcSig && p.srcSig !== sig(a);
  return box(h('h2', null, '草稿好了'), err, old ? h('p', { class: 'err' }, '存成草稿後，你又改過這裡的文章。重新上稿，草稿才會更新。') : null, old ? null : h('p', null, `${p.imgs ? `配了 ${p.imgs} 張圖。` : ''}看過預覽，沒問題就公開。`), notes, old ? null : socialBox(a, p), h('div', { class: 'row' }, links, old ? up('重新上稿', 'main') : pubBtn()), warn,
    old ? null : h('div', { class: 'row' }, up('重新上稿', 'link'), h('span', { class: 'hint' }, '會用這裡的文章蓋掉草稿。你在 WordPress 改過的話，不會蓋掉。')));
}
function paintPub() { const a = art(), e = document.getElementById('pub'); if (!a?.seo) return; if (!e) { const n = pubBox(a); if (n) main.querySelector('.post')?.prepend(n); return; } const f = e.contains(document.activeElement) ? document.activeElement.id : '', n = pubBox(a); if (n) e.replaceWith(n); else e.remove(); if (f) document.getElementById(f)?.focus({ preventScroll: true }); }

// ── Notion ──────────────────────────────────────
function payload(r) { let p = r?.payload ?? r?.structuredContent ?? r?.content?.find?.(c => c.type === 'text')?.text; if (typeof p === 'string') p = Lib.json(p) || { text: p }; return p || {}; }
async function loadTopics(fresh) {
  if (!S.mcp) { S.terr = '這裡讀不到 Notion。請從 claude.ai 打開這一頁。'; return render(); }
  S.topics = null; S.terr = ''; if (fresh) render();
  try {
    const r = payload(await S.mcp.callTool(NOTION, 'notion-query-data-sources', { data: { mode: 'rows', data_source_url: DS, limit: 100 } }, fresh ? { cache: { refresh: true } } : undefined));
    if (!Array.isArray(r.results)) throw { code: 'tool_error' };
    S.topics = r.results.map(x => ({
      title: Lib.str(x['題目'], 200), kw: Lib.str(x['目標關鍵字'], 300), why: Lib.str(x['為什麼選'], 600), type: Lib.str(x['類型'], 20) || '教學', pri: Lib.str(x['優先度'], 4), stat: Lib.str(x['狀態'], 10) || '待選',
      dc: x['可導回 DC Films'] === '__YES__', old: +(/[?&]p=(\d+)/.exec(Lib.str(x['對應舊文'], 300)) || [])[1] || 0, url: Lib.str(x.url, 300), date: Lib.str(x['date:選題日期:start'], 10)
    })).filter(t => t.title && t.stat in STAT).sort((a, b) => STAT[a.stat] - STAT[b.stat] || (PRI[a.pri] ?? 3) - (PRI[b.pri] ?? 3) || b.dc - a.dc || !!a.old - !!b.old || b.date.localeCompare(a.date));
  } catch (e) { S.terr = mErr(e); }
  if (!art()) render();
}
async function setNotion(url, props) { await S.mcp.callTool(NOTION, 'notion-update-page', { page_id: url, command: 'update_properties', properties: props }); }
async function readBrief(a) {
  if (a.brief != null || !a.notionUrl || !S.mcp) return;
  try { const t = String(payload(await S.mcp.callTool(NOTION, 'notion-fetch', { id: a.notionUrl })).text || ''); a.brief = (/<content>([\s\S]*?)<\/content>/.exec(t)?.[1] || '').trim().slice(0, 12000); touch(a); } catch { /* 沒有筆記也能寫 */ }
}

// ── 舊文資料 ─────────────────────────────────────
const file = {}; const load = n => file[n] ||= fetch(n).then(r => { if (!r.ok) throw 0; return r.json(); }).catch(() => { delete file[n]; return []; });

// ── 寫稿流程 ─────────────────────────────────────
function create(t) {
  const a = { id: Lib.uid('a'), title: t.title, kw: t.kw || '', type: t.type || '教學', why: t.why || '', dc: !!t.dc, notionUrl: t.url || '', oldId: t.old || 0, brief: null, notes: '', refs: '', len: 'normal', facts: null, angle: '', gaps: [], blocks: null, flags: [], seo: null, step: 'prep', liveUrl: '', createdAt: Date.now(), updatedAt: Date.now() };
  S.arts.set(a.id, a); touch(a); S.step = 'prep'; go('#art-' + a.id); readBrief(a).then(() => { const n = document.getElementById('brief'); if (n && a.brief) { n.querySelector('pre').textContent = a.brief; n.hidden = false; } });
}
const open = a => { S.step = null; S.edit = null; go('#art-' + a.id); };

async function run(a, from) {
  if (S.run && !S.run.err) return toast('另一篇還在寫，請等它寫完');
  if (!S.sample) return toast('這裡不能使用 Claude，請從 claude.ai 打開這一頁');
  const R = S.run = { id: a.id, stage: from, ctl: new AbortController(), t0: Date.now(), text: '', err: '' }, signal = R.ctl.signal;
  S.step = 'prep'; S.edit = null; render(); scrollTo(0, 0);
  const tick = setInterval(paintRun, 1000);
  const stage = s => { R.stage = s; R.t0 = Date.now(); R.text = ''; if (art() === a) render(); };
  try {
    if (from === 'find') {
      if (a.notionUrl && S.mcp) setNotion(a.notionUrl, { 狀態: '製作中' }).catch(() => toast('Notion 的狀態沒有改到，不影響寫稿'));
      await readBrief(a);
      const web = !!S.limits.webSearch, r = await S.sample(Prompts.research(a), { signal, cache: false, ...(web ? { webSearch: true } : {}) });
      const j = Lib.json(r.text); if (!j) throw { code: 'bad_json' };
      a.noWeb = !web; a.facts = Lib.facts(j, r.sources).filter(f => web || f.user); a.angle = Lib.str(j.angle, 300); a.gaps = (Array.isArray(j.gaps) ? j.gaps : []).map(x => Lib.str(x, 300)).filter(Boolean).slice(0, 8);
      if (!a.facts.length && !a.notes.trim()) { a.facts = null; throw { code: 'no_facts' }; }
      touch(a); from = 'draft'; stage('draft');
    }
    if (from === 'draft') {
      const posts = await load('posts.json'), links = Lib.related(a.title + ' ' + a.kw, posts, 8, a.oldId);
      const old = a.oldId ? (await load('posts-text.json')).find(p => p.id === a.oldId)?.x || '' : '';
      const r = await S.sample(Prompts.draft(a, old, links), { signal, modelTier: 'complex', cache: false, onText: ({ text }) => { R.text = text; paintRun(); } });
      const allowed = [...links.map(p => p.u), ...a.facts.map(f => f.url), ...(a.refs.match(/https:\/\/[^\s)」】]+/g) || [])].filter(Boolean);
      const mds = Lib.split(Lib.clean(r.text, a.facts.length, allowed)); if (mds.length < 3) throw { code: 'empty_completion' };
      a.blocks = mds.map(md => ({ id: Lib.uid('b'), md })); a.flags = terms(a.blocks); a.cut = !!r.truncated; a.checked = false; a.seo = null; S.hist = [];
      touch(a); from = 'check'; stage('check');
    }
    if (from === 'check') await check(a, signal);
    a.step = 'review'; touch(a); S.run = null;
    if (art() === a) { S.step = 'review'; render(); scrollTo(0, 0); } else { render(); toast(`《${a.title}》寫好了`); }
  } catch (e) {
    if (e?.code === 'cancelled') { S.run = null; if (a.blocks) S.step = a.step = 'review'; } else { R.err = sErr(e); if (!e?.code) console.error(e); }
    render();
  } finally { clearInterval(tick); }
}
const terms = blocks => blocks.flatMap(b => Lib.lint(b.md).map(t => ({ id: Lib.uid('f'), b: b.id, quote: t.quote, verdict: 'term', why: '這是中國用語。', fix: t.fix, url: '', done: false })));
async function check(a, signal) {
  const web = !!S.limits.webSearch, before = a.blocks.map(b => b.md).join('\n');
  const r = await S.sample(Prompts.check(a, a.blocks, web), { signal, cache: false, ...(web ? { webSearch: true } : {}) });
  const j = Lib.json(r.text); if (!j) throw { code: 'bad_json' };
  const kept = a.flags.filter(f => f.done), fresh = [...Lib.flags(j, a.blocks), ...terms(a.blocks)].filter(f => !kept.some(k => k.b === f.b && k.quote === f.quote));
  a.flags = [...kept, ...fresh]; a.checked = true; a.checkWeb = web;
  if (before === a.blocks.map(b => b.md).join('\n')) a.blocks.forEach(b => { delete b.changed; });
  touch(a);
}
async function makePack(a) {
  if (S.pack) return; const P = S.pack = { id: a.id, err: '' }; S.step = a.step = 'post'; S.edit = null; touch(a); render(); scrollTo(0, 0);
  try {
    if (!S.sample) throw { code: 'sampling_disabled' };
    const j = await S.sample.json(Prompts.pack(a, a.blocks.map(b => b.md), Object.keys(CATS)), { cache: false });
    const titles = (Array.isArray(j?.titles) ? j.titles : []).map(t => Lib.str(t, 80)).filter(Boolean).slice(0, 3); if (!titles.length) throw { code: 'bad_json' };
    a.seo = { titles, title: a.oldId ? a.title : titles[0], slug: Lib.slug(j.slug), desc: Lib.str(j.desc, 200), cat: j.category in CATS ? j.category : '', images: (Array.isArray(j.images) ? j.images : []).slice(0, 6).map(i => ({ where: Lib.str(i?.where, 100), what: Lib.str(i?.what, 200), alt: Lib.str(i?.alt, 120) })), fb: Lib.str(j.fb, 800), ig: Lib.str(j.ig, 1200) };
    S.pack = null; touch(a);
  } catch (e) { P.err = sErr(e?.code === 'invalid_json' ? { code: 'bad_json' } : e); }
  if (art() === a) render();
  if (P.err) S.pack = null;
}

// ── 畫面：首頁 ────────────────────────────────────
const ofTopic = t => [...S.arts.values()].find(a => a.notionUrl && a.notionUrl.replace(/\?.*/, '') === t.url.replace(/\?.*/, ''));
const stageName = a => S.run?.id === a.id && !S.run.err ? '正在寫' : a.step === 'post' ? '準備上稿' : a.blocks ? (left(a).length ? `還有 ${left(a).length} 處要確認` : '看稿') : '還沒開始寫';
const left = a => (a.flags || []).filter(f => !f.done);
function startBtn(t, cls) { const a = ofTopic(t); return a ? btn('繼續', () => open(a), cls, { 'aria-label': `繼續寫：${t.title}` }) : btn('寫這篇', () => create(t), cls, { 'aria-label': `寫這篇：${t.title}` }); }

function home() {
  const doing = [...S.arts.values()].filter(a => a.step !== 'done').sort((a, b) => b.updatedAt - a.updatedAt), done = [...S.arts.values()].filter(a => a.step === 'done').sort((a, b) => b.updatedAt - a.updatedAt);
  const list = S.topics || [], top = list.find(t => !ofTopic(t)), own = h('input', { id: 'own', placeholder: '例如：空拍機在台灣要怎麼申請？', maxlength: 120, autocomplete: 'off' });
  const kinds = ['全部', ...new Set(list.map(t => t.type))]; if (!kinds.includes(S.filter)) S.filter = '全部';
  const row = t => h('li', null, h('div', null,
    h('div', { class: 'meta' }, t.pri === '高' ? h('b', null, '優先') : null, t.pri === '高' ? '，' : '', t.type, t.dc ? '，可導回 DC Films' : '', t.stat !== '待選' ? `，${t.stat}` : ''),
    h('h3', null, t.title), h('p', null, t.why)),
    h('div', { class: 'row' }, startBtn(t), ofTopic(t) ? null : sure('不做', '確定不做？', async () => { try { await setNotion(t.url, { 狀態: '不做' }); S.topics = S.topics.filter(x => x !== t); render(); toast('已在 Notion 標成「不做」'); } catch (e) { toast(mErr(e)); } }, 'link')));
  return [
    h('section', { class: 'hero' }, h('div', { class: 'wrap' },
      h('div', null, top
        ? [h('span', { class: 'tag' }, '建議先寫'), h('h1', null, top.title), h('p', null, top.why), h('div', { class: 'row' }, startBtn(top, 'main'), ext('看 Notion 筆記', top.url, 'btn onblack'))]
        : [h('h1', null, '今天寫哪一篇？'), h('p', null, S.terr || (S.topics ? '選題庫的題目都開始寫了。可以在旁邊輸入自己的題目。' : '正在讀取 Notion 選題庫。如果跳出詢問，請選允許。'))]),
      h('aside', null,
        doing.length ? h('div', null, h('h2', null, '進行中'), h('ul', { class: 'doing' }, doing.slice(0, 5).map(a => h('li', null, h('a', { href: '#art-' + a.id, onclick: () => { S.step = null; S.edit = null; } }, h('span', null, a.title), h('small', null, stageName(a))))))) : null,
        h('form', { onsubmit: e => { e.preventDefault(); const t = own.value.trim(); if (t) create({ title: t }); else own.focus(); } }, h('h2', null, h('label', { for: 'own', style: 'margin:0;font:inherit' }, '寫自己的題目')), own, h('div', { class: 'row', style: 'margin-top:12px' }, h('button', { type: 'submit' }, '用這個題目')))))),
    h('section', { class: 'lib' }, h('div', { class: 'wrap' },
      h('div', { class: 'head' }, h('h2', null, '選題庫'), h('div', { class: 'row' }, kinds.length > 2 ? kinds.map(k => btn(k, () => { S.filter = k; render(); }, 'chip', { 'aria-pressed': String(S.filter === k) })) : null, btn('重新讀取', () => loadTopics(true), 'link'), ext('在 Notion 打開', LIB_URL))),
      S.terr ? h('div', { class: 'err' }, S.terr, h('div', null, btn('再試一次', () => loadTopics(true)))) : !S.topics ? h('p', { class: 'hint' }, '正在讀取…') :
        list.length ? h('ul', { class: 'topics' }, list.filter(t => t !== top && (S.filter === '全部' || t.type === S.filter)).map(row)) : h('p', null, '選題庫目前沒有待寫的題目。每週一早上會自動補新的。'),
      doing.length > 5 || done.length ? h('details', { style: 'margin-top:32px' }, h('summary', null, `所有文章（${doing.length + done.length}）`), h('ul', { class: 'topics' }, [...doing, ...done].map(a => h('li', null, h('div', null, h('div', { class: 'meta' }, a.step === 'done' ? '已發布' : stageName(a)), h('h3', null, a.seo?.title || a.title)), btn('打開', () => open(a)))))) : null))
  ];
}

// ── 畫面：一篇文章 ──────────────────────────────────
const STEPS = [['prep', '準備'], ['review', '看稿'], ['post', '上稿']];
function article(a) {
  const st = S.step || (a.step === 'done' ? 'post' : a.step) || 'prep', running = S.run?.id === a.id;
  const can = { prep: true, review: !!a.blocks && !running, post: !!a.seo && !running };
  return h('div', { class: 'art' }, h('div', { class: 'wrap' },
    h('a', { href: '#home' }, '回到所有題目'), h('h1', null, a.title),
    h('nav', { class: 'steps', 'aria-label': '步驟' }, STEPS.map(([k, n]) => btn(n, () => { S.step = k; S.edit = null; render(); }, '', { disabled: !can[k] && k !== st, 'aria-current': st === k ? 'step' : null }))),
    running ? runView(a) : st === 'review' && a.blocks ? review(a) : st === 'post' ? post(a) : prep(a)));
}

function prep(a) {
  const f = (k, tag, props) => h(tag, { id: 'f-' + k, value: a[k], oninput: e => { a[k] = e.target.value; touch(a); }, ...props });
  const start = () => { if (!a.title.trim()) return document.getElementById('f-title').focus(); run(a, 'find'); };
  return h('div', { class: 'form' },
    h('div', { class: 'exp' }, h('label', { for: 'f-notes' }, '你的經驗'), h('p', { class: 'hint' }, '這一欄最影響品質。隨便寫幾句就好：遇過什麼失敗？實際花了多少時間或預算？客戶或學生最常誤會什麼？這裡的內容會寫進文章，所以不要寫客戶名稱或不能公開的價格。'),
      f('notes', 'textarea', { placeholder: '例如：上次拍工廠形象片，光是等產線停機就花了半天，報價單上根本沒寫到這一項。', maxlength: 12000 })),
    h('div', null, h('label', { for: 'f-refs' }, '參考資料（可以不填）'), f('refs', 'textarea', { placeholder: '貼上文章內文，或一行一個網址', maxlength: 30000 }), h('p', { class: 'hint' }, '貼內文比貼網址可靠，因為 Claude 不能直接打開網址。這裡的內容會拿去上網搜尋，不要貼沒公開的資料。')),
    h('details', { open: !a.title || !a.notionUrl }, h('summary', null, '題目和長度'), h('div', { class: 'form', style: 'gap:16px;margin-top:8px' },
      h('div', null, h('label', { for: 'f-title' }, '題目'), f('title', 'input', { maxlength: 120, onchange: () => { document.querySelector('.art h1').textContent = a.title; } })),
      h('div', null, h('label', { for: 'f-kw' }, '目標關鍵字'), f('kw', 'input', { maxlength: 300, placeholder: '用頓號分開' })),
      h('div', null, h('label', { for: 'f-type' }, '類型'), h('select', { id: 'f-type', onchange: e => { a.type = e.target.value; touch(a); } }, ['教學', '更新舊文', '新聞', '人物'].map(t => h('option', { selected: a.type === t }, t)))),
      h('div', null, h('label', { for: 'f-len' }, '長度'), h('select', { id: 'f-len', onchange: e => { a.len = e.target.value; touch(a); } }, [['short', '短，約 1,250 字'], ['normal', '一般，約 2,250 字（和舊文章差不多）'], ['long', '長，約 3,000 字']].map(([v, n]) => h('option', { value: v, selected: a.len === v }, n)))))),
    h('details', { id: 'brief', hidden: !a.brief }, h('summary', null, '選題時的筆記'), h('pre', { class: 'note' }, a.brief || '')),
    a.oldId ? h('p', null, '這篇是更新舊文，Claude 會先讀過原本的內容。', ext('看舊文', `${SITE}/?p=${a.oldId}`)) : null,
    h('div', { class: 'row' }, a.blocks ? sure('重新寫一篇', '會蓋掉現在的稿子，確定？', start, 'main') : btn('開始寫稿', start, 'main'), !a.blocks && a.facts ? btn('用上次找到的資料接著寫', () => run(a, 'draft')) : null),
    h('p', { class: 'hint', style: 'margin-top:-14px' }, 'Claude 會依序找資料、寫初稿、逐段查證，通常要幾分鐘，會用到你的 Claude 額度。寫的時候請讓這一頁開著。', a.notionUrl ? 'Notion 上的狀態會改成「製作中」。' : ''),
    h('div', null, sure('刪除這篇', '刪掉就救不回來，確定？', () => remove(a), 'link')));
}

const RUN = [['find', '找資料'], ['draft', '寫初稿'], ['check', '逐段查證']];
function runView(a) {
  const R = S.run, at = RUN.findIndex(x => x[0] === R.stage);
  return h('div', { class: 'run' },
    h('ol', null, RUN.map(([k, n], i) => h('li', { class: i < at ? 'ok' : i === at && !R.err ? 'on' : 'wait' }, h('i'), h('span', null, n, i === 0 && at > 0 && a.facts ? `，找到 ${a.facts.length} 條` : ''), h('small', { id: i === at ? 'clock' : null }, i < at ? '完成' : '')))),
    R.err ? h('div', { class: 'err', role: 'alert' }, R.err, h('div', { class: 'row' }, btn('從這一步再試', () => run(a, R.stage), 'main'), btn('回到準備', () => { S.run = null; S.step = 'prep'; render(); }), a.blocks ? btn('先看稿，不查證', () => { S.run = null; S.step = a.step = 'review'; touch(a); render(); }) : null))
      : [R.stage === 'draft' ? h('div', { class: 'live', id: 'live', tabindex: 0, 'aria-label': '初稿內容' }, R.text || 'Claude 正在構思…') : h('p', { class: 'hint' }, R.stage === 'find' ? 'Claude 正在搜尋和比對來源。' : '另一輪 Claude 正在當查證編輯，逐段找出可疑的地方。'), h('div', null, btn('停止', () => R.ctl.abort()))]);
}
function paintRun() {
  const R = S.run; if (!R || R.err) return; const c = document.getElementById('clock'), l = document.getElementById('live');
  if (c) { const s = Math.round((Date.now() - R.t0) / 1000); c.textContent = s < 60 ? `${s} 秒` : `${Math.floor(s / 60)} 分 ${s % 60} 秒`; }
  if (l && R.text) { const end = l.scrollHeight - l.scrollTop - l.clientHeight < 60; l.textContent = R.text; if (end) l.scrollTop = l.scrollHeight; }
}

// 看稿
function inl(nodes, a) {
  return nodes.map(n => n.t === 'text' ? n.s : n.t === 'b' ? h('strong', null, inl(n.c, a)) : n.t === 'a' ? (Lib.isHttps(n.href) ? ext(n.s, n.href) : n.s) : h('sup', { class: 'c' }, btn(String(n.n), e => { e.stopPropagation(); const s = document.getElementById('s-' + n.n); s?.scrollIntoView({ block: 'center', behavior: 'smooth' }); s?.classList.add('at'); setTimeout(() => s?.classList.remove('at'), 2000); }, 'cite', { 'aria-label': `來源 ${n.n}` })));
}
function body(md, a) {
  const b = Lib.parse(md), t = s => inl(Lib.inline(s), a);
  if (b.type === 'h') return h('h' + b.level, null, b.text);
  if (b.type === 'ul' || b.type === 'ol') return h(b.type, null, b.items.map(x => h('li', null, t(x))));
  if (b.type === 'quote') return h('blockquote', null, h('p', null, t(b.text)));
  if (b.type === 'table') return h('div', { class: 'scroll' }, h('table', null, h('thead', null, h('tr', null, b.head.map(c => h('th', null, t(c))))), h('tbody', null, b.rows.map(r => h('tr', null, r.map(c => h('td', null, t(c))))))));
  return h('p', null, t(b.text));
}
const snap = a => { S.hist.push({ id: a.id, blocks: clone(a.blocks), flags: clone(a.flags) }); if (S.hist.length > 40) S.hist.shift(); };
function undo(a) { const i = S.hist.findLastIndex(x => x.id === a.id); if (i < 0) return; const x = S.hist.splice(i, 1)[0]; a.blocks = x.blocks; a.flags = x.flags; S.edit = null; touch(a); render(); toast('已復原'); }
function setMd(a, b, md) {
  const parts = Lib.split(md), i = a.blocks.indexOf(b); snap(a); b = a.blocks[i];
  if (!parts.length) { a.blocks.splice(i, 1); a.flags.forEach(f => { if (f.b === b.id) f.done = true; }); return; }
  b.md = parts[0]; b.changed = true; a.blocks.splice(i + 1, 0, ...parts.slice(1).map(m => ({ id: Lib.uid('b'), md: m, changed: true })));
  a.flags.forEach(f => { if (f.b === b.id && f.quote && !b.md.includes(f.quote)) f.done = true; });
}

function flagBox(a, b, f) {
  const act = fn => () => { snap(a); fn(); touch(a); repaint(a, b); };
  return h('div', { class: 'flag' + (f.verdict === 'wrong' ? '' : ' soft'), 'data-f': f.id },
    h('p', null, h('b', { class: 'v' }, Lib.VERDICT[f.verdict]), '：', f.quote ? h('q', null, Lib.plain(f.quote)) : '這一段'), f.why ? h('p', null, f.why, ' ', f.url ? ext('看來源', f.url) : null) : null,
    f.fix ? h('p', null, '建議改成：', h('ins', null, Lib.plain(f.fix))) : null,
    h('div', { class: 'row' }, f.fix && b.md.includes(f.quote) ? btn('照這樣改', act(() => { b.md = Lib.clean(Lib.swap(b.md, f.quote, f.fix), a.facts?.length || 0, [...b.md.matchAll(/\]\((https:[^)]+\)?)\)/g)].map(m => m[1])); f.done = true; a.flags.forEach(o => { if (o.b === b.id && o.quote && !b.md.includes(o.quote)) o.done = true; }); }), 'main') : null,
      btn('自己改', () => { S.edit = b.id; repaint(a, b); document.getElementById('ed')?.focus(); }), btn('沒問題，留著', act(() => { f.done = true; }))));
}
function editor(a, b) {
  const ta = h('textarea', { id: 'ed', value: b.md, 'aria-label': '這一段的文字' }), ask = h('input', { id: 'ask', placeholder: '例如：舉一個實際拍攝的例子', 'aria-label': '告訴 Claude 怎麼改', maxlength: 500 }), msg = h('p', { class: 'hint' });
  const close = () => { S.edit = null; }, save = () => { if (ta.value.trim() !== b.md) { setMd(a, b, ta.value); touch(a); } close(); render(); };
  const ai = async q => {
    if (!q.trim()) return ask.focus(); if (!S.sample) return toast('這裡不能使用 Claude');
    const all = box.querySelectorAll('button,input,textarea'); all.forEach(x => { x.disabled = true; }); msg.textContent = 'Claude 正在改…';
    try {
      const cur = a.blocks.map(x => x === b ? { ...x, md: ta.value } : x), r = await S.sample(Prompts.rewrite(a, cur, a.blocks.indexOf(b), q), { cache: false });
      const keep = [...ta.value.matchAll(/\]\((https:(?:[^\s()]|\([^\s()]*\))+)\)/g)].map(m => m[1]); ta.value = Lib.clean(r.text.replace(/^〈\d+〉/, ''), a.facts?.length || 0, keep).trim(); msg.textContent = '改好了。滿意就按「完成」，不滿意可以再改。';
    } catch (e) { msg.textContent = sErr(e); }
    all.forEach(x => { x.disabled = false; });
  };
  const box = h('div', { class: 'edit' }, ta, h('p', { class: 'hint' }, '**兩個星號**是粗體，[1] 是來源編號，上稿時會自動拿掉。'),
    h('div', { class: 'row' }, btn('完成', save, 'main'), btn('取消', () => { close(); repaint(a, b); }), btn('刪除這段', () => { setMd(a, b, ''); touch(a); close(); render(); toast('已刪除，可以按「復原」'); }, 'link')),
    h('div', null, h('label', { for: 'ask' }, '請 Claude 改'), h('form', { class: 'row', onsubmit: e => { e.preventDefault(); ai(ask.value); } }, h('div', { style: 'flex:1 1 220px' }, ask), h('button', { type: 'submit' }, '送出')),
      h('div', { class: 'row', style: 'margin-top:10px' }, [['縮短', '縮短到一半，留下最重要的資訊'], ['更口語', '改得更口語自然，像跟學生說明'], ['改白話', '把專有名詞解釋清楚，讓外行人也看得懂']].map(([n, q]) => btn(n, () => ai(q), 'chip')))), msg);
  setTimeout(() => { ta.style.height = Math.min(ta.scrollHeight + 4, 420) + 'px'; });
  return box;
}
function blockEl(a, b) {
  const fs = left(a).filter(f => f.b === b.id), ed = S.edit === b.id;
  return h('div', { id: 'w-' + b.id }, ed ? editor(a, b) : h('div', { class: 'blk' + (fs.some(f => f.verdict === 'wrong') ? ' hit' : '') }, body(b.md, a), btn('改', () => { const p = S.edit && a.blocks.find(x => x.id === S.edit); const dirtyEd = p && document.getElementById('ed')?.value.trim() !== p.md; if (dirtyEd) return toast('先完成上一段的修改'); S.edit = b.id; if (p) repaint(a, p); repaint(a, b); document.getElementById('ed')?.focus(); }, 'pen', { 'aria-label': '改這一段' })), ed ? null : fs.map(f => flagBox(a, b, f)));
}
function repaint(a, b) { const w = document.getElementById('w-' + b.id); if (!w) return render(); w.replaceWith(blockEl(a, b)); document.getElementById('bar')?.replaceWith(bar(a)); mark(a); }
let ask2 = false;
function bar(a) {
  const n = left(a).length, ch = a.blocks.filter(b => b.changed).length, go2 = () => { ask2 = false; makePack(a); };
  return h('div', { class: 'bar', id: 'bar' }, h('div', { class: 'row' },
    h('strong', { class: n ? 'todo' : '' }, ask2 ? `還有 ${n} 處沒確認，要直接上稿嗎？` : n ? `還有 ${n} 處要確認` : a.checked ? '都確認過了' : '這篇還沒查證'),
    ask2 ? [btn('先回去看', () => { ask2 = false; repaintBar(a); jump(a); }, 'main'), btn('直接上稿', go2)] : [
      n ? btn('下一處', () => jump(a)) : null, S.hist.some(x => x.id === a.id) ? btn('復原', () => undo(a)) : null, ch || !a.checked ? btn(a.checked ? `重新查證（改過 ${ch} 段）` : '查證', () => run(a, 'check')) : null,
      a.seo ? btn('到上稿', () => { S.step = 'post'; render(); scrollTo(0, 0); }) : null, btn(a.seo ? '重新準備上稿資料' : '準備上稿', () => { if (n) { ask2 = true; repaintBar(a); } else go2(); }, n || a.seo ? '' : 'main')]));
}
const repaintBar = a => document.getElementById('bar')?.replaceWith(bar(a));
function jump() {
  const all = [...document.querySelectorAll('.flag')], y = 140; if (!all.length) return;
  const next = all.find(e => e.getBoundingClientRect().top > y + 40) || all[0], w = next.parentElement;
  w.scrollIntoView({ block: w.offsetHeight > innerHeight * .7 ? 'start' : 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); next.querySelector('button')?.focus({ preventScroll: true });
}
function mark(a) {
  if (!window.Highlight || !CSS.highlights) return; const rs = [];
  for (const f of left(a)) {
    const el = document.querySelector(`#w-${f.b} .blk`), q = Lib.plain(f.quote); if (!el || !q) continue;
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, n => n.parentElement.closest('button') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT), ns = []; let s = '', n;
    while ((n = w.nextNode())) { ns.push([n, s.length]); s += n.data; }
    const i = s.indexOf(q); if (i < 0) continue; const at = p => { const x = ns.findLast(k => k[1] <= p); return [x[0], p - x[1]]; }, r = new Range(); r.setStart(...at(i)); const [en, eo] = at(i + q.length - 1); r.setEnd(en, eo + 1); rs.push(r);
  }
  CSS.highlights.set('flag', new Highlight(...rs));
}
function review(a) {
  setTimeout(() => mark(a)); const facts = a.facts || [];
  return [bar(a),
    a.cut ? h('p', { class: 'err', style: 'margin-bottom:20px' }, '初稿寫到一半就停了，結尾可能不完整。可以自己補，或到「準備」選短一點的長度重寫。') : null,
    a.noWeb ? h('p', { class: 'err', style: 'margin-bottom:20px' }, '這次不能上網搜尋，內容只根據你貼的資料和經驗。數字和人名請自己再查一次。') : null,
    h('div', { class: 'read' }, h('article', null, a.blocks.map(b => blockEl(a, b)), h('p', { class: 'hint', style: 'margin-top:28px' }, `約 ${Lib.count(a.blocks.map(b => b.md)).toLocaleString()} 字`)),
      h('aside', { class: 'src' }, h('h2', null, '來源'), facts.length ? h('ol', null, facts.map((f, i) => h('li', { id: 's-' + (i + 1) }, h('b', null, i + 1), ' ', f.url ? ext(f.source || f.url, f.url) : f.source, h('div', null, f.text), f.weak ? h('div', { style: 'color:var(--redink)' }, '搜尋結果裡沒看到這個網址，請點開確認。') : null))) : h('p', null, '沒有外部來源。'),
        a.gaps?.length ? [h('h2', { style: 'margin-top:24px' }, '沒查到的'), h('ul', { style: 'padding-inline-start:1.2em' }, a.gaps.map(g => h('li', { style: 'border:0;padding:4px 0' }, g)))] : null))];
}

// 上稿
function post(a) {
  if (S.pack?.id === a.id && !S.pack.err) return h('p', { class: 'hint', role: 'status' }, '正在準備標題、摘要、圖片建議和貼文…');
  if (!a.seo) return h('div', { class: 'err' }, '上稿資料還沒準備好。', h('div', { class: 'row' }, btn('再試一次', () => makePack(a), 'main'), a.blocks ? btn('回到看稿', () => { S.step = 'review'; render(); }) : null));
  const s = a.seo, mds = a.blocks.map(b => b.md), upd = a.oldId > 0, sec = (t, ...k) => h('section', null, h('h2', null, t), ...k), set = k => e => { s[k] = e.target.value; touch(a); };
  const title = h('input', { id: 'p-title', value: s.title, 'aria-label': '標題', oninput: set('title') }), n = h('span', { class: 'hint' }, `${s.desc.length} 字`), dcNote = h('p', { class: 'hint' }), dc = () => { dcNote.textContent = !s.cat ? '' : CATS[s.cat] ? '這個分類的文章結尾會自動出現 DC Films 的連結，不用自己加。' : a.dc ? '這個分類不會自動出現 DC Films 的連結。這篇適合導流，可以考慮改選「攝影剪輯音效」或「短片動畫廣告MV」。' : ''; }; dc();
  const url = h('input', { id: 'p-url', type: 'url', value: a.liveUrl || '', placeholder: SITE + '/…', 'aria-label': '文章網址' }), open2 = left(a).length;
  const pb = pubBox(a), auto = pb && S.mcp && S.job !== false;
  return h('div', { class: 'post' },
    pb || (open2 ? h('p', { class: 'err' }, `這篇還有 ${open2} 處沒有確認。`) : null),
    h('section', { style: 'border:0' }, upd || a.step === 'done' ? null : h('h2', null, '手動上稿'), h('p', null, upd ? '這篇是更新舊文，請打開原本那篇來改，不要新增一篇。照下面的順序貼上就好。' : '打開 WordPress 新增文章，照下面的順序貼上就好。'), h('div', { class: 'row' }, ext(upd ? '打開舊文的編輯頁' : '打開 WordPress 新增文章', upd ? `${WP}post.php?post=${a.oldId}&action=edit` : WP + 'post-new.php', auto ? 'btn' : 'btn main'))),
    sec('標題', h('div', null, s.titles.map((t, i) => h('label', { class: 'pick' }, h('input', { type: 'radio', name: 'tt', checked: s.title === t, onchange: () => { s.title = title.value = t; touch(a); } }), t))), title, h('div', { class: 'row' }, btn('複製標題', () => copy(s.title, '標題')))),
    sec('內文', h('p', { class: 'hint' }, '在 WordPress 的內文區點一下，直接貼上。小標題、引言、延伸閱讀和文末來源會自動排好。'), h('div', { class: 'row' }, btn('複製內文', () => copy(Lib.toHTML(mds, a.facts || [], true), '內文'), 'main'), btn('改用純 HTML', () => copy(Lib.toHTML(mds, a.facts || [], false), ' HTML'), 'link')), h('p', { class: 'hint' }, '貼上後如果看到一堆 < > 符號，就用「純 HTML」，貼到舊版編輯器的「文字」分頁。')),
    upd ? sec('網址代稱', h('p', null, '沿用原本的網址，不要改。改了會失去原本累積的搜尋排名。')) : sec('網址代稱', h('input', { id: 'p-slug', value: s.slug, 'aria-label': '網址代稱', oninput: set('slug') }), h('div', { class: 'row' }, btn('複製', () => copy(s.slug, '網址代稱')))),
    sec('分類', h('select', { id: 'p-cat', 'aria-label': '分類', onchange: e => { s.cat = e.target.value; touch(a); dc(); } }, h('option', { value: '' }, '請選擇'), Object.keys(CATS).map(c => h('option', { value: c, selected: s.cat === c }, c))), dcNote),
    sec('搜尋結果摘要', h('textarea', { id: 'p-desc', style: 'min-height:90px', value: s.desc, 'aria-label': '搜尋結果摘要', oninput: e => { set('desc')(e); n.textContent = `${s.desc.length} 字`; } }), h('div', { class: 'row' }, btn('複製摘要', () => copy(s.desc, '摘要')), n, h('span', { class: 'hint' }, '貼到 Yoast 的「中繼描述」'))),
    s.images.length ? sec('圖片', h('p', { class: 'hint' }, '第一張當精選圖片。一鍵上稿會以生成的真人感照片為主，數字和對照用圖表。想放自己拍的照片，可以在 WordPress 換掉。'), h('ol', { class: 'imgs' }, s.images.map(i => h('li', null, h('div', null, i.what), i.where ? h('div', { class: 'hint' }, `位置：${i.where}`) : null, h('div', { class: 'row' }, h('span', { class: 'hint' }, `替代文字：${i.alt}`), btn('複製替代文字', () => copy(i.alt, '替代文字'), 'link')))))) : null,
    h('section', null, h('h2', null, a.step === 'done' ? '已發布' : '發布之後'), h('label', { for: 'p-url', style: 'margin:0;font-weight:400' }, '在 WordPress 按下發布後，把文章網址貼在這裡。'), url,
      h('div', { class: 'row' }, btn(a.step === 'done' ? '更新網址' : '標成已發布', async () => {
        const u = url.value.trim(); if (!/^https:\/\/(www\.)?dcfilmschool\.com\/.+/.test(u)) { toast('請貼影製所的文章網址'); return url.focus(); }
        a.liveUrl = u; a.step = 'done'; S.step = 'post'; touch(a);
        if (a.notionUrl && S.mcp) { try { await setNotion(a.notionUrl, { 狀態: '已發布', 成品網址: u }); S.topics = S.topics?.filter(t => t.url !== a.notionUrl) || null; toast('Notion 也標成已發布了'); } catch (e) { toast('Notion 沒有更新：' + mErr(e)); } } else toast('已標成發布');
        render();
      }, 'main'))),
    sec('Facebook 貼文', h('textarea', { id: 'p-fb', style: 'min-height:150px', value: s.fb, 'aria-label': 'Facebook 貼文', oninput: set('fb') }), a.liveUrl ? h('div', { class: 'row' }, btn('複製貼文和網址', () => copy(s.fb + '\n\n' + Lib.utm(a.liveUrl, upd ? 'updated_article' : 'new_article'), '貼文，記得自己發布'))) : h('p', { class: 'hint' }, '標成已發布後，這裡會加上帶追蹤碼的網址，讓你一次複製。開了自動同步時，網址會自動加在貼文後面。')),
    sec('Instagram 貼文', h('textarea', { id: 'p-ig', style: 'min-height:150px', value: s.ig || '', placeholder: '空白的話，會用 Facebook 貼文的文字', 'aria-label': 'Instagram 貼文', oninput: set('ig') }), h('div', { class: 'row' }, btn('複製', () => copy(s.ig || s.fb, 'IG 貼文')), h('span', { class: 'hint' }, '不用放網址。自動同步時，結尾會加上影製所首頁。'))),
    h('section', null, h('div', { class: 'row' }, sure('重新準備上稿資料', '會蓋掉上面的修改，確定？', () => makePack(a)))));
}

// ── 啟動 ────────────────────────────────────────
let last = '';
function render() {
  const a = art(), key = a ? a.id + (S.step || a.step) : 'home', y = scrollY, foc = document.activeElement?.id, d = [...document.querySelectorAll('details[open]')].map(x => x.id).filter(Boolean);
  if (/^#art-/.test(location.hash) && !a) { main.replaceChildren(h('p', { class: 'boot' }, S.loaded ? '找不到這篇文章。' : '載入中…', S.loaded ? h('a', { href: '#home' }, '回到所有題目') : '')); return; }
  main.replaceChildren(...[a ? article(a) : home()].flat()); document.title = a ? a.title + '｜影製所寫稿台' : '影製所寫稿台';
  d.forEach(i => { const e = document.getElementById(i); if (e) e.open = true; });
  if (key === last) { scrollTo(0, y); if (foc) document.getElementById(foc)?.focus({ preventScroll: true }); } else scrollTo(0, 0); last = key;
}
addEventListener('hashchange', () => { ask2 = false; if (S.edit && !art()) S.edit = null; render(); });
addEventListener('claude:export', e => { if (!art() && S.topics) e.detail.setRows('.topics', S.topics.map(t => ({ 題目: t.title, 類型: t.type, 優先度: t.pri, 狀態: t.stat, 關鍵字: t.kw, 為什麼選: t.why }))); });

setInterval(() => { if ([...S.pubs.values()].some(busy)) paintPub(); }, 60e3);

function start(d) {
  for (const a of d?.arts || []) { S.arts.set(a.id, a); dirty.add(a.id); } S.step = d?.step || null; render();
  const C = window.claude, use = n => C?.use ? C.use(n).catch(() => null) : Promise.resolve(null);
  use('db').then(db => { S.db = db; if (db) { watchStore(); watchPubs(); watchSocial(); } else { S.noStore = true; S.loaded = true; say('這次不能儲存'); render(); } });
  use('mcp').then(async m => { S.mcp = m; S.ready = true; loadTopics(); paintPub(); if (m) { try { const r = await m.listTools(CCR); S.job = !!r.servers.find(x => x.server === CCR)?.tools.some(t => t.name === 'fire_trigger'); } catch { S.job = null; } paintPub(); } });
  use('sample').then(async s => { S.sample = s; if (s) S.limits = await s.limits().catch(() => ({})) || {}; });
}
const hot = window.claude?.hot;
hot?.snapshot?.(() => { const a = art(), ed = document.getElementById('ed'); if (a && S.edit && ed) { const b = a.blocks.find(x => x.id === S.edit); if (b && ed.value.trim() && ed.value.trim() !== b.md) { b.md = ed.value.trim(); b.changed = true; dirty.add(a.id); } } return { step: S.step, arts: [...dirty].map(id => S.arts.get(id)).filter(Boolean).map(clone) }; });
hot?.ready ? hot.ready(start) : start(hot?.data ?? {});
}
