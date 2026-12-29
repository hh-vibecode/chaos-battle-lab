require('./an-cua-so.js');   // 🙈 chương trình phụ chạy ẩn, không bật cửa sổ (Windows)
// 📸 CHỤP NHANH trận 1vs1 (Mac): ảnh tĩnh ở các giây cho trước, vài giây / trận — soát thanh máu, VFX, bố cục mà KHÔNG phải quay video (không ghi lịch sử trận).
//   NODE_PATH=<playwright> node tools/x/match-shot.js <thư mục> --p "doge:boxingcat,kingcheems:poordog" [--at 4,8] [--seed 2] [--arena blue] [--w 720]
//   [--inject f.js] kịch bản như render-match · [--do "3:<js>||5.5:<js>"] chạy js trong trang ĐÚNG giây đó (ép trạng thái skill để soát; giây nào trùng --at thì chạy trước rồi mới chụp)
//   Ra <thư mục>/<a>-<b>-<giây>.jpg + all.jpg (ghép ngang tất cả)
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), { execFileSync } = require('child_process'), core = require('./match-core.js');
const ROOT = path.resolve(__dirname, '../..'), args = process.argv.slice(2), OUT = path.resolve(args[0]), opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const INJECT = opt('--inject', null) ? fs.readFileSync(opt('--inject'), 'utf8') : null;   // --inject f.js: kịch bản riêng (như render-match), nạp ngay sau START
const TEAM = opt('--team', null) ? opt('--team').split(':').map(t => t.split(',')) : null;   // 👥 --team a1,a2,a3:b1,b2,b3 = Team Battle 3vs3
const PAIRS = TEAM ? [[TEAM[0][0], TEAM[1][0]]] : opt('--p', 'cheems:huhcat').split(',').map(x => x.split(':')), AT = opt('--at', '4,8').split(',').map(Number), SEED = +opt('--seed', 2), CW = +opt('--w', 720), ARENA = opt('--arena', 'space'), QS = opt('--qs', ''), DO = (opt('--do', '') || '').split('||').filter(Boolean).map(x => { const i = x.indexOf(':'); return [+x.slice(0, i), x.slice(i + 1)]; });   // --qs 'hpstyle=pixel': thêm tham số URL
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const srv = await core.serveRoot(ROOT), DURS = core.audioDurations(ROOT), files = [];
  const WIN = process.platform === 'win32', EXE = WIN ? ['C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe', 'C:\Program Files\Microsoft\Edge\Application\msedge.exe'].find(f => fs.existsSync(f)) : undefined;   // 🪟 Windows (09/12): Edge của máy
  const br = await chromium.launch({ executablePath: EXE, args: ['--disable-audio-output', '--autoplay-policy=no-user-gesture-required', '--enable-gpu', WIN ? '--use-angle=d3d11' : '--use-angle=metal', '--ignore-gpu-blocklist'] });
  require('./ram-guard.js')({ name: 'match-shot', onLow: () => { try { br.close(); } catch (e) {} } });
  try { for (const [A, B] of PAIRS) {
    const pg = await br.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: core.VIEW(CW).deviceScaleFactor }); pg.on('pageerror', e => console.log('⚠️', A, B, e.message.slice(0, 160))); if (process.env.SHOT_LOG) { pg.on('console', m => console.log('🖥️', m.text().slice(0, 200))); pg.on('response', r => { if (r.status() >= 400) console.log('🚫', r.status(), r.url().slice(0, 160)); }); }   // SHOT_LOG=1: in log trang (gỡ lỗi)
    await pg.goto(`http://127.0.0.1:${srv.address().port}/index.html?lean=1&arena=${ARENA}${QS ? '&' + QS : ''}`); await pg.waitForFunction(() => !document.getElementById('bootScreen'), null, { timeout: 120000 });
    await pg.evaluate(core.PAGE_PICK, { A, B, cw: CW, TEAM }); await pg.evaluate(async g => { if (g.includes('summonercat') && typeof SMN_POOL !== 'undefined') g = [...g, ...SMN_POOL]; await Promise.all(g.map(k => ASSETS.loadChar(k).catch(() => {}))); }, TEAM ? TEAM.flat() : [A, B]);   // trang nhẹ (?lean=1): nạp đủ đồ 2 meme TRƯỚC khi đóng băng đồng hồ
    await pg.waitForLoadState('networkidle').catch(() => {}); await pg.waitForTimeout(400); await pg.evaluate(() => document.fonts.ready);
    await pg.evaluate(core.PAGE_MUSIC, { DURS }); await pg.evaluate(core.PAGE_START, SEED); if (INJECT) await pg.evaluate(INJECT); for (let i = 0; !(await pg.evaluate(() => fighters.length >= 2 && __raf.size > 0)); i++) { if (i > 200) throw new Error(A + ' vs ' + B + ': trận không bắt đầu'); await new Promise(r => setTimeout(r, 100)); }   // KHÔNG dùng waitForFunction: nó chờ bằng rAF / timer của trang, mà đồng hồ trang đã là đồng hồ ảo
    const cdp = await pg.context().newCDPSession(pg), rc = await pg.evaluate(() => { const r = document.getElementById('arena').getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; }); let t = 0;
    const PLAN = [...new Set([...AT, ...DO.map(d => d[0])])].sort((a, b) => a - b);
    for (const at of PLAN) { for (let g = 0; g < 2000; g++) { const vt = await pg.evaluate(() => __vt), n = Math.round((at - vt) * 60); if (n <= 0) break; const r = await pg.evaluate(core.STEP, { n, FPS: 60, stopAt: 600 }); if (r === true) break; if (r === null) await new Promise(q => setTimeout(q, 20)); } t = at;   // 👥 null = Team Battle đang nạp quân mới
      for (const [dt, js] of DO) if (dt === at) { const _r = await pg.evaluate(js); if (_r !== undefined && _r !== null) console.log('do', at, typeof _r === 'string' ? _r : JSON.stringify(_r)); }   // js trả giá trị → in ra (soát trạng thái)
      if (!AT.includes(at)) continue;
      const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 90, clip: { ...rc, scale: core.VIEW(CW).deviceScaleFactor } }), f = path.join(OUT, `${A}-${B}-${at}${QS ? '-' + QS.replace(/\W+/g, '') : ''}.jpg`); fs.writeFileSync(f, Buffer.from(data, 'base64')); files.push(f); }
    await pg.close(); console.log('📸', A, 'vs', B); }
  } finally { await br.close(); srv.close(); }
  if (files.length > 1) execFileSync(process.platform === 'win32' && fs.existsSync('D:/tools/ffmpeg/ffmpeg.exe') ? 'D:/tools/ffmpeg/ffmpeg.exe' : 'ffmpeg', ['-y', '-v', 'error', ...files.flatMap(f => ['-i', f]), '-filter_complex', files.map((_, i) => `[${i}]scale=480:-2[a${i}]`).join(';') + ';' + files.map((_, i) => `[a${i}]`).join('') + `hstack=${files.length}`, path.join(OUT, 'all.jpg')]);
  process.exit(0);
})().catch(e => { console.error('❌', e.message); process.exit(1); });
