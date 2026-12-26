/* Get Interviews: ways to meet people, messages to copy and a weekly plan. Edit the words here.
   Each tip has its own id, which is how the browser remembers it was done. Keep an id when you change its words. */
const MEET = [
  { key: 'linkedin', name: 'LinkedIn', intro: 'Most recruiters are here every day. Make it easy for them to find you, then say hello first.', tips: [
    ['li-photo', 'Fix your profile first', 'Use a clear, friendly photo. Under your name, say what you want: “Finance student looking for a summer 2027 internship.”'],
    ['li-about', 'Write three honest sentences about yourself', 'Who you are, what you are good at, and what you are looking for.'],
    ['li-open', 'Turn on “Open to Work”', 'You can show it to everyone or only to recruiters. If you have a job now, LinkedIn cannot promise your boss will never see it.'],
    ['li-recruiter', 'Connect with five recruiters', 'Search the company name and “campus recruiter” or “talent acquisition”. Pick people who hire for the job you want.'],
    ['li-note', 'Add a short note when you connect', 'Free accounts only get a few notes a month, with 200 characters each. Save them for the people who matter most.'],
    ['li-alumni', 'Find people from your school', 'Open your school’s LinkedIn page and look for its alumni. A shared school is an easy way to start talking.'],
    ['li-chat', 'Ask for a 15-minute Google Meet', 'Ask to hear about their work. Do not ask for a job in the first message.'],
    ['li-post', 'Post one thing you learned this week', 'A class project, a book or an event. People remember names they keep seeing.'],
    ['li-comment', 'Leave three thoughtful comments', 'Add an idea or a question to posts from people at companies you like. “Great post!” does not count.'],
  ] },
  { key: 'email', name: 'Email', intro: 'A short, kind email to the right person can go further than a hundred applications.', tips: [
    ['em-find', 'Find the recruiter’s email', 'Look at the careers page, the job post, your career center and business cards from events.'],
    ['em-short', 'Email one recruiter today', 'Keep it to five or six sentences: who you are, the job you want, one thing you have done, and one clear question.'],
    ['em-subject', 'Write a subject line they will understand', 'For example: “Junior at State University, question about your audit internship”.'],
    ['em-resume', 'Attach your resume as a PDF', 'Name the file with your own name, like “Maya-Lopez-Resume.pdf”.'],
    ['em-manager', 'Write to someone on the team, too', 'The person who would be your boss may care even more than the recruiter does.'],
    ['em-follow', 'Follow up once after about a week', 'People are busy, and many replies come after the second email. If there is still no answer, move on kindly.'],
  ] },
  { key: 'campus', name: 'Campus', intro: 'If you are a student, companies come to you. Alumni can often use these too, so ask.', tips: [
    ['ca-center', 'Visit your career center', 'Ask two things: “Which companies hire from here?” and “Which alumni could I talk to?”'],
    ['ca-fair', 'Go to the next career fair', 'Choose five companies before you go, and read about them first. Bring printed resumes.'],
    ['ca-info', 'Go to company info sessions', 'Sit near the front and ask one question. Then stay ten minutes after, because that is when the real talking happens.'],
    ['ca-club', 'Join one club in your field', 'Finance, consulting and accounting clubs often bring in recruiters. Offer to help run an event, and you will meet the speakers.'],
    ['ca-prof', 'Talk to two professors', 'Tell them what you are looking for. Many of them used to work in the field and still know people there.'],
    ['ca-handshake', 'Fill in your school’s job board', 'Many schools use Handshake. Recruiters search it, so finish your profile and turn on alerts.'],
    ['ca-case', 'Enter a case competition', 'The judges often work at the firms you want to join, and they see how you think.'],
  ] },
  { key: 'people', name: 'People you know', intro: 'You know more people than you think. They cannot help until you tell them what you are looking for.', tips: [
    ['pe-list', 'Write down 20 people you know', 'Family, neighbors, old bosses, coaches, teammates, classmates and friends’ parents.'],
    ['pe-tell', 'Tell five of them what you want', 'Be exact. “I want an entry-level job in accounting” is easy to help with. “Any job” is not.'],
    ['pe-ask', 'Ask, “Who else should I talk to?”', 'Ask it at the end of every good conversation. One person turns into two.'],
    ['pe-old', 'Say hello to an old boss or coworker', 'They already know how you work. That makes them the best person to speak up for you.'],
    ['pe-friends', 'Ask friends who just got hired', 'Ask how they did it, who they talked to and if their team is hiring.'],
  ] },
  { key: 'person', name: 'In person', intro: 'You never know who you are standing next to. Do not be shy: say hello.', tips: [
    ['in-intro', 'Learn a 20-second hello', 'Your name, what you do, what you are looking for, and a question for them. Practice it out loud first.'],
    ['in-one', 'Introduce yourself to one new person', 'At an event, in line or at the gym. Start with “Hi, I’m…” and ask what they do.'],
    ['in-event', 'Go to one local event a month', 'Look for industry groups, chamber of commerce mornings, library workshops and free meetups.'],
    ['in-volunteer', 'Volunteer for something you care about', 'You meet people from many jobs, and they see you being helpful and on time.'],
    ['in-work', 'Be curious at the job you have now', 'Customers and visitors have jobs, too. A friendly talk at work can open a door.'],
    ['in-name', 'Write down their name right after', 'Add one thing you talked about. Use it when you message them the next day.'],
  ] },
  { key: 'referral', name: 'Referrals', intro: 'A referral is when someone who works at a company tells it about you. It can help a real person look at your resume.', tips: [
    ['re-know', 'Get to know them before you ask', 'Have one good conversation first. People put their own name next to yours, so earn it.'],
    ['re-job', 'Send the exact job link', 'Do the work for them: the link, your resume and two sentences they can copy.'],
    ['re-kind', 'Make it easy to say no', '“If you do not feel comfortable, I completely understand.” It keeps the friendship safe.'],
    ['re-before', 'Ask before you apply', 'At some companies a referral only counts if it comes first. Ask your contact how it works there.'],
    ['re-thanks', 'Tell them what happened', 'Thank them if you get the interview, and also if you do not. People help again when they feel remembered.'],
  ] },
  { key: 'stand', name: 'Stand out', intro: 'You do not have to wait for a job post. Show people what you can do.', tips: [
    ['st-project', 'Make one small thing you can show', 'A one-page look at a company, a spreadsheet, a short slide deck. Send it to someone who would find it useful.'],
    ['st-ten', 'Pick ten companies you really want', 'Follow them, read their news and meet one person at each. Our Companies page can help you choose.'],
    ['st-early', 'Apply in the first few days', 'Many companies read applications as they come in. Set job alerts so you hear early.'],
    ['st-small', 'Look at smaller companies', 'Fewer people apply there, and you can often write straight to the person in charge.'],
    ['st-side', 'Try a side door', 'Part-time, contract, temp and volunteer work can turn into a full-time job.'],
    ['st-match', 'Match your resume to each job', 'Use the same words as the job post, but only when they are true for you.'],
  ] },
];

/* {name} becomes the visitor's name. Words in [brackets] are for them to fill in. */
const MESSAGES = [
  { id: 'connect', title: 'Connect with a recruiter on LinkedIn', when: 'Short enough for LinkedIn’s 200-character limit, if you keep the words you add short.', limit: 200,
    text: 'Hi [their name], I’m {name}, a [student at your school]. I’d love to work in [field] at [company] and would be glad to connect. Thank you!' },
  { id: 'chat', title: 'Ask for a 15-minute Google Meet', when: 'Send it after they accept, or to someone from your school.',
    text: 'Hi [their name],\n\nThank you for connecting. I’m {name}, and I’m learning about careers in [field]. I saw that you [one true thing from their profile], and I would love to hear how you got there.\n\nWould you have 15 minutes for a Google Meet in the next two weeks? I’m free [two days and times], and I’m happy to work around you. I will send the link and a few questions first.\n\nThank you for thinking about it,\n{name}' },
  { id: 'email', title: 'Email a recruiter', when: 'Attach your resume as a PDF.',
    text: 'Subject: [Your year and school], question about [job title]\n\nHi [their name],\n\nMy name is {name}, and I’m [who you are, in a few words]. I’m very interested in the [job title] role at [company] because [one true reason].\n\nIn my last [job, class or project], I [one thing you did and what changed]. I think that would help me do well on your team.\n\nCould you tell me [one clear question, such as when interviews begin]? My resume is attached.\n\nThank you for your time,\n{name}\n[phone number]' },
  { id: 'met', title: 'The day after you meet someone', when: 'Send it within a day, while they still remember you.',
    text: 'Hi [their name],\n\nIt was great to meet you at [event] yesterday. I enjoyed hearing about [one thing you talked about], and it made me want to learn more about [company].\n\nI would love to stay in touch. If you have 15 minutes in the coming weeks, I would like to ask you two questions about [topic].\n\nThank you again,\n{name}' },
  { id: 'follow', title: 'Follow up when nobody answers', when: 'Wait about a week, and send it only once.',
    text: 'Hi [their name],\n\nI know you are busy, so I will keep this short. I wrote last week about [topic], and I’m still very interested.\n\nIf someone else would be better to ask, could you tell me who? And if now is not a good time, I understand.\n\nThank you,\n{name}' },
  { id: 'refer', title: 'Ask for a referral', when: 'Only for someone you have really talked with.',
    text: 'Hi [their name],\n\nThank you again for telling me about your work at [company]. I’m going to apply for this job: [link].\n\nWould you feel comfortable referring me, or telling me the best way to apply? I attached my resume, and here are two sentences you can use:\n\n“[Your name] is [who you are]. They [one thing you did and what changed].”\n\nIf you would rather not, I completely understand. I’m grateful for your help either way.\n\n{name}' },
  { id: 'thanks', title: 'Thank someone after a chat', when: 'Send it the same day.',
    text: 'Hi [their name],\n\nThank you for talking with me today. What you said about [one thing they told you] really helped, and I’m going to [what you will do next].\n\nI will let you know how it goes. If I can ever help you with anything, please ask.\n\n{name}' },
];
/* The message builder. "open" is the first line; {words} are the boxes the visitor fills in. */
const LINKS = [
  { key: 'school', name: 'Same school', small: 'You went to the same place', look: 'Look at the Education part of their profile.', open: 'I saw that we have {school} in common, so I wanted to say hello.', boxes: [['school', 'Which school?', 'State University']] },
  { key: 'place', name: 'Same hometown', small: 'You both know the same town', look: 'Look under their name, and at where they went to school and first worked.', open: 'I noticed that you have ties to {place}. I do too, so your profile made me smile.', boxes: [['place', 'Which place?', 'Toledo']] },
  { key: 'post', name: 'Something they posted', small: 'You read it and liked it', look: 'Scroll to Activity on their profile and really read one post.', open: 'I read your post about {post}. What stayed with me was {thought}.', boxes: [['post', 'What was the post about?', 'your first busy season'], ['thought', 'What stayed with you?', 'how you asked for help early']] },
  { key: 'path', name: 'A path like mine', small: 'They made a move you want to make', look: 'Look at their first few jobs. Did they change fields, or start where you are now?', open: 'I saw that you went from {from} to {to}. I am hoping to make a move like that, too.', boxes: [['from', 'Where did they start?', 'retail'], ['to', 'Where are they now?', 'auditing']] },
  { key: 'friend', name: 'Someone we both know', small: 'A person told you to write', look: 'LinkedIn shows the connections you share. Ask that person first if you can use their name.', open: '{friend} said you would be a great person to talk to.', boxes: [['friend', 'Who told you to write?', 'Professor Lee']] },
  { key: 'event', name: 'An event', small: 'You saw or met them there', look: 'Think about talks, fairs and info sessions you went to.', open: 'I was at {event}, and I liked what you said about {said}.', boxes: [['event', 'Which event?', 'the fall career fair'], ['said', 'What did they talk about?', 'learning from mistakes']] },
  { key: 'hobby', name: 'Same interest', small: 'A club, a sport or a cause', look: 'Look at Volunteering, Interests and clubs on their profile.', open: 'I noticed that we both care about {hobby}. It is always nice to find someone else who does.', boxes: [['hobby', 'What do you both care about?', 'coaching youth soccer']] },
  { key: 'work', name: 'Nothing in common yet', small: 'That is okay. We will use their work', look: 'Pick one real thing they did, and say why you noticed it.', open: 'I was reading about your work on {work}, and I noticed it because {why}.', boxes: [['work', 'What did they work on?', 'helping small banks'], ['why', 'Why did you notice it?', 'my family runs a small shop']] },
];
const ASKS = [
  { key: 'chat', name: 'A 15-minute chat', small: 'Hear how they got started', text: 'I would love to hear how you got started in {field}. Would you have 15 minutes for a Google Meet in the next two weeks? I am happy to work around your schedule.' },
  { key: 'question', name: 'One question', small: 'The easiest one for them to answer', text: 'May I ask you one question? {question} Even a one-line answer would help me a lot.' },
  { key: 'connect', name: 'Just to connect', small: 'Say hello and stay in touch', text: 'I am learning about {field} and would love to stay in touch.' },
];
const EXAMPLES = [
  { who: 'You share a school', text: 'Hi Jordan,\n\nI saw that you studied at State University and were in the accounting club. I’m Maya, a junior there now, and I’m in the club, too.\n\nHow did you decide between audit and tax? I’m trying to choose, and I would love to hear what helped you. Would you have 15 minutes for a Google Meet next week?\n\nThank you,\nMaya', why: 'It names two real things they share, and the question is easy to answer.' },
  { who: 'You read their post', text: 'Hi Sam,\n\nYour post about your first busy season made me laugh, and it helped me. I had never thought about asking for feedback every Friday, so I tried it at my part-time job this week.\n\nI’m Maya, and I start interviewing for audit jobs this fall. What is one thing you wish you had asked in your interviews?\n\nThank you for sharing it,\nMaya', why: 'It shows they read the post and used the idea. People love to hear that.' },
  { who: 'They changed careers, and you want to', text: 'Hi Dana,\n\nI noticed you worked in restaurants for five years before moving into consulting. I’m a shift manager now, and I would like to make a similar move.\n\nWhich part of restaurant work helped you most in your first year? I would be grateful for even a short answer.\n\nThank you,\nMaya', why: 'It tells Dana, “I see how far you came.” It asks for advice, not a job.' },
  { who: 'You met for two minutes', text: 'Hi Chris,\n\nWe met at the career fair yesterday. I was the one who asked about the training program, and you told me about your first client.\n\nI looked up the program last night, and the part about working on small teams is just what I want. May I ask you two quick questions about it this week?\n\nThank you,\nMaya', why: 'It helps Chris remember them, and it shows they did something with the talk.' },
];

const WEEK = [['Monday', 'Pick three companies and find two people at each.'], ['Tuesday', 'Send three messages or emails.'], ['Wednesday', 'Comment on three posts, and share one thing you learned.'], ['Thursday', 'Go to one event, or call one person you know.'], ['Friday', 'Follow up, say thank you, and write down who you met.']];
/* What to do before, during and after the interview */
const PREP = [
  ['The week before', ['<b>Read the job description again.</b> Underline the skills it repeats, and use those same words when they are true for you.', '<b>Research four things:</b> yourself, the job, the company and the industry. Start with the company’s About page and recent news.', '<b>Prepare three or four stories.</b> Match each one to a skill in the job description, and include one about a mistake and what you learned.', '<b>Look up your interviewer.</b> A shared school, city or interest gives you something real to talk about.']],
  ['The day before', ['<b>Do a mock interview</b> with someone who will be honest. Ask what you do with your hands, eyes and voice.', '<b>Practice your opening out loud.</b> First impressions form quickly, so know your first two sentences well.', '<b>Choose your clothes.</b> Go one step dressier than people wear there. Clean, comfortable and a good fit matter most.', '<b>Prepare four or five questions to ask.</b> Specific ones show you did your research.']],
  ['In the room', ['<b>Arrive 10 to 15 minutes early.</b>', '<b>Treat it as a good conversation,</b> not a test. They are hoping you are the right person, and you are deciding about them too.', '<b>Listen, then build on what they said.</b> If they look lost, ask: “Am I giving you what you need?”', '<b>If you stumble, keep going.</b> Answer the next question as if it were the first.', '<b>No direct experience?</b> Say so simply, then show how fast you learned something similar.']],
  ['On video or phone', ['<b>Look at the camera, not the screen.</b> That is how you make eye contact.', '<b>Put light on your face</b> and keep the background tidy.', '<b>Test your internet, microphone and battery</b> an hour before.', '<b>On the phone,</b> keep short notes nearby and put extra energy in your voice.']],
  ['At the end and after', ['<b>Close with one sentence</b> on why you want the job and why you fit it.', '<b>Ask what the next steps are.</b>', '<b>Send a thank-you within 24 hours.</b> Mention one thing you talked about.']],
];
const CHAT_ASK = ['How did you get your first job in this field?', 'What does a normal day look like for you?', 'What do you wish you had known when you started?', 'What makes a new person stand out on your team?', 'What would you do now if you were me?', 'Who else do you think I should talk to?'];

const Meet = (() => {
  const KEY = 'speaker-coach-meet', all = MEET.flatMap((g) => g.tips.map((t) => t[0]));
  let done = [];
  const load = () => { done = []; try { const s = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(s)) done = s.filter((id) => all.includes(id)); } catch { /* start fresh */ } };
  load();
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(done)); } catch { toast('Your browser would not save this. Your ticks last until you close the page.'); } };
  const fillIn = (m) => m.text.replaceAll('{name}', Name.get() || '[your name]');
  const pretty = (m) => esc(fillIn(m)).replace(/\[[^\]]+\]/g, (x) => `<mark>${x}</mark>`);
  const count = () => { const n = done.length; return `<b>${n} of ${all.length} done.</b> ${!n ? 'Pick one small thing and do it today.' : n < 5 ? 'You started. That is the hardest part.' : n < 15 ? 'Good work. Each one is a door you opened yourself.' : n < all.length ? 'Look at you go. People are getting to know your name.' : 'You did all of them. Now keep in touch with everyone you met.'}`; };
  const card = (g) => `<section class="card"><h3>${g.name}</h3><p>${g.intro}</p><div class="todo">${g.tips.map(([id, t, x]) => `<label><input type="checkbox" name="meet" value="${id}" ${done.includes(id) ? 'checked' : ''}><span><b>${t}</b> ${x}</span></label>`).join('')}</div></section>`;
  /* One part at a time. The address says which one: #meet/ways/email is the Email ideas, and #meet/write/ask is one question in the message builder. */
  const PARTS = [['start', 'Start today'], ['ways', 'Meet people'], ['build', 'Write a message'], ['hello', 'Make a plan'], ['day', 'Interview day']];
  const INSIDE = ['write', 'messages', 'finished']; // these open from “Write a message”
  const at = () => { const [, p, g] = location.hash.split('/'), part = PARTS.some(([k]) => k === p) ? p : INSIDE.includes(p) ? 'build' : 'start'; return { part, inside: INSIDE.includes(p) ? p : '', id: g, group: part === 'ways' ? MEET.find((x) => x.key === g) || MEET[0] : null }; };
  /* Every screen in order. The ideas are split into one screen for each kind. */
  const SCREENS = PARTS.flatMap(([k, t]) => (k === 'ways' ? MEET.map((g) => [`ways/${g.key}`, g.name]) : [[k, t]]));
  const where = () => { const { part, group } = at(); return SCREENS.findIndex(([k]) => k === (group ? `ways/${group.key}` : part)); };
  const foot = () => { const i = where(), b = SCREENS[i - 1], n = SCREENS[i + 1]; return `<div class="step-foot">${b ? `<a class="btn big" href="#meet/${b[0]}">Back</a>` : ''}${n ? `<a class="btn primary big" href="#meet/${n[0]}">Next: ${n[1]}</a>` : '<a class="btn big" href="#meet/start">Back to the start</a>'}</div>`; };
  const list = () => { const g = at().group; return `<nav class="kinds-nav" aria-label="Kind of idea">${MEET.map((x) => `<a class="chip" href="#meet/ways/${x.key}" ${x === g ? 'aria-current="page"' : ''}>${x.name}</a>`).join('')}</nav>
    <div class="meet-one">${card(g)}</div>
    <div class="meet-bar"><p id="meetCount" aria-live="polite">${count()}</p><div class="meter" aria-hidden="true"><i id="meetFill" style="width:${(done.length / all.length) * 100}%"></i></div></div>`; };
  /* The message builder asks one question per screen. What you type is kept only until you close the page. */
  const build = { link: '', ask: '', v: {} }, ASK_STEPS = ['share', 'ask', 'them', 'you'];
  const linkNow = () => LINKS.find((l) => l.key === build.link), askNow = () => ASKS.find((a) => a.key === build.ask);
  const LABEL = { them: 'their name', who: 'who you are', field: 'field', question: 'your question', name: 'your name' };
  const boxes = (step) => (step === 'them' ? [['them', 'Their first name', 'Jordan'], ...linkNow().boxes]
    : [...(Name.get() ? [] : [['name', 'Your first name', 'Maya']]), ['who', 'Who are you, in a few words?', 'a junior studying finance'], build.ask === 'question' ? ['question', 'What do you want to ask?', 'How did you choose between audit and tax?'] : ['field', 'What kind of work do you want?', 'consulting']]);
  function fill(text) {
    const words = { ...build.v, name: Name.get() || build.v.name }, label = (k) => LABEL[k] || linkNow().boxes.find((b) => b[0] === k)[1].replace('?', '').toLowerCase();
    const tidy = (k, x) => (k === 'question' ? x.replace(/([^.?!])$/, '$1?') : x.replace(/[.,]+$/, ''));
    return text.replace(/\{(\w+)\}/g, (x, k) => { const w = (words[k] || '').replace(/[[\]]/g, '').replace(/\s+/g, ' ').trim(); return w ? tidy(k, w) : `[${label(k)}]`; });
  }
  const message = () => fill(`Hi {them},\n\n${linkNow().open} I’m {name}, {who}.\n\n${askNow().text}\n\nThank you,\n{name}`);
  const part = (step) => fill(step === 'them' ? `Hi {them},\n\n${linkNow().open}` : `I’m {name}, {who}.\n\n${askNow().text}\n\nThank you,\n{name}`);
  const mark = (s) => esc(s).replace(/\[[^\]]+\]/g, (x) => `<mark>${x}</mark>`);
  const tiles = (list, act, on) => `<div class="pick-grid two-line">${list.map((x) => `<button class="pick-tile" data-act="${act}" data-val="${x.key}" aria-pressed="${x.key === on}"><b>${x.name}</b><small>${x.small}</small></button>`).join('')}</div>`;
  /* The question to show. A question that needs an earlier answer sends you to that one first. */
  const stepNow = () => { const s = at().id || 'share'; return !build.link ? 'share' : s === 'share' ? s : !build.ask ? 'ask' : [...ASK_STEPS, 'done'].includes(s) ? s : 'share'; };
  const form = (step) => `<form class="card maker" id="maker" data-step="${step}"><div class="blanks">${boxes(step).map(([k, l, eg]) => `<label><span>${l}</span><input name="mb-${k}" data-k="${k}" value="${esc(build.v[k] || '')}" placeholder="Example: ${esc(eg)}" maxlength="160" autocomplete="off"></label>`).join('')}</div>
      <button class="btn primary big" type="submit">${step === 'them' ? 'Next' : 'See my message'}</button></form>
    <div class="so-far"><h3>${step === 'them' ? 'How it starts' : 'How it ends'}</h3><p class="msg-text" id="soFar">${mark(part(step))}</p></div>`;
  const ASKED = {
    share: () => ['What do you share with this person?', 'Pick one. It gives you an easy first line.', tiles(LINKS, 'meet-link', build.link)],
    ask: () => ['What would you like from them?', `Pick one. ${Guides.tip('meet')}`, tiles(ASKS, 'meet-ask', build.ask)],
    them: () => ['Tell me about them.', `<b>Where to look:</b> ${linkNow().look}`, form('them')],
    you: () => ['Now, tell me about you.', 'A few words are enough.', form('you')],
    done: () => {
      const m = message(), gap = ['them', 'you'].find((k) => /\[/.test(part(k)));
      return gap ? ['Almost done.', 'The yellow words still need to be filled in.', `<div class="made"><p class="msg-text">${mark(m)}</p><a class="btn big" href="#meet/write/${gap}">Fill in the yellow words</a><button class="btn big plain" data-act="meet-built">Copy it anyway</button></div>`]
        : ['Your message is ready.', 'Read it out loud once. If it does not sound like you, change it.', `<div class="made"><p class="msg-text">${mark(m)}</p><button class="btn big" data-act="meet-built">Copy my message</button><p class="fits">${m.length > 200 ? 'Then paste it into an email or a LinkedIn message. It is too long for the note on a free connection request.' : 'Then paste it into LinkedIn. It is short enough for a connection note.'}</p></div>`];
    },
  };
  const writing = () => {
    const step = stepNow(), i = ASK_STEPS.indexOf(step), [title, text, body] = ASKED[step](), back = step === 'done' ? 'you' : ASK_STEPS[i - 1];
    return `<div class="write"><div class="write-top"><span class="step-n">${step === 'done' ? (/\[/.test(message()) ? 'Nearly there' : 'Finished') : `Question ${i + 1} of 4`}</span><a class="btn" href="#meet/build">Close</a></div><div class="write-bar" aria-hidden="true">${ASK_STEPS.map((_, n) => `<i class="${step === 'done' || n <= i ? 'on' : ''}"></i>`).join('')}</div>
      <h1 class="step-h" tabindex="-1">${title}</h1><p class="sub">${text}</p>${body}<div id="copyBox"></div>
      <div class="step-foot"><a class="btn big" href="#meet/${back ? `write/${back}` : 'build'}">Back</a>${step === 'done' ? '<button class="btn big" data-act="meet-new">Write to someone else</button>' : ''}</div></div>`;
  };
  document.addEventListener('input', (e) => { const k = e.target.dataset?.k, f = e.target.closest('#maker'); if (!k || !f) return; build.v[k] = e.target.value; $('#soFar').innerHTML = mark(part(f.dataset.step)); });
  document.addEventListener('submit', (e) => { if (e.target.id !== 'maker') return; e.preventDefault(); location.hash = `#meet/write/${e.target.dataset.step === 'them' ? 'you' : 'done'}`; });
  const h = (title, text) => `<h2 class="meet-h step-h" tabindex="-1">${title}</h2><p class="sub">${text}</p>`;
  const SHOW = {
    day: () => `${h('Get ready for the real interview', 'Open the part you need.')}<section class="prep">${PREP.map(([t, list], i) => `<details name="prep" ${i ? '' : 'open'}><summary>${t}</summary><ul>${list.map((x) => `<li>${x}</li>`).join('')}</ul></details>`).join('')}</section>`,
    start: () => `<div class="play"><section class="meet-start"><h2 class="step-h" tabindex="-1">No interviews yet? Do these three things today.</h2><ol>
      <li><b>Message one person</b><span>Answer four quick questions and we write it with you.</span></li>
      <li><b>Tell one person you know</b><span>Say exactly what job you are looking for.</span></li>
      <li><b>Find one event to go to</b><span>On campus, online or in your town.</span></li></ol><a class="btn primary big" href="#meet/write">Write a message now</a></section>${Figures.scene('meet')}</div>`,
    ways: () => `${h('Ways to meet people', 'Tick what you have done. You do not need them all, and you can start anywhere.')}<div id="meetList">${list()}</div>`,
    build: () => `${h('Who do you want to write to?', 'Pick one. We help you with the words.')}
    <section class="meet-start write-new"><h3>Someone new</h3><p>Answer four quick questions, and we put the message together for you.</p><a class="btn primary big" href="#meet/write${build.link ? '/them">Keep going with my message' : '">Start my message'}</a></section>
    <h3 class="meet-sub">Or copy one that is ready</h3>
    <div class="pick-grid">${MESSAGES.map((m) => `<a class="pick-tile" href="#meet/messages/${m.id}">${m.title}</a>`).join('')}<a class="pick-tile any" href="#meet/finished">Show me good examples</a></div>`,
    finished: () => `${h('What a good message looks like', 'These people are made up. Borrow the idea, not the words, and only say things that are true.')}
    <div class="versus"><section class="card"><h3>Easy to ignore</h3><p>“Hi, I am looking for a job. Please see my resume and let me know if you have any openings.”</p><p class="muted">It could go to anyone, and it asks for a lot.</p></section><section class="card yes"><h3>Easy to answer</h3><p>“Hi Jordan, I saw that you were in the accounting club at State University. I’m in it now! How did you choose between audit and tax?”</p><p class="muted">It could only be for Jordan, and it takes a minute to answer.</p></section></div>
    <div class="egs">${EXAMPLES.map((x) => `<section class="card"><h4>${x.who}</h4><p class="msg-text">${esc(x.text)}</p><p><b>Why it works:</b> ${x.why}</p></section>`).join('')}</div>
    <section class="card keep"><h3>Turn one message into a real connection</h3><ol><li><b>Answer fast.</b> When they reply, write back within a day and say thank you.</li><li><b>Do what they said.</b> Read the book or try the tip, then tell them how it went.</li><li><b>Give something back.</b> Share an article they would like, or congratulate them on good news.</li><li><b>Say hello when you need nothing.</b> A short note every couple of months keeps it real.</li></ol></section>`,
    messages: () => { const m = MESSAGES.find((x) => x.id === at().id); return m ? `${h(m.title, m.when)}<div class="made"><p class="msg-text">${pretty(m)}</p><button class="btn big" data-act="meet-copy" data-id="${m.id}">Copy this message</button><p class="fits">Change the yellow words before you send it.</p></div>` : SHOW.build(); },
    hello: () => `${h('Practice, then make a plan', 'Say hello out loud a few times here, and the real one will feel easier.')}<section class="firm-try" id="hello"><div><h2>Feeling shy? Practice your hello.</h2><p>Say your name, what you do, what you are looking for, and ask a question. Do it here three times, and the real one will feel easier.</p></div><button class="btn" data-act="meet-practice">Practice your hello</button></section>
    <div class="meet-two" id="more"><section class="card"><h3>What to ask in a 15-minute chat</h3><ul>${CHAT_ASK.map((q) => `<li>${q}</li>`).join('')}</ul><p>Listen more than you talk, and end on time.</p></section>
      <section class="card"><h3>A simple week</h3><dl class="week">${WEEK.map(([d, t]) => `<div><dt>${d}</dt><dd>${t}</dd></div>`).join('')}</dl></section>
      <section class="card"><h3>When nobody answers</h3><p>It happens to everyone, and it is almost never about you. People are busy, or the timing is wrong. Send the next one. You only need one person to say yes.</p></section>
      <section class="card"><h3>Stay safe</h3><p>A real employer will not ask you to pay to get a job, or send you a check and ask for some of it back. Do not share your bank or Social Security number with someone who just messaged you. If you are not sure, contact the company through its own website.</p></section></div>
    <section class="firm-src"><h2>Where this comes from</h2><p>Most of this is common career advice in our own words. We checked these parts in December 2026:</p><ul>${[['LinkedIn: notes when you connect', 'https://www.linkedin.com/help/linkedin/answer/a563153'], ['LinkedIn: Open to Work', 'https://www.linkedin.com/help/linkedin/answer/a507508/let-recruiters-know-you-re-open-to-work'], ['Federal Trade Commission: job scams', 'https://consumer.ftc.gov/articles/job-scams'], ['University of Illinois: career conversations', 'https://careercenter.illinois.edu/informational_interviews']].map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener noreferrer">${t}<span class="sr"> (opens in a new tab)</span></a></li>`).join('')}</ul></section>`,
  };
  function page() {
    if (Guides.intro('meet') && !location.hash.includes('/')) return Guides.html('meet');
    const { part, inside } = at(), i = PARTS.findIndex(([k]) => k === part);
    if (inside === 'write') return writing();
    return `${Guides.intro('meet') ? '' : Guides.html('meet')}<nav class="meet-parts" aria-label="Steps"><ol>${PARTS.map(([k, t]) => `<li><a href="#meet/${k}" ${k === part ? 'aria-current="step"' : ''}>${t}</a></li>`).join('')}</ol><p>Step ${i + 1} of ${PARTS.length}: <b>${PARTS[i][1]}</b></p></nav>
    <div class="meet-step">${SHOW[inside || part]()}</div><div id="copyBox"></div>${inside ? '<div class="step-foot"><a class="btn big" href="#meet/build">Back to all messages</a></div>' : foot()}`;
  }
  document.addEventListener('change', (e) => {
    if (e.target.name !== 'meet') return;
    done = e.target.checked ? [...new Set([...done, e.target.value])] : done.filter((x) => x !== e.target.value); keep();
    $('#meetCount').innerHTML = count(); $('#meetFill').style.width = `${(done.length / all.length) * 100}%`;
  });
  return {
    page, load, total: all.length,
    refresh: () => { if ($('#meetList')) $('#meetList').innerHTML = list(); },
    actions: {
      'meet-copy': (b) => copyText(fillIn(MESSAGES.find((m) => m.id === b.dataset.id)), 'Copied. Paste it, then change the words in brackets.'),
      'meet-link': (b) => { build.link = b.dataset.val; location.hash = '#meet/write/ask'; },
      'meet-ask': (b) => { build.ask = b.dataset.val; location.hash = '#meet/write/them'; },
      'meet-new': () => { const { name, who, field } = build.v; Object.assign(build, { link: '', ask: '', v: { name, who, field } }); location.hash = '#meet/write/share'; },
      'meet-built': () => copyText(message(), message().includes('[') ? 'Copied. Fill in the yellow words, now in brackets, before you send it.' : 'Copied. Paste it and send it.'),
      'meet-practice': () => { Object.assign(setups.coach, { mode: 'question', q: { tag: '', text: 'Introduce yourself to a recruiter you just met at an event.' }, step: 'ready', cat: '' }); go('coach'); },
    },
  };
})();
