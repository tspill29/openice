// Every region the dataset covers. Adding a state means adding a module here
// and nothing else: scripts/seed.mjs loops this list.
import { region as co } from './us-co.mjs';
import { region as il } from './us-il.mjs';
import { region as ma } from './us-ma.mjs';
import { region as mi } from './us-mi.mjs';
import { region as mn } from './us-mn.mjs';
import { region as ny } from './us-ny.mjs';
import { region as wi } from './us-wi.mjs';

export const regions = [co, il, ma, mi, mn, ny, wi];
