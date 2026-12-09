// 🎆 CHỤP THỬ hiệu ứng Effekseer (anh 08/12) — xem mẫu trước khi đưa vào game. Mac + Windows (cần Node + playwright, xem skill chay-thu / xuat-video cho NODE_PATH).
//   node tools/efk/shoot.js <thư mục ra> <các khung, vd 4,10,18,28,45> <đường dẫn .efk tính từ EFK_HOME> ...
//   EFK_HOME mặc định ~/tools/effekseer (Mac) — chứa web/ (runtime) + Sample/ + contrib/. Ra <ra>/<tên>__<khung>.jpg (320px, nền tím tối).
//   Đổi .efkproj/.efkefc → .efk trước: Mac `~/tools/effekseer/cli/Effekseer -cui -in <file> -e <out.efk>` (docs/notes/vfx-cong-cu.md).
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const WIN = process.platform === 'win32';   // Windows (09/12): EFK_HOME = D:\tools\effekseer, trình duyệt = Edge của máy
const ROOT = path.resolve(process.env.EFK_HOME || (WIN ? 'D:/tools/effekseer' : path.join(require('os').homedir(), 'tools/effekseer'))), PAGE = path.join(__dirname, 'preview.html');
const EXE = WIN ? ['C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', 'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'].find(f => fs.existsSync(f)) : undefined;
const [out, fr, ...effs] = process.argv.slice(2); const frames = fr.split(',').map(Number);
const MIME = { '.wasm': 'application/wasm', '.html': 'text/html', '.js': 'text/javascript' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); const p = u === '/preview.html' ? PAGE : path.join(ROOT, u);
  if (!p.startsWith(ROOT) && p !== PAGE || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.statusCode = 404; return r.end(); }
  r.setHeader('Content-Type', MIME[path.extname(p)] || 'application/octet-stream'); fs.createReadStream(p).pipe(r); }).listen(8799);
(async () => { const b = await chromium.launch({ executablePath: EXE, args: ['--disable-audio-output', '--mute-audio'] }); try {
  const pg = await b.newPage(); pg.on('console', m => { if (/ERR/.test(m.text())) console.log(m.text()); });
  await pg.goto('http://localhost:8799/preview.html'); await pg.waitForFunction('window.__ready', null, { timeout: 20000 }); fs.mkdirSync(out, { recursive: true });
  for (const e of effs) { const imgs = await pg.evaluate(([p, f, c]) => window.shoot(p, f, c), ['/' + e, frames, process.env.EFK_CAM ? JSON.parse(process.env.EFK_CAM) : null]); if (!imgs) { console.log('fail', e); continue; }
    const nm = e.replace(/[\/]/g, '_').replace(/\.efk$/, ''); imgs.forEach((d, i) => fs.writeFileSync(path.join(out, `${nm}__${String(frames[i]).padStart(3, '0')}.jpg`), Buffer.from(d.split(',')[1], 'base64'))); console.log('ok', nm); }
} finally { await b.close(); srv.close(); } })();
