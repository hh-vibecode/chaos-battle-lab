
// ===================== 👥 TEAM BATTLE (3v3, đội nào hết quân thua — thắng thì đấu tiếp với HP hiện tại, không hồi) =====================
let tbState = null;      // { names:[n0,n1], rosters:[[{rosterIdx,name,avatarUrl,charKey}×3],[...×3]], activeIdx:[0,0] }
let tbBattleCtx = null;  // truthy khi đang ở 1 trận thuộc gauntlet Team Battle (bất kể đang tới lượt ai)
let tbPicks = [[], []];  // roster index[] đang chọn ở màn setup — mỗi đội tối đa 3, 1 nhân vật chỉ thuộc 1 đội
let tbNames = ['', ''];  // tên đội người chơi gõ — rỗng thì dùng "Team 1"/"Team 2" mặc định lúc bắt đầu

function openTeamBattleSetup(){
  tbPicks=[[],[]];
  const _n0=document.getElementById('tbNameInput0'), _n1=document.getElementById('tbNameInput1');
  if(_n0) _n0.value=''; if(_n1) _n1.value='';
  tbNames=['',''];
  document.getElementById('tbOverlay').classList.add('open');
  tbRenderSetup();
}
function closeTeamBattleSetup(){
  document.getElementById('tbOverlay').classList.remove('open');
}
function tbSetName(team, value){ tbNames[team]=value; }

function tbTeamOf(idx){
  if(tbPicks[0].includes(idx)) return 0;
  if(tbPicks[1].includes(idx)) return 1;
  return null;
}
function tbTogglePick(idx){
  const owner=tbTeamOf(idx);
  if(owner!=null){ tbPicks[owner]=tbPicks[owner].filter(i=>i!==idx); tbRenderSetup(); return; }
  // chưa đội nào chọn con này → thêm vào đội đang cần quân: đội 1 (index 0) trước cho đủ 3, rồi tới đội 2
  const team = tbPicks[0].length<3 ? 0 : (tbPicks[1].length<3 ? 1 : null);
  if(team==null) return; // cả 2 đội đã đủ 3 người — bấm thêm không có tác dụng
  tbPicks[team].push(idx);
  tbRenderSetup();
}

function tbRenderSetup(){
  const grid=document.getElementById('tbPickGrid');
  grid.innerHTML='';
  roster.forEach((c,idx)=>{
    if(c.charKey==='trainingdummy' || c.charKey==='fanchar') return;   // nội bộ, không nằm trong roster chung
    const owner=tbTeamOf(idx);
    const card=document.createElement('div');
    card.className='rt-pick-card'+(owner!=null?' picked tb-picked-'+owner:'');
    card.innerHTML=`<div class="rt-av">${rtAvatarHTML(c)}</div><div class="rt-nm">${c.name}</div>`;
    card.onclick=()=>tbTogglePick(idx);
    grid.appendChild(card);
  });
  [0,1].forEach(team=>{
    const prev=document.getElementById('tbRosterPreview'+team);
    prev.innerHTML='';
    for(let i=0;i<3;i++){
      const pIdx=tbPicks[team][i];
      const d=document.createElement('div');
      if(pIdx!=null){ d.className='tb-rp-av'; d.innerHTML=rtAvatarHTML(roster[pIdx]); }
      else { d.className='tb-rp-empty'; }
      prev.appendChild(d);
    }
  });
  const hint=document.getElementById('tbPickHint');
  if(tbPicks[0].length<3) hint.textContent=`Pick ${3-tbPicks[0].length} more for Team 1`;
  else if(tbPicks[1].length<3) hint.textContent=`Pick ${3-tbPicks[1].length} more for Team 2`;
  else hint.textContent='Both teams ready!';
  document.getElementById('tbStartBtn').disabled = !(tbPicks[0].length===3 && tbPicks[1].length===3);
}

function tbStartBattle(){
  if(tbPicks[0].length!==3 || tbPicks[1].length!==3) return;
  const mk=team=>tbPicks[team].map(idx=>{ const c=roster[idx]; return { rosterIdx:idx, name:c.name, avatarUrl:c.avatarUrl, charKey:c.charKey }; });
  tbState = {
    names: [ (tbNames[0]||'').trim()||'Team 1', (tbNames[1]||'').trim()||'Team 2' ],
    rosters: [ mk(0), mk(1) ],
    activeIdx: [0,0],
  };
  document.getElementById('tbOverlay').classList.remove('open');
  document.getElementById('mainMenuScreen').classList.remove('active');
  document.getElementById('battleScreen').classList.add('active');
  document.getElementById('tbRosterBar').style.display='flex';
  document.getElementById('vsLabel').style.display='none'; // đã có tên đội trong tb-roster-bar rồi, không cần khối tên nhân vật to nữa
  picks[0]=tbState.rosters[0][0].rosterIdx;
  picks[1]=tbState.rosters[1][0].rosterIdx;
  tbBattleCtx={};
  _syncBattleStartBtn();
  tbUpdateRosterBar();
  _countdown321(()=>{ startGame('instant'); tbWatchForMatchEnd(); });
}

function tbUpdateRosterBar(){
  if(!tbState) return;
  const arrowL='<span class="tb-rb-arrow">▶</span> ', arrowR=' <span class="tb-rb-arrow">◀</span>';
  [0,1].forEach(team=>{
    const col=document.getElementById('tbRbCol'+team);
    if(!col) return;
    const rows=tbState.rosters[team].map((c,i)=>{
      // tên chính + biệt hiệu xuống dòng dưới cỡ chữ nhỏ (đồng bộ cách hiển thị tên với mọi chế độ khác)
      const _np=_nameParts(c.name);
      const nm=_np.main + (_np.title?`<span class="tb-rb-title">${_np.title}</span>`:'');
      if(i<tbState.activeIdx[team]) return `<div class="tb-rb-member dead">💀 ${nm}</div>`;
      if(i===tbState.activeIdx[team]){
        const label = team===0 ? (arrowL+nm) : (nm+arrowR);
        return `<div class="tb-rb-member current">${label}</div>`;
      }
      return `<div class="tb-rb-member">${nm}</div>`;
    }).join('');
    col.innerHTML = `<div class="tb-rb-name">${tbState.names[team]}</div>` + rows;
  });
}

// 🛟 theo dõi ĐỘC LẬP giống hệt pattern rtWatchForMatchEnd — cứ 250ms kiểm tra 1 đội đã hết fighter đang sống chưa
// chỉ còn lo phần THAY QUÂN GIỮA CHỪNG (0.5s sau khi chết) — quân CUỐI (gauntlet kết thúc thật)
// giờ do chính loop() tự lo (chữ SUBSCRIBE rồi dừng hẳn, y hệt màn kết Solo), không cần hàm này động vào nữa.
function tbWatchForMatchEnd(){
  const watchId=setInterval(()=>{
    if(!tbBattleCtx){ clearInterval(watchId); return; }
    if(!fighters.length) return;
    const _down=t=>{ const a=fighters.filter(f=>f.team===t); return a.length>0 && a.every(f=>f.dead); };
    const d0=_down(0), d1=_down(1);
    if(d0||d1){
      clearInterval(watchId);
      const losingTeam = d0 ? 0 : 1; // hoà (d0&&d1) hiếm khi xảy ra → coi đội 1 thua để gauntlet vẫn tiến triển
      const isFinal = tbState.activeIdx[losingTeam]+1 >= tbState.rosters[losingTeam].length;
      if(isFinal) return; // gauntlet kết thúc thật — loop() tự lo hết, không làm gì thêm ở đây
      setTimeout(()=>{ tbHandleFighterDown(losingTeam); }, 500); // quân giữa chừng: 0.5s sau khi vỡ tan là quân mới vào luôn
    }
  }, 250);
}

function tbHandleFighterDown(losingTeam){
  if(!tbBattleCtx) return; // đã thoát giữa chừng (goToSelect) — bỏ qua, đừng tự ý launch tiếp
  tbState.activeIdx[losingTeam]++;
  tbUpdateRosterBar();
  tbLaunchNextFighter(losingTeam);
}

// đội thắng GIỮ NGUYÊN fighter đang sống với đúng HP hiện tại (không hồi máu) — chỉ tạo Fighter MỚI cho đội thua
function tbLaunchNextFighter(losingTeam){
  const winningTeam=1-losingTeam;
  const nextIdx=tbState.activeIdx[losingTeam];
  picks[losingTeam]=tbState.rosters[losingTeam][nextIdx].rosterIdx;
  loadAvatars(()=>{
    if(!tbBattleCtx) return; // thoát giữa chừng trong lúc đang load ảnh — huỷ, không launch nữa
    if(animId){ cancelAnimationFrame(animId); animId=null; }
    const survivor=fighters.find(f=>f.team===winningTeam && !f.dead);
    const x = losingTeam===0 ? W*0.18 : W*0.82;
    const fresh=new Fighter(losingTeam, losingTeam, x, H/2); // _entryTimer mặc định=28 → tự lao vào từ mép sàn bên mình, giống lính Commander Cat, không cần đếm ngược
    fighters=[survivor, fresh].sort((a,b)=>a.team-b.team);
    // ⚔️ CHỈ xoá thực thể (lính/táo/hazard...) THUỘC TEAM THUA — giữ nguyên toàn bộ của team THẮNG (lính triệu hồi, táo, hố đen...)
    // vẫn còn sống/đang bay khi sang hiệp mới, không bị reset theo (chỉ buff/stack lưu trên chính Fighter thì vốn đã tự giữ nguyên vì survivor không bị tạo lại)
    const _tbKeepWin = arr => arr.filter(x=>x.team===winningTeam);
    germanSoldiers=_tbKeepWin(germanSoldiers); blackHoles=_tbKeepWin(blackHoles); bananaPeels=_tbKeepWin(bananaPeels); coughGerms=_tbKeepWin(coughGerms); coughBlobs=_tbKeepWin(coughBlobs); droolPuddles=_tbKeepWin(droolPuddles); scaredGhosts=_tbKeepWin(scaredGhosts); dawaeSwarm=_tbKeepWin(dawaeSwarm); _drlRebuildTrailCache();
    apples=_tbKeepWin(apples); flowers=_tbKeepWin(flowers); loadingArrows=_tbKeepWin(loadingArrows); sdActors=[]; sdProjs=[]; sdZzz=[]; _dlKeepWin(winningTeam); _wcRainKeepWin(winningTeam); _azReset(); _vbReset(); _rfReset(); _duoReset(); susSummons=_tbKeepWin(susSummons); knifeBoomerangs=_tbKeepWin(knifeBoomerangs);
    heckerBolts=_tbKeepWin(heckerBolts); commanderSoldiers=_tbKeepWin(commanderSoldiers); batSwarm=_tbKeepWin(batSwarm);
    cars=_tbKeepWin(cars); projectiles=_tbKeepWin(projectiles); maxwellTnts=_tbKeepWin(maxwellTnts); dogeKnights=_tbKeepWin(dogeKnights); mewingStatues=_tbKeepWin(mewingStatues); capybaraKnives=_tbKeepWin(capybaraKnives); cryCats=_tbKeepWin(cryCats); btcCats=_tbKeepWin(btcCats); cdvPlants=_tbKeepWin(cdvPlants); sjSh=_tbKeepWin(sjSh); cdvBury=_tbKeepWin(cdvBury); cdvSuns=cdvSuns.filter(s=>s.f.team===winningTeam); cdvLobs=[]; cdvToss=[]; cdvFx=[]; cdvIsle=null; dogeClones=_tbKeepWin(dogeClones);
    bombs=[]; floatTexts=[]; particles=[]; deathShards=[]; dcShards=[]; dcRageFx=[]; bxFx=[]; rcFx=[]; smFx=[]; egHitFx=[]; cvFx=[]; holyLasers=[]; holyFires=[]; hwParts=[]; ldBlood=[]; ldSplats=[]; ldMist=[]; rbBits=[]; ldSprayP=[]; arStoneBits=[]; arPoofs=[]; arDust=[]; sdFx=[]; sdBanner=null; mwPurple=null; mwHole=null; frRem=null; dpRainK=0; dpRipples=[]; dpWx={cloud:0, rain:0, storm:0, nextBolt:0, bolt:null, nextFlash:0, flash:null}; psCine=null; psAfter=null; psWipe=null; psShards=[]; psDust=[]; psCrater=null; mwBits=[]; mwShards=[]; mwKitkat=[]; scEcho=[]; hmShadows=[]; hmEyes=[]; _hmEyeCD=150; hmWisps=[]; _hmWispCD=120; saWin=null; saShatter=null; hmWin=null; saBolts=[]; smCine=null; smPre=null; _smPin=null; egAwaken=null; _smWater=null; if(typeof _mixGain!=='undefined' && _mixGain){ try{ _mixGain.gain.cancelScheduledValues(0); _mixGain.gain.value=1; }catch(e){} } scPuffs=[]; scEmbers=[]; sdActors=[]; sdProjs=[]; sdZzz=[]; popRingFx=[]; batRangs=[]; clapFx=[]; evilSouls=_tbKeepWin(evilSouls); egWisps=[]; snowBursts=[]; _cdgQuake=0; survivor._egPsn=0; survivor._egPsnSrc=null;   // ☠️ độc linh hồn không mang sang hiệp mới cnPans=[]; cnCooks=[]; cnTexts=[]; saxSquirtles=[]; saxWaves=[]; esgNotes=[]; fkPuffs=[]; fkHoi=[]; fkWisps=[]; fkSkulls=[]; _fkDmgT=0; _fkSecT=0; _fkGasA=0; frSeq=null; frEgg=null; cdgDust=[]; scFires=[]; impactStars=[]; airCracks=[]; mlemSplashFx=[]; fireBursts=[]; emoDmgFx=[]; battleFreezeTimer=0; susExplosions=[]; susFx=[]; susDark=null; dogeFx=[]; swordSlashes=[]; holyBeams=[]; vfxAnims=[]; speedLines=[]; arenaShock=0; flowerShatters=[]; flCos=null; fcBloom=null; flowerZoom=0; flowerSpotlight=0; flowerSeqT=0; flowerSeqFC=null; confetti=[]; koWinner=null; depressedOverlays=[]; rainbowTrails=[]; lightningBolts=[]; tick=0;
    screenShake={x:0,y:0,dur:0,str:0}; afterImages=[]; slowMoTimer=0; hitStopFrames=0; hitStopCD=0; koZoom=0;
    loop._koTimer=null; loop._resInit=false; loop._resT=null; loop._resClick=false; loop._rtDone=false; loop._statsT=0; loop._lbPrompted=false; loop._ctaText=null; loop._wcMeowDone=false;
    _clearArena();
    stopAllBattleMusic();
    { const _mi=document.getElementById('mechInfoWrap'); if(_mi) _mi.style.display='none'; } // ẩn ngay info trận cũ, tự hiện lại đúng cặp mới sau 5s (tick===300)
    updateVsLabel();
    tbUpdateRosterBar();
    loop();
    tbWatchForMatchEnd();
  });
}

// ===================== 🥊 4-WAY BATTLE (4 nhân vật đấu tự do, sàn 16:9 to hơn, máu gốc 3000, hộp trợ giúp mỗi 10s) =====================
// Cố định đúng 4 người chơi cho bản chạy đầu (từng thử 3-8 linh hoạt kiểu "Chaos Battle" nhưng lùi lại 4 cố định để chạy ổn định trước đã — code spawn/vs-label bên dưới vẫn tổng quát theo N nên sau muốn mở lại 3-8 chỉ cần đổi FFA3_N thành FFA3_MIN/MAX)
const FFA3_N = 4; // 🏆 LAST ONE STANDING: 4 người đấu tự do, ai sống cuối cùng thì thắng
let _ffa3PickedIdxs = [];
const DUO_N = 4; // 2vs2: slot 0-1 = team xanh (team 0), slot 2-3 = team đỏ (team 1)
// ⚖️ (anh 10/12) ĐỘI LỆCH 1vs2 / 2vs1: _duoTeamA = số người đội trái (slot 0.._duoTeamA-1), còn lại là đội phải. Mặc định 2 (2vs2).
//   Mọi con giữ MÁU GỐC như 1vs1 (anh 10/12: Giant Friend 1 đấu 2 cũng chỉ 1000). Quay: render-match --a k1,k2 --b k3.
let _duoTeamA = 2;
function _duoTeamOfSlot(i){ return i<_duoTeamA?0:1; }
// 🩸 (anh 12/12 "1vs2 để thanh máu bình thường") ĐỘI LỆCH: KHÔNG dùng HUD 2vs2 — thanh máu trên đầu + tiêu đề 2 dòng như 1vs1 (tên cùng đội nối " & ")
// 🩸 (anh 27/12 "cho máu trên đầu bọn nó, để HUD khó nhìn", "bỏ HUD đi") 2vs2 ĐỦ NGƯỜI cũng vậy: bỏ hẳn bảng HUD 4 ô, máu + số trên đầu từng con, tiêu đề 2 dòng tên đội. Chỉ Friend Raid còn thanh trong sân kiểu cũ (có HUD riêng _rfHud).
function _duoHudOn(){ return !!duoCtx && _rfOn(); }
let _duoPickedIdxs = [];
let _ffa3Powerup = null; // {x,y,type:'heal'|'dmg',spawnT} — hộp ĐANG thật sự rơi, có thể nhặt được, tối đa 1 cái
let _ffa3Telegraph = null; // {x,y,type} — chốt trước vị trí+loại hộp SẮP rơi, hiện dấu hiệu cảnh báo 3s trước khi thành _ffa3Powerup thật
let _ffa3NextPowerupAt = 0;
let _ffa3CtaState = null; // theo dõi trạng thái dòng chữ dưới khung (đếm ngược buff / CTA nhấp nháy / trống) — chỉ ghi lại DOM khi đổi trạng thái, đỡ tốn 60 lần/giây
// ⭐ màn chọn dùng CHUNG cho 4-Way (ngang) và Fan Battle (1 đấu 3, dọc) — khác nhau đúng ở nhãn, màu ô
// và cái nút Start gọi hàm nào. _pickMode quyết định.
let _pickMode='ffa3';
function openFanPicker(){ _pickMode='fan'; openFfa3Picker(); }
function _pickN(){ return _pickMode==='fan' ? 1 : FFA3_N; }   // fan chỉ chọn con của mình, 3 đối thủ do máy loto bốc
function openFfa3Picker(){
  if(_pickMode!=='fan') _pickMode='ffa3';
  _ffa3PickedIdxs=new Array(_pickN()).fill(null); // 3 Ô CỐ ĐỊNH (như 2 pick-bar P1/P2 màn 1vs1) — cho phép để trống xen kẽ, cho phép trùng nhân vật
  document.getElementById('ffa3PickerOverlay').classList.add('open');
  _ffa3RenderGrid();
}
function closeFfa3Picker(){
  document.getElementById('ffa3PickerOverlay').classList.remove('open');
  _pickMode='ffa3';
}
// bấm vào 1 thẻ trong lưới roster → LUÔN thêm 1 lượt pick vào đúng ô trống kế tiếp (cho phép chọn trùng nhân vật nhiều lần),
// hết cả 3 ô thì quay vòng lại ghi đè ô đầu tiên — giống hệt pickChar() ở màn 1vs1, không phải kiểu "bấm lại để bỏ chọn" như trước
function ffa3PickChar(idx){
  const empty=_ffa3PickedIdxs.indexOf(null);
  if(empty!==-1) _ffa3PickedIdxs[empty]=idx;
  else _ffa3PickedIdxs[0]=idx;
  _ffa3PickedIdxs.length=_pickN();
  _ffa3RenderGrid();
}
// bỏ 1 pick — bấm dấu ✕ ngay TRÊN CHÍNH ô đó (giống clearPick() màn 1vs1), không đụng tới 2 ô còn lại
function ffa3ClearSlot(slotPos){
  _ffa3PickedIdxs[slotPos]=null;
  _ffa3RenderGrid();
}
let _fanPickKey=null;
function _ffa3RenderSlots(){
  const wrap=document.getElementById('ffa3PickSlots');
  wrap.innerHTML='';
  // ⭐ Chế độ commenter chỉ chọn ĐÚNG 1 nhân vật, nên KHÔNG cần ô xem trước to phía trên —
  //    thẻ được chọn tự sáng viền là đủ. (Ô cũ còn kèm <img> không giới hạn cỡ nên với ảnh
  //    đại diện thật nó bung ra bằng ảnh gốc, đè lên cả nút bấm bên dưới.)
  if(_pickMode==='fan') return;
  for(let i=0;i<_pickN();i++){
    const idx=_ffa3PickedIdxs[i];
    const col=(_pickMode==='fan') ? FFA_TEAM_COLORS[i?1:0] : FFA_TEAM_COLORS[i%FFA_TEAM_COLORS.length];
    const slot=document.createElement('div');
    slot.className='ffa3-pick-slot'+(idx!=null?' filled':'');
    if(idx!=null) slot.style.borderColor=col;
    if(idx!=null){
      const c=roster[idx];
      slot.innerHTML=`<div class="fps-av">${rtAvatarHTML(c)}</div><div class="fps-nm">${c.name}</div><div class="fps-clear" title="Clear">✕</div>`;
      slot.querySelector('.fps-clear').onclick=(e)=>{ e.stopPropagation(); ffa3ClearSlot(i); };
    } else {
      slot.innerHTML=`<div class="fps-empty">?</div>`;
    }
    wrap.appendChild(slot);
  }
}
function _ffa3RenderGrid(){
  const grid=document.getElementById('ffa3PickGrid');
  grid.innerHTML='';
  { const cv=document.getElementById('fanCmtView'); if(cv) cv.style.display='none'; }   // 💬 ảnh comment chỉ hiện ở màn chọn commenter
  // ⭐ Fan Battle chọn NHÂN VẬT CỦA NGƯỜI BÌNH LUẬN (FAN_SKILLS), không phải meme trong roster
  if(_pickMode==='fan'){
    const _ord=k=>{ const S=FAN_SKILLS[k]; return S.q ? S.q : 100+(S.part||50); };   // 🔢 hàng chờ #1,#2… trước, người đã lên tập (P1…P6) sau
    const keys=Object.keys(FAN_SKILLS).sort((a,b)=>_ord(a)-_ord(b));
    keys.forEach(k=>{
      const S=FAN_SKILLS[k];
      const card=document.createElement('div');
      const _ch=_fanPickKey===k;
      card.className='rt-pick-card'+(_ch?' picked':'');
      const _p=_nameParts(S.name);
      const _url=_fanAvatar(k);
      const av=_url
        ? `<img src="${_url}" style="border-radius:50%">`
        : `<div style="font-size:2rem">🧑</div>`;
      const _tag=S.q ? `<div style="position:absolute;left:6px;top:6px;background:#ffd54f;color:#1a1a1a;font:800 12px Arial;padding:2px 6px;border-radius:6px">#${S.q}</div>`
        : S.part ? `<div style="position:absolute;left:6px;top:6px;background:rgba(20,20,30,0.75);color:#fff;font:700 11px Arial;padding:2px 6px;border-radius:6px">P${S.part} ✓</div>` : '';
      card.style.position='relative';
      card.innerHTML=_tag+(S.cmt?'<div style="position:absolute;right:6px;bottom:6px;font-size:13px" title="Có ảnh comment">💬</div>':'')+`<div class="rt-av">${av}</div><div class="rt-nm">${_p.main}</div>`
        +`<button class="fan-av-btn" title="Đổi ảnh đại diện">✎</button>`
        +(_fanAvatars[k]?`<button class="fan-av-btn fan-av-x" title="Bỏ ảnh">✕</button>`:'');
      card.onclick=()=>{ _fanPickKey=k; _ffa3PickedIdxs=[0]; _ffa3RenderGrid(); };
      const _e=card.querySelector('.fan-av-btn');
      if(_e) _e.onclick=(ev)=>{ ev.stopPropagation(); fanPickAvatar(k); };
      const _x=card.querySelector('.fan-av-x');
      if(_x) _x.onclick=(ev)=>{ ev.stopPropagation(); fanClearAvatar(k); };
      grid.appendChild(card);
    });
    if(!keys.length) grid.innerHTML='<div style="color:#888;padding:20px">Chưa có nhân vật fan nào — xem FAN_SKILLS trong code.</div>';
    // 💬 ẢNH CHỤP COMMENT THẬT trên YouTube của người đang chọn (assets/fan-comments/<key>.png) — để soát lại họ xin gì + dùng cho đầu video
    { let cv=document.getElementById('fanCmtView'); if(!cv){ cv=document.createElement('div'); cv.id='fanCmtView'; cv.style.cssText='margin:12px auto 0;max-width:820px;text-align:center'; grid.parentNode.insertBefore(cv, grid.nextSibling); }
      const S=_fanPickKey && FAN_SKILLS[_fanPickKey];
      cv.style.display=(S && S.cmt)?'block':'none';
      cv.innerHTML=(S && S.cmt)?`<img src="${S.cmt}" style="width:100%;border-radius:10px;background:#fff;box-shadow:0 4px 18px rgba(0,0,0,0.4)">`:''; }
    _ffa3RenderSlots();
    const _ok = !!_fanPickKey;
    document.getElementById('ffa3PickHint').textContent=_ok
      ? `${_nameParts(FAN_SKILLS[_fanPickKey].name).main} vs ${_fanFoeN} rolled memes`
      : 'Pick the commenter who is fighting today';
    const _b=document.getElementById('ffa3StartBtn');
    _b.disabled=!_ok; _b.textContent='▶ 1 VS '+_fanFoeN; _b.onclick=fanStart;
    _fanSyncTrainBtn(_ok);
    document.querySelector('#ffa3PickerOverlay .rt-title-2').innerHTML=
      '<span class="rt-title-trophy">⭐</span>Commenter Battle<span class="rt-title-trophy">⭐</span>';
    return;
  }
  roster.forEach((c,idx)=>{
    if(c.charKey==='trainingdummy' || c.charKey==='fanchar') return;
    const pickCount=_ffa3PickedIdxs.filter(x=>x===idx).length; // hiện SỐ LẦN đã chọn (cho phép trùng), không chỉ có/không
    const card=document.createElement('div');
    card.className='rt-pick-card'+(pickCount>0?' picked':'');
    card.innerHTML=`<div class="rt-av">${rtAvatarHTML(c)}</div><div class="rt-nm">${c.name}</div>`+(pickCount>0?`<div class="ffa3-pick-count">×${pickCount}</div>`:'');
    card.onclick=()=>ffa3PickChar(idx);
    grid.appendChild(card);
  });
  _ffa3RenderSlots();
  const filled=_ffa3PickedIdxs.slice(0,_pickN()).filter(x=>x!=null).length;
  const _fan=_pickMode==='fan', _need=_pickN();
  document.getElementById('ffa3PickHint').textContent = _fan
    ? (filled?'Commenter locked in — their three opponents get rolled next':'Pick the commenter fighting today. Their three opponents are rolled for you')
    : `Pick ${_need} characters${filled<_need?` (${_need-filled} more)`:' — ready!'}`;
  const _btn=document.getElementById('ffa3StartBtn');
  _btn.disabled = filled!==_need;
  _btn.textContent = _fan ? ('▶ 1 VS '+_fanFoeN) : '▶ START BATTLE';
  _btn.onclick = _fan ? fanStart : ffa3Start;
  _fanSyncTrainBtn(_fan && !!_fanPickKey, _fan);
  document.querySelector('#ffa3PickerOverlay .rt-title-2').innerHTML = _fan
    ? '<span class="rt-title-trophy">⭐</span>Commenter Battle<span class="rt-title-trophy">⭐</span>'
    : '<span class="rt-title-trophy">🏆</span>Last One Standing<span class="rt-title-trophy">🏆</span>';
}
// ⭐ FAN BATTLE — 1 đấu 3, dùng ĐÚNG sàn + khung dọc + đường vẽ của 1vs1 (nên không cần màn hình riêng):
// chỉ đổi picks thành 4 slot, bật cờ fanCtx rồi để startGame() lo phần còn lại. Máu và cơ chế mọi meme
// giữ nguyên như thường, chỉ thu nhỏ cỡ meme cho vừa sàn (xem _memeScale).
// 🎯 nút TRAINING chỉ hiện ở Commenter Battle
function _fanSyncTrainBtn(enabled, show){
  const t=document.getElementById('fanTrainBtn'); if(!t) return;
  const _show = (show===undefined) ? (_pickMode==='fan') : show;
  t.style.display=_show?'':'none';
  t.disabled=!enabled;
  const g=document.getElementById('fanRigBtn');
  if(g){ g.style.display=_show?'':'none'; g.textContent=_fanRigOn()?'🎛️ SETUP ROLL ✔':'🎛️ SETUP ROLL'; }
}
