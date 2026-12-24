/* The visitor's first name: asked once, kept only in this browser, and used to greet them. */
const Name = (() => {
  const KEY = 'speaker-coach-name', MAX = 30;
  // Words we do not accept, written in ROT13 so the file is not full of swear words.
  // INSIDE is refused anywhere in a name. WHOLE is refused only as a full word, so real names such as Harshit, Cassidy, Dickson and Hancock are fine.
  const INSIDE = 'shpx cuhpx shxx shxh shxre shxvat shxbss zbgures fuvgurnq ohyyfuvg fuvggl phag avttre avttn snttbg ovgpu ovngpu juber chffl chffvrf qvyqb oybjwbo unaqwbo nffubyr nefrubyr ohggubyr qhzonff wnpxnff qvpxurnq pbpxfhpx wrexbss phzfubg uvgyre intvan crqbcuvy cnrqbcuvy znfgheong rwnphyng betnfz ergneq grfgvpyr fpebghz pyvgbe ahgfnpx onyyfnpx zbryrfgre oraqbire uhtuwnff uhtuwnahf zvxrbkybat qrrmahgf wnpxzrubss qvkvrabezbhf fhpxzl rngzl';
  const WHOLE = 'fuvg fuvgf nff nffrf nefr qvpx qvpxf pbpx pbpxf phz gvg gvgf gvggl gvggvrf obbo obbof obbovrf cravf frk frkl cbea cbeab cbeauho nany nahf wvmm jnax jnaxre gjng onfgneq fyhg fyhgf fyhggl encr encvfg zbyrfgre ubr ubrf xxx anmv xvxr puvax tbbx fcvp genaal snt sntf crqb ahqr ahqrf ubeal cbbc cbbcl sneg cvff penc qnza fhpx fhpxf fhpxre zvys betl gubg pyvg xhag fgsh jgs xlf vqvbg fghcvq';
  const rot = (s) => s.replace(/[a-z]/g, (c) => String.fromCharCode((c.charCodeAt(0) - 84) % 26 + 97));
  // Each letter may be stretched, so "heeeello" matches "hello".
  const loose = (list) => rot(list).split(' ').map((w) => w.replace(/(.)\1*/g, (run, c) => `${c}{${run.length},}`)).join('|');
  const inside = new RegExp(loose(INSIDE)), whole = new RegExp(`^(?:${loose(WHOLE)})$`);
  function rude(name) {
    const words = name.normalize('NFKD').toLowerCase().replace(/\p{M}/gu, '').split(/[^\p{L}]+/u).filter(Boolean), joined = words.join('');
    return inside.test(joined) || whole.test(joined) || words.some((w) => whole.test(w));
  }
  /* Returns { name } when it is fine, or { problem } with what to tell the person. */
  function check(raw) {
    const name = String(raw).normalize('NFC').replace(/\s+/g, ' ').trim();
    if (!name) return { problem: 'Type your first name, or press Skip.' };
    if (rude(name)) return { problem: 'Let’s keep it friendly. Please try a different name.' };
    if (!/^\p{L}[\p{L}\p{M} .'’-]*$/u.test(name)) return { problem: 'Please use letters only.' };
    if ([...name].length > MAX) return { problem: `Please keep it to ${MAX} letters or fewer.` };
    return { name: name === name.toLowerCase() ? name.replace(/(^|[ -])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()) : name };
  }

  let name = null; // null: never asked. '': skipped.
  function load() { try { const s = localStorage.getItem(KEY); name = s === null ? null : check(s).name || ''; } catch { name = null; } }
  function keep(n) { name = n; try { localStorage.setItem(KEY, n); } catch { /* used until the page closes */ } }
  const get = () => name || '';
  function refresh() {
    if (view === 'home') renderHome(); else if ($('#guide')) $('#guide').innerHTML = Guides.inner(view);
  }
  function open() {
    const d = $('#nameBox'), first = name === null;
    d.innerHTML = `<form method="dialog" novalidate><div class="name-top">${Guides.face('coach')}<h2 id="nmTitle">${first ? 'Hi there! What’s your name?' : 'What should we call you?'}</h2></div>
      <div class="name-in"><label for="nameIn">Your first name</label><input id="nameIn" maxlength="60" autocomplete="given-name" autocapitalize="words" spellcheck="false" value="${esc(get())}" aria-describedby="nameMsg nameWhy">
        <p id="nameMsg" class="name-bad" role="alert"></p><p id="nameWhy">We only use it to say hi. It stays in this browser, so no email and no account.</p>
        <div class="row"><button class="btn primary big">${first ? 'Let’s go' : 'Save'}</button><button class="btn quiet" type="button" data-act="name-skip">${first ? 'Skip for now' : get() ? 'Remove my name' : 'Cancel'}</button></div></div></form>`;
    d.showModal(); $('#nameIn').select();
  }
  function submit() {
    const r = check($('#nameIn').value);
    if (r.problem) { $('#nameMsg').textContent = r.problem; $('#nameIn').setAttribute('aria-invalid', 'true'); $('#nameIn').focus(); return; }
    keep(r.name); $('#nameBox').close(); refresh(); toast(`Nice to meet you, ${r.name}!`);
  }
  function start() {
    const d = $('#nameBox');
    d.addEventListener('submit', (e) => { e.preventDefault(); submit(); });
    d.addEventListener('cancel', () => { if (name === null) keep(''); }); // the Escape key counts as Skip
  }
  load();
  return { get, check, load, refresh, start, keep, open, asked: () => name !== null, actions: { 'name-edit': open, 'name-skip': () => { keep(''); $('#nameBox').close(); refresh(); } } };
})();
