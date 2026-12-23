// chụp mọi con × 3 dạng đứng yên
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'); const [B, OUT, JOB] = process.argv.slice(2), T = __dirname;
const srv = http.createServer((q, r) => { const u = q.url.split('?')[0], p = u.startsWith('/t/') ? path.join(T, u.slice(3)) : path.join(B, u); fs.readFile(p, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': p.endsWith('.html') ? 'text/html' : p.endsWith('.js') ? 'text/javascript' : p.endsWith('.png') ? 'image/png' : 'application/json' }); r.end(d); }); }).listen(0, async () => {
  const br = await chromium.launch({ args: ['--disable-audio-output'] }), pg = await br.newPage(); pg.on('pageerror', e => console.log('ERR', e.message)); pg.on('console', m => console.log(m.text()));
  try { await pg.goto(`http://127.0.0.1:${srv.address().port}/t/index.html`); await pg.waitForFunction(() => window.frame);
    const d = await pg.evaluate(fs.readFileSync(JOB, 'utf8')); if (Array.isArray(d)) d.forEach(([n, u]) => fs.writeFileSync(path.join(OUT, n), Buffer.from(u.split(',')[1], 'base64'))); } finally { await br.close(); srv.close(); } });
