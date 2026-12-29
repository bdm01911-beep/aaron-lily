/* 像素美术：全部在低分辨率画布上画，再整数倍放大。光从左上来。 */
const ART = (() => {
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; };
  const G = c => c.getContext('2d', { willReadFrequently: true });
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const hash = (x, y = 0, s = 7) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s, 1274126177); n = Math.imul(n ^ (n >>> 13), 1103515245); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const smooth = (x, y, k, s) => { const a = Math.floor(x / k), b = Math.floor(y / k), u = x / k - a, v = y / k - b, m = (p, q, t) => p + (q - p) * t; return m(m(hash(a, b, s), hash(a + 1, b, s), u), m(hash(a, b + 1, s), hash(a + 1, b + 1, s), u), v); };
  const INK = '#5a4358';
  const STONE = ['#fffdf5', '#f6f0e6', '#e4dedb', '#c9c4cf', '#a5a3ba', '#7f809d'];
  const BLUE = ['#c9efff', '#93d3f2', '#66b2df', '#4a8dc2', '#3b6d9f'], PINK = ['#ffd9d6', '#ffafb0', '#f28a97', '#d16580', '#a54c6b'], MINT = ['#dcf9d8', '#a5e6bd', '#73cba2', '#4fa589', '#3c7f73'], STRAW = ['#fff3c0', '#fbdc8c', '#ebbe66', '#c8944c', '#9b6d42'], SLATE = ['#d6d9ea', '#b0b5d0', '#8d92b5', '#6c7096', '#535577'];
  const WOOD = ['#f6d3a4', '#dfae7a', '#bf8759', '#976348', '#714739'], LEAF = ['#d3f5a0', '#a2df86', '#6cc37a', '#459a6c', '#34766a'], ROSE = ['#fff0f3', '#ffd3df', '#ffadc4', '#e8839f', '#b95f86'];

  /* 自动描边 */
  const outline = (c, col = INK) => {
    const w = c.width + 2, h = c.height + 2, o = mk(w, h), g = G(o); g.drawImage(c, 1, 1); const d = g.getImageData(0, 0, w, h).data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0;
    g.fillStyle = col; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) g.fillRect(x, y, 1, 1); return o;
  };
  const sprite = (rows, pal, half, line = INK) => {
    if (half) rows = rows.map(r => r + [...r].reverse().join('')); const c = mk(Math.max(...rows.map(r => r.length)), rows.length), g = G(c);
    rows.forEach((r, y) => [...r].forEach((k, x) => { if (pal[k]) R(g, x, y, 1, 1, pal[k]); })); return line ? outline(c, line) : c;
  };
  const cache = {}, memo = (k, f) => cache[k] || (cache[k] = f());

  /* ---------- 材质 ---------- */
  const brick = (g, x, y, w, h, round, seed = 1) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const row = Math.floor(j / 4), off = (row % 2) * 4, col = Math.floor((i + off) / 8), t = i / w, seam = (j % 4 === 3 || (i + off) % 8 === 7) && hash(col, row, seed) > .45; let k = hash(col, row, seed + 3) > .78 ? 2 : 1; if (seam) k++; if (round) k += t < .16 ? -1 : t > .86 ? 2 : t > .64 ? 1 : 0; else if (i === 0) k--; else if (i >= w - 2) k++; R(g, x + i, y + j, 1, 1, STONE[Math.max(0, Math.min(5, k))]); } };
  const tiles = (g, x, y, w, h, P, inset) => { for (let j = 0; j < h; j++) { const s = Math.round(inset * (1 - j / (h - 1))), row = Math.floor(j / 4); for (let i = s; i < w - s; i++) { let k = 1; if (j % 4 === 3) k = 3; else if ((i + (row % 2) * 2) % 5 === 4) k = 2; else if (hash(Math.floor((i + (row % 2) * 2) / 5), row, 9) > .7) k = 2; if (j === 0 || i === s) k = 0; if (i > w * .8 && k < 3) k++; if (j === h - 1) k = 4; R(g, x + i, y + j, 1, 1, P[k]); } } };
  const cone = (g, cx, y, w, h, P) => { for (let j = 0; j < h; j++) { const hw = Math.max(.5, (j + 1) / h * w / 2); for (let i = Math.ceil(-hw); i < hw; i++) { const t = (i + .5) / hw, b = j + Math.round((1 - t * t) * -1.6), row = ((b % 4) + 4) % 4; let k = t < -.55 ? 0 : t < .1 ? 1 : t < .6 ? 2 : 3; if (row === 3) k++; if (j === h - 1) k = 4; R(g, cx + i, y + j, 1, 1, P[Math.min(4, k)]); } } };
  const planks = (g, x, y, w, h, up) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = up ? i : j, b = up ? j : i; let k = a % 4 === 3 ? 3 : a % 4 === 0 ? 0 : 1; if (hash(Math.floor(a / 4), Math.floor(b / 5), 4) > .8 && k === 1) k = 2; if (i > w * .8 && k < 3) k++; R(g, x + i, y + j, 1, 1, WOOD[k]); } };
  const timber = (g, x, y, w, h) => { R(g, x, y, w, h, '#fff6e2'); R(g, x + Math.floor(w * .72), y, Math.ceil(w * .28), h, '#f0ddc8'); R(g, x, y, w, 1, '#d9bfa9'); const b = (a, c, d, e) => R(g, a, c, d, e, WOOD[3]); b(x, y, 1, h); b(x + w - 1, y, 1, h); b(x, y + h - 1, w, 1); b(x, y + Math.floor(h * .5), w, 1); };
  const win = (g, x, y, w = 4, h = 5) => { R(g, x - 1, y - 1, w + 2, h + 2, WOOD[3]); R(g, x, y, w, h, '#a8e2f2'); R(g, x, y, w, 1, '#e0f8fb'); R(g, x + (w >> 1), y, 1, h, '#5f9fc0'); };
  const arch = (g, x, y, w, h, c) => { R(g, x + 1, y, w - 2, 1, c); R(g, x, y + 1, w, h - 1, c); };
  const door = (g, x, y, w, h) => { arch(g, x - 1, y - 1, w + 2, h + 1, WOOD[4]); arch(g, x, y, w, h, WOOD[2]); for (let i = 1; i < w; i += 2) R(g, x + i, y + 1, 1, h - 1, WOOD[3]); R(g, x + w - 2, y + (h >> 1), 1, 1, '#ffe08a'); };
  const ivy = (g, x, y, n, s) => { for (let i = 0; i < n; i++) { const a = x + Math.floor(hash(i, s, 1) * 6 - 2), b = y + i; R(g, a, b, 2, 1, LEAF[i % 3 + 1]); if (hash(i, s, 5) > .75) R(g, a + 1, b, 1, 1, ROSE[2]); } };
  const flowers = (g, x, y, w) => { for (let i = 0; i < w; i++) { R(g, x + i, y + 1, 1, 1, LEAF[2]); if (i % 2 === 0) R(g, x + i, y, 1, 1, [ROSE[2], '#fff', '#ffd76e'][i / 2 % 3]); } };

  /* ---------- 房子 ---------- */
  const cot = (w, wh, rh, P, wall, f) => { const c = mk(w + 6, wh + rh + 8), g = G(c), y = rh + 6; if (wall === 'stone') brick(g, 3, y, w, wh); else if (wall === 'wood') planks(g, 3, y, w, wh); else timber(g, 3, y, w, wh); if (f && f.back) f.back(g, y); tiles(g, 0, 8, w + 6, rh, P, Math.round(w * .13)); R(g, 3, y + 2, w, 1, '#0002'); f && f.front(g, y); return outline(c); };
  const B = {
    home: () => cot(30, 15, 17, PINK, 'timber', { back: g => { brick(g, 25, 1, 5, 12); R(g, 24, 0, 7, 2, STONE[3]); }, front: (g, y) => { door(g, 8, y + 5, 6, 10); win(g, 21, y + 5, 6, 5); flowers(g, 20, y + 11, 8); cone(g, 13, 9, 11, 7, PINK); R(g, 10, 15, 6, 6, '#fff6e2'); win(g, 11, 16, 4, 4); } }),
    school: () => cot(28, 14, 14, BLUE, 'timber', { back: () => {}, front: (g, y) => { door(g, 14, y + 4, 6, 10); win(g, 6, y + 4, 4, 5); win(g, 24, y + 4, 4, 5); R(g, 13, 4, 8, 8, '#fff6e2'); R(g, 15, 5, 4, 5, '#7b6a80'); R(g, 16, 6, 2, 3, '#ffd76e'); cone(g, 17, 0, 12, 5, BLUE); } }),
    smith: () => cot(24, 13, 12, SLATE, 'stone', { back: g => { brick(g, 20, 0, 6, 13); R(g, 19, 0, 8, 2, STONE[4]); }, front: (g, y) => { arch(g, 5, y + 4, 9, 9, '#6b4a52'); R(g, 7, y + 9, 5, 4, '#ff8f5a'); R(g, 8, y + 10, 3, 3, '#ffe08a'); R(g, 17, y + 7, 7, 2, SLATE[4]); R(g, 19, y + 9, 3, 2, SLATE[3]); R(g, 18, y + 11, 5, 2, SLATE[4]); } }),
    clinic: () => cot(22, 12, 11, MINT, 'timber', { back: () => {}, front: (g, y) => { door(g, 5, y + 3, 5, 9); win(g, 17, y + 3, 5, 4); R(g, 12, y + 1, 4, 6, '#fffdf5'); R(g, 13, y + 2, 2, 4, LEAF[3]); R(g, 12, y + 3, 4, 1, LEAF[2]); flowers(g, 13, y + 10, 11); } }),
    kennel: () => { const c = mk(16, 14), g = G(c); planks(g, 2, 7, 12, 7, 1); tiles(g, 0, 0, 16, 8, PINK, 4); arch(g, 5, 8, 6, 6, '#6b4a52'); R(g, 6, 5, 4, 2, '#fff6e2'); return outline(c); },
    coop: () => { const c = mk(22, 20), g = G(c); R(g, 4, 17, 2, 3, WOOD[4]); R(g, 16, 17, 2, 3, WOOD[4]); planks(g, 3, 8, 16, 9, 1); tiles(g, 0, 0, 22, 9, STRAW, 4); arch(g, 5, 11, 5, 6, '#6b4a52'); win(g, 13, 11, 4, 3); for (let i = 0; i < 5; i++) R(g, 5 + i, 16 + (i >> 1), 4, 1, WOOD[i % 2 + 1]); return outline(c); },
    store: () => { const c = mk(22, 34), g = G(c); for (let j = 0; j < 20; j++) for (let i = 0; i < 16; i++) { const t = i / 16; let k = t < .15 ? 0 : t < .6 ? 1 : t < .85 ? 2 : 3; if (i % 4 === 3) k++; if (j === 5 || j === 14) k = 4; R(g, 3 + i, 14 + j, 1, 1, WOOD[Math.min(4, k)]); } cone(g, 11, 0, 22, 16, STRAW); door(g, 8, 25, 6, 9); return outline(c); },
    well: () => { const c = mk(16, 21), g = G(c); R(g, 2, 7, 1, 8, WOOD[3]); R(g, 13, 7, 1, 8, WOOD[3]); tiles(g, 0, 0, 16, 7, BLUE, 4); R(g, 7, 7, 1, 5, '#fff6e2'); R(g, 6, 10, 3, 3, WOOD[2]); brick(g, 1, 13, 14, 8, 1, 5); R(g, 2, 13, 12, 2, '#5f9fc0'); R(g, 3, 13, 5, 1, '#c9efff'); return outline(c); },
    mill: () => { const c = mk(20, 36), g = G(c); for (let j = 0; j < 25; j++) { const s = Math.round(2.5 * (1 - j / 24)); const t = mk(20, 1); brick(G(t), 0, 0, 18 - 2 * s, 1, 1, j >> 2); } const t = mk(18, 25); brick(G(t), 0, 0, 18, 25, 1, 8); for (let j = 0; j < 25; j++) { const s = Math.round(2.6 * (1 - j / 24)); g.drawImage(t, s, j, 18 - 2 * s, 1, 1 + s, 11 + j, 18 - 2 * s, 1); } cone(g, 10, 0, 18, 13, PINK); door(g, 7, 27, 6, 9); win(g, 8, 17, 4, 4); return outline(c); },
    wheel: () => { const c = mk(24, 26), g = G(c); brick(g, 2, 12, 18, 14, 0, 4); tiles(g, 0, 2, 22, 12, MINT, 4); win(g, 5, 16, 4, 4); R(g, 10, 0, 2, 4, SLATE[3]); R(g, 9, 0, 4, 2, '#ffe08a'); return outline(c); },
    wall: () => { const c = mk(26, 18), g = G(c); brick(g, 0, 4, 26, 14); for (let i = 0; i < 26; i += 6) brick(g, i, 0, 4, 4); R(g, 0, 5, 26, 1, STONE[3]); ivy(g, 6, 7, 9, 3); return outline(c); },
  };
  const bld = k => memo('b' + k, B[k]);
  /* 城堡：n = 已经盖好几样，越盖越完整 */
  const castle = n => memo('castle' + Math.min(9, n), () => {
    const c = mk(82, 68), g = G(c), crack = (x, y, w) => { for (let i = 0; i < w; i++) { const h = Math.floor(hash(i >> 1, x, 3) * 6); g.clearRect(x + i, y - 1, 1, h + 1); if (i % 3 === 0) R(g, x + i, y + h, 1, 1, LEAF[2]); } };
    const tower = (x, y, w, h, ok, P, rh) => { brick(g, x, y, w, h, 1, x); R(g, x - 1, y, w + 2, 2, STONE[2]); R(g, x - 1, y + 2, w + 2, 1, STONE[4]); if (ok) cone(g, x + w / 2, y - rh, w + 4, rh + 1, P); else crack(x - 1, y, w + 2); };
    tower(34, 23, 14, 30, n > 5, BLUE, 18); arch(g, 39, 28, 4, 7, '#7b6a80'); 
    brick(g, 22, 36, 38, 32, 0, 2); for (let i = 22; i < 60; i += 6) brick(g, i, 32, 4, 4, 0, i); R(g, 22, 37, 38, 1, STONE[4]);
    tower(6, 28, 17, 40, n > 1, PINK, 19); tower(59, 28, 17, 40, n > 3, PINK, 19);
    for (const x of [13, 66]) { arch(g, x, 36, 3, 7, '#7b6a80'); arch(g, x, 50, 3, 7, '#7b6a80'); R(g, x, 38, 1, 4, '#a8e2f2'); }
    arch(g, 27, 42, 5, 8, WOOD[4]); arch(g, 28, 43, 3, 7, '#a8e2f2'); arch(g, 50, 42, 5, 8, WOOD[4]); arch(g, 51, 43, 3, 7, '#a8e2f2');
    arch(g, 34, 49, 14, 19, STONE[4]); arch(g, 35, 50, 12, 18, n > 0 ? WOOD[2] : '#5f4a5c'); if (n > 0) for (let i = 36; i < 47; i += 3) R(g, i, 51, 1, 17, WOOD[3]); for (const y of [55, 61]) R(g, 35, y, 12, 1, n > 0 ? WOOD[4] : '#4b3a4c'); R(g, 40, 51, 1, 17, WOOD[4]);
    R(g, 37, 39, 8, 8, PINK[2]); R(g, 38, 40, 6, 6, '#fff6e2'); R(g, 40, 41, 2, 4, '#f7c04f'); R(g, 39, 42, 4, 2, '#f7c04f'); R(g, 38, 47, 6, 1, PINK[3]);
    ivy(g, 8, 48, 19, 2); ivy(g, 72, 40, 27, 6); ivy(g, 24, 58, 9, 9); if (n < 5) ivy(g, 55, 38, 18, 4); return outline(c);
  });

  /* ---------- 树 ---------- */
  const tree = (kind, v = 0) => memo('t' + kind + v, () => {
    const c = mk(28, 34), g = G(c), P = kind === 'rose' ? ROSE : LEAF;
    if (kind === 'pine') { R(g, 10, 27, 4, 6, WOOD[3]); for (let k = 0; k < 4; k++) for (let j = 0; j < 10; j++) { const hw = Math.round((j + 2) * (.45 + k * .16)); for (let i = -hw; i <= hw; i++) { const t = i / hw, z = (t > .35 ? 3 : t < -.4 ? 1 : 2) + (j > 7 ? 1 : 0); if (j < 9 || (i + k) % 3) R(g, 12 + i, k * 6 + j, 1, 1, MINT[Math.min(4, z)]); } } return outline(c, '#33605f'); }
    R(g, 12, 23, 4, 10, WOOD[3]); R(g, 12, 23, 1, 10, WOOD[2]); R(g, 11, 32, 6, 1, WOOD[4]);
    const L = [[14, 9, 9], [7, 15, 7], [21, 15, 7], [14, 18, 9]];
    for (let y = 0; y < 28; y++) for (let x = 0; x < 28; x++) { let z = -1; for (const [a, b, r] of L) { const dx = (x + .5 - a) / r, dy = (y + .5 - b) / (r * .92), d = dx * dx + dy * dy; if (d < 1 + (hash(x, y, v + 5) - .6) * .3) z = Math.max(z < 0 ? -9 : z, 0) * 0 + ((dx * .55 + dy * .8) + (hash(x >> 1, y >> 1, v) - .5) * .7); } if (z > -8 && z !== -1) R(g, x, y, 1, 1, P[z < -.5 ? 0 : z < .02 ? 1 : z < .5 ? 2 : 3]); }
    return outline(c, kind === 'rose' ? '#93567c' : '#33605f');
  });
  const bush = memo('bush', () => { const c = mk(12, 8), g = G(c); for (let y = 0; y < 8; y++) for (let x = 0; x < 12; x++) { const dx = (x - 5.5) / 6, dy = (y - 5) / 5; if (dx * dx + dy * dy < 1) R(g, x, y, 1, 1, LEAF[dx + dy < -.6 ? 0 : dx + dy < .1 ? 1 : dx + dy < .7 ? 2 : 3]); } R(g, 3, 3, 1, 1, ROSE[2]); R(g, 7, 2, 1, 1, ROSE[2]); R(g, 8, 5, 1, 1, ROSE[2]); return outline(c, '#33605f'); });

  /* ---------- 狗和人 ---------- */
  const GOLD = ['....aaaaa', '...aabbbb', '..aabbbbb', '.daabbbbw', 'dddabbbbw', 'dddabkbbw', 'dddabkbww', 'dddabbwwk', 'ddd.awwwk', '.dd.awwww', '.....awwp', '....rrrrr', '...aabwww', '..aaabwww', '..aaabwww', '.aaadabww', '.aaadabww', '.awwwaaww'];
  const HUSK = ['..d......', '.dad.....', '.daid.aaa', '.daiaaaaa', '.daaaaaaw', '.aaawwaaw', '.aawwwwaw', '.awwkewaw', '.awwkewww', '.awwwwwwk', '..wwwwwwk', '...wwwwww', '....wwwwp', '....rrrrr', '...aawwww', '..aaawwww', '..aaawwww', '.aaadawww', '.aaadaaww', '.awwwaaww'];
  const dog = (kind, glad) => memo('d' + kind + glad, () => {
    const gold = kind === 'golden', src = (gold ? GOLD : HUSK).map(r => [...r]), e = gold ? 5 : 7;
    if (glad) { const x = gold ? 5 : 4, bg = gold ? 'b' : 'w'; src[e][x] = 'k'; src[e][x + 1] = bg; src[e + 1][x] = bg; src[e + 1][x - 1] = 'k'; src[e + 1][x + 1] = 'k'; }
    return sprite(src.map(r => r.join('')), gold ? { a: '#f0b866', b: '#fbd795', d: '#d3934d', w: '#fff5de', k: '#4a3040', p: '#ff8f9c', r: '#66b2df' } : { a: '#8c9cba', b: '#b6c4d8', d: '#66759a', w: '#ffffff', e: '#5cc8ee', k: '#3a3048', i: '#ffc0c8', p: '#ff8f9c', r: '#f28a97' }, true);
  });
  const dogAt = (g, kind, x, y, glad, f) => { const s = dog(kind, glad), c = kind === 'golden' ? ['#f0b866', '#fff5de'] : ['#8c9cba', '#ffffff'], u = f % 2; g.drawImage(memo('tail' + kind + u, () => sprite(u ? ['...bb', '...ab', '..aab', '.aaa.', 'aaa..', 'aa...'] : ['..bb.', '.aab.', '..aa.', '..aa.', '.aaa.', 'aaa..'], { a: c[0], b: c[1] })), x + 16, y - 12); g.drawImage(s, x, y - s.height); };
  const LOOK = { me: ['#a8684f', '#66b2df', '#fff6e2', 1, 'hat'], 0: ['#6d4a3c', '#a5e6bd', '#976348', 0, 'straw'], 1: ['#b9b6c6', '#8d92b5', '#714739', 0, 'beard'], 2: ['#4a3b4c', '#fbdc8c', '#66b2df', 1], 3: ['#5d5f7d', '#fffdf5', '#73cba2', 0], 4: ['#7a4a55', '#c9b6ee', '#8d6fb0', 1], 5: ['#e9e6ec', '#dfae7a', '#714739', 0, 'beard'], 6: ['#f0a070', '#ffafb0', '#d16580', 1], 7: ['#4a3b4c', '#c9c4cf', '#6c7096', 0], 8: ['#8b8296', '#a2df86', '#fff6e2', 1], 9: ['#c8944c', '#f28a97', '#4a8dc2', 0] };
  const person = id => memo('p' + id, () => {
    const [h, s, t, long, x] = LOOK[id] || LOOK[0], dk = c => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * .8).toString(16).padStart(2, '0')).join('');
    const rows = ['...hhh', '..hhhh', '.hhhhh', '.hhhff', '.hhfff', '.hfkff', '.hfkff', long ? '.hcfff' : '..cfff', long ? '.hhfff' : '...fff', long ? '.hssss' : '..ssss', '.sssss', '.Ssstt', '.f.ttt', '...ttt', '...tt.', '...nn.'];
    if (x === 'beard') { rows[7] = '..bbbb'; rows[8] = '..bbbb'; rows[9] = '..sbbb'; }
    if (x) { if (x !== 'beard') { rows.splice(0, 3, '...yyy', '..yyyy', '..uuuu', 'yyyyyy'); } }
    return sprite(rows, { h, s, S: dk(s), t, f: '#ffe0c4', k: '#4a3040', c: '#ffb3a8', n: '#714739', b: h, y: '#fbdc8c', u: x === 'hat' ? '#f28a97' : '#66b2df' }, true);
  });

  /* ---------- 庄稼 ---------- */
  const CP = { l: LEAF[0], g: LEAF[1], G: LEAF[3], y: '#ffe08a', Y: '#eeb24c', o: '#ffa35c', O: '#df7340', r: '#ff8a8a', R: '#dc5468', p: '#cfa8ee', P: '#9a72c8', w: '#fff', b: '#8f6248' };
  const GROW = [['...l...', '..lG...', '...G...'], ['.ll.ll.', 'lggGggl', '..gGg..', '...G...'], ['.l...l.', 'lgl.lgl', '.gglgg.', 'l.gGg.l', 'ggGGGgg', '..GGG..'], ['...w...', '.lwywl.', 'lglwlgl', '.gglgg.', 'l.gGg.l', 'ggGGGgg', '..GGG..']];
  const RIPE = [['y..y..y', 'yY.Y.Yy', 'Yy.yYYy', '.Y.Y.Y.', '.yYGYy.', '..gGg..', '.lgGgl.', '..GGG..'], ['..yyy..', '.yybyy.', '.ybbby.', '.yybyy.', '..yyy..', '.l.G.l.', '.gGGGg.', '...G...'], ['..lgl..', '.gglgg.', 'grrGggl', 'gRrgrrg', '.lgGRrg', 'grrGgg.', '.RrGl..', '..GGG..'], ['.......', '..lGl..', '.lgGgl.', 'loOoOog', 'oooOooO', 'oOoOoOO', '.OOOOO.'], ['.l.l.l.', '.gGgGg.', '..gGg..', '.rrrrR.', '.rwrrR.', '.rrrwR.', '..rRR..', '...R...'], ['..lll..', '.ppgpp.', '.pPpPp.', '.PpPpP.', '..PpP..', '.lgPgl.', '..gGg..', '...G...']];
  const WEED = ['.G...G.', 'pG.G.Gp', '.GGGG..', 'G.GG.GG', '.GGGGG.'];
  const crop = (s, v) => memo('c' + s + '.' + v, () => sprite(s < 0 ? WEED : s > 3 ? RIPE[v] : GROW[s], s < 0 ? { G: '#6f7d6d', p: '#cfa8ee' } : CP, false, s > 1 || s < 0 ? '#33605f' : null));
  const kindOf = w => { let n = 0; for (const c of w) n = n * 31 + c.charCodeAt(0) | 0; return Math.abs(n) % RIPE.length; };

  /* ---------- 小物件 ---------- */
  const IP = { ...CP, k: INK, 1: WOOD[0], 2: WOOD[1], 3: WOOD[2], 4: WOOD[3], a: STONE[1], s: STONE[2], d: STONE[3], D: STONE[4], v: BLUE[1], V: BLUE[3], f: '#ffe0c4', h: '#a8684f' };
  const ICON = {
    food: ['...yyyyy...', '.yyYyyYyyy.', 'yyYyyYyyYyy', 'yYyyYyyYyyY', 'YyyYyyYyyYY', '.YYYYYYYYY.', '..OOOOOOO..'], wood: ['.........11', '..1111112231', '.12222223213', '122222223233', '133333333231', '.44444444.4.', '..11111122.', '.1222222321', '.1333333233', '..4444444.4'], stone: ['....aaa....', '..aaaass...', '.aaaasssd..', '.aassssddD.', 'aasssdsddD.', 'ssssdddDDD.', '.dddDDDDD..'], heart: ['.rr...rr.', 'rwrr.rrrr', 'rwrrrrrrR', 'rrrrrrrrR', '.rrrrrrR.', '..rrrrR..', '...rrR...', '....R....'], folk: ['..hhhhh..', '.hhhhhhh.', '.hhfffhh.', '.hfkfkfh.', '.hfkfkfh.', '..fffff..', '.vvvvvvv.', 'vvvVvVvvv', 'vvvvvvvvv'], drop: ['..v..', '.vVv.', 'vwVVv', 'vVVVv', '.vvv.'], leaf: ['..ll.', '.lgg.', 'lgGg.', 'gGg..', 'G....'] };
  ICON.bolt = ['...yy.', '..yy..', '.yyyyy', '.YYyy.', '..yY..', '.yY...', '.Y....']; ICON.nobolt = ICON.bolt.map(r => r.replace(/[yY]/g, 'd'));
  const icon = k => memo('i' + k, () => sprite(ICON[k], IP));
  const lantern = (g, x, y, on) => { R(g, x, y - 13, 1, 13, WOOD[4]); R(g, x - 1, y - 1, 3, 1, WOOD[4]); R(g, x - 2, y - 18, 5, 6, INK); R(g, x - 1, y - 17, 3, 4, on ? '#fff0a8' : '#a5a3ba'); R(g, x, y - 19, 1, 1, INK); };
  const sails = (g, cx, cy, f) => { const a = f % 8 * Math.PI / 16; for (let y = -16; y <= 16; y++) for (let x = -16; x <= 16; x++) { for (let q = 0; q < 4; q++) { const t = a + q * Math.PI / 2, u = x * Math.cos(t) + y * Math.sin(t), v = -x * Math.sin(t) + y * Math.cos(t); if (u > 1 && u < 15.5 && v > -1 && v < 4.5 && (v < .6 || u > 4)) { R(g, cx + x, cy + y, 1, 1, v < .5 ? WOOD[4] : u > 14.5 || v > 3.6 || u < 5 ? WOOD[3] : (Math.floor(u) % 4 === 0) ? '#e4dedb' : '#fffdf5'); break; } } } R(g, cx - 1, cy - 1, 3, 3, INK); R(g, cx, cy, 1, 1, '#ffe08a'); };
  const waterwheel = (g, cx, cy, f) => { const a = f % 8 * Math.PI / 32; for (let y = -12; y <= 12; y++) for (let x = -12; x <= 12; x++) { const r = Math.hypot(x, y), t = ((Math.atan2(y, x) + a) % (Math.PI / 4) + Math.PI / 4) % (Math.PI / 4), s = t * r; if (r > 12.3) continue; if (r > 11.3) R(g, cx + x, cy + y, 1, 1, INK); else if (r > 8.6) R(g, cx + x, cy + y, 1, 1, s < 1.2 ? WOOD[4] : x + y < 0 ? WOOD[1] : WOOD[2]); else if (r > 7.6 || s < 1.1 || r < 2) R(g, cx + x, cy + y, 1, 1, WOOD[4]); } };

  /* ---------- 场景 ---------- */
  const H = 160; let world = null, worldKey = '', frame = null, turf = null;
  const FIELD = { x: 55, y: 113, w: 90, h: 42 };
  const river = y => 176 - Math.sin((y - 40) / 30) * 8 + (y < 96 ? (96 - y) * .2 : 0);
  const PATH = [[96, 70, 96, 104], [-2000, 105, 2200, 105], [14, 112, 14, 105], [47, 105, 47, 170]];
  const segd = (x, y, [a, b, c, d]) => { const l = (c - a) ** 2 + (d - b) ** 2, t = l ? Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / l)) : 0; return Math.hypot(x - a - t * (c - a), (y - b - t * (d - b)) * 1.15); };
  const HILL = x => 50 + Math.round(Math.sin(x / 26) * 3 + Math.sin(x / 11 + 2));
  const ground = (g, W, ox) => {
    const T = new Uint8Array(W * H), at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 0 : T[y * W + x];
    for (let y = 40; y < H; y++) for (let x = 0; x < W; x++) { const X = x - ox; if (y < HILL(X)) { T[y * W + x] = 9; continue; } const n = (smooth(X, y, 5, 3) - .5) * 3; let t = 0; if (PATH.some(s => segd(X, y, s) < 4.6 + n)) t = 1; const rd = Math.abs(X - river(y)); if (y > 53 && rd < 8 + n * .5) t = 2; if (X >= FIELD.x - 2 && X < FIELD.x + FIELD.w + 2 && y >= FIELD.y - 1 && y < FIELD.y + FIELD.h + 1) t = 3; T[y * W + x] = t; }
    for (let y = 40; y < H; y++) for (let x = 0; x < W; x++) {
      const X = x - ox, t = T[y * W + x], h = hash(X, y); let c; if (t === 9) continue;
      if (t === 0) { const n = smooth(X, y, 14, 1) + (h - .5) * .16; c = n > .66 ? '#c0eda0' : n > .36 ? '#a9e094' : '#93d38b'; if (at(x, y - 1) === 9) c = '#d8f7ae'; if (at(x, y + 1) === 1 || at(x, y + 1) === 3) c = '#6fba7c'; if (at(x, y + 1) === 2) c = '#6fba7c'; }
      else if (t === 1) { c = h > .93 ? '#d9bf98' : h > .88 ? '#fff6dc' : '#f3e0b8'; if (at(x, y - 1) === 0) c = '#cfae86'; }
      else if (t === 2) { const w = Math.sin(y * .9 + Math.sin(X * .5) * 2); c = w > .86 ? '#c6f3f7' : w > -.3 ? '#8fdcec' : '#79cde6'; if (at(x, y - 1) === 0 || at(x - 1, y) === 0) c = '#4fa3c4'; }
      else { const v = (y - FIELD.y) % 14; c = v > 11 ? '#a9785a' : v < 2 ? '#d9ab83' : h > .9 ? '#d9ab83' : '#c79672'; }
      R(g, x, y, 1, 1, c);
    }
    for (let i = 0; i < W * .9; i++) { const x = Math.floor(hash(i, 1, 21) * W), y = 54 + Math.floor(hash(i, 2, 21) * (H - 58)), ok = [0, 1, 2].every(a => [0, 1, 2].every(b => at(x + a, y + b) === 0)); if (!ok) continue; const k = hash(i, 3, 21); if (k < .66) { R(g, x, y, 1, 2, '#6fba7c'); R(g, x + 2, y, 1, 2, '#6fba7c'); R(g, x + 1, y + 1, 1, 1, '#d8f7ae'); } else { const f = [ROSE[2], '#fff', '#ffe08a', '#cfa8ee'][Math.floor(k * 40) % 4]; R(g, x + 1, y, 1, 3, f); R(g, x, y + 1, 3, 1, f); R(g, x + 1, y + 1, 1, 1, '#f7c04f'); } }
  };
  const shade = (g, x, y, w) => { g.fillStyle = 'rgba(52,104,104,.28)'; g.fillRect(x + 1, y - 2, w + 3, 3); g.fillRect(x + 3, y + 1, w - 2, 1); };
  const put = (g, s, x, base, sh = true) => { if (sh) s.width === 30 ? shade(g, x + 6, base, 14) : shade(g, x, base, s.width); g.drawImage(s, x, base - s.height); };
  const LAMP = [[86, 97], [107, 97], [38, 113], [168, 100], [62, 97], [62, 160], [149, 159], [36, 92], [189, 112], [128, 84], [4, 93], [74, 80]];
  const buildWorld = (S, W, ox) => {
    const c = mk(W, H), g = G(c), b = S.built, n = Object.keys(b).length; if (!turf || turf.width !== W) { turf = mk(W, H); ground(G(turf), W, ox); } g.drawImage(turf, 0, 0);
    const O = [];  const add = (s, x, base, sh) => O.push([base, () => put(g, s, x + ox, base, sh)]);
    /* 背后一排树 */
    for (let i = -ox - 10, k = 0; i < W - ox + 10; i += 13 + Math.floor(hash(k, 5) * 7), k++) if (i < 44 || i > 122) add(tree(hash(k, 9) > .72 ? 'rose' : hash(k, 8) > .5 ? 'pine' : 'oak', k % 3), i, 60 + Math.floor(hash(k, 3) * 4));
    if (b.wall) for (let i = -ox - 20; i < W - ox + 20; i += 26) if (i + 26 < 62 || i > 126) O.push([65, () => g.drawImage(bld('wall'), i + ox, 48)]);
    add(castle(n), 54, 74);
    if (b.smith) add(bld('smith'), 136, 111); if (b.mill) add(bld('mill'), 14, 82); else add(tree('rose', 2), 6, 84); if (b.school) add(bld('school'), 135, 80);
    add(bld('home'), 1, 112); if (b.store) add(bld('store'), 40, 101); if (b.well) add(bld('well'), 68, 98); if (b.clinic) add(bld('clinic'), 109, 104); if (!b.smith) add(bush, 146, 100);
    if (b.kennel) add(bld('kennel'), 0, 136); if (b.coop) add(bld('coop'), 18, 134);
    if (b.wheel) add(bld('wheel'), 141, 134);
    add(tree('rose', 1), 181, 132); add(tree('oak', 2), 178, 161); add(bush, -8, 116);
    for (let k = 0; k < 60; k++) { const x = Math.floor(hash(k, 31) * (W + 20)) - ox - 14, y = 82 + Math.floor(hash(k, 32) * 74); if ((x < -32 || x > 208) && !(y > 98 && y < 134)) add(hash(k, 33) > .4 ? tree(hash(k, 34) > .6 ? 'rose' : hash(k, 34) > .3 ? 'oak' : 'pine', k % 3) : bush, x, y); }
    O.sort((p, q) => p[0] - q[0]).forEach(o => o[1]());
    /* 桥 */
    const bx = Math.round(river(105)) + ox - 11; R(g, bx, 99, 23, 12, INK); for (let i = 0; i < 22; i++) R(g, bx + i, 101, 1, 8, i % 4 === 3 ? WOOD[3] : WOOD[1]); R(g, bx, 100, 22, 1, WOOD[0]); R(g, bx, 109, 22, 1, WOOD[3]);
    /* 田 */
    const day = dayNum(), ws = Object.keys(S.words).sort((p, q) => S.words[q].s - S.words[p].s), step = Math.max(1, ws.length / 30), show = ws.length > 30 ? Array.from({ length: 30 }, (_, i) => ws[Math.floor(i * step)]) : ws, thirsty = [];
    show.forEach((w, i) => { const r = S.words[w], x = FIELD.x + ox + (i % 10) * 9, y = FIELD.y + Math.floor(i / 10) * 14, due = r.d <= day; if (!due) { R(g, x, y + 3, 9, 9, '#9d6d55'); R(g, x + 2, y + 5, 1, 1, '#b98a6d'); R(g, x + 6, y + 9, 1, 1, '#875b49'); } });
    show.forEach((w, i) => { const r = S.words[w], x = FIELD.x + ox + (i % 10) * 9, y = FIELD.y + Math.floor(i / 10) * 14, due = r.d <= day, s = crop(due && r.b > 0 && r.s < 2 ? -1 : r.s, kindOf(w)); g.drawImage(s, x + 4 - (s.width >> 1), y + 12 - s.height); if (due && r.s > 0) thirsty.push([x + 4, y]); if (r.s > 4) thirsty.push([x + 4, y, 1]); });
    return { c, thirsty };
  };
  const sky = (g, W, ox, night, f) => {
    const P = night ? ['#39447f', '#4a5a9a', '#6474b3', '#8b8fc8', '#b7a5d6'] : ['#8fd6f2', '#a6e1f5', '#bdebf6', '#d6f4f3', '#edfaec'];
    for (let y = 0; y < 60; y++) { const v = y / 58 * 4.6, k = Math.min(4, Math.floor(v)), d = v - k; R(g, 0, y, W, 1, P[k]); if (d > .7 && k < 4) for (let x = y % 2; x < W; x += d > .85 ? 2 : 4) R(g, x, y, 1, 1, P[k + 1]); }
    if (night) { for (let i = 0; i < W / 5; i++) { const x = Math.floor(hash(i, 1, 41) * W), y = Math.floor(hash(i, 2, 41) * 40), on = (f + i) % 9 > 1; R(g, x, y, 1, 1, on ? '#fff8dc' : '#a9b0dc'); if (i % 6 === 0 && on) { R(g, x - 1, y, 3, 1, '#d8dcf5'); R(g, x, y - 1, 1, 3, '#d8dcf5'); R(g, x, y, 1, 1, '#fff'); } } }
    const sx = ox + 150, sy = 26; for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) { const r = Math.hypot(x, y); if (r > 8) continue; if (night) { if (Math.hypot(x - 3.500, y + 2) > 7) R(g, sx + x, sy + y, 1, 1, r > 7 ? '#ffe9b8' : '#fff8dc'); } else R(g, sx + x, sy + y, 1, 1, r > 7 ? '#ffe9a8' : x + y < -3 ? '#fffbe0' : '#fff2b4'); }
    const cl = (x, y, w) => { const a = night ? '#7c86c2' : '#ffffff', b = night ? '#6673b0' : '#dff3f8'; [[4, 0, w * .35], [2, 2, w * .7], [0, 4, w], [w * .45, 1, w * .3]].forEach(([p, q, l]) => R(g, Math.round(x + p), y + q, Math.round(l), 4, a)); R(g, Math.round(x + 1), y + 7, Math.round(w - 2), 1, b); R(g, Math.round(x + w * .5), y + 6, Math.round(w * .4), 1, b); };
    for (let i = 0; i < Math.ceil(W / 70); i++) { const span = W + 60; cl(((i * 83 + f * .12 + 20) % span) - 40, 6 + (i * 13) % 24, 22 + i % 3 * 7); }
    /* 远处没电的旧城，只剩个淡淡的影子 */
    const far = night ? '#5c69a8' : '#b4e0e6'; for (let i = 0; i < W; i += 7) { const X = i - ox, k = Math.floor(X / 7), t = hash(k, 2, 51); if (t > .45) R(g, i, 48 - Math.floor(t * 22), hash(k, 3) > .5 ? 6 : 4, 30, far); }
    for (let x = 0; x < W; x++) { const X = x - ox, a = 41 - Math.round(Math.sin(X / 34 + 1) * 6 + Math.sin(X / 13) * 2), b = 47 - Math.round(Math.sin(X / 21) * 3 + (hash(X >> 1, 4) > .5 ? 1 : 0)); R(g, x, a, 1, 30, night ? '#4f5f9b' : '#a3dbcf'); R(g, x, b, 1, 20, night ? '#435488' : '#8ccfb4'); }
  };
  const POS = [[104, 90], [72, 111], [122, 112], [90, 110], [56, 109], [148, 113], [106, 111], [80, 90], [169, 109], [32, 118]];
  const DOGX = { golden: [3, 157], husky: [27, 157] };
  /* 画一帧到 out */
  const paint = (out, S, W, f, o) => {
    const ox = Math.floor((W - 192) / 2), night = o.night, g = G(out), key = [W, dayNum(), Object.keys(S.built).join(), Object.entries(S.words).map(([w, r]) => w + r.s + (r.d <= dayNum()) + (r.b > 0)).join()].join('|');
    if (key !== worldKey) { world = buildWorld(S, W, ox); worldKey = key; frame = mk(W, H); }
    const q = G(frame); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, W, H); q.drawImage(world.c, 0, 0); const b = S.built, n = Object.keys(b).length;
    /* 水光 */
    for (let i = 0; i < 9; i++) { const y = 58 + (i * 11 + f) % 100, x = Math.round(river(y)) + ox - 4 + (i * 5) % 8; if (y < 98 || y > 111) R(q, x, y, 3, 1, '#e9fdff'); }
    /* 旗 */
    if (n > 5) for (const [x, y, c] of [[95, 7 + 0, PINK]]) { R(q, x + ox, y - 6, 1, 8, INK); for (let i = 0; i < 8; i++) R(q, x + 1 + ox + i, y - 6 + Math.round(Math.sin((i + f) * .9) * .8), 1, 4, c[i > 5 ? 3 : 2]); }
    if (b.mill) sails(q, 25 + ox, 60, f); if (b.wheel) waterwheel(q, Math.round(river(124)) + ox - 8, 122, f);
    const puff = (x, y) => { for (let i = 0; i < 3; i++) { const t = (f + i * 5) % 15; q.fillStyle = `rgba(255,255,255,${.85 - t * .05})`; const r = 2 + (t >> 2); q.fillRect(x + ox + Math.round(Math.sin(t / 3) * 2), y - t, r, r); } }; puff(29, 68); if (b.smith) puff(159, 74);
    if (S.won) LAMP.slice(0, S.lamps || 1).forEach(([x, y]) => lantern(q, x + ox, y, true));
    if (b.coop) [[40, 124], [6, 144]].forEach(([x, y], i) => { const X = x + ox + ((f >> 3) + i) % 2, d = (f + i * 4) % 10 < 3; R(q, X, y - 4, 5, 4, '#fff'); R(q, X + 3, y - (d ? 3 : 6), 3, 3, '#fff'); R(q, X + 6, y - (d ? 1 : 5), 1, 1, '#ffa35c'); R(q, X + 4, y - (d ? 4 : 7), 1, 1, '#f28a97'); R(q, X + 1, y, 1, 1, '#ffa35c'); R(q, X + 3, y, 1, 1, '#ffa35c'); R(q, X, y - 1, 4, 1, '#d9d4e0'); });
    const walk = [...Array(S.folk).keys()].map(i => [i, ...POS[i]]); walk.push(['me', 47, 150]); walk.sort((p, r) => p[2] - r[2]).forEach(([id, x, y], i) => { const s = person(id), dx = Math.round(Math.sin((f + i * 17) / 14) * 3), up = (f + i * 3) % 6 < 3 ? 0 : 1; shade(q, x + ox + dx, y, s.width - 5); q.drawImage(s, x + ox + dx, y - s.height - up); });
    world.thirsty.forEach(([x, y, star], i) => { if (star) { if ((f + i * 3) % 12 < 3) { R(q, x + 2, y - 1, 1, 3, '#fff'); R(q, x + 1, y, 3, 1, '#fff'); } } else if (i % 3 === Math.floor(f / 10) % 3) q.drawImage(icon('drop'), x - 3, y - 5 - (f >> 1) % 2); });
    for (const k of S.husky ? ['golden', 'husky'] : ['golden']) { const [x, y] = DOGX[k]; shade(q, x + ox, y, 17); dogAt(q, k, x + ox, y, o.glad === k, o.glad === k ? f * 1 : f >> 2); if (o.glad === k) q.drawImage(icon('heart'), x + ox + 5, y - 32 - f % 3); }
    if (!night) for (let i = 0; i < 3; i++) { const t = f / 9 + i * 2.300, x = Math.round(ox + 60 + i * 44 + Math.sin(t) * 14), y = Math.round(88 + i * 14 + Math.cos(t * 1.300) * 6), c = ['#fff', ROSE[2], '#ffe08a'][i]; if (f % 2) { R(q, x - 1, y, 1, 2, c); R(q, x + 1, y, 1, 2, c); } R(q, x, y, 1, 2, f % 2 ? INK : c); }
    if (night) { const m = mk(W, H), mg = G(m); mg.drawImage(frame, 0, 0); q.globalCompositeOperation = 'multiply'; R(q, 0, 0, W, H, '#7c8fd2'); q.globalCompositeOperation = 'destination-in'; q.drawImage(m, 0, 0); q.globalCompositeOperation = 'source-over'; }
    sky(g, W, ox, night, f); g.drawImage(frame, 0, 0);
    if (night) { const glow = (x, y, r, z = 1) => { x += ox; for (const [k, a] of [[1, .1], [.7, .14], [.4, .2]]) { const s = Math.round(r * k); g.fillStyle = `rgba(255,214,120,${a * z})`; for (let j = -s; j <= s; j++) { const w = Math.floor(Math.sqrt(s * s - j * j)); g.fillRect(x - w, y + j, w * 2 + 1, 1); } } }, lit = (x, y, w, h, r) => { R(g, x + ox, y, w, h, '#ffe79a'); R(g, x + ox, y, w, 1, '#fffbe0'); glow(x + (w >> 1), y + (h >> 1), r); };
      lit(23, 99, 6, 5, 13); if (n > 0) { lit(54 + 29, 74 - 26, 3, 6, 10); lit(54 + 52, 74 - 26, 3, 6, 10); } if (b.school) { lit(142, 67, 4, 5, 9); lit(160, 67, 4, 5, 9); } if (b.smith) lit(144, 104, 5, 4, 12); if (b.clinic) lit(127, 92, 5, 4, 9);
      if (S.won) LAMP.slice(0, S.lamps || 1).forEach(([x, y]) => { R(g, x + ox - 1, y - 17, 3, 4, '#fffbe0'); glow(x, y - 15, 17, 1.300); });
      for (let i = 0; i < 8; i++) { const t = f / 12 + i * 1.700; if ((f + i * 5) % 14 < 9) R(g, Math.round(W * hash(i, 61) + Math.sin(t) * 6), Math.round(82 + hash(i, 62) * 60 + Math.cos(t) * 4), 1, 1, '#f4ffae'); } }
  };

  /* ---------- 卡面插画 54×34 ---------- */
  const CARD = {
    farm: g => { R(g, 0, 0, 54, 34, '#bdebf6'); R(g, 6, 5, 12, 3, '#fff'); R(g, 9, 3, 6, 3, '#fff'); R(g, 0, 15, 54, 5, '#a2df86'); for (let i = 0; i < 54; i += 3) R(g, i, 14 + i % 2, 2, 2, '#6cc37a'); R(g, 0, 20, 54, 14, '#c79672'); for (let y = 20; y < 34; y += 7) R(g, 0, y + 5, 54, 2, '#a9785a'); [[4, 0], [15, 1], [26, 3], [37, 4], [45, 2]].forEach(([x, k]) => { const s = crop(4, k); g.drawImage(s, x, 25 - s.height + 2); }); for (let i = 0; i < 6; i++) { const s = crop(1, 0); g.drawImage(s, 1 + i * 9, 33 - s.height); } },
    wall: g => { R(g, 0, 0, 54, 34, '#bdebf6'); R(g, 32, 4, 13, 3, '#fff'); R(g, 35, 2, 7, 3, '#fff'); R(g, 0, 26, 54, 8, '#a2df86'); R(g, 0, 26, 54, 1, '#6cc37a'); const c = mk(36, 24), q = G(c); [[0, 18, 4], [0, 12, 4], [0, 6, 3], [0, 0, 1]].forEach(([x, y, n], r) => { for (let i = 0; i < n; i++) { const X = i * 9 + (r % 2 ? 4 : 0); if (X > 31) continue; const w = Math.min(9, 36 - X); R(q, X, y, w, 6, STONE[3]); R(q, X, y, w - 1, 5, STONE[(i + r) % 3 ? 1 : 2]); R(q, X, y, w - 1, 1, STONE[0]); } if (r % 2) { R(q, 0, y, 4, 6, STONE[3]); R(q, 0, y, 3, 5, STONE[1]); } }); g.drawImage(outline(c), 1, 7); const b = mk(9, 6), h = G(b); R(h, 0, 0, 9, 6, PINK[3]); R(h, 0, 0, 8, 5, PINK[2]); R(h, 0, 0, 8, 1, PINK[0]); g.drawImage(outline(b), 17, 2); const m = person('me'); g.drawImage(m, 39, 32 - m.height); },
    ruin: g => { R(g, 0, 0, 54, 34, '#ffe3d3'); R(g, 0, 10, 54, 24, '#ffd3cf'); const b = (x, y, w, c, d) => { for (let i = 0; i < w; i++) R(g, x + i, y + Math.floor(hash(i >> 1, x, 3) * 5), 1, 34, i > w * .7 ? d : c); for (let j = y + 7; j < 28; j += 5) for (let i = 2; i < w - 2; i += 4) R(g, x + i, j, 2, 3, hash(i, j, x) > .5 ? '#6c7096' : '#fff2b4'); }; b(2, 8, 11, '#b0b5d0', '#8d92b5'); b(40, 5, 12, '#b0b5d0', '#8d92b5'); b(15, 2, 13, '#d6d9ea', '#b0b5d0'); ivy(g, 17, 6, 22, 5); ivy(g, 48, 10, 18, 7); R(g, 0, 28, 54, 6, '#a2df86'); R(g, 0, 28, 54, 1, '#6cc37a'); const c = mk(14, 10), q = G(c); planks(q, 0, 0, 14, 10); R(q, 0, 4, 14, 1, WOOD[4]); R(q, 6, 3, 3, 3, '#ffe08a'); g.drawImage(outline(c), 27, 20); R(g, 30, 17, 1, 1, '#fff'); R(g, 37, 15, 1, 1, '#fff'); },
    read: g => { R(g, 0, 0, 54, 34, '#e9d3b8'); for (let r = 0; r < 3; r++) { R(g, 0, r * 11, 54, 11, '#8f6248'); for (let x = 1, i = 0; x < 53; i++) { const w = 2 + Math.floor(hash(i, r, 3) * 3), h = 6 + Math.floor(hash(i, r, 4) * 3), P = [BLUE, PINK, MINT, STRAW, ROSE, SLATE][Math.floor(hash(i, r, 5) * 6)]; if (hash(i, r, 6) > .1) { R(g, x, r * 11 + 9 - h, w, h, P[2]); R(g, x, r * 11 + 9 - h, 1, h, P[1]); R(g, x, r * 11 + 11 - h, w, 1, P[0]); } x += w; } R(g, 0, r * 11 + 9, 54, 2, WOOD[1]); } const c = mk(26, 14), q = G(c); R(q, 0, 2, 26, 12, BLUE[3]); R(q, 1, 0, 12, 12, '#fffdf5'); R(q, 13, 0, 12, 12, '#f1e6d2'); R(q, 12, 1, 2, 12, '#cbb79c'); for (let j = 3; j < 10; j += 2) { R(q, 3, j, 8 - j % 3, 1, '#a08a95'); R(q, 16, j, 6 + j % 3, 1, '#a08a95'); } g.drawImage(outline(c), 13, 18); },
    trans: g => { R(g, 0, 0, 54, 34, '#c9efff'); R(g, 0, 26, 54, 8, '#f3e0b8'); g.drawImage(tree('oak', 1), -10, -2); g.drawImage(tree('rose', 1), 38, -2); R(g, 0, 26, 54, 1, '#cfae86'); const c = mk(34, 30), q = G(c); R(q, 2, 8, 2, 22, WOOD[3]); R(q, 30, 8, 2, 22, WOOD[3]); for (let i = 0; i < 34; i++) { const k = Math.floor(i / 5) % 2; R(q, i, 0, 1, 9 + (i % 5 && i % 5 < 4 ? 1 : 0), k ? '#fffdf5' : PINK[2]); R(q, i, 0, 1, 1, k ? '#fff' : PINK[1]); R(q, i, 8, 1, 1, k ? '#e4dedb' : PINK[3]); } planks(q, 1, 20, 32, 10); R(q, 0, 19, 34, 2, WOOD[0]); g.drawImage(outline(c), 9, 1); [['#ff8a8a', '#dc5468'], ['#ffa35c', '#df7340'], ['#a2df86', '#459a6c'], ['#cfa8ee', '#9a72c8']].forEach(([a, b], i) => { for (const [x, y] of [[0, 0], [3, 0], [1, -3]]) { R(g, 14 + i * 7 + x, 18 + y, 3, 3, a); R(g, 16 + i * 7 + x, 19 + y, 1, 2, b); } }); },
    letter: g => { for (let y = 0; y < 34; y++) R(g, 0, y, 54, 1, WOOD[y % 6 === 5 ? 2 : 1]); for (let i = 0; i < 30; i++) R(g, Math.floor(hash(i, 1, 8) * 54), Math.floor(hash(i, 2, 8) * 34), 4, 1, '#d29f6d'); const c = mk(30, 20), q = G(c); R(q, 0, 0, 30, 20, '#fffdf5'); R(q, 0, 18, 30, 2, '#e4dedb'); for (let i = 0; i < 15; i++) { R(q, i, Math.floor(i * .75), 1, 2, '#c9c4cf'); R(q, 29 - i, Math.floor(i * .75), 1, 2, '#c9c4cf'); } R(q, 11, 7, 8, 8, PINK[3]); R(q, 12, 8, 6, 6, PINK[2]); R(q, 13, 9, 4, 1, PINK[0]); R(q, 14, 10, 2, 3, PINK[0]); g.drawImage(outline(c), 5, 8); for (let i = 0; i < 20; i++) { const w = i < 3 ? 1 : i < 15 ? 5 - Math.abs(i - 9) * .3 : 2; R(g, 30 + i, 29 - i, Math.ceil(w) + 1, 2, i % 3 ? '#c9efff' : '#93d3f2'); R(g, 31 + i, 29 - i, 1, 1, '#3b6d9f'); } R(g, 42, 24, 8, 8, INK); R(g, 43, 25, 6, 6, BLUE[3]); R(g, 44, 23, 4, 3, INK); R(g, 44, 26, 1, 3, BLUE[1]); },
  };
  const radio = (g, f, live) => { R(g, 0, 0, 96, 50, '#4a5a9a'); for (let i = 0; i < 26; i++) R(g, Math.floor(hash(i, 1, 77) * 96), Math.floor(hash(i, 2, 77) * 34), 1, 1, (f + i) % 7 ? '#fff8dc' : '#8b8fc8'); R(g, 0, 43, 96, 7, WOOD[2]); R(g, 0, 43, 96, 1, WOOD[0]); const c = mk(62, 32), q = G(c); planks(q, 0, 0, 62, 32); R(q, 0, 0, 62, 2, WOOD[0]); R(q, 0, 30, 62, 2, WOOD[4]); R(q, 4, 5, 28, 22, WOOD[4]); R(q, 5, 6, 26, 20, '#5b4a6b'); for (let i = 0; i < 8; i++) { const h = live ? 3 + Math.floor((Math.sin(f * 1.300 + i * 1.900) + 1) * 7) : 3; R(q, 7 + i * 3, 24 - h, 2, h, i % 2 ? '#a5e6bd' : '#ffe08a'); } R(q, 36, 5, 22, 9, WOOD[4]); R(q, 37, 6, 20, 7, '#fff2b4'); for (let i = 39; i < 56; i += 3) R(q, i, 8, 1, 3, INK); R(q, 40 + (live ? f % 9 : 4), 6, 1, 7, '#dc5468'); for (const x of [38, 49]) { R(q, x, 18, 7, 7, WOOD[4]); R(q, x + 1, 17, 5, 9, WOOD[4]); R(q, x + 1, 18, 5, 6, '#fff6e2'); R(q, x + 3, 18, 1, 3, INK); } R(g, 60, 2, 1, 12, SLATE[1]); R(g, 59, 1, 3, 2, '#dc5468'); g.drawImage(outline(c), 14, 12); R(g, 81, 34, 6, 9, '#fffdf5'); R(g, 85, 34, 2, 9, '#e4dedb'); R(g, 83, 31, 1, 3, INK); const u = f % 3; R(g, 82, 27 - (u > 1 ? 1 : 0), 3, 5, '#ffa35c'); R(g, 83, 28, 1, 3, '#fff2b4'); if (live) for (let i = 0; i < 3; i++) { const t = (f + i * 4) % 12; R(g, 64 + t, 10 - (t >> 1), 2, 2, '#ffe08a'); R(g, 66 + t, 6 - (t >> 1), 1, 5, '#ffe08a'); } };
  /* data-art="种类:参数" 的画布统一在这里画 */
  const ONE = {
    dog: (v, f) => { const [k, glad] = v.split('.'), c = mk(26, 24), g = G(c); dogAt(g, k, 1, 24, glad === '1', glad === '1' ? f : f >> 2); return c; }, face: v => { const s = dog(v, false), c = mk(18, 15); G(c).drawImage(s, -1, v === 'husky' ? 0 : 0); return c; },
    who: v => person(v), icon: v => icon(v), b: v => v === 'castle' ? castle(9) : bld(v), card: v => memo('card' + v, () => { const c = mk(54, 34); CARD[v](G(c)); return c; }), radio: (v, f) => { const c = mk(96, 50); radio(G(c), f, v === '1'); return c; },
  };
  /* 砌墙进度：砌好的砖是石头，没砌的只有虚框 */
  ONE.bricks = v => { const [n, all] = v.split('.').map(Number), rows = 3, cols = Math.max(4, Math.ceil(all / rows)), W = cols * 9 + 4, c = mk(W + 20, 27), g = G(c); for (let i = 0; i < all; i++) { const r = Math.floor(i / cols), x = 1 + (i % cols) * 9 + (r % 2 ? 4 : 0), y = 20 - r * 7; if (i < n) { R(g, x - 1, y - 1, 10, 8, INK); R(g, x, y, 8, 6, STONE[3]); R(g, x, y, 7, 5, STONE[(i * 7 + r) % 3 ? 1 : 2]); R(g, x, y, 7, 1, STONE[0]); } else { R(g, x, y, 8, 6, '#f3dcb6'); R(g, x + 1, y + 1, 6, 4, '#fff8e6'); } } const m = person('me'); g.drawImage(m, W + 4, 27 - m.height); return c; };
  const fill = (root, f) => root.querySelectorAll('canvas[data-art]').forEach(c => { const [k, v] = c.dataset.art.split(':'), live = k === 'radio' || k === 'dog'; if (c.dataset.ok && !live) return; const s = ONE[k](v, f); if (c.width !== s.width || c.height !== s.height) { c.width = s.width; c.height = s.height; } const g = G(c); g.clearRect(0, 0, c.width, c.height); g.drawImage(s, 0, 0); const z = +c.dataset.z; if (z) { c.style.width = s.width * z + 'px'; } c.dataset.ok = 1; });
  const tag = (k, v, z, cls = '', label = '') => `<canvas class="px ${cls}" width="1" height="1" data-art="${k}:${v}" data-z="${z || ''}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}></canvas>`;

  /* ---------- 九宫格边框和草地底纹 ---------- */
  const big = (c, z) => { const o = mk(c.width * z, c.height * z), g = G(o); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, o.width, o.height); return `url(${o.toDataURL()})`; };
  const ring = (cols, fillc, cut = 1) => { const n = cols.length, s = n * 2 + 2, c = mk(s, s), g = G(c); cols.forEach((k, i) => { const [a, b] = Array.isArray(k) ? k : [k, k]; R(g, i, i, s - 2 * i, s - 2 * i, b); R(g, i, i, s - 2 * i - 1, 1, a); R(g, i, i, 1, s - 2 * i - 1, a); }); R(g, n, n, 2, 2, fillc); for (let i = 0; i < cut; i++) for (let j = 0; j < cut - i; j++) for (const [x, y] of [[i, j], [s - 1 - i, j], [i, s - 1 - j], [s - 1 - i, s - 1 - j]]) g.clearRect(x, y, 1, 1); if (cut) for (const [x, y] of [[1, 1], [s - 2, 1], [1, s - 2], [s - 2, s - 2]]) R(g, x, y, 1, 1, INK); return c; };
  const css = () => {
    const st = document.documentElement.style, F = { panel: ring([INK, [WOOD[0], WOOD[2]], [WOOD[1], WOOD[1]], [WOOD[3], WOOD[0]]], '#fff8e6'), slot: ring([WOOD[3], [WOOD[2], '#fff3d8'], ['#f3dcb6', '#f3dcb6'], ['#f3dcb6', '#f3dcb6']], '#f8e6c4', 0), card: ring([INK, ['#ffffff', '#ecd3ae'], ['#fff8e6', '#ecd3ae'], '#fff8e6'], '#fff8e6') };
    const btn = (n, a, b, d) => { F[n] = ring([INK, [a, d], [b, d], b], b); };
    btn('go', '#fff4c2', '#ffd76e', '#eab04d'); btn('base', '#d4f7e4', '#9ce3c4', '#68bd9f'); btn('lt', '#ffffff', '#fbeccf', '#e3c79c'); btn('ok', '#e2fbd0', '#aee98f', '#74bf6c'); btn('no', '#ffe3e0', '#ffb4b4', '#e58390'); btn('sky', '#e9faff', '#b5e6f7', '#7cbede');
    for (const k in F) st.setProperty('--f-' + k, big(F[k], 6));
    for (const [k, P] of [['day', ['#a9e094', '#c0eda0', '#6fba7c', '#93d38b']], ['night', ['#56709c', '#6480aa', '#435b86', '#4d6592']]]) { const c = mk(48, 48), g = G(c); R(g, 0, 0, 48, 48, P[0]); for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { const n = smooth(x < 24 ? x : 48 - x, y < 24 ? y : 48 - y, 8, 4) + (hash(x, y) - .5) * .12; if (n > .8) R(g, x, y, 1, 1, P[1]); else if (n < .2) R(g, x, y, 1, 1, P[3]); } for (let i = 0; i < 12; i++) { const x = Math.floor(hash(i, 1, 90) * 45), y = Math.floor(hash(i, 2, 90) * 45); if (i % 4 === 3 && k === 'day') { const f = [ROSE[1], '#fff', '#ffeeb0'][i % 3]; R(g, x + 1, y, 1, 3, f); R(g, x, y + 1, 3, 1, f); R(g, x + 1, y + 1, 1, 1, '#f7c04f'); } else { R(g, x, y, 1, 2, P[2]); R(g, x + 2, y, 1, 2, P[2]); R(g, x + 1, y + 1, 1, 1, P[1]); } } st.setProperty('--g-' + k, big(c, 6)); }
  };
  return { H, paint, fill, tag, css, DOGX };
})();
