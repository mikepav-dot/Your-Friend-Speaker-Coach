/* Story tags, CEO Mode prompts and the optional sample attempts. Interview questions are in bank.js. */
const TAGS = ['Leadership', 'Conflict', 'Analysis', 'Client Service', 'Failure/Learning'];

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
  // Practice runs for one question, with fewer fillers each time. No sample stories are created.
  const question = 'Describe a time you dealt with an unhappy customer.';
  const answer = 'Our second-largest client told us they planned to leave after three late reports in a row. Nobody owned the reporting process from start to finish. I asked to take ownership of it. First I called the client to hear exactly which deadlines hurt them most. Then I mapped every step of our process and found that two approvals happened one after the other when they could run side by side. I rebuilt the schedule, wrote a one-page checklist, and sent the client a short status note every Friday. We delivered the next eight reports on time. The client renewed for two years, and my manager rolled the checklist out to four other accounts.';
  const point = 'I retained an unhappy client by taking over a broken process and delivering eight reports on time.';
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
    const body = answer.split(' ').map((w, j) => (j && j % r.every === 0 ? `${r.add[n++ % r.add.length]} ${w}` : w)).join(' ');
    const transcript = `${r.open}\n${body.replace(/([.!?]) /g, '$1\n')}`;
    return {
      id: `sample-attempt-${i + 1}`, sample: true, storyId: '', title: '', question, tag: 'Client/Presentation',
      reference: question, date: now - r.ago * day,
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
  return { stories: [], attempts };
}
