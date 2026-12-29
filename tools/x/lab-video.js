require('./an-cua-so.js');   // 🙈 chương trình phụ chạy ẩn, không bật cửa sổ (Windows)
// 🧪 QUAY CLIP VFX LAB → VIDEO MP4 CHO APP PHÁT (Windows + Mac, Node thuần, KHÔNG cần ffmpeg / playwright) — anh 30/11:
//   "mở lại mục vid lab ngoài menu, mục để ae test hiệu ứng" + "không dẫn thẳng, mà chia ra từng video giống phần phim".
//   Mỗi mục Lab = 1 trận ngắn có KỊCH BẢN (2 meme, sân, ép trạng thái để hiệu ứng nổ ra ngay) quay theo ĐỒNG HỒ ẢO (tools/x/sim-inject.js) → không giật,
//   nén H.264 + AAC ngay trong trình duyệt (tools/x/lab-video-page.js) → video/<id>.mp4 → TỰ ĐẨY lên GitHub Releases "films" (tools/x/film-release.js)
//   + ghi video/films.json (app phát qua playCineKit như phim). Thẻ trong app: LAB_ITEMS (js/game.js, openVfxLab).
// Dùng: Windows  ELECTRON_RUN_AS_NODE=1 "D:/Microsoft VS Code/Code.exe" tools/x/lab-video.js lab-bxdeath   ·   Mac  node tools/x/lab-video.js lab-bxdeath
//   --no-upload = chỉ quay thử (giữ video/<id>.mp4, không đụng films.json) · --keep = giữ file trong máy sau khi đẩy · --w 720 --h 1280 --fps 30
// Mục mới: thêm 1 kịch bản vào LAB bên dưới + 1 dòng LAB_ITEMS trong js/game.js. video/*.mp4 bị .gitignore — KHÔNG commit video.
const fs = require('fs'), path = require('path'), os = require('os'), http = require('http'), { spawn, execSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..'), args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; }, has = k => args.includes(k);
const LAB = {
  // 🥊💀 Boxing Cat tích đủ 1000 → You Say Run → DEATH PUNCH (tâm ngắm → khung đen → tranh 4 tông → chấn vỡ cả sân, chỉ còn Boxing Cat)
  'lab-bxdeath': { a: 'boxingcat', b: 'huhcat', arena: 'xmas', warm: 1.2, max: 14,
    force: `(()=>{ const f=fighters.find(o=>o.type==='boxingcat'), e=fighters.find(o=>o!==f); f._bx={st:'warm',t:0,inc:40,dmg:1000,w:0,dodge:2};
      const d=(f.size+e.size)*2.4, sx=e.x>W/2?-1:1; f.x=Math.max(f.size,Math.min(W-f.size,e.x+sx*d)); f.y=Math.max(f.size,Math.min(H-f.size,e.y+12)); f.vx=f.vy=0; })()`,
    stop: `(()=>{ if(bxDeath && window.__s0==null) window.__s0=__vt; return window.__s0!=null && __vt>window.__s0+5.4; })()` },
};
// 🥊👏 (anh 30/11) trận thật Clapping Cat vs Boxing Cat thấy mốc 1000: seed 3 (lọc bằng sim.js) + can thiệp KHÉO (tools/x/lab/steer-bx-clap.js): gặp nhau 1 lần cho Boxing Cat lướt né,
//    rồi giữ khoảng cách (đẩy nhẹ vị trí), né chông / bóng chông, tắt vỗ tay đổi chỗ tới khi tích đủ 1000 → kéo lại gần → DEATH PUNCH. Boxing Cat thắng còn 140 máu.
LAB['lab-tran-clap-bx'] = { a: 'boxingcat', b: 'clappingcat', arena: 'xmas', seed: 3, max: 40, force: fs.readFileSync(path.join(__dirname, 'lab', 'steer-bx-clap.js'), 'utf8'),
  stop: `(()=>{ if(bxDeath && window.__s0==null) window.__s0=__vt; return window.__s0!=null && __vt>window.__s0+6.5; })()` };
// 🥊😈 (anh 30/11) Boxing Cat vs Evil Larry thấy mốc 1000 — anh chọn Evil Larry (dễ tích nhất); đã BỎ cơ chế chống kẹt melee (bẻ hướng về địch sau 3 lần nảy) trong game.
//    (anh 30/11 chiều: bản seed 377 lái góc nảy "lộ can thiệp quá") → seed 283, KHÔNG CAN THIỆP GÌ: quét 384 seed tự nhiên (luật game có gỡ kẹt nảy NGANG mới),
//    6 trận tự ra DEATH PUNCH, anh chọn trận NGẮN nhất: 1 cú đấm sớm 175, lướt 4 lần (2 / lượt tích), DEATH PUNCH giây ~21.6, Boxing còn đủ 1000 máu.
//    (steer-bx.js = bản lái góc cũ, steer-bx-v.js = bản chỉ chỉnh độ mạnh cú nảy ±10% giữ đúng góc gương — để dành, KHÔNG dùng cho trận này)
LAB['lab-tran-larry-bx'] = { a: 'boxingcat', b: 'evillarry', arena: 'xmas', seed: 283, max: 40,
  stop: `(()=>{ if(bxDeath && window.__s0==null) window.__s0=__vt; return window.__s0!=null && __vt>window.__s0+6.5; })()` };
// 📺 (anh 30/11) nguồn cho phim larrytv: đầu trận Evil Larry vs Chill Guy (dùng 2.9–5.6s) (TV "kênh mới") — chỉ quay --no-upload rồi cắt khung vào assets/img/larrytv/LTV_TV_B_*.jpg
LAB['_ltv-chillguy'] = { a: 'evillarry', b: 'chillguy', arena: 'xmas', seed: 7, max: 6.4, stop: 'false' };
const VALS = new Set(['--w', '--h', '--fps', '--port', '--cdp-port', '--kbps']);
const IDS = args.filter((a, i) => !a.startsWith('--') && !VALS.has(args[i - 1]));
if (!IDS.length || IDS.some(id => !LAB[id])) { console.error('cách dùng: lab-video.js <id…>   (có: ' + Object.keys(LAB).join(', ') + ')'); process.exit(2); }
const VW = +opt('--w', 720), VH = +opt('--h', 1280), FPS = +opt('--fps', 30), KBPS = +opt('--kbps', 3500), PORT = +opt('--port', 8797), CDPP = +opt('--cdp-port', 9497);
const VDIR = path.join(ROOT, 'video'), INDEX = path.join(VDIR, 'films.json'); fs.mkdirSync(VDIR, { recursive: true });
const PROFILE = path.join((process.platform === 'win32' && fs.existsSync('D:/tools') ? 'D:/tools/tmp' : os.tmpdir()), 'lab-video-profile-' + CDPP);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const MIME = { '.wasm': 'application/wasm', '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.gif': 'image/gif', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.ogg': 'audio/ogg', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.svg': 'image/svg+xml' };
let gotFile = null;
const srv = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (req.method === 'POST' && u.pathname.startsWith('/__save/')) { const id = u.pathname.slice(8); if (!/^[a-z0-9_-]+$/i.test(id)) { res.writeHead(400); return res.end(); }
    const f = path.join(VDIR, id + '.mp4.part'), ws = fs.createWriteStream(f); req.pipe(ws); ws.on('finish', () => { gotFile = f; res.writeHead(200); res.end('ok'); }); ws.on('error', () => { res.writeHead(500); res.end(); }); return; }
  let p = decodeURIComponent(u.pathname); if (p === '/') p = '/index.html';
  const f = path.join(ROOT, path.normalize(p).replace(/^([\\/])+/, '')); if (!f.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  fs.stat(f, (e, s) => { if (e || !s.isFile()) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream', 'Content-Length': s.size, 'Cache-Control': 'no-store' }); fs.createReadStream(f).pipe(res); });
});
function browserPath() {
  const c = process.platform === 'win32'
    ? ['C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', 'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe', 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe']
    : ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', '/Applications/Chromium.app/Contents/MacOS/Chromium'];
  const p = c.find(x => fs.existsSync(x)); if (!p) throw new Error('không thấy Edge / Chrome'); return p; }
let browser = null;
function killBrowser() {   // chỉ giết trình duyệt của CHÍNH công cụ này (theo hồ sơ riêng)
  try { if (browser) { if (process.platform === 'win32') execSync(`taskkill /PID ${browser.pid} /T /F`, { stdio: 'ignore' }); else process.kill(-browser.pid, 'SIGTERM'); } } catch (e) {}
  try { if (process.platform === 'win32') { const pf = PROFILE.replace(/'/g, "''"); execSync(`powershell -NoProfile -Command "Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -and $_.CommandLine.Contains('${pf}') } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }"`, { stdio: 'ignore' }); }
    else execSync(`pkill -f -- ${JSON.stringify('--user-data-dir=' + PROFILE)}`, { stdio: 'ignore' }); } catch (e) {}
  browser = null; }
async function cdpUp() { try { return (await fetch(`http://127.0.0.1:${CDPP}/json/version`, { signal: AbortSignal.timeout(1500) })).ok; } catch (e) { return false; } }
async function openPage() {
  if (await cdpUp()) throw new Error(`cổng ${CDPP} đang bị trình duyệt khác dùng — thêm --cdp-port <cổng khác>`);
  fs.mkdirSync(PROFILE, { recursive: true });
  browser = spawn(browserPath(), ['--headless=new', `--remote-debugging-port=${CDPP}`, `--user-data-dir=${PROFILE}`, '--window-size=1920,1080', '--autoplay-policy=no-user-gesture-required', '--no-first-run', '--mute-audio', '--disable-audio-output',
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--ignore-gpu-blocklist', 'about:blank'], { detached: process.platform !== 'win32', stdio: 'ignore' });
  for (let i = 0; i < 60 && !(await cdpUp()); i++) await sleep(250);
  const tab = (await (await fetch(`http://127.0.0.1:${CDPP}/json`)).json()).find(t => t.type === 'page'); if (!tab) throw new Error('không mở được trang');
  const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let n = 0; const pend = new Map(), logs = [];
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
    else if (m.method === 'Runtime.exceptionThrown') logs.push('JS: ' + JSON.stringify(m.params.exceptionDetails).slice(0, 300));
    else if (m.method === 'Page.javascriptDialogOpening') ws.send(JSON.stringify({ id: ++n, method: 'Page.handleJavaScriptDialog', params: { accept: true } })); };
  const send = (method, params = {}) => new Promise(r => { const i = ++n; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async js => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true, timeout: 600000 });
    if (r.result && r.result.exceptionDetails) throw new Error('JS lỗi: ' + JSON.stringify(r.result.exceptionDetails).slice(0, 500)); return r.result && r.result.result ? r.result.result.value : undefined; };
  await send('Page.enable'); await send('Runtime.enable');
  return { ws, send, ev, logs }; }
function readIndex() { try { return JSON.parse(fs.readFileSync(INDEX, 'utf8')); } catch (e) { return {}; } }
const addScript = src => `new Promise((r,j)=>{ const s=document.createElement('script'); s.src='${src}?'+Date.now(); s.onload=r; s.onerror=()=>j('không tải được ${src}'); document.body.appendChild(s); })`;
(async () => {
  require('./ram-guard.js')({ name: 'lab-video', onLow: killBrowser });   // 🛑 RAM trống dưới ngưỡng → tắt trình duyệt + dừng (anh 30/11)
  await new Promise(r => srv.listen(PORT, '127.0.0.1', r));
  process.on('exit', killBrowser); process.on('SIGINT', () => process.exit(130));
  let bad = 0;
  for (const id of IDS) {
    const L = LAB[id], T0 = Date.now(); gotFile = null; console.log(`🧪 ${id} · ${L.a} vs ${L.b} · sân ${L.arena || 'space'} · ${VW}×${VH} ${FPS} hình/giây`);
    let P = null;
    try {
      P = await openPage();
      await P.send('Page.navigate', { url: `http://127.0.0.1:${PORT}/${L.arena ? '?arena=' + L.arena : ''}` });
      let ok = false; for (let k = 0; k < 600 && !ok; k++) { await sleep(1000); try { ok = await P.ev("typeof goToBattle==='function' && !document.getElementById('bootScreen')"); } catch (e) {} }
      if (!ok) throw new Error('game không nạp xong sau 10 phút');
      await P.ev(addScript('tools/x/sim-inject.js')); await P.ev(addScript('tools/x/lab-video-page.js'));
      await P.ev(`(__lvRun(${JSON.stringify({ a: L.a, b: L.b, seed: L.seed, warm: L.warm, force: L.force, stop: L.stop, max: L.max, w: VW, h: VH, fps: FPS, vkbps: KBPS, up: '/__save/' + id, cw: VW })}), true)`);
      let st = null, last = -1, lastT = Date.now();
      for (;;) { await sleep(2000); st = await P.ev('window.__lv && JSON.stringify(window.__lv)').then(s => s && JSON.parse(s)).catch(() => null);
        if (!st) continue; if (st.done) break;
        if (st.i !== last) { last = st.i; lastT = Date.now(); process.stdout.write(`\r  ${st.phase} ${st.i}/${st.n} khung · ${Math.round((Date.now() - T0) / 1000)}s      `); }
        else if (Date.now() - lastT > 10 * 60e3) throw new Error(`đứng ở "${st.phase}" quá 10 phút`); }
      process.stdout.write('\n');
      if (st.err) throw new Error(st.err);
      for (let k = 0; k < 100 && !gotFile; k++) await sleep(100); if (!gotFile) throw new Error('không nhận được file');
      const dst = path.join(VDIR, id + '.mp4'), buf = fs.readFileSync(gotFile); if (buf.length !== st.info.bytes) throw new Error(`file nhận ${buf.length} byte ≠ ${st.info.bytes}`);
      fs.renameSync(gotFile, dst);
      const i = st.info; console.log(`  ✅ video/${id}.mp4 · ${i.w}×${i.h} · ${i.dur}s · ${(i.bytes / 1048576).toFixed(1)} MB · ${i.vcodec} + ${i.acodec} · ${i.sfx} tiếng${i.miss.length ? ' · ⚠️ THIẾU tiếng: ' + i.miss.join(', ') : ''}${i.errs.length ? ' · ⚠️ lỗi JS: ' + i.errs.join(' | ') : ''}`);
      if (!has('--no-upload')) {
        const I = readIndex(); I[id] = Object.assign({}, I[id] || {}, { w: i.w, hgt: i.h, dur: i.dur, fps: i.fps }); fs.writeFileSync(INDEX, JSON.stringify(I, null, 1) + '\n');
        try { console.log(`  ☁️ đã đẩy lên release: ${await require('./film-release.js').publish(id, dst, { keep: has('--keep') })}`); }
        catch (e) { bad++; console.log(`  ❌ CHƯA đẩy lên release (${e.message}) — file vẫn ở video/${id}.mp4, chạy lại: tools/x/film-release.js ${id}`); } }
    } catch (e) { bad++; console.log(`\n  ❌ ${id}: ${String(e.message || e).slice(0, 800)}`); if (P && P.logs.length) console.log('  ' + P.logs.slice(-5).join('\n  ')); try { if (gotFile) fs.rmSync(gotFile, { force: true }); } catch (e2) {} }
    try { if (P) P.ws.close(); } catch (e) {} killBrowser(); await sleep(1500);
  }
  srv.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error('LỖI ' + e.message); killBrowser(); process.exit(1); });
