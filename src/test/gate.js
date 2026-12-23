import { unlock } from '../shared/lock.js';
unlock().then(() => import('./main.js'));
