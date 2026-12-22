// ===================== 🐕🦊 BIBILABU — làm lại 27/11 (anh): HỢP ĐỒNG QUỶ CÁO kiểu Aki Hayakawa (Chainsaw Man), hô "KON!" =====================
// • Cận chiến: chém DAO 45 / 1s (giữ dao cả trận) (vệt chém dao phay vẽ bằng code). Còn KHIÊN thì 25% CHẶN đòn: giật lùi + tiếng keng + tia lửa ở khiên (ảnh gốc).
// • Mỗi 5s: ĐỨNG LẠI, bàn tay làm DẤU CÁO hiện ở chỗ địch, vẽ 1 vòng quanh nó → LỖ TRIỆU HỒI, hô "KON!" → bộ phận DOGE KHỔNG LỒ (vẽ kiểu Quỷ Cáo) đánh 200.
//   Trả giá (đúng nguyên tác: Quỷ Cáo đòi 1 phần cơ thể; anh đổi 28/11): mỗi lần hiến 1 MIẾNG THỊT (khoét trên người, _biteHoles) + 50 máu — giữ DAO cả trận.
//   Lần 1–2 là CHÂN Doge đập xuống, từ lần 3 ĐẦU Doge lao ra HÚC. Chiêu cuối (nuốt chửng) mới hiến KHIÊN.
//   Địch < 200 máu lúc gọi → ĐẦU Doge HÁ MÕM trồi lên từ lỗ, ngoạm NUỐT CHỬNG địch (biến mất luôn, _susEject).
const BB_TPS=60*GAME_SPEED*TIME_SCALE;
const BB_MELEE_DMG=45, BB_MELEE_CD=Math.round(1.0*BB_TPS), BB_BLOCK_P=0.25, BB_BLOCK_T=Math.round(0.4*BB_TPS), BB_MELEE_KB=3;
const BB_SUM_CD=Math.round(5*BB_TPS), BB_VOICE_AT=Math.round(2*BB_TPS), BB_SUM_FIRST=Math.round(2.5*BB_TPS), BB_SUM_DMG=200, BB_SWALLOW_HP=200, BB_FLESH_HP=50;
const BB_SIGN_T=Math.round(0.9*BB_TPS), BB_KON_T=Math.round(0.5*BB_TPS), BB_PAY_T=Math.round(0.45*BB_TPS);
const BB_PAW_T=Math.round(0.9*BB_TPS), BB_PAW_HIT=Math.round(0.28*BB_TPS), BB_HEAD_T=Math.round(0.9*BB_TPS), BB_HEAD_IN=Math.round(0.22*BB_TPS), BB_HEAD_HIT=Math.round(0.42*BB_TPS),
      BB_SW_T=Math.round(1.4*BB_TPS), BB_SW_RISE=Math.round(0.35*BB_TPS), BB_SW_CLOSE=Math.round(0.5*BB_TPS);
const BB_HEAD_SC=1.25;   // (anh 28/11) đầu Doge to thêm 25% (chỉ phần NHÌN: đầu húc + đầu há mõm / ngậm)
const BB_IMG={}; for(const n of ['NOSHIELD','NOWEAPON','ATK_NOSHIELD','HEAD','HEAD_OPEN','PAW','HAND','SHIELD','KNIFE']){ const im=new Image(); im._noMask=true; im.onload=()=>{ im._full={sx:0,sy:0,sw:im.naturalWidth,sh:im.naturalHeight}; }; im.src='assets/img/bibilabu/BB_'+n+'.webp'; BB_IMG[n]=im; }
const _bbOk=im=>!!(im && im.complete && im.naturalWidth>0);
let bbSum=[], bbFx=[];
const BB_FLESH_AT=[[0.66,0.36],[0.75,0.54],[0.60,0.52],[0.71,0.70],[0.55,0.31],[0.79,0.38],[0.65,0.62]];   // toạ độ trong khung cắt ảnh gốc — chỉ LƯNG / đỉnh thân, tránh mặt
function _bbS(f){ return f._bb||(f._bb={shield:true, knife:true, cd:BB_SUM_FIRST, n:0, cast:null, mcd:0, blk:0}); }
function _bbFoeOk(o,f){ return o && o.team!==f.team && !o.dead && o.hp>0 && !_sdGone(o); }
function _bbTarget(f){ let e=null, bd=1e9; for(const o of fighters){ if(!_bbFoeOk(o,f)) continue; const d=Math.hypot(o.x-f.x,o.y-f.y); if(d<bd){ bd=d; e=o; } } return e; }
// ⏱️ gọi trong _updateCore mỗi tick
function _bbTick(f){ const B=_bbS(f); if(f.dead) return;
  if(B.blk>0) B.blk--; if(B.mcd>0) B.mcd--;
  if(B.cast) return;   // đang làm dấu cáo: đứng yên (khoá ở moveLogic), không chém
  if(B.cd>0) B.cd--;
  if(B.cd===BB_VOICE_AT) playSample('bibilabu_sound',0.9);   // 🔊 (anh 28/11) hô "bibilabu" ở mốc cố định giữa 2 lần KON (~3.4s sau KON trước, 2.5s trước KON sau) → không đè chữ KON
  if(B.cd<=0 && !f._isHardCC()){ const e=_bbTarget(f); if(e) _bbCastStart(f,B,e); } }
function _bbCastStart(f,B,e){ B.n++;
  const kind = e.hp<BB_SWALLOW_HP ? 'swallow' : (B.n<=2 ? 'paw' : 'head');
  const pay = (kind==='swallow' && B.shield) ? 'shield' : 'flesh';   // (anh 28/11) không hiến dao nữa: lần nào cũng hiến MIẾNG THỊT, chỉ chiêu cuối (nuốt chửng) mới hiến KHIÊN
  B.cd = BB_SUM_CD;
  const S={f, e, kind, pay, ph:'sign', t:0, x:e.x, y:e.y, r:Math.max(34,(e.size||40)*(kind==='swallow'?1.6:1.25)), dir:(e.x>=f.x?1:-1)};
  bbSum.push(S); B.cast=S; f.vx=0; f.vy=0; f._lastFacingLeft=e.x<f.x; }
// 💸 trả giá lúc hô KON: khiên / dao bay vào lỗ · hoặc 1 miếng thịt + 50 máu
function _bbPay(S){ const f=S.f, B=_bbS(f), fc=f._lastFacingLeft?-1:1;
  if(S.pay==='shield'){ B.shield=false; bbFx.push({k:'pay',im:'SHIELD',x0:f.x-fc*f.size*0.75,y0:f.y-f.size*0.1,S,t:0,T:BB_PAY_T,h:f.size*0.9}); }
  else if(S.pay==='knife'){ B.knife=false; bbFx.push({k:'pay',im:'KNIFE',x0:f.x+fc*f.size*0.8,y0:f.y-f.size*0.35,S,t:0,T:BB_PAY_T,h:f.size*1.0}); }
  else { const hs=(f._biteHoles||(f._biteHoles=[])); const p=BB_FLESH_AT[hs.length%BB_FLESH_AT.length];
    if(hs.length<BB_FLESH_AT.length) hs.push({x:p[0],y:p[1],r:0.045,sd:hs.length*7.3+1});
    bbFx.push({k:'meat',x0:f.x,y0:f.y-f.size*0.1,S,t:0,T:BB_PAY_T});
    spawnParticles(f.x,f.y,'#b71c1c',10,false,false);
    floatTexts.push({x:f.x,y:f.y-f.size-26,text:'-'+BB_FLESH_HP,color:'#ff5252',life:44,big:true});
    f.hp-=BB_FLESH_HP; if(f.hp<=0){ f.hp=1; _forceKill(f,null); } } }
function _bbHitArea(S,x,y,R,kb){ const f=S.f; let n=0;
  for(const o of [...fighters.filter(u=>_bbFoeOk(u,f)), ..._summonFoes(f.team)]){ const d=Math.hypot(o.x-x,o.y-y); if(d>R+(o.size||20)) continue;
    if(fighters.includes(o)) o.takeDamage(BB_SUM_DMG,f); else _summonTakeDamage(o,BB_SUM_DMG,f);
    const a=Math.atan2(o.y-y,o.x-x)||0, ka=kb.a!=null?kb.a:a; o.vx=Math.cos(ka)*kb.v; o.vy=Math.sin(ka)*kb.v; n++; }
  return n; }
// 🌍 tick thế giới (sau _bounceFighters)
function _bbWorldTick(){
  for(let i=bbSum.length-1;i>=0;i--){ const S=bbSum[i], f=S.f, B=f && f._bb; S.t++;
    if(S.ph==='sign'){
      if(!f || f.dead){ if(B) B.cast=null; bbSum.splice(i,1); continue; }
      if(!_bbFoeOk(S.e,f)){ const e2=_bbTarget(f); if(!e2){ B.cast=null; bbSum.splice(i,1); continue; } S.e=e2; }
      S.x=S.e.x; S.y=S.e.y; f.vx=0; f.vy=0;   // vòng triệu hồi bám theo địch
      if(S.t===BB_KON_T){ playSample('bb_kon',1.0); floatTexts.push(_ftFollow({x:f.x,y:f.y-f.size-22,text:'KON!',color:'#ffcc80',life:50,big:true},f)); _bbPay(S); }
      if(S.t>=BB_SIGN_T){ S.ph=S.kind; S.t=0; B.cast=null; S.dir=(S.e.x>=f.x?1:-1);
        if(S.kind==='head'){ const hh=Math.max(90,(S.e.size||40)*2.6); S.hh=hh; S.hx0=S.e.x-S.dir*hh*2.6; S.hy=S.e.y-(S.e.size||40)*0.15; spawnParticles(S.hx0,S.hy,'#3a3440',14,false,false); playSample('se_whoosh_fast',0.6); }
        if(S.kind==='swallow'){ S.e.vx=0; S.e.vy=0; S.e.stun=Math.max(S.e.stun||0,BB_SW_CLOSE+4); addShake(4,10); } }
      continue; }
    const e=S.e, alive=_bbFoeOk(e,f||{team:-1});
    if(S.kind==='paw'){
      if(S.t<BB_PAW_HIT && alive){ S.x=e.x; S.y=e.y; }   // chân đuổi theo địch tới lúc đập
      if(S.t===BB_PAW_HIT){ _bbHitArea(S,S.x,S.y,S.r*0.9,{v:6}); playSample('hit_heavy',0.9,0.5); playSample('se_punch_heavy',0.6,0.35); addShake(10,14);
        bbFx.push({k:'dust',x:S.x,y:S.y,r:S.r,t:0,T:22}); }
      if(S.t>=BB_PAW_T){ bbSum.splice(i,1); } continue; }
    if(S.kind==='head'){
      if(alive && S.t<BB_HEAD_HIT){ S.tx=e.x; S.ty=e.y-(e.size||40)*0.15; }
      if(S.t===BB_HEAD_HIT){ _bbHitArea(S,S.tx,S.ty+(e.size||40)*0.15,(S.hh||90)*0.55,{v:16,a:S.dir>0?0:Math.PI}); playSample('se_super_hit',0.9,0.6); playSample('hit_heavy',0.7,0.4); addShake(12,16); hitStopFrames=Math.max(hitStopFrames,6);
        bbFx.push({k:'ramhit',x:S.tx,y:S.ty,dir:S.dir,s:S.hh,t:0,T:18}); }
      if(S.t>=BB_HEAD_T){ bbSum.splice(i,1); } continue; }
    if(S.kind==='swallow'){
      if(S.t<BB_SW_CLOSE && alive){ e.vx=0; e.vy=0; S.x=e.x; S.y=e.y; }
      if(S.t===BB_SW_CLOSE){ playSample('se_punch_heavy',1.0,0.45); playSample('hit_heavy',0.8,0.4); addShake(14,18); hitStopFrames=Math.max(hitStopFrames,8);
        if(alive){ e._fellAway=true; _susEject(e,f); } floatTexts.push({x:S.x,y:S.y-S.r*1.6,text:'GULP',color:'#ffcc80',life:50,big:true}); }
      if(S.t>=BB_SW_T){ bbSum.splice(i,1); } continue; } }
  for(let i=bbFx.length-1;i>=0;i--){ if(++bbFx[i].t>=bbFx[i].T) bbFx.splice(i,1); } }
// 🛡️ 25% chặn đòn khi còn khiên (gọi đầu takeDamage) — trả true = đã chặn
function _bbBlock(f,dmg,attacker,isBurn,isDot){ const B=f._bb; if(!B || !B.shield || B.cast || !(dmg>0) || isBurn || isDot || !attacker || attacker===f) return false;
  if(_susEjectKill || _killSilent || _smExecKill) return false;
  if(f._bbBlkTick===tick) return true; if(Math.random()>=BB_BLOCK_P) return false;
  f._bbBlkTick=tick; B.blk=BB_BLOCK_T; const ax=(attacker.x!=null?attacker.x:f.x), ay=(attacker.y!=null?attacker.y:f.y), a=Math.atan2(ay-f.y,ax-f.x);
  playSample('bb_keng',0.8,0.4); addShake(3,5); f.vx=-Math.cos(a)*5; f.vy=-Math.sin(a)*5;   // giật lùi khỏi đòn (ảnh gốc, không vẽ tư thế mới — anh bỏ ảnh GPT giơ khiên 27/11)
  bbFx.push({k:'block',f,a,t:0,T:24}); floatTexts.push(_ftFollow({x:f.x,y:f.y-f.size-14,text:'BLOCK',color:'#e0e0e0',life:30},f));
  return true; }
// 🔪 chém (gọi trong doAbility khi địch trong tầm)
function _bbMelee(f,e,dist){ const B=_bbS(f); if(!B.knife || B.cast || B.mcd>0 || f._isHardCC()) return;
  if(dist>=f.size+e.size+MELEE_REACH) return;
  B.mcd=BB_MELEE_CD; const a=Math.atan2(e.y-f.y,e.x-f.x);
  e.takeDamage(BB_MELEE_DMG,f); e.vx=Math.cos(a)*BB_MELEE_KB; e.vy=Math.sin(a)*BB_MELEE_KB;
  f.actionState='attack'; f.actionTimer=16; f.attackAvatarTimer=16; f._lastFacingLeft=e.x<f.x;
  bbFx.push({k:'slash',f,e,a,t:0,T:12,s:Math.max(f.size,e.size||20)}); addShake(3,5); }
// 🖼️ ảnh theo trạng thái (dùng CHUNG khung cắt với ảnh gốc → đổi ảnh không nhảy cỡ) — null = dùng ảnh mặc định
function _bbFrame(f,img,base,atkBase){ const B=f._bb; if(!B) return null;
  // (anh 05/12 "lỗi hiến tế") ảnh mất khiên / mất dao (400–500px) cùng bố cục ảnh gốc (1024px) → khung cắt của ảnh gốc phải CO theo tỉ lệ,
  //   trước gán thẳng → cắt lố ra ngoài ảnh, Bibilabu chỉ còn 1 vệt mỏng méo sau khi hiến khiên / dao.
  const pick=(im,b)=>{ if(!_bbOk(im) || !b) return null; if(!im._crop){ const c=b._crop||computeCropBox(b); if(!c) return null;
    const k=im.naturalWidth/(c.iw||b.naturalWidth||im.naturalWidth), o=computeCropBox(im);   // + gộp khung của chính ảnh này → không lẹm mép (co tỉ lệ lệch ~2px)
    let x0=c.sx*k, y0=c.sy*k, x1=(c.sx+c.sw)*k, y1=(c.sy+c.sh)*k; if(o){ x0=Math.min(x0,o.sx); y0=Math.min(y0,o.sy); x1=Math.max(x1,o.sx+o.sw); y1=Math.max(y1,o.sy+o.sh); }
    x0=Math.floor(x0); y0=Math.floor(y0); im._crop={sx:x0, sy:y0, sw:Math.ceil(x1)-x0, sh:Math.ceil(y1)-y0, iw:im.naturalWidth, ih:im.naturalHeight}; } return im; };
  if(!B.knife) return pick(BB_IMG.NOWEAPON,base);
  if(!B.shield) return (img===atkBase && atkBase) ? pick(BB_IMG.ATK_NOSHIELD,atkBase) : pick(BB_IMG.NOSHIELD,base);
  return null; }
// 🕳️ lỗ triệu hồi: đen sâu, vành cam nhạt (màu lông Doge) — vành được BÀN TAY vẽ dần theo vòng
function _bbHole(x,y,r,open,arc){ if(r<2) return; const ry=r*0.62;
  ctx.save();
  if(open>0){ const g=ctx.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,`rgba(8,4,10,${0.95*open})`); g.addColorStop(0.75,`rgba(20,10,18,${0.85*open})`); g.addColorStop(1,'rgba(20,10,18,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.ellipse(x,y,r*open,ry*open,0,0,Math.PI*2); ctx.fill(); }
  ctx.lineCap='round'; ctx.lineWidth=Math.max(2,r*0.07); ctx.strokeStyle='rgba(255,183,77,0.9)';
  ctx.beginPath(); ctx.ellipse(x,y,r,ry,0,-Math.PI/2,-Math.PI/2+arc); ctx.stroke();
  ctx.lineWidth=Math.max(1,r*0.025); ctx.strokeStyle='rgba(255,241,210,0.8)'; ctx.beginPath(); ctx.ellipse(x,y,r*0.96,ry*0.96,0,-Math.PI/2,-Math.PI/2+arc); ctx.stroke();
  ctx.restore(); }
function _bbImg(im,cx,cy,w,h,flip,alpha,rot){ if(!_bbOk(im)) return; ctx.save(); ctx.globalAlpha=Math.max(0,Math.min(1,alpha)); ctx.translate(cx,cy); if(rot) ctx.rotate(rot); if(flip) ctx.scale(-1,1); ctx.drawImage(im,-w/2,-h/2,w,h); ctx.restore(); }
// DƯỚI meme: lỗ + đầu Doge há mõm trồi lên (địch vẽ ĐÈ lên → như đang nằm trong miệng)
function _bbDrawUnder(){
  for(const S of bbSum){ const t=S.t;
    if(S.ph==='sign'){ const k=Math.min(1,t/BB_SIGN_T); _bbHole(S.x,S.y,S.r,Math.max(0,(k-0.75)/0.25),k*Math.PI*2); continue; }
    if(S.kind==='paw'){ const op=t<BB_PAW_T-10?1:(BB_PAW_T-t)/10, sh=Math.min(1,t/BB_PAW_HIT); _bbHole(S.x,S.y,S.r,op,Math.PI*2*op);
      ctx.save(); ctx.globalAlpha=0.45*sh*op; ctx.fillStyle='#000'; ctx.beginPath(); ctx.ellipse(S.x,S.y,S.r*0.7*sh,S.r*0.35*sh,0,0,Math.PI*2); ctx.fill(); ctx.restore(); continue; }
    if(S.kind==='head'){ continue; }
    if(S.kind==='swallow'){ const close=t>=BB_SW_CLOSE, op=close?Math.max(0,1-(t-BB_SW_CLOSE)/(BB_SW_T-BB_SW_CLOSE)):1; _bbHole(S.x,S.y,S.r,op,Math.PI*2*op);
      if(!close && _bbOk(BB_IMG.HEAD_OPEN)){ const k=Math.min(1,t/BB_SW_RISE), e2=1-Math.pow(1-k,3), H=S.r*2.6, W=H*BB_IMG.HEAD_OPEN.naturalWidth/BB_IMG.HEAD_OPEN.naturalHeight;
        // miệng (~0.3w, 0.6h trong ảnh) trùm đúng chỗ địch; trồi lên từ lỗ (to dần, nhô lên)
        const sc=(0.35+0.65*e2)*BB_HEAD_SC, fl=S.dir<0, mx=(fl?-1:1)*(0.30-0.5)*W*sc, my=(0.60-0.5)*H*sc;
        _bbImg(BB_IMG.HEAD_OPEN,S.x-mx,S.y-my+(1-e2)*S.r*0.5,W*sc,H*sc,fl,Math.min(1,k*2),0); } } } }
// TRÊN meme: tay dấu cáo · chân Doge · đầu húc · đầu ngậm miệng · khiên/dao/thịt bay vào lỗ · chém · chặn
function _bbDrawOver(){
  for(const S of bbSum){ const t=S.t;
    if(S.ph==='sign'){ const k=Math.min(1,t/BB_SIGN_T), a=-Math.PI/2+k*Math.PI*2, hx=S.x+Math.cos(a)*S.r, hy=S.y+Math.sin(a)*S.r*0.62, im=BB_IMG.HAND;
      if(_bbOk(im)){ const h=Math.max(40,S.r*1.25), w=h*im.naturalWidth/im.naturalHeight, pop=Math.min(1,t/6), fade=k>0.85?(1-k)/0.15:1; _bbImg(im,hx,hy-h*0.45,w*pop,h*pop,S.f && S.f.x>S.x,fade,Math.sin(t*0.3)*0.08); }
      continue; }
    if(S.kind==='paw' && _bbOk(BB_IMG.PAW)){ const im=BB_IMG.PAW, H=S.r*3.4, W=H*im.naturalWidth/im.naturalHeight;
      let k=Math.min(1,t/BB_PAW_HIT), y=S.y-H*0.42-(1-k*k)*(H*1.4), al=Math.min(1,t/5);
      if(t>BB_PAW_HIT+8){ const u=(t-BB_PAW_HIT-8)/(BB_PAW_T-BB_PAW_HIT-8); y-=u*u*H*0.6; al=1-u; }
      const sq=(t>=BB_PAW_HIT && t<BB_PAW_HIT+5)?0.08:0;
      _bbImg(im,S.x,y,W*(1+sq),H*(1-sq),S.dir<0,al,0);
      if(al>0.2){ ctx.save(); ctx.globalAlpha=0.35*al; ctx.fillStyle='#2b2530'; for(let j=0;j<5;j++){ const sx=S.x+(_skH(j*31+S.x)-0.5)*W*0.7, sy=y-H*0.5+_skH(j*17+t)*H*0.12; ctx.beginPath(); ctx.arc(sx,sy,W*0.18*(0.6+_skH(j+9)),0,Math.PI*2); ctx.fill(); } ctx.restore(); }   // khói ở đầu chân
      continue; }
    if(S.kind==='head' && _bbOk(BB_IMG.HEAD)){ const im=BB_IMG.HEAD, H=(S.hh||90)*BB_HEAD_SC, W=H*im.naturalWidth/im.naturalHeight, d=S.dir, tx=(S.tx!=null?S.tx:S.x), ty=(S.ty!=null?S.ty:S.y);
      const xHit=tx-d*W*0.30; let cx, al=1, sc=1;
      if(t<BB_HEAD_IN){ const k=t/BB_HEAD_IN; cx=S.hx0; al=k; sc=0.8+0.2*k; }
      else if(t<BB_HEAD_HIT){ const k=(t-BB_HEAD_IN)/(BB_HEAD_HIT-BB_HEAD_IN); cx=S.hx0+(xHit-S.hx0)*k*k; }
      else { const u=(t-BB_HEAD_HIT)/(BB_HEAD_T-BB_HEAD_HIT); cx=xHit+d*W*0.25*Math.sqrt(u); al=1-u*u; sc=1+0.1*u; }
      if(t>=BB_HEAD_IN && t<BB_HEAD_HIT){ ctx.save(); ctx.globalAlpha=0.5; ctx.strokeStyle='rgba(255,236,200,0.8)'; ctx.lineWidth=2; for(let j=0;j<6;j++){ const yy=ty-H*0.4+j*H*0.16, L=W*(0.5+_skH(j*13+t)*0.5); ctx.beginPath(); ctx.moveTo(cx-d*W*0.35,yy); ctx.lineTo(cx-d*(W*0.35+L),yy); ctx.stroke(); } ctx.restore(); }   // vạch tốc độ sau gáy
      _bbImg(im,cx,ty-H*0.05,W*sc,H*sc,d>0,al,0); continue; }
    if(S.kind==='swallow' && t>=BB_SW_CLOSE && _bbOk(BB_IMG.HEAD)){ const im=BB_IMG.HEAD, u=(t-BB_SW_CLOSE)/(BB_SW_T-BB_SW_CLOSE), H=S.r*2.4*BB_HEAD_SC, W=H*im.naturalWidth/im.naturalHeight, fl=S.dir<0;
      const sc=1-0.65*u*u, mx=(fl?-1:1)*(0.15-0.5)*W*sc, my=(0.62-0.5)*H*sc, bob=t<BB_SW_CLOSE+6?Math.sin((t-BB_SW_CLOSE)/6*Math.PI)*S.r*0.12:0;   // ngậm miệng (nhai 1 cái) rồi chìm xuống lỗ
      _bbImg(im,S.x-mx,S.y-my+u*S.r*0.6-bob,W*sc,H*sc,fl,1-u*u,0); } }
  for(const q of bbFx){ const u=q.t/q.T;
    if(q.k==='pay' || q.k==='meat'){ const S=q.S, ex=S.x, ey=S.y, e2=u*u*(3-2*u), x=q.x0+(ex-q.x0)*e2, y=q.y0+(ey-q.y0)*e2-Math.sin(u*Math.PI)*60;
      if(q.k==='pay'){ const im=BB_IMG[q.im]; if(_bbOk(im)){ const h=q.h*(1-0.7*u), w=h*im.naturalWidth/im.naturalHeight; _bbImg(im,x,y,w,h,false,1-Math.max(0,(u-0.8)/0.2),u*Math.PI*3); } }
      else { ctx.save(); ctx.globalAlpha=1-Math.max(0,(u-0.8)/0.2); ctx.fillStyle='#c62828'; ctx.beginPath(); ctx.ellipse(x,y,7*(1-0.5*u),5*(1-0.5*u),u*6,0,Math.PI*2); ctx.fill(); ctx.fillStyle='#f8bbd0'; ctx.beginPath(); ctx.ellipse(x-2,y-1,3*(1-0.5*u),2*(1-0.5*u),0,0,Math.PI*2); ctx.fill(); ctx.restore(); }
      continue; }
    if(q.k==='dust'){ ctx.save(); ctx.globalAlpha=0.7*(1-u); ctx.strokeStyle='#d7ccc8'; ctx.lineWidth=Math.max(2,q.r*0.12*(1-u)); ctx.beginPath(); ctx.ellipse(q.x,q.y,q.r*(1+u*1.4),q.r*0.62*(1+u*1.4),0,0,Math.PI*2); ctx.stroke();
      ctx.fillStyle='#bcaaa4'; for(let j=0;j<8;j++){ const a=j/8*Math.PI*2, R=q.r*(1+u*1.6); ctx.beginPath(); ctx.arc(q.x+Math.cos(a)*R,q.y+Math.sin(a)*R*0.62,q.r*0.16*(1-u),0,Math.PI*2); ctx.fill(); } ctx.restore(); continue; }
    if(q.k==='ramhit'){ ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.strokeStyle=`rgba(255,236,200,${1-u})`; ctx.lineCap='round';
      for(let j=0;j<9;j++){ const a=(q.dir>0?0:Math.PI)+(j-4)*0.28, r0=q.s*0.15, r1=q.s*(0.45+0.5*u)*(0.7+0.3*_skH(j*7)); ctx.lineWidth=Math.max(2,q.s*0.05*(1-u)); ctx.beginPath(); ctx.moveTo(q.x+Math.cos(a)*r0,q.y+Math.sin(a)*r0); ctx.lineTo(q.x+Math.cos(a)*r1,q.y+Math.sin(a)*r1); ctx.stroke(); }
      if(u<0.3){ ctx.fillStyle=`rgba(255,255,255,${1-u/0.3})`; ctx.beginPath(); ctx.arc(q.x,q.y,q.s*0.25,0,Math.PI*2); ctx.fill(); } ctx.restore(); continue; }
    if(q.k==='slash'){ const f=q.f, s=q.s, cx=f.x+Math.cos(q.a)*f.size*0.9, cy=f.y+Math.sin(q.a)*f.size*0.9, sw=Math.min(1,u/0.45), al=u<0.5?1:1-(u-0.5)/0.5;   // 🔪 vệt DAO PHAY: lưỡi rộng quét 1 cung dày, sáng thép
      const a0=q.a-1.1, a1=a0+2.2*sw, R=s*1.25;
      ctx.save(); ctx.globalAlpha=al; ctx.beginPath(); ctx.arc(cx,cy,R,a0,a1); ctx.arc(cx+Math.cos(q.a)*s*0.25,cy+Math.sin(q.a)*s*0.25,R*0.78,a1,a0,true); ctx.closePath();
      const g=ctx.createRadialGradient(cx,cy,R*0.7,cx,cy,R); g.addColorStop(0,'rgba(176,190,197,0.0)'); g.addColorStop(0.6,'rgba(207,216,220,0.85)'); g.addColorStop(1,'rgba(255,255,255,1)'); ctx.fillStyle=g; ctx.fill();
      ctx.strokeStyle='rgba(55,71,79,0.9)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.arc(cx,cy,R,a0,a1); ctx.stroke(); ctx.restore(); continue; }
    if(q.k==='block'){ const f=q.f, x=f.x+Math.cos(q.a)*f.size*0.75, y=f.y+Math.sin(q.a)*f.size*0.5-f.size*0.15;   // 🛡️ KHIÊN TO che trước mặt (vẽ code) + tia lửa toé + loé trắng
      { const pop=u<0.25?0.55+0.6*(u/0.25):1.15-0.15*Math.min(1,(u-0.25)/0.2), al=u<0.6?0.92:0.92*(1-(u-0.6)/0.4), H=f.size*2.1*pop, Wd=H*0.78, sx=f.x+Math.cos(q.a)*f.size*0.55, sy=f.y-f.size*0.2;
        ctx.save(); ctx.translate(sx,sy); ctx.rotate(Math.cos(q.a)*0.12); ctx.globalAlpha=al;
        const P=()=>{ ctx.beginPath(); ctx.moveTo(-Wd/2,-H*0.42); ctx.quadraticCurveTo(0,-H*0.55,Wd/2,-H*0.42); ctx.lineTo(Wd/2,-H*0.05); ctx.quadraticCurveTo(Wd*0.42,H*0.32,0,H*0.5); ctx.quadraticCurveTo(-Wd*0.42,H*0.32,-Wd/2,-H*0.05); ctx.closePath(); };
        const g=ctx.createLinearGradient(0,-H/2,0,H/2); g.addColorStop(0,'rgba(144,164,174,0.55)'); g.addColorStop(1,'rgba(55,71,79,0.55)'); P(); ctx.fillStyle=g; ctx.fill();
        ctx.lineJoin='round'; ctx.lineWidth=Math.max(3,H*0.06); ctx.strokeStyle='rgba(212,160,23,0.95)'; P(); ctx.stroke();
        ctx.lineWidth=Math.max(1,H*0.015); ctx.strokeStyle='rgba(255,236,179,0.9)'; P(); ctx.stroke();
        ctx.fillStyle='rgba(255,213,79,0.9)'; ctx.beginPath(); for(let j=0;j<8;j++){ const aa=j/8*Math.PI*2-Math.PI/2, rr=j%2?H*0.05:H*0.17; j?ctx.lineTo(Math.cos(aa)*rr,-H*0.02+Math.sin(aa)*rr):ctx.moveTo(Math.cos(aa)*rr,-H*0.02+Math.sin(aa)*rr); } ctx.closePath(); ctx.fill();   // sao vàng giữa khiên (như khiên gốc)
        if(u<0.3){ ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=0.7*(1-u/0.3); P(); ctx.fillStyle='#fffde7'; ctx.fill(); }
        ctx.restore(); }
      ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.lineCap='round';
      if(u<0.35){ ctx.fillStyle=`rgba(255,250,230,${0.9*(1-u/0.35)})`; ctx.beginPath(); ctx.ellipse(x,y,f.size*0.32,f.size*0.45,q.a,0,Math.PI*2); ctx.fill(); }
      for(let j=0;j<7;j++){ const a=q.a+(j-3)*0.35+(_skH(j*11+f.x)-0.5)*0.3, r0=f.size*(0.2+0.6*u), r1=r0+f.size*0.35*(1-u); ctx.strokeStyle=`rgba(255,${200+j*7},120,${1-u})`; ctx.lineWidth=2;
        ctx.beginPath(); ctx.moveTo(x+Math.cos(a)*r0,y+Math.sin(a)*r0); ctx.lineTo(x+Math.cos(a)*r1,y+Math.sin(a)*r1); ctx.stroke(); }
      ctx.restore(); continue; } } }
