/* One line puts an animal beside the pointer:
   <script src="https://cdn.jsdelivr.net/npm/@smudgelink/engine/embed.js" data-animal="cat"></script>
   data-animal  cat dog mouse rabbit duck frog capybara spider, or any built one: owl whale dragon ...
   data-pet     address of a .smudgel file, used instead of data-animal
   data-coat    a colour word, such as ginger          data-size  50 to 200, normal is 100
   Nothing is sent anywhere. With "reduce motion" on, the animal sits still at the edge. */
(function () {
  const tag = document.currentScript, base = new URL('.', tag.src).href, d = tag.dataset, FILES = ['ink', 'look', 'kinds', 'pets', 'made', 'drawn', 'petfile', 'antics'];
  const add = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('Smudgel could not load ' + src)); document.head.append(s); });
  async function start() {
    if (!window.gsap) await add(d.gsap || 'https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js');
    for (const f of FILES) await add(base + 'engine/' + f + '.js');
    let file; if (d.pet) { const r = PetFile.read(await (await fetch(d.pet)).text()); if (r.error) throw new Error('Smudgel cannot read this pet file: ' + r.error); file = r.file; } else { const k = d.animal || 'cat', own = Pets.order.includes(k); if (!own && !Kinds.KINDS[k]) throw new Error('Smudgel has no animal called ' + k); file = PetFile.blank(own ? k : 'made', own ? null : Kinds.made(k)); if (Looks.COLORS[d.coat]) file.body.look.coat = d.coat; }
    if (+d.size) file.body.tune.size = Math.max(50, Math.min(200, +d.size));
    const b = file.body, calm = matchMedia('(prefers-reduced-motion: reduce)'), W = { W: innerWidth, H: innerHeight, px: innerWidth - 90, py: innerHeight - 40, vx: 0, vy: 0, has: false, sv: 0, spot: '#ffcb3d', reduce: calm.matches, marks: [], print() {}, scratch() {}, web() {}, doodle() {} };
    const c = document.createElement('canvas'), g = c.getContext('2d'); c.setAttribute('aria-hidden', 'true'); c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483000'; document.body.append(c);
    const p = new Pets.Pet(b.animal, W, innerWidth < 760 ? .8 : 1); p.dress(PetFile.look(b), true, b.tune); if (b.animal === 'yours') { const f = b.fixes, t = q => q.map(v => v / 10); p.rig = Drawn.analyse(PetFile.unpack(b.strokes), f && { legs: f.legs && f.legs.map(t), eyes: f.eyes && f.eyes.map(t), tail: f.tail && t(f.tail) }); p.gait = b.gait; }
    const fit = () => { const k = Math.min(2, devicePixelRatio || 1); W.W = innerWidth; W.H = innerHeight; c.width = W.W * k; c.height = W.H * k; g.setTransform(k, 0, 0, k, 0, 0); }; fit(); addEventListener('resize', fit); p.place(W.px, W.py);
    let seen = 0, last = 0, top = scrollY; addEventListener('pointermove', e => { const t = performance.now(), dt = Math.max(8, t - seen) / 1000; W.vx = (e.clientX - W.px) / dt; W.vy = (e.clientY - W.py) / dt; W.px = e.clientX; W.py = e.clientY; W.has = true; seen = t; }, { passive: true }); addEventListener('pointerdown', () => { if (!W.reduce) p.play(p.k.click, { x: W.px, y: W.py }); }, { passive: true });
    (function frame(now) { requestAnimationFrame(frame); if (document.hidden) { last = now; return; } const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; W.reduce = calm.matches; W.sv = (scrollY - top) / dt; top = scrollY; if (now - seen > 60) W.vx = W.vy = 0; if (!W.reduce) Ink.simmer(dt, 1 - Ink.clamp(p.go * 1.4));
      if (W.reduce) { p.place(W.W - 80, W.H - 24); } else { const q = Pets.heel(p, W); p.tx = q[0]; p.ty = q[1]; p.lead = p.keen; p.update(dt); } g.clearRect(0, 0, W.W, W.H); p.draw(g); })(performance.now());
    window.Smudgel = { pet: p, world: W, stop() { c.remove(); } };
  }
  const go = () => start().catch(e => console.error(e.message)); document.readyState === 'loading' ? addEventListener('DOMContentLoaded', go) : go();
})();
