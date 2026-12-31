// ===== 🎛️ SETUP ROLL — chọn trước kết quả quay =====
// Đặt gì ở đây thì bánh quay/máy loto vẫn chạy y hệt (vẫn quay, vẫn kêu), chỉ là DỪNG ĐÚNG ô đã chọn.
// Ô nào để "Random" thì vẫn bốc ngẫu nhiên như thường.
// buff: MẢNG theo TỪNG LƯỢT quay của bánh buff (trúng buff là được quay tiếp, nên 1 trận ăn được nhiều buff).
// Lượt thứ k dùng _fwRig.buff[k]; hết mảng hoặc để trống thì lượt đó random như thường.
let _fwRig={ buff:[null,null,null,null], recruit:null, lives:null, foes:[null,null,null] };
function _fanRigOn(){ return _fwRig.buff.some(x=>x!=null) || _fwRig.recruit!=null || _fwRig.lives!=null || _fwRig.foes.some(x=>x!=null); }
function _fanRigClear(){ _fwRig={ buff:[null,null,null,null], recruit:null, lives:null, foes:[null,null,null] }; }
function openFanRig(){
  if(window.PLAY_ONLY) return;   // 🔒 bản online chỉ để chơi
  let ov=document.getElementById('fanRigOverlay');
  if(!ov){
    ov=document.createElement('div'); ov.id='fanRigOverlay';
    ov.style.cssText='position:fixed;inset:0;z-index:500;background:rgba(8,10,20,0.88);display:flex;align-items:center;justify-content:center;';
    document.body.appendChild(ov);
  }
  const _opt=(val,label,cur)=>`<option value="${val}"${String(cur)===String(val)?' selected':''}>${label}</option>`;
  const _sel=(id,segs,cur)=>`<select id="${id}" style="width:100%;padding:7px;border-radius:7px;background:#18213a;color:#e8f1ff;border:1px solid #3a4a75;">`
      + _opt('', '🎲 Random (như thường)', cur==null?'':'x')
      + segs.map((x,i)=>_opt(i, `${x.ic} ${x.nm}`, cur)).join('') + '</select>';
  const _wheelSel=(kind,id)=>_sel(id, FAN_WHEELS[kind].seg, _fwRig[kind]);
  // bánh BUFF quay nhiều lượt: trúng buff thì được quay tiếp, trúng NOTHING hoặc ALL BUFFS là dừng bánh này
  const _buffRows=[0,1,2,3].map(k=>
    `<div style="display:flex;gap:8px;align-items:center;margin-bottom:6px;">
       <div style="width:64px;font-size:0.72rem;opacity:0.8;">Lượt ${k+1}</div>
       <div style="flex:1;">${_sel('fanRigBuff'+k, FAN_WHEELS.buff.seg, _fwRig.buff[k])}</div>
     </div>`).join('');
  const pool=_fwRosterPool();
  const _foeSel=(i)=>`<select id="fanRigFoe${i}" style="width:100%;padding:7px;border-radius:7px;background:#18213a;color:#e8f1ff;border:1px solid #3a4a75;">`
      + _opt('', '🎲 Random', _fwRig.foes[i]==null?'':'x')
      + pool.map(x=>_opt(x.i, x.c.name, _fwRig.foes[i])).join('') + '</select>';
  ov.innerHTML=`<div style="background:#101728;border:2px solid #3a4a75;border-radius:14px;padding:18px 20px;width:min(560px,92vw);max-height:88vh;overflow:auto;font-family:'Segoe UI',Arial,sans-serif;color:#e8f1ff;">
      <div style="font-family:'Press Start 2P',monospace;font-size:0.8rem;margin-bottom:6px;">🎛️ SETUP ROLL</div>
      <div style="font-size:0.78rem;opacity:0.75;margin-bottom:14px;">Chọn sẵn kết quả — bánh quay và máy loto vẫn quay bình thường, chỉ dừng đúng ô đã chọn. Để Random thì bốc như thường.</div>
      <div style="display:grid;gap:10px;">
        <div><div style="font-size:0.8rem;margin-bottom:4px;">⚔️ BUFF WHEEL — quay tiếp mỗi lần trúng buff</div>
          <div style="font-size:0.72rem;opacity:0.65;margin-bottom:6px;">Trúng NOTHING hoặc ALL BUFFS là hết bánh này, mấy lượt sau bỏ qua. Ô đã trúng không ra lại lượt sau.</div>
          ${_buffRows}</div>
        <div><div style="font-size:0.8rem;margin-bottom:4px;">🤝 RECRUIT WHEEL</div>${_wheelSel('recruit','fanRigRecruit')}</div>
        <div><div style="font-size:0.8rem;margin-bottom:4px;">💀 LIVES WHEEL</div>${_wheelSel('lives','fanRigLives')}</div>
        <div style="height:1px;background:#3a4a75;margin:4px 0;"></div>
        <div><div style="font-size:0.8rem;margin-bottom:4px;">🎰 ĐỐI THỦ 1</div>${_foeSel(0)}</div>
        <div><div style="font-size:0.8rem;margin-bottom:4px;">🎰 ĐỐI THỦ 2</div>${_foeSel(1)}</div>
        <div><div style="font-size:0.8rem;margin-bottom:4px;">🎰 ĐỐI THỦ 3</div>${_foeSel(2)}</div>
      </div>
      <div style="display:flex;gap:10px;margin-top:16px;">
        <button onclick="saveFanRig()" style="flex:1;padding:10px;border-radius:9px;border:0;background:#4a148c;color:#fff;cursor:pointer;font-weight:700;">LƯU</button>
        <button onclick="clearFanRig()" style="padding:10px 14px;border-radius:9px;border:1px solid #3a4a75;background:#18213a;color:#e8f1ff;cursor:pointer;">XOÁ HẾT</button>
        <button onclick="closeFanRig()" style="padding:10px 14px;border-radius:9px;border:1px solid #3a4a75;background:#18213a;color:#e8f1ff;cursor:pointer;">ĐÓNG</button>
      </div>
    </div>`;
  ov.style.display='flex';
}
function closeFanRig(){ const ov=document.getElementById('fanRigOverlay'); if(ov) ov.style.display='none'; }
function clearFanRig(){ _fanRigClear(); closeFanRig(); _fanSyncTrainBtn(!!_fanPickKey, true); }
function saveFanRig(){
  const g=id=>{ const v=document.getElementById(id).value; return v===''?null:parseInt(v,10); };
  _fwRig.buff=[0,1,2,3].map(k=>g('fanRigBuff'+k));
  _fwRig.recruit=g('fanRigRecruit'); _fwRig.lives=g('fanRigLives');
  _fwRig.foes=[g('fanRigFoe0'), g('fanRigFoe1'), g('fanRigFoe2')];
  closeFanRig(); _fanSyncTrainBtn(!!_fanPickKey, true);
}
// 🎯 TRAINING — vào thẳng trận với commenter đang chọn để XEM THỬ SKILL: bỏ qua bánh quay buff và máy lô tô
// (chờ quay lâu, mà lúc chỉnh skill thì chỉ cần nhìn skill chạy). 3 đối thủ bốc ngẫu nhiên từ ĐÚNG pool của
// máy lô tô. KHÔNG có buff nào — fanBuff để mức trung tính, để xem skill gốc chứ không phải skill đã được buff.
function fanTraining(){
  if(!_fanPickKey) return;
  const _ri=_fanEnsureRoster(_fanPickKey);
  if(_ri==null) return;
  const pool=_fwRosterPool();
  if(!pool.length) return;
  const foes=[];
  for(let i=0;i<_fanFoeN;i++) foes.push(pool[Math.floor(Math.random()*pool.length)].i);
  _fanIdxs=[_ri, ...foes];
  fanBuff={ hpAdd:0, dmgMul:1, spdMul:1, recruit:0, lives:1, invTicks:0 };
  _fwRes=[]; _fwSpun=0;
  closeFfa3Picker();
  _fanEnterBattle();
}
function fanStart(){
  if(!_fanPickKey) return;
  const _ri=_fanEnsureRoster(_fanPickKey);
  if(_ri==null) return;
  _fanIdxs=[_ri, ...Array(_fanFoeN).fill(null)];
  closeFfa3Picker();
  _fwRes=[];
  openFanWheel();          // ⭐ quay 3 lượt lấy buff, xong mới thật sự vào trận (xem _fanEnterBattle)
}
let _fanIdxs=[];
// ⭐ COMMENTER BATTLE 16:9 — panel TRÁI: 3 meme đối thủ (tên+mô tả ngắn), panel PHẢI: người bình luận
//    (tên+mô tả skill lấy thẳng từ FAN_SKILLS). Chỉ dựng 1 LẦN lúc vào trận — nội dung tĩnh suốt trận,
//    y hệt cách info-block cũ hoạt động (không phải HP theo thời gian thực, HP đã có thanh máu riêng trên đầu mỗi con).
function _fanRenderSidePanels(){
  let l='';
  for(let i=1;i<=_fanFoeN;i++){
    const c=getSlotChar(i); if(!c) continue;
    const nm=_nameParts(c.name).main;
    const sk=CHAR_BLURB_SHORT[c.charKey]||CHAR_BLURB_SHORT._default||'';
    l += `<div class="rt-side-mech-row" style="color:${FFA_TEAM_COLORS[1]}">`
       + `<div class="rt-side-mech-name">${nm}</div><div class="rt-side-mech-desc">${sk}</div></div>`;
  }
  document.getElementById('fanSidePanelLeft').innerHTML = `<div class="fan-side-hdr" style="color:${FFA_TEAM_COLORS[1]}">OPPONENTS</div>` + l;

  const S=_fanPickKey?FAN_SKILLS[_fanPickKey]:null;
  const nm=S?_nameParts(S.name).main:'';
  const sk=S?(S.desc||''):'';
  document.getElementById('fanSidePanelRight').innerHTML =
    `<div class="fan-side-hdr" style="color:${FFA_TEAM_COLORS[0]}">${nm}</div>`
    + `<div class="rt-side-mech-desc">${sk}</div>`;
}
function _fanEnterBattle(){
  document.querySelectorAll('.screen').forEach(el=>el.classList.remove('active'));
  document.getElementById('battleScreen').classList.add('active');
  if(animId) cancelAnimationFrame(animId);
  animId=null; isPaused=false; _gameTickAccum=0;
  stopAllBattleMusic();
  _ffa3ClearArrays();
  fanCtx={};
  picks=_fanIdxs.slice();          // dữ liệu quay được (con của fan + 3 đối thủ máy bốc) nạp vào trận ở đây
  // 🖥️ San mở rộng NHƯ 4-WAY (ARENA_FFA3) cho khớp 16:9, không ép cam-mode video dọc nữa. Độ phân giải vẽ riêng (ARENA_FAN) cho đỡ lag.
  _setArenaSize(ARENA_FAN.w, ARENA_FAN.h, ARENA_FAN.ss);
  document.getElementById('battleScreen').classList.add('fan-mode');
  document.documentElement.classList.add('fan-page');   // nền trang ĐEN quanh khung đã thu nhỏ
  const vs=document.getElementById('vsLabel'); if(vs) vs.style.display='none';
  const rb=document.getElementById('tbRosterBar'); if(rb) rb.style.display='none';
  // 🎄 (anh 25/11) bỏ 2 cột chữ mô tả 2 bên — chỉ còn sàn to + cảnh Giáng sinh (js/xmas-bg.js) quanh sàn
  document.getElementById('fanSidePanelLeft').style.display='none';
  document.getElementById('fanSidePanelRight').style.display='none';
  if(window.XmasBg){
    // 🔊 (anh 25/11) KHÔNG nhạc nền — chỉ chuông leng keng thỉnh thoảng + "ho ho ho" khi xe Noel bay qua, để NHỎ (không lấn tiếng trận)
    XmasBg.onSanta=()=>{ if(!isPaused) playSample('xm_santa', 0.5, null, 1); };
    XmasBg.onBells=()=>{ if(!isPaused) playSample('xm_bells', 0.28, null, 1); };
    XmasBg.start(document.getElementById('battleScreen'), document.getElementById('arena'));
  }
  // 🎬 KHÔNG vào trận ngay: dừng ở màn chờ "PRESS TO START" để fan bấm ▶ Start khi đã sẵn sàng quay màn hình.
  // Buff đã chốt xong nằm trong fanBuff, chỉ được áp vào lúc startGame() đẻ nhân vật.
  loadAvatars(()=>showVsWaitScreen());
}
// 👹 BOSS RAID đã bỏ (anh dặn 30/10: hết nhiệm vụ) — không còn lối vào; bossCtx luôn null nên các nhánh boss còn sót trong code không bao giờ chạy
function closeBoss(){
  bossCtx=null;
  if(animId) cancelAnimationFrame(animId); animId=null; isPaused=false;
  stopAllBattleMusic(); _ffa3ClearArrays(); picks=[null,null];
  _setArenaSize(ARENA_NORMAL.w, ARENA_NORMAL.h, ARENA_NORMAL.ss);
  document.getElementById('battleScreen').classList.remove('boss-mode'); document.documentElement.classList.remove('fan-page');
  { const el=document.getElementById('vsLabel'); if(el) el.style.display=''; }
  { const _bb=document.querySelector('.battle-settings .btn-back'); if(_bb) _bb.setAttribute('onclick','goToSelect()'); }
  document.querySelectorAll('.screen').forEach(el=>el.classList.remove('active'));
  document.getElementById('mainMenuScreen').classList.add('active');
}
function closeFan(){
  fanCtx=null; fanBuff=null; loop._fanDone=false;
  if(window.XmasBg) XmasBg.stop();   // 🎄 tắt cảnh Giáng sinh
  document.getElementById('fanWheelOverlay').classList.remove('open');
  document.getElementById('fanResultOverlay').classList.remove('open');
  picks=[null,null];
  if(animId) cancelAnimationFrame(animId);
  animId=null; isPaused=false;
  stopAllBattleMusic();
  _ffa3ClearArrays();
  _setArenaSize(ARENA_NORMAL.w, ARENA_NORMAL.h, ARENA_NORMAL.ss);
  document.getElementById('battleScreen').classList.remove('fan-mode');
  document.documentElement.classList.remove('fan-page');
  document.getElementById('fanSidePanelLeft').style.display='none';
  document.getElementById('fanSidePanelRight').style.display='none';
  const vs=document.getElementById('vsLabel'); if(vs) vs.style.display='';
  document.querySelectorAll('.screen').forEach(el=>el.classList.remove('active'));
  document.getElementById('mainMenuScreen').classList.add('active');
}
function _ffa3ClearArrays(){
  bhFarEat=0; bxQuake=[]; bxDeath=null; _bjReset(); bxSmash=null; bxIsle=null; gcTitleBrk=null; gcEdgeBrk=[]; _gcEdgeSeg={}; _gcEdgeGaps=[]; jtFx=[]; jtStop=null; ucFx=[]; gcmFx=[]; _cdvReset(); _hssReset(); _cbcReset(); _lzReset(); _sjReset(); _slxReset(); _bkgReset(); _wdReset(); fpFx=[]; fpMarked=[]; mtPieces=[]; mtFx=[]; mtBoardA=0; fdMarks.length=0; _gcEdgeBroken=null; pdPeels=[]; pdFx=[]; pdTexts=[]; njSmoke=[]; robFx=[]; cyFx=[]; mxScars=[]; mxXcFx=[]; ivV=null; nlDots=[]; nlHist=[]; nlRew=null; _nlRewAcc=0; nlCrt=null; nlOsd=null; nlOff=null; nlBlack=false; nlFx=[]; nlHushUntil=-1; _nlClearOv(); mwlFx=[]; mwlSong=null; stvFx=[]; shcFx=[]; shcArmy=null; stvShots=[]; stvHoles=[]; stvPools=[]; stvBeacons=[]; smnFx=[]; smnCasts=[]; cxGhosts=[]; cxFx=[]; cxHuh=null; btcCats=[]; btcFx=[]; bbSum=[]; bbFx=[]; _wzReset(); _cbReset(); if(typeof _cgdReset==='function') _cgdReset(); _gtReset(); _jyReset(); kfFx=[]; kfGhosts=[]; _btcStopAll(); gkPits=[]; gkSlabs=[]; gkFx=[]; sxBlasters=[]; sxFx=[]; sxTp=null; sxAsh=[]; sxShat=null; _sxBand=null; acFx=[]; ccKibs=[]; ccFx=[]; ccSpawnT=0; ccLastXY=null; snDream=null; snPops=[]; njKamui=[]; flBreaks=[]; mmFly=[]; mmWall=[]; mmFx=[]; gdQi=[]; gdBooms=[]; feWaves=[]; feClaws=[]; _feHellReset(); lbBalls=[]; lbFx=[]; bcToasts=[]; bcFx=[]; bcDark=0; bcPx=null; bcBangT=null; bcStarT=null; idMito=[]; fighters=[]; projectiles=[]; bombs=[]; floatTexts=[]; particles=[]; deathShards=[]; dcShards=[]; dcRageFx=[]; bxFx=[]; rcFx=[]; smFx=[]; egHitFx=[]; cvFx=[]; holyLasers=[]; holyFires=[]; hwParts=[]; ldBlood=[]; ldSplats=[]; ldMist=[]; rbBits=[]; ldSprayP=[]; arStoneBits=[]; arPoofs=[]; arDust=[]; sdFx=[]; sdBanner=null; mwPurple=null; mwHole=null; frRem=null; dpRainK=0; dpRipples=[]; dpWx={cloud:0, rain:0, storm:0, nextBolt:0, bolt:null, nextFlash:0, flash:null}; psCine=null; psAfter=null; psWipe=null; psShards=[]; psDust=[]; psCrater=null; mwBits=[]; mwShards=[]; mwKitkat=[]; scEcho=[]; hmShadows=[]; hmEyes=[]; _hmEyeCD=150; hmWisps=[]; _hmWispCD=120; saWin=null; saShatter=null; hmWin=null; saBolts=[]; smCine=null; smPre=null; _smPin=null; egAwaken=null; _smWater=null; if(typeof _mixGain!=='undefined' && _mixGain){ try{ _mixGain.gain.cancelScheduledValues(0); _mixGain.gain.value=1; }catch(e){} } scPuffs=[]; scEmbers=[]; sdActors=[]; sdProjs=[]; sdZzz=[]; _dlReset(); _wcRainReset(); _azReset(); _vbReset(); _rfReset(); _duoReset(); popRingFx=[]; batRangs=[]; clapFx=[]; evilSouls=[]; egWisps=[]; snowBursts=[]; _cdgQuake=0; cnPans=[]; cnCooks=[]; cnTexts=[]; saxSquirtles=[]; saxWaves=[]; esgNotes=[]; fkPuffs=[]; fkHoi=[]; fkWisps=[]; fkSkulls=[]; _fkDmgT=0; _fkSecT=0; _fkGasA=0; frSeq=null; frEgg=null; cdgDust=[]; scFires=[]; impactStars=[]; airCracks=[]; mlemSplashFx=[]; fireBursts=[]; emoDmgFx=[]; germanSoldiers=[]; battleFreezeTimer=0; blackHoles=[]; bananaPeels=[]; coughGerms=[]; coughBlobs=[]; droolPuddles=[]; _drlTrailCache=null; _drlBubbles=[]; alienUfos=[]; maxwellTnts=[]; dogeKnights=[]; mewingStatues=[]; scaredGhosts=[]; dawaeSwarm=[]; capybaraKnives=[]; cryCats=[]; dogeClones=[]; mspClones=[]; fanFx=[]; wgChickens=[]; wgFallItems=[]; wgDragon=null; wgTornado=null; _idFlashes=[]; mvPulses=[]; _elTrailCache=null; slapPortals=[]; uiaClones=[]; rrRollTexts=[]; fdSmoke=[]; _elRitT=0; _elEye=null; _elSoul=null; _elEyePend=null; _elSeize=null; kingLasers=[]; kingHealRings=[]; kingSummonFx=[]; dddComboFx=[]; musicNoteFx=[]; bongoRings=[]; stalinBlasts=[]; stalinCharges=[]; apples=[]; flowers=[]; flowerShatters=[]; flCos=null; fcBloom=null; flowerZoom=0; flowerSpotlight=0; flowerSeqT=0; flowerSeqFC=null; loadingArrows=[]; susSummons=[]; susExplosions=[]; susFx=[]; susDark=null; dogeFx=[]; susVoteT=0; susVotePhase=null; susVoteCat=null; susVoteTarget=null; swordSlashes=[]; holyBeams=[]; knifeBoomerangs=[]; heckerBolts=[]; yukiFish=[]; commanderSoldiers=[]; cmFx=[]; cmBul=[]; _cmKbL.clear(); batSwarm=[]; vfxAnims=[]; speedLines=[]; arenaShock=0; confetti=[]; koWinner=null; depressedOverlays=[]; rainbowTrails=[]; cars=[]; lightningBolts=[]; tick=0;
  screenShake={x:0,y:0,dur:0,str:0}; slowMoTimer=0; hitStopFrames=0; hitStopCD=0; koZoom=0;
}
function ffa3Start(){
  if(_ffa3PickedIdxs.some(x=>x==null) || _ffa3PickedIdxs.length!==FFA3_N) return;
  const idxs=_ffa3PickedIdxs.slice();

  document.getElementById('ffa3PickerOverlay').classList.remove('open');
  document.querySelectorAll('.screen').forEach(el=>el.classList.remove('active'));
  document.getElementById('battleScreen').classList.add('active');

  if(animId) cancelAnimationFrame(animId);
  animId=null; isPaused=false; _gameTickAccum=0;
  stopAllBattleMusic();
  _ffa3ClearArrays();

  ffa3Ctx={};
  // 🖥️ 2026-09-12: bỏ hẳn khung layout ngang riêng (#ffa3Screen/.ffa3-layout), THU VỀ ĐÚNG khung dọc 9:16 +
  // camera bám của Solo 1vs1 (y hệt cách 2vs2 đã làm, xem duoStart()) theo yêu cầu "sửa lại y như 2vs2".
  // Tiêu đề "LAST ONE STANDING" giờ vẽ THẲNG TRONG canvas (_camPaintWorldUI, nhánh ffa3Ctx), không còn panel
  // HTML 2 bên hay hàng tên versus rời rạc nữa. #ffa3Screen/#ffa3VsLabel/#ffa3CtaMsg/#ffa3SidePanelLeft/Right
  // vẫn còn trong DOM nhưng không còn được kích hoạt/ghi vào nữa.
  _setArenaSize(ARENA_NORMAL.w*CROWD_ARENA_K, ARENA_NORMAL.h*CROWD_ARENA_K, ARENA_NORMAL.ss/CROWD_ARENA_K);

  const arenaWrap=document.querySelector('.arena-wrap');
  document.querySelector('.battle-frame').appendChild(arenaWrap);
  document.getElementById('tbRosterBar').style.display='none';
  // ◀ LAST ONE STANDING KHÔNG còn bảng kết quả (hết trận là camera zoom vào người thắng rồi dừng, y hệt
  // Solo 1vs1/2vs2) nên nút Back dùng chung của battle-settings là đường thoát duy nhất.
  { const _bb=document.querySelector('.battle-settings .btn-back'); _bb.style.display=''; _bb.setAttribute('onclick','closeFfa3()'); }

  picks = idxs.slice();

  // 🥊 hộp trợ giúp giữa trận: ĐÃ BỎ theo yêu cầu (không còn gọi _ffa3PowerupTick() cho chế độ này nữa)
  _ffa3Powerup=null; _ffa3Telegraph=null; _ffa3CtaState=null;

  // 🎬 load sẵn avatar rồi DỪNG LẠI ở màn "PRESS TO START" (y hệt Solo/2vs2) — để người quay video bấm ▶ Start
  // đúng lúc mình sẵn sàng, KHÔNG lao thẳng vào trận ngay khi vừa chọn xong nhân vật như trước.
  loadAvatars(()=>{ showVsWaitScreen(); });
}
// bấm ▶ START lúc đang ở màn "PRESS TO START" của 3-Way Battle — dàn N người thật sự vào sàn rồi mới bắt đầu vòng lặp
// 🏆 info 4 đấu thủ ra 2 panel bên (2 người/bên) — MỖI NGƯỜI 1 MÀU, khớp đúng màu viền của họ trên sàn.
// Dùng FFA_INK_COLORS (bản đậm) chứ không phải FFA_TEAM_COLORS: màu sàn được chọn để nổi trên nền xanh đậm,
// đặt thẳng lên nền be sáng của panel thì mấy màu như vàng/xanh nhạt gần như mất hút.
function _ffa3RenderSidePanels(){
  const _row=(i)=>{
    const c=getSlotChar(i);
    if(!c) return '';
    const nm=_nameParts(c.name).main;
    const sk=CHAR_BLURB_SHORT[c.charKey]||CHAR_BLURB_SHORT._default||'';
    const col=FFA_INK_COLORS[i%FFA_INK_COLORS.length];
    return `<div class="rt-side-mech-row" id="ffa3Row${i}" style="color:${col}">`
         + `<div class="rt-side-mech-name">${nm}</div>`
         + `<div class="rt-side-mech-desc">${sk}</div></div>`;
  };
  const n=_ffa3PickedIdxs.length, half=Math.ceil(n/2);
  let l='', r='';
  for(let i=0;i<n;i++){ if(i<half) l+=_row(i); else r+=_row(i); }
  document.getElementById('ffa3SidePanelLeft').innerHTML  = l;
  document.getElementById('ffa3SidePanelRight').innerHTML = r;
}
function ffa3ActuallyStart(){
  const idxs=_ffa3PickedIdxs.slice();
  const n=idxs.length;
  if(animId) cancelAnimationFrame(animId);
  animId=null; isPaused=false; _gameTickAccum=0;
  // 🔇 bấm START/Rematch lại giữa hoặc sau trận cũ → phải tắt sạch nhạc/tiếng loop của trận cũ trước khi dựng
  // fighters mới, không thì nhạc của mấy con nhạc sĩ trận trước cứ chạy tiếp mãi (mất tham chiếu object cũ nên
  // không còn cách nào dừng được nữa về sau).
  stopAllBattleMusic();
  _ffa3ClearArrays();
  loop._ffa3Done=false;
  const cx=W/2, cy=H/2, rx=W*0.32, ry=H*0.33;
  for(let i=0;i<n;i++){
    const ang=-Math.PI/2 + i*(Math.PI*2/n); // dàn đều N người trên vòng elip quanh tâm sàn, bắt đầu từ đỉnh trên
    const f=new Fighter(i,i,cx+Math.cos(ang)*rx,cy+Math.sin(ang)*ry);
    f._entryTimer=0; f.hp=2000; f.maxHp=2000;
    // 🖥️ 2026-09-12: sàn thu về đúng cỡ Solo 1vs1 (480×460, từ 741×710) mà vẫn đông (4 người) — giảm 20%
    // cho vừa chỗ, y hệt 2vs2 (xem duoActuallyStart). → TĂNG LẠI 15% y như 2vs2 (0.8 × 1.15 = 0.92). → sân to 20% thì meme +5% (anh dặn 12/11)
    f.size*=0.92*CROWD_SIZE_K;
    fighters.push(f);
  }
  loop();
}
// hộp trợ giúp: cứ 10s rơi 1 cái (hồi 250 HP hoặc +30% dame 5s, random loại). Báo trước 3s bằng dấu hiệu tại đúng vị trí + đếm ngược 3-2-1 dưới khung;
// CTA like/sub chỉ nhấp nháy 2s giữa 2 lần rơi — 2 dòng chữ này ưu tiên if/else nên KHÔNG BAO GIỜ hiện chồng lên nhau.
function _ffa3RandPuType(){ return ['heal','dmg','speed'][Math.floor(Math.random()*3)]; }
function _ffa3PowerupTick(){
  _ffa3NextPowerupAt--;
  // chốt trước vị trí+loại đúng 3s trước khi rơi, để vẽ dấu hiệu cảnh báo tại đúng chỗ nó sắp xuất hiện
  if(!_ffa3Powerup && !_ffa3Telegraph && _ffa3NextPowerupAt<=180 && _ffa3NextPowerupAt>0){
    _ffa3Telegraph = {
      x: W*0.15+Math.random()*(W*0.7),
      y: H*0.15+Math.random()*(H*0.7),
      type: _ffa3RandPuType(),
    };
  }
  if(_ffa3NextPowerupAt<=0){
    const src=_ffa3Telegraph || { x:W*0.15+Math.random()*(W*0.7), y:H*0.15+Math.random()*(H*0.7), type:_ffa3RandPuType() };
    _ffa3Powerup = { x:src.x, y:src.y, type:src.type, spawnT:0 };
    _ffa3Telegraph = null;
    _ffa3NextPowerupAt = 600;
  }
  if(_ffa3Powerup){
    _ffa3Powerup.spawnT++;
    const pu=_ffa3Powerup;
    // ⚠️ check va chạm CHẠY NGAY TRONG CÙNG TICK hộp vừa xuất hiện (_ffa3Powerup vừa được gán ở khối trên, spawnT vừa =1)
    // → 1 nhân vật ĐANG ĐỨNG SẴN đúng chỗ hộp rơi vẫn ăn được ngay, không cần đợi bước chân tiếp theo mới tính va chạm
    for(const f of fighters){
      if(f.dead) continue;
      const d=Math.sqrt((f.x-pu.x)**2+(f.y-pu.y)**2);
      if(d<f.size+16){
        if(pu.type==='heal'){
          f.hp=Math.min(f.maxHp,f.hp+250);
          floatTexts.push({x:f.x,y:f.y-f.size-20,text:'+250 HP',color:FFA3_PU_META.heal.col,life:50,big:true});
          kingHealRings.push({x:f.x,y:f.y,life:40,maxLife:40}); // vòng hào quang hồi máu — dùng lại đúng VFX của King Cheems
        } else if(pu.type==='dmg'){
          f._ffa3DmgBuffTimer=300; // 5s — hiện nhấp nháy đỏ đúng silhouette (xem chỗ vẽ avatar)
          floatTexts.push({x:f.x,y:f.y-f.size-20,text:'+30% DMG',color:FFA3_PU_META.dmg.col,life:50,big:true});
        } else {
          f._ffa3SpeedBuffTimer=300; // 5s — +30% cả tốc di chuyển lẫn tốc đánh
          floatTexts.push({x:f.x,y:f.y-f.size-20,text:'+30% SPEED',color:FFA3_PU_META.speed.col,life:50,big:true});
        }
        spawnParticles(pu.x,pu.y,FFA3_PU_META[pu.type].col,14,false,true);
        addShake(4,6);
        _ffa3Powerup=null;
        break;
      }
    }
  }
  // đếm ngược các buff đang có — CHUYỂN sang update() (chạy vô điều kiện mọi mode, xem chỗ khai báo
  // _ffa3DmgBuffTimer/_ffa3SpeedBuffTimer ở đó) từ khi Rick Roll cần buff box hoạt động cả ngoài FFA3/2vs2.
  // tên nhân vật vừa chết chuyển màu xám trên dòng versus
  for(let i=0;i<fighters.length;i++){
    const f=fighters[i];
    if(f.dead && !f._ffa3NameGrayed){
      f._ffa3NameGrayed=true;
      const sp=document.getElementById((duoCtx?'duoName':'ffa3Name')+i);
      if(sp) sp.classList.add('fv-dead');
      // 🏆 Last One Standing: hàng tên trên sàn đã bỏ → xám luôn khối info của người vừa bị loại ở panel bên
      if(ffa3Ctx){ const _row=document.getElementById('ffa3Row'+i); if(_row) _row.classList.add('ffa3-out'); }
    }
  }
  // dấu hiệu cảnh báo tại đúng vị trí+loại buff sắp rơi (3s trước, vòng khoá mục tiêu thu nhỏ dần + icon mờ dần rõ)
  if(_ffa3Telegraph){
    const tg=_ffa3Telegraph;
    const p = 1-Math.max(0,_ffa3NextPowerupAt)/180;
    const _tgm = FFA3_PU_META[tg.type] || FFA3_PU_META.heal;
    const col = _tgm.col;
    ctx.save();
    ctx.translate(tg.x,tg.y);
    ctx.rotate(Date.now()/450);
    ctx.setLineDash([7,6]);
    ctx.strokeStyle=col;
    ctx.globalAlpha=0.5+0.3*Math.sin(Date.now()/110);
    ctx.lineWidth=2.5;
    ctx.beginPath(); ctx.arc(0,0,30-p*10,0,Math.PI*2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.rotate(-Date.now()/450);
    ctx.globalAlpha=0.2+0.55*p;
    ctx.font=`${Math.round(14+8*p)}px serif`;
    ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText(_tgm.icon,0,0);
    ctx.restore();
  }
  // hộp thật đang chờ nhặt — thiết kế mới, "nảy" to lên lúc vừa xuất hiện
  if(_ffa3Powerup) _ffa3DrawPowerupBox(_ffa3Powerup);
  // dòng chữ dưới khung: đếm ngược buff (3s cuối trước khi rơi) > CTA nhấp nháy (2s, giữa chu kỳ) > để trống
  {
    const elapsed = 600-_ffa3NextPowerupAt;
    let state=null, secLeft=0;
    if(_ffa3NextPowerupAt>=1 && _ffa3NextPowerupAt<=180){ state='warn'; secLeft=Math.ceil(_ffa3NextPowerupAt/60); }
    else if(elapsed>=180 && elapsed<300){ state='cta'; }
    const stateKey = state==='warn' ? ('warn'+secLeft) : state;
    if(stateKey!==_ffa3CtaState){
      _ffa3CtaState=stateKey;
      const el=document.getElementById(duoCtx?'duoCtaMsg':'ffa3CtaMsg');
      if(el){
        if(state==='warn'){
          el.innerHTML=`<span class="bottom-cta-line ffa3-warn-line">⚠️ BUFF IN ${secLeft}...</span>`;
          el.classList.remove('ffa3-cta-blink');
        } else if(state==='cta' && !CTA_OFF){
          el.innerHTML=`<span class="bottom-cta-line">❤️ Don't forget to like, comment<br>&amp; share to support us</span>`;
          el.classList.add('ffa3-cta-blink');
        } else {
          el.innerHTML='';
          el.classList.remove('ffa3-cta-blink');
        }
      }
    }
  }
}
// hộp buff redesign: khối gradient bo góc viền đen, icon lớn giữa + nhãn pixel-font phía dưới, nảy nhẹ lên-xuống, "nảy" to (pop) lúc vừa xuất hiện
const FFA3_PU_META = {
  heal:  { col:'#4ade80', colDark:'#1b7a43', icon:'❤️', label:'+250 HP' },
  dmg:   { col:'#ff9800', colDark:'#b35900', icon:'⚡', label:'+30% DMG' },
  speed: { col:'#29b6f6', colDark:'#0d5a85', icon:'💨', label:'+30% SPEED' },
};
function _ffa3DrawPowerupBox(pu){
  const _pm = FFA3_PU_META[pu.type] || FFA3_PU_META.heal;
  const col = _pm.col, colDark = _pm.colDark, icon = _pm.icon;
  const growDur=16;
  let scale=1;
  if(pu.spawnT<growDur){
    const p=pu.spawnT/growDur;
    scale = p<0.6 ? 0.2+(1.2-0.2)*(p/0.6) : 1.2-0.2*((p-0.6)/0.4);
  }
  const pulse=0.75+0.25*Math.sin(Date.now()/160);
  const bob=Math.sin(Date.now()/220)*3;
  ctx.save();
  ctx.translate(pu.x,pu.y+bob);
  ctx.scale(scale,scale);
  ctx.shadowColor=col; ctx.shadowBlur=16*pulse;
  const g=ctx.createLinearGradient(0,-24,0,24);
  g.addColorStop(0,'#ffffff'); g.addColorStop(0.3,col); g.addColorStop(1,colDark);
  ctx.fillStyle=g;
  ctx.strokeStyle='#1a1a1a'; ctx.lineWidth=3;
  ctx.beginPath(); ctx.roundRect(-24,-24,48,48,11); ctx.fill();
  ctx.shadowBlur=0; ctx.stroke();
  ctx.font='30px serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillText(icon,0,1);
  ctx.restore();
  ctx.save();
  ctx.font=`bold 9px "Press Start 2P",monospace`;
  ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.lineWidth=3; ctx.strokeStyle='#000';
  ctx.fillStyle=col;
  const label = _pm.label;
  ctx.strokeText(label, pu.x, pu.y+bob+24*scale+13);
  ctx.fillText(label, pu.x, pu.y+bob+24*scale+13);
  ctx.restore();
}
// ===== 🐶 THIS IS FINE DOG — CẢ SÀN BỐC CHÁY =====
// Nó ngồi im, không đánh ai. Toàn bộ sát thương đến từ chính cái sàn: mọi meme VÀ mọi quân triệu hồi mất máu
// mỗi 0.5s, cứ 4s thì lửa to thêm 1 nấc và sát thương NHÂN ĐÔI (10 → 20 → 40 → 80...). Chính nó cũng cháy
// nhưng chỉ chịu 1/3. Mỗi lần lên nấc thì nó nhấp 1 ngụm nước và lẩm bẩm "THIS IS FINE".
const FD_STAGE_TICKS = 300;   // 5s/nấc
const FD_DMG_TICKS   = 30;    // gây sát thương mỗi 0.5s
const FD_BASE_DMG    = 10;    // nấc 0 = 10 máu mỗi 0.5s, NHÂN ĐÔI mỗi nấc: 10 → 20 → 40 → 80...
const FD_SIP_TICKS   = 96;    // ~1.6s hoạt ảnh uống nước sau mỗi lần lên nấc
const FD_LIGHT_DELAY = 120;   // 2s đầu trận chưa cháy gì — hết 2s con chó mới thắp lửa
// 🔥 tốc độ chạy khung hình lửa, tính theo TỐC ĐỘ (không phải thời gian): 1 = đúng nhịp gốc, <1 = chậm hơn gốc.
// Lịch sử: gốc → "nhanh hơn 20%" (x1.2) → "chậm lại 35%" (x0.65, tức còn 65% TỐC ĐỘ vừa có) = 1.2*0.65 = 0.78
// → vẫn bị chê "cháy hơi nhanh" nên giảm thêm 1 nấc rõ rệt xuống 0.55 (chậm hơn gốc gần một nửa).
const FD_FLAME_SPEED = 0.55;
function _fdStageOf(f){ return Math.floor((f._fdT||0)/FD_STAGE_TICKS); }
// 🔊 bật một lớp tiếng lửa dạng loop, đúng 1 lần, cất ngay trên object con chó
function _fdStartFireSfx(dog, field, key, vol){
  if(dog[field]) return;
  const a=AUDIO_SAMPLES[key]?.cloneNode();
  if(!a) return;
  a.loop=true; a.volume=vol;
  _registerBgMusic(a, vol); _mixRoute(a);
  try{ a.play().catch(()=>{}); }catch(e){}
  dog[field]=a;
}
function _fineDogTick(frozen){
  if(frozen) return;   // đóng băng toàn trận thì lửa cũng ngưng, không âm thầm trừ máu
  for(const dog of fighters){
    if(dog.type!=='finedog' || dog.dead) continue;
    // ⏳ 2s ĐẦU TRẬN chưa thắp lửa: sàn sạch, chưa ai mất máu. Đếm xong mới bắt đầu mọi thứ.
    if((dog._fdWait||0) < FD_LIGHT_DELAY){ dog._fdWait=(dog._fdWait||0)+1; continue; }
    const _stTruoc=_fdStageOf(dog);
    dog._fdT=(dog._fdT||0)+1;
    const _st=_fdStageOf(dog);
    // 🔊 tiếng lửa: nổ lép bép nền ngay từ lúc thắp, và từ giây thứ 8 chồng thêm lớp lửa gào.
    //    Cả hai treo trên chính con chó nên _stopFighterSfx() tắt sạch lúc nó chết / lúc thoát trận.
    _fdStartFireSfx(dog, '_fdCrackle', 'fd_crackle', 0.55);
    if(dog._fdT>=480) _fdStartFireSfx(dog, '_fdRoar', 'fd_roar', 0.5);
    if((dog._fdSipT||0)>0) dog._fdSipT--;
    // 🔥 LÊN NẤC: lửa to thêm, sát thương nhân đôi → nhấp ngụm nước + "THIS IS FINE"
    if(_st>_stTruoc){
      _fdAddFires(dog, FD_FIRE_PER_STAGE);   // 🔥 mỗi nấc bén thêm 2 đốm mới (nhỏ, rồi tự lớn dần theo tuổi của chúng)
      dog._fdSipT=FD_SIP_TICKS;   // mỗi lần lửa lên nấc: nhấp ĐÚNG 2 HỚP nước
      dog._cgSay={ text:'THIS IS FINE', life:85, maxLife:85, red:false };   // bong bóng thoại (floatTexts bị bộ lọc xoá, xem _drawSayBubble)
      addShake(5+Math.min(9,_st*2), 10);
      playSound('fire');
    }
    // 🔥 nhịp sát thương 0.5s — quét CẢ fighters LẪN mọi quân triệu hồi có máu (lửa là của cả cái sàn,
    // không chừa ai; đây cũng đúng lớp lỗi hay quên summon trong file này)
    dog._fdDmgCD=Math.max(0,(dog._fdDmgCD||0)-1);
    if(dog._fdDmgCD<=0){
      dog._fdDmgCD=FD_DMG_TICKS;
      // 🔥 sát thương NHÂN ĐÔI mỗi nấc 5s: 10 → 20 → 40 → 80... áp cho MỌI thân trên sàn.
      //    (Fine Dog vẫn chỉ chịu 1/3 — nó ngồi giữa đám cháy mà vẫn "this is fine".)
      _fdEnsureFires(dog);
      const _dmgNac = FD_BASE_DMG*Math.pow(2,_st);
      const _anDon=(u, laDog)=>{
        if(!u || u.dead || (u.hp!==undefined && u.hp<=0)) return;
        if(typeof u.takeDamage!=='function') return;
        const _d = laDog ? Math.max(1, Math.round(_dmgNac/3)) : _dmgNac;
        _dmgTu(dog);   // 📒 lửa sàn: công của Fine Dog
        u.takeDamage(_d, null, false, true, '🔥', null, true); _dmgBy=null;   // quân đang bất tử bỏ qua đòn → không để sót tên chủ sang đòn sau
      };
      for(const arr of _hpSummonArrays()) for(const u of arr) _anDon(u, false);
      for(const f of fighters) _anDon(f, f===dog);   // ⚠️ summon trước, fighter sau
    }
    // 🔥 CỜ HÌNH ẢNH: mọi thân còn sống trên sàn đều hiện hiệu ứng CHÁY (kể cả chính Fine Dog).
    // ⚠️ CHỈ là cờ vẽ — KHÔNG đụng vào this.burn, vì burn thật có nhịp trừ máu riêng, bật lên là dame chồng đôi.
    if(!frozen){
      for(const f of fighters){ if(!f.dead) f._fdBurnFx=4; }
    }
  }
}
// 🔥 vẽ lửa nền sàn — gọi NGAY SAU drawArena(), TRƯỚC khi vẽ nhân vật, để lửa nằm dưới chân.
// ⚡ giữ RẺ: mỗi frame chỉ vài lệnh fill gradient (fill-rate mới là chỗ tốn của game này, xem ghi chú Wet Cat),
// phần "lưỡi lửa" để particle lo (đã có sẵn trần _PARTICLE_CAP nên không sợ phình).
// ⚡ HIỆU NĂNG: bản đầu vẽ thẳng 4 gradient full-screen + 18 path gradient MỖI FRAME → đo 34ms/frame ở nấc cao
// (nền chỉ 0.16ms). Bản thứ hai nướng sẵn rồi blit 5 lớp có globalCompositeOperation='lighter' → còn TỆ HƠN, 48ms:
// blend 'lighter' trên diện tích lớn là đường chậm nhất của canvas. Bản này gom TẤT CẢ (ánh hắt + lửa) vào ĐÚNG 1
// canvas nướng sẵn (rộng 2W để cuộn ngang), mỗi frame chỉ còn 1 lệnh drawImage source-over + tối đa 1 fillRect màu đặc.
// 🔥 5 ĐÁM LỬA trên sàn: vào trận là bén sẵn 5 đám nhỏ ở vị trí ngẫu nhiên, cứ 4s lại cháy to thêm 1 nấc.
// Sát thương: MỌI meme/quân triệu hồi trên sàn mất 20 máu mỗi 0.5s (cháy cả sàn), ai ĐANG CHẠM vào đám lửa thì
// ăn GẤP ĐÔI. Riêng Fine Dog chỉ chịu 1/3.
// ⚠️ ĐÃ THỬ VÀ LOẠI: dải lửa liền chạy dọc mép sàn dưới — đẹp nhưng là "sàn bốc cháy" chung chung, không có
//    chỗ nào để né/đụng, nên không tạo được luật "chạm lửa thì ăn gấp đôi".
const FD_FIRE_START     = 4;    // vào trận có sẵn 4 đốm
const FD_FIRE_PER_STAGE = 2;    // mỗi nấc 5s bén thêm 2 đốm mới
const FD_FIRE_MAX       = 40;   // trần cho trận dài, tránh phình vô hạn
// quầng sáng chân lửa nướng sẵn 1 lần — trước đây tạo createRadialGradient cho TỪNG đốm MỖI KHUNG,
// giờ số đốm tăng dần theo thời gian nên phải bỏ hẳn kiểu đó
let _fdGlowSprite=null;
function _fdGetGlowSprite(){
  if(_fdGlowSprite) return _fdGlowSprite;
  const R=64, cv=document.createElement('canvas'); cv.width=cv.height=R*2;
  const c=cv.getContext('2d');
  const g=c.createRadialGradient(R,R,0,R,R,R);
  g.addColorStop(0,'rgba(255,110,20,0.55)'); g.addColorStop(1,'rgba(255,140,20,0)');
  c.fillStyle=g; c.beginPath(); c.arc(R,R,R,0,Math.PI*2); c.fill();
  _fdGlowSprite=cv; return cv;
}
function _fdAddFires(dog, n){
  for(let i=0;i<n && dog._fdFires.length<FD_FIRE_MAX;i++){
    // rải đều quanh sàn, tránh dính sát mép và tránh chồng lên nhau
    let bx=0,by=0;
    for(let _t=0;_t<40;_t++){
      bx=W*(0.10+Math.random()*0.80); by=H*(0.14+Math.random()*0.76);
      let _gan=false;
      // không chồng lên đám lửa khác
      for(const o of dog._fdFires){ if(Math.hypot(o.x-bx,o.y-by) < Math.min(W,H)*0.17){ _gan=true; break; } }
      // ⚠️ và KHÔNG bén ngay dưới chân meme lúc mới vào trận — nếu không vừa vào là dính lửa sẵn, không kịp né
      if(!_gan) for(const f of fighters){
        if(f.dead) continue;
        if(Math.hypot(f.x-bx,f.y-by) < (f.size||40)+Math.min(W,H)*0.10){ _gan=true; break; }
      }
      if(!_gan) break;
    }
    // 🕒 `born` = mốc thời gian đốm này bén lửa. Kích cỡ tính theo TUỔI RIÊNG của nó, nên đốm vào sau
    //    luôn nhỏ hơn đốm vào trước và tự lớn dần từ lúc mới bén.
    dog._fdFires.push({ x:bx, y:by, born:dog._fdT||0, pha:Math.floor(Math.random()*25), nhip:Math.floor(Math.random()*7), toc:0.78+Math.random()*0.57, lech:Math.random()*4000 });
  }
}
function _fdEnsureFires(dog){
  if(dog._fdFires && dog._fdFires.length) return;
  dog._fdFires=[];
  _fdAddFires(dog, FD_FIRE_START);
}
// bán kính 1 đốm theo TUỔI RIÊNG của nó (không phải theo nấc chung) — đốm mới bén thì bé, cháy lâu thì to
function _fdFireR(_k){ return Math.min(W,H)*(0.075+0.245*_k); }   // to hơn hẳn: cỡ tối đa ~0.32 cạnh sàn
function _fdFireK(dog, F){
  const _tuoi=((dog._fdT||0)-(F.born||0))/FD_STAGE_TICKS;   // đã cháy được bao nhiêu nấc
  return Math.min(1, _tuoi/4);                             // 4 nấc (20s) là đạt cỡ tối đa, trước phải 7 nấc nên nhìn mãi vẫn bé
}
let _fdLayerC=null, _fdLayerX=null, _fdLayerW=0, _fdLayerH=0;
const FD_LAYER_SCALE=0.5;   // lửa + khói vẽ ở nửa độ phân giải rồi phóng to: diện tích tô giảm 4 lần, lửa vốn nhòe nên nhìn y hệt
function _fdGetLayer(){
  const w=Math.max(1,Math.round(W*FD_LAYER_SCALE)), h=Math.max(1,Math.round(H*FD_LAYER_SCALE));
  if(!_fdLayerC || _fdLayerW!==w || _fdLayerH!==h){
    _fdLayerC=document.createElement('canvas'); _fdLayerC.width=w; _fdLayerC.height=h;
    _fdLayerX=_fdLayerC.getContext('2d'); _fdLayerW=w; _fdLayerH=h;
  }
  _fdLayerX.setTransform(1,0,0,1,0,0);
  _fdLayerX.clearRect(0,0,w,h);
  _fdLayerX.setTransform(FD_LAYER_SCALE,0,0,FD_LAYER_SCALE,0,0);
  _fdLayerX.globalAlpha=1;
  return _fdLayerX;
}
function _fineDogDrawFire(){
  let dog=null;
  for(const f of fighters){ if(f.type==='finedog' && !f.dead && !f._mwErased){ dog=f; break; } }
  if(!dog) return;
  if(!FD_FIRE_IMG.complete || !FD_FIRE_IMG.naturalWidth) return;
  if((dog._fdWait||0) < FD_LIGHT_DELAY) return;   // ⏳ chưa hết 2s chờ thì chưa có lửa để vẽ
  _fdEnsureFires(dog);
  const _st=_fdStageOf(dog);
  const _p=(dog._fdT||0)%FD_STAGE_TICKS/FD_STAGE_TICKS;
  const _k=Math.min(1,(_st+_p)/7);                  // 0 → 1: mức độ cháy
  const _fl=0.93+0.07*Math.sin(Date.now()/90);
  const _fw=FD_FIRE_IMG.naturalWidth/5, _fh=FD_FIRE_IMG.naturalHeight/5;
  const _fx=_fdGetLayer();   // 🔧 vẽ vào lớp phụ nửa độ phân giải

  const _glow=_fdGetGlowSprite();
  for(const F of dog._fdFires){
    const _kF=_fdFireK(dog,F);                       // TUỔI RIÊNG của đốm này
    const _R=_fdFireR(_kF);
    const _cao=_R*2.5, _rong=_cao*(_fw/_fh);
    // 🕒 đốm nhỏ cháy liu riu, đốm to cháy dữ dội — nhịp phát theo tuổi của chính nó
    // 🔥 TỐC ĐỘ CHÁY: gộp thẳng thành 1 hằng số duy nhất (FD_FLAME_SPEED) thay vì xâu chuỗi phần trăm nối tiếp
    //    (lần trước gộp "nhanh 20% rồi chậm 35%" sai công thức, kết quả vẫn nhanh hơn ý muốn — xem lịch sử ở khai báo hằng số).
    //    speed=1 = đúng nhịp gốc; speed<1 = chậm hơn gốc theo đúng tỉ lệ đó. toc = nhịp riêng mỗi đốm.
    const _nhipF=((185-100*_kF)+F.nhip*9)/FD_FLAME_SPEED/(F.toc||1);
    const _idx=(Math.floor((Date.now()+(F.lech||0))/_nhipF) + F.pha) % 25;
    const _gr=_R*1.9;
    _fx.globalAlpha=_fl*0.9;
    _fx.drawImage(_glow, F.x-_gr/2, F.y-_gr/2, _gr, _gr);
    _fx.globalAlpha=_fl;
    _fx.drawImage(FD_FIRE_IMG,(_idx%5)*_fw,Math.floor(_idx/5)*_fh,_fw,_fh,
                  F.x-_rong/2, F.y-_cao*0.86, _rong, _cao);
    _fx.globalAlpha=1;
  }

  // ám nóng toàn sàn khi lửa đã lớn
  if(_k>0.3){ ctx.fillStyle=`rgba(255,60,10,${(_k-0.3)*0.20*_fl})`; ctx.fillRect(0,0,W,H); }

  // 💨 KHÓI bốc lên từ chính mấy đám lửa, thưa/nhạt lúc nhỏ → dày khi cháy lớn
  dog._fdSmokeCD=(dog._fdSmokeCD||0)-1;
  const _tranKhoi=Math.round(10+34*_k);
  if(dog._fdSmokeCD<=0 && fdSmoke.length<_tranKhoi){
    dog._fdSmokeCD=Math.max(2, Math.round(10-6*_k));
    const F=dog._fdFires[(Math.random()*dog._fdFires.length)|0];
    const _Rs=_fdFireR(_fdFireK(dog,F));
    fdSmoke.push({
      x: F.x+(Math.random()-0.5)*_Rs, y: F.y-_Rs*(0.6+Math.random()*0.6),
      vx:(Math.random()-0.5)*0.35, vy:-(0.35+Math.random()*0.5),
      size:(8+Math.random()*13)*(0.7+0.9*_k), keo:0.75+Math.random()*0.8,
      life:Math.round(100+Math.random()*100), maxLife:1, seed:Math.random()*6.28,
    });
    const _sm=fdSmoke[fdSmoke.length-1]; _sm.maxLife=_sm.life;
  }
  for(let i=fdSmoke.length-1;i>=0;i--){
    const q=fdSmoke[i];
    q.life--;
    if(q.life<=0){ fdSmoke.splice(i,1); continue; }
    const a=q.life/q.maxLife;
    q.x+=q.vx+Math.sin(Date.now()/900+q.seed)*0.25;
    q.y+=q.vy; q.vy*=0.995;
    const _sz=q.size*(1.6-a*0.8);
    _fx.globalAlpha=Math.min(0.30,(0.06+0.20*_k)*a);
    const _sp=_fdGetSmokeSprite();
    const _dw=_sz*2.6*q.keo, _dh=_sz*2.6*(2-q.keo);
    _fx.drawImage(_sp, q.x-_dw/2, q.y-_dh/2, _dw, _dh);
  }
  _fx.globalAlpha=1;
  ctx.drawImage(_fdLayerC, 0,0, W,H);   // dán một lần lên sàn
}
const RICKROLL_DANCE_TICKS = 379; // ~6.32s bài rick-rolled-meme, đo bằng afinfo — khớp đúng thời lượng nhạc thật
// 🎁 hộp Rick Roll: TO HƠN và NHIỀU HƠN hộp 3-Way/2vs2 (24 → 36 nửa cạnh, 3 → 5 hộp) để dễ giẫm trúng hơn,
// KHÔNG đụng gì tới chỗ rơi hay cơ chế di chuyển của địch.
const RICK_BOX_MAX = 5;
const RICK_BOX_R = 36; // nửa cạnh hộp — dùng CHUNG cho cả lúc vẽ lẫn bán kính nhặt, để hình và vùng chạm luôn khớp
// 🎁 RICK ROLL: chạy VÔ ĐIỀU KIỆN mọi mode (không như hộp 3-Way/2vs2 chỉ chạy lúc ffa3Ctx||duoCtx) — hộp là 1 KỸ NĂNG
// NHÂN VẬT (this.type==='rickroll'), không phải cơ chế riêng của 1 chế độ, nên phải hoạt động ở Solo/Tournament/Team
// Battle/Commenter y hệt 3-Way/2vs2. Đặt hộp trên CHÍNH Fighter Rick Roll (this._rrBoxes), không dùng biến global
// như _ffa3Powerup, để nhỡ có 2 Rick Roll cùng sàn (Random Tournament/Team Battle) mỗi con có hộp riêng không đụng nhau.
function _rickrollTick(frozen){
  for(const rr of fighters){
    if(rr.type!=='rickroll' || rr.dead) continue;
    // 🎁 ĐẾM GIỜ + THẢ HỘP nằm ở ĐÂY chứ không phải doAbility(): doAbility bị bỏ qua hoàn toàn lúc this.stun>0,
    // nên để bên đó thì đúng lúc Rick đang nhảy cùng nạn nhân là cả sàn ngừng sinh hộp mới (hết vũ điệu mới có
    // hộp trở lại) — trong khi hộp là thứ TỰ RƠI trên sàn, chẳng liên quan gì tới việc Rick có cử động được không.
    if(rr._introLock<=0){
      rr._rrNextAt=Math.max(0,(rr._rrNextAt||0)-1);
      if(rr._rrNextAt<=0 && rr._rrBoxes.length<RICK_BOX_MAX){
        const _rrIsTroll=Math.random()<0.75;
        // hiển thị luôn 1 trong 3 icon buff thật cho MỌI hộp (kể cả hộp lừa) — nhìn không phân biệt được,
        // chỉ biết sau khi nhặt. disguiseAs CHỈ dùng để vẽ; type mới quyết định thật/lừa.
        let _bx=0,_by=0;
        for(let _try=0; _try<14; _try++){
          _bx = W*0.15+Math.random()*(W*0.7);
          _by = H*0.15+Math.random()*(H*0.7);
          let _dinhDich=false;
          for(const f of fighters){
            if(f===rr || f.dead || f.team===rr.team) continue;
            if(Math.hypot(f.x-_bx, f.y-_by) < f.size+RICK_BOX_R+26){ _dinhDich=true; break; }
          }
          if(!_dinhDich) break;
        }
        // ⚠️ hộp THẬT phải hiện ĐÚNG icon của chính nó — trước đây disguiseAs random độc lập nên dẫm vào ô
        // "+30% DMG" lại được hồi máu, dẫm ô hồi máu thì chẳng có gì. Chỉ hộp LỪA mới cần đội lốt ngẫu nhiên.
        const _rrType=_rrIsTroll?'troll':_ffa3RandPuType();
        rr._rrBoxes.push({ x:_bx, y:_by, type:_rrType, disguiseAs:(_rrIsTroll?_ffa3RandPuType():_rrType), spawnT:0 });
        rr._rrNextAt=240; // 4s
      }
    }
    for(let bi=rr._rrBoxes.length-1; bi>=0; bi--){
      const box=rr._rrBoxes[bi];
      if(frozen){ _rickrollDrawBox(box); continue; } // đóng băng: giữ nguyên hộp, không cho ai nhặt
      box.spawnT++;
      let picked=false;
      for(const f of fighters){
        // ⚠️ rr === f bị loại thẳng ở đây: Rick KHÔNG bao giờ tự nhặt được hộp của chính nó, kể cả đứng ngay chỗ hộp rơi.
        // f.team===rr.team cũng loại luôn: hộp của Rick chỉ dành cho ĐỊCH, có đồng minh (Team Battle/2vs2/3-Way) thì
        // đồng minh không được nhặt — trước đây thiếu chốt này nên đồng minh lỡ dẫm vào hộp lừa bị rickroll oan.
        if(f===rr || f.dead || f.team===rr.team) continue;
        const d=Math.sqrt((f.x-box.x)**2+(f.y-box.y)**2);
        if(d<f.size+RICK_BOX_R){
          if(box.type==='troll'){
            _rrSpawnRollText(f.x, f.y, f.size);   // 💥 chữ nổ kiểu truyện tranh, xem _rrRollTextsTick()
            // 🕺 khoá tại chỗ cho tới hết nhạc: dùng CHUNG this.stun (đã tự chặn moveLogic()/doAbility() sẵn có trong
            // update()) + _rrDanceT riêng để tính sát thương mỗi giây/thời lượng hiệu ứng — cả nạn nhân LẪN Rick đều dính
            f.stun=Math.max(f.stun,RICKROLL_DANCE_TICKS); f._rrDanceT=RICKROLL_DANCE_TICKS; f._rrBy=rr;
            rr.stun=Math.max(rr.stun,RICKROLL_DANCE_TICKS); rr._rrDanceT=RICKROLL_DANCE_TICKS; rr._rrIsRick=true;
            addShake(6,10);
            spawnParticles(box.x,box.y,'#e8452a',16,false,true);
            if(!rr._rrMusic){
              rr._rrMusic=AUDIO_SAMPLES['rickroll_song']?.cloneNode();
              if(rr._rrMusic){ rr._rrMusic.volume=0.9; rr._rrMusic.playbackRate=RR_SPEED; _registerBgMusic(rr._rrMusic,0.9); _mixRoute(rr._rrMusic); rr._rrMusic.play().catch(()=>{}); }   // 🎵 nhạc nhanh ×1.2
            }
          } else {
            const _pm=FFA3_PU_META[box.type]||FFA3_PU_META.heal;
            if(box.type==='heal'){
              f.hp=Math.min(f.maxHp,f.hp+250);
              floatTexts.push({x:f.x,y:f.y-f.size-20,text:'+250 HP',color:_pm.col,life:50,big:true});
              kingHealRings.push({x:f.x,y:f.y,life:40,maxLife:40}); // vòng hào quang hồi máu — dùng lại VFX của King Cheems
            } else if(box.type==='dmg'){
              f._ffa3DmgBuffTimer=300;
              floatTexts.push({x:f.x,y:f.y-f.size-20,text:'+30% DMG',color:_pm.col,life:50,big:true});
            } else {
              f._ffa3SpeedBuffTimer=300;
              floatTexts.push({x:f.x,y:f.y-f.size-20,text:'+30% SPEED',color:_pm.col,life:50,big:true});
            }
            spawnParticles(box.x,box.y,_pm.col,14,false,true);
          }
          addShake(4,6);
          picked=true;
          break;
        }
      }
      if(picked){ rr._rrBoxes.splice(bi,1); continue; }
      _rickrollDrawBox(box);
    }
  }
}
// 🎁 hộp quà bí ẩn — CỐ TÌNH vẽ giống hệt nhau dù thật hay lừa (không thể đoán trước, đúng tinh thần rick-roll),
// khác với hộp 3-Way/2vs2 vốn lộ icon đúng loại buff ngay từ đầu
// 💥 CHỮ "YOU GOT RICK ROLLED" KIỂU TRUYỆN TRANH — không dùng floatTexts thường (chỉ trôi lên đều đều, không
// phóng to/thu nhỏ được). Diễn biến: bung từ 0 → vọt quá cỡ (1.25) → dội về 1.0 → giữ → nở bung ra 1.7 đồng thời
// mờ dần thành khói. Nền là ngôi sao gai kiểu bong bóng "BOOM" trong truyện tranh + các tia bắn ra xung quanh.
const RR_SPEED=1.2;   // 🕺 Rick Roll: nhạc + tốc độ nhảy nhanh ×1.2 (dame và thời lượng giữ nguyên)
function _rrSpawnRollText(x,y,size){
  rrRollTexts.push({
    x, y: y-size-14, t:0, life:78,
    seed: Math.random()*Math.PI*2,          // xoay lệch mỗi lần 1 kiểu, không cái nào giống cái nào
    scl: Math.max(0.85, Math.min(1.6, size/48)),  // co giãn theo cỡ con dính bẫy
  });
}
function _rrRollTextsTick(frozen){
  if(!rrRollTexts.length) return;
  for(let i=rrRollTexts.length-1;i>=0;i--){
    const r=rrRollTexts[i];
    if(!frozen){
      r.t++;
      if(r.t>=r.life){ rrRollTexts.splice(i,1); continue; }
    }
    const p=r.t/r.life;                      // 0 → 1 suốt vòng đời
    // 4 pha: bung quá cỡ → dội về → giữ → nở ra + tan thành khói
    let scale, alpha=1;
    if(p<0.18)      scale = (p/0.18)*1.25;                       // bung ra, vọt quá cỡ
    else if(p<0.32) scale = 1.25-((p-0.18)/0.14)*0.25;           // dội về đúng cỡ
    else if(p<0.62) scale = 1.0;                                  // giữ cho đọc kịp
    else { const q=(p-0.62)/0.38; scale = 1.0+q*0.7; alpha = 1-q; } // nở bung + mờ dần như khói
    if(scale<=0.001) continue;
    const S=scale*r.scl;
    const rot=Math.sin(r.seed+p*2.2)*0.06;   // lắc nhẹ cho có sức sống
    ctx.save();
    ctx.globalAlpha=Math.max(0,Math.min(1,alpha));
    ctx.translate(r.x, r.y - p*10);          // nhích lên rất nhẹ trong lúc diễn
    ctx.rotate(rot);
    ctx.scale(S,S);
    // ── tia bắn ra xung quanh (speed lines kiểu truyện tranh)
    ctx.strokeStyle='rgba(20,20,20,0.55)'; ctx.lineWidth=2.4; ctx.lineCap='round';
    for(let k=0;k<12;k++){
      const a=r.seed+k*(Math.PI*2/12);
      const r1=52+((k%2)?6:0), r2=r1+13+((k%3)?5:0);
      ctx.beginPath();
      ctx.moveTo(Math.cos(a)*r1, Math.sin(a)*r1*0.62);
      ctx.lineTo(Math.cos(a)*r2, Math.sin(a)*r2*0.62);
      ctx.stroke();
    }
    // ── bong bóng sao gai (nền kem, viền đen dày) — dạng kinh điển của bong bóng "BOOM"
    const _spikes=14;
    ctx.beginPath();
    for(let k=0;k<_spikes*2;k++){
      const a=r.seed+k*(Math.PI/_spikes);
      const rad=(k%2===0 ? 50 : 33) + ((k%3)===0 ? 4 : 0);
      const px=Math.cos(a)*rad, py=Math.sin(a)*rad*0.62;
      if(k===0) ctx.moveTo(px,py); else ctx.lineTo(px,py);
    }
    ctx.closePath();
    ctx.fillStyle='#fdf6e3'; ctx.fill();
    ctx.lineWidth=3.2; ctx.strokeStyle='#141414'; ctx.stroke();
    // ── chữ: tách 2 dòng cho vừa bong bóng, đỏ viền đen dày kiểu comic
    ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.lineJoin='round';
    const _lines=['YOU GOT','RICK ROLLED'];
    for(let li=0; li<_lines.length; li++){
      const _fs = li===0 ? 9 : 8;
      ctx.font=`bold ${_fs}px "Press Start 2P",monospace`;
      const _ly = -7 + li*15;
      ctx.lineWidth=5; ctx.strokeStyle='#141414';
      ctx.strokeText(_lines[li], 0, _ly);
      ctx.fillStyle='#e8452a';
      ctx.fillText(_lines[li], 0, _ly);
    }
    ctx.restore();
  }
}
function _rickrollDrawBox(pu){
  // 🎁 VẼ LUÔN đúng 1 trong 3 icon buff thật (heal/dmg/speed, y hệt 2vs2 — _ffa3DrawPowerupBox) cho MỌI hộp,
  // KỂ CẢ hộp lừa: dùng pu.disguiseAs (gán ngẫu nhiên lúc thả, xem doAbility()) thay vì pu.type thật để vẽ —
  // nhìn không thể phân biệt hộp nào là bẫy, chỉ biết được sau khi nhặt (đúng tinh thần rick-roll, 75% lừa/25%
  // thật vẫn quyết định bởi pu.type ở _rickrollTick(), KHÔNG liên quan gì tới hình vẽ ở đây).
  _ffa3DrawPowerupBox({x:pu.x, y:pu.y, type:pu.disguiseAs||'heal', spawnT:pu.spawnT});
}
// 🕺 OIIA CAT — HIPHOP MODE: mỗi 1s owner (UIA to, đã khoá cứng 1 chỗ) mở 1 cổng ra 1 UIA nhỏ (70% size gốc lúc sinh),
// xoay liên tục, nảy khắp sàn (dội tường + dội khi va trúng địch) gây 25 dmg/va chạm, KHÔNG có HP/không tự hết giờ —
// chỉ dọn sạch khi owner chết hoặc phe địch chết hết. Không dùng chung hệ HP-summon (_hpSummonArrays) vì cố tình
// bất tử/vô hạn, khác hẳn mọi summon khác trong game.
const UIA_SPIN_DMG    = 60;   // dame gốc cú va chạm lúc OIIA xoay (trước là 90)
const UIA_CLONE_COUNT = 4;    // 🌀 đúng 4 con UIA nhỏ, thả một lần lúc tele
const UIA_REMIX_BPM   = 150;  // nhịp bài uia remix.mp3 (đo thực tế: đỉnh tự tương quan ở 75 BPM = nửa nhịp của 150)
const UIA_SPIN_MS     = 60000/UIA_REMIX_BPM;   // 400ms = một vòng xoay trọn vẹn
let _uiaHitIdSeq=0; // cấp ID duy nhất cho từng thân bị UIA nhỏ đụng, để khoá hồi chiêu đúng người (xem _uiaClonesTick)
function _uiaSpawnClone(owner){
  // 🌀 cổng mở SÁT MÉP TRONG SÀN (cạnh ngẫu nhiên) — không còn hiện ra ngay tại chỗ con UIA to đứng nữa.
  // 🏃 TỐC ĐỘ DI CHUYỂN NGANG VỚI CON BỐ LÚC XOAY: con to lúc oiiaSpinTimer>0 chạy trần tốc topSpeed*4.0
  //    (xem effectiveTop trong moveLogic) — bầy con lấy đúng con số đó, chỉ lệch nhẹ để không bay thành một khối.
  const _sz=owner.size*0.7, _spd=(owner.topSpeed||0.65)*4.0*(0.92+Math.random()*0.16);
  // 🚪 CỔNG MỞ SÁT MÉP NHƯNG NẰM HẲN TRONG SÂN. Bản cũ mở cổng ở NGOÀI mép rồi để con nhỏ tự bay vào: từ lúc
  //    tốc độ bám theo con bố (~20/khung) thì con nào đụng phải địch đứng sát tường lúc còn ở ngoài sẽ bị hất
  //    ngược ra, mà ngoài sân thì không có tường chặn ⇒ bay mất hút (thả 4 chỉ 2 con vào sân). Sinh thẳng bên
  //    trong là hết sạch cả lớp lỗi đó, không cần đường bay vào, không cần lưới an toàn.
  const _canh=Math.floor(Math.random()*4);           // 0 trên, 1 phải, 2 dưới, 3 trái
  let _x,_y,_vx,_vy;
  const _le=_sz*1.05;                                 // tâm cách mép đúng hơn 1 thân → đứng sát mép mà không lòi ra
  const _bien=_sz*2;                                  // chừa 2 đầu cạnh, không mở cổng dí vào góc
  const _docX=_bien+Math.random()*Math.max(1,W-_bien*2);
  const _docY=_bien+Math.random()*Math.max(1,H-_bien*2);
  const _ngang=()=>(Math.random()-0.5)*0.7*_spd;      // hướng chéo vào trong sân
  if(_canh===0){ _x=_docX;      _y=_le;     _vx=_ngang(); _vy=_spd; }
  else if(_canh===1){ _x=W-_le; _y=_docY;   _vx=-_spd;    _vy=_ngang(); }
  else if(_canh===2){ _x=_docX; _y=H-_le;   _vx=_ngang(); _vy=-_spd; }
  else { _x=_le;                _y=_docY;   _vx=_spd;     _vy=_ngang(); }
  uiaClones.push({
    x:_x, y:_y, vx:_vx, vy:_vy,
    size:_sz, owner, team:owner.team, portalT:20, hitCD:{},
    tocXoay:0.88+Math.random()*0.24,      // 🌀 mỗi con lệch nhịp một chút quanh tốc độ nhạc → xoay tự do, không đồng loạt
    lechXoay:Math.random()*4000,          // mốc thời gian riêng → không con nào bắt đầu cùng khung
  });
  addShake(3,6);
}
function _uiaClonesTick(frozen){ if(typeof jtStop!=="undefined" && jtStop && jtStop.t>=3) return;   // ⏱️ Jotaro dừng thời gian: bầy nhỏ đứng im
  if(!uiaClones.length) return;
  if(frozen){ for(const c of uiaClones) _uiaDrawClone(c); return; } // đóng băng: đứng hình tại chỗ, không bay/không gây dame
  for(let i=uiaClones.length-1;i>=0;i--){
    const c=uiaClones[i];
    // 🧹 dọn sạch bầy: chủ đã chết HOẶC phe địch của chủ không còn ai sống — "tới khi uia hoặc đối thủ chết"
    if(!c.owner || c.owner.dead || !fighters.some(f=>f.team!==c.team && !f.dead)){
      uiaClones.splice(i,1); continue;
    }
    if(c.portalT>0) c.portalT--;
    c.x+=c.vx; c.y+=c.vy;
    // 🧱 sinh sẵn trong sân nên dội tường ngay từ khung đầu, không còn giai đoạn "đang bay vào"
    if(c.x<c.size){ c.x=c.size; c.vx=Math.abs(c.vx); }
    if(c.x>W-c.size){ c.x=W-c.size; c.vx=-Math.abs(c.vx); }
    if(c.y<c.size){ c.y=c.size; c.vy=Math.abs(c.vy); }
    if(c.y>H-c.size){ c.y=H-c.size; c.vy=-Math.abs(c.vy); }
    for(const k in c.hitCD){ c.hitCD[k]=Math.max(0,c.hitCD[k]-1); }
    // ⚠️ QUÉT CẢ QUÂN TRIỆU HỒI, không chỉ `fighters`: đây đúng lớp lỗi đã dính nhiều lần trong file này (hoa Flower
    // Cat từng bay xuyên qua 2 mèo của Crying Cat). UIA nhỏ là vật thể VA CHẠM THẬT nảy khắp sàn nên phải đụng được
    // mọi thân có máu — lính Commander/German, hiệp sĩ Doge, tượng Mewing, dao Capybara, mèo Crying, clone Doge.
    for(const _arr of [fighters, ..._hpSummonArrays()]){
      for(const f of _arr){
        if(f.dead || f.team===c.team) continue;
        if(f.hp!==undefined && f.hp<=0) continue;
        if(typeof f.takeDamage!=='function') continue;
        // khoá hồi chiêu theo ID RIÊNG gắn thẳng lên từng thân (không dùng chỉ số mảng: summon chết là mảng
        // splice lại, chỉ số sẽ trượt sang thân khác ⇒ hồi chiêu áp nhầm người)
        if(f._uiaHitId===undefined) f._uiaHitId=++_uiaHitIdSeq;
        const _hk=f._uiaHitId;
        if((c.hitCD[_hk]||0)>0) continue;
        const d=Math.hypot(f.x-c.x, f.y-c.y);
        if(d<c.size+f.size){
          f.takeDamage(25, c.owner);
          c.hitCD[_hk]=20;
          const _nx=(c.x-f.x)/(d||1), _ny=(c.y-f.y)/(d||1), _spd2=Math.hypot(c.vx,c.vy)||2.8;
          c.vx=_nx*_spd2; c.vy=_ny*_spd2;
          _hitParticles(c.x,c.y,'#ce93d8',5);
        }
      }
    }
    _uiaDrawClone(c);
  }
}
function _uiaDrawClone(c){
  ctx.save();
  if(c.portalT>0){
    // 🌀 cổng không gian tí hon lúc vừa mở ra, khép dần trong 20 tick — mượn phong cách swirl của Slap Cat (_ve)
    const _pp=c.portalT/20;
    ctx.globalAlpha=_pp*0.85;
    ctx.beginPath(); ctx.ellipse(c.x,c.y,c.size*0.95*(0.6+_pp*0.8),c.size*0.4*(0.6+_pp*0.8),0,0,Math.PI*2);
    ctx.fillStyle='#3c0d63'; ctx.fill();
    ctx.strokeStyle='#ce93d8'; ctx.lineWidth=2; ctx.stroke();
    ctx.globalAlpha=1;
  }
  ctx.translate(c.x,c.y);
  // ⚠️ KHÔNG ctx.rotate: con nhỏ phải xoay NGANG theo đúng khung GIF OIIA giống con to, chứ không phải
  //    lộn tròn lung tung (bản trước cộng dồn c.rot mỗi khung nên nó quay như bánh xe).
  const _img=attackAvatarImgs[c.owner.slotIdx];
  if(_img && _img.complete && _img.naturalWidth){
    const _d=c.size*2;
    // ⚠️ ô "Đánh thường" của UIA THƯỜNG là GIF đã tách thành sprite-sheet (_cols/_rows/_frames do _applyImgGrid gắn).
    // Vẽ thẳng cả tấm sẽ ra 1 lưới ảnh tí hon chứ không phải 1 con mèo — phải cắt đúng 1 khung theo thời gian,
    // y hệt nhánh _frames>1 trong Fighter.draw(). Ảnh 1 khung thường thì rơi xuống nhánh else, vẽ nguyên tấm.
    const _fr=_img._frames||1;
    if(_fr>1){
      const _c=_img._cols||1, _r=_img._rows||1;
      const _fw=(_img.naturalWidth||1)/_c, _fh=(_img.naturalHeight||1)/_r;
      // 🌀 XOAY THEO TỐC ĐỘ NHẠC: bản remix đo được ~150 BPM (đo bằng tự tương quan đường bao onset của
      //    chính file uia remix.mp3) → 400ms một nhịp. Cho MỘT VÒNG XOAY = MỘT NHỊP, chia đều cho số khung
      //    của tấm sprite. Mỗi con lệch nhịp ±12% (tocXoay) và lệch mốc thời gian (lechXoay) nên xoay tự do,
      //    không con nào trùng khung con nào.
      const _nhipCon=(UIA_SPIN_MS/_fr)/(c.tocXoay||1);
      const _idx=Math.floor((Date.now()+(c.lechXoay||0))/_nhipCon)%_fr;
      const _asp=_fw/_fh, _dw=_asp>=1?_d:_d*_asp, _dh=_asp>=1?_d/_asp:_d;
      ctx.drawImage(_img,(_idx%_c)*_fw,Math.floor(_idx/_c)*_fh,_fw,_fh,-_dw/2,-_dh/2,_dw,_dh);
    } else {
      const _crop=_img._crop;
      if(_crop){
        const _asp=_crop.sw/_crop.sh, _dw=_asp>=1?_d:_d*_asp, _dh=_asp>=1?_d/_asp:_d;
        ctx.drawImage(_img,_crop.sx,_crop.sy,_crop.sw,_crop.sh,-_dw/2,-_dh/2,_dw,_dh);
      } else {
        const _asp=(_img.naturalWidth||1)/(_img.naturalHeight||1), _dw=_asp>=1?_d:_d*_asp, _dh=_asp>=1?_d/_asp:_d;
        ctx.drawImage(_img,-_dw/2,-_dh/2,_dw,_dh);
      }
    }
  } else {
    ctx.font=`${Math.max(12,c.size*1.5)}px serif`; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText('😼',0,0);
  }
  ctx.restore();
}
function closeFfa3(){
  const arenaWrap=document.querySelector('.arena-wrap');
  document.querySelector('.battle-frame').appendChild(arenaWrap);
  document.getElementById('vsLabel').style.display='';
  _setArenaSize(ARENA_NORMAL.w, ARENA_NORMAL.h, ARENA_NORMAL.ss);
  document.getElementById('battleScreen').prepend(document.querySelector('.battle-settings'));
  document.getElementById('battleScreen').insertBefore(document.querySelector('.btn-battle-start-corner'), document.getElementById('vsLabel'));
  { const _bb=document.querySelector('.battle-settings .btn-back'); _bb.style.display=''; _bb.setAttribute('onclick','goToSelect()'); }

  ffa3Ctx=null; loop._ffa3Done=false;
  _ffa3Powerup=null; _ffa3Telegraph=null; _ffa3CtaState=null;
  if(animId) cancelAnimationFrame(animId);
  animId=null; isPaused=false;
  stopAllBattleMusic();
  _ffa3ClearArrays();
  picks=[null,null];

  // 🥊 LAST ONE STANDING giờ mượn thẳng #battleScreen + khung dọc cam-mode của Solo (xem ffa3Start()) → phải gỡ
  // ĐÚNG màn đó, và gỡ luôn cam-mode để chế độ vào sau (Tournament/Team Battle/2vs2...) không dính khung dọc.
  { const _aw=document.querySelector('.arena-wrap'); if(_aw) _aw.classList.remove('cam-mode');
    const _bs=document.getElementById('battleScreen'); if(_bs){ _bs.classList.remove('cam-mode'); _bs.classList.remove('active'); } }
  document.getElementById('mainMenuScreen').classList.add('active');
}
