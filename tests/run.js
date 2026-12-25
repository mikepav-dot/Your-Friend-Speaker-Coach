/* Runs every test. Takes about a minute.
   node tests/run.js              test the files in this folder
   node tests/run.js live         test the published site
   node tests/run.js 12 phones    only the tests whose names contain these words */
const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const args = process.argv.slice(2), live = args.includes('live'), only = args.filter((x) => x !== 'live');
const ROOT = path.join(__dirname, '..'), LOCAL_ONLY = /^(01|05)-/; // these need the old version or a subfolder
const TYPES = { html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', woff2: 'font/woff2', json: 'application/json' };
const serve = (root, port) => new Promise((ok, no) => {
  const s = http.createServer((q, r) => {
    let f = decodeURIComponent(q.url.split('?')[0]).replace(/^\/speaker-coach\//, '/');
    if (f.endsWith('/')) f += 'index.html';
    const full = path.join(root, f);
    if (!full.startsWith(root)) { r.writeHead(403).end(); return; }
    fs.readFile(full, (e, d) => { if (e) r.writeHead(404).end(); else r.writeHead(200, { 'Content-Type': TYPES[path.extname(f).slice(1)] || 'application/octet-stream' }).end(d); });
  }).on('error', no).listen(port, '127.0.0.1', () => ok(s));
});
(async () => {
  require('./lib').makeVoice();
  const servers = live ? [] : [await serve(ROOT, 8765), await serve(path.join(__dirname, 'old-version'), 8766)];
  const tests = fs.readdirSync(__dirname).filter((f) => /^\d\d-.*\.js$/.test(f) && !(live && LOCAL_ONLY.test(f)) && (!only.length || only.some((x) => f.includes(x))));
  // Longest first, five at a time. The pages are always moving, so more than that makes the browsers too slow to trust.
  const order = ['37', '19', '35', '33', '31', '03', '14'], queue = [...tests].sort((x, y) => (order.indexOf(x.slice(0, 2)) + 1 || 99) - (order.indexOf(y.slice(0, 2)) + 1 || 99)), failed = [];
  const one = (f) => new Promise((done) => {
    const c = spawn(process.execPath, [path.join(__dirname, f)], { env: { ...process.env, TEST_LIVE: live ? '1' : '' } });
    let out = ''; const stop = setTimeout(() => { out += '\nFAIL took too long'; c.kill(); }, 100000);
    c.stdout.on('data', (d) => { out += d; }); c.stderr.on('data', (d) => { out += d; });
    c.on('close', (code) => { clearTimeout(stop); console.log(code ? `FAIL  ${f}\n${out}` : `pass  ${f}`); if (code) failed.push(f); done(); });
  });
  await Promise.all(Array.from({ length: 5 }, async () => { while (queue.length) await one(queue.shift()); }));
  servers.forEach((s) => s.close());
  console.log(failed.length ? `\n${failed.length} of ${tests.length} failed: ${failed.join(', ')}` : `\nAll ${tests.length} passed.`);
  process.exit(failed.length ? 1 : 0);
})();
