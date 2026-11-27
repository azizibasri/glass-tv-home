/* Talk & Play — core: saved state, languages, speech, sounds, navigation, shared widgets. */
'use strict';

const TP = (window.TP = window.TP || {});
const $app = document.getElementById('app');
const $ = (sel, root) => (root || document).querySelector(sel);
const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------------- saved state (stays on this device) ---------------- */
const STORE_KEY = 'talkandplay.v1';
const DEFAULT_STATE = () => ({
  setup: false, consent: false,
  child: { name: '', age: '3-4', profile: 'few' },
  settings: { lang: 'both', ui: 'en', slow: true, effects: true, celebrate: true, reduced: false, unlockAll: false, calm: false, voiceStyle: 'teacher', voiceEn: '', voiceMs: '' },
  progress: {}, // level -> { stars, done, plays, first, last }
  log: [],      // { t, lv, k: kind, m: method, w: word }
  aac: {},      // word -> count
  notes: [],    // { t, method, context, text }
  custom: [],   // { id, e, en, ms }
  companion: 'toto',
});
let S = loadState();
function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const d = DEFAULT_STATE(), s = JSON.parse(raw);
      return Object.assign(d, s, { settings: Object.assign(d.settings, s.settings || {}), child: Object.assign(d.child, s.child || {}) });
    }
  } catch (e) { /* storage blocked: start fresh */ }
  return DEFAULT_STATE();
}
function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } }
function registerCustomWords() { for (const c of S.custom) VOCAB[c.id] = { id: c.id, e: c.e, en: c.en, ms: c.ms, snd: null }; }
registerCustomWords();

function logEvent(kind, method, word, lv) {
  S.log.push({ t: Date.now(), lv: lv || (LV ? LV.n : 0), k: kind, m: method || '', w: word || '' });
  if (S.log.length > 2500) S.log.splice(0, S.log.length - 2500);
  save();
}

/* ---------------- languages ---------------- */
const UI = () => S.settings.ui === 'ms' ? 'ms' : 'en';
const OTHER = (l) => l === 'en' ? 'ms' : 'en';
/** Languages spoken / shown for learning content, primary first. */
function langs() {
  const l = S.settings.lang;
  if (l === 'en' || l === 'ms') return [l];
  return [UI(), OTHER(UI())];
}
const tx = (o) => (o && (o[UI()] || o.en)) || '';
const U = {
  play: { en: 'Play', ms: 'Main' }, cont: { en: 'Continue', ms: 'Sambung' }, talk: { en: 'Talk', ms: 'Cakap' },
  stickers: { en: 'My Stickers', ms: 'Pelekat Saya' }, grownups: { en: 'Grown-ups', ms: 'Ibu Bapa' },
  map: { en: 'World Map', ms: 'Peta Dunia' }, level: { en: 'Level', ms: 'Tahap' }, next: { en: 'Next', ms: 'Seterusnya' },
  back: { en: 'Back', ms: 'Kembali' }, locked: { en: 'Locked', ms: 'Berkunci' },
  hello: { en: "Hello! Let's play & communicate!", ms: 'Helo! Jom main & berkomunikasi!' },
  board: { en: 'Talk Board', ms: 'Papan Cakap' }, core: { en: 'Core words', ms: 'Kata utama' }, morew: { en: 'More words', ms: 'Lagi perkataan' },
  mine: { en: 'My words', ms: 'Kata saya' }, tapwords: { en: 'Tap pictures to make a message', ms: 'Tekan gambar untuk buat mesej' },
  pause: { en: 'Paused', ms: 'Berhenti seketika' }, resume: { en: 'Keep playing', ms: 'Terus main' },
  takebreak: { en: 'Take a break', ms: 'Rehat dulu' }, exit: { en: 'Back to map', ms: 'Kembali ke peta' },
  ready: { en: "I'm ready", ms: 'Saya sedia' }, replay: { en: 'Play again', ms: 'Main lagi' },
  newsticker: { en: 'New sticker!', ms: 'Pelekat baru!' }, forgrown: { en: 'For grown-ups: try this at home', ms: 'Untuk ibu bapa: cuba di rumah' },
  nextlevel: { en: 'Next level', ms: 'Tahap seterusnya' }, hold: { en: 'Grown-ups: press and hold for 3 seconds', ms: 'Ibu bapa: tekan dan tahan selama 3 saat' },
  wedid: { en: 'We did it!', ms: 'Kami buat!' }, hear: { en: 'Hear it', ms: 'Dengar' }, pointed: { en: 'Tapped / pointed', ms: 'Tunjuk' },
  said: { en: 'Said it', ms: 'Sebut' }, signed: { en: 'Signed it', ms: 'Isyarat' }, yourturn: { en: 'Your turn!', ms: 'Giliran awak!' },
};
const u = (k) => tx(U[k]);

/** Label HTML for a word: primary language, the other one small underneath when bilingual. */
function labelHTML(id) {
  const v = VOCAB[id]; if (!v) return esc(id);
  const L = langs();
  return esc(v[L[0]]) + (L[1] && v[L[1]] !== v[L[0]] ? `<small>${esc(v[L[1]])}</small>` : '');
}
function pairHTML(p) {
  const L = langs();
  return esc(p[L[0]]) + (L[1] && p[L[1]] && p[L[1]] !== p[L[0]] ? `<small>${esc(p[L[1]])}</small>` : '');
}
/** The picture for a word: the clay figure when there is one, else the emoji. */
function pic(id) {
  const v = VOCAB[id]; if (!v) return '';
  return SPRITES.has(id) ? `<img class="pic" src="img/${id}.webp" alt="" draggable="false">` : esc(v.e);
}
const W = (id) => ({ en: VOCAB[id].en, ms: VOCAB[id].ms });
const KEEP_CASE = new Set(['mama', 'papa', 'toto', 'tv']);
const lw = (id, l) => KEEP_CASE.has(id) || VOCAB[id].en === 'TV' ? VOCAB[id][l] : VOCAB[id][l].toLowerCase();
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const NAMES = { toto: 'Toto', mimi: 'Mimi', bobo: 'Bobo', kiki: 'Kiki', lala: 'Lala' };
function childName() { return S.child.name || (UI() === 'ms' ? 'Adik' : 'Buddy'); }

/* ---------------- speech ---------------- */
const pendingSpeech = {};
let speechSeq = 0;
TP.onSpeechDone = (id) => { const f = pendingSpeech[id]; if (f) f(); };
TP.onTtsReady = () => { applyVoices(); };
const teacher = () => S.settings.voiceStyle !== 'natural';
/** Friendly teacher style: a little slower and higher, like a warm preschool teacher. */
function rate() { return teacher() ? (S.settings.slow ? 0.76 : 0.88) : (S.settings.slow ? 0.85 : 1.0); }
function pitch() { return teacher() ? 1.22 : 1.04; }
function applyVoices() {
  try { if (window.Native && window.Native.setVoice) { window.Native.setVoice('en', S.settings.voiceEn || ''); window.Native.setVoice('ms', S.settings.voiceMs || ''); } } catch (e) { /* ignore */ }
}
applyVoices();
function speakRaw(text, lang, flush, pt) {
  return new Promise((resolve) => {
    if (!text) return resolve();
    const id = 'u' + (++speechSeq);
    const guess = Math.min(12000, 700 + text.length * 80 / rate());
    const timer = setTimeout(done, guess + 2500);
    function done() { clearTimeout(timer); delete pendingSpeech[id]; resolve(); }
    pendingSpeech[id] = done;
    try {
      if (window.Native) {
        if (window.Native.speakP) window.Native.speakP(text, lang, rate(), pt || pitch(), !!flush, id);
        else window.Native.speak(text, lang, rate(), !!flush, id);
        return;
      }
      if (window.speechSynthesis && window.SpeechSynthesisUtterance) {
        if (flush) speechSynthesis.cancel();
        const ut = new SpeechSynthesisUtterance(text);
        ut.lang = lang === 'ms' ? 'ms-MY' : 'en-US'; ut.rate = rate(); ut.pitch = pt || pitch();
        ut.onend = done; ut.onerror = done;
        speechSynthesis.speak(ut);
        return;
      }
    } catch (e) { /* fall through to the timer */ }
    clearTimeout(timer); setTimeout(done, Math.min(2500, guess));
  });
}
function stopSpeech() {
  try { if (window.Native) window.Native.stop(); else if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { /* ignore */ }
  for (const k of Object.keys(pendingSpeech)) pendingSpeech[k]();
}
/** Say a {en, ms} pair in the chosen language(s). Shows it as the caption too. */
let captionEl = null;
async function say(p, opts) {
  opts = opts || {};
  if (typeof p === 'string') p = { en: p, ms: p };
  if (!opts.noCaption) setCaption(p);
  const L = opts.only ? [opts.only] : langs();
  let first = opts.queue ? false : true;
  for (const l of L) {
    if (p[l]) { await speakRaw(p[l], l, first, opts.pitch); first = false; }
    if (opts.firstOnly) break;
  }
}
function sayWord(id, opts) { const v = VOCAB[id]; return say({ en: v.en, ms: v.ms }, opts); }
function setCaption(p) {
  if (!captionEl || !document.body.contains(captionEl)) return;
  captionEl.innerHTML = pairHTML(p);
}

/* ---------------- sounds (gentle only: no buzzers, no failure sounds) ---------------- */
let AC = null;
function audio() {
  try {
    if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
  } catch (e) { return null; }
  return AC;
}
function tone(f, dur, type, when, vol, slide) {
  const a = audio(); if (!a) return;
  const t = a.currentTime + (when || 0);
  const o = a.createOscillator(), g = a.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
}
const SFX = {
  on: () => S.settings.effects,
  tap() { if (this.on()) tone(740, 0.07, 'sine', 0, 0.06); },
  pop() { if (this.on()) tone(520, 0.12, 'sine', 0, 0.12, 1200); },
  chime() { if (this.on()) [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35, 'triangle', i * 0.09, 0.09)); },
  soft() { if (this.on()) tone(392, 0.18, 'sine', 0, 0.05, 440); },
  whoosh() { if (this.on()) tone(300, 0.3, 'sine', 0, 0.05, 900); },
  fanfare() { if (this.on()) [523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, 0.28, 'triangle', i * 0.13, 0.08)); },
};
/** Instruments for the Musical Garden: they are the content, so they play even with effects off. */
const INSTR = {
  drum() { [0, 0.25, 0.5, 0.62].forEach((w) => tone(120, 0.22, 'triangle', w, 0.35, 50)); },
  bell() { [1318, 1568, 1318].forEach((f, i) => { tone(f, 0.9, 'sine', i * 0.32, 0.12); tone(f * 2.01, 0.5, 'sine', i * 0.32, 0.03); }); },
  piano() { [523, 659, 784, 1047, 784].forEach((f, i) => tone(f, 0.45, 'triangle', i * 0.2, 0.13)); },
  guitar() { [196, 247, 294, 392].forEach((f, i) => tone(f, 0.8, 'sawtooth', i * 0.06, 0.05)); },
  trumpet() { [523, 523, 659, 784].forEach((f, i) => tone(f, 0.24, 'square', i * 0.2, 0.05)); },
};

/* ---------------- navigation ---------------- */
let current = { name: null, arg: null };
const SCREENS = {};
let LV = null; // the running level, see level.js
function go(name, arg) {
  stopSpeech();
  closeOverlay();
  if (LV && name !== 'level') { LV.tok++; LV = null; }
  current = { name, arg };
  document.documentElement.classList.toggle('reduced', !!S.settings.reduced);
  document.documentElement.classList.toggle('calm', !!S.settings.calm);
  captionEl = null;
  SCREENS[name](arg);
}
TP.go = go;
/** Android back button. Returns true when handled. */
TP.back = function () {
  if ($('.overlay')) { closeOverlay(); return true; }
  switch (current.name) {
    case 'level': go('world', LEVELS_WORLD(LV ? LV.n : 1)); return true;
    case 'world': go('map'); return true;
    case 'map': case 'album': case 'parent': go('home'); return true;
    case 'setup': if (setupBack()) return true; return false;
    default: return false;
  }
};
const LEVELS_WORLD = (n) => Math.ceil(n / 10);

/* ---------------- progress helpers ---------------- */
const prog = (n) => S.progress[n];
const isDone = (n) => !!(S.progress[n] && S.progress[n].done);
const isUnlocked = (n) => n === 1 || S.settings.unlockAll || !!S.progress[n - 1] || !!S.progress[n];
function nextLevel() { for (let n = 1; n <= 100; n++) if (!isDone(n)) return n; return 100; }
function worldStars(w) { let s = 0; for (let n = (w - 1) * 10 + 1; n <= w * 10; n++) s += (S.progress[n] && S.progress[n].stars) || 0; return s; }
function totalStars() { return Object.values(S.progress).reduce((a, p) => a + (p.stars || 0), 0); }
function doneCount() { return Object.values(S.progress).filter((p) => p.done).length; }

/* ---------------- shared widgets ---------------- */
function screen(cls, html) {
  $app.innerHTML = `<div class="screen ${cls}">${html}</div>`;
  return $app.firstElementChild;
}
function cardHTML(id, opts) {
  opts = opts || {};
  const v = VOCAB[id];
  const st = (opts.bg ? `--card-bg:${opts.bg};` : '') + (opts.lb ? `--card-lb:${opts.lb};` : '');
  return `<button class="card ${opts.cls || ''}" data-id="${id}" ${opts.v ? `data-v="${opts.v}"` : ''} style="${st}">
    ${opts.inner != null ? opts.inner : `<span class="em">${id === 'toto' ? charSVG('toto') : pic(id)}</span>`}
    ${opts.nolabel ? '' : `<span class="lb">${opts.label != null ? opts.label : labelHTML(id)}</span>`}
    ${opts.cover ? `<span class="cover">${opts.cover}</span>` : ''}
  </button>`;
}
function toast(msg) {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
  $app.appendChild(t); setTimeout(() => t.remove(), 2400);
}
function confetti(n) {
  if (!S.settings.celebrate || S.settings.reduced) return;
  const box = document.createElement('div'); box.className = 'confetti';
  const colors = ['#FFC94A', '#F27BA6', '#5DBB63', '#6CC4F5', '#A88BF0', '#F4A24C'];
  for (let i = 0; i < (n || 60); i++) {
    const c = document.createElement('i');
    c.style.left = Math.random() * 100 + '%';
    c.style.background = colors[i % colors.length];
    c.style.animationDuration = (2 + Math.random() * 2.2) + 's';
    c.style.animationDelay = Math.random() * 0.6 + 's';
    box.appendChild(c);
  }
  $app.firstElementChild.appendChild(box);
  setTimeout(() => box.remove(), 5200);
}
function overlay(html, cls) {
  closeOverlay();
  const o = document.createElement('div');
  o.className = 'overlay';
  o.innerHTML = `<div class="sheet ${cls || ''}">${html}</div>`;
  $app.firstElementChild.appendChild(o);
  o.addEventListener('click', (e) => { if (e.target === o && !(cls || '').includes('nodismiss')) closeOverlay(); });
  return o;
}
let overlayCloseHook = null;
function closeOverlay() {
  const o = $('.overlay'); if (o) o.remove();
  if (overlayCloseHook) { const f = overlayCloseHook; overlayCloseHook = null; f(); }
}
function skyHTML() {
  return `<div class="sky"></div>${starsHTML()}<div class="sun"></div>${cloudSVG('c1')}${cloudSVG('c2')}${cloudSVG('c3')}`;
}
/** Twinkling stars and gold sparkles for the magical night sky. */
function starsHTML() {
  const sp = [[6, 12], [18, 30], [33, 8], [47, 22], [62, 6], [74, 26], [88, 14], [95, 34], [12, 44], [56, 38]];
  return `<div class="stars-bg"></div>${sp.map(([x, y], i) => `<span class="sparkle" style="left:${x}%;top:${y}%;animation-delay:${-i * 0.37}s;font-size:${0.8 + (i % 3) * 0.45}rem">✦</span>`).join('')}`;
}
function hillsSVG() {
  return `<svg viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 120 C 150 40, 300 60, 420 110 C 560 170, 700 40, 860 70 C 930 82, 970 100, 1000 110 L1000 300 L0 300Z" fill="#7BE06A"/>
    <path d="M0 190 C 180 120, 320 170, 520 150 C 700 130, 820 190, 1000 160 L1000 300 L0 300Z" fill="#3FCB58"/>
    <path d="M0 250 C 200 215, 420 240, 600 228 C 780 216, 900 245, 1000 236 L1000 300 L0 300Z" fill="#22AE48"/>
  </svg>`;
}
function aacFab() { return `<button class="aac-fab" data-act="aac"><b>💬</b>${u('talk')}</button>`; }

/* Parent gate: press and hold, so children don't wander into settings. */
function parentGate(then) {
  const o = overlay(`<h2>🔒 ${esc(u('grownups'))}</h2><p style="font-size:1.2rem">${esc(u('hold'))}</p>
    <div class="hold"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="45"/></svg>✋</div>
    <button class="btn white small" data-x>${esc(u('back'))}</button>`, 'gate');
  const h = $('.hold', o); let tm = null;
  const start = (e) => { e.preventDefault(); h.classList.add('holding'); tm = setTimeout(() => { closeOverlay(); then(); }, 3000); };
  const stop = () => { h.classList.remove('holding'); clearTimeout(tm); };
  h.addEventListener('pointerdown', start);
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => h.addEventListener(ev, stop));
  $('[data-x]', o).onclick = closeOverlay;
}
