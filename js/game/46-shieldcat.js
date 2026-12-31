// 🌍 thế giới (sau _bounceFighters): địch bị nhấc · bị ném bay vào tường · mảnh sàn bay
// ⛔ (anh 29/11, nhắc NHIỀU LẦN) HARD CC = CỨNG ĐƠ: ảnh động (gif / sprite sheet) đứng ở 1 khung, không đổi ảnh tấn công, không nhún bước.
//    Mọi kiểu khống chế cứng mới (đóng băng, bị bê, cắm đầu xuống sàn…) → thêm điều kiện vào đây.
// ===== 🛡️ SHIELD CAT (anh 06/12) — mèo cầm kiếm đỏ + khiên gỗ, mặt ngơ rồi GÀO "AAAA" (short youtube.com/shorts/_G0BY9BBwgc, tiếng gốc 3 đoạn hét) =====
// THƯỜNG: mặt ngơ đi tới, sát địch thì ĐÂM kiếm đỏ (nhẹ, nhanh).
// HÉT (mỗi ~4s): đứng lại, giơ khiên + vung kiếm, gào 1 trong 3 đoạn hét của video (dài / vừa / ngắn, bốc ngẫu nhiên theo seed).
//   Đang hét: KHIÊN CHẶN MỌI DAME (keng + BLOCK), mỗi đòn chặn được +1 thanh kiếm nhỏ dưới chân.
//   Hét xong → HÚC KHIÊN: lao thẳng, dame = gốc theo đoạn hét (60/80/100) + 30 / đòn đã chặn, hất văng + choáng ngắn.
// VFX riêng: chữ "A" bay ra từ miệng (hét dài = nhiều + to hơn) · cú húc in hình KHIÊN BÁT GIÁC lên điểm chạm. Không quầng sáng / vòng.
// ĐIỂM NHẤN (<30% máu, 1 lần / trận) — SHIELD ARMY: 5 Shield Cat y hệt (ảnh gốc) hiện thành cột ở mép sân sau lưng, CÙNG GÀO 1 lúc (3 lớp tiếng),
//   rồi cả bức tường khiên chạy càn ngang hết sân: ai bị quét trúng ăn dame lớn + văng + choáng.
// Khung hình: SC_SHEET (8×4, 30 khung): 0 = đứng ngơ · 1–4 giơ kiếm · 5–27 gào vung kiếm · 28–29 hạ xuống. Bị khống chế cứng → đứng 1 khung (nhánh sheet chung).
const SHC_TPS=60*GAME_SPEED*TIME_SCALE, _shcT=s=>Math.round(s*SHC_TPS);
const SHC_SHEET=new Image(); SHC_SHEET._cols=8; SHC_SHEET._rows=4; SHC_SHEET._frames=30; SHC_SHEET._noMask=true; SHC_SHEET.src='assets/img/shieldcat/SC_SHEET.webp';
const SHC_VIS_MUL=1.2, SHC_MOUTH=[0.56,0.55], SHC_SHIELD=[0.68,0.72];
const SHC_TAKES=[{k:'shc_scream_long',d:2.09,w:0.3,dm:100,ev:3,sz:1.0},{k:'shc_scream_med',d:1.11,w:0.4,dm:80,ev:4,sz:0.85},{k:'shc_scream_short',d:0.55,w:0.3,dm:60,ev:5,sz:0.7}];
const SHC_POKE_CD=_shcT(0.55), SHC_POKE_HIT=_shcT(0.12), SHC_POKE_BACK=_shcT(0.12), SHC_POKE_DMG=40, SHC_POKE_KB=2.5,
      SHC_SCR_FIRST=_shcT(1.6), SHC_SCR_CD=_shcT(2.5), SHC_BLK_DMG=30, SHC_BLK_MAX=10,
      SHC_BASH_T=_shcT(0.45), SHC_BASH_SPD=15, SHC_BASH_DIST=90, SHC_BASH_KB=16, SHC_BASH_STUN=_shcT(0.3), SHC_BASH_REC=_shcT(0.15),
      SHC_ARMY_HP=0.3, SHC_ARMY_N=10, SHC_ARMY_IN=_shcT(0.25), SHC_ARMY_SCR=_shcT(1.11), SHC_ARMY_RUN=_shcT(0.8), SHC_ARMY_DMG=150, SHC_ARMY_KB=14, SHC_ARMY_STUN=_shcT(0.6);
// (anh 06/12 tối) HÉT = KÉO địch về dần (SHC_PULL/tick, mạnh dần) + 10 dame/s (SHC_SCR_DPS) · hét TRỌN tiếng xong, địch đã bị kéo sát → đập khiên NGAY, văng mạnh; văng trúng tường ăn thêm SHC_WALL_DMG
//   hét xong mà địch còn xa → lao 1 lần NGẮN (tối đa SHC_BASH_DIST) · đánh thường chỉ chạm cận chiến, KHÔNG lướt
const SHC_PULL=1.5, SHC_SCR_DPS=10, SHC_WALL_DMG=60, SHC_FLY_T=_shcT(0.7);
let shcFx=[], shcArmy=null;
const _shcH=x=>{ const s=Math.sin(x*127.1+311.7)*43758.5453; return s-Math.floor(s); };
function _shcS(f){ return f._shc||(f._shc={ph:null,t:0,T:0,tgt:null,dir:1,pokeCd:_shcT(0.3),scrCd:SHC_SCR_FIRST,take:null,blk:0,bdm:0,hit:false,army:false,n:0}); }
function _shcBusy(f){ const P=f._shc; return !!(P && P.ph); }
function _shcNearest(f){ let b=null, bd=1e9; for(const o of _mwlFoes(f.team)){ const d=Math.hypot(o.x-f.x,o.y-f.y); if(d<bd){ bd=d; b=o; } } return [b,bd]; }
function _shcEnd(P){ P.ph=null; P.t=0; P.tgt=null; }
// ⏱️ gọi trong _updateCore
function _shcTick(f){ const P=_shcS(f);
  if(f.dead){ if(P.ph) _shcEnd(P); return; }
  const cc=(f.stun||0)>0 || _hardCC(f);
  if(P.pokeCd>0) P.pokeCd--;
  if(P.ph==='army'){ _shcArmyTick(f,P,cc); return; }
  if(P.ph==='scr'){ if(cc){ _shcEnd(P); P.scrCd=_shcT(1); return; }   // bị khống chế giữa lúc hét → bỏ dở (giữ số kiếm đã chặn cho lần sau)
    P.t++; if(P.t%P.take.ev===0) _shcLetter(f,P.take.sz);
    _shcPull(f,P);
    if(P.t>=P.T) _shcBashStart(f,P); return; }   // (anh 06/12) HÉT TRỌN tiếng rồi mới đập khiên (địch đã bị kéo sát thì đập tại chỗ, còn xa thì lao ngắn)
  if(P.ph==='bash'){ _shcBash(f,P); return; }
  if(P.ph==='poke'){ _shcPoke(f,P,cc); return; }
  if(P.scrCd>0) P.scrCd--;
  if(cc) return;
  if(!P.army && f.hp>0 && f.hp<=f.maxHp*SHC_ARMY_HP){ _shcArmyStart(f,P); return; }
  if(P.scrCd<=0){ _shcScream(f,P); return; }
  const [o,d]=_shcNearest(f); if(!o || P.pokeCd>0 || d>f.size+(o.size||20)+30) return;   // chỉ chạm cận chiến
  P.ph='poke'; P.t=0; P.tgt=o; P.dir=Math.sign(o.x-f.x)||P.dir; }
// 🗡️ đâm kiếm
function _shcPoke(f,P,cc){ P.t++; const o=P.tgt, u=W/480;
  if(cc){ _shcEnd(P); P.pokeCd=SHC_POKE_CD; return; }
  if(P.t===SHC_POKE_HIT && o && !o.dead && o.hp>0 && Math.hypot(o.x-f.x,o.y-f.y)<=f.size+(o.size||20)+34){
    _mwlHit(o,SHC_POKE_DMG,f);
    if(fighters.includes(o) && !_hardCC(o)){ const a=Math.atan2(o.y-f.y,o.x-f.x)||0; o.vx+=Math.cos(a)*SHC_POKE_KB; o.vy+=Math.sin(a)*SHC_POKE_KB; }
    playSample('se_slash',0.45,0.18); shcFx.push({k:'stab',x:o.x-P.dir*(o.size||20)*0.35,y:o.y-(o.size||20)*0.05,s:o.size||20,dir:P.dir,t:0,T:_shcT(0.2)}); }
  if(P.t>=SHC_POKE_HIT+SHC_POKE_BACK){ _shcEnd(P); P.pokeCd=SHC_POKE_CD; } }
// 😱 hét (bốc 1 trong 3 đoạn)
function _shcPick(){ const r=Math.random(); let acc=0; for(const T of SHC_TAKES){ acc+=T.w; if(r<acc) return T; } return SHC_TAKES[0]; }
function _shcScream(f,P){ const T=_shcPick(); P.ph='scr'; P.t=0; P.take=T; P.T=_shcT(T.d); f.vx=0; f.vy=0;
  const [o]=_shcNearest(f); if(o) P.dir=Math.sign(o.x-f.x)||P.dir; playSample(T.k,1.0,T.d+0.05); addShake(2,4); }
// 🧲 tiếng hét kéo địch lại gần dần + 10 dame/s
function _shcPull(f,P){ const u=W/480, k=Math.min(1,P.t/_shcT(0.35)), dot=P.t%_shcT(0.5)===0; P.pl=[];
  for(const o of _mwlFoes(f.team)){
    if(dot){ if(fighters.includes(o)) o.takeDamage(SHC_SCR_DPS/2,f,false,true,'😱'); else _summonTakeDamage(o,SHC_SCR_DPS/2,f,false,true,'😱'); if(o.dead || o.hp<=0) continue; }
    if(o._gkHeld || o._gkStuck) continue; const dx=f.x-o.x, dy=f.y-o.y, d=Math.hypot(dx,dy)||1, stop=f.size+(o.size||20)+4; if(d<=stop) continue;
    const sp=Math.min(d-stop,SHC_PULL*u*k); o.x+=dx/d*sp; o.y+=dy/d*sp; P.pl.push({o,ux:dx/d,uy:dy/d,k}); } }   // P.pl: ai đang bị lôi (vẽ vệt kéo)
// chữ "A" bay ra từ miệng (vị trí miệng đọc lúc vẽ → không đụng logic)
function _shcLetter(f,sz,ox,oy,dir){ const P=f&&f._shc, n=(P?P.n++:0)*1.37+tick*0.37+(ox||0)*0.013+(oy||0)*0.007;
  shcFx.push({k:'A',f:ox==null?f:null,ox,oy,dir:dir||(P?P.dir:1),a:(_shcH(n)-0.6)*1.5,v:(2.2+1.6*_shcH(n+3.3))*sz,sz,ph:_shcH(n+7.1)*6.28,t:0,T:_shcT(0.55)}); }
// 🛡️ khiên chặn: gọi đầu _takeDamageCore
function _shcBlock(f,dmg,attacker,isBurn,isDot){ const P=f._shc; if(!P || (P.ph!=='scr' && P.ph!=='army') || !(dmg>0)) return false;
  if(_susEjectKill || _killSilent || _smExecKill) return false;
  if(isBurn || isDot || attacker===f) return true;   // cháy / độc cũng không lọt khiên, nhưng không tính kiếm
  if(f._shcBlkTick===tick) return true; f._shcBlkTick=tick;
  P.blk=Math.min(SHC_BLK_MAX,P.blk+1); playSample('se_sword_clash',0.5,0.22); addShake(2,4);
  floatTexts.push(_ftFollow({x:f.x,y:f.y-f.size-14,text:'BLOCK',color:'#ffe0b2',life:26},f));
  shcFx.push({k:'blk',f,n:P.blk,t:0,T:_shcT(0.22)}); return true; }
// 💥 húc khiên
function _shcBashStart(f,P){ const [o]=_shcNearest(f); P.bdm=(P.take?P.take.dm:70)+SHC_BLK_DMG*P.blk;
  if(!o){ _shcEnd(P); P.scrCd=SHC_SCR_CD; P.blk=0; return; }
  P.ph='bash'; P.t=0; P.tgt=o; P.hit=false; P.dist=0; P.dir=Math.sign(o.x-f.x)||P.dir; playSample('se_whoosh_fast',0.5,0.25); }
function _shcBash(f,P){ P.t++; const o=P.tgt, ok=o && !o.dead && o.hp>0, u=W/480;
  if(!P.hit){
    if(!ok || P.t>SHC_BASH_T || P.dist>=SHC_BASH_DIST*u){ _shcEnd(P); P.scrCd=SHC_SCR_CD; P.pokeCd=_shcT(0.2); P.blk=0; return; }
    const dx=o.x-f.x, dy=o.y-f.y, d=Math.hypot(dx,dy)||1, stop=f.size+(o.size||20)+6; P.dir=Math.sign(dx)||P.dir;
    if(d>stop){ const sp=Math.min(d-stop,SHC_BASH_SPD*u,SHC_BASH_DIST*u-P.dist); P.dist+=sp; f.x=Math.max(f.size,Math.min(W-f.size,f.x+dx/d*sp)); f.y=Math.max(f.size,Math.min(H-f.size,f.y+dy/d*sp)); }
    if(P.t%2===0) shcFx.push({k:'streak',f,x:f.x,y:f.y,s:f.size,dir:P.dir,t:0,T:_shcT(0.18)});
    if(d<=stop+10){ P.hit=true; P.t=0; const a=Math.atan2(dy,dx)||0, kb=SHC_BASH_KB+0.5*P.blk;
      _mwlHit(o,P.bdm,f);
      if(fighters.includes(o) && !_hardCC(o)){ o.vx+=Math.cos(a)*kb; o.vy+=Math.sin(a)*kb; o.stun=Math.max(o.stun||0,SHC_BASH_STUN); o._shcFly={t:SHC_FLY_T,f}; }   // văng → trúng tường ăn thêm dame (_shcWorldTick)
      playSample('se_punch_heavy',0.7,0.3); addShake(5+Math.min(5,P.blk),8);
      shcFx.push({k:'oct',x:o.x-P.dir*(o.size||20)*0.3,y:o.y,s:(o.size||20)*(1+0.06*P.blk),t:0,T:_shcT(0.32)}); P.blk=0; }
    return; }
  if(P.t>=SHC_BASH_REC){ _shcEnd(P); P.scrCd=SHC_SCR_CD; P.pokeCd=_shcT(0.2); } }
// 🛡️🛡️🛡️ SHIELD ARMY
function _shcArmyStart(f,P){ P.army=true; P.ph='army'; P.t=0; f.vx=0; f.vy=0;
  const [o]=_shcNearest(f); const dir=o ? (Math.sign(o.x-f.x)||1) : (f.x<W/2?1:-1); P.dir=dir;
  // (anh 06/12) 2 HÀNG xếp khít, KHÔNG đè nhau: hàng trước n con dàn đều (cách nhau ≥ 1 thân), hàng sau n-1 con so le vào khe, lùi đủ 1 bề ngang thân
  const s=f.size, hc=0.85*(f._shcXf?f._shcXf.h:s*2*SHC_VIS_MUL), gx=hc*0.95, x0=dir>0 ? s*1.3+gx : W-s*1.3-gx, list=[];
  const top=H*0.04+hc*0.5, bot=H*0.96-hc*0.5, n=Math.max(2,Math.min(Math.ceil(SHC_ARMY_N/2),Math.floor((bot-top)/(hc*1.02))+1)), sp=(bot-top)/(n-1);
  for(let i=0;i<n-1;i++) list.push({y:top+sp*(i+0.5), ox:-dir*gx, d:0});   // hàng sau (vẽ trước) · (anh 06/12) cả đội hiện + HÉT CÙNG LÚC
  for(let i=0;i<n;i++) list.push({y:top+sp*i, ox:0, d:0});
  shcArmy={f,team:f.team,dir,x0,x:x0,s,list,t:0,hit:new Set()};
  addShake(4,10); }
function _shcArmyTick(f,P,cc){ P.t++;
  if(P.t<=SHC_ARMY_IN+SHC_ARMY_SCR && P.t>SHC_ARMY_IN && P.t%4===0) _shcLetter(f,0.9);
  if(P.t>=SHC_ARMY_IN+SHC_ARMY_SCR){ P.take=SHC_TAKES[1]; _shcBashStart(f,P); } }
// 📢 (anh 06/12 "không thấy tiếng đồng thanh của shield wall") cả đội gào ĐỒNG THANH: nhiều giọng khác nhau (đoạn gào + cao độ + lệch vài nhịp), vào đúng lúc hoạt cảnh há miệng
//   [nhịp lệch sau SHC_ARMY_IN, đoạn gào, âm lượng, cao độ] — giọng chính khớp 1.11s hét của cả đội
const SHC_CHOIR=[[0,'shc_scream_med',0.85,1],[2,'shc_scream_med',0.55,0.86],[3,'shc_scream_long',0.5,1.1],[5,'shc_scream_short',0.5,0.94],[7,'shc_scream_med',0.45,1.14],[9,'shc_scream_long',0.4,0.8],[_shcT(0.5),'shc_scream_short',0.5,1.2]];
function _shcArmyWorld(){ const A=shcArmy; if(!A) return; A.t++;
  if(!A.f.dead) for(const [d,k,v,r] of SHC_CHOIR) if(A.t===SHC_ARMY_IN+d) playSample(k,v,Math.max(0.3,SHC_ARMY_SCR/_shcT(1)-d/_shcT(1)),r);
  const tr=A.t-SHC_ARMY_IN-SHC_ARMY_SCR; if(tr<0 && A.f.dead){ shcArmy=null; return; }
  if(tr<0){ if(A.t>SHC_ARMY_IN && A.t%10===0) for(const c of A.list) _shcLetter(null,0.7,A.x+c.ox+A.dir*A.s*0.12,c.y-A.s*0.1,A.dir); return; }   // cả đội cùng hét: con nào cũng phát chữ A (thưa hơn cho đỡ rối)
  const k=Math.min(1,tr/SHC_ARMY_RUN), e=k*k, x1=A.dir>0 ? W+A.s*2 : -A.s*2; A.x=A.x0+(x1-A.x0)*e;
  if(tr===0){ playSample('se_whoosh_fast',0.7,0.3); addShake(6,12); }
  for(const o of _mwlFoes(A.team)){ if(A.hit.has(o)) continue; const front=A.x+A.dir*A.s*0.6;
    if((A.dir>0 ? front>=o.x-(o.size||20)*0.5 : front<=o.x+(o.size||20)*0.5)){ A.hit.add(o); _mwlHit(o,SHC_ARMY_DMG,A.f);
      if(fighters.includes(o) && !_hardCC(o)){ o.vx+=A.dir*SHC_ARMY_KB; o.vy+=(o.y<H/2?-1:1)*2; o.stun=Math.max(o.stun||0,SHC_ARMY_STUN); }
      playSample('se_punch_heavy',0.75,0.3); addShake(8,10); shcFx.push({k:'oct',x:o.x,y:o.y,s:(o.size||20)*1.5,t:0,T:_shcT(0.35)}); } }
  if(k>=1) shcArmy=null; }
function _shcWorldTick(){ _shcArmyWorld();
  for(const o of fighters){ const Q=o._shcFly; if(!Q) continue; if(o.dead || o.hp<=0 || --Q.t<=0){ o._shcFly=null; continue; }   // 🧱 văng trúng tường
    const L=o.x-o.size<=3, R=o.x+o.size>=W-3, T=o.y-o.size<=3, B=o.y+o.size>=H-3; if(!(L||R||T||B)) continue;
    o._shcFly=null; o.takeDamage(SHC_WALL_DMG,Q.f); playSample('hit_heavy',0.6,0.25); addShake(6,9);
    shcFx.push({k:'oct',x:L?o.x-o.size*0.8:R?o.x+o.size*0.8:o.x,y:T?o.y-o.size*0.8:B?o.y+o.size*0.8:o.y,s:(o.size||20)*0.8,t:0,T:_shcT(0.28)}); } for(let i=shcFx.length-1;i>=0;i--){ const q=shcFx[i]; q.t++; if(q.t>=q.T) shcFx.splice(i,1); } }
// 🎞️ khung trong SC_SHEET
function _shcScrFrame(t,T){ const up=_shcT(0.12), dn=_shcT(0.1);
  if(t<up) return 1+Math.min(3,Math.floor(t/up*4));
  if(t>=T-dn) return 28+Math.min(1,Math.floor((t-(T-dn))/dn*2));
  return 5+Math.floor((t-up)*20/SHC_TPS)%23; }
function _shcFrame(f){ const P=f._shc; if(!P || !P.ph) return 0;
  if(P.ph==='scr') return _shcScrFrame(P.t,P.T);
  if(P.ph==='army') return P.t<SHC_ARMY_IN ? 0 : _shcScrFrame(P.t-SHC_ARMY_IN,SHC_ARMY_SCR);
  if(P.ph==='bash') return 12;
  if(P.ph==='poke') return P.t<=SHC_POKE_HIT+2 ? 2 : 0;
  return 0; }
// 🐱 động tác thân [sx,sy,ox,oy,rot]
function _shcPose(f){ const P=f._shc; if(!P || !P.ph) return null; const d=P.dir||1, s=f.size;
  if(P.ph==='poke'){ const e=P.t<=SHC_POKE_HIT ? Math.pow(P.t/SHC_POKE_HIT,2) : Math.max(0,1-(P.t-SHC_POKE_HIT)/SHC_POKE_BACK); return [1, 1, d*s*0.28*e, 0, d*0.1*e]; }   // rướn tới đâm
  if(P.ph==='bash'){ if(!P.hit) return [1, 1, 0, 0, d*0.16]; const e=Math.max(0,1-P.t/SHC_BASH_REC); return [1, 1, d*s*0.12*e, 0, d*0.16*e]; }   // ngả tới húc
  return null; }
// ── VẼ (trên meme) ──
function _shcMouth(f){ const X=f._shcXf; if(!X) return [f.x, f.y]; const u=X.fl?1-SHC_MOUTH[0]:SHC_MOUTH[0]; return [X.x+(u-0.5)*Math.abs(X.w), X.y+(SHC_MOUTH[1]-0.5)*X.h]; }
function _shcCell(i,cx,cy,h,flip,al){ if(!SHC_SHEET.complete || !SHC_SHEET.naturalWidth) return; const fw=SHC_SHEET.naturalWidth/8, fh=SHC_SHEET.naturalHeight/4, w=h*fw/fh;
  ctx.save(); ctx.globalAlpha=al; ctx.translate(cx,cy); if(flip) ctx.scale(-1,1);
  ctx.drawImage(SHC_SHEET,(i%8)*fw+1,Math.floor(i/8)*fh+1,fw-2,fh-2,-w/2,-h/2,w,h); ctx.restore(); }
function _shcLetterDraw(q,u){ let x0,y0; if(q.f){ if(q.f.dead) return; [x0,y0]=_shcMouth(q.f); } else { x0=q.ox; y0=q.oy; }
  const k=q.t/q.T, e=1-Math.pow(1-k,2), base=(q.dir>0?0:Math.PI)+q.dir*q.a, L=q.v*30*u*e;
  const x=x0+Math.cos(base)*L+Math.sin(q.t*1.9+q.ph)*2*u, y=y0+Math.sin(base)*L-12*u*e+Math.cos(q.t*2.3+q.ph)*1.5*u, s=(20+16*e)*u*q.sz;
  ctx.globalAlpha=k<0.6?1:1-(k-0.6)/0.4; ctx.font=PXF(s.toFixed(1)); ctx.lineWidth=s*0.2; ctx.strokeText('A',x,y); ctx.fillText('A',x,y); }
function _shcDrawOver(){ const u=W/480;
  for(const f of fighters){ const P=f._shc; if(f.dead || !P || P.ph!=='scr' || !P.pl) continue;   // 💢 (anh 06/12) KHIÊU KHÍCH: dấu gân tức đỏ nhịp đập trên đầu địch đang bị lôi về phía Shield Cat
    for(const q of P.pl){ const o=q.o, sz=o.size||20; if(o.dead) continue; const r=sz*0.36*(1+0.18*Math.abs(Math.sin(tick*0.32)))*Math.min(1,q.k*2), cx=o.x+(q.ux<0?1:-1)*sz*0.62, cy=o.y-sz*0.5;   // góc đầu (không đụng thanh máu)
      ctx.save(); ctx.translate(cx,cy); ctx.lineCap='round'; ctx.lineJoin='round';
      for(const [lw,c] of [[r*0.42,'#2a0a0a'],[r*0.26,'#ff3030']]){ ctx.lineWidth=lw; ctx.strokeStyle=c;
        for(let k=0;k<4;k++){ ctx.save(); ctx.rotate(k*Math.PI/2+0.2); ctx.beginPath(); ctx.moveTo(r*0.2,r*0.95); ctx.quadraticCurveTo(r*0.2,r*0.2,r*0.95,r*0.2); ctx.stroke(); ctx.restore(); } }
      ctx.restore(); } }
  const A=shcArmy; if(A){ const fl=A.dir<0, h=0.85*(A.f._shcXf?A.f._shcXf.h:A.s*2*SHC_VIS_MUL);
    const tr=A.t-SHC_ARMY_IN-SHC_ARMY_SCR, fi=tr>=0 ? 12 : (A.t<SHC_ARMY_IN ? 0 : _shcScrFrame(A.t-SHC_ARMY_IN,SHC_ARMY_SCR));
    for(const c of A.list){ const kin=Math.min(1,Math.max(0,(A.t-c.d)/SHC_ARMY_IN)), al=kin*(tr>=0 ? Math.max(0,Math.min(1,(1-Math.min(1,tr/SHC_ARMY_RUN))/0.3)) : 1);
      if(al<=0) continue; const yy=c.y-(1-kin)*A.s*0.8;
      if(tr>=0) for(let j=1;j<=3;j++){ ctx.save(); ctx.globalAlpha=0.5*al/j; ctx.strokeStyle='#ffffff'; ctx.lineWidth=Math.max(1,2*u); ctx.lineCap='round'; ctx.beginPath(); const sx=A.x+c.ox-A.dir*A.s*(0.5+j*0.35); ctx.moveTo(sx,yy-A.s*0.3+j*A.s*0.18); ctx.lineTo(sx-A.dir*A.s*0.9,yy-A.s*0.3+j*A.s*0.18); ctx.stroke(); ctx.restore(); }
      _shcCell(fi,A.x+c.ox,yy-h*0.08,h,fl,al); } }
  ctx.save(); ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineJoin='round'; ctx.fillStyle='#ffffff'; ctx.strokeStyle='#2a1a10';
  for(const q of shcFx) if(q.k==='A') _shcLetterDraw(q,u);
  ctx.restore();
  for(const q of shcFx){ const k=q.t/q.T, a=1-k;
    if(q.k==='blk'){ const f=q.f; if(!f || f.dead || !f._shcXf) continue; const X=f._shcXf, uu=X.fl?1-SHC_SHIELD[0]:SHC_SHIELD[0];   // ✦ tia keng ở mặt khiên
      const x=X.x+(uu-0.5)*Math.abs(X.w), y=X.y+(SHC_SHIELD[1]-0.5)*X.h, R=f.size*(0.25+0.45*Math.min(1,k*3));
      ctx.save(); ctx.globalAlpha=a; ctx.strokeStyle='#ffffff'; ctx.lineWidth=Math.max(1.5,2.6*u); ctx.lineCap='round';
      for(let j=0;j<4;j++){ const an=j*Math.PI/2+q.n*0.4; ctx.beginPath(); ctx.moveTo(x+Math.cos(an)*R*0.35,y+Math.sin(an)*R*0.35); ctx.lineTo(x+Math.cos(an)*R,y+Math.sin(an)*R); ctx.stroke(); }
      ctx.restore(); continue; }
    if(q.k==='stab'){ const s=q.s, L=s*(0.5+0.7*Math.min(1,k*4));   // 🗡️ vệt đâm đỏ thẳng
      ctx.save(); ctx.globalAlpha=a; ctx.translate(q.x,q.y); ctx.scale(q.dir,1); ctx.fillStyle='#ff2d2d';
      ctx.beginPath(); ctx.moveTo(-L,-s*0.05); ctx.lineTo(L*0.35,0); ctx.lineTo(-L,s*0.05); ctx.closePath(); ctx.fill(); ctx.fillStyle='#ffffff'; ctx.beginPath(); ctx.moveTo(-L*0.6,-s*0.018); ctx.lineTo(L*0.3,0); ctx.lineTo(-L*0.6,s*0.018); ctx.closePath(); ctx.fill(); ctx.restore(); continue; }
    if(q.k==='streak'){ ctx.save(); ctx.globalAlpha=0.5*a; ctx.strokeStyle='#ffe0b2'; ctx.lineWidth=Math.max(1,1.8*u); ctx.lineCap='round';
      for(const yy of [-0.3,0.05,0.4]){ const L=q.s*1.1; ctx.beginPath(); ctx.moveTo(q.x-q.dir*q.s*0.55,q.y+yy*q.s); ctx.lineTo(q.x-q.dir*(q.s*0.55+L),q.y+yy*q.s); ctx.stroke(); }
      ctx.restore(); continue; }
    if(q.k==='oct'){ const R=q.s*(0.7+0.6*Math.min(1,k*2.5));   // 🛡️ in hình khiên bát giác (gỗ + chữ thập) lên điểm húc
      ctx.save(); ctx.translate(q.x,q.y); ctx.globalAlpha=k<0.3?1:1-(k-0.3)/0.7; ctx.beginPath();
      for(let j=0;j<8;j++){ const an=Math.PI/8+j*Math.PI/4; ctx[j?'lineTo':'moveTo'](Math.cos(an)*R,Math.sin(an)*R); } ctx.closePath();
      ctx.fillStyle='rgba(222,160,118,0.55)'; ctx.fill(); ctx.strokeStyle='#5a3418'; ctx.lineWidth=Math.max(2,R*0.09); ctx.stroke();
      ctx.strokeStyle='#ffe6cf'; ctx.lineWidth=Math.max(2,R*0.14); ctx.beginPath(); ctx.moveTo(-R*0.7,0); ctx.lineTo(R*0.7,0); ctx.moveTo(0,-R*0.7); ctx.lineTo(0,R*0.7); ctx.stroke(); ctx.restore(); continue; } }
  // 🗡️ số đòn đã chặn = kiếm nhỏ dưới chân
  for(const f of fighters){ const P=f._shc; if(f.type!=='shieldcat' || f.dead || !P || !P.blk) continue; const n=P.blk, gap=7*u, y=_footY(f)+2*u;
    ctx.save(); ctx.lineCap='round';
    for(let i=0;i<n;i++){ const x=f.x+(i-(n-1)/2)*gap; ctx.strokeStyle='#2a1a10'; ctx.lineWidth=Math.max(2,3.6*u); ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x,y+11*u); ctx.stroke();
      ctx.strokeStyle='#ff2d2d'; ctx.lineWidth=Math.max(1.2,2*u); ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x,y+8*u); ctx.stroke(); ctx.strokeStyle='#e8c88a'; ctx.beginPath(); ctx.moveTo(x-2.5*u,y+8*u); ctx.lineTo(x+2.5*u,y+8*u); ctx.stroke(); }
    ctx.restore(); } }

// 🛡️ (anh 12/12) MIỄN KHỐNG CHẾ chung (vd Wizard Cat lúc hô YOU SHALL NOT PASS): khống chế cứng không giữ được, chiêu tóm / nuốt bỏ qua
function _ccImmune(f){ return !!(f && (f._wzYsImm || f._mk || _bmOn(f))); }   // + 🥊 Boxing Cat sau cú ≥500 (js/boxing-mien.js)
function _ccChan(f){ return _ccImmune(f) && (_bmChan(f), true); }   // hỏi ĐÚNG LÚC định khống chế: như _ccImmune, kèm mắt đỏ của Boxing Cat
function _hardCC(f){ return !!f && !f._wzYsImm && !f._mk && (((f._wdSo||0)>0) || ((f._jtStopT||0)>0) || !!f._jtFly || !!f._xcPin || !!f._tgHeld || ((f._nlPauseT||0)>0) || ((f._nlRewT||0)>0) || !!f._nlOff || ((f._mlemFreezeT||0)>0) || ((f._mwlTrance||0)>0) || !!f._gkHeld || !!f._hssHeld || !!f._hssFly || !!(f._gkStuck && f._gkStuck.out<0) || !!f._tfSwallowed || ((f._tfSpitT||0)>0) || !!f._stvFly || !!f._cbHeld || !!f._wzBub || !!f._ucFly || !!f._ucFear || !!f._robNet || !!f._robSlip || !!f._jyAir || !!f._elSeized || !!f._swKen || !!f._dlVuc || !!(f._dlNgam && f._dlNgam.t>16)); }   // (anh 30/11) + bị Troll Face nuốt / đang bay vì bị nhổ
const GK_POP_T=Math.round(0.35*GK_TPS);   // bật người khỏi hố + lộn về tư thế cũ
function _gkWorldTick(){
  for(const e of fighters){ const S=e._gkStuck; if(!S) continue; if(e.dead){ e._gkStuck=null; continue; }
    e.x=S.x; e.y=S.y; e.vx=0; e.vy=0;
    if(S.out<0){ if((e.stun||0)<=1){ S.out=0; e.stun=Math.max(e.stun||0,2); for(let i=0;i<8;i++) spawnParticles(S.x+(_gkH(S.seed+i)-0.5)*e.size,S.ly,i%2?'#7a6a5c':'#b8a898',1,false,false); } }   // hết choáng → bật lên, đá vụn văng
    else { S.out++; e.stun=Math.max(e.stun||0,2); if(S.out>=GK_POP_T) e._gkStuck=null; } }
  for(const e of fighters){ const h=e._gkHeld; if(h && (h.dead || !h._gk || (h._gk.ph!=='grab' && h._gk.ph!=='slam') || h._gk.tgt!==e)) e._gkHeld=null; if(!e._gkHeld) e._gkSpin=0; }   // người tóm chết / bị ngắt → thả ra
  for(const f of fighters){ if(f.type!=='gigachadcat' || f.dead || !f._gk || f._gk.ph!=='grab') continue; const G=f._gk, e=G.tgt; if(!e || e.dead) continue;
    const k=Math.min(1,G.t/GK_RIP_T), ez=1-Math.pow(1-k,2), bk=Math.min(1,G.t/(GK_RIP_T+GK_HOLD_T)), hx=f.x-(G.dir||1)*f.size*0.45*bk*bk, hy=f.y-f.size-e.size*0.6+f.size*0.15*bk*bk;
    e.x=e.x+(hx-e.x)*Math.max(0.25,ez); e.y=e.y+(hy-e.y)*Math.max(0.25,ez); }
  for(const f of fighters){ if(f.type!=='gigachadcat' || f.dead || !f._gk || f._gk.ph!=='slam') continue; const G=f._gk, e=G.tgt; if(!e || e.dead) continue;
    // quét theo CUNG TRÒN quanh hông (từ trên đầu ra sau lưng xuống sàn) để địch luôn bám theo tay đang ngả ra sau — không vồng lên tách khỏi tay
    const k=Math.min(1,G.t/GK_SLAM_T), q=k*k, px=f.x, py=f.y+f.size*0.2;
    const a0=Math.atan2(G.sy0-py,G.sx0-px), a1=Math.atan2(G.sy1-py,G.sx1-px), r0=Math.hypot(G.sx0-px,G.sy0-py), r1=Math.hypot(G.sx1-px,G.sy1-py);
    let da=a1-a0; while(da>Math.PI) da-=Math.PI*2; while(da<-Math.PI) da+=Math.PI*2;
    const a=a0+da*Math.pow(k,1.5), r=r0+(r1-r0)*(1-(1-k)*(1-k)); e.x=px+Math.cos(a)*r; e.y=py+Math.sin(a)*r; e._gkSpin=k; }
  for(const e of fighters){ const F=e._gkFly; if(!F) continue; if(e.dead){ e._gkFly=null; continue; }
    F.t++; e.x+=F.vx; e.y+=F.vy; e.vx=0; e.vy=0; e.stun=Math.max(e.stun||0,2);
    if(F.t%2===0) gkFx.push({k:'trail',x:e.x,y:e.y,s:e.size,t:0,T:12});
    const hitW = e.x-e.size<=0 || e.x+e.size>=W;
    if(hitW || F.t>90){ e.x=Math.max(e.size,Math.min(W-e.size,e.x)); e._gkFly=null;
      if(hitW){ e.takeDamage(GK_GRAB_DMG,F.by); e.stun=Math.max(e.stun||0,Math.round(0.5*GK_TPS)); e.vx=-Math.sign(F.vx)*4;
        playSample('hit_heavy',0.6,0.35); playSample('se_rock_break',0.5,0.35); addShake(14,18);
        _gcEdgeBreak(F.vx>0?'r':'l',Math.max(0,Math.min(GC_EDGE_N-1,Math.floor(e.y/(H/GC_EDGE_N)))),F.by||e,true);   // 🧱 (anh 08/12) đập tường = viền đá gãy nham nhở (thay vạch nứt thẳng)
        if(_fdOk(FD_PIT[0])) _fdAdd('pit',F.vx>0?W-e.size*0.35:e.size*0.35,e.y+e.size*0.25,e.size*0.5,tick*7+3); else gkFx.push({k:'wall',x:F.vx>0?W:0,y:e.y,s:e.size,t:0,T:Math.round(0.7*GK_TPS)});
        spawnParticles(e.x,e.y,'#9e9e9e',14,false,false); } } }
  for(let i=gkSlabs.length-1;i>=0;i--){ const S=gkSlabs[i]; S.t++; const k=Math.min(1,S.t/S.T);
    if(S.tgt && !S.tgt.dead && k<0.75){ S.x1+=(S.tgt.x-S.x1)*GK_S_HOME; S.y1+=(S.tgt.y-S.y1)*GK_S_HOME; }   // 🎯 bám theo địch
    S.x=S.x0+(S.x1-S.x0)*k; S.y=S.y0+(S.y1-S.y0)*k-Math.sin(k*Math.PI)*S.s*2.2; S.rot+=0.22;
    if(k>=1){ gkSlabs.splice(i,1);
      for(const o of _gkFoes(S.team)) if(Math.hypot(o.x-S.x1,o.y-S.y1)<GK_SLAB_R+(o.size||20)*0.7){ _gkHit(o,GK_SLAB_DMG,S.f);
        if(!o._gkStuck && !o._gkHeld){ const dx=o.x-S.x1, dy=o.y-S.y1, dd=Math.hypot(dx,dy)||1, ax=dd<4?(S.x1-S.x0):dx, ay=dd<4?(S.y1-S.y0):dy, al=Math.hypot(ax,ay)||1; o.vx=ax/al*GK_SLAB_KB; o.vy=ay/al*GK_SLAB_KB; } }   // (anh 29/11) trúng đá → bị ĐẨY LÙI (theo hướng đá bay nếu trúng ngay tâm)
      playSample('se_rock_break',0.8,0.6); addShake(12,16);
      gkFx.push({k:'smash',x:S.x1,y:S.y1,s:S.s,seed:S.seed,t:0,T:Math.round(0.6*GK_TPS)});
      for(let j=0;j<16;j++) spawnParticles(S.x1,S.y1,j%2?'#7a6a5c':'#b8a898',1,false,false); } }
  for(let i=gkFx.length-1;i>=0;i--){ if(++gkFx[i].t>=gkFx[i].T) gkFx.splice(i,1); }
}
