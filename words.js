/* Sharper transcripts. The browser turns speech into text; this helps it with names and learns from corrections.
   Everything here is kept only in this browser. */
const Words = (() => {
  const KEY = 'speaker-coach-words', MAX = 60, LONG = 60;
  let mine = [], fixes = []; // mine: ['Plante Moran'], fixes: [{ from: 'delight', to: 'Deloitte' }]
  const tidy = (s) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, LONG);
  const same = (a, b) => a.toLowerCase() === b.toLowerCase();
  const strip = (s) => tidy(s).replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}+#%]+$/gu, '');
  function load() {
    mine = []; fixes = [];
    try {
      const d = JSON.parse(localStorage.getItem(KEY)) || {};
      if (Array.isArray(d.mine)) mine = d.mine.map(tidy).filter(Boolean).slice(0, MAX);
      if (Array.isArray(d.fixes)) fixes = d.fixes.map((f) => ({ from: strip(f?.from), to: tidy(f?.to) })).filter((f) => f.from && f.to).slice(-MAX);
    } catch { /* start empty */ }
  }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify({ mine, fixes })); } catch { toast('This browser could not save your words.'); } };

  /* Whole words only, any capital letters, any spacing. */
  const finder = (from) => new RegExp(`(?<![\\p{L}\\p{N}])${from.split(/\s+/).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/['’]/g, "['’]")).join('\\s+')}(?![\\p{L}\\p{N}])`, 'giu');
  const heard = (text) => fixes.reduce((t, f) => t.replace(finder(f.from), () => f.to), text);

  /* Names worth listening for: your own words, and names in the question and story being practiced. */
  const NAME = /(?:\p{Lu}(?:[\p{L}\p{N}&’'-]|\.(?=\p{L}))*)(?:\s+(?:&\s+)?\p{Lu}(?:[\p{L}\p{N}&’'-]|\.(?=\p{L}))*)*/gu;
  function names(text) {
    const out = [];
    for (const m of String(text || '').matchAll(NAME)) {
      let n = strip(m[0].replace(/[’']s$/, ''));
      const first = !m.index || /[.!?:\n“"]\s*$/.test(text.slice(0, m.index));
      if (first) { const [w, ...rest] = n.split(' '); if (!/^(\p{Lu}{2,}|\p{L}+\p{Lu}\p{L}*)$/u.test(w)) n = rest.join(' '); } // the first word has a capital anyway
      if (n.replace(/[^\p{L}]/gu, '').length > 2) out.push(n);
    }
    return out;
  }
  const uniq = (list) => list.filter((x, i) => list.findIndex((y) => same(x, y)) === i);
  const listFor = (...texts) => uniq([...mine, ...fixes.map((f) => f.to), ...texts.flatMap(names)]);

  /* The browser may offer several readings of the same words. Take a later one only if it has more of your names. */
  function pick(result, list) {
    const n = Math.min(result.length || 1, 5); let best = result[0].transcript, top = -1;
    for (let i = 0; i < n; i++) {
      const t = result[i].transcript, hits = list.filter((w) => finder(w).test(t)).length;
      if (hits > top) { best = t; top = hits; }
    }
    return best;
  }

  /* A rough "sounds like": keep the first sound and the consonants, with similar letters treated as one. */
  const sound = (s) => {
    const t = s.toLowerCase().normalize('NFKD').replace(/[^a-z]/g, '').replace(/ph/g, 'f').replace(/gh(?=t|$)/g, '').replace(/^kn/, 'n').replace(/^wr/, 'r').replace(/ck|q|c(?![eiyh])/g, 'k').replace(/c(?=[eiy])|z/g, 's').replace(/x/g, 'ks').replace(/v/g, 'f').replace(/d/g, 't').replace(/b/g, 'p').replace(/g/g, 'k').replace(/j/g, 'k');
    return (/^[aeiouy]/.test(t) ? 'a' : '') + t.replace(/[aeiouywh]/g, '').replace(/(.)\1+/g, '$1');
  };
  /* Offers only. Nothing is changed until the person says so. */
  function suggest(text, list) {
    const toks = [...text.matchAll(/[\p{L}\p{N}][\p{L}\p{N}'’&-]*/gu)], out = [];
    for (const name of list) {
      const key = sound(name); if (key.length < 3 || finder(name).test(text)) continue;
      const size = name.split(' ').length;
      for (let i = 0; i < toks.length && out.length < 4; i++) {
        const hit = [size, size + 1, size - 1].find((n) => n > 0 && i + n <= toks.length && (() => {
          const from = text.slice(toks[i].index, toks[i + n - 1].index + toks[i + n - 1][0].length);
          return !/[\n.!?]/.test(from) && sound(from) === key;
        })());
        if (!hit) continue;
        const last = toks[i + hit - 1], from = text.slice(toks[i].index, last.index + last[0].length);
        if (!out.some((o) => same(o.from, from))) out.push({ from, to: name });
        break;
      }
    }
    return out;
  }

  /* Change words in a finished attempt. Pauses and "do not count this" marks move with the text. */
  function change(a, from, to) {
    const old = a.transcript, hits = [...old.matchAll(finder(from))]; if (!hits.length) return 0;
    let text = '', at = 0; const moves = [];
    for (const m of hits) {
      moves.push({ start: m.index, end: m.index + m[0].length, by: to.length - m[0].length, word: A.countWords(old.slice(0, m.index)), was: A.countWords(m[0]), now: A.countWords(to) });
      text += old.slice(at, m.index) + to; at = m.index + m[0].length;
    }
    a.transcript = text + old.slice(at);
    a.ignored = (a.ignored || []).filter((s) => !moves.some((m) => s >= m.start && s < m.end)).map((s) => s + moves.reduce((n, m) => n + (m.end <= s ? m.by : 0), 0));
    if (a.pauses) a.pauses = a.pauses.map((p) => ({ ...p, word: p.word + moves.reduce((n, m) => n + (m.word + m.was <= p.word ? m.now - m.was : m.word < p.word ? Math.min(0, m.word + m.now - p.word) : 0), 0) }));
    return hits.length;
  }
  function learn(from, to) { fixes = [...fixes.filter((f) => !same(f.from, from)), { from, to }].slice(-MAX); keep(); }

  /* How well the microphone hears you. Levels are loudness from 0 to 1. */
  function mic(room, talk, raw = false) {
    if (talk.length < 50) return '';
    const at = (l, p) => [...l].sort((x, y) => x - y)[Math.floor((l.length - 1) * p)], voice = at(talk, 0.9), noise = room.length ? at(room, 0.5) : 0;
    if (voice < (raw ? 0.006 : 0.012)) return 'You are hard to hear. Move closer to the microphone or speak up, so your words come out right.';
    if (noise > 0.02 && voice < noise * 3) return 'There is a lot of background noise. A quieter room or earbuds with a microphone will give you a better transcript.';
    return '';
  }

  /* ----- On the page ----- */
  const contextOf = (a) => { const s = a.storyId && storyById(a.storyId); return listFor(a.question, s ? `${s.title}\n${s.situation}\n${s.action}\n${s.result}` : ''); };
  /* Shown with the score, because the words themselves are in another part of the scorecard. */
  const hint = (a) => (suggest(a.transcript, contextOf(a)).length ? '<div class="word-hint"><p>Some of your words may have been written down wrong, and that can change your score.</p><button class="btn" data-act="score-part" data-part="said">Check my words</button></div>' : '');
  function fixer(a, note = '') {
    const ideas = suggest(a.transcript, contextOf(a));
    return `<section class="fixer"><h3>Did it get a word wrong?</h3>${note ? `<p class="fixer-mic">${esc(note)}</p>` : ''}
      ${ideas.length ? `<ul>${ideas.map((o) => `<li><span>It wrote <b>${esc(o.from)}</b>. Did you say <b>${esc(o.to)}</b>?</span><button class="btn" data-act="word-idea" data-from="${esc(o.from)}" data-to="${esc(o.to)}">Yes, always fix it</button></li>`).join('')}</ul>` : ''}
      <p>Select the wrong word in the transcript, or type it here. Your scores update right away.</p>
      <form id="fixForm" autocomplete="off"><label><span>It wrote</span><input id="fixFrom" maxlength="${LONG}" spellcheck="false" placeholder="delight"></label><label><span>I said</span><input id="fixTo" maxlength="${LONG}" spellcheck="false" placeholder="Deloitte"></label><button class="btn primary">Fix it</button>
        <label class="fixer-always"><input type="checkbox" id="fixAlways"> Fix this every time I record</label></form></section>`;
  }
  const chips = () => `${mine.length ? `<ul class="wordlist" aria-label="My words">${mine.map((w, i) => `<li>${esc(w)}<button data-act="word-drop" data-i="${i}" aria-label="Remove ${esc(w)}">×</button></li>`).join('')}</ul>` : ''}
    ${fixes.length ? `<p>Fixed every time:</p><ul class="wordlist" aria-label="Fixed every time">${fixes.map((f, i) => `<li>${esc(f.from)} → ${esc(f.to)}<button data-act="word-unfix" data-i="${i}" aria-label="Stop changing ${esc(f.from)} to ${esc(f.to)}">×</button></li>`).join('')}</ul>` : ''}`;
  const setup = () => `<details class="mywords"><summary>Get a sharper transcript</summary>
      <ul><li><b>Get close to the microphone.</b> Earbuds with a microphone work well.</li><li><b>Pick a quiet room</b> and turn off music, TV and fans.</li><li><b>Finish your words</b> and leave a small gap between names.</li></ul>
      <form id="wordForm" autocomplete="off"><label for="wordIn">Add names it may not know: people, companies, schools or tools. We will watch for them.</label><div class="row"><input id="wordIn" maxlength="200" spellcheck="false" placeholder="Plante Moran, QuickBooks"><button class="btn">Add</button></div></form><div id="wordChips">${chips()}</div></details>`;
  const repaint = () => { const el = $('#wordChips'); if (el) el.innerHTML = chips(); };
  function apply(from, to, always) {
    const a = db.attempts.find((x) => x.id === current); if (!a) return;
    const n = change(a, from, to);
    if (!n) { toast(`“${from}” is not in this transcript. Check the spelling.`); $('#fixFrom')?.focus(); return; }
    save(); if (always) learn(from, to);
    const y = scrollY; renderScorecard(current); scrollTo(0, y); $('#fixFrom')?.focus({ preventScroll: true });
    toast(`Changed “${from}” to “${to}”${n > 1 ? ` in ${n} places` : ''}.${always ? ' I will fix it next time too.' : ''}`);
  }
  document.addEventListener('submit', (e) => {
    if (e.target.id === 'fixForm') {
      e.preventDefault();
      const from = strip($('#fixFrom').value), to = tidy($('#fixTo').value);
      if (!from || !A.countWords(to)) { toast(from ? 'Type what you really said.' : 'Type the word it got wrong.'); $(from ? '#fixTo' : '#fixFrom').focus(); return; }
      apply(from, to, $('#fixAlways').checked);
    } else if (e.target.id === 'wordForm') {
      e.preventDefault();
      const add = $('#wordIn').value.split(/[,;\n]/).map(strip).filter(Boolean); if (!add.length) return;
      const all = uniq([...mine, ...add]); mine = all.slice(0, MAX); keep(); repaint(); $('#wordIn').value = ''; $('#wordIn').focus();
      if (all.length > MAX) toast(`You can keep up to ${MAX} words. Remove some to add more.`);
    }
  });
  document.addEventListener('selectionchange', () => {
    const box = $('#fixFrom'), sel = getSelection(); if (!box || !sel.rangeCount || sel.isCollapsed) return;
    const at = sel.getRangeAt(0).commonAncestorContainer, el = at.nodeType === 1 ? at : at.parentElement;
    if (!el?.closest('.transcript, .chunk p')) return;
    const t = strip(sel.toString()); if (t && t.split(' ').length <= 8) box.value = t;
  });
  load();
  return { load, heard, names, listFor, pick, suggest, change, mic, fixer, hint, setup, actions: {
    'word-idea': (b) => apply(b.dataset.from, b.dataset.to, true),
    'word-drop': (b) => { mine.splice(+b.dataset.i, 1); keep(); repaint(); },
    'word-unfix': (b) => { fixes.splice(+b.dataset.i, 1); keep(); repaint(); },
  } };
})();
