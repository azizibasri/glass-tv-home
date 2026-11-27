/* Talk & Play — grown-ups area: progress, skills, history, observations, weekly report, settings (blueprint section 8). */
'use strict';

const PT = (en, ms) => (UI() === 'ms' ? ms : en);
const fmtDate = (t) => new Date(t).toLocaleDateString(UI() === 'ms' ? 'ms-MY' : 'en-GB', { day: 'numeric', month: 'short' });
const fmtTime = (t) => new Date(t).toLocaleString(UI() === 'ms' ? 'ms-MY' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const METHOD = {
  tap: ['Picture / tap', 'Gambar / tekan'], 'tap-hint': ['Picture with a hint', 'Gambar dengan bantuan'], picture: ['Picture / pointing', 'Gambar / menunjuk'],
  voice: ['Spoken attempt', 'Cubaan bercakap'], gesture: ['Sign / gesture', 'Isyarat / gerak isyarat'], aac: ['Talk board (AAC)', 'Papan cakap (AAC)'],
};
const mLabel = (m) => (METHOD[m] ? PT(METHOD[m][0], METHOD[m][1]) : m || '—');

/** Skill categories (blueprint "progress categories"), measured from what the child actually did. */
function skillStats() {
  const L = S.log;
  const inW = (e, ws) => ws.includes(LEVELS_WORLD(e.lv || 1));
  const count = (f) => L.filter(f).length;
  const sel = (e) => ['select', 'drag', 'sequence'].includes(e.k);
  return [
    { k: PT('Understanding', 'Kefahaman'), d: PT('Identifies familiar objects, sounds and instructions.', 'Mengenal objek, bunyi dan arahan biasa.'), n: count((e) => sel(e) && inW(e, [1, 2, 4, 5])) },
    { k: PT('Expressing needs', 'Menyatakan keperluan'), d: PT('Communicates MORE, HELP, STOP, NO or BREAK.', 'Menyampaikan LAGI, TOLONG, BERHENTI, TIDAK atau REHAT.'), n: count((e) => ['more', 'help', 'stop', 'no', 'break', 'finished'].includes(e.w) && ['aac', 'request'].includes(e.k)) },
    { k: PT('Vocabulary', 'Kosa kata'), d: PT('Pictures, symbols and words understood or used.', 'Gambar, simbol dan perkataan yang difahami atau digunakan.'), n: new Set(L.filter((e) => e.w && VOCAB[e.w]).map((e) => e.w)).size },
    { k: PT('Speech and sounds', 'Pertuturan dan bunyi'), d: PT('Sounds and spoken words attempted, where relevant.', 'Bunyi dan perkataan yang dicuba, jika berkaitan.'), n: count((e) => e.m === 'voice') + count((e) => e.k === 'imitate') },
    { k: PT('Combining communication', 'Menggabungkan komunikasi'), d: PT('Combines symbols, gestures or words into a fuller message.', 'Menggabungkan simbol, isyarat atau perkataan menjadi mesej lebih lengkap.'), n: count((e) => ['combo', 'sentence', 'aac-phrase'].includes(e.k)) },
    { k: PT('Everyday communication', 'Komunikasi harian'), d: PT('Uses communication during home, school and play.', 'Berkomunikasi di rumah, sekolah dan semasa bermain.'), n: count((e) => inW(e, [8, 10]) && ['social', 'sentence', 'request', 'drag'].includes(e.k)) + S.notes.length },
  ];
}
function level(n) {
  if (!n) return `<span class="tag s0">${PT('Not yet observed', 'Belum diperhatikan')}</span>`;
  if (n < 3) return `<span class="tag s1">${PT('Emerging', 'Mula muncul')}</span>`;
  if (n < 8) return `<span class="tag s2">${PT('Developing', 'Sedang berkembang')}</span>`;
  return `<span class="tag s3">${PT('Often observed', 'Kerap diperhatikan')}</span>`;
}
function exampleRecords() {
  const L = S.log;
  const has = (f) => L.filter(f);
  const fruits = has((e) => ['apple', 'banana', 'orange'].includes(e.w) && e.k !== 'open');
  const more = has((e) => e.w === 'more' && ['aac', 'request'].includes(e.k));
  const help = has((e) => e.w === 'help' && ['aac', 'request', 'social'].includes(e.k));
  const animals = has((e) => ['dog', 'cat', 'cow', 'bird', 'fish', 'duck'].includes(e.w) && e.k === 'select');
  const voice = has((e) => e.m === 'voice');
  const fmt = (arr, f) => (arr.length ? f(arr) : PT('Not yet observed', 'Belum diperhatikan'));
  const words = (arr) => [...new Set(arr.map((e) => VOCAB[e.w] ? VOCAB[e.w][UI()] : e.w))].slice(0, 4).join(', ');
  return [
    [PT('Recognizes fruits', 'Mengenal buah'), fmt(fruits, (a) => PT('Selects ', 'Memilih ') + words(a))],
    [PT('Requests MORE', 'Meminta LAGI'), fmt(more, (a) => PT(`Uses MORE picture (${a.length}×)`, `Guna gambar LAGI (${a.length}×)`))],
    [PT('Requests HELP', 'Meminta TOLONG'), fmt(help, (a) => PT(`Uses HELP symbol (${a.length}×)`, `Guna simbol TOLONG (${a.length}×)`))],
    [PT('Identifies animals', 'Mengenal haiwan'), fmt(animals, (a) => PT('Selects ', 'Memilih ') + words(a))],
    [PT('Uses spoken words', 'Guna perkataan lisan'), fmt(voice, (a) => PT(`Parent marked ${a.length} spoken attempt(s)`, `${a.length} cubaan lisan ditanda`))],
  ];
}
function topAAC(k) {
  return Object.entries(S.aac).filter(([id]) => VOCAB[id]).sort((a, b) => b[1] - a[1]).slice(0, k || 6);
}
function methodCounts(since) {
  const c = { picture: 0, voice: 0, gesture: 0, aac: 0 };
  for (const e of S.log) {
    if (since && e.t < since) continue;
    if (e.m === 'voice') c.voice++;
    else if (e.m === 'gesture') c.gesture++;
    else if (e.m === 'aac') c.aac++;
    else if (['tap', 'tap-hint', 'picture'].includes(e.m)) c.picture++;
  }
  return c;
}

function weeklyReport() {
  const since = Date.now() - 7 * 864e5;
  const wk = S.log.filter((e) => e.t >= since);
  const opened = new Set(wk.filter((e) => e.k === 'open').map((e) => e.lv));
  const completed = new Set(wk.filter((e) => e.k === 'complete').map((e) => e.lv));
  const vocab = [...new Set([...completed].flatMap((n) => LEVELS[n - 1].w))].map((id) => VOCAB[id][UI()]);
  const mc = methodCounts(since);
  const favLv = Object.entries(wk.filter((e) => e.k === 'open').reduce((a, e) => ((a[e.lv] = (a[e.lv] || 0) + 1), a), {}))
    .sort((a, b) => b[1] - a[1]).slice(0, 3).map(([n]) => `${n}. ${UI() === 'ms' ? LEVELS[n - 1].tm : LEVELS[n - 1].t}`);
  const aacWk = wk.filter((e) => e.k === 'aac').reduce((a, e) => ((a[e.w] = (a[e.w] || 0) + 1), a), {});
  const aacTop = Object.entries(aacWk).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id, n]) => `${VOCAB[id] ? VOCAB[id][UI()] : id} (${n})`);
  const notes = S.notes.filter((n) => n.t >= since);
  const worlds = [...new Set([...opened].map((n) => LEVELS_WORLD(n)))];
  const tips = worlds.slice(0, 3).map((w) => '• ' + PARENT_TIPS[w - 1][UI()].replace('{w}', lw(LEVELS[(w - 1) * 10].w[0], UI())));
  const nm = S.child.name || PT('your child', 'anak anda');
  const lines = [
    `Talk & Play — ${PT('weekly summary for', 'ringkasan mingguan untuk')} ${nm}`,
    `${fmtDate(since)} – ${fmtDate(Date.now())}`,
    '',
    `${PT('Activities explored', 'Aktiviti diterokai')}: ${opened.size} ${PT('levels opened', 'tahap dibuka')}, ${completed.size} ${PT('completed', 'selesai')}.`,
    `${PT('New vocabulary met', 'Kosa kata baru ditemui')}: ${vocab.length ? vocab.join(', ') : '—'}`,
    `${PT('Communication methods used', 'Cara komunikasi digunakan')}: ${PT('pictures/pointing', 'gambar/menunjuk')} ${mc.picture}, ${PT('talk board', 'papan cakap')} ${mc.aac}, ${PT('signs/gestures', 'isyarat')} ${mc.gesture}, ${PT('spoken attempts', 'cubaan lisan')} ${mc.voice}.`,
    `${PT('Favourite activities', 'Aktiviti kegemaran')}: ${favLv.length ? favLv.join('; ') : '—'}`,
    `${PT('Talk board favourites', 'Kegemaran papan cakap')}: ${aacTop.length ? aacTop.join(', ') : '—'}`,
    '',
    `${PT('Parent observations', 'Pemerhatian ibu bapa')}:`,
    ...(notes.length ? notes.map((n) => `• ${fmtDate(n.t)} — ${n.method}${n.context ? ' @ ' + n.context : ''}: ${n.text}`) : ['• —']),
    '',
    `${PT('Suggested real-life practice', 'Cadangan latihan harian')}:`,
    ...(tips.length ? tips : ['• ' + PARENT_TIPS[0][UI()]]),
    '',
    PT('This summary describes activities and observed communication. It is not a diagnosis or clinical score; please discuss it with your child\'s speech-language therapist.',
      'Ringkasan ini menerangkan aktiviti dan komunikasi yang diperhatikan. Ia bukan diagnosis atau skor klinikal; sila bincang dengan ahli terapi pertuturan anak anda.'),
  ];
  return lines.join('\n');
}

const DASH_TABS = [['overview', '📊', 'Overview', 'Ringkasan'], ['skills', '🧩', 'Skills', 'Kemahiran'], ['history', '🕘', 'Activity history', 'Sejarah aktiviti'],
  ['notes', '📝', 'Observations', 'Pemerhatian'], ['report', '📅', 'Weekly report', 'Laporan mingguan'], ['settings', '⚙️', 'Settings', 'Tetapan'], ['about', 'ℹ️', 'About', 'Tentang']];

SCREENS.parent = function (tab) {
  tab = tab || 'overview';
  let main = '';
  const nm = esc(S.child.name || PT('Your child', 'Anak anda'));
  if (tab === 'overview') {
    const mc = methodCounts();
    const attempts = S.log.filter((e) => ['attempt', 'request', 'social', 'aac', 'choice', 'sentence', 'combo', 'imitate'].includes(e.k)).length;
    const bars = WORLDS.map((w) => {
      const d = LEVELS.slice((w.n - 1) * 10, w.n * 10).filter((l, i) => isDone((w.n - 1) * 10 + i + 1)).length;
      return `<div class="r"><span>${w.icon} ${esc(tx(w))}</span><span class="t"><i style="width:${d * 10}%;background:${w.color}"></i></span><span>${d}/10</span></div>`;
    }).join('');
    const recent = Object.entries(S.progress).filter(([, p]) => p.done).sort((a, b) => (b[1].completed || 0) - (a[1].completed || 0)).slice(0, 6)
      .map(([n, p]) => `<span>${VOCAB[LEVELS[n - 1].w[0]].e} ${esc(UI() === 'ms' ? LEVELS[n - 1].tm : LEVELS[n - 1].t)} ${'⭐'.repeat(p.stars)}</span>`).join('');
    main = `<h1>${nm}</h1><p class="lead">${PT('What your child is exploring, and how they are communicating. Observations, not a diagnosis.', 'Apa yang anak terokai dan bagaimana mereka berkomunikasi. Pemerhatian, bukan diagnosis.')}</p>
      <div class="kpis"><div class="kpi"><b>${doneCount()}<small style="font-size:1rem">/100</small></b><span>${PT('Activities completed', 'Aktiviti selesai')}</span></div>
        <div class="kpi"><b>⭐ ${totalStars()}</b><span>${PT('Stars earned', 'Bintang diperoleh')}</span></div>
        <div class="kpi"><b>${attempts}</b><span>${PT('Communication attempts', 'Cubaan berkomunikasi')}</span></div>
        <div class="kpi"><b>${Object.values(S.aac).reduce((a, b) => a + b, 0)}</b><span>${PT('Talk board selections', 'Pilihan papan cakap')}</span></div></div>
      <div class="two"><div class="box"><h3>${PT('Progress by world', 'Kemajuan mengikut dunia')}</h3><div class="bars">${bars}</div></div>
      <div><div class="box"><h3>${PT('How your child communicates', 'Cara anak berkomunikasi')}</h3><div class="bars">
        ${[['picture', '#F4A24C'], ['aac', '#E9609A'], ['gesture', '#8B6FD6'], ['voice', '#4AAAA6']].map(([k, c]) => {
          const tot = Math.max(1, mc.picture + mc.aac + mc.gesture + mc.voice);
          return `<div class="r" style="grid-template-columns:11rem 1fr 3rem"><span>${mLabel(k)}</span><span class="t"><i style="width:${(mc[k] / tot) * 100}%;background:${c}"></i></span><span>${mc[k]}</span></div>`;
        }).join('')}</div></div>
        <div class="box"><h3>${PT('Frequently selected symbols', 'Simbol kerap dipilih')}</h3><div class="fav">${topAAC().map(([id, n]) => `<span>${VOCAB[id].e} ${esc(VOCAB[id][UI()])} · ${n}</span>`).join('') || '—'}</div></div>
        <div class="box"><h3>${PT('Recent achievements', 'Pencapaian terkini')}</h3><div class="fav">${recent || '—'}</div></div></div></div>`;
  } else if (tab === 'skills') {
    main = `<h1>${PT('Skills', 'Kemahiran')}</h1><p class="lead">${PT('Each category describes what has been observed in the app and in your notes. A strong result in one skill is not proof of mastery in another.', 'Setiap kategori menerangkan apa yang diperhatikan dalam aplikasi dan catatan anda. Prestasi dalam satu kemahiran bukan bukti penguasaan kemahiran lain.')}</p>
      <div class="box"><table class="tbl"><tr><th>${PT('Category', 'Kategori')}</th><th>${PT('What parents can review', 'Apa yang boleh disemak')}</th><th>${PT('Observed', 'Diperhatikan')}</th></tr>
        ${skillStats().map((s) => `<tr><td><b>${esc(s.k)}</b></td><td>${esc(s.d)}</td><td>${level(s.n)}</td></tr>`).join('')}</table></div>
      <div class="box"><h3>${PT('Progress record', 'Rekod kemajuan')}</h3><table class="tbl"><tr><th>${PT('Skill', 'Kemahiran')}</th><th>${PT('Latest observation', 'Pemerhatian terkini')}</th></tr>
        ${exampleRecords().map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</table></div>`;
  } else if (tab === 'history') {
    const KIND = { open: ['Opened', 'Dibuka'], complete: ['Completed', 'Selesai'], attempt: ['Communicated', 'Berkomunikasi'], aac: ['Talk board', 'Papan cakap'], 'aac-phrase': ['Talk board message', 'Mesej papan cakap'],
      select: ['Selected', 'Memilih'], request: ['Requested', 'Meminta'], social: ['Social', 'Sosial'], choice: ['Chose', 'Memilih'], sentence: ['Sentence', 'Ayat'], combo: ['Combined words', 'Gabung perkataan'],
      imitate: ['Copied an action', 'Meniru aksi'], drag: ['Moved an object', 'Mengalih objek'], sequence: ['Ordered pictures', 'Menyusun gambar'], explore: ['Explored', 'Meneroka'], play: ['Played', 'Bermain'], break: ['Took a break', 'Berehat'] };
    const rows = S.log.slice(-80).reverse().map((e) => {
      const w = e.w && VOCAB[e.w] ? `${VOCAB[e.w].e} ${VOCAB[e.w][UI()]}` : esc(e.w);
      const k = KIND[e.k] ? PT(KIND[e.k][0], KIND[e.k][1]) : e.k;
      return `<tr><td>${fmtTime(e.t)}</td><td>${e.lv ? e.lv + '. ' + esc(UI() === 'ms' ? LEVELS[e.lv - 1].tm : LEVELS[e.lv - 1].t) : '—'}</td><td>${esc(k)}</td><td>${w}</td><td>${e.m ? esc(mLabel(e.m)) : ''}</td></tr>`;
    }).join('');
    main = `<h1>${PT('Activity history', 'Sejarah aktiviti')}</h1><p class="lead">${PT('The latest 80 events, newest first. Kept only on this device.', '80 peristiwa terkini. Disimpan dalam peranti ini sahaja.')}</p>
      <div class="box"><table class="tbl"><tr><th>${PT('When', 'Bila')}</th><th>${PT('Activity', 'Aktiviti')}</th><th>${PT('What', 'Apa')}</th><th>${PT('Word', 'Perkataan')}</th><th>${PT('How', 'Cara')}</th></tr>${rows || '<tr><td colspan="5">—</td></tr>'}</table></div>`;
  } else if (tab === 'notes') {
    const methods = [PT('Spoken word', 'Perkataan lisan'), PT('Sound', 'Bunyi'), PT('Sign / gesture', 'Isyarat'), PT('Pointing', 'Menunjuk'), PT('Picture / AAC', 'Gambar / AAC'), PT('Eye gaze', 'Pandangan mata')];
    const ctx = [PT('Home', 'Rumah'), PT('School', 'Sekolah'), PT('Play', 'Bermain'), PT('Outing', 'Di luar'), PT('Meal time', 'Waktu makan'), PT('Therapy', 'Terapi')];
    main = `<h1>${PT('Observations', 'Pemerhatian')}</h1><p class="lead">${PT('Notice communication outside the app too. These notes appear in the weekly report.', 'Perhatikan komunikasi di luar aplikasi juga. Catatan ini muncul dalam laporan mingguan.')}</p>
      <div class="box"><h3>${PT('Add an observation', 'Tambah pemerhatian')}</h3>
        <div class="row" style="margin-bottom:.6rem"><select class="field" id="nm" style="width:auto">${methods.map((m) => `<option>${esc(m)}</option>`).join('')}</select>
        <select class="field" id="nc" style="width:auto">${ctx.map((m) => `<option>${esc(m)}</option>`).join('')}</select></div>
        <textarea id="nt" placeholder="${esc(PT('e.g. Pointed to the cup and said "a" for air at lunch.', 'cth. Tunjuk cawan dan sebut "a" untuk air semasa makan tengah hari.'))}"></textarea>
        <div class="row end"><button class="btn green small" data-addnote>＋ ${PT('Save note', 'Simpan catatan')}</button></div></div>
      <div class="box"><table class="tbl"><tr><th>${PT('Date', 'Tarikh')}</th><th>${PT('Method', 'Cara')}</th><th>${PT('Context', 'Konteks')}</th><th>${PT('Observation', 'Pemerhatian')}</th><th></th></tr>
        ${S.notes.slice().reverse().map((n, i) => `<tr><td>${fmtDate(n.t)}</td><td>${esc(n.method)}</td><td>${esc(n.context)}</td><td>${esc(n.text)}</td><td><button class="round" style="width:2.6rem;height:2.6rem;font-size:1.1rem" data-delnote="${S.notes.length - 1 - i}">🗑️</button></td></tr>`).join('') || '<tr><td colspan="5">—</td></tr>'}</table></div>`;
  } else if (tab === 'report') {
    main = `<h1>${PT('Weekly report', 'Laporan mingguan')}</h1><p class="lead">${PT('Share it with your child\'s speech-language therapist or teacher.', 'Kongsi dengan ahli terapi pertuturan atau guru anak anda.')}</p>
      <div class="box"><pre class="report" id="rep">${esc(weeklyReport())}</pre>
      <div class="row end"><button class="btn blue small" data-share>📤 ${PT('Share / export', 'Kongsi / eksport')}</button></div></div>`;
  } else if (tab === 'settings') {
    const ui = UI();
    const sw = (key, en, ms, sub) => `<div class="toggle"><span>${PT(en, ms)}<small>${sub || ''}</small></span><button class="switch ${S.settings[key] ? 'on' : ''}" data-sw="${key}"></button></div>`;
    const chip = (g, v, l, on) => `<button class="chip ${on ? 'on' : ''}" data-g="${g}" data-v="${v}">${l}</button>`;
    main = `<h1>${PT('Settings', 'Tetapan')}</h1>
      <div class="two"><div>
      <div class="box"><h3>${PT('Child profile', 'Profil anak')}</h3>
        <input class="field" id="cname" maxlength="20" value="${esc(S.child.name)}" placeholder="${PT('First name', 'Nama panggilan')}">
        <div class="chips" style="margin-top:.8rem">${['2-3', '3-4', '4-5', '5-6'].map((a) => chip('age', a, a.replace('-', '–'), S.child.age === a)).join('')}</div></div>
      <div class="box"><h3>${PT('Language', 'Bahasa')}</h3>
        <p class="tiny">${PT('Words and voice', 'Perkataan dan suara')}</p>
        <div class="chips">${chip('lang', 'en', 'English', S.settings.lang === 'en')}${chip('lang', 'ms', 'Bahasa Malaysia', S.settings.lang === 'ms')}${chip('lang', 'both', PT('Both', 'Kedua-duanya'), S.settings.lang === 'both')}</div>
        <p class="tiny" style="margin-top:.8rem">${PT('App text', 'Teks aplikasi')}</p>
        <div class="chips">${chip('ui', 'en', 'English', ui === 'en')}${chip('ui', 'ms', 'Bahasa Malaysia', ui === 'ms')}</div>
        <p class="tiny" style="margin-top:.6rem">${PT('Switching language never loses progress.', 'Menukar bahasa tidak menghilangkan kemajuan.')}</p></div>
      <div class="box"><h3>${PT('My words for the talk board', 'Perkataan saya untuk papan cakap')}</h3>
        <div class="row"><input class="field" id="ce" style="width:5rem;text-align:center" maxlength="4" placeholder="🙂">
        <input class="field" id="cen" style="flex:1" maxlength="24" placeholder="English"><input class="field" id="cms" style="flex:1" maxlength="24" placeholder="Bahasa Malaysia"></div>
        <div class="row end"><button class="btn green small" data-addword>＋ ${PT('Add word', 'Tambah perkataan')}</button></div>
        <div class="fav">${S.custom.map((c, i) => `<span>${esc(c.e)} ${esc(c.en)} / ${esc(c.ms)} <button data-delword="${i}">✖</button></span>`).join('')}</div></div>
      </div><div>
      <div class="box"><h3>${PT('Sensory settings', 'Tetapan deria')}</h3>
        ${sw('effects', 'Sound effects', 'Kesan bunyi')}${sw('celebrate', 'Celebrations and confetti', 'Sambutan dan konfeti')}
        ${sw('reduced', 'Reduce motion', 'Kurangkan pergerakan')}${sw('slow', 'Slower voice', 'Suara lebih perlahan')}
        ${sw('calm', 'Calm colours', 'Warna tenang', PT('Softer, paler colours for children who find bright colours too much.', 'Warna lebih lembut untuk kanak-kanak yang sensitif kepada warna terang.'))}</div>
      <div class="box"><h3>${PT('Voice', 'Suara')}</h3>
        <div class="chips">${chip('voiceStyle', 'teacher', PT('Friendly teacher (sing-song)', 'Cikgu mesra (berlagu)'), S.settings.voiceStyle !== 'natural')}${chip('voiceStyle', 'natural', PT('Natural', 'Biasa'), S.settings.voiceStyle === 'natural')}</div>
        ${voicePicker('en', 'English')}${voicePicker('ms', 'Bahasa Malaysia')}
        <p class="tiny" style="margin-top:.6rem">${PT('Voices come from this device\'s text-to-speech. More voices: Android Settings → Text-to-speech → Install voice data.', 'Suara daripada teks-ke-pertuturan peranti. Lebih banyak suara: Tetapan Android → Teks-ke-pertuturan → Pasang data suara.')}</p></div>
      <div class="box"><h3>${PT('Levels', 'Tahap')}</h3>${sw('unlockAll', 'Open all 100 levels', 'Buka semua 100 tahap', PT('For therapists and older children. Children can always skip a step inside a level.', 'Untuk ahli terapi dan kanak-kanak lebih besar. Anak sentiasa boleh langkau dalam tahap.'))}</div>
      <div class="box"><h3>${PT('Privacy and data', 'Privasi dan data')}</h3>
        <p class="tiny">${PT('Everything stays on this device. No account, no advertising, no voice recordings, nothing is sent anywhere.', 'Semua disimpan dalam peranti ini. Tiada akaun, tiada iklan, tiada rakaman suara, tiada apa dihantar.')}</p>
        <div class="row" style="margin-top:.8rem"><button class="btn blue small" data-export>📤 ${PT('Export data', 'Eksport data')}</button>
        <button class="btn pink small" data-wipe>🗑️ ${PT('Delete all data', 'Padam semua data')}</button></div></div>
      </div></div>`;
  } else {
    main = `<h1>${PT('About Talk & Play', 'Tentang Talk & Play')}</h1>
      <div class="box"><p><b>${PT('Every Child Can Communicate.', 'Setiap Kanak-kanak Boleh Berkomunikasi.')}</b></p>
      <p>${PT('100 learning levels in 10 worlds, an always-available talk board, English and Bahasa Malaysia, and this grown-ups area.', '100 tahap dalam 10 dunia, papan cakap yang sentiasa ada, Bahasa Inggeris dan Bahasa Malaysia, dan ruang ibu bapa ini.')}</p>
      <p>${PT('Core principle: speech is encouraged, but every communication method is accepted. A child is never blocked because they cannot say a word: every step can be done by tapping a picture, signing or using the talk board, and every step can be skipped.', 'Prinsip utama: pertuturan digalakkan, tetapi setiap cara komunikasi diterima. Anak tidak pernah tersekat kerana tidak dapat menyebut perkataan: setiap langkah boleh dibuat dengan menekan gambar, isyarat atau papan cakap, dan boleh dilangkau.')}</p></div>
      <div class="box"><h3>${PT('Clinical and product disclaimer', 'Penafian klinikal dan produk')}</h3>
      <p class="tiny">${PT('Talk & Play is not a validated therapy programme and does not promise that a child will start speaking. The activities, vocabulary and voice are a starting point and should be reviewed with qualified speech-language therapists, including professionals experienced in autism and AAC. The app complements, and does not replace, individualised professional support.', 'Talk & Play bukan program terapi yang disahkan dan tidak menjanjikan anak akan mula bercakap. Aktiviti, kosa kata dan suara ialah titik permulaan dan patut disemak bersama ahli terapi pertuturan bertauliah, termasuk profesional berpengalaman dalam autisme dan AAC. Aplikasi ini melengkapi, bukan menggantikan, sokongan profesional individu.')}</p>
      <p class="tiny">${PT('Voice uses the text-to-speech engine on this device. For Bahasa Malaysia, install the Malay voice in Android Settings → Text-to-speech.', 'Suara menggunakan enjin teks-ke-pertuturan peranti ini. Untuk Bahasa Malaysia, pasang suara Melayu di Tetapan Android → Teks-ke-pertuturan.')}</p>
      <p class="tiny">Version 1.0.0</p></div>`;
  }
  screen('dash', `<nav class="side"><h3>🔓 ${esc(u('grownups'))}</h3>
      ${DASH_TABS.map(([k, e, en, ms]) => `<button class="${k === tab ? 'on' : ''}" data-tab="${k}">${e} ${PT(en, ms)}</button>`).join('')}
      <span style="flex:1"></span><button data-home>🏠 ${PT('Back to the game', 'Kembali ke permainan')}</button></nav>
    <div class="main">${main}</div>`);
  const root = $app.firstElementChild;
  const cn = $('#cname'); if (cn) cn.addEventListener('change', () => { S.child.name = cn.value.trim().slice(0, 20); save(); });
  $$('select[data-voice]').forEach((sel) => sel.addEventListener('change', () => {
    S.settings[sel.dataset.voice === 'en' ? 'voiceEn' : 'voiceMs'] = sel.value; save(); applyVoices();
  }));
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.tab) { go('parent', b.dataset.tab); return; }
    if (b.hasAttribute('data-home')) { go('home'); return; }
    if (b.dataset.sw) { S.settings[b.dataset.sw] = !S.settings[b.dataset.sw]; save(); go('parent', tab); return; }
    if (b.dataset.vtest) { const l = b.dataset.vtest; say(l === 'en' ? { en: 'Hi friend! Can you say ball? Ball!' } : { ms: 'Hai kawan! Boleh sebut bola? Bola!' }, { only: l, noCaption: true }); return; }
    if (b.dataset.g) { if (['lang', 'ui', 'voiceStyle'].includes(b.dataset.g)) S.settings[b.dataset.g] = b.dataset.v; else S.child[b.dataset.g] = b.dataset.v; save(); go('parent', tab); return; }
    if (b.hasAttribute('data-addnote')) {
      const t = $('#nt').value.trim(); if (!t) return;
      S.notes.push({ t: Date.now(), method: $('#nm').value, context: $('#nc').value, text: t.slice(0, 500) }); save(); go('parent', 'notes'); return;
    }
    if (b.dataset.delnote) { S.notes.splice(+b.dataset.delnote, 1); save(); go('parent', 'notes'); return; }
    if (b.hasAttribute('data-addword')) {
      const em = $('#ce').value.trim() || '⭐', en = $('#cen').value.trim(), ms = $('#cms').value.trim() || en;
      if (!en) { toast(PT('Type the English word first.', 'Taip perkataan Inggeris dulu.')); return; }
      S.custom.push({ id: 'c' + Date.now(), e: em, en, ms }); registerCustomWords(); save(); go('parent', 'settings'); return;
    }
    if (b.dataset.delword) { S.custom.splice(+b.dataset.delword, 1); save(); go('parent', 'settings'); return; }
    if (b.hasAttribute('data-share')) { share('Talk & Play weekly report', weeklyReport()); return; }
    if (b.hasAttribute('data-export')) { share('Talk & Play data export', JSON.stringify({ child: S.child, settings: S.settings, progress: S.progress, notes: S.notes, aac: S.aac, log: S.log }, null, 1)); return; }
    if (b.hasAttribute('data-wipe')) {
      const o = overlay(`<h2>${PT('Delete all data?', 'Padam semua data?')}</h2><p>${PT('Progress, stickers, notes and settings will be removed from this device. This cannot be undone.', 'Kemajuan, pelekat, catatan dan tetapan akan dibuang dari peranti ini. Tidak boleh dibatalkan.')}</p>
        <div class="row end"><button class="btn white small" data-no>${PT('Cancel', 'Batal')}</button><button class="btn pink small" data-yes>🗑️ ${PT('Delete', 'Padam')}</button></div>`, 'gate');
      $('[data-no]', o).onclick = closeOverlay;
      $('[data-yes]', o).onclick = () => { try { localStorage.removeItem(STORE_KEY); } catch (er) { /* ignore */ } S = DEFAULT_STATE(); setupPage = 0; go('setup'); };
    }
  });
};
function voicePicker(lang, label) {
  let list = [];
  try { if (window.Native && window.Native.voices) list = JSON.parse(window.Native.voices(lang)); } catch (e) { list = []; }
  const cur = S.settings[lang === 'en' ? 'voiceEn' : 'voiceMs'] || '';
  const opts = [`<option value="">${PT('Automatic (friendly female voice)', 'Automatik (suara wanita mesra)')}</option>`]
    .concat(list.map((v) => `<option value="${esc(v.name)}" ${v.name === cur ? 'selected' : ''}>${esc(v.name)}${v.net ? ' (online)' : ''}</option>`));
  return `<div class="row" style="margin-top:.7rem"><b style="width:100%">${label}</b>
    <select class="field" data-voice="${lang}" style="flex:1;width:auto">${opts.join('')}</select>
    <button class="btn blue small" data-vtest="${lang}">🔊</button></div>`;
}
function share(subject, text) {
  if (window.Native) { window.Native.share(subject, text); return; }
  try { navigator.clipboard.writeText(text); toast('Copied'); } catch (e) { toast('—'); }
}
