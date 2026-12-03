// node banner.mjs  →  banner-day.svg, banner-night.svg, portfolio-banner.svg
import { writeFileSync } from 'node:fs';

const W = 1200, H = 320;
const HS = H * 1.5;        // banner px per unit of the site's h-fractions
const K = HS / 900;        // site px (≈900px-tall viewport) → banner px
const S = 0.58;            // car / camp scale
const CAPTION = true;      // set false for a pure image
const NOTE = true;   // theme-switch hint, bottom right
const FONT = `font-family="'IBM Plex Mono',ui-monospace,SFMono-Regular,Consolas,monospace"`;
const TAU = Math.PI * 2;
const r1 = n => Math.round(n * 10) / 10, r3 = n => Math.round(n * 1000) / 1000;

// Same dune definitions as the site; y is remapped from viewport fractions to the banner.
const duneDefs = [[.69,.032,1.1,.012,2.7],[.76,.066,2.1,.02,1.7],[.83,.085,-.9,.017,1.1],[.91,.075,2.6,.028,3],[.99,.059,-1.6,.025,1.2]];
const ridge = (x, j) => {
  const [b, a, p, c, q] = duneDefs[j], t = x / W;
  return H * .44 + (b + a * Math.sin(t * TAU * 1.02 + p) + c * Math.sin(t * TAU * 2.1 + q) - .69) * HS;
};

const palettes = {
  day:   { sky: ['#e8d9ba','#efe0bf','#f3cf9a'], dunes: [['#d9b18a','#c79970'],['#c99969','#af754c'],['#e0ae72','#c18b53'],['#bb7d47','#965c37'],['#d39b5d','#af753f']], edge: '#f5d39b', ripple: '#78502f' },
  night: { sky: ['#111725','#1c263a','#3a3c48'], dunes: [['#444451','#303745'],['#383b48','#292e3c'],['#53505a','#353541'],['#34343e','#272b35'],['#454049','#302c36']], edge: '#8b7a75', ripple: '#c4a18d' },
};

// '#rrggbbaa' → separate color + opacity attributes (safer than 8-digit hex in SVG).
const alpha = c => r3(parseInt(c.slice(7), 16) / 255);
const paint = (k, c) => c.startsWith('url') ? `${k}="${c}"`
  : c.length === 9 ? `${k}="${c.slice(0, 7)}" ${k}-opacity="${alpha(c)}"` : `${k}="${c}"`;
const stop = ([o, c]) => c.length === 9
  ? `<stop offset="${o}" stop-color="${c.slice(0, 7)}" stop-opacity="${alpha(c)}"/>`
  : `<stop offset="${o}" stop-color="${c}"/>`;
const pts = arr => arr.map(([x, y]) => `${r1(x)} ${r1(y)}`).join(' ');

function buildScene(night, idPrefix = '') {
  const P = palettes[night ? 'night' : 'day'];
  const ink = (d, n) => (night ? n : d);
  const loop = 'repeatCount="indefinite"';
  const defs = []; let uid = 0;
  const grad = (tag, attrs, stops) => {
    const id = `${idPrefix}g${uid++}`;
    defs.push(`<${tag} id="${id}" ${attrs}>${stops.map(stop).join('')}</${tag}>`);
    return `url(#${id})`;
  };
  const lin = (x1, y1, x2, y2, stops) =>
    grad('linearGradient', `gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"`, stops);
  const V = (d, f, s, w = 1) =>
    `<path d="${d}" ${f ? paint('fill', f) : 'fill="none"'}${s ? ` ${paint('stroke', s)} stroke-width="${w}"` : ''}/>`;
  const L = (d, c, w = 1.5) => V(d, null, c, w);

  // ---------- R51 Pathfinder (ported 1:1 from the site; origin = tire contact) ----------
  function car(spin) {
    const edge = ink('#8f8d85','#535965'), trim = ink('#303333','#20242f'), silver = ink('#e1dfd8','#9a9ca5');
    const body = lin(0,131,0,330,[[0,ink('#fffef8','#d1d3d8')],[.32,ink('#eeeee9','#aab2bd')],[.52,ink('#f9f8f2','#bec1c7')],[.58,ink('#d0d0ca','#858e9b')],[.87,ink('#e0e0d9','#949ba7')],[1,ink('#aaa9a0','#646c79')]]);
    const glass = lin(0,140,0,207,[[0,ink('#262c2d','#171d29')],[.52,ink('#465458','#293544')],[1,ink('#22292b','#1b2534')]]);
    const flare = lin(0,218,0,327,[[0,ink('#f2f2ed','#b9c0cb')],[.45,ink('#c6c9c4','#8995a4')],[1,ink('#a6a8a3','#606c7c')]]);
    let c = `<ellipse cx="0" cy="-0.4" rx="75" ry="4.7" ${paint('fill', ink('#63412b4b','#10131d75'))}/>`;
    c += `<g transform="scale(-0.253 0.253) translate(-320 -356)" stroke-linejoin="round" stroke-linecap="round">`;
    c += [
      V('M 39 270 Q 65 231 120 234 Q 180 237 198 300 L 419 304 Q 434 236 492 234 Q 548 235 566 285 L 582 316 L 539 331 L 63 331 Z', ink('#393632','#191c25')),
      V('M 327 135 L 340 125 Q 345 122 359 122 L 530 119 Q 544 119 550 130 L 554 134 L 540 134 L 536 126 L 369 129 L 363 135 Z', trim),
      L('M 345 125 L 530 122 Q 540 122 544 129', ink('#a7aaa7','#666d77'), 3),
      V('M 390 124 L 399 123 L 398 133 L 388 134 Z M 512 121 L 518 121 L 521 131 L 511 132 Z', trim),
      V('M 27 302 Q 23 291 28 268 Q 32 250 45 232 L 55 224 Q 89 212 132 205 L 182 198 Q 219 162 258 143 Q 276 135 301 135 L 544 130 Q 563 130 571 137 Q 587 158 594 190 L 600 243 L 609 250 Q 617 262 614 280 Q 611 290 601 294 L 551 308 C 551 271 532 247 494 246 C 455 246 432 273 431 315 L 427 327 L 190 326 L 178 314 C 178 273 158 246 120 246 C 80 246 57 275 57 311 L 48 315 Q 33 313 27 302 Z', body, edge, 1.6),
      V('M 43 231 Q 102 216 180 205 L 196 198 L 194 212 Q 111 217 52 242 Z', ink('#fffdf4','#c1c4c9')),
      L('M 185 210 Q 300 208 425 199 L 581 194', ink('#fdfdf8','#ccd0d4'), 2),
      V('M 202 203 Q 210 179 259 151 Q 281 142 318 142 Q 329 142 329 151 L 326 201 Q 325 206 316 206 L 210 209 Q 199 209 202 203 Z', trim),
      V('M 211 201 Q 221 179 265 156 Q 283 149 320 148 L 320 200 L 216 204 Z', glass),
      V('M 343 143 L 453 140 Q 460 141 459 150 L 451 194 Q 450 201 442 202 L 349 204 Q 343 204 343 198 Z', trim),
      V('M 351 150 L 450 147 L 443 194 L 351 197 Z', glass),
      V('M 476 140 L 567 137 Q 576 138 580 150 L 588 190 L 473 194 Q 469 194 471 185 Z', trim),
      V('M 481 146 L 567 144 Q 576 151 580 185 L 478 187 Z', glass),
      V('M 220 188 Q 246 162 280 153 L 316 151 L 315 162 Q 257 169 220 188 Z', ink('#a5b5b75c','#8395ae36')),
      V('M 353 153 L 447 150 L 444 160 L 353 178 Z M 483 148 L 567 146 L 573 158 L 481 171 Z', ink('#a7b7b64b','#899ab93a')),
      V('M 395 149 L 400 149 L 400 196 L 395 196 Z M 414 148 L 417 148 L 417 195 L 414 195 Z', trim),
      V('M 209 193 Q 214 183 229 184 L 241 189 L 241 199 Q 231 204 213 201 Z', ink('#333a3a','#232a36')),
      L('M 215 186 Q 228 182 238 189', silver, 2.4),
      V('M 195 243 Q 296 241 402 241 L 438 252 Q 420 276 418 304 L 191 304 Z', ink('#bbbdb94d','#626e803b')),
      L('M 202 211 L 193 246 L 194 302 M 335 142 L 334 208 L 341 301 L 336 320 M 466 138 L 462 207 L 451 232 M 193 305 L 419 305', edge, 1.5),
      V('M 529 211 Q 530 208 535 208 L 551 208 Q 555 208 555 213 L 555 225 Q 555 228 551 228 L 530 228 Z', null, edge, 1.5),
      V('M 304 217 Q 308 213 315 213 L 327 215 L 332 220 L 327 224 L 307 225 L 302 221 Z', ink('#9b9e99','#747e8c')),
      L('M 308 217 L 327 217', silver, 2.2),
      V('M 458 175 L 467 173 L 467 193 L 458 195 Z', ink('#deded7','#a5acb7'), edge, 1.2),
      L('M 462 179 L 466 179 L 466 190', silver, 1.3),
      V('M 48 308 C 48 253 79 218 119 218 C 166 218 195 253 195 306 L 190 326 L 176 318 L 176 308 C 176 270 154 246 120 246 C 83 246 57 273 57 310 L 57 314 Z', flare, edge, 1.4),
      V('M 414 316 C 414 264 444 217 491 216 C 537 216 563 252 565 304 L 550 315 L 550 305 C 550 269 529 246 493 246 C 457 246 432 272 432 314 L 427 327 Z', flare, edge, 1.4),
      L('M 55 271 Q 72 224 118 223 Q 163 223 184 265 M 425 269 Q 447 222 490 221 Q 536 221 554 263', ink('#fffff7','#d0d2d6'), 2.5),
      V('M 203 270 L 332 267 L 332 275 L 203 278 Z M 344 267 L 404 266 L 402 274 L 344 275 Z', silver, edge, 1),
      L('M 204 270 L 331 269 M 345 269 L 402 268', ink('#fffdf4','#c3c9ce'), 2),
      V('M 191 309 L 420 308 L 427 315 L 416 321 L 192 322 L 184 318 Z', trim),
      L('M 198 311 L 414 311', ink('#848681','#707785'), 3.2),
      V('M 42 234 L 62 225 L 69 228 L 59 239 L 38 252 Z', ink('#f9f8e8','#bfc6c8'), edge, 1.5),
      V('M 56 226 L 67 229 L 60 236 L 52 237 Z', ink('#c68343','#b47b53')),
      V('M 589 196 L 596 195 L 599 242 L 590 242 Z', ink('#a73332','#8d4249'), edge, 1),
      L('M 591 207 L 597 207 M 592 225 L 598 225', ink('#f19485','#bc6864'), 2.1),
      V('M 28 268 Q 36 259 42 257 L 38 280 L 28 283 Z', ink('#989c97','#626b79')),
      V('M 576 284 L 607 279 L 604 289 L 572 298 Z', ink('#c1c1bc','#757e8a')),
    ].join('');
    if (night) c += [  // raised liftgate, gas strut, warm cargo spill
      V('M 570 139 Q 584 153 590 183 L 600 245 L 606 255 L 598 260 L 591 244 L 584 195 Q 580 164 567 147 Z', '#20232b', '#727680', 1.3),
      L('M 574 151 Q 585 174 589 201 L 596 245', '#c29a6d', 2.4),
      V('M 590 243 L 605 250 L 605 257 L 594 255 Z', '#8d7766'),
      L('M 588 186 L 637 127', '#1c2028', 6),
      L('M 613 156 L 637 127', '#92949a', 2.8),
      V('M 563 135 Q 572 126 586 124 L 705 101 Q 716 99 723 106 L 730 116 L 718 124 L 588 142 Q 573 145 563 139 Z',
        lin(0,100,0,145,[[0,'#d4d4d8'],[.40,'#acb4bf'],[.70,'#777e8b'],[1,'#343b48']]), '#545b67', 1.8),
      V('M 582 131 L 665 112 L 674 120 L 590 137 Z', '#26313f', '#7a8491', 1.1),
      L('M 587 130 L 665 112', '#9fa9b6', 1.4),
      V('M 677 110 L 705 104 Q 715 103 720 110 L 724 116 L 681 123 Z', '#aeb4bd', '#858b96', 1.2),
      L('M 575 135 L 586 131', '#e0d9ce', 2.6),
      L('M 682 124 L 721 119', '#c3a17b', 2),
      V('M 710 105 L 720 106 L 723 110 L 712 110 Z', '#9e5150'),
      V('M 700 123 L 711 121 L 710 125 L 702 127 Z', '#e0c196'),
    ].join('');
    const tire = grad('radialGradient', 'gradientUnits="userSpaceOnUse" cx="0" cy="0" r="49" fx="-7" fy="-9" fr="10"',
      [[0,ink('#474746','#30343e')],[.68,ink('#373838','#292d36')],[1,ink('#16191a','#141822')]]);
    for (const wx of [120, 493]) {
      c += `<g transform="translate(${wx} 307)"><circle r="49" fill="${tire}" stroke="${ink('#171a1a','#12151d')}" stroke-width="2"/>`
        + `<circle r="37" fill="${ink('#202322','#191d26')}"/><circle r="33" fill="${ink('#c3c6c3','#969ba6')}"/><circle r="29" fill="${ink('#343936','#313943')}"/><g>`;
      for (let k = 0; k < 6; k++)
        c += `<path transform="rotate(${k * 60})" d="M-4 -8L-10 -26L-6 -29L0 -13L6 -29L10 -26L4 -8Z" fill="${ink('#d2d5d0','#a6aeb8')}" stroke="${ink('#8c918e','#707887')}" stroke-width=".9"/>`;
      c += `<circle r="9.5" fill="${ink('#a6aaa6','#838d99')}"/>`;
      for (let k = 0; k < 6; k++) { const a = k * TAU / 6; c += `<circle cx="${r3(Math.cos(a) * 6)}" cy="${r3(Math.sin(a) * 6)}" r="1.35" fill="${trim}"/>`; }
      c += `<circle r="3.1" fill="${silver}"/>`;
      // Negative rotation in the mirrored frame reads as clockwise on screen (same as the site's rotate(-travel)).
      if (spin) c += `<animateTransform attributeName="transform" type="rotate" from="0" to="-360" dur="1.4s" ${loop}/>`;
      c += `</g></g>`;
    }
    return c + '</g>';
  }

  // ---------- campfire ----------
  function camp(x, y, s) {
    const glow = grad('radialGradient', '', [[0,'#ffb35260'],[.35,'#eb873c25'],[1,'#eb873c00']]);
    const flame = lin(0, 1, 0, -28, [[0,'#fff0ad'],[.42,'#ffb75d'],[1,'#d85c34']]);
    let c = `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r3(s)})">`;
    c += `<ellipse cx="0" cy="-2.35" rx="88" ry="41.4" fill="${glow}"><animate attributeName="opacity" values="1;.8;.95;.85;1" dur="2.6s" ${loop}/></ellipse>`;
    c += `<ellipse cx="0" cy="1" rx="13" ry="4" fill="#211c24"/>`;
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8;
      c += `<ellipse cx="${r3(Math.cos(a) * 12)}" cy="${r3(Math.sin(a) * 4)}" rx="3.3" ry="2.1" fill="${i % 2 ? '#76635c' : '#4f4850'}"/>`;
    }
    c += `<path d="M-9 1L8 -3M-7 -3L8 1" stroke="#5a3628" stroke-width="3"/>`;
    // Flame scales about its base (y≈0), replacing the site's per-frame flick.
    c += `<g><path d="M-7 -1Q-14 -11 -5 -16Q-1 -11 -1 -27Q9 -17 7 -10Q15 -13 8 -1Z" fill="${flame}"/>`
      + `<path d="M-3 -1Q-7 -7 2 -15Q7 -6 3 -1Z" fill="#fff2bd"/>`
      + `<animateTransform attributeName="transform" type="scale" values="1 1;1.05 1.12;.96 .92;1.02 1.06;1 1" dur=".9s" ${loop}/></g>`;
    // Embers: same trajectory as the site (drift + rise, fade with age), sampled into keyframes.
    const ages = [0, .25, .5, .75, 1], dur = 2.08;
    for (let i = 0; i < 10; i++) {
      const b = `begin="${(-((i * .173) % 1) * dur).toFixed(2)}s" dur="${dur}s" ${loop}`;
      const vals = f => ages.map(f).join(';');
      c += `<circle r=".7" fill="#ffb46e" opacity="0">`
        + `<animate attributeName="cx" values="${vals(a => r1(Math.sin(i * 12.3 + a * 3) * a * 13 + a * 12))}" ${b}/>`
        + `<animate attributeName="cy" values="${vals(a => r1(-13 - a * 51))}" ${b}/>`
        + `<animate attributeName="opacity" values="${vals(a => r3((1 - a) * .75))}" ${b}/></circle>`;
    }
    return c + '</g>';
  }

  // ---------- folding chairs ----------
  function chair(x, y, s, face, cloth) {
    const ln = (a, b, c, d, col, w) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${col}" stroke-width="${w}"/>`;
    const poly = (p, f, st, w) => `<polygon points="${p.map(q => q.join(',')).join(' ')}" fill="${f}" stroke="${st}" stroke-width="${w}"/>`;
    return `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r3(s * face)} ${r3(s)})" stroke-linecap="round" stroke-linejoin="round">`
      + `<ellipse cx="0" cy="1" rx="15" ry="4" fill="#11131b" fill-opacity=".33"/>`
      + ln(-5,-18,10,-1,'#25262d',1.7) + ln(9,-17,-4,0,'#34363b',1.6)
      + ln(-5,-2,-2,-1,'#24252a',2) + ln(9,-1,12,0,'#24252a',2)
      + poly([[-10,-16],[3,-19],[12,-15],[1,-10],[-10,-12]], cloth, '#34343a', .8)
      + ln(-13,-33,-10,-12,'#777473',1.7) + ln(1,-35,3,-15,'#777473',1.6)
      + poly([[-13,-33],[1,-35],[4,-19],[-10,-16]], cloth, '#4b4846', .85)
      + ln(-12,-32,1,-34,'#a39884',.7) + ln(1,-34,3,-20,'#e2b784',.8)
      + ln(-10,-15,8,1,'#777471',1.8) + ln(9,-14,-10,0,'#777471',1.8)
      + ln(-10,-15,8,1,'#b1a08d',.6) + ln(-11,0,-8,1,'#282930',2.1) + ln(7,1,10,1,'#282930',2.1)
      + ln(-11,-22,3,-20,'#3b3b3c',2.5) + ln(2,-24,12,-21,'#5e554a',2.4)
      + ln(12,-21,9,-14,'#898079',1.3) + ln(3,-20,1,-11,'#888078',1.3) + '</g>';
  }

  // ---------- sky ----------
  let o = `<rect width="${W}" height="${H}" fill="${lin(0, 0, 0, H, P.sky.map((c, i) => [[0, .53, 1][i], c]))}"/>`;
  const sx = W * .79, sy = H * .2, sr = 26;
  if (night) {
    let seed = 7231;
    const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    for (let i = 0; i < 70; i++) {
      const x = rand() * W, y = rand() * H * .55, s = .6 + rand() * 1.5, a = .12 + rand() * .4;
      const tw = i % 4 === 0 ? ` class="tw" style="animation-delay:${(-rand() * 5).toFixed(2)}s"` : '';
      o += `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(s)}" height="${r1(s)}" fill="#f3e2ca" fill-opacity="${r3(a * .9)}"${tw}/>`;
    }
    // Crescent via mask: a real cutout instead of painting a sky-colored disc over the moon.
    const mr = sr * .6;
    const moon = `${idPrefix}moon`;
    defs.push(`<mask id="${moon}"><circle cx="${r1(sx)}" cy="${r1(sy)}" r="${r1(mr)}" fill="#fff"/><circle cx="${r1(sx + mr * .43)}" cy="${r1(sy - mr * .32)}" r="${r1(mr)}" fill="#000"/></mask>`);
    o += `<circle cx="${r1(sx)}" cy="${r1(sy)}" r="${r1(mr)}" fill="#e9ddc3" mask="url(#${moon})"/>`;
  } else {
    const haze = grad('radialGradient', `gradientUnits="userSpaceOnUse" cx="${r1(sx)}" cy="${r1(sy)}" r="${r1(sr * 2.2)}"`, [[.136,'#fff1bd80'],[1,'#fff1bd00']]);
    o += `<circle cx="${r1(sx)}" cy="${r1(sy)}" r="${r1(sr * 2.2)}" fill="${haze}"/><circle cx="${r1(sx)}" cy="${r1(sy)}" r="${sr}" fill="#f7eac8"/>`;
  }
  if (CAPTION) {
    const acc = ink('#965832', '#e5b780'), mut = ink('#645344', '#bcb5ad');
    const font = `font-family="'IBM Plex Mono',ui-monospace,SFMono-Regular,Consolas,monospace"`;
    o += `<rect x="40" y="37" width="5" height="5" fill="${acc}"/>`
      + `<text x="55" y="43" ${font} font-size="12" letter-spacing="2" fill="${acc}">kcmnd</text>`
      + `<text x="40" y="64" ${font} font-size="10.5" letter-spacing="1.6" fill="${mut}">${ink('DESERT / DAYLIGHT', 'DESERT / AFTER DARK')}</text>`;
  }

  // ---------- dunes: fill, clipped ripples + shadow wedges, crest line ----------
  for (let j = 0; j < 5; j++) {
    const crest = [];
    for (let x = 0; x <= W; x += 6) crest.push([x, ridge(x, j)]);
    const d = `M0 ${H} L${pts(crest)} L${W} ${H}Z`;
    const dune = `${idPrefix}d${j}`;
    defs.push(`<clipPath id="${dune}"><path d="${d}"/></clipPath>`);
    const top = H * .44 + (duneDefs[j][0] - .09 - .69) * HS;
    o += `<path d="${d}" fill="${lin(0, r1(top), 0, H, [[0, P.dunes[j][0]], [1, P.dunes[j][1]]])}"/><g clip-path="url(#${dune})">`;
    for (let i = 1; i <= 12; i++) {
      const gap = (i * i * .56 + 2) * K, line = [];
      for (let x = -8; x <= W + 8; x += 16) {
        const t = x / W;
        line.push([x, ridge(x, j) + gap * (.65 + .32 * Math.sin(t * TAU + 1.2 + j)) + i * .16 * K * Math.sin(t * TAU * 3 + j)]);
      }
      o += `<path d="M${pts(line)}" fill="none" stroke="${P.ripple}" stroke-opacity="${r3((j < 2 ? .055 : .10) * (1 - i / 35))}" stroke-width=".6"/>`;
    }
    for (let k = 0; k < 3; k++) {
      const t = (k * .41 + j * .13 + .13) % 1, x = t * W, y = ridge(x, j);
      const c = (a, b) => `${r1(x + W * a)} ${r1(y + HS * b)}`;
      o += `<path d="M${c(0,0)} C${c(.05,.027)} ${c(.14,.10)} ${c(.27,.18)} C${c(.09,.115)} ${c(.035,.065)} ${c(0,0)}Z" fill="${P.dunes[j][1]}" fill-opacity=".25"/>`;
    }
    o += `</g><path d="M${pts(crest)}" fill="none" stroke="${P.edge}" stroke-opacity="${night ? .16 : .48}" stroke-width="1.2"/>`;
  }

  // ---------- life ----------
  if (night) {
    const x = W * .74, y = ridge(x, 2) + HS * .048, fx = x - 110 * S, fy = ridge(fx, 2) + HS * .048;
    o += `<g transform="translate(${r1(x)} ${r1(y)}) rotate(-2.58) scale(${S})">${car(false)}</g>`;
    o += camp(fx, fy, S * 1.12) + chair(fx - 39 * S, fy - 2 * S, S * 1.02, 1, '#797863') + chair(fx + 37 * S, fy + 14 * S, S * 1.10, -1, '#6e6255');
  } else {
    // Drive along dune 2 from offscreen left to offscreen right; rotate="auto" follows the slope tangent.
    const route = [];
    for (let x = -150; x <= W + 150; x += 10) route.push([x, ridge(x, 2) + HS * .008]);
    let dust = '';
    for (let i = 0; i < 8; i++) {
      const b = `begin="${(-i * 1.8 / 8).toFixed(2)}s" dur="1.8s" ${loop}`;
      dust += `<ellipse cx="0" cy="0" rx="1" ry="1" fill="#f4d4a3" opacity="0">`
        + `<animate attributeName="cx" from="${r1(-65 * S)}" to="${r1(-148 * S)}" ${b}/>`
        + `<animate attributeName="cy" from="0" to="${r1(-14 * S)}" ${b}/>`
        + `<animate attributeName="rx" from="${r1(2 * S)}" to="${r1(11 * S)}" ${b}/>`
        + `<animate attributeName="ry" from="${r1(S)}" to="${r1(5 * S)}" ${b}/>`
        + `<animate attributeName="opacity" from=".25" to="0" ${b}/></ellipse>`;
    }
    o += `<g>${dust}<g transform="scale(${S})">${car(true)}</g><animateMotion dur="48s" ${loop} rotate="auto" path="M${pts(route)}"/></g>`;
  }

  // Theme hint: each banner points to the other one.
  if (NOTE) {
    o += `<text x="${W - 40}" y="${H - 22}" text-anchor="end" ${FONT} font-size="11.5" letter-spacing="1.6" `
      + `fill="${ink('#30261f', '#ece4d4')}" fill-opacity=".75">`
      + `${ink('SWITCH TO DARK MODE FOR THE NIGHT VERSION', 'SWITCH TO LIGHT MODE FOR THE DAY VERSION')}</text>`;
  }

  return { defs: defs.join(''), art: o };
}

function wrapSvg(label, defs, art, css = '') {
  const style = '.tw{animation:tw 5s ease-in-out infinite}@keyframes tw{50%{opacity:.2}}@media (prefers-reduced-motion:reduce){.tw{animation:none}}';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${label}">`
    + `<title>${label}</title><style>${style}${css}</style><defs><clipPath id="frame"><rect width="${W}" height="${H}" rx="12"/></clipPath>${defs}</defs>`
    + `<g clip-path="url(#frame)">${art}</g></svg>`;
}

function build(night) {
  const label = night ? 'Desert at night: a parked Pathfinder with its liftgate up beside a campfire'
                      : 'Desert in daylight: a Pathfinder driving along the dunes';
  const { defs, art } = buildScene(night);
  return wrapSvg(label, defs, art);
}

function buildPortfolioBanner() {
  const url = 'https://kcmnd.github.io/';
  const day = buildScene(false, 'day-');
  const night = buildScene(true, 'night-');
  const theme = '.night{display:none}@media(prefers-color-scheme:dark){.day{display:none}.night{display:inline}}';
  const link = `<a href="${url}" aria-label="Visit my portfolio"><g class="day">${day.art}</g><g class="night">${night.art}</g></a>`;
  // GitHub opens standalone images in a new tab. The redirect runs only when the SVG is opened as a document.
  const redirect = '<foreignObject width="1" height="1"><div xmlns="http://www.w3.org/1999/xhtml">'
    + `<meta http-equiv="refresh" content="0;url=${url}"/></div></foreignObject>`;
  return wrapSvg('A Pathfinder in the desert, between two horizons', day.defs + night.defs, link + redirect, theme);
}

writeFileSync('banner-day.svg', build(false));
writeFileSync('banner-night.svg', build(true));
writeFileSync('portfolio-banner.svg', buildPortfolioBanner());
console.log('wrote banner-day.svg, banner-night.svg, portfolio-banner.svg');
