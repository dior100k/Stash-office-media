// Live mode: the server owns accounts, balances, prices and trades. This file only displays them.
// With config.js left blank the site runs as the old offline preview.
(async () => {
const cfg = window.STASH || {};
if (!cfg.url || !cfg.key) return;
window.LIVE = true;
if (!window.supabase) await new Promise((ok, no) => { const s = document.createElement('script');
  s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2'; s.onload = ok; s.onerror = no; document.head.append(s); });
// On the site's own domain Google sends people straight back here, so its screen names stashcash.us
// instead of the database address. Other addresses keep the ordinary sign-in.
const OWN = !!cfg.googleClientId && /^(www\.)?stashcash\.us$/.test(location.hostname);
let fromGoogle = null;
if (OWN && /[#&](id_token|state)=/.test(location.hash)) {
  fromGoogle = new URLSearchParams(location.hash.slice(1));
  history.replaceState(null, '', location.pathname + location.search);
}
const db = window.supabase.createClient(cfg.url, cfg.key);
if (fromGoogle) {
  let sent = null;
  try { sent = JSON.parse(sessionStorage.getItem('stashGoogle')); sessionStorage.removeItem('stashGoogle'); } catch (e) {}
  // only an answer to a sign-in started in this tab is accepted
  if (fromGoogle.get('id_token') && sent && fromGoogle.get('state') === sent.state) {
    const { error } = await db.auth.signInWithIdToken({ provider: 'google', token: fromGoogle.get('id_token'), nonce: sent.nonce });
    if (error) toast(error.message);
  } else if (fromGoogle.get('error') !== 'access_denied') toast('Sign in didn’t finish. Please try again');
}
const random = () => Array.from(crypto.getRandomValues(new Uint8Array(24)), b => b.toString(16).padStart(2, '0')).join('');
async function google() {
  const state = random(), nonce = random();
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(nonce)));
  sessionStorage.setItem('stashGoogle', JSON.stringify({ state, nonce }));
  location.assign('https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id: cfg.googleClientId,
    redirect_uri: location.origin + '/', response_type: 'id_token', scope: 'openid email profile', prompt: 'select_account',
    state, nonce: Array.from(hash, b => b.toString(16).padStart(2, '0')).join('') }));
}
const ref = new URLSearchParams(location.search).get('ref');
try { if (ref) localStorage.setItem('stashRef', ref); } catch (e) {}
const savedRef = () => { try { return ref || localStorage.getItem('stashRef'); } catch (e) { return ref; } };
let role = 'user', frozen = false, shownRole = null;
let canDeposit = true, paid = false;

const target = {}, byId = new Map(), seen = new Set();
let user = null, first = true, queue = Promise.resolve(), wanted = null;

// one server call at a time, so an older answer can never overwrite a newer one
const run = job => { const r = queue.then(job); queue = r.catch(e => /banned/i.test(e.message) ? banned() : toast(e.message || 'Connection problem')); return r; };
const rpc = async (name, args) => { const { data, error } = await db.rpc(name, args); if (error) throw error; return data; };
// Crypto markets use real prices. REF is the price that sits at 100 chart units for this visit.
const REF = {}, now = {};
window.LIVEM = {};
const SRC = {};
const unit = (m, v) => REF[m] ? 100 + 2000 * (v / REF[m] - 1) : +v;
async function quotes() {
  const d = await rpc('quotes_all');
  for (const [m, q] of Object.entries(d)) {
    if (!REF[m]) { REF[m] = M[m][3] = q.price; LIVEM[m] = true; }
    now[m] = q.price; SRC[m] = q.source; M[m][4] = q.open ? +((q.price / q.open - 1) * 100).toFixed(2) : 0;
  }
  listPrices();
}
// Airbnb and Accenture have no price source good enough to trade on, so they are not offered
document.head.insertAdjacentHTML('beforeend', '<style>' + M.map((m, i) => ['ABNB', 'ACN'].includes(m[0]) ? '#list [data-m="' + i + '"]' : '').filter(Boolean).join(',') + '{display:none!important}</style>');
function listPrices() {
  document.querySelectorAll('#list [data-m]').forEach(row => {
    const m = row.dataset.m, cell = row.querySelector('.r'); if (!cell) return;
    if (!now[m]) { cell.style.visibility = 'hidden'; return; }
    cell.style.visibility = '';
    cell.firstChild.textContent = fmt(now[m]);
    const c = M[m][4], el = cell.lastElementChild; if (el && el.tagName !== 'BR') { el.textContent = (c > 0 ? '+' : '') + c.toFixed(2) + '%'; el.style.color = c < 0 ? 'var(--down)' : 'var(--g)'; }
  });
}
new MutationObserver(listPrices).observe($('list'), { childList: true });
setInterval(() => { if (!document.hidden) run(quotes); }, 5000);
run(quotes);
// 1D, 1W, 1M and 3M show real Coinbase candles. The live chart keeps running underneath.
window.PAST = null;
let span = 'Live';
const spans = [...document.querySelectorAll('#asset .seg button')].filter(b => /^(Live|1D|1W|1M|3M)$/.test(raw(b)));
async function past(name) {
  const m = cur;
  const d = name === 'Live' ? null : await rpc('candles', { p_market: m, p_span: name });
  if (m !== cur || name !== span) return;
  if (name !== 'Live' && !d) return toast('History is still loading. Try again in a moment');
  if (!REF[m]) await quotes();
  PAST = d && d.map(([, o, h, l, c]) => ({ id: ++uid, o: unit(m, o), h: unit(m, h), l: unit(m, l), c: unit(m, c), v: .5 }));
  spans.forEach(b => b.classList.toggle('on', raw(b) === name));
}
spans.forEach(b => { b.disabled = false; b.onclick = () => { span = raw(b); run(() => past(span)); }; });
// keeps the chosen history current
setInterval(() => { if (span !== 'Live' && !document.hidden && !$('asset').hidden) run(() => past(span)); }, 60000);
const local = t => { const q = byId.get(t.id) || {}; byId.set(t.id, q);
  return Object.assign(q, { id: t.id, m: t.market, dir: t.dir, entry: unit(t.market, t.entry), amt: +t.amt, mult: t.mult, fee: +t.fee_pct || 0, t: Date.parse(t.opened_at), hold: t.held }); };

async function refresh() {
  if (!user) return;
  if (!Object.keys(REF).length) await quotes();
  const d = await rpc('sync', { p_market: cur });
  if (!user) return;
  for (const [m, v] of Object.entries(d.prices)) { if (v == null) continue; const p = unit(m, v); target[m] = p; if (+m !== cur) saved[m] = { price: p }; }
  balance = +d.balance; canDeposit = d.can_deposit; role = d.role; frozen = d.frozen; paid = d.paid;
  $('uname').hidden = !!d.username; window.stashMe = { name: d.username || '', email: user.email || '' };
  gates();
  if (role !== shownRole) roleChanged();
  trades = d.open.map(local);
  const closed = d.closed;
  const news = closed.filter(t => !seen.has(t.id)); news.forEach(t => seen.add(t.id));
  pos = focus();
  if (first) { first = false;
    $('hist').innerHTML = closed.map(t => `<div class="row"><span>${M[t.market][0]}</span><span>${money(+t.pnl)}</span></div>`).join('') || '<p>No closed trades yet.</p>';
  } else {
    const lost = news.filter(t => t.reason === 'autoclose' || t.reason === 'held_loss').map(local), out = news.filter(t => t.reason === 'cashout');
    if (news.some(t => t.reason.startsWith('admin'))) toast('A trade was closed by the Stash team');
    if (lost.length) { const t = news.find(t => t.reason === 'autoclose') || news[0], q = local(t);
      showLoss(lost, q, t.exit == null ? t.exit : unit(t.market, t.exit)); }
    else if (out.length) showCashOut(local(out[0]), +out[0].pnl);
  }
  positions(); hud();
}

// the chart shows the latest real price as it is. A candle lasts 6 seconds, and longer while the price stands still, so there are no empty stretches
tick = () => {
  if (!user || target[cur] === undefined || !bars.length) return;
  const end = bars[bars.length - 1], fresh = end.h > end.l && performance.now() - barAt >= barMs(); if (fresh) { pattern(); newBar(); }
  price = target[cur];
  const b = bars[bars.length - 1]; b.c = price; b.h = Math.max(b.h, price); b.l = Math.min(b.l, price);
  track(fresh); hud();
};

async function load(i) {
  if (!REF[i]) await quotes();
  const h = (await rpc('history', { p_market: i }) || []).map(v => unit(i, v));
  if (i !== cur || !h.length) return;
  bars = []; boxes = []; trend = 0;
  for (let k = 0; k < h.length; k += 3) { const g = h.slice(k, k + 3), o = k ? h[k - 1] : g[0];
    const top = Math.max(o, ...g), low = Math.min(o, ...g); if (top > low) bars.push({ id: ++uid, o, h: top, l: low, c: g[g.length - 1], v: Math.random() }); }
  price = target[i] = h[h.length - 1]; barAt = performance.now();
  bars.push({ id: ++uid, o: price, h: price, l: price, c: price, v: .5 });
  if (bars.length < 70) { // a very quiet market: earlier candles from today fill the rest of the chart
    const d = await rpc('candles', { p_market: i, p_span: '1D' }).catch(() => null), until = Date.now() / 1000 - 2700; if (i !== cur || !d) return;
    const old = d.filter(b => b[0] < until && b[2] !== b[3]).slice(-(70 - bars.length)); let id = bars[0].id - old.length;
    bars = [...old.map(([, o, x1, x2, c]) => ({ id: id++, o: unit(i, o), h: unit(i, Math.max(x1, x2)), l: unit(i, Math.min(x1, x2)), c: unit(i, c), v: .5 })), ...bars];
  }
}

view = i => {
  if (i !== cur) saved[cur] = { price: target[cur] ?? price };
  cur = i; price = target[i] ?? 100; boxes = [];
  span = 'Live'; PAST = null; spans.forEach(b => b.classList.toggle('on', raw(b) === 'Live'));
  bars = Array.from({ length: 2 }, () => ({ id: ++uid, o: price, h: price, l: price, c: price, v: .5 }));
  run(() => load(i));
  $('name').innerHTML = icon(M[i][0]) + `<span class="grow">${M[i][0]}<br><small>${M[i][1]}</small></span>`;
  tell(i);
  $('open').disabled = M[i][4] === null; $('open').textContent = M[i][4] === null ? 'Market closed' : 'Trade';
  show('asset'); hud(); run(refresh);
};

const open = (dir, stake, x, isHeld) => run(async () => {
  const t = await rpc('open_trade', { p_market: cur, p_dir: dir, p_amt: stake, p_mult: x, p_held: isHeld });
  await refresh(); return byId.get(t.id);
});
const stakeNow = () => stake();

// an account that can't deposit keeps the ordinary button
window.canTopUp = () => !user || canDeposit;
$('place').onclick = () => {
  if (broke()) return user ? toDeposit() : askSignIn();
  const stake = stakeNow(), dir = side, x = +$('mul').value;
  if (stake < 1) return toast('No available balance');
  $('sheet').hidden = true;
  open(dir, stake, x, false).then(() => { toast((dir > 0 ? 'Up ' : 'Down ') + M[cur][0] + ' ' + x + 'x opened'); placeFx(dir); }).catch(() => {});
};

cashOut = (q = pos) => {
  if (!q || !trades.includes(q) || q.closing) return;
  q.closing = true;
  run(async () => { await rpc('close_trade', { p_id: q.id }); await refresh(); }).catch(() => { q.closing = false; });
};

holdStart = (e, dir, el) => {
  if (held || !e.isPrimary || free() < 1 || M[cur][4] === null) return;
  const box = c.getBoundingClientRect(), h = held = { id: e.pointerId, dir, on: false, el, x: e.clientX - box.left, y: e.clientY - box.top };
  el?.classList.add('held');
  holdT = setTimeout(() => {
    if (held !== h || free() < 1) return;
    h.on = true; h.at = performance.now(); navigator.vibrate?.(15); side = dir; $('sheet').hidden = true;
    const x = +$('mul').value;
    open(dir, stakeNow(), x, true).then(q => {
      h.trade = q;
      if (held !== h) { releasedAt = Date.now(); return q && cashOut(q); }   // let go before the server answered
      toast((dir > 0 ? 'Long ' : 'Short ') + M[cur][0] + ' ' + x + 'x. Let go to cash out'); placeFx(dir);
    }).catch(() => {});
  }, 120);
};

// Deposits use the Deposit and Transfer Crypto screens. USDC on Solana to the owner's wallet;
// an admin checks each transaction before credits are added.
document.querySelectorAll('.depo').forEach(b => b.onclick = () => cfg.deposits ? (user ? $('modal').hidden = false : askSignIn()) : toast('Deposits aren’t open yet'));
$('add').onclick = () => document.querySelector('.depo').onclick();
document.body.insertAdjacentHTML('beforeend', `<div id="vfy" role="dialog" aria-label="Verification" hidden><form class="box">
<header><button type="button" id="vb" aria-label="Back">←</button><b>Verification</b><button type="button" id="vc" aria-label="Close">✕</button></header>
<p>After sending, enter the details here. Credits are added once we check the transaction.</p>
<input id="vamt" type="number" min="10" max="10000" step="any" required placeholder="Amount sent (USDC)" aria-label="Amount sent in USDC">
<input id="vtx" required autocomplete="off" autocapitalize="off" placeholder="Transaction signature" aria-label="Transaction signature">
<p id="verr" role="alert"></p><button class="go wide" id="vgo">Submit for verification</button></form></div>
<style>#vfy{position:fixed;inset:0;z-index:5;display:flex;overflow:auto;padding:12px;background:#000b}#vfy .box{margin:auto;width:100%;max-width:420px;background:#000;border:1px solid #2c2d30;border-radius:26px;padding:14px 16px 16px;display:grid;gap:12px}
#vfy header{display:flex;align-items:center;justify-content:space-between}#vfy p{margin:0;color:#8d8f96}#vfy input{font:inherit;color:inherit;background:#050608;border:1px solid #2c2d30;border-radius:14px;padding:14px;min-width:0}#verr:empty{display:none}#vfy #verr{color:#ff6b6b}</style>`);
// the address, QR code and amount are shown by coins.js
const options = $('opts').onclick;
$('opts').onclick = e => {
  const o = e.target.closest('.opt'); if (!o) return;
  if (raw(o).includes('Connect Wallet')) return toast('Wallet connect is coming soon');
  if (raw(o).includes('Connect Exchange')) return toast('Coming soon');
  options(e);
};
$('verify').onclick = () => { $('verr').textContent = ''; $('xfer').hidden = true; $('vfy').hidden = false; };
$('vb').onclick = () => { $('vfy').hidden = true; $('xfer').hidden = false; };
$('vc').onclick = () => { $('vfy').hidden = true; };
$('vfy').querySelector('form').onsubmit = async e => {
  e.preventDefault(); $('verr').textContent = ''; $('vgo').disabled = true;
  const { error } = await db.rpc('submit_deposit', { p_amount: +$('vamt').value, p_tx: $('vtx').value });
  $('vgo').disabled = false;
  if (error) { $('verr').textContent = error.message; return; }
  e.target.reset(); $('vfy').hidden = true; toast('Submitted. Credits are added after we check it');
};
$('claim').disabled = true; $('claim').textContent = 'Coming soon';

// account types: normal, affiliate, admin (the server enforces them; this only shows the right screens)
const baseShow = show;
show = id => { if (id === 'board' && user) run(leaderboard); baseShow(id); };
function roleChanged() {
  shownRole = role;
  $('adminlink').hidden = role !== 'admin';
  // everyone gets the short menu; affiliates also get Affiliate; admins get everything
  const m = p => $('menu').querySelector(`[data-p="${p}"]`);
  m('board').hidden = m('rewards').hidden = role !== 'admin'; m('aff').hidden = role === 'user';
}
// the affiliate screens (affiliate.js) talk to the server through this
window.AffAPI = { user: () => user, signIn: () => askSignIn(), rpc };

ranks = () => {};
$('board').querySelector('h2').textContent = 'Leaderboard';
$('board').querySelector('p').textContent = 'Top players.';
$('ranks').innerHTML = '';
async function leaderboard() {
  const l = await rpc('leaderboard');
  $('ranks').innerHTML = l.map((p, i) => `<div class="row"><span>${i + 1}. ${p.you ? 'You' : p.who.replace(/[<>&"]/g, '')}</span><b>${(+p.credits).toLocaleString()}</b></div>`).join('') || '<p>No one is ranked yet.</p>';
}

// Withdrawal opens the Burn page exactly as built. It offers an outside reward, so it is not available
// while credits are being sold. An admin can also pause it per account.
const wd = $('wd').onclick;
// Withdrawal: hidden while credits are sold, for accounts that have bought, and for Public accounts
function gates() {
  $('wd').style.display = cfg.deposits || paid || !canDeposit ? 'none' : '';
  document.querySelectorAll('.depo, #add').forEach(b => { b.style.display = canDeposit ? '' : 'none'; });
}
$('wd').onclick = e => frozen ? toast('Withdrawals are paused on your account') : wd.call($('wd'), e);
gates();

// every player picks a username before playing; it is what other players see
document.body.insertAdjacentHTML('beforeend', `<div id="uname" role="dialog" aria-label="Pick a username" hidden><form>
<h3>Pick a username</h3><p>Other players see this on the leaderboard. Don’t use your real name or email.</p>
<input id="un" required minlength="3" maxlength="16" pattern="[A-Za-z0-9_]+" autocomplete="off" autocapitalize="off" aria-label="Username">
<label for="ucode">Affiliate code <span>(optional)</span></label><input id="ucode" maxlength="60" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Enter a code">
<p id="uerr" role="alert"></p><button class="go wide">Save</button><button type="button" id="uout">Sign out</button></form></div>
<style>#uname{position:fixed;inset:0;z-index:9;display:flex;overflow:auto;padding:16px;background:#000e}#uname form{margin:auto;width:100%;max-width:380px;display:grid;gap:10px;background:#0b0d0b;border:1px solid #1f3a1a;border-radius:20px;padding:24px}
#uname h3,#uname p{margin:0}#uname label{margin-top:6px}#uname label span{opacity:.6}#un,#ucode{width:100%;box-sizing:border-box;font:inherit;color:inherit;background:#050608;border:1px solid #2c2d30;border-radius:12px;padding:12px}#uerr{color:#ff6b6b;min-height:1em}</style>`);
const bareCode = v => v.trim().replace(/^.*\/r\//, '').replace(/[/?#].*$/, ''); // a pasted affiliate link works too
$('uname').querySelector('form').onsubmit = async e => {
  e.preventDefault(); $('uerr').textContent = '';
  const code = bareCode($('ucode').value);
  const { error } = await db.rpc('finish_signup', { p_name: $('un').value, p_code: code });
  if (error) { $('uerr').textContent = error.message; return; }
  $('uname').hidden = true; toast('Username saved'); promoCheck();
};
$('uout').onclick = async () => { await db.auth.signOut(); location.reload(); };

async function banned() {
  user = null; $('uname').hidden = true; await db.auth.signOut(); trades = []; pos = null; balance = 0; positions(); hud();
  askSignIn(); $('aerr').textContent = 'This account has been banned.';
}

// accounts
document.body.insertAdjacentHTML('beforeend', `<div id="auth" role="dialog" aria-label="Sign in" hidden><div class="abox">
<button type="button" id="ax" aria-label="Close">✕</button><h3>Sign in to Stash</h3>
<p id="aerr" role="alert"></p><button type="button" id="ago" class="go wide">Continue with Google</button></div></div>
<style>#auth{position:fixed;inset:0;z-index:8;display:flex;padding:16px;background:#000d}#auth .abox{margin:auto;width:100%;max-width:380px;display:grid;gap:10px;position:relative;background:#0b0d0b;border:1px solid #1f3a1a;border-radius:20px;padding:24px}
#auth h3{margin:0 0 6px}#aerr{margin:0;color:#ff6b6b;min-height:1em}#ax{position:absolute;right:8px;top:8px}</style>`);
const askSignIn = () => { $('aerr').textContent = ''; $('auth').hidden = false; };
const gate = btn => { const go = btn.onclick; btn.onclick = e => user ? go.call(btn, e) : askSignIn(); };
gate($('lsign')); gate($('llog'));
// straight to Google; anything that goes wrong is shown in the sign-in box
const enter = $('lgo').onclick; $('lgo').onclick = e => { if (user) return enter.call($('lgo'), e); askSignIn(); $('ago').click(); };
try { $('lused').hidden = localStorage.getItem('stashLast') !== 'google'; } catch (e) {}
// the header logo goes to the signed-in home; only someone signed out sees the front page
const logo = document.querySelector('#top img[alt="Stash"]'), toHome = logo.onclick;
logo.onclick = () => { if (user) return toHome(); $('land').hidden = false; $('land').scrollTop = 0; };
$('ax').onclick = () => { $('auth').hidden = true; };
$('ago').onclick = async () => {
  $('ago').disabled = true;
  try { sessionStorage.setItem('stashSigningIn', '1'); } catch (e) {}
  const { error } = OWN ? await google().then(() => ({}), error => ({ error }))
    : await db.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin } });
  if (error) { $('aerr').textContent = error.message; $('ago').disabled = false; }
};
$('menu').insertAdjacentHTML('beforeend', '<button id="acctb">Account settings</button><button id="promo" hidden>Add promo code</button><button id="langb">Language</button><button id="howb">How to trade</button><button id="adminlink" hidden>Admin portal</button><button id="signout">Log out</button>');
// one code per account, so the button is only there until one is added
document.body.insertAdjacentHTML('beforeend', `<div id="pcode" role="dialog" aria-label="Add promo code" hidden><form><h3>Add promo code</h3>
<input id="pc" required maxlength="60" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Enter a code" aria-label="Promo code">
<p id="pcerr" role="alert"></p><button class="go wide">Add</button><button type="button" id="pcx">Cancel</button></form></div>
<style>#pcode{position:fixed;inset:0;z-index:9;display:flex;overflow:auto;padding:16px;background:#000d}#pcode form{margin:auto;width:100%;max-width:380px;display:grid;gap:10px;background:#0b0d0b;border:1px solid #1f3a1a;border-radius:20px;padding:24px}
#pcode h3,#pcode p{margin:0}#pc{width:100%;box-sizing:border-box;font:inherit;color:inherit;background:#050608;border:1px solid #2c2d30;border-radius:12px;padding:12px}#pcerr{color:#ff6b6b;min-height:1em}#pcode[hidden]{display:none}</style>`);
const promoCheck = () => rpc('can_add_promo').then(ok => { $('promo').hidden = ok !== true; }).catch(() => {});
$('promo').onclick = () => { $('menu').hidden = true; $('pc').value = ''; $('pcerr').textContent = ''; $('pcode').hidden = false; $('pc').focus(); };
$('pcx').onclick = () => { $('pcode').hidden = true; };
$('pcode').querySelector('form').onsubmit = async e => {
  e.preventDefault(); const b = e.target.querySelector('.go'); $('pcerr').textContent = ''; b.disabled = true;
  const { error } = await db.rpc('add_promo_code', { p_code: bareCode($('pc').value) }); b.disabled = false;
  if (error) { $('pcerr').textContent = error.message; return promoCheck(); }
  $('pcode').hidden = true; $('promo').hidden = true; toast('Promo code added');
};
$('adminlink').onclick = () => { location.href = 'admin.html'; };
$('signout').onclick = async () => { await db.auth.signOut(); location.reload(); };

function start(u) {
  if (user) return;
  try { localStorage.setItem('stashLast', 'google'); } catch (e) {}
  user = u; trades = []; pos = null; first = true;
  const photo = u.user_metadata?.avatar_url, face = $('me').querySelector('img');
  if (photo) { face.referrerPolicy = 'no-referrer'; face.src = photo; face.style.cssText = 'width:38px;height:38px;border-radius:50%'; }
  const code = savedRef();
  if (code) $('ucode').value = code;
  if (code) run(async () => { await rpc('claim_referral', { p_code: code }); try { localStorage.removeItem('stashRef'); } catch (e) {} });
  run(() => load(cur)); run(refresh); run(promoCheck);
}
let busy = false;
setInterval(() => { if (user && !busy && !document.hidden) { busy = true; run(refresh).finally(() => { busy = false; }).catch(() => {}); } }, 1000);
trades = []; balance = 0; hud();
// nothing made up stays on screen while real prices load
bars = Array.from({ length: 60 }, () => ({ id: ++uid, o: 100, h: 100, l: 100, c: 100, v: .5 })); boxes = []; price = 100; label = '';
const { data: { session } } = await db.auth.getSession();
let back = false;
try { back = !!sessionStorage.getItem('stashSigningIn'); sessionStorage.removeItem('stashSigningIn'); } catch (e) {}
if (session) { start(session.user); if (back) $('land').hidden = true; }
window.dispatchEvent(new Event('aff-ready'));
if (session) {
  let want = null, waiting = null; try { want = sessionStorage.getItem('stashAff'); sessionStorage.removeItem('stashAff'); waiting = localStorage.getItem('stashAffWaiting'); } catch (e) {}
  if (want && back) { $('land').hidden = false; Aff.open(want); }
  else if (waiting) rpc('affiliate_me').then(me => { if (me.status === 'approved' || me.status === 'rejected') { try { localStorage.removeItem('stashAffWaiting'); } catch (e) {}
    toast(me.status === 'approved' ? 'Your affiliate application was approved' : 'There is a decision on your affiliate application'); } }).catch(() => {});
}
const failed = new URLSearchParams(location.search).get('error_description') || new URLSearchParams(location.hash.slice(1)).get('error_description');
if (failed && !session) { askSignIn(); $('aerr').textContent = failed; }
})();
