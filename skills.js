/* The graded report: eight speaking skills, each with points, quotes from the answer and a lesson.
   Pure functions, no DOM. Every score is a rule of thumb based on words, never an understanding
   of the answer. Tune the word lists, weights and lessons here. */
(function (root) {
  'use strict';
  const A = root.Analysis || require('./analysis.js');
  const MIN_WORDS = 25; // shorter answers are not graded
  const LEVELS = [[0.8, 'strong', 'Strong'], [0.45, 'mid', 'Getting there'], [0, 'work', 'Work on this']];

  const gap = (src) => src.replace(/(?<!\[) (?!\+)/g, ' +'); // any number of blanks
  const rx = (...parts) => new RegExp(`(?<![\\p{L}\\p{N}'’])(?:${gap(parts.join('|'))})(?![\\p{L}\\p{N}])`, 'giu');
  const N = '(?:two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million|billion|dozen)';
  const NUMBERS = new RegExp(`(?:[$€£] ?)?\\b\\d[\\d,.]*(?: ?%|k\\b)?(?: +(?:percent|thousand|million|billion))?(?: +[\\p{L}-]+){0,3}|\\b${N}(?:[ -]+${N})*(?: +[\\p{L}-]+){1,3}|\\b(?:doubled|tripled|twice|half)\\b(?: +[\\p{L}-]+){0,2}`, 'giu');
  const VAGUE = rx('significantly', 'a lot(?: of)?', 'lots of', 'tons of', 'a bunch of', 'a ton', 'huge', 'really (?:good|big|well|great|bad|hard)', 'very (?:good|big|well|great|bad|successful)', 'pretty (?:good|big|well|much)', 'much better', 'way better', 'and stuff', 'stuff like that', 'things like that');
  const SOFT = rx('i think', 'i feel like', 'i guess', 'i suppose', 'maybe', 'probably', 'hopefully', "i['’]?m not (?:really |totally |too )?sure", 'if that makes sense', 'does that make sense', 'to be honest', "(?:i['’]?m )?sorry", 'i would say', 'i just wanted to');
  const CUTTABLE = /^(?:i think|i feel like|i guess|i suppose|maybe|probably|hopefully)$/i;
  const CLAUSE = /^(?:it|we|he|she|they|this|that|these|those|the|our|my|i|you|people|there)(?:['’]\w+)?$/i;

  const PAST = '(?:led|built|rebuilt|ran|wrote|made|took|set|got|brought|found|cut|sent|told|spoke|met|taught|sold|won|put|held|kept|chose|drew|gave|began|went|did|saw|(?!needed|missed|wanted|liked|used|tried|happened|failed|learned|worried|seemed|graduated|named|based|interested|excited|supposed)[a-z]{2,}ed)';
  const ADV = '(?:(?:also|then|first|personally|quickly|immediately|even|eventually|finally|decided to|had to) +)*';
  const I_DID = new RegExp(gap(`\\bI(?:['’]ve| have)? ${ADV}${PAST}\\b`) + "(?: +[\\p{L}\\p{N}'’-]+){0,4}", 'giu');
  const WE_DID = new RegExp(gap(`\\b(?:we|the team|my team|our team)(?:['’]ve| have)? ${ADV}${PAST}\\b`) + "(?: +[\\p{L}\\p{N}'’-]+){0,3}", 'giu');

  const SITUATION = rx('the (?:situation|problem|challenge|issue)', '(?:was|were) (?:struggling|losing|behind|failing|unhappy|upset|missing|late)', 'struggl\\w+', 'fac(?:ed|ing)', 'when (?:i|we) (?:started|joined|arrived|was|were|got)', 'last (?:year|quarter|month|summer|fall|spring|winter|semester)', 'at the time', 'at risk', 'told us', 'there (?:was|were)', 'we had', 'i was (?:working|leading|on|in|at|an?|part|asked)', '(?:clients?|customers?|team|company|manager|professor|boss|class|group) (?:was|were|had|needed|wanted|kept|told|asked)', 'nobody', 'no one', 'during my', 'in my (?:last|first|current|previous|junior|senior)', 'while (?:i|we)', 'at my (?:last|first|current|previous|old)');
  const RESULT = rx('as a result', 'in the end', 'the result', 'which (?:led|leads|meant|means|saved|helped|let|allowed)', 'sav(?:e|es|ed|ing)', 'reduced', 'cut', 'increased', 'improved', 'grew', 'doubled', 'tripled', 'renewed', 'retained', 'delivered', 'launched', 'won', 'exceeded', 'on time', 'ahead of schedule', 'under budget', 'it worked', 'now (?:the|they|we|it|every|our)', 'finished', 'completed', 'promoted', 'adopted', 'rolled (?:it|the|that)?', 'resolved', 'solved', 'fixed', 'recovered', 'raised', 'earned', 'ended up');
  const LESSON = rx('(?:i|we)(?:['+"'"+'’]ve| have)? (?:learned|learnt|realized|realised)', 'taught me', 'showed me', 'since then', 'next time', 'looking back', 'the lesson', 'my takeaway', 'from then on', 'ever since', 'now i (?:always|make|ask|check|start|know)', 'what i would do differently');
  const REASON = rx('because', 'the reason', "(?:that is|that['’]?s|which is) why", 'so that', 'which means', 'since (?:i|it|the|your|my)');
  const EXAMPLE = rx('for example', 'for instance', 'such as', 'imagine', 'suppose', 'say (?:a|you)', 'if (?:a|the|you|your|we)', 'one time', 'when i (?!was a kid)[\\p{L}]+', 'at my (?:last|first|current|previous|old)', 'in my (?:last|first|current|previous)', 'last (?:year|quarter|month|summer|semester)');
  const LOSS = rx('at risk', 'the risk', 'risks?', 'los(?:e|es|ing|t)', 'cost(?:s|ing)?(?: us| them)', 'miss(?:ed|ing)', 'deadline', "if we (?:do not|don['’]?t|did not|didn['’]?t|wait)", 'unless', 'otherwise', 'would have', 'matters?', 'urgent', 'opportunity', 'waiting', 'falling behind', 'churn', 'complain\\w*');
  const LINK = rx('because', 'so that', 'which means', 'that means', 'as a result', 'in support of', "(?:that is|that['’]?s|which is) why");
  const ANNOUNCE = rx(`(?:${N}|a couple of|a few) (?:main |key |big |quick )?(?:things|reasons|parts|steps|priorities|points|options|risks|changes|ideas|goals)`, "here(?: is|['’]s) (?:the|what|how|why|where)");
  const ORDER = rx('first(?:ly)?', 'step one', 'second(?:ly)?', 'step two', 'third(?:ly)?', 'step three', 'next', 'then', 'finally', 'lastly', 'the (?:opportunity|risk|next step|problem|solution)');
  const NEXT = rx('next steps?', 'by (?:monday|tuesday|wednesday|thursday|friday|tomorrow|next|the end|end of|january|february|march|april|may|june|july|august|september|october|november|december)', "(?:i|we)(?:['’]d| would)? recommend", 'my recommendation', 'we should', 'we need', "let['’]?s", 'i need', 'i am asking', "i['’]?m asking", "(?:we|i)(?:['’]ll| will)", 'approve', 'decide', 'the plan is', 'want to (?:start|move|do)');
  const ROLE = rx('this (?:role|job|position|company|team)', 'your (?:team|company|clients|customers|firm)', 'bring (?:that|this)', "(?:that is|that['’]?s|which is) why");
  const WEAK_END = /(?:so,? yeah|yeah|that['’]?s (?:about |pretty much |basically |kind of )?(?:it|all)|let me know (?:what you think|if)|(?:does|if) that makes? sense|or whatever|and stuff|i guess|i don['’]?t know|so)[\s.!?]*$/i;
  const JARGON = rx('leverag(?:e|ed|ing)', 'synerg\\w+', 'optimi[sz]\\w+', 'stakeholder touch ?points?', 'deliverables', 'circle back', 'move the needle', 'low[ -]hanging fruit', 'bandwidth', 'paradigm', 'holistic(?:ally)?', 'utili[sz]\\w+', 'best[ -]in[ -]class', 'value[ -]add', 'touch base', 'actionable', 'cross[ -]functional', 'ideat\\w+', 'learnings', 'at the end of the day');
  const LOOPS = rx('like i said', 'as i (?:said|mentioned)', 'as i was saying', 'in other words', "what i(?:['’]?m trying to say| mean) is", 'i already said', 'to say it another way');

  /* "Um" and "uh" become blanks of the same length, so they cannot hide a phrase and positions still match. */
  const mask = (t) => t.replace(/\b(?:u+h*m+|u+h+|erm+)\b/gi, (w) => ' '.repeat(w.length));
  const LOOSE = /(?:[ ,]+(?:a|an|the|and|of|on|in|to|is|that|this|with|for|at|by|but|so|or|i|we|it|they|who|which|every|from|my|our|their|as|were|was))+$/i;
  const find = (re, t) => [...mask(t).matchAll(re)].map((m) => { const w = m[0].replace(LOOSE, '').trimEnd(); return { at: m.index, end: m.index + w.length, text: w.replace(/\s+/g, ' ').trim() }; });
  const uniq = (hits) => { const s = new Set(); return hits.filter((h) => { const k = h.text.toLowerCase(); return !s.has(k) && s.add(k); }); };
  /* The words around a hit, inside the same spoken line. */
  function near(text, h, before = 3, after = 6) {
    const a = text.lastIndexOf('\n', h.at - 1) + 1, z = text.indexOf('\n', h.end), end = z < 0 ? text.length : z;
    const pre = text.slice(a, h.at).trim().split(/\s+/).filter(Boolean), post = text.slice(h.end, end).trim().split(/\s+/).filter(Boolean);
    const glue = post.length && /^\s/.test(text.slice(h.end)) ? ' ' : '';
    return `${pre.length > before ? '…' : ''}${pre.slice(-before).join(' ')} ${text.slice(h.at, h.end)}${glue}${post.slice(0, after).join(' ')}${post.length > after ? '…' : ''}`.replace(/\s+/g, ' ').trim();
  }
  const quotes = (text, hits, max = 3, b, a) => { const out = []; for (const h of uniq(hits)) { const q = near(text, h, b, a); if (!out.includes(q)) out.push(q); if (out.length === max) break; } return out; };

  /* "I think it worked" -> "It worked". Only when what is left still reads as a sentence. */
  function firmer(text, h) {
    if (!CUTTABLE.test(h.text)) return null;
    const stop = text.slice(h.end).search(/[\n.!?,]/), rest = text.slice(h.end, stop < 0 ? text.length : h.end + stop).trim().split(/\s+/);
    if (rest.length < 2 || rest.length > 14 || !CLAUSE.test(rest[0])) return null;
    const line = mask(rest.join(' ')).replace(/\b(?:maybe|probably|hopefully|i think|i guess|i feel like)\s+/gi, '').replace(/\s+/g, ' ').trim();
    if (find(SOFT, line).length) return null;
    return { from: `${text.slice(h.at, h.end)} ${rest.join(' ')}`, to: line[0].toUpperCase() + line.slice(1) };
  }
  function lastSentence(text) {
    const parts = text.split(/(?<=[.!?])\s+|\n+/).map((s) => s.trim()).filter(Boolean); let out = '';
    while (parts.length) { out = `${parts.pop()} ${out}`.trim(); if (A.countWords(out) >= 6) break; }
    const w = out.split(/\s+/); return w.length > 30 ? '…' + w.slice(-30).join(' ') : out;
  }
  function repeats(text) {
    const w = A.countWords(text) ? text.toLowerCase().match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)*/gu) : [], seen = new Map(), out = [];
    for (let i = 0; i + 5 <= w.length; i++) { const k = w.slice(i, i + 5).join(' '); if (seen.has(k) && i - seen.get(k) >= 5) { out.push(k); i += 4; } else if (!seen.has(k)) seen.set(k, i); }
    return [...new Set(out)];
  }

  /* 'story': tell me about a time. 'direct': a view, a reason or an introduction. */
  function questionKind(a) {
    if (a.kind === 'ceo') return 'ceo';
    if (a.storyId || !a.question) return 'story';
    if (/^what questions do you have/i.test(a.question)) return 'asking';
    if (/^(?:how|what|why|walk|where|which|if|explain)\b/i.test(a.question) && !/\btime (?:you|when)\b/i.test(a.question)) return 'direct';
    return /\btimes?\b|\bexample\b|^(?:please )?(?:tell me about|describe) (?!yourself|a business)/i.test(a.question) ? 'story' : 'direct';
  }
  const ABOUT_LEARNING = /\b(?:fail\w*|mistakes?|feedback|weakness|missed|wrong|regret|differently|learned)\b/i;

  /* An executive opening is a headline: the problem, the result or the ask, with a number, and no run-up. */
  function ceoOpening(sentence) {
    const good = [], bad = []; let n = 0;
    if ([LOSS, RESULT, NEXT].some((re) => find(re, sentence).length) || /\b(?:problem|issue|struggling|solution)\b/i.test(sentence)) { n += 2; good.push('names the problem, the result or what you want'); } else bad.push('no problem, result or request yet');
    if (find(NUMBERS, sentence).length) { n += 1; good.push('includes a number'); } else bad.push('no number');
    if (/^(?:so|well|okay|ok|um|uh|basically|hi|hello|good (?:morning|afternoon)|thanks|i (?:just )?want(?:ed)? to)\b/i.test(sentence)) { n -= 1; bad.push('starts with a warm-up'); }
    if (A.countWords(sentence) >= 30) { n -= 1; bad.push('runs long before making a point'); }
    return { sentence, good, bad, verdict: n >= 2 ? 'yes' : n >= 1 ? 'partly' : 'no' };
  }

  /* Each check returns { score 0-1, found: [label, quotes], missing: [text], say: one line, rewrite }. */
  const CHECK = {
    headline({ m, a, kind }) {
      const o = kind === 'ceo' ? ceoOpening(m.opening.sentence) : kind === 'direct' ? A.checkOpening(a.transcript, a.reference || '', 'Consulting') : m.opening;
      return { score: { yes: 1, partly: 0.55, no: 0.1 }[o.verdict], found: [['Your first sentence', [o.sentence]], ...(o.good.length ? [['What worked', null, o.good]] : [])], missing: o.verdict === 'yes' ? [] : o.bad.map((b) => b[0].toUpperCase() + b.slice(1)),
        say: { yes: 'You opened with your main point.', partly: 'Your opening is close, but the main point is not fully there.', no: 'Your first sentence does not say your main point yet.' }[o.verdict] };
    },
    arc({ t, a }) {
      const half = t.length * 0.6, learn = ABOUT_LEARNING.test(a.question || '');
      const sit = find(SITUATION, t).filter((h) => h.at < half), mine = find(I_DID, t), all = mine.length ? mine : find(WE_DID, t), later = all.filter((h) => !sit.length || h.at > sit[0].at), act = later.length ? later : all, res = find(RESULT, t).filter((h) => h.at > t.length * 0.35).reverse(), les = find(LESSON, t);
      const w = learn ? [0.2, 0.2, 0.2, 0.4] : [0.3, 0.3, 0.3, 0.1], parts = [['Situation', sit], ['Action', act], ['Result', res], ['What you learned', les]];
      const miss = parts.filter(([, h]) => !h.length).map(([n]) => n);
      return { score: parts.reduce((s, [, h], i) => s + (h.length ? w[i] * (i === 1 && !mine.length ? 0.5 : 1) : 0), 0), found: parts.filter(([, h]) => h.length).map(([n, h]) => [n, quotes(t, h, 1)]), missing: miss.map((n) => `${n} was not found`),
        say: miss.length ? `Your story is missing: ${miss.join(', ').toLowerCase()}.` : 'Your story has a situation, an action, a result and a lesson.' };
    },
    reasons({ t }) {
      const why = find(REASON, t), ex = find(EXAMPLE, t);
      return { score: (why.length ? 0.45 : 0) + (ex.length ? 0.55 : 0), found: [...(why.length ? [['Reason', quotes(t, why, 2)]] : []), ...(ex.length ? [['Example', quotes(t, ex, 1)]] : [])], missing: [...(why.length ? [] : ['No reason found, such as “because…”']), ...(ex.length ? [] : ['No real example found, such as “at my last job…”'])],
        say: why.length && ex.length ? 'You gave a reason and a real example.' : why.length ? 'You gave a reason, but no real example to prove it.' : ex.length ? 'You gave an example, but did not say why it matters.' : 'You gave an opinion without a reason or an example.' };
    },
    role({ t }) {
      const mine = find(I_DID, t), ours = find(WE_DID, t), n = uniq(mine).length;
      const score = Math.min(n >= 3 ? 1 : [0, 0.45, 0.75][n], ours.length > mine.length * 2 ? 0.5 : 1);
      return { score, found: [...(n ? [['You did', quotes(t, mine, 3, 0, 0)]] : []), ...(ours.length ? [['The team did', quotes(t, ours, 2, 0, 0)]] : [])], missing: n ? (score < 0.8 ? [`Only ${n} clear “I” ${n === 1 ? 'action' : 'actions'}${ours.length ? `, next to ${ours.length} for the team` : ''}`] : []) : ['No “I” plus an action, such as “I called” or “I built”'],
        say: score >= 0.8 ? `Your own part is clear, with ${n} things you did yourself.` : 'It is hard to tell what you did yourself.' };
    },
    proof({ t }) {
      const nums = uniq(find(NUMBERS, t)).filter((h) => !/^\w+ (?:main |key |big |quick )?(?:things|reasons|parts|steps|points|ways)\b/i.test(h.text)), vague = uniq(find(VAGUE, t)), n = nums.length;
      return { score: Math.max(0, [0, 0.5, 0.8, 1][Math.min(n, 3)] - Math.min(0.2, vague.length * 0.1)), found: [...(n ? [['Specific', nums.slice(0, 4).map((h) => h.text)]] : []), ...(vague.length ? [['Vague', quotes(t, vague, 3, 3, 3), null, 'bad']] : [])], missing: n ? [] : ['No number, amount or length of time'],
        say: !n ? 'You gave no numbers, so your result is hard to picture.' : n < 3 ? `You used ${n} specific ${n === 1 ? 'number' : 'numbers'}. One more would make it stronger.` : `You backed it up with ${n} specific numbers.` };
    },
    // The Structured thinking score from ceo.js, so the two can never disagree.
    thinking({ c }) {
      const { score, rows } = c.structured, low = rows.filter((x) => x.points < 18).sort((x, y) => x.points - y.points);
      return { score: score / 100, found: rows.map((x) => [`${x.name}, ${x.points} of 25`, x.groups.flatMap(([, list]) => list).slice(0, 3)]).filter(([, q]) => q.length), missing: rows.filter((x) => !x.points).map((x) => `${x.name} was not found`),
        fix: low.length ? low[0].tip : '', say: low.length ? `Weakest ${low.length === 1 ? 'part' : 'parts'}: ${low.slice(0, 2).map((x) => x.name.toLowerCase()).join(' and ')}.` : 'You linked actions to impact and named the trade-off.' };
    },
    stakes({ t }) {
      const loss = find(LOSS, t), link = find(LINK, t), early = loss.some((h) => h.at < t.length * 0.5);
      return { score: (loss.length ? 0.5 : 0) + (link.length ? 0.3 : 0) + (early ? 0.2 : 0), found: [...(loss.length ? [['What is at stake', quotes(t, loss, 2)]] : []), ...(link.length ? [['Why it matters', quotes(t, link, 2)]] : [])], missing: [...(loss.length ? (early ? [] : ['The stakes came late. Move them to the start']) : ['Nothing about what could be lost or won']), ...(link.length ? [] : ['No link such as “which means” or “because”'])],
        say: loss.length && link.length ? 'You showed why this matters.' : loss.length ? 'You named the stakes, but did not say what they lead to.' : 'You said what is happening, but not why anyone should care.' };
    },
    certainty({ t, m, ignored }) {
      const off = new Set(ignored), hits = find(SOFT, t).filter((h) => !off.has(h.at)), n = hits.length, rate = (n / m.wordCount) * 100;
      const rw = hits.map((h) => firmer(t, h)).find(Boolean);
      return { score: !n ? 1 : n === 1 ? 0.8 : rate <= 1 ? 0.75 : rate <= 2.5 ? 0.5 : 0.2, found: n ? [['Words that soften your point', quotes(t, hits, 4, 2, 5), null, 'bad']] : [], missing: [], rewrite: rw,
        say: !n ? 'You sounded certain, with no softening words.' : `You softened your point ${n === 1 ? 'once' : `${n} times`}.` };
    },
    threes({ t }) {
      const ann = find(ANNOUNCE, t), ord = uniq(find(ORDER, t)), n = ord.length;
      return { score: Math.min(1, (ann.length ? 0.5 : 0) + [0, 0.25, 0.5, 0.8][Math.min(n, 3)]), found: [...(ann.length ? [['You announced it', quotes(t, ann, 1)]] : []), ...(n ? [['Signposts', ord.slice(0, 5).map((h) => h.text)]] : [])], missing: [...(ann.length ? [] : ['No preview, such as “three things”']), ...(n >= 2 ? [] : ['Few signposts, such as “first” and “second”'])],
        say: ann.length && n >= 2 ? 'Your answer was easy to follow.' : 'Listeners had few signposts to follow.' };
    },
    finish({ t, kind }) {
      const s = lastSentence(t), weak = s.match(WEAK_END), has = (re) => find(re, s).length > 0, next = has(NEXT);
      const strong = kind === 'ceo' ? next : has(RESULT) || has(LESSON) || has(ROLE) || find(NUMBERS, s).length > 0;
      const half = kind === 'ceo' && (has(RESULT) || find(NUMBERS, s).length > 0);
      return { score: weak ? 0.15 : strong ? 1 : half ? 0.55 : 0.35, found: [['Your last sentence', [s], null, weak ? 'bad' : '']], missing: weak ? [`It trails off with “${weak[0].trim()}”`] : strong ? [] : [kind === 'ceo' ? 'No next step, recommendation or date' : 'No result, lesson or link to the job'],
        say: weak ? 'Your ending trailed off.' : strong ? (kind === 'ceo' ? 'You ended with a clear next step.' : 'You finished on a strong point.') : kind === 'ceo' ? 'You stopped without telling people what happens next.' : 'Your last sentence does not leave them with a result.' };
    },
    clear({ t, m }) {
      const jar = find(JARGON, t), loop = find(LOOPS, t), rep = repeats(t), over = Math.max(0, m.durationSec - A.LIMIT_SEC), items = uniq(jar).length + loop.length + rep.length;
      return { score: Math.max(0, 1 - items * 0.25 - (over > 30 ? 0.5 : over > 0 ? 0.3 : 0)), found: [...(jar.length ? [['Business jargon', uniq(jar).slice(0, 4).map((h) => h.text), null, 'bad']] : []), ...(loop.length ? [['Circling back', quotes(t, loop, 2), null, 'bad']] : []), ...(rep.length ? [['Said more than once', rep.slice(0, 2), null, 'bad']] : [])], missing: over ? [`${over} ${over === 1 ? 'second' : 'seconds'} past the 90-second limit`] : [],
        say: !items && !over ? 'Plain words, no repeats, and within 90 seconds.' : over && !items ? 'Your answer ran long.' : 'Some words could be simpler or cut.' };
    },
    delivery({ m, c }) {
      const f = m.fillersPerMin, slow = m.wpm < A.PACE.slow, fast = m.wpm > A.PACE.fast, noPause = c && c.hasPauses && !c.good;
      const top = m.fillers.filter((x) => x.count).sort((a, b) => b.count - a.count).slice(0, 3);
      return { score: Math.max(0, (f <= 2 ? 1 : f < 5 ? 0.8 : f < 8 ? 0.4 : 0.15) - (slow || fast ? 0.25 : 0) - (noPause ? 0.15 : 0)), found: [['Measured', null, [`${f.toFixed(1)} filler words a minute`, `${m.wpm} words a minute`, ...(c && c.hasPauses ? [`${c.good} deliberate ${c.good === 1 ? 'pause' : 'pauses'}`] : [])]], ...(top.length ? [['Most used', top.map((x) => `${x.label} ×${x.count}`), null, f >= 5 ? 'bad' : '']] : [])], missing: [...(slow ? [`Slower than ${A.PACE.slow} words a minute`] : fast ? [`Faster than ${A.PACE.fast} words a minute`] : []), ...(noPause ? ['No deliberate pause'] : [])],
        fix: f >= 5 ? '' : slow || fast ? `Aim for ${A.PACE.slow} to ${A.PACE.fast} words a minute.` : 'Pause for one full second after your main point.',
        say: f >= 5 ? `Filler words are crowding your answer. You used ${m.fillerCount}.` : slow ? 'Few filler words, but the pace was slow.' : fast ? 'Few filler words, but the pace was fast.' : 'Calm and steady, with few filler words.' };
    },
  };

  /* What each skill is, why it matters, how to do it, and one weak and strong example.
     `ceo` replaces parts of a lesson in CEO Mode. `from` credits the talk the idea came from. */
  const LESSONS = {
    headline: { won: 'opened with your main point', fix: '', name: 'Main point first', why: 'People decide early whether to keep listening. If your point comes first, they know what every detail after it is for.', how: ['Finish this sentence before you speak: “The one thing I want them to remember is…”', 'Say that first. The background comes second.', 'Cut warm-ups like “So, basically, last year…”.'], weak: 'So last year I was on this project and there were some issues…', strong: 'I turned a late project around and delivered it two days early.', from: 'Codie Sanchez',
      ceo: { how: ['Say it like a headline: what is wrong, or what you want.', 'Add why they should care in the same breath.', 'Give the background only if they ask.'], weak: 'I wanted to give everyone a quick update on Q2.', strong: 'We are losing 40 hours a month to manual reports, and I have a fix.' } },
    arc: { won: 'told a complete story', fix: 'Add what is missing in one or two sentences.', name: 'A complete story', why: 'Interviewers want proof, not a claim. A beginning, a middle and an end make your example easy to follow and easy to retell.', how: ['Situation: one or two sentences on what was wrong.', 'Action: spend most of your time here, on what you did.', 'Result: say what changed. Then add one line on what you learned.'], weak: 'I’m good with difficult clients.', strong: 'A client was about to leave. I called them, fixed the schedule, and they renewed. I learned to ask about deadlines on day one.', from: 'Amy Gallo, Harvard Business Review' },
    reasons: { won: 'backed your answer with a reason and an example', fix: 'Add “because”, then one short, real moment.', name: 'A reason and an example', why: 'Anyone can give an opinion. A reason shows how you think, and a real example shows it is true.', how: ['Give your answer in one sentence.', 'Add “because” and your reason.', 'Prove it with one short, real moment, then repeat your answer.'], weak: 'I’m a hard worker and I like challenges.', strong: 'I like fixing messy processes, because small changes save people hours. At my last job I cut a weekly report from three hours to one.', from: 'Philip Hümm' },
    role: { won: 'made your own part clear', fix: 'Say “I” for what you did: I called, I built, I decided.', name: 'Your part in it', why: 'The interviewer is hiring you, not your old team. If every sentence says “we”, they cannot tell what you can do.', how: ['Use “we” once to set the scene.', 'Switch to “I” for the actions: I called, I built, I decided.', 'Give others credit in one line, then return to your part.'], weak: 'We worked on it and we got it done.', strong: 'Our team had two weeks. I wrote the plan, split up the work, and checked in every morning.', from: 'Leila Hormozi, on taking ownership' },
    proof: { won: 'used specific numbers', fix: 'Add one number: how much, how many or how long.', name: 'Numbers and specifics', why: 'Numbers do the convincing for you. “Significantly” means something different to everyone, but “10 hours a week” does not.', how: ['Find each vague word and ask: how much, how many, by when?', 'Use money, time, people or a percentage.', 'No exact figure? Say “about” and an honest estimate. Never make one up.'], weak: 'It improved things a lot.', strong: 'It cut the wait from five days to two for about 30 customers.', from: 'Codie Sanchez' },
    thinking: { won: 'showed structured thinking', fix: '', name: 'Structured thinking', why: 'Executives want to see how an action connects to the business, and what you chose not to do. That shows judgment, not just effort.', how: ['Open with the situation, then what the business has now, then the benefit.', 'Join each action to money, time or customers with “which means”.', 'Name one thing you said no to, and why.'], weak: 'We built a dashboard and everyone uses it.', strong: 'Reports took two days. We chose one shared dashboard instead of five tools, which means clients get answers the same day.' },
    stakes: { won: 'showed why it matters', fix: 'Start with what could be lost or won.', name: 'Why it matters', why: 'If you only say what is happening, people nod. If you say what could be lost or won, they lean in.', how: ['Start with what is on the line: money, time, customers or trust.', 'Join it to your point with “which means”.', 'Then say what you want to do about it.'], weak: 'Can we rewrite this page?', strong: 'If this page does not work, we lose the deal. I want to rewrite it today.' },
    certainty: { won: 'sounded certain', fix: 'Say it again without the soft word.', name: 'Sounding certain', why: 'Your listener already knows it is your opinion. “I think” and “maybe” only tell them you doubt it.', how: ['Say the sentence again without the soft word.', 'If you have seen it, say “I’ve observed…”.', 'If you really are not sure, say what you will check and when.'], weak: 'I feel like this might work.', strong: 'This is the best path, and here is why.', from: 'Codie Sanchez' },
    threes: { won: 'made it easy to follow', fix: '', name: 'Easy to follow', why: 'People remember three things far more easily than five. Telling them the shape first helps them keep up.', how: ['Pick no more than three points.', 'Announce them: “the problem, the fix and the next step”.', 'Say “first”, “second” and “third” as you reach each one.'], weak: 'There’s a lot going on, so let me go through it all.', strong: 'Three things: the opportunity, the risk and the next step.', from: 'Codie Sanchez' },
    finish: { won: 'finished strong', fix: '', name: 'A strong finish', why: 'The last thing you say is what they carry away. Trailing off can undo a good answer.', how: ['Know your last sentence before you start.', 'End on the result, the lesson, or how it helps in this job.', 'Then stop. Let the silence sit.'], weak: 'So yeah, that’s pretty much it.', strong: 'They renewed for two years, and I use that same checklist today.', from: 'Dan Martell',
      ceo: { why: 'If you leave it open, nothing happens. Leaders finish by saying what comes next.', how: ['Say who does what, and by when.', 'Recommend instead of asking “what do you think?”.', 'Then stop talking.'], weak: 'So let me know what you think.', strong: 'I recommend we start Monday. I need your approval by Friday.', from: 'Codie Sanchez' } },
    clear: { won: 'kept it short and simple', fix: '', name: 'Short and simple', why: 'Over-explaining sounds unsure. When you say it once in plain words, people trust that you know it.', how: ['Say each point once, then move on.', 'Swap jargon for words you would use with a friend.', 'Too long? Remove one detail that does not change the result.'], weak: 'We leveraged synergies to optimize stakeholder touch points.', strong: 'We fixed how we check in with clients.', from: 'Leila Hormozi' },
    delivery: { won: 'stayed calm and steady', fix: 'When you feel an “um” coming, breathe instead.', name: 'Calm delivery', why: 'Filler words and rushing pull attention away from your point. A short silence sounds confident, even when you are thinking.', how: ['When you feel an “um” coming, close your mouth and breathe.', 'Pause for one full second after your main point.', 'Say one thought, pause, then say the next.'], weak: 'Um, so, like, we basically fixed it.', strong: 'We fixed it. (pause) Here is how.', from: 'Codie Sanchez' },
  };
  const PLAN = { // skill and its points out of 100
    story: [['headline', 15], ['arc', 20], ['role', 10], ['proof', 15], ['certainty', 10], ['finish', 10], ['clear', 10], ['delivery', 10]],
    direct: [['headline', 20], ['reasons', 20], ['proof', 10], ['certainty', 15], ['finish', 10], ['clear', 10], ['delivery', 15]],
    ceo: [['headline', 10], ['thinking', 25], ['stakes', 10], ['proof', 10], ['certainty', 10], ['threes', 10], ['finish', 10], ['clear', 5], ['delivery', 10]],
  };
  /* A shape to follow, shown before recording. */
  const OUTLINE = {
    story: { title: 'Tell it in four parts', steps: [['Main point', 'What changed because of you.', 'I turned a late project around in two weeks.'], ['Situation', 'What was wrong? Two sentences at most.', 'Our client was about to leave.'], ['What you did', 'Most of your time goes here. Say “I”.', 'First I called them. Then I rebuilt the schedule.'], ['Result and lesson', 'One number, then what you learned.', 'They renewed for two years. Now I confirm dates on day one.']] },
    direct: { title: 'Answer in four parts', steps: [['Point', 'Your answer, in one sentence.', 'I want to do this because I like fixing messy processes.'], ['Reason', 'Why that is true.', 'Small changes can save people hours.'], ['Example', 'One short, real moment.', 'At my last job I cut a weekly report from three hours to one.'], ['Point again', 'Link it back to this job.', 'That is what I would bring to your team.']] },
    ceo: { title: 'Say it like a leader in four parts', steps: [['Headline', 'The problem or the result, with a number.', 'We are losing 40 hours a month to manual reports.'], ['Why it matters', 'What could be lost or won.', 'If we wait, we miss the March launch.'], ['Up to three points', 'First, second, third. Pause after each.', 'The fix, the cost and the risk.'], ['Next step', 'Who does what, by when. Then stop.', 'I recommend we start Monday. I need a yes by Friday.']] },
    asking: { title: 'Ask, do not just answer', steps: [['Prepare four or five', 'Some will be answered before you get there.', 'Saying “no questions” is the only wrong answer.'], ['Be specific', 'Show that you did your research.', 'I saw you opened a second office. How will that change this team?'], ['Ask about success', 'Learn what they really need.', 'What would make someone great in this role after six months?'], ['Ask what comes next', 'It shows you are interested.', 'What are the next steps?']] },
  };
  const lesson = (id, kind) => ({ ...LESSONS[id], ...(kind === 'ceo' ? LESSONS[id].ceo : {}) });

  /* m: Analysis.analyze(a). c: Ceo.analyze(a), only for CEO attempts. */
  function grade(a, m, c) {
    const kind = questionKind(a);
    if (m.wordCount < MIN_WORDS || kind === 'asking') return { kind, score: null, rows: [] };
    const ctx = { a, m, c, kind, t: a.transcript, ignored: a.ignored || [] };
    const rows = PLAN[kind].map(([id, max]) => {
      const r = CHECK[id](ctx), [, level, label] = LEVELS.find(([min]) => r.score >= min - 1e-9);
      return { id, max, points: Math.round(r.score * max), level, label, ...lesson(id, kind), ...r, fix: r.fix || LESSONS[id].fix || lesson(id, kind).how[0] };
    });
    return { kind, rows, score: rows.reduce((n, r) => n + r.points, 0) };
  }

  const api = { MIN_WORDS, PLAN, OUTLINE, LESSONS, questionKind, grade };
  if (typeof module !== 'undefined') module.exports = api; else root.Skills = api;
})(this);
