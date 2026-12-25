// 🥊🌍 BOXING CAT — CÚ ĐẤM ≥500 = GURA GURA (anh 25/12: "cú >500 vẫn cho vỡ hết cạnh, tăng effect thêm, giống cú đấm Gura Gura của Râu Trắng hơn").
//   ① nắm đấm bọc QUẢ CẦU chấn động trắng → ② KHÔNG KHÍ NỨT như tấm kính: mảng kính toả từ nắm đấm ra kín màn, mỗi mảnh bẻ lệch hình phía sau, vài khe nứt trắng to toạc dài,
//   cả thế giới NGHIÊNG theo hướng đấm → ③ sóng chấn động quét ra: tới đâu kính tan tới đó, CẠNH SÂN vỡ tới đó (đủ 4 cạnh, vỡ tới hết trận), sân lắc ngược lại rồi đứng yên.
//   Chỉ là HÌNH + TIẾNG: không khựng trận, không đổi dame, không rút số Math.random của trận (_bqIm) → seed cũ giữ nguyên diễn biến. Sóng sống trong bxQuake (cờ gura) nên hết trận tự xoá.
//   500–999 dùng cú này · ≥1000 vẫn DEATH PUNCH · ≥1500 SMASH. Máy không có WebGL2: tự về hiệu ứng cũ (_bxFxAt).
const BQ = { no: 20, het: 58 };   // tick: từ lúc chạm tới lúc sóng bung · từ lúc bung tới lúc hết
let _bqN = 0;
// chạy fn mà KHÔNG đụng chuỗi ngẫu nhiên + độ rung của trận
function _bqIm(fn) { const r = Math.random, s = { ...screenShake }; Math.random = () => _bxH(++_bqN * 0.618); try { fn(); } finally { Math.random = r; Object.assign(screenShake, s); } }
function _bqStart(f, x, y, a) { const F = bxFx[bxFx.length - 1]; if (F && F.cr) F.gura = true; _bqN = tick % 9973;
  bxQuake.push({ x, y, a, t: -BQ.no, f, gura: true, sd: _bxH(tick * 0.37 + x) * 50 });
  _bqIm(() => { playSample('se_glass', 0.5, 0.7); }); }
function _bqTick(Q) { const N = GC_EDGE_N, R = Q.t * Math.hypot(W, H) / 45;
  if (Q.t === 0) playSample('bx_pu_boom', 0.6, 1.1);
  if (R > 0) for (let j = 0; j < N; j++) { const a = (j + 0.5) * W / N, b = (j + 0.5) * H / N;
    if (Math.hypot(a - Q.x, Q.y) < R) _gcEdgeBreak('t', j, Q.f); if (Math.hypot(a - Q.x, H - Q.y) < R) _gcEdgeBreak('b', j, Q.f);
    if (Math.hypot(Q.x, b - Q.y) < R) _gcEdgeBreak('l', j, Q.f); if (Math.hypot(W - Q.x, b - Q.y) < R) _gcEdgeBreak('r', j, Q.f); } }
BXS_FS.GURA = `uniform sampler2D san; uniform vec2 C; uniform float nu,Rs,k,bo,bk,ng,zo,sd,ru;
  vec3 S(vec2 q){ q=rot(q,ng)/zo+(vec2(vn(vec2(t*34.,3.)),vn(vec2(t*31.,9.)))-.5)*ru; return texture(san,clamp(vec2(q.x,q.y*rs.x/rs.y)+.5,.002,.998)).rgb; }
  const float NA=15.;
  vec2 hc(vec2 c){ c.x=mod(c.x,NA); return h22(c+sd); }
  vec2 diem(vec2 c){ vec2 g=c+hc(c)*.84+.08; float A=(g.x/NA-.5)*2.*PI, R=.034*exp(g.y/1.62); return R*vec2(cos(A),sin(A)); }   // tâm mảnh: rải theo toạ độ cực (sát nắm đấm nhỏ, ra xa to) nhưng đo khoảng cách trên MÀN → cạnh mảnh THẲNG, góc nhọn như kính
  float gay(float x,float n){ float i=floor(x), f=x-i; return mix(h21(vec2(i,n)),h21(vec2(i+1.,n)),f)-.5; }   // đường gãy khúc
  void main(){ vec2 p=PP(), d=p-C; float r=length(d); vec2 h=d/max(r,1e-4); float a=atan(d.y,d.x);
    vec2 u=vec2((a/(2.*PI)+.5)*NA,log(max(r,.004)/.034)*1.62), i=floor(u), mc=i, mp=vec2(0.); float md=99.;
    for(int y=-2;y<=2;y++) for(int x=-2;x<=2;x++){ vec2 g=i+vec2(x,y), q=diem(g)-d; float D=dot(q,q); if(D<md){ md=D; mp=q; mc=g; } }
    float e=9., eh=0.; vec2 id=vec2(mod(mc.x,NA),mc.y); vec2 hi=h22(id+sd*1.7);
    for(int y=-2;y<=2;y++) for(int x=-2;x<=2;x++){ vec2 g=mc+vec2(x,y), q=diem(g)-d, n=q-mp; if(dot(n,n)>1e-7){ float D=dot(.5*(mp+q),normalize(n)); if(D<e){ e=D; eh=h21(vec2(mod(g.x,NA),g.y)+id+sd); } } }
    float kinh=smoothstep(nu,nu-.05,r)*smoothstep(Rs-.01,Rs+.02,r)*k, gan=Rs>0.?exp(-max(r-Rs,0.)*7.):0.;   // gan: mảnh sắp bị sóng thổi → lệch mạnh + loé
    vec2 lech=(hi-.5)*(.030+.11*gan)*kinh*(.5+r*1.2)+h*.05*gan*kinh;
    // sóng chấn động
    float g0=vn(h*8.+sd)*.6+vn(h*27.+sd)*.4, x0=r-Rs*(1.+.07*(g0-.5)), on=Rs>0.?k:0., be=.10*on*exp(-sq(x0/.085))*(x0<0.?1.:exp(-x0*12.)), sau=on*smoothstep(0.,-.02,x0)*smoothstep(-.55,-.03,x0);
    // quả cầu quanh nắm đấm: thấu kính
    float ib=smoothstep(bo,bo-.004,r)*step(.001,bo), rb=clamp(r/max(bo,.001),0.,1.); vec2 pl=mix(p+lech,C+d*(.50+.50*rb*rb*rb),ib);
    float J0=h21(gl_FragCoord.xy+floor(t*60.)); vec3 c=vec3(0.), w=vec3(0.); float ca=.006*kinh+.012*sau+.010*ib*rb;
    for(int n=0;n<8;n++){ float v=(float(n)+J0)/8.; vec3 q=clamp(vec3(1.-v*2.1,1.-abs(v-.5)*2.4,1.-(1.-v)*2.1),0.,1.)+.02; c+=S(pl-h*(be*(.8+.4*v)+ca*(v-.5)))*q; w+=q; } c/=w;
    c*=1.-.40*kinh; c*=1.+(hi.x-.5)*.55*kinh; c+=vec3(.55,.68,.90)*pow(hi.y,5.)*.45*kinh;   // mảnh sáng mảnh tối, vài mảnh bắt sáng
    // khe nứt nhỏ giữa các mảnh
    float day=(.0009+.0030*eh*eh)*(1.+1.6*exp(-r*6.)), px=1.2/rs.x, hien=step(.22,eh+.5*exp(-r*5.));
    float vet=smoothstep(day+px,day,e)*hien, bongt=smoothstep(day*3.2+px*2.,day,e)*hien;
    // khe nứt TO toạc từ nắm đấm, có nhánh
    float to=0., toB=0., hal=0.; for(int n=0;n<8;n++){ float F=float(n), z=h11(F*3.7+sd), z2=h11(F*9.1+sd+4.), ai=(F+z*.7)/8.*2.*PI, L=.42+.95*z2, wb=gay(r*8.+z*3.,F+sd)*.62+gay(r*27.+z*5.,F+sd+9.)*.17;
      float da=mod(a-ai-wb+PI,2.*PI)-PI, wi=.0105*(.55+.9*z)*pow(max(1.-r/min(L,max(nu,.001)),0.),.62)*(1.+.9*gay(r*33.,F+3.)), D=abs(da)*r;
      float r0=L*(.22+.3*z), db=mod(a-ai-wb-(z>.5?1.:-1.)*(1.-r0/max(r,.001))*.85+PI,2.*PI)-PI, wj=step(r0,r)*wi*.55, D2=abs(db)*r;
      to=max(to,max(smoothstep(wi+px,wi*.72,D)*step(.0004,wi),smoothstep(wj+px,wj*.7,D2)*step(.0004,wj))); toB=max(toB,max(smoothstep(wi*2.1+px*2.,wi,D)*step(.0004,wi),smoothstep(wj*2.1+px*2.,wj,D2)*step(.0004,wj))); hal+=wi*.9/(D+.012)+wj*.7/(D2+.012); }
    float K1=smoothstep(0.,.35,kinh)*(1.-ib);
    c*=1.-.75*max(bongt*.8,toB)*K1; c=mix(c,vec3(.94,.97,1.),vet*K1*.92); c+=vec3(.46,.62,.95)*min(hal,.8)*.30*K1*smoothstep(bo,bo+.10,r); c=mix(c,vec3(1.),to*K1);
    // cầu trắng: mép dày, lòng sữa, vệt phản chiếu
    float rim=pow(rb,7.)*ib, cung=smoothstep(.055,.0,abs(rb-.80))*smoothstep(.45,.95,dot(h,normalize(vec2(-.6,-.8))));
    c=mix(c,vec3(.95,.98,1.),clamp((.16+.80*rim+.75*cung*ib)*ib*bk,0.,1.)); c+=vec3(.75,.86,1.)*bk*exp(-max(r-bo,0.)*26.)*(1.-ib)*.6*step(.001,bo);
    c+=vec3(1.)*bk*exp(-r*r/(.0002+bo*bo*.035))*.75;
    // đầu sóng
    float L1=exp(-sq(x0/.011))*1.15+exp(-max(-x0,0.)*22.)*step(x0,0.)*.42+smoothstep(.55,.95,vn(vec2(a*26.,sd)))*exp(-max(x0,0.)*9.)*step(0.,x0)*.7; c+=vec3(.86,.94,1.)*L1*on; c=mix(c,c*vec3(.86,.92,1.06),sau*.5);
    O=vec4(c,1.); }`;
BXS_VS.GURA = BXS_VS.SAN0;
function _bqScreen() { const Q = bxQuake.find(q => q.gura); if (!Q || bjDuel || bxDeath || bxSmash || _bjTat()) { if (_bqScreen.don && !bjDuel && !bxDeath && !bxSmash) { _bqScreen.don = false; _bxgDon(); } return; }
  if (BXG.hong) return; const q = Q.t + BQ.no, s = Q.t / 60, cw = ctx.canvas.width, ch = ctx.canvas.height, T = window._camLastT || ctx.getTransform(), sc = Math.hypot(T.a, T.b), c = _bxsPt(Q.x, Q.y), R = Q.t > 0 ? Q.t * Math.hypot(W, H) / 45 * sc / cw : -1;
  const hg = Math.cos(Q.a) >= 0 ? 1 : -1, ng = hg * (Q.t < 0 ? 0.062 * _bxsO(q / 11) : 0.062 * Math.exp(-s * 3.6) * Math.cos(s * 9.5)), k = 1 - _bxsS((Q.t - 34) / (BQ.het - 34)), cau = Q.f.size * sc / cw;
  try { if (!_bxgInit()) { BXG.hong = true; return; } _bqScreen.don = true; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
    _bxg('GURA', null, { t: q / 60, san: _bxgTex('san', ctx.canvas, true), C: [c.x / cw - 0.5, (c.y - ch / 2) / cw], nu: q < 2 ? 0 : 0.10 + 1.9 * _bxsO((q - 2) / 15), Rs: R, k, bo: Q.t < 4 ? cau * (1.35 * _bxsO(q / 6) + 0.05 * Math.sin(q * 1.7)) * (Q.t < 0 ? 1 : 1 + Q.t * 0.5) : 0, bk: Q.t < 0 ? 1 : Math.max(0, 1 - Q.t / 4), ng, zo: 1 + Math.abs(ng) * 1.75 + 0.02 * k, sd: Q.sd, ru: 0.020 * (Q.t < 0 ? _bxsC(q / 8) * 0.6 : 1.5 * Math.exp(-s * 3.2)) });
    ctx.imageSmoothingQuality = 'high'; const A = Q.t > BQ.het - 8 ? (BQ.het - Q.t) / 8 : 1; if (A > 0) { ctx.globalAlpha = A; ctx.drawImage(BXG.cv, 0, 0, cw, ch); }
    if (Q.t >= 0 && Q.t < 5) { ctx.globalAlpha = 0.8 * Math.pow(1 - Q.t / 5, 1.5); ctx.fillStyle = '#f4f8ff'; ctx.fillRect(0, 0, cw, ch); } ctx.restore(); } catch (e) { BXG.hong = true; console.warn('GURA: máy không dựng được, dùng bản cũ —', e.message); } }
