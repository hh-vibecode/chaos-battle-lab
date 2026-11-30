// 📺 PHIM NGẮN "Evil Larry chuyển kênh" (anh 30/11, kịch bản duyệt: prompts/kich-ban/larry-tv.md) — dọc 9:16, 7.6s, nối NGAY SAU trận Boxing Cat vs Evil Larry.
//   ① 0–1.0  khung cuối trận nhoè nhiễu (sọc lệch, hạt, cuộn) · ② 1.0–2.6 lùi máy: hoá ra là màn TV CRT ăng ten tai thỏ trong phòng tối, Evil Larry (BÓNG ĐEN ngược sáng
//   từ ảnh gốc, viền xanh ánh TV) ngồi sofa quay lưng · ③ 2.6–3.8 CẢNH NGƯỢC từ phía TV: mặt Larry = AVATAR GỐC (assets/avatars/evillarry/avatarUrl.webp — mắt thường, anh 30/11: bản gốc mắt KHÔNG đỏ) hắt ánh xanh nhấp nháy, ôm bỏng ngô, khựng → THỞ DÀI
//   · ④ 3.8–4.6 cận điều khiển, bấm "tách" (đèn đỏ loé) · ⑤ 4.6–5.0 toàn cảnh: TV chuyển kênh kiểu CRT (co thành vạch → bung) · ⑥ 5.0–7.6 kênh mới: Evil Larry vs Chill Guy, đẩy máy vào TV, tắt đen.
//   GPT chỉ vẽ nền (phòng, mặt trước sofa) + 2 vật (bỏng ngô, điều khiển); nhân vật = ảnh gốc; mọi chuyển động / nhiễu / ánh sáng = code. Không nhạc, không giọng (anh 30/11).
//   Ngân sách vẽ: nhiễu + ảnh mờ + quầng sáng dựng 1 LẦN (cache), mỗi khung chỉ drawImage — không filter / getImageData trong khung.
(function(){ if(!window.CineKit || CineKit.films.larrytv) return; const K=CineKit, A='assets/img/larrytv/';
  const VW=540, VH=960, DUR=7.6, T={zoom:1.0, rev:2.6, sigh:3.05, rem:3.8, click:4.22, wide:4.6, flip:4.72, ch2:5.0, fade:7.25};
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), seg=(t,a,b)=>clamp((t-a)/(b-a),0,1), eio=x=>x<0.5?2*x*x:1-Math.pow(-2*x+2,2)/2, eout=x=>1-Math.pow(1-x,3);
  const H=n=>{ const v=Math.sin(n*127.1+311.7)*43758.5453; return v-Math.floor(v); };
  // ảnh nền 1024×1536 → vẽ cao 960: rộng 640, lệch trái 50. Màn TV (đo điểm xanh 30/11): px 294–659 × 422–704, góc bo ~30px
  //   phông xanh được KHỬ thành màn tối ngay lúc nạp (C.room) → không lộ viền xanh; hộp nội dung phủ trọn vùng đó
  const PW=640, PX=-50, PS=960/1536, SCR={x:PX+293*PS, y:421*PS, w:(660-293)*PS, h:(705-421)*PS, r:30*PS};
  const TVC={x:SCR.x+SCR.w/2, y:SCR.y+SCR.h/2};
  const FS=560, FX=270-0.47*FS, FY=VH-FS+40;   // cảnh ngược: chỗ đặt ảnh Larry (khung 540×960)
  let CACHE=null;
  function build(I){ if(CACHE) return CACHE; const C={};
    C.noise=[0,1,2,3].map(k=>{ const c=document.createElement('canvas'); c.width=180; c.height=320; const g=c.getContext('2d'), id=g.createImageData(180,320);   // 4 tấm nhiễu dựng 1 lần
      for(let i=0;i<id.data.length;i+=4){ const v=Math.floor(H(i*0.37+k*91.3)*255); id.data[i]=id.data[i+1]=id.data[i+2]=v; id.data[i+3]=255; }
      g.putImageData(id,0,0); g.fillStyle='rgba(0,0,0,0.35)'; for(let y=0;y<320;y+=3) g.fillRect(0,y,180,1); return c; });
    C.room=(()=>{ const r=I.room, c=document.createElement('canvas'); c.width=r.naturalWidth; c.height=r.naturalHeight; const g=c.getContext('2d'); g.drawImage(r,0,0);   // khử phông xanh màn TV (1 lần)
      const d=g.getImageData(0,0,c.width,c.height), p=d.data; for(let i=0;i<p.length;i+=4){ const R=p[i], G=p[i+1], B=p[i+2], e=G-Math.max(R,B); if(e>18){ const k=clamp((e-18)/50,0,1); p[i]=R+(8-R)*k; p[i+1]=Math.min(G,Math.max(R,B))+(10-Math.min(G,Math.max(R,B)))*k; p[i+2]=B+(14-B)*k; } }
      g.putImageData(d,0,0); return c; })();
    const L=I.hoodCut, lw=L.naturalWidth, lh=L.naturalHeight;
    C.bg=(()=>{ const c=document.createElement('canvas'); c.width=VW; c.height=VH; const g=c.getContext('2d'); g.filter='brightness(0.82) saturate(0.85)'; const SK=1.5; g.drawImage(I.sofa,270-504*SK,675-740*SK,1024*SK,1536*SK);
      { const ox=270-504*SK, oy=675-740*SK, x=ox+420*SK, y=oy+418*SK, w=186*SK, h=124*SK;   // 🖼️ (anh 30/11) tranh treo tường = tranh khắc gỗ ukiyo-e kiểu meme 'cô gái quát mèo', mèo thay bằng Evil Gary (GPT vẽ, LTV_PAINT) — ô tranh đo trong ảnh sofa: x 420–606, y 418–542
        g.save(); g.beginPath(); g.rect(x,y,w,h); g.clip(); g.drawImage(I.paint,x,y,w,h); g.restore(); } g.filter='none';   // lưng ghế sát sau lưng Larry (ô nệm giữa sau người)   // nền cảnh ngược: sofa tối (1 lần)
      const v=g.createRadialGradient(270,560,160,270,560,620); v.addColorStop(0,'rgba(6,8,14,0)'); v.addColorStop(1,'rgba(6,8,14,0.7)'); g.fillStyle=v; g.fillRect(0,0,VW,VH); return c; })();
    C.shade=(()=>{ const p=60, c=document.createElement('canvas'); c.width=lw+p*2; c.height=lh+p*2; const g=c.getContext('2d'); g.filter='blur(16px) brightness(0)'; g.drawImage(L,p,p); return c; })();   // bóng Larry đổ lên lưng ghế (ánh TV từ phía trước)
    C.face=(()=>{ const c=document.createElement('canvas'); c.width=lw; c.height=lh; const g=c.getContext('2d');   // Larry: bớt rực + nhuộm ánh TV xanh, giữ đúng dáng (1 lần)
      g.filter='brightness(0.95) saturate(0.6) contrast(1.05)'; g.drawImage(L,0,0); g.filter='none';
      g.globalCompositeOperation='multiply'; g.fillStyle='rgb(160,185,240)'; g.fillRect(0,0,lw,lh);
      const sh=g.createLinearGradient(0,lh*0.55,0,lh); sh.addColorStop(0,'rgba(10,14,30,0)'); sh.addColorStop(1,'rgba(10,14,30,0.75)'); g.globalCompositeOperation='source-atop'; g.fillStyle=sh; g.fillRect(0,0,lw,lh);   // tối dần về chân
      g.globalCompositeOperation='destination-in'; g.drawImage(L,0,0); return c; })();
    C.puff=(()=>{ const c=document.createElement('canvas'); c.width=128; c.height=128; const g=c.getContext('2d'), gr=g.createRadialGradient(64,64,0,64,64,64); gr.addColorStop(0,'rgba(225,235,255,0.55)'); gr.addColorStop(0.5,'rgba(215,228,255,0.2)'); gr.addColorStop(1,'rgba(210,225,255,0)'); g.fillStyle=gr; g.fillRect(0,0,128,128); return c; })();   // làn hơi thở mềm
    C.pop=(()=>{ const P=I.pop, c=document.createElement('canvas'); c.width=P.naturalWidth; c.height=P.naturalHeight; const g=c.getContext('2d'); g.drawImage(P,0,0); g.globalCompositeOperation='source-atop'; g.fillStyle='rgba(20,35,80,0.6)'; g.fillRect(0,0,c.width,c.height); return c; })();   // bỏng ngô tối theo phòng
    C.sil=(()=>{ const c=document.createElement('canvas'); c.width=lw; c.height=lh; const g=c.getContext('2d');   // BÓNG ĐEN ngược sáng: viền xanh phía trên (ánh TV) + khối đen
      g.drawImage(L,0,0); g.globalCompositeOperation='source-in'; g.fillStyle='#8fd0ff'; g.fillRect(0,0,lw,lh);
      const d=document.createElement('canvas'); d.width=lw; d.height=lh; const gd=d.getContext('2d'); gd.drawImage(L,0,0); gd.globalCompositeOperation='source-in'; gd.fillStyle='#07080c'; gd.fillRect(0,0,lw,lh);
      g.globalCompositeOperation='source-over'; g.drawImage(d,0,Math.round(lh*0.012)); return c; })();
    C.blurRev=(()=>{ const c=document.createElement('canvas'); c.width=270; c.height=480; const g=c.getContext('2d'); g.filter='blur(5px) brightness(0.6)';   // nền cận điều khiển: phòng + TV phía trước, mờ 1 lần
      g.translate(135,170); g.scale(0.5*1.6,0.5*1.6); g.translate(-TVC.x,-TVC.y); g.drawImage(C.room,PX,0,PW,960);
      g.save(); g.beginPath(); g.roundRect(SCR.x,SCR.y,SCR.w,SCR.h,SCR.r); g.clip(); g.drawImage(I.tvA,0,(I.tvA.naturalHeight-I.tvA.naturalWidth*SCR.h/SCR.w)*0.42,I.tvA.naturalWidth,I.tvA.naturalWidth*SCR.h/SCR.w,SCR.x,SCR.y,SCR.w,SCR.h); g.restore(); return c; })();
    C.glow=(()=>{ const c=document.createElement('canvas'); c.width=256; c.height=256; const g=c.getContext('2d'), gr=g.createRadialGradient(128,128,0,128,128,128);   // quầng ánh TV
      gr.addColorStop(0,'rgba(120,180,255,0.55)'); gr.addColorStop(0.5,'rgba(80,130,230,0.18)'); gr.addColorStop(1,'rgba(60,100,200,0)'); g.fillStyle=gr; g.fillRect(0,0,256,256); return c; })();
    C.led=(()=>{ const c=document.createElement('canvas'); c.width=64; c.height=64; const g=c.getContext('2d'), gr=g.createRadialGradient(32,32,0,32,32,32); gr.addColorStop(0,'rgba(255,90,80,1)'); gr.addColorStop(0.3,'rgba(255,40,30,0.6)'); gr.addColorStop(1,'rgba(255,0,0,0)'); g.fillStyle=gr; g.fillRect(0,0,64,64); return c; })();
    return CACHE=C; }
  // nhiễu phủ lên 1 vùng: k 0–1
  function noise(g,C,t,x,y,w,h,k){ if(k<=0.01) return; g.save(); g.beginPath(); g.rect(x,y,w,h); g.clip(); g.globalAlpha=clamp(k,0,1)*0.85; const n=C.noise[Math.floor(t*30)%4], oy=(t*900)%h;
    g.drawImage(n,x,y-oy,w,h); g.drawImage(n,x,y-oy+h,w,h); g.restore(); }
  // ảnh TV có sọc lệch (rung sóng): chia 16 dải ngang, mỗi dải lệch ngang theo k
  function jitter(g,img,t,sx,sy,sw,sh,dx,dy,dw,dh,k){ const N=16; for(let i=0;i<N;i++){ const o=(H(i*13.1+Math.floor(t*24)*7.7)-0.5)*k*dw*0.18*(H(i+Math.floor(t*24))>0.55?1:0.2);
      g.drawImage(img,sx,sy+sh*i/N,sw,sh/N+1,dx+o,dy+dh*i/N,dw,dh/N+1); } }
  // nội dung TV (4:3 cắt giữa ảnh dọc, quanh tâm cy) vẽ vào hộp màn hình, bo góc
  //   tvB = DẢI 17 khung (440×350, 6 hình/giây) của trận Evil Larry vs Chill Guy thật (quay bằng lab-video _ltv-chillguy, khung cắt bám 2 thanh máu) → TV chiếu trận ĐANG ĐÁNH
  const BF={n:17, h:350, fps:6};
  function tvContent(g,img,box,cy,t,k,clip){ g.save(); if(clip!==false){ g.beginPath(); g.roundRect(box.x,box.y,box.w,box.h,box.r||0); g.clip(); }
    const strip=img.naturalHeight>img.naturalWidth*BF.n*0.5, fi=strip?clamp(Math.floor((t-T.flip)*BF.fps),0,BF.n-1):0;
    const iw=img.naturalWidth, ih=strip?BF.h:img.naturalHeight, sh=Math.min(ih,iw*box.h/box.w), sy=(strip?fi*BF.h:0)+clamp(ih*cy-sh/2,0,ih-sh);
    if(k>0.02) jitter(g,img,t,0,sy,iw,sh,box.x,box.y,box.w,box.h,k); else g.drawImage(img,0,sy,iw,sh,box.x,box.y,box.w,box.h);
    g.restore(); }
  function screenFx(g,box,t){ g.save(); g.beginPath(); g.roundRect(box.x,box.y,box.w,box.h,box.r||0); g.clip();   // sọc quét CRT + loá kính
    g.fillStyle='rgba(0,0,0,0.16)'; for(let y=box.y;y<box.y+box.h;y+=3) g.fillRect(box.x,y,box.w,1);
    const gr=g.createRadialGradient(box.x+box.w*0.3,box.y+box.h*0.25,0,box.x+box.w*0.3,box.y+box.h*0.25,box.w*0.8); gr.addColorStop(0,'rgba(255,255,255,0.10)'); gr.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=gr; g.fillRect(box.x,box.y,box.w,box.h);
    g.restore(); }
  // ── toàn cảnh phòng (máy: z phóng quanh tâm màn TV) ──
  function room(F,I,C,t,z,content,cy,k,collapse){ const g=F.g; g.save(); g.translate(TVC.x,TVC.y); g.scale(z,z); g.translate(-TVC.x,-TVC.y);
    g.drawImage(C.room,PX,0,PW,960);
    if(collapse!=null){ g.fillStyle='#050608'; g.beginPath(); g.roundRect(SCR.x,SCR.y,SCR.w,SCR.h,SCR.r); g.fill();   // chuyển kênh CRT: hình co thành vạch sáng
      const s=collapse, hb={x:SCR.x, y:TVC.y-SCR.h*s/2, w:SCR.w, h:Math.max(1.5,SCR.h*s), r:0}; if(content && s>0.03) tvContent(g,content,hb,cy,t,0.3);
      g.fillStyle=`rgba(235,245,255,${(1-s)*0.95})`; g.fillRect(SCR.x+SCR.w*(0.5-0.5*Math.min(1,s*3+0.2)),TVC.y-1.5,SCR.w*Math.min(1,s*3+0.2),3); }
    else { tvContent(g,content,SCR,cy,t,k); g.save(); g.beginPath(); g.roundRect(SCR.x,SCR.y,SCR.w,SCR.h,SCR.r); g.clip(); noise(g,C,t,SCR.x,SCR.y,SCR.w,SCR.h,k*0.9); g.restore(); }
    screenFx(g,SCR,t);
    const fl=0.8+0.2*Math.sin(t*23)*Math.sin(t*7.3);   // ánh TV hắt ra phòng (nhấp nháy)
    g.save(); g.globalCompositeOperation='lighter'; g.globalAlpha=0.55*fl; g.drawImage(C.glow,TVC.x-260,TVC.y-150,520,520); g.restore();
    // Larry bóng đen ngồi sau lưng ghế (ghế vẽ lại đè lên nửa dưới)
    const L=C.sil, lh=285, lw=lh*L.width/L.height, br=Math.sin(t*2.2)*1.2; g.drawImage(L,238-lw/2,686-lh*0.80+br,lw,lh);   // ngồi thẳng: lộ VAI + áo rộng ra trên mép lưng ghế (anh 30/11: trước chỉ lộ cục đầu, "như mọc ra từ ghế"); đỉnh mũ ~y458 > đáy màn 440
    g.save(); g.beginPath(); g.moveTo(PX,1100*PS); for(let x=0;x<=1024;x+=32) g.lineTo(PX+x*PS,(1098+Math.sin(x/170)*6)*PS); g.lineTo(PX+PW,960); g.lineTo(PX,960); g.closePath(); g.clip();
    g.drawImage(C.room,PX,0,PW,960); g.restore();
    g.restore(); }
  K.film({ id:'larrytv', title:'Evil Larry · Changing the channel', VW, VH, DUR, fadeIn:false, fadeOut:true, cast:['ltv'],
    imgs:{ room:A+'LTV_ROOM.jpg', sofa:A+'LTV_SOFA_FRONT.jpg', pop:A+'LTV_POPCORN.png', remote:A+'LTV_REMOTE.png', tvA:A+'LTV_TV_A.jpg', tvB:A+'LTV_TV_B.jpg', hoodCut:A+'LTV_LARRY_HOOD_CUT.webp', paint:A+'LTV_PAINT.jpg' },
    sfx:[[0.05,'ltv_static',0.55,null,'khung trận nhoè nhiễu sóng TV → tắt dần khi lùi ra thấy TV'],
         [T.sigh,'ltv_sigh',1.0,null,'Evil Larry thở dài trước TV'], [T.click,'ltv_click',1.0,null,'ngón bấm nút điều khiển'],
         [T.flip,'ltv_beep',0.5,0.3,'TV CRT chuyển kênh (co vạch sáng)']],
    shots:[{t0:0,t1:DUR,a:{}}],
    world(){},
    screen(F,t){ const g=F.g, I=F.I; if(!I.hoodCut.naturalWidth || !I.paint.naturalWidth || !I.room.naturalWidth || !I.tvA.naturalWidth) return; const C=build(I);
      g.fillStyle='#000'; g.fillRect(0,0,VW,VH);
      if(t<T.zoom){ const k=eio(seg(t,0.05,T.zoom));   // ① khung cuối trận phủ màn, nhiễu tăng dần
        jitter(g,I.tvA,t,0,0,I.tvA.naturalWidth,I.tvA.naturalHeight,0,0,VW,VH,k*1.3); noise(g,C,t,0,0,VW,VH,k*0.95);
        g.fillStyle=`rgba(0,0,0,${0.12*k})`; for(let y=0;y<VH;y+=4) g.fillRect(0,y,VW,2); return; }
      if(t<T.rev){ const u=eout(seg(t,T.zoom,T.zoom+1.35)), z0=VW/SCR.w*1.02, z=z0+(1-z0)*u, k=0.9*(1-seg(t,T.zoom,T.zoom+1.1));   // ② lùi máy ra phòng
        room(F,I,C,t,z,I.tvA,0.42,k); return; }
      if(t<T.rem){ const fl=0.75+0.25*Math.sin(t*19)*Math.sin(t*5.1);   // ③ cảnh ngược: mặt Larry + bỏng ngô, thở dài
        const push=1+0.035*seg(t,T.rev,T.rem), si=seg(t,T.sigh,T.sigh+0.38), so=seg(t,T.sigh+0.38,T.sigh+1.05), lift=Math.sin(si*Math.PI/2)*(1-eout(so)), drop=eout(so)*0.6;
        const s=push*(1+0.025*lift-0.018*drop), oy=-14*lift+10*drop;   // hít vào: nhô lên · thở ra: chùng xuống, gục nhẹ
        g.save(); g.translate(270,480+oy); g.scale(s,s); g.rotate(0.02*drop); g.drawImage(C.bg,-270,-480,VW,VH);
        { const k=FS/C.face.width, p=60*k*1.05; g.globalAlpha=0.6; g.drawImage(C.shade,FX-270-FS*0.025-p,FY-480-FS*0.03-p,FS*1.05+p*2,FS*1.05+p*2); g.globalAlpha=1; }   // bóng đổ sát sau người
        g.drawImage(C.face,FX-270,FY-480,FS,FS); g.restore();
        g.save(); g.globalCompositeOperation='lighter'; g.globalAlpha=0.12*fl; g.drawImage(C.glow,270-430,480-470,860,860); g.restore();   // ánh TV nhấp nháy hắt lên mặt
        const mx=270+(FX+0.43*FS-270)*s, my=480+oy+(FY+0.63*FS-480)*s;   // miệng trong ảnh (0.43, 0.63)
        if(so>0 && so<1){ for(let i=0;i<3;i++){ const p=clamp(so*1.3-i*0.18,0,1); if(p<=0||p>=1) continue; g.globalAlpha=0.5*(1-p)*Math.min(1,p*4); const r=40+p*120; g.drawImage(C.puff,mx-r+p*40+i*12,my+45+p*30-r*0.6,r*2,r*1.2); g.globalAlpha=1; } }   // hơi thở dài
        const P=C.pop, ph=270, pw=ph*P.width/P.height; g.drawImage(P,8,742+4*lift-3*drop,pw,ph); return; }   // hộp bỏng ngô ôm trong lòng (sát máy, mép dưới ra ngoài khung)
      if(t<T.wide){ g.drawImage(C.blurRev,0,0,VW,VH);   // ④ cận điều khiển, bấm
        const R=I.remote, rh=560, rw=rh*R.naturalWidth/R.naturalHeight, press=seg(t,T.click-0.06,T.click)*(1-seg(t,T.click+0.08,T.click+0.2)), rise=eout(seg(t,T.rem,T.rem+0.3));
        const rx=300, ry=1010-260*rise+10*press; g.save(); g.translate(rx,ry); g.rotate(-0.12); g.drawImage(R,-rw/2,-rh,rw,rh);
        if(t>=T.click){ const a=1-seg(t,T.click,T.click+0.35); g.globalCompositeOperation='lighter'; g.globalAlpha=a; g.drawImage(C.led,rw*0.10-32,-rh*0.923-32,64,64); }   // đèn đỏ đầu điều khiển loé
        g.restore(); return; }
      if(t<T.ch2){ const s=t<T.flip?1-seg(t,T.wide,T.flip):seg(t,T.flip+0.08,T.ch2);   // ⑤ chuyển kênh CRT: hình cũ co thành vạch → hình mới bung ra
        room(F,I,C,t,1,t<T.flip?I.tvA:I.tvB,t<T.flip?0.42:0.5,0,s); return; }
      const u=eio(seg(t,T.ch2,DUR)), z=1+0.32*u;   // ⑥ kênh mới: Evil Larry vs Chill Guy, đẩy máy vào TV
      room(F,I,C,t,z,I.tvB,0.5,0.25*(1-seg(t,T.ch2,T.ch2+0.3)));
      if(t>T.fade){ g.fillStyle=`rgba(0,0,0,${seg(t,T.fade,DUR)})`; g.fillRect(0,0,VW,VH); } } });
})();
