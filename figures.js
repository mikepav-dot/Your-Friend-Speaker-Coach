/* The big scene for each host: their face, a backdrop only they have, and the things that move around them.
   Heads, clothes and expressions come from guides.js. Every scene is drawn in a 600 by 600 box.
   Movement is in styles.css and stops with "Turn off movement". */
const Figures = (() => {
  const line = (d, c, w = 3) => `<path fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;
  const fill = (d, c) => `<path fill="${c}" d="${d}"/>`;
  const at = (x, y, r, s) => `<g transform="translate(${x} ${y}) rotate(${r})">${s}</g>`;
  const INK = '#15323e', CREAM = '#fffdf9';

  /* Things that move around them. Each is centered on 0 0 and about 70 wide. */
  const star = (c, s = 1) => `<path transform="scale(${s})" fill="${c}" d="M0-30l9 20 21 2-16 15 5 22-19-12-19 12 5-22-16-15 21-2Z"/>`;
  const bubble = (t, w, c) => { const r = w / 2; return `<path fill="${c}" d="M${-r + 10}-32H${r - 10}a10 10 0 0 1 10 10V12a10 10 0 0 1-10 10H${-r + 36}l-16 16V22H${-r + 10}a10 10 0 0 1-10-10V-22a10 10 0 0 1 10-10Z"/><text y="4" text-anchor="middle" font-family="Lora, Georgia, serif" font-weight="700" font-size="27" fill="${INK}">${t}</text>`; };
  const typing = (c) => `<path fill="${c}" d="M-38-28h76a10 10 0 0 1 10 10v30a10 10 0 0 1-10 10h-46l-16 16v-16h-14a10 10 0 0 1-10-10v-30a10 10 0 0 1 10-10Z"/><g class="dots" fill="${INK}"><circle cx="-20" cy="-3" r="6"/><circle cy="-3" r="6"/><circle cx="20" cy="-3" r="6"/></g>`;
  const book = (c) => `<g class="flap">${fill('M-38-22c14-6 28-5 38 4 10-9 24-10 38-4v46c-14-6-28-5-38 4-10-9-24-10-38-4Z', c)}</g>` + line('M0-18v46M-27-8c7-2 13-1 17 2M-27 6c7-2 13-1 17 2M27-8c-7-2-13-1-17 2M27 6c-7-2-13-1-17 2', INK, 3.5);
  const sheet = (c) => `<path fill="${c}" d="M-24-34h34l16 16v52h-50Z"/><path fill="#15323e33" d="M10-34v16h16Z"/>` + line('M-14-10h24M-14 4h28M-14 18h18', INK, 4);
  const check = (c) => `<circle r="28" fill="${c}"/>` + line('M-13 1l9 10 17-20', INK, 7);
  const card = (c) => `<g class="flip3"><rect x="-26" y="-36" width="52" height="72" rx="7" fill="${c}"/>${line('M-13-16h26M-13-2h26M-13 12h15', INK, 4)}</g>`;
  const bulb = `<g class="glow">${line('M-40-8h-12M40-8h12M-28-36l-9-9M28-36l9-9M0-48v-12', '#ffd166', 6)}</g><path fill="#ffd166" d="M-13 20c0-10-13-15-13-32a26 26 0 0 1 52 0c0 17-13 22-13 32Z"/><rect x="-12" y="23" width="24" height="7" rx="3" fill="${CREAM}"/><rect x="-9" y="33" width="18" height="6" rx="3" fill="${CREAM}"/>`;
  const watch = `<rect x="-6" y="-42" width="12" height="12" rx="3" fill="${INK}"/><circle r="32" fill="${INK}"/><circle r="25" fill="${CREAM}"/><g class="tick">${line('M0 0v-18', '#e4572e', 6)}</g><circle r="4" fill="${INK}"/>`;
  const whistle = `<g class="glow">${line('M36-22l14-8M40-6h16', CREAM, 6)}</g>${fill('M-36-16h52a24 24 0 1 1-24 26h-28Z', '#ffd166')}<circle cx="12" cy="10" r="9" fill="${INK}"/>`;
  const coin = `<g class="flip3"><circle r="28" fill="#ffd166"/><circle r="21" fill="none" stroke="#b57b12" stroke-width="4"/><text y="10" text-anchor="middle" font-family="Lora, Georgia, serif" font-weight="700" font-size="29" fill="#7a4f06">$</text></g>`;
  const pie = `<circle r="30" fill="${CREAM}"/><g class="tick">${fill('M0 0V-30A30 30 0 0 1 26 15Z', '#ff6b57')}</g>`;
  const cup = `<g class="steam">${line('M-10-26c-5-7 5-10 0-18M8-26c-5-7 5-10 0-18', CREAM, 5)}</g>${line('M22-8c18-4 18 22 0 20', CREAM, 7)}${fill('M-26-18h50v26c0 24-50 24-50 0Z', CREAM)}${fill('M-26-6h50v12h-50Z', '#19a3bd')}`;
  const pencil = fill('M-34 10l44-44 16 16-44 44-20 4Z', '#ff9d7e') + fill('M-34 10l16 16-20 4Z', CREAM) + fill('M10-34l8-8 16 16-8 8Z', '#8fd3e0');
  const arrow = `<g class="glow">${line('M-34 24l22-22 14 12 30-34M10-22h24v24', '#ffd166', 9)}</g>`;
  const pin = (c) => fill('M0 38c-10-18-26-28-26-46a26 26 0 0 1 52 0c0 18-16 28-26 46Z', c) + `<circle cy="-8" r="10" fill="${CREAM}"/>`;
  const tie = `<rect x="-32" y="-16" width="64" height="44" rx="6" fill="#c98a5f"/>${line('M-12-18v-10h24v10', '#5d2f1b', 6)}<rect x="-32" y="2" width="64" height="6" fill="#8f573c"/><rect x="-6" y="-2" width="12" height="13" rx="2" fill="#ffd166"/>`;
  const heart = (c) => fill('M0 28c-44-26-36-58-14-56 8 0 12 6 14 11 2-5 6-11 14-11 22-2 30 30-14 56Z', c);

  /* Columns that go up and down: [x, width, height, color, window color] */
  const columns = (list, base, cls) => `<g class="bars ${cls}">${list.map(([x, w, h, c, win]) => {
    let s = `<rect x="${x}" y="${base - h}" width="${w}" height="${h + 14}" rx="5" fill="${c}"/>`;
    if (win) for (let y = base - h + 18; y < base - 24; y += 32) for (let k = x + 13; k < x + w - 18; k += 24) s += `<rect x="${k}" y="${y}" width="13" height="18" rx="2" fill="${win}"/>`;
    return `<g class="col" style="transform-origin:0 ${base + 14}px">${s}</g>`;
  }).join('')}</g>`;
  const burstPath = (n, R, r, cx, cy) => Array.from({ length: n * 2 }, (_, i) => { const a = (i * Math.PI) / n - Math.PI / 2, q = i % 2 ? r : R; return `${i ? 'L' : 'M'}${(cx + q * Math.cos(a)).toFixed(1)} ${(cy + q * Math.sin(a)).toFixed(1)}`; }).join('') + 'Z';

  /* clip is where the shoulders stop; the head always comes out over the top. */
  const BOOK = 'M300 196C240 158 130 156 62 184V486C130 460 240 462 300 500 360 462 470 460 538 486V184C470 156 360 158 300 196Z', BUBBLE = 'M150 104h300a62 62 0 0 1 62 62v262a62 62 0 0 1-62 62H236l-84 76v-76h-2a62 62 0 0 1-62-62V166a62 62 0 0 1 62-62Z', STAR = burstPath(16, 262, 212, 300, 306), GROUND = 'M40 250h520v258H40Z';
  const S = {
    stories: { clip: BOOK, back: fill('M300 214C240 176 130 174 42 200V512C130 486 240 488 300 526 360 488 470 486 558 512V200C470 174 360 176 300 214Z', '#ff7a54') + fill(BOOK, CREAM) + line('M92 226c26-7 52-8 74-4M92 262c18-5 34-6 50-5M92 298c14-3 26-4 38-4M508 226c-26-7-52-8-74-4M508 262c-18-5-34-6-50-5M508 298c-14-3-26-4-38-4', '#ffb62e', 8),
      orbit: [book('#8fd3e0'), bubble('And then…', 148, '#ffd166'), star('#ffd166'), pencil, bubble('Wow!', 92, '#8fd3e0'), book('#ffd166'), heart('#ff9d7e')] },
    coach: { clip: STAR, tall: true, back: `<g class="spin">${fill(burstPath(16, 286, 236, 300, 306), '#ff7a54')}</g>` + fill(STAR, '#ffd166'), props: true,
      orbit: [bubble('Go!', 84, CREAM), whistle, star('#8fd3e0'), bubble('Again!', 112, '#8fd3e0'), watch, star(CREAM, .9), bubble('Nice!', 96, '#ffb199')] },
    resume: { clip: 'M96 92h408v406H96Z', back: `<g transform="rotate(5 300 300)"><rect x="104" y="84" width="400" height="424" rx="10" fill="#ffd166"/></g><rect x="96" y="84" width="408" height="418" rx="10" fill="${CREAM}"/><circle cx="142" cy="132" r="24" fill="#3fa86a"/>` + line('M126 186h52M126 216h52M126 246h40M126 276h30M424 128h52M424 158h52M424 188h52M434 218h42M446 248h30', '#e79db0', 9),
      orbit: [check('#ffd166'), sheet('#8fd3e0'), star('#ffb8a3'), check('#8fd3e0'), sheet('#ffd166'), pencil, check('#ffb8a3')] },
    ceo: { clip: 'M118 104h364v378H118Z', back: `<rect x="84" y="70" width="432" height="446" rx="12" fill="#ffb62e"/><rect x="98" y="84" width="404" height="418" rx="6" fill="#ffd166"/><rect x="118" y="104" width="364" height="378" fill="#7db8ff"/>` + line('M136 400l54-40 46 24 60-84 60 40 108-150', CREAM, 9), props: true,
      orbit: [coin, bubble('Short.', 108, CREAM), pie, tie, coin, bubble('Clear.', 108, '#ffd166'), arrow] },
    cards: { clip: 'M130 92h340v408H130Z', back: `<g class="fan1"><rect x="130" y="92" width="340" height="408" rx="20" fill="#1fb0a2"/></g><g class="fan2"><rect x="130" y="92" width="340" height="408" rx="20" fill="#ff7a54"/></g><rect x="130" y="92" width="340" height="408" rx="20" fill="#ffd166"/><rect x="146" y="108" width="308" height="376" rx="12" fill="none" stroke="#fffdf9" stroke-width="6"/>`, props: true,
      orbit: [bulb, card('#8fd3e0'), star('#ff9d7e'), card(CREAM), bubble('Aha!', 92, '#8fd3e0'), card('#ff9d7e'), star(CREAM, .9)] },
    companies: { clip: GROUND, back: columns([[36, 84, 250, '#ff7a54', '#7a1a1c'], [112, 74, 372, '#ffd166', '#a35a10'], [414, 74, 420, CREAM, '#2f86c5'], [482, 84, 290, '#8fd3e0', '#17658a']], 496, 'city'), front: `<rect x="20" y="496" width="560" height="22" rx="8" fill="#0d3a50"/>`,
      orbit: [pin('#ffd166'), bubble('Hiring!', 116, CREAM), star('#8fd3e0'), tie, pin('#ff9d7e'), star('#ffd166'), check('#8fd3e0')] },
    meet: { clip: 'M150 104h300a62 62 0 0 1 62 62v262a62 62 0 0 1-62 62H150a62 62 0 0 1-62-62V166a62 62 0 0 1 62-62Z', back: `<g transform="translate(20 18)">${fill(BUBBLE, '#ff9d7e')}</g>` + fill(BUBBLE, '#ffd166'), props: true,
      orbit: [bubble('Hi!', 76, CREAM), cup, typing('#8fd3e0'), heart('#ff9d7e'), bubble('Hello!', 108, '#8fd3e0'), star(CREAM, .9), typing(CREAM)] },
    progress: { clip: GROUND, back: columns([[30, 64, 130, '#8fd3e0'], [106, 64, 220, '#ffd166'], [182, 64, 330, '#ff9d7e'], [354, 64, 400, '#1fb0a2'], [430, 64, 340, '#ffd166'], [506, 64, 450, '#8fd3e0']], 496, 'loud'), front: `<rect x="14" y="496" width="572" height="22" rx="8" fill="#0d3a50"/>`,
      orbit: [star('#ffd166'), bubble('Yes!', 90, CREAM), star('#8fd3e0', .8), arrow, star('#ff9d7e'), check('#ffd166'), star(CREAM, .8)] },
  };

  function scene(id) {
    const s = S[id], { p, back, neck, head } = Guides.parts(id), n = s.orbit.length, u = `s-${id}-${Math.random().toString(36).slice(2, 7)}`;
    const coat = p.outfit.match(/fill="(#\w+)"/)[1];
    return `<svg class="scene s-${id}" viewBox="0 0 600 600" aria-hidden="true"><clipPath id="${u}"><path d="${s.clip}"/><rect x="-20" y="-60" width="640" height="370"/></clipPath>
      ${s.back}<g clip-path="url(#${u})"><g transform="translate(-135 -18) scale(1.5)"><g class="face">${back}</g>${neck}${s.tall ? `<rect x="150" y="346" width="280" height="60" fill="${coat}"/>` : ''}${p.outfit}<g class="face">${head}</g>${s.props ? `<g${id === 'ceo' ? ' transform="translate(0 -22)"' : ''}><g class="prop">${p.prop}</g></g>` : ''}</g></g>${s.front || ''}
      <g class="orbit">${s.orbit.map((x, i) => { const a = (i / n) * 2 * Math.PI - 2.4; return `<g transform="translate(${(300 + 268 * Math.cos(a)).toFixed(1)} ${(300 + 268 * Math.sin(a)).toFixed(1)})"><g class="up"><g class="bob b${i % 3}">${x}</g></g></g>`; }).join('')}</g></svg>`;
  }
  /* What floats around the man on the home page */
  const home = `<g class="fly f0">${at(92, 96, -8, bubble('Hello!', 108, CREAM))}</g><g class="fly f1">${at(482, 120, 0, star('#ffd166'))}</g><g class="fly f2">${at(462, 250, 6, bubble('Um…', 92, '#8fd3e0'))}</g><g class="fly f1">${at(96, 226, 0, star(CREAM, .9))}</g><g class="fly f2">${at(408, 22, 0, check('#8fd3e0'))}</g><g class="fly f0">${at(168, 18, 8, sheet(CREAM))}</g>`;
  /* burst: the little logos and rays behind them. Both keep clear of the words. */
  return { scene, home, burst: '<i class="burst" aria-hidden="true"><i></i></i>' };
})();
