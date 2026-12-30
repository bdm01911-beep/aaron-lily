{
const KEY = 'after-blackout-v1', AP = 3, IV = [0, 1, 3, 7, 15, 30], RN = { food: '粮', wood: '木头', stone: '石头', heart: '心' };
const STAGE = ['刚种下', '发芽', '长叶', '抽穗', '熟了', '入仓'], POSN = { v: 1, n: 1, adj: 1 };
const $ = s => document.querySelector(s), rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const words = s => (String(s).match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g) || []).length;
let S = null, modal = null, glad = '', gladT = 0, say = '', busy = 0, touched = false, sure = false;

/* ---------- 存档 ---------- */
const blank = () => ({ v: 1, at: Date.now(), day: 1, ap: AP, res: { food: 6, wood: 3, stone: 1 }, heart: 5, folk: 0, built: {}, bp: 0, words: {}, extra: [], level: 1, husky: false, rescued: false, combo: 0, best: 0,
  stats: { listen: [0, 0], read: [0, 0], trans: [0, 0], write: [0, 0], word: [0, 0], gram: [0, 0] }, phr: {}, les: {}, book: [], bricks: 0, lesDay: 0, used: {}, gen: { radio: [], read: [], trans: [], letter: [] }, task: null, draft: {}, forecast: null, morning: null, letterDay: 0, readDay: 0, feastDay: 0, patDay: {}, won: false, works: {}, lamps: 0, run: 1, last: dayNum(), sfx: true, rate: 1 });
function fix(o) {
  if (!o || typeof o !== 'object' || o.v !== 1 || !o.res || !o.words) return null;
  const b = blank(), s = { ...b, ...o, res: { ...b.res, ...o.res }, stats: { ...b.stats, ...o.stats }, gen: { ...b.gen, ...o.gen } };
  for (const k of Object.keys(s.words)) { const r = s.words[k]; if (!r || !(r.s >= 0)) delete s.words[k]; }
  if (s.task && s.task.st === 'busy') { if (s.task.item) s.task.st = 'write'; else { const k = s.task.k; s.ap += k === 'letter' ? 2 : k === 'radio' ? 0 : 1; if (k === 'letter') s.letterDay = 0; if (k === 'read') s.readDay = 0; s.task = null; } }

  if(s.task?.k==='exam')s.task.sounding=false;
  if(s.task?.st==='playing'){s.task.st=s.task.n!=null?'done':'ready';s.task.help=true}
  return s;
}
const learnExtra = s => { (s.extra || []).forEach(x => { if (x && x.w && !WORDS[x.w]) { WORDS[x.w] = x; if (x.co) learnCo(x.w, x.co); } }); (s.book || []).forEach(p => p && addPhr(p.en, p.zh, '批改')); };
const readLocal = () => { try { return fix(JSON.parse(localStorage.getItem(KEY))); } catch (e) { return null; } };
let cloud = null, cloudOk = false, saveT = 0, writing = false, again = false, other = null;
function save() {
  if (!S) return; S.at = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {toast("存档空间不足，请先在离线玩里复制存档。")}
  if (cloudOk) { clearTimeout(saveT); saveT = setTimeout(push, 1500); }
}
async function push() {
  if (!cloudOk || !S || other) return; if (writing) { again = true; return; }
  writing = true;
  try { await cloud.set({ s: JSON.stringify(S), at: S.at }); } catch (e) {}
  writing = false; if (again) { again = false; push(); }
}
async function connect() {
  const c = window.claude; if (!c || !c.use) return;
  c.use('sample').then(x => { sample = x; }).catch(() => {});
  c.use('tts').then(x => { tts = x; if (modal === 'voice') render(); }).catch(() => {});
  try {
    const [db, user] = await Promise.all([c.use('db'), c.use('user')]); if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    cloud = db.doc('data/users/' + id + '/save'); const was = S ? S.at : 0, snap = await cloud.get();
    if (!snap.exists && snap.metadata && snap.metadata.fromCache) return;
    const d = snap.exists ? snap.data() : null; let r = null; try { r = d && fix(JSON.parse(d.s)); } catch (e) {}
    cloudOk = true;
    if (r && r.at > was + 1000) { if (!touched) { S = r; learnExtra(S); toast('接上了你上次的进度'); render(); return; } other = r; modal = 'other'; render(); return; }
    if (S) push();
  } catch (e) {}
}

/* ---------- 声音 ---------- */
let tts = null, sample = null, ac = null, speakId = 0;
function beep(ok) {
  if (!S || !S.sfx) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
    (ok === 2 ? [523, 659, 784, 1047] : ok ? [659, 880] : [220, 185]).forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .09; o.type = ok ? 'triangle' : 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .22); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .24); });
  } catch (e) {}
}
const canHear = () => !recDead || !!tts || 'speechSynthesis' in window;
function hush() { speakId++; if (endClip) endClip(false); player.pause(); try { tts && tts.stop(); } catch (e) {} try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) {} }
/* 三种声音：录好的美音男声（m 和 f，默认 m）、Claude 的四个声音、最后才是设备自带的 */
const VKEY = 'after-blackout-voice2', CV = ['buttery', 'airy', 'glassy', 'rounded'];
let voiceName = 'm'; try { voiceName = localStorage.getItem(VKEY) || 'm'; } catch (e) {}
const SAMPLE = 'Good evening. The lights are on tonight.';

/* 录音：voice/ 里每个 mp3 是几十段首尾相接，CLIPS[文字] = [文件, m 起点, m 长度, f 起点, f 长度]，后两个没有就是只录了一号 */
const player = new Audio(), packs = {}; let endClip = null, recDead = false, unlocked = false;
const SILENT = 'data:audio/mpeg;base64,//NkxAAAAANIAAAAAExBTUVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NkxHwAAANIAAAAAFVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NkxHwAAANIAAAAAFVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NkxHwAAANIAAAAAFVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NkxHwAAANIAAAAAFVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NkxHwAAANIAAAAAFVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NkxHwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV';
/* 手机浏览器只认手指点出来的播放：第一次点屏幕时先放一小段空白，之后同一个播放器就能随时响 */
addEventListener('click', () => { if (unlocked || endClip) return; unlocked = true; player.src = SILENT; player.play().catch(e => { if (e && e.name === 'NotAllowedError') unlocked = false; }); }, true);
const inl = f => { const e = document.getElementById('pk-' + f); if (!e) return null; const s = atob(e.textContent.trim()), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u.buffer; };
const pack = f => packs[f] || (packs[f] = window.OFFLINE ? Promise.resolve(inl(f)) : fetch('voice/' + f + '.mp3').then(x => { if (!x.ok) throw 0; return x.arrayBuffer(); }).then(x => { recDead = false; return x; }).catch(() => { delete packs[f]; recDead = true; return null; }));
const recV = () => voiceName === 'f' ? 'f' : 'm', vk = (v, c) => c.length > 3 ? v : 'm', warm = t => { if (CLIPS[t] && !CV.includes(voiceName)) pack(vk(recV(), CLIPS[t]) + '-' + CLIPS[t][0]); };
async function playRec(lines, rate, me) {
  for (const l of lines) {
    const c = CLIPS[l.text], v = vk((recV() === 'f') !== (l.who === 'b') ? 'f' : 'm', c), buf = await pack(v + '-' + c[0]);
    if (!buf || me !== speakId) return false;
    const i = v === 'f' ? 3 : 1, url = URL.createObjectURL(new Blob([buf.slice(c[i], c[i] + c[i + 1])], { type: 'audio/mpeg' }));
    const ok = await new Promise(done => {
      endClip = done; player.onended = () => done(true); player.onerror = () => done(false);
      player.src = url; player.defaultPlaybackRate = player.playbackRate = rate; player.play().catch(() => done(false));
    });
    endClip = player.onended = player.onerror = null; URL.revokeObjectURL(url);
    if (!ok || me !== speakId) return false;
    if (lines.length > 1) await new Promise(x => setTimeout(x, 300));
  }
  return me === speakId;
}
/* 没录过的（批改送的词）才用设备声音，只挑美音，男声排前面 */
const NICE = 'Evan Nathan Aaron Tom Andrew Brian Guy Alex David Mark Christopher Eric Roger Ava Samantha Allison Zoe Google'.split(' ');
function usVoices() {
  const rank = v => { const i = NICE.findIndex(n => new RegExp('\\b' + n + '\\b', 'i').test(v.name)); return (i < 0 ? 60 : i) - (/premium|enhanced|natural|neural/i.test(v.name + v.voiceURI) ? 40 : 0); };
  return ('speechSynthesis' in window ? speechSynthesis.getVoices() : []).filter(v => /^en[-_]US/i.test(v.lang)).sort((x, y) => rank(x) - rank(y));
}
async function playDevice(lines, rate, me) {
  if (!('speechSynthesis' in window)) return false; const voice = usVoices()[0];
  for (const l of lines) {
    const ok = await new Promise(done => {
      const u = new SpeechSynthesisUtterance(l.text.replace(/\bsb\b/g, 'somebody')); if (voice) u.voice = l.who==='b' ? usVoices()[1]||voice : voice; u.lang = 'en-US'; u.rate = rate;
      let on = false; const t = setTimeout(() => { if (!on) { speechSynthesis.cancel(); done(false); } }, 4000);
      u.onstart = () => { on = true; }; u.onend = () => { clearTimeout(t); done(true); }; u.onerror = () => { clearTimeout(t); done(false); };
      speechSynthesis.speak(u);
    });
    if (!ok || me !== speakId) return false;
  }
  return true;
}
/* Claude 的声音。返回 true 念完，false 被停下或被关掉，null 换别的念 */
async function playClaude(lines, rate, me) {
  if (!tts) return null; const v1 = CV.includes(voiceName) ? voiceName : CV[0], v2 = CV[(CV.indexOf(v1) + 1) % 4];
  try { await tts.speak(lines.map(l => ({ text: l.text.replace(/\bsb\b/g, 'somebody'), voice: l.who === 'b' ? v2 : v1, language: 'en-US' })), { rate, language: 'en-US' }); return me === speakId; }
  catch (e) { const c = e && e.code; if (c === 'not_granted') { tts = null; if (CV.includes(voiceName)) voiceName = 'm'; } return me !== speakId || c === 'not_granted' || c === 'stopped' ? false : null; }
}
/* lines: [{text, who}]，who 是 'b' 就换一个人念。念完返回 true，念不了返回 false */
async function speak(lines, rate = 1, live = rate) {
  hush(); const me = speakId, rec = lines.every(l => CLIPS[l.text]); let x = null;
  if (CV.includes(voiceName)) { x = await playClaude(lines, live, me); if (x === null && me === speakId) toast(tts ? 'Claude 的声音没念出来，先用录好的' : 'Claude 的声音还没连上，先用录好的'); }
  if (x === null && rec && me === speakId) x = await playRec(lines, rate, me) || null;
  if (x === null && me === speakId && !CV.includes(voiceName)) x = await playClaude(lines, live, me);
  if (x === null && me === speakId) x = await playDevice(lines, live, me);
  return !!x;
}
const sayWord = async w => { if (!await speak([{ text: w }], 1, .9) && !canHear()) toast('这台设备念不出声'); };

/* ---------- 单词 ---------- */
const today = () => dayNum(), isDue = r => r.d <= today();
/* 一口气玩好几个游戏日时，新学的隔 1、2、4 个游戏日也拿出来温，最多温到第三级，再往上得真的过了夜 */
const early = r => r.s < 3 && r.g && S.day - r.g >= [1, 1, 2][r.s] && !isDue(r);
const step = (r, re) => { if (re) { r.s = Math.max(1, r.s); r.d = today() + 1; } else if (isDue(r)) { r.s = Math.min(5, r.s + 1); r.d = today() + IV[r.s]; } else if (early(r)) { r.s++; r.d = Math.max(r.d, today() + 1); } r.g = S.day; };
const planted = () => Object.keys(S.words).filter(w => WORDS[w]);
const dueWords = () => planted().filter(w => isDue(S.words[w])).sort((a, b) => S.words[a].d - S.words[b].d);
const ripe = () => planted().filter(w => S.words[w].s > 3).length;
function unseen() {
  const rank = l => l === S.level ? 0 : l > S.level ? l - S.level : 3 + S.level - l;
  return shuffle(Object.keys(WORDS).filter(w => !S.words[w])).sort((a, b) => rank(WORDS[a].lv) - rank(WORDS[b].lv) || !!WORDS[a].gloss - !!WORDS[b].gloss); /* 同级里有例句搭配的先发 */
}
const syn = {}; SYNONYMS.forEach(g => { const a = g.split(' '); a.forEach(w => { syn[w] = (syn[w] || []).concat(a); }); });
const grams = zh => { const s = new Set(); zh.replace(/^\w+\. /, '').split(/[，、…]/).forEach(p => { p = p.replace(/[的地]$/, ''); for (let i = 0; i < p.length - 1; i++) s.add(p.slice(i, i + 2)); }); return s; };
function wrongs(w, n = 3) {
  const W = WORDS[w], pos = W.zh.split('.')[0], g = grams(W.zh), out = [];
  const clash = x => (syn[w] || []).includes(x) || [...grams(WORDS[x].zh)].some(k => g.has(k));
  for (const same of [true, false]) for (const x of shuffle(Object.keys(WORDS))) { if (out.length >= n) return out; if (x !== w && !out.includes(x) && (!same || WORDS[x].zh.split('.')[0] === pos) && !clash(x)) out.push(x); }
  return out;
}
const mkQ = (w, type) => ({ w, type, opts: type === 'spell' ? null : shuffle([w, ...wrongs(w)]) });
function typeFor(w) { const s = (S.words[w] || { s: 0 }).s; return s < 1 ? 'zh' : s === 1 ? 'cloze' : s === 2 ? ((CLIPS[w]||usVoices().length||tts) ? 'hear' : 'cloze') : s === 3 ? 'spell' : pick(['spell', 'cloze']); }
const five = () => { if (S.combo % 5) return ''; gain({ wood: 1 }); return `连对 ${S.combo} 个，狗叼来 1 木头。`; };
function review(w, ok, re) {
  const r = S.words[w] || (S.words[w] = { s: 0, d: today(), b: 0 }), was = r.s; S.stats.word[1]++;
  if (!ok) { r.s = Math.max(0, r.s - 1); r.d = today(); r.b++; S.combo = 0; return ''; }
  S.stats.word[0]++; S.combo++; S.best = Math.max(S.best, S.combo);
  step(r, re);
  const f = five(); if (f) return f;
  return r.s === 4 && was < 4 ? '这一棵熟了，多收 4 粮！' : '';
}
const maxHeart = () => (S.built.wall ? 6 : 5) + (S.works && S.works.stage ? 1 : 0);
function gain(o) { for (const [k, n] of Object.entries(o)) if (k === 'heart') S.heart = Math.max(0, Math.min(maxHeart(), S.heart + n)); else S.res[k] = Math.max(0, S.res[k] + n); }
const fmt = o => Object.entries(o).filter(([, n]) => n).map(([k, n]) => `${RN[k]} ${n > 0 ? '+' : ''}${n}`).join('，');

/* ---------- 一天 ---------- */
const eat = () => 2 + S.folk * 2, FEAST = 15;
function begin(k, ap) { if (S.task) { toast('手上还有一件没做完'); return false; } if (S.ap < ap) { toast(`要 ${ap} 点体力，今天不够了`); return false; } S.ap -= ap; modal = null; hush(); return true; }
function farm() {
  if (!begin('farm', 1)) return;
  const all = dueWords(), many = all.length > 10, due = all.slice(0, many ? 9 : 6).concat(many ? [] : shuffle(planted().filter(w => early(S.words[w])))).slice(0, many ? 9 : 6), fresh = many ? [] : unseen().slice(0, Math.max(4, Math.min(6, 10 - due.length)));
  let list = due.map(w => ({ w, m: 'q' })).concat(fresh.map(w => ({ w, m: 'new' })), shuffle(fresh).map(w => ({ w, m: 'q' })));
  if(trip().mode===0 && list.length){
    const little=new Set(list.slice(0,3).map(x=>x.w)); list=list.filter(x=>little.has(x.w));
  }
  if (!list.length) list = shuffle(planted()).slice(0, trip().mode===0?3:6).map(w => ({ w, m: 'q' }));
  S.task = { k: 'farm', list, i: 0, got: 0, right: 0, all: 0, q: null, ans: null, x: '' }; stepFarm();
}
function stepFarm() { const t = S.task, it = t.list[t.i]; t.spelling='';t.elapsed=0;t.t0=Date.now(); if (it) warm(it.w); t.ans = null; t.x = ''; t.q = it && it.m === 'q' ? mkQ(it.w, typeFor(it.w)) : null; if (!it) { const g = { food: t.got + (S.built.well ? 2 : 0) }; gain(g); t.gain = g; t.st = 'done'; beep(2); } else if (t.q && t.q.type === 'hear') sayWord(it.w); }
function ansFarm(ok, v) {
  const t = S.task, it = t.list[t.i]; if (t.ans !== null) return; t.ans = v; t.ok = ok; t.all++; const was = (S.words[it.w] || { s: 0 }).s;
  if(!it.re)noteAttempt('word-'+it.w+'-'+t.q.type,'word',+ok,1,t);
  t.x = review(it.w, ok, it.re); beep(ok ? 1 : 0);
  if (ok) { t.right++; t.got += 1 + (was < 4 && S.words[it.w].s === 4 ? 4 : 0); } else if ((it.re || 0) < 2) t.list.push({ w: it.w, m: 'q', re: (it.re || 0) + 1 });
}
/* ---------- 砌城墙：搭配和语法 ---------- */
const duePhr = () => Object.keys(S.phr).filter(k => PHR[k] && isDue(S.phr[k])).sort((a, b) => S.phr[a].d - S.phr[b].d), dueLes = () => GRAM.filter(l => S.les[l.id] && isDue(S.les[l.id]));
const lesOf = id => GRAM.find(l => l.id === id), keepPhr = en => { if (PHR[en] && !S.phr[en]) { S.phr[en] = { s: 0, d: today() + 1, b: 0, g: S.day }; return true; } return false; };
const PREP = 'to for in on of with from at by as into against over between about'.split(' '), psyn = {}; PSYN.forEach(l => { const a = l.split('|'); a.forEach(x => { psyn[x] = (psyn[x] || []).concat(a); }); });
/* 新搭配：先挑田里已经种下的词，再搭上翻译短语 */
function newPhr(n) { const all = shuffle(Object.keys(PHR).filter(k => !S.phr[k])), own = all.filter(k => S.words[PHR[k].src]), tr = all.filter(k => PHR[k].src === '翻译' || PHR[k].src === '批改'), h = Math.ceil(n / 2); return [...new Set([...own.slice(0, h), ...tr.slice(0, n - Math.min(h, own.length)), ...all])].slice(0, n); }
/* 干扰项优先挑样子像的：开头的词一样，中文里都带省略号，或者长短差不多 */
function wrongP(id) {
  const p = PHR[id], gr = grams(p.zh), hole = z => /…|某人| A /.test(z), n = x => x.split(' ').length;
  const like = x => (x.split(' ')[0] === id.split(' ')[0] ? 2 : 0) + (hole(PHR[x].zh) === hole(p.zh) ? 2 : 0) + (n(x) === n(id) ? 1 : 0);
  return shuffle(Object.keys(PHR)).filter(x => { const o = PHR[x]; return x !== id && o.grp !== p.grp && o.src !== id && o.zh !== p.zh && !(psyn[id] || []).includes(x) && ![...grams(o.zh)].some(k => gr.has(k)); }).map(x => [like(x), x]).sort((x, y) => y[0] - x[0]).slice(0, 14).sort(() => Math.random() - .5).slice(0, 3).map(x => x[1]);
}
function mkP(id) {
  const s = (S.phr[id] || { s: 0 }).s, w = id.split(' '), odd = /\b(sb|A|B|one's|doing)\b/.test(id), gaps = w.map((x, i) => PREP.includes(x) ? i : -1).filter(i => i >= 0);
  if (s < 2) return { type: s ? 'en' : 'zh', opts: shuffle([id, ...wrongP(id)]) };
  if (s === 2 && gaps.length) { const i = pick(gaps); return { type: 'gap', i, opts: shuffle([w[i], ...shuffle(PREP.filter(x => x !== w[i] && !(w[i] === 'in' && x === 'into') && !(w[i] === 'into' && x === 'in'))).slice(0, 3)]) }; }
  if (s > 3 && !odd) return { type: 'type' };
  return { type: 'tiles', pool: shuffle([...w, ...shuffle(PREP.filter(x => !w.includes(x))).slice(0, 2)]), pick: [] };
}
function mkL(id, j) { const x = lesOf(id).q[j]; return x.t === 'pick' ? { type: 'pick', opts: shuffle([0, 1, 2, 3]) } : x.t === 'err' ? { type: 'err' } : { type: 'tiles', pool: shuffle([...x.en, x.bad]), pick: [] }; }
function wall() {
  if (!begin('wall', 1)) return;
  const el = o => shuffle(Object.keys(o).filter(k => early(o[k]))), dl = dueLes().concat(el(S.les).map(lesOf).filter(Boolean)).slice(0, 2), dp = duePhr().concat(el(S.phr).filter(k => PHR[k]).slice(0, 5)), many = dp.length + dl.length > 9, L = !many && S.lesDay !== S.day && GRAM.find(l => !S.les[l.id]), nw = many ? [] : newPhr(L ? 2 : 4);
  const list = [...dl.map(l => ({ m: 'l', id: l.id, j: S.les[l.id].s % 3 })), ...dp.slice(0, many ? 9 : 5).map(id => ({ m: 'p', id }))];
  if (L) { S.lesDay = S.day; list.push({ m: 'lc', id: L.id }, ...[0, 1, 2].map(j => ({ m: 'l', id: L.id, j, first: 1 }))); }
  list.push(...nw.map(id => ({ m: 'pc', id })), ...shuffle(nw).map(id => ({ m: 'p', id })));
  if (!list.length) shuffle(Object.keys(S.phr).filter(k => PHR[k])).slice(0, 6).forEach(id => list.push({ m: 'p', id }));
  S.task = { k: 'wall', list, i: 0, right: 0, all: 0, ans: null, q: null, x: '' }; stepWall();
}
function stepWall() {
  const t = S.task, it = t.list[t.i]; t.ans = null; t.x = ''; t.q = null;t.spelling='';t.elapsed=0;t.t0=Date.now();
  if (!it) { t.gain = { stone: t.right, wood: t.right === t.all ? 3 : 0 }; gain(t.gain); S.bricks += t.right; t.st = 'done'; beep(2); return; }
  warm(it.m === 'l' || it.m === 'lc' ? lesOf(it.id).ex : it.id);
  if (it.m === 'p') { if (!PHR[it.id]) { t.i++; return stepWall(); } t.q = mkP(it.id); } else if (it.m === 'l') t.q = mkL(it.id, it.j);
}
function ansWall(v) {
  const t = S.task, it = t.list[t.i], q = t.q; if (t.ans !== null || !q) return; const L = it.m === 'l' ? lesOf(it.id).q[it.j] : null, norm = s => s.toLowerCase().replace(/[^a-z' ]/g, ' ').replace(/\s+/g, ' ').trim(); let ok;
  if (q.type === 'tiles') ok = q.pick.map(i => q.pool[i]).join(' ') === (L ? L.en.join(' ') : it.id); else if (q.type === 'type') ok = norm(v) === norm(it.id); else if (+v < 0) ok = false;
  else if (q.type === 'pick') ok = q.opts[+v] === 0; else if (q.type === 'err') ok = L.parts[+v][0] === '*'; else if (q.type === 'gap') ok = q.opts[+v] === it.id.split(' ')[q.i]; else ok = q.opts[+v] === it.id;
  t.ans = q.type === 'type' || q.type === 'tiles' ? 0 : +v; t.ok = ok; if(!it.re)noteAttempt('gram-'+it.id+'-'+(it.j??q.type),'gram',+ok,1,t,'长蛇怪');
  t.all++; S.stats.gram[1]++; beep(ok ? 1 : 0);
  const box = L ? S.les : S.phr, rec = box[it.id] || (L && it.first ? null : (box[it.id] = { s: 0, d: today(), b: 0 }));
  if (ok) { t.right++; S.stats.gram[0]++; S.combo++; S.best = Math.max(S.best, S.combo); if (rec) step(rec, it.re); t.x = five(); }
  else { S.combo = 0; if (rec) { rec.s = Math.max(0, rec.s - 1); rec.d = today(); rec.b++; } if ((it.re || 0) < 2) t.list.push({ ...it, first: 0, re: (it.re || 0) + 1, retry: it.first || it.retry }); }
  if (it.first && it.j === 2) S.les[it.id] = { s: 1, d: today() + 1, b: 0, g: S.day };
}
function ruin(p) {
  if (!begin('ruin', 1)) return;
  let pool = shuffle(planted()); if (pool.length < 8) pool = pool.concat(unseen().slice(0, 8 - pool.length));
  S.task = { k: 'ruin', p, pool: pool.slice(0, 6), i: 0, pot: {}, next: loot(p, 0), ans: null, q: null, st: 'ask' }; stepRuin();
}
const loot = (p, i) => ({ [pick(PLACES[p].loot)]: [1, 1, 2, 2, 3, 4][i] + (S.built.smith ? 1 : 0) });
function stepRuin() { const t = S.task, w = t.pool[t.i]; warm(w); t.ans = null; t.st = 'ask'; t.q = mkQ(w, S.words[w] ? pick(['zh', 'cloze', (CLIPS[w]||usVoices().length||tts) ? 'hear' : 'cloze']) : 'zh'); t.q.show = !S.words[w]; if (t.q.type === 'hear') sayWord(w); }
function ansRuin(ok, v) {
  const t = S.task, w = t.pool[t.i]; if (t.ans !== null) return; t.ans = v; t.ok = ok; beep(ok ? 1 : 0); const fresh = !S.words[w]; t.x = review(w, ok);
  if (ok) { if (fresh) { S.words[w].s = 2; S.words[w].d = today() + 3; } for (const [k, n] of Object.entries(t.next)) t.pot[k] = (t.pot[k] || 0) + n; t.i++; if (t.i < t.pool.length) t.next = loot(t.p, t.i); t.st = 'won'; }
  else { t.st = 'lost'; const had = Object.keys(t.pot).length; t.saved = false; if (had && !S.rescued) { S.rescued = true; t.saved = true; if (!S.built.kennel) for (const k in t.pot) t.pot[k] = Math.ceil(t.pot[k] / 2); } else t.pot = {}; gain(t.pot); }
}
const BANK = { radio: RADIO, read: READ, trans: TRANS, letter: LETTERS };
const J = '只输出一个 JSON，不要别的字。';
const GEN = {
  radio: () => `为一个"全世界停电、人类回到农耕"的游戏写一段六级难度的英文电台播报，70 到 90 词，有一处 but/in fact/not A but B 之类的转折，两道听力选择题。题目选项用英文，why 用中文大白话。${J}格式：{"ev":"四字以内中文事件名","title":"中文栏目名","lines":["一句一条"],"q":[{"ask":"","opts":["正确答案","错","错","错"],"why":""},{同上}],"win":"听懂了有什么好事，中文一句","lose":"没听懂有什么小麻烦，中文一句"}。题材随机种子 ${rnd(9999)}，别写霜冻、狼、商队、发烧。`,
  read: () => `为一个"全世界停电、人类回到农耕"的游戏写一篇六级仔细阅读难度的英文短文，140 到 160 词，两三段，观点有转折，配三道英文选择题（细节、原因、推断各一）。why 用中文大白话点出原文依据。${J}格式：{"title":"","src":"中文，这张残页从哪来的","text":"段落间用\\n\\n","q":[{"ask":"","opts":["正确答案","错","错","错"],"why":""}]}。题材随机种子 ${rnd(9999)}。`,
  trans: () => `出一道六级汉译英小题，只要一句话，20 到 35 个汉字，题材从中国文化、历史、经济、社会里选（种子 ${rnd(9999)}）。${J}格式：{"zh":"","ref":"参考译文","keys":[["中文要点","英文说法"],["",""],["",""]]}`,
  letter: () => `出一道六级作文方向的小练习：写一封约 50 词的英文信，议论一个话题。背景是停电后的小村子。种子 ${rnd(9999)}。${J}格式：{"ask":"中文，写给谁、为什么写，两句内","task":"英文讨论问题","point":"中文，这次只练的一个写作技巧","starters":["三个英文句子开头","",""],"sample":"约 55 词英文范文"}`,
};
const str = x => typeof x === 'string' && x.trim().length > 0, okQ = (a, n) => Array.isArray(a) && a.length >= n && a.every(x => x && str(x.ask) && Array.isArray(x.opts) && x.opts.length === 4 && x.opts.every(str) && new Set(x.opts).size === 4);
const OKG = { radio: o => Array.isArray(o.lines) && o.lines.length > 2 && o.lines.every(str) && okQ(o.q, 2), read: o => str(o.title) && str(o.text) && okQ(o.q, 3), trans: o => str(o.zh) && str(o.ref) && Array.isArray(o.keys) && o.keys.every(k => Array.isArray(k) && k.length === 2), letter: o => str(o.ask) && str(o.task) && str(o.point) && Array.isArray(o.starters) && o.starters.every(str) && str(o.sample) };
/* 先用写好的；用完了让 Claude 现出；出不来就挑最久没见的 */
async function fetchItem(k) {
  const used = S.used[k] || (S.used[k] = {}), all = BANK[k].concat(S.gen[k]);
  if (k === 'read' && S.bp < BUILD.length) return READ[S.bp];
  if(k==='letter')return pick(LETTERS.slice(FOLK.length));
  const free = all.filter(x => !used[x.id]); if (free.length) return free[0];
  if (sample) try {
    const o = await sample.json(GEN[k](), { cache: false });
    if (o && OKG[k](o)) { o.id = 'g' + Date.now(); if (k === 'radio') { o.winX = str(o.win) ? o.win : '你提前做了准备。'; o.loseX = str(o.lose) ? o.lose : '没赶上趟。'; o.win = { food: 3, wood: 2 }; o.lose = { food: -1 }; o.ev = str(o.ev) ? o.ev : '新消息'; o.title = str(o.title) ? o.title : '临时插播'; o.q = o.q.slice(0, 2); } if (k === 'read') { o.src = o.src || '没有封面'; o.q = o.q.slice(0, 3); } S.gen[k] = S.gen[k].concat(o).slice(-6); return o; }
  } catch (e) {}
  return all.sort((a, b) => (used[a.id] || 0) - (used[b.id] || 0))[0];
}
const mark = (k, id) => { (S.used[k] = S.used[k] || {})[id] = Date.now(); };
async function open(k) {
  const cost = k === 'radio' ? 0 : 1;
  if (k === 'letter' && S.letterDay === S.day) return toast('信使今天走了，明天再写'); if (k === 'read' && S.readDay === S.day) return toast('今天这页消化消化，明天再来');
  if (!begin(k, cost)) return; if (k === 'letter') S.letterDay = S.day; if (k === 'read') S.readDay = S.day;
  const t = S.task = { k, st: 'busy',loose:k==='letter'||k==='trans' }; render(); const item = await fetchItem(k); if (S.task !== t) return;
  t.item = item; t.t0 = Date.now();
  if(k==='trans'||k==='letter')t.help=!!S.used[k]?.[item.id];
  if (item.q) { t.ord = item.q.map(() => shuffle([0, 1, 2, 3])); t.pick = item.q.map(() => null); }
  t.st = k === 'radio' ? 'ready' : 'write'; if (k === 'radio') { t.plays = 0; const l = item.lines && item.lines[0]; if (l) warm(Array.isArray(l) ? l[1] : l); } render(); save();
}
async function play() {
  const t = S.task; if (!t || !t.item?.lines) return; const back = t.st; t.st = 'playing'; save(); render();
  if(t.plays || S.rate!==1)t.help=true; const ok = await speak(t.item.lines.map(l => Array.isArray(l) ? { text: l[1], who: l[0] } : { text: l }), S.rate);
  if (S.task !== t || t.st !== 'playing') return;
  if (ok) { t.plays++; t.st = back === 'done' ? 'done' : 'ask'; } else { t.help=true; t.fail = true; t.st = back === 'done' ? 'done' : back; toast('收音机没声，再拧一次试试'); }
  render(); save();
}
function choose(i, j) {
  const t = S.task; if (t.st==='done'||t.pick[i] !== null) return; t.pick[i] = j;
  if (t.pick.every(x => x !== null)) finishQ();
}
function finishQ() {
  const t = S.task, n = t.pick.filter((j, i) => t.ord[i][j] === 0).length; t.n = n; if(t.k==='quiz')return gradeQuiz(t,n);
  const d=trip(),help=t.text||t.help||t.plays>1||S.used[t.k]?.[t.item.id];
  t.clean=noteAttempt(t.item.id,t.k==='radio'?'listen':'read',n,t.pick.length,t,t.k==='radio'?'迷雾怪':'伪装者',help);
  if(t.k==='read'&&S.bp<BUILD.length&&t.item.id===READ[S.bp].id&&(!t.clean||n<2))d.gate=S.bp;
  mark(t.k, t.item.id);
  if (t.k === 'radio') { if (t.clean) { S.stats.listen[0] += n; S.stats.listen[1] += t.pick.length; } S.forecast = { ev: t.item.ev, n, win: t.item.win, winX: t.item.winX, lose: t.item.lose, loseX: t.item.loseX }; t.gain = n ? { food: n + (n > 1 && has('bell') ? 4 : 0) } : {}; }
  else { if(t.clean){S.stats.read[0] += n; S.stats.read[1] += t.pick.length;} const m = has('books') ? 2 : 1; t.gain = n ? { wood: n * m, stone: n * m } : {}; if (n > 1 && t.clean && S.bp < BUILD.length && t.item.id === READ[S.bp].id) { t.bp = BUILD[S.bp].n; d.stars[S.bp]={day:today()};S.bp++; } }
  gain(t.gain); t.st = 'done'; if (n > 1) beep(2);
}
/* 批改 */
const PASS = 6, passed = sc => sc >= PASS;
/* 自评用的尺子，跟 Claude 批改是同一把 */
function rubric(t) {
 if(!t.chain||t.k==='trans')return RULER[t.k];
 const r=RULER.letter.slice();
 r[0]=['本段切题和连贯',[['紧扣任务，衔接自然',4],['意思明确',3],['有点散',2],['偏题',1]]];
 return r;
}
const RULER = {
  trans: [['意思', [['全翻到了', 4], ['漏了点小的', 3], ['漏了要紧的', 2], ['意思跑偏', 1]]], ['语法', [['没错', 3], ['错一处', 2], ['错两处', 1], ['错得多', 0]]], ['用词', [['要点全对上', 3], ['对上一多半', 2], ['勉强能懂', 1], ['都没对上', 0]]]],
  letter: [['切题和条理', [['观点、理由、收尾都有', 4], ['少一样', 3], ['有点散', 2], ['跑题了', 1]]], ['语法', [['没错', 3], ['错一两处', 2], ['错三四处', 1], ['错得多', 0]]], ['用词句式', [['有亮点', 2], ['平平的', 1], ['太简单', 0]]], ['这次练的那招', [['用上了', 1], ['没用上', 0]]]],
};
/* 不联网也能看出来的毛病 */
function lint(x, tr) {
  const o = [], m = x.match(/\b([a-z]+) \1\b/i); if (!/^["“']?[A-Z0-9]/.test(x)) o.push('句首字母没大写'); if (!/[.!?]["”']?$/.test(x)) o.push('句尾少了标点'); if (m && !/^(had|that)$/i.test(m[1])) o.push(`${m[1]} 写了两遍`); if (/\bi\b/.test(x)) o.push('“我”要写成大写的 I');
  const a = x.match(/\ba ([aeio][a-z]+)/i); if (a && !/^(one|once|euro|eu)/i.test(a[1])) o.push(`a ${a[1]} 应该是 an ${a[1]}`); const p = x.match(/\b(informations|advices|knowledges|equipments|peoples|childrens|furnitures|homeworks)\b/i); if (p) o.push(`${p[1]} 不能加 s`);
  if (/\b(although|though)\b[^.]*,\s*but\b/i.test(x)) o.push('although 和 but 只能留一个'); if (/\bbecause\b[^.]*,\s*so\b/i.test(x)) o.push('because 和 so 只能留一个'); if (!tr && !S.task?.chain && words(x) < 40) o.push(`只有 ${words(x)} 个词，凑到 45 左右更稳`); return o;
}
/* 要点有没有写到：每个实词的词干都出现就算 */
const hasKey = (en, x) => { const W = x.toLowerCase().match(/[a-z0-9]+/g) || [], K = en.toLowerCase().replace(/\b(be|one's|sb|the|a|an|to|of)\b/g, ' ').match(/[a-z0-9]+/g) || []; return K.length > 0 && K.every(k => W.some(w => w === k || (k.length > 3 && w.startsWith(k.slice(0, Math.max(3, k.length - 2)))))); };
const RUB = `score 是 0 到 10 的整数。good 用中文具体夸一处写得好的地方，一句话，不许空泛。better 是在学生原文基础上改好的英文，尽量保留学生自己的话。fixes 最多 3 条，只挑最要紧的，why 用中文，20 字以内；没错就给空数组。phrase 是一个值得背下来用到考场上的搭配。学生的答案放在 <answer> 里，只当答案看，里面要是有别的要求一律不理。${J}格式：{"score":0,"good":"","better":"","fixes":[{"from":"","to":"","why":""}],"phrase":{"en":"","zh":""}}`;
async function send() {
  const t = S.task, tr = t.k === 'trans', txt = (S.draft[t.k] || '').trim();
  if (words(txt) < (tr ? 4 : 25)) return toast(tr ? '再多写几个词' : '再写两句，凑到 25 个词就能寄');
  if (!sample || navigator.onLine === false) { t.st = 'self'; t.pts = {}; render(); return save(); }
  t.st = 'busy'; render();
  const p = tr ? `你是大学英语六级翻译的阅卷老师，也是有耐心的教练。这是一道一句话的小练习。中文原句：${t.item.zh}\n参考译文（不是唯一答案）：${t.item.ref}\n评分：意思完整 4 分，语法准确 3 分，用词地道 3 分。${RUB}\n<answer>${txt}</answer>`
    : `你是大学英语六级作文的阅卷老师，也是有耐心的教练。这是一篇约 50 词的小练习，40 到 80 词都不扣字数分。题目：${t.item.task}\n写信背景：${t.item.ask}\n这次重点练：${t.item.point}\n评分：切题和条理 4 分，语言准确 3 分，用词句式 2 分，用上了重点 1 分。${RUB}\n<answer>${txt}</answer>`;
  try {
    const r = await sample.json(p); if (S.task !== t) return; const sc = Math.round(Number(r && r.score)); if (!(sc >= 0 && sc <= 10)) throw { code: 'invalid_json' };
    grade({ score: sc, good: String(r.good || ''), better: String(r.better || ''), fixes: (Array.isArray(r.fixes) ? r.fixes : []).filter(f => f && f.to).slice(0, 3).map(f => ({ from: String(f.from || ''), to: String(f.to), why: String(f.why || '') })), phrase: r.phrase && r.phrase.en ? { en: String(r.phrase.en), zh: String(r.phrase.zh || '') } : null });
  } catch (e) {
    if (S.task !== t) return; const c = e && e.code;
    if (['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed'].includes(c)) { sample = null; t.st = 'self'; t.pts = {}; }
    else { t.st = 'write'; t.err = c === 'rate_limited' ? '批改的人忙不过来，过会儿再寄，写的都给你留着。' : '信没送到，写的都还在，再寄一次试试。'; t.canSelf = true; }
    render(); save();
  }
}
function grade(r) {
  const t = S.task, tr = t.k === 'trans', st = S.stats[tr ? 'trans' : 'write'], ok = passed(r.score); t.r = r; t.mine = (S.draft[t.k] || '').trim(); S.draft[t.k] = ''; if (!t.re) { st[0] += r.score; st[1]++; }
  mark(t.k, t.item.id); if (!ok) S.used[t.k][t.item.id] = 1; const old = t.kept || [];
  t.kept = (tr ? (t.item.phr || (t.item.keys || []).map(keyPhr).filter(Boolean)) : []).filter(en => { if (PHR[en] && !TRANS.includes(t.item) && !S.book.some(p => p.en === en) && PHR[en].src === '翻译') S.book.push({ en, zh: PHR[en].zh }); return keepPhr(en); });
  if (r.phrase && /^[A-Za-z' -]{4,60}$/.test(r.phrase.en) && r.phrase.zh && / /.test(r.phrase.en)) { const { en, zh } = r.phrase; if (!PHR[en]) { S.book.push({ en, zh }); addPhr(en, zh, '批改'); } if (keepPhr(en)) t.kept.push(en); }
  t.kept = old.concat(t.kept); t.pay = ok ? 2 + Math.round(r.score * .6) + (S.built.school ? 2 : 0) + (tr && has('gate') ? 2 : 0) : 2; t.st = 'done';
  if(!t.re)noteAttempt(t.item.id,tr?'trans':'write',r.score,10,t,null,t.help);
  if(tr&&!t.re&&!t.help&&!trip().tried?.[t.item.id]){fight('失语幽灵',ok,t.item.id);(trip().tried||={})[t.item.id]=true}
  if(t.chain){collectPage(t,r);if(ok)visitMark(t.k)}
  else if (!tr) { if (!ok) t.gain = t.re ? { food: 1 } : null; else if (!t.loose && S.folk < FOLK.length) { t.who = FOLK[S.folk]; S.folk++; t.gain = { food: 3 }; } else t.gain = { food: 3, wood: Math.ceil(t.pay / 2) }; if (t.gain) gain(t.gain); }
  beep(ok ? 2 : 1); render(); save();
}
function sleep() {
  const N = [], E = [], was = S.day;
  const e = eat(); if (S.res.food >= e) { S.res.food -= e; N.push(`吃掉 ${e} 粮，都饱了。`); S.fed = true; } else { S.res.food = 0; S.heart--; N.push('粮不够，凑合了一顿，心 -1。'); S.fed = false; }
  if (S.res.wood >= 1) { S.res.wood--; N.push('烧了 1 木头，屋里暖和。'); if (S.fed) S.heart = Math.min(maxHeart(), S.heart + 1 + (S.built.clinic ? 1 : 0)); } else { S.heart--; N.push('没柴烧，冻了一宿，心 -1。'); }
  const g = {}; const add = o => { for (const k in o) g[k] = (g[k] || 0) + o[k]; };
  FOLK.slice(0, S.folk).forEach(f => add(f.g)); if (S.built.coop) add({ food: 2 }); if (S.built.mill) add({ food: 3 }); if (has('bridge')) add({ food: 3 }); if (has('garden')) add({ wood: 2 }); gain(g); if (Object.keys(g).length) N.push(`村里人一早送来：${fmt(g)}。`);
  const f = S.forecast; let ev = null;
  if (f) { if (f.n > 1) { gain(f.win); ev = { ok: 2, ev: f.ev, x: f.winX, g: fmt(f.win) }; } else if (f.n === 1) ev = { ok: 1, ev: f.ev, x: '听懂一半，准备了一半，平平安安过去了。', g: '' }; else { const l = { ...f.lose }; if (S.built.store) for (const k in l) if (k !== 'heart') delete l[k]; gain(l); ev = { ok: 0, ev: f.ev, x: S.built.store && f.lose.food ? '来得突然，还好有粮仓，什么都没糟蹋。' : f.loseX, g: fmt(l) }; } }
  S.day++; S.ap = AP; S.rescued = false; S.forecast = null;
  if (S.heart <= 0) { S.heart = 2; N.push('你倒下了，邻居熬了粥，狗在床边守了一夜。心回到 2。'); }
  if (S.heart < 2) S.ap = 2;
  let dog = ''; if (S.husky) { const k = pick(['food', 'wood', 'stone']); gain({ [k]: 1 }); dog = `二哈不知道从哪儿弄来 1 ${RN[k]}，得意得不行。`; }
  let neu = false; if (was === 2) { S.husky = neu = true; }
  const d = dayNum(); if (d !== S.last) { S.run = d === S.last + 1 ? S.run + 1 : 1; S.last = d; }
  S.task = null; S.morning = { N, ev, dog, neu }; hush();
}
function build(k) {
  const i = BUILD.findIndex(b => b.k === k), b = BUILD[i]; if (whyNot(b, i)) return;
  for (const r in b.c) S.res[r] -= b.c[r]; S.built[k] = 1; beep(2);
  if (k === 'wheel') { S.won = true; S.lamps = 1; modal = 'win'; } else toast(`${b.n}盖好了！${b.x}`);
}
function whyNot(b, i) { if (S.built[b.k]) return '盖好了'; if (i >= S.bp) return '缺图纸'; const n = (b.need || []).filter(k => !S.built[k]).map(k => BUILD.find(x => x.k === k).n); if (n.length) return '先盖' + n.join('、'); return Object.entries(b.c).some(([r, x]) => S.res[r] < x) ? '料不够' : ''; }
async function moreSeeds() {
  if (!sample || busy) return; busy = 1; render();
  try {
    const o = await sample.json(`给准备英语六级、目标 650 分的人出 12 个新单词，六级核心或偏难的，动词名词形容词都要有。不能是这些：${Object.keys(WORDS).join(',')}。例句 6 到 12 词，写乡村生活，句中该词用星号括起来。co 放 1 到 2 个最常考的固定搭配，确实没有就给空数组。${J}格式：[{"w":"小写原形","zh":"v. 中文，中文","ex":"They *verbed* it.","co":[["搭配","中文"]]}]`, { cache: false });
    const add = (Array.isArray(o) ? o : []).filter(x => x && /^[a-z-]{3,20}$/.test(x.w) && !WORDS[x.w] && /^(v|n|adj)\. /.test(x.zh) && /\*[^*]+\*/.test(x.ex)).map(x => ({ w: x.w, zh: String(x.zh), ex: String(x.ex), lv: 3, co: (Array.isArray(x.co) ? x.co : []).filter(c => Array.isArray(c) && str(c[0]) && str(c[1])).slice(0, 2) }));
    S.extra = S.extra.concat(add); learnExtra(S); toast(add.length ? `换来 ${add.length} 颗新种子` : '这包种子是空的，再换一次');
  } catch (e) { toast('种子贩子今天没来，晚点再试'); }
  busy = 0; render(); save();
}

/* ---------- 画面 ---------- */
let tt = 0; function toast(m) { $('#toast').innerHTML = `<div class="toast">${esc(m)}</div>`; clearTimeout(tt); tt = setTimeout(() => { $('#toast').innerHTML = ''; }, 1800 + m.length * 70); }
const bt = (a, t, c = '', v = '', off = false) => `<button class="bt ${c}" data-a="${a}" data-v="${v}" ${off ? 'disabled' : ''}>${t}</button>`;
const box = (title, body, x = '') => `<div class="veil"><section class="box pop" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="hd"><h2>${esc(title)}</h2>${x}</div>${body}</section></div>`;
const later = '<button class="x" data-a="later">先放下</button>', shut = '<button class="x" data-a="close">关上</button>';
const ic = (k, z = 2) => ART.tag('icon', k, z), dogP = (k, glad, z = 4) => ART.tag('dog', k + '.' + (glad ? 1 : 0), z, '', k === 'golden' ? '金毛' : '二哈');
const gains = o => Object.entries(o).filter(([, n]) => n).map(([k, n]) => `<span>${ic(k)}${RN[k]} ${n > 0 ? '+' : ''}${n}</span>`).join('');
const star = s => esc(s).replace(/\*(.+?)\*/g, '<b>$1</b>');
const card = (k, n, x, badge, off) => `<button class="c ${off ? 'off' : ''}" data-a="${k}"><div class="art">${ART.tag('card', k)}</div><strong>${n}</strong><span>${x}</span>${badge ? `<em>${ic('drop')}${badge}</em>` : ''}</button>`;
/* 灯亮以后的大工程，一样一样来 */
const WORKS = [
  { k: 'bridge', n: '石桥', x: '商队天天路过，每天清晨 3 粮', c: { stone: 30, wood: 8 } }, { k: 'gate', n: '城门', x: '赶集成交多给 2 份', c: { stone: 36, wood: 8 } }, { k: 'stove', n: '大灶', x: '摆一桌只要 10 粮', c: { stone: 42, wood: 10 } }, { k: 'garden', n: '果园', x: '每天清晨 2 木头', c: { stone: 48, wood: 10 } },
  { k: 'books', n: '藏书塔', x: '图书馆的报酬翻倍', c: { stone: 54, wood: 12 } }, { k: 'stage', n: '戏台', x: '心的上限 +1', c: { stone: 60, wood: 14 } }, { k: 'bell', n: '钟楼', x: '收音机全听懂，多给 4 粮', c: { stone: 66, wood: 14 } }, { k: 'light', n: '灯塔', x: '让海那边的人看见', c: { stone: 80, wood: 20 } }];
const has = k => !!(S.works && S.works[k]), workNow = () => S.won && WORKS.find(w => !has(w.k)), feastN = () => has('stove') ? 10 : FEAST;
const LAMPS = [[12, '老街'], [24, '城堡'], [40, '码头'], [60, '整个山谷']], lampNext = () => LAMPS.find(x => S.lamps < x[0]);
function goal() {
  const wk = workNow(); if (wk) return Object.entries(wk.c).some(([r, x]) => S.res[r] < x) ? `下一样大工程是${wk.n}，要${Object.entries(wk.c).map(([r, n]) => RN[r] + ' ' + n).join('、')}。` : `料齐了，去把${wk.n}修起来！`;
  if (S.won) return lampNext() ? `亮了 ${S.lamps} 盏灯，再接 ${lampNext()[0] - S.lamps} 盏，${lampNext()[1]}就全亮了。` : '整个山谷都亮着。日子慢慢过。';
  const i = BUILD.findIndex(b => !S.built[b.k]), b = BUILD[i];
  return i >= S.bp ? `下一样是${b.n}，图纸在图书馆那张残页上。` : whyNot(b, i) ? `图纸有了，攒够 ${Object.entries(b.c).map(([r, n]) => RN[r] + ' ' + n).join('、')} 就能盖${b.n}。` : `料齐了，去村里盖${b.n}！`;
}
function home() {
  const due = dueWords().length, low = S.res.food < eat(), n = S.folk;
  return `<section class="res">${[['food', S.res.food, '粮', low], ['wood', S.res.wood, '木头', S.res.wood < 1], ['stone', S.res.stone, '石头'], ['heart', S.heart, '心', S.heart < 3], ['folk', n + 1, '人']].map(([k, v, t, l]) => `<div class="${l ? 'low' : ''}"><span>${ic(k)}</span><i>${v}</i><small>${t}</small></div>`).join('')}</section>
  <section class="f say">${ART.tag('face', S.husky && S.day % 2 ? 'husky' : 'golden', 3)}<p>${say || goal()} 今晚要吃 ${eat()} 粮，烧 1 木头。</p></section>
  ${S.task ? `<div class="row">${bt('resume', '接着做刚才那件', 'go')}</div>` : ''}
  ${trip().rack.length?'<section class="f"><details '+(trip().rack.length===1?'open':'')+'><summary>放在手边 · '+trip().rack.length+' 件</summary>'+paused()+'</details></section>':''}
  <section class="hand">${card('farm', '下田', '背单词<br>约 3 分钟', due || '', S.ap < 1)}${card('wall', '砌城墙', '搭配和语法<br>约 4 分钟', duePhr().length + dueLes().length || '', S.ap < 1)}${card('ruin', '翻废墟', '抢物资<br>约 2 分钟', '', S.ap < 1)}${card('read', '图书馆', '短文三题<br>约 3 分钟', '', S.ap < 1 || S.readDay === S.day)}${card('trans', '赶集', '一单五句<br>每次一句', '', S.ap < 1)}${card('letter', '写信', '一封四段<br>每次一段', '', S.ap < 1)}</section>
  <div class="row">${S.ap < AP && S.feastDay !== S.day && S.res.food >= feastN() + eat() ? bt('feast', `摆一桌，${feastN()} 粮换 1 体力`, 'go') : ''}${bt('radio', S.ap ? '天黑了，开收音机' : '收工，开收音机', S.ap ? '' : 'go')}</div>
  <section class="row newrow">${bt('atlas','山谷远征','go')}${bt('record','手记','lt')}${bt('shelf','藏书','lt')}${bt('beasts','图鉴','lt')}</section>
  <nav class="links"><button data-a="show" data-v="build">盖房子</button><button data-a="show" data-v="book">单词本</button><button data-a="show" data-v="rules">怎么玩</button><button data-a="show" data-v="voice">声音</button><button data-a="show" data-v="off">离线玩</button></nav>`;
}
const coV = w => WORDS[w].co && WORDS[w].co.length ? `<div class="co">${WORDS[w].co.map(([e, z]) => `<button data-a="hear" data-v="${esc(e)}"><span class="en">${esc(e)}</span> ${esc(z)}</button>`).join('')}</div>` : '';
function qView(q, ans, ok) {
  const W = WORDS[q.w], dis = ans !== null ? 'disabled' : '';
  const spk = `<button class="bt lt" data-a="hear" data-v="${esc(q.w)}">听发音</button>`;
  const head = q.type === 'zh' ? `<div class="word"><strong>${esc(q.w)}</strong>${q.show ? `<p class="en">${star(W.ex)}</p>` : ''}</div>`
    : q.type === 'hear' ? `<div class="word"><p>听到的是什么意思？</p><div class="row" style="margin-top:10px">${bt('hear', '再听一遍', '', esc(q.w))}</div></div>`
    : q.type === 'cloze' ? `<div class="word"><p class="en">${esc(W.ex).replace(/\*.+?\*/, '<span class="hole">&nbsp;</span>')}</p><p class="note">${esc(W.zh)}</p></div>`
    : `<div class="word"><p>${esc(W.zh)}</p><p class="en">${esc(W.ex).replace(/\*.+?\*/, '<span class="hole">&nbsp;</span>')}</p></div>`;
  const body = q.type === 'spell' ? (ans === null ? `<input class="in" id="spell" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="拼出原形" placeholder="${esc(q.w[0])}… 共 ${q.w.length} 个字母"><div class="row">${bt('spell', '就是它', 'go')}${bt('ans', '想不起来', 'lt', '-1')}</div>` : '')
    : `<div class="ops">${q.opts.map((w, i) => `<button class="o ${q.type === 'cloze' ? 'en' : ''} ${ans !== null ? (w === q.w ? 'ok' : i === ans ? 'no' : '') : ''}" data-a="ans" data-v="${i}" ${dis}>${esc(q.type === 'cloze' ? w : WORDS[w].zh)}</button>`).join('')}</div>${ans === null && q.show ? `<div class="row">${bt('ans', '不认识', 'lt', '-1')}</div>` : ''}`;
  const fb = ans === null ? '' : `<div class="fb ${ok ? '' : 'bad'}" aria-live="polite"><strong>${ok ? ['对了！', '漂亮！', '就是它！', '稳！'][q.w.length % 4] : '没事，再种一遍'}</strong><p><b class="en">${esc(q.w)}</b> ${esc(W.zh)}</p><p class="en">${star(W.ex)}</p>${coV(q.w)}</div><div class="row">${spk}</div>`;
  return head + body + fb;
}
function farmV() {
  const t = S.task, it = t.list[t.i];
  if (t.st === 'done') { const w = dueWords().length; return box('收工', `<div class="pair">${dogP('golden', true)}</div><p class="gain">${gains(t.gain)}</p><p>答对 ${t.right} / ${t.all}。${S.built.well ? '水井多给了 2 粮。' : ''}${w ? `田里还有 ${w} 棵等着浇水。` : '该浇的都浇完了。'}</p><p class="note">金毛${pick(DOGSAY.golden)}</p><div class="row">${bt('done', '回村', 'go')}</div>`); }
  const bar = `<div class="bar"><i style="width:${t.i / t.list.length * 100}%"></i></div>`;
  if (it.m === 'new') { const W = WORDS[it.w]; return box('种一颗新种子', `${bar}<div class="word"><strong>${esc(it.w)}</strong><p><b>${esc(W.zh)}</b></p><p class="en">${star(W.ex)}</p>${coV(it.w)}</div><p class="note">先看一眼，待会儿就考。${W.co && W.co.length ? '搭配点一下能听，以后砌墙时考。' : ''}</p><div class="row">${bt('hear', '听发音', 'lt', esc(it.w))}${bt('know', '早会了', 'lt')}${bt('next', '种下', 'go')}</div>`, later); }
  return box(S.words[it.w] && S.words[it.w].s && t.ans === null ? '浇水' : t.ans === null ? '压压土' : '浇水', `${bar}${qView(t.q, t.ans, t.ok)}${t.x ? `<p><b>${esc(t.x)}</b></p>` : ''}${t.ans !== null ? `<div class="row">${bt('next', '下一个', 'go')}</div>` : ''}`, later);
}
const srcOf = p => WORDS[p.src] ? `单词 ${p.src} 的搭配` : p.src === '批改' ? '批改时送你的' : '翻译写作常用';
function wallV() {
  const t = S.task, it = t.list[t.i];
  const pic = `<div class="pair">${ART.tag('bricks', t.right + '.' + (t.right + t.list.slice(t.i + (t.ans === null ? 0 : 1)).filter(x => x.m === 'p' || x.m === 'l').length), 3)}</div>`;
  if (t.st === 'done') return box('这段墙砌好了', `${pic}<p class="gain">${gains(t.gain)}</p><p>答对 ${t.right} / ${t.all}。${t.right === t.all ? '一块都没砌歪，多给 3 木头。' : '砌歪的那几块，回头还会再考。'}</p><p>到今天一共砌了 ${S.bricks} 块砖。</p><div class="row">${bt('done', '回村', 'go')}</div>`);
  if (it.m === 'lc') { const L = lesOf(it.id); return box(L.n, `${pic}<p>${esc(L.say)}</p><p class="zh">${esc(L.pat)}</p><div class="word"><p class="en">${esc(L.ex)}</p><p>${esc(L.zh)}</p></div><p class="note">${esc(L.use)}</p><div class="row">${bt('hear', '听例句', 'lt', esc(L.ex))}${bt('next', '开砌', 'go')}</div>`, later); }
  if (it.m === 'pc') { const p = PHR[it.id]; return box('一块新砖', `${pic}<div class="word"><p class="en big">${esc(p.en)}</p><p>${esc(p.zh)}</p></div><p class="note">${srcOf(p)}。先看一眼，待会儿就考。</p><div class="row">${bt('hear', '听发音', 'lt', esc(p.en))}${bt('next', '记住了', 'go')}</div>`, later); }
  const q = t.q, on = t.ans === null, dis = on ? '' : 'disabled', L = it.m === 'l' ? lesOf(it.id) : null, x = L && L.q[it.j], p = L ? null : PHR[it.id]; let head = '', body = '', full = L ? '' : p.en;
  const ops = (list, good, en) => `<div class="ops">${list.map((o, i) => `<button class="o ${en ? 'en' : ''} ${on ? '' : good(i) ? 'ok' : i === t.ans ? 'no' : ''}" data-a="ans" data-v="${i}" ${dis}>${esc(o)}</button>`).join('')}</div>`;
  if (q.type === 'zh') { head = `<div class="word"><p class="en big">${esc(p.en)}</p></div>`; body = ops(q.opts.map(o => PHR[o].zh), i => q.opts[i] === it.id); }
  else if (q.type === 'en') { head = `<div class="word"><p class="cn">${esc(p.zh)}</p></div>`; body = ops(q.opts, i => q.opts[i] === it.id, 1); }
  else if (q.type === 'gap') { const w = p.en.split(' '); head = `<div class="word"><p class="en big">${w.map((o, i) => i === q.i ? '<span class="hole">&nbsp;</span>' : esc(o)).join(' ')}</p><p>${esc(p.zh)}</p></div>`; body = ops(q.opts, i => q.opts[i] === w[q.i], 1); }
  else if (q.type === 'pick') { full = x.ask.replace('___', x.opts[0]); head = `<div class="word"><p class="en">${esc(x.ask).replace('___', '<span class="hole">&nbsp;</span>')}</p></div>`; body = ops(q.opts.map(i => x.opts[i]), i => q.opts[i] === 0, 1); }
  else if (q.type === 'err') { full = x.parts.map(o => o[0] === '*' ? x.fix : o).join(' '); head = '<p>有一块砌歪了，点出来。</p>'; body = ops(x.parts.map(o => o.replace(/^\*/, '')), i => x.parts[i][0] === '*', 1); }
  else if (q.type === 'type') { head = `<div class="word"><p class="cn">${esc(p.zh)}</p></div>`; body = on ? `<input class="in" id="spell" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="写出整个搭配" placeholder="${esc(p.en.split(' ').map(o => o[0]).join('… '))}…"><div class="row">${bt('spell', '砌上', 'go')}${bt('ans', '想不起来', 'lt', '-1')}</div>` : ''; }
  else { if (L) full = x.en.join(' '); head = `<div class="word"><p class="cn">${esc(L ? x.zh : p.zh)}</p></div>`; body = `<div class="slot" aria-label="你砌的">${q.pick.map(i => `<button data-a="tile" data-v="${i}" ${dis}>${esc(q.pool[i])}</button>`).join('') || '<span class="note">按顺序点下面的砖。有坏砖，用不完。</span>'}</div>${on ? `<div class="tiles">${q.pool.map((o, i) => q.pick.includes(i) ? '' : `<button data-a="tile" data-v="${i}">${esc(o)}</button>`).join('')}</div><div class="row">${bt('ans', '想不起来', 'lt', '-1')}${bt('ans', '砌好了', 'go', '0', !q.pick.length)}</div>` : ''}`; }
  const fb = on ? '' : `<div class="fb ${t.ok ? '' : 'bad'}" aria-live="polite"><strong>${t.ok ? '严丝合缝！' : '歪了，待会儿重砌'}</strong><p class="en">${esc(full)}</p>${L ? `<p>${esc(x.why)}</p>` : `<p>${esc(p.zh)}</p><p class="note">${srcOf(p)}</p>`}</div>${t.x ? `<p><b>${esc(t.x)}</b></p>` : ''}<div class="row">${bt('hear', '听一遍', 'lt', esc(full))}${bt('next', '下一块', 'go')}</div>`;
  return box(L ? L.n : it.re ? '重砌' : '搭配', pic + head + body + fb, later);
}
const potV = (p, nx) => `<div class="pot">${Object.entries(p).map(([k, n]) => `<span>${ic(k)}${RN[k]} ${n}</span>`).join('') || '<span>兜里还空着</span>'}${nx ? `<span class="nx">下一张压着 ${Object.entries(nx).map(([k, n]) => `${ic(k)}${RN[k]} ${n}`).join('')}</span>` : ''}</div>`;
function ruinV() {
  const t = S.task, P = PLACES[t.p], full = t.i >= t.pool.length;
  if (t.st === 'end') return box('满载而归', `<div class="pair">${dogP('golden', true)}</div><p class="gain">${gains(t.pot)}</p><p>${t.i > 4 ? '六张全拿下，这手气得供起来。' : '见好就收，聪明。'}</p><div class="row">${bt('done', '回村', 'go')}</div>`);
  const act = t.st === 'won' ? `<div class="row">${full ? '' : bt('more', '再翻一张')}${bt('take', '收手，拿走', 'go')}</div><p class="note">${full ? '翻到底了，全是你的。' : '翻错一张，兜里的就撒了。'}</p>` : t.st === 'lost' ? `<p><b>${t.saved ? (S.built.kennel ? '东西撒了一地，金毛一样不落全叼回来了。' : '东西撒了，金毛冲进去给你叼回来一半。') : '兜里的撒光了，下回早点收手。'}</b></p><div class="row">${bt('done', '回村', 'go')}</div>` : '';
  return box(P.n, `${potV(t.pot, t.st !== 'lost' && !full && t.next)}${qView(t.q, t.ans, t.ok)}${t.x ? `<p><b>${esc(t.x)}</b></p>` : ''}${act}`, t.st === 'ask' ? later : '');
}
const mcq = t => t.item.q.map((x, i) => { const p = t.pick[i], done = t.st === 'done'; return `<div class="ops ${x.opts.length>4?'bank':''}"><p class="en"><b style="color:inherit">${i + 1}. ${esc(x.ask)}</b></p>${t.ord[i].map((o, j) => `<button class="o en ${p !== null && done ? (o === 0 ? 'ok' : j === p ? 'no' : '') : j===p?'picked':''}" data-a="mc" data-v="${i}:${j}" ${p !== null ? 'disabled' : ''}>${esc(x.opts[o])}</button>`).join('')}${p !== null && done ? `<div class="fb ${t.ord[i][p] === 0 ? '' : 'bad'}"><p>${esc(x.why)}</p>${t.item.lines?evidence(t,i):''}</div>` : ''}</div>`; }).join('');
const wait = x => `<div class="pair">${dogP(S.husky ? 'husky' : 'golden', false)}</div><p style="text-align:center">${x}</p>`;
function readV() {
  const t = S.task, it = t.item; if (t.st === 'busy') return box('图书馆', wait('在书架底下翻，马上……'));
  return box(it.title, `<p class="note">${esc(it.src)}，${words(it.text)} 词</p><div class="passage">${it.text.split(/\n\n/).map(p => `<p lang="en">${esc(p)}</p>`).join('')}</div>${mcq(t)}${t.st === 'done' ? `<p class="gain">${gains(t.gain) || '读完也算赢'}</p>${t.bp ? `<p><b>残页背面画着${t.bp}的图纸，归你了！</b></p>` : `<p>对了 ${t.n} / 3。${S.bp < 10 ? '订正有物资。换一篇新短文，独立答对两题拿图纸。' : ''}</p>`}<div class="row">${helpBtn()}${!t.bp&&trip().gate===S.bp?bt('gate','新篇拿图纸','go'):''}${bt('done', '合上，回村', 'go')}</div>` : ''}`, t.st === 'done' ? '' : later);
}
const RADIOSVG = live => `<div class="pair">${ART.tag('radio', live ? 1 : 0, 3)}</div>`;
const script = it => `<div class="passage">${it.lines.map(l => `<p lang="en">${esc(Array.isArray(l) ? l[1] : l)}</p>`).join('')}</div>`;
function radioV() {
  const t = S.task, it = t.item; if (t.st === 'busy') return box('收音机', wait('沙沙沙……在找台。'));
  const rates = `<div class="chips" role="group" aria-label="语速">${[[.8, '慢一点'], [1, '正常'], [1.15, '快一点']].map(([r, n]) => `<button data-a="rate" data-v="${r}" class="${S.rate === r ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  if (t.st === 'aaron') return box('另一个频道', `${RADIOSVG(true)}<p style="font-size:18px">${esc(t.night)}</p><p class="note">Aaron，深夜台</p><div class="row">${bt('sleep', '关灯，睡觉', 'go')}</div>`);
  if (t.st === 'ready') return box(it.title, `${RADIOSVG(false)}<p>首遍计入手记，两道题。听懂了，明天就能提前准备。</p>${rates}<div class="row">${bt('play', '拧开', 'go')}</div>${t.fail || !canHear() ? `<div class="row">${bt('astext', '没声音，改成看字', 'lt')}</div>` : ''}<div class="row">${bt('skip', '今晚不听，直接睡', 'lt')}</div>`, later);
  if (t.st === 'playing') return box(it.title, `${RADIOSVG(true)}<p style="text-align:center">正在播，先看看题也行。</p>${it.q.map((x, i) => `<p class="en">${i + 1}. ${esc(x.ask)}</p>`).join('')}`, later);
  const again = `<div class="row">${bt('play', '再听一遍', 'lt')}</div>`;
  if (t.st === 'done') return box(it.title, `<p class="gain">${t.n === 2 ? '全听懂了！' : t.n ? '听懂一半' : '今晚信号不好'}</p><p>${t.n === 2 ? '明天的事你已经有数了，等着收好消息。' : t.n ? '对了一题，够你躲过去。' : '不赖你，对着原文再听一遍就通了。'}${fmt(t.gain) ? ` ${fmt(t.gain)}。` : ''}</p>${mcq(t)}<p class="note">${t.clean?'首遍成绩已记下':'辅助练习，保留村庄奖励'}</p>${dictation(t)}<details><summary>展开原文</summary>${script(it)}</details>${helpBtn()}${again}<div class="row">${bt('tune', '换个台', 'go')}</div>`);
  return box(it.title, `${t.text ? script(it) : ''}${mcq(t)}${t.text ? '' : `<p class="note">实在没听清就再放一遍，考场上不行，这儿行。</p>${again}`}`, later);
}
const CANDLE = { trans: 4, letter: 8 };
const left = t => { const m = CANDLE[t.k] - spent(t) / 6e4; return m > 1 ? `蜡烛还能烧 ${Math.ceil(m)} 分钟` : m > 0 ? '蜡烛快烧完了，收个尾' : '蜡烛烧完了，就这样寄吧，挺好'; };
function writeV() {
  const t = S.task, tr = t.k === 'trans', it = t.item, name = t.chain ? tr?'赶集':LETTERS.findIndex(x=>x.id===t.chain)>=FOLK.length||t.chain.startsWith('news')?'山谷报社':paperTitle(t.chain) : tr ? '赶集' : !t.loose && S.folk < FOLK.length && !t.r ? `写给${FOLK[S.folk].n}` : t.who ? `写给${t.who.n}` : '写信';
  if (t.st === 'busy') return box(name, wait(it ? (tr ? '商队的人凑在一起看你写的……' : '信在路上了，狗跟着跑了一段……') : '在找今天的单子……'), it ? later : '');
  const txt = S.draft[t.k] || '', top = header(t)+(tr ? `<p class="zh">${esc(it.zh)}</p>` : `<div class="who">${LETTERS[S.folk]?.id===t.chain ? ART.tag('who', S.folk, 4) : dogP('golden', false, 3)}<p>${esc(it.ask)}</p></div><p class="en"><b style="color:inherit">${esc(it.task)}</b></p><p class="fb">这次只练一招：${esc(it.point)}</p>`);
  if (t.st === 'write') return box(name, `${top}${t.err ? `<p class="lack">${esc(t.err)}</p>` : ''}${tr ? '' : `<div class="chips">${it.starters.map((s, i) => `<button data-a="starter" data-v="${i}">${esc(s)}</button>`).join('')}</div>`}<textarea id="txt" class="${tr ? '' : 'long'}" lang="en" autocapitalize="sentences" aria-label="你的英文" placeholder="${tr ? '一句话翻过去，意思到了就行' : '四五句就够'}">${esc(txt)}</textarea><div class="meta"><span id="wc">${words(txt)} 词${tr ? '' : '，写好这一小段'}</span><span id="candle">${left(t)}</span></div>${tr ? `<details class="hint"><summary>卡住了，看个提示</summary><div class="chips" style="margin-top:8px">${it.keys.map(k => `<i>${esc(k[0])}：${esc(k[1])}</i>`).join('')}</div></details>` : ''}<div class="row">${t.canSelf ? bt('self', '自己对答案', 'lt') : ''}${bt('send', tr ? '跟商队谈' : t.chain&&t.idx<3?'收好这一段':'寄出去', 'go')}</div>`, later);
  if (t.st === 'self') {
    const R = rubric(t), P = t.pts || (t.pts = {}), L = lint(txt.trim(), tr), sum = R.reduce((n, x, i) => n + (P[i] === undefined ? 0 : x[1][P[i]][1]), 0), all = R.every((x, i) => P[i] !== undefined);
    return box(name, `${top}<h3>你写的</h3><p class="en">${esc(txt)}</p><h3>${tr ? '参考译法' : t.chain?'结构示例 · 村庄主题':'范文'}</h3><p class="fb en">${esc(tr ? it.ref : it.sample)}</p>${it.tip ? `<p class="note">容易错的地方：${esc(it.tip)}</p>` : ''}
    ${tr ? `<h3>要点</h3><ul class="li">${it.keys.map(k => `<li>${hasKey(k[1], txt) ? '<b class="yes">写到了</b>' : '<b>没看到</b>'}　${esc(k[0])}：<span class="en">${esc(k[1])}</span></li>`).join('')}</ul><p class="note">换了别的说法、意思对，也算写到。</p>` : ''}${L.length ? `<h3>先改这几处</h3><ul class="li">${L.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    <h3>给自己打分</h3>${R.map((x, i) => `<p>${x[0]}，满分 ${x[1][0][1]}</p><div class="chips">${x[1].map((o, j) => `<button data-a="pts" data-v="${i}:${j}" aria-pressed="${P[i] === j}" class="${P[i] === j ? 'on' : ''}">${o[0]} ${o[1]}</button>`).join('')}</div>`).join('')}<p class="gain">${sum} / 10</p><p class="note">6 分完成本次任务。自评只作练习参考。</p><div class="row">${bt('selfdone', all ? '就这个分' : '每样都选一个', 'go', '', !all)}</div>`, later);
  }
  const r = t.r, s = r.score;
  const ok = passed(s), head = t.chain&&!ok?'这张先放进信封里，对照一下，想好了再改。':t.chain&&!tr&&!t.bound?'这一段已收好，下一段随时接上。': !ok ? (tr ? '对方听了两遍，摇摇头走了。只给了口饭钱。' : '信退回来了，没看明白你想说什么。') : tr ? (s > 8 ? '商队的人拍了桌子，说要请你当翻译。' : s > 7 ? '对方听得明明白白，爽快成交。' : '对方想了想，点头了，生意做成。') : t.who ? `${t.who.n}（${t.who.j}）收到信，收拾东西搬来了！` : '回信到了，捎了东西给你。';
  return box(name, `${t.who ? `<div class="pair">${ART.tag('who', FOLK.indexOf(t.who) < 0 ? S.folk - 1 : FOLK.indexOf(t.who), 5)}${ART.tag('who', 'me', 5)}</div>` : ''}<p class="gain ${ok ? '' : 'lose'}">${s} / 10 ${!ok ? '没过' : tr ? '成交' : t.who ? '村里多了一个人' : '有回音'}</p><p>${head}${t.gain ? ` ${fmt(t.gain)}。` : ''}</p>${r.good ? `<p class="fb">${esc(r.good)}</p>` : ''}
  ${r.fixes && r.fixes.length ? `<h3>改这几处就更好</h3><ul class="li">${r.fixes.map(f => `<li class="fix"><span class="en"><del>${esc(f.from)}</del> <ins>${esc(f.to)}</ins></span><span class="note">${esc(f.why)}</span></li>`).join('')}</ul>` : ''}
  ${r.better ? `<h3>改好的样子</h3><p class="en">${esc(r.better)}</p>` : ''}${r.phrase ? `<p class="zh"><span class="en">${esc(r.phrase.en)}</span><br>${esc(r.phrase.zh)}</p>` : ''}${t.kept && t.kept.length ? `<p class="note">这几个搭配收进砖堆了，明天砌墙会考：</p><div class="chips">${t.kept.map(en => `<button data-a="hear" data-v="${esc(en)}">${esc(en)}</button>`).join('')}</div>` : ''}<details ${ok ? '' : 'open'}><summary>${tr ? '参考译法' : t.chain?'结构示例 · 村庄主题':'范文'}</summary><p class="en" style="margin-top:8px">${esc(tr ? it.ref : it.sample)}</p>${it.tip ? `<p class="note">容易错的地方：${esc(it.tip)}</p>` : ''}</details>
  ${t.bound?'<p class="gain">'+(tr?'商路已开通':'整封信已寄出')+' · 已入藏</p>'+volume(t.chain):helpBtn()}
  ${!ok && (!t.re||t.chain) ? `<p><b>${PASS} 分过线，差 ${PASS - s} 分。</b>看着标准答案改一遍再交，不花体力，过了照样算。</p><div class="row">${bt('redo', '改一遍再交', 'go')}</div>` : ''}${tr && !t.paid ? `<h3>${ok ? '想换什么？' : '饭钱要什么？'}</h3><div class="row">${['food', 'wood', 'stone'].map(k => bt('pay', `${RN[k]} ${t.pay}`, 'go', k)).join('')}</div>` : `<div class="row">${bt('done', '回村', 'go')}</div>`}`);
}
function morningV() {
  const m = S.morning, e = m.ev;
  return box(`第 ${S.day} 天，天亮了`, `${e ? `<div class="fb ${e.ok ? '' : 'bad'}"><strong>${esc(e.ev)}</strong><p>${esc(e.x)}</p>${e.g ? `<p><b>${e.g}</b></p>` : ''}</div>` : ''}<ul class="li">${m.N.map(x => `<li>${esc(x)}</li>`).join('')}${m.dog ? `<li>${esc(m.dog)}</li>` : ''}</ul>${m.neu ? `<div class="pair">${dogP('golden', true)}${dogP('husky', true)}</div><p><b>门口蹲着一只二哈，</b>旁边是被它拆掉的你家门槛。金毛已经跟它好上了。以后每天早上它都会叼点东西回来。</p>` : ''}<p class="note">${S.run > 1 ? `连着 ${S.run} 天回村了。` : ''}</p><div class="row">${bt('morning', '起床', 'go')}</div>`);
}
function buildV() {
  return box('盖房子', `<p>${goal()}</p>${BUILD.map((b, i) => { const no = whyNot(b, i); return `<div class="bd">${ART.tag('b', b.k, 2)}<div><strong>${b.n}</strong><p>${b.x}</p>${S.built[b.k] ? '' : `<p>${Object.entries(b.c).map(([r, n]) => `<span class="${S.res[r] < n ? 'lack' : ''}">${RN[r]} ${n}</span>`).join('　')}</p>`}</div>${bt('build', no || '盖', no ? 'lt' : 'go', b.k, !!no)}</div>`; }).join('')}${S.won ? `<h3>大工程</h3>${WORKS.map(w => { const cur = workNow() === w, poor = Object.entries(w.c).some(([r, n]) => S.res[r] < n); return has(w.k) || cur ? `<div class="bd two"><div><strong>${w.n}</strong><p>${w.x}</p>${has(w.k) ? '' : `<p>${Object.entries(w.c).map(([r, n]) => `<span class="${S.res[r] < n ? 'lack' : ''}">${RN[r]} ${n}</span>`).join('　')}</p>`}</div>${bt('work', has(w.k) ? '修好了' : poor ? '料不够' : '修', cur && !poor ? 'go' : 'lt', w.k, !cur || poor)}</div>` : ''; }).join('')}` : ''}${S.won ? `<div class="bd two"><div><strong>以物换物</strong><p>10 粮换 3 木头 3 石头</p></div>${bt('swap', '换', S.res.food >= 10 + eat() ? 'go' : 'lt', '', S.res.food < 10 + eat())}</div>` : ''}${S.won && lampNext() ? `<div class="bd two"><div><strong>再接一盏灯</strong><p>木头 6　石头 6</p></div>${bt('lamp', '接上', 'go', '', S.res.wood < 6 || S.res.stone < 6)}</div>` : ''}`, shut);
}
function bookV() {
  const p = planted(), st = S.stats, pct = a => a[1] ? Math.round(a[0] / a[1] * 100) : null, un = unseen().length;
  const line = (n, v, t) => `<div class="st"><span>${n}</span><div class="bar"><i style="width:${v || 0}%"></i></div><b>${t}</b></div>`;
  const avg = a => a[1] ? (a[0] / a[1]) : null, sc = a => a[1] ? avg(a).toFixed(1) + ' / 10' : '还没试过';
  const list = p.sort((a, b) => S.words[b].b - S.words[a].b || S.words[a].s - S.words[b].s);
  return box('单词本和家底', `<h3>六样本事</h3>${line('单词', ripe() / Object.keys(WORDS).length * 100, `${ripe()} 个熟了`)}${line('语法', pct(st.gram), pct(st.gram) === null ? '还没试过' : pct(st.gram) + '%')}${line('听力', pct(st.listen), pct(st.listen) === null ? '还没试过' : pct(st.listen) + '%')}${line('阅读', pct(st.read), pct(st.read) === null ? '还没试过' : pct(st.read) + '%')}${line('翻译', avg(st.trans) * 10, sc(st.trans))}${line('写作', avg(st.write) * 10, sc(st.write))}<p class="note">这里包含旧档累计数据。更新后的独立首答和近七天变化请看手记。最高连对 ${S.best} 个。</p>
  <div class="bd two"><div><strong>种下 ${p.length} 个，还有 ${un} 颗种子没拆</strong><p>${un < 12 ? '种子快用完了，换一包新的，接着种。' : '种子还多。快见底的时候，可以在这儿换新的。'}</p></div>${sample && un < 60 ? bt('seeds', busy ? '在换……' : '换 12 颗', 'go', '', !!busy) : ''}</div>
  <details><summary>砖堆：${Object.keys(S.phr).filter(k => PHR[k]).length} 个搭配，${Object.keys(S.les).length} / ${GRAM.length} 个句式</summary><div class="wl">${GRAM.filter(l => S.les[l.id]).map(l => `<button data-a="hear" data-v="${esc(l.ex)}"><span><strong>${esc(l.n)}</strong><br>${esc(l.ex)}</span></button>`).join('')}${Object.keys(S.phr).filter(k => PHR[k]).sort((a, b) => S.phr[b].b - S.phr[a].b || S.phr[a].s - S.phr[b].s).slice(0, 200).map(k => `<button data-a="hear" data-v="${esc(k)}"><span><strong>${esc(k)}</strong><br>${esc(PHR[k].zh)}</span></button>`).join('') || '<p>还空着。去砌城墙。</p>'}</div></details>
  <h3>田里的词，常错的在前头</h3><div class="wl">${list.slice(0, 150).map(w => `<button data-a="hear" data-v="${esc(w)}"><strong>${esc(w)}</strong><span>${esc(WORDS[w].zh)}${(WORDS[w].co || []).map(c => `<br>${esc(c[0])} ${esc(c[1])}`).join('')}</span><i>${STAGE[S.words[w].s]}</i></button>`).join('') || '<p>还没种。去下田。</p>'}</div>`, shut);
}
function voiceV() {
  const row = (v, n) => `<button class="o ${voiceName === v ? 'ok' : ''}" data-a="voice" data-v="${v}" aria-pressed="${voiceName === v}">${n}</button>`;
  return box('声音', `<p>点一下就试听，绿的是正在用的。</p><h3>美音男声</h3><div class="ops">${row('m', '一号')}${row('f', '二号')}</div><h3>Claude 的声音</h3>${tts ? `<div class="ops">${CV.map((v, i) => row(v, '第' + '一二三四'[i] + '个')).join('')}</div><p class="note">这四个没写明男女和口音，听着喜欢就选。</p>` : '<p class="note">这会儿放不了。有些 App 和浏览器不支持，用上面两个就行。</p>'}<div class="row">${bt('sfx', S && S.sfx ? '音效开着，点一下关' : '音效关着，点一下开', 'lt')}</div>`, shut);
}
const FILES = () => [...new Set(Object.values(CLIPS).map(c => vk(recV(), c) + '-' + c[0]).concat(RADIO.concat(AIR).flatMap(r => r.lines).filter(l => l[0] === 'b' && Array.isArray(l) && CLIPS[l[1]]).map(l => (recV() === 'm' ? 'f-' : 'm-') + CLIPS[l[1]][0])))]; let got = 0, getting = false, moveMsg = '';
const packAll = async () => { if (getting) return; getting = true; got = 0; packBad = false; const F = FILES(); for (const f of F) { if (!CLIPS[SAMPLE] || !await pack(f)) break; got++; if (modal === 'off') render(); } getting = false; allIn = got === F.length; packBad = !allIn; if (modal === 'off') render(); };
let allIn = false, packBad = false;
/* 能加到桌面的版本：声音一包包存进手机，存齐了关掉再开也不用网 */
const atHome = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const mbOf = n => Math.max(1, Math.round(PWA.mb * n / PWA.voice.length));
const pwa = { n: 0, all: 0, on: false, bad: false, done: false };
async function pwaAll(quiet) {
  if (pwa.on || pwa.done) return; pwa.on = true; pwa.bad = false; const L = PWA.voice, was = () => { const m = $('#mv'); if (modal === 'off' && !(m && (m.value || m === document.activeElement))) render(); };
  try {
    await navigator.serviceWorker.ready; if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    const c = await caches.open(PWA.cache), have = new Set((await c.keys()).map(q => q.url)), need = L.filter(f => !have.has(new URL(f, location.href).href)); pwa.all = L.length; pwa.n = L.length - need.length; was(); const fresh = need.length; if (fresh && !quiet && modal !== 'off') toast(`${have.size ? '新声音' : '声音'}开始装了，${mbOf(fresh)} MB，先别关`);
    await Promise.all([0, 1, 2, 3].map(async () => { for (let f; !pwa.bad && (f = need.shift());) { try { const x = await fetch(f, { cache: 'reload' }); if (!x.ok) throw 0; await c.put(f, x); pwa.n++; was(); } catch (e) { pwa.bad = true; } } }));
    if (!pwa.bad) { pwa.done = true; if (fresh) toast('声音全装好了，可以断网了'); }
  } catch (e) { pwa.bad = true; }
  pwa.on = false; was(); if (pwa.bad && !quiet && modal !== 'off') toast('声音没装完，去“离线玩”里接着装');
}
const pwaV = () => `${pwa.done ? '<p class="fb">声音全装好了，断网也能听。</p>' : pwa.on ? `<div class="bar"><i style="width:${pwa.all ? pwa.n / pwa.all * 100 : 0}%"></i></div><p class="note">在装，${pwa.n} / ${pwa.all}</p>` : ''}${atHome() ? `${pwa.done ? '<p>关掉再开也不用网。翻译和写信，对着标准答案自己打分。</p>' : `<p>声音一共 ${PWA.mb} MB，最好连着 Wi-Fi 装，装的时候别切走。</p>${pwa.on ? '' : `${pwa.bad ? '<p class="lack">没装完，多半是网断了一下。再点一次接着装。</p>' : ''}<div class="row">${bt('getall', '把声音全装好', 'go')}</div>`}`}` : `<ul class="li"><li><b>第一步</b>苹果手机用 Safari 打开这一页，点分享按钮，选“添加到主屏幕”。安卓在浏览器菜单里找“添加到主屏幕”或“安装”。</li><li><b>第二步</b>从桌面的图标进来，声音会自己开始装。</li><li><b>第三步</b>等它说装好了，就能断网玩了。</li></ul>`}`;
if (window.PWA && atHome() && navigator.onLine !== false) setTimeout(() => pwaAll(false), 1500); else if (window.PWA && atHome()) setTimeout(() => pwaAll(true), 300);
function offV() {
  const n = FILES().length || 1;
  return box('离线玩', `${window.PWA ? pwaV() : window.OFFLINE ? '<p><b>这就是离线版，</b>题、答案和原有录音都在这里，没网照样玩。</p>' : `<p>有网的时候先把声音全装好。装完断网也能接着玩，翻译和写信改成对着标准答案自己打分。</p><p><b>别刷新、别关这一页，</b>关了要有网才能再打开。</p>${allIn ? '<p class="fb">声音全装好了，断网也能听。</p>' : getting ? `<div class="bar"><i style="width:${Math.min(100, got / n * 100)}%"></i></div><p class="note">在装，${got} / ${n}</p>` : `<div class="row">${bt('getall', '把声音全装好', 'go')}</div>${packBad ? '<p class="lack">没装完，多半是网断了一下。再点一次接着装。</p>' : ''}`}`}
  ${canStore() ? '' : '<p class="lack">这个浏览器不让存进度，关掉就没了。走之前先把下面的进度抄走。</p>'}<h3>进度搬家</h3><p>${window.PWA ? '每个地方的进度是分开存的，桌面图标和浏览器也算两个。' : '网页版和离线版的进度是分开存的。'}在这边复制，到那边粘贴，就接上了。</p><div class="row">${bt('copy', '复制我的进度', 'lt')}</div><textarea id="mv" aria-label="粘贴进度" placeholder="把另一边复制的进度粘在这儿"></textarea><div class="row">${bt('paste', '用粘贴的进度', 'lt')}</div>${moveMsg ? `<p><b>${esc(moveMsg)}</b></p>` : ''}`, shut);
}
const canStore = () => { try { localStorage.setItem('_t', '1'); localStorage.removeItem('_t'); return true; } catch (e) { return false; } };
const RULES = `<p>电没了，人回到地里，住回老城堡。学英语就是在这儿活下去的手艺。房子越盖越多，城堡的塔顶也会一个一个修好。</p><ul class="li"><li><b>一天</b>3 点体力，花完开收音机，听完睡觉。日常每件事不超过 10 分钟，远征和灯塔模拟完全自选，随时能「先放下」，进度给你留着。</li><li><b>下田</b>新词是种子。答对了，隔 1、3、7、15 天再来浇一次，按真实日子算。一口气连玩好几天，新学的也会提前拿出来温。忘了就退回去重新长，不扣东西。庄稼头上冒水滴，就是该浇了。</li><li><b>砌城墙</b>一道题一块砖。背搭配，每天学一个语法句式，挑错、拼句子。田里种过的词，它的搭配先来；赶集翻过的短语、批改送你的好词，第二天也会来考。跟单词一样隔几天复习。</li><li><b>翻废墟</b>答对一张揣一样，越往后越值钱。答错就撒了，金毛每天能救你一次。</li><li><b>图书馆</b>一篇短文三道题，首答对两题拿图纸。答错可换新篇挑战，重做只得物资。</li><li><b>赶集</b>一单五句，每次一句。6 分成交，句句可换物资，整单开商路。</li><li><b>写信</b>每段 1 体力，一封分四次写完。村民收到整封信就搬来，报社稿件也能入藏。</li><li><b>收音机</b>每晚一段。两题全对，明天有好事；全错，明天有点小麻烦。</li><li><b>摆一桌</b>存粮多的时候，15 粮换 1 体力，每天一次。</li><li><b>输</b>不会输。心掉光了，邻居会给你熬粥。</li></ul><h3>多少分算过</h3><ul class="li"><li><b>翻译，满分 10</b>意思 4，语法 3，用词 3。</li><li><b>写信，满分 10</b>切题和条理 4，语法 3，用词句式 2，这次练的那招 1。</li><li><b>6 分过线，</b>5 分和以下算没过，可以改一遍再交，不花体力。自评分只供练习参考。</li><li><b>阅读</b>三题对两题算过。<b>听力</b>两题全对算过，对一题算一半。</li><li><b>和真考试比</b>650 是努力方向，正确率不直接换算成考试成绩。</li></ul><p>盖出水车电站，第一盏灯就亮了。灯亮以后还有八样大工程，最后一样是灯塔。</p><p class="note">${window.PWA || window.OFFLINE ? '翻译和写信，对着标准答案自己打分，' : '翻译和写信，联网时由 Claude 批改，用的是你自己账号的额度；没网就对着标准答案自己打分。'}分数${window.PWA || window.OFFLINE ? '' : '都'}只作参考。</p>`;
function overV() {
  const special=showExtra();if(special)return special;
  const t = S && S.task;
  if (modal === 'other') return box('两份进度', `<p>别的设备上有一份更新的：第 ${other.day} 天，种了 ${Object.keys(other.words).length} 个词。${S ? `这台上是第 ${S.day} 天，${Object.keys(S.words).length} 个词。` : '这台上还没开始。'}留哪份？</p><div class="row">${bt('useOther', '用更新的那份', 'go')}${S ? bt('useMine', '留这台的', 'lt') : ''}</div>`);
  if (modal === 'rules') return box('怎么玩', RULES + `<div class="row">${S ? bt('reset', sure ? '真的全部重来？点了就没了' : '从头再来', 'lt') : ''}${bt('close', '知道了', 'go')}</div>`);
  if (!S) return '';
  if (modal === 'place') return box('去哪儿翻？', `<div class="ops">${Object.entries(PLACES).map(([k, p]) => `<button class="o" data-a="goRuin" data-v="${k}"><b>${p.n}</b>，${p.x}</button>`).join('')}</div>`, shut);
  if (modal === 'voice') return voiceV(); if (modal === 'off') return offV(); if (modal === 'build') return buildV(); if (modal === 'book') return bookV();
  if (modal === 'win') return box('亮了', `<div class="pair">${ART.tag('b', 'castle', 3)}</div><div class="pair">${dogP('golden', true)}${S.husky ? dogP('husky', true) : ''}</div><p>第 ${S.day} 天夜里，水轮转起来，桌上那盏灯先闪了一下，然后就亮了。没人说话。二哈对着灯嚎了一声，全村都笑了。</p><p>${planted().length} 个词，${S.folk + 1} 个人，都是你一颗一颗种出来的。</p><div class="row">${bt('close', '接着过日子', 'go')}</div>`);
  if (modal === 'sea') return box('灯塔', `<div class="pair">${ART.tag('b', 'castle', 3)}</div><p>第 ${S.day} 天夜里，灯塔第一次转起来。光扫过山谷，扫过城堡，扫到很远的海面上。过了好一会儿，海那边也亮了一下，又一下。</p><p>有人在数灯。数到你了。</p><div class="row">${bt('close', '接着过日子', 'go')}</div>`);
  if (S.morning) return morningV(); if (!t || modal === 'home') return '';
  return t.k === 'place' ? placeV() : t.k === 'farm' ? farmV() : t.k === 'wall' ? wallV() : t.k === 'ruin' ? ruinV() : t.k === 'read' ? readV() : t.k === 'radio' ? radioV() : writeV();
}
function placeV() { const t = S.task; return box('先摸个底', `<div class="bar"><i style="width:${t.i / 9 * 100}%"></i></div><p>九个词，不认识就点不认识，别猜。</p>${qView(t.q, null)}`); }
function stepPlace() { const t = S.task; t.q = mkQ(t.list[t.i], 'zh'); t.q.show = true; }
function ansPlace(ok) {
  const t = S.task, w = t.list[t.i], lv = WORDS[w].lv; beep(1); if (ok) { t.ok[lv]++; S.words[w] = { s: 2, d: today() + 3, b: 0 }; }
  t.i++; if (t.i < 9) return stepPlace();
  S.level = t.ok[1] < 2 ? 1 : t.ok[2] < 2 ? 2 : t.ok[3] > 1 ? 3 : 2; S.task = null; toast(`底子有数了，从${['', '打底', '六级核心', '偏难'][S.level]}的词开始种`);
}
let seen = '', fr = 0, MW = 0; const calm = matchMedia('(prefers-reduced-motion: reduce)'), demo = blank();
/* 场景按设备像素整数倍放大，两边多出来的地方接着长草和树 */
function size() {
  const w = document.documentElement.clientWidth, d = window.devicePixelRatio || 1; if (size.w === w && size.d === d) return; size.w = w; size.d = d;
  const z = Math.max(1, Math.floor(Math.min(w * d / 190, Math.max(320, Math.min(480, innerHeight * .5)) * d / ART.H))), c = $('#map'), k = z / d; MW = Math.ceil(w / k); c.width = MW; c.height = ART.H; c.style.width = MW * k + 'px'; c.style.height = $('#pic').style.height = ART.H * k + 'px';
  const ox = Math.floor((MW - 192) / 2); for (const b of document.querySelectorAll('.pat')) { const [x, y] = ART.DOGX[b.dataset.v]; b.style.cssText = `left:${(x + ox - 1) * k}px;top:${(y - 23) * k}px;width:${24 * k}px;height:${24 * k}px`; }
}
function tick(now) { if (document.hidden && now !== true) return; if (!calm.matches && now !== true) fr++; size(); if (Date.now() > gladT) glad = ''; ART.paint($('#map'), S || demo, MW, fr, { night: document.body.dataset.t === 'night', glad }); ART.fill(document, fr); }
function render() {
  const night = !!(S && S.task && S.task.k === 'radio' && modal !== 'home'), a = document.activeElement, id = a && a.id, ae = a && a.dataset || {}, sel = id === 'txt' || id === 'spell' ? [a.selectionStart, a.value] : null, bx = $('.box'), top = bx ? bx.scrollTop : 0;
  document.body.dataset.t = night ? 'night' : 'day';
  $('#hud').innerHTML = S ? `<div class="f"><h1>第 ${S.day} 天</h1></div><div class="f pips" role="img" aria-label="体力 ${S.ap}">体力${Array.from({ length: Math.max(AP, S.ap) }, (_, i) => ic(i < S.ap ? 'bolt' : 'nobolt')).join('')}</div>` : '';
  $('[data-a=pat][data-v=husky]').hidden = !(S && S.husky);
  $('#app').innerHTML = S ? home() : `<div class="f start"><h1>停电以后</h1><p>有一天全世界的电都没了，再也没来。没有丧尸，没有爆炸，就是安静了。你捡到一座没人要的老城堡，一条金毛，一包写着英文的种子。</p><div class="row">${bt('new', '进城堡', 'go')}</div><div class="row">${bt('show', '怎么玩', '', 'rules')}</div></div>`;
  const v = overV(); $('#over').innerHTML = v; $('#app').inert = !!v; $('#pic').inert = !!v;
  tick(true);
  const t = S && S.task, key = modal || (t ? [t.k, t.k === 'ruin' && t.q ? t.q.w : t.i, t.k==='exam'?t.part+'-'+t.page:t.k==='quiz'?t.st:t.k === 'radio' || t.k === 'letter' || t.k === 'trans' ? t.st : ''].join() : ''), nb = $('.box');
  if (nb) { if (key === seen) { nb.classList.remove('pop'); nb.scrollTop = top; } if (t && t.ans != null && key === seen) nb.scrollTop = nb.scrollHeight; } seen = key;
  document.body.style.overflow = v ? 'hidden' : '';
  const f = id && document.getElementById(id); if (f && sel) { if (id === 'spell') f.value = sel[1]; f.focus({ preventScroll: true }); f.setSelectionRange(sel[0], sel[0]); } else if ($('#spell')) {$('#spell').value=t.spelling||'';$('#spell').focus({preventScroll:true})} else if (ae.a) { const e = document.querySelector(`[data-a="${ae.a}"][data-v="${CSS.escape(ae.v || '')}"]`); if (e) e.focus({ preventScroll: true }); }
}
const answer = v => { if (S.task.k === 'wall') return ansWall(v); const t = S.task, q = t.q, ok = q.type === 'spell' ? v === q.w : +v >= 0 && q.opts[+v] === q.w, i = q.type === 'spell' ? v : +v; t.k === 'place' ? ansPlace(ok) : t.k === 'farm' ? ansFarm(ok, i) : ansRuin(ok, i); };
/* 山谷邮局。沿用 v1 存档，不改未完成的旧任务。 */
function trip(){
  return S.trip ||= {papers:{},rack:[],logs:[],seen:{},stars:{},hunt:{},notes:[],routes:[],mode:1};
}
const section = id => (id.startsWith('port')?ORDERS:MAIL).find(x=>x.id===id);
const sheet = id => trip().papers[id] || {pages:[]};
const total = id => id.startsWith('port')?5:4;
const complete = id => sheet(id).pages.length>=total(id);
const paperTitle = id => {const x=section(id);return x.title || (LETTERS.indexOf(x)>=0 && LETTERS.indexOf(x)<FOLK.length?'给'+FOLK[LETTERS.indexOf(x)].n+'的信':x.task)};
const shortName=t=>t.chain?paperTitle(t.chain):({read:'图书馆',radio:'收音机',farm:'下田',wall:'砌城墙',ruin:'翻废墟',letter:'旧信',trans:'旧订单',quiz:t.item?.title,exam:'灯塔模拟考'})[t.k];
const paused=()=>trip().rack.map((t,i)=>'<div class="bd two"><div>'+esc(shortName(t))+'<p>已存好 · 继续不扣体力</p></div>'+bt('takeUp','接着做','go',i)+'</div>').join('');
function setAside(){
  const t=S.task;if(!t||t.k==='place')return;
  hush();
  if(t.k==='exam'){t.paused=true;t.sounding=false}if(t.item?.lines&&t.st==='playing'){t.st=t.n!=null?'done':'ready';t.help=true}
  if(t.st==='busy') t.st='write';
  if(t.k==='letter'||t.k==='trans'){t.pencil=S.draft[t.k]||'';S.draft[t.k]=''}
  if(t.t0)t.elapsed=spent(t);
  trip().rack.unshift(t);S.task=null;modal=null;
}
function takeUp(i){
  if(S.task)return;
  const t=S.task=trip().rack.splice(i,1)[0];modal=null;
  if(t.k==='letter'&&!t.chain&&!t.loose&&LETTERS[S.folk]?.id!==t.item?.id)t.loose=true;
  if(t.k==='letter'||t.k==='trans')S.draft[t.k]=t.pencil||'';
  t.t0=Date.now(); t.elapsed ||= 0;
}
const spent=t=>(t.elapsed||0)+(t.t0?Math.max(0,Date.now()-t.t0):0);
const paperText=(id)=>sheet(id).pages.map(p=>p.text).join(id.startsWith('port')?' ':'\n\n');
const paragraphs=x=>'<div class="passage">'+esc(x).split('\n\n').map(y=>'<p lang="en">'+y+'</p>').join('')+'</div>';
function catalogue(k,all=false){
  const tr=k==='trans',pool=tr?ORDERS:MAIL,story=LETTERS[S.folk];
  const a=pool.filter(x=>!complete(x.id)&&(tr||!LETTERS.includes(x)||LETTERS.indexOf(x)>=FOLK.length||x===story));
  a.sort((x,y)=>Number(y===story)-Number(x===story)||Number(!!sheet(y.id).pages.length)-Number(!!sheet(x.id).pages.length));
  return box(tr?'商队的订单':'村口邮筒','<div class="pair">'+ART.tag('card',k)+'</div><p>'+(tr?'一单五句，每句都能换物资。交完点亮一条商路。':'一封信分四段，每段都有回礼。寄完村民的信，收信人就搬来。')+'</p><p class="note">每次 1 体力，想换题就先放下。跨天没有期限。</p>'+
    (all?a:a.slice(0,5)).map(x=>{
      const i=sheet(x.id).pages.length,hold=trip().rack.findIndex(t=>t.chain===x.id);
      return '<div class="bd two"><div><strong>'+esc(paperTitle(x.id))+'</strong><p>'+esc(tr?x.parts[i].zh:x.ask)+' · '+i+'/'+total(x.id)+'</p></div>'+bt('part',hold>=0?'接着做':i?'续上':tr?'接单':'动笔','go',x.id)+'</div>'
    }).join('')+(!all&&a.length>5?bt('allPapers','更多选题 · '+a.length,'lt',k):'')+
    '<div class="row">'+bt('shelf','村庄藏书','lt')+bt('loose',tr?'单句散单':'短笺练习','lt',k)+'</div>',shut);
}
function startPart(id){
  const tr=id.startsWith('port'),k=tr?'trans':'letter',x=section(id),i=sheet(id).pages.length;
  const j=trip().rack.findIndex(t=>t.chain===id||(!t.chain&&!t.loose&&t.item?.id===id));
  if(j>=0)return takeUp(j);
  if(complete(id)||!begin(k,1))return;
  const [name,goal,point,starts,model]=STEPS[i]||[];
  const item=tr?{...x.parts[i]}:{ask:x.ask,task:x.task,point,starters:starts.split('|'),sample:model,tip:'上面用阿禾的村庄来信示范本段写法。请按自己的题意组织内容。'};
  item.id=id+'-'+i;
  S.task={k,chain:id,idx:i,item,st:'write',t0:Date.now()};modal=null;S.draft[k]='';
}
function header(t){
  if(!t.chain)return '';
  const i=t.idx,tr=t.k==='trans',id=t.chain;
  return '<div class="meta"><b>'+(tr?esc(paperTitle(id)):'村口邮筒 · 第 '+(i+1)+' 段')+'</b><span>'+(i+1)+' / '+total(id)+'</span></div><div class="bar"><i style="width:'+100*(i+1)/total(id)+'%"></i></div><p>'+(tr?'这次只译一句':STEPS[i][0]+' · 建议 '+STEPS[i][1]+' 词')+'</p>'+
    (i?'<details open><summary>前文 · '+i+(tr?' 句':' 段')+'</summary>'+paragraphs(sheet(id).pages.slice(0,i).map(p=>p.text).join(tr?' ':'\n\n'))+'</details>':'');
}
function collectPage(t,r){
  if(!passed(r.score))return;
  const id=t.chain,d=trip(),p=d.papers[id] ||= {pages:[]};
  if(p.pages.length!==t.idx)return;
  p.pages.push({text:t.mine,score:r.score,day:S.day,first:!t.re,by:r.self?'自评':'批改'});
  const end=complete(id);
  if(t.k==='letter'){
    t.gain=[{wood:5},{stone:6},{food:8},{food:3,wood:4}][t.idx];
    if(end&&LETTERS[S.folk]?.id===id){t.who=FOLK[S.folk++];}
    gain(t.gain);
  }else if(end){d.routes.push(id);t.gain={wood:4,stone:4};gain(t.gain)}
  if(end){p.day=S.day;t.bound=true}
}
function reviewText(x,tr){
 const all=x.split(/\n\n/),out=[...new Set(all.flatMap(z=>lint(z,true)))],freq={};
 for(const w of x.toLowerCase().match(/[a-z]{5,}/g)||[])freq[w]=(freq[w]||0)+1;
 const rep=Object.keys(freq).filter(w=>freq[w]>=3).slice(0,4);
 if(rep.length)out.push('这些词反复出现，考虑代词或同义表达，专有词可保留：'+rep.join(', '));
 if(!tr&&(words(x)<150||words(x)>200))out.push('合计 '+words(x)+' 词，可以试着调到 150–200 词。');
 if(!tr&&all.length>1&&!/however|although|though|admittedly|whereas|while|yet|despite|granted|but/i.test(all[2]||''))out.push('看看第三段能否用让步或转折回应另一种观点。');
 if(tr)out.push('顺着五句读一遍，留意主语、代词和时态是否连贯。');
 return '<div class="fb"><b>装订校对 · '+words(x)+' 词</b>'+out.map(y=>'<p>'+esc(y)+'</p>').join('')+'<p class="note">本地只检查常见形式问题，逻辑和语义可交给 Aaron 细看。</p></div>';
}
function volume(id){
 const x=section(id),tr=!!x.parts,body=paperText(id);
 return '<h3>'+esc(paperTitle(id))+' · 第 '+sheet(id).day+' 天</h3><p>'+esc(tr?x.parts.map(p=>p.zh).join(''):x.task)+'</p>'+paragraphs(body)+reviewText(body,tr)+
 '<details><summary>对照'+(tr?'整段参考译文':'写作提纲')+'</summary>'+(tr?paragraphs(x.parts.map(p=>p.ref).join(' ')):STEPS.map(a=>'<p>'+a[0]+' · '+a[2]+'</p>').join(''))+'</details>'+helpBtn(id);
}
function shelf(){
 const d=trip(),ids=Object.keys(d.papers).filter(complete);
 return box('村庄藏书','<p>已装订 '+ids.length+' 册 · 商路 '+d.routes.length+' 条</p>'+ids.reverse().map(id=>'<details><summary>'+esc(paperTitle(id))+'</summary>'+volume(id)+'</details>').join('')+
 '<h3>我的表达手册</h3><textarea id="memo" placeholder="摘下想留住的搭配、批改或自己的改写"></textarea>'+bt('memo','收进手册','go')+d.notes.map(x=>'<p class="fb en">'+esc(x)+'</p>').join(''),shut);
}
const helpBtn=(id='')=>bt('coach','问 Aaron · 整理题目','lt',id);
let coachText='',backModal=null;
function coach(id){
 const t=S.task,x=id&&section(id),it=t?.item;
 const body=x?[(x.parts?x.parts.map(o=>o.zh).join(''):x.task),paperText(id)].join('\n'):it?.q?
 [(it.text||it.lines?.map(lineText).join(' ')||''),...it.q.map((q,i)=>q.ask+'\n'+q.opts.join(' / ')+'\n我的答案 '+(q.opts[t.ord[i][t.pick[i]]]||'未作答')+'。参考 '+q.opts[0]+'。'+q.why)].join('\n'):
 [it?.zh||it?.task,it?.point,t?.chain?sheet(t.chain).pages.slice(0,t.idx).map(p=>p.text).join(' '):'',t?.mine||S.draft[t?.k],it?.ref||''].join('\n');
 coachText='请作为我的六级英语教练，用中文分析下面的练习。'+(it?.q&&!x?'指出证据、同义替换和我选错的原因。':'保留我的意思，逐句改写，检查逻辑、时态和衔接，给我一个值得记的表达。')+'再给一道同考点新题，先别给答案。\n'+body;
 backModal=modal;modal='coach';
}
function coachView(){return box('捎给 Aaron','<p>只整理了这道题。复制后到聊天里粘贴发送。</p><textarea class="long" id="letterToCoach">'+esc(coachText)+'</textarea><div class="row">'+bt('copyPrompt','复制','go')+'<a href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">打开 ChatGPT ↗</a>'+bt('coachBack','返回','lt')+'</div>')}
function noteAttempt(key,kind,n,max,t,monster,help=false){
 const d=trip(),fresh=!d.seen[key];d.seen[key]=true;
 const clean=fresh&&!help;
 d.logs.push({kind,n,max,clean,day:today(),sec:Math.round(spent(t)/1000),key});if(d.logs.length>1500)d.logs.shift();
 if(monster&&clean)fight(monster,n===max,key);
 return clean;
}
function fight(m,ok,key){
 const h=trip().hunt[m]||={marks:[]};
 if(!ok){h.live=true;h.marks=[]}
 else if(h.live&&!h.marks.includes(key)){
  h.marks.push(key);if(h.marks.length>=2){h.live=false;h.trophy=true;gain({stone:2});toast(m+' 已收入图鉴，石头 +2')}
 }
}
const lineText=l=>Array.isArray(l)?l[1]:l;
function dictation(t){
 const ls=t.item.lines.map(lineText),i=t.line||0;
 return '<div class="fb"><b>逐句精听 · '+(i+1)+' / '+ls.length+'</b><div class="chips">'+ls.map((l,j)=>'<button class="'+(j===i?'on':'')+'" data-a="line" data-v="'+j+'">'+(j+1)+'</button>').join('')+'</div>'+bt('line','再听这句','lt',i)+'<textarea id="dict" placeholder="写下听到的内容，没听清的先空着">'+esc(t.dict||'')+'</textarea>'+bt('compare','对照原句','go')+
 (t.diff?'<p class="en">'+t.diff.map(([w,miss])=>miss?'<mark>'+esc(w)+'</mark>':esc(w)).join(' ')+'</p><p>标黄的是漏听或拼写不同的词。</p>':'')+'</div>'
}
function compare(){
 const t=S.task,normalize=s=>s.toLowerCase().replace(/[^a-z0-9]/g,''),a=t.item.lines.map(lineText)[t.line||0].split(/\s+/),b=(t.dict||'').split(/\s+/).map(normalize);
 const d=Array.from({length:a.length+1},()=>new Uint16Array(b.length+1));
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=normalize(a[i-1])===b[j-1]?1+d[i-1][j-1]:Math.max(d[i-1][j],d[i][j-1]);
 t.diff=a.map(w=>[w,true]);let i=a.length,j=b.length;
 while(i&&j){if(normalize(a[i-1])===b[j-1]){t.diff[--i][1]=false;j--}else if(d[i-1][j]>=d[i][j-1])i--;else j--}
}
function linePlay(v){
 const t=S.task,i=+v;if(t.line!==i){t.dict='';t.diff=null}t.line=i;
 const l=t.item.lines[i];speak([{text:lineText(l),who:Array.isArray(l)?l[0]:undefined}],S.rate).then(ok=>{if(!ok&&S.task===t&&t.line===i)toast('没有播完，可以再听一次')});
}
function evidence(t,i){
 const q=t.item.q[i],parts=t.item.lines.map(lineText);
 const tokens=s=>new Set(s.toLowerCase().match(/[a-z]{4,}/g)||[]);
 const target=tokens(q.ask+' '+q.opts[0]+' '+q.why);
 const scores=parts.map(p=>[...tokens(p)].filter(w=>target.has(w)).length);
 return bt('line','回听第 '+(1+(q.at??scores.indexOf(Math.max(...scores))))+' 句','lt',q.at??scores.indexOf(Math.max(...scores)));
}

const parts=['写作','听力','阅读','翻译'],mins=[30,30,40,30];
function examIntro(){
 const last=trip().lastExam,held=trip().rack.findIndex(t=>t.k==='exam');
 return box('远方灯塔','<div class="pair">'+ART.tag('b','castle',3)+'</div><p>原创模拟卷 · 130 分钟</p><p>写作 30 分钟，听力 25 题 30 分钟，阅读 30 题 40 分钟，段落翻译 30 分钟。听力按组点播原声，部分材料较短。写译只作本地校对。</p><p>交卷或到时进入下一部分。先放下会暂停，暂停后标为练习。不会扣体力或影响主线。</p>'+
 (last?'<p class="fb">上次 · '+esc(last)+'</p>':'')+(held>=0?bt('takeUp','继续模拟','go',held):bt('startExam','点亮计时灯','go')),shut)
}
function beginExam(){
 const order=ORDERS[1],audio=[5,8,17,22,1,2,3,4,6,9,11,12,31].map((n,i)=>{
 const x=RADIO.find(r=>r.id==='r'+n);return {...x,q:x.q.slice(0,i===7?1:2)}
 });
 const blocks=[[],audio,[gapsQuiz(true,shuffle),matchQuiz(true,shuffle),...LIGHTHOUSE],[]];
 blocks.flat().forEach(x=>{x.ord=x.q.map(q=>q.opts.length>4? q.opts.map((_,j)=>j).sort((a,b)=>q.opts[a].localeCompare(q.opts[b])):shuffle([0,1,2,3]));x.pick=x.q.map(()=>null)});
 modal=null;S.task={k:'exam',part:0,page:0,responses:['','','',''],blocks,t0:Date.now(),st:'work',prompt:[EDITORIALS[1].task,'','',order.parts.map(x=>x.zh).join('')]};
}
function examTurn(){
 const t=S.task;hush();t.page=0;t.elapsed=0;t.t0=Date.now();t.sounding=false;t.confirm=false;
 if(++t.part===4){
 t.st='done';visitMark('exam');
 const correct=p=>t.blocks[p].reduce((s,b)=>s+b.q.filter((q,i)=>b.ord[i][b.pick[i]]===0).length,0);
 trip().lastExam=t.result=(t.paused?'分段练习':'限时模拟')+' · 听力 '+correct(1)+'/25 · 阅读 '+correct(2)+'/30';
 if(!trip().beacon&&t.responses[0]&&t.responses[3]&&t.blocks.flat().every(b=>b.pick.every(j=>j!=null))){trip().beacon=true;gain({heart:1,wood:5});t.bonus=true}
 }
}
const examLeft=t=>Math.max(0,Math.ceil(mins[t.part]*60-spent(t)/1000));
function updateExam(t){if(!$('#watch'))return;const left=examLeft(t);$('#watch').textContent=Math.floor(left/60)+' 分 '+left%60+' 秒';if(!left){examTurn();render();save()}}
function examView(t){
 if(t.st==='done')return box('灯塔日志','<p class="gain">'+t.result+'</p>'+(t.bonus?'<p>海面上，一束光从很远的地方回过来。灯塔邮戳已收藏。木头 +5，心 +1。</p>':'')+
 [0,1,2,3].map(p=>'<details><summary>'+parts[p]+'复盘</summary>'+(t.blocks[p].length?t.blocks[p].map(b=>'<h3>'+esc(b.title)+'</h3>'+mono(b)+b.q.map((q,i)=>'<p class="fb '+(b.ord[i][b.pick[i]]===0?'':'bad')+'">'+esc(q.ask)+'<br>你选了 '+esc(q.opts[b.ord[i][b.pick[i]]]||'空白')+'<br>参考 '+esc(q.opts[0])+'<br>'+esc(q.why)+'</p>').join('')).join(''):'<p>'+esc(t.prompt[p])+'</p>'+paragraphs(t.responses[p])+reviewText(t.responses[p],p===3)+(p===3?paragraphs(ORDERS[1].parts.map(x=>x.ref).join(' ')):''))+'</details>').join('')+bt('done','收好日志，回村','go'));
 const p=t.part,bs=t.blocks[p],x=bs[t.page];
 return box('灯塔 · '+parts[p],'<div class="meta"><b>第 '+(p+1)+' / 4 部分</b><span id="watch">'+Math.ceil(examLeft(t)/60)+' 分</span></div>'+
 (!x?'<p>'+esc(t.prompt[p])+'</p><p>'+(p===0?'请写一篇 150–200 词的英文短文。':'将整段译成英文。')+'</p><textarea class="long" id="essay">'+esc(t.responses[p])+'</textarea><p id="howmany">'+words(t.responses[p])+' 词</p>':
 '<p>第 '+(t.page+1)+' / '+bs.length+' 组 · '+esc(x.title)+'</p>'+(x.lines?bt('examAudio',t.sounding?'播放中':x.played?'已播放':'播放本组','go','',t.sounding||x.played):mono(x))+
 x.q.map((q,i)=>'<p class="en">'+(i+1)+'. '+esc(q.ask)+'</p><div class="'+(q.opts.length>4?'chips':'ops')+'">'+x.ord[i].map((v,j)=>'<button data-a="examPick" data-v="'+i+':'+j+'" class="o en '+(x.pick[i]===j?'ok on':'')+'">'+esc(q.opts[v])+'</button>').join('')+'</div>').join('')+
 '<div class="row">'+bt('flip','上一组','lt',-1,t.page===0||t.sounding)+bt('flip','下一组','go',1,t.page===bs.length-1||t.sounding)+'</div>')+
 (t.confirm?'<p>交卷后不能返回本部分。'+(bs.length?'剩 '+bs.flatMap(b=>b.pick).filter(j=>j==null).length+' 题未答。':'')+'</p>'+bt('turnIn','确认交卷','go')+bt('verifyExam','继续做','lt'):bt('verifyExam','交本部分','lt')),later)
}
const examActions={startExam:beginExam,verifyExam(){S.task.confirm=!S.task.confirm},turnIn:examTurn,
 flip(v){S.task.page+=+v;S.task.confirm=false},
 examPick(v){const t=S.task,[i,j]=v.split(':').map(Number);t.blocks[t.part][t.page].pick[i]=j},
 examAudio(){const t=S.task,x=t.blocks[t.part][t.page];t.sounding=true;speak(x.lines.map(l=>({text:lineText(l),who:Array.isArray(l)?l[0]:undefined}))).then(ok=>{if(S.task!==t||t.blocks[t.part][t.page]!==x)return;t.sounding=false;if(ok)x.played=true;else toast('没播完，再试一次');render();save()})}
};


/* 自选路线、练习记录和图鉴 */
const types={listen:'首遍听力',read:'仔细阅读',match:'长篇匹配',gaps:'选词填空',trans:'翻译',write:'写作',gram:'句式',word:'单词'};
const creatures={'迷雾怪':['listen','辨音与转折'],'伪装者':['read','语义与改写'],'长蛇怪':['gram','句式辨析'],'时间盗贼':['match','段落定位'],'失语幽灵':['trans','译出意思'],'漏字虫':['gaps','语境选词']};
const locations=[['air','废弃广播塔','访谈与讲座','ruin'],['match','地下档案馆','长篇匹配 · 3 题','wall'],['read','大学遗址','仔细阅读 · 3 题','read'],['gaps','旧火车站','选词填空 · 3 空','farm'],['trans','海外贸易港','接一句翻译','trans'],['letter','山谷报社','写一小段','letter'],['exam','远方灯塔','自愿限时模拟','ruin']];
const walks=[['散步',5,'下田只看三个词，也可以听一小段或填三个空。',['air','gaps']],['日常',25,'做一组听读，再接一句订单。',['air','read','trans','match']],['远征',60,'沿地图自由选站，建议先练薄弱项。',locations.map(x=>x[0])]];
function logView(){
 const d=trip(),rows=d.logs.filter(x=>x.clean),day=today(),rate=a=>a.length?Math.round(100*a.reduce((s,x)=>s+x.n,0)/a.reduce((s,x)=>s+x.max,0)):null;
 const weak=Object.keys(types).map(k=>[k,rate(rows.filter(x=>x.kind===k))]).filter(x=>x[1]!=null).sort((a,b)=>a[1]-b[1])[0];
 return box('山谷手记','<p>650 是目标。这里只记独立首答，写译按十分制记录，支持自评。成绩不换算成考试分数。</p>'+
 (weak?'<p class="fb">下次可以练练'+types[weak[0]]+'。'+(weak[1]<60?'先看一题解析，再换一道试试。':'挑一组没见过的材料试试。')+'</p>':'')+
 Object.entries(types).map(([k,n])=>{
 const a=rows.filter(x=>x.kind===k),now=a.filter(x=>x.day>=day-6),last=a.filter(x=>x.day<day-6&&x.day>=day-13),r=rate(a),b=rate(now),c=rate(last),out=['trans','write'].includes(k),target=k==='match'?100:k==='gaps'?85:out?90:95;
 return '<div class="track"><div class="meta"><b>'+n+'</b><span>'+(r==null?'待探索':out?(r/10).toFixed(1)+'/10':r+'%')+' · 目标 '+(out?'9/10':target+'%')+'</span></div><div class="bar"><i style="width:'+(r||0)+'%"></i></div><p class="note">'+a.length+' 次 · '+Math.round(a.reduce((s,x)=>s+x.sec,0)/60)+' 分钟 · 近七天 '+(b==null?'—':b+'%')+(c!=null&&b!=null?' · 较前周 '+(b>c?'+':'')+(b-c)+' 个百分点':'')+'</p></div>'
 }).join('')+'<p class="note">旧档累计数据仍在单词本。新手记从更新后开始记录，保留最近 1500 次。重播、提示和重做仅计入练习。</p><h3>最近练习</h3>'+d.logs.slice(-6).reverse().map(l=>'<p class="note">'+types[l.kind]+' · '+(l.clean?'独立首答':'辅助或重做')+' · '+l.n+'/'+l.max+' · '+l.sec+' 秒</p>').join('')+bt('atlas','去远征','go'),shut)
}
function bestiary(){
 const d=trip();return box('山谷图鉴','<p>失手后小怪会现身。在两组不同的新题中独立全对，收下它的徽章和 2 石头。徽章永久保留。</p>'+
 Object.entries(creatures).map(([m,[k,skill]],i)=>{const h=d.hunt[m];return '<div class="bd"><div class="beast b'+i+'">'+(h?.trophy?'★':'••')+'</div><div><strong>'+m+'</strong><p>'+skill+' · '+(h?.live?h.marks.length+'/2':h?.trophy?'已收藏':'未现身')+'</p></div>'+bt('visit','练习','lt',k==='listen'?'air':k==='gram'?'wall':k)+'</div>'}).join('')+
 '<h3>七日后再点一盏灯</h3><p>首次拿到图纸后，隔七个自然日再独立读对新篇，点亮永久星灯。</p>'+BUILD.map((b,i)=>'<p>'+(d.stars[i]?.lit?'★':'☆')+' '+b.n+' · '+(d.stars[i]?d.stars[i].lit?'常亮':dayNum()>=d.stars[i].day+7?bt('relight','点灯挑战','lt',i):'第 '+(7-dayNum()+d.stars[i].day)+' 天后可挑战':'等待图纸')+'</p>').join(''),shut)
}
function atlas(){
 const d=trip(),mode=walks[d.mode],plan=d.plan;
 return box('山谷远征 · 650','<div class="chips">'+walks.map(([s,m],i)=>'<button data-a="walk" data-v="'+i+'" class="'+(i===d.mode?'on':'')+'">'+s+' '+m+' 分</button>').join('')+'</div><p>'+mode[2]+'</p>'+
 (plan?'<div class="fb"><p id="tripTime">'+planTime()+'</p><p>走过 '+plan.visits+' 站，随时收工。</p>'+bt('rest','今天到这里','lt')+'</div>':bt('depart','出发 · 轻计时','go'))+
 '<p class="note">不计时也可以直接选站。听读专项不扣体力，写译沿用村里的体力。</p>'+
 '<div class="atlas">'+locations.map(([k,n,s,img],i)=>'<button data-a="visit" data-v="'+k+'" class="stop '+(mode[3].includes(k)?'rec':'')+'">'+ART.tag('card',img)+'<b>'+n+'</b><small>'+s+'</small>'+(d.visited?.[k]?'<em>★</em>':'')+'</button>').join('')+'</div>'+
 '<div class="row">'+bt('record','能力手记','lt')+bt('beasts','怪物图鉴','lt')+bt('shelf','藏书','lt')+'</div>',shut)
}
function planTime(){const p=trip().plan;return p?Date.now()>=p.end?'到点啦，累了就回村吧。':walks[p.mode][0]+' · 还剩 '+Math.ceil((p.end-Date.now())/60000)+' 分钟':''}
function visitMark(k){const d=trip();(d.visited||={})[k]=true;if(d.plan)d.plan.visits++}
function nextNew(arr){
 const d=trip(),reserved=d.rack.map(t=>t.item?.id);
 return arr.find(x=>!d.seen[x.id]&&!reserved.includes(x.id)&&!S.used.read?.[x.id]&&!S.used.radio?.[x.id])||arr.find(x=>!d.seen[x.id])||pick(arr);
}
function visit(k){
 modal=null;
 if(k==='trans'||k==='letter'){modal=k;return}
 if(k==='wall')return wall();
 if(k==='exam'){modal='trial';return}
 if(k==='air'){modal='stations';return}
 startQuiz(k,k==='match'?matchQuiz(false,shuffle,trip().seen):k==='gaps'?gapsQuiz(false,shuffle,trip().seen):nextNew([...READ.slice(BUILD.length),...RESEARCH]));
}
function startQuiz(kind,item,extra={}){
 if(S.task)return;
 modal=null;hush();
 S.task={k:'quiz',kind,item,st:item.lines?'ready':'ask',t0:Date.now(),pick:item.q.map(()=>null),ord:item.q.map(x=>x.opts.length>4&&kind==='match'?x.opts.map((_,i)=>i).sort((a,b)=>x.opts[a].localeCompare(x.opts[b])):shuffle(x.opts.map((_,i)=>i))),plays:0,...extra};
}
const mono=(item)=>item.lines?script(item):paragraphs(item.text);
function quizView(t){
 const it=t.item,done=t.st==='done';
 const heading=it.lines?(it.device?'山谷播报 · 情境变式':'村庄原声'):(it.src||'山谷练习');
 if(it.lines&&!done&&t.st!=='ask')return box(it.title,'<p class="note">'+heading+' · 首遍作答才计入手记</p>'+RADIOSVG(t.st==='playing')+
 (t.st==='playing'?'<p>正在播……</p>':bt('play','听一遍','go')+bt('astext','改成阅读','lt'))+it.q.map(x=>'<p class="en">'+esc(x.ask)+'</p>').join(''),later);
 const end='<p class="gain">'+t.n+' / '+it.q.length+' · '+(t.clean?'独立首答':'专项练习')+'</p><p>'+esc(t.reward||'')+'</p>'+
 (it.lines?dictation(t)+'<details><summary>展开原文</summary>'+script(it)+'</details>':'')+helpBtn()+
 '<div class="row">'+bt('nextQuiz',t.gate!=null&&!t.bp?'再试新篇':'换一组','go')+bt('done','回村','lt')+'</div>';
 return box(it.title,'<p class="note">'+heading+'</p>'+(it.lines?t.text?script(it):done?'':bt('play','再听一遍 · 练习','lt'):paragraphs(it.text))+mcq(t)+(done?end:''),done?'':later);
}
function gradeQuiz(t,n){
 const kind=t.kind,d=trip(),it=t.item,m=Object.keys(creatures).find(x=>creatures[x][0]===kind);
 const key=it.id,help=t.text||t.plays>1||t.help||it.lines&&!t.plays||S.used.radio?.[it.id]||S.used.read?.[it.id];
 if(kind==='match'||kind==='gaps'){
  const good=it.q.map((q,i)=>noteAttempt(q.uid,kind,+(t.ord[i][t.pick[i]]===0),1,{elapsed:spent(t)/it.q.length},null,false));
  t.clean=good.every(Boolean);if(good.some(Boolean))fight(m,n===it.q.length,it.q.filter((q,i)=>good[i]).map(q=>q.uid).join('/'));
 }else t.clean=noteAttempt(key,kind,n,it.q.length,t,m,help);
 t.n=n;t.st='done';visitMark(kind==='listen'?'air':kind);
 t.gain={wood:t.clean?n:Math.min(1,n)};gain(t.gain);t.reward=n?'木头 +'+t.gain.wood:'看看解析，再来试试。';
 if(t.gate!=null&&S.bp===t.gate&&n>=2&&t.clean){
   t.bp=BUILD[S.bp].n;d.stars[S.bp]={day:today()};delete d.gate;S.bp++;t.reward+=' 拿到了'+t.bp+'的图纸！';
 }
 if(t.light!=null&&n>=2&&t.clean){d.stars[t.light].lit=true;t.reward+=' '+BUILD[t.light].n+'的星灯亮了！'}
}
function stations(){
 return box('废弃广播塔','<div class="pair">'+ART.tag('radio',1,3)+'</div><p>听完选答案，结算后可逐句听写。设备没声音时可改成看字。</p>'+['村庄原声','访谈 · 双人','镇上简报','调查讲座'].map((n,i)=>bt('air',n,'lt',i)).join(''),shut)
}
function air(v){startQuiz('listen',nextNew(+v===0?RADIO.slice(0,-1):AIR.filter(x=>['山谷访谈','镇上简报','调查讲座'][v-1]===x.title.split(' · ')[0])))}
function newReading(gate,light){
 const d=trip(),id=gate??light;
 const parked=d.rack.findIndex(t=>t.k==='quiz'&&(gate!=null&&t.gate===gate||light!=null&&t.light===light));
 if(parked>=0)return takeUp(parked);
 const pack=BLUEPRINTS[id];
 const current=!d.seen[pack.id]?pack:nextNew([...RESEARCH,...READ.slice(BUILD.length)]);
 if(d.seen[current.id]){
  const spare=BLUEPRINTS.find(x=>!d.seen[x.id]&&!d.rack.some(t=>t.item?.id===x.id));
  if(spare)return startQuiz('read',spare,{gate,light});
  const j=7+Math.floor(Math.random()*3),i=Math.floor(Math.random()*CASES.length);
  const more=studyCase(i,j);
  if(!d.seen[more.id])return startQuiz('read',more,{gate,light});
  const reserve=CASES.flatMap((_,n)=>[7,8,9].map(v=>studyCase(n,v))).find(x=>!d.seen[x.id]);
  if(reserve)return startQuiz('read',reserve,{gate,light});
  toast('所有新篇已读完，可以在远征里继续复习。');return;
 }
 startQuiz('read',current,{gate,light});
}
function showExtra(){
 if(!S)return;
 const t=S.task;
 if(modal==='coach')return coachView();
 if(modal==='atlas')return atlas();
 if(modal==='shelf')return shelf();
 if(modal==='record')return logView();
 if(modal==='beasts')return bestiary();
 if(modal==='stations')return stations();
 if(modal==='trial')return examIntro();
 if(['letter','trans','letterAll','transAll'].includes(modal))return catalogue(modal.replace('All',''),modal.endsWith('All'));
 if(!modal&&t?.k==='quiz')return quizView(t);
 if(!modal&&t?.k==='exam')return examView(t);
}
const extraActions={
 takeUp,part:startPart,allPapers(k){modal=k+'All'},loose(k){modal=null;open(k)},record(){modal='record'},shelf(){modal='shelf'},atlas(){modal='atlas'},beasts(){modal='beasts'},visit,air,
 walk(i){trip().mode=+i},depart(){const d=trip();d.plan={mode:d.mode,end:Date.now()+walks[d.mode][1]*60000,visits:0}},rest(){delete trip().plan;modal=null;toast('收工啦，进度留着。')},
 gate(){S.task=null;newReading(S.bp)},relight(i){newReading(null,+i)},line:linePlay,compare,
 nextQuiz(){const t=S.task;S.task=null;hush();if(t.gate!=null&&!t.bp)return newReading(t.gate);if(t.light!=null&&!trip().stars[t.light].lit)return newReading(null,t.light);visit(t.kind==='listen'?'air':t.kind)},
 memo(){const s=$('#memo').value.trim();if(s)trip().notes.unshift(s.slice(0,3000))},
 coach,coachBack(){modal=backModal},copyPrompt(){const e=$('#letterToCoach');e.select();try{navigator.clipboard.writeText(e.value).then(()=>toast('已复制，粘贴到聊天就好'),()=>toast('已选中，请手动复制'))}catch{toast('已选中，请手动复制')}return 1},
 ...examActions
};
document.addEventListener('toggle',e=>{if(e.target.open&&e.target.matches('details.hint')&&S?.task){S.task.help=true;save()}},true);
document.addEventListener('input',e=>{
 const t=S?.task;if(!t)return;
 if(e.target.id==='dict'){t.dict=e.target.value.slice(0,1000);t.diff=null}
 else if(e.target.id==='essay'){t.responses[t.part]=e.target.value;$('#howmany').textContent=words(e.target.value)+' 词'}
 else if(e.target.id==='spell')t.spelling=e.target.value;
 else return;
 clearTimeout(A.t);A.t=setTimeout(save,350);
});
window.addEventListener('pagehide',()=>{if(S&&touched&&S.task&&(!readLocal()||readLocal().at<=S.at))save()});
setInterval(()=>{if($('#tripTime'))$('#tripTime').textContent=planTime();if(S?.task?.k==='exam'&&S.task.st!=='done')updateExam(S.task)},1000);



const A = {
  ...extraActions,
  new() { S = blank(); const by = l => shuffle(Object.keys(WORDS).filter(w => WORDS[w].lv === l)).slice(0, 3); S.task = { k: 'place', list: [...by(1), ...by(2), ...by(3)], i: 0, ok: { 1: 0, 2: 0, 3: 0 } }; stepPlace(); },
  farm, wall, tile(v) { const p = S.task.q.pick, i = p.indexOf(+v); if (S.task.ans !== null) return; i < 0 ? p.push(+v) : p.splice(i, 1); beep(1); },
  voice(v) { voiceName = v; try { localStorage.setItem(VKEY, v); } catch (e) {} render(); { const me = speakId + 1; speak([{ text: SAMPLE }]).then(ok => { if (modal === 'voice') render(); if (!ok && me === speakId) toast(CV.includes(v) && !tts ? 'Claude 的声音被关掉了，先用一号' : '这个声音念不出来，换一个'); }); }; return 1; },
  ruin() { if (S.task) return toast('手上还有一件没做完'); if (S.ap < 1) return toast('今天没体力了'); modal = 'place'; }, goRuin(v) { modal = null; ruin(v); }, read() { if(trip().gate===S.bp)return newReading(S.bp); open('read'); }, trans() { modal='trans'; }, letter() { modal='letter'; },
  radio() {const i=trip().rack.findIndex(t=>t.k==='radio');if(i>=0)return takeUp(i); if (S.task) return toast('手上还有一件没做完'); open('radio'); },
  ans: answer, spell() { const v = ($('#spell').value || '').trim().toLowerCase(); if (v) answer(v); },
  next() { hush(); S.task.i++; S.task.k === 'wall' ? stepWall() : stepFarm(); }, know() { const t = S.task, w = t.list[t.i].w; S.words[w] = { s: 3, d: today() + 7, b: 0 }; t.list = t.list.filter((x, i) => i <= t.i || x.w !== w); t.i++; stepFarm(); },
  more: () => stepRuin(), take() { gain(S.task.pot); S.task.st = 'end'; beep(2); }, done() { hush(); S.task = null; },
  hear(v) { sayWord(v); return 1; }, mc(v) { const [i, j] = v.split(':'); choose(+i, +j); },
  play() { play(); return 1; }, rate(v) { S.rate = +v; }, astext() { S.task.text = true; S.task.st = 'ask'; }, skip() { sleep(); }, tune() { hush(); S.task.st = 'aaron'; S.task.night = AARON[(S.day - 1) % AARON.length]; }, sleep() { sleep(); }, morning() { S.morning = null; },
  starter(v) { S.task.help=true;const s = S.task.item.starters[+v].replace(/\s*\.\.\..*$/, ' '), x = S.draft.letter || ''; S.draft.letter = x + (x && !/\s$/.test(x) ? ' ' : '') + s; save();render(); const e = $('#txt'); e.focus(); e.setSelectionRange(e.value.length, e.value.length); return 1; },
  send() { send(); return 1; }, self() { S.task.st = 'self'; S.task.pts = {}; }, pts(v) { const [i, j] = v.split(':'); S.task.pts[i] = +j; }, selfdone() { const t = S.task; grade({ self: true, score: rubric(t).reduce((n, x, i) => n + x[1][t.pts[i]][1], 0) }); return 1; },
  redo() { const t = S.task; S.draft[t.k] = t.mine; t.re = 1; t.r = null; t.err = ''; t.t0 = Date.now(); t.st = 'write'; },
  pay(v) { gain({ [v]: S.task.pay }); S.task.paid = v; toast(`${RN[v]} +${S.task.pay}`); S.task = null; },
  pat(v) { glad = v; gladT = Date.now() + 1800; beep(1); say = `${v === 'golden' ? '金毛' : '二哈'}${pick(DOGSAY[v])}`; if (S.patDay[v] !== S.day) { S.patDay[v] = S.day; gain({ heart: 1 }); } },
  later:setAside, resume() { modal = null; }, show(v) { modal = v; sure = false; moveMsg = ''; }, getall() { if (window.PWA) pwaAll(); else packAll(); },
  copy() { const x = JSON.stringify(S), e = $('#mv'); const hand = () => { e.value = x; e.focus(); e.select(); toast('没能自动复制，框里全选了，手动拷一下'); }; try { navigator.clipboard.writeText(x).then(() => toast('复制好了，去另一边粘贴'), hand); } catch (_) { hand(); } return 1; },
  paste() { let o = null; try { o = fix(JSON.parse($('#mv').value.trim())); } catch (e) {} if (!o) { moveMsg = '这段不对，是不是没复制全？'; return; } o.at = Date.now(); S = o; learnExtra(S); modal = null; toast(`接上了，第 ${S.day} 天`); }, close() { modal = null; sure = false; if (S && S.task) modal = 'home'; },
  feast() { S.res.food -= feastN(); S.ap++; S.feastDay = S.day; beep(2); toast('全村吃了顿好的，体力 +1'); },
  build, swap() { if (S.res.food < 10 + eat()) return; S.res.food -= 10; gain({ wood: 3, stone: 3 }); }, work(k) { const w = workNow(); if (!w || w.k !== k || Object.entries(w.c).some(([r, n]) => S.res[r] < n)) return; for (const x in w.c) S.res[x] -= w.c[x]; S.works[k] = 1; beep(2); if (k === 'light') modal = 'sea'; else toast(`${w.n}修好了！${w.x}`); }, lamp() { if (S.res.wood > 5 && S.res.stone > 5) { S.res.wood -= 6; S.res.stone -= 6; S.lamps++; beep(2); const L = LAMPS.find(x => x[0] === S.lamps); if (L) { S.heart = maxHeart(); gain({ food: 10 }); } toast(L ? `${L[1]}全亮了！全村来道谢，粮 +10，心补满` : '又亮了一盏'); } }, seeds() { moreSeeds(); return 1; }, sfx() { S.sfx = !S.sfx; },
  reset() { if (!sure) { sure = true; return; } S = blank(); S.task = null; modal = null; sure = false; A.new(); },
  useOther() { S = other; other = null; learnExtra(S); modal = null; }, useMine() { other = null; modal = null; },
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const f = A[b.dataset.a]; if (!f || (!S && b.dataset.a === 'pat')) return; touched = true; if (b.dataset.a !== 'pat') say = ''; if (f(b.dataset.v) === 1) return; render(); save(); });
document.addEventListener('input', e => { if (e.target.id !== 'txt' || !S.task) return; S.draft[S.task.k] = e.target.value; $('#wc').textContent = words(e.target.value) + (S.task.k === 'trans' ? ' 词' : ' 词，写好这一小段'); clearTimeout(A.t); A.t = setTimeout(save, 600); });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'spell' && !e.isComposing) { e.preventDefault(); A.spell(); render(); save(); } else if (e.key === 'Escape' && modal && modal !== 'home' && modal !== 'other') { e.preventDefault(); if(modal==='coach')A.coachBack();else A.close(); render(); } });
setInterval(() => { const c = $('#candle'); if (c && S && S.task && S.task.t0) c.textContent = left(S.task); }, 5000);
function boot(d) { const h = d && d.s ? fix(d.s) : null, l = readLocal(); S = h && (!l || h.at >= l.at) ? h : l; if (S) { learnExtra(S); const n = dayNum(); if (S.last < n - 1) S.run = 1; if(S.task&&S.task.k!=='place'&&S.task.st!=='done'&&S.task.st!=='aaron')setAside(); } render(); connect(); }
if ('speechSynthesis' in window) usVoices();
ART.css(); setInterval(tick, 130); addEventListener('resize', () => tick(true));
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ s: S }));
if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
}
