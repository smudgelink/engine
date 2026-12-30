/* Turns a picture into brush strokes: find the dark lines, thin them to one pixel, walk along them.
   Takes plain pixels, so it runs without a page. The picture itself is never kept or sent. */
(function (root) {
  const W = 220; // working width; strokes come out on the 400-unit sheet
  function trace(px, w, h) { // px: RGBA bytes
    const n = w * h, g = new Float32Array(n); for (let i = 0; i < n; i++) { const a = px[i * 4 + 3] / 255; g[i] = (px[i * 4] * .3 + px[i * 4 + 1] * .59 + px[i * 4 + 2] * .11) * a + 255 * (1 - a); }
    // a pixel is ink when it is clearly darker than its neighbourhood, which copes with shadows on photographed paper
    const I = new Float64Array((w + 1) * (h + 1)); for (let y = 0; y < h; y++) { let r = 0; for (let x = 0; x < w; x++) { r += g[y * w + x]; I[(y + 1) * (w + 1) + x + 1] = I[y * (w + 1) + x + 1] + r; } }
    const R = Math.max(6, w >> 4), b = new Uint8Array(n); let sum = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const x0 = Math.max(0, x - R), x1 = Math.min(w, x + R + 1), y0 = Math.max(0, y - R), y1 = Math.min(h, y + R + 1), m = (I[y1 * (w + 1) + x1] - I[y0 * (w + 1) + x1] - I[y1 * (w + 1) + x0] + I[y0 * (w + 1) + x0]) / ((x1 - x0) * (y1 - y0)); if (x > 1 && y > 1 && x < w - 2 && y < h - 2 && g[y * w + x] < m - 14) { b[y * w + x] = 1; sum++; } }
    if (sum < 24) return null;
    const N = i => [b[i - w], b[i - w + 1], b[i + 1], b[i + w + 1], b[i + w], b[i + w - 1], b[i - 1], b[i - w - 1]], width = Math.max(2.4, Math.min(6, 400 / w * 1.8));
    for (let go = true, k = 0; go && k < 60; k++) { go = false; for (const s of [0, 1]) { const off = []; for (let i = w + 1; i < n - w - 1; i++) if (b[i]) { const p = N(i), c = p.reduce((a, v) => a + v, 0); if (c < 2 || c > 6) continue; let t = 0; for (let j = 0; j < 8; j++) if (!p[j] && p[(j + 1) % 8]) t++; if (t !== 1) continue; if (s ? p[0] * p[2] * p[6] || p[0] * p[4] * p[6] : p[0] * p[2] * p[4] || p[2] * p[4] * p[6]) continue; off.push(i); } off.forEach(i => { b[i] = 0; }); if (off.length) go = true; } }
    const D = [-w, 1, w, -1, -w + 1, w + 1, w - 1, -w - 1], deg = i => D.reduce((a, d) => a + b[i + d], 0), out = [], walk = i => { const l = [i]; b[i] = 0; for (;;) { const last = l[l.length - 1], pr = l[Math.max(0, l.length - 5)], vx = last % w - pr % w, vy = (last / w | 0) - (pr / w | 0); let best = -1, bs = -9; for (const d of D) { const j = last + d; if (!b[j]) continue; const s = (j % w - last % w) * vx + ((j / w | 0) - (last / w | 0)) * vy; if (s > bs) { bs = s; best = j; } } if (best < 0) break; b[best] = 0; l.push(best); } return l; };
    const ends = []; for (let i = w; i < n - w; i++) if (b[i] && deg(i) === 1) ends.push(i); for (const i of ends) if (b[i]) out.push(walk(i)); for (let i = w; i < n - w; i++) if (b[i]) out.push(walk(i));
    const lines = out.filter(l => l.length > 3).sort((a, c) => c.length - a.length).slice(0, 120); if (!lines.length) return null;
    const all = lines.flat(), xs = all.map(i => i % w), ys = all.map(i => i / w | 0), min = a => a.reduce((p, v) => Math.min(p, v), 1e9), max = a => a.reduce((p, v) => Math.max(p, v), -1), X = min(xs), Y = min(ys), k = Math.min(300 / Math.max(8, max(xs) - X), 220 / Math.max(8, max(ys) - Y)), ox = 200 - (max(xs) - X) * k / 2, oy = 150 - (max(ys) - Y) * k / 2;
    return lines.map(l => ({ pts: l.filter((_, i) => i % 3 === 0 || i === l.length - 1).map(i => [(i % w - X) * k + ox, ((i / w | 0) - Y) * k + oy, width * 1.5]) }));
  }
  root.Trace = { trace, W };
})(globalThis);
