// Withdrawal: Burn page, third-party notice, then PointBridge. The server decides whether it is open and makes the one-time link.
window.STASH_READY.then(() => {
  const api = window.AffAPI, at = id => document.getElementById(id), burn = at('burn'), old = at('wd');
  if (!api || !burn || !old) return;
  let info = null;
  const num = v => (+v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), fail = e => window.toast?.(e.message || 'Connection problem');
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  // the Withdrawal button sits below Deposit, or to its right on laptops, desktops and iPads held sideways
  const dep = document.querySelector('#wallet .depo');
  if (dep) { const row = document.createElement('div'); row.id = 'wdrow'; row.style.paddingTop = getComputedStyle(dep).marginTop; dep.before(row); row.append(dep, old); }
  // the same button on Home, placed the same way
  const add = document.querySelector('#home .card #add') || document.querySelector('#home .card .wide'), home = add && Object.assign(document.createElement('button'), { type: 'button', id: 'wdhome', className: old.className, textContent: old.textContent });
  if (home) { home.style.display = 'none'; home.onclick = () => old.onclick(); add.after(home); }
  document.head.insertAdjacentHTML('beforeend', `<style>#home .card #wdhome{margin-top:12px}@media (min-width:900px) and (min-height:500px) and (orientation:landscape),(min-width:1100px) and (pointer:fine){#home .card #wdhome{margin:8px 0 0 12px}body:not(.wide) #home .card.wdon .wide{width:calc(50% - 6px)}}#wdrow{display:flex;flex-direction:column;gap:12px}#wdrow>button{margin:0;flex:none}#wd:disabled,#wdhome:disabled{background:#222327;border-color:#222327;color:#8d8f96;cursor:default}@media (min-width:900px) and (min-height:500px) and (orientation:landscape),(min-width:1100px) and (pointer:fine){#wdrow{flex-direction:row}#wdrow>button{flex:1;width:auto}}#wdl{margin-top:10px}#wdl .rw{display:flex;align-items:center;gap:10px;border:1px solid #222327;background:#0b0c0e;border-radius:14px;padding:14px}#wdl .rw>div{flex:1;min-width:0}#wdl b,#wdl small{display:block}#wdl .rw b{margin-top:5px;font-size:17px}#wdl small{margin-top:4px;color:#8d8f96}#wdl .pd{color:#fff}#wdl a{color:#4cf600}
#wdl button{background:#4cf600;color:#041000;font-weight:700;border-radius:20px;padding:10px 18px}#wdl button:disabled{background:#222327;color:#8d8f96}#wdp{position:fixed;inset:0;z-index:6;display:grid;align-items:center;padding:16px;background:#000b}#wdp[hidden]{display:none}#wdp .pb{position:relative;width:100%;max-width:420px;margin:auto;box-sizing:border-box;background:#050608;border:1px solid #2c2d30;border-radius:18px;padding:26px 24px 18px}
#wdp h3{margin:0 0 18px;font-size:23px}#wdp p{margin:0 0 20px;color:#8d8f96;font-size:15px;line-height:1.5}#wdp b{display:block;margin-bottom:20px;font:600 22px 'JetBrains Mono',monospace}#wdp button{width:100%;border-radius:30px;padding:16px;font-size:16px}#wdp [hidden]{display:none!important}#wdp .hd{display:grid;grid-template-columns:44px 1fr 44px;align-items:center;text-align:center;margin:-10px -8px 14px;font-size:17px}#wdp .hd button{position:static;width:44px;padding:8px;color:#a9abb2;font-size:20px;background:none}#wdp label{display:block;margin:12px 0 7px;font-size:14px}#wdp .bx1{border:1px solid #2c2d30;border-radius:12px;background:#0b0c0e;padding:14px;margin:0;display:flex;align-items:center;gap:9px;box-sizing:border-box}#wdp .am{display:block}#wdp .am>div{display:flex;align-items:center;gap:8px;color:#8d8f96}#wdp .am input{border:0;padding:0;margin:0;background:none;flex:1;min-width:0;outline:0}#wdp .am button{width:auto;padding:5px 11px;font-size:14px;background:#222327;color:#fff}#wdp .am small{display:block;text-align:right;margin-top:8px;color:#8d8f96}#wdp .tw{display:grid;grid-template-columns:1fr 1fr;gap:12px}#wdp .tw i{width:22px;height:22px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#eee,#777);color:#111;font:800 12px sans-serif}#wdp .tw img{width:22px;height:22px}#wdp form .er{margin:10px 0 4px}#wdp .wt{background:#4cf600;color:#041000;font-weight:700}#wdp .st>div{display:flex;justify-content:space-between;gap:12px;padding:12px 0;color:#8d8f96}#wdp .st b{margin:0;font-size:15px;color:#fff;font-family:inherit}#wdp .st .g{color:#4cf600}#wdp a{color:#4cf600}#wdp .en{text-align:center;padding:34px 0 40px;cursor:pointer}#wdp .en i{width:62px;height:62px;margin:0 auto 20px;border-radius:50%;display:grid;place-items:center;background:#222327;color:#c9cdc9;font:700 26px sans-serif}#wdp .wglow{display:block;margin:0;background:none;position:absolute;inset:0;width:100%;height:100%;border-radius:17px;pointer-events:none;mix-blend-mode:screen}#wdp .en svg{width:30px;height:30px;overflow:visible}#wdp .en.g i{background:#4cf600;color:#041000;box-shadow:0 0 0 14px #4cf60033}#wdp .en b{font:600 18px inherit;font-family:inherit;margin-bottom:8px}#wdp .en small{color:#8d8f96}#wdp .us{background:#17181b;color:#fff}#wdp .xx{position:absolute;right:8px;top:8px;width:44px;padding:10px;color:#a9abb2}#wdp .no{margin-top:8px}
#wdp input{width:100%;box-sizing:border-box;font:inherit;font-size:16px;color:#fff;background:#0b0c0e;border:1px solid #2c2d30;border-radius:12px;padding:14px;margin-bottom:6px}#wdp .er{color:#ff6b6b;min-height:1.4em;margin:0 0 8px;font-size:14px}#wdp .uc{margin-bottom:10px}#wdp .pb:has([data-s=ask]:not([hidden])){background:#1a1b1d;border-color:#1a1b1d;border-radius:24px}#wdp [data-s=ask] h3{margin-bottom:8px;font-size:22px;overflow-wrap:anywhere}#wdp [data-s=ask] p{color:#c9cacd}#wdp [data-s=ask] .us{background:#fff;color:#111}#wdp .uc:not([hidden])+.ux{background:#3a3b3e!important;color:#fff!important}#wdp .us:disabled{opacity:.4;cursor:default}#wdp .ck{display:flex;align-items:center;gap:11px;margin:20px 0 0;cursor:pointer}#wdp .ck input{appearance:none;-webkit-appearance:none;flex:none;width:22px;height:22px;margin:0;padding:0;border:1px solid #55585f;border-radius:6px;background:#0b0c0e center/14px no-repeat;cursor:pointer}#wdp .ck input:checked{border-color:#4cf600;background-color:#4cf600;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23041000' stroke-width='4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12.6l4.6 4.6L19 7.6'/%3E%3C/svg%3E")}</style>`);
  document.querySelector('#bmain .bb').insertAdjacentHTML('afterend', '<div id="wdl"></div>');
  const list = () => {
    const t = info.totals, last = info.list.find(w => w.status === 'sent' || w.status === 'rejected');
    at('wdl').innerHTML = !(+t.ready || +t.pending || +t.sending) ? '' : `<div class="rw"><div><small>Claimed rewards</small><b>${num(t.ready)} USDX</b>${+t.pending ? `<small class="pd">+${num(t.pending)} USDX pending</small><small>Processing. It shows here once it’s approved.</small>` : ''}${+t.sending ? `<small class="pd">${num(t.sending)} USDX being sent to your wallet</small>` : ''}
${last ? `<small>${last.usdc_id ? `${num(last.amount)} USDC sent to GhostWallet` : last.status === 'sent' ? `${num(last.amount)} USDX sent. <a href="https://solscan.io/tx/${encodeURIComponent(last.reference)}" target="_blank" rel="noopener">View transaction</a>` : `${num(last.amount)} Stash Cash returned: ${esc(last.note)}`}</small>` : ''}</div><button type="button" class="wo" ${+t.ready ? '' : 'disabled'}>Withdraw</button></div>`;
  };
  const place = () => { old.disabled = !!info && !info.deposited && !info.list.length; if (home) home.disabled = old.disabled; const d = info?.open || info?.list.length ? '' : 'none'; if (old.style.display !== d) old.style.display = d; if (home && home.style.display !== d) { home.style.display = d; home.closest('.card').classList.toggle('wdon', !d); } };
  const load = async () => { if (api.user()) { info = await api.rpc('withdrawal_info'); q('.uc').hidden = !info.usdc; window.stashUsdc = !!(info.ghost || info.usdc); window.stashGhostDeposit = !!info.ghost_deposit; dispatchEvent(new Event('stash-usdc')); place(); list(); } };
  const openBurn = async () => {
    try { await load(); } catch (e) { return fail(e); }
    if (!info?.open && !info?.list.length) return;
    at('bbal').textContent = '$' + num(info.available); at('usdx').innerHTML = `${num(info.available)} USDX<br>($${num(info.available)})`;
    at('bmain').hidden = false; at('bask').hidden = true; burn.hidden = false;
  };
  old.onclick = openBurn;
  burn.addEventListener('click', async e => {
    if (e.target.closest('#wdl .wo')) return ask();
    const go = e.target.closest('#byes'); if (!go) return;
    e.stopPropagation(); go.disabled = true;
    try { location.assign(await api.rpc('start_redemption')); } catch (x) { fail(x); }
    go.disabled = false;
  }, true);
  document.body.insertAdjacentHTML('beforeend', `<div id="wdp" role="dialog" aria-label="Withdraw rewards" hidden><div class="pb">
<div data-s="ask"><h3 class="tl"></h3><p>Your reward from PointBridge is ready to withdraw.</p><button type="button" class="us uc">Withdraw as USD</button><button type="button" class="us ux">Withdraw as USDX</button><button type="button" class="no">Close</button></div>
<form data-s="form"><div class="hd"><button type="button" class="bk" aria-label="Back">‹</button><span>Withdraw</span><button type="button" class="xx" aria-label="Close">✕</button></div>
<label for="wpa">Receive address</label><input id="wpa" class="bx1" placeholder="Solana address" autocomplete="off" autocapitalize="off" spellcheck="false">
<label for="wpm">Amount</label><div class="bx1 am"><div><input id="wpm" inputmode="decimal" autocomplete="off" placeholder="0.00"><span>USDX</span><button type="button" class="mx">Max</button></div><small></small></div>
<div class="tw"><div><label>Token</label><div class="bx1"><img src="deposit/usdx.webp" alt="" style="border-radius:50%">USDX</div></div><div><label>Network</label><div class="bx1"><img src="deposit/sol.svg" alt="">Solana</div></div></div><p class="er" role="alert"></p><button class="us wt">Withdraw</button></form>
<form data-s="usdc"><div class="hd"><button type="button" class="bk" aria-label="Back">‹</button><span>Withdraw</span><button type="button" class="xx" aria-label="Close">✕</button></div>
<label for="wgm">Amount</label><div class="bx1 am"><div><input id="wgm" inputmode="decimal" autocomplete="off" placeholder="0.00"><span>USDC</span><button type="button" class="mx">Max</button></div><small></small></div>
<div class="tw"><div><label>Token</label><div class="bx1"><img src="deposit/usdc.svg" alt="">USDC</div></div><div><label>Send to</label><div class="bx1"><img src="wallet/ghost.webp" alt="">GhostWallet</div></div></div>
<label class="ck"><input type="checkbox" id="wgc">Connected Ghost Wallet</label><p class="er" role="alert"></p><button class="us wt" disabled>Withdraw</button></form>
<div data-s="stat" class="st"><div><span>Fill status</span><b class="fs"></b></div><div><span class="yr"></span><b class="ya"></b></div><div><span>Transaction</span><b class="yt"></b></div></div>
<div data-s="end" class="en"><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" d="M5 12.6l4.6 4.6L19 7.6"/></svg></i><b></b><small></small></div><canvas class="wglow" aria-hidden="true"></canvas></div></div>`);
  const pop = at('wdp'), q = c => pop.querySelector(c), er = q('.er'); let timer;
  // Submitted animation: a rainbow arc rises through the card, then a green ring bursts out of the check
  const card = q('.pb'), cv = q('.wglow'), cx = cv.getContext('2d'), stat = q('.st'), end = q('.en'), dot = q('.en i'), tick = q('.en path');
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), k = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a))), soft = x => x * x * (3 - 2 * x), out = x => 1 - (1 - x) ** 3;
  const dust = Array.from({ length: 34 }, (_, i) => [Math.abs(Math.sin(i * 127.1 + 3) * 437.5) % 1, Math.abs(Math.sin(i * 311.7 + 1) * 269.3) % 1, .5 + (i % 3) * .35, i * 1.7]);
  let raf = 0, step;
  const still = () => {
    cancelAnimationFrame(raf); raf = 0; step = null; cx.clearRect(0, 0, cv.width, cv.height);
    card.style.cssText = tick.style.cssText = ''; [stat, dot, ...end.children].forEach(n => { n.style.cssText = ''; });
  };
  const play = () => {
    still(); if (calm.matches) return;
    const h0 = card.offsetHeight; end.hidden = false; stat.hidden = true; const h1 = card.offsetHeight; end.hidden = true; stat.hidden = false;
    const t0 = performance.now(); let t1 = 0;
    const ring = (x, y, R, w, stops, a, half) => {
      if (a <= 0 || R <= 0) return;
      const r0 = Math.max(0, R - w), g = cx.createRadialGradient(x, y, r0, x, y, R + w * .35);
      stops.forEach(([o, c]) => g.addColorStop(o, c)); cx.globalAlpha = a; cx.fillStyle = g; cx.beginPath(); const from = half ? Math.PI : 0, to = Math.PI * 2; cx.arc(x, y, R + w * .35, from, to); half || cx.moveTo(x + r0, y); cx.arc(x, y, r0, to, from, true); cx.fill('evenodd');
    };
    const blob = (x, y, R, c, a) => { if (a <= 0) return; const g = cx.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, `rgba(${c},.75)`); g.addColorStop(.5, `rgba(${c},.25)`); g.addColorStop(1, `rgba(${c},0)`); cx.globalAlpha = a; cx.fillStyle = g; cx.fillRect(x - R, y - R, R * 2, R * 2); };
    const strip = (x, y, long, thin, up, c, a) => { cx.save(); cx.translate(x, y); cx.scale(up ? thin / long : 1, up ? 1 : thin / long); blob(0, 0, long, c, a); cx.restore(); };
    step = now => {
      cancelAnimationFrame(raf); raf = requestAnimationFrame(step);
      const t = now - t0; if (!t1 && !end.hidden) t1 = now;
      const e = t1 ? now - t1 : -1;
      if (e > 2600) return still();
      // the card grows to the size of the next screen while the arc hides it
      card.style.minHeight = h0 + (h1 - h0) * soft(k(t, 1500, 2200)) + 'px'; card.style.display = 'grid'; card.style.alignContent = 'center';
      card.style.transform = `scale(${1 - .035 * soft(k(t, 1200, 1600)) * (1 - soft(k(t, 2000, 2400)))})`;
      const W = card.clientWidth, H = card.clientHeight, d = Math.min(2, devicePixelRatio || 1);
      if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
      cx.setTransform(d, 0, 0, d, 0, 0); cx.clearRect(0, 0, W, H); cx.globalCompositeOperation = 'lighter';
      const veil = soft(k(t, 1600, 1900)) * (1 - soft(k(t, 2350, 2900)));
      stat.style.opacity = 1 - .85 * veil; stat.style.filter = veil ? `blur(${6 * veil}px)` : '';
      // colours gather at the bottom, then the arc sweeps up
      const pool = soft(k(t, 1200, 1600)) * (1 - soft(k(t, 1800, 2500)));
      blob(W * .1, H, W * .42, '214,30,140', pool); blob(W * .52, H * .95, W * .4, '50,110,255', pool); blob(W * .95, H, W * .4, '255,130,40', pool);
      const a = k(t, 1500, 2350), R = W * .86, y = H + R - (H + R * .5 + 90) * soft(a);
      if (a > 0 && a < 1) { ring(W / 2, y, R, 120, [[0, 'rgba(20,60,120,0)'], [.45, 'rgba(30,110,170,.45)'], [.66, 'rgba(120,220,235,.95)'], [.75, 'rgba(255,235,215,1)'], [.82, 'rgba(255,125,70,.95)'], [.9, 'rgba(190,50,200,.8)'], [1, 'rgba(90,20,160,0)']], Math.min(1, a * 5) * (1 - k(a, .85, 1)), true); }
      // glowing edges: rainbow first, then green, then gone
      const edge = soft(k(t, 2000, 2500)) * (t1 ? 1 - soft(k(e, 1300, 2400)) : 1), gr = t1 ? soft(k(e, 250, 900)) : 0, s = t / 900;
      const cols = ['255,170,60', '80,90,255', '170,40,230', '230,40,110', '40,170,230', '225,60,150'];
      [[0, .2], [.75, 0], [1, .4], [1, .95], [0, .65], [.45, 1]].forEach(([px, py], i) => {
        const b = .85 + .15 * Math.sin(s + i * 1.4);
        const up = px === 0 || px === 1; strip(W * px, H * py, W * .42, W * .11, up, cols[i], edge * (1 - gr) * b); strip(W * px, H * py, W * .5, W * .15, up, '76,246,0', edge * gr * b);
      });
      if (edge > 0) { cx.globalAlpha = edge * .8; cx.strokeStyle = gr > .5 ? '#7dff4d' : '#8a86c8'; cx.lineWidth = 1; cx.beginPath(); cx.roundRect ? cx.roundRect(.5, .5, W - 1, H - 1, 17) : cx.rect(.5, .5, W - 1, H - 1); cx.stroke(); }
      const sp = soft(k(t, 1500, 2000)) * (t1 ? 1 - k(e, 900, 1900) : 1);
      cx.fillStyle = '#fff'; dust.forEach(([px, py, z, f]) => { cx.globalAlpha = sp * (.25 + .6 * Math.abs(Math.sin(t / 380 + f))); cx.beginPath(); cx.arc(px * W, ((py - t / 14000 * z) % 1 + 1) % 1 * H, z * .7, 0, 7); cx.fill(); });
      if (t1) {
        const Y = dot.offsetTop + dot.offsetHeight / 2, x = W / 2, g = k(e, 0, 1000), far = Math.hypot(W / 2, H) + 60;
        ring(x, Y, 20 + far * g ** .85, 40 + 170 * g, [[0, 'rgba(40,140,10,0)'], [.45, 'rgba(50,170,20,.4)'], [.74, 'rgba(110,245,70,.9)'], [.82, 'rgba(190,255,160,1)'], [.9, 'rgba(90,240,40,.7)'], [1, 'rgba(60,200,20,0)']], Math.min(1, g * 8) * (1 - k(g, .75, 1)));
        const da = k(e, 100, 350) * (1 - k(e, 700, 1050));
        for (let r = 0; r < 2 && da > 0; r++) for (let i = 0; i < 44; i++) { const an = i / 44 * 6.283 + (r ? -1 : 1) * e / 1500, rr = 44 + r * 7 + 10 * out(k(e, 0, 900)); cx.globalAlpha = da * (r ? .45 : .8); cx.beginPath(); cx.arc(x + Math.cos(an) * rr, Y + Math.sin(an) * rr, .9, 0, 7); cx.fill(); }
        const pop1 = k(e, 0, 420); dot.style.transform = `scale(${pop1 < 1 ? out(pop1) * (1 + .22 * Math.sin(pop1 * Math.PI)) : 1})`;
        tick.style.strokeDasharray = 1; tick.style.strokeDashoffset = 1 - out(k(e, 480, 820)); tick.style.opacity = e > 480 ? 1 : 0;
        [...end.children].slice(1).forEach((n, i) => { const v = soft(k(e, 200 + i * 170, 560 + i * 170)); n.style.opacity = v; n.style.filter = v < 1 ? `blur(${7 * (1 - v)}px)` : ''; });
      }
    };
    raf = requestAnimationFrame(step);
  };
  const go = s => { clearTimeout(timer); pop.querySelectorAll('[data-s]').forEach(n => { n.hidden = n.dataset.s !== s; }); pop.hidden = false; };
  function ask() { q('.tl').textContent = `You have ${num(info.totals.ready)} USDX!`; go('ask'); }
  // USDC goes to GhostWallet. One transfer ID per withdrawal, so trying again can never take it twice.
  let usdcTry = null, usdcDb = null;
  const sendUsdc = async (id, amount) => {
    const cfg = window.STASH; usdcDb ||= window.supabase.createClient(cfg.url, cfg.key, { auth: { autoRefreshToken: false, detectSessionInUrl: false } });
    const { data: { session } } = await usdcDb.auth.getSession(); if (!session) throw new Error('Please sign in');
    let r, d; try { r = await fetch(cfg.url + '/functions/v1/ghost-wallet-deposit', { method: 'POST', headers: { 'content-type': 'application/json', apikey: cfg.key, authorization: 'Bearer ' + session.access_token }, body: JSON.stringify({ transfer_id: id, amount }) }); d = await r.json(); } catch (e) { throw Object.assign(new Error('Connection problem. Please try again'), { lost: true }); }
    if (!r.ok) throw new Error(d?.error || 'Please try again'); return !d.pending;
  };
  const toGhost = async f => {
    const v = f.querySelector('.am input').value.replace(/,/g, '').trim(), x = f.querySelector('.er'), b = f.querySelector('.wt'); x.textContent = '';
    if (!at('wgc').checked) return; if (!/^\d+(\.\d{1,2})?$/.test(v) || !(+v > 0)) return void (x.textContent = 'Enter an amount, with up to 2 decimals'); if (+v > +info.totals.ready) return void (x.textContent = 'That is more than your balance');
    if (usdcTry?.amount !== +v) usdcTry = { id: crypto.randomUUID(), amount: +v };
    b.disabled = true;
    try {
      let done; try { done = await sendUsdc(usdcTry.id, +v); } catch (y) { if (!y.lost) throw y; await load(); const w = info.list.find(z => z.usdc_id === usdcTry.id); if (!w) throw y; done = w.status === 'sent'; }
      usdcTry = null; await load(); result(+v, 'USDC', done);
    } catch (y) { x.textContent = y.message || 'Connection problem'; }
    b.disabled = !at('wgc').checked;
  };
  const result = (amount, token = 'USDX', done) => {
    q('.fs').textContent = 'Processing'; q('.yr').textContent = 'You receive'; q('.ya').textContent = num(amount) + ' ' + token; q('.yt').textContent = 'Pending';
    q('.en').classList.add('g'); q('.en b').textContent = done ? 'Withdrawal complete' : 'Withdrawal submitted'; q('.en small').textContent = done ? 'Your USDC is in your GhostWallet.' : token === 'USDC' ? 'Waiting for GhostWallet to confirm.' : 'Withdrawals are usually completed within 0.5 - 24 hours.';
    go('stat'); play(); timer = setTimeout(() => { go('end'); step?.(performance.now()); }, 3500);
  };
  pop.addEventListener('click', e => {
    const c = k => e.target.closest(k);
    if (e.target === pop || c('.xx,.no,.en')) { clearTimeout(timer); still(); pop.hidden = true; }
    else if (c('.bk')) ask();
    else if (c('.mx')) c('form').querySelector('.am input').value = info.totals.ready;
    else if (c('.uc')) { const f = q('[data-s=usdc]'); f.reset(); f.querySelector('.er').textContent = ''; f.querySelector('.wt').disabled = true; f.querySelector('.am small').textContent = 'Balance: ' + num(info.totals.ready) + ' USDC'; go('usdc'); }
    else if (c('.ux')) { er.textContent = at('wpa').value = at('wpm').value = ''; q('.am small').textContent = 'Balance: ' + num(info.totals.ready) + ' USDX'; go('form'); }
  });
  at('wgc').onchange = e => { q('[data-s=usdc] .wt').disabled = !e.target.checked; };
  pop.addEventListener('submit', async e => {
    e.preventDefault(); if (e.target.dataset.s === 'usdc') return toGhost(e.target); const v = at('wpm').value.replace(/,/g, '').trim(), b = q('.wt'); er.textContent = '';
    if (!/^\d+(\.\d{1,2})?$/.test(v)) return void (er.textContent = 'Enter an amount, with up to 2 decimals');
    b.disabled = true;
    try { await api.rpc('claim_rewards', { p_wallet: at('wpa').value.trim(), p_amount: +v }); await load(); result(+v); } catch (x) { er.textContent = x.message || 'Connection problem'; }
    b.disabled = false;
  });
  // PointBridge's "Back to Stash" button lands here
  if (location.hash === '#rewards') { history.replaceState(null, '', location.pathname); if (api.user()) { at('land').hidden = true; show('wallet'); openBurn(); } }
  new MutationObserver(place).observe(old, { attributes: true, attributeFilter: ['style'] }); // live.js hides the button while deposits are on
  let bal = at('bal')?.textContent; if (at('bal')) new MutationObserver(() => { const t = at('bal').textContent; if (t !== bal) { bal = t; if (old.disabled) load().catch(() => {}); } }).observe(at('bal'), { childList: true, characterData: true, subtree: true }); // a first deposit turns the button on
  load().then(async () => { // a USDC withdrawal GhostWallet hadn't confirmed is tried again on the next visit
    for (const w of info?.list || []) if (w.usdc_id && w.status === 'claimed') try { if (await sendUsdc(w.usdc_id, +w.amount)) await load(); } catch (e) {}
  }).catch(() => {});
});
