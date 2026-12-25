/* Question list and the optional sample data. */
const TAGS = ['Leadership', 'Conflict', 'Analysis', 'Client Service', 'Failure/Learning'];

const QUESTIONS = [
  ['Leadership', 'Tell me about a time you led a team through a difficult project.'],
  ['Leadership', 'Describe a situation where you had to motivate people who did not report to you.'],
  ['Leadership', 'Give me an example of a time you took charge without being asked.'],
  ['Leadership', 'Tell me about a time you had to make an unpopular decision.'],
  ['Leadership', 'Describe a time you helped someone on your team improve.'],
  ['Conflict', 'Tell me about a time you disagreed with your manager.'],
  ['Conflict', 'Describe a conflict with a coworker and how you resolved it.'],
  ['Conflict', 'Tell me about a time you had to work with someone difficult.'],
  ['Conflict', 'Give me an example of a time you persuaded someone who strongly disagreed with you.'],
  ['Analysis', 'Tell me about a time you used data to make a decision.'],
  ['Analysis', 'Describe a complex problem you solved and how you approached it.'],
  ['Analysis', 'Tell me about a time you had to decide with incomplete information.'],
  ['Analysis', 'Give me an example of an insight you found that others had missed.'],
  ['Client Service', 'Tell me about a time you went above and beyond for a client.'],
  ['Client Service', 'Describe a time you dealt with an unhappy customer.'],
  ['Client Service', 'Tell me about a time you had to deliver bad news to a client.'],
  ['Client Service', 'Give me an example of how you built trust with a new client.'],
  ['Failure/Learning', 'Tell me about a time you failed.'],
  ['Failure/Learning', 'Describe a mistake you made and what you learned from it.'],
  ['Failure/Learning', 'Tell me about the toughest feedback you have received.'],
  ['Failure/Learning', 'Describe a time you had to learn something quickly.'],
  ['Failure/Learning', 'Tell me about a goal you missed and what you did next.'],
].map(([tag, text]) => ({ tag, text }));

const CEO_PROMPTS = [
  'Your client’s CEO asks: “Where does the project stand?” Answer in under 90 seconds.',
  'Open a client presentation: explain the problem, what they have now, and why it matters.',
  'Recommend one priority for next quarter, and say what you would stop doing.',
  'Explain to a client why the timeline moved, and what they gain from the change.',
  'Make the case for a new investment to a skeptical finance chief.',
  'A client asks to add to the scope. Say no, and offer a better path.',
  'Present the results of a finished project to the client’s leadership team.',
  'Explain a technical decision to an executive who only cares about the outcome.',
  'Two departments want different things. Tell the leadership team what you recommend.',
  'You have one minute with the CEO in the elevator. What is your team working on, and why?',
].map((text) => ({ tag: '', text }));

function sampleData() {
  const day = 86400000, now = Date.now();
  const stories = [
    {
      id: 'sample-1', title: 'Saved a client account at risk of leaving', tags: ['Client Service', 'Leadership'],
      situation: 'Our second-largest client told us they planned to leave after three late reports in a row. I was the newest analyst on the account, and nobody owned the reporting process from start to finish.',
      action: 'I asked to take ownership of it. First I called the client to hear exactly which deadlines hurt them most. Then I mapped every step of our process and found that two approvals happened one after the other when they could run side by side. I rebuilt the schedule, wrote a one-page checklist, and sent the client a short status note every Friday.',
      result: 'We delivered the next eight reports on time. The client renewed for two years, and my manager rolled the checklist out to four other accounts.',
    },
    {
      id: 'sample-2', title: 'Resolved a roadmap dispute with data', tags: ['Conflict', 'Analysis'],
      situation: 'Sales and engineering disagreed about which feature to build next, and planning had stalled for two weeks.',
      action: 'I met each side separately to understand the concern behind the position. I pulled six months of support tickets and lost-deal notes, scored both features on revenue and effort, and shared the draft with both leads before the group meeting so nobody was surprised.',
      result: 'The group agreed in one meeting. The feature shipped in seven weeks and reduced related support tickets by thirty percent.',
    },
    {
      id: 'sample-3', title: 'Launched too early and learned to test first', tags: ['Failure/Learning'],
      situation: 'In my second year I led the launch of a new onboarding flow for our mobile app. The team had worked on it for almost three months, and I was proud of the design. Leadership wanted it live before the end of the quarter, and I was eager to show that I could hit an ambitious date. Two teammates suggested a small trial with a limited group of users first, and I told them we did not have the time.',
      action: 'We released it to everyone on a Monday morning. By Wednesday, sign-up completion had dropped by a fifth, because a required permission screen confused people on older phones. I told my director the same day, explained that skipping the trial had been my decision, and recommended that we roll back. Then I sat with the support team to read every complaint, watched ten recorded sessions, and rewrote the confusing screen with a designer. This time I set up a trial with five percent of users, agreed on the numbers that would tell us to stop or continue, and shared those numbers with the whole team before we started.',
      result: 'The second version raised completion by twelve percent compared with the original flow. More importantly, I changed how I work. Every launch I have led since then starts with a small trial and a written stop rule, and I now ask the quietest person in the room what could go wrong before I commit to a date.',
    },
  ].map((s, i) => ({ ...s, sample: true, createdAt: now - (30 - i) * day, updatedAt: now - (30 - i) * day }));

  // Practice runs for the first sample story, built from its text with fewer fillers each time.
  const s = stories[0];
  const point = 'I saved our second-largest client account by taking over a broken reporting process.';
  const slow = 'So basically last year we had this client that was kind of unhappy with us.';
  const runs = [
    { ago: 18, open: slow, every: 9, wpm: 112, add: ['um', 'like', 'you know', 'uh', 'I think', 'sort of', 'basically'] },
    { ago: 14, open: slow, every: 13, wpm: 121, add: ['um', 'uh', 'like', 'maybe', 'you know'] },
    { ago: 10, open: slow, every: 17, wpm: 119, add: ['um', 'like', 'I think', 'uh'] },
    { ago: 6, open: point, every: 24, wpm: 134, add: ['um', 'you know', 'uh'] },
    { ago: 3, open: point, every: 31, wpm: 131, add: ['um', 'uh', 'I guess'] },
    { ago: 1, open: point, every: 52, wpm: 142, add: ['um', 'uh'] },
  ];
  const attempts = runs.map((r, i) => {
    let n = 0;
    const body = `${s.situation} ${s.action} ${s.result}`.split(' ')
      .map((w, j) => (j && j % r.every === 0 ? `${r.add[n++ % r.add.length]} ${w}` : w)).join(' ');
    const transcript = `${r.open}\n${body.replace(/([.!?]) /g, '$1\n')}`;
    return {
      id: `sample-attempt-${i + 1}`, sample: true, storyId: s.id, title: s.title, question: '', tag: '',
      reference: `${s.title} ${s.action} ${s.result}`, date: now - r.ago * day,
      durationSec: Math.round((Analysis.countWords(transcript) / r.wpm) * 60), transcript, ignored: [],
    };
  });

  // CEO Mode runs. [1.2s] marks a pause.
  const ceoRuns = [
    [9, 40, 'So um we built a new dashboard for the client and I entered all of the old data and then I tested it and fixed the reports that were you know broken [3.6s] uh and then I sent it to everyone [0.8s] I think they like it and it basically works.'],
    [5, 44, 'The client was losing time on manual reports. [1.1s] So I built a dashboard and got the team to test it with three departments. [0.9s] Now they have one place to see every order, which means um managers get answers faster. [2.4s] It saves about 10 hours a week. [0.7s] I think we should keep going.'],
    [2, 52, 'The client was losing two days every week to manual reports, and customers were waiting. [1.2s] We decided our priority was one shared view of orders instead of five separate tools. [1.4s] I aligned sales and finance on that plan and got the team to deliver it in six weeks. [1.0s] Now the business has one dashboard that every manager trusts. [1.3s] As a result, they save $40,000 a year and answer customers the same day. [0.9s] That is in support of the bigger goal, which is to grow without adding staff.'],
  ];
  ceoRuns.forEach(([ago, durationSec, marked], i) => attempts.push({
    id: `sample-ceo-${i + 1}`, sample: true, kind: 'ceo', storyId: '', title: '', question: CEO_PROMPTS[6].text, tag: '',
    reference: CEO_PROMPTS[6].text, date: now - ago * day, durationSec, ignored: [], ...Ceo.fromMarked(marked),
  }));
  return { stories, attempts };
}
