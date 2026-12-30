// ===================== 👁️ FRIEND - ELDRITCH APOCALYPSE (anh thiết kế 11/11) =====================
// Friend to gấp 2 (anh hạ 11/11, trước gấp 3), giữ nguyên bộ chiêu Friend (_FR_TYPES). Thêm:
//  • GẦM mỗi 5s: cả sàn rung, 10 đợt sóng âm trong 1.5s, mỗi đợt 20 dame lên MỌI địch trên sân (cả quân triệu hồi) + đẩy lùi nhẹ
//  • 4 GÓC SÂN: địch lại gần góc (vùng nhỏ cỡ Hamster) → bàn tay bóng tối (đúng bộ tay Scared Hamster, _rfArm) thò ra cào 100, mỗi góc hồi 1s
//  • cả sàn phủ đen, chỉ còn sao trời lấp lánh (_voidOn — dùng chung với Scared Hamster)
const FE_ROAR_CD=300, FE_WAVES=10, FE_WAVE_GAP=9, FE_WAVE_DMG=20, FE_PUSH=2.4, FE_CLAW_DMG=100, FE_CLAW_CD=60, FE_CLAW_T=26, FE_CLAW_HIT=11;
let feWaves=[], feClaws=[];
const _feCorner=i=>({x:(i&1)?W:0, y:(i&2)?H:0});
const _feCornerR=()=>62*W/480;
// 💣 (anh 01/12) GẦM MẠNH DẦN: mỗi lần gầm +20 dame / luồng · lần 1 hú thường → lần 2 SÓNG ÂM CHẤN nhanh, vỡ sàn quanh nó →
//    lần 3 BOM VĨ THÚ: đứng tích tụ 2s (cầu đen tím viền đỏ, hạt bị hút vào, nén lại) → bắn vào vị trí địch → VÒM NỔ (khung video mẫu
//    Pinterest 745486544602906327 giây 2.6–4.7, assets/img/friendeldritch/FE_BOOM_00..63) → KẾT LIỄU MỌI ĐỊCH → sàn vỡ hết, chỉ còn mảng giữa nham nhở ~3/4.
//    Gặp Beluga: bom DỪNG ngay trước khi chạm → zoom Beluga, câu cuối → nổ → Beluga tan bụi trong gió nổ.
const FE_BALL_K=3;   // (anh 01/12) quả cầu bom vĩ thú to ×3
const FE_WAVE_UP=20, FE_BOMB_AT=3, FE_BOMB_CHG=300, FE_BOMB_FLY=26, FE_BOOM_N=64, FE_BOOM_TPF=2, FE_BOOM_KILL=30;
// 🧬 (anh 01/12) MỖI LẦN GẦM BIẾN FORM MỚI: gầm 1 → FE_FORM_1 · gầm 2 → FE_FORM_2 · tung bom → FE_FORM_3 (assets/img/friendeldritch/, ảnh anh gửi, đã tách nền)
const FE_FORM=[1,2,3].map(i=>{ const im=new Image(); im._noMask=true; im.onload=()=>{ im._crop={sx:0,sy:0,sw:im.naturalWidth,sh:im.naturalHeight}; }; im._src='assets/img/friendeldritch/FE_FORM_'+i+'.webp'; return im; });
const FE_FORM_T=26;
function _feFormSet(f,n){ f._feForm=n; f._feFormT=FE_FORM_T; const im=FE_FORM[n-1]; if(im && !im.src) im.src=im._src; addShake(5,14); }
function _feFormDraw(f){ const T=f._feFormT||0; if(T<=0) return; const k=1-T/FE_FORM_T, x=f.x, y=f.y, R=f.size*(1.1+2.4*k);   // ✨ loé biến hình: quầng trắng tím nở ra + gai sáng toả
  ctx.save(); ctx.globalCompositeOperation='lighter'; const g=ctx.createRadialGradient(x,y,0,x,y,R); g.addColorStop(0,`rgba(255,255,255,${0.9*(1-k)})`); g.addColorStop(0.4,`rgba(200,110,255,${0.6*(1-k)})`); g.addColorStop(1,'rgba(150,40,255,0)');
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,R,0,6.283); ctx.fill(); ctx.strokeStyle=`rgba(255,230,255,${0.9*(1-k)})`; ctx.lineWidth=f.size*0.035;
  for(let i=0;i<14;i++){ const a=i/14*6.283+_skH(i*2.3)*0.4, r0=f.size*(0.6+0.3*k), r1=r0+f.size*(0.8+1.6*_skH(i*5.7))*(0.3+k); ctx.beginPath(); ctx.moveTo(x+Math.cos(a)*r0,y+Math.sin(a)*r0); ctx.lineTo(x+Math.cos(a)*r1,y+Math.sin(a)*r1); ctx.stroke(); }
  ctx.restore(); }
const FE_BOOM=[], FE_BOOMV=[];   // 📱 (anh 01/12 tối "màn dọc full chứ") FE_BOOMV_* = bản DỌC 1080×1920 dựng từ khung ngang (tools/x/boom-doc.py) — màn dọc phủ kín, màn ngang dùng bản gốc
const _feBoomVert=()=>(_viewH||H)>(_viewW||W);
function _feBoomLoad(){ const L=_feBoomVert()?FE_BOOMV:FE_BOOM, P=_feBoomVert()?'FE_BOOMV_':'FE_BOOM_'; if(!L.length) for(let i=0;i<FE_BOOM_N;i++){ const im=new Image(); im._noMask=true; im.src='assets/img/friendeldritch/'+P+String(i).padStart(2,'0')+'.webp'; L.push(im); } }
function _feMouth(f,tg){ const a=tg?Math.atan2(tg.y-f.y,tg.x-f.x):0; return {x:f.x+Math.cos(a)*f.size*(1+0.32*FE_BALL_K), y:f.y-f.size*0.1+Math.sin(a)*f.size*(0.5+0.2*FE_BALL_K), a}; }   // trước mặt, không che mặt
function _feBombStart(f,foes){ if(typeof cbCine!=='undefined' && cbCine) return false; if(f._nlHost) return false;   // 📺 Larry hoá tạm 5s: không tụ bom (cảnh dài)   // 🌑 đang Chibaku: không tụ bom
  let tg=f.enemy&&!f.enemy.dead?f.enemy:null; if(!tg){ let bd=1e9; for(const u of foes){ const d=Math.hypot(u.x-f.x,u.y-f.y); if(d<bd){ bd=d; tg=u; } } }
  if(!tg) return false; _feBoomLoad(); f._feBomb={ph:'pre',t:0,tg,x:0,y:0,tx:tg.x,ty:tg.y}; playPrioritySample('fe_roar',1.6,1,1.2); return true; }   // 🔊 gầm ngắn lúc biến form 3 (tiếng tích tụ phát lúc BẮT ĐẦU tụ — anh 01/12 tối: trước kia phát sớm, chìm dưới màn vỡ kính)
function _feBombTick(f,foes){ const B=f._feBomb; if(B.ph==='chg'){ if(B._tk===tick) return; B._tk=tick; }   // ⏱️ (09/12) pha tụ đếm ĐÚNG 1 nhịp / tick (hàm bị gọi thêm ở vài nhịp → trước kia nhanh ×1.2, 5s chỉ còn 4.2s)
  B.t++; if(B.ph!=='shat'){ f.vx=0; f.vy=0; } f._frCD=Math.max(f._frCD||0,30);   // 🚶 (anh 12/12) lúc VỠ SANG SÂN MỚI vẫn đi lại bình thường (không đứng im chờ)
  if(B.ph==='pre'){ if(B.t>=FE_FORM_T){ if(ARENA_THEME==='hell'){ B.ph='shat'; B.t=FE_SHAT_T; } else { B.ph='shat'; B.t=0; feShat={st:'snap',f}; } } return; }   // (anh 01/12) biến hình xong → CẢ KHUNG VỠ TAN → sân Huyết Nguyệt
  if(B.ph==='shat'){ if(B.t>=FE_SHAT_T+FE_HELL_WAIT){ f.vx=0; f.vy=0; _feChgStart(f,B); } return; }   // ⏱️ (anh 12/12) sang sân mới 1s là TỤ LUÔN, đứng đâu tụ đó (bỏ pha 'go' đi xuống nửa dưới sân) · cầu tụ TRÊN ĐẦU
  if(B.ph==='chg'){ if(B.tg && !B.tg.dead){ B.tx=B.tg.x; B.ty=B.tg.y; }
    f.x=B.ax; f.y=B.ay; f.size=B.S0*(1+(FE_CHG_HIT-1)*Math.min(1,B.t/40));   // 🧍 (anh 09/12) tụ = ĐỨNG CHẾT 1 chỗ (không bị đẩy dịch) · VÙNG TRÚNG ĐÒN phình ×1.7 theo đuôi mọc (thân + đuôi đều ăn đòn, dễ bị đánh nhất) — hình vẽ bù lại giữ cỡ cũ
    { const M=_feBallPos(f); B.x=M.x; B.y=M.y; }   // cầu bám TRÊN ĐẦU
    { const Cs=[[B.x,B.y,_feBallR(f,B)*1.08]], G=_feHandsGeo(f,B), ww=HM_HAND_META.closing.ww;   // 🧱 (anh 09/12) vùng cầu = TƯỜNG: meme khác không đi xuyên vào
      if(G) for(const h of G){ const mir=h.sd>0?-1:1, ca=Math.cos(h.ang), sa=Math.sin(h.ang); Cs.push([h.wx+ca*166*h.k-sa*mir*50*h.k, h.wy+sa*166*h.k+ca*mir*50*h.k, 140*h.k]);   // + 2 BÀN TAY (anh 09/12 "sao tay xuyên qua meme")
        for(const q of [0.3,0.55,0.8,1]){ const a=(1-q)*(1-q), b=2*q*(1-q), c=q*q; Cs.push([a*h.rx+b*h.mx+c*h.wx, a*h.ry+b*h.my+c*h.wy, ww*h.k*0.55]); } }   // + dọc CÁNH TAY
      for(const v of [...fighters, ..._summonFoes(f.team)]){ if(v===f || v.dead) continue; for(const [cx,cy,cr] of Cs){ const dx=v.x-cx, dy=v.y-cy, d=Math.hypot(dx,dy)||1, m=cr+(v.size||20)*0.5;
        if(d<m){ v.x=cx+dx/d*m; v.y=cy+dy/d*m; const vn=(v.vx||0)*dx/d+(v.vy||0)*dy/d; if(vn<0){ v.vx-=vn*dx/d; v.vy-=vn*dy/d; } } } } }
    if(B.t%60===0 && B.t<FE_BOMB_CHG) playSample('kn_boom_low',0.5,0.6);   // 🔊 (anh 09/12) mỗi giây tụ 1 tiếng nện trầm (nhịp dồn)
    if(B.t===1) playSample('gf_charge',1.0);   // 🔊 (anh 09/12) tiếng charge 5s phát từ nhịp tụ đầu tiên → dâng đều, đỉnh đúng lúc phóng (B.t 300)   // điểm tụ CỐ ĐỊNH (đặt 1 lần lúc bắt đầu), chỉ ngắm theo địch để lúc bắn
    if(B.t%4===0) addShake(Math.min(5,2+Math.floor(B.t/40)),5);
    if(B.t>=FE_BOMB_CHG && !(foes.some(u=>u.type==='beluga' && !u._blLWDone) && _camActive())){ f.size=B.S0; B.ph='boom'; B.t=0; B.tx=B.x; B.ty=B.y; _gfBoomPlay(); addShake(5,120); return; }   // 💥 (anh 12/12 "tụ đủ thì phát nổ luôn, không cần ném") nổ NGAY tại cầu trên đầu · có Beluga (cảnh câu cuối) thì vẫn phóng như cũ
    if(B.t>=FE_BOMB_CHG){ f.size=B.S0; B.ph='fly'; B.t=0; B.x0=B.x; B.y0=B.y; const _bl=foes.some(u=>u.type==='beluga' && !u._blLWDone) && _camActive(); playSample('gf_fire',1.0,_bl?0.3:null); addShake(5,10); } return; }   // 🔊 phóng (dừng chờ Beluga → ngắt tiếng)
  if(B.ph==='fly'){ if(B.paused){ B.t--; return; }   // ⏸️ đang chờ Beluga nói câu cuối (đồng hồ bay đứng yên)
    if(B.skip){ B.skip=false; B.t=FE_BOMB_FLY; }   // ánh loá đã phủ mặt Beluga → cắt thẳng sang nổ
    const k=Math.min(1,B.t/FE_BOMB_FLY), e=k*k; B.x=B.x0+(B.tx-B.x0)*e; B.y=B.y0+(B.ty-B.y0)*e;
    if(!B.lw && (B.t/FE_BOMB_FLY)**2>=0.35){ const bl=foes.find(u=>u.type==='beluga' && fighters.includes(u) && !u.dead && !u._blLWDone);
      if(bl && _camActive()){ B.lw=true; B.paused=true; bl._blLW={t:0,atk:f,bomb:B}; _stopFighterSfx(bl); return; } }
    if(B.t>=FE_BOMB_FLY){ B.ph='boom'; B.t=0; B.x=B.tx; B.y=B.ty; _gfBoomPlay(); addShake(5,120); } return; }   // 🔊 gf_boom: cú chạm → hạ → khựng → cú cháy trắng (1.0s) → đá vụn + rung đất
  if(B.ph==='boom'){ if(B.t===FE_BOOM_KILL*FE_BOOM_TPF){   // ☠️ cháy trắng: KẾT LIỄU MỌI ĐỊCH + vỡ sàn (khuất sau ánh nổ)
      const _ft0=floatTexts.length;
      for(const u of foes){ if(u._blLW){ u._blLW=null; u._blLWDone=true; u._blGone=true; }   // 😱 Beluga: khuất sau cutscene, không cảnh chết
        u.takeDamage(99999,f,false,false,'',null,false,true); if(fighters.includes(u) && !u.dead){ _dlGiet(u,f); u.hp=0; u.takeDamage(1,f,false,false,'',null,false,true); } }
      floatTexts.splice(_ft0);   // (anh 01/12) không hiện số sát thương ảo của đòn kết liễu
      if(!bxIsle){ const K={x:W/2,y:H/2,r:Math.min(W,H)*0.36}; _floorShatter(B.x,B.y,Math.hypot(W,H)*1.1,{n:56,hold:1e6,crack:6,keep:K});
        const sd=(tick*13)%997, P=[]; for(let i=0;i<26;i++){ const an=i/26*6.283, j=0.86+0.26*_skH(sd+i*3.7)+(i%2?-0.06:0.04); P.push([Math.cos(an)*W*0.375*j, Math.sin(an)*H*0.375*j]); }   // mảng giữa NHAM NHỞ ~3/4 sân
        bxIsle={x:K.x,y:K.y,r:K.r,P,sd,f:null}; } }
    if(B.t>=FE_BOOM_N*FE_BOOM_TPF){ f._feBomb=null; f._feBombDone=true; } } }
function _blGlareDraw(){ return; const b=fighters.find(x=>x.type==='beluga' && x._blLW && x._blLW.glare!=null); if(!b) return; const k=Math.min(1,b._blLW.glare/BL_GLARE_T), s0=b.size, x=b.x, y=b.y-s0*0.3;
  ctx.save(); ctx.globalCompositeOperation='color'; ctx.fillStyle=`rgba(120,60,255,${Math.min(1,k*1.6)})`; ctx.fillRect(-W,-H,W*3,H*3);   // cả khung chuyển tông TÍM đơn sắc
  ctx.globalCompositeOperation='screen'; const R=s0*(0.8+5*k*k), g=ctx.createRadialGradient(x,y,0,x,y,R); g.addColorStop(0,`rgba(255,255,255,${0.95*k})`); g.addColorStop(0.35,`rgba(200,160,255,${0.8*k})`); g.addColorStop(1,'rgba(120,60,255,0)');
  ctx.fillStyle=g; ctx.fillRect(x-R,y-R,R*2,R*2);   // quầng sáng nở ra từ mặt
  for(let i=0;i<34;i++){ const hy=y+(_skH(i*3.7+Math.floor(tick/2)*0.37)-0.5)*s0*3.2, L=s0*(2+5*_skH(i*1.9+tick*0.21)), hx=x-L*(0.3+0.5*_skH(i+tick*0.13)), th=(1+3*_skH(i*5.1))*s0*0.02*(0.5+k);
    ctx.fillStyle=`rgba(${i%3?225:255},${i%3?200:255},255,${(0.25+0.5*_skH(i*2.3+tick))*k})`; ctx.fillRect(hx,hy,L,th); }   // vệt sáng NGANG rung giật (luồng sáng thổi qua)
  ctx.restore(); }
// 💣 (anh 09/12) BOM VĨ THÚ NÂNG CẤP — "visual ảo hơn, bom không chìm vào nền, lực + nguy hiểm hơn, tụ 5s có đếm ngược, tụ bằng ĐUÔI, không phủ tối kiểu Maxwell"
//    ĐUÔI = bộ phận RIÊNG mọc ra từ sau lưng (ảnh 1 cái đuôi GPT vẽ đúng nét form 3 → uốn theo đường cong, mọc dần, đung đưa, chóp chụm vào cầu), ảnh form 3 giữ NGUYÊN.
//    CẦU tụ TRÊN ĐẦU (5s, không hiện số — anh bỏ 09/12): lõi plasma 3D Blender (tools/blender/gf_bijuu.py) đổi dần TÍM → TÍM CAM khi gần nổ (anh: "tăng tiến"), luồng chakra xoáy hút vào (Blender),
//    quầng sáng cộng + viền rực (nổi trên nền đỏ, KHÔNG làm tối màn), sét lách tách dày dần , 0.3s cuối nén lại loé trắng.
const FE_BJ={coreV:{n:24,cols:6,src:'FE_BJ_CORE_violet'}, coreF:{n:24,cols:6,src:'FE_BJ_CORE_fire'}, swV:{n:24,cols:6,src:'FE_BJ_SWIRL_violet'}, swF:{n:24,cols:6,src:'FE_BJ_SWIRL_fire'}};
function _feBJLoad(){ for(const k in FE_BJ){ const H=FE_BJ[k]; if(!H.im){ H.im=new Image(); H.im._noMask=true; H.im.src='assets/img/friendeldritch/'+H.src+'.webp'; } } }
function _feBJok(k){ const im=FE_BJ[k].im; return !!(im && im.complete && im.naturalWidth); }
function _feSheet(k,i,x,y,D,al){ const H=FE_BJ[k], im=H.im; if(!_feBJok(k) || al<=0.004) return; const px=im.naturalWidth/H.cols; i=((i%H.n)+H.n)%H.n;
  const ga=ctx.globalAlpha; ctx.globalAlpha=ga*Math.min(1,al); ctx.drawImage(im,(i%H.cols)*px,Math.floor(i/H.cols)*px,px,px,x-D/2,y-D/2,D,D); ctx.globalAlpha=ga; }
const _feS=f=>(f._feBomb&&f._feBomb.S0)||f.size;   // cỡ VẼ gốc của Giant Friend (lúc tụ size bị phình làm vùng trúng đòn)
const FE_CHG_HIT=1.7;   // (anh 09/12) lúc tụ vùng trúng đòn ×1.7 (thân + đuôi)
function _feChgStart(f,B){ B.ph='chg'; B.t=0; B.S0=f.size; B.ax=f.x; B.ay=f.y; const M=_feBallPos(f); B.x=M.x; B.y=M.y; }
function _feBallPos(f){ const S=_feS(f), B=f._feBomb, R=B&&B.ph==='chg'?_feBallR(f,B):S*0.4, top=f._hpTopY!=null?f._hpTopY:f.y-S*1.6; return {x:(B&&B.ax!=null?B.ax:f.x), y:top-S*0.1-R}; }   // (anh 09/12) cầu ngay TRÊN thanh máu 1 đoạn ngắn: đáy cầu cách mép trên khối thanh máu 0.1 cỡ, cầu to dần thì tâm đẩy lên   // trên đầu, CAO hơn thanh máu (form 3 vẽ to 1.2×) · sát mép trên vẫn để cầu ló lên vùng trên sân (không kéo xuống che thanh máu)
function _feBallR(f,B){ const S=_feS(f); if(B.ph==='fly') return S*0.62; const k=Math.min(1,B.t/FE_BOMB_CHG), T=FE_BOMB_CHG, cmp=B.t>T-18?(B.t-(T-18))/18:0;
  return S*(0.1+1.05*Math.pow(k,1.15))*(1-0.12*cmp)*(1+0.03*Math.sin(B.t*0.5)); }   // (anh 09/12) TO DẦN, sắp nổ đường kính ≈ cả thân Giant Friend
const _feMix=(a,b,c)=>a.map((v,i)=>Math.round(v+(b[i]-v)*c)).join(',');
function _feHeat(B){ if(B.ph==='fly') return 1; const k=Math.min(1,B.t/FE_BOMB_CHG); return k<0.3?0:k>0.9?1:(x=>x*x*(3-2*x))((k-0.3)/0.6); }   // 0 tím → 1 tím cam
// 🐾 ĐUÔI: 8 cái (4 mỗi bên), gốc sau lưng → vòng cung ra ngoài → chóp chạm mép cầu. Mọc lần lượt (so le 4 tick), mỗi cái ~0.5s; bắn xong quất theo rồi thu vào.
function _feTailK(B){ if(B.ph==='chg') return 1; if(B.ph==='fly') return B.t<8?1:Math.max(0,1-(B.t-8)/16); return 0; }
// 🖐️ (anh 09/12 tối "form Giant Friend xấu, cho nó mọc ra 2 SHADOW HAND, 2 tay úp lòng vào nhau và bom tụ ở đó · k xài đuôi") — bỏ đuôi.
//    2 cánh tay bóng tối mọc từ VAI (vẽ ĐÈ lên thân → viền trắng thân đứt chỗ tay chui ra, giơ tay ra phía trước), bàn tay 'closing' (tay bóng tối có sẵn, cùng bộ vuốt 4 góc
//    của Giant Friend) dựng đứng 2 bên cầu, lòng bàn tay QUAY VÀO NHAU (tay phải lật gương), ngón cong ôm lấy cầu. Đầu chiêu cầu bé → 2 lòng tay gần chạm nhau; cầu nở to đẩy 2 tay giãn ra.
//    Bàn tay vẽ ĐÈ lên cầu (đang nắm giữ). Phóng bom: tay rút về vai.
// bàn tay: ảnh closing dài 333px, cổ tay ở mép trái, hõm tay cách cổ tay ~190px
function _feHandsGeo(f,B){ if(B.ph!=='chg' && B.ph!=='fly') return null; const kOut=_feTailK(B); if(kOut<=0) return null;
  const S=_feS(f), t=B.ph==='chg'?B.t:FE_BOMB_CHG+B.t, g=Math.min(1,t/28)*kOut, ge=1-Math.pow(1-g,3);
  const fx=B.ax!=null?B.ax:f.x, fy=B.ay!=null?B.ay:f.y, bp=B.ph==='chg'?{x:B.x,y:B.y}:_feBallPos(f), R=B.ph==='chg'?_feBallR(f,B):S*0.62, k=Math.max(S*1.2,R*1.4)/333, out=[];   // bàn tay to theo cầu (≥1.2 thân, ~1.4 bán kính cầu)
  for(const sd of [-1,1]){ const rx=fx+sd*S*0.7, ry=fy-S*0.28;   // gốc tay = vai (đo lưới 09/12)
    const ax=bp.x+sd*(Math.max(R,S*0.28)+25*k), ay=bp.y+190*k, ang=-Math.PI/2-sd*0.22;   // trục bàn tay dựng đứng sát mép cầu, hõm tay (cách cổ tay ~190px ảnh) ngang tâm cầu
    const wx=rx+(ax-rx)*ge, wy=ry+(ay-ry)*ge;
    out.push({sd,rx,ry,wx,wy,ang,k,al:Math.min(1,g*2.5),mx:(rx+wx)/2+sd*S*0.32,my:(ry+wy)/2+S*0.05}); }
  return out; }
function _feHandsArm(f){ const B=f._feBomb; if(!B || !B._xf || f.dead) return; const G=_feHandsGeo(f,B); if(!G) return; const m=HM_HAND_META.closing;
  ctx.save(); ctx.setTransform(B._xf);
  for(const h of G){ const W0={x:h.wx,y:h.wy,a:h.ang}; _hmArmSprite({ax:h.rx,ay:h.ry,trail:[{x:h.rx,y:h.ry},{x:h.mx,y:h.my}],cph:tick*0.05+(h.sd>0?3:0)},W0,m.ww*h.k*0.97,h.al,h.sd>0?7.1:2.3);
    if(B.ph==='fly') _hmBlit(HM_HAND_IMG.closing,m,h.wx,h.wy,h.ang,h.k,h.al,h.sd>0?-1:1); }   // phóng rồi: cầu đã bay đi → tay vẽ luôn ở đây
  ctx.restore(); }
function _feHandsGrip(f,B){ const G=_feHandsGeo(f,B); if(!G) return; const m=HM_HAND_META.closing; for(const h of G) _hmBlit(HM_HAND_IMG.closing,m,h.wx,h.wy,h.ang,h.k,h.al,h.sd>0?-1:1); }   // bàn tay ĐÈ lên cầu
function _feChgDraw(f,B){ const t=B.t, T=FE_BOMB_CHG, k=Math.min(1,t/T), x=B.x, y=B.y, S=_feS(f), u=W/480, cmp=t>T-18?(t-(T-18))/18:0, R=_feBallR(f,B), c=_feHeat(B);
  const hot=_feMix([170,70,255],[255,120,30],c), hot2=_feMix([235,170,255],[255,230,150],c), fr=Math.floor(t/2);
  ctx.save(); ctx.globalCompositeOperation='lighter';   // (quầng sáng + chakra xoáy đã chuyển xuống DƯỚI meme: _feChgGlow)
  if(k>0.08){ const nb=1+Math.floor(k*4), w=Math.floor(t/4); if(t%4<3) for(let b=0;b<nb;b++){ const sd=w*13+b*7.7, an=_skH(sd)*6.283, L=R*(0.9+1.3*_skH(sd+1)), x0=x+Math.cos(an)*R*0.95, y0=y+Math.sin(an)*R*0.95;   // ⚡ sét lách tách quanh cầu
      ctx.beginPath(); ctx.moveTo(x0,y0); for(let s2=1;s2<=6;s2++){ const q=s2/6, off=(_skH(sd+s2*3.1)-0.5)*R*0.5*(1-q*0.3); ctx.lineTo(x0+Math.cos(an)*L*q-Math.sin(an)*off, y0+Math.sin(an)*L*q+Math.cos(an)*off); }
      ctx.strokeStyle=`rgba(${hot},0.9)`; ctx.lineWidth=3.2*u; ctx.stroke(); ctx.strokeStyle=`rgba(${hot2},1)`; ctx.lineWidth=1.3*u; ctx.stroke(); } }
  ctx.restore();
  const cD=R*2/0.76; _feSheet('coreV',fr,x,y,cD,1); _feSheet('coreF',fr,x,y,cD,c);   // 🔴 lõi plasma 3D (cầu chiếm 0.76 ô)
  if(!_feBJok('coreV')){ ctx.fillStyle='#2a0838'; ctx.beginPath(); ctx.arc(x,y,R,0,6.283); ctx.fill(); }
  ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.strokeStyle=`rgba(${hot2},${0.75+0.25*cmp})`; ctx.lineWidth=(2.2+3*cmp)*u; ctx.beginPath(); ctx.arc(x,y,R*1.01,0,6.283); ctx.stroke();   // viền rực
  if(cmp>0){ const g2=ctx.createRadialGradient(x,y,0,x,y,R); g2.addColorStop(0,`rgba(255,255,255,${0.75*cmp})`); g2.addColorStop(0.7,`rgba(255,255,255,${0.45*cmp})`); g2.addColorStop(1,'rgba(255,255,255,0)'); ctx.fillStyle=g2; ctx.beginPath(); ctx.arc(x,y,R,0,6.283); ctx.fill(); }   // nén lại loé trắng — CHỈ trong lòng cầu (anh 09/12: loé rộng làm sáng cánh tay → lộ chỗ nối bàn tay)
  ctx.restore();
  _feHandsGrip(f,B);   // 🖐️ 2 lòng bàn tay ôm cầu (đè lên cầu)
  /* (anh 09/12) BỎ số đếm ngược trên cầu */ }
// 🔆 quầng sáng cộng + chakra xoáy của cầu — vẽ DƯỚI meme (anh 09/12 "lúc bom sáng quá lộ đoạn nối tay với cánh tay"): ánh cộng chỉ thắp NỀN quanh cầu
//    (cầu vẫn nổi trên nền đỏ), không phủ lên cánh tay / bàn tay đen → cánh tay + bàn tay cùng 1 độ đen, không lộ mối nối.
function _feChgGlow(f,B){ const t=B.t, T=FE_BOMB_CHG, k=Math.min(1,t/T), x=B.x, y=B.y, cmp=t>T-18?(t-(T-18))/18:0, R=_feBallR(f,B), c=_feHeat(B), hot=_feMix([170,70,255],[255,120,30],c), fr=Math.floor(t/2);
  ctx.save(); ctx.globalCompositeOperation='lighter';
  const hR=R*(1.9+0.3*k), g=ctx.createRadialGradient(x,y,R*0.6,x,y,hR); g.addColorStop(0,`rgba(${hot},${0.55+0.25*k})`); g.addColorStop(0.45,`rgba(${hot},${0.22+0.12*k})`); g.addColorStop(1,`rgba(${hot},0)`);
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,hR,0,6.283); ctx.fill();   // quầng sáng CỘNG (không tối màn) — chỗ làm bom NỔI trên nền đỏ
  const sA=Math.min(1,t/40)*(1-0.6*cmp), sD=R*2*2.25; _feSheet('swV',fr,x,y,sD,sA*(1-c)); _feSheet('swF',fr,x,y,sD,sA*c);   // 🌀 chakra xoáy hút vào
  ctx.restore(); }
function _feBombDraw(){ _blGlareDraw(); for(const f of fighters) if(f.type==='friendeldritch' && !f.dead) _feFormDraw(f); for(const f of fighters){ const B=f._feBomb; if(!B || f.dead && B.ph!=='boom') continue; const u=W/480;
  if(B.ph==='pre') continue;
  if(B.ph==='chg'){ _feChgDraw(f,B); continue; }
  if(B.ph==='fly'){ const R=_feBallR(f,B), x=B.x, y=B.y, fr=Math.floor((FE_BOMB_CHG+B.t)/2), hot='255,120,30';
    ctx.save(); ctx.globalCompositeOperation='lighter';
    for(let j=8;j>=1;j--){ const q=Math.max(0,Math.min(1,B.t/FE_BOMB_FLY)-j*0.03), tx=B.x0+(B.tx-B.x0)*q*q, ty=B.y0+(B.ty-B.y0)*q*q;   // vệt bay cam
      ctx.fillStyle=`rgba(${hot},${0.06*(9-j)})`; ctx.beginPath(); ctx.arc(tx,ty,R*(1-j*0.06),0,6.283); ctx.fill(); }
    const g=ctx.createRadialGradient(x,y,R*0.6,x,y,R*2.4); g.addColorStop(0,`rgba(${hot},0.7)`); g.addColorStop(1,`rgba(${hot},0)`); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,R*2.4,0,6.283); ctx.fill();
    ctx.restore(); _feSheet('coreF',fr,x,y,R*2/0.76,1); if(!_feBJok('coreF')){ ctx.fillStyle='#ff6a20'; ctx.beginPath(); ctx.arc(x,y,R,0,6.283); ctx.fill(); }
    continue; }
  } }   // 💥 pha nổ = CUTSCENE phủ kín màn (_feBoomScreen), không vẽ trên sân
// 🎬 (anh 01/12 "bắn xong chạm meme là chuyển cảnh, bê nguyên khung cutscene vào") bom chạm meme → cắt sang NGUYÊN KHUNG video mẫu (vòm nổ → cháy trắng), phủ kín khung sàn
function _feBoomScreen(){ const f=fighters.find(x=>x._feBomb && x._feBomb.ph==='boom'); if(!f) return; const B=f._feBomb;
  const vw=_viewW||W, vh=_viewH||H, V=_feBoomVert(); _feBoomLoad(); const im=(V?FE_BOOMV:FE_BOOM)[Math.min(FE_BOOM_N-1,Math.floor(B.t/FE_BOOM_TPF))]; if(!im || !im.naturalWidth) return;
  const k=V?Math.max(vw/im.naturalWidth,vh/im.naturalHeight):Math.min(vw/im.naturalWidth,vh/im.naturalHeight), w=im.naturalWidth*k, h=im.naturalHeight*k;   // dọc: PHỦ KÍN · ngang: trọn khung, viền đen   // trọn khung ngang ở giữa, viền đen trên dưới (kiểu điện ảnh) — phủ kín màn dọc thì bị kéo to, nhoè
  ctx.save(); ctx.setTransform(_ARENA_SS,0,0,_ARENA_SS,0,0); ctx.globalCompositeOperation='source-over'; ctx.globalAlpha=1; ctx.filter='none';
  ctx.fillStyle='#000'; ctx.fillRect(0,0,vw,vh); ctx.drawImage(im,(vw-w)/2,(vh-h)/2,w,h); ctx.restore(); }
// 🩸 (anh 01/12) FORM 3 = ĐỔI SÂN HUYẾT NGUYỆT: biến form 3 xong → CẢ KHUNG VỠ TAN như kính (kiểu Sans: chụp màn hình → nứt từ chỗ Giant Friend → mảnh rơi)
//    → lộ ra sân HUYẾT NGUYỆT (ARENA_THEMES.hell: trăng máu khổng lồ rỉ máu, xích treo, hồ máu sôi + gai địa ngục, mưa máu, sàn đá đỏ thẫm vết máu + khe nứt rực) → nhạc BIG SHOT metal → đứng 2s → mới tụ bom.
//    Sân mới là 1 LỚP SÀN riêng (cùng khối sân, đổi bộ màu + nền) → vỡ sàn / mảnh đảo sau cú nổ tự ăn theo. Hết trận trả lại sân cũ (_feHellReset).
const FE_SHAT_CRACK=10, FE_SHAT_T=72, FE_HELL_WAIT=60;   // vào sân mới 1s sau là tụ bom (anh 12/12; trước 2s)
let feShat=null, _feHellPrev=null, _gfMusSfx=null, _gfBoomSfx=null;
// 💥 (anh 01/12 tối "tiếng vụ nổ không nghe thấy gì") tiếng nổ 4.8s phát RIÊNG: playSample đưa tiếng >3s vào _longSfx → hết trận (đòn nổ kết liễu ở giây 1.0) stopAllLongSfx cắt mất.
//    Giờ hết trận vẫn kêu tới hết file; chỉ ra menu / trận mới mới tắt (stopAllBattleMusic không keepFr / _feHellReset).
function _gfBoomPlay(){ const b=AUDIO_SAMPLES.gf_boom; if(!b) return; Math.random();   // playSample cũ rút 1 số cho biến điệu → vẫn rút để seed đã lọc giữ nguyên trận
  if(_gfBoomSfx){ try{ _gfBoomSfx.pause(); }catch(e){} }
  try{ const a=b.cloneNode(); a.loop=false; a.volume=1; a.playbackRate=1; if(!_playLoud(a,2.0)) _mixRoute(a); a.play().catch(()=>{}); _gfBoomSfx=a; }catch(e){} }   // +6 dB: cú nổ là chỗ TO NHẤT trận (bản trộn video: BG_LEVEL.gf_boom trong render-match)
function _feHellOn(){ if(ARENA_THEME==='hell') return; _feHellPrev=ARENA_THEME; ARENA_THEME='hell';
  _skyCache=null; _floorCache=null; _bgCache=null; _edgeCache=null; _gcEdgeBroken=null; gcEdgeBrk=[]; _gcEdgeSeg={}; _gcEdgeGaps=[]; fdMarks.length=0; flBreaks=[]; _hellCracks=null; }   // sân MỚI nguyên vẹn (viền vỡ / lỗ của sân cũ rơi theo mảnh kính)
function _feHellReset(){ feShat=null; if(_gfMusSfx){ try{ _gfMusSfx.pause(); }catch(e){} _gfMusSfx=null; } if(_gfBoomSfx){ try{ _gfBoomSfx.pause(); }catch(e){} _gfBoomSfx=null; }
  if(_feHellPrev){ ARENA_THEME=_feHellPrev; _feHellPrev=null; _skyCache=null; _floorCache=null; _bgCache=null; _edgeCache=null; _gcEdgeBroken=null; } }
// 🎵 BIG SHOT (Deltarune) metal cover — đoạn cao trào cuối bài, phát 1 lần từ lúc lộ sân mới (anh 01/12 tối thay One-Winged Angel)
function _gfMusStart(){ const b=AUDIO_SAMPLES.gf_bigshot; if(!b) return; if(_gfMusSfx){ try{ _gfMusSfx.pause(); }catch(e){} }
  try{ const a=b.cloneNode(); a.loop=false; a.volume=0.45; a.playbackRate=1; _mixRoute(a); a.play().catch(()=>{}); _gfMusSfx=a; }catch(e){} }   // (anh 01/12 tối "nhạc to thế") 0.9 → 0.45
// 🎞️ CUỐI KHUNG (toạ độ điểm ảnh canvas, gọi cạnh _sxPost)
function _feShatPost(){ const C=ctx.canvas;
  if(feShat && feShat.st==='snap'){ const cv=document.createElement('canvas'); cv.width=C.width; cv.height=C.height; cv.getContext('2d').drawImage(C,0,0);
    const f=feShat.f, M=window._camLastT; let cx=C.width/2, cy=C.height/2; if(M && f){ cx=M.a*f.x+M.c*f.y+M.e; cy=M.b*f.x+M.d*f.y+M.f; }
    const D=Math.hypot(C.width,C.height), sh=[];
    if(window.d3 && d3.Delaunay){ const pts=[[cx,cy]], N=58;
      for(let i=0;i<N;i++){ const a=_skH(i*3+1501)*Math.PI*2, r=Math.pow(_skH(i*7+1502),0.6)*D*0.75; pts.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r]); }
      const vor=d3.Delaunay.from(pts).voronoi([0,0,C.width,C.height]);
      for(let i=0;i<pts.length;i++){ const poly=vor.cellPolygon(i); if(!poly) continue; const P=poly.slice(0,-1), mx=P.reduce((s,p)=>s+p[0],0)/P.length, my=P.reduce((s,p)=>s+p[1],0)/P.length, d=Math.hypot(mx-cx,my-cy)||1;
        sh.push({P,mx,my,vx:(mx-cx)/d*(3+8*_skH(i+1601))+(_skH(i+1602)-0.5)*3,vy:(my-cy)/d*(3+8*_skH(i+1603))-3*_skH(i+1604),vr:(_skH(i+1605)-0.5)*0.14,dl:Math.round(d/D*16)}); } }
    feShat={st:'fall',f,cv,sh,t0:tick,cx,cy};
    _feHellOn(); playSample('se_glass',1.0); playSample('cine_deep_impact',0.9); addShake(8,20); _gfMusStart(); }
  if(feShat && feShat.st==='fall'){ const t=tick-feShat.t0, Z=feShat; ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.globalCompositeOperation='source-over'; ctx.filter='none';
    if(t<FE_SHAT_CRACK){ ctx.drawImage(Z.cv,0,0); const k=t/FE_SHAT_CRACK;   // nứt lan từ chỗ Giant Friend, khe nứt rỉ đỏ
      ctx.lineWidth=Math.max(2,C.width/540); for(const [col,lw] of [['rgba(200,0,0,0.75)',3],[`rgba(255,235,230,${0.5+0.5*k})`,1]]){ ctx.strokeStyle=col; ctx.lineWidth=Math.max(1,C.width/540)*lw;
        for(const s of Z.sh){ if(s.dl>t*2) continue; ctx.beginPath(); s.P.forEach((p,j)=>j?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.closePath(); ctx.stroke(); } } }
    else { const e0=t-FE_SHAT_CRACK, L=FE_SHAT_T-FE_SHAT_CRACK-6;
      for(const s of Z.sh){ const e=Math.max(0,e0-s.dl*0.7), al=Math.max(0,1-e/L); if(al<=0) continue; const sc=1-0.4*Math.min(1,e/40);
        ctx.save(); ctx.globalAlpha=al; ctx.translate(s.mx+s.vx*e,s.my+s.vy*e+0.3*e*e); ctx.rotate(s.vr*e); ctx.scale(sc,sc); ctx.translate(-s.mx,-s.my);
        ctx.beginPath(); s.P.forEach((p,j)=>j?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.closePath(); ctx.save(); ctx.clip(); ctx.drawImage(Z.cv,0,0); ctx.restore();
        ctx.strokeStyle='rgba(255,215,205,0.85)'; ctx.lineWidth=Math.max(1.5,C.width/600); ctx.stroke(); ctx.restore(); }
      if(e0<6){ ctx.fillStyle=`rgba(255,40,30,${0.45*(1-e0/6)})`; ctx.fillRect(0,0,C.width,C.height); } }   // chớp đỏ lúc vỡ
    ctx.restore(); if(t>=FE_SHAT_T) feShat={st:'done',f:Z.f}; } }
// 🌕 NỀN tĩnh (bake 1 lần vào _skyCache) — toạ độ MÀN HÌNH
function _hellSkyStatic(g,vw,vh){ const H_=_skH;
  let gr=g.createLinearGradient(0,vh*0.55,0,vh); gr.addColorStop(0,'rgba(120,0,0,0)'); gr.addColorStop(1,'rgba(160,10,0,0.45)'); g.fillStyle=gr; g.fillRect(0,0,vw,vh);
  const mx=vw*0.5, my=vh*0.115, mr=vw*0.21;   // TRĂNG MÁU khổng lồ trên đỉnh khung
  gr=g.createRadialGradient(mx,my,mr*0.7,mx,my,mr*3); gr.addColorStop(0,'rgba(255,40,20,0.5)'); gr.addColorStop(0.35,'rgba(170,0,0,0.2)'); gr.addColorStop(1,'rgba(90,0,0,0)'); g.fillStyle=gr; g.fillRect(0,0,vw,vh*0.6);
  gr=g.createRadialGradient(mx-mr*0.3,my-mr*0.35,mr*0.1,mx,my,mr); gr.addColorStop(0,'#ff7a5a'); gr.addColorStop(0.5,'#d01a10'); gr.addColorStop(1,'#5e0505'); g.fillStyle=gr; g.beginPath(); g.arc(mx,my,mr,0,6.283); g.fill();
  g.save(); g.beginPath(); g.arc(mx,my,mr,0,6.283); g.clip();
  for(let i=0;i<12;i++){ const a=H_(i+3100)*6.283, r=mr*0.8*Math.sqrt(H_(i+3110)), cr=mr*(0.06+0.13*H_(i+3120)); g.fillStyle='rgba(70,0,0,0.35)'; g.beginPath(); g.arc(mx+Math.cos(a)*r,my+Math.sin(a)*r,cr,0,6.283); g.fill(); }   // miệng hố
  gr=g.createLinearGradient(mx-mr,0,mx+mr,0); gr.addColorStop(0,'rgba(0,0,0,0)'); gr.addColorStop(1,'rgba(30,0,0,0.45)'); g.fillStyle=gr; g.fillRect(mx-mr,my-mr,mr*2,mr*2); g.restore();
  for(let i=0;i<9;i++){ const x=mx+(H_(i+3200)-0.5)*mr*1.5, y0=my+Math.sqrt(Math.max(0,mr*mr-(x-mx)**2))*0.96, L=vh*(0.03+0.09*H_(i+3210)), w=vw*(0.004+0.006*H_(i+3220));   // máu rỉ xuống từ mép dưới trăng
    g.fillStyle='#8a0606'; g.beginPath(); g.moveTo(x-w,y0-w); g.lineTo(x+w,y0-w); g.quadraticCurveTo(x+w*0.6,y0+L*0.6,x+w*0.5,y0+L); g.arc(x,y0+L,w*1.25,0,Math.PI); g.quadraticCurveTo(x-w*0.6,y0+L*0.6,x-w,y0-w); g.closePath(); g.fill(); }
  for(let i=0;i<6;i++){ const y=vh*(0.05+0.05*i), x=vw*H_(i+3300), w=vw*(0.5+0.4*H_(i+3310)), h=vh*0.025;   // mây máu vắt ngang
    gr=g.createRadialGradient(x,y,0,x,y,w*0.5); gr.addColorStop(0,'rgba(25,0,2,0.6)'); gr.addColorStop(1,'rgba(25,0,2,0)'); g.save(); g.translate(x,y); g.scale(1,h/(w*0.5)); g.translate(-x,-y); g.fillStyle=gr; g.beginPath(); g.arc(x,y,w*0.5,0,6.283); g.fill(); g.restore(); }
  const chain=(x,len,sw)=>{ g.save(); g.strokeStyle='#170304'; g.lineWidth=vw*0.006; const n=Math.round(len/(vw*0.03));   // XÍCH treo từ mép trên + móc
    for(let j=0;j<n;j++){ const y=j*vw*0.03, xx=x+Math.sin(j*0.5)*sw; g.beginPath(); if(j%2) g.ellipse(xx,y,vw*0.004,vw*0.018,0,0,6.283); else g.ellipse(xx,y,vw*0.011,vw*0.018,0,0,6.283); g.stroke(); }
    const y=n*vw*0.03, xx=x+Math.sin(n*0.5)*sw; g.lineWidth=vw*0.008; g.beginPath(); g.arc(xx-vw*0.012,y+vw*0.01,vw*0.02,-0.3,Math.PI*0.95); g.stroke(); g.restore(); };
  chain(vw*0.06,vh*0.2,vw*0.01); chain(vw*0.17,vh*0.11,vw*0.006); chain(vw*0.86,vh*0.15,vw*0.008); chain(vw*0.95,vh*0.24,vw*0.01);
  const hz=vh*0.8; gr=g.createLinearGradient(0,hz,0,vh); gr.addColorStop(0,'#5a0404'); gr.addColorStop(0.4,'#8e0b07'); gr.addColorStop(1,'#3a0202'); g.fillStyle=gr; g.fillRect(0,hz,vw,vh-hz);   // HỒ MÁU dưới đáy
  g.fillStyle='rgba(255,120,90,0.35)'; g.fillRect(0,hz,vw,vh*0.003);
  for(let i=0;i<14;i++){ const y=hz+vh*0.012*(i+1)+(vh-hz)*0.6*Math.pow(i/14,1.6); g.fillStyle=`rgba(255,${60+40*H_(i+3400)|0},50,${0.08+0.06*H_(i+3410)})`; g.fillRect(vw*H_(i+3420)*0.6,y,vw*(0.2+0.4*H_(i+3430)),vh*0.002); }   // vệt sáng mặt hồ
  const spike=(x,base,h,w,col)=>{ g.fillStyle=col; g.beginPath(); g.moveTo(x-w,base); g.quadraticCurveTo(x-w*0.25,base-h*0.55,x+w*0.12,base-h); g.quadraticCurveTo(x+w*0.3,base-h*0.5,x+w,base); g.closePath(); g.fill(); };
  for(let L=0;L<2;L++) for(let i=0;i<(L?9:13);i++){ const x=vw*((i+0.3+0.5*H_(i+3500+L*40))/(L?9:13)), base=hz+vh*(L?0.02:0.004), h=vh*(L?0.05+0.06*H_(i+3510):0.025+0.03*H_(i+3520)), w=vw*(L?0.025:0.015);   // GAI địa ngục mọc ven hồ
    spike(x,base,h,w,L?'#140203':'#2a0505'); if(L && H_(i+3530)<0.45){ g.fillStyle='#7a0505'; g.fillRect(x-w*0.06,base-h*0.85,w*0.12,h*0.5); } }   // máu chảy dọc gai
  gr=g.createLinearGradient(0,hz-vh*0.05,0,hz+vh*0.03); gr.addColorStop(0,'rgba(255,40,20,0)'); gr.addColorStop(0.6,'rgba(255,50,20,0.3)'); gr.addColorStop(1,'rgba(255,50,20,0)'); g.fillStyle=gr; g.fillRect(0,hz-vh*0.05,vw,vh*0.08); }
// chuyển động nền (mỗi khung, băm theo tick — KHÔNG Math.random): nhịp tim trăng máu · giọt máu rơi từ trăng · mưa máu xiên · hồ máu sủi bọt · tàn lửa đỏ bốc lên
function _hellSkyAnim(vw,vh){ const t=tick, H_=_skH, mx=vw*0.5, my=vh*0.115, mr=vw*0.21; ctx.save();
  const beat=Math.pow(Math.max(0,Math.sin(t*0.09)),12)+0.6*Math.pow(Math.max(0,Math.sin(t*0.09-0.5)),12);   // thình thịch 2 nhịp
  ctx.globalCompositeOperation='lighter'; let gr=ctx.createRadialGradient(mx,my,mr*0.9,mx,my,mr*1.9); gr.addColorStop(0,`rgba(255,30,10,${0.08+0.22*beat})`); gr.addColorStop(1,'rgba(255,0,0,0)'); ctx.fillStyle=gr; ctx.fillRect(mx-mr*2,my-mr*2,mr*4,mr*4);
  ctx.globalCompositeOperation='source-over';
  for(let i=0;i<9;i++){ const x=mx+(H_(i+3200)-0.5)*mr*1.5, y0=my+Math.sqrt(Math.max(0,mr*mr-(x-mx)**2))*0.96+vh*(0.03+0.09*H_(i+3210)), P=70+Math.round(60*H_(i+3240)), ph=((t+Math.round(H_(i+3250)*P))%P)/P;   // giọt máu rơi
    const y=y0+ph*ph*vh*0.5, r=vw*(0.005+0.004*H_(i+3220)); ctx.globalAlpha=1-ph; ctx.fillStyle='#a00808'; ctx.beginPath(); ctx.ellipse(x,y,r,r*1.5,0,0,6.283); ctx.fill(); }
  ctx.globalAlpha=1; ctx.strokeStyle='rgba(170,10,10,0.42)'; ctx.lineWidth=Math.max(1,vw/420); ctx.beginPath();
  for(let i=0;i<70;i++){ const sp=6+5*H_(i+3600), x=((vw*1.2*H_(i+3610)+t*sp*0.25)%(vw*1.2))-vw*0.1, y=((vh*H_(i+3620)+t*sp)%(vh*1.1))-vh*0.05, L=vh*(0.02+0.02*H_(i+3630)); ctx.moveTo(x,y); ctx.lineTo(x-L*0.25,y-L); }   // mưa máu xiên
  ctx.stroke();
  const hz=vh*0.8; for(let i=0;i<16;i++){ const P=50+Math.round(50*H_(i+3700)), ph=((t+Math.round(H_(i+3710)*P))%P)/P, x=vw*H_(i+3720+Math.floor((t+H_(i+3710)*P)/P)*0.37), y=hz+(vh-hz)*(0.15+0.75*H_(i+3730)), r=vw*0.008*(0.4+ph);   // bọt máu sủi
    ctx.globalAlpha=Math.sin(ph*Math.PI); ctx.strokeStyle='rgba(255,110,90,0.7)'; ctx.lineWidth=1; ctx.beginPath(); ctx.arc(x,y,r,Math.PI,0); ctx.stroke(); }
  ctx.globalCompositeOperation='lighter';
  for(let i=0;i<50;i++){ const sp=0.5+0.9*H_(i+3800), x=((vw*H_(i+3810)+Math.sin(t*0.03+i)*12)%vw+vw)%vw, y=vh-((H_(i+3820)*vh+t*sp)%(vh+10)), a=0.35+0.65*Math.abs(Math.sin(t*0.08+i)); ctx.globalAlpha=a; ctx.fillStyle=i%3?'#ff3a1a':'#ff9a5a'; ctx.fillRect(x,y,2,2); }   // tàn lửa đỏ
  ctx.restore(); }
// 🩸 mặt sàn tĩnh (bake cùng mặt sân, toạ độ WORLD): vết máu loang + khe nứt địa ngục (lõi đỏ rực)
let _hellCracks=null;
function _hellCrackList(){ if(_hellCracks) return _hellCracks; const u=W/480, L=[];
  for(let c=0;c<7;c++){ let x=W*(0.1+0.8*_skH(c*13+4100)), y=H*(0.08+0.84*_skH(c*13+4101)), a=_skH(c*13+4102)*6.283; const P=[[x,y]];
    for(let s=0;s<9;s++){ a+=(_skH(c*13+s+4110)-0.5)*1.3; const st=(18+22*_skH(c*13+s+4120))*u; x+=Math.cos(a)*st; y+=Math.sin(a)*st; P.push([x,y]);
      if(_skH(c*13+s+4130)<0.25){ const b=a+(_skH(c*13+s+4140)<0.5?1:-1)*(0.6+0.5*_skH(c*13+s+4150)); L.push({P:[[x,y],[x+Math.cos(b)*st*1.2,y+Math.sin(b)*st*1.2],[x+Math.cos(b+0.3)*st*2,y+Math.sin(b+0.3)*st*2]],w:0.6}); } }
    L.push({P,w:1}); }
  return _hellCracks=L; }
function _hellCrackPath(g,P){ g.beginPath(); P.forEach((p,j)=>j?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])); }
function _hellFloorStatic(g){ const u=W/480;
  for(let i=0;i<16;i++){ const x=W*_skH(i*7+4200), y=H*_skH(i*7+4201), r=(14+30*_skH(i*7+4202))*u;   // vết máu loang (khô sẫm + ướt đỏ)
    g.fillStyle=_skH(i*7+4203)<0.5?'rgba(110,4,6,0.55)':'rgba(70,2,4,0.6)'; g.beginPath();
    for(let k=0;k<=14;k++){ const a=k/14*6.283, rr=r*(0.7+0.5*_skH(i*31+k+4210)); k?g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr*0.7):g.moveTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr*0.7); } g.closePath(); g.fill();
    for(let k=0;k<5;k++){ const a=_skH(i*31+k+4220)*6.283, d=r*(1.1+0.8*_skH(i*31+k+4230)); g.beginPath(); g.arc(x+Math.cos(a)*d,y+Math.sin(a)*d*0.7,(1.5+3*_skH(i*31+k+4240))*u,0,6.283); g.fill(); }   // giọt bắn
    g.fillStyle='rgba(255,140,130,0.10)'; g.beginPath(); g.ellipse(x-r*0.25,y-r*0.2,r*0.35,r*0.12,-0.3,0,6.283); g.fill(); }   // ánh ướt
  g.lineCap='round'; g.lineJoin='round';
  for(const c of _hellCrackList()){ g.strokeStyle='rgba(0,0,0,0.75)'; g.lineWidth=4.5*u*c.w; _hellCrackPath(g,c.P); g.stroke(); g.strokeStyle='rgba(150,10,5,0.9)'; g.lineWidth=1.8*u*c.w; _hellCrackPath(g,c.P); g.stroke(); } }
// động (toạ độ WORLD, trong lớp sàn): khe nứt rực đỏ theo nhịp tim trăng · máu nhỏ giọt từ gờ trước sân
function _hellFloorAnim(){ const u=W/480, t=tick, beat=Math.pow(Math.max(0,Math.sin(t*0.09)),12)+0.6*Math.pow(Math.max(0,Math.sin(t*0.09-0.5)),12);
  ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.lineCap='round'; ctx.lineJoin='round';
  for(const c of _hellCrackList()){ ctx.strokeStyle=`rgba(255,40,10,${0.18+0.35*beat})`; ctx.lineWidth=6*u*c.w; _hellCrackPath(ctx,c.P); ctx.stroke(); ctx.strokeStyle=`rgba(255,170,90,${0.25+0.5*beat})`; ctx.lineWidth=1.1*u*c.w; _hellCrackPath(ctx,c.P); ctx.stroke(); }
  ctx.globalCompositeOperation='source-over'; const y0=H+43*u;
  for(let i=0;i<12;i++){ const x=W*(0.04+0.92*_skH(i+4300)), P=60+Math.round(50*_skH(i+4310)), ph=((t+Math.round(_skH(i+4320)*P))%P)/P;
    ctx.fillStyle='#8a0606'; const hang=Math.min(1,ph*3); ctx.beginPath(); ctx.ellipse(x,y0+2*u*hang,1.6*u,(2+3*hang)*u,0,0,6.283); ctx.fill();   // giọt đọng lớn dần dưới gờ
    if(ph>0.33){ const e=(ph-0.33)/0.67; ctx.globalAlpha=1-e; ctx.beginPath(); ctx.ellipse(x,y0+6*u+e*e*120*u,1.5*u,2.6*u,0,0,6.283); ctx.fill(); ctx.globalAlpha=1; } }   // rơi xuống vực
  ctx.restore(); }
function _feRoarStep(f,foes){
  { const el=FE_WAVES*FE_WAVE_GAP-f._feRoar; f._feRoar--; f.vx*=0.3; f.vy*=0.3; f._frCD=Math.max(f._frCD||0,20);   // đứng gầm, không lướt
    if(el%FE_WAVE_GAP===0){ const _tr=f._feN||1; feWaves.push({x:f.x,y:f.y,t:0,T:_tr>=2?28:46,R0:f.size*0.9,tier:_tr,sd:tick}); addShake(_tr>=2?5:4,8);
      if(_tr>=2 && el===0){ f._feQuake={t:0}; playSample('se_shockwave',0.9,1.0); }   // 🔊💥 bậc 2 (anh 01/12 "nổ các cạnh sàn"): sóng chấn lan ra PHÁ VIỀN SÂN (như Boxing Cat ≥500), không nứt giữa sân
      if(f.hp<f.maxHp){ const _h=Math.min(50,f.maxHp-f.hp); f.hp+=_h; floatTexts.push(_ftFollow({x:f.x,y:f.y-f.size,text:'+'+_h,color:'#69f0ae',life:40,isDmg:true},f)); }   // 💚 (anh 01/12) mỗi luồng gầm hồi 50 máu
      for(const u of foes()){ u.takeDamage(FE_WAVE_DMG+FE_WAVE_UP*(_tr-1),f);   // +20 dame / luồng mỗi lần gầm
        const dx=u.x-f.x, dy=u.y-f.y, d=Math.hypot(dx,dy)||1;
        if(fighters.includes(u)){ u.vx=(u.vx||0)+dx/d*FE_PUSH; u.vy=(u.vy||0)+dy/d*FE_PUSH; } else { u.x+=dx/d*FE_PUSH*3; u.y+=dy/d*FE_PUSH*3; } } } }
}
function _feTick(f){
  if(f.dead){ if(f._feBomb && f._feBomb.S0) f.size=f._feBomb.S0; return; }
  if(f._feRoarCD===undefined){ f._feRoarCD=f._nlHost?36:180; f._feCornerCD=[0,0,0,0]; f._feRoar=0; for(const im of FE_FORM) if(!im.src) im.src=im._src; _feBoomLoad(); _feBJLoad(); if(fighters.some(x=>x.type==='beluga')) _blCryImg(); }   // nạp sẵn form / cutscene nổ / mèo khóc ngay đầu trận
  if(f._introLock>0) return;
  const foes=()=>[...fighters.filter(o=>o.team!==f.team && !o.dead), ..._summonFoes(f.team)];
  if(f._feFormT>0) f._feFormT--;
  if(f._feQuake){ const Q=f._feQuake, R=++Q.t*Math.hypot(W,H)/40, N=GC_EDGE_N;   // vòng chấn lan tới đâu, đoạn viền (trên / trái / phải) ở đó vỡ
    for(let j=0;j<N;j++){ const a=(j+0.5)*W/N, b=(j+0.5)*H/N; if(Math.hypot(a-f.x,0-f.y)<R) _gcEdgeBreak('t',j,f); if(Math.hypot(0-f.x,b-f.y)<R) _gcEdgeBreak('l',j,f); if(Math.hypot(W-f.x,b-f.y)<R) _gcEdgeBreak('r',j,f); }
    if(R>Math.hypot(W,H)*1.1) f._feQuake=null; }
  if(f._feBomb){ _feBombTick(f,foes()); return; }   // 💣 đang tích tụ / bay / nổ: không làm gì khác (anh 12/12: thử cho gầm lúc tụ → gầm giết hết trước khi bom nổ → anh bỏ)
  // 🔊 GẦM
  if(f._feRoar>0) _feRoarStep(f,foes);
  else if(--f._feRoarCD<=0 && !((f._frDashT||0)>0)){ f._feRoarCD=FE_ROAR_CD; const _n=(f._feN||0)+1;
    if(_n>=FE_BOMB_AT && !f._feBombDone && _feBombStart(f,foes())){ f._feN=_n; _feFormSet(f,3); return; }   // 💣 lần gầm thứ 3: BOM VĨ THÚ (form 3)
    f._feN=Math.min(_n,FE_BOMB_AT-1+ (f._feBombDone?1:0)); if(f._feN<=2 && (f._feForm||0)<f._feN) _feFormSet(f,f._feN); f._feRoar=FE_WAVES*FE_WAVE_GAP; playPrioritySample('fe_roar',2.0,1,1.5); addShake(5,FE_WAVES*FE_WAVE_GAP); }   // rung ≤5: >5 bật chớp trắng hình vuông cỡ sàn (trên nền đen thành tấm xám)
  _feTenTick(f,foes());   // 🐙 đuôi xúc tu quất địch ở gần
  // 🖐️ tay bóng tối ở 4 góc
  const R=_feCornerR();
  for(let i=0;i<4;i++){ if(f._feCornerCD[i]>0){ f._feCornerCD[i]--; continue; } const c=_feCorner(i);
    let best=null, bd=1e9; for(const u of foes()){ const d=Math.hypot(u.x-c.x,u.y-c.y)-(u.size||20)*0.5; if(d<R && d<bd){ bd=d; best=u; } }
    if(best){ f._feCornerCD[i]=FE_CLAW_CD; feClaws.push({i,owner:f,u:best,t:0,tx:best.x,ty:best.y,seed:i*1.7+tick*0.01}); playSample('se_whoosh_fast',0.45); } }
  for(let k=feClaws.length-1;k>=0;k--){ const c=feClaws[k]; if(c.owner!==f) continue; c.t++;
    if(c.u && !c.u.dead && c.t<FE_CLAW_HIT){ c.tx=c.u.x; c.ty=c.u.y; }   // bám theo con mồi tới lúc cào
    if(c.t===FE_CLAW_HIT && c.u && !c.u.dead){ c.u.takeDamage(FE_CLAW_DMG,f,false,false,'','Blood Batch 1_Sprite'); playSample('hit_heavy',0.55); addShake(4,6); }
    if(c.t>=FE_CLAW_T) feClaws.splice(k,1); }
}
// 💥 ĐÒN LAO NGƯỜI (anh dặn 11/11 — bỏ đuôi xúc tu): địch lại gần → Friend dịch nhẹ người về phía trước VA vào địch, 50 dame cận chiến, rồi lùi về
//    Chỉ dịch HÌNH (offset lúc vẽ), vị trí thật không đổi → không làm rối va chạm / đẩy nhau
const FE_TEN_DMG=50, FE_TEN_CD=36, FE_TEN_OUT=5, FE_TEN_T=14;
function _feTenTick(f,foes){ if(f._feTenCD>0) f._feTenCD--;
  const T=f._feTen; if(T){ T.t++;
    if(T.t===FE_TEN_OUT && T.u && !T.u.dead && Math.hypot(T.u.x-f.x,T.u.y-f.y)<f.size*1.6+(T.u.size||20)){ T.u.takeDamage(FE_TEN_DMG,f); addShake(3,5);
      if(fighters.includes(T.u)){ T.u.vx=(T.u.vx||0)+Math.cos(T.a)*3.2; T.u.vy=(T.u.vy||0)+Math.sin(T.a)*3.2; } else { T.u.x+=Math.cos(T.a)*8; T.u.y+=Math.sin(T.a)*8; } }   // húc ĐẨY LÙI nhẹ (anh dặn 11/11)
    if(T.t>=FE_TEN_T) f._feTen=null; return; }
  if(f._feTenCD>0 || (f._frDashT||0)>0 || (f._feRoar||0)>0) return;
  let best=null, bd=1e9; for(const u of foes){ const d=Math.hypot(u.x-f.x,u.y-f.y)-(u.size||20); if(d<f.size*0.75 && d<bd){ bd=d; best=u; } }
  if(best){ const a=Math.atan2(best.y-f.y,best.x-f.x); f._feTen={t:0,u:best,a}; f._feTenCD=FE_TEN_CD; playSample('se_whoosh_fast',0.35); } }
function _feLungeOff(f){ const T=f._feTen; if(!T) return [0,0]; const k=T.t<=FE_TEN_OUT?Math.sin(T.t/FE_TEN_OUT*Math.PI/2):1-((T.t-FE_TEN_OUT)/(FE_TEN_T-FE_TEN_OUT))**1.5, d=f.size*0.4*k;   // lao nhanh tới, lùi chậm về
  return [Math.cos(T.a)*d, Math.sin(T.a)*d]; }
// DƯỚI meme: sóng âm lan trên sàn
function _feDrawUnder(){ for(const f of fighters){ const B=f.type==='friendeldritch' && !f.dead && f._feBomb; if(!B || (B.ph!=='chg' && B.ph!=='fly')) continue;
    if(B.ph==='chg'){ const k=Math.min(1,B.t/FE_BOMB_CHG), S=_feS(f), c=_feHeat(B), hot=_feMix([170,70,255],[255,120,30],c);   // 🔆 quầng sáng dội xuống sàn quanh chân (cộng sáng, không tối)
      ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.translate(f.x,f.y+S*0.55); ctx.scale(1,0.38); const g=ctx.createRadialGradient(0,0,0,0,0,S*2.6); g.addColorStop(0,`rgba(${hot},${0.45*k})`); g.addColorStop(1,`rgba(${hot},0)`);
      ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,S*2.6,0,6.283); ctx.fill(); ctx.restore(); }
    B._xf=ctx.getTransform(); if(B.ph==='chg') _feChgGlow(f,B); }   // _xf = toạ độ sân, để cánh tay bóng tối vẽ ngay sau thân (_feHandsArm)
  if(!feWaves.length) return; const u=W/480, Rmax=Math.hypot(W,H);
  ctx.save(); ctx.globalCompositeOperation='lighter';
  for(let i=feWaves.length-1;i>=0;i--){ const w=feWaves[i]; w.t++; if(w.t>=w.T){ feWaves.splice(i,1); continue; }
    const k=w.t/w.T, e=1-Math.pow(1-k,2), r=w.R0+(Rmax-w.R0)*e, a=(1-k)*(w.str||1), bw=(34*(1-k)+12)*u*((w.tier||1)>=2?1.3:1);   // 🔊 (anh 10/12) sóng âm ĐỎ: chỉ 1 dải đỏ mềm (KHÔNG nét vòng) — phần "gợn nước" là bóp méo khung ở _feRoarPost
    const g=ctx.createRadialGradient(w.x,w.y,Math.max(0,r-bw),w.x,w.y,r+bw*0.6); g.addColorStop(0,'rgba(255,20,10,0)'); g.addColorStop(0.72,`rgba(255,38,22,${0.3*a})`); g.addColorStop(1,'rgba(255,20,10,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(w.x,w.y,r+bw*0.6,0,6.283); ctx.fill(); }
  ctx.restore(); }
// 🌊 (anh 10/12 "sóng âm đỏ, lan toả kiểu GỢN NƯỚC BÓP MÉO, không phải vòng tròn") — bóp méo CẢ khung theo từng đợt gầm (VfxGL.post):
//    mỗi đợt = 1 vành đẩy ra + 1 vành kéo vào ngay sau → gợn như mặt nước; lấy 2 đợt mới nhất (shader nhận tối đa 4 vành). Gọi cuối lớp thế giới.
function _feRoarPost(){ if(!feWaves.length || !window.VfxGL || !VfxGL.post) return; const T=ctx.getTransform(), sc=Math.hypot(T.a,T.b)||1, u=W/480, Rmax=Math.hypot(W,H), sh=[];
  for(const w of feWaves.slice(-2)){ const k=w.t/w.T, e=1-Math.pow(1-k,2), r=w.R0+(Rmax-w.R0)*e, a=(1-k)*(w.str||1), p=T.transformPoint(new DOMPoint(w.x,w.y));
    sh.push({x:p.x,y:p.y,r:r*sc,w:24*u*sc,str:15*u*sc*a}); sh.push({x:p.x,y:p.y,r:Math.max(1,r-46*u)*sc,w:16*u*sc,str:-8*u*sc*a}); }
  const cv=ctx.canvas, o=VfxGL.post(cv,{shocks:sh}); if(!o) return;
  ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.drawImage(o,0,0,cv.width,cv.height); ctx.restore(); }
// TRÊN meme: tay bóng tối thò ra từ góc + vết cào
function _feDrawTop(){ _feBombDraw(); if(typeof _wzHpTop==='function' && fighters.some(o=>o._feBomb && !o.dead)) _wzHpTop();   // 🩸 (anh 11/12) tụ bom: 2 cánh tay + bàn tay ôm cầu nằm SAU thanh máu (không đâm xuyên lên trên thanh)
  if(!feClaws.length) return; const u=W/480;
  for(let k=feClaws.length-1;k>=0;k--){ const o=feClaws[k].owner; if(!o || o.dead || o._cbHide) feClaws.splice(k,1); }   // 🖐️ (11/12) chủ đã chết / bị phong ấn → tay góc sân không còn treo lại
  for(const c of feClaws){ const C=_feCorner(c.i), cx=(c.i&1)?1:-1, cy=(c.i&2)?1:-1, rx=C.x+cx*34*u, ry=C.y+cy*34*u;
    const reach=c.t<FE_CLAW_HIT?Math.pow(c.t/FE_CLAW_HIT,0.7):1-Math.max(0,(c.t-FE_CLAW_HIT-3)/(FE_CLAW_T-FE_CLAW_HIT-3)), hx=rx+(c.tx-rx)*reach, hy=ry+(c.ty-ry)*reach, ang=Math.atan2(hy-ry,hx-rx);
    const pose=c.t<FE_CLAW_HIT-2?'lunge':c.t<FE_CLAW_HIT+3?'slap':'retreat', al=Math.min(1,c.t/3)*Math.min(1,(FE_CLAW_T-c.t)/4);
    if(typeof _rfArm==='function') _rfArm(rx,ry,hx,hy,ang,pose,0.3*u,c.seed,cx>0,al);
    if(c.t>=FE_CLAW_HIT && c.t<FE_CLAW_HIT+10){ const q=(c.t-FE_CLAW_HIT)/10; ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.translate(c.tx,c.ty); ctx.rotate(ang+0.6); ctx.lineCap='round';   // ✴️ 3 vết cào
      for(let j=-1;j<=1;j++){ const L=26*u*(0.6+0.4*q); ctx.strokeStyle=`rgba(170,60,255,${0.55*(1-q)})`; ctx.lineWidth=7*u*(1-q); ctx.beginPath(); ctx.moveTo(-L,j*7*u); ctx.lineTo(L,j*7*u+4*u); ctx.stroke();
        ctx.strokeStyle=`rgba(255,235,255,${1-q})`; ctx.lineWidth=2*u; ctx.beginPath(); ctx.moveTo(-L,j*7*u); ctx.lineTo(L,j*7*u+4*u); ctx.stroke(); }
      ctx.restore(); } } }
// 🌑 NỀN HƯ KHÔNG (Friend Eldritch + Scared Hamster, anh dặn 11/11): nền canvas NGOÀI sàn đen tuyền, chỉ còn sao lấp lánh (nền cũ nhạt làm lộ chỗ nối tay) — SÀN GIỮ NGUYÊN MÀU
function _voidOn(){ if(ARENA_THEME==='hell') return false; return fighters.some(f=>f && (f.type==='scaredhamster' || f.type==='friendeldritch')); }   // 🩸 sân Huyết Nguyệt (form 3) có trời riêng
function _voidSky(vw,vh){ ctx.fillStyle='#030208'; ctx.fillRect(0,0,vw,vh); ctx.save(); ctx.globalCompositeOperation='lighter';
  for(let i=0;i<150;i++){ const x=vw*_skH(i+7040), y=vh*_skH(i+7540), sp=0.02+0.05*_skH(i+8040), ph=_skH(i+8540)*6.28, tw=0.5+0.5*Math.sin(tick*sp+ph), a=0.08+0.8*tw*tw*tw, r=0.6+1.2*_skH(i+9040);
    ctx.fillStyle=`rgba(225,220,255,${a})`; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
    if(r>1.5 && a>0.6){ ctx.strokeStyle=`rgba(210,200,255,${(a-0.6)*1.2})`; ctx.lineWidth=0.7; ctx.beginPath(); ctx.moveTo(x-r*4,y); ctx.lineTo(x+r*4,y); ctx.moveTo(x,y-r*4); ctx.lineTo(x,y+r*4); ctx.stroke(); } }
  ctx.restore(); }
