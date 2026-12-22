/* Resume mode: turns resume text into questions. Pure functions, no DOM. Runs only in this browser. */
(function (root) {
  'use strict';

  const BULLET = /^\s*(?:[•●▪▫■□◦‣⁃∙·○➢➤►✓❖§*\uF0A7\uF0B7\uF076\uF0D8]|[-–—](?=\s)|o(?=\s+[A-Z]))\s*/;
  const HEADINGS = [
    ['experience', /^(?:(?:work|professional|relevant|related|industry|leadership|research|internship|other|additional|consulting|teaching)\s+(?:and\s+\w+\s+)?)?(?:experiences?|employment|employment history|work history|internships?|career history)$/i],
    ['projects', /^(?:(?:selected|academic|personal|key|relevant|course|technical|class|other)\s+)?projects?(?:\s+experience)?$/i],
    ['experience', /^(?:leadership|activities|extracurriculars?|extracurricular activities|volunteer(?:ing)?|volunteer (?:work|experience)|community (?:service|involvement)|involvement|campus involvement|leadership (?:and|&) \w+|activities (?:and|&) \w+)$/i],
    ['other', /^(?:education|skills|technical skills|skills (?:and|&) .+|summary|professional summary|profile|objective|about(?: me)?|certifications?|licenses?(?: (?:and|&) certifications?)?|awards?|honou?rs?|awards (?:and|&) .+|honou?rs (?:and|&) .+|publications?|interests|languages|references|coursework|relevant coursework|contact|additional information|education (?:and|&) .+|certifications (?:and|&) .+)$/i],
  ];
  const MONTH = '(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?|spring|summer|fall|autumn|winter)';
  const POINT = `(?:${MONTH}\\.?,?\\s+(?:19|20)\\d\\d|\\d{1,2}/(?:19|20)?\\d\\d|(?:19|20)\\d\\d|${MONTH}\\.?(?=\\s*[-–—]))`;
  const DATES = new RegExp(`\\(?\\b${POINT}(?:\\s*(?:[-–—]|to)\\s*(?:${POINT}|present|current|now|today))?\\)?`, 'gi');
  const ROLE = /\b(?:analyst|intern|internship|manager|engineer|associate|assistant|consultant|director|lead|leader|developer|accountant|auditor|coordinator|specialist|officer|president|vice president|treasurer|secretary|captain|tutor|teacher|instructor|administrator|supervisor|representative|advisor|adviser|designer|scientist|researcher|bookkeeper|cashier|server|barista|clerk|founder|co-founder|head|chair|volunteer|fellow|controller|partner|strategist|planner|mentor|ambassador|technician|nurse|agent|owner|editor|writer|member|receptionist|trainee|apprentice)\b/i;
  const PLACE = /^(?:[A-Z][\p{L}.'’ -]+,\s*(?:[A-Z]{2}|[A-Z][\p{L} ]+)(?:\s+\d{5})?|remote|hybrid)$/u;
  const IRREGULAR = { led: 'leading', built: 'building', rebuilt: 'rebuilding', ran: 'running', wrote: 'writing', made: 'making', grew: 'growing', won: 'winning', cut: 'cutting', drove: 'driving', taught: 'teaching', sold: 'selling', kept: 'keeping', set: 'setting', oversaw: 'overseeing', brought: 'bringing', found: 'finding', held: 'holding', gave: 'giving', took: 'taking', began: 'beginning', met: 'meeting', spoke: 'speaking', chose: 'choosing', sent: 'sending', put: 'putting', undertook: 'undertaking' };

  const tidy = (s) => s.replace(/[\u00A0\u2000-\u200B]/g, ' ').replace(/ +/g, ' ').trim();
  const gerund = (w) => {
    const k = w.toLowerCase();
    if (IRREGULAR[k]) return IRREGULAR[k];
    if (/ied$/.test(k)) return k.slice(0, -3) + 'ying';
    if (/[a-z]{2}ed$/.test(k) && !/eed$/.test(k)) return k.slice(0, -2) + 'ing';
    return null;
  };
  function headingOf(line) {
    const t = tidy(line).replace(/[:_\s]+$/, '').replace(/^((?:[A-Z] )+[A-Z])$/, (m) => m.replace(/ /g, '')); // "S K I L L S"
    if (!t || t.length > 45) return null;
    const hit = HEADINGS.find(([, re]) => re.test(t));
    return hit ? hit[0] : null;
  }
  const hasDate = (line) => { DATES.lastIndex = 0; return DATES.test(line); };

  /* -> [{ type: 'experience' | 'projects', name, role, org, bullets: [] }] */
  function parse(text) {
    const lines = String(text || '').split(/\r?\n/).map((l) => l.replace(/[\u00A0\u2000-\u200B]/g, ' ').trimEnd()).filter((l) => l.trim());
    const longest = Math.max(0, ...lines.map((l) => l.length));
    const entries = [];
    let section = null, head = [], entry = null, inBullet = false, lastLen = 0;
    const open = () => {
      if (!head.length) return;
      entry = { type: section, ...nameOf(head, section), bullets: [] };
      entries.push(entry); head = [];
    };
    for (const line of lines) {
      const h = headingOf(line);
      if (h) { open(); section = h === 'other' ? null : h; entry = null; inBullet = false; continue; }
      if (!section) continue;
      const marked = BULLET.test(line), body = tidy(line.replace(BULLET, ''));
      if (!body) { inBullet = marked; if (marked) { open(); entry?.bullets.push(''); } continue; }
      const verbLed = !line.includes('\t') && body.length > 35 && !hasDate(body) && !!gerund(body.split(/\s/)[0]);
      if (inBullet && !marked && !hasDate(line) && !line.includes('\t') && entry && entry.bullets.length) {
        // A wrapped line: it starts in lower case, or the line above was full width.
        const last = entry.bullets.length - 1, open_ = !/[.!?]$/.test(entry.bullets[last]);
        if (!entry.bullets[last] || (open_ && (/^[\p{Ll}\d$(&%]/u.test(body) || (lastLen > longest * 0.8 && !verbLed && !(ROLE.test(body) && body.length < 60))))) {
          entry.bullets[last] = tidy(`${entry.bullets[last]} ${body}`); lastLen = line.length; continue;
        }
      }
      if (marked || verbLed) {
        open();
        if (!entry) { entry = { type: section, name: '', role: '', org: '', bullets: [] }; entries.push(entry); }
        entry.bullets.push(body); inBullet = true;
      } else { head.push(line); inBullet = false; }
      lastLen = line.length;
    }
    open();
    return entries.map((e) => ({ ...e, bullets: e.bullets.filter((b) => b.length > 12) })).filter((e) => e.name || e.bullets.length);
  }
  function nameOf(head, section) {
    const parts = head.slice(-3).flatMap((l) => l.replace(DATES, '\t').split(/\t|\s[|•·]\s|\s[–—-]\s|\s{3,}/))
      .map((p) => tidy(p).replace(/^[,;|–—-]+|[,;|–—:-]+$/g, '').trim()).filter((p) => p.length > 1 && !PLACE.test(p) && !/^[\W\d]+$/.test(p));
    if (section === 'projects') return { name: parts[0] || '', role: '', org: '' };
    let role = parts.find((p) => ROLE.test(p)) || '', org = parts.find((p) => p !== role) || '';
    // "Financial Analyst, Acme Corp" or "Analyst at Acme" on one line
    const split = role.match(/^(.+?)(?:,\s+|\s+at\s+|\s+@\s+)(.+)$/);
    if (split && !org) {
      const [a, b] = [split[1], split[2]];
      if (ROLE.test(a)) { role = a; if (!PLACE.test(b)) org = b; } else { role = b; org = a; }
    }
    return { name: role && org ? `${role}, ${org}` : role || org, role, org };
  }

  /* The main clause of a bullet, short enough to say in a question. */
  function brief(bullet, max = 14, whole = false) {
    const full = bullet.replace(/[.;,\s]+$/, '');
    const t = whole ? full : full.split(/;\s|,\s(?=resulting|which|leading|saving|reducing|increasing|improving|enabling|allowing|and\s)|\s(?=resulting in|which\s)/)[0];
    const w = t.split(' ');
    return w.length > max ? w.slice(0, max).join(' ').replace(/[,\s]+(?:and|the|a|an|of|to|for|with|in|by|from|on|that)?$/i, '') + '…' : t;
  }
  function numbersIn(bullet) {
    const re = /(?:[$€£]\s?\d[\d,]*(?:\.\d+)?\s?(?:k|m|mm|bn?|thousand|million|billion)?\+?|\d[\d,]*(?:\.\d+)?\s?(?:%|percent)|\d[\d,]*(?:\.\d+)?x|\d[\d,]*(?:\.\d+)?\s?(?:k|million|billion|thousand)?\+?(?:\s+[\p{L}-]+)?)(?![\p{L}\d])/giu;
    return [...bullet.matchAll(re)].filter((m) => !/[\p{L}\d.]/u.test(bullet[m.index - 1] || '')).map((m) => m[0].trim())
      .filter((n) => /[$€£%+]|percent|\dx$|million|billion|thousand/i.test(n) || (parseFloat(n.replace(/,/g, '')) >= 10 && !/^(?:19|20)\d\d\b/.test(n) && /\p{L}/u.test(n)))
      .slice(0, 2);
  }

  function questions(text) {
    const out = [], seen = new Set();
    const add = (group, q) => { const k = q.toLowerCase(); if (!seen.has(k)) { seen.add(k); out.push({ group, text: q }); } };
    const an = (r) => (/^(?:lead|head|co-?founder|founder|president|vice president|treasurer|secretary|captain|chair)\b/i.test(r) ? r : `${/^[aeiou]/i.test(r) ? 'an' : 'a'} ${r}`);
    for (const e of parse(text)) {
      const group = e.name || (e.type === 'projects' ? 'Projects' : 'Experience');
      if (e.type === 'projects') {
        if (e.name) { add(group, `Walk me through ${e.name}.`); add(group, `What would you do differently if you started ${e.name} again?`); }
      } else if (e.name) {
        add(group, e.role && e.org ? `Walk me through your work as ${an(e.role)} at ${e.org}.` : e.role ? `Walk me through your work as ${an(e.role)}.` : `Walk me through your time at ${e.org}.`);
        add(group, `What was your biggest contribution ${e.org ? `at ${e.org}` : `as ${an(e.role)}`}?`);
      }
      for (const b of e.bullets) {
        const short = brief(b), [first, ...words] = short.split(' '), g = gerund(first), rest = [...words];
        // "Designed and launched" -> "designing and launching"
        if (g && rest[0] === 'and' && rest[1]) rest[1] = gerund(rest[1]) || rest[1];
        // "Tested the files and documented the findings" -> "testing the files and documenting the findings"
        for (let i = 2; g && i < rest.length - 1; i++) if (rest[i - 1] === 'and' && /^(?:the|an?|our|all|new|over|[$\d].*)$/.test(rest[i + 1])) rest[i] = gerund(rest[i]) || rest[i];
        add(group, g && rest.length ? `What was the hardest part of ${g} ${rest.join(' ')}?` : `What was the hardest part of “${short}”?`);
        for (const n of numbersIn(b)) add(group, `How did you get ${n}? Your resume says: “${brief(b, 30, true)}”`);
      }
    }
    return out;
  }

  /* Text pasted from Claude -> clean questions. */
  function parseList(pasted) {
    let lines = String(pasted || '').split(/\r?\n/);
    if (lines.filter((l) => l.trim()).length === 1) lines = pasted.split(/\s+(?=\d{1,2}[.)]\s)/);
    const items = lines.map((l) => {
      const raw = l.trim().replace(/^>\s*/, '').replace(/[*_`]{1,3}(?=\S)|(?<=\S)[*_`]{1,3}/g, '');
      const m = raw.match(/^(?:\(?(\d{1,3})[.):]|q\d{1,3}[.:)]|[-•*–])\s*(.*)$/i);
      return { listed: !!m, text: tidy(m ? m[2] : raw).replace(/^["“](.*)["”]$/, '$1') };
    }).filter((x) => x.text && !/^#/.test(x.text));
    const anyListed = items.some((x) => x.listed), seen = new Set();
    return items.filter((x) => (anyListed ? x.listed : /\?$/.test(x.text) || /^(?:tell|walk|describe|explain|give|talk|share|imagine|suppose)\b/i.test(x.text)))
      .map((x) => x.text).filter((t) => t.length > 8 && t.length <= 400 && !seen.has(t.toLowerCase()) && seen.add(t.toLowerCase())).slice(0, 100);
  }

  /* Email, phone and links are not needed to write questions, so they are left out of the copy. */
  const withoutContacts = (t) => String(t).replace(/\S+@\S+\.\w+/g, '').replace(/(?:https?:\/\/|www\.)\S+|\b(?:linkedin|github)\.com\/\S*/gi, '')
    .replace(/(?:\+?\d{1,3}[\s.-]?)?\(?\b\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/g, '').replace(/^[\s|•·,]+$/gm, '').replace(/\n{3,}/g, '\n\n').trim();

  function claudePrompt(text, role) {
    return `You are an experienced interviewer. Read my resume and write 15 interview questions tailored to it.

Rules:
- Ask about specific jobs, projects, numbers and choices in my resume, not generic questions.
- Mix easy openers, deep follow-ups on my results, and two or three that test a gap or weak spot.
- Keep each question under 30 words, the way an interviewer would say it out loud.
- Reply with only a simple numbered list, 1 to 15, one question per line. No headings, no notes, no bold.
${role ? `\nThe role I am preparing for: ${role}\n` : ''}
MY RESUME
"""
${withoutContacts(text).replace(/\t/g, '   ')}
"""`;
  }

  /* pdf.js text items -> lines. Wide gaps on a line become tabs, so dates split from job titles. */
  function linesFromItems(items) {
    const lines = []; let cur = null;
    for (const it of items) {
      if (typeof it.str !== 'string') continue;
      const x = it.transform[4], y = it.transform[5], h = it.height || Math.abs(it.transform[3]) || 10;
      if (!it.str.trim()) { if (cur && Math.abs(y - cur.y) <= h * 0.5 && it.str) cur.space = true; continue; }
      if (cur && Math.abs(y - cur.y) <= Math.max(h, cur.h) * 0.5 && x >= cur.x - h) {
        const gap = x - cur.x;
        cur.text += (gap > h * 2.2 && !BULLET.test(cur.text + ' ') ? '\t' : gap > h * 0.18 || cur.space ? ' ' : '') + it.str;
      } else { cur = { text: it.str, y, h }; lines.push(cur); }
      cur.x = x + it.width; cur.space = false;
    }
    return lines.map((l) => l.text.trimEnd());
  }

  const api = { parse, questions, parseList, claudePrompt, withoutContacts, linesFromItems };
  if (typeof module !== 'undefined') module.exports = api; else root.Resume = api;
})(this);
