// ===================== ⚔️ CATVADER — THE FORCE: GIỮ ĐẠN GIỮA KHÔNG TRUNG =====================
// Kiểu VÙNG BẺ CONG THỜI GIAN (Twisted Timeflow của Zilean, Tốc Chiến) + Neo chặn đạn (Matrix):
// Mỗi 5s hồi 1 lượt. Có đạn địch bay vào vùng quanh người → toả AURA ĐỎ trong 1s, Catvader ĐỨNG YÊN (khỏi tự lao vào đạn).
// MỌI viên đạn địch đang ở / bay vào vùng đều ĐỨNG YÊN giữa không trung, đổi sang phe Catvader; hết 1s đẩy hết ngược về
// phía địch (bay nhanh hơn 35%, đúng dame gốc), rồi Catvader đi lại bình thường.
// Bắt được MỌI hệ đạn: mảng projectiles chung (kunai, Morse, Beluga, nốt nhạc...) giữ nguyên hình gốc; búa Stalin dùng chế độ
// "bị gạt ngược" sẵn có; các hệ riêng khác (CV_SYS: chảo, táo, hoa, mũi tên Loading, batarang, dao boomerang, cầu code Hecker,
// chữ Duolingo, đờm/mầm Cough Cat, lọ độc Sus Dog) → cuối khung hình CHỤP đúng hình viên đạn trên canvas (tách nền sân),
// gỡ khỏi hệ cũ, thay bằng 1 viên đạn của Catvader mang đúng hình đó. Không bắt quả đất Gary / liềm Stalin (vật nảy cả trận, mất là hỏng skill).
const CV_FORCE_CD=300, CV_FORCE_HOLD=60, CV_FORCE_SPD=1.35, CV_SLOW=0.0005;   // 5s hồi · vùng mở 1s (anh dặn 3/11; rộng 1/4 diện tích sân, xem _cvR) · đẩy về nhanh hơn 35% · trong vùng ĐỨNG YÊN (0.0005 chứ không 0: giữ hướng mũi đạn)
const CV_SYS=[
  {arr:()=>cdvLobs,         dmg:o=>o.dmg, r:o=>o.r, pos:o=>({x:o.x, y:o.y-Math.sin(o.t/o.T*Math.PI)*o.h})},   // 🌱 quả thanh long băng của Crazy Dave Cat
  {arr:()=>stvShots,         dmg:o=>o.dmg||STV_PEARL_DMG},   // ⛏️ tên / ngọc Ender / khối ném của Steve
  {arr:()=>hsTa, ok:o=>o.ph==='fly', dmg:()=>HS.DMG2, r:o=>o.r},   // 🏋️ tạ ném của Huss Cat
  {arr:()=>cnPans,          dmg:()=>CN_PAN_DMG},
  {arr:()=>gdQi,            dmg:o=>o.dmg, r:o=>o.r, ang:o=>o.a},
  {arr:()=>lbBalls,         dmg:()=>LB_BALL_DMG, r:o=>o.r},   // 🏀 bóng rổ LeSunshine   // ⚔️ kiếm khí Gundam đỏ (Mechanic Cat mẫu 2)
  {arr:()=>apples,          ok:o=>!o._garyEarth && !o._stalinSickle, dmg:o=>o.dmg||70},
  {arr:()=>flowers,         dmg:o=>o.dmg||40},
  {arr:()=>loadingArrows,   ok:o=>!o._planted, dmg:()=>40, ang:o=>o.angle},
  {arr:()=>batRangs,        ok:o=>!o.stuck, dmg:()=>BR_DMG},
  {arr:()=>knifeBoomerangs, dmg:o=>o.dmg||60, r:o=>(o.size||60)*0.5},
  {arr:()=>heckerBolts,     dmg:o=>o.dmg||40},
  {arr:()=>cmBul,           dmg:()=>CM_MG_DMG, r:()=>4},   // 🎖️ đạn minigun Commander Cat
  {arr:()=>duoWords,        dmg:o=>o.dmg||35, r:o=>(o.r||11)*1.8},
  {arr:()=>coughBlobs,      dmg:()=>30, pos:o=>({x:o.x, y:o.y-Math.sin((1-o.t/o.tMax)*Math.PI)*20})},
  {arr:()=>coughGerms,      ok:o=>o.flyT>0, dmg:()=>20, pos:o=>({x:o.x, y:o.y-Math.sin((1-o.flyT/o.flyMax)*Math.PI)*24})},
  {arr:()=>vbBees,          ok:o=>o.st==='rush', dmg:()=>VB_STING, r:o=>o.size*1.7},   // 🐝 ong con Violin Bee (đang chờ ngoài mép thì chưa tính là đạn)
  {arr:()=>sdProjs,         ok:o=>o.hostile && !o._smBy && o.to, team:o=>o.src&&o.src.team, dmg:()=>40,
    pos:o=>{ const u=Math.min(1,o.t/o.T); return {x:o.from.x+(o.to.x-o.from.x)*u, y:o.from.y+(o.to.y-o.from.y)*u}; }},
];
let _cvWorldM=null;   // phép biến đổi WORLD → pixel canvas (chốt lúc vẽ lớp dưới meme) để chụp hình đạn cuối khung
const _cvR=()=>Math.sqrt(W*H/(4*Math.PI));   // vùng Force = hình tròn rộng đúng 1/4 diện tích sân
function _cvInZone(f,x,y){ return Math.hypot(x-f.x,y-f.y)<_cvR(); }
function _cvForceable(f,p){ return p.team!==f.team && !p._cvHeld && !p._cvForced && _cvInZone(f,p.x,p.y); }
// quét đạn địch trong vùng: grab=false chỉ hỏi "có không" (để kích hoạt), grab=true thì bắt luôn
function _cvScan(f,F,grab){ let any=false;
  for(const p of projectiles){ if(!_cvForceable(f,p)) continue; any=true; if(!grab) return true;
    const sp=Math.hypot(p.vx||0,p.vy||0)||6; p._cvHeld=true; p._cvSp=sp; p.vx*=CV_SLOW; p.vy*=CV_SLOW;   // vẫn trôi + giữ hướng mũi, chỉ chậm hẳn lại
    p.team=f.team; p.life=Math.max(p.life||0,CV_FORCE_HOLD+120); F.list.push(p); spawnParticles(p.x,p.y,'#ff1744',4,false,true); }
  for(const s of fighters){ if(s.type!=='stalincat' || s.dead || s.team===f.team || s._slHammerState!=='flying' || s._slHammerRefl || !_cvInZone(f,s._slHammerX,s._slHammerY)) continue;
    any=true; if(!grab) return true;   // ☭ búa: chế độ "bị gạt ngược" sẵn có → chỉ còn đập được chính Stalin, dame tính cho Catvader
    s._slHammerRefl=f; F.ham.push({s,sp:Math.hypot(s._slHammerVX,s._slHammerVY)||7}); s._slHammerVX*=CV_SLOW; s._slHammerVY*=CV_SLOW; }
  for(const S of CV_SYS){ let A; try{ A=S.arr(); }catch(e){ continue; } if(!A) continue;
    for(const o of A){ if(o._cvPend || (S.ok && !S.ok(o))) continue; const tm=S.team?S.team(o):o.team; if(tm===undefined || tm===f.team) continue;
      const P=S.pos?S.pos(o):o; if(!_cvInZone(f,P.x,P.y)) continue; any=true; if(!grab) return true;
      o._cvPend=true; F.pend.push({S,o}); } }   // chụp hình + đổi sang đạn Catvader ở CUỐI khung (sau khi mọi thứ đã vẽ xong)
  return any; }
function _cvForceTick(f){
  if((f._cvForceCD||0)>0) f._cvForceCD--;
  const F=f._cvForce;
  if(F){ F.t++;
    if(F.t<CV_FORCE_HOLD) _cvScan(f,F,true);   // đạn bay vào TRONG lúc vùng còn mở cũng bị bắt
    for(let i=F.list.length-1;i>=0;i--) if(!projectiles.includes(F.list[i])) F.list.splice(i,1);
    if(F.t===CV_FORCE_HOLD){
      const aim=(o,x,y)=>{ const e=(o && !o.dead && o.team!==f.team && fighters.includes(o)) ? o : f.enemy; return {e:e&&!e.dead?e:null, a:e&&!e.dead?Math.atan2(e.y-y,e.x-x):Math.atan2(y-f.y,x-f.x)}; };
      for(const p of F.list){ const {e,a}=aim(p._cvFrom||p.owner,p.x,p.y), sp=Math.max(7,p._cvSp||7)*CV_FORCE_SPD;
        p.vx=Math.cos(a)*sp; p.vy=Math.sin(a)*sp; p.owner=f; p._droolOwner=null; p._cvHeld=false; p._cvForced=true;
        if(p.target) p.target=e; if(p._homingTarget) p._homingTarget=e; if(p.homingTarget) p.homingTarget=e;
        p.life=Math.max(p.life||0,120); }
      for(const h of F.ham){ const s=h.s; if(s.dead || s._slHammerState!=='flying') continue; const a=Math.atan2(s.y-s._slHammerY,s.x-s._slHammerX), sp=Math.max(7,h.sp)*CV_FORCE_SPD;
        s._slHammerVX=Math.cos(a)*sp; s._slHammerVY=Math.sin(a)*sp; }
      if(F.list.length || F.ham.length){ playSample('lightsaber_whoosh_01',1.0); addShake(5,8); }
      F.burst=true; }
    if(F.t>=CV_FORCE_HOLD+18) f._cvForce=null;
    return; }
  if((f._cvForceCD||0)>0 || f._isHardCC() || !_cvScan(f,null,false)) return;
  f._cvForce={t:0,list:[],ham:[],pend:[]}; _cvScan(f,f._cvForce,true); f._cvForceCD=CV_FORCE_CD; f.vx=f.vy=0;
  f.skill2AvatarTimer=Math.max(f.skill2AvatarTimer||0,CV_FORCE_HOLD);   // giơ tay dùng Force (ảnh tư thế phi kiếm)
  playSample('lightsaber_on',0.7); addShake(3,5);
}
// 📸 chụp mảng hình quanh (x,y) trên canvas, xoá nền sân (màu trung bình của viền mảng) → hình viên đạn nền trong suốt
function _cvSnap(x,y,r){ const m=_cvWorldM, cv=ctx.canvas; if(!m) return null;
  const k=Math.hypot(m.a,m.b)||1, px=m.a*x+m.c*y+m.e, py=m.b*x+m.d*y+m.f, hs=Math.max(4,Math.ceil(r*k));
  const x0=Math.max(0,Math.round(px-hs)), y0=Math.max(0,Math.round(py-hs)), x1=Math.min(cv.width,Math.round(px+hs)), y1=Math.min(cv.height,Math.round(py+hs)), w=x1-x0, h=y1-y0;
  if(w<6 || h<6) return null; let id; try{ id=ctx.getImageData(x0,y0,w,h); }catch(e){ return null; }
  const d=id.data; let R=0,G=0,B=0,n=0;
  for(let yy=0;yy<h;yy++) for(let xx=0;xx<w;xx++){ if(yy>1 && yy<h-2 && xx>1 && xx<w-2) continue; const i=(yy*w+xx)*4; R+=d[i]; G+=d[i+1]; B+=d[i+2]; n++; }
  R/=n; G/=n; B/=n;
  let op=0; for(let i=0;i<d.length;i+=4){ const dist=Math.hypot(d[i]-R,d[i+1]-G,d[i+2]-B); d[i+3]=Math.round(d[i+3]*Math.max(0,Math.min(1,(dist-26)/30))); if(d[i+3]>128) op++; }
  if(op<8) return null;   // chụp hụt (vật chưa kịp vẽ / trùng màu nền) → vẽ thay bằng chấm đỏ
  const c=document.createElement('canvas'); c.width=w; c.height=h; c.getContext('2d').putImageData(id,0,0);
  c._ox=(x0+w/2-px)/k; c._oy=(y0+h/2-py)/k; c._w=w/k; c._h=h/k; return c; }   // lệch tâm (mảng bị cắt ở mép canvas) + cỡ theo đơn vị thế giới
// cuối khung: đạn hệ riêng vừa vào vùng → chụp hình, gỡ khỏi hệ cũ, thay bằng đạn Catvader (siêu chậm) mang đúng hình đó
function _cvForceSnapFrame(){
  for(const f of fighters){ const F=f._cvForce; if(f.type!=='catvader' || !F || !F.pend.length) continue;
    for(const {S,o} of F.pend){ const A=S.arr(), i=A?A.indexOf(o):-1; o._cvPend=false; if(i<0) continue;   // đã tự biến mất (trúng ai đó) giữa chừng
      const P=S.pos?S.pos(o):{x:o.x,y:o.y}, r=Math.max(12,Math.min(56,S.r?S.r(o):(o.size?o.size*0.62:16))), img=_cvSnap(P.x,P.y,r);
      A.splice(i,1); if(f.dead) continue;
      const sp0=Math.hypot(o.vx||0,o.vy||0)||o.spd||8, a=Math.atan2(f.y-P.y,f.x-P.x), a0=S.ang?S.ang(o):((o.vx||o.vy)?Math.atan2(o.vy,o.vx):null);
      const p={x:P.x,y:P.y,vx:Math.cos(a)*sp0*CV_SLOW,vy:Math.sin(a)*sp0*CV_SLOW,team:f.team,owner:f,dmg:Math.max(1,Math.round(S.dmg(o)||40)),life:CV_FORCE_HOLD+180,maxLife:CV_FORCE_HOLD+180,
        size:r*0.7,isCvSnap:true,img,rot0:a0,_cvHeld:true,_cvSp:Math.max(7,sp0),_cvFrom:o.owner||o.src||null};
      if(F.t>=CV_FORCE_HOLD){ const e=f.enemy; if(e && !e.dead){ const b=Math.atan2(e.y-p.y,e.x-p.x); p.vx=Math.cos(b)*p._cvSp*CV_FORCE_SPD; p.vy=Math.sin(b)*p._cvSp*CV_FORCE_SPD; } p._cvHeld=false; p._cvForced=true; }
      else F.list.push(p);
      projectiles.push(p); spawnParticles(p.x,p.y,'#ff1744',4,false,true); }
    F.pend.length=0; } }
// vẽ đạn đã chụp: đúng hình cũ; bay ngược thì xoay mũi theo hướng mới (nếu viên đạn có hướng)
// ⚔️ CATVADER — lưỡi kiếm năng lượng + vệt chém sáng + tia lửa va chạm (anh dặn 3/11: chém laze, trúng địch thì toé bụi sáng như 2 lưỡi kiếm năng lượng đập nhau)
// Ngẫu nhiên bằng băm (_egH) chứ không Math.random → không xáo chuỗi random có seed của trận (video khớp lúc chạy thử).
let cvFx=[], _cvN=0;
const _cvRnd=()=>_egH((++_cvN)*1.618+0.37);
function _cvBlade(x,y,a,L,w){ const fl=1+0.07*Math.sin(tick*1.9)+0.04*Math.sin(tick*5.3), c=Math.cos(a), sn=Math.sin(a), ex=x+c*L, ey=y+sn*L;
  ctx.save(); ctx.lineCap='round';
  const hl=L*0.26, hx=x-c*hl, hy=y-sn*hl;   // cán: kim loại tối + 2 khấc sáng
  ctx.strokeStyle='#1c1c20'; ctx.lineWidth=w*1.5; ctx.beginPath(); ctx.moveTo(hx,hy); ctx.lineTo(x,y); ctx.stroke();
  ctx.strokeStyle='#8a8f99'; ctx.lineWidth=w*1.6; for(const k of [0.25,0.75]){ ctx.beginPath(); ctx.moveTo(x-c*hl*k-c*w*0.18,y-sn*hl*k-sn*w*0.18); ctx.lineTo(x-c*hl*k+c*w*0.18,y-sn*hl*k+sn*w*0.18); ctx.stroke(); }
  ctx.globalCompositeOperation='lighter';
  for(const [k,al,col] of [[5.2,0.14,'#ff0010'],[3.0,0.32,'#ff0a1e'],[1.8,0.7,'#ff1a2a'],[1.0,0.85,'#ff6a72'],[0.5,1,'#ffffff']]){ ctx.strokeStyle=col; ctx.globalAlpha=al; ctx.lineWidth=w*k*fl; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(ex,ey); ctx.stroke(); }
  ctx.restore(); return [ex,ey]; }
// vệt quét: nối vị trí lưỡi kiếm các khung trước thành dải sáng mờ dần
function _cvTrail(f,bx,by,ex,ey,s){ const T=f._cvTr||(f._cvTr=[]); T.unshift([bx,by,ex,ey]); if(T.length>9) T.length=9;
  if(T.length<2) return; ctx.save(); ctx.globalCompositeOperation='lighter';
  for(let i=0;i<T.length-1;i++){ const p=T[i], q=T[i+1], m=Math.hypot(p[2]-q[2],p[3]-q[3]); if(m<s*0.06) continue; const k=1-i/(T.length-1);
    ctx.globalAlpha=0.32*k; ctx.fillStyle='#ff2034'; ctx.beginPath(); ctx.moveTo(p[0],p[1]); ctx.lineTo(p[2],p[3]); ctx.lineTo(q[2],q[3]); ctx.lineTo(q[0],q[1]); ctx.closePath(); ctx.fill();
    ctx.globalAlpha=0.7*k; ctx.strokeStyle='#ffd0d4'; ctx.lineWidth=Math.max(1,s*0.05*k); ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(p[2],p[3]); ctx.lineTo(q[2],q[3]); ctx.stroke(); }
  ctx.restore(); }
// va chạm: chớp trắng + tia lửa kéo vệt + giọt kim loại nóng rơi + bụi sáng lơ lửng + 2 tia điện ngắn
function _cvClash(x,y,ang,s){ cvFx.push({k:'flash',x,y,s,t:0,T:14,a:ang,sd:_cvN});
  for(let i=0;i<26;i++){ const a=ang+(_cvRnd()-0.5)*2.4, v=s*(0.07+_cvRnd()*0.22); cvFx.push({k:'spark',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-s*0.03,t:0,T:14+(_cvRnd()*14|0),w:s*(0.025+_cvRnd()*0.03)}); }
  for(let i=0;i<6;i++){ const a=ang+(_cvRnd()-0.5)*1.6, v=s*(0.04+_cvRnd()*0.08); cvFx.push({k:'drop',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-s*0.06,t:0,T:30+(_cvRnd()*14|0),r:s*(0.03+_cvRnd()*0.03)}); }
  for(let i=0;i<12;i++){ const a=_cvRnd()*Math.PI*2, v=s*(0.01+_cvRnd()*0.025); cvFx.push({k:'dust',x:x+Math.cos(a)*s*0.2,y:y+Math.sin(a)*s*0.2,vx:Math.cos(a)*v,vy:Math.sin(a)*v-s*0.008,t:0,T:40+(_cvRnd()*30|0),r:s*(0.015+_cvRnd()*0.02)}); } }
function _cvDrawFx(){ if(!cvFx.length) return; ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.lineCap='round';
  for(let i=cvFx.length-1;i>=0;i--){ const e=cvFx[i]; e.t++; const u=e.t/e.T; if(u>=1){ cvFx.splice(i,1); continue; }
    if(e.k==='flash'){ const k=1-u; ctx.globalAlpha=k*k; ctx.fillStyle='#ffffff'; ctx.beginPath(); ctx.arc(e.x,e.y,e.s*(0.18+0.35*k),0,Math.PI*2); ctx.fill();
      ctx.globalAlpha=0.5*k; ctx.fillStyle='#ff2a3a'; ctx.beginPath(); ctx.arc(e.x,e.y,e.s*(0.5+0.6*u),0,Math.PI*2); ctx.fill();
      ctx.globalAlpha=0.9*k; ctx.strokeStyle='#ffe2b0'; ctx.lineWidth=Math.max(1,e.s*0.05*k); for(const d of [-1,1]){ ctx.beginPath(); ctx.moveTo(e.x-Math.cos(e.a+d*1.2)*e.s*0.9*k,e.y-Math.sin(e.a+d*1.2)*e.s*0.9*k); ctx.lineTo(e.x+Math.cos(e.a+d*1.2)*e.s*0.9*k,e.y+Math.sin(e.a+d*1.2)*e.s*0.9*k); ctx.stroke(); }
      if(e.t<6 && window.VfxGL && VfxGL.boltSet){ ctx.globalAlpha=1-e.t/6; for(const d of [-1,1]) VfxGL.boltSet(ctx,e.x,e.y,e.a+d*0.9,e.s*0.7,Math.max(1,e.s*0.04),e.sd+d*3+(e.t>>1),{core:'#ffffff',rim:'#ff3040',glow:'rgba(255,40,60,0.3)'}); }
    } else if(e.k==='spark'){ e.x+=e.vx; e.y+=e.vy; e.vx*=0.93; e.vy=e.vy*0.93+e.w*0.35; const col=u<0.25?'#ffffff':u<0.55?'#ffe08a':u<0.8?'#ff9a3a':'#ff3a2a';
      ctx.globalAlpha=1-u*u; ctx.strokeStyle=col; ctx.lineWidth=Math.max(0.8,e.w*(1-u*0.6)); ctx.beginPath(); ctx.moveTo(e.x,e.y); ctx.lineTo(e.x-e.vx*2.6,e.y-e.vy*2.6); ctx.stroke();
    } else if(e.k==='drop'){ e.x+=e.vx; e.y+=e.vy; e.vx*=0.96; e.vy+=e.r*0.25; ctx.globalAlpha=1-u; ctx.fillStyle=u<0.4?'#fff1c4':'#ff7a2a'; ctx.beginPath(); ctx.arc(e.x,e.y,e.r*(1-u*0.5),0,Math.PI*2); ctx.fill();
    } else { e.x+=e.vx; e.y+=e.vy; e.vx*=0.97; e.vy*=0.97; ctx.globalAlpha=Math.sin(u*Math.PI)*0.8; ctx.fillStyle=e.t%8<4?'#ffd2a0':'#ff6a4a'; ctx.beginPath(); ctx.arc(e.x,e.y,e.r,0,Math.PI*2); ctx.fill(); } }
  ctx.restore(); }
function _cvDrawSnap(p){ const im=p.img;
  if(!im){ ctx.save(); ctx.fillStyle='#ff5252'; ctx.beginPath(); ctx.arc(p.x,p.y,p.size||8,0,Math.PI*2); ctx.fill(); ctx.restore(); return; }
  ctx.save(); ctx.translate(p.x,p.y); if(p.rot0!=null && !p._cvHeld) ctx.rotate(Math.atan2(p.vy,p.vx)-p.rot0);
  ctx.drawImage(im, im._ox-im._w/2, im._oy-im._h/2, im._w, im._h); ctx.restore(); }
// 🌀 BÓP MÉO KHÔNG GIAN trong vùng tròn (x,y,R): cắt vùng thành các vành khuyên, mỗi vành vẽ lại đúng mảng hình bên dưới
//    nhưng phóng/thu một chút theo sóng chạy dần ra ngoài → sàn + đạn trong vùng gợn méo như không gian bị bẻ cong.
function _cvWarp(x,y,R,t,amt){ const m=ctx.getTransform(), cv=ctx.canvas, k=Math.hypot(m.a,m.b)||1, px=m.a*x+m.c*y+m.e, py=m.b*x+m.d*y+m.f, N=6;
  if(amt<=0.01) return;
  for(let i=N-1;i>=0;i--){ const r1=R*(i+1)/N, r0=R*i/N, s=1+amt*0.08*Math.sin(t*0.32-i*1.2)*(1-i/N*0.5), sr=r1*k/s;
    const sx=Math.max(0,px-sr), sy=Math.max(0,py-sr), sx1=Math.min(cv.width,px+sr), sy1=Math.min(cv.height,py+sr); if(sx1-sx<2 || sy1-sy<2) continue;
    ctx.save(); ctx.beginPath(); ctx.arc(x,y,r1,0,Math.PI*2); if(r0>0) ctx.arc(x,y,r0,0,Math.PI*2,true); ctx.clip();
    const dx=x+(sx-px)/k*s, dy=y+(sy-py)/k*s;
    try{ ctx.drawImage(cv, sx, sy, sx1-sx, sy1-sy, dx, dy, (sx1-sx)/k*s, (sy1-sy)/k*s); }catch(e){}
    ctx.restore(); } }
// 🔴 vùng Force (vẽ DƯỚI các meme): không gian bị bóp méo + viền đỏ mờ + quầng quanh từng viên đạn đang bị làm chậm
function _cvForceDraw(){ _cvWorldM=ctx.getTransform(); for(const f of fighters){ const F=f._cvForce; if(f.type!=='catvader' || f.dead || !F) continue;
  const R=_cvR(), H=CV_FORCE_HOLD, open=Math.min(1,F.t/8), fade=F.t>H?Math.max(0,1-(F.t-H)/18):1, pul=0.5+0.5*Math.sin(F.t*0.45), r=R*(0.35+0.65*open);
  _cvWarp(f.x,f.y,r,F.t,fade);
  ctx.save();
  const g=ctx.createRadialGradient(f.x,f.y,r*0.55,f.x,f.y,r); g.addColorStop(0,'rgba(200,0,20,0)'); g.addColorStop(0.85,`rgba(200,0,20,${(0.1+0.05*pul)*fade})`); g.addColorStop(1,`rgba(255,40,40,${0.22*fade})`);
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(f.x,f.y,r,0,Math.PI*2); ctx.fill();   // ửng đỏ nhẹ dồn về mép vùng
  for(let i=0;i<4;i++){ const ph=((F.t*0.022)+i/4)%1, rr=r*(0.12+0.86*ph), a=Math.sin(ph*Math.PI)*0.22*fade;   // vòng gợn khúc xạ chạy từ tâm ra: sàn phẳng 1 màu vẫn thấy rõ không gian đang bị bẻ cong
    ctx.lineWidth=3; ctx.strokeStyle=`rgba(255,255,255,${a})`; ctx.beginPath(); ctx.arc(f.x,f.y,rr,0,Math.PI*2); ctx.stroke();
    ctx.lineWidth=2; ctx.strokeStyle=`rgba(60,0,10,${a*0.8})`; ctx.beginPath(); ctx.arc(f.x+1,f.y+1.5,rr+2.5,0,Math.PI*2); ctx.stroke(); }
  ctx.globalCompositeOperation='lighter';
  ctx.strokeStyle=`rgba(255,60,60,${(0.3+0.2*pul)*fade})`; ctx.lineWidth=1.5; ctx.beginPath(); ctx.arc(f.x,f.y,r,0,Math.PI*2); ctx.stroke();
  if(F.burst){ const u=Math.min(1,(F.t-H)/18); ctx.strokeStyle=`rgba(255,120,120,${0.8*(1-u)})`; ctx.lineWidth=6*(1-u)+1; ctx.beginPath(); ctx.arc(f.x,f.y,R*(0.4+0.7*u),0,Math.PI*2); ctx.stroke(); }   // sóng bật ra
  if(F.t<H) for(const p of F.list){ const pr=(p.size||8)*2.4+3*pul, gp=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,pr);
    gp.addColorStop(0,'rgba(255,90,90,0.35)'); gp.addColorStop(1,'rgba(255,0,0,0)'); ctx.fillStyle=gp; ctx.beginPath(); ctx.arc(p.x,p.y,pr,0,Math.PI*2); ctx.fill(); }
  ctx.restore();
  if(F.t<H) for(const p of F.list) _cvMatrixRipple(p, F.t, fade);   // 🕶️ gợn sóng không khí quanh viên đạn đứng hình (Neo chặn đạn)
} }
// 🕶️ MATRIX: viên đạn đứng khựng giữa không trung, không khí quanh nó GỢN SÓNG — (1) thấu kính: chụp đúng mảng hình
//    sau viên đạn trên canvas rồi vẽ lại phóng nhẹ, độ phóng nhấp nhô theo sóng → nhìn như không khí bị bẻ cong;
//    (2) các vòng gợn trong suốt toả ra liên tục (vệt sáng + vệt tối lệch 1px giả khúc xạ).
function _cvMatrixRipple(p,t,fade){
  const r0=Math.max(14,(p.size||8)*3.2), m=ctx.getTransform(), cv=ctx.canvas, k=Math.hypot(m.a,m.b)||1;
  const px=m.a*p.x+m.c*p.y+m.e, py=m.b*p.x+m.d*p.y+m.f, mag=1.07+0.05*Math.sin(t*0.35), sr=r0*k/mag;
  if(px-sr>0 && py-sr>0 && px+sr<cv.width && py+sr<cv.height){
    try{ ctx.save(); ctx.globalAlpha*=0.9*fade; ctx.beginPath(); ctx.arc(p.x,p.y,r0,0,Math.PI*2); ctx.clip();
      ctx.drawImage(cv, px-sr, py-sr, sr*2, sr*2, p.x-r0, p.y-r0, r0*2, r0*2); ctx.restore(); }catch(e){ ctx.restore(); } }
  ctx.save(); ctx.lineCap='round';
  for(let i=0;i<3;i++){ const ph=((t*0.035)+i/3)%1, R=(p.size||8)*1.2+ph*r0*1.9, a=(1-ph)*0.5*fade;
    ctx.lineWidth=2.2*(1-ph)+0.6; ctx.strokeStyle=`rgba(255,255,255,${a})`; ctx.beginPath(); ctx.arc(p.x,p.y,R,0,Math.PI*2); ctx.stroke();
    ctx.strokeStyle=`rgba(0,0,0,${a*0.45})`; ctx.beginPath(); ctx.arc(p.x+0.8,p.y+1,R+1.4,0,Math.PI*2); ctx.stroke(); }
  ctx.restore(); }
