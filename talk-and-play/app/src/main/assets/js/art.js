/* Talk & Play — artwork drawn in code (SVG): the five friends, floating islands, scenery. Nothing is downloaded. */
'use strict';

const PALETTE = {
  toto: { body: '#F4A24C', dark: '#E08A2E', belly: '#FFF1DC', inner: '#F6B9B0', mark: '#7A4A22' },
  mimi: { body: '#6FB6EC', dark: '#4F98D3', belly: '#E8F5FF', inner: '#F59BC0', mark: '#3A79B5' },
  bobo: { body: '#B07A4F', dark: '#94623B', belly: '#EBCDA8', inner: '#E2A98A', mark: '#6B4226' },
  kiki: { body: '#9C6B45', dark: '#7F5434', belly: '#F3D5B0', inner: '#F0C29A', mark: '#5B3A22' },
  lala: { body: '#A9B8E8', dark: '#8C9DD6', belly: '#E6EBFF', inner: '#F5B5CF', mark: '#6D7FBF' },
};

let CHAR_SEQ = 0;
const IRIS = { toto: '#8A5320', mimi: '#2C64B0', bobo: '#5A3520', kiki: '#4A2C16', lala: '#4B4598' };

/**
 * A friend as a soft-shaded, 3D-looking SVG. mood: happy | wow | sleep | sad.
 * Shading: radial gradients lit from the top left, contact shadows, glossy highlights.
 * The right arm is a separate group (.arm-r) so CSS can make it wave.
 */
function charSVG(kind, mood) {
  if (typeof CHAR_IMG !== 'undefined' && CHAR_IMG.has(kind)) {
    return `<img class="char char-${kind} clay mood-${mood || 'happy'}" src="img/char-${kind}.webp" alt="" draggable="false">`;
  }
  return charDrawn(kind, mood);
}

/** The drawn (SVG) version, kept for any friend without a clay figure. */
function charDrawn(kind, mood) {
  const c = PALETTE[kind] || PALETTE.toto;
  mood = mood || 'happy';
  const id = 'k' + (++CHAR_SEQ);
  const g = (name) => `url(#${id}${name})`;
  const lit = shade(c.body, 38), deep = shade(c.body, -30);
  const defs = `<defs>
    <radialGradient id="${id}b" cx=".36" cy=".28" r=".8"><stop offset="0" stop-color="${lit}"/><stop offset=".5" stop-color="${c.body}"/><stop offset="1" stop-color="${deep}"/></radialGradient>
    <radialGradient id="${id}l" cx=".35" cy=".25" r=".85"><stop offset="0" stop-color="${shade(c.dark, 30)}"/><stop offset=".55" stop-color="${c.dark}"/><stop offset="1" stop-color="${shade(c.dark, -32)}"/></radialGradient>
    <radialGradient id="${id}y" cx=".42" cy=".28" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="${c.belly}"/><stop offset="1" stop-color="${shade(c.belly, -16)}"/></radialGradient>
    <radialGradient id="${id}i" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="${shade(c.inner, 30)}"/><stop offset="1" stop-color="${shade(c.inner, -22)}"/></radialGradient>
    <radialGradient id="${id}e" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".75" stop-color="#F3F6FB"/><stop offset="1" stop-color="#C9D3E2"/></radialGradient>
    <radialGradient id="${id}r" cx=".42" cy=".62" r=".6"><stop offset="0" stop-color="${shade(IRIS[kind] || '#5A3520', 45)}"/><stop offset=".55" stop-color="${IRIS[kind] || '#5A3520'}"/><stop offset="1" stop-color="#140D08"/></radialGradient>
    <radialGradient id="${id}n" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#B0705A"/><stop offset=".6" stop-color="#5E2E1A"/><stop offset="1" stop-color="#2E140A"/></radialGradient>
    <linearGradient id="${id}m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(c.mark, 25)}"/><stop offset="1" stop-color="${shade(c.mark, -25)}"/></linearGradient>
    <filter id="${id}f" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.6"/></filter>
    <filter id="${id}F" x="-40%" y="-80%" width="180%" height="260%"><feGaussianBlur stdDeviation="6"/></filter>
  </defs>`;
  const blur = g('f'), blurBig = g('F');

  let ears = '', extra = '', muzzle = '', back = '';
  if (kind === 'toto' || kind === 'bobo') {
    ears = [52, 148].map((x) => `<circle cx="${x}" cy="46" r="25" fill="${g('b')}"/>
      <circle cx="${x}" cy="47" r="14" fill="${g('i')}"/>
      <ellipse cx="${x}" cy="54" rx="12" ry="5" fill="#000" opacity=".12" filter="${blur}"/>`).join('');
  }
  if (kind === 'mimi') {
    ears = [[72, -10], [128, 10]].map(([x, r]) => `<g transform="rotate(${r} ${x} 52)">
      <ellipse cx="${x}" cy="20" rx="18" ry="45" fill="${g('b')}"/>
      <ellipse cx="${x}" cy="23" rx="9.5" ry="33" fill="${g('i')}"/>
      <ellipse cx="${x - 7}" cy="4" rx="4" ry="14" fill="#fff" opacity=".35" filter="${blur}"/></g>`).join('');
  }
  if (kind === 'kiki') {
    ears = [34, 166].map((x) => `<circle cx="${x}" cy="94" r="23" fill="${g('b')}"/><circle cx="${x}" cy="95" r="13.5" fill="${g('i')}"/>`).join('');
    back = `<path d="M150 192 C 194 192, 200 148, 172 143 C 154 140, 156 164, 172 162" fill="none" stroke="${deep}" stroke-width="12" stroke-linecap="round"/>
      <path d="M150 192 C 194 192, 200 148, 172 143 C 154 140, 156 164, 172 162" fill="none" stroke="${c.body}" stroke-width="8" stroke-linecap="round"/>
      <path d="M160 188 C 186 186, 192 156, 176 148" fill="none" stroke="${lit}" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>`;
  }
  if (kind === 'lala') {
    ears = [[34, 96], [166, 96]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="35" ry="46" fill="${g('l')}"/>
      <ellipse cx="${x + (x < 100 ? 4 : -4)}" cy="${y + 2}" rx="23" ry="32" fill="${g('i')}"/>`).join('');
  }
  if (kind === 'kiki') {
    muzzle = `<path d="M100 74 C 84 58, 52 66, 56 96 C 58 124, 80 138, 100 138 C 120 138, 142 124, 144 96 C 148 66, 116 58, 100 74 Z" fill="${g('y')}"/>`;
  } else if (kind === 'lala') {
    const trunk = 'M100 102 C 86 104, 86 128, 90 144 C 94 160, 84 170, 74 166';
    muzzle = `<path d="${trunk}" fill="none" stroke="${deep}" stroke-width="26" stroke-linecap="round"/>
      <path d="${trunk}" fill="none" stroke="${c.body}" stroke-width="21" stroke-linecap="round"/>
      <path d="M94 108 C 84 114, 84 132, 87 144" fill="none" stroke="${lit}" stroke-width="5" stroke-linecap="round" opacity=".8"/>
      <g stroke="${c.dark}" stroke-width="2" stroke-linecap="round" opacity=".7"><path d="M84 128 h10"/><path d="M85 138 h10"/><path d="M86 148 h9"/></g>`;
  } else {
    muzzle = `<ellipse cx="100" cy="118" rx="37" ry="25" fill="#000" opacity=".1" filter="${blur}"/><ellipse cx="100" cy="116" rx="36" ry="24" fill="${g('y')}"/>`;
  }
  if (kind === 'toto') {
    extra = `<g stroke="${g('m')}" stroke-width="6.5" stroke-linecap="round">
      <path d="M80 42 L84 60"/><path d="M93 38 L94 56"/><path d="M107 38 L106 56"/><path d="M120 42 L116 60"/></g>
      <g stroke="${c.mark}" stroke-width="5.5" stroke-linecap="round" opacity=".85"><path d="M40 84 L56 90"/><path d="M42 98 L56 100"/><path d="M160 84 L144 90"/><path d="M158 98 L144 100"/></g>`;
  }
  if (kind === 'mimi') extra = `<path d="M94 40 Q100 28 106 40" stroke="${c.mark}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  if (kind === 'bobo') extra = `<ellipse cx="100" cy="46" rx="14" ry="6" fill="${shade(c.body, 18)}" opacity=".7"/>`;
  if (kind === 'lala') extra = `<circle cx="100" cy="38" r="7" fill="#FFD66B"/><circle cx="98" cy="36" r="2.5" fill="#fff" opacity=".8"/>`;

  // eyes: glossy sclera, gradient iris, big catch-lights
  let eyes;
  if (mood === 'sleep') {
    eyes = [78, 122].map((x) => `<path d="M${x - 13} 96 Q${x} 108 ${x + 13} 96" stroke="#263450" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('');
  } else {
    eyes = `<g class="eyes">${[78, 122].map((x) => `
      <ellipse cx="${x}" cy="96" rx="16" ry="18" fill="#000" opacity=".16" filter="${blur}"/>
      <ellipse cx="${x}" cy="94" rx="15" ry="17" fill="${g('e')}"/>
      <circle cx="${x + 2}" cy="97" r="11" fill="${g('r')}"/>
      <circle cx="${x + 2}" cy="98" r="5.5" fill="#0D0907"/>
      <ellipse cx="${x + 6}" cy="91" rx="4.6" ry="4" fill="#fff"/>
      <circle cx="${x - 2}" cy="102" r="2" fill="#fff" opacity=".9"/>
      <path d="M${x - 14} 86 Q${x} 74 ${x + 14} 86" stroke="#263450" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".55"/>`).join('')}</g>`;
  }
  const mx = kind === 'lala' ? 116 : 100;
  const my = kind === 'lala' ? 122 : kind === 'kiki' ? 122 : 126;
  let mouth;
  if (mood === 'wow') mouth = `<ellipse cx="${mx}" cy="${my + 3}" rx="10" ry="11" fill="#5E1F24"/><ellipse cx="${mx}" cy="${my + 8}" rx="6" ry="4.5" fill="#F28B8B"/><ellipse cx="${mx - 3}" cy="${my - 3}" rx="3" ry="1.6" fill="#fff" opacity=".4"/>`;
  else if (mood === 'sad') mouth = `<path d="M${mx - 12} ${my + 6} Q${mx} ${my - 4} ${mx + 12} ${my + 6}" stroke="#5E2E1A" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  else if (kind === 'lala') mouth = `<path d="M108 120 Q117 130 126 120" stroke="#4A3C7A" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  else mouth = `<path d="M86 ${my} Q93 ${my + 10} 100 ${my} Q107 ${my + 10} 114 ${my}" stroke="#5E2E1A" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  const ny = kind === 'kiki' ? 112 : 110;
  const nose = kind === 'lala' ? '' : `<ellipse cx="100" cy="${ny + 2}" rx="9" ry="6.5" fill="#000" opacity=".15" filter="${blur}"/>
    <ellipse cx="100" cy="${ny}" rx="9" ry="6.6" fill="${g('n')}"/><ellipse cx="97" cy="${ny - 2.5}" rx="3.4" ry="1.8" fill="#fff" opacity=".75"/>`;
  const cheeks = `<ellipse cx="54" cy="120" rx="12" ry="8" fill="#FF7F98" opacity=".5" filter="${blur}"/><ellipse cx="146" cy="120" rx="12" ry="8" fill="#FF7F98" opacity=".5" filter="${blur}"/>`;
  const zz = mood === 'sleep' ? `<text x="160" y="40" font-size="28" font-weight="800" fill="#6D7FBF">z</text><text x="176" y="20" font-size="20" font-weight="800" fill="#6D7FBF">z</text>` : '';

  return `<svg class="char char-${kind}" viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${defs}
    <ellipse class="shadow" cx="100" cy="232" rx="60" ry="9" fill="#1C2740" opacity=".28" filter="${blurBig}"/>
    ${back}
    <g class="body">
      ${[72, 128].map((x) => `<ellipse cx="${x}" cy="225" rx="21" ry="12" fill="${g('l')}"/><ellipse cx="${x}" cy="228" rx="11" ry="5" fill="${g('i')}" opacity=".8"/>`).join('')}
      <ellipse cx="100" cy="186" rx="53" ry="45" fill="${g('b')}"/>
      <ellipse cx="100" cy="196" rx="33" ry="30" fill="${g('y')}"/>
      <ellipse cx="100" cy="150" rx="46" ry="12" fill="#000" opacity=".22" filter="${blurBig}"/>
      <ellipse class="arm-l" cx="54" cy="184" rx="14.5" ry="25" fill="${g('l')}" transform="rotate(20 54 184)"/>
      <g class="arm-r"><ellipse cx="146" cy="184" rx="14.5" ry="25" fill="${g('l')}" transform="rotate(-20 146 184)"/></g>
    </g>
    <g class="head">
      ${ears}
      <ellipse cx="100" cy="98" rx="68" ry="62" fill="${g('b')}"/>
      ${extra}${muzzle}${cheeks}${eyes}${nose}${mouth}
      <ellipse cx="72" cy="58" rx="24" ry="13" fill="#fff" opacity=".42" filter="${blur}" transform="rotate(-24 72 58)"/>
      <ellipse cx="60" cy="54" rx="5" ry="3" fill="#fff" opacity=".7"/>
      <path d="M150 70 Q168 96 158 128" stroke="#fff" stroke-width="4" fill="none" opacity=".18" stroke-linecap="round"/>
      ${zz}
    </g>
  </svg>`;
}

/** Round avatar (like the character picker row). */
function avatarHTML(kind, cls) {
  const face = typeof CHAR_IMG !== 'undefined' && CHAR_IMG.has(kind) ? `<img class="avface" src="img/avatar-${kind}.webp" alt="" draggable="false">` : charSVG(kind);
  return `<span class="avatar ${cls || ''}" data-char="${kind}">${face}</span>`;
}

/** A floating island (world map), shaded like a 3D model: faceted rock underside, grass slab, soft glow. */
function islandSVG(w) {
  const id = 'i' + (++CHAR_SEQ);
  const u = (n) => `url(#${id}${n})`;
  const land = w.land, lit = shade(land, 30), deep = shade(land, -28), edge = shade(land, -42);
  // scalloped front edge of the grass, dripping over the dirt
  let scallop = 'M22 84';
  for (let x = 22; x < 278; x += 16) scallop += ` Q ${x + 8} ${100 + (x % 32 ? 4 : 9)}, ${x + 16} ${88 + Math.sin(x) * 2}`;
  scallop += ' L278 84 Z';
  return `<svg class="island-svg" viewBox="0 0 300 230" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="${id}ra" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#D6A877"/><stop offset=".45" stop-color="#A9784E"/><stop offset="1" stop-color="#6E4A2F"/></linearGradient>
      <linearGradient id="${id}rb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8A5E3C"/><stop offset="1" stop-color="#4E3220"/></linearGradient>
      <linearGradient id="${id}d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9C6B43"/><stop offset="1" stop-color="#6B4529"/></linearGradient>
      <radialGradient id="${id}g" cx=".34" cy=".25" r=".85"><stop offset="0" stop-color="${lit}"/><stop offset=".55" stop-color="${land}"/><stop offset="1" stop-color="${deep}"/></radialGradient>
      <filter id="${id}b" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>
      <filter id="${id}s" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2"/></filter>
    </defs>
    <ellipse cx="150" cy="222" rx="70" ry="7" fill="#1C4A6E" opacity=".18" filter="${u('b')}"/>
    <!-- rock underside: lit facet, shadow facet, tip -->
    <path d="M26 90 C 36 128, 76 146, 100 176 C 116 200, 132 222, 146 224 C 156 222, 164 206, 176 188 C 204 150, 246 132, 274 92 Z" fill="${u('ra')}"/>
    <path d="M150 96 C 168 140, 160 190, 146 224 C 156 222, 164 206, 176 188 C 204 150, 246 132, 274 92 Z" fill="${u('rb')}" opacity=".75"/>
    <path d="M70 110 L 92 150 L 84 118 Z M 122 118 L 136 176 L 140 124 Z M 196 112 L 182 160 L 206 118 Z M 236 104 L 222 130 L 246 106 Z" fill="#3E281A" opacity=".35"/>
    <path d="M50 104 C 70 130, 92 138, 104 150" stroke="#F2CFA4" stroke-width="3" fill="none" opacity=".45" stroke-linecap="round"/>
    <path d="M120 222 l6 -14 l6 16 z M 160 214 l5 -12 l5 13 z" fill="#5A3A24"/>
    <!-- dirt band, then the grass slab with a dripping edge -->
    <ellipse cx="150" cy="94" rx="130" ry="40" fill="${u('d')}"/>
    <path d="${scallop}" fill="${edge}"/>
    <ellipse cx="150" cy="86" rx="130" ry="40" fill="${edge}"/>
    <ellipse cx="150" cy="82" rx="128" ry="38" fill="${u('g')}"/>
    <ellipse cx="116" cy="68" rx="70" ry="14" fill="#fff" opacity=".22" filter="${u('s')}"/>
    <path d="M40 92 Q 150 132 262 92" stroke="#fff" stroke-width="2.5" fill="none" opacity=".2"/>
    <!-- bushes -->
    ${[[42, 80, 11], [258, 82, 13], [228, 64, 8]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y + r * .7}" rx="${r}" ry="${r * .35}" fill="#000" opacity=".18" filter="${u('s')}"/>
      <circle cx="${x}" cy="${y}" r="${r}" fill="${shade(land, -12)}"/><circle cx="${x - r * .3}" cy="${y - r * .35}" r="${r * .45}" fill="${lit}" opacity=".8"/>`).join('')}
  </svg>`;
}


/** Lighten (+) or darken (-) a hex colour by a percentage. */
function shade(hex, pct) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.min(255, Math.round(v + (pct / 100) * (pct > 0 ? 255 - v : v))));
  const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}

/** Soft cloud. */
function cloudSVG(cls) {
  return `<svg class="cloud ${cls || ''}" viewBox="0 0 120 60" aria-hidden="true"><g fill="#fff">
    <ellipse cx="34" cy="40" rx="26" ry="18"/><ellipse cx="62" cy="30" rx="30" ry="24"/><ellipse cx="90" cy="40" rx="24" ry="17"/><rect x="20" y="38" width="84" height="20" rx="10"/></g></svg>`;
}

/** One world's island for the level map: sea with depth, shallow-water ring and foam, sandy beach, raised grass slab. */
function worldMapSVG(w) {
  const id = 'w' + (++CHAR_SEQ);
  const u = (n) => `url(#${id}${n})`;
  const OUT = 'M70 330 C 40 220, 150 150, 260 170 C 330 110, 470 90, 560 120 C 660 70, 860 110, 930 210 C 990 300, 960 430, 860 480 C 760 560, 600 530, 500 560 C 380 590, 230 560, 150 500 C 80 460, 90 400, 70 330 Z';
  const IN = 'M100 330 C 80 240, 170 185, 270 200 C 340 145, 470 125, 560 152 C 660 108, 840 140, 900 225 C 950 300, 925 410, 840 452 C 750 520, 600 495, 500 525 C 380 552, 240 525, 170 472 C 115 435, 115 390, 100 330 Z';
  const land = w.land;
  return `<svg class="wm-svg" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <radialGradient id="${id}sea" cx=".5" cy=".5" r=".75"><stop offset="0" stop-color="#4FE6FF"/><stop offset=".55" stop-color="#1A8FF0"/><stop offset="1" stop-color="#0B2F8A"/></radialGradient>
      <linearGradient id="${id}sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF0C2"/><stop offset="1" stop-color="#EBC983"/></linearGradient>
      <radialGradient id="${id}g" cx=".36" cy=".22" r=".9"><stop offset="0" stop-color="${shade(land, 32)}"/><stop offset=".5" stop-color="${land}"/><stop offset="1" stop-color="${shade(land, -24)}"/></radialGradient>
      <filter id="${id}b" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="14"/></filter>
      <filter id="${id}s" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="4"/></filter>
    </defs>
    <rect width="1000" height="600" fill="${u('sea')}"/>
    <g stroke="#fff" stroke-width="3" fill="none" opacity=".35" stroke-linecap="round">
      <path d="M50 110 q20 -12 40 0 t40 0"/><path d="M880 540 q20 -12 40 0 t40 0"/><path d="M830 80 q20 -12 40 0 t40 0"/><path d="M110 556 q20 -12 40 0 t40 0"/><path d="M420 40 q20 -12 40 0 t40 0"/>
    </g>
    <g fill="#FFF6B0">${[[40, 60], [960, 40], [30, 560], [970, 580], [480, 20], [700, 585], [250, 30], [990, 300]].map(([x, y], i) => `<path d="M${x} ${y - 9} l2.5 6.5 l6.5 2.5 l-6.5 2.5 l-2.5 6.5 l-2.5 -6.5 l-6.5 -2.5 l6.5 -2.5z" opacity="${0.6 + (i % 3) * 0.15}"/>`).join('')}</g>
    <!-- shallow water and its shadow -->
    <path d="${OUT}" fill="#8DF6FF" opacity=".9" transform="translate(500 315) scale(1.09 1.12) translate(-500 -315)" filter="${u('b')}"/>
    <path d="${OUT}" fill="#0E4C7A" opacity=".35" transform="translate(0 30)" filter="${u('b')}"/>
    <!-- beach slab: side, then top -->
    <path d="${OUT}" fill="#C99A55" transform="translate(0 16)"/>
    <path d="${OUT}" fill="none" stroke="#fff" stroke-width="7" opacity=".7" transform="translate(0 18)" filter="${u('s')}"/>
    <path d="${OUT}" fill="${u('sand')}"/>
    <!-- grass slab: side, then top -->
    <path d="${IN}" fill="${shade(land, -40)}" transform="translate(0 14)"/>
    <path d="${IN}" fill="${u('g')}"/>
    <path d="M130 300 C 150 230, 230 205, 300 215 C 360 170, 470 150, 560 175" stroke="#fff" stroke-width="10" fill="none" opacity=".22" stroke-linecap="round" filter="${u('s')}"/>
    <g fill="${shade(land, 18)}" opacity=".55">
      <ellipse cx="220" cy="420" rx="60" ry="18"/><ellipse cx="760" cy="200" rx="70" ry="16"/><ellipse cx="620" cy="460" rx="50" ry="14"/><ellipse cx="420" cy="230" rx="44" ry="12"/>
    </g>
  </svg>`;
}
