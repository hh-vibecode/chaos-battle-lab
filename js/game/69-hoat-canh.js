

// ===================== 🎬 CHẾ ĐỘ HOẠT CẢNH (Scene Builder) =====================
// Mục đích: dựng hoạt cảnh để QUAY MÀN HÌNH, không phải để đánh nhau. Diễn viên (meme) đứng yên chờ lệnh,
// mọi thứ xảy ra do các KHỐI CẢNH đặt trên timeline nhiều lớp.
// Nguyên tắc cốt lõi: MỌI khối cảnh phải vẽ được CHỈ TỪ thời điểm hiện tại (hàm thuần của t) — nhờ vậy kéo
// thanh thời gian tới đâu là thấy đúng khung hình tới đó, không cần chạy lại từ đầu.
let sceneCtx=null;                       // khác null = đang ở chế độ hoạt cảnh
let SCENE={ dur:600, lanes:5, actors:[], clips:[], nid:1 };
let _scT=0, _scPlaying=false, _scLoop=true, _scRaf=null, _scSel=null, _scTab='meme', _scRec=false;
const SC_PPS=5;                          // pixel mỗi tick trên timeline
const SC_FPS=60;

// ---------- ảnh diễn viên: nạp thẳng từ roster, không đi qua picks/loadAvatars ----------
const _scImgCache={};
function _scImg(ri){
  if(typeof ri==='string') return _scPropImg(ri);   // đạo cụ truyền thẳng propKey
  const r=roster[ri]; if(!r) return null;
  const u=r.avatarUrl; if(!u) return null;
  if(_scImgCache[u]) return _scImgCache[u];
  const im=new Image(); im.src=u; _scImgCache[u]=im; return im;
}

// ---------- helper toạ độ: mọi param vị trí lưu theo % sàn để đổi cỡ sàn vẫn đúng ----------
function _scX(p){ return (p/100)*W; }
function _scY(p){ return (p/100)*H; }
function _scSeed(id,n){ let x=(id*9301+n*49297)%233280; return x/233280; }

// ===================== THƯ VIỆN KHỐI CẢNH =====================
// len = độ dài mặc định (tick). params = [{k, label, type:'num'|'pct'|'txt'|'actor'|'sel'|'color', def, min,max, opts}]
// draw(c, lt, u) — c=clip, lt=tick đã trôi trong clip, u=lt/len (0→1). Vẽ trong hệ toạ độ WORLD của sàn.
const SC_BG_KINDS=[['arena','Sàn đấu trường'],['black','Đen tuyền'],['blackhole','Hố đen']];
const SC_BLOCKS={
  eye:{ name:'Con mắt khổng lồ', ic:'👁️', len:210, cls:'ov',
    params:[{k:'gaze',label:'Nhìn về',type:'actor',def:''},{k:'rx',label:'Bề ngang %',type:'num',def:94,min:20,max:140}],
    draw(c,lt,u){
      if(!c._E || c._E._lt>lt) c._E={ t:0, max:c.len, blink:0, nextBlink:80, _lt:0 };
      c._E.t=lt; c._E._lt=lt;
      let g=null;
      if(c.p.gaze){ const a=SCENE.actors.find(x=>x.id===c.p.gaze); if(a){ const st=_scActorAt(a,_scT); g={x:st.x,y:st.y}; } }
      _paintEye(c._E, W/2, H/2, W*(c.p.rx/100)/2, g);
    }},

  pentagram:{ name:'Ngôi sao quỷ', ic:'⛧', len:260, cls:'fl',
    params:[{k:'dark',label:'Sàn tối tới',type:'num',def:100,min:0,max:100},{k:'hold',label:'Giữ cuối %',type:'num',def:25,min:0,max:90}],
    draw(c,lt,u){
      const _h=c.p.hold/100;
      const _pr=Math.min(1, u/Math.max(0.05,1-_h));            // vẽ xong trước, phần cuối là giữ nguyên
      if(!c._P) c._P=_elBuildPath(40);
      const P=c._P;
      ctx.save();
      ctx.globalAlpha=_pr*(c.p.dark/100); ctx.fillStyle='#000'; _scFillAll();
      ctx.restore();
      const n=Math.max(1,Math.floor(_pr*(P.length-1)));
      ctx.save();
      ctx.lineJoin='round'; ctx.lineCap='round';
      for(const [w,col,al] of [[13,'#3d0000',0.85],[7,'#8b0000',0.95],[2.5,'#ff1744',0.9]]){
        ctx.globalAlpha=al; ctx.strokeStyle=col; ctx.lineWidth=w;
        ctx.beginPath(); ctx.moveTo(P[0].x,P[0].y);
        for(let i=1;i<=n;i++) ctx.lineTo(P[i].x,P[i].y);
        ctx.stroke();
      }
      if(_pr>=1){ ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=0.18+0.12*Math.sin(lt/9);
        ctx.strokeStyle='#ff1744'; ctx.lineWidth=6;
        ctx.beginPath(); ctx.moveTo(P[0].x,P[0].y); for(let i=1;i<P.length;i++) ctx.lineTo(P[i].x,P[i].y); ctx.stroke(); }
      ctx.restore();
    }},

  larryrise:{ name:'Quỷ trỗi dậy (Evil Larry)', ic:'🦇', len:480, cls:'fl',
    // ⛧ Y như màn kết nghi lễ Evil Larry trong trận 1vs1 vs Gary: sàn tối đen trong lòng tường, ngôi sao VỆT MÁU của
    //    Larry bùng sáng nở ra, mảnh vỡ thật của 2 con bị hút vào tâm → zoom NHẸ vào tâm → con quỷ nhô lên TỪ TỪ trong
    //    2s (đầu ló ra trước) → nói → chớp mắt → bung cánh → cười, vút bay mất. Mốc pha tính theo u (0→1) của khối.
    params:[{k:'zoom',label:'Zoom tâm sao',type:'num',def:120,min:100,max:600}],
    draw(c,lt,u){
      const cx=W/2, cy=H/2;
      const ph=(a,b)=>Math.max(0,Math.min(1,(u-a)/(b-a)));    // tiến độ trong 1 pha
      const ez=x=>x<0.5?2*x*x:1-Math.pow(-2*x+2,2)/2;
      // 🗣️🦇😈 tiếng theo mốc — chỉ kêu khi đang PHÁT, đúng 1 lần mỗi lần lướt qua mốc
      { const _T=Math.floor(0.56*c.len), _TW=Math.floor(0.70*c.len), _TL=Math.floor(0.82*c.len), _pv=(c._sayPrev===undefined?-1:c._sayPrev);
        if(_scPlaying && _pv<_T && lt>=_T) playSample('sc_tasty',1.0);
        if(_scPlaying && _pv<_TW && lt>=_TW) playSample('sc_wing',2.0);
        if(_scPlaying && _pv<_TL && lt>=_TL){ _scStopLaugh();
          const a=AUDIO_SAMPLES['sc_laugh']?.cloneNode(); if(a){ a.volume=1; _mixRoute(a); a.play().catch(()=>{}); _scLaughSfx=a; } }
        c._sayPrev=lt; }
      ctx.save(); ctx.beginPath(); ctx.rect(0,0,W,H); ctx.clip();          // mọi thứ nằm TRONG sàn
      // 🌑 sàn tối đen trong lòng tường — đúng như lúc Larry vẽ xong ngôi sao trong trận
      ctx.fillStyle='#000'; ctx.fillRect(0,0,W,H);
      // 🎥 zoom NHẸ vào tâm
      const Z=1+(c.p.zoom/100-1)*ez(ph(0.20,0.32));
      ctx.save(); ctx.translate(cx,cy); ctx.scale(Z,Z); ctx.translate(-cx,-cy);
      // ⛧ NGÔI SAO VỆT MÁU của Larry: nét y hệt _elStamp (đỏ thẫm dày có quầng + lõi đỏ tươi), bake 1 lần
      if(!c._STAR){ const _lsz=(CHAR_DEFS.evillarry.size||39.6)*1.2*_memeScale();
        c._STAR=_scBakeLarryStar(_lsz); }
      ctx.drawImage(c._STAR, 0,0,c._STAR.width,c._STAR.height, 0,0,W,H);
      // ⭐ ngôi sao BÙNG SÁNG nở ra ngoài (y chỗ _elBoom trong trận): 3 lớp phóng to dần, cộng sáng + chớp trắng đầu
      { const bt=ph(0,0.09);
        if(bt<1){ ctx.save(); ctx.globalCompositeOperation='lighter';
          for(let k=0;k<3;k++){ const sc=1+bt*(0.35+k*0.42), a=(1-bt)*(0.55-k*0.15); if(a<=0.01) continue;
            ctx.globalAlpha=a; const w2=W*sc, h2=H*sc; ctx.drawImage(c._STAR,0,0,c._STAR.width,c._STAR.height,(W-w2)/2,(H-h2)/2,w2,h2); }
          if(bt<0.22){ ctx.globalAlpha=(1-bt/0.22)*0.5; ctx.fillStyle='#fff'; ctx.fillRect(0,0,W,H); }
          ctx.restore(); } }
      // 💥 mảnh vỡ THẬT của Evil Larry + Gary xoáy hút vào tâm (0 → 0.24)
      const sp=ph(0,0.24);
      if(!c._SH || (c._SH.pending && c._SH.pending())) c._SH=_scBuildLarryShards();
      if(sp<1 && c._SH.list.length){
        for(const m of c._SH.list){
          const k=Math.max(0,Math.min(1,(sp-m.dl)/(1-m.dl))); if(k>=1) continue;
          const kk=k*k, r0=Math.hypot(m.x0-cx,m.y0-cy), a0=Math.atan2(m.y0-cy,m.x0-cx);
          const r=r0*(1-kk), a=a0+kk*Math.PI*2.4, x=cx+Math.cos(a)*r, y=cy+Math.sin(a)*r, s=1-kk*0.75;
          ctx.save(); ctx.globalAlpha=1-kk*0.5; ctx.translate(x,y); ctx.rotate(m.rot+kk*m.spin);
          ctx.drawImage(m.img, m.sx,m.sy,m.sw,m.sh, -m.sw*s/2,-m.sh*s/2, m.sw*s,m.sh*s); ctx.restore();
        }
      } else if(sp<1){
        const COLS=['#ffcc80','#90caf9','#ef9a9a','#a5d6a7','#ce93d8','#fff59d','#bcaaa4'];
        for(let i=0;i<34;i++){
          const r0=W*(0.25+0.3*_scSeed(i,1)), a0=_scSeed(i,2)*Math.PI*2, dl=_scSeed(i,3)*0.35;
          const k=Math.max(0,Math.min(1,(sp-dl)/(1-dl))); if(k>=1) continue;
          const kk=k*k, r=r0*(1-kk), a=a0+kk*Math.PI*3.2, x=cx+Math.cos(a)*r, y=cy+Math.sin(a)*r, sz=W*0.018*(1-kk*0.8)*(0.7+_scSeed(i,4)*0.8);
          ctx.save(); ctx.globalAlpha=1-kk*0.6; ctx.translate(x,y); ctx.rotate(a*2+i); ctx.fillStyle=COLS[i%COLS.length];
          ctx.beginPath(); ctx.moveTo(-sz,-sz*0.6); ctx.lineTo(sz*0.9,-sz*0.3); ctx.lineTo(sz*0.4,sz*0.8); ctx.lineTo(-sz*0.7,sz*0.5); ctx.closePath(); ctx.fill(); ctx.restore();
        }
      }
      ctx.restore(); ctx.restore();   // hết zoom + hết cắt trong sàn — nền/sao/mảnh nằm trong sàn, còn QUỶ thì bay được ra ngoài hẳn sân
      ctx.save(); ctx.translate(cx,cy); ctx.scale(Z,Z); ctx.translate(-cx,-cy);   // vẫn cùng khung zoom
      // 👿 QUỶ: nhô lên TỪ TỪ 2s (0.30→0.55, ĐẦU ló ra trước) → chớp chớp (0.56→0.70) → bung cánh (0.70→0.82) → vút bay (0.82→1)
      const rise=ph(0.30,0.55), wing=ez(ph(0.70,0.82)), fly=ph(0.82,1);
      if(u>=0.30){
        const h=W*0.16, hDraw=h*1.9, groundY=cy+h*0.35;        // mặt đất = mép dưới chỗ nó chui lên
        let dx=0, dy=0;
        if(fly>0){ dy-=Math.pow(fly,2)*H*2.2; dx+=Math.pow(fly,2)*W*1.6; }   // vút chéo lên góc trên, ra khỏi hẳn khung hình
        // vết nứt sáng nơi nó chui lên
        if(fly<0.3){ ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=0.6*(1-fly/0.3)*Math.min(1,rise*3+0.3);
          ctx.fillStyle='#ff3d00'; ctx.beginPath(); ctx.ellipse(cx,groundY,h*0.6,h*0.1,0,0,Math.PI*2); ctx.fill(); ctx.restore(); }
        // 🔴 aura đỏ lúc bung cánh
        if(wing>0.01){
          const ax=cx+dx, ay=groundY+dy-hDraw*0.45, ar=h*(0.9+1.1*wing)*(1+0.06*Math.sin(lt/4)), aa=wing*(fly>0?1-fly*0.7:1);
          const g=ctx.createRadialGradient(ax,ay,h*0.15,ax,ay,ar);
          g.addColorStop(0,`rgba(255,40,40,${0.55*aa})`); g.addColorStop(0.45,`rgba(200,0,20,${0.32*aa})`); g.addColorStop(1,'rgba(120,0,0,0)');
          ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.fillStyle=g; ctx.beginPath(); ctx.arc(ax,ay,ar,0,Math.PI*2); ctx.fill(); ctx.restore();
        }
        // 🔴 vệt đỏ bám quỹ đạo lúc bay vút
        if(fly>0){
          const posAt=f=>({ x:cx+Math.pow(f,2)*W*1.6, y:groundY-hDraw*0.45-Math.pow(f,2)*H*2.2 });
          ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.lineCap='round';
          for(let k=0;k<14;k++){ const f0=Math.max(0,fly-0.32*(k+1)/14), f1=Math.max(0,fly-0.32*k/14), a=posAt(f0), b=posAt(f1), t=1-k/14;
            for(const [wm,col,al] of [[0.34,'255,23,68',0.28],[0.16,'255,82,82',0.55],[0.06,'255,205,210',0.8]]){
              ctx.strokeStyle=`rgba(${col},${al*t})`; ctx.lineWidth=h*wm*t*Math.max(0.35,1-fly*0.5);
              ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke(); } }
          ctx.restore();
        }
        // 🖤🔥 lửa đen-đỏ quanh chân (kiểu burn)
        { const fa=Math.min(1,rise*1.6)*(fly>0?Math.max(0,1-fly*3):1);
          if(fa>0.01){ const bx=cx, by=groundY, fs=h*0.55, now=Date.now();
            ctx.save(); ctx.globalCompositeOperation='lighter';
            const bg=ctx.createRadialGradient(bx,by,2,bx,by,fs*1.5); bg.addColorStop(0,`rgba(150,0,18,${0.45*fa})`); bg.addColorStop(1,'rgba(140,0,15,0)');
            ctx.fillStyle=bg; ctx.beginPath(); ctx.arc(bx,by,fs*1.5,0,Math.PI*2); ctx.fill();
            for(let pass=0;pass<2;pass++){ ctx.globalCompositeOperation = pass===0 ? 'source-over' : 'lighter';
              for(let i=pass;i<24;i+=2){ const sd=Math.sin(i*43.21), tt=((now/620)+(i/24))%1, life=1-tt;
                const x=bx+sd*fs*1.1*(1-tt*0.5)+Math.sin(now/130+i*1.3)*fs*0.18*tt, y=by-tt*fs*2.1;
                const r=Math.max(2,(0.42-tt*0.28)*fs*(0.7+0.5*Math.abs(sd))*1.15);
                const col = pass===0 ? (tt<0.5?`rgba(8,0,6,${0.85*life*fa})`:`rgba(20,0,10,${0.6*life*fa})`)
                  : (tt<0.28?`rgba(255,90,80,${0.7*life*fa})`:tt<0.6?`rgba(206,12,32,${0.66*life*fa})`:`rgba(96,0,10,${0.55*life*fa})`);
                const g=ctx.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,col); g.addColorStop(1,pass===0?'rgba(8,0,6,0)':'rgba(150,0,18,0)');
                ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill(); } }
            ctx.globalCompositeOperation='lighter';
            for(let i=0;i<7;i++){ const ep=((now/560)+i*0.17)%1, ex=bx+Math.sin(now/170+i*2.3)*fs*0.9, ey=by-ep*fs*2.6;
              ctx.globalAlpha=(1-ep)*fa*0.9; ctx.fillStyle=`rgba(255,${(70-ep*55)|0},${(80-ep*60)|0},1)`;
              ctx.beginPath(); ctx.arc(ex,ey,((1-ep)*1.8+0.4)*(h/60),0,Math.PI*2); ctx.fill(); }
            ctx.restore(); } }
        // chọn khung + NHÔ TỪ DƯỚI LÊN: cắt mọi thứ dưới mặt đất, thân trượt dần lên → đầu ló ra trước
        let fk;
        if(u<0.56) fk = rise<0.5 ? 0 : 1;
        else if(u<0.70) fk = [2,3,2,3,4,5,4,5][Math.floor(lt/5)%8];
        else if(fly<=0) fk = 6+Math.min(2, Math.floor(wing*3));
        else fk = 9;
        const sc=(fk===9?1.2:1), alpha=fly>0?1-fly*0.3:1;   // form bay (ảnh thứ 8) giữ NGUYÊN cỡ suốt lúc bay (không thu nhỏ theo xa), to hơn các khung khác 20%
        const emerge=1-rise;                                   // 1 = còn chìm hẳn dưới đất, 0 = đứng hẳn lên
        ctx.save();
        if(fly<=0){ ctx.beginPath(); ctx.rect(-W,-H*2,W*3,groundY+H*2); ctx.clip(); }   // chỉ thấy phần đã nhô khỏi mặt đất
        _scDrawDemonFrame(fk, cx+dx, groundY+dy+emerge*hDraw, hDraw, alpha, sc);
        ctx.restore();
      }
      ctx.restore();   // hết zoom
    }},

  garypossess:{ name:'Gary bị nhập (Evil Gary)', ic:'😈', len:800, cls:'fl',
    // 😈 Gary vừa thắng Cornelius (920 máu, icon chảo 🍳 trên đầu), vẫn ĐI LẠI như meme vừa thắng, camera bám theo
    //    và zoom vào → 1 CỔNG ĐỊA NGỤC nhỏ mở ra ở góc, BÓNG QUỶ (kiểu Giám ngục: thân tan thành khói, mắt đỏ) trồi
    //    lên, đứng cười → tan thành LÀN KHÓI ĐEN bay vút (kiểu Voldemort) đâm vào Gary → Gary NGỬA LÊN, bị nhấc bổng
    //    → khói linh hồn hắc ám bị HÚT từ mọi phía vào → bọc thành KHỐI CẦU ĐEN → nứt đỏ → VỠ TUNG → EVIL GARY.
    //    Toàn bộ theo mốc giây ở GP_T. Camera là của chính khối này (hàm cam) nên sàn/tường zoom theo.
    params:[{k:'zoom',label:'Zoom vào Gary',type:'num',def:250,min:100,max:500}],
    _st(t){   // vị trí Gary (đi như meme vừa thắng: thẳng, hơi chếch lên, chậm dần rồi đứng) + cổng/quỷ ở góc
      const s=_gpS(), T=GP_T, v=33, ang=-0.22, D=T.stop-T.walkEnd;
      const tw=Math.min(t,T.walkEnd), tb=Math.max(0,Math.min(t,T.stop)-T.walkEnd);
      const dist=v*tw+v*(tb-tb*tb/(2*D)), full=v*T.walkEnd+v*D/2;
      const x0=W*0.36, y0=H*0.66, fx=x0+Math.cos(ang)*full, fy=y0+Math.sin(ang)*full;
      const hD=s*4.2;
      return { s, gx:x0+Math.cos(ang)*dist, gy:y0+Math.sin(ang)*dist, mv:t<T.stop?1-_gpSS(T.walkEnd,T.stop,t):0,
               fx, fy, hD, px:fx-s*2.9, py:fy-s*1.9, R:hD*0.27, sR:s*1.45 };
    },
    cam(c,lt,u){
      const t=lt/GP_F, T=GP_T, S=SC_BLOCKS.garypossess._st(t), z1=c.p.zoom/100;
      const zi=_gpSS(0,2.0,t);
      let z=1+(z1-1)*zi;
      const dm=_gpSS(T.portal,T.riseA+0.8,t)*(1-_gpSS(T.flyA+0.2,T.hit,t));      // lùi ra + lia về phía quỷ
      z*=1-0.36*dm;
      z*=1+0.1*_gpSS(T.hit,T.convA+0.6,t)-0.1*_gpSS(T.convA+0.6,T.sphB,t)-0.08*_gpSS(T.boom+0.6,T.boom+2.2,t);   // áp sát lúc bị nhập → lùi ra thấy trọn ngôi sao + vòng nến
      if(t>=T.boom) z*=1-0.12*Math.sin(Math.min(1,(t-T.boom)/0.6)*Math.PI)*(1-_gpSS(T.boom,T.boom+0.6,t)*0.4);   // giật lùi lúc nổ
      const up=S.s*(0.9-0.55*_gpSS(T.hit,T.convA+0.6,t)-0.25*_gpSS(T.convA+0.6,T.sphB,t));                      // chừa chỗ thanh máu; lúc biến hình nhìn thẳng tâm
      const lx=S.gx+(S.px-S.gx)*0.5*dm, ly=S.gy-up+((S.py-S.hD*0.45)-(S.gy-up))*0.45*dm;
      return { z, x:W/2+(lx-W/2)*zi, y:H/2+(ly-H/2)*zi };
    },
    draw(c,lt,u){
      const t=lt/GP_F, T=GP_T, S=SC_BLOCKS.garypossess._st(t), s=S.s, Z=_gpZ();
      { const m=ctx.getTransform().inverse(), cw=ctx.canvas.width, ch=ctx.canvas.height, xs=[], ys=[];
        for(const [px,py] of [[0,0],[cw,0],[0,ch],[cw,ch]]){ xs.push(m.a*px+m.c*py+m.e); ys.push(m.b*px+m.d*py+m.f); }
        const pad=s*0.6; _gpView=[Math.min(...xs)-pad,Math.min(...ys)-pad,Math.max(...xs)+pad,Math.max(...ys)+pad]; }
      // ---------- 🔊 âm thanh + rung (chỉ khi đang PHÁT, đúng 1 lần mỗi lần lướt qua mốc) ----------
      { const _pv=(c._sayPrev===undefined?-1:c._sayPrev), X=sec=>_scPlaying && _pv<Math.floor(sec*GP_F) && lt>=Math.floor(sec*GP_F);
        if(X(T.flyA)) playSample('sc_wing',2.0);      // 🦇 hoá khói lao vút đi
        if(X(T.laugh)){ _scStopLaugh(); const a=AUDIO_SAMPLES['sc_laugh']?.cloneNode(); if(a){ a.volume=1; _mixRoute(a); a.play().catch(()=>{}); _scLaughSfx=a; c._laughA=a; } }
        if(c._laughA){ const a=c._laughA;   // chỉ lấy NỬA ĐẦU tràng cười (≈1.25s), tắt dần cho khỏi cụt
          if(a!==_scLaughSfx) c._laughA=null;
          else if(a.currentTime>=GP_LAUGH_CUT){ _scStopLaugh(); c._laughA=null; }
          else if(a.currentTime>=GP_LAUGH_CUT-0.18){ try{ a.volume=Math.max(0,(GP_LAUGH_CUT-a.currentTime)/0.18); }catch(e){} } }
        if(X(T.hit)){ addShake(9,16);   // 🐱 bị nhập: Gary kêu lên 1 tiếng (scratch-cat-meow)
          _scStopLaugh(); c._laughA=null; const a=AUDIO_SAMPLES['gp_meow']?.cloneNode(); if(a){ a.volume=1; _mixRoute(a); a.play().catch(()=>{}); _scLaughSfx=a; } }
        if(X(T.convA)){ _gpStopSouls(); const a=AUDIO_SAMPLES['gp_souls']?.cloneNode(); if(a){ a.loop=true; a.volume=1; _mixRoute(a); a.play().catch(()=>{}); _gpSoulSfx=a; } }   // 👻 linh hồn bị hút về — LẶP cho tới lúc cầu vỡ
        if(_gpSoulSfx && t>=T.boom-0.35 && t<T.boom){ try{ _gpSoulSfx.volume=Math.max(0,(T.boom-t)/0.35); }catch(e){} }             // tắt dần trước lúc vỡ cầu
        if(_scPlaying && t>T.sphB && t<T.boom && lt%10===0 && _pv<lt) addShake(2+5*_gpSS(T.sphB,T.boom,t),10);   // cầu rung dồn dập
        if(X(T.boom)){ _scStopLaugh(); c._laughA=null; addShake(16,26); playSample('gp_break',1.0); }   // 💥 cầu vỡ tung (concrete-breaking)
        if(X(T.evLaugh)){ _scStopLaugh(); c._laughA=null;                                                    // 😈 vỡ xong mới cười
          const a=AUDIO_SAMPLES['gp_evil_laugh']?.cloneNode(); if(a){ a.volume=1; _mixRoute(a); a.play().catch(()=>{}); _scLaughSfx=a; } }
        c._sayPrev=lt; }

      const ri=_scRi('gary'), img=_scImg(ri), hasImg=!!(img&&img.complete&&img.naturalWidth);
      const ev=GP_EVIL_IMG, hasEv=ev.complete&&ev.naturalWidth>0;
      // hướng mặt y như trong trận: đang đi sang phải (shouldFaceLeft=false) → lật khi ảnh gốc quay trái
      const flip=((roster[ri]&&roster[ri].facing)||'right')!=='right';
      const lift=s*0.28*_gpSS(T.hit+0.1,T.convA+0.9,t)*(1-_gpSS(T.boom+0.35,T.boom+1.0,t));   // bị nhấc bổng
      const cx=S.gx, cy=S.gy-lift, sR=S.sR;

      // ---------- 🌑 tối dần mép khung ----------
      _gpVignette(cx,cy-s*0.6, Math.min(1, 0.45*_gpSS(T.portal,T.riseB,t)*(1-0.3*_gpSS(T.flyA,T.hit,t)) + 0.6*_gpSS(T.hit,T.sphB,t) - 0.15*_gpSS(T.boom+0.5,T.boom+1.5,t)));

      // ---------- 🔥 cổng địa ngục + 👻 quỷ trồi lên ----------
      const op=_gpSS(T.portal,T.portal+0.55,t)*(1+0.12*Math.sin(Math.min(1,(t-T.portal)/0.55)*Math.PI))*(1-_gpSS(T.flyA+0.1,T.flyA+0.9,t));
      const PR=S.R*op;
      const rq=Math.max(0,Math.min(1,(t-T.riseA)/(T.riseB-T.riseA))), rp=1-Math.pow(1-rq,3);
      const dis=_gpSS(T.dissolve,T.flyA+0.4,t);
      const laughing=t>=T.laugh && t<T.laugh+GP_LAUGH_CUT+0.1;
      const dk = laughing ? 4 : [2,2,2,2,2,2,2,3][Math.floor(lt/8)%8];
      const dShake = laughing ? Math.sin(lt*1.1)*s*0.05 : 0;
      const dyB=S.py+S.hD*1.02*(1-rp);
      if(op>0) _gpPortalBack(S.px,S.py,PR,op,lt);
      if(rq>0 && dis<1){
        const sa=rp*(1-dis*0.3);
        _gpLayer(()=>_gpDemonSmoke(S.px,dyB,S.hD,lt,sa,false));
        ctx.save();                                    // chỉ hiện phần đã trồi LÊN khỏi miệng cổng
        ctx.beginPath(); ctx.rect(S.px-S.hD*3,S.py-S.hD*4,S.hD*6,S.hD*4); ctx.ellipse(S.px,S.py,Math.max(0.1,PR),Math.max(0.1,PR*0.34),0,0,Math.PI*2); ctx.clip();
        _gpDrawDemon(dk,S.px+dShake,dyB,S.hD,1,dis,lt,laughing?1.45:1);
        ctx.restore();
        _gpLayer(()=>_gpDemonSmoke(S.px,dyB,S.hD,lt,sa,true));
      }
      if(op>0){ _gpPortalRim(S.px,S.py,PR,op,lt,false); _gpEmbers(S.px,S.py,PR,op,lt,26,2.2,S.hD*0.9,0); }
      // quỷ tan thành khói: bùng khói trên toàn thân rồi cuốn theo hướng bay
      if(dis>0 && t<T.flyA+1.0){
        const k=_gpSS(T.dissolve,T.flyA+0.9,t);
        _gpLayer(()=>{ for(let i=0;i<26;i++){ const bx=S.px+(_gpH(i+1400)-0.5)*S.hD*0.45, by=S.py-S.hD*(0.1+0.8*_gpH(i+1410));
          _gpSoul(i,bx+(S.gx-bx)*0.25*k*_gpH(i+1420),by-S.hD*0.25*k,S.hD*(0.08+0.1*k),i+lt*0.01,Math.sin(Math.min(1,dis*1.4)*Math.PI)*0.8*(1-k)); } });
      }

      // ---------- 🌪️ LÀN KHÓI ĐEN bay vút kiểu Voldemort: quỹ đạo cong vòng lên cao rồi bổ nhào vào Gary ----------
      const P0x=S.px, P0y=S.py-S.hD*0.6, P2x=S.gx, P2y=S.gy;
      const P1x=(P0x+P2x)/2+s*1.2, P1y=Math.min(P0y,P2y)-S.hD*0.9;
      const bez=v=>{ const m=1-v; return [m*m*P0x+2*m*v*P1x+v*v*P2x, m*m*P0y+2*m*v*P1y+v*v*P2y]; };
      const prog=tt=>{ const q=Math.max(0,Math.min(1,(tt-T.flyA)/(T.hit-T.flyA))); return 0.45*q*q*(3-2*q)+0.55*q*q; };
      if(t>=T.flyA && t<T.hit+1.4) _gpLayer(()=>{
        for(let k=90;k>=1;k--){                                     // đuôi khói: mỗi chấm = khói nhả ra từ k khung trước, tan dần
          const tk=t-k/GP_F; if(tk<T.flyA||tk>T.hit) continue;
          const e=Math.round(tk*GP_F), [bx,by]=bez(prog(tk)), age=k;
          const X=bx+(_gpH(e+1500)-0.5)*age*0.55, Y=by+(_gpH(e+1510)-0.5)*age*0.45-age*0.12;
          const al=0.8*Math.pow(1-age/90,1.4);
          _gpSoul(e,X,Y,s*(0.3+0.012*age),e*0.7+age*0.02,al);
          if(e%2===0){ const w=Math.sin(e*0.45)*age*0.5;   // vệt linh hồn mảnh xoắn hai bên
            _gpPuff(e+3,GP_C.soul,X+w,Y-w*0.6,s*(0.12+0.006*age),e,al*0.45); }
        }
      });
      // ---------- 🐌 Gary / Evil Gary ----------
      const evil=t>=T.boom;
      const feetY=cy+s*0.7;
      if(evil){   // khí hắc ám bốc lên SAU LƯNG Evil Gary
        const a=_gpSS(T.boom,T.boom+0.5,t);
        _gpLayer(()=>{ for(let i=0;i<32;i++){ const sp=0.005+0.006*_gpH(i+1300), ph=(lt*sp+_gpH(i+1310))%1;
          const X=cx+(_gpH(i+1320)-0.5)*s*1.9+Math.sin(lt*0.03+i)*s*0.12, Y=feetY-s*0.3-ph*s*2.4;
          _gpSoul(i,X,Y,s*(0.3+0.4*ph)*(0.7+0.5*_gpH(i+1330)),lt*0.008*(i%2?1:-1)+i,a*Math.sin(ph*Math.PI)*0.75); }
          for(let i=0;i<12;i++){ const an=i/12*6.283+lt*0.004; _gpPuff(i,GP_C.dark,cx+Math.cos(an)*s*1.1,feetY+Math.sin(an)*s*0.25,s*0.6,an,a*0.55,0.4); } });
        ctx.save(); ctx.globalCompositeOperation='lighter';
        for(let i=0;i<10;i++){ const ph=(lt*0.007+i/10)%1; _gpPuff(i+3,'#ff1a2a',cx+(_gpH(i+1340)-0.5)*s*1.5,feetY-s*0.2-ph*s*1.6,s*(0.25+0.25*ph),i,a*0.13*Math.sin(ph*Math.PI)); }
        ctx.restore();
        _gpEmbers(cx,feetY,s,a*0.8,lt,18,2.2,s*2.4,50);
      }
      // hội tụ: khói linh hồn bị hút từ MỌI PHÍA vào (đằng sau Gary)
      const conv=t>=T.convA && t<T.sphB+0.2;
      const drawStreams=(front)=>{
        for(let i=0;i<24;i++){ if((i%2===0)!==front) continue;
          for(let m=0;m<3;m++){
            const st=T.convA+_gpH(i+810+m*31)*0.5+m*0.55, dur=0.95+0.4*_gpH(i+820+m*7);
            const q=(t-st)/dur; if(q<0||q>1.25) continue;
            const th=i/24*6.283+_gpH(i+800)*0.3+m*0.9, spin=(i%3?1:-1)*(0.35+0.4*_gpH(i+840)), R0=s*(5.5+1.8*_gpH(i+830+m));
            const at=v=>{ const p=Math.pow(Math.max(0,v),1.8), rr=R0+(sR*0.9-R0)*p, an=th+spin*p; return [cx+Math.cos(an)*rr, cy+Math.sin(an)*rr*0.9, p]; };
            for(let k=0;k<30;k++){ const qk=q-k*0.022; if(qk<0||qk>1) continue;
              const [X,Y,p]=at(qk), [X2,Y2]=at(qk+0.02), dir=Math.atan2(Y2-Y,X2-X);
              const al=0.5*Math.pow(1-k/30,1.3)*Math.min(1,qk*5)*(qk>0.9?(1-qk)/0.1:1);
              _gpStreak(i*40+k+m*7,X,Y,s*(0.85-0.016*k)*(0.55+0.45*(1-p)),dir,al*0.8,1.35); }
          } }
      };
      // 🕯️ ngôi sao + nến vẽ dần trong lúc hắc ám tụ về, còn nguyên sau khi vỡ (Evil Gary đứng giữa)
      const rProg=_gpSS(T.convA,T.sphB+0.3,t), rLit=_gpSS(T.convA+0.5,T.boom-0.2,t), rFl=t>=T.boom?Math.max(0,1-(t-T.boom)/0.8):0;
      const rFy=S.gy+s*0.7;
      if(rProg>0) _gpRitual(S.gx,rFy,s,rProg,rLit,lt,'floor',rFl);
      if(conv) _gpLayer(()=>drawStreams(false));
      // Gary
      const tiltA=_gpSS(T.hit,T.hit+0.28,t), over=Math.sin(Math.min(1,(t-T.hit)/0.28)*Math.PI)*0.18*(t>=T.hit?1:0);
      const tr=(t>=T.hit && !evil) ? (Math.random()-0.5)*s*0.05*(0.4+_gpSS(T.convA,T.boom,t)) : 0;
      const rot=(flip?1:-1)*(0.2*tiltA+over*0.5)*(1-_gpSS(T.boom,T.boom+0.4,t))+(tr?(Math.random()-0.5)*0.05:0);   // NGỬA LÊN (đầu hất ra sau)
      if(!evil){
        const an=IDLE_ANIMS.find(a=>a.key===((roster[ri]&&roster[ri].idleAnim)||'bounce'))||IDLE_ANIMS[0];
        const ia=t<T.hit ? an.fn(lt,s) : {ox:0,oy:0,sx:1,sy:1,r:0};
        const str=1+0.05*tiltA;                                                  // vươn người lên khi bị nhập
        if(hasImg) _gpSticker(img,cx+ia.ox+tr,cy+ia.oy,s,{flip,rot:rot+(ia.r||0),sx:ia.sx/Math.sqrt(str),sy:ia.sy*str,ol:_teamColor(1),tint:0.75*_gpSS(T.hit,T.sphA,t)});
        else { const sp=_emojiSprite((CHAR_DEFS.gary&&CHAR_DEFS.gary.emoji)||'🐌',160); if(sp){ ctx.save(); ctx.translate(cx+tr,cy+ia.oy); ctx.rotate(rot); ctx.drawImage(sp,-s,-s,s*2,s*2); ctx.restore(); } }
      } else {
        const lq=(t>=T.evLaugh && t<T.evLaugh+2.1) ? Math.abs(Math.sin(lt*0.85))*0.05*(1-_gpSS(T.evLaugh+1.6,T.evLaugh+2.1,t)) : 0;   // rung người theo tràng cười
        // ⚖️ Evil Gary chiếm ĐÚNG bằng diện tích Gary thường (2 ảnh khác tỉ lệ khung → cân theo diện tích, không theo cạnh dài)
        let sE=s; if(hasEv && hasImg){ const [a1,b1]=_gpDims(img,s), [a2,b2]=_gpDims(ev,s); sE=s*Math.sqrt((a1*b1)/(a2*b2)); }
        if(hasEv) _gpSticker(ev,cx,cy,sE,{flip,sx:1-lq*0.5,sy:1+lq,ol:'#ff1744',olW:s*0.05,glow:10+6*Math.sin(lt*0.2),eyes:0.8+0.2*Math.sin(lt*0.15)});
        else if(hasImg) _gpSticker(img,cx,cy,s,{flip,ol:'#ff1744',tint:0.8});
      }
      // cú đâm của đầu khói (vẽ SAU Gary: thấy rõ nó lao thẳng vào người)
      if(t>=T.flyA && t<T.hit){
        const q=prog(t), [hx,hy]=bez(q), [nx,ny]=bez(Math.min(1,q+0.02)), dir=Math.atan2(ny-hy,nx-hx);
        const a=Math.min(1,(t-T.flyA)/0.2)*(1-_gpSS(0.85,1,(t-T.flyA)/(T.hit-T.flyA)));
        for(let i=0;i<9;i++){ const an=i/9*6.283+lt*0.3; _gpSoul(i+lt,hx+Math.cos(an)*s*0.18,hy+Math.sin(an)*s*0.18,s*0.42,an,a*0.9); }
        for(const sd of [-1,1]){ const ex=hx+Math.cos(dir)*s*0.22+Math.cos(dir+Math.PI/2)*sd*s*0.13, ey=hy+Math.sin(dir)*s*0.22+Math.sin(dir+Math.PI/2)*sd*s*0.13;
          _gpEyeGlow(ex,ey,s*0.28,a); }
      }
      // đâm trúng: bùng khói + vòng xung kích + loé đỏ
      if(t>=T.hit && t<T.hit+1.0){
        const e=(t-T.hit)/1.0;
        _gpLayer(()=>{ for(let i=0;i<40;i++){ const an=_gpH(i+1600)*6.283, rr=s*(0.2+2.4*_gpH(i+1605))*(1-Math.pow(1-e,2.5));
          _gpSoul(i,cx+Math.cos(an)*rr,cy+Math.sin(an)*rr*0.8,s*(0.45+0.5*e)*(0.7+0.6*_gpH(i+1608)),an,(1-e)*0.7); } });
      }
      if(conv){
        // vòng xoáy tích tụ quanh Gary, siết dần thành khối cầu
        const gA=_gpSS(T.convA,T.convA+0.8,t)*(1-_gpSS(T.sphB-0.1,T.sphB+0.2,t)), gr=_gpSS(T.convA+0.3,T.sphB,t);
        _gpLayer(()=>{ drawStreams(true);
        for(let i=0;i<30;i++){ const sg=(i%2?1:0.8), an=i/30*6.283+t*(2.4+1.6*(1-gr))*sg, rr=sR*(1.9-0.9*gr)*(0.9+0.2*_gpH(i+1700));
          _gpStreak(i+60,cx+Math.cos(an)*rr,cy+Math.sin(an)*rr*0.85,s*(0.4+0.2*_gpH(i+1710)),an+Math.PI/2,gA*0.6,1.7); } });
        // tia đỏ li ti bị hút vào
        ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.lineCap='round';
        for(let i=0;i<30;i++){ const st=T.convA+_gpH(i+1720)*(T.sphB-T.convA-0.4), q=(t-st)/0.45; if(q<0||q>1) continue;
          const an=_gpH(i+1730)*6.283, r1=s*6*(1-q*q)+sR, r2=r1+s*1.2*(1-q);
          ctx.strokeStyle=`rgba(255,${60+Math.round(80*_gpH(i+1740))},70,${0.8*Math.sin(q*Math.PI)})`; ctx.lineWidth=Math.max(0.6,s*0.025);
          ctx.beginPath(); ctx.moveTo(cx+Math.cos(an)*r2,cy+Math.sin(an)*r2); ctx.lineTo(cx+Math.cos(an)*r1,cy+Math.sin(an)*r1); ctx.stroke(); }
        ctx.restore();
      }
      // ---------- ⚫ khối cầu → nứt → vỡ ----------
      if(t>=T.sphA && t<T.boom){
        const a=_gpSS(T.sphA,T.sphB,t), q=_gpSS(T.sphB,T.boom,t);
        const Rr=sR*(1.15-0.15*_gpSS(T.sphA,T.sphB,t))*(1+0.04*q*Math.sin(lt*(0.8+1.2*q)));
        const jx=(Math.random()-0.5)*s*0.08*q, jy=(Math.random()-0.5)*s*0.08*q;
        _gpSphere(cx+jx,cy+jy,Rr,a,lt,q);
        _gpCracks(cx+jx,cy+jy,Rr,q,lt);
        for(let i=0;i<16;i++){ const an=i/16*6.283+lt*0.05*(i%2?1:-1), rr=Rr*(1.02+0.12*_gpH(i+1800));   // khói còn quấn quanh mặt cầu
          _gpSoul(i+90,cx+jx+Math.cos(an)*rr,cy+jy+Math.sin(an)*rr,s*0.32,an,a*0.5*(1-q*0.6)); }
      }
      if(rProg>0) _gpRitual(S.gx,rFy,s,rProg,rLit,lt,'front',rFl);
      if(t>=T.boom && t<T.boom+1.6){
        const e=t-T.boom;
        _gpFlash('255,60,50',0.5*(1-_gpSS(0,0.25,e)));
        ctx.save(); ctx.globalCompositeOperation='lighter';
        for(let i=0;i<18;i++){ const an=_gpH(i+1200)*6.283+e*0.25, L=sR*(3+5*_gpH(i+1210))*(0.35+0.65*Math.min(1,e*4)), w=0.04+0.07*_gpH(i+1220), al=(1-_gpSS(0.1,1.0,e))*0.55;
          const g=ctx.createLinearGradient(cx,cy,cx+Math.cos(an)*L,cy+Math.sin(an)*L); g.addColorStop(0,`rgba(255,110,80,${al})`); g.addColorStop(1,'rgba(255,0,0,0)');
          ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(cx+Math.cos(an-w)*L,cy+Math.sin(an-w)*L); ctx.lineTo(cx+Math.cos(an+w)*L,cy+Math.sin(an+w)*L); ctx.closePath(); ctx.fill(); }
        for(const [k,col,lw] of [[0,'255,40,40',0.12],[0.08,'255,160,120',0.04]]){ const q=Math.max(0,e-k)/0.7; if(q<=0||q>=1) continue;
          ctx.strokeStyle=`rgba(${col},${(1-q)*0.8})`; ctx.lineWidth=sR*lw*(1-q)*1.2; ctx.beginPath(); ctx.ellipse(cx,cy,sR*(1+5*q),sR*(0.85+4.2*q),0,0,Math.PI*2); ctx.stroke(); }
        ctx.restore();
        _gpLayer(()=>{ for(let i=0;i<36;i++){ const an=i/36*6.283+_gpH(i+1900)*0.3, rr=sR*(0.6+3.2*(1-Math.exp(-e*3))*(0.6+0.6*_gpH(i+1910)));
          _gpSoul(i+200,cx+Math.cos(an)*rr,cy+Math.sin(an)*rr*0.85,s*(0.4+0.6*e),an+e,0.85*(1-_gpSS(0.2,1.5,e))); } });
        const Rr=sR;
        for(const sh of _gpShards(Rr)){
          const sp=(sh.isOut?1.3:0.75)*(0.75+0.55*_gpH(sh.id+1100)), d=Rr*2.8*sp*(1-Math.exp(-e*3.2));
          const ox=cx+Math.cos(sh.am)*d, oy=cy+Math.sin(sh.am)*d+Rr*1.6*e*e, al=1-_gpSS(0.4,1.0,e); if(al<=0) continue;
          ctx.save(); ctx.globalAlpha=al; ctx.translate(ox+sh.ctr[0],oy+sh.ctr[1]); ctx.rotate((_gpH(sh.id+1110)-0.5)*7*(1-Math.exp(-e*2.5))); ctx.scale(1-0.3*Math.min(1,e),1-0.3*Math.min(1,e)); ctx.translate(-sh.ctr[0],-sh.ctr[1]);
          ctx.beginPath(); sh.poly.forEach((p,j)=>j?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.closePath();
          ctx.save(); ctx.clip(); _gpSphere(0,0,Rr,1,lt,1-_gpSS(0,0.5,e)); ctx.restore();
          ctx.beginPath(); sh.poly.forEach((p,j)=>j?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.closePath();   // (vẽ lại đường mảnh — _gpSphere vừa ghi đè path)
          ctx.globalCompositeOperation='lighter'; const ea=1-_gpSS(0,0.7,e);
          ctx.strokeStyle=`rgba(255,30,20,${0.22*ea})`; ctx.lineWidth=Math.max(2,s*0.12); ctx.stroke();
          ctx.strokeStyle=`rgba(255,90,60,${0.9*ea})`; ctx.lineWidth=Math.max(0.8,s*0.03); ctx.stroke();
          ctx.restore(); }
        ctx.save(); ctx.globalCompositeOperation='lighter';
        for(let i=0;i<46;i++){ const an=_gpH(i+2000)*6.283, v=sR*(2.5+4*_gpH(i+2010)), d=v*(1-Math.exp(-e*2.6)), al=1-_gpSS(0.3,1.3,e);
          const X=cx+Math.cos(an)*d, Y=cy+Math.sin(an)*d+sR*1.2*e*e, r=s*(0.03+0.03*_gpH(i+2020));
          ctx.fillStyle=`rgba(255,60,30,${al*0.3})`; ctx.beginPath(); ctx.arc(X,Y,r*3,0,Math.PI*2); ctx.fill();
          ctx.fillStyle=`rgba(255,${150+Math.round(90*_gpH(i+2030))},90,${al})`; ctx.beginPath(); ctx.arc(X,Y,r,0,Math.PI*2); ctx.fill(); }
        ctx.restore();
      }
      if(t>=T.hit && t<T.hit+0.35) _gpFlash('200,20,40',0.35*(1-(t-T.hit)/0.35));
      // ---------- ❤️ thanh máu + 🍳 (ẩn lúc biến hình, hiện lại khi đã là Evil Gary) ----------
      _gpHpBar(cx,cy,s,1-_gpSS(T.hit,T.hit+0.3,t)+_gpSS(T.boom+0.8,T.boom+1.3,t));
      _gpView=null;
    }},

  lightning:{ name:'Sét giáng', ic:'⚡', len:40, cls:'ov',
    params:[{k:'x',label:'X %',type:'num',def:50,min:0,max:100},{k:'y',label:'Y %',type:'num',def:50,min:0,max:100},
            {k:'col',label:'Màu',type:'sel',def:'do',opts:[['do','Đỏ'],['tim','Tím'],['vang','Vàng']]}],
    draw(c,lt,u){
      const x=_scX(c.p.x), y=_scY(c.p.y);
      const C={do:['#4a0000','#b71c1c','#ff8a80'],tim:['#2a0044','#7b1fa2','#e1bee7'],vang:['#4a3800','#ffb300','#fff8e1']}[c.p.col]||['#4a0000','#b71c1c','#ff8a80'];
      const fl=u<0.14 ? 1 : Math.max(0,1-(u-0.14)/0.86);        // loé rồi tắt dần
      const seg=13;
      ctx.save(); ctx.globalAlpha=fl; ctx.lineCap='round'; ctx.lineJoin='round';
      for(let k=0;k<3;k++){
        ctx.strokeStyle=C[k]; ctx.lineWidth=[15,7,2.6][k];
        if(k===2){ ctx.globalCompositeOperation='lighter'; }
        ctx.beginPath(); ctx.moveTo(x,0);
        for(let i=1;i<=seg;i++){
          const p=i/seg;
          const jx=(_scSeed(c.id,i)-0.5)*W*0.09*(1-p)*(1+Math.sin(lt*0.5+i)*0.25);
          ctx.lineTo(x+jx, y*p);
        }
        ctx.stroke();
      }
      // loé sáng cả sàn ngay khoảnh khắc giáng
      if(u<0.1){ ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=(1-u/0.1)*0.30; ctx.fillStyle=C[2]; ctx.fillRect(0,0,W,H); }
      ctx.restore();
    }},

  vfx:{ name:'VFX từ kho', ic:'🎞️', len:26, cls:'ov',
    params:[{k:'name',label:'Tên VFX',type:'vfx',def:''},{k:'x',label:'X %',type:'num',def:50,min:0,max:100},
            {k:'y',label:'Y %',type:'num',def:50,min:0,max:100},{k:'size',label:'Cỡ %',type:'num',def:60,min:5,max:300},
            {k:'ang',label:'Góc °',type:'num',def:0,min:-180,max:180},{k:'loop',label:'Lặp',type:'sel',def:'0',opts:[['0','Không'],['1','Có']]}],
    draw(c,lt,u){
      const im=getLibVfxImg(c.p.name); if(!im||!im.complete||!im.naturalWidth) return;
      const cols=im._cols||Math.max(1,Math.round(im.naturalWidth/(im.naturalHeight||1))), rows=im._rows||1;
      const frames=im._frames||(cols*rows);
      const fw=Math.round(im.naturalWidth/cols), fh=Math.round(im.naturalHeight/rows);
      let f=Math.floor((c.p.loop==='1' ? (u*frames*3)%frames : u*frames));
      f=Math.max(0,Math.min(frames-1,f));
      const sx=(f%cols)*fw, sy=Math.floor(f/cols)*fh;
      const dw=W*(c.p.size/100), dh=dw*(fh/fw);
      ctx.save();
      ctx.translate(_scX(c.p.x),_scY(c.p.y)); ctx.rotate(c.p.ang*Math.PI/180);
      if(im._additive) ctx.globalCompositeOperation='lighter';
      ctx.drawImage(im, sx,sy,fw,fh, -dw/2,-dh/2, dw,dh);
      ctx.restore();
    }},

  shatter:{ name:'Vỡ tan', ic:'💥', len:120, cls:'ov',
    params:[{k:'who',label:'Diễn viên',type:'actor',def:''},{k:'suck',label:'Hút vào tâm',type:'sel',def:'1',opts:[['1','Có'],['0','Không']]},
            {k:'n',label:'Số mảnh',type:'num',def:44,min:6,max:120}],
    draw(c,lt,u){
      const a=SCENE.actors.find(x=>x.id===c.p.who); if(!a) return;
      const im=_scImg(a.rosterIdx); if(!im||!im.complete||!im.naturalWidth) return;
      const st=_scActorAt(a,c.t0);                              // vỡ tại chỗ nó đứng LÚC BẮT ĐẦU vỡ
      const cr=im._crop||(im._crop=computeCropBox(im));
      const sw=cr?cr.sw:im.naturalWidth, sh=cr?cr.sh:im.naturalHeight, sx0=cr?cr.sx:0, sy0=cr?cr.sy:0;
      const S=st.size, G=Math.max(2,Math.round(Math.sqrt(c.p.n)));
      const msk=_stickerMask(im);
      ctx.save();
      for(let gy=0;gy<G;gy++) for(let gx=0;gx<G;gx++){
        const i=gy*G+gx;
        const ang=_scSeed(c.id,i)*Math.PI*2, sp=(0.5+_scSeed(c.id,i+77))*S*0.055;
        let px=st.x+(gx/G-0.5+0.5/G)*S, py=st.y+(gy/G-0.5+0.5/G)*S;
        px+=Math.cos(ang)*sp*lt; py+=Math.sin(ang)*sp*lt + 0.06*lt*lt*0.35;
        if(c.p.suck==='1'){                                     // nửa sau bị hút ngược vào tâm sàn
          const k=Math.max(0,(u-0.42)/0.58); const e=k*k;
          px+=(W/2-px)*e; py+=(H/2-py)*e;
        }
        const al=Math.max(0,1-u*(c.p.suck==='1'?1.05:0.85));
        if(al<=0.02) continue;
        ctx.globalAlpha=al;
        ctx.save(); ctx.translate(px,py); ctx.rotate(ang*0.6+lt*0.05*(i%2?1:-1));
        ctx.drawImage(msk, sx0+gx*sw/G, sy0+gy*sh/G, sw/G, sh/G, -S/G/2,-S/G/2, S/G,S/G);
        ctx.restore();
      }
      ctx.restore();
    }},

  move:{ name:'Đi tới', ic:'🚶', len:90, cls:'act',
    params:[{k:'who',label:'Diễn viên',type:'actor',def:''},{k:'x',label:'Đích X %',type:'num',def:50,min:0,max:100},
            {k:'y',label:'Đích Y %',type:'num',def:50,min:0,max:100},
            {k:'gait',label:'Dáng đi',type:'sel',def:'hop',opts:[['hop','Nhún nhảy'],['flat','Trượt thẳng']]}],
    draw(){}},

  scale:{ name:'Phóng / Thu', ic:'🔍', len:60, cls:'act',
    params:[{k:'who',label:'Diễn viên',type:'actor',def:''},{k:'to',label:'Cỡ đích',type:'num',def:150,min:8,max:600}],
    draw(){}},

  rotate:{ name:'Xoay', ic:'🔄', len:60, cls:'act',
    params:[{k:'who',label:'Diễn viên',type:'actor',def:''},{k:'to',label:'Góc đích °',type:'num',def:360,min:-1440,max:1440}],
    draw(){}},

  fade:{ name:'Hiện / Mờ', ic:'🌫️', len:60, cls:'act',
    params:[{k:'who',label:'Diễn viên',type:'actor',def:''},{k:'to',label:'Độ mờ đích %',type:'num',def:0,min:0,max:100}],
    draw(){}},

  pose:{ name:'Đổi pose', ic:'🧍', len:60, cls:'act',
    params:[{k:'who',label:'Diễn viên',type:'actor',def:''},{k:'slot',label:'Ô ảnh',type:'sel',def:'1',opts:[['1','Phụ 1'],['2','Phụ 2'],['3','Phụ 3'],['0','Avatar chính']]}],
    draw(){}},

  stagelights:{ name:'Đèn sân khấu quét', ic:'🔦', len:300, cls:'ov',
    // Chùm sáng hình nón từ giàn đèn quét qua lại trên đầu khán giả.
    params:[{k:'n',label:'Số chùm',type:'num',def:6,min:1,max:14},
            {k:'y',label:'Gốc đèn Y %',type:'num',def:14,min:0,max:60},
            {k:'len',label:'Dài chùm %',type:'num',def:80,min:20,max:140},
            {k:'toc',label:'Tốc quét',type:'num',def:100,min:10,max:400}],
    draw(c,lt,u){
      const y0=_scY(c.p.y), L=H*(c.p.len/100);
      const mau=['#ff3b6b','#ffd54f','#4fc3ff','#7cff6b','#c86bff','#ff8a3d'];
      ctx.save(); ctx.globalCompositeOperation='lighter';
      const N=Math.max(1,c.p.n|0);
      for(let i=0;i<N;i++){
        const x0=W*(0.08+0.84*(i+0.5)/N);
        const ph=lt*(c.p.toc/100)*0.022 + i*1.9;
        const ang=Math.PI/2 + Math.sin(ph)*0.55;
        const hw=W*0.055*(0.75+0.25*Math.sin(ph*2.3+i));
        const ex=x0+Math.cos(ang)*L, ey=y0+Math.sin(ang)*L;
        const g=ctx.createLinearGradient(x0,y0,ex,ey);
        const col=mau[i%mau.length];
        g.addColorStop(0,col+'cc'); g.addColorStop(0.55,col+'44'); g.addColorStop(1,'rgba(0,0,0,0)');
        ctx.fillStyle=g;
        const nx=-Math.sin(ang), ny=Math.cos(ang);
        ctx.beginPath(); ctx.moveTo(x0,y0);
        ctx.lineTo(ex+nx*hw, ey+ny*hw); ctx.lineTo(ex-nx*hw, ey-ny*hw);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }},

  crowd:{ name:'Biển khán giả', ic:'🙌', len:300, cls:'ov',
    // Đám đông bóng đen kín nửa dưới màn: nhấp nhô theo nhạc, thỉnh thoảng giơ tay.
    params:[{k:'n',label:'Số người',type:'num',def:70,min:8,max:200},
            {k:'y',label:'Mép trên %',type:'num',def:62,min:20,max:95},
            {k:'size',label:'Cỡ đầu %',type:'num',def:100,min:30,max:250},
            {k:'col',label:'Màu bóng',type:'color',def:'#0a0206'},
            {k:'rim',label:'Màu viền lửa',type:'color',def:'#ff6a1a'}],
    draw(c,lt,u){
      const y0=_scY(c.y===undefined?c.p.y:c.p.y);
      const N=Math.max(1,c.p.n|0);
      ctx.save();
      for(let i=0;i<N;i++){
        const r1=_scSeed(c.id,i*3+1), r2=_scSeed(c.id,i*3+2), r3=_scSeed(c.id,i*3+3);
        const hang=Math.floor(i/Math.ceil(N/5));              // 5 hàng, hàng sau nhỏ và cao hơn
        const sau=hang/5;
        const R=W*0.032*(c.p.size/100)*(1-sau*0.42);
        const x=W*(-0.05+1.10*r1);
        const y=y0+(H-y0)*(0.06+0.86*(1-sau))*0.78 - R*0.4 + Math.sin(lt*0.11+r2*9)*R*0.28;
        ctx.globalAlpha=0.55+0.45*(1-sau);
        // viền lửa hắt sau lưng
        ctx.fillStyle=c.p.rim; ctx.globalAlpha*=0.5;
        ctx.beginPath(); ctx.arc(x,y-R*0.12,R*1.18,0,Math.PI*2); ctx.fill();
        ctx.globalAlpha=0.55+0.45*(1-sau);
        ctx.fillStyle=c.p.col;
        ctx.beginPath(); ctx.arc(x,y,R,0,Math.PI*2); ctx.fill();          // đầu
        ctx.beginPath(); ctx.ellipse(x,y+R*1.9,R*1.25,R*1.5,0,Math.PI,0); ctx.fill();  // vai
        if(r3>0.55){                                                       // giơ tay
          const sw=Math.max(1.2,R*0.30), ph=Math.sin(lt*0.16+r3*11);
          ctx.strokeStyle=c.p.col; ctx.lineWidth=sw; ctx.lineCap='round';
          ctx.beginPath(); ctx.moveTo(x-R*0.75,y+R*0.9);
          ctx.lineTo(x-R*1.25, y-R*(1.5+0.5*ph)); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(x+R*0.75,y+R*0.9);
          ctx.lineTo(x+R*1.25, y-R*(1.5-0.5*ph)); ctx.stroke();
        }
      }
      ctx.restore();
    }},

  hellfire:{ name:'Biển lửa', ic:'🔥', len:300, cls:'fl',
    // Lửa cháy khắp nơi: nền đỏ rực + nhiều cột lửa bập bùng rải khắp bề ngang.
    params:[{k:'n',label:'Số cột lửa',type:'num',def:14,min:2,max:40},
            {k:'y',label:'Chân lửa %',type:'num',def:96,min:30,max:100},
            {k:'h',label:'Cao ngọn %',type:'num',def:34,min:5,max:100},
            {k:'col',label:'Màu lửa',type:'color',def:'#ff7a18'}],
    draw(c,lt,u){
      const yb=_scY(c.p.y), hh=H*(c.p.h/100);
      ctx.save();
      { const g=ctx.createLinearGradient(0,yb,0,yb-hh*2.2);
        g.addColorStop(0,c.p.col+'aa'); g.addColorStop(0.45,'#7a1a0055'); g.addColorStop(1,'rgba(0,0,0,0)');
        ctx.fillStyle=g; ctx.fillRect(0,yb-hh*2.2,W,hh*2.2+4); }
      ctx.globalCompositeOperation='lighter';
      const N=Math.max(1,c.p.n|0);
      for(let i=0;i<N;i++){
        const r1=_scSeed(c.id,i*2+1), r2=_scSeed(c.id,i*2+2);
        const x=W*(0.02+0.96*(i+0.5)/N)+Math.sin(lt*0.05+r1*8)*W*0.012;
        const fl=0.55+0.45*Math.sin(lt*0.17+r2*13);
        const ht=hh*(0.45+0.75*r1)*fl, wd=W*0.030*(0.7+0.7*r2);
        const g=ctx.createLinearGradient(x,yb,x,yb-ht);
        g.addColorStop(0,'#fff3c4'); g.addColorStop(0.35,c.p.col); g.addColorStop(1,'rgba(120,10,0,0)');
        ctx.fillStyle=g;
        ctx.beginPath(); ctx.moveTo(x-wd,yb);
        ctx.quadraticCurveTo(x-wd*0.5, yb-ht*0.55, x, yb-ht);
        ctx.quadraticCurveTo(x+wd*0.5, yb-ht*0.55, x+wd, yb);
        ctx.closePath(); ctx.fill();
      }
      ctx.globalCompositeOperation='source-over';
      ctx.restore();
    }},

  discolight:{ name:'Đèn disco rọi xuống', ic:'🪩', len:300, cls:'fl',
    // Nhiều tia sáng đổi màu hội tụ từ 1 điểm TRÊN CAO rọi thẳng xuống 1 vị trí (DJ/nhân vật).
    params:[{k:'x',label:'Đích X %',type:'num',def:50,min:0,max:100},
            {k:'y',label:'Đích Y %',type:'num',def:45,min:0,max:100},
            {k:'srcY',label:'Nguồn sáng Y %',type:'num',def:-8,min:-20,max:40},
            {k:'n',label:'Số tia',type:'num',def:6,min:1,max:14},
            {k:'spread',label:'Độ xoè %',type:'num',def:26,min:2,max:80},
            {k:'toc',label:'Tốc xoay',type:'num',def:100,min:5,max:400}],
    draw(c,lt,u){
      const tx=_scX(c.p.x), ty=_scY(c.p.y), sy=_scY(c.p.srcY);
      const mau=['#ff3b6b','#ffd54f','#4fc3ff','#7cff6b','#c86bff','#ff8a3d'];
      ctx.save(); ctx.globalCompositeOperation='lighter';
      const N=Math.max(1,c.p.n|0);
      const spr=W*(c.p.spread/100);
      for(let i=0;i<N;i++){
        const ph=lt*(c.p.toc/100)*0.05 + i*(Math.PI*2/N);
        const sx=tx+Math.cos(ph)*spr*0.35;                 // nguồn sáng hơi lắc quanh tâm trên cao
        const hw=Math.max(2, spr*(0.22+0.10*Math.sin(ph*1.7)));
        const col=mau[i%mau.length];
        const g=ctx.createLinearGradient(sx,sy,tx,ty);
        g.addColorStop(0,col+'00'); g.addColorStop(0.5,col+'55'); g.addColorStop(1,col+'cc');
        const dx=tx-sx, dy=ty-sy, dl=Math.hypot(dx,dy)||1, ux=-dy/dl, uy=dx/dl;
        ctx.fillStyle=g;
        ctx.beginPath();
        ctx.moveTo(sx-ux*hw*0.15, sy-uy*hw*0.15);
        ctx.lineTo(sx+ux*hw*0.15, sy+uy*hw*0.15);
        ctx.lineTo(tx+ux*hw, ty+uy*hw);
        ctx.lineTo(tx-ux*hw, ty-uy*hw);
        ctx.closePath(); ctx.fill();
      }
      // đốm sáng nhỏ dưới CHÂN đích (sàn) — không to đè hẳn lên người, chỉ như vệt sáng rọi xuống nền
      const gg=ctx.createRadialGradient(tx,ty,0,tx,ty,W*0.05);
      gg.addColorStop(0,'rgba(255,255,255,0.45)'); gg.addColorStop(1,'rgba(255,255,255,0)');
      ctx.fillStyle=gg; ctx.beginPath(); ctx.arc(tx,ty,W*0.05,0,Math.PI*2); ctx.fill();
      ctx.restore();
    }},

  firegate:{ name:'Cổng lửa (mở dọc)', ic:'🔥', len:240, cls:'ov',
    // Khe dọc mở ra y như con mắt nhưng xoay 90°: hé thành 1 vệt dọc rồi phình ngang, bên trong là lửa.
    params:[{k:'x',label:'X %',type:'num',def:50,min:0,max:100},{k:'y',label:'Y %',type:'num',def:44,min:0,max:100},
            {k:'h',label:'Cao %',type:'num',def:66,min:10,max:140},
            {k:'hold',label:'Giữ mở %',type:'num',def:52,min:0,max:92},
            {k:'col',label:'Màu lửa',type:'color',def:'#ff7a18'}],
    draw(c,lt,u){
      const cx=_scX(c.p.x), cy=_scY(c.p.y), hh=H*(c.p.h/100)/2;
      const _h=c.p.hold/100, _m=Math.max(0.04,(1-_h)/2);
      const k=u<_m ? u/_m : (u>1-_m ? (1-u)/_m : 1);          // 0→1→0
      const hw=Math.max(0.6, hh*0.46*k);
      // hình con mắt DỌC: 2 cung phình sang trái/phải, chụm ở đỉnh và đáy
      const _duong=(g)=>{ g.beginPath(); g.moveTo(cx,cy-hh);
        g.quadraticCurveTo(cx+hw, cy, cx, cy+hh);
        g.quadraticCurveTo(cx-hw, cy, cx, cy-hh); g.closePath(); };
      ctx.save();
      // quầng lửa hắt ra ngoài
      { const g=ctx.createRadialGradient(cx,cy,2,cx,cy,hh*0.9);
        g.addColorStop(0, c.p.col+'cc'); g.addColorStop(0.45, c.p.col+'44'); g.addColorStop(1,'rgba(0,0,0,0)');
        ctx.globalAlpha=0.55*k; ctx.fillStyle=g;
        ctx.beginPath(); ctx.ellipse(cx,cy,hh*0.9,hh*1.02,0,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1; }
      // ruột: lửa
      _duong(ctx); ctx.save(); ctx.clip();
      { const g=ctx.createLinearGradient(0,cy+hh,0,cy-hh);
        g.addColorStop(0,'#3d0b00'); g.addColorStop(0.35,'#c33000');
        g.addColorStop(0.72,c.p.col); g.addColorStop(1,'#fff3c4');
        ctx.fillStyle=g; ctx.fillRect(cx-hw*1.2, cy-hh, hw*2.4, hh*2); }
      // lưỡi lửa liếm lên, nhấp nháy theo thời gian
      ctx.globalCompositeOperation='lighter';
      for(let i=0;i<7;i++){
        const ph=lt*0.09 + i*1.7;
        const lx=cx + Math.sin(ph*0.7+i)*hw*0.55;
        const ly=cy + hh*0.85 - ((ph*7)%(hh*1.9));
        const lr=hw*(0.30+0.22*Math.sin(ph+i));
        const g=ctx.createRadialGradient(lx,ly,0,lx,ly,Math.max(1,lr*2.2));
        g.addColorStop(0,'#fff0b0'); g.addColorStop(0.4,c.p.col+'aa'); g.addColorStop(1,'rgba(0,0,0,0)');
        ctx.fillStyle=g; ctx.beginPath(); ctx.arc(lx,ly,Math.max(1,lr*2.2),0,Math.PI*2); ctx.fill();
      }
      ctx.globalCompositeOperation='source-over';
      ctx.restore();
      // viền trắng nóng
      _duong(ctx);
      ctx.strokeStyle='#fff3c4'; ctx.lineWidth=Math.max(1, hh*0.018);
      ctx.shadowColor=c.p.col; ctx.shadowBlur=hh*0.20; ctx.stroke(); ctx.shadowBlur=0;
      ctx.restore();
    }},

  bridge:{ name:'Cầu qua vực (linh hồn)', ic:'🌉', len:420, cls:'fl',
    // Cầu đá hẹp bắc qua vực thẳm, phối cảnh 1 điểm tụ y hệt Hành lang 3D nhưng chỉ có 1 dải hẹp
    // ở giữa là mặt cầu — 2 bên là vực trống, có lửa cháy dưới đáy và linh hồn lập lờ bay lên.
    params:[{k:'speed',label:'Tốc đi',type:'num',def:100,min:10,max:400},
            {k:'vy',label:'Điểm tụ Y %',type:'num',def:46,min:20,max:80},
            {k:'col',label:'Màu cầu',type:'color',def:'#3a3a44'},
            {k:'glow',label:'Ánh lửa vực',type:'color',def:'#ff5a1a'},
            {k:'souls',label:'Số linh hồn',type:'num',def:24,min:0,max:80}],
    draw(c,lt,u){
      const vx=W/2, vy=_scY(c.p.vy);
      const off=((lt*(c.p.speed/100)/60)%1+1)%1;
      const _hh=z=>H*0.95/z, _bw=z=>W*0.15/z;          // mặt cầu HẸP hơn hành lang nhiều — 2 bên trống là vực
      const _m=(hex,k)=>{ const n=parseInt(hex.slice(1),16);
        const r=Math.round((n>>16&255)*k), g=Math.round((n>>8&255)*k), b=Math.round((n&255)*k);
        return `rgb(${r},${g},${b})`; };
      ctx.save();
      // nền vực: đỏ rực dưới đáy, tối dần lên chân trời
      { const g=ctx.createLinearGradient(0,vy,0,H);
        g.addColorStop(0,'#080304'); g.addColorStop(1,c.p.glow+'55');
        ctx.fillStyle=g; _scFillAll(); }
      // ── LINH HỒN bay lên trong vực, rải cả 2 bên cầu ──
      ctx.globalCompositeOperation='lighter';
      const NS=Math.max(0,c.p.souls|0);
      for(let i=0;i<NS;i++){
        const r1=_scSeed(c.id,i*4+1), r2=_scSeed(c.id,i*4+2), r3=_scSeed(c.id,i*4+3), r4=_scSeed(c.id,i*4+4);
        const side = i%2===0 ? -1 : 1;
        const z = 1 + r1*7;
        const xBase = vx + side*(_bw(z)*1.6 + r2*W*0.30);
        const yCyc = ((lt*0.010*(0.5+r3) + r4)%1);
        const y = H*1.05 - yCyc*(H-vy)*1.05;              // trôi từ đáy vực lên gần chân trời rồi lặp lại
        const al = Math.min(1,yCyc*3) * Math.min(1,(1-yCyc)*2.2) * (0.32+0.38*r1);
        if(al<=0.02) continue;
        const R=Math.max(2, 9*(1-Math.min(1,z/9)));
        const sway=Math.sin(lt*0.03+r2*9)*R*1.6;
        const gg=ctx.createRadialGradient(xBase+sway,y,0,xBase+sway,y,R*2.6);
        gg.addColorStop(0,`rgba(210,235,255,${al})`); gg.addColorStop(0.5,`rgba(120,170,255,${al*0.5})`); gg.addColorStop(1,'rgba(0,0,0,0)');
        ctx.fillStyle=gg;
        ctx.beginPath(); ctx.ellipse(xBase+sway,y, R*1.1, R*2.6, 0,0,Math.PI*2); ctx.fill();
      }
      ctx.globalCompositeOperation='source-over';
      // ── LỬA cháy dưới rìa cầu 2 bên (gần, dễ thấy) ──
      const _flame=(fx,fw)=>{
        ctx.save(); ctx.globalCompositeOperation='lighter';
        const fy=vy+_hh(1);
        for(let k=0;k<6;k++){
          const rr=_scSeed(c.id, 900+k*3), rr2=_scSeed(c.id,940+k*3);
          const x=fx+(rr-0.5)*fw;
          const fl=0.5+0.5*Math.sin(lt*0.15+rr2*12);
          const ht=H*0.11*fl;
          const g=ctx.createLinearGradient(x,fy,x,fy-ht);
          g.addColorStop(0,'#fff3c4'); g.addColorStop(0.4,c.p.glow); g.addColorStop(1,'rgba(255,80,0,0)');
          ctx.fillStyle=g;
          ctx.beginPath(); ctx.moveTo(x-7,fy); ctx.quadraticCurveTo(x,fy-ht,x+7,fy); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      };
      _flame(vx-_bw(1)*2.0, W*0.12);
      _flame(vx+_bw(1)*2.0, W*0.12);
      // ── CẦU: dải đá hẹp thu dần về điểm tụ, có gân ván ngang ──
      const _quad=(x1,y1,x2,y2,x3,y3,x4,y4,fill)=>{
        ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.lineTo(x3,y3); ctx.lineTo(x4,y4); ctx.closePath();
        ctx.fillStyle=fill; ctx.fill();
      };
      const N=11;
      for(let i=N;i>=1;i--){
        const z1=i-off, z2=z1+1;
        if(z1<=0.12) continue;
        const y1=vy+_hh(z1), y2=vy+_hh(z2);
        const w1=_bw(z1), w2=_bw(z2);
        const s1=Math.max(0,Math.min(1,1-(z1-1)/N));
        _quad(vx-w1,y1, vx-w2,y2, vx+w2,y2, vx+w1,y1, _m(c.p.col,0.28+0.72*s1));
        ctx.strokeStyle=_m('#15151b',0.4+0.6*s1); ctx.lineWidth=Math.max(1,3/z1);
        ctx.beginPath(); ctx.moveTo(vx-w2,y2); ctx.lineTo(vx+w2,y2); ctx.stroke();  // gân ván ngang
        // lan can 2 ben
        ctx.strokeStyle=_m('#1c1c22',0.5+0.5*s1); ctx.lineWidth=Math.max(1,4/z1);
        ctx.beginPath(); ctx.moveTo(vx-w1,y1); ctx.lineTo(vx-w2,y2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(vx+w1,y1); ctx.lineTo(vx+w2,y2); ctx.stroke();
      }
      ctx.restore();
    }},

  corridor:{ name:'Hành lang 3D', ic:'🕳', len:420, cls:'fl',
    // Phối cảnh 1 điểm tụ: mọi thứ quy về 1 điểm giữa màn, các "lát cắt" hành lang trôi từ xa
    // về phía người xem → cảm giác đang đi sâu vào trong. Cửa nằm trên 2 vách, lùi dần theo chiều sâu.
    params:[{k:'speed',label:'Tốc đi',type:'num',def:100,min:10,max:400},
            {k:'vy',label:'Điểm tụ Y %',type:'num',def:46,min:20,max:80},
            {k:'col',label:'Màu vách',type:'color',def:'#4a2f1c'},
            {k:'glow',label:'Ánh lửa',type:'color',def:'#ff8a3d'},
            {k:'doors',label:'Cách mấy lát 1 cửa',type:'num',def:2,min:1,max:6}],
    draw(c,lt,u){
      const vx=W/2, vy=_scY(c.p.vy);
      const N=11, off=((lt*(c.p.speed/100)/60)%1+1)%1;
      const _hw=z=>W*1.05/z, _hh=z=>H*0.95/z;
      ctx.save();
      // sàn + trần: tô tối dần về phía điểm tụ
      { const g=ctx.createRadialGradient(vx,vy,2,vx,vy,W*0.9);
        g.addColorStop(0,c.p.glow); g.addColorStop(0.18,'#2a1206'); g.addColorStop(1,'#000');
        ctx.fillStyle=g; _scFillAll(); }
      const _quad=(x1,y1,x2,y2,x3,y3,x4,y4,fill,stroke,lw)=>{
        ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.lineTo(x3,y3); ctx.lineTo(x4,y4); ctx.closePath();
        if(fill){ ctx.fillStyle=fill; ctx.fill(); }
        if(stroke){ ctx.strokeStyle=stroke; ctx.lineWidth=lw||1; ctx.stroke(); }
      };
      for(let i=N;i>=1;i--){
        const z1=i-off, z2=z1+1;
        if(z1<=0.12) continue;
        const w1=_hw(z1), h1=_hh(z1), w2=_hw(z2), h2=_hh(z2);
        const s1=Math.max(0,Math.min(1,1-(z1-1)/N));      // càng gần càng sáng
        const _m=(hex,k)=>{ const n=parseInt(hex.slice(1),16);
          const r=Math.round((n>>16&255)*k), g=Math.round((n>>8&255)*k), b=Math.round((n&255)*k);
          return `rgb(${r},${g},${b})`; };
        const _c=_m(c.p.col, 0.22+0.78*s1);
        // vách TRÁI và PHẢI của đoạn giữa 2 lát
        _quad(vx-w1,vy-h1, vx-w2,vy-h2, vx-w2,vy+h2, vx-w1,vy+h1, _c, null);
        _quad(vx+w1,vy-h1, vx+w2,vy-h2, vx+w2,vy+h2, vx+w1,vy+h1, _c, null);
        // gân đá ngăn giữa các đoạn
        ctx.strokeStyle=_m('#1a0f08', 0.4+0.6*s1); ctx.lineWidth=Math.max(1,3/z1);
        ctx.beginPath(); ctx.rect(vx-w1,vy-h1,w1*2,h1*2); ctx.stroke();
        // CỬA trên 2 vách
        if(i%Math.max(1,c.p.doors|0)===0){
          const dy1a=vy+h1*0.10, dy1b=vy+h1*0.92, dy2a=vy+h2*0.10, dy2b=vy+h2*0.92;
          const dCol=_m('#2a1a10', 0.30+0.70*s1);
          _quad(vx-w1,dy1a, vx-w2,dy2a, vx-w2,dy2b, vx-w1,dy1b, dCol, _m('#c9a227',0.25+0.75*s1), Math.max(0.6,2/z1));
          _quad(vx+w1,dy1a, vx+w2,dy2a, vx+w2,dy2b, vx+w1,dy1b, dCol, _m('#c9a227',0.25+0.75*s1), Math.max(0.6,2/z1));
        }
      }
      ctx.restore();
    }},

  doorpush:{ name:'Đẩy cửa vào', ic:'🚪', len:200, cls:'ov',
    // Cánh cửa ở cuối hành lang: tiến lại gần (to dần) rồi TÁCH ĐÔI mở ra, ánh sáng bên trong tràn ra.
    params:[{k:'vy',label:'Tâm Y %',type:'num',def:46,min:20,max:80},
            {k:'approach',label:'Tiến lại %',type:'num',def:45,min:10,max:90},
            {k:'light',label:'Màu ánh sáng',type:'color',def:'#ffd54f'}],
    draw(c,lt,u){
      const vx=W/2, vy=_scY(c.p.vy);
      const _ap=Math.max(0.05,c.p.approach/100);
      const k=Math.min(1,u/_ap);                    // 0→1: cửa tiến lại gần
      const o=u<=_ap ? 0 : (u-_ap)/(1-_ap);         // 0→1: 2 cánh tách ra
      const hw=(W*0.06+W*0.44*k), hh=(H*0.09+H*0.52*k);
      ctx.save();
      // ánh sáng bên trong hắt ra khi cửa hé
      if(o>0){
        const g=ctx.createRadialGradient(vx,vy,2,vx,vy,hw*2.4);
        g.addColorStop(0,c.p.light); g.addColorStop(0.35,c.p.light+'88'); g.addColorStop(1,'rgba(0,0,0,0)');
        ctx.globalAlpha=Math.min(1,o*1.4); ctx.fillStyle=g;
        ctx.fillRect(vx-hw*2.4,vy-hh*2.4,hw*4.8,hh*4.8); ctx.globalAlpha=1;
      }
      // khung cửa đá
      ctx.fillStyle='#241710';
      ctx.fillRect(vx-hw*1.16, vy-hh*1.10, hw*2.32, hh*2.20);
      // 2 cánh trượt ra 2 bên
      const _canh=(dir)=>{
        const x0=vx+dir*hw*o;
        ctx.save(); ctx.beginPath(); ctx.rect(vx-hw,vy-hh,hw*2,hh*2); ctx.clip();
        ctx.fillStyle='#4a2f1c'; ctx.fillRect(x0+(dir<0?-hw:0), vy-hh, hw, hh*2);
        ctx.strokeStyle='#2b1a10'; ctx.lineWidth=Math.max(1,hw*0.03);
        for(let i=1;i<3;i++){ const x=x0+(dir<0?-hw:0)+hw*i/3;
          ctx.beginPath(); ctx.moveTo(x,vy-hh*0.9); ctx.lineTo(x,vy+hh*0.9); ctx.stroke(); }
        ctx.fillStyle='#c9a227';
        ctx.beginPath(); ctx.arc(x0+dir*hw*0.12, vy, Math.max(1.5,hw*0.05), 0, Math.PI*2); ctx.fill();
        ctx.restore();
      };
      _canh(-1); _canh(1);
      ctx.restore();
    }},

  portal:{ name:'Cổng không gian', ic:'🌀', len:180, cls:'ov',
    params:[{k:'x',label:'X %',type:'num',def:50,min:0,max:100},{k:'y',label:'Y %',type:'num',def:50,min:0,max:100},
            {k:'size',label:'Cỡ %',type:'num',def:60,min:5,max:200},
            {k:'col',label:'Màu',type:'color',def:'#8e5bff'},
            {k:'hold',label:'Giữ mở %',type:'num',def:50,min:0,max:90}],
    draw(c,lt,u){
      const cx=_scX(c.p.x), cy=_scY(c.p.y);
      const R=W*(c.p.size/100)/2;
      // mở ra từ 1 vệt ngang → giữ → khép lại thành vệt rồi tắt
      const _h=c.p.hold/100, _m=(1-_h)/2;
      const k = u<_m ? u/_m : (u>1-_m ? (1-u)/_m : 1);      // 0→1→0
      const ky=Math.max(0.02, k), kx=Math.max(0.15, Math.pow(k,0.35));
      ctx.save();
      ctx.translate(cx,cy);
      ctx.scale(kx, ky);
      const g=ctx.createRadialGradient(0,0,R*0.05,0,0,R);
      g.addColorStop(0,'#ffffff'); g.addColorStop(0.28,c.p.col);
      g.addColorStop(0.72,c.p.col+'55'); g.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,R,0,Math.PI*2); ctx.fill();
      // xoáy: mấy cung tròn quay quanh miệng cổng
      ctx.strokeStyle=c.p.col; ctx.lineWidth=Math.max(1.5,R*0.045); ctx.globalAlpha=0.85;
      for(let i=0;i<5;i++){
        const a0=lt*0.055 + i*Math.PI*0.4;
        ctx.beginPath(); ctx.arc(0,0,R*(0.34+i*0.13), a0, a0+Math.PI*0.85); ctx.stroke();
      }
      ctx.globalAlpha=1;
      ctx.strokeStyle='#ffffff'; ctx.lineWidth=Math.max(1,R*0.02);
      ctx.beginPath(); ctx.arc(0,0,R*0.99,0,Math.PI*2); ctx.stroke();
      ctx.restore();
    }},

  suck:{ name:'Bị hút vào', ic:'🌪️', len:150, cls:'act',
    params:[{k:'who',label:'Diễn viên',type:'actor',def:''},
            {k:'x',label:'Tâm X %',type:'num',def:50,min:0,max:100},
            {k:'y',label:'Tâm Y %',type:'num',def:50,min:0,max:100},
            {k:'turns',label:'Số vòng xoáy',type:'num',def:3,min:0,max:12}],
    draw(){}},

  bg:{ name:'Đổi nền', ic:'🎨', len:60, cls:'bg',   // cls 'bg' → vòng vẽ thường bỏ qua, nền được xử lý riêng trước mọi thứ
    params:[{k:'kind',label:'Nền',type:'sel',def:'black',opts:SC_BG_KINDS},
            {k:'fade',label:'Mờ chồng (tick)',type:'num',def:30,min:1,max:180}],
    draw(){}},

  shake:{ name:'Rung màn', ic:'📳', len:24, cls:'ov',
    params:[{k:'str',label:'Mạnh',type:'num',def:16,min:1,max:40}],
    draw(c,lt,u){ if(lt===0||(c._last!==lt-1&&lt<3)) addShake(c.p.str, c.len); c._last=lt; }},

  flash:{ name:'Chớp màn', ic:'⚪', len:16, cls:'ov',
    params:[{k:'col',label:'Màu',type:'color',def:'#ffffff'},{k:'a',label:'Độ đậm %',type:'num',def:70,min:5,max:100}],
    draw(c,lt,u){ ctx.save(); ctx.globalAlpha=(1-u)*(c.p.a/100); ctx.fillStyle=c.p.col; _scFillAll(); ctx.restore(); }},

  dark:{ name:'Tối sàn', ic:'🌑', len:90, cls:'fl',
    params:[{k:'a',label:'Tối tới %',type:'num',def:80,min:0,max:100},{k:'fade',label:'Chuyển %',type:'num',def:30,min:0,max:100}],
    draw(c,lt,u){ const f=c.p.fade/100; const k=f<=0?1:Math.min(1,u/f)*(u>1-f?Math.max(0,(1-u)/f):1);
      ctx.save(); ctx.globalAlpha=Math.max(0,k)*(c.p.a/100); ctx.fillStyle='#000'; _scFillAll(); ctx.restore(); }},

  text:{ name:'Chữ nổi', ic:'💬', len:90, cls:'ov',
    params:[{k:'t',label:'Chữ',type:'txt',def:'MEME'},{k:'x',label:'X %',type:'num',def:50,min:0,max:100},
            {k:'y',label:'Y %',type:'num',def:35,min:0,max:100},{k:'size',label:'Cỡ',type:'num',def:34,min:8,max:120},
            {k:'col',label:'Màu',type:'color',def:'#ffd54f'}],
    draw(c,lt,u){
      const pop=u<0.12 ? u/0.12 : 1, fade=u>0.82 ? (1-u)/0.18 : 1;
      ctx.save();
      ctx.globalAlpha=Math.max(0,Math.min(1,fade));
      ctx.translate(_scX(c.p.x),_scY(c.p.y)); ctx.scale(0.7+0.3*pop,0.7+0.3*pop);
      ctx.font='900 '+c.p.size+'px system-ui,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.lineWidth=Math.max(3,c.p.size*0.18); ctx.strokeStyle='#000'; ctx.strokeText(c.p.t,0,0);
      ctx.fillStyle=c.p.col; ctx.fillText(c.p.t,0,0);
      ctx.restore();
    }},
};
// 4 NHÓM đúng như cách dựng: ẢNH MEME + ANIMATION + VFX (kho sprite sheet m upload) + FILM VFX (hoạt cảnh điện ảnh).
// Kho FILM VFX sẽ còn thêm nữa; hiện có con mắt khổng lồ + mấy set-piece lấy từ trong game ra.
// ===================== 🧱 ĐẠO CỤ =====================
// Đạo cụ KHÔNG phải loại vật thể mới: nó cũng là "diễn viên", chỉ khác chỗ lấy ảnh (propKey thay vì
// rosterIdx trong roster). Nhờ vậy mọi lệnh sẵn có — đi tới / phóng thu / xoay / hiện mờ — dùng lại
// được nguyên vẹn cho cánh cửa, bục DJ..., khỏi phải viết riêng một bộ lệnh cho đạo cụ.
// Ảnh vẽ bằng code rồi bake thành data-URL một lần, nên nó hành xử y hệt ảnh avatar meme.
const SC_PROPS={
  door:{ name:'Cánh cửa', ic:'🚪', w:220, h:340, paint(g,W,H){
    g.fillStyle='#2b1d14'; g.fillRect(0,H*0.06,W,H*0.94);                    // khung đá
    g.fillStyle='#1a110b';
    g.beginPath(); g.moveTo(W*0.13,H); g.lineTo(W*0.13,H*0.42);
    g.arc(W*0.5,H*0.42,W*0.37,Math.PI,0); g.lineTo(W*0.87,H); g.closePath(); g.fill();
    g.fillStyle='#4a2f1c';                                                    // cánh gỗ
    g.beginPath(); g.moveTo(W*0.19,H*0.97); g.lineTo(W*0.19,H*0.44);
    g.arc(W*0.5,H*0.44,W*0.31,Math.PI,0); g.lineTo(W*0.81,H*0.97); g.closePath(); g.fill();
    g.strokeStyle='#2b1a10'; g.lineWidth=3;
    for(let i=1;i<4;i++){ const x=W*(0.19+0.62*i/4);
      g.beginPath(); g.moveTo(x,H*0.50); g.lineTo(x,H*0.96); g.stroke(); }
    g.fillStyle='#c9a227';                                                    // tay nắm
    g.beginPath(); g.arc(W*0.71,H*0.72,W*0.035,0,Math.PI*2); g.fill();
    g.strokeStyle='#6b4423'; g.lineWidth=5;                                   // đinh tán viền
    g.beginPath(); g.moveTo(W*0.19,H*0.62); g.lineTo(W*0.81,H*0.62); g.stroke();
  }},
  doorOpen:{ name:'Cửa mở (hé sáng)', ic:'🌟', w:220, h:340, paint(g,W,H){
    SC_PROPS.door.paint(g,W,H);
    const gr=g.createLinearGradient(W*0.5,H*0.44,W*0.5,H);                    // khe sáng hắt ra
    gr.addColorStop(0,'rgba(255,214,120,0.95)'); gr.addColorStop(1,'rgba(255,150,40,0.25)');
    g.fillStyle=gr;
    g.beginPath(); g.moveTo(W*0.42,H*0.96); g.lineTo(W*0.42,H*0.47);
    g.lineTo(W*0.62,H*0.47); g.lineTo(W*0.62,H*0.96); g.closePath(); g.fill();
  }},
  pillar:{ name:'Cột đá', ic:'🏛️', w:120, h:400, paint(g,W,H){
    g.fillStyle='#3a3a44'; g.fillRect(W*0.18,H*0.08,W*0.64,H*0.86);
    g.fillStyle='#4a4a56'; g.fillRect(W*0.06,0,W*0.88,H*0.09);
    g.fillRect(W*0.06,H*0.92,W*0.88,H*0.08);
    g.strokeStyle='#23232b'; g.lineWidth=3;
    for(let i=1;i<4;i++){ const x=W*(0.18+0.64*i/4);
      g.beginPath(); g.moveTo(x,H*0.10); g.lineTo(x,H*0.90); g.stroke(); }
  }},
  torch:{ name:'Đuốc tường', ic:'🔥', w:120, h:230, paint(g,W,H){
    g.fillStyle='#3b2a1a'; g.fillRect(W*0.42,H*0.38,W*0.16,H*0.58);          // cán
    g.fillStyle='#22160e'; g.fillRect(W*0.34,H*0.34,W*0.32,H*0.09);          // đài
    const gr=g.createRadialGradient(W*0.5,H*0.20,2,W*0.5,H*0.20,W*0.42);
    gr.addColorStop(0,'#fff3b0'); gr.addColorStop(0.45,'#ff9d2e'); gr.addColorStop(1,'rgba(255,80,0,0)');
    g.fillStyle=gr; g.beginPath(); g.ellipse(W*0.5,H*0.20,W*0.34,H*0.20,0,0,Math.PI*2); g.fill();
  }},
  djbooth:{ name:'Bục DJ', ic:'🎛️', w:420, h:230, paint(g,W,H){
    g.fillStyle='#14141c'; g.fillRect(0,H*0.30,W,H*0.70);                     // thân bục
    g.fillStyle='#22222e'; g.fillRect(0,H*0.24,W,H*0.10);                     // mặt bàn
    for(const cx of [W*0.26,W*0.74]){                                          // 2 mâm đĩa
      g.fillStyle='#0d0d14'; g.beginPath(); g.arc(cx,H*0.56,H*0.20,0,Math.PI*2); g.fill();
      g.fillStyle='#e8e8f0'; g.beginPath(); g.arc(cx,H*0.56,H*0.05,0,Math.PI*2); g.fill();
      g.strokeStyle='#4fc3ff'; g.lineWidth=2;
      g.beginPath(); g.arc(cx,H*0.56,H*0.20,0,Math.PI*2); g.stroke();
    }
    g.fillStyle='#ff4dd8';                                                     // dãy đèn LED
    for(let i=0;i<12;i++) g.fillRect(W*(0.06+i*0.075), H*0.86, W*0.045, H*0.05);
  }},
  stage:{ name:'Bục sân khấu', ic:'🟫', w:560, h:200, paint(g,W,H){
    g.fillStyle='#241016'; g.fillRect(0,H*0.22,W,H*0.78);                     // thân bục
    g.fillStyle='#3a1a22'; g.fillRect(0,H*0.10,W,H*0.14);                     // mặt bục
    g.fillStyle='#120609';                                                     // hốc tối phía trước
    for(let i=0;i<9;i++) g.fillRect(W*(0.03+i*0.108), H*0.44, W*0.072, H*0.34);
    g.fillStyle='#ff6a1a';                                                     // viền LED mép bục
    g.fillRect(0,H*0.06,W,H*0.045);
    g.fillStyle='#8a2a12'; g.fillRect(0,H*0.88,W,H*0.12);                     // chân bục
  }},
  truss:{ name:'Giàn đèn', ic:'💡', w:620, h:150, paint(g,W,H){
    g.strokeStyle='#5a5a68'; g.lineWidth=Math.max(3,H*0.05);
    g.beginPath(); g.moveTo(0,H*0.16); g.lineTo(W,H*0.16); g.stroke();
    g.beginPath(); g.moveTo(0,H*0.40); g.lineTo(W,H*0.40); g.stroke();
    g.lineWidth=Math.max(2,H*0.03);                                            // thanh giằng chéo
    for(let i=0;i<14;i++){ const x=W*i/14;
      g.beginPath(); g.moveTo(x,H*0.16); g.lineTo(x+W/14,H*0.40); g.stroke(); }
    const mau=['#ff3b6b','#ffd54f','#4fc3ff','#7cff6b','#c86bff'];
    for(let i=0;i<8;i++){                                                       // dàn đèn treo
      const x=W*(0.06+i*0.126);
      g.fillStyle='#2a2a34'; g.fillRect(x-W*0.020, H*0.40, W*0.040, H*0.26);
      const c=mau[i%mau.length];
      g.fillStyle=c; g.beginPath(); g.ellipse(x,H*0.70,W*0.024,H*0.10,0,0,Math.PI*2); g.fill();
    }
  }},
  speaker:{ name:'Loa thùng', ic:'🔊', w:180, h:340, paint(g,W,H){
    g.fillStyle='#16161e'; g.fillRect(0,0,W,H);
    g.strokeStyle='#33333f'; g.lineWidth=4; g.strokeRect(2,2,W-4,H-4);
    for(const [cy,r] of [[H*0.28,W*0.30],[H*0.68,W*0.36]]){
      g.fillStyle='#0a0a10'; g.beginPath(); g.arc(W*0.5,cy,r,0,Math.PI*2); g.fill();
      g.fillStyle='#2a2a36'; g.beginPath(); g.arc(W*0.5,cy,r*0.42,0,Math.PI*2); g.fill();
      g.strokeStyle='#44444f'; g.lineWidth=2; g.beginPath(); g.arc(W*0.5,cy,r,0,Math.PI*2); g.stroke();
    }
  }},
};
const _scPropCache={};
function _scPropImg(key){
  if(_scPropCache[key]) return _scPropCache[key];
  const P=SC_PROPS[key]; if(!P) return null;
  const cv=document.createElement('canvas'); cv.width=P.w; cv.height=P.h;
  const g=cv.getContext('2d'); P.paint(g,P.w,P.h);
  const im=new Image(); im.src=cv.toDataURL('image/png');
  _scPropCache[key]=im; return im;
}

const SC_GROUPS={
  anim: ['move','suck','scale','rotate','fade','pose','shatter'],
  film: ['bg','garypossess','portal','firegate','bridge','discolight','corridor','doorpush','hellfire','crowd','stagelights','eye','pentagram','larryrise','lightning','dark','flash','shake','text'],
};

// 🎨 Bóng đặc 1 màu của 1 ảnh — dùng để vẽ VIỀN quanh diễn viên. Bake 1 lần rồi cache theo (ảnh, màu):
// vẽ ảnh đã cắt nền rồi tô đè bằng source-in, ra đúng cái silhouette. Vẽ silhouette đó lệch ra 8 hướng
// quanh ảnh thật là thành đường viền ôm sát hình, không phải khung chữ nhật.
const _scSilCache=new Map();
function _scSilhouette(img, color){
  let m=_scSilCache.get(img);
  if(!m){ m=new Map(); _scSilCache.set(img,m); }
  if(m.has(color)) return m.get(color);
  const src=_stickerMask(img);
  const c=document.createElement('canvas'); c.width=src.width; c.height=src.height;
  const g=c.getContext('2d');
  g.drawImage(src,0,0);
  g.globalCompositeOperation='source-in';
  g.fillStyle=color; g.fillRect(0,0,c.width,c.height);
  m.set(color,c); return c;
}
// ===================== TRẠNG THÁI DIỄN VIÊN TẠI THỜI ĐIỂM t =====================
// Đi tuần tự qua các clip đã sắp theo mốc bắt đầu: clip 'move' dời vị trí, 'pose' đổi ô ảnh, 'shatter' ẩn thân.
// Nhờ tính lại từ đầu mỗi khung hình nên kéo thanh thời gian tới đâu cũng ra đúng trạng thái tới đó.
function _scActorAt(a,t){
  let x=_scX(a.x), y=_scY(a.y), size=a.size, slot=0, hidden=false, hop=0, lean=0;
  let rot=(a.rot||0)*Math.PI/180, alpha=1;
  const _ez=k=>k<0.5?2*k*k:1-Math.pow(-2*k+2,2)/2;   // vào/ra mượt, dùng chung cho mọi lệnh animation
  const cs=SCENE.clips.filter(c=>c.p && c.p.who===a.id).sort((m,n)=>m.t0-n.t0);
  for(const c of cs){
    if(c.type==='scale'||c.type==='rotate'||c.type==='fade'){
      const from = c.type==='scale' ? size : c.type==='rotate' ? rot : alpha;
      const to   = c.type==='scale' ? c.p.to : c.type==='rotate' ? c.p.to*Math.PI/180 : c.p.to/100;
      let v=from;
      if(t>=c.t0+c.len) v=to;
      else if(t>=c.t0) v=from+(to-from)*_ez((t-c.t0)/c.len);
      if(c.type==='scale') size=v; else if(c.type==='rotate') rot=v; else alpha=v;
      continue;
    }
    if(c.type==='suck'){
      // xoáy vào tâm: bán kính co dần về 0, vừa xoay quanh tâm vừa thu nhỏ và mờ đi
      const tx=_scX(c.p.x), ty=_scY(c.p.y);
      if(t>=c.t0+c.len){ x=tx; y=ty; size=Math.max(1,size*0.05); alpha=0; }
      else if(t>=c.t0){
        const k=(t-c.t0)/c.len;
        const dx=x-tx, dy=y-ty;
        const r0=Math.hypot(dx,dy), a0=Math.atan2(dy,dx);
        const ang=k*Math.PI*2*(c.p.turns||0);
        const rr=r0*(1-k)*(1-k);            // hút chậm lúc đầu, ngoặm rất nhanh ở cuối
        x=tx+Math.cos(a0+ang)*rr; y=ty+Math.sin(a0+ang)*rr;
        size=Math.max(1,size*(1-k*0.95));
        rot=rot+ang;
        alpha=Math.max(0,1-k*0.9);
      }
      continue;
    }
    if(c.type==='move'){
      const tx=_scX(c.p.x), ty=_scY(c.p.y);
      if(t>=c.t0+c.len){ x=tx; y=ty; }
      else if(t>=c.t0){
        const k=(t-c.t0)/c.len, e=k<0.5?2*k*k:1-Math.pow(-2*k+2,2)/2;   // vào/ra mượt
        const fx=x, fy=y; x=fx+(tx-fx)*e; y=fy+(ty-fy)*e;
        if(c.p.gait==='hop'){
          const ph=(t-c.t0)*0.20;
          hop=Math.abs(Math.sin(ph))*size*0.17; lean=Math.sin(ph*0.5)*0.20;
        }
      }
    } else if(c.type==='pose'){
      if(t>=c.t0 && t<c.t0+c.len) slot=+c.p.slot||0;
    } else if(c.type==='shatter'){
      if(t>=c.t0) hidden=true;
    }
  }
  return {x,y,size,slot,hidden,hop,lean,rot,alpha};
}
function _scDrawActor(a,t){
  const st=_scActorAt(a,t);
  if(st.hidden) return;
  let im=null, _rr=null;
  if(a.propKey){                                  // 🧱 đạo cụ: ảnh vẽ bằng code, không có trong roster
    im=_scPropImg(a.propKey);
  } else {
    const r=roster[a.rosterIdx]; if(!r) return;
    _rr=r;
    const url=[r.avatarUrl, r.skill1AvatarUrl, r.skill2AvatarUrl, r.skill3AvatarUrl][st.slot] || r.avatarUrl;
    if(url){ if(!_scImgCache[url]){ const q=new Image(); q.src=url; _scImgCache[url]=q; } im=_scImgCache[url]; }
  }
  if(st.alpha<=0.01) return;
  ctx.save();
  ctx.globalAlpha=st.alpha;
  ctx.translate(st.x, st.y-st.hop);
  ctx.rotate(st.lean+st.rot);
  if(a.flip) ctx.scale(-1,1);
  if(a.flipY) ctx.scale(1,-1);
  if(im && im.complete && im.naturalWidth){
    const cr=im._crop||(im._crop=computeCropBox(im));
    const sx=cr?cr.sx:0, sy=cr?cr.sy:0, sw=cr?cr.sw:im.naturalWidth, sh=cr?cr.sh:im.naturalHeight;
    const asp=sw/sh; let dw,dh;
    if(asp>=1){ dw=st.size; dh=st.size/asp; } else { dh=st.size; dw=st.size*asp; }
    if(a.outline){
      const _ow=a.outlineW||3, _sil=_scSilhouette(im, a.outline);
      for(let _k=0;_k<8;_k++){
        const _ang=_k*Math.PI/4;
        ctx.drawImage(_sil, sx,sy,sw,sh, -dw/2+Math.cos(_ang)*_ow, -dh/2+Math.sin(_ang)*_ow, dw,dh);
      }
    }
    ctx.drawImage(_stickerMask(im), sx,sy,sw,sh, -dw/2,-dh/2, dw,dh);
  } else {
    // dự phòng khi ảnh chưa nạp: meme thì vẽ emoji, đạo cụ thì vẽ ô mờ (đạo cụ không nằm trong CHAR_DEFS,
    // trước đây chỗ này còn dùng biến `r` của nhánh meme nên đạo cụ làm văng lỗi "r is not defined")
    if(a.propKey){
      ctx.fillStyle='rgba(255,255,255,0.10)';
      ctx.fillRect(-st.size*0.5, -st.size*0.5, st.size, st.size);
    } else {
      ctx.font=Math.round(st.size*0.9)+'px serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.fillText((_rr&&CHAR_DEFS[_rr.charKey]&&CHAR_DEFS[_rr.charKey].emoji)||'❓',0,0);
    }
  }
  ctx.restore();
  // 🖱️ KHUNG CHỌN KIỂU SLIDE: viền đứt + 4 nút góc để kéo phóng to/thu nhỏ + 1 nút trên đầu để xoay.
}
const SC_HANDLE=9, SC_ROT_ARM=22;
// ===================== 🖱️ TƯƠNG TÁC KIỂU TRÌNH SỬA SLIDE (Canva / Google Slides) =====================
// Bộ quy ước chuẩn của trình sửa đồ hoạ, áp cho CẢ diễn viên lẫn khối cảnh đặt trên sàn:
//   • 8 nút: 4 góc (phóng giữ tỉ lệ) + 4 cạnh (kéo dãn 1 chiều) — neo ở ĐIỂM ĐỐI DIỆN, không phải ở tâm
//   • 1 nút xoay phía trên; giữ Shift để bắt nấc 15°
//   • kéo thân để dời; bám dính (snap) vào tâm sàn / mép sàn / tâm các vật khác, có VẠCH DẪN hiện ra
//   • phím mũi tên nhích 1px, Shift+mũi tên nhích 10px
//   • Ctrl/Cmd+D nhân bản, Delete xoá, Esc bỏ chọn
//   • con trỏ chuột đổi theo nút đang rê tới
const SC_SNAP=6;            // ngưỡng bám dính (px)
let _scGuides=[];           // vạch dẫn đang hiện: {ngang:bool, v:toạ độ}

// Bọc diễn viên / khối cảnh thành CÙNG một giao diện {x,y,h,rot} để phần điều khiển chỉ viết 1 lần.
function _scObj(sel){
  if(!sel) return null;
  if(sel.k==='actor'){
    const a=SCENE.actors.find(z=>z.id===sel.id); if(!a) return null;
    return {
      kind:'actor', ref:a, pad:5, coSize:true, coRot:true, tiLe:true,
      get x(){ return _scX(a.x); },       set x(v){ a.x=Math.round(v/W*1000)/10; },
      get y(){ return _scY(a.y); },       set y(v){ a.y=Math.round(v/H*1000)/10; },
      get w(){ return a.size/2; },        set w(v){ a.size=Math.round(Math.max(10,v*2)); },
      get h(){ return a.size/2; },        set h(v){ a.size=Math.round(Math.max(10,v*2)); },
      get rot(){ return (a.rot||0)*Math.PI/180; },
      set rot(v){ a.rot=Math.round(v*180/Math.PI*10)/10; },
    };
  }
  const c=SCENE.clips.find(z=>z.id===sel.id); if(!c) return null;
  const B=SC_BLOCKS[c.type]; if(!B) return null;
  const has=k=>B.params.some(q=>q.k===k);
  if(!has('x')||!has('y')) return null;
  const coSize=has('size'), coRot=has('ang');
  const half=()=> c.type==='vfx' ? W*(c.p.size/100)/2
                : c.type==='text' ? Math.max(14,c.p.size*0.8)
                : Math.max(16,W*0.05);
  const setHalf=v=>{
    if(c.type==='vfx')       c.p.size=Math.max(2, Math.round(v*2/W*1000)/10);
    else if(c.type==='text') c.p.size=Math.max(8, Math.round(v/0.8));
  };
  return {
    kind:'clip', ref:c, pad:4, coSize, coRot, tiLe:true,
    get x(){ return _scX(c.p.x); },  set x(v){ c.p.x=Math.round(v/W*1000)/10; },
    get y(){ return _scY(c.p.y); },  set y(v){ c.p.y=Math.round(v/H*1000)/10; },
    get w(){ return half(); },       set w(v){ setHalf(v); },
    get h(){ return half(); },       set h(v){ setHalf(v); },
    get rot(){ return coRot ? c.p.ang*Math.PI/180 : 0; },
    set rot(v){ if(coRot) c.p.ang=Math.round(v*180/Math.PI); },
  };
}
// vật đang chọn có nằm trên sàn không
function _scSelObj(){ return _scObj(_scSel); }

// 8 nút quanh hộp: [tên, hệ số x, hệ số y]
const SC_HANDLES=[['nw',-1,-1],['n',0,-1],['ne',1,-1],['e',1,0],['se',1,1],['s',0,1],['sw',-1,1],['w',-1,0]];
const SC_CURSOR={nw:'nwse-resize',se:'nwse-resize',ne:'nesw-resize',sw:'nesw-resize',
                 n:'ns-resize',s:'ns-resize',e:'ew-resize',w:'ew-resize',rot:'grab',body:'move'};

function _scDrawBox(o){
  const hw=o.w+o.pad, hh=o.h+o.pad;
  ctx.save();
  ctx.translate(o.x,o.y); ctx.rotate(o.rot||0);
  ctx.strokeStyle='#f0c040'; ctx.lineWidth=1.5; ctx.setLineDash([5,4]);
  ctx.strokeRect(-hw,-hh,hw*2,hh*2);
  ctx.setLineDash([]);
  if(o.coRot){
    ctx.strokeStyle='#f0c040'; ctx.lineWidth=1.5;
    ctx.beginPath(); ctx.moveTo(0,-hh); ctx.lineTo(0,-hh-SC_ROT_ARM); ctx.stroke();
    ctx.fillStyle='#f0c040'; ctx.strokeStyle='#1a1a2e'; ctx.lineWidth=1.3;
    ctx.beginPath(); ctx.arc(0,-hh-SC_ROT_ARM,SC_HANDLE*0.62,0,Math.PI*2); ctx.fill(); ctx.stroke();
  }
  if(o.coSize){
    ctx.fillStyle='#fff'; ctx.strokeStyle='#f0c040'; ctx.lineWidth=1.6;
    for(const [,sx,sy] of SC_HANDLES){
      const hx=sx*hw, hy=sy*hh;
      ctx.beginPath(); ctx.rect(hx-SC_HANDLE/2,hy-SC_HANDLE/2,SC_HANDLE,SC_HANDLE); ctx.fill(); ctx.stroke();
    }
  }
  ctx.restore();
}
// điểm sàn (px,py) đang chạm nút nào: tên nút | 'rot' | 'body' | null
function _scHitObj(o, px, py){
  const dx=px-o.x, dy=py-o.y;
  const ca=Math.cos(-(o.rot||0)), sa=Math.sin(-(o.rot||0));
  const lx=dx*ca-dy*sa, ly=dx*sa+dy*ca;
  const hw=o.w+o.pad, hh=o.h+o.pad, r=SC_HANDLE*0.9;
  if(o.coRot && Math.abs(lx)<r && Math.abs(ly+hh+SC_ROT_ARM)<r) return 'rot';
  if(o.coSize) for(const [nm,sx,sy] of SC_HANDLES)
    if(Math.abs(lx-sx*hw)<r && Math.abs(ly-sy*hh)<r) return nm;
  if(Math.abs(lx)<hw && Math.abs(ly)<hh) return 'body';
  return null;
}
// mọi vật trên sàn theo thứ tự vẽ (dưới → trên), để bấm trúng cái NẰM TRÊN trước
function _scPickables(){
  const out=[];
  for(const a of SCENE.actors) out.push({k:'actor',id:a.id});
  for(const c of SCENE.clips) if(_scT>=c.t0 && _scT<c.t0+c.len && _scObj({k:'clip',id:c.id})) out.push({k:'clip',id:c.id});
  return out;
}
// bám dính khi kéo: tâm sàn, 4 mép sàn, và tâm mọi vật khác
function _scSnap(o, nx, ny){
  const mocX=[W/2, 0, W], mocY=[H/2, 0, H];
  for(const s of _scPickables()){
    if(_scSel && s.k===_scSel.k && s.id===_scSel.id) continue;
    const q=_scObj(s); if(!q) continue;
    mocX.push(q.x); mocY.push(q.y);
  }
  _scGuides=[];
  let bx=nx, by=ny, dbx=SC_SNAP, dby=SC_SNAP;
  for(const m of mocX){ const d=Math.abs(nx-m); if(d<dbx){ dbx=d; bx=m; } }
  for(const m of mocY){ const d=Math.abs(ny-m); if(d<dby){ dby=d; by=m; } }
  if(dbx<SC_SNAP) _guidePush(false,bx);
  if(dby<SC_SNAP) _guidePush(true,by);
  return {x:bx,y:by};
}
function _guidePush(ngang,v){ _scGuides.push({ngang,v}); }
function _scDrawGuides(){
  if(!_scGuides.length) return;
  ctx.save();
  ctx.strokeStyle='#ff4da6'; ctx.lineWidth=1; ctx.setLineDash([4,3]);
  for(const g of _scGuides){
    ctx.beginPath();
    if(g.ngang){ ctx.moveTo(-40,g.v); ctx.lineTo(W+40,g.v); }
    else       { ctx.moveTo(g.v,-40); ctx.lineTo(g.v,H+40); }
    ctx.stroke();
  }
  ctx.restore();
}
// ── chuột trên sàn: chọn / kéo / phóng theo nút / xoay ──
function _scStageDown(e){
  const pt=_scPtFromEvent(e); if(!pt) return;
  const px=pt.x/100*W, py=pt.y/100*H;

  // 1) đang chọn sẵn → thử bắt nút của chính nó trước (nút nằm ngoài thân nên phải xét trước)
  let o=_scSelObj(), mode=o?_scHitObj(o,px,py):null;

  // 2) không trúng nút nào → chọn vật NẰM TRÊN CÙNG dưới con trỏ
  if(!mode){
    const ds=_scPickables();
    let got=null;
    for(let i=ds.length-1;i>=0;i--){
      const q=_scObj(ds[i]); if(!q) continue;
      if(_scHitObj(q,px,py)==='body'){ got=ds[i]; break; }
    }
    if(!got){ _scSel=null; _scRenderTimeline(); _scRenderProps(); return; }
    _scSelect(got.k,got.id);
    o=_scSelObj(); mode='body';
  }

  const x0=o.x, y0=o.y, w0=o.w, h0=o.h, rot0=o.rot||0;
  const ang0=Math.atan2(py-y0, px-x0);
  const off={x:x0-px, y:y0-py};

  const mv=ev=>{
    const q=_scPtFromEvent(ev); if(!q) return;
    const qx=q.x/100*W, qy=q.y/100*H;
    if(mode==='body'){
      const s=_scSnap(o, qx+off.x, qy+off.y);   // dời + bám dính
      o.x=s.x; o.y=s.y;
    } else if(mode==='rot'){
      let r=rot0+(Math.atan2(qy-y0, qx-x0)-ang0);
      if(ev.shiftKey) r=Math.round(r/(Math.PI/12))*(Math.PI/12);   // Shift: bắt nấc 15°
      o.rot=r;
    } else {
      // PHÓNG THEO NÚT, neo ở điểm ĐỐI DIỆN — kéo góc phải thì mép trái đứng im, đúng như Canva/Slides.
      const H2=SC_HANDLES.find(z=>z[0]===mode); if(!H2) return;
      const sx=H2[1], sy=H2[2];
      const ca=Math.cos(-rot0), sa=Math.sin(-rot0);
      const lx=(qx-x0)*ca-(qy-y0)*sa, ly=(qx-x0)*sa+(qy-y0)*ca;   // về hệ toạ độ riêng của vật
      let nw=w0, nh=h0;
      if(sx) nw=Math.max(6,(sx*lx+w0)/2);
      if(sy) nh=Math.max(6,(sy*ly+h0)/2);
      if(o.tiLe){ const k=Math.max(sx?nw/w0:0, sy?nh/h0:0)||1; nw=w0*k; nh=h0*k; }
      o.w=nw; o.h=nh;
      // dịch tâm sao cho cạnh đối diện đứng yên
      const dw=(o.w-w0)*sx, dh=(o.h-h0)*sy;
      const cw=Math.cos(rot0), sw=Math.sin(rot0);
      o.x=x0+(dw*cw-dh*sw); o.y=y0+(dw*sw+dh*cw);
    }
  };
  const up=()=>{
    document.removeEventListener('mousemove',mv); document.removeEventListener('mouseup',up);
    _scGuides=[]; _scRenderProps();
  };
  document.addEventListener('mousemove',mv); document.addEventListener('mouseup',up);
}
// con trỏ đổi hình theo nút đang rê tới — dấu hiệu quen thuộc của trình sửa slide
function _scStageMove(e){
  const st=document.getElementById('scStage'); if(!st) return;
  const pt=_scPtFromEvent(e); if(!pt) return;
  const px=pt.x/100*W, py=pt.y/100*H;
  let cur='default';
  const o=_scSelObj();
  const m=o?_scHitObj(o,px,py):null;
  if(m) cur=SC_CURSOR[m]||'move';
  else {
    const ds=_scPickables();
    for(let i=ds.length-1;i>=0;i--){ const q=_scObj(ds[i]); if(q && _scHitObj(q,px,py)==='body'){ cur='move'; break; } }
  }
  st.style.cursor=cur;
}
// nhân bản vật đang chọn (Ctrl/Cmd+D), lệch xuống 1 chút như mọi trình sửa
function _scDuplicate(){
  if(!_scSel) return;
  if(_scSel.k==='actor'){
    const a=SCENE.actors.find(z=>z.id===_scSel.id); if(!a) return;
    const b=Object.assign({},a,{id:SCENE.nid++, x:a.x+3, y:a.y+3});
    SCENE.actors.push(b); _scSelect('actor',b.id);
  } else {
    const c=SCENE.clips.find(z=>z.id===_scSel.id); if(!c) return;
    const d={id:SCENE.nid++, type:c.type, lane:_scFreeLane(c.t0,c.len), t0:c.t0, len:c.len, p:Object.assign({},c.p)};
    SCENE.clips.push(d); SCENE.dur=Math.max(SCENE.dur,d.t0+d.len+60);
    _scSelect('clip',d.id);
  }
}
// mũi tên nhích vật đang chọn
function _scNudge(dx,dy){
  const o=_scSelObj(); if(!o) return;
  o.x=Math.round(o.x+dx); o.y=Math.round(o.y+dy);
  _scRenderProps();
}

// 🎞️ Animation áp lên 1 KHỐI CẢNH (VFX / sét / chữ...) — cùng bộ khối Đi tới / Phóng-Thu / Xoay / Hiện-Mờ
// dùng cho diễn viên, chỉ khác là giá trị tính theo ĐƠN VỊ RIÊNG của khối đó (vfx: cỡ tính %, chữ: cỡ tính px).
// Trả về null nếu khối này không bị animation nào nhắm tới → khỏi tốn công ở khung hình đó.
function _scClipAnim(c,t){
  const cs=SCENE.clips.filter(z=>z.p && z.p.who===c.id).sort((m,n)=>m.t0-n.t0);
  if(!cs.length) return null;
  const _ez=k=>k<0.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
  let x=c.p.x, y=c.p.y, size=c.p.size, ang=c.p.ang, alpha=1;
  for(const z of cs){
    if(z.type==='move'){
      if(t>=z.t0+z.len){ x=z.p.x; y=z.p.y; }
      else if(t>=z.t0){ const e=_ez((t-z.t0)/z.len); const fx=x, fy=y; x=fx+(z.p.x-fx)*e; y=fy+(z.p.y-fy)*e; }
    } else if(z.type==='scale'||z.type==='rotate'||z.type==='fade'){
      const from = z.type==='scale' ? size : z.type==='rotate' ? ang : alpha;
      const to   = z.type==='scale' ? z.p.to : z.type==='rotate' ? z.p.to : z.p.to/100;
      if(from===undefined) continue;
      let v=from;
      if(t>=z.t0+z.len) v=to;
      else if(t>=z.t0) v=from+(to-from)*_ez((t-z.t0)/z.len);
      if(z.type==='scale') size=v; else if(z.type==='rotate') ang=v; else alpha=v;
    }
  }
  return {x,y,size,ang,alpha};
}
// ===================== 🎨 NỀN THEO THỜI GIAN =====================
// Nền KHÔNG còn là 1 thiết lập cho cả cảnh nữa. Nút trên thanh công cụ chỉ đặt nền MẶC ĐỊNH (từ tick 0),
// còn muốn đổi nền giữa phim thì thả khối 'Đổi nền' lên timeline — mỗi khối là 1 mốc chuyển, có mờ chồng.

// 📐 Sàn là 480x460 (gần vuông) còn khung nhìn dọc 9:16 cao gần gấp đôi. Khối nào tô "toàn màn"
//    bằng fillRect(0,0,W,H) thì chỉ phủ đúng ô sàn, chừa trống trên dưới → hiện ra một HÌNH VUÔNG.
//    Dùng hàm này để tô tràn hẳn ra ngoài mọi phía.
// 👿 SPRITESHEET bóng quỷ user gửi (08406507…, 4×2 = 8 khung) cho khối "Quỷ trỗi dậy". Đã căn chung ĐÁY + TÂM thân
// để đổi khung không giật, và thêm 2 bản NHẮM MẮT (tô tối pixel mắt đỏ) của khung 3, 4 để làm pha chớp chớp.
// Thứ tự trong dải: 0-1 nhô lên · 2/3 khung 3 mở/nhắm · 4/5 khung 4 mở/nhắm · 6-8 bung cánh · 9 bay đi.
const SC_DEMON_IMG=new Image(); SC_DEMON_IMG.src='assets/img/screamcat/SC_DEMON_IMG.webp';
const SC_DEMON_FW=494, SC_DEMON_FH=320;
const GP_EVIL_IMG=new Image(); GP_EVIL_IMG.src='assets/img/evilgary/GP_EVIL_IMG.webp'; GP_EVIL_IMG._noMask=true;   // 😈 ảnh Evil Gary (user gửi, đã cắt sát viền, nền đã trong suốt → không qua hàm xoá nền)
const GP_LAUGH_CUT=1.25;   // Gary bị nhập: chỉ phát nửa đầu tràng cười sc_laugh (bản gốc 2.5s)
const GP_HP=920, GP_HP_FRAC=0.43;   // máu Gary lúc vừa thắng Cornelius (ảnh chụp trận thật): 920, ~43% thanh (đã hút thêm máu tối đa)
const GP_F=60;                      // Scene Builder chạy 60 khung/giây
// ⏱️ kịch bản (giây) — xem khối 'garypossess'
const GP_T={ walkEnd:1.2, stop:1.7, portal:1.7, riseA:2.1, riseB:3.6, laugh:3.8, dissolve:5.1, flyA:5.3, hit:6.3,
             convA:6.55, sphA:8.1, sphB:8.9, boom:9.9, evLaugh:10.7, end:13.3 };
const GP_C={ dark:'#050308', mid:'#141023', haze:'#2d3350', soul:'#46507a' };
const _gpH=i=>{ const v=Math.sin(i*127.1+311.7)*43758.5453; return v-Math.floor(v); };
const _gpSS=(a,b,x)=>{ const t=Math.max(0,Math.min(1,(x-a)/(b-a))); return t*t*(3-2*t); };
const _gpS=()=>((CHAR_DEFS.gary&&CHAR_DEFS.gary.size)||40)*MEME_SIZE_MUL;   // cỡ Gary y như trong trận 1vs1
function _gpZ(){ const m=ctx.getTransform(); return Math.hypot(m.a,m.b); }   // 1 đơn vị world = ? điểm ảnh canvas
function _gpScreenPt(x,y){ const m=ctx.getTransform(); return [m.a*x+m.c*y+m.e, m.b*x+m.d*y+m.f]; }
function _gpScreen(fn){ ctx.save(); ctx.setTransform(1,0,0,1,0,0); fn(ctx.canvas.width, ctx.canvas.height); ctx.restore(); }

// 🌫️ KHÓI THẬT: 6 mẫu cụm khói dựng từ nhiễu fractal (mép loang lổ, có vân) — tô màu rồi xếp chồng hàng trăm cụm
//    thành khói linh hồn / sương / hắc ám. Dựng 1 lần, cache theo màu.
let _gpSmokeBase=null; const _gpSmokeTint={};
function _gpSmokeSprites(){
  if(_gpSmokeBase) return _gpSmokeBase;
  const N=128, out=[];
  for(let v=0;v<6;v++){
    const seed=v*977+13;
    const hs=(i,j)=>{ let n=Math.imul(i,374761393)^Math.imul(j,668265263)^Math.imul(seed,1442695041); n=Math.imul(n^(n>>>13),1274126177); n^=n>>>16; return (n>>>0)/4294967296; };
    const vn=(x,y)=>{ const xi=Math.floor(x), yi=Math.floor(y), xf=x-xi, yf=y-yi, u=xf*xf*(3-2*xf), w=yf*yf*(3-2*yf);
      const a=hs(xi,yi), b=hs(xi+1,yi), c=hs(xi,yi+1), d=hs(xi+1,yi+1); return a+(b-a)*u+(c-a)*w+(a-b-c+d)*u*w; };
    const cv=document.createElement('canvas'); cv.width=cv.height=N;
    const g=cv.getContext('2d'), id=g.createImageData(N,N), D=id.data;
    for(let y=0;y<N;y++) for(let x=0;x<N;x++){
      const nx=x/N*2-1, ny=y/N*2-1, r=Math.hypot(nx,ny);
      let f=0, amp=0.5, fr=2.2;
      for(let o=0;o<5;o++){ f+=vn(nx*fr+10+v*3.7, ny*fr+7-v*1.3)*amp; amp*=0.5; fr*=2.03; }
      const fall=Math.max(0,1-Math.pow(r/(0.62+0.38*f),2.2));
      const a=Math.pow(fall*Math.min(1,Math.max(0,(f-0.22)*1.7)),1.15);
      const k=(y*N+x)*4; D[k]=D[k+1]=D[k+2]=255; D[k+3]=Math.round(a*255);
    }
    g.putImageData(id,0,0); out.push(cv);
  }
  return _gpSmokeBase=out;
}
function _gpSmoke(v,col){
  let arr=_gpSmokeTint[col];
  if(!arr){ arr=_gpSmokeSprites().map(b=>{ const c=document.createElement('canvas'); c.width=b.width; c.height=b.height;
      const g=c.getContext('2d'); g.drawImage(b,0,0); g.globalCompositeOperation='source-in'; g.fillStyle=col; g.fillRect(0,0,c.width,c.height); return c; });
    _gpSmokeTint[col]=arr; }
  return arr[((v%6)+6)%6];
}
// ⚡ 1 cụm khói linh hồn (3 lớp) được DỰNG SẴN thành 1 ảnh → mỗi cụm chỉ 1 lệnh vẽ thay vì 3. Độ đậm được bù lại
//    đúng bằng lúc vẽ 3 lớp chồng nhau (xem _gpSoulA) nên nhìn y hệt.
const _gpSoulBake=[];
function _gpSoulSprite(v){
  v=((v%6)+6)%6; if(_gpSoulBake[v]) return _gpSoulBake[v];
  const N=320, r=128, c=document.createElement('canvas'); c.width=c.height=N; const g=c.getContext('2d');
  const L=(spr,x,y,rr,rot,a)=>{ g.save(); g.globalAlpha=a; g.translate(N/2+x,N/2+y); g.rotate(rot); g.drawImage(spr,-rr,-rr,rr*2,rr*2); g.restore(); };
  L(_gpSmoke(v,GP_C.dark),0,0,r,0,0.8); L(_gpSmoke(v+2,GP_C.mid),r*0.12,-r*0.1,r*0.85,1.3,0.55); L(_gpSmoke(v+4,GP_C.soul),-r*0.15,-r*0.2,r*0.7,-0.9,0.28);
  return _gpSoulBake[v]=c;
}
const _gpSoulA=(a,k1,k2,k3)=>Math.min(1,(1-(1-k1*a)*(1-k2*a)*(1-k3*a))/0.9352);   // độ đậm 3 lớp chồng → alpha của ảnh dựng sẵn
let _gpC=ctx;   // context mà 3 hàm vẽ khói (_gpPuff/_gpSoul/_gpStreak) đang vẽ vào — bình thường là ctx
// ⚡ LỚP KHÓI NỬA ĐỘ PHÂN GIẢI: khói vốn mềm, mờ → vẽ các đám khói lớn vào canvas phụ bằng 1/2 cạnh (ít điểm ảnh phải tô
//    đi 4 lần) rồi phóng lên phủ lại — mắt không phân biệt được. Chỉ dùng cho khói thường (source-over); mấy thứ
//    cộng sáng ('lighter') vẫn vẽ thẳng lên canvas chính để giữ độ rực.
let _gpLayerCv=null;
function _gpLayer(fn){
  const cw=ctx.canvas.width, ch=ctx.canvas.height, lw=Math.ceil(cw/2), lh=Math.ceil(ch/2);
  if(!_gpLayerCv) _gpLayerCv=document.createElement('canvas');
  const L=_gpLayerCv; if(L.width!==lw||L.height!==lh){ L.width=lw; L.height=lh; }
  const g=L.getContext('2d'); g.setTransform(1,0,0,1,0,0); g.globalAlpha=1; g.globalCompositeOperation='source-over'; g.clearRect(0,0,lw,lh);
  const m=ctx.getTransform(); g.setTransform(m.a*lw/cw,m.b*lh/ch,m.c*lw/cw,m.d*lh/ch,m.e*lw/cw,m.f*lh/ch);
  _gpC=g; try{ fn(); } finally{ _gpC=ctx; }
  ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.imageSmoothingEnabled=true; ctx.drawImage(L,0,0,cw,ch); ctx.restore();
}
let _gpView=null;   // khung nhìn (world) của khung hình đang vẽ → bỏ qua cụm khói nằm hẳn ngoài khung
const _gpOff=(x,y,r)=>_gpView && (x+r<_gpView[0]||x-r>_gpView[2]||y+r<_gpView[1]||y-r>_gpView[3]);
function _gpPuff(v,col,x,y,r,rot,a,sy){
  if(!(a>0.003) || !(r>0.2)) return;
  _gpC.save(); _gpC.globalAlpha*=Math.min(1,a); _gpC.translate(x,y); _gpC.rotate(rot); if(sy) _gpC.scale(1,sy);
  _gpC.drawImage(_gpSmoke(v,col),-r,-r,r*2,r*2); _gpC.restore();
}
function _gpStreak(i,x,y,r,dir,a,st){   // cụm khói bị kéo dài theo hướng bay
  if(!(a>0.003) || _gpOff(x,y,r*1.3*st)) return; _gpC.save(); _gpC.translate(x,y); _gpC.rotate(dir); _gpC.scale(st,1/Math.sqrt(st));
  _gpC.globalAlpha*=_gpSoulA(a,0.75,0.5,0.3); _gpC.drawImage(_gpSoulSprite(i),-r*1.25,-r*1.25,r*2.5,r*2.5);
  _gpC.restore();
}
// 1 cụm khói linh hồn = lõi đen đặc + lớp sương xanh xám mờ phủ lệch → có khối, có vân, không phẳng lì
function _gpSoul(i,x,y,r,rot,a){
  if(!(a>0.003) || !(r>0.2) || _gpOff(x,y,r*1.3)) return;
  _gpC.save(); _gpC.globalAlpha*=_gpSoulA(a,0.8,0.55,0.28); _gpC.translate(x,y); _gpC.rotate(rot);
  _gpC.drawImage(_gpSoulSprite(i),-r*1.25,-r*1.25,r*2.5,r*2.5); _gpC.restore();
}
// 🌑 tối dần mép khung hình (vẽ theo toạ độ MÀN HÌNH, tâm sáng đặt ở (x,y) world)
function _gpVignette(x,y,amt,rgb){
  if(amt<=0.003) return; const [sx,sy]=_gpScreenPt(x,y), c=rgb||'6,3,12';
  _gpScreen((cw,ch)=>{ const R=Math.hypot(cw,ch);
    const g=ctx.createRadialGradient(sx,sy,R*0.07,sx,sy,R*0.6);
    g.addColorStop(0,`rgba(${c},0)`); g.addColorStop(0.4,`rgba(${c},${0.5*amt})`); g.addColorStop(1,`rgba(${c},${0.95*amt})`);
    ctx.fillStyle=g; ctx.fillRect(0,0,cw,ch); });
}
function _gpFlash(rgb,a){ if(a<=0.003) return; _gpScreen((cw,ch)=>{ ctx.globalCompositeOperation='lighter'; ctx.fillStyle=`rgba(${rgb},${a})`; ctx.fillRect(0,0,cw,ch); }); }

// 👁 tách riêng các điểm ảnh ĐỎ (mắt) của 1 ảnh + tâm 2 mắt — dùng cho mắt quỷ và mắt Evil Gary
function _gpRedMask(im){
  if(im._redMask) return im._redMask;
  const c=document.createElement('canvas'); c.width=im.naturalWidth; c.height=im.naturalHeight;
  const g=c.getContext('2d'); g.drawImage(im,0,0);
  const d=g.getImageData(0,0,c.width,c.height), a=d.data;
  for(let i=0;i<a.length;i+=4){ const r=a[i],gg=a[i+1],b=a[i+2];
    if(!(a[i+3]>60 && r>110 && r>gg*1.8 && r>b*1.8)) a[i+3]=0; }
  g.putImageData(d,0,0); im._redMask=c; return c;
}
function _scDemonEyes(){ return _gpRedMask(SC_DEMON_IMG); }
function _gpEyeCenters(im, sx,sy,sw,sh){   // tâm 2 mắt trong vùng (sx,sy,sw,sh), toạ độ chuẩn hoá 0..1
  const key=sx+'_'+sy; im._eyeC=im._eyeC||{}; if(im._eyeC[key]) return im._eyeC[key];
  const m=_gpRedMask(im), d=m.getContext('2d').getImageData(sx,sy,sw,sh).data, pts=[];
  for(let y=0;y<sh;y+=2) for(let x=0;x<sw;x+=2) if(d[(y*sw+x)*4+3]>0) pts.push([x,y]);
  if(!pts.length) return im._eyeC[key]=[];
  const mx=pts.reduce((s,p)=>s+p[0],0)/pts.length, cl=[[],[]];
  for(const p of pts) cl[p[0]<mx?0:1].push(p);
  return im._eyeC[key]=cl.filter(c=>c.length>2).map(c=>[c.reduce((s,p)=>s+p[0],0)/c.length/sw, c.reduce((s,p)=>s+p[1],0)/c.length/sh]);
}
function _gpEyeGlow(X,Y,R,a){
  ctx.save(); ctx.globalCompositeOperation='lighter';
  const g=ctx.createRadialGradient(X,Y,0,X,Y,R); g.addColorStop(0,`rgba(255,90,80,${0.95*a})`); g.addColorStop(0.25,`rgba(255,20,40,${0.45*a})`); g.addColorStop(1,'rgba(255,0,30,0)');
  ctx.fillStyle=g; ctx.fillRect(X-R,Y-R,R*2,R*2); ctx.restore();
}

// 🔥 CỔNG ĐỊA NGỤC nhỏ trên sàn: nứt sàn rực lửa, quầng đỏ, miệng vực đen xoáy đỏ, vành lửa + lưỡi lửa liếm lên
function _gpPortalBack(px,py,R,op,lt){
  if(op<=0) return;
  ctx.save();
  ctx.globalCompositeOperation='lighter';
  ctx.save(); ctx.translate(px,py); ctx.scale(1,0.42);
  let g=ctx.createRadialGradient(0,0,0,0,0,R*2.8); g.addColorStop(0,`rgba(255,80,20,${0.5*op})`); g.addColorStop(0.35,`rgba(210,20,10,${0.25*op})`); g.addColorStop(1,'rgba(120,0,0,0)');
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,R*2.8,0,Math.PI*2); ctx.fill(); ctx.restore();
  ctx.lineCap='round'; ctx.lineJoin='round';
  for(let i=0;i<11;i++){
    const a0=_gpH(i+500)*Math.PI*2, L=R*(0.8+1.1*_gpH(i+510))*_gpSS(0.1,1,op);
    if(L<=0.5) continue;
    let x=px+Math.cos(a0)*R, y=py+Math.sin(a0)*R*0.34, a=a0; const pts=[[x,y]];
    for(let j=1;j<=6;j++){ a+=(_gpH(i*7+j+520)-0.5)*1.0; x+=Math.cos(a)*L/6; y+=Math.sin(a)*L/6*0.42; pts.push([x,y]); }
    for(const [lw,col,al] of [[R*0.1,'255,40,10',0.3],[R*0.04,'255,130,40',0.85],[R*0.014,'255,240,200',0.95]]){
      ctx.strokeStyle=`rgba(${col},${al*op})`; ctx.lineWidth=lw; ctx.beginPath();
      pts.forEach((p,j)=>j?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.stroke(); }
  }
  ctx.globalCompositeOperation='source-over';
  ctx.save(); ctx.translate(px,py); ctx.scale(1,0.34);
  ctx.beginPath(); ctx.arc(0,0,R,0,Math.PI*2); ctx.clip();
  g=ctx.createRadialGradient(0,0,0,0,0,R); g.addColorStop(0,'#000'); g.addColorStop(0.55,'#14000a'); g.addColorStop(1,'#5a0608');
  ctx.fillStyle=g; ctx.fillRect(-R,-R,2*R,2*R);
  ctx.globalCompositeOperation='lighter';
  for(let k=0;k<5;k++){ ctx.beginPath();
    for(let j=0;j<=30;j++){ const q=j/30, rr=R*q, an=k*Math.PI*2/5+q*3.4-lt*0.06; const X=Math.cos(an)*rr, Y=Math.sin(an)*rr; j?ctx.lineTo(X,Y):ctx.moveTo(X,Y); }
    ctx.strokeStyle=`rgba(255,40,20,${0.3*op})`; ctx.lineWidth=R*0.16; ctx.stroke();
    ctx.strokeStyle=`rgba(255,150,70,${0.35*op})`; ctx.lineWidth=R*0.035; ctx.stroke(); }
  ctx.restore();
  _gpPortalRim(px,py,R,op,lt,true);
  ctx.restore();
}
function _gpPortalRim(px,py,R,op,lt,back){
  if(op<=0) return;
  ctx.save(); ctx.globalCompositeOperation='lighter';
  ctx.save(); ctx.translate(px,py); ctx.scale(1,0.34);
  const a0=back?Math.PI:0, a1=back?Math.PI*2:Math.PI;
  for(const [lw,col] of [[R*0.24,`rgba(255,40,0,${0.35*op})`],[R*0.09,`rgba(255,120,30,${0.85*op})`],[R*0.03,`rgba(255,245,210,${0.95*op})`]]){
    ctx.strokeStyle=col; ctx.lineWidth=lw; ctx.beginPath(); ctx.arc(0,0,R,a0,a1); ctx.stroke(); }
  ctx.restore();
  for(let i=0;i<18;i++){
    const an=i/18*Math.PI*2+_gpH(i+600)*0.3, sn=Math.sin(an);
    if(back ? sn>0 : sn<=0) continue;
    const X=px+Math.cos(an)*R, Y=py+sn*R*0.34;
    const fh=R*(0.3+0.45*_gpH(i+610))*(0.65+0.35*Math.sin(lt*0.37+i*2.1))*op, fw=R*0.1;
    const lg=ctx.createLinearGradient(X,Y,X,Y-fh);
    lg.addColorStop(0,`rgba(255,150,50,${0.85*op})`); lg.addColorStop(0.45,`rgba(255,50,15,${0.5*op})`); lg.addColorStop(1,'rgba(120,0,0,0)');
    ctx.fillStyle=lg; ctx.beginPath(); ctx.moveTo(X-fw,Y);
    ctx.quadraticCurveTo(X-fw*0.5+Math.sin(lt*0.3+i)*fw, Y-fh*0.6, X+Math.sin(lt*0.25+i)*fw*0.9, Y-fh);
    ctx.quadraticCurveTo(X+fw*0.6, Y-fh*0.45, X+fw, Y); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
function _gpEmbers(px,py,R,a,lt,n,spread,rise,seed){
  if(a<=0) return;
  ctx.save(); ctx.globalCompositeOperation='lighter';
  for(let i=0;i<n;i++){
    const k=i+(seed||0), sp=0.006+0.009*_gpH(k+700), ph=(lt*sp+_gpH(k+710))%1;
    const X=px+(_gpH(k+720)-0.5)*R*spread+Math.sin(lt*0.05+i)*R*0.12, Y=py-ph*rise;
    const al=a*Math.sin(ph*Math.PI), r=R*(0.022+0.02*_gpH(k+730));
    ctx.fillStyle=`rgba(255,60,20,${al*0.25})`; ctx.beginPath(); ctx.arc(X,Y,r*3.2,0,Math.PI*2); ctx.fill();
    ctx.fillStyle=`rgba(255,${130+Math.round(110*_gpH(k+740))},60,${al})`; ctx.beginPath(); ctx.arc(X,Y,r,0,Math.PI*2); ctx.fill();
  }
  ctx.restore();
}

// 👻 QUỶ kiểu GIÁM NGỤC: thân áo choàng xanh-đen có vân khói, phần dưới TAN thành khói tả tơi, chỉ đôi mắt đỏ rực.
//    dis 0→1: tan hẳn thành khói (từ dưới lên, mắt tắt sau cùng). Dựng trên canvas phụ ở độ phân giải màn hình.
let _gpDemCv=null;
function _gpDrawDemon(k,x,yB,h,alpha,dis,lt,eyeBoost){
  const im=SC_DEMON_IMG; if(!(im.complete&&im.naturalWidth)) return;
  const FW=SC_DEMON_FW, FH=SC_DEMON_FH, w=h*FW/FH, Z=_gpZ();
  const ow=Math.max(8,Math.min(1600,Math.ceil(w*Z))), oh=Math.max(8,Math.ceil(ow*h/w));
  if(!_gpDemCv) _gpDemCv=document.createElement('canvas');
  const c=_gpDemCv, key=k+'|'+Math.round(dis*60)+'|'+(lt>>1)+'|'+ow+'x'+oh;
  if(c._key!==key){ c._key=key;
  if(c.width!==ow||c.height!==oh){ c.width=ow; c.height=oh; }
  const g=c.getContext('2d'); g.setTransform(1,0,0,1,0,0); g.globalAlpha=1; g.globalCompositeOperation='source-over'; g.clearRect(0,0,ow,oh);
  g.drawImage(im,k*FW,0,FW,FH,0,0,ow,oh);
  g.globalCompositeOperation='source-atop';
  const lg=g.createLinearGradient(0,0,0,oh);
  lg.addColorStop(0,'rgba(96,108,146,0.62)'); lg.addColorStop(0.35,'rgba(40,44,68,0.62)'); lg.addColorStop(1,'rgba(10,10,18,0.8)');
  g.fillStyle=lg; g.fillRect(0,0,ow,oh);
  for(let i=0;i<16;i++){   // vân khói / nếp áo choàng loang lổ
    const px=_gpH(i+1)*ow, py=_gpH(i+40)*oh*0.85+Math.sin(lt*0.02+i)*oh*0.01, r=ow*(0.1+0.12*_gpH(i+80));
    g.globalAlpha=0.36; g.save(); g.translate(px,py); g.rotate(i+lt*0.004); g.drawImage(_gpSmoke(i,i%3?GP_C.soul:'#8a96bc'),-r,-r,2*r,2*r); g.restore(); }
  g.globalAlpha=1; g.globalCompositeOperation='destination-in';
  const f0=Math.max(0,Math.min(0.98,0.55-0.7*dis)), f1=Math.max(f0+0.02,Math.min(1,0.93-0.7*dis));
  const top=1-_gpSS(0.55,1,dis);
  const mg=g.createLinearGradient(0,0,0,oh);
  mg.addColorStop(0,`rgba(0,0,0,${top})`); mg.addColorStop(f0,`rgba(0,0,0,${top})`); mg.addColorStop(f1,'rgba(0,0,0,0)'); mg.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=mg; g.fillRect(0,0,ow,oh);
  g.globalCompositeOperation='destination-out';   // đục mép dưới tả tơi bằng chính khói
  for(let i=0;i<14;i++){ const px=_gpH(i+200)*ow, py=oh*(f0+(f1-f0+0.1)*_gpH(i+230)), r=ow*(0.06+0.07*_gpH(i+260));
    g.globalAlpha=0.75; g.save(); g.translate(px,py); g.rotate(lt*0.012+i); g.drawImage(_gpSmokeSprites()[i%6],-r,-r,2*r,2*r); g.restore(); }
  g.globalAlpha=1; g.globalCompositeOperation='source-over';
  }
  ctx.save(); ctx.globalAlpha=alpha*(1-dis);   // sương lạnh xanh xám toả sau lưng cho tách khỏi nền tối
  const hz=ctx.createRadialGradient(x,yB-h*0.55,0,x,yB-h*0.55,h*0.6);
  hz.addColorStop(0,'rgba(110,125,170,0.32)'); hz.addColorStop(1,'rgba(110,125,170,0)');
  ctx.fillStyle=hz; ctx.fillRect(x-h*0.6,yB-h*1.15,h*1.2,h*1.2); ctx.restore();
  ctx.save(); ctx.globalAlpha=alpha;
  ctx.drawImage(c, x-w/2, yB-h, w, h);
  ctx.restore();
  const ea=alpha*(1-_gpSS(0.6,1,dis));
  if(ea>0.01){
    const e=_gpRedMask(im);
    ctx.save(); ctx.globalAlpha=ea;
    ctx.drawImage(e,k*FW,0,FW,FH,x-w/2,yB-h,w,h);
    ctx.globalCompositeOperation='lighter'; ctx.drawImage(e,k*FW,0,FW,FH,x-w/2,yB-h,w,h);
    ctx.restore();
    for(const [ex,ey] of _gpEyeCenters(im,k*FW,0,FW,FH))
      _gpEyeGlow(x-w/2+ex*w, yB-h+ey*h, h*0.075*(1+0.15*Math.sin(lt*0.2))*(eyeBoost||1), ea);
  }
}
// khói cuồn cuộn quanh chân + làn khói mảnh cuộn lên hai bên như vạt áo choàng rách
function _gpDemonSmoke(x,yB,h,lt,a,front){
  if(a<=0) return;
  for(let i=0;i<40;i++){ if((i%3===0)!==front) continue;
    const sp=0.004+0.005*_gpH(i+300), ph=(lt*sp+_gpH(i+310))%1;
    const bx=x+(_gpH(i+320)-0.5)*h*0.6, by=yB-h*0.04-_gpH(i+330)*h*0.34;
    const X=bx+(_gpH(i+320)-0.5)*h*0.55*ph+Math.sin(lt*0.02+i)*h*0.03, Y=by-ph*h*0.2;
    _gpSoul(i,X,Y,h*(0.08+0.13*ph+0.05*_gpH(i+340)),lt*0.006*(i%2?1:-1)+i,a*Math.sin(ph*Math.PI)*0.75);
  }
  if(!front) for(let t=0;t<5;t++){ const side=t%2?1:-1;
    for(let j=0;j<10;j++){ const q=j/10, ph=(lt*0.009+t*0.21+q*0.3)%1;
      const X=x+side*h*(0.18+0.16*q)+Math.sin(lt*0.03+j*0.6+t)*h*0.07, Y=yB-h*(0.15+0.6*ph);
      _gpPuff(j+t*9,GP_C.soul,X,Y,h*(0.05+0.035*q),lt*0.01+j,a*0.3*Math.sin(ph*Math.PI)); } }
}

// 🐌 vẽ 1 meme y như trong trận: cạnh dài = 2·size, cắt sát (_crop), viền màu dựng ở ĐỘ PHÂN GIẢI MÀN HÌNH
//    (viền cache ở cỡ gốc rồi bị zoom 2.5× sẽ vỡ răng cưa — đúng lỗi "viền vỡ").
function _gpSticker(img,x,y,s,o){
  o=o||{};
  if(img._crop===undefined) img._crop=computeCropBox(img)||null;
  const src=_stickerMask(img), c=img._crop||{sx:0,sy:0,sw:src.width,sh:src.height}, asp=c.sw/c.sh;
  let dw,dh; if(asp>=1){dw=s*2;dh=dw/asp;}else{dh=s*2;dw=dh*asp;}
  ctx.save(); ctx.globalAlpha*=(o.alpha==null?1:o.alpha);
  ctx.translate(x,y); ctx.rotate(o.rot||0); ctx.scale((o.flip?-1:1)*(o.sx||1), o.sy||1);
  if(o.ol){ const Z=Math.max(1,Math.round(_gpZ()*4)/4);
    ctx.save(); ctx.scale(1/Z,1/Z); ctx.shadowColor=o.ol; ctx.shadowBlur=(o.glow||4)*Z/2;
    _drawStickerOutline(img,c.sx,c.sy,c.sw,c.sh,dw*Z,dh*Z,(o.olW||Math.max(1.2,s*0.036))*Z,o.ol); ctx.restore(); }
  ctx.drawImage(src,c.sx,c.sy,c.sw,c.sh,-dw/2,-dh/2,dw,dh);
  if(o.tint>0){ ctx.globalAlpha*=o.tint; ctx.drawImage(_scEvilTint(img),c.sx,c.sy,c.sw,c.sh,-dw/2,-dh/2,dw,dh); }
  if(o.eyes>0){   // mắt đỏ phát sáng (Evil Gary)
    const m=_gpRedMask(img); ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=o.eyes;
    ctx.drawImage(m,c.sx,c.sy,c.sw,c.sh,-dw/2,-dh/2,dw,dh); ctx.restore();
    for(const [ex,ey] of _gpEyeCenters(img,c.sx,c.sy,c.sw,c.sh)) _gpEyeGlow(-dw/2+ex*dw,-dh/2+ey*dh,s*0.2*o.eyes,o.eyes);
  }
  ctx.restore(); return {dw,dh};
}
// kích thước vẽ (dw,dh) của 1 ảnh theo luật trong trận (cạnh dài = 2·size, cắt sát)
function _gpDims(img,s){
  if(img._crop===undefined) img._crop=computeCropBox(img)||null;
  const c=img._crop||{sw:img.naturalWidth||1,sh:img.naturalHeight||1}, asp=c.sw/c.sh;
  return asp>=1 ? [s*2,s*2/asp] : [s*2*asp,s*2];
}
// ❤️ thanh máu + 🍳 icon chảo y như trong trận (cùng công thức cỡ/vị trí với Fighter.draw và _cnDrawOver)
function _gpHpBar(x,y,s,alpha){
  if(alpha<=0.01) return;
  ctx.save(); ctx.globalAlpha*=alpha;
  _hpBarPaint(x,y-s-19,s*HP_BAR_W,HPB_H,{hp:GP_HP, max:GP_HP/GP_HP_FRAC, col:_hpCol(GP_HP_FRAC), num:HPB_NUM});
  const sp=_emojiSprite('🍳',64);
  if(sp){ const d=s*0.7, ix=x-d/2, iy=y-s*1.75-d/2, n=3;
    ctx.globalAlpha=alpha*0.25; ctx.drawImage(sp,ix,iy,d,d); ctx.globalAlpha=alpha;
    const fh=d*n/CN_UNLOCK_HITS; ctx.beginPath(); ctx.rect(ix,iy+d-fh,d,fh); ctx.clip(); ctx.drawImage(sp,ix,iy,d,d); }
  ctx.restore();
}

// 🕯️ NGHI THỨC: ngôi sao 5 cánh + vòng tròn vẽ dần bằng CÁT VÀNG CHÁY RỰC trên sàn (phối cảnh nằm nghiêng), sàn quanh
//    đó sẫm lại như đất; vòng NẾN TEALIGHT hiện ra và thắp lần lượt. prog 0→1 = vẽ tới đâu, lit 0→1 = thắp tới cây nào,
//    fl = loé sáng (lúc nổ). part: 'floor' (sàn + sao + nến phía sau) | 'front' (nến phía trước, đè lên nhân vật).
const GP_CANDLES=12;
function _gpCandlePos(i,cx,fy,Rc){ const an=-Math.PI/2+i/GP_CANDLES*Math.PI*2+0.13; return [cx+Math.cos(an)*Rc, fy+Math.sin(an)*Rc*0.5]; }
function _gpCandle(x,y,c,lit,lt,i,al,fl){
  ctx.save(); ctx.globalAlpha*=al;
  const fk=0.85+0.15*Math.sin(lt*0.5+i*1.7)*Math.sin(lt*0.23+i);
  if(lit>0){   // quầng sáng ấm hắt xuống sàn
    ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.translate(x,y); ctx.scale(1,0.5);
    const R=c*(3.2+1.5*fl)*fk, g=ctx.createRadialGradient(0,0,0,0,0,R);
    g.addColorStop(0,`rgba(255,170,70,${0.42*lit})`); g.addColorStop(0.4,`rgba(230,110,30,${0.16*lit})`); g.addColorStop(1,'rgba(160,60,0,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,R,0,Math.PI*2); ctx.fill(); ctx.restore(); }
  const w=c*1.15, h=c*0.6, ry=w*0.26;
  let g=ctx.createLinearGradient(x-w/2,0,x+w/2,0);            // thân nến sáp kem, tối dần hai bên
  g.addColorStop(0,'#b58f55'); g.addColorStop(0.35,'#f4e3bb'); g.addColorStop(0.7,'#e9cf98'); g.addColorStop(1,'#a3793f');
  ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(x-w/2,y-h); ctx.lineTo(x-w/2,y); ctx.ellipse(x,y,w/2,ry,0,Math.PI,0,true); ctx.lineTo(x+w/2,y-h); ctx.closePath(); ctx.fill();
  ctx.fillStyle='rgba(60,40,20,0.55)'; ctx.fillRect(x-w/2,y-h*0.32,w,h*0.07);   // vành cốc
  ctx.fillStyle='#fff3d2'; ctx.beginPath(); ctx.ellipse(x,y-h,w/2,ry,0,0,Math.PI*2); ctx.fill();
  if(lit>0){ ctx.save(); ctx.globalCompositeOperation='lighter';   // sáp sáng rực quanh bấc
    const gg=ctx.createRadialGradient(x,y-h,0,x,y-h,w/2); gg.addColorStop(0,`rgba(255,200,110,${0.7*lit})`); gg.addColorStop(1,'rgba(255,150,40,0)');
    ctx.fillStyle=gg; ctx.beginPath(); ctx.ellipse(x,y-h,w/2,ry,0,0,Math.PI*2); ctx.fill(); ctx.restore(); }
  ctx.strokeStyle='#2a1a0e'; ctx.lineWidth=Math.max(0.5,c*0.05); ctx.beginPath(); ctx.moveTo(x,y-h); ctx.lineTo(x,y-h-c*0.14); ctx.stroke();
  if(lit>0){   // ngọn lửa lung linh
    const fh=c*(0.75+0.35*fl)*fk*lit, fw=c*0.2, sw=Math.sin(lt*0.3+i)*fw*0.3, by=y-h-c*0.08;
    ctx.save(); ctx.globalCompositeOperation='lighter';
    let hg=ctx.createRadialGradient(x,by-fh*0.45,0,x,by-fh*0.45,fh*1.4); hg.addColorStop(0,`rgba(255,200,110,${0.5*lit})`); hg.addColorStop(1,'rgba(255,140,40,0)');
    ctx.fillStyle=hg; ctx.fillRect(x-fh*1.4,by-fh*1.85,fh*2.8,fh*2.8);
    const fg=ctx.createLinearGradient(x,by,x,by-fh); fg.addColorStop(0,`rgba(255,120,30,${0.9*lit})`); fg.addColorStop(0.35,`rgba(255,220,120,${lit})`); fg.addColorStop(1,'rgba(255,250,230,0)');
    ctx.fillStyle=fg; ctx.beginPath(); ctx.moveTo(x-fw,by); ctx.quadraticCurveTo(x-fw*1.1,by-fh*0.45,x+sw,by-fh); ctx.quadraticCurveTo(x+fw*1.1,by-fh*0.45,x+fw,by);
    ctx.quadraticCurveTo(x,by+fw*0.8,x-fw,by); ctx.fill();
    ctx.fillStyle=`rgba(255,255,245,${0.9*lit})`; ctx.beginPath(); ctx.ellipse(x+sw*0.3,by-fh*0.3,fw*0.35,fh*0.22,0,0,Math.PI*2); ctx.fill();
    ctx.restore(); }
  ctx.restore();
}
function _gpRitual(cx,fy,s,prog,lit,lt,part,fl){
  const Rs=s*1.75, Rc=s*2.35, c=s*0.3;
  if(part==='floor'){
    const ga=_gpSS(0,0.25,prog);
    if(ga>0){ ctx.save(); ctx.translate(cx,fy); ctx.scale(1,0.5);   // đất sẫm quanh vòng nghi thức
      const g=ctx.createRadialGradient(0,0,0,0,0,Rc*1.5); g.addColorStop(0,`rgba(26,16,10,${0.8*ga})`); g.addColorStop(0.7,`rgba(20,12,8,${0.6*ga})`); g.addColorStop(1,'rgba(20,12,8,0)');
      ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,Rc*1.5,0,Math.PI*2); ctx.fill(); ctx.restore(); }
    // ngôi sao + vòng tròn vẽ dần
    const P=[]; for(let k=0;k<5;k++){ const an=-Math.PI/2+k*Math.PI*2/5; P.push([Math.cos(an)*Rs,Math.sin(an)*Rs]); }
    const order=[0,2,4,1,3,0], segs=[];
    const cp=_gpSS(0,0.35,prog); if(cp>0) segs.push(['arc',cp]);
    for(let k=0;k<5;k++){ const q=Math.max(0,Math.min(1,(prog-0.35-k*0.13)/0.13)); if(q>0) segs.push(['ln',q,P[order[k]],P[order[k+1]]]); }
    if(segs.length){
      ctx.save(); ctx.translate(cx,fy); ctx.scale(1,0.5); ctx.globalCompositeOperation='lighter'; ctx.lineCap='round'; ctx.lineJoin='round';
      const path=()=>{ ctx.beginPath(); for(const sg of segs){
        if(sg[0]==='arc'){ ctx.moveTo(0,-Rs*0.92); ctx.arc(0,0,Rs*0.92,-Math.PI/2,-Math.PI/2+Math.PI*2*sg[1]); }
        else { const [,q,a,b]=sg; ctx.moveTo(a[0]*1.08,a[1]*1.08); ctx.lineTo(a[0]*1.08+(b[0]-a[0])*1.08*q, a[1]*1.08+(b[1]-a[1])*1.08*q); } } };
      const pu=0.85+0.15*Math.sin(lt*0.08)+0.6*fl;
      for(const [lw,col] of [[s*0.26,`rgba(255,120,30,${0.16*pu})`],[s*0.11,`rgba(255,160,60,${0.4*pu})`],[s*0.045,`rgba(255,215,130,${0.85*pu})`],[s*0.016,`rgba(255,250,225,${Math.min(1,0.95*pu)})`]]){
        ctx.strokeStyle=col; ctx.lineWidth=lw; path(); ctx.stroke(); }
      // hạt cát lấp lánh rải dọc nét vẽ
      for(const sg of segs){ const n=sg[0]==='arc'?60:26;
        for(let j=0;j<n;j++){ const f=j/n*sg[1], hh=_gpH(j*3+(sg[0]==='arc'?7:sg[2][0]|0)+2100); let X,Y;
          if(sg[0]==='arc'){ const an=-Math.PI/2+Math.PI*2*f; X=Math.cos(an)*Rs*0.92; Y=Math.sin(an)*Rs*0.92; }
          else { const [,,a,b]=sg; X=(a[0]+(b[0]-a[0])*f)*1.08; Y=(a[1]+(b[1]-a[1])*f)*1.08; }
          X+=(hh-0.5)*s*0.12; Y+=(_gpH(j+2200)-0.5)*s*0.12;
          ctx.fillStyle=`rgba(255,230,160,${(0.35+0.5*Math.abs(Math.sin(lt*0.1+j)))*pu*0.7})`; ctx.fillRect(X,Y,s*0.03,s*0.03); } }
      ctx.restore();
    }
  }
  for(let i=0;i<GP_CANDLES;i++){
    const [x,y]=_gpCandlePos(i,cx,fy,Rc), front=y>fy;
    if((part==='front')!==front) continue;
    const al=_gpSS(i/GP_CANDLES*0.5,i/GP_CANDLES*0.5+0.12,prog), li=_gpSS(i/GP_CANDLES,i/GP_CANDLES+0.06,lit);
    if(al>0) _gpCandle(x,y,c,li,lt,i,al,fl);
  }
}
// ⚫ KHỐI CẦU HẮC ÁM: lõi đen sâu, khói linh hồn cuộn xoáy bên trong, viền sáng lạnh; q>0 = đỏ ngầu âm ỉ sắp vỡ
function _gpSphere(cx,cy,R,a,lt,q){
  if(a<=0) return;
  ctx.save(); ctx.globalAlpha*=a;
  let g=ctx.createRadialGradient(cx-R*0.25,cy-R*0.3,R*0.05,cx,cy,R);
  g.addColorStop(0,'#1c1230'); g.addColorStop(0.5,'#08050f'); g.addColorStop(1,'#010003');
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(cx,cy,R,0,Math.PI*2); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(cx,cy,R,0,Math.PI*2); ctx.clip();
  for(let i=0;i<18;i++){ const rr=R*(0.15+0.8*_gpH(i+900)), an=_gpH(i+910)*6.28+lt*(0.025+0.035*_gpH(i+920))*(i%2?1:-1);
    _gpPuff(i,i%3?GP_C.soul:GP_C.haze,cx+Math.cos(an)*rr,cy+Math.sin(an)*rr*0.85,R*(0.35+0.25*_gpH(i+930)),an*1.5,0.22); }
  if(q>0){ ctx.globalCompositeOperation='lighter'; const pu=0.6+0.4*Math.sin(lt*(0.25+0.7*q));
    g=ctx.createRadialGradient(cx,cy,0,cx,cy,R); g.addColorStop(0,`rgba(255,50,30,${0.55*q*pu})`); g.addColorStop(0.55,`rgba(160,0,20,${0.25*q*pu})`); g.addColorStop(1,'rgba(80,0,0,0)');
    ctx.fillStyle=g; ctx.fillRect(cx-R,cy-R,2*R,2*R); }
  ctx.restore();
  ctx.globalCompositeOperation='lighter';
  g=ctx.createRadialGradient(cx,cy,R*0.74,cx,cy,R); g.addColorStop(0,'rgba(90,80,150,0)'); g.addColorStop(1,'rgba(125,115,200,0.4)');
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(cx,cy,R,0,Math.PI*2); ctx.fill();
  g=ctx.createRadialGradient(cx-R*0.38,cy-R*0.42,0,cx-R*0.38,cy-R*0.42,R*0.42); g.addColorStop(0,'rgba(210,200,255,0.18)'); g.addColorStop(1,'rgba(210,200,255,0)');
  ctx.fillStyle=g; ctx.fillRect(cx-R,cy-R,R*2,R*2);
  ctx.restore();
}
function _gpCrackPts(i,cx,cy,R){
  let a=_gpH(i+950)*6.283, r=R*0.1*_gpH(i+951), x=cx+Math.cos(a)*r, y=cy+Math.sin(a)*r; const pts=[[x,y]];
  for(let j=1;j<=9;j++){ a+=(_gpH(i*17+j+960)-0.5)*1.1; const st=R*(0.1+0.07*_gpH(i*13+j+970)); x+=Math.cos(a)*st; y+=Math.sin(a)*st; pts.push([x,y]);
    if(Math.hypot(x-cx,y-cy)>R*1.05) break; }
  return pts;
}
// vết nứt đỏ rực lan dần (3 lớp: quầng đỏ / đỏ cam / lõi trắng nóng) + tia sáng rò qua khe nứt lúc sắp vỡ
function _gpCracks(cx,cy,R,q,lt){
  if(q<=0) return; const Z=_gpZ();
  ctx.save(); ctx.beginPath(); ctx.arc(cx,cy,R,0,Math.PI*2); ctx.clip();
  ctx.globalCompositeOperation='lighter'; ctx.lineCap='round'; ctx.lineJoin='round';
  for(let i=0;i<12;i++){ const cp=_gpSS(i*0.05,0.5+i*0.04,q); if(cp<=0) continue;
    const pts=_gpCrackPts(i,cx,cy,R), n=Math.max(2,Math.ceil(pts.length*cp));
    for(const [lw,col] of [[R*0.2,'rgba(255,20,20,0.1)'],[R*0.12,'rgba(255,30,20,0.18)'],[R*0.07,'rgba(255,30,20,0.35)'],[R*0.03,'rgba(255,110,50,0.9)'],[R*0.011,'rgba(255,245,225,1)']]){
      ctx.strokeStyle=col; ctx.lineWidth=lw; ctx.beginPath();
      for(let j=0;j<n;j++){ const p=pts[j]; j?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]); } ctx.stroke(); }
  }
  ctx.restore();
  const lk=_gpSS(0.55,1,q); if(lk<=0) return;
  ctx.save(); ctx.globalCompositeOperation='lighter';
  for(let i=0;i<12;i++){ const pts=_gpCrackPts(i,cx,cy,R), p=pts[pts.length-1], an=Math.atan2(p[1]-cy,p[0]-cx), L=R*(0.8+1.2*_gpH(i+990))*lk, w=0.07;
    const g=ctx.createLinearGradient(cx,cy,cx+Math.cos(an)*(R+L),cy+Math.sin(an)*(R+L));
    g.addColorStop(0,'rgba(255,60,40,0)'); g.addColorStop(R/(R+L),`rgba(255,70,50,${0.4*lk})`); g.addColorStop(1,'rgba(255,0,0,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(cx,cy);
    ctx.lineTo(cx+Math.cos(an-w)*(R+L),cy+Math.sin(an-w)*(R+L)); ctx.lineTo(cx+Math.cos(an+w)*(R+L),cy+Math.sin(an+w)*(R+L)); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
// mảnh vỡ: 12 múi ngoài + 12 mảnh trong, mép gấp khúc (toạ độ quanh tâm cầu)
function _gpShards(R){
  if(_gpShards._R===R) return _gpShards._c;
  const N=12, A=[], out=[];
  for(let i=0;i<N;i++) A.push((i+(_gpH(i+1000)-0.5)*0.5)/N*6.283); A.push(A[0]+6.283);
  const mid=i=>R*(0.42+0.22*_gpH((i%N)+1010));
  for(let i=0;i<N;i++){
    const a0=A[i], a1=A[i+1], m0=mid(i), m1=mid(i+1), am=(a0+a1)/2, mm=(m0+m1)/2*(0.85+0.2*_gpH(i+1020));
    const outer=[]; for(let j=0;j<=6;j++){ const a=a0+(a1-a0)*j/6; outer.push([Math.cos(a)*R,Math.sin(a)*R]); }
    outer.push([Math.cos(a1)*m1,Math.sin(a1)*m1],[Math.cos(am)*mm,Math.sin(am)*mm],[Math.cos(a0)*m0,Math.sin(a0)*m0]);
    const inner=[[Math.cos(am)*R*0.06,Math.sin(am)*R*0.06],[Math.cos(a0)*m0,Math.sin(a0)*m0],[Math.cos(am)*mm,Math.sin(am)*mm],[Math.cos(a1)*m1,Math.sin(a1)*m1]];
    for(const [poly,isOut,id] of [[outer,true,i],[inner,false,i+N]]){
      const ctr=poly.reduce((s,p)=>[s[0]+p[0]/poly.length,s[1]+p[1]/poly.length],[0,0]);
      out.push({poly,ctr,am,isOut,id});
    }
  }
  _gpShards._R=R; _gpShards._c=out; return out;
}
// 😈 thân nhuộm tím-đen u ám (Gary đang bị chiếm xác) — cache 1 lần/ảnh
function _scEvilTint(img){
  if(img._scEvil) return img._scEvil;
  const src=_stickerMask(img);
  const c=document.createElement('canvas'); c.width=src.width; c.height=src.height;
  const g=c.getContext('2d'); g.drawImage(src,0,0);
  g.globalCompositeOperation='source-atop'; g.fillStyle='rgba(22,6,34,0.88)'; g.fillRect(0,0,c.width,c.height);
  img._scEvil=c; return c;
}
function _scDrawDemonFrame(k, x, yBottom, hDraw, alpha, sc){
  const im=SC_DEMON_IMG; if(!(im.complete && im.naturalWidth>0)) return false;
  const h=hDraw*sc, w=h*SC_DEMON_FW/SC_DEMON_FH;
  ctx.save(); ctx.globalAlpha=Math.max(0,alpha);
  ctx.drawImage(im, k*SC_DEMON_FW,0,SC_DEMON_FW,SC_DEMON_FH, x-w/2, yBottom-h, w, h);
  ctx.restore(); return true;
}
// 👿 (dự phòng lúc ảnh chưa nạp) bóng quỷ vẽ tay cho khối "Quỷ trỗi dậy": thân đen có sừng + viền đỏ âm ỉ, 2 mắt đỏ, đôi cánh dơi.
//    wing 0→1 = cánh từ khép sát lưng tới bung hết cỡ. sc = thu nhỏ khi bay xa.
function _scDrawDemon(x, y, h, wing, eyeOn, alpha, sc){
  ctx.save(); ctx.translate(x,y); ctx.scale(sc,sc); ctx.globalAlpha=Math.max(0,alpha);
  const w=h*0.62;
  // đôi cánh (vẽ trước, nằm sau thân)
  if(wing>0.01){
    for(const sd of [-1,1]){
      ctx.save(); ctx.scale(sd,1);
      ctx.translate(w*0.28,-h*0.12);
      ctx.rotate(-0.9+0.9*wing); ctx.scale(0.25+0.75*wing, 0.4+0.6*wing);
      const L=h*1.25;
      ctx.beginPath(); ctx.moveTo(0,0);
      ctx.quadraticCurveTo(L*0.45,-h*0.62, L,-h*0.42);                  // mép trên cánh
      ctx.lineTo(L*0.92,h*0.02); ctx.quadraticCurveTo(L*0.8,-h*0.08, L*0.7,h*0.12);   // 3 móng cánh
      ctx.quadraticCurveTo(L*0.55,-h*0.02, L*0.42,h*0.2); ctx.quadraticCurveTo(L*0.28,h*0.02, L*0.12,h*0.22);
      ctx.closePath();
      ctx.fillStyle='#050005'; ctx.fill();
      ctx.lineWidth=Math.max(1,h*0.018); ctx.strokeStyle='rgba(183,28,28,0.85)'; ctx.stroke();
      ctx.restore();
    }
  }
  // thân + đầu có sừng
  ctx.beginPath();
  ctx.moveTo(-w*0.5,h*0.5); ctx.quadraticCurveTo(-w*0.62,-h*0.05,-w*0.3,-h*0.18);   // vai trái
  ctx.lineTo(-w*0.3,-h*0.38); ctx.lineTo(-w*0.42,-h*0.72); ctx.lineTo(-w*0.14,-h*0.47);   // sừng trái
  ctx.quadraticCurveTo(0,-h*0.56, w*0.14,-h*0.47); ctx.lineTo(w*0.42,-h*0.72); ctx.lineTo(w*0.3,-h*0.38);  // sừng phải
  ctx.lineTo(w*0.3,-h*0.18); ctx.quadraticCurveTo(w*0.62,-h*0.05, w*0.5,h*0.5); ctx.closePath();
  ctx.fillStyle='#030003'; ctx.fill();
  ctx.lineWidth=Math.max(1,h*0.02); ctx.strokeStyle='rgba(255,23,68,0.7)'; ctx.stroke();
  // mắt đỏ
  if(eyeOn){
    ctx.globalCompositeOperation='lighter';
    for(const sd of [-1,1]){ const ex=sd*w*0.13, ey=-h*0.33;
      const g=ctx.createRadialGradient(ex,ey,0,ex,ey,h*0.09); g.addColorStop(0,'rgba(255,90,90,1)'); g.addColorStop(1,'rgba(255,0,0,0)');
      ctx.fillStyle=g; ctx.beginPath(); ctx.arc(ex,ey,h*0.09,0,Math.PI*2); ctx.fill();
      ctx.fillStyle='#ffebee'; ctx.beginPath(); ctx.ellipse(ex,ey,h*0.035,h*0.015,sd*0.35,0,Math.PI*2); ctx.fill(); }
  }
  ctx.restore();
}
// 💥 mảnh vỡ cho khối "Quỷ trỗi dậy": cắt lưới avatar Evil Larry + Gary thành mảnh (y cách game cắt mảnh lúc meme chết).
//    Larry đứng bên trái, Gary bên phải — như vừa hết trận 1vs1 giữa 2 con. Ảnh chưa nạp xong thì báo pending để dựng lại.
function _scBuildLarryShards(){
  const out={ list:[], pending:null }; const waits=[];
  const srcs=[['evillarry',0.3,0.6],['gary',0.7,0.45]];
  let si=0;
  for(const [key,px,py] of srcs){
    const r=roster.find(x=>x && x.charKey===key); if(!r || !r.avatarUrl) continue;
    const im=_scImgCache[r.avatarUrl] || (()=>{ const i=new Image(); i.src=r.avatarUrl; _scImgCache[r.avatarUrl]=i; return i; })();
    if(!(im.complete && im.naturalWidth>0)){ waits.push(im); continue; }
    const d=W*0.22, asp=im.naturalWidth/im.naturalHeight;
    const sheet=_buildShardSheet({img:im, sx:0, sy:0, sw:im.naturalWidth, sh:im.naturalHeight, dw:asp>=1?d:d*asp, dh:asp>=1?d/asp:d});
    if(!sheet) continue;
    const G=_SHARD_GRID, cw=sheet.width/G, ch=sheet.height/G;
    for(let rr=0;rr<G;rr++) for(let cc=0;cc<G;cc++){
      const _cx=Math.floor(cc*cw), _cy=Math.floor(rr*ch), _cw=Math.ceil(cw), _ch=Math.ceil(ch);
      if(!_shardCellHasInk(sheet,_cx,_cy,_cw,_ch)) continue;
      const n=out.list.length;
      out.list.push({ img:sheet, sx:_cx, sy:_cy, sw:_cw, sh:_ch,
        x0:W*px+(cc+0.5)*cw-sheet.width/2, y0:H*py+(rr+0.5)*ch-sheet.height/2,
        dl:_scSeed(n+si*97,3)*0.35, rot:(_scSeed(n,5)-0.5)*0.6, spin:(_scSeed(n,6)-0.5)*9 });
    }
    si++;
  }
  if(waits.length) out.pending=()=>waits.some(i=>i.complete && i.naturalWidth>0);
  return out;
}
// ⛧ bake NGÔI SAO VỆT MÁU của Evil Larry ra 1 bitmap cỡ sàn — nét y hệt _elStamp() trong trận (đỏ thẫm dày có quầng
//    + lõi đỏ tươi chạy giữa), đi đúng đường _elBuildPath() mà Larry bò theo.
function _scBakeLarryStar(lsz){
  const cv=document.createElement('canvas'); cv.width=Math.ceil(W*_ARENA_SS); cv.height=Math.ceil(H*_ARENA_SS);
  const g=cv.getContext('2d'); g.scale(_ARENA_SS,_ARENA_SS); g.lineJoin='round'; g.lineCap='round';
  const P=_elBuildPath(lsz), w=Math.max(6, lsz*0.62);
  const path=()=>{ g.beginPath(); g.moveTo(P[0].x,P[0].y); for(let i=1;i<P.length;i++) g.lineTo(P[i].x,P[i].y); };
  g.shadowColor='#5b0000'; g.shadowBlur=w*0.42; g.strokeStyle='#5b0000'; g.lineWidth=w; path(); g.stroke();
  g.shadowBlur=0; g.strokeStyle='#c62828'; g.lineWidth=w*0.42; path(); g.stroke();
  return cv;
}
function _scFillAll(){ ctx.fillRect(-W, -H*1.5, W*3, H*4); }
function _scPaintBg(kind, vw, vh){
  if(kind==='arena'){ if(!_skyCache || _skyCache.vw!==vw || _skyCache.vh!==vh || _skyCache.ss!==_ARENA_SS) _skyCache=_skyBuild(vw,vh); ctx.drawImage(_skyCache.c,0,0,vw,vh); }   // 🌌 nền trời (mặt sân vẽ riêng — _floorDraw)
  else { ctx.fillStyle='#000000'; ctx.fillRect(0,0,vw,vh); }
  if(kind==='blackhole' && BLACKHOLE_IMG.complete && BLACKHOLE_IMG.naturalWidth){
    // khung ăn theo _scT nên tua tới đâu ra đúng khung đó — quay lại nhiều lần vẫn khớp nhau
    const _bhI=((Math.floor(_scT/BH_LOOP_TICKS*BH_N)%BH_N)+BH_N)%BH_N;
    const _bhSx=(_bhI%BH_COLS)*BH_FW, _bhSy=Math.floor(_bhI/BH_COLS)*BH_FH;
    // phủ KÍN khung (cover) rồi cắt bớt 2 mép — tâm hố đen nằm giữa ảnh nên không mất gì
    const _bhK=Math.max(vw/BH_FW, vh/BH_FH);
    const _bhW=BH_FW*_bhK, _bhH=BH_FH*_bhK;
    ctx.drawImage(BLACKHOLE_IMG, _bhSx,_bhSy,BH_FW,BH_FH, (vw-_bhW)/2,(vh-_bhH)/2,_bhW,_bhH);
  }
}
// nền đang hiệu lực tại tick t: {tu, toi, mix} — mix 0→1 là đang mờ chồng từ nền cũ sang nền mới
function _scBgAt(t){
  const cs=SCENE.clips.filter(c=>c.type==='bg' && c.t0<=t).sort((m,n)=>m.t0-n.t0);
  let tu=SCENE.bg||'arena', toi=tu, mix=1;
  for(const c of cs){
    tu=toi; toi=c.p.kind||'black';
    const f=Math.max(1, c.p.fade|0);
    mix=Math.min(1,(t-c.t0)/f);
  }
  return {tu, toi, mix};
}

// ===================== VẼ 1 KHUNG HÌNH =====================
// 🗣️ tiếng quỷ xì xầm nhỏ (mẫu larry_whisper của Evil Larry) chạy nền, lặp, CHỈ khi đang phát phim và có khối
//    'Quỷ trỗi dậy' đang chiếu. Hết khối / dừng phim / thoát Scene Builder là tắt.
let _scWhisperSfx=null;
let _scLaughSfx=null;   // tiếng cười bóng quỷ — dài hơn phần bay nên phải tắt được khi dừng/thoát
function _scStopLaugh(){ if(_scLaughSfx){ try{ _scLaughSfx.pause(); _scLaughSfx.currentTime=0; }catch(e){} _scLaughSfx=null; } _gpStopSouls(); }
let _gpSoulSfx=null;   // 👻 Gary bị nhập: tiếng linh hồn bị hút (kênh riêng để không cắt tiếng meow đang kêu dở)
function _gpStopSouls(){ if(_gpSoulSfx){ try{ _gpSoulSfx.pause(); _gpSoulSfx.currentTime=0; }catch(e){} _gpSoulSfx=null; } }
function _scStopWhisper(){ if(_scWhisperSfx){ _stopLoopAudio(_scWhisperSfx); _scWhisperSfx=null; } }
function _scSyncWhisper(act){
  const lr=act.find(c=>c.type==='larryrise'), gp=act.find(c=>c.type==='garypossess');
  const gt=gp ? (_scT-gp.t0)/GP_F : -1;   // 😈 Gary bị nhập: xì xầm lúc quỷ còn hiện diện, nền ghê rợn từ lúc cổng mở tới hết
  const on = _scPlaying && (!!lr || (!!gp && gt>=GP_T.portal && gt<GP_T.hit));
  if(on && !_scWhisperSfx){
    const a=AUDIO_SAMPLES['larry_whisper']?.cloneNode();
    if(a){ a.loop=true; a.volume=0.35; _mixRoute(a); a.play().catch(()=>{}); _scWhisperSfx=a; }
  } else if(!on) _scStopWhisper();
  // 🎻 NỀN GHÊ RỢN: bắt đầu đúng lúc zoom vào tâm sao (u=0.22) → chạy nền tới HẾT khối cảnh. Nhỏ đi 30% (mức 0.7).
  const onT = _scPlaying && ((!!lr && (_scT-lr.t0) >= Math.floor(0.22*lr.len)) || (!!gp && gt>=GP_T.portal));
  if(onT && !_scTerrorSfx){
    const a=AUDIO_SAMPLES['sc_terror']?.cloneNode();
    if(a){ a.volume=0.7; _mixRoute(a); a.play().catch(()=>{}); _scTerrorSfx=a; }
  } else if(!onT) _scStopTerror();
}
let _scTerrorSfx=null;
function _scStopTerror(){ if(_scTerrorSfx){ _stopLoopAudio(_scTerrorSfx); _scTerrorSfx=null; } }
function _scRenderFrame(){
  const t=_scT;
  ctx.save(); ctx.setTransform(_ARENA_SS,0,0,_ARENA_SS,0,0);
  const _scVW=_viewW||W, _scVH=_viewH||H;
  const _bg=_scBgAt(t);
  _scPaintBg(_bg.tu, _scVW, _scVH);
  if(_bg.mix<1){ ctx.save(); ctx.globalAlpha=_bg.mix; _scPaintBg(_bg.toi,_scVW,_scVH); ctx.restore(); }
  else _scPaintBg(_bg.toi, _scVW, _scVH);
  ctx.restore();
  updateShake();
  ctx.save();
  ctx.translate((_viewW||W)/2+(screenShake.x||0), (_viewH||H)/2+(screenShake.y||0));
  ctx.translate(-W/2,-H/2);
  const act=SCENE.clips.filter(c=>t>=c.t0 && t<c.t0+c.len).sort((m,n)=>m.lane-n.lane);
  // 🎥 CAMERA CẢNH: khối nào có hàm cam(c,lt,u) thì cả sàn, tường, diễn viên, hiệu ứng đều zoom/lia theo
  for(const c of act){ const B=SC_BLOCKS[c.type]; if(!B||!B.cam) continue;
    const cm=B.cam(c, t-c.t0, (t-c.t0)/c.len); if(!cm) continue;
    ctx.translate(W/2,H/2); ctx.scale(cm.z,cm.z); ctx.translate(-cm.x,-cm.y); break; }   // (x,y) = điểm camera nhìn vào
  if(_bg.toi==='arena'){ _floorDraw(); _camDrawArenaEdge(); }   // 🪨 sân đá + viền · nền đen/hố đen thì bỏ luôn sàn + khung viền cho sạch
  _scSyncWhisper(act);   // 🗣️ tiếng quỷ xì xầm của Evil Larry chạy nền khi khối 'Quỷ trỗi dậy' đang chiếu
  const run=(cls)=>{ for(const c of act){ const B=SC_BLOCKS[c.type]; if(!B||B.cls!==cls) continue;
    const an=_scClipAnim(c,t);
    ctx.save();
    let bak=null;
    if(an){
      bak={x:c.p.x,y:c.p.y,size:c.p.size,ang:c.p.ang};
      c.p.x=an.x; c.p.y=an.y;
      if(c.p.size!==undefined) c.p.size=an.size;
      if(c.p.ang!==undefined)  c.p.ang=an.ang;
      if(an.alpha<1) ctx.globalAlpha*=Math.max(0,an.alpha);
    }
    try{ B.draw(c, t-c.t0, (t-c.t0)/c.len); }catch(e){}
    if(bak) Object.assign(c.p,bak);
    ctx.restore();
  } };
  run('fl');                                        // lớp SÀN (dưới chân diễn viên)
  for(const a of SCENE.actors) _scDrawActor(a,t);
  run('act');
  run('ov');                                        // lớp TRÊN (hiệu ứng phủ)
  { const o=_scSelObj(); if(o){ _scDrawGuides(); _scDrawBox(o); } }
  ctx.restore();
}
function _scLoopFn(){
  if(!sceneCtx) return;
  if(_scPlaying){
    _scT++;
    if(_scT>=SCENE.dur){ if(_scLoop){ _scT=0; for(const c of SCENE.clips){ c._E=null; c._last=-9; } } else { _scT=SCENE.dur-1; _scPlaying=false; _scSyncTop(); } }
  }
  _scRenderFrame();
  _scMovePlayhead();
  if(_scPlayer && _cinePanelCur) _cinePanelCur.update();
  _scRaf=requestAnimationFrame(_scLoopFn);
}

// ===================== THƯ VIỆN BÊN TRÁI =====================
const SC_TABS=[['meme','Meme'],['prop','Đạo cụ'],['vfx','VFX'],['film','Film'],['preset','Cảnh mẫu']];
function scSetTab(k){
  _scTab=k;
  for(const [id] of SC_TABS){ const el=document.getElementById('scTab_'+id); if(el) el.classList.toggle('on',id===k); }
  _scRenderLib();
}
function _scMkItem(box, html, payload){
  const d=document.createElement('div');
  d.className='sc-item'; d.draggable=true; d.innerHTML=html;
  d.ondragstart=e=>{ e.dataTransfer.setData('text/plain',payload); };
  box.appendChild(d);
  return d;
}
function _scRenderLib(){
  const b=document.getElementById('scLibBody'); if(!b) return;
  b.innerHTML='';
  if(_scTab==='meme'){
    roster.forEach((r,i)=>{
      if(!r || !r.charKey) return;
      const av=r.avatarUrl ? '<img src="'+(window.ASSETS?ASSETS.thumb(r.avatarUrl):r.avatarUrl)+'">' : '<span class="ic">'+((CHAR_DEFS[r.charKey]&&CHAR_DEFS[r.charKey].emoji)||'❓')+'</span>';
      _scMkItem(b, av+'<span>'+(r.name||r.charKey)+'</span>', 'meme:'+i);
    });
    if(!b.children.length) b.innerHTML='<div style="color:#666;font-size:0.62rem">Chưa có meme nào trong roster.</div>';
  } else if(_scTab==='vfx'){
    // 🎞️ kho VFX sprite sheet do chính m upload — thả thẳng 1 cái vào timeline là ra clip đã chọn sẵn tên đó
    vfxLibrary.forEach(v=>{
      const th=v.url ? '<img src="'+v.url+'">' : '<span class="ic">🎞️</span>';
      _scMkItem(b, th+'<span>'+(v.name||'?')+'</span>', 'vfx:'+(v.name||''));
    });
    if(!b.children.length) b.innerHTML='<div style="color:#666;font-size:0.62rem">Kho VFX đang trống. Vào ⚙️ → 🎬 VFX Library để thêm.</div>';
  } else if(_scTab==='prop'){
    for(const k in SC_PROPS){
      const P=SC_PROPS[k];
      const im=_scPropImg(k);
      _scMkItem(b, `<img src="${im?im.src:''}">`+'<span>'+P.name+'</span>', 'prop:'+k);
    }
  } else if(_scTab==='preset'){
    // bấm 1 phát nạp nguyên đoạn — không kéo thả, vì đây là CẢ cảnh chứ không phải 1 khối
    for(const P of SC_PRESETS){
      const d=document.createElement('div');
      d.className='sc-item'; d.style.cursor='pointer'; d.title=P.desc;
      d.innerHTML='<span class="ic">'+P.ic+'</span><span>'+P.name+
        '<br><span style="opacity:.5;font-size:0.55rem;line-height:1.25;display:block;margin-top:2px">'+P.desc+'</span></span>';
      d.onclick=()=>scLoadPreset(P.id);
      b.appendChild(d);
    }
  } else {
    for(const k of (SC_GROUPS[_scTab]||[])){
      const B=SC_BLOCKS[k]; if(!B) continue;
      _scMkItem(b, '<span class="ic">'+B.ic+'</span><span>'+B.name+'</span>', 'blk:'+k);
    }
  }
}

// ===================== 🎬 CẢNH MẪU: hoạt cảnh dựng sẵn, bấm 1 phát là có nguyên đoạn =====================
// Mỗi cảnh mẫu là 1 đoạn phim HOÀN CHỈNH: diễn viên + toàn bộ khối cảnh đã xếp sẵn trên timeline,
// nạp xong là bấm ▶ xem/quay được ngay, rồi muốn sửa gì thì kéo thả như cảnh tự dựng.
// Diễn viên ghi theo charKey (không phải số thứ tự roster) để roster đổi thứ tự vẫn nạp đúng meme.
function _scRi(key){ const i=roster.findIndex(r=>r&&r.charKey===key); return i<0?0:i; }

const SC_PRESETS=[
  { id:'title', ic:'🎬', name:'Khai màn', desc:'Chớp sáng → nhân vật hiện lên phóng to → tên phim', bg:'black', dur:480, lanes:5,
    build(N){
      const hero={ id:N(), rosterIdx:_scRi('catvader'), x:50, y:58, size:40, rot:0, flip:false, flipY:false, outline:'', outlineW:3 };
      return { actors:[hero], clips:[
        { id:N(), type:'fade',  lane:1, t0:0,   len:1,   p:{who:hero.id, to:0} },
        { id:N(), type:'flash', lane:0, t0:30,  len:20,  p:{col:'#ffffff', a:60} },
        { id:N(), type:'fade',  lane:1, t0:40,  len:50,  p:{who:hero.id, to:100} },
        { id:N(), type:'scale', lane:2, t0:40,  len:70,  p:{who:hero.id, to:150} },
        { id:N(), type:'shake', lane:3, t0:105, len:20,  p:{str:10} },
        { id:N(), type:'text',  lane:4, t0:120, len:240, p:{t:'MEME BATTLE', x:50, y:20, size:44, col:'#ffd54f'} },
        { id:N(), type:'text',  lane:0, t0:150, len:210, p:{t:'AUTO BATTLER', x:50, y:30, size:20, col:'#90caf9'} },
      ]};
    }},

  { id:'garypossess', ic:'😈', name:'Gary bị nhập', desc:'Gary vừa thắng đang đi lại, camera zoom vào → camera lùi ra, Gary đứng yên, cổng địa ngục mở ở góc, bóng quỷ trồi lên cười → hoá khói đen bay vào Gary → Gary ngửa lên, hắc ám từ mọi phía tụ thành khối cầu → vỡ tung ra Evil Gary', bg:'arena', dur:800, lanes:1,
    build(N){
      return { actors:[], clips:[
        { id:N(), type:'garypossess', lane:0, t0:0, len:800, p:{zoom:250} },
      ]};
    }},

  { id:'larryrise', ic:'🦇', name:'Quỷ trỗi dậy', desc:'Hết trận Evil Larry vs Gary: ngôi sao quỷ hút mảnh vỡ 2 con vào tâm → zoom nhẹ vào tâm → bóng quỷ nhô lên, nói, chớp mắt → bung cánh, cười, bay vụt đi', bg:'arena', dur:480, lanes:2,
    build(N){
      return { actors:[], clips:[
        { id:N(), type:'larryrise', lane:0, t0:0, len:480, p:{zoom:120} },
      ]};
    }},

  { id:'ritual', ic:'⛧', name:'Nghi lễ triệu hồi', desc:'Ngôi sao quỷ vẽ dần → sét tím → con mắt khổng lồ nhìn chằm chằm', bg:'black', dur:760, lanes:5,
    build(N){
      const w={ id:N(), rosterIdx:_scRi('mewingcat'), x:50, y:72, size:110, rot:0, flip:false, flipY:false, outline:'', outlineW:3 };
      return { actors:[w], clips:[
        { id:N(), type:'pentagram', lane:0, t0:20,  len:260, p:{dark:100, hold:25} },
        { id:N(), type:'lightning', lane:1, t0:210, len:40,  p:{x:50, y:28, col:'tim'} },
        { id:N(), type:'shake',     lane:2, t0:212, len:24,  p:{str:18} },
        { id:N(), type:'text',      lane:3, t0:230, len:150, p:{t:'SOMETHING WOKE UP', x:50, y:14, size:22, col:'#ce93d8'} },
        { id:N(), type:'eye',       lane:1, t0:300, len:210, p:{gaze:w.id, rx:94} },
        { id:N(), type:'text',      lane:3, t0:400, len:150, p:{t:'IT SEES YOU', x:50, y:14, size:26, col:'#ff5252'} },
        { id:N(), type:'flash',     lane:4, t0:540, len:16,  p:{col:'#b71c1c', a:70} },
        { id:N(), type:'shake',     lane:2, t0:540, len:26,  p:{str:22} },
      ]};
    }},

  { id:'duel', ic:'⚔️', name:'Song đấu', desc:'Hai bên tiến vào giữa → va chạm chớp trắng → một bên vỡ tan, K.O.', bg:'black', dur:900, lanes:5,
    build(N){
      const a={ id:N(), rosterIdx:_scRi('yuki'),     x:16, y:55, size:100, rot:0, flip:false, flipY:false, outline:'', outlineW:3 };
      const b={ id:N(), rosterIdx:_scRi('catvader'), x:84, y:55, size:100, rot:0, flip:true,  flipY:false, outline:'', outlineW:3 };
      return { actors:[a,b], clips:[
        { id:N(), type:'text',      lane:4, t0:0,   len:120, p:{t:'VS', x:50, y:24, size:58, col:'#ffffff'} },
        { id:N(), type:'move',      lane:0, t0:120, len:130, p:{who:a.id, x:41, y:55, gait:'hop'} },
        { id:N(), type:'move',      lane:1, t0:120, len:130, p:{who:b.id, x:59, y:55, gait:'hop'} },
        { id:N(), type:'flash',     lane:2, t0:250, len:16,  p:{col:'#ffffff', a:80} },
        { id:N(), type:'shake',     lane:3, t0:250, len:30,  p:{str:24} },
        { id:N(), type:'lightning', lane:4, t0:250, len:40,  p:{x:50, y:52, col:'vang'} },
        { id:N(), type:'shatter',   lane:1, t0:290, len:120, p:{who:b.id, suck:'1', n:54} },
        { id:N(), type:'text',      lane:4, t0:310, len:180, p:{t:'K.O.', x:50, y:28, size:60, col:'#ff5252'} },
        { id:N(), type:'scale',     lane:0, t0:460, len:90,  p:{who:a.id, to:150} },
      ]};
    }},

  { id:'chillhell', ic:'😎', name:'Chill Guy xuống địa ngục', desc:'Phim dài 33s: lơ lửng trong hố đen → cổng lửa hút vào → rơi nhanh xuống địa ngục → đi bộ qua cầu linh hồn → hành lang có cửa chờ sẵn cuối đường → đẩy cửa vào → UIA làm DJ giữa biển lửa và khán giả', bg:'blackhole', dur:1960, lanes:9,
    build(N){
      const P=(k,x,y,size)=>({id:N(), propKey:k, x, y, size, rot:0, flip:false, flipY:false, outline:'', outlineW:3});
      const M=(key,x,y,size)=>({id:N(), rosterIdx:_scRi(key), x, y, size, rot:0, flip:false, flipY:false, outline:'', outlineW:3});
      // thứ tự trong mảng = thứ tự vẽ → cảnh vật trước, nhân vật sau
      const t1=P('torch',12,26,110), t2=P('torch',88,26,110);
      const c1=P('pillar',8,58,300), c2=P('pillar',92,58,300);
      const doorFar=P('door',50,45,90);        // cửa đứng chờ sẵn ở CUỐI hành lang, trước khi vào cảnh đẩy cửa cận
      const dOpen=P('doorOpen',50,60,300);
      const sp1=P('speaker',13,33,180), sp2=P('speaker',87,33,180);
      const buc=P('stage',50,52,470), gian=P('truss',50,11,460);
      const booth=P('djbooth',50,43,290);
      const cg1=M('chillguy',9,54,110);       // Chill Guy cảnh hố đen — bắt đầu SÁT MÉP TRÁI
      const cg2=M('chillguy',50,-14,110);     // Chill Guy cảnh địa ngục
      const uia=M('uiacat',50,26,140);
      const A=[t1,t2,c1,c2,doorFar,dOpen,gian,buc,sp1,sp2,booth,cg1,cg2,uia];
      const an=(o,t0)=>({id:N(), type:'fade', lane:6, t0, len:1, p:{who:o.id, to:0}});
      // 🕺 lắc: chuỗi lệnh xoay qua lại liên tục trên 1 lớp riêng, biên độ lớn dần rồi giữ
      const lac=(o,t0,soNhip,nhip,bien,lane)=>Array.from({length:soNhip},(_,i)=>
        ({id:N(), type:'rotate', lane, t0:t0+i*nhip, len:nhip, p:{who:o.id, to:(i%2?bien:-bien)}}));
      const hien=(o,t0,len)=>({id:N(), type:'fade', lane:6, t0, len, p:{who:o.id, to:100}});
      // 🔊 đập theo bass: xen kẽ scale to/nhỏ liên tục trên 1 lớp riêng, y hệt cách "lắc" của UIA
      const bump=(o,t0,soNhip,nhip,to1,to2,lane)=>Array.from({length:soNhip},(_,i)=>
        ({id:N(), type:'scale', lane, t0:t0+i*nhip, len:nhip, p:{who:o.id, to:(i%2?to2:to1)}}));
      const C=[
        // ẩn hết mọi thứ của các cảnh sau
        an(t1,0),an(t2,0),an(c1,0),an(c2,0),an(doorFar,0),
        an(dOpen,0),an(gian,0),an(buc,0),an(sp1,0),an(sp2,0),an(booth,0),an(cg2,0),an(uia,0),

        // ── CẢNH 1 (0-4s): lơ lửng trong hố đen ──
        {id:N(), type:'bg',     lane:0, t0:0,   len:20,  p:{kind:'blackhole', fade:1}},
        // trôi thẳng tới ĐÚNG MIỆNG CỔNG rồi chui hẳn vào trong, không bay vượt qua.
        {id:N(), type:'move',   lane:3, t0:0, len:330, p:{who:cg1.id, x:85, y:50, gait:'flat'}},
        {id:N(), type:'rotate', lane:1, t0:0, len:330, p:{who:cg1.id, to:400}},   // xoay chậm đều theo quán tính
        {id:N(), type:'scale',  lane:0, t0:276, len:54, p:{who:cg1.id, to:16}},   // lọt qua khe hẹp thì bé lại
        {id:N(), type:'text',   lane:5, t0:20,  len:170, p:{t:'JUST A CHILL GUY', x:50, y:12, size:22, col:'#90caf9'}},

        // ── CẢNH 2 (4-8s): cổng mở ra và hút vào ──
        // cổng ở sát mép phải: TRÔI GẦN TỚI mới mở, xuyên qua xong là khép lại ngay. Không hút, không kéo.
        {id:N(), type:'firegate', lane:5, t0:205, len:185, p:{x:85, y:50, h:74, hold:48, col:'#ff7a18'}},
        {id:N(), type:'text',   lane:4, t0:212, len:120, p:{t:'SOMETHING OPENED', x:50, y:12, size:20, col:'#ffb74d'}},
        {id:N(), type:'fade',   lane:6, t0:300, len:30,  p:{who:cg1.id, to:0}},   // chui hẳn vào trong
        {id:N(), type:'shake',  lane:4, t0:308, len:24,  p:{str:16}},
        {id:N(), type:'flash',  lane:2, t0:330, len:18,  p:{col:'#ff7a18', a:82}},

        // ── CẢNH 3 (~6-9.5s): RƠI NHANH xuống địa ngục ──
        // (rút len từ 230→120: rơi chỉ còn 2s thay vì gần 4s, đúng yêu cầu "rơi nhanh")
        {id:N(), type:'bg',     lane:0, t0:372, len:60,  p:{kind:'black', fade:40}},
        hien(c1,404,26), hien(c2,404,26), hien(t1,404,26), hien(t2,404,26),
        hien(cg2,404,1),
        {id:N(), type:'move',   lane:1, t0:404, len:120, p:{who:cg2.id, x:50, y:70, gait:'flat'}},
        {id:N(), type:'rotate', lane:2, t0:404, len:120, p:{who:cg2.id, to:720}},
        {id:N(), type:'shake',  lane:4, t0:526, len:26,  p:{str:22}},
        {id:N(), type:'text',   lane:5, t0:434, len:130, p:{t:'WELCOME TO HELL', x:50, y:12, size:24, col:'#ff5252'}},

        // ── CẢNH 4 (~9.5-16s): ĐỨNG DẬY, ĐI BỘ QUA CẦU LINH HỒN (đi bộ mang tính biểu trưng: nhún người
        //    + lùi dần vào giữa/nhỏ dần = đang tiến sâu vào trong, y hệt cách làm ở hành lang phía sau) ──
        {id:N(), type:'fade',   lane:6, t0:560, len:20, p:{who:c1.id, to:0}},
        {id:N(), type:'fade',   lane:6, t0:560, len:20, p:{who:c2.id, to:0}},
        {id:N(), type:'fade',   lane:6, t0:560, len:20, p:{who:t1.id, to:0}},
        {id:N(), type:'fade',   lane:6, t0:560, len:20, p:{who:t2.id, to:0}},
        {id:N(), type:'bridge', lane:0, t0:566, len:400, p:{speed:90, vy:46, col:'#3a3a44', glow:'#ff5a1a', souls:24}},
        {id:N(), type:'move',   lane:1, t0:566, len:380, p:{who:cg2.id, x:50, y:58, gait:'hop'}},
        {id:N(), type:'scale',  lane:2, t0:566, len:380, p:{who:cg2.id, to:82}},
        {id:N(), type:'text',   lane:5, t0:600, len:200, p:{t:'KEEP WALKING', x:50, y:12, size:22, col:'#ff8a3d'}},

        // ── CẢNH 5 (~16-24.8s): ĐI SÂU VÀO HÀNH LANG (phối cảnh 3D, cửa 2 bên lùi dần, cửa CHÍNH đã
        //    đứng chờ sẵn ở cuối đường — thấy được từ xa trước khi vào cảnh đẩy cửa cận) ──
        {id:N(), type:'corridor', lane:0, t0:966, len:520, p:{speed:120, vy:46, col:'#4a2f1c', glow:'#ff8a3d', doors:2}},
        hien(doorFar,966,20),
        // Chill Guy lùi vào giữa + nhỏ dần thêm nữa = đang đi sâu vào trong (tiếp nối đà từ cảnh cầu)
        {id:N(), type:'move',   lane:1, t0:966, len:260, p:{who:cg2.id, x:50, y:50, gait:'hop'}},
        {id:N(), type:'scale',  lane:2, t0:966, len:260, p:{who:cg2.id, to:58}},
        {id:N(), type:'text',   lane:5, t0:1000, len:190, p:{t:'SO MANY DOORS', x:50, y:12, size:22, col:'#ffb74d'}},

        // ── CẢNH 6 (~24.8-32.7s): tới cuối hành lang, ĐẨY CỬA vào, thấy UIA làm DJ ──
        {id:N(), type:'fade',    lane:6, t0:1300, len:14, p:{who:doorFar.id, to:0}},   // cửa xa nhường chỗ cho cảnh đẩy cửa cận
        {id:N(), type:'doorpush', lane:3, t0:1310, len:250, p:{vy:46, approach:46, light:'#ffd54f'}},
        {id:N(), type:'text',   lane:5, t0:1320, len:120, p:{t:'ONE LAST DOOR', x:50, y:12, size:20, col:'#ffd54f'}},
        {id:N(), type:'shake',  lane:4, t0:1422, len:26, p:{str:15}},
        {id:N(), type:'fade',   lane:6, t0:1440, len:40, p:{who:cg2.id, to:0}},   // bước qua cửa
        {id:N(), type:'flash',  lane:2, t0:1535, len:22, p:{col:'#ffd54f', a:88}},
        // 🔥 lửa cháy khắp nơi (lớp SÀN, nằm sau mọi thứ) + 🙌 biển khán giả (lớp TRÊN, che chân sân khấu)
        {id:N(), type:'hellfire', lane:7, t0:1540, len:410, p:{n:16, y:97, h:40, col:'#ff7a18'}},
        {id:N(), type:'crowd',    lane:8, t0:1548, len:402, p:{n:78, y:60, size:105, col:'#0a0206', rim:'#ff6a1a'}},
        {id:N(), type:'stagelights', lane:3, t0:1562, len:388, p:{n:7, y:15, len:82, toc:110}},
        hien(gian,1542,20), hien(buc,1542,20),
        hien(sp1,1545,22), hien(sp2,1545,22), hien(booth,1545,22), hien(uia,1550,22),
        // loa đập to/nhỏ theo nhịp bass suốt phần còn lại của cảnh, 2 loa đập ĐỒNG BỘ như cùng 1 dàn nhạc
        bump(sp1,1568,24,16,204,178,1), bump(sp2,1568,24,16,204,178,4),
        {id:N(), type:'scale',  lane:1, t0:1550, len:130, p:{who:uia.id, to:190}},
        // 🪩 đèn disco rọi thẳng từ trên xuống đầu UIA, suốt phần còn lại của cảnh
        {id:N(), type:'discolight', lane:3, t0:1552, len:380, p:{x:50, y:41, srcY:-10, n:6, spread:30, toc:110}},
        lac(uia, 1562, 16, 24, 17, 2),          // lắc mạnh liên tục suốt đoạn quẩy
        {id:N(), type:'text',   lane:5, t0:1580, len:210, p:{t:'DJ UIA IN THE HOUSE', x:50, y:12, size:22, col:'#ff4dd8'}},
        {id:N(), type:'shake',  lane:4, t0:1690, len:20, p:{str:9}},
        {id:N(), type:'shake',  lane:4, t0:1742, len:20, p:{str:9}},
        {id:N(), type:'shake',  lane:4, t0:1794, len:20, p:{str:9}},
        {id:N(), type:'text',   lane:0, t0:1790, len:130, p:{t:'HELL GOES HARD', x:50, y:88, size:26, col:'#ffd54f'}},
      ];
      return {actors:A, clips:C.flat()};
    }},


  { id:'void', ic:'🕳️', name:'Hố đen nuốt chửng', desc:'Nền hố đen động: nhân vật bị hút vào tâm, xoay tít rồi vỡ vụn', bg:'blackhole', dur:800, lanes:5,
    build(N){
      const v={ id:N(), rosterIdx:_scRi('yuki'), x:50, y:80, size:120, rot:0, flip:false, flipY:false, outline:'', outlineW:3 };
      return { actors:[v], clips:[
        { id:N(), type:'text',    lane:4, t0:0,   len:180, p:{t:'THE VOID', x:50, y:11, size:38, col:'#ffb74d'} },
        { id:N(), type:'move',    lane:0, t0:60,  len:300, p:{who:v.id, x:50, y:50, gait:'flat'} },
        { id:N(), type:'scale',   lane:1, t0:60,  len:300, p:{who:v.id, to:44} },
        { id:N(), type:'rotate',  lane:2, t0:60,  len:300, p:{who:v.id, to:720} },
        { id:N(), type:'shatter', lane:1, t0:370, len:120, p:{who:v.id, suck:'1', n:60} },
        { id:N(), type:'shake',   lane:3, t0:370, len:30,  p:{str:20} },
        { id:N(), type:'text',    lane:4, t0:500, len:160, p:{t:'GONE', x:50, y:44, size:48, col:'#ffffff'} },
      ]};
    }},
];

function scLoadPreset(id){
  const P=SC_PRESETS.find(x=>x.id===id); if(!P) return;
  const coGi = SCENE.actors.length || SCENE.clips.length;
  if(coGi && !confirm('Nạp cảnh mẫu "'+P.name+'" sẽ THAY cảnh đang dựng. Tiếp tục?')) return;
  let n=1; const N=()=>n++;
  const built=P.build(N);
  SCENE={ dur:P.dur, lanes:P.lanes, nid:n, actors:built.actors, clips:built.clips, bg:P.bg };
  _scT=0; _scPlaying=false; _scSel=null;
  for(const c of SCENE.clips){ c._E=null; c._last=-9; }
  _scSyncBgBtn(); _scRenderTimeline(); _scRenderProps(); _scSyncTop(); _scSaveScene();
}

// ===================== TIMELINE =====================
function _scRenderTimeline(){
  const R=document.getElementById('scRuler'), L=document.getElementById('scLanes');
  if(!R||!L) return;
  R.innerHTML=''; L.innerHTML='';
  const wpx=SCENE.dur*SC_PPS;
  for(let s=0;s<=Math.floor(SCENE.dur/SC_FPS);s++){
    const d=document.createElement('div'); d.className='tk'; d.style.left=(s*SC_FPS*SC_PPS)+'px'; d.textContent=s+'s';
    R.appendChild(d);
  }
  R.style.width=wpx+'px';
  for(let ln=0; ln<SCENE.lanes; ln++){
    const row=document.createElement('div'); row.className='sc-lane'; row.style.width=wpx+'px'; row.dataset.lane=ln;
    row.ondragover=e=>{ e.preventDefault(); };
    row.ondrop=e=>{
      e.preventDefault();
      const dt=e.dataTransfer.getData('text/plain')||'';
      const t0=Math.max(0,Math.round((e.offsetX)/SC_PPS));
      if(dt.startsWith('blk:')) scAddClip(dt.slice(4), ln, t0);
      else if(dt.startsWith('vfx:')) scAddClip('vfx', ln, t0, {name:dt.slice(4)});
    };
    for(const c of SCENE.clips.filter(c=>c.lane===ln)){
      const B=SC_BLOCKS[c.type]; if(!B) continue;
      const el=document.createElement('div');
      el.className='sc-clip'+(_scSel&&_scSel.k==='clip'&&_scSel.id===c.id?' sel':'');
      el.style.left=(c.t0*SC_PPS)+'px'; el.style.width=Math.max(18,c.len*SC_PPS)+'px';
      el.textContent=B.ic+' '+B.name;
      el.innerHTML+='<div class="grip l"></div><div class="grip r"></div>';
      el.onmousedown=e=>_scClipDrag(e,c,el);
      row.appendChild(el);
    }
    L.appendChild(row);
  }
  const ph=document.createElement('div'); ph.className='sc-play'; ph.id='scPlayhead'; ph.style.left=(_scT*SC_PPS)+'px';
  L.appendChild(ph);
}
function _scMovePlayhead(){
  const ph=document.getElementById('scPlayhead'); if(ph) ph.style.left=(_scT*SC_PPS)+'px';
  const l=document.getElementById('scTimeLbl');
  if(l) l.textContent=(_scT/SC_FPS).toFixed(2)+'s / '+(SCENE.dur/SC_FPS).toFixed(2)+'s';
}
function _scClipDrag(e,c,el){
  e.preventDefault();
  _scSelect('clip',c.id);
  const mode = e.target.classList.contains('grip') ? (e.target.classList.contains('l')?'l':'r') : 'move';
  const x0=e.clientX, t0=c.t0, len0=c.len;
  const mv=ev=>{
    const d=Math.round((ev.clientX-x0)/SC_PPS);
    if(mode==='move') c.t0=Math.max(0,t0+d);
    else if(mode==='r') c.len=Math.max(4,len0+d);
    else { const nt=Math.max(0,t0+d); c.len=Math.max(4,len0-(nt-t0)); c.t0=nt; }
    el.style.left=(c.t0*SC_PPS)+'px'; el.style.width=Math.max(18,c.len*SC_PPS)+'px';
    SCENE.dur=Math.max(SCENE.dur, c.t0+c.len+60);
  };
  const up=()=>{ document.removeEventListener('mousemove',mv); document.removeEventListener('mouseup',up); _scRenderTimeline(); _scRenderProps(); };
  document.addEventListener('mousemove',mv); document.addEventListener('mouseup',up);
}

// ===================== THÊM / CHỌN / XOÁ =====================
// lớp nào trong khoảng [t0, t0+len) chưa có clip nào chiếm thì dùng lớp đó; kín hết thì đẻ thêm 1 lớp
function _scFreeLane(t0,len){
  for(let ln=0; ln<SCENE.lanes; ln++){
    const ban=SCENE.clips.some(c=>c.lane===ln && t0 < c.t0+c.len && c.t0 < t0+len);
    if(!ban) return ln;
  }
  SCENE.lanes++;
  return SCENE.lanes-1;
}
function scAddClip(type,lane,t0,over){
  const B=SC_BLOCKS[type]; if(!B) return;
  const p={}; for(const q of B.params) p[q.k]=q.def;
  if(over) Object.assign(p,over);
  if(p.who!==undefined && SCENE.actors[0]) p.who=SCENE.actors[0].id;
  if(p.gaze!==undefined && SCENE.actors[0]) p.gaze=SCENE.actors[0].id;
  if(type==='vfx' && !p.name && vfxLibrary[0]) p.name=vfxLibrary[0].name;
  const c={ id:SCENE.nid++, type, lane, t0, len:B.len, p };
  SCENE.clips.push(c);
  SCENE.dur=Math.max(SCENE.dur, t0+B.len+60);
  _scSelect('clip',c.id); _scRenderTimeline();
}
function _scSelect(k,id){ _scSel={k,id}; _scRenderTimeline(); _scRenderProps(); }
function scDelSelected(){
  if(!_scSel) return;
  if(_scSel.k==='clip') SCENE.clips=SCENE.clips.filter(c=>c.id!==_scSel.id && !(c.p&&c.p.who===_scSel.id));
  else { SCENE.actors=SCENE.actors.filter(a=>a.id!==_scSel.id);
         SCENE.clips=SCENE.clips.filter(c=>!(c.p&&(c.p.who===_scSel.id||c.p.gaze===_scSel.id))); }
  _scSel=null; _scRenderTimeline(); _scRenderProps();
}
function scAddLane(){ SCENE.lanes++; _scRenderTimeline(); }

// ===================== BẢNG THUỘC TÍNH =====================
function _scRenderProps(){
  const P=document.getElementById('scProps'); if(!P) return;
  if(!_scSel){ P.innerHTML='<h4>THUỘC TÍNH</h4><div style="color:#666;font-size:0.62rem">Chọn 1 khối cảnh hoặc 1 diễn viên.</div>'; return; }
  const row=(lab,inner)=>'<div class="sc-row"><label>'+lab+'</label>'+inner+'</div>';
  if(_scSel.k==='actor'){
    const a=SCENE.actors.find(x=>x.id===_scSel.id); if(!a){ _scSel=null; return _scRenderProps(); }
    const r=roster[a.rosterIdx]||{};
    // ⛔ KHÔNG còn ô nhập X/Y/Cỡ/Xoay: bốn thứ đó điều khiển bằng chuột ngay trên sàn (kéo thân, kéo nút góc,
    // nút xoay) — bày ô số ra chỉ tổ rối và hiện những con số lẻ dài loằng ngoằng.
    P.innerHTML='<h4>🧍 '+(r.name||'DIỄN VIÊN')+'</h4>'
      +'<div style="color:#666;font-size:0.58rem;margin:-4px 0 8px">Kéo trên sàn để dời · nút góc để phóng · nút trên để xoay</div>'
      +row('Lật ngang','<select onchange="_scSetActor('+a.id+',\'flip\',this.value)"><option value="0"'+(a.flip?'':' selected')+'>Không</option><option value="1"'+(a.flip?' selected':'')+'>Có</option></select>')
      +row('Lật dọc','<select onchange="_scSetActor('+a.id+',\'flipY\',this.value)"><option value="0"'+(a.flipY?'':' selected')+'>Không</option><option value="1"'+(a.flipY?' selected':'')+'>Có</option></select>')
      +row('Viền','<input type="color" value="'+(a.outline||'#ffffff')+'" oninput="_scSetOutline('+a.id+',this.value)">'
           +'<button class="sc-btn" style="padding:3px 7px" onclick="_scSetOutline('+a.id+',\'\')" title="Bỏ viền">✕</button>')
      +row('Dày','<select onchange="_scSetActor('+a.id+',\'outlineW\',this.value)">'
           +[['2','Mỏng'],['3','Vừa'],['5','Dày'],['8','Rất dày']].map(o=>'<option value="'+o[0]+'"'+(String(a.outlineW||3)===o[0]?' selected':'')+'>'+o[1]+'</option>').join('')
           +'</select>')
      +'<div style="display:flex;gap:5px;margin-top:6px"><button class="sc-btn" style="flex:1" onclick="_scLayer('+a.id+',1)">⬆ Lên trên</button><button class="sc-btn" style="flex:1" onclick="_scLayer('+a.id+',-1)">⬇ Xuống dưới</button></div>'
      // 🎞️ ANIMATION nằm LUÔN ở đây: bấm 1 phát là gắn thẳng cho chính diễn viên này, đặt tại mốc thời gian
      // đang đứng, tự tìm lớp trống — khỏi phải sang tab Anim kéo khối rồi chọn lại diễn viên.
      +'<h4 style="margin-top:12px">🎞️ ANIMATION</h4>'
      +'<div style="color:#666;font-size:0.58rem;margin:-4px 0 7px">Gắn tại mốc '+(_scT/SC_FPS).toFixed(2)+'s</div>'
      +'<div style="display:flex;flex-wrap:wrap;gap:5px">'
      +SC_GROUPS.anim.map(kk=>{ const B2=SC_BLOCKS[kk];
          return '<button class="sc-btn" style="flex:1 1 46%" onclick="_scAddAnim('+a.id+',\''+kk+'\')">'+B2.ic+' '+B2.name+'</button>'; }).join('')
      +'</div>'
      +_scAnimList(a.id);
    return;
  }
  const c=SCENE.clips.find(x=>x.id===_scSel.id); if(!c){ _scSel=null; return _scRenderProps(); }
  const B=SC_BLOCKS[c.type];
  let h='<h4>'+B.ic+' '+B.name.toUpperCase()+'</h4>';
  if(_scObj({k:'clip',id:c.id})) h+='<div style="color:#666;font-size:0.58rem;margin:-4px 0 8px">Kéo trên sàn để đặt vị trí / cỡ / góc</div>';
  h+=row('Bắt đầu','<input type="number" step="1" value="'+c.t0+'" oninput="_scSetClip('+c.id+',\'t0\',this.value)">');
  h+=row('Dài (tick)','<input type="number" step="1" value="'+c.len+'" oninput="_scSetClip('+c.id+',\'len\',this.value)">');
  const _onStage=!!_scObj({k:'clip',id:c.id});
  for(const q of B.params){
    // x/y/cỡ/góc của khối đặt trên sàn: đã kéo bằng chuột được rồi thì không bày ô số ra nữa
    if(_onStage && (q.k==='x'||q.k==='y'||q.k==='size'||q.k==='ang')) continue;
    const v=c.p[q.k];
    let inp;
    if(q.type==='actor'){
      inp='<select onchange="_scSetP('+c.id+',\''+q.k+'\',this.value)"><option value="">— chọn —</option>'
        +SCENE.actors.map(a=>'<option value="'+a.id+'"'+(v==a.id?' selected':'')+'>'+((roster[a.rosterIdx]||{}).name||a.id)+'</option>').join('')+'</select>';
    } else if(q.type==='vfx'){
      inp='<select onchange="_scSetP('+c.id+',\''+q.k+'\',this.value)">'
        +vfxLibrary.map(x=>'<option value="'+(x.name||'').replace(/"/g,'')+'"'+(v===x.name?' selected':'')+'>'+(x.name||'?')+'</option>').join('')+'</select>';
    } else if(q.type==='sel'){
      inp='<select onchange="_scSetP('+c.id+',\''+q.k+'\',this.value)">'
        +q.opts.map(o=>'<option value="'+o[0]+'"'+(String(v)===o[0]?' selected':'')+'>'+o[1]+'</option>').join('')+'</select>';
    } else if(q.type==='color'){
      inp='<input type="color" value="'+v+'" oninput="_scSetP('+c.id+',\''+q.k+'\',this.value)">';
    } else if(q.type==='txt'){
      inp='<input type="text" value="'+String(v).replace(/"/g,'')+'" oninput="_scSetP('+c.id+',\''+q.k+'\',this.value)">';
    } else {
      inp='<input type="number" step="1" value="'+v+'" oninput="_scSetP('+c.id+',\''+q.k+'\',this.value)">';
    }
    h+=row(q.label,inp);
  }
  // 🎞️ khối nào ĐẶT ĐƯỢC TRÊN SÀN thì cũng gắn animation được y hệt meme — cùng bộ nút, cùng danh sách bên dưới
  if(_onStage){
    const _dung=['move','scale','rotate','fade'].filter(kk=>{
      if(kk==='scale')  return c.p.size!==undefined;
      if(kk==='rotate') return c.p.ang!==undefined;
      return true;
    });
    h+='<h4 style="margin-top:12px">🎞️ ANIMATION</h4>'
      +'<div style="color:#666;font-size:0.58rem;margin:-4px 0 7px">Gắn tại mốc '+(_scT/SC_FPS).toFixed(2)+'s</div>'
      +'<div style="display:flex;flex-wrap:wrap;gap:5px">'
      +_dung.map(kk=>{ const B2=SC_BLOCKS[kk];
          return '<button class="sc-btn" style="flex:1 1 46%" onclick="_scAddAnim('+c.id+',\''+kk+'\')">'+B2.ic+' '+B2.name+'</button>'; }).join('')
      +'</div>'
      +_scAnimList(c.id);
  }
  P.innerHTML=h;
}
// gắn 1 khối animation cho ĐÚNG diễn viên này, tại mốc thời gian đang đứng
function _scAddAnim(actorId, type){
  const B=SC_BLOCKS[type]; if(!B) return;
  const p={}; for(const q of B.params) p[q.k]=q.def;
  p.who=actorId;
  // "Đi tới" mặc định lấy luôn chỗ diễn viên đang đứng làm đích, để kéo trên sàn là chỉnh được ngay
  if(type==='move'){
    const a=SCENE.actors.find(z=>z.id===actorId);
    const c0=a?null:SCENE.clips.find(z=>z.id===actorId);
    const src=a||(c0?c0.p:null);
    if(src){ p.x=Math.round(src.x); p.y=Math.round(src.y); }
  }
  // Phóng/Xoay lấy giá trị HIỆN TẠI làm mốc đích, để bấm xong chưa đổi gì đã thì hình không nhảy đột ngột
  const _t0=SCENE.clips.find(z=>z.id===actorId);
  if(_t0){ if(type==='scale' && _t0.p.size!==undefined) p.to=_t0.p.size;
           if(type==='rotate' && _t0.p.ang!==undefined) p.to=_t0.p.ang; }
  const c={ id:SCENE.nid++, type, lane:_scFreeLane(_scT,B.len), t0:_scT, len:B.len, p };
  SCENE.clips.push(c);
  SCENE.dur=Math.max(SCENE.dur, c.t0+c.len+60);
  _scRenderTimeline(); _scRenderProps();
}
// danh sách animation đang gắn cho diễn viên — bấm để nhảy tới, có nút xoá riêng
function _scAnimList(actorId){
  const cs=SCENE.clips.filter(c=>c.p && c.p.who===actorId).sort((m,n)=>m.t0-n.t0);
  if(!cs.length) return '<div style="color:#555;font-size:0.58rem;margin-top:8px">Chưa gắn animation nào.</div>';
  return '<div style="margin-top:9px;display:flex;flex-direction:column;gap:4px">'
    +cs.map(c=>{ const B=SC_BLOCKS[c.type];
      return '<div style="display:flex;align-items:center;gap:4px">'
        +'<button class="sc-btn" style="flex:1;text-align:left;font-size:0.6rem" onclick="_scSelect(\'clip\','+c.id+')">'
        +B.ic+' '+B.name+' <span style="opacity:.55">'+(c.t0/SC_FPS).toFixed(1)+'s</span></button>'
        +'<button class="sc-btn" style="padding:4px 6px" onclick="_scDelClip('+c.id+')">✕</button></div>'; }).join('')
    +'</div>';
}
function _scDelClip(id){ SCENE.clips=SCENE.clips.filter(c=>c.id!==id); if(_scSel&&_scSel.k==='clip'&&_scSel.id===id) _scSel=null; _scRenderTimeline(); _scRenderProps(); }
function _scSetOutline(id,v){ const a=SCENE.actors.find(x=>x.id===id); if(!a) return; a.outline=v||''; _scRenderProps(); }
function _scSetActor(id,k,v){ const a=SCENE.actors.find(x=>x.id===id); if(!a) return;
  a[k]=(k==='flip'||k==='flipY') ? (v==='1') : (parseFloat(v)||0); }
// thứ tự vẽ = thứ tự trong mảng: đẩy lên/xuống 1 bậc để chồng lớp như slide
function _scLayer(id,dir){
  const i=SCENE.actors.findIndex(x=>x.id===id); if(i<0) return;
  const j=i+dir; if(j<0||j>=SCENE.actors.length) return;
  const t=SCENE.actors[i]; SCENE.actors[i]=SCENE.actors[j]; SCENE.actors[j]=t;
}
function _scSetClip(id,k,v){ const c=SCENE.clips.find(x=>x.id===id); if(!c) return; c[k]=Math.max(k==='len'?4:0, parseInt(v)||0);
  SCENE.dur=Math.max(SCENE.dur, c.t0+c.len+60); _scRenderTimeline(); }
function _scSetP(id,k,v){ const c=SCENE.clips.find(x=>x.id===id); if(!c) return;
  const B=SC_BLOCKS[c.type], q=B.params.find(z=>z.k===k);
  c.p[k]=(q&&q.type==='num') ? (parseFloat(v)||0) : v;
  c._E=null; }

// ===================== ĐIỀU KHIỂN =====================
function _scSyncTop(){ const b=document.getElementById('scPlayBtn'); if(b) b.textContent=_scPlaying?'⏸':'▶'; }
const SC_BGS=[['arena','🟦 Nền sàn'],['black','⬛ Nền đen'],['blackhole','🕳️ Hố đen']];
function _scSyncBgBtn(){
  const b=document.getElementById('scBlackBtn'); if(!b) return;
  const cur=SCENE.bg||'arena', e=SC_BGS.find(x=>x[0]===cur)||SC_BGS[0];
  b.textContent=e[1]; b.classList.toggle('on',cur!=='arena');
}
function scToggleBlackBg(){   // bấm 1 nút xoay vòng: sàn → đen → hố đen → sàn
  const cur=SCENE.bg||'arena';
  const i=SC_BGS.findIndex(x=>x[0]===cur);
  SCENE.bg=SC_BGS[(i<0?0:i+1)%SC_BGS.length][0];
  _scSyncBgBtn(); _scSaveScene();
}
function scTogglePlay(){ _scPlaying=!_scPlaying; if(_scPlaying) for(const c of SCENE.clips){ c._E=null; c._last=-9; } _scSyncTop(); }
function scStop(){ _scStopWhisper(); _scStopLaugh(); _scStopTerror(); _scPlaying=false; _scT=0; for(const c of SCENE.clips){ c._E=null; c._last=-9; } _scSyncTop(); }
function scToggleLoop(){ _scLoop=!_scLoop; const b=document.getElementById('scLoopBtn'); if(b) b.classList.toggle('on',_scLoop); }
