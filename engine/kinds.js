/* Animals beyond the eight on the shelf. Each one is a body plan plus parts, so a butterfly is built as a butterfly.
   KINDS holds hand-tuned recipes. An animal that is not listed arrives as parts, and only parts listed here are accepted. */
(function (root) {
  const PARTS = {
    build: ['flutter', 'bug', 'bird', 'beast', 'fish', 'long', 'jelly', 'snail', 'crab'],
    move: ['walk', 'hop', 'fly', 'swim', 'slither'],
    ears: ['none', 'round', 'big', 'pointy', 'long', 'side', 'floppy', 'tuft'],
    nose: ['button', 'pig', 'trunk', 'beak', 'hook', 'bill', 'long', 'none'],
    top: ['none', 'horns', 'antlers', 'unicorn', 'nubs', 'antennae', 'crest', 'comb', 'mane', 'hair', 'frills', 'fin'],
    tail: ['none', 'short', 'long', 'bushy', 'tuft', 'fan', 'fluke', 'fin', 'thick'],
    wings: ['none', 'butterfly', 'clear', 'bird', 'bat', 'shell'],
    skin: ['plain', 'stripes', 'spots', 'patches', 'mask', 'belly', 'rings', 'shell', 'wool', 'spines'],
    neck: ['short', 'long'], legs: ['short', 'normal', 'long'], shape: ['round', 'slim', 'chubby'],
  };
  const BASE = { move: 'walk', ears: 'none', nose: 'button', top: 'none', tail: 'none', wings: 'none', skin: 'plain', neck: 'short', legs: 'normal', shape: 'round' };
  const MOVE = { flutter: 'fly', fish: 'swim', jelly: 'swim', long: 'slither' };
  // name: build coat marks [part words]. A word sets the part named before the colon.
  const SRC = `
butterfly: flutter orange purple wings:butterfly top:antennae
moth: flutter cream tan wings:butterfly top:antennae skin:rings
bat: flutter charcoal lavender wings:bat ears:pointy
bee: bug yellow black move:fly wings:clear top:antennae skin:stripes
wasp: bug gold black move:fly wings:clear top:antennae skin:stripes shape:slim
fly: bug charcoal turquoise move:fly wings:clear skin:plain
firefly: bug charcoal yellow move:fly wings:clear top:antennae skin:belly
dragonfly: bug turquoise navy move:fly wings:clear shape:slim skin:rings
ladybug: bug red black wings:shell top:antennae skin:spots
beetle: bug teal navy wings:shell top:horns
ant: bug maroon chocolate shape:slim top:antennae
cockroach: bug brown chocolate wings:shell
mantis: bug lime green top:antennae shape:slim legs:long
cricket: bug lime green move:hop shape:slim top:antennae legs:long
owl: bird brown cream move:fly ears:tuft nose:beak skin:belly tail:short legs:short
penguin: bird navy white nose:beak skin:belly legs:short tail:short
chicken: bird white red nose:beak top:comb tail:fan
rooster: bird ginger red nose:beak top:comb tail:fan
chick: bird yellow orange nose:beak legs:short top:hair shape:chubby
parrot: bird green red move:fly nose:hook top:crest tail:long skin:belly legs:short
crow: bird charcoal grey move:fly nose:beak tail:short
pigeon: bird silver teal move:fly nose:beak tail:short skin:belly
eagle: bird chocolate white move:fly nose:hook tail:fan skin:mask
swan: bird white silver nose:bill neck:long tail:short legs:short
flamingo: bird pink rose nose:hook neck:long legs:long tail:short
ostrich: bird charcoal white nose:bill neck:long legs:long tail:fan
peacock: bird blue green nose:beak top:crest tail:fan
turkey: bird chocolate red nose:beak top:comb tail:fan shape:chubby
fox: beast orange white ears:pointy nose:long tail:bushy skin:belly
wolf: beast grey white ears:pointy nose:long tail:bushy skin:belly
bear: beast brown tan ears:round nose:long tail:short shape:chubby legs:short
polar_bear: beast white silver ears:round nose:long tail:short shape:chubby legs:short
panda: beast white black ears:round tail:short shape:chubby legs:short skin:mask
red_panda: beast ginger chocolate ears:pointy tail:bushy skin:mask legs:short
raccoon: beast grey charcoal ears:round tail:bushy skin:mask
skunk: beast charcoal white ears:round tail:bushy skin:stripes legs:short
badger: beast grey black ears:round tail:short skin:mask legs:short
lion: beast gold brown ears:round nose:long top:mane tail:tuft
tiger: beast orange black ears:round nose:long tail:long skin:stripes
leopard: beast gold chocolate ears:round nose:long tail:long skin:spots
cheetah: beast yellow black ears:round tail:long skin:spots shape:slim legs:long
elephant: beast silver pink ears:big nose:trunk tail:tuft shape:chubby legs:short
giraffe: beast yellow brown ears:side nose:long top:nubs tail:tuft neck:long legs:long skin:patches
zebra: beast white black ears:long nose:long top:hair tail:tuft skin:stripes
horse: beast brown chocolate ears:pointy nose:long top:hair tail:tuft legs:long
donkey: beast grey cream ears:long nose:long top:hair tail:tuft
unicorn: beast white pink ears:pointy nose:long top:unicorn tail:bushy legs:long
cow: beast white black ears:side nose:pig top:nubs tail:tuft skin:patches shape:chubby
pig: beast pink rose ears:floppy nose:pig tail:short shape:chubby legs:short
sheep: beast white cream ears:side skin:wool shape:chubby legs:short
goat: beast cream tan ears:side nose:long top:horns tail:short
deer: beast tan cream ears:side nose:long top:antlers tail:short skin:spots legs:long
moose: beast chocolate tan ears:side nose:long top:antlers tail:short legs:long
buffalo: beast chocolate cream ears:side nose:pig top:horns tail:tuft shape:chubby
camel: beast tan brown ears:round nose:long tail:tuft neck:long legs:long
llama: beast cream tan ears:long nose:long tail:short neck:long top:hair
hippo: beast lavender pink ears:round nose:pig tail:short shape:chubby legs:short
rhino: beast grey cream ears:side nose:long top:unicorn tail:tuft shape:chubby legs:short
monkey: beast brown beige ears:round tail:long skin:mask
gorilla: beast charcoal grey ears:round skin:mask shape:chubby legs:short
sloth: beast tan chocolate skin:mask shape:chubby legs:short
koala: beast grey white ears:big tail:none shape:chubby legs:short skin:belly
kangaroo: beast tan cream move:hop ears:long nose:long tail:thick skin:belly
squirrel: beast ginger cream move:hop ears:tuft tail:bushy skin:belly legs:short
hamster: beast ginger white ears:round tail:short shape:chubby legs:short skin:belly
guinea_pig: beast white ginger ears:floppy shape:chubby legs:short skin:patches
otter: beast brown cream ears:round tail:thick skin:belly legs:short shape:slim
beaver: beast brown chocolate ears:round tail:thick legs:short shape:chubby
hedgehog: beast beige brown ears:round nose:long skin:spines legs:short
porcupine: beast tan charcoal ears:round skin:spines legs:short
turtle: beast lime green tail:short skin:shell legs:short
lizard: beast green yellow tail:thick skin:spots legs:short shape:slim
chameleon: beast mint purple tail:thick top:crest skin:stripes legs:short
crocodile: beast green lime nose:long tail:thick skin:rings legs:short shape:slim
axolotl: beast pink rose top:frills tail:fin nose:none legs:short shape:slim
dinosaur: beast mint teal tail:thick top:crest skin:spots neck:long shape:chubby
dragon: beast purple gold tail:thick top:horns wings:bat nose:long skin:belly
fish: fish turquoise yellow tail:fin
goldfish: fish orange peach tail:fin shape:chubby
clownfish: fish orange white tail:fin skin:stripes
shark: fish sky white tail:fin top:fin skin:belly
whale: fish blue white tail:fluke skin:belly shape:chubby
dolphin: fish teal white tail:fluke top:fin nose:long skin:belly shape:slim
narwhal: fish lavender white tail:fluke top:unicorn skin:belly shape:chubby
pufferfish: fish yellow brown tail:fin skin:spines shape:chubby
seal: fish silver white tail:fluke skin:belly shape:slim
snake: long lime green skin:rings shape:slim
worm: long pink rose shape:slim skin:rings
caterpillar: long lime yellow top:antennae shape:chubby skin:rings
eel: long teal yellow move:swim skin:spots shape:slim
octopus: jelly rose peach skin:spots
squid: jelly peach rose top:fin
jellyfish: jelly lavender pink skin:spots shape:slim
snail: snail beige ginger top:antennae
crab: crab red peach
lobster: crab maroon orange tail:fan`;
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k), KINDS = {}, COLOR = {};
  for (const l of SRC.trim().split('\n')) { const [name, rest] = l.split(': '), [build, coat, marks, ...more] = rest.split(' '), o = { ...BASE, build, move: MOVE[build] || 'walk' }; more.forEach(w => { const [k, v] = w.split(':'); o[k] = v; }); KINDS[name] = o; COLOR[name] = [coat, marks]; }
  // Other everyday names for animals that are already here.
  const SAME = { bumblebee: 'bee', honeybee: 'bee', hornet: 'wasp', ladybird: 'ladybug', roach: 'cockroach', praying_mantis: 'mantis', grasshopper: 'cricket', raven: 'crow', dove: 'pigeon', hawk: 'eagle', falcon: 'eagle', hen: 'chicken', bird: 'parrot', songbird: 'parrot', emu: 'ostrich', pony: 'horse', piglet: 'pig', boar: 'pig', bull: 'buffalo', bison: 'buffalo', ox: 'buffalo', yak: 'buffalo', lamb: 'sheep', ram: 'goat', reindeer: 'deer', fawn: 'deer', alpaca: 'llama', ape: 'gorilla', chimpanzee: 'monkey', orangutan: 'gorilla', jaguar: 'leopard', panther: 'leopard', chipmunk: 'squirrel', tortoise: 'turtle', gecko: 'lizard', iguana: 'lizard', alligator: 'crocodile', dino: 'dinosaur', trex: 'dinosaur', orca: 'whale', cobra: 'snake', python: 'snake', earthworm: 'worm', hippopotamus: 'hippo', rhinoceros: 'rhino' };
  const slug = s => (typeof s === 'string' ? s.toLowerCase().trim().replace(/[\s-]+/g, '_') : '');
  const kind = s => { const k = slug(s); return has(KINDS, k) ? k : has(SAME, k) ? SAME[k] : null; };
  const made = k => ({ kind: k, coat: COLOR[k][0], marks: COLOR[k][1], ...KINDS[k] });
  // Keeps a body whose every part is known here; anything else falls back to the plain part. Null without a body plan.
  function clean(o, colors) {
    if (!o || typeof o !== 'object' || !PARTS.build.includes(o.build)) return null; const k = slug(o.kind), out = { kind: /^[a-z][a-z_]{1,23}$/.test(k) ? k : 'animal', coat: has(colors, o.coat) ? o.coat : 'tan', marks: has(colors, o.marks) ? o.marks : 'cream' };
    for (const p in PARTS) out[p] = PARTS[p].includes(o[p]) ? o[p] : p === 'move' && MOVE[o.build] || BASE[p]; if (out.build === 'flutter' && !['butterfly', 'bat', 'clear'].includes(out.wings)) out.wings = 'butterfly'; return out;
  }
  // Which set of habits it has: used for words, sounds and how the page gives way.
  const habit = m => (['fly', 'swim'].includes(m.move) ? m.move : m.move === 'hop' ? 'hop' : 'walk');
  root.Kinds = { PARTS, KINDS, COLOR, kind, made, clean, habit, slug };
})(globalThis);
