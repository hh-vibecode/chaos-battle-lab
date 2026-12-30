require('./an-cua-so.js');   // 🙈 chương trình phụ chạy ẩn, không bật cửa sổ (Windows)
// ⚡ DÒ SEED / TEST NHANH 1vs1 (viết lại 03/12/2026, anh: "sim phải fix, chạy seed thế nhanh hơn") — Windows + Mac, chỉ cần Node + Edge/Chrome (không playwright / ffmpeg).
//   node tools/x/sim.js <meme> --vs a,b|all [--n 10] [--seed 1] [--arena xmas] [--song type=key] [--inject f.js] [--par 2]
//   Windows (bash): ELECTRON_RUN_AS_NODE=1 "/d/Microsoft VS Code/Code.exe" tools/x/sim.js meowl --vs huhcat --n 10
//
// 🎯 RA ĐÚNG TRẬN MÁY QUAY: chạy CÙNG lõi giả lập với render-match (tools/x/match-core.js — đồng hồ ảo, tiếng ảo, máy dò nhịp của meme nhạc,
//    cùng khổ khung 360, cùng sân, cùng trí nhớ Morse Cat, cùng --inject), MỖI SEED 1 TAB MỚI (không dính trạng thái trận trước).
//    → seed nào sim.js ra kết quả gì thì `render-match --seed N` quay ra đúng trận đó (nhớ đưa CÙNG --arena / --song / --inject).
// ⚡ NHANH + NHẸ: trang mở ở CHẾ ĐỘ NHẸ (index.html?lean=1, js/boot.js): chỉ tải phần thiết yếu + đúng 2 meme vào trận (không nạp ~200 MB ảnh/tiếng của cả roster),
//    mặc định TẮT VẼ canvas chính (logic trận giữ nguyên — kiểm 03/12: tắt vẽ / vẽ ra cùng kết quả). Trận đòi ảnh của nhóm chưa tải → tự chạy lại seed đó với đủ nhóm.
//
//   --vs all     : đấu MỌI meme trong roster (trừ trainingdummy / fanchar)
//   --n / --seed : số seed mỗi cặp, bắt đầu từ --seed (mặc định 1) — cùng seed ra cùng trận
//   --arena k    : sân (như render-match --arena) · --song type=key: meme nhạc chỉ chơi 1 bài · --inject f.js: kịch bản riêng (như render-match)
//   --par N      : chạy N trận cùng lúc (mỗi trận 1 tab; mặc định 1 — máy ít RAM để 1) · --draw: vẫn vẽ (chậm hơn, để soát)
//   --max 90     : giây ảo tối đa / trận · --force "<js>" (chạy ngay sau START) · --extra "<js>" (in thêm số liệu lúc hết trận)
//   --dps        : ĐO DAME (anh 26/11): đấu BÙ NHÌN bất tử (đi lại như meme thường, đánh lại 40/0.8s), chạy đủ --max (mặc định 25s ảo). Chuẩn ~1000–1200 dame / 22–25s.
//   --immortal   : CẢ 2 VÔ HẠN MÁU (anh 27/11), đánh đủ --max (mặc định 25s) → đếm dame meme gây ra (~1000 / 22–26s = đạt)
//   --keep       : để trình duyệt ngầm mở cho lần chạy sau (mặc định xong là TẮT — luật RAM). Tắt tay: sim.js --stop
// Mỗi trận in: ai thắng · giây (2 số lẻ, như render-match --sim) · máu còn · LẬT KÈO (anh 02/12: giữa / cuối trận con thắng từng kém > 200 máu).
// 🛑 Gắn ram-guard: RAM trống < 2500 MB → tắt trình duyệt của mình + dừng (in rõ lý do).
const fs = require('fs'), path = require('path'), os = require('os'), { spawn, execSync } = require('child_process');
const core = require('./match-core.js');
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; }, has = k => args.includes(k);
const ROOT = path.resolve(__dirname, '..', '..'), PORT = +opt('--port', 9456);
const TMP = (process.platform === 'win32' && fs.existsSync('D:/tools')) ? 'D:/tools/tmp' : os.tmpdir(); fs.mkdirSync(TMP, { recursive: true });
const PROFILE = path.join(TMP, 'cbl-sim-profile'), PIDF = path.join(TMP, 'cbl-sim-pid.txt');
const sleep = ms => new Promise(r => setTimeout(r, ms));

function _pwShell() { try { const d = path.join(os.homedir(), 'Library/Caches/ms-playwright');
  return fs.readdirSync(d).filter(n => /^chromium_headless_shell-\d+$/.test(n)).sort((a, b) => +b.split('-')[1] - +a.split('-')[1])
    .flatMap(n => ['mac-arm64', 'mac-x64', 'mac'].map(a => path.join(d, n, 'chrome-headless-shell-' + a, 'chrome-headless-shell'))); } catch (e) { return []; } }
function browserPath() {
  const c = process.platform === 'win32'
    ? ['C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', 'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe', 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe']
    // 🍎 (anh 05/12: "không mở được Chrome nữa") Mac: ƯU TIÊN bản chrome-headless-shell của Playwright — chương trình RIÊNG, nhẹ hơn,
    //    KHÔNG đụng Chrome của anh (Chrome thật chạy ngầm → anh bấm mở Chrome thì Mac tưởng đã mở, không hiện cửa sổ).
    : [..._pwShell(), '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', '/Applications/Chromium.app/Contents/MacOS/Chromium'];
  const p = c.find(f => fs.existsSync(f)); if (!p) throw new Error('không thấy Edge/Chrome'); return p;
}
function stopBrowser() {   // chỉ tắt trình duyệt CỦA sim.js (đúng hồ sơ cbl-sim-profile)
  if (fs.existsSync(PIDF)) { const pid = +fs.readFileSync(PIDF, 'utf8'); try { if (process.platform === 'win32') execSync(`taskkill /PID ${pid} /T /F`, { stdio: 'ignore' }); else process.kill(pid, 'SIGTERM'); } catch (e) {} fs.rmSync(PIDF, { force: true }); }
  try { if (process.platform === 'win32') { const pf = PROFILE.replace(/\//g, '\\').replace(/'/g, "''");
      execSync(`powershell -NoProfile -Command "Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -and $_.CommandLine.Contains('${pf}') } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }"`, { stdio: 'ignore', timeout: 20000 }); }
    else execSync(`pkill -f -- ${JSON.stringify('--user-data-dir=' + PROFILE)}`, { stdio: 'ignore' }); } catch (e) {}
}
const verUrl = `http://127.0.0.1:${PORT}/json/version`;
async function browserWs() { try { const r = await fetch(verUrl, { signal: AbortSignal.timeout(1500) }); return r.ok ? (await r.json()).webSocketDebuggerUrl : null; } catch (e) { return null; } }

// --- CDP thô: 1 kết nối tới trình duyệt, mỗi tab 1 phiên (sessionId) ---
function cdpClient(wsUrl) {
  const ws = new WebSocket(wsUrl); let id = 0; const pend = new Map(), on = new Map();
  ws.onmessage = ev => { const m = JSON.parse(ev.data);
    if (m.id && pend.has(m.id)) { const p = pend.get(m.id); pend.delete(m.id); m.error ? p.j(new Error(m.error.message)) : p.r(m.result); return; }
    if (m.sessionId && on.has(m.sessionId)) on.get(m.sessionId)(m); };
  const send = (method, params = {}, sessionId) => new Promise((r, j) => { const i = ++id; pend.set(i, { r, j }); ws.send(JSON.stringify({ id: i, method, params, ...(sessionId ? { sessionId } : {}) })); });
  return { ready: new Promise((r, j) => { ws.onopen = r; ws.onerror = j; }), send, on, close: () => ws.close() };
}

(async () => {
  if (has('--stop')) { stopBrowser(); console.log('đã tắt trình duyệt ngầm của sim.js'); return; }
  const ME = args[0]; if (!ME || ME.startsWith('--')) { console.log('usage: sim.js <meme> --vs a,b|all [--n 10] [--seed 1] [--arena k] [--song t=k] [--inject f.js] [--par 2] [--dps|--immortal]'); process.exit(2); }
  const IMM = has('--immortal'), DPS = has('--dps') || IMM, N = +opt('--n', 3), SEED = +opt('--seed', 1), MAX = +opt('--max', DPS ? 25 : 90), PAR = Math.max(1, +opt('--par', 1));
  const ARENA = opt('--arena', ''), SONG = opt('--song', '') ? Object.fromEntries(opt('--song').split(',').map(kv => kv.split('='))) : null;
  const INJECT = opt('--inject', '') ? fs.readFileSync(opt('--inject'), 'utf8') : null, FORCE = opt('--force', ''), EXTRA = opt('--extra', ''), DRAW = has('--draw') || has('--slow'), CW = +opt('--cw', 360), FPS = 60;   // --cw 1620: dò ở ĐÚNG cỡ quay 3K (03/12: trận Boxing Cat ra khác theo độ nét)
  let vsArg = opt('--vs', DPS ? 'cheems' : opt('--team', '') ? 'team' : ''); if (!vsArg) { console.log('thiếu --vs'); process.exit(2); }
  if (process.platform === 'win32' && fs.existsSync('D:/tools/ffmpeg') && !String(process.env.PATH).includes('tools/ffmpeg') && !String(process.env.PATH).includes('tools\\ffmpeg')) process.env.PATH = 'D:\\tools\\ffmpeg;' + process.env.PATH;   // ffprobe đo độ dài tiếng
  const DURS = core.audioDurations(ROOT), MC = core.mcSaid();
  let keep = has('--keep'), quitting = false;
  const bye = () => { if (!keep) stopBrowser(); };
  require('./ram-guard.js')({ name: 'sim.js', budgetMB: 5000, onLow: () => { quitting = true; stopBrowser(); } });

  // máy chủ tĩnh riêng (cổng ngẫu nhiên, tự tắt khi xong) + trình duyệt ngầm riêng (cổng 9456, hồ sơ cbl-sim-profile — không đụng cdp.js 9455)
  const srv = await core.serveRoot(ROOT), HTTP = srv.address().port;
  let wsUrl = await browserWs();
  if (!wsUrl) {
    fs.mkdirSync(PROFILE, { recursive: true });
    const ch = spawn(browserPath(), ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${PROFILE}`, '--no-first-run', '--no-default-browser-check', '--disable-extensions',
      '--autoplay-policy=no-user-gesture-required', '--mute-audio', '--disable-audio-output', '--disable-background-timer-throttling', '--disable-renderer-backgrounding',
      '--disable-backgrounding-occluded-windows', '--window-size=1920,1080',
      // 🪶 (03/12) bớt dịch vụ nền của Edge: trình duyệt trống ~750 MB → ~300 MB. Vẽ CPU (--disable-gpu) không đổi logic trận (như render-match --cpu).
      '--disable-gpu', '--disable-background-networking', '--disable-component-update', '--disable-sync', '--disable-default-apps', '--no-pings', '--disable-breakpad', '--disable-crash-reporter', '--disable-site-isolation-trials',
      '--disable-features=Translate,OptimizationHints,MediaRouter,EdgeCollections,msEdgeShopping,msImplicitSignin,AutofillServerCommunication,CalculateNativeWinOcclusion,InterestFeedContentSuggestions,BackForwardCache,SpareRendererForSitePerProcess',
      'about:blank'], { detached: true, stdio: 'ignore' });
    ch.unref(); fs.writeFileSync(PIDF, String(ch.pid));
    for (let i = 0; i < 60 && !(wsUrl = await browserWs()); i++) await sleep(250);
    if (!wsUrl) { srv.close(); bye(); throw new Error('trình duyệt ngầm không lên'); }
  }
  const C = cdpClient(wsUrl); await C.ready;

  // 1 tab = 1 trận (hoặc 1 lần lấy danh sách roster)
  async function openTab() {
    const { targetId } = await C.send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await C.send('Target.attachToTarget', { targetId, flatten: true });
    const errs = []; C.on.set(sessionId, m => { if (m.method === 'Runtime.exceptionThrown') errs.push(String((m.params.exceptionDetails.exception || {}).description || m.params.exceptionDetails.text).split('\n')[0].slice(0, 160)); });
    const S = (m, p) => C.send(m, p, sessionId);
    const ev = async (expr, timeout) => { const r = await S('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true, ...(timeout ? { timeout } : {}) });
      if (r.exceptionDetails) throw new Error(String((r.exceptionDetails.exception || {}).description || r.exceptionDetails.text).split('\n')[0]); return r.result.value; };
    const call = (fn, arg, timeout) => ev(`(${fn})(${arg === undefined ? '' : JSON.stringify(arg)})`, timeout);
    await S('Runtime.enable'); await S('Page.enable');
    const V = core.VIEW(CW); await S('Emulation.setDeviceMetricsOverride', { width: V.width, height: V.height, deviceScaleFactor: V.deviceScaleFactor, mobile: false });
    // như render-match: trang mới tinh (không nhớ sân / cài đặt cũ) + trí nhớ Morse Cat + bài ép của meme nhạc
    await S('Page.addScriptToEvaluateOnNewDocument', { source: `try{localStorage.clear(); ${MC != null ? `localStorage.setItem('cbs_mc_said', ${JSON.stringify(MC)});` : ''}}catch(e){} ${SONG ? `window.__songOnly=${JSON.stringify(SONG)};` : ''}` });
    await S('Page.navigate', { url: `http://127.0.0.1:${HTTP}/index.html?lean=1${ARENA ? '&arena=' + encodeURIComponent(ARENA) : ''}` });
    const WAIT = +(process.env.SIM_BOOT_SEC || 120);
    for (let i = 0; ; i++) { let ok = false, why = ''; try { ok = await ev(`document.readyState==='complete' && typeof roster!=='undefined' && !document.getElementById('bootScreen')`); } catch (e) { why = e.message; }
      if (ok) break;
      if (i > WAIT * 5) { let st = ''; try { st = await ev(`JSON.stringify({url:location.href, rs:document.readyState, boot:!!document.getElementById('bootScreen'), roster:typeof roster, pct:(document.getElementById('bootPct')||{}).textContent})`); } catch (e) { st = 'không đọc được trang: ' + e.message; }
        throw new Error(`trang không mở xong sau ${WAIT}s · ${st} ${why} · lỗi JS: ${errs.slice(0, 3).join(" | ") || "không"}`); }
      await sleep(200); }
    return { ev, call, errs, close: () => C.send('Target.closeTarget', { targetId }).catch(() => {}) };
  }

  const TEAM = opt('--team', '') ? opt('--team').split(':').map(t => t.split(',')) : null;   // 👥 --team a1,a2,a3:b1,b2,b3 = TEAM BATTLE 3vs3 (như render-match --team)
  // ⭐ --fan <commenter> --vs a+b+c,d+e+f = COMMENTER BATTLE (30/12): mỗi cụm nối bằng "+" là đội 3 meme · --vs all = chia cả roster thành cụm 3 · --buff '{"dmgMul":1.25,"lives":2}' = buff bánh quay
  const FAN = has('--fan') ? ME : '', FBUFF = JSON.parse(opt('--buff', '{}'));
  let list = TEAM ? ['team'] : vsArg.split(',').filter(Boolean);
  if (vsArg === 'all') { const t = await openTab(); list = await t.ev(`roster.map(c=>c.charKey).filter(k=>k&&k!==${JSON.stringify(ME)}&&k!=='trainingdummy'&&k!=='fanchar')`); await t.close();
    if (FAN) { list = list.filter(k => k !== 'flyingcat' && k !== 'loooongcat'); while (list.length % 3) list.push(list[list.length % 7]); list = Array.from({ length: list.length / 3 }, (_, i) => list.slice(i * 3, i * 3 + 3).join('+')); } }
  const jobs = []; for (const o of list) for (let i = 0; i < N; i++) jobs.push([o, SEED + i]);
  console.log(`⚡ ${ME} vs ${list.length > 6 ? list.length + ' meme' : list.join(', ')} · ${jobs.length} trận · sân ${ARENA || 'mặc định'}${SONG ? ' · bài ' + opt('--song') : ''}${INJECT ? ' · inject ' + path.basename(opt('--inject')) : ''} · ${DRAW ? 'có vẽ' : 'tắt vẽ'} · song song ${PAR}`);

  // 1 trận: mở tab → chọn meme → chờ ảnh 2 meme → START (lõi chung) → chạy theo đồng hồ ảo trong trang → kết quả + dòng máu để tìm lật kèo
  // 🐢 (28/12) V.shader = shader riêng từng meme (Jin-Chad, Unchill Guy, Spider Cat…): để chạy lúc tắt vẽ thì trình duyệt phình 5,5 GB trong 10 giây
  const extraGroups = {};   // cặp nào từng đòi nhóm ảnh ngoài 2 meme → nạp sẵn cho các seed sau
  // 🐢 (05/12) TẮT VẼ thì tắt luôn shader WebGL (VfxGL): chrome-headless-shell vẽ WebGL bằng CPU (SwiftShader) → hào quang lửa / sóng chấn của Boxing Cat
  //    làm 1 trận treo hàng chục phút. Chỉ là phần NHÌN (game không đọc kết quả vào logic). drawAura thật gọi Math.random 1 lần / ảnh mới
  //    (mã cache maskOf) → bản tắt gọi y như vậy để dãy random có seed KHÔNG lệch so với render-match.
  const VFX_OFF = core.VFX_OFF;   // 🦴 (23/12) bộ khớp Unchill Guy vẽ canvas riêng mỗi khung → tắt nốt, 1 trận từ 99s còn vài giây
  async function runOne(B, seed, more) {
    const t = await openTab(); const t0 = Date.now();
    try {
      await t.ev(`window.__leanMiss=new Set(); 1`);
      const foes = FAN ? B.split('+') : [];
      if (FAN) await t.call(({ ME, foes, buff }) => { const n = k => roster.findIndex(c => c.charKey === k), idx = foes.map(n); if (idx.some(i => i < 0)) throw new Error('không thấy meme: ' + foes.join(','));
        _fanPickKey = ME; const ri = _fanEnsureRoster(ME); if (ri == null) throw new Error('không thấy commenter ' + ME);
        _fanFoeN = foes.length; _fanIdxs = [ri, ...idx]; fanBuff = { hpAdd: 0, dmgMul: 1, spdMul: 1, recruit: 0, lives: 1, invTicks: 0, ...buff }; _fwRes = []; _fwSpun = 0; _fanEnterBattle(); }, { ME, foes, buff: FBUFF });
      else await t.call(core.PAGE_PICK, TEAM ? { A: TEAM[0][0], B: TEAM[1][0], cw: CW, DUO: false, TA: TEAM[0], TB: TEAM[1], FFA: null, TEAM } : { A: ME, B, cw: CW, DUO: false, TA: [ME], TB: [B], FFA: null });
      const groups = [...new Set(['misc', ...(TEAM ? TEAM.flat() : []), ...(TEAM && TEAM.flat().includes('summonercat') ? ['__smn'] : []), ...(more || []), ...(extraGroups[B] || [])])];
      await t.ev(`(async()=>{ const gs=[...new Set([${JSON.stringify(FAN ? 'fanchar' : ME)},${JSON.stringify(FAN ? 'fanchar' : B)},...${JSON.stringify(foes)},...${JSON.stringify(groups)}].flatMap(g=>g==='__smn'?(typeof SMN_POOL!=='undefined'?SMN_POOL:[]):g==='team'?[]:[g]))]; await Promise.all(gs.map(g=>ASSETS.loadChar(g).catch(()=>{})));
        await document.fonts.ready; for(let i=0;i<600 && ![...document.images].every(im=>im.complete);i++) await new Promise(r=>setTimeout(r,100)); return 1; })()`);
      await t.call(core.PAGE_MUSIC, { DURS });
      await t.ev(`window.__STEP=${core.STEP}; window.__RESULT=${core.RESULT}; 1`);
      await t.call(core.PAGE_START, seed);
      for (let i = 0; i < 300 && !(await t.ev(`fighters.length>=2 && __raf.size>0`)); i++) await sleep(100);
      if (INJECT) await t.ev(INJECT);
      if (FORCE) await t.ev(FORCE);
      if (!DRAW) await t.ev(`for(const k of ['drawImage','fill','stroke','fillRect','strokeRect','fillText','strokeText','putImageData']) ctx[k]=()=>{}; ${VFX_OFF} 1`);
      const r = await t.ev(`(async()=>{ const o=${JSON.stringify({ FPS, MAX, DPS, IMM, dummy: DPS && !IMM, stopAt: 14, extra: EXTRA || null })};
        if(o.dummy){ const d=fighters.find(f=>f.slotIdx===1); if(d){ d.type='__dummy__'; d.maxHp=d.hp=1e7; d._dmCD=30;
          d.doAbility=function(){ if(--this._dmCD>0) return; const e=this.enemy; if(e&&!e.dead&&Math.hypot(e.x-this.x,e.y-this.y)<this.size+(e.size||20)+MELEE_REACH){ e.takeDamage(40,this); this._dmCD=48; } }; } }
        const imm=()=>{ for(const f of fighters){ if(f.maxHp<1e6){ f.maxHp=1e7; f.hp=1e7; } else if(f.hp<5e6) f.hp=1e7; } };
        if(o.IMM) imm();
        const tr=[], side=s=>fighters.find(f=>f.slotIdx===s);
        for(;;){ const done=__STEP({ n:o.IMM?6:15, FPS:o.FPS, stopAt:o.stopAt, DOMAIN:null }); if(o.IMM) imm();
          if(done===null){ await new Promise(r=>{ const mc=new MessageChannel(); mc.port1.onmessage=()=>r(); mc.port2.postMessage(0); }); continue; }   // 👥 Team Battle đang nạp ảnh quân mới
          const a=side(0), b=side(1); if(a&&b) tr.push([+__vt.toFixed(2), Math.max(0,Math.round(a.hp)), Math.max(0,Math.round(b.hp))]);
          if(o.dummy && a && a.dead) break;
          if(done || __vt>=o.MAX || (loop._fanDone && (o.fanEnd=(o.fanEnd||0)+1)>4)) break;   // ⭐ Commenter Battle: hết trận = _fanDone (không có _koTimer) → chạy thêm 1 giây

          if(tr.length%16===0) await new Promise(r=>{ const mc=new MessageChannel(); mc.port1.onmessage=()=>r(); mc.port2.postMessage(0); }); }   // nhường luồng ~240 khung/lần như render-match (KHÔNG dùng setTimeout: đã thành đồng hồ ảo)
        const R=__RESULT(); if(fanCtx && loop._fanDone){ const a0=fighters.some(f=>f.team===0&&!f.dead), a1=fighters.some(f=>f.team===1&&!f.dead); R.win=a0&&!a1?'a':a1&&!a0?'b':null; } R.dealt=Math.round((_matchStats[0]&&_matchStats[0].dmg)||0); R.tr=tr;
        const act=new Set(ASSETS.status().active); R.miss=[...window.__leanMiss].filter(g=>!act.has(g));
        if(o.extra){ try{ R.extra=(0,eval)(o.extra); }catch(e){ R.extra='extra: '+e.message; } }
        return R; })()`);
      r.seed = seed; r.B = B; r.realSec = +((Date.now() - t0) / 1000).toFixed(1); r.errs = t.errs.slice(0, 3);
      return r;
    } finally { await t.close(); }
  }

  // LẬT KÈO: trong khoảng 35% trận trở đi (trừ 0.3s cuối), lúc con thắng ít máu hơn con thua nhiều nhất
  const FLIP_GAP = 200;   // anh 03/12: lật kèo = chênh máu > 200
  const flip = r => { if (!r.win || !r.tr || r.tr.length < 4) return null; const w = r.win === 'a' ? 1 : 2, l = 3 - w, T = r.tr[r.tr.length - 1][0]; let best = null;
    for (const s of r.tr) { if (s[0] < 0.35 * T || s[0] > T - 0.3) continue; const gap = s[l] - s[w]; if (gap > 0 && (!best || gap > best.gap)) best = { t: s[0], hw: s[w], hl: s[l], gap }; }
    return best && best.gap > FLIP_GAP ? best : null; };

  const line = r => { if (DPS) return `dame ${String(r.dealt).padStart(5)} trong ${r.t.toFixed(2).padStart(6)}s  seed ${r.seed}  (${r.realSec}s thật)${r.extra !== undefined ? '  ' + JSON.stringify(r.extra) : ''}`;
    const f = flip(r), W = r.win ? (r.win === 'a' ? ME : r.B) : null;
    return `seed ${String(r.seed).padStart(3)} · ${(W ? W + ' thắng' : 'hoà/chưa xong').padEnd(26)} · ${r.t.toFixed(2).padStart(6)}s · ${r.hp.map(h => h[0] + ' ' + h[1] + '/' + h[2]).join(' · ')}`
      + (f ? ` · 🔄 LẬT KÈO ${f.t.toFixed(1)}s: ${W} ${f.hw} / ${W === ME ? r.B : ME} ${f.hl}` : '') + `  (${r.realSec}s thật)` + (r.extra !== undefined ? '  ' + JSON.stringify(r.extra) : ''); };

  const res = [], T0 = Date.now(); let qi = 0;
  await Promise.all(Array.from({ length: Math.min(PAR, jobs.length) }, async () => {
    while (qi < jobs.length && !quitting) { const [B, seed] = jobs[qi++];
      try { let r = await runOne(B, seed);
        if (r.miss && r.miss.length) { extraGroups[B] = [...new Set([...(extraGroups[B] || []), ...r.miss])]; console.log(`  (seed ${seed}: trận đòi thêm ảnh nhóm ${r.miss.join(', ')} → chạy lại seed này với đủ ảnh)`); r = await runOne(B, seed, r.miss); }
        res.push(r); console.log(line(r) + (r.errs.length ? '  ⚠️ ' + r.errs.join(' | ') : '') + (r.miss && r.miss.length ? '  ⚠️ vẫn thiếu ảnh ' + r.miss.join(',') : '')); }
      catch (e) { console.log(`seed ${seed} vs ${B}: LỖI ${e.message.slice(0, 200)}`); } } }));
  C.close(); srv.close(); bye();
  if (!res.length) return;
  if (DPS) { const v = res.map(r => r.dealt), avg = Math.round(v.reduce((a, b) => a + b, 0) / v.length);
    console.log(`\n${ME}: dame trung bình ${avg} trong ${MAX}s ảo (thấp ${Math.min(...v)} · cao ${Math.max(...v)}) · chuẩn 1000–1200 → ${avg < 1000 ? 'YẾU' : avg > 1200 ? 'MẠNH' : 'ỔN'}`); return; }
  const mine = res.filter(r => r.win === 'a').length, by = {};
  for (const r of res) { const o = by[r.B] || (by[r.B] = { w: 0, n: 0 }); o.n++; if (r.win === 'a') o.w++; }
  console.log(`\n${ME}: thắng ${mine}/${res.length} (${Math.round(mine / res.length * 100)}%) · ${((Date.now() - T0) / 1000).toFixed(0)}s thật · ${Object.entries(by).map(([k, o]) => `${k} ${o.w}/${o.n}`).join(' · ')}`);
  // 📋 bảng đề cử (anh 02/12): LẬT KÈO lên đầu, rồi trận SÁT (con thắng còn ít máu nhất)
  const left = r => { if (!r.win) return 9; const h = r.hp[r.win === 'a' ? 0 : 1]; return h[1] / h[2]; };
  const rank = [...res].filter(r => r.win).sort((x, y) => (!!flip(y) - !!flip(x)) || (left(x) - left(y)));
  if (res.length > 1) { console.log('\n📋 đề cử (lật kèo trước, rồi trận sát):'); for (const r of rank.slice(0, 10)) console.log('  ' + line(r).replace(/\s+\(\d+(\.\d+)?s thật\)/, '')); }
})().catch(e => { console.error('LỖI', e.message); if (!has('--keep')) stopBrowser(); process.exit(1); });
