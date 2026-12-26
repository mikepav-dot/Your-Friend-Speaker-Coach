'use strict';
const A = Analysis, C = Ceo, R = Resume, K = Skills;
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
const main = $('#main');

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clock = (sec) => `${Math.floor(Math.round(sec) / 60)}:${String(Math.round(sec) % 60).padStart(2, '0')}`;
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const shortDate = (t) => new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
const fullDate = (t) => new Date(t).toLocaleString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
const newId = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));

/* ---------- Storage ---------- */
const KEY = 'story-bank-v1'; // never rename: this is where existing stories and attempts live
let db = { stories: [], attempts: [], resume: null, questions: [] };

// Everything read from storage or a backup file passes through here.
function clean(raw) {
  const str = (v) => (typeof v === 'string' ? v : '');
  const num = (v, d) => (Number.isFinite(v) ? v : d);
  const list = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object' && typeof x.id === 'string') : []);
  return {
    // Untouched sample stories from earlier versions are dropped. Edited ones are the user's own and stay.
    stories: list(raw?.stories).filter((s) => s.sample !== true).map((s) => ({
      id: s.id, title: str(s.title) || 'Untitled story', situation: str(s.situation), action: str(s.action), result: str(s.result), answers: str(s.answers),
      tags: TAGS.filter((t) => Array.isArray(s.tags) && s.tags.includes(t)),
      createdAt: num(s.createdAt, Date.now()), updatedAt: num(s.updatedAt, Date.now()),
    })),
    attempts: list(raw?.attempts).map((a) => ({
      id: a.id, storyId: str(a.storyId), title: str(a.title), question: str(a.question), tag: str(a.tag), reference: str(a.reference),
      date: num(a.date, Date.now()), durationSec: Math.max(1, num(a.durationSec, 1)), transcript: str(a.transcript),
      ignored: Array.isArray(a.ignored) ? a.ignored.filter(Number.isInteger) : [], sample: a.sample === true,
      // Added with CEO Mode; older attempts have neither field.
      kind: a.kind === 'ceo' ? 'ceo' : 'coach',
      pauses: Array.isArray(a.pauses) ? a.pauses.filter((p) => p && Number.isInteger(p.word) && p.word >= 0 && Number.isFinite(p.sec) && p.sec > 0).map(({ word, sec }) => ({ word, sec })) : null,
    })).sort((x, y) => x.date - y.date),
    resume: raw?.resume && str(raw.resume.text) ? { name: str(raw.resume.name), text: str(raw.resume.text), role: str(raw.resume.role), updatedAt: num(raw.resume.updatedAt, Date.now()) } : null,
    questions: list(raw?.questions).filter((q) => str(q.text)).map((q) => ({ id: q.id, text: q.text, group: str(q.group), source: q.source === 'claude' ? 'claude' : 'resume' })),
  };
}
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    // Keep one untouched copy of the data from before this version.
    if (raw && !JSON.parse(raw).questions && !localStorage.getItem(KEY + '-before-v3')) {
      try { localStorage.setItem(KEY + '-before-v3', raw); } catch { /* storage is full; the main copy is still intact */ }
    }
    db = clean(JSON.parse(raw || '{}'));
  }
  catch { toast('Saved data could not be read.'); }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(db)); return true; }
  catch { toast('Not saved: browser storage is full or blocked. Download a backup from the More menu.', 7000); return false; }
}
const storyById = (id) => db.stories.find((s) => s.id === id);
const storyWords = (s) => A.countWords(`${s.situation} ${s.action} ${s.result}`);
const metrics = (a) => A.analyze(a);
const gradeOf = (a, m = metrics(a)) => K.grade(a, m, a.kind === 'ceo' ? C.analyze(a) : null);

/* ---------- Small UI helpers ---------- */
let toastTimer;
function toast(msg, ms = 3200) {
  const t = $('#toast');
  t.textContent = msg; t.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), ms);
}
function ask({ title, body, ok }) {
  const d = $('#confirm');
  d.innerHTML = `<form method="dialog"><h2 id="cfTitle">${esc(title)}</h2><p>${esc(body)}</p>
    <div class="row end"><button class="btn" value="no">Cancel</button><button class="btn danger" value="yes">${esc(ok)}</button></div></form>`;
  d.returnValue = '';
  d.showModal();
  return new Promise((res) => d.addEventListener('close', () => res(d.returnValue === 'yes'), { once: true }));
}
const TRACK_MAX = 120;
/* The shared time track: 0–2:00 with a tick at the 90-second limit. */
function track(sec) {
  const cls = sec > A.LIMIT_SEC ? 'over' : sec > 75 ? 'near' : '';
  return `<div class="track ${cls}" aria-hidden="true"><i style="width:${Math.min(100, (sec / TRACK_MAX) * 100)}%"></i><b style="left:${(A.LIMIT_SEC / TRACK_MAX) * 100}%"></b></div>`;
}
const tagChip = (t) => `<span class="tag" data-i="${TAGS.indexOf(t)}">${esc(t)}</span>`;
const lengthWarning = (sec) => `Runs ${plural(Math.max(1, Math.round(sec - A.LIMIT_SEC)), 'second')} over the 90-second limit. Cut about ${plural(Math.max(1, Math.ceil(((sec - A.LIMIT_SEC) / 60) * A.STORY_WPM)), 'word')}.`;

/* ---------- Routing ---------- */
const VIEWS = { home: renderHome, resume: renderResume, stories: renderStories, coach: renderCoach, ceo: renderCoach, progress: renderProgress, cards: () => { Deck.close(); main.innerHTML = Deck.page(); }, companies: () => { main.innerHTML = Firms.page(); }, meet: () => { main.innerHTML = Meet.page(); }, creator: () => { main.innerHTML = Creator.page(); } };
let progressAt = 0; // where you were in Progress when you opened an attempt
let view = 'home', firmScroll = 0; // where you were in the list of companies
/* Phones: the whole menu, opened from the bar at the bottom. */
function drawer(on) {
  const b = $('#tabs button');
  document.body.classList.toggle('drawer', on);
  b.setAttribute('aria-expanded', on); b.textContent = on ? 'Close' : 'Menu';
}
$('#menu').addEventListener('toggle', () => { if ($('#menu').open && document.body.classList.contains('drawer')) $('#menu').scrollIntoView({ block: 'start' }); });
$('#menu').addEventListener('click', (e) => { if (e.target.closest('.menu-pop button, .menu-pop a')) drawer(false); });
$('#nav').addEventListener('click', (e) => { if (e.target.closest('a')) drawer(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('drawer')) { drawer(false); $('#tabs button').focus(); } });
function route() {
  const was = view, next = location.hash.slice(1).split('/')[0], back = view === 'companies' && next === 'companies' && !$('#firms') && !Firms.isOpen();
  if (session && next !== session.kind) { location.hash = session.kind; toast('Finish or cancel this recording first.'); return; }
  if (session) return;
  view = VIEWS[next] ? next : 'home';
  fresh = null;
  document.body.dataset.view = view;
  drawer(false);
  $$('#nav a, #tabs a').forEach((a) => (a.hash === '#' + view ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  VIEWS[view]();
  document.title = view === 'companies' && Firms.isOpen() ? `${$('main h1').textContent} · Your Friend, Speaker Coach` : 'Your Friend, Speaker Coach';
  window.scrollTo(0, back ? firmScroll : 0);
  if (was === view && !back) $('.step-h')?.focus({ preventScroll: true }); // the next step of the same page
}
let going = false; // a button is opening a page and has already chosen its step
const go = (v) => { if (location.hash === '#' + v) return route(); going = true; location.hash = v; };

/* ---------- Home ---------- */
function renderHome() {
  const n = db.stories.length, t = db.attempts.length;
  const paths = [
    { to: 'stories', title: 'Save your stories', text: n ? `${n} ${n === 1 ? 'story' : 'stories'} saved` : 'Write one real experience', act: n ? 'go-stories' : 'home-add' },
    { to: 'resume', title: 'Use your resume', text: db.resume ? 'Open your questions' : 'Get questions about it', act: 'go-resume' },
    { to: 'companies', title: `${firmsPlus()} companies`, text: 'Find a place that fits you', act: 'go-companies' },
    { to: 'meet', title: 'Get interviews', text: 'Meet people, write to them', act: 'go-meet' },
  ];
  main.innerHTML = `<section class="hero">${Figures.burst}
      <svg class="dawn" viewBox="0 0 520 480" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
        <g class="rings"><circle cx="290" cy="215" r="200"/><circle cx="290" cy="215" r="245"/></g><circle class="sun" cx="290" cy="215" r="158"/>
        ${Figures.home}
        <g class="coach">
          <path fill="#2b3a4a" d="M138 420c0-70 8-112 44-127l72-27h72l72 27c36 15 44 57 44 127Z"/>
          <path fill="#223040" d="M398 293c36 15 44 57 44 127h-52c4-46 2-90 8-127Z"/>
          <clipPath id="su"><path d="M138 420c0-70 8-112 44-127l72-27h72l72 27c36 15 44 57 44 127Z"/></clipPath><g clip-path="url(#su)" stroke="#6f8399" stroke-width="1.200" opacity=".5"><path d="M150 285V425"/><path d="M165 285V425"/><path d="M180 285V425"/><path d="M195 285V425"/><path d="M210 285V425"/><path d="M225 285V425"/><path d="M240 285V425"/><path d="M255 285V425"/><path d="M270 285V425"/><path d="M285 285V425"/><path d="M300 285V425"/><path d="M315 285V425"/><path d="M330 285V425"/><path d="M345 285V425"/><path d="M360 285V425"/><path d="M375 285V425"/><path d="M390 285V425"/><path d="M405 285V425"/><path d="M420 285V425"/><path d="M435 285V425"/></g><path fill="#fffdf9" d="M250 262h80l-8 60-32 98-32-98Z"/>
          <path fill="#9c2f45" d="M279 288h22l6 16-7 12 12 80-22 24-22-24 12-80-7-12Z"/><path stroke="#e8b98a" stroke-width="3.500" d="m275 345 29-17M271 372l37-22M272 398l38-23"/>
          <path fill="#35475a" d="m250 264-28 16 8 40-14 10 74 90-26-98Z"/><path fill="#35475a" d="m330 264 28 16-8 40 14 10-74 90 26-98Z"/>
          <g transform="rotate(-3 290 240)"><g class="face"><path fill="#33211a" d="M234 150c-4 26-3 46 6 62 5 7 12 9 18 6h64c6 3 13 1 18-6 9-16 10-36 6-62Z"/><path fill="#e2a27e" d="M262 218h56v44c-10 20-46 20-56 0Z"/><path fill="#c98662" d="M262 234c16 16 40 16 56 0v14c-16 14-40 14-56 0Z"/><ellipse cx="237" cy="178" rx="9" ry="15" fill="#e2a27e"/><ellipse cx="343" cy="178" rx="9" ry="15" fill="#d3936f"/><path fill="#f2bd98" d="M239 140c0-30 20-44 51-44s51 14 51 44v44c0 18-5 32-15 42-9 9-19 16-36 16s-27-7-36-16c-10-10-15-24-15-42Z"/><path fill="#e2a27e" d="M322 104c13 8 19 20 19 36v44c0 18-5 32-15 42-8 8-17 15-31 16 20-14 32-36 32-66 0-26 1-50-5-72Z"/><path fill="none" stroke="#33211a" stroke-width="6" stroke-linecap="round" d="M254 156c7-5 16-6 25-3M302 152c9-4 18-3 25 2"/><g class="eyes"><path fill="#fff" d="M256 174c4-9 16-9 20 0-4 6-16 6-20 0Z"/><circle cx="266.5" cy="172.500" r="5.200" fill="#5b3a24"/><circle cx="268.2" cy="170.500" r="1.700" fill="#fff"/><path fill="none" stroke="#33211a" stroke-width="3" stroke-linecap="round" d="M256 173c4-8 16-8 20 0"/><path fill="#fff" d="M304 174c4-9 16-9 20 0-4 6-16 6-20 0Z"/><circle cx="314.5" cy="172.500" r="5.200" fill="#5b3a24"/><circle cx="316.2" cy="170.500" r="1.700" fill="#fff"/><path fill="none" stroke="#33211a" stroke-width="3" stroke-linecap="round" d="M304 173c4-8 16-8 20 0"/></g><path fill="none" stroke="#b8714f" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round" d="M292 176l5 18c-2 4-8 4-12 2"/><ellipse cx="257" cy="196" rx="9" ry="6" fill="#f09a7c" opacity=".35"/><ellipse cx="324" cy="196" rx="8" ry="6" fill="#e58464" opacity=".35"/><path fill="none" stroke="#8d3b34" stroke-width="4" stroke-linecap="round" d="M271 213c12 7 28 6 39-5"/><path fill="none" stroke="#b8714f" stroke-width="2.500" stroke-linecap="round" d="M313 203c3 2 4 5 3 8M283 226c5 2 10 2 15 0"/><path fill="#4a3226" d="M237 176c-9-30-10-66 6-86 16-20 44-28 70-22 30 6 42 34 38 66-1 16-4 30-8 42-1-20-5-36-13-46-8-11-20-14-34-15-20-1-36 2-45 12-8 10-13 28-14 49Z"/><path fill="#33211a" d="M320 70c26 10 34 36 31 64-1 16-4 30-8 42-1-20-5-36-13-46-3-4-7-7-11-9 10-14 10-34 1-51Z"/><path fill="none" stroke="#7d5842" stroke-width="3.500" stroke-linecap="round" d="M256 112c1-14 10-26 26-32M272 106c2-11 11-20 26-25M291 105c3-9 10-16 20-20M246 132c-2-14 0-26 6-36"/></g></g><path fill="#fffdf9" stroke="#d8d2c6" stroke-width="2" d="m260 254 30 34-22 18-22-42ZM320 254l-30 34 22 18 22-42Z"/>
          <path fill="#2b3a4a" d="M146 420c-10-30-6-66 8-90l40 4-2 36 24-30 34 22-34 58Z"/><path fill="none" stroke="#1a2632" stroke-width="3" stroke-linecap="round" d="M194 340c-2 14-4 24-4 36l24-32M250 364l-32 54M176 392c8-3 14-7 18-12"/>
          <path fill="#fffdf9" d="m209 333 40 24-7 12-41-25Z"/>
          <g class="mic"><path stroke="#15222b" stroke-width="15" stroke-linecap="round" d="m224 358 18-72"/><path stroke="#ffb199" stroke-width="17" d="m239 297 2-7"/><circle cx="246" cy="266" r="20" fill="#8c9aa5"/><path fill="none" stroke="#5f6d78" stroke-width="2.500" d="M229 258c10 7 22 10 35 9M227 270c10 7 22 9 35 7M240 248c-3 12-3 24 1 37M254 248c4 12 4 24-2 36"/></g>
          <path fill="#f0b792" d="M210 318c4-12 14-16 28-13 12 2 18 8 17 14-1 4-3 5-5 6 3 4 2 9-2 11 2 5 0 9-5 11-1 6-7 8-14 5-14-3-24-14-19-34Z"/><path fill="none" stroke="#c98662" stroke-width="2.500" stroke-linecap="round" d="M229 322c7 0 14 1 21 3M228 334c7 0 13 1 20 2M226 344c6 1 11 2 16 3"/>
          <path fill="#2b3a4a" d="M438 420c4-34-2-60-12-76l-36 20 6 26-52 14v16Z"/>
        </g>
        <path fill="#7a4a34" d="M268 438h44l14 130h-72Z"/><ellipse cx="290" cy="434" rx="216" ry="25" fill="#8f573c"/><ellipse cx="290" cy="425" rx="216" ry="25" fill="#c98a5f"/><ellipse cx="290" cy="422" rx="196" ry="19" fill="#d79b70"/>
        <path fill="#fffdf9" d="m322 402 26-3 1 12-27 4Z"/><path fill="#f0b792" d="M320 401c-14-6-32-6-42 1-6 5-4 11 4 12 12 2 26 2 38 0Z"/><path stroke="#c98662" stroke-width="2" fill="none" stroke-linecap="round" d="M280 407h14M283 412h12"/>
        <path fill="none" stroke="#fffdf9" stroke-width="6" d="M418 392c18-4 18 22 0 20"/><path fill="#fffdf9" d="M382 382h38v30c0 10-38 10-38 0Z"/><ellipse cx="401" cy="382" rx="19" ry="5" fill="#6b4030"/>
        <ellipse cx="136" cy="424" rx="25" ry="5" fill="#8f573c" opacity=".55"/><path fill="#15222b" d="M120 412l-6 12h9l5-8ZM150 412l6 12h-9l-5-8Z"/><rect x="129" y="362" width="12" height="9" rx="3" fill="#15222b"/><circle cx="135" cy="394" r="26" fill="#17658a"/><circle cx="135" cy="394" r="20" fill="#fffdf9"/><path fill="#f58a70" d="M135 394v-17a17 17 0 1 1-17 17Z"/><path stroke="#15222b" stroke-width="3" stroke-linecap="round" d="M135 394v-13"/><circle cx="135" cy="394" r="3" fill="#15222b"/>
        <path fill="#8f573c" opacity=".5" d="M170 440l20-25h76l-8 25Z"/><path fill="#fffdf9" d="M168 437l20-25h76l-8 25Z"/><path stroke="#17658a" stroke-width="3" stroke-linecap="round" d="M193 417h28"/><path stroke="#9fb0ba" stroke-width="2" stroke-linecap="round" d="M190 422h64M186 427h66M182 432h50"/><path stroke="#9c2f45" stroke-width="4" stroke-linecap="round" d="M243 436l30-13"/><path stroke="#15222b" stroke-width="3" stroke-linecap="round" d="M239 437.500l3-1.300"/>
      </svg>
      <svg class="tide" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true"><path class="t1" d="M0 46C150 4 300 4 450 40S780 88 930 46S1110 12 1200 30V120H0Z"/><path class="t2" d="M0 74C140 44 280 44 420 70S720 112 880 78S1100 48 1200 66V120H0Z"/><path class="t3" d="M0 98C160 76 320 80 480 96S800 118 960 98S1130 84 1200 92V120H0Z"/></svg>
      <div class="hero-in">${Name.get() ? `<p class="hero-hi">${t || n ? 'Welcome back' : 'Hi'}, ${esc(Name.get())}!</p>` : ''}<h1>Say it out loud here first.</h1>
        <p>Practice your interview answers with a calm, honest friend. Hit record, start talking, and find out what to fix before the real thing.</p>
        <button class="btn hero-go" data-act="go-coach">${t ? 'Practice another question' : 'Try a practice question'}</button>${t ? '<button class="btn hero-go second" data-act="go-progress">See my scores</button>' : '<p class="hero-calm">You’ll see the question first. Nothing records until you press record.</p>'}</div></section>
    <section class="paths" aria-labelledby="pathsH"><h2 id="pathsH">What else can I do here?</h2><div class="path-grid">${paths.map((p) => `<button class="path" data-to="${p.to}" data-act="${p.act}">${Figures.scene(p.to)}<span><b>${p.title}</b>${p.text}</span></button>`).join('')}</div>
      <div class="row path-more"><button class="btn" data-act="go-ceo">CEO Mode, if you have work experience</button><button class="btn" data-act="go-cards">${CARDS.length} flashcards</button><button class="btn" data-act="start-open">Not sure? Help me start</button></div>
      <details class="fold"><summary>Is it private, and which browser should I use?</summary><ul><li><b>Your data stays with you.</b> Your name, stories, resume text and scores are saved only in this browser. There is no account, and the maker of this app cannot see them. Clearing your browsing data deletes them, so download a backup from the More menu.</li>
        <li><b>Use Google Chrome or Microsoft Edge.</b> Recording works best there, on a computer. While you record, the browser sends your audio to its own speech service (Google or Microsoft) to make the transcript.</li></ul></details></section>
    <div class="home-foot">${Share.html()}${Creator.card()}</div>`;
}

/* ---------- Resume ---------- */
let resumeBusy = false;
const openGroups = () => $$('.rgroup[open]').map((d) => d.dataset.group);
function renderResume(open) {
  const r = db.resume, mine = db.questions.filter((q) => q.source === 'resume'), pasted = db.questions.filter((q) => q.source === 'claude');
  const groups = new Map();
  for (const q of mine) groups.set(q.group, [...(groups.get(q.group) || []), q]);
  const row = (q) => `<li><span>${esc(q.text)}</span><button class="btn sm" data-act="practice-q" data-id="${esc(q.id)}" aria-label="Practice: ${esc(q.text)}">Practice</button><button class="btn quiet sm" data-act="drop-q" data-id="${esc(q.id)}" aria-label="Remove: ${esc(q.text)}">Remove</button></li>`;
  const textBox = (label, btn) => `<label class="field"><span>${label}</span><textarea id="resumeText" rows="12" placeholder="Paste your resume text here">${esc(r?.text || '')}</textarea></label><div class="row"><button class="btn" data-act="resume-text">${btn}</button></div>`;
  const alertBox = '<p class="notice in" id="resumeMsg" role="alert" hidden></p>';
  main.innerHTML = `${Guides.html('resume', r ? '' : `<div class="act drop" id="drop"><button class="btn pop big" data-act="resume-file">Upload your resume</button><p>Choose a PDF, or drop it right here.</p>${alertBox}
      <details class="notes"><summary>No PDF? Paste the text instead</summary>${textBox('Resume text', 'Make questions')}</details></div>`)}${r ? '<div class="head"><div></div><div class="row"><button class="btn" data-act="resume-file">Upload a new PDF</button><button class="btn quiet" data-act="drop-resume">Remove resume</button></div></div>' : ''}
    ${r ? alertBox : ''}
    ${r ? `<section class="card"><h2>${mine.length ? `${plural(mine.length, 'question')} from your resume` : 'No questions could be made yet'}</h2>
        <p class="sub">${mine.length ? `Made from ${esc(r.name || 'your resume')} by simple rules, so a few may read oddly. Remove any you do not want.` : 'We could not find jobs, projects or bullets. Check the text below. A heading such as “Experience” or “Projects” on its own line helps.'}</p>
        ${[...groups].map(([g, qs], i) => `<details class="rgroup" data-group="${esc(g)}" ${(Array.isArray(open) ? open.includes(g) : i === 0) ? 'open' : ''}><summary>${esc(g)} <small>${plural(qs.length, 'question')}</small></summary><ul class="rlist">${qs.map(row).join('')}</ul></details>`).join('')}
        <details class="notes"><summary>Check the text we read from your resume</summary>${textBox('Fix anything that came out wrong, then update the questions', 'Update questions')}</details></section>`
      : ''}
    ${r ? `<section class="card"><h2>Get 15 deeper questions from Claude</h2>
      <ol class="how"><li><p>Copy your resume with a ready-made prompt. Email, phone and links are left out.</p>
          <label class="field role"><span>Role you are preparing for (optional)</span><input id="resumeRole" value="${esc(r.role)}" placeholder="Consulting analyst"></label>
          <button class="btn primary" data-act="resume-copy">Copy for Claude</button></li>
        <li><p>Paste it into Claude and copy the list it gives you.</p></li>
        <li><label class="field"><span>Paste the list here</span><textarea id="pasteQs" rows="6" placeholder="1. How did you…"></textarea></label><button class="btn primary" data-act="resume-paste">Add as practice questions</button></li></ol></section>` : ''}
    ${pasted.length ? `<section class="card"><div class="head tight"><h2>${plural(pasted.length, 'question')} from Claude</h2><button class="btn quiet" data-act="drop-claude">Remove all</button></div><ul class="rlist">${pasted.map(row).join('')}</ul></section>` : ''}
    <div id="copyBox"></div>`;
}
function resumeMessage(msg) { const el = $('#resumeMsg'); if (el) { el.textContent = msg; el.hidden = !msg; if (msg) el.scrollIntoView({ block: 'center' }); } }
function useResume(text, name) {
  const before = { ...db };
  db.resume = { name, text, role: db.resume?.role || '', updatedAt: Date.now() };
  const made = R.questions(text).map((q) => ({ id: newId(), ...q, source: 'resume' }));
  db.questions = [...made, ...db.questions.filter((q) => q.source !== 'resume')];
  if (!save()) { db = before; return; }
  if (view === 'resume' && !session) renderResume();
  toast(made.length ? `${plural(made.length, 'question')} ready to practice` : 'Resume saved, but no questions could be made from it.', 4500);
}
async function readResume(file) {
  if (resumeBusy) return;
  if (!/\.pdf$/i.test(file.name) && file.type !== 'application/pdf') return resumeMessage('Please choose a PDF. In Word or Google Docs, use Save as PDF or Download as PDF first.');
  if (location.protocol === 'file:') return resumeMessage('PDF reading does not work when the file is opened directly. Paste the text instead, or start the app with start.command.');
  resumeBusy = true; resumeMessage(''); toast('Reading your resume…', 20000);
  let task;
  try {
    const pdfjs = await import('./vendor/pdf.min.js');
    pdfjs.GlobalWorkerOptions.workerSrc = new URL('./vendor/pdf.worker.min.js', location.href).href;
    task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
    const doc = await task.promise, lines = [];
    for (let i = 1; i <= Math.min(doc.numPages, 10); i++) {
      const content = await (await doc.getPage(i)).getTextContent();
      lines.push(...R.linesFromItems(content.items));
    }
    const text = lines.join('\n').trim();
    if (A.countWords(text) < 20) { toast(''); $('#toast').classList.remove('on'); resumeMessage('This PDF has almost no text, so it is probably a scan or a picture. Save it as a PDF from Word or Google Docs, or paste the text instead.'); }
    else useResume(text, file.name);
  } catch (e) {
    $('#toast').classList.remove('on');
    resumeMessage(e?.name === 'PasswordException' ? 'This PDF has a password. Save a copy without one and try again.' : 'This PDF could not be read. Save it again as a PDF, or paste the text instead.');
  } finally { resumeBusy = false; task?.destroy(); }
}
function saveResumeText() {
  const text = $('#resumeText').value.trim();
  if (A.countWords(text) < 20) return resumeMessage('Paste more of your resume first. There are fewer than 20 words here.');
  useResume(text, db.resume?.name || '');
}
function copyResume() {
  db.resume.role = $('#resumeRole').value.trim(); save();
  copyText(R.claudePrompt(db.resume.text, db.resume.role));
}
function addPasted() {
  const found = R.parseList($('#pasteQs').value), have = new Set(db.questions.map((q) => q.text.toLowerCase()));
  if (!found.length) return resumeMessage('No questions found in that text. Paste the list with one question per line.');
  const add = found.filter((t) => !have.has(t.toLowerCase()));
  db.questions = [...db.questions, ...add.map((text) => ({ id: newId(), text, group: '', source: 'claude' }))];
  if (!save()) return;
  renderResume(openGroups());
  toast(add.length ? `${plural(add.length, 'question')} added. Find them in the Coach under “From Claude”.` : 'Those questions are already in your list.', 4500);
}

/* ---------- Mode 1: Story Bank ---------- */
const filter = { q: '', tag: '' };
function renderStories() {
  if (!db.stories.length) {
    main.innerHTML = Guides.html('stories', '<div class="act"><p>Think of one time you solved a problem, helped someone or learned something. It does not have to be big.</p><button class="btn pop big" data-act="new-story">Add your first story</button></div>');
    return;
  }
  main.innerHTML = `${Guides.html('stories')}<div class="head"><div><p class="sub" id="storySummary"></p></div>
      <button class="btn primary" data-act="new-story">Add story</button></div>
    <div class="filters"><input type="search" id="q" placeholder="Search stories" aria-label="Search stories" value="${esc(filter.q)}">
      <div class="chips" role="group" aria-label="Filter by competency">${['', ...TAGS].map((t) => `<button class="chip" data-act="filter-tag" data-tag="${esc(t)}" aria-pressed="${filter.tag === t}">${esc(t || 'All')}</button>`).join('')}</div></div>
    <div class="cards" id="cards"></div>`;
  renderCards();
}
const answerLines = (s) => (s.answers || '').split('\n').map((x) => x.trim()).filter(Boolean);
function renderCards() {
  const q = filter.q.trim().toLowerCase();
  const list = db.stories
    .filter((s) => (!filter.tag || s.tags.includes(filter.tag)) && (!q || `${s.title} ${s.situation} ${s.action} ${s.result} ${s.answers}`.toLowerCase().includes(q)))
    .sort((a, b) => b.updatedAt - a.updatedAt);
  const over = db.stories.filter((s) => A.estimateSeconds(storyWords(s)) > A.LIMIT_SEC).length;
  const missing = TAGS.filter((t) => !db.stories.some((s) => s.tags.includes(t)));
  $('#storySummary').textContent = [plural(db.stories.length, 'story').replace('storys', 'stories'), over ? `${over} over 90 seconds` : '', missing.length ? `no story yet for ${missing.join(', ')}` : 'every competency covered'].filter(Boolean).join(' · ');
  $('#cards').innerHTML = list.map((s) => {
    const n = storyWords(s), sec = A.estimateSeconds(n), tries = db.attempts.filter((a) => a.storyId === s.id).length;
    return `<article class="card story">
      <div class="tags">${s.tags.map(tagChip).join('') || '<span class="muted">No competency tags</span>'}</div>
      <h2>${esc(s.title)}</h2>
      <dl>${[['Situation', s.situation], ['Action', s.action], ['Result', s.result]].map(([k, v]) => `<dt>${k}</dt><dd>${v ? esc(v) : '<span class="muted">Not written yet</span>'}</dd>`).join('')}</dl>
      <div class="answers"><b>Can answer</b>${answerLines(s).length ? `<ul>${answerLines(s).slice(0, 3).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>${answerLines(s).length > 3 ? `<span class="muted">and ${answerLines(s).length - 3} more</span>` : ''}` : '<span class="muted"> No questions added yet</span>'}</div>
      <div class="len"><div class="len-row"><b>${clock(sec)}</b><span>${plural(n, 'word')} at ${A.STORY_WPM} wpm</span><span class="tries">${tries ? plural(tries, 'attempt') : 'Not practiced yet'}</span></div>${track(sec)}
      ${sec > A.LIMIT_SEC ? `<p class="warn">${lengthWarning(sec)}</p>` : ''}</div>
      <div class="row"><button class="btn primary" data-act="practice" data-id="${esc(s.id)}">Practice</button>
        <button class="btn" data-act="practice-ceo" data-id="${esc(s.id)}">CEO Mode</button>
        <button class="btn" data-act="edit-story" data-id="${esc(s.id)}">Edit</button>
        <button class="btn quiet" data-act="delete-story" data-id="${esc(s.id)}" aria-label="Delete ${esc(s.title)}">Delete</button></div>
    </article>`;
  }).join('') || '<p class="none">No stories match this search. Try another word or competency.</p>';
}

let editing = null, editorStart = '';
const editorState = () => JSON.stringify([...new FormData($('#editor form'))]);
function openEditor(story) {
  editing = story || null;
  const s = story || { title: '', situation: '', action: '', result: '', answers: '', tags: filter.tag ? [filter.tag] : [] };
  const area = (k, label, hint) => `<label class="field"><span>${label}<small data-count="${k}"></small></span><textarea name="${k}" rows="4" placeholder="${hint}">${esc(s[k])}</textarea></label>`;
  const d = $('#editor');
  d.innerHTML = `<form novalidate><h2 id="edTitle">${story ? 'Edit story' : 'Add story'}</h2>
    <div class="ed-body">
      <label class="field"><span>Title</span><input name="title" value="${esc(s.title)}" placeholder="Saved a client account at risk of leaving" autocomplete="off"></label>
      <p class="err" id="titleErr" hidden>Give the story a title to save it.</p>
      <fieldset><legend>Competencies</legend><div class="chips">${TAGS.map((t) => `<label class="chip"><input type="checkbox" name="tags" value="${esc(t)}" ${s.tags.includes(t) ? 'checked' : ''}>${esc(t)}</label>`).join('')}</div></fieldset>
      ${area('situation', 'Situation', 'What was happening, and what was at stake?')}
      ${area('action', 'Action', 'What did you do? Say I, not we.')}
      ${area('result', 'Result', 'What changed? Use a number if you have one.')}
      <label class="field"><span>Which questions can this story answer?</span><textarea name="answers" rows="3" placeholder="One question per line">${esc(s.answers)}</textarea></label>
      <label class="field"><span>Add one from the question bank</span><select id="addAnswer"><option value="">Choose a question</option>${CATEGORIES.map((c) => `<optgroup label="${esc(c)}">${BANK[c].map((q) => `<option>${esc(q)}</option>`).join('')}</optgroup>`).join('')}</select></label>
    </div>
    <div class="ed-foot"><div class="len" id="edLen" aria-live="polite"></div>
      <div class="row end"><button type="button" class="btn" data-act="close-editor">Cancel</button><button class="btn primary">Save story</button></div></div></form>`;
  updateEditorLength();
  editorStart = editorState();
  d.showModal();
  if (!story) $('input[name=title]', d).focus();
}
function updateEditorLength() {
  const f = new FormData($('#editor form'));
  let n = 0;
  for (const k of ['situation', 'action', 'result']) {
    const c = A.countWords(f.get(k)); n += c;
    $(`[data-count=${k}]`).textContent = plural(c, 'word');
  }
  const sec = A.estimateSeconds(n);
  $('#edLen').innerHTML = `<div class="len-row"><b>${clock(sec)}</b><span>${plural(n, 'word')} at ${A.STORY_WPM} wpm</span></div>${track(sec)}${sec > A.LIMIT_SEC ? `<p class="warn">${lengthWarning(sec)}</p>` : ''}`;
}
async function closeEditor() {
  if (editorState() !== editorStart && !(await ask({ title: 'Discard your changes?', body: 'This story has edits you have not saved.', ok: 'Discard' }))) return;
  $('#editor').close();
}
function submitEditor() {
  const f = new FormData($('#editor form')), title = f.get('title').trim();
  if (!title) { $('#titleErr').hidden = false; $('#editor input[name=title]').focus(); return; }
  const data = { title, situation: f.get('situation').trim(), action: f.get('action').trim(), result: f.get('result').trim(), answers: f.get('answers').trim(), tags: f.getAll('tags'), updatedAt: Date.now() };
  const before = db.stories;
  db.stories = editing && storyById(editing.id)
    ? before.map((s) => (s.id === editing.id ? { ...s, ...data } : s))
    : [...before, { id: editing?.id || newId(), createdAt: Date.now(), ...data }];
  if (!save()) { db.stories = before; return; }
  $('#editor').close();
  renderStories();
  toast('Story saved');
}

/* ---------- Mode 2: Speaking Coach ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
/* On many phones only one thing can use the microphone at a time. There, the speech service gets it, and nothing is recorded to play back. */
const PHONE = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const setups = {
  coach: { mode: 'question', storyId: '', q: null, wait: 8, step: 'pick', cat: '' },
  ceo: { mode: 'question', storyId: '', q: null, wait: 8, step: 'pick', cat: '', ticked: new Set(), focus: [] },
};
const cur = () => setups[view] || setups.coach;
let session = null;          // live countdown or recording
const audioUrls = new Map(); // attempt id -> playback URL, kept until the page closes

/* ---------- Questions: bank, resume, pasted from Claude ---------- */
const SOURCE = { resume: 'From my resume', claude: 'From Claude' };
const asQuestion = (q) => ({ tag: SOURCE[q.source], text: q.text });
const myQuestions = (source) => db.questions.filter((q) => q.source === source).map(asQuestion);
function questionPool() {
  const { cat } = cur();
  if (view === 'ceo') return CEO_PROMPTS.filter((q) => !cat || q.cat === cat);
  return [...QUESTIONS, ...myQuestions('resume'), ...myQuestions('claude')].filter((q) => !cat || q.tag === cat);
}
const findQuestion = (text, tag = '') => [...QUESTIONS, ...db.questions.map(asQuestion), ...CEO_PROMPTS].find((q) => q.text === text) || { tag, text };
function randomQuestion() {
  const all = questionPool(), rest = all.filter((q) => q.text !== cur().q?.text), pool = rest.length ? rest : all;
  return pool[Math.floor(Math.random() * pool.length)];
}
/* Stories whose "can answer" list matches this question. */
function storiesFor(q) {
  const want = A.keywords(q.text);
  return db.stories.filter((s) => answerLines(s).some((line) => {
    if (line.toLowerCase() === q.text.toLowerCase()) return true;
    const have = A.keywords(line), shared = [...have].filter((k) => want.has(k)).length;
    return shared >= 2 && shared >= Math.min(have.size, want.size) * 0.6;
  })).slice(0, 3);
}
const helperNotes = (q) => storiesFor(q).map((s) => notes(s, `My story: ${s.title}`)).join('');

/* ---------- Coach and CEO Mode steps ---------- */
function stepBar(n) {
  const names = [view === 'ceo' ? 'Pick prompt' : 'Pick question', 'Get ready', 'Record', 'Scorecard'];
  return `<ol class="steps" aria-label="Step ${n} of 4">${names.map((t, i) => `<li class="${i + 1 < n ? 'done' : ''}" ${i + 1 === n ? 'aria-current="step"' : ''}><i>${i + 1 < n ? '✓' : i + 1}</i><span>${t}</span></li>`).join('')}</ol>`;
}
const waveSvg = (cls) => `<svg class="${cls}" viewBox="0 0 400 100" preserveAspectRatio="none"><path d="M0 7C35 3 65 3 100 7S165 11 200 7S265 3 300 7S365 11 400 7V100H0Z"/></svg>`;
/* Seconds for one breath in (or out): about four, scaled so whole breaths fit the countdown. */
const breathHalf = (wait) => wait / (2 * Math.max(1, Math.round(wait / 8)));

function renderCoach() {
  const setup = cur(), ceo = view === 'ceo';
  if (!db.stories.length) setup.mode = 'question';
  if (!storyById(setup.storyId)) setup.storyId = [...db.stories].sort((a, b) => b.updatedAt - a.updatedAt)[0]?.id || '';
  if (!ceo && setup.cat && !questionPool().length) setup.cat = '';
  setup.q ||= randomQuestion();
  main.innerHTML = `${setup.step === 'pick' && inPractice().page ? '' : `<h1 class="sr">${ceo ? 'CEO Mode' : 'Coach'}</h1>`}
    ${setup.step === 'pick' ? '' : stepBar(2)}
    ${SR ? '' : '<p class="notice in">This browser has no speech recognition. Open this page in Google Chrome or Microsoft Edge on a computer to record. If you opened it from an app like LinkedIn or Instagram, copy the link and open it in Chrome.</p>'}
    ${SR && PHONE && setup.step !== 'pick' ? '<p class="notice in"><b>On a phone?</b> You still get your transcript and scorecard here. To play your answer back too, use Chrome on a computer.</p>' : ''}
    ${setup.step === 'pick' ? pickStep(setup, ceo) : readyStep(setup, ceo)}`;
}
/* Who CEO Mode is for, so people who are new to work are not confused by it. */
const CEO_FIT = `<div class="versus fit"><section class="card yes"><h2>This mode is for you if…</h2><ul><li>You have worked on projects with other people.</li><li>You have had to explain a problem, a choice or a result.</li><li>You want to sound clear in front of a boss, a leader or a client.</li></ul></section>
  <section class="card"><h2>New to work? Start with Coach.</h2><p>These prompts can feel confusing if you have not been in situations like them yet, and that is okay. Coach has everyday interview questions, and stories from school or a first job work well there.</p><button class="btn primary" data-act="go-coach">Go to Coach</button></section></div>`;
/* Coach and CEO Mode show one thing at a time. The address says which screen is open:
   #coach is the host and one question, #coach/choose the topics, #coach/choose/<topic> its questions, #ceo/about who it is for. */
const inPractice = () => { const [, page = '', topic = ''] = location.hash.slice(1).split('/'); let t = topic; try { t = decodeURIComponent(topic); } catch { /* a broken link: show the topics */ } return { page, topic: t }; };
const topicsFor = (ceo) => (ceo ? Object.keys(CEO_TOPICS) : [...CATEGORIES, ...['resume', 'claude'].filter((x) => db.questions.some((q) => q.source === x)).map((x) => SOURCE[x])]);
const poolOf = (cat) => { const setup = cur(), was = setup.cat; setup.cat = cat; const pool = questionPool(); setup.cat = was; return pool; };
const topicLink = (t) => `#${view}/choose/${encodeURIComponent(t)}`;
const stepTop = (label, title, text = '') => `<section class="guide-bar"><h1>${view === 'ceo' ? 'CEO Mode' : 'Coach'}</h1></section><div class="pick-head"><span class="step-n">${label}</span><h2 class="step-h" tabindex="-1">${title}</h2>${text ? `<p class="sub">${text}</p>` : ''}</div>`;
const backTo = (hash, label = 'Back') => `<div class="step-foot"><a class="btn big" href="${hash}">${label}</a></div>`;

function pickStep(setup, ceo) {
  const { page, topic } = inPractice();
  if (page === 'about' && ceo) return fitStep();
  if (page === 'choose') return topic ? listStep(setup, ceo, topic) : topicStep(ceo);
  const isStory = setup.mode === 'story', g = Guides.about(view), s = storyById(setup.storyId), says = isStory ? s?.title || '' : setup.q?.text || '';
  return `<section class="asks whole">${Figures.burst}<div class="ask-say"><p>${isStory ? `Tell ${g.name} your story:` : `${Name.get() ? `${esc(Name.get())}, ` : ''}${g.name} asks you:`}</p><h2 class="${says.length > 60 ? 'long' : ''}">${esc(says)}</h2>
        <div class="row"><button class="btn pop" data-act="to-ready">Practice this</button><button class="btn line" data-act="another">Ask me another</button></div>
        <a class="ask-own" href="#${view}/choose">Choose my own ${ceo ? 'prompt' : 'question'}</a>
        ${ceo ? '<p class="ask-who">For people with <b>real work experience</b>. <a href="#ceo/about">Is this for me?</a></p>' : ''}
        ${Guides.how(view)}</div><div class="ask-face">${Figures.scene(view)}</div></section>`;
}
/* Step 1 of choosing: the topics. */
function topicStep(ceo) {
  const tile = (href, label, n, c, cls = '') => `<a class="pick-tile ${cls} g${c}" href="${href}"><b>${esc(label).replace('/', '/<wbr>')}</b><span>${n}</span></a>`, stories = db.stories.length;
  return `${stepTop('Choose a topic', 'What do you want to practice?')}
    <div class="play topic-play"><div><div class="pick-grid kinds topics">${topicsFor(ceo).map((t, i) => tile(topicLink(t), t, poolOf(t).length, i)).join('')}${tile(topicLink('all'), ceo ? 'Show me all prompts' : 'Show me all questions', poolOf('').length, 0, 'any')}${stories ? tile(topicLink('stories'), 'My saved stories', stories, 0, 'any') : ''}</div>
      ${stories ? '' : '<p class="why"><button class="linkish" data-act="go-stories">Add your own story</button> and it will show up here.</p>'}</div>${Figures.scene(view)}</div>${backTo('#' + view)}`;
}
/* Step 2 of choosing: the questions in one topic, or your saved stories. */
function listStep(setup, ceo, topic) {
  const word = ceo ? 'prompt' : 'question';
  if (topic === 'stories' && db.stories.length) return `${stepTop('My saved stories', 'Which story do you want to tell?')}
    <ul class="ask-list all">${[...db.stories].sort((a, b) => b.updatedAt - a.updatedAt).map((x) => `<li><button data-act="pick-story" data-id="${esc(x.id)}">${esc(x.title)}</button></li>`).join('')}</ul>${backTo(`#${view}/choose`, 'Back to topics')}`;
  if (topic !== 'all' && !topicsFor(ceo).includes(topic)) return topicStep(ceo);
  setup.cat = topic === 'all' ? '' : topic;
  const pool = questionPool();
  return `${stepTop(topic === 'all' ? 'All topics' : esc(topic), `Pick a ${word}.`)}
    <ul class="ask-list ${setup.all || pool.length <= 14 ? 'all' : ''}">${pool.map((q, i) => `<li><button data-act="pick-q" data-i="${i}">${esc(q.text)}</button></li>`).join('')}</ul>
    ${pool.length > 14 && !setup.all ? `<button class="btn more-q" data-act="all-q">Show all ${plural(pool.length, word)}</button>` : ''}${backTo(`#${view}/choose`, 'Back to topics')}`;
}
const fitStep = () => `${stepTop('Is this for me?', 'Who CEO Mode is for')}${CEO_FIT}${backTo('#ceo')}`;
function readyStep(setup, ceo) {
  const isStory = setup.mode === 'story', s = storyById(setup.storyId);
  return `<section class="stage docked ready">
      ${isStory ? `<div class="prompt"><p class="q">${esc(s.title)}</p><div class="tags center">${s.tags.map(tagChip).join('')}</div></div>${notes(s)}`
      : `<div class="prompt"><p class="q">${esc(setup.q.text)}</p>${ceo || !setup.q.tag ? '' : `<div class="tags center">${tagChip(setup.q.tag)}</div>`}</div>
        ${helperNotes(setup.q)}`}
      ${ceo ? Guides.note('ceo', isStory ? 'Tell me this story as if I run the company and have 90 seconds.' : `Think of one <b>real project of your own</b>, and answer as if I am asking about that one.${setup.q.cat ? ` Try ${CEO_TOPICS[setup.q.cat].think}.` : ''}`) + outline('ceo') : outline(K.questionKind(isStory ? { storyId: s.id } : { question: setup.q.text })) + '<ul class="tips"><li>Aim for under 90 seconds.</li><li>When you need to think, pause. Silence beats “um”.</li></ul>'}
      <div class="dock"><button class="btn" data-act="to-pick">Back</button><button class="btn primary big" data-act="start" ${SR ? '' : 'disabled'}><i class="dot"></i>Start recording</button></div>
      <div class="go">${isStory ? '' : `<button class="btn" data-act="shuffle">${ceo ? 'Another prompt' : 'Another question'}</button>`}
      </div>
      ${ceo ? `<details class="notes more-ready" ${setup.focus.length ? 'open' : ''}><summary>Check that you are ready</summary>${checklist()}</details>` : ''}
      <details class="notes more-ready"><summary>Breathing time, sharper transcript and privacy</summary><div>
        <label class="inline">Breathe first for <select id="pickWait">${[[3, '3 seconds'], [8, '8 seconds'], [16, '16 seconds'], [32, '32 seconds']].map(([n, t]) => `<option value="${n}" ${setup.wait === n ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      ${Words.setup()}
      <p class="fine">While you record, your browser sends the audio to its speech service (Google for Chrome, Microsoft for Edge) to turn it into text, so you need to be online. The transcript is saved only in this browser.</p></div></details>
    </section>`;
}
function outline(kind) {
  const o = K.OUTLINE[kind];
  return `<section class="outline"><h2>${o.title}</h2><ol>${o.steps.map(([t, what, eg]) => `<li><b>${t}</b><span>${what}</span><q>${eg}</q></li>`).join('')}</ol></section>`;
}
const notes = (s, label = 'Show my notes') => `<details class="notes"><summary>${esc(label)}</summary><dl>${[['Situation', s.situation], ['Action', s.action], ['Result', s.result]].map(([k, v]) => `<dt>${k}</dt><dd>${esc(v) || '–'}</dd>`).join('')}</dl></details>`;

const MIC_HELP = 'Click the icon at the left of the address bar, allow the microphone, and try again. If it still does not work, check that your computer’s privacy settings let your browser use the microphone.';

/* Shown one after another while you breathe. */
const POSTURE = ['Stand up straight, or sit tall', 'Roll your shoulders back', 'Open up your ribs', 'Let your loud, clear voice come through with confidence!'];

async function startSession() {
  if (session || !SR) return;
  const setup = cur(), ceo = view === 'ceo';
  const s = setup.mode === 'story' ? storyById(setup.storyId) : null;
  const me = session = {
    kind: ceo ? 'ceo' : 'coach', levels: [], wordLog: [], room: [], talk: [], names: Words.listFor(s ? `${s.title}\n${s.situation}\n${s.action}\n${s.result}` : setup.q.text),
    story: s, q: s ? null : setup.q, phase: 'mic', committed: [], finals: [], interim: '', chunks: [], fastEnds: 0, problem: '', timers: [],
  };
  const btn = $('[data-act=start]'); btn.disabled = true; btn.textContent = 'Waiting for microphone…';
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: ceo ? { autoGainControl: false } : true });
    if (session !== me) { stream.getTracks().forEach((t) => t.stop()); return; }
    if (PHONE) stream.getTracks().forEach((t) => t.stop()); // it was only needed to ask for permission
    else me.stream = stream;
  } catch (e) {
    session = null; renderCoach();
    showStageError(e.name === 'NotFoundError' ? 'No microphone found. Connect one and try again.' : `Your browser could not use the microphone. ${MIC_HELP}`);
    return;
  }
  me.phase = 'count'; me.wait = setup.wait;
  document.body.classList.add('live');
  main.innerHTML = `${stepBar(2)}<section class="stage docked recording counting">
    <p class="q small">${esc(s ? s.title : me.q.text)}</p>
    <div class="dial"><i class="breath" aria-hidden="true" style="--cycle:${breathHalf(setup.wait) * 2}s"><i class="water">${waveSvg('w1')}${waveSvg('w2')}</i></i><svg viewBox="0 0 200 200" aria-hidden="true"><circle class="bg" cx="100" cy="100" r="90"/><circle class="fg" id="ring" cx="100" cy="100" r="90" pathLength="100"/></svg>
      <div><b id="time" role="timer"></b><span id="state" aria-live="polite">Breathe in</span></div></div>
    <ul class="posture" id="posture">${POSTURE.map((x) => `<li>${x}</li>`).join('')}</ul>
    ${PHONE ? '' : `<div class="level" aria-hidden="true">${'<i></i>'.repeat(24)}</div>`}
    <p class="warn center" id="recMsg" role="alert" hidden></p>
    <p class="mic-tip" id="micTip" role="status"></p>
    <div class="live-text" id="liveText" aria-label="Live transcript"><p class="muted">Your words will appear here.</p></div>
    ${ceo ? `<details class="notes"><summary>Show the checklist</summary><ul class="plain">${CHECKS.map((c) => `<li>${esc(c.q)}</li>`).join('')}</ul></details>` : ''}
    ${s ? notes(s) : helperNotes(me.q)}
    <div class="dock" id="recBtns"><button class="btn" data-act="cancel">Cancel</button></div></section>`;
  window.scrollTo(0, 0);
  if (me.stream) startLevel(me);
  let left = setup.wait;
  const tick = () => {
    if (session !== me) return;
    $('#time').textContent = left;
    const cue = left === 1 ? 'Ready' : Math.floor((setup.wait - left) / breathHalf(setup.wait)) % 2 ? 'Breathe out' : 'Breathe in';
    if ($('#state').textContent !== cue) $('#state').textContent = cue;
    const at = Math.min(POSTURE.length - 1, Math.floor(((setup.wait - left) / setup.wait) * POSTURE.length));
    $$('#posture li').forEach((li, i) => { li.className = setup.wait < 8 || i === at ? 'now' : i < at ? 'did' : ''; });
    $('#ring').style.strokeDasharray = `${(left / setup.wait) * 100} 100`;
    if (left === 1) listen(me); // warm up recognition so the first word is not lost
    if (left <= 0) return beginRecording(me);
    left -= 1;
    me.timers.push(setTimeout(tick, 1000));
  };
  tick();
}
function showStageError(msg) {
  const p = document.createElement('p');
  p.className = 'notice in'; p.setAttribute('role', 'alert'); p.textContent = msg;
  $('.stage').before(p); p.scrollIntoView({ block: 'center' });
}

function beginRecording(me) {
  me.phase = 'rec'; me.t0 = performance.now();
  if (window.MediaRecorder && me.stream) {
    try {
      me.recorder = new MediaRecorder(me.stream);
      me.recorder.ondataavailable = (e) => e.data.size && me.chunks.push(e.data);
      me.recorder.start();
    } catch { me.recorder = null; }
  }
  $('.recording').classList.remove('counting');
  $('.breath').remove(); $('#posture').remove();
  $('.steps').outerHTML = stepBar(3);
  $('.recording').insertAdjacentHTML('afterbegin', '<p class="eye-cue"><svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#fffdf9" stroke="#15323e" stroke-width="3" d="M3 26c10-17 32-17 42 0-10 15-32 15-42 0Z"/><circle cx="24" cy="24" r="9" fill="#17677f"/><circle cx="24" cy="24" r="4.5" fill="#15323e"/><circle cx="27" cy="21" r="2" fill="#fff"/></svg><span><b>Hold eye contact.</b> Look at your camera, not at your words.</span></p>');
  $('.recording').classList.add('on');
  $('#state').textContent = 'Recording';
  $('#recBtns').innerHTML = '<button class="btn" data-act="cancel">Discard</button><button class="btn danger big" data-act="stop">Stop and score</button>';
  $('[data-act=stop]').focus();
  const paint = () => {
    if (session !== me || me.phase !== 'rec') return;
    const sec = (performance.now() - me.t0) / 1000;
    $('#time').textContent = `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
    $('#ring').style.strokeDasharray = `${Math.min(100, (sec / A.LIMIT_SEC) * 100)} 100`;
    $('.recording').classList.toggle('near', sec > 75 && sec <= A.LIMIT_SEC);
    $('.recording').classList.toggle('over', sec > A.LIMIT_SEC);
    if (sec > A.LIMIT_SEC) $('#state').textContent = 'Over 90 seconds';
  };
  paint();
  me.timers.push(setInterval(paint, 200));
  // Say so early when no words are coming in, and that the answer is not lost.
  me.timers.push(setTimeout(() => {
    if (session === me && me.phase === 'rec' && !me.wordLog.length && $('#recMsg').hidden) setProblem(me, 'We are not getting your words yet. Speak up a little, and keep going. If it still does not work, you can type your answer at the end and get your scorecard.');
  }, 9000));
}

/* Chrome ends recognition after silence or about a minute, so restart until the user stops. */
function listen(me) {
  const rec = me.rec = new SR();
  rec.continuous = true; rec.interimResults = true; rec.maxAlternatives = 5;
  rec.lang = /^en\b/i.test(navigator.language) ? navigator.language : 'en-US';
  const started = performance.now();
  rec.onresult = (e) => {
    const all = [...e.results];
    me.finals = all.filter((r) => r.isFinal).map((r) => Words.heard(Words.pick(r, me.names).trim())).filter(Boolean);
    me.interim = Words.heard(all.filter((r) => !r.isFinal).map((r) => r[0].transcript).join('').trim());
    if (PHONE) { // phones may send the same sentence again and again as it grows: keep the longest
      const grows = (x, y) => y && y.toLowerCase().startsWith(x.toLowerCase());
      me.finals = me.finals.filter((x, i, l) => !grows(x, l[i + 1]));
      if (me.finals.length && grows(me.finals.at(-1), me.interim)) me.finals.pop();
    }
    me.fastEnds = 0; setProblem(me, '');
    if (me.t0) me.wordLog.push([(performance.now() - me.t0) / 1000, A.countWords([...me.committed, ...me.finals, me.interim].join('\n'))]);
    paintLive(me);
  };
  rec.onerror = (e) => {
    if (e.error === 'no-speech' || e.error === 'aborted') return;
    setProblem(me, {
      network: 'Your browser cannot reach its speech service. Check your internet connection. Still trying…',
      'not-allowed': `Your browser blocked speech recognition. ${MIC_HELP}`,
      'service-not-allowed': 'This browser does not allow speech recognition. Use Google Chrome or Microsoft Edge.',
      'audio-capture': 'The microphone stopped sending sound. Check that it is connected.',
    }[e.error] || `Speech recognition stopped (${e.error}). Still trying…`);
    if (/not-allowed/.test(e.error)) me.fatal = true;
  };
  rec.onend = () => {
    me.committed.push(...me.finals, ...(me.interim ? [me.interim] : []));
    me.finals = []; me.interim = '';
    if (me.phase === 'stopping') return me.ended?.();
    if (session !== me || me.fatal) return;
    me.fastEnds = performance.now() - started < 1000 ? me.fastEnds + 1 : 0;
    me.timers.push(setTimeout(() => session === me && me.phase !== 'stopping' && listen(me), Math.min(3000, me.fastEnds * 500)));
  };
  me.listening = true;
  const end = rec.onend;
  rec.onend = () => { me.listening = false; end(); };
  try { rec.start(); } catch { rec.onend(); }
}
function setProblem(me, msg) {
  if (session !== me) return;
  const el = $('#recMsg'); if (el) { el.textContent = msg; el.hidden = !msg; }
}
function paintLive(me) {
  const box = $('#liveText'); if (!box || session !== me) return;
  const done = [...me.committed, ...me.finals].join('\n');
  box.innerHTML = `<p>${highlight(done, A.findMarks(done))} <span class="interim">${esc(me.interim)}</span></p>`;
  box.scrollTop = box.scrollHeight;
}
function startLevel(me) {
  try {
    const ctx = me.audio = new AudioContext(), an = ctx.createAnalyser(), src = ctx.createMediaStreamSource(me.stream);
    ctx.resume();
    an.fftSize = 128; an.smoothingTimeConstant = 0.75;
    src.connect(an);
    sampleLoudness(me, ctx, src);
    const data = new Uint8Array(an.frequencyBinCount), bars = $$('.level i');
    const loop = () => {
      if (session !== me || !bars[0].isConnected) return;
      an.getByteFrequencyData(data);
      bars.forEach((b, i) => { b.style.transform = `scaleY(${Math.max(0.08, data[1 + Math.floor(Math.abs(i - 11.5))] / 255)})`; });
      requestAnimationFrame(loop);
    };
    loop();
  } catch { /* the meter is decorative; without it CEO Mode reports that it has no pause data */ }
}
/* Loudness, 20 times a second: finds the pauses in CEO Mode, and tells you when the microphone cannot hear you well. */
function sampleLoudness(me, ctx, src) {
  const an = ctx.createAnalyser(); an.fftSize = 2048;
  src.connect(an);
  const buf = new Float32Array(an.fftSize);
  me.timers.push(setInterval(() => {
    if (!/count|rec/.test(me.phase) || ctx.state !== 'running') return;
    an.getFloatTimeDomainData(buf);
    let sum = 0; for (const v of buf) sum += v * v;
    const loud = Math.sqrt(sum / buf.length);
    if (me.phase === 'count') { me.room.push(loud); return; }
    me.talk.push(loud);
    if (me.kind === 'ceo') me.levels.push([(performance.now() - me.t0) / 1000, loud]);
    if (me.talk.length % 100 === 0 && $('#micTip')) { const tip = Words.mic(me.room, me.talk, me.kind === 'ceo'); if ($('#micTip').textContent !== tip) $('#micTip').textContent = tip; }
  }, 50));
}
function release(me) {
  me.timers.forEach((t) => { clearTimeout(t); clearInterval(t); });
  me.stream?.getTracks().forEach((t) => t.stop());
  me.audio?.close();
  document.body.classList.remove('live');
}
function cancelSession() {
  const me = session; if (!me) return;
  session = null;
  try { me.rec?.abort(); } catch { /* already stopped */ }
  release(me); renderCoach();
}
async function stopSession() {
  const me = session; if (!me || me.phase !== 'rec') return;
  const durationSec = Math.max(1, Math.round((performance.now() - me.t0) / 1000));
  me.phase = 'stopping';
  $('#state').textContent = 'Scoring…';
  $('#recBtns').innerHTML = '';
  // Give Chrome a moment to return the last words.
  if (me.listening) await new Promise((res) => { me.ended = res; setTimeout(res, 3000); try { me.rec.stop(); } catch { res(); } });
  me.ended = null;
  const text = [...me.committed, ...me.finals, me.interim].filter(Boolean).join('\n');
  const blob = await new Promise((res) => {
    if (!me.recorder || me.recorder.state === 'inactive') return res(null);
    me.recorder.onstop = () => res(new Blob(me.chunks, { type: me.recorder.mimeType }));
    me.recorder.stop();
  });
  const problem = $('#recMsg').textContent;
  session = null; release(me);
  if (!A.countWords(text)) return renderNoWords({ me, durationSec, blob, problem });
  saveAttempt(me, durationSec, text, blob);
}
function saveAttempt(me, durationSec, text, blob, typed = false) {
  noWords = null;
  const s = me.story;
  const a = {
    id: newId(), storyId: s?.id || '', title: s?.title || '', question: me.q?.text || '', tag: me.q?.tag || '',
    reference: s ? `${s.title} ${s.action} ${s.result}` : me.q.text,
    date: Date.now(), durationSec, transcript: text, ignored: [], sample: false,
    kind: me.kind, pauses: me.kind === 'ceo' && !typed && me.levels.length ? C.placePauses(C.detectPauses(me.levels), me.wordLog, text) : null,
  };
  if (blob) audioUrls.set(a.id, URL.createObjectURL(blob));
  micNotes.set(a.id, Words.mic(me.room, me.talk, me.kind === 'ceo'));
  db.attempts.push(a);
  save();
  fresh = a.id;
  renderScorecard(a.id);
  window.scrollTo(0, 0);
  revealScore();
}

/* The browser sent back no words. Keep the answer: play it, type it, and still get a scorecard. */
let noWords = null;
function renderNoWords(x) {
  noWords = x;
  const quiet = x.me.talk.length > 50 && Words.mic(x.me.room, x.me.talk, x.me.kind === 'ceo'), url = x.blob ? URL.createObjectURL(x.blob) : '';
  main.innerHTML = `${stepBar(3)}<section class="stage docked no-words"><h1 id="noWordsTitle" tabindex="-1">Your browser did not give us your words.</h1>
    <p class="lead">You did nothing wrong, and you can still get your scorecard. Type what you said, as close as you can.</p>
    ${url ? `<div><b>Listen to your answer</b><audio controls src="${url}"></audio></div>` : ''}
    <label class="field"><span>What did you say?</span><textarea id="typedAnswer" rows="6" placeholder="In my last job, I…"></textarea></label>
    <p class="warn" id="typedErr" role="alert" hidden></p>
    <div class="dock"><button class="btn" data-act="words-retry">Record again</button><button class="btn primary big" data-act="words-score">Get my scorecard</button></div></section>
    <section class="card why-words"><h2>How to fix it for next time</h2>${x.problem && !/^We are not/.test(x.problem) ? `<p><b>${esc(x.problem.replace(' Still trying…', ''))}</b></p>` : ''}<ul>${quiet ? `<li>${esc(quiet)}</li>` : ''}
      <li><b>Use Google Chrome or Microsoft Edge on a computer.</b> Some browsers, such as Brave, block the speech service that writes down your words.</li>
      <li><b>Opened this from LinkedIn, Instagram or a text?</b> Copy the link and open it in Chrome itself.</li>
      <li><b>Check your internet and microphone.</b> Close any call or app that is using the microphone. A work or school VPN can block the speech service, too.</li></ul></section>`;
  window.scrollTo(0, 0); $('#noWordsTitle').focus({ preventScroll: true });
}

/* ---------- Scorecard ---------- */
function highlight(text, marks, clickable = false, from = 0, to = text.length) {
  let out = '', at = from;
  for (const m of marks) {
    if (m.start < from || m.end > to) continue;
    const w = esc(text.slice(m.start, m.end));
    out += esc(text.slice(at, m.start));
    out += clickable
      ? `<button class="hl ${m.type}${m.filled ? ' filled' : ''}" data-act="toggle-mark" data-at="${m.start}" aria-pressed="${!m.ignored}" title="${m.ignored ? 'Not counted. Click to count it.' : 'Counted. Click if this is not a filler here.'}">${w}</button>`
      : `<mark class="hl ${m.type}">${w}</mark>`;
    at = m.end;
  }
  return out + esc(text.slice(at, to));
}
const breakdown = (rows) => rows.filter((r) => r.count).map((r) => `<span class="nb">${esc(r.label)} <b>${r.count}</b></span>`).join('<span class="sep"> · </span>') || 'None';
const VERDICT = { yes: ['Yes', 'good'], partly: ['Partly', 'mid'], no: ['Not yet', 'bad'] };
const micNotes = new Map(); // what to tell the person about the sound of an attempt, until the page closes
let current = null, fresh = null; // fresh: the attempt just recorded, shown as step 4
let part = 'score'; // the open part of the scorecard
const PARTS = { score: 'My score', improve: 'How to improve', said: 'What I said' };
/* One part of the scorecard shows at a time. */
const scoreParts = (html) => `<div class="score-tabs" role="group" aria-label="Parts of the scorecard">${Object.entries(PARTS).map(([k, t]) => `<button data-act="score-part" data-part="${k}" aria-pressed="${k === part}">${t}</button>`).join('')}</div>
    ${Object.keys(PARTS).map((k) => `<div class="score-part" data-part="${k}" ${k === part ? '' : 'hidden'}>${html[k]}</div>`).join('')}`;

function renderScorecard(id, editText = false) {
  const a = db.attempts.find((x) => x.id === id);
  if (!a) return go('progress');
  if (current !== id || !$('.score-tabs')) part = 'score';
  if (editText) part = 'said';
  current = id;
  if (a.kind === 'ceo') return renderCeoScorecard(a, editText);
  const m = metrics(a), g = gradeOf(a, m), o = m.opening, [vText, vCls] = VERDICT[o.verdict];
  const series = seriesFor(a.storyId || '?').filter((x) => x.date < a.date && x.kind !== 'ceo');
  const prev = series.length ? metrics(series[series.length - 1]) : null;
  const delta = (now, was, unit) => {
    if (!prev) return '';
    const d = Math.round((now - was) * 10) / 10;
    return `<small>${d === 0 ? 'Same as last time' : `${Math.abs(d)}${unit} ${d < 0 ? 'fewer' : 'more'} than last time`}</small>`;
  };
  const pace = m.wpm < A.PACE.slow ? ['Slow', 'mid'] : m.wpm > A.PACE.fast ? ['Fast', 'mid'] : ['Good pace', 'good'];
  const time = m.durationSec > A.LIMIT_SEC ? [`${m.durationSec - A.LIMIT_SEC}s over the limit`, 'bad'] : ['Within 90 seconds', 'good'];
  const url = audioUrls.get(id);
  main.innerHTML = `${id === fresh ? stepBar(4) : ''}<div class="head"><div><p class="crumb">Scorecard · ${esc(fullDate(a.date))}${a.sample ? ' · Sample' : ''}</p><h1>${esc(a.title || a.question)}</h1></div>
      <div class="row"><button class="btn" data-act="copy">Copy for Claude</button></div></div>
    ${scoreParts({ score: `${resultCard(a, g, coachSummary(m, g))}
    ${Words.hint(a)}
    ${g.score === null ? report(a, g) : ''}
    <h2 class="part">The numbers</h2>
    <section class="kpis">
      <div class="kpi"><span>Total time</span><b>${clock(m.durationSec)}</b>${track(m.durationSec)}<em class="${time[1]}">${time[0]}</em><small>How long you talked. Interviewers follow answers under 1:30 more easily.</small></div>
      <div class="kpi"><span>Words per minute</span><b>${m.wpm}</b><em class="${pace[1]}">${pace[0]}</em><small>How fast you spoke. Aim for ${A.PACE.slow}–${A.PACE.fast}. You said ${plural(m.wordCount, 'word')}.</small></div>
      <div class="kpi"><span>Filler words per minute</span><b>${m.fillersPerMin.toFixed(1)}</b><p>${breakdown(m.fillers)}</p><small>Words like “um” that fill space. Fewer sounds more confident.</small>${prev ? delta(m.fillersPerMin, prev.fillersPerMin, '') : ''}</div>
      <div class="kpi"><span>Hedge words</span><b>${m.hedgeCount}</b><p>${breakdown(m.hedges)}</p><small>Phrases like “I think” that make your point sound less sure.</small>${prev ? delta(m.hedgeCount, prev.hedgeCount, '') : ''}</div>
    </section>
`, improve: `${g.score !== null ? report(a, g) : `<section class="card opening"><div><h2>Does your first sentence state the main point?</h2><span class="verdict ${vCls}">${vText}</span></div>
      <blockquote>${esc(o.sentence)}</blockquote>
      <ul>${o.good.map((x) => `<li class="plus">${esc(x)}</li>`).join('')}${o.bad.map((x) => `<li class="minus">${esc(x)}</li>`).join('')}</ul>
      <p class="fine">This is a rule-based estimate. Use Copy for Claude for a real read of your opening.</p></section>`}
    ${selfCheck(url)}`, said: `<section class="card"><div class="head tight"><h2>Transcript</h2>
        <div class="legend"><span><mark class="hl filler">um</mark> filler</span><span><mark class="hl hedge">maybe</mark> hedge</span>
        ${editText ? '' : '<button class="btn" data-act="edit-text">Edit transcript</button>'}</div></div>
      ${url ? `<audio controls src="${url}"></audio>` : ''}
      ${editText ? `<label class="field"><span>Fix wrong words or type in any “um” and “uh” that the transcript left out</span><textarea id="fixText" rows="9">${esc(a.transcript)}</textarea></label>
        <div class="row"><button class="btn primary" data-act="save-text">Save and rescore</button><button class="btn" data-act="cancel-text">Cancel</button></div>`
      : `<p class="transcript">${highlight(a.transcript, m.marks, true)}</p>
        <p class="fine">Click a highlighted word to leave it out of the count. Speech recognition often leaves out “um” and “uh”.${url ? ' Play the recording to check, then add them with Edit transcript. The recording is not saved and is gone when you close or reload this page.' : ''}</p>${Words.fixer(a, micNotes.get(id))}`}
    </section>` })}
    <div class="row score-foot"><button class="btn" data-act="see-progress">See progress</button><button class="btn quiet" data-act="delete-attempt" data-id="${esc(id)}">Delete attempt</button></div>
    <div id="copyBox"></div>`;
  if (editText) $('#fixText').focus();
}

/* ---------- Graded report ---------- */
const gradeWord = (n) => (n >= 85 ? 'Strong answer' : n >= 65 ? 'Getting strong' : n >= 45 ? 'Good start' : 'Lots of room to grow');
const quoteList = (list) => list.map((x) => `<q>${esc(x)}</q>`).join('');
function skillRow(r, open) {
  return `<details class="skill ${r.level}" ${open ? 'open' : ''}><summary><span class="sk-name">${r.name}</span><span class="sk-level">${r.label}</span><span class="sk-pts"><b>${r.points}</b> of ${r.max}</span>
      <span class="sk-bar" aria-hidden="true"><i style="width:${(r.points / r.max) * 100}%"></i></span><span class="sk-say">${esc(r.say)}</span></summary>
    <div class="sk-body"><div class="proof"><h3>The evidence</h3>
        ${r.found.length ? `<dl>${r.found.map(([k, qs, plain, tone]) => `<dt>${k}</dt><dd class="${tone || ''}">${qs ? quoteList(qs) : plain.map((x) => `<span>${esc(x)}</span>`).join('')}</dd>`).join('')}</dl>` : r.missing.length ? '' : '<p>Nothing to fix was found in your words.</p>'}
        ${r.missing.length ? `<ul class="miss">${r.missing.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
        ${r.rewrite ? `<div class="swap"><p><b>You said</b><q>${esc(r.rewrite.from)}</q></p><p><b>Stronger</b><q>${esc(r.rewrite.to)}</q></p></div>` : ''}</div>
      <div class="teach"><h3>Why it matters</h3><p>${r.why}</p><h3>How to do it</h3><ol>${r.how.map((x) => `<li>${x}</li>`).join('')}</ol>
        <h3>An example</h3><div class="swap"><p><b>Weaker</b><q>${r.weak}</q></p><p><b>Stronger</b><q>${r.strong}</q></p></div>
        ${r.from ? `<p class="fine">Based on advice from ${r.from}.</p>` : ''}</div></div></details>`;
}
function report(a, g) {
  if (g.score === null) return `<section class="card ungraded"><h2>No grade for this one</h2><p>${g.kind === 'asking' ? 'This question is about what you ask them, so there is no answer to grade. Your timing and delivery are below.' : `There are too few words to grade fairly. Say at least ${K.MIN_WORDS} words, which takes about 15 seconds.`}</p></section>`;
  const worst = [...g.rows].filter((r) => r.level !== 'strong').sort((x, y) => y.max - y.points - (x.max - x.points)).slice(0, 1);
  return `<section class="report"><h2 class="part">Your skills</h2><p class="sub">Open any skill to see what you said, why it matters and how to improve it.</p>
    <div class="skills">${g.rows.map((r) => skillRow(r, worst.includes(r))).join('')}</div>
    <p class="fine">This grade is a rule-based estimate. It looks for words and patterns, so it can miss a good point or count a weak one. It does not check whether your answer is true or right. Use Copy for Claude for a deeper read.</p></section>`;
}
function selfCheck(url) {
  return `<section class="card selfcheck"><h2>What this app cannot hear or see</h2><p>${url ? 'Play your recording below and check these yourself, or ask a friend to watch you.' : 'Ask a friend to watch you, or film yourself, and check these.'}</p>
    <ul><li><b>Your sentence endings.</b> Does your voice go up as if you were asking a question? Let it drop at the end.</li><li><b>Your volume.</b> Do you get quieter when you give your opinion? Say that part a little louder.</li><li><b>Your posture.</b> Shoulders back, hands where people can see them.</li><li><b>Your hands.</b> Fidgeting with hair, nails or a ring looks nervous. Use slow, clear gestures.</li><li><b>Your eyes.</b> Finish one full thought with one person before you look away.</li><li><b>Your warmth.</b> A real smile or a slow nod tells people you are on their side.</li></ul></section>`;
}

/* ---------- Plain-English summary ---------- */
const joinList = (x) => (x.length < 3 ? x.join(' and ') : `${x.slice(0, -1).join(', ')} and ${x[x.length - 1]}`);
/* The result: your score, what went well and the one thing to do next. */
function resultCard(a, g, { good, fix, score = null }) {
  const head = score !== null && score < 45 ? 'Good that you practiced. Here is where to begin.' : !fix.length ? 'That was a strong answer.' : fix.length === 1 ? 'Good answer, with one thing to polish.' : good.length ? 'A solid start. Work on one thing at a time.' : 'Good that you practiced. Here is where to begin.';
  const before = db.attempts.filter((x) => x.date < a.date && (x.kind === 'ceo') === (a.kind === 'ceo') && (a.storyId ? x.storyId === a.storyId : !x.storyId && x.question === a.question)).pop();
  const was = before && g.score !== null ? gradeOf(before).score : null, d = was === null ? null : g.score - was;
  return `<section class="summary result${g.score === null ? ' no-score' : ''}">
    ${g.score === null ? '' : `<div class="ring"><svg viewBox="0 0 200 200" aria-hidden="true"><circle class="bg" cx="100" cy="100" r="88"/><circle class="fg" id="scoreRing" cx="100" cy="100" r="88" pathLength="100" style="stroke-dasharray:${g.score} 100"/></svg><p class="big"><b id="scoreNum">${g.score}</b> out of 100</p></div>`}
    <div class="res-say"><h2>${Name.get() ? head.replace(/[.,]/, (mark) => `, ${esc(Name.get())}${mark}`) : head}</h2>
      ${good.length ? `<p>You ${joinList(good.slice(0, 4))}.</p>` : ''}
      ${g.score === null ? '' : `<p class="res-was">${d === null ? 'This is your first graded try at this one.' : d === 0 ? 'The same score as your last try.' : `${plural(Math.abs(d), 'point')} ${d > 0 ? 'higher' : 'lower'} than your last try.`}</p>`}</div>
    <div class="res-face">${Guides.face(a.kind === 'ceo' ? 'ceo' : 'coach')}</div>
    <div class="res-next"><div>${fix.length ? `<p class="first"><b>Work on this first:</b> ${esc(fix[0])}</p>${fix.length > 1 ? `<p>After that:</p><ul>${fix.slice(1, 3).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}` : '<p class="first"><b>Next:</b> try it once more from memory, or pick a harder question.</p>'}</div>
      <div class="res-go">${g.score === null ? '' : '<button class="btn big" data-act="score-part" data-part="improve">Show me how to improve</button>'}<button class="btn primary big" data-act="again">Practice again</button></div></div></section>`;
}
/* Right after you record, the score counts up. It is the one moment worth a little show. */
function revealScore() {
  const n = $('#scoreNum'), ring = $('#scoreRing');
  if (!n || document.body.classList.contains('still') || document.documentElement.classList.contains('still') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const end = +n.textContent, t0 = performance.now();
  const step = (t) => {
    if (!n.isConnected) return;
    const k = Math.min(1, Math.max(0, (t - t0) / 1100)), v = end * (1 - (1 - k) ** 4);
    n.textContent = Math.round(v); ring.style.strokeDasharray = `${v} 100`;
    if (k < 1) requestAnimationFrame(step);
  };
  step(t0);
}
function delivery(m) {
  const good = [], late = [], over = m.durationSec - A.LIMIT_SEC, top = [...m.fillers].sort((a, b) => b.count - a.count)[0];
  const first = [];
  if (m.durationSec < 20) first.push(`Say more. Your answer lasted only ${plural(m.durationSec, 'second')}, which is too short to show what you did.`);
  else if (over > 0) first.push(`Make it shorter. You went ${plural(over, 'second')} past 1:30, so cut one detail.`);
  else good.push('kept it under 90 seconds');
  if (m.fillersPerMin >= 5) late.push(`Replace filler words with a short pause. You used ${m.fillerCount}, most often “${top.label}”.`);
  else good.push('used few filler words');
  if (m.wpm > A.PACE.fast) late.push(`Slow down. You spoke at ${m.wpm} words a minute, and ${A.PACE.slow} to ${A.PACE.fast} is easier to follow.`);
  else if (m.wpm < A.PACE.slow) late.push(`Pick up the pace a little. You spoke at ${m.wpm} words a minute, and ${A.PACE.slow} to ${A.PACE.fast} sounds more natural.`);
  else good.push('spoke at a comfortable pace');
  if (m.hedgeCount >= 3) late.push(`Sound more certain. You used ${m.hedgeCount} softeners such as “I think”.`);
  return { good, first, late };
}
/* Biggest point losses come first. */
function gradedSummary(m, g, extra = []) {
  const { first } = delivery(m), lost = g.rows.filter((r) => r.level !== 'strong' && !(first.length && r.id === 'clear')).sort((a, b) => b.max - b.points - (a.max - a.points));
  return { score: g.score, good: g.rows.filter((r) => r.level === 'strong' && !(r.id === 'clear' && m.durationSec < 20)).sort((a, b) => b.max - a.max).map((r) => r.won), fix: [...first, ...extra, ...lost.map((r) => `${r.say} ${r.fix}`)] };
}
function coachSummary(m, g) {
  if (g.score !== null) return gradedSummary(m, g);
  const { good, first, late } = delivery(m);
  if (m.opening.verdict === 'yes') good.unshift('opened with your main point');
  else first.push('Start with your main point. Your first sentence should say what you did or what changed.');
  return { good, fix: [...first, ...late] };
}
function ceoSummary(m, c, g) {
  const { good, first, late } = delivery(m), miss = c.structured.missing;
  const parts = { situation: 'the situation', now: 'what the business has now', impact: 'the impact in money, time or customers', tradeoff: 'what you are saying no to', goal: 'the bigger goal' };
  const add = miss.length ? [`Add what was missing: ${joinList(miss.map((k) => parts[k]))}.`] : [];
  if (g.score !== null) return gradedSummary(m, g, add);
  first.push(...add); if (!add.length) good.unshift('covered the whole checklist');
  if (c.hasPauses && c.good) good.push(`used ${plural(c.good, 'deliberate pause')}`);
  if (c.dead) late.push(`Shorten the long silences. ${c.dead === 1 ? 'One was' : `${c.dead} were`} over 3 seconds.`);
  else if (c.hasPauses && !c.good) late.push('Pause for one second after a key point.');
  return { good, fix: [...first, ...late] };
}

function gradeLines(a) {
  const g = gradeOf(a);
  return g.score === null ? '' : `\nRULE-BASED GRADE: ${g.score}/100 (from word patterns, so correct it if you disagree)\n${g.rows.map((r) => `- ${r.name} ${r.points}/${r.max}: ${r.say}`).join('\n')}\n`;
}
function claudePrompt(a) {
  if (a.kind === 'ceo') return ceoPrompt(a);
  const m = metrics(a), s = storyById(a.storyId);
  const line = (rows) => rows.filter((r) => r.count).map((r) => `${r.label} ×${r.count}`).join(', ') || 'none';
  return `You are an experienced interview coach. Give me direct, specific feedback on this spoken answer to an interview question.

${a.question ? `QUESTION\n${a.question}` : `STORY I WAS PRACTICING\n${a.title}`}
${s ? `\nMY WRITTEN NOTES\nSituation: ${s.situation || '-'}\nAction: ${s.action || '-'}\nResult: ${s.result || '-'}\nCompetencies: ${s.tags.join(', ') || '-'}\n` : ''}
DELIVERY NUMBERS
- Time: ${clock(m.durationSec)} (target: under 1:30)
- Pace: ${m.wpm} words per minute
- Filler words: ${m.fillersPerMin.toFixed(1)} per minute (${line(m.fillers)})
- Hedge words: ${m.hedgeCount} (${line(m.hedges)})
${gradeLines(a)}
TRANSCRIPT
(Made by browser speech recognition: punctuation may be missing, some words may be wrong, and "um" or "uh" may be left out. Line breaks are usually pauses.)
"""
${a.transcript}
"""

PLEASE GIVE ME
1. Main point first: does my first sentence state the main point? Quote it, then write a stronger version.
2. Structure: are Situation, Action and Result clear and balanced? What is missing?
3. My role: is it clear what I did, as opposed to the team? Is the result specific?
4. Delivery: which filler or hedge phrases weaken the answer most, and what should I say instead?
5. A rewrite under 90 seconds (about 200 words) in my own voice. Use only facts from my transcript and notes, and mark any gap with [brackets].
6. The one thing to work on in my next attempt, and two follow-up questions an interviewer might ask.`;
}
const copyPrompt = () => copyText(claudePrompt(db.attempts.find((x) => x.id === current)));
async function copyText(text, done = 'Copied. Paste it into Claude.') {
  try { await navigator.clipboard.writeText(text); toast(done); }
  catch {
    $('#copyBox').innerHTML = '<label class="field"><span>Your browser blocked copying. Press ⌘C on a Mac or Ctrl+C on Windows to copy this text.</span><textarea rows="10" readonly></textarea></label>';
    const t = $('#copyBox textarea'); t.value = text; t.focus(); t.select();
  }
}

/* ---------- Progress ---------- */
let progressKey = '';
const RANDOM = '?'; // key for all random-question attempts
const CEO_ALL = '!'; // key for every CEO Mode attempt, whatever was practiced
const seriesFor = (key) => db.attempts.filter((a) => (key.startsWith('q:') ? !a.storyId && a.kind !== 'ceo' && a.question === key.slice(2) : key === CEO_ALL ? a.kind === 'ceo' : key === RANDOM ? !a.storyId && a.kind !== 'ceo' : a.storyId === key)).sort((x, y) => x.date - y.date);
function progressOptions() {
  const out = new Map();
  for (const a of [...db.attempts].reverse()) {
    if (a.kind === 'ceo') out.set(CEO_ALL, 'CEO Mode (all attempts)');
    if (a.kind === 'ceo' && !a.storyId) continue;
    const key = a.storyId || RANDOM;
    if (out.has(key)) continue;
    const s = storyById(a.storyId);
    out.set(key, !a.storyId ? 'All practice questions' : s ? s.title : `${a.title} (story removed)`);
  }
  // Questions practiced more than once get their own trend.
  const times = new Map();
  for (const a of db.attempts) if (!a.storyId && a.kind !== 'ceo' && a.question) times.set(a.question, (times.get(a.question) || 0) + 1);
  for (const [q, n] of times) if (n > 1) out.set('q:' + q, q);
  return out;
}
function renderProgress() {
  const opts = progressOptions();
  if (!opts.size) {
    main.innerHTML = Guides.html('progress', '<div class="act"><p>No attempts yet. Record one answer in the Coach, and your score will show up here.</p><button class="btn pop big" data-act="go-coach">Go to the Coach</button></div>');
    return;
  }
  if (!opts.has(progressKey)) progressKey = opts.keys().next().value;
  const list = seriesFor(progressKey), rows = list.map((a) => { const m = metrics(a); return { a, m, g: gradeOf(a, m) }; });
  const first = rows[0].m, last = rows[rows.length - 1].m, diff = Math.round((last.fillersPerMin - first.fillersPerMin) * 10) / 10;
  const summary = rows.length < 2 ? 'One attempt so far. Record another to see a trend.'
    : diff === 0 ? `Filler words are unchanged since your first attempt, at ${last.fillersPerMin.toFixed(1)} per minute.`
    : `Filler words are ${diff < 0 ? 'down' : 'up'} from ${first.fillersPerMin.toFixed(1)} to ${last.fillersPerMin.toFixed(1)} per minute over ${rows.length} attempts.`;
  const mixed = progressKey === RANDOM || progressKey === CEO_ALL;
  main.innerHTML = `${Guides.html('progress')}<section class="trend"><p>${summary}</p>
      ${progressKey !== RANDOM && progressKey !== CEO_ALL && !progressKey.startsWith('q:') && !storyById(progressKey) ? '' : '<button class="btn primary big" data-act="practice-this">Practice this</button>'}</section>
    <label class="field pick"><span>Show</span><select id="pickProgress">${[...opts].map(([k, t]) => `<option value="${esc(k)}" ${k === progressKey ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
    ${rows.some((r) => r.g.score !== null) ? '<figure class="card"><figcaption>Overall grade<small>Out of 100, higher is better</small></figcaption><div class="chart" id="c0"></div></figure>' : ''}
    <div class="charts"><figure class="card"><figcaption>Filler words per minute<small>Lower is better</small></figcaption><div class="chart" id="c1"></div></figure>
      <figure class="card"><figcaption>Duration<small>Minutes and seconds</small></figcaption><div class="chart" id="c2"></div></figure></div>
    ${ceoProgress(rows)}
    <section class="card"><h2>Attempts</h2><div class="scroll"><table><thead><tr><th>Date</th>${mixed ? '<th>Practiced</th>' : ''}<th class="n">Grade</th><th class="n">Time</th><th class="n">WPM</th><th class="n">Fillers/min</th><th class="n">Hedges</th><th>Point first</th><th><span class="sr">Open</span></th></tr></thead>
      <tbody>${[...rows].reverse().map(({ a, m, g }) => `<tr><td>${esc(fullDate(a.date))}${a.kind === 'ceo' ? ' <span class="sample">CEO</span>' : ''}${a.sample ? ' <span class="sample">Sample</span>' : ''}</td>${mixed ? `<td class="wrap">${esc(a.question || a.title)}</td>` : ''}<td class="n"><b>${g.score ?? '–'}</b></td><td class="n">${clock(m.durationSec)}${m.durationSec > A.LIMIT_SEC ? ' <span class="overtag">over</span>' : ''}</td><td class="n">${m.wpm}</td><td class="n">${m.fillersPerMin.toFixed(1)}</td><td class="n">${m.hedgeCount}</td><td>${g.rows.length ? { strong: 'Yes', mid: 'Partly', work: 'Not yet' }[g.rows[0].level] : VERDICT[m.opening.verdict][0]}</td><td class="n"><button class="btn sm" data-act="open-attempt" data-id="${esc(a.id)}" aria-label="Open attempt from ${esc(fullDate(a.date))}">Open</button></td></tr>`).join('')}</tbody></table></div></section>`;
  drawCharts(rows);
}
function drawCharts(rows) {
  const graded = rows.filter((r) => r.g.score !== null), whole = (v) => String(Math.round(v));
  if ($('#c0')) lineChart($('#c0'), graded.map((r) => ({ date: r.a.date, y: r.g.score })), { name: 'overall grade', fmt: whole, end: whole, steps: [25], cap: 100, unit: ' out of 100' });
  lineChart($('#c1'), rows.map(({ a, m }) => ({ date: a.date, y: m.fillersPerMin })), { name: 'fillers per minute', fmt: (v) => String(Math.round(v * 10) / 10), end: (v) => v.toFixed(1), steps: [1, 2, 5, 10, 20, 50] });
  lineChart($('#c2'), rows.map(({ a, m }) => ({ date: a.date, y: m.durationSec })), { name: 'duration', fmt: clock, end: clock, steps: [15, 30, 60, 120, 300, 600], ref: { y: A.LIMIT_SEC, label: '1:30 limit' } });
  drawCeoCharts(rows);
}
function lineChart(box, pts, { name, fmt, end, steps, ref, unit = ref ? '' : ' per minute', cap }) {
  const NS = 'http://www.w3.org/2000/svg';
  const W = Math.max(280, box.clientWidth), H = 230, L = 42, R = 46, T = 18, B = 30;
  const top = cap || Math.max(...pts.map((p) => p.y), ref ? ref.y * 1.15 : 0, steps[0] * 2);
  const step = steps.find((s) => top / s <= 5) || Math.ceil(top / 5);
  const max = Math.ceil(top / step) * step;
  const x = (i) => (pts.length === 1 ? (L + W - R) / 2 : L + 8 + (i * (W - L - R - 16)) / (pts.length - 1));
  const y = (v) => T + (1 - v / max) * (H - T - B);
  const el = (tag, attrs, parent, text) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (text != null) n.textContent = text;
    parent.append(n); return n;
  };
  box.textContent = '';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('width', W); svg.setAttribute('height', H);
  svg.setAttribute('role', 'group'); svg.setAttribute('aria-label', `Line chart of ${name} by attempt. The table below has every value.`);
  box.append(svg);
  for (let v = 0; v <= max + 1e-9; v += step) {
    el('line', { x1: L, x2: W - R, y1: y(v), y2: y(v), class: 'grid' }, svg);
    el('text', { x: L - 8, y: y(v) + 4, 'text-anchor': 'end' }, svg, fmt(v));
  }
  if (ref) {
    el('line', { x1: L, x2: W - R, y1: y(ref.y), y2: y(ref.y), class: 'ref' }, svg);
    el('text', { x: L + 4, y: y(ref.y) - 6, class: 'reflabel' }, svg, ref.label);
  }
  // Date labels: only as many as fit, always including the last.
  const every = Math.ceil(pts.length / Math.max(1, Math.floor((W - L - R) / 62)));
  pts.forEach((p, i) => (pts.length - 1 - i) % every === 0 && el('text', { x: x(i), y: H - 8, 'text-anchor': 'middle' }, svg, shortDate(p.date)));
  const cross = el('line', { y1: T, y2: H - B, class: 'cross', visibility: 'hidden' }, svg);
  if (pts.length > 1) el('path', { d: pts.map((p, i) => `${i ? 'L' : 'M'}${x(i)},${y(p.y)}`).join(''), class: 'line' }, svg);
  const dots = pts.map((p, i) => el('circle', { cx: x(i), cy: y(p.y), r: 4.5, class: 'pt', tabindex: 0, role: 'img', 'aria-label': `Attempt ${i + 1}, ${fullDate(p.date)}: ${end(p.y)} ${name}` }, svg));
  const n = pts.length - 1;
  el('text', { x: x(n) + 10, y: y(pts[n].y) + 4, class: 'endlabel' }, svg, end(pts[n].y));
  const tip = document.createElement('div'); tip.className = 'tip'; tip.hidden = true;
  const strong = document.createElement('b'), sub = document.createElement('span');
  tip.append(strong, sub); box.append(tip);
  const show = (i) => {
    dots.forEach((d, j) => d.setAttribute('r', j === i ? 6 : 4.5));
    cross.setAttribute('x1', x(i)); cross.setAttribute('x2', x(i)); cross.setAttribute('visibility', 'visible');
    strong.textContent = `${end(pts[i].y)}${unit}`;
    sub.textContent = `Attempt ${i + 1} · ${shortDate(pts[i].date)}${ref ? ` · ${ref.label}` : ''}`;
    tip.hidden = false;
    const w = tip.offsetWidth, above = y(pts[i].y) - tip.offsetHeight - 12;
    tip.style.left = `${Math.min(W - w, Math.max(0, x(i) - w / 2))}px`;
    tip.style.top = `${above < 0 ? y(pts[i].y) + 14 : above}px`;
  };
  const hide = () => { tip.hidden = true; cross.setAttribute('visibility', 'hidden'); dots.forEach((d) => d.setAttribute('r', 4.5)); };
  svg.addEventListener('pointermove', (e) => {
    const px = e.clientX - svg.getBoundingClientRect().left;
    show(pts.reduce((best, _, i) => (Math.abs(x(i) - px) < Math.abs(x(best) - px) ? i : best), 0));
  });
  svg.addEventListener('pointerleave', hide);
  dots.forEach((d, i) => { d.addEventListener('focus', () => show(i)); d.addEventListener('blur', hide); });
}

/* ---------- Mode 3: CEO Mode ---------- */
const CHECKS = [
  { id: 'situation', q: 'What is the situation?', ask: 'What was the situation before you stepped in, in one sentence?' },
  { id: 'now', q: 'What does the business have now?', ask: 'What does the business have now that it did not have before?' },
  { id: 'impact', q: 'What is the impact in money, time or customers?', ask: 'What did this change in money, time or customers? Give one number.' },
  { id: 'tradeoff', q: 'What are we saying no to?', ask: 'What did you decide not to do, and why was that the right call?' },
  { id: 'goal', q: 'How does it connect to the bigger goal?', ask: 'Which bigger company goal does this support?' },
];
const LEVEL = {
  steer: { name: 'Steer', what: 'Set direction, prioritize, decide' },
  unify: { name: 'Unify', what: 'Align people, work through others' },
  implement: { name: 'Implement', what: 'Build, do, complete' },
};
const ESTIMATE = '<span class="est">Rule-based estimate</span>';

function checklist() {
  const { ticked, focus } = setups.ceo;
  return `<fieldset class="checks"><legend>Can you answer these about your project?</legend>
    <p class="fine">Tick what you know. This is only to help you get ready and does not change your score.</p>
    ${focus.length ? '<p class="fine">Marked items were missing from your last try.</p>' : ''}
    ${CHECKS.map((c) => `<label class="${focus.includes(c.id) ? 'focus' : ''}"><input type="checkbox" name="check" value="${c.id}" ${ticked.has(c.id) ? 'checked' : ''}><span>${esc(c.q)}</span>${focus.includes(c.id) ? '<em>Missing last time</em>' : ''}</label>`).join('')}</fieldset>`;
}
const quoted = (list) => list.map((x) => `<q>${esc(x)}</q>`).join(' ');

function mixBar(mix, compact = false) {
  if (!mix.total) return '<p class="muted">No level words found.</p>';
  return `<div class="mix ${compact ? 'compact' : ''}" role="img" aria-label="${mix.levels.map((l) => `${LEVEL[l.id].name} ${l.pct}%`).join(', ')}">${mix.levels.filter((l) => l.count).map((l) => `<i class="${l.id}" style="flex-grow:${l.count}">${l.pct >= 9 && !compact ? l.pct + '%' : ''}</i>`).join('')}</div>`;
}
function levelAdvice(mix) {
  if (!mix.main) return 'No level words found. Say what you decided, who you aligned, and what got done.';
  const said = `you said “${mix.levels.find((l) => l.id === mix.main).phrases[0]}”.`;
  const top = Math.max(...mix.levels.map((l) => l.count)), lead = mix.levels.filter((l) => l.count === top).length > 1 ? 'An even mix. Work up from' : 'Mostly';
  if (mix.main === 'implement') return `${lead} Implement: ${said} To move up to Unify, say who you brought with you: “I got the team to…”, “I aligned sales and finance on…”.`;
  if (mix.main === 'unify') return `${lead} Unify: ${said} To move up to Steer, add the direction behind it: “I decided our priority was…”, “We chose to focus on… instead of…”.`;
  return `Mostly Steer, the top level: ${said} Keep it credible with one line on who you aligned and one on what was delivered.`;
}
function structuredRows(st) {
  return st.rows.map((r) => `<div class="srow"><div><b>${r.name}</b><span>${r.points}<small> / 25</small></span></div>
    <div class="meter" aria-hidden="true"><i style="width:${r.points * 4}%"></i></div>
    <dl>${r.groups.map(([k, list]) => `<dt>${k || 'You said'}</dt><dd>${list.length ? quoted(list) : '<span class="muted">Not found</span>'}</dd>`).join('')}</dl>
    ${r.points < 25 ? `<p class="fine">${esc(r.tip)}</p>` : ''}</div>`).join('');
}
const PAUSE_TEXT = { good: 'deliberate pause', long: 'long pause', dead: 'dead air' };

function renderCeoScorecard(a, editText) {
  const m = metrics(a), c = C.analyze(a), g = K.grade(a, m, c), st = c.structured, url = audioUrls.get(a.id);
  const before = db.attempts.filter((x) => x.kind === 'ceo' && x.date < a.date && (a.storyId ? x.storyId === a.storyId : !x.storyId && x.question === a.question)).pop();
  const diff = before ? st.score - C.analyze(before).structured.score : null;
  const filledAt = new Set(c.filled.map((f) => f.start));
  const marks = m.marks.map((k) => ({ ...k, filled: filledAt.has(k.start) }));
  const missing = CHECKS.filter((k) => st.missing.includes(k.id));
  const none = '<b class="na">–</b><small>No pause data. The microphone level could not be read.</small>';
  main.innerHTML = `${a.id === fresh ? stepBar(4) : ''}<div class="head"><div><p class="crumb">CEO Mode scorecard · ${esc(fullDate(a.date))}${a.sample ? ' · Sample' : ''}</p><h1>${esc(a.title || a.question)}</h1></div>
      <div class="row"><button class="btn" data-act="copy">Copy for Claude</button></div></div>
    ${scoreParts({ score: `${resultCard(a, g, ceoSummary(m, c, g))}
    ${Words.hint(a)}
    ${g.score === null ? report(a, g) : ''}
    <h2 class="part">The numbers</h2>
    <p class="estline">${ESTIMATE} Every score on this page comes from word lists and microphone levels, not from an understanding of your answer.</p>
    <section class="kpis">
      <div class="kpi"><span>Structured thinking</span><b>${st.score}<small> / 100</small></b>${diff === null ? '' : `<em class="${diff < 0 ? 'mid' : 'good'}">${diff === 0 ? 'Same as your last try' : `${Math.abs(diff)} points ${diff > 0 ? 'up' : 'down'} on your last try`}</em>`}<small>How clearly you linked actions to impact, trade-offs and a structure.</small></div>
      <div class="kpi"><span>Deliberate pauses</span>${c.hasPauses ? `<b>${c.good}</b>${c.good ? '<em class="good">Good use of silence</em>' : '<em class="mid">Try a one-second pause after a key point</em>'}${c.dead ? `<em class="bad">${plural(c.dead, 'stretch').replace('stretchs', 'stretches')} of dead air over 3 seconds</em>` : ''}<small>Silences of 0.5 to 2 seconds. They give people time to take in your point.</small>` : none}</div>
      <div class="kpi"><span>Chunks of 8–20 words</span>${c.hasPauses ? `<b>${c.chunkScore}%</b><small>${c.ideal} of ${plural(c.chunks, 'chunk')}. A chunk is what you say between two pauses.</small>` : none}</div>
      <div class="kpi"><span>Fillers in place of a pause</span><b>${c.filled.length}</b>${c.filled.length ? '<em class="mid">Stay silent there instead</em>' : '<em class="good">None found</em>'}<small>Sounds like “um” where a short silence would be stronger.</small></div>
    </section>
    <p class="facts"><span>Time <b>${clock(m.durationSec)}</b>${m.durationSec > A.LIMIT_SEC ? ' <em class="bad">over 90 seconds</em>' : ''}</span><span>Pace <b>${m.wpm}</b> wpm</span><span>Fillers <b>${m.fillersPerMin.toFixed(1)}</b> per minute</span><span>Hedges <b>${m.hedgeCount}</b></span></p>
`, improve: `${g.score === null ? '' : report(a, g)}
    <section class="card follow"><h2>${missing.length ? 'Follow-up questions' : 'You covered the whole checklist'}</h2>
      ${missing.length ? `<p class="sub">These parts were not found in your answer.</p><ol>${missing.map((k) => `<li>${esc(k.ask)}</li>`).join('')}</ol>` : '<p class="sub">Situation, what they have now, impact, trade-off and the bigger goal were all there.</p>'}
      <button class="btn primary" data-act="again">Try again</button></section>
    <section class="card"><div class="head tight"><h2>Structured thinking</h2>${ESTIMATE}</div><div class="sgrid">${structuredRows(st)}</div></section>
    <section class="card"><div class="head tight"><h2>Steer, Unify, Implement</h2>${ESTIMATE}</div>
      ${mixBar(c.mix)}
      <div class="levels">${c.mix.levels.map((l) => `<div><p><i class="key ${l.id}"></i><b>${LEVEL[l.id].name}</b> ${l.pct}%</p><p class="fine">${LEVEL[l.id].what}</p><p>${l.phrases.length ? quoted(l.phrases) : '<span class="muted">Not found</span>'}</p></div>`).join('')}</div>
      <p class="advice">${esc(levelAdvice(c.mix))}</p></section>
    ${selfCheck(url)}`, said: `<section class="card"><div class="head tight"><h2>Transcript</h2><div class="legend"><span><mark class="hl filler">um</mark> filler</span><span><mark class="hl filler filled">um</mark> in place of a pause</span><span><mark class="hl hedge">maybe</mark> hedge</span>
        ${editText ? '' : '<button class="btn" data-act="edit-text">Edit transcript</button>'}</div></div>
      ${url ? `<audio controls src="${url}"></audio>` : ''}
      ${editText ? `<label class="field"><span>Fix words, or add any “um” and “uh” that the transcript left out${c.hasPauses ? '. Move a marker like [1.2s] to where you really paused' : ''}</span><textarea id="fixText" rows="10">${esc(c.hasPauses ? C.toMarked(a.transcript, a.pauses) : a.transcript)}</textarea></label>
        <div class="row"><button class="btn primary" data-act="save-text">Save and rescore</button><button class="btn" data-act="cancel-text">Cancel</button></div>`
      : `<div class="chunks">${c.items.map((i) => (i.type === 'pause'
        ? `<p class="pause ${i.kind}"><span>${i.sec.toFixed(1)}s ${PAUSE_TEXT[i.kind]}</span></p>`
        : `<div class="chunk"><span class="size ${c.hasPauses ? i.size : ''}">${plural(i.words, 'word')}${c.hasPauses ? `<small>${{ ideal: 'Good length', short: 'Short', long: 'Long' }[i.size]}</small>` : ''}</span><p>${highlight(a.transcript, marks, true, i.start, i.end)}</p></div>`)).join('')}</div>
        <p class="fine">Pause lengths are measured from your microphone. Where they fall in the text is approximate; use Edit transcript to move one. Click a highlighted word to leave it out of the count. Speech recognition often leaves out “um” and “uh”.${url ? ' The recording is gone when you close or reload this page.' : ''}</p>${Words.fixer(a, micNotes.get(a.id))}`}
    </section>` })}
    <div class="row score-foot"><button class="btn" data-act="see-progress">See progress</button><button class="btn quiet" data-act="delete-attempt" data-id="${esc(a.id)}">Delete attempt</button></div>
    <div id="copyBox"></div>`;
  if (editText) $('#fixText').focus();
}

function ceoPrompt(a) {
  const m = metrics(a), c = C.analyze(a), s = storyById(a.storyId);
  const missing = CHECKS.filter((k) => c.structured.missing.includes(k.id)).map((k) => k.q);
  return `You are an executive communication coach. Give me direct, specific feedback on this spoken answer. My audience is a client or a senior executive.

${a.question ? `PROMPT\n${a.question}` : `STORY I WAS PRESENTING\n${a.title}`}
${s ? `\nMY WRITTEN NOTES\nSituation: ${s.situation || '-'}\nAction: ${s.action || '-'}\nResult: ${s.result || '-'}\n` : ''}
RULE-BASED ESTIMATES (from word lists and microphone levels, so correct them if you disagree)
- Time: ${clock(m.durationSec)}, pace ${m.wpm} words per minute
- Fillers: ${m.fillersPerMin.toFixed(1)} per minute, ${c.filled.length} in place of a pause. Hedge words: ${m.hedgeCount}
- Pauses: ${c.hasPauses ? `${c.good} deliberate (0.5-2 s), ${c.long} long (2-3 s), ${c.dead} dead air (over 3 s)` : 'not measured'}
${c.hasPauses ? `- Chunks of 8-20 words: ${c.ideal} of ${c.chunks}\n` : ''}- Structured thinking: ${c.structured.score}/100 (${c.structured.rows.map((r) => `${r.name} ${r.points}/25`).join(', ')})
- Level of language: ${c.mix.total ? c.mix.levels.map((l) => `${LEVEL[l.id].name} ${l.pct}%`).join(', ') : 'no level words found'}
- Not found: ${missing.join(' ') || 'nothing, all five checklist items were there'}
${gradeLines(a)}
TRANSCRIPT
(Made by browser speech recognition: punctuation may be missing, words may be wrong, and "um" or "uh" may be left out. [1.2s] marks a pause; positions are approximate.)
"""
${c.hasPauses ? C.toMarked(a.transcript, a.pauses) : a.transcript}
"""

PLEASE GIVE ME
1. Structure: do I open with the situation, then what the business has now, then the benefits? What is missing or out of order?
2. Impact and linking: is every action tied to money, time or customers, and to the bigger goal?
3. Trade-off: is it clear what we are saying no to and why?
4. Altitude: do I sound like someone who steers, unifies or implements? Rewrite two sentences one level higher without overstating my role.
5. Delivery: where should I pause, and which chunks should I shorten?
6. A rewrite under 90 seconds with [pause] markers. Use only facts from my transcript and notes, and mark any gap with [brackets].
7. The two toughest questions this audience would ask next.`;
}

function ceoProgress(rows) {
  const list = rows.filter((r) => r.a.kind === 'ceo');
  if (!list.length) return !storyById(progressKey) ? '' : `<section class="card ceo-none"><p>Practice this in CEO Mode to track structured thinking and pauses.</p><button class="btn" data-act="practice-ceo" data-id="${esc(progressKey)}">Open in CEO Mode</button></section>`;
  return `<section class="ceo-block"><div class="head tight"><h2>CEO Mode scorecard</h2>${ESTIMATE}</div>
    <div class="charts"><figure class="card"><figcaption>Structured thinking<small>Out of 100, higher is better</small></figcaption><div class="chart" id="c3"></div></figure>
      <figure class="card"><figcaption>Chunks of 8–20 words<small>Share of all chunks, higher is better</small></figcaption><div class="chart" id="c4"></div></figure></div>
    <div class="card"><div class="legend levelkey">${Object.entries(LEVEL).map(([id, l]) => `<span><i class="key ${id}"></i>${l.name}</span>`).join('')}</div>
      <div class="scroll"><table><thead><tr><th>Date</th><th class="n">Structured</th><th class="n">Chunks 8–20</th><th class="n">Deliberate pauses</th><th class="n">Dead air</th><th class="n">Filled pauses</th><th class="mixcol">Steer / Unify / Implement</th></tr></thead><tbody>
      ${[...list].reverse().map(({ a }) => { const c = C.analyze(a), v = (x) => (c.hasPauses ? x : '–'); return `<tr><td>${esc(shortDate(a.date))}</td><td class="n">${c.structured.score}</td><td class="n">${v(c.chunkScore + '%')}</td><td class="n">${v(c.good)}</td><td class="n">${v(c.dead)}</td><td class="n">${c.filled.length}</td><td class="mixcol">${mixBar(c.mix, true)}<small>${c.mix.total ? c.mix.levels.map((l) => l.pct + '%').join(' / ') : ''}</small></td></tr>`; }).join('')}</tbody></table></div></div></section>`;
}
function drawCeoCharts(rows) {
  if (!$('#c3')) return;
  const list = rows.filter((r) => r.a.kind === 'ceo').map(({ a }) => ({ date: a.date, c: C.analyze(a) }));
  const whole = (v) => String(Math.round(v)), pct = (v) => `${Math.round(v)}%`;
  lineChart($('#c3'), list.map((r) => ({ date: r.date, y: r.c.structured.score })), { name: 'structured thinking score', fmt: whole, end: whole, steps: [25], cap: 100, unit: ' out of 100' });
  const withPauses = list.filter((r) => r.c.chunkScore !== null).map((r) => ({ date: r.date, y: r.c.chunkScore }));
  if (withPauses.length) lineChart($('#c4'), withPauses, { name: 'of chunks at 8 to 20 words', fmt: pct, end: pct, steps: [25], cap: 100, unit: ' of chunks' });
  else $('#c4').innerHTML = '<p class="muted">No pause data in these attempts.</p>';
}

/* ---------- Data menu ---------- */
function exportData() {
  const url = URL.createObjectURL(new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: `speaker-coach-backup-${new Date().toISOString().slice(0, 10)}.json` });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
function merge(incoming) {
  const before = db;
  const join = (old, add) => { const ids = new Set(add.map((x) => x.id)); return [...old.filter((x) => !ids.has(x.id)), ...add]; };
  db = clean({ stories: join(db.stories, incoming.stories), attempts: join(db.attempts, incoming.attempts), questions: join(db.questions, incoming.questions || []), resume: db.resume || incoming.resume });
  if (save()) return true;
  db = before; return false;
}
async function importData(file) {
  let data;
  try {
    const raw = JSON.parse(await file.text());
    if (!Array.isArray(raw?.stories) || !Array.isArray(raw?.attempts)) throw 0;
    data = clean(raw);
  } catch { return toast('That file is not a backup from this app.', 5000); }
  if (!(await ask({ title: 'Restore this backup?', body: `It has ${data.stories.length} stories and ${data.attempts.length} attempts. They are added to what you have now. Items that are in both take the backup’s version.${data.resume ? (db.resume ? ' Your current resume is kept.' : ' It also has your resume.') : ''}`, ok: 'Restore' }))) return;
  if (merge(data)) { route(); toast('Backup restored'); }
}

/* ---------- Events ---------- */
const actions = {
  'new-story': () => openEditor(),
  'edit-story': (b) => openEditor(storyById(b.dataset.id)),
  'close-editor': closeEditor,
  'filter-tag': (b) => { filter.tag = b.dataset.tag; $$('.filters .chip').forEach((c) => c.setAttribute('aria-pressed', c === b)); renderCards(); },
  async 'delete-story'(b) {
    const s = storyById(b.dataset.id), n = db.attempts.filter((a) => a.storyId === s.id).length;
    if (!(await ask({ title: `Delete “${s.title}”?`, body: `You cannot undo this.${n ? ` Its ${plural(n, 'attempt')} will stay in Progress.` : ''}`, ok: 'Delete story' }))) return;
    db.stories = db.stories.filter((x) => x.id !== s.id);
    if (save()) toast('Story deleted');
    renderStories();
  },
  practice: (b) => { Object.assign(setups.coach, { mode: 'story', storyId: b.dataset.id, step: 'ready' }); go('coach'); },
  'practice-ceo': (b) => { Object.assign(setups.ceo, { mode: 'story', storyId: b.dataset.id, focus: [], ticked: new Set(), step: 'ready' }); go('ceo'); },
  shuffle: () => { const setup = cur(); if (setup.focus) setup.focus = []; setup.q = randomQuestion(); setup.mode = 'question'; setup.step = 'ready'; renderCoach(); window.scrollTo(0, 0); },
  drawer: () => drawer(!document.body.classList.contains('drawer')),
  another: () => { const setup = cur(), was = setup.q?.text; setup.cat = ''; for (let i = 0; i < 9 && (!setup.q || setup.q.text === was); i++) setup.q = randomQuestion(); if (setup.focus) setup.focus = []; setup.mode = 'question'; renderCoach(); $('[data-act=another]').focus(); },
  'all-q': () => { cur().all = true; $('.ask-list').classList.add('all'); $('.more-q').remove(); $$('.ask-list button')[10]?.focus(); },
  'score-part': (b) => { part = b.dataset.part; $$('.score-part').forEach((x) => { x.hidden = x.dataset.part !== part; }); $$('.score-tabs button').forEach((x) => x.setAttribute('aria-pressed', x.dataset.part === part)); const tabs = $('.score-tabs'); if (tabs.getBoundingClientRect().top < 0 || !b.closest('.score-tabs')) tabs.scrollIntoView({ block: 'start' }); $(`.score-tabs [data-part=${part}]`).focus({ preventScroll: true }); },
  start: startSession, stop: stopSession, cancel: cancelSession,
  copy: copyPrompt,
  again() {
    const a = db.attempts.find((x) => x.id === current), ceo = a.kind === 'ceo', setup = ceo ? setups.ceo : setups.coach;
    setup.step = 'ready';
    if (ceo) { setup.focus = C.analyze(a).structured.missing; setup.ticked = new Set(); }
    if (storyById(a.storyId)) { setup.mode = 'story'; setup.storyId = a.storyId; }
    else { setup.mode = 'question'; if (a.question) setup.q = findQuestion(a.question, a.tag); }
    go(ceo ? 'ceo' : 'coach');
  },
  'toggle-mark'(b) {
    const a = db.attempts.find((x) => x.id === current), at = +b.dataset.at;
    a.ignored = a.ignored.includes(at) ? a.ignored.filter((x) => x !== at) : [...a.ignored, at];
    save();
    const y = scrollY; renderScorecard(current); scrollTo(0, y); $(`[data-at="${at}"]`)?.focus({ preventScroll: true });
  },
  'words-retry': () => { noWords = null; renderCoach(); window.scrollTo(0, 0); },
  'words-score'() {
    const text = $('#typedAnswer').value.trim(), x = noWords;
    if (A.countWords(text) < 3) { $('#typedErr').textContent = 'Type a little more of your answer first.'; $('#typedErr').hidden = false; return $('#typedAnswer').focus(); }
    saveAttempt(x.me, x.durationSec, text, x.blob, true);
  },
  'edit-text': () => renderScorecard(current, true),
  'cancel-text': () => renderScorecard(current),
  'save-text'() {
    const a = db.attempts.find((x) => x.id === current), typed = $('#fixText').value.trim();
    const marked = a.kind === 'ceo' && a.pauses ? C.fromMarked(typed) : null, text = marked ? marked.transcript : typed;
    if (!A.countWords(text)) return toast('The transcript is empty. Delete the attempt instead if you do not want it.');
    if (text !== a.transcript) { a.transcript = text; a.ignored = []; }
    if (marked) a.pauses = marked.pauses;
    save();
    renderScorecard(current);
  },
  async 'delete-attempt'(b) {
    if (!(await ask({ title: 'Delete this attempt?', body: 'It will be removed from your progress charts. You cannot undo this.', ok: 'Delete attempt' }))) return;
    db.attempts = db.attempts.filter((a) => a.id !== b.dataset.id);
    save(); go('progress');
  },
  'see-progress'() { const a = db.attempts.find((x) => x.id === current); progressKey = a.storyId || (a.kind === 'ceo' ? CEO_ALL : RANDOM); const same = view === 'progress'; go('progress'); if (same) window.scrollTo(0, progressAt); },
  'open-attempt': (b) => { if (view === 'progress') progressAt = scrollY; renderScorecard(b.dataset.id); scrollTo(0, 0); },
  'practice-this'() { if (progressKey === CEO_ALL) { setups.ceo.step = 'pick'; return go('ceo'); } const setup = setups.coach; setup.step = progressKey === RANDOM ? 'pick' : 'ready'; if (progressKey === RANDOM) setup.mode = 'question'; else if (progressKey.startsWith('q:')) { setup.mode = 'question'; setup.q = findQuestion(progressKey.slice(2)); } else { setup.mode = 'story'; setup.storyId = progressKey; } go('coach'); },
  'go-coach': () => { setups.coach.step = 'pick'; go('coach'); },
  guide: (b) => { const id = b.dataset.id; Guides.toggle(id); if (Guides.about(id).flow) { VIEWS[id](); window.scrollTo(0, 0); return ($('#guide .btn') || $('.step-h') || $('#flipBtn')).focus({ preventScroll: true }); } $('#guide').innerHTML = Guides.inner(id); $('#guide [data-act=guide]').focus({ preventScroll: true }); },
  'go-stories': () => go('stories'), 'go-progress': () => go('progress'), 'go-resume': () => go('resume'),
  'home-add': () => { go('stories'); openEditor(); },
  'pick-q': (b) => { const setup = cur(); setup.at = scrollY; if (setup.focus) setup.focus = []; setup.mode = 'question'; setup.q = questionPool()[+b.dataset.i]; setup.step = 'ready'; renderCoach(); window.scrollTo(0, 0); },
  'pick-story': (b) => { const setup = cur(); if (setup.focus) setup.focus = []; setup.at = scrollY; setup.mode = 'story'; setup.storyId = b.dataset.id; cur().step = 'ready'; renderCoach(); window.scrollTo(0, 0); },
  'to-ready': () => { cur().step = 'ready'; renderCoach(); window.scrollTo(0, 0); },
  'to-pick': () => { const setup = cur(); setup.step = 'pick'; renderCoach(); window.scrollTo(0, setup.at || 0); setup.at = 0; },
  'resume-file': () => $('#resumeFile').click(),
  'resume-text': saveResumeText, 'resume-copy': copyResume, 'resume-paste': addPasted,
  'practice-q': (b) => { const q = db.questions.find((x) => x.id === b.dataset.id); Object.assign(setups.coach, { mode: 'question', q: asQuestion(q), step: 'ready', cat: '' }); go('coach'); },
  'drop-q': (b) => { db.questions = db.questions.filter((x) => x.id !== b.dataset.id); save(); const y = scrollY, open = openGroups(); renderResume(open); scrollTo(0, y); },
  async 'drop-resume'() {
    if (!(await ask({ title: 'Remove your resume?', body: 'This removes the resume text and the questions made from it. Questions you pasted and all your attempts stay.', ok: 'Remove resume' }))) return;
    db.resume = null; db.questions = db.questions.filter((q) => q.source !== 'resume');
    if (save()) toast('Resume removed'); renderResume();
  },
  async 'drop-claude'() {
    if (!(await ask({ title: 'Remove all pasted questions?', body: 'Your attempts stay in Progress.', ok: 'Remove questions' }))) return;
    db.questions = db.questions.filter((q) => q.source !== 'claude'); save(); renderResume();
  },
  ...Firms.actions, ...Name.actions, ...Meet.actions, ...Share.actions, ...Creator.actions, ...Words.actions, ...Start.actions, 'go-ceo': () => { setups.ceo.step = 'pick'; go('ceo'); }, 'go-meet': () => go('meet'), 'go-companies': () => go('companies'),
  ...Deck.actions, 'go-cards': () => go('cards'),
  waves() { const off = document.body.classList.toggle('still'); try { localStorage.setItem('speaker-coach-still', off ? '1' : ''); } catch { /* only a preference */ } waveLabel(); },
  export: exportData,
  import: () => $('#importFile').click(),
  'load-samples'() { if (merge(sampleData())) { progressKey = RANDOM; go('progress'); toast('Sample attempts loaded. Remove them any time from the More menu.', 5000); } },
  'clear-samples'() {
    db.attempts = db.attempts.filter((a) => !a.sample);
    if (save()) toast('Sample attempts removed'); route();
  },
};
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]');
  if (!e.target.closest('#menu') || b) $('#menu').open = false;
  if (b && !b.disabled) actions[b.dataset.act](b);
});
// Drop a resume onto the upload box. Elsewhere, a dropped file must not replace the page.
const dropBox = (e) => e.target.closest?.('#drop');
document.addEventListener('dragover', (e) => { if (!e.dataTransfer?.types.includes('Files')) return; e.preventDefault(); $('#drop')?.classList.toggle('over', !!dropBox(e)); });
document.addEventListener('drop', (e) => { if (!e.dataTransfer?.files.length) return; e.preventDefault(); $('#drop')?.classList.remove('over'); if (dropBox(e)) readResume(e.dataTransfer.files[0]); });
document.addEventListener('input', (e) => {
  if (e.target.id === 'q') { filter.q = e.target.value; renderCards(); }
  if (e.target.closest('#editor')) { updateEditorLength(); if (e.target.name === 'title') $('#titleErr').hidden = true; }
});
document.addEventListener('change', (e) => {
  const { id, value } = e.target;
  if (e.target.name === 'check') setups.ceo.ticked[e.target.checked ? 'add' : 'delete'](value);
  if (id === 'addAnswer' && value) {
    const t = $('#editor [name=answers]'), lines = t.value.split('\n').map((x) => x.trim()).filter(Boolean);
    if (!lines.includes(value)) t.value = [...lines, value].join('\n');
    e.target.value = '';
  }
  if (id === 'resumeFile' && e.target.files[0]) { readResume(e.target.files[0]); e.target.value = ''; }
  if (id === 'resumeRole' && db.resume) { db.resume.role = value.trim(); save(); }
  if (id === 'pickWait') cur().wait = +value;
  if (id === 'pickProgress') { progressKey = value; renderProgress(); }
  if (id === 'importFile' && e.target.files[0]) { importData(e.target.files[0]); e.target.value = ''; }
});
$('#editor').addEventListener('submit', (e) => { e.preventDefault(); submitEditor(); });
$('#editor').addEventListener('cancel', (e) => { e.preventDefault(); closeEditor(); });
// Choosing Coach or CEO Mode in the menu always starts at step 1.
for (const bar of [$('#nav'), $('#tabs')]) bar.addEventListener('click', (e) => {
  const s = setups[e.target.hash?.slice(1)];
  if (s && !session) { s.step = 'pick'; if (e.target.hash === location.hash) route(); }
});
// Going back, or opening another part of Coach or CEO Mode, leaves the “Get ready” step. A button that sets the step uses go().
window.addEventListener('hashchange', () => { const s = setups[view]; if (s && !going && !session && location.hash.slice(1).split('/')[0] === view) { s.step = 'pick'; s.all = false; } going = false; route(); });
window.addEventListener('keydown', (e) => { if (view === 'cards' && !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && !$('dialog[open]') && !$('#menu[open]')) Deck.key(e); });
window.addEventListener('scroll', () => { if (view === 'companies' && $('#firms') && !Firms.isOpen()) firmScroll = scrollY; }, { passive: true });
window.addEventListener('storage', (e) => { if (e.key === 'speaker-coach-companies') { Firms.load(); if (view === 'companies') Firms.refresh(); } });
window.addEventListener('storage', (e) => { if (e.key === 'speaker-coach-words') Words.load(); });
window.addEventListener('storage', (e) => { if (e.key === 'speaker-coach-name') { Name.load(); if (!session) Name.refresh(); } });
window.addEventListener('storage', (e) => { if (e.key === 'speaker-coach-meet') { Meet.load(); if (view === 'meet') Meet.refresh(); } });
window.addEventListener('storage', (e) => { if (e.key === 'speaker-coach-cards') { Deck.load(); if (view === 'cards') Deck.refresh(); } });
window.addEventListener('storage', (e) => { if (e.key === KEY) { load(); if (!session && !$('dialog[open]') && !$('#fixText') && !$('#typedAnswer') && !$('#pasteQs')?.value) route(); } });
window.addEventListener('beforeunload', (e) => { if (session || ($('#editor').open && editorState() !== editorStart)) e.preventDefault(); });
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => $('#c1') && drawCharts(seriesFor(progressKey).map((a) => ({ a, m: metrics(a), g: gradeOf(a) }))), 120);
});

const waveLabel = () => { $('#waveBtn').textContent = document.body.classList.contains('still') ? 'Turn on movement' : 'Turn off movement'; };
try { document.body.classList.toggle('still', localStorage.getItem('speaker-coach-still') === '1'); } catch { /* default: on */ }
waveLabel();
$('#fileNotice').hidden = location.protocol !== 'file:';
load();
route();
Name.start();
Start.begin();
