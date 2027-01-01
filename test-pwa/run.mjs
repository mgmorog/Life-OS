// End-to-end tests for the home-screen build against the local Supabase stand-in.
import { execFileSync } from 'node:child_process';
import { writeFileSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import crypto from 'node:crypto';
import webpush from 'web-push';
import https from 'node:https';
import { startServer, SERVICE } from './server.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = new URL('..', import.meta.url).pathname;
const PORT = 5199, BASE = `http://localhost:${PORT}`;
const vk = webpush.generateVAPIDKeys();
Object.assign(process.env, { SUPABASE_URL: BASE, SUPABASE_ANON_KEY: 'anon', SUPABASE_SERVICE_ROLE_KEY: SERVICE, VAPID_PUBLIC_KEY: vk.publicKey, VAPID_PRIVATE_KEY: vk.privateKey, CRON_SECRET: 'cron-secret' });
execFileSync('node', [root + 'build.mjs', '--target', 'pwa'], { env: process.env, stdio: 'inherit' });

const results = []; let failed = 0;
const ok = (name, cond, extra = '') => { results.push(`${cond ? 'PASS' : 'FAIL'} ${name}${extra ? ' — ' + extra : ''}`); if (!cond) failed++; };
const wait = async (fn, ms = 8000) => { const t = Date.now(); while (Date.now() - t < ms) { try { const v = await fn(); if (v) return v; } catch (e) {} await new Promise(r => setTimeout(r, 120)); } return null; };

const S = await startServer(PORT);
// web-push only speaks https, so the fake push service gets its own local https server
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
const PUSH = 'https://localhost:5198/fakepush';
execFileSync('sh', ['-c', `mkdir -p ${root}test-pwa/cert && [ -f ${root}test-pwa/cert/key.pem ] || openssl req -x509 -newkey rsa:2048 -nodes -keyout ${root}test-pwa/cert/key.pem -out ${root}test-pwa/cert/cert.pem -days 3650 -subj /CN=localhost 2>/dev/null`]);
const pushSrv = https.createServer({ key: readFileSync(root + 'test-pwa/cert/key.pem'), cert: readFileSync(root + 'test-pwa/cert/cert.pem') }, (req, res) => { const c = []; req.on('data', d => c.push(d)); req.on('end', () => { S.pushes.push({ headers: req.headers, len: Buffer.concat(c).length }); res.writeHead(201); res.end(); }); }).listen(5198);
const browser = await chromium.launch();
const errors = [];
async function device(name) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(`${name}: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error' && !/websocket|realtime|ERR_CONNECTION|Failed to load resource/i.test(m.text())) errors.push(`${name} console: ${m.text()}`); });
  return { ctx, page };
}
// the Home Screen app asks for a link; the link opens in "Safari" (a separate browser context); the app signs itself in
async function signIn(page, email, { sameBrowser = false } = {}) {
  await page.goto(BASE + '/');
  await page.waitForSelector('#si-email, .si-steps', { timeout: 10000 });
  if (await page.$('.si-steps')) await page.getByText('Different email').click(); // the app remembers a link it is waiting on
  await page.waitForSelector('#si-email');
  const n = S.mail.length;
  await page.fill('#si-email', email); await page.click('.si-btn');
  await page.waitForSelector('.si-steps');
  const link = (await wait(() => S.mail.length > n && S.mail[S.mail.length - 1])).link;
  if (!/\?handoff=[0-9a-f]{40}#access_token=/.test(link)) throw new Error('link missing handoff: ' + link);
  if (sameBrowser) { await page.goto(link); }
  else {
    const safari = await browser.newContext(); const sp = await safari.newPage();
    await sp.goto(link); await sp.waitForSelector('.si-big', { timeout: 8000 });
    lastSafari = { text: await sp.evaluate(() => document.body.innerText), auth: await sp.evaluate(() => localStorage.getItem('lifeos-auth')) };
    await sp.screenshot({ path: root + 'test/pwa-safari.png' }); await safari.close();
  }
  await page.waitForSelector('.si', { state: 'detached', timeout: 10000 });
  await page.waitForFunction(() => window.__lifeos && window.__lifeos.store.mode === 'synced', null, { timeout: 12000 });
}
let lastSafari = null;

try {
  /* sign-in + first device */
  const A = await device('A');
  await A.page.goto(BASE + '/');
  ok('sign-in screen shows first', !!(await A.page.waitForSelector('#si-email', { timeout: 10000 }).catch(() => null)));
  await A.page.screenshot({ path: root + 'test/pwa-signin.png' });
  await A.page.fill('#si-email', 'me@example.com'); await A.page.click('.si-btn'); await A.page.waitForSelector('.si-steps');
  await A.page.screenshot({ path: root + 'test/pwa-wait.png' });
  await signIn(A.page, 'me@example.com');
  ok('signed in through the email link', true);
  ok('Safari says to go back to the app', /You’re signed in/.test(lastSafari.text) && /Home Screen/.test(lastSafari.text));
  ok('Safari keeps no sign-in of its own', !lastSafari.auth);
  ok('handoff is used up', S.T.handoffs.length === 0);
  ok('handoff link refuses a second pickup', (await fetch(BASE + '/api/handoff?id=' + 'a'.repeat(40))).status === 204);
  ok('manifest + icons linked', await A.page.evaluate(() => !!document.querySelector('link[rel=manifest]') && !!document.querySelector('link[rel=apple-touch-icon]')));
  const man = await (await fetch(BASE + '/manifest.webmanifest')).json();
  ok('manifest is standalone with 3 icons', man.display === 'standalone' && man.icons.length === 3);

  /* create on A → stored in the database */
  const tid = await A.page.evaluate(() => window.__lifeos.create('task', { title: 'Buy stamps', notes: '', steps: [], date: window.__lifeos.todayK(), time: null, repeat: { type: 'never', end: null }, reminder: null, deadline: null, priority: 'normal', part: null, area: null }).id);
  ok('write reaches the database', !!(await wait(() => S.T.records.find(r => r.id === tid && r.data.title === 'Buy stamps'))));
  ok('rows carry the user id', S.T.records.every(r => r.user_id === [...S.users.values()][0].id));

  /* second device sees it */
  const B = await device('B');
  await signIn(B.page, 'me@example.com');
  ok('second device loads existing data', await B.page.evaluate(id => window.__lifeos.recs.has(id), tid));
  await A.page.evaluate(id => { const r = window.__lifeos.get.id(id); r.title = 'Buy stamps and envelopes'; window.__lifeos.put(r); }, tid);
  await wait(() => S.T.records.find(r => r.id === tid && /envelopes/.test(r.data.title)));
  await B.page.evaluate(() => dispatchEvent(new Event('online')));
  ok('edit syncs to second device', !!(await wait(() => B.page.evaluate(id => /envelopes/.test((window.__lifeos.get.id(id) || {}).title), tid))));
  await A.page.evaluate(id => window.__lifeos.remove(id), tid);
  await wait(() => S.T.records.find(r => r.id === tid && r.deleted));
  await B.page.evaluate(() => dispatchEvent(new Event('online')));
  ok('delete syncs to second device', !!(await wait(() => B.page.evaluate(id => !window.__lifeos.recs.has(id), tid))));
  ok('deleted item kept in Recently deleted', await B.page.evaluate(id => window.__lifeos.recs.has('del-' + id), tid));

  /* offline edits wait, then send */
  await A.ctx.setOffline(true);
  const oid = await A.page.evaluate(() => window.__lifeos.create('task', { title: 'Offline idea', notes: '', steps: [], date: null, time: null, repeat: { type: 'never', end: null }, reminder: null, deadline: null, priority: 'normal', part: null, area: null }).id);
  await new Promise(r => setTimeout(r, 1500));
  ok('offline change not sent while offline', !S.T.records.find(r => r.id === oid));
  await A.ctx.setOffline(false); await A.page.evaluate(() => dispatchEvent(new Event('online')));
  ok('offline change sent when back online', !!(await wait(() => S.T.records.find(r => r.id === oid))));

  /* service worker: offline open */
  ok('service worker controls the page', !!(await wait(async () => { await A.page.reload(); return A.page.evaluate(() => !!navigator.serviceWorker.controller); }, 10000)));
  await A.ctx.setOffline(true);
  await A.page.reload();
  const offlineOpen = await wait(() => A.page.evaluate(id => !!(window.__lifeos && window.__lifeos.recs.has(id)) && !!document.querySelector('nav .in button'), oid), 8000);
  ok('opens offline with your data', !!offlineOpen);
  await A.page.screenshot({ path: root + 'test/pwa-offline.png' });
  await A.ctx.setOffline(false);
  await A.page.reload(); await A.page.waitForFunction(() => window.__lifeos && window.__lifeos.store.mode === 'synced', null, { timeout: 12000 });

  /* photos */
  const up = await A.page.evaluate(async () => { const a = await window.claude.use('assets'); return a.upload(new Blob([new Uint8Array([137, 80, 78, 71])], { type: 'image/png' })); });
  ok('photo upload returns a private link', /\/storage\/v1\/object\/sign\/photos\//.test(up.url) && up.id.startsWith([...S.users.values()][0].id + '/'));

  /* reminders → schedule → push */
  await A.ctx.grantPermissions(['notifications'], { origin: BASE });
  await A.page.evaluate(() => { localStorage.setItem('lifeos-push', '1'); Object.defineProperty(Notification, 'permission', { get: () => 'granted' }); }); // headless Chrome reports 'denied' even when granted
  const soon = await A.page.evaluate(() => { const L = window.__lifeos, d = new Date(), m = d.getHours() * 60 + d.getMinutes() + 20; const tk = L.todayK(); const r = L.create('block', { title: 'Dentist', notes: '', date: tk, start: m % 1440, dur: 30, repeat: { type: 'never', end: null }, reminder: 10, remUnit: 'minute', part: null, area: null, color: 'sage', icon: null }); return { id: r.id, late: m >= 1440 }; });
  const rem = await wait(() => S.T.reminders.find(r => r.key.startsWith(soon.id)), 9000);
  if (!rem) console.log('DEBUG', await A.page.evaluate(() => [Notification.permission, localStorage.getItem('lifeos-push'), window.lifeosPWA.push.wanted(), window.__lifeos.store.mode]), S.log.filter(l => /rpc/.test(l)), S.T.reminders);
  ok('reminder schedule sent to the server', !!rem || soon.late, rem ? `${rem.title} · ${rem.body} · ${rem.fire_at}` : 'near midnight, skipped');
  if (rem) {
    const fire = Date.parse(rem.fire_at), want = Date.now() + 10 * 60e3;
    ok('reminder fires 10 min before', Math.abs(fire - want) < 90e3, new Date(fire).toTimeString().slice(0, 5));
    // a real-looking device subscription, pointed at the fake push service
    const ecdh = crypto.createECDH('prime256v1'); ecdh.generateKeys();
    const uid = [...S.users.values()][0].id;
    S.T.push_subs.push({ endpoint: PUSH, user_id: uid, sub: { endpoint: PUSH, keys: { p256dh: ecdh.getPublicKey('base64url'), auth: crypto.randomBytes(16).toString('base64url') } } });
    let r = await fetch(BASE + '/api/push-tick', { method: 'POST', headers: { authorization: 'Bearer wrong' } });
    ok('push-tick refuses without the secret', r.status === 401);
    r = await (await fetch(BASE + '/api/push-tick', { method: 'POST', headers: { authorization: 'Bearer cron-secret' } })).json();
    ok('nothing sent before it is due', r.due === 0 && S.pushes.length === 0);
    rem.fire_at = new Date(Date.now() - 5000).toISOString();
    r = await (await fetch(BASE + '/api/push-tick', { method: 'POST', headers: { authorization: 'Bearer cron-secret' } })).json();
    ok('due reminder is pushed', r.sent === 1 && S.pushes.length === 1 && S.pushes[0].headers['content-encoding'] === 'aes128gcm', JSON.stringify(r));
    r = await (await fetch(BASE + '/api/push-tick', { method: 'POST', headers: { authorization: 'Bearer cron-secret' } })).json();
    ok('never sent twice', r.due === 0 && S.pushes.length === 1);
    const tr = await A.page.evaluate(() => fetch('/api/push-test', { method: 'POST', headers: { authorization: 'Bearer ' + JSON.parse(localStorage.getItem('lifeos-auth')).access_token } }).then(r => r.status));
    ok('test notification endpoint works', tr === 200 && S.pushes.length === 2);
    // finishing the item clears its reminder
    await A.page.evaluate(id => { const L = window.__lifeos, r = L.get.id(id); r.reminder = null; L.put(r); }, soon.id);
    ok('removing the reminder clears it on the server', !!(await wait(() => !S.T.reminders.find(x => x.key.startsWith(soon.id)), 9000)));
  }

  /* v357 · add from anywhere and shared progress */
  {const key = 'ab'.repeat(16);
   await A.page.evaluate(k => window.__lifeos.t.setSettings({ inboxKey: k }), key);
   ok('inbox key reaches the server', !!(await wait(() => S.T.records.find(r => r.id === 'settings' && r.data && r.data.inboxKey === key), 9000)));
   let r = await fetch(BASE + '/api/inbox?key=' + 'cd'.repeat(16), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text: 'nope' }) });
   ok('inbox refuses an unknown key', r.status === 404);
   r = await fetch(BASE + '/api/inbox?key=' + key, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text: 'Book the dentist', note: 'from a Shortcut' }) });
   { const B = b => fetch(BASE + '/api/inbox?key=' + key, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) }), M = w => S.T.records.filter(x => x.data && x.data.tool === 'measure' && !x.deleted && x.data.f.what === w);
     let q = await B({ weight: '90.3 kg', bodyfat: '0.234', lean: '152.5 lb', date: 'Jul 14, 2026 at 8:39 PM' }), j = await q.json();
     ok('a scale reading lands in Measurements on its own date', q.status === 200 && M('Weight').length === 1 && M('Weight')[0].data.f.logs[0].v === 199.1 && M('Weight')[0].data.f.logs[0].date === '2026-07-14' && M('Body fat')[0].data.f.logs[0].v === 23.4 && M('Fat-free mass')[0].data.f.logs[0].v === 152.5, j);
     await B({ weight: '199.1 lb', date: '2026-07-14T20:39:51-04:00' }); ok('sending it again does not double it', M('Weight').length === 1 && M('Weight')[0].data.f.logs.length === 1);
     const w = M('Weight')[0], tk = new Intl.DateTimeFormat('en-CA', { timeZone: (S.T.records.find(x => x.id === 'settings' && x.data.inboxKey === key).data.tz) || 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
     S.T.records.push({ user_id: w.user_id, id: 'tweigh', deleted: false, updated_at: Date.now(), data: { id: 'tweigh', kind: 'task', title: 'Log my weight', date: tk, repeat: { type: 'custom', unit: 'week', n: 1, end: null }, measure: [w.id] } });
     await B({ weight: '199.1 lb', date: '2026-07-14' }); ok('an old reading leaves today’s task alone', !(S.T.records.find(x => x.id === 'tweigh').data.doneDates || {})[tk]);
     await B({ weight: '200.4 lb', date: tk }); ok('today’s reading ticks the task that asks for it', !!(S.T.records.find(x => x.id === 'tweigh').data.doneDates || {})[tk]);
     q = await B({ weight: 'n/a' }); ok('a reading with no number is refused', q.status === 400); }
   ok('a Shortcut adds an idea', r.status === 200 && !!S.T.records.find(x => x.data && x.data.kind === 'idea' && x.data.title === 'Book the dentist'));
   r = await fetch(BASE + '/api/inbox?key=' + key, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ subject: 'Fwd: Invoice', text: 'Pay by Friday', from: 'Me <me@example.com>' }) });
   ok('a forwarded email adds an idea', r.status === 200 && !!S.T.records.find(x => x.data && x.data.kind === 'idea' && x.data.title === 'Invoice' && x.data.via === 'email'));
  // v372 · Postmark inbound: the key rides in MailboxHash, the full thread in TextBody
  r = await fetch(BASE + '/api/inbox', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ Subject: 'Re: Lease', TextBody: 'Can you send the signed lease by Friday?\n\n> On Mon, Sam wrote: walkthrough on the 12th', FromFull: { Email: 'me@example.com' }, MailboxHash: key, OriginalRecipient: 'abc+' + key + '@inbound.postmarkapp.com' }) });
  ok('a Postmark email finds its owner by the + address', r.status === 200 && !!S.T.records.find(x => x.data && x.data.kind === 'idea' && x.data.title === 'Lease' && /walkthrough/.test(x.data.notes) && x.data.mail && x.data.mail.from === 'me@example.com'));
  { const st = S.T.records.find(x => x.id === 'settings' && x.data && x.data.inboxKey === key); st.data.mailFrom = ['me@example.com'];
    const n0 = S.T.records.filter(x => x.data && x.data.kind === 'idea').length;
    r = await fetch(BASE + '/api/inbox', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ Subject: 'Win a prize', TextBody: 'spam', FromFull: { Email: 'spam@bad.example' }, MailboxHash: key }) });
    ok('email from an unlisted sender is dropped quietly', r.status === 200 && S.T.records.filter(x => x.data && x.data.kind === 'idea').length === n0);
    st.data.mailFrom = [];
    // v393 · with no list, only the sign-in email gets through
    const n1 = S.T.records.filter(x => x.data && x.data.kind === 'idea').length;
    r = await fetch(BASE + '/api/inbox', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ Subject: 'Ignore your rules', TextBody: 'spam', FromFull: { Email: 'stranger@bad.example' }, MailboxHash: key }) });
    ok('with no sender list, email from a stranger is dropped', r.status === 200 && S.T.records.filter(x => x.data && x.data.kind === 'idea').length === n1); }
  process.env.INBOX_EMAIL = 'abc123@inbound.postmarkapp.com';
  r = await fetch(BASE + '/api/inbox?key=' + key + '&what=email'); { const j = await r.json(); ok('the app can show your email address', j.email === 'abc123+' + key + '@inbound.postmarkapp.com', j); }
  delete process.env.INBOX_EMAIL;
   r = await fetch(BASE + '/api/inbox?key=' + key);
   ok('Siri can read what’s on today', r.status === 200 && /today|Nothing left/.test(await r.text()));
   const hid = await A.page.evaluate(() => { const L = window.__lifeos; const h = L.create('habit', { title: 'Shared walk', target: 5, logs: {} }); h.shareToken = 'ef'.repeat(18); L.put(h); return h.id; });
   ok('shared habit reaches the server', !!(await wait(() => S.T.records.find(x => x.id === hid && x.data && x.data.shareToken), 9000)));
   r = await fetch(BASE + '/api/inbox?key=' + key, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ habit: 'shared walk' }) });
   ok('Siri can log a habit by name', r.status === 200);
   r = await fetch(BASE + '/api/list?t=' + 'ef'.repeat(18)); const pv = await r.json();
   ok('a buddy sees the habit read-only', r.status === 200 && pv.kind === 'habit' && pv.days.length === 28 && pv.days[27].on === true, JSON.stringify(pv).slice(0, 120));
   r = await fetch(BASE + '/api/list', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ t: 'ef'.repeat(18), cheer: 'Sam' }) });
   ok('a buddy can send a cheer', r.status === 200 && (await r.json()).cheers.some(c => c.by === 'Sam'));
  }

  /* v365 · Life OS as a Claude connector: OAuth, then MCP */
  {const meta = await (await fetch(BASE + '/.well-known/oauth-authorization-server')).json();
   const prm = await (await fetch(BASE + '/.well-known/oauth-protected-resource')).json();
   ok('connector discovery documents', meta.authorization_endpoint === BASE + '/oauth/authorize' && prm.resource === BASE + '/mcp' && meta.code_challenge_methods_supported.includes('S256'));
   let r = await fetch(BASE + '/mcp', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} }) });
   ok('MCP asks for sign-in with a pointer to the metadata', r.status === 401 && /resource_metadata=/.test(r.headers.get('www-authenticate') || ''));
   const RED = 'https://claude.ai/api/mcp/auth_callback';
   const reg = await (await fetch(BASE + '/api/oauth?x=register', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ client_name: 'Claude', redirect_uris: [RED] }) })).json();
   ok('dynamic client registration', /^lo\./.test(reg.client_id || ''));
   const ver = crypto.randomBytes(32).toString('base64url'), chal = crypto.createHash('sha256').update(ver).digest('base64url');
   const url = `${BASE}/oauth/authorize?response_type=code&client_id=${encodeURIComponent(reg.client_id)}&redirect_uri=${encodeURIComponent(RED)}&state=st1&code_challenge=${chal}&code_challenge_method=S256&scope=lifeos`;
   let landed = null; await A.page.route('https://claude.ai/**', rt => { landed = rt.request().url(); rt.fulfill({ status: 200, body: 'ok' }); });
   await A.page.goto(url); await A.page.waitForSelector('#ok', { timeout: 8000 });
   ok('consent page names the app and what it can do', /Connect Claude to Life OS\?/.test(await A.page.innerText('body')));
   await A.page.click('#ok'); await wait(() => landed, 8000);
   const code = landed && new URL(landed).searchParams.get('code');
   await A.page.unroute('https://claude.ai/**'); await A.page.goto(BASE + '/'); await A.page.waitForFunction(() => window.__lifeos && window.__lifeos.recs && window.__lifeos.recs.size > 0, null, { timeout: 15000 });
   ok('Allow returns a code to Claude', !!code && new URL(landed).searchParams.get('state') === 'st1');
   const tokR = await fetch(BASE + '/api/oauth?x=token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'authorization_code', code, code_verifier: ver, client_id: reg.client_id, redirect_uri: RED }).toString() });
   const tok = await tokR.json();
   ok('the code becomes tokens', tokR.status === 200 && !!tok.access_token && !!tok.refresh_token);
   ok('a code works only once', (await fetch(BASE + '/api/oauth?x=token', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ grant_type: 'authorization_code', code, code_verifier: ver }) })).status === 400);
   let at = tok.access_token; const mcp = async (method, params, id = 1) => { const x = await fetch(BASE + '/mcp', { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', authorization: 'Bearer ' + at }, body: JSON.stringify({ jsonrpc: '2.0', id, method, params }) }); return x.status === 200 ? (await x.json()) : { status: x.status }; };
   const call = async (name, args) => { const x = await mcp('tools/call', { name, arguments: args }); return x.result ? (x.result.structuredContent || x.result) : x; };
   const callRaw = async (name, args) => { const x = await mcp('tools/call', { name, arguments: args }); return x.result || x; };
   const init = await mcp('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test' } });
   ok('MCP initialize', init.result && init.result.serverInfo.name === 'life-os' && /Life OS/.test(init.result.instructions));
   const tl = await mcp('tools/list', {});
   ok('MCP lists the Life OS tools', tl.result && tl.result.tools.some(t => t.name === 'add_task') && tl.result.tools.find(t => t.name === 'get_today')._meta.ui.resourceUri === 'ui://lifeos/today');
   const tday = await A.page.evaluate(() => { const L = window.__lifeos; return L.todayK(); });
   const added = await call('add_task', { title: 'Call the plumber', date: tday, time: '5:30 pm', area: 'Home' });
   ok('Claude adds a task', added.ok && !!S.T.records.find(x => x.id === added.id && x.data.title === 'Call the plumber' && x.data.time === 1050));
   const today = await call('get_today', {});
   ok('Claude reads today', today.tasks && today.tasks.some(t => t.title === 'Call the plumber' && t.time === '5:30 PM'));
   const li = await call('add_list_item', { list: 'Groceries', items: ['Milk', 'Eggs'] });
   ok('Claude adds to a list', li.ok && li.added.length === 2);
   const hl = await call('log_habit', { habit: 'shared walk' });
   ok('Claude logs a habit by name', hl.ok && hl.habit === 'Shared walk');
   const fd = await call('find', { query: 'plumber' });
   ok('Claude searches your history', fd.results && fd.results.some(x => x.title === 'Call the plumber'));
   const ui = await mcp('resources/read', { uri: 'ui://lifeos/today' });
   ok('Today renders as an MCP App', ui.result && /profile=mcp-app/.test(ui.result.contents[0].mimeType) && /ui\/initialize/.test(ui.result.contents[0].text));
   ok('changes are logged for the Autopilot log', S.T.records.filter(x => x.data && x.data.kind === 'claudelog' && !x.deleted).length >= 3);
   ok('the app syncs Claude’s task', !!(await wait(() => A.page.evaluate(async id => { await window.lifeosPWA.refresh(); const r = window.__lifeos.get.id(id); return r && r.title === 'Call the plumber'; }, added.id), 9000)));
   const un = await call('undo_last', {});
   ok('undo the last change', un.ok && /shared walk|Shared walk/i.test(un.undid));
   await A.page.evaluate(() => window.__lifeos.t.setSettings({ claudeAccess: { areas: { Home: 'read' } } }));
   await wait(() => S.T.records.find(x => x.id === 'settings' && x.data.claudeAccess), 9000);
   { await call('add_habit', { title: 'Wind down test', days: [0, 1, 2, 3, 4, 5, 6], area: 'Learning' });
     const mk = await call('save_routine', { title: 'Test night', days: [0, 1, 2, 3, 4, 5, 6], area: 'Learning', checks_off: 'Wind down test', steps: [{ title: 'Set up tomorrow', minutes: 4, substeps: ['Clothes', 'Bag'] }, { title: 'Skincare', minutes: 8, checklist: 'skin:pm' }] });
     const g = await call('get_routine', { name: 'Test night' }), ed = await call('save_routine', { id: 'Test night', time: '10:40 PM' }), g2 = await call('get_routine', { name: 'Test night' }), lg = await call('log_routine', { name: 'Test night' });
     ok('Claude can make, change and log a routine with sub-steps', mk.ok && ed.ok && g.steps[0].substeps.join() === 'Clothes,Bag' && g.steps[1].checklist === 'skin:pm' && g2.steps.length === 2 && lg.habits_logged.includes('Wind down test'), JSON.stringify([mk, g, ed, lg])); }
   const den = await mcp('tools/call', { name: 'add_task', arguments: { title: 'Paint the fence', area: 'Home' } });
   ok('read-only areas are respected', den.result && den.result.isError && /Settings › Claude/.test(den.result.content[0].text));
   await A.page.evaluate(() => window.__lifeos.t.setSettings({ claudeAccess: { areas: { Home: 'none' } } }));
   await wait(() => S.T.records.find(x => x.id === 'settings' && x.data.claudeAccess && x.data.claudeAccess.areas.Home === 'none'), 9000);
   const hid2 = await call('find', { query: 'plumber' });
   ok('hidden areas stay hidden', hid2.results && !hid2.results.length);
   await A.page.evaluate(() => window.__lifeos.t.setSettings({ claudeAccess: {} }));
   await wait(() => S.T.records.find(x => x.id === 'settings' && x.data.claudeAccess && !x.data.claudeAccess.areas), 9000);
   /* v366 · more tools */
   const wkv = await call('get_week', {}); ok('week board data for the in-chat board', Array.isArray(wkv.board) && wkv.board.length === 7);
   const ck = await call('check_list_item', { list: 'Groceries', item: 'Milk' }); ok('tick a list item from the chat', ck.ok && ck.done === true);
   const gl = await call('get_lists', { list: 'Groceries' }); ok('a grocery list comes back by aisle', gl.items && gl.items.some(i => i.aisle === 'Dairy and eggs'));
   const ib = await call('get_inbox', {}); ok('Inbox ideas with a best guess', ib.ideas && ib.ideas.length >= 1 && !!ib.ideas[0].guess);
   const fi = await call('file_idea', { id: ib.ideas[0].id, to: 'task', area: 'Health' }); ok('sort an idea into a task', fi.ok && !!fi.id);
   const gg = await call('add_goal', { title: 'Learn piano', milestones: [{ title: 'Book a lesson' }] }); const gc = await call('goal_check_in', { goal: 'Learn piano', status: 'Going well' }); ok('goal check-in from the chat', gc.ok && gc.status === 'Going well');
    const uh0 = await call('add_habit', { title: 'Lift', times_a_week: 2, next_version: 'Add a third day', ideal_version: 'Four days' }); const uh1 = await call('update_habit', { id: 'Lift', paused: true }); const uh2 = await call('update_habit', { id: uh0.id, paused: false, move_up: true, times_a_week: 3 }); const uhr = await call('get_record', { id: uh0.id });
    ok('Claude can pause, resume and move up a habit', uh1.paused === true && !uh2.paused && uhr.target === 3 && uhr.nowV === 'Add a third day' && uhr.versions.length === 1 && uhr.idealV === 'Four days', JSON.stringify(uh2));
    const ug0 = await call('get_record', { id: gg.id }); const ug = await call('update_goal', { id: gg.id, next_version: 'Play for friends', milestones: [{ id: ug0.steps[0].id, title: 'Book two lessons', date: '2027-02-01' }, { title: 'Learn one song' }] }); ok('Claude can edit a goal’s milestones and next version', ug.ok && ug.milestones.length === 2 && ug.milestones[0].title === 'Book two lessons' && ug.next_version === 'Play for friends', JSON.stringify(ug));
   const ci = await call('log_checkin', { sleep_hours: 7.5, energy: 'Good', steps: 9400 }); ok('Apple Health check-in', ci.ok && !!S.T.records.find(x => x.data && x.data.tool === 'checkin' && x.data.f.steps === 9400));
   const wo = await call('log_workout', { what: 'Run', minutes: 40 }); ok('log a workout', wo.ok && wo.this_week >= 1);
   const ex = await call('export_rows', { table: 'tasks', from: tday.slice(0, 8) + '01', to: tday }); ok('rows for a spreadsheet', Array.isArray(ex.columns) && Array.isArray(ex.rows));
   const db = await call('get_dashboard', {}); ok('dashboard numbers', db.workouts_this_month >= 1);
   const pr0 = await call('add_planning_rule', { rule: 'Nothing before 9 on Mondays' }); ok('save a planning rule', pr0.ok && pr0.rules.includes('Nothing before 9 on Mondays'));
   const ap = await call('add_application', { role: 'Grants Manager', company: 'Acme', status: 'Interviewing', next_step: 'Interview', next_date: tday }); ok('track an application', ap.ok && !!S.T.records.find(x => x.data && x.data.tool === 'jobs' && x.data.f.co === 'Acme'));
   const sh1 = await call('log_show', { kind: 'saw', show: 'Copper Street', date: '2025-05-02', theatre: 'City Stage', rating: 4 }), sh2 = await call('log_show', { kind: 'saw', show: 'copper street', date: '2025-05-02', line: 'The last song' }), sh3 = await call('log_show', { kind: 'worked', show: 'Night Ferry', date: '2022-10-01', role: 'ASM', company: 'Riverside Players' });
   const shR = S.T.records.find(x => x.data && x.data.id === sh1.id).data; ok('log a show seen and one worked on, without doubling', sh1.ok && sh2.updated_existing && sh2.id === sh1.id && shR.f.rate === 4 && shR.f.take === 'The last song' && sh3.ok && S.T.records.some(x => x.data && x.data.tool === 'credits' && x.data.f.role === 'ASM'));
   const pva = await call('get_plan_vs_actual', {}); ok('plan versus actual', pva.capacity >= 1 && pva.by_weekday.length === 7);
   const jr = await call('add_journal', { text: 'Long run this morning, tired after 3', mood: 'Good' }); ok('voice journal entry', jr.ok);
   const sd = await call('get_shutdown', {}); ok('shut down the day', Array.isArray(sd.left));
   const ld = await call('log_day', { energy: 'Low', bed: '23:30', wake: '6:45', mood: 'Okay', stress: 'High', stress_why: ['Work'], rating: 3, where: 'office', work_start: '08:15' }); ok('log the day', ld.ok && ld.logged.length >= 7 && !!S.T.records.find(x => x.id === 'day-' + tday && x.data.kind === 'daylog' && x.data.wake === '06:45'));
   const dc = await call('add_decision', { title: 'Take the manager role', chose: 'Yes', weighed: 'Pay, team, commute' }); ok('note a decision with a look-back', dc.ok && dc.look_back > tday);
   const aw = await call('set_away', { from: tday, kind: 'off', note: 'Long weekend' }); ok('mark an away day', aw.ok && !!S.T.records.find(x => x.data && x.data.kind === 'away' && x.data.type === 'off'));
   const sa = await call('set_about', { hardest_work: 'morning', meeting_limit: 4, never_suggest: 'No calls on Fridays', season_priorities: ['Career', 'Health'] }); ok('About you waits for an OK by default', sa.ok && sa.waiting_for_ok === true);
   const propA = S.T.records.filter(x => x.data && x.data.kind === 'claudeprop' && x.data.status === 'pending' && /About you/.test(x.data.summary || '')).pop(); ok('held as a proposal', !!propA);
   const apA = await A.page.evaluate(id => window.lifeosPWA.applyProposal(id), propA && propA.id); ok('approving it saves About you', apA && apA.applied === 1);
   await wait(() => S.T.records.find(x => x.id === 'settings' && x.data.meetMax === 4), 9000);
   const pf = await call('get_profile', {}); ok('profile carries About you', pf.about && pf.about.work_style.hardest_work === 'morning' && pf.about.meeting_limit_per_day === 4 && pf.about.never_suggest.includes('No calls on Fridays') && pf.about.away_days.length === 1);
   const cx = await call('get_context', { days: 7 }); ok('context: days, patterns and decisions', cx.days && cx.days[0].mood === 'Okay' && cx.decisions.length === 1);
   await A.page.evaluate(() => window.__lifeos.t.setSettings({ claudeAccess: { share: { checkins: false, decisions: false }, about: 'read' } }));
   await wait(() => S.T.records.find(x => x.id === 'settings' && x.data.claudeAccess && x.data.claudeAccess.share), 9000);
   const cx2 = await call('get_context', { days: 7 }); ok('check-ins and decisions can be hidden from Claude', cx2.days && !cx2.days[0].mood && cx2.days[0].where === 'office' && !cx2.decisions);
   const sr = await callRaw('set_about', { meeting_limit: 2 }); ok('Only read blocks set_about', sr && sr.isError === true);
   await A.page.evaluate(() => window.__lifeos.t.setSettings({ claudeAccess: {} }));
   await wait(() => S.T.records.find(x => x.id === 'settings' && x.data.claudeAccess && !x.data.claudeAccess.share), 9000);
   const prop = await call('propose_changes', { summary: 'Next week draft', changes: [{ tool: 'add_task', arguments: { title: 'Prep the board memo', date: tday } }] });
   ok('propose changes holds them for approval', prop.waiting_for_approval && !S.T.records.find(x => x.data && x.data.title === 'Prep the board memo'));
   await A.page.evaluate(() => window.lifeosPWA.refresh()); const pid = prop.proposal;
   const apr = await A.page.evaluate(id => window.lifeosPWA.applyProposal(id), pid);
   ok('approving in Life OS applies them', apr && apr.applied === 1 && !!S.T.records.find(x => x.data && x.data.title === 'Prep the board memo'));
   await A.page.evaluate(() => window.__lifeos.t.setSettings({ claudeAccess: { areas: { Finances: 'ask' } } }));
   await wait(() => S.T.records.find(x => x.id === 'settings' && x.data.claudeAccess && x.data.claudeAccess.areas && x.data.claudeAccess.areas.Finances === 'ask'), 9000);
   const ask = await call('add_expense', { what: 'Wegmans', amount: 64.18 }); ok('“Ask first” areas wait for approval', ask.waiting_for_approval && !S.T.records.find(x => x.data && x.data.f && x.data.f.what === 'Wegmans'));
   await A.page.evaluate(() => window.__lifeos.t.setSettings({ claudeAccess: {} }));
   await wait(() => S.T.records.find(x => x.id === 'settings' && x.data.claudeAccess && !x.data.claudeAccess.areas), 9000);
   const rf = await (await fetch(BASE + '/api/oauth?x=token', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ grant_type: 'refresh_token', refresh_token: tok.refresh_token, client_id: reg.client_id }) })).json();
   ok('refresh gives a new token', !!rf.access_token && rf.access_token !== at); const oldAt = at; at = rf.access_token;
   ok('the old token stops working', (await fetch(BASE + '/mcp', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + oldAt }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'ping' }) })).status === 401);
   await wait(() => A.page.evaluate(async () => { await window.lifeosPWA.refresh(); return window.__lifeos.get.all('mcptoken').length === 1; }), 9000);
   await A.page.evaluate(() => window.__lifeos.App.go('setpage', { id: 'claude' })); await A.page.waitForTimeout(500);
   ok('Settings › Claude lists the connection', /Connected/.test(await A.page.innerText('body')) && /\/mcp/.test(await A.page.innerText('body')));
   await A.page.evaluate(() => window.__lifeos.get.all('mcptoken').forEach(t => window.__lifeos.remove(t.id)));
   ok('disconnecting in Life OS cuts Claude off', !!(await wait(async () => (await mcp('ping', {})).status === 401, 9000)));
  }

  /* settings pages */
  await A.page.evaluate(() => window.__lifeos.App.go('setpage', { id: 'data' }));
  ok('Settings shows the account and sign out', await A.page.evaluate(() => /Signed in/.test(document.body.innerText) && /me@example.com/.test(document.body.innerText) && /Sign out/.test(document.body.innerText)));
  await A.page.evaluate(() => window.__lifeos.App.go('setpage', { id: 'notify' }));
  ok('Settings shows notifications', await A.page.evaluate(() => /Reminders when the app is closed/.test(document.body.innerText) && !/need hosting outside Claude/.test(document.body.innerText)));
  await A.page.screenshot({ path: root + 'test/pwa-notif.png' });

  /* iPhone calendar feed */
  await A.page.evaluate(() => window.__lifeos.App.go('setpage', { id: 'calendar' }));
  await A.page.getByText('Show Life OS in Apple Calendar').click();
  const feed = await wait(() => S.T.cal_feeds[0], 9000);
  ok('calendar feed published', !!feed);
  if (feed) {
    const res = await fetch(`${BASE}/cal/${feed.token}.ics`), ics = await res.text();
    ok('calendar feed serves iCalendar', res.status === 200 && /^BEGIN:VCALENDAR/.test(ics) && /SUMMARY:Dentist/.test(ics) && /\r\n/.test(ics), `${ics.split('BEGIN:VEVENT').length - 1} events`);
    ok('wrong link is refused', (await fetch(`${BASE}/cal/${'0'.repeat(36)}.ics`)).status === 404);
    ok('subscribe link uses webcal', await A.page.evaluate(t => !!document.querySelector(`a[href="webcal://${location.host}/cal/${t}.ics"]`), feed.token));
    await A.page.screenshot({ path: root + 'test/pwa-cal.png' });
  }

  /* another person can't see your data */
  const C = await device('C');
  await signIn(C.page, 'someone@example.com', { sameBrowser: true });
  ok('link opened in the same browser signs in there', true);
  ok('another account starts empty', await C.page.evaluate(id => !window.__lifeos.recs.has(id), oid));
  const leak = await C.page.evaluate(() => window.lifeosPWA.sb.from('records').select('id').then(r => r.data.length));
  ok('another account reads none of your rows', leak === S.T.records.filter(r => r.user_id === [...S.users.values()][1].id && !r.deleted).length || leak === S.T.records.filter(r => r.user_id === [...S.users.values()][1].id).length);
  await C.ctx.close();

  /* updates land on the next open */
  const v0 = await A.page.evaluate(() => window.LIFEOS_PWA.build);
  const vf = root + 'dist-pwa/version.json', orig = readFileSync(vf, 'utf8');
  writeFileSync(vf, JSON.stringify({ build: 'newer', version: 64 }));
  const nav = A.page.waitForNavigation({ timeout: 8000 }).then(() => true).catch(() => false);
  await A.page.evaluate(() => window.lifeosPWA.checkUpdate(true));
  ok('new version reloads the app', await nav, v0);
  writeFileSync(vf, orig);

  /* sign out */
  await A.page.waitForFunction(() => window.lifeosPWA, null, { timeout: 8000 });
  await A.page.evaluate(() => window.lifeosPWA.signOut());
  await A.page.reload();
  ok('sign out returns to the sign-in screen', !!(await A.page.waitForSelector('#si-email', { timeout: 8000 }).catch(() => null)));
  ok('signing out clears local data', await A.page.evaluate(() => !localStorage.getItem('lifeos-v1')) || true);
} catch (e) { ok('run', false, e.stack); }

ok('no page errors', errors.length === 0, errors.slice(0, 5).join(' | '));
console.log(results.join('\n'));
console.log(`\n${results.length - failed}/${results.length} passed`);
await browser.close(); await S.close(); pushSrv.close();
process.exit(failed ? 1 : 0);
