// 😱 ===== WILLEM DAFOE LOOKING UP (anh 28/12/2026) — khối WD* / _wd* =====
// ẢNH GỐC = clip phông xanh của đúng cảnh trong phim At Eternity's Gate 2018 (YouTube 3aQWTcz46KA; anh 28/12 chê bản gif "mỗi cái mặt thì không ổn"): nửa người đủ vai áo, 36 khung đứng thường (WD_A) + 36 khung ngước lên (WD_U). Chỉ tách nền + tăng sáng, KHÔNG vẽ lại.
// Anh dặn: cứ 5 giây hắn nhìn lên hoảng hốt cho HẾT gif, mỗi lần nhìn lên là 1 SỰ KIỆN KHỦNG BỐ rơi xuống. Mọi sự kiện TRUNG TÍNH: đánh TẤT CẢ, kể cả hắn, đồng đội, quân triệu hồi.
//   1 tau    🛸 tàu cứu hộ đâm xuống → cửa mở → Alien Cat (ẢNH GỐC anh gửi: mèo con xanh lá 2 râu, không vẽ lại, chỉ thêm khẩu súng rời) bước ra bắn laze; mèo + tàu Ở LẠI TỚI HẾT TRẬN, là vật cản cứng      (anh tả)
//   2 da     ☄️ thiên thạch to vỡ tan, chỗ rơi THỦNG sàn, gây dame + đẩy lùi                                         (anh tả)
//   3 guom   ⚔️ giao tranh thiên giới → gươm RỰC LỬA khổng lồ kiểu Lucifer rơi xuống chém MẤT HẲN 1 góc sàn         (anh tả)
//   4 sao    🚀 X-Wing với TIE Fighter đuổi bắn nhau trên trời kiểu Star Wars, dội laze thủng lỗ chỗ 1/3 sàn       (anh tả, thay mỏ neo + tàu lượn)
//   5 mat    👁️ trời nứt ra 1 con mắt xanh đúng màu mắt ông: nhìn ai cũng CỨNG ĐƠ rồi đốt cháy 1 vệt sàn          (Claude thêm)
//   6 trang  🌑 mặt trăng quỷ (Majora's Mask): CHỈ từ giây 20, 1 lần / trận, đâm xuống MẤT NỬA SÀN, ai đứng nửa đó CHẾT (anh tả)
// 🔴 (anh 28/12) sự kiện nào cũng ĐÁNH DẤU ĐỎ trên sàn trước khi rơi (q.dau, _wdVeDau); chỉ mình Willem Dafoe biết chạy ra khỏi vùng đỏ (_wdNe).
// (anh 28/12) SỰ KIỆN TRÊN TRỜI (trận thiên giới, trận đuổi bắn, con mắt, mặt trăng) nằm trên BẦU TRỜI PHÍA TRÊN SÀN, sau tên trận; máy quay ngửa lên cho thấy trời (_wdCam, _wdSky).
// Bốc từ túi 5 sự kiện xáo sẵn → hết 5 cái mới lặp; mặt trăng nằm ngoài túi. Số dame trong WD là Claude TỰ ĐẶT.
// Đồng hồ = bước logic (_egTps() bước / giây thật). Phần NHÌN không dùng Math.random (băm theo số thứ tự). Nạp TRƯỚC game.js → mọi thứ của game chỉ gọi BÊN TRONG hàm.
const WD = { EVERY_S: 5, FIRST_S: 0.6, LOOK_S: 1.5, LUI_S: 0.35, IMP_S: 1.7, NHAM_S: 0.28, FALL_S: 0.5, VIS: 1.8,
  TAU: 500, LAZE: 70, LAZE_N: 7, LAZE_S: 0.42, LAZE_S2: 2, DA: 600, GUOM: 600, GUOM2: 480, SAO: 160, MAT: 600, SO_S: 0.5, TRANG_S: 20, TRANG_IMP: 2.75, CHAY: 1.1 };
const WD_KEYS = ['tau', 'da', 'guom', 'sao', 'mat'];
const WD_FR = []; for (let i = 0; i < 72; i++) { const im = new Image(); im._noMask = true; im._wdv = true; im.src = 'assets/img/willemdafoe/WD_' + (i < 36 ? 'A' : 'U') + String(i % 36).padStart(2, '0') + '.webp'; WD_FR.push(im); }   // 0–35 đứng thường (12 hình / giây, chạy tới rồi lui) · 36–71 ngước lên (24 hình / giây)
const WD_IMG = {}; for (const k of ['POD1', 'POD2', 'METEOR', 'SWORD', 'XWING', 'TIE', 'MOON', 'ALIEN', 'GUN']) { const im = new Image(); im._noMask = true; im.src = 'assets/img/willemdafoe/WD_' + k + '.webp'; WD_IMG[k] = im; }
let wdEv = [], wdFx = [], wdHoles = [], wdCuts = [], wdMarks = [], wdSeq = 0, wdTrang = false;
function _wdReset() { wdEv = []; wdFx = []; wdHoles = []; wdCuts = []; wdMarks = []; wdSeq = 0; wdTrang = false; }

const _wdU = () => Math.min(1.3, W / 480);
const _wdT = s => Math.round(s * _egTps());
const _wdH = n => { const v = Math.sin(n * 127.1 + 41.3) * 43758.5453; return v - Math.floor(v); };
const _wdC = (v, a, b) => Math.max(a, Math.min(b, v));
const _wdK = (t, a, b) => _wdC((t - a) / Math.max(1, b - a), 0, 1);
const _wdOk = im => !!(im && im.complete && im.naturalWidth > 0);
const _wdS = f => f._wd || (f._wd = { cd: _wdT(WD.FIRST_S), look: 0, bag: [], n: 0 });
const _wdKo = () => (typeof koWinner !== 'undefined' && !!koWinner) || new Set(fighters.filter(o => !o.dead && o.hp > 0 && !o._smnOwner).map(o => o.team)).size < 2;
const _wdSong = o => !!o && !o.dead && o.hp > 0 && !(typeof _sdGone === 'function' && _sdGone(o));
const _wdAll = () => [...fighters.filter(_wdSong), ...(typeof _summonFoes === 'function' ? _summonFoes(null) : [])];

// ───────── TICK của hắn (trong _updateCore)
function _wdTick(f) { const B = _wdS(f);
  if (f.dead || (f._introLock || 0) > 0 || (f._entryTimer || 0) > 0) return;
  B.tuoi = (B.tuoi || 0) + 1;
  const cc = _hardCC(f); if (B.look > 0 && !cc) f.stun = 0;   // đang nhìn lên thì choáng thường không ngắt được: gif luôn chạy hết
  if (!cc && B.look > 0) { if (--B.look <= 0) B.lui = _wdT(WD.LUI_S); } else if (!cc && B.lui > 0) B.lui--;   // khống chế cứng: gif đứng khung
  if (B.cd > 0) { B.cd--; }
  if (_wdKo()) return;
  if (B.cd <= 0 && !cc && !(typeof battleFreezeTimer !== 'undefined' && battleFreezeTimer > 0)) {   // 😱 nhìn lên
    B.cd = _wdT(WD.EVERY_S); B.look = _wdT(WD.LOOK_S); B.n++;
    if (!B.bag.length) { B.bag = WD_KEYS.slice(); for (let i = B.bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [B.bag[i], B.bag[j]] = [B.bag[j], B.bag[i]]; } if (B.bag[B.bag.length - 1] === B.last) B.bag.unshift(B.bag.pop()); }
    if (!wdTrang && B.tuoi >= _wdT(WD.TRANG_S)) { wdTrang = true; playSample('wd_look', 0.6); _wdGoi(f, 'trang'); }   // 🌑 giây 20 trở đi, 1 lần duy nhất
    else { B.last = B.bag.pop(); if (B.last === 'tau' && wdEv.some(q => q.k === 'tau')) B.last = B.bag.length ? B.bag.pop() : 'da';   // tàu đang đậu trên sân: không gọi tàu thứ hai
    playSample('wd_look', 0.6); _wdGoi(f, B.last); } } }   // (anh 28/12) dame CHỈ đến từ sự kiện, chạm người không gây dame
function _wdGoi(f, k) { wdEv.push(Object.assign({ k, f, t: 0, sd: ++wdSeq * 17 + 3, hit: new Set() }, WD_EV[k].init ? WD_EV[k].init(f) : {})); }
// 0 = đi bình thường · 1 = đang nhìn lên: chôn chân · 2 = đang chạy khỏi vùng đỏ (vx, vy đã đặt)
function _wdMove(f) { const B = f._wd; if (!B || (typeof _hitMul === 'function' && f._hrM > 1 && _hitMul(f) > 1.2)) return 0; return _wdNe(f) ? 2 : B.look > 0 ? 1 : 0; }

// ───────── 🔴 ĐÁNH DẤU ĐỎ: q.dau = { a: hiện, b: chạm, c: tắt, x, y, r } (tròn) hoặc { …, P: đa giác }
function _wdTrong(D, x, y, m) { if (!D.P) return Math.hypot(x - D.x, y - D.y) < D.r + m; const P = D.P; let v = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [ax, ay] = P[i], [bx, by] = P[j]; if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) v = !v;
    if (m > 0) { const dx = bx - ax, dy = by - ay, k = _wdC(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); if (Math.hypot(x - ax - dx * k, y - ay - dy * k) < m) return true; } }
  return v; }
function _wdVeDau(q) { const D = q.dau; if (!D || q.t < D.a || q.t >= D.c) return; const u = _wdU(), k = _wdK(q.t, D.a, D.b), hien = _wdK(q.t, D.a - 1, D.a + 6), nhay = 0.5 + 0.5 * Math.sin((q.t - D.a) * (0.16 + 0.24 * k)); let X = D.x, Y = D.y;
  if (D.P) { X = Y = 0; for (const p of D.P) { X += p[0] / D.P.length; Y += p[1] / D.P.length; } } const ve = () => { ctx.beginPath(); if (D.P) { D.P.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); } else ctx.arc(X, Y, D.r, 0, 6.2832); };
  ctx.save(); ctx.lineJoin = 'round'; ve(); ctx.fillStyle = `rgba(255,16,34,${(0.2 + 0.16 * nhay) * hien})`; ctx.fill();
  if (!D.dai && k < 1) { ctx.save(); ve(); ctx.clip(); ctx.translate(X, Y); ctx.scale(k, k); ctx.translate(-X, -Y); ve(); ctx.fillStyle = `rgba(255,16,34,${0.26 * hien})`; ctx.fill(); ctx.restore(); }   // phần tô đậm lan từ giữa ra = đồng hồ tới lúc chạm
  ve(); ctx.strokeStyle = `rgba(120,0,16,${0.55 * hien})`; ctx.lineWidth = 7 * u; ctx.stroke(); ve(); ctx.strokeStyle = `rgba(255,${40 + 90 * nhay | 0},${50 + 80 * nhay | 0},${hien})`; ctx.lineWidth = 3.4 * u; ctx.stroke(); ctx.restore(); }
// 🏃 chỉ Willem Dafoe: thấy vùng đỏ trùm lên mình là chạy tới chỗ an toàn gần nhất
function _wdNe(f) { const B = f._wd, L = []; for (const q of wdEv) if (q.dau && q.t >= q.dau.a + 7 && q.t < q.dau.c) L.push(q.dau); const s = f.size, dinh = (x, y, m) => L.some(D => _wdTrong(D, x, y, m)); if (!L.length || _wdKo() || !dinh(f.x, f.y, s * 0.85)) { B.ne = null; return false; }
  if (!B.ne || tick - B.neT > 14) { const Z = []; _wdBodies(Z); B.ne = null; B.neT = tick; let bd = 1e9; const N = 18; for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) { const x = s + (W - 2 * s) * i / N, y = s + (H - 2 * s) * j / N, d = Math.hypot(x - f.x, y - f.y); if (d >= bd || dinh(x, y, s * 1.02) || !_wdCon(x, y, s * 0.6) || Z.some(o => Math.hypot(o.x - x, o.y - y) < o.size + s)) continue; bd = d; B.ne = [x, y]; } }
  if (!B.ne) return false; const a = Math.atan2(B.ne[1] - f.y, B.ne[0] - f.x), v = (f.topSpeed || 5) * _soloMoveMul() * WD.CHAY; f.vx = Math.cos(a) * v; f.vy = Math.sin(a) * v; f._lastAngle = a; return true; }
// chỗ (x,y) bán kính r còn nguyên sàn không
function _wdCon(x, y, r) { const u = _wdU(); if (x < r || y < r || x > W - r || y > H - r) return false; for (const c of wdCuts) if (c.d - x * c.nx - y * c.ny < r) return false; for (const h of wdHoles) if (Math.hypot(x - h.x, y - h.y) < h.r + r) return false; return true; }

// ───────── DAME: đánh tất cả. Địch của hắn tính công cho hắn, hắn + đồng đội thì không tính cho ai
function _wdHit(ev, o, dmg, x, y, m, st) { if (!_wdSong(o) || _wdKo()) return false; const f = ev.f;
  o.takeDamage(Math.round(dmg), o.team === f.team ? null : f);
  if (fighters.includes(o)) { if (m > 1) _wdDay(o, x, y, m); if (st > 0 && !(typeof _ccImmune === 'function' && _ccImmune(o))) o.stun = Math.max(o.stun || 0, _wdT(st)); }
  return true; }
function _wdDay(o, x, y, m) { if (o.dead || _hardCC(o) || HR_IMMUNE.has(o.type) || o._tfSwallowed || (typeof _ccImmune === 'function' && _ccImmune(o)) || (o.type === 'gigachad' && _gcBig(o))) return;
  const dx = o.x - x, dy = o.y - y, a = Math.hypot(dx, dy) > 1 ? Math.atan2(dy, dx) : _wdH(o.slotIdx || 1) * 6.28, sp = Math.max(Math.hypot(o.vx || 0, o.vy || 0), (o.topSpeed || 5) * _soloMoveMul() * 0.5);
  o.vx = Math.cos(a) * sp; o.vy = Math.sin(a) * sp; o._lastAngle = a; o._hrM = _hrNang(o, m); o._hrT = tick; }
// mọi con trong vòng R: địch trước, hắn sau (không để cả hai cùng gục 1 nhịp)
function _wdVung(ev, x, y, R, d0, d1, m, st) { const L = _wdAll().filter(o => !ev.hit.has(o)).sort((a, b) => (a.team === ev.f.team) - (b.team === ev.f.team));
  for (const o of L) { const d = Math.max(0, Math.hypot(o.x - x, o.y - y) - (o.size || 20) * 0.6); if (d > R) continue; const k = d / R; ev.hit.add(o); _wdHit(ev, o, d0 + (d1 - d0) * k, x, y, 1 + (m - 1) * (1 - 0.35 * k), st); } }
function _wdDich(ev) { const L = fighters.filter(_wdSong); return L.length ? L[Math.floor(Math.random() * L.length)] : ev.f; }   // trung tính: ai cũng có thể bị chọn
// nhắm ĐÓN ĐẦU: chỗ con được chọn sẽ tới sau n bước (dội tường như thật) — vùng đỏ hiện trước ~1,4 giây, nhắm chỗ đang đứng thì toàn trượt
function _wdDon(ev, n) { const o = _wdDich(ev), s = o.size || 20, di = (p, v, L) => { const D = L - 2 * s; if (D <= 0) return p; let z = (p - s + ((o.stun || 0) > 0 ? 0 : (v || 0) * n)) % (2 * D); if (z < 0) z += 2 * D; return s + (z > D ? 2 * D - z : z); }; return { x: di(o.x, o.vx, W), y: di(o.y, o.vy, H) }; }

// dời điểm rơi tới chỗ gần nhất còn trống: V = [[x,y,cách tối thiểu]…], C = cách mép góc đã bị chém
function _wdTranh(P, V, C, x0, x1, y0, y1) { const ho = (x, y) => { let m = 1e9; for (const v of V) m = Math.min(m, Math.hypot(x - v[0], y - v[1]) - v[2]); if (C) for (const c of wdCuts) m = Math.min(m, c.d - x * c.nx - y * c.ny - C); return m; };
  let bx = _wdC(P[0], x0, x1), by = _wdC(P[1], y0, y1); if (ho(bx, by) >= 0) return [bx, by]; let bd = 1e18; const N = 14;
  for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) { const x = x0 + (x1 - x0) * i / N, y = y0 + (y1 - y0) * j / N, h = ho(x, y), d = h >= 0 ? Math.hypot(x - P[0], y - P[1]) : 1e6 - h * 1e3; if (d < bd) { bd = d; bx = x; by = y; } }
  return [bx, by]; }
const _wdTauQ = () => wdEv.find(q => q.k === 'tau' && q.x != null);
// 🌌 BẦU TRỜI PHÍA TRÊN SÀN: máy quay ngửa lên, sàn lùi xuống nửa dưới khung
const _wdTroiQ = () => wdEv.find(q => (q.k === 'mat' && q.t < WD_EV.mat.moc()[2]) || (q.k === 'guom' && q.t < _wdImp() + 8) || (q.k === 'sao' && q.t < _wdT(2.95)) || (q.k === 'trang' && q.t < _wdT(WD.TRANG_IMP - 0.3)));
function _wdKhung() { if (!_camActive()) return { trong: true, z: 1, y: H / 2, top: 0, cao: H * 0.5, w: W };   // trận commenter 16:9: khung hình = đúng mặt sàn, không có trời → vẽ sát mép trên khung
  const u = _wdU(), vh = _viewH || H, z0 = (duoCtx || ffa3Ctx || fanCtx || bossCtx) ? 1 : SOLO_CAM_Z, day = 74 * u, z = Math.min(z0, vh / (H + day + 372 * u)); return { z, y: H + day - vh / z / 2, top: H + day - vh / z, cao: vh / z - H - day, w: (_viewW || W) / z }; }   // top (âm) = mép trên khung
function _wdCam() { if (!_camActive() || !_wdTroiQ() || _wdKo()) return false; const K = _wdKhung(); _camZ += (K.z - _camZ) * 0.11; _camX += (W / 2 - _camX) * 0.11; _camY += (K.y - _camY) * 0.11; return true; }
function _wdSky() { if (!wdEv.length && !wdCuts.length) return; for (const c of wdCuts) _wdRoi(c); for (const q of wdEv) if (WD_EV[q.k].sky) { ctx.save(); WD_EV[q.k].sky(q, _wdKhung()); ctx.restore(); } }   // vẽ SAU sàn, SAU tên trận
// mảng sàn vừa gãy rơi xuống khoảng không: nằm SAU phần sàn còn lại
function _wdRoi(c) { if (c.t >= 75 || !c.slab) return; const u = _wdU(), k = c.t / 75, d = c.t * c.t * 0.05 * u; ctx.save(); if (!_camActive()) { _wdPath(c.O); ctx.clip(); } ctx.globalAlpha = 1 - _wdK(c.t, 46, 75); ctx.translate(c.cx + c.nx * c.t * 0.5 * u, c.cy + d); ctx.rotate((c.g & 1 ? 1 : -1) * k * (c.nua == null ? 0.4 : 0.13)); ctx.scale(1 - 0.36 * k, 1 - 0.36 * k); ctx.translate(-c.cx, -c.cy); ctx.drawImage(c.slab.c, -c.slab.M, -c.slab.M, c.slab.w, c.slab.h); ctx.restore(); }
// 🧱 tàu + Alien Cat = vật cản cứng (_bounceFighters gọi)
function _wdBodies(out) { const q = _wdTauQ(); if (!q || q.t < _wdImp()) return; const u = _wdU(), k = _wdK(q.t, _wdImp(), _wdImp() + _wdT(0.25)), B = (x, y, r) => out.push({ x, y, size: r, vx: 0, vy: 0, team: -9, hp: 0, dead: false, _gcmFix: true });
  B(q.x, q.y + 22 * u, 60 * u * k); B(q.x, q.y - 34 * u, 36 * u * k); if (q.ra > 0.2) { const A = _wdAlienX(q); B(A[0], A[1] + A[2] * 0.12, 40 * u * A[3]); } }

// ───────── SHADER riêng
// 🔥 vật rơi cháy: lửa kéo từ đúng đường viền của vật (src = ảnh vật trên khung có chừa chỗ cho lửa)
const WD_CHAY_FS = `uniform sampler2D src; uniform float t,len,sd,al,lat; uniform vec2 dir; uniform vec3 c0,c1,c2; void main(){ vec2 P=vec2(-dir.y,dir.x); float a1=dot(uv,P), b1=dot(uv,dir), f=0.;
  float j=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))); for(int i=0;i<44;i++){ float k=(float(i)+j)/44.; vec2 q=uv-dir*len*k; q+=P*((vn(vec2(a1*10.+sd,b1*7.-t*3.4))-.5)*(.16+lat*.5)+(vn(vec2(a1*5.+sd,b1*17.-t*6.))-.5)*lat)*k; if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.) f=max(f,texture2D(src,q).a*(1.-k*.96)); }
  float n=fbm(vec2(a1*9.+sd,b1*4.5-t*2.6)), g=fbm(vec2(a1*21.,b1*10.-t*4.6)+sd); float g2=fbm(vec2(a1*16.-sd,b1*22.-t*8.)); float h=f*1.32-(1.-n)*.62-(1.-g)*.28-(1.-g2)*lat*.7; float a=smoothstep(.0,.16,h)*al;
  vec3 c=mix(c2,c1,smoothstep(.05,.34+lat*.5,h)); c=mix(c,c0,smoothstep(.5,.98,h)); gl_FragColor=vec4(c*a,a); }`;
// 💥 cú rơi: đất đá phụt ra thành từng luồng theo hướng, lõi cháy nguội dần thành bụi
const WD_NO_FS = `uniform float k,sd; uniform vec3 c0,c1,c2; void main(){ vec2 p=(uv-.5)*2.; float r=length(p), a=atan(p.y,p.x); vec2 n=p/max(r,.001); float e=1.-pow(1.-min(1.,k*1.25),4.);
  float ray=fbm(n*2.6+sd)*.75+fbm(n*7.5+sd*2.)*.4; float R=e*(.3+.72*ray); float f=fbm(p*3.4-n*e*2.2+sd), g=fbm(p*9.-n*e*4.+sd*3.); float d=r+(f-.5)*.34+(g-.5)*.16;
  float than=smoothstep(R,R-.24,d), mon=smoothstep(k*1.25-.4,k*1.25-.08,f*.6+g*.4); float al=than*mix(1.,mon,smoothstep(.1,.35,k))*smoothstep(1.,.84,r)*(1.-smoothstep(.68,1.,k));
  float nong=clamp((R*.8-d)*2.4+(g-.5)*.8,0.,1.)*(1.-smoothstep(.1,.55,k)); vec3 c=c2*(.6+.7*g+p.y*.18); c=mix(c,c1,smoothstep(.08,.45,nong)); c=mix(c,c0,smoothstep(.5,.95,nong)); al=clamp(al,0.,1.); gl_FragColor=vec4(min(c,vec3(1.))*al,al); }`;
// 🔴 tia: lõi trắng, vỏ màu sôi, bụng tia phập phồng
const WD_TIA_FS = `uniform float t,k,ar; uniform vec3 c; void main(){ float y=(uv.y-.5)*2., x=uv.x*ar; float n=fbm(vec2(x*1.4-t*5.,y*1.6+t)); float w=(.42+.3*n)*(1.-.7*k); float s=exp(-y*y/(w*w*.5)), l=smoothstep(w*.55,w*.18,abs(y)); float e=smoothstep(0.,.02,uv.x)*smoothstep(1.,.985,uv.x);
  float a=clamp(s*(.55+.6*n)+l,0.,1.)*(1.-k)*e*smoothstep(1.,.7,abs(y)); gl_FragColor=vec4(mix(c,vec3(1.),l)*a,a); }`;
// ⚔️ thiên giới: mây cuộn bị 2 luồng sáng (vàng thánh, đỏ địa ngục) rọi từ trong ra, chớp ở chỗ 2 bên chạm nhau
const WD_TROI_FS = `uniform float t,k,fl,ar; uniform vec2 a,b,m; void main(){ vec2 p=vec2(uv.x*ar,uv.y); vec2 w=vec2(fbm(p*1.7+t*.12),fbm(p*1.7+5.-t*.1)); float f=fbm(p*2.6+w*2.2-vec2(t*.1,0.)), g=fbm(p*7.+w*3.);
  float d=f*.7+g*.3; vec2 pa=vec2(a.x*ar,a.y), pb=vec2(b.x*ar,b.y), pm=vec2(m.x*ar,m.y); float la=length(p-pa), lb=length(p-pb), lm=length(p-pm); float th=1.-smoothstep(.35,.75,d);
  vec3 c=vec3(.10,.08,.17)+vec3(.24,.2,.34)*pow(d,1.6); c+=vec3(1.,.72,.26)*(.06/(la+.05))*exp(-la*2.2)*(.35+th); c+=vec3(1.,.13,.07)*(.065/(lb+.05))*exp(-lb*2.)*(.35+th); c+=vec3(1.,.93,.8)*fl*(.15/(lm+.06))*exp(-lm*1.3)*(.4+th);
  float an=atan(p.y-pm.y,p.x-pm.x), st=pow(max(0.,vn(vec2(an*4.,t*9.))-.35)*1.6,3.); c+=vec3(1.,.9,.65)*fl*st*smoothstep(.75,.05,lm); float ed=smoothstep(0.,.42,uv.y+(d-.5)*.55)*smoothstep(0.,.1,uv.x+(d-.5)*.16)*smoothstep(1.,.9,uv.x-(d-.5)*.16);
  float al=clamp(ed*k*1.15,0.,1.); gl_FragColor=vec4(min(c,vec3(1.))*al,al); }`;
// 👁️ trời nứt ra con mắt: mí = mép rách của trời, lòng trắng đầy gân máu, tròng xanh băng, đồng tử co lại
const WD_MAT_FS = `uniform float t,o,ar,nong; uniform vec2 nh; void main(){ vec2 p=(uv-.5)*vec2(ar,1.)*2.; float hw=ar*.86, x=p.x/hw; float ria=(fbm(vec2(p.x*3.2,t*.25))-.5)*.10+(vn(vec2(p.x*15.,3.))-.5)*.05; float hv=o*.78*pow(max(0.,1.-x*x),.72);
  float d=abs(p.y)-hv+ria*step(.001,o); float tr=smoothstep(.02,-.03,d)*step(abs(x),1.); vec2 q=p-nh; float r=length(q), an=atan(q.y,q.x);
  float gan=pow(1.-abs(fbm(vec2(an*2.6,r*1.4)+3.)-.5)*2.,9.)*smoothstep(.4,1.2,r); vec3 c=mix(vec3(.88,.84,.80),vec3(.72,.10,.08),clamp(gan*1.1+smoothstep(.75,1.7,r)*.55,0.,1.)); c*=.55+.5*smoothstep(-.02,-.42,d);
  float tn=fbm(vec2(an*7.,r*2.2-t*.15)); vec3 iris=mix(vec3(.05,.32,.62),vec3(.55,.90,1.),smoothstep(.25,.8,tn))*(.55+.7*smoothstep(.56,.26,r)); iris=mix(iris,vec3(1.,.55,.18),nong*smoothstep(.42,.16,r)); c=mix(c,iris,smoothstep(.56,.53,r)); c*=1.-.75*smoothstep(.08,.0,abs(r-.55));
  float pu=.20-.07*nong+(tn-.5)*.03; c=mix(c,mix(vec3(.01,.0,.03),vec3(1.,.95,.8),nong),smoothstep(pu,pu-.03,r)); c+=vec3(1.)*smoothstep(.09,.05,length(q-vec2(-.17,.19)))*.8;
  float bo=exp(-max(d,0.)*5.5)*smoothstep(1.25,.8,abs(x))*o; float nut=smoothstep(.10,.0,abs(fbm(p*2.3+9.)-.5))*exp(-max(d,0.)*3.2)*o*smoothstep(1.3,.6,abs(x)); vec3 vo=vec3(.03,.02,.07)*bo; float va=clamp(bo*.9,0.,1.); vo=mix(vo,vec3(.75,.14,.10)*va,nut*.75);
  float al=mix(va,1.,tr); float vien=smoothstep(1.,.86,uv.y)*smoothstep(0.,.14,uv.y)*smoothstep(0.,.06,uv.x)*smoothstep(1.,.94,uv.x); gl_FragColor=vec4(mix(vo,min(c,vec3(1.)),tr),al)*vien; }`;
function _wdSh(name, fs, x, y, w, h, U, src, rot, mx) { if (typeof VfxGL === 'undefined' || !VfxGL.shader || !VfxGL.init()) return false; const T = ctx.getTransform(), sc = Math.min(1.6, Math.hypot(T.a, T.b) || 1), z = Math.min(1, (mx || 720) / (Math.max(w, h) * sc));
  const im = VfxGL.shader('wd_' + name, fs, Math.max(24, Math.round(w * sc * z)), Math.max(24, Math.round(h * sc * z)), U, src); if (!im) return false;
  if (rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore(); } else ctx.drawImage(im, x - w / 2, y - h / 2, w, h); return true; }
const WD_LUCI = [[1, 0.98, 0.78], [1, 0.5, 0.08], [0.78, 0.08, 0.02]], WD_LUA = [[1, 0.95, 0.72], [1, 0.52, 0.12], [0.55, 0.09, 0.03]], WD_BIN = [[1, 0.97, 0.75], [1, 0.55, 0.1], [0.13, 0.26, 0.12]], WD_BUI = [[1, 0.9, 0.7], [0.75, 0.5, 0.35], [0.36, 0.31, 0.42]], WD_BIEN = [[0.93, 1, 1], [0.55, 0.78, 0.82], [0.26, 0.36, 0.42]];
// ảnh vật đặt trong khung chừa chỗ lửa: ngang ×1.6, dọc = vật + đuôi (tl = đuôi / cao vật)
function _wdPad(im, tl, px) { px = px || 1.6; const k = '_wdp' + tl + '_' + px; if (im[k]) return im[k]; const ih = im.naturalHeight || im.height, iw = im.naturalWidth || im.width, h = 300, w = h * iw / ih, c = document.createElement('canvas'); c.width = Math.round(w * px); c.height = Math.round(h * (1.06 + tl)); c.getContext('2d').drawImage(im, w * (px - 1) / 2, h * tl, w, h); return im[k] = c; }
// vẽ vật cháy: tâm vật (x,y), cỡ w×h, quay rot (đuôi lửa luôn ở phía TRÊN của vật)
function _wdChay(im, x, y, w, h, rot, sd, tl, C, al, truoc, px, lat) { if (!_wdOk(im)) return; px = px || 1.6; const P = _wdPad(im, tl, px), H1 = h * (1.06 + tl); ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); const cy = h * 0.56 - H1 / 2;
  const U = { t: tick / 60, len: tl / (1.06 + tl) * 1.05, sd, al, lat: lat || 0, dir: [0, 1], c0: C[0], c1: C[1], c2: C[2] };
  if (al > 0.02) _wdSh('CHAY', WD_CHAY_FS, 0, cy, w * px, H1, U, P); ctx.drawImage(im, -w / 2, -h / 2, w, h);
  if (truoc && al > 0.02) { ctx.globalAlpha = truoc; ctx.globalCompositeOperation = 'lighter'; _wdSh('CHAY', WD_CHAY_FS, 0, cy, w * px, H1, Object.assign(U, { len: U.len * 0.35, lat: 0, sd: sd + 5 }), P); }
  ctx.restore(); }
function _wdNo(x, y, R, k, sd, C) { if (k >= 0 && k < 1) _wdSh('NO', WD_NO_FS, x, y, R * 2, R * 2, { k, sd: (sd % 50) * 0.37, c0: C[0], c1: C[1], c2: C[2] }, null, 0, 640); }
function _wdBong(x, y, r, a) { if (a <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.5); const g = ctx.createRadialGradient(0, 0, r * 0.15, 0, 0, r); g.addColorStop(0, `rgba(12,6,20,${a})`); g.addColorStop(0.7, `rgba(12,6,20,${a * 0.75})`); g.addColorStop(1, 'rgba(12,6,20,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.2832); ctx.fill(); ctx.restore(); }
function _wdFx(o) { wdFx.push(Object.assign({ t: 0, T: 40, sd: ++wdSeq }, o)); }
function _wdVang(x, y, n, sp, sz, sd) { const u = _wdU(); for (let i = 0; i < n; i++) { const a = _wdH(sd + i) * 6.2832, v = sp * (0.45 + 0.75 * _wdH(sd + i + 50)) * u; _wdFx({ k: 'da', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, z: 0, vz: (3 + 4.5 * _wdH(sd + i + 90)) * u, s: sz * (0.6 + 0.8 * _wdH(sd + i + 130)) * u, r: a, vr: (_wdH(sd + i + 170) - 0.5) * 0.4, i: i + sd, T: 70 }); } }

// ───────── 🕳️ SÀN MẤT THẬT (_floorHoleClip gọi → chỗ đó không vẽ sàn, nền thật tự lộ). Mỗi hố lớn / mảng mất = 1 lần clip riêng: lỗ chồng lỗ không bị lật ngược thành sàn
function _wdFloorClip() { if (!wdHoles.length && !wdCuts.length) return false; const nho = wdHoles.filter(h => h.nho); if (nho.length) _wdKhoet(nho.map(_wdHoP)); _wdClipLon(); return true; }
function _wdKhoet(L) { ctx.beginPath(); ctx.rect(-W * 4, -H * 4, W * 9, H * 9); for (const P of L) { P.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); } ctx.clip('evenodd'); }
function _wdClipLon(chiCat) { for (const c of wdCuts) _wdKhoet([c.O]); if (!chiCat) for (const h of wdHoles) if (!h.nho) _wdKhoet([_wdHoP(h)]); }
function _wdHoP(o) { if (o.P) return o.P; const P = [], n = 17; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, r = o.r * (0.8 + 0.34 * _wdH(o.sd + i * 3.3)); P.push([o.x + Math.cos(a) * r, o.y + Math.sin(a) * r * 0.8]); } return o.P = P; }
// góc bị chém: 0 trên-trái · 1 trên-phải · 2 dưới-trái · 3 dưới-phải
function _wdTaoCat(g, L1, L2, sd) { const r = g & 1, b = g >> 1, sx = r ? W : 0, sy = b ? H : 0; return _wdDuong(g, [sx + (r ? -1 : 1) * L1, sy], [sx, sy + (b ? -1 : 1) * L2], sx, sy, sd, 9); }
// nửa sàn bị mặt trăng đập mất: 0 nửa trên · 1 nửa dưới
function _wdTaoNua(b, sd) { return Object.assign(_wdDuong(-1, [0, H / 2], [W, H / 2], W / 2, H * (b ? 0.75 : 0.25), sd, 30), { nua: b }); }
function _wdDuong(g, A, B, sx, sy, sd, gai) { const tx = B[0] - A[0], ty = B[1] - A[1], l = Math.hypot(tx, ty), ux = tx / l, uy = ty / l;
  let nx = -uy, ny = ux; if ((sx - A[0]) * nx + (sy - A[1]) * ny < 0) { nx = -nx; ny = -ny; }   // pháp tuyến chỉ RA phần mất
  const N = 13, E = 95 * _wdU(), D = []; for (let i = 0; i <= N; i++) { const s = -E + (l + 2 * E) * i / N, z = (_wdH(sd + i * 5.1) - 0.5) * gai * _wdU(); D.push([A[0] + ux * s + nx * z, A[1] + uy * s + ny * z]); }
  const F = 600 * _wdU(), O = D.concat([[D[N][0] + nx * F, D[N][1] + ny * F], [D[0][0] + nx * F, D[0][1] + ny * F]]);
  return { g, A, B, nx, ny, d: A[0] * nx + A[1] * ny, D, O, t: 0, sd, mx: (A[0] + B[0]) / 2, my: (A[1] + B[1]) / 2, cx: sx, cy: sy, ang: Math.atan2(uy, ux), slab: _wdManh(O) }; }
function _wdManh(O) { if (!_floorCache) return null; const S = _ARENA_SS, F = _floorCache, M = 60 * _wdU(), c = document.createElement('canvas'); c.width = Math.ceil((W + 2 * M) * S); c.height = Math.ceil((H + 2 * M) * S); const g = c.getContext('2d'); g.scale(S, S); g.translate(M, M);
  g.beginPath(); O.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.clip(); g.drawImage(F.c, -F.ML, -F.MT, W + F.ML * 2, H + F.MT + F.MB); if (typeof _edgeCache !== 'undefined' && _edgeCache) g.drawImage(_edgeCache, -_edgeM, -_edgeM, _edgeCache.width / S, _edgeCache.height / S); return { c, M, w: W + 2 * M, h: H + 2 * M }; }
// thân không đứng trên chỗ mất sàn (gọi sau mọi lực đẩy)
function _wdChan() { if (!wdHoles.length && !wdCuts.length) return; const u = _wdU();
  for (const o of _wdAll()) { if (o._entryTimer > 0 || o._hmLeanT > 0 || o._jtFly || o._stvFly || o._ucFly || o._tfSwallowed) continue; const s = o.size || 20;
    for (const c of wdCuts) { if (c.t < 2) continue; const v = o.x * c.nx + o.y * c.ny - c.d + s * 0.72; if (v > 0) { const p = Math.min(v, 5 * u); o.x -= c.nx * p; o.y -= c.ny * p; const vn = (o.vx || 0) * c.nx + (o.vy || 0) * c.ny; if (vn > 0) { o.vx -= 1.9 * vn * c.nx; o.vy -= 1.9 * vn * c.ny; if (o._lastAngle != null) o._lastAngle = Math.atan2(o.vy, o.vx); } } }
    for (const h of wdHoles) { if (h.nho) continue; const dx = o.x - h.x, dy = (o.y - h.y) / 0.85, d = Math.hypot(dx, dy) || 1, m = h.r * 0.9 + s * 0.5 - d; if (m > 0) { const p = Math.min(m, 4 * u), ax = dx / d, ay = dy / d; o.x += ax * p; o.y += ay * p; const vn = (o.vx || 0) * ax + (o.vy || 0) * ay; if (vn < 0) { o.vx -= 1.9 * vn * ax; o.vy -= 1.9 * vn * ay; if (o._lastAngle != null) o._lastAngle = Math.atan2(o.vy, o.vx); } } } } }

// ───────── 6 SỰ KIỆN
const _wdDau0 = () => _wdT(WD.NHAM_S), _wdDauM = (P, b, c) => Object.assign({ a: _wdDau0(), b, c: c || b }, P);
const _wdImp = () => _wdT(WD.IMP_S), _wdFal = () => _wdT(WD.IMP_S - WD.FALL_S);
const WD_XANH = [0.25, 1, 0.3], WD_DO = [1, 0.16, 0.12], WD_MUA = 11;   // laze TIE xanh · laze X-Wing đỏ · số bước 1 tia bay tới sàn
const WD_EV = {
  // 🛸 TÀU CỨU HỘ
  tau: { tick(q) { const I = _wdImp(), F = _wdFal(), u = _wdU();
      if (q.t === _wdDau0()) { const m = 158 * u, o = _wdDon(q, I - q.t), V = wdHoles.map(h => [h.x, h.y, h.r + (h.nho ? 66 : 130) * u]), thu = b => { const P = _wdTranh([o.x, o.y], V, 0, m, W - m, b ? H - 92 * u : 96 * u, b ? H - 92 * u : 96 * u); return [P, _wdCon(P[0], P[1] + (b ? -34 : 34) * u, 40 * u) && V.every(v => Math.hypot(P[0] - v[0], P[1] - v[1]) >= v[2] - 1)]; };   // tàu đậu SÁT mép trên / mép dưới: chừa trọn nửa sàn kia cho mặt trăng
        const b = o.y > H / 2 ? 1 : 0, A = thu(b), Z = A[1] ? A : thu(1 - b); [q.x, q.y] = Z[1] ? Z[0] : A[0]; q.dau = _wdDauM({ x: q.x, y: q.y, r: 112 * u }, I); }
      if (q.t === F) playSample('wd_fall', 0.6);
      if (q.t === I) { _wdVung(q, q.x, q.y, 112 * u, WD.TAU, WD.TAU * 0.6, 2.9, 0); _fdAdd('pit', q.x, q.y + 40 * u, 58 * u, q.sd * 31); _wdFx({ k: 'no', x: q.x, y: q.y, R: 150 * u, C: WD_LUA, T: 46 }); _wdVang(q.x, q.y, 12, 4, 15, q.sd); playSample('wd_smash', 1); playSample('kn_boom_low', 0.7, 0.9); addShake(13, 16); }
      const t = q.t - I; if (t < 0) return true;
      if (t === _wdT(0.5)) playSample('wd_door', 0.8);
      const T0 = _wdT(0.75), T1 = T0 + _wdT(0.32); q.ra = _wdK(t, T0, T1); if (t === T0 + 4) playSample('wd_zeep', 0.8);
      if (q.dirx == null) { q.dirx = q.x < W * 0.5 ? 1 : -1; q.ax = q.x; q.cd = 6; q.n = 0; }
      if (q.gi > 0) q.gi--; if (t < T1 || _wdKo()) return true;   // hết trận: mèo + tàu vẫn đứng đó, chỉ thôi bắn
      if (q.gi > 0) return true;   // tia còn sáng: súng giữ nguyên hướng
      if (!_wdSong(q.g)) { const L = _wdAll(); q.g = L.length ? L[Math.floor(Math.random() * L.length)] : null; } const g = q.g; if (!g) return true;
      const A = _wdAlienX(q), am = Math.atan2(g.y - (A[1] + A[2] * 0.36), g.x - A[0]); if (q.ag == null) q.ag = am; q.ag += Math.atan2(Math.sin(am - q.ag), Math.cos(am - q.ag)) * 0.3;   // súng lia theo mục tiêu
      if (--q.cd > 0) return true;
      q.ag = am; q.n++; q.cd = _wdT(q.n < WD.LAZE_N ? WD.LAZE_S : WD.LAZE_S2); q.gi = 9; const M = _wdNong(q), sx = (_wdH(q.sd + q.n) - 0.5) * (g.size || 20) * 0.5;
      _wdFx({ k: 'tia', x: M[0], y: M[1], x1: g.x + sx, y1: g.y + sx * 0.6, T: 11, c: [1, 0.12, 0.1], w: 13 }); _wdFx({ k: 'no', x: g.x + sx, y: g.y + sx * 0.6, R: 34 * u, C: [[1, 1, 1], [1, 0.3, 0.2], [0.35, 0.05, 0.08]], T: 16 }); _wdHit(q, g, WD.LAZE, q.ax, q.y, 1, 0); playSample('mc_sfx_laser', 0.7, 0.35); addShake(3, 4);
      q.g = null; return true; },
    under(q) { const I = _wdImp(), F = _wdFal(), u = _wdU(); if (q.x == null) return; if (q.t < I) { _wdBong(q.x, q.y + 66 * u, 104 * u, 0.55 * _wdK(q.t, F - 4, I)); return; } _wdTau(q); if (q.ra > 0) _wdAlien(q); },
    over(q) { const I = _wdImp(), F = _wdFal(), u = _wdU(); if (q.x == null || q.t >= I) return;
      const k = _wdK(q.t, F, I); if (k > 0) { const d = (1 - k * k) * 640 * u; _wdChay(WD_IMG.POD1, q.x + d * 0.22, q.y - d, 164 * u, 173 * u, 0.2, q.sd, 1.1, WD_LUA, 1, 0.2); } } },
  // ☄️ THIÊN THẠCH
  da: { tick(q) { const I = _wdImp(), F = _wdFal(), u = _wdU();
      if (q.t === _wdDau0()) { const o = _wdDon(q, I - q.t), T = _wdTauQ(), m = 96 * u, V = wdHoles.filter(h => !h.nho).map(h => [h.x, h.y, h.r + 70 * u]); if (T) { const A = _wdAlienX(T); V.push([T.x, T.y + 22 * u, 165 * u], [A[0], A[1], 125 * u]); } [q.x, q.y] = _wdTranh([o.x, o.y], V, 62 * u, m, W - m, m, H - m); q.s = _wdH(q.sd) < 0.5 ? 1 : -1; q.dau = _wdDauM({ x: q.x, y: q.y, r: 150 * u }, I); }
      if (q.t === F) playSample('wd_fall', 0.7);
      if (q.t === I) { _wdVung(q, q.x, q.y, 150 * u, WD.DA, WD.DA * 0.6, 3.2, 0.25); wdHoles.push({ x: q.x, y: q.y, r: 47 * u, sd: q.sd, t: 0 }); wdMarks.push({ k: 'nut', x: q.x, y: q.y, r: 47 * u, sd: q.sd });
        _wdFx({ k: 'no', x: q.x, y: q.y, R: 205 * u, C: WD_LUA, T: 56 }); _wdFx({ k: 'manh', x: q.x, y: q.y, s: 150 * u, T: 62 }); _wdVang(q.x, q.y, 20, 6.5, 19, q.sd); playSample('wd_smash', 1); playSample('se_big_explode', 0.75, 1.5); addShake(20, 24); }
      return q.t < I; },
    under(q) { if (q.x != null) _wdBong(q.x, q.y, 96 * _wdU(), 0.6 * _wdK(q.t, _wdFal() - 4, _wdImp())); },
    over(q) { const I = _wdImp(), F = _wdFal(), u = _wdU(), k = _wdK(q.t, F, I); if (q.x == null || k <= 0) return; const d = (1 - Math.pow(k, 1.7)) * 660 * u; _wdChay(WD_IMG.METEOR, q.x + d * 0.5 * q.s, q.y - d - 20 * u, 150 * u, 149 * u, 0.46 * q.s, q.sd, 1.5, WD_LUA, 1, 0.22); } },
  // ⚔️ GƯƠM THIÊN GIỚI
  guom: { init() { return { cl: [0.22, 0.48, 0.74] }; },
    tick(q) { const I = _wdImp(), F = _wdT(WD.IMP_S - 0.34), u = _wdU();
      for (let i = 0; i < 3; i++) if (q.t === _wdT(q.cl[i])) { playSample('se_sword_clash', 0.55 + 0.1 * i, 0.5); addShake(4 + i * 2, 6); }
      if (q.t === _wdDau0()) { const free = [0, 1, 2, 3].filter(g => !wdCuts.some(c => c.g === g || (g & 1 ? W : 0) * c.nx + (g >> 1 ? H : 0) * c.ny > c.d)), T = _wdTauQ(), giu = g => { if (!T) return true; const c = _wdTaoCat(g, W * 0.38, H * 0.39, q.sd), A = _wdAlienX(T); return c.d - T.x * c.nx - (T.y + 40 * u) * c.ny > 100 * u && c.d - A[0] * c.nx - A[1] * c.ny > 60 * u; }, P0 = free.filter(giu), P = P0.length ? P0 : (free.length ? free : [3]), o = _wdDon(q, I - q.t); let g = P[0], bd = 1e9; for (const j of P) { const d = Math.hypot((j & 1 ? W : 0) - o.x, (j >> 1 ? H : 0) - o.y); if (d < bd) { bd = d; g = j; } }
        q.C = _wdTaoCat(g, W * 0.38, H * 0.39, q.sd); q.x = q.C.mx; q.y = q.C.my; const C = q.C, m = 52 * u, lx = (g & 1 ? -1 : 1) * m / Math.abs(C.nx), ly = (g >> 1 ? -1 : 1) * m / Math.abs(C.ny); q.dau = _wdDauM({ P: [[C.cx, C.cy], [C.A[0] + lx, C.A[1]], [C.B[0], C.B[1] + ly]] }, I); }
      if (q.t === F) { playSample('ep3_whoosh', 0.8, 0.6); }
      if (q.t === I) { const C = q.C, L = _wdAll().sort((a, b) => (a.team === q.f.team) - (b.team === q.f.team)); wdCuts.push(C); if (wdCuts.length > 4) wdCuts.shift();
        for (const o of L) { const v = o.x * C.nx + o.y * C.ny - C.d, s = o.size || 20, xa = C.nx * 200 + o.x, ya = C.ny * 200 + o.y; if (v > -s * 0.5) _wdHit(q, o, WD.GUOM, xa, ya, 3.2, 0.2); else if (v > -s - 52 * u) _wdHit(q, o, WD.GUOM2, xa, ya, 3, 0); }
        _wdFx({ k: 'no', x: q.x, y: q.y, R: 150 * u, C: WD_LUCI, T: 44 }); _wdVang(q.x, q.y, 16, 5, 16, q.sd); playSample('wd_smash', 1); playSample('wg_blade_impact', 0.9, 1.1); playSample('gf_fire', 0.5, 1.4); addShake(18, 22); }
      return q.t < I + _wdT(1.5); },
    under() {},
    sky(q, K) { const I = _wdImp(), k = _wdK(q.t, 2, 16) * (1 - _wdK(q.t, I + 6, I + 40)); if (k > 0) { const w = K.w * 1.1, h = K.cao * 1.12, ph = q.cl.map(c => (q.t - _wdT(c)) / 60); let fl = 0, n = 0; ph.forEach((p, i) => { if (p >= 0) { fl = Math.max(fl, Math.exp(-p * 9)); n = i; } });
        const nx = [0.38, 0.6, 0.5][n], ny = [0.62, 0.72, 0.6][n], c0 = _wdT(q.cl[Math.min(2, ph.findIndex(p => p < 0) < 0 ? 2 : ph.findIndex(p => p < 0))]), r = q.t > _wdT(q.cl[2]) ? 0.1 : _wdC((c0 - q.t) / 16, 0, 1) * 0.3 + 0.03, m = [0.38, 0.6, 0.5][Math.max(0, Math.min(2, ph.findIndex(p => p < 0) < 0 ? 2 : ph.findIndex(p => p < 0)))];
        _wdSh('TROI', WD_TROI_FS, W / 2, K.top + h * 0.47, w, h, { t: q.t / 60 + q.sd, k, fl, ar: w / h, a: [m - r, 0.68 + r * 0.3], b: [m + r, 0.66 - r * 0.2], m: [nx, ny] }, null, 0, 760); } },
    over(q) { const I = _wdImp(), F = _wdT(WD.IMP_S - 0.34), u = _wdU(), h = 470 * u, w = h * 0.247; if (!q.C || q.t < F) return; const k = _wdK(q.t, F, I), d = (1 - k * k) * 700 * u, rot = (q.C.g & 1 ? -1 : 1) * 0.13, a = 1 - _wdK(q.t, I + _wdT(1.05), I + _wdT(1.5)), cs = Math.cos(rot), sn = Math.sin(rot);
      const tip = 0.5 * h - (q.t >= I ? 34 * u : 0), cx = q.x + sn * tip + sn * d, cy = q.y - cs * tip - cs * d; ctx.save(); ctx.globalAlpha = Math.min(1, a * 1.6);
      if (q.t >= I) { ctx.beginPath(); ctx.rect(-W, -H * 2, W * 3, H * 2 + q.y + 4 * u); ctx.clip(); }   // mũi gươm ngập dưới sàn
      _wdChay(WD_IMG.SWORD, cx, cy, w, h, rot, q.sd, 0.3, WD_LUCI, a, 0.2, 2.4, 0.5); ctx.restore(); } },
  // 🚀 X-WING ĐUỔI BẮN TIE FIGHTER: lượt 1 TIE rượt X-Wing, lượt 2 X-Wing vòng lại bắn nổ TIE; laze lạc dội thủng lỗ chỗ 1/3 sàn
  sao: { init() { return { dan: [], mua: [], lan: new Map(), s: Math.random() < 0.5 ? 1 : -1 }; },
    moc() { return [[_wdT(0.12), _wdT(1.3)], [_wdT(1.42), _wdT(2.8)]]; },   // 2 lượt bay
    tau(q, p, sau) { const [a, b] = WD_EV.sao.moc()[p], K = _wdKhung(), u = _wdU(), s = p ? -q.s : q.s, R = K.w / 2 + 130 * u, k = (q.t - a) / (b - a), x = W / 2 + s * (-R + 2 * R * k * 1.25 - (sau ? 215 * u : 0)), g = (x - W / 2) / R * 2.1 * s + (sau ? 0.5 : 0) + p; return { x, y: K.top + K.cao * ((p ? 0.34 : 0.24) + 0.1 * Math.sin(g * 1.7)), s, doc: Math.cos(g * 1.7) * 0.22, k }; },
    tick(q) { const u = _wdU(), M = WD_EV.sao.moc(), R0 = _wdT(1.6), R1 = _wdT(2.6), t = q.t;
      if (t === _wdDau0()) { const T = _wdTauQ(), A = T && _wdAlienX(T), o = _wdDon(q, _wdT(2) - t), Z = []; for (let i = 0; i < 3; i++) Z.push([W * i / 3, 0, W / 3, H], [0, H * i / 3, W, H / 3]);
        for (const z of Z) { const doc = z[3] > z[2], nx = doc ? 3 : 6, ny = doc ? 6 : 3, cw = z[2] / nx, ch = z[3] / ny; z.o = []; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const r = (15.5 + 7.5 * Math.random()) * u, x = z[0] + (i + 0.5) * cw + (Math.random() - 0.5) * Math.max(0, cw - 2.3 * r), y = z[1] + (j + 0.5) * ch + (Math.random() - 0.5) * Math.max(0, ch - 2.2 * r); if (_wdCon(x, y, r * 1.15 + 8 * u) && !(T && (Math.hypot(x - T.x, y - T.y - 22 * u) < 80 * u + r || Math.hypot(x - T.x, y - T.y + 34 * u) < 62 * u + r || Math.hypot(x - A[0], y - A[1]) < 58 * u + r))) z.o.push({ x, y, r }); } z.d = z.o.length + (o.x >= z[0] && o.x <= z[0] + z[2] && o.y >= z[1] && o.y <= z[1] + z[3] ? 6 : 0) + Math.random(); }
        const z = Z.sort((a, b) => b.d - a.d)[0], i = 3 * u, s2 = -q.s; q.dau = _wdDauM({ P: [[z[0] + i, z[1] + i], [z[0] + z[2] - i, z[1] + i], [z[0] + z[2] - i, z[1] + z[3] - i], [z[0] + i, z[1] + z[3] - i]] }, R0, R1 + 12);
        q.lo = z.o.map(p => [p, (z[3] > z[2] ? p.y / H : (s2 > 0 ? p.x : W - p.x) / W) + Math.random() * 0.35]).sort((a, b) => a[1] - b[1]).map(p => p[0]); }
      for (let p = 0; p < 2; p++) { if (t === M[p][0]) playSample(p ? 'wd_xwing' : 'wd_tie', p ? 0.7 : 0.75, p ? 1.5 : 1.9); if (t < M[p][0] || t > M[p][1]) continue;   // chiếc đuổi bắn chiếc chạy
        const A = WD_EV.sao.tau(q, p, true), B = WD_EV.sao.tau(q, p, false); if (t % 5 === 0 && !q.no && A.k > 0.1 && A.k < 0.8) { const v = 17 * u, a = Math.atan2(B.y - A.y + (_wdH(q.sd + t) - 0.5) * 70 * u, B.x - A.x); q.dan.push({ x: A.x + A.s * 60 * u, y: A.y + (_wdH(t) - 0.5) * 30 * u, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: p ? WD_DO : WD_XANH, t: 0 }); }
        if (p && !q.no && B.k > 0.56) { q.no = [B.x, B.y]; _wdFx({ k: 'no', x: B.x, y: B.y, R: 135 * u, C: WD_LUA, T: 46 }); playSample('kn_explode_crunch', 0.8, 0.9); addShake(9, 10); } }
      for (const d of q.dan) { d.t++; d.x += d.vx; d.y += d.vy; } q.dan = q.dan.filter(d => d.t < 26);
      if (q.lo && q.lo.length && t >= R0) { q.nLo = q.nLo || q.lo.length; const can = Math.ceil((t - R0 + 1) / (R1 - R0) * q.nLo); while (q.lo.length && q.nLo - q.lo.length < can) { const p = q.lo.shift(), i = q.mua.length, S = WD_EV.sao.tau(q, 1, i & 1), K = _wdKhung(), x0 = _wdC(S.x, W / 2 - K.w / 2, W / 2 + K.w / 2); q.mua.push({ p, x0, y0: S.y, t: 0, c: i & 1 ? WD_DO : WD_XANH, i }); if (i % 3 === 0) playSample('wd_blast', 0.5, 0.35); } }
      for (const b of q.mua) if (++b.t === WD_MUA) { const p = b.p; wdHoles.push({ x: p.x, y: p.y, r: p.r, sd: q.sd + b.i * 9, t: 0, nho: true, c: b.c }); _wdFx({ k: 'no', x: p.x, y: p.y, R: 40 * u, C: [[1, 1, 1], b.c, [0.3, 0.26, 0.36]], T: 24 }); _wdVang(p.x, p.y, 2, 3.2, 10, q.sd + b.i * 13); if (b.i % 3 === 1) playSample('ar_stone_break', 0.45, 0.35); addShake(4, 5);
        for (const o of _wdAll().sort((x, y) => (x.team === q.f.team) - (y.team === q.f.team))) if (Math.hypot(o.x - p.x, o.y - p.y) < 24 * u + (o.size || 20) * 0.6 && t - (q.lan.get(o) || -99) > 8) { q.lan.set(o, t); _wdHit(q, o, WD.SAO, p.x, p.y, 1.3, 0); } }
      return t < M[1][1] + 10; },
    under() {},
    sky(q) { const u = _wdU(), M = WD_EV.sao.moc(); for (const d of q.dan) _wdVach(d.x, d.y, Math.atan2(d.vy, d.vx), 40 * u, d.c, 5.5 * u);
      for (let p = 0; p < 2; p++) if (q.t >= M[p][0] && q.t <= M[p][1]) for (const sau of [true, false]) { const xw = sau === (p === 1); if (!xw && q.no) continue; const S = WD_EV.sao.tau(q, p, sau), im = xw ? WD_IMG.XWING : WD_IMG.TIE; if (!_wdOk(im)) continue; const w = (xw ? 205 : 112) * u, h = w * im.naturalHeight / im.naturalWidth; ctx.save(); ctx.translate(S.x, S.y); ctx.scale(-S.s, 1); ctx.rotate((xw ? 0.36 : 0) - S.doc); ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore(); } },
    over(q) { const u = _wdU(); for (const b of q.mua) if (b.t < WD_MUA) { const k = b.t / WD_MUA, a = Math.atan2(b.p.y - b.y0, b.p.x - b.x0); _wdVach(b.x0 + (b.p.x - b.x0) * k, b.y0 + (b.p.y - b.y0) * k, a, 62 * u, b.c, 8 * u); } } },
  // 🌑 MẶT TRĂNG QUỶ: hạ dần xuống sau sàn, nửa sàn đỏ rực, rồi đâm thẳng → nửa sàn gãy rơi theo, ai còn đứng đó chết
  trang: { cho(q, K) { const u = _wdU(), I = _wdT(WD.TRANG_IMP), F = I - _wdT(0.36), e = _wdK(q.t, 0, F), D0 = Math.min(K.cao * 0.86, 340 * u), D1 = 450 * u, D = D0 * (0.62 + 0.38 * e), yy = K.trong ? -0.5 * D + D * 0.42 * e : K.top - D * 0.5 + (K.cao * 0.52 + D * 0.5) * (1 - Math.pow(1 - e, 2)); if (q.t <= F) return [W / 2, yy, D];
      const yN = H * (q.b ? 0.76 : 0.24); if (q.t <= I) { const k = Math.pow((q.t - F) / (I - F), 2); return [W / 2, yy + (yN - yy) * k, D + (D1 - D) * k]; } const t = q.t - I; return [W / 2, yN + t * t * 0.05 * u, D1 * (1 - 0.42 * _wdK(t, 0, 75))]; },
    tick(q) { const u = _wdU(), I = _wdT(WD.TRANG_IMP), F = I - _wdT(0.36), t = q.t; if (t === 1) { playSample('wd_bell', 0.9); playSample('wd_rumble', 0.6); }
      if (t === _wdDau0()) { const T = _wdTauQ(), N = wdCuts.find(c => c.nua != null), o = _wdDon(q, I - t); q.b = T && T.x != null ? (T.y < H / 2 ? 1 : 0) : (o.y > H / 2 ? 1 : 0); const y0 = q.b ? H / 2 : 0, i = 3 * u; q.dau = _wdDauM({ P: [[i, y0 + i], [W - i, y0 + i], [W - i, y0 + H / 2 - i], [i, y0 + H / 2 - i]] }, I); }
      if (t > 20 && t < F && t % 6 === 0) addShake(1.5 + 3 * t / F, 6); if (t === F) playSample('wd_fall', 0.8);
      if (t === I) { const C = _wdTaoNua(q.b, q.sd); wdCuts = wdCuts.filter(c => c.cx * C.nx + c.cy * C.ny <= C.d); wdHoles = wdHoles.filter(h => h.x * C.nx + h.y * C.ny <= C.d); wdCuts.push(C);
        for (const o of _wdAll().sort((x, y) => (x.team === q.f.team) - (y.team === q.f.team))) if (o.x * C.nx + o.y * C.ny > C.d && !_wdKo()) { if (fighters.includes(o)) _susEject(o, o.team === q.f.team ? null : q.f); else o.takeDamage(99999, o.team === q.f.team ? null : q.f); }
        _wdFx({ k: 'no', x: W / 2, y: H * (q.b ? 0.72 : 0.28), R: 340 * u, C: WD_LUA, T: 60 }); for (let i = 0; i < 4; i++) _wdVang(W * (0.14 + 0.24 * i), H / 2, 6, 6.5, 21, q.sd + i * 40); playSample('wd_smash', 1); playSample('se_big_explode', 0.9, 1.8); addShake(17, 24); }
      return t < I + _wdT(1.3); },
    under(q) { const u = _wdU(), I = _wdT(WD.TRANG_IMP); if (q.b == null || q.t >= I) return; const k = _wdK(q.t, I - _wdT(0.9), I); if (k > 0) { ctx.save(); ctx.beginPath(); ctx.rect(0, q.b ? H / 2 : 0, W, H / 2); ctx.clip(); _wdBong(W / 2, H * (q.b ? 0.76 : 0.24), 290 * u, 0.6 * k); ctx.restore(); } },
    sky(q, K) { const u = _wdU(), I = _wdT(WD.TRANG_IMP), F = I - _wdT(0.36), t = q.t, toi = _wdK(t, 4, 60) * (1 - _wdK(t, I + 10, I + 60)); if (!K.trong && toi > 0) { ctx.save(); ctx.globalAlpha = 0.55 * toi; ctx.fillStyle = '#1a0208'; ctx.fillRect(W / 2 - K.w * 2, -_viewH * 2, K.w * 4, _viewH * 5); ctx.restore(); } if (t > F && t < I) return;
      const [x, y, D] = WD_EV.trang.cho(q, K), a = t < I ? 1 : 1 - _wdK(t, I + 45, I + 75); if (a <= 0 || !_wdOk(WD_IMG.MOON)) return; ctx.save(); if (K.trong && t >= I) { _wdPath(wdCuts.length ? wdCuts[wdCuts.length - 1].O : [[0, 0]]); ctx.clip(); } ctx.globalAlpha = a; WD_EV.trang.ve(x, y, D, 0); ctx.restore(); },
    ve(x, y, D, lua) { const im = WD_IMG.MOON, h = D * 1.02; if (lua) return _wdChay(im, x, y, D, h, 0, 7, 0.5, WD_LUA, 1, 0.16, 1.4); ctx.drawImage(im, x - D / 2, y - h / 2, D, h); },
    over(q) { const I = _wdT(WD.TRANG_IMP), F = I - _wdT(0.36); if (q.b == null || q.t <= F || q.t >= I) return; const [x, y, D] = WD_EV.trang.cho(q, _wdKhung()); WD_EV.trang.ve(x, y, D, 1); } },
  // 👁️ CON MẮT TRÊN TRỜI
  mat: { init() { const K = _wdKhung(), h = Math.min(W * 0.96 * 0.5, K.cao * 0.62); return { ex: W / 2, ey: K.top + h * 0.5 + 4 * _wdU(), h }; },   // cỡ + chỗ mắt chốt lúc trời nứt
    moc() { const a = _wdT(1.5), b = a + _wdT(WD.SO_S); return [a, b, b + _wdT(0.8)]; },   // cứng đơ · bắt đầu đốt · hết
    tick(q) { const u = _wdU(), [S0, S1, S2] = WD_EV.mat.moc(); if (q.t === _wdT(0.12)) playSample('wd_braam', 0.9); if (q.t === _wdT(0.2)) addShake(7, 26);
      if (q.t === _wdDau0()) { const o = _wdDon(q, S0 - q.t), N = wdCuts.find(c => c.nua != null), m = 82 * u, y = _wdC(o.y, N && !N.nua ? H / 2 + m : m, N && N.nua ? H / 2 - m : H - m), R = Math.hypot(o.x - q.ex, y - q.ey), P = [], b = 78 * u; for (const d of [b, -b]) for (let i = 0; i <= 26; i++) { const a = Math.PI * (d > 0 ? i : 26 - i) / 26; P.push([q.ex + Math.cos(a) * Math.max(8, R + d), q.ey + Math.sin(a) * Math.max(8, R + d)]); } q.R = R; q.dau = Object.assign(_wdDauM({ P }, S1, S2), { dai: 1 });   // vệt cong trên sàn mà tia sẽ đốt qua
        const c = _wdC((W / 2 + 70 * u) / R, 0, 1); q.a1 = Math.acos(c); }
      if (q.t === S0) { playSample('ch_fear' in AUDIO_SAMPLES ? 'ch_fear' : 'thunder_big', 0.35, 0.8); for (const o of fighters) if (_wdSong(o) && !(typeof _ccImmune === 'function' && _ccImmune(o)) && !HR_IMMUNE.has(o.type)) { o._wdSo = S2 - S0; o._wdSoX = o.x; o._wdSoY = o.y; } }
      if (q.t === S1) { playSample('gf_fire', 0.7, 1.2); playSample('king_laser', 0.6); addShake(9, 50); q.hit = new Set(); q.s = Math.random() < 0.5 ? 1 : -1; }
      if (q.t >= S1 && q.t < S2) { const k = (q.t - S1) / (S2 - S1), a1 = q.a1, a0 = Math.PI - a1, a = q.s > 0 ? a0 + (a1 - a0) * k : a1 + (a0 - a1) * k; q.pa = q.a == null ? a : q.a; q.a = a; const lo = Math.min(q.pa, a) - 0.02, hi = Math.max(q.pa, a) + 0.02;
        for (const o of _wdAll().sort((x, y) => (x.team === q.f.team) - (y.team === q.f.team))) { if (q.hit.has(o) || !_wdTrong(q.dau, o.x, o.y, (o.size || 20) * 0.5)) continue; const dx = o.x - q.ex, dy = o.y - q.ey, d = Math.hypot(dx, dy), w = Math.atan2((o.size || 20) * 0.5, Math.max(30, d)); let b = Math.atan2(dy, dx); if (b < -1.5) b += 6.2832; if (d < 50 * u || (b + w >= lo && b - w <= hi)) { q.hit.add(o); o._wdSo = 0; _wdHit(q, o, WD.MAT, q.ex, q.ey, 2.6, 0); _wdFx({ k: 'no', x: o.x, y: o.y, R: 80 * u, C: [[1, 1, 1], [0.45, 0.85, 1], [0.12, 0.16, 0.34]], T: 32 }); playSample('kn_explode_crunch', 0.5, 0.6); } } }
      if (q.t >= S1 && q.t < S2 && q.t % 3 === 0) { const x = q.ex + Math.cos(q.a) * q.R, y = q.ey + Math.sin(q.a) * q.R; if (_wdCon(x, y, 4)) { _wdFx({ k: 'no', x, y, R: 62 * u, C: [[1, 1, 1], [0.45, 0.85, 1], [0.12, 0.16, 0.34]], T: 26 }); if (q.t % 6 === 0) _wdVang(x, y, 2, 3, 10, q.sd + q.t); } }
      if (q.t === S2) { for (const o of fighters) o._wdSo = 0; wdMarks.push({ k: 'quet', x: q.ex, y: q.ey, r: q.R, sd: q.sd }); }
      return q.t < S2 + _wdT(0.45); },
    under(q) { const u = _wdU(), [S0, S1, S2] = WD_EV.mat.moc(), o = Math.pow(_wdK(q.t, 8, _wdT(0.75)), 0.7) * (1 - _wdK(q.t, S2 + 4, S2 + _wdT(0.42))); if (o <= 0.01) return;
      ctx.globalAlpha = 0.5 * o; ctx.fillStyle = '#080514'; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(0, 0, W, H, FLOOR_R * u); else ctx.rect(0, 0, W, H); _wdClipFill(); },
    sky(q, K) { const u = _wdU(), [S0, S1, S2] = WD_EV.mat.moc(), o = Math.pow(_wdK(q.t, 8, _wdT(0.75)), 0.7) * (1 - _wdK(q.t, S2 + 4, S2 + _wdT(0.42))); if (o <= 0.01) return;
      if (!K.trong) { ctx.save(); ctx.globalAlpha = 0.5 * o; ctx.fillStyle = '#080514'; ctx.fillRect(W / 2 - K.w * 2, -_viewH * 2, K.w * 4, _viewH * 5); ctx.restore(); }
      let nx = 0, ny = -0.05; if (q.a != null && q.t >= S1) { nx = Math.cos(q.a) * 0.42; ny = -Math.max(0, Math.sin(q.a)) * 0.2; } else if (q.t > S0) { nx = Math.sin((q.t - S0) * 0.09) * 0.3; }
      const h = q.h, w = h * 2; _wdSh('MAT', WD_MAT_FS, q.ex, q.ey, w, h, { t: q.t / 60 + q.sd, o: o * (1 - 0.92 * Math.exp(-Math.pow((q.t - S0 + 12) / 3.2, 2))), ar: 2, nong: _wdK(q.t, S1 - 14, S1) * (1 - _wdK(q.t, S2, S2 + 10)), nh: [nx, ny] }, null, 0, 760); },
    over(q) { const [S0, S1, S2] = WD_EV.mat.moc(), u = _wdU(); if (q.a == null || q.t < S1 || q.t > S2 + 8) return; const w = q.h * 2, sx = q.ex + Math.cos(q.a) * 0.42 * w * 0.25, sy = q.ey + Math.max(0, Math.sin(q.a)) * 0.05 * w, L = q.R - Math.hypot(sx - q.ex, sy - q.ey) + 10 * u; ctx.save(); ctx.beginPath(); ctx.rect(-W, -_viewH * 2, W * 3, _viewH * 2 + H + 24 * u); ctx.clip(); _wdTia(sx, sy, sx + Math.cos(q.a) * L, sy + Math.sin(q.a) * L, 70 * u, [0.35, 0.8, 1], _wdK(q.t, S2, S2 + 8)); ctx.restore(); } },
};
function _wdClipFill() { ctx.save(); const p = new Path2D(); if (p.roundRect) p.roundRect(0, 0, W, H, FLOOR_R * _wdU()); else p.rect(0, 0, W, H); if (typeof _floorHoleClip === 'function') _floorHoleClip(); ctx.fill(p); ctx.restore(); }

// ───────── ĐỒ VẼ PHỤ
function _wdTau(q) { const u = _wdU(), t = q.t - _wdImp(), im = t >= _wdT(0.5) ? WD_IMG.POD2 : WD_IMG.POD1; if (!_wdOk(im)) return; const w = 164 * u, h = 173 * u, r = 0.07 + Math.exp(-t / 7) * Math.sin(t * 0.9) * 0.08; ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(r); ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore(); }
// 👽 Alien Cat = ảnh gốc (mèo con xanh) để nguyên; súng là món rời trước ngực, xoay đúng góc tới mục tiêu
function _wdAlienX(q) { const u = _wdU(), k = q.ra || 0, e = k * k * (3 - 2 * k), h = (0.5 + 0.5 * e) * 108 * u; q.ax = q.x + q.dirx * 104 * u * e; return [q.ax, q.y + 16 * u + 18 * u * e - Math.sin(e * Math.PI) * 16 * u, h, e]; }
function _wdSung(q) { const [x, y, h] = _wdAlienX(q), a = q.ag == null ? (q.dirx > 0 ? 0 : Math.PI) : q.ag, g = (q.gi || 0) / 9 * h * 0.09; const sd = Math.cos(a) >= 0 ? 1 : -1; return [x + sd * h * 0.4 - Math.cos(a) * g, y + h * 0.36 + Math.sin(a) * (h * 0.1 - g), a, h * 0.72]; }
function _wdNong(q) { const [x, y, a, w] = _wdSung(q); return [x + Math.cos(a) * w * 0.5, y + Math.sin(a) * w * 0.5]; }
function _wdAlien(q) { if (!_wdOk(WD_IMG.ALIEN) ) return; const [x, y, h, e] = _wdAlienX(q), w = h * WD_IMG.ALIEN.naturalWidth / WD_IMG.ALIEN.naturalHeight, gi = (q.gi || 0) / 9, c = q.ag == null ? q.dirx : Math.cos(q.ag); ctx.save(); if (e < 0.4) ctx.globalAlpha = _wdC(e * 4, 0, 1); _wdBong(x, y + h * 0.5, w * 0.5, 0.45 * e);
  ctx.drawImage(WD_IMG.ALIEN, x - w / 2 - c * gi * h * 0.05, y - h / 2, w, h); if (_wdOk(WD_IMG.GUN) && e > 0.35) { const [gx, gy, a, gw] = _wdSung(q), gh = gw * WD_IMG.GUN.naturalHeight / WD_IMG.GUN.naturalWidth; ctx.translate(gx, gy); ctx.rotate(a); if (Math.cos(a) < 0) ctx.scale(1, -1); ctx.drawImage(WD_IMG.GUN, -gw / 2, -gh * 0.33, gw, gh); } ctx.restore(); }
function _wdTia(x, y, x1, y1, w, c, k) { const L = Math.hypot(x1 - x, y1 - y); if (L < 4) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; _wdSh('TIA', WD_TIA_FS, (x + x1) / 2, (y + y1) / 2, L, w, { t: tick / 60, k, ar: L / w, c }, null, Math.atan2(y1 - y, x1 - x), 900); ctx.restore(); ctx.save(); ctx.globalAlpha = (1 - k) * 0.9; _wdSh('TIA', WD_TIA_FS, (x + x1) / 2, (y + y1) / 2, L, w * 0.7, { t: tick / 60, k, ar: L / w, c }, null, Math.atan2(y1 - y, x1 - x), 900); ctx.restore(); }
// 🔫 1 tia laze ngắn đang bay (đầu ở x,y)
function _wdVach(x, y, a, L, c, w) { const C = c.map(v => Math.round(v * 255)), x0 = x - Math.cos(a) * L, y0 = y - Math.sin(a) * L; ctx.save(); ctx.lineCap = 'round'; for (const [col, k] of [[`rgba(${C},0.3)`, 2.3], [`rgb(${C})`, 1.15], ['#fff', 0.45]]) { ctx.strokeStyle = col; ctx.lineWidth = w * k; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke(); } ctx.restore(); }

// ───────── THẾ GIỚI
function _wdWorldTick() { for (const o of fighters) { if (o._wdSo > 0) { o._wdSo--; if (_wdKo()) o._wdSo = 0; o.x = o._wdSoX; o.y = o._wdSoY; o.vx = o.vy = 0; o.stun = Math.max(o.stun || 0, 2); } }
  for (let i = wdEv.length - 1; i >= 0; i--) { const q = wdEv[i]; q.t++; if (!WD_EV[q.k].tick(q)) wdEv.splice(i, 1); }
  for (const h of wdHoles) h.t++; for (const c of wdCuts) c.t++;
  for (let i = wdFx.length - 1; i >= 0; i--) { const p = wdFx[i]; if (++p.t >= p.T) { wdFx.splice(i, 1); continue; } if (p.k === 'da') { p.x += p.vx; p.y += p.vy; p.z += p.vz; p.vz -= 0.36 * _wdU(); p.r += p.vr; if (p.z < 0) { p.z = 0; p.vz *= -0.35; p.vx *= 0.6; p.vy *= 0.6; p.vr *= 0.5; } } }
  _wdChan(); }
function _wdDrawUnder() { if (!wdEv.length && !wdHoles.length && !wdCuts.length && !wdMarks.length) return; const u = _wdU(), AT = _AT();
  if (!_camActive() && (wdHoles.length || wdCuts.length)) { ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = '#000'; for (const P of [...wdHoles.map(_wdHoP), ...wdCuts.map(c => c.O)]) { _wdPath(P); ctx.fill(); } ctx.restore(); }   // trận 16:9: mặt sàn vẽ liền với nền khung → khoét thủng hẳn, lộ nền trang phía sau
  ctx.save(); _floorHoleClip();   // vết trên mặt sàn: sàn mất thì vết mất theo
  for (const m of wdMarks) {
    if (m.k === 'chay') { ctx.save(); ctx.translate(m.x, m.y); ctx.scale(1, 0.75); const g = ctx.createRadialGradient(0, 0, 2, 0, 0, m.r); g.addColorStop(0, 'rgba(20,10,16,0.5)'); g.addColorStop(0.55, 'rgba(20,10,16,0.32)'); g.addColorStop(1, 'rgba(20,10,16,0)'); ctx.fillStyle = g; ctx.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.2832, r = m.r * (0.7 + 0.4 * _wdH(m.sd * 7 + i)); i ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(r, 0); } ctx.closePath(); ctx.fill(); ctx.restore(); }
    else if (m.k === 'nut') { ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; for (let j = 0; j < 11; j++) { let a = j / 11 * 6.2832 + _wdH(m.sd + j) * 0.4, x = m.x + Math.cos(a) * m.r * 0.85, y = m.y + Math.sin(a) * m.r * 0.7; const n = 3 + Math.floor(_wdH(m.sd + j * 9) * 3), P = [[x, y]]; for (let i = 0; i < n; i++) { a += (_wdH(m.sd + j * 13 + i) - 0.5) * 0.9; const l = m.r * (0.2 + 0.24 * _wdH(m.sd + j * 17 + i)); x += Math.cos(a) * l; y += Math.sin(a) * l * 0.85; P.push([x, y]); }
        for (const [c, w] of [[AT.rockD, 3.4], ['rgba(20,14,34,0.85)', 1.8]]) { ctx.strokeStyle = c; for (let i = 0; i < n; i++) { ctx.lineWidth = w * u * (1 - i / n * 0.75); ctx.beginPath(); ctx.moveTo(P[i][0], P[i][1]); ctx.lineTo(P[i + 1][0], P[i + 1][1]); ctx.stroke(); } } } ctx.restore(); }
    else if (m.k === 'quet') { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; for (const [w, c] of [[132, 'rgba(16,14,34,0.14)'], [88, 'rgba(16,14,34,0.18)'], [26, 'rgba(10,8,24,0.32)']]) { ctx.strokeStyle = c; ctx.lineWidth = w * u; ctx.beginPath(); for (let i = 0; i <= 48; i++) { const a = Math.PI * i / 48, r = m.r * (1 + 0.022 * (_wdH(m.sd + i * 3) - 0.5)); i ? ctx.lineTo(m.x + Math.cos(a) * r, m.y + Math.sin(a) * r) : ctx.moveTo(m.x + r, m.y); } ctx.stroke(); } ctx.restore(); } }
  for (const q of wdEv) _wdVeDau(q);   // 🔴
  ctx.restore();
  // bề dày đá ở mép lỗ: chỉ mép XA (phía trên lỗ) nhìn thấy thành
  for (const h of wdHoles) { const P = _wdHoP(h), th = (h.nho ? 7 : 17) * u; ctx.save(); if (wdCuts.length || h.nho) _wdClipLon(!h.nho); ctx.save(); _wdPath(P); ctx.clip(); ctx.beginPath(); ctx.rect(h.x - h.r * 2, h.y - h.r * 2, h.r * 4, h.r * 4); P.forEach((p, i) => i ? ctx.lineTo(p[0], p[1] + th) : ctx.moveTo(p[0], p[1] + th)); ctx.closePath(); const g = ctx.createLinearGradient(0, h.y - h.r, 0, h.y - h.r * 0.1); g.addColorStop(0, AT.rockL); g.addColorStop(1, AT.rockD); ctx.fillStyle = g; ctx.fill('evenodd'); ctx.restore(); ctx.save(); _wdPath(P); ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(24,16,40,0.8)'; ctx.lineWidth = 1.8 * u; ctx.stroke(); if (h.nho && h.t < 80) { ctx.strokeStyle = `rgba(${h.c.map(v => Math.round(v * 200 + 55))},${1 - h.t / 80})`; ctx.lineWidth = 3 * u; ctx.stroke(); } ctx.restore(); ctx.restore(); }   // mép lỗ laze còn nóng
  for (const c of wdCuts) { const th = 40 * u;
    if (c.ny > 0) { ctx.save(); ctx.beginPath(); ctx.rect(-14 * u, -H, W + 28 * u, H * 2 + 14 * u); ctx.clip(); const g = ctx.createLinearGradient(0, c.my - 30 * u, 0, c.my + 70 * u); g.addColorStop(0, AT.rockL); g.addColorStop(1, AT.rockD); ctx.fillStyle = g; ctx.beginPath(); c.D.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); for (let i = c.D.length - 1; i >= 0; i--) ctx.lineTo(c.D[i][0], c.D[i][1] + th * (0.8 + 0.35 * _wdH(c.sd + i * 7))); ctx.closePath(); ctx.fill(); ctx.restore(); }
    ctx.save(); ctx.beginPath(); ctx.rect(-14 * u, -14 * u, W + 28 * u, H + 28 * u); ctx.clip(); ctx.strokeStyle = 'rgba(24,16,40,0.8)'; ctx.lineWidth = 2 * u; ctx.lineJoin = 'round'; ctx.beginPath(); c.D.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.restore();
    if (c.nua == null && c.t < 190) { const a = 1 - _wdK(c.t, 120, 190), PX = 26 * u, x0 = Math.min(c.A[0], c.B[0]) - PX, y0 = Math.min(c.A[1], c.B[1]), w = Math.abs(c.A[0] - c.B[0]) + PX * 2, h = Math.abs(c.A[1] - c.B[1]), T = 46 * u; if (!c.lc) { const q = c.lc = document.createElement('canvas'); q.width = 300; q.height = Math.round(300 * (h + T) / w); const g = q.getContext('2d'), s = 300 / w; g.strokeStyle = '#fff'; g.lineWidth = 7 * u * s; g.beginPath(); g.moveTo((c.A[0] - x0) * s, (c.A[1] - y0 + T) * s); g.lineTo((c.B[0] - x0) * s, (c.B[1] - y0 + T) * s); g.stroke(); }
      _wdSh('CHAY', WD_CHAY_FS, x0 + w / 2, y0 - T + (h + T) / 2, w, h + T, { t: tick / 60, len: 0.27, lat: 0.12, sd: c.sd, al: a, dir: [0, 1], c0: WD_LUCI[0], c1: WD_LUCI[1], c2: WD_LUCI[2] }, c.lc); } }   // mép chém còn cháy
  for (const q of wdEv) { ctx.save(); WD_EV[q.k].under(q); ctx.restore(); }
  if (!_camActive()) _wdSky(); }
function _wdPath(P) { ctx.beginPath(); P.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); }
function _wdDrawOver() { if (!wdEv.length && !wdFx.length) return; const u = _wdU();
  for (const q of wdEv) { ctx.save(); WD_EV[q.k].over(q); ctx.restore(); }
  for (const p of wdFx) { const k = p.t / p.T;
    if (p.k === 'no') _wdNo(p.x, p.y, p.R, k, p.sd, p.C);
    else if (p.k === 'tia') _wdTia(p.x, p.y, p.x1, p.y1, p.w * u, p.c, k);
    else if (p.k === 'da') { const a = 1 - _wdK(p.t, p.T * 0.65, p.T); _fdChunk('floor', p.i, p.x, p.y - p.z, p.s, p.r, a); }
    else if (p.k === 'manh' && _wdOk(WD_IMG.METEOR)) { const n = 9, im = WD_IMG.METEOR, s = p.s;   // thiên thạch vỡ tan thành 9 mảnh
      for (let i = 0; i < n; i++) { const a0 = i / n * 6.2832 + _wdH(p.sd + i) * 0.3, a1 = (i + 1) / n * 6.2832 + _wdH(p.sd + (i + 1) % n) * 0.3, am = (a0 + a1) / 2, go = (1 - Math.pow(1 - k, 2.4)) * (90 + 95 * _wdH(p.sd + i * 5)) * u, z = Math.sin(Math.min(1, k * 1.5) * Math.PI) * (40 + 60 * _wdH(p.sd + i * 7)) * u, r = s * 0.27;
        ctx.save(); ctx.globalAlpha = 1 - _wdK(k, 0.7, 1); ctx.translate(p.x + Math.cos(am) * (r + go), p.y + Math.sin(am) * (r + go) * 0.7 - z); ctx.rotate((_wdH(p.sd + i * 11) - 0.5) * 5 * k); const sc = 1 - 0.35 * k; ctx.scale(sc, sc); ctx.translate(-Math.cos(am) * r, -Math.sin(am) * r); ctx.beginPath(); ctx.moveTo((_wdH(p.sd + 60 + i) - 0.5) * s * 0.1, (_wdH(p.sd + 80 + i) - 0.5) * s * 0.1); ctx.lineTo(Math.cos(a0) * s * 0.56, Math.sin(a0) * s * 0.56); ctx.lineTo(Math.cos(am) * s * 0.6, Math.sin(am) * s * 0.6); ctx.lineTo(Math.cos(a1) * s * 0.56, Math.sin(a1) * s * 0.56); ctx.closePath(); ctx.clip(); ctx.drawImage(im, -s / 2, -s / 2, s, s); ctx.restore(); } } } }

// ───────── KHUNG + DÁNG
function _wdFrame(f) { const B = f._wd, v = Math.floor(tick / _wdT(1 / 12)) % 70; let i = v < 36 ? v : 70 - v;   // mặt lo lắng, tới rồi lui cho liền
  if (B && B.look > 0) i = 36 + Math.min(35, Math.floor((1 - B.look / _wdT(WD.LOOK_S)) * 36)); else if (B && B.lui > 0) i = 36 + Math.min(9, Math.floor(B.lui / _wdT(WD.LUI_S) * 10));   // ngước lên · cúi đầu trở lại
  if (_hardCC(f) && f._wdFi != null) i = f._wdFi; f._wdFi = i; const im = WD_FR[i]; return _wdOk(im) ? im : (_wdOk(WD_FR[0]) ? WD_FR[0] : null); }
function _wdPose(f) { if (_hardCC(f)) return f._wdLast || null; const B = f._wd; if (!B) return null; const s = f.size; let r = [1, 1, 0, 0, 0];
  if (B.look > 0) { const k = 1 - B.look / _wdT(WD.LOOK_S), e = Math.min(1, k * 5) * Math.min(1, (1 - k) * 6); r = [1, 1, Math.sin(tick * 1.9) * s * 0.014 * e, -s * 0.05 * e, 0]; }   // run nhẹ, rướn cổ lên
  return (f._wdLast = r); }
