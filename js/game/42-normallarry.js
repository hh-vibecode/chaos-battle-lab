// ===================== 📺 LARRY — THE NORMAL ONE (anh 07/12) =====================
// Larry trong phim Larry TV: áo choàng ngủ trùm mũ, ôm bỏng ngô, cầm điều khiển (assets/avatars/normallarry/avatarUrl.webp — ẢNH GỐC LTV_LARRY_HOOD_CUT ghép hộp bỏng ngô + điều khiển của phim, KHÔNG vẽ AI — anh 07/12).
// (anh 07/12) Đi lại như meme thường. Cả sân = 1 kênh TV Larry đang xem.
//  · ĐÁNH THƯỜNG = VOL+ (anh 07/12): ~1.2s chĩa điều khiển bấm 1 nút → SÓNG TÍN HIỆU ))) toả từ người Larry về phía địch (anh 07/12: "kiểu signal, làm đơn giản thôi") — 3 vạch cung màu nấc, thanh âm lượng 6 nút DƯỚI CHÂN địch.
//    Nấc 1: mỗi nút 6 dame → đủ 6 nút sang nấc 2 (66 / nút) → đủ 6 nút sang nấc 3 (666 / nút = MAX VOLUME).
//  · ĐIỀU KHIỂN 4s / lần, xoay vòng 4 kênh: PAUSE (địch đứng hình 2s) · REWIND (anh 07/12: TUA NGƯỢC THẬT 3s, đúng tốc độ thật — cả sân chạy lùi: 2 con đi lùi, đạn / quân rút về, máu + hồi chiêu về mốc 3s trước; chỉ VOL+ và hẹn giờ điều khiển của Larry giữ nguyên)
//    · MUTE (địch câm 3s: chỉ đi lại, không ra chiêu; cả sân im 0.5s) · VS (HUD đổi thành "<meme> VS <địch>", Larry hoá 1 meme đánh mạnh trong 5s, nạp sẵn 15 stack).
//    Mỗi lần bấm: tiếng bấm + chữ OSD góc màn. Chớp màn TV (co thành vạch → bung) CHỈ khi biến thân / về Larry (anh 07/12). PAUSE: meme địch phủ nhiễu nhẹ.
//  · THUA: không vỡ — dừng ở 1 máu, điều khiển to hiện ra bấm nút nguồn, TV tắt (co vạch → chấm → đen) → hết trận.
const NL_TPS=60*GAME_SPEED*TIME_SCALE, _nlS=s=>Math.round(s*NL_TPS);
const NL_VOL_T=_nlS(1.2), NL_VOL_FIRST=_nlS(1.0), NL_VOL_N=6, NL_VOL_DMG=[6,66,666], NL_SIG_GO=_nlS(0.2), NL_SIG_GAP=_nlS(0.05), NL_SIG_T=_nlS(0.2)+2*_nlS(0.05)+2;   // sóng tín hiệu ))) : cung đầu 0.2s chạm địch, 3 cung cách nhau 0.05s
const NL_REM_T=_nlS(4), NL_CRT_T=_nlS(0.34), NL_OSD_T=_nlS(1.0);
const NL_PAUSE_T=_nlS(2), NL_MUTE_T=_nlS(3), NL_HUSH_T=_nlS(0.5), NL_REW_BACK=_nlS(3), NL_VS_T=_nlS(5);
const NL_OFF_RISE=_nlS(0.35), NL_OFF_PRESS=_nlS(0.5), NL_OFF_SQ=_nlS(0.68), NL_OFF_DOT=_nlS(0.86), NL_OFF_FADE=_nlS(1.1), NL_OFF_END=_nlS(1.35);
// 📺 VS: meme Larry có thể hoá thành (ô phụ 120+, không đụng ô Summoner 40+). (anh 16/12) = MỌI MEME MÀU ĐEN trừ Larry (Evil Larry):
//    đo độ tối ảnh avatar + soát mắt: Mlem · Morse Code · Spider · Clapping · Scared Dog · Vampire · Friend · Giant Friend · Maxwell (Stalin / Catvader chỉ áo đen → không tính).
//    Hoá: bấm nút → BẸO HÌNH BẸO DẠNG rồi NẶN thành meme đó trong 1.5s (tên HUD xáo chữ thành tên mới) — KHÔNG chuyển kênh nữa. Hết 5s: bẹo → nặn lại thành Larry 0.8s.
const NL_POOL=['mlemcat','morsecat','spidercat','clappingcat','scareddog','vampirecat','friend','friendeldritch','maxwell'], NL_SLOT0=120, NL_PICKS=2;
const NL_MORPH_T=_nlS(1.5), NL_UNMORPH_T=_nlS(0.8);
const NL_CH=[{k:'pause',ch:2,lb:'PAUSE'},{k:'vs',ch:3,lb:'VS'},{k:'rewind',ch:4,lb:'REWIND'},{k:'mute',ch:5,lb:'MUTE'}];   // VS ra sớm (lần bấm 2): hoá meme 5s đẩy cú 666 về ~20–22s video · REWIND sau đó = lật kèo cuối trận
const NL_LED=[0.879,0.567];   // đèn hồng ngoại đầu điều khiển trên ảnh avatar (đo trên ảnh ghép 395×420)
const NL_REMOTE_IMG=new Image();   // điều khiển to lúc tắt TV (ảnh gốc của phim Larry TV) — chỉ nạp khi trận có Larry
const NL_COL=['#3dff5a','#ffd84a','#ff3b30'];
let nlHist=[], nlRew=null, _nlRewAcc=0; const NL_REW_SPD=1.3;   // (anh 07/12) tua ×1.3 (3s lùi ≈ 2.3s) — 1x thật thì hơi lâu   // ◀◀ REWIND: lịch sử 3s của cả sân (mỗi nhịp 1 bản chụp) · đang tua
let nlDots=[], nlCrt=null, nlOsd=null, nlOff=null, nlBlack=false, nlFx=[], _nlCv=null, _nlNoise=null;
var nlHushUntil=-1;   // MUTE: cả sân im tới tick này (var: playSample đọc được ở mọi lúc)
const _nlH=a=>{ const s=Math.sin(a*12.9898+78.233)*43758.5453; return s-Math.floor(s); }, _nlCl=v=>v<0?0:v>1?1:v, _nlE=k=>k*k*(3-2*k);
// 📦 trận có Larry → nạp sẵn ảnh 6 meme có thể hoá thành (cùng cách Summoner Cat) + ảnh điều khiển to
function _nlPoolSlots(){ const out=[]; if(!(picks||[]).some(p=>{ const c=roster[p]; return c && c.charKey==='normallarry'; })) return out;
  if(!NL_REMOTE_IMG.src) NL_REMOTE_IMG.src='assets/img/larrytv/LTV_REMOTE.png';
  NL_POOL.forEach((k,j)=>{ const r=roster.find(x=>x.charKey===k); if(r) _slotCharOverride[NL_SLOT0+j]=r; }); return out; }   // chỉ gán ô (không nạp gì) — ảnh + tiếng của 2 con bốc sẵn nạp ở _nlPick
const _nlOk=k=>{ const j=NL_POOL.indexOf(k); return j>=0 && !!_slotCharOverride[NL_SLOT0+j] && !fighters.some(o=>o.type===k); };
// 🎲 đầu trận bốc sẵn 2 meme sẽ hoá (theo dãy random của trận → cùng seed ra cùng con) rồi nạp ảnh + tiếng đủ của đúng 2 con đó (không nạp cả bể cho nhẹ RAM)
function _nlPick(N){ const c=NL_POOL.filter(_nlOk); N.picks=[]; N.vsN=0;
  while(N.picks.length<NL_PICKS && c.length) N.picks.push(c.splice(Math.floor(Math.random()*c.length),1)[0]);
  for(const k of N.picks){ const slot=NL_SLOT0+NL_POOL.indexOf(k), go=()=>{ let n=0; _loadSlotImgs(slot,()=>{ if(++n===13) _applyNoMaskFlags(); }); };
    if(window.ASSETS) ASSETS.loadChar(k).then(go,go); else go(); } }
function _nlSt(f){ return f._nl||(f._nl={vol:0, tier:0, volCD:NL_VOL_FIRST, rem:NL_REM_T, ch:0, led:0, tgt:null}); }
// đầu điều khiển (đèn hồng ngoại) theo khung hình vừa vẽ
function _nlLedXY(f){ const v=f._nlVis; if(!v) return [f.x+f.size*0.8, f.y-f.size*0.2]; return [v.x+(v.fl?-1:1)*(NL_LED[0]-0.5)*v.w, v.y+(NL_LED[1]-0.5)*v.h]; }
// ⏱️ gọi trong _updateCore
function _nlTick(f){ const N=_nlSt(f); if(f.dead || f._nlOff) return;
  if(!N.picks) _nlPick(N);
  if(N.led>0) N.led--;
  if((f._entryTimer||0)>0 || !fighters.some(o=>o.team!==f.team && !o.dead)) return;   // hết địch (trận xong) thì thôi bấm
  if((f.stun||0)>0 || _hardCC(f)) return;
  if(--N.volCD<=0){ N.volCD=NL_VOL_T; _nlVolPress(f,N); }
  if(--N.rem<=0){ N.rem=NL_REM_T; _nlRemote(f,N); } }
// 🔊 VOL+ : bấm 1 nút → SÓNG TÍN HIỆU ))) toả từ người Larry về phía địch gần nhất (anh 07/12: bỏ chấm đỏ → bỏ tia từ điều khiển → bỏ khung tuyết "ố dề";
//    "kiểu signal, làm đơn giản thôi"): 3 vạch cung phẳng màu nấc âm lượng, cung đầu chạm địch là trúng
function _nlVolPress(f,N){ const e=_findClosestEnemy(f.team,f.x,f.y); if(!e) return; N.tgt=e; N.led=_nlS(0.12);
  nlDots.push({f,e,cx:f.x,cy:f.y-f.size*0.15,t:0,tier:N.tier,inc:false,hit:false}); playSample('ltv_click',0.5); }
function _nlDotHit(d,e){ const f=d.f, N=_nlSt(f); if(f.dead || !e || e.dead || (e.hp!==undefined && e.hp<=0)) return;
  if(!fighters.includes(f) && !f._nlAway) return;
  const dmg=NL_VOL_DMG[d.tier];
  if(e instanceof Fighter) e.takeDamage(dmg,f); else _summonTakeDamage(e,dmg,f);
  if(d.inc) return; d.inc=true;   // 1 lần bấm = 1 nút âm lượng (dù quét trúng mấy con)
  if(N.vol<NL_VOL_N) N.vol++;
  playSample('nl_vol',0.45+0.15*N.tier,null,1+0.06*N.vol+0.22*N.tier);
  if(N.tier===2){ addShake(14,16); playSample('nl_max',0.95); nlFx.push({k:'max',e,t:0,T:_nlS(0.7)});
    if(fighters.includes(e) && !_hardCC(e) && !HR_IMMUNE.has(e.type)){ const a=Math.atan2(e.y-d.cy,e.x-d.cx); e.vx+=Math.cos(a)*9; e.vy+=Math.sin(a)*9; } }
  else addShake(2+N.tier*4,6);
  if(N.vol>=NL_VOL_N && N.tier<2){ N.tier++; N.vol=0; nlFx.push({k:'up',e,t:0,T:_nlS(0.6),tier:N.tier}); } }
// 📺 bấm điều khiển: chuyển kênh (co vạch → bung) + tác dụng của kênh
function _nlCrtStart(){ nlCrt={t:0}; }
function _nlCanVs(f){ return fighters.includes(f) && !f._nlAway && !_hardCC(f) && !(f.stun>0) && NL_POOL.some(_nlOk); }
// (anh 07/12) REWIND chỉ 1 LẦN / trận, chỉ từ lần bấm THỨ 3 trở đi: lần bấm ≥3 ĐẦU TIÊN có đủ ~3s lịch sử (vừa hết VS thì lịch sử rỗng → lần sau) là REWIND;
//    các lần khác xoay vòng PAUSE → VS → MUTE (VS không hợp lệ thì nhảy kênh kế)
const NL_CH_REW=NL_CH.find(c=>c.k==='rewind');
function _nlRemote(f,N){ let c;
  if(!N.rewUsed && (N.np||0)>=2 && nlHist.length>=NL_REW_BACK*0.8){ c=NL_CH_REW; N.rewUsed=true; }
  else { const ok=c=>c.k!=='rewind' && (c.k!=='vs' || _nlCanVs(f)); c=NL_CH[N.ch%NL_CH.length]; for(let i=0;i<NL_CH.length && !ok(c);i++){ N.ch++; c=NL_CH[N.ch%NL_CH.length]; } N.ch++; }
  N.np=(N.np||0)+1; N.led=_nlS(0.2); playSample('ltv_click',1.0);
  if(c.k!=='vs') nlOsd={t:0,ch:c.ch,lb:c.lb,k:c.k};   // (anh 16/12) biến thân KHÔNG chuyển kênh nữa: không chớp màn TV, không chữ CH 03 VS — bấm nút là bẹo hình biến luôn
  const foes=fighters.filter(o=>o.team!==f.team && !o.dead);
  if(c.k==='pause'){ for(const o of foes) o._nlPauseT=NL_PAUSE_T; }
  else if(c.k==='mute'){ for(const o of foes){ o._nlMuteT=NL_MUTE_T; _stopFighterSfx(o); } nlHushUntil=tick+NL_HUSH_T; }
  else if(c.k==='rewind') _nlRewStart(f);
  else if(c.k==='vs') _nlTransform(f); }
// ◀◀ REWIND (anh 07/12: "rút lùi theo thời gian thật, chuẩn, không tua nhanh"): mỗi nhịp chụp lại CẢ SÂN (meme, đạn, quân triệu hồi, vật thể skill);
//    tua = phát ngược từng bản chụp đúng 1 nhịp / 1 nhịp → 3s tua mất đúng 3s, ai cũng đi lùi, đạn bay ngược về chủ, quân vừa gọi chui lại, máu / hồi chiêu / stack về mốc cũ.
//    Giữ nguyên (không tua): trạng thái điều khiển + VOL+ của Larry (_nl), hạt / chữ bay. Đang hoá meme (VS) thì không ghi (lịch sử xoá).
const NL_REW_SKIP=new Set(['_nlMorph','_nlMcv','_nl','_nlVis','_nlPauseT','_nlMuteT','_nlRewT','_nlAway','_nlOv','_nlHost','_nlT','_nlOff','_nlOffDone','_duoDealt','_duoTaken']);
function _nlRewArrs(){ return [fighters, projectiles, bombs, rfHands, duoWords, vbBees,
  acFx, airCracks, alienUfos, apples, arDust, arPoofs, arStoneBits, bananaPeels, batRangs, batSwarm, bbFx, bbSum, bcFx, bcToasts, blackHoles, bongoRings, btcCats, btcFx, bxFx, bxQuake, cdvPlants, cdvBury, cdvSuns, cdvLobs, cdvToss, cdvFx,
  capybaraKnives, cars, ccFx, ccKibs, cdgDust, clapFx, cmBul, cmFx, cnCooks, cnPans, cnTexts, commanderSoldiers, coughBlobs, coughGerms, cryCats, cvFx, cxFx, cxGhosts, dawaeSwarm,
  dcRageFx, dcShards, dddComboFx, deathShards, dogeClones, dogeFx, dogeKnights, dpRipples, droolPuddles, egHitFx, egWisps, emoDmgFx, esgNotes, evilSouls, fanFx, fdSmoke, feClaws, feWaves,
  fireBursts, fkPuffs, fkSkulls, fkWisps, flBreaks, flowerShatters, flowers, gcmFx, gdBooms, gdQi, germanSoldiers, gkFx, gkPits, gkSlabs, heckerBolts, hmShadows, hmWisps,
  holyBeams, holyFires, holyLasers, hwParts, idMito, impactStars, kfFx, kingHealRings, kingLasers, kingSummonFx, knifeBoomerangs, lbBalls, lbFx, ldBlood, ldMist, ldSplats, ldSprayP,
  lightningBolts, loadingArrows, maxwellTnts, mewingStatues, mlemSplashFx, mmFly, mmFx, mmWall, mspClones, musicNoteFx, mvPulses, mwBits, mwKitkat, mwShards, mwlFx, njKamui, njSmoke,
  pdFx, pdPeels, pdTexts, popRingFx, psDust, psShards, rainbowTrails, rbBits, rcFx, rrRollTexts, saBolts, saxSquirtles, saxWaves, scEcho, scEmbers, scFires, scPuffs, scaredGhosts,
  sdActors, sdFx, sdProjs, sdZzz, shcFx, slapPortals, smFx, smnCasts, smnFx, snPops, snowBursts, speedLines, stalinBlasts, stalinCharges, stvBeacons, stvFx, stvHoles, stvPools, stvShots,
  susExplosions, susFx, susSummons, swordSlashes, sxAsh, sxBlasters, sxFx, uiaClones, vfxAnims, wgChickens, wgFallItems, yukiFish]; }
function _nlSnapObj(o){ const p=Object.assign({},o); let n=null;
  for(const k in p){ const v=p[k]; if(!v || typeof v!=='object' || NL_REW_SKIP.has(k)) continue;
    if(Array.isArray(v)){ if(v.length<=256) (n||(n=[])).push([v,v.slice()]); }
    else if(Object.getPrototypeOf(v)===Object.prototype) (n||(n=[])).push([v,Object.assign({},v)]); }
  return {o,p,n}; }
function _nlRestoreObj(r){ const o=r.o, p=r.p; if(_bmChan(o)) return;   // 🥊 Boxing Cat miễn khống chế: không bị tua ngược
  for(const k of Object.keys(o)) if(!(k in p) && !NL_REW_SKIP.has(k)) delete o[k];
  for(const k in p) if(!NL_REW_SKIP.has(k)) o[k]=p[k];
  if(r.n) for(const [v,c] of r.n){ if(Array.isArray(v)){ v.length=0; for(const x of c) v.push(x); } else { for(const k of Object.keys(v)) if(!(k in c)) delete v[k]; Object.assign(v,c); } } }
// 📼 gọi CUỐI mỗi nhịp thế giới: chụp cả sân (chỉ khi trận có Larry đang ở sân)
const _NL_EMPTY={m:[],s:null};
function _nlRewRec(){ if(nlRew) return; if(!fighters.some(f=>f.type==='normallarry' && !f.dead && !f._nlOff)){ if(nlHist.length) nlHist=[]; return; }
  const A=_nlRewArrs(), S=new Array(A.length);
  for(let i=0;i<A.length;i++){ const a=A[i]; if(!a || !a.length){ S[i]=a?_NL_EMPTY:null; continue; } S[i]={m:a.slice(), s:a.length>150?null:a.map(_nlSnapObj)}; }
  nlHist.push(S); if(nlHist.length>NL_REW_BACK) nlHist.shift(); }
function _nlRewApply(S){ const A=_nlRewArrs(); for(let i=0;i<A.length;i++){ const a=A[i], s=S[i]; if(!a || !s) continue; a.length=0; for(const x of s.m) a.push(x); if(s.s) for(const r of s.s) _nlRestoreObj(r); } }
function _nlRewStart(f){ if(nlHist.length<_nlS(0.5)) return; nlRew={L:f,t:0,n:nlHist.length,keep:fighters.filter(o=>o.team!==f.team).map(o=>[o,o.hp,o._hpTrail])}; _nlRewAcc=0;   // (anh 07/12) MÁU meme địch GIỮ NGUYÊN lúc tua — mọi thứ khác (buff, stack, hồi chiêu, vị trí…) quay về
  nlDots=[]; nlFx=[]; nlOsd=null; floatTexts.length=0;
  for(const o of fighters) _stopFighterSfx(o);
  playSample('nl_rew_tape',0.75,null,Math.max(0.8,Math.min(1.6,2.77*NL_REW_SPD/(nlHist.length/NL_TPS)))); }   // 📼 tiếng tua băng VHS rít đều, kéo dài khớp đúng thời gian tua
// gọi thay cho cả vòng tick thế giới lúc đang tua: mỗi nhịp lùi 1 bản chụp
function _nlRewPlay(){ _nlRewAcc+=GAME_SPEED*TIME_SCALE*NL_REW_SPD;
  while(_nlRewAcc>=1 && nlRew){ _nlRewAcc-=1; nlRew.t++; const S=nlHist.pop(); if(S){ _nlRewApply(S); for(const [o,h,tr] of nlRew.keep){ o.hp=h; o._hpTrail=tr; } }
    if(nlCrt && ++nlCrt.t>=NL_CRT_T) nlCrt=null; if(nlOsd && ++nlOsd.t>=NL_OSD_T) nlOsd=null;
    if(!nlHist.length){ nlRew=null; _nlRewAcc=0; playSample('ltv_click',0.9); } } }
// VS: Larry hoá 1 meme đánh mạnh 5s (anh 17/12: 4s → 5s) (máu dùng chung), nạp sẵn 15 stack
function _nlStack(m){ const k=m.type;
  if(k==='screamcat'){ m._scMax=150; m._scPop=18; }
  else if(k==='ricardo') m.ricardoDameBuff=150;
  else if(k==='cheems'){ m._cheemsDmg=20+3.5*15; m._cheemsScale=Math.pow(1.035,15); m._cheemsStacks=15; }
  else if(k==='gigachad') m._gcDmgMul=Math.pow(1.02,15);
  else if(k==='boxingcat') m._bx={st:'warm',t:0,inc:BX_INC0,dmg:150,w:0}; }
function _nlTransform(L){ const idx=fighters.indexOf(L); if(idx<0) return;
  const N=_nlSt(L); if(!N.picks) _nlPick(N); let key=null;
  for(let i=0;i<N.picks.length && !key;i++){ const k=N.picks[(N.vsN+i)%N.picks.length]; if(_nlOk(k)) key=k; }   // lần VS thứ 1 → con bốc 1, lần 2 → con bốc 2, …
  if(!key){ const opts=NL_POOL.filter(_nlOk); if(!opts.length) return; key=opts[0]; }
  N.vsN++; const slot=NL_SLOT0+NL_POOL.indexOf(key), to=avatarImgs[slot];
  if(!(to && to.complete && to.naturalWidth)){ _nlTransformNow(L,key); return; }   // (ảnh chưa nạp kịp: hoá luôn, không bẹo)
  const sc=c=>((CHAR_DEFS[c]||{}).size||44);
  L.vx=0; L.vy=0; L._nlMorph={t:0, T:NL_MORPH_T, key, dir:'in', A:avatarImgs[L.slotIdx], B:to, kA:1, kB:sc(key)/sc('normallarry'), nA:_nameParts(L.name||'').main, nB:_nameParts(_slotCharOverride[slot].name||'').main};
  _nlHudSave(L); playSample('nl_morph',0.9); }
function _nlHudSave(L){ const so=L.slotIdx; if(L._nlOv) return; L._nlOv={has:Object.prototype.hasOwnProperty.call(_slotCharOverride,so), v:_slotCharOverride[so]}; }
function _nlHudName(L,nm){ const so=L.slotIdx, c=L._nlOv && (L._nlOv.has ? L._nlOv.v : roster[picks[so]]) || getSlotChar(so); if(c) _slotCharOverride[so]=Object.assign({},c,{name:nm,_nlOv:true}); }
// 🔤 tên HUD xáo chữ: chữ cũ nhiễu dần → ký tự loạn → chữ mới hiện dần từ trái sang (đổi mỗi 5 nhịp — mỗi lần đổi tên tiêu đề dựng lại 1 tấm)
function _nlScramble(a,b,k,sd){ const G='#%&@$*!?<>/=+', n=Math.max(1,Math.round(a.length+(b.length-a.length)*_nlE(_nlCl((k-0.2)/0.6)))), rv=Math.floor(b.length*_nlE(_nlCl((k-0.45)/0.5))); let o='';
  for(let i=0;i<n;i++){ if(i<rv){ o+=b[i]||''; continue; } const h=_nlH(i*7.1+sd*3.3); const keep=i<a.length && h>k*1.8; o+= keep ? a[i] : ((b[i]===' '||a[i]===' ')&&h<0.5 ? ' ' : G[Math.floor(_nlH(i*3.7+sd*1.9)*G.length)]); }
  return o; }
// ⏱️ đang bẹo / nặn (Larry đứng yên, không bấm nút) — gọi thay cho _nlTick
function _nlMorphTick(L){ const M=L._nlMorph; if(_hardCC(L)) return; M.t++;   // ⛔ bị khống chế cứng: đứng hình, bẹo tiếp khi hết
  L.vx=0; L.vy=0; const k=M.t/M.T;
  if(M.t%5===1 && k<0.97) _nlHudName(L,_nlScramble(M.nA,M.nB,k,Math.floor(M.t/5)));
  if(M.t%9===0 && k<0.85){ const v=L._bodyVis; spawnParticles(L.x+(_nlH(M.t)-0.5)*L.size, L.y-(v?v.h*0.2:L.size*0.3), '#1b0f2b', 3, false, true); }   // giọt mực đen văng ra
  if(M.t>=M.T){ L._nlMorph=null; addShake(5,8); playSample('nl_pop',0.85);
    spawnParticles(L.x,L.y,'#1b0f2b',12,false,true); spawnParticles(L.x,L.y,'#f2e9ff',8,false,true);
    if(M.dir==='in') _nlTransformNow(L,M.key); else { _nlHudBack(L); const N=_nlSt(L); N.rem=NL_REM_T; } } }
// 🖼️ khung đang bẹo / nặn: dải ngang lượn sóng + phình xẹp, giữa chừng mực đen phủ kín rồi hình mới nặn ra từ khối mực, loé sáng lúc xong
function _nlMorphFrame(L){ const M=L._nlMorph; if(!M) return null; const ok=im=>im && im.complete && im.naturalWidth; if(!ok(M.A) || !ok(M.B)) return null;
  const C=512, KM=Math.max(M.kA,M.kB)*1.45, base=C/KM, k=_nlCl(M.t/M.T), ph=M.t*0.42;
  let cv=L._nlMcv; if(!cv){ cv=L._nlMcv=document.createElement('canvas'); cv.width=C; cv.height=C; cv._noMask=true; cv.complete=true; cv.naturalWidth=C; cv.naturalHeight=C; cv._crop={sx:0,sy:0,sw:C,sh:C}; }
  cv._byH=KM; for(const q of ['_olCache','_sil','_tintC','_soulPale','_slowTint','_iceTint','_wcXr','_wcGl','_scEvil','_vbS']) delete cv[q];
  const g=cv.getContext('2d'); g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,C,C);
  const amp=k<0.5 ? _nlE(k/0.5) : 1-_nlE((k-0.5)/0.5), aB=_nlE(_nlCl((k-0.42)/0.28)), sz=M.kA+(M.kB-M.kA)*_nlE(_nlCl((k-0.3)/0.5)), ink=0.85*_nlE(_nlCl(1-Math.abs(k-0.5)/0.22));
  const sy=1+amp*0.2*Math.sin(ph*0.9), sx=1/sy;   // nhào: dồn xuống phình ngang ↔ vươn cao thóp lại
  let half=0;
  const warp=(im,al,fl)=>{ if(al<=0.01) return 0; const cr=im._crop||{sx:0,sy:0,sw:im.naturalWidth,sh:im.naturalHeight}, s=base*sz/Math.max(cr.sw,cr.sh), dw=cr.sw*s, dh=cr.sh*s*sy, N=96;   // 96 dải: mép lượn mượt, không răng cưa sọc ngang
    g.save(); g.globalAlpha=al; if(fl){ g.translate(C,0); g.scale(-1,1); }
    for(let j=0;j<N;j++){ const v=j/N, xs=sx*(1+amp*0.42*Math.sin(Math.PI*2*v*1.3+ph)), off=amp*dw*0.17*Math.sin(Math.PI*2*v*0.9+ph*1.3), w=dw*xs;
      g.drawImage(im, cr.sx, cr.sy+v*cr.sh, cr.sw, cr.sh/N+1, C/2-w/2+off, C/2-dh/2+v*dh, w, dh/N+1); }
    g.restore(); return dh/2*al; };
  half+=warp(M.A,1-aB,false); half+=warp(M.B,aB,false);
  g.globalCompositeOperation='source-atop';
  if(ink>0.01){ g.fillStyle=`rgba(16,6,28,${ink.toFixed(3)})`; g.fillRect(0,0,C,C); }   // 🖤 khối mực đen giữa chừng
  if(k>0.88){ g.fillStyle=`rgba(255,250,255,${(0.9*(1-(k-0.88)/0.12)).toFixed(3)})`; g.fillRect(0,0,C,C); }   // ✨ loé trắng lúc nặn xong
  g.globalCompositeOperation='source-over';
  cv._nlHalf=half/C; return cv; }
function _nlTransformNow(L,key){ const idx=fighters.indexOf(L); if(idx<0) return; const slot=NL_SLOT0+NL_POOL.indexOf(key);
  const m=new Fighter(slot,L.team,L.x,L.y);
  m.maxHp=L.maxHp; m.hp=L.hp; m._hpTrail=L._hpTrail; m._entryTimer=0; m._introLock=6; m.vx=0; m.vy=0; m._nlHost=L; m._nlT=NL_VS_T;
  m._duoDealt=L._duoDealt; m._duoTaken=L._duoTaken; m._nlGoc=L;   // 📒 sổ dame đi theo Larry qua dạng hoá
  _nlStack(m); L._nlAway=m; fighters[idx]=m;
  _nlHudSave(L); _nlHudName(L,m.name);   // 📺 HUD tiêu đề: "<meme> ⚔ <địch>"
  spawnParticles(m.x,m.y,'#e8f4ff',14,false,true); }
function _nlRevert(m,morph){ const L=m._nlHost; if(!L) return null; const i=fighters.indexOf(m); _stopFighterSfx(m);
  L.x=m.x; L.y=m.y; L.vx=0; L.vy=0; L.stun=0; L.hp=Math.max(1,Math.min(L.maxHp,Math.round(m.hp))); L._hpTrail=m._hpTrail; L._nlAway=null; L._nlMorph=null; L._duoDealt=m._duoDealt; L._duoTaken=m._duoTaken;
  m._nlHost=null; m.dead=true; if(i>=0) fighters[i]=L; _nlCleanup(m); const N=_nlSt(L); N.rem=NL_REM_T;
  const A=avatarImgs[m.slotIdx], B=avatarImgs[L.slotIdx], sc=c=>((CHAR_DEFS[c]||{}).size||44);
  if(morph && A && A.complete && A.naturalWidth && B && B.complete && B.naturalWidth){   // 🫠 hết 5s: bẹo hình rồi nặn lại thành Larry (0.8s), tên HUD xáo về "Normal Larry"
    const nB=_nameParts((L._nlOv && (L._nlOv.has ? L._nlOv.v : roster[picks[L.slotIdx]]) || {}).name||L.name||'').main;
    L._nlMorph={t:0, T:NL_UNMORPH_T, dir:'out', A, B, kA:sc(m.type)/sc('normallarry'), kB:1, nA:_nameParts(m.name||'').main, nB}; playSample('nl_unmorph',0.9); }
  else _nlHudBack(L);
  return L; }
// 🧹 meme do Larry hoá bị gỡ khỏi sân (hết 5s) mà không qua đường chết thật → dọn đồ của nó còn sót
function _nlCleanup(m){ for(let i=scaredGhosts.length-1;i>=0;i--) if(scaredGhosts[i].owner===m){ spawnParticles(scaredGhosts[i].x,scaredGhosts[i].y,'#9575cd',10); scaredGhosts.splice(i,1); }   // 👻 2 con ma Scared Dog
  if(frSeq && frSeq.owner===m) frSeq=null; }   // 🌑 Friend đang luồn bóng đêm
function _nlHudBack(L){ const o=L._nlOv; if(!o) return; L._nlOv=null; const so=L.slotIdx; if(o.has) _slotCharOverride[so]=o.v; else delete _slotCharOverride[so]; }
function _nlClearOv(){ for(const k of Object.keys(_slotCharOverride)) if(_slotCharOverride[k] && _slotCharOverride[k]._nlOv) delete _slotCharOverride[k]; }   // vào trận mới: bỏ tên tạm còn sót
// 💀 THUA: ghim 1 máu → điều khiển to bấm nút nguồn → TV tắt → đen
function _nlOffStart(L,atk){ if(nlOff) return; nlOff={L,atk,t:0}; L._nlOff=true; L.hp=1; L.vx=0; L.vy=0; nlDots=[]; nlCrt=null; nlOsd=null;
  for(const o of fighters) if(o!==L && !o.dead) o._nlPauseT=99999; }
function _nlOffTick(){ const O=nlOff; O.t++;
  if(O.t===NL_OFF_RISE) playSample('ltv_click',1.0);
  if(O.t===NL_OFF_PRESS){ for(const o of fighters) _stopFighterSfx(o); playSample('nl_off',1.0); nlHushUntil=1e12; }   // TV tắt = im hẳn
  if(O.t>=NL_OFF_END){ nlBlack=true; nlOff=null; const L=O.L; L._nlOff=false; L._nlOffDone=true; for(const o of fighters) if(o._nlPauseT>9000) o._nlPauseT=0;
    L.takeDamage(99999,O.atk,false,false,'',null,false,true); } }
// 🌍 gọi trong vòng tick thế giới
function _nlWorldTick(){
  for(let i=nlDots.length-1;i>=0;i--){ const d=nlDots[i]; d.t++; if(!d.hit && d.t>=NL_SIG_GO){ d.hit=true; _nlDotHit(d,d.e); } if(d.t>=NL_SIG_T) nlDots.splice(i,1); }
  for(let i=nlFx.length-1;i>=0;i--) if(++nlFx[i].t>=nlFx[i].T) nlFx.splice(i,1);
  if(nlCrt && ++nlCrt.t>=NL_CRT_T) nlCrt=null;
  if(nlOsd && ++nlOsd.t>=NL_OSD_T) nlOsd=null;
  for(const m of fighters){ if(!m._nlHost || m.dead) continue;
    if(--m._nlT<=0 || !fighters.some(o=>o.team!==m.team && !o.dead)){   // hết 5s (hoặc địch đã gục) → bấm về kênh Larry
      if(_nlRevert(m,fighters.some(o=>o.team!==m.team && !o.dead))) playSample('ltv_click',1.0); } }   // (hết địch: về Larry ngay để kết trận, không bẹo)   // (anh 16/12) bấm nút là bẹo hình về Larry — không chuyển kênh
  if(nlOff) _nlOffTick(); }
// ── VẼ (thế giới) ──
function _nlDrawOver(){ const u=W/480;
  for(const f of fighters){ if(f.type!=='normallarry' || f.dead) continue; const N=f._nl; if(!N) continue;
    if(N.led>0){ const p=_nlLedXY(f), k=N.led/_nlS(0.2), r=9*u*(0.6+0.6*k); ctx.save(); ctx.globalCompositeOperation='lighter'; const g=ctx.createRadialGradient(p[0],p[1],0,p[0],p[1],r);
      g.addColorStop(0,'rgba(255,240,240,0.95)'); g.addColorStop(0.35,'rgba(255,40,40,0.8)'); g.addColorStop(1,'rgba(255,0,0,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(p[0],p[1],r,0,Math.PI*2); ctx.fill(); ctx.restore(); }
    if(!f._nlOff) _nlVolDraw(f,N,u); }
  for(const d of nlDots) _nlSigDraw(d,u);
  // (07/12) chữ VOL ×66 / MAX VOLUME không nổi trên đầu địch nữa (đè tên tiêu đề) → hiện ở dòng đầu băng mép dưới (_nlScreenPost)
  // ⏸️ PAUSE (anh 07/12): meme địch đứng hình phủ NHIỄU NHẸ (tuyết TV ôm đúng hình meme + 1 vạch dò băng) — ảnh meme không đổi
  for(const o of fighters){ if(o.dead || !((o._nlPauseT||0)>0) || o._nlPauseT>9000) continue; _nlPauseNoise(o); }
  // 🔇 MUTE: chữ dưới chân địch đang câm
  for(const o of fighters){ if(o.dead || !((o._nlMuteT||0)>0)) continue; ctx.save(); ctx.font=`900 ${Math.round(11*u)}px "Courier New",monospace`; ctx.textAlign='center'; ctx.textBaseline='top';
    const y=_footY2(o)+20*u; ctx.lineWidth=3*u; ctx.strokeStyle='#000'; ctx.strokeText('MUTE',o.x,y); ctx.fillStyle='#3dff5a'; ctx.fillText('MUTE',o.x,y); ctx.restore(); } }
// ⏸️ nhiễu nhẹ ôm theo hình meme (khung vừa vẽ, đúng phép biến đổi thật _lastSprite.xf) — tuyết đổi mỗi 3 nhịp
let _nlPzC=null;
function _nlPauseNoise(o){ const S=o._lastSprite; if(!S || !S.img || !S.dw) return; const L=_bxdLocal(o), k=_bxdPx(L), w=S.dw, h=S.dh, cw=Math.ceil(w*k)+2, ch=Math.ceil(h*k)+2;
  const c=_nlPzC||(_nlPzC=document.createElement('canvas')); if(c.width<cw||c.height<ch){ c.width=Math.max(c.width,cw); c.height=Math.max(c.height,ch); }
  const g=c.getContext('2d'); g.setTransform(1,0,0,1,0,0); g.globalCompositeOperation='source-over'; g.clearRect(0,0,c.width,c.height);
  try{ g.drawImage(S.img,S.sx,S.sy,S.sw,S.sh,0,0,w*k,h*k); }catch(_){ return; }
  g.globalCompositeOperation='source-atop'; g.imageSmoothingEnabled=false; const nz=_nlNoiseCv(), px=Math.max(2,Math.round(ctx.canvas.width/480*1.8)), sd=Math.floor(tick/3);
  for(let y=-((sd*37)%160)*px; y<ch; y+=160*px) for(let x=-((sd*53)%90)*px; x<cw; x+=90*px) g.drawImage(nz,x,y,90*px,160*px);
  const ly=((tick*0.9)%(ch*1.4))-ch*0.2; g.fillStyle='rgba(255,255,255,0.9)'; g.fillRect(0,ly,cw,Math.max(2,ch*0.025));   // vạch dò băng trôi xuống
  g.globalCompositeOperation='source-over';
  ctx.save(); ctx.globalAlpha=0.25; ctx.transform(L.a,L.b,L.c,L.d,L.e,L.f); ctx.drawImage(c,0,0,cw,ch,-w/2,-h/2,cw/k,ch/k); ctx.restore(); }
// 📶 sóng tín hiệu ))) : 3 cung (±28°) hướng về địch, nở từ sát thân Larry tới địch, viền tối mỏng cho rõ trên mọi nền, mờ dần lúc tới nơi
function _nlSigDraw(d,u){ const e=d.e; if(!e) return; const x1=e.x, y1=e.y-e.size*0.2, ang=Math.atan2(y1-d.cy,x1-d.cx), D=Math.max(10,Math.hypot(x1-d.cx,y1-d.cy)-e.size*0.35), r0=Math.min(D*0.5,d.f.size*0.7);
  ctx.save(); ctx.lineCap='round';
  for(let i=0;i<3;i++){ const k=_nlCl((d.t-i*NL_SIG_GAP)/NL_SIG_GO); if(k<=0 || k>=1 && d.t>NL_SIG_GO+i*NL_SIG_GAP+2) continue; const r=r0+(D-r0)*k, a=k<0.75?1:1-(k-0.75)/0.25;
    ctx.globalAlpha=Math.max(0,a); ctx.beginPath(); ctx.arc(d.cx,d.cy,r,ang-0.49,ang+0.49);
    ctx.lineWidth=5.4*u; ctx.strokeStyle='rgba(0,0,0,0.5)'; ctx.stroke(); ctx.lineWidth=3*u; ctx.strokeStyle=NL_COL[d.tier]; ctx.stroke(); }
  ctx.restore(); }
// thanh âm lượng kiểu TV cũ dưới chân địch đang bị nhắm: 6 nút cao dần + "×6 / ×66 / ×666"
function _nlVolDraw(f,N,u){ const e=N.tgt; if(!e || e.dead || (e.hp!==undefined && e.hp<=0)) return; if(e instanceof Fighter && !fighters.includes(e)) return;
  const n=NL_VOL_N, cw=7*u, ch=12*u, g=2.2*u, tw=n*cw+(n-1)*g, x0=e.x-tw/2+6*u, yb=_footY2(e)+4*u+ch, col=NL_COL[N.tier];
  ctx.save(); ctx.font=`900 ${Math.round(10*u)}px "Courier New",monospace`; ctx.textBaseline='middle'; ctx.lineWidth=3*u; ctx.strokeStyle='#000';
  ctx.textAlign='right'; ctx.strokeText('VOL',x0-4*u,yb-ch*0.4); ctx.fillStyle=col; ctx.fillText('VOL',x0-4*u,yb-ch*0.4);
  for(let i=0;i<n;i++){ const h=ch*(0.4+0.6*i/(n-1)), x=x0+i*(cw+g); ctx.fillStyle='rgba(0,0,0,0.8)'; ctx.fillRect(x-u,yb-h-u,cw+2*u,h+2*u);
    if(i<N.vol){ ctx.fillStyle=col; ctx.fillRect(x,yb-h,cw,h); } else { ctx.fillStyle=col; ctx.globalAlpha=0.22; ctx.fillRect(x,yb-h,cw,h); ctx.globalAlpha=1; } }
  ctx.textAlign='left'; const lb='×'+NL_VOL_DMG[N.tier]; ctx.strokeText(lb,x0+tw+4*u,yb-ch*0.4); ctx.fillStyle=col; ctx.fillText(lb,x0+tw+4*u,yb-ch*0.4); ctx.restore(); }
// ── VẼ (màn hình): chuyển kênh CRT · chữ OSD · HUD VS · tua VHS · tắt TV ──
function _nlGrab(){ const C=ctx.canvas; if(!_nlCv) _nlCv=document.createElement('canvas'); if(_nlCv.width!==C.width||_nlCv.height!==C.height){ _nlCv.width=C.width; _nlCv.height=C.height; }
  const g=_nlCv.getContext('2d'); g.clearRect(0,0,C.width,C.height); g.drawImage(C,0,0); return _nlCv; }
function _nlNoiseCv(){ if(_nlNoise) return _nlNoise; const c=document.createElement('canvas'); c.width=90; c.height=160; const g=c.getContext('2d'), im=g.createImageData(90,160);
  for(let i=0;i<90*160;i++){ const v=Math.floor(_nlH(i*7.13)*255); im.data[i*4]=im.data[i*4+1]=im.data[i*4+2]=v; im.data[i*4+3]=255; } g.putImageData(im,0,0); return _nlNoise=c; }
// bóp cả khung quanh tâm (sy cao, sx rộng), nền đen, vạch sáng giữa
function _nlSqueeze(sy,sx,glow){ const C=ctx.canvas, w=C.width, h=C.height, cv=_nlGrab(); ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle='#000'; ctx.fillRect(0,0,w,h);
  const dw=w*sx, dh=Math.max(1,h*sy); ctx.drawImage(cv,0,0,w,h,(w-dw)/2,(h-dh)/2,dw,dh);
  if(glow>0){ ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=glow; ctx.fillStyle='#dfefff'; const lh=Math.max(2,h*0.007); ctx.fillRect((w-dw)/2,h/2-Math.max(lh,dh)/2,dw,Math.max(lh,dh)); }
  ctx.restore(); }
function _nlNoiseOver(a,roll){ const C=ctx.canvas, nz=_nlNoiseCv(); ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.globalAlpha=a; ctx.imageSmoothingEnabled=false;
  const oy=Math.floor(roll*C.height)%C.height; ctx.drawImage(nz,0,oy-C.height,C.width,C.height); ctx.drawImage(nz,0,oy,C.width,C.height); ctx.restore(); }
function _nlTxt(s,x,y,fs,col,al){ ctx.font=`900 ${Math.round(fs)}px "Courier New",monospace`; ctx.textAlign=al||'left'; ctx.textBaseline='top';
  ctx.fillStyle='rgba(0,0,0,0.85)'; ctx.fillText(s,x+fs*0.07,y+fs*0.07); ctx.fillStyle=col; ctx.fillText(s,x,y); }
// ◀◀ (anh 07/12, ảnh mẫu băng VHS: màn đen hạt + "◀◀ REWIND" trắng giữa) lúc tua: 1 lớp tối MỎNG + hạt nhiễu phủ MẶT SÀN, chữ to giữa sàn —
//    vẽ ở lớp sàn (dưới meme) → 2 meme đi lùi đè lên chữ. Không còn sọc nhiễu / dòng OSD trên màn lúc tua.
function _nlRewFloor(){ if(!nlRew) return; const u=W/480, t=nlRew.t, a=Math.min(1,t/6,Math.max(0,nlRew.n-t)/6);
  ctx.save(); ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(0,0,W,H,FLOOR_R*u); else ctx.rect(0,0,W,H); ctx.clip();
  ctx.globalAlpha=a; ctx.fillStyle='rgba(6,6,10,0.5)'; ctx.fillRect(0,0,W,H);
  const nz=_nlNoiseCv(), tw=W/2, th=tw*160/90, ox=_nlH(t*3.7)*tw, oy=_nlH(t*5.3)*th; ctx.imageSmoothingEnabled=false; ctx.globalAlpha=0.13*a;   // hạt nhiễu đổi mỗi nhịp
  for(let x=-ox;x<W;x+=tw) for(let y=-oy;y<H;y+=th) ctx.drawImage(nz,x,y,tw,th);
  const by=(1-((t/NL_TPS)*0.35)%1)*H; ctx.globalAlpha=0.1*a; ctx.fillStyle='#fff'; ctx.fillRect(0,by,W,H*0.025);   // 1 vạch dò băng trôi lên
  const fs=46*u, cx=W/2, cy=H/2; ctx.font=`700 ${Math.round(fs)}px "Courier New",monospace`; ctx.textBaseline='middle'; ctx.textAlign='left';
  const tri=fs*0.62, gap=fs*0.12, txw=ctx.measureText('REWIND').width, tot=tri*2+gap*2+txw, x0=cx-tot/2;
  const draw=(dx,col)=>{ ctx.fillStyle=col; if(t%36<26) for(let i=0;i<2;i++){ const x=x0+dx+i*tri; ctx.beginPath(); ctx.moveTo(x,cy+dx); ctx.lineTo(x+tri,cy+dx-tri*0.55); ctx.lineTo(x+tri,cy+dx+tri*0.55); ctx.closePath(); ctx.fill(); }
    ctx.fillText('REWIND',x0+dx+tri*2+gap*2,cy+dx); };
  ctx.globalAlpha=0.5*a; draw(2*u,'#000'); ctx.globalAlpha=0.85*a; draw(0,'#f4f4f4');
  ctx.restore(); }
function _nlScreenPost(){
  if(nlBlack){ const C=ctx.canvas; ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle='#000'; ctx.fillRect(0,0,C.width,C.height); ctx.restore(); return; }
  if(nlOff){ _nlOffDraw(); return; }
  const C=ctx.canvas, u=C.width/480;
  if(nlCrt){ const T=NL_CRT_T, t=nlCrt.t, a=T*0.4;
    if(t<a){ const k=_nlE(t/a); _nlSqueeze(1-0.985*k,1+0.05*k,k); }
    else { const k=_nlE((t-a)/(T-a)); _nlSqueeze(0.015+0.985*k,1.05-0.05*k,1-k); _nlNoiseOver(0.45*(1-k),k*0.6); } }
  // chữ OSD kiểu đầu băng: 1 DÒNG sát mép dưới màn (07/12: góc trên đè tên tiêu đề, dòng trên nữa đè câu CTA lúc máy zoom gần)
  const x=18*u, y=C.height*0.952, fs=24*u; ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.font=`900 ${Math.round(fs)}px "Courier New",monospace`; const sp=ctx.measureText(' ').width;
  const line=(parts,col)=>{ let cx=x; for(const [t,show] of parts){ if(show!==false) _nlTxt(t,cx,y,fs,col); ctx.font=`900 ${Math.round(fs)}px "Courier New",monospace`; cx+=ctx.measureText(t).width+sp*1.5; } };
  if(nlRew){}   // ◀◀ lúc tua: chữ nằm giữa SÀN (_nlRewFloor), dòng đáy để trống
  else if(nlOsd){ const k=nlOsd.t/NL_OSD_T; ctx.globalAlpha=k>0.8?(1-k)/0.2:1;
    const lb=nlOsd.k==='pause'?'II PAUSE':nlOsd.k==='rewind'?'◀◀ REWIND':nlOsd.k==='mute'?'MUTE':nlOsd.k==='vs'?'VS':nlOsd.lb; line([['CH '+String(nlOsd.ch).padStart(2,'0')],[lb]],'#3dff5a'); ctx.globalAlpha=1; }
  else if(nlFx.some(q=>q.k==='up' || q.k==='max')){ const q=nlFx.filter(q=>q.k==='up' || q.k==='max').pop(), k=q.t/q.T, big=q.k==='max';   // 🔊 bảng âm lượng kiểu TV ở đáy màn
    ctx.globalAlpha=k>0.75?(1-k)/0.25:1; line(big?[['VOLUME'],['||||||||||||'],['MAX']]:[['VOLUME'],['×'+NL_VOL_DMG[q.tier]]], NL_COL[big?2:q.tier]); ctx.globalAlpha=1; }
  else if(fighters.some(o=>(o._nlPauseT||0)>0 && o._nlPauseT<9000) && tick%40<26) _nlTxt('II PAUSE',x,y,fs,'#3dff5a');
  else if(fighters.some(o=>(o._nlMuteT||0)>0)) _nlTxt('MUTE',x,y,fs,'#3dff5a');
  ctx.restore(); }
// 💀 tắt TV: điều khiển to trồi lên → bấm nút nguồn → khung co thành vạch → chấm → đen
function _nlOffDraw(){ const O=nlOff, t=O.t, C=ctx.canvas, w=C.width, h=C.height, u=w/480;
  const k1=_nlCl((t-NL_OFF_PRESS)/(NL_OFF_SQ-NL_OFF_PRESS)), k2=_nlCl((t-NL_OFF_SQ)/(NL_OFF_DOT-NL_OFF_SQ)), k3=_nlCl((t-NL_OFF_DOT)/(NL_OFF_FADE-NL_OFF_DOT));
  if(t>=NL_OFF_PRESS){ if(k2<=0) _nlSqueeze(1-0.99*_nlE(k1),1,k1);
    else { ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle='#000'; ctx.fillRect(0,0,w,h); ctx.globalCompositeOperation='lighter';
      if(k3<=0){ const lw=w*(1-_nlE(k2))+6*u, lh=Math.max(2,h*0.007); ctx.fillStyle='#dfefff'; ctx.fillRect((w-lw)/2,h/2-lh/2,lw,lh); }
      else { const r=(7*u)*(1-k3)+0.5; const g=ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,r*3); g.addColorStop(0,`rgba(240,248,255,${1-k3})`); g.addColorStop(0.3,`rgba(200,225,255,${0.7*(1-k3)})`); g.addColorStop(1,'rgba(0,0,0,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(w/2,h/2,r*3,0,Math.PI*2); ctx.fill(); }
      ctx.restore(); } }
  const im=NL_REMOTE_IMG; if(!im.naturalWidth) return; const ra=1-_nlCl(k1*1.6); if(ra<=0) return;
  const rh=h*0.42, rw=rh*im.naturalWidth/im.naturalHeight, rise=_nlE(_nlCl(t/NL_OFF_RISE)), press=t>=NL_OFF_RISE && t<NL_OFF_PRESS ? Math.sin(_nlCl((t-NL_OFF_RISE)/(NL_OFF_PRESS-NL_OFF_RISE))*Math.PI) : 0;
  const cx=w*0.56, cy=h*0.6+(1-rise)*h*0.6, sc=1-0.05*press;
  ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.globalAlpha=ra; ctx.translate(cx,cy); ctx.rotate(-0.12); ctx.scale(sc,sc); ctx.drawImage(im,-rw/2,-rh/2,rw,rh);
  if(t>=NL_OFF_RISE){ const bx=(0.83-0.5)*rw, by=(0.11-0.5)*rh, r=rw*0.16*(1+press*0.6); ctx.globalCompositeOperation='lighter'; const g=ctx.createRadialGradient(bx,by,0,bx,by,r);
    g.addColorStop(0,'rgba(255,220,220,0.95)'); g.addColorStop(0.4,'rgba(255,40,40,0.7)'); g.addColorStop(1,'rgba(255,0,0,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(bx,by,r,0,Math.PI*2); ctx.fill(); }
  ctx.restore(); }
