// The password screen in front of the TV page and the test page. Phones that join with a code never see it.
// It keeps casual visitors out; the files themselves are public, so it is a front door, not a safe.
const SALT = '46d733d6989d54054b2cc5dc36a5ae01', HASH = '301afc5d2f04d23d749eda91cbca1a6fa2e3bfb417fc009bfc333402341da9fa', ROUNDS = 600000, KEY = 'pq.lock';
const hex = (buf) => Array.from(new Uint8Array(buf), (b) => (b < 16 ? '0' : '') + b.toString(16)).join(''), bytes = (s) => new TextEncoder().encode(s);
const slow = async (pw) => hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(SALT), iterations: ROUNDS }, await crypto.subtle.importKey('raw', bytes(pw), 'PBKDF2', false, ['deriveBits']), 256));
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } };
let here = null; // for browsers that keep nothing

/** What the private relay checks before it spends anything; never the password itself. */
export const pass = () => { const k = read() || here; return k && k.s === SALT ? k.t : ''; };

/** Resolves once this device may see the page. */
export async function unlock() {
  if (pass() || (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !/[?&]lock\b/.test(location.search))) return;
  const css = document.createElement('style'); css.textContent = `
@font-face{font-family:Gabarito;font-weight:800;src:url(assets/fonts/gabarito-latin-800-normal.woff2) format("woff2");font-display:swap}
#lock{position:fixed;inset:0;z-index:99;display:flex;align-items:center;justify-content:center;background:#12161f;color:#f3efe6;font:500 clamp(16px,1.7vmax,30px)/1.45 system-ui,sans-serif;padding:1.2em}
#lock form{width:100%;max-width:21em}
#lock h1{font:800 2.9em/1 Gabarito,system-ui,sans-serif;margin:0 0 .35em;letter-spacing:-.01em}
#lock p{margin:0 0 1.3em;color:#b9bdc7}
#lock label{display:block;font-weight:600;margin-bottom:.4em}
#lock .row{display:flex;background:#fff;border-radius:.4em;overflow:hidden}
#lock input{flex:1;min-width:0;border:0;background:none;color:#12161f;font:inherit;padding:.7em .8em;outline:0}
#lock .row:focus-within{box-shadow:0 0 0 .18em #f5b81c}
#lock .row button{border:0;background:none;color:#4a5160;font:600 .85em system-ui,sans-serif;padding:0 1em}
#lock .go{text-align:center;margin-top:.8em;width:100%;border:0;border-radius:.4em;background:#f5b81c;color:#12161f;font:700 1em system-ui,sans-serif;padding:.8em}
#lock button:focus-visible{outline:.15em solid #fff;outline-offset:.1em}
#lock .go:disabled{opacity:.6}
#lock .no{min-height:1.5em;margin:.7em 0 0;color:#ff9d8a}`;
  const box = document.createElement('div'); box.id = 'lock';
  box.innerHTML = '<form><h1>Kerfuffle!</h1><p>This is a private game. Phones join by scanning the code on the TV, without a password.</p><label for="lockpw">Password</label><div class="row"><input id="lockpw" type="password" autocomplete="current-password" autocapitalize="off" autocorrect="off" spellcheck="false"><button type="button">Show</button></div><button class="go">Open the game</button><p class="no" role="alert"></p></form>';
  document.head.appendChild(css); document.body.appendChild(box);
  const form = box.querySelector('form'), field = box.querySelector('input'), show = box.querySelector('.row button'), go = box.querySelector('.go'), no = box.querySelector('.no'); field.focus();
  show.onclick = () => { const on = field.type === 'password'; field.type = on ? 'text' : 'password'; show.textContent = on ? 'Hide' : 'Show'; field.focus(); };
  await new Promise((done) => { form.onsubmit = async (e) => {
    e.preventDefault(); const pw = field.value.trim(); if (!pw || go.disabled) return; go.disabled = true; go.textContent = 'Checking'; no.textContent = '';
    try {
      if (await slow(pw) === HASH) { here = { s: SALT, t: hex(await crypto.subtle.digest('SHA-256', bytes('kerfuffle relay ' + SALT + ' ' + pw))) }; try { localStorage.setItem(KEY, JSON.stringify(here)); } catch (x) { /* asks again next time */ } done(); return; }
      no.textContent = 'That password is not right. Capital letters matter.';
    } catch (x) { no.textContent = 'This browser cannot check the password. Open the https address.'; }
    go.disabled = false; go.textContent = 'Open the game'; field.select();
  }; });
  box.remove(); css.remove();
}
