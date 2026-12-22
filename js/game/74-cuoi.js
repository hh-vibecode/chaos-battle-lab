

// ===================== 🌬️ THE UNKNOWN GUY — "MUST'VE BEEN THE WIND" =====================
// Không tự đánh ai — chỉ lang thang khắp sàn (xem moveLogic()) và chạy vòng lặp 4 khung avatar (xem draw()).
// Cứ 4s có 1 sự kiện ngẫu nhiên xảy ra trên sàn, KHÔNG phụ thuộc vào trạng thái riêng của The Guy:
//   20% RỒNG bay ngang thiêu sàn · 55% VẬT LẠ rơi trúng mặt địch · 20% GÀ 100 HP chạy vào nảy khắp sàn
//   · 5% LỐC XOÁY hút toàn bộ meme vào tâm sàn, xoay tới khi có người chết.
const WG_EVENT_CD = 168;       // 2.8s theo yêu cầu — khoảng cách giữa các sự kiện từ lần thứ 2 trở đi
const WG_EVENT_FIRST_CD = 120; // 2s — riêng lần cast ĐẦU TIÊN sau khi vào trận
const WG_P_DRAGON  = 20;
const WG_P_ITEM    = 55;
const WG_P_CHICKEN = 20;
// còn lại 5% là lốc xoáy

function _wgTick(frozen){
  // các hệ quả (rồng bay/vật rơi/gà/lốc xoáy) luôn phải tự chạy vật lý + tự vẽ; đóng băng thì dừng lại,
  // chỉ vẽ, y hệt quy ước Fine Dog/UIA (không update/không gây dame trong lúc đóng băng toàn trận).
  _wgDragonTick(frozen);
  _wgFallItemsTick(frozen);
  _wgChickensTick(frozen);
  _wgTornadoTick(frozen);
  if(frozen) return;
  for(const guy of fighters){
    if(guy.type!=='windguy' || guy.dead) continue;
    guy._wgEventCD=(guy._wgEventCD===undefined?WG_EVENT_FIRST_CD:guy._wgEventCD)-1; // lần đầu 2s, các lần sau mới đúng 4s (WG_EVENT_CD)
    if(guy._wgEventCD<=0){
      guy._wgEventCD=WG_EVENT_CD;
      _wgFireEvent(guy);
    }
  }
}
function _wgFireEvent(guy){
  const r=Math.random()*100;
  let _wgIsTornado=false;
  if(r<WG_P_DRAGON) _wgEventDragon(guy);
  else if(r<WG_P_DRAGON+WG_P_ITEM) _wgEventFallItem(guy);
  else if(r<WG_P_DRAGON+WG_P_ITEM+WG_P_CHICKEN) _wgEventChicken(guy);
  else { _wgEventTornado(guy); _wgIsTornado=true; }
  // 🗨️ TRỪ lốc xoáy (nó đã tự khoá đứng yên + có bong bóng riêng lúc bị hút, xem _wgTornadoTick): mọi sự kiện
  // khác đều dừng The Guy lại 1.5s, chạy vòng 3 khung + hiện bong bóng "must've been the wind" đúng lúc đó.
  if(!_wgIsTornado){
    guy._wgAnimT=90; guy._wgAnimMax=90;
    playSample('wg_think', 0.8);   // 🍦 tiếng "suy nghĩ" đúng lúc The Guy dừng lại 1.5s phản ứng sự kiện
    if(!guy._cgSay || !guy._cgSay.perm) guy._cgSay={ text:"must've been the wind", life:90, maxLife:90, red:false };
  }
}

// ───── 🐉 SỰ KIỆN 1: RỒNG BAY NGANG THIÊU SÀN — 200 dmg + burn 20/s trong 3s cho mọi người, riêng The Guy chỉ dính burn ─────
const WG_DRAGON_IMGS=[WG_DRAGON1_IMG,WG_DRAGON2_IMG,WG_DRAGON3_IMG,WG_DRAGON4_IMG,WG_DRAGON5_IMG];
function _wgEventDragon(guy){
  playSample('wg_dragon_roar', 0.85);   // 🐉 gầm ngay lúc lao vào khung hình (tiếng nổ lửa lúc quét sàn là wg_dragon_impact, phát sau ở giữa đường bay)
  wgDragon = {
    t:0, dur:130, dir: Math.random()<0.5?1:-1,
    y: guy.size*1.8 + Math.random()*Math.max(1,H-guy.size*3.6),
    hit:false, owner:guy,
  };
}
function _wgDragonTick(frozen){
  if(!wgDragon) return;
  const D=wgDragon;
  if(!frozen){
    D.t++;
    if(!D.hit && D.t>=Math.round(D.dur*0.5)){
      D.hit=true;
      for(const f of fighters){
        if(f.dead) continue;
        if(f.type==='windguy'){
          f.burn=Math.max(f.burn,180); f._burnDmg=10; f._burnSrc=null; // chỉ dính burn 20/s trong 3s, KHÔNG dính cú 200 trực tiếp
        } else {
          f.takeDamage(200, D.owner);
          f.burn=Math.max(f.burn,180); f._burnDmg=10; f._burnSrc=D.owner; // 10 mỗi 0.5s = 20/s, kéo dài 3s
        }
      }
      // 🐉 DAME AOE THẬT SỰ: tác động luôn cả quân triệu hồi trên sàn (lính Commander/German, hiệp sĩ Doge,
      // tượng Mewing, dao Capybara, mèo phụ Crying Cat, clone Doge) — đúng lớp lỗi hay quên các mảng này,
      // vừa sửa y hệt ở gà của The Unknown Guy. Quân triệu hồi không có hệ `.burn` tự tick như Fighter thật
      // nên chỉ áp cú 200 dmg trực tiếp qua _summonTakeDamage, không gán burn (đằng nào cũng không ai đọc field đó).
      for(const _arr of _hpSummonArrays()){
        for(const s of _arr){
          if(s.dead || (s.hp!==undefined && s.hp<=0)) continue;
          if(typeof s.takeDamage!=='function') continue;
          s.takeDamage(200, D.owner);
        }
      }
      addShake(16,22);
      spawnParticles(W/2,D.y,'#ff6d00',30,false,true);
      playSample('wg_dragon_impact',0.9);
    }
    if(D.t>=D.dur) wgDragon=null;
  }
  if(wgDragon) _wgDrawDragon();
}
function _wgDrawDragon(){
  const D=wgDragon;
  const _p=D.t/D.dur;
  const _margin=140;
  const _x = D.dir>0 ? (-_margin + _p*(W+_margin*2)) : (W+_margin - _p*(W+_margin*2));
  if(D.t%3===0) spawnParticles(_x - D.dir*40, D.y+10, '#ff9100', 1, false, true);
  const _img=WG_DRAGON_IMGS[Math.floor(Date.now()/70)%5];
  if(!_img || !_img.complete || !_img.naturalWidth) return;
  const _asp=_img.naturalWidth/_img.naturalHeight;
  const _dh=360, _dw=_dh*_asp;   // x4 theo yêu cầu (90→360)
  ctx.save();
  ctx.translate(_x, D.y);
  if(D.dir<0) ctx.scale(-1,1); // ⚠️ ảnh gốc đầu quay sang PHẢI (đã xem lại trực tiếp file ảnh) — bay sang TRÁI mới cần lật, trước đó lật ngược hướng nên bay lùi
  ctx.drawImage(_img, -_dw/2, -_dh/2, _dw, _dh);
  ctx.restore();
}

// ───── 📦 SỰ KIỆN 2: VẬT LẠ BAY VÀO TỪ GÓC XA NHẤT — 130-195 dmg ngẫu nhiên (riêng bình máu thì đáp vào
// CHÍNH The Guy, hồi 250 HP). Bay kiểu giống hệt cú ném mèo của Yelling Women: xuất phát từ góc sân xa mục
// tiêu nhất, bám đúng theo mục tiêu suốt đường bay (không thể né), xoay tròn liên tục lúc bay.
const WG_ITEMS=[
  {img:WG_ITEM_AXE_IMG,      dh:78, sfxLoop:'wg_axe_whoosh',  sfxHit:'wg_blade_impact'}, // 🪓 rìu — rít loop suốt đường bay, tắt đúng lúc chạm địch + tiếng chém trúng
  {img:WG_ITEM_COW_IMG,      dh:127.5, cow:true, sfxSpawn:'wg_cow_moo'}, // 🐄 bò (giảm 15% theo yêu cầu, gốc 150) — ăn trọn TRẦN dải dame + choáng 1.5s
  {img:WG_ITEM_DILDOBLK_IMG, dh:120}, // +100% theo yêu cầu (gốc 60)
  {img:WG_ITEM_DILDO_IMG,    dh:128}, // +100% theo yêu cầu (gốc 64)
  {img:WG_ITEM_SWORD_IMG,    dh:80, sfxLoop:'wg_blade_throw', sfxHit:'wg_blade_impact'}, // 🗡️ kiếm — cùng kiểu với rìu, tiếng ném lưỡi bay + tiếng chém trúng
  {img:WG_ITEM_TRUCK_IMG,    dh:140, sfxSpawn:'wg_truck_horn'}, // 🚚 xe tải — to hẳn theo đúng tên, rú còi lúc lao vào
  {img:WG_ITEM_HEALING_IMG,  dh:70, heal:true}, // 🧪 bình máu — đáp vào CHÍNH The Guy, hồi 250 HP thay vì gây dame
];
function _wgEventFallItem(guy){
  const e=guy.enemy; if(!e || e.dead) return;
  const pick=WG_ITEMS[(Math.random()*WG_ITEMS.length)|0];
  const target = pick.heal ? guy : e;
  // 🎯 góc sân XA mục tiêu nhất — giống hệt cách Yelling Women chọn điểm xuất phát cho cú ném mèo
  const _sz=28;
  const _corners=[[_sz,_sz],[W-_sz,_sz],[_sz,H-_sz],[W-_sz,H-_sz]];
  _corners.sort((a,b)=>(b[0]-target.x)**2+(b[1]-target.y)**2-(a[0]-target.x)**2-(a[1]-target.y)**2);
  const [_sx,_sy]=_corners[0];
  const _ang=Math.atan2(target.y-_sy, target.x-_sx);
  const _spd=7;
  // 🌀 quay CHẬM: tổng cả quãng bay chỉ 1-2 vòng. Tính từ số tick dự kiến bay tới nơi thay vì đặt cứng
  // tốc quay (đặt cứng thì đường bay dài/ngắn khác nhau sẽ ra số vòng khác nhau, và trước đó quay tới 3-5 vòng).
  const _chamR=target.size + pick.dh*0.28;   // vật dừng ở rìa chứ không bay tới đúng tâm — phải trừ ra
  const _dir=Math.random()<0.5?-1:1;
  wgFallItems.push({
    img:pick.img, dh:pick.dh, x:_sx, y:_sy, vx:Math.cos(_ang)*_spd, vy:Math.sin(_ang)*_spd,
    hit:false, heal:!!pick.heal, cow:!!pick.cow, sfxHit:pick.sfxHit||null, target, owner:guy, chamR:_chamR, flySpd:_spd,
    // dame +30% theo yêu cầu: dải gốc 100-150 → 130-195. Bò vẫn luôn ăn TRẦN của dải (195, dải đã scale).
    dmg: pick.cow ? 195 : Math.round((100+Math.random()*50)*1.3),
    // 🌀 QUỸ QUAY CÒN LẠI (không phải tốc quay cố định): mỗi tick tiêu 1 phần quỹ này tỉ lệ với quãng đường
    // ĐÃ BAY so với quãng đường CÒN LẠI THỰC TẾ (đo lại mỗi tick) — nên dù đường bay dài/ngắn khác ước tính
    // ban đầu bao nhiêu (vật là đạn HOMING bám đuổi mục tiêu đang di chuyển), tổng số vòng quay không bao giờ
    // vượt quá quỹ đã đặt. Hạ xuống 0.6-1.1 vòng vì đo thực tế công thức cũ có lúc ra hẳn 2.1 vòng.
    rot:0, spinLeft:_dir*(0.6+Math.random()*0.5)*Math.PI*2,
  });
  // 🐄🚚 tiếng riêng lúc vật lao vào khung hình — PHẢI tự giữ tham chiếu (không dùng playSample bắn-rồi-quên)
  // để có thể NGẮT NGAY khi vật chạm địch: còi xe tải dài 2.35s trong khi xe thường bay chạm đích chưa đầy 1s.
  if(pick.sfxSpawn){
    const _ss=AUDIO_SAMPLES[pick.sfxSpawn]?.cloneNode();
    if(_ss){ _ss.volume=0.85; _mixRoute(_ss); try{ _ss.play().catch(()=>{}); }catch(e){}
             wgFallItems[wgFallItems.length-1].spawnSfx=_ss; }
  }
  // 🪓🗡️ vật nào khai sfxLoop thì rít LOOP suốt đường bay, tắt ngay khi chạm địch (xem _wgStopItemSfx ở
  // mọi lối xoá vật). Treo thẳng trên object vật bay (không phải trên Fighter) nên phải tự dọn — cùng khuôn
  // mẫu tiếng đĩa bay Alien Cat / tiếng rít mũi tên Loading Cat, đã khai thêm ở stopAllBattleMusic().
  if(pick.sfxLoop){
    const _sx=AUDIO_SAMPLES[pick.sfxLoop]?.cloneNode();
    if(_sx){ _sx.loop=true; _sx.volume=0.55; _registerBgMusic(_sx,0.55); _mixRoute(_sx);
             try{ _sx.play().catch(()=>{}); }catch(e){}
             wgFallItems[wgFallItems.length-1].sfx=_sx; }
  }
}
function _wgStopItemSfx(it){
  if(!it) return;
  if(it.sfx){ _stopLoopAudio(it.sfx); it.sfx=null; }               // 🪓🗡️ tiếng rít loop suốt đường bay
  if(it.spawnSfx){ try{ it.spawnSfx.pause(); it.spawnSfx.currentTime=0; }catch(e){} it.spawnSfx=null; } // 🐄🚚 tiếng lúc phóng
}
function _wgFallItemsTick(frozen){
  if(!wgFallItems.length) return;
  if(!frozen){
    for(let i=wgFallItems.length-1;i>=0;i--){
      const it=wgFallItems[i];
      {
        const t=it.target;
        if(t && !t.dead){
          // bám đúng theo mục tiêu suốt đường bay (homing thật, giống mèo Yelling Women) — không thể né
          const _dx=t.x-it.x, _dy=t.y-it.y, _d=Math.hypot(_dx,_dy)||1, _spd=Math.hypot(it.vx,it.vy)||7;
          it.vx=_dx/_d*_spd; it.vy=_dy/_d*_spd;
        }
        it.x+=it.vx; it.y+=it.vy;
        // 🌀 quãng còn lại tính LẠI mỗi tick theo vị trí thật hiện giờ — tự thích nghi nếu mục tiêu đổi
        // hướng/tốc độ, không phụ thuộc ước tính lúc phóng.
        const _con=Math.max(1, (Math.hypot(it.target.x-it.x,it.target.y-it.y)-it.chamR)/it.flySpd);
        const _tieu=it.spinLeft*(1/_con);
        it.rot+=_tieu; it.spinLeft-=_tieu;
        const _close = t && !t.dead && Math.hypot(t.x-it.x,t.y-it.y) < (t.size + it.dh*0.28);
        if(_close){
          if(it.heal){
            t.hp=Math.min(t.maxHp, t.hp+250);
            floatTexts.push(_ftFollow({x:t.x,y:t.y-t.size-18,text:'+250',color:'#69f0ae',life:55,isDmg:true,huge:true}, t));
            spawnParticles(t.x,t.y,'#69f0ae',14,false,true);
            _healSfx(250);   // 💚 tiếng hồi máu chung (thay cho hit_light trước đây — hồi máu mà kêu tiếng đánh trúng)
          } else {
            // 💥 để takeDamage() tự lo TOÀN BỘ hiệu ứng va chạm (impact Retro Impact Effect F + số dame +
            // rung + tiếng theo mức dame) — y hệt cú ném mèo của Yelling Women, không tự thêm hạt/tiếng/rung.
            t.takeDamage(it.dmg, it.owner);
            if(it.sfxHit) playSample(it.sfxHit, 0.8);            // 🪓🗡️ tiếng lưỡi chém trúng thân
            if(it.cow && !t.dead) t.stun=Math.max(t.stun,90);   // 🐄 bò còn đè choáng 1.5s
          }
          _wgStopItemSfx(it);
          wgFallItems.splice(i,1); continue;   // chạm là biến mất ngay, không nằm lại trên sàn
        } else if(it.x<-40||it.x>W+40||it.y<-40||it.y>H+40){
          _wgStopItemSfx(it);
          wgFallItems.splice(i,1); continue; // mục tiêu vừa chết giữa đường bay — dọn rác, không có ai để bám nữa
        }
      }
    }
  }
  _wgDrawFallItems();
}
function _wgDrawFallItems(){
  for(const it of wgFallItems){
    const img=it.img;
    if(!img || !img.complete || !img.naturalWidth) continue;
    const _asp=img.naturalWidth/img.naturalHeight;
    const _dh=it.dh, _dw=_dh*_asp;
    ctx.save();
    ctx.translate(it.x, it.y);
    ctx.rotate(it.rot);
    ctx.drawImage(img, -_dw/2, -_dh/2, _dw, _dh);
    ctx.restore();
  }
}

// ───── 🐔 SỰ KIỆN 3: GÀ CHẠY VÀO SÀN 5s RỒI BIẾN MẤT — 45 dmg mỗi va chạm, riêng đụng The Guy thì choáng 1s
// (không dame). KHÔNG có máu, không phải quân triệu hồi → không nằm trong _hpSummonArrays(), không ai đánh
// nó được; nó chỉ là vật cản chạy loạn có hạn giờ. Di chuyển dùng ĐÚNG bộ vật lý của meme thường
// (ma sát 0.992 + hồi nửa tốc khi rớt dưới 55% + dội tường damping 0.85). ─────
const WG_CHICKEN_IMGS=[WG_CHICK1_IMG,WG_CHICK2_IMG,WG_CHICK3_IMG,WG_CHICK4_IMG,WG_CHICK5_IMG];
const WG_JOCKEY_IMGS=[WG_JOCKEY1_IMG,WG_JOCKEY2_IMG,WG_JOCKEY3_IMG,WG_JOCKEY4_IMG,WG_JOCKEY5_IMG];
const WG_JOCKEY_TYLE=0.3;    // 30% số lần thả gà ra CHICKEN JOCKEY, 70% là gà thường
const WG_JOCKEY_LIFE=360;    // 6s (gà thường 5s)
const WG_JOCKEY_DMG=60;      // 45 của gà thường → 60
const WG_JOCKEY_KB=8;        // đẩy lùi NHẸ (so sánh: sóng Rubik 12, sóng Kermit 18)
const WG_CHICKEN_LIFE=300;   // 5s rồi biến mất
function _wgEventChicken(guy){
  const _jockey = Math.random() < WG_JOCKEY_TYLE;
  const _sz=guy.size*0.5*(_jockey?1.15:1);   // jockey to hơn chút vì có thằng zombie cưỡi trên lưng
  // ⚠️ vật lý chung cho tốc chạy thật = topSpeed*0.5, nên topSpeed phải gấp đôi tốc mong muốn.
  // Tốc chạy thật mong muốn = (2.4-3.2 của bản cũ) × 1.2 = 2.88-3.84 → topSpeed = 5.76-7.68.
  const _spd=(2.4+Math.random()*0.8)*1.2*2*(_jockey?1.2*1.5*1.5:1);   // 🧟 jockey: +20% rồi +50% rồi +50% nữa theo yêu cầu (1.2×1.5×1.5=2.7)
  const _le=_sz*1.05;
  const _bien=_sz*2;
  const _ngang=()=>(Math.random()-0.5)*0.7*_spd;
  // 🚪 CHỌN MÉP XA CÁC MEME NHẤT: mỗi mép bốc 1 điểm vào sân, chấm điểm bằng khoảng cách tới con meme
  // GẦN NHẤT, lấy mép có điểm cao nhất. Tránh cảnh gà vừa hiện ra đã dí ngay mặt ai đó (đúng lớp lỗi
  // "đừng để nó hiện thẳng vào địch" từng gặp ở hộp quà Rick Roll).
  const _song=fighters.filter(f=>!f.dead);
  const _diem=(px,py)=> _song.length ? Math.min(..._song.map(f=>Math.hypot(f.x-px,f.y-py))) : 0;
  const _ungVien=[
    { canh:0, x:_bien+Math.random()*Math.max(1,W-_bien*2), y:_le },
    { canh:1, x:W-_le, y:_bien+Math.random()*Math.max(1,H-_bien*2) },
    { canh:2, x:_bien+Math.random()*Math.max(1,W-_bien*2), y:H-_le },
    { canh:3, x:_le,   y:_bien+Math.random()*Math.max(1,H-_bien*2) },
  ];
  _ungVien.sort((a,b)=>_diem(b.x,b.y)-_diem(a.x,a.y));
  const _ch=_ungVien[0];
  let x=_ch.x, y=_ch.y, vx, vy;
  if(_ch.canh===0){ vx=_ngang(); vy=_spd;  }
  else if(_ch.canh===1){ vx=-_spd; vy=_ngang(); }
  else if(_ch.canh===2){ vx=_ngang(); vy=-_spd; }
  else { vx=_spd; vy=_ngang(); }
  wgChickens.push({
    x,y,vx,vy,size:_sz,team:guy.team,owner:guy,type:'wgchicken',
    hitCD:{}, life:_jockey?WG_JOCKEY_LIFE:WG_CHICKEN_LIFE, topSpeed:_spd, jockey:_jockey,
  });
  playSample('wg_chicken', 0.8);   // 🐔 tiếng gà thật do user cung cấp (trước dùng tạm wg_chicken_spawn = winner-chicken-dinner)
}
function _wgChickensTick(frozen){
  if(!wgChickens.length) return;
  if(frozen){ for(const c of wgChickens) _wgDrawChicken(c); return; }
  for(let i=wgChickens.length-1;i>=0;i--){
    const c=wgChickens[i];
    c.life=(c.life===undefined?WG_CHICKEN_LIFE:c.life)-1;
    if(c.life<=0){ spawnParticles(c.x,c.y,'#ffffff',8,false,true); wgChickens.splice(i,1); continue; }
    // 🏃 vật lý y hệt meme thường: ma sát → hồi nửa tốc khi rớt dưới 55% → kẹp trần tốc → dội tường damping 0.85
    c.vx*=0.992; c.vy*=0.992;
    const _cSpd=Math.hypot(c.vx,c.vy);
    if(_cSpd>0.05) c._lastAngle=Math.atan2(c.vy,c.vx);
    if(_cSpd<c.topSpeed*0.55){
      const _cAng=(c._lastAngle!==undefined)?c._lastAngle:Math.random()*Math.PI*2;
      c.vx=Math.cos(_cAng)*c.topSpeed*0.5; c.vy=Math.sin(_cAng)*c.topSpeed*0.5;
    }
    if(_cSpd>c.topSpeed){ c.vx=c.vx/_cSpd*c.topSpeed; c.vy=c.vy/_cSpd*c.topSpeed; }
    c.x+=c.vx; c.y+=c.vy;
    const _cD=0.85;
    if(c.x<c.size){ c.x=c.size; c.vx=Math.abs(c.vx)*_cD; c.vy*=_cD; }
    if(c.x>W-c.size){ c.x=W-c.size; c.vx=-Math.abs(c.vx)*_cD; c.vy*=_cD; }
    if(c.y<c.size){ c.y=c.size; c.vy=Math.abs(c.vy)*_cD; c.vx*=_cD; }
    if(c.y>H-c.size){ c.y=H-c.size; c.vy=-Math.abs(c.vy)*_cD; c.vx*=_cD; }
    for(const k in c.hitCD) c.hitCD[k]=Math.max(0,c.hitCD[k]-1);
    // ⚠️ QUÉT CẢ QUÂN TRIỆU HỒI, không chỉ `fighters` — đúng lớp lỗi đã dính nhiều lần trong file này (gà của
    // The Unknown Guy trước đây không đụng được 2 mèo phụ của Crying Cat team vì chỉ quét `fighters`).
    for(const _arr of [fighters, ..._hpSummonArrays()]){
    for(const f of _arr){
      if(f.dead) continue;
      if(f.hp!==undefined && f.hp<=0) continue;
      if(typeof f.takeDamage!=='function') continue;
      if(f._wgChkHitId===undefined) f._wgChkHitId=++_uiaHitIdSeq;
      const _hk=f._wgChkHitId;
      if((c.hitCD[_hk]||0)>0) continue;
      const d=Math.hypot(f.x-c.x,f.y-c.y);
      if(d<c.size+f.size){
        c.hitCD[_hk]=24;
        const _nx=(c.x-f.x)/(d||1), _ny=(c.y-f.y)/(d||1), _sp=Math.hypot(c.vx,c.vy)||2.5;
        c.vx=_nx*_sp; c.vy=_ny*_sp;
        // 🧟 ĐẨY LÙI: chỉ cộng vận tốc là VÔ HIỆU — moveLogic() kẹp tốc về topSpeed rồi ép về tốc "cruise"
        // mỗi tick nên cú đẩy bị nuốt sạch trong vài khung (codebase đã ghi đúng lỗi này ở sóng âm Guitar Cat).
        // Phải DỜI THẲNG VỊ TRÍ kèm theo, y hệt cách sóng âm xử lý.
        const _day=(muc)=>{
          f.vx=-_nx*muc; f.vy=-_ny*muc; f._slammed=true;
          f.x=Math.max(f.size, Math.min(W-f.size, f.x-_nx*muc*1.4));
          f.y=Math.max(f.size, Math.min(H-f.size, f.y-_ny*muc*1.4));
        };
        if(f.type==='windguy'){
          _day(WG_JOCKEY_KB); // 🐔🧟 gà nào đụng phe mình cũng CHỈ đẩy lùi nhẹ, không dame/choáng (gà thường trước đây gây choáng 1s, đã bỏ)
        } else if(c.jockey){
          f.takeDamage(WG_JOCKEY_DMG, c.owner);
          _day(WG_JOCKEY_KB);                                  // 🧟 đẩy lùi nhẹ kèm theo cú húc
          playSample('wg_jockey_hit', 0.8);                    // 🔊 chỉ kêu khi húc trúng ĐỊCH
        } else {
          f.takeDamage(45, c.owner);
        }
      }
    }
    }
    _wgDrawChicken(c);
  }
}
function _wgDrawChicken(c){
  const _idx=Math.floor(Date.now()/90)%5;
  const img=(c.jockey?WG_JOCKEY_IMGS:WG_CHICKEN_IMGS)[_idx];
  if(!img || !img.complete || !img.naturalWidth) return;
  const _asp=img.naturalWidth/img.naturalHeight;
  const _d=c.size*2.3;
  const _dh=_asp>=1?_d/_asp:_d, _dw=_asp>=1?_d:_d*_asp;
  ctx.save();
  ctx.translate(c.x,c.y);
  // ✅ đã xem lại trực tiếp cả 2 bộ ảnh: gà thường LẪN chicken jockey đều quay đầu về PHẢI như nhau
  //    (lần trước đoán nhầm jockey quay trái, làm nó đi giật lùi — đúng lớp lỗi con rồng bay ngược đã gặp).
  if(c.vx<0) ctx.scale(-1,1);
  ctx.drawImage(img,-_dw/2,-_dh/2,_dw,_dh);
  ctx.restore();
}

// ───── 🌪️ SỰ KIỆN 4: LỐC XOÁY GIỮA SÀN — hút toàn bộ meme vào tâm, xoay 100 dame/s tới khi có người chết ─────
// Spritesheet 5x12=60 khung: 0..19 = pha TÍCH TỤ LỚN DẦN (phát 1 lần lúc lốc vừa hiện), 20..59 = vòng lặp
// lúc đang hút/xoay; lúc có người chết thì PHÁT NGƯỢC 19→0 làm hiệu ứng thu bé rồi biến mất (yêu cầu của user:
// "lốc xoáy chỉ khi có người chết mới phát phần khung lốc thu bé và biến mất" — tái dùng ngược đúng dải khung
// lớn dần, không cần khung riêng).
const WG_TORNADO_COLS=5, WG_TORNADO_ROWS=12, WG_TORNADO_FRAMES=60;
const WG_TORNADO_GROW_END=20;
const WG_TORNADO_FRAME_HOLD=3;
// 🌀 bán kính quỹ đạo: thân meme đã ~46px bán kính, để 20-34 thì 2 con luôn chồng lên nhau thành 1 cục
// (đúng ảnh người dùng gửi). Nới rộng hơn 2 lần thân để chúng xoay tách bạch.
const WG_TORNADO_ORBIT_R=[76,98];
const WG_TORNADO_SPIN=0.05;    // tốc xoay quỹ đạo — vừa phải để vẫn đọc được bong bóng thoại (yêu cầu user)
const WG_TORNADO_PULL=3.0;
const WG_TORNADO_CATCH_R=104;   // bắt vào vòng NGAY khi tới rìa quỹ đạo, không hút dồn về tận tâm rồi mới bung ra
const WG_TORNADO_VOL=0.9;   // 0.75 × 1.2 = to hơn 20% so với mức loop thường của char này
function _wgEventTornado(guy){
  if(wgTornado) return; // đã có 1 lốc đang hoạt động — bỏ qua, không chồng 2 lốc
  wgTornado = { phase:'growing', frame:0, frameT:0, x:W/2, y:H/2, owner:guy, sfx:null };
  // 🔊 tiếng lốc chạy loop suốt cơn; lúc lốc thu nhỏ thì volume tụt dần đúng theo TIẾN ĐỘ khung hình
  // (xem nhánh 'shrinking'), về 0 đúng lúc lốc biến mất. Treo trên chính object lốc nên phải tự dọn —
  // đã khai thêm ở stopAllBattleMusic() cho trường hợp hết trận giữa lúc lốc còn xoay.
  const _ts=AUDIO_SAMPLES['wg_tornado']?.cloneNode();
  if(_ts){ _ts.loop=true; _ts.volume=WG_TORNADO_VOL; _registerBgMusic(_ts,WG_TORNADO_VOL); _mixRoute(_ts);
           try{ _ts.play().catch(()=>{}); }catch(e){}
           wgTornado.sfx=_ts; }
}
function _wgTornadoTick(frozen){
  if(!wgTornado) return;
  const T=wgTornado;
  if(!frozen){
    if(T.phase==='growing'){
      T.frameT++;
      if(T.frameT>=WG_TORNADO_FRAME_HOLD){
        T.frameT=0; T.frame++;
        if(T.frame>=WG_TORNADO_GROW_END){ T.frame=WG_TORNADO_GROW_END; T.phase='looping'; }
      }
    } else if(T.phase==='looping'){
      T.frameT++;
      if(T.frameT>=WG_TORNADO_FRAME_HOLD){
        T.frameT=0; T.frame++;
        if(T.frame>=WG_TORNADO_FRAMES) T.frame=WG_TORNADO_GROW_END;
      }
      // 🌪️ DAME AOE THẬT SỰ: hút cả quân triệu hồi trên sàn, không chỉ 2 meme chính — đúng lớp lỗi hay quên
      // các mảng này (vừa sửa y hệt ở gà và rồng của The Unknown Guy). Quân triệu hồi không có `.stun`/`_cgSay`
      // ý nghĩa gì (chẳng ai đọc) nhưng gán vào cũng vô hại, đỡ phải viết 2 nhánh riêng.
      const _tatCa=[fighters, ..._hpSummonArrays()].flatMap(_arr=>_arr.filter(x=>!x.dead && (x.hp===undefined||x.hp>0) && typeof x.takeDamage==='function'));
      for(const f of _tatCa){
        f._wgInVortex=true; // 🌪️ dùng để _bounceFighters() bỏ qua tách thân — xem ghi chú ở đó
        if(!f._wgCaptured){
          const _dx=T.x-f.x, _dy=T.y-f.y, _d=Math.hypot(_dx,_dy)||1;
          if(_d>WG_TORNADO_CATCH_R){
            const _pull=Math.min(_d,WG_TORNADO_PULL);
            f.x+=_dx/_d*_pull; f.y+=_dy/_d*_pull;
          } else {
            f._wgCaptured=true;
            f._wgOrbitR=WG_TORNADO_ORBIT_R[0]+Math.random()*(WG_TORNADO_ORBIT_R[1]-WG_TORNADO_ORBIT_R[0]);
            // 📐 chia ĐỀU góc quanh vòng theo thứ tự bị bắt (2 con → đối xứng nhau qua tâm), thay vì lấy góc
            // lúc chạm — hai con bay vào cùng một phía sẽ xoay chồng lên nhau.
            T.capCount=(T.capCount||0);
            const _soCon=Math.max(2, _tatCa.length);
            f._wgOrbitA=(T.capCount++)*(Math.PI*2/_soCon);
            f._wgSpinDmgCD=0;
            if(f.type==='windguy'){
              // 🗨️ bong bóng VĨNH VIỄN — tới hết trận (yêu cầu user), đè lên câu "must've been the wind" thường
              f._cgSay={ text:"It's actually the wind", life:999999, maxLife:999999, red:true, perm:true };
            }
          }
          f.vx=0; f.vy=0;
          f.stun=Math.max(f.stun,2);
        } else {
          f._wgOrbitA+=WG_TORNADO_SPIN;
          f.x=T.x+Math.cos(f._wgOrbitA)*f._wgOrbitR;
          f.y=T.y+Math.sin(f._wgOrbitA)*f._wgOrbitR;
          f.vx=0; f.vy=0;
          f.stun=Math.max(f.stun,2);
          f._wgSpinDmgCD=(f._wgSpinDmgCD||0)-1;
          if(f._wgSpinDmgCD<=0){
            f._wgSpinDmgCD=15; // 100 dame/s = 25 mỗi 0.25s (15 tick)
            f.takeDamage(25, T.owner, false, true, '🌪️', null, true);
          }
        }
      }
      // ⚠️ điều kiện KẾT THÚC lốc vẫn chỉ tính MEME chính chết (không tính quân triệu hồi) — lốc là chiêu
      // "xoay tới khi có người chết", quân phụ chết không phải là kết cục trận đấu.
      if(fighters.some(f=>f._wgCaptured && f.dead)){
        T.phase='shrinking'; T.frameT=0;
      }
    } else if(T.phase==='shrinking'){
      T.frameT++;
      if(T.frameT>=WG_TORNADO_FRAME_HOLD){
        T.frameT=0; T.frame--;
        if(T.frame<0){
          for(const _arr of [fighters, ..._hpSummonArrays()]) for(const f of _arr){ f._wgCaptured=false; f._wgInVortex=false; }
          if(T.sfx){ _stopLoopAudio(T.sfx); T.sfx=null; }
          wgTornado=null;
        }
      }
      // 🔉 nhỏ dần ĐÚNG theo tiến độ cột lốc co lại: khung 19→0 thì volume WG_TORNADO_VOL→0
      if(wgTornado && T.sfx){
        try{ T.sfx.volume=Math.max(0, Math.min(1, WG_TORNADO_VOL*(T.frame/WG_TORNADO_GROW_END))); }catch(e){}
      }
    }
  }
  if(wgTornado) _wgDrawTornado();
}
// 🦶 CHÂN LỐC (điểm chạm đất của cột xoáy) không nằm giữa khung ảnh — đo trực tiếp trên vài khung ở pha
// đang xoáy: tâm ngang ~50% bề rộng, đáy cột ở ~97% chiều cao khung (khung vuông nhưng cột xoáy dồn hẳn
// xuống đáy). Neo đúng điểm này vào (T.x,T.y) — chỗ các meme đang xoay quanh — thay vì neo giữa khung ảnh,
// nếu không cột lốc trôi lên cao ~150px so với vòng xoay, nhìn như 2 thứ không dính vào nhau.
const WG_TORNADO_ANCHOR_X=0.50, WG_TORNADO_ANCHOR_Y=0.97;
function _wgDrawTornado(){
  const T=wgTornado;
  const img=WG_TORNADO_IMG;
  if(!img || !img.complete || !img.naturalWidth) return;
  const _fw=img.naturalWidth/WG_TORNADO_COLS, _fh=img.naturalHeight/WG_TORNADO_ROWS;
  const _idx=Math.max(0,Math.min(WG_TORNADO_FRAMES-1,T.frame));
  const _sx=(_idx%WG_TORNADO_COLS)*_fw, _sy=Math.floor(_idx/WG_TORNADO_COLS)*_fh;
  const _d=320;
  ctx.save();
  ctx.globalAlpha=0.95;
  ctx.drawImage(img,_sx,_sy,_fw,_fh, T.x-_d*WG_TORNADO_ANCHOR_X, T.y-_d*WG_TORNADO_ANCHOR_Y, _d, _d);
  ctx.restore();
}

// ⚡ FIX KHỰNG HÌNH LẦN ĐẦU DÙNG SKILL — TÌM RA GỐC RỄ BẰNG CDP PROFILER (đúng cách đã ghi trong dự án): không
// phải do decode ảnh hay GPU upload texture (đã thử cả 2, đo lại vẫn khựng y hệt ~250-300ms). Thủ phạm THẬT là
// _stickerMask() — hàm cắt viền sticker cho avatar chạy erosion bán kính 4 trên TỪNG PIXEL, vốn thiết kế cho
// 1 avatar cỡ vài trăm px, nhưng vài nhân vật lại gán thẳng ẢNH SPRITE-SHEET NHIỀU KHUNG cỡ hơn 1000px (như
// DAMDAMDIDI_DANCE_IMG 1540×1494, gồm 86 khung nhảy) làm "avatar" — hàm này chạy trên NGUYÊN sprite-sheet mỗi
// lần đổi ảnh, tốn hẳn ~188ms 1 LẦN DUY NHẤT lúc lần đầu vẽ (rồi cache lại _sil nên các lần sau nhanh bình
// thường). Những ảnh nạp qua avatarImgs[] (do user upload) đã có CHARS_NO_STICKER_MASK/_applyNoMaskFlags() lo
// việc này; các ảnh sprite-sheet NHÚNG CỨNG (không qua avatarImgs[]) thì không ai đụng tới — set thẳng cờ
// _noMask=true ở đây để bỏ qua hẳn bước erosion tốn kém, viền vẫn ra đúng vì y hệt cách windguy/rickroll/
// mosquitoviolin đã dùng cho ảnh chi tiết mảnh.
(function _prewarmNoMask(){
  const _sheets=[DAMDAMDIDI_DANCE_IMG, DEPRESSED_CRY_IMG, SCAREDDOG_IMG, SMARTGUY_THINK_IMG, SCREAMING_MARMOT_SCREAM_IMG, ...CALMDOG_FORM_IMGS];
  for(const im of _sheets){ try{ if(im) im._noMask=true; }catch(e){} }
})();
