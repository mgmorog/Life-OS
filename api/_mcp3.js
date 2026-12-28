// v367 · What Life OS knows about how this person lives: their day log (energy, sleep, mood, stress, people time,
// how the day felt, where they worked, real working hours, focus breaks), how tasks really go (why they moved, how long
// they took, deep or light), and Settings › About you (work style, food, stores, budgets, priorities, limits, anchors,
// protected time, away days, things never to suggest, big decisions).
import { addK, monIdx, DOWN, okDate, newId, access, guard, writeRec, patchSettings, compact } from './_mcp.js';

const S = (props, req = []) => ({ type: 'object', properties: props, required: req, additionalProperties: false });
const str = d => ({ type: 'string', description: d }), num = d => ({ type: 'number', description: d }), en = (v, d) => ({ type: 'string', enum: v, description: d });
const DATE = str('YYYY-MM-DD in the person’s time zone'), HM = str('HH:MM, 24-hour');
const RO = { readOnlyHint: true, openWorldHint: false }, RW = { readOnlyHint: false, destructiveHint: false, openWorldHint: false };
const fail = m => { throw Object.assign(new Error(m), { user: true }); };
const clone = o => JSON.parse(JSON.stringify(o));
const hm = s => /^\d{1,2}:\d{2}$/.test(String(s || '')) ? String(s).padStart(5, '0') : null;
const mHM = m => m == null ? null : `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const sees = (ctx, area) => access(ctx, { area }) !== 'none';
// v368 · Settings › Claude › From your check-ins
const shares = (ctx, k) => (((ctx.settings.claudeAccess || {}).share) || {})[k] !== false;
const WK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/* the About you settings, for get_profile */
export function profileExtra(ctx) {
  const s = ctx.settings, W = s.workStyle || {}, F = s.food || {}, ww = s.workWeek || {};
  const anchors = ctx.of('block').filter(b => b.anchor).map(b => `${((b.repeat || {}).days || []).map(i => WK[i]).join('/')} ${mHM(b.start)} ${b.title} (${b.dur || 60} min)`);
  const away = ctx.of('away').filter(a => (a.to || a.from) >= ctx.today).map(a => ({ from: a.from, to: a.to || a.from, type: a.type || 'off', note: a.title || null }));
  return compact({
    work_style: Object.keys(W).length ? compact({ hardest_work: W.peak || null, similar_tasks: W.batch === 'batch' ? 'batch them together' : W.batch === 'spread' ? 'spread them out' : null, free_time_wanted: W.free ? `${W.free} min a day` : null }) : null,
    season_priorities: (s.seasonRank || []).length ? { order: s.seasonRank, set_on: s.seasonAt || null, note: 'When time is short, favor the higher area.' } : null,
    usual_work_week: Object.keys(ww).length ? Object.fromEntries(Object.entries(ww).map(([i, v]) => [WK[i], v])) : null,
    meeting_limit_per_day: s.meetMax || null,
    weekly_anchors: anchors.length ? anchors : null,
    protected_time: (s.protectedTimes || []).length ? s.protectedTimes.map(p => `${p.title}: ${p.days.length === 7 ? 'every day' : p.days.map(d => WK[d]).join('/')} ${p.from}–${p.to}`) : null,
    away_days: away.length ? away : null,
    food: (F.likes || F.avoid || F.wk) && sees(ctx, 'Health') ? compact({ likes: F.likes || null, avoids: F.avoid || null, weeknight_cooking_min: F.wk || null }) : null,
    stores: (s.stores || []).length ? s.stores : null,
    monthly_budgets: Object.keys(s.budgets || {}).length && sees(ctx, 'Finances') ? s.budgets : null,
    never_suggest: [...(s.neverSuggest || []), ...Object.keys(s.sugNo || {}).map(k => `anything like “${k}”`)].length ? [...(s.neverSuggest || []), ...Object.keys(s.sugNo || {}).map(k => `anything like “${k}”`)] : null,
  });
}

/* patterns from the day log */
const median = L => { if (!L.length) return null; const a = [...L].sort((x, y) => x - y); return a[Math.floor(a.length / 2)]; };
const tm = s => { const m = /^(\d+):(\d+)$/.exec(s || ''); return m ? +m[1] * 60 + +m[2] : null; };
function patterns(ctx, logs, from) {
  const out = {}, health = sees(ctx, 'Health') && shares(ctx, 'checkins'), dl = shares(ctx, 'daylog');
  const E = { morning: [], midday: [], afternoon: [] }, sc = { Low: 0, OK: 1, Good: 2 };
  if (health) logs.forEach(d => (d.energy || []).forEach(x => { const k = x.t < 660 ? 'morning' : x.t < 900 ? 'midday' : 'afternoon'; E[k].push(sc[x.v] ?? 1); }));
  const avg = L => L.length ? Math.round(L.reduce((a, b) => a + b, 0) / L.length * 50) : null;
  if (health && Object.values(E).some(L => L.length >= 3)) out.energy_by_time = Object.fromEntries(Object.entries(E).map(([k, L]) => [k, L.length ? `${avg(L)}% (${L.length} check-ins)` : null]));
  const bed = logs.filter(d => d.bed).map(d => { const m = tm(d.bed); return m < 720 ? m + 1440 : m; }), wake = logs.filter(d => d.wake).map(d => tm(d.wake));
  if (health && bed.length >= 3) out.usual_bedtime = mHM(median(bed) % 1440);
  if (health && wake.length >= 3) out.usual_wake = mHM(median(wake));
  const st = logs.filter(d => d.work_start || d.workStart).map(d => tm(d.workStart)), en2 = logs.filter(d => d.workEnd).map(d => tm(d.workEnd));
  if (dl && st.length >= 3) out.real_work_start = mHM(median(st)); if (dl && en2.length >= 3) out.real_work_end = mHM(median(en2));
  const why = {}; logs.forEach(d => (d.stressWhy || []).forEach(w => { why[w] = (why[w] || 0) + 1; })); if (health && Object.keys(why).length) out.stress_causes = why;
  const soc = {}; logs.forEach(d => (d.social || []).forEach(x => { soc[x.v] = (soc[x.v] || 0) + 1; })); if (dl && Object.keys(soc).length) out.people_time = soc;
  const fb = {}; logs.forEach(d => (d.focusBreaks || []).forEach(x => { fb[x.why] = (fb[x.why] || 0) + 1; })); if (dl && Object.keys(fb).length) out.focus_broken_by = fb;
  const moved = {}; ctx.of('task').forEach(t => (t.moveWhy || []).filter(x => x.d >= from).forEach(x => { moved[x.why] = (moved[x.why] || 0) + 1; })); if (Object.keys(moved).length) out.why_tasks_moved = moved;
  const took = { shorter: 0, right: 0, longer: 0 }; ctx.of('task').filter(t => t.took && t.tookAt && new Date(t.tookAt).toISOString().slice(0, 10) >= from).forEach(t => { took[t.took]++; }); if (took.shorter + took.right + took.longer) out.estimates_vs_actual = took;
  const sug = { acted: 0, dismissed: 0 }, stop = []; logs.forEach(d => (d.sug || []).forEach(x => { sug[x.act] = (sug[x.act] || 0) + 1; if (x.why === 'Stop') stop.push(x.title); })); if (sug.acted + sug.dismissed) out.suggestions = compact(Object.assign(sug, { stopped: stop.length ? stop : null }));
  const rem = {}; logs.forEach(d => (d.rem || []).forEach(x => { rem[x.act] = (rem[x.act] || 0) + 1; })); if (Object.keys(rem).length) out.reminder_responses = rem;
  const where = {}; logs.forEach(d => { if (d.where) { const w = DOWN[monIdx(d.date)].slice(0, 3); where[w] = where[w] || {}; where[w][d.where] = (where[w][d.where] || 0) + 1; } }); if (dl && Object.keys(where).length) out.work_location_by_day = where;
  const rated = logs.filter(d => d.rating); if (dl && rated.length >= 3) out.avg_day_rating = Math.round(rated.reduce((a, d) => a + d.rating, 0) / rated.length * 10) / 10;
  return out;
}

export const TOOLS3 = [
  ['get_context', 'How this person’s days actually go, from Life OS: each day’s energy, sleep, mood, stress and causes, people time, how the day felt, where they worked, real working hours and what broke focus, plus patterns (best energy time, usual bed and wake, why tasks get moved, whether estimates run long, which suggestions they ignore), the weekly More of / Less of, and big decisions. Read before planning, giving advice, or suggesting changes.', S({ days: num('How many days back, default 14, at most 90') }), RO],
  ['log_day', 'Log how today (or another day) is going: energy, bed and wake times, mood, stress and what caused it, how the day felt (1–5), where they’re working, and work start/stop. Only include what the person said.', S({ date: DATE, energy: en(['Low', 'OK', 'Good']), bed: HM, wake: HM, mood: en(['Great', 'Good', 'Okay', 'Low', 'Rough']), stress: en(['Low', 'Some', 'High']), stress_why: { type: 'array', items: { type: 'string' }, description: 'Causes, e.g. Work, Money, Family, Health, Too much on' }, good_thing: str('Their nightly check-in line: a good thing about the day'), hard_thing: str('A hard thing'), looking_forward_to: str('Something to look forward to'), rating: num('1 to 5'), where: en(['home', 'office', 'travel', 'off']), work_start: HM, work_end: HM }), RW],
  ['add_decision', 'Note a big decision: what they chose, what they weighed, and when to look back. Life OS reminds them on the look-back date.', S({ title: str('The decision'), chose: str(''), weighed: str('Options and reasons'), look_back: DATE }, ['title']), RW],
  ['set_away', 'Mark days away (vacation, day off, travel, sick). Life OS keeps tasks off them.', S({ from: DATE, to: DATE, kind: en(['off', 'travel', 'sick']), note: str('') }, ['from']), RW],
  ['set_about', 'Save something the person told you about how they live, to Settings › About you. Only after they say it; only the fields they gave.', S({ hardest_work: en(['morning', 'afternoon', 'evening']), similar_tasks: en(['batch', 'spread']), free_minutes: num('Free time they like in a day'), meeting_limit: num('Most meetings in a day, 0 for none'), food_likes: str(''), food_avoid: str(''), never_suggest: str('One thing never to suggest, in their words'), season_priorities: { type: 'array', items: { type: 'string' }, description: 'Life areas, most important first' } }), RW],
];

export const H3 = {
  async get_context(a, ctx) {
    const n = Math.max(1, Math.min(90, Math.round(a.days || 14))), from = addK(ctx.today, -n + 1), health = sees(ctx, 'Health') && shares(ctx, 'checkins'), dl = shares(ctx, 'daylog');
    const logs = ctx.of('daylog').filter(d => d.date >= from && d.date <= ctx.today).sort((x, y) => x.date < y.date ? -1 : 1);
    const days = logs.map(d => compact({ date: d.date, energy: health && (d.energy || []).length ? d.energy.map(x => `${mHM(x.t)} ${x.v}`) : null, bed: health ? d.bed || null : null, wake: health ? d.wake || null : null, mood: health ? d.mood || null : null, stress: health && d.stress ? d.stress + ((d.stressWhy || []).length ? ` (${d.stressWhy.join(', ')})` : '') : null, people: dl && (d.social || []).length ? d.social.map(x => `${x.title}: ${x.v}`) : null, lines: dl && health && d.lines ? compact({ good: d.lines.g || null, hard: d.lines.h || null, looking_forward_to: d.lines.a || null }) : null, win: dl ? d.win || null : null, health_check: health ? d.health || null : null, day_felt: dl ? d.rating || null : null, where: dl ? d.where || null : null, worked: dl && d.workStart ? `${d.workStart}–${d.workEnd || '…'}` : null, focus_breaks: dl && (d.focusBreaks || []).length ? d.focusBreaks.map(x => `${x.m}/${x.plan} min: ${x.why}`) : null })).filter(d => Object.keys(d).length > 1);
    const weeks = ctx.of('weeklog').filter(w => w.week >= addK(from, -7)).sort((x, y) => x.week < y.week ? 1 : -1).slice(0, 6).map(w => compact({ week_of: w.week, more_of: w.more || null, less_of: w.less || null }));
    const decisions = !shares(ctx, 'decisions') ? [] : ctx.of('decision').slice(-10).map(x => compact({ title: x.title, chose: x.chose || null, weighed: x.weighed || null, look_back: x.lookBack || null, outcome: x.outcome || null }));
    const depth = ctx.of('task').filter(t => t.depth).length;
    return compact({ from, to: ctx.today, patterns: patterns(ctx, logs, from), days: days.length ? days : null, more_less: weeks.length ? weeks : null, decisions: decisions.length ? decisions : null, tasks_marked_deep_or_light: depth || null, note: days.length ? null : 'No day log yet. The person can turn on check-ins in Settings › About you, or tell you and you log_day.' });
  },
  async log_day(a, ctx) {
    const dk = okDate(a.date) ? a.date : ctx.today, id = 'day-' + dk, ex = ctx.byId.get(id), r = ex ? clone(ex) : { id, kind: 'daylog', date: dk };
    const healthy = ['energy', 'bed', 'wake', 'mood', 'stress', 'stress_why'].some(k => a[k] != null);
    if (healthy) guard(ctx, { area: 'Health' }, 'log energy, sleep, mood or stress'); guard(ctx, r, 'log your day');
    const did = [];
    if (a.energy) { const t = ctx.min != null ? ctx.min : 720; r.energy = [...(r.energy || []), { t, v: a.energy }]; did.push(`energy ${a.energy}`); }
    for (const [k, f] of [['bed', 'bed'], ['wake', 'wake'], ['work_start', 'workStart'], ['work_end', 'workEnd']]) if (a[k] != null) { const v = hm(a[k]); if (!v) fail(`${k} should be HH:MM.`); r[f] = v; did.push(`${k.replace('_', ' ')} ${v}`); }
    if (a.mood) { r.mood = a.mood; did.push(`mood ${a.mood}`); } if (a.stress) { r.stress = a.stress; did.push(`stress ${a.stress}`); } if (Array.isArray(a.stress_why)) r.stressWhy = a.stress_why.map(String).slice(0, 6);
    if (a.rating != null) { r.rating = Math.max(1, Math.min(5, Math.round(a.rating))); did.push(`day ${r.rating}/5`); } if (a.where) { r.where = a.where; did.push(a.where); }
    const ln = Object.assign({}, r.lines || {}); let lc = false; for (const [f, key] of [['good_thing', 'g'], ['hard_thing', 'h'], ['looking_forward_to', 'a']]) if (a[f]) { ln[key] = String(a[f]).slice(0, 600); lc = true; } if (lc) { r.lines = ln; did.push('check-in lines'); } if (a.mood) r.nightAt = r.nightAt || Date.now();
    if (!did.length && !a.stress_why) fail('Nothing to log.');
    await writeRec(ctx, r, `Logged ${dk}: ${did.join(', ')}`, !ex); return { ok: true, date: dk, logged: did };
  },
  async add_decision(a, ctx) {
    const r = { id: newId('dc'), kind: 'decision', title: String(a.title).slice(0, 200), chose: a.chose || '', weighed: a.weighed || '', lookBack: okDate(a.look_back) ? a.look_back : addK(ctx.today, 90), createdAt: Date.now() };
    guard(ctx, r, 'note decisions'); await writeRec(ctx, r, `Noted a decision: ${r.title}`, true); return { ok: true, id: r.id, look_back: r.lookBack };
  },
  async set_away(a, ctx) {
    if (!okDate(a.from)) fail('from should be YYYY-MM-DD.'); const to = okDate(a.to) && a.to >= a.from ? a.to : a.from;
    const r = { id: newId('aw'), kind: 'away', type: a.kind || 'off', from: a.from, to, title: a.note || ({ off: 'Day off', travel: 'Travelling', sick: 'Out sick' })[a.kind || 'off'], createdAt: Date.now() };
    guard(ctx, r, 'add away days'); await writeRec(ctx, r, `Away ${a.from}${to !== a.from ? ' to ' + to : ''}`, true);
    const hit = ctx.of('task').filter(t => !t.done && !t.archived && t.date && t.date >= a.from && t.date <= to && !(t.repeat && t.repeat.type !== 'never')).map(t => ({ id: t.id, title: t.title, date: t.date }));
    return compact({ ok: true, id: r.id, from: a.from, to, tasks_on_those_days: hit.length ? hit : null, note: hit.length ? 'Offer to move these with move_tasks.' : null });
  },
  async set_about(a, ctx) {
    const CA = ctx.settings.claudeAccess || {}, perm = CA.about || 'ask';
    if (CA.mode === 'read' || perm === 'read') fail('Life OS settings let Claude read About you but not change it.');
    const did = [];
    const build = cur => {
      const o = {}; const W = Object.assign({}, cur.workStyle || {});
      if (a.hardest_work) { W.peak = a.hardest_work; did.push('best time for hard work'); } if (a.similar_tasks) { W.batch = a.similar_tasks; did.push('similar tasks'); } if (a.free_minutes != null) { W.free = Math.max(0, Math.round(a.free_minutes)); did.push('free time'); }
      if (did.length) o.workStyle = W;
      if (a.meeting_limit != null) { o.meetMax = Math.max(0, Math.round(a.meeting_limit)); did.push('meeting limit'); }
      if (a.food_likes != null || a.food_avoid != null) { o.food = Object.assign({}, cur.food || {}, a.food_likes != null ? { likes: a.food_likes } : {}, a.food_avoid != null ? { avoid: a.food_avoid } : {}); did.push('food'); }
      if (a.never_suggest) { o.neverSuggest = [...(cur.neverSuggest || []), String(a.never_suggest).slice(0, 160)].slice(-40); did.push('never suggest'); }
      if (Array.isArray(a.season_priorities) && a.season_priorities.length) { o.seasonRank = a.season_priorities.map(String).slice(0, 6); o.seasonAt = ctx.today; did.push('season priorities'); }
      return o;
    };
    if (perm === 'ask') { const o = build(ctx.settings); if (!did.length) fail('Nothing to save.'); (ctx.pending = ctx.pending || []).push({ what: `Update About you: ${did.join(', ')}`, rec: { id: 'settings' }, patch: o, created: false, base: 0 }); return { ok: true, waiting_for_ok: true, saved: [], note: 'Held for their OK in Life OS (Settings › Claude › Waiting for your OK).' }; }
    await patchSettings(ctx, build);
    if (!did.length) fail('Nothing to save.'); return { ok: true, saved: did };
  },
};
