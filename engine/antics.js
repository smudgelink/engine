/* Habits and reactions, one set for every animal: the eight ready ones, the ones built from parts and anyone's own drawing.
   A habit is a short performance (idle), a way to take a fast scroll, and a way to dance.
   A reaction answers something the computer or the page is doing: music, volume, a busy processor, the battery, quiet time.
   Everything here moves the whole body or adds something beside it, so no species needs its own version. */
(function (root) {
  const { TAU, clamp, lerp, smooth, hash, damp, INK, PAPER } = Ink, { kit } = Pets, { shape, line, dot } = kit;
  const T = () => gsap.timeline({ defaults: { overwrite: 'auto' } });
  const later = (n, a, b) => +(a + hash(n * 3.3 + 1.7) * (b - a)).toFixed(2); let turn = 0; const some = (a, b) => later(++turn, a, b); // no two performances have the same length

  /* ---------- habits ---------- */
  const HABITS = {
    stare: (p, q) => T().to(q, { sit: 1, duration: .4 }).to(q, { stare: 1, duration: .15 }).to(q, { near: .42, duration: some(2, 3), ease: 'power1.in' }).to(q, { near: .42, duration: some(.7, 1.6) }).to(q, { near: 0, stare: 0, duration: .22, ease: 'back.out(2)' }),
    blep: (p, q) => T().to(q, { sit: 1, duration: .5, ease: 'power2.inOut' }).to(q, { blep: 1, duration: .16, ease: 'back.out(3)' }, '+=.4').to(q, { tilt: .14, duration: some(.9, 1.6), ease: 'sine.inOut' }).to(q, { tilt: .14, duration: some(1, 2) }).to(q, { blep: 0, tilt: 0, duration: .14 }),
    swat: (p, q) => T().to(q, { sit: .8, side: 1, duration: .4 }).to(q, { side: 0, stare: 1, duration: .3 }, '+=' + some(.5, 1)).to(q, { paw: 1, act: 1, lean: .7, duration: .12, repeat: 3, yoyo: true }).add(() => { if (p.w.swat) p.w.swat(p); }).to(q, { stare: 0, side: -1, duration: .4 }, '+=.2').to(q, { side: 0, duration: .3 }, '+=.8'),
    zoom: (p, q) => { const r = some(70, 105), up = p.kind === 'rabbit' || p.kind === 'frog' || p.gait === 'hop'; const t = T().to(q, { crouch: .8, duration: .16 }).to(q, { crouch: 0, ox: r, duration: .3, ease: 'power2.in' }).to(q, { ox: -r, duration: .42, ease: 'power1.inOut' }).to(q, { ox: r * .8, duration: .4, ease: 'power1.inOut' }).to(q, { ox: 0, duration: .34, ease: 'power2.out' }).add(() => p.kick(6)); if (up) t.to(q, { z: 20, duration: .12, repeat: 9, yoyo: true, ease: 'sine.out' }, .16); return t; },
    sploot: (p, q) => T().to(q, { loaf: 1, duration: .5, ease: 'power2.inOut' }).to(q, { flat: .8, duration: .5, ease: 'back.out(1.8)' }, '<.2').to(q, { tilt: .16, duration: .8, ease: 'sine.inOut' }).to(q, { flat: .8, duration: some(1.6, 3) }).to(q, { flat: 0, tilt: 0, duration: .4 }),
    flop: (p, q) => T().to(q, { tilt: -.2, duration: .5, ease: 'sine.inOut' }).to(q, { lean: .5, roll: -.16, duration: .3 }).to(q, { roll: 1.5, duration: .24, ease: 'power2.in' }).add(() => p.kick(8)).to(q, { act: .5, duration: .4 }).to(q, { roll: 1.5, duration: some(1.2, 2.4) }).to(q, { roll: 0, act: 0, lean: 0, duration: .5, ease: 'back.out(1.4)' }),
    faint: (p, q) => T().to(q, { stare: 1, flat: -.12, duration: .12 }).to(q, { stare: 1, duration: .5 }).to(q, { roll: 1.57, z: 0, duration: .17, ease: 'power3.in' }).add(() => p.kick(5)).to(q, { roll: 1.57, duration: some(1.6, 2.6) }).to(q, { stare: 0, side: 1, duration: .2 }).to(q, { roll: 0, flat: 0, side: 0, duration: .6, ease: 'back.out(1.6)' }, '+=.5'),
    roll: (p, q) => T().to(q, { crouch: .8, duration: .2 }).to(q, { roll: TAU, ox: 64, duration: .75, ease: 'power1.inOut' }).set(q, { roll: 0 }).add(() => p.kick(5)).to(q, { sit: 1, tilt: .2, duration: .3 }).to(q, { sit: 0, tilt: 0, crouch: .8, duration: .25 }, '+=' + some(.4, 1)).to(q, { roll: -TAU, ox: 0, duration: .75, ease: 'power1.inOut' }).set(q, { roll: 0 }).to(q, { crouch: 0, duration: .2 }),
    back: (p, q) => T().to(q, { crouch: .6, duration: .2 }).to(q, { roll: Math.PI, z: 5, duration: .34, ease: 'power2.inOut' }).to(q, { lean: 1, act: 1, roll: Math.PI + .2, duration: .15, repeat: 11, yoyo: true, ease: 'sine.inOut' }).to(q, { lean: 0, act: 0, duration: .15 }).to(q, { roll: Math.PI, duration: some(.3, .9) }).to(q, { roll: TAU, z: 0, crouch: 0, duration: .4, ease: 'back.out(1.3)' }).set(q, { roll: 0 }),
    side: (p, q) => T().to(q, { sit: 1, duration: .4 }).to(q, { side: 1, duration: .5, ease: 'power1.inOut' }).to(q, { side: 1, duration: some(1.2, 2.2) }).to(q, { side: -1, duration: .7, ease: 'power1.inOut' }).to(q, { side: -1, duration: some(.6, 1.4) }).to(q, { side: 0, duration: .2 }),
    bow: (p, q) => T().to(q, { rot: .17, crouch: .7, duration: .22, ease: 'back.out(2)' }).to(q, { lean: 1, act: 1, duration: .11, repeat: 9, yoyo: true }).to(q, { rot: 0, crouch: 0, z: 24, duration: .14, ease: 'power2.out' }).to(q, { z: 0, lean: 0, act: 0, duration: .15, ease: 'power2.in' }).add(() => p.kick(6)),
    binky: (p, q) => T().to(q, { crouch: .9, duration: .12 }).to(q, { crouch: 0, z: 52, rot: -.55, tilt: .5, duration: .2, ease: 'power2.out' }).to(q, { rot: .5, tilt: -.4, duration: .14 }).to(q, { z: 0, rot: 0, tilt: 0, duration: .17, ease: 'power2.in' }).add(() => p.kick(8)).to(q, { z: 34, rot: .5, duration: .17, ease: 'power2.out' }, '+=' + some(.15, .5)).to(q, { z: 0, rot: 0, duration: .16, ease: 'power2.in' }).add(() => p.kick(6)),
    scope: (p, q) => T().to(q, { sit: 1, flat: -.3, duration: .22, ease: 'back.out(2.4)' }).to(q, { side: 1, tilt: .12, duration: .1 }, '+=.5').to(q, { side: -1, tilt: -.12, duration: .1 }, '+=' + some(.4, 1)).to(q, { side: 0, tilt: 0, duration: .1 }, '+=' + some(.4, 1)).to(q, { flat: 0, duration: .18 }, '+=.3'),
    dabble: (p, q) => T().to(q, { rot: 1.25, z: 8, duration: .34, ease: 'back.out(1.5)' }).to(q, { lean: 1, act: 1, duration: .1, repeat: 15, yoyo: true }).to(q, { rot: 1.25, duration: some(.2, .8) }).to(q, { rot: 0, z: 0, lean: 0, act: 0, duration: .3 }).to(q, { tilt: .3, duration: .07, repeat: 7, yoyo: true }),
    sit: (p, q) => T().to(q, { sit: 1, loaf: .4, duration: .5 }).to(q, { stare: 1, duration: .2 }).to(q, { act: .8, duration: .7, repeat: 3, yoyo: true, ease: 'sine.inOut' }).to(q, { stare: 0, loaf: 0, duration: .4 }),
    stack: (p, q) => T().to(q, { sit: 1, duration: .5 }).to(q, { stack: 1, duration: .35, ease: 'bounce.out' }).to(q, { stack: 2, duration: .35, ease: 'bounce.out' }, '+=.5').to(q, { stack: 3, duration: .35, ease: 'bounce.out' }, '+=.5').to(q, { tilt: .07, duration: .9, repeat: 1, yoyo: true, ease: 'sine.inOut' }).to(q, { stack: 3, duration: some(1, 2) }).to(q, { tilt: .4, duration: .12 }).to(q, { stack: 0, duration: .25 }, '<').to(q, { tilt: 0, duration: .3 }),
    wave: (p, q) => T().to(q, { sit: .7, stare: .6, duration: .3 }).to(q, { paw: 1, act: 1, tilt: .1, duration: .2, repeat: 7, yoyo: true, ease: 'sine.inOut' }).to(q, { paw: 0, act: 0, tilt: 0, stare: 0, duration: .25 }),
    lamp: (p, q) => T().to(q, { lamp: 1, duration: .3 }).to(q, { stare: 1, z: 26, flap: 1, duration: .5 }).to(q, { ox: 30, duration: .45, ease: 'sine.inOut' }).to(q, { ox: -30, z: 40, duration: .7, ease: 'sine.inOut' }).to(q, { ox: 24, z: 24, duration: .6, ease: 'sine.inOut' }).to(q, { ox: 0, z: 50, duration: .3, ease: 'power2.in' }).add(() => p.kick(-6)).to(q, { rot: .4, duration: .08, yoyo: true, repeat: 3 }).to(q, { lamp: 0, stare: 0, flap: 0, z: 0, rot: 0, duration: .5 }, '+=.4'),
    waggle: (p, q) => T().to(q, { ox: 34, rot: .3, duration: .5, ease: 'sine.inOut' }).to(q, { lean: 1, tilt: .24, duration: .07, repeat: 13, yoyo: true }).to(q, { ox: -34, z: 16, rot: -.3, duration: .7, ease: 'sine.inOut' }).to(q, { lean: 0, tilt: .24, duration: .07, repeat: 13, yoyo: true }).to(q, { ox: 0, z: 0, rot: 0, tilt: 0, duration: .5, ease: 'sine.inOut' }),
    hang: (p, q) => T().to(q, { bar: 1, z: 34, duration: .4 }).to(q, { roll: Math.PI, duration: .4, ease: 'back.out(1.6)' }).to(q, { roll: Math.PI + .16, duration: .8, repeat: 3, yoyo: true, ease: 'sine.inOut' }).to(q, { stare: 1, duration: .1 }).to(q, { stare: 0, duration: .1 }, '+=.8').to(q, { roll: TAU, z: 0, bar: 0, duration: .45, ease: 'power2.inOut' }).set(q, { roll: 0 }).add(() => p.kick(5)),
    owl: (p, q) => T().to(q, { sit: 1, stare: 1, duration: .3 }).to(q, { tilt: 1.2, duration: .5, ease: 'power2.inOut' }).to(q, { tilt: 3.1, duration: .6, ease: 'power2.inOut' }, '+=.5').to(q, { tilt: 3.1, duration: some(1, 2) }).to(q, { tilt: 0, stare: 0, duration: .3, ease: 'power3.in' }),
    slide: (p, q) => T().to(q, { crouch: .5, ox: -30, duration: .3 }).to(q, { crouch: 0, rot: 1.05, flat: .15, z: 4, duration: .16 }).to(q, { ox: 88, duration: .8, ease: 'power2.out' }).to(q, { rot: 0, flat: 0, z: 0, duration: .3, ease: 'back.out(2)' }, '+=' + some(.2, .7)).to(q, { ox: 0, duration: .9, ease: 'sine.inOut' }),
    party: (p, q) => T().to(q, { flat: -.1, tilt: .42, ox: 9, duration: .17, ease: 'sine.inOut' }).to(q, { flat: .22, tilt: 0, ox: 0, duration: .17, ease: 'sine.inOut' }).to(q, { flat: -.1, tilt: -.42, ox: -9, duration: .17, ease: 'sine.inOut' }).to(q, { flat: .22, tilt: 0, ox: 0, duration: .17, ease: 'sine.inOut' }).repeat(4).to(q, { flat: 0, duration: .15 }),
    dive: (p, q) => T().to(q, { crouch: .7, stare: 1, tilt: .2, duration: .5 }).to(q, { crouch: .7, lean: .6, duration: .1, repeat: 5, yoyo: true }).to(q, { crouch: 0, tilt: 0, z: 58, rot: -.3, duration: .26, ease: 'power2.out' }).to(q, { rot: 1.4, z: 6, duration: .2, ease: 'power2.in' }).add(() => p.kick(9)).to(q, { act: 1, lean: 1, duration: .1, repeat: 7, yoyo: true }).to(q, { rot: 0, z: 0, stare: 0, act: 0, lean: 0, duration: .35 }, '+=.3').to(q, { tilt: .34, duration: .06, repeat: 9, yoyo: true }),
    pushup: (p, q) => T().to(q, { stare: .6, crouch: -.4, duration: .24, ease: 'power2.out' }).to(q, { crouch: 1.1, duration: .24, repeat: 7, yoyo: true, ease: 'power1.inOut' }).to(q, { side: 1, crouch: 0, duration: .3 }).to(q, { side: 0, stare: 0, duration: .3 }, '+=.8'),
    rock: (p, q) => T().to(q, { ox: 7, rot: .07, duration: .36, repeat: 1, yoyo: true, ease: 'sine.inOut' }).to(q, { ox: -7, rot: -.07, duration: .36, repeat: 1, yoyo: true, ease: 'sine.inOut' }).repeat(3),
    twist: (p, q) => T().to(q, { flat: .2, stare: .7, duration: .5 }).to(q, { roll: TAU * 2, ox: 44, duration: 1.05, ease: 'power1.inOut' }).set(q, { roll: 0 }).add(() => p.kick(6)).to(q, { act: 1, duration: .3 }).to(q, { act: 0, flat: 0, stare: 0, ox: 0, duration: .8, ease: 'sine.inOut' }),
    roar: (p, q) => T().to(q, { crouch: .8, duration: .3 }).to(q, { crouch: -.3, flat: -.22, act: 1.3, tilt: -.28, near: .16, duration: .2, ease: 'back.out(2)' }).to(q, { lean: 1, duration: .05, repeat: 17, yoyo: true }).to(q, { crouch: 0, flat: 0, act: 0, tilt: 0, near: 0, lean: 0, duration: .3 }).to(q, { side: 1, duration: .2 }, '+=.3').to(q, { side: 0, duration: .2 }, '+=.7'),
    breach: (p, q) => T().to(q, { crouch: 1, flat: .15, duration: .4 }).to(q, { crouch: 0, flat: 0, z: 84, rot: -.9, act: 1, duration: .42, ease: 'power2.out' }).to(q, { rot: .9, duration: .5, ease: 'sine.inOut' }, '-=.12').to(q, { z: 0, duration: .34, ease: 'power2.in' }, '-=.36').add(() => p.kick(10)).to(q, { rot: 0, act: 0, duration: .4 }),
    rave: (p, q) => T().to(q, { ox: 30, act: 1, paw: 1, z: 6, duration: .2, ease: 'power1.inOut' }).to(q, { act: 0, paw: 0, z: 0, duration: .16 }).to(q, { ox: -30, act: 1, paw: 1, z: 6, duration: .3, ease: 'power1.inOut' }).to(q, { act: 0, paw: 0, z: 0, duration: .16 }).repeat(3).to(q, { ox: 0, duration: .25 }),
    ball: (p, q) => T().to(q, { crouch: 1.2, loaf: 1, stare: 1, duration: .2 }).to(q, { stare: 0, roll: TAU, ox: 60, duration: .8, ease: 'power1.inOut' }).to(q, { roll: TAU, duration: some(.4, 1) }).to(q, { roll: 0, ox: 0, duration: .8, ease: 'power1.inOut' }).to(q, { loaf: 0, crouch: 0, side: 1, duration: .5 }).to(q, { side: 0, duration: .2 }, '+=.4'),
    hide: (p, q) => T().to(q, { crouch: 1.5, loaf: 1, flat: .35, duration: .12 }).to(q, { flat: .35, duration: some(.9, 1.8) }).to(q, { crouch: .8, flat: .1, side: 1, duration: .5 }).to(q, { side: -1, duration: .3 }, '+=.4').to(q, { crouch: 0, loaf: 0, flat: 0, side: 0, duration: .5 }, '+=.4'),
    drama: (p, q) => T().to(q, { spin: Math.PI, duration: .5, ease: 'power1.inOut' }).to(q, { spin: Math.PI, duration: some(.8, 1.4) }).to(q, { spin: TAU, stare: 1, duration: .16, ease: 'power3.out' }).to(q, { near: .5, duration: .12, ease: 'power3.in' }, '<.1').add(() => p.kick(4)).to(q, { near: .5, duration: some(1, 1.6) }).set(q, { spin: 0 }).to(q, { near: 0, stare: 0, duration: .3 }),
    box: (p, q) => T().to(q, { sit: .5, flat: -.12, stare: .7, duration: .25 }).to(q, { paw: 1, lean: .8, ox: 7, duration: .09, repeat: 5, yoyo: true }).to(q, { ox: -16, duration: .22 }).to(q, { paw: 1, ox: 12, act: 1, duration: .1, repeat: 1, yoyo: true }).add(() => p.kick(5)).to(q, { sit: 0, flat: 0, paw: 0, ox: 0, stare: 0, lean: 0, act: 0, duration: .35 }),
    yawn: (p, q) => T().to(q, { tilt: -.34, flat: -.16, act: 1, lid: 1, duration: .8, ease: 'sine.inOut' }).to(q, { act: 1, duration: some(.4, .9) }).to(q, { tilt: .1, flat: 0, act: 0, lid: 0, duration: .5 }).to(q, { loaf: 1, tilt: 0, duration: .6 }).to(q, { loaf: 1, duration: 1.4 }),
    scurry: (p, q) => T().to(q, { ox: 58, duration: .2, ease: 'power1.in' }).to(q, { stare: 1, duration: .05 }).to(q, { ox: 20, duration: .16 }, '+=' + some(.4, .9)).to(q, { ox: -62, duration: .3 }, '+=.22').to(q, { act: 1, tilt: .1, duration: .09, repeat: 7, yoyo: true }, '+=.2').to(q, { ox: 0, stare: 0, act: 0, tilt: 0, duration: .24 }, '+=' + some(.3, .8)),
    pop: (p, q) => T().to(q, { z: 26, rot: .3, duration: .1, ease: 'power2.out' }).to(q, { z: 0, rot: 0, duration: .1, ease: 'power2.in' }).to(q, { z: 42, rot: -.44, duration: .13, ease: 'power2.out' }, '+=' + some(.05, .3)).to(q, { z: 0, rot: 0, duration: .12, ease: 'power2.in' }).add(() => p.kick(6)).to(q, { z: 20, spin: Math.PI, duration: .1 }, '+=.1').to(q, { z: 0, spin: TAU, duration: .1 }).set(q, { spin: 0 }).to(q, { sit: 1, duration: .2 }),
    pulse: (p, q) => T().to(q, { flat: .4, duration: .5, ease: 'sine.inOut' }).to(q, { flat: -.24, z: 28, duration: .34, ease: 'power2.out' }).to(q, { flat: .1, z: 14, duration: 1, ease: 'sine.inOut' }).to(q, { flat: -.2, z: 36, duration: .34, ease: 'power2.out' }).to(q, { flat: 0, z: 0, duration: 1.4, ease: 'sine.inOut' }),
    inch: (p, q) => T().to(q, { flat: -.34, duration: .5, ease: 'sine.inOut' }).to(q, { flat: .2, ox: 22, duration: .4, ease: 'power2.out' }).to(q, { flat: -.34, duration: .5, ease: 'sine.inOut' }).to(q, { flat: .2, ox: 44, duration: .4, ease: 'power2.out' }).to(q, { flat: 0, side: 1, duration: .3 }).to(q, { ox: 0, side: 0, duration: 1.4, ease: 'sine.inOut' }, '+=.5'),
    charm: (p, q) => T().to(q, { flat: -.36, stare: 1, duration: .8, ease: 'power2.out' }).to(q, { tilt: .26, rot: .06, duration: .6, ease: 'sine.inOut' }).to(q, { tilt: -.26, rot: -.06, duration: .8, repeat: 3, yoyo: true, ease: 'sine.inOut' }).to(q, { flat: 0, stare: 0, tilt: 0, rot: 0, duration: .5 }).to(q, { blep: 1, duration: .1, repeat: 3, yoyo: true }),
    beat: (p, q) => T().to(q, { sit: .4, flat: -.16, act: 1, stare: .6, duration: .3 }).to(q, { paw: 1, lean: 1, duration: .1, repeat: 13, yoyo: true }).to(q, { paw: 0, lean: 0, tilt: -.2, duration: .3 }).to(q, { sit: 0, flat: 0, act: 0, tilt: 0, stare: 0, duration: .4 }, '+=.5'),
    pose: (p, q) => T().to(q, { sit: 0, rot: -.3, flat: -.08, z: 3, duration: .5, ease: 'back.out(1.7)' }).to(q, { side: 1, duration: .2 }).to(q, { rot: -.34, duration: some(1.2, 2.2), ease: 'sine.inOut' }).to(q, { act: 1, duration: .14, repeat: 5, yoyo: true }).to(q, { rot: 0, side: 0, flat: 0, z: 0, duration: .3 }),
  };

  /* Who does what. Line: habits | how it takes a fast scroll | how it dances.
     Scroll: cling holds on, tumble rolls over and over, surf slides on its belly, gust is blown about, tuck pulls everything in, still does not care. */
  const WHO = {
    cat: 'stare blep swat sploot zoom|cling|sway', dog: 'side bow sploot zoom roll|tumble|bounce', mouse: 'pop scope scurry blep|tumble|bob', rabbit: 'binky faint scope sploot|tumble|hop', duck: 'dabble rock stare party|surf|flap', frog: 'sit roar flop stare|tumble|puff', capybara: 'stack side sploot stare|still|nod', spider: 'wave hide scurry beat|cling|step',
    // by body, for every animal without a line of its own
    flutter: 'lamp waggle rock|gust|flap', bug: 'scurry back wave hide|tumble|step', bird: 'rock side drama dabble|gust|bob', beast: 'side roll blep flop zoom|tumble|bounce', fish: 'flop breach pulse|surf|sway', long: 'charm inch roll|tumble|sway', jelly: 'pulse wave hide|gust|puff', snail: 'hide inch stare|tuck|nod', crab: 'rave wave hide|tuck|step',
    // by gait, for drawings
    walk: 'roll bow side zoom faint|tumble|bounce', hop: 'binky pop drama flop|tumble|hop', slither: 'charm inch roll stare|surf|sway', float: 'pulse lamp hang rock|gust|sway',
    bat: 'hang rock drama|gust|flap', bee: 'waggle back side|gust|bob', wasp: 'waggle side roar|gust|bob', firefly: 'waggle lamp rock|gust|flap', ladybug: 'back hide scurry|tuck|step', beetle: 'back pushup hide|tuck|step', cricket: 'pop beat hide|tumble|hop', cockroach: 'scurry back hide wave|tumble|step', mantis: 'rock beat stare|cling|sway',
    owl: 'owl stare drama|gust|bob', penguin: 'slide faint wave|surf|sway', chicken: 'party side scurry|tumble|bob', rooster: 'roar party side|tumble|bob', chick: 'pop faint party|tumble|bob', parrot: 'party hang drama|gust|bob', crow: 'swat side dive|gust|bob', pigeon: 'party rock stare|gust|bob', eagle: 'stare dive roar|gust|flap', swan: 'dabble roar stare|surf|flap', flamingo: 'pose dabble rock|cling|sway', ostrich: 'dive zoom stare|tumble|bounce', peacock: 'pose drama side|cling|sway', turkey: 'roar party faint|tumble|bob',
    fox: 'dive roar side blep|tumble|bounce', wolf: 'roar side bow|tumble|bounce', bear: 'beat wave sploot|tumble|sway', polar_bear: 'slide back sploot|surf|sway', panda: 'roll faint back|tumble|sway', red_panda: 'beat faint side|tumble|sway', raccoon: 'swat side beat|tumble|bob', skunk: 'pose bow side|tumble|sway', badger: 'dive roar side|still|nod', lion: 'yawn roar flop|still|nod', tiger: 'yawn blep stare|cling|sway', leopard: 'yawn blep hang|cling|sway', cheetah: 'zoom yawn side|tumble|bounce',
    elephant: 'wave sit rock|still|sway', giraffe: 'blep side pose|cling|sway', zebra: 'side pop roll|tumble|bounce', horse: 'side roar roll|tumble|bounce', donkey: 'roar side faint|still|nod', unicorn: 'pose drama binky|gust|bounce', cow: 'blep stare zoom|still|nod', pig: 'flop sploot zoom|tumble|bounce', sheep: 'pop stare faint|tumble|hop', goat: 'faint roar pop|cling|hop', deer: 'stare binky scope|tumble|hop', moose: 'side roar stare|still|nod', buffalo: 'roar side roll|still|nod', camel: 'side blep yawn|still|nod', llama: 'side roar stare|still|bob',
    hippo: 'yawn sploot party|surf|bounce', rhino: 'zoom roar side|still|bounce', monkey: 'side swat hang|cling|bounce', gorilla: 'beat side sit|still|nod', sloth: 'wave hang yawn|cling|nod', koala: 'yawn hang flop|cling|nod', kangaroo: 'box flop scope|tumble|hop', squirrel: 'drama scurry flop|cling|bob', hamster: 'pop stare flop|tumble|bob', guinea_pig: 'pop scope sploot|tumble|bob', otter: 'back beat roll|surf|sway', beaver: 'beat sit side|still|nod', hedgehog: 'ball back blep|tumble|nod', porcupine: 'ball side beat|tuck|nod',
    turtle: 'hide back stare|tuck|nod', lizard: 'pushup scurry blep|cling|bob', chameleon: 'rock side blep|cling|sway', crocodile: 'twist yawn side|still|nod', axolotl: 'sit pulse wave|surf|sway', dinosaur: 'roar beat zoom|tumble|bounce', dragon: 'roar pose ball|gust|flap',
    goldfish: 'flop drama pulse|surf|sway', shark: 'side breach stare|surf|sway', whale: 'breach pulse yawn|surf|sway', dolphin: 'breach drama twist|surf|bounce', narwhal: 'breach pose side|surf|sway', pufferfish: 'ball sit stare|gust|puff', seal: 'pose beat flop|surf|bounce',
    snake: 'charm blep faint|cling|sway', worm: 'inch pop hide|tumble|sway', caterpillar: 'inch beat stare|cling|step', eel: 'charm twist hide|surf|sway', octopus: 'hide wave drama|gust|step', squid: 'breach hide pulse|surf|puff', snail: 'hide inch stare|tuck|nod', lobster: 'beat rave side|tuck|step',
  };
  const kindOf = p => (p.kind === 'yours' ? p.gait || 'hop' : p.made ? (WHO[p.made.kind] ? p.made.kind : p.made.move === 'hop' && p.made.build === 'beast' ? 'kangaroo' : p.made.build) : p.kind);
  const about = k => { const [a, scroll, dance] = (WHO[k] || WHO.beast).split('|'); return { habits: a.split(' '), scroll, dance }; };
  const of = p => { const k = kindOf(p); if (p.wk !== k) { p.wk = k; p.who = about(k); p.bag = null; } return p.who; };
  // The next performance: every habit once in an uneven order before any comes back.
  function next(p) { const h = of(p).habits; if (!p.bag || !p.bag.length) p.bag = h.map((x, i) => [hash(++turn * 7.1 + i), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]); return p.bag.pop(); }
  const perform = (p, name) => { const f = HABITS[name || next(p)]; if (!f || p.w.reduce) return null; p.act = name; return p.play(f); };

  /* ---------- a fast scroll ---------- */
  function scrolled(p, dt, a) {
    const v = clamp((p.w.sv || 0) / p.S, -4200, 4200), how = of(p).scroll, hard = smooth(Math.abs(v), 700, 2300); p.sc = damp(p.sc || 0, hard, hard > (p.sc || 0) ? 12 : 3.2, dt); const k = p.sc, way = Math.sign(v) || p.sway || 1; p.sway = way;
    if (how === 'tumble') { if (k > .25) { p.tum = (p.tum || 0) + v * dt / 34; p.spun = Math.max(p.spun || 0, Math.abs(p.tum)); } else if (p.tum) { const rest = Math.round(p.tum / TAU) * TAU; p.tum = damp(p.tum, rest, 8, dt); if (Math.abs(p.tum - rest) < .02) { if (p.spun > TAU * 1.2) { p.dizzy = 2.4; p.kick(6); } p.tum = p.spun = 0; } } a.roll += p.tum || 0; a.flat += k * .12; }
    else if (how === 'surf') { a.rot += k * .5 * way * p.dir; a.flat += k * .22; a.x += Math.sin(p.t * 9) * 5 * k; }
    else if (how === 'gust') { a.rot += Math.sin(p.t * 7.3) * .42 * k; a.x += Math.sin(p.t * 5.1) * 26 * k; a.z += (Math.sin(p.t * 6.4) * 12 + 14) * k; }
    else if (how === 'tuck') { a.flat += k * .34; a.rot += Math.sin(p.t * 21) * .05 * k; }
    if (p.dizzy) p.dizzy = Math.max(0, p.dizzy - dt);
  }

  /* ---------- reactions ---------- */
  // What the body does to a beat. u counts beats, e is the push of this one, big is how loud it is.
  const DANCE = {
    sway: (p, a, u, e, big) => { const s = Math.sin(u * Math.PI); a.x += s * 9 * big; a.rot += s * .1 * big; a.tilt += -s * .3 * big; a.flat += e * .07 * big; },
    bounce: (p, a, u, e, big) => { a.z += e * 17 * big; a.flat += (.5 - e) * .2 * big; a.tilt += Math.sin(u * Math.PI) * .24 * big; a.act = e * .6; },
    bob: (p, a, u, e, big) => { a.tilt += (e - .4) * .42 * big; a.flat += (.4 - e) * .26 * big; a.x += Math.sin(u * Math.PI) * 4 * big; },
    hop: (p, a, u, e, big) => { const s = u % 4 < 3 ? e : 0; a.z += s * 26 * big; a.rot += Math.sin(u * Math.PI) * .16 * big * s; a.flat += (.4 - s) * .16 * big; },
    flap: (p, a, u, e, big) => { a.flap = e * big; a.z += e * 9 * big; a.x += Math.sin(u * Math.PI * .5) * 13 * big; a.rot += Math.sin(u * Math.PI) * .14 * big; },
    puff: (p, a, u, e, big) => { a.act = e * 1.1; a.flat += (.45 - e) * .3 * big; a.z += Math.max(0, Math.sin(u * Math.PI * .5)) * 5 * big; },
    // The whole joke: everyone else is dancing and this one nods.
    nod: (p, a, u, e, big) => { a.tilt += e * .1 * big; a.flat += e * .025; },
    step: (p, a, u, e, big) => { const s = Math.sin(u * Math.PI * .5); a.x += s * 19 * big; a.z += e * 6 * big; a.rot += Math.cos(u * Math.PI * .5) * .06; a.act = u % 2 < 1 ? e : 0; a.paw = u % 2 < 1 ? 0 : e; },
  };
  const MODES = ['music', 'busy', 'low', 'charge', 'focus'];
  /* p.react('music', { level, tempo }), p.react(null) to end it. level is 0 to 1: loudness, load or battery.
     Answers true when something changed, so the page or the app can start its waiting time again. */
  function react(p, k, o = {}) {
    if (k && !MODES.includes(k)) return false; const m = p.mode; if (m && m.k === k) { Object.assign(m, o); return false; } if (!m && !k) return false;
    if (m) p.last = m; p.mode = k ? { k, level: .6, tempo: 112, ...o } : null; if (p.w.reduce) { p.mk = k ? 1 : 0; return true; } p.alert(); p.since = 0; if (m && m.k === 'focus') p.kick(7); return true;
  }
  // A change of loudness: it swells or shrinks with it for a moment, whatever else it is doing.
  function volume(p, level, was = level) { p.vol = { level: clamp(level), up: level >= was, t: 0, mute: level < .005 }; p.kick(level >= was ? -4 : 4); }
  const holds = p => !!p.mode && !p.held, POSE = { music: {}, busy: { sit: 1 }, low: { loaf: 1, tilt: .1 }, charge: { sit: 1 }, focus: { loaf: 1 } };

  function react2(p, dt, a) {
    const m = p.mode, still = m && !p.held && p.go < .3 && !p.asleep; p.mk = damp(p.mk || 0, still ? 1 : 0, still ? 5 : 11, dt); if (!m && p.mk < .01) { p.mk = 0; p.last = null; }
    const r = m || p.last, q = p.q; if (r && p.mk > .02) {
      p.since = (p.since || 0) + dt; const k = p.mk; r.t = (r.t || 0) + dt;
      if (still && !p.tl && p.since > .3) for (const n in POSE[r.k]) q[n] = damp(q[n], POSE[r.k][n], 6, dt);
      if (r.k === 'music') { // the beat it hears, or a steady one when the computer only says that something is playing
        r.u = (r.u || 0) + dt * r.tempo / 60; const f = r.u % 1, e = r.push === undefined ? Math.pow(Math.max(0, Math.sin(Math.PI * f)), .8) : r.push, big = k * lerp(.55, 1.2, clamp(r.level)); DANCE[of(p).dance](p, a, r.u, e, big); a.z += 4 * k; if (p.w.H && r.u - (r.shift || 0) > 16) { r.shift = r.u; p.dir *= -1; }
      } else if (r.k === 'busy') { const h = k * lerp(.5, 1, clamp((r.level - .6) / .4)); a.flat += .13 * h + Math.sin(p.t * 9) * .025 * h; a.tilt += Math.sin(p.t * 1.3) * .08 * h; a.x += Math.sin(p.t * 31) * .5 * h; }
      else if (r.k === 'low') { a.flat += .1 * k; a.lid = .55 * k; a.tilt += Math.sin(p.t * .7) * .06 * k; }
      else if (r.k === 'charge') { const g = Math.max(0, Math.sin(p.t * 3.4)); a.sx += g * .05 * k; a.tilt += .16 * k; a.lid = .3 * k * g; }
      else if (r.k === 'focus') { a.sx -= .13 * k; a.sy -= .13 * k; }
    }
    const v = p.vol; if (v) { v.t += dt; const u = v.t, e = Math.exp(-u * 2.6) * Math.cos(u * 11), hold = 1 - smooth(u, 1.1, 1.7), to = v.mute ? -.3 : lerp(-.24, .3, v.level); a.sx += (to * hold + e * .12 * (v.up ? 1 : -1)); a.sy += (to * hold + e * .12 * (v.up ? 1 : -1)); if (u > 1.8) p.vol = null; }
  }

  /* ---------- hooks: pets.js calls these for every animal ---------- */
  function step(p, dt) {
    const a = p.a, q = p.q; a.x = a.z = a.rot = a.roll = a.flat = a.sx = a.sy = a.tilt = a.lid = 0; a.act = a.flap = a.paw = 0; scrolled(p, dt, a); react2(p, dt, a);
    if (q.stare > .05 || p.dizzy) { const k = clamp(q.stare); p.lx = lerp(p.lx, 0, k); p.ly = lerp(p.ly, 0, k); p.blink *= 1 - k; } if (Math.abs(q.side) > .05) { p.lx = lerp(p.lx, q.side * p.dir, Math.min(1, Math.abs(q.side))); p.ly *= 1 - Math.abs(q.side); a.lid = Math.max(a.lid, .22 * Math.abs(q.side)); }
    p.blink = Math.max(p.blink, a.lid, q.lid);
  }

  const wellAt = p => p.k.wide * p.u + 25, note = (c, x, y, s, i) => { dot(c, x, y, 4 * s, INK, 3.2 * s); line(c, [[x + 3.3 * s, y - 1], [x + 3.6 * s, y - 15 * s], [x + (i % 2 ? 9 : 3.6) * s, y - (i % 2 ? 11 : 15) * s]], 2.2 * s, INK, .9); };
  // An inkwell that shows the battery: full, sipped from, or tipped over with one drop left.
  function well(c, x, k, level, tipped, t) {
    c.save(); c.translate(x, 0); c.scale(k, k); if (tipped) { c.rotate(1.38); c.translate(-12, 4); }
    shape(c, [[[-11, -9, 9], [11, -9, 9]], [[-6, -22, 5], [6, -22, 5]]], PAPER, { seed: 21, lw: 2.2 }); const h = clamp(level); if (h > .02) shape(c, [[[-10, -7.5, 1 + 6.4 * h], [10, -7.5, 1 + 6.4 * h]]], INK, { lw: 0, seed: 22 }); line(c, [[-10, -27], [10, -27]], 4.2, INK, .9); c.restore();
    if (tipped) { c.save(); c.scale(1, .28); dot(c, x + 25 * k, 0, 9 * k, INK); c.restore(); const u = t % 3.2 / 3.2; c.globalAlpha *= 1 - smooth(u, .75, 1); dot(c, x + 17 * k, (-7 + 7 * smooth(u, .1, .7)) * k, 2.6 * k * smooth(u, 0, .2), INK); c.globalAlpha /= Math.max(.001, 1 - smooth(u, .75, 1)); }
  }
  const tent = (p, k) => [Math.max(p.k.wide * p.u + 24, 50), Math.max(p.k.high * p.u * 1.02 + 16, 66) * k];
  // Behind the animal, in its own units with the ground at 0.
  function under(p, c) {
    const r = p.mode || p.last, k = p.mk || 0; if (k > .03 && r) { const w = p.k.wide * p.u, was = c.globalAlpha;
      if (r.k === 'music') { // it stands on a turning record
        const R = (w + 15) * k, u = (r.u || 0) * 1.7; c.save(); c.scale(1, .3); dot(c, 0, 3, R + 1, INK); [.86, .7, .55].forEach((g, i) => { c.beginPath(); c.arc(0, 3, R * g, u + i * 2, u + i * 2 + 4.6); c.lineWidth = 1.5; c.strokeStyle = '#6d655d'; c.stroke(); }); dot(c, 0, 3, R * .34, p.w.spot || '#ffcb3d'); dot(c, Math.cos(u) * R * .2, 3 + Math.sin(u) * R * .2, R * .07, INK); c.restore();
      } else if (r.k === 'busy') { const g = smooth(Math.min(1, (r.t || 0) / 6)) * k; c.save(); c.scale(1, .2); dot(c, 0, 6, (w * .5 + 22 * g), INK); c.restore(); }
      else if (r.k === 'focus') { c.globalAlpha = was * k; const [W2, H] = tent(p, k); c.beginPath(); c.moveTo(-W2, 4); c.lineTo(-W2 * .8, -H * .66); c.lineTo(0, -H); c.lineTo(W2 * .8, -H * .66); c.lineTo(W2, 4); c.closePath(); c.fillStyle = '#d3cec6'; c.fill(); c.lineWidth = 3; c.lineJoin = 'round'; c.strokeStyle = INK; c.stroke(); c.globalAlpha = was; }
    }
    if (p.q.lamp > .03) { const y = -(p.k.high * p.u + 62), k2 = p.q.lamp; c.save(); c.globalAlpha *= k2; [[34, .12], [24, .18], [15, .5]].forEach(([r2, o]) => { const g = c.globalAlpha; c.globalAlpha = g * o; dot(c, 0, y, r2, '#ffd44f'); c.globalAlpha = g; }); line(c, [[0, y - 60], [1, y - 34], [0, y - 13]], 2.4, INK, .9); shape(c, [[[0, y, 8.5]]], '#ffe38a', { lw: 2, seed: 5 }); line(c, [[-4, y - 9], [4, y - 9]], 4, INK, .9); c.restore(); }
    if (p.q.bar > .03) { const y = -(p.k.high * p.u + 31); c.save(); c.globalAlpha *= p.q.bar; line(c, [[-46, y + 2], [0, y], [46, y + 3]], 4.2, INK, .5); c.restore(); }
  }
  // In front of the animal, same units.
  function over(p, c) {
    const r = p.mode || p.last, k = p.mk || 0, t = p.t, w = p.k.wide * p.u, h = p.k.high * p.u, was = c.globalAlpha; if (k > .03 && r) {
      if (r.k === 'music') { for (let i = 0; i < 3; i++) { const u = ((r.u || 0) * .22 + i / 3) % 1, s = i % 2 ? 1 : -1; c.globalAlpha = was * k * smooth(u, 0, .15) * (1 - smooth(u, .65, 1)); note(c, s * (w * .7 + 16 + Math.sin(u * 7 + i * 2) * 7), -h * .7 - u * 46, .8 + .3 * r.level, i); } c.globalAlpha = was; }
      else if (r.k === 'busy') { // its ink starts to run, and it fans itself
        const n = 5; for (let i = 0; i < n; i++) { const u = (t * (.34 + hash(i) * .2) + hash(i * 3.1)) % 1, x = (i / (n - 1) - .5) * w * 1.25, y = lerp(-h * .26, 0, u * u); c.globalAlpha = was * k * (1 - smooth(u, .86, 1)); dot(c, x, y, 2.5 * smooth(u, 0, .2), INK, 3.6 * smooth(u, 0, .2)); } c.globalAlpha = was;
        const a = Math.sin(t * 13) * .5 - .5, x = p.dir * (w + 24), y = -h * .3; c.save(); c.translate(x, y); c.scale(p.dir * k, k); c.rotate(a - .35); shape(c, [-.7, -.35, 0, .35, .7].map(g => [[0, 0, 1.6], [Math.sin(g) * 23, -Math.cos(g) * 23, 5.6]]), PAPER, { lw: 2, seed: 8 }); [-.52, -.18, .18, .52].forEach(g => line(c, [[Math.sin(g) * 5, -Math.cos(g) * 5], [Math.sin(g) * 25, -Math.cos(g) * 25]], 1.4, INK, .7)); line(c, [[0, 0], [0, 9]], 3.4, INK, .9); c.restore();
      } else if (r.k === 'charge' || r.k === 'low') { const x = p.dir * wellAt(p), full = r.k === 'charge'; well(c, x, k, r.level, !full, t); if (full) { const m = [p.dir * w * .5, -h * .46], top = [x, -25 * k], mid = [(m[0] + top[0]) / 2, Math.min(m[1], top[1]) - 13], at = u => [lerp(lerp(top[0], mid[0], u), lerp(mid[0], m[0], u), u), lerp(lerp(top[1], mid[1], u), lerp(mid[1], m[1], u), u)]; c.globalAlpha = was * k; const S = [0, .25, .5, .75, 1].map(at); line(c, S, 5, INK, .95); line(c, S, 2, PAPER, .95); const g = at((t * .9) % 1); dot(c, g[0], g[1], 2.3, INK); c.globalAlpha = was; } }
      else if (r.k === 'focus') { // a sheet of paper folded over it; only the middle stays open
        const [W2, H] = tent(p, k), at = p.f * w * .42, o = w * .56 + 6; c.globalAlpha = was * k; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, -H); c.lineTo(s * W2 * .8, -H * .66); c.lineTo(s * W2, 4); c.lineTo(at + s * o, 5); c.lineTo(at + s * o * .8, -H * .42); c.lineTo(at * .4, -H * .84); c.closePath(); c.fillStyle = PAPER; c.fill(); c.lineWidth = 3; c.lineJoin = 'round'; c.strokeStyle = INK; c.stroke(); line(c, [[s * W2 * .82, -H * .12], [s * W2 * .7, -H * .4]], 1.5, INK, .3); } line(c, [[-5, -H - 5], [0, -H], [5, -H - 6]], 3, INK, .6); c.globalAlpha = was; }
    }
    if (p.vol) { const v = p.vol, u = v.t; const n = v.mute ? 0 : 1 + Math.round(v.level * 3); for (let i = 0; i < n; i++) { const g = clamp(u * 5 - i * .6), o = (1 - smooth(u, .9, 1.5)) * g; if (o < .02) continue; c.globalAlpha = was * o; const R = 13 + i * 11 + g * 4, x = p.dir * w * .72, y = -h * .55, pts = [-.62, -.3, 0, .3, .62].map(b => [x + p.dir * Math.cos(b) * R, y + Math.sin(b) * R]); line(c, pts, 3.2, INK, .4); } c.globalAlpha = was; }
  }
  // On the head: x, y is the middle of the face, d half the distance between the eyes, r an eye.
  function head(c, p, h) {
    const q = p.q; if (q.blep > .04) { const k = q.blep, y = h.y + h.r + 7; c.save(); c.translate(h.x + 2.2, y); shape(c, [[[0, 0, 2.4], [0, 4.4 * k, 3.1]]], '#ff8fa6', { lw: 1.5, seed: 9, keep: 1 }); c.restore(); }
    if (p.vol && p.vol.mute) { const y = h.y + h.r + 6, k = 1 - smooth(p.vol.t, 1.2, 1.7); c.save(); c.globalAlpha *= k; [-1, 1].forEach(s => line(c, [[h.x - 7, y - 4 * s], [h.x + 7, y + 4 * s]], 3.4, INK, .8)); c.restore(); }
    if (q.stack > .02) for (let i = 0; i < Math.ceil(q.stack); i++) { const k = clamp(q.stack - i), y = h.top - 7 - i * 12.5 - (1 - k) * 34, x = h.x * .5 + Math.sin(p.t * 2 + i) * i * .8; shape(c, [[[x, y, 7.4]]], '#ff9a3d', { lw: 2, seed: 30 + i }); line(c, [[x, y - 7], [x + 3, y - 10]], 2.2, '#4fae5c', .6); }
    if (p.dizzy > .02) for (let i = 0; i < 4; i++) { const u = p.t * 5 + i * TAU / 4, x = h.x + Math.cos(u) * (h.w + 9), y = h.top - 5 + Math.sin(u) * 5, k = Math.min(1, p.dizzy); line(c, [[x - 4 * k, y], [x + 4 * k, y]], 2.2, INK, .7); line(c, [[x, y - 4 * k], [x, y + 4 * k]], 2.2, INK, .7); }
  }

  /* ---------- deciding which reaction to show ----------
     Tell it what is known; it answers with one reaction, or null. Short peaks do nothing, and warnings are shown for a while, not for ever. */
  function senses() {
    let hot = 0, busy = false, wasCharging, charge = 0, low = 0, lowAt = -1e9, now = 0;
    return function tell(s, dt) {
      now += dt; const load = s.cpu === undefined || s.cpu === null ? 0 : s.cpu; hot = load > .85 ? hot + dt : load < .65 ? hot - dt * 1.5 : hot; hot = clamp(hot, 0, 8); if (hot >= 6) busy = true; if (hot <= .5) busy = false;
      if (s.battery !== undefined && s.battery !== null) { if (s.charging && wasCharging === false) charge = 12; wasCharging = !!s.charging; charge = s.charging ? Math.max(0, charge - dt) : 0; if (!s.charging && s.battery <= .15 && now - lowAt > 300) { lowAt = now; low = 14; } low = s.charging ? 0 : Math.max(0, low - dt); }
      if (s.focus) return { k: 'focus' }; if (charge) return { k: 'charge', level: s.battery }; if (low) return { k: 'low', level: s.battery }; if (busy) return { k: 'busy', level: load }; if (s.music) return { k: 'music', level: s.level === undefined ? .6 : s.level }; return null;
    };
  }

  Object.assign(Pets.Pet.prototype, { react(k, o) { return react(this, k, o); }, volume(l, was) { volume(this, l, was); }, perform(n) { return perform(this, n); } });
  root.Antics = { HABITS, WHO, MODES, about, of, kindOf, next, perform, react, holds, step, under, over, head, senses };
  Pets.antics = root.Antics;
})(globalThis);
