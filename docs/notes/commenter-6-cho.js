// ⏸️ #6 jamesxyruzsagayno9734: code nháp 25/11, CHƯA chạy thử → chưa vào game. (#4 cinarmeydan + #5 goobysteak đã làm lại và vào game 28/12: js/game/73b-commenter-4-5.js)
// Làm tiếp: soát lại từng câu của comment, thêm vào FAN_SKILLS bằng Object.assign như file 73b, chạy thử. Ảnh comment + avatar có sẵn (assets/fan-comments, assets/avatars/fan).
// Dùng chung (js/game/73-commenter.js): fanFx, _fanTps, _fanFoesOf, _fanNearest, _fanRayWall.

  // ————————————————————————————————————————————————————————————————
  // #6 @jamesxyruzsagayno9734 (Part 4): "i shoot a beam at the enemy every 3 seconds. It has a 25% chance to miss, but every time
  //   i miss, it increases by 50 damage. Initial damage: 50. Also i gain speed every collision with enemy"
  //  → tia 70 / 3s (nhích từ 50 cho ngang meme thường) · trượt 25% → mọi tia sau +50 · mỗi lần va địch +6% tốc (tối đa 10 lần)
  // ————————————————————————————————————————————————————————————————
  jamesxyruz: {
    name: 'jamesxyruzsagayno9734', q: 6, avatar: 'assets/avatars/fan/jamesxyruz.jpg', cmt: 'assets/fan-comments/jamesxyruz.png',
    hp: 1000, size: 48, speed: 5,
    desc: "Fires a beam at the nearest enemy every 3s (70). One beam in four misses — and every miss makes all its later beams 50 stronger. Each time it bumps into an enemy it gets a little faster.",
    init(f){ const T=_fanTps(); f._jxCD=Math.round(1.5*T); f._jxDmg=70; f._jxBumpCD=0; f._jxSpd=0; },
    tick(f, e, dist, cham){
      const T=_fanTps(); f._jxBumpCD=Math.max(0,f._jxBumpCD-1);
      if(cham && f._jxBumpCD<=0 && f._jxSpd<10){ f._jxSpd++; f.topSpeed*=1.06; f._jxBumpCD=Math.round(0.6*T); spawnParticles(f.x,f.y,'#80d8ff',6,false,true); }
      if(--f._jxCD>0 || f._isHardCC()) return;
      const t=_fanNearest(f,f.x,f.y); if(!t){ f._jxCD=10; return; }
      f._jxCD=Math.round(3*T);
      const miss=Math.random()<0.25, a0=Math.atan2(t.y-f.y,t.x-f.x), a=miss ? a0+(Math.random()<0.5?-1:1)*(0.25+Math.random()*0.15) : a0;
      const L=miss ? _fanRayWall(f.x,f.y,a) : Math.hypot(t.x-f.x,t.y-f.y), w=6+Math.min(16,(f._jxDmg-70)/20);
      if(miss){ f._jxDmg+=50; floatTexts.push({x:f.x,y:f.y-f.size-26,text:'MISS +50',color:'#80d8ff',life:50}); }
      else { t.takeDamage(f._jxDmg, f); _hitParticles(t.x,t.y,'#80d8ff',10,false,true); addShake(3,5); }
      playSample('kn_laser_big',0.3);
      const x0=f.x, y0=f.y;
      fanFx.push({ t:0, T:18, draw(q){ const u=q.t/q.T, al=u<0.25?1:1-(u-0.25)/0.75, x1=x0+Math.cos(a)*L, y1=y0+Math.sin(a)*L;   // ⚡ tia (dày dần theo số lần trượt)
        ctx.globalCompositeOperation='lighter'; ctx.lineCap='round';
        for(const [lw,c] of [[w*2.6,'rgba(64,196,255,0.25)'],[w,'rgba(128,216,255,0.9)'],[w*0.4,'rgba(255,255,255,1)']]){ ctx.globalAlpha=al; ctx.strokeStyle=c; ctx.lineWidth=lw; ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(x1,y1); ctx.stroke(); } } });
    },
  },

