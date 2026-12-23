// 🐺🎞️ ===== UNCHILL GUY — CHAOS VẼ TỪNG KHUNG (khối UQ_* / _uk*) — anh 23/12: "làm png, m làm cho t nhiều khung ra là được, mỗi chuỗi ít nhất 20 frame", "24fps là đẹp" =====
// CHỈ LÀ PHẦN HÌNH (không đổi dame / nhịp / đường đi). THAY bộ khớp ghép mảnh (bị chê "lộn xộn"). Mỗi chuỗi = 1 tấm 6x4 = 24 khung vẽ liền cả con, GPT vẽ từ ảnh mẫu, cắt bằng tools/x/khung-tu-tam.py.
// rình (thở, lặp) · chạy (2 sải, lặp) · vồ (2 nhát: chém xuống rồi chém ngang) · hú · gầm · trúng đòn. Mặt quay phải, chân ở y 0.95 của ô.
const UQ = { ON: true, W: 960, H: 700, SS: 1.25, GY: 598, X: 470, O: 512, K: 0.98, FPS: 24, FOOT: 0.95, BZ: 1.43 };   // K: 1 điểm ảnh của ô = bao nhiêu điểm trên khung 960x700 · FPS: 24 hình / giây
const UQ_IMG = {}, UQ_KEYS = ['RINH', 'CHAY', 'VO', 'HU', 'GAM', 'TRUNG', 'BIEN'];
function _uqLoad() { for (const k of UQ_KEYS) if (!UQ_IMG[k]) { const im = new Image(); im._noMask = true; im.src = 'assets/img/unchillguy/UC_Q_' + k + '.webp'; UQ_IMG[k] = im; } }   // nạp lúc Unchill Guy vào trận (6 tấm ~4 MB, không bắt ai cũng phải tải)
let _uqRd = false; const _ukReady = () => { if (_uqRd) return true; _uqLoad(); for (const k of UQ_KEYS) if (!_ucOk(UQ_IMG[k])) return false; return (_uqRd = true); };
function _ukOn(f) { const B = f._uc; if (UQ.ON && B) _uqLoad(); return !!(UQ.ON && B && B.form && (B.ph === 'chaos' || B.ph === 'roar' || B.ph === 'bien') && !_ucWon(f) && _ukReady()); }
// đỉnh đầu từng khung (điểm ảnh trong ô 512, công cụ in ra) → thanh máu luôn nằm trên đầu
const UQ_TOP = {
  BIEN: [118, 117, 141, 172, 210, 255, 233, 203, 188, 176, 161, 140, 113, 113, 133, 163, 187, 207, 152, 113, 103, 101, 104, 102],
  RINH: [110, 108, 110, 108, 106, 106, 104, 99, 102, 102, 99, 101, 101, 101, 109, 108, 108, 109, 109, 108, 109, 109, 111, 108],
  CHAY: [120, 114, 112, 112, 105, 109, 115, 117, 118, 119, 119, 120, 109, 109, 109, 110, 108, 108, 108, 109, 109, 116, 117, 117],
  VO: [113, 119, 110, 119, 120, 114, 108, 113, 113, 112, 109, 102, 93, 96, 105, 107, 108, 120, 121, 121, 123, 120, 120, 121],
  HU: [114, 121, 132, 145, 134, 106, 102, 93, 88, 87, 82, 78, 77, 79, 80, 81, 82, 85, 87, 112, 118, 124, 125, 125],
  GAM: [152, 147, 142, 139, 130, 124, 122, 121, 122, 122, 122, 122, 122, 122, 122, 121, 122, 120, 123, 123, 124, 124, 124, 123],
  TRUNG: [115, 116, 119, 122, 114, 104, 106, 93, 91, 92, 97, 107, 108, 120, 127, 137, 147, 151, 130, 120, 121, 120, 120, 120] };
// VỒ: 20 khung có việc của tấm VO (bỏ 4 khung đứng cuối), mỗi nhát 10 khung = 0.42s ≈ đúng nhịp đánh 0.45s. Nhát 1 chạm ở vị trí 3, nhát 2 ở vị trí 13.
const UQ_SEQ = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20], UQ_HIT = 3, UQ_HALF = 10;
const _uqMod = (a, n) => ((a % n) + n) % n;
const _uqNew = f => ({ k: 'RINH', i: 0, tk: null, px: f.x, py: f.y, run: 0, sw: 999, sn: f._uc.sn || 0, side: 0, top: null, cv: null, last: '' });
const _ukS = f => f._uc.crig || (f._uc.crig = _uqNew(f));

// chọn chuỗi + khung cho 1 nhịp game
function _uqStep(f, B, R, hurt) { const vx = f.x - R.px, vy = f.y - R.py, sp = Math.hypot(vx, vy) / _ucU(); R.px = f.x; R.py = f.y; R.run += ((sp > 0.7 ? 1 : 0) - R.run) * 0.18;
  const set = (k, i) => { if (R.k !== k) { R.k = k; R.i = i; } }, M = _ucM(B), fpt = UQ.FPS / _egTps(), adv = (q = 1) => { R.i += fpt * q * M; }, A = B.act;
  // biến hình (tấm BIEN vẽ người → quái, thân cao hơn khung chaos 1.43 lần vì dạng áo rách vẽ to hơn): 0.8s = khung 0–18 (gập người, mực lan, nén xuống) → nổ: khung 19–23 bật lên → gầm tiếp bằng tấm GAM. R.z = hệ số phóng, hạ dần về 1 đúng lúc thân vọt to
  if (B.ph === 'bien') { R.k = 'BIEN'; R.z = UQ.BZ; R.i = Math.min(18.9, B.t / _ucT(UC.BIEN_S) * 19); return; }
  if (B.ph === 'roar') { const g = Math.min(1, B.t / _ucT(UC.GROW_S)), c = 1 - g; R.z = 1 + (UQ.BZ - 1) * c * c; if (R.k === 'BIEN') { R.i = Math.max(19, R.i) + fpt; if (R.i >= 24) { R.k = 'GAM'; R.i = 10; } } else { set('GAM', 10); adv(); if (R.i > 20) R.i = 20; } return; }
  R.z = 1;
  if (A && A.k === 'howl') { R.sn = B.sn; R.sw = 999; if (A.ph === 'cut') return; if (A.ph === 'back') { set('RINH', 0); R.k = 'RINH'; adv(); return; } if (R.k !== 'HU' || A.t <= 1 && A.ph === 'howl' && R.i > 4) { R.k = 'HU'; R.i = 1; } adv(); if (R.i > 19) R.i = 19; return; }
  // VỒ: có nhát mới → nhát đó đang ở đúng khung chạm; giữa 2 nhát chạy tiếp theo đồng hồ, tự kịp lấy đà cho nhát sau
  if (B.sn !== R.sn && B.ph === 'chaos') { R.sn = B.sn; R.side ^= 1; R.sw = 0; } else R.sw += M;
  const crash = A && A.k === 'crash', T = _ucT(UC.HIT_S);
  if (crash && A.ph === 'rush') { R.k = 'VO'; R.i = 14; R.sn = B.sn; R.sw = 999; return; }                       // lao: vuốt vươn thẳng tới trước
  const sw = R.side ? 0 : UQ_HALF;                                                                 // nhát vừa rồi là nhát nào
  if (crash && A.ph !== 'wind') { const n = Math.min(2, Math.floor(R.sw * fpt * 1.2)); R.k = 'VO'; R.i = UQ_SEQ[_uqMod(sw + UQ_HIT + n, 20)]; return; }   // dồn dập 5 nhịp / cú: chỉ còn khung chạm + quét
  if (crash) { R.k = 'VO'; R.i = UQ_SEQ[_uqMod(sw + UQ_HALF + Math.min(2, Math.floor(R.sw * 0.25)), 20)]; return; }                                          // nén người trước cú kết
  const e = !hurt && B.ph === 'chaos' && B.hit > 0 ? _ucTarget(f) : null, near = e && Math.hypot(e.x - f.x, e.y - f.y) - _ucReach(f, e) < MELEE_REACH * 1.6;
  if (!hurt && (R.sw < T * 0.7 || (near && B.hit <= T * 0.6))) { const q = near ? UQ_HALF * (1 - B.hit / T) : R.sw * UQ_HALF / T; if (near || q < 6.5) { R.k = 'VO'; R.i = UQ_SEQ[_uqMod(sw + UQ_HIT + Math.floor(Math.min(q, UQ_HALF - 0.01)), 20)]; return; } }
  if (hurt) { if (R.k !== 'TRUNG' || R.i > 22) { R.k = 'TRUNG'; R.i = 1; } else adv(1 / M); return; }
  if (R.k === 'TRUNG' && R.i < 22) { adv(R.i < 9 ? 1.6 : 2.4); return; }                           // hết choáng: gượng dậy nốt cho liền, không nhảy dáng
  if (R.k === 'GAM' && R.i < 22) { adv(1.4); return; }
  if (R.run > 0.5) { set('CHAY', 0); adv(Math.max(0.85, Math.min(1.5, sp / 2.6 / M))); R.i = _uqMod(R.i, 24); return; }
  set('RINH', 0); adv(); R.i = _uqMod(R.i, 24); }

const _uqCell = (g, k, i, z = 1) => { const n = Math.max(0, Math.min(23, Math.floor(i))), O = UQ.O, w = O * UQ.K * z; g.drawImage(UQ_IMG[k], (n % 6) * O, Math.floor(n / 6) * O, O, O, UQ.X - w / 2, UQ.GY - w * UQ.FOOT, w, w); };
// 🌊 VFX BẰNG SHADER (anh 23/12 "m cứ làm kiểu bị vẽ anime, trong khi t cần vfx chuẩn", "hú thì tạo sóng âm và rung xung quanh") → không gai mực, không nét vẽ. 4 món: sóng âm · vệt vuốt · vết cắt · chớp chấn động. Màu riêng: đỏ thẫm, lõi trắng nóng.
const UQ_FS = {
  // sóng áp suất: ép méo khung hình thật (sàn, địch) theo từng vành, mặt sóng bắt sáng như kính + mọi thứ rung bần bật. cone 1 = toả theo hướng miệng, 0 = toả tròn
  SONG: `uniform sampler2D src; uniform vec2 res,c; uniform float R,t,T,dir,cone,amp,rung,buoc,toc; uniform vec4 b0,b1,b2; float hop(vec2 p,vec4 b){ vec2 d=abs(p-b.xy)-b.zw; return smoothstep(0.,R*.045,length(max(d,0.))+min(max(d.x,d.y),0.)); } void main(){ vec2 px=vec2(uv.x,1.-uv.y)*res, v=px-c; float L=length(v)/R+1e-4; vec2 n=v/(L*R);
    float ca=dot(n,vec2(cos(dir),sin(dir))), huong=mix(1.,mix(.05,1.,smoothstep(-.15,.85,ca)),cone);
    float dau=t*toc, duoi=max(0.,t-T)*toc, env=smoothstep(dau,dau-.16,L)*smoothstep(duoi-.04,duoi+.2,L)*pow(clamp(1.-L,0.,1.),.8)*smoothstep(.02,.12,L)*huong*hop(px,b0)*hop(px,b1)*mix(.25,1.,hop(px,b2));
    float ph=(L-t*toc)/buoc*6.2832, s=sin(ph), nen=s*abs(s), doc=cos(ph);
    vec2 d=n*nen*amp*env; float r=rung*env; d+=vec2(sin(px.y*.11+t*151.),cos(px.x*.13+t*173.))*r*.5+(vec2(vn(px*.05+t*61.),vn(px*.05+40.-t*53.))-.5)*r*1.6;
    vec2 q=(px-d)/res, ch=n*env*amp*.22/res; vec3 col=vec3(texture2D(src,vec2(q.x+ch.x,1.-q.y-ch.y)).r,texture2D(src,vec2(q.x,1.-q.y)).g,texture2D(src,vec2(q.x-ch.x,1.-q.y+ch.y)).b);
    float sang=pow(max(0.,doc),3.)*env, toi=pow(max(0.,-doc),2.)*env; col=col*(1.-toi*.42)+vec3(1.,.93,.95)*sang*.34; float mep=exp(-pow((L-dau+.07)/.035,2.))*huong*(1.-L)*step(L,1.); col+=vec3(1.,.25,.3)*mep*.35;
    float a=smoothstep(1.,.9,L); gl_FragColor=vec4(col*a,a); }`,
  // vệt vuốt: 3 cung nhoè chuyển động, đuôi tan mềm, đầu nóng trắng
  VUOT: `uniform float hd,tl,k; void main(){ vec2 p=(vec2(uv.x,1.-uv.y)-.5)*2.; p.y*=1.06; float r=length(p), a=atan(p.y,p.x); float u=clamp((a-tl)/max(.05,hd-tl),0.,1.), o=smoothstep(tl,tl+.25,a)*smoothstep(hd+.03,hd-.03,a); vec3 col=vec3(0.); float al=0.;
    for(int i=0;i<3;i++){ float f=float(i), ri=.90-f*.155+.015*sin(a*3.+f), w=(.016+.034*u)*(f==1.?1.25:1.), d=r-ri; w*=d<0.?1.9:.8; float g=exp(-d*d/(w*w)), lo=exp(-d*d/(w*w*.09)), so=.55+.45*vn(vec2(d*90.+f*7.,a*2.5)); float m=pow(u,1.4)*o; col+=vec3(.95,.07,.13)*g*m*so+vec3(1.,.82,.8)*lo*pow(u,2.2)*o; al=max(al,max(g*m*so*.9,lo*pow(u,2.2)*o)); }
    float man=smoothstep(.45,.72,r)*smoothstep(.95,.86,r)*pow(u,3.)*o*.22; col+=vec3(.8,.05,.1)*man; al=max(al,man); al=clamp(al*k,0.,1.); gl_FragColor=vec4(min(col*k,vec3(al)),al); }`,
  // vết cắt trên người địch: 3 đường sáng xé qua rồi khép
  CAT: `uniform float hd,tl,k; void main(){ vec2 p=(vec2(uv.x,1.-uv.y)-.5)*2.; vec3 col=vec3(0.); float al=0.; for(int i=0;i<3;i++){ float f=float(i)-1., L=f==0.?.92:.74, y=(p.y+f*.05)/L*.5+.5, x=p.x-f*.34-.13*(1.-pow(y*2.-1.,2.))+.06; float o=smoothstep(tl-.02,tl+.12,y)*smoothstep(hd+.02,hd-.1,y)*step(0.,y)*step(y,1.), w=.052*sin(3.1416*clamp(y,0.,1.))+.002; float g=exp(-x*x/(w*w*3.2)), lo=exp(-x*x/(w*w*.22)); col+=vec3(.93,.05,.12)*g*o+vec3(1.,.9,.88)*lo*o; al=max(al,max(g*.85,lo)*o); }
    al=clamp(al*k,0.,1.); gl_FragColor=vec4(min(col*k,vec3(al)),al); }`,
  // 🩸 SÁT KHÍ: viền đỏ ôm sát người + khói đỏ mảnh bốc lên, đập theo nhịp tim. src = bóng người làm mờ, k = độ đậm (tăng theo số lần gây dame)
  KHI: `uniform sampler2D src; uniform float t,k; void main(){ vec2 P=vec2(uv.x*1.37,uv.y); float d0=texture2D(src,uv).a, a=smoothstep(.02,.75,d0)*.8, nong=smoothstep(.25,.8,d0);
    float cao=.05+.17*k, tho=fbm(vec2(P.x*13.,P.y*4.5-t*1.9)), min_=fbm(vec2(P.x*27.+tho*2.,P.y*9.-t*3.1)); for(int i=1;i<9;i++){ float h=float(i)/8.; vec2 o=vec2((fbm(vec2(P.x*4.+h*1.3,P.y*4.-t*1.1))-.5)*.11*h,-cao*h); float v=smoothstep(.2,.9,texture2D(src,uv+o).a);
      float soi=smoothstep(.34+.3*h,.62+.3*h,tho*.62+min_*.38+.10); a=max(a,v*soi*pow(1.-h,1.25)*.95); }
    a*=k*(.92+.08*sin(t*8.8)); vec3 col=mix(vec3(.60,.0,.04),vec3(.98,.05,.09),clamp(nong+a*.5,0.,1.)); a=clamp(a,0.,1.); gl_FragColor=vec4(col*a,a); }`,
  // 🌀 HÚT: sàn quanh chân bị kéo vào tâm + gợn co lại, tối và ngả đỏ dần
  HUT: `uniform sampler2D src; uniform vec2 res,c; uniform float R,t,k; void main(){ vec2 px=vec2(uv.x,1.-uv.y)*res, v=px-c; float L=length(v)/R+1e-4; vec2 n=v/(L*R); float e=smoothstep(1.,.2,L)*k, g=sin((L*13.+t*13.));
    float xo=e*.35; vec2 d=n*R*(.10*e*L+.011*g*e)+vec2(-n.y,n.x)*R*xo*.10*L; vec2 q=(px+d)/res; vec3 col=texture2D(src,vec2(q.x,1.-q.y)).rgb; col=col*(1.-.55*e)+vec3(.34,0.,.03)*e*(.55+.45*max(0.,g)); float a=smoothstep(1.,.85,L); gl_FragColor=vec4(col*a,a); }`,
  // 🌑 KHÓI SÁT KHÍ lúc biến hình: khói đen dày bốc lên ôm lấy người, mạch đỏ nóng chạy bên trong (che nét lúc đổi hình, KHÔNG xoáy tròn: xoáy là của Kamui). no 0→1 = nổ tung ra rồi rách tan · hb = khung thanh máu, chừa ra
  KEN: `uniform float t,k,no; uniform vec4 hb; void main(){ vec2 p0=(vec2(uv.x,1.-uv.y)-.5)*2., p=p0; p.y-=.12; float gi=1.+no*1.1; p/=gi; vec2 e=vec2(p.x*(1.75-.35*p.y),p.y*(p.y<0.?1.05:1.75)); float r=length(e);
    vec2 q=vec2(p.x*2.3,p.y*1.7+t*2.1); q+=p*no*-1.6; float w1=fbm(q*1.3+vec2(1.7,t*.5)), w2=fbm(q*1.3+vec2(8.3,-t*.4)); vec2 o=vec2(w1,w2)*1.5; float n=fbm(q*1.4+o), m=fbm(q*3.1+o*1.7+vec2(0.,t*1.1));
    float mat=n*.68+m*.32, day=smoothstep(1.18,.30,r+(n-.5)*1.05); float ng=mix(.86,.23,k)+no*.62, a=smoothstep(ng-.12,ng+.15,mat*(.45+.75*day))*smoothstep(0.,.35,day)*(1.-smoothstep(.45,1.,no));
    float khoi=smoothstep(.32,.74,m*.6+n*.4), mach=pow(1.-abs(2.*fbm(q*1.15+o*1.25+vec2(5.,-t*.7))-1.),13.)*smoothstep(.15,.75,day);
    vec3 col=mix(vec3(.016,.006,.014),vec3(.135,.022,.045),khoi)+vec3(.24,.01,.03)*pow(max(0.,1.-abs(a-.5)*2.),2.)*.55; float s=mach*(.35+.65*k)*(1.-no*.5); col=col*a+(vec3(.95,.05,.09)*s+vec3(1.,.55,.45)*pow(mach,2.6)*.75*k)*a; float A=clamp(a*.93,0.,1.);
    vec2 bd=abs(p0-hb.xy)-hb.zw; float ho=smoothstep(0.,.07,length(max(bd,0.))+min(max(bd.x,bd.y),0.))*smoothstep(1.,.84,max(abs(p0.x),abs(p0.y))); gl_FragColor=vec4(min(col,vec3(A))*ho,A*ho); }`,
  // chớp chấn động: lõi nóng + tia năng lượng nhiễu loạn toả ra, tắt nhanh
  CHOP: `uniform float k,sd; void main(){ vec2 p=(uv-.5)*2.; float r=length(p)+1e-3; vec2 n=p/r; float tia=fbm(n*3.2+vec2(sd,-k*1.4))*fbm(n*8.+vec2(-sd,k*2.)), vuon=.25+.95*(1.-pow(1.-k,3.)); float e=smoothstep(vuon*(.55+tia*1.7),0.,r), lo=exp(-r*r/(.012+.03*k))*(1.-k), tat=pow(1.-k,1.5); vec3 col=mix(vec3(.75,.03,.08),vec3(1.,.55,.5),pow(e,2.2))*e*1.15+vec3(1.,.8,.76)*lo*.9; float al=clamp((e*.85+lo*.8)*tat,0.,1.)*smoothstep(1.,.8,r); gl_FragColor=vec4(min(col*tat*smoothstep(1.,.8,r),vec3(al)),al); }` };
const _uqGl = (k, n, U) => typeof VfxGL !== 'undefined' && VfxGL.shader ? VfxGL.shader('uc_' + k, UQ_FS[k], n, n, U) : null;
const _uqE = x => { x = Math.max(0, Math.min(1, x)); return 1 - (1 - x) * (1 - x); };
const _uqN = z => { const T = ctx.getTransform(); return Math.max(64, Math.min(900, Math.round(z * Math.hypot(T.a, T.b)))); };   // cỡ dựng = cỡ thật trên màn → nét ở mọi độ phân giải
// 🌊 sóng: chụp vùng quanh tâm → bóp méo → dán lại. o: R (tầm), t (giây), T (giây phát sóng), dir, cone, amp, rung, buoc (khoảng cách 2 vành / R), toc (R mỗi giây)
let UQ_CV = null; function _uqSong(x, y, o) { if (typeof VfxGL === 'undefined' || !VfxGL.shader) return; const cv = ctx.canvas, T = ctx.getTransform(), sc = Math.hypot(T.a, T.b) || 1, p = T.transformPoint(new DOMPoint(x, y)), R = Math.round(o.R * sc), x0 = Math.max(0, Math.round(p.x - R)), y0 = Math.max(0, Math.round(p.y - R)), w = Math.min(cv.width, Math.round(p.x + R)) - x0, h = Math.min(cv.height, Math.round(p.y + R)) - y0; if (w < 8 || h < 8) return;
  const c = UQ_CV || (UQ_CV = document.createElement('canvas')); c.width = w; c.height = h; c.getContext('2d').drawImage(cv, x0, y0, w, h, 0, 0, w, h);
  const hop = (cx, cy, hw, hh) => { const q = T.transformPoint(new DOMPoint(cx, cy)); return [q.x - x0, q.y - y0, hw * sc, hh * sc]; }, xa = [-9999, -9999, 1, 1], mau = fighters.filter(f => !f.dead && f._hpTopY != null).slice(0, 2).map(f => hop(f.x, f._hpTopY + 13 * _ucU(), 26 * _ucU(), 13 * _ucU()));   // thanh máu 2 bên không bị méo (luôn đọc được)
  const im = VfxGL.shader('uc_SONG', UQ_FS.SONG, w, h, { b0: mau[0] || xa, b1: mau[1] || xa, b2: o.than ? hop(...o.than) : xa, res: [w, h], c: [p.x - x0, p.y - y0], R, t: o.t, T: o.T, dir: o.dir || 0, cone: o.cone ? 1 : 0, amp: o.amp * sc, rung: (o.rung || 0) * sc, buoc: o.buoc, toc: o.toc }, c); if (!im) return; const m = 11 * _ucU(); ctx.save(); ctx.beginPath(); ctx.rect(-m, -m, W + 2 * m, H + 2 * m); ctx.clip(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(im, x0, y0); ctx.restore(); }   // chỉ trong sân + viền: chữ dưới sân đứng yên
// 🩸 độ đậm sát khí: vừa hoá = rất nhẹ, mỗi lần nảy số dame đậm thêm một chút (10 lần ≈ 0.5, 30 lần ≈ 0.8); lúc biến hình bùng lên rồi dịu xuống
const _uqDam = B => B.ph === 'bien' ? 0.15 + 0.85 * Math.min(1, B.t / _ucT(UC.BIEN_S)) : 0.2 + 0.75 * (1 - Math.exp(-(B.st || 0) / 18));
// vẽ NGAY TRONG phép biến đổi của thân (trước viền) → ôm khít dáng từng khung, không trễ khi lao nhanh
function _uqKhi(f, img, dw, dh) { const B = f._uc, R = B && B.crig; if (!R || img !== R.cv || !B.form || img._noOl || f.dead) return; const m = _uqDam(B); R.kd = R.kd == null ? 0 : R.kd + (m - R.kd) * (B.ph === 'bien' ? 0.2 : 0.05); if (R.kd < 0.03 || typeof VfxGL === 'undefined' || !VfxGL.shader) return;
  const w = 384, h = 280; if (!R.am) R.am = _rgCanvas(w, h); if (R.amk !== R.last) { R.amk = R.last; const g = R.am.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.filter = 'blur(9px)'; g.drawImage(img, 0, 0, w, h); g.filter = 'blur(4px)'; g.drawImage(img, 0, 0, w, h); g.filter = 'none'; }
  const n = _uqN(dw), im = VfxGL.shader('uc_KHI', UQ_FS.KHI, n, Math.round(n * 0.729), { t: tick / _egTps(), k: R.kd }, R.am); if (im) ctx.drawImage(im, -dw / 2, -dh / 2, dw, dh); }
function _uqVien(f) { const R = f._uc && f._uc.form && f._uc.crig; if (!R || R.kd == null || _ucWon(f)) return null; const k = Math.round(Math.pow(Math.min(1, R.kd), 0.55) * 6) / 6, c = a => Math.round(255 + (a - 255) * k); return `rgba(${c(235)},${c(34)},${c(48)},0.95)`; }   // viền trắng của thân ngả đỏ dần theo sát khí (7 nấc)
// biến hình: 0..1 = 0.8s đầu; 1..2 = 0.3s nổ kén
function _uqTd(f) { const B = f._uc; if (!B || !B.form || f.dead) return -1; return B.ph === 'bien' ? Math.min(1, B.t / _ucT(UC.BIEN_S)) : B.ph === 'roar' ? 1 + B.t / _ucT(0.32) : -1; }
function _uqHut(f) { const p = _uqTd(f); if (p <= 0 || p >= 1 || typeof VfxGL === 'undefined' || !VfxGL.shader) return; const S = f._uc.S0 || f.size, x = f.x, y = f.y + f.size * 0.55, cv = ctx.canvas, T = ctx.getTransform(), sc = Math.hypot(T.a, T.b) || 1, c = T.transformPoint(new DOMPoint(x, y)), R = Math.round(S * 4.2 * sc), x0 = Math.max(0, Math.round(c.x - R)), y0 = Math.max(0, Math.round(c.y - R)), w = Math.min(cv.width, Math.round(c.x + R)) - x0, h = Math.min(cv.height, Math.round(c.y + R)) - y0; if (w < 8 || h < 8) return;
  const q = UQ_CV || (UQ_CV = document.createElement('canvas')); q.width = w; q.height = h; q.getContext('2d').drawImage(cv, x0, y0, w, h, 0, 0, w, h); const im = VfxGL.shader('uc_HUT', UQ_FS.HUT, w, h, { res: [w, h], c: [c.x - x0, c.y - y0], R, t: f._uc.t / _egTps(), k: _uqE(p * 1.15) }, q); if (!im) return; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(im, x0, y0); ctx.restore(); }
function _uqKen(f) { const p = _uqTd(f), V = f._bodyVis, u = _ucU(); if (p <= 0.08 || p >= 2 || !V) return; const S = f._uc.S0 || f.size, k = Math.min(1, (p - 0.08) / 0.5), z = S * 5.2, cx = f.x, cy = f.y + f.size * 0.45 - S * 0.75, hy = (f._hpTopY == null ? cy - z : f._hpTopY) + 13 * u, im = _uqGl('KEN', _uqN(z), { t: f._uc.ph === 'bien' ? f._uc.t / _egTps() : UC.BIEN_S + f._uc.t / _egTps(), k, no: Math.max(0, p - 1), hb: [0, (hy - cy) / (z / 2), 30 * u / (z / 2), 14 * u / (z / 2)] }); if (im) ctx.drawImage(im, cx - z / 2, cy - z / 2, z, z); }
// 🎥 máy đẩy nhẹ vào lúc ôm ngực, nổ ra thì tự trôi về
function _ucCam() { if (duoCtx || ffa3Ctx || fanCtx || bossCtx) return false; const f = fighters.find(o => o.type === 'unchillguy' && o._uc && o._uc.ph === 'bien' && !o.dead); if (!f) return false; const z = SOLO_CAM_Z * 1.28; _camZ += (z - _camZ) * 0.055; _camX += (f.x - _camX) * 0.07; _camY += (f.y - _camY) * 0.07; return true; }
// 🐾 vệt vuốt đuổi theo tay, LỚP DƯỚI thân (mặt luôn thoáng). p = số khung từ lúc tay còn sau đầu; chạm địch ở p 1, hết ở p 4.5
function _uqVut(f) { const B = f._uc, R = B && B.crig, V = f._bodyVis; if (!R || !V || f.dead || R.k !== 'VO' || B.ph !== 'chaos' || !_ukOn(f)) return; const p = R.i - (R.i >= 13 ? 13 : 3); if (p < 0 || p >= 4.5) return;
  const u = Math.abs(V.w) / UQ.W, z = UQ.O * UQ.K * 1.08 * u, im = _uqGl('VUOT', _uqN(z), { hd: -2.0 + 2.95 * _uqE((p + 0.5) / 1.6), tl: -2.3 + 2.6 * _uqE((p - 0.4) / 3.8), k: p < 1.5 ? 1 : Math.max(0, 1 - (p - 1.5) / 3) }); if (!im) return;
  ctx.save(); ctx.translate(V.x, V.y); ctx.scale(B.fl ? -1 : 1, 1); ctx.rotate(_ukAim(B) * 0.5); ctx.translate((UQ.X + 58 - UQ.W / 2) * u, (UQ.GY - UQ.O * UQ.K * 0.46 - UQ.H / 2) * u); ctx.drawImage(im, -z / 2, -z / 2, z, z); ctx.restore(); }
function _uqCat(q, k) { const z = q.R * 2, im = _uqGl('CAT', _uqN(z), { hd: 1.1 * _uqE(k / 0.28), tl: k < 0.4 ? -0.1 : _uqE((k - 0.4) / 0.6) * 1.05, k: 1 }); if (!im) return; ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.a); ctx.scale(1, q.fy); ctx.drawImage(im, -z / 2, -z / 2, z, z); ctx.restore(); }
function _uqChop(q, k) { const z = q.R * 2, im = _uqGl('CHOP', _uqN(z), { k, sd: q.sd || 1 }); if (!im) return; ctx.drawImage(im, q.x - z / 2, q.y - z / 2, z, z); }
// vệt lao: dải nhoè mềm, đuôi tan dần
function _uqLao(q, k) { const dx = q.x1 - q.x0, dy = q.y1 - q.y0, L = Math.hypot(dx, dy) || 1, h = q.w * 3.4 * (1 - 0.5 * k), g = ctx.createLinearGradient(0, 0, L, 0); g.addColorStop(0, 'rgba(210,16,36,0)'); g.addColorStop(Math.min(0.9, 0.15 + k * 0.7), 'rgba(210,16,36,0)'); g.addColorStop(1, `rgba(230,30,48,${0.75 * (1 - k)})`); ctx.save(); ctx.translate(q.x0, q.y0); ctx.rotate(Math.atan2(dy, dx)); ctx.fillStyle = g; for (const m of [1, 0.55, 0.2]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(L * 0.7, -h * m / 2, L, -h * m * 0.36); ctx.lineTo(L, h * m * 0.36); ctx.quadraticCurveTo(L * 0.7, h * m / 2, 0, 0); ctx.fill(); } ctx.restore(); }
// 🌊 vẽ SAU CÙNG của khối chaos: sóng méo cả khung đã vẽ
function _uqSongDraw() { const tp = _egTps(); for (const q of ucFx) { if (q.k === 'chan') _uqSong(q.x, q.y, { R: q.R, t: q.t / tp, T: 0.05, amp: q.amp, rung: q.rung, buoc: 0.3, toc: 2.4 });
    if (q.k === 'wail') { const f = q.f, V = f._bodyVis, R = f._uc.crig, A = f._uc.act, t = q.t / tp - 0.2; if (!V || !R || !R.mo || f.dead || !(A && A.k === 'howl') || t <= 0) continue; if (A.ph === 'howl' || !q.x) { q.fl = f._uc.fl ? -1 : 1; q.x = V.x + (R.mo[0] / 960 - 0.5) * V.w * q.fl; q.y = V.y + (R.mo[1] / 700 - 0.5) * V.h; const e = A.e; q.a = Math.atan2(e.y - q.y, e.x - q.x); }
      _uqSong(q.x, q.y, { R: f.size * 3.6, t, T: 0.62, dir: q.a, cone: 1, than: [V.x, V.y + Math.abs(V.h) * 0.12, Math.abs(V.w) * 0.12, Math.abs(V.h) * 0.24], amp: f.size * 0.085, rung: f.size * 0.03, buoc: 0.15, toc: 1.9 }); } } }
function _ukAim(B) { const a = B.fl ? Math.PI - B.a : B.a, r = Math.atan2(Math.sin(a), Math.cos(a)); return Math.max(-0.6, Math.min(0.6, r)); }
const _ukTilt = B => _ukAim(B) * 0.5 * (B.fl ? -1 : 1);   // cả người nghiêng theo hướng địch lúc vồ

function _ukFrame(f) { const B = f._uc, R = _ukS(f), S = UQ.SS, WW = Math.round(UQ.W * S), HH = Math.round(UQ.H * S); if (!R.cv) { R.cv = _rgCanvas(WW, HH); R.c1 = _rgCanvas(WW, HH); }
  const hard = typeof _hardCC === 'function' && _hardCC(f), frz = hard || (f.stun || 0) > 0;
  if (R.tk === null || Math.abs(tick - R.tk) > 40) { R.tk = tick - 1; R.px = f.x; R.py = f.y; }
  const n = Math.min(4, tick - R.tk); if (n <= 0 && R.done) return R.cv; R.tk = tick;
  if (hard && R.done) { R.px = f.x; R.py = f.y; return R.cv; }   // ⛔ khống chế cứng: đứng đơ đúng khung lúc bị
  const X0 = R.px, Y0 = R.py; for (let i = 1; i <= Math.max(1, n); i++) _uqStep({ x: X0 + (f.x - X0) * i / Math.max(1, n), y: Y0 + (f.y - Y0) * i / Math.max(1, n), size: f.size, team: f.team }, B, R, frz);
  const A = B.act && B.act.k === 'howl' ? B.act : null, ds = !A ? 0 : A.ph === 'out' ? Math.min(1, A.t / _ucT(UC.OUT_T)) : A.ph === 'cut' ? 1 : A.ph === 'back' ? Math.max(0, 1 - A.t / _ucT(UC.BACK_T * 0.65)) : 0;
  const ink = B.ph === 'bien' ? Math.round(Math.min(1, Math.max(0, (B.t / _ucT(UC.BIEN_S) - 0.22) / 0.4)) * 10) * 0.088 : B.ph === 'roar' ? Math.round(Math.max(0, 1 - B.t / _ucT(0.34)) * 10) * 0.088 : 0, key = R.k + Math.floor(R.i) + '|' + (R.z || 1).toFixed(2) + '|' + ds.toFixed(3) + (ink ? 'i' + ink.toFixed(2) : ''); { const m = A && A.ph === 'howl' && R.i > 6; R.mo = [UQ.X + 86, UQ.GY - UQ.O * UQ.K * (UQ.FOOT - 0.22), m ? -0.5 : -0.2]; }
  if (key === R.last && R.done) return R.cv; R.last = key; R.done = true; R.cv._ucv = true;
  const g = R.cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, WW, HH); _rgDirty(R.cv); R.cv._noOl = ds > 0; if (ds >= 1) return R.cv;
  g.imageSmoothingQuality = 'high'; if (!ds) { g.setTransform(S, 0, 0, S, 0, 0); _uqCell(g, R.k, R.i, R.z); if (ink) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(6,3,8,${ink})`; g.fillRect(0, 0, UQ.W, UQ.H); g.globalCompositeOperation = 'source-over'; } return R.cv; }   // biến hình: thân chìm thành bóng đen (giấu nét lúc đổi hình), nổ xong sáng lại
  const g1 = R.c1.getContext('2d'); g1.setTransform(1, 0, 0, 1, 0, 0); g1.globalCompositeOperation = 'source-over'; g1.clearRect(0, 0, WW, HH); g1.setTransform(S, 0, 0, S, 0, 0); _uqCell(g1, R.k, R.i); g1.globalCompositeOperation = 'source-in'; g1.fillStyle = '#09070d'; g1.fillRect(0, 0, UQ.W, UQ.H);
  for (let i = 9; i >= 0; i--) { g.globalAlpha = Math.min(1, (1 - ds) * 1.5) * (i ? 0.26 * (1 - i / 11) : 0.75); g.drawImage(R.c1, -i * ds * 34 * S, -i * i * ds * 0.5 * S); }   // 🌫️ tan thành bóng đen, nhoè dài về sau rồi mất / tụ lại
  g.globalAlpha = Math.max(0, 1 - ds * 2.2); g.setTransform(S, 0, 0, S, 0, 0); _uqCell(g, R.k, R.i); g.globalAlpha = 1; return R.cv; }
// đỉnh đầu, đo từ GIỮA khung lên (phần của chiều cao khung) → chỗ đặt thanh máu (lên nhanh, xuống chậm cho khỏi giật)
function _ukTop(f) { const R = f._uc.crig; if (!R || !R.k) return 0.173; if (R.tpT !== tick) { R.tpT = tick; const t = UQ_TOP[R.k], y = t ? t[Math.max(0, Math.min(23, Math.floor(R.i)))] : 110, w = 0.525 - (UQ.GY - UQ.O * UQ.K * (R.z || 1) * (UQ.FOOT - y / UQ.O)) / UQ.H; R.tp = R.tp == null ? w : R.tp + (w - R.tp) * (w > R.tp ? 0.3 : 0.05); } return R.tp; }

// 👤 BÓNG MỜ lúc cào siêu tốc: 3 khung vồ phủ đen, nhoè dọc theo hướng lao → chỉ thấy cái bóng vụt qua
const UK_GH = []; function _ukGhostImg(n) { if (UK_GH[n]) return UK_GH[n]; if (!_ukReady()) return null; const S = 0.9, w = UQ.W * S, h = UQ.H * S, a = _rgCanvas(w, h), g = a.getContext('2d'); g.scale(S, S); g.translate(UQ.X, UQ.GY - 200); g.rotate(0.12); g.translate(-UQ.X, -UQ.GY + 200); _uqCell(g, 'VO', [14, 5, 15][n]);
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(8,6,12,0.66)'; g.fillRect(-200, -200, UQ.W + 400, UQ.H + 400); const c = _rgCanvas(w, h), q = c.getContext('2d'); for (let i = 13; i >= 0; i--) { q.globalAlpha = i ? 0.13 : 0.62; q.drawImage(a, -i * 17 * S, 0); } return (UK_GH[n] = c); }
function _ukGhostDraw(q) { const im = _ukGhostImg(q.n % 3); if (!im) return; const w = q.s * 2 * UC_VIS * (typeof _visK === 'function' ? _visK() : 1), h = w * UQ.H / UQ.W, sy = Math.cos(q.a) < 0 ? -1 : 1, fade = q.t <= 7 ? 1 : Math.max(0, 1 - (q.t - 7) / (q.T - 7));
  for (let i = 5; i >= 0; i--) { const k = Math.min(1, (q.t + 1) / 8) - i * 0.085; if (k < 0) continue; ctx.save(); ctx.translate(q.x0 + (q.x1 - q.x0) * k, q.y0 + (q.y1 - q.y0) * k); ctx.rotate(q.a); ctx.scale(1, sy); ctx.globalAlpha *= (i ? 0.30 * (1 - i / 6) : 0.80) * fade; ctx.drawImage(im, -w / 2, -h * 0.56, w, h); ctx.restore(); } }
