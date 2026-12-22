

// ===================== ⭐ FAN BATTLE — VÒNG QUAY MAY MẮN =====================
// Trước khi vào trận, fan được quay 3 lượt lấy buff. Buff cộng dồn, quay trúng ô nào cũng có lợi —
// riêng ô THU PHỤC là canh bạc: trúng ô đó rồi vẫn phải bốc tiếp xem lôi kéo được mấy con.
// Múi TO NHỎ THEO TỈ LỆ TRÚNG (w = trọng số, tổng 100) — buff càng ngon múi càng hẹp, nhìn là biết ngay
// cái nào hiếm, đúng kiểu bánh xe quay trên mạng.
// HAI BÁNH XE RIÊNG BIỆT — quay xong cái này mới thay mặt sang cái kia, không quay cùng lúc:
//   • BUFF    — chỉ số cho con của fan
//   • RECRUIT — lôi kéo meme phe địch về phe mình
const FAN_WHEELS = {
  // Trọng số tính trên 400 để chia CHẴN: 80/400=20% trượt, 12/400=3% ăn trọn,
  // 77/400=19.25% cho mỗi buff lẻ. Phần cắt bớt của "trượt" (30%→20%) chia đều cho 4 buff lẻ,
  // KHÔNG cộng vào "ăn trọn" — ô đó vẫn giữ nguyên 3% cho hiếm.
  buff: { nm:'BUFF WHEEL', q:'What did the algorithm bless you with?', chain:true, seg:[
    { k:'none', v:0,    w:80,  ic:'💨',  nm:'NOTHING',     col:'#37474f' },
    { k:'dmg',  v:0.25, w:77,  ic:'⚔️',  nm:'+25% DMG',    col:'#1e88e5' },
    { k:'spd',  v:0.25, w:77,  ic:'👟',  nm:'+25% SPEED',  col:'#fb8c00' },
    { k:'hp',   v:1000, w:77,  ic:'❤️',  nm:'+1000 HP',    col:'#e53935' },
    { k:'inv',  v:300,  w:77,  ic:'🛡️', nm:'5s IMMORTAL', col:'#00897b' },
    { k:'all',  v:0,    w:12,  ic:'🌟',  nm:'ALL BUFFS',   col:'#8e24aa' },
  ]},
  // 89% trượt / 10% được 1 con / 1% được 2 con
  recruit: { nm:'RECRUIT WHEEL', q:'Anybody switching sides for you?', seg:[
    { k:'rec', v:0, w:89, ic:'🚫', nm:'NOBODY',  col:'#37474f' },
    { k:'rec', v:1, w:10, ic:'🤝', nm:'1 JOINS', col:'#43a047' },
    { k:'rec', v:2, w:1,  ic:'🎉', nm:'2 JOIN!', col:'#8e24aa' },
  ]},
  // 84% một mạng / 15% hai mạng / 1% ba mạng (tăng 2 mạng từ 10%→15%, trừ vào phần 1 mạng, giữ nguyên 3 mạng hiếm)
  lives: { nm:'LIVES WHEEL', q:'How many lives bro have?', seg:[
    { k:'life', v:1, w:84, ic:'💀', nm:'1 LIFE',   col:'#37474f' },
    { k:'life', v:2, w:15, ic:'💚', nm:'2 LIVES',  col:'#43a047' },
    { k:'life', v:3, w:1,  ic:'👑', nm:'3 LIVES!', col:'#8e24aa' },
  ]},
};
const FAN_ORDER = ['buff','recruit','lives'];   // mỗi bánh quay ĐÚNG 1 lượt; cộng máy loto là tròn 4 vòng
let _fwKind='buff';
let _fwUsed=new Set();       // chỉ số các múi ĐÃ TRÚNG ở bánh hiện tại — tối đi, không bốc lại
function _fwSeg(){ return FAN_WHEELS[_fwKind].seg; }
function _fwTotal(){ return _fwSeg().reduce((a,x)=>a+x.w,0); }
function _fwDim(i){ return _fwUsed.has(i); }
// làm tối 1 màu hex xuống còn ~28% độ sáng, để múi đã trúng nhìn là biết ngay không quay lại được nữa
function _fwDark(hex){
  const n=parseInt(hex.slice(1),16);
  const r=Math.round((n>>16&255)*0.28), g=Math.round((n>>8&255)*0.28), b=Math.round((n&255)*0.28);
  return `rgb(${r},${g},${b})`;
}
// góc [bắt đầu, kết thúc] của từng múi, tính từ 12h theo chiều kim đồng hồ
function _fwSpans(){
  const out=[]; let acc=0; const T=_fwTotal();
  for(const x of _fwSeg()){ const d=x.w/T*360; out.push([acc,acc+d]); acc+=d; }
  return out;
}
// dựng lại MẶT bánh xe theo đúng loại đang quay (múi + màu + chữ)
function _fwPaintWheel(){
  const SP=_fwSpans(), SEG=_fwSeg();
  document.getElementById('fwWheel').style.background=
    `conic-gradient(${SEG.map((s,i)=>`${_fwDim(i)?_fwDark(s.col):s.col} ${SP[i][0]}deg ${SP[i][1]}deg`).join(',')})`;
  // Chữ chạy DỌC THEO CÁNH (từ trục ra vành) và phải NẰM GỌN trong cánh:
  //   • đặt tại giữa dải dùng được (từ mép trục R0 tới sát vành R1) rồi xoay thêm 90° → chữ đi dọc bán kính
  //   • cỡ chữ tính lùi từ chiều dài dải: chữ càng dài thì cỡ càng nhỏ, không bao giờ tràn ra ngoài vành
  // ⭐ x2 theo yêu cầu (từ gốc R0=44,R1=148) + CĂN ĐỀU: mọi nhãn dùng CHUNG 1 bán kính bắt đầu — tính theo
  // CÁNH HẸP NHẤT trên bánh — thay vì mỗi cánh tự đẩy ra một mức riêng như bản trước. Nhờ vậy toàn bộ nhãn
  // nằm gọn trên đúng 1 vòng tròn, thẳng hàng với nhau, không lệch cái trong cái ngoài.
  const R0=88, R1=296;
  const _rongTaiChung=(r,goc)=>2*r*Math.sin(goc/2);
  let _r0Chung=R0;
  for(let i=0;i<SEG.length;i++){
    const _g=(SP[i][1]-SP[i][0])*Math.PI/180;
    let _r=R0;
    while(_r<R1-64 && _rongTaiChung(_r,_g)<24) _r+=10;
    if(_r>_r0Chung) _r0Chung=_r;
  }
  const _tamChung=(_r0Chung+R1)/2;
  const _daiChung=R1-_r0Chung;
  document.getElementById('fwLabels').innerHTML = SEG.map((s,i)=>{
    const a0=SP[i][0], a1=SP[i][1], mid=(a0+a1)/2;
    const _goc=(a1-a0)*Math.PI/180;                 // góc mở của cánh (radian)
    const _txt=s.ic+' '+s.nm;
    // cỡ chữ vẫn phải tôn trọng bề rộng RIÊNG của từng cánh tại bán kính CHUNG, không thì cánh hẹp bị tràn chữ
    const _fs=Math.max(14, Math.min(36,
                  _daiChung/(_txt.length*0.66),       // giới hạn theo CHIỀU DÀI dọc cánh
                  _rongTaiChung(_r0Chung,_goc)*0.85)); // giới hạn theo BỀ RỘNG của chính cánh này
    const _op=_fwDim(i)?'opacity:.32;text-decoration:line-through;':'';
    return `<div class="fw-lb" style="${_op}font-size:${_fs.toFixed(1)}px;`
         + `transform:rotate(${mid}deg) translateY(${-_tamChung}px) rotate(90deg)">${_txt}</div>`;
  }).join('');
}
const FAN_SPINS = FAN_ORDER.length;
// 🎰 Thời lượng quay CĂN THEO TIẾNG roulette-casino (dài 3.72s): đoạn 3.5s→3.7s trong file là tiếng kim
// chốt lại, nên bánh phải đứng hẳn ĐÚNG mốc 3.5s thì hình và tiếng mới khớp.
const FAN_SPIN_MS = 3000;
const FAN_SPIN_RATE = 3500/FAN_SPIN_MS;   // vòng quay rút còn 3s → tăng tốc độ tiếng quay theo đúng tỉ lệ cho khớp
const FAN_SPIN_TURNS = 7;      // số vòng quay trọn trước khi dừng — ít vòng quá thì nhìn quay chậm rề
let _fanRoulette=null;
function _fanPlayRoulette(){
  try{ if(_fanRoulette){ _fanRoulette.pause(); _fanRoulette.currentTime=0; } }catch(e){}
  _fanRoulette = AUDIO_SAMPLES['fan_roulette']?.cloneNode() || null;
  if(_fanRoulette){ _fanRoulette.volume=0.9; _fanRoulette.playbackRate=FAN_SPIN_RATE; _mixRoute(_fanRoulette); _fanRoulette.play().catch(()=>{}); }
}
function _fanStopRoulette(){
  if(_fanRoulette){ try{ _fanRoulette.pause(); _fanRoulette.currentTime=0; }catch(e){} _fanRoulette=null; }
}
const FAN_RECRUIT_MAX = 2;   // 1 đấu 3 nên nhiều nhất chỉ kéo được 2 con, để địch còn ít nhất 1 người
let fanBuff = null;          // {hpAdd, dmgMul, recruit} — chốt sau khi quay xong
// ⭐ Commenter Battle: 1 đấu 3 — máy loto bốc 3 đối thủ, rồi 3 bánh quay buff trước trận.
// (chế độ 1 đấu 1 đã bỏ theo yêu cầu — _fanFoeN giữ nguyên biến cho phần loop dùng chung với dưới, nhưng
// không còn đường nào gán nó khác 3 nữa.)
let _fanFoeN = 3;
let _fwSpun = 0, _fwRot = 0, _fwBusy = false;

// số con thu phục được khi trúng ô THU PHỤC: 80% trượt, 19% được 1, 1% được 2
function _fanRollRecruit(){
  const r = Math.random();
  if(r < 0.80) return 0;
  if(r < 0.99) return 1;
  return 2;
}
// 🎰 GIAI ĐOẠN 1 — MÁY LOTO 777: quay ra 3 đối thủ, hiện lần lượt từng con (avatar + tên), trái sang phải.
// Fan chỉ tự chọn CON CỦA MÌNH; 3 đứa còn lại hoàn toàn do máy bốc.
let _fwPhase='slot';                 // 'slot' → 'wheel'
// 🚫 loại khỏi Commenter Battle: 2 con này cơ chế không hợp sàn 1-đấu-nhiều của chế độ này
const FAN_BAN_KEYS = new Set(['flyingcat','loooongcat']);
function _fanBanned(k){ return !k || k==='trainingdummy' || k==='fanchar' || FAN_BAN_KEYS.has(k); }
function _fwRosterPool(){
  return roster.map((c,i)=>({c,i})).filter(x=>x.c && !_fanBanned(x.c.charKey));
}
// 🎲 random lại 3 đối thủ — CHẠY LẠI ĐÚNG animation + tiếng máy loto như lúc bấm ROLL OPPONENTS lần đầu
// (gọi thẳng _fwStartSlot(), không tự chế bản rút gọn tô ảnh ngay lập tức nữa — bản trước thiếu hẳn phần
// hoạt ảnh quay/tiếng động theo đúng yêu cầu). Không đụng gì tới commenter đang chọn (_fanIdxs[0]).
function _fwRerollOpponents(){
  if(_fwBusy) return;
  _fwBusy=true;
  document.getElementById('fwSpinBtn').disabled=true;
  document.getElementById('fwRerollBtn').disabled=true;
  document.getElementById('fwGoBtn').disabled=true;
  _fwSlotDone=false;
  _fwStartSlot();
}
function _fwPaintReel(el, entry, locked){
  const c=entry.c;
  const av=c.avatarUrl
    ? `<img src="${(window.ASSETS?ASSETS.thumb(c.avatarUrl):c.avatarUrl)}">`
    : `<span class="fw-em">${(CHAR_DEFS[c.charKey]&&CHAR_DEFS[c.charKey].emoji)||'❓'}</span>`;
  el.className='fw-reel'+(locked?' locked':'');
  el.innerHTML=av+`<div class="fw-rn">${_nameParts(c.name).main}</div>`;
}
let _fanSlotSfx=null;
function _fanStopSlot(){
  if(_fanSlotSfx){ try{ _fanSlotSfx.pause(); _fanSlotSfx.currentTime=0; }catch(e){} _fanSlotSfx=null; }
}
let _fwSlotDone=false;        // 🎰 đã bốc xong 3 đối thủ, đang đứng chờ bấm tiếp
let _fwReelEls=[];            // 3 ô loto, giữ lại để tô màu con nào đổi phe
function _fwEnterWheels(){
  _fwSlotDone=false;
  _fwPhase='wheel';
  // 🔀 3 ô đối thủ rời khỏi GIỮA (chỗ của bánh xe) sang cột PHẢI, đứng chung với HUD buff
  document.getElementById('fanWheelOverlay').classList.remove('slotphase');
  document.getElementById('fwHudMemes').appendChild(document.getElementById('fwReels'));
  document.getElementById('fwReels').classList.add('mini');   // sang bánh quay → 3 ô co lại
  _fwAsk(FAN_WHEELS[FAN_ORDER[0]].q, `WHEEL 1 / ${FAN_ORDER.length}`);
  document.getElementById('fwStage').style.display='';
  document.getElementById('fwRes').style.display='';
  document.getElementById('fwSpinBtn').textContent='🎡 SPIN';
  document.getElementById('fwSpinBtn').disabled=false;
  _fwBusy=false;
}
function _fwStartSlot(){
  // 🎰 tiếng máy loto — chạy suốt lúc 3 ô đang cuộn, chốt xong ô cuối là tắt
  _fanStopSlot();
  _fanSlotSfx = AUDIO_SAMPLES['fan_slot']?.cloneNode() || null;
  if(_fanSlotSfx){ _fanSlotSfx.loop=true; _fanSlotSfx.volume=0.85; _mixRoute(_fanSlotSfx); _fanSlotSfx.play().catch(()=>{}); }
  const box=document.getElementById('fwReels');
  box.innerHTML='';
  const reels=[]; _fwReelEls=reels;
  if(fanBuff) fanBuff.recruitIdx=[];
  for(let i=0;i<_fanFoeN;i++){ const d=document.createElement('div'); d.className='fw-reel'; box.appendChild(d); reels.push(d); }
  const pool=_fwRosterPool();
  const chot=[];
  const spin=[];
  reels.forEach((el,i)=>{
    spin[i]=setInterval(()=>_fwPaintReel(el, pool[Math.floor(Math.random()*pool.length)], false), 55);
  });
  // dừng lần lượt trái → phải, mỗi ô cách nhau 0.8s
  reels.forEach((el,i)=>{
    setTimeout(()=>{
      clearInterval(spin[i]);
      let pick=pool[Math.floor(Math.random()*pool.length)];
      // 🎛️ SETUP ROLL: ô nào đã chọn sẵn đối thủ thì chốt đúng con đó
      { const _rg=_fwRig.foes[i]; if(_rg!=null){ const _f=pool.find(x=>x.i===_rg); if(_f) pick=_f; } }
      chot[i]=pick.i;
      _fwPaintReel(el, pick, true);
      playSample('hit_mid',0.5);
      if(i===_fanFoeN-1){
        _fanStopSlot();                       // 🔇 chốt xong ô cuối thì tắt tiếng loto
        _fanIdxs=[_fanIdxs[0], ...chot.slice(0,_fanFoeN)];
        // ⏸️ DỪNG LẠI cho xem mặt 3 đối thủ vừa bốc. Bấm tiếp mới sang bánh quay đầu tiên.
        _fwSlotDone=true;
        _fwAsk('Bro is up against these three.', '');
        document.getElementById('fwSpinBtn').textContent='▶ CONTINUE';
        document.getElementById('fwSpinBtn').disabled=false;
        document.getElementById('fwRerollBtn').disabled=false;   // 🎲 mở lại nút reroll (đã tự khoá lúc bấm)
        _fwBusy=false;
      }
    }, 1300+i*800);
  });
}
// 🖼️ màn LOTO (= thumbnail mọi tập): khối commenter bên trái (avatar tròn TO + @tên) + ảnh comment thật bên dưới
function _fwPaintMe(){
  const S=FAN_SKILLS[_fanPickKey]||{}, me=document.getElementById('fwMe'), cm=document.getElementById('fwCmt');
  const av=_fanAvatar(_fanPickKey), nm=S.name||'Commenter';
  if(me) me.innerHTML=`<div class="fw-tag blue">COMMENTER</div>`
    +`<div class="fw-meav">${av?`<img src="${av}">`:'<span>🧑</span>'}</div>`
    +`<div class="fw-menm">@${nm.replace(/^@/,'')}</div>`;
  if(cm){ cm.innerHTML=S.cmt?`<img src="${S.cmt}">`:''; cm.style.display=S.cmt?'':'none'; }
}
function openFanWheel(){
  fanBuff = { hpAdd:0, dmgMul:1, spdMul:1, recruit:0, lives:1, invTicks:0 };
  _fwSpun = 0; _fwRot = 0; _fwBusy = false; _fwPhase='slot'; _fwUsed = new Set(); _fwSlotDone=false;
  // 🔀 quay lại giai đoạn LOTO: 3 ô về CHÍNH GIỮA, bố cục xếp dọc
  document.getElementById('fanWheelOverlay').classList.add('slotphase');
  document.getElementById('fwReelHome').appendChild(document.getElementById('fwReels'));
  _fwPaintMe();
  const wheel = document.getElementById('fwWheel');
  wheel.style.transition = 'none';
  wheel.style.transform = 'rotate(0deg)';
  void wheel.offsetWidth;                       // ép trình duyệt áp ngay, khỏi dính transition cũ
  wheel.style.transition = '';
  _fwKind = FAN_ORDER[0];
  _fwPaintWheel();
  { const _n=document.getElementById('fwNow'); if(_n){ _n.innerHTML=''; _n.classList.remove('locked'); } }
  _fwRenderRes();
  // vào là ở giai đoạn MÁY LOTO: giấu bánh xe, chỉ hiện 3 ô cuộn
  document.getElementById('fwStage').style.display='none';
  document.getElementById('fwRes').style.display='none';
  document.getElementById('fwReels').classList.remove('mini');
  document.getElementById('fwReels').innerHTML=
    '<div class="fw-reel"><span class="fw-em">❔</span><div class="fw-rn">?</div></div>'.repeat(3);
  document.getElementById('fwSpinBtn').textContent='🎰 ROLL OPPONENTS';
  document.getElementById('fwSpinBtn').disabled = false;
  document.getElementById('fwGoBtn').disabled = true;
  _fwAsk('Who are you up against, bro?', 'ROLLING YOUR THREE OPPONENTS');
  document.getElementById('fanWheelOverlay').classList.add('open');
}
// cánh nào đang nằm dưới cái kim ở 12h, theo góc xoay hiện tại của bánh
function _fwSegAt(rotDeg){
  const SP=_fwSpans(), SEG=_fwSeg();
  let a=((-rotDeg)%360+360)%360;          // đảo dấu vì bánh xoay, kim đứng yên
  for(let i=0;i<SP.length;i++) if(a>=SP[i][0] && a<SP[i][1]) return SEG[i];
  return SEG[SEG.length-1];
}
// đọc góc xoay THẬT của bánh (đang giữa chừng transition) từ ma trận CSS
function _fwLiveRot(){
  const m=getComputedStyle(document.getElementById('fwWheel')).transform.match(/matrix\(([^,]+),\s*([^,]+)/);
  return m ? Math.atan2(+m[2], +m[1])*180/Math.PI : 0;
}
function _fwShowNow(seg, chot){
  const el=document.getElementById('fwNow'); if(!el) return;
  el.classList.toggle('locked', !!chot);
  el.style.color = chot ? seg.col : '#fff';
  el.innerHTML = `<span class="fw-nowic">${seg.ic}</span>${seg.nm}`;
}
// bám theo bánh trong suốt lượt quay, mỗi khi đổi cánh thì đổi chữ
let _fwNowRaf=null;
function _fwTrackNow(){
  if(_fwNowRaf) cancelAnimationFrame(_fwNowRaf);
  let _last=null;
  const b=()=>{
    if(!_fwBusy){ _fwNowRaf=null; return; }
    const sg=_fwSegAt(_fwLiveRot());
    if(sg!==_last){ _last=sg; _fwShowNow(sg,false); }
    _fwNowRaf=requestAnimationFrame(b);
  };
  _fwNowRaf=requestAnimationFrame(b);
}
// câu hỏi TO nằm trên bánh xe, dòng nhỏ bên dưới cho biết đang ở vòng nào
function _fwAsk(q, step){
  const el=document.getElementById('fwSub');
  if(!el) return;
  el.innerHTML = q + (step?`<span class="fw-step">${step}</span>`:'');
  // bánh nào khai báo qNho thì câu hỏi của nó nhỏ hơn 1 nấc (câu dài, để nguyên chữ)
  el.classList.toggle('nho', !!(FAN_WHEELS[_fwKind] && FAN_WHEELS[_fwKind].qNho && q===FAN_WHEELS[_fwKind].q));
}
function _fwRenderRes(){
  const box = document.getElementById('fwRes');
  box.innerHTML = '';
  // 🎲 BÀN CỜ CỐ ĐỊNH 6 Ô (2 hàng × 3): tối đa thực tế cũng chỉ 6 (4 buff lẻ + thu phục + mạng).
  // Cố định số ô để bàn KHÔNG nhảy cỡ mỗi lần quay được thêm — ô chưa có thì để trống như ô bàn cờ.
  const n = Math.max(6, _fwRes.length);
  for(let i=0;i<n;i++){
    const got = _fwRes[i];
    const d = document.createElement('div');
    d.className = 'fw-slot' + (got ? ' done' : '');
    if(got) d.style.borderColor = got.col;
    d.innerHTML = got
      ? `<span class="fw-ic">${got.ic}</span>${got.txt}`
      : `<span class="fw-ic">❔</span>—`;
    box.appendChild(d);
  }
}
let _fwRes = [];
function fanSpin(){
  if(_fwBusy) return;
  if(_fwPhase==='slot'){
    if(_fwSlotDone){ _fwEnterWheels(); return; }   // đã bốc xong 3 đối thủ → bấm tiếp là sang bánh quay
    _fwBusy = true;
    document.getElementById('fwSpinBtn').disabled = true;
    _fwStartSlot();
    return;
  }
  if(_fwSpun >= FAN_SPINS) return;
  _fwBusy = true;
  document.getElementById('fwSpinBtn').disabled = true;
  const SP=_fwSpans(), SEG=_fwSeg();
  // bốc theo TRỌNG SỐ, BỎ QUA những múi đã trúng (chúng đang bị tối) — trọng số còn lại tự chia lại phần trăm
  const _con=SEG.map((x,i)=>i).filter(i=>!_fwUsed.has(i));
  const _tong=_con.reduce((a,i)=>a+SEG[i].w,0);
  let _r=Math.random()*_tong, pick=_con[_con.length-1];
  for(const i of _con){ _r-=SEG[i].w; if(_r<=0){ pick=i; break; } }
  // 🎛️ SETUP ROLL: ép bánh dừng đúng ô đã chọn. Bánh BUFF chọn theo TỪNG LƯỢT — lượt thứ mấy thì đếm bằng
  // số ô đã trúng ở bánh này (_fwUsed). Ô đã trúng rồi thì không chọn lại được (nó bị loại khỏi vòng bốc).
  { const _rg = (_fwKind==='buff') ? _fwRig.buff[_fwUsed.size] : _fwRig[_fwKind];
    if(_rg!=null && _con.includes(_rg)) pick=_rg; }
  const _mid=(SP[pick][0]+SP[pick][1])/2;
  // quay thêm nhiều vòng rồi dừng sao cho TÂM múi trúng đúng cái kim ở 12h.
  // ⚠️ TỪNG SAI: trước đây cộng thẳng (360-_mid) vào _fwRot. Nhưng _fwRot đã mang sẵn phần (360-_mid)
  //    của LƯỢT TRƯỚC, nên từ lượt quay thứ 2 kim dừng lệch đúng bằng góc múi lượt trước — bốc 1 đằng,
  //    kim chỉ 1 nẻo (đo được: chỉ 1/4 lượt khớp). Phải tính góc dừng TUYỆT ĐỐI rồi mới ra phần xoay thêm.
  const _cur  = ((_fwRot % 360) + 360) % 360;   // bánh đang đứng ở góc nào
  const _want = ((360 - _mid) % 360 + 360) % 360;  // góc cần dừng để tâm múi trúng nằm dưới kim
  const _delta = ((_want - _cur) % 360 + 360) % 360;
  _fwRot += 360*FAN_SPIN_TURNS + _delta;
  const wheel = document.getElementById('fwWheel');
  wheel.style.transitionDuration = FAN_SPIN_MS+'ms';
  wheel.style.transform = `rotate(${_fwRot}deg)`;
  _fanPlayRoulette();                  // 🎰 tiếng quay — khớp mốc dừng 3.5s của file
  _fwTrackNow();                       // chữ to bám theo cánh đang chạy qua kim
  setTimeout(()=>{
    const s = SEG[pick];
    _fwShowNow(s, true);               // dừng hẳn → chốt tên cánh trúng, tô đúng màu cánh
    let txt;
    if(s.k === 'none'){ txt = 'Nothing'; }
    else if(s.k === 'hp'){ fanBuff.hpAdd += s.v; txt = `+${s.v} max HP`; }
    else if(s.k === 'dmg'){ fanBuff.dmgMul += s.v; txt = `+${Math.round(s.v*100)}% damage`; }
    else if(s.k === 'spd'){ fanBuff.spdMul += s.v; txt = `+${Math.round(s.v*100)}% speed`; }
    else if(s.k === 'inv'){ fanBuff.invTicks = s.v; txt = '5s immortal'; }
    else if(s.k === 'all'){
      // 🌟 ô 1% — ĂN TRỌN MỌI BUFF, ở mức GỐC của từng ô. Đây là GÁN ĐÈ chứ không cộng dồn: quay trước đó
      // được gì cũng bỏ, vì "nhận tất cả" đã bao trùm hết rồi. Trúng ô này là hết bánh buff, sang bánh kế tiếp.
      const _B=FAN_WHEELS.buff.seg, _g=k=>{ const x=_B.find(y=>y.k===k); return x?x.v:0; };
      fanBuff.hpAdd    = _g('hp');
      fanBuff.dmgMul   = 1 + _g('dmg');
      fanBuff.spdMul   = 1 + _g('spd');
      fanBuff.invTicks = _g('inv');
      txt = 'ALL BUFFS!';
    }
    else if(s.k === 'life'){ fanBuff.lives = s.v; txt = s.v>1 ? `${s.v} lives!` : '1 life only'; }
    else {
      // bánh RECRUIT: giá trị nằm sẵn trên múi, chỉ chặn cho khỏi vượt trần 2 con
      const n = Math.min(s.v, FAN_RECRUIT_MAX - fanBuff.recruit);
      fanBuff.recruit += n;
      // 🤝 CHỐT LUÔN con nào đổi phe ngay tại đây (trước đây tới lúc vào trận mới bốc ngẫu nhiên),
      //    để tô được đúng ô của nó trên máy loto và ghi đúng tên ở phần versus.
      if(n>0){
        if(!fanBuff.recruitIdx) fanBuff.recruitIdx=[];
        const _con=[1,2,3].slice(0,_fanFoeN).filter(k=>!fanBuff.recruitIdx.includes(k))
                          .sort(()=>Math.random()-0.5).slice(0,n);
        fanBuff.recruitIdx.push(..._con);
        for(const k of fanBuff.recruitIdx){
          const el=_fwReelEls[k-1]; if(el) el.classList.add('joined');
        }
      }
      txt = n ? (n>1?`${n} joined!`:'1 joined!') : 'Nobody joined';
    }
    _fwRes.push({ ic:s.ic, col:s.col, txt });
    _fwRenderRes();
    _fwBusy = false;
    // 🔁 LUẬT QUAY TIẾP: bánh có chain (bánh BUFF) mà trúng thứ KHÁC 'NOTHING' thì được quay lại ngay trên
    // chính bánh đó — múi vừa trúng bị tối đi, lần sau chỉ còn bốc trong mấy múi còn lại. Trúng NOTHING mới hết.
    // quay lại chỉ khi trúng 1 buff LẺ. Trúng NOTHING (hết lượt) hay ALL BUFFS (đã ăn trọn) đều sang bánh kế tiếp.
    let _chain = FAN_WHEELS[_fwKind].chain && s.k!=='none' && s.k!=='all';
    if(_chain){
      _fwUsed.add(pick);
      // 🌟 ăn đủ CẢ 4 buff lẻ (dmg/spd/hp/inv) rồi thì thôi, khỏi bắt quay thêm: múi còn lại CHỈ còn
      // NOTHING và ALL BUFFS, mà cả hai đều dẫn sang bánh kế tiếp — quay nữa cũng chỉ để chọn "chả được gì".
      const _realIdx = SEG.map((x,i)=>i).filter(i=>SEG[i].k!=='none' && SEG[i].k!=='all');
      if(_realIdx.every(i=>_fwUsed.has(i))) _chain=false;
    }
    if(_chain){
      const _w=document.getElementById('fwWheel');
      _w.style.transition='none'; _w.style.transform='rotate(0deg)';
      void _w.offsetWidth; _w.style.transition=''; _w.style.transitionDuration=FAN_SPIN_MS+'ms';
      _fwRot=0;
      _fwPaintWheel();
      _fwAsk(FAN_WHEELS[_fwKind].q, 'YOU WON A BUFF — SPIN AGAIN!');
      document.getElementById('fwSpinBtn').disabled = false;
      document.getElementById('fwGoBtn').disabled = true;
      return;
    }
    _fwSpun++;
    const het = _fwSpun >= FAN_ORDER.length;
    // 🎡 XONG BÁNH NÀY THÌ THAY MẶT SANG BÁNH KẾ TIẾP — quay lại 0° rồi vẽ lại múi/màu/chữ của bánh mới
    if(!het){
      _fwKind = FAN_ORDER[_fwSpun];
      _fwUsed = new Set();
      const _w=document.getElementById('fwWheel');
      _w.style.transition='none'; _w.style.transform='rotate(0deg)';
      void _w.offsetWidth; _w.style.transition=''; _w.style.transitionDuration=FAN_SPIN_MS+'ms';
      _fwRot=0;
      _fwPaintWheel();
      _fwShowNow(_fwSegAt(0), false);
      _fwAsk(FAN_WHEELS[_fwKind].q, `WHEEL ${_fwSpun+1} / ${FAN_ORDER.length}`);
    }
    document.getElementById('fwSpinBtn').disabled = het;
    document.getElementById('fwGoBtn').disabled = !het;
    // ⛔ BỎ câu chốt tổng kết buff: quay xong bánh thứ 3 là bấm FIGHT vào trận luôn, không cần
    //    thêm một màn đọc lại chỉ số. Giữ nguyên kết quả vừa quay được trên màn cho gọn.
    if(false) document.getElementById('fwSub').textContent =
      `+${fanBuff.hpAdd} HP · DMG ×${fanBuff.dmgMul.toFixed(2)} · SPD ×${fanBuff.spdMul.toFixed(2)}`
      +` · ${fanBuff.recruit} joined · ${fanBuff.lives} ${fanBuff.lives>1?'lives':'life'}`
      +(fanBuff.invTicks?' · 5s immortal':'');
  }, FAN_SPIN_MS+120);   // khớp với thời gian transition của bánh xe, chờ thêm chút cho nó dừng hẳn
}
// ◀ bỏ giữa chừng: dọn sạch mọi thứ của lượt quay rồi về menu chính
function fanWheelBack(){
  _fanStopRoulette(); _fanStopSlot();
  if(_fwNowRaf){ cancelAnimationFrame(_fwNowRaf); _fwNowRaf=null; }
  _fwBusy=false; _fwRes=[]; _fwSpun=0; _fwUsed=new Set(); _fanPickKey=null; _fanIdxs=[];
  fanBuff=null;
  document.getElementById('fanWheelOverlay').classList.remove('open');
  document.querySelectorAll('.screen').forEach(el=>el.classList.remove('active'));
  document.getElementById('mainMenuScreen').classList.add('active');
}
function fanWheelDone(){
  document.getElementById('fanWheelOverlay').classList.remove('open');
  _fanEnterBattle();
}
