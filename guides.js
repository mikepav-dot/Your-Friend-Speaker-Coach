/* The host of each section: what they say, and how they are drawn. Edit the words in GUIDES. */
const Guides = (() => {
  const GUIDES = {
    stories: { page: 'Stories', head: 'Your best answers already happened.', name: 'Rosa', job: 'I help you collect your stories.',
      lead: 'Your stories are real experiences you can reuse to answer many interview questions.',
      steps: ['Think of something that <b>really happened</b> to you at work, at school or as a volunteer.', 'Write it in three short parts: the situation, what you did, and how it turned out.', 'Mark the questions it can answer, so it is ready when you practice.'],
      tip: 'Small stories count. Solving one problem for one person is enough.' },
    coach: { page: 'Coach', head: 'Practice like it’s the real thing.', name: 'Marcus', job: 'I run your interview practice.',
      lead: 'Answer real interview questions out loud, as if I were the one interviewing you.',
      steps: ['Pick a question, or let the app choose one for you.', 'Take a breath, then answer with a <b>real example from your own life</b>. Aim for under 90 seconds.', 'Read your scorecard, choose one thing to fix, and go again.'],
      tip: 'Not sure what to say? Write one story in Stories first, then practice it here.' },
    resume: { page: 'Resume', head: 'Know your own resume cold.', name: 'Priya', job: 'I turn your resume into questions.',
      lead: 'Interviewers ask about what is on your resume. Practice those questions before they do.',
      steps: ['Add your resume as a PDF, or paste the text.', 'Look through the questions made from your own jobs, projects and numbers.', 'Choose one to practice, and answer with <b>what really happened</b>.'],
      tip: 'Your resume is read inside your browser. It is not uploaded anywhere.' },
    ceo: { page: 'CEO Mode', head: 'Talk so leaders listen.', name: 'Diane', job: 'I play the CEO.',
      lead: 'This mode is for people with <b>some real experience</b>, who have been in situations like these. Practice being short, clear and about results.',
      steps: ['Pick a prompt. It sets the scene, and there is no right answer to find.', 'Answer about <b>a real project of your own</b>. Work is best, and a big school or volunteer project can count, too. Pretend I am asking about that one.', 'Say what changed, what you chose not to do, and why it matters. Pause instead of saying “um”.'],
      tip: 'If a prompt does not match anything you have done, skip it and pick another. In a real interview, only tell true stories.' },
    cards: { flow: true, steps_too: true, page: 'Flashcards', head: 'One small idea at a time.', name: 'June', job: 'I keep the flashcards.',
      lead: 'Learn one small idea at a time about speaking, listening and leading.',
      steps: ['Read the card. Some are short stories and some are tips.', 'Say what you think the lesson is <b>out loud</b>, then flip the card to check.', 'Choose “Got it” or “Still learning”. The ones you are still learning wait for you in their own pile.'],
      tip: 'Try one card a day, and use its idea in a real conversation.' },
    companies: { flow: true, page: 'Companies', get head() { return `<span class="big-n">${firmsPlus()}</span> companies to choose from.`; }, get extra() { return `${firmsPlus()} to choose from`; }, name: 'Omar', job: 'I know the companies.',
      lead: 'Find a place that fits you. Learn what each company really does, in plain words, before you apply or interview.',
      steps: ['Choose what you like, such as numbers or technology, to see companies that may suit you.', 'Open a company and read what it does, how it makes money and what it values.', 'Save the ones you like, then <b>practice saying why you want to work there</b>.'],
      tip: 'In the interview, name one true thing about the company and link it to your own story.' },
    meet: { flow: true, page: 'Get Interviews', head: 'Create your own opportunities.', name: 'Leo', job: 'I help you meet people.',
      lead: 'The best chances often come from people, not job posts. You never know what one hello can lead to.',
      steps: ['Choose one idea from the list and <b>do it today</b>. Small counts.', 'Find something you share with a person, and <b>write them a short message</b> with our builder.', 'Tick it off, then do one more tomorrow. <b>Do not be shy.</b> Most people like to help.'],
      tip: 'Ask people for advice, not for a job. Advice is easy to give, and it often leads to more.' },
    progress: { page: 'Progress', head: 'Watch yourself get better.', name: 'Kai', job: 'I track how you improve.',
      lead: 'See whether you are getting better from one try to the next.',
      steps: ['Record at least two answers, so there is something to compare.', 'Watch the charts. Fewer filler words is better, and under 1:30 is the goal.', 'Open an old attempt to see what to fix, then practice it once more.'],
      tip: 'Do not chase a perfect score. One small fix each time is plenty.' },
  };

  const line = (d, c, w = 3) => `<path fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;
  const fill = (d, c) => `<path fill="${c}" d="${d}"/>`;
  const dots = (list, c) => list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('');
  const BODY = 'M150 350c0-54 14-68 52-79l56-15h64l56 15c38 11 52 25 52 79Z';
  const MAN = 'M239 140c0-30 20-44 51-44s51 14 51 44v44c0 18-5 32-15 42-9 9-19 16-36 16s-27-7-36-16c-10-10-15-24-15-42Z';
  const WOMAN = 'M242 142c0-30 18-44 48-44s48 14 48 44v40c0 18-6 31-16 41-9 9-18 15-32 15s-23-6-32-15c-10-10-16-23-16-41Z';

  const PEOPLE = {
    stories: { bg: '#ff9d7e', skin: '#dda076', shade: '#c5835a', line: '#96583a', brow: '#3a1f17', eye: '#4a2c1c', woman: true, smile: 'open',
      back: dots([[240, 118, 26], [226, 146, 25], [221, 176, 25], [226, 206, 24], [238, 230, 20], [340, 118, 26], [354, 146, 25], [359, 176, 25], [354, 206, 24], [342, 230, 20], [262, 96, 26], [290, 88, 27], [318, 96, 26]], '#4b271d'),
      front: dots([[248, 122, 14], [262, 109, 15], [280, 103, 15], [299, 103, 15], [317, 108, 15], [332, 121, 14], [241, 138, 10], [339, 138, 10]], '#613426') + line('M256 88c6-6 14-9 22-9M296 80c8 1 15 4 21 9M225 140c1-7 4-12 9-16', '#86503b'),
      outfit: fill(BODY, '#ffb62e') + fill('M256 256h68l-14 94h-40Z', '#fffdf9') + line('M256 258l14 92M324 258l-14 92', '#b97c17'),
      prop: fill('M216 300c26-8 50-6 74 6 24-12 48-14 74-6v52c-26-8-50-6-74 6-24-12-48-14-74-6Z', '#17658a') + fill('M222 295c24-7 46-5 68 6v50c-22-11-44-13-68-6ZM358 295c-24-7-46-5-68 6v50c22-11 44-13 68-6Z', '#fffdf9') + line('M233 306c16-3 31-1 46 5M233 318c16-3 31-1 46 5M233 330c12-2 24-1 34 2M347 306c-16-3-31-1-46 5M347 318c-16-3-31-1-46 5', '#9fb0ba', 2.5) + '<ellipse cx="219" cy="325" rx="13" ry="10" fill="#dda076"/><ellipse cx="361" cy="325" rx="13" ry="10" fill="#c5835a"/>' },
    coach: { bg: '#ffd166', skin: '#8d5b3d', shade: '#71452d', line: '#4a2a1a', brow: '#1c1310', eye: '#24140d', smile: 'beard', cheek: '#b5623f',
      front: fill('M238 152c-6-42 12-66 52-66s58 24 52 66c-3-16-6-25-13-31-24-8-54-8-78 0-7 6-10 15-13 31Z', '#1f1613') + line('M258 97c8-4 18-6 28-6', '#4a372e'),
      beard: fill('M239 176c1 42 15 65 51 68 36-3 50-26 51-68-5 13-9 20-17 23-11-5-22-6-34-6s-23 1-34 6c-8-3-12-10-17-23Z', '#1f1613'),
      outfit: fill(BODY, '#1fa396') + fill('M255 256l35 34 35-34-9-6h-52Z', '#8d5b3d') + fill('M250 256l38 38-24 18-22-50ZM330 256l-38 38 24 18 22-50Z', '#136a62') + line('M259 262c4 26 14 44 28 54M321 262c-4 26-12 42-26 54', '#fffdf9', 3.5) + '<rect x="270" y="314" width="30" height="15" rx="4" fill="#e8b93c"/><circle cx="300" cy="324" r="11" fill="#e8b93c"/><circle cx="300" cy="324" r="4" fill="#8a6510"/>',
      prop: '<rect x="378" y="240" width="12" height="12" rx="3" fill="#15222b"/><circle cx="384" cy="276" r="28" fill="#15222b"/><circle cx="384" cy="276" r="21" fill="#fffdf9"/>' + fill('M384 276v-17a17 17 0 1 1-17 17Z', '#f58a70') + line('M384 276v-13', '#15222b') + fill('M352 350c-2-24 2-38 10-48 8-8 30-8 42-2 8 6 10 26 8 50Z', '#8d5b3d') + line('M366 304c10-4 24-4 34 0M364 315c11-4 27-4 40 0', '#4a2a1a', 2.5) },
    resume: { bg: '#ffb8a3', skin: '#c68a60', shade: '#ad7149', line: '#7c4a2c', brow: '#1d1412', eye: '#2b1810', woman: true, smile: 'closed', glasses: true,
      back: fill('M234 144c-14 46-18 96-8 146 20 10 108 10 128 0 10-50 6-100-8-146Z', '#211715'),
      front: fill('M238 188c-14-58 2-98 52-98s66 40 52 98c-3-34-16-58-48-76-30 16-50 42-56 76Z', '#2f211d') + line('M262 104c-10 9-16 20-18 34M318 104c10 9 16 20 18 34', '#5a423a'),
      outfit: fill(BODY, '#3fa86a') + fill('M258 256l32 50 32-50Z', '#c68a60') + fill('M254 254l36 58-20 10-26-60ZM326 254l-36 58 20 10 26-60Z', '#2c7f4d'),
      prop: '<g transform="rotate(7 378 290)"><rect x="338" y="238" width="80" height="102" rx="5" fill="#fffdf9"/><circle cx="354" cy="256" r="8" fill="#8fd0cd"/>' + line('M370 252h34M370 261h22', '#17658a', 3.5) + line('M348 278h58M348 288h58M348 298h42M348 314h58M348 324h48', '#a9b8c1', 3) + '</g>' + fill('M326 350c-2-18 4-32 14-36 12-4 22 0 23 6 0 5-6 7-11 8 5 3 6 8 2 12 2 4 1 8-2 10Z', '#c68a60') },
    ceo: { bg: '#9dcbff', skin: '#f1c6a8', shade: '#dfa684', line: '#a9694c', brow: '#8b8f94', eye: '#2f5d7c', woman: true, smile: 'closed', lips: '#b4434a',
      back: fill('M234 142c-16 40-18 72-8 92 10 8 24 6 32-2h64c8 8 22 10 32 2 10-20 8-52-8-92Z', '#aab2b9'),
      front: fill('M236 194c-12-62 2-106 56-106 50 0 64 46 52 106-3-30-8-48-19-60-26 0-52-6-68-20-11 20-18 46-21 80Z', '#cfd5da') + line('M262 108c14 12 34 18 58 18M270 98c14 10 32 15 50 16', '#a3abb3'),
      outfit: fill(BODY, '#e8483f') + fill('M256 256h68l-34 72Z', '#fffdf9') + fill('M256 254l34 78-18 18-34-80ZM324 254l-34 78 18 18 34-80Z', '#b9322b') + dots([[266, 262, 4], [273, 269, 4], [281, 274, 4], [290, 276, 4], [299, 274, 4], [307, 269, 4], [314, 262, 4]], '#f4efe6'),
      over: dots([[239, 200, 5], [341, 200, 5]], '#f4efe6'),
      prop: fill('M208 318h164l12 34H196Z', '#8f573c') + fill('M214 314h152l8 30H206Z', '#c98a5f') + '<text x="290" y="337" text-anchor="middle" font-family="Lora, Georgia, serif" font-weight="700" font-size="24" letter-spacing="3" fill="#2b170d">CEO</text>' },
    cards: { bg: '#ffd166', skin: '#f6cfb2', shade: '#e6ad8a', line: '#b06a48', brow: '#a04a22', eye: '#3f6b4a', woman: true, smile: 'open',
      back: fill('M330 96c34-14 62 8 58 44-3 26-18 40-14 68-24-10-34-34-32-60 1-18-4-34-12-52Z', '#b9532a') + fill('M234 148c-6 24-4 44 4 62h104c8-18 10-38 4-62Z', '#a04a22'),
      front: fill('M238 180c-12-56 4-94 52-94s64 38 52 94c-2-26-10-44-26-56-18 2-40-2-54-10-10 14-20 34-24 66Z', '#c9602f') + line('M262 104c14 8 32 12 50 11M280 93c10 5 20 8 32 9', '#e58a58') + '<circle cx="336" cy="104" r="8" fill="#17658a"/>',
      over: dots([[254, 190, 1.6], [261, 187, 1.6], [259, 194, 1.6], [321, 187, 1.6], [328, 190, 1.6], [323, 194, 1.6], [287, 188, 1.4]], '#c47a52'),
      outfit: fill(BODY, '#1fb0a2') + fill('M256 254c8 26 60 26 68 0l8 6c-10 34-74 34-84 0Z', '#138378') + fill('M262 252c8 20 48 20 56 0Z', '#f6cfb2'),
      prop: '<g stroke="#15323e" stroke-width="2"><rect x="238" y="276" width="54" height="76" rx="6" fill="#8fd0cd" transform="rotate(-20 290 350)"/><rect x="263" y="270" width="54" height="76" rx="6" fill="#fffdf9"/><rect x="288" y="276" width="54" height="76" rx="6" fill="#f58a70" transform="rotate(20 290 350)"/></g>' + line('M274 290h32M274 301h32M274 312h20', '#17658a', 3.5) + fill('M262 352c0-14 10-22 28-22s28 8 28 22Z', '#f6cfb2') },
    companies: { bg: '#8fd3e0', skin: '#b97f55', shade: '#9c6540', line: '#6d4227', brow: '#17110f', eye: '#2a1a12', smile: 'open', cheek: '#d9724f',
      front: fill('M238 156c-8-38 8-62 52-62s60 24 52 62c-3-12-6-20-12-26-10-10-26-8-40-14-12 8-26 6-36 14-9 6-12 14-16 26Z', '#1d1614') + line('M256 108c8-6 17-8 27-8M296 102c10 0 19 4 26 10', '#54423a'),
      outfit: fill(BODY, '#2f86c5') + fill('M256 256h68l-34 66Z', '#fffdf9') + fill('M256 254l34 72-18 18-34-74ZM324 254l-34 72 18 18 34-74Z', '#1f669b') + fill('M283 268h14l4 9-6 6 5 34-10 12-10-12 5-34-6-6Z', '#e8a02f'),
      prop: '<g transform="translate(-22 0)"><rect x="344" y="244" width="50" height="106" rx="4" fill="#fffdf9"/><rect x="392" y="276" width="34" height="74" rx="4" fill="#ffd166"/>' + [0, 1, 2, 3].map((r) => [352, 365, 378].map((x) => `<rect x="${x}" y="${254 + r * 17}" width="8" height="10" rx="1.500" fill="#2f7f97"/>`).join('')).join('') + [0, 1, 2].map((r) => [398, 410].map((x) => `<rect x="${x}" y="${285 + r * 17}" width="7" height="10" rx="1.500" fill="#9b4a16"/>`).join('')).join('') + '</g>' + fill('M320 350c-2-16 4-26 16-29 14-3 26 1 27 7 0 5-6 7-12 8 5 3 6 8 2 11 2 2 1 3 0 3Z', '#b97f55') },
    meet: { bg: '#ffd166', skin: '#d9a074', shade: '#c08457', line: '#8a5532', brow: '#3a2015', eye: '#35503a', smile: 'open',
      front: dots([[244, 128, 15], [252, 110, 17], [268, 98, 18], [288, 92, 19], [309, 96, 18], [326, 107, 17], [336, 127, 15], [262, 116, 12], [280, 112, 12], [300, 112, 12], [318, 118, 12], [240, 146, 8], [340, 146, 8]], '#4a2a1b') + line('M262 96c4-5 9-8 15-9M296 88c7 0 13 2 18 6M246 116c1-4 3-7 6-10M322 104c5 3 8 7 10 11', '#74472f'),
      outfit: fill(BODY, '#19a3bd') + fill('M254 256h72l-18 94h-36Z', '#fffdf9') + fill('M252 256l26 94h-34ZM328 256l-26 94h34Z', '#13647a') + '<g transform="translate(25 -12) rotate(-4 226 312)"><rect x="196" y="292" width="62" height="42" rx="6" fill="#fffdf9"/><path fill="#cf2a74" d="M196 298a6 6 0 0 1 6-6h50a6 6 0 0 1 6 6v10h-62Z"/><text x="227" y="304.500" text-anchor="middle" font-family="Lora, Georgia, serif" font-weight="700" font-size="11" fill="#fff">HELLO</text><text x="227" y="326" text-anchor="middle" font-family="Lora, Georgia, serif" font-weight="700" font-size="15" fill="#2b170d">Leo</text></g>',
      prop: fill('M352 350c-4-22-6-40-2-54l34-2c6 18 8 36 6 56Z', '#13647a') + fill('M349 300c-6-14-8-26-6-34l-6-22c-1-7 8-9 10-3l7 19-1-28c0-8 10-8 11 0l2 27 5-26c2-7 11-5 10 2l-4 27 8-17c3-6 11-3 9 4l-9 30c-1 9-3 15-3 22Z', '#d9a074') + line('M354 262l1 8M366 260v9M377 262l-2 8', '#8a5532', 2.5) },
    progress: { bg: '#ffc36b', skin: '#efc095', shade: '#dba476', line: '#a86c42', brow: '#1a1a20', eye: '#2a1b14', smile: 'open',
      front: fill('M238 158c-10-34-4-60 12-68l4 6c6-12 20-20 36-18l-2 6c12-8 30-6 40 4l-4 4c18 8 26 32 18 66-3-14-6-22-10-28-6 2-10-2-12-8-6 6-14 6-20 0-8 8-18 8-26 2-6 8-14 12-22 10-6 6-11 14-14 24Z', '#1f1f28') + line('M262 98c6-6 13-9 21-9M298 92c8 0 15 3 20 8', '#4b4b5c'),
      outfit: fill(BODY, '#ff7a54') + fill('M254 254c8 24 64 24 72 0l8 5c-10 34-78 34-88 0Z', '#d2532f') + fill('M260 252c8 18 52 18 60 0Z', '#efc095'),
      prop: '<rect x="222" y="284" width="136" height="80" rx="9" fill="#15222b"/><rect x="230" y="292" width="120" height="66" rx="4" fill="#fffdf9"/><rect x="242" y="330" width="16" height="22" fill="#8fd0cd"/><rect x="266" y="322" width="16" height="30" fill="#55aeb8"/><rect x="290" y="312" width="16" height="40" fill="#1b8a80"/><rect x="314" y="301" width="16" height="51" fill="#17658a"/>' + line('M242 320l22-9 24-8 24-7', '#f58a70', 3.5) + '<ellipse cx="222" cy="324" rx="12" ry="10" fill="#efc095"/><ellipse cx="358" cy="324" rx="12" ry="10" fill="#dba476"/>' },
  };

  /* Everyone has their own expression: eyes (left and right), where they look, eyebrows, mouth */
  const LOOKS = {
    stories: { eyes: ['wide'], look: [2, 0], brows: 'M253 150c7-8 16-9 24-4M303 146c8-5 17-4 24 4', mouth: 'telling' },
    coach: { eyes: ['open'], look: [0, 1], brows: 'M252 150c9-3 18 0 26 7M302 157c8-7 17-10 26-7', mouth: 'grit' },
    resume: { eyes: ['open'], look: [4, 0], brows: 'M254 154c7-4 15-4 22-1M303 145c7-7 17-6 23 1', mouth: 'smirk' },
    ceo: { eyes: ['calm'], look: [0, 0], brows: 'M254 158c7-4 15-5 23-2M304 152c7-6 15-6 22-1', mouth: 'calm' },
    cards: { eyes: ['open', 'wink'], look: [1, 0], brows: 'M254 151c7-8 16-8 22-3M304 158c7-3 15-3 21 0', mouth: 'cheeky' },
    companies: { eyes: ['open'], look: [4, -3], brows: 'M253 151c8-7 17-7 25-2M302 147c8-6 18-6 26 1', mouth: 'dream' },
    meet: { eyes: ['happy'], look: [0, 0], brows: 'M252 153c8-7 18-8 26-3M302 150c8-5 18-4 26 3', mouth: 'laugh' },
    progress: { eyes: ['star'], look: [0, 0], brows: 'M251 149c7-9 18-11 27-6M302 143c9-5 20-3 27 6', mouth: 'amazed' },
  };
  /* The pieces of a head, shared by the round portraits here and the big scenes in figures.js */
  function parts(id) {
    const p = PEOPLE[id], x = LOOKS[id];
    const ears = p.brow === '#8b8f94' ? '#3b3f45' : p.brow;
    const lash = (cx) => (p.woman ? line(cx < 290 ? `M${cx - 11} 172l-5-4` : `M${cx + 11} 172l5-4`, '#2a1c17', 2.5) : '');
    const EYES = {
      open: (cx, [dx, dy] = [0, 0]) => `<path fill="#fff" d="M${cx - 11} 174c4-11 18-11 22 0-4 7-18 7-22 0Z"/><circle cx="${cx + dx}" cy="${172.5 + dy}" r="5.600" fill="${p.eye}"/><circle cx="${cx + dx + 1.8}" cy="${170.4 + dy}" r="1.900" fill="#fff"/>${line(`M${cx - 11} 173c4-10 18-10 22 0`, ears)}${lash(cx)}`,
      wide: (cx, [dx, dy] = [0, 0]) => `<ellipse cx="${cx}" cy="173" rx="12" ry="12.500" fill="#fff"/><circle cx="${cx + dx}" cy="${173 + dy}" r="6.400" fill="${p.eye}"/><circle cx="${cx + dx + 2}" cy="${170.5 + dy}" r="2.200" fill="#fff"/>${line(`M${cx - 12} 169c4-11 20-11 24 0`, ears)}${lash(cx)}`,
      calm: (cx) => `<path fill="#fff" d="M${cx - 11} 174h22c-4 7-18 7-22 0Z"/><path fill="${p.eye}" d="M${cx - 5} 174h11a5.500 5.500 0 0 1-11 0Z"/>${line(`M${cx - 12} 174h24`, ears, 3.5)}${lash(cx)}`,
      happy: (cx) => line(`M${cx - 12} 177c4-12 20-12 24 0`, ears, 4.5),
      wink: (cx) => line(`M${cx - 12} 172c6 7 18 7 24 0`, ears, 4.5) + line(`M${cx + 12} 172l5-3M${cx + 8} 176l4 4`, ears, 3),
      star: (cx) => `<circle cx="${cx}" cy="173" r="13.500" fill="#fff"/><path fill="#f29a1f" d="M${cx} 162l3.300 7.200 7.900.9-5.900 5.300 1.600 7.800-6.900-3.900-6.900 3.900 1.600-7.800-5.900-5.300 7.900-.9Z"/>`,
    };
    const eyes = EYES[x.eyes[0]](266, x.look) + EYES[x.eyes[1] || x.eyes[0]](314, x.look);
    const brow = line(x.brows, p.brow, p.woman ? 4.5 : 6);
    const lip = p.lips || '#7d2f2a', inside = '#7a1f28', tongue = '#f0788a';
    const mouth = {
      telling: `<ellipse cx="290" cy="213" rx="13" ry="14" fill="${inside}"/><path fill="${tongue}" d="M280 221c5-5 15-5 20 0-4 8-16 8-20 0Z"/>`,
      grit: `<path fill="#fff" stroke="${lip}" stroke-width="3" stroke-linejoin="round" d="M263 204c17 6 37 6 54 0 1 21-55 21-54 0Z"/>` + line('M277 207.500v11M290 208.500v12M303 207.500v11', '#d9cfc8', 1.6),
      smirk: line('M273 214c11 5 26 2 35-9', lip, 4.5) + line('M308 200c4 1 6 5 5 9', p.line, 2.5),
      calm: line('M273 211c11 6 23 6 34-1', lip, 5) + line('M280 217c7 3 14 3 20 0', lip, 2.5),
      cheeky: `<path fill="${inside}" d="M266 204c16 5 32 5 48 0-1 17-11 24-24 24s-23-7-24-24Z"/><path fill="#fff" d="M269 206c14 4 28 4 42 0l-3 6c-12 3-24 3-36 0Z"/><path fill="${tongue}" d="M284 219c8-4 18-3 22 1 3 12-1 19-9 19s-14-9-13-20Z"/>`,
      dream: `<path fill="${inside}" d="M272 206c14 4 26 3 38-3 0 15-8 22-18 22s-18-7-20-19Z"/><path fill="#fff" d="M275 208c12 3 22 2 32-2l-3 6c-9 3-18 3-26 1Z"/>`,
      laugh: `<path fill="${inside}" d="M260 200c20 6 40 6 60 0 0 22-13 33-30 33s-30-11-30-33Z"/><path fill="#fff" d="M263 202c18 5 36 5 54 0l-3 8c-16 4-32 4-48 0Z"/><path fill="${tongue}" d="M274 225c8-8 24-8 32 0-8 9-24 9-32 0Z"/>`,
      amazed: `<path fill="${inside}" d="M269 202c14-4 28-4 42 0 4 20-6 34-21 34s-25-14-21-34Z"/><path fill="#fff" d="M271 203c13-3 25-3 38 0l-1 6c-12-2-24-2-36 0Z"/><path fill="${tongue}" d="M276 226c7-7 21-7 28 0-6 10-22 10-28 0Z"/>`,
    }[x.mouth];
    const cheek = p.cheek || '#f08a6c';
    const head = `${p.woman ? '' : `<ellipse cx="237" cy="178" rx="9" ry="15" fill="${p.shade}"/><ellipse cx="343" cy="178" rx="9" ry="15" fill="${p.shade}"/>`}
      ${fill(p.woman ? WOMAN : MAN, p.skin)}${fill('M322 106c12 8 17 20 17 36v42c0 18-5 31-15 41-8 8-17 14-30 15 19-14 31-36 31-65 0-26 1-49-3-69Z', p.shade)}${p.beard || ''}${brow}<g class="eyes">${eyes}</g>${line('M292 178l4 16c-2 4-8 4-11 2', p.line)}
      <ellipse cx="257" cy="196" rx="9" ry="6" fill="${cheek}" opacity=".35"/><ellipse cx="323" cy="196" rx="9" ry="6" fill="${cheek}" opacity=".35"/>${mouth}
      ${p.glasses ? `<g fill="#fff" fill-opacity=".15" stroke="#7a2740" stroke-width="3.500"><circle cx="266" cy="173" r="18"/><circle cx="314" cy="173" r="18"/>${line('M284 171c4-3 8-3 12 0', '#7a2740', 3.5)}</g>` : ''}${p.front}${p.over || ''}`;
    return { p, back: p.back || '', neck: fill('M264 214h52v50c-10 18-42 18-52 0Z', p.shade), head };
  }
  function draw(id) {
    const { p, back, neck, head } = parts(id);
    return `<svg viewBox="150 62 280 283" aria-hidden="true"><clipPath id="g-${id}"><path d="M150 0h280v210a140 134 0 0 1-280 0Z"/></clipPath><circle cx="290" cy="212" r="131" fill="${p.bg}"/><g clip-path="url(#g-${id})"><g class="face">${back}</g>
      ${neck}${p.outfit}<g class="face">${head}</g>${p.prop}</g></svg>`;
  }

  const KEY = 'speaker-coach-guides';
  let hidden = [];
  try { hidden = JSON.parse(localStorage.getItem(KEY)) || []; } catch { /* show every host */ }
  if (!Array.isArray(hidden)) hidden = [];
  function toggle(id) {
    hidden = hidden.includes(id) ? hidden.filter((x) => x !== id) : [...hidden, id];
    try { localStorage.setItem(KEY, JSON.stringify(hidden)); } catch { /* only a preference */ }
  }
  const hide = (id) => { if (!hidden.includes(id)) toggle(id); };
  /* A page with "flow" opens with only its main idea. Continue then shows the page one step at a time. */
  const how = (id) => `<details class="how-it"><summary>How this works</summary><ol>${GUIDES[id].steps.map((x) => `<li>${x}</li>`).join('')}</ol><p><b>Tip:</b> ${GUIDES[id].tip}</p></details>`;
  const acts = {}; // what an empty page asks you to do, shown next to its host
  function inner(id) {
    const g = GUIDES[id], act = acts[id] || '';
    return hidden.includes(id)
      ? `<section class="guide-bar" aria-label="${g.page}"><h1>${g.page}${g.extra ? `<span class="bar-n">${g.extra}</span>` : ''}</h1><button class="guide-min" data-act="guide" data-id="${id}" aria-expanded="false">${draw(id)}<span>Ask ${g.name} how this works</span></button></section>${act ? `<section class="do-band">${Figures.burst}<div>${act}</div>${Figures.scene(id)}</section>` : ''}`
      : `<section class="guide ${g.flow || act ? 'whole' : ''}" aria-label="How this page works">${Figures.burst}<div class="say"><h1 class="sr">${g.page}</h1><h2>${g.head}</h2><p class="hi"><b>Hi${Name.get() ? ` ${esc(Name.get())}` : ''}, I’m ${g.name}. ${g.job}</b> ${g.lead}</p>${g.flow ? `<button class="btn pop st-go" data-act="guide" data-id="${id}" aria-expanded="true">Continue</button>${g.steps_too ? how(id) : ''}</div>` : `${act}${how(id)}
        <button class="btn sm" data-act="guide" data-id="${id}" aria-expanded="true">Got it, hide this</button></div>`}<div class="host">${Figures.scene(id)}</div></section>`;
  }
  return { about: (id) => GUIDES[id], how, parts, face: draw, html: (id, act = '') => { acts[id] = act; return `<div id="guide">${inner(id)}</div>`; }, inner, toggle, hide, intro: (id) => !!GUIDES[id].flow && !hidden.includes(id), tip: (id) => GUIDES[id].tip, bar: (id) => `<section class="guide-bar"><h1>${GUIDES[id].page}</h1></section>`, note: (id, text) => `<div class="guide-note">${draw(id)}<p>${text}</p></div>` };
})();
