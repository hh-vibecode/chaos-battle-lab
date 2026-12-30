
// ===================== 👥 2vs2 BATTLE (2 nhân vật/team, cả 2 team đấu CÙNG LÚC quanh 1 chướng ngại vật nhỏ giữa sàn) =====================
// Tái dùng tối đa hạ tầng đã có từ 3-Way Battle: _setArenaSize (đổi kích thước sàn runtime), loadAvatars đã tổng quát theo picks.length,
// get enemy() đã quét ĐÚNG người gần nhất khác team (an toàn khi 1 team có >1 người), _teamDown() đã tự đúng cho nhiều người/team.
function openDuoPicker(){
  _duoTeamA=2; _duoPickedIdxs=new Array(DUO_N).fill(null);
  document.getElementById('duoPickerOverlay').classList.add('open');
  _duoRenderGrid();
}
function closeDuoPicker(){
  if(_rfPicking) _rfPickerRestore();   // 👁️ picker đang mượn cho Friend Raid → trả lại nguyên bản 2vs2
  document.getElementById('duoPickerOverlay').classList.remove('open');
}
// bấm 1 thẻ trong lưới roster → thêm vào Ô TRỐNG kế tiếp theo thứ tự (0,1 = xanh, 2,3 = đỏ), hết 4 ô thì quay vòng ghi đè ô đầu — giống hệt ffa3PickChar()
function duoPickChar(idx){
  const empty=_duoPickedIdxs.indexOf(null);
  if(empty!==-1) _duoPickedIdxs[empty]=idx;
  else _duoPickedIdxs[0]=idx;
  _duoRenderGrid();
}
function duoClearSlot(slotPos){
  _duoPickedIdxs[slotPos]=null;
  _duoRenderGrid();
}
function _duoRenderSlots(){
  const wraps=[document.getElementById('duoPickSlotsBlue'), document.getElementById('duoPickSlotsRed')];
  wraps.forEach(w=>w.innerHTML='');
  for(let i=0;i<DUO_N;i++){
    const idx=_duoPickedIdxs[i];
    const teamI = i<2?0:1;
    const col=FFA_TEAM_COLORS[teamI];
    const slot=document.createElement('div');
    slot.className='ffa3-pick-slot'+(idx!=null?' filled':'');
    if(idx!=null) slot.style.borderColor=col;
    if(idx!=null){
      const c=roster[idx];
      slot.innerHTML=`<div class="fps-av">${rtAvatarHTML(c)}</div><div class="fps-nm">${c.name}</div><div class="fps-clear" title="Clear">✕</div>`;
      slot.querySelector('.fps-clear').onclick=(e)=>{ e.stopPropagation(); duoClearSlot(i); };
    } else {
      slot.innerHTML=`<div class="fps-empty">?</div>`;
    }
    wraps[teamI].appendChild(slot);
  }
}
function _duoRenderGrid(){
  const grid=document.getElementById('duoPickGrid');
  grid.innerHTML='';
  roster.forEach((c,idx)=>{
    if(c.charKey==='trainingdummy' || c.charKey==='fanchar') return;
    const pickCount=_duoPickedIdxs.filter(x=>x===idx).length;
    const card=document.createElement('div');
    card.className='rt-pick-card'+(pickCount>0?' picked':'');
    card.innerHTML=`<div class="rt-av">${rtAvatarHTML(c)}</div><div class="rt-nm">${c.name}</div>`+(pickCount>0?`<div class="ffa3-pick-count">×${pickCount}</div>`:'');
    card.onclick=()=>duoPickChar(idx);
    grid.appendChild(card);
  });
  _duoRenderSlots();
  const filled=_duoPickedIdxs.filter(x=>x!=null).length;
  document.getElementById('duoPickHint').textContent = filled<DUO_N ? `Pick 2 characters for each team (${DUO_N-filled} more)` : 'Ready!';
  document.getElementById('duoStartBtn').disabled = filled!==DUO_N;
}
// 👥 2vs2: panel info 2 nhân vật mỗi bên hông sàn (TRÁI=team xanh slot 0,1 / PHẢI=team đỏ slot 2,3) — tái dùng đúng khung/CSS panel Tournament, chỉ khác nội dung là 2 dòng thay vì 1
function _duoRenderSidePanels(){
  const _row=(i,side)=>{
    const c=getSlotChar(i);
    if(!c) return '';
    const nm=_nameParts(c.name).main;
    // 📱 dùng bản RÚT GỌN (không phải CHAR_BLURB dài) — xem lý do ở chỗ khai báo CHAR_BLURB_SHORT
    const sk=CHAR_BLURB_SHORT[c.charKey]||CHAR_BLURB_SHORT._default||'';
    return `<div class="rt-side-mech-row ${side}"><div class="rt-side-mech-name">${nm}</div><div class="rt-side-mech-desc">${sk}</div></div>`;
  };
  // tiêu đề đội — thay cho khối tên phía trên sàn đã bỏ, giúp người xem biết ngay ai thuộc phe nào
  const _hdr=(side,label)=>`<div class="duo-side-team ${side}">${label}</div>`;
  document.getElementById('duoSidePanelLeft').innerHTML  = _hdr('p1','TEAM 1') + _row(0,'p1') + _row(1,'p1');
  document.getElementById('duoSidePanelRight').innerHTML = _hdr('p2','TEAM 2') + _row(2,'p2') + _row(3,'p2');
}
// 👥 2vs2 — TỪ 2026-09-11: bỏ hẳn khung layout ngang kiểu FFA3 riêng (#duoScreen/.ffa3-layout), THU VỀ ĐÚNG
// khung dọc 9:16 + camera bám của Solo 1vs1 (tái dùng #battleScreen/.cam-mode y hệt cách Fan Battle từng
// mượn màn hình này) theo yêu cầu: "sửa lại tương tự 1vs1, info bỏ đi chỉ để lại CTA sub, sân + cam y hệt
// 1vs1". Tên 2 đội + CTA giờ vẽ THẲNG TRONG canvas (xem _camPaintWorldUI, nhánh duoCtx) như Solo, không còn
// panel HTML 2 bên nữa. #duoScreen/#duoVsLabel/#duoCtaMsg/#duoSidePanelLeft/Right vẫn còn trong DOM nhưng
// không còn được kích hoạt/ghi vào nữa. Hết trận KHÔNG có bảng kết quả: đi chung nhánh kết trận của Solo
// 1vs1 (camera zoom dần vào đội thắng rồi dừng hẳn).
function duoStart(){
  if(_duoPickedIdxs.some(x=>x==null) || _duoPickedIdxs.length<2 || _duoTeamA<1 || _duoTeamA>=_duoPickedIdxs.length) return;   // 👥 2vs2 hoặc đội lệch (1vs2 / 2vs1)
  const idxs=_duoPickedIdxs.slice();

  document.getElementById('duoPickerOverlay').classList.remove('open');
  document.querySelectorAll('.screen').forEach(el=>el.classList.remove('active'));
  document.getElementById('battleScreen').classList.add('active');

  if(animId) cancelAnimationFrame(animId);
  animId=null; isPaused=false; _gameTickAccum=0;
  stopAllBattleMusic();
  _ffa3ClearArrays(); // hàm dọn mảng dùng chung, không có gì riêng cho ffa3 cả — tái dùng thẳng

  duoCtx={};
  // 🖥️ Sân THU VỀ ĐÚNG cỡ Solo 1vs1 (480×460, không còn 741×710 rộng của FFA3) — _camModeSolo() đã cho phép
  // duoCtx dùng camera dọc (xem chỗ khai báo), nên showVsWaitScreen()/loop() sẽ TỰ dựng khung 9:16 + cam-mode
  // y hệt Solo, không cần dựng tay ở đây.
  _setArenaSize(ARENA_NORMAL.w*CROWD_ARENA_K, ARENA_NORMAL.h*CROWD_ARENA_K, ARENA_NORMAL.ss/CROWD_ARENA_K);

  const arenaWrap=document.querySelector('.arena-wrap');
  document.querySelector('.battle-frame').appendChild(arenaWrap); // về đúng "nhà" mặc định của Solo (xem closeDuo() làm y hệt lúc thoát)
  document.getElementById('tbRosterBar').style.display='none';
  // ◀ 2vs2 KHÔNG còn bảng kết quả (hết trận là camera zoom vào đội thắng rồi dừng, y hệt Solo 1vs1) nên nút Back
  // dùng chung của battle-settings là đường thoát duy nhất — mượn tạm nó, trả lại goToSelect ở closeDuo().
  { const _bb=document.querySelector('.battle-settings .btn-back'); _bb.style.display=''; _bb.setAttribute('onclick','closeDuo()'); }

  picks = idxs.slice();

  { const el=document.getElementById('duoCtaMsg'); if(el) el.innerHTML=''; }   // 📢 CTA chỉ hiện lúc hết trận có người thắng (xem nhánh kết trận trong loop)
  // 🥊 hộp trợ giúp (dùng chung hệ thống với 3-Way Battle, xem _ffa3PowerupTick()) — reset sạch mỗi trận mới
  _ffa3Powerup=null; _ffa3Telegraph=null; _ffa3NextPowerupAt=600; _ffa3CtaState=null;

  loadAvatars(()=>{ showVsWaitScreen(); });
}
// bấm ▶ START lúc đang ở màn "PRESS TO START" của 2vs2 — dàn 4 người thật sự vào sàn quanh chướng ngại vật rồi mới bắt đầu vòng lặp
function duoActuallyStart(){
  const idxs=_duoPickedIdxs.slice();
  if(animId) cancelAnimationFrame(animId);
  animId=null; isPaused=false; _gameTickAccum=0;
  // 🔇 bấm START/Rematch lại giữa hoặc sau trận cũ → phải tắt sạch nhạc/tiếng loop của trận cũ trước khi dựng
  // fighters mới, không thì nhạc của mấy con nhạc sĩ trận trước cứ chạy tiếp mãi (mất tham chiếu object cũ nên
  // không còn cách nào dừng được nữa về sau).
  stopAllBattleMusic();
  _ffa3ClearArrays();
  loop._duoDone=false;
  // team xanh bên trái (slot 0,1), team đỏ bên phải (slot 2,3) — mỗi team dàn 2 người lệch trên/dưới, giống 1vs1 nhân đôi
  const _dN=idxs.length, _nT=[_duoTeamA, _dN-_duoTeamA], _rk=[0,0];
  for(let i=0;i<_dN;i++){
    const team = _duoTeamOfSlot(i), k=_rk[team]++, nT=_nT[team];
    const _py = nT===1 ? 0.5 : 0.28+0.44*k/(nT-1);   // 1 người/đội → giữa sân; 2 người → lệch trên/dưới như 2vs2
    const f=new Fighter(i,team,W*(team===0?0.16:0.84),H*_py);
    f._entryTimer=0;
    // 👥 2vs2: nhân vật + VFX liên quan (đều lấy theo this.size, tự co theo) — sân vừa thu về đúng cỡ Solo
    // 1vs1 (480×460, từ 741×710) mà vẫn đông gấp đôi (4 người), nên giảm thêm 20% cho vừa chỗ theo yêu cầu.
    // → sau đó TĂNG LẠI 15% theo yêu cầu (0.8 × 1.15 = 0.92). → sân to 20% thì meme +5% (anh dặn 12/11)
    f.size*=0.92*CROWD_SIZE_K;
    if(_nT[0]===_nT[1]){ f.hp=2000; f.maxHp=2000; } // ⚖️ (anh 10/12) đội lệch 1vs2 / 2vs1: mọi con giữ MÁU GỐC (Giant Friend cũng 1000), không nhân máu · 👥 2vs2: đồng loạt 2000 máu (như 3-Way Battle), không đụng tới máu gốc CHAR_DEFS dùng ở Solo/Tournament/Team Battle
    f._duoDealt=0; f._duoTaken=0; // 📊 thống kê riêng từng người, Commenter Battle đọc lại ở fanShowResult()
    fighters.push(f);
  }
  loop();
}
// ⭐ COMMENTER BATTLE — bảng thắng + thống kê (team 0 = người bình luận + meme đã thu phục, team 1 = phe địch
// còn lại), khung chữ theo góc nhìn "bạn thắng/thua" vì người bình luận luôn là nhân vật chính, không phải
// "đội xanh/đội đỏ" trung lập như 2vs2/LAST ONE STANDING (2 chế độ đó không còn bảng kết quả nữa).
function fanShowResult(winTeam){
  if(animId) cancelAnimationFrame(animId); animId=null;
  stopAllBattleMusic();
  const _fanAliveOfTeam=t=>fighters.filter(f=>f.team===t && !f._smnOwner);   // quân của Summoner Cat không có dòng riêng (dame đã tính cho Summoner)
  const isDraw = winTeam===-1;
  document.getElementById('fanResultTitle').textContent = isDraw ? '🤝 DRAW 🤝' : (winTeam===0 ? '🎬 YOU WIN 🎬' : '💀 YOU LOSE 💀');
  const champTag=document.getElementById('fanChampTag');
  const champAv=document.getElementById('fanChampAv');
  const champName=document.getElementById('fanChampName');
  if(isDraw){
    champAv.innerHTML='🤝';
    champName.textContent='DRAW';
    champTag.textContent='★ EVERYONE DOWN ★';
    champTag.style.color='';
  } else {
    const winners=_fanAliveOfTeam(winTeam);
    champAv.innerHTML=`<div class="duo-champ-avs">${winners.map(f=>`<div class="duo-champ-av-one">${rtAvatarHTML(roster[picks[f.slotIdx]]||{emoji:f.emoji})}</div>`).join('')}</div>`;
    champName.textContent=winners.map(f=>f.name).join(' & ');
    champTag.textContent = winTeam===0 ? '★ COMMENTER WINS ★' : '★ THE MEMES WIN ★';
    champTag.style.color = FFA_TEAM_COLORS[winTeam];
  }
  const firstWinner=isDraw?null:_fanAliveOfTeam(winTeam)[0];
  const factArr = firstWinner ? (CHAR_FACTS[roster[picks[firstWinner.slotIdx]]?.charKey] || CHAR_FACTS._default) : CHAR_FACTS._default;
  document.getElementById('fanFact').textContent = '💡 '+factArr[(Math.random()*factArr.length)|0];

  // 📊 thống kê: NHÓM theo team (thu phục có thể kéo 1-2 meme sang team 0, nên mỗi team không cố định số
  // người) nhưng TÁCH RIÊNG dame gây/nhận từng người, đọc từ f._duoDealt/f._duoTaken y hệt cơ chế 2vs2.
  const statsTable=document.getElementById('fanStatsTable');
  statsTable.innerHTML='';
  const allMembers=[0,1].flatMap(t=>_fanAliveOfTeam(t).map(f=>({t,f, dealt:Math.round(f._duoDealt||0), taken:Math.round(f._duoTaken||0)})));
  const maxVal=Math.max(1, ...allMembers.flatMap(r=>[r.dealt, r.taken]));
  let mvp=null; for(const m of allMembers){ if(!mvp || (m.dealt+m.taken)>(mvp.dealt+mvp.taken)) mvp=m; }
  [0,1].forEach(t=>{
    const members=allMembers.filter(m=>m.t===t);
    if(!members.length) return; // team thua sạch có thể trống hẳn (VD bị thu phục hết) — khỏi vẽ khối rỗng
    const group=document.createElement('div');
    group.className='duo-team-group';
    const label=document.createElement('div');
    label.className='duo-team-group-label';
    label.style.color=FFA_TEAM_COLORS[t];
    label.textContent = t===0 ? 'COMMENTER SIDE' : 'THE MEMES';
    group.appendChild(label);
    members.forEach(({f,dealt,taken})=>{
      const row=document.createElement('div');
      row.className='ffa3-stat-row';
      const av=document.createElement('div');
      av.className='ffa3-stat-av';
      av.innerHTML=rtAvatarHTML(roster[picks[f.slotIdx]]||{emoji:f.emoji});
      row.appendChild(av);
      const bars=document.createElement('div');
      bars.className='ffa3-stat-bars';
      const isMvp = mvp && mvp.f===f;
      bars.innerHTML=`
        <div class="ffa3-stat-name">${f.name}${isMvp?' <span class="duo-mvp-badge">🏆 MVP</span>':''}</div>
        <div class="ffa3-stat-bar-line"><div class="ffa3-stat-bar-tag dealt">DEALT</div><div class="ffa3-stat-bar-track"><div class="ffa3-stat-bar-fill dealt" style="width:${dealt/maxVal*100}%"></div></div><div class="ffa3-stat-bar-val dealt">${dealt}</div></div>
        <div class="ffa3-stat-bar-line"><div class="ffa3-stat-bar-tag taken">TAKEN</div><div class="ffa3-stat-bar-track"><div class="ffa3-stat-bar-fill taken" style="width:${taken/maxVal*100}%"></div></div><div class="ffa3-stat-bar-val taken">${taken}</div></div>
      `;
      row.appendChild(bars);
      group.appendChild(row);
    });
    statsTable.appendChild(group);
  });

  document.getElementById('fanResultOverlay').classList.add('open');
  if(typeof rtSpawnConfetti==='function' && winTeam===0) rtSpawnConfetti();   // pháo giấy chỉ bắn khi COMMENTER thắng
  playSample('rt_podium_win', 0.9);
}
function closeDuo(){
  _rfReset();   // 👁️ dọn Friend Raid (tay bóng tối, nhạc raid)
  const arenaWrap=document.querySelector('.arena-wrap');
  document.querySelector('.battle-frame').appendChild(arenaWrap);
  document.getElementById('vsLabel').style.display='';
  _setArenaSize(ARENA_NORMAL.w, ARENA_NORMAL.h, ARENA_NORMAL.ss);
  document.getElementById('battleScreen').prepend(document.querySelector('.battle-settings'));
  document.getElementById('battleScreen').insertBefore(document.querySelector('.btn-battle-start-corner'), document.getElementById('vsLabel'));
  { const _bb=document.querySelector('.battle-settings .btn-back'); _bb.style.display=''; _bb.setAttribute('onclick','goToSelect()'); }

  duoCtx=null; loop._duoDone=false;
  if(animId) cancelAnimationFrame(animId);
  animId=null; isPaused=false;
  stopAllBattleMusic();
  _ffa3ClearArrays();
  _ffa3Powerup=null; _ffa3Telegraph=null; _ffa3CtaState=null;
  picks=[null,null];

  // 👥 2vs2 giờ mượn thẳng #battleScreen + khung dọc cam-mode của Solo (xem duoStart()) → phải gỡ ĐÚNG màn đó,
  // và gỡ luôn cam-mode để chế độ vào sau (Tournament/Team Battle/LOS...) không dính khung dọc.
  { const _aw=document.querySelector('.arena-wrap'); if(_aw) _aw.classList.remove('cam-mode');
    const _bs=document.getElementById('battleScreen'); if(_bs){ _bs.classList.remove('cam-mode'); _bs.classList.remove('active'); } }
  document.getElementById('mainMenuScreen').classList.add('active');
}
