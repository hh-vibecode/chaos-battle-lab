// ===================== 🎬 MEME CINEMA — RẠP PHIM (xem lại mọi cảnh đã dựng, kể cả bản online) =====================
// Mỗi phim bấm vào là phát TRỌN từ đầu tới cuối, ẩn hết công cụ chỉnh sửa. Bảng điều khiển ở khoảng trống bên cạnh khung phim:
// ⏯ phát/tạm dừng · ⏪/⏩ tua 5s · thanh thời gian kéo được · ↻ xem lại · ✕ đóng.
const CINEMA_EN={   // tên/mô tả tiếng Anh cho các cảnh mẫu của Scene Builder (game text = English)
  title:['Opening Title','Flash, the hero zooms in, the title drops'],
  garypossess:['Gary Gets Possessed','A hell gate opens, a demon turns to smoke and possesses Gary — Evil Gary is born'],
  larryrise:['The Demon Rises','The pentagram swallows the fallen, a demon rises, spreads its wings and flies off'],
  ritual:['Summoning Ritual','A demonic star is drawn, purple lightning, a giant eye wakes up'],
  duel:['The Duel','Two fighters clash in a white flash — one shatters. K.O.'],
  chillhell:['Chill Guy Goes to Hell','A 33-second trip: black hole, fire gate, the soul bridge… and a party at the end'],
  void:['Swallowed by the Void','Sucked into a black hole, spun around and shattered'],
};
let _scPlayer=null;   // đang ở chế độ XEM PHIM: {bak:cảnh đang dựng, loop}
function openCinema(){
  _cineGalleryClose();
  // 🧹 21/11 anh: Rạp phim CHỈ còn Final Part 1 cho nhẹ. Phim cũ (Meme Lore 1, Meme Lore 2 Ep 0–4 + Prologue, Anime Lab) đã gỡ khỏi app;
  //    code để học nằm ở docs/mau-phim/ (cách làm: skill dung-phim / edit-video / hoat-hoa-vfx…), bản đầy đủ còn trong lịch sử git.
  const items=[   // Final Part 1: cả tập + từng cảnh + trận phụ fin1f1–f3 + trailer
      {id:'ck:fin1full', ic:'🎞️', name:'Full episode · Final Part 1', desc:'The whole episode in one go: Friend returns, the Meowkatsuki on the rooftop, the guardians land, and Chill Guy meets Gojo, four fights joined end to end, Gojo vs Pain, and the betrayal that ends it. (16:9)', dur:359.3},
      {id:'ck:fin1', ic:'🎬', name:'Story · Friend returns', desc:'A peaceful city, an ice cream, a shadow over the sky. Friend has returned, and the Meowkatsuki appear on a rooftop. (16:9)', dur:66.4},
      {id:'ck:fin1c5', ic:'♾️', name:'Bridge · The guardians land', desc:'An infinity sign seals the planet, Bread Cat spins and pillars of light fall across the city: the guardians of the meme multiverse have arrived. (16:9)', dur:21.6},
      {id:'ck:fin1c6', ic:'😎', name:'Story · Chill Guy', desc:'In the burning ruined city Chill Guy pulls Banana Cat from a falling building, dodges a car and a barrage thrown by Pain, takes half a building to the face and snaps like Gon, until Gojo steps in between. (16:9)', dur:27.64},
      {id:'ck:fin1f2', ic:'🦇', name:'Fight · Bat Cat vs Pop Cat + Huh Cat', desc:'On a suspension bridge, Pop Cat opens up like a minigun while Bat Cat rolls from car to car along a cover route he mapped in advance; a giant HUH corners him, his batarangs blow it up and leave a ring of bombs. (16:9)', dur:36},
      {id:'ck:fin1f3', ic:'🗡️', name:'Fight · Ninja Cat vs Berserk Cat', desc:'A sword duel down a ruined avenue: Kusanagi against the Dragonslayer, Kamui, a Mangekyou genjutsu, and an illusion that shatters like glass. Every blow is blocked, dodged or lands. (16:9)', dur:48.1},
      {id:'ck:fin1f1', ic:'⛓️', name:'Fight · Chud vs Buff Doge', desc:'Ambushed in a night park the moment they land: red-hot chains and a freezing lick. Buff Doge breaks out and the chains-versus-fists brawl moves into the ruins, until Armament Haki snaps the chains. (16:9)', dur:47.4},
      {id:'ck:fin1c4', ic:'⚔️', name:'Fight · Gojo Cat vs Pain Cat', desc:'Close combat, Shinra Tensei, Domain Expansion: Infinite Void and Hollow Purple. (16:9)', dur:54.1},
      {id:'ck:fin1c7', ic:'🌌', name:'Ending · The betrayal', desc:'Pain is left gasping while Gojo gathers three purple orbs above his head, until a red lightsaber runs him through from behind. as his top half falls away Catvader is standing right behind him. Catvader senses Buff Doge coming and raises a Force shield, but the Haki punch shatters it and sends him flying next to Pain; Ninja Cat summons the demon legion, Friend tears through the clouds and hangs over the battlefield, and Chill Guy, alone, erupts in a black and red rage. To be continued. (16:9)', dur:59.3}];
  _mediaGallery('👁️ FINAL · PART 1', items, openCinema);
}
// 🧪 VFX LAB (anh 30/11): mỗi mục 1 VIDEO quay sẵn (như rạp phim, không vẽ trực tiếp, không vào trận). 2 PHẦN (anh 30/11):
//   ① LAB_TEST = cảnh đang THỬ — anh duyệt xong thì XOÁ khỏi đây (chuyển sang kho hoặc bỏ)
//   ② LAB_KHO  = KHO VFX CUTSCENE đã duyệt — tiêu bản dùng lâu dài cho cả phim lẫn game (KHO_VFX + docs/notes/kho-vfx.md)
//   Quay: tools/x/lab-video.js <id> (Windows + Mac) → tự đẩy lên GitHub Releases + ghi video/films.json. Mục mới = 1 dòng ở đây + kịch bản trong lab-video.js.
const LAB_TEST=[
  {id:'ck:lab-tran-larry-bx', ic:'🥊', name:'Boxing Cat vs Evil Larry · 1000 charge', desc:'A real match: they meet twice naturally, then only a few wall bounces are nudged and Boxing Cat dodges a few extra times instead of punching early, until the 1000 charge and the DEATH PUNCH. (9:16)', dur:27}];
const LAB_KHO=[
  {id:'ck:lab-bxdeath', ic:'🥊', name:'Punch impact · Boxing Cat DEATH PUNCH', desc:'Template: anime impact scene (crosshair, black frame, posterized 4-tone frame with lightning). The puncher is drawn in, the target slot takes ANY opponent at runtime. Then shockwave, silence, the arena shatters. (9:16)', dur:7}];
function openVfxLab(){ _cineGalleryClose(); _mediaGallery('🧪 VFX LAB', [
  {header:'🧪 Test scenes', note:'New effects waiting for review. Approved ones move to the library.'}, ...(LAB_TEST.length?LAB_TEST:[{empty:'Nothing waiting for review right now.'}]),
  {header:'📦 VFX cutscene library', note:'Approved templates, reused in the game and in films with any meme.'}, ...LAB_KHO], openVfxLab); }
// lưới thẻ video dùng chung (Meme Cinema + VFX Lab) — bấm thẻ = phát video xuất sẵn, xem xong / đóng → về lại đúng danh sách đó
function _mediaGallery(title, items, reopen){
  const ov=document.createElement('div'); ov.id='cinemaGallery';
  ov.style.cssText='position:fixed;inset:0;z-index:9000;background:radial-gradient(ellipse at top,#2a1b3d,#0b0712 70%);overflow:auto;padding:28px 16px 40px;font-family:system-ui,Arial,sans-serif;color:#fff;';
  ov.innerHTML=`<div style="max-width:980px;margin:0 auto"><div style="display:flex;align-items:center;gap:12px;margin-bottom:18px">
    <button onclick="_cineGalleryClose()" style="font-size:20px;background:rgba(255,255,255,0.1);color:#fff;border:1px solid rgba(255,255,255,0.25);border-radius:10px;padding:6px 14px;cursor:pointer">◀</button>
    <div style="font-size:28px;font-weight:900;letter-spacing:1px"></div></div>
    <div id="cinemaGrid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px"></div></div>`;
  ov.querySelector('div[style*="font-size:28px"]').textContent=title;
  document.body.appendChild(ov);
  const grid=ov.querySelector('#cinemaGrid');
  for(const it of items){
    if(it.header){ const h=document.createElement('div'); h.style.cssText='grid-column:1/-1;margin-top:10px;border-bottom:1px solid rgba(255,255,255,0.15);padding-bottom:6px'; h.innerHTML='<div style="font-size:20px;font-weight:800"></div><div style="font-size:13px;opacity:.65;margin-top:2px"></div>'; h.children[0].textContent=it.header; h.children[1].textContent=it.note||''; grid.appendChild(h); continue; }   // tiêu đề 1 phần (VFX Lab có 2 phần)
    if(it.empty){ const e=document.createElement('div'); e.style.cssText='grid-column:1/-1;font-size:13px;opacity:.55;padding:6px 2px'; e.textContent=it.empty; grid.appendChild(e); continue; }
    const c=document.createElement('button');
    c.style.cssText='text-align:left;background:linear-gradient(160deg,rgba(255,255,255,0.10),rgba(255,255,255,0.03));border:1px solid rgba(255,255,255,0.18);border-radius:16px;padding:16px;color:#fff;cursor:pointer;display:flex;flex-direction:column;gap:8px;min-height:150px;transition:transform .12s,border-color .12s';
    c.onmouseenter=()=>{ c.style.transform='translateY(-3px)'; c.style.borderColor='#ffcc80'; }; c.onmouseleave=()=>{ c.style.transform=''; c.style.borderColor='rgba(255,255,255,0.18)'; };
    c.innerHTML=`<div style="font-size:38px">${it.ic}</div><div style="font-size:18px;font-weight:800">${it.name}</div><div style="font-size:13px;opacity:.75;line-height:1.35;flex:1">${it.desc}</div><div style="font-size:12px;opacity:.6">▶ ${it.dur}s</div>`;
    c.onclick=()=>{ _cineGalleryClose(); playCineKit(it.id.slice(3),{onEnd:()=>reopen(), title:it.name}); };   /* 16/11 anh: xem xong / đóng phim → về lại danh sách, không về menu */
    grid.appendChild(c); }
}
function _cineGalleryClose(){ const g=document.getElementById('cinemaGallery'); if(g) g.remove(); }
function playScenePreset(id){
  const P=SC_PRESETS.find(x=>x.id===id); if(!P) return;
  _openSceneScreen();
  _scPlayer={bak:SCENE, loop:_scLoop};
  let n=1; const N=()=>n++; const built=P.build(N);
  SCENE={ dur:P.dur, lanes:P.lanes, nid:n, actors:built.actors, clips:built.clips, bg:P.bg };
  _scSel=null; _scLoop=false; _scSyncBgBtn();
  const ss=document.getElementById('sceneScreen'); ss.classList.add('recmode','player');
  const seek=sec=>{ _scStopWhisper(); _scStopLaugh(); _scStopTerror(); _scT=Math.max(0,Math.min(SCENE.dur-1,Math.round(sec*SC_FPS))); for(const c of SCENE.clips){ c._E=null; c._last=-9; } };
  _cinePanelMake(ss,{ title:(CINEMA_EN[id]||[P.name])[0], dur:()=>SCENE.dur/SC_FPS, t:()=>_scT/SC_FPS, playing:()=>_scPlaying,
    toggle:()=>{ if(!_scPlaying && _scT>=SCENE.dur-1) seek(0); _scPlaying=!_scPlaying; }, seek,
    replay:()=>{ seek(0); _scPlaying=true; }, close:()=>closeScene() });
  seek(0); _scPlaying=true;
}
// 🎛️ bảng điều khiển phim dùng chung (Rạp phim + phim Memes Assemble)
let _cinePanelCur=null;
function _cinePanelRemove(){ if(_cinePanelCur){ _cinePanelCur.el.remove(); _cinePanelCur=null; } }
function _cinePanelMake(host,api){
  _cinePanelRemove();
  const el=document.createElement('div'); el.className='cine-panel';
  el.innerHTML=`<div class="cp-title"></div>
    <input class="cp-range" type="range" min="0" max="1000" value="0">
    <div class="cp-time">0.0s / 0.0s</div>
    <div class="cp-btns"><button data-a="back">⏪ 5s</button><button data-a="play" class="cp-main">⏸</button><button data-a="fwd">5s ⏩</button></div>
    <div class="cp-btns"><button data-a="replay">↻ Replay</button><button data-a="close">✕ Close</button></div>`;
  el.querySelector('.cp-title').textContent=api.title||'';
  host.appendChild(el);
  const rg=el.querySelector('.cp-range'), tm=el.querySelector('.cp-time'), pb=el.querySelector('[data-a=play]');
  let drag=false;
  rg.addEventListener('input',()=>{ drag=true; api.seek(rg.value/1000*api.dur()); });
  rg.addEventListener('change',()=>{ drag=false; });
  el.querySelector('[data-a=back]').onclick=()=>api.seek(Math.max(0,api.t()-5));
  el.querySelector('[data-a=fwd]').onclick=()=>api.seek(Math.min(api.dur()-0.05,api.t()+5));
  pb.onclick=()=>api.toggle();
  el.querySelector('[data-a=replay]').onclick=()=>api.replay();
  el.querySelector('[data-a=close]').onclick=()=>api.close();
  // 📐 khung đen DƯỚI phim đủ chỗ (phim ngang trên màn cao) → bảng xuống nằm ngang trong khoảng đen đó, không che phim (anh dặn 13/11)
  let _lk='';
  const layout=()=>{ const cv=host.querySelector('canvas,video'); if(!cv) return; const cw=cv.videoWidth||cv.width, chh=cv.videoHeight||cv.height; if(!cw||!chh) return;   // phim = <video> đã xuất sẵn (23/11) hoặc canvas
    const r=cv.getBoundingClientRect(), key=[innerWidth,innerHeight,r.left,r.top,r.width,r.height,cw,chh].join(); if(key===_lk) return; _lk=key;
    const k=Math.min(r.width/cw, r.height/chh), ch=chh*k;   // ảnh thật trong canvas / video (object-fit:contain)
    const oy=getComputedStyle(cv).objectPosition.split(' ')[1]==='0%'?0:(r.height-ch)/2, bot=r.top+oy+ch, free=innerHeight-bot;
    if(free>=58){ el.classList.add('dock-b'); el.style.width=Math.min(1100, cw*k-20, innerWidth-20)+'px'; el.style.top=(bot+Math.max(4,(free-el.offsetHeight)/2))+'px'; }
    else { el.classList.remove('dock-b'); el.style.top=''; el.style.width=''; } };
  addEventListener('resize',()=>{ _lk=''; });
  const P={ el, update(){ layout(); const d=api.dur(), t=Math.min(api.t(),d); if(!drag) rg.value=Math.round(t/d*1000); { const pp=(drag?rg.value/10:t/d*100).toFixed(2), bb=(Math.max(t,api.buffered?api.buffered():d)/d*100).toFixed(2); rg.style.background=`linear-gradient(to right,#ffb74d 0 ${pp}%,rgba(255,255,255,0.5) ${pp}% ${bb}%,rgba(255,255,255,0.14) ${bb}% 100%)`; }   /* thanh NẠP kiểu YouTube (16/11): cam = đã xem · xám đậm = đã dựng · xám nhạt = chưa */ tm.textContent=t.toFixed(1)+'s / '+d.toFixed(1)+'s'; pb.textContent=api.playing()?'⏸':'▶'; } };
  _cinePanelCur=P; P.update(); return P;
}
window._cinePanelMake=_cinePanelMake; window._cinePanelRemove=_cinePanelRemove;
// 🎞️ (23/11 anh: xem "Story · Chill Guy" tới giây ~7 là TREO CẢ MÁY — lỗi nguy hiểm nhất) APP CHỈ PHÁT VIDEO ĐÃ XUẤT SẴN, KHÔNG VẼ PHIM TRỰC TIẾP NỮA.
//   Đo (tools/x/film-bench.html): cảnh Chill Guy từ giây 7 tốn 0.2–4 GIÂY / khung (cần < 0.033) → trình duyệt vừa vẽ vừa nén liên tục, chiếm hết CPU / GPU / RAM.
//   Anh chốt: "phim đều phải được xử lý từ trước, ở app chỉ là bản video". Video xuất bằng tools/x/film-video.js, nằm trên GitHub Releases "films"
//   (tools/x/film-release.js — không vào lịch sử git, bản cũ xoá hẳn) · video/films.json (trong repo) giữ link → bộ nạp game không tải trước; chỉ tải khi bấm xem.
//   Tập đầy đủ fin1full = phát NỐI các phần (không xuất riêng cho đỡ nặng repo). Phim chưa có video → báo, KHÔNG lùi về vẽ trực tiếp.
const FILM_PLAYLIST={ fin1full:['fin1','fin1c5','fin1c6','fin1f2','fin1f3','fin1f1','fin1c4','fin1c7'] };   // khớp PARTS trong js/film-fin1full.js (fin1 = fin1c1–c3)
let _filmIdx=null;
function _filmIndex(){ return _filmIdx||(_filmIdx=fetch('video/films.json',{cache:'no-store'}).then(r=>r.ok?r.json():{}).catch(()=>({}))).then(ix=>{ if(!Object.keys(ix).length) _filmIdx=null; return ix; }); }
function playFilmVideo(id,opts){ opts=opts||{};
  const ov=document.createElement('div'); ov.style.cssText='position:fixed;inset:0;z-index:99999;background:#000;display:flex;align-items:center;justify-content:center;';
  document.body.appendChild(ov); try{ stopAllBattleMusic(); }catch(e){}
  let closed=false, raf=0, endT=0; const vids=[];
  const close=()=>{ if(closed) return; closed=true; cancelAnimationFrame(raf); for(const v of vids){ try{ v.pause(); v.removeAttribute('src'); v.load(); }catch(e){} } _cinePanelRemove(); ov.remove(); if(opts.onEnd) try{ opts.onEnd(); }catch(e){} };
  const msg=t=>{ ov.innerHTML=''; const b=document.createElement('div'); b.style.cssText='color:#fff;font:600 18px Montserrat,system-ui,sans-serif;text-align:center;line-height:1.6;padding:20px';
    b.innerHTML=t+'<br><button style="margin-top:14px;font:600 15px Montserrat,system-ui,sans-serif;padding:8px 20px;border-radius:10px;border:1px solid rgba(255,255,255,0.3);background:rgba(255,255,255,0.1);color:#fff;cursor:pointer">✕ Close</button>';
    b.querySelector('button').onclick=close; ov.appendChild(b); };
  msg('Loading…');
  return _filmIndex().then(IX=>{ if(closed) return false;
    const parts=(FILM_PLAYLIST[id]||[id]).map(k=>IX[k]);
    if(!parts.length||parts.some(p=>!p)){ msg('This film is not ready as a video yet.'); return false; }
    ov.innerHTML='';
    const offs=[]; let D=0; for(const p of parts){ offs.push(D); D+=p.dur; }
    const css=`height:100vh;max-width:100vw;aspect-ratio:${parts[0].w}/${parts[0].hgt};object-fit:contain;object-position:center top;background:#000;`;
    for(let k=0;k<2;k++){ const v=document.createElement('video'); v.playsInline=true; v.preload='auto'; v.style.cssText=css; v.dataset.k='-1'; vids.push(v); }
    let cur=vids[0], i=0, wantPlay=true;
    const other=()=>vids[0]===cur?vids[1]:vids[0];
    const show=()=>{ for(const v of vids){ if(v===cur){ if(!v.parentNode) ov.insertBefore(v,ov.firstChild); } else if(v.parentNode) v.remove(); } };
    const setSrc=(v,j)=>{ if(+v.dataset.k!==j){ const p=parts[j]; v.src=/^https?:/.test(p.file)?p.file:p.file+'?h='+p.h; v.dataset.k=String(j); } };   // link GitHub Releases đã mang mã băm trong tên file
    const preloadNext=()=>{ if(i+1<parts.length) setSrc(other(),i+1); };
    const go=(j,t)=>{ if(+cur.dataset.k!==j){ if(+other().dataset.k===j){ cur.pause(); cur=other(); } else setSrc(cur,j); } i=j; show();
      try{ cur.currentTime=Math.max(0,t); }catch(e){} if(wantPlay) cur.play().catch(()=>{ wantPlay=false; }); else cur.pause(); preloadNext(); };
    for(const v of vids){
      v.addEventListener('ended',()=>{ if(v!==cur) return; if(i+1<parts.length) go(i+1,0); });   // hết phần → nối phần sau (đã tải sẵn ở thẻ thứ 2)
      v.addEventListener('error',()=>{ if(v===cur&&!closed) msg('Could not load the video. Check the connection and try again.'); }); }
    const T=()=>Math.min(D,offs[i]+(cur.currentTime||0));
    const seek=s=>{ s=Math.max(0,Math.min(D-0.05,s)); let j=0; for(let k=0;k<offs.length;k++) if(s>=offs[k]) j=k; go(j,s-offs[j]); };
    const panel=_cinePanelMake(ov,{ title:opts.title||'', dur:()=>D, t:T, playing:()=>!cur.paused&&!cur.ended,
      toggle:()=>{ if(cur.ended&&i===parts.length-1){ wantPlay=true; seek(0); return; } wantPlay=cur.paused; if(wantPlay) cur.play().catch(()=>{ wantPlay=false; }); else cur.pause(); },
      seek, buffered:()=>{ const b=cur.buffered, ct=cur.currentTime; for(let k=0;k<b.length;k++) if(ct>=b.start(k)-0.3&&ct<=b.end(k)+0.3) return offs[i]+b.end(k); return T(); },
      replay:()=>{ wantPlay=true; seek(0); }, close });
    const loop=()=>{ if(closed) return; raf=requestAnimationFrame(loop); panel.update();
      if(opts.onEnd&&i===parts.length-1&&cur.ended){ if(!endT) endT=performance.now(); if(performance.now()-endT>1000) close(); } else endT=0; };   // xem hết → về danh sách phim (anh dặn 16/11)
    go(0,0); loop(); return true; });
}
// 🎬 phim dựng bằng CINE-KIT (js/cine-kit.js + js/film-<id>.js) — trong app CHỈ còn dùng cho công cụ xuất (opts.offline: tools/x/film-video.js, render-cine.js, sfx-audit.js).
//   Xem phim trong app → playFilmVideo (video xuất sẵn). opts.live = vẽ trực tiếp, chỉ để dò lỗi khi dựng phim (KHÔNG dùng cho người xem).
function playCineKit(id,opts){
  if(!(opts&&(opts.offline||opts.live))) return playFilmVideo(id,opts);
  const v=window.GAME_VERSION?'?v='+GAME_VERSION.build:'';
  const load=src=>new Promise(r=>{ const s=document.createElement('script'); s.src=src+v; s.onload=r; s.onerror=r; document.body.appendChild(s); });
  return Promise.all([window.CineKit?0:load('js/cine-kit.js'), window.CineKitFx?0:load('js/vfx-manga.js'), window.VfxGL?0:load('js/vfx-gl.js'), window.PIXI_FILTERS_GLSL?0:load('js/vendor/pixi-filters/glsl.js'), window.Proton?0:load('js/vendor/proton/proton.min.js')]).then(()=>CineKit.cam?0:load('js/cine-cam.js')).then(()=>CineKit.films[id]?0:load('js/film-'+id+'.js'))   // cine-cam = CineKit.cam (góc máy + hiệu ứng làm sẵn): sau cine-kit, trước phim
    .then(()=>new Promise(r=>{ let n=0; (function w(){ if(CineKit.films[id] || n++>100) return r(); setTimeout(w,50); })(); }))   // cảnh của 1 tập (vd fin1c2): tệp cảnh tải tiếp file tập → chờ phim đăng ký xong
    .then(()=>{ const f=CineKit.films[id]; if(f) f.play(opts); return !!f; });
}
function stopAllBattleMusic(keepFr){
  if(!keepFr && _gfMusSfx){ try{ _gfMusSfx.pause(); }catch(e){} _gfMusSfx=null; } if(!keepFr && _gfBoomSfx){ try{ _gfBoomSfx.pause(); }catch(e){} _gfBoomSfx=null; }   // 🩸 nhạc BIG SHOT (Giant Friend form 3): hết trận vẫn phát tiếp qua cutscene nổ, ra menu / trận mới mới tắt
  if(_gkThemeSfx){ try{ _gkThemeSfx.pause(); }catch(e){} _gkThemeSfx=null; }   // 😼 nhạc Gigachad: tắt khi trận dừng hẳn
  const _bxKeep=!!(keepFr && _bxEndMus && !_bxEndMus.paused && !_bxEndMus.ended);   // 🥊🎵 hết trận bằng DEATH PUNCH: You Say Run phát tiếp tới khi bài tự tắt
  if(!_bxKeep && _bxEndMus){ try{ _bxEndMus.pause(); _longSfx.delete(_bxEndMus); }catch(e){} _bxEndMus=null; }
  for(const f of fighters){ if(f._bxChg) _bxChgStop(f); if(_bxKeep && f._bxMus===_bxEndMus) continue; if(f._bxMus){ try{ f._bxMus.pause(); _longSfx.delete(f._bxMus); }catch(e){} f._bxMus=null; } }   // 🥊🎵 nhạc đấm gió Boxing Cat
  setTimeout(()=>_auSweep(true), 120);   // 🧹 hết trận / ra menu: gỡ nút của mọi tiếng đã dừng (sau khi các lệnh tắt bên dưới chạy xong)
  // 🎵 nhạc theme Friend: CHỈ tắt khi thoát ra menu / vào trận mới. Lệnh tắt do HẾT TRẬN truyền keepFr=true để giữ lại.
  if(!keepFr && _frSongSfx){ _stopLoopAudio(_frSongSfx); for(const f of fighters) if(f._frMusic===_frSongSfx) f._frMusic=null; _frSongSfx=null; }
  if(_sxMus){ try{ _sxMus.pause(); _sxMus.currentTime=0; }catch(e){} _sxMus=null; } if(_sxGtr){ try{ _sxGtr.pause(); }catch(e){} _sxGtr=null; }   // 💀 Megalovania sax + guitar
  if(!keepFr && _bcInterSfx){ try{ _bcInterSfx.pause(); _bcInterSfx.currentTime=0; }catch(e){} _bcInterSfx=null; }   // 🌌 nhạc màn trắng Bread Cat: ra menu là tắt
  if(_frThunderSfx){ try{ _frThunderSfx.pause(); _frThunderSfx.currentTime=0; }catch(e){} _frThunderSfx=null; }   // ⚡ sét cảnh chân thân Friend
  _fanStopRoulette(); _fanStopSlot(); _susStopSpinSfx();                                                 // 🎰 tiếng vòng quay (Commenter + vòng bỏ phiếu Sus Cat)
  if(_ccMeow){ try{ _ccMeow.pause(); _ccMeow.currentTime=0; }catch(e){} _ccMeow=null; }   // 😿 tiếng mèo buồn Crying Cat
  if(_wcMeow){ try{ _wcMeow.pause(); _wcMeow.currentTime=0; }catch(e){} _wcMeow=null; }   // 🤤 tiếng mèo buồn Wet Cat lúc thắng/thua
  if(_narutoIntroAudio){ _stopLoopAudio(_narutoIntroAudio); _narutoIntroAudio=null; }
  // flying cat theme
  if(_flyingCatTheme){ _stopLoopAudio(_flyingCatTheme); _flyingCatTheme=null; }
  if(_bxKeep) _longSfx.delete(_bxEndMus); stopAllLongSfx(); if(_bxKeep) _longSfx.add(_bxEndMus);   // 🔇 mọi tiếng dài >3s đang kêu dở (kể cả loại phát 1 lần) — xem _trackLongSfx
  if(_burnLoop){ _stopLoopAudio(_burnLoop); _burnLoop=null; }
  if(_soulLoop){ _stopLoopAudio(_soulLoop); _soulLoop=null; }   // 👻 tiếng hút hồn
  if(_fkGasSfx){ _stopLoopAudio(_fkGasSfx); _fkGasSfx=null; }   // 💨 tiếng xì gas van khí độc Adolf Catler
  if(_fkAnthemSfx){ try{ _fkAnthemSfx.pause(); }catch(e){} _fkAnthemSfx=null; _fkSalute=0; }   // 🫡 quốc ca lúc mở van
  if(_slDomainMusic){ _stopLoopAudio(_slDomainMusic); _slDomainMusic=null; }   // ☭ nhạc domain Stalin Cat
  if(_scGasMusic){ _stopLoopAudio(_scGasMusic); _scGasMusic=null; }           // 🛵 nhạc Gas Gas Gas của Scooter Cat
  _scStopMotor();                                                                // 🛵 tiếng máy xe Scooter Cat
  _hlSfxStop();                                                                  // 👼 tiếng laze Holy Cat
  _mwTravelStop();                                                               // 🟣 tiếng cầu tím Hollow Purple
  if(_egBgm){ _stopLoopAudio(_egBgm); _egBgm=null; }
  if(_saSfx){ _stopLoopAudio(_saSfx); _saSfx=null; }   // 😼 nhạc cao ngạo Arbiter
  if(_dpRainSfx){ _stopLoopAudio(_dpRainSfx); _dpRainSfx=null; }   // 🌧️ tiếng mưa Depressed Cat
  if(_wcRainSfx){ _stopLoopAudio(_wcRainSfx); _wcRainSfx=null; }   // 🌧️ tiếng mưa Wet Cat
  if(_dlPourSfx){ _stopLoopAudio(_dlPourSfx); _dlPourSfx=null; }   // 🌊 tiếng dãi chảy thành dòng Drooling Cat
  if(_duoLzSfx){ _stopLoopAudio(_duoLzSfx); _duoLzSfx=null; }   // 🔴 tiếng laser mắt Duolingo
  if(_hmBoxSfx){ _stopLoopAudio(_hmBoxSfx); _hmBoxSfx=null; } if(_hmCrawlSfx){ _stopLoopAudio(_hmCrawlSfx); _hmCrawlSfx=null; }   // 🐹 hộp nhạc + tiếng bò tay bóng tối                            // 🪦 nhạc nền Evil Gary
  if(_dawaeRunSfx){ _stopLoopAudio(_dawaeRunSfx); _dawaeRunSfx=null; }         // 🚪 tiếng chạy loop của đàn Da Wae
  if(_dawaeRunSfx2){ _stopLoopAudio(_dawaeRunSfx2); _dawaeRunSfx2=null; }      // 🚪 tiếng chạy loop thứ 2 (bước chân) của đàn Da Wae
  _kfStopAll();   // 🥋 tiếng clip Bruce Lee Cat
  _azStopAll();   // 🎧 nhạc beatbox Azel (cả bản lạc ngoài fighters)
  // ricardo music (stored on fighter objects)
  for(const f of fighters) _stopFighterSfx(f);
  // tiếng rít mũi tên Loading Cat (lưu trên chính object mũi tên, không phải fighter)
  for(const ar of loadingArrows){
    if(ar._flyMusic){ _stopLoopAudio(ar._flyMusic); ar._flyMusic=null; }
  }
  // tiếng đĩa bay Alien Cat (lưu trên chính object UFO trong alienUfos, không phải fighter) — trận kết thúc/reset giữa
  // chừng lúc đĩa bay còn đang hoạt động thì phải dừng theo, không thì nó cứ loop mãi sang tận trận sau
  for(const u of alienUfos){
    if(u.sound){ _stopLoopAudio(u.sound); u.sound=null; }
  }
  // 🪓 tiếng rìu bay của The Unknown Guy (lưu trên chính object vật bay trong wgFallItems)
  for(const it of wgFallItems) _wgStopItemSfx(it);
  // 🌪️ tiếng lốc xoáy (lưu trên chính object lốc) — hết trận giữa lúc lốc còn xoay thì phải cắt luôn
  if(typeof wgTornado!=='undefined' && wgTornado && wgTornado.sfx){ _stopLoopAudio(wgTornado.sfx); wgTornado.sfx=null; }
}

// nút "▶ START" góc màn hình dùng CHUNG cho mọi chế độ — chỉ cần định tuyến đúng hàm theo đúng chế độ đang active
// (3-Way Battle giờ cũng dùng lại đúng nút này thay vì lao thẳng vào trận, xem ffa3Start()/ffa3ActuallyStart())
function _battleStartCornerClick(){ _decPlayed=true;
  if(ffa3Ctx) ffa3ActuallyStart();
  else if(duoCtx && duoCtx.raid) raidActuallyStart();   // 👁️ Friend Raid
  else if(duoCtx) duoActuallyStart();
  else if(bossCtx) startGame('instant');
  else startGame('instant');
}
function startGame(skipVsIntro){
  if(animId) cancelAnimationFrame(animId);
  isPaused=false;
  document.getElementById('btnPause').textContent='⏸';
  document.getElementById('btnPause').classList.remove('paused');
  document.getElementById('pauseOverlay').classList.remove('visible');
  stopAllBattleMusic();
  _gameTickAccum=0;
  bhFarEat=0; bxQuake=[]; bxDeath=null; _bjReset(); bxSmash=null; bxIsle=null; gcTitleBrk=null; gcEdgeBrk=[]; _gcEdgeSeg={}; _gcEdgeGaps=[]; jtFx=[]; jtStop=null; ucFx=[]; gcmFx=[]; _cdvReset(); _hssReset(); _cbcReset(); _lzReset(); _sjReset(); _slxReset(); _bkgReset(); _wdReset(); fpFx=[]; fpMarked=[]; mtPieces=[]; mtFx=[]; mtBoardA=0; fdMarks.length=0; _gcEdgeBroken=null; pdPeels=[]; pdFx=[]; pdTexts=[]; njSmoke=[]; robFx=[]; cyFx=[]; mxScars=[]; mxXcFx=[]; ivV=null; nlDots=[]; nlHist=[]; nlRew=null; _nlRewAcc=0; nlCrt=null; nlOsd=null; nlOff=null; nlBlack=false; nlFx=[]; nlHushUntil=-1; _nlClearOv(); mwlFx=[]; mwlSong=null; stvFx=[]; shcFx=[]; shcArmy=null; stvShots=[]; stvHoles=[]; stvPools=[]; stvBeacons=[]; smnFx=[]; smnCasts=[]; cxGhosts=[]; cxFx=[]; cxHuh=null; btcCats=[]; btcFx=[]; bbSum=[]; bbFx=[]; _wzReset(); _cbReset(); if(typeof _cgdReset==='function') _cgdReset(); _gtReset(); _jyReset(); kfFx=[]; kfGhosts=[]; _btcStopAll(); gkPits=[]; gkSlabs=[]; gkFx=[]; sxBlasters=[]; sxFx=[]; sxTp=null; sxAsh=[]; sxShat=null; _sxBand=null; acFx=[]; ccKibs=[]; ccFx=[]; ccSpawnT=0; ccLastXY=null; snDream=null; snPops=[]; njKamui=[]; flBreaks=[]; mmFly=[]; mmWall=[]; mmFx=[]; gdQi=[]; gdBooms=[]; feWaves=[]; feClaws=[]; _feHellReset(); lbBalls=[]; lbFx=[]; bcToasts=[]; bcFx=[]; bcDark=0; bcPx=null; bcBangT=null; bcStarT=null; idMito=[]; fighters=[]; projectiles=[]; bombs=[]; floatTexts=[]; particles=[]; deathShards=[]; dcShards=[]; dcRageFx=[]; bxFx=[]; rcFx=[]; smFx=[]; egHitFx=[]; cvFx=[]; holyLasers=[]; holyFires=[]; hwParts=[]; ldBlood=[]; ldSplats=[]; ldMist=[]; rbBits=[]; ldSprayP=[]; arStoneBits=[]; arPoofs=[]; arDust=[]; sdFx=[]; sdBanner=null; mwPurple=null; mwHole=null; frRem=null; dpRainK=0; dpRipples=[]; dpWx={cloud:0, rain:0, storm:0, nextBolt:0, bolt:null, nextFlash:0, flash:null}; psCine=null; psAfter=null; psWipe=null; psShards=[]; psDust=[]; psCrater=null; mwBits=[]; mwShards=[]; mwKitkat=[]; scEcho=[]; hmShadows=[]; hmEyes=[]; _hmEyeCD=150; hmWisps=[]; _hmWispCD=120; saWin=null; saShatter=null; hmWin=null; saBolts=[]; smCine=null; smPre=null; _smPin=null; egAwaken=null; _smWater=null; if(typeof _mixGain!=='undefined' && _mixGain){ try{ _mixGain.gain.cancelScheduledValues(0); _mixGain.gain.value=1; }catch(e){} } scPuffs=[]; scEmbers=[]; sdActors=[]; sdProjs=[]; sdZzz=[]; _dlReset(); _wcRainReset(); _azReset(); _vbReset(); _rfReset(); _duoReset(); popRingFx=[]; batRangs=[]; clapFx=[]; evilSouls=[]; egWisps=[]; snowBursts=[]; _cdgQuake=0; cnPans=[]; cnCooks=[]; cnTexts=[]; saxSquirtles=[]; saxWaves=[]; esgNotes=[]; fkPuffs=[]; fkHoi=[]; fkWisps=[]; fkSkulls=[]; _fkDmgT=0; _fkSecT=0; _fkGasA=0; frSeq=null; frEgg=null; cdgDust=[]; scFires=[]; impactStars=[]; airCracks=[]; mlemSplashFx=[]; fireBursts=[]; emoDmgFx=[]; germanSoldiers=[]; battleFreezeTimer=0; blackHoles=[]; bananaPeels=[]; coughGerms=[]; coughBlobs=[]; droolPuddles=[]; _drlTrailCache=null; _drlBubbles=[]; alienUfos=[]; maxwellTnts=[]; dogeKnights=[]; mewingStatues=[]; scaredGhosts=[]; dawaeSwarm=[]; capybaraKnives=[]; cryCats=[]; dogeClones=[]; mspClones=[]; fanFx=[]; wgChickens=[]; wgFallItems=[]; wgDragon=null; wgTornado=null; _idFlashes=[]; mvPulses=[]; _elTrailCache=null; slapPortals=[]; uiaClones=[]; rrRollTexts=[]; fdSmoke=[]; _elRitT=0; _elEye=null; _elSoul=null; _elEyePend=null; _elSeize=null; kingLasers=[]; kingHealRings=[]; kingSummonFx=[]; dddComboFx=[]; musicNoteFx=[]; bongoRings=[]; stalinBlasts=[]; stalinCharges=[]; apples=[]; flowers=[]; flowerShatters=[]; flCos=null; fcBloom=null; flowerZoom=0; flowerSpotlight=0; flowerSeqT=0; flowerSeqFC=null; loadingArrows=[]; susSummons=[]; susExplosions=[]; susFx=[]; susDark=null; dogeFx=[]; susVoteT=0; susVotePhase=null; susVoteCat=null; susVoteTarget=null; swordSlashes=[]; holyBeams=[]; knifeBoomerangs=[]; heckerBolts=[]; yukiFish=[]; commanderSoldiers=[]; cmFx=[]; cmBul=[]; _cmKbL.clear(); batSwarm=[]; vfxAnims=[]; speedLines=[]; arenaShock=0; confetti=[]; koWinner=null; depressedOverlays=[]; rainbowTrails=[]; cars=[]; lightningBolts=[]; tick=0;
  _matchStats=Array.from({length:8},()=>({dmg:0,hits:0,healed:0,attempted:0}));
  screenShake={x:0,y:0,dur:0,str:0}; afterImages=[]; slowMoTimer=0; hitStopFrames=0; hitStopCD=0; koZoom=0; _camReset(); _hitRings=[];
  loop._koTimer=null; loop._resInit=false; loop._resT=null; loop._resClick=false; loop._rtDone=false; loop._statsT=0; loop._lbPrompted=false; loop._ctaText=null; loop._mechShown=false; loop._fanDone=false; loop._wcMeowDone=false;
  updateVsLabel();
  // 🕒 vào trận là hiện INFO ngay (CTA ẩn) — chu kỳ info 8s / CTA 2.5s do loop() lo, xem chỗ _MI_ON
  { const _mi=document.getElementById('mechInfoWrap'), _cta=document.getElementById('bottomCtaMsg');
    updateMechInfo();
    if(_mi) _mi.style.display=INFO_OFF?'none':'flex'; if(_cta) _cta.style.display='none'; }
  loop._mechShown=true;
  loadAvatars(()=>{
    if(bossCtx){
      // 👹 BOSS RAID: Evil Gary khổng lồ đứng GIỮA sân, 16 meme dàn vòng elip quanh nó (cùng team 0)
      const _N=picks.length-1;
      for(let i=0;i<_N;i++){ const a=-Math.PI/2+i/_N*Math.PI*2; fighters.push(new Fighter(i,0,W/2+Math.cos(a)*W*0.4,H/2+Math.sin(a)*H*0.38)); }
      const _b=new Fighter(_N,1,W/2,H/2); _b.size*=BOSS_SIZE_MUL; _b.maxHp=BOSS_HP; _b.hp=BOSS_HP; _b._isBoss=true; fighters.push(_b);
    } else if(fanCtx){
      // ⭐ 1 ĐẤU 3: người hâm mộ (slot 0, team 0) đứng một mình bên trái; 3 con còn lại (team 1) xếp dọc bên phải.
      // 🤝 THU PHỤC: bốc ngẫu nhiên mấy con trong 3 đứa kia cho ĐỔI SANG team 0, chúng đứng luôn về phía fan.
      const _rec=Math.min((fanBuff&&fanBuff.recruit)||0, FAN_RECRUIT_MAX);
      // dùng đúng danh sách đã chốt lúc quay bánh thu phục (ô nào tô xanh là con đó), chỉ bốc lại nếu thiếu
      const _theo=(fanBuff&&fanBuff.recruitIdx&&fanBuff.recruitIdx.length)
        ? fanBuff.recruitIdx.slice(0,_rec)
        : Array.from({length:_fanFoeN},(_,k)=>k+1).sort(()=>Math.random()-0.5).slice(0,_rec);
      const _fan=new Fighter(0,0,W*0.16,H/2);
      // ⭐ gắn skill riêng của người bình luận + cho nó tự khởi tạo biến trạng thái
      _fan._fanSkillKey=_fanPickKey;
      { const _S=FAN_SKILLS[_fanPickKey];
        if(_S){
          if(_S.hp){ _fan.maxHp=_S.hp; _fan.hp=_S.hp; }
          if(_S.size) _fan.size=_S.size*_memeScaleFan();
          if(_S.speed) _fan.topSpeed=_S.speed*MOVE_MULT;
          if(_S.init) _S.init(_fan);
        } }
      if(fanBuff){
        if(fanBuff.hpAdd>0){ _fan.maxHp+=fanBuff.hpAdd; }
        _fan.hp=_fan.maxHp;
        _fan._fanLives=Math.max(1, fanBuff.lives||1);   // 💚 số mạng quay được
        _fan._fanInvLeft=fanBuff.invTicks||0;           // 🛡️ quỹ bất tử quay được (300 tick = 5s), dùng 1 lần
        if(fanBuff.spdMul>1) _fan.topSpeed*=fanBuff.spdMul;   // buff tốc: nhân thẳng vào trần tốc di chuyển
      }
      fighters.push(_fan);
      for(let i=1;i<=_fanFoeN;i++){
        const _ally=_theo.includes(i);
        fighters.push(new Fighter(i, _ally?0:1,
          _ally ? W*0.16 : W*0.84,
          _ally ? H*(0.30+0.22*_theo.indexOf(i)) : H*(0.22+0.28*(i-1))));
      }
    } else {
      fighters.push(new Fighter(0,0,W*0.18,H/2));
      fighters.push(new Fighter(1,1,W*0.82,H/2));
    }
    // 🎬 giờ mới đủ 2 fighter nên _camActive() mới trả true → dựng lại canvas theo KHUNG DỌC của cam-mode.
    // Lúc gọi _setArenaSize ở đầu file chưa có fighter nào, luôn ra khung thường.
    if(_camActive()){ _setArenaSize(W,H,_ARENA_SS); _camReset(); }
    if(skipVsIntro==='instant') loop();
    else if(skipVsIntro) _countdown321(()=>loop());
    else playVsIntro(()=>loop());
  });
}

// 🔢 Lớp mờ đen + đếm ngược 3-2-1 (dùng cho tournament — thay cho màn VS "who would win" cho gọn/nhanh)
function _countdown321(cb){
  const DUR=30; // 0.5s mỗi số
  let n=3, t=0;
  function tick(){
    _activeLoopFn=tick;
    if(isPaused) return;
    t++;
    _clearArena();
    ctx.fillStyle='rgba(0,0,0,0.6)'; ctx.fillRect(0,0,W,H);
    const p=t/DUR;
    const scale=0.6+Math.min(1,p*2.2)*0.4;
    const alpha=p<0.15?p/0.15:(p>0.8?Math.max(0,(1-p)/0.2):1);
    ctx.save();
    ctx.globalAlpha=alpha;
    ctx.translate(W/2,H/2);
    ctx.scale(scale,scale);
    ctx.font='bold 90px "Press Start 2P",monospace';
    ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.strokeStyle='#000'; ctx.lineWidth=8;
    ctx.shadowColor='#f0c040'; ctx.shadowBlur=30;
    ctx.strokeText(n,0,0);
    ctx.fillStyle='#f0c040';
    ctx.fillText(n,0,0);
    ctx.shadowBlur=0;
    ctx.restore();
    if(t>=DUR){
      t=0; n--;
      if(n<=0){ _wipeTransitionDown(cb); return; }
      playSound('intro_drum');
    }
    animId=requestAnimationFrame(tick);
  }
  playSound('intro_drum');
  animId=requestAnimationFrame(tick);
}

// 🎬 màn đen trượt xuống che dần rồi biến mất — chuyển cảnh mượt giữa đếm ngược và lúc vào trận thật
function _wipeTransitionDown(cb){
  const DUR=16;
  let t=0;
  function tick(){
    _activeLoopFn=tick;
    if(isPaused) return;
    t++;
    const p=Math.min(1,t/DUR);
    const easeP = p<0.5 ? 2*p*p : 1-Math.pow(-2*p+2,2)/2;
    _clearArena();
    ctx.fillStyle='#000';
    ctx.fillRect(0, H*easeP, W, H*(1-easeP));
    if(p>=1){ animId=null; cb(); return; }
    animId=requestAnimationFrame(tick);
  }
  animId=requestAnimationFrame(tick);
}

// 🎬 Màn CHỜ (chỉ Solo 1v1) = sàn đấu trống + chữ "PRESS TO START", đợi bấm ▶ Start.
// Vẽ NGAY LẬP TỨC (đồng bộ, không qua loadAvatars async) để không bao giờ còn sót lại
// khung hình cũ của trận trước trên canvas khi quay lại màn này (tránh lỗi "màn chờ cũ" thỉnh thoảng bị dính).
function showVsWaitScreen(){
  if(animId) cancelAnimationFrame(animId);
  animId=null;
  stopAllBattleMusic();
  fighters=[];
  { const _mi=document.getElementById('mechInfoWrap'); if(_mi) _mi.style.display='none'; }
  // 🎥 Solo 1vs1: màn chờ dùng LUÔN sàn mới của cam-mode (nền phẳng + viền đen + tiêu đề/tên kênh), KHÔNG dùng
  // drawArena() nữa. Trước đây vẽ sàn gradient cũ (nhỏ hơn khung dọc của cam) lên canvas → lộ 1 ô vuông xanh đậm
  // lệch chỗ, lại còn để lòi khung hình trận trước ở phần canvas không được vẽ đè ⇒ lỗi "thoát ra vô lại trận mới".
  let _solo=false;
  try { _solo=_camModeSolo(); } catch(_e) { _solo=false; }
  if(_solo){
    _decTurn();
    _setArenaSize(ARENA_NORMAL.w, ARENA_NORMAL.h, ARENA_NORMAL.ss, true); // true = ép khung dọc dù chưa có fighter
    _camReset();
    { const _aw=document.querySelector('.arena-wrap'); if(_aw) _aw.classList.add('cam-mode');
      const _bs=document.getElementById('battleScreen'); if(_bs) _bs.classList.add('cam-mode'); }
    // nền phủ TOÀN khung nhìn (toạ độ màn hình) — xoá sạch mọi thứ còn sót của trận trước
    ctx.save(); ctx.setTransform(_ARENA_SS,0,0,_ARENA_SS,0,0);
    _skyDraw(_viewW||W,_viewH||H); _skyLeanDim(_viewW||W,_viewH||H); if(_hmDarkOn()) _hmSmokeDraw(_viewW||W,_viewH||H);
    ctx.restore();
    ctx.save();
    ctx.translate((_viewW||W)/2,(_viewH||H)/2);
    ctx.scale(_camZ,_camZ);
    ctx.translate(-_camX,-_camY);
    _floorDraw();
    // (KHÔNG tô lại ruột sàn: nền khung nhìn ở trên đã là ĐÚNG màu này rồi — tô lần 2 là thừa ~0.5 triệu pixel/frame)
    _camDrawArenaEdge();
    _camDrawWorldUI();
  } else {
    // 3-Way / 2vs2: gỡ hẳn class cam-mode (nếu vừa từ Solo sang) rồi vẽ sàn bình thường của chế độ đó
    { const _aw=document.querySelector('.arena-wrap'); if(_aw) _aw.classList.remove('cam-mode');
      const _bs=document.getElementById('battleScreen'); if(_bs) _bs.classList.remove('cam-mode'); }
    drawArena();
  }
  ctx.save();
  ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.font='900 30px "Montserrat",Arial,sans-serif';
  ctx.lineJoin='round';
  ctx.strokeStyle='#000'; ctx.lineWidth=6;
  ctx.strokeText('PRESS TO START', W/2, H/2);
  ctx.fillStyle='#ffffff';
  ctx.fillText('PRESS TO START', W/2, H/2);
  ctx.restore();
  if(_solo) ctx.restore(); // đóng transform camera
}
