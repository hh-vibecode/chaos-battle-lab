// 📸 Chụp khung 1 commenter đang đánh (không bánh quay, không tiếng) để soát skill + VFX: đồng hồ ảo, từng khung chính xác.
//   NODE_PATH=<playwright> node tools/x/fan-shot.js <out dir> --fan roxzagvax --foes a,b,c --at "120:8:6" [--w 1920] [--hp 400] [--js "<lệnh chạy ở khung đầu>"] [--clip]
//   --at "bắt đầu:bước:số ảnh,…" (đơn vị KHUNG 1/60s tính từ lúc vào trận) · --clip = cắt quanh commenter · --until "<js>" = chạy tới khi đúng rồi mới tính mốc --at
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), args = process.argv.slice(2), OUT = path.resolve(args[0]), opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const VW = +opt('--w', 1920), FOES = opt('--foes', 'cheems,doge,huhcat').split(','), CLIP = args.includes('--clip');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])).replace(/[\\/]$/, '/index.html'); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const br = await chromium.launch({ args: ['--disable-audio-output', '--autoplay-policy=no-user-gesture-required', '--enable-gpu', '--use-angle=metal', '--ignore-gpu-blocklist'] });
  try {
    const pg = await br.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: VW / 1920 });
    pg.on('pageerror', e => console.log('⚠️', e.message.slice(0, 200)));
    await pg.goto(`http://127.0.0.1:${srv.address().port}/`);
    await pg.waitForFunction(() => !document.getElementById('bootScreen'), null, { timeout: 300000 });
    await pg.evaluate(({ VW, FAN, FOES }) => {
      let s = 7; Math.random = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      ARENA_FAN.ss = Math.max(1.2, (1080 * 0.92 - 24) * VW / 1920 / ARENA_FAN.h);
      HTMLMediaElement.prototype.play = () => Promise.resolve();
      _pickMode = 'fan'; _fanPickKey = FAN; fanTraining(); _fanIdxs = [_fanIdxs[0], ...FOES.map(k => roster.findIndex(c => c && c.charKey === k))]; _fanEnterBattle();
    }, { VW, FAN: opt('--fan'), FOES });
    await pg.waitForTimeout(2500);
    await pg.evaluate(() => {
      window.__vt = 0; const p0 = performance.now(), d0 = Date.now(); performance.now = () => p0 + __vt * 1000; Date.now = () => d0 + Math.round(__vt * 1000);
      window.__raf = new Map(); let id = 0; window.requestAnimationFrame = cb => { __raf.set(++id, cb); return id; }; window.cancelAnimationFrame = i => __raf.delete(i);
      window.__step = n => { for (let k = 0; k < n; k++) { __vt += 1 / 60; const q = [...__raf.values()]; __raf.clear(); for (const cb of q) cb(performance.now()); } };
      _battleStartCornerClick(); });
    for (let i = 0; i < 400 && !(await pg.evaluate(() => fighters.length > 1)); i++) { await pg.evaluate(() => __step(2)); await pg.waitForTimeout(15); }
    for (let i = 0; i < 300 && !(await pg.evaluate(() => { const a = fighters[1].hp; window.__t0 = window.__t0 == null ? tick : __t0; return tick > __t0 + 2; })); i++) { await pg.evaluate(() => __step(2)); await pg.waitForTimeout(5); }
    if (+opt('--hp', 0)) await pg.evaluate(h => { fighters[0].hp = h; }, +opt('--hp'));
    if (opt('--js', '')) await pg.evaluate(opt('--js'));
    const U = opt('--until', null); if (U) { let n = 0; while (!(await pg.evaluate(`!!(${U})`)) && n++ < 3000) await pg.evaluate(() => __step(1)); console.log('⏱️ tới mốc sau', n, 'khung'); }
    let cur = 0, k = 0;
    for (const g of opt('--at', '60:30:4').split(',')) { const [a, st, n] = g.split(':').map(Number);
      for (let i = 0; i < n; i++) { const to = a + i * st; await pg.evaluate(m => __step(m), Math.max(0, to - cur)); cur = Math.max(cur, to);
        let clip; if (CLIP) { const c = await pg.evaluate(() => { const r = canvas.getBoundingClientRect(), f = fighters[0], z = r.width / W; return { x: r.left + f.x * z, y: r.top + f.y * z, d: f.size * z * +(window.__cz || 5) }; });
          clip = { x: Math.max(0, Math.min(1920 - c.d, c.x - c.d / 2)), y: Math.max(0, Math.min(1080 - c.d, c.y - c.d / 2)), width: c.d, height: c.d }; }
        await pg.screenshot({ path: path.join(OUT, `s${String(k++).padStart(2, '0')}.jpg`), type: 'jpeg', quality: 88, clip }); } }
    console.log('📸', k, 'ảnh →', OUT);
  } finally { await br.close(); srv.close(); }
})().catch(e => { console.error(e); process.exit(1); });
