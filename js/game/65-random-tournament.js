
// tách dòng canvas text theo maxWidth (dùng font hiện tại của ctx)
function _wrapCanvasText(text, maxWidth){
  const words=String(text||'').split(' ');
  const lines=[]; let cur='';
  for(const w of words){
    const test=cur?cur+' '+w:w;
    if(ctx.measureText(test).width>maxWidth && cur){ lines.push(cur); cur=w; }
    else cur=test;
  }
  if(cur) lines.push(cur);
  return lines;
}
// CD trung bình: gom hết mọi "CD Xs" / "mỗi Xs" tìm được trong mô tả skill rồi lấy trung bình — không có thì '—'
function _calcAvgCD(skillText){
  const s=String(skillText||'');
  const nums=[...s.matchAll(/CD\s*(\d+(?:\.\d+)?)\s*s/gi), ...s.matchAll(/mỗi\s*(\d+(?:\.\d+)?)\s*s\b/gi)].map(m=>parseFloat(m[1]));
  if(!nums.length) return '—';
  const avg=nums.reduce((a,b)=>a+b,0)/nums.length;
  return (Math.round(avg*10)/10)+'s';
}
function _hexToRgba(hex,a){
  const h=hex.replace('#','');
  const r=parseInt(h.substring(0,2),16), g=parseInt(h.substring(2,4),16), b=parseInt(h.substring(4,6),16);
  return `rgba(${r},${g},${b},${a})`;
}
// ô đen pixel dùng chung: fill đen + viền trắng dày + viền màu accent mảnh bên trong (không bo tròn — chất pixel)
function _pixelBox(x,y,w,h,accent){
  ctx.fillStyle='rgba(8,10,18,0.93)';
  ctx.fillRect(x,y,w,h);
  ctx.strokeStyle='#fff'; ctx.lineWidth=3; ctx.strokeRect(x+1.5,y+1.5,w-3,h-3);
  ctx.strokeStyle=accent; ctx.lineWidth=2; ctx.strokeRect(x+6,y+6,w-12,h-12);
}

// ===================== 🎲 RANDOM TOURNAMENT (8 nhân vật random, tự chơi tới chung kết) =====================
let rtState = null;      // { players[8], matches:{0:[4],1:[2],2:[1]}, order[], ptr }
let rtBattleCtx = null;  // { round, matchIdx } — chỉ tồn tại khi trận đang đấu thuộc chế độ này

function rtNewState(players, size){
  size = size || players.length || 8;
  const totalRounds = Math.round(Math.log2(size));
  const matches = { 0: [] };
  for(let i=0;i<size/2;i++) matches[0].push({p0:i*2, p1:i*2+1, winner:null});
  for(let r=1;r<totalRounds;r++){
    matches[r]=[];
    const cnt = size/Math.pow(2,r+1);
    for(let i=0;i<cnt;i++) matches[r].push({p0:null,p1:null,winner:null});
  }
  const order=[];
  for(let r=0;r<totalRounds;r++){ for(let i=0;i<matches[r].length;i++) order.push([r,i]); }
  return { players, matches, order, ptr:0, season: rtSeason, size, rounds: totalRounds };
}

// hình học bảng đấu 2 bên đối xứng (trái/phải) hội tụ vào Final ở giữa — dùng chung cho MỌI kích cỡ giải (8, 16, ...)
// đã verify: với size=8 + hằng số cũ, công thức này ra ĐÚNG Y HỆT layout gốc trước khi tổng quát hoá (không lệch 1px)
function rtGeometry(size){
  size = size || 8;
  const compact = size>8; // giải to hơn 8 người → thu nhỏ slot để vẫn vừa khung hình
  const SW=compact?112:210, SH=compact?38:64, DIV=compact?4:8, GAP=compact?14:56, COLGAP=compact?20:48;
  const MH=SH*2+DIV;
  const sideRounds = Math.round(Math.log2(size))-1; // số vòng đấu mỗi BÊN trước Final (2 với size8, 3 với size16)
  const leafPerSide = size/4; // số trận vòng đầu (round 0) trên MỖI bên

  const sideY=[]; const y0=[];
  for(let i=0;i<leafPerSide;i++) y0.push(i*(MH+GAP));
  sideY.push(y0);
  for(let r=1;r<sideRounds;r++){
    const prev=sideY[r-1], cur=[];
    for(let i=0;i<prev.length/2;i++) cur.push((prev[2*i]+prev[2*i+1])/2);
    sideY.push(cur);
  }
  const halfH = y0[y0.length-1]+MH;
  const finalY = sideY[sideRounds-1][0];

  const colX={};
  for(let r=0;r<sideRounds;r++) colX['L'+r]=r*(SW+COLGAP);
  colX.fin = sideRounds*(SW+COLGAP);
  for(let r=0;r<sideRounds;r++) colX['R'+r]=(sideRounds*2-r)*(SW+COLGAP);

  const m={};
  for(let r=0;r<sideRounds;r++){
    const half=size/(4*Math.pow(2,r));
    for(let i=0;i<half;i++){
      m[r+'-'+i] = { x:colX['L'+r], y:sideY[r][i] };
      m[r+'-'+(half+i)] = { x:colX['R'+r], y:sideY[r][i] };
    }
  }
  m[sideRounds+'-0'] = { x:colX.fin, y:finalY };

  const totalW = colX['R0']+SW;
  return { SW,SH,DIV,MH,GAP,COLGAP,halfH, totalW, totalRounds:sideRounds+1, sideRounds, size, compact, m };
}

function rtCharEmoji(p){ return (CHAR_DEFS[p.charKey]&&CHAR_DEFS[p.charKey].emoji) || '❓'; }
function rtAvatarHTML(p){ return p.avatarUrl ? `<img src="${(window.ASSETS?ASSETS.thumb(p.avatarUrl):p.avatarUrl)}">` : rtCharEmoji(p); }

let rtPicks = []; // roster index[] đang được tick chọn ở màn hình picker (tối đa rtPickSize)
let rtPickSize = 8; // 8 hoặc 16 — set bởi openRandomTourney(size), quyết định số nhân vật cần chọn/random
let rtSeason = 1;
function rtLoadSeason(){
  const raw=storeGet('cbs_rt_season');
  rtSeason = Math.max(1, parseInt(raw,10)||1);
  const _lbl=document.getElementById('rtSeasonLabel');
  if(_lbl) _lbl.textContent='Season '+rtSeason;
}
function rtChangeSeason(delta){
  rtSeason=Math.max(1, rtSeason+delta);
  storeSet('cbs_rt_season', String(rtSeason));
  document.getElementById('rtSeasonLabel').textContent='Season '+rtSeason;
}

// 🚫 nhân vật bị block — loại khỏi mọi giải đấu (cả chọn tay lẫn random), lưu theo id (bền qua các mùa/roster đổi)
let rtBlocked = [];
function rtLoadBlocked(){
  try{ const raw=storeGet('cbs_rt_blocked'); rtBlocked = raw ? JSON.parse(raw) : []; }catch(e){ rtBlocked=[]; }
}
function rtToggleBlock(id){
  const i=rtBlocked.indexOf(id);
  if(i>=0){ rtBlocked.splice(i,1); }
  else{
    rtBlocked.push(id);
    const idx=roster.findIndex(c=>c.id===id);
    const pi=rtPicks.indexOf(idx);
    if(pi>=0) rtPicks.splice(pi,1); // đang bị block thì bỏ luôn khỏi lượt chọn tay hiện tại
  }
  storeSet('cbs_rt_blocked', JSON.stringify(rtBlocked));
  rtRenderPicker();
}

function openRandomTourney(size){
  rtPickSize = size || 8;
  document.getElementById('rtOverlay').classList.add('open');
  const pickWrap=document.getElementById('rtPickWrap');
  const pickActions=document.getElementById('rtPickActions');
  const resumeWrap=document.getElementById('rtResumeWrap');
  const bracketWrap=document.getElementById('rtBracketWrap');
  const caption=document.getElementById('rtRoundCaption');
  const resetBtn=document.getElementById('rtResetBtn');
  const needEl=document.getElementById('rtNeedMore');
  const titleEl=document.getElementById('rtTitle2Size');
  if(titleEl) titleEl.textContent = rtPickSize;
  // giải dở dang thuộc kích cỡ KHÁC với cái vừa bấm → coi như chưa có giải cho kích cỡ này, hiện picker mới (giải cũ vẫn giữ trong bộ nhớ, chọn lại đúng size cũ thì resume lại được)
  if(rtState && rtState.size===rtPickSize){
    // đang có giải đấu (dở dang hoặc đã xong) — hiện bracket, cho continue nếu chưa xong
    pickWrap.style.display='none';
    pickActions.style.display='none';
    needEl.style.display='none';
    bracketWrap.style.display='block';
    caption.style.display='block';
    resetBtn.style.display='flex';
    rtRenderBracket();
    resumeWrap.style.display = (rtState.ptr < rtState.order.length) ? 'flex' : 'none';
  } else {
    bracketWrap.style.display='none';
    caption.style.display='none';
    resumeWrap.style.display='none';
    resetBtn.style.display='none';
    if(roster.length<rtPickSize){
      pickWrap.style.display='none';
      pickActions.style.display='none';
      needEl.style.display='block';
      needEl.textContent=`Need at least ${rtPickSize} characters in the roster (currently ${roster.length}). Add more characters and come back!`;
    } else {
      needEl.style.display='none';
      pickWrap.style.display='flex';
      pickActions.style.display='flex';
      rtRenderPicker();
    }
  }
}
function closeRandomTourney(){
  document.getElementById('rtOverlay').classList.remove('open');
}
function rtResetTournament(){
  if(window.PLAY_ONLY) return;   // 🔒 bản online chỉ để chơi
  if(_rtActionDelayId){ clearTimeout(_rtActionDelayId); _rtActionDelayId=null; } // huỷ luôn lệnh play/random đang chờ dở (nếu có) — tránh nó bắn ra sau khi đã reset
  const size=(rtState&&rtState.size)||rtPickSize||8;
  rtState=null;
  rtPicks=[];
  openRandomTourney(size);
}

function rtRenderPicker(){
  _rtRouletteRunning=false;
  const grid=document.getElementById('rtPickGrid');
  grid.style.pointerEvents='';
  grid.innerHTML='';
  roster.forEach((c,idx)=>{
    if(c.charKey==='trainingdummy' || c.charKey==='fanchar') return;   // nội bộ, không nằm trong roster chung
    const isBlocked=rtBlocked.includes(c.id);
    const card=document.createElement('div');
    card.className='rt-pick-card'+(!isBlocked&&rtPicks.includes(idx)?' picked':'')+(isBlocked?' blocked':'');
    card.innerHTML=`<div class="rt-av">${rtAvatarHTML(c)}</div><div class="rt-nm">${c.name}</div>`;
    const blockBtn=document.createElement('button');
    blockBtn.type='button';
    blockBtn.className='rt-block-btn'+(isBlocked?' active':'');
    blockBtn.title=isBlocked?'Unblock — allow in tournaments again':'Block — exclude from all future tournaments';
    blockBtn.textContent='🚫';
    blockBtn.onclick=(e)=>{ e.stopPropagation(); rtToggleBlock(c.id); };
    card.appendChild(blockBtn);
    if(!isBlocked){ card.onclick=()=>rtTogglePick(idx); }
    grid.appendChild(card);
  });
  document.getElementById('rtPickPlayBtn').disabled = rtPicks.length!==rtPickSize;
}
function rtTogglePick(idx){
  if(rtBlocked.includes(roster[idx].id)) return; // nhân vật đã bị block — không cho chọn tay
  const i=rtPicks.indexOf(idx);
  if(i>=0){ rtPicks.splice(i,1); }
  else { if(rtPicks.length>=rtPickSize) return; rtPicks.push(idx); }
  rtRenderPicker();
}

// 🎲 random THẬT — tự chọn ngẫu nhiên đúng rtPickSize nhân vật (loại trừ các con đã bị block) rồi chạy thẳng hiệu ứng
// 🛟 debounce dùng chung cho các nút play/random/continue trong tournament — bấm lại trong lúc đang chờ 2s
// sẽ HUỶ lệnh chờ cũ và đặt lại lệnh mới, tránh 2 lệnh cùng chạy chồng nhau làm lẫn dữ liệu trận (VD: bấm 2 lần
// Random 8 → rtPicks bị ghi đè giữa chừng, trận đầu ra sai nhân vật)
let _rtActionDelayId=null;
function _rtDelayedAction(fn){
  if(_rtActionDelayId){ clearTimeout(_rtActionDelayId); _rtActionDelayId=null; }
  _rtActionDelayId=setTimeout(()=>{ _rtActionDelayId=null; fn(); }, 2000);
}

function rtRandomPlay(){
  if(_rtRouletteRunning) return;
  const pool=roster.map((c,idx)=>idx).filter(idx=>!rtBlocked.includes(roster[idx].id));
  if(pool.length<rtPickSize){
    const needEl=document.getElementById('rtNeedMore');
    needEl.style.display='block';
    needEl.textContent=`Not enough non-blocked characters (need ${rtPickSize}, have ${pool.length}).`;
    return;
  }
  rtPicks=[...pool].sort(()=>Math.random()-0.5).slice(0,rtPickSize);
  rtStartRoulette();
}

let _rtRouletteRunning=false; // chặn bấm chồng (PLAY tay hoặc Random) trong lúc hiệu ứng đang chạy
function rtStartRoulette(){
  if(rtPicks.length!==rtPickSize || _rtRouletteRunning) return;
  _rtRouletteRunning=true;
  document.getElementById('rtPickPlayBtn').disabled=true;
  _rtChaosHighlightPicks(()=>{ _rtBracketRouletteSpin(); });
}

// 🎰 PHA 1: bảng full nhân vật hiện ô vàng chạy loạn ngẫu nhiên rồi lần lượt chốt vào đúng 8 con đã chọn
// tổng thời lượng khớp CHÍNH XÁC độ dài voice "choose your champion" (đo bằng afinfo) để hết vừa lúc voice hết
function _rtChaosHighlightPicks(cb){
  const grid=document.getElementById('rtPickGrid');
  grid.style.pointerEvents='none';
  const cards=[...grid.children];
  const order=[...rtPicks].sort((a,b)=>a-b); // chốt theo thứ tự trái→phải cho tự nhiên
  order.forEach(idx=>cards[idx].classList.remove('picked')); // ẩn dấu đã chọn trước đó — giữ bí mật, không lộ trước khi chốt
  const REVEAL_TOTAL=226; // ~3.76s @60fps — khớp giọng "choose your champion", không đổi nhịp này
  const chaosEnd=Math.round(REVEAL_TOTAL*0.5); // nửa đầu: nhảy loạn ngẫu nhiên khắp bảng
  const perPick=(REVEAL_TOTAL-chaosEnd)/order.length; // nửa sau: lần lượt chốt 8 con
  const TOTAL=360; // 6s tổng — dư ra sau khi chốt xong là khoảng nghỉ để xem lại 8 con vừa chọn, không vội sang pha kế
  let f=0, curHi=null, settled=0;
  const _setHi=(card)=>{ if(curHi && curHi!==card) curHi.classList.remove('rt-cd-hi'); curHi=card; if(card) card.classList.add('rt-cd-hi'); };
  playSample('choose_your_champion', 1.0);
  function tick(){
    f++;
    if(f<chaosEnd){
      if(f%3===0) _setHi(cards[Math.floor(Math.random()*cards.length)]);
    } else if(f<REVEAL_TOTAL){
      const want=Math.min(order.length, Math.floor((f-chaosEnd)/perPick)+1);
      while(settled<want){
        const card=cards[order[settled]];
        if(curHi) curHi.classList.remove('rt-cd-hi');
        curHi=null;
        card.classList.add('rt-cd-locked');
        card.classList.add('picked'); // hiện lại dấu đã chọn ĐÚNG lúc chốt
        settled++;
      }
    }
    if(f>=TOTAL){
      if(curHi) curHi.classList.remove('rt-cd-hi');
      grid.style.pointerEvents='';
      cb();
      return;
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

// 🎰 PHA 2: random 8 con đã chọn vào đúng vị trí trên bảng đấu — tổng thời lượng khớp voice "ARE you ready"
function _rtBracketRouletteSpin(){
  const pool=rtPicks.map(idx=>roster[idx]);
  const finalPicks=[...pool].sort(()=>Math.random()-0.5).map(c=>({ rosterIdx:roster.indexOf(c), name:c.name, avatarUrl:c.avatarUrl, charKey:c.charKey }));

  document.getElementById('rtPickWrap').style.display='none';
  document.getElementById('rtPickActions').style.display='none';
  document.getElementById('rtRoundCaption').style.display='none';
  document.getElementById('rtResetBtn').style.display='flex';
  const wrap=document.getElementById('rtBracketWrap');
  wrap.style.display='block';
  const geo=rtGeometry(rtPickSize);
  wrap.style.width=geo.totalW+'px'; wrap.style.height=geo.halfH+'px';
  wrap.innerHTML='';
  if(geo.compact) wrap.classList.add('compact'); else wrap.classList.remove('compact');

  const leafPos=[];
  for(let mi=0; mi<rtPickSize/2; mi++){ leafPos.push({m:'0-'+mi,s:0}); leafPos.push({m:'0-'+mi,s:1}); }
  const spinEls=[];
  leafPos.forEach(lp=>{
    const pos=geo.m[lp.m];
    const el=document.createElement('div');
    el.className='rt-slot tbd'+(geo.compact?' compact':'');
    el.style.left=pos.x+'px';
    el.style.top=(pos.y + lp.s*(geo.SH+geo.DIV))+'px';
    el.style.width=geo.SW+'px'; el.style.height=geo.SH+'px';
    el.innerHTML='<div class="rt-av">❓</div><div class="rt-nm">???</div>';
    wrap.appendChild(el);
    spinEls.push(el);
  });

  playSample('are_you_ready', 1.0);
  const START=900, STAGGER=8*286/rtPickSize; // mốc chốt trải đều tới ~2.9s — khớp độ dài voice "ARE you ready" (co giãn theo số slot)
  spinEls.forEach((el,i)=>{
    const av=el.querySelector('.rt-av'), nm=el.querySelector('.rt-nm');
    const t=setInterval(()=>{
      const r=pool[Math.floor(Math.random()*pool.length)];
      av.innerHTML=rtAvatarHTML(r); nm.textContent=r.name;
    }, 70);
    setTimeout(()=>{
      clearInterval(t);
      const p=finalPicks[i];
      el.classList.remove('tbd');
      av.innerHTML=rtAvatarHTML(p); nm.textContent=p.name;
      el.style.transform='scale(1.28)';
      requestAnimationFrame(()=>{ el.style.transition='transform 0.25s ease'; el.style.transform='scale(1)'; });
      if(i===spinEls.length-1){
        setTimeout(()=>{
          rtState=rtNewState(finalPicks, rtPickSize);
          document.getElementById('rtRoundCaption').style.display='block';
          rtRenderBracket();
          setTimeout(()=>rtPlayNextInOrder(), 600);
        }, 400);
      }
    }, START+i*STAGGER);
  });
}

function rtGetMatch(key){ const [r,mi]=key.split('-').map(Number); return rtState.matches[r][mi]; }

function rtRoundNames(rounds){
  // tên vòng đấu theo TỔNG số vòng của giải (3 vòng = giải 8, 4 vòng = giải 16)
  if(rounds<=3) return ['Quarterfinals','Semifinals','Final'];
  return ['Round of 16','Quarterfinals','Semifinals','Final'];
}

function rtRenderBracket(){
  if(!rtState) return;
  const wrap=document.getElementById('rtBracketWrap');
  const geo=rtGeometry(rtState.size);
  wrap.style.width=geo.totalW+'px'; wrap.style.height=geo.halfH+'px';
  wrap.innerHTML='';
  wrap.classList.toggle('compact', !!geo.compact);

  function mkSlot(p, x, y, isWinner, isLoser){
    const el=document.createElement('div');
    el.className='rt-slot'+(isWinner?' winner':'')+(isLoser?' eliminated':'')+(!p?' tbd':'')+(geo.compact?' compact':'');
    el.style.left=x+'px'; el.style.top=y+'px';
    el.style.width=geo.SW+'px'; el.style.height=geo.SH+'px';
    el.innerHTML = p
      ? `<div class="rt-av">${rtAvatarHTML(p)}</div><div class="rt-nm">${p.name}</div>`
      : '<div class="rt-av">❓</div><div class="rt-nm">TBD</div>';
    wrap.appendChild(el);
  }

  for(let r=0;r<rtState.rounds;r++){
    rtState.matches[r].forEach((match,mi)=>{
      const key=r+'-'+mi;
      const pos=geo.m[key];
      const p0=match.p0!=null ? rtState.players[match.p0] : null;
      const p1=match.p1!=null ? rtState.players[match.p1] : null;
      const w0 = match.winner!=null && match.winner===match.p0;
      const w1 = match.winner!=null && match.winner===match.p1;
      mkSlot(p0, pos.x, pos.y, w0, match.winner!=null && !w0 && p0!=null);
      mkSlot(p1, pos.x, pos.y+geo.SH+geo.DIV, w1, match.winner!=null && !w1 && p1!=null);
    });
  }

  const LW=4;
  function bar(x,y,w,h,active){
    const b=document.createElement('div');
    b.className='rt-line'+(active?' active':'');
    b.style.left=x+'px'; b.style.top=y+'px'; b.style.width=w+'px'; b.style.height=h+'px';
    wrap.appendChild(b);
  }
  function elbow(aKey,bKey,dKey){
    const a=geo.m[aKey], b=geo.m[bKey], d=geo.m[dKey];
    const aDone=rtGetMatch(aKey).winner!=null, bDone=rtGetMatch(bKey).winner!=null;
    const aY=a.y+geo.MH/2, bY=b.y+geo.MH/2, dY=d.y+geo.MH/2;
    // tự nhận hướng nối (trái→phải hay phải→trái) để vẽ đúng phía, không bị quay ngược ra ngoài ở cụm bên phải
    const toRight = d.x > a.x;
    const srcEdge = toRight ? a.x+geo.SW : a.x;      // cạnh của a/b hướng VỀ PHÍA d
    const dstEdge = toRight ? d.x : d.x+geo.SW;       // cạnh của d hướng VỀ PHÍA a/b
    const vx = (srcEdge+dstEdge)/2;                   // đường dọc nằm giữa khe hở 2 cột
    const x1=Math.min(srcEdge,vx), x2=Math.max(srcEdge,vx);
    bar(x1, aY-LW/2, x2-x1, LW, aDone);
    bar(x1, bY-LW/2, x2-x1, LW, bDone);
    bar(vx-LW/2, Math.min(aY,bY), LW, Math.abs(bY-aY), aDone&&bDone);
    const x3=Math.min(vx,dstEdge), x4=Math.max(vx,dstEdge);
    bar(x3, dY-LW/2, x4-x3, LW, aDone&&bDone);
  }
  function straight(srcKey,dKey){
    const s=geo.m[srcKey], d=geo.m[dKey];
    const active=rtGetMatch(srcKey).winner!=null;
    const y=s.y+geo.MH/2-LW/2;
    const x1=Math.min(s.x,d.x)+geo.SW, x2=Math.max(s.x,d.x);
    bar(x1, y, x2-x1, LW, active);
  }
  // nối MỌI vòng: vòng áp chót → Final dùng đường thẳng (2 nửa đối xứng hội tụ giữa), các vòng còn lại dùng elbow (gộp dọc cùng bên)
  for(let r=0;r<rtState.rounds-1;r++){
    const cnt=rtState.matches[r].length;
    const isPreFinal=(r===rtState.rounds-2);
    for(let i=0;i<cnt;i+=2){
      const nm=i/2;
      if(isPreFinal){ straight(r+'-'+i,(r+1)+'-'+nm); straight(r+'-'+(i+1),(r+1)+'-'+nm); }
      else { elbow(r+'-'+i, r+'-'+(i+1), (r+1)+'-'+nm); }
    }
  }

  const cap=document.getElementById('rtRoundCaption');
  if(rtState.ptr>=rtState.order.length){ cap.style.display='none'; }
  else {
    cap.style.display='block';
    const [r,mi]=rtState.order[rtState.ptr];
    const roundNames=rtRoundNames(rtState.rounds);
    cap.innerHTML = `<div>${roundNames[r]}</div>` + (r===rtState.rounds-1?'':`<div class="rt-rc-2">Match ${mi+1}</div>`);
  }
}

function rtPlayNextInOrder(){
  if(!rtState) return;
  if(rtState.ptr>=rtState.order.length){ rtShowPodium(); return; }
  const [r,mi]=rtState.order[rtState.ptr];
  const match=rtState.matches[r][mi];
  if(match.p0==null || match.p1==null) return; // an toàn — không nên xảy ra do order tuần tự
  rtLaunchMatch(r,mi);
}

function rtLaunchMatch(round, matchIdx){
  const match=rtState.matches[round][matchIdx];
  const p0=rtState.players[match.p0], p1=rtState.players[match.p1];
  picks[0]=p0.rosterIdx; picks[1]=p1.rosterIdx;
  // đếm 3-2-1 NGAY TRÊN màn bracket (phủ lớp tối lên trang tournament) — chỉ chuyển sang màn đấu SAU KHI đếm xong
  _rtCountdown321(()=>{
    rtBattleCtx={ round, matchIdx };
    _syncBattleStartBtn();
    document.getElementById('rtOverlay').classList.remove('open');
    document.getElementById('mainMenuScreen').classList.remove('active');
    document.getElementById('battleScreen').classList.add('active');
    document.getElementById('vsLabel').style.display='';
    updateVsLabel();
    startGame('instant'); // đã đếm 3-2-1 ở màn tournament rồi — vào thẳng trận, không đếm lại
    rtWatchForMatchEnd(round, matchIdx);
  });
}

// 🔢 đếm ngược 3-2-1 dạng lớp phủ HTML NGAY TRÊN màn bracket tournament (không phải trong canvas gameplay)
// mốc thời gian đổi số khớp CHÍNH XÁC với voice "3..2..1" trong file âm thanh (đo bằng silencedetect) để hết đúng lúc voice hết
function _rtCountdown321(cb){
  const ov=document.getElementById('rtCountdownOverlay');
  const numEl=document.getElementById('rtCountdownNum');
  const stops=[ {n:3,at:0}, {n:2,at:68}, {n:1,at:127} ]; // frame @60fps — khớp mốc bắt đầu mỗi số trong voice
  const TOTAL=169; // ~2.82s — đúng bằng độ dài file voice "3 2 1"
  let f=0, curIdx=0;
  const _pulse=()=>{ numEl.style.animation='none'; void numEl.offsetWidth; numEl.style.animation='rtCdPulse 0.4s ease'; };
  numEl.textContent=stops[0].n;
  ov.classList.remove('fade-out');
  ov.classList.add('open');
  requestAnimationFrame(()=>ov.classList.add('show'));
  _pulse();
  playSample('countdown_321', 1.0);
  function tick(){
    f++;
    if(curIdx<stops.length-1 && f>=stops[curIdx+1].at){
      curIdx++;
      numEl.textContent=stops[curIdx].n;
      _pulse();
    }
    if(f>=TOTAL){
      ov.classList.add('fade-out');
      setTimeout(()=>{ ov.classList.remove('open','show','fade-out'); }, 250);
      cb();
      return;
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

// 🛟 lưới an toàn: theo dõi ĐỘC LẬP (không phụ thuộc vào hook bên trong loop() vốn nhiều tầng) — cứ 250ms tự kiểm tra
// xem trận vừa xong chưa, đúng trận đang theo dõi thì mới xử lý (tránh đè lên trận kế tiếp nếu hook chính đã chạy trước)
function rtWatchForMatchEnd(round, matchIdx){
  const watchId=setInterval(()=>{
    if(!rtBattleCtx || rtBattleCtx.round!==round || rtBattleCtx.matchIdx!==matchIdx){ clearInterval(watchId); return; }
    if(!fighters.length){ return; } // chưa kịp spawn xong (đang loadAvatars/đếm ngược)
    const _down=t=>{ const a=fighters.filter(f=>f.team===t); return a.length>0 && a.every(f=>f.dead); };
    const d0=_down(0), d1=_down(1);
    if(d0||d1){
      clearInterval(watchId);
      const wt = d0 ? 1 : 0; // hoà (d0&&d1) hiếm khi xảy ra → coi team 0 thua để giải vẫn tiến triển, không đứng hình
      setTimeout(()=>{ rtFinishCurrentMatch(wt); }, 3000);
    }
  }, 250);
}

function rtFinishCurrentMatch(winnerTeam){
  if(!rtBattleCtx) return;
  const {round, matchIdx}=rtBattleCtx;
  rtBattleCtx=null;
  _rtHideSidePanels();
  _syncBattleStartBtn();
  if(animId){ cancelAnimationFrame(animId); animId=null; } // chặn hẳn vòng loop() cũ của trận vừa xong, tránh nó tự lặp lại chồng lên trận kế tiếp
  _clearArena(); // xoá sạch khung hình cuối (bảng "WINS!"/tip) — không để nó còn sót lại lúc battleScreen bật lại cho trận sau
  stopAllBattleMusic(); // dừng nhạc nền của trận vừa xong NGAY (Ricardo/UIA/Catvader/lửa cháy...) — không để nó phát xuyên sang lúc xem bracket/đếm ngược trận sau
  const match=rtState.matches[round][matchIdx];
  const winnerPlayerIdx = winnerTeam===0 ? match.p0 : match.p1;
  match.winner=winnerPlayerIdx;
  const isFinalRound = round===rtState.rounds-1;
  if(!isFinalRound){
    const nm=Math.floor(matchIdx/2), ns=matchIdx%2;
    rtState.matches[round+1][nm][ns===0?'p0':'p1']=winnerPlayerIdx;
  }
  rtState.ptr++;
  document.getElementById('battleScreen').classList.remove('active');
  document.getElementById('mainMenuScreen').classList.add('active');
  document.getElementById('rtOverlay').classList.add('open');
  document.getElementById('rtPickWrap').style.display='none';
  document.getElementById('rtPickActions').style.display='none';
  document.getElementById('rtBracketWrap').style.display='block';
  rtRenderBracket();
  setTimeout(()=>{
    if(isFinalRound){ rtShowPodium(); }
    else { rtPlayNextInOrder(); }
  }, 1700);
}

function rtSpawnConfetti(){
  const colors=['#f0c040','#e94560','#4fc3f7','#66bb6a','#ffd54f'];
  for(let i=0;i<60;i++){
    const p=document.createElement('div');
    p.className='rt-confetti-piece';
    const size=6+Math.random()*6;
    p.style.width=size+'px'; p.style.height=(size*0.4)+'px';
    p.style.background=colors[Math.floor(Math.random()*colors.length)];
    p.style.left=(Math.random()*100)+'vw';
    const dur=2.2+Math.random()*1.6;
    p.style.transition=`transform ${dur}s cubic-bezier(0.2,0.6,0.4,1), opacity ${dur}s`;
    document.body.appendChild(p);
    requestAnimationFrame(()=>{
      p.style.transform=`translateY(${window.innerHeight+60}px) rotate(${360+Math.random()*360}deg)`;
      p.style.opacity='0.15';
    });
    setTimeout(()=>p.remove(), dur*1000+200);
  }
}

// 🔍 Xem thử màn trao giải ngay, không cần chơi hết cả giải — dùng nhân vật ngẫu nhiên trong roster (lặp lại nếu roster <8)
function rtPreviewPodium(){
  if(!roster.length) return;
  const size=rtPickSize||8;
  let pool=[...roster].sort(()=>Math.random()-0.5);
  while(pool.length<size) pool=pool.concat(pool);
  const players=pool.slice(0,size).map(c=>({ rosterIdx:roster.indexOf(c), name:c.name, avatarUrl:c.avatarUrl, charKey:c.charKey }));
  rtState=rtNewState(players, size);
  rtState.matches[rtState.rounds-1][0].winner=0;
  rtShowPodium();
}

function rtShowPodium(){
  document.getElementById('rtOverlay').classList.remove('open');
  document.getElementById('rtPodiumTitle').textContent='🏆 SEASON '+(rtState.season||1)+' CHAMPION 🏆';
  const champIdx=rtState.matches[rtState.rounds-1][0].winner;
  const champ=rtState.players[champIdx];
  document.getElementById('rtChampAv').innerHTML=rtAvatarHTML(champ);
  document.getElementById('rtChampName').textContent=champ.name;
  const corner=document.getElementById('rtLosersCorner');
  corner.innerHTML='';
  rtState.players.forEach((p,i)=>{
    if(i===champIdx) return;
    const d=document.createElement('div');
    d.className='rt-loser-av';
    d.innerHTML=rtAvatarHTML(p);
    corner.appendChild(d);
  });
  document.getElementById('rtPodiumOverlay').classList.add('open');
  rtSpawnConfetti();
  playSample('rt_podium_win', 0.9);
}
function closeRtPodium(){
  document.getElementById('rtPodiumOverlay').classList.remove('open');
}
function rtPlayAgain(){
  document.getElementById('rtPodiumOverlay').classList.remove('open');
  const size=(rtState&&rtState.size)||rtPickSize||8;
  rtState=null;
  openRandomTourney(size);
  rtStartRoulette();
}
