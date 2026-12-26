// 🕷️ ===== SPIDER CAT — VFX TƠ NHỆN (anh 26/12, thay sét tím kiểu Savitar) — khối SW_* / _sw* =====
//   1) Giăng tơ: mỗi lần đập tường để lại 1 sợi nối từ chỗ đập trước, 2 sợi kề nhau tự đan tơ ngang ở góc → càng về cuối sân càng thành mạng nhện. Lúc đang chạy luôn kéo theo 1 sợi tơ sống.
//   2) Va trúng ai: cả mạng rung lan từ chỗ va ra, người bị va dính 1 mảng tơ.
//   3) Tốc độ: thân kéo nhoè thành vệt đen liền theo đường chạy (shader), rất nhanh thì không khí trước mặt bị bẻ cong.
//   4) DÍNH TƠ (anh 26/12): địch chạm sợi nào thì sợi đó bám vào người, bị kéo căng theo tới khi bứt ra bật lại; còn bám = chậm 15% (SLOW).
//   5) KÉN TƠ (anh 26/12): cứ 10 lần bị Spider Cat va trúng → bị cuộn trong kén tơ, đứng im 1s (khống chế cứng: _swKen trong _hardCC). 10 hạt dưới chân địch = đếm số lần.
// Không dùng Math.random (không xáo seed). Nạp TRƯỚC game → mọi thứ của game chỉ gọi BÊN TRONG hàm.
const SW = { MAX: 14, GAP: 80, MIN_T: 8, OUT: 24, PAT_T: 75, SLOW: 0.85, IN: 0.45, KEO: 24, KEN_N: 10, KEN_S: 1, NO: 16 };   // số sợi tối đa · 2 điểm bám cách nhau tối thiểu (đơn vị sân) · số bước tối thiểu giữa 2 sợi · tan sợi cũ · mảng tơ trên người · dính tơ: còn 85% tốc · chạm sợi trong khoảng (lần cỡ thân) · kéo căng thêm bao xa thì bứt (đơn vị sân) · đủ mấy đòn thì bị bọc kén · bọc mấy giây · kén nổ tung mấy bước
const _swU = () => W / 480;
const _swN = n => { const v = Math.sin(n * 91.7 + 47.3) * 24634.6345; return v - Math.floor(v); };
function _swS(f) { return f._sw || (f._sw = { a: [f.x, 0], S: [], pats: [], T: [], n: 0, last: -99 }); }   // a = điểm bám gần nhất (vào trận: thả tơ từ mép trên xuống)

// gọi từ chỗ đập tường (sau khi đã kẹp vị trí vào sân)
function _swWall(f) { const B = _swS(f), u = _swU(), D = [f.x, W - f.x, f.y, H - f.y], i = D.indexOf(Math.min(...D)), p = [i === 0 ? 0 : i === 1 ? W : Math.max(0, Math.min(W, f.x)), i === 2 ? 0 : i === 3 ? H : Math.max(0, Math.min(H, f.y))];
  if (tick - B.last < SW.MIN_T || Math.hypot(p[0] - B.a[0], p[1] - B.a[1]) < SW.GAP * u) return;
  B.S.push({ a: B.a, b: p, t: tick, at: tick, amp: 7 * u, sd: B.n++ }); B.a = p; B.last = tick;
  const live = B.S.filter(s => s.out == null); if (live.length > SW.MAX) live[0].out = tick; B.S = B.S.filter(s => s.out == null || tick - s.out < SW.OUT); }
// va trúng 1 người: mạng rung lan ra từ chỗ va + dính mảng tơ
function _swHit(f, o) { const B = _swS(f), u = _swU(); for (const s of B.S) { const mx = (s.a[0] + s.b[0]) / 2, my = (s.a[1] + s.b[1]) / 2; s.at = tick + Math.round(Math.hypot(mx - o.x, my - o.y) / (34 * u)); s.amp = 10 * u; }
  const a = Math.atan2(f.y - o.y, f.x - o.x), q = B.pats.find(p => p.o === o); if (q) { q.fresh = tick - q.t > SW.PAT_T * 0.6; if (q.fresh) q.t0 = tick; q.t = tick; } else B.pats.push({ o, t: tick, t0: tick, a, sd: B.n });
  if (o._swKen) return; o._swN = Math.min(SW.KEN_N, (o._swN || 0) + 1); o._swNt = tick; if (o._swN >= SW.KEN_N && !_ccImmune(o) && !(o.hp <= 0)) _swKenOn(f, o); }   // đang trong kén thì không đếm (không khoá chồng)
function _swKenOn(f, o) { const K = { o, x: o.x, y: o.y, t: tick, T: Math.round(_egTps() * SW.KEN_S), sd: _swS(f).n }; o._swKen = K; o._swN = 0; (_swS(f).kens || (f._sw.kens = [])).push(K); playSample('sw_thwip', 0.6, 1);
  K.tie = [[0, o.y - W * 0.12], [W, o.y - W * 0.16], [o.x - W * 0.14, 0], [o.x + W * 0.17, 0]].map(([x, y]) => [Math.max(0, Math.min(W, x)), Math.max(0, Math.min(H, y))]); }   // 4 sợi căng ra mép sân giữ kén
function _swKenTick() { for (const f of fighters) { const L = f._sw && f._sw.kens; if (!L || !L.length) continue; f._sw.kens = L.filter(K => { const o = K.o; if (K.end) return tick - K.end < SW.NO; if (o.dead || o.hp <= 0 || f.dead || tick - K.t >= K.T || _ccImmune(o)) { K.end = tick; if (o._swKen === K) o._swKen = null; return !(o.dead || o.hp <= 0); }
    o._swKen = null; const khac = _hardCC(o); o._swKen = K; if (khac) { K.x = o.x; K.y = o.y; } else { o.x = K.x; o.y = K.y; }   // đang bị chiêu khác bê thì để chiêu đó cầm vị trí, kén đi theo
    o.vx = o.vy = 0; if (o.stun !== undefined) o.stun = Math.max(o.stun || 0, 3); return true; }); } }

// 🕸️ DÍNH TƠ: mỗi bước xét mọi địch (cả quân triệu hồi) với từng sợi đã giăng. s.k = những người đang bị sợi này bám {o, q = chỗ bám trên sợi}
function _swWorldTick() { _swKenTick(); for (const f of fighters) { if (f.type !== 'spidercat' || f.dead || !f._sw) continue; const u = _swU(), foes = fighters.filter(o => o.team !== f.team && !o.dead && o.hp > 0); const nF = foes.length; foes.push(..._summonFoes(f.team));
    for (const s of f._sw.S) { const dx = s.b[0] - s.a[0], dy = s.b[1] - s.a[1], LL = dx * dx + dy * dy || 1, K = []; if (s.out == null && tick - s.t > 6) foes.forEach(o => { if (_ccImmune(o)) return; const R = (o.size || 20) * SW.IN; let k = (s.k || []).find(k => k.o === o);
        if (k && Math.hypot(o.x - s.a[0] - dx * k.q, o.y - s.a[1] - dy * k.q) > R + SW.KEO * u) { k = null; s.at = tick; s.amp = 9 * u; }   // căng quá → bứt ra, sợi bật rung
        const q = Math.max(0, Math.min(1, ((o.x - s.a[0]) * dx + (o.y - s.a[1]) * dy) / LL)), near = Math.hypot(o.x - s.a[0] - dx * q, o.y - s.a[1] - dy * q) < R; if (!k && near) k = { o, q }; if (k) { K.push(k); o._swStuck = tick; } }); s.k = K; }
    foes.forEach((o, i) => { if (i >= nF && o._swStuck === tick) { o.x -= (o.vx || 0) * (1 - SW.SLOW); o.y -= (o.vy || 0) * (1 - SW.SLOW); } }); } }   // quân triệu hồi: trả lại 15% quãng đi (meme chính chậm qua _swSlowMul trong moveLogic)
const _swSlowMul = o => o._swStuck != null && tick - o._swStuck <= 1 ? SW.SLOW : 1;

// điểm trên sợi (q 0→1), có rung + bị người dính tơ kéo căng thành chữ V
function _swP(s, q) { const dx = s.b[0] - s.a[0], dy = s.b[1] - s.a[1], L = Math.hypot(dx, dy) || 1, g = Math.max(0, tick - s.at), e = Math.exp(-g / 20), v = tick < s.at ? 0 : s.amp * e * (Math.sin(g * 0.95) * Math.sin(Math.PI * q) + 0.45 * Math.sin(g * 1.7 + 1) * Math.sin(2 * Math.PI * q));
  let px = 0, py = 0; for (const k of s.k || []) { const h = q < k.q ? q / (k.q || 1) : (1 - q) / (1 - k.q || 1), X = (k.o.x - s.a[0] - dx * k.q) * h, Y = (k.o.y - s.a[1] - dy * k.q) * h; if (X * X + Y * Y > px * px + py * py) { px = X; py = Y; } }
  return [s.a[0] + dx * q - dy / L * v + px, s.a[1] + dy * q + dx / L * v + py]; }
function _swStroke(P, w, a) { const u = _swU(); for (const [dy, lw, col] of [[2.2 * u, w * 1.25, `rgba(14,6,32,${0.34 * a})`], [0, w, `rgba(243,239,255,${a})`]]) { ctx.beginPath(); P.forEach(([x, y], i) => i ? ctx.lineTo(x, y + dy) : ctx.moveTo(x, y + dy)); ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.stroke(); } }
// 🕸️ cả mạng (lớp MẶT SÀN, dưới nhân vật)
function _swDrawWeb(f, B) { const u = _swU(), n = B.S.length; ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  B.S.forEach((s, i) => { const al = (s.out != null ? 1 - (tick - s.out) / SW.OUT : 1) * (0.5 + 0.3 * (i + 1) / n), hot = tick < s.at ? 0 : Math.exp(-(tick - s.at) / 16); s.al = Math.max(0, al); const Q = (s.k || []).map(k => k.q); for (let k = 0; k <= 14; k++) Q.push(k / 14); const P = Q.sort((a, b) => a - b).map(q => _swP(s, q)), dinh = s.k && s.k.length ? 0.35 : 0; _swStroke(P, (1.5 + 0.7 * hot + dinh) * u, Math.min(1, s.al + 0.3 * hot + dinh));
    for (const [x, y] of [s.a, s.b]) { const c = x < 1 ? 0 : x > W - 1 ? Math.PI : y < 1 ? Math.PI / 2 : -Math.PI / 2; for (const k of [-1.42, -1.1, 1.1, 1.42]) { const r = (6 + 9 * _swN(s.sd * 7 + k * 5 + x)) * u; _swStroke([[x + Math.cos(c) * 4 * u, y + Math.sin(c) * 4 * u], [x + Math.cos(c + k) * r, y + Math.sin(c + k) * r]], 1.1 * u, s.al * 0.75); } } });
  // tơ ngang đan ở góc 2 sợi kề nhau
  for (let i = 1; i < n; i++) { const p = B.S[i - 1], s = B.S[i], g = tick - s.t; if (p.b !== s.a || g < 4) continue; const V = s.a, l1 = Math.hypot(p.a[0] - V[0], p.a[1] - V[1]), l2 = Math.hypot(s.b[0] - V[0], s.b[1] - V[1]), c = ((p.a[0] - V[0]) * (s.b[0] - V[0]) + (p.a[1] - V[1]) * (s.b[1] - V[1])) / (l1 * l2 || 1); if (c > 0.985 || c < -0.8) continue;
    const al = Math.min(p.al, s.al); [24, 46, 71, 100].forEach((d, j) => { const r = d * u, k = Math.min(1, (g - 4 - j * 4) / 8); if (k <= 0 || r > Math.min(l1, l2) * 0.62) return; const A = _swP(p, 1 - r / l1), Z = _swP(s, r / l2), mx = (A[0] + Z[0]) / 2, my = (A[1] + Z[1]) / 2, C = [mx + (V[0] - mx) * 0.3, my + (V[1] - my) * 0.3], P = []; for (let q = 0; q <= 8; q++) { const t = q / 8 * k, m = 1 - t; P.push([m * m * A[0] + 2 * m * t * C[0] + t * t * Z[0], m * m * A[1] + 2 * m * t * C[1] + t * t * Z[1]]); } _swStroke(P, 1.15 * u, al * 0.72); }); }
  ctx.restore(); }

// ───────── VỆT TỐC ĐỘ: shader khoảng cách tới đường vừa chạy → 1 dải đen liền, đầu rộng bằng thân, đuôi xé thành sợi
const SW_SEG = 12;
const SW_VET = `uniform vec2 res; uniform float k,hw,t,al,n; ${Array.from({ length: SW_SEG }, (_, i) => `uniform vec4 s${i};`).join('')} float D,Uu,Lt;
  void sg(vec2 p,vec4 s,float i){ vec2 q=s.zw-s.xy; float L=dot(q,q), h=L<.001?0.:clamp(dot(p-s.xy,q)/L,0.,1.); vec2 v=p-s.xy-q*h; float u=(i+h)/n, w=hw*mix(1.,.34,pow(u,.8)), d=length(v)/w; if(d<D){ D=d; Uu=u; Lt=(q.x*v.y-q.y*v.x)/(sqrt(L)+.001)/w; } }
  void main(){ vec2 p=vec2(uv.x,1.-uv.y)*res/k; D=99.; Uu=1.; Lt=0.; ${Array.from({ length: SW_SEG }, (_, i) => `if(n>${i}.5) sg(p,s${i},${i}.);`).join(' ')}
    float soi=vn(vec2(Lt*5.5+3.,Uu*2.2-t*2.))*.65+vn(vec2(Lt*13.,Uu*4.-t*3.))*.35, xe=smoothstep(.12,.95,Uu); float a=(1.-smoothstep(.72,1.,D))*smoothstep(xe*.86-.1,xe*.86+.12,soi+.1)*pow(1.-Uu,.5);
    float mep=smoothstep(.55,.95,D)*(1.-Uu); vec3 c=mix(vec3(.025,.01,.05),vec3(.34,.2,.62),mep*.55+.22*xe*soi); a*=al; gl_FragColor=vec4(c*a,a); }`;
function _swDrawVet(f, B, r) { const k0 = Math.max(0, Math.min(1, (r - 0.85) / 1.4)), T = B.T; if (k0 <= 0 || T.length < 3) return; const N = Math.min(SW_SEG, T.length - 1, Math.round(5 + 7 * k0)), P = []; for (let i = 0; i <= N; i++) P.push(T[T.length - 1 - i]);
  let len = 0; for (let i = 1; i < P.length; i++) len += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (len < f.size * 0.5) return;
  const hw = f.size * 0.74, m = hw + 4, x0 = Math.min(...P.map(p => p[0])) - m, y0 = Math.min(...P.map(p => p[1])) - m, w = Math.max(...P.map(p => p[0])) + m - x0, h = Math.max(...P.map(p => p[1])) + m - y0, M = ctx.getTransform(), k = Math.min(Math.hypot(M.a, M.b) || 1, 1100 / Math.max(w, h));
  if (typeof VfxGL === 'undefined' || !VfxGL.shader || !VfxGL.init()) return; const U = { res: [Math.round(w * k), Math.round(h * k)], k, hw, t: tick / 60, al: 0.55 + 0.42 * k0, n: N }; for (let i = 0; i < SW_SEG; i++) { const a = P[Math.min(i, N - 1)], b = P[Math.min(i + 1, N)]; U['s' + i] = [a[0] - x0, a[1] - y0, b[0] - x0, b[1] - y0]; }
  const im = VfxGL.shader('sw_VET', SW_VET, U.res[0], U.res[1], U); if (im) ctx.drawImage(im, x0, y0, w, h); }

// ───────── KHÔNG KHÍ BỊ BẺ CONG trước mặt khi rất nhanh: chụp vùng quanh người → ép méo theo hình mũi cung → dán lại
const SW_GIO = `uniform sampler2D src; uniform vec2 res,c,dir; uniform float R,k,t; void main(){ vec2 px=vec2(uv.x,1.-uv.y)*res, v=px-c; float L=length(v)/R+1e-4; vec2 n=v/(L*R); float ca=dot(n,dir), ro=.60+.20*(1.-ca), g=(L-ro)/.085, vo=exp(-g*g)*smoothstep(.05,.8,ca)*k;
    float hau=smoothstep(-.2,-.9,ca)*smoothstep(1.,.35,L)*k; vec2 d=n*vo*R*.13+vec2(-dir.y,dir.x)*sin(dot(v,dir)/R*22.+t*30.)*hau*R*.022; vec2 q=(px-d)/res, h=n*vo*.8/res; vec3 col=vec3(texture2D(src,vec2(q.x+h.x,1.-q.y-h.y)).r,texture2D(src,vec2(q.x,1.-q.y)).g,texture2D(src,vec2(q.x-h.x,1.-q.y+h.y)).b);
    col+=vec3(.80,.76,1.)*exp(-pow((L-ro-.03)/.028,2.))*smoothstep(.2,.95,ca)*k*.30; float a=smoothstep(1.,.86,L); gl_FragColor=vec4(col*a,a); }`;
let SW_CV = null;
function _swDrawGio(f, r) { const k = Math.max(0, Math.min(1, (r - 1.8) / 0.9)), sp = Math.hypot(f.vx || 0, f.vy || 0); if (k <= 0 || sp < 1 || typeof VfxGL === 'undefined' || !VfxGL.shader || !VfxGL.init()) return; const cv = ctx.canvas, T = ctx.getTransform(), sc = Math.hypot(T.a, T.b) || 1, p = T.transformPoint(new DOMPoint(f.x, f.y)), R = Math.round(f.size * 2.1 * sc), x0 = Math.max(0, Math.round(p.x - R)), y0 = Math.max(0, Math.round(p.y - R)), w = Math.min(cv.width, Math.round(p.x + R)) - x0, h = Math.min(cv.height, Math.round(p.y + R)) - y0; if (w < 8 || h < 8) return;
  const c = SW_CV || (SW_CV = document.createElement('canvas')); c.width = w; c.height = h; c.getContext('2d').drawImage(cv, x0, y0, w, h, 0, 0, w, h);
  const im = VfxGL.shader('sw_GIO', SW_GIO, w, h, { res: [w, h], c: [p.x - x0, p.y - y0], dir: [f.vx / sp, f.vy / sp], R, k, t: tick / 60 }, c); if (!im) return; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(im, x0, y0); ctx.restore(); }

// ───────── KÉN TƠ: thân kén 2 tông phủ từ cổ xuống (chừa mặt), sợi cuộn quấn dần từ chân lên trong 0.2s, 4 sợi căng ra mép sân; hết giờ thì bung thành mảnh tơ
function _swKenPath(cx, cy, rx, ry) { ctx.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, w = 1 + 0.022 * Math.sin(a * 9) + 0.014 * Math.sin(a * 17 + 1), s = Math.sin(a), x = cx + Math.cos(a) * rx * w * (s < 0 ? 1 - 0.34 * s * s : 1 - 0.2 * s * s * s), y = cy + s * ry * w; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.closePath(); }
function _swDrawKens() { for (const f of _swCats()) for (const K of f._sw && f._sw.kens || []) { const o = K.o, u = _swU(), s = o.size || 20, cx = K.end ? K.x : o.x, cy = (K.end ? K.y : o.y) + s * 0.5, rx = s * 0.96, ry = s * 0.9, g = tick - K.t, k = Math.min(1, g / 12); ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const N = 11, day = i => { const q = (i + 0.5) / N, y = cy + ry * (1 - 2 * q), n = i % 2 ? 1 : -1, h = Math.sqrt(Math.max(0.05, 1 - (1 - 2 * q) ** 2)) * rx * 1.02, d = ry * (0.16 + 0.16 * _swN(i + K.sd)); return [cx - h, y - n * d * 0.8, cx, y + d * 0.75, cx + h, y + n * d * 0.8]; };
    if (K.end) { const e = (tick - K.end) / SW.NO; for (let i = 0; i < N * 2; i++) { const D = day(i % N), l = i < N, a = Math.atan2(D[1] - cy, (l ? D[0] : D[4]) - cx) + (_swN(i * 3) - 0.5) * 0.7, r = s * (0.5 + 1.5 * (1 - (1 - e) ** 3)) * (0.7 + 0.5 * _swN(i * 7)), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r + 14 * u * e * e, L = s * 0.34 * (1 - e * 0.6), b = a + 0.9 * (_swN(i * 5) - 0.5); _swStroke([[x, y], [x + Math.cos(b) * L * 0.5, y + Math.sin(b) * L * 0.5 + 3 * u], [x + Math.cos(b + 0.7) * L, y + Math.sin(b + 0.7) * L]], 2.4 * u, 1 - e); } ctx.restore(); continue; }
    K.tie.forEach(([x, y], i) => { const q = Math.min(1, g / 6), ax = cx + (x < cx ? -1 : 1) * rx * 0.72, ay = cy - ry * (0.3 + 0.12 * i); _swStroke([[x, y], [x + (ax - x) * q, y + (ay - y) * q]], 2 * u, 0.95); });
    ctx.save(); ctx.beginPath(); ctx.rect(cx - rx * 1.4, cy + ry * 1.15 - ry * 2.4 * k, rx * 2.8, ry * 2.4); ctx.clip();   // quấn dần từ chân lên
    _swKenPath(cx, cy, rx, ry); ctx.lineWidth = 5 * u; ctx.strokeStyle = '#1b1033'; ctx.stroke(); ctx.fillStyle = '#efeafc'; ctx.fill(); ctx.clip();
    ctx.fillStyle = '#c3b8e2'; ctx.beginPath(); ctx.ellipse(cx + rx * 0.62, cy + ry * 0.35, rx * 0.8, ry * 1.25, 0.25, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < N; i++) { const D = day(i); for (const [dy, w, c] of [[3.2 * u, 7.5 * u, '#8f82ba'], [0, 6 * u, i % 3 ? '#fbf9ff' : '#e2daf6']]) { ctx.beginPath(); ctx.moveTo(D[0], D[1] + dy); ctx.quadraticCurveTo(D[2], D[3] + dy, D[4], D[5] + dy); ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke(); } }
    ctx.restore(); ctx.restore(); } }
// 🔘 10 hạt tơ dưới chân địch: mỗi lần bị va sáng 1 hạt, đủ 10 là bị bọc kén
function _swDrawHat() { if (typeof koWinner !== 'undefined' && koWinner) return; const u = _swU(); for (const o of fighters) { if (o.dead || !(o._swN > 0 || o._swKen)) continue; const N = SW.KEN_N, n = o._swKen ? N * (1 - (tick - o._swKen.t) / o._swKen.T) : o._swN, gap = 9.2 * u, y = _footY2(o) + 6 * u;
    for (let i = 0; i < N; i++) { const lit = i < n, pop = !o._swKen && i === o._swN - 1 ? Math.max(0, 1 - (tick - o._swNt) / 10) : 0, r = (3.1 + 1.8 * pop) * u, x = o.x + (i - (N - 1) / 2) * gap; ctx.beginPath(); ctx.arc(x, y, r + 1.3 * u, 0, Math.PI * 2); ctx.fillStyle = '#150b2b'; ctx.fill(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = lit ? '#fbf9ff' : '#4d4273'; ctx.fill(); } } }

// ───────── GỌI TỪ VÒNG VẼ
const _swCats = () => fighters.filter(f => f.type === 'spidercat' && !f.dead);
function _swDrawFloor() { for (const f of _swCats()) _swDrawWeb(f, _swS(f)); }   // lớp mặt sàn: sàn vỡ thì tơ mất theo
function _swDrawUnder() { for (const f of _swCats()) { const B = _swS(f), u = _swU(), r = _spRatio(f), T = B.T, l = T[T.length - 1]; if (!l || l[2] !== tick) { if (l && Math.hypot(l[0] - f.x, l[1] - f.y) > 200 * u) T.length = 0; T.push([f.x, f.y, tick]); if (T.length > SW_SEG + 2) T.shift(); }
    const s = { a: B.a, b: [f.x, f.y], at: B.last, amp: 9 * u }, P = []; for (let k = 0; k <= 14; k++) P.push(_swP(s, k / 14)); ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; _swStroke(P, 1.8 * u, 0.9); ctx.restore();   // tơ sống nối từ chỗ bám gần nhất tới người
    _swDrawVet(f, B, r); _swDrawGio(f, r); } }
// 🕸️ mảng tơ dính trên người bị va (trên nhân vật)
function _swDrawOver() { _swDrawKens(); _swDrawHat(); for (const f of _swCats()) { const B = f._sw; if (!B) continue; B.pats = B.pats.filter(p => tick - p.t < SW.PAT_T && !p.o._swKen && !p.o.dead && !(p.o.hp <= 0)); for (const p of B.pats) { const o = p.o, u = _swU(), s = o.size || 20, g = tick - p.t0, k = 1 - Math.pow(1 - Math.min(1, g / 7), 3), al = Math.min(1, (SW.PAT_T - (tick - p.t)) / 22), R = s * 0.92 * k, cx = o.x + Math.cos(p.a) * s * 0.3, cy = o.y + Math.sin(p.a) * s * 0.3, N = 8;
      const A = Array.from({ length: N }, (_, i) => [p.a + (i + 0.35 * (_swN(p.sd * 5 + i) - 0.5)) / N * Math.PI * 2, R * (0.72 + 0.4 * _swN(p.sd * 11 + i))]), at = (i, q) => [cx + Math.cos(A[i % N][0]) * A[i % N][1] * q, cy + Math.sin(A[i % N][0]) * A[i % N][1] * q]; ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const path = () => { ctx.beginPath(); for (let i = 0; i < N; i++) { ctx.moveTo(cx, cy); ctx.lineTo(...at(i, 1)); } for (const q of [0.3, 0.56, 0.82]) for (let i = 0; i < N; i++) { const a = at(i, q), b = at(i + 1, q), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; ctx.moveTo(...a); ctx.quadraticCurveTo(mx + (cx - mx) * 0.28, my + (cy - my) * 0.28, ...b); } };
      path(); ctx.lineWidth = 3.3 * u; ctx.strokeStyle = `rgba(28,16,52,${0.5 * al})`; ctx.stroke(); path(); ctx.lineWidth = 1.5 * u; ctx.strokeStyle = `rgba(250,248,255,${0.95 * al})`; ctx.stroke(); ctx.restore(); } } }
