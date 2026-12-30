/* Turns raw brush strokes into a rig: finds legs, head, eyes and tail in the drawing,
   then bends the visitor's own lines. Nothing is redrawn or replaced. */
(function (root) {
  const { TAU, clamp, lerp, smooth, shape, line, dot, INK, PAPER } = Ink, kit = Pets.kit;
  const G = 2; // grid cell in local units

  // fixes: legs, eyes and tail the visitor tapped, in sheet units. A tapped list replaces what was found.
  function analyse(raw, fixes) {
    const all = raw.flatMap(s => s.pts); if (!all.length) return null;
    const X0 = Math.min(...all.map(p => p[0])), X1 = Math.max(...all.map(p => p[0])), Y0 = Math.min(...all.map(p => p[1])), Y1 = Math.max(...all.map(p => p[1]));
    const s = Math.min(92 / Math.max(Y1 - Y0, 14), 122 / Math.max(X1 - X0, 14), 5), mx = (X0 + X1) / 2;
    const strokes = raw.map(st => {
      const o = []; let last = null;
      st.pts.forEach(([x, y, w], i) => { const p = [(x - mx) * s, (y - Y1) * s - 2, clamp(w * s / 2, 1.25, 4)]; if (!last || Math.hypot(p[0] - last[0], p[1] - last[1]) > 3 || i === st.pts.length - 1) { o.push(p); last = p; } });
      if (o.length === 1) { o[0][2] = Math.max(o[0][2], 2.4); o.push([o[0][0] + .3, o[0][1], o[0][2]]); }
      return { pts: o };
    });
    const W = (X1 - X0) * s, H = Math.max((Y1 - Y0) * s, 4);

    // silhouette: paint, close small gaps, flood the outside, keep the rest
    const pad = 8, gw = Math.ceil(W / G) + pad * 2 + 2, gh = Math.ceil(H / G) + pad * 2 + 2, ix = x => Math.round((x + W / 2) / G) + pad, iy = y => Math.round((y + H) / G) + pad;
    const lx = i => (i - pad) * G - W / 2, ly = j => (j - pad) * G - H, ink = new Uint8Array(gw * gh);
    const stamp = (g, x, y, r) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + .5) { const a = x + i, b = y + j; if (a >= 0 && b >= 0 && a < gw && b < gh) g[b * gw + a] = 1; } };
    strokes.forEach(st => st.pts.forEach((p, i) => { const q = st.pts[Math.max(0, i - 1)], n = Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1]) / G) + 1; for (let k = 0; k <= n; k++) stamp(ink, ix(lerp(q[0], p[0], k / n)), iy(lerp(q[1], p[1], k / n)), 0); }));
    const fat = new Uint8Array(gw * gh), R = 2; ink.forEach((v, i) => v && stamp(fat, i % gw, i / gw | 0, R));
    const out = new Uint8Array(gw * gh), st = [0]; out[0] = 1;
    while (st.length) { const i = st.pop(), x = i % gw, y = i / gw | 0; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { const u = x + a, v = y + b, k = v * gw + u; if (u >= 0 && v >= 0 && u < gw && v < gh && !out[k] && !fat[k]) { out[k] = 1; st.push(k); } }); }
    const grow = new Uint8Array(gw * gh); out.forEach((v, i) => v && stamp(grow, i % gw, i / gw | 0, R));
    const M = new Uint8Array(gw * gh); for (let i = 0; i < M.length; i++) M[i] = (!grow[i] || ink[i]) ? 1 : 0;
    let filled = 0, inked = 0; M.forEach((v, i) => { filled += v; inked += ink[i]; });

    // legs: rows in the lower part where the silhouette splits into several thin runs
    const runs = j => { const o = []; let a = -1; for (let i = 0; i <= gw; i++) { const v = i < gw && M[j * gw + i]; if (v && a < 0) a = i; if (!v && a >= 0) { o.push([a, i - 1]); a = -1; } } return o; };
    const wide = Math.max(W / G, 6); let best = null;
    for (let u = .58; u <= .93; u += .035) {
      const j = iy(-H * (1 - u)), rr = runs(j).filter(r => r[1] - r[0] + 1 < wide * .3);
      if (rr.length >= 2 && rr.length <= 9 && (!best || rr.length > best.rr.length)) best = { j, rr };
    }
    let legs = [];
    if (best) best.rr.forEach(r => {
      const w0 = r[1] - r[0] + 1, rows = {}; let c = r, j = best.j, top = j, bot = j;
      const follow = (dir) => { let cur = r; for (let y = best.j; y > 0 && y < gh; y += dir) { const hit = runs(y).filter(q => q[0] <= cur[1] + 1 && q[1] >= cur[0] - 1); if (!hit.length) break; const m = hit[0]; if (hit.length > 1 && dir < 0 || m[1] - m[0] + 1 > Math.max(w0 * 2.3, w0 + 5)) break; rows[y] = m; cur = m; if (dir < 0) top = y; else bot = y; } };
      follow(-1); follow(1);
      const len = (bot - top) * G; if (len > H * .1 && ly(bot) > -H * .3) legs.push({ x: lx((rows[top][0] + rows[top][1]) / 2), y: ly(top), len, rows, half: w0 * G / 2 });
    });
    const F2 = fixes || {}, local = ([x, y]) => [(x - mx) * s, (y - Y1) * s - 2];
    if (F2.legs && F2.legs.length) legs = F2.legs.slice(0, 9).map(local).map(([x, y]) => { // a leg is the thin run under the tap, followed up until it joins the body
      let j = clamp(iy(y), 1, gh - 2), i = ix(x), b = null; for (let dy = 0; dy < gh && !b; dy++) for (const v of [j + dy, j - dy]) if (v > 0 && v < gh) { const h = runs(v).map(r => [r, Math.max(0, r[0] - i, i - r[1])]).filter(r => r[1] < 9).sort((p, q) => p[1] - q[1])[0]; if (h) { b = h[0]; j = v; break; } }
      if (!b) return null; const rows = { [j]: b }; let top = j, bot = j, cur = b; const w0 = b[1] - b[0] + 1;
      for (const dir of [-1, 1]) { cur = b; for (let v = j + dir; v > 0 && v < gh; v += dir) { const m = runs(v).find(q => q[0] <= cur[1] + 1 && q[1] >= cur[0] - 1); if (!m || m[1] - m[0] + 1 > Math.max(w0 * 2.3, w0 + 5) || (j - v) * G > H * .6) break; rows[v] = cur = m; if (dir < 0) top = v; else bot = v; } }
      return { x: lx((rows[top][0] + rows[top][1]) / 2), y: ly(top), len: Math.max((bot - top) * G, 6), rows, half: w0 * G / 2 };
    }).filter(Boolean);
    const told = F2.legs && F2.legs.length; legs.sort((a, b) => a.x - b.x); if (F2.legs && !F2.legs.length) legs = []; if (!told) if (legs.length < 2 || W > H * 2.6 || (strokes.length === 1 && filled < inked * 1.5)) legs = []; // one bare zigzag is a snake, not a centipede
    legs.forEach((l, i) => l.ph = [0, .5, .28, .78, .14, .64, .42, .92, .3][i]);

    // eyes the visitor drew: small marks, inside or on the body, in the upper part
    const D = Math.hypot(W, H), box = strokes.map((s2, i) => { const a = s2.pts.map(p => p[0]), b = s2.pts.map(p => p[1]); const x = (Math.min(...a) + Math.max(...a)) / 2, y = (Math.min(...b) + Math.max(...b)) / 2; return { i, x, y, d: Math.hypot(Math.max(...a) - Math.min(...a), Math.max(...b) - Math.min(...b)) }; });
    let marks = strokes.length > 1 ? box.filter(b => b.d < D * .13 && b.y < -H * .38 && M[iy(b.y) * gw + ix(b.x)]) : [];
    let eyes = []; marks.sort((a, b) => a.y - b.y).forEach(b => { const e = eyes.find(e2 => Math.hypot(e2.x - b.x, e2.y - b.y) < D * .06); e ? e.ids.push(b.i) : eyes.push({ x: b.x, y: b.y, ids: [b.i] }); });
    if (eyes.length > 2) { const pair = eyes.slice(0, 5).flatMap((a, i, A) => A.slice(i + 1).map(b => [a, b])).sort((p, q) => Math.abs(p[0].y - p[1].y) - Math.abs(q[0].y - q[1].y))[0]; eyes = eyes.length > 6 ? [] : pair; }

    if (F2.eyes) eyes = []; // tapped eyes are drawn on, so nothing in the drawing is treated as one
    const put = F2.eyes && F2.eyes.length ? F2.eyes.slice(0, 2).map(local) : null;
    // head: where the eyes are, else the end that stands higher and carries more
    const cells = (x0, x1, y0, y1) => { let n = 0, sx = 0, sy = 0, t = 0; for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const x = lx(i), y = ly(j); if (M[j * gw + i] && x >= x0 && x <= x1 && y >= y0 && y <= y1) { n++; sx += x; sy += y; t = Math.min(t, y); } } return { n, x: n ? sx / n : 0, y: n ? sy / n : -H / 2, t }; };
    let head;
    if (put) head = { x: put.reduce((a, e) => a + e[0], 0) / put.length, y: put.reduce((a, e) => a + e[1], 0) / put.length };
    else if (eyes.length) head = { x: eyes.reduce((a, e) => a + e.x, 0) / eyes.length, y: eyes.reduce((a, e) => a + e.y, 0) / eyes.length };
    else if (H > W * 1.25) { const a = cells(-W, W, -H - 9, -H * .68); head = { x: a.x, y: a.y }; }
    else { const a = cells(-W, -W * .2, -H - 9, 9), b = cells(W * .2, W, -H - 9, 9), left = -a.t + a.n * G * G / H * .5 > -b.t + b.n * G * G / H * .5; const q = left ? a : b, t = cells(left ? -W : W * .16, left ? -W * .16 : W, -H - 9, q.t + H * .42); head = { x: t.x, y: t.y }; }
    const native = Math.abs(head.x) < W * .1 ? 1 : Math.sign(head.x), hr = Math.max(12, Math.min(W, H) * .34);

    // tail: a thin end opposite the head
    let tl = null; const tx = -native, edge = tx * W / 2, zone = cells(tx > 0 ? W * .3 : -W, tx > 0 ? W : -W * .3, -H - 9, 9);
    if (W > 24 && W > H * .55 && Math.abs(head.x) > W * .1 && zone.n) { const end = cells(tx > 0 ? W * .38 : -W, tx > 0 ? W : -W * .38, -H - 9, 9); const thick = end.n * G * G / (W * .12); if (thick < H * .3 && end.y < -H * .22) tl = { x: tx * W * .27, y: cells(tx > 0 ? W * .22 : -W * .32, tx > 0 ? W * .32 : -W * .22, -H - 9, 9).y, dir: tx, w: W * .23 }; }

    if (F2.tail) { const [x, y] = local(F2.tail), dir = Math.sign(x - (put ? head.x : 0)) || tx; tl = { x: x - dir * W * .2, y, dir, w: W * .22 }; }

    // silhouette outline for the paper fill
    const edge2 = (M, min = 14) => { const next = new Map(), add = (a, b) => { (next.get(a) || next.set(a, []).get(a)).push(b); }, K = (x, y) => y * (gw + 1) + x, F = (i, j) => i >= 0 && j >= 0 && i < gw && j < gh && M[j * gw + i];
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) if (F(i, j)) { if (!F(i, j - 1)) add(K(i, j), K(i + 1, j)); if (!F(i + 1, j)) add(K(i + 1, j), K(i + 1, j + 1)); if (!F(i, j + 1)) add(K(i + 1, j + 1), K(i, j + 1)); if (!F(i - 1, j)) add(K(i, j + 1), K(i, j)); }
    let loops = []; for (const [k] of next) while (next.get(k).length) { const o = []; let a = k; while (next.get(a) && next.get(a).length) { o.push([lx(a % (gw + 1)) - G / 2, ly(a / (gw + 1) | 0) - G / 2]); a = next.get(a).pop(); } if (o.length > min) loops.push(o); }
    return loops.map(o => { for (let r = 0; r < 3; r++) o = o.map((p, i) => { const a = o[(i + o.length - 1) % o.length], b = o[(i + 1) % o.length]; return [(a[0] + p[0] * 2 + b[0]) / 4, (a[1] + p[1] * 2 + b[1]) / 4]; }); return o.filter((_, i) => i % 2 === 0); }); }, loops = edge2(M);

    const weigh = p => {
      const o = { leg: -1, lw: 0, hw: 0, tw: 0 };
      if (legs.length) { let m = 1e9; legs.forEach((l, i) => { if (p[1] < l.y - 2) return; const j = iy(p[1]), r = l.rows[j] || l.rows[j - 1] || l.rows[j - 2]; const cx = r ? lx((r[0] + r[1]) / 2) : l.x, h = r ? (r[1] - r[0]) * G / 2 : l.half, d = Math.abs(p[0] - cx) - h; if (d < 5 && d < m) { m = d; o.leg = i; o.lw = smooth((p[1] - l.y) / (l.len * .45)); } }); }
      if (!o.lw) { o.hw = 1 - smooth(Math.hypot(p[0] - head.x, p[1] - head.y), hr * .8, hr * 1.9); if (tl) o.tw = smooth(((p[0] - tl.x) * tl.dir) / tl.w) * (1 - o.hw); }
      return o;
    };
    strokes.forEach(q => q.w = q.pts.map(weigh)); const lw = loops.map(o => o.map(weigh));
    // Head, legs and tail as areas of their own, so each can take a colour. Where a part is only bare lines, the lines take it instead.
    const where = w => (w.lw > .3 ? 'legs' : w.tw > .4 ? 'tail' : w.hw > .5 ? 'head' : 'body'), zones = {}; for (const k of ['head', 'legs', 'tail']) zones[k] = { m: new Uint8Array(gw * gh), n: 0, ink: 0 };
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const c = j * gw + i; if (!M[c]) continue; const z = zones[where(weigh([lx(i), ly(j)]))]; if (z) { z.m[c] = 1; z.n++; z.ink += ink[c]; } }
    const parts = {}; for (const k in zones) { const z = zones[k]; if (!z.n) continue; const l = edge2(z.m, 8); parts[k] = { bare: z.n < z.ink * 1.6, loops: l, lw: l.map(o => o.map(weigh)) }; }
    strokes.forEach(q => { q.part = q.w.map(where); });
    eyes.forEach(e => e.ids.forEach(i => { strokes[i].eye = e; }));
    const solid = filled > inked * 1.5;
    let addEyes = null;
    if (!eyes.length) { const r = clamp(Math.min(W, H) * .085, 3.6, 6.4), c = iy(head.y) * gw + ix(head.x), y = solid && M[c] ? Math.max(head.y - 1, -H + r) : head.y; addEyes = { x: clamp(head.x + native * r * .5, -W / 2 + r, W / 2 - r), y, r, gap: r * 1.35, w: weigh([head.x, y]) }; }
    if (put) { const r = clamp(Math.min(W, H) * .085, 3.6, 6.4); addEyes = { x: head.x, y: head.y, r, gap: put.length > 1 ? Math.max(Math.abs(put[0][0] - put[1][0]) / 2, r * 1.1) : 0, one: put.length < 2, w: weigh([head.x, head.y]) }; }
    const gait = legs.length ? 'walk' : W > H * 2.1 ? 'slither' : 'hop';
    return { at: { s, mx, y: Y1 }, top: -H, strokes, W, H, legs, eyes, addEyes, head, native, tail: tl, loops, lw, parts, gait, solid };
  }

  const count = r => ({ legs: r.legs.length, eyes: r.addEyes ? (r.addEyes.one ? 1 : 2) : r.eyes.length, given: !!r.addEyes, tail: !!r.tail });

  const T = () => gsap.timeline({ defaults: { overwrite: 'auto' } });
  Pets.SPECIES.yours = {
    name: 'Your drawing', article: '', spot: '#ff7f50', size: 1, breath: 2.8, stride: 52, wide: 34, high: 92, print: 'dot',
    try: ['It stretches with the page and pulls itself back together.', 'It squashes, springs up and shakes itself.', 'It looks around, doodles something, then finds a ledge to sleep on.'],
    init(p) { p.rig = null; p.gait = 'hop'; },
    move(p, dt) {
      const g = p.gait; p.hv = Ink.damp(p.hv || 0, g === 'float' ? 1 : 0, 5, dt);
      if (g === 'hop') return Pets.hopper(p, dt, { load: .09, dur: .34, high: 40, far: 120, near: 18, wait: .1, land: 5 });
      p.vz = p.up = 0; p.z = p.hv * (16 + Math.sin(p.t * 2.2) * 6) * (1 - p.q.loaf);
      Pets.steer(p, dt, g === 'float' ? { max: 420, k: 2.2, acc: 2.2 } : g === 'slither' ? { max: 420, k: 2.8, acc: 5 } : { max: 520, k: 3.4, acc: 5 });
    },
    tick(p, dt) { p.lag = Ink.damp(p.lag || 0, 0, 1, dt); p.lagv = (p.lagv || 0) + ((clamp(p.vx / p.S / 520, -1, 1) - p.lag) * 120 - (p.lagv || 0) * 9) * dt; p.lag += p.lagv * dt; },
    click: (p, q) => T().add(() => p.kick(7)).to(q, { crouch: 1, duration: .1 }).to(q, { crouch: 0, z: 44, duration: .2, ease: 'power2.out' }).to(q, { rot: .22, duration: .08, repeat: 3, yoyo: true }, '<').to(q, { z: 0, rot: 0, duration: .18, ease: 'power2.in' }).add(() => p.kick(8)),
    drag: (p, q) => T().to(q, { crouch: .6, duration: .14 }).to(q, { rot: .08, tilt: .2, duration: .12, repeat: 80, yoyo: true }),
    shake: (p, q) => T().to(q, { rot: .26, duration: .07, repeat: 13, yoyo: true, ease: 'sine.inOut' }).to(q, { rot: 0, duration: .4, ease: 'elastic.out(1,.4)' }).add(() => p.kick(6)),
    say: ['Its lines stretch toward what you hold.', 'It wobbles until the lines settle.'],
    idle: [
      (p, q) => T().to(q, { tilt: .4, duration: .35, ease: 'back.out(2)' }).to(q, { tilt: -.3, duration: .45, ease: 'back.out(2)' }, '+=.6').to(q, { tilt: 0, duration: .3 }, '+=.6').add(() => p.kick(-5)).to(q, { act: 1, duration: .3, yoyo: true, repeat: 3 }),
      (p, q) => { if (p.w.doodle) p.w.doodle(p.x + p.dir * 58 * p.S, p.y - 4 * p.S); return T().to(q, { rot: .12, tilt: .3, duration: .25 }).to(q, { rot: .2, duration: .14, yoyo: true, repeat: 9 }).to(q, { rot: 0, tilt: 0, duration: .3 }).to(q, { act: 0, duration: 1.5 }); },
    ],
    dream: c => { line(c, [[-15, 3], [-8, -7], [-3, 5], [3, -7], [8, 5], [15, -4]], 2.4); },
    draw(p, c, f, q, t) {
      const r = p.rig; if (!r) return; const sk = p.skin || {}, dye = sk.line || INK, code = kit.coded, coat = Looks.COLORS[(p.look || {}).coat] || PAPER, body = kit.ownOf('body') || coat, fat = sk.lw === undefined ? 1 : lerp(.45, 1, Math.min(1, sk.lw)) * Math.max(1, sk.lw);
      let F = f * r.native; if (Math.abs(F) < .14) F = .14 * (Math.sign(F) || 1);
      const go = p.go, walk = p.gait === 'walk', ph = p.phase, lagX = (p.lag || 0) * 13 * p.dir * (f < 0 ? -1 : 1), slith = p.gait === 'slither', fl = p.hv || 0;
      const roll = walk && !r.legs.length ? Math.sin(ph * TAU) * .13 * go : 0, breathe = 1 + p.br * .012 + q.act * .05;
      const st = p.gait === 'hop' ? clamp(Math.abs(p.vz || 0) / 1500, 0, .16) - (p.pre || 0) * .22 : 0;
      const sy = breathe * (1 + st) * (1 - q.crouch * .24) * (1 - q.loaf * .42), sx = (1 - st * .6) * (1 + q.crouch * .13) * (1 + q.loaf * .12);
      const bob = walk ? -Math.abs(Math.sin(ph * TAU)) * 3.6 * go : 0, wag = Math.sin(t * (6 + go * 7)) * (.2 + .22 * go) * (1 - q.sleep) - p.wind * .8;
      const htilt = q.tilt + p.ear * .16 + q.sleep * .16 + Math.sin(ph * TAU * 2 + .8) * .05 * go;
      c.rotate(roll);
      const rot = (x, y, cx, cy, a) => { const C = Math.cos(a), S = Math.sin(a), u = x - cx, v = y - cy; return [cx + u * C - v * S, cy + u * S + v * C]; };
      const D = (x, y, w) => {
        const depth = clamp(-y / r.H);
        if (w.lw) { const l = r.legs[w.leg], a = ph + l.ph; let g = 0, lift = 0; if (walk) { g = Math.sin(a * TAU) * .5 * go; lift = Math.max(0, Math.cos(a * TAU)) * 9 * go; } else if (p.up) g = (l.x < 0 ? .5 : -.5) * p.up; else if (fl) g = Math.sin(t * 3 + l.ph * 5) * .22 * fl; g += (l.x < 0 ? .4 : -.4) * p.air; const v = rot(x, y, l.x, l.y, -g * w.lw * r.native); x = v[0]; y = v[1] - lift * w.lw; }
        if (w.hw) { const v = rot(x, y, r.head.x, r.head.y + r.H * .16, htilt * w.hw * r.native); x = v[0]; y = v[1] + bob * -.5 * w.hw + q.sleep * 6 * w.hw; }
        if (w.tw) { const v = rot(x, y, r.tail.x, r.tail.y, wag * w.tw * r.tail.dir); x = v[0]; y = v[1]; }
        if (slith) { const u = x / r.W; y -= (Math.sin(u * 7 * r.native + ph * TAU * 1.4) + 1) * (6 * go + 1); x += Math.cos(u * 7 * r.native + ph * TAU * 1.4) * 3 * go; }
        if (fl) x += Math.sin(depth * 5 + t * 3.4) * 5 * (1 - depth) * fl;
        y = y * sy + bob * (w.lw ? 1 - w.lw : 1); x = x * sx * F;
        return [x - lagX * Math.pow(depth, 1.4) + Math.sin(t * 1.7 + depth * 2) * .8, y];
      };
      const area = (loops, lw, k) => { c.fillStyle = k; c.beginPath(); loops.forEach((o, n) => { o.forEach((v, i) => { const a = D(v[0], v[1], lw[n][i]); i ? c.lineTo(a[0], a[1]) : c.moveTo(a[0], a[1]); }); c.closePath(); }); c.fill(); }, glow = p.glowk > 0 && p.glow, lit = (k, h) => (glow === k ? Looks.mix(h, Looks.dark(h) ? PAPER : INK, p.glowk * .5) : h);
      area(r.loops, r.lw, code() || lit('body', body));
      for (const k in r.parts) { const z = r.parts[k]; kit.on(k); const h = code() || (z.bare ? null : kit.ownOf(k) || (glow || body !== coat ? coat : null)); if (h) area(z.loops, z.lw, code() || lit(k, h)); } kit.on('body');
      const dyes = {}; for (const k of ['body', 'head', 'legs', 'tail']) { kit.on(k); const z = r.parts[k], bare = k === 'body' ? !r.solid : z && z.bare; dyes[k] = code() || (bare ? lit(k, kit.ownOf(k) || dye) : dye); } kit.on('body'); const mixed = new Set(Object.values(dyes)).size > 1;
      const shut = Math.max(p.blink, 0);
      r.strokes.forEach((s, k) => {
        const e = s.eye, pts = s.pts.map((v, i) => { let x = v[0], y = v[1]; if (e) { y = e.y + (y - e.y) * (1 - .85 * shut) + p.ly * 1.6; x += p.lx * 2 * Math.sign(F); } const a = D(x, y, s.w[i]); return [a[0], a[1], (e && shut > .5 ? Math.min(v[2], 1.7) : v[2]) * fat]; });
        const T = thin(pts); if (!mixed) { shape(c, [T], dyes.body, { lw: 0 }); return; }
        for (let a = 0; a < T.length - 1;) { let b = a + 1; while (b < T.length - 1 && s.part[b] === s.part[a]) b++; shape(c, [T.slice(a, b + 1)], e && !code() ? dye : dyes[s.part[a]], { lw: 0 }); a = b; }
      });
      kit.on('head'); if (r.addEyes && !code()) { const e = r.addEyes; (e.one ? [0] : [-1, 1]).forEach(s2 => { const a = D(e.x, e.y, e.w); a[0] += s2 * e.gap; if (p.blink > .55) { dot(c, a[0], a[1], e.r, PAPER, e.r * .6); } Pets.eye(c, p, a[0], a[1], e.r, { rim: 1.5 }); }); }
      if (p.look && p.look.wear || p.mode || p.dizzy || p.vol || q.blep || q.stack) { const h = D(r.head.x, r.head.y, { lw: 0, hw: 1, tw: 0 }), k = clamp(Math.min(r.W, r.H) / 74, .55, 1.15); c.save(); c.translate(h[0], h[1]); c.scale(k, k); Pets.wear(c, p, F, { x: 0, y: 0, d: r.addEyes ? Math.max(r.addEyes.gap, 6) : 9, r: 5, top: -17, w: 14, neck: 19 }); c.restore(); } kit.on('body');
    },
  };
  // hand wobble: same line, redrawn a hair differently
  const thin = pts => pts.map((v, i) => [v[0] + Math.sin(i * 1.3 + Ink.boil * 2.1) * .35, v[1] + Math.cos(i * 1.7 + Ink.boil * 1.7) * .35, v[2] * (.92 + .16 * Math.sin(i * .5 + Ink.boil * 1.9))]);

  // Ready doodles for people who cannot or would rather not draw. Coordinates on a 400 x 300 sheet.
  const arc = (x, y, rx, ry, a = 0, b = TAU, n = 30, wob = 0) => Array.from({ length: n + 1 }, (_, i) => { const u = lerp(a, b, i / n); return [x + Math.cos(u) * rx * (1 + wob * Math.sin(u * 7)), y + Math.sin(u) * ry * (1 + wob * Math.cos(u * 5))]; });
  const seg = (...p) => Ink.spline(p, 8);
  const ink = a => a.map(p => ({ pts: p.map(v => [v[0], v[1], 7]) }));
  const samples = [
    ink([arc(190, 140, 82, 48, 0, TAU, 60, .09), arc(292, 112, 27, 24), seg([283, 92], [274, 74], [291, 88]), arc(300, 107, 3, 3, 0, TAU, 8), seg([140, 180], [138, 232]), seg([165, 186], [164, 234]), seg([222, 186], [222, 234]), seg([246, 178], [248, 232]), seg([109, 130], [92, 118], [84, 128])]),
    ink([seg([60, 214], [92, 196], [128, 214], [168, 196], [208, 212], [250, 194], [286, 196], [312, 178]), arc(326, 170, 20, 15), arc(331, 166, 2.5, 2.5, 0, TAU, 8), seg([345, 173], [362, 172], [370, 166])]),
    ink([seg([150, 190], [130, 130], [168, 78], [228, 78], [262, 130], [244, 196], [150, 190]), arc(182, 116, 11, 12), arc(222, 116, 11, 12), arc(184, 118, 3, 3, 0, TAU, 8), arc(224, 118, 3, 3, 0, TAU, 8), seg([194, 136], [204, 148], [212, 136]), seg([178, 194], [176, 236], [164, 238]), seg([220, 197], [222, 236], [234, 238]), seg([138, 140], [104, 122], [92, 146]), seg([258, 136], [292, 114], [306, 138])]),
  ];
  root.Drawn = { analyse, count, samples };
})(globalThis);
