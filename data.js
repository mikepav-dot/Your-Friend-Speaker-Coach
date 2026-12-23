/* Story tags, CEO Mode prompts and the optional sample attempts. Interview questions are in bank.js. */
const TAGS = ['Leadership', 'Conflict', 'Analysis', 'Client Service', 'Failure/Learning'];

/* CEO Mode prompts by topic. "think" helps people pick a real project of their own to talk about. */
const CEO_TOPICS = {
  'Project updates': { think: 'something you worked on for more than a week', prompts: [
    'Your client’s CEO asks: “Where does the project stand?” Answer in under 90 seconds.',
    'Present the results of a finished project to the client’s leadership team.',
    'Give a one-minute update on a project that is going well. What should leaders know?',
    'Your project is halfway done. Say what is finished, what is left and what could go wrong.',
    'The CEO asks: “What did we get for all this work?” Answer with results, not tasks.',
    'A new executive just joined. Explain your project to someone who knows nothing about it.',
    'Tell the leadership team the one thing you need from them to finish on time.',
    'Explain what your team learned from a project, and what you will do differently next time.',
    'The CEO asks: “How do you know it is working?” Name the signs you watch.',
    'Close out a project: what changed, who made it happen and what comes next.',
  ] },
  'Recommendations': { think: 'a time you had to choose between two or more options', prompts: [
    'Recommend one priority for next quarter, and say what you would stop doing.',
    'Two departments want different things. Tell the leadership team what you recommend.',
    'Recommend one change that would make customers happier, and explain why it comes first.',
    'The CEO asks: “What would you do if you were me?” Give one clear answer.',
    'You have two good options and money for one. Say which you choose and why.',
    'Recommend stopping a project that people like but that is not working.',
    'A competitor just did something new. Tell the CEO if you should follow, and why.',
    'Recommend fixing a small problem now, before it becomes a big one.',
    'You do not have all the facts yet. Say what you would decide today, and what could change your mind.',
    'Suggest a small test before a big decision. Say what you would try and what you want to learn.',
  ] },
  'Money and value': { think: 'work that saved money or time, or brought in customers', prompts: [
    'Make the case for a new investment to a skeptical finance chief.',
    'The finance chief asks: “Why should we pay for this?” Answer in one minute.',
    'You have to cut 10% from your budget. Say what goes, what stays and why.',
    'Explain how your work saves the company time or money. Use one number.',
    'Ask for one more person on your team, and say what the company gets in return.',
    'Sales are down this quarter. Tell the CEO what you think is happening and what to do first.',
    'Explain what it costs to do nothing about a problem you have seen.',
    'A client says your price is too high. Explain the value without cutting the price.',
    'The CEO asks: “Which customers matter most to us, and why?” Give your view.',
    'A project cost more than planned. Explain why, and say if it was still worth it.',
  ] },
  'Hard conversations': { think: 'a time something went wrong, or you had to say no', prompts: [
    'Explain to a client why the timeline moved, and what they gain from the change.',
    'A client asks to add to the scope. Say no, and offer a better path.',
    'Tell the CEO about a mistake your team made, and how you are fixing it.',
    'You missed a goal. Say it plainly, explain why and share the plan.',
    'The CEO likes an idea that you think is wrong. Disagree with respect.',
    'A big client is unhappy and wants to leave. What do you say in the first minute?',
    'An executive asks a question you cannot answer. Show how you would handle it.',
    'Tell a leader that their favorite project should wait, and why.',
    'You must give bad news to the board. Start with the news, then the plan.',
    'Someone in the meeting says: “We tried this before and it failed.” Answer them.',
  ] },
  'Leading people': { think: 'a time other people had to work together or change what they did', prompts: [
    'Your team is tired after a hard few months. Tell them what comes next and why it matters.',
    'Announce a big change to the whole company. Say why, what changes and what stays the same.',
    'Two teams keep blaming each other. Tell them what you need from both.',
    'The CEO asks: “Is your team strong enough for this?” Answer honestly.',
    'Thank a team for its work in a way that shows what they really changed.',
    'Convince a team that does not report to you to help with your project.',
    'You are taking over a team. Introduce yourself and your first priority.',
    'People are worried that a new tool will replace them. What do you say?',
    'Tell the CEO about someone on your team who should get a bigger role, and why.',
    'The CEO asks: “What is getting in your team’s way?” Name one thing and how to fix it.',
  ] },
  'Quick explanations': { think: 'something you know well that other people find hard to follow', prompts: [
    'You have one minute with the CEO in the elevator. What is your team working on, and why?',
    'Open a client presentation: explain the problem, what they have now, and why it matters.',
    'Explain a technical decision to an executive who only cares about the outcome.',
    'The CEO has 30 seconds before a call. Give the headline of your project.',
    'Explain one chart or number to a leader who has never seen it before.',
    'Your slides will not load. Give the main point of your presentation without them.',
    'The CEO cuts in and says: “Get to the point.” Say it in three sentences.',
    'Explain a new technology to leaders. Say what it can do for them, and what it cannot.',
    'A leader asks: “Why should I care about this?” Answer from their side.',
    'End a presentation: repeat the main point, and ask for one decision.',
  ] },
};
const CEO_PROMPTS = Object.entries(CEO_TOPICS).flatMap(([cat, t]) => t.prompts.map((text) => ({ tag: '', cat, text })));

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
