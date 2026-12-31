
// ===================== VS INTRO =====================
// tên VS: dài (3+ từ) → tách 2 dòng (dòng 1 = tên, dòng 2 = danh hiệu), vd "Gary the Protector"
function _drawIntroName(nm, y){
  const {main, title} = _nameParts(nm);
  if(title){
    ctx.font='bold 14px "Press Start 2P",monospace';
    ctx.fillText(main, 0, y);
    ctx.font='bold 10px "Press Start 2P",monospace';
    ctx.fillText(title, 0, y+15);
    return;
  }
  const w=String(nm).split(' ');
  const lines = (w.length>=3) ? [w[0], w.slice(1).join(' ')] : [nm];
  const fs = lines.length>1 ? 12 : 14, lh = fs+3;
  ctx.font='bold '+fs+'px "Press Start 2P",monospace';
  lines.forEach((ln,i)=>ctx.fillText(ln, 0, y+i*lh));
}
// holdAtEnd=true → chạy hết màn VS thì DỪNG lại (làm màn chờ, đợi bấm ▶ Start). false → tự vào trận luôn (dùng cho tournament).
function playVsIntro(onDone, holdAtEnd){
  const DURATION = 90; // 1.5s
  let frame = 0;
  _narutoIntroAudio = AUDIO_SAMPLES['naruto_intro']?.cloneNode();
  const _introMusic = _narutoIntroAudio;
  if(_introMusic){ _introMusic.volume=0.6; _mixRoute(_introMusic); _introMusic.play().catch(()=>{}); }
  const img0 = avatarImgs[0], img1 = avatarImgs[1];
  const name0 = getSlotChar(0)?.name || 'P1';
  const name1 = getSlotChar(1)?.name || 'P2';
  const emoji0 = CHAR_DEFS[getSlotChar(0)?.charKey]?.emoji || '❓';
  const emoji1 = CHAR_DEFS[getSlotChar(1)?.charKey]?.emoji || '❓';
  const _introFact = _pickVersusFact(null); // fact của 1 trong 2 nhân vật sắp đấu — hiện ở màn VS

  const HOLD_FRAME = DURATION - 12; // giữ lại TRƯỚC đoạn fade đen (fade bắt đầu ở DURATION-10)
  function introLoop(){
    _activeLoopFn=introLoop;
    if(isPaused) return; // 🕹️ cho phép Pause đóng băng cả màn VS (để chụp bug)
    frame++;
    if(holdAtEnd && frame>=HOLD_FRAME) frame=HOLD_FRAME; // 🕹️ màn chờ: khựng lại trước fade, KHÔNG bao giờ đen — chờ vĩnh viễn tới khi bấm Start
    const t = frame/DURATION; // 0→1
    const ease = x => x<0.5 ? 2*x*x : 1-Math.pow(-2*x+2,2)/2; // ease in-out
    const _holdBob = (holdAtEnd && frame>=HOLD_FRAME) ? Math.sin(Date.now()/450)*4 : 0; // 2 avatar thở nhẹ khi đang chờ

    _clearArena();

    // === BACKGROUND: ảnh VS mới (cover — giữ tỉ lệ, lấp đầy khung, cắt bớt 2 bên nếu cần) ===
    if(VS_INTRO_BG && VS_INTRO_BG.complete && VS_INTRO_BG.naturalWidth){
      const _bgAsp=VS_INTRO_BG.naturalWidth/VS_INTRO_BG.naturalHeight, _cAsp=W/H;
      let _bx,_by,_bw,_bh;
      if(_bgAsp>_cAsp){ _bh=VS_INTRO_BG.naturalHeight; _bw=_bh*_cAsp; _bx=(VS_INTRO_BG.naturalWidth-_bw)/2; _by=0; }
      else { _bw=VS_INTRO_BG.naturalWidth; _bh=_bw/_cAsp; _bx=0; _by=(VS_INTRO_BG.naturalHeight-_bh)/2; }
      ctx.drawImage(VS_INTRO_BG,_bx,_by,_bw,_bh,0,0,W,H);
    } else {
      ctx.fillStyle='#0d1220'; ctx.fillRect(0,0,W,H);
    }

    // === GLOW 2 bên: xanh dương trái / đỏ phải, tăng không khí đối đầu ===
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    const _glowL=ctx.createRadialGradient(0,H/2,0,0,H/2,W*0.65);
    _glowL.addColorStop(0,'rgba(33,150,243,0.35)'); _glowL.addColorStop(1,'rgba(33,150,243,0)');
    ctx.fillStyle=_glowL; ctx.fillRect(0,0,W/2,H);
    const _glowR=ctx.createRadialGradient(W,H/2,0,W,H/2,W*0.65);
    _glowR.addColorStop(0,'rgba(244,67,54,0.35)'); _glowR.addColorStop(1,'rgba(244,67,54,0)');
    ctx.fillStyle=_glowR; ctx.fillRect(W/2,0,W/2,H);
    ctx.restore();

    // === INTRO SOUNDS ===
    if(frame===1) playSound('intro_whoosh');
    if(frame===8||frame===22||frame===36) playSound('intro_drum');
    if(frame===22) playSound('intro_vs');
    if(frame===3 && AUDIO_SAMPLES['who_would_win']) playSample('who_would_win', 1.0); // 🔊 voice WHO WOULD WIN

    // === AVATARS — appear at center of each half ===
    const appearEase = Math.min(1, ease(Math.min(1,frame/30)));
    const avS = 110;
    const avY = H/2 - avS*0.2 + _holdBob;
    const av0x = W/4;   // center of left half
    const av1x = W*3/4; // center of right half

    // P1 avatar (left) — scale in from 0
    ctx.save();
    ctx.beginPath(); ctx.rect(0,0,W/2-8,H); ctx.clip();
    ctx.translate(av0x, avY);
    ctx.scale(appearEase, appearEase);
    // đệm mờ tối phía sau avatar (không viền cứng) — tách nhân vật khỏi nền ảnh mới (tránh bị chìm)
    {
      const _bg0=ctx.createRadialGradient(0,0,avS*0.25,0,0,avS*1.55);
      _bg0.addColorStop(0,'rgba(0,0,0,0.55)'); _bg0.addColorStop(0.65,'rgba(0,0,0,0.3)'); _bg0.addColorStop(1,'rgba(0,0,0,0)');
      ctx.beginPath(); ctx.ellipse(0,0,avS*1.55,avS*1.7,0,0,Math.PI*2); ctx.closePath();
      ctx.fillStyle=_bg0; ctx.fill();
    }
    ctx.shadowColor='rgba(0,0,0,0.85)'; ctx.shadowBlur=20;
    if(img0){
      const c0=img0._crop;
      if(c0){ const asp=c0.sw/c0.sh; let dw,dh; if(asp>=1){dw=avS*2;dh=dw/asp;}else{dh=avS*2;dw=dh*asp;} ctx.drawImage(img0,c0.sx,c0.sy,c0.sw,c0.sh,-dw/2,-dh/2,dw,dh); }
      else { ctx.drawImage(img0,-avS,-avS,avS*2,avS*2); }
    }
    else { ctx.font=`${avS*1.5}px serif`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(emoji0, 0, 0); }
    ctx.shadowBlur=0;
    ctx.fillStyle='#fff'; ctx.textAlign='center'; ctx.textBaseline='top';
    ctx.shadowColor='#000'; ctx.shadowBlur=8;
    _drawIntroName(name0, avS+6);
    ctx.shadowBlur=0;
    ctx.restore();

    // P2 avatar (right) — scale in from 0
    ctx.save();
    ctx.beginPath(); ctx.rect(W/2+8,0,W/2,H); ctx.clip();
    ctx.translate(av1x, avY);
    ctx.scale(appearEase, appearEase);
    // đệm mờ tối phía sau avatar (không viền cứng) — tách nhân vật khỏi nền ảnh mới (tránh bị chìm)
    {
      const _bg1=ctx.createRadialGradient(0,0,avS*0.25,0,0,avS*1.55);
      _bg1.addColorStop(0,'rgba(0,0,0,0.55)'); _bg1.addColorStop(0.65,'rgba(0,0,0,0.3)'); _bg1.addColorStop(1,'rgba(0,0,0,0)');
      ctx.beginPath(); ctx.ellipse(0,0,avS*1.55,avS*1.7,0,0,Math.PI*2); ctx.closePath();
      ctx.fillStyle=_bg1; ctx.fill();
    }
    ctx.shadowColor='rgba(0,0,0,0.85)'; ctx.shadowBlur=20;
    if(img1){
      const c1=img1._crop;
      if(c1){ const asp=c1.sw/c1.sh; let dw,dh; if(asp>=1){dw=avS*2;dh=dw/asp;}else{dh=avS*2;dw=dh*asp;} ctx.drawImage(img1,c1.sx,c1.sy,c1.sw,c1.sh,-dw/2,-dh/2,dw,dh); }
      else { ctx.drawImage(img1,-avS,-avS,avS*2,avS*2); }
    }
    else { ctx.font=`${avS*1.5}px serif`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(emoji1, 0, 0); }
    ctx.shadowBlur=0;
    ctx.fillStyle='#fff'; ctx.textAlign='center'; ctx.textBaseline='top';
    ctx.shadowColor='#000'; ctx.shadowBlur=8;
    _drawIntroName(name1, avS+6);
    ctx.shadowBlur=0;
    ctx.restore();

    // === "WHO WOULD WIN" — chữ pixel ở TRÊN CÙNG (pop-in + lắc nhẹ) ===
    {
      const _wwT=Math.min(1, ease(Math.min(1, frame/16)));
      const _wwSc=(0.55+_wwT*0.45) + Math.sin(frame*0.22)*0.02;
      ctx.save();
      ctx.translate(W/2, H*0.14);
      ctx.rotate(Math.sin(frame*0.14)*0.02);
      ctx.scale(_wwSc,_wwSc);
      ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineJoin='round';
      ctx.font='bold 30px "Press Start 2P",monospace';
      const _wl=(txt,y)=>{
        ctx.strokeStyle='#000'; ctx.lineWidth=10; ctx.strokeText(txt,0,y);
        const g=ctx.createLinearGradient(0,y-18,0,y+18); g.addColorStop(0,'#fff4b0'); g.addColorStop(1,'#f0a020');
        ctx.fillStyle=g; ctx.fillText(txt,0,y);
      };
      _wl('WHO WOULD',-20); _wl('WIN?!',24);
      ctx.restore();
    }

    // === VS BADGE ===
    if(frame > 20){
      const vsT = Math.min(1, (frame-20)/20);
      const vsScale = 0.3 + vsT*0.85 + Math.sin(frame*0.3)*0.04;
      ctx.save();
      ctx.translate(W/2, H/2+10);
      ctx.scale(vsScale, vsScale);

      // spiky star shape
      ctx.beginPath();
      for(let i=0;i<16;i++){
        const a=i/16*Math.PI*2 - Math.PI/2;
        const r=i%2===0?48:28;
        i===0 ? ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r)
              : ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);
      }
      ctx.closePath();
      ctx.fillStyle='#000'; ctx.fill();
      ctx.beginPath();
      for(let i=0;i<16;i++){
        const a=i/16*Math.PI*2 - Math.PI/2;
        const r=i%2===0?44:24;
        i===0 ? ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r)
              : ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);
      }
      ctx.closePath();
      ctx.fillStyle='#f0c040'; ctx.fill();

      // VS text
      ctx.font='bold 28px "Press Start 2P",monospace';
      ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.strokeStyle='#000'; ctx.lineWidth=5; ctx.strokeText('VS',0,0);
      ctx.fillStyle='#42a5f5'; ctx.fillText('VS',0,0);
      ctx.restore();
    }

    // === 💡 DO YOU KNOW — fact 1 trong 2 nhân vật sắp đấu, đáy khung (cùng style với màn kết quả) ===
    if(_introFact){
      const _fp=Math.min(1, ease(Math.min(1,(frame-30)/16)));
      if(_fp>0){
        ctx.font='9px "Press Start 2P",monospace';
        const _fw=Math.round(W*0.86);
        const _lns=_wrapCanvasText(_introFact, _fw-30);
        const _bh=30+_lns.length*15, _fy=H*0.78; // neo theo ĐỈNH (không phải đáy) — dịch xuống dưới tên char, dài 3 dòng cũng chỉ nới xuống dưới, không đè lên tên
        ctx.save(); ctx.globalAlpha=_fp; ctx.textAlign='center';
        ctx.fillStyle='#161629'; ctx.beginPath(); ctx.roundRect(W/2-_fw/2,_fy,_fw,_bh,7); ctx.fill();
        ctx.strokeStyle='#f0c040'; ctx.lineWidth=3; ctx.shadowColor='rgba(240,192,64,0.6)'; ctx.shadowBlur=10;
        ctx.beginPath(); ctx.roundRect(W/2-_fw/2,_fy,_fw,_bh,7); ctx.stroke(); ctx.shadowBlur=0;
        ctx.font='8px "Press Start 2P",monospace'; ctx.fillStyle='#f0c040';
        ctx.fillText('DO YOU KNOW?', W/2, _fy+14);
        ctx.font='9px "Press Start 2P",monospace'; ctx.fillStyle='#fff';
        _lns.forEach((ln,i)=>ctx.fillText(ln, W/2, _fy+32+i*15));
        ctx.restore();
      }
    }

    // === FADE OUT at end ===
    if(frame > DURATION-10){
      const fadeT=(frame-(DURATION-10))/10;
      if(fadeT>=0.95 && _narutoIntroAudio){ try{ _narutoIntroAudio.pause(); _narutoIntroAudio.currentTime=0; }catch(e){} _narutoIntroAudio=null; }
      ctx.fillStyle=`rgba(0,0,0,${fadeT})`;
      ctx.fillRect(0,0,W,H);
    }

    if(frame < DURATION){
      animId=requestAnimationFrame(introLoop);
    } else if(holdAtEnd){
      // 🕹️ chế độ MÀN CHỜ: giữ nguyên khung VS cuối cùng, đợi người chơi bấm ▶ Start
      if(_introMusic){ try{ _introMusic.pause(); _introMusic.currentTime=0; }catch(e){} }
      animId=null;
    } else {
      // --- FIGHT! screen ---
      const FIGHT_DUR = 30;
      let fightFrame = 0;
      if(_introMusic){ try{ _introMusic.pause(); _introMusic.currentTime=0; }catch(e){} }
      playSound('fight');
      function fightScreen(){
        _activeLoopFn=fightScreen;
        if(isPaused) return; // 🕹️ cho phép Pause đóng băng cả màn FIGHT!
        fightFrame++;
        // màn đen
        ctx.fillStyle='#000';
        ctx.fillRect(0,0,W,H);
        // chữ FIGHT! fade in nhanh rồi hold
        const prog = fightFrame / FIGHT_DUR; // 0→1
        const alpha = prog < 0.25 ? prog/0.25 : 1.0;
        const scale = prog < 0.25 ? (0.5 + prog/0.25*0.5) : 1.0;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(W/2, H/2);
        ctx.scale(scale, scale);
        ctx.font = 'bold 64px "Press Start 2P",monospace';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.strokeStyle = '#8b0000'; ctx.lineWidth = 10;
        ctx.shadowColor = '#f0c040'; ctx.shadowBlur = 40;
        ctx.strokeText('FIGHT!', 0, 0);
        ctx.fillStyle = '#f0c040';
        ctx.fillText('FIGHT!', 0, 0);
        ctx.shadowBlur = 0;
        ctx.restore();
        if(fightFrame < FIGHT_DUR){
          animId = requestAnimationFrame(fightScreen);
        } else {
          animId = null;
          onDone();
        }
      }
      animId = requestAnimationFrame(fightScreen);
    }
  }
  animId=requestAnimationFrame(introLoop);
}

function resetGame(){
  if(animId) cancelAnimationFrame(animId);
  animId=null;
  isPaused=false;
  document.getElementById('btnPause').textContent='⏸';
  document.getElementById('btnPause').classList.remove('paused');
  document.getElementById('pauseOverlay').classList.remove('visible');
  _gameTickAccum=0;
  stopAllBattleMusic();
  bhFarEat=0; bxQuake=[]; bxDeath=null; _bjReset(); bxSmash=null; bxIsle=null; gcTitleBrk=null; gcEdgeBrk=[]; _gcEdgeSeg={}; _gcEdgeGaps=[]; jtFx=[]; jtStop=null; ucFx=[]; gcmFx=[]; _cdvReset(); _hssReset(); _cbcReset(); _lzReset(); _sjReset(); _slxReset(); _bkgReset(); _wdReset(); fpFx=[]; fpMarked=[]; mtPieces=[]; mtFx=[]; mtBoardA=0; fdMarks.length=0; _gcEdgeBroken=null; pdPeels=[]; pdFx=[]; pdTexts=[]; njSmoke=[]; robFx=[]; cyFx=[]; mxScars=[]; mxXcFx=[]; ivV=null; nlDots=[]; nlHist=[]; nlRew=null; _nlRewAcc=0; nlCrt=null; nlOsd=null; nlOff=null; nlBlack=false; nlFx=[]; nlHushUntil=-1; _nlClearOv(); mwlFx=[]; mwlSong=null; stvFx=[]; shcFx=[]; shcArmy=null; stvShots=[]; stvHoles=[]; stvPools=[]; stvBeacons=[]; smnFx=[]; smnCasts=[]; cxGhosts=[]; cxFx=[]; cxHuh=null; btcCats=[]; btcFx=[]; bbSum=[]; bbFx=[]; _wzReset(); _cbReset(); if(typeof _cgdReset==='function') _cgdReset(); _gtReset(); _jyReset(); kfFx=[]; kfGhosts=[]; _btcStopAll(); gkPits=[]; gkSlabs=[]; gkFx=[]; sxBlasters=[]; sxFx=[]; sxTp=null; sxAsh=[]; sxShat=null; _sxBand=null; acFx=[]; ccKibs=[]; ccFx=[]; ccSpawnT=0; ccLastXY=null; snDream=null; snPops=[]; njKamui=[]; flBreaks=[]; mmFly=[]; mmWall=[]; mmFx=[]; gdQi=[]; gdBooms=[]; feWaves=[]; feClaws=[]; _feHellReset(); lbBalls=[]; lbFx=[]; bcToasts=[]; bcFx=[]; bcDark=0; bcPx=null; bcBangT=null; bcStarT=null; idMito=[]; fighters=[]; projectiles=[]; bombs=[]; floatTexts=[]; particles=[]; deathShards=[]; dcShards=[]; dcRageFx=[]; bxFx=[]; rcFx=[]; smFx=[]; egHitFx=[]; cvFx=[]; holyLasers=[]; holyFires=[]; hwParts=[]; ldBlood=[]; ldSplats=[]; ldMist=[]; rbBits=[]; ldSprayP=[]; arStoneBits=[]; arPoofs=[]; arDust=[]; sdFx=[]; sdBanner=null; mwPurple=null; mwHole=null; frRem=null; dpRainK=0; dpRipples=[]; dpWx={cloud:0, rain:0, storm:0, nextBolt:0, bolt:null, nextFlash:0, flash:null}; psCine=null; psAfter=null; psWipe=null; psShards=[]; psDust=[]; psCrater=null; mwBits=[]; mwShards=[]; mwKitkat=[]; scEcho=[]; hmShadows=[]; hmEyes=[]; _hmEyeCD=150; hmWisps=[]; _hmWispCD=120; saWin=null; saShatter=null; hmWin=null; saBolts=[]; smCine=null; smPre=null; _smPin=null; egAwaken=null; _smWater=null; if(typeof _mixGain!=='undefined' && _mixGain){ try{ _mixGain.gain.cancelScheduledValues(0); _mixGain.gain.value=1; }catch(e){} } scPuffs=[]; scEmbers=[]; sdActors=[]; sdProjs=[]; sdZzz=[]; _dlReset(); _wcRainReset(); _azReset(); _vbReset(); _rfReset(); _duoReset(); popRingFx=[]; batRangs=[]; clapFx=[]; evilSouls=[]; egWisps=[]; snowBursts=[]; _cdgQuake=0; cnPans=[]; cnCooks=[]; cnTexts=[]; saxSquirtles=[]; saxWaves=[]; esgNotes=[]; fkPuffs=[]; fkHoi=[]; fkWisps=[]; fkSkulls=[]; _fkDmgT=0; _fkSecT=0; _fkGasA=0; frSeq=null; frEgg=null; cdgDust=[]; scFires=[]; impactStars=[]; airCracks=[]; mlemSplashFx=[]; fireBursts=[]; emoDmgFx=[]; germanSoldiers=[]; battleFreezeTimer=0; blackHoles=[]; bananaPeels=[]; coughGerms=[]; coughBlobs=[]; droolPuddles=[]; _drlTrailCache=null; _drlBubbles=[]; alienUfos=[]; maxwellTnts=[]; dogeKnights=[]; mewingStatues=[]; scaredGhosts=[]; dawaeSwarm=[]; capybaraKnives=[]; cryCats=[]; dogeClones=[]; mspClones=[]; fanFx=[]; wgChickens=[]; wgFallItems=[]; wgDragon=null; wgTornado=null; _idFlashes=[]; mvPulses=[]; _elTrailCache=null; slapPortals=[]; uiaClones=[]; rrRollTexts=[]; fdSmoke=[]; _elRitT=0; _elEye=null; _elSoul=null; _elEyePend=null; _elSeize=null; kingLasers=[]; kingHealRings=[]; kingSummonFx=[]; dddComboFx=[]; musicNoteFx=[]; bongoRings=[]; stalinBlasts=[]; stalinCharges=[]; apples=[]; flowers=[]; flowerShatters=[]; flCos=null; fcBloom=null; flowerZoom=0; flowerSpotlight=0; flowerSeqT=0; flowerSeqFC=null; loadingArrows=[]; susSummons=[]; susExplosions=[]; susFx=[]; susDark=null; dogeFx=[]; susVoteT=0; susVotePhase=null; susVoteCat=null; susVoteTarget=null; swordSlashes=[]; holyBeams=[]; knifeBoomerangs=[]; heckerBolts=[]; yukiFish=[]; commanderSoldiers=[]; cmFx=[]; cmBul=[]; _cmKbL.clear(); batSwarm=[]; vfxAnims=[]; speedLines=[]; arenaShock=0; confetti=[]; koWinner=null; depressedOverlays=[]; rainbowTrails=[]; cars=[]; lightningBolts=[];
  screenShake={x:0,y:0,dur:0,str:0}; slowMoTimer=0; hitStopFrames=0; hitStopCD=0; koZoom=0;
  showVsWaitScreen();
}

// 💥 VA CHẠM GIỮA CÁC CHAR: không cho đè/xuyên qua nhau. Tách về đúng điểm chạm + nảy NHẸ (sát, melee vẫn kịp đánh).
//    Trừ các char ĐẶC BIỆT (di chuyển/định vị riêng) trong _NO_BOUNCE.
const _NO_BOUNCE = new Set(['loooongcat','evillarry','wetcat']); // 😈 Larry đi XUYÊN qua mọi meme, không đẩy nhau · 🌧️ Wet Cat cũng đi xuyên qua meme địch (anh dặn 14/11) · 🌈 Nyan Cat đã bỏ khỏi đây — va chạm như meme thường (trước đi xuyên mọi meme)
// 🥊 char thiên về cận chiến (cần áp sát mới gây dame) — dùng cho cơ chế chống kẹt nảy tường ở moveLogic()
// 🗿 GIGACHAD +1 STACK: +2% size và +2% dame (anh giảm 11/11, trước 3%) (cộng dồn, không giới hạn) — cả khi BỊ ĐÁNH lẫn khi HÚC TRÚNG.
//    Vượt mốc GIGACHAD_BIG_MUL: hiệu ứng chuyển dạng NHẸ đúng 1 lần (edge-triggered), không đóng băng/banner.
function _gcStack(f){   // 🗿 (anh 14/12) +2% dame mỗi stack — KHÔNG to lên nữa (to = hoá Titan khi ăn đủ 20 đòn, js/gigatitan.js)
  f._gcDmgMul=(f._gcDmgMul||1)*1.02;
}
const _MELEE_TYPES = new Set(['unchillguy','crazydavecat','crazedbattlecat','shieldcat','steve','bruceleecat','gigachadcat','meowl','battlecat','catexe','ricardo','feuerkatze','uiacat','screamcat','bananacat','suscat','gigachad',
  'loooongcat','depressedcat','drivercat','knifecat','batcat','evillarry',
  'grumpycat','doge','bibilabu','cheems','maxwell']);
// 📋 nguồn DUY NHẤT liệt kê mọi đơn vị TRIỆU HỒI CÓ MÁU đang sống trên sân.
// Dùng chung cho ngắm bắn + va chạm đạn để sau này thêm loại triệu hồi mới thì chỉ phải sửa 1 chỗ.
// ⚠️ QUY TẮC BẮT BUỘC (xem CLAUDE.md): quân triệu hồi CÓ MÁU = 1 MEME — mọi skill (đánh đơn, vùng, va chạm, vệt, bẫy, DOT)
//    và mọi hiệu ứng (choáng, chậm, đẩy, hút...) đều phải tác động lên chúng. Thêm loại mới → thêm vào đây + get enemy().
//    Skill lặp `fighters` thì lặp kèm _summonFoes(team) / _hitSummonsArea(...).
function _hpSummonArrays(){ return [commanderSoldiers, germanSoldiers, dogeKnights, mewingStatues, capybaraKnives, cryCats, dogeClones, mspClones, evilSouls, rfHands, btcCats, cdvPlants, sjSh]; }   // 🕶️ sjSh: lính bóng Sung Jin-Chad   // 🌱 cdvPlants: cây của Crazy Dave Cat   // 🐱 btcCats: Wall Cat / Crazed Macho Cat của Battle Cat   // 👁️ rfHands: 2 tay bóng tối Friend Raid
// ghì 1 thân về trong lòng sàn; thân to hơn nửa sàn thì kẹp về giữa thay vì dán cứng vào 1 mép
function _bfClamp(u){
  if(!u._bfReal) return;
  const hx=Math.min(u.size, W/2), hy=Math.min(u.size, H/2);
  u.x=Math.max(hx, Math.min(W-hx, u.x));
  u.y=Math.max(hy, Math.min(H-hy, u.y));
}
// 🐶🗼 CHONKY lúc phình to: thân KHỔNG LỒ là vật cản cứng — ai chạm vào (địch, đồng đội, lính) bị đẩy ra khỏi thân
// và nảy ngược lại, không đi xuyên qua được. Thân to xoay quanh CHÂN nên tâm thân = chân + hướng thân × R (đứng,
// đang đổ hay nằm ngang đều đúng). Chonky đứng yên suốt pha này nên chỉ đẩy người khác, bản thân không bị đẩy.
function _cdgBlockBodies(bodies){
  for(const f of fighters){
    if(f.type!=='chonkydog' || f.dead || !f._cdgPhase || (f._cdgK||1)<1.05) continue;
    if(f._cdgPhase==='fall') continue;   // đang đổ xuống: KHÔNG đẩy, để thân sập đè trúng người bên dưới (350 + bẹp dí)
    const s0=f.size, R=s0*(f._cdgK||1), th=f._cdgRot||0;
    const cx=f.x+Math.sin(th)*R, cy=f.y+s0-Math.cos(th)*R, Rc=R*0.88;
    for(const o of bodies){
      if(o===f || o.dead || (o._flatT||0)>0) continue;   // đang bẹp dí thì nằm yên đúng chỗ bị đè, không bị hất ra
      const dx=o.x-cx, dy=o.y-cy, d=Math.hypot(dx,dy)||0.0001, min=Rc+(o.size||20);
      if(d>=min) continue;
      const nx=dx/d, ny=dy/d;
      o.x=cx+nx*min; o.y=cy+ny*min;                                   // đẩy ra đúng mép thân to
      if(o._bfReal || o.type) _bfClamp(o);
      const vn=(o.vx||0)*nx+(o.vy||0)*ny;
      if(vn<0){ o.vx-=1.6*vn*nx; o.vy-=1.6*vn*ny; }                    // nảy ngược ra ngoài
    }
  }
}
function _bounceFighters(){
  // 💥 va chạm vật lý giữa MỌI thực thể có thân hình trên sân — char thật + toàn bộ đơn vị triệu hồi có máu
  // (commanderSoldiers/germanSoldiers/dogeKnights) — coi TẤT CẢ như "char thường": không phân biệt cùng team hay
  // khác team (2 char cùng team trong Team Battle vẫn đẩy nhau bình thường), không cho đè/xuyên qua nhau,
  // tách về đúng điểm chạm (position correction) rồi mới nảy nhẹ theo thành phần vận tốc hướng vào nhau.
  const _bodies=[];
  // 😏 nạn nhân đang bị Troll Face NGẬM nằm ĐÚNG trong thân nó → để vào hệ va chạm thì 2 thân trùng nhau,
  // bộ tách-thân sẽ hẩy nhau văng cả chục pixel mỗi frame. Loại hẳn ra, vị trí nó đã bị ghim theo chủ rồi.
  for(const f of fighters){ if(!f.dead && !f._mk && !_NO_BOUNCE.has(f.type) && !f._acHeld && !f._snHeld && !f._gkHeld && !f._hssHeld && !f._hssFly && !f._gkStuck && !f._mwlAir && !f._lbLeap && !f._tfSwallowed && !f._tg && !f._rfEaten && f.type!=='frraid' && !_sdGone(f) && !(f.type==='scootercat' && f._scDrift) && !f._smDash && !f._smPre && !(_smPin && _smPin.e===f)){ f._bfReal=true; _bodies.push(f); } }   // 🛵 đang lia vòng cung: xuyên qua (tông là hất văng) → đường cua luôn tròn đều, không bị thân địch đẩy méo
  for(const s of commanderSoldiers){ if(!s.dead && s.hp>0) _bodies.push(s); }
  for(const s of germanSoldiers){ if(!s.dead && s.hp>0 && !s._tank) _bodies.push(s); }
  for(const s of dogeKnights){ if(!s.dead && s.hp>0) _bodies.push(s); }
  for(const s of mewingStatues){ if(!s.dead && s.hp>0) _bodies.push(s); }
  for(const s of capybaraKnives){ if(!s.dead && s.hp>0) _bodies.push(s); }
  for(const s of cryCats){ if(!s.dead && s.hp>0) _bodies.push(s); }
  for(const s of dogeClones){ if(!s.dead && s.hp>0) _bodies.push(s); }
  for(const s of mspClones){ if(!s.dead && s.hp>0) _bodies.push(s); }   // 🪓 bản sao Magicspeller va đập như meme thường
  for(const s of sjSh){ if(!s.dead && s.hp>0) _bodies.push(s); }        // 🕶️ lính bóng Sung Jin-Chad
  for(const s of btcCats){ if(!s.dead && s.hp>0) _bodies.push(s); }     // 🐱 mèo của Battle Cat
  for(const s of cdvPlants){ if(!s.dead && s.hp>0) _bodies.push(s); }   // 🌱 cây Crazy Dave Cat = vật cản tại chỗ (chặn cả 2 phe)
  _cdgBlockBodies(_bodies);   // 🐶🗼 thân phình to của Chonky chặn cứng, không cho xuyên qua
  _wdBodies(_bodies);    // 🛸👽 tàu + Alien Cat của Willem Dafoe đậu lại tới hết trận: vật cản cứng (js/willemdafoe.js)
  _gcmBodies(_bodies);   // 🪖 lính / xe tăng bìa của German Cat: chặn đường như meme (js/germancat.js)
  for(let a=0;a<_bodies.length;a++) for(let b=a+1;b<_bodies.length;b++){
    const f1=_bodies[a], f2=_bodies[b];
    const dx=f2.x-f1.x, dy=f2.y-f1.y; const d=Math.sqrt(dx*dx+dy*dy)||0.0001;
    const minD=(f1._bodyR||f1.size)+(f2._bodyR||f2.size);
    if(f1._gcmFix && f2._gcmFix) continue;
    // 🐹 2 thân Capybara đang bị hút vào nhau để dung hợp thì PHẢI cho chồng lên nhau, nếu không lực tách
    // ở đây sẽ ghì chúng đứng cách nhau đúng 1 bán kính và không bao giờ chập được.
    if((f1._cbSucking && f2.owner===f1) || (f2._cbSucking && f1.owner===f2)) continue;
    if(f1._cdvPlant && f2._cdvPlant) continue;
    if(f1._wgInVortex || f2._wgInVortex) continue; // 🌪️ đang bị lốc xoáy của The Unknown Guy hút/xoay — không tách nhau
    if(d<minD){
      const nx=dx/d, ny=dy/d, ov=minD-d;
      // 🐶🗼 Chonky đang hoá to thì đứng trơ như cột: không bị tách/đẩy, người kia lãnh trọn phần tách
      const _im1=f1._cdvPlant || f1._gcmFix || (f1.type==='chonkydog' && f1._cdgPhase), _im2=f2._cdvPlant || f2._gcmFix || (f2.type==='chonkydog' && f2._cdgPhase);   // 🌱 cây Crazy Dave: cắm rễ, không xê
      const _n1=_doNang(f1), _n2=_doNang(f2), w1=_im1?0:(_im2?1:_n1===_n2?0.5:_n2/(_n1+_n2)), w2=_im2?0:(_im1?1:_n1===_n2?0.5:_n1/(_n1+_n2));   // 🏋️ nặng thì ít bị đẩy
      f1.x-=nx*ov*w1; f1.y-=ny*ov*w1; // tách về đúng điểm chạm (không đè)
      f2.x+=nx*ov*w2; f2.y+=ny*ov*w2;
      // 🧱 GHÌ LẠI TRONG SÀN. Lực tách ở trên đẩy đi đúng bằng phần chồng nhau, mà phần đó = tổng 2 bán kính:
      // gặp một thân KHỔNG LỒ (Gary phình không trần) thì cú đẩy dài hơn cả sàn → con kia văng hẳn ra ngoài tường
      // và ở lì ngoài đó (bounceWalls đã chạy xong trước _bounceFighters trong cùng frame).
      // Chỉ ghì MEME thật; quân triệu hồi như tượng Mewing vốn được thiết kế xuất phát từ ngoài mép sàn lao vào.
      _bfClamp(f1); _bfClamp(f2);
      const R=0.45; // nảy nhẹ: chỉ đảo thành phần vận tốc HƯỚNG VÀO nhau
      const v1n=f1.vx*nx+f1.vy*ny; if(v1n>0){ f1.vx-=(1+R)*v1n*nx; f1.vy-=(1+R)*v1n*ny; }
      const v2n=f2.vx*nx+f2.vy*ny; if(v2n<0){ f2.vx-=(1+R)*v2n*nx; f2.vy-=(1+R)*v2n*ny; }
      _nangHat(f1,f2,nx,ny);   // 🏋️ con nặng hất con nhẹ
      // 🕷️ Spider Cat: chạm bất kỳ ai (đồng minh/địch/lính) đều bị bật lại RẤT xa + tăng vĩnh viễn 0.4 tốc di chuyển (không giới hạn);
      // CHỈ khi va trúng ĐỊCH và thật sự gây dame thì mới hồi 10 HP — dame va chạm tăng theo đúng phần tốc đã cộng dồn (tốc hiện tại - tốc gốc)
      for(const [sp,other,dx0,dy0] of [[f1,f2,-nx,-ny],[f2,f1,nx,ny]]){
        if(sp.type==='spidercat' && !sp.dead && (sp._spiderHitCD||0)<=0){
          sp.topSpeed=(sp.topSpeed||1)+0.4;
          const _kb=Math.max(16,(sp.topSpeed||1)*2.4);
          sp.vx=dx0*_kb; sp.vy=dy0*_kb;
          sp._spiderHitCD=12;
          if(sp.actionState!==undefined){ sp.actionState='attack'; sp.attackAvatarTimer=14; }
          { const _spk=_spK(sp); addShake(6-3*_spk,9-3*_spk); spawnParticles(sp.x,sp.y,_spk>0.3?'#ece6ff':'#4a148c',10,false,true); }
          playSample('spidercat_hit',0.28);
          if(other.team!==sp.team && !other.dead && (other.hp===undefined||other.hp>0) && typeof other.takeDamage==='function'){
            const _spDmg=Math.round(20+(sp.topSpeed-(sp._spiderBaseSpeed||1)));
            other.takeDamage(_spDmg, sp); _swHit(sp,other);   // 🕸️ mạng rung + dính tơ
            sp.hp=Math.min(sp.maxHp,sp.hp+10); _healFloat(sp.x,sp.y,sp.size,10,sp); // hiện cả khi đang đầy máu
          }
        }
      }
      if((f1.type==='catexe' || f2.type==='catexe') && !f1._gcmFix && !f2._gcmFix) _cxBump(f1,f2);   // 💻 Cat.exe: húc = dame / gói Loading + RAM + méo mặt
    }
  }
}
// 🟨 RUBIK CAT — finisher: hố đen hiện tại vị trí địch rồi hút xoáy tròn dần biến mất, tổng ~2s (120 tick).
// Gọi RIÊNG từ loop() (kể cả trong nhánh battleFreezeTimer đang đóng băng) — y hệt lý do _flowerSeqTick() tách khỏi update():
// battleFreezeTimer đóng băng toàn bộ fighters.forEach(update) nên tiến trình đặt trong update() sẽ không bao giờ chạy tiếp được lúc đang đóng băng.
// 🧊 sprite Rubik Cat dựng 1 lần: khối isometric 3 mặt × lưới 3×3 (xáo màu / 1 màu kèm quầng sáng), khối nhỏ "cubelet" mỗi màu
const RB_HEX=['#f5f5f5','#fdd835','#e53935','#1e88e5','#43a047','#8e24aa'], RB_SPR_K=1.45;   // RB_SPR_K: ảnh có chừa lề cho quầng sáng
let _rbSpr=null, rbBits=[];
function _rbSprites(){
  if(_rbSpr) return _rbSpr;
  const SZ=128, R=SZ/2/RB_SPR_K;
  const shade=(hex,k)=>{ const n=parseInt(hex.slice(1),16); let r=n>>16,g=n>>8&255,b=n&255; r=Math.round(r*k);g=Math.round(g*k);b=Math.round(b*k); return `rgb(${Math.min(255,r)},${Math.min(255,g)},${Math.min(255,b)})`; };
  const cube=(colAt,glow)=>{ const c=document.createElement('canvas'); c.width=c.height=SZ; const g=c.getContext('2d'); g.translate(SZ/2,SZ/2);
    if(glow){ const gr=g.createRadialGradient(0,0,R*0.3,0,0,SZ/2); gr.addColorStop(0,glow+'cc'); gr.addColorStop(1,glow+'00'); g.fillStyle=gr; g.fillRect(-SZ/2,-SZ/2,SZ,SZ); }
    const F=[{p0:[0,-R],a:[R*0.87,R*0.5],b:[-R*0.87,R*0.5],k:1.08},{p0:[-R*0.87,-R*0.5],a:[R*0.87,R*0.5],b:[0,R],k:0.86},{p0:[R*0.87,-R*0.5],a:[-R*0.87,R*0.5],b:[0,R],k:0.7}];   // trên sáng, trái vừa, phải tối → ra khối 3D
    F.forEach((f,fi)=>{ for(let i=0;i<3;i++) for(let j=0;j<3;j++){ const P=(u,v)=>[f.p0[0]+f.a[0]*u+f.b[0]*v, f.p0[1]+f.a[1]*u+f.b[1]*v];
        const m=0.06, c0=P(i/3+m/3,j/3+m/3), c1=P((i+1)/3-m/3,j/3+m/3), c2=P((i+1)/3-m/3,(j+1)/3-m/3), c3=P(i/3+m/3,(j+1)/3-m/3);
        g.fillStyle='#111'; g.beginPath(); g.moveTo(...P(i/3,j/3)); g.lineTo(...P((i+1)/3,j/3)); g.lineTo(...P((i+1)/3,(j+1)/3)); g.lineTo(...P(i/3,(j+1)/3)); g.closePath(); g.fill();   // khe đen giữa các ô
        g.fillStyle=shade(colAt(fi,i,j),f.k); g.beginPath(); g.moveTo(...c0); g.lineTo(...c1); g.lineTo(...c2); g.lineTo(...c3); g.closePath(); g.fill(); } });
    g.strokeStyle='#0a0a0a'; g.lineWidth=2.4; g.beginPath(); g.moveTo(0,-R); g.lineTo(R*0.87,-R*0.5); g.lineTo(R*0.87,R*0.5); g.lineTo(0,R); g.lineTo(-R*0.87,R*0.5); g.lineTo(-R*0.87,-R*0.5); g.closePath(); g.stroke();
    g.strokeStyle='rgba(255,255,255,0.35)'; g.lineWidth=1.2; g.beginPath(); g.moveTo(-R*0.87,-R*0.5); g.lineTo(0,-R); g.lineTo(R*0.87,-R*0.5); g.stroke();   // viền sáng mép trên
    return c; };
  const mix=[]; for(let v=0;v<8;v++){ const tab=[]; for(let k=0;k<27;k++) tab.push(RB_HEX[Math.floor(Math.random()*6)]); mix.push(cube((fi,i,j)=>tab[fi*9+i*3+j])); }
  const solid=RB_HEX.map(h=>cube(()=>h,h));
  const bit=RB_HEX.map(h=>{ const c=document.createElement('canvas'); c.width=c.height=24; const g=c.getContext('2d');
    g.fillStyle='#111'; g.fillRect(0,0,24,24); const gr=g.createLinearGradient(0,2,0,22); gr.addColorStop(0,shade(h,1.2)); gr.addColorStop(1,shade(h,0.75)); g.fillStyle=gr; g.fillRect(2,2,20,20);
    g.fillStyle='rgba(255,255,255,0.45)'; g.fillRect(4,4,16,4); return c; });
  _rbSpr={mix,solid,bit}; return _rbSpr;
}
// 💥 xoay trúng màu: văng ra 1 chùm khối nhỏ cùng màu từ khối rubik trên đầu
function _rbBurst(f,ci){ const y0=f.y-f.size*1.2*1.4-30; for(let k=0;k<12;k++){ const a=-Math.PI/2+(Math.random()-0.5)*2.6, sp=2+Math.random()*3.5;
  rbBits.push({x:f.x,y:y0,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,ci,t:0,T:26+Math.random()*14,sz:5+Math.random()*5,rot:Math.random()*6}); } }
function _rbDrawBits(){ if(!rbBits.length) return; const S=_rbSprites(); ctx.save();
  for(let i=rbBits.length-1;i>=0;i--){ const b=rbBits[i]; b.t++; b.x+=b.vx; b.y+=b.vy; b.vy+=0.22; b.vx*=0.98; if(b.t>=b.T){ rbBits.splice(i,1); continue; }
    ctx.globalAlpha=Math.min(1,(b.T-b.t)/10); ctx.drawImage(S.bit[b.ci],b.x-b.sz/2,b.y-b.sz/2,b.sz,b.sz); }
  ctx.restore(); }
function _rbFinisherTick(){
  for(const f of fighters){
    if(f.type!=='rubikcat' || !f._rbFinisherPhase) continue;
    const e = f.enemy;
    if(f._rbFinisherPhase==='windup'){
      f.vx*=0.8; f.vy*=0.8;
      f._rbFinisherTimer--;
      if(e && !e.dead){ e.x+=(f._rbFinisherX-e.x)*0.3; e.y+=(f._rbFinisherY-e.y)*0.3; e.vx=0; e.vy=0; e.stun=Math.max(e.stun,30); }
      if(f._rbFinisherTimer<=0){
        f._rbFinisherPhase='pulling'; f._rbFinisherTimer=90; // 90 (windup) + 90 (xoáy hút thu nhỏ) = 180 tick = đúng 3s
        f._rbFinisherAngle=Math.random()*Math.PI*2;
        f._rbFinisherStartR=(e?e.size:30)+22; // bán kính quỹ đạo lúc bắt đầu xoáy — thu nhỏ dần về 0
      }
    } else if(f._rbFinisherPhase==='pulling'){
      f.vx=0; f.vy=0;
      f._rbFinisherTimer--;
      if(e && !e.dead){
        const _pFrac=1-Math.max(0,f._rbFinisherTimer)/90;
        const _spinSpeed=0.35+_pFrac*1.4; // xoay nhanh dần khi càng gần tâm — cảm giác xoáy nước hút vào
        f._rbFinisherAngle=(f._rbFinisherAngle||0)+_spinSpeed;
        const _orbR=(f._rbFinisherStartR||34)*(1-_pFrac);
        e.x=f._rbFinisherX+Math.cos(f._rbFinisherAngle)*_orbR;
        e.y=f._rbFinisherY+Math.sin(f._rbFinisherAngle)*_orbR;
        e.vx=0; e.vy=0; e.stun=Math.max(e.stun,30);
        e._rbShrinkFrac=_pFrac; // thu nhỏ dần theo tiến độ xoáy — đọc ở Fighter.draw() để bóp size sprite, không vỡ mảnh vụn nữa
      }
      if(f._rbFinisherTimer<=0){
        f._rbFinisherPhase='done';
        // không nổ mảnh vụn (_spawnDeathShards) nữa — chỉ cần thu nhỏ dần rồi biến mất êm, đúng yêu cầu; cũng bỏ luôn tiếng K.O cho êm xuyên suốt
        if(e && !e.dead && (_fanSkillOf(e)||{}).noInsta){ e._rbShrinkFrac=0; e.takeDamage(999,f); }   // 🗡️ InaudibleDisc miễn hố đen
        else if(e && !e.dead){ e.x=f._rbFinisherX; e.y=f._rbFinisherY; _dlGiet(e,f); e.hp=0; e.dead=true; addShake(10,14); }
      }
    }
  }
}
// 🎯 CTA ngắn giữa sân sau khi trận Solo kết thúc — random 1 câu mỗi trận, chỉ hiện 1s (xem chỗ dùng trong loop())
const SOLO_END_CTAS = [
  'wishing you a great day (n_n)',
  'have an amazing day ahead (^_^)',
  'take care of yourself (^o^)',
  'sending you good vibes *(^o^)*',
  'hope today treats you well (n_n)',
  'smile, you deserve it (^_^)',
  'you did great today *(^o^)*',
];
// 📊 ĐỒNG HỒ FPS (chỉ để chẩn đoán trên máy thật — headless/Playwright không đo thay được).
// Chỉ số quan trọng nhất KHÔNG phải FPS trung bình mà là "1% low": frame tệ nhất chính là cái mắt thấy giật.
let _fpsOn=true, _fpsSamples=[], _fpsLastT=0, _fpsPaintAt=0;
// 📱 ĐIỆN THOẠI: tắt hẳn đồng hồ FPS; trong trận gom nút điều khiển vào 1 nút ☰ thả xuống
function _isMobile(){ return document.documentElement.classList.contains('is-mobile'); }
if(_isMobile()){ _fpsOn=false; const _fe=document.getElementById('fpsMeter'); if(_fe) _fe.classList.remove('open'); }
function mbToggleMenu(force){
  const open = force!==undefined ? force : !document.body.classList.contains('mb-open');
  if(open){   // nhét nút START vào chung khối thả xuống (ở chế độ thường nó nổi ở góc màn hình)
    const bs=document.querySelector('.battle-settings'), st=document.querySelector('.btn-battle-start-corner');
    if(bs && st && st.parentNode!==bs) bs.appendChild(st);
  }
  document.body.classList.toggle('mb-open', open);
}
(function(){
  const BATTLE=['battleScreen','duoScreen','ffa3Screen'];
  const sync=()=>{ const on=BATTLE.some(id=>{ const e=document.getElementById(id); return e && e.classList.contains('active'); });
    document.body.classList.toggle('mb-battle', on); if(!on) document.body.classList.remove('mb-open'); };
  const mo=new MutationObserver(sync);
  const hook=()=>{ document.querySelectorAll('.screen').forEach(el=>mo.observe(el,{attributes:true,attributeFilter:['class']})); sync(); };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',hook); else hook();
  // bấm 1 nút trong khối thả xuống xong thì tự gập lại
  document.addEventListener('click',e=>{ if(!_isMobile()) return; const b=e.target.closest && e.target.closest('.battle-settings button'); if(b) setTimeout(()=>mbToggleMenu(false),0); });
})();
function toggleFpsMeter(){
  _fpsOn=!_fpsOn;
  const el=document.getElementById('fpsMeter');
  if(el) el.classList.toggle('open', _fpsOn);
  _fpsSamples=[]; _fpsLastT=0;
}
addEventListener('keydown', e=>{ if((e.key==='f'||e.key==='F') && !/^(INPUT|TEXTAREA)$/.test((e.target||{}).tagName||'')) toggleFpsMeter(); });
function _fpsTick(){
  if(!_fpsOn) return;
  const now=performance.now();
  if(_fpsLastT){
    _fpsSamples.push(now-_fpsLastT);
    if(_fpsSamples.length>300) _fpsSamples.shift(); // ~5s gần nhất (đủ để tính 1% low mà không tốn)
  }
  _fpsLastT=now;
  if(now-_fpsPaintAt < 250 || _fpsSamples.length<8) return; // chỉ cập nhật DOM 4 lần/s, bản thân đồng hồ không được gây lag
  _fpsPaintAt=now;
  const s=_fpsSamples.slice().sort((a,b)=>a-b);
  const avg=_fpsSamples.reduce((a,b)=>a+b,0)/_fpsSamples.length;
  const p99=s[Math.min(s.length-1, Math.floor(s.length*0.99))]; // frame tệ nhất top 1%
  const cls=v=>v>=55?'':v>=40?'fps-warn':'fps-bad';
  const fAvg=1000/avg, fLow=1000/p99;
  const el=document.getElementById('fpsMeter');
  if(el) el.innerHTML =
    `FPS  <span class="${cls(fAvg)}">${fAvg.toFixed(0)}</span>\n`+
    `1%   <span class="${cls(fLow)}">${fLow.toFixed(0)}</span>\n`+
    `ms   ${avg.toFixed(1)} / ${p99.toFixed(1)}`;
}
