// Builds Life OS from src/ for two targets:
//   --target artifact  → life-os.html, the single page published on claude.ai (unchanged from before)
//   --target pwa       → dist-pwa/, the installable home-screen app (Vercel serves this folder)
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { transform, build } from 'esbuild';

const root = new URL('.', import.meta.url).pathname;
const target = (process.argv.find(a => a.startsWith('--target=')) || '').split('=')[1] || process.argv[process.argv.indexOf('--target') + 1] || 'artifact';
const minify = process.env.NOMIN !== '1';
export const ORDER = ['core', 'sheets', 'capture', 'today', 'calendar', 'studio', 'more', 'demo', 'modules', 'organize', 'assist', 'hubs', 'tools', 'tools2', 'prep', 'onboard', 'areasetup', 'focus', 'plan', 'mods', 'mods2', 'mods3', 'fitness', 'pwa', 'dash', 'travel', 'prefs', 'fields', 'lock', 'views', 'learn', 'reports', 'planx', 'smart', 'smart2', 'claudecx', 'track', 'calx', 'motion', 'rewards', 'setx', 'app40', 'polish', 'claude3', 'claude4', 'career', 'career2', 'career3', 'study', 'study2', 'study3', 'vital', 'vital2', 'qrlib', 'home', 'home2', 'money', 'money2', 'rel', 'fun', 'fun2', 'fun3', 'trip', 'trip2', 'growth', 'growth2', 'skin', 'main'];

const read = p => readFileSync(root + p, 'utf8');
// media queries can't read custom properties, so the build fills in $bp-* from the --bp-* tokens in :root
const bpFill = css => { const bp = {}; for (const m of css.matchAll(/--bp-([\w-]+):\s*([\d.]+px)/g)) bp[m[1]] = m[2];
  return css.replace(/\$bp-([\w-]+)/g, (s, n) => { if (!bp[n]) throw new Error('Unknown breakpoint ' + s); return bp[n]; }); };
const css0 = bpFill(read('src/style.css'));
const js0 = ORDER.map(n => read(`src/${n}.js`) + '\n').join('');
const wrapped = `(()=>{\n${js0}\nwindow.__lifeos={sm:typeof smartTodayRows==="function"?{replan:smReplan,fill:smFill,slots:smSlots,top3:smTop3Pick,clash:smClash,startBy:smStartBy,batches:smBatches,low:smRunningLow,touch:smTouch,yearly:smYearly,learnSubs:()=>LEARN.subs(),fit:smFitSheet,dump:smDumpSheet,talk:smTalkPlanSheet,ask:askLifeSheet,upcoming:()=>PWA.upcoming?PWA.upcoming():[]}:null,fx:{mergeModules:typeof mergeModules==="function"?mergeModules:null,parseIcs:typeof parseIcs==="function"?parseIcs:null,icalOcc:typeof icalOcc==="function"?icalOcc:null,shiftsOn:typeof shiftsOn==="function"?shiftsOn:null,weekStartOf:typeof weekStartOf==="function"?weekStartOf:null,pendingReviews:typeof pendingReviews==="function"?pendingReviews:null,safeAccent:typeof safeAccent==="function"?safeAccent:null,flexDue:typeof flexDue==="function"?flexDue:null,Ical:typeof Ical!=="undefined"?Ical:null,Field:typeof Field!=="undefined"?Field:null,Picker:typeof Picker!=="undefined"?Picker:null,askFields:typeof askFields!=="undefined"?askFields:null,F:typeof F!=="undefined"?F:null,focusLenSheet:typeof focusLenSheet!=="undefined"?focusLenSheet:null,startFocus:typeof startFocus!=="undefined"?startFocus:null,finishFocus:typeof finishFocus!=="undefined"?finishFocus:null,blockSheet:typeof blockSheet!=="undefined"?blockSheet:null,resourceSheet:typeof resourceSheet!=="undefined"?resourceSheet:null,yirHighlights:typeof yirHighlights!=="undefined"?yirHighlights:null,yirNudge:typeof yirNudge!=="undefined"?yirNudge:null,nextFreeSlot:typeof nextFreeSlot!=="undefined"?nextFreeSlot:null,pickOne:typeof pickOne!=="undefined"?pickOne:null,scPickSheet:typeof scPickSheet!=="undefined"?scPickSheet:null,Switch:typeof Switch!=="undefined"?Switch:null,Stat:typeof Stat!=="undefined"?Stat:null,QuickAdd:typeof QuickAdd!=="undefined"?QuickAdd:null,Stepper:typeof Stepper!=="undefined"?Stepper:null,DateBadge:typeof DateBadge!=="undefined"?DateBadge:null,IconTile:typeof IconTile!=="undefined"?IconTile:null,planDay:typeof planDay!=="undefined"?planDay:null,planDaySheet:typeof planDaySheet!=="undefined"?planDaySheet:null,printWeek:typeof printWeek!=="undefined"?printWeek:null,focusBreakStart:typeof focusBreakStart!=="undefined"?focusBreakStart:null,brkNow:typeof brkNow!=="undefined"?brkNow:null,habitNotePrompt:typeof habitNotePrompt!=="undefined"?habitNotePrompt:null,toggleItem:typeof toggleItem!=="undefined"?toggleItem:null,Button:typeof Button!=="undefined"?Button:null,SectionLabel:typeof SectionLabel!=="undefined"?SectionLabel:null,Check:typeof Check!=="undefined"?Check:null,SearchField:typeof SearchField!=="undefined"?SearchField:null,FilterRow:typeof FilterRow!=="undefined"?FilterRow:null,Caption:typeof Caption!=="undefined"?Caption:null,FloatingBar:typeof FloatingBar!=="undefined"?FloatingBar:null,Holidays:typeof Holidays!=="undefined"?Holidays:null,habitEveryDue:typeof habitEveryDue!=="undefined"?habitEveryDue:null,habitNextDue:typeof habitNextDue!=="undefined"?habitNextDue:null,saveVoiceNote:typeof saveVoiceNote!=="undefined"?saveVoiceNote:null,voicePlayer:typeof voicePlayer!=="undefined"?voicePlayer:null,captureSheet:typeof captureSheet!=="undefined"?captureSheet:null,habitSheet:typeof habitSheet!=="undefined"?habitSheet:null,weekTimeline:typeof weekTimeline!=="undefined"?weekTimeline:null,StatRow:typeof StatRow!=="undefined"?StatRow:null,RowEnd:typeof RowEnd!=="undefined"?RowEnd:null,Empty:typeof Empty!=="undefined"?Empty:null,Menu:typeof Menu!=="undefined"?Menu:null,holdMenu:typeof holdMenu!=="undefined"?holdMenu:null,importRowsFromCsv:typeof importRowsFromCsv!=="undefined"?importRowsFromCsv:null,importRowsFromText:typeof importRowsFromText!=="undefined"?importRowsFromText:null,importTasksSheet:typeof importTasksSheet!=="undefined"?importTasksSheet:null,pqOf:typeof pqOf!=="undefined"?pqOf:null,pqMove:typeof pqMove!=="undefined"?pqMove:null,inviteSheet:typeof inviteSheet!=="undefined"?inviteSheet:null,parseIcs:typeof parseIcs!=="undefined"?parseIcs:null,occursOn:typeof occursOn!=="undefined"?occursOn:null,gridLanes:typeof gridLanes!=="undefined"?gridLanes:null,PWA:typeof PWA!=="undefined"?PWA:null},App,recs,get,store,dayItems,put,create,remove,todayK,toolOf,hubHidden,loadDemo:typeof loadDemo==="function"?loadDemo:null,clearDemo:typeof clearDemo==="function"?clearDemo:null,demoSweep:typeof demoSweep==="function"?demoSweep:null,migrate:typeof migrate==="function"?migrate:null,toolsOf:typeof toolsOf==="function"?toolsOf:null,sheets:{block:typeof blockSheet==="function"?blockSheet:null,task:typeof taskSheet==="function"?taskSheet:null,habit:typeof habitSheet==="function"?habitSheet:null,goal:typeof goalSheet==="function"?goalSheet:null,project:typeof projectSheet==="function"?projectSheet:null,routine:typeof routineSheet==="function"?routineSheet:null}};\nwindow.__lifeos.t={areaSetupSheet:typeof areaSetupSheet!=="undefined"?areaSetupSheet:null,paydaySheet:typeof paydaySheet!=="undefined"?paydaySheet:null,areaTodos:typeof areaTodos!=="undefined"?areaTodos:null,areaNeedsSetup:typeof areaNeedsSetup!=="undefined"?areaNeedsSetup:null,ciEditSheet:typeof ciEditSheet!=="undefined"?ciEditSheet:null,shutdownSheet:typeof shutdownSheet!=="undefined"?shutdownSheet:null,capRepeat:typeof capRepeat!=="undefined"?capRepeat:null,expandWords:typeof expandWords!=="undefined"?expandWords:null,relDay:typeof relDay!=="undefined"?relDay:null,cfFormula:typeof cfFormula!=="undefined"?cfFormula:null,learnAll:typeof learnAll!=="undefined"?learnAll:null,cheerLine:typeof cheerLine!=="undefined"?cheerLine:null,anywhereSheet:typeof anywhereSheet!=="undefined"?anywhereSheet:null,vwFilter:typeof vwFilter!=="undefined"?vwFilter:null,todayLayout:typeof todayLayout!=="undefined"?todayLayout:null,setTodayLayout:typeof setTodayLayout!=="undefined"?setTodayLayout:null,togglePin:typeof togglePin!=="undefined"?togglePin:null,todayModCard:typeof todayModCard!=="undefined"?todayModCard:null,setSettings:typeof setSettings!=="undefined"?setSettings:null,setToolOn:typeof setToolOn!=="undefined"?setToolOn:null,toolOn:typeof toolOn!=="undefined"?toolOn:null,importData:typeof importData!=="undefined"?importData:null,checkOn:typeof checkOn!=="undefined"?checkOn:null,todayCheck:typeof todayCheck!=="undefined"?todayCheck:null,entries:typeof entries!=="undefined"?entries:null,capModule:typeof capModule!=="undefined"?capModule:null,weekNumbers:typeof weekNumbers!=="undefined"?weekNumbers:null,TRACK_SET:typeof TRACK_SET!=="undefined"?TRACK_SET:null,starterSheet:typeof starterSheet!=="undefined"?starterSheet:null,applyStarters:typeof applyStarters!=="undefined"?applyStarters:null,tdWindow:typeof tdWindow!=="undefined"?tdWindow:null,quickLog:typeof quickLog!=="undefined"?quickLog:null,setTdByTime:typeof setTdByTime!=="undefined"?setTdByTime:null,learnCat:typeof learnCat!=="undefined"?learnCat:null,rw:typeof rwCheck!=="undefined"?{check:rwCheck,rec:rwRec,day:rwDay,offer:rwFreezeOffer,use:rwUseFreeze,points:rwPoints,level:rwLevel,bestNow:rwBestNow,story:rwYearStory,habitStreak,habitBest}:null};\nwindow.__lifeos.x={areaDueRows:typeof areaDueRows!=="undefined"?areaDueRows:null,dashTools:typeof dashTools!=="undefined"?dashTools:null,choreNext:typeof choreNext!=="undefined"?choreNext:null,ideaGuess:typeof ideaGuess!=="undefined"?ideaGuess:null,focusProgress:typeof focusProgress!=="undefined"?focusProgress:null,smClash:typeof smClash!=="undefined"?smClash:null,smOn:typeof smOn==="function"?smOn:null,c3:typeof c3Ask==="function"?{c3Tomorrow,c3MakeFit,c3GoalWeek,c3EstQueue,c3EstRun,c3SortDump,c3Photo,c3FuzzyDate,c3Letter,c3PriorityCard,c3HabitCoach,c3HabitSlipping,c3StressCard,c3DecisionHelp,c3FillList,c3MealPlan,c3BudgetWhy,c3SubCheck,c3ChoreSpread,c3ReviewTalk,c3JournalPrompt,c3QuarterStory,c3GoalCheck,c3SettingsByWords,c3Command,c3AskItem,c3Tidy,c3Cleanup,c3CleanupSheet,c3RemText,c3RemFor,c3Brief,c3BriefCard,c3TodayRows,c3CaptureItems}:null,c4:typeof c4Import==="function"?{c4GoalIdeas,c4GoalHabits,c4StarterPlan,c4Checkup,c4Learn,c4LearnedSheet,c4ValuesSheet,c4ValuesDraft,c4Import,c4ImportReview,c4Budgets,c4BillCands,c4FindBills,c4Odd,c4OddCard,c4SavingsPlan,c4PayPlan,c4PaySheet,c4Paydays,c4MoneyAsk,c4MoneyYear,c4Training,c4SleepCoach,c4SleepCard,c4DoctorPrep,c4RefillPhoto,c4WorkoutShot,c4Upkeep,c4LetterPhoto,c4TripPlan,c4EventPlan,c4Receipt,c4ProjectFrom,c4MeetingNotes,c4Status,c4FocusPlan,c4HandOff,c4WinsYear,c4LearnPlan,c4BookHabits,c4Themes,c4ThemeCard,c4Skills,c4FileInbox,c4Template,c4ChartLines,c4HelpAsk,c4Why,c4Voice,c4MailRead,c4MailOpen,c4MailReview,c4MailPage,c4TodayRows,c4GoalCard,c4Merchant,c4Pick}:null,toast:typeof toast==="function"?toast:null,a40:typeof areaWeek==="function"?{ciSyncHealth,areaWeek,areaPausedFor,areaPausedUntil,capListMatch,capToList,askData2,askCompare,freeSlots,sessionSlots,yearDots,nextUpLabel,budgetCircles,triageSheet,tomorrowCard,ciLine,wkDayDrop,FocusSound,setupFive,sundayPlan,choreSprint,cookMode}:null,setxBoot:typeof setxBoot==="function"?setxBoot:null,remCand:typeof trRemCandidates==="function"?trRemCandidates:null,protBands:typeof protBands==="function"?protBands:null,logCsv:typeof logCsv==="function"?logCsv:null,logPrune:typeof logPrune==="function"?logPrune:null,tr:typeof ciCard==="function"?{card:ciCard,day:trDay,set:trSet,never:trNever,storeOf:trStoreOf,depth:trDepth,rows:trTodayRows,blocked:trSugBlocked,items:trSugItems,away:trAway,moved:trMoved,done:trDone,focusEnd:trFocusEnd,rem:trRem}:null,sm2:typeof sm2Put!=="undefined"?{best:sm2BestHours,learnDur:sm2LearnDur,risk:sm2Risk,split:sm2Split,link:sm2LinkHome,fit:sm2HabitFit,pairs:sm2Pairs,usual:sm2UsualAt,bill:sm2BillOff,pace:sm2Pace,chores:sm2ChorePlan,sleep:sm2Sleep,meals:sm2MealNeeds,slips:sm2Slips,gaps:sm2FocusGaps,goalLinks:sm2GoalLinks,rems:sm2HabitRems,capRead:capRead}:null};\n})();\n`;
const FONTS = 'https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,400;6..72,500&family=Figtree:wght@400;500;600;700&display=swap';
const BODY = `<div class="mini" id="mini" aria-hidden="true"></div>
<main id="view"></main>
<div class="commitbar" id="commitbar" role="region" aria-label="Plan actions" hidden></div>
<nav class="nav" aria-label="Main"><div class="in" id="nav-in"></div></nav>
<div id="layers"></div>
<div class="toast" id="toast" role="status" aria-live="polite"></div>`;

const mini = async (code, loader) => minify ? (await transform(code, { loader, minify: true, target: 'es2020', logLevel: 'error' })).code : code;
const hash = s => createHash('sha256').update(s).digest('hex').slice(0, 10);

if (target === 'artifact') {
  const css = await mini(css0, 'css'), js = await mini(wrapped, 'js');
  const html = `<title>Life OS</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="${FONTS}">
<style>
${css}</style>
${BODY}
<script>
${js}</script>
`;
  writeFileSync(root + 'life-os.html', html);
  console.log(html.length);
} else if (target === 'pwa') {
  const out = root + 'dist-pwa/';
  rmSync(out, { recursive: true, force: true }); mkdirSync(out + 'icons', { recursive: true });
  const css = await mini(css0 + '\n' + read('pwa/pwa.css'), 'css'), js = await mini(wrapped, 'js');
  const shimRes = await build({ entryPoints: [root + 'pwa/shim.js'], bundle: true, write: false, format: 'iife', target: 'es2020', minify, logLevel: 'error' });
  const shim = shimRes.outputFiles[0].text;
  const files = { [`app.${hash(js)}.js`]: js, [`app.${hash(css)}.css`]: css, [`shim.${hash(shim)}.js`]: shim };
  for (const [n, c] of Object.entries(files)) writeFileSync(out + n, c);
  const jsName = Object.keys(files).find(n => /^app\..*\.js$/.test(n)), cssName = Object.keys(files).find(n => n.endsWith('.css')), shimName = Object.keys(files).find(n => n.startsWith('shim.'));
  const ver = (read('src/prefs.js').match(/const APP_VER=(\d+)/) || [])[1] || '0';
  const buildId = `${ver}-${hash(js + css + shim)}`;
  // public settings, from Vercel environment variables (all safe to expose)
  const cfg = {
    build: buildId, version: +ver,
    supabaseUrl: process.env.SUPABASE_URL || '', supabaseAnonKey: process.env.SUPABASE_ANON_KEY || '',
    vapidPublicKey: process.env.VAPID_PUBLIC_KEY || '', claude: process.env.CLAUDE_ON === '1',
  };
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#F4F4EF">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="Life OS">
<meta name="description" content="Your days, plans and life areas in one place.">
<title>Life OS</title>
<link rel="manifest" href="/manifest.webmanifest">
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
<link rel="apple-touch-startup-image" media="(device-width: 440px) and (device-height: 956px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)" href="/splash/splash-1320x2868.png">
<link rel="apple-touch-startup-image" media="(device-width: 402px) and (device-height: 874px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)" href="/splash/splash-1206x2622.png">
<link rel="apple-touch-startup-image" media="(device-width: 430px) and (device-height: 932px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)" href="/splash/splash-1290x2796.png">
<link rel="apple-touch-startup-image" media="(device-width: 393px) and (device-height: 852px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)" href="/splash/splash-1179x2556.png">
<link rel="apple-touch-startup-image" media="(device-width: 428px) and (device-height: 926px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)" href="/splash/splash-1284x2778.png">
<link rel="apple-touch-startup-image" media="(device-width: 390px) and (device-height: 844px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)" href="/splash/splash-1170x2532.png">
<link rel="apple-touch-startup-image" media="(device-width: 375px) and (device-height: 812px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)" href="/splash/splash-1125x2436.png">
<link rel="apple-touch-startup-image" media="(device-width: 414px) and (device-height: 896px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)" href="/splash/splash-1242x2688.png">
<link rel="apple-touch-startup-image" media="(device-width: 414px) and (device-height: 896px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)" href="/splash/splash-828x1792.png">
<link rel="apple-touch-startup-image" media="(device-width: 375px) and (device-height: 667px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)" href="/splash/splash-750x1334.png">
<link rel="apple-touch-startup-image" media="(device-width: 420px) and (device-height: 912px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)" href="/splash/splash-1260x2736.png">
<link rel="icon" type="image/png" sizes="192x192" href="/icons/icon-192.png">
<link rel="preload" href="/fonts/figtree.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/newsreader.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/${cssName}">
<script>window.LIFEOS_PWA=${JSON.stringify(cfg)};</script>
<script defer src="/${shimName}"></script>
<script defer src="/${jsName}"></script>
</head>
<body>
${BODY}
</body>
</html>
`;
  writeFileSync(out + 'index.html', html);
  writeFileSync(out + 'version.json', JSON.stringify({ build: buildId, version: +ver }));
  cpSync(root + 'pwa/icons', out + 'icons', { recursive: true }); cpSync(root + 'pwa/fonts', out + 'fonts', { recursive: true }); cpSync(root + 'pwa/skin', out + 'skin', { recursive: true }); cpSync(root + 'pwa/share.html', out + 'share.html'); cpSync(root + 'pwa/authorize.html', out + 'authorize.html'); cpSync(root + 'pwa/splash', out + 'splash', { recursive: true });
  writeFileSync(out + 'manifest.webmanifest', read('pwa/manifest.webmanifest'));
  const precache = ['/', '/index.html', `/${jsName}`, `/${cssName}`, `/${shimName}`, '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/apple-touch-icon.png', '/fonts/figtree.woff2', '/fonts/newsreader.woff2'];
  writeFileSync(out + 'sw.js', read('pwa/sw.js').replace('__BUILD__', buildId).replace('__PRECACHE__', JSON.stringify(precache)));
  console.log('pwa', buildId, Object.entries(files).map(([n, c]) => `${n} ${Math.round(c.length / 1024)}KB`).join(', '));
} else {
  console.error('Unknown target ' + target); process.exit(1);
}
