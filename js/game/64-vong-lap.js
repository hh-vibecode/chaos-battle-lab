function loop(){
  _activeLoopFn=loop;
  if(isPaused) return; // stop loop when paused
  _fpsTick();
  // nhạc nền (tên sample cũ là "flyingcat_theme" nhưng giờ đã chuyển sang dùng cho Catvader)
  if(!_flyingCatTheme && fighters.some(f=>f.type==='catvader' && !f.dead)){
    _flyingCatTheme = AUDIO_SAMPLES['flyingcat_theme']?.cloneNode();
    if(_flyingCatTheme){ _flyingCatTheme.loop=true; _flyingCatTheme.volume=0.35; _registerBgMusic(_flyingCatTheme,0.35);   /* anh dặn 3/11: nhạc nền Catvader nhỏ vừa đủ, nhường tiếng meme (video: render-match còn nén theo tiếng đánh nhau) */ _mixRoute(_flyingCatTheme); _flyingCatTheme.play().catch(()=>{}); }
  }
  // 🔥 Tiếng cháy: loop liên tục khi còn ít nhất 1 char đang burn, tắt khi hết
  const _anyBurning = fighters.some(f=>!f.dead && (f.burn||0)>0);
  if(_anyBurning && !_burnLoop){
    _burnLoop = AUDIO_SAMPLES['burn_loop']?.cloneNode();
    if(_burnLoop){ _burnLoop.loop=true; _burnLoop.volume=0.5; _registerBgMusic(_burnLoop,0.5); _mixRoute(_burnLoop); _burnLoop.play().catch(()=>{}); }
  } else if(!_anyBurning && _burnLoop){
    try{ _burnLoop.pause(); _burnLoop.currentTime=0; }catch(e){}
    _burnLoop=null;
  }
  // 👻 Tiếng HÚT HỒN: lặp suốt lúc ma đen Scared Dog đang hút ai đó, nạn nhân ra khỏi tầm là tắt
  const _anySoul = scaredGhosts.some(g=>g.color==='black' && g._suck && !g._suck.dead);
  if(_anySoul && !_soulLoop){
    _soulLoop = AUDIO_SAMPLES['soul_steal']?.cloneNode();
    if(_soulLoop){ _soulLoop.loop=true; _soulLoop.volume=0.85; _registerBgMusic(_soulLoop,0.85); _mixRoute(_soulLoop); _soulLoop.play().catch(()=>{}); }
  } else if(!_anySoul && _soulLoop){ _stopLoopAudio(_soulLoop); _soulLoop=null; }
  tick++;
  // 🕒 Chế độ 1vs1: VÀO TRẬN LÀ HIỆN INFO NGAY (không còn CTA lúc đầu nữa). Chu kỳ: info 8s → CTA 2.5s → info 8s → ...
  // lặp tới hết trận.
  // (Random Tournament dùng riêng 2 panel 2 bên console; Team Battle/3-Way Battle dùng UI riêng — không đụng tới mechInfoWrap/bottomCtaMsg dưới arena)
  if(tick===1){
    if(rtBattleCtx){ _rtShowSidePanels(); }
  }
  if(!rtBattleCtx && !tbBattleCtx && !ffa3Ctx && !duoCtx && !bossCtx){
    const _MI_ON=300, _CTA_ON=180, _MI_CYCLE=_MI_ON+_CTA_ON; // 5s info / 3s CTA
    const _mt=tick-1;
    const _showMi = CTA_OFF ? true : !koWinner;   // 🚫 CTA_OFF: info ở lại tới hết trận · 📢 CTA Like&Sub CHỈ hiện khi trận kết thúc CÓ người thắng — còn lại luôn là info (user yêu cầu)
    if(_mt % _MI_CYCLE === 0) updateMechInfo();
    if(_showMi !== loop._mechShown){
      loop._mechShown=_showMi;
      const _mi=document.getElementById('mechInfoWrap'), _cta=document.getElementById('bottomCtaMsg');
      if(_mi) _mi.style.display=(_showMi&&!INFO_OFF)?'flex':'none';
      if(_cta) _cta.style.display=_showMi?'none':'flex';
    }
  }
  updateShake();
  if(slowMoTimer>0){
    slowMoTimer--;
    if(slowMoTimer%2===0){ animId=requestAnimationFrame(loop); return; }
  }
  // 🎥 camera bám 2 nhân vật (Solo 1vs1) — PHẢI bọc từ drawArena() trở đi, nếu chỉ zoom nhân vật mà bỏ sàn thì
  // nhân vật sẽ trượt trên nền đứng yên. Khôi phục ngay sau khối _worldFx bên dưới.
  const _camOn=_camActive();
  { const _aw=document.querySelector('.arena-wrap');
    if(_aw && _aw.classList.contains('cam-mode')!==_camOn) _aw.classList.toggle('cam-mode',_camOn);
    const _bs=document.getElementById('battleScreen');
    if(_bs && _bs.classList.contains('cam-mode')!==_camOn) _bs.classList.toggle('cam-mode',_camOn); }
  _sxDomSet();   // 💀 thế giới Undertale: nền trang đen
  _hmDarkSet(_voidOn());   // 🐹 trận có hamster → nền màn trận đen (tự gỡ khi trận không có hamster)
  if(_camOn){
    _camUpdate();
    // nền phủ TOÀN màn hình (toạ độ màn hình, vẽ TRƯỚC khi biến đổi) — chỗ sàn trượt lệch ra sẽ lộ nền này
    ctx.save(); ctx.setTransform(_ARENA_SS,0,0,_ARENA_SS,0,0);
    _skyDraw(_viewW||W,_viewH||H); _skyLeanDim(_viewW||W,_viewH||H); if(_hmDarkOn()) _hmSmokeDraw(_viewW||W,_viewH||H); if(typeof _cySkyStreaks==='function') _cySkyStreaks(_viewW||W,_viewH||H); if(bxTrang) _bxsTroi(_viewW||W,_viewH||H); // ☄️ vạch tốc độ lúc Chiyo-chichi bay · 🌌 nền trời vũ trụ phủ TOÀN khung nhìn (trận có hamster: đen), màu đo từ video gốc (trận có hamster: đen)
    ctx.restore();
    // camera: đưa điểm ngắm ra giữa KHUNG NHÌN, rồi dời gốc world về đúng góc trên-trái của sàn
    ctx.save();
    ctx.translate((_viewW||W)/2,(_viewH||H)/2);
    if(_cdgQuake>0){ const _qa=CDG_QUAKE_AMP*(_cdgQuake/CDG_QUAKE_T); ctx.translate((Math.random()-0.5)*2*_qa,(Math.random()-0.5)*2*_qa); }   // 🏚️ Chonky đổ: cả sàn + tường rung
    ctx.scale(_camZ,_camZ);
    ctx.translate(-_camX,-_camY);
  }
  if(_camOn){
    _wdSky();   // 😱 trận thiên giới / con mắt của Willem Dafoe: trên trời, SAU sàn + SAU tên trận
    if(cbcG) _cbcDrawPortal();   // ⏱️ cổng + đồng hồ Crazed Battle Cat ở NỀN (sau sàn)
    _floorDraw();   // 🪨 sân đá lơ lửng (tô riêng vì nền ngoài giờ là trời, khác màu sàn)
    _floorFxRipple(); _floorFxDraw();   // 🪨💥 sàn vỡ rơi xuống vũ trụ
    if(_hmDarkOn()) _hmEyesDraw();   // 🐹 nền ngoài đen → mắt nhòm trong bóng tối
    // ⚠️ KHÔNG gọi drawArena() ở chế độ này. Gradient + vignette của nó sáng hơn nền → hiện rõ 1 Ô VUÔNG
    // (đúng lỗi "sao t vẫn bị cái khung vuông"). Video gốc dùng ĐÚNG 1 màu phẳng cho CẢ nền lẫn trong sàn
    // (đo được: nền rgb(22,153,208) vs trong sàn rgb(22,152,210) — trùng nhau), nên chỉ nhìn thấy mỗi viền đen.
    // (KHÔNG tô lại ruột sàn: nền khung nhìn ở trên đã là ĐÚNG màu này rồi — tô lần 2 là thừa ~0.5 triệu pixel/frame)
    // 🖼️ CẠNH SÀN THEO FORM CŨ: đúng 3 vòng viền của .arena-wrap ngày trước (5px #333 → 4px #888 → 4px #333,
    // bo góc 6px, đổ bóng nhẹ) — nhưng vẽ THẲNG TRONG canvas để nó trượt theo camera thay vì đứng im như CSS.
    _camDrawArenaEdge();
    // 📝 TIÊU ĐỀ + TÊN KÊNH vẽ NGAY TRONG WORLD (không phải HTML ngoài canvas) — đây là mấu chốt để chúng
    // trượt CÙNG hướng, CÙNG nhịp với khung sàn đúng như video gốc. Toạ độ tính theo gốc world = góc trên-trái sàn.
    _camDrawWorldUI();
  } else {
    drawArena(); _floorFxRipple(); _floorFxDraw();
  }
  // 🏝️ (anh 30/11 "sau canvas chỉ là mình canvas thôi") sàn đã vỡ hết (DEATH PUNCH) → MỌI hiệu ứng mặt sàn bên dưới (sao Evil Larry, lửa Fine Dog, dãi Wet Cat, cõi Evil Gary…)
  //    chỉ còn hiện TRÊN mảnh sân giữ lại — ngoài đó là nền trời trống, không còn lớp tối / vệt / ngôi sao nào lơ lửng
  const _isleClip=!!bxIsle||_cdvIsleOn(); if(_isleClip) ctx.save(); if(_isleClip && !bxIsle) _cdvFloorClip(); if(bxIsle){ ctx.beginPath(); bxIsle.P.forEach(([a,b],i)=>i?ctx.lineTo(bxIsle.x+a,bxIsle.y+b):ctx.moveTo(bxIsle.x+a,bxIsle.y+b)); ctx.closePath(); ctx.clip(); }
  _mwDrawHole();    // 🕳️ Hollow Purple khoét xuyên sàn + chữ (trước nhân vật)
  _dpRainUnder();   // 🌧️ Depressed Cat kêu than: sàn hoá mặt hồ, gợn sóng mưa rơi (trước nhân vật)
  _cbDrawUnder();   // 🌑 Chibaku Tensei: sàn nứt / bứt + lõi hấp dẫn (trước nhân vật)
  _psDrawUnder();   // 🌀 Shinra Tensei: chữ mực + sàn bị càn + mảnh vụn (trước nhân vật)
  _frRemTick(); if(!(frRem && frRem.rec)) _frRemDraw();   // 🐈‍⬛ mảnh vỡ Friend nằm trên sàn (vẽ SAU lớp Shinra để không bị san phẳng che mất)
  _flCosBG();       // 🌌 Flower Cat khai sáng: sân hoá vũ trụ (trước nhân vật)
  _bxHoldFloor();   // 🥊💪 Boxing Cat giữ lực ≥800: mặt sàn dưới chân bị ép (trước nhân vật)
  _egRealmDraw();   // 😈 trận có Evil Gary: sàn hoá CÕI LINH HỒN (u ám xanh lạnh, sương ma, đốm hồn bay)
  // 🐶 THIS IS FINE DOG: lửa phủ sàn vẽ NGAY SAU nền, TRƯỚC nhân vật — để nhân vật đứng TRÊN lửa, không bị lửa đè lên người
  _fineDogDrawFire();
  // 🐌 WET CAT: blit TOÀN BỘ vệt dãi đã bake sẵn (1 lần/frame, không vẽ lại từng vũng riêng — xem _drlStampPuddle())
  // NGAY SAU nền sàn, TRƯỚC khi vẽ nhân vật, để vũng luôn nằm ĐÚNG DƯỚI CHÂN, không đè phủ lên người.
  // Blur nhẹ lúc blit (chỉ 1 lần/frame, không phải mỗi lần đóng dấu) để làm mềm mấy chỗ bo tròn lộ ra ở mép do các đoạn
  // ngắn nối tiếp nhau (xem _drlStampPuddle) — cho cảm giác "khói" lan toả thay vì rìa cứng/lởm chởm.
  if(_drlTrailCache){
    // ⚡ ĐÚNG 1 lệnh blit/frame. Đã đo và LOẠI mọi cách "mềm hơn" khác vì đều đắt hơn nhiều lần:
    //   ctx.filter='blur(6px)' → ~5.4ms/frame  |  blit chồng 5 lớp lệch nhau → ~40ms/frame  |  cache độ phân giải thấp rồi phóng to → ~18ms/frame
    // Độ TRONG lấy bằng globalAlpha ở đây (trong cache vệt vẽ ĐỤC để chỗ chồng không cộng alpha, xem _drlStampPuddle).
    ctx.save();
    ctx.globalAlpha=0.52+0.06*Math.sin(Date.now()/620); // 🫧 "thở" rất nhẹ → vệt có sự sống thay vì 1 mảng phẳng chết cứng
    ctx.drawImage(_drlTrailCache, 0,0,_drlTrailCache.width,_drlTrailCache.height, 0,0,W,H);
    ctx.restore();
  }
  // ===== 😈 EVIL LARRY: sàn tối dần + vệt vẽ ngôi sao quỷ =====
  // Đặt NGAY SAU nền sàn và TRƯỚC khi vẽ nhân vật: lớp tối chỉ được phủ lên SÀN, không được làm tối luôn các meme;
  // và vệt máu phải nằm dưới chân chứ không đè lên mặt ai.
  {
    _elAnimF++;
    _elSeizeTick();   // 🐙 pha xúc tu: giữ trận đứng hình tới cú giật 6666
    const _lf=fighters.find(f=>f.type==='evillarry' && f._elPath);
    if(_lf){
      const _lp=_lf._elPath.length-1;
      let _prog=_lf._elDone ? 1 : Math.max(0, Math.min(1, (_lf._elIdx||0)/Math.max(1,_lp)));
      // ⏳ nghi lễ: 60% đầu giữ nguyên (sao sáng + hút mảnh vỡ), 40% cuối MỜ DẦN cả lớp tối lẫn ngôi sao
      // → hết nghi lễ là sàn sạch bong như chưa có gì xảy ra.
      if(_elRitT>0){
        _elRitT--;
        const _rp=1-_elRitT/EL_RIT_MAX;                    // 0→1
        if(_rp>0.7) _prog*= Math.max(0, 1-(_rp-0.7)/0.3);
        if(_elRitT<=0){
          _elTrailCache=null; _lf._elPath=null; _elSeize=null;   // xoá sạch vệt + đường vẽ + hố, trả sàn về 0
          // 👁️ tới đây sàn đã sạch bong → giờ mới mở mắt, một mình một sân
          if(_elEyePend){
            _elEye={ t:0, max:EL_EYE_LIFE, target:_elEyePend.target, blink:0, nextBlink:80+Math.floor(Math.random()*70) };
            _elEyePend=null;
            playSample('larry_eye',1.0);   // 🔊 "I see you" — dài 3.07s, vừa khít màn 3.5s của con mắt
          }
        }
      }
      // càng vẽ sàn càng tối, vẽ xong là ĐEN hẳn — chỉ tô trong lòng tường (0,0,W,H)
      if(_prog>0.001){
        ctx.save();
        ctx.globalAlpha=_prog;
        ctx.fillStyle='#000000';
        ctx.fillRect(0,0,W,H);
        ctx.restore();
      }
      if(_elTrailCache){
        const _fadeStar = (_elRitT>0) ? Math.max(0, Math.min(1, _elRitT/(EL_RIT_MAX*0.3))) : 1;
        ctx.save();
        ctx.globalAlpha=(0.80+0.20*_prog)*_fadeStar;   // nền càng tối thì nét máu càng phải rõ; cuối nghi lễ thì mờ hẳn
        ctx.drawImage(_elTrailCache, 0,0,_elTrailCache.width,_elTrailCache.height, 0,0,W,H);
        ctx.restore();
        // ⭐ NỔ THEO HÌNH NGÔI SAO: chính hình vừa vẽ bùng sáng rồi nở bung ra ngoài. Tái dùng đúng bitmap vệt
        // (không vẽ lại nét nào) — chỉ blit thêm vài bản phóng to dần ở chế độ cộng sáng, rất rẻ.
        if((_lf._elBoom||0)>0){
          _lf._elBoom--;
          const _bt=1-_lf._elBoom/42;                      // 0→1
          ctx.save();
          ctx.globalCompositeOperation='lighter';
          for(let _k=0;_k<3;_k++){
            const _sc=1+_bt*(0.35+_k*0.42);                // 3 lớp nở ra với nhịp khác nhau
            const _a=(1-_bt)*(0.55-_k*0.15);
            if(_a<=0.01) continue;
            ctx.globalAlpha=_a;
            const _w2=W*_sc, _h2=H*_sc;
            ctx.drawImage(_elTrailCache, 0,0,_elTrailCache.width,_elTrailCache.height,
                          (W-_w2)/2, (H-_h2)/2, _w2, _h2);
          }
          // chớp trắng rất ngắn ngay khoảnh khắc đầu
          if(_bt<0.22){ ctx.globalAlpha=(1-_bt/0.22)*0.5; ctx.fillStyle='#ffffff'; ctx.fillRect(0,0,W,H); }
          ctx.restore();
        }
      }
      // 🕯️ 5 nến ở đỉnh sao (mờ cùng sao cuối nghi lễ) · lửa bốc cao lúc xúc tu trồi
      if(_lf._elPath){
        const _cFade=(_elRitT>0) ? Math.max(0, Math.min(1, _elRitT/(EL_RIT_MAX*0.3))) : 1;
        const _cFl=_elSeize ? (_elSeize.t<_elSeize.T.END ? Math.min(1,_elSeize.t/12) : Math.max(0,1-(_elSeize.t-_elSeize.T.END)/40)) : 0;
        _elCandles(_lf,_cFade,_cFl);
      }
    }
    _elTentDraw(false);   // 🐙 hố đỏ + xúc tu sau lưng nạn nhân (dưới meme)
  }
  // ===== 👁️ EVIL LARRY — KẾT "CON MẮT": mở ra giữa sàn, con ngươi bám theo kẻ còn sống =====
  _drawElEye();
  _wzDrawFloor();  // 🧙 vòng phép dưới chân · bùn phủ sàn · vực YOU SHALL NOT PASS · hố cháy
  _xcDrawFloor();  // ⚔️ Excalibur: sàn ám đỏ lúc gồng · vết nứt chỗ cắm kiếm · vết XẺ SÀN dung nham
  _mkDrawFloor();  // 📡 Morse chúa tể: chất lỏng ma trận phủ sàn + dấu Morse chạy theo làn (dưới meme)
  _mtDrawFloor();  // ♟️ Mittens: bàn cờ 8×8 + ô đỏ báo nước đi + quân cờ hologram / nightmare (dưới meme)
  _gcmDrawFloor(); // 🎤 German Cat phát biểu: sân tối, quầng đèn dưới bục
  _nlRewFloor();   // ◀◀ Larry tua ngược: lớp VHS mỏng + chữ REWIND phủ mặt sàn (dưới meme)
  if(_isleClip) ctx.restore();   // 🏝️ hết lớp hiệu ứng mặt sàn
  // ===== 🐱 LOOOONG CAT: vẽ cả con rắn mèo dọc vệt đã bò (xem _lcDraw) =====
  for(const _lf2 of fighters) if(_lf2.type==='loooongcat' && !_lf2.dead){ _lcPadsDraw(_lf2); _lcDraw(_lf2); }   // cổng LCD 2 góc dưới (cả lúc đếm ngược) + con rắn sau khi nối
  // 🫧 bong bóng nổi lên từ vệt dãi — phần SỐNG duy nhất của hiệu ứng (vệt nền vẫn là bitmap bake sẵn cho nhẹ).
  // Vẽ ngay sau vệt, TRƯỚC nhân vật → bong bóng nằm dưới chân, không che mặt ai.
  if(droolPuddles.length){
    if(_drlBubbles.length<46 && tick%5===0){
      const _bp=droolPuddles[(Math.random()*droolPuddles.length)|0];
      const _ba=Math.random()*Math.PI*2, _br=Math.random()*_bp.r*0.75;
      _drlBubbles.push({
        x:_bp.x+Math.cos(_ba)*_br, y:_bp.y+Math.sin(_ba)*_br,
        r:1.6+Math.random()*3.4, life:0, maxLife:46+Math.random()*40,
        vy:-(0.12+Math.random()*0.26), sway:Math.random()*Math.PI*2,
      });
    }
    ctx.save();
    for(let _bi=_drlBubbles.length-1;_bi>=0;_bi--){
      const _b=_drlBubbles[_bi];
      _b.life++;
      if(_b.life>=_b.maxLife){ _drlBubbles.splice(_bi,1); continue; }
      _b.y+=_b.vy; _b.sway+=0.07;
      const _bt=_b.life/_b.maxLife;
      const _bA=Math.sin(_bt*Math.PI)*0.55; // mờ dần ở cả 2 đầu vòng đời → hiện/tắt mượt, không bật/tắt đột ngột
      const _bx=_b.x+Math.sin(_b.sway)*2.2;
      const _brr=_b.r*(0.7+_bt*0.6); // phình to dần khi nổi lên
      ctx.globalAlpha=_bA;
      ctx.fillStyle='rgba(150,200,255,0.5)';
      ctx.beginPath(); ctx.arc(_bx,_b.y,_brr,0,Math.PI*2); ctx.fill();
      ctx.globalAlpha=_bA*0.9;
      ctx.strokeStyle='rgba(220,240,255,0.85)'; ctx.lineWidth=0.9;
      ctx.beginPath(); ctx.arc(_bx,_b.y,_brr,0,Math.PI*2); ctx.stroke();
      ctx.globalAlpha=_bA*0.75; // đốm sáng lệch tâm → cảm giác bong bóng tròn khối, bắt sáng
      ctx.fillStyle='rgba(255,255,255,0.95)';
      ctx.beginPath(); ctx.arc(_bx-_brr*0.32,_b.y-_brr*0.34,Math.max(0.5,_brr*0.26),0,Math.PI*2); ctx.fill();
    }
    ctx.restore();
  } else if(_drlBubbles.length) _drlBubbles.length=0;
  const _worldFx = (screenShake.x!==0||screenShake.y!==0||koZoom>0.01||flowerZoom>0.01);
  if(_worldFx){
    ctx.save();
    if(koZoom>0.01){ ctx.translate(W/2,H/2); const _z=1+koZoom*0.14; ctx.scale(_z,_z); ctx.translate(-W/2,-H/2); }
    // 🌸 Flower Cat Siêu Việt: bóp méo không gian MẠNH — zoom-punch quanh đúng điểm kích hoạt + rung/xoắn nảy như không gian đang bị xé, không phải zoom mượt đơn thuần
    if(flowerZoom>0.01){
      ctx.translate(flowerZoomX,flowerZoomY);
      const _fzThrob = Math.sin(flowerZoom*26)*0.09*flowerZoom; // nảy/rung thêm chồng lên đà zoom chính → cảm giác không gian đang co giật
      const _fz = 1 + flowerZoom*0.55 + _fzThrob;
      ctx.scale(_fz,_fz);
      ctx.rotate(Math.sin(flowerZoom*22)*0.05*flowerZoom);
      ctx.translate(-flowerZoomX,-flowerZoomY);
    }
    ctx.translate(screenShake.x,screenShake.y);
  }

  // after-images (drawn first, behind everything)
  for(let i=afterImages.length-1;i>=0;i--){
    const ai=afterImages[i]; ai.life--;
    if(ai.life<=0){afterImages.splice(i,1);continue;}
    const alpha=ai.life/(ai.maxLife||8)*(ai.glow?0.5:0.35);
    ctx.save();
    ctx.globalAlpha=alpha;
    if(ai.glow){ ctx.shadowColor=ai.glow; ctx.shadowBlur=ai.s*0.9; }
    ctx.translate(ai.x,ai.y); ctx.rotate(ai.rotation);
    if(ai.facingLeft) ctx.scale(-ai.scaleX,ai.scaleY);
    else ctx.scale(ai.scaleX,ai.scaleY);
    if(ai.img){
      const ac=ai.img._crop;
      if(ac){
        const asp=ac.sw/ac.sh; let dw,dh;
        if(asp>=1){ dw=ai.s*2; dh=dw/asp; } else { dh=ai.s*2; dw=dh*asp; }
        ctx.drawImage(ai.img,ac.sx,ac.sy,ac.sw,ac.sh,-dw/2,-dh/2,dw,dh);
      } else {
        ctx.drawImage(ai.img,-ai.s,-ai.s,ai.s*2,ai.s*2);
      }
    } else {
      if(ai.glow) ctx.fillStyle=ai.glow;
      ctx.font=`${Math.round(ai.s*1.8)}px serif`;
      ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.fillText(ai.emoji,0,2);
    }
    ctx.restore();
  }
  for(let i=particles.length-1;i>=0;i--){
    const p=particles[i];
    p.x+=p.vx; p.y+=p.vy;
    if(p.gravity) p.vy+=p.gravity;
    p.vx*=p.isFire?0.95:p.isSpark?0.92:0.9;
    p.vy*=p.isFire?0.94:p.isSpark?0.95:0.9;
    p.life--;
    if(p.life<=0){particles.splice(i,1);continue;}
    const alpha=p.life/p.maxLife;
    if(p.isPoison){
      // khói độc — blob mờ xanh lá/tím, nở to rồi tan
      const sz=p.size*(0.5+alpha*0.8);
      if(sz<0.5){particles.splice(i,1);continue;}
      ctx.save();
      ctx.globalAlpha=alpha*0.55;
      const _gp=_glowDisc(p.color, sz, 3);
      ctx.drawImage(_gp, p.x-_gp._half, p.y-_gp._half);
      ctx.restore();
    } else if(p.isFire){
      const sz=p.size*(0.3+alpha*0.7);
      if(sz<0.5){particles.splice(i,1);continue;}
      ctx.save();
      ctx.globalAlpha=alpha;
      // gom kênh xanh lá về bước 16 để số biến thể màu là hữu hạn (mắt không phân biệt được chênh lệch này)
      const _fg=Math.round((160+alpha*95)/16)*16;
      const _gf=_glowDisc(`rgb(255,${_fg},20)`, sz, 4);
      ctx.drawImage(_gf, p.x-_gf._half, p.y-_gf._half);
      ctx.restore();
    } else if(p.isSpark){
      // streak 2 lớp (rộng mờ + lõi đặc) thay cho shadowBlur — cùng cảm giác phát sáng, không tốn shadow pass
      ctx.save();
      ctx.lineCap='round';
      ctx.strokeStyle=p.color;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x-p.vx*3, p.y-p.vy*3);
      ctx.globalAlpha=alpha*0.32; ctx.lineWidth=p.size*2.6; ctx.stroke();
      ctx.globalAlpha=alpha*0.9;  ctx.lineWidth=p.size;     ctx.stroke();
      ctx.restore();
    } else {
      ctx.save();
      ctx.globalAlpha=alpha;
      ctx.fillStyle=p.color;
      ctx.beginPath(); ctx.arc(p.x,p.y,p.size,0,Math.PI*2); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }
  // 💥 MẢNH VỠ khi kết liễu — thay cho ma bay lên, nhiều mảnh nhỏ theo màu riêng của từng nhân vật
  _mwKitkatDraw();   // 🍫 2 nửa Mewing Cat (đứt làm đôi)
  for(let i=deathShards.length-1;i>=0;i--){
    const sh=deathShards[i];
    if(_elRitT>0){
      // 🕯️ NGHI LỄ HIẾN TẾ: mọi mảnh vỡ bị lôi tuột xuống HỐ XÚC TU gần nhất (không còn hố thì về TÂM NGÔI SAO), co lại rồi mất
      let _cx=W/2, _cy=H/2, _ps=0;
      if(_elSeize){ let _bd=1e12; for(const _v of _elSeize.vic){ const _d2=(_v.x-sh.x)**2+(_v.y-sh.y)**2; if(_d2<_bd){ _bd=_d2; _cx=_v.x; _cy=_v.y; _ps=_v.s; } } }
      const _dx=_cx-sh.x, _dy=_cy-sh.y, _dd=Math.hypot(_dx,_dy)||1;
      sh._elSc=_ps ? Math.max(0.15, Math.min(1, _dd/(_ps*0.6))) : null;
      const _pull=0.22+ (1-_elRitT/EL_RIT_MAX)*1.9;       // hút chậm rồi mạnh dần — đủ 3s để nhìn rõ mảnh vỡ cuốn vào
      sh.vx=sh.vx*0.86 + (_dx/_dd)*_pull;
      sh.vy=sh.vy*0.86 + (_dy/_dd)*_pull;
      sh.x+=sh.vx; sh.y+=sh.vy; sh.rot+=sh.rotSpeed*1.8;
      if(_dd<10){ deathShards.splice(i,1); continue; }     // chạm tâm → tan luôn
      sh.life=Math.max(sh.life,2);                         // giữ cho tới khi bị nuốt, không tự hết hạn giữa đường
    } else { sh.vy+=sh.gravity; sh.x+=sh.vx; sh.y+=sh.vy; sh.rot+=sh.rotSpeed; }
    sh.vx*=0.98;
    sh.life--;
    if(sh.life<=0){ deathShards.splice(i,1); continue; }
    const alpha=Math.min(1, sh.life/20);
    ctx.save();
    ctx.globalAlpha=alpha;
    ctx.translate(sh.x,sh.y); ctx.rotate(sh.rot);
    if(_elRitT>0 && sh._elSc!=null && sh._elSc<1) ctx.scale(sh._elSc,sh._elSc);   // 🕳️ co lại khi tụt vào hố
    if(sh.img){
      // mảnh cắt ra từ chính ảnh meme
      ctx.drawImage(sh.img, sh.sx,sh.sy,sh.sw,sh.sh, -sh.sw/2,-sh.sh/2, sh.sw,sh.sh);
    } else {
      ctx.fillStyle=sh.color;
      ctx.fillRect(-sh.size/2,-sh.size/2,sh.size,sh.size);
    }
    ctx.restore();
  }
  for(let i=bombs.length-1;i>=0;i--){
    const b=bombs[i]; b.timer--;
    const prog=(60-b.timer)/60;
    ctx.beginPath(); ctx.arc(b.x,b.y,b.radius*(0.3+prog*0.5),0,Math.PI*2);
    ctx.strokeStyle=`rgba(220,80,0,${0.6-prog*0.3})`; ctx.lineWidth=2; ctx.stroke();
    ctx.font='20px serif'; ctx.textAlign='center'; ctx.fillText('💣',b.x,b.y+7);
    if(b.timer<=0){
      ctx.beginPath(); ctx.arc(b.x,b.y,b.radius,0,Math.PI*2); ctx.fillStyle='rgba(255,140,0,0.35)'; ctx.fill();
      ctx.strokeStyle='#e65100'; ctx.lineWidth=3; ctx.stroke();
      floatTexts.push({x:b.x,y:b.y,text:'💥',color:'#e65100',life:28,big:true});
      spawnParticles(b.x,b.y,'#ff8a00',18);
      fighters.forEach(f=>{ if(f.team!==b.team&&!f.dead){ const dx=f.x-b.x,dy=f.y-b.y; if(Math.sqrt(dx*dx+dy*dy)<b.radius+f.size) f.takeDamage(b.dmg,{team:b.team,x:b.x,y:b.y}); } });
      _hitSummonsArea(b.team,b.x,b.y,b.radius,b.dmg,{team:b.team,x:b.x,y:b.y});   // 💣 nổ trúng mọi quân triệu hồi, không riêng lính German
      bombs.splice(i,1);
    }
  }
  const _lcWalls=fighters.filter(f=>f.type==='loooongcat' && !f.dead && f._lcTrail);   // 🐱 thân Loooong Cat chặn đạn
  for(let i=projectiles.length-1;i>=0;i--){
    if(sxTp) break;   // 💀 24 khung hình: đạn cũng đứng yên giữa không trung
    const p=projectiles[i];
    // (Evil Larry phản đạn giờ là tức thì trong doAbility — không còn orbit quay vòng)
    // Beluga homing: steer toward target every frame
    if(p.isBelugaMsg && p.target && !p.target.dead){
      const tdx=p.target.x-p.x, tdy=p.target.y-p.y, td=Math.sqrt(tdx*tdx+tdy*tdy)||1;
      const spd=Math.sqrt(p.vx*p.vx+p.vy*p.vy)||1;
      p.vx=tdx/td*spd; p.vy=tdy/td*spd;
    }
    // red imposter homing: steer mạnh về phía target
    if(p._homingTarget && !p._homingTarget.dead){
      const _htx=p._homingTarget.x-p.x, _hty=p._homingTarget.y-p.y, _htd=Math.sqrt(_htx*_htx+_hty*_hty)||1;
      const _spd=Math.sqrt(p.vx*p.vx+p.vy*p.vy)||11;
      p.vx=_htx/_htd*_spd; p.vy=_hty/_htd*_spd;
    }
    if(p.isMorse && p.target && !p.target.dead){ const _mx=p.target.x-p.x, _my=p.target.y-p.y, _md=Math.hypot(_mx,_my)||1, _ms=Math.hypot(p.vx,p.vy)||9, _nx=p.vx*0.88+_mx/_md*_ms*0.12, _ny=p.vy*0.88+_my/_md*_ms*0.12, _nl=Math.hypot(_nx,_ny)||1; p.vx=_nx/_nl*_ms; p.vy=_ny/_nl*_ms; }   // 📡 dấu Morse bám nhẹ mục tiêu
    // Doge text: bám nhẹ theo mục tiêu (tăng tỉ lệ trúng khi địch di chuyển/né, không snap cứng như homing tuyệt đối)
    if(p.isDogeText && p.target && !p.target.dead){
      const _dtx=p.target.x-p.x, _dty=p.target.y-p.y, _dtd=Math.sqrt(_dtx*_dtx+_dty*_dty)||1;
      const _dspd=Math.sqrt(p.vx*p.vx+p.vy*p.vy)||6;
      const _dturn=0.14; // trộn dần hướng cũ với hướng nhắm mới — bám theo chứ không rẽ gắt tức thì
      const _nvx=p.vx*(1-_dturn)+(_dtx/_dtd*_dspd)*_dturn;
      const _nvy=p.vy*(1-_dturn)+(_dty/_dtd*_dspd)*_dturn;
      const _nlen=Math.sqrt(_nvx*_nvx+_nvy*_nvy)||1;
      p.vx=_nvx/_nlen*_dspd; p.vy=_nvy/_nlen*_dspd;
    }
    p.x+=p.vx; p.y+=p.vy; p.life--;
    if(p.life<=0||p.x<-20||p.x>W+20||p.y<-20||p.y>H+20){ if(p.isSnBubble && p.life<=0) _snPop(p,false); projectiles.splice(i,1);continue;}   // 🫧 hết đường bay: vỡ lặng lẽ
    if(_lcWalls.length && _lcBlockShot(_lcWalls,p)){ projectiles.splice(i,1); continue; }
    if(p.isPopO){   // 😺👄 mồm bay: sát mép sàn thì teo lại; đã teo thì không còn gây dame
      p._t++;
      const _dE=Math.min(p.x,W-p.x,p.y,H-p.y);
      p._fade=Math.max(0,Math.min(1,(_dE-4)/60));
      if(p._fade<=0.01){ projectiles.splice(i,1); continue; }
      if(p._fade<0.35) continue;
    }
    let hit=false, _smRef=false;
    for(const f of fighters){
      if(f.team===p.team||f.dead) continue;
      const dx=f.x-p.x,dy=f.y-p.y;
      if(Math.sqrt(dx*dx+dy*dy)<f.size+p.size){
        // 🎯 Đạn XUYÊN (sniper) không bị xoá khi trúng, nên nếu không ghi nhớ "đã trúng ai" thì mỗi KHUNG HÌNH
        //    nó còn chồng lên mục tiêu là gây dame lại 1 lần (đo thực tế: 1 phát laser Mechanic Cat trúng 8 khung
        //    liên tiếp = 8 lần dame + 8 số nổi rơi rớt thành vệt dài phía sau địch đang chạy). Mỗi mục tiêu 1 lần.
        if(p.sniper){ if(!p._hitSet) p._hitSet=new Set(); if(p._hitSet.has(f)) continue; p._hitSet.add(f); }
        // ⚔️ SAMURAI CHEEMS: 30% gạt bật đạn — đạn quay ngược về người bắn, đổi sang phe Cheems
        if(f.type==='samuraicheems' && !f.dead && !p._smReflected && _smRoll(f)){ f._smParryOpen=!((f._smParryT||0)>0); if(f._smParryOpen) f._smParryT=Math.round(SM_PARRY_S*_egTps()); _smReflect(f,p); _smRef=true; break; }
        // 💃 mũi tên Damdam Didi Cat bay chậm, có thể có 2+ mũi cùng bay lúc combo đang tăng — phải tính dame
        // NGAY LÚC VA CHẠM (đọc _dddCombo mới nhất) chứ không lấy dame chốt sẵn lúc bắn ra, nếu không mũi bắn
        // sau nhưng trúng trước combo vẫn tính sai (dame thấp hơn thực tế).
        if(p.isDddArrow && p.owner && !p.owner.dead) p.dmg=10+10*(p.owner._dddCombo||0);
        // {team,x,y} thay null → bảng thống kê ghi nhận đúng dame từ đạn (Pop Cat, Huh Cat, Doge...)
        _lcProjHit=(f.type==='loooongcat');
        f.takeDamage(p.dmg,p._droolOwner||p.owner||{team:p.team,x:p.x,y:p.y},p.isHuh||false,false,'',p.hitFx||null,false,p.isTrueDmg||false);
        if(p.isCdv) _cdvSeedHit(p,f);   // 🌱 hạt của Crazy Dave Cat: vỡ + (băng) làm chậm
        _lcProjHit=false;
        // ⚠️ TỪNG BỊ CHẾT: cả khối này trước đây nằm CHUNG 1 DÒNG với dòng chú thích ngay trên, tức là nằm SAU dấu //
        //    → toàn bộ isNec1/isHuh/isPunch bị comment mất, không chạy dòng nào. Phải giữ mỗi lệnh ở dòng riêng.
        if(p.isNec1){
          _applyPoison(f,1,p._droolOwner||p.owner||{team:p.team,x:p.x,y:p.y});
          const _n1h=getLibVfxImg('nec 1');
          if(_n1h) playVFX(_n1h, f.x, f.y, 0, f.size*2.2, false, {durFrames:22});
        }
        if(p.isHuh){
          floatTexts.push({x:f.x,y:f.y-f.size-20,text:'HUH?!',color:'#ffffff',life:35,huge:true});
          _hitParticles(f.x,f.y,'#e91e63',4,false,true);
        }
        if(p.isPunch){
          fireBursts.push({x:f.x,y:f.y,angle:Math.atan2(p.vy,p.vx)+(Math.random()-0.5)*0.6,life:20,maxLife:20,size:f.size*2.0});
        }
        // 🎸 sóng âm guitar: chỉ dame nhẹ + nốt nhạc — ĐÃ BỎ đẩy lùi (theo yêu cầu)
        if(p.isSonicWave){ _spawnMusicNoteFx(f.x,f.y,f.size); _egHit(p,f.x,f.y,f.size); _egBurn(p,f); }
        if(p.isNote){ _spawnMusicNoteFx(f.x,f.y,f.size); }   // 🎹 Piano Cat: nốt nhạc trúng địch
        if(p.isDddArrow) _spawnMusicNoteFx(f.x,f.y,f.size);   // 💃 Damdam Didi Cat: arrow dance trúng địch
        if(p.isMorse && p.owner && !p.owner.dead){ _hitParticles(f.x,f.y,'#69f0ae',4,false,true); }
        if(p.isBelugaMsg){ p.target=null; if(p.msgColor==='#ff1744'){ const _a=Math.atan2(p.vy,p.vx); f.vx=Math.cos(_a)*14; f.vy=Math.sin(_a)*14; f._slammed=true; addShake(8,12); _hitParticles(f.x,f.y,'#ff1744',14,false,true); floatTexts.push({x:f.x,y:f.y-f.size-34,text:'@everyone',color:'#ff5252',life:45,big:true}); } else _hitParticles(f.x,f.y,'#90caf9',6,false,true); }   // 💬 tin nhắn xuyên tiếp · toxic: nổ đẩy lùi   // 📡 (tốc gõ giờ tăng lúc GÕ mỗi ký tự, không phải lúc trúng)
      if(p._droolSub==='poison'){ _applyPoison(f,1,p._droolOwner||p.owner||{team:p.team,x:p.x,y:p.y}); }
      else if(p._droolSub==='fire'){ f.burn=180; f.burnTickCD=0; f._burnSrc=p._droolOwner||p.owner||{team:p.team,x:p.x,y:p.y}; }
      if(p.isGojoRed){ const _grAng=Math.atan2(p.vy,p.vx); f.vx=Math.cos(_grAng)*26; f.vy=Math.sin(_grAng)*20; f._slammed=true; _hitParticles(f.x,f.y,'#e53935',8,false,true); }
      if(p.isPgWave){ f._pakistanSlowTimer=60; addShake(8,12); airCracks.push({x:f.x,y:f.y,angle:Math.atan2(p.vy,p.vx),life:26,maxLife:26,size:f.size*3.2,seed:Array.from({length:32},()=>Math.random())}); _hitParticles(f.x,f.y,'#01411c',10); }
      if(p.isKmWave){ const _kwAng=Math.atan2(p.vy,p.vx); f.vx=Math.cos(_kwAng)*18; f.vy=Math.sin(_kwAng)*18; f._slammed=true; addShake(5,8); _hitParticles(f.x,f.y,'#f8bbd0',8,false,true); }
      if(p.isRbWave){ const _rwAng=Math.atan2(p.vy,p.vx); f.vx=Math.cos(_rwAng)*12; f.vy=Math.sin(_rwAng)*12; f._slammed=true; addShake(3,5); _hitParticles(f.x,f.y,'#8e24aa',6,false,true); }
      if(p.isDogeText && p.owner && !p.owner.dead && !p.owner.dogeBuffed){
        p.owner._dogeHitCount=(p.owner._dogeHitCount||0)+1;
        if(p.owner._dogeHitCount>=5){ p.owner._dogeHitCount=0; p.owner._dogeTransform(); }
      }
      // 💃 DAMDAM DIDI CAT: mũi tên trúng → 10% choáng + combo Xn (dame mũi tên kế tiếp +10, xem doAbility())
      if(p.isDddArrow){
        if(Math.random()<0.10 && f.stun<=0){ f.stun=90; playSound('stun'); }
        if(p.owner && !p.owner.dead){
          p.owner._dddCombo=(p.owner._dddCombo||0)+1;
          // 💃 combo hiện TRÊN ĐẦU DAM DAM (người bắn), không phải trên đầu địch vừa trúng tên
          dddComboFx.push({owner:p.owner,x:p.owner.x,y:p.owner.y-p.owner.size-34,n:p.owner._dddCombo,life:38,maxLife:38});
        }
      }
      if(!p.sniper){hit=true;break;} } }
    if(_smRef) continue;   // ⚔️ đạn vừa bị gạt bật: bay tiếp về phía người bắn
    if(hit){ if(p.isPopO) _popMouthHit(p); if(p.isSnBubble) _snPop(p,true); projectiles.splice(i,1);continue;}
    // check đơn vị triệu hồi (lính Commander/German, clone Naruto, bản thể Drooling) — coi như char thường, dùng chung .takeDamage()
    if(!hit){
      outerSummonHit: for(const _arr of _hpSummonArrays()){
        for(const s of _arr){
          if(s.team===p.team||s.dead||s.hp<=0) continue;
          const dx=s.x-p.x,dy=s.y-p.y;
          if(Math.sqrt(dx*dx+dy*dy)<s.size+p.size){
            if(p.sniper){ if(!p._hitSet) p._hitSet=new Set(); if(p._hitSet.has(s)) continue; p._hitSet.add(s); }
            if(p.isDddArrow && p.owner && !p.owner.dead) p.dmg=10+10*(p.owner._dddCombo||0);
            s.takeDamage(p.dmg, p._droolOwner||p.owner||{team:p.team,x:p.x,y:p.y}, false, false, '', p.hitFx||null);
            if(p.isCdv) _cdvSeedHit(p,s);
            // 🎯 hiệu ứng bất lợi (độc/băng/lửa của Drooling Cat) — coi như char thường, đơn vị triệu hồi cũng phải dính
            if(p._droolSub==='poison'){ s.burn=Math.max(s.burn||0,180); }
            else if(p._droolSub==='ice'){ s._droolSlowTimer=180; }
            else if(p._droolSub==='fire'){ s.burn=Math.max(s.burn||0,180); }
            if(p.isGojoRed){ const _grAng=Math.atan2(p.vy,p.vx); s.vx=Math.cos(_grAng)*22; s.vy=Math.sin(_grAng)*16; }
            if(p.isKmWave){ const _kwAng=Math.atan2(p.vy,p.vx); s.vx=Math.cos(_kwAng)*15; s.vy=Math.sin(_kwAng)*15; }
            if(p.isSonicWave || p.isNote){ _spawnMusicNoteFx(s.x,s.y,s.size); } if(p.isSonicWave){ _egHit(p,s.x,s.y,s.size||20); _egBurn(p,s); }   // 🎸🎹 Guitar/Piano trúng quân triệu hồi
            if(p.isBelugaMsg) p.target=null;   // 💬 xuyên tiếp
            if(p.isDddArrow){
              _spawnMusicNoteFx(s.x,s.y,s.size);   // 💃 arrow dance trúng quân triệu hồi
              if(Math.random()<0.10 && s.stun<=0){ s.stun=90; playSound('stun'); }
              if(p.owner && !p.owner.dead){
                p.owner._dddCombo=(p.owner._dddCombo||0)+1;
                dddComboFx.push({owner:p.owner,x:p.owner.x,y:p.owner.y-p.owner.size-34,n:p.owner._dddCombo,life:38,maxLife:38});
              }
            }
            if(!p.sniper){ if(p.isPopO) _popMouthHit(p); if(p.isSnBubble) _snPop(p,true); projectiles.splice(i,1); hit=true;}
            break outerSummonHit;
          }
        }
      }
    }
    if(hit) continue;

    if(p.isCdv){ _cdvDrawSeed(p);   // 🌱 hạt đậu bắp / băng / sen
    } else if(p.isSonicWave){ _egDrawWave(p);   // 🎸⚡ dải dây đàn neon rung + tia điện
    } else if(p.isNote){        // 🎹 nốt nhạc của Piano Cat — màu theo cao độ
      const bob=Math.sin(Date.now()/120 + (p.noteBob||0))*3;
      p.noteRot=(p.noteRot||0)+(p.noteSpin||0);
      ctx.save();
      ctx.translate(p.x, p.y+bob);
      ctx.rotate(p.noteRot);
      ctx.font='bold '+(p.size+10)+'px "Segoe UI Symbol",serif';
      ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.shadowColor=p.noteColor; ctx.shadowBlur=14;
      ctx.strokeStyle='rgba(0,0,0,0.5)'; ctx.lineWidth=3; ctx.strokeText(p.noteSym||'♪',0,0);
      ctx.fillStyle=p.noteColor; ctx.fillText(p.noteSym||'♪',0,0);
      ctx.shadowBlur=0;
      ctx.restore();
    } else if(p.isChadIcon){
      const t=p.life/22;
      const spin=(1-t)*Math.PI*3;
      ctx.save();
      ctx.globalAlpha=t;
      ctx.translate(p.x,p.y);
      ctx.rotate(spin);
      ctx.font=`${Math.round(p.size*(0.5+t*0.7))}px serif`;
      ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.fillText('🗿',0,0);
      ctx.restore();
    } else if(p.isDogeText){
      ctx.save();
      const wobble=1+Math.sin(Date.now()/80)*0.06;
      ctx.translate(p.x,p.y); ctx.scale(wobble,1/wobble);
      ctx.font='bold 18px "Press Start 2P",Impact,sans-serif';
      ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.strokeStyle='#8b4513'; ctx.lineWidth=4;
      ctx.shadowColor='#f4a460'; ctx.shadowBlur=8;
      ctx.strokeText(p.dogeWord,0,0);
      ctx.fillStyle='#ffe066';
      ctx.fillText(p.dogeWord,0,0);
      ctx.shadowBlur=0; ctx.restore();
    } else if(p.isPgWave){
      // Pakistan Guy: chữ "I'm disappointed" cưỡi theo sóng bay về phía địch — gần tới nơi thì chữ biến mất,
      // thay bằng sóng âm HỘI TỤ (co lại) ngay tại địch, xong mới gây dame (xem chỗ va chạm)
      ctx.save();
      const _pgTarget = (p._homingTarget && !p._homingTarget.dead) ? p._homingTarget : null;
      const _pgDist = _pgTarget ? Math.hypot(_pgTarget.x-p.x,_pgTarget.y-p.y) : 999;
      const _pgNear = Math.max(0, Math.min(1, 1-_pgDist/70)); // 0 = còn xa, 1 = sát địch
      const _cx = (_pgNear>0 && _pgTarget) ? _pgTarget.x : p.x;
      const _cy = (_pgNear>0 && _pgTarget) ? _pgTarget.y : p.y;
      ctx.translate(_cx,_cy);
      if(_pgNear<0.15){
        // còn xa địch: chữ + vài vòng cung nhỏ cưỡi theo sóng bay
        const _pgA=Math.atan2(p.vy,p.vx);
        ctx.save(); ctx.rotate(_pgA);
        const _pgT=Date.now()/1000;
        for(let ring=0;ring<3;ring++){
          const _rp=((_pgT*2.2+ring*0.33)%1);
          ctx.globalAlpha=(1-_rp)*0.55;
          ctx.strokeStyle='#e8f5e9'; ctx.lineWidth=2.2;
          ctx.beginPath(); ctx.arc(0,0,10+_rp*26,-0.7,0.7); ctx.stroke();
        }
        ctx.restore();
        ctx.globalAlpha=Math.max(0,1-_pgNear/0.15); // mờ dần khi bắt đầu tới gần
        ctx.font='bold 8px "Press Start 2P",monospace';
        ctx.fillStyle='#ffffff'; ctx.textAlign='center'; ctx.textBaseline='middle';
        ctx.strokeStyle='#01411c'; ctx.lineWidth=3;
        ctx.shadowColor='#01411c'; ctx.shadowBlur=6;
        ctx.strokeText("I'M DISAPPOINTED",0,0);
        ctx.fillText("I'M DISAPPOINTED",0,0);
        ctx.shadowBlur=0;
      } else {
        // sát địch: chữ đã biến mất — sóng âm hội tụ (bán kính co dần lại) ngay tại địch, dồn năng lượng trước khi trúng
        const _pgT2=Date.now()/1000;
        for(let ring=0;ring<3;ring++){
          const _rp=((_pgT2*3+ring*0.33)%1);
          ctx.globalAlpha=_rp*0.7*_pgNear;
          ctx.strokeStyle='#e8f5e9'; ctx.lineWidth=2.5;
          ctx.beginPath(); ctx.arc(0,0,4+(1-_rp)*30,0,Math.PI*2); ctx.stroke();
        }
      }
      ctx.restore();
    } else if(p.isKmWave){
      // Kermit: sóng âm — vòng cung đồng tâm lan ra theo hướng bay, giống icon tín hiệu
      ctx.save();
      ctx.translate(p.x,p.y);
      ctx.rotate(Math.atan2(p.vy,p.vx));
      const _kwT=Date.now()/1000;
      for(let ring=0;ring<4;ring++){
        const _rp=((_kwT*2.6+ring*0.25)%1);
        ctx.globalAlpha=(1-_rp)*0.75;
        ctx.strokeStyle='#f06292'; ctx.lineWidth=5;
        ctx.shadowColor='#f06292'; ctx.shadowBlur=10;
        ctx.beginPath(); ctx.arc(-12-_rp*16,0,12+_rp*48,-0.75,0.75); ctx.stroke();
      }
      ctx.shadowBlur=0;
      ctx.restore();
    } else if(p.isHuh){
      ctx.save();
      for(let tr=1;tr<=3;tr++){
        const tx=p.x-p.vx*tr*2.5, ty=p.y-p.vy*tr*2.5;
        ctx.globalAlpha=0.25/tr;
        ctx.font=`bold ${36-tr*4}px Impact,Arial Black,sans-serif`;
        ctx.fillStyle='#e91e63'; ctx.textAlign='center'; ctx.textBaseline='middle';
        ctx.fillText('HUH',tx,ty);
      }
      ctx.globalAlpha=1;
      // main HUH — wobble scale
      const wobble=1+Math.sin(Date.now()/60)*0.08;
      ctx.font='bold 36px Impact,Arial Black,sans-serif';
      ctx.fillStyle='#ffffff'; ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.strokeStyle='#e91e63'; ctx.lineWidth=4;
      ctx.shadowColor='#e91e63'; ctx.shadowBlur=12;
      ctx.translate(p.x,p.y); ctx.scale(wobble,1/wobble);
      ctx.strokeText('HUH',0,0);
      ctx.fillText('HUH',0,0);
      ctx.shadowBlur=0; ctx.restore();
    } else if(p.isPunch){
      ctx.save();
      const fistSize=p.size*2.4*1.5*0.7;
      ctx.font=`${Math.round(fistSize)}px serif`;
      ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.translate(p.x,p.y);
      ctx.rotate(Math.atan2(p.vy,p.vx));
      ctx.filter=p.isRage?'hue-rotate(60deg) brightness(1.4)':'hue-rotate(120deg) brightness(1.2)';
      // comic outline — vẽ emoji offset 8 hướng màu đen làm viền
      const outlineSize=Math.round(fistSize*0.04);
      ctx.globalAlpha=1;
      for(const [ox,oy] of [[-outlineSize,0],[outlineSize,0],[0,-outlineSize],[0,outlineSize],
                             [-outlineSize,-outlineSize],[outlineSize,-outlineSize],
                             [-outlineSize,outlineSize],[outlineSize,outlineSize]]){
        ctx.globalAlpha=0.9;
        ctx.filter='brightness(0)'; // đen hoàn toàn
        ctx.fillText('👊',ox,oy);
      }
      // emoji thật
      ctx.filter=p.isRage?'hue-rotate(60deg) brightness(1.4)':'hue-rotate(120deg) brightness(1.2)';
      ctx.globalAlpha=1;
      ctx.fillText('👊',0,0);
      // rage trail
      if(p.isRage){
        ctx.filter='hue-rotate(60deg) brightness(1.4)';
        for(let tr=1;tr<=2;tr++){
          ctx.globalAlpha=0.3/tr;
          ctx.fillText('👊',-p.vx*tr*2,-p.vy*tr*2);
        }
      }
      ctx.filter='none'; ctx.globalAlpha=1; ctx.restore();
    } else if(p.isPopO){
      _popMouthDraw(p);
    } else if(p.isKunai){ _njDrawKunai(p);
    } else if(p.isCvSnap){ _cvDrawSnap(p);   // ⚔️ đạn hệ riêng bị Catvader bắt: vẽ lại đúng hình đã chụp
    } else if(p.isMorse && p.sym==='W'){   // 📡 chữ/từ vừa gõ xong bay vào địch (30 dame)
      ctx.save(); ctx.translate(p.x,p.y); ctx.font='900 18px "Courier New",monospace'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.shadowColor='#69f0ae'; ctx.shadowBlur=14; ctx.lineWidth=4; ctx.strokeStyle='#0b2a18'; ctx.strokeText(p.word,0,0); ctx.fillStyle='#e8fff0'; ctx.fillText(p.word,0,0); ctx.restore();
    } else if(p.isMorse){   // 📡 dấu chấm / dấu gạch Morse phát sáng, gạch xoay theo hướng bay
      ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(Math.atan2(p.vy,p.vx)); ctx.shadowColor='#69f0ae'; ctx.shadowBlur=12; ctx.fillStyle='#e8fff0';
      if(p.sym==='.'){ ctx.beginPath(); ctx.arc(0,0,6,0,Math.PI*2); ctx.fill(); }
      else { ctx.beginPath(); ctx.roundRect(-13,-4.5,26,9,4.5); ctx.fill(); }
      ctx.globalAlpha=0.35; ctx.fillStyle='#69f0ae'; ctx.beginPath(); ctx.roundRect(-34,-3,24,6,3); ctx.fill(); ctx.restore();   // vệt đuôi
    } else if(p.isBelugaMsg){
      // bong bóng chat bay tới địch
      ctx.save();
      const isToxic = p.msgColor==='#ff1744';
      const fontSize = isToxic ? 17 : p.msgText.length>30 ? 13 : p.msgText.length>15 ? 15 : 17;
      ctx.font = `bold ${fontSize}px Arial,sans-serif`;
      const tw = Math.max(60, ctx.measureText(p.msgText).width);
      const pad = 10, av = fontSize+8, bh = fontSize + pad*2 + 8, bw = tw + pad*2 + av + 6;
      const alpha = Math.min(1, p.life/12);
      ctx.globalAlpha = alpha;
      if(p.trail){ p.trail.push(p.x,p.y); if(p.trail.length>16) p.trail.splice(0,2);
        if(isToxic){ ctx.save(); ctx.lineCap='round'; for(let j=2;j<p.trail.length;j+=2){ const k=j/p.trail.length; ctx.strokeStyle=`rgba(255,23,68,${0.5*k})`; ctx.lineWidth=bh*0.7*k; ctx.beginPath(); ctx.moveTo(p.trail[j-2],p.trail[j-1]); ctx.lineTo(p.trail[j],p.trail[j+1]); ctx.stroke(); } ctx.restore(); } }   // 🔴 vệt đỏ sau tin toxic
      // shadow glow for toxic
      if(isToxic){ ctx.shadowColor='#ff1744'; ctx.shadowBlur=16; }
      // bong bóng
      ctx.fillStyle = isToxic ? '#c62828' : '#ffffff';
      ctx.strokeStyle = isToxic ? '#ff5252' : '#90caf9';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(p.x - bw/2, p.y - bh/2, bw, bh, 10);
      ctx.fill(); ctx.stroke();
      // đuôi bong bóng nhỏ
      ctx.shadowBlur=0;
      ctx.beginPath();
      ctx.moveTo(p.x-8, p.y+bh/2);
      ctx.lineTo(p.x+2, p.y+bh/2+10);
      ctx.lineTo(p.x+12, p.y+bh/2);
      ctx.fill();
      // text
      { const ax=p.x-bw/2+pad+av/2-2, ay=p.y, im=p.owner&&avatarImgs[p.owner.slotIdx];   // 🐳 avatar tròn + tên kiểu Discord
        ctx.save(); ctx.beginPath(); ctx.arc(ax,ay,av/2,0,Math.PI*2); ctx.fillStyle='#5865f2'; ctx.fill(); ctx.clip(); if(im&&im.complete&&im.naturalWidth){ const c=im._crop||{sx:0,sy:0,sw:im.naturalWidth,sh:im.naturalHeight}; ctx.drawImage(im,c.sx,c.sy,c.sw,c.sh,ax-av/2,ay-av/2,av,av); } ctx.restore(); }
      const tx=p.x-bw/2+pad+av+4;
      ctx.textAlign='left'; ctx.textBaseline='middle';
      ctx.font='bold 9px Arial,sans-serif'; ctx.fillStyle=isToxic?'#ffcdd2':'#5865f2'; ctx.fillText('Beluga',tx,p.y-fontSize*0.55);
      ctx.font = `bold ${fontSize}px Arial,sans-serif`; ctx.fillStyle = p.msgColor==='#ff1744' ? '#ffffff' : '#222';
      ctx.fillText(p.msgText, tx, p.y+5);
      ctx.globalAlpha=1; ctx.restore();
    } else if(p.isSnBubble){ _snBubbleDraw(p);
    } else if(p.isZzz){
      // Snooze Cat Zzz projectile
      ctx.save();
      const zt=p.life/120;
      const zSize=12+Math.sin(Date.now()/100)*2;
      ctx.globalAlpha=1;
      ctx.font=`bold ${zSize}px "Press Start 2P",monospace`;
      ctx.translate(p.x,p.y); ctx.rotate(Math.sin(Date.now()/200)*0.2);
      ctx.textAlign='center'; ctx.textBaseline='middle';
      // outline đen để chữ nổi trên mọi nền
      ctx.strokeStyle='#000'; ctx.lineWidth=4; ctx.lineJoin='round';
      ctx.strokeText(p.zzzText||'Z',0,0);
      // fill trắng xanh sáng + glow
      ctx.fillStyle='#e3f2fd';
      ctx.shadowColor='#42a5f5'; ctx.shadowBlur=14;
      ctx.fillText(p.zzzText||'Z',0,0);
      ctx.shadowBlur=0; ctx.restore();
    } else if(p.isDddArrow){
      // 💃 mũi tên vũ đạo Damdam Didi Cat — sprite mũi tên dày, bóng gloss + viền glow cyan (đúng ảnh mẫu user
      // gửi), tự vẽ 1 lần rồi cache, xem _dddArrowSprite(). Xoay theo _dddDirAng đã snap 1 trong 8 hướng ở doAbility().
      const _dddIdx=(Math.round((p._dddDirAng||0)/(Math.PI/4))+8)%8;
      const _dddSpr=_dddArrowSprite(_dddIdx);
      ctx.save();
      ctx.translate(p.x,p.y);
      ctx.rotate(p._dddDirAng||0);
      ctx.globalAlpha=Math.min(1,p.life/12);
      const _dw=p.size*2.6;
      ctx.drawImage(_dddSpr, -_dw/2, -_dw/2, _dw, _dw);
      ctx.restore();
    } else if(p.isPellet){
      // 🔫 Sylvester shotgun: tia đạn ghém — vệt sáng kéo dài theo hướng bay + hạt đạn nhỏ đầu tia
      ctx.save();
      ctx.globalAlpha=Math.min(1,p.life/10);
      ctx.strokeStyle='#ffe082'; ctx.lineWidth=2; ctx.lineCap='round';
      ctx.shadowColor='#ffca28'; ctx.shadowBlur=6;
      ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(p.x-p.vx*2.4,p.y-p.vy*2.4); ctx.stroke();
      ctx.shadowBlur=0;
      ctx.globalAlpha=1;
      ctx.beginPath(); ctx.arc(p.x,p.y,p.size*0.55,0,Math.PI*2);
      ctx.fillStyle='#212121'; ctx.fill();
      ctx.restore();
    } else if(p.isKnife){
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.font = '18px serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('🔪', 0, 0);
      ctx.restore();
    } else if(p.isShuriken){
      // 🗡️ kunai xoay tít khi bay, có vệt mờ phía sau
      p.spinT = (p.spinT || 0) + 0.55;
      ctx.save();
      ctx.globalAlpha=0.25;
      ctx.translate(p.x-p.vx*1.6, p.y-p.vy*1.6);
      ctx.rotate(p.spinT-0.4);
      ctx.drawImage(_emojiSprite('🗡️',200), -8,-8,16,16);
      ctx.restore();
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.spinT);
      ctx.drawImage(_emojiSprite('🗡️',200), -9,-9,18,18);
      ctx.restore();
    } else if(p.isSadTear){
      // Sad Cat tear
      ctx.save();
      const tAlpha=Math.min(1,p.life/20);
      ctx.globalAlpha=tAlpha;
      ctx.font='18px serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.shadowColor='#546e7a'; ctx.shadowBlur=6;
      ctx.fillText('😢',p.x,p.y);
      ctx.shadowBlur=0; ctx.restore();
    } else if(p.isYwIcon){
      // Yelling Women: icon chửi thề bay ra — dùng sprite emoji dựng sẵn (không fillText/shadowBlur sống mỗi frame) để tránh mờ/vỡ nét
      ctx.save();
      ctx.translate(p.x,p.y);
      ctx.rotate(Math.atan2(p.vy,p.vx));
      const _ywIconSpr=_emojiSprite(p.icon||'💢', 96);
      const _ywIconD=p.size*2.4;
      ctx.drawImage(_ywIconSpr, -_ywIconD/2, -_ywIconD/2, _ywIconD, _ywIconD);
      ctx.restore();
    } else if(p.isYwCat){
      // Yelling Women: ném mèo + đĩa salad — bay xoay tròn, homing, không né được
      ctx.save();
      ctx.translate(p.x,p.y);
      ctx.rotate((Date.now()/120)%(Math.PI*2));
      const _ywCatImgRaw = skill1AvatarImgs[p.ownerSlot];
      const _ywCatImg = (_ywCatImgRaw && _ywCatImgRaw.complete && _ywCatImgRaw.naturalWidth) ? _ywCatImgRaw : YELLINGWOMEN_ATTACK_IMG;
      if(_ywCatImg && _ywCatImg.complete && _ywCatImg.naturalWidth){
        const _yd=p.size*3.6, _yasp=_ywCatImg.naturalWidth/_ywCatImg.naturalHeight;
        const _ydw=_yasp>=1?_yd:_yd*_yasp, _ydh=_yasp>=1?_yd/_yasp:_yd;
        ctx.drawImage(_ywCatImg, -_ydw/2,-_ydh/2,_ydw,_ydh);
      } else {
        ctx.font=`${Math.round(p.size*1.8)}px serif`; ctx.textAlign='center'; ctx.textBaseline='middle';
        ctx.fillText('🐱',0,0);
      }
      ctx.restore();
    } else if(p.isMwLava){
      // Maxwell - The Cat: xô dung nham ném ra — xoay tròn theo đường bay, dùng ảnh cái xô thật thay vì chấm tròn cam
      ctx.save();
      ctx.translate(p.x,p.y);
      ctx.rotate(Date.now()/90);
      if(MAXWELL_LAVA_BUCKET_IMG.complete && MAXWELL_LAVA_BUCKET_IMG.naturalWidth){
        const _lbd=p.size*2.6, _lbAsp=MAXWELL_LAVA_BUCKET_IMG.naturalWidth/MAXWELL_LAVA_BUCKET_IMG.naturalHeight;
        const _lbdw=_lbAsp>=1?_lbd:_lbd*_lbAsp, _lbdh=_lbAsp>=1?_lbd/_lbAsp:_lbd;
        ctx.drawImage(MAXWELL_LAVA_BUCKET_IMG, -_lbdw/2,-_lbdh/2,_lbdw,_lbdh);
      } else {
        ctx.fillStyle=p.color||'#ff7043'; ctx.beginPath(); ctx.arc(0,0,p.size,0,Math.PI*2); ctx.fill();
      }
      ctx.restore();
    } else if(p.isMwArrow){
      // Maxwell - The Cat: mũi tên cung bắn ra — thân gỗ nâu + đầu kim loại + lông đuôi đỏ, xoay theo hướng bay + vệt mờ phía sau
      ctx.save();
      ctx.translate(p.x,p.y);
      ctx.rotate(Math.atan2(p.vy,p.vx));
      const _al=p.size*3.6;
      ctx.strokeStyle='rgba(255,255,255,0.25)'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.moveTo(-_al*0.5,0); ctx.lineTo(-_al*1.3,0); ctx.stroke();
      ctx.strokeStyle='#8d6e63'; ctx.lineWidth=p.size*0.4; ctx.lineCap='round';
      ctx.beginPath(); ctx.moveTo(-_al*0.5,0); ctx.lineTo(_al*0.32,0); ctx.stroke();
      ctx.fillStyle='#cfd8dc'; ctx.strokeStyle='#78909c'; ctx.lineWidth=1;
      ctx.beginPath();
      ctx.moveTo(_al*0.5,0);
      ctx.lineTo(_al*0.24,-p.size*0.38);
      ctx.lineTo(_al*0.3,0);
      ctx.lineTo(_al*0.24,p.size*0.38);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle='#e53935';
      ctx.beginPath(); ctx.moveTo(-_al*0.5,0); ctx.lineTo(-_al*0.68,-p.size*0.32); ctx.lineTo(-_al*0.38,-p.size*0.06); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-_al*0.5,0); ctx.lineTo(-_al*0.68,p.size*0.32); ctx.lineTo(-_al*0.38,p.size*0.06); ctx.closePath(); ctx.fill();
      ctx.restore();
    } else if(p.isMcRail){
      // Mechanic Cat — ụ railgun: viên đạn dài sáng bạc, vệt sáng cyan kéo dài phía sau (xuyên địch)
      ctx.save();
      ctx.translate(p.x,p.y);
      ctx.rotate(Math.atan2(p.vy,p.vx));
      ctx.strokeStyle='rgba(120,220,255,0.55)'; ctx.lineWidth=p.size*0.7; ctx.lineCap='round';
      ctx.beginPath(); ctx.moveTo(-p.size*4.2,0); ctx.lineTo(-p.size*0.6,0); ctx.stroke();
      ctx.fillStyle='#eceff1'; ctx.strokeStyle='#78909c'; ctx.lineWidth=1;
      ctx.beginPath(); ctx.moveTo(p.size*1.4,0); ctx.lineTo(-p.size*0.6,-p.size*0.42); ctx.lineTo(-p.size*0.6,p.size*0.42); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    } else if(p.isMcBullet){
      // Mechanic Cat — ụ súng máy: đạn tracer nhỏ, vệt vàng ngắn
      ctx.save();
      ctx.translate(p.x,p.y);
      ctx.rotate(Math.atan2(p.vy,p.vx));
      ctx.strokeStyle='#fff59d'; ctx.lineWidth=p.size*0.55; ctx.lineCap='round';
      ctx.beginPath(); ctx.moveTo(-p.size*2.4,0); ctx.lineTo(p.size*0.6,0); ctx.stroke();
      ctx.restore();
    } else if(p.isMcMissile){
      // Mechanic Cat — ụ tên lửa: thân rocket bạc thon dài + mũi đỏ nhọn + vây đuôi + ngọn lửa phụt nhiều lớp
      ctx.save();
      ctx.translate(p.x,p.y);
      ctx.rotate(Math.atan2(p.vy,p.vx));
      const _flick=0.75+Math.random()*0.45;
      // ngọn lửa phụt: 3 lớp lồng nhau (cam ngoài → vàng giữa → trắng lõi), cộng sáng cho rực
      ctx.save(); ctx.globalCompositeOperation='lighter';
      const _flameLayers=[
        {len:2.9, wid:0.62, color:`rgba(255,87,34,${0.5*_flick})`},
        {len:2.15,wid:0.42, color:`rgba(255,179,0,${0.65*_flick})`},
        {len:1.5, wid:0.24, color:`rgba(255,249,196,${0.8*_flick})`},
      ];
      for(const fl of _flameLayers){
        ctx.fillStyle=fl.color;
        ctx.beginPath();
        ctx.moveTo(-p.size*1.15,0);
        ctx.lineTo(-p.size*(1.15+fl.len),-p.size*fl.wid);
        ctx.lineTo(-p.size*(0.85+fl.len*0.72),0);
        ctx.lineTo(-p.size*(1.15+fl.len),p.size*fl.wid);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
      // vây đuôi (đỏ, vát chéo)
      ctx.fillStyle='#c62828';
      ctx.beginPath(); ctx.moveTo(-p.size*1.0,-p.size*0.5); ctx.lineTo(-p.size*0.25,-p.size*0.95); ctx.lineTo(-p.size*0.25,-p.size*0.28); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-p.size*1.0,p.size*0.5); ctx.lineTo(-p.size*0.25,p.size*0.95); ctx.lineTo(-p.size*0.25,p.size*0.28); ctx.closePath(); ctx.fill();
      // thân rocket: gradient bạc cho cảm giác hình trụ 3D
      const _bodyGrad=ctx.createLinearGradient(0,-p.size*0.5,0,p.size*0.5);
      _bodyGrad.addColorStop(0,'#eceff1'); _bodyGrad.addColorStop(0.5,'#90a4ae'); _bodyGrad.addColorStop(1,'#546e7a');
      ctx.fillStyle=_bodyGrad; ctx.strokeStyle='#37474f'; ctx.lineWidth=0.8;
      ctx.beginPath(); ctx.roundRect(-p.size*1.05,-p.size*0.42,p.size*1.35,p.size*0.84,p.size*0.4); ctx.fill(); ctx.stroke();
      // dải sọc đỏ + mũi nhọn màu đỏ ở đầu
      ctx.fillStyle='#e53935';
      ctx.beginPath(); ctx.rect(-p.size*0.05,-p.size*0.42,p.size*0.22,p.size*0.84); ctx.fill();
      ctx.beginPath(); ctx.moveTo(p.size*1.55,0); ctx.lineTo(p.size*0.3,-p.size*0.42); ctx.lineTo(p.size*0.3,p.size*0.42); ctx.closePath(); ctx.fill(); ctx.stroke();
      // ánh sáng dọc thân (highlight trên) cho nổi khối
      ctx.fillStyle='rgba(255,255,255,0.55)';
      ctx.beginPath(); ctx.ellipse(-p.size*0.1,-p.size*0.2,p.size*0.65,p.size*0.09,0,0,Math.PI*2); ctx.fill();
      ctx.restore();
    } else if(p.isMcLaser){
      // Mechanic Cat — ụ laser: tia năng lượng XANH LÁ sáng, lõi xanh lá nhạt, xuyên toàn bộ địch trên đường bay
      ctx.save();
      ctx.translate(p.x,p.y);
      ctx.rotate(Math.atan2(p.vy,p.vx));
      ctx.strokeStyle='rgba(0,230,118,0.5)'; ctx.lineWidth=p.size*1.6; ctx.lineCap='round';
      ctx.beginPath(); ctx.moveTo(-p.size*3.4,0); ctx.lineTo(p.size*1.4,0); ctx.stroke();
      ctx.strokeStyle='#b9f6ca'; ctx.lineWidth=p.size*0.6; ctx.lineCap='round';
      ctx.beginPath(); ctx.moveTo(-p.size*3.4,0); ctx.lineTo(p.size*1.4,0); ctx.stroke();
      ctx.restore();
    } else if(p.vfxImg){
      // 🎯 đạn dùng sprite VFX từ kho (Drooling Cat: profire/proice/propoison/pronormal) — xoay theo hướng bay
      const _vi=p.vfxImg;
      const _vcols=_vi._cols||1, _vrows=_vi._rows||1, _vframes=_vi._frames||(_vcols*_vrows);
      const _vfw=_vi.naturalWidth/_vcols, _vfh=_vi.naturalHeight/_vrows;
      const _vfr=Math.floor(Date.now()/22)%_vframes; // tăng tốc animation của đạn, đỡ bị nhìn như đứng yên
      const _vsx=(_vfr%_vcols)*_vfw, _vsy=Math.floor(_vfr/_vcols)*_vfh;
      const _vd=p.size*2.6;
      ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(Math.atan2(p.vy,p.vx)+(_vi._flip!==false?Math.PI:0)); // hướng lật theo cấu hình VFX trong kho (mặc định lật 180°)
      if(_vi._additive) ctx.globalCompositeOperation='lighter';
      ctx.drawImage(_vi, _vsx,_vsy,_vfw,_vfh, -_vd/2,-_vd/2, _vd,_vd);
      ctx.restore();
    } else {
      // sniper: wide beam trail
      if(p.sniper){
        ctx.save();
        ctx.strokeStyle='rgba(255,255,255,0.3)';
        ctx.lineWidth=p.size*2;
        ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(p.x-p.vx*8,p.y-p.vy*8); ctx.stroke();
        ctx.restore();
      }
      ctx.beginPath(); ctx.arc(p.x,p.y,p.size,0,Math.PI*2);
      ctx.fillStyle=p.color; ctx.shadowColor=p.color; ctx.shadowBlur=p.sniper?20:6; ctx.fill(); ctx.shadowBlur=0;
      ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(p.x-p.vx*3,p.y-p.vy*3);
      ctx.strokeStyle=p.color+'66'; ctx.lineWidth=p.size*0.8; ctx.stroke();
    }
  }
  _scDrawFires();  // 🛵🔥 vệt lửa drift — nằm dưới chân meme
  _holyDrawFires(); // 👼 vùng lửa trắng — nằm dưới chân meme
  _ldDrawSplats();  // 🩸 vũng máu cưa — dưới chân meme
  _duoDrawUnder(); // 🔴🧊 sàn đỏ dạng tối thượng + khối Streak Freeze — DƯỚI meme
  _kfDrawUnder(); // 🥋 vệt lao người + khí vàng dưới chân lúc gồng
  _azDrawUnder(); // 🍳 chảo / đĩa của Azel — DƯỚI chân meme
  _dlDrawPool();  // 💧 vũng nước dãi + vây cá mập (Drooling Cat) — nằm DƯỚI chân meme
  _wcRainUnder(); // 🌧️ sàn ướt + gợn mưa + quầng sét (Wet Cat) — nằm DƯỚI chân meme
  _swDrawFloor(); // 🕸️ mạng nhện Spider Cat (mặt sàn, dưới meme)
  _spkDraw();     // 👏 chông bọc 4 tường (có Clapping Cat trong trận)
  _clpBallDraw(); // 👏 bóng chông lăn qua lại
  _egDrawTrails();  // 🌑 vệt bóng đêm linh hồn lết qua
  _scPuffsDraw();   // 💨 khói ống xả Scooter Cat (nằm dưới meme)
  _jyDrawUnder();   // ⚔️ mép khe sàn bị xẻ
  _smDrawRipples(); // 💧 gợn sóng mặt hồ (dưới meme)
  _rcDrawUnder();   // 🕺 sàn LED / spotlight / quầng / bóng mờ Ricardo (dưới meme)
  _egDrawDemons(); // 😈 quỷ hiện sau lưng Evil Gary
  _clapFxDraw();  // 👏⚡ nhoè + vạch tốc độ lúc dịch chuyển — nằm DƯỚI meme, con vừa tới luôn rõ
  _saDrawGravity(); // 😼 trọng lực đè nặng (dưới meme)
  _gdDrawSites();   // 🤖 hòm đồ + Gundam đang lắp + bộ phận bay + mảnh vỡ
  _feDrawUnder();   // 👁️ sóng âm tiếng gầm lan trên sàn
  _lbDrawUnder();   // ☀️ quầng nắng quanh mặt LeSunshine
  _pdDrawUnder();   // 🍌 vỏ chuối, portal đỏ, bóng đàn piano
  _jtDrawUnder();   // ⭐ Stand mèo tím lơ lửng sau lưng Jotaro Cat
  _cyDrawUnder();   // ☄️ vỏ lửa thiên thạch sau lưng Chiyo-chichi
  _cdvDrawUnder(); _cdvDrawPlants();  // 🍳 đám mây nấm + vệt băng + 7 cây (dưới meme: không che mặt)
  _gcmDrawUnder();  // 🎤 cột loa + cờ, đèn pha, khán giả, hầm lính / xe tăng bìa (dưới meme)
  _ucDrawUnder();   // 🐺 vạch lao + nét mực toả quanh chỗ dậm (dưới meme)
  _robDrawUnder();     // 🎺 bộ 3 tay sai đứng SAU meme (không che thanh máu)
  _sjDrawUnder();   // 🕶️ bóng đứng phía sau địch
  _njDrawUnder();   // 👁️ Mangekyou Sharingan sau lưng Ninja Cat
  _cvForceDraw();   // 🔴 aura Force của Catvader + đạn bị giữ
  _mmDrawUnder();   // 🦫 tường vỡ + đá vụn + vệt bay + hào quang Saiyan Marmot (dưới meme)
  _sxDrawUnder();   // 💀 đống tro + đường 24 bước
  _snDrawUnder();   // 😴💭 cảnh mơ: nền địa ngục/thiên đường + quỷ + vạc (dưới meme)
  _ccDrawUnder();   // 🥣 hạt thức ăn nằm trên sàn (Crunchy Cat)
  _bcDrawUnder();   // 🍞 sân tối dần → tối om sau Big Bang (dưới meme)
  if(_rfOn()){ _rfDrawBoss(); _rfDrawUnder(); }   // 👁️ Friend + bóng tay / vùng cảnh báo / tay đang nằm (dưới meme)
  _hmDrawUnder(); // 🐹 tay bóng tối Scared Hamster bò sát mặt sàn (dưới meme)
  if(ESG_SHOW_WAVE_VFX) _esgDrawWaves();   // 🎷🌊 sóng âm gợn trên mặt sàn (đang TẮT tạm theo yêu cầu, dame vẫn tính)
  _esgDrawSquirtles(); // 🐢 đàn Squirtle thổi sax cùng
  _cnDrawUnder();      // 🍳 chảo khổng lồ + lửa + đồ ăn — nằm DƯỚI con bị nấu
  _fkDrawFog(true); // ☠️🟢 khói đặc dưới chân meme
  _fkDrawBen(true); // 🔥☠️ lửa bén khí: khí quanh con đang cháy bốc lửa (dưới meme)
  _fkDrawValves();// 🔧 2 van khí độc gắn giữa tường trái/phải
  _sdDrawSky();   // 🌙 lớp tối ban đêm + trăng/mặt trời của Sus Dog — vẽ TRƯỚC meme nên meme vẫn rõ
  _smnDrawCasts();  // 📖 vòng ma thuật + meme đang trồi lên (dưới meme)
  _mwlDrawUnder(); // 🦉 bóng đổ lúc bay · dấu chân cú
  _fdDraw();       // 🪨 vết vỡ sàn đá (Blender) — viền gãy, sóng chấn…
  _wdDrawUnder();   // 😱 Willem Dafoe: lỗ sàn, góc bị chém, bóng vật rơi, con mắt trời
  _gkDrawUnder();  // 😼🕳️ hố lõi đá sau khi bị nhổ lớp mặt sàn
  _stvDrawUnder(); // ⛏️ lỗ đào trên sàn · vũng dung nham · chân đèn hiệu
  _bbDrawUnder();  // 🐕🦊 lỗ triệu hồi + đầu Doge há mõm (dưới meme)
  _cxDrawUnder(); // 💻 vệt kéo cửa sổ XP + loé sáng sau đầu + bản sao treo hình (dưới meme)
  _cmDrawUnder(); // 🎖️ sàn sepia + tối sầm + chớp lửa hắt sàn + vết cháy / vùng lửa (Commander hồi tưởng) — DƯỚI meme
  if(nlRew){
    _nlRewPlay();   // 📺◀◀ Larry REWIND: cả sân chạy lùi từng nhịp (không chạy logic trận)
    _lzDrawUnder(); _swDrawUnder(); fighters.forEach(f=>f.draw());
  } else if(hitStopFrames > 0){
    hitStopFrames--; // micro freeze cho cú nặng → chỉ vẽ, không update
    _lzDrawUnder(); _swDrawUnder(); fighters.forEach(f=>f.draw());
  } else if(battleFreezeTimer > 0){
    battleFreezeTimer--;
    fighters.forEach(f=>{
      if(f._gt && f._gt.ph==='morph') _gtMorphStep(f);   // 🗿 Gigachad hoá Titan (xương → gân thịt → da) trong lúc cả trận đứng hình
      if(f._tg && f._tg.ph==='morph') _tgMorphStep(f);   // 👹 Trollge mọc tay chân trong lúc cả trận đứng hình
      // ⚔️ CATVADER: đếm ngược lúc lưỡi kiếm bung ra từ chuôi trong 1s đóng băng (xem draw())
      if(f._cvIgniteT>0){ f._cvIgniteT--; f.vx=0; f.vy=0; }
      // 🐸 KERMIT (Darkside): đếm ngược lúc lightsaber staff lan ra từ giữa trong 1s đóng băng (xem draw())
      if(f._kmSaberIgniteT>0){ f._kmSaberIgniteT--; f.vx=0; f.vy=0; }
      // 😎 CHILL GUY: chính nó là kẻ gây ra đóng băng — nên nó VẪN phải chạy tiếp (đang song phi, hoặc đang
      // khựng 1 nhịp chờ tiếng nổ bất tử phát xong — _cgKillWindT), còn tất cả những kẻ khác đứng hình.
      // Nhờ vậy địch không thể né được cú dứt điểm.
      // ⚠️ _entryTimer bình thường được đếm lùi trong update() — mà update() KHÔNG chạy ở nhánh đóng băng này.
      // Nếu chuỗi dứt điểm lỡ bắt đầu lúc hiệu ứng nhập trận chưa xong thì moveLogic() sẽ return ngay ở chốt
      // _entryTimer, khiến nó "bay" mà đứng yên tại chỗ. Dọn luôn cho chắc — lúc này hiệu ứng nhập trận vô nghĩa rồi.
      if(f.type==='chillguy' && !f.dead && (f._cgFlying || f._cgKillWindT>0)){
        f._entryTimer=0;
        f.moveLogic(); f.bounceWalls(); f.doAbility();
      }
    });
    _sxFreezeTick();   // 💀 24 khung hình của Sans chạy TRONG lúc đóng băng do chính nó gây ra
    _rbFinisherTick(); // 🟨 hố đen Rubik Cat vẫn phải tự chạy tiếp trong lúc màn hình đang đóng băng do chính nó gây ra
    for(const _lcf of fighters) if(_lcf.type==='loooongcat' && !_lcf.dead && _lcf._lcPC) _lcSqueeze(_lcf);   // 🐱 đóng băng (vd Doge biến hình phình to) vẫn giữ địch không lấn vào thân Long Cat
    _lzDrawUnder(); _swDrawUnder(); fighters.forEach(f=>f.draw());
  } else {
    // GAME_SPEED accumulator: chạy đúng số lượng update cần thiết mỗi frame
    _gameTickAccum += GAME_SPEED * TIME_SCALE;
    while(_gameTickAccum >= 1){
      fighters.forEach(f=>f.update());
      _frKoPin();        // 🐈‍⬛ Friend gục: con thắng chỉ đi thêm 1s lúc zoom rồi đứng yên hẳn → bóng tối vơ mảnh chọn đúng hướng, không đè lên nó
      _scFireTick();     // 🛵🔥 lửa vệt drift Scooter Cat
      _summonBurnTick(); // 🔥 quân triệu hồi bị đốt mất máu như meme thường
      _darkTick();       // 🌑 khí đen hắc ám: mất máu liên tục (meme + quân triệu hồi)
      _holyTick();       // 👼 cột laze + lửa trắng của Holy Cat thiên thần
      _ldBloodTick();    // 🩸 máu văng từ cưa A Lotta Dame Guy
      _arWorldTick();    // 🐔 quân triệu hồi bị Arabic Cat hoá gà
      _wcTick();         // 🌧️ mưa + sét Wet Cat
      _kfWorldTick();    // 🥋 VFX combo Bruce Lee Cat
      _azWorldTick();    // 🎧 đạn nhịp dubstep của Azel
      _gdQiTick();       // ⚔️ kiếm khí Gundam đỏ (Mechanic Cat mẫu 2)
      _lbWorldTick();    // 🏀 bóng rổ LeSunshine
      _duoTick();        // 🦉 đồng hồ học muộn, chữ bay, Streak Freeze, laser Duolingo
      _dlTick();         // 💧 dãi, vũng nước, piranha, cá mập Drooling Cat
      _hmTick(); _hmSoundTick();   // 🐹 Scared Hamster: dựa góc + bóng tối vươn tới (+ nhạc hộp nhạc / tiếng bò)
      _hmEyesTick();     // 👀 mắt nhòm trong bóng tối ngoài sàn (trận có hamster)
      _pdTick();         // 🥣 Poor Dog: nằm / karma / sự kiện đen đủi
      _saTick(); _saSoundTick();   // 😼 Supreme Arbiter: điểm cao ngạo → trọng lực đè địch (+ nhạc to dần theo điểm)
      _saWinTick();      // ⚡ màn thắng của Arbiter (sét)
      _hmWinTick();      // 👁️ màn thắng của Scared Hamster
      _cnWorldTick();    // 🍳 chảo đang bay + chảo khổng lồ đang nấu (Cornelius)
      _fkTick();         // ☠️🟢 van + khí độc Adolf Catler
      _xcFxTick();       // ⚔️ Excalibur: hạt (tàn lửa, đá vụn, tia lửa) + vết xẻ sàn
      _sdTick();         // 🐶 dân làng / ma sói / đồ bay của Sus Dog — cùng nhịp tick với update()
      _cmWorldTick();    // 🎖️ oanh kích hồi tưởng Commander Cat: máy bay / pháo / minigun / lựu đạn / vùng lửa
      _mtWorldTick();   // ♟️ quân cờ: báo ô đỏ → trượt → trúng, phong hậu
      _gcmWorldTick();  // 🎤 mũ rơi, vỏ đạn, xe tăng bìa + đạn (German Cat)
      _ucWorldTick();   // 🐺 nét mực + đá văng + địch bị đá bay vào tường (Unchill Guy)
      _swWorldTick();   // 🕸️ địch chạm tơ Spider Cat: dính nhẹ, −15% tốc
      _lzWorldTick();   // 🔴 tia zigzag bay tới + đốm nóng (Laser Cat)
      _sjWorldTick();   // 🕶️ bóng của địch: rơi · đứng dậy · đánh · nuốt (Sung Jinchad)
      _fpWorldTick();   // 🐈 hiệu ứng Floppa + đếm lùi Dấu Vuốt
      _jtWorldTick();   // ⭐ The World: đóng băng · lướt Naoya · tay ORA · bay ra ngoài sân
      _cyWorldTick();   // 🟡 bong bóng bay · mảnh sàn văng · bụi
      _jyWorldTick();   // ⚔️ lốc / tường gió / bị cuốn tung (Joninn)
      _fwTick();        // 🌼 Flowery: đi trên phần tên · thả hoa từ trên tên · 4s nhảy xuống đá hoa 1 lần
      _robWorldTick();   // 🎺 lưới bay / chụp · vỏ chuối · chữ lời bài
      _bounceFighters(); // 💥 không cho các char đè/xuyên qua nhau (tách sát điểm chạm + nảy nhẹ)
      _nlWorldTick();    // 📺 chấm hồng ngoại · chuyển kênh · hết 5s hoá meme → về Larry · tắt TV
      _cxWorldTick();    // 💻 bản sao treo hình Cat.exe chặn địch như tường + gói dame nổ dồn
      _smnWorldTick();   // 📖 vòng mở → quân trồi lên · quân của Summoner chết theo chủ
      _mwlWorldTick();   // 🦉 địch ngẩn ngơ bị kéo về · lông vũ, nốt nhạc
      _shcWorldTick();   // 🛡️ chữ A · tia keng · Shield Army càn ngang
      _stvWorldTick();   // ⛏️ bay lên trời · tên / ngọc / khối ném · dung nham · đe rơi · đèn hiệu
      _gkWorldTick();    // 😼 địch bị nhấc / bị ném vào tường · mảnh sàn bay
      _wzWorldTick();   // 🧙 cầu lửa / khối đá bay · hơi bỏng · bùn làm chậm · vực chắn đường
      _bbWorldTick();   // 🐕🦊 dấu cáo / Doge khổng lồ / hiến dâng của Bibilabu
      _cbcWorldTick();   // ⏱️ đồng hồ + tay thả quân Crazed Battle Cat
      _btcWorldTick();   // 🐱 xu bay + mèo Battle Cat đã mua
      for(const _lcf of fighters) if(_lcf.type==='loooongcat' && !_lcf.dead && _lcf._lcTrail){ _lcTick(_lcf); _lcSqueeze(_lcf); }   // 🐱 Long Cat: ghi vệt thân + cắn + dồn ép SAU khi mọi meme đã di chuyển — chạy MỌI nhịp, có mục tiêu hay không
      _bcWorldTick();    // 🍞 Bread Paradox: xoay vô cực → Big Bang
      _sxWorldTick();    // 💀 Gaster Blaster + lửa xanh lam
      _snWorldTick();    // 😴💭 giấc mơ Snooze Cat (địa ngục / thiên đường)
      _ccWorldTick();    // 🥣 Crunchy Cat: hạt thức ăn bay vào sân · ăn · ngấu nghiến
      _vbWorldTick();    // 🐝 ong con Violin Bee: chờ ngoài mép / ùa vào chích
      _rfWorldTick();    // 👁️ Friend Raid: 2 tay bóng tối / chuyển phase / chiêu phase 2
      _mmWorldTick();    // 🦫 Saiyan Marmot: giữ / bắn bay / ghim tường / văng khỏi sàn — chốt vị trí SAU va chạm thân
      _cdvWorldTick();   // 🍳 mặt trời · cây · nấm nổ · mép mảng sàn 60% (SAU mọi lực đẩy)
      _wdWorldTick();    // 😱 6 sự kiện khủng bố + chặn không đứng trên chỗ mất sàn
      _mkWorldTick();    // 📡 Morse chúa tể: ghim đầu ở mép sàn + dấu Morse chạy / chạm địch
      _fkHoGhim();       // 😷 quân triệu hồi đang ho: đứng tại chỗ, rung theo cơn ho
      _arPinAll();       // 🗿 tượng: ghim cứng sau MỌI lực của tick này
      _nlRewRec();       // 📼 Larry: chụp cả sân cho REWIND (chỉ khi có Larry)
      _gameTickAccum -= 1;
    }
    _lzDrawUnder(); _swDrawUnder();   // 🔴 đoạn tia Laser Cat vòng sau lưng: vẽ SAU khi cập nhật vị trí, NGAY TRƯỚC nhân vật (vẽ sớm hơn là lệch khỏi góc nối)
    (fighters.some(f=>f._mk||f._uc) ? fighters.filter(f=>f._mk).concat(fighters.filter(f=>!f._mk&&!_ucFront(f)),fighters.filter(f=>_ucFront(f))) : fighters).forEach(f=>f.draw());   // 🐺 Unchill Guy đang ra đòn: vẽ nổi trên địch   // 📡 đầu Morse khổng lồ vẽ trước: không che địch
  }
  _elTentDraw(true);   // 🐙 Evil Larry: xúc tu phía trước quấn ngang người nạn nhân (trên meme)
  _btcDrawCats();      // 🐱 Wall Cat / Crazed Macho Cat
  _scEchoDrawOver();   // 🌋 Scream Cat: sóng chấn động + đá văng + tiếng vọng (trên meme)
  _cxHuhDraw();        // ❓ 3 dấu ? trên đầu đối thủ lúc Cat.exe rơi xuống vũ trụ
  _cxDrawOver();       // 💻 nhiễu RGB, thanh RAM dưới chân, (Not Responding), Loading… trên đầu địch
  _smnDrawOver();      // 📖 chữ cổ bay ra từ sách · vòng tắt dần
  for(const _sf of fighters) if(_sf.type==='summonercat' && !_sf.dead) _smnBookGlow(_sf);
  _mwlDrawOver();      // 🦉 lông vũ bay, lông dính trên địch, lông tơ rơi
  _shcDrawOver();      // 🛡️ chữ A từ miệng · tia keng · khiên bát giác · Shield Army · kiếm dưới chân
  _stvDrawOver();      // ⛏️ ô đồ dưới chân · bàn chế tạo · khối bay về · đạn · đe · lửa · cột đèn hiệu
  _gkDrawOver();       // 😼 sóng âm, mảnh sàn nhấc / bay / vỡ, vết nứt tường
  _wzDrawOver();
  _robDrawOver();       // 🎺 bộ 3 tay sai · lưới · vỏ chuối · chữ lời bài
  _cyDrawOver();       // 🟡 bong bóng How are you / câu đáp · mảnh sàn · bụi       // 🧙 ngọc dưới chân · đá ráp · cầu lửa · nước hồi máu · thiên thạch · sóng thần · hơi bỏng
  _bbDrawOver();       // 🐕🦊 tay dấu cáo · chân / đầu Doge · khiên dao thịt bay vào lỗ · chém · chặn
  _cdvDrawOver();      // 🍳 mặt trời rơi · hạt ném · nổ mìn · số mặt trời dưới chân
  _cbcDrawOver();      // ⏱️ đòn quân + tay cổng Crazed Battle Cat
  _btcDrawOver();      // 🐱 cú cắn · số xu · cảnh Cat God
  _cmDrawOver();       // 🎖️ bóng máy bay, bom / đạn pháo / lựu đạn, súng + pháo ở mép, nổ, khói, vệt đạn
  _acDrawOver(); _acShockPost();   // 😾⛓️ xích + mũi lao + thanh tức + cú nện Angry Cat
  _ccDrawOver();       // 🥣 hạt bay vào sân + vụn nhai + vòng tiến độ ăn (Crunchy Cat)
  _sxDrawOver();   // 💀 khung phim 24 bước, Gaster Blaster + tia plasma, cháy thành tro
  _snPopDraw(); _snDrawOver(); _snPost();   // 😴💭 nửa trước vạc / bàn tay thần / mây u ám + màn hình gợn sóng lúc vào-ra giấc mơ
  _vbDraw();           // 🐝 luồng nốt nhạc + đàn ong con
  if(_rfOn()) _rfDrawOver();   // 👁️ tay bóng tối đang bay / nện + nổ
  _bcDrawOver();       // 🍞 lát bánh mì bơ + mèo xoay vô cực + Big Bang
  _mmDrawOver();       // 🦫 tia điện Super Saiyan + quả khí dồn lúc khựng + vòng sóng
  _chBonkDraw();       // 🔨 chữ BONK! Cheems gõ
  _nlDrawOver();       // 📺 đèn điều khiển · chấm hồng ngoại · thanh âm lượng · MAX VOLUME · MUTE
  _scHeadDraw();       // 😱 số dame lớn nhất + hiệu ứng nguy hiểm trên đầu Scream Cat
  if(frRem && frRem.rec) _frRemDraw();   // 🐈‍⬛ cảnh cổng hắc ám vơ mảnh Friend: vẽ NỔI trên meme (meme thắng không che mất)
  _hmDrawOver();       // 🐹 vuốt tay bóng tối quặp ĐÈ lên con mồi đang bị cầm (cảm giác 3D) + bị nuốt chửng
  _darkDraw();         // 🌑 khí đen hắc ám bao quanh nạn nhân
  _saDrawOver();       // 😏 thanh SMUG của Arbiter
  _tgDarkDraw();       // 💡 Trollge: đèn chập chờn — tắt phụt mỗi 1s (chỉ còn 2 mắt), thanh máu vẽ lại nổi trên
  _mtDrawOver();       // ♟️ danh hiệu ELO 1 / GRANDMASTER · tia trúng · PROMOTION
  _gcmDrawOver();      // 🎤 sóng loa, đạn tăng, nổ
  _ucDrawOver();       // 🐺 vệt vuốt · mực bắn · đá văng · HE'S NOT CHILL ANYMORE / CRASHOUT
  _swDrawOver();       // 🕸️ mảng tơ dính trên người bị Spider Cat va
  _lzDrawOver();       // 🔴 2 tia laser từ mắt Laser Cat
  _wdDrawOver();       // 😱 vật rơi, nổ, Alien Cat, mỏ neo, tia
  _sjDrawOver();       // 🕶️ bóng phía trước · thanh aura dưới chân · chữ MOG / ARISE
  _fpDrawOver();       // 🐈 bát thức ăn · kiếm + khiên bảo vật · dấu tát · vệt lao · meow :3 · Dấu Vuốt dưới chân địch
  _xcDrawOver();       // ⚔️ Excalibur: kiếm bay / cắm / rút / gồng (dải tím, mực gai, vệt sáng lá) · chém (khung va chạm + quạt tia)
  if(typeof EFK!=='undefined') EFK.draw();   // 🎆 hiệu ứng Effekseer (cộng sáng trên meme) — không có hiệu ứng nào sống thì bỏ qua
  _jtDrawOver();       // ⭐ vết lún · thế giới xám đứng yên · quả cầu đảo màu · khung phim Naoya · tay Star Platinum (vẽ SAU CÙNG lớp trận, thanh máu vẽ lại nổi)
  _bmDraw();           // 🔴 Boxing Cat miễn khống chế: mắt đỏ rực, nổi trên cả lớp xám The World
  _laDrawHits();       // ✨ nhát sáng lúc mũi tên Yaka của Loading Cat trúng địch

  // ===== GERMAN SOLDIERS update + draw =====
  for(let si=germanSoldiers.length-1; si>=0; si--){
    const s=germanSoldiers[si];
    if(s.dead || s.hp<=0){
      _hitParticles(s.x,s.y,'#bdbdbd',6); if(s._tank) _gcmTankDie(s); else _gcmHelmet(s);   // 🪖 mũ sắt rơi lại
      germanSoldiers.splice(si,1); continue;
    }
    if(s._tank){ _gcmTankUnitDraw(s); continue; }   // 📦 xe tăng bìa: chạy / bắn ở _gcmTankTick
    const sOwner = (s.owner && !s.owner.dead) ? s.owner : null;
    const sEn = fighters.find(f=>f.team!==s.team&&!f.dead);
    if(battleFreezeTimer<=0 && !_fkHoDung(s)){ // đang có ultimate (của ai đó) đóng băng màn hình → lính đứng yên, không di chuyển/bắn/gây dame
      s.animTick++; s.flash=Math.max(0,s.flash-1);
      if((s._maxwellSlowTimer||0)>0){ s._maxwellSlowTimer--; s.cooldown=Math.min(9999,(s.cooldown||0)+0.25); }
      if((s._droolSlowTimer||0)>0){ s._droolSlowTimer--; s.cooldown=Math.min(9999,(s.cooldown||0)+0.25); }
      if((s._cvSlowTimer||0)>0){ s._cvSlowTimer--; s.cooldown=Math.min(9999,(s.cooldown||0)+0.25); }
      if((s._ldSawSlowT||0)>0) s._ldSawSlowT--;
      s.cooldown=Math.max(0,s.cooldown-1);
      if((s.burn||0)>0){ s.burn--; if(s.burn%20===0){ _dmgSoldier(s,10,'#4ade80',undefined,undefined,true); } }

      // Di chuyển: Fighter.moveLogic() y hệt German Cat (topSpeed 4.5, friction 0.992, lastAngle) — trừ slow debuff (sao băng Maxwell/băng Drooling/Dark Force)
      const sTopSpeed = 4.5 * (((s._maxwellSlowTimer||0)>0?0.75:1) * ((s._droolSlowTimer||0)>0?0.75:1) * ((s._cvSlowTimer||0)>0?0.75:1)*((s._ldSawSlowT||0)>0?LD_SLOW:1));
      const sFireRange = 320;
      // slip effect (banana peel)
      if((s._gcV||0)>0) _gcmMarch(s);   // 🥾 đứng nghiêm → dậm chân → bắn loạt đầu
      else if((s._slipTimer||0)>0){
        s._slipTimer--;
        const _sstk = Math.max(1, s._slipStacks||1);
        const _saccel = 1.2 + 0.4*(_sstk-1);
        const slipSpd = sTopSpeed * (1.3 + 0.5*(_sstk-1));
        s.vx+=Math.cos(s._slipDir||0)*_saccel; s.vy+=Math.sin(s._slipDir||0)*_saccel;
        const ssp3=Math.sqrt(s.vx*s.vx+s.vy*s.vy);
        if(ssp3>slipSpd){ s.vx=s.vx/ssp3*slipSpd; s.vy=s.vy/ssp3*slipSpd; }
        if(s._slipTimer===0){ s._slipStacks=0; s._slipDir=null; }
      } else {
        // chống kẹt đứng
        if((s._vertBounceCount||0)>2){
          const bAng=s._lastAngle||0;
          const kick=(Math.random()<0.5?1:-1)*(Math.PI/9+Math.random()*Math.PI/9);
          const bspd=Math.sqrt(s.vx*s.vx+s.vy*s.vy)||sTopSpeed*0.5;
          s.vx=Math.cos(bAng+kick)*bspd; s.vy=Math.sin(bAng+kick)*bspd;
          s._vertBounceCount=0;
        }
        s.vx*=0.992; s.vy*=0.992;
        const sv=Math.sqrt(s.vx*s.vx+s.vy*s.vy);
        if(sv>0.05) s._lastAngle=Math.atan2(s.vy,s.vx);
        if(sv<sTopSpeed*0.55){
          const ang=(s._lastAngle!==undefined)?s._lastAngle:Math.random()*Math.PI*2;
          s.vx=Math.cos(ang)*sTopSpeed*0.5; s.vy=Math.sin(ang)*sTopSpeed*0.5;
        }
        if(sv>sTopSpeed){ s.vx=s.vx/sv*sTopSpeed; s.vy=s.vy/sv*sTopSpeed; }
      }
      // face enemy and shoot
      if(sEn){
        const sdx=sEn.x-s.x, sdy=sEn.y-s.y, sdist=Math.sqrt(sdx*sdx+sdy*sdy)||1;
        s._facingRight = sdx>0;
        if(s.cooldown<=0 && !((s._gcV||0)>0) && sdist < (s._gcVol?560:sFireRange)){
          projectiles.push({
            x:s.x, y:s.y,
            vx:sdx/sdist*11, vy:sdy/sdist*11,
            team:s.team, owner:s.owner, dmg:40,
            life:50, maxLife:50, size:5, color:'#bdbdbd', isEnergy:true
          });
          s.cooldown=40;
          _gcmFired(s,sEn);
          spawnParticles(s.x+sdx/sdist*s.size,s.y+sdy/sdist*s.size,'#e0e0e0',3);
        }
      }
      s.x+=s.vx; s.y+=s.vy;
      // wall bounce giống Fighter.bounceWalls() (D=0.85)
      const cD=0.85;
      const isVertBounce=Math.abs(s.vx)<Math.abs(s.vy)*0.6;
      if(s.x-s.size<0){ s.x=s.size; s.vx=Math.abs(s.vx)*cD; s.vy*=cD; s._vertBounceCount=0; s._lastAngle=Math.atan2(s.vy,s.vx); }
      if(s.x+s.size>W){ s.x=W-s.size; s.vx=-Math.abs(s.vx)*cD; s.vy*=cD; s._vertBounceCount=0; s._lastAngle=Math.atan2(s.vy,s.vx); }
      if(s.y-s.size<0){ s.y=s.size; s.vy=Math.abs(s.vy)*cD; s.vx*=cD; if(isVertBounce) s._vertBounceCount=(s._vertBounceCount||0)+1; else s._vertBounceCount=0; s._lastAngle=Math.atan2(s.vy,s.vx); }
      if(s.y+s.size>H){ s.y=H-s.size; s.vy=-Math.abs(s.vy)*cD; s.vx*=cD; if(isVertBounce) s._vertBounceCount=(s._vertBounceCount||0)+1; else s._vertBounceCount=0; s._lastAngle=Math.atan2(s.vy,s.vx); }
    }
    // draw soldier
    ctx.save();
    if(s.flash>0 && !_lowTier(s)){ ctx.filter='brightness(3)'; }
    // HP bar
    const hpPct=s.hp/s.maxHp;
    ctx.fillStyle='#1a1a1a'; ctx.beginPath(); ctx.roundRect(s.x-s.size,s.y-s.size*GCM.SOLK-12,s.size*2,6,3); ctx.fill();
    ctx.fillStyle=hpPct>0.5?'#4caf50':'#f44336';
    ctx.beginPath(); ctx.roundRect(s.x-s.size,s.y-s.size*GCM.SOLK-12,s.size*2*hpPct,6,3); ctx.fill();
    ctx.font='6px "Press Start 2P",monospace'; ctx.fillStyle='#fff'; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.lineJoin='round'; ctx.strokeStyle='rgba(0,0,0,0.85)'; ctx.lineWidth=2; // viền nét thay shadowBlur (rẻ hơn, sắc hơn) — chạy mỗi lính mỗi frame
    ctx.strokeText(Math.ceil(s.hp), s.x, s.y-s.size*GCM.SOLK-12+3); ctx.fillText(Math.ceil(s.hp), s.x, s.y-s.size*GCM.SOLK-12+3);
    _gcmSolDraw(s, sOwner ? skill1AvatarImgs[sOwner.slotIdx] : null, sEn);   // js/germancat.js
    ctx.restore();
  }
  if(germanSoldiers.length){
    const someEnemyAlive=fighters.some(f=>!f.dead);
    if(!someEnemyAlive) germanSoldiers=[];
  }

  // ===== COMMANDER SOLDIERS update + draw (cận chiến + bắn xa, 2 tư thế) =====
  for(let ci=commanderSoldiers.length-1; ci>=0; ci--){
    const s=commanderSoldiers[ci];
    if(s.dead || s.hp<=0){ _hitParticles(s.x,s.y,'#8d6e63',8); commanderSoldiers.splice(ci,1); continue; }
    const sOwner=s.owner;
    const sEn=fighters.find(f=>f.team!==s.team && !f.dead && f.type!=='commandercat') || fighters.find(f=>f.team!==s.team && !f.dead);
    if(battleFreezeTimer<=0 && !_fkHoDung(s)){ // đang có ultimate (của ai đó) đóng băng màn hình → lính đứng yên, không di chuyển/bắn/gây dame
      s.animTick++; s.flash=Math.max(0,s.flash-1); s.meleeCD=Math.max(0,s.meleeCD-1);
      if((s._poseTimer||0)>0){ s._poseTimer--; if(s._poseTimer<=0) s._pose=0; }
      if((s._maxwellSlowTimer||0)>0){ s._maxwellSlowTimer--; s.cooldown=Math.min(9999,(s.cooldown||0)+0.25); }
      if((s._droolSlowTimer||0)>0){ s._droolSlowTimer--; s.cooldown=Math.min(9999,(s.cooldown||0)+0.25); }
      if((s._cvSlowTimer||0)>0){ s._cvSlowTimer--; s.cooldown=Math.min(9999,(s.cooldown||0)+0.25); }
      if((s._ldSawSlowT||0)>0) s._ldSawSlowT--;
      s.cooldown=Math.max(0,s.cooldown-1);
      if((s.burn||0)>0){ s.burn--; if(s.burn%20===0){ _dmgSoldier(s,10,'#4ade80',undefined,undefined,true); } }
      const sTopSpeed=4.5*(((s._maxwellSlowTimer||0)>0?0.75:1)*((s._droolSlowTimer||0)>0?0.75:1)*((s._cvSlowTimer||0)>0?0.75:1)*((s._ldSawSlowT||0)>0?LD_SLOW:1)), sFireRange=320, sMeleeRange=s.size+(sEn?sEn.size:30)+8;
      // ── di chuyển y hệt lính German Cat: lang thang + ma sát + chống kẹt + dội tường ──
      if((s._vertBounceCount||0)>2){
        const bAng=s._lastAngle||0;
        const kick=(Math.random()<0.5?1:-1)*(Math.PI/9+Math.random()*Math.PI/9);
        const bspd=Math.sqrt(s.vx*s.vx+s.vy*s.vy)||sTopSpeed*0.5;
        s.vx=Math.cos(bAng+kick)*bspd; s.vy=Math.sin(bAng+kick)*bspd;
        s._vertBounceCount=0;
      }
      s.vx*=0.992; s.vy*=0.992;
      const sv=Math.sqrt(s.vx*s.vx+s.vy*s.vy);
      if(sv>0.05) s._lastAngle=Math.atan2(s.vy,s.vx);
      if(sv<sTopSpeed*0.55){ const ang=(s._lastAngle!==undefined)?s._lastAngle:Math.random()*Math.PI*2; s.vx=Math.cos(ang)*sTopSpeed*0.5; s.vy=Math.sin(ang)*sTopSpeed*0.5; }
      if(sv>sTopSpeed){ s.vx=s.vx/sv*sTopSpeed; s.vy=s.vy/sv*sTopSpeed; }
      // chiến đấu: ưu tiên bắn xa, địch sát mặt mới melee
      if(sEn){
        const sdx=sEn.x-s.x, sdy=sEn.y-s.y, sdist=Math.sqrt(sdx*sdx+sdy*sdy)||1;
        s._facingRight = sdx>0;
        // CHỈ BẮN XA (bỏ melee)
        if(s.cooldown<=0 && sdist < sFireRange){
          projectiles.push({x:s.x,y:s.y,vx:sdx/sdist*11,vy:sdy/sdist*11,team:s.team,owner:s.owner,dmg:20,life:50,maxLife:50,size:5,color:'#8d6e63',isEnergy:true});
          playSample('gunshot', 0.5); // 🔫 tiếng súng comrade (volume 50%)
          s.cooldown=66; s.flash=6; s._pose=2; s._poseTimer=14;
          spawnParticles(s.x+sdx/sdist*s.size,s.y+sdy/sdist*s.size,'#d7ccc8',3);
        }
      }
      s.x+=s.vx; s.y+=s.vy;
      // dội tường (cD=0.85) y như Fighter.bounceWalls
      const cD=0.85;
      const isVertBounce=Math.abs(s.vx)<Math.abs(s.vy)*0.6;
      if(s.x-s.size<0){ s.x=s.size; s.vx=Math.abs(s.vx)*cD; s.vy*=cD; s._vertBounceCount=0; s._lastAngle=Math.atan2(s.vy,s.vx); }
      if(s.x+s.size>W){ s.x=W-s.size; s.vx=-Math.abs(s.vx)*cD; s.vy*=cD; s._vertBounceCount=0; s._lastAngle=Math.atan2(s.vy,s.vx); }
      if(s.y-s.size<0){ s.y=s.size; s.vy=Math.abs(s.vy)*cD; s.vx*=cD; if(isVertBounce) s._vertBounceCount=(s._vertBounceCount||0)+1; else s._vertBounceCount=0; s._lastAngle=Math.atan2(s.vy,s.vx); }
      if(s.y+s.size>H){ s.y=H-s.size; s.vy=-Math.abs(s.vy)*cD; s.vx*=cD; if(isVertBounce) s._vertBounceCount=(s._vertBounceCount||0)+1; else s._vertBounceCount=0; s._lastAngle=Math.atan2(s.vy,s.vx); }
    }
    // vẽ
    ctx.save();
    if(s.flash>0 && !_lowTier(s)){ ctx.filter='brightness(3)'; }
    _drawUnitHpBar(s);
    // chọn ảnh theo tư thế: 0 idle, 2 bắn xa (bỏ melee)
    let sImg=null;
    if(sOwner){
      const _sIdle = skill2AvatarImgs[sOwner.slotIdx] || avatarImgs[sOwner.slotIdx];
      if(s._pose===2) sImg=skill1AvatarImgs[sOwner.slotIdx]||_sIdle;
      else sImg=_sIdle;
    }
    const sz=s.size;
    ctx.save(); ctx.translate(s.x,s.y);
    if(s._facingRight===false) ctx.scale(-1,1);
    if(sImg && sImg.complete && sImg.naturalWidth>0){
      const crop=sImg._crop;
      if(crop){ const asp=crop.sw/crop.sh; let dw,dh; if(asp>=1){dw=sz*2;dh=dw/asp;}else{dh=sz*2;dw=dh*asp;} ctx.drawImage(sImg,crop.sx,crop.sy,crop.sw,crop.sh,-dw/2,-dh/2,dw,dh); }
      else ctx.drawImage(sImg,-sz,-sz,sz*2,sz*2);
    } else {
      ctx.font=`${Math.round(sz*1.5)}px serif`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('🐱',0,0);
    }
    ctx.restore();
    ctx.restore();
  }
  // ===== KING CHEEMS: 2 Doge Knight (cận chiến 70 dmg, đuổi theo địch, va chạm vật lý như lính thường) =====
  for(let ki=dogeKnights.length-1; ki>=0; ki--){
    const k=dogeKnights[ki];
    if(k.dead || k.hp<=0){
      if(k.arMini) _arMiniDust(k); else spawnParticles(k.x,k.y,'#8d6e63',10);   // 🧞✨ thần đèn nhỏ tan thành bụi lấp lánh bay về Arabic Cat
      dogeKnights.splice(ki,1);
      // 👑 King vừa mất nốt Knight cuối cùng
      const _kOwnerDead=k.owner;
      if(_kOwnerDead && _kOwnerDead.type==='kingcheems' && !_kOwnerDead.dead){
        const _kcStillAlive = dogeKnights.some(kk=>!kk.dead && kk.hp>0 && (_kOwnerDead._kcKnightIds||[]).includes(kk.id));
        if(!_kcStillAlive){
          if(_kOwnerDead._kcShielded){
            // đang khiên mà hết cả Knight → khiên vô nghĩa, cho King chết luôn (true damage, bỏ qua mọi giảm dame)
            _forceKill(_kOwnerDead, null);
          } else if(_kOwnerDead._kcPhase==='healaura'){
            // KHÔNG khiên, chỉ đơn giản hết Knight để hồi → quay lại bắn tia laser như cũ thay vì đứng im vô ích
            _kOwnerDead._kcPhase='laser';
            _kOwnerDead._kcLaserCD=60; // 1s trước phát đầu tiên sau khi quay lại tấn công
            floatTexts.push({x:_kOwnerDead.x,y:_kOwnerDead.y-_kOwnerDead.size-16,text:'BACK TO ATTACK!',color:'#ffd700',life:50,big:true});
          }
        }
      }
      continue;
    }
    const kOwner=k.owner;
    const kEn=fighters.find(f=>f.team!==k.team && !f.dead);
    if(k._chatTimer>0) k._chatTimer--;
    if(battleFreezeTimer<=0 && !_fkHoDung(k)){
      k.animTick++; k.flash=Math.max(0,k.flash-1); k._atkTimer=Math.max(0,k._atkTimer-1); k.cooldown=Math.max(0,k.cooldown-1);
      if((k._kcRageTimer||0)>0) k._kcRageTimer--; // 👑 rage lúc King bị đánh: +35% tốc di chuyển, x2 tốc đánh (xem chỗ dùng bên dưới)
      if((k._spawnT||0)>0) k._spawnT--;
      if((k._maxwellSlowTimer||0)>0) k._maxwellSlowTimer--;
      if((k._droolSlowTimer||0)>0) k._droolSlowTimer--;
      if((k._cvSlowTimer||0)>0) k._cvSlowTimer--;
      if((k._ldSawSlowT||0)>0) k._ldSawSlowT--;
      if((k.burn||0)>0){ k.burn--; if(k.burn%20===0){ _dmgSoldier(k,10,'#4ade80',undefined,undefined,true); } }
      const kTopSpeed=(k.spdMul||1)*4.6*(((k._maxwellSlowTimer||0)>0?0.75:1)*((k._droolSlowTimer||0)>0?0.75:1)*((k._cvSlowTimer||0)>0?0.75:1)*((k._ldSawSlowT||0)>0?LD_SLOW:1))*((k._kcRageTimer||0)>0?1.35:1);
      const kMeleeRange=k.size+(kEn?kEn.size:30)+8;
      // ── di chuyển y hệt Fighter melee thường: lang thang + ma sát + chống kẹt (nảy dọc / nảy tường liên tiếp thiên hướng địch) + dội tường — KHÔNG snap thẳng cứng về địch ──
      if((k._vertBounceCount||0)>2){
        const bAng=k._lastAngle||0;
        const kick=(Math.random()<0.5?1:-1)*(Math.PI/9+Math.random()*Math.PI/9);
        const bspd=Math.sqrt(k.vx*k.vx+k.vy*k.vy)||kTopSpeed*0.5;
        k.vx=Math.cos(bAng+kick)*bspd; k.vy=Math.sin(bAng+kick)*bspd;
        k._vertBounceCount=0;
      }
      if((k._meleeBounceStreak||0)>2 && kEn){
        const moveAng=Math.atan2(k.vy,k.vx);
        const enemyAng=Math.atan2(kEn.y-k.y, kEn.x-k.x);
        let da=enemyAng-moveAng; while(da>Math.PI)da-=Math.PI*2; while(da<-Math.PI)da+=Math.PI*2;
        const na2=moveAng+da*0.65;
        const spd3=Math.sqrt(k.vx*k.vx+k.vy*k.vy)||kTopSpeed*0.5;
        k.vx=Math.cos(na2)*spd3; k.vy=Math.sin(na2)*spd3;
        k._meleeBounceStreak=0;
      }
      k.vx*=0.992; k.vy*=0.992;
      const kv=Math.sqrt(k.vx*k.vx+k.vy*k.vy);
      if(kv>0.05) k._lastAngle=Math.atan2(k.vy,k.vx);
      if(kv<kTopSpeed*0.55){ const ang=(k._lastAngle!==undefined)?k._lastAngle:Math.random()*Math.PI*2; k.vx=Math.cos(ang)*kTopSpeed*0.5; k.vy=Math.sin(ang)*kTopSpeed*0.5; }
      if(kv>kTopSpeed){ k.vx=k.vx/kv*kTopSpeed; k.vy=k.vy/kv*kTopSpeed; }
      if(kEn){
        k._facingRight = (kEn.x-k.x)>0;
        if(k.stun<=0){
          const kdist=Math.sqrt((kEn.x-k.x)**2+(kEn.y-k.y)**2);
          if(kdist<kMeleeRange){
            k.vx*=0.8; k.vy*=0.8;
            if(k.cooldown<=0 && k.stvKind){ _stvMinionHit(k,kEn); }   // 🗿🐔 Iron Golem / Chicken Jockey của Steve
            else if(k.cooldown<=0){
              kEn.takeDamage(k.dmg||75, kOwner||{team:k.team,x:k.x,y:k.y});   // 🧞 thần đèn nhỏ: 50
              k.cooldown=(k._kcRageTimer||0)>0?30:60; k._atkTimer=18; k.flash=6; // rage: x2 tốc đánh (cooldown giảm nửa)
              addShake(3,5); _hitParticles(kEn.x,kEn.y,'#c9a86a',5);
              playSample('king_knight_hit',0.6); // ⚔️ tiếng chém — punch2 (uỵch) đã bị tắt toàn cục, Knight cần tiếng riêng khi đánh trúng
            }
          }
        }
      }
      k.x+=k.vx; k.y+=k.vy;
      // dội tường (cD=0.85) y như Fighter.bounceWalls, có tính streak để kích hoạt chống kẹt melee ở trên
      const cD=0.85;
      const kIsVertBounce=Math.abs(k.vx)<Math.abs(k.vy)*0.6;
      if(k.x-k.size<0){ k.x=k.size; k.vx=Math.abs(k.vx)*cD; k.vy*=cD; k._vertBounceCount=0; k._meleeBounceStreak=(k._meleeBounceStreak||0)+1; k._lastAngle=Math.atan2(k.vy,k.vx); }
      if(k.x+k.size>W){ k.x=W-k.size; k.vx=-Math.abs(k.vx)*cD; k.vy*=cD; k._vertBounceCount=0; k._meleeBounceStreak=(k._meleeBounceStreak||0)+1; k._lastAngle=Math.atan2(k.vy,k.vx); }
      if(k.y-k.size<0){ k.y=k.size; k.vy=Math.abs(k.vy)*cD; k.vx*=cD; if(kIsVertBounce) k._vertBounceCount=(k._vertBounceCount||0)+1; else k._vertBounceCount=0; k._meleeBounceStreak=(k._meleeBounceStreak||0)+1; k._lastAngle=Math.atan2(k.vy,k.vx); }
      if(k.y+k.size>H){ k.y=H-k.size; k.vy=-Math.abs(k.vy)*cD; k.vx*=cD; if(kIsVertBounce) k._vertBounceCount=(k._vertBounceCount||0)+1; else k._vertBounceCount=0; k._meleeBounceStreak=(k._meleeBounceStreak||0)+1; k._lastAngle=Math.atan2(k.vy,k.vx); }
      if(k.stun>0) k.stun--;
    }
    // vẽ
    ctx.save();
    // 🔴 đang rage (King vừa bị đánh) — viền đỏ nhấp nháy nhẹ quanh Knight, kiểu hào quang giận dữ
    // 🔥 đang nộ: KHÔNG vẽ vòng tròn đỏ quanh người nữa (nhìn xấu) — thay bằng tàn lửa bốc lên từ chân
    // + toả sáng đỏ hắt ra từ chính thân, đọc ra "đang bốc hoả" mà không có hình khối thừa nào bao quanh
    if((k._kcRageTimer||0)>0){
      if(Math.random()<0.4){
        particles.push({ x:k.x+(Math.random()-0.5)*k.size*1.1, y:k.y+k.size*0.5,
          vx:(Math.random()-0.5)*0.7, vy:-(0.5+Math.random()*0.9),
          color:Math.random()<0.5?'#ff5252':'#ffb300', gravity:-0.012,
          life:16+Math.random()*12, maxLife:28, size:1.2+Math.random()*1.8 });
      }
      ctx.save();
      ctx.globalAlpha=0.16+0.12*Math.abs(Math.sin(Date.now()/110));
      const _kgG=ctx.createRadialGradient(k.x,k.y,k.size*0.2,k.x,k.y,k.size*1.5);
      _kgG.addColorStop(0,'rgba(255,23,68,0.85)'); _kgG.addColorStop(1,'rgba(255,23,68,0)');
      ctx.fillStyle=_kgG;
      ctx.beginPath(); ctx.arc(k.x,k.y,k.size*1.5,0,Math.PI*2); ctx.fill();
      ctx.restore();
    }
    if(k.flash>0 && !_lowTier(k)){ ctx.filter='brightness(3)'; }
    _drawUnitHpBar(k);
    const kImgRaw = k.arMini ? AR_MINI_IMG : (kOwner ? skill1AvatarImgs[kOwner.slotIdx] : null);   // 🧞 thần đèn nhỏ: ảnh riêng
    const kImg = (kImgRaw && kImgRaw.complete && kImgRaw.naturalWidth) ? kImgRaw : DOGE_KNIGHT_IMG;
    const ksz=k.size;
    // nghiêng bổ kiếm xuống lúc chém (kiểu Maxwell) — xoay cả người vì kiếm đã vẽ sẵn trong avatar
    const _kSwingT = k._atkTimer>0 ? 1-k._atkTimer/18 : 0;
    const _kSwing = k._atkTimer>0 ? Math.sin(_kSwingT*Math.PI)*0.5 : 0;
    if(!((k.arMini && _arDrawMini(k)) || (k.stvKind && _stvDrawMinion(k)))){   // 🧞 thần đèn nhỏ: vẽ kiểu "sống" riêng (xem _arDrawMini); ảnh chưa tải xong thì rơi về ảnh tĩnh cũ
    ctx.save(); ctx.translate(k.x,k.y);
    // pop-in scale khi vừa triệu hồi (0→1, hơi nảy quá lên rồi ổn định)
    if((k._spawnT||0)>0){ const _kPopT=1-k._spawnT/20; const _kPop=Math.max(0.1,_kPopT<0.7?_kPopT/0.7*1.15:1.15-(_kPopT-0.7)/0.3*0.15); ctx.scale(_kPop,_kPop); }
    // avatar vẽ sẵn kiếm chĩa lên bên TRÁI ở tư thế gốc → lật khi facingRight=true để mũi kiếm hướng về phía địch (địch đang ở bên phải)
    if(k.arMini ? k._facingRight===false : k._facingRight===true) ctx.scale(-1,1);   // 🧞 thần đèn nhỏ vẽ sẵn quay PHẢI → lật khi địch bên trái
    ctx.rotate(_kSwing);
    if(kImg && kImg.complete && kImg.naturalWidth>0){
      const crop=kImg._crop;
      if(crop){ const asp=crop.sw/crop.sh; let dw,dh; if(asp>=1){dw=ksz*2;dh=dw/asp;}else{dh=ksz*2;dw=dh*asp;} ctx.drawImage(kImg,crop.sx,crop.sy,crop.sw,crop.sh,-dw/2,-dh/2,dw,dh); }
      else ctx.drawImage(kImg,-ksz,-ksz,ksz*2,ksz*2);
    } else {
      ctx.font=`${Math.round(ksz*1.5)}px serif`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('🐕',0,0);
    }
    ctx.restore();
    }
    // bong bóng thoại bênh King
    if(k._chatTimer>0 && k._chatText){
      const _kcA=Math.min(1,(90-k._chatTimer+10)/15);
      ctx.save(); ctx.globalAlpha=_kcA;
      ctx.font='bold 7px Arial,sans-serif';
      const _kcTw=ctx.measureText(k._chatText).width;
      const _kbW=_kcTw+14, _kbH=20, _kbX=k.x-_kbW/2, _kbY=k.y-k.size-38;
      ctx.fillStyle='#fff8e1'; ctx.strokeStyle='#8d6e63'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.roundRect(_kbX,_kbY,_kbW,_kbH,8); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(k.x-6,_kbY+_kbH); ctx.lineTo(k.x,_kbY+_kbH+8); ctx.lineTo(k.x+6,_kbY+_kbH); ctx.fillStyle='#fff8e1'; ctx.fill();
      ctx.beginPath(); ctx.moveTo(k.x-6,_kbY+_kbH); ctx.lineTo(k.x,_kbY+_kbH+8); ctx.strokeStyle='#8d6e63'; ctx.stroke();
      ctx.fillStyle='#5d4037'; ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.fillText(k._chatText,k.x,_kbY+_kbH/2);
      ctx.globalAlpha=1; ctx.restore();
    }
    ctx.restore();
  }

  // ===== 🐶👻 SCARED DOG: 2 con ma triệu hồi — KHÔNG HP (không splice theo hp/dead ở đây, chỉ mất khi owner chết,
  // xem chỗ dọn trong takeDamage()). Di chuyển/nảy tường copy Y HỆT khối Doge Knight phía trên (lang thang + ma sát +
  // chống kẹt), chỉ khác tốc độ (40% 1 meme thường) và không có HP-bar/flash-khi-trúng-đòn (vì bản thân KHÔNG bao giờ
  // bị đánh trúng — không đăng ký vào bất kỳ mảng summon-có-HP nào).
  if(battleFreezeTimer<=0){ for(const u of [...fighters, ..._hpSummonArrays().flat()]) if(u && u._soulT>0) u._soulT--; }   // 👻 hết bị hút thì nạn nhân hiện rõ lại dần
  for(const g of scaredGhosts){
    const gEn=fighters.find(f=>f.team!==g.team && !f.dead);
    if(battleFreezeTimer<=0){
      g.animTick++; g._atkTimer=Math.max(0,g._atkTimer-1); g.cooldown=Math.max(0,g.cooldown-1);
      if((g._spawnT||0)>0) g._spawnT--;
      const gTopSpeed=5*MOVE_MULT*0.48; // 40% → 48% tốc của 1 meme thường (tăng thêm 20%)
      const gMeleeRange=g.size+(gEn?gEn.size:30)+8;
      if((g._vertBounceCount||0)>2){
        const bAng=g._lastAngle||0;
        const kick=(Math.random()<0.5?1:-1)*(Math.PI/9+Math.random()*Math.PI/9);
        const bspd=Math.sqrt(g.vx*g.vx+g.vy*g.vy)||gTopSpeed*0.5;
        g.vx=Math.cos(bAng+kick)*bspd; g.vy=Math.sin(bAng+kick)*bspd;
        g._vertBounceCount=0;
      }
      if((g._meleeBounceStreak||0)>2 && gEn){
        const moveAng=Math.atan2(g.vy,g.vx);
        const enemyAng=Math.atan2(gEn.y-g.y, gEn.x-g.x);
        let da=enemyAng-moveAng; while(da>Math.PI)da-=Math.PI*2; while(da<-Math.PI)da+=Math.PI*2;
        const na2=moveAng+da*0.65;
        const spd3=Math.sqrt(g.vx*g.vx+g.vy*g.vy)||gTopSpeed*0.5;
        g.vx=Math.cos(na2)*spd3; g.vy=Math.sin(na2)*spd3;
        g._meleeBounceStreak=0;
      }
      g.vx*=0.992; g.vy*=0.992;
      const gv=Math.sqrt(g.vx*g.vx+g.vy*g.vy);
      if(gv>0.05) g._lastAngle=Math.atan2(g.vy,g.vx);
      if(gv<gTopSpeed*0.55){ const gAng=(g._lastAngle!==undefined)?g._lastAngle:Math.random()*Math.PI*2; g.vx=Math.cos(gAng)*gTopSpeed*0.5; g.vy=Math.sin(gAng)*gTopSpeed*0.5; }
      if(gv>gTopSpeed){ g.vx=g.vx/gv*gTopSpeed; g.vy=g.vy/gv*gTopSpeed; }
      if(gEn){
        const gdist=Math.sqrt((gEn.x-g.x)**2+(gEn.y-g.y)**2);
        if(gdist<gMeleeRange){ g.vx*=0.8; g.vy*=0.8; }
      }
      g.x+=g.vx; g.y+=g.vy;
      // dội tường (cD=0.85) y hệt Fighter.bounceWalls / Doge Knight
      const gcD=0.85;
      const gIsVertBounce=Math.abs(g.vx)<Math.abs(g.vy)*0.6;
      if(g.x-g.size<0){ g.x=g.size; g.vx=Math.abs(g.vx)*gcD; g.vy*=gcD; g._vertBounceCount=0; g._meleeBounceStreak=(g._meleeBounceStreak||0)+1; }
      if(g.x+g.size>W){ g.x=W-g.size; g.vx=-Math.abs(g.vx)*gcD; g.vy*=gcD; g._vertBounceCount=0; g._meleeBounceStreak=(g._meleeBounceStreak||0)+1; }
      if(g.y-g.size<0){ g.y=g.size; g.vy=Math.abs(g.vy)*gcD; g.vx*=gcD; if(gIsVertBounce) g._vertBounceCount=(g._vertBounceCount||0)+1; else g._vertBounceCount=0; g._meleeBounceStreak=(g._meleeBounceStreak||0)+1; }
      if(g.y+g.size>H){ g.y=H-g.size; g.vy=-Math.abs(g.vy)*gcD; g.vx*=gcD; if(gIsVertBounce) g._vertBounceCount=(g._vertBounceCount||0)+1; else g._vertBounceCount=0; g._meleeBounceStreak=(g._meleeBounceStreak||0)+1; }

      // 🌫️ LƯỚT QUA (KHÔNG húc/chặn vật lý nữa) — mọi meme đi XUYÊN QUA ma bình thường, hễ CÒN Ở TRONG thân ma
      // thì cứ mỗi 0.5s dính dame 1 lần, y hệt cơ chế vũng dãi Wet Cat (xem block "WET CAT: tính dame 0.5s/lần" phía dưới) —
      // khác Wet Cat ở chỗ đây quét NHIỀU mục tiêu cùng lúc (ai đứng trong đều dính, không chỉ 1 người/lượt) vì ma di
      // chuyển liên tục nên hiếm khi có 2 mục tiêu chồng nhau, không cần giới hạn 1 nạn nhân/tick như húc kiểu cũ.
      // Ma trắng 40 dmg/0.5s; ma đen 20 dmg/0.5s + đốt cháy (burn KHÔNG cộng dồn — dùng field burn chung sẵn có,
      // mỗi lần chạm chỉ GHI ĐÈ lại 240=4s chứ không xếp chồng nhiều nguồn burn).
      const _gDmg=20;   // cả 2 màu giờ cùng 20/0.5s — ma trắng vừa giảm 50% (gốc 40) nên trùng đúng mức ma đen
      const _gTickTarget=(target,isRealFighter)=>{
        if((target._sdGhostDmgCD||0)>0){ target._sdGhostDmgCD--; return; }
        const d=Math.sqrt((target.x-g.x)**2+(target.y-g.y)**2);
        if(d<g.size+(target.size||0)){
          const _gAtk=g.owner||{team:g.team,x:g.x,y:g.y};
          target.takeDamage(_gDmg, _gAtk, false, true); // isBurn=true: dame theo thời gian, không tính là "1 đòn" riêng
          target._sdGhostDmgCD=30; // 0.5s — DÙNG CHUNG cho cả 2 màu ma, y hệt quy ước 1 field/nạn nhân của Wet Cat
          target.flash=12;
          if(isRealFighter){ target.actionState='hurt'; target.actionTimer=16; }
          _hitParticles(target.x,target.y,g.color==='white'?'#69f0ae':'#7e57c2',2,false,true);
          playSample('hit_light',0.15); // isBurn=true tắt tiếng mặc định cho MỌI DOT trong game — gọi riêng để vẫn có cảm giác trúng đòn
        }
      };
      if(g.color==='white'){
        for(const arr of _hpSummonArrays()){ for(const s of arr){ if(s.team!==g.team && !s.dead && s.hp>0) _gTickTarget(s,false); } }
        for(const f of fighters){ if(f.team!==g.team && !f.dead) _gTickTarget(f,true); }   // ⚠️ summon trước, fighter sau
      } else {
        // 🖤 MA ĐEN = GIÁM NGỤC (Dementor): KHÔNG lướt xuyên nạn nhân nữa. Địch nào lọt vào tầm hút NHỎ (≈1.5× tầm cận chiến)
        //    thì ma dừng lơ lửng ngay trước mặt, HÚT LINH HỒN nó: luồng hồn trắng xanh bị rút từ người nạn nhân vào mũ trùm,
        //    nạn nhân mờ dần + méo vặn về phía ma; dame + làm chậm tăng dần mỗi 0.3s (10, 15, 20... / 10%, 15%, 20%...), ra khỏi tầm thì reset.
        let tg=null, best=1e9;
        for(const u of [...fighters.filter(f=>f.team!==g.team && !f.dead), ..._summonFoes(g.team)]){
          const d=Math.hypot(u.x-g.x,u.y-g.y), R=(g.size+(u.size||20)+MELEE_REACH*1.5)*1.1; if(d<R && d<best){ best=d; tg=u; } }
        g._suck=tg;
        if(!tg) g._frost=Math.max(0,(g._frost||0)-0.02);
        if(tg){
          const dx=g.x-tg.x, dy=g.y-tg.y, d=Math.hypot(dx,dy)||1, keep=g.size+(tg.size||20)*0.85;
          if(d<keep){ g.x=tg.x+dx/d*keep; g.y=tg.y+dy/d*keep; }   // không cho lướt xuyên qua: đứng chắn trước mặt
          g.vx*=0.5; g.vy*=0.5;
          tg._soulT=8; tg._soulFrom={x:g.x,y:g.y-g.size*0.6};
          g._frost=Math.min(1,(g._frost||0)+0.04); g._frostX=tg.x; g._frostY=tg.y;
          // 📈 dame TĂNG DẦN theo thời gian hút liên tục: mỗi 0.3s 1 nhịp, nhịp đầu 10 rồi +5 mỗi nhịp (10,15,20...).
          //    Nạn nhân ra khỏi tầm (hoặc ma đổi mục tiêu) → về lại 10.
          if(g._suckTgt!==tg){ g._suckTgt=tg; g._suckN=0; g._suckCD=0; }
          if(--g._suckCD<=0){
            const _gAtk=g.owner||{team:g.team,x:g.x,y:g.y}, dmg=10+5*g._suckN;   // 10, 15, 20, 25...
            tg._soulSlow=0.10+0.05*g._suckN; g._suckN++;   // 🐌 chậm dồn cùng nhịp: 10%, 15%, 20%... (xem _soulSlowMul)
            if(fighters.includes(tg)) tg.takeDamage(dmg, _gAtk, false, true, '👻', null, true); else _summonTakeDamage(tg, dmg, _gAtk, false, true, '👻', null);
            g._suckCD=18;   // 0.3s/nhịp
          }
        } else g._suckTgt=null;
      }
      // 💚 MA TRẮNG: hào quang hồi máu bán kính 2×size — Scared Dog đứng TRONG phạm vi mới được hồi 20 HP/s
      if(g.color==='white' && g.owner && !g.owner.dead){
        const _hd=Math.sqrt((g.owner.x-g.x)**2+(g.owner.y-g.y)**2);
        if(_hd<g.size*2 && g.owner.hp<g.owner.maxHp){
          g.owner.hp=Math.min(g.owner.maxHp, g.owner.hp+20/60);
          g._healPulseT=(g._healPulseT||0)+1;
          if(g._healPulseT>=30){ g._healPulseT=0; _healFloat(g.owner.x,g.owner.y,g.owner.size,10,g.owner); }
        }
      }
    }
    // 🌀 VỆT NHOÈ HỒN (theo cảnh Harry bị hút) — vẽ TRƯỚC thân ma (nằm dưới ma, không làm nhoè mặt ma): chuỗi bản sao
    //    mờ của nạn nhân bị KÉO GIÃN + XOẮN dần về phía mặt ma, nhoè như chuyển động nhanh, càng xa càng mờ & dài ra
    if(g.color==='black' && g._suck && !g._suck.dead && g._suck._lastSprite && g._suck._lastSprite.img){
      const u=g._suck, L=u._lastSprite, _b=Math.sin((g.animTick||0)/18)*g.size*0.08, _sw=Math.sin((g.animTick||0)/40)*0.12, _px=g.size*2.6*1.15;
      const sx=u.x, sy=u.y-(u.size||20)*0.45, ex=g.x+0.34*_px*Math.sin(_sw), ey=g.y+_b-0.34*_px*Math.cos(_sw);
      ctx.save();
      for(let j=8;j>=1;j--){ const k=(j/8)*0.35+0.015*Math.sin(tick*0.3+j), Px=u.x+(ex-sx)*k, Py=u.y+(ey-sy)*k;
        const T=_soulTex(L, j<=2?0:(j<=5?1:2)); if(!T) continue;   // ảnh xám-sáng-mờ dựng sẵn (KHÔNG dùng ctx.filter mỗi khung → hết lag)
        ctx.save(); ctx.globalAlpha=0.22*(1-j/9); ctx.imageSmoothingEnabled=true;
        ctx.translate(Px,Py);   // bản sao giữ NGUYÊN tư thế của nạn nhân, chỉ trượt nhoè dần về phía ma
        if(L.fl||L.flip) ctx.scale(-1,1);
        ctx.drawImage(T,-L.dw/2,-L.dh/2,L.dw,L.dh); ctx.restore(); }
      ctx.restore();
    }
    // vẽ
    ctx.save();
    const _gPop = (g._spawnT||0)>0 ? (1-g._spawnT/20)*1.15 : 1; // nảy to nhẹ lúc vừa xuất hiện, y hệt Doge Knight
    // bóng đổ dưới chân, y hệt Doge Knight
    // 💚 hào quang hồi máu — dùng ĐÚNG VFX vòng phép của King Cheems (kingHealRings): 2 vòng xanh lá đồng tâm lan ra
    // + rune ở giữa. Phát định kỳ để thành hào quang liên tục thay vì 1 phát rồi tắt.
    if(g.color==='white' && battleFreezeTimer<=0){
      g._auraCD=(g._auraCD||0)-1;
      if(g._auraCD<=0){ g._auraCD=34; kingHealRings.push({x:g.x,y:g.y,life:40,maxLife:40,k:1.1}); }   // vòng hào quang cũng to theo ma (+10%)
    }
    const _gBob=Math.sin((g.animTick||0)/18)*g.size*0.08; // lơ lửng nhẹ nhàng kiểu ma
    const _gSway=Math.sin((g.animTick||0)/40)*0.12; // 🎐 đung đưa nhẹ qua lại như con lắc — thay cho hoạt ảnh rung lúc húc cũ (ma giờ không húc nữa)
    const _gPx=Math.round(g.size*2.6*1.15*_gPop);   // hình ma to thêm 15% (va chạm giữ nguyên)
    // 👻 hơi trong suốt cho ra chất MA — nhìn xuyên qua được một chút, lại còn thở nhè nhẹ theo nhịp lơ lửng.
    // Ma đen để đục hơn ma trắng một chút vì nó tối, mờ quá là mất hút trên nền xanh.
    const _gGhostA = (g.color==='black' ? 0.8 : 0.9) + Math.sin((g.animTick||0)/26)*0.05;   // ma trắng đục hơn để không chìm vào nền xanh
    ctx.globalAlpha = (g._spawnT||0)>0 ? Math.max(0,1-g._spawnT/20)*_gGhostA : _gGhostA;
    if(g.color==='black'){ ctx.shadowColor='#7e57c2'; ctx.shadowBlur=8; } else { ctx.shadowColor='#ffffff'; ctx.shadowBlur=10; }
    ctx.translate(g.x,g.y+_gBob); ctx.rotate(_gSway);
    if(g.color==='black'){ if(g._suck && !g._suck.dead) g._face=(g._suck.x>=g.x?1:-1); if(g._face<0) ctx.scale(-1,1); }   // 🖤 quay mặt về phía nạn nhân lúc hút (ảnh gốc quay PHẢI)
    _sdDrawGhost(_gPx, g.color==='black', (g.animTick||0)+(g.color==='black'?37:0));   // 👻 ma vẽ tay (thay emoji)
    ctx.restore();
    // mặt ma (trong mũ trùm, ~0.34 chiều cao phía trên tâm) — luồng hồn PHÁT RA/HÚT VỀ đúng chỗ này, vẽ SAU thân ma để thấy rõ từ mặt
    const _gFaceX=g.x+0.34*_gPx*Math.sin(_gSway), _gFaceY=g.y+_gBob-0.34*_gPx*Math.cos(_gSway);
    if(g.color==='black' && g._suck && !g._suck.dead){
      // 🌫️ LUỒNG HỒN bị hút (theo cảnh Giám Ngục hút Harry): làn KHÓI mỏng trắng xám mờ ảo thoát ra từ MIỆNG nạn nhân,
      //    xoè rộng ở phía nạn nhân rồi lượn sóng, chụm dần vào mũ trùm của ma — mềm, nhạt, không phải tia sáng rực.
      const u=g._suck, R=(u.size||20), sx=u.x+(g.x>=u.x?1:-1)*R*0.12, sy=u.y-R*0.12, ex=_gFaceX, ey=_gFaceY;
      const dx=ex-sx, dy=ey-sy, dl=Math.hypot(dx,dy)||1, nx=-dy/dl, ny=dx/dl, bend=Math.sin(tick*0.045)*dl*0.12;
      const B=(q)=>{ const b=Math.sin(Math.PI*q)*bend; return {x:sx+dx*q+nx*b, y:sy+dy*q+ny*b}; };
      ctx.save(); ctx.lineCap='round';
      // mỗi làn = 3 dải (rộng mờ → hẹp đậm) vẽ thành 1 hình thuôn tô gradient dọc luồng (gộp nét → nhẹ máy)
      const fadeG=(al)=>{ const G=ctx.createLinearGradient(sx,sy,ex,ey);
        for(const q of [0,0.1,0.3,0.55,0.8,1]){ const f=Math.sin(Math.PI*Math.min(1,q*1.15))*(1-0.5*q); G.addColorStop(q,`rgba(214,224,236,${(al*f).toFixed(3)})`); }
        return G; };
      const G3=[[R*0.21,fadeG(0.045)],[R*0.1,fadeG(0.075)],[R*0.03,fadeG(0.17)]];
      for(let w=0;w<5;w++){ const fan=(w-2)/2, ph=w*1.7, C=[];
        for(let i=0;i<=22;i++){ const q=i/22, P=B(q), sp=(1-q);
          const o=fan*R*0.45*Math.pow(sp,1.3) + Math.sin(q*7.5-tick*0.16+ph)*R*0.22*sp*(0.4+0.6*q*4*sp);
          C.push({x:P.x+nx*o, y:P.y+ny*o, t:0.45+0.55*sp}); }
        for(const [hw,G] of G3){ ctx.beginPath();
          for(let i=0;i<C.length;i++){ const a=C[Math.max(0,i-1)], b=C[Math.min(C.length-1,i+1)], tx=b.x-a.x, ty=b.y-a.y, l=Math.hypot(tx,ty)||1, w2=hw*C[i].t;
            const X=C[i].x-ty/l*w2, Y=C[i].y+tx/l*w2; i?ctx.lineTo(X,Y):ctx.moveTo(X,Y); }
          for(let i=C.length-1;i>=0;i--){ const a=C[Math.max(0,i-1)], b=C[Math.min(C.length-1,i+1)], tx=b.x-a.x, ty=b.y-a.y, l=Math.hypot(tx,ty)||1, w2=hw*C[i].t;
            ctx.lineTo(C[i].x+ty/l*w2, C[i].y-tx/l*w2); }
          ctx.closePath(); ctx.fillStyle=G; ctx.fill(); } }
      // vài cụm khói nhỏ trôi theo luồng vào mũ trùm
      for(let j=0;j<6;j++){ const q=((tick*0.012+j/6)%1), P=B(q), r=R*(0.32*(1-q)+0.08), o=Math.sin(q*7.5-tick*0.16+j*1.3)*R*0.18*(1-q);
        const X=P.x+nx*o, Y=P.y+ny*o, sg=ctx.createRadialGradient(X,Y,0,X,Y,r);
        sg.addColorStop(0,`rgba(225,232,242,${(0.12*Math.sin(Math.PI*q)).toFixed(3)})`); sg.addColorStop(1,'rgba(225,232,242,0)');
        ctx.fillStyle=sg; ctx.beginPath(); ctx.arc(X,Y,r,0,Math.PI*2); ctx.fill(); }
      ctx.restore();
    }
  }

  // ===== 🚪 DA WAE: đám đông nhỏ chạy LƯỢN SÓNG xuyên sân — KHÔNG có HP, không AI. Vị trí THẬT mỗi tick =
  // gốc chung (startX/startY/angle) + tiến theo dist + độ lệch ngang (sóng sin dùng chung theo dist, cho hiệu
  // ứng rắn bò/đám đông cùng uốn theo 1 luồng, + lateralBias riêng từng con để dồn cụm chứ không xếp hàng 1).
  // Ai bị chạm thì bị LÔI ĐI THẬT SỰ theo đúng vận tốc tức thời của unit (xem _dawaeDragT trong moveLogic())
  // — không phải chỉ nhéo vx/vy 1 phát rồi AI của nạn nhân tự lái lại ngay tick sau. Đẩy vào sát mép sàn (ép
  // tường) thì tính là "đang bị ép/mắc kẹt": rỉ máu định kỳ, hoặc — dưới 100 máu — bị lôi hẳn ra khỏi sàn
  // (thua ngay). Đánh dấu người bị đẩy qua field _dawaePushedTick (so tick hiện tại) thay vì xử lý ép-tường
  // ngay trong vòng lặp unit, vì 1 người có thể đang bị NHIỀU unit cùng lúc đẩy — gộp lại 1 lượt kiểm tra/tick
  // cho mỗi nạn nhân, tránh cộng dồn dame kép.
  // 🔊 2 tiếng chạy loop CÙNG LÚC suốt lúc đàn còn trên sàn (clicking + tiếng bước chân) — bật ngay khi đàn
  // xuất hiện (mảng vừa có phần tử), tắt hẳn ngay khi đàn đi hết (mảng rỗng trở lại). KHÔNG gắn trên fighter
  // vì đàn là mảng toàn cục, có thể tồn tại dù chủ (Da Wae) đã đứng cách xa hoặc đang bận việc khác.
  if(dawaeSwarm.length>0){
    if(!_dawaeRunSfx){
      _dawaeRunSfx = AUDIO_SAMPLES['dawae_run']?.cloneNode() || null;
      if(_dawaeRunSfx){ _dawaeRunSfx.loop=true; _dawaeRunSfx.volume=0.6; _registerBgMusic(_dawaeRunSfx,0.6); _mixRoute(_dawaeRunSfx); }
    }
    if(_dawaeRunSfx && _dawaeRunSfx.paused) _dawaeRunSfx.play().catch(()=>{});
    if(!_dawaeRunSfx2){
      _dawaeRunSfx2 = AUDIO_SAMPLES['dawae_run2']?.cloneNode() || null;
      if(_dawaeRunSfx2){ _dawaeRunSfx2.loop=true; _dawaeRunSfx2.volume=0.6; _registerBgMusic(_dawaeRunSfx2,0.6); _mixRoute(_dawaeRunSfx2); }
    }
    if(_dawaeRunSfx2 && _dawaeRunSfx2.paused) _dawaeRunSfx2.play().catch(()=>{});
  } else {
    if(_dawaeRunSfx){ _stopLoopAudio(_dawaeRunSfx); _dawaeRunSfx=null; }
    if(_dawaeRunSfx2){ _stopLoopAudio(_dawaeRunSfx2); _dawaeRunSfx2=null; }
  }
  const _DW_SPD=7.5*0.7, _DW_WAVELEN=46; // giảm 30% tốc di chuyển theo yêu cầu
  for(let _dwi=dawaeSwarm.length-1; _dwi>=0; _dwi--){
    const u=dawaeSwarm[_dwi];
    if(battleFreezeTimer<=0){
      const _px=u.x, _py=u.y; // vị trí tick trước — dùng để tính vận tốc tức thời (đường lượn sóng không có vx/vy cố định)
      u.dist+=_DW_SPD; u.life--;
      const _perpX=-Math.sin(u.angle), _perpY=Math.cos(u.angle);
      const _wave=Math.sin(u.dist/_DW_WAVELEN+u.wavePhase)*u.waveAmp + u.lateralBias;
      u.x=u.startX+Math.cos(u.angle)*u.dist+_perpX*_wave;
      u.y=u.startY+Math.sin(u.angle)*u.dist+_perpY*_wave;
      const _dvx=u.x-_px, _dvy=u.y-_py; // vận tốc tức thời thật (đã gồm cả độ cong) — dùng để lôi nạn nhân đi
      // 💨 bụi mù mịt phía sau đám đông đang chạy — bắn ngược hướng di chuyển TỨC THỜI (không phải hướng gốc
      // cứng), dày dặn hơn hạt bụi thường (2 loại hạt chồng nhau) vì có tới 10 con cùng chạy 1 lượt.
      u._dwDustCD=(u._dwDustCD||0)-1;
      if(u._dwDustCD<=0 && u.dist>0){
        u._dwDustCD=3;
        const _dx=u.x-_dvx*1.4, _dy=u.y-_dvy*1.4;
        spawnParticles(_dx,_dy,'#c9bfa3',3,false,true);
        spawnParticles(_dx,_dy,'#8d8471',2,false,true);
      }
      if(u.dist>0) for(const f of [...fighters, ..._summonFoes(u.team)]){   // đám đông tông trúng cả quân triệu hồi
        if(f.dead || f.team===u.team) continue;
        if(Math.hypot(f.x-u.x,f.y-u.y) < u.size+(f.size||20)+MELEE_REACH){
          // 💥 VA CHẠM LẦN ĐẦU: 150 dame TỨC THỜI — tách riêng khỏi dame rỉ máu lúc mắc tường (25/0.5s, xem
          // Phase 2 bên dưới). Có hồi chiêu RIÊNG (_dawaeHitCD) để không bắn dồn mỗi tick suốt lúc bị lôi đi
          // (đám đông chạm liên tục nhiều tick liền), nhưng vẫn nổ lại nếu thoát ra rồi lại chạm tiếp.
          if((f._dawaeHitCD||0)<=0){
            f._dawaeHitCD=60; // 1s — đủ dài để không spam trong lúc đang bị lôi đi, đủ ngắn để đợt sau vẫn ăn được
            f.takeDamage(150, u.owner);
            spawnHitImpact(f.x,f.y,f.size*HIT_VFX_SCALE);
          }
          f._dawaeDragT=4; f._dawaeDragVx=_dvx; f._dawaeDragVy=_dvy;
          f._dawaePushedTick=tick; f._dawaePushOwner=u.owner;
        }
      }
    }
    // vẽ — mỗi unit dùng ĐÚNG ảnh đã bốc ngẫu nhiên lúc sinh ra (xem doAbility()), lật trái/phải theo hướng
    // gốc, kèm NHÚN nhẹ lên xuống (bobPhase) + LẮC nhẹ như đang chạy (swayPhase) — mỗi con 1 pha riêng nên
    // trông như đám đông đang chen chúc xô đẩy nhau chứ không đồng bộ cứng.
    if(u.owner && u.dist>-40){
      const _bob=Math.sin(tick*0.42+u.bobPhase)*u.size*0.14;
      const _sway=Math.sin(tick*0.35+u.swayPhase)*0.16;
      ctx.save();
      ctx.translate(u.x,u.y+_bob);
      ctx.rotate(_sway);
      if(Math.cos(u.angle)<0) ctx.scale(-1,1);
      const _dwImg=u.img;
      if(_dwImg && _dwImg.complete && _dwImg.naturalWidth>0){
        const _cr=_dwImg._crop;
        const sx=_cr?_cr.sx:0, sy=_cr?_cr.sy:0, sw=_cr?_cr.sw:_dwImg.naturalWidth, sh=_cr?_cr.sh:_dwImg.naturalHeight;
        const asp=sw/sh, dw=asp>=1?u.size*2:u.size*2*asp, dh=asp>=1?u.size*2/asp:u.size*2;
        ctx.drawImage(_dwImg,sx,sy,sw,sh,-dw/2,-dh/2,dw,dh);
      } else {
        ctx.font=`${Math.round(u.size*1.6)}px serif`; ctx.textAlign='center'; ctx.textBaseline='middle';
        ctx.fillText('🚪',0,0);
      }
      ctx.restore();
    }
    if(u.life<=0 || u.dist>u.maxDist) dawaeSwarm.splice(_dwi,1);
  }
  // Phase 2: ai VỪA THẬT SỰ VA TƯỜNG (bị đàn Da Wae đẩy sập vào, đánh dấu ở moveLogic() lúc kẹp biên — KHÔNG
  // phải cứ đứng gần mép là tính) trong đúng tick này → xử lý dame/hành quyết. Mỗi lần va tường CHỈ 40 sát
  // thương CỐ ĐỊNH (không leo thang), có hồi chiêu riêng (_dawaeWallHitCD, đặt ở nơi phát hiện va chạm) nên
  // không dội liên tục nếu còn bị ép dính sát tường.
  if(battleFreezeTimer<=0){
    for(const f of fighters){
      if(f.dead || (f._dawaeExecT||0)>0 || f._dawaeJustSlammed!==tick) continue;
      if(f.hp<100){
        // 💀 HÀNH QUYẾT: lôi hẳn XUYÊN QUA đúng bức tường vừa va phải rồi mới kết liễu thật (xem nhánh
        // _dawaeExecT trong moveLogic()/bounceWalls()).
        let _ex=0,_ey=0;
        if(f.x<f.size+10) _ex=-1; else if(f.x>W-f.size-10) _ex=1;
        if(f.y<f.size+10) _ey=-1; else if(f.y>H-f.size-10) _ey=1;
        if(!_ex && !_ey) _ex=(f.x<W/2)?-1:1; // phòng hờ (không nên xảy ra vì vừa kẹp biên thì luôn sát 1 trong 4 mép)
        const _el=Math.hypot(_ex,_ey)||1;
        f._dawaeExecVx=(_ex/_el)*10; f._dawaeExecVy=(_ey/_el)*10;
        f._dawaeExecT=26; // ~0.43s lôi xuyên tường trước khi kết liễu thật
        floatTexts.push({x:f.x,y:f.y-f.size-24,text:'🚪 CARRIED OFF',color:'#4a7c3c',life:60,huge:true});
        spawnParticles(f.x,f.y,'#4a7c3c',18,false,true);
        addShake(10,16);
        playSample('hit_heavy',0.6);
      } else {
        f.takeDamage(40, f._dawaePushOwner||null, false, true); // isBurn=true: dame theo va chạm, không tính "1 đòn" riêng
        _hitParticles(f.x,f.y,'#4a7c3c',6,false,true);
        playSample('hit_light',0.2);
      }
    }
  }

  // ===== MEWING CAT: tượng đá lao từ mép sàn vào địch gần nhất, va trúng vỡ tan gây dame, có HP nhận sát thương như summon khác =====
  for(let mi=mewingStatues.length-1; mi>=0; mi--){
    const ms=mewingStatues[mi];
    if(ms.dead || ms.hp<=0){
      spawnParticles(ms.x,ms.y,'#78716c',10);
      playSample('mewing_statue_break',0.7);
      mewingStatues.splice(mi,1);
      continue;
    }
    if(battleFreezeTimer<=0 && !_fkHoDung(ms)){
      ms.flash=Math.max(0,ms.flash-1);
      let target=null, bestD=Infinity;
      for(const f of fighters){
        if(f.team===ms.team || f.dead) continue;
        const d=(f.x-ms.x)**2+(f.y-ms.y)**2;
        if(d<bestD){ bestD=d; target=f; }
      }
      // cũng phải lao vào được các đơn vị triệu hồi khác (lính/hiệp sĩ/dao...) — trước đây chỉ quét fighters nên né hẳn được các summon này
      for(const _arr of [commanderSoldiers, germanSoldiers, dogeKnights, capybaraKnives, cryCats, dogeClones, mspClones, evilSouls, btcCats, cdvPlants, sjSh]){
        for(const s of _arr){
          if(s.team===ms.team || s.dead || s.hp<=0) continue;
          const d=(s.x-ms.x)**2+(s.y-ms.y)**2;
          if(d<bestD){ bestD=d; target=s; }
        }
      }
      if(target){
        const ang=Math.atan2(target.y-ms.y, target.x-ms.x);
        // tốc tối đa PHẢI nhanh hơn tốc di chuyển thường của mọi fighter (~5) — nếu không, target chạy trốn thì tượng
        // chỉ bám theo mãi mãi không bao giờ đuổi kịp để va trúng (bug cũ: "đi theo mà không tấn công")
        const _msTopSpeed=5.8;
        // lái DẦN về target bằng lực cộng dồn + ma sát (KHÔNG snap cứng vx mỗi tick) — để ngoại lực (hố đen The Void, knockback...)
        // thật sự có tác dụng lên tượng đá, giống mọi summon có máu khác (commanderSoldiers/dogeKnights/germanSoldiers)
        ms.vx+=Math.cos(ang)*0.6; ms.vy+=Math.sin(ang)*0.6;
        ms.vx*=0.92; ms.vy*=0.92;
        const _msSpd=Math.sqrt(ms.vx*ms.vx+ms.vy*ms.vy);
        if(_msSpd>_msTopSpeed){ ms.vx=ms.vx/_msSpd*_msTopSpeed; ms.vy=ms.vy/_msSpd*_msTopSpeed; }
        ms.x+=ms.vx; ms.y+=ms.vy;
        const dd=Math.sqrt((target.x-ms.x)**2+(target.y-ms.y)**2);
        // trước đây nhân 0.55 (nửa tầm melee chuẩn) → 2 sprite đã chồng lên nhau nhìn như chạm rồi mà vẫn chưa đủ gần để nổ,
        // tượng cứ bám theo mãi không kích hoạt được. Đổi về đúng tầm melee chuẩn (dist<(a+b+6)*1.1) để chạm là nổ ngay.
        if(dd < (ms.size+target.size+6)*1.1){
          target.takeDamage(60, ms.owner||{team:ms.team,x:ms.x,y:ms.y}); // -15 theo yêu cầu (75→60)
          addShake(6,10);
          spawnParticles(ms.x,ms.y,'#78716c',16,false,true);
          playSample('punch2',0.6);
          playSample('mewing_statue_break',0.7);
          mewingStatues.splice(mi,1);
          continue;
        }
      }
    }
    // vẽ
    ctx.save();
    if(ms.flash>0 && !_lowTier(ms)){ ctx.filter='brightness(2.4)'; }
    _drawUnitHpBar(ms);
    const _msImg=ms.img;
    if(_msImg && _msImg.complete && _msImg.naturalWidth>0){
      const _msAsp=_msImg.naturalWidth/_msImg.naturalHeight;
      let _msDw,_msDh; if(_msAsp>=1){ _msDw=ms.size*2; _msDh=_msDw/_msAsp; } else { _msDh=ms.size*2; _msDw=_msDh*_msAsp; }
      ctx.drawImage(_msImg, ms.x-_msDw/2, ms.y-_msDh/2, _msDw, _msDh);
    } else {
      ctx.font=`${Math.round(ms.size*1.6)}px serif`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('🗿', ms.x, ms.y);
    }
    ctx.restore();
  }

  // ===== CAPYBARA DAO: companion ném dao tầm xa của Capybara Thường, biến mất khi chủ dung hợp hoặc chết =====
  // ===== 🐕 INFINITY DOGE: các thân đã phân nhỏ =====
  // Di chuyển/nhận dame/dính hiệu ứng y hệt meme thường (đã nối vào mọi mảng dùng chung ở trên).
  // ⚠️ PHÂN ĐÔI phải chạy Ở ĐÂY chứ không phải trong doAbility(): lúc bị CHOÁNG, update() bỏ qua hẳn doAbility()
  // → máu tụt dưới 50% giữa lúc choáng sẽ không tách, phải đợi hết choáng mới tách. Choáng chỉ được khoá hành động
  // của chính con meme, không được khoá luôn các chuyển trạng thái/hiệu ứng như thế này.
  if(battleFreezeTimer<=0){
    for(const _f of fighters){ if(_f.type==='infinitydoge' && !_f.dead) _idTrySplit(_f, true); }
  }
  if(idMito.length) _idMitoDraw();   // 🧫 màng phân bào (vẽ trước các thân con)
  for(let idi=dogeClones.length-1; idi>=0; idi--){
    const dc=dogeClones[idi];
    if(dc.dead || dc.hp<=0){ spawnParticles(dc.x,dc.y,'#ffb74d',10); dogeClones.splice(idi,1); continue; }
    if(!dc.owner || dc.owner.dead){ spawnParticles(dc.x,dc.y,'#ffb74d',8); dogeClones.splice(idi,1); continue; }
    if(battleFreezeTimer<=0 && !_fkHoDung(dc)){
      dc.flash=Math.max(0,dc.flash-1);
      dc._hitCD=Math.max(0,(dc._hitCD||0)-1);
      if((dc._splitFx||0)>0) dc._splitFx--;
      if((dc.poisonTimer||0)>0){ dc.poisonTimer--; dc.poisonTickCD=Math.max(0,(dc.poisonTickCD||0)-1);   // ☠️ độc thường (cháy tick ở _summonBurnTick)
        if(dc.poisonTickCD<=0 && dc.hp>0){ dc.takeDamage(6*(dc.poisonStacks||1), dc._poisonSrc||null, false, true, '💀', null); dc.poisonTickCD=60; spawnPoisonParticles(dc.x,dc.y,3*(dc.poisonStacks||1)); }
        if(dc.poisonTimer<=0) dc.poisonStacks=0; }
      const idTop=(CHAR_DEFS.infinitydoge.speed)*MOVE_MULT*(dc._idSpd||1);
      if((dc._vertBounceCount||0)>2){
        const bAng=dc._lastAngle||0;
        const kick=(Math.random()<0.5?1:-1)*(Math.PI/9+Math.random()*Math.PI/9);
        const bspd=Math.sqrt(dc.vx*dc.vx+dc.vy*dc.vy)||idTop*0.5;
        dc.vx=Math.cos(bAng+kick)*bspd; dc.vy=Math.sin(bAng+kick)*bspd;
        dc._vertBounceCount=0;
      }
      dc.vx*=0.992; dc.vy*=0.992;
      const dv=Math.sqrt(dc.vx*dc.vx+dc.vy*dc.vy);
      if(dv>0.05) dc._lastAngle=Math.atan2(dc.vy,dc.vx);
      if(dv<idTop*0.55){ const ang=(dc._lastAngle!==undefined)?dc._lastAngle:Math.random()*Math.PI*2; dc.vx=Math.cos(ang)*idTop*0.5; dc.vy=Math.sin(ang)*idTop*0.5; }
      if(dv>idTop){ dc.vx=dc.vx/dv*idTop; dc.vy=dc.vy/dv*idTop; }
      const dEn=_findClosestEnemy(dc.team, dc.x, dc.y);
      if(dEn){
        dc._facingRight=(dEn.x-dc.x)>0;
        // VA vào địch → 60 dame (không có đòn đánh riêng nào khác)
        if(dc._hitCD<=0 && Math.hypot(dEn.x-dc.x,dEn.y-dc.y) < dc.size+dEn.size+_idReach(dc)){
          dEn.takeDamage(ID_DMG,{team:dc.team,x:dc.x,y:dc.y});
          dc._hitCD=40;
          playSample('infdoge_bonk',0.85);
        }
      }
      dc.x+=dc.vx; dc.y+=dc.vy;
      const dcD=0.85;
      const dcVert=Math.abs(dc.vx)<Math.abs(dc.vy)*0.6;
      if(dc.x-dc.size<0){ dc.x=dc.size; dc.vx=Math.abs(dc.vx)*dcD; dc.vy*=dcD; dc._vertBounceCount=0; dc._lastAngle=Math.atan2(dc.vy,dc.vx); }
      if(dc.x+dc.size>W){ dc.x=W-dc.size; dc.vx=-Math.abs(dc.vx)*dcD; dc.vy*=dcD; dc._vertBounceCount=0; dc._lastAngle=Math.atan2(dc.vy,dc.vx); }
      if(dc.y-dc.size<0){ dc.y=dc.size; dc.vy=Math.abs(dc.vy)*dcD; dc.vx*=dcD; if(dcVert) dc._vertBounceCount=(dc._vertBounceCount||0)+1; else dc._vertBounceCount=0; dc._lastAngle=Math.atan2(dc.vy,dc.vx); }
      if(dc.y+dc.size>H){ dc.y=H-dc.size; dc.vy=-Math.abs(dc.vy)*dcD; dc.vx*=dcD; if(dcVert) dc._vertBounceCount=(dc._vertBounceCount||0)+1; else dc._vertBounceCount=0; dc._lastAngle=Math.atan2(dc.vy,dc.vx); }
      _idTrySplit(dc, false);
    }
    // ── vẽ ──
    if(dc._idMito) continue;   // 🟠 đang tách kiểu slime: vẽ bằng _idMitoDraw
    ctx.save();
    if(dc.flash>0 && !_lowTier(dc)){ ctx.filter='brightness(3)'; }
    _drawUnitHpBar(dc);
    const dImg = _idImgFor(dc.owner.slotIdx, dc.maxHp) || avatarImgs[dc.owner.slotIdx];
    const dsz=dc.size;
    ctx.save(); ctx.translate(dc.x,dc.y);
    { // hướng nhìn dùng ĐÚNG công thức của Fighter — tôn trọng nút "Nhìn Trái / Nhìn Phải" trong Edit Character
      const _sfl=(dc._facingRight===false);
      const _fl=((dc.owner&&dc.owner.facingDefault)==='right') ? _sfl : !_sfl;
      if(_fl) ctx.scale(-1,1);
    }
    if(dImg && dImg.complete && dImg.naturalWidth>0){
      const crop=dImg._crop;
      let _dw,_dh,_sx,_sy,_sw,_sh;
      if(crop){ const asp=crop.sw/crop.sh; if(asp>=1){_dw=dsz*2;_dh=_dw/asp;}else{_dh=dsz*2;_dw=_dh*asp;} _sx=crop.sx;_sy=crop.sy;_sw=crop.sw;_sh=crop.sh; }
      else { const iw=dImg.naturalWidth||1, ih=dImg.naturalHeight||1, asp=iw/ih; if(asp>=1){_dw=dsz*2;_dh=_dw/asp;}else{_dh=dsz*2;_dw=_dh*asp;} _sx=0;_sy=0;_sw=iw;_sh=ih; }
      { const _tc=_teamColor(dc.team);
        ctx.save(); if(!_lowTier(dc)){ ctx.shadowColor=_tc; ctx.shadowBlur=(duoCtx||ffa3Ctx)?10:4; }
        _drawStickerOutline(dImg,_sx,_sy,_sw,_sh,_dw,_dh, Math.max(1.2, dsz*0.036)*((duoCtx||ffa3Ctx)?2.4:1), _tc);
        ctx.restore(); }
      ctx.drawImage(_stickerMask(dImg),_sx,_sy,_sw,_sh,-_dw/2,-_dh/2,_dw,_dh);
      if(_idPsn(dc) && !debuffVfxImgs.poison && _dw<=420 && _dh<=420){   // ☠️ dính độc: glow xanh lá bám quanh thân y như Fighter
        _outCtx.clearRect(0,0,_outCanvas.width,_outCanvas.height); _outCtx.globalCompositeOperation='source-over';
        _outCtx.drawImage(_stickerMask(dImg),_sx,_sy,_sw,_sh,0,0,_dw,_dh);
        _outCtx.globalCompositeOperation='source-in'; _outCtx.fillStyle='#76ff03'; _outCtx.fillRect(0,0,_dw,_dh); _outCtx.globalCompositeOperation='source-over';
        ctx.save(); ctx.globalAlpha=0.18+0.16*Math.abs(Math.sin(Date.now()/200)); ctx.shadowColor='#76ff03'; ctx.shadowBlur=14;
        ctx.drawImage(_outCanvas,0,0,_dw,_dh,-_dw/2,-_dh/2,_dw,_dh); ctx.restore(); }
    } else {
      ctx.font=`${Math.round(dsz*1.5)}px serif`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('🐕',0,0);
    }
    ctx.restore();
    if(dc.flash>0) ctx.filter='none';
    ctx.restore();
    { const _dz=dsz*2.4;   // 🔥☠️ hiệu ứng DOT y như thân gốc (Fighter): có ảnh VFX debuff thì dùng ảnh, không thì vẽ tay
      if(_idPsn(dc) && debuffVfxImgs.poison) _drawDebuffFX(debuffVfxImgs.poison, dc.x, dc.y, _dz);
      if((dc.burn||0)>0 || (dc._fdBurnFx||0)>0){ if(debuffVfxImgs.burn) _drawDebuffFX(debuffVfxImgs.burn, dc.x, dc.y, _dz); else _idBurnFlames(dc.x, dc.y+dsz*0.45, dsz, dc.burn>0?Math.min(1,dc.burn/20):1); }
      if((dc.stun||0)>0 && debuffVfxImgs.stun) _drawDebuffFX(debuffVfxImgs.stun, dc.x, dc.y-dsz*0.8, dsz*1.8); }
  }
  // ===== 🪓 THE GREAT MAGICSPELLER (Commenter Battle): BẢN SAO của chính nó — cầm rìu kim cương chém y thân chính =====
  // Di chuyển y hệt meme thường (ma sát + tự lấy đà theo _lastAngle + nảy tường + đá chống kẹt), KHÔNG có lực bám đuổi
  // (theo quy ước chung cho mọi triệu hồi CÓ MÁU). Vung rìu qua _mspSwingTick, rìu + vệt chém vẽ ở _mspDrawAxes().
  for(let mci=mspClones.length-1; mci>=0; mci--){
    const mc=mspClones[mci];
    if(mc.dead || mc.hp<=0){ if(mc.onDeath && !mc._dz){ mc._dz=1; try{ mc.onDeath(mc); }catch(e){} } spawnParticles(mc.x,mc.y,mc.ai?(mc.evil?'#ff1744':'#ffffff'):'#4dd0e1',10); mspClones.splice(mci,1); continue; }   // ⭐ quân con commenter đợt 25/11: onDeath (gubby nổ)
    if(battleFreezeTimer<=0){
      mc.burn=Math.max(0,(mc.burn||0)-1); mc.burnTickCD=Math.max(0,(mc.burnTickCD||0)-1);
      if(mc.burn>0 && mc.burnTickCD<=0 && mc.hp>0){ mc.takeDamage(mc._burnDmg||20, mc._burnSrc||null, false, true, '🔥', null); mc.burnTickCD=30; spawnParticles(mc.x,mc.y,'#ff7043',5,true); }
      if((mc.poisonTimer||0)>0){ mc.poisonTimer--; mc.poisonTickCD=Math.max(0,(mc.poisonTickCD||0)-1);
        if(mc.poisonTickCD<=0 && mc.hp>0){ mc.takeDamage(6*(mc.poisonStacks||1), mc._poisonSrc||null, false, true, '💀', null); mc.poisonTickCD=60; spawnPoisonParticles(mc.x,mc.y,3*(mc.poisonStacks||1)); }
        if(mc.poisonTimer<=0) mc.poisonStacks=0; }
      mc.stun=Math.max(0,(mc.stun||0)-1);
      if(mc.hp<=0) continue;
      for(const _t of ['_slowTimer','_iceSlowTimer','_maxwellSlowTimer','_droolSlowTimer','_cvSlowTimer','_pakistanSlowTimer','_sgSlowTimer','_depressDebuffTimer','_ldSawSlowT']) mc[_t]=Math.max(0,(mc[_t]||0)-1);
      const _slow = ((mc._slowTimer>0)?0.75:1) * ((mc._depressDebuffTimer>0)?0.8:1) * ((mc._iceSlowTimer>0)?0.75:1)
        * ((mc._maxwellSlowTimer>0)?0.75:1) * ((mc._droolSlowTimer>0)?0.75:1) * ((mc._cvSlowTimer>0)?0.75:1) * ((mc._ldSawSlowT>0)?LD_SLOW:1)
        * ((mc._pakistanSlowTimer>0)?0.75:1) * ((mc._sgSlowTimer>0)?0.75:1) * _soulSlowMul(mc) * _saSlowMul(mc);
      mc.flash=Math.max(0,mc.flash-1);
      const top=((mc.owner&&mc.owner.topSpeed)||5*MOVE_MULT)*_soloMoveMul()*_slow*(mc.spd||1);   // cùng tốc chạy với thân chính (kể cả hệ số tốc của chế độ)
      if((mc._vertBounceCount||0)>2){
        const bAng=mc._lastAngle||0, kick=(Math.random()<0.5?1:-1)*(Math.PI/9+Math.random()*Math.PI/9), bspd=Math.hypot(mc.vx,mc.vy)||top*0.5;
        mc.vx=Math.cos(bAng+kick)*bspd; mc.vy=Math.sin(bAng+kick)*bspd; mc._vertBounceCount=0;
      }
      mc.vx*=0.992; mc.vy*=0.992;
      const v=Math.hypot(mc.vx,mc.vy);
      if(v>0.05) mc._lastAngle=Math.atan2(mc.vy,mc.vx);
      const mEn=_findClosestEnemy(mc.team, mc.x, mc.y);
      if(mc.stun>0){ mc.vx*=0.85; mc.vy*=0.85; }
      else {
        if(v<top*0.55){ const ang=(mc._lastAngle!==undefined)?mc._lastAngle:Math.random()*Math.PI*2; mc.vx=Math.cos(ang)*top*0.5; mc.vy=Math.sin(ang)*top*0.5; }
        if(v>top){ mc.vx=mc.vx/v*top; mc.vy=mc.vy/v*top; }
        if(mEn) mc._facingRight=(mEn.x-mc.x)>0;
      }
      if(mc.ai) _fanMinionAI(mc, mEn); else _mspSwingTick(mc, mEn, mc, mc.stun>0);   // ⭐ quân con commenter: đụng là đánh · bản sao Magicspeller: vung rìu
      mc.x+=mc.vx; mc.y+=mc.vy;
      const D=0.85, vert=Math.abs(mc.vx)<Math.abs(mc.vy)*0.6;
      if(mc.x-mc.size<0){ mc.x=mc.size; mc.vx=Math.abs(mc.vx)*D; mc.vy*=D; mc._vertBounceCount=0; mc._lastAngle=Math.atan2(mc.vy,mc.vx); }
      if(mc.x+mc.size>W){ mc.x=W-mc.size; mc.vx=-Math.abs(mc.vx)*D; mc.vy*=D; mc._vertBounceCount=0; mc._lastAngle=Math.atan2(mc.vy,mc.vx); }
      if(mc.y-mc.size<0){ mc.y=mc.size; mc.vy=Math.abs(mc.vy)*D; mc.vx*=D; mc._vertBounceCount=vert?(mc._vertBounceCount||0)+1:0; mc._lastAngle=Math.atan2(mc.vy,mc.vx); }
      if(mc.y+mc.size>H){ mc.y=H-mc.size; mc.vy=-Math.abs(mc.vy)*D; mc.vx*=D; mc._vertBounceCount=vert?(mc._vertBounceCount||0)+1:0; mc._lastAngle=Math.atan2(mc.vy,mc.vx); }
    }
    ctx.save();
    if(mc.flash>0 && !_lowTier(mc)) ctx.filter='brightness(3)';
    _drawUnitHpBar(mc);
    _mspDrawCloneBall(mc);
    ctx.restore();
    if((mc.burn||0)>0 && debuffVfxImgs.burn) _drawDebuffFX(debuffVfxImgs.burn, mc.x, mc.y, mc.size*2);
    if((mc.poisonTimer||0)>0 && debuffVfxImgs.poison) _drawDebuffFX(debuffVfxImgs.poison, mc.x, mc.y, mc.size*2);
    if((mc.stun||0)>0 && debuffVfxImgs.stun) _drawDebuffFX(debuffVfxImgs.stun, mc.x, mc.y-mc.size*0.8, mc.size*1.8);
  }
  // ===== 😿 CRYING CAT TEAM: 2 thành viên còn lại + LIÊN KẾT NƯỚC MẮT =====
  // Di chuyển/đánh y hệt meme thường (ma sát + tự lấy đà theo _lastAngle + nảy tường + đá chống kẹt), theo đúng
  // quy ước chung cho mọi triệu hồi CÓ MÁU trong game.
  for(let cci=cryCats.length-1; cci>=0; cci--){
    const cc=cryCats[cci];
    const ccOwner=cc.owner;
    // 😿 MỘT thành viên gục (bị đánh chết, hoặc bị thân chính "ăn" khi đổi thân) → tiếng mèo buồn.
    // Nhánh dưới (chủ đã chết) là lúc CẢ ĐỘI tan nên không kêu, tránh 2-3 tiếng chồng lên nhau lúc thua.
    if(cc.dead || cc.hp<=0){
      spawnParticles(cc.x,cc.y,'#4fc3f7',10); _ccPlayMeow();
      cryCats.splice(cci,1);
      _ccOnMemberDown(ccOwner);      // buff mấy con còn lại, và nếu đây là con thứ 2 thì cả đội nổ luôn
      continue;
    }
    if(!ccOwner || ccOwner.dead){ spawnParticles(cc.x,cc.y,'#4fc3f7',8); cryCats.splice(cci,1); continue; }
    const ccEn=_findClosestEnemy(cc.team, cc.x, cc.y);
    if(battleFreezeTimer<=0){
      // 🔥☠️💫 DOT/DEBUFF Y HỆT MEME THẬT: mèo phụ Crying Cat trước đây có thể bị GÁN burn/poison/stun/slow
      // (Catvader đốt, rồng+lốc xoáy của The Unknown Guy, Fine Dog...) nhưng KHÔNG AI TỪNG ĐỌC LẠI mấy field
      // đó — vì vòng update riêng này (quân triệu hồi không đi qua Fighter.update()) chưa từng tick chúng.
      // Kết quả: "cháy"/"nhiễm độc" mãi mãi không mất máu, không bao giờ hết hiệu lực, chậm không bao giờ hồi tốc.
      cc.burn=Math.max(0,(cc.burn||0)-1);
      cc.burnTickCD=Math.max(0,(cc.burnTickCD||0)-1);
      if(cc.burn>0 && cc.burnTickCD<=0 && cc.hp>0){
        cc.takeDamage(cc._burnDmg||20, cc._burnSrc||null, false, true, '🔥', null);
        cc.burnTickCD=30;
        spawnParticles(cc.x,cc.y,'#ff7043',5,true);
      }
      if((cc.poisonTimer||0)>0){
        cc.poisonTimer--;
        cc.poisonTickCD=Math.max(0,(cc.poisonTickCD||0)-1);
        if(cc.poisonTickCD<=0 && cc.hp>0){
          cc.takeDamage(6*(cc.poisonStacks||1), cc._poisonSrc||null, false, true, '💀', null);
          cc.poisonTickCD=60;
          spawnPoisonParticles(cc.x,cc.y,3*(cc.poisonStacks||1));
        }
        if(cc.poisonTimer<=0) cc.poisonStacks=0;
      }
      cc.stun=Math.max(0,(cc.stun||0)-1);
      if(cc.hp<=0){ continue; } // vừa chết vì DOT — dọn xác ở đầu vòng lặp lần tới, khỏi vẽ/di chuyển thân đã chết
      // ❄️ SLOW chung — chuẩn hoá y hệt Fighter (mystery box/ice/Maxwell/Drooling/Catvader/Pakistan Guy/Smart Guy)
      for(const _t of ['_slowTimer','_iceSlowTimer','_maxwellSlowTimer','_droolSlowTimer','_cvSlowTimer','_pakistanSlowTimer','_sgSlowTimer','_depressDebuffTimer','_ldSawSlowT']) cc[_t]=Math.max(0,(cc[_t]||0)-1);
      const _ccSlowMult = ((cc._slowTimer>0)?0.75:1) * ((cc._depressDebuffTimer>0)?0.8:1) * ((cc._iceSlowTimer>0)?0.75:1)
        * ((cc._maxwellSlowTimer>0)?0.75:1) * ((cc._droolSlowTimer>0)?0.75:1) * ((cc._cvSlowTimer>0)?0.75:1) * ((cc._ldSawSlowT>0)?LD_SLOW:1)
        * ((cc._pakistanSlowTimer>0)?0.75:1) * ((cc._sgSlowTimer>0)?0.75:1) * _soulSlowMul(cc) * _saSlowMul(cc);
      cc.flash=Math.max(0,cc.flash-1); cc._atkCD=Math.max(0,(cc._atkCD||0)-1);
      const ccTop=(CHAR_DEFS.cryingcat.speed)*MOVE_MULT*_ccSlowMult;
      if((cc._vertBounceCount||0)>2){
        const bAng=cc._lastAngle||0;
        const kick=(Math.random()<0.5?1:-1)*(Math.PI/9+Math.random()*Math.PI/9);
        const bspd=Math.sqrt(cc.vx*cc.vx+cc.vy*cc.vy)||ccTop*0.5;
        cc.vx=Math.cos(bAng+kick)*bspd; cc.vy=Math.sin(bAng+kick)*bspd;
        cc._vertBounceCount=0;
      }
      cc.vx*=0.992; cc.vy*=0.992;
      const ccv=Math.sqrt(cc.vx*cc.vx+cc.vy*cc.vy);
      if(ccv>0.05) cc._lastAngle=Math.atan2(cc.vy,cc.vx);
      // 💫 CHOÁNG: đứng khựng lại y hệt Fighter — không hồi tốc, không đánh, chỉ ma sát tắt dần
      if(cc.stun>0){ cc.vx*=0.85; cc.vy*=0.85; }
      else {
      if(ccv<ccTop*0.55){ const ang=(cc._lastAngle!==undefined)?cc._lastAngle:Math.random()*Math.PI*2; cc.vx=Math.cos(ang)*ccTop*0.5; cc.vy=Math.sin(ang)*ccTop*0.5; }
      if(ccv>ccTop){ cc.vx=cc.vx/ccv*ccTop; cc.vy=cc.vy/ccv*ccTop; }
      if(ccEn){
        const cdx=ccEn.x-cc.x, cdy=ccEn.y-cc.y, cdist=Math.sqrt(cdx*cdx+cdy*cdy)||1;
        cc._facingRight = cdx>0;
        // ⚠️ KHÔNG có lực kéo về phía địch. Di chuyển y hệt meme thường: lang thang theo quán tính, nảy tường,
        // đá chống kẹt — va vào địch thì mới đánh. Thêm lực bám đuổi là thành bot lao thẳng, đã bị bác bỏ.
        if(cc._atkCD<=0){
          // chạm con nào là con đó mất máu, giống hệt thân chính
          let _ccTrung=false;
          const _ccDanh=(u)=>{
            if(!u || u.dead || u.team===cc.team || (u.hp!==undefined && u.hp<=0)) return;
            if(Math.hypot(u.x-cc.x, u.y-cc.y) >= cc.size+u.size+MELEE_REACH) return;
            u.takeDamage(40, {team:cc.team, x:cc.x, y:cc.y});
            _hitParticles(u.x,u.y,'#4fc3f7',6,false,true);
            _ccTrung=true;
          };
          for(const _f of fighters) _ccDanh(_f);
          for(const _arr of _hpSummonArrays()) for(const _u of _arr){ if(_u!==cc) _ccDanh(_u); }
          if(_ccTrung){ playSample('punch1',0.5); cc._atkCD=48; cc.flash=6; addShake(3,5); }
        }
      }
      }
      cc.x+=cc.vx; cc.y+=cc.vy;
      const ccD=0.85;
      const ccVert=Math.abs(cc.vx)<Math.abs(cc.vy)*0.6;
      if(cc.x-cc.size<0){ cc.x=cc.size; cc.vx=Math.abs(cc.vx)*ccD; cc.vy*=ccD; cc._vertBounceCount=0; cc._lastAngle=Math.atan2(cc.vy,cc.vx); }
      if(cc.x+cc.size>W){ cc.x=W-cc.size; cc.vx=-Math.abs(cc.vx)*ccD; cc.vy*=ccD; cc._vertBounceCount=0; cc._lastAngle=Math.atan2(cc.vy,cc.vx); }
      if(cc.y-cc.size<0){ cc.y=cc.size; cc.vy=Math.abs(cc.vy)*ccD; cc.vx*=ccD; if(ccVert) cc._vertBounceCount=(cc._vertBounceCount||0)+1; else cc._vertBounceCount=0; cc._lastAngle=Math.atan2(cc.vy,cc.vx); }
      if(cc.y+cc.size>H){ cc.y=H-cc.size; cc.vy=-Math.abs(cc.vy)*ccD; cc.vx*=ccD; if(ccVert) cc._vertBounceCount=(cc._vertBounceCount||0)+1; else cc._vertBounceCount=0; cc._lastAngle=Math.atan2(cc.vy,cc.vx); }
    }
    // vẽ: thanh máu + số máu (đúng quy ước chung) rồi tới ảnh thành viên
    ctx.save();
    if(cc.flash>0 && !_lowTier(cc)){ ctx.filter='brightness(3)'; }
    _drawUnitHpBar(cc);
    const ccImg = (cc.memberIdx===1 ? skill1AvatarImgs[ccOwner.slotIdx] : skill2AvatarImgs[ccOwner.slotIdx]) || avatarImgs[ccOwner.slotIdx];
    const ccsz=cc.size;
    ctx.save(); ctx.translate(cc.x,cc.y);
    if(cc._facingRight===false) ctx.scale(-1,1);
    if(ccImg && ccImg.complete && ccImg.naturalWidth>0){
      const crop=ccImg._crop;
      let _dw,_dh,_sx,_sy,_sw,_sh;
      if(crop){ const asp=crop.sw/crop.sh; if(asp>=1){_dw=ccsz*2;_dh=_dw/asp;}else{_dh=ccsz*2;_dw=_dh*asp;} _sx=crop.sx;_sy=crop.sy;_sw=crop.sw;_sh=crop.sh; }
      else { const iw=ccImg.naturalWidth||1, ih=ccImg.naturalHeight||1, asp=iw/ih; if(asp>=1){_dw=ccsz*2;_dh=_dw/asp;}else{_dh=ccsz*2;_dw=_dh*asp;} _sx=0;_sy=0;_sw=iw;_sh=ih; }
      // viền màu team — 3 con đều phải có, y như mọi meme khác
      { const _tc=_teamColor(cc.team);
        ctx.save(); if(!_lowTier(cc)){ ctx.shadowColor=_tc; ctx.shadowBlur=(duoCtx||ffa3Ctx)?10:4; }
        _drawStickerOutline(ccImg,_sx,_sy,_sw,_sh,_dw,_dh, Math.max(1.2, ccsz*0.036)*((duoCtx||ffa3Ctx)?2.4:1), _tc);
        ctx.restore(); }
      ctx.drawImage(_stickerMask(ccImg),_sx,_sy,_sw,_sh,-_dw/2,-_dh/2,_dw,_dh);
    } else {
      ctx.font=`${Math.round(ccsz*1.5)}px serif`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('😿',0,0);
    }
    ctx.restore();
    if(cc.flash>0) ctx.filter='none';
    // 🔥☠️💫 VFX debuff — y hệt Fighter (xem block draw() gần _drawUnitHpBar): trước đây mèo phụ không có
    // dòng vẽ này nên dù ĐÃ tick dame (sau khi sửa ở trên) thì người xem cũng không thấy dấu hiệu gì trên người nó.
    if((cc.burn||0)>0 && debuffVfxImgs.burn) _drawDebuffFX(debuffVfxImgs.burn, cc.x, cc.y, ccsz*2);
    if((cc.poisonTimer||0)>0 && debuffVfxImgs.poison) _drawDebuffFX(debuffVfxImgs.poison, cc.x, cc.y, ccsz*2);
    if((cc.stun||0)>0 && debuffVfxImgs.stun) _drawDebuffFX(debuffVfxImgs.stun, cc.x, cc.y-ccsz*0.8, ccsz*1.8);
    ctx.restore();
  }
  // ── LIÊN KẾT NƯỚC MẮT + HỒI MÁU KHI 2 THÀNH VIÊN VA NHAU ──
  // Gom theo TỪNG chủ (2vs2/3-Way có thể có nhiều đội Crying Cat cùng lúc), nối vòng qua cả 3 thân.
  if(cryCats.length){
    const _ccOwners=[];
    for(const c of cryCats){ if(c.owner && !c.owner.dead && _ccOwners.indexOf(c.owner)<0) _ccOwners.push(c.owner); }
    for(const own of _ccOwners){
      const _mem=[own].concat(cryCats.filter(c=>c.owner===own && !c.dead && c.hp>0));
      if(_mem.length<2) continue;
      if(battleFreezeTimer<=0){
        // 💧 HỒI MÁU: 2 thành viên chạm nhau → mỗi con +25 máu. Có nhịp nghỉ riêng cho từng cặp, nếu không
        // 2 con nằm đè nhau sẽ hồi mỗi tick (đầy máu tức thì).
        own._ccHealCD=own._ccHealCD||{};
        for(let a=0;a<_mem.length;a++) for(let b=a+1;b<_mem.length;b++){
          const A=_mem[a], B=_mem[b];
          const _key=a+'-'+b;
          own._ccHealCD[_key]=Math.max(0,(own._ccHealCD[_key]||0)-1);
          if(own._ccHealCD[_key]>0) continue;
          const _d=Math.hypot(B.x-A.x,B.y-A.y);
          if(_d>A.size+B.size+8) continue;   // +8 = biên chạm; xem ghi chú ở trên
          own._ccHealCD[_key]=30;
          for(const U of [A,B]){
            const _mx=U.maxHp||U.maxHealth||CHAR_DEFS.cryingcat.hp;
            U.hp=Math.min(_mx,U.hp+25);
            _healFloat(U.x,U.y,U.size,25,U); // hiện cả khi đang đầy máu
          }
          spawnParticles((A.x+B.x)/2,(A.y+B.y)/2,'#81d4fa',8);
        }
        // 💧 SỢI LIÊN KẾT gây dame: địch chạm vào đoạn nối bất kỳ → 50 dame mỗi 0.5s + làm chậm.
        // Nhịp nghỉ ghim TRÊN NẠN NHÂN nên đứng giữa 2 sợi cũng chỉ ăn 1 nhịp, không cộng dồn.
        const _LINK_W=9;
        const _vics=fighters.filter(f=>f.team!==own.team && !f.dead);
        for(const _arr of _hpSummonArrays()) for(const u of _arr){ if(u.team!==own.team && !u.dead && u.hp>0) _vics.push(u); }
        for(const v of _vics){
          v._ccLinkCD=Math.max(0,(v._ccLinkCD||0)-1);
          if(v._ccLinkCD>0) continue;
          let _touch=false;
          for(let a=0;a<_mem.length && !_touch;a++){
            const A=_mem[a], B=_mem[(a+1)%_mem.length];
            if(A===B) continue;
            const _ex=B.x-A.x, _ey=B.y-A.y;
            const _len2=_ex*_ex+_ey*_ey;
            let _t=_len2>0 ? ((v.x-A.x)*_ex+(v.y-A.y)*_ey)/_len2 : 0;
            _t=Math.max(0,Math.min(1,_t));
            const _px=A.x+_ex*_t, _py=A.y+_ey*_t;
            if(Math.hypot(v.x-_px,v.y-_py) < v.size+_LINK_W) _touch=true;
          }
          if(!_touch) continue;
          v._ccLinkCD=30;                                   // 0.5s
          v.takeDamage(50, own);
          v._slowTimer=Math.max(v._slowTimer||0, 45);
          _hitParticles(v.x,v.y,'#4fc3f7',5,false,true);
        }
      }
      // vẽ sợi nước mắt: nét cong nhẹ, lấp lánh chạy dọc — không gradient, không shadowBlur
      // ✨ SỢI NƯỚC MẮT PHÁT SÁNG: 3 lượt vẽ chồng ở chế độ 'lighter' (rộng-mờ → vừa → lõi trắng mảnh) — cộng sáng
      // dồn vào giữa nên ra đúng chất glow toả, mà KHÔNG cần gradient hay shadowBlur (2 thứ đắt nhất, xem Calm Dog).
      // Sợi nối từ MÉP avatar chứ không từ tâm — cắt bớt mỗi đầu đúng bán kính thân con đó.
      ctx.save();
      ctx.lineCap='round';
      ctx.globalCompositeOperation='lighter';
      const _sh=Date.now()/260;
      const _pulse=0.86+0.14*Math.sin(Date.now()/230);
      const _lay=[{w:13,a:0.16,c:'#0288d1'},{w:7,a:0.34,c:'#4fc3f7'},{w:2.6,a:0.9,c:'#e1f5fe'}];
      for(let a=0;a<_mem.length;a++){
        const A=_mem[a], B=_mem[(a+1)%_mem.length];
        if(A===B) continue;
        const _vx=B.x-A.x, _vy=B.y-A.y, _vd=Math.hypot(_vx,_vy)||1;
        const _ux=_vx/_vd, _uy=_vy/_vd;
        const _rA=A.size*0.88, _rB=B.size*0.88;      // mép thân
        if(_vd<=_rA+_rB+2) continue;                  // 2 con đang chồng nhau → không còn đoạn nào để vẽ
        const _ax=A.x+_ux*_rA, _ay=A.y+_uy*_rA;
        const _bx2=B.x-_ux*_rB, _by2=B.y-_uy*_rB;
        for(const L of _lay){
          ctx.globalAlpha=L.a*_pulse; ctx.strokeStyle=L.c; ctx.lineWidth=L.w;
          ctx.beginPath(); ctx.moveTo(_ax,_ay); ctx.lineTo(_bx2,_by2); ctx.stroke();
        }
        // giọt nước mắt chạy dọc sợi, cũng phát sáng
        const _dx=_bx2-_ax, _dy=_by2-_ay;
        for(let _k=0;_k<3;_k++){
          const _tt=((_sh+_k*0.33+a*0.17)%1);
          const _px=_ax+_dx*_tt, _py=_ay+_dy*_tt;
          ctx.globalAlpha=0.35; ctx.fillStyle='#4fc3f7';
          ctx.beginPath(); ctx.arc(_px,_py,5.2,0,Math.PI*2); ctx.fill();
          ctx.globalAlpha=0.95; ctx.fillStyle='#e1f5fe';
          ctx.beginPath(); ctx.arc(_px,_py,2.2,0,Math.PI*2); ctx.fill();
        }
      }
      ctx.restore();
    }
  }
  // 😿 CRYING CAT CÒN 1 MÌNH: vẽ sợi nước mắt nối tới địch đang dính — TÁI DÙNG y hệt phong cách 3 lớp glow ở
  // trên (chỉ đổi đầu B từ "thân đồng đội" sang "địch"), để cảm giác vẫn là "sợi nước mắt" quen thuộc.
  if(battleFreezeTimer<=0){
    for(const _cc of fighters){
      if(_cc.type!=='cryingcat' || _cc.dead || !_cc._ccAlone) continue;
      const _lt=_cc._ccLinkTarget;
      if(!_lt || (_cc._ccLinkT||0)<=0 || _lt.dead || (_lt.hp!==undefined && _lt.hp<=0)) continue;
      const _vx=_lt.x-_cc.x, _vy=_lt.y-_cc.y, _vd=Math.hypot(_vx,_vy)||1;
      const _ux=_vx/_vd, _uy=_vy/_vd;
      const _rA=_cc.size*0.88, _rB=_lt.size*0.88;
      if(_vd<=_rA+_rB+2) continue;
      const _ax=_cc.x+_ux*_rA, _ay=_cc.y+_uy*_rA;
      const _bx2=_lt.x-_ux*_rB, _by2=_lt.y-_uy*_rB;
      ctx.save();
      ctx.lineCap='round';
      ctx.globalCompositeOperation='lighter';
      const _sh=Date.now()/260;
      const _pulse=0.86+0.14*Math.sin(Date.now()/230);
      const _lay=[{w:13,a:0.16,c:'#0288d1'},{w:7,a:0.34,c:'#4fc3f7'},{w:2.6,a:0.9,c:'#e1f5fe'}];
      for(const L of _lay){
        ctx.globalAlpha=L.a*_pulse; ctx.strokeStyle=L.c; ctx.lineWidth=L.w;
        ctx.beginPath(); ctx.moveTo(_ax,_ay); ctx.lineTo(_bx2,_by2); ctx.stroke();
      }
      const _dx=_bx2-_ax, _dy=_by2-_ay;
      for(let _k=0;_k<3;_k++){
        const _tt=((_sh+_k*0.33)%1);
        const _px=_ax+_dx*_tt, _py=_ay+_dy*_tt;
        ctx.globalAlpha=0.35; ctx.fillStyle='#4fc3f7';
        ctx.beginPath(); ctx.arc(_px,_py,5.2,0,Math.PI*2); ctx.fill();
        ctx.globalAlpha=0.95; ctx.fillStyle='#e1f5fe';
        ctx.beginPath(); ctx.arc(_px,_py,2.2,0,Math.PI*2); ctx.fill();
      }
      ctx.restore();
    }
  }
  // ⭐ COMMENTER BATTLE — henrry13devotina: tia laser khoá mục tiêu, TÁI DÙNG y hệt phong cách sợi nước mắt
  // 3 lớp glow của Crying Cat ở trên, chỉ đổi màu ĐỎ và cỡ dày gấp đôi cho ra chất "laser" thay vì "nước mắt".
  if(battleFreezeTimer<=0){
    for(const _hl of fighters){
      if(!fanCtx || _hl._fanSkillKey!=='henrry13devotina' || _hl.dead) continue;
      const _lt=_hl._hlTarget;
      if(!_lt || _lt.dead || (_lt.hp!==undefined && _lt.hp<=0)) continue;
      const _vx=_lt.x-_hl.x, _vy=_lt.y-_hl.y, _vd=Math.hypot(_vx,_vy)||1;
      const _ux=_vx/_vd, _uy=_vy/_vd;
      const _rA=_hl.size*0.88, _rB=_lt.size*0.88;
      if(_vd<=_rA+_rB+2) continue;
      const _ax=_hl.x+_ux*_rA, _ay=_hl.y+_uy*_rA;
      const _bx2=_lt.x-_ux*_rB, _by2=_lt.y-_uy*_rB;
      ctx.save();
      ctx.lineCap='round';
      ctx.globalCompositeOperation='lighter';
      const _sh=Date.now()/260;
      const _pulse=0.86+0.14*Math.sin(Date.now()/230);
      const _lay=[{w:26,a:0.16,c:'#7f0000'},{w:14,a:0.34,c:'#ff1744'},{w:5.2,a:0.9,c:'#ffcdd2'}]; // gấp đôi cỡ sợi nước mắt gốc, đổi tông đỏ
      for(const L of _lay){
        ctx.globalAlpha=L.a*_pulse; ctx.strokeStyle=L.c; ctx.lineWidth=L.w;
        ctx.beginPath(); ctx.moveTo(_ax,_ay); ctx.lineTo(_bx2,_by2); ctx.stroke();
      }
      const _dx=_bx2-_ax, _dy=_by2-_ay;
      for(let _k=0;_k<3;_k++){
        const _tt=((_sh+_k*0.33)%1);
        const _px=_ax+_dx*_tt, _py=_ay+_dy*_tt;
        ctx.globalAlpha=0.35; ctx.fillStyle='#ff1744';
        ctx.beginPath(); ctx.arc(_px,_py,10.4,0,Math.PI*2); ctx.fill();
        ctx.globalAlpha=0.95; ctx.fillStyle='#ffcdd2';
        ctx.beginPath(); ctx.arc(_px,_py,4.4,0,Math.PI*2); ctx.fill();
      }
      ctx.restore();
    }
  }
  // 👁️ MR. FOLK — 2 tia laze VÀNG bắn thẳng từ 2 con mắt vào mục tiêu đang khoá. Dùng lại đúng kiểu vẽ 3 lớp
  // glow + hạt chạy dọc tia của henrry13devotina ở trên, chỉ đổi tông ĐỎ sang VÀNG và bắn thành 2 tia song song
  // (mỗi mắt 1 tia) thay vì 1 tia từ giữa thân.
  if(battleFreezeTimer<=0){
    for(const _mf of fighters){
      if(_mf.type!=='aliencat' || _mf.dead) continue;
      const _mt=_mf._mfTarget;
      if(!_mt || _mt.dead || (_mt.hp!==undefined && _mt.hp<=0)) continue;
      const _eyes=_mf._mfEyes;
      if(!_eyes || !_eyes.length) continue;
      ctx.save();
      ctx.lineCap='round';
      ctx.globalCompositeOperation='lighter';
      const _sh=Date.now()/260;
      const _pulse=0.86+0.14*Math.sin(Date.now()/230);
      // ⚠️ blend 'lighter' CỘNG màu, nên lõi càng sáng/càng ngả trắng thì 3 lớp chồng lên nhau ra TRẮNG XOÁ,
      // mất hẳn chất vàng. Giữ kênh XANH LAM thấp ở mọi lớp (lõi #ffd54f, giữa #ffb300) thì cộng lại vẫn
      // ra vàng rực đúng ý.
      const _lay=[{w:12,a:0.18,c:'#6b3f00'},{w:6.4,a:0.45,c:'#ffb300'},{w:2.4,a:0.7,c:'#ffd54f'}];
      for(const _ey of _eyes){
        const _vx=_mt.x-_ey.x, _vy=_mt.y-_ey.y, _vd=Math.hypot(_vx,_vy)||1;
        const _ux=_vx/_vd, _uy=_vy/_vd;
        // chiếu THẲNG vào giữa người địch (trước đây dừng lại cách thân 1 khoảng _rB nên nhìn như bắn trượt)
        if(_vd<=4) continue;
        const _bx2=_mt.x, _by2=_mt.y;
        for(const L of _lay){
          ctx.globalAlpha=L.a*_pulse; ctx.strokeStyle=L.c; ctx.lineWidth=L.w;
          ctx.beginPath(); ctx.moveTo(_ey.x,_ey.y); ctx.lineTo(_bx2,_by2); ctx.stroke();
        }
        const _dx=_bx2-_ey.x, _dy=_by2-_ey.y;
        for(let _k=0;_k<3;_k++){
          const _tt=((_sh+_k*0.33)%1);
          const _px=_ey.x+_dx*_tt, _py=_ey.y+_dy*_tt;
          ctx.globalAlpha=0.35; ctx.fillStyle='#ffa000';
          ctx.beginPath(); ctx.arc(_px,_py,6.0,0,Math.PI*2); ctx.fill();
          ctx.globalAlpha=0.8; ctx.fillStyle='#ffd54f';
          ctx.beginPath(); ctx.arc(_px,_py,2.6,0,Math.PI*2); ctx.fill();
        }
        // chấm sáng ngay tại hốc mắt cho ra cảm giác mắt đang phát sáng
        ctx.globalAlpha=0.85; ctx.fillStyle='#ffd54f';
        ctx.beginPath(); ctx.arc(_ey.x,_ey.y,3.4,0,Math.PI*2); ctx.fill();
      }
      ctx.restore();
    }
  }
  // ⭐ COMMENTER BATTLE — tanphamnhat969: lao móc + dây xích bay ở TOẠ ĐỘ THẾ GIỚI THẬT → vẽ ở đây (không dùng draw(f,s)).
  //    Chỉ VẼ nên chạy cả lúc khựng hình trúng đòn (battleFreezeTimer) — chặn lại thì lao đang bay chớp mất mỗi cú trúng.
  {
    for(const _ts of fighters){
      if(!fanCtx || _ts._fanSkillKey!=='tanphamnhat969' || _ts.dead) continue;
      for(const h of (_ts._tsHarpoons||[])){
        const a=(h.stuck||h.ret) ? Math.atan2(h.y-_ts.y,h.x-_ts.x) : h.ang;
        _tsDrawHarpoon(_ts, h.x, h.y, a, h.mul>1, true);
      }
      if(_ts._tsLunge){ const L=_ts._tsLunge, r=_ts.size+30;   // đang lao: cầm ngang cây lao chĩa thẳng về phía trước
        _tsDrawHarpoon(_ts, _ts.x+Math.cos(L.ang)*r, _ts.y+Math.sin(L.ang)*r, L.ang, L.mul>1, false); }
    }
  }
  _fanWorld();   // ⭐ commenter đợt 25/11: kiếm ném, comment bay, bom chữ C, kính, tia, nắm đấm (toạ độ thế giới)
  // ⭐ COMMENTER BATTLE — firdhansnowboarder: vệt tuyết + bóng tuyết đang bay đều nằm ở TOẠ ĐỘ THẾ GIỚI THẬT
  // (f._fsTrail/f._fsBalls, xem tick()) nên PHẢI vẽ ở đây — draw(f,s) chạy trong transform local của con f,
  // dùng draw(f,s) cho thứ ở xa thân nó là toạ độ bị lệch/nhân đôi transform (xem quy ước ở đầu FAN_SKILLS).
  if(battleFreezeTimer<=0){
    for(const _fs of fighters){
      if(!fanCtx || _fs._fanSkillKey!=='firdhansnowboarder' || _fs.dead) continue;
      // ❄️ VỆT LIỀN — nối các điểm bằng NÉT (đầu/khớp tròn) thay vì từng vòng tròn rời rạc, đúng kỹ thuật
      // vệt dãi Wet Cat (_drlStampPuddle): 2 điểm dash liên tiếp chỉ cách nhau 3 tick nên tuổi gần như nhau,
      // nối bằng đoạn thẳng riêng cho mỗi cặp điểm là liền mạch, không lộ mối nối như vẽ chồng vòng tròn.
      // ❄️ VẾT VÁN TRƯỢT CARVE TRÊN TUYẾT — vẽ theo LỚP thay vì 1 vạch dày phẳng lì (bản cũ: 1 nét 64px
      // alpha đều, viền cứng, nhìn như miếng băng dán lên sàn):
      //   1) nền tuyết tơi: 2 lớp rộng, mờ, mép mềm dần   2) rãnh ván lõm ở giữa, sẫm hơn
      //   3) 2 gờ tuyết bị hất lên 2 bên mép              4) hạt tuyết lấp lánh rải dọc vệt
      // Mỗi đoạn tự lệch bề rộng theo hàm sin của chỉ số điểm → mép vệt gợn tự nhiên, không thẳng đơ.
      const _trail=_fs._fsTrail||[];
      if(_trail.length>1){
        ctx.save();
        ctx.lineCap='round'; ctx.lineJoin='round';
        const _seg=(w,col,al)=>{
          for(let _ti=1;_ti<_trail.length;_ti++){
            const pa=_trail[_ti-1], pb=_trail[_ti];
            const _life=Math.max(0,1-(tick-pb.t)/300);
            if(_life<=0) continue;
            const _wob=1+Math.sin(_ti*1.7)*0.12;                 // mép gợn nhẹ
            ctx.globalAlpha=_life*al; ctx.strokeStyle=col; ctx.lineWidth=w*_wob;
            ctx.beginPath(); ctx.moveTo(pa.x,pa.y); ctx.lineTo(pb.x,pb.y); ctx.stroke();
          }
        };
        ctx.shadowColor='rgba(180,230,255,0.85)'; ctx.shadowBlur=18;
        _seg(66,'#dff2ff',0.18);          // 1) quầng tuyết bột ngoài cùng
        ctx.shadowBlur=8;
        _seg(46,'#f2fbff',0.34);          // 1) thân vệt tuyết
        ctx.shadowBlur=0;
        _seg(14,'#a8d6ef',0.30);          // 2) rãnh ván lõm giữa vệt (sẫm hơn nền tuyết)
        // 3) 2 gờ tuyết hất lên ở 2 mép — lệch vuông góc so với hướng trượt
        for(const _off of [-24, 24]){
          for(let _ti=1;_ti<_trail.length;_ti++){
            const pa=_trail[_ti-1], pb=_trail[_ti];
            const _life=Math.max(0,1-(tick-pb.t)/300);
            if(_life<=0) continue;
            const _dx=pb.x-pa.x, _dy=pb.y-pa.y, _d=Math.hypot(_dx,_dy)||1;
            const _nx=-_dy/_d*_off, _ny=_dx/_d*_off;
            ctx.globalAlpha=_life*0.5; ctx.strokeStyle='#ffffff'; ctx.lineWidth=5+Math.sin(_ti*2.3)*1.5;
            ctx.beginPath(); ctx.moveTo(pa.x+_nx,pa.y+_ny); ctx.lineTo(pb.x+_nx,pb.y+_ny); ctx.stroke();
          }
        }
        // 4) hạt tuyết lấp lánh — vị trí cố định theo chỉ số điểm (không nhảy loạn mỗi frame), nhấp nháy theo thời gian
        for(let _ti=1;_ti<_trail.length;_ti++){
          const pb=_trail[_ti];
          const _life=Math.max(0,1-(tick-pb.t)/300);
          if(_life<=0) continue;
          for(let _k=0;_k<2;_k++){
            const _sd=Math.sin(_ti*12.9898+_k*78.233)*43758.5453; const _r1=_sd-Math.floor(_sd);
            const _sd2=Math.sin(_ti*39.346+_k*11.135)*24634.6345; const _r2=_sd2-Math.floor(_sd2);
            const _tw=0.45+0.55*Math.abs(Math.sin(Date.now()/380+_ti+_k*2.1));
            ctx.globalAlpha=_life*_tw*0.85; ctx.fillStyle='#ffffff';
            ctx.beginPath(); ctx.arc(pb.x+(_r1-0.5)*58, pb.y+(_r2-0.5)*58, 1.2+_r1*1.6, 0, Math.PI*2); ctx.fill();
          }
        }
        ctx.restore();
      }
      for(const b of (_fs._fsBalls||[])){
        ctx.save();
        ctx.fillStyle='#e1f5fe'; ctx.strokeStyle='#81d4fa'; ctx.lineWidth=1.4;
        ctx.beginPath(); ctx.arc(b.x,b.y,b.size,0,Math.PI*2); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
    }
  }
  for(let cki=capybaraKnives.length-1; cki>=0; cki--){
    const ck=capybaraKnives[cki];
    const ckOwner=ck.owner;
    if(ck.dead || ck.hp<=0){
      // mất con này → chủ vĩnh viễn hết cửa hợp lại, phải đánh nốt trận ở dạng 1 con 200 máu
      if(ckOwner && !ckOwner.dead) ckOwner._cbLostBody=true;
      spawnParticles(ck.x,ck.y,'#5d4037',10);
      capybaraKnives.splice(cki,1);
      continue;
    }
    if(!ckOwner || ckOwner.dead || ckOwner._cbFused){
      // chủ đã chết hoặc đã dung hợp → không còn lý do tồn tại riêng
      spawnParticles(ck.x,ck.y,'#5d4037',8);
      capybaraKnives.splice(cki,1);
      continue;
    }
    const ckEn=fighters.find(f=>f.team!==ck.team && !f.dead);
    if(battleFreezeTimer<=0 && !_fkHoDung(ck)){
      ck.flash=Math.max(0,ck.flash-1); ck._throwCD=Math.max(0,(ck._throwCD||0)-1);
      const ckTopSpeed=(CHAR_DEFS.capybara.speed)*MOVE_MULT;   // đúng tốc độ của meme thường, không ghim cứng
      if((ck._vertBounceCount||0)>2){
        const bAng=ck._lastAngle||0;
        const kick=(Math.random()<0.5?1:-1)*(Math.PI/9+Math.random()*Math.PI/9);
        const bspd=Math.sqrt(ck.vx*ck.vx+ck.vy*ck.vy)||ckTopSpeed*0.5;
        ck.vx=Math.cos(bAng+kick)*bspd; ck.vy=Math.sin(bAng+kick)*bspd;
        ck._vertBounceCount=0;
      }
      // 🧲 1s CHÓT trước khi dung hợp: bị hút ngược về phía chủ, không nảy lang thang nữa (xem khối tương ứng
      // bên thân Fighter — 2 bên cùng lao vào ĐIỂM GIỮA nên gặp nhau đúng giữa đường).
      if(ckOwner._cbSucking && ckOwner._cbSuckTo && ck._cbSuckFrom){
        const _T=ckOwner._cbSuckTo, _F=ck._cbSuckFrom;
        const _sp=1-Math.max(0,ckOwner._cbRejoinT||0)/CB_SUCK_T, _ez=_sp*_sp;
        const _mx=_T.x, _my=_T.y;
        ck.vx=(_T.x-_F.x)*0.02; ck.vy=(_T.y-_F.y)*0.02;
        ck.x=_F.x+(_T.x-_F.x)*_ez; ck.y=_F.y+(_T.y-_F.y)*_ez;
        if(tick%2===0){
          const _ta=Math.atan2(ck.y-_my,ck.x-_mx)+(Math.random()-0.5)*0.8;
          particles.push({ x:ck.x+Math.cos(_ta)*ck.size*0.9, y:ck.y+Math.sin(_ta)*ck.size*0.9,
            vx:Math.cos(_ta)*2.2, vy:Math.sin(_ta)*2.2, color:'#c9a86a', gravity:0,
            life:12+Math.random()*8, maxLife:20, size:1.4+Math.random()*2.2 });
        }
        if((ck._splitFx||0)>0) ck._splitFx--;
        ck._nearEnemy=false;
        if(ckEn) ck._facingRight=(ckEn.x-ck.x)>0;
        _cbDrawKnife(ck,ckOwner); continue;
      }
      ck.vx*=0.992; ck.vy*=0.992;
      const ckv=Math.sqrt(ck.vx*ck.vx+ck.vy*ck.vy);
      if(ckv>0.05) ck._lastAngle=Math.atan2(ck.vy,ck.vx);
      if(ckv<ckTopSpeed*0.55){ const ang=(ck._lastAngle!==undefined)?ck._lastAngle:Math.random()*Math.PI*2; ck.vx=Math.cos(ang)*ckTopSpeed*0.5; ck.vy=Math.sin(ang)*ckTopSpeed*0.5; }
      if(ckv>ckTopSpeed){ ck.vx=ck.vx/ckv*ckTopSpeed; ck.vy=ck.vy/ckv*ckTopSpeed; }
      // 🔪 CON CẦM DAO (ô ảnh phụ): thân DUY NHẤT còn đòn đánh ở dạng tách. Địch vào tầm là rung người lên
      // như đang vung dao, tới nhịp thì chém 45 dame kèm VFX Slash 3.
      if((ck._splitFx||0)>0) ck._splitFx--;
      ck._nearEnemy=false;
      if(ckEn){
        const _cdx=ckEn.x-ck.x, _cdy=ckEn.y-ck.y, _cd=Math.sqrt(_cdx*_cdx+_cdy*_cdy)||1;
        ck._facingRight = _cdx>0;
        ck._nearEnemy = _cd<(ck.size+ckEn.size+22);
        if(ck._throwCD<=0 && _cd<(ck.size+ckEn.size+16)){
          ckEn.takeDamage(45, {team:ck.team, x:ck.x, y:ck.y});
          ck._throwCD=48; ck.flash=6;
          // cơ chế góc y hệt Bibilabu: VFX xuất phát từ RÌA thân về phía địch, CHỈ lật ngang theo hướng quay mặt
          const _cbDir = (ckEn.x<ck.x) ? -1 : 1;
          playVFX(getLibVfxImg('Slash 3'), ck.x+_cbDir*ck.size*0.9, ck.y, 0, ck.size*3.0, null, {durFrames:18, flipX:_cbDir<0});
          addShake(4,7); _hitParticles(ckEn.x,ckEn.y,'#b0bec5',6);
          playSample('punch1',0.6);
        }
      }
      ck.x+=ck.vx; ck.y+=ck.vy;
      const ckcD=0.85;
      const ckIsVertBounce=Math.abs(ck.vx)<Math.abs(ck.vy)*0.6;
      if(ck.x-ck.size<0){ ck.x=ck.size; ck.vx=Math.abs(ck.vx)*ckcD; ck.vy*=ckcD; ck._vertBounceCount=0; ck._lastAngle=Math.atan2(ck.vy,ck.vx); }
      if(ck.x+ck.size>W){ ck.x=W-ck.size; ck.vx=-Math.abs(ck.vx)*ckcD; ck.vy*=ckcD; ck._vertBounceCount=0; ck._lastAngle=Math.atan2(ck.vy,ck.vx); }
      if(ck.y-ck.size<0){ ck.y=ck.size; ck.vy=Math.abs(ck.vy)*ckcD; ck.vx*=ckcD; if(ckIsVertBounce) ck._vertBounceCount=(ck._vertBounceCount||0)+1; else ck._vertBounceCount=0; ck._lastAngle=Math.atan2(ck.vy,ck.vx); }
      if(ck.y+ck.size>H){ ck.y=H-ck.size; ck.vy=-Math.abs(ck.vy)*ckcD; ck.vx*=ckcD; if(ckIsVertBounce) ck._vertBounceCount=(ck._vertBounceCount||0)+1; else ck._vertBounceCount=0; ck._lastAngle=Math.atan2(ck.vy,ck.vx); }
    }
    _cbDrawKnife(ck, ckOwner);
  }

  // ===== KING CHEEMS: tia laser (vẽ ngắn hạn) + vòng hào quang hồi máu =====
  for(let li=kingLasers.length-1;li>=0;li--){
    const lz=kingLasers[li]; lz.life--;
    if(lz.life<=0){ kingLasers.splice(li,1); continue; }
    const _lzT=1-lz.life/lz.maxLife; // 0→1 theo thời gian
    const _lzA=lz.life/lz.maxLife;
    ctx.save();
    // 💥 loé sáng ở gốc (đầu trượng) — bùng to rồi co lại
    const _mfR=(1-_lzT)*15+4;
    const mfg=ctx.createRadialGradient(lz.x1,lz.y1,0,lz.x1,lz.y1,_mfR);
    mfg.addColorStop(0,`rgba(255,253,231,${_lzA})`); mfg.addColorStop(0.5,`rgba(255,215,0,${_lzA*0.7})`); mfg.addColorStop(1,'rgba(255,215,0,0)');
    ctx.fillStyle=mfg; ctx.beginPath(); ctx.arc(lz.x1,lz.y1,_mfR,0,Math.PI*2); ctx.fill();
    // tia laser 3 lớp: viền glow ngoài → thân gradient vàng → lõi trắng nóng
    ctx.globalAlpha=_lzA; ctx.lineCap='round';
    const _lzGrad=ctx.createLinearGradient(lz.x1,lz.y1,lz.x2,lz.y2);
    _lzGrad.addColorStop(0,'#fffde7'); _lzGrad.addColorStop(0.35,'#ffe57f'); _lzGrad.addColorStop(1,'#ffb300');
    ctx.strokeStyle='#ffd700'; ctx.lineWidth=8; ctx.shadowColor='#ffd700'; ctx.shadowBlur=18;
    ctx.beginPath(); ctx.moveTo(lz.x1,lz.y1); ctx.lineTo(lz.x2,lz.y2); ctx.stroke();
    ctx.strokeStyle=_lzGrad; ctx.lineWidth=4.5; ctx.shadowBlur=10;
    ctx.beginPath(); ctx.moveTo(lz.x1,lz.y1); ctx.lineTo(lz.x2,lz.y2); ctx.stroke();
    ctx.strokeStyle='#ffffff'; ctx.lineWidth=1.6; ctx.shadowBlur=6;
    ctx.beginPath(); ctx.moveTo(lz.x1,lz.y1); ctx.lineTo(lz.x2,lz.y2); ctx.stroke();
    ctx.shadowBlur=0;
    // 💥 điểm chạm: quầng sáng nhỏ
    const _impR=(1-_lzT)*9+3;
    const ig=ctx.createRadialGradient(lz.x2,lz.y2,0,lz.x2,lz.y2,_impR);
    ig.addColorStop(0,`rgba(255,255,255,${_lzA})`); ig.addColorStop(0.6,`rgba(255,215,0,${_lzA*0.6})`); ig.addColorStop(1,'rgba(255,215,0,0)');
    ctx.fillStyle=ig; ctx.beginPath(); ctx.arc(lz.x2,lz.y2,_impR,0,Math.PI*2); ctx.fill();
    ctx.restore();
  }
  for(let ri=kingHealRings.length-1;ri>=0;ri--){
    const hr=kingHealRings[ri]; hr.life--;
    if(hr.life<=0){ kingHealRings.splice(ri,1); continue; }
    const _hrT=1-hr.life/hr.maxLife;
    // 🟢 vòng phép hồi máu xanh lá — 2 vòng tròn đồng tâm lan ra + ký hiệu rune nhỏ ở giữa, mờ dần theo thời gian (giống ma trận triệu hồi)
    ctx.save();
    ctx.globalAlpha=(1-_hrT)*0.7;
    ctx.strokeStyle='#69f0ae'; ctx.lineWidth=3; ctx.shadowColor='#69f0ae'; ctx.shadowBlur=12;
    ctx.beginPath(); ctx.arc(hr.x,hr.y,(10+_hrT*90)*(hr.k||1),0,Math.PI*2); ctx.stroke();
    ctx.globalAlpha=(1-_hrT)*0.45; ctx.lineWidth=1.6;
    ctx.beginPath(); ctx.arc(hr.x,hr.y,(20+_hrT*66)*(hr.k||1),0,Math.PI*2); ctx.stroke();
    // ký hiệu rune nhỏ ở tâm (kim cương lồng chữ thập) — hiện rõ nửa đầu rồi mờ dần
    const _runeA=Math.max(0,1-_hrT*1.6);
    if(_runeA>0.01){
      ctx.globalAlpha=_runeA*0.8; ctx.lineWidth=1.4;
      const _rr=9;
      ctx.beginPath(); ctx.moveTo(hr.x,hr.y-_rr); ctx.lineTo(hr.x+_rr,hr.y); ctx.lineTo(hr.x,hr.y+_rr); ctx.lineTo(hr.x-_rr,hr.y); ctx.closePath(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(hr.x-_rr*1.3,hr.y); ctx.lineTo(hr.x+_rr*1.3,hr.y); ctx.moveTo(hr.x,hr.y-_rr*1.3); ctx.lineTo(hr.x,hr.y+_rr*1.3); ctx.stroke();
    }
    ctx.shadowBlur=0; ctx.restore();
  }
  for(let si=kingSummonFx.length-1;si>=0;si--){
    const sf=kingSummonFx[si]; sf.life--;
    if(sf.life<=0){ kingSummonFx.splice(si,1); continue; }
    const _sfT=1-sf.life/sf.maxLife;
    // 🟡 ma trận triệu hồi vàng dưới chân Doge Knight — vòng elip dẹt sát đất lan ra + tia sáng cột lên + rune xoay, mờ dần
    ctx.save();
    ctx.translate(sf.x,sf.y);
    ctx.globalAlpha=Math.max(0,1-_sfT)*0.8;
    ctx.strokeStyle='#ffd700'; ctx.lineWidth=3; ctx.shadowColor='#ffd700'; ctx.shadowBlur=14;
    ctx.beginPath(); ctx.ellipse(0,0,8+_sfT*46,(8+_sfT*46)*0.4,0,0,Math.PI*2); ctx.stroke();
    ctx.globalAlpha=Math.max(0,1-_sfT)*0.5; ctx.lineWidth=1.6;
    ctx.beginPath(); ctx.ellipse(0,0,4+_sfT*30,(4+_sfT*30)*0.4,0,0,Math.PI*2); ctx.stroke();
    // cột sáng vàng bùng lên rồi tắt dần
    const _sfBeamA=Math.max(0,1-_sfT*1.8);
    if(_sfBeamA>0.01){
      const bg=ctx.createLinearGradient(0,4,0,-46);
      bg.addColorStop(0,`rgba(255,215,0,${_sfBeamA*0.55})`); bg.addColorStop(1,'rgba(255,215,0,0)');
      ctx.fillStyle=bg; ctx.fillRect(-10,-46,20,50);
    }
    ctx.shadowBlur=0; ctx.restore();
  }

  // ===== 💃 DAMDAM DIDI CAT — hiệu ứng combo kiểu ngôi sao gai bung ra, bám SÁT ảnh mẫu user gửi: "COMBO"
  // đứng NGAY TRƯỚC số trên CÙNG 1 DÒNG, cả chữ lẫn ô sao gai đằng sau đều CÙNG 1 MÀU theo bậc (chỉ viền
  // trắng + glow trắng quanh sao là cố định, giữ tương phản như ảnh mẫu). BÁM THEO đầu chủ nhân liên tục.
  // Màu theo bậc: X1-5 xanh lá, X6-10 xanh dương, X11+ hồng. =====
  for(let di=dddComboFx.length-1; di>=0; di--){
    const df=dddComboFx[di]; df.life--;
    if(df.life<=0){ dddComboFx.splice(di,1); continue; }
    const _dT=1-df.life/df.maxLife;
    const _dScale = _dT<0.18 ? Math.min(1.15, (_dT/0.18)*1.15) : (_dT<0.26 ? 1.15-(_dT-0.18)/0.08*0.15 : 1);
    const _dAlpha = _dT>0.7 ? Math.max(0,1-(_dT-0.7)/0.3) : 1;
    const _dOwnerOk = df.owner && !df.owner.dead;
    const _dx = _dOwnerOk ? df.owner.x : df.x;
    const _dy = _dOwnerOk ? df.owner.y-df.owner.size-34 : df.y;
    const _dTierColor = df.n<=5 ? '#66ff8a' : df.n<=10 ? '#4dc4ff' : '#ff4fa3';
    ctx.save();
    ctx.translate(_dx, _dy-20);
    ctx.scale(_dScale, _dScale);
    ctx.globalAlpha=_dAlpha;
    const _dSpikes=10, _dR1=28, _dR2=13;
    ctx.beginPath();
    for(let k=0;k<_dSpikes*2;k++){
      const ang=(Math.PI*k)/_dSpikes - Math.PI/2;
      const r=k%2===0?_dR1:_dR2;
      const px=Math.cos(ang)*r, py=Math.sin(ang)*r;
      if(k===0) ctx.moveTo(px,py); else ctx.lineTo(px,py);
    }
    ctx.closePath();
    ctx.shadowColor='#ffffff'; ctx.shadowBlur=10;
    ctx.fillStyle=_dTierColor;
    ctx.fill();
    ctx.lineWidth=2; ctx.strokeStyle='#ffffff'; ctx.shadowBlur=0; ctx.stroke();
    // "COMBO" nhỏ + "X{n}" to, CÙNG DÒNG, CÙNG MÀU — đo bề rộng để ghép cụm rồi canh giữa cả cụm
    ctx.textAlign='left'; ctx.textBaseline='alphabetic'; ctx.lineJoin='round';
    const _comboFont='bold 7px "Press Start 2P", monospace', _numFont='bold 16px "Press Start 2P", monospace';
    ctx.font=_comboFont; const _comboW=ctx.measureText('COMBO').width;
    ctx.font=_numFont; const _numW=ctx.measureText('X'+df.n).width;
    const _gap=3, _totalW=_comboW+_gap+_numW, _startX=-_totalW/2;
    ctx.font=_comboFont; ctx.lineWidth=3; ctx.strokeStyle='#000';
    ctx.strokeText('COMBO', _startX, 5);
    ctx.fillStyle=_dTierColor;
    ctx.fillText('COMBO', _startX, 5);
    ctx.font=_numFont; ctx.lineWidth=4; ctx.strokeStyle='#000';
    ctx.strokeText('X'+df.n, _startX+_comboW+_gap, 6);
    ctx.fillStyle=_dTierColor;
    ctx.fillText('X'+df.n, _startX+_comboW+_gap, 6);
    ctx.restore();
  }

  // ===== 🎵 HIT VFX DÙNG CHUNG CHO CHAR ÂM NHẠC (Piano/Damdam/Guitar/Violin...) — tia dẹt mỏng + nốt nhạc nhỏ
  // văng ra, KHÔNG có ngôi sao/gai chớp sáng giữa tâm (đã bỏ theo đúng yêu cầu so với ảnh mẫu gốc).
  // ⚠️ ĐANG DUYỆT: chưa gọi ở bất kỳ char nào, chỉ vẽ khi _spawnMusicNoteFx() được gọi thủ công để test. =====
  for(let mi=musicNoteFx.length-1; mi>=0; mi--){
    const mf=musicNoteFx[mi]; mf.life--;
    if(mf.life<=0){ musicNoteFx.splice(mi,1); continue; }
    const _mT=1-mf.life/mf.maxLife;
    const _mAlpha=Math.max(0,1-_mT);
    ctx.save();
    ctx.translate(mf.x, mf.y);
    // chấm màu nhỏ văng ra tới đúng vị trí quanh rìa thân rồi mờ dần
    for(const d of mf.dots){
      const _dd=d.dist*_mT;
      const _dx=Math.cos(d.ang)*_dd, _dy=Math.sin(d.ang)*_dd;
      ctx.globalAlpha=_mAlpha;
      ctx.fillStyle=d.color;
      ctx.beginPath(); ctx.arc(_dx,_dy,d.r,0,Math.PI*2); ctx.fill();
    }
    // thanh NGẮN nằm dọc theo hướng toả ra, định vị NGAY TẠI rìa thân (không kéo dài từ tâm ra như bản trước)
    for(const s of mf.sticks){
      const _sd=s.dist*_mT;
      const _sx=Math.cos(s.ang)*_sd, _sy=Math.sin(s.ang)*_sd;
      const _sl=s.len*Math.min(1,_mT*1.6);
      ctx.save();
      ctx.translate(_sx,_sy);
      ctx.rotate(s.ang);
      ctx.globalAlpha=_mAlpha*0.9;
      ctx.strokeStyle=s.color; ctx.lineWidth=1.8; ctx.lineCap='round';
      ctx.beginPath(); ctx.moveTo(-_sl/2,0); ctx.lineTo(_sl/2,0); ctx.stroke();
      ctx.restore();
    }
    // nốt nhạc bay ra xa dần + trôi nhẹ lên trên + xoay nhẹ + mờ dần
    for(const n of mf.notes){
      const _nd=n.dist*_mT;
      const _nx=Math.cos(n.ang)*_nd, _ny=Math.sin(n.ang)*_nd - _mT*12;
      ctx.save();
      ctx.translate(_nx,_ny);
      ctx.rotate(n.rot*_mT);
      ctx.globalAlpha=_mAlpha;
      _drawMusicNote(ctx, n.size, n.color);
      ctx.restore();
    }
    ctx.restore();
  }

  // ===== 🥁 BONGO CAT — vòng sóng âm lan ra mỗi nhịp gõ trống, nở dần rồi mờ tắt. Màu XÁM ĐEN cố định
  // (BONGO_RING_COLOR, không nhiều màu nữa, tránh trùng màu sàn). KHÔNG shadowBlur để tối ưu, đỡ tốn
  // fill-rate khi nhiều vòng chồng nhau. =====
  for(let bri=bongoRings.length-1; bri>=0; bri--){
    const br=bongoRings[bri]; br.life--;
    if(br.life<=0){ bongoRings.splice(bri,1); continue; }
    const _brT=1-br.life/br.maxLife;
    ctx.save();
    ctx.globalAlpha=Math.max(0,1-_brT)*0.9;
    ctx.strokeStyle=br.color||BONGO_RING_COLOR; ctx.lineWidth=3.1;
    ctx.beginPath(); ctx.arc(br.x,br.y, 14.4+_brT*115, 0, Math.PI*2); ctx.stroke();
    ctx.restore();
  }

  // ===== BAT SWARM update + draw (đeo bám địch, 10 dmg/dơi, không thể bị diệt) =====
  _batBiteSnd=0; // reset đếm tiếng cắn mỗi frame → cả bầy cắn cũng chỉ nghe tối đa 2 tiếng
  if(battleFreezeTimer<=0){ _batRangsTick(); _egWorldTick(); }
  _batRangsDraw();   // 🦇 boomerang Bat Cat
  _egDrawWorld();    // 😈 bóng ma lướt + linh hồn Evil Gary
  _egDrawStars();    // ⭐ ngôi sao ác quỷ trên đầu Evil Gary
  _egDrawExit();     // 🏆 Evil Gary thắng: xoay – thu nhỏ – chìm vào ngôi sao dưới chân
  for(let bi=batSwarm.length-1; bi>=0; bi--){
    const bat=batSwarm[bi];
    if(!bat.owner || bat.owner.dead){ batSwarm.splice(bi,1); continue; }
    if(battleFreezeTimer<=0){ // đang có ultimate (của ai đó) đóng băng màn hình → dơi đứng yên, không bay/không cắn
      bat.biteCD=Math.max(0,bat.biteCD-1);
      bat.flap+=0.4; bat.orbit+=0.08;
      const bEn=fighters.find(f=>f.team!==bat.team && !f.dead);
      // bay chậm tới mục tiêu (tốc độ giới hạn) → bay ra từ Bat Cat thong thả
      const _bSlow=2.873; // px/frame (dơi đeo bám, +30% nữa)
      if(bEn){
        // bám quanh địch theo quỹ đạo
        const tx=bEn.x+Math.cos(bat.orbit)*bat.orbitR, ty=bEn.y+Math.sin(bat.orbit)*bat.orbitR;
        const _bdx=tx-bat.x, _bdy=ty-bat.y, _bdm=Math.sqrt(_bdx*_bdx+_bdy*_bdy)||1;
        const _step=Math.min(_bSlow, _bdm);
        bat.x += _bdx/_bdm*_step; bat.y += _bdy/_bdm*_step;
        // cắn
        const bd=Math.sqrt((bEn.x-bat.x)**2+(bEn.y-bat.y)**2);
        if(bd < bEn.size+18 && bat.biteCD<=0){
          _batBite=true; bEn.takeDamage(5, bat.owner); _batBite=false;
          // (đã bỏ hẳn tiếng dơi cắn)
          bat.biteCD=60; // 5 dmg / 1s
          spawnParticles(bat.x,bat.y,'#7e57c2',3);
        }
      } else {
        // không có địch → bay quanh chủ
        const ox=bat.owner.x+Math.cos(bat.orbit)*bat.orbitR, oy=bat.owner.y+Math.sin(bat.orbit)*bat.orbitR;
        const _bdx=ox-bat.x, _bdy=oy-bat.y, _bdm=Math.sqrt(_bdx*_bdx+_bdy*_bdy)||1;
        const _step=Math.min(_bSlow, _bdm);
        bat.x += _bdx/_bdm*_step; bat.y += _bdy/_bdm*_step;
      }
    }
    // vẽ dơi nhỏ màu đen (thân + 2 cánh vỗ)
    const wf=Math.sin(bat.flap)*0.6+0.5; // 0..1 wing fold
    ctx.save();
    ctx.translate(bat.x,bat.y);
    ctx.fillStyle='#1a0d2e';
    ctx.strokeStyle='#1a0d2e';
    // thân
    ctx.beginPath(); ctx.ellipse(0,0,3.5,5,0,0,Math.PI*2); ctx.fill();
    // cánh trái + phải
    const wl=9;
    ctx.beginPath();
    ctx.moveTo(0,-1);
    ctx.quadraticCurveTo(-wl*0.5, -6-wf*4, -wl, -1+wf*3);
    ctx.quadraticCurveTo(-wl*0.55, 1, -2, 2);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0,-1);
    ctx.quadraticCurveTo(wl*0.5, -6-wf*4, wl, -1+wf*3);
    ctx.quadraticCurveTo(wl*0.55, 1, 2, 2);
    ctx.closePath(); ctx.fill();
    // tai
    ctx.beginPath(); ctx.moveTo(-2,-4); ctx.lineTo(-3.5,-8); ctx.lineTo(-0.5,-5); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(2,-4); ctx.lineTo(3.5,-8); ctx.lineTo(0.5,-5); ctx.closePath(); ctx.fill();
    ctx.restore();
  }


  // (va chạm vật lý Fighter ↔ mọi đơn vị triệu hồi giờ đã gộp chung vào _bounceFighters() ở trên — position-correction đầy đủ, không phân biệt team)

  // ===== BLACK HOLES (The Void) =====
  // 🕳️ các mảng đạn/vật ném có x,y,vx,vy,team mà hố đen The Void hút và nuốt được
  function _bhProjArrays(){ const L=[projectiles]; for(const a of [typeof sdProjs!=='undefined'?sdProjs:null, typeof coughBlobs!=='undefined'?coughBlobs:null, typeof cnPans!=='undefined'?cnPans:null, typeof heckerBolts!=='undefined'?heckerBolts:null, typeof batRangs!=='undefined'?batRangs:null, typeof loadingArrows!=='undefined'?loadingArrows:null]) if(Array.isArray(a)) L.push(a); return L; }
  for(let i=blackHoles.length-1;i>=0;i--){
    const bh=blackHoles[i];
    bh.life--;
    if(bh.life<=0){ blackHoles.splice(i,1); continue; }
    const t=bh.life/bh.maxLife;
    const bhR=bh.maxR*(0.3+0.7*t);
    // pull địch toàn bản đồ — lực + dame giảm theo khoảng cách
    const bhFullRange = Math.sqrt(W*W+H*H);
    const _bk=bh.k||1, _bd=bh.dk||1, _bhT1 = 200*_bk, _bhT2 = 450*_bk; // tầm ảnh hưởng (bán kính 2 tier) — to dần theo số lần cast
    fighters.forEach(f=>{
      if(f.team===bh.team||f.dead) return;
      const dx2=bh.x-f.x, dy2=bh.y-f.y, d2=Math.sqrt(dx2*dx2+dy2*dy2)||1;
      // pull 3 tier: gần=0.5, trung=0.1, xa=0.05
      const pullStr = (d2 < _bhT1 ? 0.5 : d2 < _bhT2 ? 0.1 : 0.05)*_bk;
      f.vx+=dx2/d2*pullStr; f.vy+=dy2/d2*pullStr;
      // dame cùng tier: gần=30, trung=8, xa=2 mỗi 15 tick
      if(tick%15===0){
        const pullDmg = Math.round((d2 < _bhT1 ? 30 : d2 < _bhT2 ? 8 : 2)*_bd);
        f.takeDamage(pullDmg, bh.owner, false, true, '', null, true);
      }
    });
    germanSoldiers.forEach(s=>{
      if(s.team===bh.team||s.dead||s.hp<=0) return;
      const dx2=bh.x-s.x, dy2=bh.y-s.y, d2=Math.sqrt(dx2*dx2+dy2*dy2)||1;
      const pullStr=(d2<_bhT1?0.5:d2<_bhT2?0.1:0.05)*_bk; s.vx+=dx2/d2*pullStr; s.vy+=dy2/d2*pullStr;
      if(tick%15===0){ const pd=Math.round((d2<_bhT1?30:d2<_bhT2?8:2)*_bd); _dmgSoldier(s,pd,'#9c27b0',undefined,undefined,undefined,undefined,bh.team); }
    });
    // 🌀 hút cả lính Commander/clone Naruto/bản thể Drooling/tượng đá Mewing — coi như char thường, không riêng gì lính German
    for(const _arr of [commanderSoldiers, dogeKnights, mewingStatues, capybaraKnives, cryCats, dogeClones, mspClones, evilSouls, btcCats, cdvPlants, sjSh]){
      for(const s of _arr){
        if(s.team===bh.team||s.dead||s.hp<=0) continue;
        const dx2=bh.x-s.x, dy2=bh.y-s.y, d2=Math.sqrt(dx2*dx2+dy2*dy2)||1;
        const pullStr=(d2<_bhT1?0.5:d2<_bhT2?0.1:0.05)*_bk; s.vx+=dx2/d2*pullStr; s.vy+=dy2/d2*pullStr;
        if(tick%15===0){ const pd=Math.round((d2<_bhT1?30:d2<_bhT2?8:2)*_bd); s.takeDamage(pd, bh.owner, false, true, '', null, true); }
      }
    }
    // 🕳️ HÚT + NUỐT ĐẠN: mọi viên đạn / tia / vật ném của phe địch bay vào tầm hố đen bị bẻ cong, xoáy vào tâm rồi biến mất
    { const PR=bh.maxR*3.2, EAT=bhR*0.42; for(const arr of _bhProjArrays()) for(let pi=arr.length-1;pi>=0;pi--){ const p=arr[pi];
        if(!p || p.team===bh.team || typeof p.x!=='number' || typeof p.vx!=='number') continue;
        const dx=bh.x-p.x, dy=bh.y-p.y, d=Math.hypot(dx,dy)||1; if(d>PR) continue;
        const sp=Math.max(2,Math.hypot(p.vx,p.vy)), k=1-d/PR, pull=0.25+k*k*1.6;   // càng gần càng bị bẻ mạnh + xoáy vòng
        p.vx=(p.vx+dx/d*sp*pull*0.35+(-dy/d)*sp*0.12*k); p.vy=(p.vy+dy/d*sp*pull*0.35+(dx/d)*sp*0.12*k); const ns=Math.hypot(p.vx,p.vy)||1; p.vx=p.vx/ns*sp; p.vy=p.vy/ns*sp;
        if(p.angle!==undefined) p.angle=Math.atan2(p.vy,p.vx);
        if(d<EAT){ if(p.spawnX!=null && Math.hypot(p.x-p.spawnX,p.y-p.spawnY)>180) bhFarEat++; spawnParticles(p.x,p.y,'#9c27b0',5); arr.splice(pi,1); } }
      _vbSuck(bh.x,bh.y,bh.team,PR,EAT); }   // 🐝 ong con Violin Bee cũng là đạn → bị xoáy vào tâm rồi nuốt   // bhFarEat: chỉ để công cụ quay chọn trận có cảnh đạn bay xa rồi bị nuốt
    // draw black hole — dùng sprite-sheet GIF thật (đã chroma-key bỏ nền, giữ lõi đen)
    ctx.save();
    ctx.globalAlpha=Math.min(1,t*2);
    if(VOID_BLACKHOLE_IMG.complete && VOID_BLACKHOLE_IMG.naturalWidth){
      const _bhCols=VOID_BLACKHOLE_IMG._cols, _bhRows=VOID_BLACKHOLE_IMG._rows, _bhFrames=VOID_BLACKHOLE_IMG._frames;
      const _bhFw=VOID_BLACKHOLE_IMG.naturalWidth/_bhCols, _bhFh=VOID_BLACKHOLE_IMG.naturalHeight/_bhRows;
      const _bhFr=Math.floor(tick/4)%_bhFrames;
      const _bhSx=(_bhFr%_bhCols)*_bhFw, _bhSy=Math.floor(_bhFr/_bhCols)*_bhFh;
      const _bhD=bhR*2.15;
      ctx.drawImage(VOID_BLACKHOLE_IMG,_bhSx,_bhSy,_bhFw,_bhFh, bh.x-_bhD/2,bh.y-_bhD/2,_bhD,_bhD);
    } else {
      // fallback vẽ tay (phòng khi ảnh chưa kịp load)
      for(let r2=0;r2<3;r2++){
        const ringR=bhR*(0.4+r2*0.3);
        const ringA=0.35-r2*0.08;
        const grd=ctx.createRadialGradient(bh.x,bh.y,ringR*0.2,bh.x,bh.y,ringR);
        grd.addColorStop(0,`rgba(80,0,120,${ringA})`);
        grd.addColorStop(0.5,`rgba(30,0,60,${ringA*0.5})`);
        grd.addColorStop(1,'rgba(0,0,0,0)');
        ctx.beginPath(); ctx.arc(bh.x,bh.y,ringR,0,Math.PI*2); ctx.fillStyle=grd; ctx.fill();
      }
      const coreR=bhR*0.25;
      const coreGrd=ctx.createRadialGradient(bh.x,bh.y,0,bh.x,bh.y,coreR);
      coreGrd.addColorStop(0,'rgba(0,0,0,0.99)'); coreGrd.addColorStop(0.7,'rgba(20,0,40,0.8)'); coreGrd.addColorStop(1,'rgba(50,0,80,0)');
      ctx.beginPath(); ctx.arc(bh.x,bh.y,coreR,0,Math.PI*2); ctx.fillStyle=coreGrd; ctx.fill();
    }
    // spinning ring (giữ lại — cho thêm lớp xoay tách biệt phủ lên trên ảnh)
    const angle2=(tick*0.08)%(Math.PI*2);
    ctx.strokeStyle=`rgba(180,0,255,${0.6*t})`; ctx.lineWidth=2.5;
    ctx.setLineDash([8,6]);
    ctx.beginPath(); ctx.arc(bh.x,bh.y,bhR*0.55+Math.sin(tick*0.1)*3,angle2,angle2+Math.PI*1.5); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // ===== 🍎 APPLE CAT: va chạm TÁO với TÁO — đẩy nhau ra + hoán đổi vận tốc pháp tuyến kiểu bi-a =====
  for(let i=0;i<apples.length;i++){
    for(let j=i+1;j<apples.length;j++){
      const _aA=apples[i], _aB=apples[j];
      // ☭ liềm đang dung hợp vào biểu tượng thì bất động: quả khác không xô đẩy nó được
      if((_aA._stalinSickle && _aA.owner && _aA.owner._slCharging) || (_aB._stalinSickle && _aB.owner && _aB.owner._slCharging)) continue;
      const _adx=_aB.x-_aA.x, _ady=_aB.y-_aA.y;
      const _adist=Math.sqrt(_adx*_adx+_ady*_ady)||0.001;
      const _aMinD=_aA.size+_aB.size;
      if(_adist<_aMinD){
        const _anx=_adx/_adist, _any=_ady/_adist;
        const _aOverlap=_aMinD-_adist;
        _aA.x-=_anx*_aOverlap/2; _aA.y-=_any*_aOverlap/2;
        _aB.x+=_anx*_aOverlap/2; _aB.y+=_any*_aOverlap/2;
        const _avn=_aA.vx*_anx+_aA.vy*_any, _bvn=_aB.vx*_anx+_aB.vy*_any;
        _aA.vx+=(_bvn-_avn)*_anx; _aA.vy+=(_bvn-_avn)*_any;
        _aB.vx+=(_avn-_bvn)*_anx; _aB.vy+=(_avn-_bvn)*_any;
      }
    }
  }
  // ===== ☭ STALIN CAT: DOMAIN đang mở — cả sân nhuộm vàng và lấp lánh (địch cháy liên tục, xem _slDomainTick) =====
  { const _dmOwn=_slDomainOwner();
    if(_dmOwn){
      const _dmT=_dmOwn._slDomainT;
      // vào/ra đều mượt: 0.5s đầu sáng lên dần, 1s cuối nhạt dần đi
      // domain không có hạn nên chỉ còn nhịp SÁNG LÊN DẦN lúc vừa mở. Vẫn kẹp [0,1]: bán kính hạt âm là
      // ctx.arc() NÉM LỖI giữa loop(), mất luôn requestAnimationFrame cuối hàm → treo cả game.
      const _dmA=Math.max(0,Math.min(1,_dmT/SL_DOMAIN_FADE));
      ctx.save();
      // 1) lớp vàng ấm phủ kín sân, thở nhè nhẹ
      ctx.globalCompositeOperation='lighter';
      ctx.globalAlpha=(0.10+Math.sin(tick*0.06)*0.02)*_dmA;
      ctx.fillStyle='#ffd54f';
      ctx.fillRect(0,0,W,H);
      // 2) hạt lấp lánh rải khắp sân — vị trí cố định theo chỉ số, chỉ nhấp nháy lệch pha nhau
      for(let _s=0;_s<46;_s++){
        const _sx=((_s*97)%100)/100*W, _sy=((_s*57)%100)/100*H;
        const _tw=Math.sin(tick*0.10+_s*1.7);
        if(_tw<=0) continue;                       // nửa chu kỳ tắt hẳn → ra cảm giác "lấp lánh" chứ không đứng im
        const _sr=(0.9+_tw*2.1)*_dmA;
        ctx.globalAlpha=_tw*0.85*_dmA;
        ctx.fillStyle=_s%3===0?'#fff8e1':'#ffca28';
        ctx.beginPath(); ctx.arc(_sx,_sy,_sr,0,Math.PI*2); ctx.fill();
        if(_s%5===0){                               // vài hạt to có thêm 4 tia chớp nhỏ
          ctx.strokeStyle='#fff8e1'; ctx.lineWidth=0.8*_dmA; ctx.globalAlpha=_tw*0.5*_dmA;
          const _sl=_sr*2.6;
          ctx.beginPath();
          ctx.moveTo(_sx-_sl,_sy); ctx.lineTo(_sx+_sl,_sy);
          ctx.moveTo(_sx,_sy-_sl); ctx.lineTo(_sx,_sy+_sl);
          ctx.stroke();
        }
      }
      ctx.restore();
    } }
  // ===== ☭ STALIN CAT: NẠP SÁNG 2s — búa liềm hiện lên sáng vừa, rồi CHÓI NHƯ MẶT TRỜI (kiểu meme "chói chưa?"):
  // đĩa mặt trời phình to, tia gai dày đặc, ánh vàng-trắng tràn kín màn hình tới mức chỉ còn thấy bóng, rồi mới nổ.
  for(const _sc of stalinCharges){
    const _scT=Math.min(1,_sc.t/_sc.max);      // 0 → 1 suốt 2s
    const _scE=_scT*_scT;                       // gia tốc: dồn mạnh về cuối
    const _scB=Math.max(0,(_scT-0.38)/0.62);    // pha 2 "chói loà" chỉ bắt đầu từ ~38%
    const _scB2=_scB*_scB;
    const _scSh=_scE*4;
    const _scX=_sc.x+(Math.random()-0.5)*_scSh, _scY=_sc.y+(Math.random()-0.5)*_scSh;
    const _sunR=48+_scE*120+_scB2*190;          // bán kính đĩa mặt trời
    // 1) hạt năng lượng hút vào tâm (rõ ở pha đầu, sau bị ánh sáng nuốt mất)
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    for(let _p=0;_p<20;_p++){
      const _cyc=((_sc.t*1.1+_p*6)%38)/38;
      const _pd=(1-_cyc)*(120+(_p%5)*30);
      const _pa=_p*2.399+_sc.t*0.012;
      ctx.globalAlpha=(0.25+_scE*0.6)*(1-Math.abs(_cyc-0.5)*0.7)*(1-_scB*0.8);
      ctx.fillStyle=_p%3===0?'#ffab40':_p%3===1?'#ffd700':'#fffde7';
      ctx.beginPath();
      ctx.arc(_scX+Math.cos(_pa)*_pd, _scY+Math.sin(_pa)*_pd, 1.4+_scE*2.4, 0, Math.PI*2);
      ctx.fill();
    }
    ctx.restore();
    // 2) TIA GAI dày đặc quanh mặt trời — dài ngắn xen kẽ, xoay chậm (đúng kiểu tia trong ảnh meme)
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    ctx.translate(_scX,_scY);
    ctx.rotate(_sc.t*0.006);
    for(let _r=0;_r<56;_r++){
      const _ra=(Math.PI*2/56)*_r;
      const _vary=0.5+((_r*37)%13)/13*0.8;      // dài ngắn xen kẽ nhưng cố định, không nhấp nháy loạn
      const _r0=_sunR*0.72;
      const _r1=_r0+(26+_scE*110+_scB2*170)*_vary;
      ctx.globalAlpha=(0.16+_scB*0.6)*(0.5+_vary*0.5);
      ctx.strokeStyle=_r%3===0?'#fffde7':'#ffd54f';
      ctx.lineWidth=_r%3===0?2.4:1.2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(_ra)*_r0,Math.sin(_ra)*_r0);
      ctx.lineTo(Math.cos(_ra)*_r1,Math.sin(_ra)*_r1);
      ctx.stroke();
    }
    ctx.restore();
    // 3) ĐĨA MẶT TRỜI: lõi trắng → vành vàng rực, phình to và chói dần
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    const _sg=ctx.createRadialGradient(_scX,_scY,0,_scX,_scY,_sunR);
    _sg.addColorStop(0,`rgba(255,255,255,${0.5+_scB*0.5})`);
    _sg.addColorStop(0.30,`rgba(255,247,196,${0.44+_scB*0.5})`);
    _sg.addColorStop(0.62,`rgba(255,206,60,${0.3+_scB*0.42})`);
    _sg.addColorStop(1,'rgba(255,170,0,0)');
    ctx.fillStyle=_sg;
    ctx.beginPath(); ctx.arc(_scX,_scY,_sunR,0,Math.PI*2); ctx.fill();
    ctx.restore();
    // 4) BÚA LIỀM: pha đầu sáng vừa (ảnh gốc + quầng), pha sau tối lại thành BÓNG in giữa mặt trời
    if(STALIN_CROSS_IMG.complete && STALIN_CROSS_IMG.naturalWidth){
      const _scS=52+_scE*34+_scB2*26;
      ctx.save();
      ctx.translate(_scX,_scY);
      ctx.rotate(Math.sin(_sc.t*0.09)*0.05*_scE);
      ctx.globalAlpha=0.92;
      if(_scB>0){
        ctx.filter=`brightness(${Math.max(0.14,1.35-_scB*1.55)}) contrast(${1+_scB*0.7})`; // tối dần thành bóng đen
      } else {
        ctx.filter=`brightness(${1+_scE*0.9})`;
        ctx.shadowColor='#fff8dc'; ctx.shadowBlur=12+_scE*45;
      }
      ctx.drawImage(STALIN_CROSS_IMG, -_scS, -_scS, _scS*2, _scS*2);
      ctx.restore();
    }
    // 5) TRÀN SÁNG TOÀN MÀN — phủ KÍN cả khung hình, tràn cả ra ngoài viền sàn đấu (vẽ dư hẳn ra ngoài mép canvas),
    // tới đỉnh thì chói trắng gần như tuyệt đối: sàn, viền, meme đều chỉ còn là bóng mờ.
    if(_scB>0){
      const _wa=Math.min(1,_scB2*1.25);
      _slGlare=Math.max(_slGlare,_wa);   // nền ngoài canvas sáng theo → không còn lộ mép vuông của sàn
      // phủ trọn KHUNG NHÌN (theo camera), không phải hình chữ nhật cứng theo sàn — sàn nhỏ hơn khung thì
      // fillRect theo W/H sẽ để lộ đúng một cái khung vuông sáng giữa nền tối.
      const _cov=_fxCoverRect(1.05);
      ctx.save();
      ctx.globalAlpha=_wa;
      const _wr=Math.max(_cov[2],_cov[3])*0.75;
      const _wash=ctx.createRadialGradient(_scX,_scY,0,_scX,_scY,_wr);
      _wash.addColorStop(0,'rgba(255,255,255,1)');
      _wash.addColorStop(0.35,'rgba(255,250,222,1)');
      // ⚠️ chốt NGOÀI CÙNG phải bằng đúng màu mà _camPageFlash tô cho nền ngoài canvas (255,253,247):
      // lệch màu ở đây là lộ ngay một đường viền vuông đúng bằng mép canvas.
      _wash.addColorStop(1,'rgba(255,253,247,0.98)');
      ctx.fillStyle=_wash;
      ctx.fillRect(_cov[0],_cov[1],_cov[2],_cov[3]);
      ctx.restore();
    }
    // 6) rung màn hình mạnh dần, đỉnh điểm ngay trước lúc nổ
    if(_sc.t%6===0) addShake(1+_scE*7, 6);
  }
  // ===== ☭ STALIN CAT: VỤ NỔ — loé trắng toàn màn, 3 vòng xung lệch pha, tia bung, lõi sáng co lại =====
  for(let _sbi=stalinBlasts.length-1; _sbi>=0; _sbi--){
    const sb=stalinBlasts[_sbi]; sb.life--;
    if(sb.life<=0){ stalinBlasts.splice(_sbi,1); continue; }
    const _sbT=1-sb.life/sb.maxLife;          // 0 → 1
    const _sbE=1-Math.pow(1-_sbT,3);          // ease-out: bung rất nhanh rồi giãn chậm
    ctx.save();
    // 1) loé trắng phủ toàn màn hình, chỉ mấy khung đầu
    if(_sbT<0.18){
      ctx.globalAlpha=(1-_sbT/0.18)*0.85;
      ctx.fillStyle='#fff';
      ctx.fillRect(0,0,W,H);
    }
    ctx.globalCompositeOperation='lighter';
    // 2) 3 vòng xung kích lệch pha: trắng → vàng → đỏ
    for(const _rg of [{d:0,c:'#ffffff',w:9},{d:0.10,c:'#ffd700',w:6},{d:0.22,c:'#ff1744',w:4}]){
      const _rt=(_sbT-_rg.d)/(1-_rg.d);
      if(_rt<=0) continue;
      const _re=1-Math.pow(1-_rt,3);
      ctx.globalAlpha=Math.max(0,1-_rt)*0.9;
      ctx.strokeStyle=_rg.c; ctx.lineWidth=_rg.w*(1-_rt*0.6);
      ctx.beginPath(); ctx.arc(sb.x,sb.y,12+_re*300,0,Math.PI*2); ctx.stroke();
    }
    // 3) tia sáng bung ra mọi hướng (4 tia chính dài hơn hẳn)
    for(let _r=0;_r<16;_r++){
      const _ra=(Math.PI*2/16)*_r+0.2;
      const _long=(_r%4===0)?1.35:0.85;
      const _r0=18+_sbE*70*_long, _r1=_r0+(30+_sbE*210)*_long;
      ctx.globalAlpha=Math.max(0,1-_sbT)*0.8;
      ctx.strokeStyle=(_r%4===0)?'#fff8dc':'#ffca28';
      ctx.lineWidth=(_r%4===0?6:3)*(1-_sbT*0.7);
      ctx.beginPath();
      ctx.moveTo(sb.x+Math.cos(_ra)*_r0, sb.y+Math.sin(_ra)*_r0);
      ctx.lineTo(sb.x+Math.cos(_ra)*_r1, sb.y+Math.sin(_ra)*_r1);
      ctx.stroke();
    }
    // 4) lõi sáng trung tâm phình rồi tắt
    ctx.globalAlpha=Math.max(0,1-_sbT*1.6);
    const _cr=ctx.createRadialGradient(sb.x,sb.y,0,sb.x,sb.y,40+_sbE*120);
    _cr.addColorStop(0,'rgba(255,255,255,1)');
    _cr.addColorStop(0.35,'rgba(255,214,0,0.75)');
    _cr.addColorStop(1,'rgba(255,23,68,0)');
    ctx.fillStyle=_cr;
    ctx.beginPath(); ctx.arc(sb.x,sb.y,40+_sbE*120,0,Math.PI*2); ctx.fill();
    ctx.restore();
  }
  // ===== 🍎 APPLE CAT: táo nảy khắp sân, va trúng địch gây 50 dame =====
  for(let i=apples.length-1;i>=0;i--){
    const ap=apples[i];
    if(ap._smRefl && --ap._smRefl.t<=0){ ap.team=ap._smRefl.team0; ap._smRefl=null; }   // ⚔️ bị Cheems gạt mà bay mãi không trúng chủ → trả về phe cũ
    // ☭ ĐANG KẾT HỢP (2s nạp sáng): lưỡi liềm TẠM DUNG HỢP vào biểu tượng búa-liềm — đứng yên, ngừng xoay,
    // không gây dame và KHÔNG VẼ RA (hình búa liềm bắt chéo ở giữa đã có sẵn lưỡi liềm rồi, để nó bay lởn vởn
    // bên ngoài là thành 2 cái liềm). Xong chuỗi thì nó bung ra bay tiếp từ đúng chỗ đó.
    if(ap._stalinSickle && ap.owner && ap.owner.dead){ spawnParticles(ap.x,ap.y,'#9e9e9e',6,false,false); apples.splice(i,1); continue; }   // ☭ (26/11) Stalin chết → liềm rơi vỡ tan, không bay lởn vởn trong cảnh mừng thắng
    if(ap._stalinSickle && ap.owner && ap.owner._slCharging) continue;
    // 🌍 quả TRÁI ĐẤT của Gary: giữ NGUYÊN tốc (nhanh hơn tốc thường 15%) suốt trận. Hệ thống nảy dùng chung với
    // Apple Cat có giảm tốc 0.9 mỗi lần chạm tường/địch, để nguyên thì nó tụt dần còn ~3% chứ không phải 15%.
    if(ap._garyEarth){
      const _geTop=(CHAR_DEFS.gary.speed)*MOVE_MULT*1.1385;  // 15% → +10% (26.5%) → -10% = nhanh hơn meme thường 13.85%
      const _geV=Math.hypot(ap.vx,ap.vy)||1;
      ap.vx=ap.vx/_geV*_geTop; ap.vy=ap.vy/_geV*_geTop;
    }
    ap.x+=ap.vx; ap.y+=ap.vy;
    // xoay tròn khi bay cho sinh động — ☭ riêng lưỡi liềm Stalin: đang mở domain thì xoay nhanh hơn 50%
    ap.rot=(ap.rot||0)+((ap._stalinSickle && ap.owner && ap.owner._slDomainT>0) ? 0.18 : 0.12);
    const _apS=ap.size;
    if(ap.x-_apS<0){ ap.x=_apS; ap.vx=Math.abs(ap.vx)*0.9; }
    if(ap.x+_apS>W){ ap.x=W-_apS; ap.vx=-Math.abs(ap.vx)*0.9; }
    if(ap.y-_apS<0){ ap.y=_apS; ap.vy=Math.abs(ap.vy)*0.9; }
    if(ap.y+_apS>H){ ap.y=H-_apS; ap.vy=-Math.abs(ap.vy)*0.9; }
    if(ap._hitCDs){ for(const k in ap._hitCDs){ ap._hitCDs[k]=Math.max(0,ap._hitCDs[k]-1); } }
    if(ap._selfCD>0) ap._selfCD--;
    // ☭ STALIN CAT: liềm chạm ĐÚNG búa của chủ nó (đang rơi dưới đất hoặc đang bay về tay) → búa về tay ngay
    // (bỏ qua bước rơi/tự hút chờ 3s) + NGƯNG MỌI THỨ 2s để nạp sáng (búa+liềm bắt chéo, mờ dần sáng tới chói),
    // hết 2s mới thực sự nổ (xem _slChargeTick()/_slExplode()). Chạy mỗi tick, KHÔNG phụ thuộc có đang trúng ai không.
    // ⚠️ CHỈ MỞ ĐƯỢC 1 LẦN MỖI TRẬN (_slDomainUsed): sau lần đầu, búa với liềm có lỡ chạm nhau bao nhiêu lần
    // nữa cũng KHÔNG kích hoạt gì — không nạp sáng, không đóng băng, không nhạc, búa cũng không tự về tay.
    if(ap._stalinSickle && ap.owner && !ap.owner.dead && !ap.owner._slCharging && !ap.owner._slDomainUsed &&   /* (26/11) Stalin đã chết thì búa + liềm chạm nhau KHÔNG mở domain nữa */
       (ap.owner._slHammerState==='dropped'||ap.owner._slHammerState==='flying'||ap.owner._slHammerState==='returning')){
      const _hOwn=ap.owner;
      if(Math.hypot(ap.x-_hOwn._slHammerX, ap.y-_hOwn._slHammerY) < ap.size+22){
        _hOwn._slDomainUsed=true;
        _hOwn._slCharging=true;
        _slStartDomainMusic();                            // 🎵 nhạc nổi lên ngay từ lúc CHẠM
        battleFreezeTimer=Math.max(battleFreezeTimer,120); // ⏸️ ngưng thời gian 2s trong lúc nạp sáng
        stalinCharges.push({owner:_hOwn, x:(ap.x+_hOwn._slHammerX)/2, y:(ap.y+_hOwn._slHammerY)/2, t:0, max:120});
        _hOwn._slHammerState='held';
      }
    }
    // va vào chính Apple Cat (đồng đội) — bật lại như va tường, không gây dame
    for(const f of fighters){
      if(f.team!==ap.team||f.dead) continue;
      const _sdx=ap.x-f.x, _sdy=ap.y-f.y;
      const _sdist=Math.sqrt(_sdx*_sdx+_sdy*_sdy);
      const _minD=_apS+f.size*0.75;
      if(_sdist<_minD && _sdist>0.001){
        const _snx=_sdx/_sdist, _sny=_sdy/_sdist;
        ap.x=f.x+_snx*_minD; ap.y=f.y+_sny*_minD; // đẩy ra ngoài, tránh dính chặt
        const _sdot=ap.vx*_snx+ap.vy*_sny;
        if(_sdot<0){
          ap.vx-=2*_sdot*_snx; ap.vy-=2*_sdot*_sny;
        }
        ap.vx*=0.9; ap.vy*=0.9;
        // 🌍 GARY chạm ĐÚNG quả đất của mình: cả hai cùng PHÌNH TO 5%. Không có trần — cứ chạm là to thêm.
        if(ap._garyEarth && f===ap.owner && !(ap._selfCD>0)){
          ap._selfCD=45;                                  // 0.75s giữa 2 lần phình, tránh dính nhau là nở liên tục mỗi frame
          ap.size*=1.05;                                  // chỉ QUẢ ĐẤT phình, Gary giữ nguyên cỡ
          spawnParticles(ap.x,ap.y,'#4fc3f7',12,false,true);
          addShake(4,7);
        }
      }
    }
    for(const f of fighters){
      if(f.team===ap.team||f.dead) continue;
      const hitKey='t'+f.team;
      // 🌍 quả đất của Gary có hồi chiêu RIÊNG 0.5s (ngắn hơn 0.75s của táo thường) — tránh chạm liên tục quá
      // nhanh (kẹt góc tường, địch đứng ì) là tuốt sạch máu/size địch chỉ trong nháy mắt.
      if(ap._hitCDs && ap._hitCDs[hitKey]>0) continue;
      const _adx=f.x-ap.x, _ady=f.y-ap.y;
      if(Math.sqrt(_adx*_adx+_ady*_ady)<_apS+f.size*0.75){
        if(!ap._smRefl && _smCanParry(f)){   // ⚔️ Cheems gạt bật: bay ngược về kẻ thả, tạm sang phe Cheems tới lúc trúng chủ (tối đa 2s)
          const _sp=Math.max(4,Math.hypot(ap.vx,ap.vy)), _b=_smAimBack(f,ap.owner,ap.x,ap.y,_sp*1.15), _pa=Math.atan2(-_ady,-_adx), _pd=_apS+f.size*0.75+2;
          ap.vx=_b.vx; ap.vy=_b.vy; ap.x=f.x+Math.cos(_pa)*_pd; ap.y=f.y+Math.sin(_pa)*_pd;
          ap._smRefl={by:f,team0:ap.team,t:120}; ap.team=f.team; _smParryFx(f,ap.x,ap.y); continue;
        }
        if(ap._garyEarth && !ap._smRefl){
          // 🌍 HÚT: địch mất 5% máu TỐI ĐA + nhỏ đi 5%; đúng phần đó chuyển sang Gary, quả đất cũng to lên tương ứng
          const _gy=ap.owner;
          // 5% tính theo MÁU TỐI ĐA GỐC chứ không phải máu tối đa hiện tại. Lấy theo hiện tại thì mỗi cú chỉ
          // gặm 5% của phần còn lại → tụt kiểu hình học, mãi không về 0. Theo gốc thì mất đều 50/cú với meme
          // 1000 máu → đúng 20 cú chạm là cạn sạch.
          if(f._geBaseMax===undefined) f._geBaseMax=f.maxHp;
          const _steal=Math.max(1, Math.round(f._geBaseMax*0.05));
          const _dSize=f.size*0.05;
          _geSilentDmg=true;
          f.takeDamage(_steal, _gy);
          _geSilentDmg=false;
          f.maxHp=Math.max(1, f.maxHp-_steal);
          if(f.hp>f.maxHp) f.hp=f.maxHp;
          f.size=Math.max(8, f.size-_dSize);
          if(_gy && !_gy.dead){
            _gy.maxHp+=_steal; _gy.hp=Math.min(_gy.maxHp, _gy.hp+_steal);
            // ⛔ Gary KHÔNG to lên theo nữa — chỉ ăn máu tối đa. Phần kích thước hút được dồn hết vào QUẢ ĐẤT.
            // ⛔ KHÔNG có hiệu ứng hồi máu ở đây: Gary ăn thêm MÁU TỐI ĐA chứ không phải được hồi máu.
            //    Cũng không thêm chữ nổi — game chỉ cho hiện SỐ DAME, mọi chữ khác bị lọc bỏ mỗi frame.
          }
          ap.size+=_dSize;                       // quả đất to lên đúng phần vừa hút
          // 🌍 2vs2 / LAST ONE STANDING: quả đất cũng chỉ được phình tối đa GẤP ĐÔI, cùng luật với nhân vật
          // (xem Fighter.update) — sàn cỡ 1vs1 mà 4 con thì quả đất vô hạn là nuốt sạch sân.
          if(duoCtx||ffa3Ctx) ap.size=Math.min(ap.size, (ap._geBaseSize||26)*2);
          _geSpawnWisps(ap, f);                  // 🌬 vài làn khí sinh lực bị rút khỏi địch, bay vào quả đất
        } else {
        const _apBy=ap._smRefl?ap._smRefl.by:ap.owner;   // ⚔️ quả bị Cheems gạt về: dame tính cho Cheems (quả đất Gary = 5% máu gốc, không hút)
        f.takeDamage(ap._garyEarth ? Math.max(1,Math.round((f._geBaseMax||f.maxHp)*0.05)) : ap.dmg, _apBy);
        // ☭ liềm: 15% chảy máu (DOT riêng _slBleed, xem update() chung). Búa giờ không còn nảy — xem _slHammerTick().
        if(ap._stalinSickle && Math.random()<0.15){ f._slBleed=Math.max(f._slBleed||0,180); f._slBleedDmg=15; f._slBleedSrc=_apBy; }
        }
        if(ap._smRefl){ ap.team=ap._smRefl.team0; ap._smRefl=null; }   // trúng chủ rồi → về lại phe cũ
        const _apKAng=Math.atan2(_ady,_adx);
        // táo bật ngược lại (không biến mất) — nảy ra xa khỏi địch vừa trúng, KHÔNG đẩy lùi địch (giống va tường)
        const _apBSpd=Math.sqrt(ap.vx*ap.vx+ap.vy*ap.vy)||4;
        ap.vx=-Math.cos(_apKAng)*_apBSpd; ap.vy=-Math.sin(_apKAng)*_apBSpd;
        // 🌍 Quả đất Gary không có hồi chiêu, nên phải TỰ TÁCH RA khỏi thân địch ngay trong frame này.
        // Chỉ đảo vận tốc là chưa đủ: nếu 2 thân còn chồng nhau thì frame sau nó lại tính là "chạm" lần nữa
        // → 1 lần lướt qua cạo mất cả đống máu. Đẩy hẳn ra ngoài tầm chạm thì đúng 1 CÚ CHẠM = 1 lần hút.
        if(ap._garyEarth){
          // ⚠️ phải dùng ap.size MỚI (nó vừa phình lên ở trên) chứ không phải _apS chụp từ đầu vòng lặp — dùng
          // cỡ cũ thì đẩy ra còn thiếu, frame sau vẫn chạm → 1 cú lướt qua cạo 2-3 lần. Chừa thêm biên bằng
          // đúng 1 lần tốc bay để địch có đi ngược lại cũng không kịp dính lần nữa.
          const _geD=(ap.size+f.size*0.75)+8+_apBSpd;
          ap.x=f.x-Math.cos(_apKAng)*_geD;
          ap.y=f.y-Math.sin(_apKAng)*_geD;
        }
        if(!ap._hitCDs) ap._hitCDs={};
        // ⏱️ hồi chiêu gắn RIÊNG trên từng quả (ap._hitCDs) — mỗi quả 1 đồng hồ, không tính chung giữa các quả
        ap._hitCDs[hitKey] = ap._garyEarth ? 6 : 30; // 🌍 Gary: 0.1s trước khi hút tiếp phe này; 🍎 táo thường: 0.5s mỗi quả (trước là 0.75s)
        spawnParticles(ap.x,ap.y,'#e53935',8);
        addShake(3,5);
        if(ap._stalinSickle) playSample('stalin_sickle_hit',0.8);
        else (ap.dmg<=50?playSample('hit_light',0.15):ap.dmg<150?playSample('hit_mid',0.3):playSample('hit_heavy',0.35)); // tiếng theo mức dame, đồng bộ với hệ thống chung
      }
    }
    // táo cũng phải va trúng được đơn vị triệu hồi (trước đây chỉ check fighters, bỏ sót lính/tượng/dao — cùng lỗi đã sửa ở _findClosestEnemy/this.enemy)
    for(const _arr of _hpSummonArrays()){
      for(const s of _arr){
        if(s.team===ap.team||s.dead||s.hp<=0) continue;
        const hitKey='t'+s.team;
        if(ap._hitCDs && ap._hitCDs[hitKey]>0) continue;
        const _sadx=s.x-ap.x, _sady=s.y-ap.y;
        if(Math.sqrt(_sadx*_sadx+_sady*_sady)<_apS+s.size*0.75){
          s.takeDamage(ap.dmg, ap.owner);
          if(ap._stalinSickle && Math.random()<0.15){ s._slBleed=Math.max(s._slBleed||0,180); s._slBleedDmg=15; s._slBleedSrc=ap.owner; }
          const _apKAng2=Math.atan2(_sady,_sadx);
          const _apBSpd2=Math.sqrt(ap.vx*ap.vx+ap.vy*ap.vy)||4;
          ap.vx=-Math.cos(_apKAng2)*_apBSpd2; ap.vy=-Math.sin(_apKAng2)*_apBSpd2;
          if(!ap._hitCDs) ap._hitCDs={};
          ap._hitCDs[hitKey] = ap._garyEarth ? 6 : 30;   // cùng nhịp với nhánh fighter: 🌍 Gary 0.1s, 🍎 táo 0.5s mỗi quả
          spawnParticles(ap.x,ap.y,'#e53935',8);
          addShake(3,5);
          if(ap._stalinSickle) playSample('stalin_sickle_hit',0.8);
          else (ap.dmg<=50?playSample('hit_light',0.15):ap.dmg<150?playSample('hit_mid',0.3):playSample('hit_heavy',0.35));
        }
      }
    }
    // chống đứng yên: va chạm dồn dập (tường/đồng đội) giảm tốc dần theo thời gian → ép về sàn tốc độ tối thiểu
    const _apCurSpd=Math.sqrt(ap.vx*ap.vx+ap.vy*ap.vy);
    const _apMinSpd=2.5;
    if(_apCurSpd<_apMinSpd){
      const _apRestoreAng = _apCurSpd>0.05 ? Math.atan2(ap.vy,ap.vx) : Math.random()*Math.PI*2;
      ap.vx=Math.cos(_apRestoreAng)*_apMinSpd; ap.vy=Math.sin(_apRestoreAng)*_apMinSpd;
    }
    if(ap._garyEarth) _geDrawWisps(ap);
    ctx.save();
    ctx.translate(ap.x,ap.y);
    ctx.rotate(ap.rot||0);
    // quả trái đất của Gary phải TRÒN → qua _emojiSpriteFit (xem lý do ở đó). Táo của Apple Cat giữ nguyên như cũ.
    if(ap._stalinSickle && STALIN_SICKLE_IMG.complete && STALIN_SICKLE_IMG.naturalWidth>0) ctx.drawImage(STALIN_SICKLE_IMG, -_apS,-_apS,_apS*2,_apS*2);
    else ctx.drawImage((ap._garyEarth?_emojiSpriteFit:_emojiSprite)(ap.emoji||'🍎',200), -_apS,-_apS,_apS*2,_apS*2);
    ctx.restore();
  }

  _fwDraw();   // 🌼 Flowery (đồng hành Flower Cat) — vẽ cùng lớp với bông hoa
  // ===== FLOWER CAT: bông hoa vật lý — nảy khắp sàn, bật lại như va tường với BẤT KỲ ai (không hại ai), CHỈ kích hoạt Siêu Việt khi chạm ĐÚNG chủ nhân =====
  for(let _fi=flowers.length-1;_fi>=0;_fi--){
    const fl=flowers[_fi];
    if(!fl.owner || fl.owner.dead){ flowers.splice(_fi,1); continue; }
    if(_fwFlowerDrop(fl)) continue;    // 🌼 đang rơi từ tay Flowery xuống sàn (chưa tương tác)
    if(_fwFrozen()){ _flDrawFlower(fl); continue; }   // ⏱️ Jotaro dừng thời gian: hoa đứng im giữa không trung
    const _flKick=_fwFlowerFly(fl);    // 🌼 bị Flowery đá: bay thẳng về chủ (xuyên qua mọi thứ, vướng địch thì gây dame)
    const _flS=fl.size;
    if(!_flKick){
    fl.x+=fl.vx; fl.y+=fl.vy;
    fl.rot=(fl.rot||0)+0.1;
    if(fl.x-_flS<0){ fl.x=_flS; fl.vx=Math.abs(fl.vx)*0.92; }
    if(fl.x+_flS>W){ fl.x=W-_flS; fl.vx=-Math.abs(fl.vx)*0.92; }
    if(fl.y-_flS<0){ fl.y=_flS; fl.vy=Math.abs(fl.vy)*0.92; }
    if(fl.y+_flS>H){ fl.y=H-_flS; fl.vy=-Math.abs(fl.vy)*0.92; }
    const _flSpd=Math.sqrt(fl.vx*fl.vx+fl.vy*fl.vy);
    if(_flSpd<2.91){ const _flAng=_flSpd>0.05?Math.atan2(fl.vy,fl.vx):Math.random()*Math.PI*2; fl.vx=Math.cos(_flAng)*2.91; fl.vy=Math.sin(_flAng)*2.91; } // sàn tốc: 2.2 → 2.53 (+15%) → 2.91 (+15% nữa), giữ đúng tốc kể cả sau khi nảy tường mất đà
    }
    // (anh 15/12) tiếng "Jarona" giờ là Flowery hô lúc lao ra đá hoa (js/flowery.js), không phát lúc hoa sắp chạm nữa
    let _flTriggered=false;
    // ⚠️ TỪNG XUYÊN QUA: vòng va chạm chỉ quét `fighters` (4 đấu thủ chính) nên hoa bay xuyên thẳng qua
    // mọi đơn vị triệu hồi (2 mèo đồng đội của Crying Cat, lính Commander/German, hiệp sĩ Doge...).
    // Comment ngay phía trên đã ghi rõ ý định "va với BẤT KỲ ai" — phải quét thêm _hpSummonArrays().
    const _flBodies=fighters.concat(...(_hpSummonArrays()));
    for(const f of _flBodies){
      if(f.dead || (f.hp!==undefined && f.hp<=0)) continue;
      const _fdx=fl.x-f.x, _fdy=fl.y-f.y, _fd=Math.sqrt(_fdx*_fdx+_fdy*_fdy);
      const _fMinD=_flS+f.size*0.75;
      if(_fd<_fMinD && _fd>0.001){
        if(f===fl.owner){
          // 🌸 (anh 15/12 tối) BỎ hồi 69 máu: chạm hoa chỉ kích hoạt Siêu Việt
          _flowerStartTranscend(f);
          flowers.splice(_fi,1);
          _flTriggered=true;
          break;
        } else if(!_flKick && !fl.fwHold){
          const _fnx=_fdx/_fd, _fny=_fdy/_fd;
          fl.x=f.x+_fnx*_fMinD; fl.y=f.y+_fny*_fMinD;
          const _fdot=fl.vx*_fnx+fl.vy*_fny;
          if(_fdot<0){ fl.vx-=2*_fdot*_fnx; fl.vy-=2*_fdot*_fny; }
        }
      }
    }
    if(_flTriggered) continue;
    _fwFlowerTrail(fl);  // 🌼 vệt bóng xanh lúc bị đá
    _flDrawFlower(fl);   // 🌸 hoa vẽ thật (thay emoji)
  }

  // ===== 🐟 CÁ CỦA YUKI: nằm chờ trên sàn, Yuki chạm vào thì ăn và hồi 50 máu =====
  for(let _yi=yukiFish.length-1;_yi>=0;_yi--){
    const fi=yukiFish[_yi];
    fi.t++;
    if(--fi.life<=0){ yukiFish.splice(_yi,1); continue; }
    if(fi.bay>0){
      fi.bay--;
      fi.x+=fi.vx; fi.y+=fi.vy;
      fi.vy+=0.42;                                   // trọng lực nhẹ → đường bay thành vòng cung
      fi.vx*=0.94; fi.vy*=0.94;
      fi.rot+=fi.spin;
      const _m=18;
      if(fi.x<_m){ fi.x=_m; fi.vx=Math.abs(fi.vx)*0.5; }
      if(fi.x>W-_m){ fi.x=W-_m; fi.vx=-Math.abs(fi.vx)*0.5; }
      if(fi.y<_m){ fi.y=_m; fi.vy=Math.abs(fi.vy)*0.5; }
      if(fi.y>H-_m){ fi.y=H-_m; fi.vy=-Math.abs(fi.vy)*0.45; fi.spin*=0.6; }
      if(fi.bay===0) fi.rot=0;
      if(fi.t%3===0) _hitParticles(fi.x,fi.y,'#81d4fa',2,false,true);
    }
    let _an=false;
    for(const f of fighters){
      if(f.type!=='yuki' || f.dead) continue;
      if(fi.bay>0 && fi.src===f) continue;             // 🦭🦭 Yuki vs Yuki: ăn được cá của nhau, nhưng con vừa bị húc phải chờ cá rơi xuống sàn
      if(Math.hypot(f.x-fi.x, f.y-fi.y) < f.size+12){
        f.size*=1+YK_FISH_GROW; f._ykFishN=(f._ykFishN||0)+1;   // 🐟 mỗi con cá to thêm 3%
        f.hp=Math.min(f.maxHp, f.hp+50);
        _healFloat(f.x,f.y,f.size,50,f);                 // luôn hiện số hồi, kể cả đang full máu
        _healSfx(50);
        _hitParticles(fi.x,fi.y,'#4fc3f7',10,false,true);
        playSample('hit_light',0.4);
        yukiFish.splice(_yi,1); _an=true; break;
      }
    }
    if(_an) continue;
    const _dangBay=fi.bay>0;
    const _bob=_dangBay?0:Math.sin(fi.t/14)*3;
    const _R=15;
    ctx.save();
    ctx.globalAlpha = fi.life<60 ? fi.life/60 : 1;
    if(!_dangBay){
      ctx.save(); ctx.globalAlpha*=0.25; ctx.fillStyle='#000';
      ctx.beginPath(); ctx.ellipse(fi.x, fi.y+_R*0.78, _R*0.62, _R*0.20, 0, 0, Math.PI*2); ctx.fill(); ctx.restore();
      ctx.save(); ctx.globalCompositeOperation='lighter';
      const _pl=0.30+0.22*Math.sin(fi.t/16);
      const _g=ctx.createRadialGradient(fi.x,fi.y,2,fi.x,fi.y,_R*1.7);
      _g.addColorStop(0,`rgba(79,195,247,${_pl.toFixed(3)})`);
      _g.addColorStop(1,'rgba(79,195,247,0)');
      ctx.fillStyle=_g; ctx.beginPath(); ctx.arc(fi.x,fi.y,_R*1.7,0,Math.PI*2); ctx.fill(); ctx.restore();
    }
    ctx.translate(fi.x, fi.y+_bob);
    ctx.rotate(_dangBay ? fi.rot : Math.sin(fi.t/22)*0.16);
    ctx.drawImage(_emojiSpriteFit('🐟',200), -_R,-_R, _R*2,_R*2);
    ctx.restore();
  }

  // ===== LOADING CAT: mũi tên phép vĩnh viễn — bay xuyên phá liên tục lúc chủ "loading", cắm im vào tường lúc chủ đang di chuyển =====
  for(let _li=loadingArrows.length-1;_li>=0;_li--){
    const ar=loadingArrows[_li];
    const _laOwner=ar.owner;
    if(!_laOwner || _laOwner.dead){ if(ar._flyMusic){ _stopLoopAudio(ar._flyMusic); } loadingArrows.splice(_li,1); continue; }
    if(ar._smRefl && --ar._smRefl.t<=0){ ar.team=ar._smRefl.team0; ar._smRefl=null; }   // ⚔️ hết hiệu lực gạt bật → về phe cũ
    const _arS=9;
    if(_laOwner._loadPhase==='loading'){
      // 🎵 tiếng rít mũi tên bay — loop liên tục suốt lúc đang xuyên phá, tạm dừng khi cắm vào tường
      if(!ar._flyMusic){
        ar._flyMusic = AUDIO_SAMPLES['loading_arrow_fly']?.cloneNode();
        if(ar._flyMusic){ ar._flyMusic.loop=true; ar._flyMusic.volume=0.6; _registerBgMusic(ar._flyMusic,0.6); _mixRoute(ar._flyMusic); }
      }
      if(ar._flyMusic && ar._flyMusic.paused){ ar._flyMusic.play().catch(()=>{}); }
      if(ar._planted){
        // vừa hết pha di chuyển, mũi tên đang cắm im vào tường → giật ra, bay ngược vào sân
        const _reAng=(ar.angle||0)+Math.PI+(Math.random()-0.5)*0.8;
        ar.vx=Math.cos(_reAng)*LA_SPD; ar.vy=Math.sin(_reAng)*LA_SPD; ar.angle=_reAng;
        ar._planted=false; ar.trail=[]; ar._commit=8;
      }
      // 🏹 MŨI TÊN YAKA (Yondu): bay theo QUÁN TÍNH, chỉ bẻ lái được từ từ về phía địch gần nhất (LA_TURN rad/tick) →
      //    lao xuyên qua người rồi còn trượt đi 1 đoạn (LA_COMMIT tick không bẻ lái), phải lượn 1 vòng mới quay lại đâm tiếp
      //    → KHÔNG thể đứng trong người địch mà đâm liên tục.
      { let a=Math.atan2(ar.vy,ar.vx);
        if((ar._commit||0)>0) ar._commit--;
        else { const _t=_findClosestEnemy(ar.team, ar.x, ar.y);
          if(_t){ const want=Math.atan2(_t.y-ar.y,_t.x-ar.x), d=Math.atan2(Math.sin(want-a),Math.cos(want-a)); a+=Math.max(-LA_TURN,Math.min(LA_TURN,d)); } }
        ar.vx=Math.cos(a)*LA_SPD; ar.vy=Math.sin(a)*LA_SPD; }
      ar.x+=ar.vx; ar.y+=ar.vy;
      if(ar.x-_arS<0){ ar.x=_arS; ar.vx=Math.abs(ar.vx); }
      if(ar.x+_arS>W){ ar.x=W-_arS; ar.vx=-Math.abs(ar.vx); }
      if(ar.y-_arS<0){ ar.y=_arS; ar.vy=Math.abs(ar.vy); }
      if(ar.y+_arS>H){ ar.y=H-_arS; ar.vy=-Math.abs(ar.vy); }
      ar.angle=Math.atan2(ar.vy,ar.vx);
      ar.trail.push({x:ar.x,y:ar.y});
      if(ar.trail.length>LA_TRAIL) ar.trail.shift();   // vệt sáng đỏ dài phía sau (đi theo đúng đường cong đã bay)
      // xuyên qua địch gây dame (piercing — không bật lại/không biến mất khi trúng).
      // ⚠️ KHÔNG dùng cooldown theo thời gian: mỗi LẦN CHẠM chỉ gây dame ĐÚNG 1 lần, tính từ frame
      // đầu tiên mũi tên chồng lấn hitbox mục tiêu; phải bay HẲN RA KHỎI hitbox đó thì mới reset và
      // trúng lại được. Nhờ vậy mũi tên kẹt/đứng yên trong người địch không spam dame.
      // áp dụng cho CẢ fighter thật lẫn mọi lính/summon có máu (commanderSoldiers/germanSoldiers/dogeKnights), không chỉ fighters
      if(!ar._inside) ar._inside=new Set();
      const _px=ar._px??ar.x, _py=ar._py??ar.y;   // vị trí frame trước → xét va chạm theo CẢ ĐOẠN bay (mũi tên nhanh không lọt qua người)
      const _laTouch=(t)=>{
        const _sx=ar.x-_px, _sy=ar.y-_py, _sl=_sx*_sx+_sy*_sy, _u=_sl>0?Math.max(0,Math.min(1,((t.x-_px)*_sx+(t.y-_py)*_sy)/_sl)):1;
        if(Math.hypot(t.x-(_px+_sx*_u), t.y-(_py+_sy*_u)) < _arS+t.size*0.85){   // hitbox rộng hơn: mũi tên lướt qua người là tính trúng
          if(!ar._inside.has(t)){
            ar._inside.add(t);
            if(!ar._smRefl && _smCanParry(t)){   // ⚔️ Cheems gạt bật mũi tên → lao ngược về chủ, tạm sang phe Cheems
              const _b=_smAimBack(t,_laOwner,ar.x,ar.y,24); ar.vx=_b.vx; ar.vy=_b.vy; ar.angle=_b.a; ar.trail=[];
              ar._smRefl={by:t,team0:ar.team,t:90}; ar.team=t.team; _smParryFx(t,ar.x,ar.y); return;
            }
            t.takeDamage(80, ar._smRefl?ar._smRefl.by:_laOwner, false, false, '', null);
            if(ar._smRefl){ ar.team=ar._smRefl.team0; ar._smRefl=null; }
            ar._commit=LA_COMMIT;   // xuyên qua rồi trượt tiếp theo quán tính, chưa bẻ lái ngay
            _laHitFx(t, ar.x, ar.y);   // ✨ dư âm đỏ nhẹ ở điểm va chạm
          }
        } else if(ar._inside.has(t)) ar._inside.delete(t); // đã xuyên ra khỏi meme → reset, lần chạm sau lại ăn dame
      };
      for(const f of fighters){
        if(f.team===ar.team||f.dead){ ar._inside.delete(f); continue; }
        _laTouch(f);
      }
      for(const _arr of _hpSummonArrays()){
        for(const s of _arr){
          if(s.team===ar.team||s.dead||s.hp<=0){ ar._inside.delete(s); continue; }
          _laTouch(s);
        }
      }
      ar._px=ar.x; ar._py=ar.y;
    } else {
      // tạm dừng tiếng rít khi mũi tên đang cắm im (không bay)
      ar._px=ar._py=undefined;   // đang cắm im: lần bay sau xét va chạm từ đúng chỗ cắm
      if(ar._flyMusic && !ar._flyMusic.paused){ try{ ar._flyMusic.pause(); }catch(e){} }
      if(!ar._planted){
        // vừa chuyển sang pha di chuyển → cắm im vào cạnh tường gần nhất, đứng yên tới khi chủ loading lại
        const dL=ar.x, dR=W-ar.x, dT=ar.y, dB=H-ar.y, dMin=Math.min(dL,dR,dT,dB);
        if(dMin===dL){ ar.x=_arS; ar.angle=Math.PI; }
        else if(dMin===dR){ ar.x=W-_arS; ar.angle=0; }
        else if(dMin===dT){ ar.y=_arS; ar.angle=-Math.PI/2; }
        else { ar.y=H-_arS; ar.angle=Math.PI/2; }
        ar.vx=0; ar.vy=0; ar.trail=[];
        ar._planted=true;
      }
    }
    _laDrawArrow(ar, _laOwner._loadPhase==='loading');   // 🏹 mũi tên Yaka + vệt sáng đỏ
    // ⏳ hiệu ứng loading spinner (cánh quạt xoay, cạnh dài) ở phần ĐẦU chủ nhân — chỉ hiện lúc đang loading
    if(_laOwner._loadPhase==='loading'){
      // avatar lật theo hướng quay mặt về phía địch (y hệt logic facingLeft trong draw() chính) → offset đầu phải lật CÙNG CHIỀU,
      // không thì lúc con mèo quay hướng khác, spinner đứng yên 1 chỗ sẽ lộ ra đang nằm ở đuôi thay vì đầu
      // ⏳ vòng xoay loading nằm GIỮA TRÁN (đo trên ảnh đại diện mới: LA_HEAD theo tỉ lệ khung ảnh), lật theo hướng ảnh đang vẽ
      const _lsL=_laOwner._lastSprite, _lsFl=(_lsL && (_lsL.fl||_lsL.flip))?-1:1;
      const _lsCx=_lsL ? _laOwner.x+_lsFl*(LA_HEAD.x-0.5)*_lsL.dw : _laOwner.x;
      const _lsCy=_lsL ? _laOwner.y+(LA_HEAD.y-0.5)*_lsL.dh : _laOwner.y-_laOwner.size*0.4;
      const _lsN=12, _lsR=_laOwner.size*0.13, _lsRayLen=_laOwner.size*0.16, _lsRayW=_laOwner.size*0.034;
      const _lsRot=(Math.floor(Date.now()/70)%12)*(Math.PI*2/12);   // nhảy từng nấc như vòng loading thật (⚠️ phải %12: góc hàng tỉ radian bị GPU làm tròn float32 → 12 vạch chồng lên nhau còn 1)
      ctx.save();
      for(let si=0;si<_lsN;si++){
        const _lsAng=_lsRot+si/_lsN*Math.PI*2;
        ctx.save();
        ctx.globalAlpha=Math.max(0.12, 1-si/_lsN);
        ctx.translate(_lsCx,_lsCy);
        ctx.rotate(_lsAng);
        ctx.fillStyle='#ffffff';
        ctx.beginPath();
        ctx.roundRect(_lsR, -_lsRayW/2, _lsRayLen, _lsRayW, _lsRayW/2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
  }

  // ===== BANANA PEELS =====
  for(let i=bananaPeels.length-1;i>=0;i--){
    const bp=bananaPeels[i];
    bp.life--;
    if(bp.life<=0){ bananaPeels.splice(i,1); continue; }
    const bpAlpha = bp.life<90 ? bp.life/90 : 1.0; // fade out 1.5s cuối
    // tick per-peel hit cooldowns
    if(bp._hitCDs){ for(const k in bp._hitCDs){ bp._hitCDs[k]=Math.max(0,bp._hitCDs[k]-1); } }
    // collision — stacking: không xóa peel, dùng per-team hitCD
    for(const f of fighters){
      if(f.team===bp.team||f.dead) continue;
      const hitKey='t'+f.team;
      if(bp._hitCDs&&bp._hitCDs[hitKey]>0) continue;
      const dx3=f.x-bp.x, dy3=f.y-bp.y;
      if(Math.sqrt(dx3*dx3+dy3*dy3)<64+f.size*0.4){
        // xoá vỏ khi giẫm
        // hướng slip = hướng đang di chuyển của địch
        const fspd=Math.sqrt(f.vx*f.vx+f.vy*f.vy);
        f._slipDir = fspd>0.5 ? Math.atan2(f.vy,f.vx) : Math.random()*Math.PI*2;
        f._slipTimer = 240; f._slipBanana = true;   // 🍌 trượt TỚI KHI đập tường (tối đa 4s) rồi mới ngã ngửa (anh 18/11)
        f._slipStacks = (f._slipStacks||0) + 1;
        _hitParticles(f.x,f.y,'#fff176',8);
        bananaPeels.splice(i,1); // xoá vỏ khi giẫm
        break; // thoát inner loop, vỏ đã bị xóa
      }
    }
    for(const s of germanSoldiers){
      if(s.team===bp.team||s.dead||s.hp<=0) continue;
      if(bp._hitCDs&&bp._hitCDs['s'+s.team]>0) continue;
      const dxs=s.x-bp.x, dys=s.y-bp.y;
      if(Math.sqrt(dxs*dxs+dys*dys)<64+s.size*0.4){
        const sspd=Math.sqrt(s.vx*s.vx+s.vy*s.vy);
        s._slipDir=sspd>0.5?Math.atan2(s.vy,s.vx):Math.random()*Math.PI*2;
        s._slipTimer=120; s._slipStacks=(s._slipStacks||0)+1;
        if(!bp._hitCDs) bp._hitCDs={};
        bp._hitCDs['s'+s.team]=90;
        _hitParticles(s.x,s.y,'#fff176',8);
      }
    }
    // draw peel — dùng hình ảnh thật
    ctx.save(); ctx.globalAlpha=bpAlpha;
    ctx.translate(bp.x,bp.y);
    const _bpDraw = BANANA_PEEL_IMG._proc || BANANA_PEEL_IMG;
    if(BANANA_PEEL_IMG.complete && BANANA_PEEL_IMG.naturalWidth>0){
      const pw=63, ph=63;
      ctx.drawImage(_bpDraw,-pw/2,-ph/2,pw,ph);
    }
    ctx.restore();
  }

  // ===== WET CAT: tính dame 0.5s/lần cho địch (+ đơn vị triệu hồi có máu) chạm vào vũng — CHẠM MÉP cũng tính (cộng thêm
  // bán kính bản thân mục tiêu vào hitR, không chỉ mỗi tâm điểm mới tính) (phần VẼ vũng đã blit sớm hơn, ngay sau drawArena(),
  // để nằm DƯỚI chân nhân vật thay vì đè lên trên — xem chỗ gọi _drlTrailCache ngay đầu loop()) =====
  if(droolPuddles.length){
    const _drlPuddleHit=(target)=>{
      if((target._drlDmgCD||0)>0){ target._drlDmgCD--; return null; }
      for(const p of droolPuddles){
        if(p.team===target.team) continue; // vũng của chính mình/đồng minh không gây hại
        const _dhx=target.x-p.x, _dhy=target.y-p.y, _rr=p.hitR+(target.size||0);
        if(_dhx*_dhx+_dhy*_dhy < _rr*_rr) return p;
      }
      return null;
    };
    for(const f of fighters){
      if(f.dead) continue;
      const _drlHit=_drlPuddleHit(f);
      if(_drlHit){
        // ⚠️ truyền THẲNG owner (Fighter thật đã để lại vũng) làm attacker — trước đây truyền {team,x:f.x,y:f.y} (toạ độ NẠN NHÂN,
        // không phải Wet Cat), khiến _duoResolveAttacker() ở 2vs2 đoán nhầm sang BẤT KỲ đồng đội nào đứng gần nạn nhân lúc đó
        // (vũng dãi là vệt để lại VĨNH VIỄN, Wet Cat thật có thể đã đi xa từ lâu) — ghi nhầm DEALT cho người không hề gây dame
        f.takeDamage(40, _drlHit.owner||{team:_drlHit.team,x:f.x,y:f.y}, false, true); // isBurn=true: dame theo thời gian, không tính là "1 đòn" riêng
        f._drlDmgCD=30; // 0.5s
        _hitParticles(f.x,f.y,'#4fc3f7',2,false,true);
        // 🌫️ isBurn=true tự bỏ qua flash/rung (tránh spam mỗi 0.5s cho MỌI loại DOT trong game) — nhưng dame độc của Wet Cat
        // muốn CÓ cảm giác trúng đòn rõ ràng như dame thường, nên tự thêm riêng tại đây, không đụng tới hành vi isBurn chung
        f.flash=12; f.actionState='hurt'; f.actionTimer=16;
        addShake(2,4);
        playSample('hit_light',0.15); // 40 dmg → hit_light, đúng thang tiếng dùng chung của game
                                      // (isBurn=true vốn tắt tiếng cho MỌI dame theo thời gian, nên phải gọi riêng tại đây)
      }
    }
    // đơn vị triệu hồi có máu thật (lính Commander/German, Doge Knight, tượng Mewing, dao Capybara...) — cùng model _summonTakeDamage() dùng chung
    for(const arr of _hpSummonArrays()){
      for(const s of arr){
        if(s.dead || s.hp<=0) continue;
        const _drlHit=_drlPuddleHit(s);
        if(_drlHit){
          _summonTakeDamage(s, 40, _drlHit.owner||{team:_drlHit.team,x:s.x,y:s.y}, false, true); // xem giải thích owner ở nhánh fighters phía trên
          s._drlDmgCD=30;
          _hitParticles(s.x,s.y,'#4fc3f7',2,false,true);
          playSample('hit_light',0.15);
        }
      }
    }
  }

  // ===== ALIEN CAT: đĩa bay — bay vào (in) → dừng trên đầu địch hút lên xoay 2s (hover) → bay ra (out) rồi biến mất =====
  for(let i=alienUfos.length-1;i>=0;i--){
    const u=alienUfos[i];
    u.t++;
    if(u.state==='in'){
      const _uspd=6.5;
      const _udx=u.hoverX-u.x, _udy=u.hoverY-u.y, _ud=Math.sqrt(_udx*_udx+_udy*_udy)||1;
      if(_ud<_uspd){
        u.x=u.hoverX; u.y=u.hoverY; u.state='hover'; u.t=0;
        if(u.target && !u.target.dead){
          u.target.stun=Math.max(u.target.stun,120);
          u.target._acAbductTimer=120;
          u.target.vx=0; u.target.vy=0;
          spawnParticles(u.target.x,u.target.y,'#b2ff59',10,false,true);
          playSample('kermit_pull',0.6);
        }
      } else { u.x+=_udx/_ud*_uspd; u.y+=_udy/_ud*_uspd; }
    } else if(u.state==='hover'){
      // bám sát mục tiêu (phòng khi bị hất nhẹ ngay trước lúc stun kịp áp dụng)
      if(u.target && !u.target.dead){ u.hoverX=u.target.x; u.hoverY=Math.max(50,u.target.y-u.target.size-46); u.x=u.hoverX; u.y=u.hoverY; }
      if(u.t>=120 || !u.target || u.target.dead){
        if(u.target) u.target._acAbductTimer=0;
        u.state='out'; u.t=0;
        u.outX = u.x<W/2 ? -80 : W+80; u.outY=u.y-40;
      }
    } else { // 'out'
      const _uspd=7.5;
      const _udx=u.outX-u.x, _udy=u.outY-u.y, _ud=Math.sqrt(_udx*_udx+_udy*_udy)||1;
      if(_ud<_uspd || u.t>100){
        if(u.sound){ try{ u.sound.pause(); u.sound.currentTime=0; }catch(e){} } // đĩa bay biến mất — dừng hẳn tiếng ngay, không kéo dài sang lượt sau
        alienUfos.splice(i,1); continue;
      }
      u.x+=_udx/_ud*_uspd; u.y+=_udy/_ud*_uspd;
    }
    _acDrawUfo(u);
  }

  // ===== COUGH CAT: bọc đờm độc đang bay giữa không trung — bay theo vòng cung, hết giờ thì VỠ RA thành 3 con virus văng tung toé =====
  for(let i=coughBlobs.length-1;i>=0;i--){
    const cb=coughBlobs[i];
    cb.t--;
    const _cbT=1-cb.t/cb.tMax, _cbEase=1-(1-_cbT)*(1-_cbT);
    cb.x=cb.startX+(cb.toX-cb.startX)*_cbEase;
    cb.y=cb.startY+(cb.toY-cb.startY)*_cbEase;
    const _cbHop=Math.sin(_cbT*Math.PI)*20; // vòng cung bay lên rồi rơi xuống, chỉ ảnh hưởng vẽ
    // ⚔️ bọc đờm bay sát người Samurai Cheems → (30% / đang trong 1s gạt) chém bật ngược về kẻ khạc, nổ virus phe Cheems
    if(!cb._smChk && cb.t>0) for(const u of fighters){ if(u.type!=='samuraicheems' || u.dead || u.team===cb.team || Math.hypot(u.x-cb.x,u.y-cb.y)>u.size*1.1) continue;
      cb._smChk=true;
      if(_smCanParry(u)){ const o=cb.owner, b=_smAimBack(u,o,cb.x,cb.y,1), D=(o && !o.dead)?Math.hypot(o.x-cb.x,o.y-cb.y):140;
        cb.startX=cb.x; cb.startY=cb.y; cb.toX=Math.max(24,Math.min(W-24,cb.x+Math.cos(b.a)*D)); cb.toY=Math.max(24,Math.min(H-24,cb.y+Math.sin(b.a)*D));
        cb.t=cb.tMax; cb.team=u.team; cb.owner=u; _smParryFx(u,cb.x,cb.y); }
      break; }
    if(Math.random()<0.5) spawnParticles(cb.x,cb.y-_cbHop,'#8bc34a',1,true,false);
    if(cb.t>0){
      // vẽ bọc đờm — giọt nhớt xanh phập phồng, có 2 đốm sẫm màu cho ra chất "độc"
      ctx.save();
      ctx.translate(cb.x,cb.y-_cbHop);
      const _cbPulse=1+Math.sin(Date.now()/60)*0.08;
      ctx.scale(_cbPulse,_cbPulse);
      ctx.shadowColor='#c5e1a5'; ctx.shadowBlur=6;
      ctx.fillStyle='rgba(139,195,74,0.92)';
      ctx.beginPath(); ctx.ellipse(0,0,8,7,0,0,Math.PI*2); ctx.fill();
      ctx.shadowBlur=0;
      ctx.fillStyle='rgba(85,139,47,0.7)';
      ctx.beginPath(); ctx.arc(-2,-1,1.6,0,Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(2.5,1.5,1.2,0,Math.PI*2); ctx.fill();
      ctx.restore();
    } else {
      // 💥 vỡ bọc: nổ nhẹ + văng ra 3 con virus theo hình quạt quanh đúng hướng bọc đang bay tới, mỗi con lại bay tiếp 1 quãng ngắn rồi mới đáp đất
      spawnParticles(cb.x,cb.y,'#8bc34a',10,false,true);
      spawnPoisonParticles(cb.x,cb.y,6);
      const _cbBurstAng=Math.atan2(cb.toY-cb.startY,cb.toX-cb.startX);
      const _cbSpreads=[-0.62,0,0.62]; // quạt rộng ~71° quanh hướng bay
      for(let k=0;k<3;k++){
        const _cbAng=_cbBurstAng+_cbSpreads[k]+(Math.random()-0.5)*0.15;
        const _cbDist=45+Math.random()*55;
        const _cbLx=Math.max(24,Math.min(W-24,cb.x+Math.cos(_cbAng)*_cbDist));
        const _cbLy=Math.max(24,Math.min(H-24,cb.y+Math.sin(_cbAng)*_cbDist));
        coughGerms.push({x:cb.x,y:cb.y,startX:cb.x,startY:cb.y,landX:_cbLx,landY:_cbLy,team:cb.team,owner:cb.owner,life:600,flyT:14,flyMax:14});
      }
      coughBlobs.splice(i,1);
    }
  }

  // ===== COUGH CAT: mầm bệnh trên sàn — địch dẫm phải dính độc, tốc độ độc tăng dần theo số lần dẫm (không giới hạn) =====
  for(const u of _summonFoes(-1)){ if(!(u._coughStepCount>0)) continue; if(--u._coughPoisonTickCD<=0){ u._coughPoisonTickCD=60; _summonTakeDamage(u, 10*u._coughStepCount, u._coughAtkOwner, false, true, '💀'); } }   // 🦠 độc Cough Cat trên quân triệu hồi (1s/nhịp)
  for(let i=coughGerms.length-1;i>=0;i--){
    const cg=coughGerms[i];
    // 🦠 giai đoạn ĐANG BAY (vừa văng ra từ cú ho) — bay theo vòng cung tới điểm rơi, CHƯA tính va chạm/poison lúc này,
    // đáp đất mới thật sự trở thành "mầm bệnh" (life chỉ bắt đầu đếm sau khi rơi, không bị hao hụt bởi lúc đang bay)
    if(cg.flyT>0){
      cg.flyT--;
      const _cgT=1-cg.flyT/cg.flyMax, _cgEase=1-(1-_cgT)*(1-_cgT);
      cg.x=cg.startX+(cg.landX-cg.startX)*_cgEase;
      cg.y=cg.startY+(cg.landY-cg.startY)*_cgEase;
      const _cgHop=Math.sin(_cgT*Math.PI)*24; // vòng cung bay lên rồi rơi xuống, chỉ ảnh hưởng vẽ
      if(Math.random()<0.6) spawnParticles(cg.x,cg.y-_cgHop,'#8bc34a',1,true,false);
      ctx.save();
      ctx.translate(cg.x,cg.y-_cgHop);
      ctx.rotate(Date.now()/85+i*2);
      ctx.font='15px serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.fillText('🦠',0,0);
      ctx.restore();
      if(cg.flyT<=0){ cg.x=cg.landX; cg.y=cg.landY; spawnParticles(cg.x,cg.y,'#8bc34a',6,false,true); }
      continue;
    }
    cg.life--;
    if(cg.life<=0){ coughGerms.splice(i,1); continue; }
    const cgAlpha = cg.life<90 ? cg.life/90 : 1.0; // fade out 1.5s cuối
    for(const f of fighters){
      if(f.team===cg.team||f.dead) continue;
      const dxg=f.x-cg.x, dyg=f.y-cg.y;
      if(Math.sqrt(dxg*dxg+dyg*dyg)<31.2+f.size*0.4){ // bán kính virus +20% theo yêu cầu (26→31.2)
        f._coughStepCount=(f._coughStepCount||0)+1; // không giới hạn — càng dẫm nhiều càng đau
        f._coughPoisonTimer=Infinity; // vĩnh viễn — 1 khi đã dính là mất máu tới chết, không tự hết hạn
        f._coughAtkTeam=cg.team; // giữ lại để tương thích, KHÔNG dùng để tính DEALT nữa (xem _coughAtkOwner)
        f._coughAtkOwner=cg.owner||null; // Fighter Cough Cat THẬT đã gây nhiễm — dùng thẳng cái này để tính DEALT, chính xác
                                          // tuyệt đối, không đoán qua "đồng đội gần nạn nhân nhất" như attacker={team,x,y} (dễ vơ nhầm dame cho bất kỳ ai đứng gần)
        if((f._coughPoisonTickCD||0)<=0) f._coughPoisonTickCD=60;
        f._cvSlowTimer=90; // dẫm trúng virus: chậm 25% trong 1.5s đầu (cơ chế slow có sẵn, trước giờ chưa char nào gán)
        spawnPoisonParticles(f.x,f.y,10);
        playVFX(getLibVfxImg('Coronavirus Hit'), f.x, f.y, Math.random()*Math.PI*2, f.size*1.9, null, {durFrames:22}); // dẫm trúng virus → nổ hiệu ứng cho rõ tác động, vừa phải không lố
        coughGerms.splice(i,1); // mầm bệnh biến mất khi bị dẫm
        break;
      }
    }
    if(i<coughGerms.length && coughGerms[i]===cg) for(const u of _summonFoes(cg.team)){   // 👥 quân triệu hồi có máu dẫm phải cũng nhiễm độc
      if(Math.hypot(u.x-cg.x,u.y-cg.y)<31.2+(u.size||20)*0.4){ u._coughStepCount=(u._coughStepCount||0)+1; u._coughAtkOwner=cg.owner||null; if(!(u._coughPoisonTickCD>0)) u._coughPoisonTickCD=60; spawnPoisonParticles(u.x,u.y,8); coughGerms.splice(i,1); break; } }
    if(i>=coughGerms.length || coughGerms[i]!==cg) continue; // đã bị dẫm & xoá ở trên
    // vẽ mầm bệnh — dùng VFX "Coronavirus Pulse" (kho), tự lặp lại khi hết 1 vòng, size khớp đúng bán kính va chạm (31.2 → diameter 62.4, đã +20% theo yêu cầu)
    ctx.save(); ctx.globalAlpha=cgAlpha;
    ctx.restore();
    cg._vfxCD=(cg._vfxCD||0)-1;
    if(cg._vfxCD<=0){
      const _cgVfx=getLibVfxImg('Coronavirus Pulse');
      if(_cgVfx){ playVFX(_cgVfx, cg.x, cg.y, 0, 62.4, null, {durFrames:42}); cg._vfxCD=42; }
      else cg._vfxCD=999999; // không có VFX trong kho → không retry liên tục mỗi frame
    }
  }

  // ===== MAXWELL - THE CAT: bẫy TNT đã đặt — địch lại gần → nhấp nháy trắng 1.5s (kèm tiếng creeper) rồi mới nổ =====
  for(let i=maxwellTnts.length-1;i>=0;i--){
    const t=maxwellTnts[i];
    if(t.armTimer==null){
      // kích hoạt nhấp nháy nếu BẤT KỲ đơn vị địch nào (fighter thật hoặc lính/Knight triệu hồi) lại gần — không chỉ tính mỗi fighter chính
      // GHI NHỚ đúng (những) đơn vị đã trigger — đảm bảo NHỮNG ĐƠN VỊ ĐÓ chắc chắn dính nổ dù 1.5s sau chúng đã đi lang thang ra khỏi bán kính nổ
      t._mtTriggers = t._mtTriggers || [];
      let _mtNear=false;
      const _mtF=fighters.find(f=>f.team!==t.team && !f.dead && Math.sqrt((f.x-t.x)**2+(f.y-t.y)**2)<f.size+50);
      if(_mtF){ _mtNear=true; t._mtTriggers.push(_mtF); }
      for(const _arr of _hpSummonArrays()){
        for(const s of _arr){
          if(s.team===t.team||s.dead||s.hp<=0) continue;
          if(Math.sqrt((s.x-t.x)**2+(s.y-t.y)**2)<s.size+50){ _mtNear=true; t._mtTriggers.push(s); }
        }
      }
      if(_mtNear){
        t.armTimer=90; // 1.5s nhấp nháy trắng trước khi nổ
        playSample('creeper_explosion',0.85);
      }
    }
    if(t.armTimer!=null){
      t.armTimer--;
      if(t.armTimer<=0){
        // 💥 AOE thật sự: BẤT KỲ ai (fighter thật + lính German/Commander + Doge Knight) trong bán kính nổ đều dính, không chỉ 1 mục tiêu.
        // (những) đơn vị đã DẪM TRÚNG BẪY lúc kích hoạt LUÔN dính đòn dù giờ đã đi xa khỏi bán kính (chống bị lang thang thoát nổ)
        // bán kính nổ (hit) PHẢI khớp đúng bán kính hình ảnh VFX (không lệch số tuỳ ý) — vfx vẽ full "diameter"=_mtVfxSize (xem playVFX/vòng lặp vfxAnims: _dW tối đa = v.scale*fw = sizePx)
        const _mtVfxSize=561; // khớp đúng với sizePx truyền cho playVFX bên dưới
        const _mtBlastR=_mtVfxSize/2;
        const _mtHit=new Set();
        // ⚠️ summon/thân phụ TRƯỚC, fighters SAU — không thì con nhiều thân nhảy sang thân chưa bị quét, thoát chết
        const _mtHitFighters=()=>fighters.forEach(f=>{
          if(f.team===t.team||f.dead) return;
          const _bd=Math.sqrt((f.x-t.x)**2+(f.y-t.y)**2);
          if(_bd<_mtBlastR+f.size){ f.takeDamage(200, t.owner); f.stun=Math.max(f.stun,90); _mtHit.add(f); }
        });
        for(const _arr of _hpSummonArrays()){
          for(const s of _arr){
            if(s.team===t.team||s.dead||s.hp<=0) continue;
            const _bd=Math.sqrt((s.x-t.x)**2+(s.y-t.y)**2);
            if(_bd<_mtBlastR+s.size){ s.takeDamage(200, t.owner); _mtHit.add(s); }
          }
        }
        _mtHitFighters();   // ⚠️ quét fighters SAU cùng (xem ghi chú thứ tự ở trên)
        for(const _trig of (t._mtTriggers||[])){
          if(_mtHit.has(_trig) || _trig.dead || _trig.hp<=0) continue;
          _trig.takeDamage(200, t.owner);
          if(_trig.stun!==undefined) _trig.stun=Math.max(_trig.stun,90);
        }
        addShake(10,16);
        const _mtVfx=getLibVfxImg('tnt explosion');
        if(_mtVfx) playVFX(_mtVfx, t.x, t.y, 0, _mtVfxSize); // dame vẫn giữ nguyên 200
        else { spawnParticles(t.x,t.y,'#ff5722',20,false,true); spawnParticles(t.x,t.y,'#212121',10); }
        maxwellTnts.splice(i,1);
        continue;
      }
    }
    ctx.save();
    ctx.translate(t.x,t.y);
    const _mtPulse=1+Math.sin(Date.now()/150)*0.08;
    ctx.scale(_mtPulse,_mtPulse);
    if(MAXWELL_TNT_IMG.complete && MAXWELL_TNT_IMG.naturalWidth){
      const _mtd2=66, _mtAsp=MAXWELL_TNT_IMG.naturalWidth/MAXWELL_TNT_IMG.naturalHeight;
      const _mtdw=_mtAsp>=1?_mtd2:_mtd2*_mtAsp, _mtdh=_mtAsp>=1?_mtd2/_mtAsp:_mtd2;
      ctx.drawImage(MAXWELL_TNT_IMG,-_mtdw/2,-_mtdh/2,_mtdw,_mtdh);
      if(t.armTimer!=null){
        // nhấp nháy trắng nhanh dần khi sắp nổ — dựng sẵn sprite TNT tô trắng 1 LẦN (canvas riêng, source-in),
        // rồi chỉ crossfade alpha mỗi frame — KHÔNG dùng source-atop thẳng lên canvas chính (sẽ ăn cả nền phía sau thành ô vuông trắng)
        if(!MAXWELL_TNT_IMG._whiteVer){
          const _wc=document.createElement('canvas'); _wc.width=MAXWELL_TNT_IMG.naturalWidth; _wc.height=MAXWELL_TNT_IMG.naturalHeight;
          const _wctx=_wc.getContext('2d');
          _wctx.drawImage(MAXWELL_TNT_IMG,0,0);
          _wctx.globalCompositeOperation='source-in';
          _wctx.fillStyle='#ffffff'; _wctx.fillRect(0,0,_wc.width,_wc.height);
          MAXWELL_TNT_IMG._whiteVer=_wc;
        }
        const _blinkSpeed=40+ (1-t.armTimer/120)*160;
        const _blinkA=0.5+0.5*Math.sin(Date.now()/1000*_blinkSpeed);
        ctx.globalAlpha=Math.max(0,_blinkA);
        ctx.drawImage(MAXWELL_TNT_IMG._whiteVer,-_mtdw/2,-_mtdh/2,_mtdw,_mtdh);
        ctx.globalAlpha=1;
      }
    } else {
      ctx.font='30px serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('🧨',0,0);
    }
    ctx.restore();
  }

    // ===== SUS EXPLOSIONS (Black Imposter) =====
  for(let i=susExplosions.length-1;i>=0;i--){
    const se=susExplosions[i];
    se.life--;
    if(se.life<=0){susExplosions.splice(i,1);continue;}
    const _seT=1-se.life/se.maxLife; // 0→1 as animation plays
    const _seAlpha=(1-_seT)*0.95;
    const _seScale=0.4+_seT*0.6; // grows from 40% to 100%
    ctx.save();
    ctx.globalAlpha=_seAlpha;
    ctx.translate(se.x,se.y);
    ctx.scale(_seScale,_seScale);
    if(SUS_EXPLOSION_IMG.complete&&SUS_EXPLOSION_IMG.naturalWidth>0){
      const _ew=se.size*2.4, _eh=se.size*2.4*(224/250);
      ctx.drawImage(SUS_EXPLOSION_IMG,-_ew/2,-_eh/2,_ew,_eh);
    }
    ctx.restore();
  }
  // Sword slash effect (imp_melee)
  for(let i=swordSlashes.length-1;i>=0;i--){
    const _sw=swordSlashes[i];
    _sw.life--;
    if(_sw.life<=0){swordSlashes.splice(i,1);continue;}
    const _swT=1-_sw.life/_sw.maxLife;
    const _swAlpha=(1-_swT)*0.92;
    const _swScale=0.5+_swT*0.7;
    if(SWORD_EFFECT_IMG.complete&&SWORD_EFFECT_IMG.naturalWidth>0){
      const _si=SWORD_EFFECT_IMG;
      const _sw_w=_sw.size*2.4, _sw_h=_sw.size*2.4;
      ctx.save();
      ctx.globalAlpha=_swAlpha;
      ctx.translate(_sw.x,_sw.y);
      ctx.rotate(_sw.angle-Math.PI/4);
      ctx.scale(_swScale,_swScale);
      ctx.drawImage(_si,-_sw_w/2,-_sw_h/2,_sw_w,_sw_h);
      ctx.restore();
    }
  }
  // 😋 Mlem Cat: vệt bắn tung toé lúc liếm trúng (xem _spawnMlemSplash) — bung ra nhanh rồi mờ dần, hình dạng
  // (góc/độ dài mỗi vệt) đã chốt cứng lúc sinh, ở đây chỉ đổi alpha + độ phình theo thời gian.
  for(let i=mlemSplashFx.length-1;i>=0;i--){
    const s=mlemSplashFx[i];
    s.life--;
    if(s.life<=0){ mlemSplashFx.splice(i,1); continue; }
    const _t=s.life/s.maxLife; // 1→0
    const _alpha=Math.min(1,_t*1.6); // bung nhanh, mờ dần đều
    const _grow=1+(1-_t)*0.35;
    ctx.save();
    ctx.translate(s.x,s.y);
    ctx.globalAlpha=_alpha;
    const _coreR=s.size*0.42*_grow;
    const _g=ctx.createRadialGradient(0,0,0,0,0,_coreR);
    _g.addColorStop(0,'rgba(10,4,20,0.95)');
    _g.addColorStop(0.55,'rgba(60,20,90,0.75)');
    _g.addColorStop(1,'rgba(90,30,140,0)');
    ctx.fillStyle=_g;
    ctx.beginPath(); ctx.arc(0,0,_coreR,0,Math.PI*2); ctx.fill();
    for(const p of s.petals){
      const _px=Math.cos(p.ang)*p.len*_grow*0.5, _py=Math.sin(p.ang)*p.len*_grow*0.5;
      ctx.save();
      ctx.translate(_px,_py);
      ctx.rotate(p.ang+p.bend);
      const _pg=ctx.createLinearGradient(-p.len*_grow*0.5,0,p.len*_grow*0.5,0);
      _pg.addColorStop(0,'rgba(70,20,110,0)');
      _pg.addColorStop(0.5,'rgba(30,8,55,0.85)');
      _pg.addColorStop(1,'rgba(90,30,140,0)');
      ctx.fillStyle=_pg;
      ctx.beginPath(); ctx.ellipse(0,0,p.len*_grow*0.5,p.wid*_grow*0.5,0,0,Math.PI*2); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle='rgba(15,5,30,0.9)';
    for(const d of s.dots){
      const _dx=Math.cos(d.ang)*d.dist*_grow, _dy=Math.sin(d.ang)*d.dist*_grow;
      ctx.beginPath(); ctx.arc(_dx,_dy,d.r,0,Math.PI*2); ctx.fill();
    }
    ctx.restore();
  }
  // Holy Cat divine beams
  for(let i=holyBeams.length-1;i>=0;i--){
    const _hb=holyBeams[i];
    _hb.life--;
    if(_hb.life<=0){holyBeams.splice(i,1);continue;}
    const _hbT=_hb.life/_hb.maxLife; // 1→0
    // flash in instantly, fade out
    const _hbAlpha = _hbT > 0.7 ? 1.0 : _hbT/0.7;

    const _lImg = HOLY_LIGHTNING_IMG;
    if(!_lImg.complete || !_lImg.naturalWidth) continue;

    const _lW = _hb.size * 1.4;
    const _lNatRat = _lImg.naturalHeight / _lImg.naturalWidth;
    const _lH = _lW * _lNatRat;
    const _lY = _hb.targetY - _lH;

    ctx.save();
    ctx.globalCompositeOperation='lighter'; // sét phát sáng → additive, hòa quyện

    // lớp glow to mờ phía sau (blur)
    ctx.shadowColor = 'rgba(255,220,50,0.6)';
    ctx.shadowBlur = 18;
    ctx.globalAlpha = _hbAlpha * 0.4;
    const _lwg=_lW*1.25;
    ctx.drawImage(_lImg, _hb.targetX - _lwg/2, _lY, _lwg, _lH);
    ctx.shadowBlur = 0;

    // thân chính
    ctx.globalAlpha = _hbAlpha * 0.85;
    ctx.drawImage(_lImg, _hb.targetX - _lW/2, _lY, _lW, _lH);
    // lõi sáng trắng hẹp (multi-instance) → tia sét rực hơn
    ctx.globalAlpha = _hbAlpha * 0.7;
    const _lwc=_lW*0.5;
    ctx.drawImage(_lImg, _hb.targetX - _lwc/2, _lY, _lwc, _lH);

    // small impact flash at strike point
    if(_hbT > 0.55){
      const _fA = (_hbT-0.55)/0.45;
      ctx.globalAlpha = _fA * 0.35 * _hbAlpha;
      const _fg = ctx.createRadialGradient(_hb.targetX,_hb.targetY,0,_hb.targetX,_hb.targetY,_hb.size*0.85);
      _fg.addColorStop(0,'rgba(255,255,200,1)');
      _fg.addColorStop(1,'rgba(255,210,0,0)');
      ctx.fillStyle=_fg;
      ctx.beginPath(); ctx.arc(_hb.targetX,_hb.targetY,_hb.size*0.85,0,Math.PI*2); ctx.fill();
    }

    ctx.restore();
  }
  // ── Sprite-sheet VFX player (hiệu ứng đòn đánh riêng từng char) ──
  for(let _vi=vfxAnims.length-1;_vi>=0;_vi--){
    const v=vfxAnims[_vi];
    // bám theo char + quay chậm (cho aura kiểu Evil Mode)
    if(v.follow){ if(v.follow.dead){ vfxAnims.splice(_vi,1); continue; } v.x=v.follow.x; v.y=v.follow.y; }
    if(v.spin) v.angle += v.spin;
    if(v.single){
      // ẢNH ĐƠN: pop scale + fade in/out
      v.t++;
      if(v.t>=v.life){ vfxAnims.splice(_vi,1); continue; }
      const _p=v.t/v.life;
      const _a=_p<0.25 ? _p/0.25 : 1-(_p-0.25)/0.75;
      const _sc=v.scale*(0.72+_p*0.5);
      const _rS=Math.max(v.fw,v.fh)*_sc*0.55;
      if(v.additive){ _vfxDarkBacking(v.x, v.y, _rS*1.1, Math.max(0,_a)); _vfxGlow(v.x,v.y,_rS*1.5, Math.max(0,_a)); } // đệm tối + quầng sáng
      if(_p<0.22) _vfxFlash(v.x, v.y, _rS*1.9, 1-_p/0.22); // chớp lúc mới nổ
      ctx.save();
      if(v.additive) ctx.globalCompositeOperation='lighter';
      ctx.globalAlpha=Math.max(0,_a);
      ctx.translate(v.x,v.y);
      if(v.flipX) ctx.scale(-1,1); // lật ngang giữ nguyên dáng cong (KHÔNG xoay 180° — xoay sẽ lật luôn cả chiều cong lên/xuống, gây lệch dáng)
      ctx.rotate(v.angle);
      if(v.staticFrame!=null){
        // vẽ đúng 1 cell trong sheet nhiều-effect
        const _c=v.cols||1, _sx=(v.staticFrame%_c)*v.fw, _sy=Math.floor(v.staticFrame/_c)*v.fh;
        ctx.drawImage(v.img, _sx,_sy, v.fw,v.fh, -v.fw*_sc/2,-v.fh*_sc/2, v.fw*_sc, v.fh*_sc);
      } else {
        ctx.drawImage(v.img, -v.fw*_sc/2,-v.fh*_sc/2, v.fw*_sc, v.fh*_sc);
      }
      ctx.restore();
      continue;
    }
    v.ft++;
    if(v.ft>=v.fdur){ v.ft=0; v.frame++; }
    if(v.frame>=v.frames){ vfxAnims.splice(_vi,1); continue; }
    const _cols=v.cols||1;
    const _sx=(v.frame%_cols)*v.fw, _sy=Math.floor(v.frame/_cols)*v.fh;
    const _fp=v.frame/Math.max(1,v.frames);
    const _pop=_fp<0.22 ? (0.78+_fp/0.22*0.22) : 1; // pop-scale nhỏ→full
    const _dW=v.fw*v.scale*_pop, _dH=v.fh*v.scale*_pop;
    const _rA=Math.max(_dW,_dH)*0.55;
    if(v.additive){ _vfxDarkBacking(v.x, v.y, _rA*1.1, 0.85*(1-_fp*0.5)); _vfxGlow(v.x,v.y,_rA*1.5, (1-_fp*0.6)); } // đệm tối + quầng sáng
    if(_fp<0.18) _vfxFlash(v.x, v.y, _rA*1.9, 1-_fp/0.18); // chớp lúc mới nổ
    ctx.save();
    if(v.additive) ctx.globalCompositeOperation='lighter';
    ctx.translate(v.x,v.y);
    if(v.flipX) ctx.scale(-1,1); // lật ngang giữ nguyên dáng cong (KHÔNG xoay 180° — xoay sẽ lật luôn cả chiều cong lên/xuống, gây lệch dáng)
    ctx.rotate(v.angle);
    ctx.drawImage(v.img, _sx,_sy, v.fw,v.fh, -_dW/2,-_dH/2, _dW,_dH);
    ctx.restore();
  }

  // 🚫 ĐÃ GỠ HẲN khỏi game (theo yêu cầu): vạch tốc độ + sóng nền/chớp khi đòn mạnh — mọi chỗ còn đẩy speedLines/arenaShock
  //    giờ không vẽ ra gì; xoá luôn dữ liệu cho khỏi tích lại
  speedLines.length=0; arenaShock=0;

  // ===== FLOWER CAT: vùng SÁNG BỪNG viền ngoài — "chỉ còn rõ mỗi Flower Cat" giữa nền trắng ấm loá sáng (giống ảnh minh hoạ), KHÔNG phải tối đi =====
  // ☭ gộp thêm ánh chói của Stalin Cat: cùng dùng 1 lời gọi, lấy bên nào mạnh hơn — gọi riêng 2 chỗ thì
  // frame sau bên kia truyền 0 vào sẽ xoá mất flash của bên này.
  { const _flDk=0;   // 🌸 (anh 15/12) Siêu Việt mới là hoa nở — không còn tối nền trang như cảnh vũ trụ cũ
  _camPageFlash(Math.max(_slGlare*0.97, _frFlashLevel()), Math.max(0.62*_sdDarkLevel(), 1.0*_frDarkLevel(), 0.95*_flDk), _frDarkLevel()>0); }
  _slGlare=0;   // xả mỗi frame; khối nạp sáng sẽ set lại nếu còn đang chói
  // ===== FLOWER CAT: hiệu ứng không gian nứt vỡ toàn màn hình lúc kích hoạt Siêu Việt (nứt kính lan ra khỏi màn hình + chớp trắng) =====
  for(let _fi=flowerShatters.length-1;_fi>=0;_fi--){
    const sh=flowerShatters[_fi];
    sh.life--;
    if(sh.life<=0){ flowerShatters.splice(_fi,1); continue; }
    const _shT=sh.life/sh.maxLife; // 1→0
    const _popIn = _shT>0.85 ? (1-_shT)/0.15 : 1; // pop nhanh lúc mới xuất hiện
    const _fadeOut = _shT<0.4 ? _shT/0.4 : 1;
    const _shA = Math.min(_popIn,_fadeOut);
    const _reach = Math.max(_fxCoverRect()[2],_fxCoverRect()[3])*0.52; // vươn ra khỏi khung nhìn, không dừng ở mép sàn
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    for(let k=0;k<sh.seed.length;k++){
      const baseA=(k/sh.seed.length)*Math.PI*2 + sh.seed[k]*0.5;
      let px=sh.x, py=sh.y, ang=baseA;
      const segs=3;
      ctx.beginPath(); ctx.moveTo(px,py);
      for(let s=0;s<segs;s++){
        const segLen=(_reach/segs)*(0.7+sh.seed[(k+s)%sh.seed.length]*0.6);
        ang += (sh.seed[(k+s+1)%sh.seed.length]-0.5)*0.55;
        px += Math.cos(ang)*segLen; py += Math.sin(ang)*segLen;
        ctx.lineTo(px,py);
      }
      const _thick = k%4===0;
      const _accent = k%7===3; // vài đường nhuộm hồng-tím xen kẽ — "không gian bị vấy bẩn" thay vì thuần trắng-xanh
      ctx.strokeStyle = _accent ? 'rgba(255,64,220,0.8)' : _thick ? 'rgba(255,255,255,0.85)' : 'rgba(225,240,255,0.55)';
      ctx.lineWidth = (_thick?2.0:_accent?1.6:0.9) * _shA;   // nét mảnh hơn + toả sáng (không còn vạch thẳng cứng)
      ctx.globalAlpha = _shA * (_thick?0.8:_accent?0.65:0.4);
      ctx.shadowColor = _accent ? 'rgba(255,80,220,0.9)' : 'rgba(255,220,245,0.9)'; ctx.shadowBlur = _thick||_accent ? 9 : 4;
      ctx.stroke(); ctx.shadowBlur=0;
    }
    ctx.restore();
    // chớp trắng bùng lên trước, rồi chớp hồng-tím dư âm ngay sau — 2 nhịp chớp nhẹ, đủ để không xoá mất các vệt nứt vừa vẽ
    if(sh.isFlash){
      const _fc=_fxCoverRect();
      if(_shT>0.85){ ctx.save(); ctx.globalAlpha=(_shT-0.85)/0.15*0.4; ctx.fillStyle='#ffffff'; ctx.fillRect(_fc[0],_fc[1],_fc[2],_fc[3]); ctx.restore(); }
      else if(_shT>0.65){ ctx.save(); ctx.globalAlpha=(_shT-0.65)/0.2*0.14; ctx.fillStyle='#ff2fd0'; ctx.fillRect(_fc[0],_fc[1],_fc[2],_fc[3]); ctx.restore(); }
    }
  }

  _flCosFG();   // ♾️ Flower Cat: hào quang, ∞, đường hầm vô cực, cú nổ + cột sáng
  // ── Hecker Cat: bolt mang kết quả phép tính bay về địch ──
  for(let _hi=heckerBolts.length-1;_hi>=0;_hi--){
    const _hb=heckerBolts[_hi];
    _hb.life--;
    // luôn truy đuổi mục tiêu sống gần nhất → đảm bảo luôn trúng
    let _hke=(_hb.target && !_hb.target.dead && !(_hb.target.hp<=0)) ? _hb.target : _findClosestEnemy(_hb.team, _hb.x, _hb.y);
    if(_hke){
      _hb.target=_hke;
      const _tx=_hke.x-_hb.x, _ty=_hke.y-_hb.y, _td=Math.sqrt(_tx*_tx+_ty*_ty)||1;
      // tăng dần tốc độ + bám đuôi cực mạnh để không bao giờ trượt
      _hb.spd=Math.min((_hb.spd||11)+0.4, 20);
      _hb.vx += (_tx/_td)*4.5; _hb.vy += (_ty/_td)*4.5;
      const _ns=Math.sqrt(_hb.vx*_hb.vx+_hb.vy*_hb.vy)||1;
      _hb.vx=_hb.vx/_ns*_hb.spd; _hb.vy=_hb.vy/_ns*_hb.spd;
    }
    _hb.x += _hb.vx; _hb.y += _hb.vy;
    // trúng địch (bán kính rộng + an toàn nếu vượt qua trong 1 frame)
    let _hit=false;
    // ⚔️ Cheems gạt bật quả cầu code → đổi sang phe Cheems, truy đuổi ngược về chính Hecker Cat
    const _hbParry=()=>{ if(_hb._smBy || !_smCanParry(_hke)) return false;
      _hb._smBy=_hke; _hb.team=_hke.team; _hb.target=(_hb.owner && !_hb.owner.dead)?_hb.owner:null;
      const _b=_smAimBack(_hke,_hb.target,_hb.x,_hb.y,_hb.spd||11); _hb.vx=_b.vx; _hb.vy=_b.vy; _hb.life=Math.max(_hb.life,90);
      _smParryFx(_hke,_hb.x,_hb.y); return true; };
    if(_hke){
      const _d=Math.sqrt((_hke.x-_hb.x)**2+(_hke.y-_hb.y)**2);
      if(_d < _hke.size+14 && !_hbParry()){
        _hke.takeDamage(_hb.dmg, _hb._smBy||_hb.owner);
        _hitParticles(_hke.x,_hke.y,'#33ff66',10,false,true);
        addShake(5,8);
        _hit=true;
      }
    }
    // hết thời gian mà chưa kịp chạm → vẫn nổ trúng mục tiêu (không bao giờ trượt)
    if(!_hit && _hb.life<=0 && _hke && !_hbParry()){
      _hke.takeDamage(_hb.dmg, _hb._smBy||_hb.owner);
      _hitParticles(_hke.x,_hke.y,'#33ff66',10,false,true);
      addShake(5,8);
      _hit=true;
    }
    if(_hit || _hb.life<=0){ heckerBolts.splice(_hi,1); continue; }
    // vẽ: quả cầu code rain — y hệt hiệu ứng che mặt Hecker Cat, thu nhỏ lại thành viên đạn
    const _hbR=13;
    if(!_hb._cols){
      const _cw0=3.2, _nc0=Math.ceil(_hbR*2/_cw0);
      _hb._cols=[];
      for(let c=0;c<_nc0;c++){
        _hb._cols.push({ head: Math.random()*_hbR*2, speed: 0.5+Math.random()*0.85, glyphs: Array.from({length:6},()=>Math.floor(Math.random()*60)) });
      }
    }
    ctx.save();
    ctx.beginPath(); ctx.arc(_hb.x,_hb.y,_hbR,0,Math.PI*2); ctx.clip();
    ctx.globalAlpha=0.5; ctx.fillStyle='#001400'; ctx.fillRect(_hb.x-_hbR,_hb.y-_hbR,_hbR*2,_hbR*2);
    const _cw=3.2, _fnt=4.2, _cycle=_hbR*2+8;
    ctx.font=`${_fnt}px monospace`; ctx.textAlign='center'; ctx.textBaseline='middle';
    for(let c=0;c<_hb._cols.length;c++){
      const _col=_hb._cols[c];
      _col.head=(_col.head+_col.speed*1.8)%_cycle;
      const _cx=_hb.x-_hbR+c*_cw+_cw/2;
      for(let r=0;r<_col.glyphs.length;r++){
        const _cy=_hb.y-_hbR+((_col.head - r*_fnt)%_cycle+_cycle)%_cycle;
        if(Math.random()<0.05) _col.glyphs[r]=Math.floor(Math.random()*60);
        const _code=_col.glyphs[r];
        const _ch=_code<10?String.fromCharCode(48+_code):String.fromCharCode(0x30A0+(_code-10));
        const _a=Math.max(0,1-r*0.16);
        ctx.globalAlpha=_a*0.95;
        ctx.fillStyle = r===0 ? '#ccffcc' : `rgb(40,255,${120-r*8|0})`;
        ctx.fillText(_ch,_cx,_cy);
      }
    }
    ctx.restore();
    ctx.save();
    ctx.globalAlpha=0.85; ctx.strokeStyle='#33ff66'; ctx.lineWidth=1.8; ctx.shadowColor='#33ff66'; ctx.shadowBlur=8;
    ctx.beginPath(); ctx.arc(_hb.x,_hb.y,_hbR,0,Math.PI*2); ctx.stroke(); ctx.shadowBlur=0;
    ctx.restore();
    ctx.save();
    ctx.font='7px "Press Start 2P",monospace';
    ctx.fillStyle='#33ff66'; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.shadowColor='#000'; ctx.shadowBlur=3;
    ctx.fillText(_hb.dmg, _hb.x, _hb.y-_hbR-8);
    ctx.shadowBlur=0;
    ctx.restore();
  }

  // ── Knife Cat boomerang update + render ──
  for(let _bi=knifeBoomerangs.length-1;_bi>=0;_bi--){
    const _kb=knifeBoomerangs[_bi];
    if(battleFreezeTimer>0) continue; // đang có ultimate (của ai đó) đóng băng màn hình → dao đứng yên, không bay/không gây dame
    _kb.life--;
    if(_kb.life<=0){ _kb.owner.attackAvatarTimer=0; knifeBoomerangs.splice(_bi,1); continue; }

    // Phase: first half = outbound arc, second half = return to owner
    const _halfLife = _kb.maxLife * 0.5;
    if(!_kb.returning && _kb.life < _halfLife) _kb.returning = true;

    if(_kb.returning){
      // Steer back toward owner
      const _ox=_kb.owner.x-_kb.x, _oy=_kb.owner.y-_kb.y;
      const _od=Math.sqrt(_ox*_ox+_oy*_oy)||1;
      const _spd=Math.sqrt(_kb.vx*_kb.vx+_kb.vy*_kb.vy)||10;
      const _kq=KC_KNIFE_SPD*KC_KNIFE_SPD, _kcap=7.8*KC_KNIFE_SPD;
      _kb.vx += (_ox/_od)*1.4*_kq; _kb.vy += (_oy/_od)*1.4*_kq;
      // cap speed
      const _ns=Math.sqrt(_kb.vx*_kb.vx+_kb.vy*_kb.vy)||1;
      if(_ns>_kcap){ _kb.vx=_kb.vx/_ns*_kcap; _kb.vy=_kb.vy/_ns*_kcap; }
      // disappear when it reaches owner
      const _reach=Math.sqrt(_ox*_ox+_oy*_oy);
      if(_reach < _kb.owner.size+10){ _kb.owner.attackAvatarTimer=0; knifeBoomerangs.splice(_bi,1); continue; }
    } else {
      // Outbound: curve sideways
      const _perpX = -_kb.vy; const _perpY = _kb.vx;
      const _pm = Math.sqrt(_perpX*_perpX+_perpY*_perpY)||1;
      _kb.vx += (_perpX/_pm)*_kb._curveStr*_kb._curveDir;
      _kb.vy += (_perpY/_pm)*_kb._curveStr*_kb._curveDir;
      // cap speed
      const _ns=Math.sqrt(_kb.vx*_kb.vx+_kb.vy*_kb.vy)||1, _kcap=7.8*KC_KNIFE_SPD;
      if(_ns>_kcap){ _kb.vx=_kb.vx/_ns*_kcap; _kb.vy=_kb.vy/_ns*_kcap; }
    }

    _kb.x += _kb.vx; _kb.y += _kb.vy;
    _kb.spin += 0.28*KC_KNIFE_SPD;

    // Wall bounce
    if(_kb.x < _kb.size){ _kb.x=_kb.size; _kb.vx=Math.abs(_kb.vx); }
    if(_kb.x > W-_kb.size){ _kb.x=W-_kb.size; _kb.vx=-Math.abs(_kb.vx); }
    if(_kb.y < _kb.size){ _kb.y=_kb.size; _kb.vy=Math.abs(_kb.vy); }
    if(_kb.y > H-_kb.size){ _kb.y=H-_kb.size; _kb.vy=-Math.abs(_kb.vy); }

    // Hit detection: damage enemy on contact
    _kb.hitTickCD = Math.max(0, _kb.hitTickCD-1);
    const _kbEnemy = _findClosestEnemy(_kb.team, _kb.x, _kb.y);
    if(_kbEnemy){
      const _ddx=_kbEnemy.x-_kb.x, _ddy=_kbEnemy.y-_kb.y;
      const _ddd=Math.sqrt(_ddx*_ddx+_ddy*_ddy);
      if(_ddd < _kb.size*0.7+_kbEnemy.size && _kb.hitTickCD<=0 && _kbEnemy.type==='samuraicheems' && !_kbEnemy.dead && !_kb._smRefl && _smRoll(_kbEnemy)){
        _smReflectKnife(_kbEnemy,_kb);   // ⚔️ Samurai Cheems gạt bật dao — dao quay về chém chính Knife Cat
      } else if(_ddd < _kb.size*0.7+_kbEnemy.size && _kb.hitTickCD<=0){
        _kbEnemy.takeDamage(30, _kb._smReflBy||_kb.owner, false, false, '', 'Blood Batch 1_Sprite'); // dao Knife Cat → red hit 1
        _hitParticles(_kbEnemy.x,_kbEnemy.y,'#90a4ae',3);
        addShake(3,4);
        _kb.hitTickCD = 12; // 10 dmg per 0.2s
      }
    }

    // Draw boomerang knife
    if(KITCHEN_KNIFE_IMG.complete&&KITCHEN_KNIFE_IMG.naturalWidth>0){
      const _kimg=KITCHEN_KNIFE_IMG;
      const _ks=_kb.size;
      const _krat=KITCHEN_KNIFE_IMG.naturalHeight/KITCHEN_KNIFE_IMG.naturalWidth;
      ctx.save();
      ctx.translate(_kb.x,_kb.y);
      ctx.rotate(_kb.spin);
      ctx.drawImage(_kimg,-_ks/2,-_ks*_krat/2,_ks,_ks*_krat);
      ctx.restore();
    }
  }

    // ===== SUS SUMMONS =====
  _susFxDraw('under');   // 🕳️ vent nằm dưới chân quân
  for(let i=susSummons.length-1;i>=0;i--){
    const ss=susSummons[i];
    ss.life--; ss._walkT=(ss._walkT||0)+1;
    if(ss._done||ss.life<=0){_susDespawn(ss);susSummons.splice(i,1);continue;}
    // chọn mục tiêu GẦN NHẤT: địch fighter HOẶC lính German
    let _ssTgt=null, _ssBest=Infinity, _ssIsSoldier=false;
    for(const f of fighters){ if(f.team===ss.team||f.dead) continue; const d=Math.sqrt((f.x-ss.x)**2+(f.y-ss.y)**2); if(d<_ssBest){_ssBest=d;_ssTgt=f;_ssIsSoldier=false;} }
    for(const gs of germanSoldiers){ if(gs.team===ss.team||gs.dead||gs.hp<=0) continue; const d=Math.sqrt((gs.x-ss.x)**2+(gs.y-ss.y)**2); if(d<_ssBest){_ssBest=d;_ssTgt=gs;_ssIsSoldier=true;} }
    for(const u of _summonFoes(ss.team)){ if(germanSoldiers.includes(u)||typeof u.takeDamage!=='function') continue; const d=Math.hypot(u.x-ss.x,u.y-ss.y); if(d<_ssBest){_ssBest=d;_ssTgt=u;_ssIsSoldier=false;} }   // 👥 mọi quân triệu hồi có máu khác (bản sao Infinity Doge…) cũng là mục tiêu
    if(!_ssTgt){_susDespawn(ss);susSummons.splice(i,1);continue;}
    // Red imposter: fire 3 bullets immediately then vanish
    if(ss.type==='imp_red'){
      // 🔫 TẦM BẮN chỉ khoảng NỬA SÂN: đẻ ra ở góc xa thì phải chạy tới cho tới khi vào tầm mới được nổ súng,
      // không còn đứng ì tại chỗ bắn xuyên cả sàn như trước.
      const _ssRange=Math.min(W,H)*0.5;
      if(!ss._inRange){
        if(_ssBest>_ssRange){
          const _rdx=_ssTgt.x-ss.x, _rdy=_ssTgt.y-ss.y, _rd=Math.hypot(_rdx,_rdy)||1;
          ss.vx=_rdx/_rd*3.2; ss.vy=_rdy/_rd*3.2;
          ss.x+=ss.vx; ss.y+=ss.vy;
        } else { ss._inRange=true; ss.vx=0; ss.vy=0; }
      } else if(!ss._waitDone){
        // vào tầm rồi thì khựng lại ngắm 0.75s (đã có màn chạy tới làm phần báo trước, không cần ngắm 2s như cũ)
        ss._waitTimer=(ss._waitTimer||0)+1;
        if(ss._waitTimer>=45) ss._waitDone=true;
      } else if(!ss._fired){
        // bắn burst 3 viên nối tiếp, cách nhau 12f
        ss._burstTimer=(ss._burstTimer||0)+1;
        const _bIdx=(ss._burstFired||0);
        if(ss._burstTimer > _bIdx*12){
          const _ra=Math.atan2(_ssTgt.y-ss.y,_ssTgt.x-ss.x);
          projectiles.push({x:ss.x,y:ss.y,vx:Math.cos(_ra)*11,vy:Math.sin(_ra)*11,
            team:ss.team,owner:ss.owner,dmg:100,life:120,maxLife:120,size:8,color:'#f44336',isEnergy:true,
            _homingTarget:_ssTgt});
          { const _mz=_susMuzzle(ss,_ra); _susFx({k:'muzzle',x:_mz[0],y:_mz[1],a:_ra,s:ss.size*0.35,T:6}); _susFx({k:'tracer',p:projectiles[projectiles.length-1],T:200}); ss._recoil=7; }   // 🔫 chớp nòng + vệt đạn + giật súng
          playSample('pewpew',0.75);
          spawnParticles(ss.x,ss.y,'#f44336',4);
          ss._burstFired=_bIdx+1;
          if(_bIdx===0) floatTexts.push({x:ss.x,y:ss.y-32,text:'🔫 3×100',color:'#f44336',life:45,big:true});
          if(ss._burstFired>=3){ss._fired=true;ss.life=30;}
        }
      }
    } else if(ss.type==='imp_tongue'){
      // 👅 chạy tới cách ~140 → đứng lại há đầu lấy đà 0.5s → phóng lưỡi đâm 140 + kéo địch lại gần → thu lưỡi → chui vent
      const _tg=(ss._tgtRef && !ss._tgtRef.dead && !(ss._tgtRef.hp<=0)) ? ss._tgtRef : _ssTgt;
      const _tdx=_tg.x-ss.x, _tdy=_tg.y-ss.y, _td=Math.hypot(_tdx,_tdy)||1;
      if(!ss._tPh){
        if(_td>SUS_TONGUE_R*0.9){ ss.vx=_tdx/_td*3.0; ss.vy=_tdy/_td*3.0; ss.x+=ss.vx; ss.y+=ss.vy; }
        else { ss._tPh='wind'; ss._tT=0; ss.vx=ss.vy=0; ss._tgtRef=_tg; }
      } else {
        ss._tT++; ss._tA=Math.atan2(_tdy,_tdx);
        if(ss._tPh==='wind'){ if(ss._tT>=30){ ss._tPh='shoot'; ss._tT=0; playSample('mlem_lick',0.9); } }
        else if(ss._tPh==='shoot'){
          ss._tLen=_td*Math.min(1,ss._tT/7);
          if(ss._tT===7){
            if(_ssIsSoldier && !ss._tgtRef) _dmgSoldier(_tg,SUS_TONGUE_DMG,'#ff7043',ss.x,ss.y,undefined,undefined,ss.team);
            else if(germanSoldiers.includes(_tg)) _dmgSoldier(_tg,SUS_TONGUE_DMG,'#ff7043',ss.x,ss.y,undefined,undefined,ss.team);
            else { _tg.takeDamage(SUS_TONGUE_DMG, ss.owner); _tg.vx=(_tg.vx||0)-_tdx/_td*9; _tg.vy=(_tg.vy||0)-_tdy/_td*9; }   // 🪝 kéo giật về phía imposter
            _susSlashFx(_tg.x,_tg.y,ss._tA,_tg.size*1.1); addShake(6,9);
            ss._tPh='ret'; ss._tT=0; ss._tLen0=ss._tLen; }
        } else if(ss._tPh==='ret'){ ss._tLen=(ss._tLen0||0)*Math.max(0,1-ss._tT/10); if(ss._tT>=12){ ss._done=true; continue; } }
      }
    } else {
      // Rush toward target
      const _sdx=_ssTgt.x-ss.x, _sdy=_ssTgt.y-ss.y;
      const _sdist=Math.sqrt(_sdx*_sdx+_sdy*_sdy)||1;
      const _sspd=ss.type==='imp_melee'?3.57:ss.type==='imp_sab'?3.2:2.52;
      ss.vx=_sdx/_sdist*_sspd; ss.vy=_sdy/_sdist*_sspd;
      ss.x+=ss.vx; ss.y+=ss.vy;
      // imp_black: nổ ngay khi đụng lính German trên đường lao tới
      if(ss.type==='imp_black'){
        const _sNear=germanSoldiers.find(gs=>!gs.dead&&gs.hp>0&&gs.team!==ss.team&&Math.sqrt((gs.x-ss.x)**2+(gs.y-ss.y)**2)<ss.size+gs.size+6);
        if(_sNear){
          const _boomR=100;
          _hitSummonsArea(ss.team,ss.x,ss.y,_boomR,150,ss.owner,null,120);
          fighters.forEach(f=>{ if(f.team===ss.team||f.dead) return; const _bd=Math.sqrt((f.x-ss.x)**2+(f.y-ss.y)**2); if(_bd<_boomR+f.size){ f.takeDamage(150,ss.owner); f.stun=Math.max(f.stun,120); } });
          spawnParticles(ss.x,ss.y,'#616161',16);
          spawnParticles(ss.x,ss.y,'#ffd54f',10);
          _susBoomFx(ss.x,ss.y,_boomR*0.75);   // 💥 cầu lửa + sóng xung kích + khói
          addShake(11,16); playSound('explode');
          ss._done=true; continue;
        }
      }
      // Contact
      if(_sdist<ss.size+_ssTgt.size+MELEE_REACH){
        // helper: gây dame đúng kiểu (fighter dùng takeDamage, lính dùng _dmgSoldier)
        const _hitTgt=(amt,clr,fx)=>{ if(_ssIsSoldier){ _dmgSoldier(_ssTgt,amt,clr,ss.x,ss.y,undefined,undefined,ss.team); } else { _ssTgt.takeDamage(amt,ss.owner,false,false,'',fx||null); } };
        if(ss.type==='imp_melee'){
          _hitTgt(180,'#ce93d8','Blood Batch 1_Sprite'); // kiếm SUS imposter → red hit 1
          _hitParticles(_ssTgt.x,_ssTgt.y,'#ce93d8',8);
          _susSlashFx(_ssTgt.x,_ssTgt.y,Math.atan2(ss.vy,ss.vx),_ssTgt.size*1.5);   // 🔪 nhát dao + máu bắn
          addShake(9,14); playSample('punch2',0.95);
        } else if(ss.type==='imp_sab'){
          _hitTgt(SUS_SAB_DMG,'#ffeb3b','Blood Batch 1_Sprite');   // 💡🔪 đâm trong bóng tối
          _susSlashFx(_ssTgt.x,_ssTgt.y,Math.atan2(ss.vy,ss.vx),_ssTgt.size*1.4);
          addShake(7,10); playSample('ld_stab',0.85);
        } else if(ss.type==='imp_black'){
          if(!_ssIsSoldier){ _ssTgt.takeDamage(150,ss.owner); _ssTgt.stun=120; }
          // 💥 dame lan: nổ vùng quanh điểm chạm — trúng cả lính German + địch xung quanh
          const _boomR=100;
          _hitSummonsArea(ss.team,_ssTgt.x,_ssTgt.y,_boomR,150,ss.owner,_ssIsSoldier?null:_ssTgt,120);
          fighters.forEach(f=>{
            if(f.team===ss.team||f.dead||f===_ssTgt) return;
            const _bd=Math.sqrt((f.x-_ssTgt.x)**2+(f.y-_ssTgt.y)**2);
            if(_bd<_boomR+f.size){ f.takeDamage(150,ss.owner); f.stun=Math.max(f.stun,120); }
          });
          _hitParticles(_ssTgt.x,_ssTgt.y,'#616161',16);
          _hitParticles(_ssTgt.x,_ssTgt.y,'#ffd54f',10);
          _susBoomFx(_ssTgt.x,_ssTgt.y,_boomR*0.75);   // 💥 cầu lửa + sóng xung kích + khói
          addShake(11,16); playSound('explode');
        } else {
          // crewmate
          _hitTgt(50,'#4fc3f7');
          _susFx({k:'pow',x:_ssTgt.x,y:_ssTgt.y,s:_ssTgt.size*0.75,a:Math.random(),T:16});   // 👊 sao truyện tranh
          _hitParticles(_ssTgt.x,_ssTgt.y,'#4fc3f7',7);
          // Sus Cat nằm trong CHARS_OWN_SOUND nên takeDamage() không tự phát tiếng hit mặc định, mà punch2 thì
          // đã bị tắt tiếng toàn cục → quân Crew đánh trúng không ra tiếng gì. Phát THẲNG đúng tiếng mặc định
          // của bậc dame này (≤50 → hit_light, cùng mức âm lượng hệ thống dùng chung).
          playSample('hit_light',0.15);
        }
        ss._done=true; continue;
      }
    }
    _susDrawSummon(ss,_ssTgt);   // 🧑‍🚀 vẽ tay con Among Us (bước chân thật, kính, vũ khí) thay cho ảnh PNG
  }
  _susFxDraw('over');


  // ===== RAINBOW TRAILS (Nyan Cat) — pixel rainbow style =====
  const _RBCLR=['#FF0000','#FF7700','#FFFF00','#00CC00','#0066FF','#8800CC'];
  const _RBBAND=3.45; // px mỗi dải màu (+15% theo yêu cầu, gốc 3)
  const NY_ACTIVE_DMG=150, NY_JELLY_DMG=50, NY_JELLY_BREAK_DMG=100, NY_JELLY_HITS=3;   // 🌈 dải đang kéo chạm địch 150 · dải đã nối = thạch: mỗi lần chạm 50, lần thứ 3 đứt + 100 (anh đổi 15/11)
  const _RBTOTAL=_RBBAND*_RBCLR.length; // 18px total trail width

  // 🌈 cầu vồng Nyan: DẢI LỤA MỀM — 6 dải màu uốn lượn nhẹ theo sóng sin chạy dọc (biên độ nhỏ dần về 2 đầu nên
  //    đầu bám tường vẫn đứng yên đúng chỗ chạm), viền tối mảnh + quầng sáng mờ + vài đốm lấp lánh nhỏ.
  //    2 đầu nằm trên tường được kéo dài ra ngoài rồi CẮT KHÍT theo mép sàn → đầu cầu vồng dán phẳng vào tường
  //    (trước đây đầu cắt vuông góc với đường bay nên chạm tường xiên: chỗ thò ra ngoài, chỗ hở 1 tam giác).
  //    (chỉ là phần VẼ — vùng va chạm vẫn theo đúng đường thẳng gốc, xem _trailHit)
  function _drawPixelRainbow(path, alpha, J){   // J = {t,u,sg,amp}: dải thạch vừa bị đè → lún xuống chỗ chạm rồi rung nảy lại tắt dần
    if(path.length<2) return;
    const onWall=q=>q.x<=0.5||q.x>=W-0.5||q.y<=0.5||q.y>=H-0.5;
    const P=path.map(q=>({x:q.x,y:q.y})), ext=_RBTOTAL*2;
    { const a=P[0], b=P[1], l=Math.hypot(a.x-b.x,a.y-b.y)||1; if(onWall(path[0])){ a.x+=(a.x-b.x)/l*ext; a.y+=(a.y-b.y)/l*ext; } }
    { const n=P.length, a=P[n-1], b=P[n-2], l=Math.hypot(a.x-b.x,a.y-b.y)||1; if(onWall(path[n-1])){ a.x+=(a.x-b.x)/l*ext; a.y+=(a.y-b.y)/l*ext; } }
    // lấy mẫu dày dọc đường (mỗi ~6px) kèm pháp tuyến + quãng đường đã đi
    const pts=[]; let total=0;
    for(let i=0;i<P.length-1;i++) total+=Math.hypot(P[i+1].x-P[i].x,P[i+1].y-P[i].y);
    let acc=0;
    for(let i=0;i<P.length-1;i++){
      const a=P[i], b=P[i+1], dx=b.x-a.x, dy=b.y-a.y, l=Math.hypot(dx,dy)||1, nx=-dy/l, ny=dx/l, n=Math.max(1,Math.ceil(l/6));
      for(let j=(i?1:0);j<=n;j++){ const t=j/n, d=acc+l*t;
        const taper=Math.min(1, d/40, (total-d)/40);   // 2 đầu không lượn
        let w=Math.sin(d*0.06 - tick*0.12)*2.2*Math.max(0,taper);
        if(J){ const q=d/(total||1), bell=Math.exp(-Math.pow((q-J.u)/0.28,2))*Math.sin(Math.PI*Math.max(0,Math.min(1,q)));
          w+=J.sg*J.amp*bell*Math.exp(-J.t/14)*Math.cos(J.t*0.55); }
        pts.push({x:a.x+dx*t+nx*w, y:a.y+dy*t+ny*w, nx, ny}); }
      acc+=l;
    }
    const stroke=(off,lw,col)=>{ ctx.strokeStyle=col; ctx.lineWidth=lw; ctx.beginPath();
      pts.forEach((q,i)=>{ const x=q.x+q.nx*off, y=q.y+q.ny*off; i?ctx.lineTo(x,y):ctx.moveTo(x,y); }); ctx.stroke(); };
    ctx.save();
    ctx.beginPath(); ctx.rect(0,0,W,H); ctx.clip();   // ✂️ cắt khít theo mép sàn
    ctx.globalAlpha=alpha; ctx.lineCap='butt'; ctx.lineJoin='round';
    const pulse=0.5+0.5*Math.sin(tick*0.1);
    // quầng sáng mờ (rẻ hơn shadowBlur)
    ctx.globalCompositeOperation='lighter';
    stroke(0,_RBTOTAL+14,`rgba(255,180,255,${0.05+0.04*pulse})`);
    stroke(0,_RBTOTAL+7,`rgba(255,255,255,${0.07+0.05*pulse})`);
    ctx.globalCompositeOperation='source-over';
    stroke(0,_RBTOTAL+2.5,'rgba(20,10,40,0.85)');   // viền tối mảnh
    for(let b=0;b<_RBCLR.length;b++) stroke((b-(_RBCLR.length-1)/2)*_RBBAND,_RBBAND+0.6,_RBCLR[b]);   // +0.6 để 2 dải liền không hở khe
    stroke(-_RBTOTAL/2+1.2,1,`rgba(255,255,255,${0.25+0.25*pulse})`);   // vệt bóng mép trên
    // ✨ đốm lấp lánh nhỏ trôi dọc dải
    for(let i=0;i<pts.length;i+=9){ const tw=Math.sin(tick*0.15+i*0.9); if(tw<0.7) continue;
      const q=pts[i], o=((i*29)%11)-5, r=1+2*(tw-0.7)/0.3;
      ctx.fillStyle=`rgba(255,255,255,${(tw-0.7)/0.3})`;
      ctx.beginPath(); ctx.arc(q.x+q.nx*o,q.y+q.ny*o,r,0,Math.PI*2); ctx.fill(); }
    ctx.restore();
  }

  // helper: check if point is on trail segment within hit radius
  function _trailHit(f, path){
    const hr=f.size+_RBTOTAL/2+2;
    for(let seg=0;seg<path.length-1;seg++){
      const p1=path[seg],p2=path[seg+1];
      const lx=p2.x-p1.x,ly=p2.y-p1.y,len=Math.sqrt(lx*lx+ly*ly)||1;
      const t2=Math.max(0,Math.min(1,((f.x-p1.x)*lx+(f.y-p1.y)*ly)/(len*len)));
      const cx2=p1.x+t2*lx-f.x,cy2=p1.y+t2*ly-f.y;
      if(Math.sqrt(cx2*cx2+cy2*cy2)<hr) return true;
    }
    return false;
  }

  // 🌈🍮 dải ĐÃ NỐI = VẬT CẢN THẠCH co giãn (anh làm lại 15/11): địch chạm vào bị NẢY BẬT ngược theo quán tính, mất 50;
  //    chạm lần thứ 3 thì dải ĐỨT, lần đó mất 100. Mỗi con 1 lần / 0.4s mỗi dải. Long Cat miễn nảy (không bị đẩy lùi), vẫn tính dame + lượt chạm.
  for(let ti=rainbowTrails.length-1;ti>=0;ti--){
    const trail=rainbowTrails[ti];
    if(trail.path.length<2) continue;
    if(!trail.cd) trail.cd=new Map(); if(trail.hits===undefined) trail.hits=0;
    const J=trail.jel; if(J) J.t++;
    _drawPixelRainbow(trail.path, 1-0.12*trail.hits, J && J.t<50 ? J : null);
    const A=trail.path[0], B=trail.path[trail.path.length-1], ex=B.x-A.x, ey=B.y-A.y, L2=(ex*ex+ey*ey)||1;
    let broke=false;
    for(const v of [...fighters.filter(o=>o.team!==trail.team && !o.dead), ..._summonFoes(trail.team)]){
      if(!_trailHit(v, trail.path)) continue;
      const u=Math.max(0,Math.min(1,((v.x-A.x)*ex+(v.y-A.y)*ey)/L2)), px=A.x+ex*u, py=A.y+ey*u;
      let nx=v.x-px, ny=v.y-py, d=Math.hypot(nx,ny); if(d<0.01){ nx=-ey; ny=ex; d=Math.hypot(nx,ny)||1; } nx/=d; ny/=d;
      const hr=(v.size||20)+_RBTOTAL/2+3;
      if(v.type!=='loooongcat'){   // 🐱 Long Cat không bị đẩy lùi
        v.x=px+nx*hr; v.y=py+ny*hr;
        if(v.vx!==undefined){ const dot=(v.vx||0)*nx+(v.vy||0)*ny; if(dot<0){ v.vx-=2*dot*nx; v.vy-=2*dot*ny; }
          const sp=Math.hypot(v.vx,v.vy), want=Math.max(sp*1.15, (v.topSpeed||5)*1.2); if(sp>0.01){ v.vx=v.vx/sp*want; v.vy=v.vy/sp*want; } else { v.vx=nx*want; v.vy=ny*want; } }
      }
      if((trail.cd.get(v)||-99)>tick-24) continue;   // vừa nảy xong (còn dính sát) → chưa tính lượt mới
      trail.cd.set(v,tick); trail.hits++;
      const fin=trail.hits>=NY_JELLY_HITS;
      v.takeDamage(fin?NY_JELLY_BREAK_DMG:NY_JELLY_DMG, trail.owner);
      _hitParticles(v.x,v.y,'#e040fb',fin?14:7);
      trail.jel={t:0,u,sg:(nx*-ey+ny*ex)>0?-1:1,amp:Math.min(26,10+(v.size||20)*0.35)};   // dải lún theo hướng bị đè rồi rung nảy lại
      if(fin){ broke=true; playSample('se_glass',0.75); addShake(6,9);
        for(let k=0;k<=14;k++){ const q=k/14, hue=(k*26)%360; particles.push({x:A.x+ex*q,y:A.y+ey*q,vx:(Math.random()-0.5)*4,vy:(Math.random()-0.5)*4,color:`hsl(${hue},100%,62%)`,isFire:false,isSpark:false,gravity:0.08,life:30,maxLife:30,size:6}); }
        break; }
      playSample('ny_boing',0.85);
    }
    if(broke) rainbowTrails.splice(ti,1);
  }
  // active path (đang kéo) — fully bright + collision with hit cooldown
  for(const f2 of fighters){
    if(f2.type!=='nyancat'||f2.dead||!f2.nyanTracking||f2.nyanPath.length<2) continue;
    // vẽ đầu dải đang kéo nối vào MÔNG mèo (điểm đầu đuôi cầu vồng sống) thay vì giữa thân → không đè lên người mèo
    _drawPixelRainbow((f2._nyTail&&f2._nyTail.length)?[...f2.nyanPath.slice(0,-1),f2._nyTail[0]]:f2.nyanPath,1.0);
    // địch đi qua active trail → dame + xóa trail ngay (không để hit nhiều lần)
    let _rbActiveHit=false;
    for(const f of fighters){
      if(f.team===f2.team||f.dead) continue;
      if(_trailHit(f, f2.nyanPath)){
        f.takeDamage(NY_ACTIVE_DMG,f2);
        _hitParticles(f.x,f.y,'#e040fb',10);
        addShake(6,8);
        _rbActiveHit=true; break;
      }
    }
    if(!_rbActiveHit){
      for(const s of _summonFoes(f2.team)){
        if(_trailHit(s,f2.nyanPath)){ s.takeDamage(NY_ACTIVE_DMG,f2); _rbActiveHit=true; break; }
      }
    }
    if(_rbActiveHit){
      // xóa trail như sealed trail — reset tracking
      f2.nyanTracking=false; f2.nyanPath=[]; f2.nyanRainbowStart=null; f2.nyanWallCD=30;
    }
  }

  // ===== CARS (Driver Cat) =====
  _drvSfxTick();   // 🚂 tiếng tàu nhỏ dần sau khi tàu đi qua
  for(let i=cars.length-1;i>=0;i--){
    const car=cars[i];
    // (Evil Larry phản ô tô giờ là tức thì trong doAbility — không còn orbit quay vòng)
    if(battleFreezeTimer<=0){
      // đang có ultimate KHÁC đóng băng màn hình → xe cũng đứng yên, không lao/không gây dame
      car.x+=car.vx; car.life--; car._fr=(car._fr||0)+1;
      if(car.life<=0||car.x<-(car.len||60)-160||car.x>W+(car.len||60)+160){ if(car._sfx) _drvFadeSfx.push(car._sfx); cars.splice(i,1); continue; }
      // xe XUYÊN QUA gây dame HẾT vật thể trên đường đi (mỗi con chỉ dính 1 lần, không dừng lại sau lần đầu)
      if(!car._hitSet) car._hitSet=new Set();
      // hit check — meme + MỌI quân triệu hồi có máu (coi như meme thường)
      const _vs=[]; for(const _arr of _hpSummonArrays()) for(const u of _arr) if(u && !u.dead && u.hp>0) _vs.push(u);
      for(const f of fighters) if(!f.dead) _vs.push(f);
      for(const u of _vs){
        if(u.team===car.team) continue;
        const _isF=fighters.includes(u), us=u.size||20, dx5=u.x-car.x, dy5=u.y-car.y;
        const _hl = car.kind!=='train' ? _drvVisLen(car)/2 : car.len, _hh = car.kind!=='train' ? _drvVisLen(car)*0.19 : car.hh;   // 🚗🚌🚂 va theo HÌNH CHỮ NHẬT ôm đúng thân xe
        const touch = Math.abs(dx5) < _hl+us*0.7 && Math.abs(dy5) < _hh+us*0.7;
        if(!touch) continue;
        if(car.kind==='train'){
          // 🚂 TÀU HOẢ: cuốn theo như đàn Uganda — mỗi lần va 100 dame, còn bị cuốn/kẹp thì cứ 0.5s ăn thêm 100
          if(!car._trLast) car._trLast=new Map();
          const _lh=car._trLast.get(u);
          if(_lh===undefined || car._fr-_lh>=DRV_TRAIN_HIT_FR){ car._trLast.set(u,car._fr);   // ⏱️ còn tiếp xúc thì cứ 0.5s ăn thêm 100
            u.takeDamage(car.dmg, car.owner&&!car.owner.dead?car.owner:{team:car.team,x:car.x,y:car.y});
            _hitParticles(u.x,u.y,'#ff8f00',10); addShake(6,9); }
          u.x=Math.max(us,Math.min(W-us,u.x+car.vx)); u.vx=0; u.vy=0;   // bị cuốn theo đúng tốc tàu (kể cả đang choáng); kẹt tường thì bị ép dính tại đó
          if(_isF) u._trDragT=3;
          continue;
        }
        if(car._hitSet.has(u)) continue;
        car._hitSet.add(u);
        u.takeDamage(car.dmg, {team:car.team,x:car.x,y:car.y});
        const hitAng=car.vx>0?0:Math.PI;
        u.vx=Math.cos(hitAng)*38; u.vy=Math.sin(hitAng)*22-10;
        if(_isF){ u._slammed=true; airCracks.push({x:u.x,y:u.y,angle:hitAng,life:26,maxLife:26,size:us*3.0,seed:Array.from({length:32},()=>Math.random())}); }
        else u._lastAngle=hitAng;
        _hitParticles(u.x,u.y,'#ff8f00',_isF?14:10);
        addShake(_isF?10:6,_isF?14:8);
      }
      if(car.kind==='train' && tick%3===0){ const _cx=car.x+(car.vx>0?1:-1)*(car.len-DRV_TRAIN_CHIMNEY*car.len*2); spawnParticles(_cx,car.y-car.len*2*DRV_TRAIN_H/DRV_TRAIN_W*0.62+4,'#d6d6d6',2,false,true); }   // 🚂 khói ống khói đầu máy
    }
    // draw car — _emojiSprite (pre-render) thay fillText để không bị mờ khi n lao nhanh dưới canvas SS scale
    ctx.save();
    ctx.translate(car.x,car.y);
    if(car.vx>0) ctx.scale(-1,1);
    const _cim = car.kind==='bus' ? DRV_BUS_IMG : car.kind==='car' ? DRV_CAR_IMGS[car.carIdx||0] : null;
    if(_cim && _cim.complete && _cim.naturalWidth){   // 🚗🚌 ảnh xe thật, đúng cỡ icon ô tô cũ
      let _src=_cim; if(car.kind==='bus' && car.vx>0){ const _fb=_drvBusFlip(); if(_fb){ _src=_fb; ctx.scale(-1,1); } }   // bus chạy sang phải: dùng bản lật sẵn (chữ không ngược)
      const _w=_drvVisLen(car), _h=_w*_src.height/_src.width; ctx.drawImage(_src,-_w/2,DRV_ICON_DY*_w/DRV_ICON_LEN-_h/2,_w,_h);
    } else if(car.kind==='bus' || car.kind==='train'){   // 🚌🚂 vẽ tay bằng code (dựng sẵn 1 lần), mũi xe quay TRÁI
      const _sp=car.kind==='bus'?_drvBusSprite():_drvTrainSprite(), _w=car.len*2, _h=_w*_sp.height/_sp.width;
      ctx.drawImage(_sp,-_w/2,-_h*0.62,_w,_h);
    } else {
    ctx.shadowColor='#ff8f00'; ctx.shadowBlur=18;
    const _carD=114;
    ctx.drawImage(_emojiSprite(car.emoji,200), -_carD/2, -_carD/2, _carD, _carD); ctx.shadowBlur=0; }
    // 💨 VỆT TỐC ĐỘ: vệt gió trắng thon nhọn (dày sát đuôi xe → mảnh & mờ dần về sau), độ dài co giãn MƯỢT (không giật ngẫu nhiên mỗi khung),
    //    trải theo chiều cao thân xe; thêm bụi đường mờ cuộn sau bánh.
    ctx.restore(); ctx.save();
    { const dir=car.vx>0?-1:1, isT=car.kind==='train', hl=isT?car.len:_drvVisLen(car)/2, hh=isT?car.len*2*DRV_TRAIN_H/DRV_TRAIN_W*0.5:_drvVisLen(car)*0.17;
      const tx=car.x+dir*(hl-6), cyy=car.y+(isT?-hh*0.24:DRV_ICON_DY*hl*2/DRV_ICON_LEN), tt=(car._fr||0), sp=Math.abs(car.vx);
      ctx.globalCompositeOperation='lighter';
      for(let k=0;k<6;k++){ const u=k/5, yy=cyy+(u-0.5)*hh*1.5, L=hl*(0.55+0.45*Math.sin(tt*0.18+k*1.9))*(0.7+0.3*(1-Math.abs(u-0.5)*2))*Math.min(1.4,sp/11), w=2.2+3.2*(1-Math.abs(u-0.5)*2);
        const g=ctx.createLinearGradient(tx,0,tx+dir*L,0); g.addColorStop(0,'rgba(255,255,255,0.55)'); g.addColorStop(0.5,'rgba(220,235,255,0.22)'); g.addColorStop(1,'rgba(220,235,255,0)');
        ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(tx,yy-w/2); ctx.quadraticCurveTo(tx+dir*L*0.45,yy-w*0.35,tx+dir*L,yy); ctx.quadraticCurveTo(tx+dir*L*0.45,yy+w*0.35,tx,yy+w/2); ctx.closePath(); ctx.fill(); }
      ctx.globalCompositeOperation='source-over';
      if(battleFreezeTimer<=0 && tt%3===0) spawnParticles(tx+dir*8, car.y+(isT?hh*0.55:DRV_ICON_DY*hl*2/DRV_ICON_LEN+hh*0.85), '#cfc8bb', 1, false, true);   // bụi đường sau bánh
    }
    ctx.restore();
  }

  // ===== ZZZ projectile draw (Snooze Cat) — handled in projectile loop below =====
  // ===== 🐈 SLAP CAT: 2 cổng không gian + cánh tay thò qua =====
  // Cổng XANH cạnh Slap Cat, cổng ĐỎ sau lưng địch. Vẽ bằng ellipse dẹt (nhìn như cửa xoáy nghiêng) + vài vòng
  // xoáy bên trong. Cánh tay là 1 nét dày thò ra từ cổng đỏ, vung tới rồi rụt lại. Không gradient/shadowBlur.
  for(let i=slapPortals.length-1;i>=0;i--){
    const sp=slapPortals[i];
    sp.life--;
    if(sp.life<=0){ slapPortals.splice(i,1); continue; }
    const t=1-sp.life/sp.maxLife;                    // 0→1
    const tg=sp.target;
    // cổng đỏ bám theo lưng địch nếu nó còn sống (địch chạy thì cổng chạy theo — vả là trúng)
    if(tg && !tg.dead){
      const _a=Math.atan2(tg.y-sp.ay, tg.x-sp.ax);
      sp.bx=tg.x+Math.cos(_a)*(tg.size*0.95); sp.by=tg.y+Math.sin(_a)*(tg.size*0.95); sp.bAng=_a; sp.aAng=_a;
    }
    // 💥 khoảnh khắc bàn tay chạm tới → gây dame
    if(!sp.daVa && sp.maxLife-sp.life>=sp.hitAt){
      sp.daVa=true;
      const o=sp.owner;
      if(o && !o.dead && tg && !tg.dead){
        const _dist=Math.hypot(tg.x-o.x, tg.y-o.y);
        const _far=Math.min(1, _dist/Math.hypot(W,H));   // 0 (sát nhau) → 1 (xa nhất sàn)
        const _dmg=Math.round(120*(1+_far));             // xa tối đa = gấp đôi
        tg.takeDamage(_dmg, o);
        if(Math.random()<0.30 && tg.stun<=0){ tg.stun=90; playSound('stun'); }
        _hitParticles(tg.x,tg.y,'#7c4dff',8,false,true);
        addShake(7,10);
        playSample('punch2',0.85);
      }
    }
    const _mo=Math.sin(Math.min(1,t*1.35)*Math.PI);      // cổng mở ra rồi khép lại
    if(_mo<=0.02) continue;
    const _ve=(x,y,ang,mau,mau2)=>{
      ctx.save();
      ctx.translate(x,y); ctx.rotate(ang);
      const _rw=sp.r*0.42*_mo, _rh=sp.r*_mo;             // cửa dẹt: hẹp ngang, cao dọc
      ctx.globalAlpha=0.9;
      ctx.fillStyle=mau2;
      ctx.beginPath(); ctx.ellipse(0,0,_rw,_rh,0,0,Math.PI*2); ctx.fill();
      ctx.globalAlpha=0.95; ctx.strokeStyle=mau; ctx.lineWidth=Math.max(1.6,sp.r*0.11);
      ctx.beginPath(); ctx.ellipse(0,0,_rw,_rh,0,0,Math.PI*2); ctx.stroke();
      // 2 vòng xoáy bên trong
      ctx.globalAlpha=0.55; ctx.lineWidth=Math.max(1,sp.r*0.05);
      const _sw=Date.now()/120;
      for(let k=1;k<=2;k++){
        const _f=1-k*0.3;
        ctx.beginPath(); ctx.ellipse(0,0,_rw*_f,_rh*_f,0,_sw+k, _sw+k+Math.PI*1.4); ctx.stroke();
      }
      ctx.restore();
    };
    _ve(sp.ax,sp.ay,sp.aAng,'#00e5ff','#003c46');        // cổng XANH cạnh Slap Cat
    _ve(sp.bx,sp.by,sp.bAng,'#ff1744','#4a0010');        // cổng ĐỎ sau lưng địch
    // ✋ TAY THẬT: thò ẢNH TAY (SLAPCAT_HAND_IMG) ra khỏi cổng ĐỎ sau lưng địch.
    // Neo CỔ TAY đúng miệng cổng, xoay sao cho BÀN TAY luôn chĩa về phía địch (ngược hướng cổng → thân địch),
    // rồi clip nửa mặt phẳng phía trước cổng để chỉ phần đã chui qua mới hiện — đúng cảm giác xuyên lỗ.
    {
      const _p=Math.min(1, t*2.6);
      const _reach=(_p<0.55 ? _p/0.55 : 1-(_p-0.55)/0.45);            // 0→1→0: vung tới rồi rụt lại
      const _im=SLAPCAT_HAND_IMG;
      if(_reach>0.02 && _im.complete && _im.naturalWidth>0){
        const _tg2=sp.target;
        const _armLen=(_tg2 ? _tg2.size : sp.r)*2.6*(0.35+0.65*_reach); // vươn dài dần
        const _goc=sp.bAng+Math.PI;                                     // từ cổng chĩa NGƯỢC vào thân địch
        const _sc=_armLen/(_SLAP_LEN*_im.naturalWidth);                 // scale để cổ tay→bàn tay đúng bằng _armLen
        const _w2=_im.naturalWidth*_sc, _h2=_im.naturalHeight*_sc;
        ctx.save();
        ctx.translate(sp.bx,sp.by);
        ctx.rotate(sp.bAng);
        ctx.beginPath(); ctx.rect(-_armLen*1.8, -_armLen*1.3, _armLen*1.8, _armLen*2.6); ctx.clip(); // chỉ phía trước cổng
        ctx.rotate(_goc-sp.bAng-_SLAP_IMG_ANG);                         // đưa hướng bàn tay của ảnh về đúng _goc
        ctx.drawImage(_im, -_SLAP_WRIST.x*_w2, -_SLAP_WRIST.y*_h2, _w2, _h2); // cổ tay nằm đúng gốc = miệng cổng
        ctx.restore();
      }
    }
  }
  _bkDrawSwords(false);  // ⚔️ đại kiếm Berserk Cat đang vung — nằm TRƯỚC thân
  _mspDrawAxes();        // 🪓 rìu kim cương TheGreatMagicspeller + bản sao đang vung (Commenter Battle)
  _duoDrawOver();  // 🗣️ chữ bay, laser, khối băng, đồng hồ Duolingo — TRÊN meme
  _kfDrawOver();   // 🥋 sao nổ vàng đen · số combo · khí hồi máu
  _azDrawOver();   // 🔪🧂 dao / muối của Azel — TRÊN meme
  _gdDrawTop();    // ⚔️💥 kiếm khí + vụ nổ Gundam — TRÊN meme
  _feDrawTop();    // 👁️🖐️ tay bóng tối 4 góc — TRÊN meme
  _lbDrawTop();    // ☀️🏀 bóng rổ + loá sân — TRÊN meme
  _dlDrawOver();   // 🤤 giọt/dòng dãi, piranha, cá mập ngoạm (Drooling Cat) — nằm TRÊN meme
  _wcRainOver();   // 🌧️⚡ hạt mưa + tia sét (Wet Cat) — nằm TRÊN meme
  _popRingFxDraw();  // 😺👄 mồm Pop Cat vừa trúng đích + số POP dưới chân
  _drawSnowBursts(); // ❄️ chùm bông tuyết bung ra khi trúng bóng tuyết
  _cnDrawFront();   // 🍳 thành chảo phía trước che con bị nấu → nằm TRONG chảo
  _cnDrawOver();    // 🍳 chảo đang bay + dấu 🍳 trên đầu + chữ LET HIM COOK (tự vẽ, không qua floatTexts)
  _fkDrawBen(); _fkDrawHo();   // 🔥☠️ lửa xanh axit liếm quanh thân · 😷 hơi ho phụt ra từ miệng
  _fkDrawFog();    // ☠️🟢 khí độc Adolf Catler — vẽ SAU meme để khí BAO TRÙM lên người, không bị meme đè lên
  _fcSatDraw(); // 🛰️ 3 vệ tinh Flying Cat
  _dcDraw();   // 🔔⛓️ chuông rung + xích quật Doorbell Chud
  _smDrawDrop();   // 💧 giọt nước rơi
  _smDrawSpot();   // 🌑 kết liễu: tối sân, chỉ sáng Cheems + địch + chữ mực
  _holyDrawLasers(); // 👼 cột laze khổng lồ từ trời
  _ldDrawBlood();   // 🩸 tia máu văng lúc cưa
  _arDraw();   // 🧞 thần đèn Arabic Cat + quân triệu hồi đang là gà
  _rbDrawBits();   // 🧊 khối nhỏ văng ra lúc Rubik Cat xoay trúng màu
  _egDrawHits();   // 🎸💥 vòng sóng + tia điện lúc sóng đàn trúng
  _cvDrawFx();   // ⚔️ tia lửa va chạm kiếm Catvader
  _jyDrawOver();   // ⚔️ vệt đâm / lốc / tường gió / 2 nửa bị chém (js/joninn.js)
  _smDraw();   // ⚔️🌊 vệt chém nước / gợn sàn / lướt dứt điểm Samurai Cheems
  _rcDrawOver();   // 🕺🪩 quả cầu disco + đèn quét + tim/lấp lánh/MISS Ricardo
  _cdgDraw();  // 🐶🗼 vòng bụi chấn động Chonky Dog
  _frDraw();   // 🐈‍⬛ vệt bóng đêm lúc Friend lao + dấu mắt mèo
  _sdDraw();   // 🐶 dân làng, ma sói, lọ thuốc, súng, mũi tên, dây hồng, sao bất tử của Sus Dog
  // ===== 🦟 MOSQUITO VIOLIN: sợi dây + xung âm hình NHỊP TIM chạy dọc dây =====
  // Dây vẽ mảnh, mờ. Xung là một đoạn sóng ECG trượt dọc dây, vẽ cộng sáng ('lighter') nhiều lớp cho ra
  // neon đỏ — không gradient, không shadowBlur.
  for(const _mf of fighters){
    if(_mf.type!=='mosquitoviolin' || _mf.dead || !_mf._mvLinks || !_mf._mvLinks.length) continue;
    _mf._mvLv=(_mf._mvLv||0)*0.8+_musicLv(_mf)*0.2;
    for(const _t of _mf._mvLinks){ if(_t && !_t.dead) _mvDrawString(_mf,_t); }
  }
  for(let i=mvPulses.length-1;i>=0;i--){
    const q=mvPulses[i];
    const o=q.owner, t=q.target;
    if(!o || o.dead || !t){ mvPulses.splice(i,1); continue; }
    q.t+=q.spd;
    if(q.t>=1){
      // 🩸 cục máu về tới nơi → con muỗi hồi máu (hiện số ngay cả khi đang đầy máu)
      if(!o.dead){
        if(q.mau>0) o.hp=Math.min(o.maxHp, o.hp+q.mau);
        _healFloat(o.x,o.y,o.size,q.mau,o);
      }
      mvPulses.splice(i,1);
      continue;
    }
    // ── 🩸 GIỌT MÁU chạy dọc dây từ kẻ địch VỀ con muỗi (vẽ lại cho đẹp: toàn hình khối, không gradient/shadow) ──
    const ax=t.x, ay=t.y, bx=o.x, by=o.y;
    const dx=bx-ax, dy=by-ay, d=Math.hypot(dx,dy)||1;
    const ux=dx/d, uy=dy/d;
    const _pp=_mvPt(o,t,_mvUMax(o,t)*(1-q.t)), px=_pp[0], py=_pp[1];   // giọt máu trôi theo đúng dây đang rung
    const fade=Math.min(1, Math.sin(Math.min(1,q.t)*Math.PI)*1.6);
    const R=Math.max(3, o.size*0.17);
    ctx.save();
    ctx.lineCap='round';
    // thân giọt: đầu TRÒN hướng về con muỗi, đuôi NHỌN kéo về phía địch
    ctx.translate(px,py); ctx.rotate(Math.atan2(uy,ux));
    ctx.globalAlpha=fade;
    ctx.fillStyle='#5d0000';                                               // viền sẫm
    ctx.beginPath(); ctx.moveTo(-R*2.1,0); ctx.quadraticCurveTo(-R*0.7,-R*1.05, R*0.2,-R*1.02);
    ctx.arc(R*0.2,0,R*1.02,-Math.PI/2,Math.PI/2); ctx.quadraticCurveTo(-R*0.7,R*1.05, -R*2.1,0); ctx.fill();
    ctx.fillStyle='#c62828';                                               // ruột máu đỏ tươi
    ctx.beginPath(); ctx.moveTo(-R*1.75,0); ctx.quadraticCurveTo(-R*0.6,-R*0.82, R*0.2,-R*0.8);
    ctx.arc(R*0.2,0,R*0.8,-Math.PI/2,Math.PI/2); ctx.quadraticCurveTo(-R*0.6,R*0.82, -R*1.75,0); ctx.fill();
    ctx.restore();
  }
  // ✨ LOÉ VÀNG lúc Infinity Doge va vào địch: nhân sáng nhỏ + 4 tia chữ thập, vẽ cộng sáng ('lighter')
  // nên nổi bật hẳn so với sao va chạm trắng của mọi đòn khác. Không gradient, không shadowBlur.
  for(let i=_idFlashes.length-1;i>=0;i--){
    const f=_idFlashes[i];
    f.life--;
    if(f.life<=0){ _idFlashes.splice(i,1); continue; }
    const t=f.life/f.maxLife;                 // 1→0
    const gr=1+(1-t)*1.5;                     // nở ra dần
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    ctx.translate(f.x,f.y); ctx.rotate(f.ang);
    ctx.globalAlpha=t*0.85;
    ctx.fillStyle='#fff3b0';
    ctx.beginPath(); ctx.arc(0,0,f.r*0.28*gr,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=t*0.7;
    ctx.strokeStyle='#ffd54f'; ctx.lineCap='round';
    ctx.lineWidth=Math.max(1.4,f.r*0.13*t);
    const _L=f.r*gr;
    ctx.beginPath();
    ctx.moveTo(-_L,0); ctx.lineTo(_L,0);
    ctx.moveTo(0,-_L*0.62); ctx.lineTo(0,_L*0.62);
    ctx.stroke();
    ctx.restore();
  }
  for(let i=impactStars.length-1;i>=0;i--){
    const star=impactStars[i];
    star.life--;
    if(star.life<=0){ impactStars.splice(i,1); continue; }
    const t=star.life/star.maxLife;
    const alpha=Math.min(1,t*2)*0.95;
    ctx.save();
    ctx.globalAlpha=alpha;
    ctx.translate(star.x, star.y);
    ctx.rotate(star.angle);

    const R=star.size;
    const rng=star.seed;
    const spikes=16; // alternating big/small

    ctx.beginPath();
    for(let s=0;s<spikes;s++){
      const baseAng=(s/spikes)*Math.PI*2;
      // alternate big and small spikes like reference
      const isBig = s%3!==2; // 2 big, 1 small pattern
      const outerR = isBig
        ? R*(0.55+rng[s%rng.length]*0.45)   // big spike: 55-100%
        : R*(0.22+rng[s%rng.length]*0.18);   // small spike: 22-40%
      const angOff=(rng[(s*2)%rng.length]-0.5)*0.18;
      const ox=Math.cos(baseAng+angOff)*outerR;
      const oy=Math.sin(baseAng+angOff)*outerR;

      // inner valley very tight to center
      const innerR=R*(0.12+rng[(s*3)%rng.length]*0.08);
      const innerAng=baseAng+(Math.PI/spikes);
      const ix=Math.cos(innerAng)*innerR;
      const iy=Math.sin(innerAng)*innerR;

      if(s===0) ctx.moveTo(ox,oy);
      else ctx.lineTo(ox,oy);
      ctx.lineTo(ix,iy);
    }
    ctx.closePath();

    // white fill
    ctx.fillStyle=`rgba(255,255,255,${alpha})`;
    ctx.fill();

    // thick dark outer stroke
    ctx.strokeStyle=`rgba(30,30,30,${alpha*0.9})`;
    ctx.lineWidth=3;
    ctx.stroke();

    // inner dark circle for depth (like ref)
    ctx.beginPath();
    ctx.arc(0,0,R*0.22,0,Math.PI*2);
    ctx.fillStyle=`rgba(50,50,50,${alpha*0.7})`;
    ctx.fill();

    ctx.restore();
  }

  // Air crack effect (Giga Chad punch) — uses CRACK_EFFECT_IMG
  for(let i=airCracks.length-1;i>=0;i--){
    const cr=airCracks[i];
    cr.life--;
    if(cr.life<=0){ airCracks.splice(i,1); continue; }
    const t=cr.life/cr.maxLife;
    // pop in fast, fade out
    const alpha = t < 0.15 ? t/0.15 : t;
    const scale = cr.size / 300 * (1 + (1-t)*0.15); // base img ~300px wide
    if(CRACK_EFFECT_IMG.complete && CRACK_EFFECT_IMG.naturalWidth>0){
      const iw=CRACK_EFFECT_IMG.naturalWidth, ih=CRACK_EFFECT_IMG.naturalHeight;
      const dw=iw*scale, dh=ih*scale;
      ctx.save();
      ctx.globalAlpha = Math.min(1, alpha) * 0.9;
      ctx.translate(cr.x, cr.y);
      ctx.rotate(cr.angle);
      ctx.drawImage(CRACK_EFFECT_IMG, -dw/2, -dh/2, dw, dh);
      ctx.restore();
    }
  }

  // Fire burst effect (Doge buff punch) — uses FIRE_BURST_IMG, screen blend
  for(let i=fireBursts.length-1;i>=0;i--){
    const fb=fireBursts[i];
    fb.life--;
    if(fb.life<=0){ fireBursts.splice(i,1); continue; }
    const t=fb.life/fb.maxLife;
    const alpha = t < 0.15 ? t/0.15 : t;
    const scale = fb.size / 280 * (1 + (1-t)*0.4); // expand outward
    if(FIRE_BURST_IMG.complete && FIRE_BURST_IMG.naturalWidth>0){
      const iw=FIRE_BURST_IMG.naturalWidth, ih=FIRE_BURST_IMG.naturalHeight;
      const dw=iw*scale, dh=ih*scale;
      ctx.save();
      ctx.globalAlpha = Math.min(1, alpha);
      ctx.globalCompositeOperation='lighter';
      ctx.translate(fb.x, fb.y);
      ctx.rotate(fb.angle);
      ctx.drawImage(FIRE_BURST_IMG, -dw/2, -dh/2, dw, dh);
      ctx.restore();
    }
  }
  // 💔 Depressed Cat — chữ "EMOTIONAL DAMAGE" nổ to ngay giữa người địch lúc đủ 5 stack, như từ trong chui ra rồi địch vỡ tan
  for(let i=emoDmgFx.length-1;i>=0;i--){
    const ed=emoDmgFx[i];
    ed.life--;
    if(ed.life<=0){ emoDmgFx.splice(i,1); continue; }
    const t=1-ed.life/ed.maxLife; // 0→1 tiến trình
    const pop = t<0.28 ? (t/0.28)*1.15 : (t<0.4 ? 1.15-(t-0.28)/0.12*0.15 : 1.0);
    const alpha = t>0.72 ? Math.max(0,1-(t-0.72)/0.28) : 1;
    ctx.save();
    ctx.globalAlpha=alpha;
    ctx.translate(ed.x, ed.y);
    // vòng sóng nổ toả ra từ tâm — cảm giác chữ "xé" từ trong người địch chui ra
    for(let r=0;r<3;r++){
      const rt=Math.min(1, t*1.6-r*0.18);
      if(rt<=0 || rt>=1) continue;
      ctx.beginPath();
      ctx.arc(0,0, rt*70, 0, Math.PI*2);
      ctx.strokeStyle=`rgba(240,98,146,${(1-rt)*0.5})`;
      ctx.lineWidth=3;
      ctx.stroke();
    }
    ctx.scale(pop,pop);
    ctx.font='bold 22px "Press Start 2P",monospace';
    ctx.textAlign='center'; ctx.textBaseline='middle';
    const grd=ctx.createLinearGradient(0,-22,0,22);
    grd.addColorStop(0,'#ff6f91'); grd.addColorStop(1,'#ad1457');
    ctx.shadowColor='#f06292'; ctx.shadowBlur=18;
    ctx.strokeStyle='#000'; ctx.lineWidth=6;
    ctx.strokeText('EMOTIONAL',0,-14);
    ctx.strokeText('DAMAGE',0,14);
    ctx.shadowBlur=0;
    ctx.fillStyle=grd;
    ctx.fillText('EMOTIONAL',0,-14);
    ctx.fillText('DAMAGE',0,14);
    ctx.restore();
  }
  // ⚡ Loooong Cat lightning bolts
  for(let li=lightningBolts.length-1;li>=0;li--){
    const lb=lightningBolts[li];
    lb.life--;
    if(lb.life<=0){ lightningBolts.splice(li,1); continue; }
    const t=lb.life/lb.maxLife;
    const fadeA=t<0.25?t/0.25:1;
    const flk=0.65+Math.sin(Date.now()/40)*0.35;
    ctx.save(); ctx.lineCap='round'; ctx.lineJoin='round';
    const drawLB=(pts,a,w,col,blur)=>{
      ctx.globalAlpha=a*flk*fadeA;
      ctx.strokeStyle=col; ctx.lineWidth=w;
      ctx.shadowColor=col; ctx.shadowBlur=blur;
      ctx.beginPath(); ctx.moveTo(pts[0][0],pts[0][1]);
      for(let i=1;i<pts.length;i++) ctx.lineTo(pts[i][0],pts[i][1]);
      ctx.stroke();
    };
    const _C = lb.red ? ['#8A0000','#E00020','#FF5560','#FFFFFF','#8A0000','#FF2A3C']
                      : ['#8800AA','#AA22FF','#DD66FF','#FFFFFF','#8800AA','#CC44FF'];
    drawLB(lb.pts,0.30,18,_C[0],35);
    drawLB(lb.pts,0.50,9,_C[1],20);
    drawLB(lb.pts,0.75,4,_C[2],12);
    drawLB(lb.pts,0.90,1.5,_C[3],4);
    for(const b of lb.branches){
      drawLB(b.pts,0.25,10,_C[4],20);
      drawLB(b.pts,0.45,4,_C[5],10);
      drawLB(b.pts,0.65,1,'#FFFFFF',3);
    }
    ctx.shadowBlur=0; ctx.restore();
  }

  _hitRingsDraw();   // 💥 vòng trắng trúng đòn (anh 02/12)
  // chỉ hiện floatText SỐ DAME — mọi chữ khác (BONK!, RAGE!!!, TNT SET...) bị ẩn theo đúng yêu cầu trước đó;
  // char nào cần chữ công kích LUÔN hiện thì tự vẽ qua đường khác (VD Pakistan Guy vẽ chữ cưỡi theo projectile, không qua floatTexts)
  for(let i=floatTexts.length-1;i>=0;i--){ if(!floatTexts[i].isDmg) floatTexts.splice(i,1); }
  for(let i=floatTexts.length-1;i>=0;i--){
    const ft=floatTexts[i]; ft.life--;
    if(ft.life<=0){floatTexts.splice(i,1);continue;}

    // shockwave ring
    if(ft.isShockwave){
      ft.shockR+=(ft.maxR||80)/ft.maxLife*3;
      const a=ft.life/(ft.maxLife||20);
      ctx.save();
      ctx.beginPath(); ctx.arc(ft.x,ft.y,ft.shockR,0,Math.PI*2);
      ctx.strokeStyle=`rgba(255,120,0,${a*0.8})`; ctx.lineWidth=4*(1-ft.shockR/(ft.maxR||80))+1;
      ctx.stroke(); ctx.restore();
      continue;
    }

    // DOT skull effect
    if(ft.isDotSkull){
      ft.y -= 1.1;
      const a = Math.min(1, ft.life/12);
      const skullSize = 18 + (1 - ft.life/38)*6;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = `${Math.round(skullSize)}px serif`;
      ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.shadowColor='#22c55e'; ctx.shadowBlur=14;
      ctx.fillText('💀', ft.x, ft.y);
      ctx.shadowBlur=0;
      ctx.restore();
      continue;
    }

    // Trôi lên nhưng CÓ TRẦN. Trước đây cộng dồn suốt vòng đời: số to trôi 1.4px/khung × 60 khung = 84px,
    // cộng 60px lệch sẵn trên đầu là thành 144px — gần 1/3 chiều cao sàn, nhìn như dame hiện ở tận đâu.
    // Chặn ở 22px (số to) / 15px là nó vẫn nảy lên cho có sức sống mà luôn dính sát đầu nạn nhân.
    ft.rise=Math.min(ft.huge?22:15, (ft.rise||0)+(ft.huge?1.4:0.85));
    if(ft.follow && ft.follow.x!==undefined){ ft.x=ft.follow.x+ft.fox; ft.y=ft.follow.y+ft.foy-ft.rise; }
    else ft.y-=(ft.huge?1.4:0.85);
    ctx.save();
    ctx.globalAlpha=Math.min(1,ft.life/18);
    if(HIT_LEAN && ft.isDmg){   // 🔢 (anh 02/12, mẫu @CatMemeArena) số dame TO hơn, viền tối dày, BẬT lên (phóng 1.7→1 trong 7 khung), không quầng mờ
      if(ft._ml==null) ft._ml=ft.life+1; const ag=ft._ml-ft.life, pop=ag<7?1+0.7*Math.pow(1-ag/7,2):1, fs=(ft.huge?19:15)*(ft.fontMul||1);
      ctx.translate(ft.x,ft.y); ctx.scale(pop,pop); ctx.font=`bold ${fs}px "Press Start 2P",monospace`; ctx.textAlign='center'; ctx.lineJoin='round';
      ctx.strokeStyle='rgba(10,8,14,0.92)'; ctx.lineWidth=ft.huge?6:5; ctx.strokeText(ft.text,0,0);
      ctx.fillStyle=ft.color==='#ef5350'?'#ff4545':ft.color; ctx.fillText(ft.text,0,0); ctx.restore(); continue; }
    const fontSize=(ft.huge?14:ft.big?11:11)*(ft.fontMul||1);
    ctx.font=`bold ${fontSize}px "Press Start 2P",monospace`;
    ctx.fillStyle=ft.color; ctx.textAlign='center';
    ctx.shadowColor=ft.color; ctx.shadowBlur=ft.huge?12:4;
    ctx.strokeStyle='#000'; ctx.lineWidth=ft.huge?4:2;
    ctx.strokeText(ft.text,ft.x,ft.y);
    ctx.fillText(ft.text,ft.x,ft.y);
    ctx.shadowBlur=0; ctx.restore();
  }

  // white hit flash overlay — brief on big hits
  if(!_elSeize && !wdCuts.length && !bxIsle && !jyZ && bcBangT==null && !(typeof cbCine!=='undefined' && (cbCine||cbAfter)) && screenShake.str>5&&screenShake.dur>screenShake.str-2){   // 🌑 (10/12) Chibaku: sàn đã vỡ hết → loé khung sân thành Ô VUÔNG mờ đè lên phong ấn · 🍞 (16/12) Bread Cat nổ trắng: lớp loé khung sân lộ thành ô vuông trắng → tắt
    // 🏝️ sân đã vỡ mất thì KHÔNG loé theo khung sân (03/12: lộ mảng trắng vuông mép thẳng) — loé cả màn ở _bxQuakeDraw
    ctx.fillStyle=`rgba(255,255,255,${(screenShake.str-5)/30})`;
    ctx.fillRect(0,0,W,H);
  }
  // KO chớp sáng (mạnh ở đầu rồi tắt)
  // 🐙 (27/12) !_elSeize: Larry hiến tế → trận đóng băng, lớp chớp kẹt lại thành Ô VUÔNG trắng đục cả chục khung (đã có khung âm bản cả màn thay)
  if(koZoom>0.55 && !bxIsle && !jyZ && bcBangT==null && !_elSeize){ ctx.fillStyle=`rgba(255,255,255,${(koZoom-0.55)*0.9})`; ctx.fillRect(0,0,W,H); }
  if(_worldFx) ctx.restore();
  // 🎁 Rick Roll / 🕺 UIA Hiphop: cả 2 tự vẽ trực tiếp bằng toạ độ world (W/H) giống hệt fighters — PHẢI chạy TRƯỚC
  // khi đóng camera (dòng dưới), nếu không ở Solo 1vs1 (camera bám + zoom theo 2 đấu thủ) chúng sẽ vẽ lệch hẳn ra
  // ngoài khung nhìn thật (test thấy hộp/UIA nhỏ trồi lên phía trên sàn) do lúc đó world-space ≠ screen-space nữa.
  // 3-Way/2vs2 gốc chưa từng gặp lỗi này vì 2 mode đó luôn bị loại khỏi camera (_camModeSolo()).
  // ⏸️ đang đóng băng toàn trận (ultimate của ai đó / hit-stop cú nặng) thì CHỈ VẼ, không cho hộp nảy, không cho
  // UIA nhỏ bay hay gây dame — nếu không sẽ có cảnh "thời gian ngưng mà vẫn mất máu", đúng kiểu lỗi đã gặp ở
  // các summon khác (lính German đã có sẵn chốt battleFreezeTimer<=0 y như vậy).
  const _rrFrozen = (battleFreezeTimer>0 || hitStopFrames>0);
  _rickrollTick(_rrFrozen);
  _uiaClonesTick(_rrFrozen);
  _rrRollTextsTick(_rrFrozen);   // 💥 vẽ SAU hộp/nhân vật để chữ nổ luôn nằm trên cùng, không bị thân che
  _fineDogTick(_rrFrozen);       // 🐶 lửa toàn sàn: leo nấc + trừ máu (phần VẼ lửa nằm ngay sau drawArena, ở trên)
  _wgTick(_rrFrozen);              // 🌬️ The Unknown Guy: sự kiện ngẫu nhiên mỗi 4s (rồng/vật rơi/gà/lốc xoáy)
  // ===== 📮 SUS CAT — HỌP KHẨN + BỎ PHIẾU: gói gọn trong sàn (world space, clip đúng khung sàn) như con mắt của
  // Evil Larry, nhưng vẽ SAU CÙNG trong world để đè lên cả nhân vật/thanh máu — đây là hoạt cảnh cắt ngang trận,
  // không phải hiệu ứng nền.
  _susDarkDraw();   // 💡 Sus Cat: imposter vàng phá điện — sân tối om
  _dogeFxDraw();   // 🐕 hiệu ứng biến hình / BONK của Doge
  _bxQuakeTick(); _bxFxDraw(); _bxQuakeDraw(); _bxShockPost(); _bxDeathWorld(); _bjThan();     // 🥊 Boxing Cat: VFX tích dame + cú đấm + sóng chấn động ≥500 (Gigachad: cú đấm Râu Trắng)
  if(njSmoke.length) _njSmokeTickDraw();   // 💨 khói Ninja Cat (cũ)
  if(njKamui.length) _njKamuiTickDraw();   // 🌀 Kamui của Ninja Cat (hút vào / nhả ra)
  for(const _f of fighters){ if(_f.dead) continue;
    if(_f._lvAxe) _lvDraw(_f);          // 🪓 rìu Leviathan vẽ ĐÈ lên mọi meme (đang găm thì phải thấy trên người địch)
    if(_f._dnW) _dnDrawWriting(_f);     // 📓 tên đang được viết trên đầu địch
    if(_f.type==='morsecat' && !_f._mk) _mcDrawHud(_f);   // 📡 bảng gõ Morse
    if(_f.type==='ninjacat'){ _njDraw(_f); _njDrawGen(_f); }   // 🥷 kiếm Kusanagi lúc chém + vệt tay ném kunai
    if(_f.type==='beluga') _blDrawTyping(_f);   // 💬 Beluga is typing…
    if(_f._dnMark) _dnDrawMark(_f); }   // 📓 địch đã bị ghi tên
  _cvForceSnapFrame();   // ⚔️ đạn hệ riêng lọt vào vùng Force: chụp hình NGAY SAU khi mọi vật thể đã vẽ, TRƯỚC các lớp phủ (đêm, mưa…)
  _pdDrawOver();    // 🥣 sự kiện đen đủi + bảng karma + lá thu bay
  _susVoteDraw();
  _frDrawNight();   // 🐈‍⬛ bóng đêm Friend phủ lên TRÊN CÙNG — chỉ còn thấy mặt mèo ngoạm
  _dpRainOver();    // 🌧️ mưa lất phất khắp sân
  _cbDraw();        // 🌑 Chibaku Tensei: mảng sàn bay + khối thiên thạch
  _tgDrawFx();      // 👹 Trollge: vệt cào 3 vuốt
  _gtFxDraw(); _gtSteamDraw(); _gtBoltDraw(); _gtFlashScreen();   // 🗿 Titan: bụi nện + hơi nước AOT + sét / loé trắng lúc hoá
  if(typeof _cgdSpeed==='function') _cgdSpeed();   // ⚔️ vệt tốc độ lúc Chill Guy × Depressed lao vào nhau
  _psDraw();        // 🌀 Shinra Tensei: mép sóng áp lực cắt vỡ khung hình
  _mwPurpleDraw();  // 🟣 Hollow Purple + RÃNH HƯ VÔ — vẽ sau cùng trong world: khoét xuyên sân, chữ, mọi thứ
  _saWinDraw();     // ⚡ Arbiter thắng: tối om + sét, chỉ mặt nó sáng
  _hmWinDraw();     // 👁️ Hamster thắng: bóng tối + mắt
  _feRoarPost();    // 🌊 gầm Giant Friend: gợn nước bóp méo cả khung
  window._camLastT=ctx.getTransform();   // 😼💥 phép biến đổi thế giới → màn hình của khung này (cho _saShatterDraw)
  _saPressBlur();   // 😼 meme bị trọng lực Supreme đè: nhoè chuyển động rõ dần theo mức chậm + cả môi trường nhoè dọc
  if(_camOn) ctx.restore(); // 🎥
  _saWinText();     // "Pathetic."
  if(typeof _cbEyeScreen==='function') _cbEyeScreen();
  if(typeof _jtScreen==='function') _jtScreen();   // ⭐ Jotaro Cat: cutscene chiêu kết liễu phủ kín màn
  if(typeof _cyScreen==='function') _cyScreen();
  if(typeof _cgdScreen==='function') _cgdScreen();   // ⚔️🖤 kèo Chill Guy × Depressed: khung nộ đen kiểu Gon · trắng xoá lúc va chạm (phủ kín màn)   // ☄️ Chiyo-chichi: cận mặt 'I wish I were a bird' phủ kín màn · loé lúc đâm   // 👁️ Chibaku Tensei: cutscene mắt Rinnegan 0.5s phủ kín màn (không thanh máu / chữ trận)
  _bqScreen();   // 🌍 Boxing Cat ≥500: không khí nứt + sóng chấn động (cả khung)
  _bjScreen();   // ⚔️ Boxing × Jotaro ĐỌ TAY: phủ kín màn → vỡ kính
  _bxDeathScreen();   // 💀 Boxing Cat DEATH PUNCH: khung ghép phủ kín màn (toạ độ màn hình)
  _btcGodScreen();   // ☝️🎨 Cat God: cutscene bích hoạ Sáng tạo Adam phủ kín màn (toạ độ màn hình)
  _feBoomScreen();   // 💣 Giant Friend bom vĩ thú chạm meme: cutscene vòm nổ phủ kín màn
  _feShatPost();   // 🩸 Giant Friend form 3: cả khung vỡ kính → sân Huyết Nguyệt
  _sxPost();   // 💀 màn Undertale vỡ kính + ban nhạc góc dưới + nhạc Megalovania
  _ivScreen();   // ♾️ Mewing Cat INFINITE VOID: lãnh địa phủ KÍN màn (toạ độ màn hình) + meme vẽ lại trên đó
  _nlScreenPost();   // 📺 Larry: chuyển kênh CRT · chữ OSD · HUD VS · tua VHS · tắt TV (toạ độ màn hình)
  _frDrawPianoCameo();   // 🎸 Guitar Cat gảy đàn ở góc khung hình — toạ độ màn hình, dính theo góc cam đóng camera — mọi thứ vẽ SAU đây (tint disco, overlay...) là toạ độ màn hình, không bám camera

  // 🥊 2026-09-12: hộp trợ giúp giữa trận ĐÃ BỎ theo yêu cầu ("bỏ buff của cả 2 chế độ 2vs2 vs đấu 4") —
  // _ffa3PowerupTick() không còn được gọi cho ffa3Ctx/duoCtx nữa, hộp/countdown/CTA-đếm-ngược đều không xuất hiện.
  // 🐌 Gary đang hồi sinh thì đội CHƯA thua (không tính là chết hẳn)
  // 🪓 TheGreatMagicspeller: thân chính chết mà còn BẢN SAO sống thì phe đó CHƯA thua — phải chết hết cả bản sao
  const _teamDown=t=>{ const a=fighters.filter(f=>f.team===t); return a.length>0 && a.every(f=>f.dead) && !mspClones.some(c=>c.team===t && !c.ai && !c.dead && c.hp>0) && !fanFx.some(q=>q.holdTeam===t); };   // ⭐ quân con commenter (ai) không giữ phe sống · bom chữ C đang chờ nổ thì chưa kết trận
  const dead0=_teamDown(0);
  const dead1=_teamDown(1);
  // 🏆 LAST ONE STANDING: 4 team riêng biệt (0-3, không phải team0 vs team1) nên dead0/dead1 không đủ để biết
  // trận đã xong — trận kết thúc khi chỉ còn ĐÚNG 1 (hoặc 0, hoà) người sống trên toàn sàn.
  const _ffa3AliveN = ffa3Ctx ? fighters.filter(f=>!f.dead).length : null;
  // 🤤 WET CAT: trận vừa kết thúc (thắng hay thua đều tính) mà có Wet Cat trong trận → phát tiếng mèo buồn
  // y hệt Crying Cat lúc gục, ĐÚNG 1 LẦN (guard qua loop._wcMeowDone, reset về false ở đúng 2 chỗ startGame()/
  // resetGame() reset loop._koTimer=null).
  if((dead0||dead1) && !loop._wcMeowDone){
    loop._wcMeowDone=true;
    if(fighters.some(f=>f.type==='wetcat')) _wcPlayMeow();
  }
  // ⭐ Commenter Battle: team 0 = người bình luận (+ meme đã thu phục), team 1 = phe địch còn lại.
  // dead0/dead1 đã tự đúng cho nhóm nhiều người (thu phục kéo thêm người vào team 0) nhờ _teamDown() ở trên.
  if(fanCtx && (dead0||dead1) && !loop._fanDone){
    loop._fanDone=true;
    const _fanWinTeam = (dead0&&dead1) ? -1 : (dead0?1:0);
    setTimeout(()=>fanShowResult(_fanWinTeam), 900); // đợi mảnh vỡ bay ra xong mới hiện bảng thắng
  }
  if((ffa3Ctx ? _ffa3AliveN<=1 : (dead0||dead1)) && !fanCtx){
    // 🎬 Solo match / 2vs2 / LAST ONE STANDING (không tbBattleCtx/rtBattleCtx): vỡ tan là hết game — không K.O./
    // không slow-mo/không sound/không bảng kết quả, liền mạch cho quay Shorts. Trình tự: 0.2s đầu để mảnh vỡ
    // bay ra bình thường → xoá trống sàn + chữ SUBSCRIBE đậm trong 0.5s → dừng hẳn (Random Tournament/Team
    // Battle vẫn giữ nguyên chuỗi K.O. đầy đủ để advance bracket/gauntlet đúng)
    if(!tbBattleCtx && !rtBattleCtx){
      loop._koTimer=(loop._koTimer||0)+1;
      if(loop._koTimer===1){
        const _mi=document.getElementById('mechInfoWrap'), _cta=document.getElementById('bottomCtaMsg');
        if(_mi) _mi.style.display='none'; if(_cta) _cta.style.display='flex';
        koWinner = fighters.find(f=>!f.dead) || null; // 🏆 chốt con thắng để zoom vào + bật hoạt ảnh nhảy ăn mừng trong draw()
        if(koWinner && !CTA_OFF && (duoCtx||ffa3Ctx)){ const _ce=document.getElementById(duoCtx?'duoCtaMsg':'ffa3CtaMsg'); if(_ce) _ce.innerHTML='<span class="bottom-cta-line">❤️ Don\'t forget to like, comment<br>&amp; share to support us</span>'; }   // 📢 có người thắng → mới hiện CTA
        if(!koWinner && _cta) _cta.style.display='none';   // hoà (không ai thắng) → không CTA
      }
      // 🔊 KHÔNG cắt nhạc ở đây nữa: suốt đoạn zoom cuối trận âm thanh vẫn chạy bình thường như đang đánh,
      // ZOOM XONG mới ngắt (xem stopAllBattleMusic() ở cuối khối này). Trước đây gọi ngay mỗi tick từ frame
      // đầu tiên nên vừa hạ địch là cả trận câm bặt, đoạn zoom 3s không còn tiếng gì.
      if(loop._koTimer<=12){ animId=requestAnimationFrame(loop); return; } // 0.2s để mảnh vỡ kịp bay ra bình thường
      // 🏆 THAY cho "xoá trống sàn + chữ CTA trắng giữa sân" của bản cũ: ZOOM DẦN VÀO CON THẮNG CUỘC.
      // koWinner được gán ở tick đầu (xem trên) nên draw() tự bật sẵn hoạt ảnh nhảy ăn mừng của nó.
      {
        // 🎥 KHÔNG vẽ đè gì ở đây nữa. Chỉ giao mục tiêu cho camera: nó tự trôi vào con thắng và siết zoom
        // (xem _camUpdate). Khung hình vẫn do đúng đường vẽ thường của loop() dựng — nền, viền sàn, tiêu đề,
        // tên kênh đều đủ và khớp nhau, không còn cảnh sàn gãy/chữ trận cũ lòi ra như bản vẽ đè trước đây.
        // ⏱️ hạ địch xong ĐỢI 0.5s (30 tick) rồi camera mới bắt đầu trôi vào — cho kịp thấy khoảnh khắc đối thủ vỡ tan
        // 😈 Trận nào CÓ Evil Larry thì KHÔNG áp sát ai cả: màn kết của nó là cả cái sàn (ngôi sao, hút mảnh vỡ,
        // con mắt khổng lồ giữa sàn) — zoom vào con thắng là cắt mất hết.
        const _hasLarry = fighters.some(f=>f.type==='evillarry');
        if(loop._koTimer===13 && fighters.some(f=>!f.dead && f.type==='duolingo')) playSample('duo_win',1.0);   // 🦉 Duolingo thắng: nhạc hoàn thành bài học của app
        if(loop._koTimer===95 && fighters.some(f=>!f.dead && f.type==='gigachadcat')) { const _a=AUDIO_SAMPLES.gk_meow;   /* 🔊 (anh 01/12 tối "meow trầm dính tiếng chuông nên lỗi") meow thắng = tiếng meow ĐẦU TRẬN, kêu SAU khi chuông ding ding (1.4s) dứt */ if(_a){ try{ const c=_a.cloneNode(); c.volume=1; c.playbackRate=1; _mixRoute(c); c.play().catch(()=>{}); }catch(e){} } }   // (anh 01/12) đúng cao độ gốc, không biến điệu · 😼 (anh 30/11) Gigacat thắng: thêm 1 tiếng meow trầm thường của nó
        if(loop._koTimer===13 && fighters.some(f=>!f.dead && f.type==='catvader')){ const a=AUDIO_SAMPLES['cv_win']; if(a){ try{ const c=a.cloneNode(); c.volume=1; _mixRoute(c); c.play().catch(()=>{}); }catch(e){} } }   // ⚔️ Catvader thắng: "I am your father" (không ghi sổ tiếng dài → hết zoom không bị cắt ngang)
        if(loop._koTimer===EG_EXIT_START){ const _w=fighters.filter(f=>!f.dead); if(_w.length===1 && _w[0].type==='evilgary') _egExitStart(_w[0]); }   // 😈 Evil Gary thắng: màn biến mất
        if(loop._koTimer===42){ const _w=fighters.filter(f=>!f.dead); if(_w.length===1 && _w[0].type==='supremearbiter' && _camActive()) _saWinStart(_w[0]); if(_w.length===1 && _w[0].type==='scaredhamster' && _camActive()) _hmWinStart(_w[0]); { const _hm=_w.find(x=>x.type==='scaredhamster'), _fr=_w.find(x=>x.type==='friend'); if(_w.length===2 && _hm && _fr && _hm.team===_fr.team && _camActive()) _hmWinStart(_hm,_fr); } if(_w.length===1 && _w[0].type==='depressedcat') playSample('sad_cat_cry',0.9); }   // 😿 thắng: kêu meo   // ⚡ Arbiter thắng: màn "Pathetic."
        if(loop._koTimer>=42){
          const _song=fighters.filter(f=>!f.dead);
          _camFocus = (!_hasLarry && !frEgg && bcBangT==null && bcStarT==null && _song.length) ? _song : null;   // 🍞 Big Bang của Bread Cat: KHÔNG zoom, giữ cả khung trắng trống trải (anh dặn 3/11) · cả bên thắng, không chỉ 1 con — 🥚 cảnh chân thân Friend: không zoom thắng
        }
        // ⏳ nếu nghi lễ của Evil Larry còn đang chạy thì PHẢI quay tiếp cho hết: chuỗi kết trận chỉ dài 222 tick
        // mà nghi lễ dài 260 → dừng sớm là sàn đứng im ở trạng thái tối thui và ngôi sao còn nguyên.
        if(frRem && !frRem.rec && !frRem.done && loop._koTimer>=223 && !(saWin && saWin.t<260) && !(hmWin && hmWin.t<260) && _camActive()) _frRecStart();   // 🐈‍⬛ cảnh thắng xong → cổng hắc ám vơ mảnh Friend
        if(loop._koTimer<=(bjDuel?135:222) || (saWin && saWin.t<260) || (hmWin && hmWin.t<260) || (frRem && frRem.rec && !frRem.done) || _elRitT>0 || _elSeize || _elEye || _elEyePend || frEgg || _egExitActive() || (bcStarT!=null && tick-bcStarT<BC_STAR_T+720)){ animId=requestAnimationFrame(loop); return; }   // 🥚 cảnh chân thân: chạy mãi, sàn chìm trong đêm // 12 vỡ tan + 30 chờ + 180 (3s) zoom
      }
      // 🔇 hết zoom mới tắt nhạc. Gọi 2 lần cho chắc: nhạc loop riêng của vài nhân vật (Cough/Marmot/Maxwell/Nyan/
      // Mewing/Loading Cat...) tự play() lại được ngay trong update() của chính frame này.
      stopAllBattleMusic(true);                       // true = giữ nhạc theme Friend chạy tiếp qua hết trận
      setTimeout(()=>stopAllBattleMusic(true), 60);
      // 🏆 ĐÃ BỎ theo yêu cầu: không còn hỏi "Save to Leaderboard?" cuối mỗi trận Solo 1vs1 nữa — sàn trống + CTA xong là dừng hẳn luôn.
      loop._lbPrompted=true; // giữ nguyên cờ để không có nhánh nào khác vô tình bật lại prompt này
      return; // dừng hẳn tại đây — không tự gọi lại loop() nữa
    }
    // 🎬 Team Battle: cũng bỏ K.O./bảng kết quả cho liền mạch — vỡ tan xong (0.2s) là thôi, không banner gì cả.
    // Quân giữa chừng: tbWatchForMatchEnd (setInterval riêng, ngoài loop này) tự đưa quân mới vào sau 0.5s kể từ lúc chết.
    // Quân CUỐI (gauntlet kết thúc thật): sau 0.2s vỡ tan thì hiện chữ SUBSCRIBE 0.5s rồi dừng hẳn — y hệt màn kết Solo 1vs1.
    if(tbBattleCtx){
      const _tbLosingTeam=dead0?0:1;
      const _tbIsFinal = !(tbState && (tbState.activeIdx[_tbLosingTeam]+1 < tbState.rosters[_tbLosingTeam].length));
      loop._koTimer=(loop._koTimer||0)+1;
      if(loop._koTimer===1){
        const _mi=document.getElementById('mechInfoWrap'), _cta=document.getElementById('bottomCtaMsg');
        if(_mi) _mi.style.display='none'; if(_cta) _cta.style.display='flex';
      }
      // gọi lại MỖI tick — xem giải thích ở nhánh Solo phía trên (fighters vẫn update() suốt chuỗi này nên nhạc loop có thể tự hồi sinh)
      const _bxCanh=_tbIsFinal && !!(bxDeath || bxSmash || (bxIsle && loop._koTimer<=170));   // 🥊 cú kết liễu của Boxing Cat đang diễn (hạ gục nằm GIỮA cảnh) → chờ sập sân xong mới tắt nhạc + dừng
      if(!_bxCanh) stopAllBattleMusic();
      if(loop._koTimer<=12){ animId=requestAnimationFrame(loop); return; } // 0.2s để mảnh vỡ kịp bay ra
      if(!_tbIsFinal){ animId=requestAnimationFrame(loop); return; } // quân giữa chừng — không vẽ gì thêm, đợi tbWatchForMatchEnd tự đưa quân mới vào
      // xoá trống sàn — CTA subscribe giờ nằm cố định dưới arena (.bottom-cta-msg), không vẽ chữ to giữa sân nữa
      // (anh 06/12) KHÔNG drawArena() thô ở đây nữa: nó vẽ sân theo toạ độ cũ (không theo camera) → khung cuối lòi 1 tấm sân lệch phía trên. Giữ nguyên khung đang đánh.
      if(loop._koTimer<=42 || _bxCanh){ animId=requestAnimationFrame(loop); return; } // 0.5s trước khi dừng hẳn
      return; // dừng hẳn — về menu qua nút ◀ Back (goToSelect) như màn kết Solo
    }
    // K.O. text — hiện ngay, không cần chờ ghost (chỉ Random Tournament còn tới đây)
    if(!loop._koTimer){
      loop._koTimer=0; playSound('win');
      stopAllBattleMusic(); // ⚡ dừng nhạc NGAY lúc KO → tách khỏi frame hiện bảng kết quả (đỡ dồn 1 phát)
      koWinner = fighters.find(f=>!f.dead) || null;
      // (pháo giấy giờ bắn SAU khi bảng kết quả hiện — xem phần RESULTS bên dưới)
    }
    loop._koTimer++;

    // 🎉 pháo giấy rơi
    for(let _ci=confetti.length-1;_ci>=0;_ci--){
      const _p=confetti[_ci];
      _p.x+=_p.vx; _p.y+=_p.vy; _p.vy+=0.04; _p.rot+=_p.vr;
      if(_p.y>H+20){ confetti.splice(_ci,1); continue; }
      ctx.save(); ctx.translate(_p.x,_p.y); ctx.rotate(_p.rot);
      ctx.fillStyle=_p.col; ctx.fillRect(-_p.w/2,-_p.h/2,_p.w,_p.h*(0.6+0.4*Math.abs(Math.sin(_p.rot))));
      ctx.restore();
    }

    if(loop._koTimer<=60){
      const prog=Math.min(1,loop._koTimer/15);
      const alpha=loop._koTimer>50?(60-loop._koTimer)/10:1;
      const scale=0.3+prog*0.7+Math.sin(loop._koTimer*0.3)*0.02;
      ctx.save();
      ctx.globalAlpha=alpha;
      ctx.translate(W/2,H/2);
      ctx.scale(scale,scale);
      const grd=ctx.createLinearGradient(0,-50,0,50);
      grd.addColorStop(0,'#ff1a1a');
      grd.addColorStop(0.5,'#ff8800');
      grd.addColorStop(1,'#ffdd00');
      ctx.font='bold 88px "Press Start 2P",Impact,Arial Black,sans-serif';
      ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.strokeStyle='#000'; ctx.lineWidth=14;
      ctx.shadowColor='#000'; ctx.shadowBlur=20;
      ctx.strokeText('K.O.',0,0);
      ctx.strokeStyle='#fff'; ctx.lineWidth=5; ctx.shadowBlur=0;
      ctx.strokeText('K.O.',0,0);
      ctx.fillStyle=grd;
      ctx.fillText('K.O.',0,0);
      ctx.restore();
      animId=requestAnimationFrame(loop); return;
    }

    // (KHÔNG null loop._koTimer — để nó >0, tránh re-trigger K.O. mỗi frame khi loop còn chạy cho pháo rơi)

    // ── BẢNG KẾT QUẢ: vào lần đầu → chốt fun fact (nhạc đã dừng ở lúc KO; đã BỎ pháo giấy cho mượt) ──
    if(!loop._resInit){
      loop._resInit=true; loop._resT=0; loop._factCD=0;
      koFact=_pickVersusFact(null); // fact của 1 TRONG 2 nhân vật (không riêng người thắng) — sẽ tự xoay vòng bên dưới
    }
    loop._resT++;
    // xoay vòng sang fact KHÁC (của 1 trong 2 nhân vật) mỗi ~4s cho đỡ đứng 1 câu suốt màn kết quả
    loop._factCD=(loop._factCD||0)-1;
    if(loop._factCD<=0 && koFact){ koFact=_pickVersusFact(koFact); loop._factCD=240; }

    // (Team Battle không còn tới được đoạn này nữa — đã có nhánh riêng bên trên — nên từ đây trở xuống chỉ còn Random Tournament)
    if(dead0&&dead1){
      // hoà — không còn bảng thống kê nữa, chỉ hiện thẻ DRAW xuyên suốt
      ctx.fillStyle='rgba(255,255,255,0.95)';
      ctx.beginPath(); ctx.roundRect(W/2-170,H/2-60,340,100,4); ctx.fill();
      ctx.strokeStyle='#888'; ctx.lineWidth=4; ctx.beginPath(); ctx.roundRect(W/2-170,H/2-60,340,100,4); ctx.stroke();
      ctx.font='bold 14px "Press Start 2P",monospace'; ctx.fillStyle='#555'; ctx.textAlign='center';
      ctx.shadowColor='#aaa'; ctx.shadowBlur=8;
      ctx.fillText('🤝 DRAW!',W/2,H/2-16);
      ctx.shadowBlur=0;
      ctx.font='7px "Press Start 2P",monospace'; ctx.fillStyle='#999';
      ctx.fillText('Press START to play again',W/2,H/2+22);
    } else {
      const wt=dead0?1:0, wf=fighters.find(f=>f.team===wt);
      const wc=wt===0?'#1b7d32':'#c62828';
      // 🎲 Random Tournament: tự động quay lại bracket sau 3s (đủ thời gian đọc DO YOU KNOW), không cần click
      if(rtBattleCtx && loop._resT>=180 && !loop._rtDone){
        loop._rtDone=true;
        rtFinishCurrentMatch(wt);
      }

      // 🏆 bảng "X WINS!" + DO YOU KNOW — hiện xuyên suốt (không còn chuyển sang màn thống kê nữa)
      // Team Battle: đội hết sạch quân → thẻ y hệt 1vs1, chỉ thay tên nhân vật bằng tên ĐỘI, không có fact
      const _isEmoDmg = wf && wf.type==='depressedcat' && !tbBattleCtx;
      // tên dài quá thì xuống dòng thay vì tràn/đè lên viền thẻ — đo trước để thẻ tự cao thêm cho vừa
      ctx.font = _isEmoDmg ? 'bold 11px "Press Start 2P",monospace' : 'bold 15px "Press Start 2P",monospace';
      const _winnerLabel = tbBattleCtx ? (tbState.names[wt]||'Team') : (wf?wf.name:'???');
      const _winText = _winnerLabel+' WINS!';
      const _winLines = _wrapCanvasText(_winText, 320);
      const _winLh = _isEmoDmg?15:19;
      const _winExtraH = (_winLines.length-1) * _winLh;
      const _cardH = (_isEmoDmg ? 92 : 70) + _winExtraH, _cy=H/2-_cardH/2;
      // 🏆 avatar con thắng (thay cái cúp, lắc nhẹ) + 2 sao nhô lên mép trên thẻ
      //    — vẽ TRƯỚC nền thẻ để nền che phần dưới → gắn liền với bảng
      const _wav = wf && avatarImgs[wf.slotIdx];
      const _avS = Math.max(56, Math.min(88, _cardH*0.82));
      const _wob = Math.sin((loop._resT||0)*0.13)*0.13; // lắc ±~7.5°
      if(_wav && _wav.complete && _wav.naturalWidth){
        ctx.save();
        ctx.translate(W/2, _cy-_avS*0.34);
        ctx.rotate(_wob);
        ctx.beginPath(); ctx.arc(0,0,_avS/2+3,0,Math.PI*2);
        ctx.fillStyle='#fff'; ctx.shadowColor='rgba(0,0,0,0.25)'; ctx.shadowBlur=8; ctx.fill(); ctx.shadowBlur=0;
        ctx.lineWidth=3; ctx.strokeStyle=wc; ctx.stroke();
        ctx.save(); ctx.beginPath(); ctx.arc(0,0,_avS/2,0,Math.PI*2); ctx.clip();
        const _cr=_wav._crop;
        if(_cr){ const _asp=_cr.sw/_cr.sh; let _dw,_dh; if(_asp>=1){_dw=_avS;_dh=_avS/_asp;}else{_dh=_avS;_dw=_avS*_asp;} ctx.drawImage(_wav,_cr.sx,_cr.sy,_cr.sw,_cr.sh,-_dw/2,-_dh/2,_dw,_dh); }
        else ctx.drawImage(_wav,-_avS/2,-_avS/2,_avS,_avS);
        ctx.restore();
        ctx.restore();
      }
      ctx.fillStyle='rgba(255,255,255,0.96)';
      ctx.beginPath(); ctx.roundRect(W/2-180,_cy,360,_cardH,4); ctx.fill();
      ctx.strokeStyle=wc; ctx.lineWidth=4; ctx.beginPath(); ctx.roundRect(W/2-180,_cy,360,_cardH,4); ctx.stroke();
      ctx.textAlign='center';
      if(_isEmoDmg){
        ctx.font='bold 13px "Press Start 2P",monospace';
        ctx.shadowColor='#e91e63'; ctx.shadowBlur=10; ctx.fillStyle='#f06292';
        ctx.fillText('EMOTIONAL DAMAGE',W/2,_cy+32); ctx.shadowBlur=0;
        ctx.font='bold 11px "Press Start 2P",monospace'; ctx.fillStyle=wc;
        ctx.shadowColor=wc; ctx.shadowBlur=6;
        _winLines.forEach((ln,i)=>{ ctx.fillText(ln,W/2,_cy+58+i*_winLh); }); ctx.shadowBlur=0;
      } else {
        ctx.font='bold 15px "Press Start 2P",monospace'; ctx.fillStyle=wc;
        ctx.shadowColor=wc; ctx.shadowBlur=8;
        _winLines.forEach((ln,i)=>{ ctx.fillText(ln,W/2,_cy+36+i*_winLh); }); ctx.shadowBlur=0;
      }
      ctx.font='7px "Press Start 2P",monospace'; ctx.fillStyle='#999';
      const backHint = rtBattleCtx ? 'Next match starting...' : (tbBattleCtx ? 'Returning to menu...' : 'Press START to play again');
      ctx.fillText(backHint, W/2, _cy+_cardH-13);
      // 💡 DO YOU KNOW — banner nổi bật (nền tối + viền vàng + pop-in) để người xem đọc fun fact con thắng — Team Battle không cần fact
      if(koFact && !tbBattleCtx){
        const _fp=Math.min(1,(loop._resT||0)/16), _pop=0.9+0.1*_fp;
        ctx.font='9px "Press Start 2P",monospace';
        const _fw=Math.round(340*_pop);
        const _wds=koFact.split(' '); let _ln='', _lns=[];
        for(const w of _wds){ const t=_ln?_ln+' '+w:w; if(ctx.measureText(t).width>_fw-30 && _ln){_lns.push(_ln);_ln=w;} else _ln=t; }
        if(_ln)_lns.push(_ln);
        const _bh=30+_lns.length*15, _fy=_cy+_cardH+16;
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

    // giữ loop tới khi pháo rơi HẾT (qua giai đoạn bổ sung) rồi mới dừng → không đóng băng giữa chừng
    if(confetti.length>0 || loop._resT<210){ animId=requestAnimationFrame(loop); }
    else { cancelAnimationFrame(animId); animId=null; }
    return;
  }
  _saShatterDraw();   // 😼💥 Supreme cao ngạo chạm đỉnh: CẢ MÀN HÌNH nứt như kính (chữ UI, mép sàn…), mảnh nhỏ rơi ra để lộ nền đen — vẽ SAU CÙNG
  animId=requestAnimationFrame(loop);
}
