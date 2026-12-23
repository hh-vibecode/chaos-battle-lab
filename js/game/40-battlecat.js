// ===================== 🐱 BATTLE CAT — con mèo của game The Battle Cats (LÀM LẠI 03/12, anh: cơ chế TÍNH TIỀN) =====================
// • Miễn KHÔNG dính đòn, số XU trên đầu tăng theo cấp số nhân: 50 xu, cứ 3s GẤP ĐÔI → 3s = 100 · 12s = 800 (Titan) · 16s = 2000 (Bahamut) · 20s = 5000 (Cat God).
// • DÍNH ĐÒN → văng sạch xu ra, xu bay tụ lại thành con mèo ĐẮT NHẤT mua nổi, rồi đếm lại từ đầu. (cháy / độc + lúc chưa đủ 100 xu thì KHÔNG văng)
// • Đủ 5000 xu → mua CAT GOD ngay, không chờ dính đòn: UNCREATION — chạm 1 ngón tay, đối thủ bị xoá sổ (~1.6s).
// • Không đánh thường: CHẠM địch là húc tới CẮN 50 dame / 0.7s. Chỗ CTA cũ dưới sàn = bảng giá 7 con (_btcShopDraw), sáng con nào đang để dành tiền mua.
const BTC_TPS=60*GAME_SPEED*TIME_SCALE;
const BTC_BITE_KB=4, BTC_BITE_DMG=50, BTC_BITE_CD=Math.round(0.7*BTC_TPS), BTC_MEOW_T=Math.round(10*BTC_TPS);
const BTC_M0=50, BTC_DBL=3*BTC_TPS, BTC_MMAX=5000;                 // tiền gốc · bao lâu gấp đôi · trần
const BTC_COIN_T=Math.round(0.42*BTC_TPS), BTC_OUT=0.45;            // xu văng ra rồi tụ lại (45% đầu là văng)
const BTC_TAUNT=0.55;                                                // địch "thấy" Wall Cat gần gấp ~1.8 lần thật
const _btcImg=n=>{ const im=new Image(); im._noMask=true; im.onload=()=>{ im._crop={sx:0,sy:0,sw:im.naturalWidth,sh:im.naturalHeight}; }; im.src='assets/img/battlecat/'+n+'.webp'; return im; };
const BTC_GOD_IMG=_btcImg('BTC_GOD'), BTC_BAHAMUT_IMG=_btcImg('BTC_BAHAMUT');
// 💰 7 bậc giá. sz = cỡ so với Battle Cat · h = chiều cao ảnh (× cỡ) · ft = chân cách tâm (× cỡ) · top = tốc độ · fr = số khung trong dải ảnh
//    (anh 03/12) con rẻ be bé tầm Battle Cat (Wall / Leg / Can Can người dài nên CAO hơn 1 chút), từ TITAN mới to
// 🎞️ (anh 06/12) Leg / Macho / Titan / Bahamut = HOẠT CẢNH THẬT của game The Battle Cats: dữ liệu gốc (imgcut/mamodel/maanim, battlecatsinfo.github.io)
//   dựng lại bằng repo github battlecatsinfo/battlecats-animation-typescript → lưới khung webp nền trong, bỏ bóng của game (game mình tự vẽ bóng).
//   walk/atk = ô dùng cho TỪNG nhịp 30fps của game gốc (ws: 1 ô = ws nhịp) · hit = vị trí cú trúng trong atk (khớp đúng tick gây dame) · hb = phần thân / cao ảnh (thanh máu) · bb = khung thân khung đầu (icon bảng giá)
const BTC_AN={
  titan:{cols:8,rows:3,n:20,hb:0.993,bb:[0.34,0.015,0.298,0.978],ws:1,hit:16,walk:[0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1,2,2,2,2,2,2,2,2,3,3,3,3,3,3,3,3,4,4,4,4,4,4,4,4,5,5,5,5,5,5,5,5],atk:[6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,14,14,15,15,16,16,17,17,18,19]},
  macho:{cols:8,rows:2,n:15,hb:0.881,bb:[0.14,0.119,0.738,0.839],ws:1,hit:6,walk:[0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3],atk:[4,5,6,7,8,9,10,11,12,13,14,14,14,14,14,14,14,14]},
  leg:{cols:8,rows:2,n:11,hb:0.993,bb:[0.396,0.018,0.194,0.975],ws:1,hit:6,walk:[0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5],atk:[6,6,6,6,7,7,8,8,9,9,10,10]},
  bahamut:{cols:8,rows:4,n:25,hb:0.992,bb:[0.018,0.3,0.794,0.645],ws:2,hit:0,walk:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24],atk:[]} };
const BTC_TIERS=[
  {k:'wall',    name:'WALL CAT',           price:100,  hp:90, sz:0.95, h:2.75, ft:1.4, top:0.6,  img:_btcImg('BTC_WALL')},
  {k:'leg',     name:'LEG CAT',            price:150,  hp:90, sz:0.8,  h:4.061, ft:1.98, an:BTC_AN.leg, top:0.9,  img:_btcImg('BTC_LEG')},
  {k:'macho',   name:'CRAZED MACHO CAT',   price:250,  hp:80, sz:0.8,  h:2.362, ft:1.08, an:BTC_AN.macho, top:1.15, img:_btcImg('BTC_MACHO')},   // (anh 06/12) chỉ còn 1 con
  {k:'cancan',  name:'CAN CAN CAT',        price:450,  hp:200, sz:0.95, h:3.6,  ft:1.65,  top:1.3,  img:_btcImg('BTC_CANCAN'), fr:6},
  {k:'titan',   name:'TITAN CAT',          price:800,  hp:400, sz:1.7,  h:2.537, ft:1.269, an:BTC_AN.titan, top:0.75, img:_btcImg('BTC_TITAN')},
  {k:'bahamut', name:'BAHAMUT CAT',        price:2000, hp:450, sz:1.98, h:2.288, ft:1.139, an:BTC_AN.bahamut, top:2.0,  img:BTC_BAHAMUT_IMG},
  {k:'god',     name:'CAT GOD',            price:5000, img:BTC_GOD_IMG} ];
BTC_TIERS[3].img._frames=6;   // 💃 dải 6 khung múa → viền màu team dựng riêng từng khung
for(const D of BTC_TIERS) if(D.an) D.img._frames=D.an.n;   // 🎞️ lưới khung động → viền team cache riêng từng ô
// ⬆️ (anh 06/12) DẠNG NÂNG CẤP = dạng tiến hoá thật trong game The Battle Cats (Evolved / True Form, cùng nguồn dữ liệu BTC_AN).
//   (anh 06/12, thay luật mua nâng cấp) THỨC TỈNH TỰ ĐỘNG: con ra sân có số đếm 5s trên đầu (BTC_AW_T) → hết giờ lên dạng tiến hoá (1 dạng duy nhất),
//   HỒI ĐẦY máu + máu tối đa +200 (BTC_AW_HP) + dame +30%. Shop không bán nâng cấp nữa. Chết = gạch X, không gọi lại (1 mạng).
//   Can Can Cat đã là dạng cuối của Hip Hop Cat → không nâng. Cat God không nâng.
//   Titan → Mythical Titan · Bahamut → Awakened Bahamut (anh 06/12: bỏ Jamiera + Crazed Bahamut).
const BTC_UP={
  wall:[{name:'ERASER CAT', img:_btcImg('BTC_WALL_2'), h:3.817, ft:1.581, an:{cols:8,rows:2,n:15,hb:0.758,bb:[0.333,0.242,0.335,0.711],ws:1,hit:8,walk:[0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3],atk:[4,5,6,7,8,8,9,9,10,10,11,11,12,13,14]}}],
  leg:[{name:'MACHO LEG CAT', img:_btcImg('BTC_LEG_2'), h:6.559, ft:1.97, an:{cols:8,rows:2,n:16,hb:0.61,bb:[0.36,0.395,0.282,0.594],ws:1,hit:6,walk:[0,0,0,0,0,1,1,1,1,1,2,2,2,2,2,3,3,3,3,3,4,4,4,4,4,5,5,5,5,5],atk:[6,6,7,8,9,10,11,12,13,14,15]}}],
  macho:[{name:'MANIC MOHAWK CAT', img:_btcImg('BTC_MACHO_2'), h:2.963, ft:1.08, an:{cols:8,rows:5,n:33,hb:0.867,bb:[0.165,0.133,0.722,0.834],ws:1,hit:6,walk:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15],atk:[16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32]}}],
  titan:[{name:'MYTHICAL TITAN CAT', img:_btcImg('BTC_TITAN_2'), h:2.431, ft:1.288, an:{cols:8,rows:3,n:19,hb:0.774,bb:[0.307,0.233,0.384,0.751],ws:1,hit:16,walk:[0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1,2,2,2,2,2,2,2,2,3,3,3,3,3,3,3,3,4,4,4,4,4,4,4,4,5,5,5,5,5,5,5,5],atk:[6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,14,14,15,15,16,16,17,17,18,18,18,18,18,18,18]}}],
  bahamut:[{name:'AWAKENED BAHAMUT CAT', img:_btcImg('BTC_BAHAMUT_3'), h:1.992, ft:0.732, ak:{img:_btcImg('BTC_BAHAMUT_3A'), h:4.656, ft:1.798, an:{cols:8,rows:6,n:46}}, an:{cols:8,rows:4,n:31,hb:0.988,bb:[0.048,0.037,0.938,0.951],ws:3,hit:0,walk:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30],atk:[]}}] };
for(const D of BTC_TIERS) if(BTC_UP[D.k]){ D.up=BTC_UP[D.k]; for(const U of D.up){ U.img._frames=U.an.n; if(U.ak) U.ak.img._frames=U.ak.an.n; } }
const BTC_AW_T=Math.round(5*BTC_TPS), BTC_AW_HP=200, BTC_UP_DM=0.3;
const _btcForm=c=>{ const D=BTC_T[c.kind]; return (c.lv && D.up) ? D.up[c.lv-1] : D; };
const _btcDm=c=>1+BTC_UP_DM*(c.lv||0);
// ô khung i trên ảnh: [sx,sy,sw,sh] (lưới BTC_AN hoặc dải ngang D.fr của Can Can)
function _btcCell(D,i){ const im=D.img, A=D.an; if(A){ const fw=im.naturalWidth/A.cols, fh=im.naturalHeight/A.rows; return [(i%A.cols)*fw, Math.floor(i/A.cols)*fh, fw, fh]; }
  const fw=im.naturalWidth/(D.fr||1); return [i*fw, 0, fw, im.naturalHeight]; }
// 🎞️ chọn khung theo thời gian: đang ra đòn → khung đánh (cú trúng trong hoạt cảnh rơi đúng tick gây dame), không thì khung đi lặp;
//   bị khống chế cứng (stun) → ĐỨNG NGUYÊN 1 khung (luật hard CC). Chỉ để vẽ, không đụng diễn biến trận.
function _btcAnFrame(c,D){ const A=D.an; if((c.stun||0)>0 && c.af!=null) return c.af;
  const L=A.atk.length, ph=(t,hitT,T)=>t<hitT ? A.hit*t/hitT : A.hit+(L-A.hit)*Math.min(1,(t-hitT)/Math.max(1,T-hitT));
  let p=-1;
  if(L && c.kind==='titan' && c.st) p=ph(c.st.t,BTC_TITAN_WIND,BTC_TITAN_WIND+Math.round(0.2*BTC_TPS));
  else if(L && c.kind==='leg' && c.kick) p=ph(c.kick.t,Math.round(BTC_LEG_T*0.45),BTC_LEG_T);
  else if(L && c.kind==='macho' && c.pn) p=ph(c.pn.t,0,BTC_PUNCH_GAP+BTC_PUNCH_T);
  else if(L && c.at0!=null){ const q=Math.max(0,A.hit-4)+(c.born-c.at0)*30/BTC_TPS; if(q<L) p=q; else c.at0=null; }   // 🧱 Eraser: đổ sập ngay lúc húc
  const f30=Math.floor((c.born+(c.ph||0))*30/BTC_TPS);
  return c.af = p>=0 ? A.atk[Math.min(L-1,Math.max(0,Math.floor(p)))] : A.walk[Math.floor(f30/(A.ws||1))%A.walk.length]; }
const BTC_T=Object.fromEntries(BTC_TIERS.map(t=>[t.k,t]));
// đòn từng con
const BTC_WALL_TAKE=0.75, BTC_WALL_KB=4, BTC_WALL_CD=Math.round(0.8*BTC_TPS);
const BTC_LEG_DMG=65, BTC_LEG_CD=Math.round(1.3*BTC_TPS), BTC_LEG_T=Math.round(0.34*BTC_TPS), BTC_LEG_R=3.3, BTC_LEG_KB=9;          // 🦵 đá quét tầm xa
const BTC_PUNCH_DMG=63, BTC_MACHO_CD=Math.round(2.0*BTC_TPS), BTC_PUNCH_GAP=Math.round(0.16*BTC_TPS), BTC_PUNCH_T=Math.round(0.13*BTC_TPS), BTC_PUNCH_KB=[1.5,3.5];   // 💪 combo huých trái–phải
const BTC_CAN_DMG=42, BTC_CAN_CD=Math.round(0.42*BTC_TPS), BTC_CAN_T=Math.round(0.2*BTC_TPS), BTC_CAN_KB=2.5;                        // 💃 đá cao liên tục
const BTC_TITAN_DMG=120, BTC_TITAN_CD=Math.round(1.8*BTC_TPS), BTC_TITAN_WIND=Math.round(0.25*BTC_TPS), BTC_TITAN_KB=12;             // 🦍 dậm đất vùng
const BTC_BAHA_HIT=36, BTC_BAHA_N=10, BTC_BAHA_GAP=Math.round(0.09*BTC_TPS), BTC_BAHA_CD=Math.round(1.5*BTC_TPS), BTC_BAHA_KB=14;     // 🐉 lao + 10 cú (anh 05/12: combo dài hơn, trước 6)
let btcCats=[], btcFx=[], btcCoins=[], btcGod=null, _btcGodBgm=null;
const _btcH=a=>{ const s=Math.sin(a*127.1+311.7)*43758.5453; return s-Math.floor(s); };   // băm (hiệu ứng nhìn — không đụng Math.random)
function _btcS(f){ return f._btc||(f._btc={meow:BTC_MEOW_T, bite:0, ct:0, ti:-1, pop:0, sec:0, hit:false, sq:0, used:0, n:0, o:f}); }
// (anh 05/12) mỗi con mèo CHỈ gọi 1 lần / trận (used = bitmask bậc đã mua) · mỗi con đã gọi → tiền tăng nhanh thêm 10% (×1.1 mỗi con) · đủ 2000 mà chưa có Bahamut → TỰ GỌI Bahamut luôn
const BTC_RATE_UP=1.1, BTC_AUTO=5, BTC_AGE_K=20*BTC_TPS;   // bậc tự gọi khi tới mốc = Bahamut
const BTC_REFUND=0.5;   // (anh 05/12) mèo đã gọi CHẾT → hoàn lại 50% giá (Macho ×2: mỗi con nửa phần)
// 💰 cộng xu: đổi ngược ra đồng hồ tích xu (xu = 50 × 2^(ct/BTC_DBL)) để xu vẫn tăng tiếp theo cấp số nhân từ mức mới
function _btcRefund(f,amt){ const B=_btcS(f); if(btcGod || amt<=0) return; const m=Math.min(BTC_MMAX, _btcMoney(f)+amt);
  B.ct=Math.max(B.ct, BTC_DBL*Math.log2(m/BTC_M0)+1); B.pop=22; playSample('btc_coin',0.6,null,1.2);   // tiếng xu lúc xu về tới chủ
  floatTexts.push({x:f.x, y:_footY(f)+f.size*0.6, text:'+'+Math.round(amt), color:'#ffd54f', life:40}); }
function _btcAlive(f,k){ return btcCats.find(c=>c.owner===f && c.kind===k && !c.dead && c.hp>0); }
function _btcOpen(B,i){ const D=BTC_TIERS[i]; return !D.skip && !(B.used&(1<<i)); }
function _btcPrice(B,i){ return BTC_TIERS[i].price; }
function _btcBest(B,m){ let bi=-1, bp=-1; for(let i=BTC_TIERS.length-1;i>=0;i--){ if(!_btcOpen(B,i)) continue; const p=_btcPrice(B,i); if(m>=p && p>bp){ bp=p; bi=i; } } return bi; }   // món ĐẮT NHẤT mua nổi (con mới hoặc nâng cấp) · (anh 05/12) Titan skip
function _btcNext(B,t){ const p0=t>=0?_btcPrice(B,t):0; let bi=-1, bp=1e9; for(let i=0;i<BTC_TIERS.length;i++){ if(!_btcOpen(B,i)) continue; const p=_btcPrice(B,i); if(p>p0 && p<bp){ bp=p; bi=i; } } return bi; }   // món kế tiếp đang để dành
function _btcMoney(f){ const B=_btcS(f); return Math.min(BTC_MMAX, Math.floor(BTC_M0*Math.pow(2,B.ct/BTC_DBL)/10+0.02)*10); }
function _btcTierOf(m){ let t=-1; for(let i=0;i<BTC_TIERS.length;i++) if(m>=BTC_TIERS[i].price) t=i; return t; }
function _btcImmune(f){ return !!(f && f.type==='battlecat' && btcGod && btcGod.f===f); }
// 💥 gọi trong takeDamage của Fighter (đã qua mọi cú né / chặn): đòn THẬT mới làm văng xu
function _btcOnHit(f){ _btcS(f).hit=true; }
function _btcFoes(team){ const out=[]; for(const o of fighters) if(o.team!==team && !o.dead && o.hp>0 && !_sdGone(o)) out.push(o); for(const u of _summonFoes(team)) out.push(u); return out; }
function _btcHit(o,d,src){ if(!o || o.dead || o.hp<=0) return; if(fighters.includes(o)) o.takeDamage(d,src); else _summonTakeDamage(o,d,src); }
function _btcPush(o,a,kb){ if(o._gkStuck || o._gkHeld) return; o.vx=Math.cos(a)*kb; o.vy=Math.sin(a)*kb; }
function _btcNear(c,reach){ let o=null, bd=1e9; for(const u of _btcFoes(c.team)){ const d=Math.hypot(u.x-c.x,u.y-c.y); if(d<reach+(u.size||20) && d<bd){ bd=d; o=u; } } return o; }
function _btcBiteSnd(vol){ const c=playSample('btc_bite',vol); if(c){ try{ c.currentTime=0.3; }catch(e){} } }   // file gốc lặng 0.34s đầu → tua qua cho tiếng khớp cú cắn
// ⏱️ gọi trong _updateCore (mỗi tick, cả lúc choáng — choáng chỉ chặn cú cắn)
function _btcTick(f){ const B=_btcS(f); if(f.dead) return;
  if(B.sq>0) B.sq--; if(B.pop>0) B.pop--; if(B.lg && ++B.lg.t>BTC_PUNCH_T*1.4) B.lg=null;
  if(--B.meow<=0){ B.meow=BTC_MEOW_T; playSample('btc_meow',0.75); B.sq=Math.max(B.sq,16); }
  if(B.hit){ B.hit=false; if(B.ti>=0) _btcBurst(f); }   // chưa đủ mua con rẻ nhất thì giữ xu (gặp con đánh dồn dập vẫn gom được)
  B.age=(B.age||0)+1;   // ⏱️ tổng thời gian trong trận (không reset khi dính đòn)
  if(!btcGod){ B.ct+=Math.pow(BTC_RATE_UP,B.n)*(1+B.age/BTC_AGE_K);   // (anh 05/12) ở trong trận càng lâu, cấp số nhân càng nhanh: 10s ×1.5 · 20s ×2 · 30s ×2.5
    const s=Math.floor(B.ct/BTC_TPS), t=_btcBest(B,_btcMoney(f));
    if(t>=0 && (B.ti<0 || t!==B.ti && _btcPrice(B,t)>(B.tp||0))){ B.ti=t; B.tp=_btcPrice(B,t); B.pop=22; if(t<BTC_TIERS.length-1) playSample('btc_coin',0.55,null,1+0.07*t); }                  // lên bậc mới: số xu nảy lên
    else if(s>B.sec) playSample('btc_coin',0.22,null,0.9+0.03*Math.min(20,s));                                            // mỗi giây 1 tiếng xu, cao dần
    B.sec=s;
    if(t>=BTC_TIERS.length-1 || (t===BTC_AUTO && !(B.used&(1<<t)))){ _btcBurst(f); return; } }   // nâng cấp Bahamut thì chờ dính đòn như thường                                                // đủ 5000 → mua Cat God luôn · đủ 2000 (chưa có Bahamut) → tự gọi Bahamut
  if(--B.bite>0 || (f.stun||0)>0) return;
  let hit=null;
  for(const o of _btcFoes(f.team)){ if(Math.hypot(o.x-f.x,o.y-f.y) >= f.size+(o.size||20)+MELEE_REACH) continue; const a=Math.atan2(o.y-f.y,o.x-f.x); _btcHit(o,BTC_BITE_DMG,f); _btcPush(o,a,BTC_BITE_KB); _btcBiteFx(o,f); hit=o; B.lg={t:0,a}; }   // húc tới + cắn
  if(hit){ B.bite=BTC_BITE_CD; B.sq=12; _btcBiteSnd(0.7); addShake(3,5); }
}
function _btcBiteFx(o,src){ btcFx.push({k:'bite', o, x:o.x, y:o.y, a:Math.atan2(o.y-src.y,o.x-src.x), t:0, T:16, s:Math.max(14,(o.size||20)*0.9)}); }
// 💸 văng sạch xu: đủ tiền → xu tụ lại thành mèo; thiếu tiền → xu rơi lăn lóc
function _btcBurst(f){ const B=_btcS(f), m=_btcMoney(f), t=_btcBest(B,m);
  if(t<0) return;   // không còn con nào mua nổi mà chưa gọi → giữ xu
  B.ct=0; B.ti=-1; B.tp=0; B.sec=0; B.pop=0; B.used|=1<<t; B.n++;
  B.log=(B.log||'')+(t+1);   // sổ các con đã mua (dò seed: sim.js --extra)
  const D=BTC_TIERS[t], e=_findClosestEnemy(f.team,f.x,f.y), a=e?Math.atan2(e.y-f.y,e.x-f.x):(f.team===0?0:Math.PI), sz=f.size*(D.sz||1.4), d=f.size+sz*1.1;
  const x=Math.max(sz,Math.min(W-sz,f.x+Math.cos(a)*d)), y=Math.max(sz,Math.min(H-sz,f.y+Math.sin(a)*d));
  B.sq=16; addShake(3+t,6+t*2); playSample('btc_drop',0.5);
  btcCoins.push({f,t:0,T:BTC_COIN_T,tier:t,x:f.x,y:f.y,tx:x,ty:y,a,sz,n:10+t*5,s:f.size,seed:tick%991}); }
// ⬆️ (anh 06/12) THỨC TỈNH: hết 5s đếm trên đầu → dạng tiến hoá, hồi đầy máu, máu tối đa +200, dame +30%
function _btcAwaken(c){ const D=BTC_T[c.kind], U=D.up&&D.up[0]; if(!U) return; const ti=BTC_TIERS.indexOf(D);
  c.lv=1; c.maxHp=D.hp+BTC_AW_HP; c.hp=c.maxHp; c._hpTrail=c.hp; c.sq=12; c.af=null; c.at0=null; btcFx.push({k:'pop',x:c.x,y:c.y,s:c.size,t:0,T:12,seed:tick%97});
  addShake(ti>3?9:4,ti>3?14:7); floatTexts.push({x:c.x, y:c.y-c.size-30, text:'⬆ '+U.name, color:'#ffd54f', life:60, big:true, huge:ti>3});
  playSample('btc_buy',0.6); playSample('btc_meow',0.5,null,[0.95,1.15,1.2,1.1,0.6,0.75][ti]); }
function _btcSpawn(C){ const f=C.f, D=BTC_TIERS[C.tier]; if(f.dead) return;
  if(D.k==='god'){ _btcGodStart(f); return; }
  for(let i=0;i<(D.n||1);i++){ const off=D.n>1?(i?1:-1)*C.sz*1.15:0, x=Math.max(C.sz,Math.min(W-C.sz,C.tx-Math.sin(C.a)*off)), y=Math.max(C.sz,Math.min(H-C.sz,C.ty+Math.cos(C.a)*off));
    const e=_findClosestEnemy(f.team,x,y), a0=e?Math.atan2(e.y-y,e.x-x):C.a, v0=5*MOVE_MULT*(D.top||1);   // (anh 06/12) ra sân: phóng 1 lần về phía địch, sau đó tự nảy như meme thường
    btcCats.push({ id:'btc_'+tick+'_'+btcCats.length, team:f.team, owner:f, kind:D.k, type:'btc'+D.k, x, y, hp:D.hp, maxHp:D.hp, size:C.sz, vx:Math.cos(a0)*v0, vy:Math.sin(a0)*v0,
      flash:0, dead:false, stun:0, _atkCD:Math.round(0.15*BTC_TPS), _lastAngle:a0, born:0, sq:12, ph:i*5, lv:0, aw:D.up?BTC_AW_T:0,
      takeDamage(dmg,attacker,isHuh,isBurn,dotIcon,hitFx){ if(this.kind==='wall' && dmg>0 && !_killSilent) dmg=Math.max(1,Math.round(dmg*BTC_WALL_TAKE));   // 🧱 chỉ ăn 75% (đòn giết thẳng thì vẫn chết)
        _summonTakeDamage(this, dmg, attacker, isHuh, isBurn, dotIcon, hitFx); } });
    btcFx.push({k:'pop',x,y,s:C.sz,t:0,T:12,seed:tick%97+i}); }
  addShake(C.tier>3?9:4,C.tier>3?14:7);
  floatTexts.push({x:C.tx, y:C.ty-C.sz-30, text:D.name, color:C.tier>3?'#ffd54f':'#ffffff', life:C.tier>3?65:50, big:true, huge:C.tier>3});
  playSample('btc_buy',0.6); playSample('btc_meow',0.5,null,[0.95,1.15,1.2,1.1,0.6,0.75][C.tier]); }
// 💪 combo huých 2 cú: t=0 cú trái, t=GAP cú phải — mỗi cú thân lao vào địch (vẽ ở _btcDrawCats theo c.lg), trúng thì dame + đẩy lùi + tia va chạm
function _btcPunchTick(c){ const P=c.pn, o=P.o;
  if(P.t===0 || P.t===BTC_PUNCH_GAP){ const n=P.t?1:0, side=n?-1:1, a=o?Math.atan2(o.y-c.y,o.x-c.x):c._lastAngle;
    c.lg={t:0,a,side}; c.vx+=Math.cos(a)*3; c.vy+=Math.sin(a)*3; playSample('se_whoosh_fast',0.25,0.2);
    if(o && !o.dead && o.hp>0 && Math.hypot(o.x-c.x,o.y-c.y) < (c.size+(o.size||20)+MELEE_REACH)*1.6){
      _btcHit(o,Math.round(BTC_PUNCH_DMG*_btcDm(c)),{team:c.team,x:c.x,y:c.y}); _btcPush(o,a,BTC_PUNCH_KB[n]);
      btcFx.push({k:'shove',x:o.x-Math.cos(a)*(o.size||20)*0.8,y:o.y-Math.sin(a)*(o.size||20)*0.8,a,side,n,t:0,T:16,s:c.size});
      playSample('se_punch_heavy',n?0.75:0.6,0.3); addShake(n?3:2,n?6:4); } }
  if(++P.t>BTC_PUNCH_GAP+BTC_PUNCH_T) c.pn=null; }
// 🦵 Leg Cat: cả người vung quanh đầu, 2 cái chân dài quét tới địch
function _btcLegTick(c){ const K=c.kick; c.vx*=0.6; c.vy*=0.6; K.t++;
  if(K.t===Math.round(BTC_LEG_T*0.45)){ let hit=false;
    for(const o of _btcFoes(c.team)){ const dx=o.x-c.x, dy=o.y-c.y, d=Math.hypot(dx,dy)||1; let da=Math.atan2(dy,dx)-K.a; da=Math.atan2(Math.sin(da),Math.cos(da));
      if(d>c.size*BTC_LEG_R+(o.size||20) || (Math.abs(da)>0.6 && d>c.size+(o.size||20))) continue; hit=true;
      _btcHit(o,Math.round(BTC_LEG_DMG*_btcDm(c)),{team:c.team,x:c.x,y:c.y}); _btcPush(o,K.a,BTC_LEG_KB); btcFx.push({k:'spark',x:o.x-dx/d*(o.size||20)*0.6,y:o.y-dy/d*(o.size||20)*0.6,a:K.a,big:true,t:0,T:14,s:c.size}); }
    playSample(hit?'se_punch_heavy':'se_whoosh_fast',hit?0.7:0.3,0.3); if(hit) addShake(6,9); }
  if(K.t>=BTC_LEG_T){ c.kick=null; c._atkCD=BTC_LEG_CD; } }
// 🦍 Titan dậm đất
function _btcTitanTick(c){ const S=c.st; S.t++; c.vx*=0.6; c.vy*=0.6;
  if(S.t===BTC_TITAN_WIND){ const R=c.size*1.7; let hit=false;
    for(const o of _btcFoes(c.team)){ const dx=o.x-c.x, dy=o.y-c.y, d=Math.hypot(dx,dy)||1; if(d>R+(o.size||20)) continue; hit=true; _btcHit(o,Math.round(BTC_TITAN_DMG*_btcDm(c)),{team:c.team,x:c.x,y:c.y});
      if(fighters.includes(o)) _btcPush(o,Math.atan2(dy,dx),BTC_TITAN_KB); }
    btcFx.push({k:'stomp',x:c.x,y:c.y+c.size*0.95,s:c.size,t:0,T:Math.round(0.6*BTC_TPS),seed:tick%97}); playSample('hit_heavy',hit?0.75:0.5,0.4); addShake(hit?11:6,hit?15:9); c.sq=12; }
  if(S.t>=BTC_TITAN_WIND+Math.round(0.2*BTC_TPS)){ c.st=null; c._atkCD=BTC_TITAN_CD; } }
// 🐉💜 (anh 06/12 "combo bahamut trong game khác: đấm xong nổ tím xong gồng") AWAKENED BAHAMUT = đúng hoạt cảnh đánh của game (BTC_BAHAMUT_3A, 46 khung ×2 nhịp, phát nhanh ×1.25):
//   khung đấm tay tím #1 + #2 → rung người gồng lấy đà → NỔ TÍM quanh người (dame vùng + hất văng) → đứng gồng. Hiệu ứng tím là của chính hoạt cảnh, code không vẽ thêm.
const BTC_BA_SPD=1.25, _baT=f=>Math.round(f/30/BTC_BA_SPD*BTC_TPS);
const BTC_BA_P=[_baT(7),_baT(21)], BTC_BA_X=_baT(77), BTC_BA_END=_baT(91), BTC_BA_PUNCH=80, BTC_BA_BOOM=200, BTC_BA_KB=14;
function _btcBahaATick(c){ const B=c.ba, o=B.o; B.t++; c.vx*=0.5; c.vy*=0.5;
  if(B.t===BTC_BA_P[0] || B.t===BTC_BA_P[1]){
    if(o && !o.dead && o.hp>0 && Math.hypot(o.x-c.x,o.y-c.y)<(c.size+(o.size||20)+MELEE_REACH)*1.6){ const a=Math.atan2(o.y-c.y,o.x-c.x); _btcHit(o,Math.round(BTC_BA_PUNCH*_btcDm(c)),{team:c.team,x:c.x,y:c.y});
      if(fighters.includes(o)) _btcPush(o,a,3); btcFx.push({k:'spark',x:o.x-Math.cos(a)*(o.size||20)*0.5,y:o.y-Math.sin(a)*(o.size||20)*0.4,a,big:true,t:0,T:14,s:c.size}); playSample('se_punch_heavy',0.7,0.25); addShake(5,7); }
    else playSample('se_whoosh_fast',0.3,0.2); }
  if(B.t===BTC_BA_X){ const R=c.size*2.4; let hit=false;   // 💥 nổ tím
    for(const u of _btcFoes(c.team)){ const dx=u.x-c.x, dy=u.y-c.y, d=Math.hypot(dx,dy)||1; if(d>R+(u.size||20)) continue; hit=true; _btcHit(u,Math.round(BTC_BA_BOOM*_btcDm(c)),{team:c.team,x:c.x,y:c.y});
      if(fighters.includes(u)) _btcPush(u,Math.atan2(dy,dx),BTC_BA_KB); }
    playSample('btc_crit',hit?0.9:0.6,0.6); playSample('hit_heavy',0.6,0.35); addShake(hit?14:8,hit?18:10); c.sq=10; }
  if(B.t>=BTC_BA_END){ c.ba=null; c._atkCD=Math.round(0.5*BTC_TPS); } }
// 🐉 Bahamut dồn 6 cú
function _btcBahaTick(c){ const F=c.fl, o=F.o; F.t++;
  if(!o || o.dead || o.hp<=0){ c.fl=null; c._atkCD=Math.round(0.4*BTC_TPS); return; }
  if(F.t%BTC_BAHA_GAP===1){ const a=Math.atan2(o.y-c.y,o.x-c.x), last=F.n===BTC_BAHA_N-1; c.lg={t:0,a,side:F.n%2?1:-1};
    if(Math.hypot(o.x-c.x,o.y-c.y)<(c.size+(o.size||20)+MELEE_REACH)*1.4){ _btcHit(o,Math.round(BTC_BAHA_HIT*_btcDm(c)),{team:c.team,x:c.x,y:c.y});
      if(fighters.includes(o)) _btcPush(o,a,last?BTC_BAHA_KB:1.2);
      btcFx.push({k:'spark',x:o.x-Math.cos(a)*(o.size||20)*0.5+(_btcH(tick)-0.5)*o.size*0.6,y:o.y-Math.sin(a)*(o.size||20)*0.4+(_btcH(tick*3)-0.5)*o.size*0.6,a,big:last,t:0,T:last?16:10,s:c.size});
      playSample(last?'se_punch_heavy':'se_punch_high',last?0.8:0.35,0.2); if(last) addShake(6,9); }
    if(++F.n>=BTC_BAHA_N){ c.fl=null; c._atkCD=BTC_BAHA_CD; } } }
// 🏓 (anh 06/12) đánh trúng xong NẢY NGƯỢC khỏi địch như meme thường (lệch góc nhẹ theo băm, không đụng Math.random)
function _btcBounce(c,top){ const o=c._tgt; c._tgt=null; const a=(o&&!o.dead ? Math.atan2(c.y-o.y,c.x-o.x) : (c._lastAngle||0)+Math.PI)+(_btcH(c.born*7+c.x)-0.5)*0.9;
  c.vx=Math.cos(a)*top; c.vy=Math.sin(a)*top; c._lastAngle=a; }
// 🧱 Wall Cat được ƯU TIÊN nhắm: khoảng cách tới nó tính ×BTC_TAUNT (gọi trong get enemy() + _findClosestEnemy)
function _btcTauntK(u){ return (u && (u.type==='btcwall' || u.type==='cbcblock')) ? BTC_TAUNT : 1; }
// 🌍 xu đang bay + mèo đã mua
function _btcWorldTick(){
  for(let i=btcCoins.length-1;i>=0;i--){ const C=btcCoins[i]; if(C.ref){ C.tx=C.f.x; C.ty=C.f.y; }   // xu hoàn lại bám theo Battle Cat
    if(++C.t>=C.T){ btcCoins.splice(i,1); if(C.ref){ if(!C.f.dead) _btcRefund(C.f,C.ref); } else _btcSpawn(C); } }
  for(let i=btcCats.length-1;i>=0;i--){ const c=btcCats[i], own=c.owner, D=c.cz?CBC_T[c.kind]:BTC_T[c.kind];   // ⏱️ cz = quân của Overtime Cat (js/crazedbattlecat.js)
    if(c.dead || c.hp<=0 || !own || own.dead){ spawnParticles(c.x,c.y,'#ffffff',10,false,false); btcCats.splice(i,1); if(own && !own.dead && !btcGod && !c.cz) btcCoins.push({f:own,t:0,T:BTC_COIN_T,ref:D.price*BTC_REFUND/(D.n||1),x:c.x,y:c.y,tx:own.x,ty:own.y,n:8+Math.round(D.price/250),s:own.size,seed:tick%991}); continue; }   // 💥 vỡ tan thành xu → bay về Battle Cat
    c.born++; if(c.aw>0 && --c.aw===0) (c.cz?_cbcAwaken:_btcAwaken)(c); c.flash=Math.max(0,c.flash-1); if(c.sq>0) c.sq--; if(c.ck>0) c.ck--; if(c.lg && ++c.lg.t>BTC_PUNCH_T) c.lg=null;
    if((c.poisonTimer||0)>0){ c.poisonTimer--; c.poisonTickCD=Math.max(0,(c.poisonTickCD||0)-1);
      if(c.poisonTickCD<=0){ c.takeDamage(6*(c.poisonStacks||1), c._poisonSrc||null, false, true, '💀', null); c.poisonTickCD=60; } if(c.poisonTimer<=0) c.poisonStacks=0; }
    c.stun=Math.max(0,(c.stun||0)-1); if(c.hp<=0) continue;
    for(const _t of ['_slowTimer','_iceSlowTimer','_maxwellSlowTimer','_droolSlowTimer','_cvSlowTimer','_pakistanSlowTimer','_sgSlowTimer','_depressDebuffTimer','_ldSawSlowT']) c[_t]=Math.max(0,(c[_t]||0)-1);
    const slow=((c._slowTimer>0)?0.75:1)*((c._depressDebuffTimer>0)?0.8:1)*((c._iceSlowTimer>0)?0.75:1)*((c._maxwellSlowTimer>0)?0.75:1)*((c._droolSlowTimer>0)?0.75:1)
      *((c._cvSlowTimer>0)?0.75:1)*((c._ldSawSlowT>0)?LD_SLOW:1)*((c._pakistanSlowTimer>0)?0.75:1)*((c._sgSlowTimer>0)?0.75:1)*_soulSlowMul(c)*_saSlowMul(c);
    const top=5*MOVE_MULT*(c.kind==='bahamut'&&(c.fl||c.ba)?0.2:D.top)*slow;
    if((c._vertBounceCount||0)>2){ const k=(Math.random()<0.5?1:-1)*(Math.PI/9+Math.random()*Math.PI/9), sp=Math.hypot(c.vx,c.vy)||top*0.5; c.vx=Math.cos(c._lastAngle+k)*sp; c.vy=Math.sin(c._lastAngle+k)*sp; c._vertBounceCount=0; }
    c.vx*=0.992; c.vy*=0.992; const v=Math.hypot(c.vx,c.vy); if(v>0.05) c._lastAngle=Math.atan2(c.vy,c.vx);
    c._atkCD=Math.max(0,c._atkCD-1);
    if(c.stun>0){ c.vx*=0.85; c.vy*=0.85; }
    else {
      if(v<top*0.55){ c.vx=Math.cos(c._lastAngle)*top*0.5; c.vy=Math.sin(c._lastAngle)*top*0.5; }
      if(v>top){ c.vx=c.vx/v*top; c.vy=c.vy/v*top; }
      const en=_findClosestEnemy(c.team,c.x,c.y); if(en && !c.kick) c._facingRight=en.x>c.x;
      // (anh 06/12) BỎ bám đuổi địch: chỉ lúc ra sân phóng về phía địch (_btcSpawn), còn lại chạy thẳng + nảy tường như meme thường; đánh xong thì NẢY NGƯỢC ra
      if(c.kind==='bahamut' && !c.fl && !c.ba && Math.hypot(c.vx,c.vy)>top*0.6 && c.born%3===0) btcFx.push({k:'ghost',x:c.x,y:c.y,fr:!!c._facingRight,s:c.size,fi:c.af||0,lv:c.lv||0,t:0,T:10});   // 🐉 bóng mờ khi lao
      const reach=c.size+MELEE_REACH, busy=!!(c.st||c.fl||c.ba||c.kick||c.pn);
      if(c.st) _btcTitanTick(c); else if(c.ba) _btcBahaATick(c); else if(c.fl) _btcBahaTick(c); else if(c.kick) _btcLegTick(c); else if(c.pn) _btcPunchTick(c);
      if(busy){ if(!(c.st||c.fl||c.ba||c.kick||c.pn)) _btcBounce(c,top); }   // ra đòn xong → nảy ra
      else if(c.cz) _cbcAct(c,top);
      else if(c._atkCD<=0){ const o=_btcNear(c,c.kind==='leg'?c.size*BTC_LEG_R*0.92:c.kind==='titan'?c.size+MELEE_REACH*1.6:reach);
        if(o){ const a=Math.atan2(o.y-c.y,o.x-c.x); c._tgt=o; if(c.kind==='cancan' || c.kind==='wall') c._bnc=true;
          if(c.kind==='titan'){ c.st={t:0}; c.vx*=0.2; c.vy*=0.2; }
          else if(c.kind==='bahamut'){ if(_btcForm(c).ak) c.ba={t:0,o}; else c.fl={t:0,n:0,o}; c.vx*=0.2; c.vy*=0.2; }   // thức tỉnh: đòn THẬT của game (đấm → nổ tím → gồng)
          else if(c.kind==='leg') c.kick={t:0,a,x:o.x,y:o.y};
          else if(c.kind==='macho'){ c.pn={t:0,o}; c._atkCD=BTC_MACHO_CD; _btcPunchTick(c); }
          else if(c.kind==='cancan'){ c._atkCD=BTC_CAN_CD; c.ck=BTC_CAN_T; c.kn=(c.kn||0)+1; _btcHit(o,Math.round(BTC_CAN_DMG*_btcDm(c)),{team:c.team,x:c.x,y:c.y}); _btcPush(o,a,c.kn%4?BTC_CAN_KB:BTC_CAN_KB*3);   // 💃 cú thứ 4 đá văng
            btcFx.push({k:'spark',x:o.x-Math.cos(a)*(o.size||20)*0.6,y:o.y-Math.sin(a)*(o.size||20)*0.6-c.size*0.3,a,big:c.kn%4===0,t:0,T:11,s:c.size*0.9}); playSample(c.kn%4?'se_punch_high':'se_punch_heavy',c.kn%4?0.4:0.65,0.25); }
          else { c._atkCD=BTC_WALL_CD; c.wn=(c.wn||0)+1; c.lg={t:0,a,side:c.wn%2?1:-1}; c.at0=c.born; _btcPush(o,a,BTC_WALL_KB*_btcDm(c));   // 🧱 nghiêng cả bức tường húc đẩy địch lùi — KHÔNG có dame (anh 03/12)
            btcFx.push({k:'shove',x:o.x-Math.cos(a)*(o.size||20)*0.8,y:o.y-Math.sin(a)*(o.size||20)*0.8,a,side:c.lg.side,n:0,t:0,T:14,s:c.size}); playSample('se_punch_heavy',0.45,0.25); addShake(3,5); }
          if(c._bnc){ c._bnc=false; _btcBounce(c,top); } } }
    }
    c.x+=c.vx; c.y+=c.vy; const R=0.85, vert=Math.abs(c.vx)<Math.abs(c.vy)*0.6;
    if(c.x-c.size<0){ c.x=c.size; c.vx=Math.abs(c.vx)*R; c._vertBounceCount=0; c._lastAngle=Math.atan2(c.vy,c.vx); }
    if(c.x+c.size>W){ c.x=W-c.size; c.vx=-Math.abs(c.vx)*R; c._vertBounceCount=0; c._lastAngle=Math.atan2(c.vy,c.vx); }
    if(c.y-c.size<0){ c.y=c.size; c.vy=Math.abs(c.vy)*R; c._vertBounceCount=vert?(c._vertBounceCount||0)+1:0; c._lastAngle=Math.atan2(c.vy,c.vx); }
    if(c.y+c.size>H){ c.y=H-c.size; c.vy=-Math.abs(c.vy)*R; c._vertBounceCount=vert?(c._vertBounceCount||0)+1:0; c._lastAngle=Math.atan2(c.vy,c.vx); }
  }
  for(let i=btcFx.length-1;i>=0;i--){ const q=btcFx[i]; if(++q.t>=q.T) btcFx.splice(i,1); }
}
// ── ☝️🎨 CAT GOD · UNCREATION ── (anh 06/12: "god xuất hiện, xong cho cutscene kiểu tranh phục hưng, làm cho chuẩn, tầm 3s rồi kết thúc") chạy theo thời gian THẬT, cả trận đứng hình ~3s:
//   0.00 thần phóng vào sân → 0.45 chớp trắng, CẮT sang BÍCH HOẠ "Sáng tạo Adam" (toạ độ màn hình, _btcGodScreen): Cat God (ảnh gốc vốn đúng dáng Adam) nằm trên đồi bên trái,
//   đối thủ (ảnh thật, khoá dáng, nướng tông vữa) trong tấm áo choàng đỏ bên phải = chỗ của Chúa → 1.35 CẬN khe hở ngón tay ↔ đối thủ, ngón tay rướn dần → 2.05 CHẠM (impact)
//   → LOÉ SÁNG tại chỗ chạm, đối thủ TAN BIẾN thành bụi sáng từ chỗ chạm lan khắp người + chữ UNCREATION → 2.80 xoá sổ → đối thủ CUỐI: đứng luôn ở bức tranh (hết video) · còn quân: 3.00 chớp về sân
const BTC_GOD_IN=150, BTC_GOD_CUT=450, BTC_GOD_CLOSE=1350, BTC_GOD_TOUCH=2050, BTC_GOD_STEP=70, BTC_GOD_KILL=2800, BTC_GOD_END=3000;
const BTC_GOD_TIP=[0.852,0.378];                                      // đầu ngón tay trên ảnh Cat God (đo)
const BTC_FRESCO=_btcImg('BTC_FRESCO');                               // nền bích hoạ (GPT: chỉ đồi + trời + áo choàng, không người)
// bố cục theo khung nhìn: tip = đầu ngón tay (phần vw, phần vh) lúc chạm · godW = bề ngang Cat God (phần vw) · foe = tâm đối thủ · foeS = cạnh dài đối thủ (phần vw) · gap0 = khe hở lúc đầu
const BTC_FR={tip:[0.55,0.575], godW:0.68, foeY:0.52, foeS:0.34, gap0:0.06};   // đối thủ đặt sát ngón tay (mép trái = điểm chạm), nằm trong lòng áo choàng
function _btcGodStart(f){ if(btcGod) return;
  let o=null, bd=1e9; for(const u of fighters){ if(u.team===f.team || u.dead || u._smnOwner) continue; const d=Math.hypot(u.x-f.x,u.y-f.y)+(_sdGone(u)?1e5:0); if(d<bd){ bd=d; o=u; } }
  if(!o) return;
  const L=o._lastSprite;   // khoá đúng khung đang vẽ của đối thủ (dáng đứng yên suốt cutscene)
  const fin=!(tbBattleCtx && tbState && tbState.activeIdx[o.team]+1<tbState.rosters[o.team].length);   // đối thủ cuối cùng của trận?
  btcGod={f, o, final:fin, hp0:o.hp, t0:performance.now(), n:0, meow:false, cut:false, crk:false, dead:false, dir:o.x<W/2?-1:1, spr:L&&L.img?{img:L.img,sx:L.sx,sy:L.sy,sw:L.sw,sh:L.sh,fl:!!(L.fl||L.flip)}:null};
  battleFreezeTimer=Math.max(battleFreezeTimer,2); _btcGodBgm=playSample('btc_god_bgm',0.9); playSample('btc_savage',0.9); addShake(14,16); }
function _btcGodTick(){ if(!btcGod) return; const G=btcGod, ms=performance.now()-G.t0, o=G.o;
  if(!G.dead) battleFreezeTimer=Math.max(battleFreezeTimer,2);
  if(!G.meow && ms>=BTC_GOD_IN){ G.meow=true; playSample('btc_meow',1.0,null,0.7); }                                     // "meow" trầm của thần
  if(!G.cut && ms>=BTC_GOD_CUT){ G.cut=true; playSample('btc_crit',0.55,null,0.7); }                                     // cắt sang bích hoạ
  while(G.n<8 && ms>=BTC_GOD_TOUCH+G.n*BTC_GOD_STEP){ G.n++; o.hp=Math.max(1,Math.round(G.hp0*(1-G.n/8.5)));             // chạm: máu tụt từng nấc (lúc vữa bong)
    if(G.n===1){ playSample('btc_crit',1.0); addShake(16,18); } }
  if(!G.crk && ms>=BTC_GOD_TOUCH+300){ G.crk=true; playSample('btc_savage',1.0,null,0.75); }   // tan biến
  if(!G.dead && ms>=BTC_GOD_KILL){ G.dead=true; _susEject(o,G.f); addShake(18,24); }
  if(G.final) return;   // trận kết thúc bằng bức tranh: giữ cảnh + nhạc tới hết video
  if(_btcGodBgm && ms>BTC_GOD_KILL){ try{ _btcGodBgm.volume=Math.max(0,Math.min(1,(BTC_GOD_END+400-ms)/(BTC_GOD_END+400-BTC_GOD_KILL))); }catch(e){} }
  if(ms>=BTC_GOD_END+400){ if(_btcGodBgm){ _stopLoopAudio(_btcGodBgm); _btcGodBgm=null; } btcGod=null; } }
function _btcStopAll(){ if(_btcGodBgm){ _stopLoopAudio(_btcGodBgm); _btcGodBgm=null; } btcGod=null; btcCoins=[]; }
