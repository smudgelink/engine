# Smudgel engine

Ink animals that walk beside the pointer. Every animal is drawn with brush strokes on a canvas, and each kind has its own walk, habits and sleep. About a hundred kinds are built in, 42 habits are shared out among them, and every one of them can dance.

![Animals standing, jumping, landing and asleep](images/animals.png)

## One line on any page

```html
<script src="https://cdn.jsdelivr.net/npm/@smudgelink/engine/embed.js" data-animal="cat"></script>
```

| Attribute | What it takes |
|---|---|
| `data-animal` | `cat` `dog` `mouse` `rabbit` `duck` `frog` `capybara` `spider`, or a built one such as `owl`, `whale`, `dragon` |
| `data-coat` | a colour word, such as `ginger` |
| `data-size` | 50 to 200; 100 is normal |
| `data-pet` | the address of a `.smudgel` file made in the studio |

The animal never blocks a click. Visitors who ask their system for less motion get one that sits still. Nothing is sent anywhere; the line loads this package and GSAP from the CDN.

## In code

```js
import '@smudgelink/engine';
const world = { W: 1440, H: 900, px: 0, py: 0, vx: 0, vy: 0, has: true, sv: 0, spot: '#8ecdf7', reduce: false };
const pet = new Pets.Pet('cat', world, 1);
pet.dress({ animal: 'cat', coat: 'white', parts: { ears: 'ginger', tail: 'black' } });
pet.place(200, 400);
// every frame, with dt in seconds:
[pet.tx, pet.ty] = Pets.heel(pet, world); pet.lead = pet.keen;
pet.update(dt); pet.draw(context);
```

Habits and reactions:

```js
pet.perform();                                   // one of its own habits; pet.perform('owl') for a certain one
pet.react('music', { level: .7, tempo: 112 });   // also 'busy', 'low', 'charge', 'focus'; pet.react(null) ends it
pet.volume(.9, .4);                              // it swells with the loudness, and shrinks when it drops

const tell = Antics.senses();                    // turns raw numbers into a reaction, without flicker
const r = tell({ cpu: .93, battery: .4, charging: false, music: false, focus: false }, dt);
pet.react(r && r.k, r || undefined);
```

The engine measures nothing itself. It is told numbers and acts on them.

The files set globals (`Ink`, `Looks`, `Kinds`, `Pets`, `Drawn`, `PetFile`, `Trace`, `Antics`, `Toys`), so the same ones run from a script tag, in Node and in the desktop app.

| File | What it does |
|---|---|
| `ink.js` | Brush shapes and lines |
| `look.js` | Colours, sizes, moods, parts and things to wear |
| `pets.js` | Eight hand-built animals, how all of them move, and which part is under a point |
| `kinds.js`, `made.js` | Animals built from parts, from ant to zebra |
| `drawn.js`, `trace.js` | Turn a drawing, or a picture of one, into a moving animal |
| `antics.js` | Habits, dances, and reactions to music, loudness, load, battery and quiet time |
| `toys.js` | A paper ball, a firefly, a thread and an inkpot |
| `petfile.js` | Reads, checks and writes the pet file |

## The pet file

Layout 1 is every animal in whole colours. Layout 2 adds a colour per part (`look.parts`) and an expression for the eyes (`look.eyes`), and is written only when an animal has one of them, so older files keep their fingerprint and their signature. An older reader refuses a layout 2 file instead of showing the wrong colours.

## Tests

`npm install`, then `npm test`.

## Licence

No licence has been chosen yet. Until there is a `LICENSE` file, all rights are reserved. GSAP is installed separately and has its own licence.
