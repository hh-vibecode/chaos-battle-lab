// ===================== 📖 SUMMONER CAT (anh 29/11) — tách từ Holy Cat (ảnh mèo Xiêm cầm sách, GPT làm nét) =====================
// Mỗi 6s (lần đầu giây 3): SÁCH sáng lên, chữ cổ bay ra → VÒNG MA THUẬT xoay hiện trên sàn (to nhỏ theo cỡ meme) → 1 MEME PHE TỐT trong Lore
// chui lên từ vòng, là MEME THẬT (giữ nguyên skill + dame) nhưng chỉ 200 máu. Tối đa 3 quân cùng lúc. Summoner chết → quân tan biến.
// (03/12, anh) Titan Cat + Bahamut Cat đã CHUYỂN sang Battle Cat → Summoner chỉ gọi meme.
const SMN_TPS=60*GAME_SPEED*TIME_SCALE;
const SMN_FIRST=Math.round(3*SMN_TPS), SMN_CD=Math.round(9*SMN_TPS), SMN_LOST_CUT=Math.round(2*SMN_TPS),   /* (anh 01/12) gọi mỗi 9s, lần đầu giây 3 · quân triệu hồi chết → lần gọi kế tiếp sớm 2s */ SMN_HP=200, SMN_MAX=3;
const SMN_GLOW_T=Math.round(0.35*SMN_TPS), SMN_OPEN_T=Math.round(0.3*SMN_TPS), SMN_RISE_T=Math.round(0.75*SMN_TPS), SMN_CLOSE_T=Math.round(0.45*SMN_TPS);
// meme phe tốt trong Lore (js/film-fin1c7.js GOOD) — bỏ các con có hiệu ứng TOÀN SÂN dễ đụng nhau khi gọi giữa trận (nhạc nền chung, domain, mặt trời, big bang, khí độc…)
const SMN_POOL=['popcat','huhcat','clappingcat','berserkcat','boxingcat','bananacat','samuraicheems','nyancat','maxwell','mechaniccat','chonkydog','saiyanmarmot','cheems','grumpycat','applecat','kermit','spidercat','flowercat','loadingcat','yuki','wetcat','droolingcat','rubikcat','smartguy','scareddog','ninjacat','slapcat','bruceleecat','cornelius','knifecat','batcat','catvader','drivercat','scootercat','snoozecat','crunchycat','mlemcat','arabiccat','doorbellchud','alottadameguy','morsecat','pakistanguy','yellingwomen','trollface','poordog','gigachad','meowl','steve','dawae','gary','angrycat','hecker','aliencat','friend','depressedcat','friendeldritch','evillarry'];   // (anh 05/12) ≥50 con, gọi cả nhân vật Lore (Friend, Depressed, Giant Friend, Evil Larry… "thế mới hài"). BỎ: King Cheems + Chill Guy (không chết: 1 máu / bất tử), Loooong Cat; con có NHẠC NỀN chung (Piano, Guitar, Muỗi, Bongo, Ong, Sax, Azel…), domain / hiệu ứng toàn sân (Stalin, Mewing, Bread, LeSunshine, Commeowder, Sus Cat…), con có cách chết đặc biệt (Holy, Vampire, Crying, Infinity Doge, Capybara, Sans…)
const SMN_SLOT0=40;   // ô nhân vật phụ cho quân triệu hồi (không nằm trong picks)
const _slotCharOverride={};
let smnFx=[], smnCasts=[];   // smnCasts: vòng đang mở / meme đang trồi lên
const _smH=a=>{ const s=Math.sin(a*12.9898+78.233)*43758.5453; return s-Math.floor(s); };
// 📦 nạp ảnh của các meme có thể bị gọi ra NGAY TỪ LÚC VÀO TRẬN (gọi trong loadAvatars) → trồi lên là có ảnh, trận thử = trận quay
// 📖 (anh 10/12) Summoner KHÔNG gọi con GIỐNG con đang có trên sân (bản thường / bản quỷ của cùng 1 nhân vật Lore)
const SMN_LIKE={ friendeldritch:['friend'], friend:['friendeldritch'], evilgary:['gary'], gary:['evilgary'], evillarry:['normallarry','larryrise'], normallarry:['evillarry'] };
function _smnPoolSlots(){ const out=[]; if(!(picks||[]).some((p,i)=>{ const c=roster[p]; return c && c.charKey==='summonercat'; })) return out;
  SMN_POOL.forEach((k,j)=>{ const r=roster.find(x=>x.charKey===k); if(!r) return; _slotCharOverride[SMN_SLOT0+j]=r; out.push(SMN_SLOT0+j); if(window.ASSETS) ASSETS.loadChar(k); }); return out; }
function _smnSlotOf(k){ const j=SMN_POOL.indexOf(k); return j<0?-1:SMN_SLOT0+j; }
function _smnS(f){ return f._smn||(f._smn={cd:SMN_FIRST, glow:0}); }
function _smnMine(f){ let n=0; for(const o of fighters) if(o._smnOwner===f && !o.dead) n++; for(const c of smnCasts) if(c.f===f) n++; return n; }
// ⏱️ gọi trong _updateCore
function _smnTick(f){ const S=_smnS(f); if(f.dead) return; if(S.glow>0) S.glow--;
  if(S.cd>0){ S.cd--; return; } if((f.stun||0)>0 || f._isHardCC && f._isHardCC()) return;
  S.cd=SMN_CD; if(_smnMine(f)>=SMN_MAX) return;
  let key=null;
  { const have=new Set(fighters.filter(o=>!o.dead).map(o=>o.type)); for(const t of [...have]) for(const k2 of (SMN_LIKE[t]||[])) have.add(k2); const opts=SMN_POOL.filter(k=>!have.has(k) && _smnSlotOf(k)>=0 && _slotCharOverride[_smnSlotOf(k)]); if(!opts.length) return; key=opts[Math.floor(Math.random()*opts.length)]; }
  const def=CHAR_DEFS[key], msz=def?def.size*1.2*_memeScale():f.size;
  // 📖 (anh 12/12 "gọi xa đối thủ ra") gọi quân về phía XA đối thủ: thử hướng NGƯỢC địch gần nhất trước, rồi xoay dần ±30°…±180°;
  //    lấy chỗ đầu tiên không đè lên địch nào (trước kia gọi VỀ PHÍA địch → Giant Friend to, quân mọc ngay trong thân nó, đẩy nó kẹt góc)
  const e=_findClosestEnemy(f.team,f.x,f.y), a0=(e?Math.atan2(e.y-f.y,e.x-f.x):(f.team===0?0:Math.PI))+Math.PI, d=f.size*1.6+msz;
  const _foes=[...fighters.filter(o=>o.team!==f.team && !o.dead), ..._summonFoes(f.team)];
  const _at=a=>{ const x=Math.max(msz,Math.min(W-msz,f.x+Math.cos(a)*d)), y=Math.max(msz,Math.min(H-msz,f.y+Math.sin(a)*d));
    let c=1e9; for(const o of _foes) c=Math.min(c, Math.hypot(o.x-x,o.y-y)-((o.size||20)+msz)); return {x,y,c}; };
  let best=null; for(const da of [0,0.52,-0.52,1.05,-1.05,1.57,-1.57,2.09,-2.09,2.62,-2.62,3.14]){ const q=_at(a0+da); if(q.c>=0){ best=q; break; } if(!best || q.c>best.c) best=q; }
  const x=best.x, y=best.y;
  S.glow=SMN_GLOW_T; playSample('se_charge',0.45,0.5);
  for(let i=0;i<8;i++) smnFx.push({k:'rune',f,i,t:0,T:Math.round(0.9*SMN_TPS),seed:tick+i*7});
  smnCasts.push({f,key,x,y,r:msz*1.25,sz:msz,t:0,ph:'glow'}); }
// 🌍 vòng mở → trồi lên → sinh quân · quân của Summoner đã chết thì tan biến
function _smnWorldTick(){
  for(let i=smnCasts.length-1;i>=0;i--){ const C=smnCasts[i]; C.t++;
    if(C.f.dead){ smnCasts.splice(i,1); continue; }
    if(C.ph==='glow' && C.t>=SMN_GLOW_T){ C.ph='open'; C.t=0; playSample('se_teleport',0.6,0.6); }
    else if(C.ph==='open' && C.t>=SMN_OPEN_T){ C.ph='rise'; C.t=0; }
    else if(C.ph==='rise' && C.t>=SMN_RISE_T){ _smnSpawn(C); smnFx.push({k:'close',x:C.x,y:C.y,r:C.r,t:0,T:SMN_CLOSE_T}); smnCasts.splice(i,1); } }
  for(const o of fighters){ if(o._smnOwner && o._smnOwner.dead && !o.dead){ spawnParticles(o.x,o.y,'#b388ff',12,false,false); _susEject(o,null); } }   // (anh 05/12) Summoner chết → TẤT CẢ quân vỡ hết: loại thẳng, bỏ qua mọi cơ chế cứu mạng (Chill Guy bất tử, King Cheems 1 máu… trước kẹt 1 máu → trận hoà 90s)
  for(const o of fighters){ if(o._smnOwner && o.dead && !o._smnLost){ o._smnLost=true; _smnLostOne(o._smnOwner); } }   // ⏱️ quân chết → hồi chiêu gọi bớt 2s
  for(let i=smnFx.length-1;i>=0;i--){ if(++smnFx[i].t>=smnFx[i].T) smnFx.splice(i,1); } }
function _smnLostOne(f){ if(!f || f.dead) return; const S=_smnS(f); S.cd=Math.max(0,S.cd-SMN_LOST_CUT); }
// 📖 vị trí cuốn sách trên tay Summoner (cùng chỗ _smnBookGlow)
function _smnBookXY(f){ const dir=f._lastFacingLeft?-1:1; return [f.x-dir*f.size*0.35, f.y-f.size*0.08]; }
// 🪨→📖 (anh 01/12) quân triệu hồi chết: HOÁ VỤN từ chính ảnh của nó (hạt mang màu ảnh), vụn từ đầu xuống chân rã ra,
//   rồi xoáy bay HÚT VỀ cuốn sách — sách sáng lên khi hút. Băm theo hạt (không Math.random), 1 canvas nhỏ / lần chết.
const SMN_DUST_COLS=26, SMN_DUST_CRUMB=Math.round(0.45*SMN_TPS), SMN_DUST_SCAT=Math.round(0.28*SMN_TPS), SMN_DUST_FLY=Math.round(0.7*SMN_TPS);
function _smnDust(x,y,sp,owner,size){
  if(!owner || owner.dead || !sp || !sp.img) return false;
  let data=null, gw=SMN_DUST_COLS, gh=0, dw=sp.dw||size*2, dh=sp.dh||size*2;
  try{ gh=Math.max(6,Math.round(gw*dh/dw)); const cv=document.createElement('canvas'); cv.width=gw; cv.height=gh; const c=cv.getContext('2d');
    if(sp.fl||sp.flip){ c.translate(gw,0); c.scale(-1,1); }
    c.drawImage(sp.img._noMask?sp.img:_stickerMask(sp.img), sp.sx||0,sp.sy||0,sp.sw||(sp.img.naturalWidth||sp.img.width),sp.sh||(sp.img.naturalHeight||sp.img.height), 0,0,gw,gh);
    data=c.getImageData(0,0,gw,gh).data; }catch(e){ return false; }
  const G=[], cw=dw/gw, ch=dh/gh, sd=tick%997;
  for(let j=0;j<gh;j++) for(let i=0;i<gw;i++){ const k=(j*gw+i)*4; if(data[k+3]<110) continue; const h=_smH(sd+i*31+j*57);
    const ox=(i+0.5)*cw-dw/2, oy=(j+0.5)*ch-dh/2, a=Math.atan2(oy,ox)+(h-0.5)*1.2, v=size*(0.12+0.25*_smH(h*91));
    G.push({x0:x+ox, y0:y+oy, sx:Math.cos(a)*v, sy:Math.sin(a)*v*0.6+size*0.1, dl:Math.round((j/gh)*SMN_DUST_CRUMB*0.85+h*SMN_DUST_CRUMB*0.15),
      fl:Math.round(SMN_DUST_FLY*(0.75+0.5*_smH(h*13))), sw:(_smH(h*7)-0.5)*2.2, r:data[k], g:data[k+1], b:data[k+2], s:Math.max(1.5,Math.min(cw,ch)*1.05)}); }
  if(!G.length) return false;
  smnFx.push({k:'dust', f:owner, G, t:0, T:SMN_DUST_CRUMB+SMN_DUST_SCAT+Math.round(SMN_DUST_FLY*1.25)+2});
  return true; }
function _smnDrawDust(q){ const f=q.f; if(!f || f.dead) return; const B=_smnBookXY(f), u=W/480; let arrive=0;
  for(const g of q.G){ const t=q.t-g.dl; let x=g.x0, y=g.y0, a=1, m=0;
    if(t>0){ const p=Math.min(1,t/SMN_DUST_SCAT), e=1-Math.pow(1-p,2); x+=g.sx*e; y+=g.sy*e;   // rã ra: bung nhẹ + rơi
      const t2=t-SMN_DUST_SCAT; if(t2>0){ const qq=Math.min(1,t2/g.fl); if(qq>=1) continue; const e2=qq*qq*(1.6-0.6*qq), dx=B[0]-x, dy=B[1]-y, L=Math.hypot(dx,dy)||1, sw=Math.sin(qq*Math.PI)*g.sw*L*0.35;
        x+=dx*e2-dy/L*sw; y+=dy*e2+dx/L*sw; m=e2; a=1-0.25*e2; if(qq>0.85) arrive++; } }   // xoáy cong hút về sách
    const mm=Math.sqrt(m), r=Math.round(g.r+(225-g.r)*mm), gg=Math.round(g.g+(200-g.g)*mm), b=Math.round(g.b+(255-g.b)*mm), sz=g.s*1.3*(1-0.45*m);
    ctx.globalAlpha=a; ctx.fillStyle=`rgb(${r},${gg},${b})`; ctx.fillRect(x-sz/2,y-sz/2,sz,sz); }
  ctx.globalAlpha=1;
  if(arrive){ const S=f._smn; if(S) S.glow=Math.max(S.glow||0,SMN_GLOW_T);   // hạt chạm sách → sách sáng
    ctx.save(); ctx.globalCompositeOperation='lighter'; const R=f.size*(0.35+0.04*Math.min(12,arrive)); const gr=ctx.createRadialGradient(B[0],B[1],0,B[0],B[1],R);
    gr.addColorStop(0,'rgba(230,210,255,0.85)'); gr.addColorStop(0.4,'rgba(179,136,255,0.45)'); gr.addColorStop(1,'rgba(179,136,255,0)'); ctx.fillStyle=gr; ctx.beginPath(); ctx.arc(B[0],B[1],R,0,Math.PI*2); ctx.fill(); ctx.restore(); } }
function _smnSpawn(C){ const f=C.f;
  const slot=_smnSlotOf(C.key); if(slot<0) return; const m=new Fighter(slot,f.team,C.x,C.y);
    m.maxHp=SMN_HP; m.hp=SMN_HP; m._smnOwner=f; m._entryTimer=0; m.vx=0; m.vy=0; fighters.push(m);
    floatTexts.push({x:C.x,y:C.y-m.size-24,text:(m.name||C.key).toUpperCase(),color:'#d1b3ff',life:50,big:true}); spawnParticles(C.x,C.y,'#b388ff',14,false,false); }
// ── VẼ ──
// 🔮 vòng ma thuật (phối cảnh nằm trên sàn): 2 vòng tím + vòng ngọc, chữ cổ xoay, ngôi sao 6 cánh xoay ngược, lòng vòng tối như cổng
function _smnRune(x,y,s,seed){ ctx.beginPath(); for(let j=0;j<3;j++){ const a0=_smH(seed+j)*6.28, a1=a0+1.2+_smH(seed+j*3)*2, r0=s*(0.3+0.6*_smH(seed+j*5)), r1=s*(0.3+0.6*_smH(seed+j*7)); ctx.moveTo(x+Math.cos(a0)*r0,y+Math.sin(a0)*r0); ctx.lineTo(x+Math.cos(a1)*r1,y+Math.sin(a1)*r1); } ctx.stroke(); }
function _smnCircle(x,y,r,k,rot,hole,front){ const ry=0.42, u=W/480;
  ctx.save(); ctx.translate(x,y); ctx.scale(1,ry);
  if(!front){
    if(hole>0){ const g=ctx.createRadialGradient(0,0,0,0,0,r*0.92); g.addColorStop(0,`rgba(8,0,20,${0.95*hole})`); g.addColorStop(0.8,`rgba(40,10,70,${0.85*hole})`); g.addColorStop(1,'rgba(60,20,100,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,r*0.95,0,Math.PI*2); ctx.fill(); }   // lòng cổng tối
    ctx.globalCompositeOperation='lighter'; ctx.lineCap='round';
    for(const [rr,w,c] of [[r,3.2,'179,136,255'],[r*0.86,1.6,'100,255,218'],[r*0.62,1.4,'179,136,255']]){ ctx.strokeStyle=`rgba(${c},${0.35*k})`; ctx.lineWidth=w*2.6*u/ry; ctx.beginPath(); ctx.arc(0,0,rr,0,Math.PI*2); ctx.stroke(); ctx.strokeStyle=`rgba(${c},${0.95*k})`; ctx.lineWidth=w*u/ry; ctx.stroke(); }
    ctx.strokeStyle=`rgba(209,179,255,${0.9*k})`; ctx.lineWidth=1.3*u/ry; const N=14;   // chữ cổ xoay giữa 2 vòng ngoài
    for(let i=0;i<N;i++){ const a=rot+i/N*Math.PI*2, rr=r*0.93; _smnRune(Math.cos(a)*rr,Math.sin(a)*rr,r*0.06,i*13+7); }
    ctx.strokeStyle=`rgba(100,255,218,${0.85*k})`; ctx.lineWidth=1.4*u/ry; ctx.beginPath();   // ngôi sao 6 cánh xoay ngược
    for(let t=0;t<2;t++) for(let i=0;i<=3;i++){ const a=-rot*1.4+t*Math.PI/3+i*Math.PI*2/3, px=Math.cos(a)*r*0.62, py=Math.sin(a)*r*0.62; i?ctx.lineTo(px,py):ctx.moveTo(px,py); }
    ctx.stroke(); }
  else { ctx.globalCompositeOperation='lighter'; ctx.strokeStyle=`rgba(179,136,255,${0.95*k})`; ctx.lineWidth=3.2*u/ry; ctx.beginPath(); ctx.arc(0,0,r,0.05*Math.PI,0.95*Math.PI); ctx.stroke(); }   // nửa vòng TRƯỚC (vẽ đè lên chân meme đang trồi → che mép cắt)
  ctx.restore(); }
// ảnh của 1 lần triệu hồi
function _smnImg(C){ const s=_smnSlotOf(C.key); return s>=0?avatarImgs[s]:null; }
function _smnDrawCasts(){
  for(const C of smnCasts){ const rot=C.t*0.04+(C.ph==='rise'?C.t*0.03:0);
    const k=C.ph==='glow'?0:C.ph==='open'?Math.min(1,C.t/SMN_OPEN_T):1, r=C.r*(C.ph==='open'?0.3+0.7*(1-Math.pow(1-k,3)):1);
    if(C.ph==='glow') continue;
    _smnCircle(C.x,C.y,r,k,rot,C.ph==='rise'?1:k*0.6,false);
    if(C.ph!=='rise'){ continue; }
    const im=_smnImg(C); if(!im || !im.naturalWidth) { _smnCircle(C.x,C.y,r,k,rot,0,true); continue; }
    const crop=im._crop||{sx:0,sy:0,sw:im.naturalWidth,sh:im.naturalHeight}, h=C.sz*2.0, w=h*crop.sw/crop.sh, dir=C.x<C.f.x?1:-1;   // ảnh quay mặt về phía địch như meme thường
    const u=C.t/SMN_RISE_T, rise=1-Math.pow(1-u,2.4);
    ctx.save(); ctx.beginPath(); ctx.rect(C.x-w,C.y-h*3,w*2,h*3); ctx.clip();   // phần dưới mặt vòng bị che
    ctx.translate(C.x,C.y-h*0.5+(1-rise)*h); ctx.scale(dir,1); ctx.drawImage(im,crop.sx,crop.sy,crop.sw,crop.sh,-w/2,-h/2,w,h); ctx.restore();
    _smnCircle(C.x,C.y,r,k,rot,0,true); } }
function _smnDrawOver(){ const u=W/480;
  for(const q of smnFx){ const k=q.t/q.T;
    if(q.k==='rune'){ const f=q.f; if(f.dead) continue; const dir=f._lastFacingLeft?-1:1, bx=f.x-dir*f.size*0.35, by=f.y-f.size*0.08;   // chữ cổ bay ra từ cuốn sách
      const a=q.i/8*Math.PI*2+k*2.2, rr=f.size*(0.2+1.1*k), x=bx+Math.cos(a)*rr, y=by-f.size*1.2*k+Math.sin(a)*rr*0.4;
      ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=Math.sin(k*Math.PI); ctx.strokeStyle='#d1b3ff'; ctx.lineWidth=1.8*u; ctx.lineCap='round'; _smnRune(x,y,f.size*0.16,q.seed); ctx.restore(); }
    else if(q.k==='dust') _smnDrawDust(q);
    else if(q.k==='close'){ ctx.save(); ctx.globalAlpha=1-k; _smnCircle(q.x,q.y,q.r*(1+0.15*k),1-k,q.t*0.08,0,false); ctx.restore(); } } }
// 📖 sách sáng lên lúc niệm: viền trang sáng tím (vẽ trên sprite, đúng chỗ cuốn sách trong ảnh)
function _smnBookGlow(f){ const S=f._smn; if(!S || !(S.glow>0)) return; const k=S.glow/SMN_GLOW_T, dir=f._lastFacingLeft?-1:1, bx=f.x-dir*f.size*0.35, by=f.y-f.size*0.08, u=W/480;
  ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.strokeStyle=`rgba(209,179,255,${0.9*k})`; ctx.lineWidth=2.2*u; ctx.lineCap='round';
  for(let i=0;i<7;i++){ const a=-Math.PI/2+(i-3)*0.32, r0=f.size*0.32, r1=r0+f.size*(0.22+0.2*k); ctx.beginPath(); ctx.moveTo(bx+Math.cos(a)*r0,by+Math.sin(a)*r0); ctx.lineTo(bx+Math.cos(a)*r1,by+Math.sin(a)*r1); ctx.stroke(); }
  ctx.restore(); }
// ── VẼ BATTLE CAT ──
// 🪙 đồng xu kiểu The Battle Cats: viền đen, vàng phẳng, xoay quanh trục đứng (w = bề ngang lúc xoay)
function _btcCoin(x,y,r,rot){ const w=Math.max(0.18,Math.abs(Math.cos(rot))); ctx.beginPath(); ctx.ellipse(x,y,r*w,r,0,0,Math.PI*2); ctx.fillStyle='#ffc928'; ctx.fill(); ctx.lineWidth=Math.max(1,r*0.22); ctx.strokeStyle='#111'; ctx.stroke();
  if(w>0.4){ ctx.beginPath(); ctx.ellipse(x,y,r*w*0.55,r*0.6,0,0,Math.PI*2); ctx.lineWidth=Math.max(0.8,r*0.16); ctx.strokeStyle='#a86a00'; ctx.stroke(); } }
// 💰 số xu trên đầu Battle Cat: càng nhiều càng to, lên bậc mới thì nảy
function _btcMoneyDraw(f){ if(f.dead || btcGod || (f.hp||0)<=0 || _sdGone(f)) return; const B=_btcS(f), m=_btcMoney(f), t=B.ti+1, p=B.pop>0?Math.sin(B.pop/22*Math.PI):0, u=W/480;
  const fs=(13+t*1.7)*u*(1+0.35*p), y=_footY(f)+fs*0.35, txt=m.toLocaleString('en-US');
  ctx.save(); ctx.font=`900 ${fs.toFixed(1)}px "Montserrat",Arial,sans-serif`; ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.lineJoin='round';
  const r=fs*0.48, tw=ctx.measureText(txt).width, x0=Math.max(2*u,Math.min(W-tw-r*2.4-2*u,f.x-(tw+r*2.4)/2));
  _btcCoin(x0+r,y,r,tick*0.07); ctx.lineWidth=fs*0.28; ctx.strokeStyle='#111'; ctx.strokeText(txt,x0+r*2.4,y); ctx.fillStyle=p>0.1?'#ffffff':'#ffd54f'; ctx.fillText(txt,x0+r*2.4,y); ctx.restore(); }
// 💸 xu văng ra rồi tụ lại thành con mèo
function _btcCoinsDraw(){ for(const C of btcCoins){ const k=C.t/C.T, r=C.s*0.17; ctx.save();
  for(let i=0;i<C.n;i++){ const h=_btcH(C.seed+i*3.7), a=i/C.n*Math.PI*2+h*0.8, d=C.s*(1.1+1.5*_btcH(C.seed+i*9.1)), o=Math.min(1,k/BTC_OUT), e=1-Math.pow(1-o,3);
    let x=C.x+Math.cos(a)*d*e, y=C.y+Math.sin(a)*d*e-Math.sin(o*Math.PI)*C.s*0.6;
    if(k>BTC_OUT){ const q=Math.min(1,(k-BTC_OUT)/(1-BTC_OUT)*(1+0.25*h)), g=q*q; x+=(C.tx-x)*g; y+=(C.ty-y)*g; if(q>=1) continue; }
    _btcCoin(x,y,r*(0.8+0.4*h),C.t*0.5+i); }
  ctx.restore(); } }
// ⏳ số đếm thức tỉnh trên đầu (trên thanh máu) — mỗi giây số mới nảy lên
function _btcAwDraw(c){ const k=Math.max(0.55,Math.min(1,c.size/50)), n=Math.ceil(c.aw/BTC_TPS), fr=(c.aw%BTC_TPS)/BTC_TPS, pop=1+0.35*Math.max(0,fr-0.8)/0.2;
  const fs=Math.round(HPB_NUM*2.2*pop), y=Math.max(6,c.y-c.size-19*k)-HPB_NUM*1.05*k-HPB_NUM*1.3;
  ctx.save(); ctx.font=fs+'px "Press Start 2P",monospace'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineJoin='round';
  ctx.lineWidth=Math.max(3,fs*0.28); ctx.strokeStyle='#111'; ctx.strokeText(n,c.x,y); ctx.fillStyle=n<=1?'#ff7043':'#ffd54f'; ctx.fillText(n,c.x,y); ctx.restore(); }
function _btcDrawCats(){
  for(const q of btcFx){ if(q.k!=='ghost') continue; const DB=q.lv?BTC_T.bahamut.up[q.lv-1]:BTC_T.bahamut; if(!DB.img._crop) continue; const cl=_btcCell(DB,q.fi||0), k=q.t/q.T, h=q.s*DB.h, w=h*cl[2]/cl[3];   // 🐉 bóng mờ Bahamut lúc lao
    ctx.save(); ctx.globalAlpha=0.32*(1-k); ctx.translate(q.x,q.y); ctx.scale(q.fr?-1:1,1); ctx.drawImage(DB.img,cl[0],cl[1],cl[2],cl[3],-w/2,-h/2,w,h); ctx.restore(); }
  for(const c of btcCats){ if(c.cz){ _cbcDrawUnit(c); continue; } const D=_btcForm(c), im=D.img, hard=(c.stun||0)>0;   // ⬆️ dạng hiện tại (gốc hoặc nâng cấp)
    ctx.save(); if(c.flash>0 && !_lowTier(c)) ctx.filter='brightness(2.2)';
    const h=c.size*D.h, foot=c.size*D.ft, S0=c.size, Y0=c.y;
    c.size=Math.min(S0,c.owner.size*0.85); c.y=Math.max(c.size+24,Y0+foot-h*(D.an?D.an.hb:D.fr?0.93:1)+c.size+4); _drawUnitHpBar(c); if(c.aw>0) _btcAwDraw(c); c.size=S0; c.y=Y0;   // thanh máu ngay trên đầu ảnh, con to không kéo thanh dài quá
    const pop=Math.min(1,c.born/6), sq=c.sq>0?Math.sin(c.sq/12*Math.PI)*0.12:0, bob=(hard||D.an)?0:Math.abs(Math.sin((c.born+c.size)*0.18))*0.04;   // con có hoạt cảnh đi thật thì không nhún giả
    let lx=0, ly=0, lr=0; if(c.lg){ const k=Math.sin(Math.min(1,c.lg.t/BTC_PUNCH_T)*Math.PI); lx=Math.cos(c.lg.a)*c.size*0.4*k; ly=Math.sin(c.lg.a)*c.size*0.25*k; lr=c.lg.side*0.22*k+Math.cos(c.lg.a)*0.12*k; }   // 💪 huých: cả thân lao vào địch, nghiêng vai trái / phải
    if(c.st && !D.an){ const w2=Math.min(1,c.st.t/BTC_TITAN_WIND); if(c.st.t<BTC_TITAN_WIND){ ly-=c.size*0.25*w2*w2; lr+=(c._facingRight?1:-1)*0.12*w2; } }   // 🦍 giơ người lấy đà trước khi dậm
    ctx.fillStyle='rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(c.x,c.y+foot,c.size*0.75,c.size*0.16,0,0,Math.PI*2); ctx.fill();   // bóng tiếp đất
    ctx.save();
    if(c.kick && !D.an){ const u=c.kick.t/BTC_LEG_T, k=u<0.45?Math.pow(u/0.45,2):1-Math.pow((u-0.45)/0.55,2); const py=foot-h*0.86; let r=Math.atan2(c.kick.y-(c.y+py),c.kick.x-c.x)-Math.PI/2; r=Math.atan2(Math.sin(r),Math.cos(r));   // 🦵 xoay quanh ĐẦU cho 2 chân vung tới đúng hướng địch, duỗi dài ra lúc trúng
      ctx.translate(c.x,c.y+py); ctx.rotate(r*k); ctx.scale(1,1+0.15*k); ctx.translate(0,-py+foot); }
    else { ctx.translate(c.x+lx,c.y+ly+foot); ctx.rotate(lr); }
    const AK=c.ba&&D.ak&&D.ak.img._crop?D.ak:null;   // 🐉💜 đang ra đòn thức tỉnh → lưới khung đánh riêng (khung to hơn vì có vụ nổ), canh đúng chân + trục với khung bay
    if(AK){ const h2=c.size*AK.h, f2=c.size*AK.ft; ctx.translate(0,f2-foot); ctx.scale((c._facingRight?-1:1)*pop,pop); ctx.translate(0,-h2/2);
      const fi=Math.min(AK.an.n-1,Math.floor(c.ba.t*30*BTC_BA_SPD/BTC_TPS/2)), cl=_btcCell(AK,fi), w=h2*cl[2]/cl[3];
      if(fi<38 || fi>43) _drawStickerOutline(AK.img,cl[0],cl[1],cl[2],cl[3],w,h2,Math.max(1.2,c.size*0.036)*((duoCtx||ffa3Ctx)?2.4:1),_teamColor(c.team));
      ctx.drawImage(AK.img,cl[0],cl[1],cl[2],cl[3],-w/2,-h2/2,w,h2); ctx.restore(); ctx.restore();
      if(hard && debuffVfxImgs.stun) _drawDebuffFX(debuffVfxImgs.stun, c.x, c.y-c.size*0.8, c.size*1.8); continue; }
    ctx.scale((c._facingRight?-1:1)*pop*(1+sq),pop*(1-sq*0.8-bob)); ctx.translate(0,-h/2);   // nhún quanh CHÂN
    if(im._crop){ const n=D.fr||1, fi=D.an?_btcAnFrame(c,D):n<2?0:c.ck>0?(c.kn%2?3:5):hard?0:[0,1,0,2,4,1][Math.floor(c.born/7)%6], cl=_btcCell(D,fi), w=h*cl[2]/cl[3];   // 💃 Can Can: múa liên tục, ra đòn = khung đá cao · 🎞️ con có BTC_AN: khung đi / đánh thật của game
      _drawStickerOutline(im,cl[0],cl[1],cl[2],cl[3],w,h,Math.max(1.2,c.size*0.036)*((duoCtx||ffa3Ctx)?2.4:1),_teamColor(c.team));   // viền màu team như mọi meme
      ctx.drawImage(im,cl[0],cl[1],cl[2],cl[3],-w/2,-h/2,w,h); }
    else { ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(0,0,c.size,0,Math.PI*2); ctx.fill(); }
    ctx.restore(); ctx.restore();
    if(hard && debuffVfxImgs.stun) _drawDebuffFX(debuffVfxImgs.stun, c.x, c.y-c.size*0.8, c.size*1.8);
  }
}
// đòn của mèo + xu + số tiền + cảnh Cat God — TRÊN meme
function _btcDrawOver(){
  for(const q of btcFx){
    if(q.k==='ghost') continue;
    if(q.k==='pop'){ const u=q.t/q.T, R=q.s*(0.9+1.1*Math.sqrt(u)); ctx.save(); ctx.globalAlpha=1-u; ctx.strokeStyle='#ffd54f'; ctx.lineCap='round';   // 🪙 xu nhập lại: tia vàng bật ra
      for(let j=0;j<9;j++){ const a=j/9*Math.PI*2+_btcH(q.seed+j)*0.5; ctx.lineWidth=q.s*0.1*(1-u); ctx.beginPath(); ctx.moveTo(q.x+Math.cos(a)*R*0.75,q.y+Math.sin(a)*R*0.75); ctx.lineTo(q.x+Math.cos(a)*R*1.15,q.y+Math.sin(a)*R*1.15); ctx.stroke(); } ctx.restore(); continue; }
    if(q.k==='stomp'){ const u=q.t/q.T, s=q.s; ctx.save();   // 🦍 dậm đất: vết lõm + bụi tung 2 bên + đá vụn
      ctx.globalAlpha=0.35*(1-u); ctx.fillStyle='#000'; ctx.beginPath(); ctx.ellipse(q.x,q.y,s*1.2,s*0.3,0,0,Math.PI*2); ctx.fill();
      for(let j=0;j<10;j++){ const sd=j%2?1:-1, d=s*(0.5+1.6*Math.sqrt(u))*(0.7+0.5*_btcH(q.seed+j)), r=s*(0.25+0.25*_btcH(j*7+q.seed))*(0.6+u); ctx.globalAlpha=0.55*(1-u);
        ctx.fillStyle=j%3?'#d7ccc8':'#a1887f'; ctx.beginPath(); ctx.ellipse(q.x+sd*d,q.y-s*0.15-u*s*0.4*_btcH(j+q.seed),r*1.3,r*0.8,0,0,Math.PI*2); ctx.fill(); }
      for(let j=0;j<8;j++){ const a=-Math.PI*(0.15+0.7*_btcH(j*3+q.seed)), v=s*(1.2+_btcH(j*5)*1.2)*u; ctx.globalAlpha=1-u; ctx.fillStyle='#5d4037'; ctx.fillRect(q.x+Math.cos(a)*v-2,q.y+Math.sin(a)*v+u*u*s*1.2-2,4,4); }
      ctx.restore(); continue; }
    if(q.k==='spark'){ const u=q.t/q.T, R=q.s*(q.big?0.9:0.5)*(0.5+0.7*Math.sqrt(u)); ctx.save(); ctx.globalAlpha=1-u; ctx.fillStyle=q.big?'#fff59d':'#ffffff'; ctx.strokeStyle='#000'; ctx.lineWidth=2;   // tia đòn 4 cánh kiểu Battle Cats
      ctx.beginPath(); for(let j=0;j<8;j++){ const a=q.a+j*Math.PI/4, r=j%2?R*0.28:R; const px=q.x+Math.cos(a)*r, py=q.y+Math.sin(a)*r; j?ctx.lineTo(px,py):ctx.moveTo(px,py); } ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore(); continue; }
    if(q.k==='shove'){ const u=q.t/q.T, al=1-u, R=q.s*(0.35+0.9*Math.sqrt(u));   // 💪 cú huých: lõi trắng chát + vạch lực bắn THEO HƯỚNG huých (nửa trước), cú 2 to hơn
      ctx.save(); ctx.translate(q.x,q.y); ctx.globalCompositeOperation='lighter'; const big=q.n?1.3:1;
      if(u<0.35){ ctx.fillStyle=`rgba(255,255,255,${1-u/0.35})`; ctx.beginPath(); ctx.arc(0,0,q.s*0.32*big*(1+u),0,Math.PI*2); ctx.fill(); }
      ctx.strokeStyle=`rgba(255,236,190,${al})`; ctx.lineCap='round';
      for(let j=0;j<7;j++){ const aa=q.a+(j-3)*0.32+q.side*0.1, r0=R*0.35*big, r1=R*(0.8+0.35*((j*37)%5)/5)*big; ctx.lineWidth=Math.max(1.5,q.s*0.09*(1-u)); ctx.beginPath(); ctx.moveTo(Math.cos(aa)*r0,Math.sin(aa)*r0); ctx.lineTo(Math.cos(aa)*r1,Math.sin(aa)*r1); ctx.stroke(); }
      ctx.restore(); continue; }
    if(q.k==='bite'){ const u=q.t/q.T, close=Math.min(1,u/0.45), al=u<0.6?1:1-(u-0.6)/0.4, x=q.o&&!q.o.dead?q.o.x:q.x, y=q.o&&!q.o.dead?q.o.y:q.y, s=q.s;
      ctx.save(); ctx.translate(x,y); ctx.rotate(q.a); ctx.globalAlpha=al; ctx.lineJoin='round';
      for(const sg of [-1,1]){ const oy=sg*s*(0.75-0.62*close);   // hàm trên / hàm dưới khép vào
        ctx.beginPath(); ctx.moveTo(-s*0.75,oy); for(let k=0;k<4;k++){ const x0=-s*0.75+k*s*0.375; ctx.lineTo(x0+s*0.1875,oy-sg*s*0.32); ctx.lineTo(x0+s*0.375,oy); } ctx.closePath();
        ctx.fillStyle='#ffffff'; ctx.fill(); ctx.lineWidth=2.2; ctx.strokeStyle='#111'; ctx.stroke(); }
      ctx.restore(); }
  }
  for(const f of fighters) if(f.type==='battlecat') _btcMoneyDraw(f);
  _btcCoinsDraw();
  if(btcGod) _btcDrawGod();
}
// ☝️ cảnh UNCREATION (xem mốc giờ ở _btcGodStart)
// ☝️ 0–0.45s trên sân: sân tối sầm, Cat God phóng vào phía đối thủ (rồi cắt sang bích hoạ — _btcGodScreen)
function _btcDrawGod(){ const G=btcGod, ms=performance.now()-G.t0; if(ms>=BTC_GOD_CUT) return; const im=BTC_GOD_IMG, o=G.o, X=o.x, Y=o.y, s=o.size||40, B=Math.max(W,H)*3;
  ctx.save(); const g=ctx.createRadialGradient(X,Y,s*1.5,X,Y,s*5.5), k=Math.min(1,ms/90); g.addColorStop(0,'rgba(6,3,14,0)'); g.addColorStop(1,`rgba(6,3,14,${0.86*k})`); ctx.fillStyle=g; ctx.fillRect(-B,-B,B*2+W,B*2+H);
  if(im._crop){ const h=H*0.72, w=h*im.naturalWidth/im.naturalHeight, d=G.dir, e=1-Math.pow(1-Math.min(1,ms/BTC_GOD_IN),3), gap=s*1.7, off=(1-e)*W*1.3;
    ctx.translate(X-d*(gap+off),Y-gap*0.7-off*0.6); ctx.scale(d,1); ctx.drawImage(im,-w*BTC_GOD_TIP[0],-h*BTC_GOD_TIP[1],w,h); }
  ctx.restore(); }
// 🎨 nướng ảnh sang tông BÍCH HOẠ 1 lần (bớt rực, ngả vữa ấm) — không filter mỗi khung
function _btcFrescoBake(S,k){ if(!S || !S.img || !(S.sw>0)) return null; const M=420, r=Math.min(M/S.sw,M/S.sh), w=Math.max(1,Math.round(S.sw*r)), h=Math.max(1,Math.round(S.sh*r));
  const c=document.createElement('canvas'); c.width=w; c.height=h; const g=c.getContext('2d');
  g.filter=`sepia(${k}) saturate(${1-k*0.8}) contrast(0.96)`; if(S.fl){ g.translate(w,0); g.scale(-1,1); } g.drawImage(S.img,S.sx,S.sy,S.sw,S.sh,0,0,w,h); g.setTransform(1,0,0,1,0,0); g.filter='none';
  g.globalCompositeOperation='source-atop'; g.fillStyle=`rgba(200,165,115,${k*0.45})`; g.fillRect(0,0,w,h);
  g.globalCompositeOperation='destination-out'; const fd=g.createLinearGradient(0,h*0.86,0,h); fd.addColorStop(0,'rgba(0,0,0,0)'); fd.addColorStop(1,'rgba(0,0,0,1)'); g.fillStyle=fd; g.fillRect(0,h*0.86,w,h*0.14);   // mép dưới tan vào tranh (ảnh cắt ngang hông không lộ mép thẳng)
  return c; }
// 🎨 cutscene bích hoạ — toạ độ MÀN HÌNH, phủ kín khung (gọi sau mọi lớp world, cạnh _feBoomScreen)
function _btcGodScreen(){ const G=btcGod; if(!G) return; const ms=performance.now()-G.t0; if(ms<BTC_GOD_CUT || (ms>=BTC_GOD_END && !G.final)) return;   // đối thủ CUỐI: đứng luôn ở bức tranh tới hết video, không về sân
  const bg=BTC_FRESCO, gi=BTC_GOD_IMG; if(!bg._crop || !gi._crop) return;
  if(G.foeC===undefined) G.foeC=_btcFrescoBake(G.spr,0.32);
  if(!G.godC) G.godC=_btcFrescoBake({img:gi,sx:0,sy:0,sw:gi.naturalWidth,sh:gi.naturalHeight},0.12);
  const vw=_viewW||W, vh=_viewH||H, F=BTC_FR, tX=vw*F.tip[0], tY=vh*F.tip[1];
  const touch=ms>=BTC_GOD_TOUCH, close=ms>=BTC_GOD_CLOSE && !touch, ut=touch?Math.min(1.2,(ms-BTC_GOD_TOUCH)/(BTC_GOD_KILL-BTC_GOD_TOUCH)):0;
  const reach=touch?1:Math.pow(Math.max(0,Math.min(1,(ms-BTC_GOD_CUT)/(BTC_GOD_TOUCH-BTC_GOD_CUT))),2.2), gx=vw*F.gap0*(1-reach);   // ngón tay rướn dần, chậm rồi nhanh
  const fc=G.foeC, fS=vw*F.foeS, fw=fc?(fc.width>=fc.height?fS:fS*fc.width/fc.height):0, fh=fc?(fc.height>fc.width?fS:fS*fc.height/fc.width):0, fx=tX+fw*0.5, fy=vh*F.foeY;
  const cX=fx-fw*0.5, cY=tY;                                                                                          // điểm chạm = mép trái đối thủ, ngang đầu ngón tay
  ctx.save(); ctx.setTransform(_ARENA_SS,0,0,_ARENA_SS,0,0); ctx.globalCompositeOperation='source-over'; ctx.globalAlpha=1; ctx.filter='none';
  ctx.fillStyle='#d8cbb0'; ctx.fillRect(0,0,vw,vh);
  ctx.save();
  if(close){ const u=(ms-BTC_GOD_CLOSE)/(BTC_GOD_TOUCH-BTC_GOD_CLOSE), z=2.1+0.3*u, mx=(tX-gx+cX)/2; ctx.translate(vw/2,vh/2); ctx.scale(z,z); ctx.translate(-mx,-cY); }   // 🔍 cận khe hở
  else { const z=touch?1.06+0.03*Math.min(1,ut):1+0.05*(ms-BTC_GOD_CUT)/(BTC_GOD_CLOSE-BTC_GOD_CUT); ctx.translate(vw/2,vh/2); ctx.scale(z,z); ctx.translate(-vw/2,-vh/2); }
  const sh=touch&&ut<0.25?(1-ut/0.25)*vw*0.012:0; if(sh) ctx.translate((_btcH(Math.floor(ms/33))-0.5)*sh*2,(_btcH(Math.floor(ms/33)+7)-0.5)*sh*2);
  { const k=Math.max(vw/bg.naturalWidth,vh/bg.naturalHeight), w=bg.naturalWidth*k, h=bg.naturalHeight*k; ctx.drawImage(bg,(vw-w)/2,(vh-h)/2,w,h); }   // nền phủ kín
  { const gc=G.godC, w=vw*F.godW, h=w*gc.height/gc.width; ctx.drawImage(gc,tX-gx-w*BTC_GOD_TIP[0],tY-h*BTC_GOD_TIP[1],w,h); }                        // Cat God trên đồi = Adam
  if(fc){ if(!touch) ctx.drawImage(fc,fx-fw/2,fy-fh/2,fw,fh);                                                                                         // đối thủ trong áo choàng = chỗ của Chúa
    else { const N=16, cw=fc.width/N, chh=fc.height/N, dw=fw/N, dh=fh/N, D=Math.hypot(fw,fh), x0=fx-fw/2, y0=fy-fh/2;                               // ✨ (anh 06/12) TAN BIẾN từ chỗ chạm lan ra khắp người
      for(let j=0;j<N;j++) for(let i=0;i<N;i++){ const cx=x0+(i+0.5)*dw, cy=y0+(j+0.5)*dh, ax=(cx-cX)/D, ay=(cy-cY)/D, st=0.04+Math.hypot(ax,ay)*0.75+(_btcH(i*13+j*7)-0.5)*0.08, q=(ut-st)/0.3;
        if(q<=0){ ctx.drawImage(fc,i*cw,j*chh,cw,chh,cx-dw/2-0.5,cy-dh/2-0.5,dw+1,dh+1);
          if(q>-0.1){ ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=(1+q/0.1)*0.85; ctx.fillStyle='#fff3c4'; ctx.fillRect(cx-dw/2,cy-dh/2,dw,dh); ctx.restore(); } }   // mép đang tan sáng rực
        else if(q<1){ const h=_btcH(i+j*31), px=cx+(ax*0.7+(h-0.5)*0.6+0.25)*q*fS*0.55, py=cy+ay*q*fS*0.2-q*q*fS*0.4, k=(1-q)*0.8;                    // bụi sáng bay đi
          ctx.save(); ctx.globalAlpha=1-q; ctx.drawImage(fc,i*cw,j*chh,cw,chh,px-dw*k/2,py-dh*k/2,dw*k,dh*k); ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=(1-q)*0.5; ctx.fillStyle='#ffe9a8'; ctx.fillRect(px-dw*k/2,py-dh*k/2,dw*k,dh*k); ctx.restore(); } } } }
  if(touch && ut<0.45){ const u=ut/0.45; ctx.save(); ctx.globalCompositeOperation='lighter';                                                                // 💥 LOÉ SÁNG tại chỗ chạm
    const g=ctx.createRadialGradient(cX,cY,0,cX,cY,vw*(0.12+0.25*u)); g.addColorStop(0,`rgba(255,255,240,${1-u})`); g.addColorStop(0.35,`rgba(255,226,150,${0.7*(1-u)})`); g.addColorStop(1,'rgba(255,200,120,0)'); ctx.fillStyle=g; ctx.fillRect(cX-vw,cY-vw,vw*2,vw*2);
    ctx.globalAlpha=Math.max(0,1-u*1.6); ctx.fillStyle='#fff7d6';
    for(let j=0;j<12;j++){ const a=j/12*Math.PI*2+0.13, L=vw*(0.14+0.34*u)*(j%2?0.6:1), w=vw*0.013*(1-u); ctx.beginPath(); ctx.moveTo(cX-Math.sin(a)*w,cY+Math.cos(a)*w); ctx.lineTo(cX+Math.cos(a)*L,cY+Math.sin(a)*L); ctx.lineTo(cX+Math.sin(a)*w,cY-Math.cos(a)*w); ctx.closePath(); ctx.fill(); }
    ctx.restore(); }
  ctx.restore();
  { const v=ctx.createRadialGradient(vw/2,vh*0.5,vw*0.45,vw/2,vh*0.5,vh*0.75); v.addColorStop(0,'rgba(40,24,10,0)'); v.addColorStop(1,'rgba(40,24,10,0.55)'); ctx.fillStyle=v; ctx.fillRect(0,0,vw,vh); }   // góc tối như tranh cũ
  if(touch && ut>0.12){ const a=Math.min(1,(ut-0.12)/0.2), fs=Math.round(vw*0.105); ctx.globalAlpha=a; ctx.font=`700 ${fs}px "Times New Roman",Georgia,serif`; ctx.textAlign='center'; ctx.textBaseline='middle';   // 🏛️ chữ khắc kiểu La Mã
    if('letterSpacing' in ctx) ctx.letterSpacing=Math.round(fs*0.12)+'px'; ctx.lineJoin='round'; ctx.lineWidth=fs*0.16; ctx.strokeStyle='#2a1a0c'; ctx.strokeText('UNCREATION',vw/2,vh*0.15); ctx.fillStyle='#f1dfae'; ctx.fillText('UNCREATION',vw/2,vh*0.15);
    if('letterSpacing' in ctx) ctx.letterSpacing='0px'; ctx.globalAlpha=1; }
  let fl=0; if(ms<BTC_GOD_CUT+160) fl=1-(ms-BTC_GOD_CUT)/160; if(ms>=BTC_GOD_TOUCH && ms<BTC_GOD_TOUCH+60) fl=0.45*(1-(ms-BTC_GOD_TOUCH)/60); if(ms>=BTC_GOD_KILL && !G.final) fl=Math.min(1,(ms-BTC_GOD_KILL)/(BTC_GOD_END-BTC_GOD_KILL)*1.6);   // chớp trắng: vào · chạm (nhẹ) · ra (chỉ khi trận còn tiếp)
  if(fl>0){ ctx.globalAlpha=Math.min(1,fl); ctx.fillStyle='#ffffff'; ctx.fillRect(0,0,vw,vh); }
  ctx.restore(); }
// 🏪 BẢNG GIÁ dưới sàn (chỗ CTA cũ) — chỉ hiện khi có Battle Cat trong trận: mua nổi = sáng · đang để dành = viền vàng + thanh chạy · chưa tới = bóng đen
const _btcSil=new Map();
function _btcIcon(D,dark,k,lv){ k=k||D.k; const key=k+(lv||0)+(dark?1:0); if(_btcSil.has(key)) return _btcSil.get(key); const im=D.img; if(!im._crop) return null; const cl=_btcCell(D,0), b=D.an?D.an.bb:[0,0,1,1], bx=cl[0]+b[0]*cl[2], by=cl[1]+b[1]*cl[3], fw=b[2]*cl[2], fh=b[3]*cl[3];   // con có hoạt cảnh: lấy khung thân của ô đầu
  const R={leg:[0,0,1,0.36],titan:[0.02,0,0.96,0.42],cancan:[0.1,0.1,0.8,0.8],god:[0.02,0,0.42,0.52]}[k]||[0,0,1,1], c=document.createElement('canvas'); c.width=c.height=144; const g=c.getContext('2d');   // cắt phần đầu cho dễ nhận mặt
  const sw=fw*R[2], sh=fh*R[3], q=144/Math.max(sw,sh); g.imageSmoothingQuality='high'; g.drawImage(im,bx+fw*R[0],by+fh*R[1],sw,sh,(144-sw*q)/2,(144-sh*q)/2,sw*q,sh*q);
  if(dark){ g.globalCompositeOperation='source-atop'; g.fillStyle='rgba(28,32,50,0.6)'; g.fillRect(0,0,144,144); } _btcSil.set(key,c); return c; }
function _btcShopDraw(){ const f=fighters.find(o=>o.type==='battlecat' && !o.dead); if(!f) return; const B=_btcS(f), m=_btcMoney(f), god=btcGod&&btcGod.f===f, t=god?6:_btcBest(B,m), nx=god?-1:_btcNext(B,t), u=W/480;
  const gp=5*u, cw=(W-gp*6)/7, ch=cw*1.28, y0=H+W*0.055, prev=t>=0?_btcPrice(B,t):BTC_M0; ctx.save(); ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineJoin='round';
  for(let i=0;i<7;i++){ const D=BTC_TIERS[i], used=!!(B.used&(1<<i)) && !(god&&i===6), ac=used && _btcAlive(f,D.k), alive=!!ac, lv=ac?ac.lv||0:0, max=alive, sold=used && !alive;   // (anh 06/12) chết = X · còn sống = icon dạng hiện tại (đã thức tỉnh thì dạng mới)
    const P=_btcPrice(B,i), open=_btcOpen(B,i), on=open && m>=P && !god, cur=i===nx, x=i*(cw+gp), y=y0-(i===t?3*u:0);
    ctx.beginPath(); ctx.roundRect(x,y,cw,ch,7*u); ctx.fillStyle=on?'#fff3cd':max?'#3b4262':'#2b3046'; ctx.fill();
    if(cur){ const k=Math.max(0,Math.min(1,Math.log(m/prev)/Math.log(P/prev))); ctx.save(); ctx.clip(); ctx.fillStyle='#c98f12'; ctx.fillRect(x,y+ch*(1-k),cw,ch*k); ctx.restore(); }   // đang để dành tiền mua con này: đổ đầy dần
    ctx.beginPath(); ctx.roundRect(x,y,cw,ch,7*u); ctx.lineWidth=(i===t||cur?3:1.6)*u; ctx.strokeStyle=i===t?'#ffffff':cur?'#ffd54f':'#111'; ctx.stroke();
    const F=(lv&&D.up)?D.up[lv-1]:D, ic=_btcIcon(F,!on&&!cur&&!alive,D.k,lv), a=cw*0.84; if(ic) ctx.drawImage(ic,x+(cw-a)/2,y+cw*0.07,a,a);
    const fs=cw*0.235; ctx.font=`900 ${fs.toFixed(1)}px "Montserrat",Arial,sans-serif`; ctx.lineWidth=fs*0.3; ctx.strokeStyle='#111'; const ty=y+ch-fs*0.72, txt=P; ctx.strokeText(txt,x+cw/2,ty); ctx.fillStyle=on||cur?'#ffd54f':max?'#cfd6ea':'#9aa3bd'; ctx.fillText(txt,x+cw/2,ty);
    if(sold){ ctx.beginPath(); ctx.roundRect(x,y,cw,ch,7*u); ctx.fillStyle='rgba(10,12,22,0.55)'; ctx.fill(); ctx.lineWidth=3.5*u; ctx.strokeStyle='#ef5350'; ctx.lineCap='round';   // đã chết → gạch chéo đỏ (1 mạng, không gọi lại)
      ctx.beginPath(); ctx.moveTo(x+cw*0.2,y+ch*0.2); ctx.lineTo(x+cw*0.8,y+ch*0.8); ctx.moveTo(x+cw*0.8,y+ch*0.2); ctx.lineTo(x+cw*0.2,y+ch*0.8); ctx.stroke(); } }
  ctx.restore(); }
// 🔍 nhún thân Battle Cat (gọi trong draw của Fighter)
function _btcSquash(f){ const B=f._btc; if(!B || !(B.sq>0)) return [1,1]; const k=Math.sin(Math.min(1,B.sq/16)*Math.PI)*0.1; return [1+k,1-k]; }
