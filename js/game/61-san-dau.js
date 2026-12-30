// 🌊 Drooling Cat: địch đang LỘI trong hồ → lún người xuống nước (giấu ~30% thân dưới mặt nước) + vòng gợn nước quanh eo
// 💸 Poor Dog: bọc takeDamage SAU khi có class Fighter — ai đánh nó lúc đang nằm thì mất karma (và nó chỉ nhận 80% sát thương)
{ const _pdOrigTD=Fighter.prototype.takeDamage;
  Fighter.prototype.takeDamage=function(dmg,attacker,...rest){ const ty=this._realType||this.type;
    if(ty!=='poordog' || !this._pd || this.dead) return _pdOrigTD.call(this,dmg,attacker,...rest);
    const lie=this._pd.st==='lie';
    if(lie && typeof dmg==='number') dmg*=0.8;   // 🛡️ đang nằm: nhận ít hơn 20% sát thương
    const h0=this.hp, r=_pdOrigTD.call(this,dmg,attacker,...rest), lost=Math.round(h0-Math.max(0,this.hp));
    if(lost>0){ this._pd.evCd=Math.max(0,(this._pd.evCd||0)-PD_EV_HIT); if(lie) _pdKarma(this,attacker,lost); }   // 🎲 bị đánh → sự kiện đen đủi tới sớm hơn 0.3s
    return r; }; }
{ const _gdOrigDraw=Fighter.prototype.draw;   // 🤖 Mechanic Cat đang lái Gundam: vẽ Gundam thay cho con mèo · đang phóng vào buồng lái: mèo mờ dần
  Fighter.prototype.draw=function(){ const G=this.type==='mechaniccat'?this._gd:null; if(!G) return _gdOrigDraw.call(this);
    if(G.on && !this.dead){ _gdDrawMech(this); return; }
    if(this.dead && this._gdBoom) return;   // 💥 nổ tung cùng Gundam — không còn xác
    if(G.board>0){ ctx.save(); ctx.globalAlpha*=G.board/GD_BOARD; try{ _gdOrigDraw.call(this); } finally{ ctx.restore(); } return; }
    return _gdOrigDraw.call(this); };
}
{ const _njOrigDraw=Fighter.prototype.draw;   // 🌀 Kamui: thân Ninja Cat bị xoắn + thu nhỏ hút vào tâm xoáy · sau lưng địch thì xoắn ngược nở ra
  Fighter.prototype.draw=function(){ const G=this.type==='ninjacat'?this._njGen:null; if(!G) return _njOrigDraw.call(this);
    let k, rot;
    if(G.st==='vanish'){ const u=Math.min(1,G.t/(NJ_GEN_VANISH*0.8)); if(u>=1) return; k=1-u*u; rot=u*u*4; }
    else { const u=Math.min(1,G.t/10); k=0.15+0.85*(1-(1-u)*(1-u)); rot=-(1-u)*(1-u)*4; }
    if(k>=0.999) return _njOrigDraw.call(this);
    ctx.save(); ctx.translate(this.x,this.y); ctx.rotate(rot); ctx.scale(k,k); ctx.translate(-this.x,-this.y); try{ _njOrigDraw.call(this); } finally{ ctx.restore(); } };
}
{ const _dlOrigDraw=Fighter.prototype.draw;
  Fighter.prototype.draw=function(){
    if(this._dlVuc) return _dlvVe(this,this._dlVuc,_dlLoi,_dlOrigDraw);   // 🕳️ bị thứ dưới vực nắm
    if(this._dlNgam && dlSharks.includes(this._dlNgam) && !this.dead) return _dlNgoam(this,this._dlNgam,_dlLoi);   // 🦈 nằm giữa 2 hàm răng
    return _dlLoi.call(this); };
  const _dlLoi=function(){
    if(this.type==='droolingcat') this._dlBase=ctx.getTransform();   // 👄 phép biến hình gốc (thế giới) lúc bắt đầu vẽ meme
    const L=this._lastSprite, inW=(this._dlWadeTick!=null && tick-this._dlWadeTick<=1 && !this.dead);
    if(_s3On() && (dlPools.length || this._s3Sau>0)) return _s3Loi(this,_dlOrigDraw); this._s3Wl=null;   // 📦 sân hộp: ngập theo độ sâu thật của nước
    this._dlSink=Math.max(0,Math.min(1,(this._dlSink||0)+(inW?0.1:-0.1)));   // lún xuống / nổi lên TỪ TỪ (~0.2s)
    if(!(this._dlSink>0) || !L || !L.dh) return _dlOrigDraw.call(this);
    const feet=this.y+L.dh*0.46, wl=feet-L.dh*0.25*this._dlSink, rx=L.dw*0.42;   // ngập 1/4 người
    ctx.save(); ctx.beginPath(); ctx.rect(-9999,-9999,19999+W,9999+wl); ctx.clip();   // chỉ vẽ phần trên mặt nước
    try{ _dlOrigDraw.call(this); } finally{ ctx.restore(); }
    const tm=performance.now()/1000;
    ctx.save();
    if((this._dlSplashT||0)>0){ this._dlSplashT--; const u=1-this._dlSplashT/18; ctx.fillStyle=`rgba(230,248,255,${0.9*(1-u)})`;   // 💦 nước bắn lên lúc lội xuống
      for(let i=0;i<10;i++){ const an=-Math.PI*(0.08+0.84*i/9), d=rx*(0.6+0.9*u); ctx.beginPath(); ctx.arc(this.x+Math.cos(an)*d, wl+Math.sin(an)*d*0.9*(1-u)+u*u*rx*0.6, Math.max(0.8,2.2*(1-u)), 0, Math.PI*2); ctx.fill(); } }
    ctx.restore();   // gợn lan ra
  };
}

// ===================== ARENA =====================
// nền TĨNH (gradient + lưới + vignette) — build 1 lần ở độ phân giải buffer, blit lại mỗi frame → hết tạo+tô full-screen ×SS² liên tục
function _buildArenaBg(){
  _bgCache=document.createElement('canvas');
  _bgCache.width=canvas.width; _bgCache.height=canvas.height;
  const b=_bgCache.getContext('2d');
  b.scale(_ARENA_SS,_ARENA_SS); // vẽ theo toạ độ LOGIC như cũ → giống hệt bản cũ, chỉ khác là cache lại
  // 📄 SÀN GIẤY KẺ Ô — dùng CHUNG cho mọi chế độ (giống hệt nền của Solo 1vs1 có camera).
  // Bỏ gradient xanh + vignette cũ: nền phẳng 1 màu thì mảnh vỡ/VFX nổi rõ hơn hẳn và không bị "ô vuông sàn".
  _paintFloorTop(b);   // 🪨 mặt sân đá tím (chung với Solo)

}
// watermark pre-render 1 lần (ở độ phân giải buffer) → mỗi frame chỉ blit theo alpha, hết shadowBlur=18/frame
const _WM_W=300, _WM_H=110;
function _buildWatermark(){
  _wmCache=document.createElement('canvas');
  _wmCache.width=Math.round(_WM_W*_ARENA_SS); _wmCache.height=Math.round(_WM_H*_ARENA_SS);
  const b=_wmCache.getContext('2d'); b.scale(_ARENA_SS,_ARENA_SS);
  const cx=_WM_W/2, cy=_WM_H/2; b.textAlign='center'; b.textBaseline='middle';
  b.globalAlpha=0.7; b.strokeStyle='rgba(255,255,255,0.45)'; b.lineWidth=1;
  b.beginPath(); b.moveTo(cx-130,cy-1); b.lineTo(cx-22,cy-1); b.stroke();
  b.beginPath(); b.moveTo(cx+22,cy-1);  b.lineTo(cx+130,cy-1); b.stroke();
  const _dia=(bx,by)=>{b.beginPath();b.moveTo(bx,by-3);b.lineTo(bx+3,by);b.lineTo(bx,by+3);b.lineTo(bx-3,by);b.closePath();b.fill();};
  b.fillStyle='rgba(255,255,255,0.5)'; _dia(cx-130,cy-1); _dia(cx+130,cy-1);
  b.globalAlpha=1;
  b.font='bold 21px "Arial","Helvetica",sans-serif';
  const _snow=!!fanCtx;   // 🎄 sàn tuyết sáng → chữ kênh màu xanh than thay vì trắng
  b.strokeStyle=_snow?'rgba(255,255,255,0.6)':'rgba(0,0,0,0.45)'; b.lineWidth=2; b.strokeText('meme-autobattler',cx,cy-1);
  b.fillStyle=_snow?'rgba(40,62,98,0.9)':'rgba(255,255,255,0.9)'; b.fillText('meme-autobattler',cx,cy-1);
  b.globalAlpha=0.5; b.strokeStyle='rgba(255,255,255,0.35)'; b.lineWidth=1;
  b.beginPath(); b.moveTo(cx-112,cy+14); b.lineTo(cx+112,cy+14); b.stroke();
}
function drawArena(){
  if(!_bgCache) _buildArenaBg();
  ctx.drawImage(_bgCache, 0,0,W,H); // 1 lần blit thay cho 3 lần tô gradient/lưới full-screen

  // watermark — pre-render 1 lần (bỏ shadowBlur=18 + vẽ text/gradient MỖI FRAME), chỉ blit theo alpha pulse
  (function(){
    if(!_wmCache) _buildWatermark();
    const pulse=0.30+0.05*Math.sin(Date.now()/2800);
    ctx.save();
    ctx.globalAlpha=pulse;
    ctx.drawImage(_wmCache, W/2-_WM_W/2, H/2-_WM_H/2, _WM_W, _WM_H);
    ctx.restore();
  })();
}

// Pixel-art "CBL" badge logo for @meme-autobattler — drawn bottom-left
function drawPixelLogo(bx, by){
  const px=3; // pixel size
  // 16x10 grid bitmap spelling "CBL" in blocky pixel font, with border
  // 1 = main color, 2 = highlight, 0 = empty
  const grid = [
    [0,1,1,1,0, 0,1,1,1,0, 0,1,1,1,1,0],
    [1,2,2,2,1, 1,2,2,2,1, 1,2,2,2,2,1],
    [1,2,0,0,0, 1,2,0,0,2, 1,1,2,0,0,0],
    [1,2,0,0,0, 1,2,2,2,1, 1,1,2,0,0,0],
    [1,2,0,0,0, 1,2,0,0,2, 1,1,2,0,0,0],
    [1,2,2,2,1, 1,2,2,2,1, 1,1,2,2,2,2],
    [0,1,1,1,0, 0,1,1,1,0, 0,0,1,1,1,1]
  ];
  const rows=grid.length, cols=grid[0].length;
  const totalW=cols*px, totalH=rows*px;
  ctx.save();
  // backing plate
  ctx.globalAlpha=0.85;
  ctx.fillStyle='rgba(0,30,50,0.45)';
  ctx.fillRect(bx-4, by-totalH-4, totalW+8, totalH+8);
  ctx.strokeStyle='rgba(255,255,255,0.25)';
  ctx.lineWidth=1;
  ctx.strokeRect(bx-4, by-totalH-4, totalW+8, totalH+8);

  ctx.globalAlpha=0.9;
  for(let r=0;r<rows;r++){
    for(let c=0;c<cols;c++){
      const v=grid[r][c];
      if(v===0) continue;
      ctx.fillStyle = v===1 ? '#f0c040' : '#fff3c4';
      ctx.fillRect(bx + c*px, by-totalH + r*px, px, px);
    }
  }
  ctx.restore();
}


// ===================== GAME LOOP =====================
function togglePause(){
  if(!animId && !isPaused) return; // game not running
  isPaused = !isPaused;
  const btn = document.getElementById('btnPause');
  const overlay = document.getElementById('pauseOverlay');
  const _loops=[]; // nhạc/loop thường (không phải piano)
  [_flyingCatTheme,_burnLoop,_narutoIntroAudio,_fkGasSfx,_fkAnthemSfx,_egBgm,_saSfx,_dpRainSfx,_wcRainSfx,_dlPourSfx,_duoLzSfx,_hmBoxSfx,_hmCrawlSfx,_hlSfx,_mwTravelSfx,_sxMus,_sxGtr].forEach(a=>{ if(a) _loops.push(a); });
  fighters.forEach(f=>{ [f._azAudio,f._ricardoMusic,f._uiaSpin,f._rrMusic,f._belugaTypeSfx,(f._dddDancing?f._dddMusic:null),f._frMusic,f._ldSawSfx].forEach(a=>{ if(a && a!=='fail') _loops.push(a); }); });   // (Damdam Didi đang nghỉ thì nhạc đang tạm dừng — bấm tiếp tục không được bật lại)   // 🎵 _frMusic: nhạc Friend
  // 🐺 tiếng sói hú Sus Dog — chỉ khi ĐANG phát dở (đã hú xong mà đưa vào đây thì bấm tiếp tục sẽ hú lại từ đầu)
  fighters.forEach(f=>{ const a=f._sdHowlSfx; if(a && !a.ended && !a.paused) _loops.push(a); });
  fighters.forEach(f=>{ if(f._arMusic && !f._arGenie && !f.dead) _loops.push(f._arMusic); });   // 🐱 nhạc lắc lư Arabic Cat (đang xoa đèn thì nhạc vốn đã tắt — bấm tiếp tục không được bật lại) // 💃 _dddMusic: nhạc nhảy loop Damdam Didi Cat — thiếu dòng này nên pause game không tắt được tiếng nhạc của nó
  if(isPaused){
    btn.textContent = '▶';
    btn.classList.add('paused');
    // (bỏ overlay đen — chỉ đóng băng mọi thứ, không tối màn hình)
    _loops.forEach(a=>{ try{ a.pause(); }catch(e){} });
    pauseAllLongSfx(true);    // 🔇 tiếng dài >3s cũng đứng lại theo nút tạm dừng
    fighters.forEach(f=>{ if(f._pianoAudio && f._pianoAudio!=='fail'){ try{ f._pianoAudio.pause(); }catch(e){} } }); // 🔇 piano ngừng đàn khi pause game
    fighters.forEach(f=>{ if(f._mwMusic){ try{ f._mwMusic.pause(); }catch(e){} } }); // 🔇 nhạc quay vòng Maxwell cũng tạm dừng theo pause game (không reset currentTime)
    fighters.forEach(f=>{ if(f._nyanMusic){ try{ f._nyanMusic.pause(); }catch(e){} } }); // 🔇 nhạc nyan_theme cũng tạm dừng theo pause game (không reset currentTime)
    fighters.forEach(f=>{ if(f._coughMusic){ try{ f._coughMusic.pause(); }catch(e){} } });
    fighters.forEach(f=>{ if(f._esgMusic){ try{ f._esgMusic.pause(); }catch(e){} } }); // 🔇 bài sax cũng dừng theo pause // 🔇 nhạc cough_meme cũng tạm dừng theo pause game (không reset currentTime)
    fighters.forEach(f=>{ if(f._loadMusic){ try{ f._loadMusic.pause(); }catch(e){} } }); // 🔇 nhạc loading_sound cũng tạm dừng theo pause game (không reset currentTime)
    fighters.forEach(f=>{ if(f._dnSfx){ try{ f._dnSfx.pause(); }catch(e){} } });   // 📓 nhạc Death Note dừng theo pause
    fighters.forEach(f=>{ if(f._mgSfx){ _stopLoopAudio(f._mgSfx); f._mgSfx=null; } });   // 🔫 tràng minigun tắt hẳn khi pause (bắn tiếp là tự bật lại)
    fighters.forEach(f=>{ if(f._mewMusic){ try{ f._mewMusic.pause(); }catch(e){} } }); // 🔇 nhạc mewing_song cũng tạm dừng theo pause game (không reset currentTime)
    loadingArrows.forEach(ar=>{ if(ar._flyMusic){ try{ ar._flyMusic.pause(); }catch(e){} } }); // 🔇 tiếng rít mũi tên cũng tạm dừng theo pause game
  } else {
    btn.textContent = '⏸';
    btn.classList.remove('paused');
    overlay.classList.remove('visible');
    _loops.forEach(a=>{ try{ a.play().catch(()=>{}); }catch(e){} });
    pauseAllLongSfx(false);   // ▶ bỏ tạm dừng: tiếng dài chạy tiếp đúng chỗ đang dở
    // piano chỉ chơi lại nếu KHÔNG đang dính CC
    fighters.forEach(f=>{ if(f._pianoAudio && f._pianoAudio!=='fail'){ const _cc=f.stun>0||(f._iceSlowTimer||0)>0; if(!_cc){ try{ f._pianoAudio.play().catch(()=>{}); }catch(e){} } } });
    // nhạc Maxwell chỉ phát lại nếu ĐANG Ở pha xoay (spin/reveal) lúc pause game — không tự ý phát lại khi đang dùng đồ/ăn/chờ
    fighters.forEach(f=>{ if(f._mwMusic && (f._mwPhase==='spin'||f._mwPhase==='reveal')){ try{ f._mwMusic.play().catch(()=>{}); }catch(e){} } });
    // nhạc nyan_theme chỉ phát lại nếu ĐANG kéo trail lúc pause game
    fighters.forEach(f=>{ if(f._nyanMusic && f.nyanTracking){ try{ f._nyanMusic.play().catch(()=>{}); }catch(e){} } });
    // nhạc cough_meme chỉ phát lại nếu ĐANG ho lúc pause game
    fighters.forEach(f=>{ if(f._coughMusic && f._coughTimer>0){ try{ f._coughMusic.play().catch(()=>{}); }catch(e){} } });
    // nhạc loading_sound chỉ phát lại nếu ĐANG ở pha loading lúc pause game
    fighters.forEach(f=>{ if(f._loadMusic && f._loadPhase==='loading'){ try{ f._loadMusic.play().catch(()=>{}); }catch(e){} } });
    // nhạc mewing_song chỉ phát lại nếu ĐANG mewing lúc pause game
    fighters.forEach(f=>{ if(f._mewMusic && f._mewPhase==='mewing'){ try{ f._mewMusic.play().catch(()=>{}); }catch(e){} } });
    fighters.forEach(f=>{ if(f._dnSfx && f._dnW){ try{ f._dnSfx.play().catch(()=>{}); }catch(e){} } });   // 📓 đang viết dở → nhạc Death Note chạy tiếp
    // tiếng rít mũi tên chỉ phát lại nếu ĐANG bay (owner ở pha loading) lúc pause game
    loadingArrows.forEach(ar=>{ if(ar._flyMusic && ar.owner && ar.owner._loadPhase==='loading'){ try{ ar._flyMusic.play().catch(()=>{}); }catch(e){} } });
    animId = requestAnimationFrame(_activeLoopFn || loop); // 🕹️ resume đúng vòng lặp đang dừng (VS intro/FIGHT!/battle)
  }
}

// (đã bỏ chế độ x1.3 speed — GAME_SPEED luôn = 1.0)

// dừng + dọn rác AudioNode cho nhạc loop (loop=true nên không tự bắn 'ended' để dọn — phải dọn tay ở đây)
function _stopLoopAudio(el){
  if(!el) return;
  try{ el.pause(); el.currentTime=0; }catch(e){}
  _auRelease(el);   // 🔌 gỡ HẾT nút của tiếng này (nguồn + gain + limiter...)
}
// 💻 cắt tiếng máy tính của Hecker — gọi ở MỌI lối thoát: tính xong, chết giữa chừng, ra khỏi trận
function _heckerStopCalcSfx(f){
  if(f && f._heckerCalcSfx){ _stopLoopAudio(f._heckerCalcSfx); f._heckerCalcSfx=null; }
}
// 🔇 Tắt SẠCH mọi âm thanh + hẹn giờ đang gắn trên MỘT nhân vật. Dùng chung cho 2 lúc:
//   (1) nhân vật CHẾT — chết là tiếng phải im ngay, không ngân tiếp
//   (2) thoát trận ra menu
// Gom về một chỗ để sau này thêm nhân vật có tiếng riêng chỉ phải khai đúng 1 nơi, không sót như trước.
function _stopFighterSfx(f){
  if(!f) return;
  for(const k of ['_ricardoMusic','_uiaSpin','_mwMusic','_nyanMusic','_coughMusic','_loadMusic','_mfLaserSfx',
                  '_mewMusic','_mcCraftMusic','_mvBuzz','_heckerCalcSfx','_elHorn','_elWhisper','_rrMusic','_belugaTypeSfx','_tfChewSfx','_sdHowlSfx',
                  '_fdCrackle','_fdRoar',     // 🔥 hai lớp tiếng lửa của Fine Dog
                  '_uiaRemix',                // 🎵 nhạc remix dạng Hiphop của OIIA Cat
                  '_dddMusic', '_robMusic',                // 💃 nhạc nhảy loop của Damdam Didi Cat
                  '_ldSawSfx',                // 🪚 tiếng cưa máy A Lotta Dame Guy
                  '_arMusic',                 // 🧞 nhạc gọi thần đèn Arabic Cat
                  '_dnSfx',                   // 📓 nhạc Death Note của Maxwell
                  '_mgSfx',                   // 🔫 tràng minigun của Maxwell
                  '_esgMusic']){              // 🎷 bài sax của Epic Sax Guy
    if(f[k]){ _stopLoopAudio(f[k]); f[k]=null; }
  }
  if(f._pianoAudio) _stopPiano(f);                                   // 🎹🎸 Piano / Guitar / Mosquito dùng chung field này
  for(const k of ['_mvGapTimer','_elGapTimer']){                     // huỷ hẹn giờ bật lại nhạc
    if(f[k]){ clearTimeout(f[k]); f[k]=null; }
  }
  f._mvWaiting=false;
}
