/* Talk & Play — artwork drawn in code (SVG): the five friends, floating islands, scenery. Nothing is downloaded. */
'use strict';

const PALETTE = {
  toto: { body: '#F4A24C', dark: '#E08A2E', belly: '#FFF1DC', inner: '#F6B9B0', mark: '#7A4A22' },
  mimi: { body: '#6FB6EC', dark: '#4F98D3', belly: '#E8F5FF', inner: '#F59BC0', mark: '#3A79B5' },
  bobo: { body: '#B07A4F', dark: '#94623B', belly: '#EBCDA8', inner: '#E2A98A', mark: '#6B4226' },
  kiki: { body: '#9C6B45', dark: '#7F5434', belly: '#F3D5B0', inner: '#F0C29A', mark: '#5B3A22' },
  lala: { body: '#A9B8E8', dark: '#8C9DD6', belly: '#E6EBFF', inner: '#F5B5CF', mark: '#6D7FBF' },
};

/**
 * A friend as an SVG string. mood: happy | wow | sleep | sad.
 * The right arm is a separate group (.arm-r) so CSS can make it wave.
 */
function charSVG(kind, mood) {
  const c = PALETTE[kind] || PALETTE.toto;
  mood = mood || 'happy';
  let ears = '', extra = '', muzzle = '', back = '';
  if (kind === 'toto' || kind === 'bobo') {
    ears = `<circle cx="52" cy="46" r="24" fill="${c.body}"/><circle cx="148" cy="46" r="24" fill="${c.body}"/>
      <circle cx="52" cy="46" r="13" fill="${c.inner}"/><circle cx="148" cy="46" r="13" fill="${c.inner}"/>`;
  }
  if (kind === 'mimi') {
    ears = `<g class="ear-l"><ellipse cx="72" cy="22" rx="17" ry="44" fill="${c.body}" transform="rotate(-10 72 50)"/>
      <ellipse cx="72" cy="24" rx="9" ry="32" fill="${c.inner}" transform="rotate(-10 72 50)"/></g>
      <g class="ear-r"><ellipse cx="128" cy="22" rx="17" ry="44" fill="${c.body}" transform="rotate(10 128 50)"/>
      <ellipse cx="128" cy="24" rx="9" ry="32" fill="${c.inner}" transform="rotate(10 128 50)"/></g>`;
  }
  if (kind === 'kiki') {
    ears = `<circle cx="34" cy="92" r="22" fill="${c.body}"/><circle cx="166" cy="92" r="22" fill="${c.body}"/>
      <circle cx="34" cy="92" r="13" fill="${c.inner}"/><circle cx="166" cy="92" r="13" fill="${c.inner}"/>`;
    back = `<path d="M150 190 C 190 190, 196 150, 172 146 C 156 144, 160 164, 172 162" fill="none" stroke="${c.body}" stroke-width="9" stroke-linecap="round"/>`;
  }
  if (kind === 'lala') {
    ears = `<ellipse cx="36" cy="96" rx="34" ry="44" fill="${c.dark}"/><ellipse cx="164" cy="96" rx="34" ry="44" fill="${c.dark}"/>
      <ellipse cx="40" cy="98" rx="22" ry="31" fill="${c.inner}"/><ellipse cx="160" cy="98" rx="22" ry="31" fill="${c.inner}"/>`;
  }
  // face / muzzle
  if (kind === 'kiki') {
    muzzle = `<path d="M100 74 C 84 58, 52 66, 56 96 C 58 124, 80 138, 100 138 C 120 138, 142 124, 144 96 C 148 66, 116 58, 100 74 Z" fill="${c.belly}"/>`;
  } else if (kind === 'lala') {
    muzzle = `<path d="M100 104 C 88 104, 86 126, 90 144 C 94 160, 84 168, 76 166" fill="none" stroke="${c.body}" stroke-width="22" stroke-linecap="round"/>
      <path d="M100 104 C 88 104, 86 126, 90 144 C 94 160, 84 168, 76 166" fill="none" stroke="${c.dark}" stroke-width="2" stroke-dasharray="3 9" stroke-linecap="round"/>`;
  } else {
    muzzle = `<ellipse cx="100" cy="116" rx="36" ry="24" fill="${c.belly}"/>`;
  }
  if (kind === 'toto') {
    extra = `<g stroke="${c.mark}" stroke-width="6" stroke-linecap="round">
      <path d="M80 44 L84 60"/><path d="M93 40 L94 56"/><path d="M107 40 L106 56"/><path d="M120 44 L116 60"/></g>
      <path d="M44 86 L58 90" stroke="${c.mark}" stroke-width="5" stroke-linecap="round"/><path d="M156 86 L142 90" stroke="${c.mark}" stroke-width="5" stroke-linecap="round"/>`;
  }
  if (kind === 'mimi') extra = `<path d="M96 40 Q100 30 104 40" stroke="${c.mark}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  if (kind === 'lala') extra = `<circle cx="100" cy="40" r="6" fill="#FFD66B"/><path d="M100 34 l3 6 h-6z" fill="#FFB547"/>`;

  // eyes
  let eyes;
  if (mood === 'sleep') {
    eyes = `<path d="M66 96 Q78 106 90 96" stroke="#263450" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M110 96 Q122 106 134 96" stroke="#263450" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  } else {
    eyes = `<g class="eyes"><ellipse cx="78" cy="94" rx="14" ry="16" fill="#fff"/><ellipse cx="122" cy="94" rx="14" ry="16" fill="#fff"/>
      <circle cx="80" cy="97" r="9.5" fill="#263450"/><circle cx="124" cy="97" r="9.5" fill="#263450"/>
      <circle cx="83" cy="93" r="3.6" fill="#fff"/><circle cx="127" cy="93" r="3.6" fill="#fff"/>
      <circle cx="77" cy="101" r="1.6" fill="#fff"/><circle cx="121" cy="101" r="1.6" fill="#fff"/></g>`;
  }
  let mouth;
  const my = kind === 'lala' ? 122 : kind === 'kiki' ? 122 : 126;
  if (mood === 'wow') mouth = `<ellipse cx="${kind === 'lala' ? 116 : 100}" cy="${my + 2}" rx="9" ry="10" fill="#7A2E2E"/><ellipse cx="${kind === 'lala' ? 116 : 100}" cy="${my + 6}" rx="5" ry="4" fill="#F28B8B"/>`;
  else if (mood === 'sad') mouth = `<path d="M88 ${my + 6} Q100 ${my - 4} 112 ${my + 6}" stroke="#6B3A1E" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  else if (kind === 'lala') mouth = `<path d="M110 120 Q118 128 126 120" stroke="#5B4A8A" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  else mouth = `<path d="M86 ${my} Q93 ${my + 9} 100 ${my} Q107 ${my + 9} 114 ${my}" stroke="#6B3A1E" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  const nose = kind === 'lala' ? '' : `<ellipse cx="100" cy="${kind === 'kiki' ? 112 : 110}" rx="8" ry="6" fill="#6B3A1E"/><ellipse cx="98" cy="108" rx="3" ry="1.6" fill="#fff" opacity=".6"/>`;
  const cheeks = `<ellipse cx="56" cy="118" rx="11" ry="7" fill="#FF8FA3" opacity=".45"/><ellipse cx="144" cy="118" rx="11" ry="7" fill="#FF8FA3" opacity=".45"/>`;
  const zz = mood === 'sleep' ? `<text x="160" y="40" font-size="28" font-weight="800" fill="#6D7FBF">z</text><text x="176" y="20" font-size="20" font-weight="800" fill="#6D7FBF">z</text>` : '';

  return `<svg class="char char-${kind}" viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <ellipse class="shadow" cx="100" cy="232" rx="56" ry="8" fill="#000" opacity=".12"/>
    ${back}
    <g class="body">
      <ellipse cx="100" cy="186" rx="52" ry="44" fill="${c.body}"/>
      <ellipse cx="100" cy="194" rx="32" ry="30" fill="${c.belly}"/>
      <ellipse cx="72" cy="226" rx="20" ry="11" fill="${c.dark}"/><ellipse cx="128" cy="226" rx="20" ry="11" fill="${c.dark}"/>
      <ellipse class="arm-l" cx="54" cy="184" rx="14" ry="24" fill="${c.dark}" transform="rotate(20 54 184)"/>
      <g class="arm-r"><ellipse cx="146" cy="184" rx="14" ry="24" fill="${c.dark}" transform="rotate(-20 146 184)"/></g>
    </g>
    <g class="head">
      ${ears}
      <ellipse cx="100" cy="98" rx="68" ry="62" fill="${c.body}"/>
      ${extra}${muzzle}${cheeks}${eyes}${nose}${mouth}${zz}
    </g>
  </svg>`;
}

/** Round avatar (like the character picker row). */
function avatarHTML(kind, cls) {
  return `<span class="avatar ${cls || ''}" data-char="${kind}">${charSVG(kind)}</span>`;
}

/** A floating island (world map). */
function islandSVG(w) {
  const id = 'g' + w.n;
  return `<svg class="island-svg" viewBox="0 0 300 220" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="${id}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B9875A"/><stop offset="1" stop-color="#7A5538"/></linearGradient>
      <linearGradient id="${id}t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${w.land}"/><stop offset="1" stop-color="${shade(w.land, -18)}"/></linearGradient>
    </defs>
    <path d="M28 92 C 40 140, 90 150, 112 196 C 122 214, 140 218, 150 210 C 168 190, 196 150, 270 96 Z" fill="url(#${id}r)"/>
    <path d="M60 110 L 74 140 M 120 120 L 128 160 M 196 116 L 186 150 M 236 104 L 224 126" stroke="#6A472D" stroke-width="4" opacity=".5" stroke-linecap="round"/>
    <ellipse cx="150" cy="92" rx="128" ry="40" fill="${shade(w.land, -30)}"/>
    <ellipse cx="150" cy="84" rx="128" ry="40" fill="url(#${id}t)"/>
    <ellipse cx="118" cy="72" rx="70" ry="16" fill="#fff" opacity=".18"/>
    <circle cx="44" cy="80" r="10" fill="${shade(w.land, 12)}"/><circle cx="256" cy="82" r="12" fill="${shade(w.land, 12)}"/>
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

/** Big island blob for a world's level map, with the sea around it. */
function worldMapSVG(w) {
  return `<svg class="wm-svg" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7FD0F2"/><stop offset="1" stop-color="#47A9DE"/></linearGradient>
    </defs>
    <rect width="1000" height="600" fill="url(#sea)"/>
    <g stroke="#fff" stroke-width="3" fill="none" opacity=".35" stroke-linecap="round">
      <path d="M60 120 q20 -12 40 0 t40 0"/><path d="M880 520 q20 -12 40 0 t40 0"/><path d="M820 90 q20 -12 40 0 t40 0"/><path d="M120 540 q20 -12 40 0 t40 0"/>
    </g>
    <path d="M70 330 C 40 220, 150 150, 260 170 C 330 110, 470 90, 560 120 C 660 70, 860 110, 930 210 C 990 300, 960 430, 860 480 C 760 560, 600 530, 500 560 C 380 590, 230 560, 150 500 C 80 460, 90 400, 70 330 Z" fill="#F7E3A8"/>
    <path d="M100 330 C 80 240, 170 185, 270 200 C 340 145, 470 125, 560 152 C 660 108, 840 140, 900 225 C 950 300, 925 410, 840 452 C 750 520, 600 495, 500 525 C 380 552, 240 525, 170 472 C 115 435, 115 390, 100 330 Z" fill="${w.land}"/>
    <path d="M100 330 C 80 240, 170 185, 270 200 C 340 145, 470 125, 560 152 C 660 108, 840 140, 900 225" stroke="#fff" stroke-width="6" fill="none" opacity=".25"/>
  </svg>`;
}
