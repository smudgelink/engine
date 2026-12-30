/* Draws and moves the animals built from parts (engine/kinds.js). One body plan per function, one shared face,
   so everything keeps the same big eyes, brushed outline and squash as the eight on the shelf. */
(function (root) {
  const { TAU, clamp, lerp, smooth, damp, hash, INK, PAPER, foot } = Ink, { kit, steer, hopper, SPECIES } = Pets, { shape, line, dot, orb, bead, blush, smile, wear, legs, frame, tail, plain, on, tag, ownOf } = kit;
  const MILK = '#efe7da', SOFT = '#18140f', BEAK = '#ffab3d', HORN = '#f4e3bd', { mix, dark } = Looks, col = n => Looks.COLORS[n], T = () => gsap.timeline({ defaults: { overwrite: 'auto' } });
  const inks = p => { const l = p.look || {}, m = p.made, C = col(l.coat || m.coat), M = col(l.marks || m.marks); return { C, M, D: mix(C, dark(C) ? PAPER : INK, .15), B: mix(C, PAPER, .5) }; };
  const FAT = { slim: .8, round: 1, chubby: 1.24 }, LEG = { short: 7.5, normal: 11.5, long: 17 };

  /* ---------- coat ---------- */
  // axis: [x, y, radius] points through the middle of the body, already facing the right way.
  function coat(c, m, axis, k, f) {
    const at = u => { const i = Math.min(axis.length - 2, Math.floor(u * (axis.length - 1))), v = u * (axis.length - 1) - i; return axis[i].map((a, j) => lerp(a, axis[i + 1][j], v)); };
    if (m.skin === 'stripes') for (const u of [.04, .32, .6, .88]) { const [x, y, r] = at(u); line(c, [[x + f, y - r + 1], [x - 3 * f, y - r * .45], [x + f, y + r * .2]], 5.4, k.M, .25); }
    else if (m.skin === 'rings') for (const u of [.08, .36, .64, .92]) { const [x, y, r] = at(u); line(c, [[x, y - r + 1], [x - 3.4 * f, y], [x, y + r - 1]], 3.4, k.M, .5); }
    else if (m.skin === 'spots') for (let i = 0; i < 8; i++) { const [x, y, r] = at((i + .5) / 8); dot(c, x, y - r * (.62 - (i % 3) * .42), 2.3 + hash(i + 3) * 1.5, k.M); }
    else if (m.skin === 'patches') [[.06, -.35, .46], [.5, .1, .42], [.86, -.4, .36]].forEach(([u, v, s], i) => { const [x, y, r] = at(u); dot(c, x, y + r * v, r * s, k.M, r * s * (.8 + .2 * (i % 2))); });
    else if (m.skin === 'belly') shape(c, [axis.map(([x, y, r]) => [x, y + r * .42, r * .52])], k.M, { lw: 0 });
  }
  const spikes = (c, axis, k, f) => { for (let i = 0; i < 13; i++) { const u = i / 12, j = Math.min(axis.length - 2, Math.floor(u * (axis.length - 1))), v = u * (axis.length - 1) - j, [x, y, r] = axis[j].map((a, n) => lerp(a, axis[j + 1][n], v)), a = lerp(-2.9, -1.1, u); shape(c, [[[x + Math.cos(a) * r * .5 * f, y + Math.sin(a) * r * .6, 5], [x + Math.cos(a) * (r + 15) * f, y + Math.sin(a) * (r + 13), .8]]], k.M, { lw: 1.8, seed: i }); } };

  /* ---------- face: centre 0,0, about 34 wide ---------- */
  function head(c, p, f, k, q, o = {}) {
    const m = p.made, t = p.t, H = ownOf('head') || o.col || k.C, mm = m.skin === 'mask', e = clamp(p.ear, -1.2, 1.2), sw = e * 4, near = f >= 0 ? -1 : 1, fx = f * 3.4 + p.lx * .8, fy = p.ly * .7, r = o.eye || 5.1, d = o.d || 8.6;
    c.save(); if (o.s) c.scale(o.s, o.s); on('top');
    if (m.top === 'mane') { const n = 11; shape(c, Array.from({ length: n }, (_, i) => { const a = i / n * TAU + Math.sin(t * 2 + i) * .03; return [[Math.cos(a) * 15, 1 + Math.sin(a) * 14, 8], [Math.cos(a) * 20 - sw * .4, 1 + Math.sin(a) * 19, 6.4]]; }), k.M, { seed: 21 }); }
    if (m.top === 'frills') [-1, 1].forEach(s => [-.7, 0, .6].forEach((a, i) => shape(c, [[[s * 13, -1 + a * 8, 4], [s * (25 + Math.sin(t * 3 + i) * 1.5), -4 + a * 19, 2.6]]], k.M, { lw: 2, seed: 22 + i })));
    if (m.top === 'horns') [-1, 1].forEach(s => shape(c, [[[s * 8, -11, 4.6], [s * 16, -20, 3.8], [s * 15, -29, 1.4]]], HORN, { lw: 2.2, seed: 24 }));
    if (m.top === 'antlers') [-1, 1].forEach(s => { shape(c, [[[s * 7, -11, 2.8], [s * 12, -24, 2.7], [s * 21, -34, 2]], [[s * 12, -23, 2.3], [s * 8, -35, 1.8]], [[s * 16, -29, 2], [s * 25, -26, 1.6]]], '#b98a5a', { lw: 2, seed: 25 }); });
    if (m.top === 'nubs') [-1, 1].forEach(s => shape(c, [[[s * 6, -12, 2.6], [s * 8, -23, 2.4]], [[s * 8, -24, 3.8]]], m.skin === 'patches' && m.neck === 'long' ? k.M : HORN, { lw: 2, seed: 26 }));
    if (m.top === 'crest') [-1, 0, 1].forEach(a => shape(c, [[[a * 3, -12, 3.6], [a * 8 - f * 4 - sw, -26 + Math.abs(a) * 4, 3]]], k.M, { lw: 2, seed: 27 }));
    if (m.top === 'comb') shape(c, [[[-6, -14, 4]], [[0, -17, 5]], [[6, -14, 4]]], m.build === 'bird' ? '#dc3b34' : k.M, { lw: 2, seed: 28 });
    if (m.top === 'fin') shape(c, [[[-6 * f, -10, 7], [-13 * f, -23, 1.6]]], k.D, { lw: 2.2, seed: 29 });
    if (m.top === 'antennae') [-1, 1].forEach(s => { const x = s * 13 - sw - f * 1.5, y = -30 + Math.sin(t * 3.4 + s) * 1.4; const own = ownOf('top'); line(c, [[s * 4.5, -12], [s * 7, -24], [x, y]], 3, own || skinInk(k, o), .75); dot(c, x + s, y - 1, 3.5, skinInk(k, o)); dot(c, x + s, y - 1, 2.1, own || k.M); });
    on('ears'); const eh = ownOf('ears') || o.col || k.C, inner = mix(eh, '#f58fa8', .55), E = s => ({
      round: [[s * 12.5, -12.5, 7.4]], big: [[s * 17, -5, 9], [s * (24 + Math.abs(e) * 2), -3 + sw * s * .3, 11.5]], pointy: [[s * 9.5, -7, 9.5], [s * 13.4 - sw * .3, -17, 5.6], [s * 16.4 - sw, -27, 1.6]],
      long: [[s * 7, -11, 5], [s * 9.4 - sw * .7, -24, 5.8], [s * 11.5 - sw * 1.6, -36, 3.4]], side: [[s * 13, -8, 4], [s * 22, -10 + sw * .5, 5.6], [s * 28, -7 + sw, 2.2]], floppy: [[s * 12, -11, 5], [s * 18, -4 - Math.abs(sw) * .5, 6.6], [s * 18.5, 6 - Math.abs(sw), 4.8]], tuft: [[s * 9, -9, 7.5], [s * 14 - sw * .4, -23, 1.6]],
    }[m.ears]);
    if (m.ears !== 'none') [-near, near].forEach((s, i) => { const a = E(s), big = m.ears === 'big'; shape(c, [a], mm || m.skin === 'patches' && m.ears === 'side' ? k.M : eh, { seed: 30 + i }); if (['round', 'big'].includes(m.ears) && !mm) dot(c, a[a.length - 1][0], a[a.length - 1][1], big ? 7.6 : 3.9, inner); else if (['pointy', 'long', 'side'].includes(m.ears)) line(c, a.map(v => [v[0], v[1] + 1]), m.ears === 'long' ? 4.8 : 4, inner, .35); });
    on('head'); const w = o.wide || 4; shape(c, [[[-w, -1, 16], [w, -1, 16]], [[-w - 3.4, 4, 12.6], [w + 3.4, 4, 12.6]]], H, { seed: 3 });
    if (m.skin === 'wool') shape(c, [[[-9, -13, 5.4]], [[0, -16, 6.4]], [[9, -13, 5.4]]], k.M, { lw: 2, seed: 33 });
    on('top'); if (m.top === 'hair') shape(c, [[[0, -15, 5.4], [f * 6, -9 + Math.abs(sw) * .3, 3]], [[-f * 5, -16, 5], [-f * 13, -9, 4.6]]], k.M, { lw: 2, seed: 34 });
    if (m.top === 'unicorn') { shape(c, [[[f * 2, -14, 5.4], [f * 5, -36, .9]]], HORN, { lw: 2.2, seed: 35 }); [[-20, 4.2], [-27, 3]].forEach(([y, a]) => line(c, [[f * 3 - a, y + 1], [f * 3 + a + 1, y - 1.6]], 1.6, '#c99a3a', .6)); if (m.build === 'beast' && m.tail === 'bushy') shape(c, [[[-f * 7, -15, 5.4], [-f * 15, -7, 6], [-f * 17, 5, 3.4]]], k.M, { lw: 2, seed: 36 }); }
    on('head'); if (m.skin === 'stripes' && m.build === 'beast') [-1, 0, 1].forEach(a => line(c, [[a * 5.4 + f, -15.6 + Math.abs(a)], [a * 4 + f * 1.4, -9.4 + Math.abs(a)]], 3.2, k.M, .4));
    let face = H; // what the eyes sit on
    if (mm) { const dk = dark(k.M); [-1, 1].forEach(s => dot(c, fx + s * d, dk ? .8 : -.6, dk ? 7.8 : 9, k.M, dk ? 8.8 : 9)); if (!dk) dot(c, fx, 7, 11.5, k.M, 8.6); face = k.M; }
    else if (m.skin === 'belly' && ['beast', 'fish'].includes(m.build)) shape(c, [[[fx - 6.6, 8, 7.4], [fx + 6.6, 8, 7.4]]], k.M, { lw: 0 });
    const night = dark(face), pen = dark(mm && dark(k.M) ? H : m.skin === 'belly' ? k.M : H) ? MILK : SOFT; let my = 7.4;
    if (m.nose === 'long') { const far = m.kind === 'crocodile' ? 11 : 1.6, nx = fx + f * far; shape(c, [[[fx, 9, 7.4], [nx, 9.4, 6.8]]], m.skin === 'belly' ? k.M : mix(H, dark(H) ? PAPER : '#fff6e6', .36), { lw: far > 2 ? 1.7 : 0, seed: 37, keep: 1 }); dot(c, nx + f, 5.4, 3.2, INK, 2.3); dot(c, nx + f * .2, 4.7, .8, PAPER); plain(() => smile(c, nx + f * .6, 8.8, 3.6, SOFT, 1.5)); my = null; }
    else if (m.nose === 'pig') { shape(c, [[[fx - 2.6, 6.4, 5.6], [fx + 2.6 + f, 6.4, 5.6]]], mix(H, '#f58fa8', .5), { lw: 1.9, seed: 38, keep: 1 }); [-1, 1].forEach(s => dot(c, fx + s * 2.7 + f * .5, 6.2, 1.35, SOFT, 1.9)); my = 13; }
    else if (m.nose === 'trunk') { const a = Math.sin(t * 1.9) * 3 + sw - q.act * 4, l = q.act * 20; shape(c, [[[fx + f, 4, 6.4], [fx + f * 5, 14, 5.4], [fx + f * (9 + l * .5) + a * .6, 23 - l * .9, 4.4], [fx + f * (16 + l * .4) + a, 24 - l * 1.7, 4]]], H, { lw: 2.1, seed: 39 }); [9, 15].forEach((y, i) => line(c, [[fx + f * (2 + i * 2) - 4, y], [fx + f * (2 + i * 2) + 4, y + .6]], 1.3, k.D, .4)); my = null; }
    else if (['beak', 'hook', 'bill'].includes(m.nose)) { on('beak'); const op = q.act * 3, g = m.nose; shape(c, [[[fx + f, 8 + op, 2.6], [fx + f * 4, 9 + op * 1.5, 1.8]]], BEAK, { lw: 1.6 }); shape(c, [g === 'bill' ? [[fx - f, 5, 3.4], [fx + f * 10, 7, 3]] : g === 'hook' ? [[fx, 4, 4.8], [fx + f * 6, 5.6, 3.8], [fx + f * 7.4, 11, 1.2]] : [[fx, 5, 4.2], [fx + f * 8.4, 6.6, 1]]], BEAK, { lw: 1.8, seed: 40 }); on('head'); my = null; }
    else if (m.nose === 'button' && ['beast'].includes(m.build)) { dot(c, fx, 5, 2.9, INK, 2.1); if (pen === MILK) dot(c, fx, 5, 2.9, '#8f8880', 2.1); dot(c, fx - .8, 4.3, .7, PAPER); }
    blush(c, fx, 6.4, d + 4.6, '#ff9fb0', 3);
    if (night) { orb(c, p, fx - d, fy, r + 1.7, { col: MILK }); orb(c, p, fx + d, fy, r + 1.7, { col: MILK }); } else plain(() => { bead(c, p, fx - d, fy, r); bead(c, p, fx + d, fy, r); });
    if (my !== null) plain(() => smile(c, fx, my + (m.nose === 'button' && m.build === 'beast' ? 0 : -1.2), 4, pen, 1.7));
    wear(c, p, f, { x: fx, y: fy, d, r: r + (night ? 1.7 : 0), top: -16, w: 13, neck: o.neck || 18 }); c.restore(); on('body');
  }
  const skinInk = (k, o) => (dark(o.col || k.C) ? k.C === INK ? '#47423d' : o.col || k.C : INK);

  /* ---------- wings ---------- */
  // open: 0 folded edge-on, 1 spread flat. Upper and lower wing on each side, near side last.
  function flutterWings(c, p, k, f, open, y) {
    on('wings');
    const w = p.made.wings, near = f >= 0 ? -1 : 1, rim = mix(k.C, INK, dark(k.C) ? 0 : .34);
    for (const s of [-near, near]) {
      const sx = s * open * (s === near ? 1 : .9); c.save(); c.translate(0, y); c.scale(Math.abs(sx) < .16 ? Math.sign(sx || s) * .16 : sx, 1); c.rotate((1 - open) * -.16);
      if (w === 'bat') { shape(c, [[[4, 0, 6], [22, -15, 6], [40, -17, 3], [49, -8, 1]], [[8, 2, 7], [22, -3, 10], [34, -5, 8], [44, 3, 1.4]], [[10, 6, 6], [21, 6, 7], [28, 13, 1.2]]], k.D, { seed: 50 }); [[40, 3], [27, 13]].forEach(v => line(c, [[14, -9], [(14 + v[0]) / 2 + 2, -4], v], 1.7, rim, .5)); c.restore(); continue; }
      if (w === 'clear') { shape(c, [[[3, -3, 4], [20, -17, 9], [30, -23, 8]], [[3, 2, 4], [17, 5, 7], [23, 7, 6]]], mix('#8ecdf7', PAPER, .66), { seed: 51 }); c.restore(); continue; }
      shape(c, [[[3, 3, 5], [14, 14, 11], [21, 23, 9]]], k.M, { seed: 52, tone: 1 }); dot(c, 19, 21, 5, mix(k.M, PAPER, .55)); dot(c, 13.4, 12, 2.6, mix(k.M, PAPER, .75));
      shape(c, [[[3, -3, 6], [19, -16, 15], [31, -27, 13]]], k.C, { seed: 53 });
      shape(c, [[[9, -7, 3], [20, -16, 8.4], [29, -23, 7]]], mix(k.C, PAPER, .42), { lw: 0 }); dot(c, 29, -25, 4.6, k.M); dot(c, 29, -25, 2, PAPER); [[41, -29], [39, -19], [32, -9]].forEach(([a, b], i) => dot(c, a - 1.6, b, 2.1 - i * .2, PAPER)); line(c, [[6, -5], [15, -13], [23, -20]], 1.5, rim, .4);
      c.restore();
    }
    on('body');
  }
  // One wing hinged at x, y, as on the duck.
  function birdWing(c, k, f, x, y, fl, t, seed, fill, L = 1) { on('wings'); const a = fl > .05 ? Math.sin(t * 22) * 1.15 * fl - .5 * fl : 0, co = Math.cos(a), si = Math.sin(a), g = L * (1 + fl * .55); shape(c, [[[0, 0, 6.4], [-11, 5, 8.6], [-22, 9, 3.6]].map(([dx, dy, r]) => [(x + (dx * co - dy * si) * g) * f, y + (dx * si + dy * co) * g, r])], fill, { seed }); on('body'); }
  const batWing = (c, k, f, x, y, fl, t, s) => { on('wings'); const a = -.5 + Math.sin(t * (4 + fl * 9)) * (.12 + fl * .6), P = (l, b) => [x * f + Math.cos(b) * l * s * f * -1, y + Math.sin(b) * l]; const tip = P(34, -.9 + a), mid = P(30, -.2 + a), low = P(20, .4 + a); shape(c, [[[x * f, y, 4], [...P(20, -1.1 + a), 5], [...tip, 1.4]], [[x * f, y, 5], [...P(16, -.6 + a), 8], [...mid, 1.6]], [[x * f, y, 4], [...low, 1.6]]], k.M, { lw: 2.1, seed: 55 }); on('body'); };

  /* ---------- body plans ---------- */
  const DRAW = {
    flutter(p, c, f, q, t, k) {
      const up = p.lift || 0, rest = 1 - up, beat = up > .15 ? .5 + .5 * Math.sin(p.beat || 0) : clamp(.5 + .5 * p.br), open = lerp(lerp(.78, 1, beat), lerp(.6, 1.04, beat), up) * lerp(1, .74, q.sleep), y = -34 + q.loaf * 5 + lerp(p.br, Math.sin(t * 2.2), up) * .5;
      c.rotate(clamp(p.vx / p.S / 900, -.3, .3) + Math.sin((p.beat || 0) * .5) * .05 * up); flutterWings(c, p, k, f, open, y - 3 - q.act * 2);
      const body = p.made.wings === 'bat' ? k.C : mix(k.C, INK, dark(k.C) ? 0 : .62), n = 5; on('legs'); for (const s of [-1, 1]) line(c, [[s * 3, y + 14], [s * 6, y + 22 + rest * 3], [s * 7 + f * 2, y + 27 + rest * 6]], 2.6, ownOf('legs') || INK, .8); on('body');
      shape(c, [[[0, y - 2, 8], [-f * 1.5, y + 11, 7.4], [-f * 4 - p.ear * 2, y + 24, 3.4]]], p.made.wings === 'bat' ? k.C : mix(body, PAPER, .12), { seed: 1 }); if (p.made.wings !== 'bat') [8, 15].forEach(v => line(c, [[-6 - f, y + v], [-f, y + v + 1.6], [6 - f, y + v]], 2.2, mix(k.C, PAPER, .4), .4));
      c.save(); c.translate(f * 2, y - 17 + q.sleep * 5); c.rotate((q.tilt + p.lx * .05) * p.dir); head(c, p, f, k, q, { s: .84, col: p.made.wings === 'bat' ? k.C : mix(k.C, PAPER, .66), neck: 17 }); c.restore();
    },
    bug(p, c, f, q, t, k) {
      const m = p.made, g = FAT[m.shape], up = p.lift || 0, y = -17 - (1 - g) * 4 + q.loaf * 4 - (m.legs === 'long' ? 6 : 0), roach = m.kind === 'cockroach', slim = m.shape === 'slim', L = roach ? 24 : slim ? 20 : 14, axis = roach ? [[-31 * f, y + 7, 6], [-18 * f, y + 4, 11.5], [-2 * f, y + 3, 14], [12 * f, y + 3, 12.5]] : [[-L * f, y + 2, slim ? 8 : 15 * g], [-2 * f, y, slim ? 10 : 16.5 * g], [8 * f, y - 1, slim ? 9 : 13 * g]];
      if (roach) { const w = Math.sin(t * 5.3) * 5 * (1 - q.sleep), w2 = Math.sin(t * 4.1 + 2) * 5 * (1 - q.sleep); on('top'); line(c, [[24 * f, y - 14], [38 * f, y - 40 + w * .5], [66 * f, y - 44 + w]], 2.6, ownOf('top') || INK, .35); line(c, [[20 * f, y - 14], [14 * f, y - 42 + w2 * .5], [-12 * f, y - 54 + w2]], 2.6, ownOf('top') || INK, .35); on('body'); [-5, 4].forEach(v => line(c, [[-34 * f, y + 7], [-42 * f, y + 5 + v]], 2.4, INK, .4)); }
      on('legs'); for (let i = 0; i < 3; i++) for (const s of [0, 1]) { const w = foot(p.phase * 1.4 + i * .33 + s * .5, .55, 9, 5, p.go * (1 - up)), x = -11 + i * 10 + s * 3; line(c, [[x * f, y + 8], [(x + (i - 1) * 6) * f, y + 10 - (m.legs === 'long' && !i ? 24 : 0)], [(x + (i - 1) * 8 + w[0]) * f, lerp(w[1] - 1, y + 21, up)]], 4, ownOf('legs') || (s ? '#47423d' : INK), .8); } on('body');
      if (m.wings === 'clear') for (const s of [1, 0]) { on('wings'); const a = -1.1 - s * .42 + Math.sin(t * (up > .2 ? 58 : 3) + s) * (up > .2 ? .34 : .05), l = slim ? 34 : 25, x = -1 - s * 4; shape(c, [[[x * f, y - 9, 3], [(x - Math.cos(a) * l * .6) * f, y - 9 + Math.sin(a) * l * .7, 8], [(x - Math.cos(a) * l) * f, y - 9 + Math.sin(a) * l, 6.6]]], mix('#8ecdf7', PAPER, .62), { lw: 1.9, seed: 5 + s }); on('body'); }
      const shell = m.wings === 'shell'; if (m.skin === 'stripes' && !slim) shape(c, [[[-(L + 12) * f, y + 4, 4.6], [-(L + 19) * f, y + 5, .8]]], INK, { lw: 0 });
      shape(c, [axis], k.C, { seed: 1 }); coat(c, m, m.skin === 'spots' ? axis.map(([a, b, r]) => [a, b, r * .95]) : axis, k, f); if (roach) { line(c, [[-33 * f, y + 6], [-12 * f, y + 1], [6 * f, y - 7]], 2.2, ownOf('body') ? INK : k.D, .5); shape(c, [[[12 * f, y - 1, 8.5], [15 * f, y + 7, 7.5]]], '#dcc39f', { lw: 0 }); shape(c, [[[13 * f, y + 3, 4.6]]], k.D, { lw: 0 }); } else if (shell) line(c, [[-(L + 9) * f, y - 4], [-6 * f, y - 5], [9 * f, y - 12]], 2, INK, .5);
      const hc = shell && m.skin === 'spots' ? k.M : k.C, bob = Math.sin(p.phase * TAU * 2) * p.go; c.save(); c.translate((17 + (slim ? 2 : 0)) * f, y - 8 + bob + q.sleep * 4); c.rotate(q.tilt * p.dir); head(c, p, f, k, q, { s: .82, col: hc, neck: 17 }); c.restore();
    },
    bird(p, c, f, q, t, k) {
      const m = p.made, L = p.lift || 0, g = FAT[m.shape], ll = { short: 7, normal: 14, long: 34 }[m.legs], sit = Math.max(q.loaf, q.sit * .5), by = -ll - 16 * g + sit * ll * .85 + 1, roll = Math.sin(p.phase * TAU) * (m.legs === 'short' ? .13 : .07) * p.go * (1 - L), neck = m.neck === 'long' ? 34 : 0;
      const lg = i => { const w = foot(p.phase + i * .5, .55, 9 + ll * .6, 6 + ll * .2, p.go * (1 - L)), x = (i ? 4 : -4) + w[0] - L * 7, y = lerp(w[1], by + 24, L); return [[[(i ? 4 : -4) * f, by + 10, 3], [((i ? 4 : -4) + x) / 2 * f - f * 2, (by + 10 + y) / 2, 2.4], [x * f, y - 2.6, 2.4], [(x + 8) * f, y - 2.4, 2.9]]]; };
      const leg = m.kind === 'flamingo' ? k.M : BEAK; shape(c, tag('legs', lg(1)), leg, { lw: 2, seed: 2 }); shape(c, tag('legs', lg(0)), leg, { lw: 2, seed: 3 }); c.save(); c.rotate(roll); const w = q.lean * 4;
      on('tail'); if (m.tail === 'fan') { const eyes = m.kind === 'peacock', n = eyes ? 9 : 6, R = eyes ? 47 : 25, spread = lerp(.62, 1, Math.max(q.act, q.sit)); for (let i = 0; i < n; i++) { const a = -Math.PI * .5 - f * (eyes ? .25 : .75) + (i / (n - 1) - .5) * (eyes ? 2.5 : 1.7) * spread, x = -8 * f + Math.cos(a) * R, y = by + Math.sin(a) * R + w; shape(c, [[[-8 * f, by, 5], [lerp(-8 * f, x, .7), lerp(by, y, .7), eyes ? 5 : 5.4], [x, y, eyes ? 7.4 : 5]]], i % 2 && !eyes ? k.D : k.M, { lw: 2, seed: 60 + i }); if (eyes) { dot(c, x, y, 4.4, '#ffd84a'); dot(c, x, y, 2.5, k.C); } } }
      else if (m.tail === 'long') shape(c, [[[-12 * f, by + 4, 6], [-24 * f, by + 15 + w, 5], [-34 * f, by + 24 + w - L * 12, 2.6]]], k.M, { seed: 61 }); else if (m.tail !== 'none') shape(c, [[[-13 * f, by + 3, 7], [-26 * f, by - 2 + w, 3]]], k.D, { seed: 62 }); on('body');
      if (L > .1) birdWing(c, k, f, 2, by - 7, clamp(L + q.flap), t, 7, k.D, .95);
      const pr = q.sleep, hx = (neck ? 17 : 5) + L * 6 - pr * 8, hy = by - 24 * Math.min(1.1, g) - neck * (1 - pr * .8) + L * (5 + neck * .4) + Math.sin(p.phase * TAU * 2) * 1.6 * p.go, axis = [[-8 * f, by + 1, 15 * g], [2 * f, by - 2, 17 * g], [5 * f, by - 5, 14 * g]], parts = [axis]; if (neck) parts.push([[8 * f, by - 6, 8], [15 * f, by - 18, 6], [(hx - 6) * f, (by + hy) / 2 - 4, 5.6], [hx * f, hy + 6, 7]]);
      shape(c, parts, k.C, { seed: 1 }); if (m.skin === 'belly') shape(c, [[[4 * f, by - 5, 9 * g], [5 * f, by + 5, 10 * g]]], k.M, { lw: 0 }); else if (m.skin !== 'mask') coat(c, m, axis, k, f);
      c.save(); c.translate(hx * f, hy); c.rotate(q.tilt * f + p.ly * .05); head(c, p, f, k, q, { s: neck ? .72 : .92, col: m.kind === 'eagle' ? k.M : m.skin === 'belly' && m.kind === 'owl' ? mix(k.C, k.M, .35) : k.C, neck: 16 }); c.restore();
      if (m.kind === 'penguin') [-1, 1].forEach(s => { on('wings'); const a = q.flap * 14 + p.go * 3 * Math.sin(p.phase * TAU * 2) + 3; shape(c, [[[s * 13 + f * 2, by - 8, 4.4], [s * (18 + a * .5), by + 4 - a * .3, 4.8], [s * (19 + a), by + 13 - a * .6, 2]]], k.C, { seed: 8 }); on('body'); }); else birdWing(c, k, f, -1, by - 4, clamp(L + q.flap), t, 6, k.D);
      c.restore();
    },
    beast(p, c, f, q, t, k) {
      const m = p.made, g = FAT[m.shape], lg = LEG[m.legs], R = 15.6 * g, hy0 = -Math.max(lg * 2 + 2, R + 4), up = p.up || 0, neck = m.neck === 'long', o = { hip: [-18 - (g - 1) * 6, hy0 + up * 2], ch: [14, hy0 - 1 - up * 3], rh: R, rc: R * .95, leg: lg, lr: m.legs === 'long' ? 5.4 : 6.6 * Math.min(1.12, g), gait: [0, .5, .5, 0], gallop: [0, .45, .12, .57], run: 460, duty: .56, step: 22 + lg * .6, lift: 5 + lg * .4 };
      const F = frame(p, o, q), bob = -Math.abs(Math.sin(p.phase * TAU)) * (m.legs === 'short' ? 3 : 5) * p.go; F.hip[1] += bob; F.ch[1] += bob; let A = legs(p, f, o, F, q); if (up) A = A.map((l, i) => l.map((v, j) => (j > 1 ? [v[0] + (i % 2 ? 9 : -11) * up * f, v[1] - 3 * up, v[2]] : v)));
      const hoof = ['horse', 'donkey', 'unicorn', 'cow', 'deer', 'moose', 'buffalo', 'goat', 'sheep', 'zebra', 'giraffe', 'pig'].includes(m.kind), sock = m.skin === 'mask' && dark(k.M) ? k.M : null, limb = (a, fill, seed) => { shape(c, tag('legs', a), sock || fill, { seed }); if (hoof) { on('legs'); a.forEach(l => dot(c, l[3][0] - f, l[3][1] + 1, 5, '#4f4238', 3)); on('body'); } };
      limb([A[2], A[3]], k.D, 2); if (m.wings === 'bat') batWing(c, k, f, F.ch[0] - 12, F.ch[1] - R * .6, p.go * .4 + p.air + q.act, t, .86); if (m.wings === 'bird') birdWing(c, k, f, F.ch[0] - 6, F.ch[1] - 10, .35 + p.go * .4, t, 9, PAPER, 1.3);
      const bx = F.hip[0], b = F.hip[1], sw = Math.sin(t * 2.6) * .16 + p.wind * .7 - p.ear * .06, low = Math.max(q.sit, q.loaf); let same = []; on('tail');
      if (m.tail === 'short') same = [[[(bx - R + 1) * f, b - 5, 5.6]]]; else if (m.tail === 'long') same = [tail(f, bx - R + 5, b - 3, lerp(3.9, 2.8, low) + sw, i => (i > 4 ? .34 : -.05), 7.4, 8, 4.8, 3.6)]; else if (m.tail === 'thick') same = [[[(bx - 4) * f, b + 1, R * .72], [(bx - R - 9) * f, b + 8 - bob, R * .46], [(bx - R - 27) * f, Math.min(-4, b + 14 + sw * 14), 2.6]]];
      else if (m.tail === 'bushy') { const a = tail(f, bx - R + 4, b - 2, lerp(3.75, 2.9, low) + sw, i => (i > 2 ? .26 : -.08), 7.4, 6, 5, 5).map((v, i) => [v[0], v[1], [5, 7.6, 10.4, 11.6, 10.4, 7.4, 2.6][i]]); shape(c, [a], m.top === 'unicorn' ? k.M : k.C, { seed: 7 }); if (m.top !== 'unicorn') shape(c, [a.slice(5).map(v => [v[0], v[1], v[2] * .8])], k.M, { lw: 0 }); }
      else if (m.tail === 'tuft') { const a = tail(f, bx - R + 3, b - 5, 2.5 + sw * 1.6, () => -.16, 6, 4, 2.8, 2.4), z = a[4]; shape(c, [a], k.C, { lw: 2, seed: 8 }); shape(c, [[z, [z[0] - f * 2, z[1] + 6, 4.4]]], k.M, { lw: 2, seed: 9 }); } else if (m.tail === 'fin' || m.tail === 'fan' || m.tail === 'fluke') same = [[[(bx - 6) * f, b, R * .6], [(bx - R - 14) * f, b - 5 + sw * 20, 7], [(bx - R - 26) * f, b - 8 + sw * 30, 2]]]; same.forEach(v => tag('tail', v)); on('body');
      const axis = [[F.hip[0] * f, F.hip[1], R], [(F.hip[0] + F.ch[0]) / 2 * f, (F.hip[1] + F.ch[1]) / 2 + 1, R * 1.02 + p.br * .5], [F.ch[0] * f, F.ch[1], R * .95]]; if (m.skin === 'spines') spikes(c, axis, k, f);
      const hx = (F.ch[0] + lerp(neck ? 17 : 12, neck ? 10 : 7, q.sit)) * f, hy = lerp(F.ch[1] - (neck ? 47 : 17 + R * .12) - q.sit * 3, -15, q.sleep) - bob * .4, nk = [[(F.ch[0] + 2) * f, F.ch[1] - 3, R * .74], [lerp(F.ch[0] * f, hx, .6), lerp(F.ch[1], hy, .5), neck ? 8 : 11], [hx - f * 2, hy + 6, neck ? 8 : 10]];
      if (m.skin === 'wool') { const W = []; for (let i = 0; i < 11; i++) { const a = i / 11 * TAU, u = (F.hip[0] + F.ch[0]) / 2; W.push([[(u + Math.cos(a) * (R + 9)) * f, axis[1][1] - 2 + Math.sin(a) * (R - 4), 9]]); } limb([A[0], A[1]], k.M, 4); shape(c, [axis, ...W], k.C, { seed: 1 }); }
      else { shape(c, sock ? [...same, axis, nk] : [...same, axis, nk, ...tag('legs', [A[0], A[1]])], k.C, { seed: 1 }); if (sock) limb([A[0], A[1]], k.C, 4); else if (hoof) { on('legs'); [A[0], A[1]].forEach(l => dot(c, l[3][0] - f, l[3][1] + 1, 5, '#4f4238', 3)); on('body'); } if (m.skin !== 'mask') coat(c, m, axis, k, f); if (neck && ['patches', 'spots', 'stripes'].includes(m.skin)) [.35, .62].forEach((u, i) => dot(c, lerp(nk[0][0], nk[2][0], u) + (i ? 2 : -2), lerp(nk[0][1], nk[2][1], u), 3.6, k.M)); }
      if (m.skin === 'shell') { on('shell'); const u = axis[1]; shape(c, [[[(F.hip[0] - 3) * f, u[1] - 4, R * .86], [u[0], u[1] - 11, R * 1.05], [(F.ch[0] - 3) * f, u[1] - 4, R * .8]]], k.M, { seed: 10 }); [[-12, -6], [0, -13], [11, -6]].forEach(([a, z]) => dot(c, u[0] + a * f, u[1] + z - 2, 4.6, mix(k.M, INK, .22), 4)); line(c, [[u[0] - 27 * f, u[1] + 7], [u[0], u[1] + 10], [u[0] + 24 * f, u[1] + 6]], 2.6, mix(k.M, INK, .3), .6); on('body'); }
      if (m.wings === 'bat') batWing(c, k, f, F.ch[0] - 9, F.ch[1] - R * .7, p.go * .4 + p.air + q.act, t, 1); if (m.wings === 'bird') birdWing(c, k, f, F.ch[0] - 3, F.ch[1] - 9, .3 + p.go * .4 + p.air * .4, t, 9, PAPER, 1.35);
      if (['hair', 'unicorn'].includes(m.top) && !neck) { on('top'); line(c, [[hx - f * 11, hy - 8], [hx - f * 17, hy + 8], [(F.ch[0] - 9) * f, F.ch[1] - R + 3]], 9, ownOf('top') || k.M, .55); on('body'); }
      c.save(); c.translate(hx, hy); c.rotate((q.tilt + p.ly * .05) * p.dir); head(c, p, f, k, q, { s: neck ? .84 : 1, col: m.skin === 'wool' ? k.M : m.skin === 'shell' ? k.C : undefined, wide: g > 1.1 ? 5.4 : 4 }); c.restore(); if (q.paw > .05) shape(c, [tag('legs', A[1].slice(1))], sock || k.C, { seed: 5 });
    },
    fish(p, c, f, q, t, k) {
      const m = p.made, g = FAT[m.shape], y = -24 + q.loaf * 2, wag = Math.sin(t * (3 + p.go * 9)) * (.35 + .5 * p.go), s = m.shape === 'slim', L = s ? 27 : 20, axis = [[-L * f, y + wag * 2, 8 * g], [-5 * f, y, 16.5 * g], [9 * f, y, 16 * g]], tx = -(L + 6);
      if (m.skin === 'spines') { const n = 14, puff = 1 + q.act * .3; for (let i = 0; i < n; i++) { const a = i / n * TAU; shape(c, [[[2 * f + Math.cos(a) * 14, y + Math.sin(a) * 14, 4], [2 * f + Math.cos(a) * 30 * puff, y + Math.sin(a) * 27 * puff, .8]]], k.M, { lw: 1.6, seed: i }); } }
      const flat = m.tail === 'fluke', w = wag * 9; on('tail'); if (flat) shape(c, [[[tx * f, y, 6], [(tx - 9) * f, y - 5 + w, 5], [(tx - 17) * f, y - 15 + w * 1.6, 2]], [[tx * f, y, 6], [(tx - 9) * f, y - 2 + w, 5], [(tx - 20) * f, y - 1 + w * 1.6, 2]]], k.C, { seed: 6 }); else shape(c, [[[tx * f, y + wag, 5], [(tx - 13 + Math.abs(wag) * 5) * f, y - 12, 6.6]], [[tx * f, y + wag, 5], [(tx - 13 + Math.abs(wag) * 5) * f, y + 11, 6]]], m.skin === 'belly' ? k.C : k.M === k.C ? k.D : k.M, { seed: 6 });
      on('wings'); if (m.top === 'fin') shape(c, [[[-2 * f, y - 12 * g, 7], [-9 * f, y - 28 * g, 1.6]]], k.D, { seed: 7 }); else if (!flat) shape(c, [[[4 * f, y - 13 * g, 5], [-7 * f, y - 21 * g, 5], [-14 * f, y - 16 * g, 2]]], m.skin === 'belly' ? k.D : k.M, { seed: 7 }); on('body');
      shape(c, [axis], k.C, { seed: 1 }); coat(c, { ...m, skin: m.skin === 'spines' ? 'spots' : m.skin }, m.skin === 'stripes' ? [axis[0], axis[1]] : axis, k, f);
      const keepTop = m.top; if (keepTop === 'fin') p.made = { ...m, top: 'none' }; c.save(); c.translate(11 * f, y - 1); c.rotate(q.tilt * p.dir * .6); head(c, p, f, k, q, { s: .92 * Math.min(1.1, g), neck: 17 }); c.restore(); p.made = m;
      const fl = Math.sin(t * 4) * 3; on('wings'); shape(c, [[[-6 * f, y + 9, 4.6], [-15 * f, y + 17 + fl, 5], [-20 * f, y + 21 + fl * 1.4, 1.8]]], k.D, { seed: 8 }); on('body');
      if (flat && q.act > .05) [-1, 0, 1].forEach(a => { const h = q.act * (18 - Math.abs(a) * 4); line(c, [[f * 2, y - 19 * g], [f * 2 + a * 5, y - 19 * g - h * .7], [f * 2 + a * 13, y - 19 * g - h + Math.abs(a) * 5]], 4, '#8ecdf7', .5); });
      if (p.lift > .3) [0, 1, 2].forEach(i => { const u = (t * .5 + i / 3) % 1; c.globalAlpha = 1 - u; c.beginPath(); c.arc((30 + i * 5) * f, y - 6 - u * 34, 1.6 + i, 0, TAU); c.lineWidth = 1.6; c.strokeStyle = INK; c.stroke(); c.globalAlpha = 1; });
    },
    long(p, c, f, q, t, k) {
      const m = p.made, fat = m.shape === 'chubby', n = fat ? 6 : 9, r0 = fat ? 11.5 : 8.2, gap = fat ? 12 : 8.4, ph = p.phase * TAU * 1.5 + t * .8, S = []; for (let i = 0; i < n; i++) { const amp = fat ? 5 : 4.4, w = (1 + Math.sin(ph - i * (fat ? 1.1 : .95))) * amp * (.35 + .65 * p.go) * (1 - q.sleep * .6), curl = q.loaf * i * 4; S.push([(10 - i * gap + curl) * f, -r0 - w, fat ? r0 : lerp(r0, 2.6, Math.max(0, i / (n - 1) - .35) / .65)]); }
      const hy = lerp(-34, -17, q.sleep) + p.br * .7, hx = 17 + Math.sin(t * 1.3) * 1.5 * (1 - q.sleep); if (fat) { on('legs'); S.forEach((s, i) => line(c, [[s[0] - 3 * f, s[1] + 7], [s[0] - 3 * f, -1]], 5, ownOf('legs') || INK, .9)); on('body'); for (let i = n - 1; i >= 0; i--) shape(c, [[S[i]]], i % 2 ? k.M : k.C, { seed: i + 1 }); shape(c, [[S[0], [14 * f, -20, 10]]], k.C, { seed: 1 }); }
      else { shape(c, [[...S].reverse().concat([[17 * f, -r0 - 6, 8], [hx * f, hy + 8, 7.6]])], k.C, { seed: 1 }); if (m.skin === 'rings') S.slice(0, 8).forEach((s, i) => i % 2 || line(c, [[s[0], s[1] - s[2] + 1], [s[0] - 2 * f, s[1]], [s[0], s[1] + s[2] - 1]], 3.4, k.M, .5)); else S.slice(0, 8).forEach((s, i) => dot(c, s[0], s[1] - 1, Math.min(2.6, s[2] * .5), k.M)); }
      if (m.kind === 'snake' && Math.sin(t * 2.1) > .55) { const x = (hx + 14) * f, y = hy + 9; line(c, [[x - 9 * f, y - 2], [x + 3 * f, y + 1]], 2.4, '#dc3b34', .8); line(c, [[x + 2 * f, y + 1], [x + 8 * f, y - 2]], 1.8, '#dc3b34', .7); line(c, [[x + 2 * f, y + 1], [x + 8 * f, y + 4]], 1.8, '#dc3b34', .7); }
      c.save(); c.translate(hx * f, hy); c.rotate(q.tilt * p.dir); head(c, p, f, k, q, { s: .84, neck: 17 }); c.restore();
    },
    jelly(p, c, f, q, t, k) {
      const m = p.made, thin = m.shape === 'slim', up = p.lift || 0, pulse = Math.sin(t * 2.6 + p.phase * 6), y = -38 + q.loaf * 8 + pulse * 1.2, n = 6; on('legs'); for (let i = 0; i < n; i++) { const u = i / (n - 1) - .5, a = Math.sin(t * 2.4 + i * 1.3) * 4 - clamp(p.vx / p.S / 60, -9, 9), curl = Math.sign(u) * (thin ? 0 : 7); shape(c, [[[u * 27, y + 10, thin ? 3 : 6], [u * 36 + a * .5, y + 22, thin ? 2.4 : 5.2], [u * 42 + a, Math.min(-4, y + 33 + pulse), thin ? 2 : 4.4], [u * 46 + curl + a * 1.5, Math.min(-3, y + 35 + (thin ? 4 : 0)) - up * 2, thin ? 1.2 : 2.6]]], i % 2 ? k.D : k.C, { lw: 2.1, seed: 10 + i }); } on('body');
      const w = thin ? 13 : 7; shape(c, thin ? [[[-w, y + 1, 13], [0, y - 4, 19], [w, y + 1, 13]]] : [[[0, y - 10, 21], [0, y + 3, 18]]], k.C, { seed: 1 }); if (m.top === 'fin') shape(c, [tag('top', [[0, y - 24, 11], [0, y - 42, 2]])], k.C, { seed: 2 }); [[-12, -19, 3], [-5, -26, 2.2], [10, -22, 3.4]].forEach(([a, b, r]) => m.skin === 'spots' && dot(c, a, y + b + (thin ? 7 : 0), r, k.M));
      const top = m.top; p.made = { ...m, top: top === 'fin' ? 'none' : top, skin: 'plain' }; c.save(); c.translate(0, y - 3); face(c, p, f, k, q); c.restore(); p.made = m;
    },
    snail(p, c, f, q, t, k) {
      const inch = Math.sin(p.phase * TAU * 2) * 3 * p.go, hide = q.sleep * .8 + q.crouch * .4; shape(c, [[[(-30 - inch) * f, -4, 3], [-8 * f, -6, 6], [16 * f, -7, 7], [lerp(23, 14, hide) * f, lerp(-20, -12, hide), 7]]], k.C, { seed: 1 });
      const y = -27 + Math.sin(t * 2) * .4; on('shell'); shape(c, [[[-9 * f, y, 21]]], k.M, { seed: 2 }); const s = []; for (let i = 0; i < 26; i++) { const a = i * .5 + .6, r = 17 - i * .62; s.push([-9 * f + Math.cos(a) * r * f, y + Math.sin(a) * r]); } line(c, s, 3.6, mix(ownOf('shell') || k.M, INK, .45), .6); on('body');
      c.save(); c.translate(lerp(26, 17, hide) * f, lerp(-31, -17, hide)); c.rotate(q.tilt * p.dir); head(c, p, f, k, q, { s: .78, neck: 17 }); c.restore();
    },
    crab(p, c, f, q, t, k) {
      const lob = p.made.tail === 'fan', y = -21 + q.loaf * 7 + q.crouch * 5, snap = q.act || Math.max(0, Math.sin(t * 1.7) - .8) * 3; if (lob) { shape(c, [[[-12 * f, y + 2, 11], [-26 * f, y + 7, 8], [-37 * f, y + 12, 6]]], k.C, { seed: 2 }); on('tail'); [-.5, 0, .5].forEach(a => shape(c, [[[-38 * f, y + 12, 4], [(-49 - Math.cos(a) * 2) * f, y + 12 + a * 18, 4.4]]], k.M, { lw: 2, seed: 3 })); on('body'); }
      on('legs'); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const w = foot(p.phase * 1.6 + i * .33 + (s > 0 ? .5 : 0), .5, 10, 7, p.go); shape(c, [[[s * 13, y + 5, 3.4], [s * (25 + i * 3), y - 1 + i * 3, 3], [s * (27 + i * 5 - 9) + w[0] * f, w[1] - 2, 2]]], k.D, { lw: 2, seed: 4 + i }); }
      for (const s of [-1, 1]) { const a = Math.sin(t * 2 + s) * 2 - q.paw * 8 - q.act * 8, X = s * 33, Y = y - 17 + a, o = 3 + snap * 3; shape(c, [[[s * 16, y - 3, 4], [s * 27, y - 5 + a * .4, 4]], [[s * 28, y - 7 + a * .5, 5], [X, Y, 8.6]], [[X - s * 4, Y - 4, 4], [X - s * o, Y - 13, 1.6]], [[X + s * 5, Y - 4, 4.4], [X + s * o, Y - 14, 1.6]]], k.C, { seed: 7 }); } on('body');
      shape(c, [[[-13, y, 14.5], [13, y, 14.5]]], k.C, { seed: 1 }); shape(c, [[[-9, y + 7, 6], [9, y + 7, 6]]], k.M, { lw: 0 }); c.save(); c.translate(0, y - 3); face(c, p, f, k, q); c.restore();
    },
  };
  // Only the features, for bodies that are all head.
  function face(c, p, f, k, q) { const fx = f * 3 + p.lx, fy = p.ly * .8, night = dark(k.C); blush(c, fx, 7, 14, '#ff9fb0', 3.2); if (night) { orb(c, p, fx - 9, fy, 7, { col: MILK }); orb(c, p, fx + 9, fy, 7, { col: MILK }); } else plain(() => { bead(c, p, fx - 9, fy, 5.6); bead(c, p, fx + 9, fy, 5.6); }); plain(() => smile(c, fx, 7, 4, night ? MILK : SOFT, 1.7)); wear(c, p, f, { x: fx, y: fy, d: 9, r: 5.6, top: p.made.build === 'crab' ? -12 : p.made.shape === 'slim' ? -18 : -25, w: 15, neck: 14 }); }

  /* ---------- moving ---------- */
  const near = p => Math.hypot(p.tx - p.x, p.ty - p.y), rush = p => (p.lead ? Math.hypot(p.w.vx || 0, p.w.vy || 0) : 0);
  function move(p, dt) {
    const m = p.made, q = p.q, down = Math.max(q.loaf, q.sit), bird = m.build === 'bird'; p.up = p.vz = 0;
    if (m.move === 'hop') { if (p.freeze > 0) { p.freeze -= dt; return; } hopper(p, dt, { load: .06, dur: .3, high: 34, far: 140, near: 16, wait: .09, land: 4 }); return; }
    if (m.move === 'fly') {
      if (bird) { const d = near(p); if (d > 230 * p.S || rush(p) > 260 || p.air > .3) p.fl = true; else if (d < 60 * p.S && rush(p) < 120) p.fl = false; } const want = (bird ? (p.fl ? 1 : 0) : 1) * (1 - down); p.lift = damp(p.lift || 0, want, want ? 5 : 3, dt);
      // A butterfly never holds a straight line: it beats, drops a little, beats again.
      p.beat = (p.beat || 0) + dt * (11 + 9 * p.go + 5 * p.q.flap) * (m.build === 'flutter' ? 1 : 2); const wob = m.build === 'flutter' ? Math.sin(p.t * 3.1) * 9 + Math.sin(p.t * 7.3) * 4 + Math.sin(p.beat) * 3 : Math.sin(p.t * 4) * 3; p.z = p.lift * ((bird ? 42 : m.build === 'flutter' ? 34 : 30) + wob);
      const tx = p.tx, ty = p.ty; if (m.build === 'flutter' && !down) { p.tx += Math.sin(p.t * 2.3) * 13 * p.S * p.lift; p.ty += Math.sin(p.t * 3.7) * 6 * p.S * p.lift; } steer(p, dt, p.lift > .3 || !bird ? { max: 700, k: 3.2, acc: 4.6 } : { max: 300, k: 3.2, acc: 7 }); p.tx = tx; p.ty = ty; return;
    }
    if (m.move === 'swim') { p.lift = damp(p.lift || 0, 1 - down, 3, dt); p.z = p.lift * (20 + Math.sin(p.t * 2.1) * 6); steer(p, dt, { max: 620, k: 3, acc: 3.6 }); return; }
    p.lift = damp(p.lift || 0, 0, 5, dt); p.z = p.lift * 20; steer(p, dt, m.move === 'slither' || m.build === 'snail' ? { max: 420, k: 3, acc: 6 } : m.legs === 'long' ? { max: 780, k: 3.8, acc: 5 } : { max: 600, k: 3.8, acc: 5 });
  }
  const ACT = {
    fly: { click: (p, q) => T().to(q, { flap: 1, act: 1, z: 30, duration: .22, ease: 'power2.out' }).to(q, { rot: TAU, duration: .55, ease: 'power1.inOut' }, '<.05').set(q, { rot: 0 }).to(q, { z: 0, flap: 0, act: 0, duration: .4, ease: 'sine.inOut' }).add(() => p.kick(4)),
      idle: [(p, q) => T().to(q, { sit: 1, duration: .8, ease: 'power2.inOut' }).to(q, { tilt: .2, duration: .5, yoyo: true, repeat: 3, ease: 'sine.inOut' }).to(q, { sit: 1, duration: 2 }).to(q, { sit: 0, duration: .4 }), (p, q) => T().to(q, { z: 26, flap: 1, duration: .5, ease: 'sine.out' }).to(q, { spin: TAU, duration: .9, ease: 'power1.inOut' }, '<.1').set(q, { spin: 0 }).to(q, { z: 0, flap: 0, duration: .7, ease: 'sine.inOut' }).to(q, { tilt: -.16, duration: .4, yoyo: true, repeat: 1 })] },
    swim: { click: (p, q) => T().to(q, { crouch: 1, duration: .1 }).to(q, { crouch: 0, z: 40, act: 1, rot: -.5, duration: .26, ease: 'power2.out' }).to(q, { rot: .5, duration: .22 }).to(q, { z: 0, rot: 0, duration: .24, ease: 'power2.in' }).add(() => p.kick(7)).to(q, { act: 0, duration: .5 }),
      idle: [(p, q) => T().to(q, { spin: TAU, duration: 1.3, ease: 'power1.inOut' }).set(q, { spin: 0 }).to(q, { tilt: .2, duration: .4, yoyo: true, repeat: 3, ease: 'sine.inOut' }), (p, q) => T().to(q, { act: 1, duration: .5 }).to(q, { act: 1, duration: 1.2 }).to(q, { act: 0, duration: .6 })] },
    walk: { click: (p, q) => T().to(q, { crouch: .8, duration: .09 }).to(q, { crouch: 0, z: 26, act: 1, duration: .16, ease: 'power2.out' }).to(q, { z: 0, duration: .16, ease: 'power2.in' }).add(() => p.kick(6)).to(q, { act: 0, tilt: .16, duration: .14, yoyo: true, repeat: 1 }),
      idle: [(p, q) => T().to(q, { sit: 1, duration: .5, ease: 'power2.inOut' }).to(q, { tilt: .26, duration: .35, ease: 'back.out(2)' }, '+=.4').to(q, { tilt: -.2, duration: .4, ease: 'back.out(2)' }, '+=.7').to(q, { tilt: 0, duration: .3 }, '+=.6').to(q, { sit: 1, duration: 1.5 }), (p, q) => T().to(q, { act: 1, duration: .4, ease: 'sine.inOut' }).to(q, { act: 1, lean: 1, duration: .25, yoyo: true, repeat: 5 }).to(q, { act: 0, lean: 0, duration: .4 }).to(q, { loaf: .8, duration: .7 }).to(q, { loaf: .8, duration: 1.6 })] },
  }; ACT.hop = { click: SPECIES.rabbit.click, idle: ACT.walk.idle };
  const drag = (p, q) => T().to(q, { crouch: .5, flap: .6, duration: .15 }).to(q, { tilt: .16, lean: 1, duration: .12, repeat: 80, yoyo: true }), shake = (p, q) => T().to(q, { flap: 1, act: 1, crouch: .3, duration: .1 }).to(q, { rot: .2, tilt: .24, duration: .06, repeat: 13, yoyo: true, ease: 'sine.inOut' }).to(q, { rot: 0, tilt: 0, act: 0, flap: 0, crouch: 0, duration: .3 }).add(() => p.kick(5));

  // Page colour that lets the coat stand out.
  const PAGE = { orange: 'sky', ginger: 'sky', gold: 'sky', yellow: 'sky', peach: 'turquoise', pink: 'mint', rose: 'mint', red: 'sky', maroon: 'peach', brown: 'yellow', chocolate: 'yellow', tan: 'mint', beige: 'mint', cream: 'peach', white: 'turquoise', blue: 'yellow', navy: 'yellow', sky: 'yellow', turquoise: 'peach', teal: 'yellow', green: 'yellow', lime: 'lavender', mint: 'peach', olive: 'yellow', lavender: 'yellow', purple: 'yellow', silver: 'peach', grey: 'yellow', charcoal: 'orange', black: 'orange' };
  const DREAM = SPECIES.rabbit.dream, SIZE = { flutter: 1.06, bug: .98, bird: 1, beast: .94, fish: 1.04, long: 1, jelly: 1, snail: .94, crab: .96 }, seen = new Map();
  // A species record for one recipe, in the same form as the eight ready ones.
  function species(m) {
    const key = JSON.stringify(m); if (seen.has(key)) return seen.get(key); const g = FAT[m.shape], long = m.neck === 'long', lg = LEG[m.legs], B = m.build, A = ACT[m.move === 'slither' ? 'walk' : m.move] || ACT.walk, tall = ['horns', 'antlers', 'unicorn', 'antennae', 'crest'].includes(m.top) || m.ears === 'long' ? 14 : 0;
    const high = { flutter: 84, bug: 56 + tall * .7, bird: { short: 7, normal: 14, long: 34 }[m.legs] + 58 * g + (long ? 34 : 0) + tall * .6, beast: Math.max(lg * 2 + 2, 15.6 * g + 4) + 38 + (long ? 30 : 0) + tall, fish: 48 * g, long: 52 + tall * .7, jelly: m.top === 'fin' ? 82 : 68, snail: 62, crab: 54 }[B], wide = { flutter: 42, bug: 32, bird: m.kind === 'peacock' ? 44 : 30, beast: 36 * Math.min(1.15, g), fish: 40, long: 40, jelly: 30, snail: 36, crab: 42 }[B];
    const o = { name: m.kind, article: 'A', spot: Looks.COLORS[PAGE[m.coat] || 'yellow'], size: SIZE[B] * (long ? .86 : 1), stride: { flutter: 60, bug: 34, bird: 34, beast: 44 + lg * 1.4, fish: 70, long: 46, jelly: 60, snail: 40, crab: 40 }[B], breath: { flutter: 1.9, bug: 1.6, bird: 1.9, beast: 2.6, fish: 2.4, long: 3.2, jelly: 3.6, snail: 4.2, crab: 2.8 }[B], wide, high, print: { beast: 'paw', bird: 'web3', bug: 'dot', crab: 'dot' }[B] || '', move, drag, shake, click: A.click, idle: A.idle, dream: DREAM,
      draw(p, c, f, q, t) { if (q.crouch) c.scale(1 + q.crouch * .05, 1 - q.crouch * .09); DRAW[B](p, c, f, q, t, inks(p)); } };
    if (seen.size > 80) seen.clear(); seen.set(key, o); return o;
  }
  SPECIES.made = species(Kinds.made('butterfly')); Object.assign(Pets, { species });
})(globalThis);
