// ===================== ⭐ COMMENTER #4 cinarmeydan8407 + #5 Goobythisgoobythatgoobysteak (28/12/2026) =====================
// Đồ dùng chung (fanFx, _fanTps, _fanFoesOf, _fanNearest, _fanMinion, _fanImg, _fh, _eo) nằm ở 73-commenter.js.
// Quân con có `drawFn` thì vẽ bằng hàm đó (cắt rời, không nằm trong bóng) — xem _mspDrawCloneBall (72-fan-service.js).

// 💥 vụ nổ bằng SHADER (cầu lửa cuộn + khói bị ăn mòn dần, không vẽ hình tròn): c0 lõi nóng · c1 lửa · c2 khói
const CM_BOOM_FS=`uniform float k,sd; uniform vec3 c0,c1,c2; void main(){ vec2 p=(uv-.5)*2.; float r=length(p); vec2 n=p/max(r,.001); float e=1.-pow(1.-min(1.,k*1.15),3.);
  vec2 q=p*(1.25-.45*e)+sd; vec2 w=vec2(fbm(q*2.3+vec2(0.,-k*.9)),fbm(q*2.3+7.3+k*.6))-.5; float f=fbm(q*3.1+w*2.2-n*k*.8), g=fbm(q*7.5+w*3.-n*k*1.6);
  float R=.16+.68*e, d=r+(f-.5)*.62+(g-.5)*.24, than=smoothstep(R,R-.2,d); float mon=smoothstep(k*1.18-.42,k*1.18-.12,f*.62+g*.38);
  float a=than*mix(1.,mon,smoothstep(.12,.4,k))*smoothstep(1.,.86,r)*(1.-smoothstep(.72,1.,k));
  float nong=clamp((R-d)*2.1+(g-.5)*.9,0.,1.)*(1.-smoothstep(.2,.74,k)), sang=.62+.55*clamp((g-.3)*1.3+(p.y*.35),0.,1.);
  vec3 col=c2*sang; col=mix(col,c1,smoothstep(.12,.5,nong)); col=mix(col,c0,smoothstep(.5,.95,nong)); a=clamp(a,0.,1.); gl_FragColor=vec4(min(col,vec3(1.))*a,a); }`;
function _cmBoomFx(x,y,R,k,sd,c0,c1,c2){ if(typeof VfxGL==='undefined' || !VfxGL.shader || !VfxGL.init()) return; const T=ctx.getTransform(), sc=Math.hypot(T.a,T.b)||1, n=Math.max(64,Math.min(640,Math.round(R*2*sc)));
  const im=VfxGL.shader('cm_BOOM',CM_BOOM_FS,n,n,{k,sd,c0,c1,c2}); if(im) ctx.drawImage(im,x-R,y-R,R*2,R*2); }

// ———————————————————————————— #4 cinarmeydan ————————————————————————————
const CMY_TXT=['first','do me next','W meme','who asked','me next pls','bro cooked','L ratio','PLEASEEE','part 11?','skill issue'], CMY_AV=['#e53935','#8e24aa','#3949ab','#00897b','#f4511e','#6d4c41'];
const CMY_DMG=45, CMY_NEED=6, CMY_FUSE=3, CMY_BOOM=260, CMY_SPLASH=110;
function _cmyCard(x,y,w,h,rot,k){   // khung bình luận trắng kiểu YouTube + đuôi nhọn
  ctx.save(); ctx.translate(x,y); ctx.rotate(rot); ctx.scale(k,k); ctx.lineJoin='round';
  ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(-w/2,-h/2,w,h,h*0.24); else ctx.rect(-w/2,-h/2,w,h);
  ctx.moveTo(-w*0.24,h*0.44); ctx.lineTo(-w*0.3,h*0.82); ctx.lineTo(-w*0.02,h*0.44); ctx.closePath();
  ctx.strokeStyle='#1c262b'; ctx.lineWidth=Math.max(2,h*0.11); ctx.stroke(); ctx.fillStyle='#ffffff'; ctx.fill(); }   // ⚠️ người gọi tự ctx.restore()
function _cmyRing(f){   // reng 1 lần: MỌI địch ăn 1 bình luận (dame toàn sân như chuông của Doorbell Chud)
  const F=f._cmyFx; f._cmyRings++; f._cmyRingT=26; playSample('ci_ding',0.85);
  const bx=F?F.bx:f.x, by=F?F.by:f.y-f.size*1.5; let n=0;
  for(const u of _fanFoesOf(f)){ const sd=(f._cmyRings*7+n*3)%97; n++;
    fanFx.push({ t:0, o:f, tg:u, x0:bx, y0:by, x:bx, y:by, sd, txt:fighters.includes(u)?CMY_TXT[(f._cmyRings*3+n)%CMY_TXT.length]:'', hitT:0,
      upd(q){ const g=q.tg; if(q.hitT){ return ++q.hitT<=12; }
        if(!g || g.dead || g.hp<=0) return false;
        const u=Math.min(1,q.t/20), e=u*u*(3-2*u), px=q.x; q.x=q.x0+(g.x-q.x0)*e; q.y=q.y0+(g.y+(g.size||20)*0.3-q.y0)*e-Math.sin(u*Math.PI)*46; q.vx=q.x-px;
        if(u>=1){ q.hitT=1; g.takeDamage(CMY_DMG,q.o); if(!q.sd2){ q.sd2=1; playSample('bonk',0.22,0.3); } }
        return true; },
      draw(q){ const k=q.hitT?1+0.35*(q.hitT/12):0.45+0.55*Math.min(1,q.t/7), al=q.hitT?1-q.hitT/12:1; ctx.globalAlpha=al;
        ctx.font='800 13px "Montserrat",Arial,sans-serif'; const h=24, w=q.txt?ctx.measureText(q.txt).width+38:34;
        _cmyCard(q.x,q.y,w,h,q.hitT?0:Math.max(-0.3,Math.min(0.3,(q.vx||0)*0.03)),k);
        ctx.fillStyle=CMY_AV[q.sd%CMY_AV.length]; ctx.beginPath(); ctx.arc(-w/2+14,0,7.5,0,Math.PI*2); ctx.fill();
        if(q.txt){ ctx.fillStyle='#0f0f0f'; ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.fillText(q.txt,-w/2+26,1); }
        ctx.restore(); } }); }
  if(f._cmyRings%CMY_NEED===0) _cmyHelper(f); }
const _cmyImgs={};
function _cmyHelper(f){   // reng đủ 6 lần: 1 meme ngẫu nhiên nhảy vào giúp
  const pool=_fwRosterPool().filter(p=>p.c.avatarUrl && !fighters.some(o=>o.type===p.c.charKey)); if(!pool.length) return;
  const pk=pool[Math.floor(Math.random()*pool.length)].c, url=pk.avatarUrl; try{ if(window.ASSETS && ASSETS.loadChar) ASSETS.loadChar(pk.charKey).catch(()=>{}); }catch(e){}
  let img=_cmyImgs[url]; if(!img){ img=_cmyImgs[url]=new Image(); img.src=url; }
  const m=_fanMinion(f,{kind:'cmy', hp:320, dmg:50, hitCD:Math.round(0.7*_fanTps()), size:f.size*0.82, img}); m._born=tick; m.drawFn=_cmyHelperDraw; m.x=Math.max(m.size,Math.min(W-m.size,f.x-((f._cmyFx&&f._cmyFx.want)||1)*(f.size+m.size+8))); m.y=f.y;   // đáp xuống bên KHÔNG có khung bình luận
  m._fd=pk.facing||(['morsecat','ninjacat','poordog','saiyanmarmot','breadcat'].includes(pk.charKey)?'left':'right');
  playSample('ar_clone',0.45,0.5); floatTexts.push({x:m.x,y:m.y-m.size-40,text:`${_nameParts(pk.name||'Meme').main} joins!`,color:'#ffd54f',life:75,big:true}); }
function _cmyHelperDraw(m){ const im=m.img, R=m.size; if(!im || !im.complete || !im.naturalWidth) return;
  const k=Math.min(2.15*R/im.naturalHeight,2.5*R/im.naturalWidth), w=im.naturalWidth*k, h=im.naturalHeight*k, a=tick-(m._born||0), hard=(m.stun||0)>0;
  const drop=a<16?-(1-_eo(a/16))*170:0, sq=a>=16&&a<26?Math.sin((a-16)/10*Math.PI)*0.16:0, st=hard?0:Math.sin(tick*0.2+R), dY=Math.max(0,h+38-(m.y+R)); m.hpBarDy=Math.max(0,h-R*2)-dY;   // 📐 sát mép trên: dời hình xuống cho khỏi cắt đầu
  ctx.save(); ctx.translate(m.x,m.y+R+dY);
  ctx.globalAlpha=0.22; ctx.fillStyle='#000'; ctx.beginPath(); ctx.ellipse(0,0,R*0.75,R*0.18,0,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1;
  ctx.strokeStyle=_teamColor(m.team); ctx.lineWidth=2.5; ctx.beginPath(); ctx.ellipse(0,0,R*0.85,R*0.22,0,0,Math.PI*2); ctx.stroke();   // vòng dưới chân màu đội: phân biệt phe
  ctx.translate(0,drop); ctx.rotate(st*0.05); const fl=(m._fd==='left')===!!m._facingRight; ctx.scale((fl?-1:1)*(1+sq),1-sq); ctx.drawImage(im,-w/2,-h,w,h); ctx.restore(); }
function _cmyPull(x,y,L,s,t){   // sợi dây + tay cầm tam giác dưới khung bình luận
  ctx.strokeStyle='#1c262b'; ctx.lineWidth=Math.max(2,s*0.06); ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(x,y); ctx.quadraticCurveTo(x+Math.sin(t*0.12)*s*0.08,y+L*0.5,x,y+L); ctx.stroke();
  ctx.lineWidth=Math.max(2.5,s*0.09); ctx.lineJoin='round'; ctx.beginPath(); ctx.moveTo(x,y+L); ctx.lineTo(x-s*0.17,y+L+s*0.26); ctx.lineTo(x+s*0.17,y+L+s*0.26); ctx.closePath(); ctx.stroke(); }
function _cmyC(x,y,s,run,face,carry){   // 🅲 chữ C chạy bằng 2 chân (đúng chữ C trên ảnh đại diện)
  ctx.save(); ctx.translate(x,y-Math.abs(Math.sin(run))*s*0.16); ctx.lineCap='round'; ctx.strokeStyle='#1c262b'; ctx.lineWidth=s*0.1;
  for(const d of [0,Math.PI]){ const p=Math.sin(run+d); ctx.beginPath(); ctx.moveTo((d?1:-1)*s*0.13,s*0.42); ctx.lineTo((d?1:-1)*s*0.13+p*s*0.24*face,s*(0.84-Math.max(0,Math.cos(run+d))*0.16)); ctx.stroke(); }
  if(carry){ ctx.save(); ctx.translate(face*s*0.62,-s*0.02); _cmyBomb(0,0,s*0.62,null,0); ctx.restore(); }
  ctx.rotate(Math.sin(run)*0.1+face*0.12); ctx.font=`900 ${Math.round(s*1.35)}px "Montserrat",Arial,sans-serif`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineJoin='round';
  ctx.strokeStyle='#37474f'; ctx.lineWidth=s*0.3; ctx.strokeText('C',0,0); ctx.fillStyle='#ffffff'; ctx.fillText('C',0,0); ctx.restore(); }
function _cmyBomb(x,y,r,sec,t){   // bom tròn hoạt hình: thân đen, đốm sáng, ngòi cháy, (đeo trên ngực thì có đồng hồ đếm)
  ctx.save(); ctx.translate(x,y); ctx.fillStyle='#14171a'; ctx.strokeStyle='#000'; ctx.lineWidth=r*0.08; ctx.beginPath(); ctx.arc(0,0,r*0.62,0,Math.PI*2); ctx.fill(); ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(-r*0.24,-r*0.3,r*0.15,r*0.08,-0.7,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#3a4147'; ctx.fillRect(-r*0.15,-r*0.78,r*0.3,r*0.2); ctx.strokeStyle='#c9a46a'; ctx.lineWidth=r*0.09; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(0,-r*0.78); ctx.quadraticCurveTo(r*0.06,-r*1.08,r*0.34,-r*1.05); ctx.stroke();
  const fl=0.7+0.3*Math.sin((t||tick)*1.3); for(const [k,c] of [[0.24,'#ff6d00'],[0.13,'#fff59d']]){ ctx.fillStyle=c; ctx.beginPath(); for(let i=0;i<10;i++){ const a=i/10*Math.PI*2+(t||tick)*0.2, q=r*k*(i%2?0.45:1)*fl; ctx.lineTo(r*0.36+Math.cos(a)*q,-r*1.05+Math.sin(a)*q); } ctx.closePath(); ctx.fill(); }
  if(sec!=null){ ctx.fillStyle='#050505'; ctx.strokeStyle='#8d99a0'; ctx.lineWidth=r*0.07; ctx.beginPath(); ctx.rect(-r*0.34,-r*0.24,r*0.68,r*0.5); ctx.fill(); ctx.stroke();
    ctx.fillStyle='#ff1f35'; ctx.font=`900 ${Math.round(r*0.5)}px "Montserrat",Arial,sans-serif`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('0'+sec,0,r*0.03); }
  ctx.restore(); }
function _cmyHold(f){ if(f._cmyFx && fanFx.includes(f._cmyFx)) return;   // 1 hiệu ứng sống suốt trận: khung bình luận treo cạnh đầu; chủ chết → chữ C ôm bom (holdTeam: chưa nổ xong thì chưa kết trận)
  fanFx.push(f._cmyFx={ t:0, o:f, holdTeam:f.team, st:'live', sd:1, bx:f.x, by:f.y, n:0,
    upd(q){ const o=q.o, T=_fanTps(); if(!fighters.includes(o)) return false; q.n++;
      if(q.st==='live'){
        if(o._cmyRingT>0) o._cmyRingT--;
        const want=o.x+o.size*2.4>W?-1:o.x-o.size*2.4<0?1:q.want||1; q.want=want; q.sd+=(want-q.sd)*0.15;
        q.bx=o.x+q.sd*o.size*1.68; q.by=Math.max(o.y-o.size*0.8,o.size*0.62);
        if(o.dead){ const foes=fighters.filter(u=>u.team!==o.team && !u.dead); if(!foes.length) return false;
          q.tg=foes.reduce((a,b)=>Math.hypot(b.x-o.x,b.y-o.y)<Math.hypot(a.x-o.x,a.y-o.y)?b:a); q.cx=o.x; q.cy=o.y; q.st='run'; q.n=0; q.face=1; playSample('ny_boing',0.5,0.5); }
        return true; }
      const g=q.tg, alive=g && !g.dead; if(alive){ q.gx=g.x; q.gy=g.y; q.gs=g.size||40; }
      if(q.st==='run'){ if(q.n<16) return true;   // bật ra khỏi quả bóng vỡ, rồi mới chạy
        const dx=q.gx-q.cx, dy=q.gy-q.cy, d=Math.hypot(dx,dy)||1; q.face=dx<0?-1:1;
        if(d<q.gs*0.8+16 || q.n>260){ q.st='strap'; q.n=0; playSample('br_tick',0.6); }
        else { q.cx+=dx/d*Math.min(d,8.5); q.cy+=dy/d*Math.min(d,8.5); } return true; }
      if(q.st==='strap'){ q.cx=q.gx-q.face*(q.gs*0.8+12); q.cy=q.gy; if(q.n>=14){ q.st='armed'; q.n=0; q.fuse=Math.round(CMY_FUSE*T); q.ex=q.cx<W/2?-90:W+90; } return true; }
      if(q.st==='armed'){ q.face=q.ex<0?-1:1; if(Math.abs(q.ex-q.cx)>8) q.cx+=q.face*9.5;   // chạy trốn ra khỏi sân
        q.fuse--; if(q.fuse>0 && q.fuse%Math.round(T/(q.fuse<T?4:2))===0) playSample('br_tick',0.5);
        if(q.fuse<=0){ q.st='boom'; q.n=0; playSample('kn_boom_low',0.8); playSample('vine_boom',0.8,1.2); addShake(12,16);
          if(alive) g.takeDamage(CMY_BOOM,o); for(const u of _fanFoesOf(o)) if(u!==g && Math.hypot(u.x-q.gx,u.y-q.gy)<150+(u.size||20)) u.takeDamage(CMY_SPLASH,o); }
        return true; }
      return q.n<36; },
    draw(q){ const o=q.o, R=o.size;
      if(q.st==='live'){ if(o.dead) return; const rt=o._cmyRingT||0, u=rt/26, sw=Math.sin(rt*0.95)*0.42*u, pull=rt>18?(26-rt)/8:rt>8?(rt-8)/10:0, w=R*1.12, h=R*0.74, n=((o._cmyRings-1)%CMY_NEED)+1, cnt=o._cmyRings?n:0;
        _cmyPull(q.bx,q.by+h*0.4,R*(0.5+0.3*pull),R,q.t);
        _cmyCard(q.bx,q.by,w,h,sw,1+0.12*u);
        ctx.fillStyle='#455a64'; ctx.beginPath(); ctx.arc(-w*0.29,-h*0.1,h*0.2,0,Math.PI*2); ctx.fill(); ctx.fillStyle='#b8c2c8'; ctx.fillRect(-w*0.08,-h*0.26,w*0.44,h*0.13); ctx.fillRect(-w*0.08,-h*0.02,w*0.32,h*0.13);
        if(cnt){ const br=h*0.33*(1+0.35*u); ctx.fillStyle=cnt===CMY_NEED?'#ffb300':'#f00'; ctx.strokeStyle='#fff'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(w*0.48,-h*0.46,br,0,Math.PI*2); ctx.fill(); ctx.stroke();   // chấm đỏ thông báo: đếm 1 → 6
          ctx.fillStyle='#fff'; ctx.font=`900 ${Math.round(br*1.35)}px "Montserrat",Arial,sans-serif`; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(String(cnt),w*0.48,-h*0.44); }
        ctx.restore(); return; }
      if(q.st==='boom'){ const x=q.gx, y=q.gy; _cmBoomFx(x,y,205,q.n/36,3.7,[1,0.97,0.78],[1,0.5,0.08],[0.24,0.2,0.2]);
        if(q.n<26) _azWarp(x,y,210,40+q.n*7,26*(1-q.n/26)); return; }   // sóng ép bẻ méo sàn + địch
      const s=R*0.66, run=q.n*0.62;
      if(q.st==='run'){ const pop=q.n<16?Math.sin(q.n/16*Math.PI)*R*0.9:0; _cmyC(q.cx,q.cy-pop,s*Math.min(1,0.4+q.n/14),q.n<16?0:run,q.face,true); return; }
      const bs=q.gs*0.64, by=q.gy+q.gs*0.26, k=q.st==='strap'?_eo(q.n/12):1, beat=q.st==='armed'&&q.fuse<_fanTps()?1+0.14*Math.abs(Math.sin(q.fuse*0.5)):1;
      ctx.strokeStyle='#23282c'; ctx.lineWidth=bs*0.24; ctx.lineCap='butt'; ctx.beginPath(); ctx.moveTo(q.gx-q.gs*0.62*k,by-q.gs*0.1); ctx.quadraticCurveTo(q.gx,by+q.gs*0.16,q.gx+q.gs*0.62*k,by-q.gs*0.1); ctx.stroke();   // đai buộc quanh ngực
      _cmyBomb(q.gx,by,bs*(q.st==='strap'?1.5-0.5*k:beat),q.st==='armed'?Math.max(1,Math.ceil(q.fuse/_fanTps())):CMY_FUSE,q.t);
      if(q.cx>-80 && q.cx<W+80) _cmyC(q.cx,q.cy,s,q.st==='strap'?0:run,q.face,false); } }); }

// ———————————————————————————— #5 Goobysteak ————————————————————————————
const GBS_HP=120, GBS_HIT=50, GBS_BOOM=95, GBS_GLASS=70, GBS_EVO_T=24;
const GBS_PX=['XXXXXXXXXXXXXXXXXXXX','  XWXWXXX  XWXWXXX  ','  XXWXWXX  XXWXWXX  ','   XXXXX    XXXXX   ','    XXX      XXX    '];
function _gbsGlass(x,y,rot,w){ const p=w/20; ctx.save(); ctx.translate(x,y); ctx.rotate(rot);   // kính "deal with it" từng điểm ảnh
  ctx.fillStyle='rgba(255,255,255,0.85)'; for(let r=0;r<5;r++) for(let c=0;c<20;c++) if(GBS_PX[r][c]!==' ') ctx.fillRect((c-10.4)*p,(r-2.9)*p,p*1.8,p*1.8);
  for(let r=0;r<5;r++) for(let c=0;c<20;c++){ const k=GBS_PX[r][c]; if(k===' ') continue; ctx.fillStyle=k==='W'?'#ffffff':'#0a0a0a'; ctx.fillRect((c-10)*p,(r-2.5)*p,p+0.35,p+0.35); }
  ctx.restore(); }
function _gbsSpawn(f){ const m=_fanMinion(f,{kind:'gbs', hp:GBS_HP, dmg:GBS_HIT, hitCD:Math.round(1.0*_fanTps()), size:f.size*0.56, spd:1.1, onDeath:_gbsBoom});
  m._born=tick; m._gbT=0; m._gbEvo=0; m._gbRoll=Math.random()<0.45; m._gbSd=(tick*7)%97; m.hpBarDy=m.size*1.15; m.drawFn=_gbsDraw; playSample('gb_gub',0.8); }
function _gbsDraw(m){ const R=m.size, a=tick-m._born, H0=R*2.95*(1+0.16*(m._gbK||0)), A=_fanImg('gb_gubby'), B=_fanImg('gb_evil'); if(!A.complete || !A.naturalWidth || !B.complete || !B.naturalWidth) return;
  const hard=(m.stun||0)>0, ph=hard?0:tick*0.24+m._gbSd, hop=hard?0:Math.abs(Math.sin(ph))*R*0.42, sq=hard?0:(1-Math.min(1,Math.abs(Math.sin(ph))*3))*0.12, pop=a<14?_eo(a/10)*(1+0.18*Math.sin(Math.min(1,a/14)*Math.PI)):1, k=m._gbK||0, ev=m._gbEvo>0&&k<1, sh=ev?Math.sin(tick*2.9)*R*0.12:0, dY=m._dY=Math.max(0,H0+R*0.42+38-(m.y+R)); m.hpBarDy=H0-R*1.58-dY;   // 📐 (28/12) sát mép trên: CHỈ hình + thanh máu dời xuống cho đầu khỏi bị cắt, thanh máu luôn trên chóp tai (không đụng vị trí thật → không đổi seed)
  ctx.save(); ctx.translate(m.x+sh,m.y+R+dY);
  ctx.globalAlpha=0.24; ctx.fillStyle='#000'; ctx.beginPath(); ctx.ellipse(0,0,R*(0.8-hop/R*0.4),R*0.18,0,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1;
  ctx.translate(0,-hop); ctx.rotate(hard?0:Math.sin(ph)*0.09); ctx.scale(pop*(1+sq),pop*(1-sq)); const w=H0*A.naturalWidth/A.naturalHeight;
  if(k<1) ctx.drawImage(A,-w/2,-H0,w,H0);
  if(k>0){ ctx.save(); ctx.beginPath(); ctx.rect(-w,-H0*k,w*2,H0*k+2); ctx.clip(); ctx.drawImage(B,-w/2,-H0,w,H0); ctx.restore(); }   // hoá ác: lông đen dâng từ chân lên tai
  ctx.restore(); }
function _gbsEvolve(f){ for(const m of mspClones){ if(m.owner!==f || m.kind!=='gbs' || m.dead || m.hp<=0) continue; m._gbT++;
    if(m._gbRoll && !m._gbEvo && m._gbT>=1.0*_fanTps()){ m._gbEvo=1; playSample('gb_evil',0.95); }
    if(m._gbEvo && m._gbK!==1){ m._gbK=Math.min(1,m._gbEvo++/GBS_EVO_T); if(m._gbK>=1){ m._gbK=1; m.evil=true; m.dmg=GBS_HIT*2; floatTexts.push({x:m.x,y:m.y-m.size*2.6,text:'EVIL GUBBY',color:'#ff1744',life:55,big:true}); } } } }
function _gbsBoom(m){ const ev=!!m.evil, R=ev?105:88, x=m.x, y=m.y, yv=y+(m._dY||0)*0.5, sd=m._gbSd||1;
  for(const u of _fanFoesOf({team:m.team})) if(Math.hypot(u.x-x,u.y-y)<R+(u.size||20)) u.takeDamage(ev?GBS_BOOM*2:GBS_BOOM, m.owner||null);
  playSample('kn_explode_crunch',ev?0.55:0.4,0.7); addShake(ev?7:4,8);
  fanFx.push({ t:0, T:32, draw(q){ if(ev) _cmBoomFx(x,yv,R*1.4,q.t/q.T,sd*0.37,[1,0.82,0.75],[0.95,0.06,0.12],[0.1,0.09,0.11]); else _cmBoomFx(x,yv,R*1.4,q.t/q.T,sd*0.37,[1,0.98,0.85],[1,0.68,0.25],[0.93,0.92,0.96]); } }); }   // nổ thành bụi lông: trắng · evil = đen lõi đỏ
function _gbsThrow(f,t){ f._gbsOut=true; playSample('wg_axe_whoosh',0.4); const a=Math.atan2(t.y-f.y,t.x-f.x);
  fanFx.push({ t:0, o:f, x:f.x, y:f.y-f.size*0.2, a, back:false, hit:new Set(), tr:[],
    upd(q){ const o=q.o; if(!o || o.dead || !fighters.includes(o)){ if(o) o._gbsOut=false; return false; }
      q.tr.unshift([q.x,q.y]); if(q.tr.length>6) q.tr.pop();
      if(!q.back){ const v=17*(1-q.t/40)+3; q.x+=Math.cos(q.a)*v; q.y+=Math.sin(q.a)*v; if(q.t>=32 || q.x<16||q.x>W-16||q.y<16||q.y>H-16){ q.back=true; q.hit.clear(); } }
      else { const dx=o.x-q.x, dy=o.y-o.size*0.2-q.y, d=Math.hypot(dx,dy); if(d<15){ o._gbsOut=false; o._gbsSnap=14; return false; } q.x+=dx/d*Math.min(d,15); q.y+=dy/d*Math.min(d,15); }
      for(const u of _fanFoesOf(o)){ if(q.hit.has(u) || Math.hypot(u.x-q.x,u.y-q.y)>=(u.size||20)+20) continue; q.hit.add(u); u.takeDamage(GBS_GLASS,o); playSample('bonk',0.4,0.35); }
      return true; },
    draw(q){ const w=q.o.size*1.5; q.tr.forEach((p,i)=>{ if(i%2) return; ctx.globalAlpha=0.32*(1-i/6); _gbsGlass(p[0],p[1],(q.t-i)*0.42,w*(1-i*0.05)); }); ctx.globalAlpha=1; _gbsGlass(q.x,q.y,q.t*0.42,w); } }); }

Object.assign(FAN_SKILLS, {
  // #4 @cinarmeydan8407 (Part 6, bản mới nhất trong 3 comment của bạn ấy): "Im like doorbell chud but the bell is the comments once i ring it
  //   6 times i spawn a random meme to help me if i die my C straps a bomb to someones chest and runs away" (ảnh đại diện = chữ C)
  //  → như Doorbell Chud: 2s giật dây 1 lần, trúng MỌI địch · mỗi 6 lần gọi 1 meme ngẫu nhiên (320 máu, chạm 50 — đánh chạm, không có skill riêng) · chết: chữ C buộc bom 3s
  cinarmeydan: {
    name: 'cinarmeydan8407', q: 4, avatar: 'assets/avatars/fan/cinarmeydan.jpg', cmt: 'assets/fan-comments/cinarmeydan.png',
    hp: 1000, size: 48, speed: 5, noFlip: true,
    desc: "Like Doorbell Chud, but the bell is the comments: every 2s it rings and a comment hits every enemy. Every 6 rings a random meme drops in to help. When it dies, its C straps a bomb to someone's chest and runs away.",
    init(f){ f._cmyCD=Math.round(1*_fanTps()); f._cmyRings=0; f._cmyRingT=0; f._cmyFx=null; },
    tick(f, e, dist, cham){ _cmyHold(f); if(--f._cmyCD>0 || f._isHardCC()) return; f._cmyCD=Math.round(2*_fanTps()); _cmyRing(f); },
    draw(f, s){ _cmyHold(f); },
  },
  // #5 @Goobythisgoobythatgoobysteak (Part 4): "My ability is to spawn gubbies that explode on death dealing 95 dmg also do 50 damage per contact,
  //   and I also throw my glasses like badass cool guy, and add chances for the gubbies to evolve into evil gubby to deal twice dmg"
  //  → 1 gubby / 3.5s (120 máu, chạm 50, tối đa 5) · chết nổ 95 · 45% số gubby sống tới 1s thì TIẾN HOÁ thành evil gubby (mọi dame ×2) · ném kính đi rồi bay về, 3s 1 lần
  goobysteak: {
    name: 'Goobythisgoobythatgoobysteak', q: 5, avatar: 'assets/avatars/fan/goobysteak.jpg', cmt: 'assets/fan-comments/goobysteak.png',
    hp: 1000, size: 48, speed: 5,
    desc: "Spawns a gubby every 3.5s: 50 damage on touch, and it explodes for 95 when it dies. Some gubbies evolve into an evil gubby with double damage. Also throws its sunglasses like a cool guy, and they fly right back.",
    init(f){ const T=_fanTps(); f._gbsCD=Math.round(1*T); f._gbsGCD=Math.round(2*T); f._gbsOut=false; f._gbsSnap=0; for(const n of ['gb_gubby','gb_evil','gb_bare']) _fanImg(n); },
    tick(f, e, dist, cham){ const T=_fanTps(); _gbsEvolve(f); if(f._gbsSnap>0) f._gbsSnap--;
      if(--f._gbsCD<=0){ f._gbsCD=Math.round(3.5*T); if(mspClones.filter(c=>c.owner===f && c.kind==='gbs' && !c.dead && c.hp>0).length<5) _gbsSpawn(f); }
      if(f._gbsOut || --f._gbsGCD>0 || f._isHardCC()) return; const t=_fanNearest(f,f.x,f.y); if(!t){ f._gbsGCD=10; return; } f._gbsGCD=Math.round(3*T); _gbsThrow(f,t); },
    draw(f, s){   // kính đang bay → mặt không còn kính; kính về tới → sập lại đúng chỗ
      const im=_fanImg('gb_bare'); if(f.dead || (f._biteHoles&&f._biteHoles.length) || !im.complete || !im.naturalWidth || (!f._gbsOut && !(f._gbsSnap>0))) return;
      ctx.save(); ctx.beginPath(); ctx.arc(0,0,s*0.94,0,Math.PI*2); ctx.clip(); const N=im.naturalWidth, x=N*0.24, y=N*0.3, w=N*0.48, h=N*0.2; ctx.drawImage(im,x,y,w,h,(x/N*2-1)*s,(y/N*2-1)*s,w/N*2*s,h/N*2*s); ctx.restore();   // chỉ thay đúng dải mắt
      if(!f._gbsOut) _gbsGlass(-s*0.04,-s*(0.25+0.6*Math.pow(f._gbsSnap/14,2)),-0.06,s*0.86); },
  },
});
