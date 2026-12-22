
// ===================== NỀN VŨ TRỤ (sao nhấp nháy + nebula + sao chổi) =====================
(function setupSpace(){
  const sc=document.getElementById('spaceCanvas'); if(!sc) return; const x=sc.getContext('2d');
  let stars=[], comets=[], cometCD=120+Math.random()*240;
  const STAR_COLS=['#ffffff','#dfeaff','#fff4d8','#ffe0e8','#d8f0ff'];
  function initStars(){
    stars=[]; const n=Math.min(520, Math.floor(sc.width*sc.height/5200));
    for(let i=0;i<n;i++) stars.push({x:Math.random()*sc.width,y:Math.random()*sc.height,r:Math.random()*1.5+0.3,ph:Math.random()*Math.PI*2,sp:0.5+Math.random()*2.2,col:STAR_COLS[(Math.random()*STAR_COLS.length)|0]});
  }
  let _bgGrad=null,_bgGW=0,_bgGH=0,_spaceLast=0;
  function resize(){ sc.width=window.innerWidth; sc.height=window.innerHeight; initStars(); _bgGrad=null; }
  resize(); window.addEventListener('resize',resize);
  function frame(){
    if(getComputedStyle(sc).display==='none') return; // đã bỏ nền galaxy → dừng vẽ, khỏi tốn CPU
    requestAnimationFrame(frame);
    const t=Date.now();
    if(t-_spaceLast < 32) return; // throttle nền ~30fps (nền trang trí, không cần 60) → đỡ tốn FPS cho game
    _spaceLast=t;
    const W2=sc.width,H2=sc.height;
    // nền vũ trụ sâu (gradient TĨNH → cache, chỉ tạo lại khi đổi kích thước)
    if(!_bgGrad || _bgGW!==W2 || _bgGH!==H2){
      _bgGrad=x.createRadialGradient(W2*0.5,H2*0.42,0, W2*0.5,H2*0.42, Math.max(W2,H2)*0.85);
      _bgGrad.addColorStop(0,'#1b1442'); _bgGrad.addColorStop(0.55,'#100b2a'); _bgGrad.addColorStop(1,'#050310');
      _bgGW=W2; _bgGH=H2;
    }
    x.fillStyle=_bgGrad; x.fillRect(0,0,W2,H2);
    // nebula trôi
    x.save(); x.globalCompositeOperation='lighter';
    const neb=[['rgba(124,52,168,',0.16],['rgba(40,110,180,',0.15],['rgba(190,60,130,',0.11]];
    for(let i=0;i<neb.length;i++){
      const a=t/13000+i*2.1;
      const nx=W2*(0.3+0.4*Math.sin(a*0.7+i)), ny=H2*(0.3+0.4*Math.cos(a*0.5+i*1.3)), nr=Math.max(W2,H2)*(0.4+0.1*Math.sin(a+i));
      const ng=x.createRadialGradient(nx,ny,0,nx,ny,nr);
      ng.addColorStop(0,neb[i][0]+neb[i][1]+')'); ng.addColorStop(1,neb[i][0]+'0)');
      x.fillStyle=ng; x.fillRect(0,0,W2,H2);
    }
    x.restore();
    // sao nhấp nháy (random)
    for(const s of stars){
      const tw=0.25+0.75*Math.pow(Math.abs(Math.sin(t/620*s.sp+s.ph)),2);
      x.globalAlpha=tw; x.fillStyle=s.col;
      const _r=s.r*(0.6+0.5*tw);
      x.beginPath(); x.arc(s.x,s.y,_r,0,Math.PI*2); x.fill();
      if(s.r>1.1 && tw>0.85){ // sao to lóe sáng có quầng
        x.globalAlpha=tw*0.3; x.beginPath(); x.arc(s.x,s.y,_r*2.6,0,Math.PI*2); x.fill();
      }
    }
    x.globalAlpha=1;
    // sao chổi thỉnh thoảng
    cometCD--;
    if(cometCD<=0 && comets.length<2){
      cometCD=300+Math.random()*420;
      const fromLeft=Math.random()<0.5;
      comets.push({ x: fromLeft?-40:W2+40, y:Math.random()*H2*0.5, vx:(fromLeft?1:-1)*(7+Math.random()*4), vy:2+Math.random()*2.5, life:0 });
    }
    for(let i=comets.length-1;i>=0;i--){
      const c=comets[i]; c.x+=c.vx; c.y+=c.vy; c.life++;
      if(c.x<-80||c.x>W2+80||c.y>H2+80){ comets.splice(i,1); continue; }
      const _ang=Math.atan2(c.vy,c.vx), _tl=70;
      const tx=c.x-Math.cos(_ang)*_tl, ty=c.y-Math.sin(_ang)*_tl;
      const lg=x.createLinearGradient(c.x,c.y,tx,ty);
      lg.addColorStop(0,'rgba(255,255,255,0.95)'); lg.addColorStop(1,'rgba(150,200,255,0)');
      x.strokeStyle=lg; x.lineWidth=2.5; x.lineCap='round';
      x.beginPath(); x.moveTo(c.x,c.y); x.lineTo(tx,ty); x.stroke();
      x.fillStyle='#fff'; x.beginPath(); x.arc(c.x,c.y,2.2,0,Math.PI*2); x.fill();
    }
  }
  frame();
})();

document.getElementById('modalAvatarWrap').addEventListener('click', ()=>{
  document.getElementById('modalFileInput').click();
});
document.getElementById('modalFileInput').addEventListener('change', (e)=>{
  const file = e.target.files[0]; if(!file) return;
  const reader = new FileReader();
  reader.onload = (ev)=>{
    const raw = ev.target.result;
    _autoKeyBackgroundDataUrl(raw, (keyed)=>{
      modalAvatarUrl = keyed || raw; modalAvatarTouched=true;
      const wrap = document.getElementById('modalAvatarWrap');
      wrap.querySelector('#modalAvatarEmoji').style.display='none';
      let img = wrap.querySelector('img');
      if(!img){ img=document.createElement('img'); img.style.cssText='width:100%;height:100%;object-fit:cover;border-radius:10px;'; wrap.insertBefore(img, wrap.querySelector('.upload-hint')); }
      img.src = modalAvatarUrl;
    });
  };
  reader.readAsDataURL(file);
});

function resetRoster(){
  if(!confirm('Reset to default roster? All custom characters will be lost.')) return;
  storeDel('cbs_roster');
  picks=[null,null];
  roster=[];
  loadRoster();
  renderRoster();
  document.getElementById('btnFight').classList.remove('ready');
  [0,1].forEach(s=>{
    document.getElementById('pickBar'+s).classList.remove('has-pick');
    document.getElementById('pickName'+s).textContent='— not selected —';
    document.getElementById('pickType'+s).textContent='';
    document.getElementById('pickAvatar'+s).innerHTML='<span id="pickEmoji'+s+'">❓</span>';
  });
}

function saveNewChar(){
  if(window.PLAY_ONLY) return;   // 🔒 bản online chỉ để chơi
  const name = document.getElementById('modalName').value.trim();
  if(!name){ alert('Please enter a name!'); return; }
  const charKey = document.getElementById('modalType').value;
  const ALL_SLOT_FIELDS = ['attackAvatarUrl','skill1AvatarUrl','skill2AvatarUrl','skill3AvatarUrl','skill4AvatarUrl','skill5AvatarUrl','rageAvatarUrl','rageAttackAvatarUrl','mouthAvatarUrl','vfxUrl','vfxUrl2'];
  if(editingIdx !== null){
    roster[editingIdx].name = name;
    roster[editingIdx].charKey = charKey;
    roster[editingIdx].idleAnim = selectedAnimKey;
    roster[editingIdx].facing = selectedFacing;
    if(modalAvatarTouched) roster[editingIdx].avatarUrl = modalAvatarUrl;
    ALL_SLOT_FIELDS.forEach(f=>{ if(modalSlotsTouched[f]){ roster[editingIdx][f] = modalSlots[f] || null; roster[editingIdx][f+'Grid'] = modalSlotGrids[f] || null; } });
    roster[editingIdx].vfxGrid = modalVfxGrid || null;
    [0,1].forEach(s=>{ if(picks[s]===editingIdx) updatePickBar(s); });
  } else {
    const id = 'c'+Date.now();
    const char = { id, name, charKey, avatarUrl: modalAvatarUrl, idleAnim: selectedAnimKey, facing: selectedFacing };
    ALL_SLOT_FIELDS.forEach(f=>{ char[f] = modalSlots[f] || null; char[f+'Grid'] = modalSlotGrids[f] || null; });
    char.vfxGrid = modalVfxGrid || null;
    roster.push(char);
  }
  saveRoster(); closeModal(); renderRoster();
}

// ===================== SCREEN NAV =====================
function goToModeSelect(){
  document.getElementById('mainMenuScreen').classList.remove('active');
  document.getElementById('selectScreen').classList.add('active');
}
function goToMainMenu(){
  document.getElementById('selectScreen').classList.remove('active');
  document.getElementById('mainMenuScreen').classList.add('active');
}
function toggleSettingsPanel(){
  document.getElementById('mmSettingsPanel').classList.toggle('open');
}

// ===================== 🏆 LEADERBOARD: thắng/thua/hoà theo từng nhân vật trong roster (lưu bền qua storage) =====================
let charStats = {}; // roster id -> {wins,losses,draws}
function loadCharStats(){
  try{ const raw=storeGet('cbs_char_stats'); charStats = raw ? JSON.parse(raw) : {}; }catch(e){ charStats={}; }
}
function saveCharStats(){ try{ storeSet('cbs_char_stats', JSON.stringify(charStats)); }catch(e){} }
function _csGet(id){ if(!charStats[id]) charStats[id]={wins:0,losses:0,draws:0}; return charStats[id]; }

// (đã gỡ màn Leaderboard khỏi game theo yêu cầu 2026-10-10 — chỉ còn giữ dữ liệu thắng/thua charStats)
// ===================== 📝 UPDATE NOTE: nhật ký thay đổi hàng tuần, gắn với 1 nhân vật (avatar+tên tự kèm theo) =====================
let updateNotes = []; // {id, charId, text, date}
let unSelectedId = null;
let unEditingId = null; // id của note đang sửa dở (null = đang ở chế độ thêm mới)
function loadUpdateNotes(){
  try{ const raw=storeGet('cbs_update_notes'); updateNotes = raw ? JSON.parse(raw) : []; }catch(e){ updateNotes=[]; }
}
function saveUpdateNotes(){ try{ storeSet('cbs_update_notes', JSON.stringify(updateNotes)); }catch(e){} }

function goToBattle(){
  if(picks[0]===null||picks[1]===null) return;
  document.getElementById('selectScreen').classList.remove('active');
  document.getElementById('battleScreen').classList.add('active');
  document.getElementById('vsLabel').style.display='';
  updateVsLabel();
  showVsWaitScreen(); // 🎬 màn chờ "PRESS TO START", bấm ▶ Start mới vào trận
}
function goToSelect(){
  // ⭐ Fan Battle mượn chung #battleScreen với 1vs1 → nút Back phải trả về MENU CHÍNH và dọn cờ fanCtx,
  // chứ về màn chọn nhân vật 1vs1 thì picks đang có 4 slot sẽ lệch hẳn.
  if(fanCtx){ closeFan(); return; }
  if(bossCtx){ closeBoss(); return; }
  stopAllBattleMusic();
  if(animId) cancelAnimationFrame(animId);
  animId=null;
  isPaused=false;
  document.getElementById('btnPause').textContent='⏸';
  document.getElementById('btnPause').classList.remove('paused');
  document.getElementById('pauseOverlay').classList.remove('visible');
  document.getElementById('battleScreen').classList.remove('active');
  // thoát giữa chừng 1 trận tournament/team battle → về lại main menu (nơi mở); trận thường thì về màn chọn nhân vật
  if(rtBattleCtx || tbBattleCtx){ document.getElementById('mainMenuScreen').classList.add('active'); }
  else { document.getElementById('selectScreen').classList.add('active'); }
  rtBattleCtx=null;
  tbBattleCtx=null;
  _rtHideSidePanels();
  { const _tb=document.getElementById('tbRosterBar'); if(_tb) _tb.style.display='none'; }
  _syncBattleStartBtn();
}
// nút ▶ START (restart nhanh) chỉ dành cho trận thường — ẩn đi khi đang ở trong 1 trận tournament/team battle,
// vì restart giữa chừng sẽ phá vỡ trạng thái bracket/gauntlet đang chạy dở
function _syncBattleStartBtn(){
  const b=document.querySelector('.btn-battle-start-corner');
  if(b) b.style.display = (rtBattleCtx || tbBattleCtx) ? 'none' : '';
}
