// Every round in the game, and how a show is put together.
import { shuffle } from '../../shared/util.js';
import warmup from './warmup.js';
export const ROUNDS = [warmup];
const byId = (id) => ROUNDS.find((r) => r.id === id);
export function buildShow(settings, count) { return [warmup]; }
