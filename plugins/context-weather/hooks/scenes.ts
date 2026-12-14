import type { Weather } from '../types'

// Three mountain skies, drawn as plain SVG. The sun and the clouds sit at the
// top and the ranges at the foot, so the words in the middle stay easy to read.

type Pt = [number, number]

const cloud = (x: number, y: number, s: number, cls: string, fill: string, o: number): string =>
  `<g class="${cls}" transform="translate(${x} ${y}) scale(${s})" opacity="${o}">` +
  `<ellipse cx="0" cy="0" rx="90" ry="34" fill="${fill}"/>` +
  `<ellipse cx="-48" cy="-18" rx="46" ry="34" fill="${fill}"/>` +
  `<ellipse cx="12" cy="-34" rx="58" ry="44" fill="${fill}"/>` +
  `<ellipse cx="62" cy="-12" rx="40" ry="28" fill="${fill}"/>` +
  `</g>`

// A long flat band of cloud that sits on the peaks.
const band = (y: number, cls: string, fill: string, o: number): string =>
  `<g class="${cls}" opacity="${o}">` +
  [0, 260, 520, 780, 1040, 1300, 1560]
    .map((x, i) => `<ellipse cx="${x}" cy="${y + (i % 2) * 14}" rx="210" ry="${34 + (i % 3) * 8}" fill="${fill}"/>`)
    .join('') +
  `</g>`

const PEAKS_FAR: Pt[] = [[0, 640], [180, 560], [330, 620], [520, 520], [680, 600], [860, 500], [1040, 590], [1200, 530], [1380, 600], [1560, 540], [1600, 560]]
const PEAKS_MID: Pt[] = [[0, 760], [140, 690], [260, 720], [420, 600], [560, 700], [700, 640], [820, 690], [980, 560], [1120, 680], [1260, 620], [1400, 700], [1520, 650], [1600, 690]]
const RIDGE: Pt[] = [[0, 880], [200, 840], [380, 870], [600, 820], [820, 860], [1060, 830], [1300, 870], [1480, 835], [1600, 850]]

const range = (pts: Pt[], fill: string): string =>
  `<path d="M0 1000 ${pts.map(([x, y]) => `L${x} ${y}`).join(' ')} L1600 1000Z" fill="${fill}"/>`

// Snow on each peak: the cap follows both slopes down, with a ragged lower edge.
const caps = (pts: Pt[], fill: string, o: number): string => {
  let out = ''
  for (let i = 1; i < pts.length - 1; i += 1) {
    const [lx, ly] = pts[i - 1]
    const [px, py] = pts[i]
    const [rx, ry] = pts[i + 1]
    if (py >= ly || py >= ry) continue
    const t = 0.45
    const a: Pt = [px + (lx - px) * t, py + (ly - py) * t]
    const b: Pt = [px + (rx - px) * t, py + (ry - py) * t]
    const low = Math.max(a[1], b[1])
    out +=
      `<path d="M${px} ${py} L${b[0]} ${b[1]} L${px + (b[0] - px) * 0.55} ${low - 6} ` +
      `L${px + (b[0] - px) * 0.2} ${low + 4} L${px - (px - a[0]) * 0.25} ${low - 8} ` +
      `L${px - (px - a[0]) * 0.6} ${low + 2} L${a[0]} ${a[1]}Z" fill="${fill}" opacity="${o}"/>`
  }

  return out
}

// Small pines along the near ridge.
const pines = (fill: string): string => {
  let out = ''
  for (let i = 0; i < 26; i += 1) {
    const x = 30 + i * 61 + ((i * 37) % 23)
    const h = 34 + ((i * 53) % 26)
    const y = 905 + ((i * 29) % 30)
    out += `<path d="M${x} ${y - h} L${x + h * 0.32} ${y} L${x - h * 0.32} ${y}Z" fill="${fill}"/>`
  }

  return out
}

const land = (far: string, mid: string, snow: string, snowO: number, near: string, tree: string, middle = ''): string =>
  `<g class="land"><g class="far">${range(PEAKS_FAR, far)}</g>` +
  middle +
  `${range(PEAKS_MID, mid)}${caps(PEAKS_MID, snow, snowO)}` +
  `${range(RIDGE, near)}${pines(tree)}</g>`

const open = (label: string, css: string): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${label}"><style>` +
  `.d1{animation:drift 90s linear infinite}.d2{animation:drift 130s linear infinite}.d3{animation:drift 170s linear infinite}` +
  `@keyframes drift{from{translate:-40px 0}50%{translate:60px 0}to{translate:-40px 0}}` +
  `@media (prefers-color-scheme: dark){.land{filter:brightness(.5)}}` +
  css +
  `</style>`

const rays = (): string => {
  let out = ''
  for (let i = 0; i < 12; i += 1) {
    out += `<rect x="-5" y="-190" width="10" height="56" rx="5" fill="#ffd45a" transform="rotate(${i * 30})"/>`
  }

  return out
}

const rain = (): string => {
  let out = ''
  for (let i = 0; i < 80; i += 1) {
    const x = (i * 137) % 1640
    const y = (i * 71) % 1000
    const cls = `r${i % 4}`
    out += `<line class="${cls}" x1="${x}" y1="${y}" x2="${x - 14}" y2="${y + 46}" stroke="#9aabbf" stroke-width="2.4" stroke-linecap="round" opacity="0.5"/>`
  }

  return out
}

const SUNNY =
  open(
    'A clear alpine sky with a slow turning sun over snowy peaks',
    `.sky{fill:url(#s)}.spin{animation:spin 120s linear infinite;transform-origin:0 0}` +
      `.glow{animation:glow 9s ease-in-out infinite}` +
      `@keyframes spin{to{rotate:360deg}}@keyframes glow{50%{opacity:.55}}` +
      `@media (prefers-color-scheme: dark){.sky{fill:url(#sd)}}`,
  ) +
  `<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5eaee8"/><stop offset="0.6" stop-color="#bfe2fb"/><stop offset="1" stop-color="#eef7ff"/></linearGradient>` +
  `<linearGradient id="sd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#10273f"/><stop offset="1" stop-color="#28425c"/></linearGradient></defs>` +
  `<rect class="sky" width="1600" height="1000"/>` +
  `<g transform="translate(1380 170)"><circle class="glow" r="210" fill="#ffe27a" opacity="0.35"/><g class="spin">${rays()}</g><circle r="112" fill="#ffcf3f"/><circle r="92" fill="#ffdd66"/></g>` +
  cloud(260, 150, 1, 'd1', '#ffffff', 0.9) +
  cloud(820, 110, 0.7, 'd2', '#ffffff', 0.8) +
  land('#a9c4dc', '#6f8aa3', '#ffffff', 0.95, '#3f5a4a', '#2c4636') +
  `</svg>`

const CLOUDY =
  open(
    'A grey sky with cloud sitting on the peaks',
    `.sky{fill:url(#c)}@media (prefers-color-scheme: dark){.sky{fill:url(#cd)}}`,
  ) +
  `<defs><linearGradient id="c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a6b3c0"/><stop offset="1" stop-color="#dde3e9"/></linearGradient>` +
  `<linearGradient id="cd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#252d37"/><stop offset="1" stop-color="#38414c"/></linearGradient></defs>` +
  `<rect class="sky" width="1600" height="1000"/>` +
  `<circle cx="1380" cy="170" r="100" fill="#fff3c2" opacity="0.5"/>` +
  cloud(1330, 190, 1.5, 'd2', '#f4f6f8', 0.95) +
  cloud(220, 140, 1.4, 'd1', '#ffffff', 0.95) +
  cloud(640, 100, 1.1, 'd3', '#eef1f4', 0.95) +
  cloud(980, 170, 1.3, 'd1', '#ffffff', 0.9) +
  cloud(1560, 90, 1, 'd3', '#eef1f4', 0.9) +
  land('#b4bfca', '#7d8b98', '#eef2f5', 0.9, '#55655c', '#44544b', band(540, 'd2', '#eef1f4', 0.85)) +
  band(610, 'd3', '#f4f6f8', 0.7) +
  `</svg>`

const RAINY =
  open(
    'A dark sky with rain falling on the range',
    `.sky{fill:url(#r)}.r0{animation:fall 2.2s linear infinite}.r1{animation:fall 2.8s linear infinite -1s}` +
      `.r2{animation:fall 3.3s linear infinite -2s}.r3{animation:fall 2.5s linear infinite -.6s}` +
      `@keyframes fall{from{translate:90px -300px}to{translate:-220px 720px}}` +
      `@media (prefers-color-scheme: dark){.sky{fill:url(#rd)}}`,
  ) +
  `<defs><linearGradient id="r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5f7184"/><stop offset="1" stop-color="#a3afbc"/></linearGradient>` +
  `<linearGradient id="rd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#12171e"/><stop offset="1" stop-color="#252d37"/></linearGradient></defs>` +
  `<rect class="sky" width="1600" height="1000"/>` +
  land('#8592a0', '#56636f', '#c3ccd5', 0.7, '#3b4843', '#2f3b36', band(560, 'd1', '#8b98a6', 0.9)) +
  band(640, 'd3', '#7f8c9a', 0.75) +
  `<g>${rain()}</g>` +
  cloud(240, 130, 1.6, 'd1', '#5f6e7f', 0.98) +
  cloud(700, 90, 1.5, 'd3', '#6e7d8e', 0.98) +
  cloud(1120, 150, 1.7, 'd2', '#5a6878', 0.98) +
  cloud(1500, 100, 1.4, 'd1', '#6e7d8e', 0.95) +
  cloud(20, 230, 1.1, 'd3', '#7c8a9a', 0.9) +
  cloud(900, 240, 1, 'd2', '#7c8a9a', 0.85) +
  `</svg>`

export const SCENES: Record<Weather, { svg: string; alt: string }> = {
  sunny: { svg: SUNNY, alt: 'Clear alpine sky: the context window has lots of room' },
  cloudy: { svg: CLOUDY, alt: 'Cloud on the peaks: the context window is filling up' },
  rainy: { svg: RAINY, alt: 'Rain on the range: the context window is nearly full, autocompact is close' },
}
