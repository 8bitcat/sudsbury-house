// Alla rummens målningar (en fil per rum). Varje modul exporterar items, fixes, spots, paint(P, k) och anim(c, t, k).
import * as hall from './hall.js';
import * as kitchen from './kitchen.js';
import * as bath from './bath.js';
import * as guest from './guest.js';
import * as living from './living.js';
import * as library from './library.js';
import * as attic from './attic.js';
import * as garden from './garden.js';
import * as beach from './beach.js';
import * as lighthouse from './lighthouse.js';
export const ART = { hall, kitchen, bath, guest, living, library, attic, garden, beach, lighthouse };
