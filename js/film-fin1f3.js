// ⚔️ Meme Lore · FINAL · Part 1 — TRẬN 2: NINJA CAT (Meowkatsuki · Itachi) vs BERSERK CAT (Guts) — ĐẠI LỘ · BẢN 2 (13/11/2026, kịch bản anh duyệt)
//   Kịch bản: prompts/kich-ban/fin1-tran-phu.md mục 2 (skill viet-kich-ban). Anh chê 13/11: "chém nhau mà không có động tác giơ kiếm ra đỡ… làm cẩu thả kinh khủng"
//   + "phần ninja phải linh hoạt cực nhiều tư thế, kamui phải ra sau lưng chém xuống, ber quay lại chém đỡ… xử lý chuẩn".
//   → 32 tư thế GPT (FIN_F3_N_* / FIN_F3_B_*, cùng tỉ lệ trong tấm). MỌI đòn có phản ứng: đỡ (khiên / đỡ trên / đỡ thấp / gạt), né, trúng + bật lùi.
//   Mạch nhân quả: Berserk kéo lê kiếm vào đại lộ → quạ tụ thành Ninja sau lưng → kunai (Berserk dựng kiếm làm khiên) → Ninja nấp sau kunai lao chém → KHOÁ KIẾM, Berserk nhìn thẳng
//   Sharingan (mầm ảo thuật) → hất văng, bổ dọc (Ninja nhảy lùi, mặt đường vỡ, xe lật) → Ninja đáp nóc xe → quét ngang xẻ xe (Ninja dựng kiếm đỡ, văng xuyên kính) → thở →
//   3 nhát (đỡ, đỡ, nhát 3 rạch vai) → Berserk đâm → Mangekyou → xuyên thấu, Kamui nuốt Ninja → xoáy mở TRÊN KHÔNG SAU LƯNG, Ninja lộn ngược CHÉM XUỐNG → Berserk XOAY NGƯỜI CHÉM ĐỠ
//   → Ninja chống tay tiếp đất, tràng 4 đòn đa góc (đỡ trên / đỡ thấp / gạt / trúng ngực) → khựng, Berserk khuỵu → càng mất máu càng điên → 3 nhát bổ, Ninja đỡ từng nhát trượt lùi cày rãnh
//   → gồng kiếm, LƯỚT QUA NHAU → kiếm gãy, đứt người, cả dãy nhà xẻ ngang → hoá quạ: ảo thuật từ lúc khoá kiếm → trời đỏ, 2 mắt Sharingan → Berserk hú, chém vỡ ảo cảnh → công viên trận kế.
(function(){
  if(!window.CineKit || CineKit.films.fin1f3) return;
  const BASE=((document.currentScript&&document.currentScript.src)||'js/film-fin1f3.js').replace(/film-[^\/]*$/,''), V=window.GAME_VERSION?'?v='+GAME_VERSION.build:'';
  for(const [g,f] of [['PIXI_FILTERS_GLSL','vendor/pixi-filters/glsl.js'],['Fin1City','fin1-city.js'],['Fin1Fight','fin1-fight.js'],['Fin1Anime','fin1-anime.js']]) if(!window[g]){ try{ const x=new XMLHttpRequest(); x.open('GET',BASE+f+V,false); x.send(); (0,eval)(x.responseText); }catch(e){} }
  const K=CineKit, {seg,lerp,clamp,hash}=K, E=K.EASE, eout=E.eout, ein=E.ein, eio=E.eio, C=K.cam, W=window.Fin1Fight, TAU=Math.PI*2;
  const FX=()=>window.CineKitFx;
  const T={ walk:0.3, crow:3.0, gather:4.0, formed:5.4, draw:6.6, kun:8.4, leap:9.15, clash:9.6, gen:10.1, genE:10.9, off:11.4, wind:11.9, slam:12.6, perch:13.0, sweep:14.0, glass:14.5,
    out:15.0, c0:16.4, c1:17.0, c2:17.6, c3:18.2, thr:19.3, eye:19.4, hit60:20.1, kam:20.4, emerge:21.4, turnB:21.85, plant:22.5, f1:23.0, f2:23.45, f3:23.8, f4:24.65,
    pause:25.0, kneel:25.3, rage:26.6, blitz:28.4, fr1:33.0, fr2:33.8, fr3:34.6, charge:35.1, read:35.6, cut:36.3 };   // (23/11) chèn 4s ĐỐI KHÁNG SIÊU TỐC (blitz) sau tiếng gầm → các mốc sau lùi 4s
  T.crows=T.cut+3.4; T.eye2=T.cut+4.6; T.howl=T.cut+6.8; T.brk=T.cut+8.6; T.fall=T.cut+8.8; T.DUR=T.cut+10.4;
  T.arc=1e9; T.stab=1e9; T.turn=1e9; T.ripo=1e9; T.lock=T.clash; T.land=T.perch;   // mốc của bản cũ không còn dùng (giữ tên cho các hàm dùng chung)
  const H=120;
  const NCX=-140, BCX=-540;   // sau nhát lướt qua nhau: Ninja PHẢI, Berserk TRÁI, quay lưng vào nhau
  const TB=0.42, TSPLIT=0.62, TBLD=1.4;
  const BLD_CUT=[-1800,-1250,-700,-150,400,950,1500];
  const CITY=Fin1City({seed:3, fog0:200, fogR:2600, fogMax:0.62, collapse:BLD_CUT.map((x,i)=>({x,z:1500+250*(i%2),t:T.cut+TBLD+0.04*i,r:520,v:9000}))});
  const TH_GENJ=Object.assign({},CITY.TH_RISE,{sky:['#3a0000','#a00606','#ff2414'],fog:'110,4,4',fogRGB:[110,4,4],ground:['70,8,8','58,6,6','24,2,2'],bld:b=>[26+6*b.hue,4,6],
    pano:Object.assign({},CITY.TH_RISE.pano,{glow:'255,40,20'}),tex:Object.assign({},CITY.TH_RISE.tex,{tint:[120,24,22]})});
  const theme=t=>(t>=T.eye2&&t<T.fall)?TH_GENJ:(t>=T.rage)?CITY.TH_RISE:CITY.TH_NIGHT;
  // ───────── ẢNH ─────────  bộ đứng 5 góc (N0/B0 → views) + 32 tư thế GPT 13/11 (vẽ quay TRÁI trừ KNOCK / TUMBLE / CHOP2 quay PHẢI)
  const P3=n=>'assets/img/cine/FIN_F3_'+n+'.png';
  const IMG={ N0:'assets/img/cine/FIN_AKA_NINJA.png', NVF:P3('NV_front'), NVQ:P3('NV_q3f'), NVS:P3('NV_side'), NVQB:P3('NV_q3b'), NVB:P3('NV_back'),
    BVF:P3('BV_front'), BVQ:P3('BV_q3f'), BVS:P3('BV_side'), BVQB:P3('BV_q3b'), BVB:P3('BV_back'), NS:P3('NINJA_SLASH'), B0:P3('BK_GUARD'), BH:P3('BK_HOWL'),
    NJS:'assets/img/ninjacat/NJ_SHARINGAN.webp', ...window.FIN1_CITY_IMGS };
  const NPOSE=['DRAW','THROW','LEAP','DODGE','CROUCH','BLOCK','KNOCK','HSLASH','UPSLASH','STAB','DIVE','TUMBLE','PLANT','FLIP','SLIDE','SPRING'], BPOSE=['DRAG','SHOULDER','SHIELD','OVERHEAD','SWEEP','GUARDHI','GUARDLO','THRUST','PARRY','HITSH','HITCH','TURN','KNEEL','CHARGE','CHOP2','CHOP3'];
  const PH={"N_DRAW":642,"N_THROW":563,"N_LEAP":650,"N_DODGE":468,"N_CROUCH":485,"N_BLOCK":675,"N_KNOCK":460,"N_HSLASH":569,"N_UPSLASH":638,"N_STAB":477,"N_DIVE":650,"N_TUMBLE":554,"N_PLANT":411,"N_FLIP":407,"N_SLIDE":395,"N_SPRING":638,
    "B_DRAG":293,"B_SHOULDER":422,"B_SHIELD":351,"B_OVERHEAD":502,"B_SWEEP":296,"B_GUARDHI":339,"B_GUARDLO":356,"B_THRUST":286,"B_PARRY":382,"B_HITSH":437,"B_HITCH":376,"B_TURN":512,"B_KNEEL":360,"B_CHARGE":348,"B_CHOP2":431,"B_CHOP3":365};   // chiều cao ảnh (cùng tỉ lệ trong tấm)
  const DIR={N0:-1,NS:-1,B0:-1,BH:-1}, HT={N0:H*1.12,NS:H*1.02,B0:H*1.32,BH:H*1.12};
  // (13/11 anh chê "size không đồng nhất khi đối kháng"): tấm GPT thứ 2 vẽ người NHỎ hơn tấm 1 (~0.83 Ninja, ~1.06 Berserk — đo cùng kiểu đứng tấn) → quy về cùng cỡ thân
  const SHEET2=new Set(['UPSLASH','STAB','DIVE','TUMBLE','PLANT','FLIP','SLIDE','SPRING','PARRY','HITSH','HITCH','TURN','KNEEL','CHARGE','CHOP2','CHOP3']);
  for(const n of NPOSE){ IMG['N_'+n]=P3('N_'+n); DIR['N_'+n]=(n==='KNOCK'||n==='TUMBLE')?1:-1; HT['N_'+n]=H*1.12*PH['N_'+n]/640*(SHEET2.has(n)?1.2:1); }
  for(const n of BPOSE){ IMG['B_'+n]=P3('B_'+n); DIR['B_'+n]=n==='CHOP2'?1:-1; HT['B_'+n]=H*1.32*PH['B_'+n]/420*(SHEET2.has(n)?0.94:1); }
  const pick=(F,k)=>{ const im=F.I[k]; return (im&&im.complete&&im.naturalWidth)?k:(k[0]==='N'?'N0':'B0'); };
  // ───────── VẬT TRÊN ĐƯỜNG ─────────  xe 1 (bị cú bổ hất lật, rồi bị nhát quét xẻ đôi) · xe 2 bên trái (Ninja đáp lên lúc khựng) · kính cửa hàng · cột đèn (quạ đậu)
  const CAR1={x0:270,x1:500,z0:-90,z1:20}, CAR2={x0:-780,x1:-560,z0:-80,z1:30}, PANE={x:760,x0:600,x1:920,z:1092,y1:250}, LAMP=[330,-200];
  // ───────── BIÊN ĐẠO: [giây, x, ảnh, kiểu chuyển, nhoè, z, y] ─────────  Berserk TRÁI · Ninja PHẢI (đổi bên sau Kamui, đổi lại sau nhát lướt qua nhau)
  const NK=[[0,250,'N0',0,0,0,0],[T.draw,250,'N_DRAW'],[T.kun-0.3,250,'N0'],[T.kun,250,'N_THROW'],[T.leap-0.25,250,'N_THROW'],
    [T.leap,40,'N_LEAP','eout',0,0,170],[T.clash,-50,'N_LEAP','ein',1,0,40],[T.clash+0.06,-50,'N_HSLASH',0,0,0,0],[T.off,-45,'N_HSLASH'],[T.off+0.4,120,'N_CROUCH','back'],   // lao chém từ trên → khoá kiếm → bị hất văng
    [T.wind,120,'N0'],[T.slam-0.3,120,'N0'],[T.slam-0.05,260,'N_DODGE','eout',0,0,130],[T.perch,385,'N_CROUCH','ein',0,0,96],                                        // thấy kiếm giơ cao → nhảy lùi, đáp nóc xe lật
    [T.sweep-0.12,385,'N_CROUCH',0,0,0,96],[T.sweep-0.06,385,'N_BLOCK',0,0,0,96],[T.sweep+0.08,405,'N_BLOCK',0,0,0,96],[T.sweep+0.12,430,'N_KNOCK',0,0,40,110],[T.glass,PANE.x,'N_KNOCK','eout',1,PANE.z-10,90],[T.glass+0.25,PANE.x+20,'N_KNOCK','eout',0,PANE.z+90,30],   // dựng kiếm đỡ nhát quét → văng xuyên kính
    [T.out,PANE.x,'N_CROUCH',0,0,PANE.z-20,0],[T.out+0.2,740,'N_LEAP','eout',1,1010,110],[T.out+0.45,720,'N_CROUCH','ein',0,900,0],[T.out+0.75,716,'N0','eout',0,890,0],[T.c0,712,'N0','lin',0,885,0],   // (23/11 anh: đang đi bộ ra trông lỗi) ngồi thụp trong tiệm → BẬT NHẢY vọt qua ô kính vỡ → đáp đất → đứng dậy
    [T.c1-0.14,110,'N_HSLASH',0,0,0,0],[T.c1+0.22,105,'N_HSLASH'],[T.c2-0.16,100,'N_UPSLASH'],[T.c2+0.2,100,'N_UPSLASH'],[T.c3-0.14,90,'N_STAB'],[T.c3+0.3,70,'N_STAB','eout'],[T.thr,140,'N0','eio'],[T.hit60,140,'N0'],
    [T.emerge,-170,'N_DIVE',0,0,0,250],[T.turnB,-30,'N_DIVE','ein',1,0,110],[T.turnB+0.05,-30,'N_TUMBLE',0,0,0,130],[T.plant-0.05,-320,'N_TUMBLE','eout',0,0,40],[T.plant,-330,'N_PLANT','ein',0,0,0],   // xoáy nhả ra TRÊN KHÔNG sau lưng → lộn ngược chém xuống → bị hất lộn → chống 1 tay
    [T.f1-0.32,-330,'N_PLANT'],[T.f1-0.3,-200,'N_FLIP','eout',1,0,150],[T.f1,0,'N_FLIP',0,0,0,200],[T.f1+0.25,-170,'N_CROUCH','ein',0,0,0],               // ① lộn qua đầu chém xuống
    [T.f2-0.14,-170,'N_SLIDE','eout',1],[T.f2,-40,'N_SLIDE'],[T.f2+0.15,-60,'N_SLIDE'],                                                                      // ② trượt sát đất chém ngang gối
    [T.f3-0.12,-70,'N_STAB'],[T.f3,-25,'N_STAB','eout',1],[T.f3+0.2,-60,'N_STAB','eout'],                                                                    // ③ vòng sang đâm sườn
    [T.f4-0.42,-60,'N_SPRING',0,0,0,0],[T.f4-0.2,-60,'N_SPRING','eout',0,0,200],[T.f4,-5,'N_LEAP','ein',1,0,90],[T.f4+0.28,-130,'N_CROUCH','eout',0,0,0],      // ④ đạp lên bản kiếm bật cao → chém chéo xuống trúng ngực
    [T.pause+0.45,-650,'N_CROUCH','eio',0,0,96],[T.fr1-0.6,-650,'N_CROUCH',0,0,0,96],[T.fr1-0.3,-380,'N_BLOCK','eout',0,0,0],                                  // khựng trên nóc xe 2 → nhảy xuống đỡ
    [T.fr1,-380,'N_BLOCK'],[T.fr1+0.3,-405,'N_BLOCK','eout'],[T.fr2,-405,'N_BLOCK'],[T.fr2+0.3,-425,'N_BLOCK','eout'],[T.fr3,-425,'N_BLOCK'],[T.fr3+0.35,-440,'N_BLOCK','eout'],   // đỡ từng nhát, trượt lùi xa dần
    [T.charge,-440,'N0'],[T.cut-0.3,-440,'NS'],[T.cut,NCX,'NS','ein',1],[T.DUR,NCX,'NS']];
  const BK=[[0,-200,'B_SHOULDER',0,0,0,0],[T.formed-0.1,-200,'B_SHOULDER'],[T.formed,-200,'B0'],[T.formed+0.6,-200,'B_SHOULDER'],
    [T.kun-0.12,-200,'B_SHIELD'],[T.kun+0.6,-200,'B_SHIELD'],[T.leap,-200,'B_GUARDHI'],[T.clash+0.2,-185,'B_GUARDHI','back'],[T.off-0.05,-185,'B_GUARDHI'],[T.off,-170,'B_SWEEP','eout'],[T.off+0.35,-150,'B0'],
    [T.wind,-150,'B_OVERHEAD'],[T.slam-0.12,-120,'B_OVERHEAD','eout'],[T.slam,-60,'B_CHOP3','ein',1],[T.slam+0.55,-60,'B_CHOP3'],
    [T.sweep-0.45,-20,'B_CHARGE','eout'],[T.sweep-0.1,150,'B_CHARGE','ein',1],[T.sweep,190,'B_SWEEP'],[T.sweep+0.6,190,'B_SWEEP'],[T.out,190,'B0'],[T.c0,20,'B0','eio'],
    [T.c1-0.1,20,'B_PARRY'],[T.c1+0.2,15,'B_PARRY','eout'],[T.c2-0.1,15,'B_GUARDLO'],[T.c2+0.2,10,'B_GUARDLO','eout'],[T.c3-0.05,10,'B_GUARDHI'],[T.c3+0.05,0,'B_HITSH','eout'],[T.c3+0.8,-30,'B_HITSH','back'],
    [T.thr,-30,'B_CHARGE'],[T.hit60-0.1,-20,'B_CHARGE'],[T.hit60,60,'B_THRUST','ein',1],[T.emerge-0.3,60,'B_THRUST'],[T.emerge-0.2,60,'B0'],
    [T.turnB-0.25,60,'B_TURN'],[T.turnB+0.4,60,'B_TURN'],[T.turnB+0.5,40,'B0'],
    [T.f1-0.1,40,'B_GUARDHI'],[T.f1+0.15,40,'B_GUARDHI'],[T.f2-0.1,40,'B_GUARDLO'],[T.f2+0.15,40,'B_GUARDLO'],[T.f3-0.1,40,'B_PARRY'],[T.f3+0.15,40,'B_PARRY'],[T.f4-0.05,40,'B_GUARDHI'],[T.f4,40,'B_HITCH'],[T.f4+0.4,60,'B_HITCH','back'],
    [T.kneel,60,'B_KNEEL'],[T.rage+0.6,60,'B_KNEEL'],[T.rage+0.7,60,'BH'],[T.fr1-0.6,60,'BH'],
    [T.fr1-0.4,-60,'B_OVERHEAD','eout'],[T.fr1,-140,'B_CHOP3','ein',1],[T.fr2-0.3,-140,'B_OVERHEAD'],[T.fr2,-160,'B_CHOP2','ein',1],[T.fr3-0.3,-160,'B_OVERHEAD'],[T.fr3,-180,'B_CHOP3','ein',1],
    [T.charge,-180,'B_CHARGE'],[T.cut-0.3,-180,'B_CHARGE'],[T.cut,BCX,'B_SWEEP','ein',1],[T.cut+1.2,BCX,'B_SWEEP'],[T.howl-0.4,-300,'B0','eio'],[T.howl,-300,'BH'],[T.brk-0.25,-300,'B_OVERHEAD','eout'],[T.brk,-300,'B_CHOP3','ein',1],[T.DUR,-300,'B_CHOP3']];
  const hs=W.hstop([[T.clash,0.2],[T.slam,0.12],[T.sweep,0.14],[T.c3,0.12],[T.turnB,0.2],[T.f4,0.14],[T.fr3,0.14],[T.cut,0.22],[T.brk,0.14]]);
  const RAGE=[[T.c3,0.25],[T.f4,0.5],[T.rage,1.0],[T.howl,1.6]];
  const rageK=t=>{ let k=0; for(const [a,v] of RAGE) if(t>=a) k=v; return k; };
  // Ninja: hiện dần khi bầy quạ tụ lại · co vào xoáy Kamui rồi nở ra từ xoáy trên không · ẩn trong cửa hàng sau khi văng xuyên kính
  const ninjaS=t=>{ if(t<T.gather+0.6) return 0; if(t<T.formed) return eout(seg(t,T.gather+0.6,T.formed));
    if(t>=T.glass+0.3&&t<T.out) return 0;
    if(t>=T.kam&&t<T.emerge-0.2) return 1-ein(seg(t,T.kam,T.kam+0.45)); if(t>=T.emerge-0.2&&t<T.emerge+0.1) return eout(seg(t,T.emerge-0.2,T.emerge+0.1)); return 1; };
  const bkS=t=>t<0.6?eout(seg(t,0.15,0.6)):1;   // bước ra từ cột sáng đỏ
  // ───────── MÁY QUAY ─────────  máy luôn PHÍA TRƯỚC trục 2 người (yaw −40…40): ai bên trái vẫn bên trái
  const TIGHT=a=>(a&&a.dist>=480&&a.dist<=1100)?Object.assign({},a,{dist:a.dist*0.8}):a;   // (23/11 anh: meme bé quá ở khung toàn) kéo máy gần lại 20% cho mọi khung toàn
  const S=(t0,t1,a,b,ease)=>{ b=b||a; const ok=TIGHT(a)!==a&&TIGHT(b)!==b;   // chỉ kéo gần khi CẢ đầu lẫn cuối shot đều là khung toàn (tránh máy giật cỡ giữa shot)
    return {t0,t1,a:ok?TIGHT(a):a,b:ok?TIGHT(b):b,ease:ease||'eio'}; };
  const shots=W.cutify(C.seq([
    S(0,T.crow,{tx:-200,ty:100,tz:0,dist:360,yaw:12,pitch:-5,fov:48},{tx:-200,ty:100,tz:0,dist:342,yaw:12,pitch:-5,fov:48},'lin'),
    S(T.crow,T.gather,{tx:LAMP[0],ty:300,tz:LAMP[1],dist:300,yaw:-14,pitch:-8,fov:46},{tx:LAMP[0],ty:300,tz:LAMP[1],dist:280,yaw:-14,pitch:-8,fov:46},'lin'),   // (anh 12/12 gắn lại) cận quạ đậu cột đèn kêu   // (16/11) trung cảnh: Berserk đứng yên trong cột sáng đỏ, vác đại kiếm
    S(T.gather,T.formed,{tx:25,ty:110,tz:0,dist:620,yaw:-4,pitch:-2,fov:50},{tx:25,ty:110,tz:0,dist:595,yaw:-4,pitch:-2,fov:50},'lin'),   // toàn: bầy quạ sà xuống tụ lại SAU LƯNG Berserk thành Ninja
    ...C.pushIn(T.formed,{d:T.draw-T.formed,tx:-200,ty:96,tz:0,dist:260,dist1:235,yaw:24,pitch:-5,fov:42,ox:-0.12}),                                                  // 4 đối mặt: Berserk vác đại kiếm lên vai
    ...C.pushIn(T.draw,{d:T.kun-T.draw,tx:250,ty:100,tz:0,dist:260,dist1:235,yaw:-24,pitch:-5,fov:42,ox:0.12}),                                                       // 5 đối mặt: Ninja rút Kusanagi
    S(T.kun,T.leap-0.15,{tx:20,ty:95,tz:0,dist:640,yaw:-4,pitch:2,fov:48},{tx:10,ty:95,tz:0,dist:620,yaw:-4,pitch:2,fov:48},'lin'),                                     // 6 kunai → Berserk dựng đại kiếm làm khiên, 3 tia lửa
    S(T.leap-0.15,T.gen,{tx:-20,ty:110,tz:0,dist:620,yaw:-6,pitch:2,fov:48},{tx:-110,ty:100,tz:0,dist:360,yaw:-4,pitch:2,fov:48},'brake'),                             // 7 nấp sau kunai lao chém từ trên → Berserk đỡ trên: KHOÁ KIẾM
    S(T.gen,T.genE,{tx:-60,ty:110,tz:0,dist:120,yaw:-20,pitch:0,fov:40}),                                                                                             // 8 (cực cận Sharingan vẽ ở screen) — Berserk nhìn thẳng vào: mầm ảo thuật
    S(T.genE,T.wind,{tx:-80,ty:95,tz:0,dist:420,yaw:6,pitch:2,fov:48},{tx:0,ty:95,tz:0,dist:460,yaw:4,pitch:2,fov:48},'lin'),                                          // 9 Berserk hất văng Ninja bằng sức thô
    S(T.wind,T.perch+0.35,{tx:120,ty:30,tz:-60,dist:1000,yaw:-16,pitch:30,fov:50},{tx:160,ty:30,tz:-60,dist:960,yaw:-14,pitch:30,fov:50},'lin'),                       // 10 góc cao chéo: bổ dọc → Ninja nhảy lùi, đường vỡ hố, xe lật, Ninja đáp nóc xe
    S(T.perch+0.35,T.sweep+0.15,{tx:280,ty:110,tz:0,dist:760,yaw:-8,pitch:3,fov:50},{tx:300,ty:110,tz:0,dist:740,yaw:-8,pitch:3,fov:50},'lin'),
    S(T.sweep+0.15,T.glass+0.35,{tx:660,ty:120,tz:760,dist:700,yaw:-50,pitch:2,fov:50},{tx:670,ty:120,tz:770,dist:680,yaw:-50,pitch:2,fov:50},'lin'),   // (23/11 anh: cảnh văng vào tường lỗi) CẮT sang góc tĩnh chéo trước cửa hàng: Ninja văng ngang khung đập vỡ kính                     // 11 quét ngang xẻ đôi xe → Ninja dựng kiếm đỡ → văng xuyên kính cửa hàng
    S(T.glass+0.35,T.c0,{tx:760,ty:115,tz:900,dist:520,yaw:-14,pitch:0,fov:48},{tx:690,ty:110,tz:600,dist:500,yaw:-14,pitch:0,fov:48},'lin'),                              // 12 THỞ: kính rơi lả tả, Ninja BẬT NHẢY ra đáp xuống phố (23/11)
    S(T.c0,T.eye,{tx:180,ty:92,tz:0,dist:560,yaw:-6,pitch:2,fov:48},{tx:50,ty:92,tz:0,dist:500,yaw:-6,pitch:2,fov:48},'lin'),                                          // 13 1 shot ngang: 3 nhát — đỡ, đỡ, nhát 3 rạch vai; Berserk lấy đà đâm
    S(T.eye,T.hit60-0.15,{tx:140,ty:110,tz:0,dist:150,yaw:-20,pitch:0,fov:40}),                                                                                       // 14 (cực cận Mangekyou vẽ ở screen) — kích hoạt TRƯỚC khi đòn tới
    S(T.hit60-0.15,T.emerge,{tx:90,ty:100,tz:0,dist:560,yaw:-4,pitch:2,fov:48},{tx:70,ty:100,tz:0,dist:520,yaw:-2,pitch:2,fov:48},'lin'),                              // 15 đại kiếm XUYÊN qua Ninja, Kamui nuốt Ninja, Berserk ngơ ngác
    S(T.emerge,T.plant+0.2,{tx:-60,ty:170,tz:0,dist:520,yaw:24,pitch:-18,fov:52},{tx:-140,ty:120,tz:0,dist:560,yaw:20,pitch:-12,fov:52},'lin'),                        // 16 góc thấp sau lưng Berserk: xoáy mở TRÊN KHÔNG, Ninja lộn ngược chém xuống → Berserk XOAY NGƯỜI chém đỡ → Ninja lộn ra, chống tay
    S(T.plant+0.2,T.f1+0.1,{tx:0,ty:190,tz:0,dist:520,yaw:-10,pitch:26,fov:54}),                                                                                      // 17 combo cao: lộn qua đầu chém — đỡ trên
    S(T.f1+0.1,T.f2+0.05,{tx:-30,ty:30,tz:0,dist:360,yaw:12,pitch:-6,fov:56}),                                                                                        // 18 combo sát đất: trượt chém ngang gối — cắm kiếm đỡ thấp
    S(T.f2+0.05,T.f3+0.05,{tx:0,ty:95,tz:0,dist:330,yaw:-30,pitch:2,fov:54}),                                                                                         // 19 combo nghiêng: đâm sườn — gạt
    S(T.f3+0.05,T.pause+0.4,{tx:-20,ty:150,tz:0,dist:480,yaw:-12,pitch:-16,fov:52},{tx:-30,ty:110,tz:0,dist:520,yaw:-12,pitch:-10,fov:52},'lin'),                      // 20 góc giun: đạp kiếm bật cao → chém chéo trúng ngực
    S(T.pause+0.4,T.rage,{tx:-300,ty:120,tz:0,dist:780,yaw:-8,pitch:3,fov:50},{tx:-300,ty:120,tz:0,dist:740,yaw:-8,pitch:3,fov:50},'lin'),                          // 21 KHỰNG: Ninja trên nóc xe 2, Berserk khuỵu, máu nhỏ giọt
    S(T.rage,T.blitz,{tx:60,ty:135,tz:0,dist:290,yaw:24,pitch:-28,fov:52},{tx:60,ty:140,tz:0,dist:250,yaw:26,pitch:-30,fov:52},'lin'),                                // 22 góc giun: lửa đỏ bốc từ chân, Berserk ngẩng lên gầm
    S(T.blitz,T.fr1-0.6,{tx:0,ty:100,tz:0,dist:600,yaw:0,pitch:0,fov:50}),   // ⚡ đối kháng siêu tốc: vẽ 2D toàn khung (blitz), máy 3D không dùng
    S(T.fr1-0.6,T.fr3+0.45,{tx:-200,ty:92,tz:0,dist:560,yaw:-4,pitch:2,fov:50},{tx:-330,ty:92,tz:0,dist:540,yaw:-4,pitch:2,fov:50},'lin'),
    S(T.fr3+0.45,(T.fr3+0.85),{tx:-180,ty:85,tz:0,dist:520,yaw:18,pitch:-12,fov:48},{tx:-180,ty:95,tz:0,dist:250,yaw:20,pitch:-14,fov:46},'ein'),   // (16/11) ZOOM CHẬM vào Berserk từ góc thấp…
    S((T.fr3+0.85),(T.fr3+0.85)+0.3,{tx:-260,ty:50,tz:0,dist:620,yaw:8,pitch:14,fov:52}),   // …GIẬM MẠNH: đất vỡ toả từ chân, sóng chấn, rung                              // 23 1 shot ngang lùi theo Ninja: 3 nhát bổ, Ninja đỡ từng nhát, cày rãnh
    S((T.fr3+0.85)+0.3,(T.fr3+0.85)+0.3001,{tx:-310,ty:40,tz:0,dist:560,yaw:4,pitch:16,fov:50},{tx:-310,ty:40,tz:0,dist:535,yaw:4,pitch:16,fov:50},'lin'),                                // 24 (16/11) góc thấp rộng: CẢ 2 VẬN LỰC — đất nứt toả từ chân, đá nổi lên lơ lửng
    S((T.fr3+0.85)+0.3001,T.cut-0.3,{tx:-185,ty:118,tz:0,dist:95,yaw:22,pitch:-2,fov:40,ox:-0.06},{tx:-185,ty:118,tz:0,dist:85,yaw:22,pitch:-2,fov:40,ox:-0.06},'lin'),            // 25 ĐẶC TẢ mắt Berserk loé đỏ
    S(T.cut-0.3,T.cut+0.32,{tx:-340,ty:150,tz:120,dist:760,yaw:-6,pitch:2,fov:56},{tx:-340,ty:150,tz:120,dist:730,yaw:-6,pitch:2,fov:56}),   // (12/11) LƯỚT QUA NHAU (2 vệt, loé ở điểm giao) → hiện ra quay lưng vào nhau, KHỰNG
    S(T.cut+0.32,T.cut+1.4,{tx:NCX,ty:105,tz:0,dist:300,yaw:-14,pitch:0,fov:46,ox:0.1},{tx:NCX,ty:100,tz:0,dist:275,yaw:-14,pitch:0,fov:46,ox:0.1},'lin'),   // cận Ninja: MŨI KIẾM GÃY văng xoay · vạch sáng hiện ngang người → nửa trên trượt
    S(T.cut+1.4,T.cut+2.2,{tx:-340,ty:420,tz:600,dist:2300,yaw:-6,pitch:10,fov:58},{tx:-340,ty:440,tz:600,dist:2200,yaw:-6,pitch:10,fov:58},'lin'),   // toàn cao: CẢ DÃY NHÀ 2 bên đường bị xẻ ngang, đổ sập     // toàn: nhát chém xẻ đôi Ninja + toà nhà phía sau
    S(T.cut+2.2,T.crows,{tx:NCX-10,ty:70,tz:0,dist:320,yaw:-30,pitch:-8,roll:5,fov:50},{tx:NCX-15,ty:62,tz:0,dist:290,yaw:-32,pitch:-8,roll:6,fov:50},'lin'),   // 2 nửa người nằm trên đường — lặng
    S(T.crows,T.eye2,{tx:-380,ty:180,tz:0,dist:720,yaw:-20,pitch:-14,fov:58},{tx:-380,ty:420,tz:0,dist:640,yaw:-20,pitch:-34,fov:60}),         // 2 nửa hoá BẦY QUẠ bay vút lên trời (máy ngước theo)
    S(T.eye2,T.howl,{tx:-392,ty:420,tz:0,dist:620,yaw:-10,pitch:-46,fov:64},{tx:-392,ty:440,tz:0,dist:590,yaw:-10,pitch:-48,fov:64},'lin'),   // THẾ GIỚI ẢO THUẬT: trời đỏ, 2 mắt Sharingan, quạ lượn
    S(T.howl,T.brk-0.25,{tx:-300,ty:135,tz:0,dist:300,yaw:20,pitch:-30,fov:54},{tx:-300,ty:140,tz:0,dist:260,yaw:22,pitch:-32,fov:54},'lin'),   // góc giun: Berserk HÚ lên, hào quang bùng
    S(T.brk-0.25,T.DUR,{tx:-300,ty:105,tz:0,dist:520,yaw:-14,pitch:0,fov:50}) ]),{keep:[[T.fr3+0.45,T.fr3+0.85]]});   // giữ cú zoom chậm                                                           // chém vỡ ảo cảnh (máy ĐỨNG YÊN, không nghiêng — mảnh kính dời theo máy này)
  // ═════════ KẾT DANG DỞ + CHUYỂN TRẬN (anh biên đạo 11/11) ═════════
  //   Berserk BẮT ĐƯỢC GÓC → chém đứt đôi Ninja cùng 1 toà nhà → 2 nửa rơi xuống thì MẮT SHARINGAN hiện phủ kín bầu trời (dính ẢO THUẬT)
  //   → 2 nửa hoá BẦY QUẠ bay khắp nơi → Berserk HÚ lên bùng hào quang → chém VỠ TAN ảo cảnh thành mảnh kính → sau lớp kính là TRẬN KHÁC (fin1f2: Bat vs Pop + Huh).
  //   Mảnh kính = def.panels: mỗi mảnh 1 ô vẽ lại thế giới ĐÔNG CỨNG ở khung vỡ, dời theo mảnh rơi; ô nền vẽ cảnh mở đầu của fin1f2 (cùng máy quay shot đầu fin1f2 → nối liền).
  const NVIEW={front:'NVF',q3f:'NVQ',side:'NVS',q3b:'NVQB',back:'NVB'}, BVIEW={front:'BVF',q3f:'BVQ',side:'BVS',q3b:'BVQB',back:'BVB'};   // Berserk vác đại kiếm 5 góc (vẽ quay TRÁI)   // 🎥 Ninja đứng thủ 5 góc (vẽ quay TRÁI)
  const CUT_ANG=-0.42;   // đường chém chéo trên màn hình (rad)
  function halves(F,t){ if(t<T.cut||t>=T.crows+0.25) return; const key=pick(F,'NS'), c=K.prep(F.I[key]); if(!c) return; const x=NCX, z=0, P=K.proj(F.B,x,0,z); if(!P) return;
    const h=HT.NS*P.s, w=h*c.sw/c.sh, cx=P.x, cy=P.y-h*0.55, u=seg(t,T.cut+TSPLIT,T.cut+TSPLIT+0.9), fade=1-seg(t,T.crows,T.crows+0.22), lineK=seg(t,T.cut+TB+0.05,T.cut+TSPLIT), broke=t>=T.cut+TB;
    const r=F.B.r, flip=r[0]>0;   // (12/11) mặt nhìn về phía vừa LAO TỚI (phải) — quay lưng với Berserk
    const dx=Math.cos(CUT_ANG), dy=Math.sin(CUT_ANG), nx=-dy, ny=dx;   // pháp tuyến đường chém
    const IX=ix=>P.x-w/2+(ix-c.sx)/c.sw*w, IY=iy=>P.y-h+(iy-c.sy)/c.sh*h, TIP=[IX(0),IY(196),IX(125),IY(252)];   // vùng mũi kiếm (ngoài thân áo → cắt gọn)
    F.list.push({d:P.d-2, fn:()=>{ const g=F.g;
      for(const side of [1,-1]){ g.save(); g.globalAlpha=fade;
        const mv=side>0?{x:-dx*h*0.75*eout(u), y:-dy*h*0.2*eout(u)+Math.min(h*0.5,h*1.4*u*u), rot:-0.4*eout(u)}:{x:dx*h*0.12*u, y:Math.min(h*0.08,h*0.3*u*u), rot:0.16*ein(u)};   // nửa trên TRƯỢT theo đường chém rồi rơi đáp đất · nửa dưới nghiêng đổ
        g.translate(cx+mv.x,cy+mv.y); g.rotate(mv.rot); g.translate(-cx,-cy);
        g.beginPath(); const L=Math.max(w,h)*2; g.moveTo(cx-dx*L,cy-dy*L); g.lineTo(cx+dx*L,cy+dy*L); g.lineTo(cx+dx*L-side*nx*L,cy+dy*L-side*ny*L); g.lineTo(cx-dx*L-side*nx*L,cy-dy*L-side*ny*L); g.closePath(); g.clip();
        if(flip){ g.translate(P.x,0); g.scale(-1,1); g.translate(-P.x,0); }
        if(broke){ g.beginPath(); g.rect(-1e5,-1e5,2e5,2e5); g.rect(TIP[0],TIP[1],TIP[2]-TIP[0],TIP[3]-TIP[1]); g.clip('evenodd'); }   // mũi kiếm đã gãy văng đi
        g.drawImage(c.src,c.sx,c.sy,c.sw,c.sh,P.x-w/2,P.y-h,w,h);
        if(flip){ g.translate(P.x,0); g.scale(-1,1); g.translate(-P.x,0); }
        g.globalCompositeOperation='lighter'; g.globalAlpha=fade*lineK; g.strokeStyle=`rgba(255,235,225,${0.9*(1-0.6*u)})`; g.lineWidth=Math.max(2,h*0.018); g.beginPath(); g.moveTo(cx-dx*w*0.7,cy-dy*w*0.7); g.lineTo(cx+dx*w*0.7,cy+dy*w*0.7); g.stroke();   // mép chém sáng
        g.strokeStyle=`rgba(255,90,70,${0.4*(1-0.6*u)})`; g.lineWidth=Math.max(5,h*0.05); g.stroke();
        g.restore(); }
      // 🗡️ MŨI KIẾM GÃY: văng lên xoay tít rồi rơi cắm xuống đường
      if(broke){ const v=t-T.cut-TB, gy=P.y; g.save(); if(flip){ g.translate(P.x,0); g.scale(-1,1); g.translate(-P.x,0); }
        const tw=TIP[2]-TIP[0], th=TIP[3]-TIP[1], fall=Math.min(1,v/0.9), cx0=TIP[0]+tw/2, cy0=TIP[1]+th/2, px=cx0-h*0.55*fall, py=Math.min(gy-th*0.2, cy0-h*0.9*v+h*2.2*v*v);
        g.translate(px,py); g.rotate(py>=gy-th*0.2-0.5?-1.1:-v*11); g.globalAlpha=fade; g.drawImage(c.src,c.sx+(0-c.sx),196,125,56,-tw/2,-th/2,tw,th); g.restore(); }
      if(u>0&&u<0.5){ g.save(); g.globalCompositeOperation='lighter'; g.globalAlpha=(1-u*2)*fade; g.strokeStyle='#ffe8e0'; g.lineWidth=Math.max(2,h*0.02); g.beginPath(); g.moveTo(cx-dx*w,cy-dy*w); g.lineTo(cx+dx*w,cy+dy*w); g.stroke(); g.restore(); } }}); }
  // 🐦‍⬛ bầy quạ (ảo thuật Itachi): nổ ra từ 2 nửa người, vỗ cánh bay tán loạn khắp nơi, có con lao thẳng vào máy; lông vũ đen rơi lả tả
  const CROWS=Array.from({length:70},(_,i)=>{ const a=hash(i*3.1)*TAU, sp=200+420*hash(i*7.3); return {x0:NCX+(hash(i*1.9)-0.5)*40, y0:40+90*hash(i*2.7), vx:Math.cos(a)*sp, vy:420+700*hash(i*5.7), vz:Math.sin(a)*sp-(i%7===0?350:0), s:22+26*hash(i*9.1), ph:hash(i*4.4)*TAU}; });
  function crows(F,t){ if(t<T.crows||t>T.brk+1.2) return; const v=t-T.crows, push=t>=T.howl?seg(t,T.howl,T.howl+0.6):0;
    for(const c of CROWS){ const k=1-Math.exp(-v*1.2), x=c.x0+c.vx*k*1.3+(c.x0+300>0?1:-1)*push*400, y=c.y0+c.vy*k*1.3+v*v*20, z=c.vz*k*1.3, P=K.proj(F.B,x,y,z); if(!P) continue;
      const S=c.s*P.s, fl=Math.sin(v*24+c.ph), hd=Math.atan2(-c.vy,c.vx*(P.x>F.VW/2?1:1));
      F.list.push({d:P.d, fn:()=>{ const g=F.g; g.save(); g.translate(P.x,P.y); g.rotate(Math.atan2(-c.vy*0.4,c.vx)*0.5); if(c.vx<0) g.scale(-1,1); g.fillStyle='#07060a'; crowShape(g,S,Math.abs(fl)); g.restore(); }}); }
    for(let i=0;i<34;i++){ const ph=(v*0.35+hash(i*2.3))%1, x=NCX+(hash(i*5.1)-0.5)*900, y=420-ph*420, z=(hash(i*6.2)-0.5)*500, P=K.proj(F.B,x,y,z); if(!P) continue; const s=Math.max(1,6*P.s);
      F.list.push({d:P.d, fn:()=>{ const g=F.g; g.save(); g.translate(P.x,P.y); g.rotate(v*3+i); g.fillStyle='rgba(10,8,12,0.85)'; g.beginPath(); g.ellipse(0,0,s,s*0.3,0,0,TAU); g.fill(); g.restore(); }}); } }
  // 👁️ 2 MẮT SHARINGAN TRÊN TRỜI (theo ảnh mẫu anh gửi): 2 mắt hạnh nhân viền đen 2 bên khung, lòng trắng, tròng đỏ (ảnh Sharingan của game) xoay chậm,
  //    quầng đỏ sẫm sau mắt; vẽ SAU mọi toà nhà (xa nhất) → nhà che chân trời. Bầy quạ đen lượn trên trời (skyCrows).
  function skyEye(F,t){ if(t<T.eye2||t>=T.fall) return; skyCrows(F,t); if(F.B.pitch>-0.42) return;   // 2 mắt CHỈ hiện khi máy NGƯỚC lên thấy trời (máy nhìn ngang thì mắt bị nhà che còn 1 mẩu — anh chê 11/11)
    const k=eout(seg(t,T.eye2,T.eye2+0.5)), im=F.I.NJS; if(!im||!im.complete||!im.naturalWidth) return;
    F.list.push({d:1e9, fn:()=>{ const g=F.g, VW=F.VW, VH=F.VH; g.save();
      for(const sd of [-1,1]){ const cx=VW*(0.5+sd*0.3), cy=VH*0.2, ew=VW*0.2, eh=VH*0.1*k+0.5, tilt=sd*0.06;
        const gr=g.createRadialGradient(cx,cy,ew*0.4,cx,cy,ew*1.4); gr.addColorStop(0,`rgba(30,0,0,${0.6*k})`); gr.addColorStop(1,'rgba(30,0,0,0)'); g.fillStyle=gr; g.fillRect(cx-ew*1.5,cy-ew*1.5,ew*3,ew*3);
        const lid=()=>{ g.beginPath(); g.moveTo(cx-ew,cy+eh*0.15); g.bezierCurveTo(cx-ew*0.4,cy-eh*1.25,cx+ew*0.5,cy-eh*1.1,cx+ew,cy-eh*0.1*sd); g.bezierCurveTo(cx+ew*0.45,cy+eh*1.0,cx-ew*0.5,cy+eh*1.05,cx-ew,cy+eh*0.15); g.closePath(); };
        g.save(); g.translate(cx,cy); g.rotate(tilt); g.translate(-cx,-cy); lid(); g.save(); g.clip(); g.fillStyle='#f4ece8'; g.fillRect(cx-ew,cy-eh*1.4,ew*2,eh*2.8);
        const ir=VH*0.1, ix=cx+sd*ew*0.05; g.translate(ix,cy); g.rotate(-t*1.6*sd); g.drawImage(im,-ir,-ir,ir*2,ir*2); g.restore();
        g.strokeStyle='#0a0000'; g.lineWidth=Math.max(3,VH*0.012); lid(); g.stroke(); g.restore(); }
      g.restore(); }}); }
  function crowShape(g,S,fl){ g.beginPath(); g.ellipse(0,0,S*0.5,S*0.16,0,0,TAU); g.fill(); g.beginPath(); g.arc(S*0.46,-S*0.05,S*0.14,0,TAU); g.fill();
    g.beginPath(); g.moveTo(S*0.56,-S*0.07); g.lineTo(S*0.82,-S*0.01); g.lineTo(S*0.56,S*0.02); g.fill();
    for(const sd of [-1,1]){ const up=sd*S*(0.2+0.75*fl); g.beginPath(); g.moveTo(S*0.12,0); g.lineTo(-S*0.05,up*0.55); g.lineTo(-S*0.3,up*1.05);   // cánh xoè sắc, mép sau răng cưa lông
      for(let q=0;q<5;q++){ const f=q/4; g.lineTo(-S*(0.42-0.05*q),up*(0.95-0.18*q)); g.lineTo(-S*(0.3-0.06*q),up*(0.7-0.16*q)); } g.lineTo(-S*0.18,0); g.closePath(); g.fill(); }
    g.beginPath(); g.moveTo(-S*0.42,0); g.lineTo(-S*0.8,-S*0.14); g.lineTo(-S*0.72,0); g.lineTo(-S*0.8,S*0.14); g.closePath(); g.fill(); }
  // bầy quạ lượn trên trời đỏ (xa, nhiều cỡ, mờ nhẹ theo khoảng cách) — cảnh ảo thuật
  function skyCrows(F,t){ const k=seg(t,T.eye2,T.eye2+0.6); F.list.push({d:9e8, fn:()=>{ const g=F.g, VW=F.VW, VH=F.VH; g.save(); g.fillStyle='#0a0204';
    for(let i=0;i<22;i++){ const sp=0.04+0.08*hash(i*2.1), x=((hash(i*3.7)+t*sp*(i%2?1:-1))%1+1)%1*VW*1.2-VW*0.1, y=VH*(0.04+0.42*hash(i*5.3))+Math.sin(t*1.5+i)*VH*0.02, S=VH*(0.02+0.05*hash(i*7.1));
      g.globalAlpha=k*(0.55+0.45*hash(i*9.9)); g.save(); g.translate(x,y); if(i%2) g.scale(-1,1); g.rotate((hash(i)-0.5)*0.5); crowShape(g,S,Math.abs(Math.sin(t*(7+5*hash(i))+i))); g.restore(); }
    g.restore(); }}); }

  // 🌉 TRẬN KẾ TIẾP (sau lớp kính vỡ): cảnh mở đầu của fin1f2 — CẦU TREO (cùng tham số Fin1City), Pop + Huh đang đi vào cầu, Bat ngồi trên dầm tháp; cùng máy quay shot đầu fin1f2
  // (12/11) thứ tự mới: Pop+Huh → Ninja vs Berserk → Chud vs Doge: sau lớp kính là CÔNG VIÊN đêm còn trống của fin1f1 (cùng tham số + máy shot đầu fin1f1)
  const CITY2=Fin1City({seed:7, kind:'park'});
  const NEXTCAM={tx:-560,ty:110,tz:-180,dist:900,yaw:-40,pitch:-4,fov:52,roll:-2};
  function drawNext(F,t){ CITY2.draw(F,t,CITY2.TH_PARK); }   // công viên đêm yên lặng — ngay sau đó 2 cột Bifrost giáng xuống
  // mảnh kính: lưới tam giác lệch ngẫu nhiên (tỉ lệ khung 0–1), rơi trễ dần theo khoảng cách tới điểm nứt
  const CRACK=[0.46,0.46];
  const SHARDS=(()=>{ const NX=6, NY=4, P=[]; for(let j=0;j<=NY;j++) for(let i=0;i<=NX;i++){ const ed=i===0||j===0||i===NX||j===NY; P.push([i/NX+(ed?0:(hash(i*7+j*13)-0.5)*0.12), j/NY+(ed?0:(hash(i*11+j*3)-0.5)*0.16)]); }
    const id=(i,j)=>j*(NX+1)+i, out=[]; for(let j=0;j<NY;j++) for(let i=0;i<NX;i++){ const a=P[id(i,j)], b=P[id(i+1,j)], c=P[id(i+1,j+1)], d=P[id(i,j+1)];
      for(const tri of (hash(i+j*9)<0.5?[[a,b,c],[a,c,d]]:[[a,b,d],[b,c,d]])){ const cx=(tri[0][0]+tri[1][0]+tri[2][0])/3, cy=(tri[0][1]+tri[1][1]+tri[2][1])/3;
        out.push({pts:tri, cx, cy, delay:0.32*Math.hypot(cx-CRACK[0],cy-CRACK[1]), vx:(cx-CRACK[0])*0.35+(hash(cx*91)-0.5)*0.08}); } } return out; })();
  const shardPos=(sh,t)=>{ const tau=Math.max(0,t-T.fall-sh.delay); return {dx:sh.vx*tau, dy:0.5*2.4*tau*tau}; };
  let FREEZE=null;
  function panels(t){ if(t<T.fall) return null; if(!FREEZE) FREEZE=Object.assign({},K.camAt(shots,T.fall-1e-4));
    const out=[{cam:NEXTCAM, clip:[[0,0],[1,0],[1,1],[0,1]], next:true, theme:CITY2.TH_PARK}];
    for(const sh of SHARDS){ const {dx,dy}=shardPos(sh,t); if(dy>1.25) continue; out.push({cam:Object.assign({},FREEZE,{ox:(FREEZE.ox||0)+dx, oy:(FREEZE.oy||0)+dy, roll:0}), clip:sh.pts.map(([x,y])=>[x+dx,y+dy]), freeze:true, theme:TH_GENJ}); }
    return out; }

  // ───────── HIỆU ỨNG ─────────
  // vệt chém đúng nhịp: vung trong `pre` giây trước mốc chạm → mờ dần sau mốc
  function slashAt(F,t,t0,x,y,o){ const pre=o.pre||0.16, post=o.post||0.22; if(t<t0-pre||t>t0+post) return;
    K.slash(F,x,y,o.z||0,{ang:o.ang||0,R:o.R||140,span:o.span||150,k:seg(t,t0-pre,t0+0.02),a:1-seg(t,t0+0.02,t0+post),col:o.col||'200,225,255',flip:o.flip}); }
  // 12/11 anh dặn "vũ khí phải va chạm và hướng phải hợp logic": vệt chém / tia lửa / chỗ trúng tính theo VỊ TRÍ THẬT 2 người ĐÚNG lúc ra đòn (trước đặt toạ độ cố định
  //   → sau Kamui đổi bên vẫn chém về phía cũ, vào khoảng không). who: 'N' Ninja chém Berserk · 'B' Berserk chém Ninja
  const at0=t0=>({n:W.track(NK,t0), b:W.track(BK,t0)});
  function strike(F,t,t0,who,o){ const pre=o.pre||0.16, post=o.post||0.22; if(t<t0-pre||t>t0+post) return; const p=at0(t0), A=who==='N'?p.n:p.b, Bt=who==='N'?p.b:p.n, y=o.y||95;
    const PA=K.proj(F.B,A.x,y,A.z||0), PB=K.proj(F.B,Bt.x,y,Bt.z||0); if(!PA||!PB) return; const side=PB.x>=PA.x?1:-1, base=Math.atan2(PB.y-PA.y,PB.x-PA.x)*180/Math.PI;
    const dist=Math.hypot(Bt.x-A.x,(Bt.z||0)-(A.z||0)), R=o.R||Math.max(90,Math.min(dist*1.05,o.Rmax||400));
    K.slash(F,A.x,y,A.z||0,{ang:base+side*(o.tilt||0),R,span:o.span||150,k:seg(t,t0-pre,t0+0.02),a:1-seg(t,t0+0.02,t0+post),col:o.col||'200,225,255',flip:side<0?!o.flip:!!o.flip}); }
  const mid=(t0)=>{ const p=at0(t0); return [(p.n.x+p.b.x)/2,((p.n.z||0)+(p.b.z||0))/2]; };   // điểm 2 lưỡi kiếm gặp nhau
  const CLASHES=[T.clash,T.c1,T.c2,T.turnB,T.f1,T.f2,T.f3,T.fr1,T.fr2,T.fr3,T.sweep];   // kiếm VA kiếm (đỡ): tia lửa + vòng sóng ở ĐIỂM GIỮA 2 người
  const HITS=[[T.c3,'255,90,70'],[T.f4,'255,70,60']];                                    // Ninja chém TRÚNG Berserk (vai · ngực)
  function lightPillar(F,x,z,t,t0,col){ const a=seg(t,t0,t0+0.15)*(1-seg(t,t0+0.8,t0+1.6)); if(a<=0.01) return; W.beam(F,[x,0,z],[x,3200,z],80*(1+0.4*Math.sin(t*30)),col,a);
    const pts=[]; for(let i=0;i<=40;i++){ const an=i/40*TAU; pts.push([x+Math.cos(an)*110,2,z+Math.sin(an)*70]); } W.line(F,pts,4,`rgba(${col},${0.9*a})`); }
  function car(F,c,t,o){ o=o||{}; const dy=o.flip?20:0, col=o.col||'#3e3a44';
    for(const [a,b,dx] of o.halves?[[c.x0,(c.x0+c.x1)/2-6,-o.halves],[(c.x0+c.x1)/2+6,c.x1,o.halves]]:[[c.x0,c.x1,0]]){ const x0=a+dx, x1=b+dx;
      CITY.box(F,x0,x1,8+dy,58+dy,c.z0,c.z1,col,'#4a4652','rgba(220,70,50,0.18)');
      if(o.flip){ for(const wx of [x0+30,x1-60]) for(const wz of [c.z0+6,c.z1-30]) CITY.box(F,wx,wx+30,58+dy,80+dy,wz,wz+24,'#111014','#1c1a20',null); }   // xe lật: 4 bánh chổng lên trời
      else CITY.box(F,x0+40,x1-35,58,98,c.z0+10,c.z1-10,'#1d1c24','#2c3442','rgba(160,190,230,0.25)'); } }
  function pane(F,t){ CITY.box(F,PANE.x0-20,PANE.x1+20,PANE.y1,PANE.y1+40,PANE.z-14,PANE.z,'#3a2a26','#4a3a34',null);   // mái hiên cửa hàng
    const P=[[PANE.x0,0,PANE.z],[PANE.x1,0,PANE.z],[PANE.x1,PANE.y1,PANE.z],[PANE.x0,PANE.y1,PANE.z]].map(p=>K.proj(F.B,...p)); if(P.some(p=>!p)) return;
    if(t>=T.glass){ F.list.push({d:Math.min(...P.map(p=>p.d))-2, fn:()=>{ const g=F.g, L=(a,b,k)=>({x:lerp(a.x,b.x,k),y:lerp(a.y,b.y,k)}); g.save(); g.fillStyle='rgba(6,4,8,0.35)'; g.beginPath(); P.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y)); g.closePath(); g.fill();   // (23/11) kính đã VỠ: lỗ tối + răng cưa kính còn bám khung (không biến mất)
      g.fillStyle='rgba(170,210,245,0.3)'; g.strokeStyle='rgba(235,245,255,0.8)'; g.lineWidth=1.2; for(const [A,B,C,D] of [[P[0],P[1],P[3],P[2]],[P[3],P[2],P[0],P[1]],[P[0],P[3],P[1],P[2]],[P[1],P[2],P[0],P[3]]]) for(let k=0;k<4;k++){ const u0=k/4, u1=(k+1)/4, m=(u0+u1)/2, dep=0.1+0.22*hash(k*7+(A===P[0]?1:A===P[3]?2:3)), a=L(A,B,u0), b=L(A,B,u1), c0=L(A,B,m), c=L(c0,L(C,D,m),dep); g.beginPath(); g.moveTo(a.x,a.y); g.lineTo(b.x,b.y); g.lineTo(c.x,c.y); g.closePath(); g.fill(); g.stroke(); }
      g.restore(); }}); return; }
    F.list.push({d:Math.min(...P.map(p=>p.d))-2, fn:()=>{ const g=F.g; g.save(); g.fillStyle='rgba(150,190,230,0.16)'; g.strokeStyle='rgba(220,235,255,0.55)'; g.lineWidth=1.5; g.beginPath(); P.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y)); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle='rgba(255,255,255,0.35)'; g.beginPath(); g.moveTo(lerp(P[0].x,P[1].x,0.2),lerp(P[0].y,P[3].y,0.2)); g.lineTo(lerp(P[0].x,P[1].x,0.45),lerp(P[0].y,P[3].y,0.75)); g.stroke(); g.restore(); }}); }
  function crater(F,t){ if(t<T.slam) return; const k=eout(seg(t,T.slam,T.slam+0.15)), pts=[]; for(let i=0;i<24;i++){ const an=i/24*TAU, r=(70+20*hash(i*3.3))*k; pts.push(K.proj(F.B,120+Math.cos(an)*r*1.4,1,Math.sin(an)*r)); }
    if(pts.some(p=>!p)) return; F.list.push({d:Math.min(...pts.map(p=>p.d))+40, fn:()=>{ const g=F.g; g.save(); g.fillStyle='rgba(12,8,10,0.75)'; g.beginPath(); pts.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y)); g.closePath(); g.fill(); g.restore(); }}); }
  function trench(F,t){ if(t<T.fr1) return; const x1=W.track(NK,Math.min(t,T.fr3+0.35)).x; for(const dz of [-16,16]) W.line(F,[[-380,1,dz],[x1,1,dz]],5,'rgba(14,10,12,0.8)'); }   // 2 rãnh chân Ninja cày trên mặt đường
  function crowsGather(F,t){ if(t<T.crow-0.6||t>=T.formed+0.1) return;
    if(t<T.gather){ const P=K.proj(F.B,LAMP[0],300,LAMP[1]); if(P) F.list.push({d:P.d-1, fn:()=>{ const g=F.g, S=64*P.s; g.save(); g.translate(P.x,P.y-S*0.2); g.scale(-1,1); g.shadowColor='rgba(255,90,60,0.9)'; g.shadowBlur=S*0.25; g.fillStyle='#07060a'; crowShape(g,S,0.15+0.1*Math.sin(t*3)); g.restore(); }}); }
    else for(let i=0;i<26;i++){ const u=seg(t,T.gather+0.03*i%0.5,T.formed-0.1), a=hash(i*3.1)*TAU, r0=500+300*hash(i*5.2), x=250+Math.cos(a)*r0*(1-eio(u)), y=90+(200+200*hash(i*7.7))*(1-eio(u)), z=Math.sin(a)*r0*0.6*(1-eio(u)), P=K.proj(F.B,x,y,z); if(!P||u>=1) continue;
      F.list.push({d:P.d, fn:()=>{ const g=F.g, S=30*P.s*(1-0.5*u); g.save(); g.translate(P.x,P.y); if(Math.cos(a)>0) g.scale(-1,1); g.fillStyle='#07060a'; crowShape(g,S,Math.abs(Math.sin(t*22+i))); g.restore(); }}); } }
  // ═════════ ⚡ ĐỐI KHÁNG SIÊU TỐC (anh 23/11 — tái hiện đoạn 4.7–8.7s của short XIu0l8dQZvs, Tengen vs Gyutaro) ═════════
  //   Đếm khung mẫu: biển lửa đỏ cam, chân trời ~0.57 khung, 40% dưới là đổ nát đen; 2 bóng người NHỎ (~1/4 khung) giữa khung, ngược sáng viền màu;
  //   cứ 0.1–0.2s 1 cú loé mới: vệt chém trăng lưỡi liềm trắng / xanh lam / tím hồng / vàng cắt chéo, loé va chạm + sao 4 cánh, tia lửa, tàn lửa khắp khung;
  //   giữa đoạn 1 cục nổ vàng to, đá đen văng; máy giật / đổi góc nhẹ mỗi cú. Toàn bộ vẽ 2D toàn khung (không dùng thành phố 3D trong 4s này).
  const BZ=(()=>{ const L=[], ts=[0,0.17,0.3,0.46,0.58,0.74,0.88,1.04,1.18,1.34,1.48,1.66,1.8,2.62,2.76,2.92,3.06,3.22,3.38,3.56], NP=['HSLASH','UPSLASH','STAB','DIVE','SLIDE','BLOCK','FLIP'], BP=['SWEEP','OVERHEAD','THRUST','GUARDHI','PARRY','CHOP2','CHOP3'],
      COL=[['150,230,255','255,255,255'],['255,255,255','255,240,200'],['255,90,220','255,220,250'],['90,140,255','230,240,255'],['255,220,90','255,255,230']];
    ts.forEach((t0,i)=>{ const sw=hash(i*7+1)<0.3, cx=0.5+(hash(i*7+2)-0.5)*0.22, gap=0.05+0.07*hash(i*7+3);
      L.push({t0, nx:cx+(sw?gap:-gap), bx:cx+(sw?-gap:gap), np:'N_'+NP[Math.floor(hash(i*7+4)*NP.length)], bp:'B_'+BP[Math.floor(hash(i*7+5)*BP.length)], sw, col:COL[i%COL.length],
        ix:cx+(hash(i*7+6)-0.5)*0.04, iy:0.5+(hash(i*7+8)-0.5)*0.06, ang:(hash(i*7+9)-0.5)*2.6, cam:[(hash(i*7+10)-0.5)*40,(hash(i*7+11)-0.5)*18,1.04+0.12*hash(i*7+12),(hash(i*7+13)-0.5)*0.06]}); });
    return L; })();
  const BZBOOM=1.95, BZDUR=4.0;
  function bzBeat(lt){ let i=0; for(let k=0;k<BZ.length;k++) if(lt>=BZ[k].t0) i=k; return i; }
  function crescent(g,cx,cy,R,a0,span,w,col,core,al){ if(al<=0.01) return; g.save(); g.globalCompositeOperation='lighter'; g.translate(cx,cy);   // vệt chém trăng lưỡi liềm: dày giữa, nhọn 2 đầu
    for(const [k,a,c] of [[2.6,0.28,col],[1.3,0.7,col],[0.45,1,core]]){ g.fillStyle='rgba('+c+','+(a*al)+')'; g.beginPath(); const n=18;
      for(let j=0;j<=n;j++){ const f=j/n, an=a0+span*f, ww=w*k*Math.sin(f*Math.PI); g.lineTo(Math.cos(an)*(R+ww),Math.sin(an)*(R+ww)); }
      for(let j=n;j>=0;j--){ const f=j/n, an=a0+span*f, ww=w*k*Math.sin(f*Math.PI); g.lineTo(Math.cos(an)*(R-ww*0.4),Math.sin(an)*(R-ww*0.4)); } g.closePath(); g.fill(); } g.restore(); }
  function star4(g,x,y,L,col,al){ if(al<=0.01) return; g.save(); g.globalCompositeOperation='lighter'; g.fillStyle='rgba('+col+','+al+')';
    for(const [dx,dy] of [[1,0],[0,1]]){ g.beginPath(); g.moveTo(x-dx*L,y-dy*L); g.lineTo(x+dy*L*0.06,y+dx*L*0.06); g.lineTo(x+dx*L,y+dy*L); g.lineTo(x-dy*L*0.06,y-dx*L*0.06); g.closePath(); g.fill(); } g.restore(); }
  function bzGlow(g,x,y,r,col,a){ if(a<=0.01) return; const rg=g.createRadialGradient(x,y,0,x,y,r); rg.addColorStop(0,'rgba('+col+','+a+')'); rg.addColorStop(0.35,'rgba('+col+','+(a*0.4)+')'); rg.addColorStop(1,'rgba('+col+',0)'); g.fillStyle=rg; g.fillRect(x-r,y-r,2*r,2*r); }
  function bzFighter(F,key,x,y,h,flip,a,rim){ const c=K.prep(F.I[pick(F,key)]); if(!c||a<=0.01) return; const g=F.g, w=h*c.sw/c.sh;
    const put=(src,al,dx,comp)=>{ g.save(); g.globalAlpha=al; if(comp) g.globalCompositeOperation=comp; g.translate(x+(dx||0),y); g.scale(flip?-1:1,1); g.drawImage(src.src||src,src.src?src.sx:0,src.src?src.sy:0,src.src?src.sw:src.width,src.src?src.sh:src.height,-w/2,-h,w,h); g.restore(); };
    put(K.tinted(c,'rgb('+rim+')'),0.85*a,-2,'lighter'); put(K.tinted(c,'rgb('+rim+')'),0.5*a,2,'lighter');   // viền sáng màu đòn (ngược sáng)
    put(c,a); put(K.tinted(c,'#1a0406'),0.72*a); }   // bóng người tối giữa biển lửa
  function blitz(F,t){ const g=F.g, VW=F.VW||960, VH=F.VH||540, lt=t-T.blitz, i=bzBeat(lt), b=BZ[i], bl=lt-b.t0, fr=Math.floor(t*30), boom=seg(lt,BZBOOM,BZBOOM+0.7), HZ=VH*0.57;
    g.save(); g.fillStyle='#000'; g.fillRect(0,0,VW,VH);
    const [cx,cy,cz,cr]=b.cam, sh=(hash(fr)-0.5)*(6+10*Math.max(0,1-bl*6)); g.translate(VW/2+cx+sh,VH/2+cy+sh*0.5); g.rotate(cr); g.scale(cz,cz); g.translate(-VW/2,-VH/2);   // mỗi cú 1 góc giật nhẹ
    // trời biển lửa + chân trời đổ nát
    const sk=g.createLinearGradient(0,-VH*0.1,0,HZ); sk.addColorStop(0,'#160002'); sk.addColorStop(0.5,'#c80c06'); sk.addColorStop(1,'#ff4a10'); g.fillStyle=sk; g.fillRect(-VW*0.2,-VH*0.2,VW*1.4,HZ+VH*0.2);
    g.save(); g.globalCompositeOperation='lighter'; bzGlow(g,VW*b.ix,HZ-VH*0.05,VW*0.55,'255,150,40',0.55+0.25*Math.sin(t*23)); g.restore();
    g.fillStyle='#3a0508'; g.beginPath(); g.moveTo(-VW*0.2,HZ); for(let k=0,x=-VW*0.2;x<VW*1.2;k++){ const wd=VW*(0.015+0.05*hash(k+705)), hh=VH*(0.015+0.1*Math.pow(hash(k+700),1.6)), sl=(hash(k+706)-0.5)*hh*0.8; g.lineTo(x,HZ-hh+sl); g.lineTo(x+wd,HZ-hh-sl); if(hash(k+707)<0.25) g.lineTo(x+wd,HZ-VH*0.005); x+=wd; } g.lineTo(VW*1.2,HZ); g.closePath(); g.fill();   // nhà đổ nát xa (bóng)
    const gd=g.createLinearGradient(0,HZ,0,VH); gd.addColorStop(0,'#7a1206'); gd.addColorStop(0.35,'#2a0404'); gd.addColorStop(1,'#080102'); g.fillStyle=gd; g.fillRect(-VW*0.2,HZ,VW*1.4,VH*0.6);
    g.save(); g.globalCompositeOperation='lighter'; for(let k=0;k<9;k++){ const x=VW*(0.05+0.9*hash(k+720)), y=HZ+VH*(0.04+0.12*hash(k+721)); bzGlow(g,x,y,VW*(0.05+0.06*hash(k+722)),'255,90,20',0.5+0.3*Math.sin(t*17+k)); } g.restore();   // lửa cháy trên mặt đất
    g.save(); g.globalCompositeOperation='lighter'; g.lineCap='round'; for(let k=0;k<22;k++){ let x=VW*(-0.1+1.2*hash(k+730)), y=HZ+VH*(0.03+0.35*hash(k+731)); g.strokeStyle='rgba(255,'+(70+90*hash(k+732)|0)+',20,'+(0.5+0.4*Math.sin(t*13+k))+')'; g.lineWidth=1+2*hash(k+733); g.beginPath(); g.moveTo(x,y); for(let s=0;s<5;s++){ x+=VW*(0.02+0.05*hash(k*9+s+734))*(hash(k+735)<0.5?-1:1); y+=VH*(hash(k*9+s+736)-0.4)*0.04; g.lineTo(x,y); } g.stroke(); }   // vết nứt cháy
      for(let k=0;k<26;k++){ const x=VW*(-0.1+1.2*hash(k+750)), fh=VH*(0.03+0.07*hash(k+751))*(0.7+0.3*Math.sin(t*19+k*2)), fw=VW*(0.006+0.01*hash(k+752)); g.fillStyle='rgba(255,'+(120+100*hash(k+753)|0)+',30,0.75)'; g.beginPath(); g.moveTo(x-fw,HZ+2); g.quadraticCurveTo(x+Math.sin(t*9+k)*fw*2,HZ-fh*0.6,x+Math.sin(t*7+k)*fw,HZ-fh); g.quadraticCurveTo(x+fw*0.5,HZ-fh*0.4,x+fw,HZ+2); g.closePath(); g.fill(); } g.restore();   // lửa liếm chân trời
    // 2 bóng người + vệt bóng mờ từ vị trí cú trước (lướt cực nhanh) — quầng loé va chạm vẽ TRƯỚC (sau lưng) → người thành bóng NGƯỢC SÁNG như mẫu
    const pb=BZ[Math.max(0,i-1)], mv=clamp(bl/0.07,0,1), h=VH*0.24, gy=HZ+VH*0.07, alive=lt<BZBOOM||lt>=BZ[13].t0;
    { const ix=VW*b.ix, iy=gy-h*0.55+(b.iy-0.5)*VH, fl=Math.max(0,1-bl/0.16); if(alive){ g.save(); g.globalCompositeOperation='lighter'; bzGlow(g,ix,iy,VH*0.5,b.col[0],0.7*fl+0.15); bzGlow(g,ix,iy,VH*0.16,'255,255,255',0.9*fl); g.restore(); } }
    if(alive&&lt<3.75){ for(const [who,x0,x1,key,rim] of [['N',pb.nx,b.nx,b.np,b.col[0]],['B',pb.bx,b.bx,b.bp,'255,170,60']]){ const flip=who==='N'?(b.nx<b.bx):(b.bx<b.nx), x=lerp(x0,x1,eout(mv))*VW, hh=who==='B'?h*1.12:h;
        if(mv<1) for(let k=1;k<=3;k++) bzFighter(F,key,lerp(x0*VW,x,1-k*0.25),gy,hh,flip,0.18*(4-k)/3,rim);
        bzFighter(F,key,x,gy,hh,flip,1,rim); } }
    if(lt>=3.75){ const k=eout(seg(lt,3.75,4.0)); bzFighter(F,'N_FLIP',VW*lerp(0.44,0.2,k),gy-VH*0.08*Math.sin(k*Math.PI),h,true,1,'150,230,255'); bzFighter(F,'B_GUARDHI',VW*lerp(0.56,0.78,k),gy,h*1.12,false,1,'255,170,60'); }   // bật tách ra 2 phía → nối sang 3 nhát bổ
    // va chạm của cú hiện tại: loé, sao 4 cánh, vệt trăng lưỡi liềm 2 màu, tia lửa
    const ix=VW*b.ix, iy=gy-h*0.55+(b.iy-0.5)*VH, fl=Math.max(0,1-bl/0.16);
    if(alive){ star4(g,ix,iy,VH*0.32*fl,'255,255,255',fl);
      crescent(g,ix,iy,VH*(0.2+0.06*hash(i+30)),b.ang,2.1,VH*0.022,b.col[0],b.col[1],Math.max(0,1-bl/0.22));
      crescent(g,ix,iy,VH*(0.26+0.08*hash(i+31)),b.ang+Math.PI*0.9,1.6,VH*0.016,'255,180,60','255,250,220',Math.max(0,1-bl/0.18)*0.8);
      g.save(); g.globalCompositeOperation='lighter'; g.lineCap='round'; for(let k=0;k<5;k++){ const a=Math.max(0,1-bl/(0.1+0.06*hash(i*13+k))); if(a<=0) continue; const an=b.ang+(hash(i*13+k+1)-0.5)*1.4, cc=k%2?b.col[0]:'255,255,255', L2=VW*(0.5+0.5*hash(i*13+k+2)), ox=ix+(hash(i*13+k+3)-0.5)*VW*0.2, oy=iy+(hash(i*13+k+4)-0.5)*VH*0.2;
        g.strokeStyle='rgba('+cc+','+a+')'; g.lineWidth=1+2.5*hash(i*13+k+5); g.beginPath(); g.moveTo(ox-Math.cos(an)*L2,oy-Math.sin(an)*L2); g.quadraticCurveTo(ox+Math.sin(an)*VH*0.05,oy-Math.cos(an)*VH*0.05,ox+Math.cos(an)*L2,oy+Math.sin(an)*L2); g.stroke(); } g.restore();   // vệt chém dài mảnh cắt ngang khung
      g.save(); g.globalCompositeOperation='lighter'; for(let k=0;k<52;k++){ const an=hash(i*40+k)*TAU, d=VH*(0.05+0.5*hash(i*40+k+1))*eout(clamp(bl/0.3,0,1)), L=VH*0.04*(1-bl/0.4); if(L<=0) break;
        g.strokeStyle='rgba(255,'+(200+55*hash(k+i)|0)+',120,'+Math.max(0,1-bl/0.35)+')'; g.lineWidth=1.6; g.beginPath(); g.moveTo(ix+Math.cos(an)*d,iy+Math.sin(an)*d*0.8); g.lineTo(ix+Math.cos(an)*(d+L),iy+Math.sin(an)*(d+L)*0.8); g.stroke(); } g.restore(); }
    // CỤC NỔ LỚN giữa đoạn: loé trắng → cầu lửa vàng cam phình + đá đen văng lộn
    if(lt>=BZBOOM&&lt<BZ[13].t0+0.3){ const bx=VW*0.5, by=gy-h*0.4, R=VH*(0.25+0.75*eout(boom)); g.save(); g.globalCompositeOperation='lighter';
      bzGlow(g,bx,by,R*1.6,'255,140,30',0.9*(1-0.6*boom)); bzGlow(g,bx,by,R,'255,230,120',1-0.5*boom); bzGlow(g,bx,by,R*0.45,'255,255,240',1-boom);
      for(let k=0;k<14;k++){ const an=hash(k+760)*TAU, d=R*(0.3+0.6*hash(k+761)); bzGlow(g,bx+Math.cos(an)*d,by+Math.sin(an)*d*0.7,R*(0.18+0.2*hash(k+762)),'255,'+(150+80*hash(k+763)|0)+',40',0.7*(1-boom*0.7)); } g.restore();
      for(let k=0;k<16;k++){ const an=-Math.PI*hash(k+780), sp=VW*(0.2+0.5*hash(k+781)), x=bx+Math.cos(an)*sp*boom, y=by+Math.sin(an)*sp*boom*0.8+boom*boom*VH*0.35, s=4+12*hash(k+782);
      for(let k=0;k<20;k++){ const an=hash(k+790)*TAU, d=R*(0.15+0.75*hash(k+791))*(0.6+0.4*boom), rr=R*(0.12+0.18*hash(k+792))*(1-0.45*boom), px=bx+Math.cos(an)*d, py=by+Math.sin(an)*d*0.7-boom*VH*0.08; g.save(); g.globalAlpha=Math.max(0,1-boom*1.25); g.fillStyle=k%3===0?'#3a0a06':'#ff4a0c'; g.beginPath(); g.arc(px,py,rr,0,TAU); g.fill(); g.fillStyle=k%3===0?'#ff5a14':'#ffc22e'; g.beginPath(); g.arc(px-rr*0.12,py-rr*0.18,rr*0.72,0,TAU); g.fill(); if(k%4===0){ g.fillStyle='#fff4c8'; g.beginPath(); g.arc(px-rr*0.2,py-rr*0.28,rr*0.32,0,TAU); g.fill(); } g.restore(); }   // lửa cel 2 tông (viền cam đậm / khói tối, lõi vàng lệch lên)   // khối lửa cel
        g.save(); g.translate(x,y); g.rotate(boom*8*(hash(k+783)-0.5)+k); g.fillStyle='#120204'; g.beginPath(); g.moveTo(-s,-s*0.4); g.lineTo(s*0.6,-s); g.lineTo(s,s*0.5); g.lineTo(-s*0.3,s); g.closePath(); g.fill(); g.restore(); } }   // đá văng
    // tàn lửa bokeh khắp khung (to nhỏ, có hạt mờ to ở tiền cảnh)
    g.save(); g.globalCompositeOperation='lighter'; for(let k=0;k<70;k++){ const f=((t*(0.3+0.5*hash(k+800)))+hash(k+801))%1, x=VW*(-0.1+1.2*hash(k+802))+Math.sin(t*3+k)*12, y=VH*(1.05-1.1*f), r=k<8?6+10*hash(k+803):1+2.5*hash(k+803);
      bzGlow(g,x,y,r*2.2,'255,'+(150+90*hash(k+804)|0)+',40',(k<8?0.35:0.9)*Math.sin(f*Math.PI)); } g.restore();
    // đổ nát tiền cảnh (bóng đen viền đỏ)
    g.fillStyle='#0a0102'; g.beginPath(); g.moveTo(-VW*0.2,VH*1.2); for(let k=0;k<=24;k++){ const x=-VW*0.2+VW*1.4*k/24; g.lineTo(x,VH*(0.84+0.1*hash(k+740))); } g.lineTo(VW*1.2,VH*1.2); g.closePath(); g.fill();
    g.strokeStyle='rgba(255,80,30,0.35)'; g.lineWidth=2; g.beginPath(); for(let k=0;k<=24;k++){ const x=-VW*0.2+VW*1.4*k/24, y=VH*(0.84+0.1*hash(k+740)); k?g.lineTo(x,y):g.moveTo(x,y); } g.stroke();
    if(alive&&i%5===4&&bl<0.2){ g.save(); g.globalCompositeOperation='lighter'; const wc=i%2?'255,60,200':'60,170,255', wg=g.createLinearGradient(0,VH,VW,0); wg.addColorStop(0,'rgba('+wc+','+(0.5*(1-bl/0.2))+')'); wg.addColorStop(1,'rgba('+wc+',0)'); g.fillStyle=wg; g.fillRect(-VW,-VH,VW*3,VH*3); g.restore(); }   // loang màu xanh lam / tím hồng cả khung (như mẫu 7.7–8.3s)
    if(fl>0.6&&alive&&i%3===2){ g.fillStyle='rgba(255,255,255,'+(0.22*(fl-0.6)/0.4)+')'; g.fillRect(-VW,-VH,VW*3,VH*3); }   // chớp trắng ngắn — chỉ cú mạnh (mỗi 3 cú)
    g.restore(); }
  function world(F,t0){ F.tone=K.TONE.nightCity; const pn=F.panel||{};   // meme nướng hoà đèn phố đêm (K.toned)
    if(pn.next){ F.t=t0; return drawNext(F,t0); } const t=pn.freeze?T.fall-1e-4:t0; F.t=t;
    if(t>=T.blitz&&t<T.blitz+BZDUR) return blitz(F,t);
    const th=theme(t), g0=W.track(NK,hs(t)), b0=W.track(BK,hs(t)), rk=rageK(t);
    CITY.draw(F,t,th);
    lightPillar(F,-200,0,t,0.0,'255,70,50');
    // cột đèn quạ đậu
    W.line(F,[[LAMP[0],0,LAMP[1]],[LAMP[0],290,LAMP[1]]],6,'#1a171c'); W.line(F,[[LAMP[0],290,LAMP[1]],[LAMP[0]-60,300,LAMP[1]]],4,'#1a171c');
    car(F,CAR1,t,{flip:t>=T.slam+0.1,halves:t>=T.sweep?70*eout(seg(t,T.sweep,T.sweep+0.5)):0}); car(F,CAR2,t,{col:'#3a3f48'}); pane(F,t); crater(F,t); trench(F,t);
    const bk=pick(F,b0.im), nk=pick(F,g0.im), bs=bkS(t), ns=ninjaS(t), bh=(HT[bk]||H)*bs, nh=(HT[nk]||H)*ns;
    // ⚡ vệt (không vẽ người): Ninja lao chém từ trên · Ninja lướt vào 3 nhát · Berserk lao quét · LƯỚT QUA NHAU
    const dashN=W.dash(F,t,T.leap-0.25,T.leap,[250,100,0],[40,170,0],{w:28,col:'170,210,255'})||W.dash(F,t,T.c0+0.15,T.c1-0.14,[610,95,400],[110,95,0],{w:28,col:'170,210,255'});
    const dashB=W.dash(F,t,T.sweep-0.32,T.sweep-0.1,[-20,100,0],[150,100,0],{w:40,col:'255,50,40',core:'90,20,30'});
    const passB=W.dash(F,t,T.cut-0.28,T.cut-0.01,[-180,110,0],[BCX,100,0],{w:46,col:'255,40,30',core:'80,10,20'}), passN=W.dash(F,t,T.cut-0.28,T.cut-0.01,[-440,95,0],[NCX,95,0],{w:30,col:'170,210,255'});
    if(t>=T.cut-0.16&&t<T.cut+0.1){ const P=K.proj(F.B,-330,100,0); if(P) F.list.push({d:P.d-20, fn:()=>{ const g=F.g, k=1-Math.abs((t-(T.cut-0.12))/0.12); if(k<=0) return; g.save(); g.globalCompositeOperation='lighter'; const R=260*P.s*(0.6+k), gr=g.createRadialGradient(P.x,P.y,0,P.x,P.y,R); gr.addColorStop(0,`rgba(255,255,255,${k})`); gr.addColorStop(0.3,`rgba(255,120,90,${0.6*k})`); gr.addColorStop(1,'rgba(255,60,40,0)'); g.fillStyle=gr; g.beginPath(); g.arc(P.x,P.y,R,0,TAU); g.fill(); g.restore(); }}); }
    const bLook=t<T.formed?{x:b0.x-500,z:b0.z}:(t>=T.cut&&t<T.howl-0.4)?{x:b0.x-500,z:b0.z}:(t>=T.emerge-0.2&&t<T.turnB-0.25)?{x:b0.x+400,z:0}:{x:g0.x,z:g0.z};   // sau Kamui: còn nhìn chỗ Ninja biến mất (phía trước) → xoay người
    if(bs>0.02&&!dashB&&!passB) W.actor(F,{key:bk,views:bk==='B0'?BVIEW:null,dir:DIR[bk]||-1,x:b0.x,z:b0.z,y:b0.y,h:bh,look:bLook,smear:b0.sm,shadow:b0.y<200,
      aura:rk>0.05?{preset:'haki',k:0.35+0.65*rk,seed:7}:null, white:(t>=T.c3&&t<T.c3+0.06)||(t>=T.f4&&t<T.f4+0.07)?1:0,
      life:{breath:t>=T.kneel&&t<T.rage+0.6?1.6:0.6,wind:0.6,squash:K.squash(hs(t),T.slam,0.35,0.1)}});
    if(ns>0.02&&t<T.cut&&!dashN&&!passN) W.actor(F,{key:nk,views:nk==='N0'?NVIEW:null,dir:DIR[nk]||-1,x:g0.x,z:g0.z,y:g0.y+(HT[nk]||H)*(1-ns)*0.5,h:nh,look:{x:b0.x,z:b0.z},smear:g0.sm,shadow:ns>0.6&&g0.y<150,
      life:{breath:0.5,wind:1.0,squash:K.squash(hs(t),T.perch,0.35,0.1)}});
    crowsGather(F,t);
    K.smoke(F,{x:0,z:300,t0:-0.3,n:12,spread:1700,rise:30,life:3,size:90,seed:1,swirl:0.2,a:0.22,tint:'150,90,80'});
    if(false) K.sparks(F,{x:b0.x+150,y:5,z:b0.z,t0:Math.floor(t*8)/8,n:4,speed:180,life:0.3,seed:Math.floor(t*8)+600,col:'255,200,120'});   // mũi kiếm kéo lê toé lửa trên nhựa đường
    // 🗡️ 3 kunai → cắm vào BẢN đại kiếm đang dựng ngang (khiên) → bật ra, tia lửa
    for(let i=0;i<3;i++){ const ts=T.kun+0.04+i*0.06, th2=ts+0.2; if(t<ts||t>=th2+0.5) continue; const y=82+(i-1)*24, z=(i-1)*14, A=[230,110,0], B=[-165,y,z];
      if(t<th2){ const u=seg(t,ts,th2), x=lerp(A[0],B[0],u), yy=lerp(A[1],B[1],u); W.line(F,[[x,yy,z],[x+40,yy+2,z]],4,'#c8ccd6',{glow:'rgba(255,255,255,0.35)'}); }
      else { const v=t-th2; W.line(F,[[B[0]+v*300,y+v*420-v*v*900,z+(i-1)*v*300],[B[0]+18+v*300,y+v*420-v*v*900+6,z+(i-1)*v*300]],4,'#c8ccd6'); if(v<0.1) K.sparks(F,{x:B[0],y,z,t0:th2,n:12,speed:420,life:0.3,seed:70+i,col:'255,230,160'}); } }
    // ⚔️ kiếm va kiếm (đỡ) / chém trúng
    for(const tt of CLASHES) if(t>=tt&&t<tt+0.6){ const [cx,cz]=mid(tt), u=seg(t,tt,tt+0.45), y=tt===T.turnB?150:tt===T.f1?170:tt===T.f2?40:95; K.ring(F,cx,cz,30+200*eout(u),7,0.6*(1-u),'255,210,160');
      K.sparks(F,{x:cx,y,z:cz,t0:tt,n:34,speed:700,life:0.5,seed:(tt*10)|0,col:'255,220,150'}); }
    for(const [tt,col] of HITS) if(t>=tt&&t<tt+0.6){ const v=at0(tt).b; K.sparks(F,{x:v.x,y:tt===T.c3?120:90,z:v.z||0,t0:tt,n:22,speed:520,life:0.45,seed:(tt*13)|0,col}); K.smoke(F,{x:v.x,z:v.z||0,t0:tt,n:6,spread:140,rise:40,life:0.9,size:40,seed:(tt*7)|0,a:0.45}); }
    if(t>=T.turnB&&t<T.turnB+0.7){ const u=seg(t,T.turnB,T.turnB+0.6); K.ring(F,60,0,40+260*eout(u),12,0.6*(1-u),'240,220,200'); K.debris(F,{x:60,y:5,z:0,t0:T.turnB,n:20,speed:600,life:0.9,size:18,seed:91,col:'#4a4246'}); }   // cú đỡ xoay người: mặt đường lõm vòng
    if(t>=T.kneel&&t<T.rage+0.7) for(let i=0;i<3;i++){ const ph=((t-T.kneel)*0.9+i/3)%1; W.line(F,[[60+i*8,70-ph*70,6],[60+i*8,66-ph*70,6]],3,`rgba(160,10,10,${1-ph})`); }   // máu nhỏ giọt
    const bR=170*(1+1.3*rk), bC=rk>0.4?'255,70,50':'230,200,190', nC='210,230,255';
    strike(F,t,T.clash,'N',{tilt:-60,y:150,col:nC,pre:0.14}); strike(F,t,T.clash,'B',{tilt:-30,y:120,Rmax:bR,col:bC});
    strike(F,t,T.slam,'B',{tilt:-70,y:140,R:bR*1.15,span:120,col:bC,pre:0.12});
    strike(F,t,T.sweep,'B',{tilt:-6,y:100,Rmax:bR*1.2,col:bC,pre:0.2});
    strike(F,t,T.c1,'N',{tilt:-10,y:100,col:nC,pre:0.1}); strike(F,t,T.c2,'N',{tilt:35,y:70,col:nC,pre:0.1,flip:true}); strike(F,t,T.c3,'N',{tilt:-30,y:110,col:nC,pre:0.1});
    strike(F,t,T.hit60,'B',{tilt:-4,y:95,Rmax:bR,col:bC,pre:0.16});
    strike(F,t,T.turnB,'N',{tilt:-80,y:200,col:nC,pre:0.14}); strike(F,t,T.turnB,'B',{tilt:-60,y:130,Rmax:bR,col:bC,pre:0.16,flip:true});
    strike(F,t,T.f1,'N',{tilt:-75,y:190,col:nC,pre:0.1}); strike(F,t,T.f2,'N',{tilt:5,y:35,col:nC,pre:0.1}); strike(F,t,T.f3,'N',{tilt:0,y:90,col:nC,pre:0.08}); strike(F,t,T.f4,'N',{tilt:-45,y:150,col:nC,pre:0.12});
    for(const [i,tt] of [T.fr1,T.fr2,T.fr3].entries()) strike(F,t,tt,'B',{tilt:i%2?-55:-70,y:140,Rmax:bR*1.1,col:'255,60,40',pre:0.12});
    if(t>=T.slam&&t<T.slam+1.8){ K.debris(F,{x:120,y:10,z:0,t0:T.slam,n:30,speed:900,life:1.3,size:26,seed:31,col:'#4a4246'}); K.smoke(F,{x:120,z:0,t0:T.slam,n:14,spread:420,rise:120,life:1.6,size:120,seed:32,a:0.55,tint:'130,104,96'});
      if(t<T.slam+0.6){ const u=seg(t,T.slam,T.slam+0.6); K.ring(F,120,0,40+380*eout(u),12,0.55*(1-u),'240,220,200'); } }
    if(t>=T.sweep&&t<T.sweep+1.0) K.sparks(F,{x:385,y:60,z:-35,t0:T.sweep,n:30,speed:600,life:0.6,seed:93,col:'255,200,140'});   // thép xe bị xẻ
    if(t>=T.glass&&t<T.c0) K.debris(F,{x:PANE.x,y:110,z:PANE.z-15,t0:T.glass,n:46,speed:420,grav:1500,life:T.c0-T.glass,size:15,seed:95,col:'rgba(190,225,255,0.55)',edge:'rgba(255,255,255,0.9)',tri:true});   // (23/11 anh chê) kính vỡ = mảnh TAM GIÁC trong suốt viền sáng, văng mạnh rồi RƠI NHANH nằm trên đất (trước đây: lục giác bay vọt, lơ lửng như tuyết)
    if(t>=T.glass&&t<T.glass+0.18){ const Q=K.proj(F.B,PANE.x,110,PANE.z-10); if(Q) F.list.push({d:Q.d-5, fn:()=>{ const g=F.g, k=1-seg(t,T.glass,T.glass+0.18); g.save(); g.globalCompositeOperation='lighter'; const rg=g.createRadialGradient(Q.x,Q.y,0,Q.x,Q.y,260*Q.s); rg.addColorStop(0,'rgba(255,255,255,'+k+')'); rg.addColorStop(0.3,'rgba(190,225,255,'+(0.6*k)+')'); rg.addColorStop(1,'rgba(190,225,255,0)'); g.fillStyle=rg; g.fillRect(Q.x-260*Q.s,Q.y-260*Q.s,520*Q.s,520*Q.s); g.restore(); }}); }   // loé đúng khung đập kính
    if(rk>0.5&&t<T.fall){ K.smoke(F,{x:b0.x,z:b0.z,t0:Math.floor(t*5)/5,n:3,spread:60,rise:160,life:0.9,size:60,seed:Math.floor(t*5)+400,a:0.5*rk,tint:'190,40,30'});
      K.sparks(F,{x:b0.x,y:40,z:b0.z,t0:Math.floor(t*6)/6,n:6,speed:260,life:0.6,seed:Math.floor(t*6)+500,col:'255,120,60'}); }
    // 🌀 KAMUI: ① xuyên thấu (thân xoắn quanh lưỡi kiếm) → ② hút Ninja tại chỗ → ③ xoáy mở TRÊN KHÔNG SAU LƯNG Berserk, nhả Ninja lộn ngược ra
    const KS=H*0.375*1.9;
    W.kamui(F,140,70,0,KS*0.55,seg(t,T.hit60-0.06,T.hit60+0.34),{mode:'phase',angle:3});
    W.kamui(F,140,62,0,KS,seg(t,T.kam-0.05,T.kam+0.6),{dir:1});
    W.kamui(F,-170,250,0,KS,seg(t,T.emerge-0.35,T.emerge+0.25),{dir:-1});
    W.powerUp(F,t,(T.fr3+0.85),T.cut-0.28,-180,0,'255,60,40',11,{r:210});   // Berserk: GIẬM → đất nứt + lửa giận
    if(t>=(T.fr3+0.85)&&t<(T.fr3+0.85)+0.9){ const u=seg(t,(T.fr3+0.85),(T.fr3+0.85)+0.7); K.ring(F,-180,0,40+620*eout(u),18,0.75*(1-u),'255,120,80'); K.ring(F,-180,0,30+380*eout(u),10,0.6*(1-u),'255,230,200');
      K.debris(F,{x:-180,y:5,z:0,t0:(T.fr3+0.85),n:34,speed:900,life:1.0,size:22,seed:171,col:'#4a3f44',dir:90,cone:140}); K.smoke(F,{x:-180,z:0,t0:(T.fr3+0.85),n:14,spread:420,rise:60,life:1.2,size:150,seed:172,a:0.55,tint:'120,96,90'}); }
    if(t>=T.fr3+0.5&&t<T.cut-0.25){ const k=seg(t,T.fr3+0.5,T.cut-0.3); for(let i=0;i<18;i++){ const an=hash(i*2.9)*TAU+(t-T.fr3)*(1.6+hash(i)), rr=60+70*hash(i*6.6), y=30+130*hash(i*4.1)+Math.sin(t*3+i)*10, P=K.proj(F.B,-440+Math.cos(an)*rr,y,Math.sin(an)*rr*0.6); if(!P) continue;
        const S=Math.max(1.5,(7+8*hash(i*5.5))*P.s); F.list.push({d:P.d, fn:()=>{ const g=F.g; g.save(); g.globalAlpha=k; g.translate(P.x,P.y); g.rotate(an+1.2); g.fillStyle='#070609'; g.beginPath(); g.ellipse(0,0,S,S*0.32,0,0,TAU); g.fill(); g.restore(); }}); } }   // Ninja: lông quạ đen xoáy quanh người   // 💥 vận lực trước nhát lướt qua nhau
    halves(F,t); crows(F,t); skyEye(F,t);
    slashAt(F,t,T.cut,-330,200,{ang:-24,R:1400,span:150,col:'255,60,40',pre:0.14,post:0.5});
    if(t>=T.cut+TSPLIT+0.05&&t<T.cut+3.2) for(const [i,bx] of BLD_CUT.entries()){ const tb=T.cut+TBLD+0.04*i; if(t<tb) continue; K.debris(F,{x:bx,y:700+200*(i%2),z:1500+250*(i%2),t0:tb,n:18,speed:1300,life:2.2,size:70,seed:140+i,col:'#4d4040'}); K.smoke(F,{x:bx,z:1500+250*(i%2),t0:tb+0.1,n:8,spread:700,rise:700,life:2.4,size:420,seed:150+i,a:0.45,tint:'110,80,66'}); }
    if(t>=T.howl&&t<T.brk){ for(let i=0;i<4;i++){ const ph=((t-T.howl)*1.8+i/4)%1; K.ring(F,-300,0,40+700*ph,16,0.7*(1-ph),'255,70,50'); }
      K.debris(F,{x:-300,y:5,z:0,t0:T.howl,n:30,speed:700,life:1.2,size:20,seed:131,col:'#4a3f44',dir:90,cone:120}); }
    slashAt(F,t,T.brk,-330,150,{ang:-30,R:700,span:160,col:'255,80,60',pre:0.12,post:0.3});
  }
  // 👁️ CỰC CẬN MẮT MANGEKYOU (ảnh Sharingan của game) — nền đen, đồng tử xoay, quầng đỏ, vệt loé
  function eyeFX(F,t){ const A=t>=T.eye&&t<T.hit60-0.15?[T.eye,T.hit60-0.15]:t>=T.gen&&t<T.genE?[T.gen,T.genE]:null; if(!A) return; const g=F.g, VW=F.VW, VH=F.VH, u=seg(t,A[0],A[1]), im=F.I.NJS;
    g.save(); g.fillStyle='#070205'; g.fillRect(0,0,VW,VH);
    const cx=VW/2, cy=VH*0.52, R=VH*0.36*(1+0.08*eout(u)), open=eout(seg(u,0,0.3));
    g.save(); g.beginPath(); g.ellipse(cx,cy,VW*0.42,R*1.15*open+1,0,0,TAU); g.clip(); g.fillStyle='#e9e4e2'; g.fillRect(0,0,VW,VH);
    if(im&&im.complete&&im.naturalWidth){ g.translate(cx,cy); g.rotate(-t*3.5-u*2); g.drawImage(im,-R,-R,2*R,2*R); g.setTransform(1,0,0,1,0,0); }
    g.restore();
    g.globalCompositeOperation='lighter'; const gr=g.createRadialGradient(cx,cy,R*0.6,cx,cy,VW*0.7); gr.addColorStop(0,`rgba(255,40,40,${0.25+0.3*seg(u,0.3,0.6)})`); gr.addColorStop(1,'rgba(255,0,0,0)'); g.fillStyle=gr; g.fillRect(0,0,VW,VH);
    if(u>0.35&&u<0.7){ g.save(); g.translate(cx,cy); g.scale(1,0.04); const s=g.createRadialGradient(0,0,0,0,0,VW*0.6); s.addColorStop(0,'rgba(255,220,220,0.9)'); s.addColorStop(1,'rgba(255,60,60,0)'); g.fillStyle=s; g.beginPath(); g.arc(0,0,VW*0.6,0,TAU); g.fill(); g.restore(); }
    g.globalCompositeOperation='source-over'; g.strokeStyle='#050203'; g.lineWidth=10; g.beginPath(); g.ellipse(cx,cy,VW*0.42,R*1.15*open+1,0,0,TAU); g.stroke();
    g.restore(); }
  function endFX(F,t){ const g=F.g, VW=F.VW, VH=F.VH;
    if(t>=T.eye2&&t<T.fall){ const k=seg(t,T.eye2,T.eye2+0.5), vg=g.createRadialGradient(VW/2,VH*0.55,VH*0.3,VW/2,VH*0.55,VW*0.7); vg.addColorStop(0,'rgba(60,0,0,0)'); vg.addColorStop(1,`rgba(40,0,0,${0.6*k})`); g.save(); g.fillStyle=vg; g.fillRect(0,0,VW,VH); g.restore(); }   // ẢO THUẬT: viền tối đỏ
    if(t>=T.brk&&t<T.fall){ const u=seg(t,T.brk,T.fall); g.save(); g.lineCap='round';
      for(let i=0;i<14;i++){ const an=i/14*TAU+hash(i*3.3)*0.4; let x=CRACK[0]*VW, y=CRACK[1]*VH, L=0; g.beginPath(); g.moveTo(x,y); const Lmax=u*VW*(0.5+0.5*hash(i*5.1));
        while(L<Lmax){ const st=14+18*hash(i*7+L), a2=an+(hash(i*11+L*0.3)-0.5)*0.5; x+=Math.cos(a2)*st; y+=Math.sin(a2)*st; L+=st; g.lineTo(x,y); }
        g.strokeStyle='rgba(255,255,255,0.9)'; g.lineWidth=1.3; g.stroke(); g.globalCompositeOperation='lighter'; g.strokeStyle='rgba(255,200,200,0.25)'; g.lineWidth=4; g.stroke(); g.globalCompositeOperation='source-over'; }
      for(let r=1;r<4;r++){ const R=u*VW*0.12*r; g.strokeStyle='rgba(255,255,255,0.35)'; g.lineWidth=1; g.beginPath(); for(let i=0;i<=14;i++){ const an=i/14*TAU, rr=R*(0.85+0.3*hash(i*r)); i?g.lineTo(CRACK[0]*VW+Math.cos(an)*rr,CRACK[1]*VH+Math.sin(an)*rr):g.moveTo(CRACK[0]*VW+Math.cos(an)*rr,CRACK[1]*VH+Math.sin(an)*rr); } g.stroke(); }
      g.restore(); if(t<T.brk+0.05) K.flash(F,0.5,'#ffffff'); }
    if(t>=T.fall){ g.save(); for(const sh of SHARDS){ const {dx,dy}=shardPos(sh,t); if(dy>1.25) continue; const p=sh.pts.map(([x,y])=>[(x+dx)*VW,(y+dy)*VH]);
        g.strokeStyle='rgba(255,255,255,0.5)'; g.lineWidth=1; g.beginPath(); p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])); g.closePath(); g.stroke();
        g.globalCompositeOperation='lighter'; g.strokeStyle='rgba(255,220,220,0.35)'; g.lineWidth=4; g.beginPath(); g.moveTo(p[0][0],p[0][1]); g.lineTo(p[1][0],p[1][1]); g.stroke(); g.globalCompositeOperation='source-over'; }
      g.restore(); } }
  const SMEAR=[[T.leap+0.1,-1],[T.hit60-0.04,1],[T.turnB-0.04,1],[T.f4-0.04,-1]];
  // 🎵 (13/11 anh chốt: nhạc anime CHẠY DÀI, theme mỗi bài 1 lần) mở đầu KHÔNG nhạc (gió, quạ) → Kokuten (Naruto Shippuden) từ cú kunai
  //    → Berserk nổi điên: Forces (Berserk 1997, Susumu Hirasawa) → LẶNG 0.5s trước nhát lướt qua nhau → ảo thuật: Senya (theme Itachi) tới hết. Âm lượng quy về -25 LUFS.
  // ═════════ 🎌 ĐOẠN ANIME 2s kiểu IAIDO (anh 08/12: khung đánh anime ở cảnh giao tranh chủ chốt · "ưu tiên dùng nguyên bản") ═════════
  //   Chèn ở giây gốc AX (2 con vừa lướt qua nhau, quay lưng vào nhau) — thế giới đứng hình (RETIME giãn 0.001s → AD giây), vẽ 2D toàn khung:
  //   ① nền giấy trắng phẳng, 2 BÓNG ĐEN (ảnh NS + B_SWEEP gốc tô đặc) vút qua nhau, vệt mực ② KHỰNG: quay lưng vào nhau, im — 1 VẠCH ĐỎ hiện trong không trung ở điểm giao
  //   ③ cận Ninja: vạch đỏ chạy ngang người ④ 2 khung impact đỏ / đen → cắt về cảnh gốc: kiếm gãy, đứt đôi. Chỉ trắng – đen – đỏ.
  const AX=T.cut+0.32, AZ=0.001, AD=2.0, au=t=>(t-AX)/AZ, inAn=t=>{ const u=au(t); return u>=0&&u<1; };
  function animeIai(F,t){ const A=window.Fin1Anime; if(!A) return; const g=F.g, VW=F.VW, VH=F.VH, s0=au(t)*AD, s=A.on2(s0), fr=Math.floor(s0*24);
    const GY=VH*0.8, NX=VW*0.78, BX=VW*0.22, NH=VH*0.5, BH2=VH*0.6, INK='#0a0a0c', PAPER='#f2efe8', RED='200,16,30';
    const nk=pick(F,'NS'), bk=pick(F,'B_SWEEP');
    const redLine=(x0,y0,x1,y1,k,w)=>{ if(k<=0) return; A.smear(g,x0,y0,lerp(x0,x1,k),lerp(y0,y1,k),w,RED,1,'source-over'); };
    g.save();
    if(s>=1.65){   // ④ impact đỏ / đen xen kẽ, cuối cùng khung trắng: vạch đỏ cắt ngang bóng Ninja
      const ph=Math.floor((s-1.65)/0.0834), inv=ph%2===0, last=s>=1.9;
      if(last){ A.duo(g,VW,VH,PAPER); } else A.duo(g,VW,VH,inv?'rgb('+RED+')':INK);
      const fg=last?INK:(inv?INK:'rgb('+RED+')'); A.cam(g,VW,VH,{z:1.5,x:-(NX-VW/2)*1.5,y:-(GY-NH*0.5-VH/2)*1.5});
      A.fighter(F,nk,NX,GY,NH,{flip:true,sil:fg}); if(!last) A.spikes(g,NX,GY-NH*0.48,VH*0.45,inv?'10,10,12':'200,16,30',1,ph+4,16);
      if(last){ g.save(); g.strokeStyle='rgb('+RED+')'; g.lineWidth=3; g.beginPath(); g.moveTo(NX-NH*0.7,GY-NH*0.36); g.lineTo(NX+NH*0.7,GY-NH*0.62); g.stroke(); g.restore(); }
      g.restore(); return; }
    A.duo(g,VW,VH,PAPER);   // giấy trắng
    if(s<0.35){   // ① vút qua nhau
      g.fillStyle=INK; g.fillRect(-VW,GY,VW*3,2);   // 1 nét chân trời
      const k=eout(Math.min(1,s/0.25)), nx=lerp(BX-VW*0.1,NX,k), bx=lerp(NX+VW*0.1,BX,k);
      A.speed(g,VW,VH,0,{n:30,col:'rgba(10,10,12,0.55)',seed:21});
      A.smear(g,nx-VW*0.5*(1-k)-VW*0.05,GY-NH*0.5,nx,GY-NH*0.5,NH*0.25,'10,10,12',0.6*(1-k*0.6),'source-over'); A.smear(g,bx+VW*0.5*(1-k)+VW*0.05,GY-BH2*0.45,bx,GY-BH2*0.45,BH2*0.25,'10,10,12',0.6*(1-k*0.6),'source-over');
      A.fighter(F,bk,bx,GY,BH2,{sil:INK}); A.fighter(F,nk,nx,GY,NH,{flip:true,sil:INK});
      if(s>=0.1&&s<0.2) A.star4(g,VW*0.5,GY-VH*0.28,VH*0.3,'200,16,30',1);
    } else if(s<1.3){   // ② KHỰNG: quay lưng, im lặng; vạch đỏ hiện ở điểm giao
      const z=1+0.04*(s-0.35)/0.95; A.cam(g,VW,VH,{z}); g.fillStyle=INK; g.fillRect(-VW,GY,VW*3,2);
      A.fighter(F,bk,BX,GY,BH2,{sil:INK}); A.fighter(F,nk,NX,GY,NH,{flip:true,sil:INK});
      redLine(VW*0.46,GY-VH*0.22,VW*0.68,GY-VH*0.31,Math.min(1,Math.max(0,(s-0.6)/0.12)),VH*0.012);
    } else {   // ③ cận Ninja: vạch đỏ chạy ngang người
      const k=Math.min(1,(s-1.3)/0.25); A.cam(g,VW,VH,{z:1.5,x:-(NX-VW/2)*1.5,y:-(GY-NH*0.5-VH/2)*1.5}); g.fillStyle=INK; g.fillRect(-VW,GY,VW*3,2);
      A.fighter(F,nk,NX,GY,NH,{flip:true,sil:INK}); redLine(NX-NH*0.7,GY-NH*0.36,NX+NH*0.7,GY-NH*0.62,k,NH*0.02);
    }
    g.restore(); }
  const RETIME=[[0,T.fr3+0.45,1],[T.fr3+0.45,(T.fr3+0.85),3.0],[(T.fr3+0.85),T.cut-0.28,2.0],[T.cut-0.28,AX,1],[AX,AX+AZ,AD/AZ],[AX+AZ,T.DUR,1]];   // 🎌 (08/12) chèn đoạn iaido 2s ở AX   // zoom chậm ×3 · vận lực ×2   // (16/11) GỒNG SLOW-MO rồi lao cực nhanh
  CineKit.film(W.retime(RETIME,{ id:'fin1f3', title:'Final 1 · Fight · Ninja Cat vs Berserk Cat', DUR:T.DUR, VW:960, VH:540, fadeIn:false, fadeOut:false,
    imgs:IMG, cast:['ninja','nj','bk'], sfxOk:{zoro_blade:'anh 12/12: chém đôi Ninja dùng đúng tiếng chém đôi bom vĩ thú ở Lore 1 final'},
    sfx:[[0.5,'l2p_rumble',0.45,null,'+ đại lộ đổ nát, gió bụi rền (lớp đuôi của cột sáng)'],[0.05,'se_beam',0.8,null,'cột sáng đỏ giáng xuống giữa đại lộ'],
      [0.9,'se_gogogo',0.3,2.0,'Berserk đứng trong cột sáng đỏ, vác đại kiếm, sức ép dâng'],
      [T.crow,'fin_crow_caw',0.8,null,'quạ đậu cột đèn kêu (cận, anh 12/12 gắn lại)'],
      [T.gather,'fin_crow_fly',0.9,1.4,'cả đàn quạ sà xuống tụ thành Ninja sau lưng'],
      [T.draw,'ep3_shine',0.5,null,'Ninja rút Kusanagi, lưỡi kiếm loé'],
      [T.kun,'ninja_kunai',0.8,null,'Ninja ném 3 kunai'],[T.kun+0.25,'ep3_klunk',0.6,null,'+ 3 kunai cắm vào bản đại kiếm dựng làm khiên, bật ra (lớp của cú ném)'],
      [T.leap-0.2,'se_step_in',0.8,null,'+ Ninja nấp sau loạt kunai, đạp đất bật lên lao chém từ trên (lớp đuôi của cú ném)'],
      [T.clash,'se_sword_clash',1,0.5,'Berserk giơ kiếm đỡ trên: 2 lưỡi kiếm va nhau, khoá kiếm'],[T.clash+0.1,'kn_boom_low',0.55,0.4,'+ lớp trầm: sóng xung kích bùng ra từ cú va kiếm'],
      [T.off,'se_shockwave',0.75,0.5,'Berserk dồn sức thô hất văng Ninja, Ninja trượt lùi'],
      [T.slam-0.6,'se_big_slash',0.85,1.35,'Berserk bổ đại kiếm thẳng xuống (đỉnh tiếng đúng lúc chạm đất)'],
      [T.slam,'se_rock_break',0.9,0.75,'đại kiếm đập vỡ mặt đường thành hố chỗ Ninja vừa đứng'],[T.slam+0.12,'se_wall_break',0.55,0.63,'+ ô tô cạnh hố bị hất lật (lớp của cú bổ)'],
      
      [T.sweep-0.6,'se_big_slash',0.8,0.75,'+ Berserk lao tới quét ngang đại kiếm (lớp đầu của nhát quét)'],
      [T.sweep,'se_impact_stop',0.9,null,'Ninja dựng kiếm đỡ nhát quét, kiếm va kiếm, xe bị xẻ đôi'],
      [T.glass,'se_glass',1,0.35,'+ Ninja bị đánh văng xuyên kính cửa hàng, kính vỡ tung (lớp đuôi của cú đỡ)'],
      [T.out+0.02,'se_whoosh_fast',0.7,0.45,'Ninja bật nhảy vọt ra khỏi cửa hàng qua ô kính vỡ'],[T.out+0.45,'se_step_in',0.7,0.5,'+ Ninja đáp đất ngồi thụp trước cửa hàng (lớp đuôi của cú bật nhảy)'],
      [T.c1,'se_sword_clash',0.85,0.5,'Ninja chém nhát 1, Berserk gạt bằng bản kiếm (va kiếm)'],
      [T.c2,'se_katana_b',0.8,null,'+ chém hất nhát 2, Berserk cắm kiếm đỡ thấp, va kiếm (lớp của tràng 3 nhát)'],
      [T.c3,'se_slash',1,1.2,'nhát 3 lách qua, chém trúng rạch vai Berserk'],[T.c3+0.01,'cine_flesh',0.5,null,'+ lớp thịt nhát chém trúng vai'],
      [T.eye,'nj_sharingan',1,null,'cực cận mắt Mangekyou Sharingan loé, Kamui kích hoạt'],
      [T.hit60-0.45,'se_machdash',0.7,null,'+ Berserk lao tới đâm kết liễu (lớp đầu của cú đâm xuyên)'],[T.hit60-0.1,'ep3_whoosh',0.7,null,'+ đại kiếm đi xuyên qua người Ninja như không khí (lớp của cú đâm)'],
      [T.kam,'ep3_kamui',0.9,1.0,'xoáy Kamui nuốt Ninja'],
      [T.emerge-0.3,'ninja_sub',0.6,0.3,'+ xoáy mở trên không sau lưng Berserk, Ninja lộn ngược lao xuống (lớp của Kamui)'],
      [T.turnB,'se_super_hit',1,0.85,'Berserk xoay người chém đỡ: 2 lưỡi va trên đầu, mặt đường lõm'],[T.turnB+0.1,'se_rock_break',0.6,0.75,'+ mặt đường dưới chân Berserk lún vỡ vòng tròn (lớp của cú va kiếm trên đầu)'],
      [T.f1,'se_katana_a',0.8,null,'lộn qua đầu chém xuống, Berserk đỡ trên (va kiếm)'],
      [T.f2,'se_katana_b',0.75,null,'+ trượt sát đất chém gối, Berserk cắm kiếm đỡ thấp (lớp của tràng đòn)'],
      [T.f3,'se_sword_clash',0.6,null,'+ đâm sườn, Berserk gạt văng (lớp của tràng đòn)'],
      [T.f4,'se_slash',1,0.75,'đạp kiếm bật cao chém chéo xuống, trúng ngực Berserk'],[T.f4+0.01,'cine_flesh',0.55,null,'+ lớp thịt nhát chém trúng ngực'],
      
      [T.rage,'se_gogogo',0.8,1.8,'Berserk nổi điên: lửa đỏ bốc từ chân lên'],
      [T.blitz,'ninja_slash',0.8,0.46,'⚡ 2 con lao vào nhau ĐỐI KHÁNG SIÊU TỐC: tràng kiếm va liên hồi giữa biển lửa'],[T.blitz+0.46,'se_katana_b',0.55,null,'+ kiếm va (lớp của tràng siêu tốc)'],[T.blitz+0.88,'se_slash',0.5,null,'+ vệt chém xé gió (lớp của tràng siêu tốc)'],[T.blitz+1.34,'se_sword_clash',0.6,null,'+ kiếm va nặng (lớp của tràng siêu tốc)'],
      [T.blitz+1.95,'se_bomb',0.9,null,'cú va nổ tung thành cầu lửa lớn, đá văng'],[T.blitz+2.1,'kn_boom_low',0.6,null,'+ lớp trầm của vụ nổ'],[T.blitz+2.76,'se_katana_b',0.6,null,'+ lao ra từ khói nổ, kiếm va tiếp (lớp của tràng siêu tốc)'],[T.blitz+3.22,'se_sword_clash',0.7,0.78,'+ cú va cuối, 2 con bật tách ra (lớp của tràng siêu tốc)'],
      [T.fr1,'se_sword_clash',0.85,null,'bổ nhát 1, Ninja giơ kiếm đỡ, trượt lùi'],[T.fr1+0.1,'cine_heavy_slow',0.45,1.0,'+ lớp trầm nhát bổ 1'],
      [T.fr2,'bk_clang',0.85,0.7,'bổ nhát 2, Ninja đỡ, bị đẩy xa hơn, chân cày rãnh'],
      [T.fr3,'se_impact_stop',0.95,null,'bổ nhát 3, kiếm Ninja rung bần bật, đỡ lùi sát'],[T.fr3+0.1,'cine_heavy_slow',0.5,0.43,'+ lớp trầm nhát bổ 3'],
      [(T.fr3+0.85),'ed_hit4',0.9,0.9,'Berserk GIẬM MẠNH xuống đất: đất vỡ toả, sóng chấn'],[(T.fr3+0.85)+0.1,'se_rock_break',0.6,0.7,'+ lớp trầm: mặt đường rung nứt dưới cú giậm'],[(T.fr3+0.85)+0.4,'se_tremor',0.6,0.94,'+ cả 2 vận lực: đất rung, đá nổi lên (lớp đuôi của cú giậm)'],[T.read-0.12,'ep3_shine',0.5,0.84,'+ đặc tả mắt Berserk loé đỏ, gồng kiếm (lớp của tiếng vận lực)'],
      [T.cut-0.6,'se_big_slash',1,0.4,'Berserk vung đại kiếm chém'],
      [T.cut-0.28,'se_machdash',0.8,0.6,'+ 2 con hoá vệt lao vượt qua nhau (lớp đầu của nhát chém)'],[T.cut-0.12,'se_super_hit',1,0.44,'2 lưỡi kiếm va nhau ở điểm giao (chém), loé'],[T.cut-0.12-1.3,'ed_hit3',0.55,null,'+ lớp edit: tụ lực trong lúc vận lực rồi nổ đúng nhát lướt qua nhau'],
      [AX+AZ*0.0100,'se_whoosh_fast',0.6,0.4,'🎌 anime iaido: 2 bóng đen vút qua nhau trên nền giấy trắng'],[AX+AZ*0.3000,'se_slash',0.85,null,'🎌 anime: vạch đỏ hiện trong không trung — tiếng rút kiếm iai'],[AX+AZ*0.8250,'cine_deep_impact',0.8,0.5,'🎌 anime: 2 khung impact đỏ / đen — vạch đỏ cắt ngang Ninja'],
      [T.cut+TB,'l2p_shatter',0.9,0.9,'+ kiếm Ninja gãy đôi, mũi kiếm văng xoay tít (lớp của nhát chém)'],[T.cut+TSPLIT,'zoro_blade',1.0,null,'+ Ninja đứt ngang người, nửa trên trượt đổ — tiếng chém đôi bom vĩ thú ở Lore 1 final (anh 12/12)'],
      [T.cut+TBLD,'cine_heavy_slow',0.8,0.8,'+ cả dãy nhà hai bên đường bị xẻ ngang đổ sập (lớp đuôi của nhát chém)'],
      [T.crows,'fin_crow_fly',1,1.2,'2 nửa người hoá bầy quạ vỗ cánh bay tán loạn'],[T.crows+0.4,'fin_crow_caw',0.8,null,'+ quạ kêu giữa bầy quạ bay'],
      [T.eye2,'l2p_sub',0.8,2.2,'mắt Sharingan khổng lồ hiện phủ kín bầu trời (ảo thuật)'],
      [T.howl,'bk_howl',1,1.55,'Berserk gầm thét hú lên, hào quang bùng nổ'],
      [T.brk,'se_glass',1,null,'nhát chém làm ảo cảnh nứt toác như mặt kính'],
      [T.fall,'l2p_shatter',0.9,null,'ảo cảnh vỡ tan thành mảnh kính rơi, lộ ra trận khác']],
    duckAuto:{decisive:[T.clash,T.turnB,T.cut]},
    mus:[],   // 🔇 (anh 23/11) BỎ HẾT nhạc nền — anh tự lồng nhạc khi dựng; phim chỉ giữ tiếng hiệu ứng + đòn đánh
    theme:t=>theme(t), shots,
    // 🎬 EDIT (16/11, skill edit-video): impact frame 2 màu ở 3 cú quyết định · gồng lực: đỏ – đen · lướt qua nhau: đường hầm + tách RGB
    impact:t=>{ if(inAn(t)) return 0; const E=K.edit; return E.first(E.impacts(t,(T.fr3+0.85),4,'red',3),E.impacts(t,T.clash,6,'blue',2),E.impacts(t,T.turnB,6,'red',2),E.impacts(t,T.cut-0.12,10,'red',2)); },
    grade:t=>{ if(inAn(t)) return null; const E=K.edit; return E.mix(E.rgb(t,T.clash+0.2,0.5,8),E.duotone(t,T.fr3+0.5,T.cut-0.3,'#3a0806','#ff6a50',0.25,0.7),E.zoom(t,T.cut-0.28,0.16,0.4),E.rgb(t,T.cut+0.2,0.9,14),E.duotone(t,T.howl,T.brk,'#3a0806','#ff5a40',0.3,0.75),E.burn(t,T.brk-0.1,T.brk+0.05,0.06)); },
    shake:t=>{ if(inAn(t)) return 0; let s=0; const h=(a,amp,d)=>{ if(t>=a&&t<a+d) s=Math.max(s,amp*(1-(t-a)/d)); };
      h(0.05,8,0.5); h(T.clash,12,0.5); h(T.slam,14,0.6); h(T.sweep,8,0.4); h(T.glass,6,0.4); h(T.c3,6,0.3); h(T.turnB,12,0.5); h(T.f4,7,0.3); h(T.fr1,6,0.3); h(T.fr2,7,0.3); h(T.fr3,8,0.4); h((T.fr3+0.85),16,0.7); h(T.cut,18,0.8); h(T.brk,10,0.4);
      if(t>=T.howl&&t<T.brk) s=Math.max(s,4+3*seg(t,T.howl,T.howl+0.5)); if(t>=T.fall) s=0;
      if(t>=T.rage&&t<T.fr1-0.6) s=Math.max(s,1.5+2*seg(t,T.rage,T.fr1-0.6)); return s; },
    world, panels, post(F,t){ const fx={shocks:[]}; if(t>=T.fall||inAn(t)) return fx; const sh=(a,x,y,rm,d,str)=>{ if(t>=a&&t<a+d){ const u=(t-a)/d; fx.shocks.push({x,y,z:0,r:20+rm*eout(u),w:26,str:str*(1-u)}); fx.chroma=Math.max(fx.chroma||0,1.5*(1-u)); } };
      sh(T.clash,-110,110,420,0.6,26); sh(T.slam,120,20,520,0.7,24); sh(T.turnB,30,150,420,0.6,26); sh(T.cut,-330,90,520,0.7,30); sh(T.howl,-300,90,700,1.0,26);
      if(t>=T.rage&&t<T.fr1-0.6){ fx.chroma=Math.max(fx.chroma||0,0.8); } return fx; },
    screen(F,t){ const g=F.g, VW=F.VW, VH=F.VH; F.t=t; if(inAn(t)){ animeIai(F,t); return; }
      if(t>=T.cut+TBLD-0.04&&t<T.cut+TBLD+0.7){ const u=seg(t,T.cut+TBLD-0.04,T.cut+TBLD+0.08), f=1-seg(t,T.cut+TBLD+0.15,T.cut+TBLD+0.7), y0=VH*0.47, y1=VH*0.33, xe=VW*u;
        g.save(); g.globalCompositeOperation='lighter'; g.lineCap='round';
        for(const [lw,col,al] of [[26,'255,50,30',0.35],[10,'255,120,90',0.7],[3,'255,250,245',1]]){ g.strokeStyle=`rgba(${col},${al*f})`; g.lineWidth=lw; g.beginPath(); g.moveTo(0,y0); g.lineTo(xe,y0+(y1-y0)*(xe/VW)); g.stroke(); }
        g.restore(); }
      eyeFX(F,t); endFX(F,t); if(C) C.wipeBlob(F,t,T.eye2-0.1,0.2,'#a00000');
      if(t>=T.leap-0.25&&t<T.clash) K.panLines(F,{k:0.5,ang:0,n:20});
      if(t>=T.hit60-0.45&&t<T.hit60) K.panLines(F,{k:0.5,ang:0,n:20});
      if(t>=T.plant+0.2&&t<T.f4) K.speedLines(F,{k:0.3,n:40,r0:0.45});
      if(t>=T.rage&&t<T.fr1-0.6) K.speedLines(F,{k:0.35,n:50,r0:0.45,col:'rgba(255,80,60,0.5)'});
      if(t>=T.howl&&t<T.brk-0.25) K.speedLines(F,{k:0.45,n:60,r0:0.42,col:'rgba(255,70,50,0.55)'});
      for(const [c,dir] of SMEAR) if(Math.abs(t-c)<0.04) W.smearFrame(F,dir*0.05);
      if(t>=T.f4&&t<T.f4+0.05) K.flash(F,0.3,'#ffd0c8'); if(t>=T.cut&&t<T.cut+0.06) K.flash(F,0.4,'#ffd0c8');
      K.sfxText(F,'CLANG!',VW*0.52,VH*0.3,{t0:T.clash,life:0.7,px:82,rot:-7}); K.sfxText(F,'CLANG!',VW*0.45,VH*0.22,{t0:T.turnB,life:0.6,px:70,rot:6});
      K.shatter(F,t,T.fr3+1.05,T.cut-0.28,{cx:0.5,cy:0.55,col:'255,70,50',mode:'out',out:0.3});   // 💠 không gian nứt mảng đỏ toả ra từ giữa 2 con
      K.letterbox(F,t<T.crow?1:0);
      K.vignette(F,0.5); } }));
})();
