import fs from 'node:fs';
import { CLOUD, GL, HEAD, LEGS } from './sprites.mjs';

// Animated SVGs in the style of yigitcanavaz.com. GitHub shows them as plain
// images, so all motion is CSS and the font is embedded.
const font = fs.readFileSync(new URL('../fonts/jersey-10-latin.woff2', import.meta.url)).toString('base64');
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
  bit = () => (rnd() < 0.5 ? 0 : 1);
const P = {
  light: {
    bg: '#c9ebfa',
    l1: '#acdcf0',
    l2: '#8ecbe4',
    g: '#f4fbff',
    ink: '#15324a',
    c1: '#ffc94d',
    c2: '#d8475d',
    c3: '#2f8f6b',
    on: '#15324a',
    cloud: '#f4fbff',
    tree: '#2f8f6b',
    leaf: '#55b48d',
    hit: '#fff',
  },
  dark: {
    bg: '#16305e',
    l1: '#1f4079',
    l2: '#2b5597',
    g: '#0f2347',
    ink: '#eef6ff',
    c1: '#86ccff',
    c2: '#ffa66e',
    c3: '#ffe28c',
    on: '#0f2347',
    cloud: '#1f4079',
    tree: '#2c7486',
    leaf: '#4796a3',
    hit: '#0f2347',
  },
};
const r = (x, y, w, h, f, a = '') =>
  `<rect x="${+x.toFixed(1)}" y="${+y.toFixed(1)}" width="${w}" height="${h}" fill="${f}" ${a}/>`;
const t = (x, y, s, f, c, a = '') =>
  `<text x="${+x.toFixed(1)}" y="${+y.toFixed(1)}" font-size="${s}" fill="${f}" ${a}>${c}</text>`;
const rows = (R, s, col, oy = 0) =>
  R.map((row, j) =>
    [...row].map((k, i) => (k === '.' ? '' : r(i * s, (j + oy) * s, s, s, col[k]))).join(''),
  ).join('');
const person = (C, s) => {
  const col = { h: '#6b3f2a', s: '#f6c9a3', e: '#2a1a18', k: '#f09a8c', b: C.c2, w: '#fff', p: '#3f5aa6' };
  return (
    rows(HEAD, s, col) +
    `<g class="la">${rows(LEGS[0], s, col, 15)}</g><g class="lb">${rows(LEGS[1], s, col, 15)}</g>`
  );
};
const wrap = (
  w,
  h,
  title,
  css,
  body,
) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${title}" shape-rendering="crispEdges"><style>@font-face{font-family:J;src:url(data:font/woff2;base64,${font}) format('woff2')}text{font-family:J,monospace;text-anchor:middle;dominant-baseline:central}
.la{animation:la .3s steps(1) infinite}.lb{animation:lb .3s steps(1) infinite}@keyframes la{0%{opacity:1}50%{opacity:0}}@keyframes lb{0%{opacity:0}50%{opacity:1}}${css}
@media(prefers-reduced-motion:reduce){*{animation:none!important}.lb{opacity:0}}</style>${body}</svg>`;
function cloud(C, x, y, u, d) {
  return `<g style="animation:drift ${d}s linear infinite alternate">${CLOUD.map((q) => r(x + q[0] * u, y + q[1] * u, q[2] * u, u, C.cloud)).join('')}</g>`;
}

// The character walks in, flips one bit and HELLO lights up.
export function banner(mode) {
  const C = P[mode],
    W = 1200,
    H = 450,
    gy = 390,
    c = 18;
  seed = 7;
  let b = r(0, 0, W, H, C.bg);
  for (let i = 0; i < W / c; i++) {
    const a = 6 + Math.round(2.4 * Math.sin(i * 0.16 + 1) + 1.3 * Math.sin(i * 0.41)),
      d = 3 + Math.round(1.6 * Math.sin(i * 0.23 + 4) + Math.sin(i * 0.6));
    b += r(i * c, gy - a * c, c, a * c, C.l1) + r(i * c, gy - d * c, c, d * c, C.l2);
    for (let j = 0; j < 20; j++) {
      const y = gy - (j + 1) * c,
        p = j < a ? 0.55 : 0.08;
      if (rnd() < p) b += t(i * c + 9, y + 9, 16, j < d ? C.l1 : j < a ? C.l2 : C.l1, bit());
    }
  }
  b += r(0, gy, W, H - gy, C.g) + r(0, gy, W, 6, C.c1);
  for (let i = 0; i < W / c; i++)
    for (let j = 0; j < 2; j++) if (rnd() < 0.6) b += t(i * c + 9, gy + 22 + j * c, 16, C.l1, bit());
  b += cloud(C, 250, 8, 8, 16) + cloud(C, 900, 170, 9, 22);
  const o = { x: 560, y: 274, R: 4 };
  for (let i = -4; i <= 4; i++)
    for (let j = -4; j <= 4; j++) {
      if (i * i + j * j > 17 || (mode === 'dark' && (i - 1.8) ** 2 + (j + 1.2) ** 2 < 11)) continue;
      b += r(o.x + i * 15, o.y + j * 15, 15.5, 15.5, mode === 'dark' ? C.c3 : C.c1);
      if ((i * 7 + j * 5 + 90) % 3)
        b += t(o.x + i * 15 + 8, o.y + j * 15 + 8, 14, C.on, bit(), 'opacity=".5"');
    }
  const u = 22.2;
  let cx = 0,
    k = 0;
  for (const ch of 'YIGIT AVAZ') {
    if (ch === ' ') {
      cx += 2;
      continue;
    }
    const m = GL[ch],
      cells = [];
    m.forEach((q, y) => [...q].forEach((v, x) => v === '1' && cells.push([cx + x, y])));
    b +=
      `<g class="n" style="animation-delay:${(k++ * 0.12).toFixed(2)}s">` +
      cells
        .map(
          ([x, y]) =>
            r(34 + x * u, 26 + y * u, u - 1, u - 1, C.ink) +
            t(34 + x * u + u / 2, 26 + y * u + u / 2, 20, C.bg, bit()),
        )
        .join('') +
      '</g>';
    cx += m[0].length + 1;
  }
  b += `<g style="text-anchor:start"><text x="34" y="226" font-size="42" fill="${C.ink}" style="text-anchor:start">I build mobile and web apps.</text><text x="34" y="264" font-size="25" fill="${C.ink}" style="text-anchor:start">React Native, React and Laravel</text></g>`;
  const tree = (x, q) => {
    const s = 4,
      f = (a, e, w, h, col) => r(x + a * s, gy - e * s, w * s, h * s, col);
    b += f(4, 4, 2, 4, '#7a4a35');
    if (q)
      b +=
        f(1, 13, 8, 9, C.tree) +
        f(0, 11, 10, 5, C.tree) +
        f(2, 12, 4, 3, C.leaf) +
        f(6, 7, 1, 1, C.c2) +
        f(2, 8, 1, 1, C.c2);
    else
      for (let i = 0; i < 4; i++)
        b += f(4 - i, 16 - i * 3, 2 + i * 2, 3, C.tree) + f(4 - i, 16 - i * 3, 1 + i, 1, C.leaf);
  };
  [
    [40, 0],
    [95, 1],
    [250, 0],
    [290, 0],
    [430, 1],
    [1130, 1],
  ].forEach((a) => tree(...a));
  const S = 48,
    bx = 700,
    by = 262,
    bits = '01000000';
  [...bits].forEach((v, i) => {
    const x = bx + i * 54,
      box = (col, v, f) =>
        r(x, by + 5, S, S, C.g) +
        r(x, by, S, S, col) +
        r(x, by, S, 4, '#fff', 'opacity=".45"') +
        t(x + S / 2 + 1, by + S / 2 + 1, 42, f, v);
    b +=
      i === 4
        ? `<g class="bump"><g class="off">${box(C.c3, 0, C.hit)}</g><g class="on">${box(C.c1, 1, C.on)}</g></g>`
        : box(C.c1, v, C.on);
  });
  [...'HELLO'].forEach((ch, i) => {
    const x = bx + 213 + (i - 2) * 40;
    b += r(x - 13, by - 28, 26, 5, C.c3, 'class="off"') + `<g class="on">${t(x, by - 34, 54, C.ink, ch)}</g>`;
  });
  b += `<g class="walk"><g class="jump"><g transform="translate(0 ${gy - 54})">${person(C, 3)}</g></g></g>`;
  return wrap(
    W,
    H,
    'Yigit Avaz. I build mobile and web apps with React Native, React and Laravel.',
    `@keyframes drift{to{transform:translateX(70px)}}.n{animation:n .7s cubic-bezier(.2,1.3,.5,1) both}@keyframes n{0%{transform:translateY(-190px)}}
 .walk{animation:walk 10s linear infinite}@keyframes walk{0%{transform:translateX(-50px)}50%,54%{transform:translateX(919px)}84%,100%{transform:translateX(1230px)}}.jump{animation:jump 10s infinite}@keyframes jump{0%,50%{transform:none;animation-timing-function:ease-out}52.5%{transform:translateY(-27px);animation-timing-function:ease-in}55%,100%{transform:none}}
 .bump{animation:bump 10s infinite}@keyframes bump{0%,52%,56%,100%{transform:none}53.5%{transform:translateY(-14px)}}.on{animation:on 10s steps(1) infinite}@keyframes on{0%{opacity:0}52.5%,96%{opacity:1}97%{opacity:0}}.off{animation:off 10s steps(1) infinite}@keyframes off{0%{opacity:1}52.5%{opacity:0}97%{opacity:1}}@media(prefers-reduced-motion:reduce){.off{opacity:0}.walk{transform:translateX(919px)}}`,
    b,
  );
}

// One step per week; the character walks across the past year.
export function level(mode, weeks) {
  const sums = weeks.map((w) => w.contributionDays.reduce((a, d) => a + d.contributionCount, 0)),
    total = sums.reduce((a, b) => a + b, 0),
    mx = Math.max(1, ...sums);
  const C = P[mode],
    n = sums.length,
    c = 20,
    W = n * c + 40,
    H = 330,
    gy = 290;
  seed = 11;
  let b = r(0, 0, W, H, C.bg);
  for (let i = 0; i < 70; i++) b += t(rnd() * W, rnd() * 150 + 10, 15, C.l1, bit());
  b += cloud(C, 620, 36, 9, 18) + cloud(C, 180, 70, 7, 24);
  const hs = sums.map((s) => (s ? 1 + Math.round(Math.sqrt(s / mx) * 7) : 0));
  hs.forEach((h, i) => {
    for (let j = 0; j < h; j++) {
      const top = j === h - 1,
        x = 20 + i * c,
        y = gy - (j + 1) * c;
      b +=
        r(x, y, c - 1, c - 1, top ? C.c3 : j >= 4 ? C.ink : j >= 2 ? C.l2 : C.l1) +
        t(
          x + c / 2,
          y + c / 2,
          17,
          top ? C.hit : j >= 4 ? C.bg : C.ink,
          bit(),
          top || j >= 4 ? '' : 'opacity=".45"',
        );
    }
  });
  b += r(0, gy, W, H - gy, C.g) + r(0, gy, W, 5, C.c1);
  b += `<text x="20" y="34" font-size="34" fill="${C.ink}" style="text-anchor:start">${total.toLocaleString('en-US')} contributions, one level</text>`;
  const f = [];
  hs.forEach((h, i) => {
    const p = (i / n) * 94,
      y = gy - h * c - 36,
      x = 20 + i * c - 4;
    f.push(`${p.toFixed(2)}%{transform:translate(${x}px,${y}px)}`);
  });
  f.push(`95%,100%{transform:translate(${W + 20}px,${gy - 36}px)}`);
  b += `<g class="run">${person(C, 2)}</g>`;
  return wrap(
    W,
    H,
    `${total} contributions in the last year, drawn as a platform level`,
    `@keyframes drift{to{transform:translateX(60px)}}.run{animation:run 24s linear infinite}@keyframes run{${f.join('')}}`,
    b,
  );
}
