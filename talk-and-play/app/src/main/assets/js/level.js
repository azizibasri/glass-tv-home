/* Talk & Play — the level player. Every level: welcome, listen, explore, communicate, play, celebrate, parent activity. */
'use strict';

let TOKSEQ = 1;
const STEPS = ['welcome', 'listen', 'explore', 'communicate', 'play', 'celebrate', 'parent'];

function startLevel(n) {
  n = Math.max(1, Math.min(100, n));
  const lvl = LEVELS[n - 1], world = WORLDS[LEVELS_WORLD(n) - 1];
  go('level', n);
  LV = { n, lvl, world, step: 0, tok: ++TOKSEQ, got: { explore: 0, communicate: 0, play: 0 }, host: world.host, onAAC: null, replay: null };
  const pr = S.progress[n] || (S.progress[n] = { stars: 0, done: false, plays: 0, first: Date.now() });
  pr.plays++; pr.last = Date.now(); save();
  logEvent('open', '', lvl.w[0], n);
  runStep();
}

SCREENS.level = function (n) {
  const lvl = LEVELS[n - 1], w = WORLDS[LEVELS_WORLD(n) - 1];
  screen('level', `<div class="ground"></div>${cloudSVG('c1')}${cloudSVG('c2')}
    <div class="topbar"><button class="round" data-act="exit">✖</button>
      <span class="title">${esc(UI() === 'ms' ? lvl.tm : lvl.t)}<small>${esc(u('level'))} ${n} · ${esc(tx(w))}</small></span>
      <span class="stepdots"></span><span class="spacer"></span>
      <button class="round teal" data-act="replay" aria-label="replay">🔊</button>
      <button class="round" data-act="pause" aria-label="pause">⏸</button>
      <button class="round" data-act="skip" aria-label="skip">⏭</button></div>
    <div class="stage"></div>
    <div class="host anim-bob"><div class="bubble-say" id="cap"></div>${charSVG(w.host)}</div>
    <div class="nextwrap"></div>
    ${aacFab()}`);
  const root = $app.firstElementChild;
  root.style.setProperty('--w-sky1', w.sky[0]); root.style.setProperty('--w-sky2', w.sky[1]); root.style.setProperty('--w-land', w.land);
  captionEl = $('#cap');
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]'); if (!b || !LV) return;
    const a = b.dataset.act;
    if (a === 'aac') { SFX.tap(); openAAC(); }
    else if (a === 'exit') { SFX.tap(); go('world', LV.world.n); }
    else if (a === 'replay') { SFX.tap(); if (LV.replay) LV.replay(); }
    else if (a === 'pause') { SFX.tap(); pauseMenu(); }
    else if (a === 'skip') { SFX.tap(); nextStep(); }
    else if (a === 'next') { SFX.tap(); nextStep(); }
  });
};

/* ---------- step plumbing ---------- */
const stage = () => $('.stage');
const alive = (tok) => LV && LV.tok === tok;
function hostAnim(cls, ms) {
  const h = $('.host'); if (!h) return;
  h.className = 'host ' + (cls || 'anim-bob');
  if (ms) setTimeout(() => { if (h.isConnected) h.className = 'host anim-bob'; }, ms);
}
function hostMood(mood) {
  const h = $('.host'); if (!h || !LV) return;
  const svg = $('svg', h); if (svg) svg.outerHTML = charSVG(LV.host, mood);
}
function showNext(label) {
  const w = $('.nextwrap'); if (!w) return;
  w.innerHTML = `<button class="btn green big next-btn pop" data-act="next">${label ? esc(label) + ' ' : ''}▶</button>`;
}
function hideNext() { const w = $('.nextwrap'); if (w) w.innerHTML = ''; }
function nextStep() {
  if (!LV) return;
  if (LV.step >= STEPS.length - 1) { finishToMap(); return; }
  LV.step++; runStep();
}
function finishToMap() { const n = LV.n; go('world', LEVELS_WORLD(n)); }
function runStep() {
  if (!LV) return;
  LV.tok = ++TOKSEQ; LV.onAAC = null; LV.replay = null;
  stopSpeech(); hideNext(); hostAnim('anim-bob'); hostMood('happy');
  $('.stepdots').innerHTML = STEPS.map((s, i) => `<i class="${i < LV.step ? 'done' : i === LV.step ? 'on' : ''}"></i>`).join('');
  stage().innerHTML = '';
  $$('.confetti, .bubbles').forEach((x) => x.remove());
  const sc = $('.scene-emoji'); if (sc) sc.remove();
  if (LV.lvl.o.scene && !/^[a-z]+$/.test(LV.lvl.o.scene)) $('.screen').insertAdjacentHTML('afterbegin', `<span class="scene-emoji">${LV.lvl.o.scene}</span>`);
  STEP_FN[STEPS[LV.step]](LV.tok);
}
function pauseMenu() {
  stopSpeech();
  const o = overlay(`<h2>⏸ ${esc(u('pause'))}</h2>
    <button class="btn green" data-p="resume">▶ ${esc(u('resume'))}</button>
    <button class="btn purple" data-p="break">🛋️ ${esc(u('takebreak'))}</button>
    <button class="btn white" data-p="exit">🗺️ ${esc(u('exit'))}</button>`, 'pause-sheet');
  o.addEventListener('click', (e) => {
    const b = e.target.closest('[data-p]'); if (!b) return;
    const p = b.dataset.p;
    if (p === 'resume') closeOverlay();
    else if (p === 'exit') go('world', LV.world.n);
    else breakTime();
  });
}
/** A calm break screen: slow breathing bubble, sleeping friend, no timer. */
function breakTime() {
  logEvent('break', '', 'break');
  const o = overlay(`<div style="text-align:center"><div style="width:14rem;margin:0 auto" class="anim-sleep">${charSVG(LV ? LV.host : 'toto', 'sleep')}</div>
    <div style="width:8rem;height:8rem;margin:1rem auto;border-radius:50%;background:radial-gradient(#E3F4FF,#9AD7F0);animation:breathe 5s ease-in-out infinite"></div>
    <p style="font-size:1.4rem;font-weight:800">${pairHTML({ en: 'Breathe in… and out…', ms: 'Tarik nafas… hembus…' })}</p>
    <button class="btn green" data-ready>😊 ${esc(u('ready'))}</button></div>`, 'pause-sheet nodismiss');
  say({ en: "Let's take a break. Breathe in, and out.", ms: 'Jom rehat. Tarik nafas, dan hembus.' }, { noCaption: true });
  $('[data-ready]', o).onclick = () => { closeOverlay(); if (LV && LV.replay) LV.replay(); };
}

/* ---------- 1 welcome ---------- */
const STEP_FN = {};
STEP_FN.welcome = async function (tok) {
  const { lvl, n, world } = LV, h = CHARACTERS[LV.host];
  stage().innerHTML = `<div class="level-title listen-card"><span class="badge-lvl">${esc(u('level'))} ${n}</span><br>${pairHTML({ en: lvl.t, ms: lvl.tm })}</div>
    <div class="cards">${lvl.w.slice(0, 4).map((id) => `<span style="font-size:4.5rem">${pic(id)}</span>`).join('')}</div>`;
  hostAnim('anim-wave anim-bob');
  const p = { en: `Hi friend! It's me, ${h.en}! Are you ready? Let's play: ${lvl.t}!`, ms: `Hai kawan! Ini saya, ${h.ms}! Dah sedia? Jom main: ${lvl.tm}!` };
  LV.replay = () => say(p);
  await say(p);
  if (alive(tok)) showNext();
};

/* ---------- 2 listen and watch ---------- */
STEP_FN.listen = async function (tok) {
  const words = LV.lvl.w.slice(0, 4);
  const run = async () => {
    for (const id of words) {
      if (!alive(tok)) return;
      stage().innerHTML = `<div class="listen-card">${cardHTML(id, { cls: 'big', lb: LV.world.color })}</div>`;
      $('.stage .card').onclick = () => modelWord(id);
      await modelWord(id);
      await wait(350);
    }
    if (!alive(tok)) return;
    stage().innerHTML = `<div class="cards">${words.map((id) => cardHTML(id, { lb: LV.world.color })).join('')}</div>`;
    $$('.stage .card').forEach((c) => (c.onclick = () => { SFX.tap(); modelWord(c.dataset.id); bounce(c); }));
    showNext();
  };
  LV.replay = run;
  run();
};
async function modelWord(id) {
  const v = VOCAB[id];
  if (teacher()) {
    setCaption({ en: v.en + '!', ms: v.ms + '!' });
    let first = true;
    for (const l of langs()) {
      await speakRaw(v[l], l, first); first = false;
      await wait(260);
      await speakRaw(v[l] + '!', l, false, pitch() + 0.22);
    }
  } else await sayWord(id);
  if (v.snd) await say({ en: v.snd, ms: v.snd }, { only: 'en', queue: true });
}
function bounce(el, cls) { cls = cls || 'ok'; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

/* ---------- 3 explore ---------- */
STEP_FN.explore = async function (tok) {
  let items = LV.lvl.w.slice();
  if (LV.lvl.o.i && LV.lvl.m !== 'explore') for (const i of LV.lvl.o.i) if (!items.includes(i) && VOCAB[i]) items.push(i);
  items = items.slice(0, 6);
  const sm = items.length > 3 ? 'sm' : '';
  stage().innerHTML = `<div class="cards">${items.map((id) => cardHTML(id, { cls: sm + (LV.lvl.o.act ? ' act-' + id : ''), lb: LV.world.color })).join('')}</div>`;
  const p = { en: 'Tap the pictures and listen!', ms: 'Tekan gambar dan dengar!' };
  LV.replay = () => say(p);
  say(p);
  $$('.stage .card').forEach((c) => (c.onclick = () => {
    SFX.tap(); bounce(c); modelWord(c.dataset.id);
    if (!LV.got.explore) { LV.got.explore = 1; setTimeout(() => alive(tok) && showNext(), 900); }
    logEvent('explore', 'tap', c.dataset.id);
  }));
  setTimeout(() => alive(tok) && showNext(), 7000);
};

/* ---------- 4 communicate: every method is accepted ---------- */
STEP_FN.communicate = async function (tok) {
  const id = LV.lvl.w[0], v = VOCAB[id];
  const opts = [['hear', '🔊', u('hear')], ['picture', '👆', u('pointed')], ['voice', '🗣️', u('said')], ['gesture', '🤟', u('signed')]];
  stage().innerHTML = `<div class="comm-wrap">${cardHTML(id, { cls: 'big', lb: LV.world.color })}
    <div style="display:flex;flex-direction:column;gap:1rem;align-items:center">
      <div class="sentence-out">${esc(u('yourturn'))}</div>
      <div class="say-row" style="max-width:21rem">${opts.map(([k, e, t]) => `<button class="say-btn" data-m="${k}"><b>${e}</b>${esc(t)}</button>`).join('')}</div>
    </div></div>`;
  const ask = { en: `Your turn! Can you tell me: ${v.en}? Say it, sign it, or tap the picture.`, ms: `Giliran awak! Boleh beritahu saya: ${v.ms}? Sebut, buat isyarat, atau tekan gambar.` };
  LV.replay = () => say(ask);
  say(ask).then(() => wait(4500)).then(() => {
    if (alive(tok) && !LV.got.communicate) { hostAnim('anim-wave anim-bob'); modelWord(id); }
  });
  const accept = (method) => {
    if (!alive(tok)) return;
    $$('.say-btn').forEach((b) => b.classList.toggle('on', b.dataset.m === method));
    logEvent('attempt', method, id);
    const first = !LV.got.communicate;
    LV.got.communicate = 1;
    SFX.chime(); hostAnim('anim-jump', 1400); hostMood('wow'); setTimeout(() => alive(tok) && hostMood('happy'), 1400);
    bounce($('.stage .card'));
    say({ en: `Yay! Great job! ${v.en}!`, ms: `Yeay! Pandainya! ${v.ms}!` }, { pitch: pitch() + 0.15 });
    if (first) setTimeout(() => alive(tok) && showNext(), 900);
  };
  $('.stage .card').onclick = () => accept('picture');
  $$('.say-btn').forEach((b) => (b.onclick = () => {
    if (b.dataset.m === 'hear') { SFX.tap(); modelWord(id); return; }
    accept(b.dataset.m);
  }));
  LV.onAAC = () => accept('aac');
};

/* ---------- 5 play ---------- */
STEP_FN.play = function (tok) {
  const done = () => {
    if (!alive(tok)) return;
    const first = !LV.got.play;
    LV.got.play = 1;
    if (first) { logEvent('play', '', LV.lvl.w[0]); setTimeout(() => alive(tok) && showNext(), 700); }
  };
  const fn = MODES[LV.lvl.m] || MODES.explore;
  fn(LV.lvl.o, done, tok);
};

/* ---------- 6 celebrate ---------- */
STEP_FN.celebrate = async function (tok) {
  const n = LV.n, pr = S.progress[n];
  const stars = Math.max(1, 1 + LV.got.communicate + LV.got.play);
  pr.stars = Math.max(pr.stars || 0, stars); // earned rewards are never taken away
  const fresh = !pr.done; pr.done = true; pr.completed = pr.completed || Date.now(); save();
  logEvent('complete', '', LV.lvl.w[0]);
  const sid = LV.lvl.w[0];
  stage().innerHTML = `<div class="reward">
    <div class="stars-big">${[1, 2, 3].map((s) => `<span class="${s <= stars ? '' : 'off'}" style="animation-delay:${s * 0.25}s">⭐</span>`).join('')}</div>
    <div class="sticker"><b>${pic(sid)}</b><span>${esc(u('newsticker'))}<br><small style="font-size:1.1rem;color:var(--ink-soft)">${pairHTML({ en: LV.lvl.t, ms: LV.lvl.tm })}</small></span></div>
    <div class="row"><button class="btn white small" data-r>🔁 ${esc(u('replay'))}</button></div></div>`;
  $('[data-r]').onclick = () => startLevel(n);
  hostAnim('anim-jump', 2600); hostMood('wow');
  SFX.fanfare(); confetti(fresh ? 80 : 40);
  const nm = childName();
  const p = { en: `Yay! You did it, ${nm}! I'm so proud of you!`, ms: `Yeay! Awak berjaya, ${nm}! Saya bangga dengan awak!` };
  LV.replay = () => say(p);
  await say(p, { pitch: pitch() + 0.12 });
  if (alive(tok)) { hostMood('happy'); showNext(); }
};

/* ---------- 7 parent activity ---------- */
STEP_FN.parent = function (tok) {
  const wi = LV.world.n - 1, w0 = LV.lvl.w[0];
  const tip = (l) => PARENT_TIPS[wi][l].replace('{w}', lw(w0, l));
  const n = LV.n;
  stage().innerHTML = `<div class="tip-card"><h3>👪 ${esc(u('forgrown'))}</h3>
    <p style="margin-bottom:.8rem"><b>${esc(UI() === 'ms' ? LV.lvl.actm : LV.lvl.act)}.</b></p>
    <p>${esc(tip(UI()))}</p></div>
    <div class="row"><button class="btn white" data-m>🗺️ ${esc(u('exit'))}</button>${n < 100 ? `<button class="btn orange" data-nl>▶ ${esc(u('nextlevel'))}</button>` : ''}</div>`;
  $('[data-m]').onclick = () => finishToMap();
  const nl = $('[data-nl]'); if (nl) nl.onclick = () => startLevel(n + 1);
  hostAnim('anim-wave anim-bob');
  setCaption({ en: 'See you soon!', ms: 'Jumpa lagi!' });
};

/* ================= play modes ================= */
const MODES = {};
const wcol = () => LV.world.color;
const PROMPT_RETRY = { en: "That's the {x}. Let's look again!", ms: 'Itu {x}. Jom cari lagi!' };
function fillT(t, id, l) { return t.replace('{x}', lw(id, l)).replace('{X}', VOCAB[id][l]); }
const NO_THE = new Set(['mama', 'papa', 'toto', 'red', 'blue', 'yellow', 'green', 'water', 'milk', 'rice', 'bread', 'juice', 'food']);
const the = (id) => (NO_THE.has(id) ? '' : 'the ') + lw(id, 'en');

/* explore: cards / bubbles / music */
MODES.explore = function (o, done, tok) {
  const style = o.style || 'card';
  if (style === 'bubble') return bubbles(o, done, tok);
  if (style === 'music') return music(o, done, tok);
  const items = o.i || LV.lvl.w;
  if (items.includes('toto')) return meetToto(o, done, tok);
  let taps = 0;
  stage().innerHTML = `<div class="cards">${items.map((id) => cardHTML(id, { lb: wcol() })).join('')}</div>`;
  const p = { en: 'Tap each one, and make the sound with me!', ms: 'Tekan setiap satu, dan buat bunyi bersama saya!' };
  LV.replay = () => say(p); say(p);
  $$('.stage .card').forEach((c) => (c.onclick = () => {
    SFX.tap(); bounce(c); hostMood('wow'); hostAnim('anim-giggle', 1200); setTimeout(() => alive(tok) && hostMood('happy'), 1200);
    sayWord(c.dataset.id); logEvent('select', 'tap', c.dataset.id);
    if (++taps >= Math.min(3, items.length)) done();
  }));
};
function meetToto(o, done, tok) {
  let taps = 0;
  const others = o.i.filter((i) => i !== 'toto');
  stage().innerHTML = `<div class="scene"><div class="cards" style="flex-direction:column">${others.slice(0, 2).map((id) => cardHTML(id, { cls: 'sm', lb: wcol() })).join('')}</div>
    <button class="actor anim-bob" id="bigtoto" style="width:16rem">${charSVG('toto')}</button>
    <div class="cards" style="flex-direction:column">${others.slice(2).map((id) => cardHTML(id, { cls: 'sm', lb: wcol() })).join('')}</div></div>`;
  const p = { en: "I'm Toto! Tap me, and tap my toys!", ms: 'Saya Toto! Tekan saya, dan tekan mainan saya!' };
  LV.replay = () => say(p); say(p);
  const reacts = [['anim-giggle', { en: 'Hee hee! That tickles!', ms: 'Hi hi! Geli!' }], ['anim-jump', { en: 'Boing! I can jump!', ms: 'Boing! Saya boleh lompat!' }],
    ['anim-wave', { en: 'Hello! Hello!', ms: 'Helo! Helo!' }], ['anim-spin', { en: 'Wheee!', ms: 'Wiii!' }]];
  const T = $('#bigtoto');
  T.onclick = () => { const r = reacts[taps % reacts.length]; T.className = 'actor ' + r[0]; SFX.pop(); say(r[1]); logEvent('select', 'tap', 'toto'); if (++taps >= 3) done(); };
  $$('.stage .card').forEach((c) => (c.onclick = () => {
    SFX.tap(); bounce(c); T.className = 'actor anim-jump';
    say({ en: `A ${lw(c.dataset.id, 'en')}! I like it!`, ms: `${VOCAB[c.dataset.id].ms}! Saya suka!` });
    if (++taps >= 3) done();
  }));
}
function bubbles(o, done, tok) {
  let pops = 0, k = 0;
  stage().innerHTML = '';
  const box = document.createElement('div'); box.className = 'bubbles';
  $('.screen').appendChild(box);
  const p = { en: 'Pop the bubbles! Listen to the sounds.', ms: 'Pecahkan buih! Dengar bunyinya.' };
  LV.replay = () => say(p); say(p);
  const spawn = () => {
    if (!alive(tok) || LV.step !== 4) { box.remove(); return; }
    const id = o.i[k++ % o.i.length];
    const b = document.createElement('button'); b.className = 'bub';
    b.textContent = VOCAB[id].en;
    const size = 7 + Math.random() * 3;
    b.style.width = b.style.height = size + 'rem';
    b.style.left = (16 + Math.random() * 62) + '%';
    b.style.animationDuration = (S.settings.reduced ? 14 : 8 + Math.random() * 4) + 's';
    b.onclick = () => {
      if (b.classList.contains('popped')) return;
      b.classList.add('popped'); SFX.pop(); say({ en: VOCAB[id].en, ms: VOCAB[id].ms }, { only: langs()[0] });
      hostMood('wow'); setTimeout(() => alive(tok) && hostMood('happy'), 700);
      logEvent('select', 'tap', id);
      setTimeout(() => b.remove(), 320);
      if (++pops >= 5) done();
    };
    b.addEventListener('animationend', (e) => { if (e.animationName === 'rise') b.remove(); });
    box.appendChild(b);
    setTimeout(spawn, S.settings.reduced ? 2200 : 1300);
  };
  spawn();
}
function music(o, done, tok) {
  const seen = new Set();
  stage().innerHTML = `<div class="cards">${o.i.map((id) => cardHTML(id, { lb: wcol(), cls: o.i.length > 3 ? 'sm' : '' })).join('')}</div>`;
  const p = { en: 'Tap an instrument and make music!', ms: 'Tekan alat muzik dan main muzik!' };
  LV.replay = () => say(p); say(p);
  $$('.stage .card').forEach((c) => (c.onclick = async () => {
    const id = c.dataset.id; bounce(c); hostAnim('anim-jump', 1400);
    if (!seen.has(id)) await sayWord(id);
    if (INSTR[id]) INSTR[id]();
    seen.add(id); logEvent('select', 'tap', id);
    if (seen.size >= 3) done();
  }));
}

/* find: choose the named / heard / hidden one */
MODES.find = function (o, done, tok) {
  const rounds = (o.rounds || [o.t]).slice();
  let r = 0;
  const next = () => {
    if (!alive(tok)) return;
    if (r >= rounds.length) { done(); return; }
    findRound(o, rounds[r++], tok, () => setTimeout(next, 1100));
  };
  next();
};
function findRound(o, target, tok, onWin) {
  let ask = o.ask || 'word', item = o.item;
  if (ask === 'mix') { const [a, t] = target.split(':'); ask = a; target = t; item = { size: 'ball', pos: 'balloon', inout: 'cat' }[a]; }
  let choices, prompt, misses = 0;
  const L = (en, ms) => ({ en, ms });
  if (ask === 'size' || ask === 'pos' || ask === 'inout') {
    const vals = { size: ['big', 'small'], pos: ['up', 'down'], inout: ['in', 'out'] }[ask];
    const e = pic(item);
    const inner = (v) => {
      if (ask === 'size') return `<span class="em" style="font-size:${v === 'big' ? 8 : 3}rem">${e}</span>`;
      if (ask === 'pos') return `<span class="em" style="position:absolute;left:0;right:0;${v === 'up' ? 'top:.6rem' : 'bottom:3.6rem'};font-size:4rem">${e}</span><span style="position:absolute;left:1rem;right:1rem;bottom:3.3rem;height:.4rem;background:#8BD47C;border-radius:1rem"></span>`;
      return `<span class="em" style="font-size:5rem">📦</span><span style="position:absolute;font-size:3rem;${v === 'in' ? 'top:2.2rem;left:3.6rem' : 'top:1rem;right:.6rem'}">${e}</span>`;
    };
    choices = shuffle(vals).map((v) => cardHTML(item, { v, inner: inner(v), label: labelHTML(v), lb: wcol() }));
    const iw = VOCAB[item];
    prompt = ask === 'size' ? L(`Touch the ${VOCAB[target].en.toUpperCase()} ${lw(item, 'en')}!`, `Sentuh ${lw(item, 'ms')} ${VOCAB[target].ms.toUpperCase()}!`)
      : ask === 'pos' ? L(`Touch the ${lw(item, 'en')} that is ${target === 'up' ? 'UP high' : 'DOWN low'}!`, `Sentuh ${lw(item, 'ms')} di ${VOCAB[target].ms.toUpperCase()}!`)
      : L(`Find the ${lw(item, 'en')} ${target === 'in' ? 'IN the box' : 'OUT of the box'}!`, `Cari ${iw.ms.toLowerCase()} di ${VOCAB[target].ms.toUpperCase()} kotak!`);
    stage().innerHTML = `<div class="cards">${choices.join('')}</div>`;
  } else {
    const ids = shuffle(o.i);
    const many = ids.length > 3;
    const hidden = ask === 'hidden';
    const actCls = (id) => (o.act ? ' act-' + id : '');
    if (ask === 'what') {
      stage().innerHTML = `<div class="comm-wrap">${cardHTML(target, { cls: 'big', label: '❓', lb: wcol() })}
        <div class="say-row" style="flex-direction:column">${ids.map((id) => `<button class="say-btn card" data-id="${id}" style="width:14rem;height:auto;flex-direction:row;gap:.8rem;font-size:1.4rem"><b>🔊</b>${labelHTML(id)}</button>`).join('')}</div></div>`;
    } else {
      stage().innerHTML = `<div class="cards">${ids.map((id) => cardHTML(id, { cls: (many ? 'sm' : '') + actCls(id) + (hidden ? ' bush' : ''), lb: wcol(), cover: hidden ? '🌳' : '' })).join('')}</div>`;
    }
    const v = VOCAB[target];
    if (o.q && o.q[target]) prompt = o.q[target];
    else if (ask === 'sound') prompt = L(`Listen! ${v.snd} What makes that sound?`, `Dengar! ${v.snd} Apa yang berbunyi begitu?`);
    else if (hidden) prompt = v.snd && LV.n === 8 ? L(`Listen! ${v.snd} Where is the sound? Look behind the trees!`, `Dengar! ${v.snd} Di mana bunyi itu? Cari di sebalik pokok!`)
      : L(`Where is ${the(target)}? Look behind the trees!`, `Di mana ${lw(target, 'ms')}? Cari di sebalik pokok!`);
    else if (ask === 'what') prompt = L('What is this?', 'Apa ini?');
    else if (ask === 'who') prompt = L(`Where is ${the(target)}?`, `Di mana ${lw(target, 'ms')}?`);
    else if (o.act) prompt = L(`Who can ${lw(target, 'en')}?`, `Siapa yang ${lw(target, 'ms')}?`);
    else if (o.face) prompt = L(`Who feels ${lw(target, 'en')}?`, `Siapa yang ${lw(target, 'ms')}?`);
    else if (o.instr === 'touch') prompt = L(`Touch ${the(target)}!`, `Sentuh ${lw(target, 'ms')}!`);
    else prompt = L(`Find ${the(target)}!`, `Cari ${lw(target, 'ms')}!`);
  }
  LV.replay = () => say(prompt);
  say(prompt);
  let won = false;
  $$('.stage .card').forEach((c) => (c.onclick = async () => {
    if (won || !alive(tok)) return;
    const val = c.dataset.v || c.dataset.id;
    c.classList.add('open');
    if (val === target) {
      won = true; c.classList.add('ok'); c.classList.remove('hint'); SFX.chime();
      hostMood('wow'); hostAnim('anim-jump', 1200); setTimeout(() => alive(tok) && hostMood('happy'), 1200);
      logEvent('select', misses ? 'tap-hint' : 'tap', target);
      if (ask === 'what') await say({ en: `It is a ${lw(target, 'en')}!`, ms: `Ini ${lw(target, 'ms')}!` });
      else await say({ en: `Yes! ${VOCAB[c.dataset.id].en}!`, ms: `Ya! ${VOCAB[c.dataset.id].ms}!` });
      if (alive(tok)) onWin();
    } else {
      misses++; bounce(c, 'soft'); SFX.soft();
      const id = c.dataset.v || c.dataset.id;
      await say({ en: fillT(PROMPT_RETRY.en, id, 'en'), ms: fillT(PROMPT_RETRY.ms, id, 'ms') });
      if (!alive(tok) || won) return;
      if (c.querySelector('.cover')) c.classList.remove('open');
      if (misses >= 2) { const t = $$('.stage .card').find((x) => (x.dataset.v || x.dataset.id) === target); if (t) { t.classList.add('hint'); if (ask === 'hidden') t.classList.add('open'); } }
      say(prompt);
    }
  }));
}

/* imitate: the friend models, the child may copy (never required) */
MODES.imitate = function (o, done, tok) {
  let i = 0;
  const hostName = NAMES[LV.host];
  const show = async () => {
    if (!alive(tok)) return;
    if (i >= o.i.length) { done(); return; }
    const id = o.i[i];
    stage().innerHTML = `<div class="cards">${cardHTML(id, { cls: 'big act-' + id, lb: wcol() })}</div>
      <div class="row"><button class="btn orange" data-did>👏 ${esc(u('wedid'))}</button><button class="btn white" data-skip>${esc(u('next'))} ▶</button></div>`;
    hostAnim('anim-' + (id === 'wave' ? 'wave anim-bob' : id));
    const p = { en: `${VOCAB[id].en}! Can you ${lw(id, 'en')} like ${hostName}?`, ms: `${VOCAB[id].ms}! Boleh ${lw(id, 'ms')} macam ${hostName}?` };
    LV.replay = () => say(p); say(p);
    $('[data-did]').onclick = () => { SFX.chime(); confetti(25); logEvent('imitate', 'gesture', id); say({ en: 'Wonderful!', ms: 'Hebat!' }); i++; setTimeout(show, 1200); };
    $('[data-skip]').onclick = () => { SFX.tap(); i++; show(); };
  };
  show();
};

/* request: ask with the AAC buttons inside a little scene */
const REPLIES = {
  stop: { en: 'Okay, I stopped.', ms: 'Baik, saya berhenti.' }, no: { en: 'Okay, no.', ms: 'Baik, tidak.' }, yes: { en: 'Yes!', ms: 'Ya!' },
  help: { en: "I'm here to help!", ms: 'Saya akan tolong!' }, more: { en: 'More? Okay!', ms: 'Lagi? Baik!' }, finished: { en: 'All finished.', ms: 'Sudah.' },
  happy: { en: "You're happy! Me too!", ms: 'Awak gembira! Saya pun!' }, eat: { en: 'You want to eat.', ms: 'Awak nak makan.' }, drink: { en: 'You want a drink.', ms: 'Awak nak minum.' },
  tired: { en: 'You feel tired.', ms: 'Awak rasa penat.' }, sick: { en: "You don't feel well.", ms: 'Awak rasa tak sihat.' }, break: { en: 'A break. Okay.', ms: 'Rehat. Baik.' },
};
const SCENES = {
  default: (o, h) => ({ en: `${h} has ${o.gift === 'water' ? 'some water' : 'a ' + lw(o.gift, 'en')}. What do you want? Tell ${h}!`, ms: `${h} ada ${lw(o.gift, 'ms')}. Awak mahu apa? Beritahu ${h}!` }),
  more: (o, h) => ({ en: `Here is a cookie. Yummy! Do you want more? Tell ${h}!`, ms: `Ini biskut. Sedap! Nak lagi? Beritahu ${h}!` }),
  finish: (o, h) => ({ en: `You played with all the toys. Are you finished? Tell ${h}!`, ms: `Awak dah main semua mainan. Dah sudah? Beritahu ${h}!` }),
  stuck: (o, h) => ({ en: 'Oh no! The juice box is stuck. What can you say?', ms: 'Alamak! Kotak jus tak boleh buka. Apa awak boleh cakap?' }),
  spin: (o, h) => ({ en: `${h} is spinning round and round! Too much? Tell ${h} to stop!`, ms: `${h} berpusing-pusing! Terlalu banyak? Suruh ${h} berhenti!` }),
  tired: (o, h) => ({ en: `It is late and dark. How do you feel? Tell ${h}.`, ms: `Dah lewat dan gelap. Awak rasa bagaimana? Beritahu ${h}.` }),
  sick: (o, h) => ({ en: `Oh dear, your tummy hurts. How do you feel? Tell ${h}.`, ms: `Alahai, perut awak sakit. Awak rasa bagaimana? Beritahu ${h}.` }),
  busy: (o, h) => ({ en: 'It is very busy and noisy here! What do you need?', ms: 'Sini sangat sibuk dan bising! Awak perlukan apa?' }),
  tree: (o, h) => ({ en: 'Oh no! The kite is stuck in the tree. What can you say?', ms: 'Alamak! Layang-layang tersangkut di pokok. Apa awak boleh cakap?' }),
};
MODES.request = function (o, done, tok) {
  const h = NAMES[LV.host];
  const scene = o.scene || (o.repeat ? 'more' : 'default');
  let misses = 0, count = 0, finished = false;
  const giftE = o.gift ? pic(o.gift) : '';
  const props = scene === 'busy' ? '<div style="font-size:3.4rem" class="anim-giggle" id="noise"><span class="char" style="display:inline-block;animation:giggle .3s infinite">🎉📢🥁🎺</span></div>'
    : scene === 'tree' ? `<div class="shelf"><div style="font-size:7rem;line-height:1;position:relative">🌳<span id="giftEl" style="position:absolute;right:-.4rem;top:.8rem;font-size:3.2rem">🪁</span></div></div>`
      : scene === 'spin' ? '' : `<div class="shelf"><div class="gift ${scene === 'stuck' ? 'lockd' : ''}" id="giftEl">${scene === 'finish' ? '🧩' : giftE}</div></div>`;
  stage().innerHTML = `<div class="scene"><div class="actor ${scene === 'spin' ? 'anim-spin' : 'anim-bob'}" id="actor">${charSVG(LV.host, scene === 'tired' ? 'sleep' : 'happy')}</div>${props}<div class="kid-tray" id="tray" style="align-self:center">🧒</div></div>
    <div class="aac-row">${o.btn.map((id) => aacBtnHTML(id)).join('')}</div>`;
  if (scene === 'more' || scene === 'finish') $('#tray').innerHTML = '🧒' + (scene === 'more' ? pic('cookie') : pic('teddy') + '🚗⚽');
  const p = SCENES[scene](o, h);
  LV.replay = () => say(p); say(p);
  const give = (e) => { const t = $('#tray'); if (t) t.insertAdjacentHTML('beforeend', `<span class="listen-card">${e}</span>`); };
  $$('.stage .aac-btn').forEach((b) => (b.onclick = async () => {
    if (!alive(tok)) return;
    const id = b.dataset.w;
    bounce(b, 'anim-giggle');
    S.aac[id] = (S.aac[id] || 0) + 1;
    logEvent('request', 'aac', id);
    await sayWord(id, { firstOnly: false });
    if (!alive(tok)) return;
    if (id === o.t || (scene === 'more' && id === 'finished')) {
      SFX.chime(); $$('.aac-btn').forEach((x) => x.classList.remove('hint'));
      const actor = $('#actor'); if (actor) actor.className = 'actor anim-jump';
      if (scene === 'more' && id === 'more') {
        count++; give(pic('cookie')); await say({ en: 'Here is more!', ms: 'Ini lagi!' });
        if (count >= (o.repeat || 1) && !finished) { finished = true; done(); }
        return;
      }
      const g = $('#giftEl');
      if (g && scene !== 'finish') { g.classList.remove('lockd'); g.classList.add('fly'); }
      if (scene === 'busy') { const nz = $('#noise'); if (nz) nz.remove(); hostMood('sleep'); }
      if (o.gift && scene !== 'busy') setTimeout(() => give(pic(o.gift)), 700);
      const resp = {
        finish: { en: 'All finished! Great job!', ms: 'Sudah! Bagus!' }, stuck: { en: 'I will help you. Here is your juice!', ms: 'Saya tolong. Ini jus awak!' },
        spin: { en: 'Okay, I stopped! Thank you for telling me.', ms: 'Baik, saya berhenti! Terima kasih beritahu saya.' },
        tired: { en: "You're tired. Let's go to bed.", ms: 'Awak penat. Jom tidur.' }, sick: { en: "You don't feel well. Here is a big hug.", ms: 'Awak tak sihat. Ini pelukan besar.' },
        busy: { en: "Let's take a quiet break.", ms: 'Jom rehat dengan tenang.' }, tree: { en: 'I will help! Here is your kite.', ms: 'Saya tolong! Ini layang-layang awak.' },
        more: { en: 'All finished! Good telling me.', ms: 'Sudah! Pandai beritahu saya.' },
      }[scene] || { en: `Here you go! ${VOCAB[o.gift].en}!`, ms: `Nah! ${VOCAB[o.gift].ms}!` };
      await say(resp);
      if (!finished) { finished = true; done(); }
    } else {
      misses++;
      await say(REPLIES[id] || { en: 'Okay!', ms: 'Baik!' });
      if (!alive(tok) || finished) return;
      if (misses >= 1) { const t = $(`.stage .aac-btn[data-w="${o.t}"]`); if (t) t.classList.add('hint'); }
      say({ en: `You can also say: ${VOCAB[o.t].en}.`, ms: `Awak juga boleh cakap: ${VOCAB[o.t].ms}.` });
    }
  }));
  LV.onAAC = (id) => { const b = $(`.stage .aac-btn[data-w="${id}"]`); if (b && id === o.t) { closeOverlay(); b.click(); } };
};

/* yes / no: every answer is right — it is the child's choice */
MODES.yesno = function (o, done, tok) {
  let i = 0;
  const show = () => {
    if (!alive(tok)) return;
    if (i >= o.i.length) { done(); return; }
    const id = o.i[i];
    stage().innerHTML = `<div class="comm-wrap">${cardHTML(id, { cls: 'big', lb: wcol() })}<div class="aac-row" style="flex-direction:column">${aacBtnHTML('yes')}${aacBtnHTML('no')}</div></div><div class="kid-tray" id="tray">🧒</div>`;
    const art = (id === 'apple' ? 'an ' : 'a ');
    const p = { en: `Do you want ${id === 'shoes' ? 'shoes' : art + lw(id, 'en')}?`, ms: `Awak mahu ${lw(id, 'ms')}?` };
    LV.replay = () => say(p); say(p);
    $$('.stage .aac-btn').forEach((b) => (b.onclick = async () => {
      const yes = b.dataset.w === 'yes';
      logEvent('choice', 'aac', b.dataset.w); S.aac[b.dataset.w] = (S.aac[b.dataset.w] || 0) + 1;
      SFX.chime(); await sayWord(b.dataset.w);
      const c = $('.stage .card');
      if (yes) { c.classList.add('ok'); $('#tray').insertAdjacentHTML('beforeend', pic(id)); await say({ en: `Here you go!`, ms: 'Nah!' }); }
      else { c.style.transition = 'transform .5s, opacity .5s'; c.style.transform = 'translateX(30rem)'; c.style.opacity = '0'; await say({ en: `Okay, no ${lw(id, 'en')}. Thank you for telling me!`, ms: `Baik, tak mahu ${lw(id, 'ms')}. Terima kasih beritahu saya!` }); }
      i++; show();
    }));
  };
  show();
};

/* choose your favourite */
MODES.choice = function (o, done, tok) {
  let i = 0;
  const show = () => {
    if (!alive(tok)) return;
    if (i >= o.pairs.length) { done(); return; }
    const [a, b] = o.pairs[i];
    stage().innerHTML = `<div class="cards">${cardHTML(a, { cls: 'big', lb: wcol() })}<span class="plus">${UI() === 'ms' ? 'atau' : 'or'}</span>${cardHTML(b, { cls: 'big', lb: wcol() })}</div>`;
    const p = { en: `Which one do you like? ${VOCAB[a].en} or ${VOCAB[b].en}?`, ms: `Awak suka yang mana? ${VOCAB[a].ms} atau ${VOCAB[b].ms}?` };
    LV.replay = () => say(p); say(p);
    $$('.stage .card').forEach((c) => (c.onclick = async () => {
      const id = c.dataset.id; c.classList.add('ok'); SFX.chime(); logEvent('choice', 'tap', id);
      $$('.stage .card').forEach((x) => { if (x !== c) x.style.opacity = '.35'; });
      await say({ en: `You chose ${lw(id, 'en')}! I like ${lw(id, 'en')} too!`, ms: `Awak pilih ${lw(id, 'ms')}! Saya pun suka ${lw(id, 'ms')}!` });
      i++; show();
    }));
  };
  show();
};

/* like / don't like */
MODES.likeno = function (o, done, tok) {
  let i = 0;
  const show = () => {
    if (!alive(tok)) return;
    if (i >= o.i.length) { done(); return; }
    const id = o.i[i];
    stage().innerHTML = `<div class="comm-wrap">${cardHTML(id, { cls: 'big', lb: wcol() })}<div class="aac-row" style="flex-direction:column">${aacBtnHTML('like')}${aacBtnHTML('dislike')}</div></div>`;
    const p = { en: `Do you like ${lw(id, 'en')}?`, ms: `Awak suka ${lw(id, 'ms')}?` };
    LV.replay = () => say(p); say(p);
    $$('.stage .aac-btn').forEach((b) => (b.onclick = async () => {
      const like = b.dataset.w === 'like';
      logEvent('choice', 'aac', b.dataset.w); SFX.chime();
      await say(like ? { en: `You like ${lw(id, 'en')}!`, ms: `Awak suka ${lw(id, 'ms')}!` } : { en: `You don't like ${lw(id, 'en')}. That's okay!`, ms: `Awak tak suka ${lw(id, 'ms')}. Tak apa!` });
      i++; show();
    }));
  };
  show();
};

/* sentence starter + any choice: expressive, nothing is wrong */
const EN_ARTICLE = { apple: 'an apple', egg: 'an egg', banana: 'a banana', cookie: 'a cookie', ball: 'the ball', car: 'the car', teddy: 'my teddy', blocks: 'the blocks',
  hug: 'a hug', bed: 'my bed', toilet: 'the toilet', light: 'the light', pencil: 'a pencil', book: 'my book', break: 'a break', tv: 'TV', milk: 'some milk', juice: 'some juice',
  bread: 'some bread', water: 'some water', rice: 'some rice', noodles: 'some noodles', icecream: 'some ice cream', help: 'help',
  pizza: 'pizza', burger: 'a burger', fries: 'fries', pineapple: 'a pineapple' };
const EN_PLURAL = { car: 'cars', dog: 'dogs', banana: 'bananas', book: 'books', swing: 'the swing', ball: 'balls', balloon: 'balloons', teddy: 'my teddy', icecream: 'ice cream',
  durian: 'durian', pizza: 'pizza', panda: 'pandas', strawberry: 'strawberries', watermelon: 'watermelon',
  dragonfruit: 'dragon fruit', coconut: 'coconuts', candy: 'sweets', robot: 'robots' };
function sentenceFor(key, id) {
  const st = STARTERS[key], v = VOCAB[id];
  let xen = lw(id, 'en');
  if (['want', 'can', 'need'].includes(key)) xen = EN_ARTICLE[id] || xen;
  if (key === 'like') xen = EN_PLURAL[id] || xen;
  if (key === 'want' && id === 'icecream') xen = 'ice cream';
  return { en: st.en.replace('{x}', xen).replace('{X}', v.en), ms: st.ms.replace('{x}', lw(id, 'ms')).replace('{X}', v.ms) };
}
MODES.starter = function (o, done, tok) {
  const st = STARTERS[o.s];
  let said = 0;
  const many = o.i.length > 4;
  const startLabel = { en: st.en.split('{')[0].trim() || '…', ms: st.ms.split('{')[0].trim() || '…' };
  stage().innerHTML = `<div class="strip compact"><div class="card xs" style="--card-lb:var(--purple)"><span class="em">${st.e}</span><span class="lb">${pairHTML(startLabel)}</span></div>
      <span class="plus">+</span><div class="slot" id="slot">?</div><div class="sentence-out" id="out">…</div><button class="speak-btn" id="sp">▶</button></div>
    <div class="cards">${o.i.map((id) => cardHTML(id, { cls: many ? 'xs' : 'sm', lb: wcol() })).join('')}</div>`;
  const ex = sentenceFor(o.s, o.i[0]);
  const p = o.s === 'happened' ? { en: 'Look! What happened? Tap a picture to tell me.', ms: 'Tengok! Apa jadi? Tekan gambar untuk beritahu saya.' }
    : o.s === 'where' ? { en: "Something is hiding! Ask me where it is. Tap a picture.", ms: 'Ada sesuatu bersembunyi! Tanya saya di mana. Tekan gambar.' }
      : { en: `Let's make a sentence! ${startLabel.en}… what? Tap a picture.`, ms: `Jom buat ayat! ${startLabel.ms}… apa? Tekan gambar.` };
  LV.replay = () => say(p); say(p);
  let last = null;
  const speak = async () => {
    if (!last) return;
    const s = sentenceFor(o.s, last);
    $('#out').innerHTML = pairHTML(s);
    await say(s);
    if (!alive(tok)) return;
    if (o.reveal) { hostAnim('anim-jump', 1000); await say({ en: `Here it is! The ${lw(last, 'en')}!`, ms: `Ini dia! ${VOCAB[last].ms}!` }); }
    else if (o.s === 'hurts') await say({ en: "I'm sorry. The doctor will help you feel better.", ms: 'Kasihan. Doktor akan bantu awak rasa lebih baik.' });
  };
  $('#sp').onclick = () => { SFX.tap(); speak(); };
  $$('.stage .cards .card').forEach((c) => (c.onclick = async () => {
    const id = c.dataset.id; last = id;
    SFX.pop(); bounce(c);
    $('#slot').classList.add('filled');
    $('#slot').innerHTML = cardHTML(id, { cls: 'xs', lb: wcol() });
    logEvent('sentence', 'tap', o.s + ':' + id);
    await speak();
    if (++said === 1 && alive(tok)) done();
  }));
};

/* sequence: put pictures in order */
MODES.sequence = function (o, done, tok) {
  const n = o.i.length;
  let nextI = 0, misses = 0;
  const lbl = (id, k) => (o.labels ? pairHTML({ en: o.labels.en[k], ms: o.labels.ms[k] }) : labelHTML(id));
  const spoken = (k, l) => (o.labels ? o.labels[l][k] : VOCAB[o.i[k]][l]);
  let order = shuffle(o.i.map((id, k) => k));
  if (order.every((k, j) => k === j)) order.reverse();
  stage().innerHTML = `<div class="seq-slots">${o.i.map((id, k) => `<div class="slot" data-n="${k + 1}"></div>`).join('')}</div>
    <div class="cards">${order.map((k) => cardHTML(o.i[k], { cls: 'sm', v: String(k), label: lbl(o.i[k], k), lb: wcol() })).join('')}</div>`;
  const p = { en: 'What comes first? Put the pictures in order.', ms: 'Apa yang dulu? Susun gambar ikut urutan.' };
  LV.replay = () => say(p); say(p);
  $$('.stage .cards .card').forEach((c) => (c.onclick = async () => {
    const k = +c.dataset.v;
    if (k === nextI) {
      SFX.pop();
      const slot = $$('.seq-slots .slot')[k];
      slot.classList.add('filled'); slot.innerHTML = cardHTML(o.i[k], { cls: 'sm ok', label: lbl(o.i[k], k), lb: wcol() });
      c.classList.add('gone'); nextI++; misses = 0;
      $$('.stage .card').forEach((x) => x.classList.remove('hint'));
      logEvent('sequence', 'tap', o.i[k]);
      if (nextI === n) {
        SFX.chime(); hostAnim('anim-jump', 1500);
        const story = (l) => (l === 'en' ? 'First ' : 'Mula-mula ') + o.i.map((id, j) => spoken(j, l).toLowerCase()).join(l === 'en' ? ', then ' : ', kemudian ') + '!';
        await say({ en: story('en'), ms: story('ms') });
        done();
      } else say({ en: spoken(k, 'en'), ms: spoken(k, 'ms') });
    } else {
      misses++; bounce(c, 'soft'); SFX.soft();
      await say({ en: 'Hmm, what comes next?', ms: 'Hmm, apa seterusnya?' });
      if (misses >= 2) { const t = $(`.stage .cards .card[data-v="${nextI}"]`); if (t) t.classList.add('hint'); }
    }
  }));
};

/* drag: put in / take out (a tap also works, for children who find dragging hard) */
MODES.drag = function (o, done, tok) {
  const out = o.dir === 'out';
  const boxIsHost = o.box === 'toto';
  const boxName = { en: boxIsHost ? NAMES[LV.host] : lw(o.box, 'en'), ms: boxIsHost ? NAMES[LV.host] : lw(o.box, 'ms') };
  stage().innerHTML = `<div class="drag-area" id="area"><div class="drop-box" id="box">
      <div class="inside" id="inside"></div>${boxIsHost ? `<div class="box-char anim-bob">${charSVG(LV.host)}</div>` : `<span class="box-em">${pic(o.box)}</span>`}</div></div>`;
  const area = $('#area'), box = $('#box');
  let moved = 0;
  const place = () => {
    const ar = area.getBoundingClientRect();
    o.i.forEach((id, k) => {
      const d = document.createElement('div');
      d.className = 'dragme home'; d.dataset.id = id; d.innerHTML = pic(id);
      const br = box.getBoundingClientRect();
      const x = out ? (br.left - ar.left + br.width / 2 - 64 + (k - (o.i.length - 1) / 2) * 90) : (ar.width / (o.i.length + 1)) * (k + 1) - 64;
      const y = out ? (br.top - ar.top + 8) : 10;
      d.style.left = x + 'px'; d.style.top = y + 'px'; d.dataset.hx = x; d.dataset.hy = y;
      area.appendChild(d);
      dragify(d);
    });
  };
  const prompt = () => {
    const left = $$('.dragme', area).filter((d) => !d.dataset.placed);
    if (!left.length) return;
    const id = left[0].dataset.id;
    const p = out ? { en: `Take the ${lw(id, 'en')} out of the box!`, ms: `Keluarkan ${lw(id, 'ms')} dari kotak!` }
      : boxIsHost ? { en: `Give the ${lw(id, 'en')} to ${boxName.en}!`, ms: `Beri ${lw(id, 'ms')} kepada ${boxName.ms}!` }
        : { en: `Put the ${lw(id, 'en')} in the ${boxName.en}!`, ms: `Masukkan ${lw(id, 'ms')} ke dalam ${boxName.ms}!` };
    LV.replay = () => say(p); say(p);
  };
  const accept = async (d) => {
    d.dataset.placed = '1'; d.classList.remove('dragging'); SFX.pop();
    const id = d.dataset.id;
    logEvent('drag', 'tap', id);
    if (out) {
      const ar = area.getBoundingClientRect();
      d.classList.add('home'); d.style.left = (ar.width * (0.15 + 0.2 * moved)) + 'px'; d.style.top = '10px';
    } else { d.remove(); $('#inside').insertAdjacentHTML('beforeend', `<span class="listen-card">${pic(id)}</span>`); }
    moved++;
    if (boxIsHost) { hostMood('wow'); await say({ en: 'Thank you!', ms: 'Terima kasih!' }); }
    else await say(out ? { en: `${VOCAB[id].en} out!`, ms: `${VOCAB[id].ms} keluar!` } : { en: `${VOCAB[id].en} in!`, ms: `${VOCAB[id].ms} masuk!` });
    if (!alive(tok)) return;
    if (moved >= o.i.length) { SFX.chime(); done(); } else prompt();
  };
  function dragify(d) {
    let sx, sy, ox, oy, dragging = false;
    d.addEventListener('pointerdown', (e) => {
      if (d.dataset.placed) return;
      d.setPointerCapture(e.pointerId); sx = e.clientX; sy = e.clientY; ox = parseFloat(d.style.left); oy = parseFloat(d.style.top); dragging = false;
      d.classList.remove('home');
    });
    d.addEventListener('pointermove', (e) => {
      if (sx == null || d.dataset.placed) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (!dragging && Math.hypot(dx, dy) > 8) { dragging = true; d.classList.add('dragging'); }
      if (dragging) {
        d.style.left = ox + dx + 'px'; d.style.top = oy + dy + 'px';
        box.classList.toggle('over', !out && overBox(d));
      }
    });
    d.addEventListener('pointerup', () => {
      if (sx == null || d.dataset.placed) return;
      sx = null; box.classList.remove('over');
      if (!dragging) { accept(d); return; } // a tap counts too
      const okDrop = out ? !overBox(d) : overBox(d);
      if (okDrop) accept(d);
      else { d.classList.remove('dragging'); d.classList.add('home'); d.style.left = d.dataset.hx + 'px'; d.style.top = d.dataset.hy + 'px'; }
    });
  }
  const overBox = (d) => {
    const a = d.getBoundingClientRect(), b = box.getBoundingClientRect();
    const cx = a.left + a.width / 2, cy = a.top + a.height / 2;
    return cx > b.left && cx < b.right && cy > b.top && cy < b.bottom;
  };
  requestAnimationFrame(() => { place(); prompt(); });
};

/* combo: build a two-word message */
MODES.combo = function (o, done, tok) {
  const [pen, pms] = PHRASES[o.p];
  const [A, B] = o.p.split('+');
  let stepI = 0, misses = 0;
  const tiles = shuffle(o.a).concat(shuffle(o.b));
  stage().innerHTML = `<div class="strip compact"><div class="slot" id="sa">1</div><span class="plus">+</span><div class="slot" id="sb">2</div><button class="speak-btn" id="sp">▶</button></div>
    <div class="cards">${tiles.map((id, k) => (k === 2 ? '<span style="width:1.6rem"></span>' : '') + cardHTML(id, { cls: 'sm', lb: k < 2 ? 'var(--purple)' : wcol() })).join('')}</div>`;
  const p = { en: `Let's say: ${pen}! First ${lw(A, 'en')}, then ${lw(B, 'en')}.`, ms: `Jom cakap: ${pms}!` };
  LV.replay = () => say(p); say(p);
  const speakIt = () => say({ en: pen, ms: pms });
  $('#sp').onclick = () => { SFX.tap(); if (stepI >= 2) speakIt(); else say(p); };
  $$('.stage .cards .card').forEach((c) => (c.onclick = async () => {
    if (!alive(tok) || stepI >= 2) return;
    const id = c.dataset.id, want = stepI === 0 ? A : B;
    if (id === want) {
      SFX.pop(); c.classList.add('gone'); misses = 0;
      const s = $(stepI === 0 ? '#sa' : '#sb'); s.classList.add('filled'); s.innerHTML = cardHTML(id, { cls: 'xs ok', lb: stepI === 0 ? 'var(--purple)' : wcol() });
      $$('.stage .card').forEach((x) => x.classList.remove('hint'));
      stepI++; logEvent('combo', 'tap', id);
      if (stepI === 2) { SFX.chime(); hostAnim('anim-jump', 1400); await speakIt(); done(); }
      else sayWord(id);
    } else {
      misses++; bounce(c, 'soft');
      await sayWord(id);
      if (!alive(tok)) return;
      if (misses >= 1) { const t = $$('.stage .cards .card').find((x) => x.dataset.id === want && !x.classList.contains('gone')); if (t) t.classList.add('hint'); }
      say({ en: `Let's try ${lw(want, 'en')}.`, ms: `Cuba ${lw(want, 'ms')}.` });
    }
  }));
};

/* builder: free two/three-word messages */
MODES.builder = function (o, done, tok) {
  let words = [], spoken = false;
  const draw = () => {
    $('#bs').innerHTML = words.length ? words.map((id) => `<span class="w" style="font-size:3rem">${pic(id)}</span>`).join('<span class="plus">+</span>') : `<span class="tiny">${esc(u('tapwords'))}</span>`;
  };
  stage().innerHTML = `<div class="strip compact" style="min-width:34rem"><div id="bs" style="display:flex;align-items:center;gap:.5rem;min-height:4.4rem"></div>
    <div class="sentence-out" id="out" style="flex:1">…</div><button class="speak-btn" id="sp">▶</button><button class="round" id="del">⌫</button></div>
    <div class="cards" style="gap:.8rem">${o.i.map((id) => cardHTML(id, { cls: 'xs', lb: wcol() })).join('')}</div>`;
  draw();
  const p = { en: 'Make your own message! Tap two pictures, then press play.', ms: 'Buat mesej sendiri! Tekan dua gambar, kemudian tekan main.' };
  LV.replay = () => say(p); say(p);
  const speak = async () => {
    if (!words.length) return;
    const s = { en: cap(phraseText(words, 'en')), ms: cap(phraseText(words, 'ms')) };
    $('#out').innerHTML = pairHTML(s);
    logEvent('combo', 'tap', words.join('+'));
    await say(s);
    if (words.length >= 2 && !spoken) { spoken = true; SFX.chime(); done(); }
  };
  $('#sp').onclick = speak;
  $('#del').onclick = () => { words.pop(); draw(); };
  $$('.stage .cards .card').forEach((c) => (c.onclick = () => {
    if (words.length >= 3) words = [];
    words.push(c.dataset.id); bounce(c); draw(); SFX.pop();
    if (words.length === 2) speak(); else sayWord(c.dataset.id);
  }));
};

/* social: a friend talks, the child answers */
const SOCIAL_REPLY = {
  hello: { en: 'Hello! Nice to see you!', ms: 'Helo! Gembira jumpa awak!' }, thanks: { en: "You're welcome!", ms: 'Sama-sama!' },
  please: { en: 'Of course! Here you go.', ms: 'Boleh! Nah.' }, play: { en: "Yes! Let's play together!", ms: 'Ya! Jom main sama-sama!' },
  fine: { en: "I'm happy you're fine!", ms: 'Baguslah awak sihat!' }, sad: { en: "Oh, you feel sad. Do you want a hug?", ms: 'Oh, awak sedih. Nak peluk?' },
  tired: { en: "You're tired. Let's rest a little.", ms: 'Awak penat. Jom rehat sekejap.' }, yes: { en: 'Hooray! Let\'s play ball!', ms: 'Hore! Jom main bola!' },
  no: { en: 'Okay, maybe later.', ms: 'Baik, nanti lah.' }, myturn: { en: 'Okay, you go first!', ms: 'Baik, awak dulu!' }, sleep: { en: 'Sleepy? Okay.', ms: 'Mengantuk? Baik.' },
};
function friendOf(host) { return host === 'mimi' ? 'kiki' : host === 'kiki' ? 'lala' : 'mimi'; }
MODES.social = function (o, done, tok) {
  const fr = friendOf(LV.host);
  let finished = false;
  stage().innerHTML = `<div class="scene"><div class="actor anim-bob" id="fr" style="position:relative">${charSVG(fr)}
      ${o.quiet ? '' : `<div class="bubble-say" style="left:70%;top:-1rem">${pairHTML(o.line)}</div>`}${o.quiet ? '<span style="position:absolute;right:-2rem;bottom:2rem;font-size:3.4rem">⚽</span>' : ''}</div>
      <div class="kid-tray" id="tray" style="align-self:center">🧒</div></div>
    <div class="aac-row">${o.i.map((id) => aacBtnHTML(id)).join('')}</div>`;
  const frName = NAMES[fr];
  const p = o.quiet ? { en: `${frName} is holding a ball and smiling at you. What can you say?`, ms: `${frName} pegang bola dan senyum pada awak. Apa awak boleh cakap?` } : o.line;
  const intro = async () => { await say(p); if (!o.quiet && alive(tok)) say({ en: 'What can you say?', ms: 'Apa awak boleh cakap?' }, { queue: true }); };
  LV.replay = intro; intro();
  $$('.stage .aac-btn').forEach((b) => (b.onclick = async () => {
    if (!alive(tok) || finished) return;
    const id = b.dataset.w; S.aac[id] = (S.aac[id] || 0) + 1; logEvent('social', 'aac', id);
    await sayWord(id);
    if (!alive(tok)) return;
    const right = o.free || id === o.t;
    const f = $('#fr');
    if (right) {
      finished = true; SFX.chime(); f.className = 'actor anim-jump';
      if (o.give) $('#tray').insertAdjacentHTML('beforeend', `<span class="listen-card">${pic(o.give)}</span>`);
      await say(SOCIAL_REPLY[id] || { en: 'Yay!', ms: 'Yeay!' });
      done();
    } else {
      await say(SOCIAL_REPLY[id] || { en: 'Okay!', ms: 'Baik!' });
      if (!alive(tok)) return;
      const t = $(`.stage .aac-btn[data-w="${o.t}"]`); if (t) t.classList.add('hint');
      say({ en: `You can also say: ${VOCAB[o.t].en}!`, ms: `Awak juga boleh cakap: ${VOCAB[o.t].ms}!` });
    }
  }));
};

/* my name is */
MODES.name = function (o, done, tok) {
  const fr = friendOf(LV.host), nm = childName();
  stage().innerHTML = `<div class="scene"><div class="actor anim-bob">${charSVG(fr)}</div>
    ${cardHTML('friend', { cls: 'big', inner: '<span class="em">🧒</span>', label: esc(nm), lb: 'var(--pink)' })}</div>`;
  const p = { en: `Hi! My name is ${NAMES[fr]}. What is your name? Tap your card!`, ms: `Hai! Nama saya ${NAMES[fr]}. Siapa nama awak? Tekan kad awak!` };
  LV.replay = () => say(p); say(p);
  $('.stage .card').onclick = async () => {
    bounce($('.stage .card')); SFX.chime(); logEvent('social', 'tap', 'name');
    await say({ en: `My name is ${nm}.`, ms: `Nama saya ${nm}.` });
    if (!alive(tok)) return;
    await say({ en: `Nice to meet you, ${nm}!`, ms: `Gembira berkenalan, ${nm}!` });
    done();
  };
};

/* turn-taking with a rolling ball */
MODES.turns = function (o, done, tok) {
  const fr = friendOf(LV.host);
  let rounds = 0, ballAtKid = o.who === 'you';
  const btnId = o.who === 'me' ? 'myturn' : 'yourturn';
  stage().innerHTML = `<div class="turns" style="width:36rem;height:16rem"><div class="p"><div style="width:11rem">${charSVG(fr)}</div>${NAMES[fr]}</div>
      <div style="flex:1"></div><div class="p"><div class="kid">🧒</div>${esc(childName())}</div>
      <span class="rollball" id="ball">⚽</span></div>
    <div class="aac-row">${aacBtnHTML(btnId)}</div>`;
  const ball = $('#ball');
  const put = () => { ball.style.left = ballAtKid ? '28rem' : '9rem'; };
  put();
  const p = o.who === 'me' ? { en: `${NAMES[fr]} has the ball. Whose turn? Tell ${NAMES[fr]}: my turn!`, ms: `${NAMES[fr]} ada bola. Giliran siapa? Beritahu ${NAMES[fr]}: giliran saya!` }
    : { en: `You have the ball. Give ${NAMES[fr]} a turn! Say: your turn!`, ms: `Awak ada bola. Beri ${NAMES[fr]} giliran! Cakap: giliran awak!` };
  LV.replay = () => say(p); say(p);
  $('.stage .aac-btn').onclick = async () => {
    if (!alive(tok) || rounds >= 3) return;
    logEvent('social', 'aac', btnId); S.aac[btnId] = (S.aac[btnId] || 0) + 1;
    await sayWord(btnId);
    ballAtKid = !ballAtKid; put(); SFX.whoosh();
    await wait(900);
    if (!alive(tok)) return;
    await say(o.who === 'me' ? { en: 'Your turn! Roll it back to me.', ms: 'Giliran awak! Golek balik pada saya.' } : { en: 'Thank you! Now it is your turn again.', ms: 'Terima kasih! Sekarang giliran awak semula.' });
    ballAtKid = !ballAtKid; put();
    if (++rounds >= 3) { SFX.chime(); done(); }
  };
};

/* level 99: a mix of everything */
MODES.mixed = function (o, done, tok) {
  const parts = [
    ['find', { i: ['dog', 'cat', 'cow'], t: 'cow', ask: 'sound' }],
    ['combo', { a: ['more', 'stop'], b: ['milk', 'shoes'], p: 'more+milk' }],
    ['request', { t: 'help', gift: 'juice', btn: ['help', 'more', 'stop', 'no'], scene: 'stuck' }],
    ['starter', { s: 'feel', i: ['happy', 'sad', 'tired', 'scared'] }],
  ];
  let k = 0;
  const run = () => {
    if (!alive(tok)) return;
    if (k >= parts.length) { done(); return; }
    const [m, oo] = parts[k++];
    MODES[m](oo, () => setTimeout(run, 1300), tok);
  };
  run();
};

/* level 100: Toto's celebration */
MODES.party = function (o, done, tok) {
  const words = [];
  for (let n = 1; n <= 99; n++) if (isDone(n)) words.push(LEVELS[n - 1].w[0]);
  const pool = words.length >= 5 ? words : ['hello', 'more', 'help', 'happy', 'ball', 'apple', 'thanks'];
  stage().innerHTML = `<div class="party">${Object.keys(CHARACTERS).map((k, i) => `<div class="anim-jump" style="animation-delay:${i * 0.15}s">${charSVG(k, 'wow')}</div>`).join('')}</div>
    <div class="sentence-out">⭐ ${totalStars()} · 🏅 ${doneCount()} / 100</div>`;
  const nm = childName();
  const p = { en: `Hooray, ${nm}! Happy celebration! Pop the balloons to hear your words!`, ms: `Hore, ${nm}! Selamat meraikan! Pecahkan belon untuk dengar perkataan awak!` };
  LV.replay = () => say(p); say(p);
  confetti(90); SFX.fanfare();
  const box = document.createElement('div'); box.className = 'bubbles'; $('.screen').appendChild(box);
  let pops = 0, k = 0;
  const spawn = () => {
    if (!alive(tok) || LV.step !== 4) { box.remove(); return; }
    const id = pool[k++ % pool.length];
    const b = document.createElement('button'); b.className = 'bub';
    b.style.background = `radial-gradient(circle at 30% 30%, #fff 0 10%, ${['#FF9CC2', '#FFD34D', '#7BD67F', '#6CC4F5', '#A88BF0'][k % 5]} 40%)`;
    b.innerHTML = `<span style="font-size:3.4rem">${pic(id)}</span>`;
    b.style.left = (14 + Math.random() * 64) + '%'; b.style.animationDuration = (9 + Math.random() * 3) + 's';
    b.onclick = () => { if (b.classList.contains('popped')) return; b.classList.add('popped'); SFX.pop(); sayWord(id); setTimeout(() => b.remove(), 320); if (++pops >= 3) done(); };
    box.appendChild(b);
    setTimeout(spawn, 1200);
  };
  spawn();
};
