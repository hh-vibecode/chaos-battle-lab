// 🥊💥 (anh 24/12 "boxing cat mốc 1k5 làm lại effect với cutscene ngầu đét") CÚ ĐẤM ≥1500 — SMASH. (1000–1499 vẫn là khung ghép cũ BX_DP.)
// Dùng ĐÚNG mốc giờ BXD (lưới phách You Say Run, 514ms / phách) → trận, độ dài cảnh, nhạc không đổi; chỉ thay phần NHÌN + tiếng.
//   0–230    trên sân: máy lao vào Boxing đang gồng, cả sân bị HÚT về nắm đấm (méo khung hình thật)
//   230–480  A: chính diện, nắm đấm kéo sau hông, mắt rực, gió dồn về nắm đấm
//   480–994  B → F: ĐÚNG NHỊP DỒN — nắm đấm phóng vào ống kính, phủ kín màn
//   994–1508 D: nhìn ngang, nắm đấm cắm vào ĐỊCH THẬT (ảnh lúc trúng đòn), thân địch lõm + gợn sóng
//   1508–2022 về sân: vòm áp suất + luồng khí nén xé ra sau lưng địch · 2022–2537 lặng: khung mất màu, co về điểm chạm
//   2537     BÙM: vòm nổ, sàn tan (dùng _floorShatter / bxIsle sẵn có) + cột lốc áp suất khoét trời, tan dần
// Nhân vật: 4 tư thế GPT vẽ theo ảnh gốc (BX_S_A/B/F/D, chất ảnh thật). Hiệu ứng: shader + méo khung hình, không vẽ nét.
const BXS_DMG=1500, BXS={ cut:230, hit:994 }, BXS_IMG={};
function _bxsLoad(){ if('A' in BXS_IMG) return; for(const k of ['A','B','F','D']){ const im=new Image(); im._noMask=true; BXS_IMG[k]=null;
    im.onload=()=>{ const c=document.createElement('canvas'); c.width=im.naturalWidth; c.height=im.naturalHeight; c.getContext('2d').drawImage(im,0,0); BXS_IMG[k]=c; };   // giải nén sẵn ra canvas: vẽ thẳng ảnh webp lần đầu có thể hụt 1 khung
    im.src='assets/img/boxingcat/BX_S_'+k+'.webp'; } }
let bxSmash=null;   // phần dư sau cú nổ (lốc + hơi nước), sống lâu hơn bxDeath
const _bxsC=x=>Math.max(0,Math.min(1,x)), _bxsO=x=>1-Math.pow(1-_bxsC(x),3), _bxsI=x=>Math.pow(_bxsC(x),3), _bxsS=x=>{ x=_bxsC(x); return x*x*(3-2*x); };
const BXS_FS={
  // nền chính diện: gió áp suất chạy theo tia, hút vào (hut 1) hoặc phóng ra (hut -1)
  TIA:`uniform vec2 c; uniform float asp,t,k,hut; void main(){ vec2 p=(vec2(uv.x,1.-uv.y)-c)*vec2(1.,asp); float r=length(p)+1e-3; vec2 d=p/r; float g=log(r);
    float a1=fbm(d*9.+vec2(g*.7+t*hut*5.2)), a2=fbm(d*23.+vec2(g*.9+t*hut*8.5)+7.), m=fbm(p*2.2+vec2(0.,t*.8));
    float s=pow(clamp(a1*1.45-.28,0.,1.),2.6)+pow(clamp(a2*1.5-.38,0.,1.),2.2)*.8; s*=smoothstep(.10,.75,r);
    vec3 col=mix(vec3(.015,.022,.075),vec3(.05,.10,.30),m)*(.6+r*.8); col+=vec3(.42,.68,1.)*s*(.45+k*.75); col+=vec3(1.,.95,.86)*pow(s,2.4)*k*1.3;
    col+=vec3(1.,.62,.20)*exp(-r*r*(16.-k*9.))*(.35+k*.9)+vec3(1.,.93,.75)*exp(-r*r*(70.-k*30.))*k; col*=1.-.55*smoothstep(.55,1.25,r); gl_FragColor=vec4(col,1.); }`,
  // nền nhìn ngang: luồng gió phóng sang phải, nón Mach ôm nắm đấm, vòm nổ từ điểm chạm
  NGANG:`uniform vec2 c; uniform float asp,t,hit; void main(){ vec2 p=(vec2(uv.x,1.-uv.y)-c)*vec2(1.,asp)*2.7; float r=length(p)+1e-3;
    float a1=fbm(vec2(p.x*.7-t*7.,p.y*9.)), a2=fbm(vec2(p.x*1.3-t*13.,p.y*24.)+9.); float s=pow(clamp(a1*1.5-.3,0.,1.),2.4)+pow(clamp(a2*1.5-.42,0.,1.),2.)*.8;
    vec3 col=mix(vec3(.02,.024,.08),vec3(.07,.11,.32),fbm(p*2.5-vec2(t,0.))); col+=vec3(.45,.68,1.)*s*.55+vec3(1.,.95,.85)*pow(s,2.5)*.5;
    float q=p.x+1.5*pow(abs(p.y),1.25)-.02; for(int i=0;i<2;i++){ float o=float(i)*.12+.02*sin(t*30.+float(i))+.05*(a1-.5); col+=vec3(1.,.88,.70)*exp(-pow((q+o)/.045,2.))*(.42-float(i)*.16)*smoothstep(.45,.03,abs(p.y)); }
    float e=1.-exp(-t*4.5), R=.10+e*1.0, n=fbm(p/r*5.+vec2(t*2.)); float mep=exp(-pow((r-R*(.86+.28*n))/.05,2.)); col+=vec3(1.,.72,.32)*mep*(1.-e)*(1.-e)*1.3*smoothstep(-.1,.6,p.x/r)+vec3(1.,.97,.88)*exp(-r*r/(.010+.03*e))*(1.1-e);
    col+=vec3(1.,.55,.16)*exp(-r*3.4)*(.70-.35*e); gl_FragColor=vec4(col*(1.-.4*smoothstep(.6,1.2,r)),1.); }`,
  // thân địch: lõm tại nắm đấm, lưng phồng ra, sóng gợn chạy qua người
  LOM:`uniform sampler2D src; uniform vec2 c; uniform float t,k; void main(){ vec2 p=vec2(uv.x,1.-uv.y), v=p-c; float L=length(v)+1e-3; float w=exp(-L*L/.045);
    vec2 q=p; q.x-=k*.15*w; q.x-=k*.11*smoothstep(c.x+.1,.95,p.x)*exp(-pow((p.y-c.y)/.22,2.)); q-=v/L*sin(L*34.-t*30.)*.030*k*exp(-L*1.7)*smoothstep(.04,.16,L);
    q.y+=v.y*k*.35*w; vec4 o=texture2D(src,vec2(q.x,1.-q.y)); float al=o.a; vec3 col=o.rgb; col+=vec3(1.,.70,.34)*al*(exp(-L*L/.05)*.38*k+.16*max(0.,sin(L*34.-t*30.))*exp(-L*2.)); gl_FragColor=vec4(min(col,vec3(al)),al); }`,
  // khung hình THẬT của sân. hut: hút về c · dome: vòm áp suất · jet: luồng khí nén theo dir · xam: mất màu · co: co về điểm chạm
  SAN:`uniform sampler2D src; uniform vec2 res,c,dir; uniform float R,t,hut,dome,jet,xam,co,nong; vec3 lay(vec2 q){ q/=res; return texture2D(src,vec2(q.x,1.-q.y)).rgb; }
    void main(){ vec2 px=vec2(uv.x,1.-uv.y)*res, v=px-c; float L=length(v)/R+1e-4; vec2 n=v/(L*R), d=vec2(0.), pe=vec2(-dir.y,dir.x); float sang=0., toi=0., hoi=0.;
      if(hut>0.){ float g=exp(-L*1.5); float ph=log(L+.02)*7.+t*16., s=sin(ph+fbm(n*6.)*3.); d-=n*R*hut*(.10*g*smoothstep(0.,.25,L)+.016*s*smoothstep(.1,.5,L)); float st=pow(clamp(fbm(n*11.+vec2(log(L+.02)*.8+t*4.5))*1.5-.42,0.,1.),2.2); hoi+=st*hut*smoothstep(.16,.5,L)*.75; toi+=hut*.62*smoothstep(.28,1.15,L); }
      if(dome>0.){ float f=dome*2.1, b=exp(-pow((L-f)/.10,2.)), al=1.-smoothstep(.55,1.,dome); d+=n*R*.17*b*al*sin((L-f)*22.);  }
      if(jet>0.){ float x=dot(v,dir)/R, y=dot(v,pe)/R, w=.07+.36*max(x,0.), m=smoothstep(.0,.07,x)*smoothstep(w,w*.62,abs(y))*smoothstep(t*7.,t*7.-.35,x); float a=fbm(vec2(x*2.2-t*13.,y/w*4.5)), b=fbm(vec2(x*5.-t*24.,y/w*11.)+5.);
        d+=(dir*(a-.5)*.34+pe*(b-.5)*.10)*R*m*jet; hoi+=(pow(clamp(a*1.6-.42,0.,1.),1.6)*.9+pow(clamp(b*1.6-.5,0.,1.),2.)*.8)*m*jet; float e=smoothstep(.0,.07,x)*exp(-pow((abs(y)-w*.80)/(.03+.02*a),2.))*smoothstep(t*7.,t*7.-.35,x); hoi+=e*jet*.55; }
      if(co>0.) d+=v*co*.22*exp(-L*1.1);
      vec2 q=px-d, ch=(d*.10+n*R*.004*(hut+co)); if(co>0.) q=px+v*co*.20*exp(-L*.9);
      vec3 col=vec3(lay(q+ch).r,lay(q).g,lay(q-ch).b); float g=dot(col,vec3(.3,.59,.11)); col=mix(col,vec3(g)*vec3(.80,.88,1.08),xam); col*=1.-toi; col*=1.-co*.62*smoothstep(.18,1.05,L);
      col=mix(col,vec3(.93,.97,1.),clamp(hoi,0.,.92)); col+=vec3(1.,.95,.86)*sang; col+=vec3(1.,.66,.26)*nong*exp(-L*L*26.)+vec3(1.,.96,.86)*nong*exp(-L*L*150.); gl_FragColor=vec4(col,1.); }`,
  // nổ: vòm khí nén sáng, mép cuộn khói, phủ trong suốt
  NO:`uniform vec2 c; uniform float asp,t; void main(){ vec2 p=(vec2(uv.x,1.-uv.y)-c)*vec2(1.,asp); float r=length(p)+1e-3; vec2 d=p/r; float e=1.-exp(-t*4.2), R=e*1.55;
    float n=fbm(d*4.+vec2(t*1.6))*.6+fbm(p*7.-d*t*5.)*.5, m=R*(.70+.42*n); float trong=smoothstep(m,m-.22,r), f=exp(-t*3.4); float vien=exp(-pow((r-m)/.075,2.)), nhan=pow(clamp(fbm(p*9.-d*t*9.)*1.5-.3,0.,1.),1.6);
    float loi=exp(-r*r/(.02+R*R*.35))*f; vec3 col=vec3(1.,.96,.88)*loi*1.8+mix(vec3(1.,.52,.14),vec3(1.,.90,.66),n)*trong*f*(.55+nhan)+mix(vec3(1.,.70,.34),vec3(.62,.76,1.),smoothstep(.05,.7,t))*vien*(1.-smoothstep(.25,1.1,t))*(.6+nhan);
    float a=clamp(max(max(col.r,col.g),col.b),0.,1.); gl_FragColor=vec4(min(col,vec3(1.)),a); }`,
  // cột lốc áp suất: xoáy quanh trục, chân nhỏ, lên cao loe ra, đỉnh khoét thành vành mây
  LOC:`uniform float asp,t,k,cy; uniform vec2 c; void main(){ vec2 p=vec2(uv.x,1.-uv.y); float h=clamp((c.y-p.y)/max(c.y-cy,.05),0.,1.4); float lac=sin(h*5.-t*3.1)*.018*h; float x=p.x-c.x-lac, w=.085+.34*pow(h,1.25); float u=x/w;
    vec3 col=vec3(0.); float al=0.; if(p.y<c.y+.02 && abs(u)<1.25){ float uu=clamp(u,-1.,1.), g=asin(uu), z=sqrt(max(0.,1.-uu*uu)); float n=fbm(vec2(g*2.1+t*8.5+h*3.5,h*7.-t*2.6)), n2=fbm(vec2(g*5.+t*13.+h*6.,h*19.-t*4.)+4.), sau=fbm(vec2(-g*2.1+t*8.5+h*3.5+9.,h*7.-t*2.6));
      float dm=smoothstep(.33,.66,n*.72+n2*.36)+.45*smoothstep(.45,.75,sau); dm*=smoothstep(1.25,.78,abs(u))*(.45+.55*(1.-z)+.25*n2); col=mix(vec3(.50,.62,.95),vec3(1.,.97,.92),smoothstep(-.7,.9,-uu+n-.5)); col=mix(col,vec3(1.,.74,.38),smoothstep(.32,.0,h)*.8); al=dm*smoothstep(1.32,.95,h)*smoothstep(-.02,.06,c.y+.02-p.y); }
    vec2 q=(p-vec2(c.x+sin(5.-t*3.1)*.018,cy))*vec2(1.,asp*2.6); float r=length(q), a=atan(q.y,q.x), m=fbm(vec2(q/r*3.2+r*2.)+vec2(t*1.4,-t*.9))*.7+fbm(q*7.+t)*.4; float ring=smoothstep(.20,.34,r)*smoothstep(.80,.42,r)*smoothstep(.30,.78,m); vec3 mc=mix(vec3(.44,.52,.82),vec3(1.,.95,.88),smoothstep(.55,.22,r)*.7+m*.35);
    float loa=exp(-r*r*9.)*.75; float A=max(al,ring*.85); col=mix(col,mc,ring*.8*(1.-al*.6)); col+=vec3(1.,.95,.82)*loa; A=clamp(max(A,loa),0.,1.)*k; gl_FragColor=vec4(min(col,vec3(1.))*A,A); }`
};
// Khung WebGL RIÊNG, chỉ lớn lên chứ không đổi cỡ qua lại: dùng chung khung của VfxGL thì mỗi hình nó nhảy giữa cỡ hào quang và cỡ cả màn → card đồ hoạ xin bộ nhớ mới liên tục, mất >2 GB trong vài giây (24/12, máy quay bị ram-guard dừng)
const _bxsG={}; const BXS_NOISE=`precision highp float; varying vec2 uv; float h21(vec2 p){ vec3 p3=fract(vec3(p.xyx)*.1031); p3+=dot(p3,p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
  float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
  float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<5;i++){ s+=a*vn(p); p=p*2.03+vec2(17.1,9.2); a*=.5; } return s; }`;
function _bxsGl(k,w,h,U,src){ const G=_bxsG; if(G.gl===null) return null;
  if(!G.gl){ const cv=document.createElement('canvas'); cv.width=ctx.canvas.width; cv.height=ctx.canvas.height; const gl=cv.getContext('webgl',{premultipliedAlpha:true,preserveDrawingBuffer:true,alpha:true,antialias:false,depth:false,stencil:false}); G.gl=gl||null; if(!gl) return null; G.cv=cv; G.pr={}; G.tw={};
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0); }
  const gl=G.gl, cv=G.cv; let P=G.pr[k];
  if(!P){ const p=gl.createProgram(), sh=(t,x)=>{ const o=gl.createShader(t); gl.shaderSource(o,x); gl.compileShader(o); if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)) throw new Error('bxs_'+k+': '+gl.getShaderInfoLog(o)); gl.attachShader(p,o); };
    sh(gl.VERTEX_SHADER,'attribute vec2 p; varying vec2 uv; void main(){ uv=p*0.5+0.5; gl_Position=vec4(p,0.,1.); }'); sh(gl.FRAGMENT_SHADER,BXS_NOISE+BXS_FS[k]); gl.bindAttribLocation(p,0,'p'); gl.linkProgram(p); P=G.pr[k]={p,u:{}}; }
  if(cv.width<w||cv.height<h){ cv.width=Math.max(cv.width,w); cv.height=Math.max(cv.height,h); }
  gl.useProgram(P.p); const loc=n=>n in P.u?P.u[n]:(P.u[n]=gl.getUniformLocation(P.p,n));
  if(src){ let T=G.tw[k]; const moi=!T||T.w!==src.width||T.h!==src.height; if(!T) T=G.tw[k]={t:gl.createTexture()}; gl.bindTexture(gl.TEXTURE_2D,T.t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
    if(moi){ T.w=src.width; T.h=src.height; for(const [a,b] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D,a,b); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src); }
    else gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,src); gl.uniform1i(loc('src'),0); }
  for(const n in U){ const v=U[n]; if(typeof v==='number') gl.uniform1f(loc(n),v); else gl['uniform'+v.length+'fv'](loc(n),new Float32Array(v)); }
  gl.viewport(0,0,w,h); gl.enable(gl.SCISSOR_TEST); gl.scissor(0,0,w,h); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP,0,4); return {cv,w,h}; }
// vẽ phần vừa tô (góc dưới trái của khung) ra màn
function _bxsPut(im,x,y,w,h){ ctx.drawImage(im.cv,0,im.cv.height-im.h,im.w,im.h,x,y,w,h); }
let _bxsCv=null; function _bxsSnap(){ const cv=ctx.canvas, c=_bxsCv||(_bxsCv=document.createElement('canvas')); if(c.width!==cv.width||c.height!==cv.height){ c.width=cv.width; c.height=cv.height; } const g=c.getContext('2d'); g.drawImage(cv,0,0); return c; }
const _bxsPt=(x,y)=>(window._camLastT||ctx.getTransform()).transformPoint(new DOMPoint(x,y));
function _bxsHud(fn){ ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.globalAlpha=1; ctx.globalCompositeOperation='source-over'; ctx.filter='none'; fn(ctx.canvas.width,ctx.canvas.height); ctx.restore(); }
// vẽ lại thân meme đúng chỗ trên cùng (hiệu ứng nằm SAU lưng)
function _bxsBody(f){ const S=f && f._lastSprite; if(!S||!S.img||!S.xf) return; ctx.save(); ctx.setTransform(S.xf); ctx.globalAlpha=1; try{ ctx.drawImage(S.img,S.sx,S.sy,S.sw,S.sh,-S.dw/2,-S.dh/2,S.dw,S.dh); }catch(e){} ctx.restore(); }
// khung ngắm: sân nhỏ → lao vào Boxing; sau cú trúng lùi vừa đủ thấy luồng khí; nổ thì toàn sân
function _bxsCam(ms){ const D=bxDeath, f=D.f, u=D.u; let z,x,y,k; if(ms<BXD.white){ z=3.1; x=f.x+(D.mir?-1:1)*f.size*0.1; y=f.y-f.size*0.15; k=0.26; } else if(ms<BXD.boom){ z=ms<BXD.still?1.75:1.75+0.75*_bxsS((ms-BXD.still)/(BXD.boom-BXD.still)); x=(f.x+u.x)/2+Math.cos(D.a)*f.size*(ms<BXD.still?0.9:0.2); y=(f.y+u.y)/2+Math.sin(D.a)*f.size*(ms<BXD.still?0.9:0.2); k=ms<BXD.white+40?1:0.2; } else return false;
  _camZ+=(z-_camZ)*k; _camX+=(x-_camX)*k; _camY+=(y-_camY)*k; return true; }
// đối thủ đang ăn SMASH: ảnh đứng yên 1 khung (luật khống chế cứng) — CHỈ dùng cho phần vẽ
function _bxsDung(f){ return !!(bxDeath && bxDeath.s && bxDeath.u===f); }
// đối thủ thật → canvas vuông có lề (mặt quay về phía Boxing), dùng lại cả cảnh
function _bxsEnemy(D){ if(D.sE!==undefined) return D.sE; let S=D.eS; if(!S||!S.img) return D.sE=null;
  const az=D.u.type==='azel' && AZ_V[48].naturalWidth; if(az) S={img:AZ_V[48],sx:118,sy:0,sw:388,sh:270,fl:!!D.mir};   // Azel: khung lộ mặt, cắt bớt 2 bên cho mặt to; mặt vốn quay về phía nắm đấm nên không lật
  const N=720, c=document.createElement('canvas'); c.width=c.height=N; const g=c.getContext('2d'), k=Math.min(N*0.70/S.sw,N*0.80/S.sh), w=S.sw*k, h=S.sh*k; g.imageSmoothingQuality='high'; g.translate(N*0.15+w/2,N/2); if(!!S.fl!==!!D.mir) g.scale(-1,1); try{ g.drawImage(S.img,S.sx,S.sy,S.sw,S.sh,-w/2,-h/2,w,h); }catch(e){ return D.sE=null; }
  // điểm chạm = mép phía Boxing ở tầm ĐẦU (đo trên chính ảnh, lấy giữa để tay giơ ra không tính) → nắm đấm luôn cắm vào người, không đấm hụt
  let cx=0.2, cy=0.4; try{ const d=g.getImageData(0,0,N,N).data, y0=Math.round(N/2-h/2), row=y=>{ for(let x=0;x<N;x++) if(d[(y*N+x)*4+3]>140) return x; return -1; }; let y1=y0; while(y1<N && row(y1)<0) y1++; const H1=N/2+h/2-y1; const A=[]; for(let q=0.12;q<=0.32;q+=0.02){ const y=Math.min(N-1,Math.round(y1+H1*q)), x=row(y); if(x>=0) A.push([x,y]); } A.sort((a,b)=>a[0]-b[0]); const M=A[A.length>>1]; if(M){ cx=M[0]/N; cy=M[1]/N; } }catch(e){}
  if(az){ cx=0.439; cy=0.462; }   // má Azel (2 bàn tay giơ ngang mặt làm phép đo tự động bắt nhầm)
  D.sEr={x:cx,y:cy}; return D.sE=c; }
function _bxsScreen(D,ms){ const s=ms/1000;
  if(ms<BXS.cut){ const S=D.f._lastSprite; let c=_bxsPt(D.f.x,D.f.y); if(S&&S.xf){ c=S.xf.transformPoint(new DOMPoint((BX_HOLD_FIST[0]-0.5)*S.dw,(BX_HOLD_FIST[1]-0.5)*S.dh)); } const k=_bxsS(ms/BXS.cut);
    _bxsHud((w,h)=>{ ctx.globalAlpha=0.004; const E=_bxsEnemy(D); for(const q of [BXS_IMG.A,BXS_IMG.B,BXS_IMG.F,BXS_IMG.D,E]) if(q) ctx.drawImage(q,0,0,w,h); ctx.globalAlpha=1;   // làm nóng ảnh trước (không thấy gì) → khung đầu mỗi góc máy không bị thiếu nhân vật
      const im=_bxsGl('SAN',w,h,{res:[w,h],c:[c.x,c.y],dir:[1,0],R:w*0.8,t:s,hut:0.25+0.75*k,dome:0,jet:0,xam:0.55*k,co:0,nong:0.35+0.65*k},_bxsSnap()); if(im) _bxsPut(im,0,0,w,h); }); return; }
  if(ms<BXD.white){ _bxsHud((w,h)=>{ if(D.mir){ ctx.translate(w,0); ctx.scale(-1,1); } if(ms<BXS.hit) _bxsFront(D,ms,s,w,h); else _bxsSide(D,ms,s,w,h); }); return; }
  if(ms<BXD.boom){ const c=_bxsPt(D.x,D.y), e=(ms-BXD.white)/1000, L=(ms-BXD.still)/(BXD.boom-BXD.still), im0=ms<BXD.still;
    _bxsHud((w,h)=>{ const im=_bxsGl('SAN',w,h,{res:[w,h],c:[c.x,c.y],dir:[Math.cos(D.a),Math.sin(D.a)],R:w*0.6,t:e,hut:0,dome:im0?_bxsO(e/0.62)*0.98+0.01:0,jet:im0?1-0.75*_bxsS((e-0.3)/0.214):0.25*(1-_bxsO(L*3)),xam:im0?0:0.92*_bxsO(L*2.2),co:im0?0:_bxsI(L),nong:im0?1.1-e*1.2:0.35+0.9*_bxsI(L)},_bxsSnap()); if(im) _bxsPut(im,0,0,w,h);
      if(e<0.07){ ctx.fillStyle=`rgba(255,252,244,${1-e/0.07})`; ctx.fillRect(0,0,w,h); } }); return; } }
// chính diện: A (gồng) → B (tung) → F (nắm đấm phủ màn)
function _bxsFront(D,ms,s,w,h){ const I=BXS_IMG, bw=Math.round(w/3), bh=Math.round(h/3), asp=h/w, rung=(a,b)=>[(Math.sin(ms*0.113+a)+Math.sin(ms*0.071+b*2))*0.5,(Math.sin(ms*0.097+b)+Math.sin(ms*0.063+a*3))*0.5];
  const spr=(im,ax,ay,x,y,H,al)=>{ if(!im) return; const W1=H*im.width/im.height; ctx.globalAlpha=al==null?1:al; ctx.drawImage(im,x-W1*ax,y-H*ay,W1,H); ctx.globalAlpha=1; };
  const sang=(x,y,r,a,col)=>{ const g=ctx.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,`rgba(255,255,250,${a})`); g.addColorStop(0.18,`rgba(${col},${a*0.75})`); g.addColorStop(1,`rgba(${col},0)`); ctx.fillStyle=g; ctx.fillRect(x-r,y-r,2*r,2*r); };
  if(ms<BXD.toon){ const k=(ms-BXS.cut)/(BXD.toon-BXS.cut), e=_bxsO(k), [rx,ry]=rung(1,2), H=h*(1.02+0.16*e), x=w*0.50+rx*w*0.006*(1+k*2), y=h*0.47+ry*w*0.006*(1+k*2), ax=0.5, ay=0.40, W1=H*706/1200, fx=x+(0.26-ax)*W1, fy=y+(0.496-ay)*H;
    const bg=_bxsGl('TIA',bw,bh,{c:[fx/w,fy/h],asp,t:s,k:0.35+0.65*k,hut:1}); if(bg) _bxsPut(bg,0,0,w,h);
    spr(I.A,ax,ay,x,y,H); ctx.save(); ctx.globalCompositeOperation='lighter'; sang(fx,fy,w*(0.20+0.26*k),0.55+0.45*k,'255,176,70');
    for(const [u,v] of [[0.614,0.218],[0.803,0.2125]]){ const ex=x+(u-ax)*W1, ey=y+(v-ay)*H; sang(ex,ey,w*(0.05+0.05*k),0.9*e,'120,205,255'); ctx.fillStyle=`rgba(205,240,255,${0.75*e})`; ctx.beginPath(); ctx.ellipse(ex,ey,w*0.17*e,w*0.0035,-0.04,0,6.283); ctx.fill(); }
    ctx.restore(); return; }
  const k=(ms-BXD.toon)/(BXS.hit-BXD.toon), p=_bxsO(k/0.42), q=_bxsI((k-0.52)/0.48), [rx,ry]=rung(3,5), fx=w*0.5+rx*w*0.012, fy=h*(0.60-0.08*q)+ry*w*0.012;
  const bg=_bxsGl('TIA',bw,bh,{c:[0.5,0.5],asp,t:s*1.5,k:1,hut:-1}); if(bg) _bxsPut(bg,0,0,w,h);
  const KF=0.60; if(k<KF){ const z=_bxsO(k/0.30), z2=_bxsI(k/KF), H=h*(0.55+0.62*z+0.30*z2); for(let i=5;i>=0;i--){ const b=i*0.055*(1-z*0.85+z2*0.6); if(i && b<0.012) continue; spr(I.B,0.386,0.64,fx,fy,H*(1-b),i?0.16:1); } }   // nhoè theo trục lao tới
  else { const z=(k-KF)/(1-KF), H2=h*(0.66+0.10*z+1.9*z*z*z); for(let i=5;i>=0;i--){ const b=i*0.05*(0.25+z*1.2); spr(I.F,0.437,0.60,fx,fy,H2*(1-b),i?0.2:1); }   // CẮT sang riêng nắm đấm, lao tới phủ màn
    if(z<0.10){ ctx.fillStyle=`rgba(255,248,232,${0.8*(1-z/0.10)})`; ctx.fillRect(0,0,w,h); } }
  ctx.save(); ctx.globalCompositeOperation='lighter'; if(k<0.2) { ctx.fillStyle=`rgba(255,244,220,${0.85*(1-k/0.2)})`; ctx.fillRect(0,0,w,h); } ctx.restore();
  if(k>0.86){ ctx.fillStyle=`rgba(255,250,240,${_bxsI((k-0.86)/0.14)})`; ctx.fillRect(0,0,w,h); } }
// nhìn ngang: nắm đấm cắm vào đối thủ
function _bxsSide(D,ms,s,w,h){ const t=(ms-BXS.hit)/1000, I=BXS_IMG, asp=h/w, k=t/((BXD.white-BXS.hit)/1000), cx=w*0.56, cy=h*0.43, GOC=-0.56, sl=0.10+0.05*_bxsO(k), am=Math.exp(-t*7), jx=Math.sin(ms*0.19)*w*0.022*am, jy=Math.cos(ms*0.23)*w*0.022*am;
  const E=_bxsEnemy(D), pic=mode=>{ ctx.save(); ctx.translate(cx+jx,cy+jy); ctx.scale(1+sl*0.6,1+sl*0.6);
      const N=w*1.5, dx=w*(0.05*_bxsO(t/0.16)+0.05*k), hh=w*0.92, ww=hh*1471/900;
      if(E){ const R=D.sEr, n=Math.min(1000,Math.round(N)), im=_bxsGl('LOM',n,n,{c:[R.x+0.03,R.y],t,k:0.6+0.4*Math.exp(-t*3.2)},E); if(im){ ctx.save(); ctx.translate(w*0.105-N*0.078+dx*0.7,-w*0.066-dx*0.4);   // da mặt lõm vào ~0.12 ảnh → kéo địch lại đúng chừng đó cho nắm đấm lún trong mặt
        ctx.rotate(0.10+0.10*_bxsO(t/0.2)); _bxsPut(im,-(R.x+0.05)*N,-R.y*N,N,N); ctx.restore(); } }
      ctx.rotate(GOC);
      const im=I.D; if(im) for(let i=mode?0:4;i>=0;i--){ const b=i*w*0.05*Math.exp(-t*9); if(i && b<1) continue; ctx.globalAlpha=i?0.18:1; ctx.drawImage(im,-ww+dx-b+w*0.125,-0.317*hh,ww,hh); }
      ctx.restore(); };
  if(t<0.085){ const am2=t<0.042; const c=D.sK||(D.sK=document.createElement('canvas')); ctx.fillStyle=am2?'#fffdf6':'#05060d'; ctx.fillRect(0,0,w,h); ctx.save(); ctx.filter=am2?'brightness(0)':'brightness(0) invert(1)'; pic(1); ctx.restore(); return; }   // 2 nhịp bóng: đen trên trắng → trắng trên đen
  const Z=h*1.55, zb=Math.round(Z/3.2), bg=_bxsGl('NGANG',zb,zb,{c:[0.5,0.5],asp:1,t,hit:1}); if(bg){ ctx.save(); ctx.translate(cx+jx,cy+jy); ctx.rotate(GOC); _bxsPut(bg,-Z/2,-Z/2,Z,Z); ctx.restore(); }
  pic(0); ctx.save(); ctx.globalCompositeOperation='lighter'; const r=w*(0.13+0.30*Math.exp(-t*9)), a=0.25+0.75*Math.exp(-t*8), X=cx+jx+w*0.11, Y=cy+jy-w*0.07, g=ctx.createRadialGradient(X,Y,0,X,Y,r); g.addColorStop(0,`rgba(255,250,235,${a})`); g.addColorStop(0.3,`rgba(255,190,90,${a*0.45})`); g.addColorStop(1,'rgba(255,120,30,0)'); ctx.fillStyle=g; ctx.fillRect(X-r,Y-r,2*r,2*r); ctx.restore();
  if(k>0.88){ ctx.fillStyle=`rgba(255,252,244,${_bxsI((k-0.88)/0.12)})`; ctx.fillRect(0,0,w,h); } }
// sau BÙM: vòm nổ → cột lốc áp suất sau lưng Boxing → tan
function _bxsAfter(){ const Q=bxSmash; if(!Q) return; const ms=performance.now()-Q.t0, t=ms/1000, T=Q.dai; if(t>=T || !fighters.includes(Q.f)){ bxSmash=null; return; }
  const n=_bxsPt(Q.x,Q.y), b=_bxsPt(Q.f.x,Q.f.y+Q.f.size*0.75), sc=Math.hypot((window._camLastT||ctx.getTransform()).a,(window._camLastT||ctx.getTransform()).b);
  _bxsHud((w,h)=>{ const asp=h/w, bw=Math.round(w/2.5), bh=Math.round(h/2.5), kL=_bxsS((t-0.12)/0.35)*(1-_bxsS((t-T*0.55)/(T*0.45)));
    if(kL>0.01){ const im=_bxsGl('LOC',bw,bh,{c:[b.x/w,b.y/h],asp,t,k:kL*0.9,cy:Math.max(0.06,b.y/h-0.62)}); if(im) _bxsPut(im,0,0,w,h); }
    if(t<1.2){ const im=_bxsGl('NO',bw,bh,{c:[n.x/w,n.y/h],asp,t}); if(im){ _bxsPut(im,0,0,w,h); } }
    if(t<0.09){ ctx.fillStyle=`rgba(255,252,244,${1-t/0.09})`; ctx.fillRect(0,0,w,h); } });
  if(t>0.1 && !Q.f.dead) _bxsBody(Q.f); }
