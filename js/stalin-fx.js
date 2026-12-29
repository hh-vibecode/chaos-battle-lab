// ☭❄️ ===== STALIN CAT: HÌNH HIỆU ỨNG (anh 29/12/2026 "nâng cấp lại vfx" + "domain đổi thành tuyết, tuyết rơi và giảm speed địch 3%/s") — khối SLX* / _slx* =====
//   • BÚA = THÉP NUNG ĐỎ: bay kéo vệt thép chảy, trúng thì đóng dấu NGÔI SAO nung + tia lửa rèn bắn theo hướng đập, rơi xuống thì nguội dần. (Trước mượn tia sét xanh Chidori dùng chung.)
//   • LIỀM: vệt lưỡi hái đỏ bám đúng mũi liềm đang xoay, trúng thì 1 nhát cong.
//   • BÚA + LIỀM chạm nhau (2s đứng hình): gió tuyết xoáy hút vào biểu tượng → trắng xoá → sóng tuyết nổ ra.
//   • DOMAIN = MÙA ĐÔNG NGA: tuyết phủ sàn từ tâm nổ (có độ cao, đổ bóng, meme đi để LẠI RÃNH, búa nóng làm tuyết CHẢY), tuyết rơi + gió, càng lâu càng dày. Địch mất dần TỐC TỐI ĐA: 10s đầu 3%/giây, 10s sau 5%/giây, rồi 10%/giây (SLX.CHAM), lớp băng phủ người đúng bằng phần tốc đã mất, mất đủ 100% là đóng băng đứng im. Stalin thay đồ mùa đông.
// Luật chơi nằm ở js/game/09-electricguitarcat.js (_slHammerTick, _slDomainTick). File này chỉ là hình (+ hệ số chậm _slColdMul). KHÔNG Math.random: băm theo tick / số thứ tự.
const SLX = { CHAM: [0.03, 0.05, 0.10], DOT: 10, HIT_T: 32, CUT_T: 15, NO_T: 72, LAN: 100 };   // % tốc tối đa mất mỗi giây: 10s đầu · 10s sau · từ giây 20 (→ giây 22 đóng băng) · dame lạnh mỗi 0.5s · số bước: đóng dấu, nhát cong, nổ, tuyết lan kín sân
// 🧥 đồ mùa đông lúc mở domain (anh 29/12): mèo gốc giữ nguyên mặt + áo choàng dạ THẬT của Stalin (ảnh màu Yalta 1945, quân đội Mỹ chụp) + mũ ushanka (Grayushanka.jpg) — cả 2 ảnh thuộc phạm vi công cộng, Wikimedia Commons
const SLX_AO = new Image(); SLX_AO.onload = () => { SLX_AO._crop = { sx: 0, sy: 0, sw: SLX_AO.naturalWidth, sh: SLX_AO.naturalHeight }; }; SLX_AO.src = 'assets/img/stalincat/STALIN_COAT_IMG.webp';
const _slxAoOn = f => f.type === 'stalincat' && f._slDomainT > 0 && SLX_AO.complete && SLX_AO.naturalWidth > 0;
let slxFx = [];        // {k:'hit'|'cut', x, y, a, r, t, T, sd}
let slxTr = null;      // rãnh tuyết: canvas nhỏ, đỏ = lún, lục = chảy
let slxSeq = 0;
function _slxReset() { slxFx = []; slxTr = null; slxSeq = 0; }
const _slxU = () => W / 480;
const _slxH = n => { const v = Math.sin(n * 91.7 + 4.3) * 43758.5453; return v - Math.floor(v); };
const _slxC = v => Math.max(0, Math.min(1, v));
const _slxGL = () => typeof VfxGL !== 'undefined' && !!VfxGL.shader && VfxGL.init();
const _slxBeat = f => Math.exp(-((f._slDomainT + 120) % (3600 / 149)) / 9);   // nhạc hardbass 149 nhịp/phút, nổi từ lúc búa chạm liềm

// ❄️ chậm dần theo số giây domain đã mở. Cắm trong _soulSlowMul nên meme + mọi quân triệu hồi đều dính.
function _slColdMul(u) { if (!u) return 1; for (const f of fighters) if (f.type === 'stalincat' && !f.dead && !f._mwErased && f._slDomainT > 0 && f.team !== u.team) return 1 - _slColdOf(f); return 1; }
function _slColdOf(f) { const s = f._slDomainT / _egTps(), C = SLX.CHAM; return Math.min(1, C[0] * Math.min(10, s) + C[1] * Math.max(0, Math.min(10, s - 10)) + C[2] * Math.max(0, s - 20)); }   // phần tốc đã mất 0 → 1
const _slColdFull = f => _slColdOf(f) >= 1;
function _slFreeze(u) { if (typeof _bmChan === 'function' && _bmOn(u)) return; if (!u._slIce) { u._slIce = true; playSample('mlem_freeze', 0.9); } u.vx = 0; u.vy = 0; if (u.stun !== undefined) u.stun = Math.max(u.stun || 0, 10); if (fighters.includes(u)) u._mlemFreezeT = 10; }   // đứng im hẳn: dùng cửa khống chế cứng sẵn có (_hardCC), băng vẽ bằng _slxFrost

// ───────── 🔨 búa
const SLX_VET_FS = `uniform float t,k,len; void main(){ float x=uv.x, y=uv.y*2.-1.; float n=fbm(vec2(x*len*1.6-t*7.,y*5.+3.)), z=fbm(vec2(x*len*3.4-t*11.,y*13.));
  float w=mix(.05,.80,pow(x,.75)), e=abs(y+(n-.5)*.35*(1.-x))/w, soi=smoothstep(1.,.15,e)*(.35+1.1*z), a=clamp(soi*smoothstep(0.,.5,x)*1.5,0.,1.)*smoothstep(1.,.93,x)*k;
  float h=clamp(x*1.25-e*.55+(z-.5)*.7,0.,1.); vec3 c=mix(vec3(.55,.03,.02),vec3(1.,.25,.04),smoothstep(.15,.5,h)); c=mix(c,vec3(1.,.72,.22),smoothstep(.5,.78,h)); c=mix(c,vec3(1.,.97,.82),smoothstep(.80,1.,h));
  gl_FragColor=vec4(c*a,a); }`;
let SLX_NUNG = null; function _slxNung() { if (SLX_NUNG) return SLX_NUNG; const im = STALIN_HAMMER_IMG, n = 260, cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = cv.height = n; g.drawImage(im, 0, 0, n, n);
  const q = g.createLinearGradient(n * 0.30, n * 0.80, n * 0.70, n * 0.14); for (const [p, c] of [[0, '#ffffff'], [0.34, '#ff9a80'], [0.52, '#ff3a14'], [0.76, '#ff7a1e'], [1, '#ffc24a']]) q.addColorStop(p, c); g.globalCompositeOperation = 'multiply'; g.fillStyle = q; g.fillRect(0, 0, n, n);   // nhân màu: còn nguyên vân thép + cạnh khối
  g.globalCompositeOperation = 'color-dodge'; g.globalAlpha = 0.42; const z = g.createRadialGradient(n * 0.66, n * 0.28, 0, n * 0.66, n * 0.28, n * 0.36); z.addColorStop(0, '#ffb060'); z.addColorStop(1, '#000'); g.fillStyle = z; g.fillRect(0, 0, n, n); g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0, n, n); return (SLX_NUNG = cv); }
function _slxHamTick(f) {   // nhiệt của búa + chỗ bắt đầu bay (vệt không dài hơn quãng đã bay)
  const s = f._slHammerState; if (s !== f._slxSt) { f._slxSt = s; f._slxX0 = f._slHammerX; f._slxY0 = f._slHammerY; }
  const z = s === 'flying' || s === 'returning' ? 1 : 0, h = f._slxHeat || 0; f._slxHeat = z > h ? Math.min(1, h + 0.14) : Math.max(0, h - (s === 'held' ? 0.03 : 0.011)); }
function _slxHamTrail(f, hs) { if (!_slxGL() || (f._slHammerState !== 'flying' && f._slHammerState !== 'returning')) return; const dx = f._slHammerX - (f._slxX0 ?? f._slHammerX), dy = f._slHammerY - (f._slxY0 ?? f._slHammerY), L = Math.min(hs * 2.7, Math.hypot(dx, dy)); if (L < hs * 0.25) return;
  const w = 320, h = 110, im = VfxGL.shader('slx_VET', SLX_VET_FS, w, h, { t: tick / 60, k: f._slxHeat || 0, len: L / hs * 1.6 }); if (!im) return;
  ctx.save(); ctx.translate(f._slHammerX, f._slHammerY); ctx.rotate(f._slHammerRot || 0); ctx.globalAlpha = 1; ctx.drawImage(im, -L, -hs * 0.44, L + hs * 0.12, hs * 0.88); ctx.restore(); }
// vẽ lớp nung ngay trên ảnh búa (gọi trong khung toạ độ của búa)
function _slxHamHot(f, hs) { const k = f._slxHeat || 0; if (k <= 0.02) return; const im = _slxNung(); ctx.save(); ctx.globalAlpha = k; ctx.drawImage(im, -hs / 2, -hs / 2, hs, hs); ctx.restore(); }

// ───────── ⭐ búa trúng: đóng dấu sao nung + méo + tia lửa rèn
const SLX_HIT_FS = `uniform sampler2D src; uniform float e,sd; uniform vec2 dir;
  float sao(vec2 p,float r){ float an=.6283185, en=.9; vec2 cs=vec2(cos(an),sin(an)); float b=mod(atan(p.x,p.y),2.*an)-an; p=length(p)*vec2(cos(b),abs(sin(b))); p-=r*cs; vec2 q=vec2(cos(en),sin(en)); p+=q*clamp(-dot(p,q),0.,r*cs.y/q.y); return length(p)*sign(p.x); }
  void main(){ vec2 p=vec2(uv.x,1.-uv.y)*2.-1.; p.y=-p.y; float E=1.-pow(1.-e,4.), R=.20+.44*E, n=fbm(p*6.+sd), d=sao(p,R)+(n-.5)*.05*e;
    float g=exp(-abs(d)*13.)*(1.-e); vec2 o=normalize(p+1e-4)*g*.055; vec4 s=texture2D(src,uv+vec2(-o.x,-o.y));
    float vien=smoothstep(.055*(1.-e)+.012,.0,abs(d)), trong=smoothstep(.02,-.03,d), nguoi=smoothstep(0.,.75,e+(n-.5)*.5);
    vec3 c=mix(vec3(1.,.95,.75),vec3(1.,.42,.06),smoothstep(0.,.35,nguoi)); c=mix(c,vec3(.74,.05,.03),smoothstep(.3,.85,nguoi));
    float a=max(vien,trong*(.92-.95*smoothstep(.10,.55,e)))*(1.-smoothstep(.55,1.,e+(n-.5)*.45)); float m=smoothstep(1.,.8,length(p));
    vec3 col=mix(s.rgb,c,a); col+=vec3(1.,.34,.08)*exp(-max(d,0.)*7.)*(1.-smoothstep(0.,.45,e))*.42; gl_FragColor=vec4(min(col,vec3(1.)),1.)*m; }`;
let SLX_CV = null; function _slxChup(x0, y0, w, h, sw, sh) { const q = SLX_CV || (SLX_CV = document.createElement('canvas')); q.width = sw; q.height = sh; q.getContext('2d').drawImage(ctx.canvas, x0, y0, w, h, 0, 0, sw, sh); return q; }
function _slxHit(x, y, a, r) { slxFx.push({ k: 'hit', x, y, a, r, t: 0, T: SLX.HIT_T, sd: ++slxSeq }); }
function _slxCut(x, y, a, r) { slxFx.push({ k: 'cut', x, y, a, r, t: 0, T: SLX.CUT_T, sd: ++slxSeq }); }
function _slxHitDraw(q) { const e = q.t / q.T, T = ctx.getTransform(), sc = Math.hypot(T.a, T.b) || 1, R = q.r * 2.5;
  if (_slxGL()) { const c = T.transformPoint(new DOMPoint(q.x, q.y)), D = Math.round(R * 2 * sc), n = Math.max(64, Math.min(520, D)), im = VfxGL.shader('slx_HIT', SLX_HIT_FS, n, n, { e, sd: q.sd * 3.7, dir: [Math.cos(q.a), Math.sin(q.a)] }, _slxChup(c.x - D / 2, c.y - D / 2, D, D, n, n));
    if (im) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(im, c.x - D / 2, c.y - D / 2, D, D); ctx.restore(); } }
  ctx.save(); ctx.lineCap = 'round'; const u = _slxU();   // tia lửa rèn: xoè theo hướng đập, rơi theo trọng lực
  for (let i = 0; i < 16; i++) { const h1 = _slxH(q.sd * 17 + i), h2 = _slxH(q.sd * 29 + i * 3), a = q.a + (h1 - 0.5) * 2.1, v = (3.2 + 6.8 * h2) * u, life = 0.45 + 0.55 * _slxH(i * 5 + q.sd), k = e / life; if (k >= 1) continue;
    const P = t => { const s = v * (1 - Math.pow(0.9, t)) / 0.1; return [q.x + Math.cos(a) * s, q.y + Math.sin(a) * s + 0.09 * u * t * t]; }, [x1, y1] = P(q.t), [x0, y0] = P(Math.max(0, q.t - 3.5));
    ctx.strokeStyle = k < 0.35 ? '#fff1b8' : k < 0.7 ? '#ff9a2e' : '#d8301a'; ctx.lineWidth = (2.6 - 1.9 * k) * u; ctx.globalAlpha = Math.min(1, (1 - k) * 2.2); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
  ctx.restore(); }

// ───────── 🌙 liềm: vệt lưỡi hái (dựng 1 lần) + nhát cong lúc trúng
let SLX_LIEM = null; function _slxLiemCv() { if (SLX_LIEM) return SLX_LIEM; const n = 360, cv = document.createElement('canvas'), g = cv.getContext('2d'), c = n / 2, R = n * 0.485; cv.width = cv.height = n; const tip = -2.53, N = 60, S = 2.5;   // mũi liềm ở góc −145° của ảnh
  for (let i = 0; i < N; i++) { const k = i / N, a1 = tip - S * k, a0 = a1 - S / N - 0.012, w = R * 0.40 * Math.pow(1 - k, 1.25); g.globalAlpha = 0.80 * Math.pow(1 - k, 1.5); g.fillStyle = '#c4161c'; g.beginPath(); g.arc(c, c, R, a0, a1); g.arc(c, c, R - w, a1, a0, true); g.closePath(); g.fill(); }
  for (let i = 0; i < N; i++) { const k = i / N, a1 = tip - S * 0.8 * k, a0 = a1 - S * 0.8 / N - 0.012, w = R * 0.09 * Math.pow(1 - k, 1.1); g.globalAlpha = 0.95 * Math.pow(1 - k, 1.2); g.fillStyle = '#ffd9cf'; g.beginPath(); g.arc(c, c, R, a0, a1); g.arc(c, c, R - w, a1, a0, true); g.closePath(); g.fill(); }
  return (SLX_LIEM = cv); }
function _slxLiem(ap, s) { const im = _slxLiemCv(), r = s * 1.2; ctx.drawImage(im, -r, -r, r * 2, r * 2); }   // gọi trong khung toạ độ đã xoay của liềm, trước ảnh liềm
function _slxCutDraw(q) { const e = q.t / q.T, E = 1 - Math.pow(1 - e, 3), r = q.r * 1.5, go = -1.25 + 2.5 * E, duoi = -1.25 + 2.5 * _slxC((e - 0.3) / 0.7); if (go - duoi < 0.03) return; ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.a);
  for (const [col, w0] of [['#a30f16', 0.36], ['#ff4a3d', 0.24], ['#fff4ec', 0.12]]) { ctx.fillStyle = col; ctx.beginPath(); const N = 22; for (let i = 0; i <= N; i++) { const a = duoi + (go - duoi) * i / N; ctx.lineTo(Math.cos(a) * r - r * 0.45, Math.sin(a) * r); } for (let i = N; i >= 0; i--) { const k = i / N, a = duoi + (go - duoi) * k, w = r * w0 * Math.sin(Math.PI * Math.pow(k, 0.8)) * (1 - 0.6 * e); ctx.lineTo(Math.cos(a) * (r - w) - r * 0.45, Math.sin(a) * (r - w)); } ctx.closePath(); ctx.fill(); }
  ctx.restore(); }

// ───────── 🌨️ 2 giây búa chạm liềm: gió tuyết xoáy vào biểu tượng → trắng xoá
const SLX_XOAY_FS = `uniform sampler2D src; uniform vec2 c; uniform float asp,t,k,u; void main(){ vec2 p=vec2(uv.x,1.-uv.y), d=(p-c)*vec2(1.,asp); float r=length(d)+1e-4, L=log(r/u);
  float a=L*1.5+t*(1.5+2.*k), cs=cos(a), sn=sin(a); vec2 q=vec2(d.x*cs-d.y*sn,d.x*sn+d.y*cs)/r; float n=fbm(q*3.2+vec2(0.,L*2.2+t*2.6)), z=fbm(q*8.+vec2(3.,L*5.+t*5.));
  float hut=.05*k*exp(-r*1.8)*(1.-exp(-r/u)); vec2 o=vec2(-d.y,d.x)/r*hut+d/r*hut*.8; vec4 s=texture2D(src,uv+vec2(o.x,-o.y/asp));
  float xam=dot(s.rgb,vec3(.3,.59,.11)); vec3 col=mix(s.rgb,mix(vec3(xam),vec3(.30,.40,.62),.45)*.62,smoothstep(0.,.25,k));
  float dai=smoothstep(.47,.70,n*.72+z*.36), phu=dai*smoothstep(0.,.35,k)*(.35+.55*k)*smoothstep(.35*u,1.7*u,r); col=mix(col,vec3(.88,.94,1.),phu);
  float tr=smoothstep(.45,1.,k); float w=clamp(tr*tr*1.5+tr*(1.-smoothstep(0.,.1+1.5*tr,r))*.8+(z-.5)*tr*.4*(1.-tr),0.,1.); w=max(w,smoothstep(.92,1.,k)); col=mix(col,vec3(1.,.992,.968),w); gl_FragColor=vec4(col,1.); }`;
function _slxFull(ten, fs, U, sw0) { const cv = ctx.canvas, sw = Math.min(sw0, cv.width), sh = Math.round(sw * cv.height / cv.width), im = VfxGL.shader(ten, fs, sw, sh, Object.assign({ asp: cv.height / cv.width }, U), _slxChup(0, 0, cv.width, cv.height, sw, sh)); if (!im) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(im, 0, 0, cv.width, cv.height); ctx.restore(); }
function _slxChargeDraw(sc) { const k = Math.min(1, sc.t / sc.max), T = ctx.getTransform(), S = Math.hypot(T.a, T.b) || 1, c = T.transformPoint(new DOMPoint(sc.x, sc.y)), cv = ctx.canvas, u = _slxU();
  if (_slxGL()) _slxFull('slx_XOAY', SLX_XOAY_FS, { c: [c.x / cv.width, c.y / cv.height], t: sc.t / 60, k, u: 60 * u * S / cv.width }, 900);
  if (STALIN_CROSS_IMG.complete && STALIN_CROSS_IMG.naturalWidth) { const pop = 1 + 0.35 * Math.exp(-sc.t / 5), s = (54 + 44 * k * k) * u * pop, al = 1 - _slxC((k - 0.86) / 0.13); ctx.save(); ctx.translate(sc.x, sc.y); ctx.rotate(Math.sin(sc.t * 0.9) * 0.03 * k * k); ctx.globalAlpha = al; ctx.drawImage(STALIN_CROSS_IMG, -s, -s, s * 2, s * 2); ctx.restore(); }
  _slGlare = Math.max(_slGlare, _slxC((k - 0.7) / 0.3)); if (sc.t % 6 === 0) addShake(1 + k * k * 6, 6); }
// 💥 nổ: từ trắng xoá mở ra, tường bụi tuyết chạy ra ngoài bẻ cong mọi thứ
const SLX_NO_FS = `uniform sampler2D src; uniform vec2 c; uniform float asp,e,sd; void main(){ vec2 p=vec2(uv.x,1.-uv.y), d=(p-c)*vec2(1.,asp); float r=length(d)+1e-4; vec2 h=d/r; float E=1.-pow(1.-e,2.4), n=fbm(h*3.5+vec2(sd,E*2.)), z=fbm(d*13.-h*E*9.);
  float R=E*1.7+(n-.5)*.22*E, x=r-R, song=exp(-x*x*130.)*(1.-e); vec2 o=h*song*.07; vec4 s=texture2D(src,uv+vec2(-o.x,o.y/asp));
  float bui=smoothstep(.30+.18*e,.0,abs(x+.07))*smoothstep(.30,.68,z*.75+n*.35)*(1.-e*e); float w=max(bui*.95,(1.-smoothstep(0.,.30,e))); gl_FragColor=vec4(mix(s.rgb,vec3(1.,.992,.968),clamp(w,0.,1.)),1.); }`;
function _slxBlastDraw(sb) { const e = 1 - sb.life / sb.maxLife, cv = ctx.canvas, c = ctx.getTransform().transformPoint(new DOMPoint(sb.x, sb.y)); if (_slxGL()) _slxFull('slx_NO', SLX_NO_FS, { c: [c.x / cv.width, c.y / cv.height], e, sd: 2.3 }, 900); }

// ───────── ❄️ DOMAIN: sàn tuyết có rãnh
const SLX_TW = 300;
function _slxDomTick(f) { if (!slxTr) { slxTr = document.createElement('canvas'); slxTr.width = SLX_TW; slxTr.height = Math.round(SLX_TW * H / W); const g = slxTr.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, slxTr.width, slxTr.height); }
  const T = f._slDomainT, g = slxTr.getContext('2d'), k = SLX_TW / W; if (T % 30 === 0) { g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = 'rgba(0,0,0,.10)'; g.fillRect(0, 0, slxTr.width, slxTr.height); }   // tuyết mới lấp dần (~10s là phẳng lại); nhịp thưa + đậm để không kẹt số lẻ 8 bit thành viền ma
  if (T % 2) return; g.globalCompositeOperation = 'lighten';   // lấy MAX nên vệt trơn, không khía răng cưa
  const cham = (x, y, rx, ry, xanh, v) => { g.save(); g.translate(x * k, y * k); g.scale(rx * k, ry * k); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); for (let i = 0; i <= 6; i++) { const t = i / 6, c = Math.round(255 * v * (0.5 + 0.5 * Math.cos(Math.PI * t))); q.addColorStop(t, xanh ? `rgb(0,${c},0)` : `rgb(${c},0,0)`); } g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); };
  const vet = (o, x, y, rx, ry, xanh, v, n) => { const px = o[n + 'x'], py = o[n + 'y'], d = px === undefined ? 1e9 : Math.hypot(x - px, y - py), m = d > 90 ? 1 : Math.max(1, Math.ceil(d * k / 1.5)); for (let i = 1; i <= m; i++) cham(m === 1 ? x : px + (x - px) * i / m, m === 1 ? y : py + (y - py) * i / m, rx, ry, xanh, v); o[n + 'x'] = x; o[n + 'y'] = y; };
  for (const o of fighters) if (!o.dead && !(typeof _sdGone === 'function' && _sdGone(o))) vet(o, o.x, Math.min(H - 4, o.y + o.size * 0.92), o.size * 0.70, o.size * 0.40, 0, 0.85, '_slxP');
  for (const a of _hpSummonArrays()) for (const s of a) if (!s.dead && s.hp > 0) { const z = s.size || 20; vet(s, s.x, Math.min(H - 4, s.y + z * 0.9), z * 0.64, z * 0.36, 0, 0.7, '_slxP'); }
  const h = f._slxHeat || 0; if (f._slHammerState !== 'held' && h > 0.05) { const z = f._slHammerState === 'dropped'; f._slxMelt = z ? Math.min(1, (f._slxMelt || 0.4) + 0.03) : 0.45; vet(f, f._slHammerX, f._slHammerY + f.size * 0.2, f.size * (z ? 0.85 : 0.45), f.size * (z ? 0.55 : 0.32), 1, f._slxMelt * Math.min(1, h * 1.3), '_slxH'); } else f._slxHx = undefined;
  g.globalCompositeOperation = 'source-over'; }
const SLX_SAN_FS = `uniform sampler2D src; uniform vec2 c; uniform float asp,t,rad,day; vec2 G(vec2 p){ return texture2D(src,vec2(p.x,1.-p.y/asp)).rg; }
  float cao(vec2 p){ vec2 w=vec2(p.x*.94+p.y*.34,-p.x*.34+p.y*.94), v=vec2(vn(w*3.),vn(w*3.+7.)); float h=vn(vec2(w.x*2.1,w.y*4.6)+v*.6)*.50+vn(vec2(w.x*5.+4.,w.y*11.)+v)*.13; vec2 g=G(p); return h-smoothstep(.05,.70,g.r)*.20+smoothstep(.03,.10,g.r)*(1.-smoothstep(.10,.30,g.r))*.025-smoothstep(.1,.7,g.g)*.16; }   // gò tuyết êm + rãnh lún có gờ
  void main(){ vec2 p=vec2(uv.x,(1.-uv.y)*asp), d=p-c*vec2(1.,asp); float r=length(d), n=fbm(p*6.+2.), fr=rad+(n-.5)*.30; if(r>fr){ gl_FragColor=vec4(0.); return; }
    float E=.006, h=cao(p), hx=cao(p+vec2(E,0.))-h, hy=cao(p+vec2(0.,E))-h; vec3 N=normalize(vec3(-hx,-hy,E*2.6)); float L=clamp(dot(N,normalize(vec3(-.55,-.60,.75))),0.,1.);
    vec2 g=G(p); float lun=smoothstep(.05,.8,g.r); vec3 col=mix(vec3(.47,.56,.77),vec3(.86,.91,.98),smoothstep(.22,.92,L)); col=mix(col,vec3(.56,.66,.86),lun*.42);
    vec2 w=vec2(p.x*.97+p.y*.24,-p.x*.24+p.y*.97); float ran=smoothstep(.50,.78,fbm(vec2(w.x*2.4-t*1.5,w.y*9.+sin(w.x*4.-t*1.6)*.5))); col=mix(col,vec3(.95,.975,1.),ran*(.16+.34*day)*(1.-lun*.5));
    vec2 q=p*95., id=floor(q); float s=h21(id), lp=pow(max(0.,sin(t*2.6+s*40.)),14.)*step(.975,s)*smoothstep(.38,.1,length(fract(q)-.5)); col+=lp*.35;
    float m=smoothstep(.30,.75,g.g+(n-.5)*.25), a=1.-m*.82; col=mix(col,vec3(.62,.74,.92),smoothstep(.08,.35,g.g)*(1.-m)*.6);
    float mep=smoothstep(.10,0.,fr-r)*(1.-smoothstep(1.25,1.55,rad)); col=mix(col,vec3(1.),mep); a*=smoothstep(0.,.03,fr-r); gl_FragColor=vec4(min(col,vec3(1.))*a,a); }`;
function _slxOwner() { return typeof _slDomainOwner === 'function' ? _slDomainOwner() : null; }
function _slxFloor() { const f = _slxOwner(); if (!f || !slxTr || !_slxGL()) return; const T = ctx.getTransform(), w = Math.max(200, Math.min(1100, Math.round(W * (Math.hypot(T.a, T.b) || 1)))), h = Math.round(w * H / W), e = Math.min(1, f._slDomainT / SLX.LAN);
  const im = VfxGL.shader('slx_SAN', SLX_SAN_FS, w, h, { c: [_slxC((f._slxCx ?? W / 2) / W), _slxC((f._slxCy ?? H / 2) / H)], asp: H / W, t: tick / 60, rad: 1.75 * (1 - Math.pow(1 - e, 1.7)), day: _slxC(f._slDomainT / 900) }, slxTr); if (!im) return;
  ctx.save(); if (typeof _floorHoleClip === 'function') _floorHoleClip(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); ctx.globalAlpha = 1; ctx.drawImage(im, 0, 0, W, H); ctx.restore(); }
// 🌨️ tuyết rơi theo gió (neo theo sân nên máy quay trượt không kéo tuyết theo), càng lâu càng dày
const SLX_ROI_FS = `uniform vec4 v; uniform float t,day,bt; float lop(vec2 p,float s,vec2 g,float md,float sd){ vec2 q=p/s-g*t; vec2 id=floor(q), f=fract(q)-.5; float h=h21(id+sd), z=h21(id*1.7+sd+9.); vec2 o=vec2(z-.5,fract(h*37.)-.5)*.62+vec2(sin(t*1.7+h*30.)*.07,0.); f-=o; vec2 dg=normalize(g); float ax=dot(f,-dg), ay=dot(f,vec2(dg.y,-dg.x)); float R=.055+.085*z; return step(h,md)*smoothstep(R,R*.35,length(vec2(ax*.62,ay))); }
  void main(){ vec2 p=vec2(v.x+uv.x*v.z,v.y+(1.-uv.y)*v.w); float a=lop(p,26.,vec2(-1.5,3.4),.22+.40*day,1.)*.80+lop(p,40.,vec2(-1.6,3.1),.20+.36*day,5.)*.92+lop(p,78.,vec2(-1.7,2.7),.12+.20*day,11.)*.90;
    float su=smoothstep(.52,.82,fbm(vec2((p.x+p.y*.42)*.0075+t*.75,(p.y-p.x*.42)*.030)))*(.05+.17*day)*(1.+.5*bt); a=clamp(a+su,0.,1.); gl_FragColor=vec4(vec3(.985,.995,1.)*a,a); }`;
function _slxSnow() { const f = _slxOwner(); if (!f || !_slxGL()) return; const cv = ctx.canvas, I = ctx.getTransform().inverse(), a = I.transformPoint(new DOMPoint(0, 0)), b = I.transformPoint(new DOMPoint(cv.width, cv.height)), u = _slxU(), w = Math.min(1100, cv.width), h = Math.round(w * cv.height / cv.width);
  const im = VfxGL.shader('slx_ROI', SLX_ROI_FS, w, h, { v: [a.x / u, a.y / u, (b.x - a.x) / u, (b.y - a.y) / u], t: tick / 60, day: _slxC(f._slDomainT / 900), bt: _slxBeat(f) }); if (!im) return;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = Math.min(1, f._slDomainT / 40); ctx.drawImage(im, 0, 0, cv.width, cv.height); ctx.restore(); }
// 🥶 địch: tuyết đọng mép trên (đầu, vai) + VỎ BĂNG leo từ chân lên, cao đúng bằng phần tốc đã mất (30% tốc = băng tới 30% thân), 100% = bọc kín, đứng im
const SLX_GP = 0.10;   // chừa mép quanh ảnh cho vỏ băng dày hơn thân
const SLX_GIA_FS = `uniform sampler2D src; uniform float k,sd,asp,pd; float al(vec2 p){ return texture2D(src,p).a; }
  void main(){ vec2 q=vec2(uv.x,uv.y*asp); vec4 s=texture2D(src,uv); float v=(uv.y-pd)/(1.-2.*pd), n=vn(vec2(q.x*9.+sd,q.y*3.))*.6+vn(vec2(q.x*23.,q.y*8.+sd))*.4, z=fbm(q*8.+sd);
    float cao=k*1.10+(n-.5)*.20*(1.-k)*smoothstep(0.,.06,k)-.03, phu=smoothstep(0.,.025,cao-v);   // mép băng leo từ chân lên, cao đúng bằng phần tốc đã mất
    float R=.014+.026*k, vo=0.; for(int i=0;i<12;i++){ float a=float(i)*.5236; vo=max(vo,al(uv+vec2(cos(a),sin(a)/asp)*R*(.75+.5*n))); } vo=smoothstep(.35,.75,vo); float A=smoothstep(.35,.85,s.a), ria=vo*(1.-A);
    float L=dot(s.rgb,vec3(.3,.59,.11)), mat=abs(fract((q.x*.8+q.y*.55)*2.3+z*.35)-.5)*2., bong=smoothstep(.80,.97,mat), nut=smoothstep(.030,.0,abs(vn(q*7.+sd+3.)-.5))*.55+smoothstep(.018,.0,abs(vn(q*13.+sd)-.5))*.35;
    vec3 c=mix(vec3(.26,.50,.80),vec3(.82,.94,1.),clamp(L*.95+z*.30,0.,1.)); c+=bong*.22+nut*.30; float a=vo*phu*mix(.66+.14*k+bong*.12,.90,ria); c=mix(c,vec3(.80,.93,1.),ria*.75);
    float vien=smoothstep(.055,.0,abs(cao-v-.012))*vo*(1.-smoothstep(.97,1.,k)); c=mix(c,vec3(.97,.995,1.),vien*.85); a=max(a,vien*.85);
    float day=.020+.050*k, ho=0.; for(int i=1;i<=6;i++) ho=max(ho,1.-smoothstep(.2,.7,al(uv+vec2(0.,day*(.6+.8*n)*float(i)/6.)))); float non=A*ho*smoothstep(.0,.12,k); c=mix(c,vec3(.985,.995,1.),non); a=max(a,non);   // tuyết đọng trên đầu, vai
    gl_FragColor=vec4(min(c,vec3(1.))*a,a); }`;
let SLX_GV = null; function _slxFrost(f, img, sx, sy, sw, sh, dw, dh) { if (f.dead || f.type === 'stalincat' || !_slxGL()) return; const k = 1 - _slColdMul(f); if (k < 0.005) return; if (typeof _bmOn === 'function' && _bmOn(f)) return;   // vẽ trong khung toạ độ thân (60-fighter.js) nên băng dính đúng dáng, đúng độ nghiêng
  const T = ctx.getTransform(), P = SLX_GP, D = 1 + 2 * P, w = Math.max(64, Math.min(520, Math.round(dw * D * (Math.hypot(T.a, T.b) || 1)))), h = Math.max(64, Math.round(w * dh / dw)), q = SLX_GV || (SLX_GV = document.createElement('canvas')); q.width = w; q.height = h; try { q.getContext('2d').drawImage(img, sx, sy, sw, sh, w * P / D, h * P / D, w / D, h / D); } catch (e) { return; }
  const im = VfxGL.shader('slx_GIA', SLX_GIA_FS, w, h, { k, sd: (f.slotIdx || 0) * 3.1 + 1, asp: h / w, pd: P / D }, q); if (im) ctx.drawImage(im, -dw * D / 2, -dh * D / 2, dw * D, dh * D); }

// ───────── gọi từ vòng lặp vẽ
function _slxDrawOver() { for (const f of fighters) if (f._slIce && !(f._mlemFreezeT > 0) && _slColdMul(f) > 0) f._slIce = false; if (slxFx.length) { for (const q of slxFx) q.k === 'hit' ? _slxHitDraw(q) : _slxCutDraw(q); if (battleFreezeTimer <= 0) for (const q of slxFx) q.t++; slxFx = slxFx.filter(q => q.t < q.T); } _slxSnow(); }
