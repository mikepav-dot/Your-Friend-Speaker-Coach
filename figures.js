/* The eight hosts, standing and moving. Heads come from guides.js; bodies, poses and the things flying around them are here.
   Every figure is drawn in a 580 by 740 box with the feet at y 770. Movement is in styles.css and stops with "Turn off movement". */
const Figures = (() => {
  const line = (d, c, w = 3) => `<path fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;
  const fill = (d, c) => `<path fill="${c}" d="${d}"/>`;
  const at = (x, y, r, s) => `<g transform="translate(${x} ${y}) rotate(${r})">${s}</g>`;
  const TORSO = 'M250 254c-32 6-54 14-60 46l18 16c8 52 8 110 4 172h156c-4-62-4-120 4-172l18-16c-6-32-28-40-60-46Z';
  const WAIST = 'M252 254c-30 6-50 14-56 44l18 16c10 40 14 70 10 104-2 24-8 46-12 70h156c-4-24-10-46-12-70-4-34 0-64 10-104l18-16c-6-30-26-38-56-44Z';

  /* Hands point up at 0 degrees. */
  const HANDS = {
    open: (c, l) => line('M-12-8l-7-25M-3-12l-3-31M7-11l3-29M15-5l9-22', c, 10) + line('M-14 6l-17-10', c, 11) + `<circle r="19" fill="${c}"/>` + line('M-8 4c5 4 11 4 16 0', l, 2.5),
    fist: (c, l) => `<rect x="-20" y="-22" width="40" height="38" rx="15" fill="${c}"/>` + line('M-9-20v11M1-21v12M10-19v10M-12 2h16', l, 2.5),
    point: (c, l) => line('M-6-12l-2-36', c, 11) + `<rect x="-19" y="-18" width="38" height="35" rx="15" fill="${c}"/>` + line('M4-15v10M12-13v9M-12 4h15', l, 2.5),
  };
  /* An arm: shoulder, elbow, wrist, then a hand. */
  function arm(pts, sleeve, p, hand, turn, things = '') {
    const [[sx, sy], [ex, ey], [wx, wy]] = pts, cx = ex + (wx - ex) * 0.74, cy = ey + (wy - ey) * 0.74;
    return line(`M${ex} ${ey}L${wx} ${wy}`, p.shade, 25) + line(`M${sx} ${sy}L${ex} ${ey}L${cx} ${cy}`, sleeve, 44) + things + at(wx, wy, turn, HANDS[hand](p.skin, p.line));
  }
  const legs = (pts, c, shade) => pts.map(([a, k, f]) => line(`M${a}L${k}L${f}`, c, 58)).join('') + line('M290 500v56', shade, 5);
  const shoe = (x, y, dir, c, sole) => at(x, y, 0, `<g transform="scale(${dir} 1)">${fill('M-28 20v-32c14-6 40-6 52 0 6 14 34 14 40 32Z', c)}${fill('M-30 18h96v9a5 5 0 0 1-5 5h-86a5 5 0 0 1-5-5Z', sole)}</g>`);

  /* Things in the air around them */
  const sheet = (c = '#fffdf9') => `<rect x="-26" y="-34" width="52" height="68" rx="5" fill="${c}"/>` + line('M-14-18h28M-14-6h28M-14 6h20', '#17658a', 4);
  const check = (c) => `<circle r="25" fill="${c}"/>` + line('M-11 1l8 9 14-18', '#15323e', 6);
  const star = (c, s = 1) => `<path transform="scale(${s})" fill="${c}" d="M0-28l8 19 20 2-15 14 4 21-17-11-17 11 4-21-15-14 20-2Z"/>`;
  const bubble = (t, w, c) => { const r = w / 2; return `<path fill="${c}" d="M${-r + 10}-36H${r - 10}a10 10 0 0 1 10 10V10a10 10 0 0 1-10 10H${-r + 40}l-18 18V20H${-r + 10}a10 10 0 0 1-10-10V-26a10 10 0 0 1 10-10Z"/><text y="1" text-anchor="middle" font-family="Lora, Georgia, serif" font-weight="700" font-size="25" fill="#15323e">${t}</text>`; };
  const card = (c) => `<rect x="-28" y="-38" width="56" height="76" rx="7" fill="${c}"/>` + line('M-14-18h28M-14-4h28M-14 10h16', '#15323e', 4);
  const book = (c) => fill('M-34-22c12-5 24-4 34 3 10-7 22-8 34-3v44c-12-5-24-4-34 3-10-7-22-8-34-3Z', c) + line('M0-19v44M-24-10c6-2 11-1 15 1M-24 2c6-2 11-1 15 1M24-10c-6-2-11-1-15 1M24 2c-6-2-11-1-15 1', '#15323e', 3);
  const tower = (w, h, c, win) => { let s = `<rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" rx="4" fill="${c}"/>`; for (let y = -h + 14; y < -14; y += 22) for (let x = -w / 2 + 11; x < w / 2 - 12; x += 17) s += `<rect x="${x}" y="${y}" width="10" height="13" rx="2" fill="${win}"/>`; return s; };
  const watch = `<rect x="-8" y="-55" width="16" height="16" rx="4" fill="#15222b"/><circle r="42" fill="#15222b"/><circle r="32" fill="#fffdf9"/>${fill('M0 0v-26a26 26 0 1 1-26 26Z', '#f58a70')}${line('M0 0v-20', '#15222b', 5)}<circle r="4" fill="#15222b"/>`;

  const S = {
    stories: { torso: WAIST, coat: '#ffb62e', disc: '#f58a70', leg: '#8fc7ea', legShade: '#5f9cc4', shoe: '#e4574c',
      front: fill('M256 256h68l-10 232h-48Z', '#fffdf9') + line('M256 258l11 230M324 258l-11 230', '#d18a12', 4) + line('M224 420h24M332 420h24', '#d18a12', 4),
      left: [[[214, 300], [138, 330], [104, 228]], 'open', -18], right: [[[366, 300], [446, 350], [470, 250]], 'fist', 14, at(480, 196, 8, `<g transform="scale(1.9)">${book('#fffdf9')}</g>`)],
      legs: [['262 500', '256 620', '244 738'], ['318 500', '340 620', '342 738']],
      air: [[88, 420, -10, bubble('And then…', 142, '#ffd166')], [96, 110, 10, book('#8fd3e0')], [500, 430, 12, star('#ffd166', 1.1)], [524, 92, -8, book('#ffd166')], [40, 610, 0, star('#ff9d7e', .8)]] },
    coach: { torso: TORSO, coat: '#1fa396', disc: '#ffd166', leg: '#15323e', legShade: '#0c2029', shoe: '#fffdf9', sole: '#f58a70',
      front: fill('M255 256l35 40 35-40-9-6h-52Z', '#8d5b3d') + fill('M250 254l40 46-30 20-24-58ZM330 254l-40 46 30 20 24-58Z', '#136a62') + line('M290 320v166', '#fffdf9', 5) + line('M259 262c4 40 12 66 26 84M321 262c-4 40-10 66-24 84', '#fffdf9', 4) + '<rect x="268" y="344" width="36" height="18" rx="5" fill="#e8b93c"/><circle cx="304" cy="356" r="14" fill="#e8b93c"/><circle cx="304" cy="356" r="5" fill="#8a6510"/>',
      stripe: line('M238 512l-10 214M342 512l22 214', '#1fa396', 7),
      left: [[[210, 302], [128, 332], [126, 232]], 'fist', -6], right: [[[370, 302], [452, 292], [472, 186]], 'fist', 6, at(476, 128, 8, watch)],
      legs: [['262 500', '244 620', '228 738'], ['318 500', '346 620', '366 738']],
      air: [[84, 150, -8, bubble('Go!', 84, '#fffdf9')], [62, 440, 0, star('#8fd3e0', 1.2)], [512, 400, 6, bubble('Again!', 108, '#8fd3e0')], [530, 560, 0, star('#fffdf9', .8)], [36, 580, 0, star('#1fa396', .9)]] },
    resume: { torso: WAIST, coat: '#3fa86a', disc: '#ffb8a3', leg: '#fff0dc', legShade: '#d9bf9f', shoe: '#ffd166', back2: true,
      front: fill('M258 256l32 74 32-74Z', '#c68a60') + fill('M252 254l38 86-26 14-32-84ZM328 254l-38 86 26 14 32-84Z', '#2c7f4d') + line('M290 352v132', '#2c7f4d', 4) + '<circle cx="300" cy="380" r="5" fill="#fffdf9"/><circle cx="300" cy="412" r="5" fill="#fffdf9"/>',
      left: [[[214, 300], [128, 372], [212, 440]], 'fist', 96], right: [[[366, 300], [450, 310], [462, 206]], 'fist', 4, at(470, 124, 8, `<rect x="-52" y="-72" width="104" height="138" rx="7" fill="#fffdf9"/><circle cx="-28" cy="-46" r="13" fill="#8fd0cd"/>${line('M-4-52h42M-4-38h28', '#7d1b45', 5)}${line('M-36-16h72M-36 0h72M-36 16h52M-36 36h72', '#a9b8c1', 5)}`)],
      legs: [['262 500', '262 620', '250 738'], ['318 500', '334 620', '340 738']],
      air: [[86, 190, -14, sheet()], [60, 330, 0, check('#ffd166')], [524, 340, 0, check('#8fd3e0')], [510, 500, 14, sheet('#ffd166')], [48, 560, -8, sheet('#ffb8a3')], [150, 86, 0, star('#ffd166', .8)]] },
    ceo: { torso: WAIST, coat: '#e8483f', disc: '#9dcbff', leg: '#e8483f', legShade: '#b9322b', shoe: '#ffd166',
      front: fill('M256 256h68l-34 92Z', '#fffdf9') + fill('M256 254l34 98-24 22-36-104ZM324 254l-34 98 24 22 36-104Z', '#b9322b') + line('M290 372v112', '#b9322b', 4) + '<circle cx="300" cy="396" r="6" fill="#ffd166"/><circle cx="300" cy="426" r="6" fill="#ffd166"/>' + [[262, 263], [270, 271], [280, 276], [290, 278], [300, 276], [310, 271], [318, 263]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#fffdf9"/>`).join(''),
      left: [[[214, 300], [150, 384], [140, 482]], 'fist', 180, at(140, 500, 0, `${line('M-22 24v-18h44v18', '#5d2f1b', 8)}<rect x="-66" y="20" width="132" height="86" rx="9" fill="#c98a5f"/><rect x="-66" y="54" width="132" height="8" fill="#8f573c"/><rect x="-37" y="36" width="74" height="42" rx="6" fill="#ffd166"/><text y="66" text-anchor="middle" font-family="Lora, Georgia, serif" font-weight="700" font-size="27" fill="#2b170d">CEO</text>`)],
      right: [[[366, 300], [448, 304], [462, 196]], 'point', 6],
      legs: [['264 500', '264 620', '256 738'], ['316 500', '336 620', '346 738']],
      air: [[78, 170, -6, bubble('Short.', 104, '#ffd166')], [66, 300, 5, bubble('Clear.', 104, '#fffdf9')], [516, 330, 0, star('#ffd166', 1.2)], [508, 470, 6, bubble('Results.', 120, '#9dcbff')], [528, 110, 0, star('#fffdf9', .8)]] },
    cards: { torso: WAIST, coat: '#1fb0a2', disc: '#ffd166', leg: '#f6cfb2', legShade: '#f6cfb2', shoe: '#f0603f',
      front: fill('M252 253c8 34 68 34 76 0l10 8c-12 46-84 46-96 0Z', '#138378') + fill('M260 251c8 26 52 26 60 0Z', '#f6cfb2'),
      skirt: fill('M218 470h144l44 150c-60 22-172 22-232 0Z', '#ffd166') + line('M250 490l-18 126M290 490v138M330 490l18 126', '#dba632', 5),
      left: [[[214, 300], [128, 320], [102, 224]], 'fist', -12, at(94, 166, -14, card('#fffdf9'))], right: [[[366, 300], [452, 320], [478, 224]], 'fist', 12, at(486, 166, 14, card('#f58a70'))],
      legs: [['262 580', '256 650', '244 738'], ['318 580', '330 650', '338 738']],
      air: [[178, 66, -16, card('#8fd3e0')], [404, 60, 14, card('#ffd166')], [52, 400, -10, star('#fffdf9', 1)], [526, 400, 10, bubble('Aha!', 92, '#fffdf9')], [42, 560, 8, card('#f58a70')], [536, 570, 0, star('#8fd3e0', .9)]] },
    companies: { torso: TORSO, coat: '#2f86c5', disc: '#8fd3e0', leg: '#2f86c5', legShade: '#1f669b', shoe: '#ffd166', sole: '#fffdf9',
      front: fill('M256 256h68l-34 96Z', '#fffdf9') + fill('M283 268h14l5 10-7 7 7 62-12 16-12-16 7-62-7-7Z', '#ffb62e') + fill('M254 254l36 106-24 20-36-106ZM326 254l-36 106 24 20 36-106Z', '#1f669b') + line('M290 382v102', '#1f669b', 4) + '<circle cx="301" cy="404" r="6" fill="#ffd166"/>',
      left: [[[210, 302], [130, 374], [204, 446]], 'fist', 96], right: [[[370, 302], [444, 362], [478, 278]], 'open', 20, `<g class="grow">${at(446, 236, 0, tower(50, 116, '#fffdf9', '#2f7f97'))}${at(500, 236, 0, tower(50, 164, '#ffd166', '#9b4a16'))}${at(550, 236, 0, tower(40, 92, '#f58a70', '#7a1a1c'))}<rect x="412" y="232" width="164" height="12" rx="5" fill="#0d3a50"/></g>`],
      legs: [['262 500', '250 620', '236 738'], ['318 500', '340 620', '352 738']],
      air: [[82, 170, -8, bubble('Hiring?', 116, '#ffd166')], [60, 310, 0, star('#fffdf9', 1.1)], [520, 420, 6, star('#ffd166', 1.1)], [46, 560, 0, `<g transform="translate(0 40)">${tower(56, 92, '#f58a70', '#7a1a1c')}</g>`], [530, 600, 0, `<g transform="translate(0 40)">${tower(50, 78, '#8fd3e0', '#17658a')}</g>`]] },
    meet: { torso: TORSO, coat: '#19a3bd', disc: '#ffd166', leg: '#fff0dc', legShade: '#d9bf9f', shoe: '#19a3bd', sole: '#fffdf9',
      front: fill('M252 256h76l-14 232h-48Z', '#fffdf9') + fill('M250 256l28 232h-40l-14-226ZM330 256l-28 232h40l14-226Z', '#117d92') + '<g transform="rotate(-5 236 350)"><rect x="196" y="318" width="84" height="56" rx="7" fill="#fffdf9"/><path fill="#cf2a74" d="M196 325a7 7 0 0 1 7-7h70a7 7 0 0 1 7 7v13h-84Z"/><text x="238" y="334" text-anchor="middle" font-family="Lora, Georgia, serif" font-weight="700" font-size="14" fill="#fff">HELLO</text><text x="238" y="363" text-anchor="middle" font-family="Lora, Georgia, serif" font-weight="700" font-size="22" fill="#2b170d">Leo</text></g>',
      left: [[[210, 302], [130, 368], [74, 330]], 'open', -62], right: [[[370, 302], [446, 250], [456, 142]], 'open', 8], wave: true,
      legs: [['262 500', '240 620', '222 738'], ['318 500', '342 620', '356 738']],
      air: [[96, 160, -10, bubble('Hi!', 76, '#fffdf9')], [522, 310, 8, bubble('Hello!', 104, '#8fd3e0')], [52, 480, 0, star('#8fd3e0', 1.2)], [520, 470, -6, bubble('Coffee?', 118, '#ffd166')], [530, 620, 0, star('#fffdf9', .8)]] },
    progress: { torso: TORSO, coat: '#ff7a54', disc: '#ffc36b', leg: '#8fc7ea', legShade: '#5f9cc4', shoe: '#fffdf9', sole: '#e4574c', jump: true,
      front: fill('M252 253c8 34 68 34 76 0l10 8c-12 46-84 46-96 0Z', '#d2532f') + fill('M260 251c8 24 52 24 60 0Z', '#efc095') + line('M212 372l44 22 36-40 34 24 40-46', '#fffdf9', 12),
      left: [[[210, 302], [128, 256], [112, 148]], 'fist', -8], right: [[[370, 302], [452, 256], [468, 148]], 'fist', 8],
      legs: [['262 500', '206 590', '230 700'], ['318 500', '376 590', '418 694']],
      behind: `<g class="bars">${[[46, 90, '#8fd3e0'], [500, 210, '#ffd166'], [546, 330, '#f58a70'], [92, 140, '#1fa396']].map(([x, h, c]) => `<rect x="${x - 20}" y="${770 - h}" width="40" height="${h}" rx="4" fill="${c}"/>`).join('')}</g>`,
      air: [[70, 330, 0, star('#ffd166', 1.2)], [514, 330, 0, star('#fffdf9', 1)], [178, 70, 0, star('#8fd3e0', .8)], [410, 66, 0, star('#ffd166', .8)], [66, 460, -8, bubble('Yes!', 90, '#fffdf9')]] },
  };

  /* Short lines that flash around someone full of energy */
  const zaps = [[-64, 214], [-38, 226], [38, 226], [64, 214], [-90, 206], [90, 206]].map(([a, r]) => `<path d="M0 ${-r}V${-r - 30}" transform="rotate(${a})"/>`).join('');

  function stand(id) {
    const s = S[id], { p, back, neck, head } = Guides.parts(id), q = { ...p, skin: p.skin, shade: p.shade };
    const A = (k, side) => { const [pts, hand, turn, things] = s[k]; return `<g class="limb ${side}${s.wave && k === 'right' ? ' waving' : ''}" style="transform-origin:${pts[0][0]}px ${pts[0][1]}px">${arm(pts, s.coat, q, hand, turn, things)}</g>`; };
    const f = s.legs.map((l) => l[2].split(' ').map(Number));
    return `<svg class="stand s-${id}" viewBox="0 40 580 740" aria-hidden="true"><circle class="disc" cx="290" cy="330" r="236" fill="${s.disc}"/>${s.behind || ''}
      <g class="zaps" transform="translate(290 210)" stroke="#fffdf9" stroke-width="9" stroke-linecap="round">${zaps}</g><ellipse class="ground" cx="290" cy="768" rx="170" ry="12" fill="#000" opacity=".22"/>
      ${s.air.map(([x, y, r, t], i) => `<g class="fly f${i % 3}" style="animation-delay:-${(i * 0.7).toFixed(1)}s">${at(x, y, r, t)}</g>`).join('')}
      <g class="bod${s.jump ? ' jump' : ''}"><g class="face">${back}</g>${A('left', 'l')}${A('right', 'r')}
        ${legs(s.legs, s.leg, s.legShade)}${s.stripe || ''}${shoe(f[0][0], f[0][1], -1, s.shoe, s.sole || '#15222b')}${shoe(f[1][0], f[1][1], 1, s.shoe, s.sole || '#15222b')}${s.skirt || ''}
        ${neck}${fill(s.torso, s.coat)}${s.front}<g class="face">${head}</g></g></svg>`;
  }
  /* The rays behind everyone: flat, slow, and as wide as the page. */
  return { stand, burst: '<i class="burst" aria-hidden="true"></i>' };
})();
