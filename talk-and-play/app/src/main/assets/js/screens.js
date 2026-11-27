/* Talk & Play — screens: splash, parent setup, home, world map, level map, sticker album, talk board. */
'use strict';

/* ---------------- 1. splash ---------------- */
SCREENS.splash = function () {
  screen('splash', `${skyHTML()}<div class="hills">${hillsSVG()}</div>
    <div class="toto-big anim-bob anim-wave">${charSVG('toto')}</div>
    <div class="logo">Talk <span class="amp">&amp;</span> Play</div>
    <div class="logo-sub">Every Child Can Communicate</div>
    <div class="loadbar"><i></i></div>`);
  setTimeout(() => { if (current.name === 'splash') go(S.setup ? 'home' : 'setup'); }, 2400);
};

/* ---------------- 2. parent setup (first run) ---------------- */
let setupPage = 0;
function setupBack() { if (current.name === 'setup' && setupPage > 0) { setupPage--; SCREENS.setup(); return true; } return false; }
SCREENS.setup = function () {
  const P = setupPage, ui = UI();
  const T = (en, ms) => esc(ui === 'ms' ? ms : en);
  const chip = (group, val, label, on) => `<button class="chip ${on ? 'on' : ''}" data-g="${group}" data-v="${val}">${label}</button>`;
  const sw = (key, label, sub) => `<div class="toggle"><span>${label}<small>${sub}</small></span><button class="switch ${S.settings[key] ? 'on' : ''}" data-sw="${key}"></button></div>`;
  let body = '';
  if (P === 0) {
    body = `<h1>${T('Welcome to Talk & Play', 'Selamat datang ke Talk & Play')}</h1>
      <div class="row" style="margin:.4rem 0 1rem">${chip('ui', 'en', 'English', ui === 'en')}${chip('ui', 'ms', 'Bahasa Malaysia', ui === 'ms')}</div>
      <p>${T('A playful place for children aged 2–6 to explore communication with Toto the Tiger and friends.', 'Tempat bermain untuk kanak-kanak 2–6 tahun meneroka komunikasi bersama Toto si Harimau dan kawan-kawan.')}</p>
      <div class="note-box">✔ ${T('Speech is welcome, and every way of communicating counts: pictures, signs, pointing, sounds and words.', 'Pertuturan dialu-alukan, dan setiap cara berkomunikasi dikira: gambar, isyarat, menunjuk, bunyi dan perkataan.')}<br>
      ✔ ${T('No ads, no account, no internet needed. Progress stays on this device.', 'Tiada iklan, tiada akaun, tiada internet. Kemajuan disimpan dalam peranti ini.')}<br>
      ✔ ${T('No voice recordings are made or kept.', 'Tiada rakaman suara dibuat atau disimpan.')}<br>
      ✔ ${T('Talk & Play complements, and does not replace, support from a speech-language therapist.', 'Talk & Play melengkapi, bukan menggantikan, sokongan ahli terapi pertuturan.')}</div>
      <div class="toggle"><span>${T('I am the parent or caregiver, and I agree to keep my child\'s progress on this device.', 'Saya ibu bapa atau penjaga, dan bersetuju kemajuan anak disimpan dalam peranti ini.')}<small></small></span><button class="switch ${S.consent ? 'on' : ''}" data-consent></button></div>`;
  } else if (P === 1) {
    body = `<h1>${T('About your child', 'Tentang anak anda')}</h1>
      <h2>${T('Child\'s first name (optional)', 'Nama panggilan anak (pilihan)')}</h2>
      <input class="field" id="cname" maxlength="20" value="${esc(S.child.name)}" placeholder="${T('e.g. Aisyah', 'cth. Aisyah')}" autocomplete="off">
      <h2>${T('Age', 'Umur')}</h2><div class="chips">${['2-3', '3-4', '4-5', '5-6'].map((a) => chip('age', a, a.replace('-', '–') + (ui === 'ms' ? ' tahun' : ' years'), S.child.age === a)).join('')}</div>
      <h2>${T('How does your child communicate now?', 'Bagaimana anak berkomunikasi sekarang?')}</h2>
      <div class="chips">${[['none', 'Not using words yet', 'Belum guna perkataan'], ['few', 'A few words or sounds', 'Beberapa perkataan atau bunyi'], ['some', 'Some single words', 'Beberapa perkataan tunggal'], ['phrases', 'Short phrases', 'Frasa pendek'], ['aac', 'Pictures / signs / device', 'Gambar / isyarat / peranti']]
        .map(([v, en, ms]) => chip('profile', v, ui === 'ms' ? ms : en, S.child.profile === v)).join('')}</div>`;
  } else if (P === 2) {
    const noMalay = window.Native && window.Native.ready() && !window.Native.hasMalay();
    body = `<h1>${T('Language', 'Bahasa')}</h1>
      <p>${T('One game, two linked languages. Your child never has to translate. You can change this any time.', 'Satu permainan, dua bahasa. Anak tidak perlu menterjemah. Boleh ditukar bila-bila masa.')}</p>
      <h2>${T('Words and voice', 'Perkataan dan suara')}</h2>
      <div class="chips">${chip('lang', 'en', 'English', S.settings.lang === 'en')}${chip('lang', 'ms', 'Bahasa Malaysia', S.settings.lang === 'ms')}${chip('lang', 'both', T('Both (bilingual)', 'Kedua-duanya (dwibahasa)'), S.settings.lang === 'both')}</div>
      <div class="row" style="margin-top:1rem"><button class="btn blue small" data-test>🔊 ${T('Test the voice', 'Uji suara')}</button></div>
      ${noMalay ? `<div class="note-box" style="margin-top:1rem">${T('This tablet has no Malay voice yet. Install it in Android Settings → Text-to-speech → Google → Install voice data → Malay.', 'Tablet ini belum ada suara Bahasa Melayu. Pasang di Tetapan Android → Teks-ke-pertuturan → Google → Pasang data suara → Melayu.')}</div>` : ''}`;
  } else if (P === 3) {
    body = `<h1>${T('Sensory settings', 'Tetapan deria')}</h1>
      <p>${T('Make the app calm and comfortable. These can be changed later in the grown-ups area.', 'Jadikan aplikasi tenang dan selesa. Boleh ditukar kemudian di ruang ibu bapa.')}</p>
      ${sw('effects', T('Sound effects', 'Kesan bunyi'), T('Soft pops and chimes. Never any failure sounds.', 'Bunyi lembut. Tiada bunyi "salah".'))}
      ${sw('celebrate', T('Celebrations', 'Sambutan'), T('Confetti and stars when an activity ends.', 'Konfeti dan bintang apabila aktiviti tamat.'))}
      ${sw('reduced', T('Reduce motion', 'Kurangkan pergerakan'), T('Fewer animations for sensitive children.', 'Kurang animasi untuk kanak-kanak sensitif.'))}
      ${sw('slow', T('Slower voice', 'Suara lebih perlahan'), T('Speaks a little slower and clearer.', 'Bercakap lebih perlahan dan jelas.'))}
      ${sw('calm', T('Calm colours', 'Warna tenang'), T('Softer, paler colours instead of the bright night-sky look.', 'Warna lebih lembut, bukan langit malam yang terang.'))}`;
  } else {
    body = `<h1>${T('All set!', 'Siap!')}</h1>
      <p>${T('Hand the tablet to your child. The pink Talk button is always there, on every screen. The grown-ups area (press and hold the lock) has progress, notes and settings.', 'Serahkan tablet kepada anak. Butang Cakap merah jambu sentiasa ada di setiap skrin. Ruang ibu bapa (tekan dan tahan kunci) ada kemajuan, catatan dan tetapan.')}</p>`;
  }
  const last = 4;
  screen('setup', `<div class="panel">
    <div class="toto-peek anim-bob anim-wave">${charSVG('toto')}</div>
    <div class="dots">${[0, 1, 2, 3, 4].map((i) => `<i class="${i === P ? 'on' : ''}"></i>`).join('')}</div>
    ${body}
    <div class="row end">${P > 0 ? `<button class="btn white small" data-prev>◀ ${esc(u('back'))}</button>` : ''}
      <button class="btn ${P === last ? 'orange big' : 'green'}" data-nxt ${P === 0 && !S.consent ? 'disabled style="opacity:.45"' : ''}>${P === last ? '▶ ' + esc(u('play')) : esc(u('next')) + ' ▶'}</button></div>
  </div>`);
  const root = $app.firstElementChild;
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    SFX.tap();
    if (b.dataset.g) {
      const g = b.dataset.g, v = b.dataset.v;
      if (g === 'ui') S.settings.ui = v;
      else if (g === 'lang') S.settings.lang = v;
      else S.child[g] = v;
      save(); SCREENS.setup(); return;
    }
    if (b.dataset.sw) { S.settings[b.dataset.sw] = !S.settings[b.dataset.sw]; save(); SCREENS.setup(); return; }
    if (b.hasAttribute('data-consent')) { S.consent = !S.consent; save(); SCREENS.setup(); return; }
    if (b.hasAttribute('data-test')) { say({ en: 'Hello! I am Toto the Tiger.', ms: 'Helo! Saya Toto si Harimau.' }); return; }
    if (b.hasAttribute('data-prev')) { setupBack(); return; }
    if (b.hasAttribute('data-nxt')) {
      if (P === 0 && !S.consent) return;
      const n = $('#cname'); if (n) S.child.name = n.value.trim().slice(0, 20);
      if (P === last) { S.setup = true; save(); go('home'); return; }
      setupPage++; save(); SCREENS.setup();
    }
  });
  const n = $('#cname'); if (n) n.addEventListener('change', () => { S.child.name = n.value.trim().slice(0, 20); save(); });
};

/* ---------------- 3. home ---------------- */
SCREENS.home = function () {
  const comp = S.companion || 'toto';
  const nm = childName();
  screen('home', `${skyHTML()}
    <div class="village">${hillsSVG()}</div>
    <div class="houses"><span style="left:6%;bottom:30%">🏡</span><span style="left:20%;bottom:44%;font-size:4rem">🌳</span><span style="left:30%;bottom:26%">🏪</span>
      <span style="right:28%;bottom:40%;font-size:4rem">🏫</span><span style="right:15%;bottom:24%">🏠</span><span style="right:4%;bottom:46%;font-size:3.6rem">🌳</span>
      <span style="left:42%;bottom:58%;font-size:3rem">🎈</span><span style="right:40%;bottom:64%;font-size:2.6rem">🦋</span></div>
    <div class="top-left">${Object.keys(CHARACTERS).map((k) => avatarHTML(k, k === comp ? 'on' : '')).join('')}</div>
    <div class="top-right"><span class="pill">⭐ ${totalStars()}</span><button class="round" data-act="parent" aria-label="${esc(u('grownups'))}">🔒</button></div>
    <div class="logo-wrap"><div class="logo">Talk <span class="amp">&amp;</span> Play</div></div>
    <div class="toto-home anim-bob anim-wave" data-act="poke">${charSVG(comp)}
      <div class="bubble-say" id="cap">${pairHTML({ en: `Hello ${nm}! Let's play & communicate!`, ms: `Helo ${nm}! Jom main & berkomunikasi!` })}</div></div>
    <div class="actions"><button class="btn orange big" data-act="play">▶ ${esc(u('play'))}</button>
      <button class="btn blue big" data-act="continue">⏩ ${esc(u('cont'))}</button></div>
    <div class="left-tools"><button class="tool" data-act="album"><b>⭐</b>${esc(u('stickers'))}</button></div>
    ${aacFab()}`);
  captionEl = $('#cap');
  const root = $app.firstElementChild;
  setTimeout(() => { if (current.name === 'home') say({ en: `Hello ${nm}! Let's play and communicate!`, ms: `Helo ${nm}! Jom main dan berkomunikasi!` }); }, 400);
  root.addEventListener('click', (e) => {
    const av = e.target.closest('.avatar');
    if (av) {
      SFX.tap(); S.companion = av.dataset.char; save();
      const c = CHARACTERS[S.companion];
      SCREENS.home();
      say({ en: `Hi! I'm ${c.en}. ${c.role.en}!`, ms: `Hai! Saya ${c.ms}. ${c.role.ms}!` });
      return;
    }
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act; SFX.tap();
    if (a === 'play') go('map');
    else if (a === 'continue') startLevel(nextLevel());
    else if (a === 'album') go('album', 1);
    else if (a === 'aac') openAAC();
    else if (a === 'parent') parentGate(() => go('parent', 'overview'));
    else if (a === 'poke') {
      const el = $('.toto-home'); el.classList.remove('anim-giggle'); void el.offsetWidth; el.classList.add('anim-giggle');
      say(shuffle([{ en: 'Hee hee! That tickles!', ms: 'Hi hi! Geli!' }, { en: 'Hello friend!', ms: 'Helo kawan!' }, { en: "Let's play!", ms: 'Jom main!' }])[0]);
    }
  });
};

/* ---------------- 4. world map: ten floating islands ---------------- */
SCREENS.map = function () {
  const cur = LEVELS_WORLD(nextLevel());
  const isl = WORLDS.map((w, i) => {
    const unlocked = isUnlocked((w.n - 1) * 10 + 1);
    const top = i % 2 ? 46 : 15;
    const decoPos = [[18, 6], [44, -14], [70, 4]];
    return `<button class="island ${unlocked ? '' : 'locked'}" data-w="${w.n}" style="left:${3 + i * 28}rem;top:${top}%">
      <div class="float" style="animation-delay:${-i * 0.7}s">${islandSVG(w)}
        <div class="deco">${w.deco.map((d, j) => `<span style="left:${decoPos[j][0]}%;top:${decoPos[j][1]}%;font-size:${j === 1 ? 4.4 : 3.2}rem">${d}</span>`).join('')}</div>
        <span class="num" style="color:${w.color}">${w.n}</span>
        <span class="label" style="background:${w.color}">${esc(tx(w))}</span>
        <span class="prog">⭐ ${worldStars(w.n)}/30</span>
        ${unlocked ? '' : '<span class="lock">🔒</span>'}
        ${w.n === cur ? `<span class="here anim-bob">${charSVG(S.companion || 'toto')}</span>` : ''}
      </div></button>`;
  }).join('');
  screen('map', `${starsHTML()}<div class="map-sea"></div>${cloudSVG('c1')}${cloudSVG('c2')}
    <div class="scroller"><div class="track"><svg class="route"></svg>${isl}</div></div>
    <div class="topbar"><button class="round" data-act="home">🏠</button><span class="title">🗺️ ${esc(u('map'))}</span><span class="spacer"></span>
      <span class="pill">⭐ ${totalStars()} / 300</span><button class="round gold" data-act="album">🏅</button></div>
    ${aacFab()}`);
  const root = $app.firstElementChild;
  const track = $('.track', root), sc = $('.scroller', root);
  // dashed route between islands
  requestAnimationFrame(() => {
    const tr = track.getBoundingClientRect();
    const pts = $$('.island', track).map((el) => { const r = el.getBoundingClientRect(); return [r.left - tr.left + r.width / 2, r.top - tr.top + r.height * 0.42]; });
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; const mx = (x0 + x1) / 2; d += ` C ${mx} ${y0}, ${mx} ${y1}, ${x1} ${y1}`; }
    const svg = $('.route', track);
    svg.setAttribute('viewBox', `0 0 ${tr.width} ${tr.height}`);
    svg.innerHTML = `<path d="${d}" fill="none" stroke="#fff" stroke-width="10" stroke-dasharray="4 22" stroke-linecap="round" opacity=".85"/>`;
    const target = $(`.island[data-w="${cur}"]`, track);
    if (target) sc.scrollLeft = Math.max(0, target.offsetLeft - sc.clientWidth / 2 + target.offsetWidth / 2);
  });
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    SFX.tap();
    if (b.dataset.w) {
      const w = +b.dataset.w;
      if (!isUnlocked((w - 1) * 10 + 1)) {
        b.classList.add('anim-wiggle'); setTimeout(() => b.classList.remove('anim-wiggle'), 1600);
        const prev = WORLDS[w - 2];
        say({ en: `Let's finish ${prev.en} first!`, ms: `Jom habiskan ${prev.ms} dulu!` });
        return;
      }
      say(WORLDS[w - 1]); go('world', w); return;
    }
    const a = b.dataset.act;
    if (a === 'home') go('home'); else if (a === 'album') go('album', cur); else if (a === 'aac') openAAC();
  });
};

/* ---------------- 5. one world: winding path of ten levels ---------------- */
const NODES = [[11, 71], [25, 58], [38, 72], [52, 59], [66, 72], [82, 61], [87, 39], [71, 29], [52, 37], [33, 30]];
const WDECO = [[7, 52, '🌴'], [91, 82, '🌴'], [20, 33, 'd0'], [45, 27, 'd1'], [62, 52, 'd2'], [93, 30, '🌴'], [76, 85, '🌷'], [30, 52, '🌿']];
SCREENS.world = function (wn) {
  const w = WORLDS[wn - 1];
  const first = (wn - 1) * 10 + 1;
  let curN = first;
  for (let n = first; n < first + 10; n++) { curN = n; if (!isDone(n)) break; }
  const pathD = NODES.map((p, i) => (i ? 'L' : 'M') + p[0] * 10 + ' ' + p[1] * 6).join(' ');
  const nodes = NODES.map((p, i) => {
    const n = first + i, pr = prog(n), un = isUnlocked(n), lvl = LEVELS[n - 1];
    const stars = [1, 2, 3].map((s) => `<i class="${pr && pr.stars >= s ? 'on' : ''}">⭐</i>`).join('');
    return `<button class="node ${pr && pr.done ? 'done' : ''} ${un ? '' : 'locked'} ${n === curN ? 'current' : ''}" data-n="${n}" style="left:${p[0]}%;top:${p[1]}%">
      <span class="stars">${stars}</span>${un ? n : '🔒'}<span class="nm">${esc(UI() === 'ms' ? lvl.tm : lvl.t)}</span></button>`;
  }).join('');
  const pin = NODES[curN - first];
  const deco = WDECO.map(([x, y, d]) => `<span class="wdeco" style="left:${x}%;top:${y}%">${d.startsWith('d') ? w.deco[+d[1]] : d}</span>`).join('');
  screen('wmap', `${worldMapSVG(w)}
    <svg class="path" viewBox="0 0 1000 600" preserveAspectRatio="none"><path d="${pathD}" fill="none" stroke="#2E4A1E" stroke-width="30" stroke-linejoin="round" stroke-linecap="round" opacity=".18" transform="translate(0 7)"/>
      <path d="${pathD}" fill="none" stroke="#B9874A" stroke-width="30" stroke-linejoin="round" stroke-linecap="round" transform="translate(0 4)"/>
      <path d="${pathD}" fill="none" stroke="#EBC983" stroke-width="26" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="${pathD}" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="2 18" stroke-linecap="round"/></svg>
    ${deco}${nodes}
    <span class="node-pin anim-bob" style="left:${pin[0]}%;top:${pin[1]}%">${charSVG(w.host)}</span>
    <div class="topbar"><button class="round" data-act="map">⬅</button>
      <span class="title" style="border-bottom:.35rem solid ${w.color}">${w.icon} ${esc(tx(w))}<small>${esc(tx(w.sub))} · ${esc(u('level'))} ${first}–${first + 9}</small></span>
      <span class="spacer"></span><span class="pill">⭐ ${worldStars(wn)}/30</span></div>
    <button class="btn orange big play-cta" data-n="${curN}">▶ ${esc(u('play'))} ${curN}</button>
    ${aacFab()}`);
  const root = $app.firstElementChild;
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    SFX.tap();
    if (b.dataset.n) {
      const n = +b.dataset.n;
      if (!isUnlocked(n)) {
        b.classList.add('anim-wiggle'); setTimeout(() => b.classList.remove('anim-wiggle'), 1600);
        say({ en: `Let's play level ${curN} first!`, ms: `Jom main tahap ${curN} dulu!` });
        return;
      }
      startLevel(n); return;
    }
    const a = b.dataset.act;
    if (a === 'map') go('map'); else if (a === 'aac') openAAC();
  });
};

/* ---------------- sticker album ---------------- */
SCREENS.album = function (wn) {
  wn = wn || 1;
  const first = (wn - 1) * 10 + 1;
  const got = doneCount();
  const cards = LEVELS.slice(first - 1, first + 9).map((l, i) => {
    const n = first + i, v = VOCAB[l.w[0]];
    return isDone(n)
      ? `<button class="scard" data-say="${l.w[0]}"><span class="em">${pic(l.w[0])}</span><span class="lb">${esc(UI() === 'ms' ? l.tm : l.t)}</span></button>`
      : `<div class="scard locked"><span class="em">🔒</span><span class="lb">????</span></div>`;
  }).join('');
  screen('album', `${cloudSVG('c1')}
    <div class="topbar"><button class="round" data-act="home">🏠</button><span class="title">⭐ ${esc(u('stickers'))}<small>${got} / 100</small></span></div>
    <div class="tabs">${WORLDS.map((w) => `<button class="${w.n === wn ? 'on' : ''}" data-w="${w.n}">${w.icon} ${esc(tx(w))}</button>`).join('')}</div>
    <div class="frame"><div class="grid">${cards}</div></div>`);
  $app.firstElementChild.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    SFX.tap();
    if (b.dataset.w) go('album', +b.dataset.w);
    else if (b.dataset.say) { b.classList.add('anim-giggle'); sayWord(b.dataset.say); }
    else if (b.dataset.act === 'home') go('home');
  });
};

/* ---------------- talk board (AAC) — available from every screen ---------------- */
const AAC_COLOR = { stop: '#EE6B6B', no: '#EE6B6B', help: '#8B6FD6', break: '#8B6FD6', yes: '#5DBB63', more: '#5DBB63', finished: '#4AAAA6',
  like: '#F27BA6', happy: '#F27BA6', sad: '#F27BA6', tired: '#F27BA6', sick: '#F27BA6', dislike: '#F27BA6', hug: '#F27BA6', want: '#5DBB63', play: '#5DBB63' };
let aacState = { tab: 'core', phrase: [] };
function aacBtnHTML(id, extraCls) {
  const v = VOCAB[id];
  const L = langs();
  return `<button class="aac-btn ${extraCls || ''}" data-w="${id}" style="--b:${AAC_COLOR[id] || '#F4A24C'}"><b>${pic(id)}</b>${esc(v[L[0]])}${L[1] && v[L[1]] !== v[L[0]] ? `<small>${esc(v[L[1]])}</small>` : ''}</button>`;
}
function phraseText(ids, l) {
  if (ids.length === 2) {
    const k1 = ids.join('+'), k2 = ids.slice().reverse().join('+');
    const p = PHRASES[k1] || PHRASES[k2];
    if (p) return p[l === 'en' ? 0 : 1];
  }
  return ids.map((id) => lw(id, l)).join(' ');
}
function openAAC() {
  const list = aacState.tab === 'core' ? AAC_CORE : aacState.tab === 'more' ? AAC_EXTRA : S.custom.map((c) => c.id);
  const o = overlay(`<div class="aac-head"><h2>💬 ${esc(u('board'))}</h2>
      <div class="aac-tabs"><button class="btn small ${aacState.tab === 'core' ? 'orange' : 'white'}" data-tab="core">${esc(u('core'))}</button>
      <button class="btn small ${aacState.tab === 'more' ? 'orange' : 'white'}" data-tab="more">${esc(u('morew'))}</button>
      ${S.custom.length ? `<button class="btn small ${aacState.tab === 'mine' ? 'orange' : 'white'}" data-tab="mine">${esc(u('mine'))}</button>` : ''}</div>
      <button class="round" data-x>✖</button></div>
    <div class="phrase"><div class="words">${aacState.phrase.length ? aacState.phrase.map((id) => `<span class="w"><b>${pic(id)}</b>${esc(VOCAB[id][langs()[0]])}</span>`).join('') : `<span class="ph">${esc(u('tapwords'))}</span>`}</div>
      <button class="speak-btn" data-speak>▶</button><button class="round" data-del>⌫</button><button class="round" data-clear>🗑️</button></div>
    <div class="aac-grid">${list.map((id) => aacBtnHTML(id)).join('')}</div>`, 'aac');
  o.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-x')) { closeOverlay(); return; }
    if (b.dataset.tab) { aacState.tab = b.dataset.tab; SFX.tap(); openAAC(); return; }
    if (b.hasAttribute('data-del')) { aacState.phrase.pop(); openAAC(); return; }
    if (b.hasAttribute('data-clear')) { aacState.phrase = []; openAAC(); return; }
    if (b.hasAttribute('data-speak')) {
      if (!aacState.phrase.length) return;
      const ids = aacState.phrase.slice();
      say({ en: phraseText(ids, 'en'), ms: phraseText(ids, 'ms') }, { noCaption: true });
      logEvent('aac-phrase', 'aac', ids.join('+'));
      return;
    }
    if (b.dataset.w) {
      const id = b.dataset.w;
      b.classList.remove('anim-giggle'); void b.offsetWidth;
      sayWord(id, { noCaption: true });
      if (aacState.phrase.length < 8) aacState.phrase.push(id);
      S.aac[id] = (S.aac[id] || 0) + 1;
      logEvent('aac', 'aac', id);
      if (LV && LV.onAAC) LV.onAAC(id);
      openAAC();
    }
  });
}
