/* The first visit: one idea per screen, with Continue, Back and Skip. People who already use the app do not see it. */
const Start = (() => {
  const KEY = 'speaker-coach-start'; // 'open' while someone is in the middle of it, 'done' after that
  const PATHS = {
    coach: { pick: 'Practice my answers', small: 'Say them out loud and see what to fix', head: 'Start with one answer.', ask: 'Tell me about yourself.',
      text: 'Take a breath, press record and talk like you would to a friend. Aim for under 90 seconds.', go: 'Try it now',
      note: 'Recording works best in Google Chrome or Microsoft Edge, on a computer. The browser sends your voice to its own speech service (Google or Microsoft) to write down your words.' },
    meet: { pick: 'Get interviews', small: 'Meet people and write to them', head: 'Send one message today.',
      text: 'The best chances often come from people, not job posts. Tell us what you have in common with someone, and we will help you write to them.', go: 'Write a message' },
    companies: { pick: 'Learn about companies', get small() { return `${firmsPlus()} to choose from`; }, head: 'Find one place you like.',
      text: 'Tell us what you enjoy, and we will show you companies that may fit. Then open one and read about it.', go: 'Find my companies' },
  };
  let step = 0, path = 'coach';
  const read = () => { try { return localStorage.getItem(KEY); } catch { return 'done'; } };
  const keep = (v) => { try { localStorage.setItem(KEY, v); } catch { /* shown again next time */ } };
  const LAST = 3;
  const screens = [
    () => `<img src="logo.svg?v=32" alt="" width="220" height="220"><h2 tabindex="-1">Say it out loud here first.</h2><p class="st-lead">This is a free place to practice for your interview before the real one.</p>
      <button class="btn pop st-go" data-act="start-next">Continue</button>`,
    () => `${Guides.face('stories')}<h2 tabindex="-1">What’s your name?</h2>
      <form id="startName" novalidate><label for="nameIn">Your first name</label><input id="nameIn" maxlength="60" autocomplete="given-name" autocapitalize="words" spellcheck="false" value="${esc(Name.get())}" aria-describedby="nameMsg nameWhy">
        <p id="nameMsg" class="name-bad" role="alert"></p><p id="nameWhy">We only use it to say hi. It stays in this browser, so no email and no account.</p>
        <button class="btn pop st-go">Continue</button></form>`,
    () => `<h2 tabindex="-1">${Name.get() ? `Hi ${esc(Name.get())}! ` : ''}What do you need help with?</h2>
      <div class="st-picks">${Object.entries(PATHS).map(([k, p]) => `<button data-act="start-pick" data-val="${k}">${Guides.face(k)}<b>${p.pick}</b><span>${p.small}</span></button>`).join('')}</div>`,
    () => { const p = PATHS[path]; return `${Guides.face(path)}<h2 tabindex="-1">${p.head}</h2>${p.ask ? `<p class="st-ask">“${p.ask}”</p>` : ''}<p class="st-lead">${p.text}</p>
      <button class="btn pop st-go" data-act="start-go">${p.go}</button>${p.note ? `<p class="st-note">${p.note}</p>` : ''}`; },
  ];
  function draw(focus = true) {
    const d = $('#start');
    d.innerHTML = `<div class="st-top"><p class="st-dots" role="img" aria-label="Step ${step + 1} of ${LAST + 1}">${screens.map((x, i) => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</p><button class="btn st-skip" data-act="start-skip">Skip</button></div>
      <div class="st-in">${screens[step]()}</div>
      <div class="st-foot">${step ? '<button class="btn" data-act="start-back">Back</button>' : ''}</div>`;
    d.scrollTop = 0;
    if (focus) $('#start h2').focus({ preventScroll: true });
  }
  function open() { step = 0; keep('open'); const d = $('#start'); draw(false); if (!d.open) d.showModal(); $('#start h2').focus({ preventScroll: true }); }
  function close() { keep('done'); if (!Name.asked()) Name.keep(''); $('#start').close(); if (view === 'home') renderHome(); }
  function submit(e) {
    e.preventDefault();
    const typed = $('#nameIn').value, r = typed.trim() ? Name.check(typed) : { name: '' }; // an empty box is fine
    if (r.problem) { $('#nameMsg').textContent = r.problem; $('#nameIn').setAttribute('aria-invalid', 'true'); $('#nameIn').focus(); return; }
    Name.keep(r.name); step = 2; draw();
  }
  return {
    /* Called once when the page loads. A shared link to one page opens that page, not this. */
    begin() {
      const d = $('#start');
      d.addEventListener('submit', submit);
      d.addEventListener('cancel', (e) => { e.preventDefault(); close(); }); // the Escape key counts as Skip
      const fresh = !db.stories.length && !db.attempts.length && !db.resume;
      if (view === 'home' && (read() === 'open' || (read() === null && !Name.asked() && fresh))) open();
      else if (!Name.asked() && !fresh) Name.open();
    },
    actions: {
      'start-open': open, 'start-skip': close,
      'start-next': () => { step = Math.min(LAST, step + 1); draw(); },
      'start-back': () => { step = Math.max(0, step - 1); draw(); },
      'start-pick': (b) => { path = b.dataset.val; step = LAST; draw(); },
      'start-go': () => {
        close();
        if (path === 'coach') { Object.assign(setups.coach, { mode: 'question', q: { tag: '', text: PATHS.coach.ask }, step: 'ready', cat: '' }); return go('coach'); }
        Guides.hide(path); // they have just read what the page is for
        go(path === 'meet' ? 'meet/write' : 'companies');
      },
    },
  };
})();
