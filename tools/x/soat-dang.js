// 🧍 SOÁT TƯ THẾ (23/12/2026, anh: "tay chân khòe v m") — bắt dáng khoèo / sai khớp trong bảng RG_FORM (js/rig-limb.js), + chụp bảng dáng của nhân vật có khớp. Luật: skill dang-nhan-vat.
//   node tools/x/soat-dang.js                → soát số (tức thì, không cần trình duyệt)
//   node tools/x/soat-dang.js --anh ra.png   → vẽ mọi dáng của Unchill Guy chaos ra 1 tấm (Windows: NODE_PATH='D:\tools\pw\node_modules')
const fs = require('fs'), path = require('path'), vm = require('vm'), ROOT = path.resolve(__dirname, '../..');
const src = fs.readFileSync(path.join(ROOT, 'js/rig-limb.js'), 'utf8'), D = 180 / Math.PI;
const { RG_FORM, _rgForm, _rgAng } = vm.runInNewContext(src + ';({RG_FORM,_rgForm,_rgAng})', { Math, document: {} });
const K = { LEG: 270, AK: 58, AX: 22, UA: 138, FA: 134, L: 205, hF: [26, 2], hN: [-26, -6], sF: [0.72, -66], sN: [0.74, 70] };   // bộ xương chuẩn để đo (= chaos)
let bad = 0;
for (const n in RG_FORM) { const F = RG_FORM[n], f = _rgForm(n, K), L = [], E = [];
  const leg = (ft, o) => { const ax = ft[0] - K.AX * Math.cos(ft[2]) + K.AK * Math.sin(ft[2]), ay = ft[1] - K.AK * Math.cos(ft[2]) - K.AX * Math.sin(ft[2]), d = Math.hypot(ax - f.hx - o[0], ay - f.hy - o[1]) / K.LEG; return { d, x: ax, goi: 2 * Math.asin(Math.min(1, d)) * D, nhac: ft[1] < -8 }; };
  const s = leg(f.fn, K.hN), t = leg(f.ff, K.hF); L.push(`gối sau ${s.goi.toFixed(0)}° trước ${t.goi.toFixed(0)}°`);
  for (const [k, g] of [['sau', s], ['trước', t]]) { if (g.d > 0.997) E.push(`chân ${k} không với tới đất (${g.d.toFixed(2)})`); if (g.goi < 55) E.push(`gối ${k} gập quá (${g.goi.toFixed(0)}°)`); }
  if (!F.feet && !F.xom && s.goi < 120 && t.goi < 120 && !s.nhac && !t.nhac) E.push('CẢ 2 gối đều gập sâu → ngồi xổm khoèo (1 chân phải đạp duỗi ≥ 140°)');
  if (Math.abs(s.goi - t.goi) < 12) E.push('2 chân gập y nhau → dáng đối xứng, cứng');
  const cx = f.hx + Math.sin(F.lean) * K.L * 0.5 + f.bend * 0.3, a = Math.min(s.x, t.x) - 25, b = Math.max(s.x, t.x) + 75; if ((cx < a || cx > b) && !s.nhac && !t.nhac) E.push(`trọng tâm ${cx.toFixed(0)} ra ngoài 2 bàn chân (${a.toFixed(0)}…${b.toFixed(0)}) → đang ngã`);
  for (const [k, q] of [['gần', F.an], ['xa', F.af]]) { const g = _rgAng(q[0], q[1]), sau = Math.abs(_rgAng(Math.PI, q[0])) < 0.7; L.push(`khuỷu ${k} ${(-g * D).toFixed(0)}°`);
    if (g > 0.15 && !(sau && g > 0.9)) E.push(`khuỷu tay ${k} gập NGƯỢC (cẳng tay phải gập về phía mặt; ngoại lệ: giơ tay sau đầu lấy đà)`); if (g < -2.7) E.push(`khuỷu tay ${k} gập quá`);
    if (Math.abs(_rgAng(q[1], q[2])) > 1.2) E.push(`cổ tay ${k} bẻ quá 70°`); }
  if (Math.abs(_rgAng(F.an[0], F.af[0])) + Math.abs(_rgAng(F.an[1], F.af[1])) < 0.35) E.push('2 tay song song y nhau');
  bad += E.length; console.log(`${E.length ? '❌' : '✅'} ${n.padEnd(8)} ${L.join(' · ')}${E.map(x => '\n     → ' + x).join('')}`); }
console.log(bad ? `❌ ${bad} lỗi dáng` : '✅ dáng ổn (soát số xong vẫn phải NHÌN ảnh: --anh)');
const i = process.argv.indexOf('--anh'); if (i < 0) process.exit(bad ? 1 : 0);

const OUT = path.resolve(process.argv[i + 1] || 'dang.png'), PAGE = `<base href="/"><body style="margin:0;background:#4b4585"><canvas id=c width=1920 height=2400></canvas><script>
let W=480,tick=0,koWinner=null; const TPS=72; function _egTps(){return TPS} const MELEE_REACH=30, fighters=[]; function _hardCC(){return false}
</script><script src="/js/rig-limb.js"></script><script src="/js/unchillguy.js"></script><script src="/js/unchillguy-chaos-rig.js"></script><script>_ucTarget=()=>({x:0,y:0,size:50}); _ucReach=()=>1e9;
const P={ rinh:[{},90], lay_da_gan:[{hit:6},90], lay_da_xa:[{hit:6,sd:1},90], phi1:[{v:4.5},60], phi2:[{v:4.5},65], phi3:[{v:4.5},70], phi4:[{v:4.5},75], cao1:[{pose:'CLAW',at:2},90], cao2:[{pose:'CLAW',at:7},90], hu_nen:[{how:8},90], hu:[{how:40},90], gam:[{ph:'roar'},30], trung:[{stun:1},80] };
(async()=>{ while(!_ukReady()) await new Promise(r=>setTimeout(r,50)); const g=c.getContext('2d'); let i=0;
 for(const k in P){ const [o,N]=P[k]; tick=1000*(i+1); const f={x:0,y:0,size:115,_uc:{ph:o.ph||'chaos',form:1,t:20,poseT:0,a:0.1,fl:false,sn:0,hit:0}}; _ukS(f);
  for(let n=0;n<N;n++){ tick++; f.x+=(o.v||0); f._uc.t=o.ph?Math.min(n,29):20; if(o.pose&&n>=N-o.at){ f._uc.pose=o.pose; f._uc.poseT=9; f._uc.sn=(i%2)+1; } if(o.how&&n>=N-o.how) f._uc.act={k:'howl',ph:'howl',t:n-(N-o.how)}; if(o.hit&&n>N-12){ f._uc.hit=o.hit; f._uc.crig.side=o.sd||0; } if(o.stun&&n>N-8) f.stun=9; _ukFrame(f); }
  const s=640/960, x=(i%3)*640, y=Math.floor(i/3)*480; g.drawImage(f._uc.crig.cv,x,y,640,700*s); g.fillStyle='#fff'; g.font='24px sans-serif'; g.fillText(k,x+20,y+30); i++; } window.done=1; })();</script>`;
(async () => { const { chromium } = require('playwright'), core = require('./match-core.js'), srv = await core.serveRoot(ROOT), u = `http://127.0.0.1:${srv.address().port}/`;
  const EXE = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(f => fs.existsSync(f));
  const br = await chromium.launch({ ...(EXE ? { executablePath: EXE } : {}), args: ['--disable-audio-output'] });
  try { const pg = await br.newPage({ viewport: { width: 1920, height: 2400 } }); pg.on('pageerror', e => console.log('LỖI', e.message)); await pg.route('**/__dang.html', r => r.fulfill({ contentType: 'text/html; charset=utf-8', body: PAGE }));
    await pg.goto(u + '__dang.html'); await pg.waitForFunction('window.done', null, { timeout: 40000 }); await pg.screenshot({ path: OUT }); console.log('📸', OUT); } finally { await br.close(); srv.close(); } process.exit(bad ? 1 : 0); })();
