/* The pet file: one animal, plain JSON. Studio, server and app read it through this file and nothing else.
   Files come from strangers, so unknown fields are dropped, numbers are limited and sizes are checked first. */
(function (root) {
  // Layout 2 is layout 1 plus colours for single parts and an expression for the eyes. A file says 2 only when it has one of them, so every other file still opens in an older app,
  // and a signature made before parts existed still matches: a body without them is written exactly as before.
  const V = 2, ENGINE = 1, MAX = 256 * 1024, MOVES = ['walk', 'hop', 'slither', 'float'], TUNE = { size: [100, 50, 200], outline: [50, 0, 100], follow: [35, 0, 100], nerve: [60, 0, 100] };
  const int = (v, a, b) => (Number.isFinite(v) ? Math.max(a, Math.min(b, Math.round(v))) : null), obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const word = v => typeof v === 'string' && /^[a-z_]{1,24}$/.test(v), hex = (v, n) => typeof v === 'string' && new RegExp(`^0x[0-9a-fA-F]{${n}}$`).test(v);
  const name = s => (typeof s === 'string' ? [...s.normalize('NFC').replace(/[\p{C}\p{Zl}\p{Zp}<>]/gu, '').replace(/\s+/g, ' ').trim()].slice(0, 24).join('') : '');
  const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const id = () => [...crypto.getRandomValues(new Uint8Array(22))].map(b => B64[b & 63]).join(''); // 132 random bits

  // Strokes: sheet units in tenths, every point stored as the difference from the one before.
  const pack = s => s.map(q => { let a = [0, 0, 0]; return q.pts.flatMap(p => { const v = p.map(x => Math.round(x * 10)), d = v.map((x, i) => x - a[i]); a = v; return d; }); });
  const unpack = s => s.map(f => { const o = []; let a = [0, 0, 0]; for (let i = 0; i + 2 < f.length; i += 3) { a = a.map((x, k) => x + f[i + k]); o.push(a.map(x => x / 10)); } return { pts: o }; });

  function readStrokes(s) {
    if (!Array.isArray(s) || !s.length || s.length > 200) return null; let n = 0; const out = [];
    for (const f of s) {
      if (!Array.isArray(f) || f.length < 3 || f.length % 3 || (n += f.length / 3) > 20000) return null; const a = [0, 0, 0];
      for (let i = 0; i < f.length; i++) { if (!Number.isInteger(f[i])) return null; a[i % 3] += f[i]; if (i % 3 === 2 ? a[2] < 1 || a[2] > 400 : a[i % 3] < -4000 || a[i % 3] > 12000) return null; }
      out.push(f.slice());
    }
    return out;
  }
  const spots = (v, max) => (Array.isArray(v) ? v.slice(0, max).filter(p => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite)).map(p => p.map(x => int(x, -4000, 12000))) : null);

  function readBody(b) {
    b = obj(b); const yours = b.animal === 'yours', made = b.animal === 'made' ? Kinds.clean(b.made, Looks.COLORS) : null; if (!yours && !made && !Looks.ANIMALS.includes(b.animal)) return { error: 'animal' };
    const look = {}, l = obj(b.look); // a well-formed word this version does not know is kept in the file and left off the animal
    for (const k of ['coat', 'marks', 'page', 'size', 'line', 'line_color', 'mood', 'eyes']) if (word(l[k])) look[k] = l[k];
    const own = {}, ps = obj(l.parts); for (const k of Object.keys(ps).sort().slice(0, 16)) if (word(k) && word(ps[k])) own[k] = ps[k]; if (Object.keys(own).length) look.parts = own;
    const wear = (Array.isArray(l.wear) ? l.wear : []).slice(0, 4).map(obj).filter(w => word(w.item)).map(w => (word(w.color) ? { item: w.item, color: w.color } : { item: w.item })); if (wear.length) look.wear = wear;
    const t = obj(b.tune), tune = {}; for (const k in TUNE) { const v = int(t[k], TUNE[k][1], TUNE[k][2]); tune[k] = v === null ? TUNE[k][0] : v; } tune.sound = t.sound === true;
    const body = { name: name(b.name), animal: b.animal, ...(made ? { made } : {}), look, tune };
    if (yours) {
      const s = readStrokes(b.strokes); if (!s) return { error: 'strokes' }; body.gait = MOVES.includes(b.gait) ? b.gait : 'hop'; body.strokes = s;
      const f = obj(b.fixes), x = {}, legs = spots(f.legs, 9), eyes = spots(f.eyes, 2), tail = spots([f.tail], 1); if (legs) x.legs = legs; if (eyes) x.eyes = eyes; if (tail && tail.length) x.tail = tail[0]; if (Object.keys(x).length) body.fixes = x;
    }
    return { body };
  }

  // v0 is what the prototype kept in the browser: { pick, look, drawing }.
  const CONVERT = { 1: o => ({ ...o, v: 2 }), 0: o => { const l = obj(o.look), d = obj(o.drawing), own = o.pick === 'yours', look = { ...l }; delete look.animal; delete look.wear_color; if (typeof l.wear === 'string') look.wear = [{ item: l.wear, color: l.wear_color }];
    return { kind: 'pet', v: 1, engine: 1, id: o.id, body: { name: '', animal: own ? 'yours' : o.pick || l.animal, look, tune: {}, ...(own ? { gait: d.gait, strokes: Array.isArray(d.strokes) ? pack(d.strokes) : null } : {}) } }; } };

  // Returns { file } or { error }: size, broken, newer, animal, strokes.
  function read(src) {
    let o = src; if (typeof src === 'string') { if (src.length > MAX) return { error: 'size' }; try { o = JSON.parse(src); } catch { return { error: 'broken' }; } }
    o = obj(o); if (o.kind !== 'pet' || !Number.isInteger(o.v) || o.v < 0) return { error: 'broken' }; if (o.v > V) return { error: 'newer' };
    try { while (o.v < V) o = CONVERT[o.v](o); } catch { return { error: 'broken' }; }
    const r = readBody(o.body); if (r.error) return r;
    const file = { kind: 'pet', v: r.body.look.parts || r.body.look.eyes ? 2 : 1, engine: ENGINE, id: typeof o.id === 'string' && /^[\w-]{22}$/.test(o.id) ? o.id : id(), body: r.body, parent: typeof o.parent === 'string' && /^[0-9a-f]{64}$/.test(o.parent) ? o.parent : null, marks: [] };
    file.marks = (Array.isArray(o.marks) ? o.marks : []).slice(-200).map(obj).filter(m => /^[\w-]{22}$/.test(m.pet) && /^\d{4}-\d\d-\d\d$/.test(m.day) && typeof m.sig === 'string' && /^[\w-]{20,120}$/.test(m.sig)).map(m => ({ from: name(m.from), pet: m.pet, day: m.day, sig: m.sig }));
    const p = obj(o.proof); if (hex(p.wallet, 40) && hex(p.salt, 64) && hex(p.tx, 64)) file.proof = { wallet: p.wallet.toLowerCase(), salt: p.salt.toLowerCase(), tx: p.tx.toLowerCase() };
    return { file };
  }
  const write = f => { const r = read(f); if (r.error) throw new Error(r.error); return JSON.stringify(r.file); };
  const blank = (animal = 'cat', made) => read({ kind: 'pet', v: V, id: id(), body: { animal, made } }).file;

  // Body look (a list of things to wear) to the flat look the animals are drawn from.
  const look = b => { const w = (b.look.wear || [])[0], l = Looks.trim({ ...b.look, wear: w && w.item, wear_color: w && w.color }); if (b.animal === 'made') return { animal: 'made', made: b.made, ...l }; return b.animal === 'yours' ? (Object.keys(l).length ? l : null) : (Object.keys(l).length ? { animal: b.animal, ...l } : null); };

  const canon = v => (Array.isArray(v) ? '[' + v.map(canon).join() + ']' : v && typeof v === 'object' ? '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join() + '}' : JSON.stringify(v));
  // SHA-256 in plain script: the browser's own version is missing on http addresses, such as a preview on the local network.
  function sha256(text) {
    const m = new TextEncoder().encode(text), K = [], H = [], frac = x => ((x - Math.floor(x)) * 4294967296) | 0; for (let n = 2; K.length < 64; n++) { let p = true; for (let i = 2; i * i <= n; i++) if (n % i === 0) { p = false; break; } if (p) { if (H.length < 8) H.push(frac(n ** .5)); K.push(frac(n ** (1 / 3))); } }
    const len = ((m.length + 72) >> 6) << 6, b = new Uint8Array(len), dv = new DataView(b.buffer), w = new Int32Array(64), rr = (x, n) => (x >>> n) | (x << (32 - n)); b.set(m); b[m.length] = 128; dv.setUint32(len - 8, Math.floor(m.length / 536870912)); dv.setUint32(len - 4, m.length << 3);
    for (let o = 0; o < len; o += 64) {
      for (let i = 0; i < 64; i++) w[i] = i < 16 ? dv.getInt32(o + i * 4) : (w[i - 16] + (rr(w[i - 15], 7) ^ rr(w[i - 15], 18) ^ (w[i - 15] >>> 3)) + w[i - 7] + (rr(w[i - 2], 17) ^ rr(w[i - 2], 19) ^ (w[i - 2] >>> 10))) | 0;
      let [A, B, C, D, E, F, G, I] = H; for (let i = 0; i < 64; i++) { const t = (I + (rr(E, 6) ^ rr(E, 11) ^ rr(E, 25)) + ((E & F) ^ (~E & G)) + K[i] + w[i]) | 0, u = ((rr(A, 2) ^ rr(A, 13) ^ rr(A, 22)) + ((A & B) ^ (A & C) ^ (B & C))) | 0; I = G; G = F; F = E; E = (D + t) | 0; D = C; C = B; B = A; A = (t + u) | 0; }
      [A, B, C, D, E, F, G, I].forEach((v, i) => { H[i] = (H[i] + v) | 0; });
    }
    return H.map(v => (v >>> 0).toString(16).padStart(8, '0')).join('');
  }
  const fingerprint = body => sha256(canon(body));
  root.PetFile = { V, MAX, MOVES, TUNE, id, name, pack, unpack, read, write, blank, look, canon, sha256, fingerprint };
})(globalThis);
