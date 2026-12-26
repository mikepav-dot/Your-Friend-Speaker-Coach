/* Shared by every test. Opens a real Chrome with a pretend microphone and pretend speech recognition. */
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');

const LIVE = process.env.TEST_LIVE === '1', S = path.join(__dirname, 'out');
fs.mkdirSync(S, { recursive: true });
exports.S = S; // screenshots and scratch files, ignored by git
exports.U = LIVE ? 'https://mikepav-dot.github.io/Your-Friend-Speaker-Coach/' : 'http://localhost:8765/';
exports.SUB = 'http://localhost:8765/speaker-coach/'; // the same site in a subfolder, as on GitHub Pages
exports.OLD = 'http://localhost:8766'; // an early version, to prove that old saved data still opens
exports.DOCS = process.env.UPDATE_DOCS === '1' ? path.join(__dirname, '..', 'docs/') : S + '/'; // README pictures

/* A made-up voice: tones with a 1 second and a 3.6 second pause. */
const VOICE = path.join(S, 'voice.wav');
exports.makeVoice = () => {
  const rate = 48000, parts = [[3, 1], [1, 0], [3, 1], [3.6, 0], [3, 1], [1, 0]], n = parts.reduce((t, [s]) => t + s * rate, 0) | 0, b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  let i = 0;
  for (const [sec, on] of parts) for (let k = 0; k < Math.round(sec * rate) && i < n; k++, i++) {
    const t = i / rate, v = on ? (Math.sin(t * 2 * Math.PI * 180) + 0.5 * Math.sin(t * 2 * Math.PI * 420)) * 5600 * (0.9 + 0.1 * Math.sin(t * 2 * Math.PI)) : (Math.random() - 0.5) * 50;
    b.writeInt16LE(Math.round(v), 44 + i * 2);
  }
  fs.writeFileSync(VOICE, b);
};

exports.open = async ({ askName, ...options } = {}) => {
  if (!fs.existsSync(VOICE)) exports.makeVoice();
  const b = await chromium.launch({
    proxy: LIVE && process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined,
    args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', `--use-file-for-fake-audio-capture=${VOICE}`],
  });
  const c = await b.newContext({ viewport: { width: 1280, height: 860 }, permissions: ['microphone', 'clipboard-read', 'clipboard-write'], ...options });
  const p = await c.newPage(), errs = [], home = new URL(exports.U).origin;
  p.setDefaultTimeout(6000);
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  // The site must never call another website.
  p.on('request', (r) => { if (!/^(data|blob):/.test(r.url()) && !r.url().startsWith(home)) errs.push('EXTERNAL ' + r.url()); });
  if (!askName) await c.addInitScript(() => { try { if (localStorage.getItem('speaker-coach-name') === null) localStorage.setItem('speaker-coach-name', ''); } catch {} });
  // Pretend speech recognition. Set window.__say to choose the words ("a|b|c"), and window.__fast to hear them sooner.
  await p.addInitScript(() => {
    window.SpeechRecognition = class {
      start() {
        const words = (window.__say || 'I led a team that cut costs by 20 percent|um so basically we were like stuck|I think it worked').split('|');
        this.r = [];
        [300, 4300, 10800].forEach((t, k) => setTimeout(() => {
          if (this.off || !words[k]) return;
          this.r[k] = Object.assign([{ transcript: words[k] }], { isFinal: true });
          this.onresult({ results: this.r });
        }, (window.__fast ? k * 200 : t) + 900));
      }
      stop() { this.off = 1; setTimeout(() => this.onend(), 20); }
      abort() { this.off = 1; }
    };
  });
  return {
    b, c, p, errs,
    nav: async (t) => { if (!(await p.isVisible('#nav'))) await p.click('#tabs button'); await p.click(`#nav >> text="${t}"`); await p.waitForTimeout(60); },
    // Coach and CEO Mode: open the topics, then one topic ("Show me all" is every question), then press question n.
    topics: async () => { await p.click('.ask-own'); await p.waitForSelector('.topics'); },
    topic: async (t) => { await p.click(`.topics .pick-tile:has-text("${t}")`); await p.waitForSelector('.ask-list'); },
    pick: async (n = 0, t = 'Show me all') => { await p.click('.ask-own'); await p.click(`.topics .pick-tile:has-text("${t}")`); await p.click(`.ask-list button >> nth=${n}`); await p.waitForSelector('text=Start recording'); },
    wait: async (v) => { if (!(await p.isVisible('#pickWait'))) await p.click('.more-ready summary:has-text("Breathing time")'); await p.selectOption('#pickWait', v); },
    part: (t) => p.click(`.score-tabs >> text="${t}"`),
    shot: (n, full = true) => p.screenshot({ path: `${S}/${n}.png`, fullPage: !!full }),
  };
};
exports.run = (f) => f().then(() => console.log('PASS')).catch((e) => { console.log('FAIL', e.message.slice(0, 600), (e.stack.match(/tests\/[\w-]+\.js:\d+/) || [''])[0]); process.exit(1); });
