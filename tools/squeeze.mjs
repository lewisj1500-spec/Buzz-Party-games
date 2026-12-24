// The largest models lie in assets/models twice: as they are, and squeezed (.glb.gz) for browsers that can unpack them (src/shared/fetch.js, thin). Run this whenever one of them has changed; tools/lint.mjs says so when it was forgotten.
// node tools/squeeze.mjs          writes what is missing or out of date
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { SQUEEZED } from '../src/shared/fetch.js';
const dir = new URL('../assets/models/', import.meta.url).pathname;
/** the files that should lie there squeezed and do not, or no longer fit: the end of a .gz holds the checksum and the length of what is inside */
export function stale() {
  return fs.readdirSync(dir).filter((f) => f.endsWith('.glb') && SQUEEZED.test(f.slice(0, -4))).filter((f) => { const z = path.join(dir, f + '.gz'); if (!fs.existsSync(z)) return true; const a = fs.readFileSync(path.join(dir, f)), b = fs.readFileSync(z); return b.readUInt32LE(b.length - 4) !== a.length || b.readUInt32LE(b.length - 8) !== crc(a); });
}
let table = null;
function crc(b) { if (zlib.crc32) return zlib.crc32(b); if (!table) table = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; }); let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = table[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) {
  for (const f of stale()) { const a = fs.readFileSync(path.join(dir, f)), z = zlib.gzipSync(a, { level: 9 }); fs.writeFileSync(path.join(dir, f + '.gz'), z); console.log(f, Math.round(a.length / 1024), '→', Math.round(z.length / 1024), 'KB'); }
  for (const f of fs.readdirSync(dir)) if (f.endsWith('.glb.gz') && !(fs.existsSync(path.join(dir, f.slice(0, -3))) && SQUEEZED.test(f.slice(0, -7)))) { fs.unlinkSync(path.join(dir, f)); console.log(f, 'gone'); }
}
