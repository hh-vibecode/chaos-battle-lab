
// ===================== ☠️🟢 ADOLF CATLER — VAN KHÍ ĐỘC =====================
// Tụt XUỐNG DƯỚI 70% máu: Catler đứng nghiêm GIƠ TAY, hát quốc ca, đứng im tới hết bài — trong 2.5s đầu bài hát
// thì 2 cái van gắn ở GIỮA tường trái + phải TỪ TỪ nhô ra (camera lùi ra cho thấy cả 2 bên tường) (thân van đen, vô-lăng đỏ, y kiểu van
// công nghiệp) và xả khí độc: cả sàn phủ sương xanh lá mỏng, thỉnh thoảng cuộn lên từng đám như mây, thỉnh
// thoảng có đầu lâu bay lên. Khí làm MỌI meme + summon trong sàn (trừ chính Catler) ăn 10 dame mỗi 0.5s, và
// mỗi giây MỌI thứ có máu trong sàn (meme + mọi loại triệu hồi, trừ chính Catler — anh 28/12) có 15% đứng hình + ho 1s (rung người y Cough Cat, không có sao choáng trên đầu).
const FK_GAS_DMG=10, FK_GAS_CD=30, FK_COUGH_P=0.15, FK_COUGH_T=60;
const FK_CAT_IMG=new Image(); FK_CAT_IMG.src='assets/img/feuerkatze/FK_CAT_IMG.webp';   // 🐈 2 con mèo đứng ngoài sân mở van (ảnh gốc quay sang PHẢI)
// 🐾 TAY RỜI (anh 28/12 "giơ tay chéo lên, làm thành tay tách rời xong thò ra còn hay hơn hình liền"): miếng tay cắt từ ảnh thật, bật chéo ra từ SAU người như lò xo rồi thụt vào.
//    Thân luôn là đúng 1 ảnh con mèo chính. Vai trong ảnh tay = (138,688); chỗ cắm trên ảnh thân 859×836 = (262,545).
const FK_ARM_IMG=new Image(); FK_ARM_IMG.src='assets/img/feuerkatze/FK_ARM.webp';
const FK_ARM_A=48*Math.PI/180, FK_ARM_K=1.06, FK_ARM_IN=9, FK_ARM_OUT=7;
function _fkArmDraw(f,dw,dh,ow,col){
  const on=(f._fkSaluteNow||0)>0 || (f.attackAvatarTimer||0)>0;
  if(on!==!!f._fkArmOn){ f._fkArmOn=on; f._fkArmT0=tick; }
  if(!FK_ARM_IMG.naturalWidth || f._fkArmT0===undefined) return;
  const t=tick-f._fkArmT0; let p;
  if(on){ const x=Math.min(1,t/FK_ARM_IN)-1; p=1+3.2*x*x*x+2.2*x*x; } else p=1-Math.min(1,t/FK_ARM_OUT)**2;   // bật ra quá đà ~15% rồi về đúng chỗ
  if(p<=0.05) return;
  const u=dw/859, k=0.25+0.75*p, W0=FK_ARM_IMG.naturalWidth*FK_ARM_K*u, H0=FK_ARM_IMG.naturalHeight*FK_ARM_K*u;
  ctx.save(); ctx.translate((262-429.5)*u, (545-418)*dh/836);
  ctx.rotate(-FK_ARM_A*(0.55+0.45*p) + (on&&t<26 ? Math.sin(t*0.75)*0.09*Math.exp(-t/9) : 0)); ctx.translate(0,(1-p)*150*u); ctx.scale(k,k);
  ctx.translate(W0/2-138*FK_ARM_K*u, H0/2-688*FK_ARM_K*u);
  _drawStickerOutline(FK_ARM_IMG,0,0,FK_ARM_IMG.naturalWidth,FK_ARM_IMG.naturalHeight,W0,H0,ow,col);
  ctx.drawImage(FK_ARM_IMG,-W0/2,-H0/2,W0,H0); ctx.restore();
}
let _fkGasSfx=null, _fkAnthemSfx=null, _fkSalute=0, _fkExtend=0, _fkCatA=0;
const FK_EXTEND_T=150;   // 2.5s = 150 tick: thời gian 2 cái vòi nhô hẳn ra khỏi tường
let fkPuffs=[], fkWisps=[], fkSkulls=[], _fkDmgT=0, _fkSecT=0, _fkCoughSfxCD=0, _fkGasA=0;
function _fkOwner(){
  for(const f of fighters){ if(f.type==='feuerkatze' && !f.dead && !f._mwErased && f.hp<f.maxHp*0.70) return f; }
  return null;
}
// vị trí miệng van (chỗ khí phun ra) của 2 cạnh trái/phải
function _fkGasOn(){ return _fkGasA>0.35; }   // sàn đang ngập khí độc → lửa bén khí, cháy dữ dội gấp đôi
function _fkPorts(){ const L=W*0.085*Math.max(0.001,_fkExtend); return [ {x:L, y:H/2, sd:1}, {x:W-L, y:H/2, sd:-1} ]; }
function _fkTick(){
  const f=_fkOwner();
  // 🫡 LẦN ĐẦU tụt dưới 70%: đứng im giơ tay + phát quốc ca, đứng tới khi hết bài mới đánh tiếp
  if(f && !f._fkSaluted){
    f._fkSaluted=true; _fkExtend=0;
    const src=AUDIO_SAMPLES['fk_anthem'], a=src?.cloneNode();
    // độ dài bài lấy từ chính thẻ audio gốc (bản cloneNode chưa nạp metadata nên duration còn NaN)
    const _dur=[src&&src.duration, a&&a.duration].find(d=>isFinite(d)&&d>0) || 5;
    const _tps=60*GAME_SPEED*TIME_SCALE;                    // game chạy ~72 tick/giây thật
    _fkSalute=Math.max(Math.round(2.5*_tps), Math.round(_dur*_tps));   // 🫡 giơ tay ÍT NHẤT 2.5s thật (hoặc tới hết bài nếu bài dài hơn)
    if(a){ a.volume=1; _mixRoute(a); a.play().catch(()=>{}); _fkAnthemSfx=a; }
  }
  // 🫡 đứng im ở tư thế giơ tay BÁM ĐÚNG THEO BÀI NHẠC: nhạc còn chạy thì còn đứng, hết bài mới về ảnh thường.
  // (đồng hồ tick chỉ là phương án dự phòng khi trình duyệt chặn không cho phát tiếng)
  if(_fkAnthemSfx && !_fkAnthemSfx.ended && !_fkAnthemSfx.paused) _fkSalute=Math.max(_fkSalute,2);
  if(_fkSalute>0){
    _fkSalute--;
    if(_fkAnthemSfx && _fkAnthemSfx.ended) _fkSalute=0;   // hết bài là thôi đứng nghiêm
    if(_fkSalute<=0 && _fkAnthemSfx){ _fkAnthemSfx=null; }
    if(f){ f.stun=2; f.vx=0; f.vy=0; f._fkSaluteNow=2; }   // khoá chân kiểu German Cat (không có sao choáng)
  }
  // 2 cái vòi nhô dần ra khỏi tường trong 2.5s đầu, thụt lại khi hết khí
  _fkExtend = Math.max(0, Math.min(1, _fkExtend + (f ? 1/FK_EXTEND_T : -2/FK_EXTEND_T)));
  _fkCatA += ((_fkSalute>0?1:0)-_fkCatA)*0.12;   // 🐈 2 con mèo chỉ đứng đó trong lúc bài quốc ca đang phát
  _fkLan = _fkGasA<0.02 ? 0 : Math.min(W*0.75, _fkLan + (_fkLan<W*0.2?3.6:2.1));   // 💨 khói lan tới đâu (chỉ để vẽ)
  _fkGasA += ((f && _fkExtend>0.95 ?1:0)-_fkGasA)*0.06;   // vòi nhô hẳn ra rồi mới bắt đầu xì khí
  // 💨 tiếng xì gas loop suốt lúc van đang xả (đã giảm 40% âm lượng theo yêu cầu)
  if(f && !_fkGasSfx){
    _fkGasSfx=AUDIO_SAMPLES['gas_leak']?.cloneNode()||null;
    if(_fkGasSfx){ _fkGasSfx.loop=true; _fkGasSfx.volume=0.6; _mixRoute(_fkGasSfx); _fkGasSfx.play().catch(()=>{}); }
  } else if(!f && _fkGasSfx){ _stopLoopAudio(_fkGasSfx); _fkGasSfx=null; }          // khí lên/tan dần chứ không bật tắt cái rụp
  if(_fkCoughSfxCD>0) _fkCoughSfxCD--;
  // cơn ho: đếm lùi cho mọi đơn vị đang ho
  for(const o of fighters){ if(o._fkCough>0) o._fkCough--; if(o._fkSaluteNow>0) o._fkSaluteNow--; }
  for(const _arr of _hpSummonArrays()) for(const u of _arr) if(u._fkCough>0) u._fkCough--;
  _fkHoTick();
  if(!f){ if(_fkGasA<0.02){ fkPuffs.length=0; fkWisps.length=0; } _fkDmgT=0; _fkSecT=0; }
  if(f){
    // 💨 đám khí cuộn ra từ 2 miệng van rồi loang khắp sàn
    if(fkPuffs.length<14 && Math.random()<0.3){
      const p=_fkPorts()[Math.random()<0.5?0:1];
      fkPuffs.push({ x:p.x+p.sd*W*0.02, y:p.y+(Math.random()-0.5)*H*0.08,
        vx:p.sd*(0.5+Math.random()*0.7), vy:(Math.random()-0.5)*0.5,
        r:W*(0.05+Math.random()*0.06), gr:1+Math.random()*1.4, life:0, max:170+Math.random()*120,
        sd:Math.random()*99 });
    }
    // 🌫️ dải khói xanh LƯỠN LỜ bốc lên khắp sàn (kiểu sương độc trong ảnh mẫu) — luôn có vài dải đang uốn
    if(fkWisps.length<6 && Math.random()<0.1){
      fkWisps.push({ x:W*(0.06+Math.random()*0.88), y:H*(0.55+Math.random()*0.5),
        h:H*(0.4+Math.random()*0.45), w:W*(0.016+Math.random()*0.022),
        sd:Math.random()*99, vy:-(0.12+Math.random()*0.22), life:0, max:230+Math.random()*180 });
    }
    // ☠️ thỉnh thoảng một cái đầu lâu xanh nhỏ phát sáng bay lên trong khí độc (thưa thôi)
    if(fkSkulls.length<3 && Math.random()<0.012){
      fkSkulls.push({ x:W*(0.12+Math.random()*0.76), y:H*(0.55+Math.random()*0.42),
        r:W*(0.045+Math.random()*0.03), sd:Math.random()*99, life:0, max:110+Math.random()*50 });
    }
    // ☠️ 10 dame mỗi 0.5s lên TẤT CẢ (trừ chính Catler)
    if(++_fkDmgT>=FK_GAS_CD){
      _fkDmgT=0;
      for(const o of fighters){ if(o.dead||o===f) continue; o.takeDamage(FK_GAS_DMG, f, false, true, '☠️', null, true); }
      for(const _arr of _hpSummonArrays()) for(const u of _arr){ if(u.dead||u.hp<=0) continue; _summonTakeDamage(u, FK_GAS_DMG, f, false, true, '☠️', true); }
    }
    // 😷 mỗi 1s: có máu là có 15% đứng hình + ho 1s (y luật dame khí: tất cả, trừ chính Catler)
    if(++_fkSecT>=60){
      _fkSecT=0;
      const _vic=[];
      for(const o of fighters){ if(!o.dead && o!==f) _vic.push(o); }
      for(const _arr of _hpSummonArrays()) for(const u of _arr){ if(!u.dead && u.hp>0) _vic.push(u); }
      for(const o of _vic){
        if(Math.random()>=FK_COUGH_P) continue;
        if(!_fkTuDung(o)) o.stun=Math.max(o.stun||0, FK_COUGH_T);
        o._fkCough=FK_COUGH_T;
        spawnPoisonParticles(o.x, o.y-(o.size||20)*0.4, 5);
        if(_fkCoughSfxCD<=0){
          _fkCoughSfxCD=22;
          const a=AUDIO_SAMPLES['cough_meme']?.cloneNode();
          if(a){ a.volume=0.9; _mixRoute(a); a.currentTime=0; a.play().catch(()=>{});
            setTimeout(()=>{ try{ a.pause(); }catch(_e){} }, 1000); }   // cắt còn đúng 1s tiếng ho
        }
      }
    }
  }
  for(let i=fkSkulls.length-1;i>=0;i--){
    const k2=fkSkulls[i]; k2.life++; k2.y-=0.55; k2.x+=Math.sin((k2.life+k2.sd)/30)*0.35;
    if(k2.life>=k2.max) fkSkulls.splice(i,1);
  }
  for(let i=fkWisps.length-1;i>=0;i--){
    const q=fkWisps[i]; q.life++; q.y+=q.vy; q.x+=Math.sin((q.life+q.sd)/55)*0.28;
    if(q.life>=q.max) fkWisps.splice(i,1);
  }
  // đám khí trôi + nở ra rồi tan
  for(let i=fkPuffs.length-1;i>=0;i--){
    const p=fkPuffs[i];
    p.life++; p.x+=p.vx; p.y+=p.vy; p.r=Math.min(W*0.3, p.r+p.gr);
    p.vx*=0.985; p.vy=p.vy*0.985+Math.sin((p.life+p.sd)/38)*0.035;
    if(p.life>=p.max) fkPuffs.splice(i,1);
  }
}
// 😷 HO cho mọi thứ có máu. Mấy loại quân này vòng cập nhật riêng không đọc stun → _fkHoDung() chặn cả vòng của nó (đứng im, không đánh, đồng hồ dừng).
let fkHoi=[];
const _fkTuDung=u=>u._tank ? false : commanderSoldiers.includes(u)||germanSoldiers.includes(u)||dogeKnights.includes(u)||mewingStatues.includes(u)||dogeClones.includes(u)||capybaraKnives.includes(u)||rfHands.includes(u);
function _fkHoDung(u){
  if(!((u._fkCough||0)>0) || (u.owner && u.owner._cbSucking)) return false;
  u.flash=Math.max(0,(u.flash||0)-1);
  if(u.type==='germansoldier' || commanderSoldiers.includes(u) || dogeKnights.includes(u)) if((u.burn||0)>0 && --u.burn%20===0) _dmgSoldier(u,10,'#4ade80',undefined,undefined,true);   // đang ho vẫn cháy như thường
  return true;
}
const _fkHoNhip=u=>{ const c=(FK_COUGH_T-u._fkCough)%20; return c<4 ? c/4 : Math.max(0,1-(c-4)/9); };   // 3 cú ho trong 1s: giật nhanh, về chậm
function _fkHoGhim(){   // chạy SAU mọi lực đẩy của tick
  for(const arr of _hpSummonArrays()) for(const u of arr){
    if(!((u._fkCough||0)>0) || u.dead || (u.owner && u.owner._cbSucking)){ if(u._fkPin){ u.x=u._fkPin[0]; u.y=u._fkPin[1]; u._fkPin=null; } continue; }
    if(!u._fkPin) u._fkPin=[u.x,u.y]; const k=_fkHoNhip(u), r=(u.size||20)*0.13;
    u.x=u._fkPin[0]+(u._facingRight===false?-1:1)*k*r+Math.sin(tick*2.4)*k*r*0.35; u.y=u._fkPin[1]+k*r*0.8; }
}
function _fkHoTick(){
  const ho=u=>{ if(!((u._fkCough||0)>0) || u.dead || (FK_COUGH_T-u._fkCough)%20!==2) return; const f=_fkOwner(), d=u._facingRight!==undefined ? (u._facingRight?1:-1) : (f && f.x<u.x ? -1 : 1), s=u.size||20;
    if(fkHoi.length<40) fkHoi.push({ x:u.x+d*s*0.45, y:u.y+s*0.05, d, s, t:0, sd:(tick*7+Math.round(u.x))%97 }); };
  for(const o of fighters) ho(o); for(const arr of _hpSummonArrays()) for(const u of arr) ho(u);
  for(let i=fkHoi.length-1;i>=0;i--) if(++fkHoi[i].t>26) fkHoi.splice(i,1);
}
function _fkDrawHo(){
  for(const q of fkHoi){ const k=q.t/26, e=1-(1-k)*(1-k); for(let i=0;i<4;i++){ const h=((q.sd*(i+3)*13)%17)/17-0.5; VfxGL.puff(ctx, q.x+q.d*q.s*(0.15+e*(0.55+i*0.28)), q.y+h*q.s*0.7*e-k*q.s*0.25, q.s*(0.16+e*(0.2+i*0.05)), 0.75*(1-k), i%2?'206,255,120':'120,205,60'); } }
}
// 🔥☠️ LỬA BÉN KHÍ (anh 28/12 "muốn có vfx thấy rõ sự kết hợp giữa burn và khí độc"): đang cháy mà đứng trong khí → lửa cam ở gốc ăn khí hoá xanh axit ở ngọn,
//    khí quanh người cũng bắt cháy, mỗi nhịp dame ×1.5 khí bùng ra 1 đợt rồi lịm. CHỈ là hình, dame y cũ.
const _fkBen=u=>(u.burn||0)>0 && !u.dead && !(u.hp!==undefined && u.hp<=0) && _fkGasOn();
const FK_CHAY_FS=`uniform float t,k,al,duoi,sd;
  vec3 mau(float h){ vec3 c=mix(vec3(.02,.20,.05),vec3(.22,.80,.08),smoothstep(.0,.35,h)); c=mix(c,vec3(.78,1.,.16),smoothstep(.30,.58,h)); c=mix(c,vec3(1.,.62,.06),smoothstep(.56,.80,h)); return mix(c,vec3(1.,.95,.66),smoothstep(.84,1.05,h)); }
  void main(){ vec2 p=(uv-.5)*5.2; float y=p.y+1.05, T=t+sd; vec3 col=vec3(0.); float a=0.;
    if(duoi>.5){ vec2 g=vec2(p.x,(p.y+.35)*1.25); float r=length(g), an=atan(g.y,g.x), n=fbm(p*1.25+vec2(T*.25,-T*1.1)), n2=fbm(p*2.9+vec2(-T*.3,-T*2.4));
      float loang=1.60+vn(vec2(an*1.6+3.,T*.5+sd))*.95; float c=smoothstep(loang+.35,loang-.75,r+(n-.5)*1.3)*smoothstep(.30,.56,n2);          // mảng khí đang cháy quanh người
      float Rf=.60+1.95*(1.-(1.-k)*(1.-k)), f=(1.-k)*exp(-pow((r+(n-.5)*1.5+(vn(vec2(an*2.2,sd))-.5)*.9-Rf)/.34,2.))*smoothstep(.30,.62,n2);        // nhịp bùng: lưỡi lửa chạy loang lổ ra ngoài
      float h=c*(.80-r*.20)+n2*.22+f*.55; a=clamp(c*.85+f*1.25,0.,1.); col=mau(h); a*=smoothstep(2.55,2.0,length(p)); }
    float w=1.12+.10*sin(T*7.), n1=vn(vec2(p.x*2.1+sd,T*1.7)), n3=fbm(vec2(p.x*2.3+sd,p.y*1.35-T*2.9)); float cao=(duoi>.5?1.05:.55)+1.65*n1*n1+(1.-k)*.55;
    float l=smoothstep(-.10,.42,cao*(1.-.30*p.x*p.x)-y+(n3-.5)*1.7)*smoothstep(w+.22,w-.30,abs(p.x)+(n3-.5)*.5)*smoothstep(-.22,.12,y+(n3-.5)*.3);
    if(duoi<.5) l*=mix(.0,1.,smoothstep(.62,1.05,length(vec2(p.x/.98,(p.y-.12)/.95))));                                                            // chừa mặt
    float h2=clamp(1.02-y*.42+(n3-.5)*.75,0.,1.1); vec3 c2=mau(h2); float a2=clamp(l*(1.05-y*.16),0.,1.)*.92; col=mix(col,c2,a2/(a2+a*(1.-a2)+1e-4)); a=a2+a*(1.-a2);
    a*=al; gl_FragColor=vec4(col*a,a); }`;
function _fkDrawBen(duoi){
  if(!_fkGasOn() || typeof VfxGL==='undefined' || !VfxGL.shader) return; const us=[]; for(const f of fighters) if(_fkBen(f)) us.push(f);
  for(const arr of _hpSummonArrays()) for(const u of arr) if(us.length<7 && _fkBen(u)) us.push(u);
  const T=ctx.getTransform(), sc=Math.hypot(T.a,T.b)||1;
  us.forEach((u,i)=>{ const z=(u._tank?46:(u.size||20))*5.2, n=Math.round(Math.max(48,Math.min(300,z*sc*0.8))), d=tick-(u._fkBung!==undefined && tick-u._fkBung<40 ? u._fkBung : tick-tick%30);
    const im=VfxGL.shader('fk_CHAY',FK_CHAY_FS,n,n,{ t:(tick/72)%600, k:Math.min(1,Math.max(0,d/24)), al:Math.min(1,u.burn/14)*Math.min(1,_fkGasA*1.1), duoi:duoi?1:0, sd:i*3.7+(u.team||0)*1.9 }); if(!im) return;
    ctx.save(); ctx.beginPath(); ctx.rect(0,0,W,H); ctx.clip(); ctx.imageSmoothingEnabled=true; ctx.drawImage(im,u.x-z/2,u.y-z/2,z,z); ctx.restore(); });
}
let _fkFogCv=null, _fkFogFrame=0;
// ☠️ (anh 28/12 "nâng cấp vfx domain khí gas") KHÓI KHỐI bằng shader: tràn dần từ 2 miệng van ra khắp sàn, cuộn xoáy, có mặt sáng / mặt tối,
//    đi tới đâu khói rẽ ra tới đó (chừa mặt meme + thanh máu), đầu lâu nặn bằng chính khói. CHỈ là hình: dame, nhịp, tỉ lệ ho ở _fkTick giữ nguyên.
const FK_KHI_FS=`uniform vec2 wh; uniform float t,ga,lan,vx; uniform vec4 m0,m1,m2,m3,s0,s1;
  float gan2(vec2 p){ float a=distance(p,vec2(vx,wh.y*.5)), b=distance(p,vec2(wh.x-vx,wh.y*.5)), h=clamp(.5+.5*(b-a)/90.,0.,1.); return mix(b,a,h)-90.*h*(1.-h); }   // cách miệng van gần nhất, nối mềm ở giữa sân
  float day(vec2 p,float tia){                                                   // mật độ khói tại p (đơn vị sân)
    vec2 q=p/wh.y; float bu=0.;
    vec4 M[4]; M[0]=m0; M[1]=m1; M[2]=m2; M[3]=m3;
    for(int i=0;i<4;i++){ if(M[i].z<=0.) continue; vec2 d=(p-M[i].xy)/M[i].z; float g=exp(-dot(d,d)*.9); q+=vec2(-d.y,d.x)*g*.10-M[i].w*vec2(g*.05,0.); bu-=g*.16; }
    vec2 w=vec2(vn(q*2.6+vec2(t*.16,-t*.05)),vn(q*2.6+vec2(5.2-t*.11,1.3+t*.13)))-.5;
    float n=fbm(q*3.6+w*.75+vec2(-t*.06,t*.12)), n2=fbm(q*8.5-w*.9+vec2(t*.10,t*.22)); n=n*.76+n2*.24; n+=(abs(n2-.5)-.12)*.16;
    float dv=gan2(p);
    float toi=smoothstep(lan+30.,lan-110.,dv+(n-.5)*150.);
    float ria=smoothstep(.30,.0,min(min(p.x,wh.x-p.x),min(p.y,wh.y-p.y))/wh.y);              // dồn dày ở 4 góc / chân tường
    float d=(1.-exp(-max(n+ria*.10+bu*.8-.31,0.)*3.6))*1.12*toi;
    for(int k=0;k<2;k++){ float sd=k==0?1.:-1.; vec2 a=vec2((p.x-(k==0?vx:wh.x-vx))*sd,p.y-wh.y*.5); if(a.x<-8.) continue;      // luồng xì thẳng ra khỏi van
      float L=wh.x*.34, x=a.x/L; if(x>1.) continue; float r=9.+a.x*.30, e=exp(-pow(a.y/r,2.)*1.6), g=vn(vec2(a.x*.045-t*7.,a.y*.07+float(k)*9.)); d=max(d,e*(1.-x)*(1.-x)*(.55+.75*g)*1.15*smoothstep(-8.,16.,a.x)*(1.+max(bu,-.3)*2.9)*tia); }
    return clamp(d,0.,1.); }
  float so(vec2 p,vec4 s){                                             // đầu lâu khói: >0 = khối, hốc mắt / mũi / răng khoét rỗng
    if(s.w<=0.) return 0.; vec2 c=(p-s.xy)/s.z; c+=(vec2(vn(p*.035+t*.8),vn(p*.035-t*.8+7.))-.5)*.16; c.x=abs(c.x);
    float so1=length((c-vec2(0.,-.16))*vec2(1.,1.06))-.72, ham=max(abs(c.x)-.36,abs(c.y-.62)-.30), k=min(so1,ham);
    float mat=length((c-vec2(.30,-.04))*vec2(1.,1.12))-.21, mui=length((c-vec2(.0,.30))*vec2(1.5,1.))-.12, rang=max(abs(abs(c.x-.0)-.14)-.028,abs(c.y-.74)-.20);
    return smoothstep(.10,-.12,k)*smoothstep(-.03,.07,mat)*smoothstep(-.03,.06,mui)*smoothstep(-.01,.03,rang)*s.w*(.72+.5*fbm(p*.05+t*.4)); }
  void main(){ vec2 p=vec2(uv.x,1.-uv.y)*wh; float d=day(p,1.), e=day(p+vec2(-9.,-13.),0.), k=max(so(p,s0),so(p,s1));
    float sang=clamp(.36+(d-e)*3.4,0.,1.), gan=max(exp(-distance(p,vec2(vx,wh.y*.5))/70.),exp(-distance(p,vec2(wh.x-vx,wh.y*.5))/70.));
    vec3 col=mix(vec3(.035,.13,.05),vec3(.30,.62,.13),smoothstep(.10,.55,sang)); col=mix(col,vec3(.80,1.,.40),smoothstep(.55,1.,sang)*.85); col+=vec3(.35,.55,.10)*gan*d;
    float a=d*.86, phu=smoothstep(lan+60.,lan-60.,gan2(p)), nen=phu*(.20+.34*fbm(p/wh.y*2.1+vec2(t*.05,-t*.035)));   // ám xanh nhẹ cả sàn
    col=mix(mix(vec3(.03,.22,.07),vec3(.16,.62,.16),nen*1.9),col,a/(a+nen*(1.-a)+1e-4)); a=a+nen*(1.-a);
    k*=phu; col=mix(col,vec3(.78,1.,.36),k*.9); a=max(a,k*.80); a*=ga; gl_FragColor=vec4(col*a,a); }`;
let _fkLan=0;
// duoi=true: lớp khói ĐẶC dưới chân meme (vẽ trước meme) · không có: lớp MỎNG lướt trước người (giữ mặt + thanh máu đọc rõ)
function _fkDrawFog(duoi){
  if(_fkGasA<0.02){ return; }
  if(typeof VfxGL==='undefined' || !VfxGL.shader) return;
  const n=Math.round(Math.min(460, W*0.8)), h=Math.round(n*H/W);
  if((duoi && (_fkFogFrame++ % 2)===0) || !_fkFogCv){                             // khói trôi chậm: 2 khung hình mới tính lại 1 lần
    const U={ wh:[W,H], t:tick/72, ga:Math.min(1,_fkGasA*1.05), lan:_fkLan, vx:_fkPorts()[0].x+8 }, ms=fighters.filter(o=>!o.dead).slice(0,4);
    for(let i=0;i<4;i++){ const o=ms[i]; U['m'+i]=o ? [o.x,o.y-o.size*0.45,o.size*1.75,Math.max(-1,Math.min(1,(o.vx||0)/6))] : [0,0,0,0]; }
    for(let i=0;i<2;i++){ const k=fkSkulls[i]; if(!k){ U['s'+i]=[0,0,1,0]; continue; } const x=k.life/k.max, xa=ms.reduce((m,o)=>Math.min(m,Math.hypot(o.x-k.x,o.y-o.size*0.5-k.y)/(o.size*1.5+k.r)),9); U['s'+i]=[k.x,k.y,k.r*1.35,Math.max(0,Math.min(1,(xa-0.75)*3))*Math.min(1,x*5)*Math.min(1,(1-x)*2.2)*0.8]; }
    const im=VfxGL.shader('fk_KHI',FK_KHI_FS,n,h,U); if(!im) return;
    if(!_fkFogCv) _fkFogCv=document.createElement('canvas'); if(_fkFogCv.width!==n||_fkFogCv.height!==h){ _fkFogCv.width=n; _fkFogCv.height=h; }
    const g=_fkFogCv.getContext('2d'); g.clearRect(0,0,n,h); g.drawImage(im,0,0);
  }
  ctx.save(); ctx.beginPath(); ctx.rect(0,0,W,H); ctx.clip(); const q=ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled=true; if(!duoi) ctx.globalAlpha=0.26; ctx.drawImage(_fkFogCv,0,0,W,H); ctx.imageSmoothingEnabled=q; ctx.restore();
}
// 🔧 2 cái van gắn vào giữa tường trái/phải: ống đen nối từ tường vào, mặt bích có bu lông, vô-lăng ĐỎ trên nóc
function _fkDrawValves(){
  if(_fkExtend<0.02 && _fkCatA<0.01) return;
  const u=W/480, al=Math.min(1,_fkExtend*1.4);
  for(const p of _fkPorts()){
    const wallX = p.sd>0 ? 0 : W;                       // gốc ống nằm ở mép tường
    const pipeR=8*u, x0=wallX, x1=p.x;
    ctx.save(); ctx.globalAlpha=al;
    // ống đen chạy từ tường ra
    const gp=ctx.createLinearGradient(0,p.y-pipeR,0,p.y+pipeR);
    gp.addColorStop(0,'#4a4a4a'); gp.addColorStop(0.35,'#1c1c1c'); gp.addColorStop(1,'#050505');
    ctx.fillStyle=gp; ctx.fillRect(Math.min(x0,x1), p.y-pipeR, Math.abs(x1-x0), pipeR*2);
    // bầu van phình ở giữa ống
    ctx.beginPath(); ctx.ellipse(p.x-p.sd*pipeR*0.2, p.y, pipeR*1.5, pipeR*1.45, 0, 0, Math.PI*2); ctx.fillStyle='#161616'; ctx.fill();
    // 2 mặt bích + bu lông
    for(const fx of [x0+p.sd*pipeR*1.6, p.x-p.sd*pipeR*2.1]){
      ctx.fillStyle='#232323'; ctx.fillRect(fx-2.2*u, p.y-pipeR*1.7, 4.4*u, pipeR*3.4);
      ctx.fillStyle='#8d8d8d';
      for(let b=-1;b<=1;b++) ctx.fillRect(fx-1.4*u, p.y+b*pipeR*1.05-1.3*u, 2.8*u, 2.6*u);
    }
    // cổ van dựng lên + vô-lăng đỏ
    const stemX=p.x-p.sd*pipeR*0.2, topY=p.y-pipeR*3.4;
    ctx.fillStyle='#101010'; ctx.fillRect(stemX-pipeR*0.42, topY, pipeR*0.84, pipeR*3.2);
    ctx.fillStyle='#262626'; ctx.fillRect(stemX-pipeR*0.95, topY+pipeR*0.9, pipeR*1.9, pipeR*0.5);
    ctx.save(); ctx.translate(stemX, topY);
    ctx.scale(1, 0.34);                                  // vô-lăng nhìn hơi nghiêng
    ctx.lineWidth=pipeR*0.55; ctx.strokeStyle='#c62828';
    ctx.beginPath(); ctx.arc(0,0,pipeR*1.75,0,Math.PI*2); ctx.stroke();
    ctx.strokeStyle='#e53935'; ctx.lineWidth=pipeR*0.34;
    for(let s2=0;s2<4;s2++){ const a2=s2*Math.PI/4; ctx.beginPath(); ctx.moveTo(-Math.cos(a2)*pipeR*1.75,-Math.sin(a2)*pipeR*1.75); ctx.lineTo(Math.cos(a2)*pipeR*1.75,Math.sin(a2)*pipeR*1.75); ctx.stroke(); }
    ctx.fillStyle='#b71c1c'; ctx.beginPath(); ctx.arc(0,0,pipeR*0.6,0,Math.PI*2); ctx.fill();
    ctx.restore();
    // 🐈 con mèo đứng NGOÀI sân, sát ngay cạnh van — chính nó là đứa vặn van mở khí
    if(_fkCatA>0.01 && FK_CAT_IMG.complete && FK_CAT_IMG.naturalWidth){
      const ch=H*0.34, cw=ch*FK_CAT_IMG.naturalWidth/FK_CAT_IMG.naturalHeight;
      const cxp = p.sd>0 ? -cw*0.55 : W+cw*0.55;      // đứng ngoài mép tường, sát ngay cái van
      const _boss=fighters.find(x=>x.type==='feuerkatze' && !x.dead);
      const _faceRight = _boss ? _boss.x>cxp : p.sd>0;  // luôn quay MẶT về phía Catler
      ctx.save(); ctx.globalAlpha=_fkCatA;
      ctx.translate(cxp, p.y+ch*0.16);
      if(!_faceRight) ctx.scale(-1,1);                // ảnh gốc quay sang PHẢI → muốn nhìn sang trái thì lật
      ctx.drawImage(FK_CAT_IMG, -cw/2, -ch, cw, ch);
      ctx.restore();
    }
    ctx.restore();
  }
}
// 🦈 CÁ MẬP Drooling Cat — dựng từ hình cá mập Twemoji (CC-BY 4.0, © Twitter / jdecked/twemoji) bằng Path2D:
//    tách HÀM DƯỚI ra để há/ngoạm được, cắt bỏ khúc đuôi cong (chỉ lộ phần đầu khỏi mặt nước), cắt riêng VÂY LƯNG làm vây bơi.
//    Toạ độ gốc trong khung 36×36 của Twemoji: mõm ở bên TRÁI, lưng ở trên.
const DL_SHK_BODY='M36 21c0 5-3 9-11 11-7.062 1.766-21-.934-21-2 0-1.129 2.503-1.371 6.812-1.125 10.938.625 13.75-3.857 12-5.25-3.062-2.437-6.437.375-12.062-.125C3.782 22.881 0 17.472 0 16c0-2 11.716-8 20-8s16 4.25 16 13z';
const DL_SHK_FIN='M14 9c2-5 5.291-9 7.958-9S21 2 26 10 14 9 14 9z';
const DL_SHK_EYE='M15 12.5c0 .829-.671 1.5-1.5 1.5s-1.5-.671-1.5-1.5.671-.5 1.5-.5 1.5-.329 1.5.5z';
const DL_SHK_GILL='M26.921 22.5l7.996 7.5s-3.242 1.833-7.996-7.5z';
const DL_SHK_TEETH='M9 20.307c0 .493-.508 2.673-1 2.673s-1-2.18-1-2.673v-1.779c0-.493.508.889 1 .889s1-1.382 1-.889v1.779zm3 0c0 .493-.508 2.673-1 2.673s-1-2.18-1-2.673v-1.779c0-.493.508.889 1 .889s1-1.382 1-.889v1.779zm3-1c0 .493-.508 2.673-1 2.673s-1-2.18-1-2.673v-1.779c0-.493.508.889 1 .889s1-1.382 1-.889v1.779zm3 0c0 .493-.508 2.673-1 2.673s-1-2.18-1-2.673v-1.779c0-.493.508.889 1 .889s1-1.382 1-.889v1.779z';
const DL_SHK_LIP='M18.417 19.167c-4-2.083-13.385-.011-14.917 1.513.469.36.988.707 1.547 1.028 6.109-3.281 14.082-2.169 13.37-2.541z';
const DL_SHK_HINGE=[19.6,19.5];
// đường MIỆNG (từ khoé trong ra mõm) — ranh giới hàm trên / hàm dưới
const DL_SHK_MOUTH=[[19.6,19.5],[18.4,19.15],[15,18.75],[11,18.9],[7,19.5],[3.5,20.7],[-1,21.6]];
let _dlShk=null;
function _dlSharkParts(){
  if(_dlShk) return _dlShk;
  const S=12, Wd=40*S, Ht=26*S, OX=2*S, OY=1*S;     // 12px/đơn vị, chừa lề 2 đơn vị bên trái
  const P=s=>new Path2D(s);
  const body=P(DL_SHK_BODY), fin=P(DL_SHK_FIN), eye=P(DL_SHK_EYE), gill=P(DL_SHK_GILL), teeth=P(DL_SHK_TEETH), lip=P(DL_SHK_LIP);
  const jawClip=new Path2D(); DL_SHK_MOUTH.forEach(([x,y],i)=>i?jawClip.lineTo(x,y):jawClip.moveTo(x,y)); jawClip.lineTo(-1,23.4); jawClip.lineTo(23,23.4); jawClip.lineTo(22,19.6); jawClip.closePath();
  const headClip=new Path2D(); headClip.rect(-2,-2,40,25.4);   // bỏ khúc đuôi cong phía dưới (y>23.4)
  const mk=()=>{ const c=document.createElement('canvas'); c.width=Wd; c.height=Ht; const g=c.getContext('2d'); g.translate(OX,OY); g.scale(S,S); return [c,g]; };
  const shade=(g)=>{ // bụng sáng hơn lưng cho có khối (Twemoji vốn phẳng 1 màu)
    const gr=g.createLinearGradient(0,8,0,23); gr.addColorStop(0,'rgba(0,0,0,0)'); gr.addColorStop(0.55,'rgba(255,255,255,0)'); gr.addColorStop(1,'rgba(235,240,245,0.55)');
    g.fillStyle=gr; g.fill(body); };
  // hàm trên = cả đầu TRỪ phần hàm dưới
  const [U,gu]=mk();
  gu.save(); gu.clip(headClip);
  gu.fillStyle='#66757F'; gu.fill(body); shade(gu); gu.fillStyle='#292F33'; gu.fill(gill);
  gu.globalCompositeOperation='destination-out'; gu.fill(jawClip); gu.globalCompositeOperation='source-over';
  gu.fillStyle='#292F33'; gu.fill(eye); gu.fillStyle='rgba(255,255,255,0.85)'; gu.beginPath(); gu.arc(13.1,12.3,0.38,0,Math.PI*2); gu.fill();
  gu.fillStyle='#292F33'; gu.fill(lip);
  gu.restore();
  gu.fillStyle='#fff'; gu.fill(teeth);                                  // răng hàm trên (thò xuống khe miệng)
  // hàm dưới
  const [J,gj]=mk();
  gj.save(); gj.clip(headClip); gj.clip(jawClip);
  gj.fillStyle='#66757F'; gj.fill(body); shade(gj);
  gj.restore();
  gj.fillStyle='#fff';                                                  // răng hàm dưới (chĩa lên)
  for(const [x,y] of [[6.2,20.6],[9.2,19.8],[12.2,19.45],[15.2,19.4]]){ gj.beginPath(); gj.moveTo(x-0.8,y+0.9); gj.lineTo(x,y-1.3); gj.lineTo(x+0.8,y+0.9); gj.closePath(); gj.fill(); }
  // vây lưng riêng (vây bơi trên mặt nước)
  const fc=document.createElement('canvas'); fc.width=13*S; fc.height=10.5*S; const gf=fc.getContext('2d'); gf.scale(S,S); gf.translate(-13.5,0);
  gf.fillStyle='#66757F'; gf.fill(fin); const fg=gf.createLinearGradient(14,0,26,0); fg.addColorStop(0,'rgba(255,255,255,0.18)'); fg.addColorStop(1,'rgba(0,0,0,0.12)'); gf.fillStyle=fg; gf.fill(fin);
  return _dlShk={U,J,fin:fc,S,OX,OY};
}
// vẽ đầu cá mập: (x,y) = điểm trục thân cắt mặt nước; k = px mỗi đơn vị Twemoji; dir=+1 quay mõm sang PHẢI;
// tilt = góc ngóc đầu (rad, 0 = nằm ngang, π/2 = thẳng đứng); open = 0..1 độ há; rise = phần đầu đã nhô khỏi nước (0..1)
function _dlSharkDraw(x,y,k,dir,tilt,open,rise){
  const P=_dlSharkParts(), s=k/P.S, PIV=[24,15.5];
  ctx.save();
  ctx.beginPath(); ctx.rect(x-k*40,y-k*60,k*80,k*60); ctx.clip();     // chỉ phần trên mặt nước
  ctx.translate(x,y); ctx.scale(-dir,1); ctx.rotate(tilt);
  ctx.translate((1-rise)*k*26,0);                                       // trồi dần lên theo trục thân
  ctx.translate(-PIV[0]*k,-PIV[1]*k);
  const ja=-0.62*open, [hx,hy]=DL_SHK_HINGE;
  // khoang miệng đỏ thẫm + lưỡi (chỉ thấy khi há)
  if(open>0.02){
    const rot=(px,py)=>{ const dx=px-hx, dy=py-hy, c=Math.cos(ja), sn=Math.sin(ja); return [hx+dx*c-dy*sn, hy+dx*sn+dy*c]; };
    const M=DL_SHK_MOUTH.slice(0,-1);   // (điểm cuối nằm ngoài mõm — bỏ, không thì khoang miệng thò ra ngoài đầu)
    ctx.beginPath(); M.forEach(([px,py],i)=>{ const X=px*k, Y=py*k; i?ctx.lineTo(X,Y):ctx.moveTo(X,Y); });
    for(let i=M.length-1;i>=0;i--){ const [rx,ry]=rot(M[i][0],M[i][1]+0.6); ctx.lineTo(rx*k,ry*k); }
    ctx.closePath(); ctx.fillStyle='#4a0a12'; ctx.fill();
    const [tx,ty]=rot(9,20.6); ctx.fillStyle='#b8384a'; ctx.beginPath(); ctx.ellipse((tx+3)*k,(ty-0.9)*k,5.5*k,1.4*k,ja*0.6,0,Math.PI*2); ctx.fill();
  }
  ctx.save(); ctx.translate(hx*k,hy*k); ctx.rotate(ja); ctx.translate(-hx*k,-hy*k);
  ctx.drawImage(P.J,-P.OX*s,-P.OY*s,P.J.width*s,P.J.height*s); ctx.restore();
  ctx.drawImage(P.U,-P.OX*s,-P.OY*s,P.U.width*s,P.U.height*s);
  ctx.restore();
}
// 🐟 PIRANHA (vẽ tay): thân xám bạc, bụng đỏ cam, hàm dưới chìa răng — mặt quay theo +x, dài L
function _dlPiranha(x,y,L,ang,open){
  ctx.save(); ctx.translate(x,y); ctx.rotate(ang);
  if(Math.cos(ang)<0) ctx.scale(1,-1);                       // bơi sang trái thì không lộn ngược bụng lên trời
  ctx.fillStyle='#55626b';                                   // đuôi
  ctx.beginPath(); ctx.moveTo(-L*0.32,0); ctx.lineTo(-L*0.62,-L*0.26); ctx.lineTo(-L*0.52,0); ctx.lineTo(-L*0.62,L*0.26); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-L*0.12,-L*0.24); ctx.lineTo(L*0.02,-L*0.42); ctx.lineTo(L*0.1,-L*0.24); ctx.closePath(); ctx.fill();   // vây lưng
  const g=ctx.createLinearGradient(0,-L*0.3,0,L*0.3); g.addColorStop(0,'#6f7e88'); g.addColorStop(0.5,'#a9b4ba'); g.addColorStop(0.62,'#e8693a'); g.addColorStop(1,'#c2361c');
  ctx.fillStyle=g; ctx.beginPath(); ctx.ellipse(0,0,L*0.4,L*0.29,0,0,Math.PI*2); ctx.fill();
  const jo=open*0.6;                                          // hàm dưới chìa ra, bạnh ra khi đớp
  ctx.fillStyle='#3a0a0a'; ctx.beginPath(); ctx.moveTo(L*0.12,L*0.03); ctx.lineTo(L*0.44,-L*0.07); ctx.lineTo(L*0.47,L*(0.1+jo*0.35)); ctx.lineTo(L*0.2,L*0.16); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#c2361c'; ctx.beginPath(); ctx.moveTo(L*0.18,L*0.17); ctx.lineTo(L*0.48,L*(0.08+jo*0.35)); ctx.lineTo(L*0.44,L*(0.17+jo*0.3)); ctx.lineTo(L*0.15,L*0.26); ctx.closePath(); ctx.fill();   // hàm dưới
  ctx.fillStyle='#fff';
  for(let i=0;i<4;i++){ const u=i/3, tx=L*(0.22+u*0.2), ty=-L*0.03*u+L*0.02;                      // răng trên chĩa xuống
    ctx.beginPath(); ctx.moveTo(tx-L*0.03,ty); ctx.lineTo(tx,ty+L*0.08); ctx.lineTo(tx+L*0.03,ty); ctx.fill(); }
  for(let i=0;i<4;i++){ const u=i/3, tx=L*(0.22+u*0.22), ty=L*(0.15+(0.08+jo*0.35-0.15)*u);       // răng dưới chĩa lên
    ctx.beginPath(); ctx.moveTo(tx-L*0.03,ty); ctx.lineTo(tx,ty-L*0.08); ctx.lineTo(tx+L*0.03,ty); ctx.fill(); }
  ctx.fillStyle='#ffd23f'; ctx.beginPath(); ctx.arc(L*0.2,-L*0.09,L*0.075,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#111'; ctx.beginPath(); ctx.arc(L*0.21,-L*0.09,L*0.04,0,Math.PI*2); ctx.fill();
  ctx.restore();
}
// 💧 mặt nước: mép lượn sóng chậm (chất lỏng), dẹt theo phối cảnh mặt sàn
function _dlBlobPath(g,p,tm,grow){
  g.beginPath();
  const N=44, R=Math.max(0,p.R+grow);
  for(let i=0;i<=N;i++){ const a=i/N*Math.PI*2, w=1+0.035*Math.sin(a*3+tm*0.8+p.sd)+0.022*Math.sin(a*5-tm*1.2+p.sd*1.7)+0.012*Math.sin(a*9+tm*2+p.sd*0.3);
    const x=p.x+Math.cos(a)*R*w, y=p.y+Math.sin(a)*R*w*DL_POOL_SQ; i?g.lineTo(x,y):g.moveTo(x,y); }
  g.closePath();
}
// 🌊 vân sáng dưới đáy hồ (caustics) — ô 128px LẶP LIỀN, vẽ sẵn 1 lần
let _dlCausticCv=null;
let _dlStreakCv=null;
function _dlStreaks(){   // 🌊 vân sóng NẰM NGANG kiểu nước 2D (ảnh tham khảo): dải sáng gợn + vệt trắng dài mảnh — lặp được theo chiều ngang
  if(_dlStreakCv) return _dlStreakCv;
  const Wt=320, Ht=120, c=document.createElement('canvas'); c.width=Wt; c.height=Ht; const g=c.getContext('2d');
  let sd=7; const rnd=()=>((sd=(sd*9301+49297)%233280)/233280);
  for(let b=0;b<3;b++){ const y0=Ht*(0.18+0.32*b); g.fillStyle='rgba(110,170,235,0.18)'; g.beginPath(); g.moveTo(0,y0);
    for(let x=0;x<=Wt;x+=8) g.lineTo(x,y0+Math.sin(x/Wt*Math.PI*4+b)*5); for(let x=Wt;x>=0;x-=8) g.lineTo(x,y0+14+Math.sin(x/Wt*Math.PI*4+b+1)*5); g.closePath(); g.fill(); }
  for(let i=0;i<22;i++){ const y=rnd()*Ht, x=rnd()*Wt, L=40+rnd()*110, th=0.8+rnd()*2.2, a=0.35+rnd()*0.45;
    for(const ox of [0,-Wt,Wt]){ const X=x+ox; g.fillStyle=`rgba(255,255,255,${a})`; g.beginPath(); g.moveTo(X,y); g.quadraticCurveTo(X+L*0.5,y-th,X+L,y+th*0.3); g.quadraticCurveTo(X+L*0.5,y+th*0.7,X,y); g.fill(); } }
  return _dlStreakCv=c;
}
function _dlCaustic(){
  if(_dlCausticCv) return _dlCausticCv;
  const N=128, c=document.createElement('canvas'); c.width=c.height=N; const g=c.getContext('2d'), id=g.createImageData(N,N), D=id.data, T=Math.PI*2;
  for(let y=0;y<N;y++) for(let x=0;x<N;x++){
    const a=T*(2*x/N+0.22*Math.sin(T*y/N)+0.1*Math.sin(T*3*y/N)), b=T*(2*y/N+0.22*Math.sin(T*x/N)+0.1*Math.sin(T*2*x/N+1));
    const v=Math.pow(1-Math.abs(Math.sin(a)+Math.sin(b))/2,7), k=(y*N+x)*4;
    D[k]=225; D[k+1]=250; D[k+2]=255; D[k+3]=Math.round(Math.min(1,v*1.4)*255); }
  g.putImageData(id,0,0); return _dlCausticCv=c;
}
let _dlWaterCv=null, _dlRimCv=null;
// 💧 VŨNG NƯỚC DÃI (xanh trong, kiểu mặt hồ) — vẽ TRƯỚC meme (nằm dưới chân).
// Mọi vũng gộp chung 1 khối (vẽ vào canvas riêng rồi mới đắp lên sàn) → chỗ 2 vũng chồng nhau không bị đậm lên / lộ mép trong.
function _dlDrawPool(){
  for(let i=dlFx.length-1;i>=0;i--){ const e=dlFx[i]; e.t++; if(e.t>=e.max) dlFx.splice(i,1); }
  // 💧 giọt dãi đang chảy trên sàn về giữa: hạt nước + vệt ướt kéo theo sau
  for(const d of dlDrops){ if(!d.ground) continue;
    const tr=d.trail||[];
    for(let j=0;j<tr.length;j+=2){ const k=(j/2+1)/(tr.length/2+1);   // vệt ƯỚT: sàn sẫm + bóng loáng nhẹ (không phải chấm xanh)
      ctx.fillStyle=`rgba(10,40,80,${0.12+0.2*k})`; ctx.beginPath(); ctx.ellipse(tr[j],tr[j+1],d.r*(0.5+0.5*k),d.r*(0.5+0.5*k)*0.7,0,0,Math.PI*2); ctx.fill();
      ctx.fillStyle=`rgba(200,240,255,${0.08*k})`; ctx.beginPath(); ctx.ellipse(tr[j]-d.r*0.15,tr[j+1]-d.r*0.15,d.r*0.35*k,d.r*0.2*k,0,0,Math.PI*2); ctx.fill(); }
    _dlDropBody(d.x,d.y,d.r,d.r*0.75);
  }
  if(!dlPools.length) return;
  const SS=_ARENA_SS, cw=Math.ceil(W*SS), ch=Math.ceil(H*SS);
  if(!_dlWaterCv || _dlWaterCv.width!==cw || _dlWaterCv.height!==ch){
    _dlWaterCv=document.createElement('canvas'); _dlWaterCv.width=cw; _dlWaterCv.height=ch;
    _dlRimCv=document.createElement('canvas'); _dlRimCv.width=cw; _dlRimCv.height=ch; }
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(const p of dlPools){ const r=p.R*1.1+8; x0=Math.min(x0,p.x-r); x1=Math.max(x1,p.x+r); y0=Math.min(y0,p.y-r*DL_POOL_SQ-8); y1=Math.max(y1,p.y+r*DL_POOL_SQ+8); }
  x0=Math.max(0,Math.floor(x0)); y0=Math.max(0,Math.floor(y0)); x1=Math.min(W,Math.ceil(x1)); y1=Math.min(H,Math.ceil(y1));
  if(x1<=x0 || y1<=y0) return;
  const bw=x1-x0, bh=y1-y0, tm=performance.now()/1000;
  if(_dlPoolGL(x0,y0,x1,y1,tm)) return _dlPoolExtras();   // 💧 shader nước thật (VfxGL.water) — không có WebGL thì vẽ kiểu cũ bên dưới
  const g=_dlWaterCv.getContext('2d'), r=_dlRimCv.getContext('2d');
  for(const q of [g,r]){ q.setTransform(1,0,0,1,0,0); q.globalCompositeOperation='source-over'; q.globalAlpha=1; q.clearRect(x0*SS-2,y0*SS-2,bw*SS+4,bh*SS+4); q.setTransform(SS,0,0,SS,0,0); }
  // ① khuôn: hợp của mọi vũng
  g.fillStyle='#fff'; for(const p of dlPools){ _dlBlobPath(g,p,tm,0); g.fill(); }
  // ② màu nước trong
  g.globalCompositeOperation='source-in'; g.fillStyle='rgba(18,66,124,0.78)'; g.fillRect(x0,y0,bw,bh);   // 🌊 nước tối hơn (xanh biển sâu)
  g.globalCompositeOperation='source-atop';
  // ③ lòng hồ sâu hơn mép
  for(const p of dlPools){ if(p.R<6) continue; const R=p.R;
    const gr=g.createRadialGradient(p.x,p.y,0,p.x,p.y,R); gr.addColorStop(0,'rgba(6,40,92,0.5)'); gr.addColorStop(0.7,'rgba(12,60,120,0.22)'); gr.addColorStop(1,'rgba(30,140,210,0)');
    g.save(); g.translate(p.x,p.y); g.scale(1,DL_POOL_SQ); g.translate(-p.x,-p.y); g.fillStyle=gr; g.beginPath(); g.arc(p.x,p.y,R,0,Math.PI*2); g.fill(); g.restore(); }
  // ④ vân sáng đáy hồ trôi chậm (2 lớp lệch nhau cho lung linh)
  const pat=g.createPattern(_dlStreaks(),'repeat');   // 🌊 sóng ngang trôi nhẹ, lặp chậm (2 lớp lệch tốc)
  for(const [sp,al,sc,oy] of [[7,0.5,0.75,0],[-4,0.3,1.05,47]]){ const off=(tm*sp)%320, bob=Math.sin(tm*0.6+oy)*3;
    try{ pat.setTransform(new DOMMatrix().translateSelf(off,oy+bob).scaleSelf(sc,sc*0.8)); }catch(e){}
    g.globalAlpha=al; g.fillStyle=pat; g.fillRect(x0,y0,bw,bh); }
  g.globalAlpha=1;
  // ⑤ vòng gợn (giọt rơi, cá ngoi/lặn) + vệt sóng sau vây cá
  g.lineWidth=1.1;
  for(const e of dlFx){ if(e.k!=='ring' || e.t<0) continue; const k=e.t/e.max, rr=e.r+18*(1-Math.pow(1-k,2));
    g.strokeStyle=`rgba(235,252,255,${0.75*(1-k)})`; g.beginPath(); g.ellipse(e.x,e.y,rr,rr*DL_POOL_SQ,0,0,Math.PI*2); g.stroke(); }
  for(const e of dlFx){ if(e.k!=='blood' || e.t<0) continue; const k=e.t/e.max, x=e.x+e.vx*e.t, y=e.y+e.vy*e.t, rr=e.r*(0.6+1.6*Math.pow(k,0.6)), al=0.42*(k<0.15?k/0.15:1)*(1-k);   // 🩸 chỉ hiện TRONG nước (đã cắt theo khuôn vũng)
    const bg=g.createRadialGradient(x,y,0,x,y,rr); bg.addColorStop(0,`rgba(120,0,10,${al})`); bg.addColorStop(0.55,`rgba(150,10,20,${al*0.6})`); bg.addColorStop(1,'rgba(150,10,20,0)');
    g.save(); g.translate(x,y); g.scale(1,DL_POOL_SQ*1.3); g.translate(-x,-y); g.fillStyle=bg; g.beginPath(); g.arc(x,y,rr,0,Math.PI*2); g.fill(); g.restore(); }
  for(const n of dlFins) for(const w of n.wake){ const k=w.t/40, rr=4+k*16;
    g.strokeStyle=`rgba(235,252,255,${0.45*(1-k)})`; g.beginPath(); g.ellipse(w.x,w.y,rr,rr*DL_POOL_SQ,0,0,Math.PI*2); g.stroke(); }
  // ⑥ bờ nước: nét sáng chạy quanh MÉP NGOÀI của cả khối (nét bên trong vùng chồng nhau bị xoá)
  r.lineJoin='round'; r.strokeStyle='rgba(225,250,255,0.85)'; r.lineWidth=1.8;
  for(const p of dlPools){ _dlBlobPath(r,p,tm,0); r.stroke(); }
  r.strokeStyle='rgba(120,215,250,0.25)'; r.lineWidth=5;
  for(const p of dlPools){ _dlBlobPath(r,p,tm,2.5); r.stroke(); }
  r.globalCompositeOperation='destination-out'; r.fillStyle='#000';
  for(const p of dlPools){ _dlBlobPath(r,p,tm,-1); r.fill(); }
  ctx.save();
  ctx.drawImage(_dlWaterCv, x0*SS,y0*SS,bw*SS,bh*SS, x0,y0,bw,bh);
  ctx.drawImage(_dlRimCv, x0*SS,y0*SS,bw*SS,bh*SS, x0,y0,bw,bh);
  ctx.restore();
  // 🦈 vây cá mập thật rẽ nước: bọt trắng ôm chân vây + vệt sóng chữ V phía sau
  for(const n of dlFins){ const im=SHK[0]; if(!im.naturalWidth) continue;
    const fw=DL_FIN_K*16*2.5, fh=fw*im.naturalHeight/im.naturalWidth, up=Math.min(1,n.t/20)*0.62, bob=Math.sin(n.t*0.09)*1.2, mvR=Math.cos(n.ang)>0;   // chỉ nhô ~60% vây, lưng chìm dưới nước
    ctx.save(); ctx.translate(n.x,n.y+bob); if(!mvR) ctx.scale(-1,1);   // ảnh vây gốc hướng bơi sang PHẢI
    ctx.beginPath(); ctx.rect(-fw,-fh*2,fw*2,fh*2); ctx.clip(); ctx.drawImage(im,-fw*0.31,-fh*up,fw,fh); ctx.restore();
  }
  // 🐟 piranha nhảy lên khỏi mặt nước (chỉ để nhìn) — thấp, nằm dưới meme
  for(const q of dlFish){ if(q.k!=='hop') continue; const u=q.t/q.T, x=q.x0+q.dx*u, y=q.y0-Math.sin(u*Math.PI)*22;
    _dlPiranha(x,y,15,Math.atan2(-Math.cos(u*Math.PI)*22*Math.PI/q.T,q.dx/q.T),0.3); }
}
// 💧 thân 1 giọt nước nằm trên sàn: trong suốt ở giữa, mép xanh đậm (khúc xạ), chấm phản chiếu + ánh phụ
function _dlDropBody(x,y,rx,ry){ const gd=ctx.createRadialGradient(x-rx*0.2,y-ry*0.2,0,x,y,Math.max(rx,ry)); gd.addColorStop(0,'rgba(215,248,255,0.3)'); gd.addColorStop(0.65,'rgba(110,200,240,0.55)'); gd.addColorStop(1,'rgba(25,100,175,0.85)');
  ctx.fillStyle=gd; ctx.beginPath(); ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.ellipse(x-rx*0.35,y-ry*0.3,rx*0.25,ry*0.2,-0.4,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(x+rx*0.3,y+ry*0.45,rx*0.3,ry*0.12,0,0,Math.PI*2); ctx.fill(); }
// 💧 VŨNG NƯỚC BẰNG SHADER (anh dặn 31/10: "giống nước nhất có thể", dùng skill tao-vfx): chụp mặt sàn ngay dưới vũng → mặt nạ hình vũng
//    (mép làm MỜ = độ sâu) → VfxGL.water: khúc xạ sàn gợn méo theo sóng, nước trong ở mép / xanh sâu ở giữa, vân sáng đáy hồ, lấp lánh, ánh trời ở mép
let _dlSnapCv=null, _dlMaskCv=null;
function _dlPoolGL(x0,y0,x1,y1,tm){ if(!window.VfxGL || !VfxGL.water) return false;
  const T=ctx.getTransform(), cv=ctx.canvas, sc=Math.hypot(T.a,T.b)||1, pad=20;
  const a=T.transformPoint(new DOMPoint(x0-pad,y0-pad)), b=T.transformPoint(new DOMPoint(x1+pad,y1+pad));
  const dx0=Math.max(0,Math.floor(Math.min(a.x,b.x))), dy0=Math.max(0,Math.floor(Math.min(a.y,b.y))), dw=Math.min(cv.width,Math.ceil(Math.max(a.x,b.x)))-dx0, dh=Math.min(cv.height,Math.ceil(Math.max(a.y,b.y)))-dy0;
  if(dw<8 || dh<8) return true;   // vũng nằm ngoài khung hình
  const S=_dlSnapCv||(_dlSnapCv=document.createElement('canvas')), M=_dlMaskCv||(_dlMaskCv=document.createElement('canvas'));
  for(const c of [S,M]){ if(c.width!==dw||c.height!==dh){ c.width=dw; c.height=dh; } }
  const sg=S.getContext('2d'); sg.setTransform(1,0,0,1,0,0); sg.clearRect(0,0,dw,dh); sg.drawImage(cv,dx0,dy0,dw,dh,0,0,dw,dh);   // mặt sàn dưới vũng
  const mg=M.getContext('2d'); mg.setTransform(1,0,0,1,0,0); mg.clearRect(0,0,dw,dh); mg.setTransform(T.a,T.b,T.c,T.d,T.e-dx0,T.f-dy0);
  { const u=W/480, r=13*u; mg.save(); mg.beginPath(); if(mg.roundRect) mg.roundRect(-r,-r,W+r*2,H+r*2,19*u); else mg.rect(-r,-r,W+r*2,H+r*2); mg.clip(); }   // 🪣 nước dâng lên MẶT VIỀN rồi mới đổ xuống (không lơ lửng ngoài viền)
  const bl=Math.max(2,9*sc); mg.filter=`blur(${bl.toFixed(1)}px)`; mg.fillStyle='#fff'; for(const p of dlPools){ _dlBlobPath(mg,p,tm,-3); mg.fill(); }   // mép mờ → giữa "sâu" hơn
  mg.filter='none'; mg.fillStyle='rgba(255,255,255,0.55)'; for(const p of dlPools){ if(p.R<14) continue; _dlBlobPath(mg,p,tm,-p.R*0.35); mg.fill(); }   // lòng hồ sâu hẳn
  mg.restore();
  const out=VfxGL.water(S,M,{t:tm,k:sc,deep:'#0b4a86',shallow:'#86d8f2',refr:1});
  if(!out) return false;
  ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.drawImage(out,dx0,dy0); ctx.restore();
  return true; }
// gợn tròn (giọt rơi, cá ngoi/lặn) · máu loang · vệt sóng sau vây · viền mép nước — vẽ chồng lên mặt nước shader, CẮT theo khuôn vũng
function _dlPoolExtras(){ const tm=performance.now()/1000;
  ctx.save(); ctx.beginPath(); for(const p of dlPools){ const N=44, R=Math.max(0,p.R); for(let i=0;i<=N;i++){ const a=i/N*Math.PI*2, w=1+0.035*Math.sin(a*3+tm*0.8+p.sd)+0.022*Math.sin(a*5-tm*1.2+p.sd*1.7)+0.012*Math.sin(a*9+tm*2+p.sd*0.3);
    const x=p.x+Math.cos(a)*R*w, y=p.y+Math.sin(a)*R*w*DL_POOL_SQ; i?ctx.lineTo(x,y):ctx.moveTo(x,y); } ctx.closePath(); } ctx.clip();
  for(const e of dlFx){ if(e.k!=='ring' || e.t<0) continue; const k=e.t/e.max, rr=e.r+18*(1-Math.pow(1-k,2));   // gợn: 2 vòng (sáng ngoài, tối trong) → có khối như sóng thật
    ctx.lineWidth=1.4; ctx.strokeStyle=`rgba(240,253,255,${0.7*(1-k)})`; ctx.beginPath(); ctx.ellipse(e.x,e.y,rr,rr*DL_POOL_SQ,0,0,Math.PI*2); ctx.stroke();
    ctx.lineWidth=1.1; ctx.strokeStyle=`rgba(5,40,80,${0.35*(1-k)})`; ctx.beginPath(); ctx.ellipse(e.x,e.y+1.2,rr*0.86,rr*0.86*DL_POOL_SQ,0,0,Math.PI*2); ctx.stroke(); }
  for(const e of dlFx){ if(e.k!=='blood' || e.t<0) continue; const k=e.t/e.max, x=e.x+e.vx*e.t, y=e.y+e.vy*e.t, rr=e.r*(0.6+1.6*Math.pow(k,0.6)), al=0.42*(k<0.15?k/0.15:1)*(1-k);
    const bg=ctx.createRadialGradient(x,y,0,x,y,rr); bg.addColorStop(0,`rgba(120,0,10,${al})`); bg.addColorStop(0.55,`rgba(150,10,20,${al*0.6})`); bg.addColorStop(1,'rgba(150,10,20,0)');
    ctx.save(); ctx.translate(x,y); ctx.scale(1,DL_POOL_SQ*1.3); ctx.translate(-x,-y); ctx.fillStyle=bg; ctx.beginPath(); ctx.arc(x,y,rr,0,Math.PI*2); ctx.fill(); ctx.restore(); }
  for(const u of fighters){ if(u.dead) continue; const fy=_dlFeetY(u); if(!_dlPoolAt(u.x,fy,-4)) continue;   // 🦶 đứng trong nước: vòng mép nước ôm chân + gợn lan ra đều như đang lội
    const rx=(u.size||20)*0.75, ph=(tm*1.1+u.x*0.013)%1;
    ctx.lineWidth=1.6; ctx.strokeStyle='rgba(235,250,255,0.6)'; ctx.beginPath(); ctx.ellipse(u.x,fy,rx,rx*DL_POOL_SQ*0.55,0,0,Math.PI*2); ctx.stroke();
    ctx.lineWidth=1.1; ctx.strokeStyle=`rgba(235,250,255,${0.45*(1-ph)})`; ctx.beginPath(); ctx.ellipse(u.x,fy,rx*(1+ph*0.9),rx*(1+ph*0.9)*DL_POOL_SQ*0.55,0,0,Math.PI*2); ctx.stroke(); }
  for(const n of dlFins) for(const w of n.wake){ const k=w.t/40, rr=4+k*16; ctx.lineWidth=1.2; ctx.strokeStyle=`rgba(240,253,255,${0.5*(1-k)})`; ctx.beginPath(); ctx.ellipse(w.x,w.y,rr,rr*DL_POOL_SQ,0,0,Math.PI*2); ctx.stroke(); }
  ctx.restore();
  // 🦈 vây cá mập rẽ nước + 🐟 piranha nhảy (như cũ)
  for(const n of dlFins){ const im=SHK[0]; if(!im.naturalWidth) continue;
    const fw=DL_FIN_K*16*2.5, fh=fw*im.naturalHeight/im.naturalWidth, up=Math.min(1,n.t/20)*0.62, bob=Math.sin(n.t*0.09)*1.2, mvR=Math.cos(n.ang)>0;
    ctx.save(); ctx.translate(n.x,n.y+bob); if(!mvR) ctx.scale(-1,1); ctx.beginPath(); ctx.rect(-fw,-fh*2,fw*2,fh*2); ctx.clip(); ctx.drawImage(im,-fw*0.31,-fh*up,fw,fh); ctx.restore();
    ctx.save(); ctx.translate(n.x,n.y+bob); ctx.strokeStyle='rgba(240,253,255,0.75)'; ctx.lineWidth=1.3; ctx.beginPath(); ctx.ellipse(0,1,fw*0.22,fw*0.05,0,0,Math.PI*2); ctx.stroke(); ctx.restore(); }   // bọt ôm chân vây
  for(const q of dlFish){ if(q.k!=='hop') continue; const u=q.t/q.T, x=q.x0+q.dx*u, y=q.y0-Math.sin(u*Math.PI)*22;
    _dlPiranha(x,y,15,Math.atan2(-Math.cos(u*Math.PI)*22*Math.PI/q.T,q.dx/q.T),0.3); }
}
// 🌊🪣 NƯỚC TRÀN KHỎI SÀN đổ xuống (vẽ sau viền sàn, TRƯỚC chữ dưới sàn nên chữ vẫn đọc được). Shader: màn nước xé dần thành sợi + giọt khi rơi xa, vân chảy tăng tốc theo trọng lực.
const DL_TR_FS=`
  uniform sampler2D src; uniform vec2 a, b, sz; uniform float t, u, sy, le, L;
  float cot(float x){ return clamp((x+le*u)/(sz.x+2.*le*u),0.,1.); }
  float van(float x, float s, float xa){ x+=(vn(vec2(x*.03,s*.9))-.5)*7.; return fbm(vec2(x*.05,s*1.25))*.7+vn(vec2(x*.17+7.,s*2.6))*(.18+.2*xa)+.06; }
  void main(){
    vec2 p=vec2(mix(a.x,b.x,uv.x), mix(b.y,a.y,uv.y)); float ria=13.*u, ho=max(-p.x,p.x-sz.x)/u, hong=step(11.,ho);
    float x=p.x/u, xs=hong>.5?(p.x<0.?-17.*u:sz.x+17.*u):clamp(p.x,0.,sz.x);
    vec3 c=texture2D(src,vec2(cot(xs),.5)).rgb; float q=c.r, h=c.g*L, cu=c.b*L;
    float cong=hong>.5?pow(max(0.,(ho-11.)/12.),2.)*15.:0.;                          // bên hông: nước cong vồng qua viền rồi mới rơi
    float mep=hong>.5?sy+cong*u:sz.y+ria-1.5*u, d=(p.y-mep)/u; if(d<0. || q<.01){ gl_FragColor=vec4(0.); return; }
    float ro=(vn(vec2(x*.055,t*.8))-.5)*40.+(vn(vec2(x*.2,t*1.6))-.5)*8.;
    float mo=min(1.,h/60.), mep1=smoothstep(0.,26.*mo+2.,h-d+ro*mo), mep2=smoothstep(0.,30.,d-cu+ro*min(1.,cu/60.)+step(cu,.5)*60.);
    if(mep1*mep2<.004){ gl_FragColor=vec4(0.); return; }
    float xa=clamp(d/L,0.,1.), tau=sqrt(d/230.+.03), s=t*1.05-tau*1.25;             // thời gian đã rơi → vân giãn dài dần, chạy nhanh dần
    float n=van(x,s,xa), e=2.2, nx=van(x+e,s,xa)-van(x-e,s,xa);
    float day=.6+.7*fbm(vec2(x*.018+3.,t*.13)), qq=smoothstep(0.,.55,q);             // chỗ chảy dày, chỗ chảy mỏng
    float ng=mix(-.3,.56,pow(xa,.7))+(1.-qq*day)*.3+(1.-mep1)*.35;                   // gần mép là 1 tấm nước liền, càng xa càng xé thành dải
    float m=smoothstep(ng,ng+.2,n);
    vec2 gp=vec2(x*.13+vn(vec2(x*.05,1.)),(t*1.5-tau*2.1)*2.6), gi=floor(gp); float gh=h21(gi); vec2 gf=fract(gp)-vec2(.3+.4*gh,.5);
    float giot=smoothstep(.16,.04,length(gf*vec2(1.,.6)))*step(.66,gh)*smoothstep(.1,.35,xa)*qq*mep1;   // giọt rời bắn ra
    float hw=hong>.5?smoothstep(30.,21.,ho+5.*n-xa*3.):1.; m*=hw; giot*=hw;
    vec3 sau=vec3(.06,.27,.52), nong=vec3(.30,.64,.88);
    vec3 col=mix(sau,nong,smoothstep(.2,.8,n)); col*=1.-clamp(nx*1.5,0.,.35);
    float loe=pow(clamp(-nx*3.4,0.,1.),2.2); col+=vec3(.75,.92,1.)*loe*.75;          // ánh loáng trên sống nước
    float bot=smoothstep(.62,.9,n+vn(vec2(x*.3,s*5.))*.22)*(.12+.75*xa); col=mix(col,vec3(.92,.98,1.),bot*.75);
    float go=exp(-pow((d-3.5)/2.6,2.)); col=mix(col,vec3(.88,.97,1.),go*.7*(hong>.5?.5:1.)); col*=1.-.22*exp(-pow((d-10.)/5.,2.));   // gờ nước cong qua mép: vạch sáng, dưới là bóng
    col=mix(col,vec3(.93,.98,1.),(1.-smoothstep(0.,55.,h-d))*step(h,L*.98)*.55*qq);  // đầu nước đang rơi: bọt trắng
    float al=m*(.72+.16*loe+.12*bot); col=mix(col,vec3(.78,.93,1.),giot*(1.-m)); al=max(al,giot*.8);
    al*=mep1*mep2*(1.-smoothstep(.6,1.,xa))*mix(.35,1.,qq); if(hong>.5){ al=min(.95,al*1.45); col=mix(col,vec3(.72,.92,1.),.28); } al=clamp(al,0.,.95); gl_FragColor=vec4(min(col,1.)*al,al); }`;
let _dlTrCv=null, _dlTrOut=null;
function _dlDrawTran(){
  const S=dlTran; if(!S || !window.VfxGL || !VfxGL.shader || bxIsle || _rfOn() || _cdvIsleOn()) return;
  const u=W/480, L=DL_TR_L*u, T=ctx.getTransform(), cv=ctx.canvas, sc=T.a||1; if(!(sc>0) || Math.abs(T.b)>0.2) return;
  if(!_dlTrCv){ _dlTrCv=document.createElement('canvas'); _dlTrCv.width=DL_TR_N; _dlTrCv.height=1; }
  const g=_dlTrCv.getContext('2d'), id=g.createImageData(DL_TR_N,1), D=id.data; let any=false;
  for(let i=0;i<DL_TR_N;i++){ if(S.q[i]>0.01) any=true; D[i*4]=S.q[i]*255; D[i*4+1]=S.h[i]/L*255; D[i*4+2]=S.c[i]/L*255; D[i*4+3]=255; }
  if(!any) return; g.putImageData(id,0,0);
  const le=DL_TR_LE*u, X0=Math.max(0,Math.floor((-le)*sc+T.e)), X1=Math.min(cv.width,Math.ceil((W+le)*sc+T.e)), Y0=Math.max(0,Math.floor(S.y*sc+T.f)), Y1=Math.min(cv.height,Math.ceil((H+L)*sc+T.f));
  const w=X1-X0, h=Y1-Y0; if(w<8 || h<8) return;
  const k=Math.min(1,2/sc), rw=Math.max(8,Math.round(w*k)), rh=Math.max(8,Math.round(h*k));   // ⚡ quay 3K: tính ở nửa cỡ rồi phóng lên (nước mềm sẵn)
  let out=null; try{ out=VfxGL.shader('dl_tran',DL_TR_FS,rw,rh,{a:[(X0-T.e)/sc,(Y0-T.f)/sc],b:[(X1-T.e)/sc,(Y1-T.f)/sc],sz:[W,H],t:performance.now()/1000%600,u,sy:S.y,le:DL_TR_LE,L:DL_TR_L},_dlTrCv); }catch(e){ console.warn(e); }
  if(!out) return; ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.drawImage(out,0,0,rw,rh,X0,Y0,w,h); ctx.restore();
}
// 🤤 vẽ SAU meme: giọt dãi đang rơi + dòng dãi từ mồm, piranha đang đớp, cá mập ngoi lên ngoạm
function _dlDrawOver(){
  for(const f of fighters){
    if(f.type!=='droolingcat' || f.dead) continue;
    const gy=_dlFeetY(f), rate=f._dlRate||0, tS=(f._dlAge||0)/DL_TPS, tm=performance.now()/1000;
    const fall=Math.max(0,Math.min(1,(tS-DL_FALL_T)/3));   // 0→1: dòng → THÁC
    for(let mi=0;mi<2;mi++){ const m=_dlMouth(f,mi); if(gy<=m.y+4) continue;
      if(rate<DL_STREAM_RATE){   // 🧵 sợi dãi DÀI kéo dần xuống từ mép mồm, đầu phồng giọt, đứt ra thì rơi (2 mồm lệch nhịp nhau)
        const per=Math.max(1,Math.round(DL_TPS/Math.max(0.1,rate))), cyc=per*2, ph=(((f._dlAge||0)+mi*per)%cyc)/cyc, L=(gy-m.y)*0.55*Math.pow(ph,1.4), sw=Math.sin(tm*3+mi)*1.5*ph;
        ctx.save(); ctx.lineCap='round'; ctx.strokeStyle='rgba(185,238,255,0.8)'; ctx.lineWidth=1.3; ctx.beginPath(); ctx.moveTo(m.x,m.y); ctx.quadraticCurveTo(m.x+sw,m.y+L*0.5,m.x+sw*0.6,m.y+L); ctx.stroke();
        ctx.fillStyle='rgba(170,235,255,0.9)'; ctx.beginPath(); ctx.ellipse(m.x+sw*0.6,m.y+L+1.5,1.4+ph*1.6,1.8+ph*2.2,0,0,Math.PI*2); ctx.fill(); ctx.restore();
      } else {   // 🌊 dòng liền, càng lâu càng to → THÁC: dải nước rộng nhiều lớp, bọt tung trắng xoá dưới chân
        const w=Math.min(2.2,1.2+(rate-DL_STREAM_RATE)*0.25)*(1+fall*0.9), n=10, pts=[], my=m.y+2;   // dòng mảnh vừa phải — vẫn thấy rõ miệng
        for(let i=0;i<=n;i++){ const u=i/n; pts.push([m.x+Math.sin(tm*9+u*7+mi)*(0.6+fall*0.8)*u, my+(gy-my)*u]); }
        ctx.save(); ctx.lineCap='round'; ctx.lineJoin='round';
        for(const [lw,col] of [[w+1,'rgba(90,190,235,0.45)'],[w,'rgba(170,235,255,0.8)'],[w*0.35,'rgba(255,255,255,0.85)']]){
          ctx.lineWidth=lw; ctx.strokeStyle=col; ctx.beginPath(); pts.forEach(([x,y],i)=>i?ctx.lineTo(x+(lw<w?-w*0.2:0),y):ctx.moveTo(x+(lw<w?-w*0.2:0),y)); ctx.stroke(); }
        if(fall>0){ ctx.lineWidth=Math.max(1,w*0.12); ctx.strokeStyle=`rgba(255,255,255,${0.6*fall})`;   // vệt nước chảy xiết trên mặt thác
          for(let j=0;j<3;j++){ const o=(j-1)*w*0.28, ph2=((tm*2.2+j*0.33)%1); ctx.beginPath(); ctx.moveTo(m.x+o,m.y+(gy-m.y)*ph2*0.6); ctx.lineTo(m.x+o,m.y+(gy-m.y)*Math.min(1,ph2*0.6+0.35)); ctx.stroke(); }
          ctx.fillStyle=`rgba(240,252,255,${0.75*fall})`; for(let j=0;j<7;j++){ const q=((tm*1.8+j/7)%1), a=Math.PI*(0.1+0.8*(j/6)); ctx.beginPath(); ctx.arc(m.x+Math.cos(a)*w*(0.6+q*1.4)*(j%2?1:-1)*0.8, gy-Math.sin(a)*w*q*1.2, (1.2+w*0.12)*(1-q*0.5), 0, Math.PI*2); ctx.fill(); } }   // bọt tung ở chân thác
        ctx.restore(); }
    }
  }
  for(const d of dlDrops){   // giọt nước đang RƠI: đầu tròn, kéo dài theo tốc độ rơi (giọt đã chạm đất vẽ ở _dlDrawPool)
    if(d.ground) continue;
    if(d.owner && (d.owner._dlRate||0)>=DL_STREAM_RATE) continue;   // đã thành dòng/thác: nước chảy liền một dải, không còn giọt rơi riêng
    const st=Math.min(3,1+d.vy*0.25), r=d.r;
    const gd=ctx.createRadialGradient(d.x-r*0.2,d.y,0,d.x,d.y+r*0.2,r*1.2); gd.addColorStop(0,'rgba(215,248,255,0.35)'); gd.addColorStop(0.6,'rgba(110,200,240,0.6)'); gd.addColorStop(1,'rgba(30,110,185,0.9)');   // giọt TRONG: giữa trong, mép xanh đậm (khúc xạ)
    ctx.fillStyle=gd; ctx.beginPath(); ctx.moveTo(d.x,d.y-r*st*1.4); ctx.quadraticCurveTo(d.x+r,d.y-r*0.3,d.x+r*0.9,d.y+r*0.3); ctx.arc(d.x,d.y+r*0.3,r*0.9,0,Math.PI); ctx.quadraticCurveTo(d.x-r,d.y-r*0.3,d.x,d.y-r*st*1.4); ctx.fill();
    ctx.fillStyle='rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.ellipse(d.x-r*0.35,d.y-r*0.05,r*0.22,r*0.34,-0.3,0,Math.PI*2); ctx.fill();   // chấm phản chiếu
    ctx.fillStyle='rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.ellipse(d.x+r*0.3,d.y+r*0.65,r*0.28,r*0.12,0,0,Math.PI*2); ctx.fill();   // ánh phụ đáy giọt
  }
  for(const q of dlFish){   // 🐟 piranha đớp: vọt vòng cung lên người địch → cắn bám lắc lắc → rơi lại xuống nước
    if(q.k!=='bite') continue;
    const o=q.tgt, sz=(o&&o.size)||20, tx=o?o.x-q.dir*sz*0.35:q.x0, ty=o?o.y+sz*0.15:q.y0;
    let x,y,ang,open=1;
    if(q.t<=14){ const u=q.t/14; x=q.x0+(tx-q.x0)*u; y=q.y0+(ty-q.y0)*u-Math.sin(u*Math.PI)*sz*0.9; ang=Math.atan2((ty-q.y0)/14-Math.cos(u*Math.PI)*Math.PI*sz*0.9/14,(tx-q.x0)/14); open=1-u*0.3; }
    else if(q.t<=30){ x=tx+Math.sin(q.t*1.6)*2; y=ty+Math.cos(q.t*1.3)*1.5; ang=q.dir>0?0.25:Math.PI-0.25; open=0.1; q.x1=tx; q.y1=ty+sz*0.6; }
    else { const u=(q.t-30)/16; x=tx+q.dir*u*10; y=ty+u*u*sz*0.75; ang=q.dir>0?0.9:Math.PI-0.9; open=0.4; q.x1=x; q.y1=ty+sz*0.75; }
    _dlPiranha(x,y,Math.max(16,sz*0.42),ang,open);
  }
  for(const s of dlSharks){   // 🦈 ngoi lên (2) → HÁ MỒM (3) → NGOẠM (4, giằng co, mỗi nhịp cắn lại há 1 cái) → lặn xuống (5–8)
    const t=s.t, Hd=s.H||44, Dh=s.sz*1.9, ease=u=>1-Math.pow(1-Math.max(0,Math.min(1,u)),3), TK=Math.round(DL_TPS*DL_SHARK_TICK);
    if(t<Hd){ const fr=t<10?1:t<17?2:((t-16)%TK<6&&t>16?2:3), im=SHK[fr]; if(!im.naturalWidth) continue;
      const rise=ease(t/12), w=Dh*im.naturalWidth/im.naturalHeight, jx=t>16?Math.sin(t*1.7)*s.sz*0.06:0, jr=t>16?Math.sin(t*1.3)*0.06:0;
      ctx.save(); ctx.translate(s.x+jx,s.y); ctx.beginPath(); ctx.rect(-w*1.2,-Dh*1.4,w*2.4,Dh*1.4+2); ctx.clip();   // chỉ phần nhô khỏi mặt nước
      if(s.dir<0) ctx.scale(-1,1); ctx.rotate(jr); ctx.drawImage(im,-w*0.62,-Dh*rise,w,Dh); ctx.restore();
    } else { const u=Math.min(1,(t-Hd)/26), im=SHK[3]; if(!im.naturalWidth) continue;   // nhả mồi: CHÌM THẲNG xuống nước (mặt nước cắt dần thân cá)
      const w=Dh*im.naturalWidth/im.naturalHeight, sink=Math.pow(u,1.4);
      ctx.save(); ctx.translate(s.x,s.y); ctx.beginPath(); ctx.rect(-w*1.2,-Dh*1.4,w*2.4,Dh*1.4+2); ctx.clip(); if(s.dir<0) ctx.scale(-1,1); ctx.drawImage(im,-w*0.62,-Dh*(1-sink),w,Dh); ctx.restore();
    }
  }
}

// 🌧️ WET CAT — vẽ DƯỚI meme: sàn ướt sẫm màu + gợn mưa rơi trên mặt sàn + quầng sáng chỗ sét vừa giáng
let _wcRainT=0;
function _wcRainUnder(){
  if(!wcRain.length && !wcRipples.length && !wcBolts.length) return;
  if(_wcRainCache && wcRain.length){ ctx.save(); ctx.globalAlpha=0.4; ctx.drawImage(_wcRainCache,0,0,_wcRainCache.width,_wcRainCache.height,0,0,W,H); ctx.restore(); }
  if(wcRainCells.length && wcRipples.length<170){
    const n=Math.min(6,1+wcRainCells.length/18);
    for(let k=0;k<n;k++){ const c=wcRainCells[(Math.random()*wcRainCells.length)|0], x=c.x+(Math.random()-0.5)*WC_CELL, y=c.y+(Math.random()-0.5)*WC_CELL;
      if(Math.random()<0.8 && _wcRainAny(x,y)) wcRipples.push({x,y,t:0,T:22+Math.random()*16,r:4+Math.random()*6}); }
  }
  ctx.save(); ctx.lineWidth=1;
  for(let i=wcRipples.length-1;i>=0;i--){ const q=wcRipples[i]; if(++q.t>q.T){ wcRipples.splice(i,1); continue; }
    const u=q.t/q.T, R=q.r*(0.15+0.85*Math.sqrt(u));
    ctx.strokeStyle=`rgba(200,225,255,${0.55*(1-u)})`; ctx.beginPath(); ctx.ellipse(q.x,q.y,R,R*0.45,0,0,Math.PI*2); ctx.stroke(); }
  const now=performance.now();
  for(const b of wcBolts){ const age=(now-b.t0)/1000; if(age>0.9) continue; const a=1-age/0.9, R=b.big?60:40;
    const gr=ctx.createRadialGradient(b.x,b.y,0,b.x,b.y,R); gr.addColorStop(0,`rgba(190,230,255,${0.55*a})`); gr.addColorStop(1,'rgba(150,200,255,0)');
    ctx.fillStyle=gr; ctx.beginPath(); ctx.ellipse(b.x,b.y,R,R*0.5,0,0,Math.PI*2); ctx.fill(); }
  ctx.restore();
}
// 🌧️ vẽ TRÊN meme: hạt mưa rơi xiên trong vùng mưa + tia sét
function _wcRainOver(){
  const now=performance.now(), dt=Math.min(0.05,(now-(_wcRainT||now))/1000); _wcRainT=now;
  if(wcRain.length){
    // trời âm u: phủ nhẹ 1 lớp tối lên đúng vùng mưa (người đứng trong mưa cũng sẫm lại)
    if(_wcRainCache){ ctx.save(); ctx.globalAlpha=0.13; ctx.drawImage(_wcRainCache,0,0,_wcRainCache.width,_wcRainCache.height,0,0,W,H); ctx.restore(); }
    const want=Math.min(560,wcRainCells.length*2.6);
    for(let k=0;k<30 && wcRainFx.length<want;k++){ const c=wcRainCells[(Math.random()*wcRainCells.length)|0], x=c.x+(Math.random()-0.5)*WC_CELL, y=c.y+(Math.random()-0.5)*WC_CELL;
      if(_wcRainAny(x,y)) wcRainFx.push({x, gy:y, h:Math.random()*120, v:520+Math.random()*220, L:9+Math.random()*7}); }
  }
  if(wcRainFx.length){
    const sl=0.22;
    ctx.save(); ctx.strokeStyle='rgba(200,222,255,0.55)'; ctx.lineWidth=1; ctx.lineCap='round'; ctx.beginPath();
    for(let i=wcRainFx.length-1;i>=0;i--){ const d=wcRainFx[i]; d.h-=d.v*dt;
      if(d.h<=0){ if(Math.random()<0.25 && wcRipples.length<200) wcRipples.push({x:d.x,y:d.gy,t:0,T:18,r:3+Math.random()*3});
        if(wcRain.length){ d.h=80+Math.random()*40; } else { wcRainFx.splice(i,1); continue; } }
      ctx.moveTo(d.x+d.h*sl,d.gy-d.h); ctx.lineTo(d.x+(d.h+d.L)*sl,d.gy-d.h-d.L); }
    ctx.stroke(); ctx.restore();
  }
  for(let i=wcBolts.length-1;i>=0;i--){ const b=wcBolts[i], age=now-b.t0;
    if(age>900){ wcBolts.splice(i,1); continue; }
    if(age>300) continue;
    const u=age/300, a=(u<0.12?1:u<0.2?0.4:u<0.32?1:1-(u-0.32)/0.68);   // nháy đúp như sét thật
    ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.lineJoin='round'; ctx.lineCap='round';
    for(const [lw,c] of [[b.big?10:7,`rgba(140,180,255,${0.3*a})`],[b.big?4:3,`rgba(200,225,255,${0.8*a})`],[1.6,`rgba(255,255,255,${a})`]]){
      ctx.lineWidth=lw; ctx.strokeStyle=c; ctx.beginPath(); b.pts.forEach((p,j)=>j?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));
      for(const br of b.br) br.forEach((p,j)=>j?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.stroke(); }
    const R=b.big?55:38, lg=ctx.createRadialGradient(b.x,b.y,0,b.x,b.y,R); lg.addColorStop(0,`rgba(225,240,255,${0.7*a})`); lg.addColorStop(1,'rgba(200,220,255,0)');
    ctx.fillStyle=lg; ctx.beginPath(); ctx.arc(b.x,b.y,R,0,Math.PI*2); ctx.fill();
    ctx.restore();
    if(b.big && u<0.2) _psFillScreen(`rgba(210,225,255,${0.16*(1-u/0.2)})`);
  }
}
// ⚡💀 BỊ SÉT ĐÁNH: giật đùng đùng, chớp qua lại giữa "phim X-quang" (thân tối, lòi bộ xương trắng) và thân sáng loá xanh điện.
// Bộ xương dựng theo ĐÚNG hình avatar của con bị đánh: khung tối = hình bóng của nó; sọ đặt ở chỗ đầu (khối đặc nửa trên),
// ảnh cao thì có thêm cột sống + xương sườn + tay. Mọi nét xương bị cắt gọn trong hình bóng → không thò ra ngoài người.
// 🦴 (anh dặn 31/10) xương CHUẨN TỪNG MEME, không dùng chung: mỗi thân 1 bộ xương (Drooling 2 con = 2 bộ) · dáng ngang thì xương NẰM NGANG (Nyan...).
//    Tự nhận dạng theo hình bóng; meme đặc biệt khai ở WC_BONE: n = số thân · pose 'h' ngang / 'v' đứng / 's' chỉ sọ · head 'l'/'r' = đầu nằm bên nào.
const WC_BONE={ droolingcat:{n:2,pose:'v'}, nyancat:{pose:'h',head:'r'}, scaredhamster:{pose:'v'}, chonkydog:{pose:'h'}, azel:{pose:'v'} };
function _wcSkull(g,hx,hy,R){ const TAU=Math.PI*2;
  g.shadowColor='#8fdcff'; g.shadowBlur=R*0.3; g.fillStyle='#eef5ff'; g.strokeStyle='#eef5ff';
  g.beginPath(); g.ellipse(hx,hy-R*0.08,R,R*0.9,0,0,TAU); g.fill();                          // sọ
  g.beginPath(); g.ellipse(hx,hy+R*0.66,R*0.62,R*0.36,0,0,TAU); g.fill();                      // hàm
  g.shadowBlur=0; g.fillStyle='#0d2350';
  for(const s of [-1,1]){ g.beginPath(); g.ellipse(hx+s*R*0.38,hy+R*0.02,R*0.25,R*0.29,s*0.2,0,TAU); g.fill(); }   // hốc mắt
  g.beginPath(); g.moveTo(hx,hy+R*0.24); g.lineTo(hx-R*0.11,hy+R*0.46); g.lineTo(hx+R*0.11,hy+R*0.46); g.closePath(); g.fill();   // mũi
  g.strokeStyle='#0d2350'; g.lineWidth=Math.max(1,R*0.045);
  g.beginPath(); g.moveTo(hx-R*0.5,hy+R*0.68); g.lineTo(hx+R*0.5,hy+R*0.68); for(let i=-3;i<=3;i++){ g.moveTo(hx+i*R*0.14,hy+R*0.52); g.lineTo(hx+i*R*0.14,hy+R*0.86); } g.stroke(); }   // răng
function _wcBody(g,D,w,x0,x1,y0Lim,y1Lim,st,hint){ const on=(x,y)=>D[((y|0)*w+(x|0))*4+3]>128;
  let y0=1e9,y1=-1; for(let y=y0Lim|0;y<=y1Lim;y+=st) for(let x=x0|0;x<=x1;x+=st) if(on(x,y)){ if(y<y0)y0=y; if(y>y1)y1=y; }
  if(y1<0) return; const bw=x1-x0, bh=y1-y0, TAU=Math.PI*2;
  const pose=hint.pose||(bh>bw*1.15?'v':bw>bh*1.3?'h':'s');
  g.save(); g.globalCompositeOperation='source-atop'; g.lineCap='round';
  if(pose==='h'){   // ➡️ thân NGANG: sọ ở đầu, cột sống chạy ngang, sườn dọc, 4 chân chĩa xuống, đuôi
    const colH=x=>{ let n=0; for(let y=y0;y<=y1;y+=st) if(on(x,y)) n++; return n; }; let hl=0,hr=0; for(let i=0;i<6;i++){ hl+=colH(x0+bw*(0.04+i*0.04)); hr+=colH(x1-bw*(0.04+i*0.04)); }
    const dir=hint.head==='l'?-1:hint.head==='r'?1:(hr>=hl?1:-1), R=Math.min(bh*0.34,bw*0.2), hx=dir>0?x1-R*1.15:x0+R*1.15;
    const midY=x=>{ let a=0,n=0; for(let y=y0;y<=y1;y+=st) if(on(x,y)){ a+=y; n++; } return n?a/n:y0+bh/2; };
    const hy=midY(hx), sy=midY(x0+bw/2), tailX=dir>0?x0+bw*0.04:x1-bw*0.04;
    g.fillStyle='#eef5ff'; g.strokeStyle='#eef5ff'; g.shadowColor='#8fdcff'; g.shadowBlur=R*0.2;
    const sx0=hx-dir*R*0.95, len=Math.abs(tailX-sx0);
    for(let d=0;d<len;d+=R*0.26){ const x=sx0-dir*d; g.beginPath(); g.roundRect?g.roundRect(x-R*0.075,sy-R*0.12,R*0.15,R*0.24,R*0.05):g.rect(x-R*0.075,sy-R*0.12,R*0.15,R*0.24); g.fill(); }   // đốt sống
    g.lineWidth=R*0.12; const ribH=Math.min(bh*0.36,R*1.15);
    for(let i=0;i<6;i++){ const x=sx0-dir*(R*0.4+i*len*0.09); for(const s of [-1,1]){ g.beginPath(); g.moveTo(x,sy); g.quadraticCurveTo(x-dir*R*0.25,sy+s*ribH*0.9,x-dir*R*0.45,sy+s*ribH*0.75); g.stroke(); } }   // xương sườn
    g.lineWidth=R*0.15; for(const u of [0.2,0.32,0.72,0.84]){ const x=sx0-dir*len*u; g.beginPath(); g.moveTo(x,sy+R*0.2); g.lineTo(x+dir*R*0.12,y1-R*0.08); g.stroke(); }   // 4 chân
    _wcSkull(g,hx,hy,R); g.restore(); return; }
  // ⬆️ thân ĐỨNG (hoặc chỉ sọ nếu dáng gần vuông): tâm đầu = trọng tâm nửa trên
  let sx=0,n=0; for(let y=y0;y<y0+bh*0.45;y+=st) for(let x=x0|0;x<=x1;x+=st) if(on(x,y)){ sx+=x; n++; }
  const hx=n?sx/n:x0+bw/2, tall=pose==='v', R=tall?Math.min(bw*0.36,bh*0.2):Math.min(bw*0.34,bh*0.34), hy=tall?y0+R*1.2:y0+bh*0.44;
  _wcSkull(g,hx,hy,R);
  const top=hy+R*1.02, room=y1-top;
  if(tall && room>R*0.9){
    g.shadowColor='#8fdcff'; g.shadowBlur=R*0.2; g.fillStyle='#eef5ff'; g.strokeStyle='#eef5ff';
    for(let y=top;y<y1-R*0.15;y+=R*0.24){ g.beginPath(); g.roundRect?g.roundRect(hx-R*0.12,y,R*0.24,R*0.15,R*0.05):g.rect(hx-R*0.12,y,R*0.24,R*0.15); g.fill(); }   // đốt sống
    const rw=Math.min(bw*0.42,R*1.35); g.lineWidth=R*0.12;
    for(let i=0;i<5 && top+R*0.35+i*R*0.3<y1-R*0.4;i++){ const y=top+R*0.35+i*R*0.3, ww=rw*(1-i*0.08);   // xương sườn
      for(const s of [-1,1]){ g.beginPath(); g.moveTo(hx,y); g.quadraticCurveTo(hx+s*ww,y-R*0.05,hx+s*ww*0.92,y+R*0.28); g.stroke(); } }
    if(bw>R*2.4) for(const s of [-1,1]){ g.lineWidth=R*0.14; g.beginPath(); g.moveTo(hx+s*R*0.9,top+R*0.15); g.lineTo(hx+s*Math.min(bw*0.48,R*1.7),Math.min(y1,top+R*1.6)); g.stroke(); }   // tay
    if(room>R*2.6){ const py=Math.min(y1-R*0.3,top+R*2.2); g.beginPath(); g.ellipse(hx,py,R*0.55,R*0.25,0,0,TAU); g.fill(); }   // xương chậu
  }
  g.restore(); }
function _wcBones(g,D,w,cr,hint){ hint=hint||{};
  const st=Math.max(1,Math.floor(cr.sw/140)); let x0=1e9,y0=1e9,x1=-1,y1=-1;
  for(let y=cr.sy|0;y<cr.sy+cr.sh;y+=st) for(let x=cr.sx|0;x<cr.sx+cr.sw;x+=st) if(D[(y*w+x)*4+3]>128){ if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; }
  if(x1<0) return;
  if(hint.n===2){ let cut=(x0+x1)/2, best=1e9;   // tách 2 thân ở cột ÍT điểm ảnh nhất quanh giữa hình
    for(let x=x0+(x1-x0)*0.35|0;x<=x0+(x1-x0)*0.65;x+=st){ let c=0; for(let y=y0;y<=y1;y+=st) if(D[(y*w+x)*4+3]>128) c++; if(c<best){ best=c; cut=x; } }
    _wcBody(g,D,w,x0,cut,y0,y1,st,hint); _wcBody(g,D,w,cut,x1,y0,y1,st,hint); return; }
  _wcBody(g,D,w,x0,x1,y0,y1,st,hint); }
function _wcXray(img,type){
  if(img._wcXr) return img._wcXr;
  const src=_stickerMask(img), w=src.naturalWidth||src.width, h=src.naturalHeight||src.height;
  if(!w || !h) return null;
  const c=document.createElement('canvas'); c.width=w; c.height=h; const g=c.getContext('2d'); g.drawImage(src,0,0);
  let D; try{ D=g.getImageData(0,0,w,h).data; }catch(e){ return null; }
  g.globalCompositeOperation='source-atop'; g.fillStyle='#0d2350'; g.fillRect(0,0,w,h);
  const cells=((img._frames||1)>1) ? Array.from({length:img._frames},(_,k)=>{ const fw=w/img._cols, fh=h/img._rows; return {sx:(k%img._cols)*fw, sy:Math.floor(k/img._cols)*fh, sw:fw, sh:fh}; })
                                   : [img._crop||{sx:0,sy:0,sw:w,sh:h}];
  for(const cr of cells) _wcBones(g,D,w,cr,WC_BONE[type]);
  return img._wcXr=c;
}
function _wcGlow(img){
  if(img._wcGl) return img._wcGl;
  const src=_stickerMask(img), w=src.naturalWidth||src.width, h=src.naturalHeight||src.height; if(!w||!h) return src;
  const c=document.createElement('canvas'); c.width=w; c.height=h; const g=c.getContext('2d'); g.drawImage(src,0,0);
  g.globalCompositeOperation='source-atop'; g.fillStyle='#a8ecff'; g.fillRect(0,0,w,h);
  return img._wcGl=c;
}
// gọi trong Fighter.draw() — ĐANG ở hệ toạ độ của thân (đã lật/nhún), ngay sau khi vẽ avatar
function _wcDrawZap(u,img,sx,sy,sw,sh,dw,dh){
  const base=(u._biteHoles&&u._biteHoles.length) ? _biteMask(u,img) : img;
  const ph=Math.floor(performance.now()/60)%3;
  ctx.save();
  ctx.translate((Math.random()-0.5)*3,(Math.random()-0.5)*3);   // giật bần bật
  if(ph<2){ const xr=_wcXray(base,u.type); if(xr) ctx.drawImage(xr,sx,sy,sw,sh,-dw/2,-dh/2,dw,dh); }
  else { ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=0.6; ctx.drawImage(_wcGlow(base),sx,sy,sw,sh,-dw/2,-dh/2,dw,dh); }
  ctx.restore();
  // tia điện chạy loằng ngoằng quanh người
  ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.lineJoin='round'; ctx.lineCap='round';
  for(let k=0;k<3;k++){ const a0=Math.random()*Math.PI*2, pts=[];
    for(let i=0;i<6;i++){ const a=a0+i*0.32, rr=0.5+Math.random()*0.12; pts.push([Math.cos(a)*dw*rr,Math.sin(a)*dh*rr]); }
    for(const [lw,c] of [[3,'rgba(120,200,255,0.55)'],[1.2,'rgba(240,250,255,0.95)']]){ ctx.lineWidth=lw; ctx.strokeStyle=c; ctx.beginPath(); pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.stroke(); } }
  ctx.restore();
}
