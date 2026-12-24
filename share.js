/* Tell a friend, and give your thoughts. Nothing here is sent until the visitor presses a button on the page that opens. */
const Share = (() => {
  const URL_ = 'https://mikepav-dot.github.io/Your-Friend-Speaker-Coach/';
  const TEXT = 'I found a free app to practice interview answers out loud. It listens, then shows you what to fix. No account needed.';
  const REPO = 'https://github.com/mikepav-dot/Your-Friend-Speaker-Coach';
  const enc = encodeURIComponent, link = (href, name, cls = '') => `<a class="btn ${cls}" href="${href}" target="_blank" rel="noopener noreferrer">${name}<span class="sr"> (opens in a new tab)</span></a>`;
  let thoughts = ''; // kept only until the page closes
  const html = () => `<section class="share" id="share" aria-label="Share and give your thoughts">
      <div class="share-top"><img src="logo.svg?v=25" alt="" width="150" height="150"><div><h2>Did this help you? Please share it with your friends.</h2>
        <p>Somebody you know probably has an interview coming up. Send this to them. It is free, and it could be the practice they need.</p>
        <div class="row">${navigator.share ? '<button class="btn pop" data-act="share-send">Send to a friend</button>' : ''}<button class="btn ${navigator.share ? '' : 'pop'}" data-act="share-copy">Copy the link</button>${link(`https://www.linkedin.com/sharing/share-offsite/?url=${enc(URL_)}`, 'Share on LinkedIn')}<a class="btn" href="mailto:?subject=${enc('A free way to practice for interviews')}&body=${enc(`${TEXT}\n\n${URL_}`)}">Email a friend</a></div></div></div>
      <div class="thoughts"><h3><label for="thoughts">Give me your thoughts</label></h3><p id="thoughtsWhy">What helped you? What was confusing? What should we add next? Be honest, because that is how it gets better.</p>
        <textarea id="thoughts" rows="4" maxlength="1500" aria-describedby="thoughtsWhy thoughtsHow" placeholder="I liked… I got stuck when… I wish it had…">${esc(thoughts)}</textarea>
        <div class="row"><button class="btn primary" data-act="thoughts-post">Post it on GitHub</button><button class="btn" data-act="thoughts-copy">Copy my thoughts</button></div>
        <p class="fine" id="thoughtsHow">GitHub is where this app is made. Posts there are public and need a free account. No account? Copy your thoughts and <a href="${Creator.link}" target="_blank" rel="noopener noreferrer">send them to me on LinkedIn<span class="sr"> (opens in a new tab)</span></a>.</p></div><div id="copyBox"></div></section>`;
  const typed = () => { const t = thoughts.trim(); if (!t) { toast('Write a few words first.'); $('#thoughts').focus(); } return t; };
  document.addEventListener('input', (e) => { if (e.target.id === 'thoughts') thoughts = e.target.value; });
  const show = () => { const s = $('#share'); if (s) s.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  return { html, actions: {
    'share-open': () => { if (view === 'home') return show(); window.addEventListener('hashchange', () => setTimeout(show), { once: true }); location.hash = 'home'; },
    'share-send': async () => { try { await navigator.share({ title: 'Your Friend, Speaker Coach', text: TEXT, url: URL_ }); } catch (e) { if (e.name !== 'AbortError') copyText(URL_, 'Link copied. Paste it to a friend.'); } },
    'share-copy': () => copyText(URL_, 'Link copied. Paste it to a friend.'),
    'thoughts-post': () => { const t = typed(); if (t) window.open(`${REPO}/issues/new?title=${enc('My thoughts on the app')}&body=${enc(t)}`, '_blank', 'noopener'); },
    'thoughts-copy': () => { const t = typed(); if (t) copyText(t, 'Copied. Now paste it in a message.'); },
  } };
})();
