

// ===================== VÀO / RA CHẾ ĐỘ =====================
// ===================== 🏅 TIER LIST: kéo avatar meme vào các hàng S/A/B/C/D (lưu bền qua storage) =====================
const TL_TIERS=[['Broken','#d58cff','Broken\nOP\nLore'],['S+','#ff5f5f'],['S-','#ff9f9f'],['A','#ffbf7f'],['B','#ffdf7f'],['C','#ffff7f'],['Fixing','#c9c9c9']];   // Broken = mạnh quá mức (trên S), Fixing = đang sửa (dưới D)
let tierList={};   // tier -> [roster id...] theo đúng thứ tự trong hàng; meme không nằm trong hàng nào = ở kho bên dưới
function _tlLoad(){
  try{ const raw=storeGet('cbs_tierlist'); tierList=raw?JSON.parse(raw):{}; }catch(e){ tierList={}; }
  // 🔁 bản cũ: S tách thành S+/S- → meme ở S cũ chuyển lên S+; tier D đã bỏ → meme ở D về lại kho
  if(tierList.S || tierList.D){ if(tierList.S) tierList['S+']=[...tierList.S,...(tierList['S+']||[])]; delete tierList.S; delete tierList.D; _tlSave(); }
}
function _tlSave(){ try{ storeSet('cbs_tierlist', JSON.stringify(tierList)); }catch(e){} }
function _tlMemes(){ return roster.filter(r=>r && r.charKey && r.charKey!=='trainingdummy' && r.charKey!=='fanchar'); }
function openTierList(){
  if(animId) cancelAnimationFrame(animId);
  animId=null; isPaused=true; stopAllBattleMusic();
  document.querySelectorAll('.screen').forEach(el=>el.classList.remove('active'));
  document.getElementById('tierScreen').classList.add('active');
  _tlLoad(); _tlRender();
}
function closeTierList(){
  document.getElementById('tierScreen').classList.remove('active');
  document.getElementById('mainMenuScreen').classList.add('active');
}
function tlReset(){ if(!confirm('Move every meme back to the pool?')) return; tierList={}; _tlSave(); _tlRender(); }
function _tlItem(r){
  const d=document.createElement('div'); d.className='tl-item'; d.dataset.id=r.id; d.title=r.name||r.charKey;
  if(r.avatarUrl){ const im=document.createElement('img'); im.src=(window.ASSETS?ASSETS.thumb(r.avatarUrl):r.avatarUrl); im.draggable=false; d.appendChild(im); }
  else { const e=document.createElement('span'); e.className='tl-emo'; e.textContent=(CHAR_DEFS[r.charKey]&&CHAR_DEFS[r.charKey].emoji)||'❓'; d.appendChild(e); }
  const nm=document.createElement('div'); nm.className='tl-nm'; nm.textContent=r.name||r.charKey; d.appendChild(nm);
  d.addEventListener('pointerdown',_tlDragStart);
  return d;
}
function _tlRender(){
  const memes=_tlMemes(), byId=new Map(memes.map(r=>[String(r.id),r])), placed=new Set();
  const board=document.getElementById('tlBoard'); board.innerHTML='';
  for(const [t,col,label] of TL_TIERS){   // label: tên hiển thị (khác key lưu trữ để không mất meme đã xếp)
    const row=document.createElement('div'); row.className='tl-row';
    const lb=document.createElement('div'); lb.className='tl-label'+((label||t).length>2?' tl-label-word':''); lb.style.background=col; lb.textContent=label||t; row.appendChild(lb);
    const box=document.createElement('div'); box.className='tl-items tl-drop'; box.dataset.tier=t;
    for(const id of (tierList[t]||[])){ const r=byId.get(String(id)); if(!r || placed.has(String(id))) continue; placed.add(String(id)); box.appendChild(_tlItem(r)); }
    row.appendChild(box); board.appendChild(row);
  }
  const pool=document.getElementById('tlPool'); pool.innerHTML='';
  for(const r of memes) if(!placed.has(String(r.id))) pool.appendChild(_tlItem(r));
}
// 🖱️ kéo thả bằng pointer (chuột + cảm ứng): ô gốc mờ đi làm chỗ giữ, bản sao bay theo tay, thả xuống thì chèn đúng vị trí
let _tlDrag=null;
function _tlDragStart(ev){
  if(ev.button!==undefined && ev.button!==0) return;
  ev.preventDefault();
  const el=ev.currentTarget, rc=el.getBoundingClientRect();
  const fl=el.cloneNode(true); fl.classList.add('tl-float'); fl.style.left=rc.left+'px'; fl.style.top=rc.top+'px'; fl.style.width=rc.width+'px'; fl.style.height=rc.height+'px';
  document.body.appendChild(fl); el.classList.add('tl-ghost');
  _tlDrag={el, fl, dx:ev.clientX-rc.left, dy:ev.clientY-rc.top, over:null, x:ev.clientX, y:ev.clientY};
  _tlDrag.raf=requestAnimationFrame(_tlAutoScroll);
  window.addEventListener('pointermove',_tlDragMove); window.addEventListener('pointerup',_tlDragEnd); window.addEventListener('pointercancel',_tlDragEnd);
}
// 📜 kéo sát mép trên/dưới màn hình → trang tự cuộn (kho meme dài hơn màn hình, kéo từ dưới kho lên hàng S vẫn tới)
function _tlAutoScroll(){
  const D=_tlDrag; if(!D) return;
  const E=70, h=window.innerHeight, v = D.y<E ? -Math.ceil((E-D.y)/4) : D.y>h-E ? Math.ceil((D.y-(h-E))/4) : 0;
  if(v){ const y0=window.scrollY; window.scrollBy(0,v); if(window.scrollY!==y0) _tlDragMove({clientX:D.x, clientY:D.y}); }
  D.raf=requestAnimationFrame(_tlAutoScroll);
}
function _tlDragMove(ev){
  const D=_tlDrag; if(!D) return;
  D.x=ev.clientX; D.y=ev.clientY;
  D.fl.style.left=(ev.clientX-D.dx)+'px'; D.fl.style.top=(ev.clientY-D.dy)+'px';
  const zone=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('.tl-drop')||null;
  if(D.over!==zone){ if(D.over) D.over.classList.remove('tl-over'); if(zone) zone.classList.add('tl-over'); D.over=zone; }
  if(!zone) return;
  // chèn ô gốc ngay trước ô đầu tiên nằm sau con trỏ (theo hàng rồi theo cột)
  let before=null;
  for(const c of zone.children){ if(c===D.el) continue; const r=c.getBoundingClientRect();
    if(ev.clientY<r.top || (ev.clientY<=r.bottom && ev.clientX<r.left+r.width/2)){ before=c; break; } }
  if(before) { if(D.el.nextSibling!==before) zone.insertBefore(D.el,before); }
  else if(zone.lastChild!==D.el) zone.appendChild(D.el);
}
function _tlDragEnd(){
  const D=_tlDrag; if(!D) return; _tlDrag=null; cancelAnimationFrame(D.raf);
  window.removeEventListener('pointermove',_tlDragMove); window.removeEventListener('pointerup',_tlDragEnd); window.removeEventListener('pointercancel',_tlDragEnd);
  D.fl.remove(); D.el.classList.remove('tl-ghost'); if(D.over) D.over.classList.remove('tl-over');
  tierList={};
  document.querySelectorAll('#tlBoard .tl-items').forEach(z=>{ const ids=[...z.children].map(c=>c.dataset.id); if(ids.length) tierList[z.dataset.tier]=ids; });
  _tlSave();
}

function openScene(){
  if(window.PLAY_ONLY) return;   // 🔒 bản online chỉ để chơi (Scene Builder = công cụ chỉnh sửa)
  _openSceneScreen();
}
function _openSceneScreen(){
  if(animId) cancelAnimationFrame(animId);
  animId=null; isPaused=true;
  stopAllBattleMusic();
  document.querySelectorAll('.screen').forEach(el=>el.classList.remove('active'));
  document.getElementById('sceneScreen').classList.add('active');
  sceneCtx={};
  // mượn đúng canvas/pipeline của battleScreen, dựng khung DỌC 9:16 sạch (không tên, không thanh máu, không watermark)
  const aw=document.querySelector('.arena-wrap');
  document.getElementById('scStage').appendChild(aw);
  aw.classList.add('cam-mode');
  const vs=document.getElementById('vsLabel'); if(vs) vs.style.display='none';
  const rb=document.getElementById('tbRosterBar'); if(rb) rb.style.display='none';
  _setArenaSize(ARENA_NORMAL.w, ARENA_NORMAL.h, ARENA_NORMAL.ss, true);
  _scLoadScene();
  _scRenderLib(); _scRenderTimeline(); _scRenderProps(); _scSyncTop();
  const lb=document.getElementById('scLoopBtn'); if(lb) lb.classList.toggle('on',_scLoop);
  _scSyncBgBtn();
  _scWireStage(); _scWireRuler(); _scWireKeys();
  if(_scRaf) cancelAnimationFrame(_scRaf);
  _scRaf=requestAnimationFrame(_scLoopFn);
}
function closeScene(){
  _scStopWhisper(); _scStopLaugh(); _scStopTerror();
  const _wasPlayer=!!_scPlayer;
  if(_scPlayer){ SCENE=_scPlayer.bak; _scLoop=_scPlayer.loop; _scPlayer=null; _cinePanelRemove(); document.getElementById('sceneScreen').classList.remove('player'); }
  else _scSaveScene();
  _scPlaying=false; _scRec=false;
  document.getElementById('sceneScreen').classList.remove('recmode');
  if(_scRaf) cancelAnimationFrame(_scRaf); _scRaf=null;
  sceneCtx=null;
  const aw=document.querySelector('.arena-wrap');
  aw.classList.remove('cam-mode');
  document.querySelector('.battle-frame').appendChild(aw);
  const vs=document.getElementById('vsLabel'); if(vs) vs.style.display='';
  isPaused=false;
  _setArenaSize(ARENA_NORMAL.w, ARENA_NORMAL.h, ARENA_NORMAL.ss);
  document.getElementById('sceneScreen').classList.remove('active');
  document.getElementById('mainMenuScreen').classList.add('active');
  if(_wasPlayer) openCinema('__lore1');   // xem xong → về lại thư mục Meme Lore 1
}
// thả MEME vào khung → thành diễn viên đứng đúng chỗ vừa thả; kéo diễn viên trong khung để dời chỗ
function _scWireStage(){
  const st=document.getElementById('scStage'); if(!st || st._wired) return; st._wired=true;
  st.ondragover=e=>{ e.preventDefault(); st.classList.add('dragover'); };
  st.ondragleave=()=>st.classList.remove('dragover');
  st.ondrop=e=>{
    e.preventDefault(); st.classList.remove('dragover');
    const dt=e.dataTransfer.getData('text/plain')||'';
    const pt=_scPtFromEvent(e); if(!pt) return;
    if(dt.startsWith('prop:')){
      const k=dt.slice(5), P=SC_PROPS[k];
      const a={ id:SCENE.nid++, propKey:k, x:pt.x, y:pt.y,
                size:Math.round(Math.max(P?P.w:120, P?P.h:120)*0.55),
                rot:0, flip:false, flipY:false, outline:'', outlineW:3 };
      SCENE.actors.push(a); _scSelect('actor',a.id);
      return;
    }
    if(dt.startsWith('meme:')){
      const a={ id:SCENE.nid++, rosterIdx:+dt.slice(5), x:pt.x, y:pt.y, size:96, rot:0, flip:false, flipY:false, outline:'', outlineW:3 };
      SCENE.actors.push(a); _scSelect('actor',a.id);
      return;
    }
    // 🎯 Thả khối cảnh/VFX THẲNG VÀO KHUNG: tự đặt clip tại ĐÚNG mốc thời gian đang đứng, tự tìm lớp còn trống,
    // và nếu khối đó có toạ độ thì lấy luôn CHỖ VỪA THẢ làm vị trí — khỏi phải thả xuống timeline rồi chỉnh tay.
    let type=null, over={};
    if(dt.startsWith('blk:')) type=dt.slice(4);
    else if(dt.startsWith('vfx:')){ type='vfx'; over.name=dt.slice(4); }
    if(!type || !SC_BLOCKS[type]) return;
    const B=SC_BLOCKS[type];
    if(B.params.some(q=>q.k==='x')) over.x=Math.round(pt.x);
    if(B.params.some(q=>q.k==='y')) over.y=Math.round(pt.y);
    scAddClip(type, _scFreeLane(_scT, B.len), _scT, over);
  };
  st.onmousedown=_scStageDown;
  st.onmousemove=_scStageMove;
}
// đổi toạ độ chuột → % SÀN (canvas là khung 9:16, sàn nằm giữa nên phải trừ lề _worldOX/_worldOY)
function _scPtFromEvent(e){
  const cv=canvas, r=cv.getBoundingClientRect();
  if(!r.width||!r.height) return null;
  const vx=(e.clientX-r.left)/r.width*(_viewW||W);
  const vy=(e.clientY-r.top)/r.height*(_viewH||H);
  return { x:(vx-(_worldOX||0))/W*100, y:(vy-(_worldOY||0))/H*100 };
}
// ⌨️ Delete / Backspace = xoá thứ đang chọn. Chặn khi con trỏ đang ở trong ô nhập của bảng thuộc tính,
// nếu không thì đang sửa số lại thành xoá mất cả khối.
let _scKeysWired=false;
function _scWireKeys(){
  if(_scKeysWired) return; _scKeysWired=true;
  document.addEventListener('keydown', e=>{
    if(!sceneCtx) return;
    const t=e.target, tag=t&&t.tagName;
    if(tag==='INPUT'||tag==='SELECT'||tag==='TEXTAREA'||(t&&t.isContentEditable)) return;
    const B=e.shiftKey?10:1;
    if(e.key==='Delete'||e.key==='Backspace'){ if(_scSel){ e.preventDefault(); scDelSelected(); } }
    else if(e.key===' '){ e.preventDefault(); scTogglePlay(); }        // Space = chạy/dừng
    else if(e.key==='Escape'){ _scSel=null; _scRenderTimeline(); _scRenderProps(); }
    else if((e.ctrlKey||e.metaKey) && (e.key==='d'||e.key==='D')){ e.preventDefault(); _scDuplicate(); }
    else if(e.key==='ArrowLeft'){ e.preventDefault(); _scNudge(-B,0); }
    else if(e.key==='ArrowRight'){ e.preventDefault(); _scNudge(B,0); }
    else if(e.key==='ArrowUp'){ e.preventDefault(); _scNudge(0,-B); }
    else if(e.key==='ArrowDown'){ e.preventDefault(); _scNudge(0,B); }
  });
}
function _scWireRuler(){
  const R=document.getElementById('scRuler'); if(!R || R._wired) return; R._wired=true;
  const seek=e=>{ const b=R.getBoundingClientRect();
    _scT=Math.max(0,Math.min(SCENE.dur-1, Math.round((e.clientX-b.left+R.parentElement.scrollLeft)/SC_PPS)));
    for(const c of SCENE.clips){ c._E=null; c._last=-9; } _scMovePlayhead(); };
  R.onmousedown=e=>{ seek(e);
    const mv=ev=>seek(ev), up=()=>{ document.removeEventListener('mousemove',mv); document.removeEventListener('mouseup',up); };
    document.addEventListener('mousemove',mv); document.addEventListener('mouseup',up); };
}
// ---------- lưu / nạp (dùng chung kho IndexedDB với roster & kho VFX) ----------
function _scSaveScene(){
  try{ storeSet('cbs_scene', JSON.stringify({ dur:SCENE.dur, lanes:SCENE.lanes, nid:SCENE.nid, bg:SCENE.bg||'arena',
    actors:SCENE.actors, clips:SCENE.clips.map(c=>({id:c.id,type:c.type,lane:c.lane,t0:c.t0,len:c.len,p:c.p})) })); }catch(e){}
}
function _scLoadScene(){
  try{
    const raw=storeGet('cbs_scene'); if(!raw) return;
    const o=JSON.parse(raw); if(!o||!o.clips) return;
    // o.blackBg là định dạng cũ (chỉ có bật/tắt đen) — vẫn đọc được cảnh đã lưu từ trước
    SCENE={ dur:o.dur||600, lanes:o.lanes||5, nid:o.nid||1, actors:o.actors||[], clips:o.clips||[],
            bg:o.bg || (o.blackBg?'black':'arena') };
  }catch(e){}
}
