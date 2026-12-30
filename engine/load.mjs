// Loads the engine without a page: import './load.mjs' and use Ink, Looks, Pets, Drawn, PetFile, Trace and gsap.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); globalThis.gsap = require('gsap').gsap;
await import('./ink.js'); await import('./look.js'); await import('./kinds.js'); await import('./pets.js'); await import('./made.js'); await import('./drawn.js'); await import('./petfile.js'); await import('./trace.js'); await import('./antics.js'); await import('./toys.js');
