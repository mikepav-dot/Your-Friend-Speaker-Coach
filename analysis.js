/* Pure text analysis: no DOM, no storage. Tune word lists and thresholds here. */
(function (root) {
  'use strict';

  const STORY_WPM = 150;        // pace used to estimate a written story
  const LIMIT_SEC = 90;         // answers longer than this get a warning
  const PACE = { slow: 120, fast: 170 };

  const FILLERS = ['um', 'uh', 'like', 'you know', 'kind of', 'sort of', 'basically'];
  const HEDGES = ['I think', 'maybe', 'I guess'];

  // Each pattern skips the common non-filler uses ("I'd like to", "what kind of", "do you know").
  const KIND_BEFORE = '(?<!\\b(?:what|which|this|that|these|those|some|any|a|an|the|one|every|each|same|different|right|new|another|certain|only|best|other)\\s+)';
  const PATTERNS = [
    ['um', 'filler', '\\b(?:u+h*m+|erm+)\\b'],
    ['uh', 'filler', '\\bu+h+\\b(?!-)'],
    ['like', 'filler',
      "(?<!\\b(?:would|\\w+['’]d|do|does|did|don['’]?t|doesn['’]?t|didn['’]?t|not|looks?|looked|looking|feels?|felt|feeling|sounds?|sounded|seems?|seemed|something|anything|nothing|things|stuff|more|just|much|exactly|do you|did you)\\s+)\\blike\\b(?!\\s+to\\b)(?!-)"],
    ['you know', 'filler', '(?<!\\b(?:do|did|if|as|let|before|when|because|what|how|than)\\s+)\\byou\\s+know\\b'],
    ['kind of', 'filler', KIND_BEFORE + '\\b(?:kind\\s+of|kinda)\\b'],
    ['sort of', 'filler', KIND_BEFORE + '\\b(?:sort\\s+of|sorta)\\b'],
    ['basically', 'filler', '\\bbasically\\b'],
    ['I think', 'hedge', '\\bI\\s+think\\b'],
    ['maybe', 'hedge', '\\bmaybe\\b'],
    ['I guess', 'hedge', '\\bI\\s+guess\\b'],
  ].map(([label, type, src]) => ({ label, type, re: new RegExp(src, 'gi') }));

  const words = (text) => String(text || '').match(/[\p{L}\p{N}]+(?:['’.,-][\p{L}\p{N}]+)*/gu) || [];
  const countWords = (text) => words(text).length;
  const estimateSeconds = (n) => (n / STORY_WPM) * 60;

  function findMarks(text) {
    const marks = [];
    for (const p of PATTERNS) {
      for (const m of text.matchAll(p.re)) {
        marks.push({ start: m.index, end: m.index + m[0].length, label: p.label, type: p.type });
      }
    }
    return marks.sort((a, b) => a.start - b.start);
  }

  /* Browser transcripts rarely have punctuation, so a line break (a pause) also ends a
     sentence. Fragments under 6 words join the next one; run-ons are cut at 30 words. */
  function firstSentence(text) {
    const parts = String(text || '').split(/(?<=[.!?])\s+|\n+/).map((s) => s.trim()).filter(Boolean);
    let out = '';
    for (const part of parts) {
      out = out ? out + ' ' + part : part;
      if (countWords(out) >= 6) break;
    }
    const tokens = out.split(/\s+/);
    return tokens.length > 30 ? tokens.slice(0, 30).join(' ') + '…' : out;
  }

  const STOP = new Set(('a about after again all also an and any are as at back be because been before being but by can could describe did do does doing during example for from get give go got had has have how i if in into is it its just made make me more most my no not of on or our out over so some something tell than that the their them then there these they this those through time to up us was way we were what when where which while who why will with would you your').split(' '));
  const stem = (w) => w.toLowerCase().replace(/['’]s$/, '').replace(/(ing|ed|es|s|ly|ment|ion)$/, '');
  const keywords = (t) => new Set(words(t).filter((w) => w.length > 2 && !STOP.has(w.toLowerCase())).map(stem));

  const SCENE = /^(?:(?:so|well|okay|ok|yeah|um+|uh+|and|like|basically|right|sure)[\s,]+)*(?:back (?:in|when)|when i|last (?:year|summer|spring|fall|winter|month|semester)|a (?:few|couple)|there (?:was|were)|it was|this was|this one time|one time|once|in (?:my|20\d\d)|at my|let me think|that['’]?s a (?:good|great)|we had|i was (?:working|a|an|on|in|at|interning)|i worked (?:at|as|for)|i used to)\b/i;
  const OUTCOME = /\b(?:led|resolved|solved|fixed|saved|cut|reduced|increased|improved|grew|doubled|tripled|delivered|launched|won|retained|recovered|rebuilt|built|created|convinced|persuaded|negotiated|turned|achieved|completed|finished|uncovered|identified|found|learned|learnt|taught|failed|missed|exceeded|raised|secured|earned|mediated|coached|designed|automated|prevented|overcame|organi[sz]ed|stepped up|took (?:over|charge|ownership))\b/i;
  const NUMBER = /\d|\b(?:percent|half|twice|two|three|four|five|six|seven|eight|nine|ten|twenty|thirty|forty|fifty|hundred|thousand|million|billion|dozen)\b/i;

  /* Rule of thumb, not understanding: rewards an outcome, a number and on-topic words;
     penalises scene-setting and rambling. */
  const DIRECT_TAGS = ['Consulting', 'Accounting & Finance']; // many of these ask for a view or an explanation, not a story
  function checkOpening(text, reference, tag = '') {
    const sentence = firstSentence(text);
    const good = [], bad = [];
    let score = 0;
    const direct = DIRECT_TAGS.includes(tag);
    if (direct && !OUTCOME.test(sentence)) {
      if (/\b(?:because|is|are|means|i want|i chose|i would|i['’]d|the (?:main|first|biggest))\b/i.test(sentence)) { score += 2; good.push('answers the question directly'); }
      else bad.push('no direct answer yet');
    } else if (OUTCOME.test(sentence)) { score += 2; good.push('names what you did or what changed'); }
    else bad.push('no clear action or outcome yet');
    if (NUMBER.test(sentence)) { score += 1; good.push('includes a number'); }
    const ref = keywords(reference);
    const hits = [...keywords(sentence)].filter((k) => ref.has(k)).length;
    if (hits >= 2) { score += 1; good.push('stays on topic'); }
    else if (ref.size) bad.push('few words in common with the topic');
    if (SCENE.test(sentence)) { score -= 2; bad.push('opens by setting the scene'); }
    if (countWords(sentence) >= 30) { score -= 1; bad.push('runs long before making a point'); }
    const verdict = score >= (direct ? 2 : 3) ? 'yes' : score >= 1 ? 'partly' : 'no';
    return { sentence, verdict, good, bad };
  }

  /* ignored: start offsets of highlighted words the user said not to count. */
  function analyze({ transcript, durationSec, reference = '', ignored = [], tag = '' }) {
    const skip = new Set(ignored);
    const marks = findMarks(transcript).map((m) => ({ ...m, ignored: skip.has(m.start) }));
    const tally = (type, labels) => labels.map((label) => ({
      label, count: marks.filter((m) => m.type === type && m.label === label && !m.ignored).length,
    }));
    const sum = (rows) => rows.reduce((n, r) => n + r.count, 0);
    const minutes = Math.max(durationSec, 1) / 60;
    const wordCount = countWords(transcript);
    const fillers = tally('filler', FILLERS), hedges = tally('hedge', HEDGES);
    return {
      wordCount, durationSec, marks, fillers, hedges,
      wpm: Math.round(wordCount / minutes),
      fillerCount: sum(fillers),
      fillersPerMin: Math.round((sum(fillers) / minutes) * 10) / 10,
      hedgeCount: sum(hedges),
      opening: checkOpening(transcript, reference, tag),
    };
  }

  const api = { keywords, STORY_WPM, LIMIT_SEC, PACE, countWords, estimateSeconds, findMarks, firstSentence, checkOpening, analyze };
  if (typeof module !== 'undefined') module.exports = api; else root.Analysis = api;
})(this);
