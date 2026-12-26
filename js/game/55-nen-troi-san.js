
// ===================== 🌌 NỀN TRỜI + 🪨 SÂN ĐÁ LƠ LỬNG (anh dựng lại 30/10, kiểu sân TFT) =====================
// Nền ngoài sân: trời tím than (không quá tối), tinh vân mờ, sao lấp lánh, thỉnh thoảng 1 vệt SAO BĂNG lao qua.
// Sân: tấm đá tím lơ lửng — giữa sân tím chàm TỐI (VFX nổi), mép sáng tím-xanh, ô đá + vòng phù văn rất mờ,
//      dưới sân là khối đá dày lởm chởm như đảo bay + quầng sáng tím, 4 góc có pha lê lơ lửng.
// ⚠️ mọi thứ động ở đây chỉ tính theo `tick` + hàm băm — KHÔNG gọi Math.random (giữ nguyên chuỗi random có seed của trận → quay ra khớp lúc chạy thử)
const FLOOR_R=6;   // bo góc sân nhỏ như cũ (anh: "bo" = viền bằng LINE, không phải bo tròn)
const _skH=(n)=>{ const v=Math.sin(n*127.1+311.7)*43758.5453; return v-Math.floor(v); };
// 🏟️ SÂN THEO CHỦ ĐỀ (anh 26/11: "4 sân nữa cho đa dạng, bê nguyên sân hiện tại, chỉ thay nền + màu, màu làm NỔI meme").
//    Cùng 1 khối sân đảo bay (mặt sân · gờ · khối đá · pha lê · đá lơ lửng) → mọi tương tác môi trường của meme (vỡ sàn, lỗ thủng, tô lại nền…)
//    tự ăn theo vì dùng chung _skyCache / _floorCache. Mỗi sân: bảng màu + nền trời tĩnh (bake 1 lần) + chuyển động riêng (băm theo tick, không Math.random).
//    Chọn sân: nút 🏟️ ở màn đấu (vòng qua các sân) · ?arena=<key> trên URL (công cụ quay) · nhớ trong localStorage 'cbl_arena'.
const ARENA_THEMES={
  space:{ flat:'#4a4682', ring:['#120e26','#d4c8ff','#3a3172','rgba(150,175,255,0.9)','rgba(150,120,255,0.9)'], name:'Space', sky:['#332b5e','#28224d','#1f1b40'], neb:[['125,85,225',0.22],['70,110,230',0.16],['205,95,195',0.10],['110,80,210',0.18],['60,130,220',0.12]], stars:1, twinkle:1, meteor:1,
    floor:['#25224a','#2b2752','#3a3274'], tileHi:'255,255,255', tileLo:'0,0,10', grid:'rgba(210,200,255,0.05)', edge:['rgba(120,150,255,0.26)','rgba(170,110,255,0.10)','rgba(150,110,255,0)'], inner:'rgba(185,165,255,0.35)',
    glow:['rgba(150,95,255,0.32)','rgba(120,90,230,0.12)','rgba(120,90,230,0)'], rockD:'#120e24', rockL:'#6a5bb6', rimLight:['rgba(150,170,255,0.8)','rgba(165,180,255,0.6)'],
    crys:['#efe9ff','#a38bff','#4e6bff'], crysGlow:'rgba(150,130,255,0.9)', crysHalo:'170,140,255', block:['#3c3474','#5a4fa0','#221c46','#30285e'], side:['#3e3577','#17132e'], ledge:'#2f2860', ledgeHi:'rgba(215,205,255,0.5)',
    peb:['#4f4492','#211a42','rgba(165,180,255,0.55)'] },
  beach:{ flat:'#968c7b', ring:['#3b2614','#fff1d6','#9a6c3c','rgba(120,230,240,0.9)','rgba(80,210,230,0.8)'], name:'Beach', sky:['#3f9fd6','#7cc6ea','#bfe6f3'], neb:[], stars:0,
    floor:['#807666','#787061','#665e52'], tileHi:'255,250,240', tileLo:'50,42,32', grid:'rgba(60,50,40,0.05)', edge:['rgba(150,205,210,0.18)','rgba(150,205,210,0.06)','rgba(150,205,210,0)'], inner:'rgba(240,232,220,0.30)',
    glow:['rgba(40,200,220,0.30)','rgba(40,170,210,0.12)','rgba(40,170,210,0)'], rockD:'#3b2614', rockL:'#d8a865', rimLight:['rgba(120,230,240,0.7)','rgba(150,235,245,0.55)'],
    crys:['#fff1ea','#ff9b8a','#ff5a6e'], crysGlow:'rgba(255,140,130,0.8)', crysHalo:'255,150,140', block:['#9a6c3c','#b98754','#5c3c1f','#71492a'], side:['#8a5f34','#3e2814'], ledge:'#7a5530', ledgeHi:'rgba(255,236,200,0.6)',
    peb:['#b48452','#5c3c1f','rgba(140,230,240,0.55)'] },
  xmas:{ /* (anh 30/11) sàn ĐEN THAN — xám cũ chìm màu Gigacat · (anh 02/12) sáng hơn tí, pastel xám xanh */ flat:'#454e5e', ring:['#0e1a2e','#ffffff','#c0392b','rgba(255,255,255,0.9)','rgba(160,220,255,0.9)'], name:'Christmas', sky:['#0c1a36','#132a52','#1d3a66'], neb:[['70,200,150',0.10],['90,150,230',0.10]], stars:1, twinkle:1,
    floor:['#2a2c30','#26282c','#1f2125'], tileHi:'255,255,255', tileLo:'0,0,6', grid:'rgba(255,255,255,0.04)', edge:['rgba(230,238,248,0.18)','rgba(230,238,248,0.06)','rgba(230,238,248,0)'], inner:'rgba(235,242,250,0.30)',
    glow:['rgba(120,200,255,0.30)','rgba(90,160,230,0.12)','rgba(90,160,230,0)'], rockD:'#0e1a2e', rockL:'#7f9fc4', rimLight:['rgba(200,230,255,0.8)','rgba(220,238,255,0.6)'],
    crys:['#ffffff','#bfe6ff','#5fb2ff'], crysGlow:'rgba(170,220,255,0.9)', crysHalo:'180,225,255', block:['#3a3d43','#4a4e56','#17191c','#222428'], side:['#33363c','#111214'], ledge:'#e6eef7', ledgeHi:'rgba(255,255,255,0.8)',
    peb:['#4a4e56','#17191c','rgba(220,238,255,0.6)'] },
  // 🩸 (anh 01/12) HUYẾT NGUYỆT — sân RIÊNG của Giant Friend form 3 (không có trong vòng chọn sân): sân cũ vỡ tan kiểu Sans → lộ ra sân này. Máu me + địa ngục hơn Friend Raid.
  hell:{ ring:['#0a0203','#ffb3a8','#5a0b0b','rgba(255,60,50,0.95)','rgba(200,20,20,0.9)'], name:'Blood Moon', sky:['#120203','#3a0606','#6e0f0a'], neb:[['200,20,20',0.18],['120,0,10',0.2],['255,70,40',0.08]], stars:0,
    floor:['#2a1012','#22090b','#160506'], tileHi:'255,200,190', tileLo:'0,0,0', grid:'rgba(255,80,70,0.03)', edge:['rgba(255,40,30,0.22)','rgba(190,10,10,0.07)','rgba(190,10,10,0)'], inner:'rgba(255,90,80,0.30)',
    glow:['rgba(255,30,20,0.45)','rgba(180,0,0,0.16)','rgba(180,0,0,0)'], rockD:'#080102', rockL:'#4a1a18', rimLight:['rgba(255,40,30,0.9)','rgba(255,70,50,0.7)'],
    crys:['#ffd0c8','#e0201a','#5a0000'], crysGlow:'rgba(255,30,20,0.9)', crysHalo:'255,40,30', block:['#2e1213','#3c1817','#120607','#1c0a0a'], side:['#2a1010','#0a0303'], ledge:'#1a0708', ledgeHi:'rgba(255,90,70,0.5)',
    peb:['#3a1514','#0e0404','rgba(255,60,40,0.6)'] },
};
// 🔵 (anh 03/12) sàn XANH nguyên bản (#4574c6, màu trước 30/10), viền + nền trời cùng tông xanh
ARENA_THEMES.blue={ ...ARENA_THEMES.space, name:'Blue', flat:'#4574c6', ring:['#0c1b3a','#eaf2ff','#2f5aa6','rgba(190,218,255,0.9)','rgba(110,165,255,0.85)'],
  sky:['#2a4f96','#21407c','#193262'], neb:[['70,130,235',0.20],['90,170,245',0.14],['60,110,220',0.14]], inner:'rgba(225,238,255,0.35)',
  glow:['rgba(95,150,255,0.30)','rgba(80,130,230,0.12)','rgba(80,130,230,0)'], rimLight:['rgba(185,212,255,0.8)','rgba(185,212,255,0.6)'],
  crys:['#f2f8ff','#93beff','#3a6fd6'], crysGlow:'rgba(140,185,255,0.9)', crysHalo:'150,190,255' };
// 🎄 (anh 03/12) GIÁNG SINH 1vs1: nền trời + viền đỏ trắng + dây đèn của sân Christmas cũ, MẶT SÀN tím như sân Space cũ
ARENA_THEMES.noel={ ...ARENA_THEMES.xmas, name:'Christmas', flat:ARENA_THEMES.space.flat };
const _isXmas=()=>ARENA_THEME==='xmas' || ARENA_THEME==='noel';
const SOLO_ARENAS=['space','noel'];   // (anh 04/12) 1vs1 = sân TÍM cũ + sân tím Giáng Sinh, BỎ sân xanh   // 1vs1 chỉ có 2 sàn này (XANH = mặc định, anh 03/12)
let _soloArena=(()=>{ try{ const q=new URLSearchParams(location.search).get('arena'); if(SOLO_ARENAS.includes(q)) return q; const v=localStorage.getItem('cbl_arena_solo'); if(SOLO_ARENAS.includes(v)) return v; }catch(e){} return 'space'; })();
const ARENA_THEME_ORDER=['space','blue','beach','xmas'];   // (anh 02/12) chỉ còn 3 sân — đã bỏ Grass Field + Volcano
// 🟣 (anh 03/12) 1vs1 = SÀN XANH gốc (blue) mặc định, chỉ đổi được sang sàn tím (space); beach / xmas không dùng cho 1vs1 (kể cả ?arena= / --arena). 2vs2 + Last One Standing vẫn theo sân đã chọn · Commenter giữ sàn tuyết.
let ARENA_THEME='blue';
let _arenaPick=(()=>{ try{ const q=new URLSearchParams(location.search).get('arena'); if(q && ARENA_THEMES[q]) return q; const v=localStorage.getItem('cbl_arena'); if(v && ARENA_THEMES[v]) return v; }catch(e){} return 'space'; })();
// 🎄🔵 (anh 03/12) THÁNG 12: 1vs1 chơi tay đan xen sân xanh ↔ Giáng Sinh, mỗi trận đổi 1 lần (máy quay / giả lập không tự đổi → dùng --arena noel; đang chọn sàn tím thì giữ)
let _decPlayed=false;
function _decTurn(){ if(!_decPlayed || navigator.webdriver || new Date().getMonth()!==11 || /[?&]arena=/.test(location.search)) return; _decPlayed=false; _soloArena=_soloArena==='noel'?'space':'noel'; }
function _AT(){ return ARENA_THEMES[ARENA_THEME]||ARENA_THEMES.space; }
function _arenaSync(){ if(ARENA_THEME==='hell') return; const solo=!(duoCtx||ffa3Ctx||fanCtx||bossCtx), k=solo ? _soloArena : _arenaPick;
  if(k!==ARENA_THEME){ ARENA_THEME=k; _skyCache=null; _floorCache=null; _bgCache=null; _edgeCache=null; _gcEdgeBroken=null; } }
function setArenaTheme(k){ if(!ARENA_THEMES[k]) return; const solo=!(duoCtx||ffa3Ctx||fanCtx||bossCtx) && SOLO_ARENAS.includes(k); if(solo) _soloArena=k; else _arenaPick=k; _feHellPrev=null; if(ARENA_THEME==='hell') ARENA_THEME='space'; _arenaSync(); try{ localStorage.setItem(solo?'cbl_arena_solo':'cbl_arena',k); }catch(e){} _skyCache=null; _floorCache=null; _bgCache=null; _edgeCache=null; _gcEdgeBroken=null;
  const b=document.getElementById('btnArena'); if(b) b.title='Sân: '+_AT().name; }
function cycleArenaTheme(){ const L=(duoCtx||ffa3Ctx||fanCtx||bossCtx)?ARENA_THEME_ORDER:SOLO_ARENAS; setArenaTheme(L[(L.indexOf(ARENA_THEME)+1)%L.length]); }
// nền tĩnh riêng từng sân (bake 1 lần vào _skyCache) — toạ độ MÀN HÌNH
function _atSkyExtra(g,vw,vh){ const k=ARENA_THEME, H_=_skH;
  if(k==='beach'){   // ☀️ mặt trời + biển xanh ngọc nửa dưới + vệt sáng mặt trời trên sóng + dải cát xa
    const sx=vw*0.78, sy=vh*0.16, sr=Math.min(vw,vh)*0.07; let gr=g.createRadialGradient(sx,sy,0,sx,sy,sr*4); gr.addColorStop(0,'rgba(255,250,215,0.9)'); gr.addColorStop(0.25,'rgba(255,240,180,0.45)'); gr.addColorStop(1,'rgba(255,240,180,0)'); g.fillStyle=gr; g.fillRect(0,0,vw,vh);
    g.fillStyle='#fff6d6'; g.beginPath(); g.arc(sx,sy,sr,0,Math.PI*2); g.fill();
    const hz=vh*0.42; gr=g.createLinearGradient(0,hz,0,vh); gr.addColorStop(0,'#2fb3c9'); gr.addColorStop(0.45,'#1a8fb3'); gr.addColorStop(1,'#0f5f8a'); g.fillStyle=gr; g.fillRect(0,hz,vw,vh-hz);
    g.fillStyle='rgba(255,255,255,0.35)'; g.fillRect(0,hz,vw,1.5);
    for(let i=0;i<5;i++){ const cx=vw*H_(i+400), cy=vh*(0.05+0.25*H_(i+410)), r=vw*(0.06+0.06*H_(i+420)); g.fillStyle='rgba(255,255,255,0.85)'; for(let j=0;j<4;j++){ g.beginPath(); g.arc(cx+(j-1.5)*r*0.7,cy+(j%2?-r*0.25:0),r*(0.55+0.2*(j%2)),0,Math.PI*2); g.fill(); } }   // mây
  } else if(_isXmas()){   // 🌌 cực quang xanh lá + đồi tuyết xa + cây thông bóng tối ở chân trời
    // (cực quang giờ vẽ ĐỘNG trong _atSkyAnim — _xmAurora, anh 30/11)
    // 🎄 (anh 30/11 "vẽ lại mấy cái cây cho cẩn thận, hạn chế hình tam giác") thông 4 TẦNG tán rủ cong, mép dưới gợn, tuyết đọng từng tầng, có thân; 2 lớp đồi: xa (nhạt, nhỏ) · gần (đậm, to) mọc thành cụm
    const tree=(x,y,h,col,snow)=>{ g.fillStyle='#24180f'; g.fillRect(x-h*0.035,y-h*0.09,h*0.07,h*0.11);
      for(let i=0;i<4;i++){ const yT=y-h+i*h*0.2, yB=yT+h*(0.3+i*0.03), w=h*(0.13+i*0.075);
        g.fillStyle=col; g.beginPath(); g.moveTo(x,yT); g.bezierCurveTo(x-w*0.2,yT+(yB-yT)*0.35,x-w*0.75,yB-(yB-yT)*0.2,x-w,yB);
        for(let s=0;s<4;s++){ const xa=x-w+s*w/2, xb=xa+w/2; g.quadraticCurveTo((xa+xb)/2,yB+h*0.035,xb,yB); }
        g.bezierCurveTo(x+w*0.75,yB-(yB-yT)*0.2,x+w*0.2,yT+(yB-yT)*0.35,x,yT); g.closePath(); g.fill();
        const sy=yT+(yB-yT)*0.42, sw=w*0.55; g.fillStyle=snow; g.beginPath(); g.moveTo(x,yT); g.quadraticCurveTo(x-sw*0.35,yT+(sy-yT)*0.6,x-sw,sy);
        for(let s=0;s<3;s++){ const xa=x-sw+s*sw*2/3, xb=xa+sw*2/3; g.quadraticCurveTo((xa+xb)/2,sy+h*(s%2?0.03:0.012),xb,sy); }
        g.quadraticCurveTo(x+sw*0.35,yT+(sy-yT)*0.6,x,yT); g.closePath(); g.fill(); } };
    for(let L=0;L<2;L++){ const base=vh*(0.78+L*0.1), P=[]; for(let i=0;i<=24;i++) P.push([vw*i/24, base-Math.sin(i*0.7+L*2)*vh*0.04-H_(i+L*30)*vh*0.03]);
      g.fillStyle=L?'#c9d8e8':'#a9bdd3'; g.beginPath(); g.moveTo(0,vh); for(const p of P) g.lineTo(p[0],p[1]); g.lineTo(vw,vh); g.closePath(); g.fill();
      const hy=x=>{ const f=Math.max(0,Math.min(23.999,x/vw*24)), i=Math.floor(f), t=f-i; return P[i][1]*(1-t)+P[i+1][1]*t; }, T=[];
      const N=L?12:18; for(let i=0;i<N;i++){ const cl=Math.floor(H_(i+600+L*50)*5), x=vw*(cl/5+0.04+0.14*H_(i+610+L*50)), h=vh*(L?0.07+0.05*H_(i+620):0.035+0.03*H_(i+630)); T.push([x,hy(x)+h*0.06,h]); }
      T.sort((a,b)=>a[1]-b[1]); for(const [x,y,h] of T) tree(x,y,h,L?'#14304a':'#2b4a6e',L?'#eef5fb':'rgba(214,228,242,0.95)'); }
  } else if(k==='hell') _hellSkyStatic(g,vw,vh);
}
// chuyển động riêng từng sân (mỗi khung) — toạ độ MÀN HÌNH, vẽ sau nền trời
// 🌌 CỰC QUANG ĐỘNG (anh 30/11: "làm đẹp, dài hơn, chuyển động như bắc cực quang thật"): 2 màn sáng vắt ngang cả trời — chân màn xanh lá sáng, ngọn nhạt dần sang tím,
//    tia dọc lấp lánh chạy ngang, nếp màn lượn sóng trôi chậm, độ sáng dồn từng đợt dọc màn. Nhẹ máy: 1 tấm 'màn tia' dựng 1 lần, mỗi khung chỉ dán ~64 lát mỏng (không blur / filter).
let _xmAurTex=null;
function _xmAuroraTex(){ if(_xmAurTex) return _xmAurTex; const w=128, h=256, c=document.createElement('canvas'); c.width=w; c.height=h; const g=c.getContext('2d');
  const gr=g.createLinearGradient(0,0,0,h); gr.addColorStop(0,'rgba(150,80,255,0)'); gr.addColorStop(0.25,'rgba(160,90,255,0.22)'); gr.addColorStop(0.55,'rgba(90,240,190,0.5)'); gr.addColorStop(0.86,'rgba(140,255,190,0.95)'); gr.addColorStop(0.93,'rgba(200,255,220,0.7)'); gr.addColorStop(1,'rgba(120,255,180,0)');
  g.fillStyle=gr; g.fillRect(0,0,w,h); g.globalCompositeOperation='destination-out';
  const A=[]; for(let x=0;x<w;x++) A.push(0.04+0.42*Math.pow(_skH(x*3.7+900),2)); for(let x=0;x<w;x++){ const a=(A[(x+w-1)%w]+A[x]*2+A[(x+1)%w])/4; g.fillStyle=`rgba(0,0,0,${a.toFixed(3)})`; g.fillRect(x,0,1,h*(0.6+0.35*_skH(x+950))); }   // TIA dọc: mỗi cột sáng tối khác nhau, ngọn cột đứt ở độ cao khác nhau
  return _xmAurTex=c; }
function _xmAurora(vw,vh){ const tex=_xmAuroraTex(), t=tick/60, N=140, sw=vw*1.3/N;
  ctx.save(); ctx.globalCompositeOperation='lighter';
  for(const [base,amp,hgt,al,sp,ph] of [[0.24,0.05,0.26,0.55,0.18,0],[0.33,0.04,0.2,0.85,0.26,2.1]]){   // màn xa (mờ) · màn gần (sáng)
    for(let i=0;i<N;i++){ const x=-vw*0.15+i*sw, u=i/N;
      const y=vh*(base+amp*Math.sin(u*5.2+t*sp+ph)+amp*0.5*Math.sin(u*13-t*sp*1.7+ph));   // nếp màn lượn sóng trôi
      const hh=vh*hgt*(0.75+0.25*Math.sin(u*7+t*0.5+ph)), pulse=0.45+0.55*Math.pow(0.5+0.5*Math.sin(u*9-t*1.3+ph+Math.sin(u*3+t*0.4)),2);   // đợt sáng dồn dọc màn
      const edge=Math.min(1,u*6,(1-u)*6); ctx.globalAlpha=Math.max(0,al*pulse*edge);
      ctx.drawImage(tex,((i*2.3+t*14)%(tex.width-3)+(tex.width-3))%(tex.width-3),0,3,tex.height,x,y-hh,sw+1.5,hh*1.12); } }   // tia chạy ngang
  ctx.restore(); }
function _atSkyAnim(vw,vh){ const k=ARENA_THEME, t=tick;
  if(k==='hell'){ _hellSkyAnim(vw,vh); return; }
  if(_isXmas()){ _xmAurora(vw,vh); ctx.save(); ctx.fillStyle='rgba(255,255,255,0.85)';   // ❄️ tuyết rơi lắc lư (băm theo chỉ số, chạy theo tick)
    for(let i=0;i<120;i++){ const sp=0.25+0.5*_skH(i+7000), x=((vw*_skH(i+7100)+Math.sin(t*0.02+i)*14)%vw+vw)%vw, y=((_skH(i+7200)*vh+t*sp)%(vh+10))-5, r=0.8+1.6*_skH(i+7300); ctx.globalAlpha=0.5+0.5*_skH(i+7400); ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill(); }
    ctx.restore(); }
  else if(k==='beach'){   // 🌊 BIỂN SỐNG ĐỘNG (anh 26/11): sóng lừng trôi vào · ngọn sóng trắng gợn trôi ngang, nhấp nhô, nổi lên rồi tan · lấp lánh dưới mặt trời
    const hz=vh*0.42, D=vh-hz; ctx.save();
    for(let j=0;j<8;j++){ const p=(j/8+t*0.0011)%1, e=Math.pow(p,1.7), y=hz+D*e, h=D*0.04*(0.25+e*1.8), a=0.07*Math.sin(p*Math.PI);   // dải sóng lừng sáng / tối xen kẽ, từ chân trời trôi dần xuống
      ctx.fillStyle=`rgba(255,255,255,${a})`; ctx.fillRect(0,y,vw,h); ctx.fillStyle=`rgba(0,40,70,${a*0.9})`; ctx.fillRect(0,y+h,vw,h*0.8); }
    ctx.lineCap='round'; ctx.strokeStyle='#ffffff';
    for(let r=0;r<18;r++){ const p=(r+0.5)/18, e=Math.pow(p,1.6), y0=hz+D*e, amp=1+6*e, w=6+32*e, n=7+Math.round(5*(1-e)), dir=r%2?1:-1, sp=(0.08+0.35*e)*dir;
      ctx.lineWidth=1+2.6*e;
      for(let i=0;i<n;i++){ const ph=_skH(r*31+i+9600), x=(((ph*vw+t*sp)%(vw+2*w))+vw+2*w)%(vw+2*w)-w, y=y0+Math.sin(t*0.05+ph*20)*amp*0.6,
          a=Math.max(0,Math.sin(t*(0.022+0.02*_skH(r*31+i+9700))+ph*40));   // ngọn sóng bạc đầu: nổi lên → trắng nhất → tan
        if(a<0.05) continue; ctx.globalAlpha=a*(0.45+0.45*e); const ww=w*(0.6+0.4*a);
        ctx.beginPath(); ctx.moveTo(x-ww,y); ctx.quadraticCurveTo(x-ww*0.3,y-amp*a,x,y-amp*0.4*a); ctx.quadraticCurveTo(x+ww*0.4,y+amp*0.15,x+ww,y); ctx.stroke(); } }
    ctx.globalAlpha=1; ctx.globalCompositeOperation='lighter';
    const sx=vw*0.78; for(let i=0;i<80;i++){ const p=_skH(i+9800), e=Math.pow(p,1.4), y=hz+D*e, spread=12+vw*0.16*e, x=sx+(_skH(i+9900)-0.5)*2*spread*(0.6+0.4*Math.sin(t*0.01+i)),   // vệt lấp lánh dưới mặt trời: hẹp ở chân trời, loe dần về gần
        a=Math.max(0,Math.sin(t*(0.07+0.06*_skH(i+9950))+i*2.3)); if(a<0.1) continue; ctx.fillStyle=`rgba(255,250,220,${a*0.75})`; ctx.fillRect(x-(1+4*e)*a,y,(2+8*e)*a+0.5,1+e); }
    for(let i=0;i<50;i++){ const x=vw*_skH(i+9000), y=hz+D*_skH(i+9100), a=Math.max(0,Math.sin(t*(0.04+0.04*_skH(i+9200))+i*2)); if(a<0.1) continue; ctx.fillStyle=`rgba(255,255,230,${a*0.45})`; ctx.fillRect(x,y,3*a+0.5,1); }   // lấp lánh rải rác
    ctx.restore(); }
}
// hoạ tiết riêng mặt sân (bake cùng mặt sân) — toạ độ WORLD
function _atFloorExtra(g){ const u=W/480;   // (anh 26/11: sân TRƠN, ít chi tiết — chỉ giữ sọc cắt cỏ rất nhạt cho sân cỏ)
  if(ARENA_THEME==='hell') _hellFloorStatic(g);
}
// trang trí động quanh sân (mỗi khung) — toạ độ WORLD
function _atFloorAnim(){ if(ARENA_THEME==='hell'){ _hellFloorAnim(); return; } if(!_isXmas()) return; const u=W/480, y=H+14*u;   // 🎄 dây đèn Noel nhấp nháy dọc gờ trước của sân
  ctx.save(); const C=['#ff4d4d','#3ddc84','#ffd54f','#4fc3f7'];
  const _gap=x=>_gcEdgeGaps.some(G=>G.side==='b' && x>G.v0-4*u && x<G.v1+4*u);   // 🕳️ (anh 12/12) viền dưới bị vết nứt xuyên qua → dây đèn ĐỨT, mất bóng ở đúng khoảng đó
  ctx.strokeStyle='rgba(20,40,30,0.8)'; ctx.lineWidth=1*u; ctx.beginPath(); let _pen=false; for(let i=0;i<=24;i++){ const x=-13*u+(W+26*u)*i/24, yy=y+(i%2?3*u:0); if(_gap(x)){ _pen=false; continue; } if(_pen) ctx.lineTo(x,yy); else { ctx.moveTo(x,yy); _pen=true; } } ctx.stroke();
  for(let i=0;i<24;i++){ const x=-13*u+(W+26*u)*(i+0.5)/24, on=((Math.floor(tick/20)+i)%3)!==0, c=C[i%4]; if(_gap(x)) continue; ctx.globalAlpha=on?1:0.35; ctx.fillStyle=c; ctx.beginPath(); ctx.arc(x,y+2*u,2.4*u,0,Math.PI*2); ctx.fill();
    if(on){ ctx.globalAlpha=0.35; ctx.beginPath(); ctx.arc(x,y+2*u,6*u,0,Math.PI*2); ctx.fill(); } }
  ctx.restore(); }
function _skyBuild(vw,vh){
  const c=document.createElement('canvas'); c.width=Math.ceil(vw*_ARENA_SS); c.height=Math.ceil(vh*_ARENA_SS); const g=c.getContext('2d'); g.scale(_ARENA_SS,_ARENA_SS);
  const AT=_AT(); let gr=g.createLinearGradient(0,0,0,vh); gr.addColorStop(0,AT.sky[0]); gr.addColorStop(0.5,AT.sky[1]); gr.addColorStop(1,AT.sky[2]); g.fillStyle=gr; g.fillRect(0,0,vw,vh);
  const NEB=AT.neb;
  NEB.forEach(([col,a],i)=>{ const x=vw*_skH(i*3+1), y=vh*_skH(i*3+2), r=Math.max(vw,vh)*(0.35+0.3*_skH(i*3+3)); const ng=g.createRadialGradient(x,y,0,x,y,r); ng.addColorStop(0,`rgba(${col},${a})`); ng.addColorStop(1,`rgba(${col},0)`); g.fillStyle=ng; g.fillRect(0,0,vw,vh); });
  if(AT.stars) for(let i=0;i<260;i++){ const x=vw*_skH(i+40), y=vh*_skH(i+540), r=0.4+0.9*_skH(i+1040); g.fillStyle=`rgba(${225+30*_skH(i+7)|0},${220+35*_skH(i+8)|0},255,${0.18+0.45*_skH(i+1540)})`; g.beginPath(); g.arc(x,y,r,0,Math.PI*2); g.fill(); }   // sao nhỏ đứng yên
  _atSkyExtra(g,vw,vh);
  return {c,vw,vh,ss:_ARENA_SS,th:ARENA_THEME};
}

// 🌫️ BÓNG TỐI SỐNG của Scared Hamster (anh dặn 30/10: không đen kịt — khói dày đặc, chỗ đậm chỗ mờ, chỗ hở thấy nền + sao trời)
//    2 lớp khói (nhiễu fractal lặp liền mạch, tạo 1 lần) trôi chậm 2 hướng khác nhau + phập phồng → mật độ đổi liên tục; lớp khói tím xám nhạt cho có khối
let _hmSmokeTex=null;
function _hmSmokeBuild(){ const N=256, out=[]; const vn=(x,y,P)=>{ const xi=Math.floor(x), yi=Math.floor(y), fx=x-xi, fy=y-yi, h=(a,b)=>_skH(((a%P)+P)%P*57+((b%P)+P)%P*131+P*7), s=t=>t*t*(3-2*t);
    const a=h(xi,yi), b=h(xi+1,yi), c=h(xi,yi+1), d=h(xi+1,yi+1); return a+(b-a)*s(fx)+(c-a)*s(fy)+(a-b-c+d)*s(fx)*s(fy); };
  for(const [col,lo,hi,seed] of [['5,3,12',0.2,0.56,0],['7,4,16',0.24,0.6,3],['70,58,100',0.42,0.78,7]]){ const c=document.createElement('canvas'); c.width=N; c.height=N; const g=c.getContext('2d'), im=g.createImageData(N,N);
    for(let y=0;y<N;y++) for(let x=0;x<N;x++){ let v=0, amp=0.5, f=4, tot=0; for(let o=0;o<5;o++){ v+=amp*vn((x/N)*f+seed*5.3,(y/N)*f+seed*2.1,f); tot+=amp; amp*=0.5; f*=2; } v/=tot;
      const a=Math.max(0,Math.min(1,(v-lo)/(hi-lo))), k=(y*N+x)*4, cc=col.split(','); im.data[k]=+cc[0]; im.data[k+1]=+cc[1]; im.data[k+2]=+cc[2]; im.data[k+3]=Math.round(255*a*a*(3-2*a)); }
    g.putImageData(im,0,0); out.push(c); }
  return out; }
function _hmSmokeDraw(vw,vh){   // toạ độ MÀN HÌNH, vẽ đè lên bầu trời
  if(!_hmSmokeTex) _hmSmokeTex=_hmSmokeBuild(); const t=tick/60, S=Math.max(vw,vh)/256;
  const L=[[0,2.2,0.0125,0.0045,1],[1,1.5,-0.009,0.007,0.92],[2,1.7,0.006,-0.004,0.5]];   // [lớp, cỡ, trôi x, trôi y, đậm]
  ctx.save(); ctx.fillStyle='rgba(4,3,10,0.38)'; ctx.fillRect(0,0,vw,vh);   /* nền tối nhẹ chung */
  for(const [i,sc,dx,dy,a] of L){ const pat=ctx.createPattern(_hmSmokeTex[i],'repeat'), k=S*sc, br=0.88+0.12*Math.sin(t*0.6+i*2.1);
    pat.setTransform(new DOMMatrix().translateSelf(t*dx*256*k+i*97,t*dy*256*k+i*53).scaleSelf(k,k)); ctx.globalAlpha=a*br; ctx.fillStyle=pat; ctx.fillRect(0,0,vw,vh); }
  ctx.restore(); }
// 🧼 (anh 02/12 "sàn đấu + meme nổi bật hơn, không chìm vào ngoại cảnh") ngoại cảnh LÙI RA SAU: phủ tối + tối dần ra mép (toạ độ MÀN HÌNH, sau _skyDraw, trước sàn)
//    → sàn + meme là vùng sáng / rõ nhất khung. Không đụng các thế giới đặc biệt (Friend Raid, Undertale, bóng tối hamster, Huyết Nguyệt).
const SKY_LEAN_DIM=0.45, SKY_LEAN_VIG=0.5;
let _skyDimCache=null;
function _skyLeanDim(vw,vh){
  if(_rfOn() || _sxUt() || _voidOn() || ARENA_THEME==='hell') return;
  if(!_skyDimCache || _skyDimCache.vw!==vw || _skyDimCache.vh!==vh || _skyDimCache.ss!==_ARENA_SS){   // bake 1 lần (không tạo gradient mỗi khung)
    const c=document.createElement('canvas'), w=Math.ceil(vw*_ARENA_SS*0.25), h=Math.ceil(vh*_ARENA_SS*0.25); c.width=w; c.height=h; const g=c.getContext('2d');
    g.fillStyle=`rgba(4,6,14,${SKY_LEAN_DIM})`; g.fillRect(0,0,w,h);
    const R=Math.hypot(w,h)/2, gr=g.createRadialGradient(w/2,h*0.46,R*0.32,w/2,h*0.46,R); gr.addColorStop(0,'rgba(4,6,14,0)'); gr.addColorStop(1,`rgba(4,6,14,${SKY_LEAN_VIG})`); g.fillStyle=gr; g.fillRect(0,0,w,h);
    _skyDimCache={c,vw,vh,ss:_ARENA_SS}; }
  ctx.drawImage(_skyDimCache.c,0,0,vw,vh);
}
function _skyDraw(vw,vh){   // vẽ trong toạ độ MÀN HÌNH (đã setTransform(_ARENA_SS))
  if(_rfOn()){ _rfSky(vw,vh); return; }   // 👁️ Friend Raid: trời trăng máu + thung lũng khói lửa
  if(_sxUt()){ ctx.fillStyle='#000'; ctx.fillRect(0,0,vw,vh); return; }   // 💀 Undertale
  if(_voidOn()){ _voidSky(vw,vh); return; }   // 🌑 Friend Eldritch / Scared Hamster: đen tuyền + sao
  if(!_skyCache || _skyCache.vw!==vw || _skyCache.vh!==vh || _skyCache.ss!==_ARENA_SS || _skyCache.th!==ARENA_THEME) _skyCache=_skyBuild(vw,vh);
  ctx.drawImage(_skyCache.c,0,0,vw,vh);
  _atSkyAnim(vw,vh); const AT=_AT();
  ctx.save(); ctx.globalCompositeOperation='lighter';
  if(AT.twinkle) for(let i=0;i<90;i++){ const x=vw*_skH(i+2040), y=vh*_skH(i+2540), sp=0.025+0.05*_skH(i+3040), ph=_skH(i+3540)*6.28, tw=0.5+0.5*Math.sin(tick*sp+ph), a=0.15+0.85*tw*tw, r=0.9+1.3*_skH(i+4040);   // ✨ sao lấp lánh
    ctx.fillStyle=`rgba(235,230,255,${a})`; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
    if(r>1.7 && a>0.6){ ctx.strokeStyle=`rgba(220,215,255,${(a-0.6)*1.4})`; ctx.lineWidth=0.8; ctx.beginPath(); ctx.moveTo(x-r*4,y); ctx.lineTo(x+r*4,y); ctx.moveTo(x,y-r*4); ctx.lineTo(x,y+r*4); ctx.stroke(); } }   // sao to: chớp chữ thập
  const P=330, cy=Math.floor(tick/P), st=cy*P+Math.floor(_skH(cy+9000)*170), D=38;   // 🌠 sao băng: mỗi ~5.5s có 65% khả năng 1 vệt
  if(AT.meteor && _skH(cy+9100)<0.65 && tick>=st && tick<st+D){ const u=(tick-st)/D, a0=Math.PI*(0.72+0.1*_skH(cy+9200)), dx=Math.cos(a0), dy=Math.sin(a0), L=Math.hypot(vw,vh)*0.55;
    const x0=vw*(0.35+0.65*_skH(cy+9300)), y0=vh*(0.02+0.35*_skH(cy+9400)), hx=x0+dx*L*u, hy=y0+dy*L*u, tl=Math.min(L*u,vw*0.22), fade=u<0.8?1:(1-u)/0.2;
    const tg=ctx.createLinearGradient(hx,hy,hx-dx*tl,hy-dy*tl); tg.addColorStop(0,`rgba(255,255,255,${0.95*fade})`); tg.addColorStop(0.3,`rgba(200,185,255,${0.5*fade})`); tg.addColorStop(1,'rgba(160,140,255,0)');
    ctx.strokeStyle=tg; ctx.lineCap='round'; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(hx,hy); ctx.lineTo(hx-dx*tl,hy-dy*tl); ctx.stroke();
    const hg=ctx.createRadialGradient(hx,hy,0,hx,hy,9); hg.addColorStop(0,`rgba(255,255,255,${0.9*fade})`); hg.addColorStop(1,'rgba(200,180,255,0)'); ctx.fillStyle=hg; ctx.beginPath(); ctx.arc(hx,hy,9,0,Math.PI*2); ctx.fill(); }
  ctx.restore();
}
// mặt sân (toạ độ world 0..W × 0..H) — dùng chung cho mọi chế độ
function _paintFloorTop(g){ const u=W/480;
  if(fanCtx){ _paintSnowFloor(g); return; }   // 🎄 Commenter Battle: sàn tuyết
  g.save(); g.beginPath(); if(g.roundRect) g.roundRect(0,0,W,H,FLOOR_R*u); else g.rect(0,0,W,H); g.clip();   // bo góc sân
  const AT=_AT();
  if(AT.flat){ g.fillStyle=AT.flat; g.fillRect(0,0,W,H); _atFloorExtra(g); g.restore();   // 🧼 (anh 02/12 "sân sáng hơn tí, pastel, không chi tiết trong sân") 1 màu phẳng, không ô đá / dải sáng mép
    g.strokeStyle=AT.inner; g.lineWidth=1.2*u; g.beginPath(); if(g.roundRect) g.roundRect(6*u,6*u,W-12*u,H-12*u,Math.max(1,FLOOR_R-6)*u); else g.rect(6*u,6*u,W-12*u,H-12*u); g.stroke(); g.restore(); return; }
  let gr=g.createRadialGradient(W/2,H/2,Math.min(W,H)*0.12,W/2,H/2,Math.hypot(W,H)*0.58); gr.addColorStop(0,AT.floor[0]); gr.addColorStop(0.6,AT.floor[1]); gr.addColorStop(1,AT.floor[2]); g.fillStyle=gr; g.fillRect(0,0,W,H);
  const T=60*u, nx=Math.ceil(W/T), ny=Math.ceil(H/T);   // ô đá rất mờ
  for(let i=0;i<nx;i++) for(let j=0;j<ny;j++){ const k=_skH(i*31+j*17+500); g.fillStyle=k<0.5?`rgba(${AT.tileHi},${0.008*k})`:`rgba(${AT.tileLo},${0.022*(k-0.5)})`; g.fillRect(i*T,j*T,T,T); }
  // (anh 26/11) bỏ vạch kẻ lưới — sân trơn để meme + VFX nổi
  for(const [x0,y0,x1,y1,w] of [[0,0,0,1,W],[0,H,0,-1,W],[0,0,1,0,H],[W,0,-1,0,H]]){ const L=70*u, lg=g.createLinearGradient(x0,y0,x0+x1*L,y0+y1*L); lg.addColorStop(0,AT.edge[0]); lg.addColorStop(0.4,AT.edge[1]); lg.addColorStop(1,AT.edge[2]);   // mép sân sáng (màu theo sân)
    g.fillStyle=lg; if(x1===0) g.fillRect(0,Math.min(y0,y0+y1*L),W,L); else g.fillRect(Math.min(x0,x0+x1*L),0,L,H); }
  _atFloorExtra(g);
  g.restore();
  g.strokeStyle=AT.inner; g.lineWidth=1.2*u; g.beginPath(); if(g.roundRect) g.roundRect(6*u,6*u,W-12*u,H-12*u,Math.max(1,FLOOR_R-6)*u); else g.rect(6*u,6*u,W-12*u,H-12*u); g.stroke();   // đường viền sáng mảnh bên trong
  g.restore();
}
// ❄️ SÀN TUYẾT (Commenter Battle, anh 25/11): trắng tuyết nhưng KHÔNG trắng tinh — tông xanh xám lạnh nhạt + bóng xanh
//    dồn về mép, để meme trắng (Yuki, Huh Cat…) và VFX sáng vẫn nổi. Vân tuyết + hạt lấp lánh băm theo vị trí (không Math.random).
function _paintSnowFloor(g){ const u=W/480;
  g.save(); g.beginPath(); if(g.roundRect) g.roundRect(0,0,W,H,FLOOR_R*u); else g.rect(0,0,W,H); g.clip();
  let gr=g.createRadialGradient(W/2,H*0.45,Math.min(W,H)*0.1,W/2,H/2,Math.hypot(W,H)*0.6); gr.addColorStop(0,'#e3ebf3'); gr.addColorStop(0.65,'#d5e0eb'); gr.addColorStop(1,'#b6c7da'); g.fillStyle=gr; g.fillRect(0,0,W,H);
  for(let i=0;i<46;i++){ const x=W*_skH(i*7+3), y=H*_skH(i*7+5), r=(40+90*_skH(i*7+6))*u, lt=_skH(i*7+8)<0.55;   // ụ / trũng tuyết mờ
    const rg=g.createRadialGradient(x,y,0,x,y,r); rg.addColorStop(0,lt?'rgba(255,255,255,0.22)':'rgba(120,145,180,0.10)'); rg.addColorStop(1,lt?'rgba(255,255,255,0)':'rgba(120,145,180,0)');
    g.fillStyle=rg; g.save(); g.translate(x,y); g.scale(1.6,0.7); g.translate(-x,-y); g.beginPath(); g.arc(x,y,r,0,Math.PI*2); g.fill(); g.restore(); }
  for(let i=0;i<900;i++){ const x=W*_skH(i+7000), y=H*_skH(i+8000), k=_skH(i+9000);   // hạt tuyết lấp lánh
    g.fillStyle=k<0.7?'rgba(255,255,255,'+(0.35+0.5*k).toFixed(3)+')':'rgba(150,175,210,0.25)'; g.fillRect(x,y,(k<0.08?1.6:0.9)*u,(k<0.08?1.6:0.9)*u); }
  for(const [x0,y0,x1,y1] of [[0,0,0,1],[0,H,0,-1],[0,0,1,0],[W,0,-1,0]]){ const L=60*u, lg=g.createLinearGradient(x0,y0,x0+x1*L,y0+y1*L);   // bóng xanh sát mép (tuyết dồn vào tường)
    lg.addColorStop(0,'rgba(90,120,165,0.28)'); lg.addColorStop(1,'rgba(90,120,165,0)'); g.fillStyle=lg; if(x1===0) g.fillRect(0,Math.min(y0,y0+y1*L),W,L); else g.fillRect(Math.min(x0,x0+x1*L),0,L,H); }
  g.restore();
}
const FLOOR_LEAN=true;   // 🧼 (anh 02/12) sân gọn: bỏ đảo đá dưới sân + pha lê / sỏi lơ lửng (false = sân đảo đá cũ)
function _floorBuild(){ const u=W/480, ML=60*u, MT=30*u, MB=210*u;
  const c=document.createElement('canvas'); c.width=Math.ceil((W+ML*2)*_ARENA_SS); c.height=Math.ceil((H+MT+MB)*_ARENA_SS); const g=c.getContext('2d'); g.scale(_ARENA_SS,_ARENA_SS); g.translate(ML,MT);
  const rim=13*u, D=30*u, y0=H+rim, yT=y0+D, L=-rim, R=W+rim, mix=(a,b,k)=>{ const pa=[1,3,5].map(i=>parseInt(a.slice(i,i+2),16)), pb=[1,3,5].map(i=>parseInt(b.slice(i,i+2),16)); return `rgb(${pa.map((v,i)=>Math.round(v+(pb[i]-v)*Math.max(0,Math.min(1,k)))).join(',')})`; };
  // 🧼 (anh 02/12 "bỏ phần đá dưới sân, không cần đâu" — muốn mọi thứ LEAN) sân CHỈ còn mặt sàn + gờ viền + 1 bóng đổ mềm, không còn đảo đá / pha lê / khối xây
  const AT=_AT(); let gr;
  if(FLOOR_LEAN){ g.save(); g.translate(W/2,y0+10*u); g.scale(1,0.18); gr=g.createRadialGradient(0,0,0,0,0,W*0.62); gr.addColorStop(0,'rgba(0,0,0,0.45)'); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr; g.beginPath(); g.arc(0,0,W*0.62,0,Math.PI*2); g.fill(); g.restore();
    g.fillStyle=AT.ledge; g.beginPath(); if(g.roundRect) g.roundRect(-rim,-rim,W+rim*2,H+rim*2,(FLOOR_R+13)*u); else g.rect(-rim,-rim,W+rim*2,H+rim*2); g.fill();
    _paintFloorTop(g); return {c,ML,MT,MB,th:ARENA_THEME}; }
  // 🌫️ sương + quầng tím dưới đảo g.save(); g.translate(W/2,yT+60*u); g.scale(1,0.4); gr=g.createRadialGradient(0,0,4,0,0,W*0.55); gr.addColorStop(0,AT.glow[0]); gr.addColorStop(0.5,AT.glow[1]); gr.addColorStop(1,AT.glow[2]); g.fillStyle=gr; g.beginPath(); g.arc(0,0,W*0.55,0,Math.PI*2); g.fill(); g.restore();   // quầng elip — mờ hết TRƯỚC mép vùng vẽ (không lộ cạnh vuông)
  // 🪨 KHỐI ĐÁ ĐẢO BAY kiểu low-poly: 3 hàng điểm (mép trên · tầng giữa · đáy) → mặt cắt tam giác, đèn từ trên-trái: mặt trái sáng, phải + càng sâu càng tối
  const N=16, TOP=[], MID=[], BOT=[];
  for(let i=0;i<=N;i++){ const t=i/N, jx=(i>0&&i<N)?(_skH(i+700)-0.5)*14*u:0, x=L+(R-L)*t+jx, sh=Math.pow(Math.sin(Math.PI*t),1.5), d=(12+100*sh+18*Math.sin(t*9.4)*sh)*u*(0.85+0.3*_skH(i+710));
    TOP.push([x,yT]); MID.push([x+(W/2-x)*0.05,yT+d*0.42+(_skH(i+720)-0.5)*6*u]); BOT.push([x+(W/2-x)*0.12,yT+d]); }
  const tri=(a,b,c,t,row)=>{ const b0=0.62+0.42*(0.5-t)-row*0.2+(_skH(Math.round(a[0]*3+a[1]+row*99))-0.5)*0.16; const col=mix(AT.rockD,AT.rockL,b0); g.fillStyle=col; g.strokeStyle=col; g.lineWidth=0.7*u; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.closePath(); g.fill(); g.stroke(); };
  for(let i=0;i<N;i++){ const t=(i+0.5)/N; tri(TOP[i],TOP[i+1],MID[i+1],t,0); tri(TOP[i],MID[i+1],MID[i],t+0.03,0.5); tri(MID[i],MID[i+1],BOT[i+1],t,1.2); tri(MID[i],BOT[i+1],BOT[i],t+0.03,1.8); }
  g.save(); g.shadowColor=AT.rimLight[0]; g.shadowBlur=8*u; g.strokeStyle=AT.rimLight[1]; g.lineWidth=1.4*u; g.beginPath(); g.moveTo(...TOP[0]); BOT.forEach(p=>g.lineTo(...p)); g.lineTo(...TOP[N]); g.stroke(); g.restore();   // viền sáng ánh trời dọc bóng đá
  for(const [k,s0] of [[3,1],[7,0.8],[10,1.1],[13,0.75]]){ const p=MID[k], q=BOT[k], x=(p[0]+q[0])/2, y=(p[1]+q[1])/2, h=(16+10*_skH(k+830))*u*s0;   // 💎 pha lê gắn vào đá, chĩa xuống chéo
    for(const [dx,ang,sc] of [[0,0.25,1],[-5*u,-0.35,0.7],[5*u,0.6,0.6]]){ g.save(); g.translate(x+dx,y); g.rotate(ang); const hh=h*sc, w=hh*0.28;
      g.shadowColor=AT.crysGlow; g.shadowBlur=10*u; const cg=g.createLinearGradient(-w,0,w,hh); cg.addColorStop(0,AT.crys[0]); cg.addColorStop(0.5,AT.crys[1]); cg.addColorStop(1,AT.crys[2]); g.fillStyle=cg;
      g.beginPath(); g.moveTo(-w,0); g.lineTo(w,0); g.lineTo(w*0.8,hh*0.7); g.lineTo(0,hh); g.lineTo(-w*0.8,hh*0.7); g.closePath(); g.fill(); g.shadowBlur=0; g.strokeStyle='rgba(255,255,255,0.5)'; g.lineWidth=0.8*u; g.beginPath(); g.moveTo(0,0); g.lineTo(0,hh); g.stroke(); g.restore(); } }
  // 🧱 MẶT TRƯỚC tấm sân: khối đá xây, mỗi khối sáng tối khác nhau, gờ trên vát sáng, chân tối (bóng đổ)
  let x=L, bi=0; while(x<R){ const bw=Math.min(R-x,(36+18*_skH(bi+900))*u), k=_skH(bi+910); for(const [yy,hh] of [[y0,D*0.55],[y0+D*0.55,D*0.45]]){ const off=yy>y0?bw*0.45:0;
      gr=g.createLinearGradient(0,yy,0,yy+hh); gr.addColorStop(0,mix(AT.block[0],AT.block[1],k)); gr.addColorStop(1,mix(AT.block[2],AT.block[3],k)); g.fillStyle=gr; g.fillRect(Math.max(L,x-off),yy,bw,hh);
      g.strokeStyle='rgba(14,10,30,0.7)'; g.lineWidth=1*u; g.strokeRect(Math.max(L,x-off),yy,bw,hh); } x+=bw; bi++; }
  gr=g.createLinearGradient(0,yT-8*u,0,yT); gr.addColorStop(0,'rgba(10,6,24,0)'); gr.addColorStop(1,'rgba(10,6,24,0.55)'); g.fillStyle=gr; g.fillRect(L,yT-8*u,R-L,8*u);   // tối dần về chân
  g.fillStyle=AT.ledgeHi; g.fillRect(L,y0,R-L,1.4*u); g.fillStyle='rgba(10,6,24,0.45)'; g.fillRect(L,y0+1.4*u,R-L,2.5*u);   // gờ trên vát sáng + bóng ngay dưới gờ
  for(const sd of [-1,1]){ const xe=sd<0?L:R; gr=g.createLinearGradient(xe,0,xe+sd*9*u,0); gr.addColorStop(0,AT.side[0]); gr.addColorStop(1,AT.side[1]); g.fillStyle=gr;   // 2 mặt bên (phối cảnh nhìn chéo từ trên)
    g.beginPath(); g.moveTo(xe,-rim+4*u); g.lineTo(xe+sd*9*u,-rim+14*u); g.lineTo(xe+sd*9*u,yT-3*u); g.lineTo(xe,yT); g.closePath(); g.fill(); }
  g.fillStyle=AT.ledge; g.beginPath(); if(g.roundRect) g.roundRect(-rim,-rim,W+rim*2,H+rim*2,(FLOOR_R+13)*u); else g.rect(-rim,-rim,W+rim*2,H+rim*2); g.fill();   // gờ đá viền quanh mặt sân
  _paintFloorTop(g);
  return {c,ML,MT,MB,th:ARENA_THEME};
}
// 🕳️ (anh 12/12, LUẬT) SÀN LÀ 1 LỚP NẰM TRÊN CANVAS NỀN: chỗ sàn MẤT thì KHÔNG VẼ SÀN ở đó → canvas nền thật bên dưới tự lộ ra.
//    KHÔNG tô nền giả (màu đen / _skyRepaint / ảnh chụp nền) vào lỗ. Module nào làm thủng sàn → đăng ký hàm vào _floorHoleFns:
//    fn() thêm các subpath lỗ (toạ độ WORLD) vào path đang mở, trả true nếu có lỗ. Sàn + viền (+ dây đèn) vẽ trong clip 'evenodd' chừa các lỗ.
const _floorHoleFns=[()=>typeof _wzFloorHoles==='function' && _wzFloorHoles(), ()=>typeof _jyFloorHoles==='function' && _jyFloorHoles()];   // + ⚔️ khe sàn bị Joninn xẻ đôi (js/joninn.js)   // 🧙 vực YOU SHALL NOT PASS (js/wizardcat.js nạp trước game.js nên khai ở đây)
function _floorHoleClip(){ const _cd=_cdvFloorClip();   // 🍳 nấm nổ: chỉ còn mảng sàn 60%
  if(!_floorHoleFns.length) return _cd; ctx.beginPath(); ctx.rect(-W*4,-H*4,W*9,H*9); let any=false; for(const fn of _floorHoleFns){ try{ if(fn()) any=true; }catch(e){} } if(any) ctx.clip('evenodd'); return any||_cd; }
function _floorDraw(){ _cdvFloorUnder(); ctx.save(); _floorHoleClip(); try{ _floorDraw0(); } finally { ctx.restore(); } }
function _floorDraw0(){   // toạ độ WORLD (sau camera)
  if(bxIsle){ _bxIsleDraw(); return; }   // 🏝️ sau DEATH PUNCH: chỉ còn mảnh sân lơ lửng
  if(_sxFloorUT()) return;   // 💀 thế giới Undertale: đen tuyền + khung trắng
  if(_rfOn()){ _rfFloor(); return; }   // 👁️ Friend Raid: tảng đá xám tròn lơ lửng
  if(!_floorCache || _floorCache.th!==ARENA_THEME) _floorCache=_floorBuild(); const F=_floorCache, AT=_AT();
  ctx.drawImage(F.c,-F.ML,-F.MT,W+F.ML*2,H+F.MT+F.MB);
  _atFloorAnim();
  if(FLOOR_LEAN) return;   // 🧼 (anh 02/12) không còn sỏi / pha lê lơ lửng quanh sân
  { const u=W/480, yT=H+43*u; ctx.save();   // 🪨 vài hòn đá nhỏ lơ lửng dưới đảo (nhún nhẹ, low-poly như khối đảo)
    for(const [fx,dy,r,ph] of [[0.22,128,9,0],[0.6,150,12,2.1],[0.84,112,7,4.2]]){ const x=W*fx, y=yT+dy*u+Math.sin(tick*0.03+ph)*5*u, R=r*u;
      const P=[[-R,-R*0.3],[-R*0.3,-R*0.75],[R*0.6,-R*0.6],[R,-R*0.1],[R*0.4,R*0.9],[-R*0.5,R*0.6]];
      ctx.fillStyle=AT.peb[0]; ctx.beginPath(); P.forEach((p,k)=>k?ctx.lineTo(x+p[0],y+p[1]):ctx.moveTo(x+p[0],y+p[1])); ctx.closePath(); ctx.fill();
      ctx.fillStyle=AT.peb[1]; ctx.beginPath(); ctx.moveTo(x+P[3][0],y+P[3][1]); ctx.lineTo(x+P[4][0],y+P[4][1]); ctx.lineTo(x+P[5][0],y+P[5][1]); ctx.lineTo(x,y); ctx.closePath(); ctx.fill();
      ctx.strokeStyle=AT.peb[2]; ctx.lineWidth=1*u; ctx.beginPath(); P.forEach((p,k)=>k?ctx.lineTo(x+p[0],y+p[1]):ctx.moveTo(x+p[0],y+p[1])); ctx.closePath(); ctx.stroke(); }
    ctx.restore(); }
  const u=W/480; ctx.save();   // 💎 pha lê lơ lửng 4 góc (nhún nhẹ)
  [[-34,-30],[W/u+34,-30],[-34,H/u+30],[W/u+34,H/u+30]].forEach(([px,py],i)=>{ const x=px*u, y=py*u+Math.sin(tick*0.035+i*1.7)*4*u, h=(i<2?26:20)*u, w=h*0.42;
    const gl=ctx.createRadialGradient(x,y,0,x,y,h*1.6); gl.addColorStop(0,`rgba(${AT.crysHalo},0.35)`); gl.addColorStop(1,`rgba(${AT.crysHalo},0)`); ctx.fillStyle=gl; ctx.beginPath(); ctx.arc(x,y,h*1.6,0,Math.PI*2); ctx.fill();
    const cg=ctx.createLinearGradient(x-w,y-h,x+w,y+h); cg.addColorStop(0,AT.crys[0]); cg.addColorStop(0.45,AT.crys[1]); cg.addColorStop(1,AT.crys[2]); ctx.fillStyle=cg;
    ctx.beginPath(); ctx.moveTo(x,y-h); ctx.lineTo(x+w,y-h*0.25); ctx.lineTo(x+w*0.6,y+h*0.6); ctx.lineTo(x,y+h); ctx.lineTo(x-w*0.6,y+h*0.6); ctx.lineTo(x-w,y-h*0.25); ctx.closePath(); ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,0.55)'; ctx.lineWidth=1*u; ctx.beginPath(); ctx.moveTo(x,y-h); ctx.lineTo(x,y+h); ctx.stroke(); });
  ctx.restore();
}

// ===================== 🪨💥 SÀN VỠ RƠI XUỐNG VŨ TRỤ =====================
// _floorShatter(x,y,R,o): mặt sân quanh (x,y) NỨT thành mảnh Voronoi (d3-delaunay — mảnh nhỏ dày ở tâm, to dần ra ngoài như đá/kính vỡ thật)
//   → từng mảnh bong ra (tâm trước, mép sau), RƠI XUỐNG vũ trụ: lực hút theo chiều sâu, xoay, nhỏ dần theo phối cảnh, tối dần
//   → lỗ lộ BẦU TRỜI bên dưới + thành đá dày ở mép xa → sau o.hold tick thì sàn liền lại (sáng viền tím). Chỉ là HÌNH, không đổi luật chơi.
//   o: {n: số mảnh (22), hold: giữ lỗ (210 tick), crack: tick nứt trước khi rơi (9), ripple: sóng bóp méo mặt sàn (true)}
// ⚠️ không dùng Math.random (băm theo toạ độ + tick) → không xáo chuỗi random có seed của trận
let flBreaks=[];
function _flClip(P,x0,y0,x1,y1){ const cut=(P,inside,inter)=>{ const o=[]; for(let i=0;i<P.length;i++){ const a=P[i], b=P[(i+1)%P.length], ia=inside(a), ib=inside(b); if(ia) o.push(a); if(ia!==ib) o.push(inter(a,b)); } return o; };
  const L=(k,v)=>(a,b)=>{ const t=(v-a[k])/(b[k]-a[k]); return k===0?[v,a[1]+(b[1]-a[1])*t]:[a[0]+(b[0]-a[0])*t,v]; };
  P=cut(P,p=>p[0]>=x0,L(0,x0)); if(P.length) P=cut(P,p=>p[0]<=x1,L(0,x1)); if(P.length) P=cut(P,p=>p[1]>=y0,L(1,y0)); if(P.length) P=cut(P,p=>p[1]<=y1,L(1,y1)); return P; }
function _floorShatter(x,y,R,o){ o=o||{}; if(!(window.d3 && d3.Delaunay)) return;
  const u=W/480, sb=Math.floor(x*13.7+y*7.3)+tick*31, h=k=>_skH(sb+k*1.618), N=o.n||22, pts=[[x,y]];
  const KP=o.keep, kept=new Set();
  for(let i=0;i<N;i++){ const a=h(i)*Math.PI*2, r=R*1.15*Math.pow(h(i+100),0.7), px=x+Math.cos(a)*r, py=y+Math.sin(a)*r; if(KP && Math.hypot(px-KP.x,py-KP.y)<KP.r*1.7) continue; pts.push([px,py]); }
  if(KP){ if(Math.hypot(x-KP.x,y-KP.y)<KP.r*1.7) pts[0]=[KP.x+KP.r*3,KP.y];   // 🏝️ giữ ĐẢO: điểm trong vòng keep (giữ lại) + vòng ngoài (vỡ) → mép đảo răng cưa
    kept.add(pts.length); pts.push([KP.x,KP.y]); for(let i=0;i<6;i++){ const a=i/6*Math.PI*2+h(i+600); kept.add(pts.length); pts.push([KP.x+Math.cos(a)*KP.r*0.55,KP.y+Math.sin(a)*KP.r*0.4]); }
    for(let i=0;i<11;i++){ const a=i/11*Math.PI*2+h(i+700)*0.4; pts.push([KP.x+Math.cos(a)*KP.r*(1.3+0.25*h(i+710)),KP.y+Math.sin(a)*KP.r*(1.0+0.2*h(i+720))]); } }
  const NC=pts.length-1;
  for(let i=0;i<14;i++){ const a=i/14*Math.PI*2+h(i+200); pts.push([x+Math.cos(a)*R*1.7,y+Math.sin(a)*R*1.7]); }   // vành ngoài chặn mảnh
  const vor=d3.Delaunay.from(pts).voronoi([x-R*2.2,y-R*2.2,x+R*2.2,y+R*2.2]), shards=[];
  if(!_floorCache) _floorCache=_floorBuild(); const F=_floorCache, S=_ARENA_SS;
  for(let i=0;i<=NC;i++){ if(kept.has(i)) continue; const poly=vor.cellPolygon(i); if(!poly) continue; const P=_flClip(poly.slice(0,-1),0,0,W,H); if(P.length<3) continue;
    const cx=P.reduce((s,p)=>s+p[0],0)/P.length, cy=P.reduce((s,p)=>s+p[1],0)/P.length, d=Math.hypot(cx-x,cy-y); if(d>R) continue;
    const xs=P.map(p=>p[0]), ys=P.map(p=>p[1]), bx=Math.min(...xs), by=Math.min(...ys), bw=Math.max(...xs)-bx, bh=Math.max(...ys)-by; if(bw<2||bh<2) continue;
    const c=document.createElement('canvas'); c.width=Math.ceil(bw*S)+2; c.height=Math.ceil(bh*S)+2; const g=c.getContext('2d'); g.scale(S,S); g.translate(-bx,-by);
    g.beginPath(); P.forEach((p,k)=>k?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])); g.closePath(); g.clip(); g.drawImage(F.c,-F.ML,-F.MT,W+F.ML*2,H+F.MT+F.MB);   // mảnh cắt từ CHÍNH mặt sân
    g.strokeStyle='rgba(215,200,255,0.55)'; g.lineWidth=1.2*u; g.stroke();
    shards.push({P,cx,cy,bx,by,bw,bh,c,dl:Math.round(d/R*16+h(i+300)*5),z:0,vz:0.004+0.006*h(i+400),vr:(h(i+500)-0.5)*0.12,r:0,dx:(cx-x)*0.004,dy:(cy-y)*0.004}); }
  flBreaks.push({x,y,R,t:0,shards,crack:o.crack??9,hold:o.hold??210,heal:28,ripple:o.ripple!==false,giu:!!o.giu}); }
function _flPath(P){ ctx.beginPath(); P.forEach((p,k)=>k?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.closePath(); }
// 🌌 tô BẦU TRỜI vào 1 vùng (đường do pathFn dựng, toạ độ đang dùng) — lỗ xuyên sàn / tường nhìn thấy vũ trụ bên dưới
function _skyRepaint(pathFn){ ctx.save(); pathFn(); ctx.clip(); ctx.setTransform(_ARENA_SS,0,0,_ARENA_SS,0,0); const vw=_viewW||W, vh=_viewH||H;
  if(_voidOn()||_sxUt()){ ctx.fillStyle=_sxUt()?'#000':'#030208'; ctx.fillRect(0,0,vw,vh); } else { if(!_skyCache || _skyCache.vw!==vw || _skyCache.vh!==vh || _skyCache.ss!==_ARENA_SS) _skyCache=_skyBuild(vw,vh); ctx.drawImage(_skyCache.c,0,0,vw,vh); } if(_hmDarkOn()) _hmSmokeDraw(vw,vh); ctx.restore(); }
// 🧽 vẽ lại NỀN SẠCH (trời + mặt sân) vào 1 vùng — thay cho kiểu cũ tô 1 màu phẳng PAPER_BG (sân giờ có hoạ tiết, tô phẳng sẽ lộ mảng)
function _skyFillClipped(){ ctx.save(); ctx.setTransform(_ARENA_SS,0,0,_ARENA_SS,0,0); const vw=_viewW||W, vh=_viewH||H;   // tô trời vào vùng đang clip
  if(_voidOn()||_sxUt()){ ctx.fillStyle=_sxUt()?'#000':'#030208'; ctx.fillRect(0,0,vw,vh); } else { if(!_skyCache || _skyCache.vw!==vw || _skyCache.vh!==vh || _skyCache.ss!==_ARENA_SS) _skyCache=_skyBuild(vw,vh); ctx.drawImage(_skyCache.c,0,0,vw,vh); } if(_hmDarkOn()) _hmSmokeDraw(vw,vh); ctx.restore(); }
function _bgRepaint(pathFn){ _skyRepaint(pathFn); ctx.save(); pathFn(); ctx.clip(); if(_sxUt()){ ctx.fillStyle='#000'; ctx.fillRect(-W,-H,W*3,H*3); ctx.restore(); return; } if(!_floorCache) _floorCache=_floorBuild(); const F=_floorCache; ctx.drawImage(F.c,-F.ML,-F.MT,W+F.ML*2,H+F.MT+F.MB); ctx.restore(); }

// 🕳️ tô chiều sâu cho LỖ (hợp nhất mọi mảnh đã bong): vực tối hơn · mép tối dần vào trong · thành đá dày ở mép XA · đường mép cắt sáng — chỉ theo VIỀN NGOÀI của cả lỗ
const _flCv=[null,null,null,null];
// sky=true: lòng lỗ giữ NGUYÊN bầu trời sao như nền quanh sàn (không tô tối vực, không tối mép)
function _flHoleShade(list,u,sky,bien){ let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; for(const s of list){ x0=Math.min(x0,s.bx); y0=Math.min(y0,s.by); x1=Math.max(x1,s.bx+s.bw); y1=Math.max(y1,s.by+s.bh); }
  if(bien){ x0=y0=-20*u; x1=W+20*u; y1=H+20*u; }   // bien = sân đã mất viền: mép ngoài là trời, không vẽ thành đá ở đó
  const pad=20*u; x0-=pad; y0-=pad; x1+=pad; y1+=pad; const k=_ARENA_SS*0.75, cw=Math.ceil((x1-x0)*k), ch=Math.ceil((y1-y0)*k); if(cw<4||ch<4) return;
  const C=_flCv.map((c,i)=>{ c=c||(_flCv[i]=document.createElement('canvas')); if(c.width!==cw||c.height!==ch){ c.width=cw; c.height=ch; } const g=c.getContext('2d'); g.setTransform(1,0,0,1,0,0); g.globalCompositeOperation='source-over'; g.filter='none'; g.clearRect(0,0,cw,ch); return c; });
  const [M,A,B,O]=C, gm=M.getContext('2d'); gm.setTransform(k,0,0,k,-x0*k,-y0*k); gm.fillStyle='#fff'; gm.beginPath(); for(const s of list){ s.P.forEach((p,j)=>j?gm.lineTo(p[0],p[1]):gm.moveTo(p[0],p[1])); gm.closePath(); } gm.fill(); if(bien){ const p=60*u, q=0.6*u; gm.fillRect(-p,-p,W+p*2,p+q); gm.fillRect(-p,H-q,W+p*2,p+q); gm.fillRect(-p,-p,p+q,H+p*2); gm.fillRect(W-q,-p,p+q,H+p*2); }
  const go=O.getContext('2d');
  const band=(e,dx,dy)=>{ const ga=A.getContext('2d'); ga.clearRect(0,0,cw,ch); ga.globalCompositeOperation='source-over'; ga.drawImage(M,0,0);   // = M trừ (M dịch) — dải dọc mép
    if(dx==null){ const gb=B.getContext('2d'); gb.clearRect(0,0,cw,ch); gb.globalCompositeOperation='source-over'; gb.drawImage(M,0,0); gb.globalCompositeOperation='destination-in'; for(const [sx,sy] of [[e,0],[-e,0],[0,e],[0,-e],[e*0.7,e*0.7],[-e*0.7,e*0.7],[e*0.7,-e*0.7],[-e*0.7,-e*0.7]]) gb.drawImage(M,sx*k,sy*k);   // co lại (erode)
      ga.globalCompositeOperation='destination-out'; ga.drawImage(B,0,0); }
    else { ga.globalCompositeOperation='destination-out'; ga.drawImage(M,dx*k,dy*k); }
    return ga; };
  let ga; if(!sky){ go.globalCompositeOperation='source-over'; go.drawImage(M,0,0); go.globalCompositeOperation='source-in'; go.fillStyle='rgba(6,4,18,0.45)'; go.fillRect(0,0,cw,ch); go.globalCompositeOperation='source-over';   // vực tối hơn trời ngoài sân
  ga=band(10*u); ga.globalCompositeOperation='source-in'; ga.fillStyle='rgba(0,0,0,0.5)'; ga.fillRect(0,0,cw,ch); go.filter=`blur(${(4*u*k).toFixed(1)}px)`; go.drawImage(A,0,0); go.filter='none'; }   // mép tối dần như miệng vực
  ga=band(null,0,15*u); ga.globalCompositeOperation='source-in'; const wg=ga.createLinearGradient(0,0,0,ch); wg.addColorStop(0,'#55489a'); wg.addColorStop(1,'#241e48'); ga.fillStyle=wg; ga.fillRect(0,0,cw,ch); go.drawImage(A,0,0);   // thành đá dày ở mép XA
  ga=band(null,0,4*u); ga.globalCompositeOperation='source-in'; ga.fillStyle='rgba(30,24,60,0.9)'; ga.fillRect(0,0,cw,ch); go.drawImage(A,0,0);   // chân thành đá tối
  ga=band(1.4*u); ga.globalCompositeOperation='source-in'; ga.fillStyle='rgba(215,200,255,0.6)'; ga.fillRect(0,0,cw,ch); go.drawImage(A,0,0);   // đường mép cắt sáng
  ctx.drawImage(O,x0,y0,x1-x0,y1-y0); return [O,x0,y0,x1-x0,y1-y0]; }
function _floorFxDraw(){ if(!flBreaks.length) return; const u=W/480;
  for(let i=flBreaks.length-1;i>=0;i--){ const B=flBreaks[i]; B.t++; if(B.t>B.crack+B.hold+B.heal+30){ flBreaks.splice(i,1); continue; } }
  // 1) lỗ: gộp mọi mảnh đã bong → 1 lần tô trời
  const open=[]; for(const B of flBreaks) for(const s of B.shards){ const tt=B.t-B.crack-s.dl; if(tt>=0 && B.t<B.crack+B.hold+B.heal) open.push([B,s]); }
  if(open.length && !bxIsle){ _skyRepaint(()=>{ ctx.beginPath(); for(const [,s] of open){ s.P.forEach((p,k)=>k?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.closePath(); } });
    _flHoleShade(open.map(o=>o[1]),u); }
  for(const B of flBreaks){ const T0=B.crack, T1=B.crack+B.hold, T2=T1+B.heal;
    if(B.giu && bxIsle){ const tt=B.t-T0, k=1-Math.max(0,Math.min(1,(tt-20)/12)); if(k>0){ const F=_floorCache||(_floorCache=_floorBuild()), bong=B.shards.filter(s=>tt-s.dl>=0); ctx.save(); ctx.globalAlpha=k; ctx.save(); ctx.beginPath(); ctx.rect(0,0,W,H); for(const s of bong){ s.P.forEach((p,j)=>j?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.closePath(); } ctx.clip('evenodd'); ctx.drawImage(F.c,-F.ML,-F.MT,W+F.ML*2,H+F.MT+F.MB); ctx.restore(); if(bong.length && tt<20){ ctx.beginPath(); ctx.rect(u,u,W-2*u,H-2*u); ctx.clip(); _flHoleShade(bong,u,true,true); } ctx.restore(); } }   // 🥊 SMASH: phần sàn CHƯA bong vẫn nằm nguyên chỗ (mảnh nào bong thì chỗ đó trống thật), cuối cùng tan về mảnh sân dưới chân Boxing Cat
    if(B.t<T0+6){ const k=Math.min(1,B.t/T0)*(B.t<T0?1:1-(B.t-T0)/6); ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.strokeStyle=`rgba(225,210,255,${0.9*k})`; ctx.lineWidth=1.6*u; ctx.shadowColor='rgba(170,130,255,0.9)'; ctx.shadowBlur=8*u;   // ⚡ vết nứt loé trước khi rơi
      for(const s of B.shards){ _flPath(s.P); ctx.stroke(); } ctx.restore(); }
    if(B.t>=T1 && B.t<T2){ const k=(B.t-T1)/B.heal; ctx.save(); ctx.globalAlpha=k; for(const s of B.shards){ ctx.save(); _flPath(s.P); ctx.clip(); ctx.drawImage(s.c,s.bx,s.by,s.c.width/_ARENA_SS,s.c.height/_ARENA_SS); ctx.restore(); }   // sàn liền lại
      ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=Math.sin(Math.PI*k)*0.45; ctx.strokeStyle='rgba(190,160,255,1)'; ctx.lineWidth=1.5*u; for(const s of B.shards){ _flPath(s.P); ctx.stroke(); } ctx.restore(); }
    // 2) mảnh rơi: z tăng (lực hút theo chiều sâu) → nhỏ dần + trôi xuống + xoay + tối dần
    for(const s of B.shards){ const tt=B.t-T0-s.dl; if(tt<0) continue; if(tt===0){ s.z=0; s.vz=s.vz||0.006; }
      s.vz+=0.0028; s.z+=s.vz; s.r+=s.vr; const sc=1/(1+s.z*1.6); if(sc<0.06) continue;
      const x=s.cx+s.dx*tt*u*6, y=s.cy+s.z*38*u+s.dy*tt*u*6, dark=Math.min(0.85,s.z*0.55), w=s.c.width/_ARENA_SS, h=s.c.height/_ARENA_SS;
      ctx.save(); ctx.translate(x,y); ctx.rotate(s.r); ctx.scale(sc,sc);
      ctx.globalAlpha=Math.min(1,sc*1.5)*0.9; ctx.filter=`brightness(${(0.35*(1-dark)).toFixed(3)})`; ctx.drawImage(s.c,s.bx-s.cx,s.by-s.cy+5*u,w,h);   // bề dày mảnh (mặt dưới tối)
      ctx.filter=`brightness(${(1-dark).toFixed(3)})`; ctx.globalAlpha=Math.min(1,sc*1.5); ctx.drawImage(s.c,s.bx-s.cx,s.by-s.cy,w,h); ctx.filter='none'; ctx.restore(); }
  }
}
// 🌊 sóng bóp méo CHỈ trên mặt sàn ngay lúc vỡ (gọi khi canvas mới có trời + sàn, chưa có meme)
function _floorFxRipple(){ if(!window.VfxGL || !VfxGL.fx) return; const cv=ctx.canvas, T=ctx.getTransform(), sc=Math.hypot(T.a,T.b)||1;
  for(const B of flBreaks){ if(!B.ripple || B.t>34) continue; const p=T.transformPoint(new DOMPoint(B.x,B.y)), RR=Math.round(B.R*2.6*sc), x0=Math.max(0,Math.round(p.x-RR)), y0=Math.max(0,Math.round(p.y-RR)), w=Math.min(cv.width-x0,RR*2), h=Math.min(cv.height-y0,RR*2); if(w<8||h<8) continue;
    const c=_floorFxRipple.tmp||(_floorFxRipple.tmp=document.createElement('canvas')); c.width=w; c.height=h; const g=c.getContext('2d'); g.drawImage(cv,x0,y0,w,h,0,0,w,h);
    const o=VfxGL.fx.shockwave(c,{x:p.x-x0,y:p.y-y0,time:B.t/60,speed:B.R*3.2*sc,amplitude:B.R*0.12*sc,wavelength:B.R*0.7*sc,brightness:1.05}); if(!o) continue; g.clearRect(0,0,w,h); g.drawImage(o,0,0);
    const gr=g.createRadialGradient(p.x-x0,p.y-y0,RR*0.7,p.x-x0,p.y-y0,RR); gr.addColorStop(0,'rgba(0,0,0,1)'); gr.addColorStop(1,'rgba(0,0,0,0)'); g.globalCompositeOperation='destination-in'; g.fillStyle=gr; g.fillRect(0,0,w,h); g.globalCompositeOperation='source-over';
    ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.drawImage(c,x0,y0); ctx.restore(); } }
// vẽ tiêu đề (trên sàn) + tên kênh (dưới sàn) trong hệ toạ độ WORLD
// ⚡ CHỮ (tiêu đề + watermark + info) BAKE 1 LẦN ra bitmap, mỗi frame chỉ blit lại.
// Đo được: vẽ sống mỗi frame tốn ~27ms/frame (strokeText cỡ lớn + mấy vòng lặp measureText co cỡ chữ) —
// riêng nó đã chiếm hơn nửa thời gian 1 frame. Chữ chỉ đổi khi đổi nhân vật/cỡ sàn nên bake là chuẩn.
// Blit theo TỪNG DẢI (tiêu đề / watermark / info) chứ không blit cả tấm: ruột tấm toàn vùng trong suốt,
// blit cả tấm là bắt máy trộn alpha cho ~400k pixel vô ích mỗi frame.
// 🏆 HUD 4 NGƯỜI ở đầu khung — DÙNG CHUNG cho 2vs2 và LAST ONE STANDING: 2 người/hàng, mỗi người
// [avatar][tên + thanh máu], ⚔ ghim đúng trục giữa sàn. Toạ độ tính ở DUY NHẤT chỗ này để lớp nền (bake 1
// lần, xem _paintHud) và phần máu (vẽ live mỗi frame, xem _camDrawWorldUI) không bao giờ lệch nhau.
const HUD_L={ av:0.125, bw:0.30, gap:0.022, mep:0.045, rows:[-0.295,-0.145], ns:0.040, bh:0.030 };
// 2vs2 xếp theo ĐỘI: nguyên CỘT TRÁI là đội 1 (slot 0,1), cột phải là đội 2 (slot 2,3) — nhìn phát ra ngay
// ai cùng phe. LAST ONE STANDING đánh loạn, không có phe, nên cứ xếp tuần tự 2 người/hàng.
function _hudSlotOrder(){ if(!duoCtx) return [0,1,2,3]; const n=(picks||[]).length||DUO_N, L=[], R=[], o=[]; for(let i=0;i<n;i++) (_duoTeamOfSlot(i)===0?L:R).push(i); for(let r=0;r<2;r++){ o.push(L[r]==null?-1:L[r], R[r]==null?-1:R[r]); } return o; }   // 👥 cột trái = đội trái, cột phải = đội phải (đội lệch: ô trống = -1)
// Đội của 1 slot — PHẢI lấy theo team THẬT chứ không phải theo chỉ số slot: 2vs2 có 2 người chung 1 màu
// (team 0,0,1,1), lấy nhầm theo slot là 4 người ra 4 màu khác nhau. Màn chờ chưa có fighters nên suy ra sẵn.
function _hudTeamOf(i){
  const f=fighters.find(x=>x.slotIdx===i);
  if(f) return f.team;
  return duoCtx ? _duoTeamOfSlot(i) : i;
}
function _hudSlots(){
  const AV=W*HUD_L.av, BW=W*HUD_L.bw, GAP=W*HUD_L.gap, MEP=W*HUD_L.mep;
  const _ord=_hudSlotOrder(), out=[];
  for(let _k=0;_k<4;_k++){
    const i=_ord[_k], left=(_k%2)===0, cy=W*HUD_L.rows[_k>>1]; if(i<0) continue;   // 👥 đội lệch: bỏ ô trống
    // khối [tên + thanh máu] nằm phía TRONG (sát kiếm), avatar đẩy ra phía NGOÀI — 2 bên soi gương nhau
    const bx = left ? (W/2-MEP-BW) : (W/2+MEP);
    const ax = left ? (bx-GAP-AV) : (bx+BW+GAP);
    out.push({ i, left, cy, avX:ax, avY:cy-AV/2, avS:AV,
               barX:bx, barY:cy+W*0.007, barW:BW, barH:W*HUD_L.bh,
               nameY:cy-W*0.027, nameCX:bx+BW/2 });
  }
  return out;
}
// LỚP NỀN của HUD (avatar + tên + rãnh thanh máu). Nằm trong tấm bake nên chỉ vẽ lại khi đổi nhân vật hoặc
// khi có người gục (cache key có kèm trạng thái sống/chết, xem _camDrawWorldUI).
function _paintHud(c){
  const NS=Math.round(W*HUD_L.ns);
  const _ks=Math.max(Math.round(NS*1.45), Math.round(W*0.050));
  c.save();
  c.textBaseline='middle'; c.lineJoin='round';
  for(const s of _hudSlots()){
    const ch=getSlotChar(s.i)||{};
    const f=fighters.find(x=>x.slotIdx===s.i);
    const _chet=!!(f&&f.dead);
    const _c=_chet?'#8a8a8a':_teamColor(_hudTeamOf(s.i));   // gục rồi thì cả khối chuyển xám
    // khung avatar
    c.save();
    c.beginPath(); c.roundRect(s.avX,s.avY,s.avS,s.avS,s.avS*0.18);
    c.fillStyle='rgba(12,20,34,0.72)'; c.fill();
    c.lineWidth=Math.max(2,W*0.0062); c.strokeStyle=_c; c.stroke();
    c.clip();
    if(_chet) c.globalAlpha=0.45;
    const img=avatarImgs[s.i], _box=s.avS*0.80;
    if(img && img.complete && img.naturalWidth>0){
      const cr=img._crop;
      const sx=cr?cr.sx:0, sy=cr?cr.sy:0, sw=cr?cr.sw:img.naturalWidth, sh=cr?cr.sh:img.naturalHeight;
      const asp=sw/sh, dw=asp>=1?_box:_box*asp, dh=asp>=1?_box/asp:_box;
      c.drawImage(img,sx,sy,sw,sh, s.avX+(s.avS-dw)/2, s.avY+(s.avS-dh)/2, dw,dh);
    } else {
      // emoji nằm ở CHAR_DEFS chứ không phải trên chính entry roster (xem rtCharEmoji) — lấy sai chỗ là cả 4 ô
      // ra cùng một mặt mèo mặc định.
      const _em=(f&&f.emoji) || (CHAR_DEFS[ch.charKey]&&CHAR_DEFS[ch.charKey].emoji) || '❓';
      c.font=`${Math.round(s.avS*0.62)}px serif`; c.textAlign='center';
      c.fillStyle='#fff'; c.fillText(_em, s.avX+s.avS/2, s.avY+s.avS/2);
    }
    c.restore();
    // tên — tự co cho vừa ĐÚNG bề ngang thanh máu bên dưới
    const _nm=_nameParts(ch.name||'').main;
    let _ns=NS;
    for(;_ns>6;_ns--){ c.font=`bold ${_ns}px "Press Start 2P",monospace`; if(c.measureText(_nm).width<=s.barW) break; }
    c.textAlign='center'; c.lineWidth=Math.max(3,_ns*0.34); c.strokeStyle='#000';
    c.strokeText(_nm, s.nameCX, s.nameY); c.fillStyle=_c; c.fillText(_nm, s.nameCX, s.nameY);
    // RÃNH thanh máu (ruột máu vẽ live mỗi frame ở _camDrawWorldUI)
    c.beginPath(); c.roundRect(s.barX,s.barY,s.barW,s.barH,s.barH/2);
    c.fillStyle='rgba(10,16,28,0.85)'; c.fill();
    c.lineWidth=Math.max(2,W*0.0052); c.strokeStyle=_c; c.stroke();
  }
  c.font=`${_ks}px serif`; c.textAlign='center';
  c.lineWidth=Math.max(3,_ks*0.2); c.strokeStyle='#000';
  for(const r of [0,1]){ const cy=W*HUD_L.rows[r];
    c.strokeText('⚔', W/2, cy); c.fillStyle='#fff'; c.fillText('⚔', W/2, cy); }
  c.restore();
}
// 👥 (anh 06/12) Team Battle 3vs3 khung dọc — tiêu đề kiểu mẫu anh gửi: 2 cột 3 khung tên ĐỀU NHAU (đội 1 bên trái, đội 2 bên phải), "VS" giữa,
//    chữ pixel Press Start 2P, khung màu theo meme (pha về tông vừa, chữ đen), viền đen + bóng đổ; con đã thua → khung + chữ XÁM.
function _tbMix(hex,to,k){ const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)); const A=p(hex.length===4?'#'+[...hex.slice(1)].map(x=>x+x).join(''):hex), B=p(to);
  return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*k).toString(16).padStart(2,'0')).join(''); }
function _tbBoxCol(key){ let c=(CHAR_DEFS[key]&&CHAR_DEFS[key].color)||'#9aa0b0'; if(!/^#[0-9a-f]{3,6}$/i.test(c)) c='#9aa0b0';
  c=_tbMix(c,'#a8acb8',0.3); const L=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)).reduce((s,v,i)=>s+v*[0.3,0.59,0.11][i],0)/255;
  return L<0.5 ? _tbMix(c,'#ffffff',(0.5-L)*1.3) : L>0.85 ? _tbMix(c,'#8a8f9c',0.25) : c; }
function _tbHeaderPaint(c,maxW){ const R=tbState.rosters, vsW=W*0.13, bw=Math.min(W*0.38,(maxW-vsW)/2), bh=W*0.072, gap=W*0.022, y0=-W*0.30;
  const names=R.map(t=>t.map(m=>(_nameParts(m.name||'').main||'').toUpperCase()));
  let fs=Math.round(bh*0.5); for(;fs>6;fs--){ c.font=`bold ${fs}px "Press Start 2P",monospace`; if(names.flat().every(t=>c.measureText(t).width<=bw*0.86)) break; }
  c.save(); c.textAlign='center'; c.textBaseline='middle'; c.lineJoin='round';
  const nMax=Math.max(R[0].length,R[1].length);   // (anh 06/12) đội ít con hơn (vd 1vs3) → cột đó CĂN GIỮA theo chiều dọc, VS cũng ở giữa
  for(const team of [0,1]) for(let i=0;i<R[team].length;i++){
    const x=team===0 ? W/2-vsW/2-bw : W/2+vsW/2, y=y0+(i+(nMax-R[team].length)/2)*(bh+gap), dead=i<tbState.activeIdx[team], cur=i===tbState.activeIdx[team], sh=bh*0.1;
    c.fillStyle='#05060a'; c.beginPath(); c.roundRect(x+sh,y+sh,bw,bh,bh*0.14); c.fill();   // bóng đổ
    c.fillStyle=dead?'#5c606b':_tbBoxCol(R[team][i].charKey); c.beginPath(); c.roundRect(x,y,bw,bh,bh*0.14); c.fill();
    if(!dead){ c.fillStyle='rgba(255,255,255,0.22)'; c.fillRect(x+bh*0.14,y+bh*0.1,bw-bh*0.28,bh*0.12); }   // vệt sáng trên
    c.lineWidth=Math.max(2,bh*0.09); c.strokeStyle=cur?'#ffffff':'#05060a'; c.beginPath(); c.roundRect(x,y,bw,bh,bh*0.14); c.stroke();
    if(cur){ c.lineWidth=Math.max(1,bh*0.05); c.strokeStyle='#05060a'; c.beginPath(); c.roundRect(x-bh*0.07,y-bh*0.07,bw+bh*0.14,bh+bh*0.14,bh*0.2); c.stroke(); }
    c.font=`bold ${fs}px "Press Start 2P",monospace`; c.fillStyle=dead?'#3a3d45':'#101114'; c.fillText(names[team][i], x+bw/2, y+bh*0.54); }
  const vy=y0+(nMax-1)*(bh+gap)/2+bh/2; let vf=Math.round(bh*0.85); c.font=`bold ${vf}px "Press Start 2P",monospace`;
  c.lineWidth=Math.max(4,vf*0.32); c.strokeStyle='#05060a'; c.strokeText('VS',W/2,vy+vf*0.06); c.fillStyle='#ffd34d'; c.fillText('VS',W/2,vy+vf*0.06);
  c.restore(); }
function _camPaintWorldUI(c, ctaOn){
  // ⭐ Fan Battle: 1 tên ở trên, dấu ⚔, rồi 3 tên xếp dọc phía dưới. 1vs1 vẫn đúng 2 dòng như cũ.
  const _lech=_duoLech(), _NP=fanCtx?(1+_fanFoeN):ffa3Ctx?4:_lech?((picks||[]).length||DUO_N):2;   // 🏆 LAST ONE STANDING: đủ 4 tên cho tiêu đề (đã bỏ HUD)
  const _ps=[]; for(let i=0;i<_NP;i++) _ps.push(_nameParts((getSlotChar(i)||{}).name||''));
  let _p1=_ps[0], _p2=_ps[1]||{main:'',title:''};
  if(_lech){ const _j=k=>({main:_ps.filter((_,i)=>_duoTeamOfSlot(i)===k).map(q=>q.main).join(' & '), title:''}); _p1=_j(0); _p2=_j(1); }   // 👥 đội lệch: 2 dòng tên như 1vs1
  // ⭐ 2vs2: tiêu đề ghi RÕ TÊN THẬT của 2 người mỗi đội (nối bằng "&"), không dùng nhãn chung "TEAM 1/2" nữa
  // (user: "ghi rõ ra 2 thằng nào đấu 2 thằng nào chứ, k đc ghi team 1 team 2 đâu") — tái dùng NGUYÊN layout
  // 2 dòng của Solo bên dưới, chỉ đổi phần chữ hiển thị.
  const _t1=_p1.main, _t2=_p2.main;
  const _mains=_lech?[_t1,_t2]:_ps.map(q=>q.main), _subs=_lech?['','']:_ps.map(q=>q.title);
  c.save();
  c.textAlign='center'; c.textBaseline='middle';
  // tự co cỡ chữ cho câu DÀI NHẤT vừa bề ngang khung nhìn (tên dài như "Kermit the Frog" trước đây bị cắt cụt)
  let _fs=Math.round(W*(fanCtx?0.062:0.072));
  const _maxW=(_viewW||W)*0.92;
  const _fitMains = fanCtx ? [_mains[0]] : _mains;
  for(;_fs>8;_fs--){
    c.font=`bold ${_fs}px "Press Start 2P",monospace`;
    if(_fitMains.every(t=>c.measureText(t).width<=_maxW)){
      // biệt danh vẽ ở 42% cỡ tên chính — kiểm luôn cho chắc nó cũng không tràn mép
      const _ss=Math.max(6,Math.round(_fs*0.42));
      c.font=`bold ${_ss}px "Press Start 2P",monospace`;
      if((fanCtx ? [_subs[0]] : _subs).every(t=>c.measureText(t).width<=_maxW)) break;
    }
  }
  c.font=`bold ${_fs}px "Press Start 2P",monospace`;
  c.lineJoin='round';
  // chu pixel XANH (P1) / DO (P2) nhu xua
  const _line=(txt,cy,col)=>{
    c.lineWidth=Math.max(4,_fs*0.34); c.strokeStyle='#000';
    c.strokeText(txt, W/2, cy);
    c.fillStyle=col;
    c.fillText(txt, W/2, cy);
  };
  // 🏷️ BIỆT DANH (phần sau dấu gạch, vd "Flower Cat - The Transcendent One"): vẽ CỠ NHỎ ngay DƯỚI tên thật,
  // đúng kiểu màn VS xưa. Trước đây chỗ này chỉ lấy .main nên biệt danh biến mất hẳn ở chế độ quay dọc.
  const _sub=(txt,cy,col)=>{
    if(!txt) return;
    const _ss=Math.max(6, Math.round(_fs*0.42));
    c.font=`bold ${_ss}px "Press Start 2P",monospace`;
    c.lineWidth=Math.max(3,_ss*0.34); c.strokeStyle='#000';
    c.strokeText(txt, W/2, cy); c.fillStyle=col; c.fillText(txt, W/2, cy);
    c.font=`bold ${_fs}px "Press Start 2P",monospace`;
  };
  // ⚔ PHẢI đặt cỡ font lớn hơn hẳn cỡ chữ tên: đo thực tế thì glyph này chỉ cao ~55% cỡ font khai báo, trong
  // khi font pixel của tên cao ~91% → để cùng cỡ là cái kiếm bé tí như hạt bụi. 1.45× cho cao gần bằng chữ.
  // Thêm SÀN theo bề ngang sàn đấu vì ở 2vs2/LAST ONE STANDING cỡ chữ tên đã bị co nhỏ để nhét vừa 2 tên/dòng.
  const _kSize=(mul=1.45)=>Math.max(Math.round(_fs*mul), Math.round(W*0.055));
  // Solo có thêm dòng BIỆT DANH nhét ngay dưới tên nên khe giữa 2 dòng hẹp lại — kiếm to hết cỡ là đè lên chữ
  // đó. Chỉ thu nhỏ đúng trường hợp này; 2vs2/LAST ONE STANDING không vẽ biệt danh nên vẫn dùng cỡ đầy đủ.
  const _kiem=(cy)=>{ const _ks=_kSize((_p1.title||_p2.title) ? 0.95 : 1.45);
    c.font=`${_ks}px serif`;
    c.lineWidth=Math.max(3,_ks*0.2); c.strokeStyle='#000';
    c.strokeText('⚔', W/2, cy); c.fillStyle='#fff'; c.fillText('⚔', W/2, cy);
    c.font=`bold ${_fs}px "Press Start 2P",monospace`; };
  if(duoCtx && !_lech){
    _paintHud(c);   // 2vs2: avatar + tên + thanh máu, 2 người/hàng (xem _hudSlots)
  } else if(ffa3Ctx){   // 🏆 LAST ONE STANDING (anh dặn 11/11): BỎ HUD, máu về thanh trên đầu · đầu khung chỉ còn 4 cái tên, mỗi tên đúng MÀU thanh máu của nó
    // căn giữa CẢ HÀNG (tên a + ⚔ + tên b) và tự co cho vừa khung — căn quanh ⚔ ở W/2 thì tên trái dài ("Morse Code Cat") tràn ra mép
    const _row=(a,b,cy)=>{ let _fsR=Math.round(_fs*0.62), _wa, _wb, _gap;
      for(;;_fsR--){ c.font=`bold ${_fsR}px "Press Start 2P",monospace`;
        _wa=c.measureText(_mains[a]||'').width; _wb=c.measureText(_mains[b]||'').width; _gap=_fsR*1.4;
        if(_wa+_gap+_wb<=_maxW || _fsR<=7) break; }
      const _cx=W/2-(_wa+_gap+_wb)/2+_wa+_gap/2;
      c.textAlign='right'; c.lineWidth=Math.max(3,_fsR*0.22); c.strokeStyle='#000';
      c.strokeText(_mains[a]||'', _cx-_gap/2, cy); c.fillStyle=_teamColor(a); c.fillText(_mains[a]||'', _cx-_gap/2, cy);
      c.textAlign='left'; c.strokeText(_mains[b]||'', _cx+_gap/2, cy); c.fillStyle=_teamColor(b); c.fillText(_mains[b]||'', _cx+_gap/2, cy);
      c.textAlign='center'; c.font=`${Math.round(_fsR*1.1)}px serif`; c.strokeText('⚔', _cx, cy); c.fillStyle='#fff'; c.fillText('⚔', _cx, cy); c.textAlign='center'; };
    _row(0,1,-W*0.27); _row(2,3,-W*0.15);
  } else if(tbBattleCtx && tbState){
    _tbHeaderPaint(c,_maxW);   // 👥 Team Battle 3vs3: 2 cột khung tên + VS
  } else if(!fanCtx){
    _uiNameFs=_fs;   // 🌼 Flowery đứng trên mặt chữ dòng tên dưới (js/flowery.js, chỉ để vẽ)
    _line(_t1, -W*0.30, _teamColor(0));
    _sub(_p1.title, -W*0.30+_fs*0.80, _teamColor(0));
    _kiem(_p1.title ? -W*0.205+_fs*0.28 : -W*0.205);   // tên trên có biệt danh → kiếm xuống giữa khe (biệt danh ↔ tên dưới), không đè chữ biệt danh (07/12)
    _line(_t2, -W*0.11, _teamColor(1));
    _sub(_p2.title, -W*0.11+_fs*0.80, _teamColor(1));
  } else {
    // ⭐ 1 ĐẤU 3 — chỉ 2 DÒNG cho gọn: tên fan ở trên, rồi ⚔, rồi GỘP 3 đối thủ vào ĐÚNG MỘT DÒNG
    // ngăn bằng dấu chấm giữa. Xếp dọc 4 dòng như trước trông rất lộn xộn và chiếm hết chỗ trên sàn.
    const _doi=_mains.slice(1).filter(Boolean).join('  ·  ');
    // tên fan giữ cỡ lớn; hàng đối thủ tự co riêng cho vừa bề ngang
    let _fs2=Math.round(_fs*0.92);
    for(;_fs2>7;_fs2--){ c.font=`bold ${_fs2}px "Press Start 2P",monospace`; if(c.measureText(_doi).width<=_maxW) break; }
    const _y0=-W*0.255;
    c.font=`bold ${_fs}px "Press Start 2P",monospace`;
    _line(_mains[0], _y0, FFA_TEAM_COLORS[0]);
    _sub(_subs[0], _y0+_fs*0.78, FFA_TEAM_COLORS[0]);
    _kiem(_y0+_fs*(_subs[0]?1.45:1.05));
    { const _yd=_y0+_fs*(_subs[0]?2.10:1.70);
      c.font=`bold ${_fs2}px "Press Start 2P",monospace`;
      c.lineWidth=Math.max(4,_fs2*0.34); c.strokeStyle='#000';
      c.strokeText(_doi, W/2, _yd);
      c.fillStyle=FFA_TEAM_COLORS[1]; c.fillText(_doi, W/2, _yd);
      c.font=`bold ${_fs}px "Press Start 2P",monospace`; }
  }
  // 💧 TÊN KÊNH nằm CHÍNH GIỮA SÀN dạng watermark mờ — vẽ trước nhân vật nên không bao giờ che mất meme.
  {
    let _ws=Math.round(W*0.042);
    for(;_ws>6;_ws--){ c.font=`bold ${_ws}px "Press Start 2P",monospace`; if(c.measureText(CAM_HANDLE).width<=W*0.55) break; }
    c.font=`bold ${_ws}px "Press Start 2P",monospace`;
    c.globalAlpha=0.13; c.fillStyle='#ffffff';
    c.fillText(CAM_HANDLE, W/2, H/2);
    c.globalAlpha=1;
  }
  // 📋 CHỖ CŨ CỦA TÊN KÊNH (ngay dưới sàn): 5s hiện INFO 2 meme → 3s hiện CTA, lặp lại (cùng nhịp với
  // chu kỳ _MI_ON/_CTA_ON trong loop()). Ở chế độ có camera, 2 khối HTML mechInfoWrap/bottomCtaMsg đều bị CSS
  // ẩn hẳn nên PHẢI vẽ thẳng vào canvas ở đây, không thì tới lượt CTA là trống trơn.
  if(CTA_TEXT){   // 📢 hiện suốt trận ngay dưới sàn (trận có Battle Cat: nằm dưới bảng giá)
    const _shop=picks.some((_,i)=>['battlecat','crazydavecat'].includes((getSlotChar(i)||{}).charKey));
    let _cs=Math.round(W*0.052);
    for(;_cs>7;_cs--){ c.font=`900 ${_cs}px "Montserrat",Arial,sans-serif`; if(c.measureText(CTA_TEXT).width<=W*0.86) break; }
    c.lineWidth=Math.max(3,_cs*0.26); c.strokeStyle='#000'; const _two=['battlecat','crazydavecat'].every(k=>picks.some((_,i)=>(getSlotChar(i)||{}).charKey===k)), _y=H+W*(_two?0.43:_shop?0.29:0.105);   // 2 bảng giá chồng nhau (Battle Cat gặp Crazy Dave Cat): câu này xuống dưới cả 2
    c.strokeText(CTA_TEXT, W/2, _y); c.fillStyle='#ffffff'; c.fillText(CTA_TEXT, W/2, _y);
  } else if(!INFO_OFF) {
    const _blurb=(i)=>{
      // ⭐ nhân vật fan lấy mô tả từ chính entry skill của họ
      if(fanCtx && i===0 && _fanPickKey && FAN_SKILLS[_fanPickKey]) return FAN_SKILLS[_fanPickKey].desc||'';
      const ch=getSlotChar(i); return ch ? (CHAR_BLURB_SHORT[ch.charKey]||CHAR_BLURB[ch.charKey]||'') : ''; };
    // ⭐ Commenter Battle: KHÔNG hiện info của người chơi — skill của họ đã ghi rõ ngay trong bình luận rồi,
    // chỗ dưới sàn để dành giới thiệu 3 con meme đối thủ. Bớt 1 dòng nên chữ phóng to hẳn cho dễ đọc.
    const _rows=[];
    for(let i=(fanCtx?1:0); i<(ffa3Ctx?2:_NP); i++) _rows.push({nm:_mains[i], tx:_blurb(i), col:FFA_TEAM_COLORS[i?1:0]});   // LAST ONE STANDING: info vẫn 2 dòng như cũ
    const _kk=fanCtx?1.05:1;     // to hơn bản 2 meme một chút, nhưng không phình quá
    let _ns=Math.round(W*0.0255*_kk), _ds=Math.round(W*0.0306*_kk);
    for(;_ns>6;_ns--){ c.font=`bold ${_ns}px "Press Start 2P",monospace`; if(_rows.every(r=>c.measureText(r.nm).width<=_maxW)) break; }
    for(;_ds>7;_ds--){ c.font=`900 ${_ds}px "Montserrat",Arial,sans-serif`; if(_rows.every(r=>c.measureText(r.tx).width<=_maxW)) break; }
    let _y=H+W*0.085;
    for(const r of _rows){
      c.font=`bold ${_ns}px "Press Start 2P",monospace`;
      c.lineWidth=Math.max(3,_ns*0.34); c.strokeStyle='#000';
      c.strokeText(r.nm, W/2, _y); c.fillStyle=r.col; c.fillText(r.nm, W/2, _y);
      _y+=_ns*1.55;
      c.font=`900 ${_ds}px "Montserrat",Arial,sans-serif`;
      c.lineWidth=Math.max(3,_ds*0.3); c.strokeStyle='#000';
      c.strokeText(r.tx, W/2, _y); c.fillStyle='#ffffff'; c.fillText(r.tx, W/2, _y);
      _y+=_ds*2.0;
    }
  }
  c.restore();
}
function _buildCamUI(key, ctaOn){
  const vw=_viewW||W;
  _uiOX=(vw-W)/2;            // lề trái của khung nhìn so với gốc world
  _uiOY=W*0.42;              // chừa đủ chỗ cho tiêu đề nằm trên sàn
  // ⭐ Commenter Battle: chữ info to hơn 18% nên 3 dòng chiếm nhiều chỗ hơn — phải chừa rộng ra,
  // không thì dòng cuối bị cắt cụt (đúng lỗi mất hẳn mô tả của con thứ 3).
  const botPad=W*(fanCtx?0.50:0.36);       // chừa đủ chỗ cho khối info dưới sàn
  const cw=Math.ceil(vw*_ARENA_SS), chh=Math.ceil((H+_uiOY+botPad)*_ARENA_SS);
  _uiCache=document.createElement('canvas'); _uiCache.width=cw; _uiCache.height=chh;
  const g=_uiCache.getContext('2d');
  g.scale(_ARENA_SS,_ARENA_SS);
  g.translate(_uiOX,_uiOY);  // gốc = góc trên-trái SÀN, đúng hệ world
  _camPaintWorldUI(g, ctaOn);
  // 3 dải thật sự có chữ (toạ độ world) — chỉ blit đúng mấy dải này
  _uiBands=[
    {x:-_uiOX, y:-W*0.40, w:vw, h:W*0.38},        // tiêu đề 2 tên + ⚔
    {x:W*0.10, y:H/2-W*0.05, w:W*0.80, h:W*0.10}, // watermark giữa sàn
    // ⚠️ CHIỀU CAO DẢI NÀY LÀ THỨ QUYẾT ĐỊNH có bị mất chữ hay không — chỉ phần nằm trong dải mới được blit
    // lên màn. Commenter Battle có 3 dòng (thay vì 2) nên phải cao hơn hẳn, không thì dòng cuối vẽ ra rồi
    // nhưng nằm ngoài dải → mất hút, đúng lỗi mô tả con thứ 3 biến mất.
    {x:-_uiOX, y:H+W*0.04, w:vw, h:W*(fanCtx?0.46:0.30)},   // info các meme dưới sàn
  ];
  _uiKey=key;
}
// 🗿💥 Gigachad KHỔNG LỒ phá VIỀN SÂN + CHỮ TIÊU ĐỀ (anh dặn 30/10) — chỉ là HÌNH, không đổi luật chơi, không dùng Math.random.
//   • đã hoá khổng lồ: thân (khung hình thật _gcVis) đè lên đoạn viền nào (trên / trái / phải, mỗi cạnh chia GC_EDGE_N đoạn) thì đoạn đó VỠ:
//     khoét khe răng cưa tới HẾT TRẬN, mảnh viền văng ra rơi xuống, sàn sát chỗ đó nứt rơi xuống vũ trụ (_floorShatter, sàn tự liền)
//   • viền trên đã thủng mà thân còn lên tới dòng tên dưới → tiêu đề vỡ thành mảnh, mất hẳn tới hết trận
const GC_EDGE_N=10;
function _gcEdgePoly(side,i){ const M=_edgeM, u=W/480, N=GC_EDGE_N, O=M+2, dep=k=>(10+12*_skH(k*13.7+(side==='t'?1:side==='l'?2:side==='b'?4:3)*101))*u, P=[];   // độ ăn vào trong tại mốc k (2 đoạn kề nhau dùng chung mốc → khớp mép)
  const L=(side==='t'||side==='b')?W:H, a0=i*L/N, a1=(i+1)*L/N, e0=i===0?-O:a0, e1=i===N-1?L+O:a1, pt=(along,d)=>side==='t'?[along,d]:side==='b'?[along,H-d]:side==='l'?[d,along]:[W-d,along];   // 'b' = cạnh DƯỚI (12/12, vết nứt YSNP)
  P.push(pt(e0,-O), pt(e1,-O)); for(let k=4;k>=0;k--){ const t=a0+(a1-a0)*k/4, kk=i*4+k; P.push(pt(k===4?e1:k===0?e0:t+(_skH(kk*3.1)-0.5)*(a1-a0)*0.12, dep(kk))); } return P; }
function _gcEdgeRebake(){ if(!_edgeCache) _buildArenaEdge(); const c=document.createElement('canvas'); c.width=_edgeCache.width; c.height=_edgeCache.height;
  const g=c.getContext('2d',{willReadFrequently:true}); g.drawImage(_edgeCache,0,0);
  for(const k in _gcEdgeSeg) _gcEdgeCut(g,k[0],+k.slice(1));
  for(const G of _gcEdgeGaps) _gcGapCut(g,G);
  _gcEdgeBroken={c,src:_edgeCache}; }
// 🕳️ (anh 12/12 "vết nứt YSNP phải xuyên qua cả viền") KHE HỞ trên viền: khoét thủng cả bề dày viền từ a0 → a1 (dọc theo cạnh), 2 mép răng cưa
//    → vực đi xuyên qua viền ra khoảng không ngoài sân. Khác _gcEdgeCut (đóng dấu đá gãy theo từng đoạn cố định).
function _gcGapPoly(G){ const u=W/480, O=_edgeM+2, din=5*u, n=6, P=[];
  const pt=(al,d)=>G.side==='t'?[al,d]:G.side==='b'?[al,H-d]:G.side==='l'?[d,al]:[W-d,al];
  for(let k=0;k<=n;k++){ const d=-O+(din+O)*k/n; P.push(pt(G.a0+(_skH(G.sd+k*3.1)-0.5)*9*u,d)); }
  for(let k=n;k>=0;k--){ const d=-O+(din+O)*k/n; P.push(pt(G.a1+(_skH(G.sd+k*5.7+9)-0.5)*9*u,d)); }
  return P; }
function _gcGapCut(g,G){ const S=_ARENA_SS, M=_edgeM, P=_gcGapPoly(G);
  g.save(); g.globalCompositeOperation='destination-out'; g.setTransform(S,0,0,S,M*S,M*S); g.fillStyle='#000'; g.beginPath(); P.forEach((p,j)=>j?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])); g.closePath(); g.fill(); g.restore(); }
function _gcEdgeGap(side,a0,a1,sd,v0,v1){ if(!_edgeCache) _buildArenaEdge(); const G={side,a0,a1,sd,v0:v0??a0,v1:v1??a1};   // v0..v1 = bề ngang vết nứt thật trên mép (dây đèn đứt theo khoảng này) _gcEdgeGaps.push(G);
  if(_gcEdgeBroken && _gcEdgeBroken.src===_edgeCache) _gcGapCut(_gcEdgeBroken.c.getContext('2d',{willReadFrequently:true}),G); else _gcEdgeRebake();
  const u=W/480, hz=side==='t'||side==='b', sh=[];   // 🪨 mảnh viền đá văng ra ngoài rồi rơi (ảnh Blender)
  if(_fdOk('floor_chunks')) for(let j=0;j<7;j++){ const h=k=>_skH(sd*0.37+j*5.3+k*11.1), al=a0+(a1-a0)*h(1), cx=hz?al:side==='l'?-6*u:W+6*u, cy=side==='t'?-6*u:side==='b'?H+6*u:al;
    const ox=hz?(h(2)-0.5)*2.4:side==='l'?-1.2-h(2):1.2+h(2), oy=side==='t'?-1.6-h(3):side==='b'?-0.5-h(3)*0.8:-0.8-h(3)*1.2;
    sh.push({ch:(sd+j*3)|0,sz:(9+10*h(4))*u,cx,cy,x:0,y:0,vx:ox*(0.8+h(5)),vy:oy*(0.8+h(6)),r:h(7)*6,vr:(h(8)-0.5)*0.4}); }
  if(sh.length) gcEdgeBrk.push({sh,t:0}); }
// 1 đoạn viền gãy: 🧱 đá Blender (mép sứt, nứt lan, mảnh rời răng cưa — _fdRailStamp); ảnh chưa tải → khoét đa giác kiểu cũ
function _gcEdgeCut(g,side,i){ if(_fdRailStamp(g,side,i)) return; const S=_ARENA_SS, M=_edgeM, P=_gcEdgePoly(side,i);
  g.save(); g.globalCompositeOperation='destination-out'; g.setTransform(S,0,0,S,M*S,M*S); g.fillStyle='#000'; g.beginPath(); P.forEach((p,j)=>j?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])); g.closePath(); g.fill(); g.restore(); }
function _gcEdgeBreak(side,i,f,lite){ const key=side+i; if(_gcEdgeSeg[key]) return; if(!_edgeCache) _buildArenaEdge();
  const M=_edgeM, S=_ARENA_SS, u=W/480, N=GC_EDGE_N, T=M+20*u, _hz=side==='t'||side==='b', L=_hz?W:H, a0=i*L/N, a1=(i+1)*L/N, h=k=>_skH(i*17.3+k*5.1+(side==='t'?0:side==='l'?300:side==='b'?900:600)), sh=[];
  if(_fdOk('floor_chunks')) for(let j=0;j<8;j++){ const al=a0+(a1-a0)*(0.08+0.84*h(j+40)), sz=(9+10*h(j+50))*u, cx=_hz?al:side==='l'?-7*u:W+7*u, cy=side==='t'?-7*u:side==='b'?H+7*u:al;   // 🪨 mảnh đá Blender văng ra ngoài rồi rơi (thay 3 mảnh chữ nhật thẳng)
    const ox=_hz?(h(j)-0.5)*2.4:side==='l'?-1.2-h(j):1.2+h(j), oy=side==='t'?-1.6-h(j+5):side==='b'?-0.5-h(j+5)*0.8:-0.8-h(j+5)*1.2;
    sh.push({ch:(i*3+j)|0,sz,cx,cy,x:0,y:0,vx:ox*(0.8+h(j+10)),vy:oy*(0.8+h(j+20)),r:h(j+60)*6,vr:(h(j+30)-0.5)*0.4}); }
  else for(let j=0;j<3;j++){ const s0=a0+(a1-a0)*j/3, sl=(a1-a0)/3, bx=_hz?s0:side==='l'?-M:W-20*u, by=side==='t'?-M:side==='b'?H-20*u:s0, bw=_hz?sl:T, bh=_hz?T:sl;   // 3 mảnh cắt từ chính viền đã bake
    const c=document.createElement('canvas'); c.width=Math.ceil(bw*S)+2; c.height=Math.ceil(bh*S)+2; c.getContext('2d').drawImage(_edgeCache,(bx+M)*S,(by+M)*S,bw*S,bh*S,0,0,bw*S,bh*S);
    const ox=_hz?(h(j)-0.5)*2:side==='l'?-1.6:1.6, oy=side==='t'?-1.8:side==='b'?-0.4:-0.6-h(j);   // văng RA NGOÀI sân rồi rơi
    sh.push({c,bw,bh,cx:bx+bw/2,cy:by+bh/2,x:0,y:0,vx:ox*(1+h(j+10)),vy:oy*(1+h(j+20)),r:0,vr:(h(j+30)-0.5)*0.3}); }
  gcEdgeBrk.push({sh,t:0}); _gcEdgeSeg[key]=1;
  if(_gcEdgeBroken && _gcEdgeBroken.src===_edgeCache) _gcEdgeCut(_gcEdgeBroken.c.getContext('2d',{willReadFrequently:true}),side,i); else _gcEdgeRebake();   // chỉ đóng dấu đoạn mới
  if(lite) return;   // ⛏️ Steve đào tường: chỉ khoét viền + mảnh văng
  const m=(a0+a1)/2; if(tick-(f._gcFloorT??-999)>8){ f._gcFloorT=tick; if(_fdOk(FD_PIT[0])) _fdAdd('pit',_hz?m:side==='l'?W*0.045:W*0.955, side==='t'?W*0.04:side==='b'?H-W*0.04:m, W*0.032, i*131+(side==='t'?1:side==='l'?2:side==='b'?4:3)*17+tick); else _floorShatter(_hz?m:side==='l'?W*0.06:W*0.94, side==='t'?W*0.06:side==='b'?H-W*0.06:m, W*0.09, {n:10}); }   // sàn sát chỗ vỡ nứt rơi (giãn nhịp cho nhẹ máy)
  if(tick-(f._gcSndT??-999)>10){ f._gcSndT=tick; playSample('ar_stone_break',0.8); addShake(7,10); } }
function _gcEdgeShardsDraw(){ for(const E of gcEdgeBrk){ const fade=Math.max(0,1-Math.max(0,E.t-40)/50); ctx.save(); ctx.globalAlpha=fade;
  for(const s of E.sh){ if(s.ch!=null){ _fdChunk('rail',s.ch,s.cx+s.x,s.cy+s.y,s.sz,s.r,1); continue; } ctx.save(); ctx.translate(s.cx+s.x,s.cy+s.y); ctx.rotate(s.r); ctx.drawImage(s.c,-s.bw/2,-s.bh/2,s.c.width/_ARENA_SS,s.c.height/_ARENA_SS); ctx.restore(); } ctx.restore(); } }

function _gcTitleShatter(ix,iy){ if(!_uiCache || !_uiBands || !(window.d3 && d3.Delaunay)) return;
  const b=_uiBands[0], S=_ARENA_SS, h=k=>_skH(k*7.31+911), pts=[[ix,iy]];
  for(let i=0;i<30;i++) pts.push([b.x+b.w*h(i), b.y+b.h*h(i+50)]);
  const vor=d3.Delaunay.from(pts).voronoi([b.x,b.y,b.x+b.w,b.y+b.h]), sh=[];
  for(let i=0;i<pts.length;i++){ const P=vor.cellPolygon(i); if(!P) continue; const xs=P.map(p=>p[0]), ys=P.map(p=>p[1]), bx=Math.min(...xs), by=Math.min(...ys), bw=Math.max(...xs)-bx, bh=Math.max(...ys)-by; if(bw<2||bh<2) continue;
    const c=document.createElement('canvas'); c.width=Math.ceil(bw*S)+2; c.height=Math.ceil(bh*S)+2; const g=c.getContext('2d'); g.scale(S,S); g.translate(-bx,-by);
    g.beginPath(); P.forEach((p,k)=>k?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])); g.closePath(); g.clip();
    g.drawImage(_uiCache,(b.x+_uiOX)*S,(b.y+_uiOY)*S,b.w*S,b.h*S,b.x,b.y,b.w,b.h);   // mảnh cắt từ chính tấm chữ
    const cx=bx+bw/2, cy=by+bh/2, a=Math.atan2(cy-iy,cx-ix), sp=2.2+3.5*h(i+100);
    sh.push({c,bx,by,bw,bh,cx,cy,x:0,y:0,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-2.5,r:0,vr:(h(i+200)-0.5)*0.2}); }
  gcTitleBrk={t:0,sh}; addShake(10,16); playSample('ar_stone_break',1.0); }
function _gcBreakTick(){
  for(const f of fighters){ if(f.type!=='gigachad' || f.dead || !f._gcVis || !_gcBig(f)) continue;
    const v=f._gcVis, N=GC_EDGE_N, x0=v.x-v.w*0.42, x1=v.x+v.w*0.42, y0=v.y-v.h*0.47, y1=v.y+v.h/2;   // khung thân (bỏ góc trống của ảnh)
    for(let i=0;i<N;i++){ const a0=i*W/N, a1=(i+1)*W/N, b0=i*H/N, b1=(i+1)*H/N;
      if(y0<0 && x1>a0 && x0<a1) _gcEdgeBreak('t',i,f);
      if(x0<0 && y1>b0 && y0<b1) _gcEdgeBreak('l',i,f);
      if(x1>W && y1>b0 && y0<b1) _gcEdgeBreak('r',i,f); }
    // tiêu đề CHỈ vỡ sau khi đã phá thủng viền trên (anh: phải chui qua cạnh sàn trên trước)
    if(!gcTitleBrk && y0 < -W*0.07 && Object.keys(_gcEdgeSeg).some(k=>k[0]==='t') && x0 < W*0.9 && x1 > W*0.1) _gcTitleShatter(Math.max(0,Math.min(W,v.x)), -W*0.07); }
  for(let i=gcEdgeBrk.length-1;i>=0;i--){ const E=gcEdgeBrk[i]; if(++E.t>90){ gcEdgeBrk.splice(i,1); continue; } for(const s of E.sh){ s.x+=s.vx; s.y+=s.vy; s.vy+=0.25; s.r+=s.vr; } }
  if(gcTitleBrk){ const B=gcTitleBrk; B.t++; for(const s of B.sh){ s.x+=s.vx; s.y+=s.vy; s.vy+=0.18; s.r+=s.vr; } } }
function _gcTitleShardsDraw(){ const B=gcTitleBrk; if(!B || B.t>150) return; const fade=Math.max(0,1-Math.max(0,B.t-70)/80);
  ctx.save(); ctx.globalAlpha=fade;
  for(const s of B.sh){ ctx.save(); ctx.translate(s.cx+s.x,s.cy+s.y); ctx.rotate(s.r); ctx.drawImage(s.c,-s.bw/2,-s.bh/2,s.c.width/_ARENA_SS,s.c.height/_ARENA_SS); ctx.restore(); }
  ctx.restore(); }
let _ctaWhich=0;
// 🚫 (anh 02/12, phân tích kênh: chữ Like & Subscribe hiện lúc hết trận = báo người xem "hết rồi, lướt thôi") TẮT MỌI CTA trong trận.
//    1vs1: dòng info 2 meme ở lại tới hết video (người xem lướt lại vòng đầu để đọc nốt). Bật lại = đổi thành false.
const CTA_OFF=true;   // (CTA kiểu CŨ, chỉ hiện lúc hết trận — vẫn tắt)
// 📢 (anh 03/12: "bật lại cta, bắt chước kênh Spenn, thêm chữ meme bro") 1 câu đứng yên dưới sàn SUỐT TRẬN (không phải lúc kết thúc nên không báo "hết rồi"). Tắt = ''.
const CTA_TEXT='Like and Subscribe, meme bro!';
// 🚫 (anh 02/12: "bỏ cả info đi, giờ dưới không có gì hết") TẮT dòng info 2 meme dưới sàn (tên + câu đùa CHAR_BLURB_SHORT). Bật lại = false.
const INFO_OFF=true;
function _camDrawWorldUI(){
  if(_rfOn()){ _rfHud(); return; }   // 👁️ Friend Raid: HUD kiểu rogue-lite / Deltarune
  _gcBreakTick();
  // loop._mechShown = true khi đang tới lượt INFO, false khi tới lượt CTA (chu kỳ 5s/3s ở loop())
  // ⭐ 2vs2: KHÔNG cycle info/CTA như Solo — luôn CHỈ hiện CTA (user yêu cầu bỏ hẳn phần info, để lại đúng CTA sub)
  const _ctaOn = (duoCtx||ffa3Ctx||fanCtx) ? true : (loop._mechShown===false);   // 📢 chế độ ĐẤU ĐÔNG (2vs2 / LAST ONE STANDING / Fan Battle): bỏ hẳn info, LUÔN chỉ CTA (anh dặn 11/11) · 1vs1: CTA khi hết trận
  // HUD xám đi khi có người gục → trạng thái sống/chết phải nằm trong key, không thì tấm bake giữ nguyên
  // hình cũ tới hết trận.
  const _hudChet=(ffa3Ctx||duoCtx)?fighters.map(f=>f.dead?1:0).join(''):'';
  const _mode=fanCtx?'fan':(duoCtx?('duo'+_hudChet):(ffa3Ctx?('ffa3'+_hudChet):'solo'));
  _ctaWhich=Math.floor((tick||0)/300)%2;   // 📢 đổi CTA mỗi 5s: Like & Subscribe ↔ xem Meme Lore ở kênh chính
  const key=[picks.map((_,i)=>(getSlotChar(i)||{}).name).join('~'),_mode,W,H,_viewW,_ARENA_SS,_ctaOn?'cta'+_ctaWhich:'info'].join('|');
  if(!_uiCache || _uiKey!==key) _buildCamUI(key, _ctaOn);
  const S=_ARENA_SS;
  for(const b of _uiBands){
    if(gcTitleBrk && b===_uiBands[0]) continue;   // 🗿💥 tiêu đề đã bị Gigachad húc vỡ
    if(bxIsle && (b===_uiBands[0] || (b===_uiBands[2] && !_ctaOn))) continue;   // 🏝️ sân biến mất: bỏ tiêu đề + info dưới sân (giữ watermark + CTA cuối trận)
    const _ha=b===_uiBands[0]?_cxHuhTitleA():1; if(_ha<=0) continue; if(_ha<1){ ctx.save(); ctx.globalAlpha=_ha; }   // ❓ Cat.exe rơi vực: tiêu đề mờ đi cho 3 dấu ? không đè chữ
    ctx.drawImage(_uiCache, (b.x+_uiOX)*S, (b.y+_uiOY)*S, b.w*S, b.h*S, b.x, b.y, b.w, b.h);
    if(_ha<1) ctx.restore();
  }
  _gcTitleShardsDraw();
  _cdvShopDraw();   // 🍳 7 thẻ hạt giống của Crazy Dave Cat (cùng chỗ bảng giá Battle Cat)
  _btcShopDraw();   // 🏪 (anh 03/12) có Battle Cat → chỗ CTA cũ là bảng giá 7 con mèo
  // 🩸 RUỘT thanh máu HUD: đổi từng frame nên KHÔNG bake được — vẽ đè lên rãnh đã bake. Chỉ là mấy cái
  // roundRect nên rẻ. Màn chờ "PRESS TO START" chưa có fighters → hiện đầy máu cho đúng cảnh trước trận.
  if(_duoHudOn()){
    for(const _s of _hudSlots()){
      const _f=fighters.find(x=>x.slotIdx===_s.i);
      const _pct=_f ? Math.max(0,Math.min(1,_f.hp/_f.maxHp)) : 1;
      const _pd=Math.max(1.5,W*0.004), _iw=(_s.barW-_pd*2)*_pct, _ih=_s.barH-_pd*2;
      if(_iw>0.5){
        // 2 người bên phải soi gương: máu tụt dần về phía mép ngoài, y kiểu game đối kháng
        const _x=_s.left ? (_s.barX+_pd) : (_s.barX+_s.barW-_pd-_iw);
        ctx.beginPath(); ctx.roundRect(_x, _s.barY+_pd, _iw, _ih, Math.min(_ih/2,_iw/2));
        // máu tô ĐÚNG MÀU VIỀN của chính con đó (không còn xanh lá/vàng/đỏ theo % nữa) — 4 con trên sàn thì
        // màu là thứ duy nhất phân biệt được ai với ai
        ctx.fillStyle=_teamColor(_hudTeamOf(_s.i));
        ctx.fill();
      }
      // 🔢 SỐ máu — chỉ hiện ở 4 thanh HUD trên đầu màn (KHÔNG hiện trong sân, xem đoạn vẽ thanh máu nổi trên đầu meme).
      // LAST ONE STANDING / 2vs2 đều đồng loạt 2000 máu — chưa vào trận thì hiện đầy 2000 cho đúng cảnh trước trận.
      const _hpShow=_f ? Math.max(0,Math.round(_f.hp)) : (_duoTeamA*2===((picks||[]).length||DUO_N) ? 2000 : ((CHAR_DEFS[(getSlotChar(_s.i)||{}).charKey]||{}).hp||1000));   // ⚖️ đội lệch: máu gốc
      ctx.save();
      ctx.font=`bold ${Math.round(_s.barH*0.62)}px "Press Start 2P",monospace`;
      ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.lineWidth=Math.max(2,_s.barH*0.16); ctx.strokeStyle='#000';
      ctx.strokeText(String(_hpShow), _s.barX+_s.barW/2, _s.barY+_s.barH/2);
      ctx.fillStyle='#fff';
      ctx.fillText(String(_hpShow), _s.barX+_s.barW/2, _s.barY+_s.barH/2);
      ctx.restore();
    }
  }
  _camDrawFrameGuide();
}
// 📏 ĐƯỜNG KẺ MỜ đánh dấu KHUNG 9:16 đang áp dụng (mép ngoài cùng của video) + đường giữa, để soi xem sàn
// đã chạm kịch mép khung chưa. Bấm phím G để bật/tắt. MẶC ĐỊNH TẮT — tuyệt đối không được lọt vào clip quay.
let _camFrameGuide=false;
function _camDrawFrameGuide(){
  if(!_camFrameGuide) return;
  const ox=_worldOX||0, oy=_worldOY||0;
  const x0=-ox, y0=-oy, vw=(_viewW||W), vh=(_viewH||H);
  ctx.save();
  ctx.lineWidth=Math.max(1.5, W*0.005);
  ctx.setLineDash([W*0.03, W*0.02]);
  ctx.strokeStyle='rgba(255,64,64,0.85)';          // mép khung 9:16
  ctx.strokeRect(x0+ctx.lineWidth/2, y0+ctx.lineWidth/2, vw-ctx.lineWidth, vh-ctx.lineWidth);
  ctx.setLineDash([]);
  ctx.strokeStyle='rgba(64,255,128,0.8)';          // mép SÀN
  ctx.strokeRect(0,0,W,H);
  ctx.restore();
}
document.addEventListener('keydown',e=>{ if((e.key||'').toLowerCase()==='g'){ _camFrameGuide=!_camFrameGuide; } });
// 🗿 Gigachad KHỔNG LỒ: khung bao TRỌN hình (ảnh đấm rộng ~2.6×size, cao ~2×size) → máy quay lùi ra cho thấy cả người (anh dặn 30/10)
function _gcCamBox(f){ if(!f || f.dead || f.type!=='gigachad' || !_gcBig(f)) return null; return _gtCamBox(f);
  // cố định theo size, lấy theo dáng ĐẤM (rộng nhất) → đổi qua lại ảnh đứng/đấm máy quay không bị giật · 30 = chừa thanh máu trên đầu
  return {x0:f.x-f.size*1.35, x1:f.x+f.size*1.35, y0:f.y-f.size-30, y1:f.y+f.size*1.1}; }
function _gcCamFitZ(x0,y0,x1,y1){ const p=24; return Math.min((_viewW||W)/((x1-x0)+p*2), (_viewH||H)/((y1-y0)+p*2)); }
const SOLO_CAM_Z=1.039;   // 📐 (anh 03/12: "cho bằng Spenn hết") mặt sân 1vs1 chiếm 97.8% bề ngang khung như Spenn — chỉ phóng lúc vẽ, trận không đổi   // 📐 (anh 03/12: "cho bằng Spenn hết") mặt sân 1vs1 chiếm 97.8% bề ngang khung như Spenn (zoom 1 = 94%) — chỉ phóng lúc vẽ, trận không đổi
const CAM_PAN_K=0.08;   // Spenn bám 0.05 nhưng 2 con của họ gần như không đứng im → cam trượt trung vị 0.23 sân/s; meme mình hay đứng tung chiêu nên phải bám chặt hơn mới ra cùng tốc
function _camUpdate(){
  if(!_camInit){ _camX=W/2; _camY=H/2; _camZ=(duoCtx||ffa3Ctx||fanCtx||bossCtx)?1:SOLO_CAM_Z; _camInit=true; }
  if(typeof _jtCam==='function' && _jtCam()) return;   // ⭐ Jotaro Cat đấm địch văng xuyên viền: máy lùi rộng thấy cả sân + con đang bay
  if(typeof _cyCam==='function' && _cyCam()) return;   // ☄️ Chiyo-chichi vút lên trời / lao xuống: máy quay theo sát (sân tụt khỏi khung rồi trồi lại)
  if((bjDuel || (jtStop && jtStop.bj)) && _bjCam()) return;   // ⚔️ Boxing × Jotaro
  if(bxDeath && bxDeath.s && _bxsCam(performance.now()-bxDeath.t0)) return;   // 🥊💥 SMASH ≥1500
  if(bxDeath){ const ms=performance.now()-bxDeath.t0, a=bxDeath.f, b=bxDeath.u;   // 💀🥊 DEATH PUNCH: đẩy sát 2 con (cùng góc sân) → tới CHỚP kéo ra toàn sân thấy cả sân vỡ
    if(ms<BXD.boom){ const p=Math.max(a.size,b.size||40)*2.2, x0=Math.min(a.x,b.x)-p, x1=Math.max(a.x,b.x)+p, y0=Math.min(a.y,b.y)-p*1.2, y1=Math.max(a.y,b.y)+p;
      const z=Math.max(1,Math.min(BXD_CAM_Z,(_viewW||W)/(x1-x0),(_viewH||H)/(y1-y0))); _camZ+=(z-_camZ)*0.3; _camX+=((x0+x1)/2-_camX)*0.3; _camY+=((y0+y1)/2-_camY)*0.3; return; }
    _camZ+=(1-_camZ)*0.14; _camX+=(W/2-_camX)*0.14; _camY+=(H/2-_camY)*0.14; return; }
  if(frRem && frRem.rec && !frRem.done){ const P=frRem.rec.P, C=frRem.rec.C; _camZ+=(2.1-_camZ)*0.06; _camX+=((P.x+C.x)/2-_camX)*0.08; _camY+=((P.y+C.y)/2-_camY)*0.08; return; }   // 🐈‍⬛ zoom vào đống mảnh Friend + cổng
  if(hmWin && hmWin.f){ const C=_hmWinL(); _camZ+=((hmWin.fr?HM_WIN_Z*0.72:HM_WIN_Z)-_camZ)*0.05; _camX+=(C.x-_camX)*0.12; _camY+=(C.y-_camY)*0.12; return; }   // 🐹 áp sát hamster
  if(saWin && saWin.f){ const F=_saFacePos(saWin.f); _camZ+=(SA_WIN_Z-_camZ)*0.05; _camX+=(F.x-_camX)*0.12; _camY+=(F.y-_camY)*0.12; return; }   // ⚡😼 áp sát khuôn mặt khinh khỉnh
  if(mwlSong && mwlSong.cam && mwlSong.f && !mwlSong.f.dead && mwlSong.t<MWL_CAM_T){ const f=mwlSong.f; _camZ+=(MWL_CAM_Z-_camZ)*0.09; _camX+=(f.x-_camX)*0.14; _camY+=(f.y-f.size*0.25-_camY)*0.14; return; }   // 🦉🎵 NEW SOUL lần đầu: áp sát mặt Meowl
  if(_cxHuhCam()){ const o=cxHuh.o; _camZ+=(CX_HUH_Z-_camZ)*0.2; _camX+=(o.x-_camX)*0.25; _camY+=(o.y-o.size*0.6-_camY)*0.25; return; }   // 💻❓ Cat.exe rơi vực: zoom nhanh vào đối thủ đang ngơ ngác
  if(smCine && smCine.e){ const a=smCine.f, b=smCine.e;   // ⚔️🎬 kết liễu: zoom thẳng vào 2 con
    _camZ+=(SM_CINE_Z-_camZ)*0.12; _camX+=((a.x+b.x)/2-_camX)*0.15; _camY+=((a.y+b.y)/2-_camY)*0.15; return; }
  // 🏆 CUỐI TRẬN: không cắt sang khối vẽ riêng nữa (khối đó chỉ tô nền W×H nên phần khung nhìn còn lại giữ nguyên
  // hình cũ → lòi viền sàn gãy + chữ trận trước). Giờ vẫn đi ĐÚNG đường vẽ như lúc đang đánh, camera chỉ đổi mục
  // tiêu sang con thắng và siết zoom lại — trôi mượt y như một cú focus máy quay bình thường.
  // 🔫 Catler đang tự sát: zoom sát vào nó (vỡ xong thì luồng kết trận tự đưa camera về con thắng)
  if(_fkSuicideF && !_fkSuicideF.dead){
    _camZ+=(CAM_FOCUS_Z-_camZ)*0.09; _camX+=(_fkSuicideF.x-_camX)*0.18; _camY+=(_fkSuicideF.y-_camY)*0.18;
    return;
  }
  // 😈 Evil Gary đủ 5 cánh sao, cả trận đang đứng hình (quỷ bung cánh): zoom NHẸ vào nó; hết đứng hình thì khung tự trôi về
  if(egAwaken && egAwaken.f && !egAwaken.f.dead && performance.now()-egAwaken.t0<EG_AWAKE_MS){ const f=egAwaken.f;
    _camZ+=(EG_AWAKE_Z-_camZ)*0.08; _camX+=(f.x-_camX)*0.1; _camY+=(f.y-f.size*0.4-_camY)*0.1; return; }
  if(tbBattleCtx){ _camZ+=(1-_camZ)*0.12; _camX+=(W/2-_camX)*0.12; _camY+=(H/2-_camY)*0.12; return; }   // 👥 Team Battle 3vs3: máy đứng toàn sân — zoom là cắt mất 2 cột khung tên
  if(shcArmy){ _camZ+=(1-_camZ)*0.12; _camX+=(W/2-_camX)*0.12; _camY+=(H/2-_camY)*0.12; return; }   // 🛡️ Shield Army: kéo ra toàn sân cho thấy cả 2 hàng 10 Shield Cat ở mép sân (chỉ máy quay, không đổi trận)
  // 😱 Beluga trước Giant Friend: hét → zoom NHẸ · lời cuối → zoom NHANH, sát
  { const _bl=fighters.find(f=>f.type==='beluga' && !f.dead && ((f._blLW && !(f._blLW.bomb && !f._blLW.bomb.paused)) || (!f._blLW && (f._blAhT||0)>0)));   // 💣 nói xong câu cuối → nhả máy quay cho cảnh nổ
    if(_bl){ const _z=_bl._blLW?BL_LW_Z:BL_AHH_Z, _k=_bl._blLW?0.22:0.1; _camZ+=(_z-_camZ)*_k; _camX+=(_bl.x-_camX)*0.16; _camY+=(_bl.y-_bl.size*(_bl._blLW?0.75:0.3)-_camY)*0.16; return; } }   // lời cuối: căn vào MẶT Beluga (bom đang tới ở dưới khung)
  { const _gf=fighters.find(f=>f._feBomb); if(_gf){ const B=_gf._feBomb, _zz=B.ph==='chg'||B.ph==='pre', _z=_zz?1.0:1, _x=_zz?_gf.x:W/2, _y=_zz?_gf.y:H/2; _camZ+=(_z-_camZ)*0.1; _camX+=(_x-_camX)*0.1; _camY+=(_y-_camY)*0.1; return; } }   // 💣 bom vĩ thú
  // 😡 Doorbell Chud vừa giật vỡ chuông, đang hét thịnh nộ 1s: zoom NHẸ vào nó (hết hét thì khung tự trôi về như thường)
  { const _dcR=fighters.find(f=>f.type==='doorbellchud' && !f.dead && ((f._dcGapT||0)>0 || (f._dcShoutT||0)>0));
    if(_dcR){ _camZ+=(DC_RAGE_Z-_camZ)*0.08; _camX+=(_dcR.x-_camX)*0.12; _camY+=(_dcR.y-_camY)*0.12; return; } }
  // 📮🟣 cảnh TOÀN SÂN (Sus Cat họp khẩn/vote, Mewing Cat bắn Hollow Purple): kéo khung về GIỮA SÀN, zoom 1.0 để thấy
  //    trọn cả cảnh — bám theo người là cảnh bị lệch, khuyết mất 1 bên
  if(psCine){ const P=_psCam(); _camZ+=(P.z-_camZ)*P.k; _camX+=(P.x-_camX)*P.k; _camY+=(P.y-_camY)*P.k; return; }   // 🌀 Shinra Tensei: cận mặt → toàn cảnh
  if((typeof cbCine!=='undefined' && cbCine) || (typeof cbAfter!=='undefined' && cbAfter)){ const _gf=(cbCine||cbAfter).gf, _z=_gf?0.84:1, _y=_gf?H*0.6:H*0.45; _camZ+=(_z-_camZ)*0.12; _camX+=(W/2-_camX)*0.12; _camY+=(_y-_camY)*0.12; return; }   // (kèo Giant Friend: phong ấn to gấp đôi → máy lùi nhẹ cho vừa khung)   // 🌑 Chibaku Tensei: máy đứng TOÀN SÂN (thấy trọn khối cầu + Depressed Cat lơ lửng), cả lúc kết trận
  if(_mkCam()) return;   // 📡 Morse chúa tể: thấy cả sân + đầu khổng lồ ngoài mép
  if(snDream && snDream.t>=0){ _camZ+=(1-_camZ)*0.2; _camX+=(W/2-_camX)*0.2; _camY+=(H/2-_camY)*0.2; return; }   // 😴💭 giấc mơ: máy quay giữ TOÀN SÂN (thấy cả Snooze, quỷ, vạc)
  if(bcStarT!=null){ _camZ+=(1-_camZ)*0.2; _camX+=(W/2-_camX)*0.2; _camY+=(H/2-_camY)*0.2; return; }   // 🍞 Big Bang Bread Cat: khung TOÀN SÂN đứng yên, không zoom vào mèo (trống trải)
  if(susVoteT>0 || mwPurple){
    _camZ+=(1-_camZ)*0.12; _camX+=(W/2-_camX)*0.12; _camY+=(H/2-_camY)*0.12;
    return;
  }
  if(_rfOn() && !_camFocus){ _camZ+=(1-_camZ)*0.2; _camX+=(W/2-_camX)*0.2; _camY+=(H/2-_camY)*0.2; return; }   // 👁️ Friend Raid: khung đứng yên
  if(_camFocus){
    // 🏆 CUỐI TRẬN. Bên thắng có thể còn NHIỀU con (Commenter Battle thu phục được đồng minh, hoặc commenter
    // thua mà 2-3 con meme cùng sống). Bám đúng 1 con thì mấy con kia lọt ra ngoài khung, nên:
    //   • còn 1 con  → đẩy sát vào nó, zoom hết cỡ như cũ
    //   • còn nhiều  → ôm trọn cả nhóm, zoom vừa đủ để không ai bị cắt
    const _win=(Array.isArray(_camFocus)?_camFocus:[_camFocus]).filter(f=>f && !f.dead);
    if(_win.length===1){
      // ZOOM đi chậm (cảm giác máy quay từ từ đẩy vào), còn BÁM VỊ TRÍ phải chặt hơn — con thắng vẫn chạy nhảy
      // ăn mừng khắp sàn, bám lỏng thì nó trôi ra mép khung, hết ra dáng "focus vào meme".
      const _gb=_gcCamBox(_win[0]);   // 🗿 Gigachad khổng lồ thắng: áp sát nhưng không cắt mất người
      _camZ+=((_gb?Math.min(CAM_FOCUS_Z,_gcCamFitZ(_gb.x0,_gb.y0,_gb.x1,_gb.y1)):CAM_FOCUS_Z)-_camZ)*0.03;
      _camX+=(_win[0].x-_camX)*0.14;
      _camY+=(_win[0].y-_camY)*0.14;
      return;
    }
    if(_win.length>1){
      let _x0=Infinity,_y0=Infinity,_x1=-Infinity,_y1=-Infinity;
      for(const f of _win){
        _x0=Math.min(_x0,f.x-f.size); _x1=Math.max(_x1,f.x+f.size);
        _y0=Math.min(_y0,f.y-f.size); _y1=Math.max(_y1,f.y+f.size);
      }
      const _pad=42;
      const _z=Math.min(CAM_FOCUS_Z, Math.max(1, Math.min((_viewW||W)/((_x1-_x0)+_pad*2), (_viewH||H)/((_y1-_y0)+_pad*2))));
      _camZ+=(_z-_camZ)*0.05;
      _camX+=(((_x0+_x1)/2)-_camX)*0.10;
      _camY+=(((_y0+_y1)/2)-_camY)*0.10;
      return;
    }
  }
  // 😈 Nghi lễ / con mắt của Evil Larry: giữ khung ĐỨNG GIỮA SÀN. Khung ngắm thường bám theo người còn sống,
  // mà cả ngôi sao lẫn con mắt đều nằm ở tâm sàn → bám người là đẩy chúng ra khỏi khung hình.
  if(_elRitT>0 || _elEye || _elEyePend || _elSeize){
    // 😰 (anh 21/12 "áp lực hơn") pha xúc tu: máy ĐẨY TỪ TỪ vào nạn nhân (zoom ~1.15, lệch 40% về phía nạn nhân), xong thì lùi về giữa sàn
    const S=_elSeize; let zt=1, tx=W/2, ty=H/2;
    if(S && S.t<S.T.END && S.vic.length){ const k=Math.min(1,S.t/24); let mx=0, my=0; for(const v of S.vic){ mx+=v.x0; my+=v.y0-v.lift*0.55; } mx/=S.vic.length; my/=S.vic.length;
      const big=S.vic.some(v=>v.big); zt=big ? 1-0.14*k : 1+0.15*k; if(big) my=H*0.36; tx=W/2+(mx-W/2)*0.4*k; ty=H/2+(my-H/2)*0.4*k; }
    _camZ+=(zt-_camZ)*0.06; _camX+=(tx-_camX)*0.06; _camY+=(ty-_camY)*0.06;
    return;
  }
  // 🫡 Adolf Catler chào cờ mở van: kéo khung về giữa sàn, zoom 1.0 để thấy ĐỦ CẢ 2 BÊN TƯỜNG (2 cái vòi nhô ra)
  if(_fkSalute>0 || _fkCatA>0.05){
    _camZ+=(0.7-_camZ)*0.08; _camX+=(W/2-_camX)*0.06; _camY+=(H/2-_camY)*0.06;   // 0.7 = lùi đủ xa để lọt cả 2 con mèo đứng NGOÀI tường
    return;
  }
  if(typeof _ucCam==='function' && _ucCam()) return;   // 🐺 Unchill Guy đang hoá chaos: đẩy nhẹ vào
  if(fighters.length<2) return;
  // ngắm MỌI người còn sống (2 ở 1vs1, 4 ở Fan Battle). Chết sạch thì giữ khung ở người cuối cùng.
  let _live=fighters.filter(f=>!f.dead);
  if(!_live.length) _live=fighters.slice();
  const A=_live[0], B=_live[_live.length-1];
  // 👻 gom CẢ QUÂN TRIỆU HỒI vào khung ngắm (ma của Scared Dog, lính/tượng/dao...) — nếu chỉ bám fighter thì
  // đám triệu hồi bay ra ngoài khung, không thấy chúng đánh nhau.
  const _pts=_live.map(f=>({x:f.x,y:f.y,s:f.size}));
  for(const g of scaredGhosts) _pts.push({x:g.x,y:g.y,s:g.size});
  for(const arr of _hpSummonArrays()) for(const u of arr){ if(!u.dead&&u.hp>0) _pts.push({x:u.x,y:u.y,s:u.size}); }
  let _x0=Infinity,_y0=Infinity,_x1=-Infinity,_y1=-Infinity;
  for(const p of _pts){ _x0=Math.min(_x0,p.x-p.s); _x1=Math.max(_x1,p.x+p.s); _y0=Math.min(_y0,p.y-p.s); _y1=Math.max(_y1,p.y+p.s); }
  let _gcBig=false;
  for(const f of _live){ const b=_gcCamBox(f); if(!b) continue; _gcBig=true; _x0=Math.min(_x0,b.x0); _x1=Math.max(_x1,b.x1); _y0=Math.min(_y0,b.y0); _y1=Math.max(_y1,b.y1); }
  if(_gcBig){ _x0=Math.min(_x0,0); _x1=Math.max(_x1,W); _y0=Math.min(_y0,0); _y1=Math.max(_y1,H); }   // ôm luôn cả sân → sân nhỏ lại vừa khung, cân 2 bên
  const midX=(_x0+_x1)/2, midY=_cbcCamY((_y0+_y1)/2);   // ⏱️ có Crazed Battle Cat: giữ máy đủ thấp để thấy cổng
  const pad=Math.max(A.size,B.size)*1.1+26;               // chừa lề quanh khối để không ai dính sát mép khung
  const needW=(_x1-_x0)+pad*2, needH=(_y1-_y0)+pad*2;
  let z=Math.min(W/needW, H/needH);
  // 📏 Đo từ video gốc: CHIỀU CAO SÀN của họ gần như đứng yên (382px suốt, chỉ thỉnh thoảng 418) trong khi vị trí
  // trượt rất nhiều → camera họ hầu như KHÔNG đổi zoom, chỉ pan. Zoom nhảy 1.0↔2.4 như bản trước làm viền sàn
  // phình/thu liên tục, sinh cảm giác "thập thò". Nay kẹp zoom trong dải hẹp 1.0–1.28 cho giống.
  // Khung nhìn đã rộng hơn sàn 12% nên zoom phải quanh 1.0: zoom >1 làm khung hẹp hơn sàn → mất viền trái/phải,
  // chỉ còn 2 vạch đen trên/dưới. Video gốc cũng gần như không đổi zoom (đo được sàn cao 382px suốt).
  z=(duoCtx||ffa3Ctx||fanCtx||bossCtx) ? Math.max(0.98, Math.min(1.06, z)) : SOLO_CAM_Z;   // 🎥 (anh 03/12) 1vs1: KHÔNG zoom theo khoảng cách, chỉ trượt như kênh Spenn (đo: cỡ sân đứng yên 736px suốt 8 video)
  if(_gcBig) z=Math.min(z, _gcCamFitZ(_x0,_y0,_x1,_y1));   // 🗿 Gigachad càng to máy càng lùi (sân nhỏ lại trong khung) — cả người luôn lọt khung
  // ⚠️ KHÔNG ghì tâm trong lòng sàn nữa. Ghì lại thì sàn luôn lấp đúng khung hình → viền sàn ĐỨNG IM tuyệt đối,
  // nhìn như camera không hề chạy (đúng lỗi đã gặp). Thả tự do thì khung sàn trượt/tràn mép y như game tham chiếu;
  // phần lộ ra ngoài sàn đã có nền + viền vẽ sẵn trong canvas lo (xem chỗ gọi _camUpdate trong loop()).
  const k=(duoCtx||ffa3Ctx||fanCtx||bossCtx) ? 0.05 : CAM_PAN_K;   // 🎥 1vs1 bám nhanh hơn (anh 03/12: "cam mình bị chậm")
  _camZ+=(z-_camZ)*k; _camX+=(midX-_camX)*k; _camY+=(midY-_camY)*k;
}

function addShake(str,dur){ if(str>screenShake.str){ screenShake={x:0,y:0,dur,str}; } }
