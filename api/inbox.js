// v357 · Add to Life OS from anywhere: iPhone Shortcuts, the share menu (through a Shortcut) and forwarded email.
// Each person has a private key in their settings (inboxKey). Anyone with the key can add ideas, log a habit by name,
// or read today's open tasks as text — nothing else. Make a new key in Settings to turn an old one off.
import { admin } from './_lib.js';
import crypto from 'node:crypto';
import { occurs } from './_mcp.js';

const OK = /^[0-9a-f]{32,40}$/;
const clean = (s, n) => String(s || '').replace(/[\u0000-\u0008\u000b-\u001f]/g, ' ').trim().slice(0, n);
const dayKey = (tz) => { try { return new Intl.DateTimeFormat('en-CA', { timeZone: tz || 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); } catch (e) { return new Date().toISOString().slice(0, 10); } };
async function owner(db, key) {
  const { data } = await db.from('records').select('user_id,data').eq('id', 'settings').eq('data->>inboxKey', key).limit(1);
  return data && data[0] ? data[0] : null;
}
/* what a scale sends through Apple Health, and how each reading is read ("199.1 lb", "90.3 kg", "23.4 %", 0.234) */
const SCALE = [
  { key: 'weight', what: 'Weight', unit: 'lb', re: /^weight\b/i, min: 40, max: 900 },
  { key: 'bodyfat', what: 'Body fat', unit: '%', re: /^body fat/i, min: 2, max: 75 },
  { key: 'lean', what: 'Fat-free mass', unit: 'lb', re: /^(fat-free|lean)/i, min: 20, max: 600 }
];
function readScale(m, raw) {
  const s = String(raw == null ? '' : raw).trim(), g = /\d+(?:[.,]\d+)?/.exec(s); if (!g) return null;
  let v = +g[0].replace(',', '.');
  if (m.unit === 'lb' && /\d\s*kg\b/i.test(s)) v *= 2.20462262;
  if (m.unit === '%' && v > 0 && v < 1) v *= 100;
  v = Math.round(v * 10) / 10; return v >= m.min && v <= m.max ? v : null;
}
function readDay(raw, tk) {
  const s = String(raw || '').trim(); if (!s) return tk;
  const iso = /^(\d{4}-\d\d-\d\d)/.exec(s); if (iso) return iso[1] <= tk ? iso[1] : null;
  const t = Date.parse(s.replace(/[\u202f\u00a0]/g, ' ').replace(/\s+at\s+/i, ' ') + ' UTC'); if (isNaN(t)) return null;
  const dk = new Date(t).toISOString().slice(0, 10); return dk <= tk ? dk : null;
}
export default async function handler(req, res) {
  res.setHeader('cache-control', 'no-store');
  const body = typeof req.body === 'string' ? (() => { try { return JSON.parse(req.body); } catch (e) { return Object.fromEntries(new URLSearchParams(req.body)); } })() : (req.body || {});
  // v372 · email: Postmark sends the +part as MailboxHash; other services send the address it went to
  const plus = a => { const m = /[^\s<,"+]+\+([0-9a-f]{32,40})@/i.exec(String(a || '')); return m ? m[1].toLowerCase() : ''; };
  const key = String((req.query && req.query.key) || body.key || body.MailboxHash || plus(body.OriginalRecipient) || plus(body.To) || plus(body.to) || plus(body.recipient) || '');
  if (!OK.test(key)) return res.status(404).json({ error: 'not found' });
  const db = admin();
  const own = await owner(db, key);
  if (!own) return res.status(404).json({ error: 'not found' });
  const uid = own.user_id, tz = (own.data && own.data.tz) || (req.query && req.query.tz) || null, tk = dayKey(tz);
  if (req.method === 'GET' && req.query && req.query.what === 'email') {
    // the address to send things to: INBOX_EMAIL (like abc123@inbound.postmarkapp.com) with this person's key after a +
    const base = String(process.env.INBOX_EMAIL || ''); const m = /^([^@\s]+)@([^@\s]+)$/.exec(base);
    return res.status(200).json({ email: m ? `${m[1]}+${key}@${m[2]}` : null });
  }
  if (req.method === 'GET') {
    // what's on today, as plain text for Siri
    const { data } = await db.from('records').select('data').eq('user_id', uid).eq('deleted', false).eq('data->>kind', 'task').eq('data->>date', tk).limit(200);
    const open = (data || []).map(r => r.data).filter(t => !(t.doneDates && t.doneDates[tk])).map(t => t.title).filter(Boolean);
    res.setHeader('content-type', 'text/plain; charset=utf-8');
    return res.status(200).send(open.length ? `${open.length} thing${open.length > 1 ? 's' : ''} today: ${open.slice(0, 8).join(', ')}.` : 'Nothing left on your list today.');
  }
  if (req.method !== 'POST') { res.setHeader('allow', 'GET, POST'); return res.status(405).end(); }
  const now = Date.now();
  // log a habit by name
  if (body.habit) {
    const name = clean(body.habit, 80).toLowerCase();
    const { data } = await db.from('records').select('id,data').eq('user_id', uid).eq('deleted', false).eq('data->>kind', 'habit').limit(200);
    const h = (data || []).find(r => String(r.data.title || '').toLowerCase() === name) || (data || []).find(r => String(r.data.title || '').toLowerCase().includes(name));
    if (!h) return res.status(404).json({ error: `No habit called ${body.habit}` });
    const logs = Object.assign({}, h.data.logs || {}); logs[tk] = h.data.track === 'count' ? (+logs[tk] || 0) + 1 : true;
    const { error } = await db.from('records').update({ data: { ...h.data, logs, updatedAt: now } }).eq('user_id', uid).eq('id', h.id);
    return error ? res.status(500).json({ error: 'save failed' }) : res.status(200).json({ ok: true, logged: h.data.title });
  }
  // v418 · scale readings from Apple Health: {weight, bodyfat, lean, date}. One reading a day per measurement; sending it again just updates it.
  if (SCALE.some(m => body[m.key] != null && body[m.key] !== '')) {
    const dk = readDay(body.date, tk);
    if (!dk) return res.status(400).json({ error: 'That date could not be read. Use ISO 8601.' });
    const { data } = await db.from('records').select('id,data').eq('user_id', uid).eq('deleted', false).eq('data->>kind', 'entry').eq('data->>tool', 'measure').limit(200);
    const logged = [], ids = [];
    for (const m of SCALE) {
      const v = readScale(m, body[m.key]); if (v == null) continue;
      const hit = (data || []).find(r => m.re.test(String((r.data.f || {}).what || '')));
      const rec = hit ? hit.data : { id: 'e' + crypto.randomUUID().replace(/-/g, '').slice(0, 15), kind: 'entry', hub: 'Health', tool: 'measure', f: { what: m.what, unit: m.unit, logs: [] }, createdAt: now };
      const f = Object.assign({}, rec.f, { logs: [...((rec.f || {}).logs || []).filter(l => l.date !== dk), { date: dk, v }] });
      const { error } = await db.from('records').upsert({ user_id: uid, id: rec.id, data: { ...rec, f, updatedAt: now }, deleted: false }, { onConflict: 'user_id,id' });
      if (error) return res.status(500).json({ error: 'save failed' });
      logged.push(`${m.what} ${v}`); ids.push(rec.id);
    }
    if (!logged.length) return res.status(400).json({ error: 'No readings in there' });
    // today's reading also ticks today's task that asks for it
    if (dk === tk) {
      const { data: T } = await db.from('records').select('id,data').eq('user_id', uid).eq('deleted', false).eq('data->>kind', 'task').limit(1000);
      for (const { id: tid, data: t } of T || []) if (!t.archived && Array.isArray(t.measure) && t.measure.length && t.measure.every(i => ids.includes(i)) && occurs(t.date, t.repeat, tk, t.skip) && !(t.doneDates || {})[tk]) await db.from('records').update({ data: { ...t, doneDates: { ...(t.doneDates || {}), [tk]: now }, updatedAt: now } }).eq('user_id', uid).eq('id', tid);
    }
    return res.status(200).json({ ok: true, date: dk, logged });
  }
  // an idea for the Inbox: from a Shortcut ({text, note, url}) or an email service ({subject, text|TextBody|plain, from})
  const isMail = !!(body.subject || body.Subject || body.From || body.from || body.sender);
  const strip = h => String(h || '').replace(/<(br|\/p|\/div|\/li)[^>]*>/gi, '\n').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/[ \t]+/g, ' ').replace(/\n\s*\n\s*\n+/g, '\n\n');
  const fromAddr = String((body.FromFull && body.FromFull.Email) || body.sender || body.from || body.From || '').toLowerCase();
  const fromEmail = (/[^\s<>"]+@[^\s<>"]+/.exec(fromAddr) || [''])[0];
  if (isMail) {
    // only from your own addresses, when you've listed some (anything else is dropped quietly)
    // v393 · with no list, only the account's own sign-in email is accepted (a leaked address can't fill the Inbox)
    let allow = ((own.data && own.data.mailFrom) || []).map(x => String(x).toLowerCase().trim()).filter(Boolean);
    if (!allow.length) { try { const { data: u } = await db.auth.admin.getUserById(uid); if (u && u.user && u.user.email) allow = [u.user.email.toLowerCase()]; } catch (e) {} }
    if (!allow.includes(fromEmail)) return res.status(200).json({ ok: true });
  }
  const subj = String(body.subject || body.Subject || '').replace(/^\s*((re|fwd?|fw)\s*:\s*)+/i, '');
  const title = clean((isMail ? subj : body.text || body.title) || '', 200);
  const mailText = body.TextBody || body['body-plain'] || body.plain || (isMail ? body.text : '') || strip(body.HtmlBody || body.html || body['body-html']);
  const note = clean(isMail ? mailText : (body.note || body.url || ''), isMail ? 12000 : 4000);
  if (!title && !note) return res.status(400).json({ error: 'Nothing to add' });
  const id = 'i' + crypto.randomUUID().replace(/-/g, '').slice(0, 15);
  const data = { id, kind: 'idea', title: title || note.split('\n')[0].slice(0, 120), notes: title ? note : note.split('\n').slice(1).join('\n'), photos: [], createdAt: now, updatedAt: now, via: isMail ? 'email' : 'shortcut' };
  if (isMail) { data.mail = { from: fromEmail || null, at: now }; data.source = 'Email'; }
  const { error } = await db.from('records').insert({ user_id: uid, id, data, deleted: false });
  return error ? res.status(500).json({ error: 'save failed' }) : res.status(200).json({ ok: true });
}
