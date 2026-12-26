// Paste your Supabase project URL and its public "anon" (or "publishable") key.
// Never put the service_role or secret key, or any Stripe key, here.
// Set deposits to true only after the payment server is set up (see README).
window.STASH = {
  googleClientId: '532266967809-anbp74bl6k25k1k8n3b8psu2k8eq4ki9.apps.googleusercontent.com', url: 'https://recfmfhbthvfenztopze.supabase.co', key: 'sb_publishable_DVCvdrn-l1QHfrGrgcByIQ_l0tLdROk', deposits: true };
window.STASH_READY = new Promise(done => addEventListener('aff-ready', done, { once: true }));
// The English words of a button, whatever language is showing (see lang.js).
window.raw = el => { let s = ''; for (const n of el.childNodes) s += n.nodeType === 3 ? n.en ?? n.data : n.nodeType === 1 ? raw(n) : ''; return s; };
// Coming back from the Phantom app: open straight into the app, not the homepage.
if (/[?&]phantom=/.test(location.search)) { try { sessionStorage.setItem('stashSigningIn', '1'); } catch (e) {} }
// Extra screens: the app gets the first list, the admin portal gets the second.
addEventListener('DOMContentLoaded', () => {
  const id = x => document.getElementById(x);
  const files = id('aff') ? ['lang.js?v=4', 'menu.js?v=1', 'home.js?v=1', 'withdraw.js?v=12', 'phantom.js?v=2', 'coins.js?v=1', 'ghost.js?v=4', 'affiliate-code.js?v=1', 'mode.js?v=3'] : id('list') && id('panel') ? ['admin-exit.js?v=1', 'admin-withdrawals.js?v=1', 'admin-public.js'] : [];
  for (const src of files) document.head.append(Object.assign(document.createElement('script'), { src }));
});
