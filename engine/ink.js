/* Ink engine: every animal, mark and shelf line is painted by these few functions. */
(function (root) {
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const smooth = (v, a = 0, b = 1) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));

  const Ink = { TAU, clamp, lerp, smooth, hash, damp, INK: '#17130f', PAPER: '#fffdf8', boil: 0, rest: 0 };

  // The brushed edge is redrawn now and then, never on a beat. still: 0 while something walks, 1 while it rests.
  let hold = 0, turn = 0;
  Ink.simmer = (dt, still = 0) => {
    if ((hold -= dt) > 0) return;
    turn = (turn + 1) % 9973; const r = hash(turn * 1.7);
    hold = lerp(.11 + r * .08, .6 + r * 1.3, still);
    Ink.boil = (Ink.boil + 1 + Math.floor(hash(turn * 3.1) * 2)) % 4;
  };

  // Catmull-Rom through points of any dimension ([x, y, radius]).
  Ink.spline = (p, n = 5) => {
    if (p.length < 2) return p.slice();
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        out.push(b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    out.push(p[p.length - 1].slice());
    return out;
  };

  // Adds a variable-radius tube to the current path. All pieces wind the same way.
  function trace(c, s, grow) {
    for (let i = 0; i < s.length; i++) {
      const r = Math.max(.1, s[i][2] + grow(i));
      c.moveTo(s[i][0] + r, s[i][1]);
      c.arc(s[i][0], s[i][1], r, 0, TAU);
      if (!i) continue;
      const a = s[i - 1], b = s[i], ra = Math.max(.1, a[2] + grow(i - 1));
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
      if (l < .01) continue;
      const nx = -dy / l, ny = dx / l;
      c.moveTo(a[0] - nx * ra, a[1] - ny * ra);
      c.lineTo(b[0] - nx * r, b[1] - ny * r);
      c.lineTo(b[0] + nx * r, b[1] + ny * r);
      c.lineTo(a[0] + nx * ra, a[1] + ny * ra);
      c.closePath();
    }
  }

  // A group of tubes sharing one brushed outline, so limbs melt into the body. fill and line may be lists, one colour per tube.
  Ink.shape = (c, tubes, fill, { line = Ink.INK, lw = 2.5, seed = 1 } = {}) => {
    const S = tubes.map(t => Ink.spline(t));
    const each = Array.isArray(fill), wob = (s, k) => trace(c, s, i => lw * (.82 + .42 * (1 - .7 * Ink.rest) * Math.sin(i * .62 + seed * 3.1 + k * 1.9 + Ink.boil * 2.3)));
    if (each) {
      if (lw) S.forEach((s, k) => { c.fillStyle = line[k]; c.beginPath(); wob(s, k); c.fill(); });
      S.forEach((s, k) => { c.fillStyle = fill[k]; c.beginPath(); trace(c, s, () => 0); c.fill(); }); return;
    }
    if (lw) {
      c.fillStyle = line; c.beginPath();
      S.forEach(wob);
      c.fill();
    }
    c.fillStyle = fill; c.beginPath();
    S.forEach(s => trace(c, s, () => 0));
    c.fill();
  };

  // One tapered brush line.
  Ink.line = (c, pts, w = 2, col = Ink.INK, taper = .3) => {
    const s = Ink.spline(pts.map(p => [p[0], p[1]]));
    const n = s.length - 1 || 1;
    c.fillStyle = col; c.beginPath();
    trace(c, s.map((p, i) => [p[0], p[1], w / 2 * (taper + (1 - taper) * Math.sin(Math.PI * clamp(i / n, .04, .96)))]), () => 0);
    c.fill();
  };

  Ink.dot = (c, x, y, r, col = Ink.INK, ry = r) => {
    c.fillStyle = col; c.beginPath(); c.ellipse(x, y, Math.max(.1, r), Math.max(.1, ry), 0, 0, TAU); c.fill();
  };

  // Two-bone limb. Returns the knee.
  Ink.knee = (a, b, l1, l2, bend) => {
    let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || .01;
    const D = Math.min(d, l1 + l2 - .1), k = (l1 * l1 - l2 * l2 + D * D) / (2 * D);
    const h = Math.sqrt(Math.max(0, l1 * l1 - k * k));
    dx /= d; dy /= d;
    return [a[0] + dx * k - dy * h * bend, a[1] + dy * k + dx * h * bend];
  };

  // Foot path: planted for `duty`, then swings. Amplitude `go` fades it out at rest.
  Ink.foot = (ph, duty, stride, lift, go) => {
    ph = ((ph % 1) + 1) % 1;
    if (ph < duty) return [stride * (.5 - ph / duty) * go, 0];
    const s = (ph - duty) / (1 - duty);
    return [stride * (-.5 + smooth(s)) * go, -lift * Math.sin(Math.PI * s) * go];
  };

  root.Ink = Ink;
})(globalThis);
