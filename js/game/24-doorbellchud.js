
// ==================== 🔔⛓️ DOORBELL CHUD ====================
// Treo trên đầu 1 cái CHUÔNG CỬA. Tới gần địch là GIẬT DÂY (hoạt ảnh 10 khung: đứng → ngước lên → với tay →
// nắm dây → giật xuống) — đúng lúc giật thì chuông RUNG LẮC + địch ăn 80. Rung tới lần thứ 4 thì chuông VỠ
// tan, chỉ còn sợi dây trong tay → dạng QUẬT DÂY vĩnh viễn: tầm với ×3, quật liên tục (chậm hơn bản đầu 20%), mỗi nhát 45.
// ⚠️ hồi chiêu toàn game chỉ trừ 0.85/tick (luật chung -15% tốc đánh) → đặt số đã nhân 0.85 để ra đúng nhịp thực.
const DC_BELL_DMG=80, DC_CHAIN_DMG=45, DC_RIP_AT=4, DC_BELL_EVERY_S=2, DC_BELL_FIRST_S=1;   // giật chuông: 1s sau khi vào trận giật lượt đầu, sau đó cứ giật XONG 2s lại giật tiếp — không cần lại gần địch
const DC_BELL_CD=Math.round(60*0.85);      // 1 lần giật chuông/giây thực
const DC_CHAIN_CD=Math.round(60/5*0.85)/0.8;   // nhịp quật dây chậm hơn bản trước đúng 20% (hồi chiêu ×1.25)
const DC_PULL_T=64, DC_SHAKE_T=30, DC_SHARD_T=55, DC_RAGE_S=1, DC_RAGE_Z=1.3, DC_GAP_S=0.4;   // vỡ chuông → DC_GAP_S sau thì HÉT DC_RAGE_S giây (zoom nhẹ DC_RAGE_Z; zoom thắng trận là 1.83) → rồi mới quật dây
const DC_MOUTH=[[0.34,0.32],[0.38,0.34]], DC_ANGER=[0.13,0.15];
const DC_RG_MOUTH=[0.473,0.275], DC_RG_ANGER=[0.60,0.15];   // tư thế phẫn nộ 1 (nhìn thẳng): miệng / chỗ 💢 cạnh đầu   // miệng Chud ở khung 9/10 (ngửa mặt lên phải) — gốc tia hét; chỗ đặt 💢 (sau gáy)   // DC_RAGE_S: thịnh nộ sau khi vỡ chuông (giây thật)
// 10 khung hoạt ảnh (cắt từ sheet của user, đã căn theo điểm chạm đất nên chân đứng yên giữa các khung). Mặt quay PHẢI.
const DC_FR=[
  'assets/img/doorbellchud/DC_FR_0.webp',
  'assets/img/doorbellchud/DC_FR_1.webp',
  'assets/img/doorbellchud/DC_FR_2.webp',
  'assets/img/doorbellchud/DC_FR_3.webp',
  'assets/img/doorbellchud/DC_FR_4.webp',
  'assets/img/doorbellchud/DC_FR_5.webp',
  'assets/img/doorbellchud/DC_FR_6.webp',
  'assets/img/doorbellchud/DC_FR_7.webp',
  'assets/img/doorbellchud/DC_FR_8.webp',
  'assets/img/doorbellchud/DC_FR_9.webp'
].map(src=>{ const im=new Image(); im.src=src; return im; });
// 😡 DẠNG PHẪN NỘ (sau khi hét): 5 tư thế cầm 2 dây kiểu Kratos — 1 đứng thủ, 2 lấy đà tay trái, 3 tay trái quật trúng,
// 4 lấy đà tay phải, 5 tay phải quật trúng. Căn chung điểm chạm đất + cùng tỉ lệ người với 10 khung trên (vẽ to ×DC_RG_MUL vì khung rộng hơn).
const DC_RG=[
  'assets/img/doorbellchud/DC_RG_0.webp',
  'assets/img/doorbellchud/DC_RG_1.webp',
  'assets/img/doorbellchud/DC_RG_2.webp',
  'assets/img/doorbellchud/DC_RG_3.webp',
  'assets/img/doorbellchud/DC_RG_4.webp'
].map(src=>{ const im=new Image(); im.src=src; return im; });
DC_FR.concat(DC_RG).forEach(im=>im._noMask=true);   // khung đã cắt sạch sẵn → không qua mask gọt mép (gọt là khuyết ngón tay, tay cầm, gọng kính)
const DC_ALL=DC_FR.concat(DC_RG), DC_RG_MUL=1.2, DC_VIS_MUL=1.125;   // DC_VIS_MUL: hình Chud to thêm 12.5% (bản +25% rồi giảm 10%) (chỉ phần vẽ, hitbox giữ nguyên)
// đầu dưới tay cầm (chỗ dây chui ra) ở [tay trái màn hình, tay phải màn hình] từng tư thế; tay quật của tư thế 3 = trái, 5 = phải
const DC_RG_HAND=[[[0.1441,0.5009],[0.8087,0.5085]],[[0.1083,0.2968],[0.5693,0.6527]],[[0.7393,0.576],[0.6655,0.1235]],[[0.0703,0.7018],[0.8422,0.372]],[[0.162,0.3689],[0.9183,0.418]]];
const DC_RG_HOLD=26, DC_CHAIN_MUL=1.15;   // DC_CHAIN_MUL: xích dài + tầm quật xa thêm 15%   // còn quật trong khoảng này thì giữ tư thế lấy đà, lâu hơn thì về thế đứng thủ
const DC_BELL_IMG=new Image(); DC_BELL_IMG.src='assets/img/doorbellchud/DC_BELL_IMG.webp';   // chuông + giá treo (đáy chuông = chỗ buộc dây)
const DC_CORD_IMG=new Image(); DC_CORD_IMG.src='assets/img/doorbellchud/DC_CORD_IMG.webp';   // sợi dây xoắn + tay cầm tam giác ở đáy
// điểm nắm tay theo từng khung (toạ độ chuẩn hoá trên khung ảnh 0..1) — null = khung chưa với tay
const DC_HAND=[null,null,[0.918,0.272],[0.894,0.073],[0.872,0.103],[0.685,0.027],[0.637,0.164],[0.582,0.133],[0.608,0.550],[0.533,0.618]];
const DC_REST=[0.85,0.10], DC_CORD_REST=0.18, DC_BELL_W=0.31;   // dây nghỉ ngắn → chuông treo sát ngay trên đầu   // chuông: không to theo người, nhỏ hơn bản trước ~15%           // tay cầm treo chờ ngay tầm tay với (khung 4); chuông treo cao hơn thanh máu
const DC_BELL_PIV=[0.634,0.013], DC_BELL_BOT=[0.634,1.0];                 // trên ảnh chuông: điểm treo (xoay quanh) / đáy buộc dây
const DC_CORD_X0=0.30, DC_CORD_X1=0.75, DC_CORD_Y1=0.844, DC_GRIP=[0.482,0.937];   // trên ảnh dây: dải sợi dây / tay cầm
// 1 lượt đánh = GIẬT DÂY 2 LẦN rồi mới về dáng đứng. [tick kết thúc, khung]:
//  lần 1: f2 ngước → f3-5 với tay → f6 nắm → f7-8 kéo → f9-10 giật xuống hông (reng ở tick 26)
//  lần 2: nắm tay vung ngược lên f7 → f6 → rồi kéo lại f7-8 → f9-10 (reng ở tick 54)
const DC_SEQ=[[3,1],[7,2],[11,3],[14,4],[18,5],[22,6],[26,7],[33,8],[40,9], [43,6],[47,5],[50,6],[54,7],[59,8],[64,9]];
const DC_YANKS=[26,54];
let dcShards=[], dcRageFx=[];   // dcRageFx: tàn lửa đỏ bốc lên quanh Chud dạng phẫn nộ
const _dcAuraCache=new Map();
// quầng lửa đỏ mờ theo đúng dáng người (dựng 1 lần cho mỗi khung)
function _dcAura(img){
  let a=_dcAuraCache.get(img); if(a) return a;
  const pad=Math.round(img.naturalWidth*0.16), c=document.createElement('canvas'); c.width=img.naturalWidth+pad*2; c.height=img.naturalHeight+pad*2;
  const x=c.getContext('2d'), m=_tintMask(img,'#ff2a00');
  const W0=img.naturalWidth, H0=img.naturalHeight;
  x.filter=`blur(${Math.round(pad*0.42)}px)`; for(let k=0;k<4;k++) x.drawImage(m,pad,pad-pad*0.12*k,W0,H0);   // quầng đỏ dày, hơi kéo lên trên như lửa bốc
  x.filter=`blur(${Math.round(pad*0.16)}px)`; for(let k=0;k<2;k++) x.drawImage(_tintMask(img,'#ff7a00'),pad,pad,W0,H0);   // viền cam sát người
  a={cv:c,pad}; _dcAuraCache.set(img,a); return a;
}   // mảnh chuông vỡ {x,y,vx,vy,rot,vr,a0,a1,s,t,fl}
function _dcFrame(f){
  if(f._dcChain && (f._dcShoutT||0)>0) return 10;   // 😡 đang hét: đứng tấn cầm 2 xích (tư thế phẫn nộ 1), run bần bật
  if(f._dcChain){ const sd=(f._dcWhipSide||1)>0;   // 😡 dạng phẫn nộ: trúng = tư thế quật (3 trái / 5 phải), giữa 2 nhát = lấy đà tay kia (4 / 2), rảnh = đứng thủ
    if((f._dcWhipT||0)>0) return sd?12:14;
    if((f._dcRgHold||0)>0) return sd?13:11;
    return 10; }
  if(f._dcPull){ const t=f._dcPull.t; for(const [e,k] of DC_SEQ) if(t<e) return k; return 9; }   // (lượt cuối dừng ở cú giật 1 — vỡ chuông ngay lúc đó)
  return 0;
}
function _dcTick(f){
  if(_arIsChick(f) || _arIsStone(f)){ f._dcPull=null; return; }   // 🐔🗿 thành gà/tượng: buông dây chuông
  if(f._dcPull){ const q=f._dcPull; q.t++;
    if(DC_YANKS.includes(q.t)){
      if(!q.hit){ q.hit=true; f._dcRings=(f._dcRings||0)+1;   // dame + đếm lượt chỉ 1 lần/lượt
        for(const _arr of _hpSummonArrays()) for(const u of _arr) if(u && !u.dead && u.hp>0 && u.team!==f.team) u.takeDamage(DC_BELL_DMG, f);   // 🔔 dame LAN TOÀN SÂN: mọi quân triệu hồi địch
        for(const o of fighters) if(!o.dead && o.team!==f.team) o.takeDamage(DC_BELL_DMG, f); }                                                  //    + mọi meme địch
      if(q.last){ _dcBreak(f); return; }                           // 💥 lượt thứ 4: giật xong chuông KHÔNG reng mà vỡ luôn
      f._dcShakeT=DC_SHAKE_T; playSample('dc_bell',1.0);           // 🔔 mỗi cú giật → chuông reng + lắc lại từ đầu
    }
    if(q.t>=DC_PULL_T){ f._dcPull=null; f._dcBellCD=Math.round(DC_BELL_EVERY_S*_egTps()); }   // ⏱️ giật XONG mới đếm 2s
  }
  // 🔔 đồng hồ giật chuông (dạng chưa có xích): không cần địch ở gần
  if(!f._dcChain && !f._dcPull && !((f._introLock||0)>0)){
    if(f._dcBellCD===undefined) f._dcBellCD=Math.round(DC_BELL_FIRST_S*_egTps());
    if(--f._dcBellCD<=0 && (f._dcRings||0)<DC_RIP_AT && !f._isHardCC()){ f._dcPull={t:0,e:f.enemy,hit:false,last:(f._dcRings||0)>=DC_RIP_AT-1}; }   // lượt thứ 4 = lượt vỡ chuông
  }
  if((f._dcShakeT||0)>0) f._dcShakeT--;
  if((f._dcGapT||0)>0 && --f._dcGapT===0){                         // 😡 vỡ xong khựng 1 nhịp → HÉT
    f._dcShoutMax=f._dcShoutT=Math.round(_egTps()*DC_RAGE_S); playSample('dc_rage',1.0); addShake(5,16); }
  if((f._dcShoutT||0)>0) f._dcShoutT--;
  if((f._dcWhipT||0)>0) f._dcWhipT--;
  if((f._dcRgHold||0)>0) f._dcRgHold--;
  if((f._dcSlackT||0)>0) f._dcSlackT--;
}
function _dcBreak(f){
  f._dcChain=true; f._dcPull=null; f._dcShakeT=0;
  f._dcGapT=Math.max(1,Math.round(_egTps()*DC_GAP_S)); f._dcSlackT=f._dcGapT+Math.round(_egTps()*DC_RAGE_S);   // vỡ → khựng → hét 1s (chưa quật) → rồi mới chuyển sang quật dây
  const B=f._dcBellW||{x:f.x,y:f.y-f.size*1.6,s:f.size*0.7,fl:false};
  for(let i=0;i<8;i++){ const a0=i/8*Math.PI*2+Math.random()*0.2, a1=(i+1)/8*Math.PI*2+Math.random()*0.2, m=(a0+a1)/2;
    dcShards.push({x:B.x,y:B.y,vx:Math.cos(m)*(1.4+Math.random()*2.4),vy:Math.sin(m)*1.8-2.6,rot:0,vr:(Math.random()-0.5)*0.35,a0,a1,s:B.s,t:0,fl:B.fl}); }
  floatTexts.push({x:B.x,y:B.y-B.s*0.6,text:'💥 BELL BROKEN!',color:'#cfd8dc',life:60,big:true});
  spawnParticles(B.x,B.y,'#9e9e9e',14,false,true); addShake(8,12);
  playSample('dc_rock',1.0);   // 💥 tiếng chuông vỡ
}
function _dcAttack(f, e, dist){
  if(!f._dcChain) return;   // 🔔 giật chuông tự chạy theo đồng hồ trong _dcTick (không cần áp sát) — ở đây chỉ còn quật xích
  if(!e || e.dead || f.cooldown>0 || f._dcPull || (f._dcSlackT||0)>0) return;
  const reach = f._dcChain ? MELEE_REACH*3 : MELEE_REACH;
  if(dist >= (f.size+e.size+reach)*(f._dcChain?DC_CHAIN_MUL:1)) return;   // ⛓️ tầm quật xích +15%
  {
    _frBiteSilent=true;   // dùng tiếng quật riêng thay cho tiếng hit mặc định
    try{ e.takeDamage(DC_CHAIN_DMG, f); } finally { _frBiteSilent=false; }
    playSample('dc_chain',1.0);   // ➰ tiếng quật trúng
    f.cooldown=DC_CHAIN_CD;
    f._dcWhipT=7; f._dcWhipX=e.x; f._dcWhipY=e.y; f._dcWhipSide=(f._dcWhipSide||1)*-1; f._dcRgHold=DC_RG_HOLD;
  }
}
// 1 đoạn dây xoắn (cắt dải sợi dây trên ảnh) vẽ dọc theo chuỗi điểm — dài ngắn bao nhiêu cũng kéo giãn theo
function _dcCord(pts, cw, hotA){
  const im=DC_CORD_IMG; if(!im.complete || !im.naturalWidth || pts.length<2) return;
  if(hotA){ ctx.save(); ctx.lineCap='round'; ctx.lineJoin='round';   // 😡 xích nung đỏ
    for(const [w,al] of [[cw*3.4,0.28],[cw*2.0,0.6]]){ ctx.strokeStyle=`rgba(255,${w>cw*3?40:110},0,${al*hotA})`; ctx.lineWidth=w; ctx.beginPath(); ctx.moveTo(pts[0][0],pts[0][1]); for(let i=1;i<pts.length;i++) ctx.lineTo(pts[i][0],pts[i][1]); ctx.stroke(); }
    ctx.restore(); }
  const W=im.naturalWidth, H=im.naturalHeight, sx=W*DC_CORD_X0, sw=W*(DC_CORD_X1-DC_CORD_X0), TH=H*DC_CORD_Y1;
  let tot=0; for(let i=1;i<pts.length;i++) tot+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
  let acc=0; const dw=cw/0.45;   // dải cắt rộng hơn sợi dây (~45%) → phóng để sợi dây ra đúng bề ngang cw
  ctx.save(); ctx.strokeStyle='rgba(18,18,18,0.92)'; ctx.lineWidth=cw*0.75; ctx.lineJoin='round';   // lõi tối liền mạch dưới lớp dây xoắn → nhìn rõ trên mọi nền
  ctx.beginPath(); ctx.moveTo(pts[0][0],pts[0][1]); for(let i=1;i<pts.length;i++) ctx.lineTo(pts[i][0],pts[i][1]); ctx.stroke(); ctx.restore();
  for(let i=1;i<pts.length;i++){ const a=pts[i-1], b=pts[i], L=Math.hypot(b[0]-a[0],b[1]-a[1]); if(L<0.01) continue;
    const sy=TH*acc/tot, sh=Math.max(1,TH*L/tot); acc+=L;
    ctx.save(); ctx.translate(a[0],a[1]); ctx.rotate(Math.atan2(b[1]-a[1],b[0]-a[0])-Math.PI/2);
    ctx.drawImage(im, sx,sy,sw,sh, -dw/2,0, dw,L+0.6); ctx.restore(); }
}
// tay cầm tam giác, điểm nắm đặt đúng (gx,gy), xoay theo hướng sợi dây đi vào (ang)
function _dcHandle(gx,gy,ang,hw){
  const im=DC_CORD_IMG; if(!im.complete || !im.naturalWidth) return;
  const W=im.naturalWidth, H=im.naturalHeight, y0=H*DC_CORD_Y1, k=hw/W;
  ctx.save(); ctx.translate(gx,gy); ctx.rotate(ang-Math.PI/2);
  ctx.drawImage(im, 0,y0,W,H-y0, -W*DC_GRIP[0]*k, -(H*DC_GRIP[1]-y0)*k, W*k, (H-y0)*k); ctx.restore();
}
// vẽ chuông + dây trong hệ toạ độ RIÊNG của Chud (đã lật/xoay theo thân) — gọi ngay sau khi vẽ thân
function _dcDrawProp(f, dw, dh, toLocal, toWorld){
  const P=(q)=>[-dw/2+q[0]*dw, -dh/2+q[1]*dh];
  const k=_dcFrame(f), dh0=k>=10?dh/DC_RG_MUL:dh, cw=Math.max(2.6, dh0*0.032), hw=dh0*0.11;   // dh0 = cao người chuẩn (khung phẫn nộ vẽ to hơn)
  const hand=DC_HAND[k] ? P(DC_HAND[k]) : null;
  if(!f._dcChain){
    const bi=DC_BELL_IMG; if(!bi.complete || !bi.naturalWidth) return;
    // 🔔 chuông + dây CHỈ hiện khi đang giật (bật ra nhanh lúc bắt đầu với tay, rung xong thì mờ dần biến mất)
    const _want=(f._dcPull || (f._dcShakeT||0)>0) ? 1 : 0; f._dcBellA=(f._dcBellA||0)+(_want-(f._dcBellA||0))*(_want?0.35:0.12);
    const _ba=f._dcBellA; if(_ba<0.02) return;
    ctx.save(); ctx.globalAlpha*=_ba;
    const bw=DC_BELL_W*dw*(0.7+0.3*_ba), bh=bw*bi.naturalHeight/bi.naturalWidth;
    const G0=P(DC_REST), BB=[G0[0], G0[1]-DC_CORD_REST*dh];                 // đáy chuông lúc nghỉ
    const piv=[BB[0]+(DC_BELL_PIV[0]-DC_BELL_BOT[0])*bw, BB[1]-(DC_BELL_BOT[1]-DC_BELL_PIV[1])*bh];
    const gripping = !!(f._dcPull && k>=5);
    let grip = gripping ? hand : [G0[0]+Math.sin(tick*0.05)*dh*0.008, G0[1]];
    // 🔔 rung lắc: đúng lúc giật → lắc mạnh tắt dần; lúc đang nắm kéo thì chuông nghiêng về phía dây
    let ang=0, jx=0;
    if((f._dcShakeT||0)>0){ const u=1-f._dcShakeT/DC_SHAKE_T, A=0.5*Math.pow(1-u,0.8);
      ang=Math.sin(u*Math.PI*9)*A; jx=Math.sin(u*Math.PI*23)*dh*0.012*(1-u); }
    else if(gripping) ang=Math.max(-0.35,Math.min(0.35,(grip[0]-BB[0])/dh*1.4));
    const ca=Math.cos(ang), sa=Math.sin(ang), rx=BB[0]-piv[0], ry=BB[1]-piv[1];
    const bot=[piv[0]+jx+rx*ca-ry*sa, piv[1]+rx*sa+ry*ca];
    _dcCord([bot,grip], cw);
    _dcHandle(grip[0],grip[1],Math.atan2(grip[1]-bot[1],grip[0]-bot[0]),hw);
    ctx.save(); ctx.translate(piv[0]+jx,piv[1]); ctx.rotate(ang);
    ctx.drawImage(bi, -DC_BELL_PIV[0]*bw, -DC_BELL_PIV[1]*bh, bw, bh); ctx.restore();
    // vòng sóng âm "reng" lan ra 2 bên chuông lúc rung
    if((f._dcShakeT||0)>0){ const u=1-f._dcShakeT/DC_SHAKE_T, cx=piv[0], cy=piv[1]+bh*0.55;
      ctx.save(); ctx.strokeStyle=`rgba(255,236,150,${0.8*(1-u)})`; ctx.lineWidth=Math.max(1.5,dh*0.022);
      for(const kk of [0,0.35]){ const r=bw*(0.45+(u+kk)*0.7);
        ctx.beginPath(); ctx.arc(cx,cy,r,-0.9,0.9); ctx.stroke(); ctx.beginPath(); ctx.arc(cx,cy,r,Math.PI-0.9,Math.PI+0.9); ctx.stroke(); }
      ctx.restore(); }
    const cW=toWorld(piv[0],piv[1]+bh*0.5); f._dcBellW={x:cW[0],y:cW[1],s:bw,fl:!!f._lastFacingLeft};   // để lúc vỡ biết chỗ bắn mảnh
    ctx.restore();
  } else if(k>=10){
    if((f._dcShoutT||0)>0) _dcDrawShout(f, dw, dh, k);   // 😡 đang hét trong dáng cầm 2 xích
    const _hot=0.75+0.25*Math.sin(tick*0.25);
    { const L=f._lastSprite; if(L && L.img && !((f._dcShoutT||0)>0)){ ctx.save(); ctx.globalAlpha=0.14+0.08*Math.sin(tick*0.25);   // người ửng đỏ nhẹ theo nhịp (lúc hét đã có lớp đỏ riêng → không chồng thêm)
        ctx.drawImage(_tintMask(L.img,'#ff1a1a'), L.sx,L.sy,L.sw,L.sh, -dw/2,-dh/2, dw,dh); ctx.restore(); } }
    if(tick%2===0 && battleFreezeTimer<=0){ const w=toWorld(-dw/2+(0.2+Math.random()*0.6)*dw, -dh/2+(0.25+Math.random()*0.7)*dh);   // tàn lửa bốc lên quanh người
      dcRageFx.push({x:w[0],y:w[1],vx:(Math.random()-0.5)*0.5,vy:-0.7-Math.random()*0.9,t:0,T:30+Math.floor(Math.random()*20),r:1.6+Math.random()*2.0}); }
    // 😡 2 dây kiểu Kratos: tay đang quật → dây vụt cong tới địch; tay còn lại (và cả 2 lúc đứng thủ / lấy đà) → dây buông thõng đung đưa
    const H=DC_RG_HAND[k-10], hit=(f._dcWhipT||0)>0, sj=(k===12)?0:(k===14)?1:-1;
    for(let j=0;j<2;j++){ const h=P(H[j]);
      if(hit && j===sj && f._dcWhipX!==undefined){
        const T=toLocal(f._dcWhipX,f._dcWhipY), dx=T[0]-h[0], dy=T[1]-h[1], L=Math.hypot(dx,dy)||1, nx=-dy/L, ny=dx/L;
        const bend=L*0.18*(f._dcWhipSide||1)*(f._dcWhipT/7), pts=[];
        for(let i=0;i<=14;i++){ const u=i/14, a=Math.sin(u*Math.PI)*bend; pts.push([h[0]+dx*u+nx*a, h[1]+dy*u+ny*a]); }
        _dcCord(pts, cw, _hot);
      } else {
        const sw=Math.sin(tick*0.07+j*1.9)*0.25, L=dh0*0.36*DC_CHAIN_MUL, pts=[];   // xích buông thõng dài thêm 15%
        for(let i=0;i<=8;i++){ const u=i/8; pts.push([h[0]+Math.sin(sw*u*1.6)*L*u*0.6, h[1]+L*u]); }
        _dcCord(pts, cw, _hot);
      }
    }
  } else if(hand){
    if((f._dcShoutT||0)>0) _dcDrawShout(f, dw, dh, k);
    // ➰ chỉ còn sợi dây: nắm tay cầm, đang quật thì dây vụt cong tới địch, nghỉ thì dây buông thõng đung đưa
    if((f._dcWhipT||0)>0 && f._dcWhipX!==undefined){
      const T=toLocal(f._dcWhipX,f._dcWhipY), dx=T[0]-hand[0], dy=T[1]-hand[1], L=Math.hypot(dx,dy)||1, nx=-dy/L, ny=dx/L;
      const bend=L*0.18*(f._dcWhipSide||1)*(f._dcWhipT/7), pts=[];
      for(let i=0;i<=14;i++){ const u=i/14, a=Math.sin(u*Math.PI)*bend; pts.push([hand[0]+dx*u+nx*a, hand[1]+dy*u+ny*a]); }
      _dcCord(pts, cw);
      _dcHandle(hand[0],hand[1],Math.atan2(hand[1]-pts[1][1],hand[0]-pts[1][0]),hw);
    } else {
      const sw=Math.sin(tick*0.07)*0.25, L=dh*0.38*DC_CHAIN_MUL, pts=[];   // dây buông thõng dài thêm 15%
      for(let i=0;i<=8;i++){ const u=i/8; pts.push([hand[0]+Math.sin(sw*u*1.6)*L*u*0.6, hand[1]+L*u]); }
      _dcCord(pts, cw);
      _dcHandle(hand[0],hand[1],Math.atan2(hand[1]-pts[1][1],hand[0]-pts[1][0]),hw);
    }
  }
}
// 😡 HÉT THỊNH NỘ: người ửng đỏ dần + tia hét toả ra từ đầu (nhịp đập) + dấu 💢 nảy lên cạnh đầu
function _dcDrawShout(f, dw, dh, k){
  const T=f._dcShoutMax||1, u=1-f._dcShoutT/T, inA=Math.min(1,u/0.15), outA=Math.min(1,(1-u)/0.2), A=inA*outA;
  const L=f._lastSprite;
  if(L && L.img){ ctx.save(); ctx.globalAlpha=A*(0.2+0.125*(1+Math.sin(tick*0.6)));   // đỏ đập 0.2↔0.45, không phủ kín mặt
    ctx.drawImage(_tintMask(L.img,'#ff1a1a'), L.sx,L.sy,L.sw,L.sh, -dw/2,-dh/2, dw,dh); ctx.restore(); }
  const rg=k>=10, md=rg?DC_RG_MOUTH:DC_MOUTH[k===9?1:0], hx=-dw/2+md[0]*dw, hy=-dh/2+md[1]*dh, dhs=rg?dh/DC_RG_MUL:dh;
  ctx.save(); ctx.lineCap='round';
  for(const ph of [0,0.5]){ const q=((u*3.2+ph)%1);                  // 2 đợt tia nối nhau → cảm giác gào liên tục
    const nL=rg?11:7;
    for(let i=0;i<nL;i++){ const a=(rg ? -Math.PI/2+(i/(nL-1)-0.5)*2.2 : -0.70+(i/6-0.5)*1.22)+Math.sin(i*7.3)*0.05;   // nhìn thẳng: quạt lên trên 2 bên; ngửa mặt: quạt theo hướng mặt
      const r0=dhs*(0.06+q*0.12), r1=r0+dhs*(0.08+0.04*(0.5+0.5*Math.sin(i*3.1)))*(1-q*0.4);
      ctx.globalAlpha=A*(1-q)*0.95; ctx.strokeStyle='#ffffff'; ctx.lineWidth=Math.max(1.4,dhs*0.018)*(1-q*0.6);
      ctx.beginPath(); ctx.moveTo(hx+Math.cos(a)*r0,hy+Math.sin(a)*r0); ctx.lineTo(hx+Math.cos(a)*r1,hy+Math.sin(a)*r1); ctx.stroke(); } }
  // 💢 nảy bật lên rồi đập theo nhịp
  const pop=Math.min(1,u/0.12), sc=(pop<1? pop*1.25 : 1+0.12*Math.sin(tick*0.9)), es=dhs*0.2*sc, ag=rg?DC_RG_ANGER:DC_ANGER;
  ctx.globalAlpha=A; ctx.drawImage(_emojiSprite('💢',128), -dw/2+ag[0]*dw-es/2, -dh/2+ag[1]*dh-es/2, es, es);
  ctx.restore();
}
// mảnh chuông vỡ văng ra (toạ độ sân)
function _dcDraw(){
  if(dcRageFx.length){ ctx.save();
    for(let i=dcRageFx.length-1;i>=0;i--){ const q=dcRageFx[i]; q.t++; if(q.t>=q.T){ dcRageFx.splice(i,1); continue; }
      q.x+=q.vx+Math.sin((q.t+i)*0.25)*0.2; q.y+=q.vy; const u=q.t/q.T, al=(1-u)*(0.7+0.3*Math.sin(q.t*0.8));
      ctx.fillStyle=`rgba(255,${Math.round(170-u*130)},${Math.round(40-u*40)},${al})`; ctx.beginPath(); ctx.arc(q.x,q.y,q.r*(1-u*0.5),0,Math.PI*2); ctx.fill(); }
    ctx.restore(); }
  const bi=DC_BELL_IMG;
  for(let i=dcShards.length-1;i>=0;i--){ const q=dcShards[i];
    q.t++; q.x+=q.vx; q.y+=q.vy; q.vy+=0.28; q.vx*=0.985; q.rot+=q.vr;
    if(q.t>=DC_SHARD_T){ dcShards.splice(i,1); continue; }
    if(!bi.complete || !bi.naturalWidth) continue;
    const bw=q.s, bh=bw*bi.naturalHeight/bi.naturalWidth, R=bw;
    ctx.save(); ctx.globalAlpha=Math.min(1,(DC_SHARD_T-q.t)/20); ctx.translate(q.x,q.y); ctx.rotate(q.rot); if(q.fl) ctx.scale(-1,1);
    ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(Math.cos(q.a0)*R,Math.sin(q.a0)*R);
    const m=(q.a0+q.a1)/2; ctx.lineTo(Math.cos(m)*R*0.55,Math.sin(m)*R*0.55); ctx.lineTo(Math.cos(q.a1)*R,Math.sin(q.a1)*R); ctx.closePath(); ctx.clip();
    ctx.drawImage(bi, -bw*DC_BELL_PIV[0], -bh*0.5, bw, bh); ctx.restore();
  }
}
