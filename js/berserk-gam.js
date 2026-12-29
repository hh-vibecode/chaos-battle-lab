// 😾🗡️ BERSERK CAT: CẮM KIẾM + GẦM (anh 29/12/2026: "mỗi 6s, n cắm kiếm xuống, gầm lên 2s, gây st nhẹ, hồi 30hp mỗi s và pull địch lại gần từ từ, giống trong final").
// Dáng = đúng khung gầm trong phim (assets/img/cine/FIN_F3_BK_HOWL.png), chỉ tách thanh kiếm ra để cắm thẳng xuống đất. Tiền tố riêng: BKG_ / _bkg.
// Hình: sàn nứt đỏ toả từ mũi kiếm + gió máu bị HÚT NGƯỢC về phía nó (kéo) + sóng gầm bẻ méo không gian. KHÔNG Math.random: băm theo tick.
const BKG = { CD: 6, DUR: 2, NHIP: 0.5, DOT: 10, HEAL: 15, GIAT: 0.25, G_T: 8, KEO: 19, CAM: 9 };   // giây · mỗi 0.5s: 10 dame + hồi 15 (= 30 máu/s) · GIAT: nhịp choáng + giật (giây) · mỗi cú giật KEO px trong G_T tick (8 cú ≈ 150px) · CAM: tick mũi kiếm chạm đất
const BKG_IMG = [0, 1, 2].map(i => { const m = new Image(); m.src = 'assets/img/berserkcat/BK_HOWL_' + i + '.webp'; m._bkgH = 1.64; return m; });
let bkgFx = [];   // vết nứt còn nguội dần sau khi rút kiếm
const _bkgS = s => Math.round(s * _egTps());
const _bkgOn = f => f.type === 'berserkcat' && !f.dead && !!f._bkg && f._bkg.t > 0;
function _bkgFace(f) { const t = f._bkg.t, i = t < 4 ? 0 : t < BKG.CAM ? 1 : 2, m = BKG_IMG[i]; return m.complete && m.naturalWidth ? m : null; }
function _bkgTip(f) { const L = f._lastSprite, ok = L && BKG_IMG.includes(L.img), h = ok ? L.dh : f.size * 3.28, w = ok ? L.dw : h * 0.815, d = ok ? (L.flip ? -1 : 1) : 1; return { x: f.x + d * w * 0.117, y: Math.min(H - 5, f.y + h * 0.32) }; }   // mũi kiếm trong ảnh: 61.7% ngang, 82% dọc (đáy ảnh chừa trống để chân rơi đúng chỗ chân dáng thường)
function _bkgReset() { bkgFx = []; bkcFx = []; }
function _bkgHut(f, u) {   // (anh 29/12: "địch bị mini stun liên tục lúc hú, để tạo cảm giác giật giật kéo lại") mỗi nhịp gầm = 1 choáng ngắn + 1 cú GIẬT về phía Berserk rồi khựng
  if (!u || u.dead || u.team === f.team || (u.hp !== undefined && u.hp <= 0) || (typeof _sdGone === 'function' && _sdGone(u)) || _bmOn(u)) return;
  const N = _bkgS(BKG.GIAT), p = (f._bkg.t - BKG.CAM) % N; if (u.stun !== undefined) u.stun = Math.max(u.stun || 0, Math.min(N - p + 1, _bkgS(BKG.DUR) + BKG.CAM - f._bkg.t + 1));   // choáng nối nhau, hết tiếng gầm là hết choáng
  if (u.vx === undefined || !_mmCanLaunch(u) || (u.type === 'gigachad' && _gcBig(u))) return;   // con miễn đẩy lùi / đang bị chiêu khác cầm: vẫn choáng nhưng không bị kéo
  u.vx = 0; u.vy = 0; if (p >= BKG.G_T) return; const dx = f.x - u.x, dy = f.y - u.y, d = Math.hypot(dx, dy) || 1, r = u.size || 20, q = 1 - p / BKG.G_T, k = Math.min(BKG.KEO * 2 / (BKG.G_T + 1) * q, Math.max(0, d - f.size - r - 2));   // giật mạnh rồi hãm
  u.x = Math.max(r, Math.min(W - r, u.x + dx / d * k)); u.y = Math.max(r, Math.min(H - r, u.y + dy / d * k)); }
function _bkgStop(f) { const B = f._bkg; if (B.t > BKG.CAM) bkgFx.push({ x: B.tx, y: B.ty, s: f.size, t: 0, T: 40, sd: B.sd, k: Math.min(1, B.t / 24) }); B.t = 0; }
function _bkgTick(f) { if (f.dead) return; const B = f._bkg || (f._bkg = { cd: _bkgS(BKG.CD), t: 0, n: 0, sd: 0 }), choang = f._isHardCC() || (f.stun || 0) > 0;
  if (B.cd > 0) B.cd--;
  if (B.t > 0) { if (choang) { _bkgStop(f); return; } }
  else { if (B.cd > 0 || choang || (f._bkSwingT || 0) > 0 || !fighters.some(o => o.team !== f.team && !o.dead)) return; B.cd = _bkgS(BKG.CD); B.n++; B.sd = B.n * 7.3 + (f.slotIdx || 0) * 3.1; playSample('bk_howl', 1.0, 2.1); }
  B.t++; f.vx = 0; f.vy = 0; const day = H - f.size * 1.27, dinh = f.size * 1.95, mep = f.size * 1.12; if (f.y > day) f.y -= Math.min(2.5, f.y - day); else if (f.y < dinh) f.y += Math.min(4, dinh - f.y); if (f.x < mep) f.x += Math.min(2.5, mep - f.x); else if (f.x > W - mep) f.x -= Math.min(2.5, f.x - W + mep);   // sát mép thì nhích vào: đầu, chân, mũi kiếm luôn nằm TRONG sàn (anh 29/12 "rơi ra khỏi sàn r kìa")
  if (B.t === BKG.CAM) { const q = _bkgTip(f); B.tx = q.x; B.ty = q.y; addShake(8, 12); playSample('bk_clang', 0.7, 0.6); }
  if (B.t < BKG.CAM) return; const q = _bkgTip(f); B.tx = q.x; B.ty = q.y; if ((B.t - BKG.CAM) % _bkgS(BKG.GIAT) === 0) addShake(3.5, 7);
  for (const e of fighters) _bkgHut(f, e); for (const a of _hpSummonArrays()) for (const s of a) _bkgHut(f, s);
  const n = _bkgS(BKG.NHIP); if ((B.t - BKG.CAM) % n === n - 1 && B.h !== B.t) { for (const e of [...fighters]) if (e.team !== f.team && !e.dead && !(typeof _sdGone === 'function' && _sdGone(e))) e.takeDamage(BKG.DOT, f, false, true, null, null, true);
    for (const a of _hpSummonArrays()) for (const s of [...a]) if (s.team !== f.team && !s.dead && s.hp > 0) s.takeDamage(BKG.DOT, f, false, true, null, null, true);
    const h = Math.min(BKG.HEAL, f.maxHp - f.hp); if (h > 0) { f.hp += h; floatTexts.push(_ftFollow({ x: f.x, y: f.y - f.size, text: '+' + Math.round(h), color: '#69f0ae', life: 40, isDmg: true }, f)); } }
  if (B.t >= _bkgS(BKG.DUR) + BKG.CAM) _bkgStop(f); }

// ───────── sàn: nứt đỏ từ mũi kiếm + gió máu chảy ngược về tâm
const BKG_SAN_FS = `uniform float t,mo,k,gio,sd,R; void main(){ vec2 d=vec2(uv.x-.5,.5-uv.y)*2.*R; float r=length(d)+1e-4; vec2 h=d/r;
  float dai=mo*(1.7+1.5*vn(h*2.3+sd)), w=.030*(1.-smoothstep(.1,1.,r/dai))+.004; vec2 q=h*2.6+sd+(vec2(vn(d*2.6+sd),vn(d*2.6+sd+9.))-.5)*.75; float a=abs(vn(q)-.5), b=abs(vn(d*2.2+sd*2.)-.5);
  float net=smoothstep(w*2.2,w*.6,a*r*.9+.0)*step(r,dai), nhanh=smoothstep(w*1.5,w*.4,b)*step(r,dai*.62); float nut=max(net,nhanh*.85)*smoothstep(0.,.12,dai-r); float sang=(smoothstep(.16,0.,a*r)*.55+smoothstep(.14,0.,b)*.30*step(r,dai*.62))*smoothstep(0.,.7,dai-r);
  float dap=.75+.25*sin(t*9.); vec3 lava=mix(vec3(.75,.02,.03),vec3(1.,.55,.28),smoothstep(1.2,.0,r)*.8); vec4 o=vec4(0.); float ga=sang*k*dap*.75; o=vec4(vec3(.80,.03,.05)*ga,ga); vec4 n=vec4(mix(vec3(.07,.01,.02),lava,k*(.55+.45*smoothstep(.5,1.,net))),1.)*nut*max(k,.0); n*=smoothstep(0.,.25,k); o=n+o*(1.-n.a);
  float f1=vn(vec2(h.x*11.+sd,h.y*11.)+vec2(0.,r*.42+t*2.1)), f2=vn(vec2(h.x*27.,h.y*27.+sd)+vec2(r*.5+t*3.4,0.)); float g=smoothstep(.52,.88,f1*.60+f2*.46)*smoothstep(.35,1.1,r)*smoothstep(R,R*.45,r)*gio; vec4 m=vec4(vec3(.72,.03,.07)*g*.55,g*.55); o=m+o*(1.-m.a); gl_FragColor=o; }`;
function _bkgSanVe(x, y, s, sd, mo, k, gio) { const R = 7, T = ctx.getTransform(), S = Math.hypot(T.a, T.b) || 1, w = Math.max(120, Math.min(720, Math.round(s * R * 2 * S * 0.8))), im = VfxGL.shader('bkg_SAN', BKG_SAN_FS, w, w, { t: tick / 60, mo, k, gio, sd: sd % 50, R }); if (!im) return; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); ctx.drawImage(im, x - s * R, y - s * R * 0.9, s * R * 2, s * R * 1.8); ctx.restore(); }
function _bkgFloor() { if (!_slxGL()) return; for (const q of bkgFx) _bkgSanVe(q.x, q.y, q.s, q.sd, q.k, 1 - q.t / q.T, 0); if (battleFreezeTimer <= 0) { for (const q of bkgFx) q.t++; bkgFx = bkgFx.filter(q => q.t < q.T); }
  for (const f of fighters) if (_bkgOn(f) && f._bkg.t >= BKG.CAM) { const a = f._bkg.t - BKG.CAM; _bkgSanVe(f._bkg.tx, f._bkg.ty, f.size, f._bkg.sd, 1 - Math.pow(1 - Math.min(1, a / 16), 3), 1, Math.min(1, a / 18)); } }
// ───────── sóng gầm: không gian bị bẻ méo từng nhịp CO VÀO phía nó + ngả đỏ máu ở rìa (đúng tông cảnh gầm trong phim)
const BKG_GAM_FS = `uniform sampler2D src; uniform vec2 c; uniform float asp,t,k,u; void main(){ vec2 p=vec2(uv.x,1.-uv.y), d=(p-c)*vec2(1.,asp)/u; float r=length(d)+1e-4; vec2 h=d/r; float s=sin(r*3.6+t*6.2832), g=pow(max(0.,s),3.)*smoothstep(.5,1.4,r)*smoothstep(8.5,1.5,r)*k; vec2 o=h*g*.13*u; o.y/=asp; vec2 q=p+o; vec4 a=texture2D(src,vec2(q.x,1.-q.y)); float L=dot(a.rgb,vec3(.3,.59,.11)); float e=smoothstep(2.,8.,r)*.34*k; vec3 m=mix(vec3(.16,.01,.02),vec3(1.,.42,.36),L); gl_FragColor=vec4(mix(a.rgb,m,e)+vec3(.10,.0,.0)*g,1.); }`;
function _bkgDrawOver() { if (!_slxGL()) return; for (const f of fighters) { if (!_bkgOn(f) || f._bkg.t < BKG.CAM) continue; const a = f._bkg.t - BKG.CAM, D = _bkgS(BKG.DUR), k = Math.min(1, a / 10) * Math.min(1, Math.max(0, D - a) / 12), T = ctx.getTransform(), S = Math.hypot(T.a, T.b) || 1, cv = ctx.canvas, q = T.transformPoint(new DOMPoint(f.x, f.y - f.size * 0.5)); if (k > 0.01) _slxFull('bkg_GAM', BKG_GAM_FS, { c: [q.x / cv.width, q.y / cv.height], t: a / _bkgS(BKG.GIAT), k, u: f.size * S / cv.width }, 1080); } }

// ═════════ 🩸 NHÁT CHÉM HẮC HUYẾT (anh 29/12: "vfx kiếm chém cũng làm lại cho đẹp hơn, hắc huyết hơn") — tiền tố _bkc
// Lưỡi liềm máu ĐEN đặc, mép ngoài cháy đỏ, sớ chạy theo chiều vung, vung xong thì rách ra thành giọt. Trúng địch: phụt máu đen theo hướng chém.
const BKC = { TAN: 15, MAU: 26 };   // tick lưỡi liềm tan sau khi vung xong · tick vệt máu phụt
let bkcFx = [], bkcSeq = 0;
const _bkcDau = f => { const d = f._bkDir || 1; return { x: f.x + d * f.size * 0.1, y: f.y - f.size * 0.1, L: f.size * 2 * (1 + 2 * _bkStacks(f) / 100), a0: (f._bkAim || 0) - d * 2.4, d }; };
function _bkcMo(f) { bkcFx.push(Object.assign({ k: 'chem', f, t: 0, T: BKC.TAN, e: 0, sd: (++bkcSeq * 5.17) % 40 }, _bkcDau(f))); }
function _bkcTrung(f, u) { bkcFx.push({ k: 'mau', x: u.x, y: u.y, a: Math.atan2(u.y - f.y, u.x - f.x), s: (u.size || 24) * (1.9 + 0.8 * _bkLost(f)), t: 0, T: BKC.MAU, sd: (++bkcSeq * 3.71) % 40 }); }
// toạ độ cực quanh tay cầm: s = quãng đã quét (0 = đầu nhát, head = lưỡi kiếm)
const BKC_CHEM_FS = `uniform float a0,dir,head,tan_,sd,R; void main(){ vec2 d=vec2(uv.x-.5,.5-uv.y)*2.*R; float r=length(d)+1e-4, s=mod(dir*(atan(d.y,d.x)-a0)+.35,6.2832)-.35; vec4 o=vec4(0.); float rel=clamp(s/max(head,.05),0.,1.), n1=vn(vec2(r*26.+sd,s*2.2-tan_*1.5)), n2=vn(vec2(r*9.+sd*2.,s*5.)), n3=vn(d*9.+sd);
  float ro=1.03+.03*sin(s*2.+sd)-tan_*.02, day=.62*pow(rel,1.15)*(1.-tan_*.45)*smoothstep(0.,.5,head), x=(ro-r)/max(day,.001); float trong=step(0.,s)*step(s,head);
  float rach=smoothstep(.0,.10,x)*0.+1.; float mep=1.-smoothstep(.45+.50*n1,.62+.55*n1,x); float an=smoothstep(tan_*1.25-.18,tan_*1.25+.06,n2*.55+n3*.25+rel*.30-.02); float than=trong*step(0.,x)*mep*an*rach*smoothstep(0.,.10,rel);
  vec3 den=mix(vec3(.030,.0,.012),vec3(.30,.0,.03),smoothstep(.45,.95,n1)*.75+smoothstep(.55,1.05,x)*.55); float vien=smoothstep(.13,.0,x)*step(0.,x), nong=smoothstep(.045,.0,x)*step(0.,x); vec3 c=mix(den,vec3(.86,.03,.05),vien); c=mix(c,vec3(1.,.80,.72),nong*pow(rel,2.)*(1.-tan_)); float dau=smoothstep(.22,0.,head-s)*(1.-tan_); c=mix(c,vec3(.95,.10,.09),dau*smoothstep(.35,.9,n1)*.8);
  o=vec4(c,1.)*than*.97; float qs=trong*smoothstep(.20,0.,abs(r-ro))*rel*rel*(1.-tan_)*.42; o+=vec4(vec3(.75,.02,.05)*qs,qs)*(1.-o.a);
  vec2 g=vec2(s*7.,(r-tan_*.22)*9.+sd), id=floor(g), fr=fract(g)-.5; float h=h21(id+sd), rr=(.12+.30*h21(id+7.))*(1.-tan_*.6); float giot=smoothstep(rr,rr*.55,length((fr-vec2(h-.5,h21(id+3.)-.5)*.5)*vec2(1.,1.25)))*step(.66,h)*trong*smoothstep(1.0,1.06,r)*smoothstep(1.36,1.12,r)*smoothstep(.25,.6,rel)*smoothstep(1.,.75,tan_); vec4 gi=vec4(mix(vec3(.05,0.,.015),vec3(.62,.01,.04),h21(id+11.)*.8),1.)*giot; o=gi+o*(1.-gi.a); gl_FragColor=o; }`;
const BKC_MAU_FS = `uniform float e,sd,a; void main(){ vec2 d=vec2(uv.x-.5,.5-uv.y)*2.; d=mat2(cos(a),-sin(a),sin(a),cos(a))*d; float r=length(d)+1e-4; vec2 h=d/r; float E=1.-pow(1.-e,3.), huong=smoothstep(-.35,1.,h.x), g=vn(h*3.2+sd)*.55+vn(h*9.+sd)*.45, R=E*(.16+.80*huong*smoothstep(.25,.80,g)); float an=smoothstep(.35,1.,e), lo=vn(d*8.+sd)*.6+vn(d*19.+sd)*.4;
  float than=smoothstep(R,R-.05,r)*smoothstep(an*1.1-.12,an*1.1+.05,lo+.05)*smoothstep(-.02,.10,r-E*.30*huong*an); float vien=smoothstep(R-.10,R-.01,r); vec3 c=mix(vec3(.035,.0,.012),vec3(.66,.015,.04),vien*.9+smoothstep(.55,.8,lo)*.35); vec4 o=vec4(c,1.)*than*.96;
  float dep=1.-E*.72; vec2 q=vec2(atan(h.y,h.x)*4.5,(r-E*.75)*8.+sd), id=floor(q), f=fract(q)-.5; float z=h21(id+sd), rr=(.16+.28*h21(id+5.))*(1.-e*.7); float gi=smoothstep(rr,rr*.5,length(f*vec2(1.3,.8)))*step(.52,z)*step(.05,h.x)*smoothstep(.12,.30,r)*smoothstep(1.,.86,r)*smoothstep(.25,.0,abs(r-E*.72)-.12); vec4 go=vec4(mix(vec3(.05,0.,.015),vec3(.70,.02,.05),h21(id+9.)),1.)*gi; o=go+o*(1.-go.a); gl_FragColor=o; }`;
function _bkcVe(ten, fs, x, y, r, U, tran) { const T = ctx.getTransform(), S = Math.hypot(T.a, T.b) || 1, w = Math.max(96, Math.min(tran, Math.round(r * 2 * S))), im = VfxGL.shader(ten, fs, w, w, U); if (im) ctx.drawImage(im, x - r, y - r, r * 2, r * 2); }
function _bkcDraw() { if (!_slxGL()) { bkcFx = []; return; } const chay = battleFreezeTimer <= 0;
  for (const q of bkcFx) { if (q.k === 'mau') { _bkcVe('bkc_MAU', BKC_MAU_FS, q.x, q.y, q.s, { e: Math.min(1, (q.t + 2) / q.T), sd: q.sd, a: q.a }, 420); if (chay) q.t++; continue; }
    const f = q.f, vung = !f.dead && (f._bkSwingT || 0) > 0 && q.t === 0; if (vung) { Object.assign(q, _bkcDau(f)); const pr = 1 - f._bkSwingT / BK_SWING_T; q.e = 1 - Math.pow(1 - pr, 3); } else if (chay) q.t++;
    if (q.e > 0.02) _bkcVe('bkc_CHEM', BKC_CHEM_FS, q.x, q.y, q.L * 1.4, { a0: q.a0, dir: q.d, head: 3.2 * q.e, tan_: Math.min(1, q.t / q.T), sd: q.sd, R: 1.4 }, 720); }
  bkcFx = bkcFx.filter(q => q.t < q.T); }
// bóng kiếm máu đen kéo theo sau lưỡi (3 nấc) cho nhát vung có sức nặng
let BKC_BONG = null; function _bkcBong(px, py, a0, a1, e, L, d) { const m = BK_SWORD_IMG; if (!m.complete || !m.naturalWidth) return; if (!BKC_BONG) { const c = BKC_BONG = document.createElement('canvas'); c.width = m.naturalWidth; c.height = m.naturalHeight; const g = c.getContext('2d'); g.drawImage(m, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#2a0009'; g.fillRect(0, 0, c.width, c.height); }
  const w = L / BK_SWORD_LEN_W, h = w * m.naturalHeight / m.naturalWidth; for (let i = 3; i >= 1; i--) { const E = e - i * 0.07; if (E <= 0) continue; ctx.save(); ctx.globalAlpha *= 0.42 - i * 0.1; ctx.translate(px, py); ctx.rotate(a0 + (a1 - a0) * E); if (d < 0) ctx.scale(1, -1); ctx.rotate(-BK_SWORD_ANG); ctx.drawImage(BKC_BONG, -BK_SWORD_GRIP.x * w, -BK_SWORD_GRIP.y * h, w, h); ctx.restore(); } }
