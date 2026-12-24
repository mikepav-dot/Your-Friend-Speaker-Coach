/* Meet the creator. To add or change the picture, put a square photo in docs/ and write its path in PHOTO. */
const Creator = (() => {
  const NAME = 'Michael Pavlovic', FIRST = 'Michael', LINKEDIN = 'https://www.linkedin.com/in/michaelpavlovic2/', PHOTO = 'docs/creator.jpg?v=27';
  const face = (cls = '') => (PHOTO ? `<img class="maker-face ${cls}" src="${PHOTO}" alt="${NAME}" width="260" height="260">` : `<span class="maker-face ${cls}" aria-hidden="true">${NAME.split(' ').map((w) => w[0]).join('')}</span>`);
  const link = (text, cls = '') => `<a class="btn ${cls}" href="${LINKEDIN}" target="_blank" rel="noopener noreferrer">${text}<span class="sr"> (opens in a new tab)</span></a>`;
  const card = () => `<section class="maker-top maker-home">${face('small')}<div><h2>Meet the creator</h2><p>Hi, I’m ${FIRST}. I made this app to help you walk into your interview ready. Come say hello.</p>
      <div class="row"><button class="btn pop" data-act="go-creator">Meet ${FIRST}</button>${link('Connect on LinkedIn')}</div></div></section>`;
  const page = () => `<section class="maker-top">${face()}<div><h1>Hi, I’m ${FIRST}.</h1>
        <p>I made Your Friend, Speaker Coach, a free place to practice for interviews out loud before the real one.</p>
        <div class="row">${link('Connect with me on LinkedIn', 'pop')}<button class="btn" data-act="share-open">Give me your thoughts</button></div></div></section>
    <div class="maker-cards"><section class="card"><h2>Why this app exists</h2><p>Talking about yourself is hard, and most of us only practice in our heads. Here you can say it out loud, hear what to fix and try again. It is free, and you do not need an account.</p></section>
      <section class="card"><h2>What I want you to remember</h2><p>You create your own opportunities. Don’t be shy. Introduce yourself, send the message and go to the event. You never know what could come from it.</p></section></div>
    <section class="firm-try"><div><h2>Did it help you?</h2><p>Send me a message on LinkedIn and tell me about it. I would love to know how your interview went.</p></div>${link('Message me')}</section>`;
  return { page, card, link: LINKEDIN, actions: { 'go-creator': () => go('creator') } };
})();
