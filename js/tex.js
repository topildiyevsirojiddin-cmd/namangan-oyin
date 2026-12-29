// Hamma teksturalar shu yerda, kod bilan chiziladi (tashqi rasm yo'q)
import * as THREE from 'three';
export const U = { night: { value: 0 }, time: { value: 0 }, wet: { value: 0 } };
let seed = 1234;
export const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
export const rr = (a, b) => a + rnd() * (b - a);
export const pick = a => a[Math.floor(rnd() * a.length)];
export function canvas(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d', { willReadFrequently: true }), w, h); return c; }
export function tex(c, o = {}) {
  const t = new THREE.CanvasTexture(c); t.colorSpace = o.data ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  if (o.rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; } t.anisotropy = 8; return t;
}
export function noise(g, w, h, amt, step = 1) {
  const d = g.getImageData(0, 0, w, h), a = d.data;
  for (let i = 0; i < a.length; i += 4) { const n = (rnd() - .5) * amt; a[i] += n; a[i + 1] += n; a[i + 2] += n; }
  g.putImageData(d, 0, 0);
}
function blotch(g, w, h, n, r0, r1, col, al) {
  for (let i = 0; i < n; i++) {
    const x = rr(0, w), y = rr(0, h), r = rr(r0, r1);
    for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) {
      if (x + ox + r < 0 || x + ox - r > w || y + oy + r < 0 || y + oy - r > h) continue;
      const q = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r);
      q.addColorStop(0, `rgba(${col},${al})`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.fillRect(x + ox - r, y + oy - r, 2 * r, 2 * r);
    }
  }
}
export const asphalt = () => tex(canvas(512, 512, (g, w, h) => {
  g.fillStyle = '#77756f'; g.fillRect(0, 0, w, h); blotch(g, w, h, 40, 30, 110, '40,40,42', .13); blotch(g, w, h, 30, 30, 90, '130,128,122', .1);
  for (let i = 0; i < 9000; i++) { const v = rr(70, 175) | 0; g.fillStyle = `rgba(${v},${v},${v},.5)`; g.fillRect(rr(0, w), rr(0, h), 1.6, 1.6); }
  g.strokeStyle = 'rgba(25,25,28,.55)';
  for (let i = 0; i < 7; i++) { g.lineWidth = rr(.6, 2); g.beginPath(); let x = rr(0, w), y = rr(0, h); g.moveTo(x, y); for (let k = 0; k < 9; k++) g.lineTo(x += rr(-24, 24), y += rr(-6, 26)); g.stroke(); }
  g.fillStyle = 'rgba(55,54,52,.3)'; g.fillRect(90, 300, 120, 70); noise(g, w, h, 26);
}), { rep: 1 });
export const paver = () => tex(canvas(512, 512, (g, w, h) => {
  g.fillStyle = '#8f8a82'; g.fillRect(0, 0, w, h); const s = 64;
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    const v = rr(-12, 12), red = (x + y) % 4 == 0; g.fillStyle = red ? `rgb(${172 + v},${132 + v},${112 + v})` : `rgb(${186 + v},${179 + v},${166 + v})`; g.fillRect(x * s + 1.5, y * s + 1.5, s - 3, s - 3);
    g.fillStyle = 'rgba(255,255,255,.10)'; g.fillRect(x * s + 2, y * s + 2, s - 4, 3); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(x * s + 2, y * s + s - 5, s - 4, 3);
  }
  blotch(g, w, h, 22, 20, 90, '70,62,50', .14); noise(g, w, h, 18);
}), { rep: 1 });
export const grass = () => tex(canvas(512, 512, (g, w, h) => {
  g.fillStyle = '#4d6a2c'; g.fillRect(0, 0, w, h); blotch(g, w, h, 40, 20, 80, '95,120,45', .3); blotch(g, w, h, 30, 20, 70, '40,62,24', .3);
  for (let i = 0; i < 16000; i++) { const x = rr(0, w), y = rr(0, h); g.strokeStyle = `rgba(${rr(60, 130) | 0},${rr(95, 160) | 0},${rr(30, 65) | 0},.5)`; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rr(-3, 3), y - rr(2, 7)); g.stroke(); }
}), { rep: 1 });
export const dirt = () => tex(canvas(512, 512, (g, w, h) => {
  g.fillStyle = '#a2937b'; g.fillRect(0, 0, w, h); blotch(g, w, h, 50, 20, 100, '120,102,78', .3); blotch(g, w, h, 40, 20, 80, '190,176,150', .25); blotch(g, w, h, 14, 20, 60, '92,108,56', .32);
  for (let i = 0; i < 3500; i++) { const v = rr(90, 190) | 0; g.fillStyle = `rgba(${v},${v * .92 | 0},${v * .78 | 0},.55)`; g.beginPath(); g.arc(rr(0, w), rr(0, h), rr(.6, 2.2), 0, 7); g.fill(); } noise(g, w, h, 22);
}), { rep: 1 });
export const waterN = () => tex(canvas(256, 256, (g, w, h) => {
  const H = new Float32Array(w * h); for (let k = 0; k < 26; k++) { const a = Math.round(rr(-6, 6)), b = Math.round(rr(-6, 6)), p = rr(0, 7), m = 1 / (1 + Math.hypot(a, b)); for (let y = 0; y < h; y++)for (let x = 0; x < w; x++)H[y * w + x] += Math.sin((a * x / w + b * y / h) * 6.283 + p) * m; }
  const d = g.createImageData(w, h); for (let y = 0; y < h; y++)for (let x = 0; x < w; x++) { const i = y * w + x, dx = H[y * w + (x + 1) % w] - H[i], dy = H[((y + 1) % h) * w + x] - H[i]; d.data[i * 4] = 128 + dx * 420; d.data[i * 4 + 1] = 128 + dy * 420; d.data[i * 4 + 2] = 255; d.data[i * 4 + 3] = 255; } g.putImageData(d, 0, 0);
}), { rep: 1, data: 1 });

// ---- fasad qatlamlari: alfa = shisha niqobi ----
const S = 512;
function win(g, x, y, w, h, o = {}) {
  g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x - 7, y - 7, w + 14, h + 14);
  g.fillStyle = o.frame || '#eceae4'; g.fillRect(x - 5, y - 5, w + 10, h + 10);
  const q = g.createLinearGradient(x, y, x + w * .5, y + h); q.addColorStop(0, '#2c3a45'); q.addColorStop(.5, '#4a5c68'); q.addColorStop(1, '#27323a'); g.fillStyle = q; g.fillRect(x, y, w, h);
  if (o.curtain) { g.fillStyle = 'rgba(214,204,186,.55)'; g.fillRect(x, y, w * .2, h); g.fillRect(x + w * .8, y, w * .2, h); }
  g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x, y, w, 9); g.fillRect(x, y, 6, h);
  g.fillStyle = o.frame || '#eceae4'; const n = o.n || 2; for (let i = 1; i < n; i++)g.fillRect(x + w * i / n - 4, y, 8, h); if (o.tr) g.fillRect(x, y + h * o.tr, w, 7);
  if (o.sill !== 0) { g.fillStyle = '#d9d5cb'; g.fillRect(x - 14, y + h + 5, w + 28, 11); g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x - 12, y + h + 16, w + 24, 7); }
  o.m.push([x, y, w, h]);
}
const grime = (g, a = .1) => { blotch(g, S, S, 24, 30, 140, '80,70,55', a); blotch(g, S, S, 16, 30, 120, '255,250,240', a); };
const L = [
  (g, m) => { g.fillStyle = '#e9e1d0'; g.fillRect(0, 0, S, S); grime(g); win(g, 166, 130, 180, 190, { m, n: 2, tr: .28, frame: '#cfe0e6', curtain: 1 }); g.fillStyle = '#8d8578'; g.fillRect(0, 440, S, 72); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(0, 436, S, 5); noise(g, S, S, 14); },
  (g, m) => { g.fillStyle = '#d9d3c6'; g.fillRect(0, 0, S, S); grime(g); win(g, 130, 110, 250, 240, { m, n: 3, tr: .25, curtain: 1 }); g.fillStyle = 'rgba(60,55,48,.6)'; g.fillRect(0, 0, S, 6); g.fillRect(0, 0, 6, S); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(0, 6, S, 4); noise(g, S, S, 14); },
  (g, m) => { g.fillStyle = '#ede4d0'; g.fillRect(0, 0, S, S); grime(g, .06); g.fillStyle = '#f7f1e3'; g.fillRect(0, 0, 62, S); g.fillRect(450, 0, 62, S); g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(62, 0, 9, S); g.fillStyle = '#f7f1e3'; g.fillRect(0, 0, S, 46); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(0, 46, S, 9);
    g.fillStyle = '#fbf6ea'; g.beginPath(); g.arc(256, 190, 118, Math.PI, 0); g.lineTo(374, 430); g.lineTo(138, 430); g.fill(); win(g, 160, 190, 192, 220, { m, n: 2, tr: .0 }); const q = g.createLinearGradient(0, 90, 0, 190); q.addColorStop(0, '#26323b'); q.addColorStop(1, '#46565f'); g.fillStyle = q; g.beginPath(); g.arc(256, 190, 94, Math.PI, 0); g.fill(); m.push([172, 120, 168, 70]); g.fillStyle = '#eceae4'; g.fillRect(252, 98, 8, 92); g.fillRect(160, 186, 192, 8); noise(g, S, S, 10); },
  (g, m) => { g.fillStyle = '#c9c6bf'; g.fillRect(0, 0, S, S); g.fillStyle = '#b9b5ac'; g.fillRect(0, 0, S, 120); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(0, 120, S, 10); win(g, 16, 136, 300, 320, { m, n: 2, frame: '#4a4d50', sill: 0 }); win(g, 340, 136, 156, 366, { m, n: 1, frame: '#4a4d50', sill: 0 }); for (let i = 0; i < 26; i++) { g.fillStyle = `hsla(${rr(0, 360)},45%,55%,.55)`; const w = rr(14, 34), h = rr(18, 60); g.fillRect(rr(24, 280), 440 - h, w, h); } g.fillStyle = '#e8e6df'; g.fillRect(478, 300, 8, 60); g.fillStyle = '#6d6a64'; g.fillRect(0, 468, 326, 44); noise(g, S, S, 10); },
  (g, m) => { g.fillStyle = '#e6d9bd'; g.fillRect(0, 0, S, S); grime(g, .08); g.fillStyle = '#2f7f96'; g.fillRect(0, 0, S, 40); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#e9dfc7' : '#174f73'; g.beginPath(); g.moveTo(i * 32, 36); g.lineTo(i * 32 + 16, 6); g.lineTo(i * 32 + 32, 36); g.fill(); } g.fillStyle = '#f4ead2'; g.beginPath(); g.moveTo(70, S); g.lineTo(70, 220); g.quadraticCurveTo(90, 120, 256, 80); g.quadraticCurveTo(422, 120, 442, 220); g.lineTo(442, S); g.fill(); const q = g.createLinearGradient(0, 110, 0, S); q.addColorStop(0, '#2b2620'); q.addColorStop(1, '#544736'); g.fillStyle = q; g.beginPath(); g.moveTo(96, S); g.lineTo(96, 226); g.quadraticCurveTo(116, 144, 256, 106); g.quadraticCurveTo(396, 144, 416, 226); g.lineTo(416, S); g.fill(); for (let i = 0; i < 60; i++) { g.fillStyle = `hsl(${pick([5, 30, 45, 100, 340])},65%,${rr(35, 58)}%)`; g.beginPath(); g.arc(rr(110, 402), rr(430, 505), rr(6, 15), 0, 7); g.fill(); } m.push([120, 200, 270, 190]); noise(g, S, S, 12); },
  (g, m) => { g.fillStyle = '#5d6a72'; g.fillRect(0, 0, S, S); for (let y = 0; y < 2; y++)for (let x = 0; x < 2; x++) { const v = rr(-14, 14); const q = g.createLinearGradient(x * 256, y * 256, x * 256 + 256, y * 256 + 256); q.addColorStop(0, `rgb(${62 + v},${96 + v},${116 + v})`); q.addColorStop(1, `rgb(${40 + v},${66 + v},${84 + v})`); g.fillStyle = q; g.fillRect(x * 256 + 7, y * 256 + 7, 242, 242); m.push([x * 256 + 7, y * 256 + 7, 242, 242]); } g.fillStyle = '#c8ccce'; g.fillRect(0, 0, S, 24); },
  (g, m) => { g.fillStyle = '#e6ddcb'; g.fillRect(0, 0, S, S); grime(g, .13); g.fillStyle = '#8d8578'; g.fillRect(0, 440, S, 72); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(0, 436, S, 5); noise(g, S, S, 16); },
  (g, m) => { g.fillStyle = '#d9d3c6'; g.fillRect(0, 0, S, S); grime(g); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(56, 60, 400, 390); g.fillStyle = '#efece4'; g.fillRect(64, 64, 384, 380); win(g, 76, 76, 360, 190, { m, n: 4, sill: 0 }); g.fillStyle = pick(['#b5c4c9', '#c9bfa8']); g.fillRect(64, 276, 384, 168); g.fillStyle = 'rgba(0,0,0,.14)'; for (let i = 0; i < 24; i++)g.fillRect(64 + i * 16, 276, 3, 168); g.fillStyle = '#eeeeea'; g.fillRect(350, 330, 86, 60); g.fillStyle = '#777'; g.beginPath(); g.arc(384, 360, 22, 0, 7); g.fill(); g.fillStyle = 'rgba(60,55,48,.6)'; g.fillRect(0, 0, S, 6); g.fillRect(0, 0, 6, S); noise(g, S, S, 12); },
  (g, m) => { g.fillStyle = '#7f7c77'; g.fillRect(0, 0, S, S); blotch(g, S, S, 40, 20, 120, '40,38,36', .25); blotch(g, S, S, 30, 20, 90, '190,186,178', .18); g.strokeStyle = 'rgba(40,38,36,.5)'; g.lineWidth = 3; for (let i = 0; i < 4; i++)g.strokeRect(-4, i * 128, S + 8, 128); noise(g, S, S, 26); },
  (g, m) => { for (let i = 0; i < 32; i++) { const q = g.createLinearGradient(i * 16, 0, i * 16 + 16, 0); q.addColorStop(0, '#8b8b8b'); q.addColorStop(.35, '#e4e4e4'); q.addColorStop(.6, '#cfcfcf'); q.addColorStop(1, '#777'); g.fillStyle = q; g.fillRect(i * 16, 0, 16, S); } blotch(g, S, S, 34, 20, 90, '120,74,40', .16); g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, 0, S, 5); g.fillRect(0, 256, S, 4); noise(g, S, S, 12); },
];
export function facadeArray() {
  const data = new Uint8Array(S * S * 4 * L.length);
  L.forEach((f, i) => {
    const m = [], c = canvas(S, S, g => f(g, m)), d = c.getContext('2d').getImageData(0, 0, S, S).data, off = i * S * S * 4;
    for (let y = 0; y < S; y++)for (let x = 0; x < S; x++) { const s = (y * S + x) * 4, t = off + ((S - 1 - y) * S + x) * 4; data[t] = d[s]; data[t + 1] = d[s + 1]; data[t + 2] = d[s + 2]; data[t + 3] = 0; }
    for (const [x, y, w, h] of m) for (let v = y | 0; v < y + h; v++)for (let u = x | 0; u < x + w; u++) { const s = (v * S + u) * 4, lum = d[s] + d[s + 1] + d[s + 2]; if (lum < 350) data[off + ((S - 1 - v) * S + u) * 4 + 3] = 255; }
  });
  const t = new THREE.DataArrayTexture(data, S, S, L.length); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}
// koshin naqshi
export const tiles = (a = '#1c5f8f', b = '#2fa3b5', c = '#f1e7cf', d = '#d9a441') => tex(canvas(512, 512, (g, w, h) => {
  g.fillStyle = a; g.fillRect(0, 0, w, h); const s = 128;
  for (let y = 0; y <= 4; y++)for (let x = 0; x <= 4; x++)for (const [ox, oy, r] of [[0, 0, 56], [64, 64, 34]]) {
    g.save(); g.translate(x * s + ox, y * s + oy); g.fillStyle = c; for (const q of [0, Math.PI / 4]) { g.save(); g.rotate(q); g.fillRect(-r * .62, -r * .62, r * 1.24, r * 1.24); g.restore(); }
    g.fillStyle = b; for (const q of [0, Math.PI / 4]) { g.save(); g.rotate(q); g.fillRect(-r * .5, -r * .5, r, r); g.restore(); } g.fillStyle = c; g.beginPath(); for (let i = 0; i < 16; i++) { const R = i % 2 ? r * .18 : r * .42, t = i * Math.PI / 8; g.lineTo(Math.cos(t) * R, Math.sin(t) * R); } g.fill(); g.fillStyle = d; g.beginPath(); g.arc(0, 0, r * .13, 0, 7); g.fill(); g.restore();
  }
  noise(g, w, h, 16);
}), { rep: 1 });
export const brick = (base = '#c79f74') => tex(canvas(512, 512, (g, w, h) => {
  g.fillStyle = '#d8c7a8'; g.fillRect(0, 0, w, h); const c = new THREE.Color(base); for (let y = 0; y < 32; y++)for (let x = -1; x < 9; x++) { const v = rr(-.07, .07); g.fillStyle = `rgb(${(c.r ** .4545 + v) * 255 | 0},${(c.g ** .4545 + v) * 255 | 0},${(c.b ** .4545 + v) * 255 | 0})`; g.fillRect(x * 64 + (y % 2) * 32 + 1, y * 16 + 1, 61, 13); } noise(g, w, h, 20);
}), { rep: 1 });
export const leaf = (hue, dens = 90) => tex(canvas(256, 256, (g, w, h) => {
  for (let i = 0; i < dens; i++) { const a = rr(0, 6.28), r = Math.sqrt(rnd()) * 104, x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r, l = 20 + (i / dens) * 26 + rr(-4, 4) + (128 - y) * .05; g.save(); g.translate(x, y); g.rotate(rr(0, 6.28)); g.fillStyle = `hsl(${hue + rr(-12, 8)},${rr(24, 40)}%,${l}%)`; g.beginPath(); g.moveTo(0, -16); g.quadraticCurveTo(13, -7, 5, 2); g.quadraticCurveTo(12, 9, 0, 16); g.quadraticCurveTo(-12, 9, -5, 2); g.quadraticCurveTo(-13, -7, 0, -16); g.fill(); g.strokeStyle = 'rgba(255,255,200,.13)'; g.beginPath(); g.moveTo(0, -14); g.lineTo(0, 14); g.stroke(); g.restore(); }
}));
export const flowers = () => tex(canvas(512, 512, (g, w, h) => {
  g.fillStyle = '#35521f'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { g.fillStyle = `hsl(${rr(80, 115)},45%,${rr(18, 38)}%)`; g.fillRect(rr(0, w), rr(0, h), 3, rr(4, 11)); }
  for (let i = 0; i < 900; i++) { const x = rr(0, w), y = rr(0, h), r = rr(6, 12), v = rr(180, 255) | 0; for (let k = 0; k < 6; k++) { const a = k * 1.047 + x; g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.arc(x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55, r * .48, 0, 7); g.fill(); } g.fillStyle = '#ffd84a'; g.beginPath(); g.arc(x, y, r * .3, 0, 7); g.fill(); }
}), { rep: 1 });
export const adras = (h1, h2) => tex(canvas(256, 256, (g, w, h) => {
  g.fillStyle = '#f6efe2'; g.fillRect(0, 0, w, h); for (let x = 0; x < 4; x++)for (let y = 0; y < 3; y++) { const X = x * 64 + 32, Y = y * 86 + 43 + (x % 2) * 43; for (let k = 0; k < 4; k++) { g.fillStyle = [`hsl(${h1},75%,38%)`, '#f6efe2', `hsl(${h2},80%,48%)`, '#1d2a55'][k]; const r = 1 - k * .24; for (const oy of [-h, 0, h]) { g.beginPath(); for (let i = 0; i <= 24; i++) { const t = i / 24 * 6.283; g.lineTo(X + Math.cos(t) * 27 * r + (i % 2 ? 2.5 : -2.5), Y + oy + Math.sin(t) * 40 * r); } g.fill(); } } }
}), { rep: 1 });
export const glow = () => tex(canvas(128, 128, g => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.25, 'rgba(255,255,255,.42)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); }));
export const SIGNS = ['OSHXONA', 'DORIXONA', 'ISSIQ NON', 'SOMSA', 'CHOYXONA', 'MEVA-SABZAVOT', 'SARTAROSHXONA', 'KIYIM-KECHAK', 'KITOBLAR', 'GULLAR', 'ELEKTRONIKA', 'QANDOLATCHILIK', 'MILLIY TAOMLAR', 'POYABZAL', 'ATLAS-ADRAS', 'NOTARIUS', 'MEBEL', 'OSH MARKAZI', 'TELEFON TA’MIRI', 'MUZQAYMOQ', 'QURILISH MOLLARI', 'OPTIKA', 'BOLALAR OLAMI', 'KABOB'];
export const signAtlas = () => tex(canvas(1024, 1536, g => {
  const C = [['#b3202a', '#fff'], ['#0d7a4b', '#fff'], ['#d9861a', '#2a1500'], ['#1d3f8f', '#fff'], ['#f4f1e8', '#a01f2b'], ['#5b1f6e', '#ffe9a8'], ['#13171c', '#ffc93d'], ['#f4f1e8', '#0b5f74']];
  SIGNS.forEach((s, i) => { const x = (i % 2) * 512, y = (i >> 1) * 128, [a, b] = C[(i * 5 + (i >> 3)) % 8]; g.fillStyle = a; g.fillRect(x, y, 512, 128); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x, y, 512, 10); g.fillStyle = b; g.font = '800 64px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(s).width; g.save(); g.translate(x + 256, y + 68); g.scale(Math.min(1, 470 / w), 1); g.fillText(s, 0, 0); g.restore(); });
}));
export const plate = (t, o = {}) => tex(canvas(o.w || 1024, o.h || 160, (g, w, h) => { if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, w, h); } g.fillStyle = o.fg || '#fff'; g.font = `${o.wt || 800} ${h * (o.s || .62)}px ${o.font || 'Arial'}`; g.textAlign = 'center'; g.textBaseline = 'middle'; const m = g.measureText(t).width; g.translate(w / 2, h * .54); g.scale(Math.min(1, w * .94 / m), 1); g.fillText(t, 0, 0); }));
