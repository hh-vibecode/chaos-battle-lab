
// ===== ⛏️ STEVE (Minecraft, anh 04/12) =====
// Đầu trận TAY KHÔNG như Minecraft: đấm, cứ đòn thứ 3 NHẢY lên đánh CHÍ MẠNG ×1.5. Cứ STV_DIG_CD lại ĐÀO sàn (đang chạm tường thì đào TƯỜNG —
// mượn cơ chế vỡ viền của Gigachad bản nhẹ: chỉ mất HÌNH đoạn viền đó, meme vẫn dội như cũ; lỗ trên sàn cũng chỉ là hình) ra 1 KHỐI ngẫu nhiên
// (gỗ 35 · đá 30 · sắt 18 · vàng 12 · kim cương 5). Đủ 3 khối → bàn chế tạo 3×3 cạnh người → chế đồ theo _stvRecipe (bảng anh chốt 04/12):
//   3 gỗ Que (3 cú yếu rồi gãy) · 2 gỗ+1 khối KIẾM 4 cấp (giữ, chỉ lên cấp) · 1 gỗ+2 khối giống nhau RÌU 4 cấp (không gãy, mạnh hơn kiếm, cứ 4s BỔ CHOÁNG)
//   gỗ+đá+sắt BẬT LỬA ("FLINT AND STEEL!") · gỗ+đá+vàng CUNG 3 tên · gỗ+đá+kim cương NGỌC ENDER (địch bị dịch chuyển lên trời, rơi xuống nằm ngang 1s)
//   gỗ+2 loại khác nhau trong sắt/vàng/kc KHIÊN (tay trái cả trận, mỗi lần chế +1 cấp giảm dame) · 3 đá CHICKEN JOCKEY (có máu, lao nhanh — ảnh jockey của The Unknown Guy)
//   2 sắt+đá / sắt+2 đá ĐE RƠI · 3 sắt IRON GOLEM (có máu, đánh tới hết trận, chiêu tung địch lên trời) · 2 sắt+vàng/kc XÔ DUNG NHAM · 3 vàng TÁO VÀNG
//   3 kim cương FULL SET GIÁP KIM CƯƠNG + KIẾM KIM CƯƠNG · sắt+vàng+kc ĐÈN HIỆU (6s đánh mạnh, đánh nhanh) · còn lại NÉM 3 KHỐI.
// ẢNH: render 3D từ skin Steve + texture GỐC Minecraft 1.20.4 (đồ cầm, giáp, khiên, Iron Golem) — assets/img/steve. Khung chung 1 khổ, chân cùng đường.
//   STV_<tư thế>[_<đồ>] · STV_A_… = mặc giáp kim cương · STV_SH_… = lớp KHIÊN riêng (vẽ DƯỚI thân, thân đã che sẵn phần khuất) · B_/I_/FX_ = khối, đồ, lửa, dung nham, cột đèn.
const STV_TPS=60*GAME_SPEED*TIME_SCALE, _stvT=s=>Math.round(s*STV_TPS);
const STV_BLK=['WOOD','STONE','IRON','GOLD','DIAMOND'], STV_BLK_W=[35,30,18,12,5], STV_TIER=['STONE','IRON','GOLD','DIAMOND'];
const STV_BLK_COL=['#8a6a3c','#8f8f8f','#d8af93','#fcee4b','#4aedd9'];
const STV_DMG={ hand:72, stick:56, sword:[96,112,122,144], axe:[122,144,158,188] };   // (anh 05/12) bỏ vọt tới chém → ít đòn trúng hơn, dame ×~1.8 bù lại (đo ~1000 / 25s)   // (anh 04/12 "tăng lên tí") bản đi lại như meme thường đo ~690 dame/25s → +~28%
const STV_SWING={ hand:_stvT(0.42), stick:_stvT(0.45), sword:_stvT(0.45), axe:_stvT(0.55) }, STV_REST={ hand:_stvT(0.3), stick:_stvT(0.32), sword:_stvT(0.32), axe:_stvT(0.45) };
const STV_CRIT=1.5, STV_CRIT_EXTRA=_stvT(0.15), STV_FIRST_DIG=_stvT(1.0), STV_DIG_CD=_stvT(2.0), STV_DIG_T=_stvT(0.5), STV_CRAFT_T=_stvT(0.5), STV_HOLE_T=_stvT(0.7), STV_DIG2=0.25;   // (anh 04/12) đào 0.5s, hồi 2s, 25% ra 2 khối 1 lúc · hố LIỀN lại sau ~0.7s
const STV_CHOP_CD=_stvT(4), STV_CHOP_T=_stvT(0.5), STV_CHOP_MUL=1.4, STV_CHOP_STUN=_stvT(0.6), STV_CHOP_RANGE=40, STV_MELEE=50;   // (anh 05/12) BỎ lao vào: đánh / bổ chỉ khi địch trong tầm tay
const STV_SHIELD=[0,0.15,0.25,0.35], STV_ARMOR=0.3, STV_BEACON_T=_stvT(6), STV_BEACON_MUL=1.35, STV_BEACON_SPD=0.7;
const STV_THROW=[22,28,35,38,55], STV_ARROW_DMG=30, STV_PEARL_DMG=80, STV_ANVIL_DMG=110, STV_ANVIL_STUN=_stvT(0.8), STV_APPLE_HEAL=180;
const STV_FIRE_T=_stvT(3), STV_FIRE_TICK=18, STV_LAVA_T=_stvT(3), STV_LAVA_DMG=22, STV_FLY_T=_stvT(0.75), STV_LIE_T=_stvT(1.0);
const STV_GOLEM_HP=450, STV_GOLEM_DMG=38, STV_GOLEM_CD=_stvT(1.1), STV_TOSS_CD=_stvT(5), STV_TOSS_DMG=90;
const STV_JOCKEY_HP=200, STV_JOCKEY_DMG=26, STV_JOCKEY_CD=_stvT(0.6), STV_JOCKEY_KB=7;
const STV_VIS_MUL=1.31, STV_OX=0.223, STV_OY=0.288;   // khung chung: thân đứng cao 72,6% khung, tâm thân lệch trái 11% bề ngang / thấp 10% chiều cao → bù cho thân đúng cỡ + đúng tâm
const _stvIm=n=>{ const im=new Image(); im._noMask=true; im._stv=true; im.onload=()=>{ im._crop={sx:0,sy:0,sw:im.naturalWidth,sh:im.naturalHeight}; }; im.src='assets/img/steve/'+n+'.webp'; return im; };
const STV_FR={}; for(const n of 'A_DIG,A_DIG2,A_EAT_GOLD_APPLE,A_IDLE_DIAMOND_AXE,A_IDLE_DIAMOND_SWORD,A_IDLE_GOLD_AXE,A_IDLE_IRON_AXE,A_IDLE_STONE_AXE,A_JUMP_DIAMOND_AXE,A_JUMP_DIAMOND_SWORD,A_JUMP_GOLD_AXE,A_JUMP_IRON_AXE,A_JUMP_STONE_AXE,A_PUNCH,A_PUNCH_BOW,A_PUNCH_ENDER_PEARL,A_PUNCH_FLINT_AND_STEEL,A_PUNCH_LAVA_BUCKET,A_SLASH_DIAMOND_AXE,A_SLASH_DIAMOND_SWORD,A_SLASH_GOLD_AXE,A_SLASH_IRON_AXE,A_SLASH_STONE_AXE,A_WALK1_DIAMOND_AXE,A_WALK1_DIAMOND_SWORD,A_WALK1_GOLD_AXE,A_WALK1_IRON_AXE,A_WALK1_STONE_AXE,A_WALK2_DIAMOND_AXE,A_WALK2_DIAMOND_SWORD,A_WALK2_GOLD_AXE,A_WALK2_IRON_AXE,A_WALK2_STONE_AXE,DIG,DIG2,EAT_GOLD_APPLE,IDLE,IDLE_DIAMOND_AXE,IDLE_DIAMOND_SWORD,IDLE_GOLD_AXE,IDLE_GOLD_SWORD,IDLE_IRON_AXE,IDLE_IRON_SWORD,IDLE_STICK,IDLE_STONE_AXE,IDLE_STONE_SWORD,JUMP,JUMP_DIAMOND_AXE,JUMP_DIAMOND_SWORD,JUMP_GOLD_AXE,JUMP_GOLD_SWORD,JUMP_IRON_AXE,JUMP_IRON_SWORD,JUMP_STICK,JUMP_STONE_AXE,JUMP_STONE_SWORD,PUNCH,PUNCH_BOW,PUNCH_ENDER_PEARL,PUNCH_FLINT_AND_STEEL,PUNCH_LAVA_BUCKET,SH_DIG,SH_DIG2,SH_EAT_GOLD_APPLE,SH_IDLE,SH_IDLE_DIAMOND_AXE,SH_IDLE_DIAMOND_SWORD,SH_IDLE_GOLD_AXE,SH_IDLE_GOLD_SWORD,SH_IDLE_IRON_AXE,SH_IDLE_IRON_SWORD,SH_IDLE_STICK,SH_IDLE_STONE_AXE,SH_IDLE_STONE_SWORD,SH_JUMP,SH_JUMP_DIAMOND_AXE,SH_JUMP_DIAMOND_SWORD,SH_JUMP_GOLD_AXE,SH_JUMP_GOLD_SWORD,SH_JUMP_IRON_AXE,SH_JUMP_IRON_SWORD,SH_JUMP_STICK,SH_JUMP_STONE_AXE,SH_JUMP_STONE_SWORD,SH_PUNCH,SH_PUNCH_BOW,SH_PUNCH_ENDER_PEARL,SH_PUNCH_FLINT_AND_STEEL,SH_PUNCH_LAVA_BUCKET,SH_SLASH_DIAMOND_AXE,SH_SLASH_DIAMOND_SWORD,SH_SLASH_GOLD_AXE,SH_SLASH_GOLD_SWORD,SH_SLASH_IRON_AXE,SH_SLASH_IRON_SWORD,SH_SLASH_STICK,SH_SLASH_STONE_AXE,SH_SLASH_STONE_SWORD,SH_WALK1,SH_WALK1_DIAMOND_AXE,SH_WALK1_DIAMOND_SWORD,SH_WALK1_GOLD_AXE,SH_WALK1_GOLD_SWORD,SH_WALK1_IRON_AXE,SH_WALK1_IRON_SWORD,SH_WALK1_STICK,SH_WALK1_STONE_AXE,SH_WALK1_STONE_SWORD,SH_WALK2,SH_WALK2_DIAMOND_AXE,SH_WALK2_DIAMOND_SWORD,SH_WALK2_GOLD_AXE,SH_WALK2_GOLD_SWORD,SH_WALK2_IRON_AXE,SH_WALK2_IRON_SWORD,SH_WALK2_STICK,SH_WALK2_STONE_AXE,SH_WALK2_STONE_SWORD,SLASH_DIAMOND_AXE,SLASH_DIAMOND_SWORD,SLASH_GOLD_AXE,SLASH_GOLD_SWORD,SLASH_IRON_AXE,SLASH_IRON_SWORD,SLASH_STICK,SLASH_STONE_AXE,SLASH_STONE_SWORD,WALK1,WALK1_DIAMOND_AXE,WALK1_DIAMOND_SWORD,WALK1_GOLD_AXE,WALK1_GOLD_SWORD,WALK1_IRON_AXE,WALK1_IRON_SWORD,WALK1_STICK,WALK1_STONE_AXE,WALK1_STONE_SWORD,WALK2,WALK2_DIAMOND_AXE,WALK2_DIAMOND_SWORD,WALK2_GOLD_AXE,WALK2_GOLD_SWORD,WALK2_IRON_AXE,WALK2_IRON_SWORD,WALK2_STICK,WALK2_STONE_AXE,WALK2_STONE_SWORD'.split(',')) STV_FR[n]=_stvIm('STV_'+n);
for(const n in STV_FR){ if(n.startsWith('SH_')) continue; const b=n.startsWith('A_')?n.slice(2):n; if(STV_FR['SH_'+b]) STV_FR[n]._sh=STV_FR['SH_'+b]; }
const STV_GOLEM={}; for(const n of ['STAND','WALK1','WALK2','GRAB','TOSS']) STV_GOLEM[n]=_stvIm('STV_GOLEM_'+n);
const STV_ICON={}; for(const n of ['B_WOOD','B_STONE','B_IRON','B_GOLD','B_DIAMOND','I_STICK','I_ARROW','I_PEARL','I_APPLE','I_LAVA','I_FLINT','I_BOW','I_CHEST','I_BEACON','I_CRAFT','I_DIRT','I_SHIELD','I_ANVIL',
  'I_STONE_SWORD','I_IRON_SWORD','I_GOLD_SWORD','I_DIAMOND_SWORD','I_STONE_AXE','I_IRON_AXE','I_GOLD_AXE','I_DIAMOND_AXE','FX_FIRE','FX_LAVA','FX_BEAM']){ const im=new Image(); im.src='assets/img/steve/'+n+'.webp'; STV_ICON[n]=im; }
let stvFx=[], stvShots=[], stvHoles=[], stvPools=[], stvBeacons=[];
function _stvS(f){ return f._stv||(f._stv={inv:[],sw:-1,ax:-1,stick:0,shield:0,armor:false,buffT:0,hitN:0,atkCd:_stvT(0.3),digCd:STV_FIRST_DIG,chopCd:0,ph:null,t:0,T:1,tgt:null,dir:1,crit:false,kind:'hand',use:null,crafts:0,said:false}); }
function _stvBusy(f){ const S=f._stv; return !!(S && S.ph); }
function _stvNear(f){ let b=null,bd=1e9; for(const o of _mwlFoes(f.team)){ const d=Math.hypot(o.x-f.x,o.y-f.y)-(o.size||20); if(d<bd){ bd=d; b=o; } } return [b,bd]; }
function _stvCancel(S){ S.ph=null; S.t=0; S.tgt=null; S.use=null; }
function _stvItem(S){ return S.ax>=0 ? STV_TIER[S.ax]+'_AXE' : S.sw>=0 ? STV_TIER[S.sw]+'_SWORD' : S.stick>0 ? 'STICK' : ''; }
function _stvKind(S){ return S.ax>=0 ? 'axe' : S.sw>=0 ? 'sword' : S.stick>0 ? 'stick' : 'hand'; }
function _stvBlockRoll(){ let r=Math.random()*100; for(let i=0;i<5;i++){ r-=STV_BLK_W[i]; if(r<0) return i; } return 0; }
// 📜 công thức: inv = 3 mã khối (0 gỗ · 1 đá · 2 sắt · 3 vàng · 4 kim cương), không kể thứ tự
function _stvRecipe(inv){ const c=[0,0,0,0,0]; for(const b of inv) c[b]++; const [Wd,St,Ir,Go,Di]=c;
  if(Wd===3) return {k:'stick'};
  if(Wd===2) return {k:'sword',tier:inv.find(x=>x>0)-1};
  if(Wd===1){ const [x,y]=inv.filter(v=>v>0).sort((a,b)=>a-b);
    if(x===y) return {k:'axe',tier:x-1};
    if(x===1) return {k:y===2?'flint':y===3?'bow':'pearl'};
    return {k:'shield'}; }
  if(St===3) return {k:'jockey'}; if(Ir===3) return {k:'golem'}; if(Go===3) return {k:'apple'}; if(Di===3) return {k:'armor'};
  if(Ir && Go && Di) return {k:'beacon'};
  if(St && Ir) return {k:St+Ir===3?'anvil':'flint'};
  if(Ir===2) return {k:'lava'};
  return {k:'throw',blocks:inv.slice()}; }
function _stvRecipeIcon(R){ switch(R.k){ case 'stick': return STV_ICON.I_STICK; case 'sword': return STV_ICON['I_'+STV_TIER[R.tier]+'_SWORD']; case 'axe': return STV_ICON['I_'+STV_TIER[R.tier]+'_AXE'];
  case 'flint': return STV_ICON.I_FLINT; case 'bow': return STV_ICON.I_BOW; case 'pearl': return STV_ICON.I_PEARL; case 'shield': return STV_ICON.I_SHIELD; case 'jockey': return WG_JOCKEY1_IMG;
  case 'golem': return STV_GOLEM.STAND; case 'apple': return STV_ICON.I_APPLE; case 'armor': return STV_ICON.I_CHEST; case 'beacon': return STV_ICON.I_BEACON; case 'anvil': return STV_ICON.I_ANVIL;
  case 'lava': return STV_ICON.I_LAVA; default: return STV_ICON['B_'+STV_BLK[Math.max(...R.blocks)]]; } }
// ⏱️ gọi trong _updateCore
function _stvTick(f){ const S=_stvS(f);
  if(f.dead){ _stvCancel(S); return; }
  if(!S.said){ S.said=true; playSample('stv_steve',0.95); }   // 🎬 "I… am Steve."
  if(S.atkCd>0) S.atkCd--; if(S.digCd>0) S.digCd--; if(S.chopCd>0) S.chopCd--; if(S.buffT>0) S.buffT--;
  if((f.stun||0)>0 || _hardCC(f)){ if(S.ph && S.ph!=='craft') _stvCancel(S); return; }
  if(S.ph){ S.t++; _stvPhase(f,S); return; }
  if(S.inv.length>=3){ S.ph='craft'; S.t=0; S.T=STV_CRAFT_T; S.res=_stvRecipe(S.inv.slice(0,3)); S.craftInv=S.inv.slice(0,3); return; }
  const [o,gap]=_stvNear(f);
  if(o) S.dir=Math.sign(o.x-f.x)||S.dir;
  if(S.ax>=0 && S.chopCd<=0 && o && gap<=f.size+STV_CHOP_RANGE){   // (anh 05/12) không lao vào: chỉ bổ khi địch đã sát bên
    S.ph='chop'; S.t=0; S.T=STV_CHOP_T; S.tgt=o; playSample('stv_swing',0.6,0.3); return; }
  if(S.digCd<=0){ S.ph='dig'; S.t=0; S.T=STV_DIG_T; return; }
  if(o && gap<=f.size+STV_MELEE && S.atkCd<=0){ const k=_stvKind(S); S.hitN++; S.crit=S.hitN%3===0; S.kind=k; S.ph='atk'; S.t=0; S.T=STV_SWING[k]+(S.crit?STV_CRIT_EXTRA:0); S.tgt=o;
    if(k!=='hand') playSample('stv_swing',0.4,0.25); } }
function _stvMul(S){ return S.buffT>0 ? STV_BEACON_MUL : 1; }
function _stvPhase(f,S){ const o=S.tgt, ok=o && !o.dead && o.hp>0;
  if(S.ph==='atk'){ const at=Math.round(S.T*0.6);
    if(S.t===at && ok && Math.hypot(o.x-f.x,o.y-f.y)-(o.size||20)<=f.size+60){
      const k=S.kind, base=k==='hand'?STV_DMG.hand:k==='stick'?STV_DMG.stick:k==='sword'?STV_DMG.sword[S.sw]:STV_DMG.axe[S.ax];
      _mwlHit(o,Math.round(base*(S.crit?STV_CRIT:1)*_stvMul(S)),f);
      if(fighters.includes(o) && !_hardCC(o)) o.vx+=S.dir*(S.crit?5:2.5);
      playSample(S.crit?'stv_crit':'stv_hit',S.crit?0.75:0.55,S.crit?0.5:0.3); addShake(S.crit?5:2,S.crit?8:4);
      if(S.crit) for(let i=0;i<9;i++) particles.push({x:o.x+(Math.random()-0.5)*(o.size||20),y:o.y-(o.size||20)*0.3+(Math.random()-0.5)*(o.size||20),vx:(Math.random()-0.5)*3,vy:-1-Math.random()*2.5,color:i%3?'#e8e8e8':'#9a9a9a',gravity:0.08,life:18+Math.random()*10,maxLife:28,size:2+Math.random()*2});
      if(k==='stick'){ S.stick--; if(S.stick<=0){ playSample('stv_break',0.8); spawnParticles(f.x+S.dir*f.size,f.y,'#6b4a2b',8); } } }
    if(S.t>=S.T){ S.atkCd=Math.round(STV_REST[S.kind]*(S.buffT>0?STV_BEACON_SPD:1)); _stvCancel(S); } return; }
  if(S.ph==='chop'){ const at=Math.round(S.T*0.6);
    if(S.t===at && ok && Math.hypot(o.x-f.x,o.y-f.y)-(o.size||20)<=f.size+45){
      _mwlHit(o,Math.round(STV_DMG.axe[S.ax]*STV_CHOP_MUL*_stvMul(S)),f); if(o.stun!==undefined) o.stun=Math.max(o.stun||0,STV_CHOP_STUN);
      if(fighters.includes(o) && !_hardCC(o)) o.vx+=S.dir*3;
      playSample('stv_anvil',0.75,0.45); playSample('stv_crit',0.5,0.4); addShake(7,10);
      stvFx.push({k:'chop',x:o.x,y:o.y,s:o.size||20,dir:S.dir,t:0,T:_stvT(0.3)}); }
    if(S.t>=S.T){ S.chopCd=STV_CHOP_CD; S.atkCd=Math.max(S.atkCd,_stvT(0.25)); _stvCancel(S); } return; }
  if(S.ph==='dig'){ const u=W/480, hx=f.x+S.dir*f.size*0.55, hy=f.y+f.size*0.95;
    if(S.t===1 || S.t===Math.round(S.T*0.5)) playSample('stv_dig',0.6,0.35);
    if(S.t%4===0) for(let i=0;i<2;i++) particles.push({x:hx+(Math.random()-0.5)*10*u,y:hy-4*u,vx:(Math.random()-0.5)*2.2,vy:-1.2-Math.random()*1.8,color:i?'#6d4c2f':'#8a6a3c',gravity:0.15,life:16,maxLife:16,size:2+Math.random()*2});
    if(S.t>=S.T){ const b=_stvBlockRoll(); _stvDigSpot(f,S,b); S.inv.push(b); S.digCd=STV_DIG_CD; _stvCancel(S);
      stvFx.push({k:'pick',b,f,x:hx,y:hy,t:0,T:_stvT(0.35)}); playSample('stv_pop',0.7,0.3);
      if(Math.random()<STV_DIG2){ const b2=_stvBlockRoll(); S.inv.push(b2); stvFx.push({k:'pick',b:b2,f,x:hx+S.dir*8*u,y:hy-6*u,t:0,T:_stvT(0.42)}); } } return; }   // 🎲 25%: rơi ra 2 khối
  if(S.ph==='craft'){ if(S.t>=S.T){ const R=S.res; S.inv=S.inv.slice(3); S.crafts++; playSample(S.crafts===1?'stv_craft':'stv_lvl',S.crafts===1?0.95:0.55,S.crafts===1?null:0.7); _stvCancel(S); _stvApply(f,S,R); } return; }
  if(S.ph==='use'){ const U=S.use; if(U && U.at.includes(S.t)){ const [e]=_stvNear(f); U.fn(f,S,e,U.at.indexOf(S.t)); } if(S.t>=S.T) _stvCancel(S); } }
// ⛏️ chỗ đào: chạm tường trái / phải / trên → khoét đúng đoạn viền đó (chỉ hình) · không thì lỗ đất trên sàn
function _stvDigSpot(f,S,b){ const u=W/480, N=GC_EDGE_N, m=8*u;
  let side=null, i=0;
  if(f.x-f.size<=m){ side='l'; i=Math.floor(f.y/H*N); } else if(f.x+f.size>=W-m){ side='r'; i=Math.floor(f.y/H*N); } else if(f.y-f.size<=m){ side='t'; i=Math.floor(f.x/W*N); }
  if(side){ _gcEdgeBreak(side,Math.max(0,Math.min(N-1,i)),f,true); playSample('stv_dig',0.8,0.35); return; }
  stvHoles.push({x:f.x+S.dir*f.size*0.55,y:f.y+f.size*0.95,s:f.size*0.5,b,t:0}); if(stvHoles.length>16) stvHoles.shift(); }
function _stvUse(f,S,img,T,at,fn){ S.ph='use'; S.t=0; S.T=T; S.use={img,at,fn}; }
// 🛠️ chế xong → áp tác dụng
function _stvApply(f,S,R){
  switch(R.k){
    case 'stick': if(S.sw<0 && S.ax<0) S.stick=3; break;
    case 'sword': S.sw=Math.max(S.sw,R.tier); playSample('stv_equip',0.6); break;
    case 'axe': S.ax=Math.max(S.ax,R.tier); S.chopCd=0; playSample('stv_equip',0.6); break;
    case 'shield': S.shield=Math.min(3,S.shield+1); playSample('stv_equip',0.7); playSample('stv_shield',0.5,0.3); break;
    case 'armor': S.armor=true; S.sw=3; playSample('stv_armor',0.95); playSample('stv_equip',0.6); addShake(4,8); break;
    case 'flint': playSample('stv_flint',0.95); _stvUse(f,S,'PUNCH_FLINT_AND_STEEL',_stvT(0.6),[_stvT(0.35)],(f,S,e)=>{ if(!e) return;
        e.burn=Math.max(e.burn||0,STV_FIRE_T); e._burnDmg=STV_FIRE_TICK; e._burnSrc=f; e._stvFireT=tick+STV_FIRE_T; playSample('stv_lava',0.4,0.5); }); break;
    case 'bow': _stvUse(f,S,'PUNCH_BOW',_stvT(0.8),[_stvT(0.2),_stvT(0.4),_stvT(0.6)],(f,S,e)=>{ if(e) _stvShoot(f,e,'arrow',STV_ARROW_DMG); playSample('stv_bow',0.6); }); break;
    case 'pearl': playSample('stv_pearl',0.95); _stvUse(f,S,'PUNCH_ENDER_PEARL',_stvT(0.5),[_stvT(0.3)],(f,S,e)=>{ if(e) _stvShoot(f,e,'pearl',0); }); break;
    case 'apple': playSample('stv_eat',0.8); _stvUse(f,S,'EAT_GOLD_APPLE',_stvT(0.7),[_stvT(0.6)],(f)=>{ const h=Math.min(STV_APPLE_HEAL,f.maxHp-f.hp); if(h>0){ f.hp+=h; _healFloat(f.x,f.y,f.size,h,f); } stvFx.push({k:'hearts',f,t:0,T:_stvT(0.8)}); }); break;
    case 'lava': _stvUse(f,S,'PUNCH_LAVA_BUCKET',_stvT(0.5),[_stvT(0.3)],(f,S,e)=>{ if(!e) return; stvPools.push({x:e.x,y:e.y+(e.size||20)*0.5,r:(e.size||20)*1.3,t:0,T:STV_LAVA_T,f,team:f.team,cd:new Map()}); playSample('stv_lava',0.8,0.9); }); break;
    case 'throw': { const bl=R.blocks.slice().sort((a,b)=>a-b); _stvUse(f,S,'PUNCH',_stvT(0.75),[_stvT(0.15),_stvT(0.35),_stvT(0.55)],(f,S,e,i)=>{ if(e) _stvShoot(f,e,'blk',STV_THROW[bl[i]],bl[i]); playSample('stv_swing',0.4,0.25); }); break; }
    case 'anvil': { const [e]=_stvNear(f); if(e) stvFx.push({k:'anvil',o:e,f,t:0,T:_stvT(0.4)}); break; }
    case 'beacon': stvBeacons.push({x:f.x,y:f.y+f.size*0.95,f,t:0,T:STV_BEACON_T}); S.buffT=STV_BEACON_T; playSample('stv_orb',0.8); break;
    case 'golem': { const g=dogeKnights.find(k=>k.stvKind==='golem' && k.owner===f && !k.dead && k.hp>0); if(g) g.hp=g.maxHp; else _stvSpawn(f,'golem'); playSample('stv_anvil',0.7,0.45); addShake(5,8); break; }
    case 'jockey': { const n=dogeKnights.filter(k=>k.stvKind==='jockey' && k.owner===f && !k.dead && k.hp>0); if(n.length>=2) n.forEach(k=>k.hp=k.maxHp); else _stvSpawn(f,'jockey'); playSample('stv_jockey',0.95); break; }
  } }
// 🐔🗿 quân triệu hồi CÓ MÁU: dùng chung cơ chế Doge Knight (đi lại / va chạm / ăn dame / dính hiệu ứng), _stvMinionHit lo đòn đánh
function _stvSpawn(f,kind){ const G=kind==='golem', [e]=_stvNear(f), a=e?Math.atan2(e.y-f.y,e.x-f.x):0, sz=G?46:30;
  const x=Math.max(sz,Math.min(W-sz,f.x+Math.cos(a)*f.size*1.7)), y=Math.max(sz,Math.min(H-sz,f.y+Math.sin(a)*f.size*1.7));
  dogeKnights.push({ id:'stv_'+kind+'_'+tick+'_'+Math.floor(Math.random()*99999), team:f.team, owner:f, stvKind:kind, dmg:G?STV_GOLEM_DMG:STV_JOCKEY_DMG, spdMul:G?0.75:2.0,
    x, y, hp:G?STV_GOLEM_HP:STV_JOCKEY_HP, maxHp:G?STV_GOLEM_HP:STV_JOCKEY_HP, size:sz, vx:0, vy:0, cooldown:_stvT(0.5), flash:0, dead:false, animTick:0, tossCd:_stvT(1.5), toss:0,
    _lastAngle:a, _atkTimer:0, burn:0, _maxwellSlowTimer:0, _droolSlowTimer:0, stun:0, _slammed:false, _spawnT:20, type:'dogeknight', hpBarDy:G?sz*1.4:0,
    takeDamage(dmg,attacker,isHuh,isBurn,dotIcon,hitFx){ _summonTakeDamage(this, dmg, attacker, isHuh, isBurn, dotIcon, hitFx); } });
  spawnParticles(x,y,G?'#d8d8d8':'#ffffff',12,false,true); }
function _stvMinionHit(k,e){ const src=k.owner||k;
  if(k.stvKind==='golem'){
    if(k.tossCd<=0){ k.tossCd=STV_TOSS_CD; k.toss=_stvT(0.5); _stvFlyUp(e,src,'toss',STV_TOSS_DMG,Math.sign(e.x-k.x)||1); playSample('stv_anvil',0.6,0.4); addShake(6,9); }
    else { _mwlHit(e,k.dmg,src); playSample('stv_hit',0.5,0.3); addShake(3,5); }
    k.cooldown=STV_GOLEM_CD; k._atkTimer=18; return; }
  _mwlHit(e,k.dmg,src); playSample('wg_jockey_hit',0.6);
  if(fighters.includes(e) && !_hardCC(e)){ const d=Math.hypot(e.x-k.x,e.y-k.y)||1; e.vx+=(e.x-k.x)/d*STV_JOCKEY_KB; e.vy+=(e.y-k.y)/d*STV_JOCKEY_KB; }
  k.cooldown=STV_JOCKEY_CD; k._atkTimer=10; }
// 🌌 bay lên trời rồi rơi xuống NẰM NGANG 1s (Ngọc Ender: dịch chuyển lên cao · Golem: tung lên)
function _stvFlyUp(o,src,kind,dmg,dir){ if(!o || o.dead || o.hp<=0) return;
  if(!fighters.includes(o) || _bmChan(o)){ _mwlHit(o,dmg,src); return; }
  o._stvFly={t0:tick,T:STV_FLY_T,k:kind,H:(o.size||45)*(kind==='pearl'?7:4.5),src,dmg,dir:dir||1};
  o.vx=0; o.vy=0; if(o.stun!==undefined) o.stun=Math.max(o.stun||0,STV_FLY_T+STV_LIE_T);
  if(kind==='pearl'){ playSample('stv_tp',0.8); for(let i=0;i<14;i++) particles.push({x:o.x+(Math.random()-0.5)*o.size*1.4,y:o.y+(Math.random()-0.5)*o.size*1.6,vx:(Math.random()-0.5)*1.5,vy:-0.5-Math.random()*1.5,color:i%2?'#cc00fa':'#e0a0ff',gravity:-0.02,life:22+Math.random()*12,maxLife:34,size:2+Math.random()*2.5}); } }
function _stvFlyOff(o){ const F=o._stvFly; if(!F) return null; const q=Math.min(1,(tick-F.t0)/F.T);
  return F.k==='pearl' ? [-F.H*(1-q*q), 0] : [-F.H*4*q*(1-q), F.dir*q*Math.PI*2]; }
function _stvShoot(f,e,k,dmg,b){ const u=W/480, a=Math.atan2(e.y-f.y,e.x-f.x), sp=(k==='arrow'?11:k==='pearl'?8:7.5)*u;
  stvShots.push({k,b,x:f.x+Math.cos(a)*f.size*0.8,y:f.y-f.size*0.2+Math.sin(a)*f.size*0.8,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,team:f.team,f,dmg,tgt:e,t:0,T:_stvT(1.6),r:k==='arrow'?6*u:8*u}); }
// 🛡️ giáp + khiên giảm dame (gọi trong takeDamage) · trúng đòn: khiên kêu "cộp", không khiên thì "oof"
function _stvDef(f,dmg,dot){ const S=f._stv; if(!S) return dmg; let m=1; if(S.shield) m*=1-STV_SHIELD[S.shield]; if(S.armor) m*=1-STV_ARMOR;
  if(!dot){ if(S.shield){ if(tick-(S.shT??-99)>_stvT(0.5)){ S.shT=tick; playSample('stv_shield',0.4,0.3); } } else if(tick-(S.ouchT??-99)>_stvT(0.8)){ S.ouchT=tick; playSample('stv_oof',0.6); } }
  return dmg*m; }
// 🌍 thế giới: bay lên rơi xuống · đạn · dung nham · đe rơi · đèn hiệu · hạt
function _stvWorldTick(){
  for(const o of fighters){ const F=o._stvFly; if(!F) continue; if(o.dead){ o._stvFly=null; continue; }
    if(tick-F.t0>=F.T){ o._stvFly=null; _mwlHit(o,F.dmg,F.src); _pdSprawl(o,STV_LIE_T,F.dir); addShake(7,10); playSample('stv_oof',0.9); spawnParticles(o.x,o.y+(o.size||20)*0.6,'#bdb7a8',10); } }
  for(const k of dogeKnights){ if(!k.stvKind) continue; if(k.tossCd>0) k.tossCd--; if(k.toss>0) k.toss--; }
  for(let i=stvShots.length-1;i>=0;i--){ const p=stvShots[i]; p.t++;
    if(p.k==='pearl' && p.tgt && !p.tgt.dead){ const a=Math.atan2(p.tgt.y-p.y,p.tgt.x-p.x), sp=Math.hypot(p.vx,p.vy); p.vx+=(Math.cos(a)*sp-p.vx)*0.15; p.vy+=(Math.sin(a)*sp-p.vy)*0.15; }
    p.x+=p.vx; p.y+=p.vy; let hit=null;
    for(const o of _mwlFoes(p.team)){ if(Math.hypot(o.x-p.x,o.y-p.y)<=(o.size||20)+p.r){ hit=o; break; } }
    if(hit){ stvShots.splice(i,1);
      if(p.k==='pearl') _stvFlyUp(hit,p.f,'pearl',STV_PEARL_DMG,Math.sign(p.vx)||1);
      else { _mwlHit(hit,Math.round(p.dmg*(p.f && p.f._stv ? _stvMul(p.f._stv) : 1)),p.f); playSample(p.k==='arrow'?'stv_hit':'stv_dig',0.5,0.3); spawnParticles(hit.x,hit.y,p.k==='arrow'?'#e8e8e8':STV_BLK_COL[p.b||0],6); }
      continue; }
    if(p.t>=p.T || p.x<-40 || p.x>W+40 || p.y<-40 || p.y>H+40) stvShots.splice(i,1); }
  for(let i=stvPools.length-1;i>=0;i--){ const P=stvPools[i]; if(++P.t>=P.T){ stvPools.splice(i,1); continue; }
    for(const o of _mwlFoes(P.team)){ if(Math.abs(o.x-P.x)>P.r || Math.abs(o.y+(o.size||20)*0.5-P.y)>P.r) continue; const key=o, last=P.cd.get(key)??-999;
      if(tick-last>=_stvT(0.5)){ P.cd.set(key,tick); _mwlHit(o,STV_LAVA_DMG,P.f); if(o.burn!==undefined || fighters.includes(o)){ o.burn=Math.max(o.burn||0,_stvT(1)); o._burnDmg=STV_FIRE_TICK; o._burnSrc=P.f; o._stvFireT=tick+_stvT(1); } } } }
  for(let i=stvFx.length-1;i>=0;i--){ const F=stvFx[i];
    if(F.k==='anvil' && F.t+1===F.T){ const o=F.o; if(o && !o.dead && o.hp>0){ _mwlHit(o,Math.round(STV_ANVIL_DMG*(F.f && F.f._stv ? _stvMul(F.f._stv) : 1)),F.f); if(o.stun!==undefined) o.stun=Math.max(o.stun||0,STV_ANVIL_STUN); addShake(9,12); playSample('stv_anvil',1.0,0.5); spawnParticles(o.x,o.y,'#5a5a5a',12); } }
    if(++F.t>=F.T) stvFx.splice(i,1); }
  for(let i=stvBeacons.length-1;i>=0;i--){ if(++stvBeacons[i].t>=stvBeacons[i].T) stvBeacons.splice(i,1); }
  for(const h of stvHoles) h.t++; if(stvHoles.length) stvHoles=stvHoles.filter(h=>h.t<STV_HOLE_T); }
// 🧍 chọn khung theo trạng thái
function _stvPoseName(f,S){ const it=_stvItem(S), w=it?'_'+it:'';
  if(S.ph==='dig') return (Math.floor(S.t/_stvT(0.12))%2)?'DIG2':'DIG';
  if(S.ph==='use') return S.use ? S.use.img : 'PUNCH';
  if(S.ph==='atk' || S.ph==='chop'){ const k=S.t/S.T;
    if((S.crit || S.ph==='chop') && k<0.55) return 'JUMP'+w;
    if(!it) return k<0.75 ? 'PUNCH' : 'IDLE';
    return (k<0.3 ? 'JUMP' : 'SLASH')+w; }
  if(Math.hypot(f.vx||0,f.vy||0)>0.4 && S.ph!=='craft'){ const q=Math.floor(tick/_stvT(0.14))%4; return (q===0?'WALK1':q===2?'WALK2':'IDLE')+w; }
  return 'IDLE'+w; }
function _stvPick(f){ const S=f._stv||_stvS(f), n=_stvPoseName(f,S); let im=S.armor?STV_FR['A_'+n]:null;
  if(!im || !im._crop) im=STV_FR[n]; if(!im || !im._crop) im=STV_FR.IDLE; return im && im._crop ? im : null; }
function _stvShieldUnder(f,img,dw,dh){ const S=f._stv; if(!S || !S.shield || !img || !img._sh || !img._sh._crop) return; ctx.drawImage(img._sh,-dw/2,-dh/2,dw,dh); }
// 🦘 động tác thân [sx,sy,ox,oy,rot] — gồm bù tâm khung (thân lệch trong khung chung)
function _stvPose(f){ const s=f.size, fl=f._lastFacingLeft?-1:1, S=f._stv; let oy=-s*STV_OY;
  if(S && ((S.ph==='atk' && S.crit) || S.ph==='chop')){ const k=S.t/S.T; if(k<0.6) oy-=s*0.45*Math.sin(k/0.6*Math.PI); }
  return [1,1,fl*s*STV_OX,oy,0]; }
// ── VẼ ──
function _stvPix(im,x,y,w,h){ if(!im || !im.complete || !im.naturalWidth) return; const p=ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled=false; ctx.drawImage(im,x,y,w,h); ctx.imageSmoothingEnabled=p; }
function _stvStrip(im,n,fr,x,y,w,h){ if(!im || !im.complete || !im.naturalWidth) return; const fh=im.naturalHeight/n, p=ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled=false; ctx.drawImage(im,0,(fr%n)*fh,im.naturalWidth,fh,x,y,w,h); ctx.imageSmoothingEnabled=p; }
// dưới meme: lỗ đào trên sàn · vũng dung nham · chân đèn hiệu
function _stvDrawUnder(){ if(!stvHoles.length && !stvPools.length && !stvBeacons.length) return; const u=W/480;
  for(const h of stvHoles){ const a=Math.max(0,Math.min(1,h.t/4,(STV_HOLE_T-h.t)/_stvT(0.25))); ctx.save(); ctx.globalAlpha=a; _stvPix(STV_ICON.I_DIRT,h.x-h.s,h.y-h.s*0.6,h.s*2,h.s*1.2); ctx.fillStyle='rgba(0,0,0,0.35)'; ctx.fillRect(h.x-h.s*0.6,h.y-h.s*0.3,h.s*1.2,h.s*0.6); ctx.restore(); }
  for(const P of stvPools){ const a=Math.min(1,P.t/6,(P.T-P.t)/12), t=STV_ICON.FX_LAVA, n=20, fr=Math.floor(tick/5), c=P.r*0.85; ctx.save(); ctx.globalAlpha=a;
    ctx.beginPath(); ctx.ellipse(P.x,P.y,c,c*0.42,0,0,Math.PI*2); ctx.fillStyle='#5a1a05'; ctx.fill(); ctx.beginPath(); ctx.ellipse(P.x,P.y,c*0.93,c*0.37,0,0,Math.PI*2); ctx.clip();
    for(let ix=-1;ix<1;ix++) _stvStrip(t,n,fr+ix*3,P.x+ix*c,P.y-c*0.5,c,c); ctx.restore(); }
  for(const B of stvBeacons){ const s=14*u; _stvPix(STV_ICON.I_BEACON,B.x-s/2,B.y-s,s,s); } }
// trên meme: đèn hiệu · khiên/ô đồ dưới chân · bàn chế tạo · khối bay về · đạn · đe rơi · lửa · nhát bổ · tim vàng
function _stvDrawOver(){ const u=W/480;
  for(const B of stvBeacons){ const a=Math.min(1,B.t/8,(B.T-B.t)/15), w=(9+2*Math.sin(tick*0.3))*u; ctx.save(); ctx.globalAlpha=0.75*a; ctx.globalCompositeOperation='lighter';
    const bm=STV_ICON.FX_BEAM; if(bm.complete && bm.naturalWidth){ const p=ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled=false; const off=(tick*2)%bm.naturalHeight; ctx.drawImage(bm,0,off*0,bm.naturalWidth,bm.naturalHeight,B.x-w/2,-H,w,B.y-14*u+H); ctx.imageSmoothingEnabled=p; }
    ctx.fillStyle='rgba(170,240,255,0.35)'; ctx.fillRect(B.x-w*0.9,-H,w*1.8,B.y-14*u+H); ctx.restore(); }
  for(const f of fighters){ if(f.type!=='steve' || f.dead || !f._stv) continue; const S=f._stv, sl=11*u, g=2*u, items=S.inv.map(b=>STV_ICON['B_'+STV_BLK[b]]);
    while(items.length<3) items.push(null); if(S.shield) items.push(STV_ICON.I_SHIELD);
    const n=items.length, x0=f.x-(n*sl+(n-1)*g)/2, y0=_footY(f)+2*u;
    items.forEach((im,i)=>{ const x=x0+i*(sl+g); ctx.fillStyle='#373737'; ctx.fillRect(x-1.2*u,y0-1.2*u,sl+2.4*u,sl+2.4*u); ctx.fillStyle='#8b8b8b'; ctx.fillRect(x,y0,sl,sl);
      if(im) _stvPix(im,x+1*u,y0+1*u,sl-2*u,sl-2*u); if(im===STV_ICON.I_SHIELD && S.shield>1){ ctx.fillStyle='#fff'; ctx.font=`bold ${Math.round(7*u)}px Montserrat, sans-serif`; ctx.textAlign='right'; ctx.textBaseline='bottom'; ctx.fillText(String(S.shield),x+sl,y0+sl+1*u); } });
    if(S.ph==='craft' && S.res){ const k=Math.min(1,S.t/4), cs=12*u, pw=cs*5.2, ph=cs*1.6, dir=S.dir||1; let px=f.x+dir*(f.size*1.2+pw/2); px=Math.max(pw/2+2,Math.min(W-pw/2-2,px)); const py=f.y-f.size*0.5;
      ctx.save(); ctx.globalAlpha=k; ctx.translate(px,py); ctx.scale(0.8+0.2*k,0.8+0.2*k);
      ctx.fillStyle='#c6c6c6'; ctx.fillRect(-pw/2,-ph/2,pw,ph); ctx.strokeStyle='#373737'; ctx.lineWidth=1.5*u; ctx.strokeRect(-pw/2,-ph/2,pw,ph);
      (S.craftInv||[]).forEach((b,i)=>{ const x=-pw/2+cs*0.3+i*cs*1.05; ctx.fillStyle='#8b8b8b'; ctx.fillRect(x,-cs/2,cs,cs); _stvPix(STV_ICON['B_'+STV_BLK[b]],x+1*u,-cs/2+1*u,cs-2*u,cs-2*u); });
      ctx.fillStyle='#8b8b8b'; ctx.beginPath(); const ax=-pw/2+cs*3.45; ctx.moveTo(ax,-cs*0.25); ctx.lineTo(ax+cs*0.4,0); ctx.lineTo(ax,cs*0.25); ctx.fill();
      const rx=pw/2-cs*1.25; ctx.fillStyle='#8b8b8b'; ctx.fillRect(rx,-cs*0.6,cs*1.2,cs*1.2); if(S.t>S.T*0.45){ const im=_stvRecipeIcon(S.res); if(im && im.complete && im.naturalWidth){ const r=im.naturalWidth/im.naturalHeight, h=cs*1.1, w=Math.min(cs*1.1,h*r); _stvPix(im,rx+cs*0.6-w/2,-h/2,w,w/r); } }
      ctx.restore(); } }
  for(const F of stvFx){ const q=F.t/F.T;
    if(F.k==='pick'){ const f=F.f, e=q*q, x=F.x+(f.x-F.x)*e, y=F.y+(f.y-F.y)*e-Math.sin(q*Math.PI)*14*u, s=9*u*(1-0.3*q); _stvPix(STV_ICON['B_'+STV_BLK[F.b]],x-s/2,y-s/2,s,s); }
    else if(F.k==='anvil'){ const o=F.o; if(!o) continue; const s=(o.size||20)*1.3, y=(o.y-(o.size||20)*0.6)-(1-q*q)*(o.y+H*0.2); _stvPix(STV_ICON.I_ANVIL,o.x-s/2,y-s,s,s); }
    else if(F.k==='chop'){ ctx.save(); ctx.globalAlpha=1-q; ctx.strokeStyle='#ffffff'; ctx.lineWidth=(6*(1-q)+1)*u; ctx.beginPath(); const r=F.s*1.1; ctx.arc(F.x-F.dir*F.s*0.2,F.y-F.s*0.6,r,F.dir>0?-2.2:-0.95,F.dir>0?0.4:1.75+Math.PI*0); ctx.stroke(); ctx.restore(); }
    else if(F.k==='hearts'){ const f=F.f; for(let i=0;i<4;i++){ const a=i/4*Math.PI*2+tick*0.08, x=f.x+Math.cos(a)*f.size*0.8, y=f.y-f.size*0.3-q*f.size*0.8+Math.sin(a)*f.size*0.3; ctx.save(); ctx.globalAlpha=1-q; ctx.fillStyle='#fcd62f'; ctx.font=`${Math.round(10*u)}px sans-serif`; ctx.textAlign='center'; ctx.fillText('♥',x,y); ctx.restore(); } } }
  for(const p of stvShots){ const s=(p.k==='arrow'?14:p.k==='pearl'?9:10)*u, a=Math.atan2(p.vy,p.vx); ctx.save(); ctx.translate(p.x,p.y-(p.k==='blk'?Math.sin(Math.min(1,p.t/30)*Math.PI)*10*u:0));
    if(p.k==='arrow') ctx.rotate(a+Math.PI*0.75); else if(p.k==='blk') ctx.rotate(p.t*0.25);
    _stvPix(p.k==='arrow'?STV_ICON.I_ARROW:p.k==='pearl'?STV_ICON.I_PEARL:STV_ICON['B_'+STV_BLK[p.b||0]],-s/2,-s/2,s,s); ctx.restore(); }
  for(const o of fighters){ if(o.dead || !(o.burn>0) || !((o._stvFireT||0)>tick)) continue; const s=(o.size||20)*1.15, fo=_stvFlyOff(o), oy=fo?fo[0]:0; ctx.save(); ctx.globalAlpha=0.72; _stvStrip(STV_ICON.FX_FIRE,32,Math.floor(tick/3),o.x-s/2,o.y+(o.size||20)*1.0-s+oy,s,s); ctx.restore(); } }
// 🗿🐔 Iron Golem · Chicken Jockey (gọi trong vòng vẽ Doge Knight; trả true = đã tự vẽ)
const STV_GOLEM_K=3.35, STV_GOLEM_CX=0.40;
function _stvDrawMinion(k){
  if(k.stvKind==='golem'){ const mv=Math.hypot(k.vx,k.vy)>0.4, q=Math.floor(k.animTick/_stvT(0.18))%2;
    const im=k.toss>0?STV_GOLEM.TOSS:k._atkTimer>0?STV_GOLEM.GRAB:mv?(q?STV_GOLEM.WALK2:STV_GOLEM.WALK1):STV_GOLEM.STAND; const ok=im && im._crop?im:STV_GOLEM.STAND;
    if(!ok || !ok._crop) return false; const dh=k.size*STV_GOLEM_K, dw=dh*ok.naturalWidth/ok.naturalHeight, fr=k._facingRight!==false;
    ctx.save(); ctx.translate(k.x,k.y+k.size-dh/2); if((k._spawnT||0)>0){ const z=Math.max(0.1,1-k._spawnT/20); ctx.scale(z,z); } if(!fr) ctx.scale(-1,1);
    ctx.drawImage(ok,-dw/2+(0.5-STV_GOLEM_CX)*dw,-dh/2,dw,dh); ctx.restore(); return true; }
  if(k.stvKind==='jockey'){ const im=WG_JOCKEY_IMGS[Math.floor(k.animTick/5)%5]; if(!im || !im.complete || !im.naturalWidth) return false;
    const asp=im.naturalWidth/im.naturalHeight, d=k.size*2.3, dh=asp>=1?d/asp:d, dw=asp>=1?d:d*asp; ctx.save(); ctx.translate(k.x,k.y); if(!(k._facingRight!==false)) ctx.scale(-1,1); ctx.drawImage(im,-dw/2,-dh/2,dw,dh); ctx.restore(); return true; }
  return false; }
const _gkH=a=>{ const s=Math.sin(a*91.7+17.3)*43758.5453; return s-Math.floor(s); };
function _gkS(f){ return f._gk||(f._gk={form:'cat', hurt:0, hurtFrom:null, cd:Math.round(1.2*GK_TPS), ph:null, t:0, grow:0, base:f.size}); }
function _gkGiga(f){ return !!(f && f._gk && f._gk.form==='giga'); }
function _gkBusy(f){ return !!(f && f._gk && f._gk.ph); }
function _gkFoes(team){ const out=[]; for(const o of fighters) if(o.team!==team && !o.dead && o.hp>0 && !_sdGone(o)) out.push(o); for(const u of _summonFoes(team)) out.push(u); return out; }
function _gkHit(o,d,src){ if(!o || o.dead || o.hp<=0) return; if(fighters.includes(o)) o.takeDamage(d,src); else _summonTakeDamage(o,d,src); }
// 📥 gọi trong takeDamage sau khi trừ máu: real = máu thật vừa mất
function _gkOnHurt(f,real,attacker,dot){ const G=_gkS(f); if(f.dead || G.form!=='cat' || dot || !(real>0)) return; G.hurt+=real; if(attacker && attacker.x!=null) G.hurtFrom=attacker; }
// ⏱️ gọi trong _updateCore
function _gkTick(f){ const G=_gkS(f); if(f.dead) return;
  if(G.lunge>0) G.lunge--; if(G.waveT>0) G.waveT--; if(G.back>0) G.back--;
  if(G.form==='cat'){
    if(G.hurt>0){ const d=Math.round(G.hurt*GK_WAVE_K); G.hurt=0; if(d>=1) _gkWave(f,d, f.hp>0 && f.hp<=f.maxHp*GK_GIGA_AT); }   // đòn làm nó hoá → sóng vẫn đánh nhưng KHÔNG meow (để tiếng meow dài lúc hoá đứng một mình)
    if(f.hp>0 && f.hp<=f.maxHp*GK_GIGA_AT) _gkTransform(f);
    return; }
  if(G.grow>0){ G.grow--; const k=1-G.grow/GK_GROW_T, e=1-Math.pow(1-k,3); f.size=G.base*(1+GK_GIGA_K*e); if(G.grow===0) _gkThemeStart(); }   // to dần gấp đôi · to xong hẳn → nhạc Gigachad (Can You Feel My Heart) vang lên
  if(G.cdG==null){ G.cdG=G.cd||0; G.cdS=G.cd||0; }
  if(G.cdG>0) G.cdG--; if(G.cdS>0) G.cdS--;   // (anh 29/11) bê quật + ném sàn là 2 CHIÊU RIÊNG → mỗi chiêu 1 đồng hồ hồi chiêu
  if(G.ph){ _gkPhase(f,G); return; }   // (grab → slam = suplex)
  if((f.stun||0)>0) return;
  // địch SÁT bên + bê quật sẵn → tóm suplex · không thì ném sàn sẵn → nhổ sàn ném
  let near=null, nd=1e9; for(const o of fighters){ if(o.team===f.team || o.dead || o.hp<=0 || _sdGone(o) || o._gkHeld || o._gkStuck) continue; const d=Math.hypot(o.x-f.x,o.y-f.y)-f.size-o.size; if(d<nd){ nd=d; near=o; } }
  const _slabFly=gkSlabs.some(S=>S.f===f);   // (anh 29/11) đang dùng chiêu ném đá (đá còn bay) → KHÔNG được bê địch
  if(G.cdG<=0 && !_slabFly && near && nd<=GK_GRAB_RANGE) _gkGrabStart(f,G,near);
  else if(G.cdS<=0 && !(near && nd<=GK_GRAB_RANGE+f.size*0.6)){ const t=_findClosestEnemy(f.team,f.x,f.y); if(t) _gkSlabStart(f,G,t); }   // (anh 29/11) địch đứng sát → KHÔNG nhổ sàn (trông như bê luôn địch lên)
}
// 🎵 (anh 01/12) nhạc Gigachad sau khi hoá: GIỮ NGUYÊN cao độ (không biến điệu → không bị trầm), phát 1 LẦN bản dài 15.1s (KHÔNG lặp — bản lặp clip 5.2s
//    làm âm cuối video trầm + kéo dài), hết bài tự thôi, trận dừng hẳn trước thì tắt theo (stopAllBattleMusic)
let _gkThemeSfx=null;
function _gkThemeStart(){ const b=AUDIO_SAMPLES.gk_theme; if(!b) return; const v=(typeof _rfSndVol==='function')?_rfSndVol('gk_theme',0.9):0.9; if(v<=0) return;
  Math.random();   // playSample cũ rút 1 số cho biến điệu → vẫn rút để seed đã lọc giữ nguyên trận
  if(_gkThemeSfx){ try{ _gkThemeSfx.pause(); }catch(e){} }
  try{ const a=b.cloneNode(); a.loop=false; a.volume=Math.min(1,v); a.playbackRate=1; _mixRoute(a); a.play().catch(()=>{}); _gkThemeSfx=a; }catch(e){} }
// 🔊 (anh 29/11) sau khi hoá chỉ THỈNH THOẢNG meow: cách lần kêu trước ≥6s (2 chiêu riêng hồi chiêu → trước kia kêu dồn dập)
const GK_MEOW_GAP=Math.round(6*GK_TPS);
function _gkMeowBig(f){ const G=f._gk; if(G && G.lastMeow!=null && tick-G.lastMeow<GK_MEOW_GAP) return; if(G) G.lastMeow=tick;
  if(AUDIO_SAMPLES.gk_meow_big && !(typeof _rfSndVol==='function' && _rfSndVol('gk_meow_big',1.0)<=0)) Math.random();   // 🔇 (anh 01/12) sau khi hoá KHÔNG còn tiếng meow nào (chỉ giữ meow sóng âm đầu trận + meow lúc thắng) — vẫn rút 1 số ngẫu nhiên như playSample cũ để seed đã lọc giữ nguyên trận
  addShake(5,10); }
// 🔊 sóng âm dạng mèo
function _gkWave(f,d,quiet){ if(!quiet) playSample('gk_meow',0.85); addShake(4,8); f._gk.waveT=12;
  gkFx.push({k:'wave',x:f.x,y:f.y,f,t:0,T:Math.round(0.55*GK_TPS),d});
  for(const o of _gkFoes(f.team)){ const dx=o.x-f.x, dy=o.y-f.y, dist=Math.hypot(dx,dy)||1; if(dist>GK_WAVE_R+(o.size||20)) continue;
    const k=GK_WAVE_KB[0]+(GK_WAVE_KB[1]-GK_WAVE_KB[0])*Math.min(1,dist/GK_WAVE_R); o.vx=dx/dist*k; o.vy=dy/dist*k; _gkHit(o,d,f); }
  floatTexts.push({x:f.x,y:f.y-f.size-26,text:'MEOW',color:'#e8ddd0',life:34,big:true});
}
// 💪 hoá Gigachad
function _gkTransform(f){ const G=f._gk; G.form='giga'; G.base=f.size; G.grow=GK_GROW_T; G.cdG=G.cdS=Math.round(1.0*GK_TPS); G.ph=null;
  const h=Math.round(f.maxHp*GK_HEAL); f.hp=Math.min(f.maxHp,f.hp+h); _healFloat(f.x,f.y,f.size,h,f);
  G.lastMeow=tick+Math.round(2.6*GK_TPS)-GK_MEOW_GAP+Math.round(3*GK_TPS);   // tiếng meow dài vang ~2.6s → chiêu đầu sau hoá KHÔNG chồng meow
  if(AUDIO_SAMPLES.gk_meow_long && !(typeof _rfSndVol==='function' && _rfSndVol('gk_meow_long',1.0)<=0)) Math.random();   // 🔇 (anh 30/11) lúc hoá KHÔNG kêu nữa — vẫn rút 1 số ngẫu nhiên như playSample cũ để seed đã lọc giữ nguyên trận
  addShake(12,26);   // f.flash=Math.max(f.flash||0,14); gkFx.push({k:'roar',f,t:0,T:Math.round(2.6*GK_TPS)});   // 😼 MEOWWWW trầm DÀI (anh 26/11)
  gkFx.push({k:'giga',f,t:0,T:Math.round(1.0*GK_TPS)});
  floatTexts.push({x:f.x,y:f.y-f.size*2-30,text:'GIGACAT',color:'#f3e9dc',life:80,huge:true});
}
// 🤜 tóm địch → nhấc qua đầu → ném vào tường đối diện
function _gkGrabStart(f,G,e){
  if(_bmChan(e)){ e.takeDamage(GK_GRAB_DMG,f); playSample('hit_heavy',0.7,0.4); addShake(8,10); G.ph=null; G.cdG=GK_CD; G.cdS=Math.max(G.cdS,GK_SLAB_AFTER_GRAB); return; }   // 🥊 Boxing Cat miễn khống chế: không nhấc được, ăn thẳng dame
  G.ph='grab'; G.t=0; G.tgt=e; G.dir=Math.sign(e.x-f.x)||1; e._gkHeld=f; e.vx=0; e.vy=0; _gkMeowBig(f); }
// 🪨 nhổ sàn: chọn chỗ ngay trước mặt (phía địch), khoét hố lõi, nhấc mảnh sàn
function _gkSlabStart(f,G,t){ G.ph='crouch'; G.t=0; G.tgt=t; G.dir=Math.sign(t.x-f.x)||1; _gkMeowBig(f);
  const a=Math.atan2(t.y-f.y,t.x-f.x), dd=f.size*0.9, sz=Math.max(26,f.size*0.55);
  G.px=Math.max(sz,Math.min(W-sz,f.x+Math.cos(a)*dd)); G.py=Math.max(sz,Math.min(H-sz,f.y+f.size*0.55+Math.sin(a)*dd*0.5));
  for(const o of fighters){ if(o.team===f.team || o.dead) continue; if(Math.hypot(o.x-G.px,o.y+o.size*0.5-G.py)<o.size+sz){ G.px=Math.max(sz,Math.min(W-sz,f.x-Math.cos(a)*dd)); G.py=Math.max(sz,Math.min(H-sz,f.y+f.size*0.55-Math.sin(a)*dd*0.5)); break; } }   // chỗ nhổ dính chân địch → nhổ phía sau lưng
  G.psz=sz; G.seed=(tick*7+gkPits.length*13)%997; }
function _gkPhase(f,G){ G.t++; f.vx*=0.5; f.vy*=0.5;
  if(G.ph==='grab'){ const e=G.tgt;
    if(!e || e.dead){ G.ph=null; G.cdG=GK_CD; G.cdS=Math.max(G.cdS,GK_SLAB_AFTER_GRAB); return; }
    e.stun=Math.max(e.stun||0,3); e.vx=0; e.vy=0;   // bị nhấc lên: đứng trơ (vị trí ghim ở _gkWorldTick)
    if(G.t>=GK_RIP_T+GK_HOLD_T){ G.ph='slam'; G.t=0; G.sx0=e.x; G.sy0=e.y;   // ĐỔ NGƯỜI RA SAU: địch vẽ vòng cung qua đầu cắm xuống sàn SAU LưNG
      const b=-(G.dir||1); G.sx1=Math.max(e.size,Math.min(W-e.size,f.x+b*(f.size*0.9+e.size))); G.sy1=Math.max(e.size,Math.min(H-e.size,f.y+f.size*0.35)); playSample('punch1',0.5); }
    return; }
  if(G.ph==='slam'){ const e=G.tgt;
    if(!e || e.dead){ G.ph=null; G.cdG=GK_CD; G.cdS=Math.max(G.cdS,GK_SLAB_AFTER_GRAB); G.back=18; return; }
    e.stun=Math.max(e.stun||0,3); e.vx=0; e.vy=0;
    if(G.t>=GK_SLAM_T){ e._gkHeld=null; e.x=G.sx1; e.y=G.sy1;   // 💥 CẮM XUỐNG SÀN
      e.takeDamage(GK_GRAB_DMG,f); e.stun=Math.max(e.stun||0,GK_STUCK_T);   // bị nện xuống sàn: choáng suốt lúc cắm đầu
      playSample('hit_heavy',0.7,0.4); playSample('se_rock_break',0.6,0.4); playSample('gk_bell',0.75,1.4); addShake(16,20);   // 🔔 ding ding ding kiểu WWE
      { const sd=(tick*3)%997; e._gkStuck={x:G.sx1,y:G.sy1,dir:G.dir||1,out:-1,seed:sd,ly:G.sy1+e.size/3};   // (anh 29/11) CẮM NGƯỢC ĐẦU: 1/3 thân phía đầu lún xuống sàn, hết choáng mới bật lên
        gkPits.push({x:G.sx1,y:G.sy1+e.size/3-e.size*0.2,s:Math.max(20,e.size*1.05),seed:sd,t0:tick,fd:'pit'}); /* (anh 08/12 "cắm không chuẩn, không có cảm giác lún") hố RỘNG hơn thân, tâm lùi ra sau → thân chui vào lòng hố, mép trước hố che */ if(gkPits.length>12) gkPits.shift(); }   // hố VỠ MẶT SÀN (nông, như chỗ nhổ sàn) — bỏ vết nứt (anh chê xấu)
      gkFx.push({k:'smash',x:G.sx1,y:G.sy1+e.size*0.4,s:e.size*0.8,seed:tick%97,t:0,T:Math.round(0.5*GK_TPS)});
      G.ph=null; G.cdG=GK_CD; G.cdS=Math.max(G.cdS,GK_SLAB_AFTER_GRAB); G.tgt=null; G.back=22; }
    return; }
  if(G.ph==='crouch'){ if(G.t===Math.round(GK_S_CROUCH_T*0.6)){ spawnParticles(G.px,G.py,'#8d7b68',10,false,false); addShake(4,8); }
    if(G.t>=GK_S_CROUCH_T){ G.ph='rip'; G.t=0; playSample('se_rock_break',0.7,0.45); addShake(8,12);
      gkPits.push({x:G.px,y:G.py,s:G.psz,seed:G.seed,t0:tick,fd:'hole'}); if(gkPits.length>10) gkPits.shift();   // hố lõi đá ở lại
      G.slab={x:G.px,y:G.py,s:G.psz,seed:G.seed,rot:0}; for(let i=0;i<10;i++) spawnParticles(G.px+(_gkH(i+G.seed)-0.5)*G.psz*2,G.py+(_gkH(i*3+G.seed)-0.5)*G.psz,'#6d5f52',1,false,false); }
    return; }
  if(G.ph==='rip'){ const k=Math.min(1,G.t/GK_S_RIP_T), e=1-Math.pow(1-k,2), S=G.slab;   // mảnh sàn nhấc dần lên trên đầu
    S.x=G.px+(f.x-G.px)*e; S.y=G.py+((f.y-f.size*1.35)-G.py)*e; S.rot=0.25*Math.sin(k*Math.PI);
    if(G.t>=GK_S_RIP_T+GK_S_HOLD_T){ const t=G.tgt&&!G.tgt.dead?G.tgt:_findClosestEnemy(f.team,f.x,f.y);
      const lead=GK_S_FLY_T*0.6, tx=t?Math.max(20,Math.min(W-20,t.x+(t.vx||0)*lead)):W-f.x, ty=t?Math.max(20,Math.min(H-20,t.y+(t.vy||0)*lead)):H/2;   // ném ĐÓN ĐẦU chỗ địch sắp tới
      gkSlabs.push({x:S.x,y:S.y,x0:S.x,y0:S.y,x1:tx,y1:ty,s:S.s,seed:S.seed,t:0,T:GK_S_FLY_T,f,team:f.team,rot:0,tgt:t});
      playSample('punch1',0.55); G.slab=null; G.ph=null; G.cdS=GK_CD; G.cdG=Math.max(G.cdG,GK_GRAB_AFTER_SLAB); G.tgt=null; G.lunge=14; G.dir=Math.sign(tx-f.x)||G.dir||1; }
    return; }
}
