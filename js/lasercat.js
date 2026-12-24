// 🔴 ===== LASER CAT (anh 24/12) — khối LZ_* / _lz* =====
// Meme: gif mèo tuxedo béo đứng 2 chân, mắt rực đỏ rồi bắn 2 tia (tenor 26030753 "fat cat laser eyes / cyclops").
// Chiêu theo OMEGA BEAM của Darkseid (Apokolips, DC): 2 tia đỏ từ MẮT, bẻ góc ZIGZAG giữa không trung rồi cùng đâm vào địch.
//   • Nạp 2s → bắn. Không bị đánh thì cứ 2s 1 loạt, bắn mãi.
//   • BỊ ĐỊCH ĐÁNH (đòn thật, không tính cháy / độc) → mắt tắt, nạp lại từ đầu 2s. Loạt đã bắn ra thì vẫn bay tiếp.
//   • Không có đòn nào khác.
// Đồng hồ = bước logic (_egTps() / giây). Logic KHÔNG đọc gì từ phần vẽ, phần vẽ không dùng Math.random.
// Nạp TRƯỚC game.js → mọi thứ của game chỉ gọi BÊN TRONG hàm.
const LZ = { CHARGE_S: 2, DMG: 200, FLY_S: 0.3, GAP_S: 0.1, HOLD_S: 0.16, FADE_S: 0.2, LV: 10, VIS: 1.0, DY: 0.2,   // DY = hạ hình xuống (× size) cho thanh máu không đè lên mắt · DMG = mỗi tia (1 loạt 2 tia) · GAP = tia 2 tới sau tia 1
  EYE: [[0.424, 0.138], [0.571, 0.143]], EYE_R: 0.027 };   // tâm 2 mắt + bán kính mắt, theo tỉ lệ ảnh LZ_IDLE
const LZ_IMG = { idle: new Image() };
LZ_IMG.idle._noMask = true; LZ_IMG.idle.onload = () => { const im = LZ_IMG.idle; im._crop = { sx: 0, sy: 0, sw: im.naturalWidth, sh: im.naturalHeight }; }; LZ_IMG.idle.src = 'assets/img/lasercat/LZ_IDLE.webp';
let lzBeams = [];   // loạt tia đang bay: { f, e, tia:[{pts, hit}], t }
let lzHits = [];    // đốm nóng chảy chỗ tia chạm
let LZ_FR = null;   // khung mắt sáng dần (dựng 1 lần)

const _lzT = s => Math.round(s * _egTps());
const _lzU = () => W / 480;
const _lzR = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };   // số giả ngẫu nhiên theo số thứ tự (không xáo seed)
function _lzS(f) { return f._lz || (f._lz = { rem: _lzT(LZ.CHARGE_S), n: 0, shot: 0, off: 0, ang: 0, au: null }); }
function _lzOk(o, f) { return o && o.team !== f.team && !o.dead && o.hp > 0 && !(typeof _sdGone === 'function' && _sdGone(o)); }
function _lzTarget(f) { let e = null, bd = 1e9; const L = [...fighters.filter(o => _lzOk(o, f)), ...(typeof _summonFoes === 'function' ? _summonFoes(f.team).filter(o => _lzOk(o, f)) : [])];
  for (const o of L) { const d = Math.hypot(o.x - f.x, o.y - f.y); if (d < bd) { bd = d; e = o; } } return e; }
function _lzStopCharge(B) { if (B.au) { try { B.au.pause(); } catch (e) {} B.au = null; } }

// ───────── TICK (gọi trong _updateCore, chạy cả lúc choáng → tự kiểm khống chế)
function _lzTick(f) { const B = _lzS(f);
  if (f.dead) { _lzStopCharge(B); return; }
  { const u = _lzU(), y0 = f.size + 27 * u, y1 = H - f.size - 24 * u; if (f.y < y0) { f.y = y0; f.vy = Math.abs(f.vy || 0); } else if (f.y > y1) { f.y = y1; f.vy = -Math.abs(f.vy || 0); } }   // thân cao: chừa chỗ trên đầu cho thanh máu (mắt luôn thấy) + chân không thò ra ngoài sân
  if ((f._introLock || 0) > 0) return;
  const cc = (typeof _hardCC === 'function' && _hardCC(f)) || (f.stun || 0) > 0 || (typeof battleFreezeTimer !== 'undefined' && battleFreezeTimer > 0);
  if (cc) return;   // bị khống chế: ngừng nạp, hết thì nạp tiếp (đòn gây ra khống chế đã tự bắt nạp lại từ đầu)
  if (B.shot > 0) B.shot--; if (B.off > 0) B.off--;
  const e = _lzTarget(f), ko = typeof koWinner !== 'undefined' && koWinner;
  if (e) { B.ang = Math.atan2(e.y - f.y, e.x - f.x); }
  if (!e || ko) { _lzStopCharge(B); return; }
  if (--B.rem === _lzT(1)) B.au = playSample('lz_charge', 0.5);   // tiếng nạp dâng lên trong giây cuối
  if (B.rem <= 0) _lzFire(f, B, e); }

// 💢 bị địch đánh trúng (gọi từ takeDamage) → nạp lại từ đầu
function _lzHurt(f) { const B = _lzS(f); B.off = 14; _lzStopCharge(B); B.rem = _lzT(LZ.CHARGE_S); }

function _lzFire(f, B, e) { B.rem = _lzT(LZ.CHARGE_S); B.shot = _lzT(LZ.FLY_S + LZ.GAP_S + LZ.HOLD_S); B.au = null; f._lastFacingLeft = e.x < f.x; const n = B.n++;
  lzBeams.push({ f, e, t: 0, seed: n * 7 + f.team * 3 + 1, tia: [-1, 1].map(s => ({ s, hit: false, pts: _lzPath(f, e, s, n) })) });
  playSample('lz_beam', 0.75); }

// ⚡ đường gãy khúc: các khớp nằm lệch 2 bên đường thẳng tới địch, 2 tia soi gương nhau → bẻ góc gắt kiểu Omega Beam. Khớp cuối = địch (bám theo)
function _lzPath(f, e, s, n) { const u = _lzU(), x0 = f.x, y0 = f.y - f.size * 0.6, dx = e.x - x0, dy = e.y - y0, d = Math.max(90 * u, Math.hypot(dx, dy)), a = Math.atan2(dy, dx), c = Math.cos(a), q = Math.sin(a);
  const m = 10 * u, K = d < 190 * u ? [[0.22, 0.7], [0.55, -0.9], [0.92, 0.7]] : [[0.20, 0.55], [0.34, -0.75], [0.56, 0.95], [0.66, -0.6], [0.90, 0.75]],   /* địch ở sát: ít khớp hơn cho khỏi rối */ A = Math.min(100 * u, Math.max(58 * u, d * 0.34)), P = [];
  K.forEach(([k, v], i) => { const al = d * (k + (_lzR(n * 5 + i) - 0.5) * 0.08), la = s * v * A * (0.8 + 0.4 * _lzR(n * 9 + i * 3 + 2));
    P.push([Math.max(m, Math.min(W - m, x0 + c * al - q * la)), Math.max(m, Math.min(H - m, y0 + q * al + c * la))]); });
  return P; }

// ───────── THẾ GIỚI (mỗi bước, sau _bounceFighters)
function _lzWorldTick() {
  for (let i = lzBeams.length - 1; i >= 0; i--) { const b = lzBeams[i]; b.t++;
    if (b.e && !b.e.dead) { b.ex = b.e.x; b.ey = b.e.y; }
    b.tia.forEach((r, j) => { if (r.hit || b.t < _lzT(LZ.FLY_S + j * LZ.GAP_S)) return; r.hit = true; const e = b.e;
      if (!_lzOk(e, b.f) || b.f.dead) return;
      if (fighters.includes(e)) e.takeDamage(LZ.DMG, b.f); else if (typeof _summonTakeDamage === 'function') _summonTakeDamage(e, LZ.DMG, b.f);
      lzHits.push({ e, dx: r.s * (e.size || 20) * 0.22, dy: -(e.size || 20) * 0.12 * j, t: 0, T: _lzT(0.35), sd: b.seed + j });
      playSample('hit_mid', 0.5, 0.2); addShake(3, 6); });
    if (b.t >= _lzT(LZ.FLY_S + LZ.GAP_S + LZ.HOLD_S + LZ.FADE_S)) lzBeams.splice(i, 1); }
  for (let i = lzHits.length - 1; i >= 0; i--) if (++lzHits[i].t >= lzHits[i].T) lzHits.splice(i, 1); }
function _lzReset() { lzBeams = []; lzHits = []; }

// ───────── KHUNG + DÁNG
// mắt sáng dần: mức 0 = ảnh gốc, mức cao = 2 mắt rực đỏ lõi trắng (như gif)
function _lzFrames() { if (LZ_FR) return LZ_FR; const im = LZ_IMG.idle, w = im.naturalWidth, h = im.naturalHeight, L = [im];
  for (let i = 1; i <= LZ.LV; i++) { const k = i / LZ.LV, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
    g.globalCompositeOperation = 'source-atop';   // ánh đỏ chỉ hắt lên lông mèo, không tràn ra ngoài thân
    for (const [ex, ey] of LZ.EYE) { const x = ex * w, y = ey * h, r = LZ.EYE_R * w; const spot = (R, st) => { const G = g.createRadialGradient(x, y, 0, x, y, R); for (const [p, col] of st) G.addColorStop(p, col); g.fillStyle = G; g.fillRect(x - R, y - R, R * 2, R * 2); };
      spot(r * (2.2 + 3.6 * k), [[0, `rgba(255,20,60,${0.75 * k})`], [0.4, `rgba(230,10,50,${0.4 * k})`], [1, 'rgba(200,0,40,0)']]);
      spot(r * (0.9 + 0.9 * k), [[0, `rgba(255,${Math.round(40 + 215 * k * k)},${Math.round(60 + 185 * k * k)},${Math.min(1, 0.3 + k)})`], [0.55, `rgba(255,${Math.round(30 + 190 * k * k)},${Math.round(60 + 160 * k * k)},${Math.min(1, 0.2 + k)})`], [1, 'rgba(255,20,70,0)']]); }
    c._noMask = true; c._crop = { sx: 0, sy: 0, sw: w, sh: h }; c.naturalWidth = w; c.naturalHeight = h; c.complete = true; L.push(c); }
  return (LZ_FR = L); }
function _lzLevel(f) { const B = f._lz; if (!B) return 0; if (B.shot > 0) return 1; if (B.off > 0) return 0; const k = 1 - B.rem / _lzT(LZ.CHARGE_S); return Math.max(0, Math.min(1, k)) * 0.85; }
function _lzFrame(f) { return _lzFrames()[Math.round(_lzLevel(f) * LZ.LV)]; }
// [scaleX, scaleY, offX, offY, rotation] — nạp: gồng người lại · bắn: giật lùi rồi chúi về phía địch · bị đánh: rụt người
function _lzPose(f) { if (typeof _hardCC === 'function' && _hardCC(f)) return f._lzLast || null; return (f._lzLast = _lzPose1(f)); }
function _lzPose1(f) { const p = _lzPose0(f) || [1, 1, 0, 0, 0]; return [p[0], p[1], p[2], p[3] + f.size * LZ.DY, p[4]]; }
function _lzPose0(f) { const B = f._lz; if (!B) return null; const s = f.size, c = Math.cos(B.ang), q = Math.sin(B.ang);
  if (B.shot > 0) { const T = _lzT(LZ.FLY_S + LZ.GAP_S + LZ.HOLD_S), k = 1 - B.shot / T, back = k < 0.18 ? k / 0.18 : Math.max(0, 1 - (k - 0.18) / 0.45);
    return [1 + 0.05 * back, 1 - 0.05 * back, -c * s * 0.14 * back, -q * s * 0.08 * back, c * 0.13 * Math.min(1, k * 6) * Math.min(1, B.shot / 8)]; }
  if (B.off > 0) { const k = Math.sin(B.off / 14 * Math.PI); return [1 + 0.05 * k, 1 - 0.06 * k, 0, 0, 0]; }
  const k = Math.max(0, 1 - B.rem / _lzT(0.5)); return k > 0 ? [1 + 0.04 * k, 1 - 0.05 * k, 0, 0, -c * 0.05 * k] : null; }

// ───────── VẼ TIA — shader: khoảng cách tới đường gãy khúc → lõi trắng, viền đỏ hồng, quầng; nhiễu làm tia rung lách tách
const LZ_FS = `uniform vec2 res; uniform float k,t,al; uniform vec2 a0,a1,a2,a3,a4,a5,a6,b0,b1,b2,b3,b4,b5,b6; uniform float na,nb;
  float sg(vec2 p,vec2 a,vec2 b){ vec2 q=b-a; float L=dot(q,q); if(L<.0001) return length(p-a); return length(p-a-q*clamp(dot(p-a,q)/L,0.,1.)); }
  void main(){ vec2 p=vec2(uv.x,1.-uv.y)*res/k;
    vec2 j=vec2(vn(p*.16+vec2(t*21.,3.))-.5,vn(p*.16+vec2(7.,-t*19.))-.5)*4.2+vec2(vn(p*.5+t*33.)-.5,vn(p*.5+vec2(9.,t*29.))-.5)*1.8;
    vec2 q=p+j; float d=1e4;
    if(na>.5) d=min(d,sg(q,a0,a1)); if(na>1.5) d=min(d,sg(q,a1,a2)); if(na>2.5) d=min(d,sg(q,a2,a3)); if(na>3.5) d=min(d,sg(q,a3,a4)); if(na>4.5) d=min(d,sg(q,a4,a5)); if(na>5.5) d=min(d,sg(q,a5,a6));
    if(nb>.5) d=min(d,sg(q,b0,b1)); if(nb>1.5) d=min(d,sg(q,b1,b2)); if(nb>2.5) d=min(d,sg(q,b2,b3)); if(nb>3.5) d=min(d,sg(q,b3,b4)); if(nb>4.5) d=min(d,sg(q,b4,b5)); if(nb>5.5) d=min(d,sg(q,b5,b6));
    float w=2.1*(.85+.3*vn(p*.12-t*9.))*al;
    float core=1.-smoothstep(w*.55,w*1.05,d), rim=1.-smoothstep(w*1.2,w*2.3,d), glow=exp(-d/(5.5*al+.01))*.62;
    vec3 c=mix(vec3(.93,.03,.2),vec3(1.,.16,.36),rim); c=mix(c,vec3(1.,.95,.96),core);
    float a=clamp(max(max(core,rim*.96),glow),0.,1.)*min(1.,al*1.6); gl_FragColor=vec4(c*a,a); }`;
const LZ_HOT = `uniform float k,sd; void main(){ vec2 p=(uv-.5)*2.; float r=length(p), n=fbm(p*2.6+sd*3.1), R=mix(.25,.62,1.-pow(1.-k,3.))*(.75+.5*n);
    float body=1.-smoothstep(R*.55,R,r), hot=(1.-smoothstep(0.,R*.75,r))*(1.-k); vec3 c=mix(vec3(.85,.02,.12),vec3(1.,.3,.3),body); c=mix(c,vec3(1.,.95,.9),hot);
    float a=max(body*.9,exp(-r*4.)*.6)*(1.-smoothstep(.35,1.,k))*(1.-smoothstep(.8,1.,r)); gl_FragColor=vec4(c*a,a); }`;
function _lzEyes(f) { const S = f._lastSprite; if (S && S.xf) { const I = ctx.getTransform().inverse(); return LZ.EYE.map(([x, y]) => { const p = I.transformPoint(S.xf.transformPoint(new DOMPoint((x - 0.5) * S.dw, (y - 0.5) * S.dh))); return [p.x, p.y]; }); }
  return [[f.x - f.size * 0.15, f.y - f.size * 0.6], [f.x + f.size * 0.15, f.y - f.size * 0.6]]; }
// cắt đường gãy: giữ đoạn [từ, tới] theo tỉ lệ chiều dài
function _lzCut(P, a, b) { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const T = L[L.length - 1] || 1, A = a * T, B = b * T, o = [];
  const at = s => { for (let i = 1; i < P.length; i++) if (s <= L[i] || i === P.length - 1) { const k = Math.min(1, (s - L[i - 1]) / ((L[i] - L[i - 1]) || 1)); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * k, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * k]; } };
  o.push(at(A)); for (let i = 0; i < P.length; i++) if (L[i] > A && L[i] < B) o.push(P[i]); o.push(at(B)); return o; }
function _lzDrawBeam(b) { if (!b.f || b.ex === undefined) return; const ey = _lzEyes(b.f), s = b.e.size || 20, fd = _lzT(LZ.FLY_S), end = _lzT(LZ.FLY_S + LZ.GAP_S + LZ.HOLD_S), fk = Math.max(0, (b.t - end) / _lzT(LZ.FADE_S));
  const left = ey[0][0] <= ey[1][0] ? 0 : 1, vert = Math.abs(b.ey - b.f.y) > Math.abs(b.ex - b.f.x), up = b.ey < b.f.y;
  const R = b.tia.map((r, j) => { let id = j; if (vert) { const wantLeft = up ? r.s < 0 : r.s > 0; id = wantLeft ? left : 1 - left; }   // tia lệch bên nào thì xuất phát từ mắt bên đó, khỏi bắt chéo trước mặt
    return _lzCut([ey[id], ...r.pts, [b.ex + r.s * s * 0.22, b.ey - s * 0.12 * j]], fk > 0 ? fk * fk : 0, Math.min(1, (b.t - j * _lzT(LZ.GAP_S)) / fd)); }).map((P, j) => (b.t - j * _lzT(LZ.GAP_S)) <= 0 ? null : P);
  const all = R.filter(Boolean).flat(); if (!all.length) return; const pad = 26; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of all) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } x0 -= pad; y0 -= pad; x1 += pad; y1 += pad;
  const al = 1 - fk * 0.75, T = ctx.getTransform(), sc = Math.hypot(T.a, T.b) || 1, w = x1 - x0, h = y1 - y0, k = Math.min(sc, 1500 / Math.max(w, h));
  if (typeof VfxGL !== 'undefined' && VfxGL.shader && VfxGL.init()) { const U = { res: [Math.round(w * k), Math.round(h * k)], k, t: b.seed * 1.7 + Math.floor(b.t / 2) * 0.05, al, na: 0, nb: 0 };
    ['a', 'b'].forEach((n, j) => { const P = R[j]; for (let i = 0; i < 7; i++) { const p = P ? P[Math.min(i, P.length - 1)] : [x0, y0]; U[n + i] = [p[0] - x0, p[1] - y0]; } U['n' + n] = P ? Math.min(6, P.length - 1) : 0; });
    const im = VfxGL.shader('lz_BEAM', LZ_FS, U.res[0], U.res[1], U); if (im) { ctx.drawImage(im, x0, y0, w, h); return; } }
  ctx.save(); ctx.lineJoin = 'miter'; for (const [lw, col] of [[7, 'rgba(238,10,55,0.55)'], [4.4, '#ff2a5c'], [1.9, '#fff2f4']]) { ctx.lineWidth = lw * al; ctx.strokeStyle = col; for (const P of R) if (P) { ctx.beginPath(); P.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); } } ctx.restore(); }
function _lzDrawOver() { if (!lzBeams.length && !lzHits.length) return;
  for (const b of lzBeams) _lzDrawBeam(b);
  if (typeof VfxGL === 'undefined' || !VfxGL.shader || !VfxGL.init()) return; const T = ctx.getTransform(), sc = Math.hypot(T.a, T.b) || 1;
  for (const q of lzHits) { const z = (q.e.size || 20) * 1.5, n = Math.max(48, Math.min(512, Math.round(z * sc))), im = VfxGL.shader('lz_HOT', LZ_HOT, n, n, { k: q.t / q.T, sd: q.sd % 13 }); if (im) ctx.drawImage(im, q.e.x + q.dx - z / 2, q.e.y + q.dy - z / 2, z, z); } }
