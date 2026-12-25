/* CEO Mode analysis: pure functions, no DOM. All scores are rule-based estimates.
   Tune phrase lists and thresholds here. */
(function (root) {
  'use strict';
  const A = root.Analysis || require('./analysis.js');

  const PAUSE = { min: 0.5, good: 2, dead: 3 };  // seconds
  const CHUNK = { min: 8, max: 20 };             // words

  /* ---------- Pauses ---------- */
  /* levels: [[seconds, rms], ...] sampled from the microphone. The silence threshold adapts to
     the room and the speaker. Silence before the first word and after the last is ignored.
     Returns null when the microphone gave no usable signal. */
  function detectPauses(levels) {
    if (levels.length < 10) return null;
    const pts = levels.map(([t, v]) => [t, 20 * Math.log10(Math.max(v, 1e-5))]);
    const sorted = pts.map((p) => p[1]).sort((a, b) => a - b);
    const pct = (q) => sorted[Math.floor(q * (sorted.length - 1))];
    const floor = Math.max(-60, pct(0.05)), speech = pct(0.95);
    if (speech < -50) return null;
    const limit = speech - floor < 10 ? -Infinity : floor + 0.4 * (speech - floor);
    // Join samples into runs, then drop clicks too short to be a word.
    let runs = [];
    pts.forEach(([t, db], i) => {
      const loud = db >= limit, last = runs[runs.length - 1];
      const gap = i ? t - pts[i - 1][0] : 0;
      if (gap > 0.4) runs.push({ loud: true, start: pts[i - 1][0], end: t }); // sampling stalled: not evidence of silence
      const tail = runs[runs.length - 1];
      if (tail && tail.loud === loud) tail.end = t;
      else { if (last && gap <= 0.4) last.end = t; runs.push({ loud, start: t, end: t }); }
    });
    runs = runs.filter((r) => !r.loud || r.end - r.start >= 0.12).reduce((out, r) => {
      const last = out[out.length - 1];
      if (last && last.loud === r.loud) last.end = r.end; else out.push({ ...r });
      return out;
    }, []);
    const loud = runs.filter((r) => r.loud);
    if (!loud.length) return null;
    const speechStart = loud[0].start, speechEnd = loud[loud.length - 1].end;
    const pauses = runs.filter((r) => !r.loud && r.start >= speechStart && r.end <= speechEnd && r.end - r.start >= PAUSE.min)
      .map((r) => ({ start: r.start, end: r.end }));
    return { pauses, speechStart, speechEnd };
  }

  /* The browser gives no word timings, so a pause is placed by how many words had been
     recognised when it ended, checked against how much speech came before it, then moved to a
     nearby break in the transcript. Positions are approximate. */
  function placePauses(found, wordLog, transcript) {
    if (!found) return null;
    const total = A.countWords(transcript);
    const breaks = []; let n = 0;
    for (const line of transcript.split('\n').slice(0, -1)) breaks.push(n += A.countWords(line));
    const voiced = found.speechEnd - found.speechStart - found.pauses.reduce((s, p) => s + p.end - p.start, 0);
    let silent = 0, floor = 0;
    return found.pauses.map((p) => {
      const byTime = (total * (p.start - found.speechStart - silent)) / Math.max(voiced, 0.1);
      silent += p.end - p.start;
      let heard = 0;
      for (const [t, count] of wordLog) if (t <= p.end + 0.15) heard = count;
      let word = heard && Math.abs(heard - byTime) <= 4 + total * 0.2 ? heard : byTime;
      const near = breaks.filter((b) => Math.abs(b - word) <= 3).sort((a, b) => Math.abs(a - word) - Math.abs(b - word))[0];
      word = Math.round(near ?? word);
      floor = Math.max(floor, Math.min(Math.max(word, 1), Math.max(1, total - 1)));
      return { word: floor, sec: Math.round((p.end - p.start) * 10) / 10 };
    });
  }

  const wordSpans = (text) => [...text.matchAll(/[\p{L}\p{N}]+(?:['’.,-][\p{L}\p{N}]+)*/gu)].map((m) => [m.index, m.index + m[0].length]);

  /* Text with [1.2s] markers <-> transcript + pauses, so pauses can be moved by hand. */
  const MARK = /\s*\[\s*(\d+(?:\.\d+)?)\s*s\s*\]/gi;
  function toMarked(text, pauses) {
    const spans = wordSpans(text); let out = '', at = 0;
    for (const p of pauses || []) {
      const cut = cutAfter(text, spans, p.word);
      out += text.slice(at, cut) + ` [${p.sec}s]`; at = cut;
    }
    return out + text.slice(at);
  }
  function fromMarked(marked) {
    const pauses = []; let text = '', at = 0;
    for (const m of marked.matchAll(MARK)) {
      text += marked.slice(at, m.index); at = m.index + m[0].length;
      if (+m[1] >= PAUSE.min) pauses.push({ word: A.countWords(text), sec: +m[1] });
    }
    text = (text + marked.slice(at)).trim();
    return { transcript: text, pauses };
  }
  function cutAfter(text, spans, word) {
    if (word <= 0 || !spans.length) return 0;
    let i = spans[Math.min(word, spans.length) - 1][1];
    while (i < text.length && !/\s/.test(text[i])) i++; // keep trailing "." or "%" with its word
    return i;
  }
  const pauseKind = (sec) => (sec <= PAUSE.good ? 'good' : sec > PAUSE.dead ? 'dead' : 'long');

  function chunkUp(text, pauses, marks) {
    const spans = wordSpans(text);
    const cuts = pauses.map((p) => {
      let at = cutAfter(text, spans, p.word);
      const inside = marks.find((m) => m.start < at && m.end > at);
      if (inside) at = inside.end;
      return { at, sec: p.sec, kind: pauseKind(p.sec) };
    });
    const items = []; let from = 0;
    const add = (to) => {
      const words = A.countWords(text.slice(from, to));
      if (words) items.push({ type: 'chunk', start: from, end: to, words, size: words < CHUNK.min ? 'short' : words > CHUNK.max ? 'long' : 'ideal' });
      from = Math.max(from, to);
    };
    for (const c of cuts) { add(c.at); items.push({ type: 'pause', sec: c.sec, kind: c.kind }); }
    add(text.length);
    return items;
  }

  /* "Um" and "uh" always stand in for a pause; other fillers count when they sit beside one. */
  function filledPauses(text, pauses, marks) {
    const spans = wordSpans(text);
    return marks.filter((m) => {
      if (m.type !== 'filler' || m.ignored) return false;
      if (m.label === 'um' || m.label === 'uh') return true;
      const first = spans.findIndex((s) => s[1] > m.start), last = spans.filter((s) => s[0] < m.end).length;
      return pauses.some((p) => p.word >= first - 1 && p.word <= last + 1);
    });
  }

  /* ---------- Phrases ---------- */
  const NUM = "(?:\\d[\\d,.]*|a|an|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|sixty|ninety|hundred|a few|several|half an?)";
  const rx = (...parts) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${parts.join('|')})(?![\\p{L}\\p{N}])`, 'giu');
  const PEOPLE = '(?:teams?|everyone|everybody|them|people|group|leaders?|leadership|stakeholders?|sales|engineering|marketing|finance|operations|product|sides|departments?|managers?)';

  const LINKING = rx('in support of', 'so that', 'which means', 'meaning that', 'to achieve', 'in order to', 'as a result', 'because of (?:that|this)', 'that is why', "that['’]s why", 'therefore', 'which (?:led|leads) to', 'which (?:allows|allowed|lets|let) ', 'this (?:means|allows|supports)');
  const MONEY = new RegExp(`[$€£]\\s?\\d[\\d,.]*(?:\\s?(?:k|m|bn|thousand|million|billion)\\b)?|\\b\\d[\\d,.]*\\s?%|\\b(?:[\\p{L}]+|\\d[\\d,.]*)\\s+(?:percent|dollars|euros|pounds)\\b|\\b${NUM}\\s+(?:hundred\\s+)?(?:thousand|million|billion)\\b`, 'giu');
  const TIME = rx(`${NUM.replace('|a|an|one', '|one')}[\\s-]+(?:business |working |full |more |fewer |extra )?(?:minutes?|hours?|days?|weeks?|months?|quarters?|years?)`, 'half the time');
  const CUSTOMERS = rx('clients?', 'customers?');
  const TRADEOFF = rx('instead of', 'rather than', "(?:we|i) (?:decided|chose) not to", "(?:we|i)(?: are|['’]re| am|['’]m) not (?:going to|doing)", 'trade[ -]?offs?', '(?:saying|said|say) no to', 'at the expense of', 'give up', 'gave up', 'deprioriti[sz]\\w*');
  const SITUATION = rx('the (?:situation|problem|challenge|issue|context)', 'was struggling', 'were struggling', 'struggl\\w+', 'facing', 'faced', 'when (?:i|we) (?:started|joined|arrived)', 'last (?:year|quarter|month)', 'used to', 'at the time', 'before (?:this|that|we|i)', 'had been', '(?:clients?|customers?|team|company|business|we|they) (?:was|were|had|needed|wanted|kept)', 'at risk', 'told us');
  const NOW = rx('(?<!right )now', 'today', 'in place', 'as of (?:today|this)', '(?:business|client|company|team|customer)s? (?:has|have)', 'they have');
  const BENEFIT = rx('as a result', 'benefits?', 'which means', 'so that', 'sav(?:e|es|ed|ing|ings)', 'reduc\\w+', 'cut', 'cuts', 'increas\\w+', 'grew', 'grow', 'grows', 'improv\\w+', 'faster', 'frees?', 'allows?', 'enables?', 'renewed', 'retain\\w*', 'protects?', 'avoids?');
  const GOAL = rx('(?:bigger|larger|broader|overall|long[ -]term|company|business|strategic) (?:goals?|objectives?|picture|plan|priorit\\w+)', '(?:our|the|their|your) (?:goals?|objectives?|mission|vision|strategy)', 'in support of', 'to achieve', 'supports? (?:our|the|their|your)', 'strategic\\w*');

  const LEVELS = [
    ['steer', rx('set (?:the |a |our )?(?:clear )?(?:direction|vision|goals?|strategy|priorit\\w+)', 'made (?:the|a) (?:\\w+ )?(?:decision|call)', 'prioriti[sz]\\w*', 'priorit(?:y|ies)', 'decid(?:e|es|ed|ing)', 'decisions?', 'chose', 'vision', 'direction', 'strateg(?:y|ic)', 'recommend\\w*', 'focus(?:ed|ing)? on', 'sa(?:y|id|ying) no to', 'north star', 'bet on')],
    ['unify', rx('align\\w*', `(?:got|get|getting|asked|helped) (?:the |my |our |both |all |two )*(?:\\w+ )?${PEOPLE} to(?! me| us)`, `brought (?:[\\p{L}]+ ){0,5}together`, 'coordinat\\w*', 'through (?:the |my |our |other )?(?:teams?|others|people|leads?)', 'buy[ -]in', 'persuaded', 'convinced', 'negotiated', 'partnered', 'collaborat\\w+', 'delegated', 'facilitated', 'mediated', 'united', 'unified', 'rallied', 'coached', 'mentored', 'agreed', 'led (?:a|the|my|our) team')],
    ['implement', rx('did(?! not)', 'built', 'rebuilt', 'entered', 'completed', 'finished', 'wrote', 'created', 'fixed', 'ran(?! into)', 'made(?! sense| sure)', 'pulled', 'designed', 'developed', 'tested', 'updated', 'sent', 'mapped', 'analy[sz]ed', 'coded', 'delivered', 'launched', 'set up', 'prepared', 'implemented', 'processed', 'scheduled', 'installed', 'documented', 'collected', 'called')],
  ];

  const find = (re, text) => [...text.matchAll(re)].map((m) => ({ text: m[0].replace(/\s+/g, ' ').trim(), at: m.index, end: m.index + m[0].length }));
  function unique(hits) {
    const seen = new Set();
    return hits.filter((h) => { const k = h.text.toLowerCase(); return seen.has(k) ? false : seen.add(k); }).map((h) => h.text);
  }
  const step = (n, points) => points[Math.min(n, points.length - 1)];

  function structured(text) {
    const linking = unique(find(LINKING, text));
    const money = unique(find(MONEY, text)), time = unique(find(TIME, text)), customers = unique(find(CUSTOMERS, text));
    const kinds = [money, time, customers].filter((x) => x.length).length;
    const trade = unique(find(TRADEOFF, text));
    // The situation only counts near the start: the first 40% or the first 40 words, whichever is longer.
    const spans = wordSpans(text);
    const openEnd = spans.length ? spans[Math.min(spans.length, Math.max(40, Math.ceil(spans.length * 0.4))) - 1][1] : 0;
    const sit = find(SITUATION, text).filter((h) => h.at < openEnd), now = find(NOW, text), ben = find(BENEFIT, text);
    const s = sit[0], n = (s && now.find((h) => h.at >= s.end)) || now[0], b = (n && ben.find((h) => h.at >= n.end)) || ben[0];
    const inOrder = !!(s && n && b && s.at < n.at && n.at < b.at);
    const stages = [s, n, b].filter(Boolean).length;
    const rows = [
      { id: 'linking', name: 'Linking', points: step(linking.length, [0, 10, 18, 25]), groups: [['', linking]], tip: 'Join each action to its purpose: “which means”, “so that”, “in support of”. Three different links earn full points.' },
      { id: 'impact', name: 'Business impact', points: step(kinds, [0, 10, 18, 25]), groups: [['Money or %', money], ['Time', time], ['Customers', customers]], tip: 'Cover all three: money or a percentage, time with a number, and clients or customers.' },
      { id: 'tradeoffs', name: 'Trade-offs', points: step(trade.length, [0, 20, 25]), groups: [['', trade]], tip: 'Name what you gave up: “instead of”, “we decided not to”, “saying no to”.' },
      { id: 'structure', name: 'Structure', points: step(stages, [0, 7, 14, 21]) + (inOrder ? 4 : 0), groups: [['Situation', s ? [s.text] : []], ['What they have now', n ? [n.text] : []], ['Benefits', b ? [b.text] : []]], inOrder, tip: stages === 3 && !inOrder ? 'All three parts are there. Put them in order: situation, what the business has now, benefits.' : 'Open with the situation, say what the business has now, then the benefits.' },
    ];
    const missing = [];
    if (!s) missing.push('situation');
    if (!n) missing.push('now');
    if (!kinds) missing.push('impact');
    if (!trade.length) missing.push('tradeoff');
    if (!find(GOAL, text).length) missing.push('goal');
    return { score: rows.reduce((t, r) => t + r.points, 0), rows, missing };
  }

  function levelMix(text) {
    const taken = [];
    const levels = LEVELS.map(([id, re]) => {
      const hits = find(re, text).filter((h) => !taken.some((t) => h.at < t.end && h.end > t.at));
      taken.push(...hits);
      return { id, count: hits.length, phrases: unique(hits) };
    });
    const total = levels.reduce((n, l) => n + l.count, 0);
    // Whole percentages that always add up to 100.
    let left = 100;
    levels.forEach((l, i) => { l.pct = !total ? 0 : i === 2 ? left : Math.min(left, Math.round((l.count / total) * 100)); left -= l.pct; });
    // On a tie the lower level wins, so the advice still points up.
    const main = total ? [...levels].reverse().reduce((a, b) => (b.count > a.count ? b : a)).id : null;
    return { levels, total, main };
  }

  function analyze({ transcript, pauses, durationSec, ignored = [] }) {
    const skip = new Set(ignored);
    const marks = A.findMarks(transcript).map((m) => ({ ...m, ignored: skip.has(m.start) }));
    const has = Array.isArray(pauses), list = has ? pauses : [];
    const items = chunkUp(transcript, list, marks);
    const chunks = items.filter((i) => i.type === 'chunk'), ideal = chunks.filter((c) => c.size === 'ideal').length;
    const count = (k) => list.filter((p) => pauseKind(p.sec) === k).length;
    return {
      hasPauses: has, items, chunks: chunks.length, ideal,
      chunkScore: has && chunks.length ? Math.round((ideal / chunks.length) * 100) : null,
      good: count('good'), long: count('long'), dead: count('dead'),
      filled: filledPauses(transcript, list, marks),
      structured: structured(transcript), mix: levelMix(transcript),
    };
  }

  const api = { PAUSE, CHUNK, detectPauses, placePauses, toMarked, fromMarked, structured, levelMix, analyze };
  if (typeof module !== 'undefined') module.exports = api; else root.Ceo = api;
})(this);
