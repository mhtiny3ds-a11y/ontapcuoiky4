/* Ôn tập cuối học kì I – Toán & Tiếng Việt lớp 4.
   Ứng dụng một trang, lưu tiến độ trên máy (localStorage).
   Mọi chữ đọc to đều đi qua VNTTS.norm (tts.js): số, phép tính, đơn vị,
   số La Mã, tên điểm… được đổi thành chữ tiếng Việt có dấu trước khi đọc. */
(() => {
'use strict';

const KEY = 'ontapck1.lop4.v1';
const AVATARS = ['🐰', '🐻', '🐱', '🐼', '🦊', '🐸', '🐥', '🐯', '🐨', '🐶', '🦄', '🐧'];
const AVA_BG = ['#FCE6CF', '#F1E0CC', '#FFE7B3', '#E8EEF0', '#FFDCC4', '#D7F1E7', '#FFF1B8', '#FFE1C2', '#E4E8EE', '#F6E3CF', '#EFE1FB', '#DDEBF8'];
const MASCOT = '🐢';
const CHEER = ['Giỏi quá!', 'Tuyệt vời!', 'Đúng rồi!', 'Con làm tốt lắm!', 'Hay quá!', 'Chính xác!'];
const SOFT = ['Không sao cả, mình thử lại nhé 💛', 'Gần đúng rồi, thử lại nha 💛', 'Sai một chút thôi, con làm lại được mà 💛'];
const LETTERS = 'ABCDEFGH';
const LNAME = ['a', 'bê', 'xê', 'đê', 'e', 'ép', 'giê', 'hát'];
const STEP_INFO = {
  recall: ['🔁', 'Nhớ lại bài cũ'],
  learn: ['📘', 'Kiến thức nền'],
  meo: ['💡', 'Mẹo làm bài'],
  do: ['✏️', 'Làm bài'],
  nho: ['⭐', 'Câu thần chú'],
};
const RATES = { slow: 0.7, mid: 0.85, fast: 1 };
const N = t => VNTTS.norm(t);

/* ---------- dữ liệu ---------- */
let DB = load();
function load() {
  try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && Array.isArray(d.profiles)) return d; } catch (e) { /* bỏ qua */ }
  return { profiles: [] };
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) { /* bộ nhớ đầy */ } }
DB.cfg = Object.assign({ limit: 30, rest: 15, rate: 'mid', voice: '' }, DB.cfg || {});
const prof = () => DB.profiles.find(p => p.id === UI.pid);
const subj = id => SUBJECTS.find(s => s.id === id);
const de = (s, id) => s && s.des.find(d => d.id === id);
const qid = (d, q) => d.id + '-' + q.n;
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const qlbl = q => (q.lbl ? q.lbl + ' · ' : '') + 'Câu ' + q.n;
const totalStars = p => Object.values(p.done || {}).reduce((a, b) => a + b, 0) + (p.bonus || 0);
const avaBg = a => AVA_BG[Math.max(0, AVATARS.indexOf(a))];
const ava = (a, cls = '') => `<span class="ava ${cls}" style="--ac:${avaBg(a)}">${a}</span>`;
const isAns = (q, i) => [].concat(q.ans).includes(i);
const nb = h => String(h).replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00A0');
const noPre = h => String(h || '').replace(/<pre[\s\S]*?<\/pre>/g, ' ');

/* =========================================================
   ĐỌC TO
   Mỗi nút 🔊 giữ một DANH SÁCH đoạn đã chuẩn hoá. Mỗi đoạn đọc thành
   một lượt riêng → máy ngắt nghỉ rõ giữa câu hỏi và từng đáp án.
   ========================================================= */
let SAY = [];
const sayParts = parts => { SAY.push(parts.filter(Boolean)); return `<button class="speak" data-act="say" data-i="${SAY.length - 1}" aria-label="Đọc to">🔊</button>`; };
const sayBtn = html => sayParts([N(noPre(html))]);

/* Lời đọc cho từng thứ trong app */
const knParts = k => k.read ? [].concat(k.read).map(N) : [N(k.t), ...k.lines.map(N), 'Ghi nhớ: ' + N(k.nho)];
const quickParts = (k, order) => [N(k.qread || k.quick[0]), ...order.map((o, x) => `Đáp án ${LNAME[x]}: ${N(k.quick[o + 1])}`)];
function qParts(q) {
  const parts = VNTTS.questionParts(q);
  if (q.type === 'fill' && !q.read) parts.push('Các từ để chọn: ' + q.bank.map((w, i) => N((q.bankRead && q.bankRead[i]) || w)).join('; '));
  if (q.type === 'cls' && !q.read) parts.splice(1, 0, 'Các nhóm: ' + q.cats.map(c => N(c)).join('; ') + '.');
  if (q.note) parts.splice(1, 0, 'Lưu ý: ' + N(q.note));
  return parts;
}
const passageParts = p => [N(p.t) + '.', p.by ? N(p.by) + '.' : '', ...p.ps.map(N)];

let VOICES = [];
const loadVoices = () => { if (window.speechSynthesis) VOICES = speechSynthesis.getVoices(); };
if (window.speechSynthesis) { loadVoices(); speechSynthesis.addEventListener('voiceschanged', () => { loadVoices(); if (UI.parent) render(); }); }
const viVoices = () => VOICES.filter(v => /^vi/i.test(v.lang) || /vietnam|tiếng việt/i.test(v.name));
function pickVoice() {
  if (DB.cfg.voice === 'net') return null;
  const vs = viVoices();
  if (DB.cfg.voice) { const v = vs.find(x => x.name === DB.cfg.voice); if (v) return v; }
  return vs.find(v => /natural|online/i.test(v.name)) || vs.find(v => /google/i.test(v.name)) || vs[0] || null;
}
/* Cắt đoạn dài theo dấu câu (Chrome hay tự ngắt khi một lượt quá dài) */
function chunks(t, max) {
  const out = []; let cur = '';
  for (const part of t.split(/([.!?;:])\s+/).reduce((a, x, i, arr) => { if (i % 2 === 0) a.push(x + (arr[i + 1] || '')); return a; }, [])) {
    const words = part.split(/\s+/).filter(Boolean);
    for (const w of words) {
      if ((cur + ' ' + w).trim().length > max && cur) { out.push(cur.trim()); cur = ''; }
      cur += ' ' + w;
    }
    if (cur.trim()) { out.push(cur.trim()); cur = ''; }
  }
  return out;
}
let speakId = 0, AUD = null;
function stopSpeak() {
  speakId++;
  if (window.speechSynthesis) speechSynthesis.cancel();
  if (AUD) { AUD.pause(); AUD = null; }
}
function speakNet(list, id) {
  let i = 0;
  const rate = RATES[DB.cfg.rate] || 0.85;
  const next = () => {
    if (id !== speakId || i >= list.length) return;
    const url = 'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=vi&ttsspeed=' + (rate < 0.8 ? 0.5 : 0.8) + '&q=' + encodeURIComponent(list[i++]);
    AUD = new Audio(url); AUD.playbackRate = rate < 0.8 ? 0.9 : rate > 0.9 ? 1.05 : 0.95;
    AUD.onended = () => setTimeout(next, 250);
    AUD.onerror = () => { if (id === speakId) noVoice(); };
    AUD.play().catch(() => { if (id === speakId) noVoice(); });
  };
  next();
}
function noVoice() {
  toast(navigator.onLine === false
    ? 'Máy chưa có mạng nên chưa đọc được. Con nhờ bố mẹ đọc giúp nhé.'
    : 'Máy này chưa đọc được tiếng Việt. Bố mẹ hãy mở app bằng trình duyệt Microsoft Edge hoặc chọn giọng trong phần cài đặt nhé.');
}
/* parts: các đoạn ĐÃ chuẩn hoá */
function speak(parts) {
  stopSpeak(); const id = speakId;
  const list = [];
  parts.forEach(p => chunks(p, 200).forEach(c => list.push(c)));
  if (!list.length) return;
  if (!VOICES.length) loadVoices();
  const v = window.speechSynthesis ? pickVoice() : null;
  if (!v) return speakNet(list, id);
  list.forEach(p => {
    const u = new SpeechSynthesisUtterance(p);
    u.lang = v.lang; u.voice = v; u.rate = RATES[DB.cfg.rate] || 0.85;
    speechSynthesis.speak(u);
  });
}

/* ---------- trạng thái giao diện + điều hướng ---------- */
const UI = { view: 'home', pid: null, sid: null, did: null, adding: false, manage: false, newAva: AVATARS[0] };
function go(nav, replace) {
  Object.assign(UI, nav);
  const st = { view: UI.view, pid: UI.pid, sid: UI.sid, did: UI.did };
  replace ? history.replaceState(st, '') : history.pushState(st, '');
  render(); window.scrollTo(0, 0);
}
window.addEventListener('popstate', e => {
  stopSpeak();
  const st = e.state || { view: 'home' };
  Object.assign(UI, st);
  if (UI.view === 'lesson' || UI.view === 'quiz') UI.view = UI.sid ? 'path' : 'subjects';
  if (UI.view !== 'home' && !prof()) UI.view = 'home';
  render(); window.scrollTo(0, 0);
});

let toastT;
function toast(msg) {
  let el = document.querySelector('.toastmsg');
  if (!el) { el = document.createElement('div'); el.className = 'toastmsg'; document.body.appendChild(el); }
  el.style.cssText = 'position:fixed;left:50%;bottom:110px;transform:translateX(-50%);background:#2B1D14;color:#fff;padding:10px 16px;border-radius:14px;font-weight:800;z-index:60;max-width:90%;text-align:center';
  el.textContent = msg; el.hidden = false;
  clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, 3200);
}

/* =========================================================
   MÀN HÌNH
   ========================================================= */
const app = document.getElementById('app');
function render() {
  SAY = [];
  const v = UI.view;
  let html = '';
  if (UI.gate) html = vGate();
  else if (UI.proof) html = vProof();
  else if (UI.parent) html = vParent();
  else if (isLocked()) html = vLock();
  else if (v === 'home') html = vHome();
  else if (v === 'subjects') html = vSubjects();
  else if (v === 'path') html = vPath();
  else if (v === 'cards') html = vCards();
  else if (v === 'passage') html = vPassage();
  else if (v === 'lesson') html = vLesson();
  else if (v === 'quiz') html = vQuiz();
  app.innerHTML = html;
  const f = app.querySelector('[autofocus]'); if (f) f.focus();
}

function say(text) { return `<div class="say"><span class="mascot">${MASCOT}</span><div class="bubble">${text}</div></div>`; }

/* ----- Trang chủ: chọn tên ----- */
function vHome() {
  const ps = DB.profiles;
  const form = UI.adding || !ps.length;
  return `<div class="hero"><div style="font-size:64px;line-height:1">${MASCOT}</div>
    <h1 class="brand">Ôn tập <b>lớp 4</b></h1>
    <p class="muted" style="font-weight:700">Cuối học kì I · Toán &amp; Tiếng Việt</p></div>
  ${form ? vAddForm(ps.length) : `
    ${say('Chào con! Bấm vào <b>hình của con</b> để vào học nhé.')}
    <div class="profiles">
      ${ps.map(p => `<button class="prof" data-act="${UI.manage ? 'noop' : 'enter'}" data-id="${p.id}">${UI.manage ? `<span class="del" data-act="del" data-id="${p.id}" aria-label="Xóa">✕</span>` : ''}${ava(p.ava)}<span>${esc(p.name)}</span><span class="pill gold">⭐ ${totalStars(p)}</span></button>`).join('')}
      <button class="prof add" data-act="adding"><span class="ava" style="--ac:transparent;border:3px dashed var(--line)">＋</span><span>Thêm bạn</span></button>
    </div>
    ${UI.delId && ps.find(p => p.id === UI.delId) ? `<div class="helpbox stack"><div>Xóa tên <b>${esc(ps.find(p => p.id === UI.delId).name)}</b> và toàn bộ sao, tiến độ học? (Không lấy lại được)</div>
      <div class="row" style="gap:10px"><button class="btn sm" style="background:var(--red);box-shadow:0 4px 0 #9E1B2C" data-act="delYes">Xóa</button><button class="btn sm ghost" data-act="delNo">Không xóa</button></div></div>` : ''}
    <div class="center"><button class="linkbtn" data-act="manage">${UI.manage ? 'Xong' : 'Xóa tên'}</button> · <button class="linkbtn" data-act="gate" data-for="settings">⚙️ Dành cho bố mẹ</button></div>`}`;
}
function vAddForm(hasProfiles) {
  return `${say('Con tên là gì? Gõ tên rồi chọn một bạn thú nhé. <b>Không cần mật khẩu</b>.')}
  <form class="card stack" data-form="add">
    <input class="input" name="name" maxlength="20" placeholder="Tên của con" autocomplete="off" ${hasProfiles ? 'autofocus' : ''} aria-label="Tên của con">
    <div class="avpick">${AVATARS.map(a => `<button type="button" class="${UI.newAva === a ? 'on' : ''}" data-act="ava" data-a="${a}" aria-label="Chọn ${a}">${a}</button>`).join('')}</div>
    <button class="btn block" type="submit">Vào học thôi! 🚀</button>
    ${hasProfiles ? '<button type="button" class="btn ghost block" data-act="cancelAdd">Quay lại</button>' : `<div class="center"><button type="button" class="linkbtn" data-act="gate" data-for="settings">⚙️ Dành cho bố mẹ</button></div>`}
  </form>`;
}

function topbar(back) {
  const p = prof();
  return `<div class="topbar">
    ${back ? `<button class="iconbtn" data-act="back" aria-label="Quay lại">⬅️</button>` : ''}
    ${ava(p.ava, 'sm')}<div class="who"><b>${esc(p.name)}</b></div>
    <span class="statpill">⭐ ${totalStars(p)}</span>
    <button class="iconbtn" data-act="home" aria-label="Đổi bạn">🏠</button></div>`;
}

/* ----- Chọn môn ----- */
function subjProgress(p, s) {
  let all = 0, done = 0;
  s.des.forEach(d => d.qs.forEach(q => { all++; if (p.done[qid(d, q)]) done++; }));
  return [done, all];
}
function vSubjects() {
  const p = prof();
  const ls = p.last && subj(p.last.sid), ld = ls && de(ls, p.last.did);
  return `${topbar(false)}
  ${say(`Chào <b>${esc(p.name)}</b>! Hôm nay mình học <b>từ từ, chắc chắn</b> nhé. Chọn một môn nào.`)}
  ${ld ? `<button class="btn gold block" data-act="openPath" data-sid="${ls.id}" data-did="${ld.id}">▶ Học tiếp: ${esc(ls.name)} · ${esc(ld.name)}</button>` : ''}
  <div class="stack">
  ${SUBJECTS.map(s => {
    const [d, a] = subjProgress(p, s);
    return `<button class="subj" style="--c:${s.c}" data-act="openPath" data-sid="${s.id}"><span class="ic">${s.ic}</span>
      <span class="tx"><b>${s.name}</b><span class="small muted">${s.des.length} đề · đã học ${d}/${a} câu</span><span class="bar"><i style="width:${a ? d / a * 100 : 0}%"></i></span></span><span class="go">›</span></button>`;
  }).join('')}
  </div>
  <div class="center"><button class="linkbtn" data-act="gate" data-for="settings">⚙️ Dành cho bố mẹ (giọng đọc, giờ nghỉ)</button></div>`;
}

/* ----- Lộ trình 1 đề ----- */
const NODE_IC = { calc: '🧮', mcq: '🔘', tf: '✔️', cls: '🗂️', fill: '✍️', match: '🔗', open: '📝' };
function nextQ(p, d) { return d.qs.find(q => !p.done[qid(d, q)]); }
function vPath() {
  const p = prof(), s = subj(UI.sid);
  const d = de(s, UI.did) || s.des[0];
  UI.did = d.id;
  const nx = nextQ(p, d);
  const xs = [0, 55, 75, 40, -20, -70, -55, -10];
  const nodes = d.qs.map((q, i) => {
    const st = p.done[qid(d, q)] || 0;
    const isNext = nx === q;
    return `<button class="node ${st ? 'done' : ''} ${isNext ? 'next' : ''}" style="--x:${xs[i % xs.length]}" data-act="start" data-n="${q.n}">
      <span class="disc">${isNext ? '<span class="here">Học tiếp nào!</span>' : ''}${st ? '✅' : NODE_IC[q.type]}</span>
      <span class="lbl">${qlbl(q)}</span><span class="sub">${TYPE_NAME[q.type]}</span>
      <span class="st">${st ? '⭐'.repeat(st) : ''}</span></button>`;
  }).join('');
  const done = d.qs.filter(q => p.done[qid(d, q)]).length;
  return `${topbar(true)}
  <div class="world" style="--c:${s.c}"><span class="big">${s.ic}</span><div style="flex:1"><div class="t">${s.name}</div><div class="s">${d.name}: đã học ${done}/${d.qs.length} câu</div></div></div>
  <div class="tabs" style="--c:${s.c}">${s.des.map(x => {
    const dd = x.qs.filter(q => p.done[qid(x, q)]).length;
    return `<button class="${x.id === d.id ? 'on' : ''}" data-act="tab" data-did="${x.id}">${x.name}<small>${dd}/${x.qs.length}</small></button>`;
  }).join('')}</div>
  ${d.passage ? `<button class="btn sky block" data-act="passage">📖 Đọc bài: ${esc(d.passage.t)}</button>` : ''}
  ${say(nx ? (d.passage && !done ? `Con <b>đọc bài</b> trước đã nhé (nút xanh ở trên). Rồi bấm vào <b>${qlbl(nx)}</b>.` : `Mỗi câu mình học <b>kiến thức nền</b> trước, rồi mới làm bài. Bấm vào <b>${qlbl(nx)}</b> nhé!`) : `Con đã học hết ${d.name}! 🎉 Mình <b>ôn lại</b> cho nhớ lâu nhé.`)}
  <div class="path" style="--c:${s.c}">${nodes}
    <button class="node review" data-act="review"><span class="disc">🔁</span><span class="lbl">Ôn lại ${d.name}</span><span class="sub">Hỏi nhanh thẻ nhớ</span></button>
  </div>
  ${d.note ? `<p class="note">${d.note}</p>` : ''}
  <button class="btn sky block" data-act="cards">📒 Xem thẻ nhớ môn ${s.name}</button>`;
}

/* ----- Bài đọc ----- */
function passageHtml(p) {
  return `<div class="passage">
    <div class="row between"><b class="h3">${esc(p.t)}</b>${sayParts(passageParts(p))}</div>
    ${p.ps.map(x => `<div class="pp"><p>${x}</p>${sayBtn(x)}</div>`).join('')}
    ${p.by ? `<div class="by">(${esc(p.by)})</div>` : ''}</div>`;
}
function vPassage() {
  const s = subj(UI.sid), d = de(s, UI.did);
  if (!d || !d.passage) return vPath();
  return `${topbar(true)}
  ${say('Con đọc bài <b>thật chậm</b>, mỗi đoạn một lần. Bấm 🔊 cạnh đoạn nào để nghe đoạn đó.')}
  ${passageHtml(d.passage)}
  <button class="btn block" data-act="back">Đọc xong rồi, làm bài thôi ✏️</button>`;
}

/* ----- Thẻ nhớ ----- */
function knOfSubject(s) {
  const ids = [];
  s.des.forEach(d => d.qs.forEach(q => q.kn.forEach(k => { if (!ids.includes(k)) ids.push(k); })));
  return ids;
}
function knCard(id, opts = {}) {
  const k = KN[id];
  return `<div class="kncard ${opts.mini ? 'mini' : ''}">
    <div class="hd"><span class="ic">${k.ic}</span><b>${k.t}</b>${sayParts(knParts(k))}</div>
    <ul>${k.lines.map(l => `<li>${l}</li>`).join('')}</ul>
    <div class="nho"><span>⭐</span><span>${k.nho}</span></div>
    ${opts.seen != null ? `<div class="center seen" style="margin:-6px 0 10px">${opts.seen ? `<span class="pill jade">Đã gặp ${opts.seen} lần</span>` : '<span class="pill">Chưa học</span>'}</div>` : ''}
  </div>`;
}
function vCards() {
  const p = prof(), s = subj(UI.sid);
  const ids = knOfSubject(s);
  return `${topbar(true)}
  ${say('Đây là các <b>thẻ nhớ</b>. Mỗi ngày con đọc to vài thẻ, bấm 🔊 để nghe nhé. <b>Mưa dầm thấm lâu!</b>')}
  <div class="cardlist">${ids.map(id => knCard(id, { seen: (p.seen[id] || {}).c || 0 })).join('')}</div>`;
}

/* =========================================================
   BÀI HỌC (1 câu trong đề)
   ========================================================= */
let L = null;
function startLesson(n) {
  const p = prof(), s = subj(UI.sid), d = de(s, UI.did);
  const q = d.qs.find(x => x.n === n);
  const steps = [];
  const rc = recallFor(p, s, q);
  if (rc) steps.push({ k: 'recall', kn: rc, opts: shuffle([0, 1]) });
  q.kn.forEach(k => steps.push({ k: 'learn', kn: k }));
  steps.push({ k: 'meo' });
  steps.push({ k: 'do' });
  steps.push({ k: 'nho', reads: 0 });
  L = { s, d, q, steps, i: 0, miss: 0, st: initDo(q), finished: false };
  p.last = { sid: s.id, did: d.id }; save();
  go({ view: 'lesson' });
}
function recallFor(p, s, q) {
  const own = knOfSubject(s);
  const cands = Object.keys(p.seen || {}).filter(k => KN[k] && !q.kn.includes(k));
  if (!cands.length) return null;
  cands.sort((a, b) => (own.includes(b) - own.includes(a)) || (p.seen[a].t - p.seen[b].t));
  return cands[0];
}
function initDo(q) {
  if (q.type === 'calc') return { plan: calcPlan(q), cur: 0, tries: 0, bad: null, msg: null };
  if (q.type === 'mcq') return { wrong: [], solved: false, msg: null };
  if (q.type === 'tf') return { ans: q.items.map(() => null), wrong: q.items.map(() => []), msg: null };
  if (q.type === 'cls') return { res: q.items.map(() => null), cur: 0, tries: 0, bad: null, msg: null };
  if (q.type === 'fill') {
    const blanks = []; const re = /\[\[(.+?)\]\]/g; let m;
    while ((m = re.exec(q.text))) { const [body, g] = m[1].split('#'); blanks.push({ acc: body.split('|'), g: g || null }); }
    return { blanks, vals: [], cur: 0, tries: 0, bad: null, msg: null };
  }
  if (q.type === 'match') return { done: q.left.map(() => null), sel: 0, tries: 0, bad: null, msg: null };
  if (q.type === 'open') return { order: shuffle(q.ideas.map((_, i) => i)), ok: [], no: [], phase: 'pick', msg: null };
}
function doSolved() {
  const q = L.q, st = L.st;
  if (q.type === 'calc') return st.cur >= st.plan.steps.length;
  if (q.type === 'mcq') return st.solved;
  if (q.type === 'tf') return st.ans.every(a => a !== null);
  if (q.type === 'cls') return st.res.every(a => a !== null);
  if (q.type === 'fill') return st.cur >= st.blanks.length;
  if (q.type === 'match') return st.done.every(x => x !== null);
  if (q.type === 'open') return st.phase === 'model';
}

function vLesson() {
  if (!L) return vPath();
  if (L.finished) return vFinish();
  const step = L.steps[L.i];
  setTimeout(() => { if (L) L.anim = L.i; });
  const [ic, name] = STEP_INFO[step.k];
  const pct = (L.i / L.steps.length) * 100;
  let body = '', foot = '';
  const nextBtn = (txt = 'Tiếp tục ➜', cls = '') => `<button class="btn block ${cls}" data-act="next">${txt}</button>`;

  if (step.k === 'recall') {
    const k = KN[step.kn];
    if (step.ans == null) {
      body = `${say('Trước khi học câu mới, mình <b>nhớ lại bài cũ</b> một chút nhé!')}
      <div class="card stack"><div class="row"><span style="font-size:36px">${k.ic}</span><b class="h3" style="flex:1">${k.quick[0]}</b>${sayParts(quickParts(k, step.opts))}</div>
      <div class="opts">${step.opts.map((o, x) => `<button class="opt" data-act="recall" data-o="${o}"><span class="L">${LETTERS[x]}</span><span>${k.quick[o + 1]}</span></button>`).join('')}</div></div>`;
    } else {
      body = `${say(step.ans ? `<b>${pick(CHEER)}</b> Con vẫn nhớ bài cũ đấy!` : 'Không sao cả! Mình cùng <b>đọc lại</b> thẻ này nhé 💛')}
      ${knCard(step.kn, { mini: true })}`;
      foot = nextBtn();
    }
  }
  else if (step.k === 'learn') {
    const p = prof(); const c = (p.seen[step.kn] || {}).c || 0;
    body = `${say(c ? `Thẻ này con đã gặp <b>${c} lần</b> rồi. Đọc lại thêm lần nữa cho thật nhớ nhé!` : 'Đọc thật chậm thẻ này nhé. Bấm 🔊 để nghe đọc.')}
    ${knCard(step.kn)}`;
    foot = nextBtn('Con hiểu rồi 👍');
  }
  else if (step.k === 'meo') {
    const q = L.q;
    body = `${say(`${qlbl(q)} là dạng <b>${TYPE_NAME[q.type]}</b>. Nhớ mẹo này nhé!`)}
    <div class="meo"><div class="row between"><span class="typebadge">💡 Mẹo làm bài ${TYPE_NAME[q.type]}</span>${sayParts(MEO[q.type].map(N))}</div>
    <ol>${MEO[q.type].map(m => `<li>${m}</li>`).join('')}</ol></div>`;
    foot = nextBtn('Làm bài thôi ✏️');
  }
  else if (step.k === 'do') {
    body = vDo();
    if (doSolved()) foot = `<div class="msg">🎉 Xong ${qlbl(L.q)} rồi!</div>${nextBtn()}`;
  }
  else if (step.k === 'nho') {
    const ks = L.q.kn;
    body = `${say('Cuối cùng: <b>đọc to câu thần chú 3 lần</b>. Mỗi lần đọc xong, chạm 1 vòng tròn.')}
    <div class="stack">${ks.map(k => `<div class="kncard mini"><div class="hd"><span class="ic">${KN[k].ic}</span><b>${KN[k].nho}</b>${sayBtn(KN[k].nho)}</div></div>`).join('')}</div>
    <div class="reads">${[1, 2, 3].map(i => `<button class="${step.reads >= i ? 'on' : ''}" data-act="read" data-i="${i}">${step.reads >= i ? '✓' : i}</button>`).join('')}</div>
    ${L.q.why ? `<div class="helpbox info"><div class="row between"><b>📌 Nhớ nhé</b>${sayBtn(L.q.why)}</div>${L.q.why}</div>` : ''}`;
    foot = nextBtn(step.reads >= 3 ? 'Hoàn thành 🎉' : 'Xong rồi ➜', step.reads >= 3 ? 'gold' : '');
  }

  return `<div class="ptop"><button class="x" data-act="quit" aria-label="Thoát">✕</button><div class="prog"><i style="width:${pct}%"></i></div></div>
  <div class="steplbl"><span class="dot">${ic}</span>${name} · ${L.d.name} · ${qlbl(L.q)}</div>
  <div class="stack ${L.anim !== L.i ? 'rise' : ''}">${body}</div>
  ${foot ? `<div class="footer ${step.k === 'do' ? 'ok' : ''}"><div class="in">${foot}</div></div>` : ''}`;
}

/* Lời nhắc khi sai: có nút đọc to */
function hintBox(msg) {
  if (!msg) return '';
  if (msg.kind === 'good') return `<div class="helpbox good"><div class="row between" style="align-items:flex-start"><div style="flex:1">${msg.text}</div>${sayBtn(msg.text)}</div></div>`;
  const q = L.q;
  const nho = q.kn.map(k => KN[k].nho).join(' ');
  const hint = msg.hint && q.hint ? q.hint : '';
  return `<div class="helpbox"><div class="row between" style="align-items:flex-start"><div style="flex:1">${msg.text}</div>${sayParts([N(msg.text), 'Nhớ lại: ' + N(nho), hint ? N(hint) : ''])}</div>
    <div style="margin-top:6px">💡 <b>Nhớ lại:</b> ${nho}</div>
    ${hint ? `<div style="margin-top:6px">👉 ${hint}</div>` : ''}</div>`;
}

function vDo() {
  const q = L.q, st = L.st;
  const pas = L.d.passage;
  const passBox = pas ? `<details class="pasbox" ${q.kn.some(k => k === 'doc_hieu' || k === 'bai_hoc') ? 'open' : ''}><summary>📖 Bài đọc: ${esc(pas.t)}</summary>${passageHtml(pas)}</details>` : '';
  const head = `${passBox}<div class="qbox"><div class="row between"><span class="qno">${L.s.name} · ${L.d.name} · ${qlbl(q)}</span>${sayParts(qParts(q))}</div>
    <div class="qtext">${nb(q.q)}</div>${q.fig ? `<div class="fig">${q.fig}</div>` : ''}${q.note ? `<div class="qnote">${q.note}</div>` : ''}</div>`;

  if (q.type === 'calc') return head + calcView(q, st);
  if (q.type === 'mcq') {
    return `${head}<div class="opts">${q.opts.map((o, i) => {
      const cls = st.solved && isAns(q, i) ? 'ok' : st.wrong.includes(i) ? 'no' : '';
      return `<button class="opt ${cls}" data-act="mcq" data-i="${i}" ${st.solved || st.wrong.includes(i) ? 'disabled' : ''}><span class="L">${LETTERS[i]}</span><span>${nb(o)}</span></button>`;
    }).join('')}</div>${hintBox(st.msg)}`;
  }
  if (q.type === 'tf') {
    const TL = q.tfl || ['Đ', 'S'];
    const cur = st.ans.findIndex(a => a === null);
    return `${head}<div class="stack">${q.items.map(([t, v], i) => {
      const done = st.ans[i] !== null;
      return `<div class="tfitem ${done ? 'ok' : i === cur ? 'cur' : ''}"><div class="t"><span class="L">${LETTERS[i].toLowerCase()})</span><span>${t}</span></div>
        ${done ? `<div class="tfres">${v ? TL[0] + ' – Đúng ✓' : TL[1] + ' – Sai ✓'}</div>` : `<div class="tfbtns">
          <button class="${st.wrong[i].includes(true) ? 'no' : ''}" data-act="tf" data-i="${i}" data-v="1" ${st.wrong[i].includes(true) ? 'disabled' : ''}>${TL[0]}</button>
          <button class="${st.wrong[i].includes(false) ? 'no' : ''}" data-act="tf" data-i="${i}" data-v="0" ${st.wrong[i].includes(false) ? 'disabled' : ''}>${TL[1]}</button></div>`}
        ${st.msg && st.msg.i === i ? hintBox(st.msg) : ''}</div>`;
    }).join('')}</div>`;
  }
  if (q.type === 'cls') {
    const solved = doSolved();
    const cur = q.items[st.cur];
    return `${head}
      <div class="clsgroups">${q.cats.map((c, ci) => `<div class="clsg"><b>${c}</b><div class="clsw">${q.items.map((it, i) => st.res[i] === ci ? `<span class="chip on">${it[0]}</span>` : '').join('') || '<span class="muted small">…</span>'}</div></div>`).join('')}</div>
      ${solved ? hintBox(st.msg) : `<div class="clscur"><span class="small muted" style="font-weight:700">Từ số ${st.cur + 1}/${q.items.length}:</span>
        <div class="row" style="justify-content:center;gap:8px"><b class="clsword">${cur[0]}</b>${sayBtn(cur[0])}</div>
        <span class="small muted" style="font-weight:700">thuộc nhóm nào?</span></div>
      <div class="opts">${q.cats.map((c, ci) => `<button class="opt ${st.bad === ci ? 'no' : ''}" data-act="cls" data-c="${ci}"><span class="L">${LETTERS[ci]}</span><span>${c}</span></button>`).join('')}</div>${hintBox(st.msg)}`}`;
  }
  if (q.type === 'fill') {
    let bi = 0;
    const txt = q.text.replace(/\[\[(.+?)\]\]/g, () => {
      const i = bi++;
      if (i < st.cur) return `<span class="blank ok">${esc(st.vals[i])}</span>`;
      if (i === st.cur) return `<span class="blank cur">${i + 1} ?</span>`;
      return `<span class="blank">${i + 1}</span>`;
    }).replace(/\n/g, '<br>');
    const need = {}; st.blanks.forEach(b => { b.g ? b.acc.forEach(w => { need[w] = 1; }) : need[b.acc[0]] = (need[b.acc[0]] || 0) + 1; });
    const used = {}; st.vals.forEach(v => { used[v] = (used[v] || 0) + 1; });
    const solved = st.cur >= st.blanks.length;
    return `${head}<div class="filltext">${txt}</div>
      ${solved ? hintBox(st.msg) : `<p class="small muted center" style="font-weight:700">Chạm vào thẻ để điền vào ô <b>số ${st.cur + 1}</b> (ô màu xanh)</p>
      <div class="bank">${q.bank.map((w, i) => `<button class="tile ${(used[w] || 0) >= (need[w] || 1) ? 'used' : ''} ${st.bad === w ? 'no' : ''}" data-act="fill" data-w="${esc(w)}">${esc(w)}${q.bankRead && q.bankRead[i] && q.bankRead[i] !== w ? `<small class="tilename">${esc(q.bankRead[i])}</small>` : ''}</button>`).join('')}</div>${hintBox(st.msg)}`}`;
  }
  if (q.type === 'match') {
    const R = q.right;
    const solved = st.done.every(x => x !== null);
    const lab = j => R[j].match(/^([A-Za-z])[).]/) ? R[j].match(/^([A-Za-z])/)[1] : LETTERS[j];
    return `${head}
      <p class="small muted" style="font-weight:700">${solved ? 'Con đã nối xong!' : 'Bước 1: Chạm 1 ý ở <b>cột A</b> (ô xanh). Bước 2: Chọn ý hợp với nó ở <b>cột B</b>.'}</p>
      <div class="mleft">${q.left.map((t, i) => `<button class="mitem ${st.done[i] !== null ? 'ok' : i === st.sel ? 'cur' : ''}" data-act="msel" data-i="${i}" ${st.done[i] !== null ? 'disabled' : ''}><span>${t}</span>${st.done[i] !== null ? `<span class="pair">→ ${lab(st.done[i])}</span>` : ''}</button>`).join('')}</div>
      ${solved ? '' : `<div class="marrow">⬇ Cột B: ý ${st.sel + 1} nối với…</div>
      <div class="opts">${R.map((t, j) => {
        const used = st.done.includes(j);
        return `<button class="opt ${used ? 'ok' : ''} ${st.bad === j ? 'no' : ''}" data-act="mpick" data-j="${j}" ${used ? 'disabled' : ''}><span>${t}</span></button>`;
      }).join('')}</div>`}
      ${hintBox(st.msg)}`;
  }
  if (q.type === 'open') {
    const nOk = q.ideas.filter(x => x[1]).length;
    if (st.phase === 'pick') {
      const left = nOk - st.ok.length;
      return `${head}${say(`Bài tự luận nhé! Trước hết, chạm vào những <b>ý ĐÚNG</b>. Có <b>${nOk} ý đúng</b>, con còn tìm <b>${left}</b> ý nữa.`)}
        <div class="ideas">${st.order.map(i => {
          const [t] = q.ideas[i]; const ok = st.ok.includes(i), no = st.no.includes(i);
          return `<button class="idea ${ok ? 'ok' : no ? 'no' : ''}" data-act="idea" data-i="${i}" ${ok || no ? 'disabled' : ''}><span class="ck">${ok ? '✓' : no ? '✕' : ''}</span><span>${t}</span></button>`;
        }).join('')}</div>
        <div class="center">${sayParts(st.order.map((i, x) => `Ý ${VNTTS.numWords(x + 1)}: ${N(q.ideas[i][0])}`))} <span class="small muted" style="font-weight:700">Nghe đọc các ý</span></div>
        ${hintBox(st.msg)}`;
    }
    return `${head}${say('Con tìm đủ ý rồi! Đây là <b>bài mẫu</b>. Con đọc to, rồi <b>chép vào vở 1 lần</b> nhé ✍️')}
      ${q.mo ? `<div class="mo">✏️ Cách mở đầu: <i>${q.mo}</i></div>` : ''}
      <div class="mau"><div class="row between" style="margin-bottom:6px"><b>📄 Bài mẫu</b>${sayBtn(q.mau)}</div>${q.mau}</div>`;
  }
  return head;
}

/* =========================================================
   ĐẶT TÍNH: con nháp ngay trên app, viết TỪNG CHỮ SỐ như trong vở.
   Cộng, trừ, nhân: viết kết quả từ phải sang trái (hàng đơn vị trước).
   Chia: từ trái sang phải: viết thương → viết số dư → hạ chữ số tiếp theo.
   ========================================================= */
const HN = ['đơn vị', 'chục', 'trăm', 'nghìn', 'chục nghìn', 'trăm nghìn', 'triệu'];
function calcPlan(q) {
  const a = q.a, b = q.b, op = q.op, A = String(a), B = String(b);
  const steps = [], notes = [];
  if (op === ':') {
    const D = A.split('').map(Number);
    let idx = 0, cur = D[0], row = 0, qi = 0;
    while (cur < b && idx < D.length - 1) { idx++; cur = cur * 10 + D[idx]; }
    let hl = []; for (let i = 0; i <= idx; i++) hl.push([0, i]);
    for (;;) {
      const t = Math.floor(cur / b), r = cur - t * b;
      steps.push({ cell: ['q', qi], d: t, hl: hl.concat([['dv']]),
        ask: `${cur} chia ${b} được mấy?`,
        hint: `Nhẩm bảng nhân ${b}: ${b} nhân mấy thì gần bằng ${cur} nhất mà không lớn hơn ${cur}?`,
        say: `${cur} chia ${b} được ${t}, viết ${t} ở thương.` });
      qi++; row++;
      steps.push({ cell: [row, idx], d: r, hl: hl.concat([['q', qi - 1], ['dv']]),
        ask: `${t} nhân ${b} bằng ${t * b}; ${cur} trừ ${t * b} bằng mấy?`,
        hint: `Lấy ${cur} − ${t * b}. Số dư luôn bé hơn số chia ${b}.`,
        say: `${t} nhân ${b} bằng ${t * b}; ${cur} trừ ${t * b} bằng ${r}, viết ${r}.` });
      if (idx >= D.length - 1) break;
      idx++;
      const d = D[idx];
      steps.push({ cell: [row, idx], d, hl: [[0, idx]],
        ask: 'Hạ chữ số tiếp theo của số bị chia xuống. Con viết chữ số nào?',
        hint: 'Nhìn số bị chia ở hàng trên cùng: lấy chữ số đứng ngay sau những chữ số đã dùng.',
        say: `Hạ ${d}, được ${r * 10 + d}.` });
      cur = r * 10 + d;
      hl = [[row, idx - 1], [row, idx]];
    }
    const rem = a % b;
    if (rem) notes.push(`Số dư ${rem} bé hơn số chia ${b}.`);
    return { div: true, D, rows: row + 1, qlen: qi, steps, notes };
  }
  const R = op === '+' ? a + b : op === '−' ? a - b : a * b;
  const Rs = String(R);
  const da = A.split('').reverse().map(Number), db = B.split('').reverse().map(Number);
  let carry = 0;
  for (let k = 0; k < Rs.length; k++) {
    const hn = 'Hàng ' + HN[k];
    const st = { cell: ['r', k], d: +Rs[Rs.length - 1 - k], hl: [] };
    if (op === '+') {
      const terms = [da[k], db[k]].filter(v => v !== undefined);
      st.hl = [['a', k], ['b', k]];
      if (!terms.length) {
        st.ask = `${hn}: còn nhớ ${carry}. Con viết số nào?`; st.hint = 'Số nhớ ở hàng cuối cùng thì viết luôn xuống kết quả.';
        st.say = `Viết ${carry} (nhớ) ở hàng ${HN[k]}.`; carry = 0;
      } else if (terms.length === 1 && !carry) {
        st.ask = `${hn}: chỉ có ${terms[0]}. Con viết số nào?`; st.hint = 'Hàng này chỉ có một chữ số, không có nhớ: hạ chữ số đó xuống.';
        st.say = `Hạ ${terms[0]} xuống, viết ${terms[0]}.`;
      } else {
        const sum = terms.reduce((x, y) => x + y, 0) + carry;
        const expr = terms.join(' + ') + (carry ? ' + 1 (nhớ)' : '');
        st.ask = `${hn}: ${expr} = ?`;
        st.hint = `Tính ${expr}. Được số có 2 chữ số thì chỉ viết chữ số hàng đơn vị, nhớ 1 sang hàng bên trái.`;
        st.say = `${expr} = ${sum}, viết ${sum % 10}${sum >= 10 ? ', nhớ 1' : ''}.`;
        carry = sum >= 10 ? 1 : 0;
        if (carry) st.mark = { row: 'c', k: k + 1, t: '1' };
      }
    } else if (op === '−') {
      const x = da[k], has = db[k] !== undefined, y = (db[k] || 0) + carry;
      const pre = carry ? (has ? `${db[k]} thêm 1 (nhớ) là ${y}. ` : 'Có nhớ 1. ') : '';
      st.hl = [['a', k], ['b', k]];
      if (!has && !carry) {
        st.ask = `${hn}: chỉ có ${x}. Con viết số nào?`; st.hint = 'Hàng này không có số trừ, không có nhớ: hạ chữ số đó xuống.';
        st.say = `Hạ ${x} xuống, viết ${x}.`;
      } else {
        st.ask = `${hn}: ${pre}${x} − ${y} = ?`;
        if (x >= y) {
          st.hint = `Lấy ${x} − ${y}.`;
          st.say = `${pre}${x} − ${y} = ${x - y}, viết ${x - y}.`; carry = 0;
        } else {
          st.hint = `${x} bé hơn ${y}, không trừ được. Lấy ${x + 10} − ${y}, rồi nhớ 1 sang hàng bên trái.`;
          st.say = `${pre}${x} không trừ được ${y}, lấy ${x + 10} − ${y} = ${x + 10 - y}, viết ${x + 10 - y}, nhớ 1.`; carry = 1;
          st.mark = { row: 'b', k: k + 1, t: '1' };
        }
      }
    } else {
      const x = da[k];
      st.hl = [['a', k], ['b', 0]];
      if (x === undefined) {
        st.ask = `${hn}: còn nhớ ${carry}. Con viết số nào?`; st.hint = 'Số nhớ ở hàng cuối cùng thì viết luôn xuống kết quả.';
        st.say = `Viết ${carry} (nhớ) ở hàng ${HN[k]}.`; carry = 0;
      } else {
        const p = x * b, sum = p + carry;
        st.ask = `${hn}: ${b} × ${x}${carry ? `, thêm ${carry} (nhớ)` : ''} = ?`;
        st.hint = `${b} × ${x} = ${p}${carry ? `, cộng thêm ${carry} nhớ` : ''}. Viết chữ số hàng đơn vị, nhớ chữ số hàng chục.`;
        st.say = `${b} × ${x} = ${p}${carry ? `, thêm ${carry} là ${sum}` : ''}, viết ${sum % 10}${sum >= 10 ? `, nhớ ${Math.floor(sum / 10)}` : ''}.`;
        carry = Math.floor(sum / 10);
        if (carry) st.mark = { row: 'c', k: k + 1, t: String(carry) };
      }
    }
    steps.push(st);
  }
  // phép trừ: hàng cao nhất ra 0 thì không viết
  if (op === '−') for (let k = Rs.length; k < da.length; k++) {
    const y = (db[k] || 0) + carry;
    notes.push(`Hàng ${HN[k]}: ${carry && db[k] !== undefined ? `${db[k]} thêm 1 là ${y}; ` : ''}${da[k]} − ${y} = 0. Số 0 đứng đầu nên không viết.`);
    carry = 0;
  }
  return { div: false, cols: Math.max(A.length, B.length, Rs.length), A, B, rlen: Rs.length, sym: op, steps, notes };
}

function calcView(q, st) {
  const P = st.plan, S = P.steps, cur = st.cur, now = S[cur], done = cur >= S.length;
  const isHL = (r, c) => !!now && now.hl.some(h => h[0] === r && h[1] === c);
  const filled = {}; S.slice(0, cur).forEach(x => { filled[x.cell.join(',')] = x.d; });
  const box = (cls, txt) => `<span class="cc ${cls}">${txt}</span>`;
  const slot = (key, hl) => {
    const k = key.join(',');
    if (k in filled) return box('pen' + (hl ? ' hl' : ''), filled[k]);
    if (now && now.cell.join(',') === k) return box('cur' + (st.bad != null ? ' no' : ''), '?');
    return null;
  };
  let pad, N;
  if (!P.div) {
    const C = P.cols + 1; N = C;
    const marks = {}; S.slice(0, cur).forEach(x => { if (x.mark) marks[x.mark.row + ',' + x.mark.k] = x.mark.t; });
    let h = '';
    for (let c = 0; c < C; c++) { const k = C - 1 - c; h += box('cr', marks['c,' + k] || ''); }
    for (let c = 0; c < C; c++) { const k = C - 1 - c; h += box(isHL('a', k) ? 'hl' : '', k < P.A.length ? P.A[P.A.length - 1 - k] : ''); }
    for (let c = 0; c < C; c++) {
      const k = C - 1 - c;
      const sup = marks['b,' + k] ? `<sup>${marks['b,' + k]}</sup>` : '';
      h += c === 0 ? box('line sign', P.sym) : box('line' + (isHL('b', k) ? ' hl' : ''), (k < P.B.length ? P.B[P.B.length - 1 - k] : '') + sup);
    }
    for (let c = 0; c < C; c++) { const k = C - 1 - c; h += k < P.rlen ? (slot(['r', k]) || box('empty', '')) : box('', ''); }
    pad = `<div class="calcgrid" style="--n:${C}">${h}</div>`;
  } else {
    const n = P.D.length; N = n + Math.max(P.qlen, 2) + 0.4;
    let left = '';
    for (let r = 0; r < P.rows; r++) for (let c = 0; c < n; c++) {
      left += r === 0 ? box(isHL(0, c) ? 'hl' : '', P.D[c]) : (slot([r, c], isHL(r, c)) || box('', ''));
    }
    let qrow = ''; for (let i = 0; i < P.qlen; i++) qrow += slot(['q', i], isHL('q', i)) || box('', '');
    pad = `<div class="calcgrid" style="--n:${n}">${left}</div>
      <div class="divr"><div class="divb" style="--n:${P.qlen}">${box(isHL('dv') ? 'hl' : '', q.b)}</div><div class="calcgrid" style="--n:${P.qlen}">${qrow}</div></div>`;
  }
  const expr = q.q.replace(/^Đặt tính rồi tính:\s*/, '');
  const m = st.msg;
  const msgBox = m ? `<div class="helpbox ${m.kind === 'bad' ? '' : 'good'}"><div class="row between" style="align-items:flex-start"><div style="flex:1">${m.text}</div>${sayBtn(m.text)}</div></div>` : '';
  if (done) {
    const fin = `🎉 <b>Con đặt tính xong rồi!</b> ${nb(expr)} = <b>${nb(q.res)}</b>.${P.notes.length ? '<br>' + P.notes.join('<br>') : ''}`;
    return `<div class="calcpad" style="--N:${N}">${pad}</div>
      ${m && m.kind !== 'bad' ? msgBox : ''}
      <div class="helpbox good"><div class="row between" style="align-items:flex-start"><div style="flex:1">${fin}</div>${sayBtn(fin)}</div></div>`;
  }
  const ask = `<b>Bước ${cur + 1}/${S.length}.</b> ${now.ask}`;
  return `<p class="small muted center" style="font-weight:700">Con viết <b>từng chữ số</b> vào ô màu vàng, như khi đặt tính trong vở.</p>
    <div class="calcpad" style="--N:${N}">${pad}</div>
    <div class="calcask"><div style="flex:1">${ask}</div>${sayBtn(now.ask)}</div>
    <div class="numpad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(d => `<button class="nk ${st.bad === d ? 'no' : ''}" data-act="cd" data-d="${d}" aria-label="Số ${d}">${d}</button>`).join('')}</div>
    ${msgBox}`;
}
function onCalc(d) {
  const st = L.st, s = st.plan.steps[st.cur];
  if (!s) return;
  if (d === s.d) { st.cur++; st.tries = 0; st.bad = null; st.msg = { kind: 'ok', text: '✓ ' + s.say }; return; }
  st.tries++; st.bad = d; L.miss++;
  if (st.tries >= 2) { st.cur++; st.tries = 0; st.bad = null; st.msg = { kind: 'show', text: `👉 ${s.say} Con nhìn kĩ cách làm nhé!` }; }
  else st.msg = { kind: 'bad', text: `${pick(SOFT)}<br>💡 ${s.hint}` };
}
document.addEventListener('keydown', e => {
  if (!/^[0-9]$/.test(e.key) || UI.view !== 'lesson' || !L || L.finished || L.q.type !== 'calc') return;
  if (L.steps[L.i].k !== 'do' || doSolved() || UI.gate || UI.parent || isLocked()) return;
  e.preventDefault(); onCalc(+e.key); render();
});

function vFinish() {
  const stars = L.stars;
  return `<div class="result">
    <div class="stars3">${[1, 2, 3].map(i => `<span class="${i <= stars ? '' : 'off'}">⭐</span>`).join('')}</div>
    <h2 class="h1">${stars === 3 ? 'Xuất sắc!' : stars === 2 ? 'Làm tốt lắm!' : 'Con đã cố gắng rồi!'}</h2>
    ${say(stars === 3 ? `Con làm ${qlbl(L.q)} đúng ngay từ đầu. Giỏi quá!` : `Con đã hoàn thành ${qlbl(L.q)}. Lần sau làm lại sẽ <b>nhớ hơn nữa</b>! Mưa dầm thấm lâu mà 🌧️`)}
    <div class="stack" style="width:100%">
      ${L.nextN ? `<button class="btn block" data-act="start" data-n="${L.nextN}">Học ${qlbl(L.d.qs.find(x => x.n === L.nextN))} ➜</button>` : `<button class="btn gold block" data-act="review">🔁 Ôn lại ${L.d.name}</button>`}
      <button class="btn ghost block" data-act="back">Về lộ trình</button>
    </div></div>`;
}

function finishLesson() {
  const p = prof();
  const stars = L.miss === 0 ? 3 : L.miss <= 2 ? 2 : 1;
  const id = qid(L.d, L.q);
  p.done[id] = Math.max(p.done[id] || 0, stars);
  const now = Date.now();
  L.q.kn.forEach(k => { const s = p.seen[k] || { c: 0 }; p.seen[k] = { c: s.c + 1, t: now }; });
  save();
  L.stars = stars; L.finished = true;
  if (DB.cfg.limit && CLK().used >= DB.cfg.limit * 60) lockNow();
  const idx = L.d.qs.indexOf(L.q);
  const nx = L.d.qs.slice(idx + 1).find(q => !p.done[qid(L.d, q)]) || L.d.qs[idx + 1];
  L.nextN = nx ? nx.n : null;
  render(); window.scrollTo(0, 0);
}

/* ---------- xử lí câu trả lời ---------- */
function wrong(st, hintNow) {
  L.miss++;
  st.msg = { text: pick(SOFT), hint: hintNow };
}
function onMcq(i) {
  const q = L.q, st = L.st;
  if (isAns(q, i)) { st.solved = true; st.msg = { kind: 'good', text: `✅ <b>${pick(CHEER)}</b> ${q.why || ''}` }; return; }
  st.wrong.push(i); wrong(st, true);
  const nRight = [].concat(q.ans).length;
  if (st.wrong.length >= Math.min(2, q.opts.length - nRight)) {
    st.solved = true;
    const all = [].concat(q.ans).map(x => LETTERS[x]);
    st.msg = { kind: 'good', text: `👉 Đáp án đúng là <b>${all.join(' hoặc ')}</b>. ${q.why || ''} Lần sau con sẽ nhớ!` };
  }
}
function onTf(i, v) {
  const q = L.q, st = L.st, right = q.items[i][1];
  st.ans[i] = right;
  if (v === right) { st.msg = null; return; }
  st.wrong[i].push(v); L.miss++;
  const TL = q.tfl || ['Đ', 'S'];
  st.msg = { i, text: `Chưa đúng rồi 💛 Ý ${LETTERS[i].toLowerCase()} là <b>${right ? 'ĐÚNG (' + TL[0] + ')' : 'SAI (' + TL[1] + ')'}</b>.`, hint: true };
}
function onCls(c) {
  const q = L.q, st = L.st, right = q.items[st.cur][1];
  if (c === right) {
    st.res[st.cur] = c; st.cur++; st.tries = 0; st.bad = null;
    st.msg = st.cur >= q.items.length ? { kind: 'good', text: `✅ <b>${pick(CHEER)}</b> ${q.why || ''}` } : null;
    return;
  }
  st.tries++; st.bad = c; wrong(st, true);
  if (st.tries >= 2 || q.cats.length === 2) {
    const w = q.items[st.cur][0];
    st.res[st.cur] = right; st.cur++; st.tries = 0; st.bad = null;
    st.msg = { kind: 'good', text: `👉 "${w}" thuộc nhóm <b>${q.cats[right]}</b>. Con nhớ nhé!${st.cur >= q.items.length && q.why ? ' ' + q.why : ''}` };
  }
}
function onFill(w) {
  const st = L.st, b = st.blanks[st.cur];
  const usedInGroup = b.g ? st.vals.filter((v, k) => st.blanks[k].g === b.g) : [];
  if (b.acc.includes(w) && !usedInGroup.includes(w)) {
    st.vals.push(w); st.cur++; st.tries = 0; st.bad = null; st.msg = null;
  } else {
    st.tries++; st.bad = w; wrong(st, st.tries >= 2);
    if (st.tries >= 3) {
      const right = b.acc.find(a => !usedInGroup.includes(a));
      st.vals.push(right); st.cur++; st.tries = 0; st.bad = null;
      const q = L.q, bi = q.bank.indexOf(right);
      const name = q.bankRead && q.bankRead[bi] ? q.bankRead[bi] : right;
      st.msg = { kind: 'good', text: `👉 Ô này điền <b>${esc(name)}</b>. Con đọc lại câu đó nhé!` };
    }
  }
}
function onMatch(j) {
  const q = L.q, st = L.st, i = st.sel;
  if (q.pairs[i] === j) {
    st.done[i] = j; st.tries = 0; st.bad = null; st.msg = null;
    const n = st.done.findIndex(x => x === null); st.sel = n < 0 ? 0 : n;
  } else {
    st.tries++; st.bad = j; wrong(st, true);
    if (st.tries >= 2) {
      st.done[i] = q.pairs[i]; st.tries = 0; st.bad = null;
      st.msg = { kind: 'good', text: `👉 Ý ${i + 1} nối với <b>${q.right[q.pairs[i]]}</b>.` };
      const n = st.done.findIndex(x => x === null); st.sel = n < 0 ? 0 : n;
    }
  }
}
function onIdea(i) {
  const q = L.q, st = L.st;
  if (q.ideas[i][1]) {
    st.ok.push(i); st.msg = null;
    if (st.ok.length === q.ideas.filter(x => x[1]).length) st.phase = 'model';
  } else { st.no.push(i); L.miss++; st.msg = { text: 'Ý này <b>chưa đúng</b>, con chọn ý khác nhé 💛' }; }
}

/* =========================================================
   ÔN NHANH (hỏi 2 lựa chọn từ thẻ nhớ)
   ========================================================= */
let Q = null;
function startQuiz() {
  const s = subj(UI.sid), d = de(s, UI.did);
  const ids = [];
  d.qs.forEach(q => q.kn.forEach(k => { if (!ids.includes(k)) ids.push(k); }));
  Q = { list: shuffle(ids).slice(0, 8).map(k => ({ k, opts: shuffle([0, 1]), ans: null })), i: 0, right: 0, d };
  go({ view: 'quiz' });
}
function vQuiz() {
  if (!Q) return vPath();
  if (Q.i >= Q.list.length) {
    return `<div class="result"><div class="bigemoji">🏆</div><h2 class="h1">Ôn xong rồi!</h2>
      ${say(`Con nhớ được <b>${Q.right}/${Q.list.length}</b> thẻ và được thêm <b>${Q.right} ⭐</b>. Ngày mai mình ôn tiếp nhé, mỗi ngày một chút là nhớ lâu!`)}
      <div class="stack" style="width:100%"><button class="btn block" data-act="review">🔁 Ôn thêm lượt nữa</button><button class="btn ghost block" data-act="back">Về lộ trình</button></div></div>`;
  }
  const it = Q.list[Q.i], k = KN[it.k];
  const pct = Q.i / Q.list.length * 100;
  let body;
  if (it.ans == null) {
    body = `<div class="card stack"><div class="row"><span style="font-size:40px">${k.ic}</span><b class="h3" style="flex:1">${k.quick[0]}</b>${sayParts(quickParts(k, it.opts))}</div>
      <div class="opts">${it.opts.map((o, x) => `<button class="opt" data-act="qz" data-o="${o}"><span class="L">${LETTERS[x]}</span><span>${k.quick[o + 1]}</span></button>`).join('')}</div></div>`;
  } else {
    body = `${say(it.ans ? `<b>${pick(CHEER)}</b> +1 ⭐` : 'Không sao! Cùng đọc lại thẻ này nhé 💛')}${knCard(it.k, { mini: true })}`;
  }
  return `<div class="ptop"><button class="x" data-act="back" aria-label="Thoát">✕</button><div class="prog"><i style="width:${pct}%"></i></div></div>
    <div class="steplbl"><span class="dot">🔁</span>Ôn lại ${Q.d.name} · ${Q.i + 1}/${Q.list.length}</div>
    <div class="stack rise">${body}</div>
    ${it.ans != null ? `<div class="footer"><div class="in"><button class="btn block" data-act="qnext">Tiếp tục ➜</button></div></div>` : ''}`;
}

/* =========================================================
   HẸN GIỜ NGHỈ
   ========================================================= */
const CLK = () => (DB.clock = DB.clock || { used: 0, lockUntil: 0, warned: false });
const isLocked = () => CLK().lockUntil > Date.now();
const GRACE = 5 * 60;
function lockNow() {
  const c = CLK(), r = DB.cfg.rest;
  let until;
  if (r > 0) until = Date.now() + r * 60000;
  else { const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(6, 0, 0, 0); until = d.getTime(); }
  c.lockUntil = until; c.used = 0; c.warned = false; save();
  stopSpeak();
  L = null; Q = null; UI.view = UI.pid ? 'subjects' : 'home';
  history.replaceState({ view: UI.view, pid: UI.pid, sid: UI.sid, did: UI.did }, '');
  render(); window.scrollTo(0, 0);
}
function unlock() { const c = CLK(); c.lockUntil = 0; c.used = 0; c.warned = false; save(); }
let lastTick = Date.now(), wasLocked = isLocked(), saveCount = 0;
setInterval(() => {
  const now = Date.now(), dt = Math.min(now - lastTick, 5000) / 1000; lastTick = now;
  const c = CLK();
  if (isLocked()) { if (!UI.gate && !UI.parent) { const el = document.getElementById('lockleft'); if (el) el.textContent = fmtLeft(c.lockUntil - now); } wasLocked = true; return; }
  if (wasLocked) { wasLocked = false; c.used = 0; save(); render(); return; }
  if (!DB.cfg.limit || document.visibilityState !== 'visible' || UI.parent || UI.gate || UI.view === 'home') return;
  c.used += dt;
  if (++saveCount % 10 === 0) save();
  const lim = DB.cfg.limit * 60;
  if (!c.warned && c.used >= lim - 300 && lim > 300) { c.warned = true; save(); toast('⏳ Còn 5 phút nữa là đến giờ nghỉ nhé!'); }
  const inLesson = UI.view === 'lesson' && L && !L.finished;
  if (c.used >= lim && (!inLesson || c.used >= lim + GRACE)) lockNow();
  else if (c.used >= lim && inLesson && !document.querySelector('.overtime')) {
    const t = document.querySelector('.ptop'); if (t) t.insertAdjacentHTML('afterend', '<div class="helpbox info overtime">⏰ Đã đủ ' + DB.cfg.limit + ' phút rồi! Con làm nốt câu này rồi nghỉ nhé.</div>');
  }
}, 1000);
window.addEventListener('storage', e => { if (e.key === KEY) { const d = load(); DB.clock = d.clock; DB.cfg = Object.assign(DB.cfg, d.cfg || {}); render(); } });

function fmtLeft(ms) {
  const m = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(m / 3600), mm = Math.floor(m % 3600 / 60), ss = m % 60;
  return h ? `${h} giờ ${mm} phút` : `${mm}:${String(ss).padStart(2, '0')}`;
}
function vLock() {
  const c = CLK();
  const tomorrow = DB.cfg.rest === 0;
  return `<div class="result lock">
    <div class="bigemoji">😴${MASCOT}</div>
    <h2 class="h1">Giờ nghỉ rồi!</h2>
    ${say(`Con đã học <b>${DB.cfg.limit} phút</b> rồi, giỏi lắm! Bây giờ mình <b>nghỉ ngơi</b> cho mắt và đầu óc thư giãn nhé.`)}
    <div class="card stack center"><span class="muted" style="font-weight:800">${tomorrow ? 'Con học tiếp vào sáng mai nhé' : 'Con học tiếp được sau'}</span>
      <span class="lockleft" id="lockleft">${tomorrow ? '' : fmtLeft(c.lockUntil - Date.now())}</span></div>
    <div class="card stack" style="text-align:left">
      <b class="h3">Trong lúc nghỉ, con hãy:</b>
      <div>👀 Nhìn ra xa (cây xanh, bầu trời) một lúc</div>
      <div>💧 Uống một cốc nước</div>
      <div>🤸 Đứng dậy vươn vai, đi lại</div>
      <div>🗣️ Đọc to cho bố mẹ nghe 1 câu thần chú vừa học</div>
    </div>
    <button class="linkbtn" data-act="gate" data-for="unlock">🔓 Bố mẹ mở khóa</button>
  </div>`;
}
function newGate(f) { const a = 12 + Math.floor(Math.random() * 18), b = 12 + Math.floor(Math.random() * 7); return { a, b, for: f }; }
function vGate() {
  const g = UI.gate;
  return `<div class="hero"><div style="font-size:56px">👨‍👩‍👧</div><h2 class="h2">Phần dành cho bố mẹ</h2></div>
  <form class="card stack" data-form="gate">
    <p style="font-weight:700">Để tiếp tục, bố mẹ hãy tính:</p>
    <div class="center h1">${g.a} × ${g.b} = ?</div>
    <input class="input center" name="ans" inputmode="numeric" pattern="[0-9]*" autocomplete="off" autofocus aria-label="Kết quả">
    ${g.err ? '<div class="helpbox">Chưa đúng, bố mẹ thử phép tính mới nhé.</div>' : ''}
    <button class="btn block" type="submit">Xác nhận</button>
    <button class="btn ghost block" type="button" data-act="gateCancel">Quay lại</button>
  </form>`;
}
const TEST_SENTENCE = 'Năm 2024 thuộc thế kỉ XXI. Số 1 040 510 đọc là: một triệu không trăm bốn mươi nghìn năm trăm mười. Tính: (18 + 6) : 2 = 12. Diện tích là 25 m².';
function vParent() {
  const c = CLK(), cfg = DB.cfg;
  const chip = (act, v, cur, lbl) => `<button class="chip ${cur === v ? 'on' : ''}" data-act="${act}" data-v="${v}">${lbl}</button>`;
  const vs = viVoices();
  const cur = pickVoice();
  return `<div class="hero"><div style="font-size:56px">⚙️</div><h2 class="h2">Cài đặt cho bố mẹ</h2></div>
  <div class="card stack">
    <b class="h3">🔊 Giọng đọc tiếng Việt</b>
    <div class="chips">
      ${vs.map(v => `<button class="chip ${cur && cur.name === v.name ? 'on' : ''}" data-act="cfgVoice" data-v="${esc(v.name)}">${esc(v.name)}</button>`).join('')}
      <button class="chip ${!cur ? 'on' : ''}" data-act="cfgVoice" data-v="net">Giọng trực tuyến (cần mạng)</button>
    </div>
    ${vs.length ? '' : '<p class="small muted">Máy này <b>chưa có giọng tiếng Việt cài sẵn</b>, app sẽ dùng giọng trực tuyến (cần mạng). Trên máy tính, trình duyệt <b>Microsoft Edge</b> có sẵn giọng tiếng Việt rất rõ (HoaiMy, NamMinh). Trên điện thoại Android/iPhone, giọng tiếng Việt thường có sẵn.</p>'}
    <b>Tốc độ đọc</b>
    <div class="chips">${chip('cfgRate', 'slow', cfg.rate, '🐢 Chậm')}${chip('cfgRate', 'mid', cfg.rate, 'Vừa')}${chip('cfgRate', 'fast', cfg.rate, 'Nhanh')}</div>
    <div class="row between" style="gap:10px"><span class="small muted" style="flex:1">${esc(TEST_SENTENCE)}</span><button class="btn sm" data-act="testVoice">▶ Nghe thử</button></div>
    <p class="small muted">Trước khi đọc, app tự đổi số, phép tính, đơn vị, số La Mã, tên điểm (AB → a bê)… thành chữ tiếng Việt có dấu, để máy không đọc sai.</p>
    <button class="btn ghost block" data-act="proof">🔎 Soát lời đọc của từng đề</button>
  </div>
  <div class="card stack">
    <b class="h3">⏱️ Mỗi lượt học tối đa</b>
    <div class="chips">${[15, 20, 30, 45, 60].map(v => chip('cfgLimit', v, cfg.limit, v + ' phút')).join('')}${chip('cfgLimit', 0, cfg.limit, 'Không giới hạn')}</div>
    <p class="small muted">Chỉ tính lúc app đang mở trên màn hình. Trước 5 phút, app nhắc con. Nếu đang làm dở một câu, con được làm nốt (tối đa thêm 5 phút) rồi mới khóa.</p>
  </div>
  <div class="card stack">
    <b class="h3">😴 Sau đó nghỉ</b>
    <div class="chips">${[10, 15, 30, 60].map(v => chip('cfgRest', v, cfg.rest, v + ' phút')).join('')}${chip('cfgRest', 0, cfg.rest, 'Đến sáng mai')}</div>
  </div>
  <div class="card stack">
    <div>Lượt này con đã học: <b>${Math.floor(c.used / 60)} phút</b>${isLocked() ? ' · <b>đang khóa</b>' : ''}</div>
    <button class="btn ghost block" data-act="cfgReset">${isLocked() ? '🔓 Mở khóa ngay' : '↺ Đặt lại giờ (bắt đầu lượt mới)'}</button>
  </div>
  <button class="btn block" data-act="parentDone">Xong</button>`;
}

/* ----- Soát lời đọc: hiện đúng chữ máy sẽ đọc, cạnh chữ hiển thị ----- */
function vProof() {
  const pr = UI.proof;
  const s = subj(pr.sid) || SUBJECTS[0];
  const d = de(s, pr.did) || s.des[0];
  const row = (label, shown, parts) => `<div class="proofrow"><div class="row between"><b class="small">${label}</b>${sayParts(parts)}</div>
    ${shown != null ? `<div class="proofshow">${shown}</div>` : ''}<div class="proofread">${parts.filter(Boolean).map(p => `<div>🔈 ${esc(p)}</div>`).join('')}</div></div>`;
  let list = '';
  if (d.passage) list += row('📖 Bài đọc', null, passageParts(d.passage));
  d.qs.forEach(q => {
    list += row(qlbl(q) + ' · ' + TYPE_NAME[q.type], q.q, qParts(q));
    if (q.why) list += row('↳ Lời giải', null, [N(noPre(q.why))]);
    if (q.hint) list += row('↳ Gợi ý', null, [N(q.hint)]);
    if (q.mau) list += row('↳ Bài mẫu', null, [N(q.mau)]);
  });
  return `<div class="hero"><div style="font-size:44px">🔎</div><h2 class="h2">Soát lời đọc</h2>
    <p class="small muted">Dòng 🔈 là chữ <b>đúng như máy sẽ đọc</b>. Bấm 🔊 để nghe thử.</p></div>
  <div class="tabs">${SUBJECTS.map(x => `<button class="${x.id === s.id ? 'on' : ''}" data-act="proofS" data-sid="${x.id}">${x.name}</button>`).join('')}</div>
  <div class="tabs">${s.des.map(x => `<button class="${x.id === d.id ? 'on' : ''}" data-act="proofD" data-did="${x.id}">${x.name}</button>`).join('')}</div>
  <div class="stack">${list}</div>
  <button class="btn block" data-act="proofDone">Xong</button>`;
}

/* =========================================================
   SỰ KIỆN
   ========================================================= */
app.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.dataset.form === 'gate') {
    const v = parseInt(new FormData(e.target).get('ans'), 10);
    const g = UI.gate;
    if (v !== g.a * g.b) { UI.gate = newGate(g.for); UI.gate.err = true; render(); return; }
    UI.gate = null;
    if (g.for === 'unlock') { unlock(); toast('Đã mở khóa. Lượt học mới bắt đầu.'); }
    else UI.parent = true;
    render(); window.scrollTo(0, 0); return;
  }
  const name = (new FormData(e.target).get('name') || '').toString().trim();
  if (!name) { toast('Con gõ tên vào ô trống nhé!'); return; }
  const p = { id: 'p' + Date.now().toString(36), name: name.slice(0, 20), ava: UI.newAva, done: {}, seen: {}, bonus: 0, last: null };
  DB.profiles.push(p); save();
  UI.adding = false;
  go({ view: 'subjects', pid: p.id });
});

app.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act;
  if (a === 'del') { e.stopPropagation(); }
  switch (a) {
    case 'say': { const x = SAY[+b.dataset.i]; if (x) speak(x); return; }
    case 'gate': UI.gate = newGate(b.dataset.for); render(); return;
    case 'gateCancel': UI.gate = null; render(); return;
    case 'cfgLimit': DB.cfg.limit = +b.dataset.v; save(); render(); return;
    case 'cfgRest': DB.cfg.rest = +b.dataset.v; save(); render(); return;
    case 'cfgRate': DB.cfg.rate = b.dataset.v; save(); render(); return;
    case 'cfgVoice': DB.cfg.voice = b.dataset.v; save(); render(); speak([N(TEST_SENTENCE)]); return;
    case 'testVoice': speak([N(TEST_SENTENCE)]); return;
    case 'cfgReset': unlock(); toast('Đã đặt lại: bắt đầu lượt học mới.'); render(); return;
    case 'parentDone': stopSpeak(); UI.parent = false; render(); return;
    case 'proof': UI.proof = { sid: SUBJECTS[0].id, did: SUBJECTS[0].des[0].id }; render(); window.scrollTo(0, 0); return;
    case 'proofS': stopSpeak(); UI.proof = { sid: b.dataset.sid, did: subj(b.dataset.sid).des[0].id }; render(); return;
    case 'proofD': stopSpeak(); UI.proof.did = b.dataset.did; render(); return;
    case 'proofDone': stopSpeak(); UI.proof = null; render(); window.scrollTo(0, 0); return;
  }
  if (isLocked() || UI.gate || UI.parent) return;
  switch (a) {
    case 'noop': return;
    case 'adding': UI.adding = true; UI.manage = false; render(); return;
    case 'cancelAdd': UI.adding = false; render(); return;
    case 'ava': { const inp = app.querySelector('input[name=name]'); const v = inp ? inp.value : ''; UI.newAva = b.dataset.a; render(); const i2 = app.querySelector('input[name=name]'); if (i2) i2.value = v; return; }
    case 'manage': UI.manage = !UI.manage; render(); return;
    case 'del': {
      const p = DB.profiles.find(x => x.id === b.dataset.id);
      if (p) { UI.delId = p.id; render(); }
      return;
    }
    case 'delYes': DB.profiles = DB.profiles.filter(x => x.id !== UI.delId); UI.delId = null; save(); if (!DB.profiles.length) UI.manage = false; render(); return;
    case 'delNo': UI.delId = null; render(); return;
    case 'enter': go({ view: 'subjects', pid: b.dataset.id }); return;
    case 'home': stopSpeak(); go({ view: 'home', pid: null, sid: null, did: null, manage: false, adding: false }); return;
    case 'back': stopSpeak(); history.back(); return;
    case 'openPath': {
      const s = subj(b.dataset.sid), p = prof();
      const keep = p.last && p.last.sid === s.id && de(s, p.last.did) ? p.last.did : s.des[0].id;
      go({ view: 'path', sid: s.id, did: b.dataset.did || keep }); return;
    }
    case 'tab': UI.did = b.dataset.did; history.replaceState({ view: UI.view, pid: UI.pid, sid: UI.sid, did: UI.did }, ''); prof().last = { sid: UI.sid, did: UI.did }; save(); render(); return;
    case 'cards': go({ view: 'cards' }); return;
    case 'passage': go({ view: 'passage' }); return;
    case 'start':
      stopSpeak();
      if (UI.view === 'lesson') { history.replaceState({ view: 'path', pid: UI.pid, sid: UI.sid, did: UI.did }, ''); UI.view = 'path'; }
      startLesson(+b.dataset.n); return;
    case 'review':
      stopSpeak();
      if (UI.view === 'lesson' || UI.view === 'quiz') { history.replaceState({ view: 'path', pid: UI.pid, sid: UI.sid, did: UI.did }, ''); UI.view = 'path'; }
      startQuiz(); return;
    case 'quit': stopSpeak(); L = null; if (DB.cfg.limit && CLK().used >= DB.cfg.limit * 60) lockNow(); history.back(); return;
  }
  /* trong bài học */
  if (UI.view === 'lesson' && L) {
    const step = L.steps[L.i];
    if (a === 'next') {
      stopSpeak();
      if (L.i + 1 >= L.steps.length) return finishLesson();
      L.i++; render(); window.scrollTo(0, 0); return;
    }
    if (a === 'recall') { step.ans = +b.dataset.o === 0; const p = prof(); const s = p.seen[step.kn]; if (s) { s.c++; s.t = Date.now(); save(); } render(); return; }
    if (a === 'read') { step.reads = Math.max(step.reads, +b.dataset.i); render(); return; }
    const pasOpen = (app.querySelector('details.pasbox') || {}).open;
    if (a === 'cd') onCalc(+b.dataset.d);
    else if (a === 'mcq') onMcq(+b.dataset.i);
    else if (a === 'tf') onTf(+b.dataset.i, b.dataset.v === '1');
    else if (a === 'cls') onCls(+b.dataset.c);
    else if (a === 'fill') onFill(b.dataset.w);
    else if (a === 'msel') { L.st.sel = +b.dataset.i; L.st.bad = null; L.st.tries = 0; }
    else if (a === 'mpick') onMatch(+b.dataset.j);
    else if (a === 'idea') onIdea(+b.dataset.i);
    else return;
    stopSpeak();
    render();
    const pb = app.querySelector('details.pasbox'); if (pb && pasOpen !== undefined) pb.open = pasOpen;
    if (doSolved() && L.st.msg == null) { const f = app.querySelector('.footer'); if (f) f.scrollIntoView({ block: 'end' }); }
    return;
  }
  if (UI.view === 'quiz' && Q) {
    if (a === 'qz') { stopSpeak(); const it = Q.list[Q.i]; it.ans = +b.dataset.o === 0; if (it.ans) { Q.right++; const p = prof(); p.bonus = (p.bonus || 0) + 1; } const s = prof().seen[it.k]; if (s) { s.c++; s.t = Date.now(); } save(); render(); return; }
    if (a === 'qnext') { stopSpeak(); Q.i++; render(); window.scrollTo(0, 0); return; }
  }
});

/* khởi động */
history.replaceState({ view: 'home' }, '');
render();
})();
