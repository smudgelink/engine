/* Four toys, for the page and for the desktop: a paper ball you can pick up and throw, a firefly that circles your pointer,
   a thread that hangs from it, and an inkpot on a stool that no animal can leave alone.
   They only suggest a place for the animal to go; how it walks, leaps and swats is its own. */
(function (root) {
  const { clamp, lerp, damp, hash, shape, line, dot, INK, PAPER, TAU } = Ink;
  let kind = 'none', ball = null, fly = null, yarn = null, pot = null, turn = 0; const KINDS = ['ball', 'firefly', 'thread', 'pot'];
  const next = () => hash(++turn * 5.77);

  function set(k, W, floor) {
    if (pot) pot.floor = floor; if (k === kind) return; kind = k; ball = fly = yarn = pot = null;
    if (k === 'ball') ball = { x: clamp(W.px + 90, 60, W.W - 60), y: -30, vx: 60, vy: 0, a: 0, r: 17, held: false, hot: 9, fun: 4, wait: 0, hit: null, still: false };
    if (k === 'firefly') fly = { x: clamp(W.px + 60, 20, W.W - 20), y: clamp(W.py - 60, 20, floor), vx: 0, vy: 0, t: 0, lit: 1, wait: 1.5, away: 0 };
    if (k === 'thread') yarn = { n: Array.from({ length: 15 }, (_, i) => ({ x: W.px, y: W.py + i * 9, a: W.px, b: W.py + i * 9 })), wait: 1, fun: 1, still: 0 };
    if (k === 'pot') place(W, floor);
  }
  function place(W, floor) { const s = W.px > W.W / 2 ? -1 : 1, x = clamp(W.px + s * (190 + next() * 160), 70, W.W - 70); pot = { x, floor, y: floor, vx: 0, vy: 0, a: 0, stool: x, up: 0, state: 'on', t: 0, look: 0 }; }
  // The hand closes on the ball. Opening it is the pointer's button going up.
  function grab() { if (ball) { ball.held = true; ball.still = false; ball.fun = 5; ball.hot = 10; ball.hit = null; } }

  function stepBall(dt, W, pet, floor, down) {
    const b = ball, r = b.r;
    if (b.held) {
      if (!down) { b.held = false; b.vx = clamp(W.vx, -2100, 2100); b.vy = clamp(W.vy, -1900, 1500); }
      else { b.a += (W.px - b.x) * .03; b.x = W.px; b.y = W.py; b.hot = 10; return; }
    }
    if (!b.still) {
      b.vy += 2300 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.vx * dt / r;
      if (b.y > floor - r) { b.y = floor - r; b.vy = b.vy > 130 ? -b.vy * .5 : 0; b.vx *= Math.exp(-(b.vy ? 3 : 2.1) * dt * (b.vy ? 6 : 1)); }
      if (b.x < r || b.x > W.W - r) { b.x = clamp(b.x, r, W.W - r); b.vx *= -.6; }
      if (!b.vy && Math.abs(b.vx) < 9 && b.y >= floor - r - .5) { b.vx = 0; b.still = true; }
    }
    b.hot = Math.max(0, b.hot - dt); b.wait -= dt;
    // The swat lands a moment after the animal starts it.
    if (b.hit && (b.hit.t -= dt) <= 0) { b.vx = b.hit.vx; b.vy = b.hit.vy; b.still = false; b.hit = null; b.hot = 6; }
    if (pet && b.hot > 0 && b.fun > 0 && b.wait <= 0 && !b.hit && b.y > floor - 90) {
      const s = pet.S * pet.u, near = Math.abs(b.x - pet.x) < (pet.k.wide + 34) * s && Math.abs(b.y - pet.y) < 80 * s;
      if (near && Math.abs(b.vx) < 260) { const way = Math.sign(b.x - pet.x) || pet.dir, k = next(); pet.dir = way; pet.click(b.x, b.y); b.hit = { t: .2, vx: way * (360 + k * 420), vy: -(260 + next() * 320) }; if (b.x < 120) b.hit.vx = Math.abs(b.hit.vx); if (b.x > W.W - 120) b.hit.vx = -Math.abs(b.hit.vx); b.wait = 1.1 + k * .7; b.fun--; if (!b.fun) b.hot = 2; }
    }
  }

  function stepFly(dt, W, pet, floor, idle) {
    const f = fly; f.t += dt; f.wait -= dt; f.away = Math.max(0, f.away - dt);
    // It wanders round the pointer on two uneven circles, and settles with its light out when nothing has moved for a while.
    const rest = idle > 8, a = f.t * 1.1 + Math.sin(f.t * .37) * 2, R = f.away ? 230 : 105 + Math.sin(f.t * .61) * 45;
    const tx = clamp(W.px + Math.cos(a) * R, 24, W.W - 24), ty = clamp(W.py + Math.sin(a * 1.3) * R * .6 - 20, 24, floor - 14), max = f.away ? 900 : 430;
    const dx = tx - f.x, dy = (rest ? floor - 8 : ty) - f.y, d = Math.hypot(dx, dy) || 1, v = Math.min(max, d * 3.2);
    f.vx = damp(f.vx, rest ? 0 : dx / d * v, 4.5, dt); f.vy = damp(f.vy, dy / d * v, 4.5, dt); f.x += f.vx * dt; f.y += f.vy * dt;
    f.lit = damp(f.lit, rest ? 0 : .72 + .28 * Math.sin(f.t * 2.3 + Math.sin(f.t * .9) * 2), 5, dt);
    if (pet && !rest && f.wait <= 0) { const s = pet.S * pet.u, near = Math.hypot(f.x - pet.x, f.y - (pet.y - 30 * s)); if (near < 105 * s) { pet.dir = Math.sign(f.x - pet.x) || pet.dir; pet.click(f.x, f.y); f.away = 1.3; f.wait = 2.6 + next() * 2.4; } }
  }

  // A thread tied to the pointer: heavy at the end, so it swings, and gets pulled when it is caught.
  function stepYarn(dt, W, pet, floor, idle) {
    const y = yarn, N = y.n, L = 9; y.wait -= dt; const h = Math.min(.033, dt) / .016; N[0].x = W.px; N[0].y = W.py + 6;
    for (let i = 1; i < N.length; i++) { const m = N[i], vx = (m.x - m.a) * .965, vy = (m.y - m.b) * .965; m.a = m.x; m.b = m.y; m.x += vx * h; m.y += vy * h + .62 * h * h; }
    for (let r = 0; r < 7; r++) for (let i = 1; i < N.length; i++) { const a = N[i - 1], b = N[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01, e = (d - L) / d; if (i === 1) { b.x -= dx * e; b.y -= dy * e; } else { a.x += dx * e * .5; a.y += dy * e * .5; b.x -= dx * e * .5; b.y -= dy * e * .5; } if (b.y > floor - 4) { b.y = floor - 4; b.x = lerp(b.x, b.a, .4); } }
    const e = N[N.length - 1], v = Math.hypot(e.x - e.a, e.y - e.b) / dt; y.still = v < 14 ? y.still + dt : 0;
    if (pet && y.wait <= 0 && idle < 9) { const s = pet.S * pet.u; if (Math.hypot(e.x - pet.x, e.y - (pet.y - 26 * s)) < 88 * s) { pet.dir = Math.sign(e.x - pet.x) || pet.dir; pet.click(e.x, e.y); e.a = e.x - pet.dir * 9; e.b = e.y + 7; y.wait = 1.3 + next() * 1.8; return true; } }
    return false;
  }
  // It looks at the pot, it looks at you, and then the pot is on the floor. A little later there is a new one.
  function stepPot(dt, W, pet, floor) {
    const o = pot; o.t += dt; o.up = damp(o.up, o.state === 'gone' ? 0 : 1, 7, dt);
    if (o.state === 'on') { o.y = floor - 46 * o.up - 9; const s = pet ? pet.S * pet.u : 1; if (pet && o.t > 1.2 && Math.abs(pet.x - o.x) < (pet.k.wide + 44) * s && Math.abs(pet.y - floor) < 60 && Math.abs(pet.vx) < 60) { o.look += dt; if (o.look > .1 && !o.told) { o.told = true; pet.dir = Math.sign(o.x - pet.x) || pet.dir; if (pet.perform) pet.perform('swat'); } if (o.look > 1.95) { const d = Math.sign(o.x - pet.x) || 1; o.vx = d * 120; o.vy = -120; o.state = 'fall'; } } }
    else if (o.state === 'fall') { o.vy += 1500 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.a += dt * 6 * Math.sign(o.vx); if (o.y > floor - 7) { o.y = floor - 7; o.state = 'spilt'; o.t = 0; o.a = Math.sign(o.vx) * 1.5; return true; } }
    else if (o.state === 'spilt' && o.t > 5) { o.state = 'gone'; o.t = 0; } else if (o.state === 'gone' && o.t > 1.6) place(W, floor);
    return false;
  }

  // Answers true at the moment the animal hits the ball.
  function step(dt, W, pet, floor, down, idle) { const was = ball && ball.hit; if (ball) stepBall(dt, W, pet, floor, down); if (fly) stepFly(dt, W, pet, floor, idle); if (yarn) return stepYarn(dt, W, pet, floor, idle); if (pot) return stepPot(dt, W, pet, floor); return !!(was && !ball.hit && !ball.held); }
  // Where the animal would like to be because of the toy, or null when the pointer is more interesting.
  function lure(pet, floor) {
    const s = pet.S * pet.u;
    if (ball && !ball.held && ball.hot > 0 && ball.fun > 0) { const side = Math.sign(pet.x - ball.x) || 1; return [ball.x + side * (pet.k.wide + 16) * s, Math.min(ball.y + ball.r, floor)]; }
    if (fly && fly.lit > .3 && !fly.away) { const side = Math.sign(pet.x - fly.x) || 1; return [fly.x + side * (pet.k.wide + 26) * s, Math.min(fly.y + 44 * s, floor)]; }
    if (yarn && yarn.still < 5) { const e = yarn.n[yarn.n.length - 1], side = Math.sign(pet.x - e.x) || 1; return [e.x + side * (pet.k.wide + 12) * s, Math.min(e.y + 40 * s, floor)]; }
    if (pot && pot.state === 'on' && pot.t > .8) { const side = Math.sign(pet.x - pot.x) || 1; return [pot.x + side * (pet.k.wide + 24) * s, floor]; }
    return null;
  }
  const busy = () => !!(ball && (ball.held || !ball.still || ball.hit)) || !!(fly && fly.lit > .06) || !!(yarn && yarn.still < 2) || !!(pot && (pot.state !== 'on' || pot.t < 9));

  function drawBall(c) {
    const b = ball, r = b.r; c.save(); c.translate(b.x, b.y); c.rotate(b.a);
    shape(c, [[[-5, -3, r * .7], [5, -4, r * .66]], [[-4, 5, r * .66], [6, 4, r * .64]]], PAPER, { seed: 4, lw: 2.2 });
    line(c, [[-11, -4], [-3, -9], [2, -2], [10, -6]], 1.5); line(c, [[-9, 7], [-2, 2], [2, -2]], 1.4); line(c, [[-2, 2], [5, 9], [11, 3]], 1.4); line(c, [[2, -2], [8, 1]], 1.2, INK, .5); c.restore();
  }
  const ballBox = () => ({ x: ball.x - 26, y: ball.y - 26, w: 52, h: 52 });
  function drawFly(c) {
    const f = fly, k = f.lit, w = Math.sin(f.t * 46) * (k > .1 ? 1 : 0); c.save(); c.translate(f.x, f.y);
    for (const [r, a] of [[17, .1], [11, .16], [6.5, .34]]) { c.globalAlpha = a * k; dot(c, 0, 0, r, '#ffd44f'); } c.globalAlpha = 1;
    line(c, [[0, -2], [-5, -8 - w * 2], [-8, -4 - w * 3]], 2.2, INK, .3); line(c, [[0, -2], [5, -8 + w * 2], [8, -4 + w * 3]], 2.2, INK, .3);
    dot(c, 0, -1, 2.4, INK, 3); dot(c, 0, 2.6, 2.5, k > .1 ? '#ffe38a' : '#7d6a35', 2.7); c.restore();
  }
  const flyBox = () => ({ x: fly.x - 20, y: fly.y - 20, w: 40, h: 40 });
  function drawYarn(c) { const N = yarn.n, e = N[N.length - 1]; line(c, N.map(m => [m.x, m.y]), 2.6, INK, .95); shape(c, [[[e.x - 3, e.y, 3.4], [e.x + 3, e.y + 1, 3.4]]], '#dc3b34', { lw: 1.8, seed: 3 }); [-1, 0, 1].forEach(k => line(c, [[e.x, e.y + 3], [e.x + k * 4, e.y + 10]], 1.7, '#dc3b34', .5)); }
  function drawPot(c) {
    const o = pot, f = o.floor; if (o.up > .03) { c.save(); c.translate(o.stool, f); c.scale(1, o.up); shape(c, [[[-17, -44, 3], [17, -44, 3]]], PAPER, { lw: 2.2, seed: 6 }); [[-13, -18], [13, 18]].forEach(([a, b]) => line(c, [[a, -41], [b, 0]], 3.2, INK, .8)); line(c, [[-15, -18], [15, -18]], 2, INK, .8); c.restore(); }
    if (o.state === 'gone') return; if (o.state === 'spilt') { const k = 1 - Math.exp(-o.t * 5), d = Math.sign(o.a) || 1; c.save(); c.globalAlpha *= clamp((5 - o.t) * 2); c.translate(o.x + d * 15, f - 2); c.scale(1, .22); dot(c, 0, 0, 25 * k, INK); dot(c, d * 27, 6, 7 * k, INK); dot(c, d * 41, -8, 3.4 * k, INK); c.restore(); }
    c.save(); if (o.state === 'spilt') c.globalAlpha *= clamp((5 - o.t) * 2); c.translate(o.x, o.y); c.scale(Math.min(1, o.up * 1.2), Math.min(1, o.up * 1.2)); c.rotate(o.a); shape(c, [[[-5, 3, 6], [5, 3, 6]], [[-2.5, -6, 3.4], [2.5, -6, 3.4]]], PAPER, { lw: 2, seed: 7 }); if (o.state === 'on') shape(c, [[[-5.5, 4, 3.6], [5.5, 4, 3.6]]], INK, { lw: 0 }); line(c, [[-6, -10], [6, -10]], 3.2, INK, .9); c.restore();
  }
  // Everything but the ball: what it needs to be drawn, and the box it fits in.
  const soft = () => fly || yarn || pot, drawSoft = c => (fly ? drawFly(c) : yarn ? drawYarn(c) : pot ? drawPot(c) : 0);
  function softBox() { if (fly) return flyBox(); if (yarn) { const X = yarn.n.map(m => m.x), Y = yarn.n.map(m => m.y), x = Math.min(...X) - 14, y = Math.min(...Y) - 8; return { x, y, w: Math.max(...X) + 14 - x, h: Math.max(...Y) + 20 - y }; } const l = Math.min(pot.x - 66, pot.stool - 24), r = Math.max(pot.x + 66, pot.stool + 24), t = Math.min(pot.y - 24, pot.floor - 62); return { x: l, y: t, w: r - l, h: pot.floor + 12 - t }; }
  root.Toys = { KINDS, soft, drawSoft, softBox, get pot() { return pot; }, get yarn() { return yarn; }, set, grab, step, lure, busy, drawBall, ballBox, drawFly, flyBox, get ball() { return ball; }, get fly() { return fly; }, get kind() { return kind; } };
})(globalThis);
