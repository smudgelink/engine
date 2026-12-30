/* What an animal can look like. The page draws from these lists and the server accepts nothing outside them. */
(function (root) {
  const COLORS = {
    black: '#17130f', charcoal: '#47423d', grey: '#9b958d', silver: '#d3cec6', white: '#fffdf8', cream: '#f8e8c8', beige: '#dcc39f', tan: '#c49a72',
    brown: '#865432', chocolate: '#4f2f20', ginger: '#e98a3c', orange: '#ff8a2b', peach: '#ffb896', gold: '#e0ab2f', yellow: '#ffd84a', lime: '#b4dc4c',
    green: '#4fae5c', mint: '#a9e6bd', olive: '#8c8b41', teal: '#218f8b', turquoise: '#55cdd3', sky: '#8ecdf7', blue: '#3f7fe0', navy: '#22345f',
    lavender: '#c3aef7', purple: '#8155c8', pink: '#f9a3c3', rose: '#e6638c', red: '#dc3b34', maroon: '#7c2430',
  };
  const ANIMALS = ['cat', 'dog', 'mouse', 'rabbit', 'duck', 'frog', 'capybara', 'spider'];
  const SIZES = { tiny: .62, small: .8, big: 1.3, huge: 1.6 };
  const LINES = { none: 0, thin: .5, bold: 1.9 };
  // v: speed, gap: distance kept from the pointer, idle: how soon it settles, lid: how far the eyes close
  const MOODS = {
    calm: { v: .75, gap: 1, idle: 1, lid: 0 }, playful: { v: 1.4, gap: .8, idle: .7, lid: 0 }, shy: { v: 1.1, gap: 2.6, idle: .8, lid: 0 },
    clingy: { v: 1.3, gap: .45, idle: .8, lid: 0 }, sleepy: { v: .6, gap: 1.1, idle: 2.6, lid: .34 }, grumpy: { v: .85, gap: 1.6, idle: 1.2, lid: .28 },
  };
  // Parts that can have a colour of their own. Not every animal has every part.
  const PARTS = ['body', 'head', 'ears', 'legs', 'tail', 'wings', 'top', 'beak', 'shell'];
  const WEAR = ['scarf', 'bow', 'hat', 'crown', 'glasses', 'flower', 'collar'];

  // An expression that stays on the face, whatever the mood.
  const EYES = ['squint', 'wide', 'shut'];

  const has = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
  const FIELDS = { animal: v => ANIMALS.includes(v), coat: v => has(COLORS, v), marks: v => has(COLORS, v), page: v => has(COLORS, v), size: v => has(SIZES, v), line: v => has(LINES, v), line_color: v => has(COLORS, v), mood: v => has(MOODS, v), eyes: v => EYES.includes(v), wear: v => WEAR.includes(v), wear_color: v => has(COLORS, v) };
  // Keeps known fields with known values. Returns null when there is no usable animal. 'made' is an animal built from parts (kinds.js).
  function clean(o) {
    if (!o || typeof o !== 'object') return null; if (FIELDS.animal(o.animal)) return { animal: o.animal, ...trim(o) };
    const made = o.animal === 'made' && root.Kinds ? root.Kinds.clean(o.made, COLORS) : null; return made && { animal: 'made', made, ...trim(o) };
  }
  // The same without the animal, so a drawing can wear a look too.
  function trim(o) {
    const out = {}; for (const k in FIELDS) if (k !== 'animal' && o && FIELDS[k](o[k])) out[k] = o[k];
    const own = {}; if (o && o.parts && typeof o.parts === 'object') for (const p of PARTS) if (has(o.parts, p) && has(COLORS, o.parts[p])) own[p] = o.parts[p]; if (Object.keys(own).length) out.parts = own;
    if (!out.wear) delete out.wear_color; if (out.line === 'none') delete out.line_color;
    return out;
  }

  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, k) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
  const lum = h => { const [r, g, b] = rgb(h).map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
  const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  // Page text is ink, so a dark page colour is lightened until words stay readable.
  function ground(name) { let h = COLORS[name]; for (let i = 0; i < 20 && contrast(h, COLORS.black) < 6.5; i++) h = mix(h, COLORS.white, .12); return h; }
  const dark = h => contrast(h, COLORS.black) < 3;

  const cap = s => s[0].toUpperCase() + s.slice(1);
  const called = l => (l.animal === 'made' ? l.made.kind.replace(/_/g, ' ') : l.animal);
  function title(l) { const c = l.coat || (l.animal === 'cat' ? 'black' : ''), n = (c ? c + ' ' : '') + called(l); return (/^[aeiou]/.test(n) ? 'An ' : 'A ') + n; }
  function describe(l) {
    const p = []; if (l.size) p.push(l.size); if (l.coat) p.push(l.coat + ' coat'); if (l.marks) p.push(l.marks + ' markings'); for (const k in l.parts) p.push(l.parts[k] + ' ' + k); if (l.mood) p.push(l.mood); if (l.eyes) p.push(l.eyes + ' eyes');
    if (l.wear) p.push((l.wear_color ? l.wear_color + ' ' : '') + l.wear); if (l.line === 'none') p.push('no outline'); else if (l.line || l.line_color) p.push([l.line, l.line_color, 'outline'].filter(Boolean).join(' ')); if (l.page) p.push(l.page + ' page');
    return cap([called(l), ...p].join(', ')) + '.';
  }
  root.Looks = { trim, EYES, COLORS, PARTS, ANIMALS, SIZES, LINES, MOODS, WEAR, clean, mix, contrast, ground, dark, title, describe };
})(globalThis);
