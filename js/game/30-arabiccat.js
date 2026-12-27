// ===================== 🧞 ARABIC CAT =====================
// Hết hồi 3s (đếm từ lúc thần đèn BIẾN MẤT) → bật nhạc + gọi thần đèn hiện cạnh mèo trong 2s. Mỗi lần gọi thần đèn tung ĐÚNG 1 chiêu:
//   20%      → 🐔 biến địch thành GÀ 3s (con gà của Wind Guy): chạy lung tung, không đánh / không dùng skill được
//   còn lại  → theo khoảng cách: địch XA → ⚡ bắn tia sét từ tay (100) · địch GẦN → 👊 gọi nắm đấm khổng lồ đấm văng (150)
// Thần đèn chui ra từ VÒI cây đèn mèo đang xoa, đuôi nối dải khói vào vòi (kiểu Genie Disney), hết lượt chui ngược vào đèn.
// Mục tiêu = f.enemy (gần nhất, TÍNH CẢ quân triệu hồi có máu) — gà/sét/đấm đều dính lên quân triệu hồi như meme thường.
const AR_MOVES=['bolt','punch','chicken','stone','minis'];   // ⚡ sét · 👊 nắm đấm · 🐔 hoá gà · 🗿 hoá tượng · 🧞🗡️ gọi 2 thần đèn nhỏ — chia ĐỀU 20%
const AR_MINI_HP=100, AR_MINI_DMG=75,   /* anh dặn 5/11: mọi dame Arabic Cat +50% */ AR_MINI_HEAL=50, AR_MINI_IMG=new Image(); AR_MINI_IMG.src='assets/img/arabiccat/AR_MINIGENIE_IMG.webp';   // 🧞 thần đèn nhỏ cầm mã tấu (kiếm user gửi, đã bỏ bàn tay người) — quay mặt PHẢI
// 🧞 THẦN ĐÈN NHỎ — vẽ "sống": thân (ảnh genie không kiếm) + KIẾM TÁCH RIÊNG cầm ở tay phải.
//   thân lơ lửng nhấp nhô, đuôi uốn lượn như khói (cắt lát ngang, lệch theo sóng), người nghiêng theo đà lao tới;
//   chém = giơ kiếm lấy đà → bổ xuống kèm vệt chém sáng → thu về. To hơn bản cũ 15%, kiếm to hơn 20%.
const AR_MINI_BODY=new Image(); AR_MINI_BODY.src='assets/img/arabiccat/AR_MINI_BODY.webp';
const AR_MINI_SWORD=new Image(); AR_MINI_SWORD.src='assets/img/arabiccat/AR_MINI_SWORD.webp';
const AR_MINI_VIS=1.15, AR_MINI_SWORD_VIS=1.2;
const AR_MINI_PAW=[0.78,0.47], AR_MINI_GRIP=[0.622,0.904];   // tay phải trên ảnh thân · chỗ cầm trên ảnh kiếm (đều theo tỉ lệ)
function _arDrawMini(k){
  const B=AR_MINI_BODY, Sw=AR_MINI_SWORD; if(!B.naturalWidth || !Sw.naturalWidth) return false;
  if(k._arPh==null) k._arPh=Math.random()*10;
  const t=performance.now()/1000+k._arPh;
  const bh=k.size*2*AR_MINI_VIS, bw=bh*B.naturalWidth/B.naturalHeight, face=k._facingRight===false?-1:1;
  const spd=Math.hypot(k.vx||0,k.vy||0), at=k._atkTimer>0 ? 1-k._atkTimer/18 : -1;
  const E=(x)=>1-Math.pow(1-Math.max(0,Math.min(1,x)),3);
  ctx.save(); ctx.translate(k.x, k.y+Math.sin(t*3.2)*k.size*0.09);
  ctx.scale(face,1);
  if((k._spawnT||0)>0){ const q=1-k._spawnT/20, pop=Math.max(0.1,q<0.7?q/0.7*1.15:1.15-(q-0.7)/0.3*0.15); ctx.scale(pop,pop); }
  // nghiêng người: lao tới thì chúi về trước, chém thì vặn người theo nhát kiếm
  let rot=Math.min(0.2,spd*0.045)+Math.sin(t*1.7)*0.04;
  if(at>=0) rot+= at<0.2 ? -0.16*E(at/0.2) : -0.16+0.42*Math.sin(Math.min(1,(at-0.2)/0.5)*Math.PI*0.5)*(at<0.7?1:1-(at-0.7)/0.3);
  ctx.rotate(rot);
  if(at>=0.2 && at<0.45){ const q=(at-0.2)/0.25; ctx.scale(1+0.08*Math.sin(q*Math.PI),1-0.06*Math.sin(q*Math.PI)); }
  // 🗡️ kiếm (vẽ TRƯỚC thân để chuôi khuất sau nắm tay)
  const px=(AR_MINI_PAW[0]-0.5)*bw, py=(AR_MINI_PAW[1]-0.5)*bh;
  const sh=bh/AR_MINI_VIS*0.46*AR_MINI_SWORD_VIS, swd=sh*Sw.naturalWidth/Sw.naturalHeight;
  let sa=Math.sin(t*2.4)*0.12;   // đung đưa nhẹ lúc bay
  const WIND=-0.55, TIP0=-1.367;   // góc lấy đà · hướng mũi kiếm gốc (so với tay cầm, sau khi lật)
  if(at>=0){ if(at<0.2) sa=WIND*E(at/0.2); else if(at<0.5) sa=WIND+(1.6-WIND)*E((at-0.2)/0.3); else sa=1.6*(1-E((at-0.5)/0.5)); }
  if(at>=0.2 && at<0.75){   // ✨ vệt chém lưỡi liềm bám đường mũi kiếm: mỏng ở đuôi, dày dần về phía mũi
    const a0=TIP0+WIND, a1=TIP0+Math.min(sa,1.6), R=sh*0.93, fa=at<0.5?1:1-(at-0.5)/0.25, N=18;
    if(a1-a0>0.05){ ctx.save(); ctx.globalCompositeOperation='lighter';
      const pts=(r0,k)=>{ const out=[]; for(let i=0;i<=N;i++){ const u=i/N, a=a0+(a1-a0)*u; out.push([px+Math.cos(a)*R*(1-k*u),py+Math.sin(a)*R*(1-k*u)]); } return out; };
      for(const [k,c,al] of [[0.38,'110,190,255',0.28],[0.12,'235,250,255',0.75]]){   // từng đoạn mờ dần về phía đuôi
        const o=pts(0,0), inn=pts(0,k);
        for(let i=0;i<N;i++){ const u=(i+1)/N; ctx.fillStyle=`rgba(${c},${al*fa*u*u})`; ctx.beginPath();
          ctx.moveTo(o[i][0],o[i][1]); ctx.lineTo(o[i+1][0],o[i+1][1]); ctx.lineTo(inn[i+1][0],inn[i+1][1]); ctx.lineTo(inn[i][0],inn[i][1]); ctx.closePath(); ctx.fill(); } }
      ctx.restore(); } }
  ctx.save(); ctx.translate(px,py); ctx.rotate(sa); ctx.scale(-1,1);   // ảnh kiếm gốc chĩa lên-TRÁI → lật cho chĩa lên-PHẢI (về phía trước mặt)
  ctx.drawImage(Sw, -AR_MINI_GRIP[0]*swd, -AR_MINI_GRIP[1]*sh, swd, sh); ctx.restore();
  // 🧞 thân: nửa trên đứng yên, nửa dưới (đuôi khói) uốn lượn — cắt lát ngang rồi lệch mỗi lát theo sóng
  const N=36, iw=B.naturalWidth, ih=B.naturalHeight;
  for(let i=0;i<N;i++){ const v=i/N, y=-bh/2+v*bh, sy=v*ih;
    const w=v<0.45?0:Math.pow((v-0.45)/0.55,1.4), off=Math.sin(t*4.2-v*7)*bw*0.09*w+(spd>0.5?-Math.min(1,spd/3)*bw*0.1*w:0);
    ctx.drawImage(B,0,sy,iw,ih/N+1,-bw/2+off,y,bw,bh/N+0.6); }
  ctx.restore();
  return true; }
const AR_STONE_P=0.2, AR_STONE_S=2, AR_STONE_DMG=150, AR_KB_T=20, AR_KB_DECAY=0.9;   // 🗿 hoá tượng 20% · 2s · vỡ ra mất 100 · 👊 bay văng 20 tick, mỗi tick còn 90% tốc
const AR_AFTER_S=0.55;   // ra đòn xong chỉ nán lại 0.25s rồi chui về đèn (0.3s) — không đứng chờ đủ 2s nữa
const AR_CD_S=2.55, AR_GENIE_S=2, AR_CHICK_P=0.2, AR_CHICK_S=3, AR_BOLT_DMG=150, AR_PUNCH_DMG=225, AR_PUNCH_KB=24;   // anh dặn 5/11: dame +50% (sét 100→150, đấm 150→225, tượng vỡ 100→150, thần đèn nhỏ 50→75) · hồi chiêu −15% (3s→2.55s)   // đấm văng 24 > tát Grumpy Cat 18
const AR_NEAR=150, AR_ACT_S=0.6, AR_CHICK_SPD=2.4, AR_GENIE_H=3.45, AR_EMERGE_S=0.35, AR_RETURN_S=0.3;   // AR_NEAR = khe hở giữa 2 thân (px) dưới mức này là "gần" · AR_GENIE_H = cao dáng thường / size mèo
// 🧞 3 dáng thần đèn user gửi (đã canh cùng tỉ lệ theo chỏm mũ vàng): 0 thường · 1 bắn sét (duỗi tay) · 2 phù phép (hai tay)
//    ảnh đã CẮT bỏ khúc đuôi cuộn (mép cắt mờ dần): tail = điểm giữa mép cắt (nối dải khói từ vòi đèn vào), tw = bề rộng đuôi ở đó,
//    td = hướng thân đuôi chạy xuống (để khói đi vào đúng hướng, liền mạch), hand = đầu bàn tay phóng chiêu — px trên ảnh; mọi dáng quay mặt PHẢI
const AR_GN=[
  {src:'assets/img/arabiccat/AR_GN_0.webp', tail:[192,335], tw:30, td:[6,8]},
  {src:'assets/img/arabiccat/AR_GN_1.webp', tail:[166,272], tw:37, td:[8,8], hand:[337,100]},
  {src:'assets/img/arabiccat/AR_GN_2.webp', tail:[165,252], tw:31, td:[4,8], hand:[211,142]}
].map(d=>{ const im=new Image(); im.src=d.src; d.img=im; return d; });
const AR_GN_REF_H=415;   // cao ảnh dáng thường (px) — mốc quy đổi tỉ lệ
// 👊 nắm đấm khổng lồ (cắt từ cánh tay thần đèn + vòng cổ tay vàng kiểu Disney) — mũi bàn tay tip, gốc vòng tay root, quay PHẢI
const AR_FIST_IMG=new Image(); AR_FIST_IMG.src='assets/img/arabiccat/AR_FIST_IMG.webp';
const AR_FIST_TIP=[334,85], AR_FIST_L=1.157, AR_FIST_GO=6, AR_FIST_HOLD=8, AR_FIST_OUT=10;   // dài = 0.95×cao thần đèn · bay tới 6 tick · giữ 8 · rút 10
// vòi đèn thần trong khung xoa đèn (px khung 470×450, crop 33,30,430,417)
const AR_SPOUT=[446,379];
// 🐱 khung ảnh user gửi (thư mục "abaric cat"), đã tách nền + canh cùng cỡ/cùng chân trên khung 470×450:
//   0 avatar · 1 nhìn thẳng · 2 nghiêng phải · 3 nghiêng trái · 4 nghiêng nhắm mắt · 5 thò tay xoa đèn (cây đèn thần vẽ thêm dưới chân)
const AR_FR=[
  'assets/img/arabiccat/AR_FR_0.webp',
  'assets/img/arabiccat/AR_FR_1.webp',
  'assets/img/arabiccat/AR_FR_2.webp',
  'assets/img/arabiccat/AR_FR_3.webp',
  'assets/img/arabiccat/AR_FR_4.webp',
  'assets/img/arabiccat/AR_FR_5.webp'
].map(src=>{ const im=new Image(); im._noMask=true; im.onload=()=>{ im._crop={sx:33,sy:30,sw:430,sh:417}; }; im.src=src; return im; });   // crop = khung bao chung cả 6 ảnh
const AR_SWAY=[2,1,3,1,4,1,3,1], AR_SWAY_S=0.3077, AR_SWAY_PH=0.26;   // 💃 lắc theo nhịp trống bài (đo: ~98 BPM, mỗi móc đơn 0.308s, phách đầu ở 0.26s)
function _arFrame(f){ if(f._arGenie) return 5;   // 🪔 đang xoa đèn gọi thần đèn
  const m=f._arMusic;   // bám ĐÚNG thời gian bài đang phát → lắc khớp nhịp, nhạc dừng/phát tiếp vẫn khớp
  const k = (m && !m.paused && m.currentTime>0) ? Math.floor((m.currentTime-AR_SWAY_PH)/AR_SWAY_S) : Math.floor((f._arSwayT||0)/(AR_SWAY_S*_egTps()));
  return AR_SWAY[((k%AR_SWAY.length)+AR_SWAY.length)%AR_SWAY.length]; }
// 🎵 nhạc lắc lư: phát lặp suốt lúc đi lại; xoa đèn gọi thần đèn thì TẠM DỪNG, thần đèn đi rồi phát TIẾP đoạn đang dở
function _arMusicOn(f){ const m=f._arMusic;
  if(m){ if(m.paused) m.play().catch(()=>{}); return; }
  if(f._arMusicMade) return;   // mỗi trận tạo 1 lần — hết trận bị tắt (stopAllBattleMusic) thì KHÔNG tự bật lại
  const a=AUDIO_SAMPLES['ar_music']; if(!a) return;
  try{ const c=a.cloneNode(); c.loop=true; c.volume=0.9; _mixRoute(c); c.play().catch(()=>{}); f._arMusic=c; f._arMusicMade=true; }catch(e){} }
function _arTick(f){
  const tps=_egTps();
  if(f.dead){ _arEnd(f,false); return; }
  if(_arIsChick(f) || _arIsStone(f)){ if(f._arGenie) _arEnd(f,true); return; }
  if(!f._arPrewarm){ f._arPrewarm=true;   // 🧱 dựng sẵn lớp xi măng cho avatar địch lúc rảnh (lần đầu dựng ~0.1s — tránh khựng hình đúng lúc hoá tượng)
    const _rq=window.requestIdleCallback||(cb=>setTimeout(cb,300));
    _rq(()=>{ for(const o of fighters) if(o.team!==f.team){ const im=avatarImgs[o.slotIdx]; if(im && im.naturalWidth) try{ _arCement(im); }catch(e){} } }, {timeout:1500}); }   // 🐔🗿 đang là gà / tượng → không gọi được thần đèn, thần đèn đang ra thì biến mất
  const g=f._arGenie;
  if(!g){
    f._arSwayT=(f._arSwayT||0)+1; _arMusicOn(f);
    if(f._arCD===undefined) f._arCD=Math.round(AR_CD_S*tps);
    if(--f._arCD>0) return;
    const e=f.enemy; if(!e || e.dead || !(e.hp>0) || f._isHardCC()){ f._arCD=0; return; }   // đang choáng thì chưa gọi được
    const kind = AR_MOVES[Math.floor(Math.random()*AR_MOVES.length)];   // 🎲 các đòn chia ĐỀU, không phụ thuộc khoảng cách
    f._arGenie={t:0,kind,e,act:false,parts:[],burst:false};
    if(f._arMusic) try{ f._arMusic.pause(); }catch(e){}   // 🔇 thò tay xoa đèn → tắt nhạc
    return;
  }
  g.t++; const s=g.t/tps;
  let e=g.e; if(!e || e.dead || !(e.hp>0)) e=g.e=f.enemy;   // mục tiêu chết giữa chừng → đổi sang địch gần nhất
  const P=_arGeniePose(f,g);
  if(!g.act && s>=AR_ACT_S){ g.act=true; g.actT=g.t; g.endS=s+AR_AFTER_S;
    if(e && !e.dead && e.hp>0){
      if(g.kind==='bolt'){   // ⚡ tia sét từ bàn tay thần đèn thẳng tới địch
        const seed=Array.from({length:48},()=>Math.random());
        lightningBolts.push({pts:_genLightPts(P.hand[0],P.hand[1],e.x,e.y,seed,5,0),branches:[],life:22,maxLife:22,red:false});
        e.takeDamage(AR_BOLT_DMG,f); playSample('holy_thunder',0.8); addShake(4,6); }
      else if(g.kind==='punch'){   // 👊 gọi nắm đấm khổng lồ từ thần đèn phóng thẳng vào địch
        const x0=P.cx, y0=P.cy, a=Math.atan2(e.y-y0,e.x-x0), es=e.size||20;
        g.fist={t:0,a,x0,y0,x1:e.x-Math.cos(a)*es*0.5,y1:e.y-Math.sin(a)*es*0.5,hit:false}; }
      else if(g.kind==='stone'){ _arStone(e,f); g.spell={t:0,x0:P.hand[0],y0:P.hand[1],x1:e.x,y1:e.y}; }   // 🗿 hoá đá
      else if(g.kind==='minis'){ const sp=_arSummonMinis(f,e,P); g.spell={t:0,x0:P.hand[0],y0:P.hand[1],x1:sp[0],y1:sp[1]}; }   // 🧞🧞 gọi 2 thần đèn nhỏ
      else { _arChicken(e); g.spell={t:0,x0:P.hand[0],y0:P.hand[1],x1:e.x,y1:e.y}; }   // 🐔 phù phép
    } }
  const q=g.fist;
  if(q){ q.t++;
    if(!q.hit && q.t>=AR_FIST_GO){ q.hit=true;   // 💥 nắm đấm tới nơi
      const t=g.e; if(t && !t.dead && t.hp>0 && Math.hypot(t.x-q.x1,t.y-q.y1) < (t.size||20)*2.2){
        t.takeDamage(AR_PUNCH_DMG,f); addShake(9,12); playSample('hit_heavy',1.0);
        _arKnock(t,q.a); } }
    if(q.t>=AR_FIST_GO+AR_FIST_HOLD+AR_FIST_OUT) g.fist=null; }
  if(s>=(g.endS||AR_GENIE_S)) _arEnd(f,true);
}
// vị trí vòi đèn (thế giới) — tính từ khung xoa đèn đang vẽ (_lastSprite), lật theo hướng mặt
function _arSpoutXY(f){ const L=f._lastSprite, side=f._lastShouldFaceLeft?-1:1;
  if(!L || !AR_FR.includes(L.img)) return [f.x+side*f.size*0.9, f.y+f.size*0.75];   // 6 khung chung 1 khung bao → khung nào đang hiện cũng quy ra đúng chỗ vòi
  const C=AR_FR[5]._crop||{sx:33,sy:30,sw:430,sh:417}, fl=(L.fl!==undefined?L.fl:L.flip);
  let lx=-L.dw/2+(AR_SPOUT[0]-C.sx)/C.sw*L.dw; const ly=-L.dh/2+(AR_SPOUT[1]-C.sy)/C.sh*L.dh;
  if(fl) lx=-lx; return [f.x+lx, f.y+ly]; }
// dáng + vị trí thần đèn ở thời điểm hiện tại: chui ra từ vòi (to dần) → lơ lửng phía trên-trước vòi → cuối lượt chui ngược vào đèn
function _arGeniePose(f,g){
  const tps=_egTps(), s=g.t/tps, side=f._lastShouldFaceLeft?-1:1, Hn=f.size*AR_GENIE_H, S=_arSpoutXY(f);
  const ease=u=>1-Math.pow(1-Math.max(0,Math.min(1,u)),3);
  const u=Math.min(ease(s/AR_EMERGE_S), ease(((g.endS||AR_GENIE_S)-s)/AR_RETURN_S));
  const hx=S[0]+side*Hn*0.13, hy=S[1]-Hn*0.24+Math.sin(s*6)*Hn*0.015;   // lơ lửng SÁT đèn (đuôi đã cắt ngắn)
  const T=[S[0]+(hx-S[0])*u, S[1]+(hy-S[1])*u], k=0.08+0.92*u;
  const pose = (g.kind==='bolt' && s>=AR_ACT_S-0.12) ? 1 : ((g.kind==='chicken'||g.kind==='stone'||g.kind==='minis') && s>=AR_ACT_S-0.12) ? 2 : 0, D=AR_GN[pose];
  const gs=Hn/AR_GN_REF_H*k, hd=D.hand||[D.tail[0]+60,D.tail[1]-300];
  return { S, T, side, gs, pose, u, Hn, D,
    hand:[T[0]+side*(hd[0]-D.tail[0])*gs, T[1]+(hd[1]-D.tail[1])*gs],
    cx:T[0]-side*Hn*0.12*k, cy:T[1]-Hn*0.45*k }; }
function _arEnd(f,cd){ if(f._arGenie){ f._arGenie=null; if(cd) f._arCD=Math.round(AR_CD_S*_egTps()); }   // ⏱️ thần đèn biến mất MỚI bắt đầu đếm 3s
  if(!cd && f._arMusic){ _stopLoopAudio(f._arMusic); f._arMusic=null; } }   // chết → tắt hẳn nhạc
// 🐔 hoá gà: meme thường dùng CHUNG this.stun (đã tự chặn di chuyển AI + đánh + skill) + _arChickT riêng để vẽ con gà & cho nó chạy lung tung
function _arChicken(u){
  if(_bmChan(u)) return;   // 🥊 Boxing Cat miễn khống chế
  const T=Math.round(AR_CHICK_S*_egTps());
  u.stun=Math.max(u.stun||0,T); u._arChickT=T; u._arStoneT=0; u._arChH=Math.random()*Math.PI*2; _arLockStart(u);
  spawnParticles(u.x,u.y,'#ffffff',16,false,true); spawnParticles(u.x,u.y,'#ffd54f',10,false,true);
  playSample('wg_chicken',1.0); }
function _arIsChick(u){ return (u._arChickT||0)>0 && (u.stun||0)>0; }
function _arLocked(u){ return !!u && !u.dead && ((u._arStoneT||0)>0 || (u._arChickT||0)>0 || _pdSprawled(u)); }   // 🍌 ngã sõng soài (Poor Dog) cũng khoá hẳn mọi chiêu
function _pdSprawled(u){ const P=u&&u._pdSprawl; return !!P && tick-P.t0<P.dur; }
// trúng phép hoá gà / tượng: huỷ ngay chiêu đang làm dở (đang khoá thì khối skill không chạy nên không tự dọn được)
function _arLockStart(u){
  if(!u || !fighters.includes(u)) return;
  try{ if(u._breakChannels) u._breakChannels(); }catch(e){}
  if(u._ldSawSfx){ _stopLoopAudio(u._ldSawSfx); u._ldSawSfx=null; } u._ldSaw=null; u._ldSpray=null;   // A Lotta Dame Guy
  u._dcPull=null;                                                                                     // Doorbell Chud
  if(u._arGenie) _arEnd(u,true);                                                                      // Arabic Cat (gương)
  u.ricardoDanceTimer=0;                                                                              // Ricardo: dừng nhảy buff
  if(u._ricardoMusic){ try{ u._ricardoMusic.pause(); }catch(e){} u._ricardoMusic=null; }
}
// 🧞🗡️ gọi 2 THẦN ĐÈN NHỎ cầm mã tấu: vật triệu hồi CÓ MÁU (100/con) — dùng chung cơ chế Doge Knight (đi lại / va chạm /
//    ăn dame / dính hiệu ứng / chém cận chiến 50 khi địch lại gần y như meme thường), chỉ khác hình, máu, dame. Hiện ra 2 bên điểm giữa thần đèn ↔ địch.
function _arSummonMinis(f,e,P){
  const mx=P.hand[0]+(e.x-P.hand[0])*0.45, my=P.hand[1]+(e.y-P.hand[1])*0.45, a=Math.atan2(e.y-my,e.x-mx);
  for(const side of [-1,1]){
    const x=Math.max(30,Math.min(W-30, mx+Math.cos(a+Math.PI/2)*40*side)), y=Math.max(30,Math.min(H-30, my+Math.sin(a+Math.PI/2)*40*side));
    dogeKnights.push({ id:'arm_'+Date.now()+'_'+side+'_'+Math.floor(Math.random()*99999), team:f.team, owner:f, arMini:true, dmg:AR_MINI_DMG,
      x, y, hp:AR_MINI_HP, maxHp:AR_MINI_HP, size:34, vx:0, vy:0, cooldown:30, flash:0, dead:false, animTick:0,
      _lastAngle:Math.atan2(e.y-y,e.x-x), _atkTimer:0, burn:0, _maxwellSlowTimer:0, _droolSlowTimer:0, stun:0, _slammed:false, _spawnT:20, type:'dogeknight',
      takeDamage(dmg,attacker,isHuh,isBurn,dotIcon,hitFx){ _summonTakeDamage(this, dmg, attacker, isHuh, isBurn, dotIcon, hitFx); } });
    _arPoof(x,y,34); }   // 💨 bụp khói phân thân kiểu Naruto
  playSample('ar_clone',1.0);
  return [mx,my]; }
// 👊 bay văng do nắm đấm: tự dời thân theo vector văng (giảm dần), KHÔNG qua AI di chuyển (AI kẹp tốc về tốc chạy → mất hết lực văng)
function _arKnock(u,a){
  if(_arIsStone(u)) return;   // 🗿 tượng không bị văng
  if((u.type==='gigachad' && _gcBig(u)) || (u.type==='berserkcat' && u.hp<u.maxHp*BK_UNSTOP_HP)) return;   // miễn đẩy lùi như mọi đòn khác
  const k=(u.type==='chonkydog' && !u._cdgPhase) ? 0.05 : 1;   // Chonky nặng nề: chỉ văng 5%
  u._arKbT=AR_KB_T; u._arKbVx=Math.cos(a)*AR_PUNCH_KB*k; u._arKbVy=Math.sin(a)*AR_PUNCH_KB*k; u.vx=0; u.vy=0; }
function _arKbTick(u){
  u._arKbT--; u.x+=u._arKbVx; u.y+=u._arKbVy; u._arKbVx*=AR_KB_DECAY; u._arKbVy*=AR_KB_DECAY;
  const s=u.size||20, cx=Math.max(s,Math.min(W-s,u.x)), cy=Math.max(s,Math.min(H-s,u.y));
  if(cx!==u.x || cy!==u.y){ u.x=cx; u.y=cy; u._arKbT=0; } }   // chạm tường → dừng bay
// 🗿 hoá tượng đá: đứng im (dùng chung this.stun = không đi/đánh/skill) + _arStoneT; hết giờ thì VỠ ra: mất 100 máu rồi đi lại bình thường
function _arStone(u,src){
  if(_bmChan(u)) return;   // 🥊 Boxing Cat miễn khống chế
  const T=Math.round(AR_STONE_S*_egTps());
  u.stun=Math.max(u.stun||0,T); u._arStoneT=T; u._arStoneMax=T; u._arStoneSrc=src; u._arChickT=0; u.vx=0; u.vy=0; u._arPin=[u.x,u.y]; u._arKbT=0; _arLockStart(u);   // khựng NGAY tại chỗ + huỷ chiêu đang dở
  spawnParticles(u.x,u.y,'#9e9e9e',14,false,true); playSample('ar_stone_on',1.0); }   // 🔊 tiếng hoá đá
function _arIsStone(u){ return (u._arStoneT||0)>0; }
// 📌 TƯỢNG ĐỨNG YÊN TUYỆT ĐỐI: ghim cứng toạ độ lúc bị hoá (mọi lực — va chạm, hút, kéo, văng, nuốt… — đều vô hiệu) tới khi VỠ.
//    Ghim ở 3 chốt: sau toàn bộ vật lý mỗi tick (_arPinAll), đầu Fighter.draw, và _drawUnitHpBar (quân triệu hồi vẽ thanh máu ngay trước thân).
function _arPin(u){ if(!u || !_arIsStone(u)) return; if(!u._arPin) u._arPin=[u.x,u.y]; u.x=u._arPin[0]; u.y=u._arPin[1]; u.vx=0; u.vy=0; u._arKbT=0; if(u._tfSpitT) u._tfSpitT=0; }
function _arPinAll(){ for(const f of fighters) _arPin(f); for(const arr of _hpSummonArrays()) for(const u of arr) _arPin(u); }
function _arStoneTick(u){
  u.vx=0; u.vy=0;
  if(--u._arStoneT>0){ _arPin(u); if(!((u.stun||0)>0)) u.stun=u._arStoneT; return; }   // 🔒 tượng xuyên mọi miễn khống chế
  u._arPin=null; u._arCrack=null;   // vỡ → hết ghim, đi tiếp được
  if((u.stun||0)<=2) u.stun=0;   // 💥 vỡ tượng → cử động lại ngay (không xoá choáng của nguồn khác còn dài hơn)
  const _us=u.size||20;
  for(let i=0;i<26;i++){ const a=Math.random()*Math.PI*2, sp=2+Math.random()*5.5, r=_us*(0.06+Math.random()*0.13), pts=[];   // mảng xi măng góc cạnh
    for(let k=0;k<5+(i%3);k++){ const aa=k/(5+(i%3))*Math.PI*2, rr=r*(0.6+Math.random()*0.5); pts.push([Math.cos(aa)*rr,Math.sin(aa)*rr]); }
    arStoneBits.push({x:u.x+(Math.random()-0.5)*_us,y:u.y+(Math.random()-0.5)*_us,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-2.5,pts,c:Math.random()<0.5?'#a9a49a':'#8e8a82',rot:Math.random()*6,vr:(Math.random()-0.5)*0.4,t:0,T:30+Math.random()*16}); }
  for(let i=0;i<12;i++){ const a=Math.random()*Math.PI*2, sp=0.6+Math.random()*1.6; arStoneBits.push({dust:true,x:u.x+(Math.random()-0.5)*_us*0.8,y:u.y+(Math.random()-0.5)*_us*0.8,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-0.4,r:_us*(0.25+Math.random()*0.25),t:0,T:34+Math.random()*14}); }   // bụi xi măng
  addShake(5,8); playSample('ar_stone_break',1.0);   // 🔊 tiếng đá vỡ
  if(!u.dead && u.hp>0) u.takeDamage(AR_STONE_DMG, u._arStoneSrc||null); }
let arStoneBits=[];
// ✨ THẦN ĐÈN NHỎ BỊ HẠ: tan thành bụi kim tuyến, xoáy rồi bị HÚT về Arabic Cat — đủ ~70% bụi về tới thì hồi cho mèo 50 máu.
//    Mèo đã chết thì bụi chỉ toả ra rồi tan.
let arDust=[];
function _arMiniDust(k){
  const o=k.owner, grp={owner:o,n:0,got:0,healed:false};
  for(let i=0;i<26;i++){ const a=Math.random()*Math.PI*2, sp=1.5+Math.random()*3;
    arDust.push({x:k.x+(Math.random()-0.5)*k.size,y:k.y+(Math.random()-0.5)*k.size,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-1,t:0,delay:8+Math.random()*10,grp,
      c:['#ffe082','#fff59d','#b388ff','#80d8ff'][i%4],r:1.6+Math.random()*2.2,done:false}); grp.n++; }
  spawnParticles(k.x,k.y,'#ffe082',8,false,true); playSample('ar_mini_die',1.0); }   // 🔊 tiếng thần đèn nhỏ bị hạ
function _arDustTick(){
  for(let i=arDust.length-1;i>=0;i--){ const d=arDust[i], o=d.grp.owner; d.t++;
    const alive=o && !o.dead && fighters.includes(o);
    if(d.t<d.delay || !alive){ d.vx*=0.9; d.vy*=0.9; d.x+=d.vx; d.y+=d.vy; if(!alive && d.t>40) arDust.splice(i,1); continue; }
    const dx=o.x-d.x, dy=o.y-d.y, dist=Math.hypot(dx,dy)||1, acc=0.9+d.t*0.02;
    d.vx=d.vx*0.86+dx/dist*acc*1.4+(-dy/dist)*0.6; d.vy=d.vy*0.86+dy/dist*acc*1.4+(dx/dist)*0.6;   // hút về + hơi xoáy
    d.x+=d.vx; d.y+=d.vy;
    if(dist<o.size*0.6){ arDust.splice(i,1); const g=d.grp; g.got++;
      if(!g.healed && g.got>=g.n*0.7){ g.healed=true; const h0=o.hp; o.hp=Math.min(o.maxHp,o.hp+AR_MINI_HEAL);
        _matchStats[o.team].healed+=Math.max(0,o.hp-h0); _healFloat(o.x,o.y,o.size,AR_MINI_HEAL,o); _healSfx(AR_MINI_HEAL); spawnParticles(o.x,o.y,'#ffe082',10,false,true); } } } }
function _arDrawDust(){ if(!arDust.length) return; ctx.save(); ctx.globalCompositeOperation='lighter';
  for(const d of arDust){ const tw=0.6+0.4*Math.sin(d.t*0.7+d.r*3); ctx.globalAlpha=0.95*tw; _arStar(d.x,d.y,d.r*2.2,d.c);
    ctx.globalAlpha=0.35*tw; ctx.fillStyle=d.c; ctx.beginPath(); ctx.arc(d.x,d.y,d.r*2.6,0,Math.PI*2); ctx.fill(); }
  ctx.restore(); }
// 💨 KHÓI PHÂN THÂN kiểu Naruto: đám khói trắng tròn bông bung "bụp" ra rồi tan, vài vệt sáng toả quanh — thân thần đèn nhỏ hiện từ trong khói
let arPoofs=[];
function _arPoof(x,y,s){
  const P={x,y,s,t:0,T:42,puffs:[],rays:[]};
  for(let i=0;i<11;i++){ const a=i/11*Math.PI*2+(Math.random()-0.5)*0.35;   // vành mây: từng cục khói bông bung ra quanh tâm
    P.puffs.push({a,d:0,sp:s*(0.11+Math.random()*0.04),r0:s*0.25,r1:s*(0.5+Math.random()*0.2),T:30+Math.random()*12,up:0.15+Math.random()*0.45,rim:true}); }
  for(let i=0;i<4;i++) P.puffs.push({a:Math.random()*Math.PI*2,d:0,sp:s*0.02,r0:s*0.45,r1:s*0.75,T:16+Math.random()*4,up:0.1});   // lõi khói giữa — tan sớm để lộ thần đèn nhỏ
  for(let i=0;i<10;i++) P.rays.push(i/10*Math.PI*2+Math.random()*0.3);
  arPoofs.push(P); }
function _arPoofTick(){ for(let i=arPoofs.length-1;i>=0;i--){ const P=arPoofs[i]; if(++P.t>=P.T) arPoofs.splice(i,1);
    else for(const p of P.puffs){ p.d+=p.sp*Math.max(0,1-P.t/18); } } }
function _arDrawPoofs(){ if(!arPoofs.length) return; ctx.save();
  for(const P of arPoofs){
    if(P.t<7){ const u=P.t/7; ctx.strokeStyle=`rgba(255,255,255,${0.9*(1-u)})`; ctx.lineWidth=2.2*(1-u)+0.6; ctx.lineCap='round';   // ✨ vệt sáng bung ra
      for(const a of P.rays){ const r0=P.s*(0.5+u*0.8), r1=P.s*(0.9+u*1.4); ctx.beginPath(); ctx.moveTo(P.x+Math.cos(a)*r0,P.y+Math.sin(a)*r0); ctx.lineTo(P.x+Math.cos(a)*r1,P.y+Math.sin(a)*r1); ctx.stroke(); } }
    for(const layer of [0,1,2]) for(const p of P.puffs){ const u=Math.min(1,P.t/p.T); if(u>=1) continue;
      const r=(p.r0+(p.r1-p.r0)*Math.min(1,u*2.4))*(u>0.6?1-(u-0.6)*0.5:1), x=P.x+Math.cos(p.a)*p.d, y=P.y+Math.sin(p.a)*p.d-p.up*P.s*u, al=u<0.5?1:1-(u-0.5)/0.5;
      const ox=p.rim?Math.cos(p.a)*r*0.16:r*0.08, oy=(p.rim?Math.sin(p.a)*r*0.16:0)+r*0.14;
      if(layer===0){ ctx.globalAlpha=0.85*al; ctx.fillStyle='#9eb0ba'; ctx.beginPath(); ctx.arc(x+ox,y+oy,r,0,Math.PI*2); ctx.fill(); }          // bóng xám đổ ra ngoài → mép mây lồi lõm
      else if(layer===1){ ctx.globalAlpha=0.97*al; ctx.fillStyle='#fbfcfd'; ctx.beginPath(); ctx.arc(x,y,r*0.9,0,Math.PI*2); ctx.fill(); }     // mặt khói trắng
      else if(p.rim){ ctx.globalAlpha=0.6*al; ctx.strokeStyle='#cfd8dc'; ctx.lineWidth=1; ctx.beginPath(); ctx.arc(x,y,r*0.9,Math.PI*1.05,Math.PI*1.75); ctx.stroke(); } } }   // nét viền nhẹ phía trên
  ctx.restore(); }
// 🧱 LỚP VỎ XI MĂNG bọc kín đúng hình avatar (cache theo ảnh): bóng thân nở dày ra 1 lớp vỏ, mặt xi măng sần
//    (nhiễu thô + nhiễu mịn), sạn + lỗ rỗ, viền trên-trái sáng / dưới-phải tối cho nổi khối, nét avatar chìm mờ như tượng đúc.
function _arCementFrom(src, detailSrc){
  const W0=src.width, H0=src.height, pad=Math.max(3, Math.round(Math.max(W0,H0)*0.03));
  const c=document.createElement('canvas'); c.width=W0+pad*2; c.height=H0+pad*2; const g=c.getContext('2d');
  for(let k=0;k<16;k++){ const a=k/16*Math.PI*2; g.drawImage(src, pad+Math.cos(a)*pad, pad+Math.sin(a)*pad); }
  g.drawImage(src,pad,pad); g.globalCompositeOperation='source-in'; g.fillStyle='#fff'; g.fillRect(0,0,c.width,c.height); g.globalCompositeOperation='source-over';
  const cw=c.width, ch=c.height, id=g.getImageData(0,0,cw,ch), d=id.data;
  let det=null; if(detailSrc){ const dc=document.createElement('canvas'); dc.width=cw; dc.height=ch; const dg=dc.getContext('2d'); dg.drawImage(detailSrc,pad,pad,W0,H0); det=dg.getImageData(0,0,cw,ch).data; }
  const cs=Math.max(4,Math.round(cw/26)), gw=Math.ceil(cw/cs)+2, gh=Math.ceil(ch/cs)+2, grid=new Float32Array(gw*gh); for(let i=0;i<grid.length;i++) grid[i]=Math.random();
  const e=Math.max(1,Math.round(pad*0.7)), A=(x,y)=> (x<0||y<0||x>=cw||y>=ch) ? 0 : d[(y*cw+x)*4+3];
  const out=new Uint8ClampedArray(d.length);
  for(let y=0;y<ch;y++) for(let x=0;x<cw;x++){ const o=(y*cw+x)*4, a=d[o+3]; if(!a) continue;
    const gx=x/cs, gy=y/cs, ix=gx|0, iy=gy|0, fx=gx-ix, fy=gy-iy;
    const n=(grid[iy*gw+ix]*(1-fx)+grid[iy*gw+ix+1]*fx)*(1-fy)+(grid[(iy+1)*gw+ix]*(1-fx)+grid[(iy+1)*gw+ix+1]*fx)*fy;
    let v=0.66+(n-0.5)*0.2+(Math.random()-0.5)*0.12;
    if(det){ const L=(det[o]*0.3+det[o+1]*0.59+det[o+2]*0.11)/255; if(det[o+3]>20) v+=(L-0.5)*0.22; }   // nét avatar chìm mờ dưới lớp xi măng
    if(!A(x-e,y-e)) v+=0.16; if(!A(x+e,y+e)) v-=0.2;                                                   // nổi khối: mép sáng / mép tối
    out[o]=v*178; out[o+1]=v*172; out[o+2]=v*162; out[o+3]=a; }
  id.data.set(out); g.putImageData(id,0,0);
  g.globalCompositeOperation='source-atop';
  const r0=Math.max(1.2,cw/140), n=Math.round(cw*ch/(r0*r0*90));
  for(let i=0;i<n;i++){ const x=Math.random()*cw, y=Math.random()*ch, r=r0*(0.4+Math.random()*0.9), pore=Math.random()<0.62;
    if(pore){ g.fillStyle='rgba(55,52,48,0.55)'; g.beginPath(); g.arc(x,y,r*0.7,0,Math.PI*2); g.fill(); g.fillStyle='rgba(235,232,225,0.35)'; g.beginPath(); g.arc(x+r*0.35,y+r*0.35,r*0.45,0,Math.PI*2); g.fill(); }   // lỗ rỗ
    else { g.fillStyle=Math.random()<0.5?'rgba(120,114,104,0.55)':'rgba(205,200,190,0.6)'; g.beginPath(); g.ellipse(x,y,r,r*0.7,Math.random()*3,0,Math.PI*2); g.fill(); } }   // sạn
  return {cv:c, pad}; }
function _arCement(img){ return img._arCem || (img._arCem=_arCementFrom(_stickerMask(img), img)); }
let _arCemDisc=null;   // khối xi măng tròn cho quân triệu hồi (không có ảnh avatar chung để bọc theo)
function _arCementDisc(){ if(_arCemDisc) return _arCemDisc; const s=document.createElement('canvas'); s.width=s.height=120; const g=s.getContext('2d');
  g.fillStyle='#fff'; g.beginPath(); for(let i=0;i<14;i++){ const a=i/14*Math.PI*2, r=52+Math.random()*6; g.lineTo(60+Math.cos(a)*r,60+Math.sin(a)*r); } g.closePath(); g.fill();
  return (_arCemDisc=_arCementFrom(s,null)); }
// vẽ lớp xi măng: lúc mới hoá TRÀO PHỦ từ chân lên đầu (0.3s), sắp vỡ thì rung nhẹ; (x0,y0,w,h) = khung đặt cả vỏ
function _arDrawCement(u, C, sx,sy,sw,sh, x0,y0,w,h){
  const tps=_egTps(), el=(u._arStoneMax-u._arStoneT)/tps, pour=Math.min(1, el/0.3);
  ctx.save();
  if(u._arStoneT < tps*0.3){ const k=Math.min(w,h)*0.025; ctx.translate((Math.random()-0.5)*k,(Math.random()-0.5)*k); }   // sắp vỡ: rung
  if(pour<1){ ctx.beginPath(); ctx.rect(x0-2, y0+h*(1-pour), w+4, h*pour+2); ctx.clip(); }
  ctx.drawImage(C.cv, sx,sy,sw,sh, x0,y0,w,h);
  if(pour<1){ ctx.fillStyle='rgba(225,222,214,0.75)'; const yy=y0+h*(1-pour); for(let i=0;i<7;i++){ ctx.beginPath(); ctx.arc(x0+w*(i+0.5)/7, yy+Math.sin(el*30+i)*2, Math.min(w,h)*0.035, 0, Math.PI*2); ctx.fill(); } }   // mép xi măng đang trào
  ctx.restore(); }
// vết nứt lan dần trên lớp xi măng (toạ độ thân, bán kính s): rãnh tối + mép sáng ngay dưới cho có chiều sâu
function _arDrawCracks(u,s){
  const prog=1-(u._arStoneT/(u._arStoneMax||1)); if(prog<0.4) return;
  if(!u._arCrack){ u._arCrack=[]; for(let i=0;i<7;i++){ let x=(Math.random()-0.5)*s*0.3, y=(Math.random()-0.5)*s*0.3; const pts=[[x,y]]; let a=i/7*Math.PI*2+Math.random()*0.6;
      for(let k=0;k<6;k++){ a+=(Math.random()-0.5)*1.1; x+=Math.cos(a)*s*0.15; y+=Math.sin(a)*s*0.15; pts.push([x,y]); } u._arCrack.push(pts); } }
  const grow=Math.min(1,(prog-0.4)/0.5), lw=Math.max(1,s*0.022);
  ctx.save(); ctx.lineCap='round'; ctx.lineJoin='round';
  for(const P of u._arCrack){ const m=Math.max(2,Math.ceil(P.length*grow));
    ctx.strokeStyle='rgba(235,232,224,0.55)'; ctx.lineWidth=lw*0.8; ctx.beginPath(); ctx.moveTo(P[0][0]+lw*0.6,P[0][1]+lw*0.6); for(let k=1;k<m;k++) ctx.lineTo(P[k][0]+lw*0.6,P[k][1]+lw*0.6); ctx.stroke();
    ctx.strokeStyle='rgba(38,35,32,0.9)'; ctx.lineWidth=lw; ctx.beginPath(); ctx.moveTo(P[0][0],P[0][1]); for(let k=1;k<m;k++) ctx.lineTo(P[k][0],P[k][1]); ctx.stroke(); }
  ctx.restore(); }
function _arChickTick(u){   // gọi mỗi tick TRƯỚC khối choáng (khối choáng nhân vận tốc 0.85 rồi mới dời → bù lại)
  if(!((u.stun||0)>0)) u.stun=u._arChickT;   // 🔒 gà xuyên mọi kiểu miễn khống chế: choáng bị ai xoá thì đặt lại tới hết giờ gà
  if(--u._arChickT<=0){ spawnParticles(u.x,u.y,'#ffffff',10,false,true); return; }
  if(Math.hypot(u.vx||0,u.vy||0)>0.3) u._arChH=Math.atan2(u.vy,u.vx);   // dội tường thì quay theo hướng nảy
  if(Math.random()<0.04) u._arChH+=(Math.random()-0.5)*2.4;            // gà chạy loạn: thỉnh thoảng đổi hướng
  u.vx=Math.cos(u._arChH)*AR_CHICK_SPD/0.85; u.vy=Math.sin(u._arChH)*AR_CHICK_SPD/0.85; }
function _arWorldTick(){ for(const arr of _hpSummonArrays()) for(const u of arr){ if(!u || u.dead) continue;   // quân triệu hồi: gà / tượng / bay văng như meme thường
    if((u._arChickT||0)>0) _arChickTick(u); if((u._arStoneT||0)>0){ u._arCrack=u._arCrack||null; _arStoneTick(u); } if((u._arKbT||0)>0) _arKbTick(u); }
  _arPoofTick(); _arDustTick();
  for(let i=arStoneBits.length-1;i>=0;i--){ const b=arStoneBits[i]; b.t++; b.x+=b.vx; b.y+=b.vy; if(b.dust){ b.vx*=0.94; b.vy*=0.94; } else { b.vy+=0.35; b.vx*=0.97; b.rot+=b.vr; } if(b.t>=b.T) arStoneBits.splice(i,1); } }
function _arDraw(){
  // 🐔 quân triệu hồi đang là gà: vẽ con gà đè lên thân
  for(const arr of _hpSummonArrays()) for(const u of arr){ if(!u || u.dead || !_arIsChick(u)) continue;
    const img=WG_CHICKEN_IMGS[Math.floor(Date.now()/90)%5]; if(!img || !img.naturalWidth) continue;
    const d=(u.size||20)*2.3, asp=img.naturalWidth/img.naturalHeight, w=asp>=1?d:d*asp, h=asp>=1?d/asp:d;
    ctx.save(); ctx.translate(u.x,u.y); if((u.vx||0)<0) ctx.scale(-1,1); ctx.drawImage(img,-w/2,-h/2,w,h); ctx.restore(); }
  // 🗿 quân triệu hồi đang là tượng: phủ khối đá + vết nứt lên thân
  for(const arr of _hpSummonArrays()) for(const u of arr){ if(!u || u.dead || !_arIsStone(u)) continue; const s=(u.size||20);
    const C=_arCementDisc(), R=s*1.15; ctx.save(); ctx.translate(u.x,u.y); _arDrawCement(u, C, 0,0,C.cv.width,C.cv.height, -R,-R,R*2,R*2); _arDrawCracks(u,s); ctx.restore(); }
  // mảnh đá vỡ
  if(arStoneBits.length){ ctx.save();
    for(const b of arStoneBits){ const u=b.t/b.T;
      if(b.dust){ ctx.globalAlpha=0.32*(1-u); ctx.fillStyle='#bdb8ae'; ctx.beginPath(); ctx.arc(b.x,b.y,b.r*(1+u*1.4),0,Math.PI*2); ctx.fill(); continue; }
      ctx.globalAlpha=Math.min(1,(b.T-b.t)/10); ctx.save(); ctx.translate(b.x,b.y); ctx.rotate(b.rot);
      ctx.fillStyle=b.c; ctx.beginPath(); b.pts.forEach((p,k)=>k?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.closePath(); ctx.fill();
      ctx.strokeStyle='rgba(60,56,50,0.6)'; ctx.lineWidth=1; ctx.stroke(); ctx.restore(); }
    ctx.restore(); }
  _arDrawPoofs();   // 💨 khói phân thân (vẽ đè lên thần đèn nhỏ vừa hiện)
  _arDrawDust();    // ✨ bụi thần đèn nhỏ bay về mèo
  // 🧞 thần đèn
  for(const f of fighters){ const g=f._arGenie; if(!g || f.dead) continue; _arDrawGenie(f,g); }
}
function _arStar(x,y,r,col){ ctx.fillStyle=col; ctx.beginPath(); for(let i=0;i<8;i++){ const a=i*Math.PI/4, rr=i%2?r*0.32:r; ctx.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr); } ctx.closePath(); ctx.fill(); }
function _arDrawGenie(f,g){
  const P=_arGeniePose(f,g), S=P.S, T=P.T, side=P.side, Hn=P.Hn, s=g.t/_egTps(), D=AR_GN[P.pose], ps=g.parts;
  // ✨ lúc chui ra: bụi khói xanh tím bung khỏi vòi + vòng sáng + kim tuyến vàng xoắn ốc bay lên
  if(!g.burst){ g.burst=true;
    for(let i=0;i<16;i++){ const a=-Math.PI/2+(Math.random()-0.5)*2.6, v=Hn*(0.006+Math.random()*0.012);
      ps.push({k:'puff',x:S[0],y:S[1],vx:Math.cos(a)*v,vy:Math.sin(a)*v-Hn*0.004,r:Hn*(0.03+Math.random()*0.04),t:0,T:30+Math.random()*20,c:Math.random()<0.5?'124,77,255':'64,196,255'}); }
    for(let i=0;i<22;i++) ps.push({k:'spiral',a0:Math.random()*Math.PI*2,t:-i*0.8,T:34,r:Hn*(0.08+Math.random()*0.06),gold:i%3!==0}); }
  if(!g.back && s>=(g.endS||AR_GENIE_S)-AR_RETURN_S){ g.back=true;   // chui ngược vào đèn: phụt khói nhỏ
    for(let i=0;i<10;i++){ const a=Math.random()*Math.PI*2, v=Hn*(0.004+Math.random()*0.008); ps.push({k:'puff',x:S[0],y:S[1],vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:Hn*0.03,t:0,T:24,c:'124,77,255'}); } }
  // 💨 dải khói nối vòi đèn → mép cắt đuôi: ra ngang khỏi vòi, uốn lên rồi đi vào ĐÚNG hướng thân đuôi, nở dần tới ĐÚNG bề rộng
  //    đuôi, cùng màu đuôi → thân thần đèn như mọc liền từ làn khói chứ không phải ảnh dán vào
  const tdl=Math.hypot(D.td[0],D.td[1])||1, dX=side*D.td[0]/tdl, dY=D.td[1]/tdl, Lk=Math.max(8,Math.hypot(T[0]-S[0],T[1]-S[1]))*0.55;
  const C1=[S[0]+side*Hn*0.14*P.u, S[1]-Hn*0.01], C2=[T[0]+dX*Lk, T[1]+dY*Lk], N=30;
  const pt=t=>{ const a=(1-t)**3, b=3*(1-t)**2*t, c=3*(1-t)*t*t, d=t**3; return [a*S[0]+b*C1[0]+c*C2[0]+d*T[0], a*S[1]+b*C1[1]+c*C2[1]+d*T[1]]; };
  const wEnd=(D.tw||30)*0.5*P.gs*1.12, wAt=t=>Hn*0.01+(wEnd-Hn*0.01)*Math.pow(t,1.15);
  ctx.save(); ctx.globalCompositeOperation='lighter';
  for(let i=0;i<=N;i++){ const t=i/N, q=pt(t), w=wAt(t)*1.9; ctx.fillStyle=`rgba(110,130,255,${0.025+0.04*t})`; ctx.beginPath(); ctx.arc(q[0],q[1],w,0,Math.PI*2); ctx.fill(); }   // quầng sáng nhẹ (bớt chói chỗ vòi)
  ctx.restore();
  ctx.save();
  for(let i=0;i<=N;i++){ const t=i/N, q=pt(t), q2=pt(Math.min(1,t+0.02)), nx=-(q2[1]-q[1]), ny=q2[0]-q[0], nl=Math.hypot(nx,ny)||1, wob=Math.sin(s*9-t*12)*wAt(t)*0.25*(1-t);
    const x=q[0]+nx/nl*wob, y=q[1]+ny/nl*wob, w=wAt(t);
    const gr=ctx.createRadialGradient(x-w*0.25,y-w*0.25,0,x,y,w); gr.addColorStop(0,'rgba(196,206,255,0.97)'); gr.addColorStop(0.62,'rgba(142,156,238,0.95)'); gr.addColorStop(1,'rgba(120,134,232,0)');
    ctx.fillStyle=gr; ctx.beginPath(); ctx.arc(x,y,w,0,Math.PI*2); ctx.fill(); }
  ctx.restore();
  // dải lấp lánh chạy dọc khói (từ đèn lên đuôi)
  if(Math.random()<0.7) ps.push({k:'flow',p:0,sp:0.03+Math.random()*0.03,off:(Math.random()-0.5)*1.4,gold:Math.random()<0.6,t:0,T:40});
  // ✦ hạt
  ctx.save(); ctx.globalCompositeOperation='lighter';
  for(let i=ps.length-1;i>=0;i--){ const p=ps[i]; p.t++;
    if(p.k==='puff'){ if(p.t>=p.T){ ps.splice(i,1); continue; } p.x+=p.vx; p.y+=p.vy; p.vx*=0.95; p.vy*=0.95; const u=p.t/p.T;
      ctx.fillStyle=`rgba(${p.c},${0.32*(1-u)})`; ctx.beginPath(); ctx.arc(p.x,p.y,p.r*(1+u*1.6),0,Math.PI*2); ctx.fill(); }
    else if(p.k==='spiral'){ if(p.t>=p.T){ ps.splice(i,1); continue; } if(p.t<0) continue; const u=p.t/p.T, q=pt(Math.min(1,u*1.1)), a=p.a0+u*9;
      _arStar(q[0]+Math.cos(a)*p.r*(1-u*0.5), q[1]+Math.sin(a)*p.r*0.5, Hn*0.022*(1-u*0.6), p.gold?`rgba(255,224,130,${1-u})`:`rgba(128,216,255,${1-u})`); }
    else if(p.k==='flow'){ p.p+=p.sp; if(p.p>=1){ ps.splice(i,1); continue; } const q=pt(p.p), w=wAt(p.p);
      _arStar(q[0]+p.off*w, q[1]+Math.sin(p.t*0.4)*w*0.3, Hn*0.012*(0.6+Math.sin(p.t*0.6)*0.4+0.4), p.gold?'rgba(255,230,150,0.9)':'rgba(200,240,255,0.9)'); }
    else if(p.k==='mag'){ if(p.t>=p.T){ ps.splice(i,1); continue; } p.x+=p.vx; p.y+=p.vy; const u=p.t/p.T; _arStar(p.x,p.y,Hn*0.02*(1-u),p.gold?`rgba(255,215,64,${1-u})`:`rgba(206,147,216,${1-u})`); } }
  // vòng sáng loé ở vòi lúc vừa chui ra
  if(s<0.3){ const u=s/0.3; ctx.strokeStyle=`rgba(160,200,255,${0.8*(1-u)})`; ctx.lineWidth=Hn*0.02*(1-u)+1; ctx.beginPath(); ctx.ellipse(S[0],S[1],Hn*0.3*u,Hn*0.12*u,0,0,Math.PI*2); ctx.stroke(); }
  ctx.restore();
  // 🧞 thân thần đèn (chóp đuôi đặt đúng điểm nối khói)
  if(D.img.complete && D.img.naturalWidth){ ctx.save(); ctx.globalAlpha=Math.min(1,0.25+P.u); ctx.translate(T[0],T[1]); if(side<0) ctx.scale(-1,1); ctx.scale(P.gs,P.gs);
    ctx.drawImage(D.img,-D.tail[0],-D.tail[1]); ctx.restore(); }
  // 🪄 phù phép: chuỗi kim tuyến tím-vàng bay từ tay tới địch
  const sp=g.spell; if(sp && sp.t<12){ sp.t++;
    for(let k=0;k<4;k++){ const u=Math.random(), x=sp.x0+(sp.x1-sp.x0)*u, y=sp.y0+(sp.y1-sp.y0)*u+Math.sin(u*Math.PI)*-Hn*0.12;
      ps.push({k:'mag',x,y,vx:(Math.random()-0.5)*1.5,vy:(Math.random()-0.5)*1.5,t:0,T:22,gold:Math.random()<0.5}); } }
  // 👊 nắm đấm khổng lồ
  const q=g.fist, FI=AR_FIST_IMG;
  if(q && FI.complete && FI.naturalWidth){
    const L=Hn*AR_FIST_L, fs=L/FI.naturalWidth, go=Math.min(1,q.t/AR_FIST_GO), out=Math.max(0,(q.t-AR_FIST_GO-AR_FIST_HOLD)/AR_FIST_OUT);
    const e1=1-Math.pow(1-go,2), x=q.x0+(q.x1-q.x0)*e1, y=q.y0+(q.y1-q.y0)*e1;
    const draw=(xx,yy,al)=>{ ctx.save(); ctx.globalAlpha=al; ctx.translate(xx,yy); ctx.rotate(q.a); if(Math.cos(q.a)<0) ctx.scale(1,-1); ctx.scale(fs,fs); ctx.drawImage(FI,-AR_FIST_TIP[0],-AR_FIST_TIP[1]); ctx.restore(); };
    if(go<1) for(let k=3;k>=1;k--){ const e2=Math.max(0,e1-k*0.12); draw(q.x0+(q.x1-q.x0)*e2, q.y0+(q.y1-q.y0)*e2, 0.18); }   // vệt mờ lúc phóng tới
    draw(x - Math.cos(q.a)*L*0.35*out, y - Math.sin(q.a)*L*0.35*out, 1-out);
    if(q.hit && q.t<AR_FIST_GO+6){ const u=(q.t-AR_FIST_GO)/6; ctx.save(); ctx.strokeStyle=`rgba(255,240,180,${1-u})`; ctx.lineWidth=4*(1-u)+1; ctx.beginPath(); ctx.arc(q.x1,q.y1,Hn*(0.12+0.25*u),0,Math.PI*2); ctx.stroke(); ctx.restore(); }   // vòng va chạm
  }
}
// 🧴 tia xịt đen xám phun từ vòi bình (bình đã nằm sẵn trong ảnh tư thế) vào cổ/ngực — toạ độ khung ảnh, đã lật theo hướng mặt
function _ldDrawSpray(f,img,dw,dh){
  const q=f._ldSpray, k=Math.min(LD_SPRAY_N-1,Math.max(0,q.n-1)), P=LD_SPRAY_POSE[k]; if(!P) return;
  const nw=img.naturalWidth, nh=img.naturalHeight, sx=dw/nw, sy=dh/nh, L=(x,y)=>[-dw/2+x*sx, -dh/2+y*sy];
  const nz=L(P.nz[0],P.nz[1]), to=L(P.to[0],P.to[1]), sa=Math.atan2(to[1]-nz[1],to[0]-nz[0]), dist=Math.hypot(to[0]-nz[0],to[1]-nz[1]);
  if(q.burst>0){   // 💨 nón sương: hạt bắn từ vòi, nở dần, tan khi chạm người
    for(let i=0;i<4;i++){ const T=14+Math.random()*8, a=sa+(Math.random()-0.5)*0.32, sp=dist*(0.85+Math.random()*0.3)/T;
      ldSprayP.push({x:nz[0],y:nz[1],vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,r:(1.6+Math.random()*1.8)*sx*2,t:0,T,f}); } }
  ctx.save();
  for(let i=ldSprayP.length-1;i>=0;i--){ const p=ldSprayP[i]; if(p.f!==f) continue; p.t++; p.x+=p.vx; p.y+=p.vy; if(p.t>=p.T){ ldSprayP.splice(i,1); continue; }
    const u=p.t/p.T; ctx.globalAlpha=0.6*(1-u*u); ctx.fillStyle=u<0.35?'#1e1e1e':'#3d3d3d'; ctx.beginPath(); ctx.arc(p.x,p.y,p.r*(1+u*2.2),0,Math.PI*2); ctx.fill(); }
  ctx.restore();
}
function _ldRR(x,y,w,h,r){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
function _ldSaw(run,cut,chain){
  ctx.lineCap='round'; ctx.lineJoin='round';
  // lam cưa + xích chạy quanh lam
  const bx=102, by=-1, bw=146, bh=22;
  const bg=ctx.createLinearGradient(0,by,0,by+bh); bg.addColorStop(0,'#f5f7f8'); bg.addColorStop(0.5,'#b0bec5'); bg.addColorStop(1,'#78909c');
  _ldRR(bx,by,bw,bh,bh/2); ctx.fillStyle=bg; ctx.fill(); ctx.strokeStyle='#455a64'; ctx.lineWidth=1.5; ctx.stroke();
  ctx.fillStyle='rgba(55,71,79,0.55)'; _ldRR(bx+14,by+bh/2-2,bw-34,4,2); ctx.fill();   // rãnh lam
  ctx.beginPath(); ctx.arc(bx+bw-bh/2,by+bh/2,4,0,Math.PI*2); ctx.fillStyle='#546e7a'; ctx.fill();   // bánh xích đầu lam
  _ldRR(bx-3,by-3,bw+6,bh+6,(bh+6)/2); ctx.setLineDash([5,3.5]); ctx.lineDashOffset=-chain; ctx.strokeStyle='#212121'; ctx.lineWidth=3.6; ctx.stroke();
  ctx.strokeStyle='rgba(220,230,235,0.75)'; ctx.lineWidth=1.2; ctx.lineDashOffset=-chain-2; ctx.stroke(); ctx.setLineDash([]);
  if(run){ ctx.globalAlpha=cut?0.5:0.25; ctx.strokeStyle='#eceff1'; ctx.lineWidth=1; for(let i=0;i<3;i++){ const yy=by-6-i*2.5; ctx.beginPath(); ctx.moveTo(bx+20+Math.random()*30,yy); ctx.lineTo(bx+bw-30+Math.random()*20,yy); ctx.stroke(); } ctx.globalAlpha=1; }   // vệt xích lướt
  // tay cầm sau (vòng đen) + cò ga đỏ
  ctx.strokeStyle='#1b1b1b'; ctx.lineWidth=8; ctx.beginPath(); ctx.moveTo(22,0); ctx.lineTo(-16,0); ctx.quadraticCurveTo(-30,0,-28,14); ctx.quadraticCurveTo(-26,30,12,28); ctx.stroke();
  ctx.fillStyle='#212121'; ctx.fillRect(-8,3,9,6);   // cò ga
  // thân máy ĐỎ (to hơn bản đầu ~20%)
  const og=ctx.createLinearGradient(0,-32,0,42); og.addColorStop(0,'#ff6659'); og.addColorStop(0.5,'#d32f2f'); og.addColorStop(1,'#8e0000');
  _ldRR(10,-31,98,72,15); ctx.fillStyle=og; ctx.fill(); ctx.strokeStyle='#3e0000'; ctx.lineWidth=1.8; ctx.stroke();
  _ldRR(19,-31,76,15,7); ctx.fillStyle='#37474f'; ctx.fill();   // nắp chụp trên
  ctx.strokeStyle='rgba(45,0,0,0.55)'; ctx.lineWidth=2.2; for(let i=0;i<4;i++){ ctx.beginPath(); ctx.moveTo(70+i*7,6); ctx.lineTo(70+i*7,30); ctx.stroke(); }   // khe tản nhiệt
  // bộ giật dây (nắp tròn) + tay nắm chữ T khi chưa giật
  ctx.beginPath(); ctx.arc(LD_STARTER[0],LD_STARTER[1]-2,17,0,Math.PI*2); ctx.fillStyle='#263238'; ctx.fill(); ctx.strokeStyle='#78909c'; ctx.lineWidth=2; ctx.stroke();
  ctx.beginPath(); ctx.arc(LD_STARTER[0],LD_STARTER[1]-2,4,0,Math.PI*2); ctx.fillStyle='#b0bec5'; ctx.fill();
  // tay cầm trước (quai đen vòng qua thân) + tấm chắn tay
  ctx.strokeStyle='#1b1b1b'; ctx.lineWidth=8; ctx.beginPath(); ctx.moveTo(80,40); ctx.quadraticCurveTo(66,-56,114,-38); ctx.stroke();
  ctx.fillStyle='#263238'; ctx.beginPath(); ctx.moveTo(110,-42); ctx.lineTo(121,-38); ctx.lineTo(116,-10); ctx.lineTo(106,-12); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#212121'; ctx.fillRect(94,30,13,9);   // ống xả
}
function _ldDrawProps(f,img,dw,dh){
  if(f._ldSpray){ _ldDrawSpray(f,img,dw,dh); return; }
  const k=LD_FR.indexOf(img), P=LD_POSE[k]; if(!P) { f._ldPuffs=null; return; }
  const q=f._ldSaw; if(!q) return;
  const nw=img.naturalWidth, nh=img.naturalHeight, sx=dw/nw, sy=dh/nh, L=(x,y)=>[-dw/2+x*sx, -dh/2+y*sy];
  const run=q.ph==='run', cut=run && q.cut, tt=performance.now();
  f._ldChain=(f._ldChain||0)+(run?(cut?7:3.5):0);
  const jx=run?(Math.random()-0.5)*(cut?3:1.4):0, jy=run?(Math.random()-0.5)*(cut?3:1.4):0;   // máy nổ rung bần bật
  const g=L(P.g[0]+jx,P.g[1]+jy);
  // dây giật: nối đầu dây có sẵn trong ảnh vào lỗ dây giật của cưa
  if(P.c){ const ca=Math.cos(P.a), sa=Math.sin(P.a), ex=P.g[0]+ca*LD_STARTER[0]-sa*(LD_STARTER[1]-2)*LD_SAW_THICK, ey=P.g[1]+sa*LD_STARTER[0]+ca*(LD_STARTER[1]-2)*LD_SAW_THICK;
    const A=L(P.c[0],P.c[1]), B=L(ex,ey); ctx.save(); ctx.strokeStyle='#eceff1'; ctx.lineWidth=Math.max(1,2.4*sx); ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(A[0],A[1]); ctx.lineTo(B[0],B[1]); ctx.stroke(); ctx.restore(); }
  ctx.save(); ctx.translate(g[0],g[1]); ctx.rotate(P.a); ctx.scale(sx,sy*LD_SAW_THICK);
  if(q.ph==='stow') ctx.globalAlpha=Math.max(0,1-q.t/(LD_T.stow*_egTps()));
  // khói (vẽ SAU cưa, không che lam): xả đều khi máy chạy, phụt đen lúc giật dây, bùng khi nổ máy
  if(run && Math.random()<0.35) f._ldPuffs=(f._ldPuffs||[]).concat([{x:100,y:36,vx:-0.9+Math.random()*0.6,vy:-(0.5+Math.random()),t:0,T:24,r:4+Math.random()*3,dark:false}]);
  const _a0=ctx.globalAlpha;
  if(f._ldPuffs){ for(let i=f._ldPuffs.length-1;i>=0;i--){ const p=f._ldPuffs[i]; p.t++; p.x+=p.vx; p.y+=p.vy; p.vy*=0.97; if(p.t>=p.T){ f._ldPuffs.splice(i,1); continue; }
      const u=p.t/p.T, r=p.r*(1+u*1.6); ctx.globalAlpha=_a0*(1-u)*(p.dark?0.55:0.4); ctx.fillStyle=p.dark?'#5d5d5d':'#e0e0e0'; ctx.beginPath(); ctx.arc(p.x,p.y,r,0,Math.PI*2); ctx.fill(); }
    ctx.globalAlpha=_a0; }
  _ldSaw(run,cut,f._ldChain);
  // tia lửa văng ra ở lam khi đang xẻ
  if(cut){ ctx.strokeStyle='#ffca28'; ctx.lineWidth=1.6; for(let i=0;i<4;i++){ const x0=164+Math.random()*80, y0=-2, a=-Math.PI/2-0.9+Math.random()*1.0, l=8+Math.random()*14; ctx.globalAlpha=0.9; ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(x0+Math.cos(a)*l,y0+Math.sin(a)*l); ctx.stroke(); } ctx.globalAlpha=1; }
  ctx.restore();
  // găng tay vẽ đè lên tay cầm → tay NẮM cưa
  for(const [x0,x1,y0,y1] of P.gl){ const c=L((x0+x1)/2,(y0+y1)/2);
    ctx.save(); ctx.beginPath(); ctx.ellipse(c[0],c[1],(x1-x0)/2*sx*1.05,(y1-y0)/2*sy*1.05,0,0,Math.PI*2); ctx.clip();
    ctx.drawImage(img,0,0,nw,nh,-dw/2,-dh/2,dw,dh); ctx.restore(); }
}
