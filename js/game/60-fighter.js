class Fighter {
  constructor(slotIdx, team, x, y){
    const char = getSlotChar(slotIdx);
    const def = CHAR_DEFS[char.charKey] || CHAR_DEFS.huhcat;
    if(window.ASSETS) ASSETS.loadChar(def.key);   // 📦 vào trận → tải ngay ảnh/tiếng của nhân vật này (nếu chưa tải)
    this.slotIdx=slotIdx; this.type=def.key; this.team=team;
    this.name=char.name||def.defaultName;
    this.emoji=def.emoji; this.color=def.color;
    this.maxHp=def.hp; this.hp=def.hp;
    this.topSpeed=def.speed*MOVE_MULT*(def.key==='gigachad'?0.75:1); this.size=def.size*1.2*_memeScale();
    // 🗿 GIGACHAD: lưu lại size GỐC (trước mọi lần phình to) để tính % tăng thật (mốc so sánh ngưỡng 50%) và
    // để tính hệ số khuếch đại dame (this.size/this._gcBaseSize) — xem takeDamage()/doAbility()/isRaging.
    if(def.key==='gigachad') this._gcBaseSize=this.size;
    this.x=x; this.y=y;
    const angle=Math.random()*Math.PI*2;
    this.vx=Math.cos(angle)*def.speed*0.15;
    this.vy=Math.sin(angle)*def.speed*0.15;
    this.cooldown = (this.type==='popcat'||this.type==='droolingcat') ? 80 : 0; // popcat/droolingcat base AS 0.75 = 80 frames
    this.dashCD=0; this.dashActive=false;
    this.chargeTimer=0; this.charging=false;
    this.huhCharging=false; this.huhChargeTimer=0; // huh cat charge
    this.flash=0; this.reflectFlash=0; this.dead=false;
    this.idleAnimKey = char.idleAnim || 'bounce';
    this.facingDefault = (this.type==='morsecat' || this.type==='ninjacat' || this.type==='poordog' || this.type==='saiyanmarmot' || this.type==='breadcat') ? 'left' : (char.facing || 'right'); // which way the image faces by default · 📡 3 ảnh khẩu hình Morse Cat quay mặt TRÁI
    this.animTick = Math.floor(Math.random()*1000);
    this.actionState = 'idle'; // idle | attack | hurt | run
    this.actionTimer = 0;
    // 🎁 RICK ROLL: hộp quà tự thả (this.type==='rickroll', xem doAbility()/_rickrollTick()); _rrDanceT/_rrIsRick
    // dùng cho BẤT KỲ ai bị lừa (không chỉ Rick Roll) nên đặt ở constructor chung, không phải nhánh riêng.
    this._rrBoxes = [];        // {x,y,type:'troll'|'heal'|'dmg'|'speed', spawnT}
    this._rrNextAt = 0;        // hộp ĐẦU TIÊN thả ngay khi hết _introLock (=1s vào trận), từ hộp thứ 2 mới tính CD 4s
    this._rrDanceT = 0;        // còn bao nhiêu tick đang bị khoá nhảy theo nhạc (0 = không dính)
    this._rrIsRick = false;    // true = đây là Rick đang nhảy cùng nạn nhân (lật vòng 3 ảnh tư thế nhảy, xem draw())
    this.popcatMouthOpen = false;
    this.popcatMouthTimer = 0;
    this.popcatCooldownMin = 0.75;
    this.attackAvatarTimer = 0; // show attack avatar for N frames
    this.skill1AvatarTimer = 0; // show skill 1 avatar for N frames
    this.skill2AvatarTimer = 0; // show skill 2 avatar for N frames
    this.skill3AvatarTimer = 0; // show skill 3 avatar for N frames
    // doge state — đếm số đòn ăn được (0-5), đủ 5 thì biến hình Buff Doge trong 10s rồi tự trở lại bình thường
    this.dogeBuffed = false;
    this.dogeTransformFlash = 0;
    this._dogeHitCount = 0;
    this._dogeBuffTimer = 0;
    this.ricardoDanceTimer = 0;
    this.ricardoDanceCooldown = 120; // first dance after 2s
    this.ricardoDameBuff = 10;
    this.ricardoRageBuffTimer = 0; // +10 dame mỗi giây khi rage
    this.ricardoSwapTimer = 0;
    this.discoLights = [];
    this.cloneOwner = null;
    this.stun=0;
    this.burn=0; this.burnTickCD=0;
    this.rage=false; this.rageFlash=0; // pepe rage
    this.poisonStacks=0;  // stacked DOT stacks from puddles
    this.poisonTimer=0;   // frames remaining for current poison effect
    this.poisonTickCD=0;  // tick countdown for poison DOT
    this._coughStepCount=0;    // số lần đã dẫm mầm bệnh Cough Cat (tối đa 5) — độc riêng, KHÔNG dùng chung poisonStacks vì tốc độ khác (10/20/30/40/50)
    this._coughPoisonTimer=0;  // frames còn lại của độc mầm bệnh hiện tại
    this._coughPoisonTickCD=0; // tick countdown 1s/lần dame
    this._iceSlowTimer=0; // ice punch slow (no snail icon)
    this._pakistanSlowTimer=0; // Pakistan Guy: "I'm disappointed" slow debuff
    // ── Pakistan Guy ──
    this._pgCD = 180; // 3s giữa các lần hét
    // ── Yelling Women ──
    this._ywCD = 180; // 3s giữa các lần tích lực+chửi
    this._ywCharging = false;
    this._ywChargeTimer = 0;
    this._ywRedMode = false; // 30% roll lúc bắt đầu tích lực — true = ném mèo thay vì bắn icon
    // ── Maxwell - The Cat: state machine 'spin'(2s, di chuyển bình thường + xoay icon) → 'reveal'(0.3s, dừng chọn) → 'using'(đánh tới khi hết bền) → ('postuse_wait' 1s riêng cho TNT/steak) → lặp lại ──
    this._mwPhase = 'spin';
    if(this.type==='maxwell' && typeof EFK!=='undefined') EFK.want('maxwell/XSlash');   // 🎆 nạp sẵn hiệu ứng Effekseer nhát chém Excalibur ngay đầu trận
    this._mwSpinTimer = 120;   // 2s xoay vòng
    this._mwRevealTimer = 0;   // 0.3s dừng lại chọn
    this._mwPostUseTimer = 0;  // 1s chờ sau khi đặt TNT/ăn steak rồi mới xoay lại
    this._mwEatTimer = 0;      // 1.6s đang ăn steak (rung người kiểu Minecraft)
    this._mwSpinIcon = 'diamond_sword';
    this._mwItem = null;       // 'diamond_sword'|'lava_bucket'|'steak'|'tnt'|'wooden_sword'
    this._mwUseTimer = 0;      // đếm ngược 6s cầm vật phẩm (kiếm/xô) — hết giờ tự vỡ chuyển vũ khí mới, không cần dùng hết lượt
    this._mwAtkCD = 0;         // cooldown riêng cho đòn đánh của vật phẩm đang cầm
    this._mwTntId = null;      // id bẫy TNT (trong mảng maxwellTnts) đang đặt, nếu có
    this._mwMusic = null;      // nhạc quay vòng (maxwell_dance) — pause khi dừng xoay, play tiếp (không reset) khi xoay lại
    this._mwSteakSpeedTimer = 0; // ăn steak xong: +20% tốc di chuyển trong 1 khoảng thời gian
    // ── King Cheems ──
    this._kcPhase = 'laser';   // 'laser' (còn >50% HP, bắn tia) | 'healaura' (≤50% HP, chỉ hồi máu cho Knight)
    this._kcLaserCD = 60;      // 1s giữa các tia laser
    this._kcHealCD = 240;      // 4s giữa các lần toả hào quang hồi máu
    this._kcKnightIds = [];    // id 2 Doge Knight đã triệu hồi (chỉ hồi đúng quân mình)
    this._kcSummoned = false;  // ⚠️ CHỈ triệu hồi Knight ĐÚNG 1 LẦN cả trận. Trước đây khi 2 Knight chết hết thì _kcPhase
                               // quay lại 'laser', mà nhánh 'laser' lại tự triệu hồi khi máu ≤50% → đẻ Knight mới vô hạn.
    this._kcChatCD = 0;        // cooldown chung giữa các lần Knight bật bong bóng thoại bênh King
    this._kcShielded = false;  // khiên bất tử — kích hoạt khi lẽ ra chết mà còn ≥1 Doge Knight sống; máu dừng ở 1, chỉ chết khi CẢ 2 Knight bị diệt
    // ── Kermit the Frog ──
    this._kmPhase = 'wave';    // 'wave' (còn >40% HP, bắn sóng âm đẩy lùi) | 'dark' (≤40% HP, Darkside Kermit, lightsaber staff cận chiến + hút địch)
    this._kmWaveCD = 0;        // cooldown giữa các đợt sóng âm
    this._kmSaberIgniteT = 0;  // hoạt cảnh rút lightsaber staff lúc vừa transform (giống _cvIgniteT của Catvader nhưng lan ra 2 đầu từ giữa)
    this._kmMeleeCD = 0;       // cooldown chém cận chiến (Darkside)
    this._kmAtkTimer = 0;      // đang trong pha xoay gậy tấn công (Darkside) — dùng để vẽ animation xoay
    this._kmPullCD = 0;        // cooldown giữa các lần hút địch (Darkside)
    this._kmPullTimer = 0;     // đang hút địch (Darkside) — còn >0 thì mỗi frame kéo địch về _kmPullTargetX/Y
    this._kmPullTargetX = 0; this._kmPullTargetY = 0;
    this._kmPullWaveT = 0;   // vòng sóng âm đỏ hiển thị lúc hút (co lại về phía Kermit) — xem draw()
    // ── Cough Cat ──
    this._coughCD      = 90;  // 1.5s giữa các lần ho (giảm từ 3s) — không cần chạm địch, chạy theo cadence riêng
    this._coughTimer   = 0;    // đang ho — còn >0 nghĩa là đang trong pha ho 2s
    this._coughMusic   = null; // nhạc cough_meme — phát khi đang ho, pause khi không, resume không reset (giống Maxwell/Nyan Cat)
    // ── Spider Cat ──
    this._spiderHitCD  = 0; // debounce chống trigger nhiều lần liên tiếp trong lúc đang tách ra khỏi va chạm (xem bounceWalls()/_bounceFighters())
    this._spiderBaseSpeed = this.topSpeed; // tốc gốc lúc mới sinh — dùng để tính phần tốc CỘNG THÊM (topSpeed hiện tại - gốc) → cộng tương ứng vào dame va chạm
    // ── Flower Cat ──
    this._flowerCD     = FW_CD; // hoa đầu chạm sàn đúng giây 3 (Flowery thả từ giây 2.5); sau mỗi lần Siêu Việt cũng 3s (anh 15/12 tối)
    // ── Loading Cat ──
    this._loadPhase      = null;  // 'loading' | 'moving' — null lúc đầu, tự khởi tạo ở lần doAbility() đầu tiên
    this._loadPhaseTimer = 0;
    this._loadMusic      = null;  // nhạc loading_sound — phát khi đang 'loading', pause khi đang 'moving' (giống Maxwell/Nyan/Cough Cat)
    // ── Capybara ──
    this._cbFused        = true;     // ⭐ VÀO TRẬN LÀ ĐÃ DUNG HỢP sẵn (2 con cưỡi nhau). Ăn đòn chí mạng mới bật văng ra 2 con.
    this._cbRejoinT      = 0;        // đếm ngược 5s ở dạng tách; về 0 mà còn đủ 2 con → hợp lại + hồi đầy máu
    this._cbIsKnife      = false;    // thân Fighter hiện đang MANG THÂN CON CẦM DAO (sau khi con không dao gục)
    this._cbLostBody     = false;    // đã mất 1 trong 2 con ở dạng tách → vĩnh viễn không hợp lại được nữa
    this._cbSplitFx      = 0;        // hoạt ảnh xoay lộn lúc vừa bị bật văng ra
    // (đã bỏ _cbSpinAngle/_cbHitCD: Capybara Thường không còn XOAY nữa mà chuyển sang tích lực + lao HÚC,
    //  dùng chung bộ cờ _cbCharging/_cbDashing/_cbChargeCD với dạng dung hợp)
    this._cbFuseFlash    = 0;        // thời gian nhấp nháy lúc vừa dung hợp
    this._cbChargeCD     = 150;      // vào trận đợi 2.5s mới bắt đầu tích lực cho cú húc đầu tiên
    this._cbCharging     = false;    // đang tích lực trước khi lao (dạng dung hợp)
    this._cbChargeTimer  = 0;
    this._cbDashing      = false;    // đang lao thẳng tới sau khi tích xong
    this._cbDashTimer    = 0;
    this._cbDashVx       = 0;        // vector lao ĐÃ KHOÁ lúc bắt đầu dash — không bám đuổi, có thể húc trượt nếu địch né kịp
    this._cbDashVy       = 0;
    this._cbSlashCD      = 0;        // cooldown chém dao cận chiến (dạng dung hợp)
    // ── Mewing Cat ──
    this._mewCD          = 60;      // 1s/lần đổi giữa dáng thường và mewing
    if(this.type==='mewingcat') this._mewEnd = Math.random()<0.5 ? 'purple' : 'void';   // ♾️ (anh 07/12) 50/50 mỗi trận: thanh cũ → Hollow Purple · THANH MỚI → Infinite Void
    // 🦭 YUKI: _ykBounce >0 = đang bay như quả bóng có đà (_ykSpd tốc độ thật, _ykTgt tốc độ đích, cộng dồn khi bị đánh); _ykWallHit = đã nảy tường lần nào
    // trong cú bay này chưa (chỉ khi ĐÃ nảy tường thì cú húc mới hất văng được đối thủ);
    // _ykJelly/_ykJellyMag = rung như thạch, biên độ theo độ nặng của đòn vừa ăn.
    this._ykBounce=0; this._ykWallHit=false; this._ykVx=0; this._ykVy=0; this._ykSpd=0; this._ykTgt=0; this._ykSinceHit=0;
    this._ykPending=0;   // 🎯 cục dame phản đang mang theo trong cú bay; húc trúng mới giao, trượt là mất
    this._ykJelly=0; this._ykJellyMag=0; this._ykHitCD=0;
    this._mewPhase       = 'normal'; // 'normal' | 'mewing'
    this._mewPoseIdx     = 0;        // 0-2, tư thế mewing đang hiện (random mỗi lần vào 'mewing')
    this._mewPoses       = [false,false,false,false]; // 🎲 SƯU TẦM ĐỦ BỘ (kiểu Rubik Cat): mỗi ô = 1 tư thế mewing.
                                     // Tư thế bốc ngẫu nhiên nên trùng lại là phí lượt — phải ra đủ 4 tư thế KHÁC NHAU
                                     // mới ăn thưởng, chứ không phải cứ mewing 4 lần là xong.
    this._mewStatueCount = 1;        // số tượng đá triệu hồi MỖI lần mewing — +1 mỗi khi thanh đầy (đủ 3)
    this._mewMusic       = null;     // nhạc mewing_song — phát khi đang mewing, pause khi đang dáng thường (giống Maxwell/Nyan Cat)
    // ── Smart Guy ──
    this._sgCD           = 30;       // countdown tới lượt quay số tiếp theo
    this._sgSpinTimer    = 0;        // đếm ngược lúc đang quay 3 ô số (1.6s gốc, rút ngắn dần theo _sgThinkStacks) — giá trị CHỐT đã roll sẵn ngay lúc bắt đầu, đây chỉ là hiệu ứng quay che đi
    this._sgDisplayVal   = 0;        // giá trị IQ đã CHỐT (0 = chưa roll lần nào) — 3 ô số dừng lần lượt hiện ra đúng giá trị này khi đang quay
    this._sgIsFinal      = false;    // đã quay xong (cả 3 ô đã dừng), đang ở pha giữ kết quả
    this._sgResultTimer  = 0;        // giữ style "to đậm" của số CHỐT trong 1 khoảng ngắn trước khi mờ dần vào nhịp spin tiếp theo
    this._sgThinkStacks  = 0;        // số lần đã roll >150 — mỗi lần +20% tốc roll, cộng dồn không giới hạn
    this._sgJackpotBonus = 0;        // +3% tỉ lệ roll ra đúng 200 (jackpot) mỗi lần roll HIGH IQ (>150, chưa phải 200) — cộng dồn tới khi roll ra 200 thật thì reset về 0
    this._sgProj         = null;     // số IQ đang bay về phía địch sau khi chốt kết quả — {x,y,tx,ty,val}, null = không có gì đang bay
    this._sgIntervalCur  = 96;       // độ dài (tick) của lượt quay GẦN NHẤT — dùng để đồng bộ GIF "đang suy nghĩ" + tốc độ 3 ô dừng lần lượt
    this._sgRestTimer    = 0;        // nghỉ 1.5s SAU KHI bắn trúng, trước khi bắt đầu suy nghĩ (roll) lại — không hiện số IQ trong lúc này
    this._sgHoldTimer    = 0;        // giữ hiện số CHỐT rõ ràng 0.4s (giây 1.6→2.0) sau khi random dừng lại, trước khi thực sự bắn đi/tự dame
    this.animRecoil=0; this.animShake=0; this.animSquash=0;
    this.animPulse=0; this.animBump=0; this.animShot=0; this.animAngle=0;
    // ── German Cat ──
    this.germanSpeechCD  = 120; // 2s đến lần phát biểu đầu tiên
    this.germanSpeechTimer = 0; // đang phát biểu (240f = 4s)
    // ── OIIA Cat ──
    this._uiaSpin       = null; // looping spin audio
    this.oiiaIdleTimer   = 120; // 2s hồi chiêu
    this.oiiaSpinTimer   = 0;   // đang xoay — đếm ngược, độ dài = đúng 1 vòng lặp GIF ảnh "Đánh thường" (xem chỗ set giá trị)
    this._oiiaSpinMax    = 120; // tổng số tick của 1 lần xoay (lưu lại để tính % cho hiệu ứng vòng mờ motion-blur)
    // 🕺 OIIA CAT — dạng Hiphop VĨNH VIỄN dưới 25% HP: đứng yên, -25% dame nhận, cứ 1s mở cổng ra 1 UIA nhỏ (xem uiaClones)
    this._uiaHiphop = false;
    this._uiaPortalCD = 0;
    // ── Beluga Cat ──
    this.belugaChatCD    = 63; // 1.05s chờ trước lần nhắn đầu tiên (đã tăng tốc 30%)
    this.belugaChatTimer = 0;   // đang nhắn tin
    this.belugaMsgLen    = 0;   // 0=ngắn 1=trung 2=dài 3=toxic
    this.belugaPity      = 0;   // "pity": mỗi lần KHÔNG ra tin nhắn đỏ (toxic) thì +5% tỉ lệ lần sau, ra đỏ thì reset về 0
    // ── Scream Cat ──
    this.screamCooldown  = 0;   // CD giữa các lần hét (tránh spam)
    this._scMax          = 10;  // 😱 dame LỚN NHẤT từng nhận 1 đòn — chính là dame cú hét (vào trận = 10)
    this._scTick         = 0;   // đếm tới cú hét kế (mỗi 2s)
    this._scPop          = 0;   // nảy số khi vừa lập kỷ lục mới
    this._screamWaveT    = 0;   // wave visual timer (tách khỏi CD)
    // ── The Void ──
    this.voidBlackHoleCD  = 240;  // 4s CD
    this.voidCharging     = 0;    // đang dừng để tạo hố đen (30f)
    // ── Banana Cat ──
    this._cryCD           = 60;   // 1s trước lần khóc đầu
    this._cryTimer        = 0;   // đang khóc (>0 đếm ngược)
    // ── SUS Cat ──
    this._susCD = 60; // 1s before first summon
    // ── Nyan Cat ──
    this.nyanRainbowStart = null;  // {x,y} điểm bắt đầu trail
    this.nyanTracking     = false; // đang kéo trail
    this.nyanPath         = [];    // path points khi đang kéo
    this.nyanWallCD       = 0;     // cooldown tường để tránh trigger liên tục
    this._nyanMusic       = null;  // nhạc nyan_theme — phát khi đang kéo trail (nyanTracking), pause khi không, resume không reset
    // ── Loooong Cat ──
    this.loooongStretch   = 0;    // timer stretch animation
    this.loooongStretchTarget = null;
    // ── Flying Cat ──
    this._fcLaserCD       = 50;   // first laser after ~0.8s
    // ── Confuse Cat ──
    this.confuseBoxCD     = 180;  // 3s CD
    // ── Snooze Cat ──
    this.snoozeCD         = 120;  // 2s CD
    this.snoozeActive     = 0;    // đang ngủ (120f = 2s)
    this.snoozeElapsed    = 0;    // tổng số frame đã ngủ trong lần này
    this.snoozeZzzCD      = 0;
    // ── Sad Cat (Depressed Cat) ──
    this.sadLamentCD      = 60;   // 1s trước lần kêu đầu tiên
    this.sadLamentTimer   = 0;    // đang kêu than (180f = 3s)
    // depression trên địch (lưu trên mỗi fighter)
    this.depressionStacks = 0;    // số điểm depression nhận từ sad cat
    this.depressionKOTimer= 0;    // đếm ngược KO (60f = 1s sau 5 stacks)
    // ── Driver Cat ──
    this.driverCarCD      = DRV_CAR_CD;  // hồi gọi xe
    // ── Knife Cat ──
    this._knifeCD         = 0;
    this._knifeMeleeCD    = 0;
    // ── Evil Larry ──
    this._necMeleeCD      = 0;
    this._necRangedCD     = 120; // khoá 2s đầu trận mới được dùng chiêu xa (NEC 1)
    this._necRangedCharging = false;
    this._necRangedChargeTimer = 0; // 1s tích lực trước khi chiêu xa thực sự kích hoạt
    // ── Holy Cat ──
    this._holyCD          = 0;
    this._holyCounterCD   = 0;
    this._holyBigCount    = 0; // đếm số lần giáng sét (thường + phản đòn) — đủ 5 thì lần cast ĐÁNH THƯỜNG tiếp theo là sét to
    this._introLock       = (FIRST_ATTACK_CD[this.type] ?? 60); // chờ 1 CD trước khi đánh
    this._entryTimer      = 28;  // hiệu ứng lao vào sân đầu trận
    this._entryLanded     = false;
    this._heckerCD        = 0;   // basic melee cooldown
    // Bat Cat: bầy dơi
    this._batCD           = 0;   // cooldown triệu hồi dơi
    this._grappleCD       = 240; // móc dây lướt tường (8s, chờ 4s đầu)
    this._grappleDash     = 0;
    this._grappleAnchor   = null;
    this._grappleTarget   = null;
    // Evil Larry
    this._evilCD          = 90;  // chờ trước lần Evil Mode đầu (1.5s)
    this._evilTimer       = 0;   // đang trong Evil Mode
    this._heckerFlash     = 0;   // frames of active reflect glow on code panel
    this._heckerDmgWindow = [];  // {dmg, t} damage taken trong chu kỳ 3s hiện tại (xem _heckerCycleCD)
    this._heckerCycleCD   = 180; // 3s — hết giờ là chốt tổng dame đã nhận, tính phép tính, KHÔNG phụ thuộc có bị đánh hay không
    this._heckerReflecting= false; // guard against reflect ping-pong
    this._heckerCols      = null;  // lazy matrix columns
    this._heckerCalc      = null;  // phép tính đang gõ {text,result,typed,fired,hold}
    this._holyBeam        = null; // active beam effect
  }

  get enemy(){
    // Mục tiêu = đối tượng địch GẦN NHẤT, tính cả các đơn vị triệu hồi (clone/lính) — coi như char bình thường, không miễn nhiễm
    // (quét đúng NGHĨA "gần nhất" trong toàn bộ fighters — trước đây chỉ lấy fighter khác team ĐẦU TIÊN tìm thấy trong mảng,
    // vô hại với 2 team nhưng SAI khi có từ 3 team trở lên như chế độ 3-Way Battle, vì "đầu tiên" chưa chắc là gần nhất)
    let best=null, bestD=Infinity;
    for(const f of fighters){ if(f.team===this.team||f.dead||_sdGone(f)||f._raidHide) continue; const d=Math.sqrt((f.x-this.x)**2+(f.y-this.y)**2); if(d<bestD){best=f;bestD=d;} }   // (🌑 Sus Dog đã lẩn vào bóng tối: không nhắm được)
    for(const s of commanderSoldiers){ if(s.team===this.team||s.dead||s.hp<=0) continue; const d=Math.sqrt((s.x-this.x)**2+(s.y-this.y)**2); if(d<bestD){best=s;bestD=d;} }
    for(const s of germanSoldiers){ if(s.team===this.team||s.dead||s.hp<=0) continue; const d=Math.sqrt((s.x-this.x)**2+(s.y-this.y)**2); if(d<bestD){best=s;bestD=d;} }
    for(const k of dogeKnights){ if(k.team===this.team||k.dead||k.hp<=0) continue; const d=Math.sqrt((k.x-this.x)**2+(k.y-this.y)**2); if(d<bestD){best=k;bestD=d;} }
    // trước đây THIẾU 2 loại này (mewingStatues/capybaraKnives) — mọi char dùng this.enemy (gần như tất cả) không bao giờ ngắm/đánh trúng được chúng
    for(const s of mewingStatues){ if(s.team===this.team||s.dead||s.hp<=0) continue; const d=Math.sqrt((s.x-this.x)**2+(s.y-this.y)**2); if(d<bestD){best=s;bestD=d;} }
    for(const k of capybaraKnives){ if(k.team===this.team||k.dead||k.hp<=0) continue; const d=Math.sqrt((k.x-this.x)**2+(k.y-this.y)**2); if(d<bestD){best=k;bestD=d;} }
    for(const k of cryCats){ if(k.team===this.team||k.dead||k.hp<=0) continue; const d=Math.sqrt((k.x-this.x)**2+(k.y-this.y)**2); if(d<bestD){best=k;bestD=d;} }
    for(const k of dogeClones){ if(k.team===this.team||k.dead||k.hp<=0) continue; const d=Math.sqrt((k.x-this.x)**2+(k.y-this.y)**2); if(d<bestD){best=k;bestD=d;} }
    for(const k of mspClones){ if(k.team===this.team||k.dead||k.hp<=0) continue; const d=Math.sqrt((k.x-this.x)**2+(k.y-this.y)**2); if(d<bestD){best=k;bestD=d;} }   // 🪓 bản sao Magicspeller
    for(const k of evilSouls){ if(k.team===this.team||k.dead||k.hp<=0) continue; const d=Math.sqrt((k.x-this.x)**2+(k.y-this.y)**2); if(d<bestD){best=k;bestD=d;} }   // 😈 linh hồn Evil Gary
    for(const k of rfHands){ if(k.team===this.team||k.dead||k.hp<=0||k._untarget) continue; const d=Math.sqrt((k.x-this.x)**2+(k.y-this.y)**2); if(d<bestD){best=k;bestD=d;} }   // 👁️ tay bóng tối Friend Raid (đang bay trên không thì không nhắm được)
    for(const k of btcCats){ if(k.team===this.team||k.dead||k.hp<=0) continue; const d=Math.sqrt((k.x-this.x)**2+(k.y-this.y)**2)*_btcTauntK(k); if(d<bestD){best=k;bestD=d;} }   // 🐱 mèo Battle Cat (Wall Cat khiêu khích: nhắm nó trước)
    for(const k of sjSh){ if(k.team===this.team||k.dead||k.hp<=0) continue; const d=Math.sqrt((k.x-this.x)**2+(k.y-this.y)**2); if(d<bestD){best=k;bestD=d;} }   // 🕶️ lính bóng Sung Jin-Chad
    for(const k of cdvPlants){ if(k.team===this.team||k.dead||k.hp<=0) continue; const d=Math.sqrt((k.x-this.x)**2+(k.y-this.y)**2)*_btcTauntK(k); if(d<bestD){best=k;bestD=d;} }   // 🌱 cây Crazy Dave Cat (óc chó hút đòn)
    // 👑 King Cheems đang khiên bất tử → BẮT BUỘC đổi mục tiêu sang Doge Knight của nó (không chết được nếu còn Knight sống)
    if(best && best.type==='kingcheems' && best._kcShielded){
      let bestKnight=null, bestKnightD=Infinity;
      for(const k of dogeKnights){
        if(k.team===this.team||k.dead||k.hp<=0||!(best._kcKnightIds||[]).includes(k.id)) continue;
        const d=Math.sqrt((k.x-this.x)**2+(k.y-this.y)**2);
        if(d<bestKnightD){ bestKnight=k; bestKnightD=d; }
      }
      if(bestKnight){ best=bestKnight; bestD=bestKnightD; }
    }
    return best;
  }

  updateJelly(){
    // hiệu ứng nhập trận: lao vào → đáp đất (bụi + nảy)
    if(this._entryTimer>0){
      this._entryTimer--;
      if(this._entryTimer===0 && !this._entryLanded){
        this._entryLanded=true;
        addShake(3,5);
        for(let _d=0;_d<6;_d++) particles.push({x:this.x+(Math.random()-0.5)*this.size, y:this.y+this.size*0.7, vx:(Math.random()-0.5)*3, vy:-(Math.random()*1.2+0.3), color:'#cfc6ba', gravity:0.05, life:18+Math.random()*8, maxLife:26, size:Math.random()*2+1.5});
      }
    }
    // phát hiện cạnh lên của đòn đánh → kích anticipation+lunge
    if(this.attackAvatarTimer >= (this._prevAtkTimer||0)+6){
      this._atkPop=1;
      const _ae=this.enemy;
      this._atkDir = _ae ? Math.atan2(_ae.y-this.y, _ae.x-this.x) : (this._lastAngle||0);
      // sprite-sheet VFX đòn đánh riêng của char (nếu có upload)
      // Evil Larry: đòn thường dùng ô VFX phụ (vfxUrl2); ô chính (vfxUrl) để dành cho Evil Mode
      if(this.type==='holycat'){
        // sét đòn chính (đánh thường) LUÔN giáng thẳng vào địch từ trên đầu xuống (dọc, không xoay) — 30% phản đòn chỉ có ở skill phản đòn khi bị đánh, không áp dụng ở đây
        // dùng ảnh cứng HOLY_LIGHTNING_VFX_IMG (tách sẵn từ GIF gốc) thay vì kho VFX, để luôn hoạt động đúng bất kể trình duyệt/dữ liệu người dùng
        const _he = this.enemy;
        if(_he && HOLY_LIGHTNING_VFX_IMG.complete && HOLY_LIGHTNING_VFX_IMG.naturalWidth>0) playVFX(HOLY_LIGHTNING_VFX_IMG, _he.x, _he.y-_he.size*0.4, 0, _he.size*6.6, null, {durFrames:16});
      } else {
        const _vimg = (this.type==='evillarry') ? vfxImgs2[this.slotIdx] : vfxImgs[this.slotIdx];
        if(_vimg && _vimg.complete && _vimg.naturalWidth>0){
          playVFX(_vimg, this.x+Math.cos(this._atkDir)*this.size*1.3, this.y+Math.sin(this._atkDir)*this.size*1.3, this._atkDir, this.size*4.99);
        }
      }
    }
    this._prevAtkTimer=this.attackAvatarTimer;
    this._atkPop=Math.max(0,(this._atkPop||0)-0.11);
  }
  // 🔒 TƯỢNG / GÀ (thần đèn) = KHOÁ TUYỆT ĐỐI: cập nhật như meme KHÔNG có skill — mọi khối skill theo loại (buff Ricardo, thần đèn,
  //    cưa, chuông…) và mọi luật tự xoá choáng (Chonky to, Grumpy nộ, Berserk <30%) đều bị bỏ qua; phần chung (cháy/độc, đếm giờ,
  //    đếm ngược vỡ tượng) vẫn chạy. Ăn dame thì tạm trả lại đúng loại thật (takeDamage bên dưới) để hồi sinh/biến hình vẫn đúng.
  update(){
    if(!this.dead && (this._jtFly || (this._jtStopT||0)>0)){ this.vx=this.vy=0; this.flash=Math.max(0,this.flash-1); if(this._hitFl>0) this._hitFl--; return; }   // ⏱️ Jotaro dừng thời gian / đang bị đấm bay: KHÔNG chạy gì hết (không chiêu, không đếm giờ, không đi — kể cả meme có chiêu chạy lúc choáng) (anh 14/12)
    if(_bmCard(this)){ this.vx=this.vy=0; return; }   // 🥊 cutscene Jotaro phủ kín màn: đứng chờ
    if(this.type==='loooongcat') _lcCCFree(this);   // 🐱 Long Cat miễn nhiễm mọi khống chế (anh dặn 15/11)
    if((this._nlPauseT||0)>0 || (this._nlRewT||0)>0){ if(this._nlPauseT>0) this._nlPauseT--; if(this._nlRewT>0) this._nlRewT--; this.vx=this.vy=0; return; }
    if(this._xcPin){ if(this._xcPin.dead || !this._xcPin._xc) this._xcPin=null; else { this.vx=this.vy=0; return; } }   // ⚔️ Excalibur gồng tới giây 3: địch bị ÁP CHẾ đứng yên tới nhát chém   // 📺 Larry: PAUSE = đứng hình hẳn · REWIND: vị trí do _nlRewTick cầm
    if((this._nlMuteT||0)>0 && !this.dead){ this._nlMuteT--; this.updateJelly(); this.flash=Math.max(0,this.flash-1); if(this._hitFl>0) this._hitFl--; if(this.stun>0){ this.stun--; this.vx*=0.85; this.vy*=0.85; this.x+=this.vx; this.y+=this.vy; } else this.moveLogic(); this.bounceWalls(); return; }   // 🔇 MUTE: chỉ đi lại, không chiêu nào chạy
    if(_bcFrozen(this)){ this.vx=this.vy=0; return; }   // 🍞 Bread Cat xoay đủ 5s → meme địch ĐÓNG BĂNG tới khi bị hút / xoá sổ (anh dặn 5/11)
    if(_arLocked(this)){ const t=this.type; this._realType=t; this.type='__locked__';
      try{ return this._updateCore(); } finally { this.type=t; this._realType=null; } }
    if(this.type==='catexe') return _cxUpdate(this);   // 💻 lag: logic chạy ở vị trí thật, thân hiện giật cóc mỗi 0.3s
    return this._updateCore();
  }
  _updateCore(){
    if(this._nlOff){ this.vx=0; this.vy=0; this.flash=0; this._hitFl=0; return; }   // 📺 Larry đang tắt TV (thua) — tắt luôn nháy đỏ trúng đòn (không thì kẹt đỏ)
    if(this._blLW){ _blLWTick(this); return; }   // 😱 Beluga nói lời cuối trước Giant Friend: đứng yên, không làm gì khác
    // 🧍 CHẾ ĐỘ ĐÔNG NGƯỜI (2vs2 / LAST ONE STANDING): mọi nguồn phình to — Gigachad +2% mỗi đòn ăn được
    // (vốn KHÔNG giới hạn), Doge hoá thân ×1.5, buff... — đều bị chặn ở mốc GẤP ĐÔI cỡ lúc vào sàn. Sàn đã
    // thu về cỡ 1vs1 mà có tới 4 con, để phình vô hạn là 1 đứa che kín sàn. Chặn ở đây (mỗi tick, ngay đầu
    // update) nên bắt được MỌI nguồn phình, không phải đi vá từng chỗ một.
    if(duoCtx||ffa3Ctx){
      if(this._spawnSize===undefined) this._spawnSize=this.size;
      else if(this.size>this._spawnSize*2) this.size=this._spawnSize*2;
    }
    this.updateJelly();
    if(this.dead){
      // ⌨️ chết GIỮA LÚC ĐANG GÕ thì nhánh "gõ xong" bên dưới không bao giờ chạy tới → phải cắt tiếng gõ ở đây,
      // không thì nó kêu mãi tới hết trận (rõ nhất ở Team Battle/2vs2/4-way: trận vẫn tiếp mà tiếng vẫn chạy).
      if(this._belugaTypeSfx){ try{ this._belugaTypeSfx.pause(); this._belugaTypeSfx.currentTime=0; }catch(e){} this._belugaTypeSfx=null; }
      return; // hiệu ứng vỡ mảnh (deathShards) chạy độc lập trong loop() chính, không cần cập nhật gì thêm ở đây
    }
    if(this.type==='frraid'){ this.flash=Math.max(0,this.flash-1); return; }   // 👁️ Friend Raid: vị trí / chiêu do _rfWorldTick lo hết
    this._cvSaberFlightTick(); // kiếm Catvader đang bay ra/về — luôn chạy, không phụ thuộc choáng/slip/confuse của người
    if(this.type==='catvader' && this._cvDrawn) _cvForceTick(this);   // 🔴 Force giữ đạn (đang giữ thì luôn chạy tiếp; choáng chỉ chặn lúc KÍCH HOẠT)
    if(this.type==='flyingcat') _fcSatTick(this);   // 🛰️ 3 vệ tinh quay quanh — chạy cả lúc choáng
    if(this.type==='scootercat') _scTick(this);   // 🛵 drift + bẻ lái tránh địch khi dội tường
    if(this.type==='epicsaxguy') _esgTick(this);  // 🎷 chu kỳ thổi sax / lấy hơi + đàn Squirtle mọc lên
    if(this.type==='cornelius') _cnTick(this);    // 🍳 phi chảo + đủ 8 chảo thì áp sát nấu
    if(this.type==='chonkydog') _cdgTick(this);   // 🐶🗼 phình to / bập bênh / đổ — chạy cả lúc choáng
    if(_FR_TYPES.has(this.type)) _frTick(this);
    if(this.type==='friendeldritch') _feTick(this);
    if(this.type==='angrycat' && !this.dead) _acTick(this);   // 😾⛓️ tức giận + phóng móc + nện tường
    if(this.type==='bibilabu') _bbTick(this);
    if(this.type==='jotarocat' && _jtTick(this)) return;   // ⭐ ORA · THE WORLD (dừng thời gian, lướt Naoya, ORA ORA) tự lo vị trí (js/jotarocat.js)
    if(this.type==='chiyochichi' && _cyTick(this)) return;   // 🟡 vẫy tay · HELLO · HOW ARE YOU · chiêu cuối thiên thạch tự lo vị trí (js/chiyochichi.js)
    if(this.type==='morsecat' && !this.dead) _mkTick(this);   // 📡🟢 ≤30% máu: chất lỏng ma trận phủ sàn, đầu khổng lồ mọc từ mép (js/morseking.js)
    if(this.type==='mitten') _mtTick(this);   // ♟️ quân cờ hiện · cả bàn đi nước · GRANDMASTER (js/mitten.js)
    if(this.type==='crazydavecat') _cdvTick(this);   // 🍳 mặt trời rơi · mua cây · gõ nồi (js/crazydavecat.js)
    if(this.type==='unchillguy') _ucTick(this);   // 🐺 Chill Guy dậm đất hoá chaos · cào · tốc biến · CRASHOUT (js/unchillguy.js)
    if(this.type==='lasercat') _lzTick(this);   // 🔴 nạp 2s → 2 tia zigzag từ mắt (js/lasercat.js)
    if(this.type==='husscat') _hssTick(this);   // 🏋️ mỗi HUSS 1 rep, 3 phase (js/husscat.js)
    if(this.type==='willemdafoe') _wdTick(this);   // 😱 nhìn lên → sự kiện khủng bố (js/willemdafoe.js)
    if(this.type==='sungjinchad') _sjTick(this);   // 🕶️ farm aura · Arise · lãnh địa (js/sungjinchad.js)
    if(this.type==='berserkcat') _bkgTick(this);   // 😾🗡️ mỗi 6s cắm kiếm gầm 2s: kéo địch, hồi máu (js/berserk-gam.js)
    if(this.type==='floppa') _fpTick(this);   // 🐈 meow · Floppa Fury · Floppa Food · bảo vật (js/floppa.js)
    if(this.type==='robbierotten') _robTick(this);   // 🎺 đánh theo lời bài We Are Number One (js/robbierotten.js)
    if(this.type==='wizardcat') _wzTick(this);   // 🧙 phép nhỏ ngẫu nhiên · ngọc · hoà ngọc · phép to (js/wizardcat.js)   // 🐕🦊 hợp đồng Quỷ Cáo: dấu cáo 5s/lần, trả giá, chặn khiên
    if(this.type==='lebronsunshine') _lbTick(this);   // ☀️ ném bóng + hát loá + hoá mặt trời   // 👁️ gầm + tay bóng tối 4 góc   // 🐈‍⬛ lao xuyên / đánh dấu / hồi chiêu — chạy cả lúc choáng
    if(this.type==='susdog') _sdCycle(this); // 🐶🌙 chu kỳ ngày/đêm Sus Dog — chạy cả lúc choáng (sự kiện của làng, không phải hành động của nó)
    if(this.type==='sans' && !this.dead) _sxTick(this);   // 💀 Sans: né đạn, 24 khung hình, thoát ra thế giới thật
    if(this.type==='normallarry'){ if(this._nlMorph){ _nlMorphTick(this); return; } _nlTick(this); }   // 📺 VOL+ · điều khiển 4 kênh · lịch sử tua · 🫠 đang bẹo hình biến thân: đứng yên
    _slHammerTick(this); // ☭ búa Stalin Cat đang bay/rơi/tự hút về — luôn chạy, không phụ thuộc choáng, cùng khuôn mẫu trên
    if(this.type==='catexe') _cxTick(this);   // 💻 RAM / Not Responding / bản sao treo hình
    if(this.type==='battlecat') _btcTick(this);
    if(this.type==='crazedbattlecat') _cbcTick(this);   // ⏱️ chạm là cắn (js/crazedbattlecat.js)
    if(this.type==='summonercat') _smnTick(this);   // 📖 niệm sách → vòng ma thuật → meme chui lên
    if(this.type==='meowl') _mwlTick(this);   // 🦉 cú vồ · NEW SOUL
    if(this.type==='shieldcat') _shcTick(this);   // 🛡️ đâm kiếm · gào giơ khiên chặn đòn · húc khiên · Shield Army
    if(this.type==='steve') _stvTick(this);   // ⛏️ đấm / chí mạng · đào khối · chế đồ · bổ choáng
    if(this.type==='gigachadcat') _gkTick(this);   // 😼 sóng âm khi ăn đòn · hoá Gigachad · tóm ném / nhổ sàn   // 🐱 meow 10s · cắn khi chạm · mốc máu → sóng xung kích + gọi mèo
    if(this.type==='commandercat') _cmTick(this);   // 🎖️ chu kỳ tỉnh táo / hồi tưởng PTSD — chạy cả lúc choáng
    if(this.type==='saiyanmarmot') _mmTick(this);
    if(this.type==='breadcat') _bcTick(this);   // 🍞 lát bánh mì bơ: trôi / lật / hồi máu / chạm lưng → Bread Paradox   // 🦫 đếm bước → gồng → hoá Super Saiyan (choáng thì tự dừng đếm)
    this.flash=Math.max(0,this.flash-1); if(this._hitFl>0) this._hitFl--;   // 💥 nhấp nháy đỏ khi trúng đòn
    if(this._cgSay && !this._cgSay.perm && --this._cgSay.life<=0) this._cgSay=null; // 😎 Chill Guy: đếm ngược bong bóng thoại (perm=true thì không bao giờ tự tắt)
    if(this._wgAnimT>0) this._wgAnimT--; // 🌬️ The Unknown Guy: đếm ngược 1s chạy hoạt ảnh lúc có sự kiện
    this.reflectFlash=Math.max(0,this.reflectFlash-1);
    // Depressed Cat (còn sống trên sân): -20% tốc chạy & tốc đánh cho MỌI kẻ địch, suốt trận
    if((this._depressDebuffTimer||0)>0){
      this._depressDebuffTimer--;
      this.cooldown=Math.min(9999,(this.cooldown||0)+0.2); // tốc đánh chậm 20% (net -0.8/f)
    }
    // ❄️ SLOW chung (mystery box / băng / sao băng Maxwell / đạn Drooling / Catvader Dark Force): chuẩn hoá -25% tốc di chuyển VÀ -25% tốc đánh cho MỌI nguồn slow
    if((this._maxwellSlowTimer||0)>0){
      this.cooldown=Math.min(9999,(this.cooldown||0)+0.25);
    }
    if((this._droolSlowTimer||0)>0){
      this.cooldown=Math.min(9999,(this.cooldown||0)+0.25);
    }
    if((this._slowTimer||0)>0){
      this.cooldown=Math.min(9999,(this.cooldown||0)+0.25);
    }
    if((this._iceSlowTimer||0)>0){
      this.cooldown=Math.min(9999,(this.cooldown||0)+0.25);
    }
    if((this._cvSlowTimer||0)>0){
      this.cooldown=Math.min(9999,(this.cooldown||0)+0.25);
    }
    // 🥊 hộp trợ giúp +30% TỐC ĐỘ (3-Way/2vs2/Rick Roll...) — áp dụng CẢ tốc đánh (trừ thêm 30% so với mức nền -0.85,
    // cùng công thức với các debuff slow ở trên nhưng ngược dấu) LẪN tốc di chuyển (nhân thêm vào slowMult trong moveLogic() bên dưới).
    // Không còn gate theo mode: field này mặc định 0/undefined ở mọi nơi khác nên vô hại, chỉ có tác dụng khi thật sự được set.
    if((this._ffa3SpeedBuffTimer||0)>0){
      this.cooldown=Math.max(0,this.cooldown-0.85*0.3);
    }
    this.cooldown=Math.max(0,this.cooldown-0.85); // -15% tốc đánh/tốc hồi chiêu toàn bộ nhân vật (đồng bộ với -15% tốc di chuyển ở MOVE_MULT)
    this.dashCD=Math.max(0,this.dashCD-1);
    // 😾 GRUMPY CAT RAGE: +35% tốc chạy + miễn khống chế cứng
    if(this.type==='grumpycat'){
      this.topSpeed = (CHAR_DEFS.grumpycat?.speed||4.3) * MOVE_MULT * (this._rageActive?1.35:1);
      if(this._rageActive){ this.stun=0; this._slowTimer=0; this._iceSlowTimer=0; this._depressDebuffTimer=0; this._slipTimer=0; }
    }
    // 😾 BERSERK CAT dưới 30% máu: MIỄN CHOÁNG (xoá choáng mỗi tick, y cách Grumpy Cat lúc nộ)
    if(this.type==='berserkcat' && !this.dead && this.hp<this.maxHp*BK_UNSTOP_HP){ this.stun=0; this._fkCough=0; }
    // 🐶🗼 CHONKY đang hoá to / đang to: MIỄN MỌI KHỐNG CHẾ — choáng, đóng băng, bẹp, ho, trượt, lú, mọi kiểu làm chậm
    if(this.type==='chonkydog' && !this.dead && this._cdgPhase){
      this.stun=0; this._fkCough=0; this._mlemFreezeT=0; this._flatT=0; this._confuseTimer=0; this._rrDanceT=0;
      this._slowTimer=0; this._iceSlowTimer=0; this._depressDebuffTimer=0; this._slipTimer=0; this._maxwellSlowTimer=0;
      this._droolSlowTimer=0; this._cvSlowTimer=0; this._ldSawSlowT=0; this._pakistanSlowTimer=0; this._sgSlowTimer=0; this._wcRainDot=0;
    }
    // ⚔️ MAXWELL đang CẦM EXCALIBUR (từ lúc chạm kiếm tới hết nhát chém, anh 07/12): MIỄN choáng + khống chế cứng hẹn giờ (đóng băng, bẹp, ho, lú, nhảy, Pause…)
    if(this.type==='maxwell' && !this.dead && this._xc && this._xc.ph!=='fly' && this._xc.ph!=='stuck'){
      this.stun=0; this._fkCough=0; this._mlemFreezeT=0; this._flatT=0; this._confuseTimer=0; this._rrDanceT=0; this._nlPauseT=0; this._mwlTrance=0;
      this._slowTimer=0; this._iceSlowTimer=0; this._depressDebuffTimer=0; this._slipTimer=0; this._maxwellSlowTimer=0;
      this._droolSlowTimer=0; this._cvSlowTimer=0; this._ldSawSlowT=0; this._pakistanSlowTimer=0; this._sgSlowTimer=0; this._wcRainDot=0;
    }
    this.animTick++;
    // action state
    if(this.actionTimer>0){ this.actionTimer--; }
    else {
      const spd=Math.sqrt(this.vx*this.vx+this.vy*this.vy);
      this.actionState = spd>1.5 ? 'run' : 'idle';
    }
    this.attackAvatarTimer=Math.max(0,this.attackAvatarTimer-1);
    this.skill1AvatarTimer=Math.max(0,this.skill1AvatarTimer-1);
    this.skill2AvatarTimer=Math.max(0,this.skill2AvatarTimer-1);
    this.skill3AvatarTimer=Math.max(0,this.skill3AvatarTimer-1);
    this.stun=Math.max(0,this.stun-1);
    if(this._mlemFreezeT>0){ this._mlemFreezeT--; if(this.stun<=0) this._mlemFreezeT=0; }
    if(this._flatT>0){ this._flatT--; this.vx=0; this.vy=0; if(this.stun<=0 && this._flatT>12) this._flatT=12; }   // bẹp dí: nằm im đúng chỗ (không trượt theo cú hất)   // 🥞 bẹp dí: hết choáng sớm thì vào luôn đoạn phồng lại   // 🧊 băng Mlem Cat tan theo choáng
    // 💫 phát hiện VỪA DÍNH CHOÁNG TỪ NGOÀI → cắt mọi chiêu đang vận (xem _breakChannels).
    // ⚠️ KHÔNG bắt theo `stun>0`: German Cat / The Void / Banana Cat TỰ đặt stun=2 mỗi tick để tự khoá chân
    // trong lúc vận chiêu — bắt kiểu đó là chúng tự huỷ chiêu của chính mình ngay khi vừa bắt đầu.
    // Chỉ tính là choáng thật khi giá trị VỪA TĂNG LÊN và đủ lớn (choáng thật trong game đều ≥45 tick,
    // còn cái tự khoá chân chỉ 2 tick) — Rick Roll 379 tick cũng rơi vào đây nên nạn nhân bị cắt chiêu luôn.
    if(this.stun>(this._prevStunSeen||0) && this.stun>=20) this._breakChannels();
    this._prevStunSeen=this.stun;
    // 🥊 hộp trợ giúp +30% dame/tốc (trước đây chỉ đếm ngược lúc ffa3Ctx||duoCtx bên trong _ffa3PowerupTick() —
    // giờ chạy vô điều kiện ở đây để hộp của Rick Roll (this.type==='rickroll') cũng có tác dụng ở MỌI chế độ,
    // không riêng gì 3-Way/2vs2). Field mặc định luôn là 0/undefined ở nhân vật khác nên dời chỗ đếm không đổi gì.
    if((this._ffa3DmgBuffTimer||0)>0) this._ffa3DmgBuffTimer--;
    if((this._fdBurnFx||0)>0) this._fdBurnFx--;   // 🔥 cờ HÌNH ẢNH cháy do sàn Fine Dog, xem _fineDogTick
    if((this._ffa3SpeedBuffTimer||0)>0) this._ffa3SpeedBuffTimer--;
    // 🎁 RICK ROLL: đang bị khoá nhảy theo nhạc (cả nạn nhân LẪN chính Rick đều đứng nhảy, xem _rickrollTick())
    // nhưng CHỈ NẠN NHÂN mất máu — mỗi giây (60 tick) trừ 50 st. Rick nhảy theo là để trêu, không tự trừ máu:
    // Rick không có đòn đánh nào cả, nếu nó cũng mất 50/s thì bẫy hoà vốn hoàn toàn và nó không bao giờ thắng nổi.
    // Dùng attacker=null (không tính vào DEALT/TAKEN của ai, giống debuff môi trường) để bảng thống kê không lệch.
    if(this._rrDanceT>0){
      const _rrBefore=this._rrDanceT;
      this._rrDanceT--;
      if(_rrBefore%60===0 && !this.dead && !this._rrIsRick){
        _dmgTu(this._rrBy);   // 📒 bẫy nhảy: công của Rick (attacker vẫn null như cũ)
        this.takeDamage(50, null, false, true, '🕺', null, true);
      }
      if(this._rrDanceT<=0){
        this._rrIsRick=false;
        if(this._rrMusic){ try{ this._rrMusic.pause(); this._rrMusic.currentTime=0; }catch(e){} this._rrMusic=null; }
      }
    }
    // 🗿 GIGACHAD: quá 150% size gốc → miễn nhiễm MỌI hiệu ứng đẩy lùi.
    // ⚠️ KHÔNG xoá thẳng vx/vy=0 mỗi tick (cách của Evil Larry): Larry tự đi theo đường vẽ sẵn nên xoá thoải mái,
    // còn Gigachad dùng AI di chuyển CHUNG vốn chạy theo QUÁN TÍNH (giữ vận tốc qua từng frame, chỉ ma sát 0.992
    // + hích nhẹ, xem moveLogic). Xoá sạch mỗi tick làm `spd` luôn = 0 ⇒ `_lastAngle` không bao giờ cập nhật ⇒
    // nó đi mãi 1 hướng cũ, không quay đầu lúc dội tường và không đuổi được địch (đo thực tế trước khi sửa).
    // Cách đúng: KẸP vận tốc về đúng trần tốc của chính nó — đẩy lùi luôn set vận tốc VƯỢT XA trần này nên bị
    // triệt tiêu hoàn toàn, còn quán tính đi lại bình thường thì giữ nguyên.
    // 🐶 CHONKY dạng thường: nặng nề — phần vận tốc VƯỢT trần tốc của chính nó (tức phần do bị hất/đẩy lùi) chỉ còn 5%
    if(this.type==='chonkydog' && !this._cdgPhase){
      const _cs=Math.hypot(this.vx,this.vy), _ct=this.topSpeed||1;
      if(_cs>_ct && _cs>0.0001){ const _nv=_ct+(_cs-_ct)*0.05; this.vx=this.vx/_cs*_nv; this.vy=this.vy/_cs*_nv; this._slammed=false; }
    }
    if((this.type==='gigachad' && _gcBig(this))
       || (this.type==='berserkcat' && this.hp<this.maxHp*BK_UNSTOP_HP)){   // 😾 Berserk dưới 30% máu: miễn đẩy lùi y hệt
      const _gcSpd=Math.hypot(this.vx,this.vy);
      if(_gcSpd>this.topSpeed && _gcSpd>0.0001){
        this.vx=this.vx/_gcSpd*this.topSpeed;
        this.vy=this.vy/_gcSpd*this.topSpeed;
      }
      this._slammed=false; // không bao giờ tính là bị đập tường ⇒ miễn luôn dame thưởng đập tường
    }
    // 🎹🎸 Piano Cat / Electric Guitar Cat: dính stun/đóng băng → DỪNG nhạc; hết khống chế thì CHƠI TIẾP ĐÚNG CHỖ
    // vừa dừng (pause→play giữ nguyên currentTime, không phát lại từ đầu).
    // Mọi char đều chỉ đổi bài khi HẾT BÀI THẬT (sự kiện 'ended') — Piano Cat trước đây tự ép đổi bài mỗi 8s
    // dù bài chưa hết, đã bỏ theo yêu cầu (gõ hết bài mới chuyển, giống Guitar/Violin/Bongo).
    if((this.type==='pianocat' || this.type==='electricguitarcat' || this.type==='mosquitoviolin' || this.type==='bongocat' || this.type==='violinbee') && this._pianoAudio && this._pianoAudio!=='fail'){
      const _cc = this.stun>0 || (this._iceSlowTimer||0)>0;
      if(_cc){ if(!this._pianoCCed){ this._pianoCCed=true; try{ this._pianoAudio.pause(); }catch(e){} } }
      else if(this._pianoCCed){ this._pianoCCed=false; try{ this._pianoAudio.play().catch(()=>{}); }catch(e){} }
    }
    if(this._nyanHitCD>0) this._nyanHitCD--;
    this.rageFlash=Math.max(0,this.rageFlash-1);
    this.dogeTransformFlash=Math.max(0,this.dogeTransformFlash-1);
    if(this.type==='doge') _dogeTick(this);   // 🐕 timer hoạt ảnh biến hình / lấy đà đấm / xì hơi
    if(this.type==='doge' && this.dogeBuffed && !this.dead && !this._hssHeld && !this._hssFly){   // 🏋️ đang bị Huss Cat bê / ném: đồng hồ dừng, không xẹp ngay trên tay
      this._dogeBuffTimer=Math.max(0,(this._dogeBuffTimer||0)-1);
      if(this._dogeBuffTimer<=0) this._dogeRevert();
    }
    // pepe rage check
    // burn/poison tick
    if(this.type!=='chillguy' && this._cgInvT>0) this._cgInvT--;   // 🛡️ đồng hồ bất tử mượn từ Chill Guy
    if(this._ykJelly>0) this._ykJelly--;   // 🦭 rung thạch tắt dần, chạy cả khi đang choáng
    this.burn=Math.max(0,this.burn-1);
    this.burnTickCD=Math.max(0,this.burnTickCD-1);
    if(this.burn>0 && this.burnTickCD<=0 && !this.dead){
      const hasLivingEnemy = fighters.some(f=>f.team!==this.team&&!f.dead);
      if(!hasLivingEnemy){ this.burn=0; }
      else {
        // dame mỗi nhịp cháy do NGUỒN ĐỐT quy định (_burnDmg), không có thì vẫn 20 như cũ —
        // đổi số ở đây sẽ đổi cho MỌI nguồn gây cháy, nên phải để từng nguồn tự đặt.
        // 🟢🔥 đang đứng trong khí độc thì lửa bén khí: dame DOT nhận vào ×1.5 (VFX lửa vẫn như thường)
        const _gasX = _fkGasOn() ? 1.5 : 1;
        const _ftN=floatTexts.length; if(this._burnBy && this._burnBy.cu===this._burnSrc) _dmgTu(this._burnBy.f); this.takeDamage(Math.round((this._burnDmg||20)*_gasX), this._burnSrc||null, false, true, '🔥', null, true);
        if(_gasX>1){ this._fkBung=tick; for(let _i=_ftN;_i<floatTexts.length;_i++) if(floatTexts[_i].isDmg) floatTexts[_i].color='#b8ff2e'; }   // 🔥☠️ khí bén lửa: bùng 1 nhịp + số dame xanh axit
        this.burnTickCD=30;
        spawnParticles(this.x,this.y,_sxBlueBurn(this)?'#64b5f6':'#ff7043',5,true); // particle LỬA (không phải độc) — lửa xanh nếu do đầu rồng Sans đốt
        // skull effect on DOT tick
        floatTexts.push({x:this.x+(Math.random()-0.5)*22,y:this.y-this.size-18,
          text:'💀',color:'#4ade80',life:38,isDotSkull:true});
      }
    }
    // 📓 DEATH NOTE: bị ghi tên → mất 25 máu mỗi giây tới hết trận
    if(this._dnMark && !this.dead && fighters.some(f=>f.team!==this.team&&!f.dead)){
      if(++this._dnT>=60){ this._dnT=0; this.takeDamage(DN_DMG, this._dnMark.src||null, false, false, '📓', null, true); }
    }
    // ☭ STALIN CAT — liềm: hiệu ứng CHẢY MÁU, DOT riêng (không dùng chung field với burn/poison) — dame mỗi
    _egTick(this);    // 😈 Evil Gary: độc vĩnh viễn + gọi quỷ/linh hồn
    if(this.type==='samuraicheems') _smTick(this);   // ⚔️ lướt dứt điểm / thu kiếm
    if(this.type==='alottadameguy') _ldTick(this);
    if(this.type==='arabiccat') _arTick(this);   // 🧞 gọi thần đèn mỗi 3s — chạy cả lúc choáng (thần đèn đã ra thì vẫn tung chiêu)
    if((this._arChickT||0)>0) _arChickTick(this);
    if((this._arStoneT||0)>0) _arStoneTick(this);   // 🗿 đang là tượng: đứng im, hết giờ thì vỡ (mất 100 máu)
    if((this._arKbT||0)>0) _arKbTick(this);   // 👊 đang bay văng do nắm đấm thần đèn   // 🐔 đang bị hoá gà: chạy lung tung   // 🪚 đếm dame nhận → rút cưa / giật dây / cưa chạy 8s — chạy cả lúc choáng
    if(this.type==='doorbellchud') _dcTick(this);   // 🔔 giật dây / chuông rung / vỡ — chạy cả lúc choáng (choáng không khoá chiêu đã tung)
    if(this.type==='popcat' && this._popCoughT>0){ this._popCoughT--; if(this._popCoughT===0 && !this.dead) playSample('popcat',1.0); }   // 😺 trật quai hàm đúng 1s, hết thì mồm khớp lại "pop"
    _clpTick(this);   // 👏 Clapping Cat: chông tường (hồi chiêu + chảy máu) + vỗ tay đổi chỗ
    // nhịp do NGUỒN quy định (_slBleedDmg), tự tắt nếu không còn địch sống, y hệt khuôn mẫu burn ở trên.
    this._slBleed=Math.max(0,(this._slBleed||0)-1);
    this._slBleedTickCD=Math.max(0,(this._slBleedTickCD||0)-1);
    if(this._slBleed>0 && this._slBleedTickCD<=0 && !this.dead){
      const hasLivingEnemy2 = fighters.some(f=>f.team!==this.team&&!f.dead);
      if(!hasLivingEnemy2){ this._slBleed=0; }
      else {
        this.takeDamage(this._slBleedDmg||15, this._slBleedSrc||null, false, true, '🩸', null, true);
        this._slBleedTickCD=30;
        spawnParticles(this.x,this.y,'#b71c1c',5,false,true);
        floatTexts.push({x:this.x+(Math.random()-0.5)*22,y:this.y-this.size-18,
          text:'🩸',color:'#4ade80',life:38,isDotSkull:true});
      }
    }

    // ───── GERMAN CAT ───── (js/germancat.js)
    if(this.type==='germancat' && !this.dead) _gcmTick(this);

    // ───── OIIA CAT ─────
    if(this.type==='uiacat' && !this.dead){
      // 🕺 dưới 25% HP → biến Hiphop VĨNH VIỄN (edge-triggered, đúng 1 lần): ngưng thời gian 1.5s (battleFreezeTimer,
      // y hệt cách Kermit Darkside dùng), dịch chuyển ra góc XA NHẤT so với đối thủ, rồi khoá cứng tại chỗ —
      // từ đây bỏ hẳn cơ chế xoay OIIA cũ, chuyển sang liên tục mở cổng ra UIA nhỏ (xem _uiaSpawnClone/uiaClones).
      if(!this._uiaHiphop && this.hp<=this.maxHp*0.25){
        this._uiaHiphop=true;
        battleFreezeTimer=Math.max(battleFreezeTimer,90); // 1.5s
        const e=this.enemy;
        if(e){
          const _corners=[{x:W*0.15,y:H*0.15},{x:W*0.85,y:H*0.15},{x:W*0.15,y:H*0.85},{x:W*0.85,y:H*0.85}];
          let _best=_corners[0], _bestD=-1;
          for(const c of _corners){ const d=(c.x-e.x)**2+(c.y-e.y)**2; if(d>_bestD){_bestD=d;_best=c;} }
          this.x=_best.x; this.y=_best.y;
        }
        this.vx=0; this.vy=0;
        _uiaCleanseOnTeleport(this);   // 🧹 tele là sạch: mất hết debuff, đứt mọi dây nối, mọi chiêu đang nhắm nó bị cắt
        playSample('uia_tele_dbz', 0.85);
        _stopFighterSfx(this);          // 🔇 tele là cắt sạch mọi tiếng UIA cũ đang ngân
        this._uiaRemixPend=true;        // ⏳ hẹn nổ nhạc remix, nhưng phải ĐỢI hết 1.5s đóng băng (xem dưới)
        this.oiiaSpinTimer=0; this.oiiaIdleTimer=0;
        if(this._uiaSpin){ try{ this._uiaSpin.pause(); this._uiaSpin.currentTime=0; }catch(err){} this._uiaSpin=null; }
        for(let _i=0;_i<UIA_CLONE_COUNT;_i++) _uiaSpawnClone(this);   // 🌀 thả ĐÚNG 3 con một lần, nảy trong sân tới hết trận
        addShake(10,16);
        spawnParticles(this.x,this.y,'#ce93d8',24,false,true);
        floatTexts.push({x:this.x,y:this.y-this.size-24,text:'🕺 HIPHOP MODE',color:'#ce93d8',life:70,huge:true});
        playSample('punch2',0.9);
      }
      if(this._uiaHiphop){
        // 🎵 TELE XONG HẲN mới nổ nhạc remix: khối này chạy ngay trong chính tick vừa tele, nên phải chốt bằng
        //    battleFreezeTimer<=0 (đếm lùi thì vô dụng — đóng băng treo luôn tick của nhân vật, đếm không chạy).
        if(this._uiaRemixPend && battleFreezeTimer<=0){
          this._uiaRemixPend=false;
          if(!this._uiaRemix){
            const _rm=AUDIO_SAMPLES['uia_remix_hiphop']?.cloneNode();
            if(_rm){ _rm.loop=true; _rm.volume=0.75; _registerBgMusic(_rm,0.75); _mixRoute(_rm);
                     try{ _rm.play().catch(()=>{}); }catch(e){} this._uiaRemix=_rm; }
          }
        }
        // đứng yên tuyệt đối (moveLogic() đã chặn ở đầu hàm). Bầy UIA nhỏ đã thả trọn 3 con lúc tele,
        // không mở thêm cổng nữa — 3 con đó nảy liên tục cho tới khi UIA hoặc đối thủ chết.
      } else if(this.oiiaSpinTimer > 0){
        // đang xoay — vật lý bình thường, va đập gây dmg. Hình ảnh xoay là do GIF "Đánh thường" tự chạy khung hình, KHÔNG còn xoay canvas theo góc thủ công nữa
        this.oiiaSpinTimer--;
        const e = this.enemy;
        if(e){
          const dx=e.x-this.x, dy=e.y-this.y;
          const dist=Math.sqrt(dx*dx+dy*dy)||1;
          if(dist<this.size+e.size+MELEE_REACH && this.cooldown<=0){
            e.takeDamage(UIA_SPIN_DMG, this);
            playSample('punch2',0.7);
            const nx=dx/dist, ny=dy/dist;
            // ⛔ ĐÃ BỎ đẩy lùi: đòn cận chiến thường không hất địch nữa, chỉ va chạm thân mới nảy ra.
            this.cooldown=20;
            fireBursts.push({x:e.x,y:e.y,angle:Math.atan2(dy,dx)+(Math.random()-0.5)*0.6,life:18,maxLife:18,size:e.size*2.0});
            _hitParticles(e.x,e.y,'#ce93d8',6);
            _hitSoldiersArea(this.team,e.x,e.y,e.size,UIA_SPIN_DMG,'#ce93d8',this);
          }
        }
        if(this.oiiaSpinTimer <= 0){
          this.oiiaIdleTimer = 120; // 2s hồi chiêu rồi lại xoay tiếp
          if(this._uiaSpin){ try{ this._uiaSpin.pause(); this._uiaSpin.currentTime=0; }catch(e){} this._uiaSpin=null; }
        }
      } else {
        this.oiiaIdleTimer--;
        if(this.oiiaIdleTimer <= 0){
          // độ dài 1 lần xoay CỐ ĐỊNH 2s (giữ nguyên như cũ) — GIF "Đánh thường" (nếu có) được co giãn tốc độ khung hình
          // để chạy ĐÚNG HẾT 1 vòng trong đúng 2s này (xem chỗ chọn khung trong draw()), không dùng nhịp cố định 90ms/khung
          // (90ms/khung cố định từng làm GIF nhiều khung kéo dài hơn 2s rất nhiều — xem phản hồi người dùng)
          this._oiiaSpinMax = 120;
          this.oiiaSpinTimer = this._oiiaSpinMax;
          playSound('rage');
          if(!this._uiaSpin){
            this._uiaSpin = AUDIO_SAMPLES['uiacat_spin']?.cloneNode();
            if(this._uiaSpin){ this._uiaSpin.loop=true; this._uiaSpin.volume=0.8; _registerBgMusic(this._uiaSpin,0.8); _mixRoute(this._uiaSpin); this._uiaSpin.play().catch(()=>{}); }
          }
        }
      }
    }

    // ───── 📡 MORSE CODE CAT ─────
    // chọn ngẫu nhiên 1 chữ cái → gõ từng dấu Morse (bíp ngắn/dài, mỗi phím hiện ảnh "Đang gõ" 0.2s) → gõ xong bắn lần lượt từng dấu vào địch
    // (chấm 10 · gạch 20). Mỗi dấu Morse GÕ xong → tốc gõ +3% vĩnh viễn (_mcSpd): tiếng bíp, khẩu hình và khoảng nghỉ đều nhanh theo. Choáng thật thì tạm dừng gõ.
    if(this.type==='ninjacat' && !this.dead) _njGenTick(this);   // 👁️ nạp ảo thuật ở 60%/30% máu + tan biến → đâm sau lưng
    if(this.type==='morsecat' && !this.dead && !this._mk){
      if((this._mcMouthT||0)>0) this._mcMouthT--;
      const MC=this._mc||(this._mc={st:'cd',t:40,code:'',letter:'',i:0,fire:0});
      const spd=this._mcSpd||1;
      const _mcShoot=(sym,word)=>{ const e=this.enemy; if(!e) return; const dx=e.x-this.x, dy=e.y-(this.y-this.size*0.9), d=Math.hypot(dx,dy)||1, sp=word?8:(sym==='.'?10:9);
        projectiles.push({ x:this.x, y:this.y-this.size*0.9, vx:dx/d*sp, vy:dy/d*sp, team:this.team, owner:this, dmg:word?30:(sym==='.'?10:20), life:word?180:150, maxLife:word?180:150, isMorse:true, sym:word?'W':sym, word, size:word?12:(sym==='.'?6:9), target:e }); };
      if(MC.st==='cd'){ if(--MC.t<=0 && !this._isHardCC()){ let W; if((MC.n||0)<3) W=MORSE_KEYS[Math.floor(Math.random()*MORSE_KEYS.length)]; else { if(!MC.sent||MC.si>=MC.sent.length){ if(!MC.bag||!MC.bag.length){ MC.bag=_mcFreshBag(); for(let k=MC.bag.length-1;k>0;k--){ const r=Math.floor(Math.random()*(k+1)); [MC.bag[k],MC.bag[r]]=[MC.bag[r],MC.bag[k]]; } if(MC.bag.length>1&&MC.bag[MC.bag.length-1]===MC.sent) MC.bag.unshift(MC.bag.pop()); } MC.sent=MC.bag.pop(); _mcMarkSaid(MC.sent); MC.si=0;   /* 🎲 túi xáo trộn: gõ HẾT mọi câu rồi mới lặp lại, trong trận không câu nào trùng */ } W=MC.sent[MC.si++]; } MC.n=(MC.n||0)+1;
          MC.letter=W; MC.code=''; MC.bnd=[]; for(const ch of W){ MC.code+=MORSE[ch]; MC.bnd.push(MC.code.length); } MC.i=0; MC.st='type'; MC.t=Math.max(2,Math.round(16/spd)); } }
      else if(MC.st==='type'){ if(!this._isHardCC() && --MC.t<=0){ const sym=MC.code[MC.i++];
          const _snd=MC_SND[sym==='.'?'.':'-'], _pk=_snd[Math.floor(Math.random()*_snd.length)]; playSample(_pk[0],0.85,null,Math.min(4,spd)); this.actionState='attack'; this.attackAvatarTimer=12;   // 👀 0.2s
          this._mcMouth=sym==='.'?'HALF':'OPEN'; this._mcMouthT=Math.max(2,Math.round(_pk[1]/spd));   // 👄 khẩu hình theo mã: chấm hé ngắn, gạch há to — mở đúng bằng độ dài tiếng bíp
          _mcShoot(sym);   // 📡 gõ tới đâu, dấu đó bắn ra tới đó
          if(MC.i>=MC.code.length){ _mcShoot(null,MC.letter); MC.st='cd'; MC.t=Math.max(10,Math.round(40/spd)); } /* gõ xong cả chữ/từ → bắn luôn chữ đó (30 dame) */ else { const _endL=MC.bnd&&MC.bnd.includes(MC.i); MC.t=Math.max(2,Math.round((_pk[1]+(_endL?22:8))/spd)); }   // (bỏ chặn sàn 80% độ dài tiếng — trước đây nó làm tốc gõ ngừng tăng sau ~1.5x)   // nghỉ sau mỗi dấu theo đúng độ dài tiếng · hết 1 chữ cái thì nghỉ dài hơn (như điện báo thật)
          this._mcSpd=(this._mcSpd||1)+0.03;   // ⚡ mỗi KÝ TỰ MORSE (từng dấu chấm/gạch) gõ xong: tốc gõ +3% ngay — đang gõ dở 1 chữ cũng đã nhanh dần (cộng dồn vô hạn) (không cần bắn trúng)
        } }
    }

    // ───── BELUGA CAT ─────
    if(this.type==='beluga' && !this.dead){
      if(this._blAhT>0) this._blAhT--;
      this.belugaChatCD = Math.max(0, this.belugaChatCD - 1);
      if((this._blBurst||0)>0 && --this._blBurstT<=0 && this.enemy){ const sh=_blGF(this)?BL_GF_S[Math.floor(Math.random()*BL_GF_S.length)]:BL_SHORTS[Math.floor(Math.random()*BL_SHORTS.length)]; _blFire(this,this.enemy,40+Math.floor(Math.random()*11),sh,'#80deea'); this._blBurst--; this._blBurstT=9; }
      if(this.belugaChatTimer > 0){
        this.belugaChatTimer--;
        this.skill1AvatarTimer = 4;
        if(this.belugaChatTimer === 0){
          // bắn tin nhắn đã chọn sẵn từ lúc bắt đầu gõ
          const e = this.enemy;
          if(e && this._belugaPending){
            const {dmg, msgText, msgColor} = this._belugaPending;
            _blFire(this, e, dmg, msgText, msgColor);
            if(_blGF(this)) _blAhh(this, msgText);   // 😱 gặp Giant Friend: zoom nhẹ + rung mạnh + tiếng ahhh
            if(dmg<60 && Math.random()<0.45){ this._blBurst=1+(Math.random()<0.5?1:0); this._blBurstT=9; }   // 💬 spam: tin ngắn hay kèm 1–2 tin ngắn nữa liền tù tì
          }
          this._belugaPending = null;
          // ⌨️ gõ xong là CẮT tiếng gõ ngay, không để kéo dài sang lúc tin đã bay đi
          if(this._belugaTypeSfx){ try{ this._belugaTypeSfx.pause(); this._belugaTypeSfx.currentTime=0; }catch(e){} this._belugaTypeSfx=null; }
          this.belugaChatCD = 72; // 1.2s nghỉ trước lần gõ tiếp
        }
      } else if(this.belugaChatCD <= 0 && !this._isHardCC()){   // ⚠️ đang CHOÁNG THẬT thì không được gõ tin mới. Ngưỡng <=2 chứ không phải <20: mọi chỗ TỰ khoá chân đều đặt đúng stun=2, còn choáng thật luôn ≥45 — để 20 thì 19 tick cuối mỗi lần choáng vẫn lọt (đo thực tế: Beluga gõ lại được ngay khi rickroll còn 19 tick).
        // chọn tin nhắn TRƯỚC khi gõ để reveal từng ký tự
        const roll = Math.random();
        const _toxicChance = 0.15 + (this.belugaPity||0); // pity: mỗi lần trượt đỏ +5%, ra đỏ thì reset
        let dmg, msgText, msgColor;
        if(roll < _toxicChance){
          dmg = 300;
          this.belugaPity = 0; // ra đỏ → reset pity
          const toxics = ['💀🤬 @#$% KYS ratio bozo','🖕💢 L + ratio + you smell','☠️🤡 get rekt absolute clown','😤💥 ratio + malding + skill issue','🤮🔥 youre genuinely terrible omg','👎💀 gg ez diff delete urself','😡🤯 so embarrassing for u fr fr','🤡💀 actual lobotomy speed gameplay','💢😤 the disrespect to my eyes rn','☠️🖕 ratio + L + nobody asked bud','😈🔥 absolute garbage git gud loser','💀😂 uninstall please for everyones sake','🤬🤬 HOW ARE YOU THIS BAD AT THIS','🚽💀 straight to the trash can sir','👊💥 DELETE THE APP IMMEDIATELY BRO'];
          msgText = toxics[Math.floor(Math.random()*toxics.length)]; msgColor = '#ff1744';
        } else if(roll < _toxicChance+0.25){
          this.belugaPity = (this.belugaPity||0) + 0.05; // trượt đỏ → cộng dồn pity cho lần sau
          dmg = 100 + Math.floor(Math.random()*21);
          const longs = ['ok so basically i was just chilling and then THIS happened','bro WAIT WAIT WAIT did that actually just happen?? unreal','i cannot believe what i am currently witnessing right now holy','wait hold on hold on let me process what just occurred here','nah bro this is absolutely NOT real i refuse to accept this','so i was literally just vibing and everything suddenly went wrong','ok the audacity of what just happened is actually insane ngl','you have genuinely zero clue what you are doing rn i cannot','bro i have never in my life seen something so unhinged like this','WAIT so you are telling me THIS is what we are doing rn??'];
          msgText = _blPick(this,longs); msgColor = '#80deea';
        } else if(roll < _toxicChance+0.55){
          this.belugaPity = (this.belugaPity||0) + 0.05; // trượt đỏ → cộng dồn pity cho lần sau
          dmg = 70 + Math.floor(Math.random()*21);
          const meds = ['bro WHAT is actually happening right now','ok that was NOT supposed to happen at all','the AUDACITY?? are you being fr serious??','wait are you actually for real doing this','nah this ain\'t it at ALL chief be serious','i am in complete disbelief right now BRO','that was so dirty i physically cannot deal','POV: everything goes absolutely wrong instantly','ok sir who gave you permission to do that','this cannot be real life right now no way'];
          msgText = _blPick(this,meds); msgColor = '#80deea';
        } else {
          this.belugaPity = (this.belugaPity||0) + 0.05; // trượt đỏ → cộng dồn pity cho lần sau
          dmg = 40 + Math.floor(Math.random()*11);
          const shorts = ['wait','WAIT','no','bro','what','huh','NO WAY','omg','gg','lol','bruh','ok','???','LMAO','rip','nah','yikes','sir','bro??','HUH','k','sus','real??','why','cope'];
          msgText = _blPick(this,shorts); msgColor = '#80deea';
        }
        { const _df=snDream&&BL_DREAM_FIRST[snDream.kind], _dl=snDream&&snDream.t>=0&&snDream.f.team!==this.team ? (_df && !(this._blUsed&&this._blUsed.has(_df)) && snDream.t>=SN_HEAV.pat[0]-20 ? [_df] : BL_DREAM[snDream.kind]) : null, _vs=_dl||(this.enemy&&BL_VS[this.enemy.type]), _vf=_vs?_vs.filter(t=>!(this._blUsed&&this._blUsed.has(t))):[]; if(_vf.length && msgColor!=='#ff1744'){ msgText=_vf[Math.floor(Math.random()*_vf.length)];   /* anh 18/11: LUÔN ưu tiên câu về meme địch tới khi dùng hết, không lặp */ const L=msgText.length; dmg=L<=12?40+Math.floor(Math.random()*11):L<=22?70+Math.floor(Math.random()*21):100+Math.floor(Math.random()*21); } }   // 💬 gặp con nào nói câu về con đó
        if(this.enemy && typeof _blSitPick==='function'){ if(msgColor!=='#ff1744'){ const _st=_blSitPick(this,this.enemy,false); if(_st){ msgText=_st; const L=msgText.length; dmg=L<=12?40+Math.floor(Math.random()*11):L<=22?70+Math.floor(Math.random()*21):100+Math.floor(Math.random()*21); } } else { const _rd=_blRedPick(this,this.enemy); if(_rd) msgText=_rd; } }   // 💬 (anh 21/12) mindset riêng: câu THEO TÌNH HUỐNG (BL_SIT) + câu đỏ riêng từng meme (BL_RED) — js/beluga-lines.js
        { const _sq=this.enemy&&BL_VS_SEQ[this.enemy.type], _si=this._blSeq||0; if(_sq && _si<_sq.length && (msgColor!=='#ff1744' || _si>0)){ this._blSeq=_si+1; msgText=_sq[_si]; msgColor='#80deea'; const L=msgText.length; dmg=L<=12?40+Math.floor(Math.random()*11):L<=22?70+Math.floor(Math.random()*21):100+Math.floor(Math.random()*21); } }   // 💬 chuỗi câu cố định (đã bắt đầu thì nói liền mạch tới hết)
        if(_blGF(this)){ const _red=msgColor==='#ff1744'; msgText=_blGFPick(this,_red); if(!_red){ const L=msgText.length; dmg=L<=12?40+Math.floor(Math.random()*11):L<=22?70+Math.floor(Math.random()*21):100+Math.floor(Math.random()*21); } }   // 😱 gặp Giant Friend: chỉ kêu cứu (kể cả chữ đỏ)
        if(msgColor!=='#ff1744') (this._blUsed||(this._blUsed=new Set())).add(msgText);   // 💬 chữ trắng: mỗi câu chỉ 1 lần mỗi trận (anh 18/11)
        this._belugaPending = { dmg, msgText, msgColor };
        this.belugaChatTimer = 84; // 2s gốc * 0.7 → gõ nhanh hơn 30%
        this.belugaChatCD = 0;
        // ⌨️ TIẾNG GÕ PHÍM: thời gian gõ CỐ ĐỊNH 84 tick nhưng độ dài tin thì không — tin dài phải hiện ra
        // nhiều ký tự hơn trong cùng chừng đó thời gian, tức gõ nhanh hơn hẳn. Nên tốc độ phát tiếng lấy
        // thẳng theo SỐ KÝ TỰ / 84 tick, chuẩn hoá quanh tin cỡ trung (~26 ký tự) = tốc độ 1.0, kẹp 0.7–2.0
        // để không bị rè hay chậm như băng hỏng.
        {
          const _blLen=(msgText||'').length;
          const _blRate=Math.max(0.7, Math.min(2.0, _blLen/26));
          if(this._belugaTypeSfx){ try{ this._belugaTypeSfx.pause(); }catch(e){} this._belugaTypeSfx=null; }
          const _bs=AUDIO_SAMPLES['beluga_typing']?.cloneNode();
          if(_bs){
            _bs.loop=true; _bs.volume=0.5; _bs.playbackRate=_blRate;
            _mixRoute(_bs); _bs.play().catch(()=>{});
            this._belugaTypeSfx=_bs;
          }
        }
      }
    }

    // ───── SCREAM CAT ─────
    if(this.type==='screamcat' && !this.dead){
      this.screamCooldown = Math.max(0, this.screamCooldown - 1);
      this._screamWaveT = Math.max(0, (this._screamWaveT||0) - 1);
      if(this._scPop>0) this._scPop--;
      // ⏱️ mỗi 4s hét 1 lần (anh đổi 11/11, trước 2s) (đang bị khống chế cứng thì giữ nhịp, thoát ra là hét ngay)
      if(this._scTick<SC_SCREAM_EVERY) this._scTick++;
      if(this._scTick>=SC_SCREAM_EVERY && !(this._isHardCC && this._isHardCC())){ this._scTick=0; _scScream(this); }
    }
    // ───── KERMIT (Darkside pull wave visual) ─────
    if(this.type==='kermit' && (this._kmPullWaveT||0)>0){ this._kmPullWaveT--; }
    // ───── THE VOID ─────
    if(this.type==='thevoid' && !this.dead){
      this.voidBlackHoleCD = Math.max(0, this.voidBlackHoleCD - 1);
      // đóng băng + ảnh chiến đấu khi đang charge HOẶC khi black hole còn sống
      const voidBHActive = blackHoles.some(bh => bh.owner === this && bh.life > 0);
      if(this.voidCharging > 0){
        this.voidCharging--;
        this.vx *= 0.85; this.vy *= 0.85;
        this.stun = Math.max(this.stun, 2);
        this.attackAvatarTimer = 4;
        if(this.voidCharging === 0){
          // spawn black hole trước mặt Void (cùng chiều ngang đang nhìn) — nhưng nếu đang SÁT TƯỜNG trái/phải thì LUÔN quay hố đen RA XA tường
          // (ưu tiên hơn hướng địch), tránh hố đen bị offset thẳng vào tường → khuất sau tường không nhìn thấy
          const e2 = this.enemy;
          let faceDir = e2 ? (e2.x > this.x ? 1 : -1) : 1;
          const _wallNear = 160; // ngưỡng coi là "sát tường"
          if(this.x < _wallNear) faceDir = 1;
          else if(this.x > W - _wallNear) faceDir = -1;
          this._bhCasts=(this._bhCasts||0)+1; const _bhK=1+0.05*(this._bhCasts-1), _bhD=1;   // 🕳️ mỗi lần cast: +5% cỡ/tầm/lực hút (cộng dồn) — dame KHÔNG tăng
          const bhR = 144*_bhK;
          let bhX = this.x + faceDir * 150;
          bhX = Math.max(bhR*0.55, Math.min(W-bhR*0.55, bhX)); // an toàn: luôn giữ trọn hố đen trong tầm nhìn sàn đấu
          const bhY = Math.max(bhR*0.55, Math.min(H-bhR*0.55, this.y));
          blackHoles.push({ x:bhX, y:bhY, team:this.team, owner:this, life:120, maxLife:120, maxR:bhR, k:_bhK, dk:_bhD });
        playSample('blackhole', 0.8);
          spawnParticles(bhX,bhY,'#9c27b0',12);
          addShake(6,8);
          this.voidBlackHoleCD = 240; // 4s
        }
      } else if(voidBHActive){
        // đứng yên + giữ ảnh chiến đấu trong khi black hole còn hoạt động
        this.vx *= 0.85; this.vy *= 0.85;
        this.stun = Math.max(this.stun, 2);
        this.attackAvatarTimer = 4;
      } else if(this.voidBlackHoleCD <= 0 && !this._isHardCC()){   // ⚠️ đang CHOÁNG THẬT thì không bắt đầu nạp hố đen mới
        // đứng yên ngay lập tức khi bắt đầu charge
        this.vx *= 0.85; this.vy *= 0.85;
        this.voidCharging = 30;
      }
    }

    // ───── BANANA CAT ─────
    if(this.type==='bananacat' && !this.dead){
      // khóc 1.7s mỗi 2s → để lại vỏ chuối khi xong
      if(this._cryTimer > 0){
        this._cryTimer--;
        this.stun = Math.max(this.stun, 2); // đứng yên khi khóc — không đè mất stun thật do bị đánh
        this.attackAvatarTimer = 4;
        if(this._cryTimer === 0){
          // hết khóc — để lại vỏ chuối ngay chỗ đứng
          bananaPeels.push({ x:this.x, y:this.y, team:this.team, life:720 }); // 12s
          floatTexts.push({x:this.x,y:this.y-this.size-14,text:'🍌',color:'#fff176',life:40,big:true});
          this._cryCD = 120; // 2s trước lần khóc tiếp
        }
      } else {
        this._cryCD = Math.max(0, (this._cryCD||0) - 1);
        if(this._cryCD <= 0 && !this._isHardCC()){   // ⚠️ đang bị khống chế cứng thì không mở màn khóc mới
          this._cryTimer = 102; // khóc 1.7s
          playSample('cry_banana_cat', 0.85, 1700);
          floatTexts.push({x:this.x,y:this.y-this.size-22,text:'😭',color:'#90caf9',life:110,big:true});
          spawnParticles(this.x, this.y, '#90caf9', 6);
        }
      }
    }

    // ───── SUS CAT ─────
    if(this.type==='suscat' && !this.dead){
      // 📮 địch tụt xuống ≤200 máu → TRIỆU TẬP HỌP KHẨN + bỏ phiếu 50/50 (1 lần/trận, xem _susVoteStart)
      if(!this._susVoteUsed && susVoteT<=0){
        const _sve=this.enemy;
        if(_sve && !_sve.dead && _sve.hp>0 && _sve.hp<=SUS_VOTE_HP) _susVoteStart(this,_sve);
      }
      this._susCD = Math.max(0, this._susCD - 1);
      // 🐛 fix: trước đây _susCD reset về 180 ngay lúc spawn, nhưng vòng đời thật của 1 summon (đặc biệt imp_red: 120f ngắm + ~36f bắn 3 viên + 30f biến mất ≈ 186f)
      // có thể DÀI HƠN 180f → summon cũ chưa kịp biến mất thì summon mới đã ra đời, thỉnh thoảng trùng imp_red lần nữa → nhìn như "bắn 2 lần 3 viên".
      // Chặn hẳn: không cho spawn summon mới khi phe này còn summon cũ đang sống, dù cooldown đã hết.
      if(this._susCD <= 0 && susSummons.some(s=>s.team===this.team)){
        // vẫn còn summon cũ → giữ nguyên cooldown ở 0, chờ summon cũ biến mất rồi mới spawn ở frame kế tiếp
      } else if(this._susCD <= 0 && !this._isHardCC()){   // ⚠️ đang bị khống chế cứng thì không triệu hồi thêm được
        const _e3 = this.enemy;
        if(_e3 && !_e3.dead){
          const _stPool=Math.random()<0.5?['crew_red','crew_blue','crew_green']:['imp_melee','imp_black','imp_red','imp_tongue','imp_sab'];
          const _st=_stPool[Math.floor(Math.random()*_stPool.length)];
          // spawn tại góc xa nhất của arena so với địch
          const _sz2=_st==='imp_red'?47:_st.startsWith('crew')?26:31;
          const _corners=[[_sz2,_sz2],[W-_sz2,_sz2],[_sz2,H-_sz2],[W-_sz2,H-_sz2]];
          _corners.sort((a,b)=>(b[0]-_e3.x)**2+(b[1]-_e3.y)**2-(a[0]-_e3.x)**2-(a[1]-_e3.y)**2);
          susSummons.push({type:_st,team:this.team,owner:this,
            x:_corners[0][0], y:_corners[0][1],
            vx:0,vy:0,life:(_st==='imp_red'?420:300),_done:false,_fired:false,_walkT:0,
            size:_sz2});
          _susSpawnFx(susSummons[susSummons.length-1]);   // 🕳️ imposter chui lên từ vent / crew pop ra
          this._susCD = 180;
          const _isImp=_st.startsWith('imp');
          const _clr=_st==='imp_red'?'#f44336':_st==='imp_black'?'#bdbdbd':_st==='imp_melee'?'#ce93d8':_st==='imp_tongue'?'#ffb74d':_st==='imp_sab'?'#ffeb3b':'#4fc3f7';
          if(_st==='imp_sab') _susSabStart(susSummons[susSummons.length-1]);   // 💡 vừa xuất hiện là TẮT ĐÈN
          floatTexts.push({x:this.x,y:this.y-this.size-20,text:_isImp?'⚠️ IMPOSTER!':'👾 CREW!',color:_clr,life:45,big:true});
          this.skill1AvatarTimer=20;
        } else {
          this._susCD=60;
        }
      }
    }

    // ───── NYAN CAT (wall tracking) ─────
    // 😏 Nyan bị Troll Face NUỐT: không kéo/tạo cầu vồng trong bụng (trước đây nó bị ghim sát tường theo Troll Face →
    //    cứ 0.5s lại "chạm tường" đẻ 1 cầu vồng ngay chỗ Troll Face → nổ 180 dame liên tục). Huỷ luôn dải đang kéo dở.
    if(this.type==='nyancat' && this._tfSwallowed){ if(this.nyanTracking && this._tfSwallowed.takeDamage){ this._tfSwallowed.takeDamage(NY_ACTIVE_DMG,this); _hitParticles(this._tfSwallowed.x,this._tfSwallowed.y,'#e040fb',14); }   // 🌈 đang kéo cầu vồng mà bị nuốt → Troll Face ăn ĐÚNG 1 lần (180) rồi dải cầu vồng tắt
      this.nyanTracking=false; this.nyanPath=[]; this.nyanRainbowStart=null; this.nyanWallCD=30; if(this._nyanMusic && !this._nyanMusic.paused){ try{ this._nyanMusic.pause(); }catch(e){} } }
    else if(this.type==='nyancat' && !this.dead){
      // 🎵 nhạc nyan_theme: PHÁT khi đang kéo trail (nyanTracking), TẠM DỪNG (không reset) khi không kéo, phát tiếp đúng chỗ cũ khi kéo lại
      if(this.nyanTracking){
        if(!this._nyanMusic){
          this._nyanMusic = AUDIO_SAMPLES['nyan_theme']?.cloneNode();
          if(this._nyanMusic){ this._nyanMusic.loop=true; this._nyanMusic.volume=0.7; _registerBgMusic(this._nyanMusic,0.7); _mixRoute(this._nyanMusic); }
        }
        if(this._nyanMusic && this._nyanMusic.paused){ this._nyanMusic.play().catch(()=>{}); }
      } else if(this._nyanMusic && !this._nyanMusic.paused){
        try{ this._nyanMusic.pause(); }catch(e){}
      }
      this.nyanWallCD = Math.max(0, this.nyanWallCD - 1);
      // 🌈 đuôi cầu vồng sống (thay cho cầu vồng in sẵn trong ảnh cũ): ghi vị trí MÔNG mèo mỗi tick, _nyTailDraw vẽ dải lượn theo
      { const _fx=(this.vx||0)<-0.05?-1:(this.vx||0)>0.05?1:(this._nyFx||1); this._nyFx=_fx;
        (this._nyTail||(this._nyTail=[])).unshift({x:this.x-_fx*this.size*0.72, y:this.y+this.size*0.08});
        if(this._nyTail.length>22) this._nyTail.length=22; }
      const onWall = (this.x-this.size<=1||this.x+this.size>=W-1||this.y-this.size<=1||this.y+this.size>=H-1);
      if(onWall && this.nyanWallCD <= 0){
        this.nyanWallCD = 30;
        // snap start/end point to wall edge so trail is flush
        // snap to wall edge (0 or W/H) so trail is fully flush
        let snapX=this.x, snapY=this.y;
        if(this.x-this.size<=1) snapX=0;
        else if(this.x+this.size>=W-1) snapX=W;
        if(this.y-this.size<=1) snapY=0;
        else if(this.y+this.size>=H-1) snapY=H;
        if(!this.nyanTracking){
          // bắt đầu kéo trail
          this.nyanTracking = true;
          this.nyanRainbowStart = {x:snapX, y:snapY};
          this.nyanPath = [{x:snapX,y:snapY}];
        } else {
          // kết thúc trail — REPLACE điểm cuối (không push thêm điểm thứ 3)
          this.nyanPath[this.nyanPath.length-1] = {x:snapX, y:snapY};
          if(this.nyanPath.length >= 2){
            rainbowTrails.push({ path:[...this.nyanPath], team:this.team, owner:this });
          }
          this.nyanTracking = false;
          this.nyanPath = [];
          this.nyanRainbowStart = null;
        }
      }
      // track path: 2 điểm duy nhất (đầu cố định, cuối = vị trí hiện tại) → luôn thẳng
      if(this.nyanTracking){
        if(this.nyanPath.length < 2) this.nyanPath.push({x:this.x,y:this.y});
        else this.nyanPath[this.nyanPath.length-1] = {x:this.x,y:this.y};
      }
      // particle rainbow trail luôn luôn
      if(Math.random()<0.5){
        const hue = (tick*5)%360;
        particles.push({x:this.x,y:this.y,vx:(Math.random()-0.5)*1.5,vy:Math.random()*1.5+0.5,
          color:`hsl(${hue},100%,65%)`,isFire:false,isSpark:false,gravity:0,life:20,maxLife:20,size:5});
      }
    }

    // (FLYING CAT: đã bỏ khói phụt sau đuôi — di chuyển bằng AI chung, không hiệu ứng riêng)

    // ───── SNOOZE CAT ─────
    if(this.type==='snoozecat' && !this.dead){
      if(this.snoozeActive > 0){
        this.snoozeActive--;
        if(!this._snDream) this.snoozeElapsed++;   // 💭 đang mơ thì không cộng dồn dame Zzz
        this.vx *= 0.85; this.vy *= 0.85;
        this.stun = Math.max(this.stun, 2);
        // drowsy multiplier: mỗi 10% HP mất → +5% buff
        const lostPct = 1 - this.hp/this.maxHp;
        const drowsy = 1 + Math.floor(lostPct*10)*0.05;
        // hồi 20 HP lúc bắt đầu ngủ (1 lần mỗi giấc — detect bằng snoozeActive vừa xuống 119)
        if(this.snoozeActive === (this._snSleepT||120)-1 && !this._snDream){
          const _healAmt=Math.min(this.maxHp-this.hp, Math.round(20*drowsy));
          this.hp = Math.min(this.maxHp, this.hp + Math.round(20*drowsy));
          _matchStats[this.team].healed += Math.max(0,_healAmt);
          _healFloat(this.x, this.y, this.size, Math.round(20*drowsy), this); // hiện cả khi đang đầy máu
          _healSfx(Math.round(20*drowsy));
        }
        // bắn Zzz mỗi 20 frame — dame dựa trên TỔNG thời gian ngủ cả trận
        this.snoozeZzzCD = Math.max(0, this.snoozeZzzCD - 1);
        if(this.snoozeZzzCD <= 0 && !this._snDream){   // 💭 mơ thì KHÔNG bắn Zzz (anh dặn 18/11)
          const zzzDmg = Math.round((10 + Math.floor(this.snoozeElapsed/60)*5) * drowsy);   // tăng tiến +5/s (anh 18/11: thử giảm còn +4 rồi cho về như cũ)
          const e4 = this.enemy;
          if(e4){
            const ang = Math.atan2(e4.y-this.y, e4.x-this.x);
            projectiles.push({ x:this.x, y:this.y-this.size*0.5,
              vx:Math.cos(ang)*SN_ZSPD+(Math.random()-0.5)*1.4, vy:Math.sin(ang)*SN_ZSPD+(Math.random()-0.5)*1.4,
              team:this.team, owner:this, dmg:zzzDmg, size:10, color:'#b3e5fc',
              life:125, isZzz:true, zzzText:['z','Z','Zzz'][Math.floor(Math.random()*3)] });   // 💤 (anh 24/11) đổi bong bóng về lại chữ Zzz · tầm bay giữ như cũ (nhanh hơn, sống ngắn hơn)
          }
          this.snoozeZzzCD = SN_ZCD;
          this.attackAvatarTimer = 8;
        }
        if(this.snoozeActive === 0){
          this.snoozeCD = SN_CYC; // nghỉ (anh 24/11: nhanh hơn 20% — 2s → 1.67s) — snoozeElapsed KHÔNG reset, dồn cả trận
          this.stun = 0; // xóa stun ngay khi thức dậy, tránh stars flash
        }
      } else {
        this.snoozeCD = Math.max(0, this.snoozeCD - 1);
        if(this.snoozeCD <= 0 && !this._isHardCC()){   // ⚠️ đang bị khống chế cứng thì không lăn ra ngủ được
          { const _dk=_snRoll(this); this.snoozeActive=_dk?SN_PRE+(_dk==='hell'?SN_HELL.T:SN_HEAV.T):SN_CYC; this._snSleepT=this.snoozeActive; if(_dk) _snStart(this,_dk); }   // ngủ 2s · 💭 mơ thì ngủ hết giấc mơ
          playSample('snooze', 0.75);
          this.snoozeZzzCD = 0; // snoozeElapsed KHÔNG reset
        }
      }
    }

    // ───── SAD CAT (Depressed Cat) ─────
    if(this.type==='depressedcat' && !this.dead) this._dpLamentTick();   // 😿 kêu than (tách thành hàm để chạy tiếp cả lúc Friend tắt đèn đóng băng trận)

    // Depression KO timer (mọi fighter)
    if(this.depressionKOTimer > 0 && !this.dead){
      this.depressionKOTimer--;
      if(Math.random()<0.3) spawnParticles(this.x+(Math.random()-0.5)*this.size,this.y+(Math.random()-0.5)*this.size,'#e91e63',2);
      if(this.depressionKOTimer <= 0){
        this.hp = 0;
        if(!this.dead){
          this.dead = true;
          // Solo & Team Battle: bỏ slow-mo + sound "ko" — vỡ tan là xong, không thêm hiệu ứng gì cho liền mạch (quay Shorts).
          // Chỉ Random Tournament còn giữ (vẫn cần advance bracket đầy đủ).
          if(rtBattleCtx) slowMoTimer = 40;
          if(this.type==='mechaniccat' && this._gd && this._gd.on && !this._gdBoom) _gdBoomFx(this);   // 🤖 chết khi đang lái Gundam → nổ tung
          if(!this._mwErased && !this._gdBoom && !this._blGone && !this._elTorn) _fighterDeathFx(this);   // 😱 Beluga đã tan bụi: không vỡ mảnh   // bị Hollow Purple xoá thì đã tan thành bụi, không vỡ mảnh nữa · 🍫 Mewing Cat đứt làm đôi
          if(!this._blGone && !this._elTorn) playSample(this._sxAshed?'sx_dust':'death_break',DEATH_BREAK_VOL);   // 🧱 tiếng vỡ tan chung (Sad Cat gục vì depression cũng là chết)
          addShake(12,18);
          if(rtBattleCtx) playSound('ko');
        }
      }
    }
    // Sad Cat slow debuff
    if(this._sadSlowTimer > 0){
      this._sadSlowTimer--;
      this.vx *= 0.5; this.vy *= 0.5;
      this._sadAttackFlip = ((this._sadAttackFlip||0)+1)%2;
      if(this._sadAttackFlip===0 && this.cooldown>0) this.cooldown++;
    }

    // ───── DRIVER CAT ─────
    if(this.type==='drivercat' && !this.dead){
      this.driverCarCD = Math.max(0, this.driverCarCD - 1);
      if(this.driverCarCD <= 0 && !this._isHardCC()){   // ⚠️ đang bị khống chế cứng thì không gọi được xe mới
        const fromLeft = this.team === 0; // team 0 (trái) → xe từ trái đi phải; team 1 (phải) → xe từ phải đi trái
        const carEmojis = ['🚗','🚙','🚕','🏎️'];
        const _kind=this._drvKind||_drvPickKind(this), _K=DRV_KIND[_kind]; this._drvKind=undefined;   // 🚦 đèn đỏ → bốc NGẪU NHIÊN ô tô / bus / tàu ngay lúc gọi (tỉ lệ tàu tăng dần, xem _drvPickKind)
        const _eTarget = this.enemy;
        const _aimY = _eTarget ? _eTarget.y + (Math.random()-0.5)*60 : H/2;
        let carY = Math.max(this.size*2, Math.min(H-this.size*2, _aimY));
        if(_kind==='train'){ const _th=_K.len*2*DRV_TRAIN_H/DRV_TRAIN_W; carY=Math.max(_th*0.62+6, Math.min(H-_th*0.38-6, carY)); }   // 🚂 tàu cao → giữ cả con tàu nằm TRONG sân (không thò nóc ra ngoài viền)
        const speed = (12 + Math.random()*6) * 0.8625 * _K.spd;
        cars.push({
          x: fromLeft ? -_K.len-60 : W+_K.len+60,
          y: carY,
          vx: fromLeft ? speed : -speed,
          vy: 0,
          team: this.team,
          dmg: _K.dmg, kind:_kind, len:_K.len, hh:_K.hh, owner:this,
          emoji: carEmojis[Math.floor(Math.random()*carEmojis.length)], carIdx: Math.floor(Math.random()*DRV_CAR_IMGS.length),
          hit: false, life: Math.ceil((W+_K.len*2+260)/speed)+20
        });
        this.driverCarCD = DRV_CAR_CD;
        this.attackAvatarTimer = 25;
        if(_kind==='train') _drvTrainSound(cars[cars.length-1]);   // 🚂 tiếng tàu riêng (gắn theo con tàu, tàu đi khỏi sân thì nhỏ dần)
        else playSample(_kind==='bus'?'drv_bus':'car_horn', _kind==='bus'?1.0:0.8);   // 🚌 xe bus có còi riêng
      }
    }

    // 🧪 ĐỘC LỌ ĐỎ của phù thuỷ Sus Dog: 20 máu/s tới HẾT TRẬN — gọi y hệt độc chung bên dưới (isBurn + 💀 + isDot:
    // không kêu tiếng hit, VFX 'nec 4'), chỉ khác là không có hạn giờ.
    if(this._sdPoison && !this.dead){
      if(--this._sdPoisonCD<=0){
        this._sdPoisonCD=60;
        if(fighters.some(f=>f.team!==this.team&&!f.dead)){
          this.takeDamage(20, this._sdPoison, false, true, '💀', null, true);
          const _n4=getLibVfxImg('nec 4');
          if(_n4) playVFX(_n4, this.x, this.y, 0, this.size*2.6, false, {durFrames:58, follow:this});
          floatTexts.push({x:this.x+(Math.random()-0.5)*22,y:this.y-this.size-18,text:'💀',color:'#76ff03',life:38,isDotSkull:true});
        }
      }
    }
    // Poison stack DOT tick (dùng chung cho mọi nguồn gây độc)
    if(this.poisonTimer>0 && !this.dead){
      this.poisonTimer--;
      this.poisonTickCD=Math.max(0,this.poisonTickCD-1);
      if(this.poisonTickCD<=0){
        const hasLivingEnemy = fighters.some(f=>f.team!==this.team&&!f.dead);
        if(hasLivingEnemy){
          this.takeDamage(6*this.poisonStacks, this._poisonSrc||null, false, true, '💀', null, true);
          const _n4=getLibVfxImg('nec 4'); // hiệu ứng DÍNH ĐỘC = nec 4 (dùng cho MỌI char)
          if(_n4) playVFX(_n4, this.x, this.y, 0, this.size*2.6, false, {durFrames:58, follow:this});
          else spawnPoisonParticles(this.x,this.y,3*this.poisonStacks);
          floatTexts.push({x:this.x+(Math.random()-0.5)*22,y:this.y-this.size-18,
            text:'💀',color:'#76ff03',life:38,isDotSkull:true});
        }
        this.poisonTickCD=60; // 1s
      }
      if(this.poisonTimer<=0){ this.poisonStacks=0; }
    }
    // Cough Cat: độc mầm bệnh — tốc độ riêng theo số lần dẫm (10/20/30/40/50... không giới hạn), VĨNH VIỄN không tự hết (Infinity, chỉ dừng khi chết),
    // không dùng chung poisonStacks vì tốc độ/thời hạn đều khác, nhưng dùng chung VFX/hiệu ứng hiển thị "dính độc" với mọi nguồn độc khác trong game (nec 4 + skull + glow xanh — xem draw())
    if(this._coughPoisonTimer>0 && !this.dead){
      this._coughPoisonTimer--;
      this._coughPoisonTickCD=Math.max(0,(this._coughPoisonTickCD||0)-1);
      if(this._coughPoisonTickCD<=0){
        const hasLivingEnemy = fighters.some(f=>f.team!==this.team&&!f.dead);
        if(hasLivingEnemy){
          // ⚠️ dùng THẲNG Fighter Cough Cat thật (_coughAtkOwner) làm attacker — trước đây dùng placeholder {team,x,y}
          // với x/y là toạ độ NẠN NHÂN (this.x/this.y ở đây), khiến _duoResolveAttacker() ở 2vs2 vơ nhầm dame độc
          // cho BẤT KỲ đồng đội nào của Cough Cat đứng gần nạn nhân lúc đó (VD: Chill Guy đứng cạnh bị cộng nhầm DEALT)
          const _cgAtk = this._coughAtkOwner || (this._coughAtkTeam!=null ? {team:this._coughAtkTeam, x:this.x, y:this.y} : null);
          this.takeDamage(10*(this._coughStepCount||1), _cgAtk, false, true, '💀', null, true);
          const _n4c=getLibVfxImg('nec 4'); // hiệu ứng DÍNH ĐỘC = nec 4 (dùng cho MỌI char, kể cả Cough Cat)
          if(_n4c) playVFX(_n4c, this.x, this.y, 0, this.size*2.6, false, {durFrames:58, follow:this});
          else spawnPoisonParticles(this.x,this.y,3*(this._coughStepCount||1));
          floatTexts.push({x:this.x+(Math.random()-0.5)*22,y:this.y-this.size-18,
            text:'💀',color:'#76ff03',life:38,isDotSkull:true});
        }
        this._coughPoisonTickCD=60; // 1s
      }
    }
    // ricardo dance logic
    if(this.type==='ricardo'){
      const lowHP = this.hp < this.maxHp * 0.35;
      if(this.ricardoDanceTimer>0 && tick%4===0 && this._lastSprite){ (this._rcTrail||(this._rcTrail=[])).push({x:this.x,y:this.y,t:tick,sp:this._lastSprite,ph:this.animTick}); if(this._rcTrail.length>4) this._rcTrail.shift(); }
      if(!(this.ricardoDanceTimer>0) && this._rcTrail && this._rcTrail.length && tick%4===0) this._rcTrail.shift();

      if(lowHP){
        // RAGE MODE: dance liên tục, di chuyển bình thường, disco lights
        this.ricardoDanceTimer=72;
        // avatar swap timer: 0.75s = 45 frames
        this.ricardoSwapTimer=(this.ricardoSwapTimer+1)%90; // 90 frames cycle
        // +10 dame mỗi giây (60 frames) khi ở trạng thái rage
        this.ricardoRageBuffTimer++;
        if(this.ricardoRageBuffTimer >= 60){
          this.ricardoRageBuffTimer = 0;
          this.ricardoDameBuff += 10;
          floatTexts.push({x:this.x,y:this.y-this.size-22,text:'+10 DMG',color:'#ff4444',life:45,big:true});
        }
        if(!this._ricardoMusic){
          this._ricardoMusic = AUDIO_SAMPLES['ricardo_music']?.cloneNode();
          if(this._ricardoMusic){ this._ricardoMusic.loop=true; this._ricardoMusic.volume=0.825; _registerBgMusic(this._ricardoMusic,0.825); _mixRoute(this._ricardoMusic); this._ricardoMusic.play().catch(()=>{}); }
        }
        // update disco lights
        for(let i=this.discoLights.length-1;i>=0;i--){
          this.discoLights[i].life--;
          if(this.discoLights[i].life<=0) this.discoLights.splice(i,1);
        }
      } else {
        // NORMAL MODE: dance theo cooldown, không disco lights
        this.discoLights=[];
        this.ricardoDanceCooldown=Math.max(0,this.ricardoDanceCooldown-1);
        if(this.ricardoDanceTimer>0){
          this.ricardoDanceTimer--;
          this.vx*=0.8; this.vy*=0.8;
          if(this.ricardoDanceTimer===0){
            floatTexts.push({x:this.x,y:this.y-this.size-16,text:'BUFF!',color:'#ff69b4',life:45,huge:true});
            this.ricardoDanceCooldown=120;
            if(this._ricardoMusic){ try{ this._ricardoMusic.pause(); this._ricardoMusic.currentTime=0; }catch(e){} this._ricardoMusic=null; }
          }
        } else if(this.ricardoDanceCooldown===0){
          this.ricardoDanceTimer=72;
          this.ricardoDameBuff+=30;
          if(!this._ricardoMusic){
            this._ricardoMusic = AUDIO_SAMPLES['ricardo_music']?.cloneNode();
            if(this._ricardoMusic){ this._ricardoMusic.loop=true; this._ricardoMusic.volume=0.825; _registerBgMusic(this._ricardoMusic,0.825); _mixRoute(this._ricardoMusic); this._ricardoMusic.play().catch(()=>{}); }
          }
        }
      }
    }
    this.animRecoil=Math.max(0,this.animRecoil-1);
    this.animShake=Math.max(0,this.animShake-1);
    this.animSquash=Math.max(0,this.animSquash-1);
    this.animPulse=Math.max(0,this.animPulse-1);
    this.animBump=Math.max(0,this.animBump-1);
    this.animShot=Math.max(0,this.animShot-1);
    if((this._shakeTimer||0)>0) this._shakeTimer--;
    if(this.type==='bruceleecat' && !this.dead && !(this._introLock>0)) _kfCCCheck(this);   // 🥋 bị khống chế → khoá khung clip + tạm dừng tiếng (các nhánh dưới thoát sớm, _kfTick không chạy tới)
    if(this._mmHeld || this._acHeld || this._ccEat || this._snHeld){ this.vx=0; this.vy=0; return; }   // (🥣 _ccEat: đang ngấu nghiến hạt Crunchy Cat — đứng yên tới khi ăn xong)   // (😾 _acHeld: đang bị Angry Cat móc kéo / nện tường — vị trí do _acTick cầm)   // 🦫 đang bị Saiyan Marmot giữ / bắn bay / ghim tường: vị trí do _mmWorldTick cầm, không đi/đánh, không kẹp tường
    if(this.stun>0){
      // 🦭 YUKI: dính choáng là NGƯNG BAY luôn, không bay nốt quãng còn lại. Cú bay bị huỷ hẳn:
      // xoá cả quỹ bay lẫn cờ đã-dội-tường, nên hết choáng cũng không tự bay tiếp.
      if(this.type==='yuki' && (this._ykBounce||0)>0){
        this._ykBounce=0; this._ykWallHit=false; this._ykVx=0; this._ykVy=0; this._ykSpd=0; this._ykTgt=0; this._ykPending=0;
      }
      if(this._slipTimer>0){
        // đang trượt chuối (hoặc hiệu ứng đẩy tương tự) — vẫn trượt bình thường + vẫn dùng skill được, không vì đang choáng/cast mà đứng khựng lại
        this._slipTimer--;
        const _stk = Math.max(1, this._slipStacks||1);
        const _accel = 1.2 + 0.4*(_stk-1);
        const slipSpd = this.topSpeed * (1.3 + 0.5*(_stk-1));
        this.vx += Math.cos(this._slipDir||0) * _accel;
        this.vy += Math.sin(this._slipDir||0) * _accel;
        const spd3=Math.sqrt(this.vx*this.vx+this.vy*this.vy);
        if(spd3>slipSpd){ this.vx=this.vx/spd3*slipSpd; this.vy=this.vy/spd3*slipSpd; }
        if(this._slipTimer===0){ this._slipStacks=0; this._slipDir=null; if(this._slipBanana){ this._slipBanana=false; _pdSprawl(this,90,Math.sign(this.vx||1)); playSample('pd_fall',0.9); } }
        this.x+=this.vx; this.y+=this.vy;
        this.bounceWalls();
        if(!(this._confuseTimer>0)) this.doAbility();
        return;
      }
      // stunned: slow to stop, show stars
      this.vx*=0.85; this.vy*=0.85;
      const _preStunX=this.x, _preStunY=this.y;
      this.x+=this.vx; this.y+=this.vy;
      this.bounceWalls();
      // ⚔️ Catvader: kiếm phải LUÔN bám sát người lúc đang ở tư thế ĐEO (idle), kể cả khi choáng (vd bị Kermit hút xong dính choáng) —
      // doAbility() (nơi tính lại vị trí kiếm) bị bỏ qua hoàn toàn lúc choáng nên kiếm sẽ đứng im nếu không bù thủ công ở đây,
      // trong khi thân người vẫn bị đẩy/kéo đi → kiếm bị "rớt lại" phía sau. Bù đúng bằng đúng khoảng người vừa dịch chuyển.
      // CHỈ áp dụng lúc idle — lúc kiếm đang bay đi/về (out/back) thì để yên, không có gì để "bám" vào cả.
      return;
    }
    // 😏 đang bị Troll Face NGẬM trong người → ghim cứng trong bụng nó, KHÔNG moveLogic và KHÔNG doAbility:
    // không dùng/kích hoạt được BẤT KỲ skill nào. Mấy skill MÔI TRƯỜNG sẵn có trên sàn (lửa của Fine Dog, sự
    // kiện của The Unknown Guy...) chạy ở tầng loop() nên vẫn tác động vào nó bình thường, không bị chặn.
    if(this._rfEaten){ this.vx=0; this.vy=0; return; }   // 👁️ đang bị Friend nhai trong miệng (raid lo vị trí + dame)
    if(this._tfSwallowed){
      const _tfS=this._tfSwallowed;
      if(_tfS && !_tfS.dead && _tfS._tfVictim===this){
        this.x=_tfS.x; this.y=_tfS.y+_tfS.size*0.12; this.vx=0; this.vy=0;
        return;
      }
      this._tfSwallowed=null;
    }
    this.moveLogic();
    // 🚪 đang bị Da Wae lôi XUYÊN QUA TƯỜNG (hành quyết) — bounceWalls() sẽ kẹp toạ độ về lại trong sàn ngay
    // lập tức nếu gọi bình thường, phá mất cảnh "lôi xuyên tường". Bỏ qua đúng lúc này thôi.
    if(!(this._dawaeExecT>0)) this.bounceWalls();
    if(!(this._confuseTimer>0) && !((this._tfSpitT||0)>0)) this.doAbility();   // 😏 (anh 30/11) đang bay vì bị nhổ: không dùng chiêu, bay thẳng vào tường
  }

  // 😏 TROLL FACE — NHỔ nạn nhân đang ngậm ra: bắn thẳng theo hướng nó đang bò tới (không có thì nhổ ra phía
  // ngoài sàn cho dễ đập tường). Cờ _tfSpitT ở nạn nhân lo phần bay + ăn thêm 150 lúc va tường (xem moveLogic).
  _tfSpitOut(v){
    if(!v) return;
    // nhổ về phía XA NHẤT: nhắm thẳng góc sàn xa nhất so với chỗ đang đứng → nạn nhân bay được quãng dài
    // nhất trước khi đập tường, thay vì nhổ theo hướng đang đi (có khi tường ngay trước mặt).
    let _sa=0, _bd=-1;
    for(const [_px,_py] of [[0,0],[W,0],[0,H],[W,H]]){
      const _dd=Math.hypot(_px-this.x,_py-this.y);
      if(_dd>_bd){ _bd=_dd; _sa=Math.atan2(_py-this.y,_px-this.x); }
    }
    this._lastAngle=_sa;   // quay mặt về đúng hướng nhổ
    v._tfSwallowed=null;
    v._tfSpitT=(v.type==='lebronsunshine' && v._lbSun)?0:240; v._tfSpitVx=Math.cos(_sa)*24; v._tfSpitVy=Math.sin(_sa)*24; v._tfSpitSrc=this;
    v.x=this.x+Math.cos(_sa)*(this.size*0.5); v.y=this.y+Math.sin(_sa)*(this.size*0.5);
    this._tfVictim=null; this._tfSwallowT=0;
    if(this._tfChewSfx){ _stopLoopAudio(this._tfChewSfx); this._tfChewSfx=null; }   // 🔇 nhổ ra là tắt tiếng nhai ngay
    this._tfCD=210;                                   // (anh 30/11) 3.5s mới nuốt được con tiếp theo (trước 4s), tính từ ĐÚNG lúc nhổ ra
    this.actionState='attack'; this.actionTimer=25; this.attackAvatarTimer=25; this._tfSpitPoseT=25;   // → hiện ảnh DẠNG NHỔ
    // ⚠️ KHÔNG phát tiếng hit ở đây: lúc nhổ chưa ai ăn dame cả. Tiếng chỉ nổ đúng khoảnh khắc nạn nhân
    // ĐẬP TƯỜNG và thật sự mất máu (xem nhánh _tfSpitT trong moveLogic) — phát cả 2 chỗ là nghe thành dup.
    addShake(10,14);
    spawnParticles(v.x,v.y,'#eceff1',18,false,true);
    floatTexts.push({x:this.x,y:this.y-this.size-24,text:'😤 PTOOEY!',color:'#eceff1',life:44,big:true});
  }
  moveLogic(){
    if(this._mk){ this.vx=this.vy=0; return; }   // 📡 Morse chúa tể: vị trí do _mkWorldTick ghim
    if(this.type==='gigachad' && !this._gt) _gtHpCheck(this);   // 🗿 còn ≤50% máu → hoá Titan (1 lần)
    if(this._gt && _gtMove(this)) return;   // 🗿 Gigachad Titan: giơ tay nện xuống (js/gigatitan.js)
    if(this._tg && _tgMove(this)) return;   // 👹 Trollge: bò bám tường / vồ — tự lo vị trí (js/trollge.js)
    // 😏 (anh 30/11) xét ĐẦU TIÊN — trước mọi nhánh riêng của từng meme (LeSunshine đang chài bóng từng làm nó khựng giữa đường bay)
    // vừa bị Troll Face NHỔ ra → bay thẳng theo vector nhổ, KHOÁ hẳn AI trong lúc bay. Phát hiện va tường
    // bằng cách so vị trí TRƯỚC và SAU khi kẹp vào lòng sàn (giống cách Da Wae bắt khoảnh khắc đập tường) —
    // đúng lúc đó mới cộng thêm 150 sát thương, rồi kết thúc cú bay.
    if((this._tfSpitT||0)>0){
      this._tfSpitT--;
      const _nx=this.x+(this._tfSpitVx||0), _ny=this.y+(this._tfSpitVy||0);
      const _cx=Math.max(this.size,Math.min(W-this.size,_nx)), _cy=Math.max(this.size,Math.min(H-this.size,_ny));
      const _hitWall=(_cx!==_nx || _cy!==_ny);
      this.x=_cx; this.y=_cy; this.vx=0; this.vy=0;
      if(_hitWall){
        this._tfSpitT=0;
        addShake(12,16); spawnParticles(this.x,this.y,'#eceff1',20,false,true);
        floatTexts.push({x:this.x,y:this.y-this.size-20,text:'💥 WALL',color:'#ff8a65',life:40,big:true});
        // ⚠️ KHÔNG tự gọi tiếng hit ở đây: takeDamage() đã tự phát tiếng theo bậc dame rồi (200 → hit_heavy),
        // gọi thêm là nghe thành 2 tiếng chồng nhau.
        this.takeDamage(140, this._tfSpitSrc||null);   // (anh 10/12) dame nuốt-nhổ giảm 30%: 200 → 140
      }
      return;
    }
    if(this.type==='angrycat' && _acMove(this)) return;   // 😾 bám tường, trượt dọc theo địch
    if(this.type==='bibilabu' && this._bb && this._bb.cast){ this.vx=0; this.vy=0; return; }
    if(this.type==='chiyochichi' && !(this._entryTimer>0)){ _cySwim(this); return; }   // (anh 20/12: đang nhập trận thì đứng như meme khác, không bơi vọt ra giữa sân) 🟡🏊 bơi trong sân: 2 tay phẩy đẩy người trôi, không bao giờ chạm cạnh (js/chiyochichi.js)
    if(this.type==='crazydavecat') _cdvSteer(this);   // 🍳 chạy đi nhặt mặt trời
    if(this.type==='unchillguy'){ if(_ucMove(this)){ this.vx=0; this.vy=0; return; } _ucSteer(this); }   // 🐺 mở trận / tốc biến / CRASHOUT: _ucTick tự lo vị trí · còn lại áp sát địch
    if(this.type==='husscat'){ if(_hssMove(this)){ this.vx=0; this.vy=0; return; } _hssSteer(this); }   // 🏋️ xoay theo tạ / nâng / ném: tự lo vị trí · còn lại áp sát địch, chạy nhặt tạ
    if(this.type==='willemdafoe'){ const m=_wdMove(this); if(m===1){ this.vx*=0.6; this.vy*=0.6; } if(m===2){ this.x+=this.vx; this.y+=this.vy; } if(m) return; }   // 😱 đang nhìn lên: chôn chân · 2 = chạy khỏi vùng đỏ
    if(this.type==='sungjinchad' && _sjMove(this)){ this.vx=0; this.vy=0; return; }   // 🕶️ tự bước giật theo phách nhạc
    if(this.type==='berserkcat' && _bkgOn(this)){ this.vx=0; this.vy=0; return; }   // 🗡️ đang gầm: đứng tại chỗ
    if(this.type==='floppa' && _fpMove(this)){ this.vx=0; this.vy=0; return; }   // 🐈 lao + tát / cúi ăn: _fpTick tự lo vị trí
    if(this.type==='robbierotten' && _robBusy(this)){ this.vx*=0.6; this.vy*=0.6; this.x+=this.vx; this.y+=this.vy; return; }   // 🎺 đang lao tới / đang diễn chữ
    if(this.type==='robbierotten') _robSteer(this);   // 🎺 bước theo phách, luôn hướng về địch
    if(this.type==='wizardcat' && _wzBusy(this) && !(this._wz.big && this._wz.big.combo==='water+water')){ this.vx*=0.6; this.vy*=0.6; this.x+=this.vx; this.y+=this.vy; return; }   // 🧙 đang niệm / hoà ngọc / phép to: đứng tại chỗ (vẫn trôi nốt đà bị đánh)   // 🐕🦊 đang làm dấu cáo: đứng yên
    if(this.type==='lebronsunshine' && (this._lbSun || this._lbMeme>0 || this._lbSpT>0)){ this.vx*=this._lbSpT>0?0.2:0; this.vy*=this._lbSpT>0?0.2:0; return; }   // 🏐 đang chài / đập bóng: đứng tại chỗ (vẫn bị hất được)   // ☀️ mặt trời ghim giữa sân · đang loé đứng yên
    if((this._arKbT||0)>0){ this.vx=0; this.vy=0; return; }   // 👊 đang bay văng: AI không được tự đi
    // 🧛 VAMPIRE CAT: đang né (đã hoá thành đàn dơi nhỏ, xem VAMP_SWARM_VFX_IMG) — nội suy mượt từ điểm bắt đầu
    // tới điểm đích trong đúng khoảng _vampDashDur tick, khoá hẳn AI wander/chase trong lúc này.
    if(this.type==='vampirecat' && (this._vampDashT||0)>0){
      this._vampDashT--;
      const _vdp=1-(this._vampDashT/(this._vampDashDur||16));
      this.x=this._vampDashFromX+(this._vampDashToX-this._vampDashFromX)*_vdp;
      this.y=this._vampDashFromY+(this._vampDashToY-this._vampDashFromY)*_vdp;
      this.vx=0; this.vy=0;
      return;
    }
    // 🎯 Cọc gỗ tập luyện: đứng yên tuyệt đối, không AI wander/chase — vẫn cho ngoại lực (knockback) đẩy nhẹ rồi tự tắt dần qua ma sát như bình thường
    if(this.type==='trainingdummy'){ this._friction(); this.x+=this.vx; this.y+=this.vy; return; }
    if(_pdSprawled(this)){ this.vx*=0.88; this.vy*=0.88; this.x+=this.vx; this.y+=this.vy; return; }   // 🍌 nằm sõng soài: trượt nốt đà rồi nằm im
    if(this.type==='ninjacat' && this._njGen){ this.vx=0; this.vy=0; return; }
    if(this.type==='saiyanmarmot' && _mmIsBusy(this)){ this.vx=0; this.vy=0; return; }
    if(this.type==='breadcat' && this._bc && (this._bc.px||this._bc.jam>0)){ this.vx=0; this.vy=0; return; }   // 🍞 đang xoay vô cực / khựng lại vì gãy nghịch lý   // 🦫 đang gồng / hét biến hình / khựng dồn khí
    if(this.type==='catvader' && this._cvForce && this._cvForce.t<CV_FORCE_HOLD){ this.vx=0; this.vy=0; return; }   // ⚔️ đang mở vùng Force: đứng yên, khỏi tự lao vào đạn
    if(this.type==='mechaniccat' && this._gd && (this._gd.work>0||this._gd.board>0||this._gd.slashT>0||this._gd.aimT>0)){ this.vx=0; this.vy=0; return; }   // 🤖 đang lắp / phóng vào buồng lái / Gundam đang chém-ngắm
    if(this.type==='poordog' && this._pd && this._pd.st==='lie'){ if(this._screamPushed){ const sp=Math.hypot(this.vx,this.vy), want=this.topSpeed*4*PD_SPD*_soloMoveMul(); if(sp>0.01 && sp<want){ this.vx*=want/sp; this.vy*=want/sp; } this.x+=this.vx; this.y+=this.vy; return; }   /* (anh 05/12) bị hét lúc nằm → văng NGAY tới tường như meme khác (trước: lực bị hãm, đứng dậy mới vọt đi) */ if(Math.hypot(this.vx,this.vy)>0.3){ this.vx*=0.94; this.vy*=0.94; this.x+=this.vx; this.y+=this.vy; } else { this.vx=0; this.vy=0; } return; }   // 🥣 đang nằm: không tự đi, nhưng bị đẩy (hét, va…) thì trượt NGAY theo lực rồi nằm im (anh 04/12: trước nằm thì đứng im, dậy mới bị đẩy)   // 👁️ đang tan biến / đâm sau lưng
    // đang lao vào sân (nhập trận) → chưa di chuyển logic
    if(this._entryTimer>0){ this.vx=0; this.vy=0; return; }
    if(this.type==='catexe' && _cxNR(this)){ _cxNrMove(this); return; }   // 💻 Not Responding: lao thẳng, dội tường
    // Loading Cat: đứng YÊN TUYỆT ĐỐI trong lúc loading — chặn hẳn AI wander/chase chung ngay từ đầu, không để nó ghi đè lại vx/vy mỗi frame
    if(this.type==='loadingcat' && this._loadPhase==='loading'){ this.vx=0; this.vy=0; return; }
    // 🕺 OIIA CAT dạng Hiphop: "chỉ có thể đứng cố định 1 chỗ vừa tele ra" — khoá cứng vĩnh viễn, không AI wander/chase nữa
    if(this.type==='uiacat' && this._uiaHiphop){ this.vx=0; this.vy=0; return; }
    // 🐶 THIS IS FINE DOG: ngồi lì đúng 1 chỗ cả trận, không đuổi, không lang thang, không đánh ai —
    // mọi thứ nó làm là để cả sàn cháy dần (xem _fineDogTick()).
    if(this.type==='finedog'){ this.vx=0; this.vy=0; return; }
    // 🌬️ THE UNKNOWN GUY: không tự đánh ai — không dùng AI đuổi địch chung. Đi THẲNG 1 hướng ở tốc độ
    // BÌNH THƯỜNG (topSpeed, giống mọi meme khác), dội tường như quả bóng — đúng nghĩa "chỉ di chuyển qua lại".
    // Mọi sát thương của nó đến từ các sự kiện ngẫu nhiên bên ngoài (xem _wgTick()).
    // 🐹 SCARED HAMSTER: bị nuốt / đang dựa góc tường run rẩy → đứng im (bám sát góc + rung), còn lại bò khắp sàn y như The Unknown Guy
    if(this.type==='scaredhamster'){
      if(this._hmSwallowT>0){ this.vx=0; this.vy=0; return; }
      if(this._hmGrab){ this.vx=0; this.vy=0; return; }   // đang bị chính tay bóng tối tóm → để tay điều khiển vị trí
      if(this._hmLeanT>0 || hmShadows.some(sh=>sh.owner===this)){ if(this._hmLeanT>0) this._hmLeanT--; this.vx=0; this.vy=0;   // 😨 nép góc run lẩy bẩy tới khi bóng tối đi mất hẳn
        this.x+=(this._hmCornerX-this.x)*0.3+(Math.random()-0.5)*1.6; this.y+=(this._hmCornerY-this.y)*0.3+(Math.random()-0.5)*1.2; return; }
      if(this._hmDirA===undefined){ this._hmDirA=Math.random()*Math.PI*2; this.vx=Math.cos(this._hmDirA)*this.topSpeed*0.5; this.vy=Math.sin(this._hmDirA)*this.topSpeed*0.5; }
      this._friction();
      const _hs=Math.sqrt(this.vx*this.vx+this.vy*this.vy);
      if(_hs>0.05) this._lastAngle=Math.atan2(this.vy,this.vx);
      if(_hs<this.topSpeed*0.55){ const _ha=(this._lastAngle!==undefined)?this._lastAngle:this._hmDirA; this.vx=Math.cos(_ha)*this.topSpeed*0.5; this.vy=Math.sin(_ha)*this.topSpeed*0.5; }
      if(_hs>this.topSpeed){ this.vx=this.vx/_hs*this.topSpeed; this.vy=this.vy/_hs*this.topSpeed; }
      this.x+=this.vx; this.y+=this.vy;
      return;
    }
    if(this.type==='windguy'){
      if(this._wgAnimT>0){ this.vx=0; this.vy=0; return; } // đứng im, chỉ diễn animation phản ứng sự kiện (trừ lốc xoáy)
      // ⚠️ DÙNG ĐÚNG công thức quán tính CHUNG mọi meme khác đang dùng (friction 0.992 + hồi nửa tốc khi rớt
      // dưới 55% + trần topSpeed — xem tail mặc định của moveLogic()), và để nguyên bounceWalls() ở update()
      // tự lo việc dội tường — KHÔNG tự dội tay ở đây nữa (bản trước tự dội + bounceWalls() dội thêm lần nữa
      // đè lên nhau, đúng nguyên nhân "di chuyển kỳ lạ, không giống meme khác").
      if(this._wgDirA===undefined){
        this._wgDirA=Math.random()*Math.PI*2;
        // ⚠️ khởi tạo ĐÚNG tốc ổn định (topSpeed*0.5) chứ KHÔNG phải full topSpeed: hệ vật lý chung luôn
        // dao động quanh 50-55% topSpeed, nên xuất phát ở full tốc làm nó vọt nhanh gấp đôi suốt ~1.2s đầu
        // rồi mới chậm lại — đúng hiện tượng "vào game tự dưng tăng tốc".
        this.vx=Math.cos(this._wgDirA)*this.topSpeed*0.5; this.vy=Math.sin(this._wgDirA)*this.topSpeed*0.5;
      }
      this._friction();
      const _wgSpd=Math.sqrt(this.vx*this.vx+this.vy*this.vy);
      if(_wgSpd>0.05) this._lastAngle=Math.atan2(this.vy,this.vx);
      if(_wgSpd<this.topSpeed*0.55){
        const _wgAng=(this._lastAngle!==undefined)?this._lastAngle:this._wgDirA;
        this.vx=Math.cos(_wgAng)*this.topSpeed*0.5; this.vy=Math.sin(_wgAng)*this.topSpeed*0.5;
      }
      if(_wgSpd>this.topSpeed){ this.vx=this.vx/_wgSpd*this.topSpeed; this.vy=this.vy/_wgSpd*this.topSpeed; }
      this.x+=this.vx; this.y+=this.vy;
      return;
    }
    // 🎁 đang bị Rick Roll khoá nhảy → đứng yên tại chỗ. Khoá chính bằng this.stun (xem _rickrollTick), NHƯNG có
    // char tự xoá stun mỗi tick (Grumpy Cat lúc RAGE: this.stun=0) nên sẽ thoát khoá và vừa chạy vừa "nhảy" —
    // chốt thêm ở đây cho chắc, đúng ý "đứng lắc qua lại cho tới khi hết nhạc".
    if(this._rrDanceT>0){ this.vx=0; this.vy=0; return; }
    // 🐈 Slap Cat: đang vung tay vả → đứng khựng lại (vẫn tích lực bình thường, xem doAbility)
    if(this.type==='slapcat' && (this._slapFreeze||0)>0){ this.vx*=0.7; this.vy*=0.7; this.x+=this.vx; this.y+=this.vy; return; }
    // 🐱 LOOOONG CAT: đầu rắn tự săn mồi (xem _lcMove), không dùng AI lang thang/đuổi địch
    if(this._stvFly){ this.vx=0; this.vy=0; return; }   // 🌌 đang bị Ngọc Ender / Iron Golem đưa lên trời
    if(this.type==='shieldcat' && _shcBusy(this)){ this.vx=0; this.vy=0; return; }   // 🛡️ đang đâm / gào / húc: vị trí do _shcTick lái
    if(this.type==='steve' && this._stv && this._stv.ph==='chop'){ this.vx=0; this.vy=0; return; }   // ⛏️ (anh 04/12) Steve đi lại như meme thường; nhảy bổ rìu tại chỗ (anh 05/12: không lao vào)
    if(this.type==='meowl' && _mwlBusy(this)){ this.vx=0; this.vy=0; return; }
    if(this.type==='gigachadcat' && _gkBusy(this)){ this.vx*=0.6; this.vy*=0.6; this.x+=this.vx; this.y+=this.vy; return; }   // 😼 đang tóm / nhổ sàn: đứng tấn
    if(this.type==='loooongcat'){ if(this._lcPath){ _lcMove(this); return; } if(_lcWalk(this)) return; }   // chưa nối góc: đi lang thang như meme thường, tới GẦN 1 trong 4 cổng góc mới chui (anh 26/11)
    // 😈 EVIL LARRY: đi DỌC ĐƯỜNG VẼ ngôi sao quỷ, chặn hẳn AI lang thang/đuổi địch
    if(this.type==='evillarry' && this._elPath && !this._elDone){
      const _tp=this._elPath[this._elIdx];
      if(_tp){
        const _dx=_tp.x-this.x, _dy=_tp.y-this.y, _d=Math.hypot(_dx,_dy)||1;
        const _sp=Math.min(this.topSpeed*(this._elSpd||EL_SPD), _d);
        this.vx=_dx/_d*_sp; this.vy=_dy/_d*_sp;
        this.x+=this.vx; this.y+=this.vy;
      } else { this.vx=0; this.vy=0; }
      return;
    }
    // 🐌 Gary: đang biến hình khổng lồ → đứng yên tuyệt đối cho trọn hoạt ảnh
    if(this.type==='gary' && (this._gMorphT||0)>0){ this.vx=0; this.vy=0; return; }
    // 😎 Chill Guy: đang khựng 1 nhịp chờ tiếng nổ bất tử phát xong (_cgKillWindT) → đứng YÊN TUYỆT ĐỐI,
    // chưa bay/đấm gì cả (xem doAbility() — hết nhịp mới thực thi đòn kết liễu thật).
    if(this.type==='chillguy' && (this._cgKillWindT||0)>0){ this.vx=0; this.vy=0; return; }
    if(this.type==='maxwell' && this._xc && _xcMove(this)) return;   // ⚔️ Excalibur: đi tới kiếm · giằng co / gồng / chém đứng yên
    if(_FR_TYPES.has(this.type) && (this._frDashT||0)>0){ return; }
    if(this.type==='chonkydog' && this._cdgPhase){ this.vx=0; this.vy=0; return; }
    if(this.type==='samuraicheems' && (this._smDash || this._smSheathe || (jyEx && jyEx.f===this))){ return; }
    if(this.type==='alottadameguy' && ((this._ldSaw && this._ldSaw.ph!=='run') || this._ldSpray)){ this.vx=0; this.vy=0; return; }
    if(this.type==='arabiccat' && this._arGenie){ this.vx=0; this.vy=0; return; }   // 🪔 đứng yên xoa đèn suốt lúc thần đèn hiện   // 🪚 đứng yên lúc rút cưa + giật dây · 🧴 đứng yên lúc xịt
    if(_smPin && _smPin.e===this){ this.vx=0; this.vy=0; return; }   // 📌 đang bị Cheems kết liễu: đứng chôn chân, không đi theo   // ⚔️ đang lướt / đứng thu kiếm: vị trí do _smTick cầm
    if(this.type==='scootercat' && this._scDrift){ return; }   // 🛵 đang drift: vị trí do _scTick() cầm lái   // 😱 đứng yên ngửa đầu hoảng sợ   // 🐶🗼 đang phình/bập bênh/đổ: đứng yên   // 🐈‍⬛ đang lao xuyên: vị trí do _frTick() cầm lái   // 🐶💤 đêm xuống là ngủ, đứng im
    // 😎 Chill Guy: đang song phi → bay thẳng theo vector đã khoá (không còn khựng đứng yên trước đó nữa)
    if(this.type==='chillguy' && this._cgFlying && this._cgUppercut){
      // 🥊 đấm móc: chỉ nảy THẲNG ĐỨNG tại chỗ, KHÔNG lái theo địch như đá — lái theo địch ở đây sẽ kéo nó
      // trôi ngang lệch hẳn khỏi đường bay đứng thuần (đã đo thực tế: trôi >120px thay vì đúng ~50px dự tính).
      this.x+=this._cgFlyVx; this.y+=this._cgFlyVy;
      this.vx=0; this.vy=0;
      return;
    }
    if(this.type==='chillguy' && this._cgFlying){
      // ⚠️ BÁM mục tiêu trong lúc bay: hướng chỉ khoá lúc phóng thì địch đi mất trong 1s khựng là phi trượt sạch
      // (đo thực tế: khoảng cách lúc phóng vọt lên ~250, bay hết 48 khung vẫn không trúng). Lái nhẹ mỗi tick
      // → vẫn nhìn ra cú lao thẳng, nhưng chắc chắn cắm vào mặt địch, đúng tinh thần "dứt điểm ngay lập tức".
      const _cfE=this.enemy;
      if(_cfE && !_cfE.dead){
        const _cfS=Math.sqrt(this._cgFlyVx*this._cgFlyVx+this._cgFlyVy*this._cgFlyVy)||10;
        const _cfA=Math.atan2(_cfE.y-this.y, _cfE.x-this.x);
        const _cfCur=Math.atan2(this._cgFlyVy, this._cgFlyVx);
        let _cfD=_cfA-_cfCur;
        while(_cfD>Math.PI) _cfD-=Math.PI*2;
        while(_cfD<-Math.PI) _cfD+=Math.PI*2;
        const _cfNew=_cfCur+_cfD*0.22; // lái 22%/tick — đủ bám, không thành "hút dính" mất cảm giác lao thẳng
        this._cgFlyVx=Math.cos(_cfNew)*_cfS; this._cgFlyVy=Math.sin(_cfNew)*_cfS;
      }
      this.x+=this._cgFlyVx; this.y+=this._cgFlyVy;
      this.vx=0; this.vy=0;
      return;
    }
    // Capybara (dạng dung hợp): đang tích lực đứng yên HOẶC đang lao thẳng theo vector đã khoá — chặn hẳn AI wander/chase chung
    // 🧲 đang bị hút về con kia trước lúc dung hợp → khoá hẳn di chuyển tự do, vị trí do khối hút tự đặt
    if(this.type==='capybara' && (this._cbCharging || this._cbSucking)){ this.vx=0; this.vy=0; return; }
    if(this.type==='capybara' && this._cbDashing){
      this.x+=this._cbDashVx; this.y+=this._cbDashVy;
      this.vx=0; this.vy=0;
      return;
    }
    // 🦭 YUKI đang bay sau khi ăn đòn (anh 12/12): như QUẢ BÓNG CÓ ĐÀ — bị đánh thì tốc độ đích (_ykTgt) cộng dồn,
    // tốc độ thật (_ykSpd) đuổi theo từ từ (tăng tốc dần, không giật vọt); không bị đánh thì đích tụt dần → chậm lại dần,
    // tụt dưới ngưỡng trườn thì hết bay. Bị đánh tiếp khi CHƯA HẾT ĐÀ → càng lúc càng nhanh (trần YK_SPD_MAX).
    // Tự xử lý va tường ngay tại đây (không nhờ bounceWalls) để BIẾT ĐƯỢC nó đã nảy tường hay chưa —
    // đó là điều kiện quyết định cú húc có hất văng đối thủ hay không.
    if(this.type==='yuki' && this._ykBounce>0){
      if(this._ykWallSndCD>0) this._ykWallSndCD--;
      if((this._ykSinceHit=(this._ykSinceHit||0)+1)>12) this._ykTgt*=0.988;   // hết bị đánh → hao đà dần
      const _k=this._ykTgt>this._ykSpd ? 0.12 : 0.25;                         // tăng tốc từ từ, giảm theo đích
      this._ykSpd+=(this._ykTgt-this._ykSpd)*_k;
      const _vd=Math.hypot(this._ykVx,this._ykVy)||1;
      this._ykVx=this._ykVx/_vd*this._ykSpd; this._ykVy=this._ykVy/_vd*this._ykSpd;
      this.x+=this._ykVx; this.y+=this._ykVy;
      const _r=this.size;
      if(this.x<_r){ this.x=_r; this._ykVx=Math.abs(this._ykVx); this._ykWall(); }
      if(this.x>W-_r){ this.x=W-_r; this._ykVx=-Math.abs(this._ykVx); this._ykWall(); }
      if(this.y<_r){ this.y=_r; this._ykVy=Math.abs(this._ykVy); this._ykWall(); }
      if(this.y>H-_r){ this.y=H-_r; this._ykVy=-Math.abs(this._ykVy); this._ykWall(); }
      this.vx=0; this.vy=0;
      this._ykContact();
      if(this._ykTgt<YK_SPD_END && this._ykSpd<YK_SPD_END+0.3) this._ykBounce=0;   // hết đà → về trườn
      if(this._ykBounce<=0){
        this._ykWallHit=false; this._ykSpd=0; this._ykTgt=0;
        if(this._ykPending>0){                  // 💨 húc trượt: cục dame phản tan mất
          _hitParticles(this.x,this.y,'#90a4ae',6,false,true);
          this._ykPending=0;
        }
      }
      return;
    }
    // 🚪 DA WAE: đang bị HÀNH QUYẾT — lôi THẲNG XUYÊN QUA TƯỜNG (không kẹp trong biên sàn, khác hẳn nhánh lôi
    // thường ở dưới) theo đúng hướng bức tường đang mắc phải, xem điểm kích hoạt ở loop() chính (Phase 2).
    // Hết thời lượng lôi mới thật sự kết liễu (takeDamage true damage) — ưu tiên CAO HƠN nhánh lôi thường
    // (drag) vì lúc này không còn ý nghĩa "cuốn theo dòng người" nữa, mà là bị lôi hẳn ra khỏi sàn luôn.
    if((this._dawaeExecT||0)>0){
      this._dawaeExecT--;
      this.x+=this._dawaeExecVx; this.y+=this._dawaeExecVy; // CỐ Ý không kẹp biên — phải đi xuyên qua tường
      this.vx=0; this.vy=0;
      if(this._dawaeExecT<=0){
        this.takeDamage(99999, this._dawaePushOwner||null, false,false,'',null,false,true); // true damage — kết liễu thật
      }
      return;
    }
    // 🚪 DA WAE: đang bị đàn Da Wae nhỏ LÔI ĐI (chạm phải khi chúng chạy qua) — di chuyển RIGID theo đúng
    // vận tốc tức thời của unit vừa chạm (ghi ở loop() chính), CHE hẳn AI/vật lý thường trong lúc dính, y hệt
    // cảm giác bị cuốn theo dòng người. Chỉ kéo dài vài tick mỗi lần chạm (refresh liên tục nếu còn chạm) nên
    // hết chạm là tự nhả ra ngay, không cần dọn dẹp gì thêm.
    // 💥 DAME CHỈ TÍNH ĐÚNG LÚC THẬT SỰ VA TƯỜNG (không phải cứ đứng gần mép là tính): so vị trí MUỐN tới
    // (chưa kẹp biên) với vị trí SAU KHI kẹp biên — lệch nhau nghĩa là vừa bị đẩy sập vào tường. Đánh dấu
    // _dawaeJustSlammed=tick để Phase 2 (loop() chính) đọc và xử lý dame/hành quyết, có hồi chiêu riêng
    // (_dawaeWallHitCD) để không tính nhiều lần/giây nếu còn bị ép dính sát tường liên tục.
    if((this._trDragT||0)>0){ this._trDragT--; this.vx=0; this.vy=0; return; }   // 🚂 đang bị tàu hoả cuốn: vị trí do vòng chạy của tàu cầm, tự đi không được
    if((this._dawaeDragT||0)>0){
      this._dawaeDragT--;
      const _dwNx=this.x+this._dawaeDragVx, _dwNy=this.y+this._dawaeDragVy;
      const _dwCx=Math.max(this.size,Math.min(W-this.size,_dwNx));
      const _dwCy=Math.max(this.size,Math.min(H-this.size,_dwNy));
      if((_dwCx!==_dwNx || _dwCy!==_dwNy) && (this._dawaeWallHitCD||0)<=0){
        this._dawaeWallHitCD=30; // 0.5s giữa 2 lần tính — tránh spam khi còn bị ép dính liên tục vào tường
        this._dawaeJustSlammed=tick;
      }
      this.x=_dwCx; this.y=_dwCy;
      this.vx=this._dawaeDragVx; this.vy=this._dawaeDragVy;
      return;
    }
    // Bat Cat: đang lướt dây tới tường
    if(this.type==='batcat' && this._grappleDash>0){
      this._grappleDash--;
      if(this._brBoomT>0 && --this._brBoomT===0) _batThrowBoom(this);   // 💣 ném boomerang nổ trên đường lướt
      const _t=this._grappleTarget;
      if(_t){
        const _dx=_t.x-this.x, _dy=_t.y-this.y, _d=Math.sqrt(_dx*_dx+_dy*_dy);
        const _sp=8; // lướt vừa phải, nhìn rõ
        if(_d>_sp){ this.x+=_dx/_d*_sp; this.y+=_dy/_d*_sp; }
        else { this.x=_t.x; this.y=_t.y; this._grappleDash=0; }
      }
      this.vx=0; this.vy=0;
      if(this._grappleDash%2===0) spawnParticles(this.x,this.y,'#7e57c2',2);
      if(this._grappleDash<=0){ this._grappleAnchor=null; this._grappleTarget=null; this._grappleCD=BAT_DASH_CD; }   // ⏱️ lướt xong mới bắt đầu đếm 5s
      return;
    }
    // Mechanic Cat: CHỈ di chuyển bình thường như mọi mèo khác — không còn đứng yên/lắp ráp/quay mặt gì cả.
    // Hòm đồ giờ tự lắp súng khi ĐỊCH đi vào vùng rada của nó, hoàn toàn độc lập với vị trí/hành động của Mechanic Cat.
    // Confuse effect: đi lung tung
    if(this._confuseTimer > 0){
      this._confuseTimer--;
      if(!this._confuseDir || Math.random()<0.05){ this._confuseDir=Math.random()*Math.PI*2; }
      this.vx += Math.cos(this._confuseDir)*0.8;
      this.vy += Math.sin(this._confuseDir)*0.8;
      const spd2=Math.sqrt(this.vx*this.vx+this.vy*this.vy);
      if(spd2>this.topSpeed){ this.vx=this.vx/spd2*this.topSpeed; this.vy=this.vy/spd2*this.topSpeed; }
      this.x+=this.vx; this.y+=this.vy; return;
    }
    // Slip effect: từ banana peel (stackable)
    if(this._slipTimer > 0){
      this._slipTimer--;
      const _stk = Math.max(1, this._slipStacks||1);
      const _accel = 1.2 + 0.4*(_stk-1);
      const slipSpd = this.topSpeed * (1.3 + 0.5*(_stk-1));
      this.vx += Math.cos(this._slipDir||0) * _accel;
      this.vy += Math.sin(this._slipDir||0) * _accel;
      const spd3=Math.sqrt(this.vx*this.vx+this.vy*this.vy);
      if(spd3>slipSpd){ this.vx=this.vx/spd3*slipSpd; this.vy=this.vy/spd3*slipSpd; }
      if(this._slipTimer===0){ this._slipStacks=0; this._slipDir=null; if(this._slipBanana){ this._slipBanana=false; _pdSprawl(this,90,Math.sign(this.vx||1)); playSample('pd_fall',0.9); } }
      this.x+=this.vx; this.y+=this.vy; return;
    }
    // ricardo: freeze only during normal dance (HP >= 35%), rage mode moves freely
    if(this.type==='ricardo'&&this.ricardoDanceTimer>0&&this.hp>=this.maxHp*0.35){
      this.vx*=0.8; this.vy*=0.8;
      this.x+=this.vx; this.y+=this.vy;
      return;
    }
    if(this.type==='dasher'){
      if(this.dashActive){
        const e=this.enemy;
        if(e){ const dx=e.x-this.x,dy=e.y-this.y,dist=Math.sqrt(dx*dx+dy*dy);
          if(dist<this.size+e.size+8){ this.dashActive=false; }
          else { this.vx=dx/dist*7.5; this.vy=dy/dist*7.5; }
        } else { this.dashActive=false; }
      }
      if(this.dashCD<=0&&!this.dashActive){ this.dashActive=true; this.dashCD=100; }
      if(!this.dashActive) this._friction();
      this.x+=this.vx; this.y+=this.vy; return;
    }
    if(this.type==='sniper'&&this.charging){ this.vx*=0.88; this.vy*=0.88; this.x+=this.vx; this.y+=this.vy; return; }
    // --- Chống kẹt nảy qua lại 1 đường: nảy tường trên/dưới (hoặc trái/phải — anh 30/11) >2 lần liên tiếp mà vẫn gần như thẳng đứng (ngang) -> lệch nhẹ ngẫu nhiên
    if((this._vertBounceCount||0)>2 || (this._horzBounceCount||0)>2){
      const moveAng=Math.atan2(this.vy,this.vx);
      const kick=(Math.random()<0.5?1:-1)*(Math.PI/9+Math.random()*Math.PI/9); // lệch nhẹ ±20~40°
      const spd2=Math.sqrt(this.vx*this.vx+this.vy*this.vy)||this.topSpeed*0.5;
      const na=moveAng+kick;
      this.vx=Math.cos(na)*spd2; this.vy=Math.sin(na)*spd2;
      this._vertBounceCount=0; this._horzBounceCount=0;
    }

    // --- (anh 30/11 BỎ HẲN: "nhiều trận bọn nó di chuyển qua lại chỉ gặp nhau 2 lần là bình thường") cơ chế chống kẹt melee cũ: nảy tường 3 lần không chạm địch → bẻ hướng 65% về phía địch. Giờ meme nảy tường tự nhiên.
    if(false && _MELEE_TYPES.has(this.type) && (this._meleeBounceStreak||0)>2){
      const _mbE=this.enemy;
      if(_mbE && !_mbE.dead){
        const moveAng=Math.atan2(this.vy,this.vx);
        const enemyAng=Math.atan2(_mbE.y-this.y, _mbE.x-this.x);
        let da=enemyAng-moveAng; while(da>Math.PI)da-=Math.PI*2; while(da<-Math.PI)da+=Math.PI*2;
        const na2=moveAng+da*0.65; // chỉ thiên hướng ~65% về phía địch, không lock thẳng cứng — vẫn còn cảm giác nảy tự nhiên
        const spd3=Math.sqrt(this.vx*this.vx+this.vy*this.vy)||this.topSpeed*0.5;
        this.vx=Math.cos(na2)*spd3; this.vy=Math.sin(na2)*spd3;
      }
      this._meleeBounceStreak=0;
    }

    this._friction();
    const spd=Math.sqrt(this.vx*this.vx+this.vy*this.vy);
    if(spd>0.05) this._lastAngle=Math.atan2(this.vy,this.vx);
    // OIIA: +200% speed khi đang xoay; slow debuff từ mystery box
    if(this._slowTimer>0) this._slowTimer--;
    if(this._iceSlowTimer>0) this._iceSlowTimer--;
    if(this._maxwellSlowTimer>0) this._maxwellSlowTimer--;
    if(this._droolSlowTimer>0) this._droolSlowTimer--;
    if(this._cvSlowTimer>0) this._cvSlowTimer--;
    if((this._ldSawSlowT||0)>0) this._ldSawSlowT--;   // 🪚 đang bị cưa
    if(this._pakistanSlowTimer>0) this._pakistanSlowTimer--;
    if(this._mwSteakSpeedTimer>0) this._mwSteakSpeedTimer--;
    if(this._rbHasteTimer>0) this._rbHasteTimer--;
    if(this._spiderHitCD>0) this._spiderHitCD--;
    if(this._dawaeHitCD>0) this._dawaeHitCD--;
    if(this._dawaeWallHitCD>0) this._dawaeWallHitCD--;
    if(this._vampDodgeCD>0) this._vampDodgeCD--;
    if(this._mlemTongueT>0) this._mlemTongueT--;
    if(this._tfCD>0) this._tfCD--;
    if(this._tfBiteT>0) this._tfBiteT--;
    if(this._tfMorphT>0) this._tfMorphT--;
    if(this._tfSpitPoseT>0) this._tfSpitPoseT--;
    // 👹 TROLL FACE: tụt dưới 30% máu → ĐỔI DẠNG ÁC MỘNG vĩnh viễn, chạy nhanh hơn 75% (xem _tfNightSpd trong
    // moveLogic) và đổi sang vòng lặp 4 khung hoạt cảnh di chuyển riêng (xem draw()).
    // 👹 (anh 10/12) thay dạng ác mộng cũ bằng TROLLGE (js/trollge.js): mốc 50% máu, biến hình 1.5s kiểu phim kinh dị, rồi bò bám mép sân
    // 🕷️ (anh 10/12: 3 DẠNG) thường → DẠNG NHỆN ở 60% máu (mặt troll chân nhện, to ×1.794, chạy ×3.3, cắn 75 — KHÔNG còn giảm sát thương) → TROLLGE ở 30% (js/trollge.js, dồn hết buff)
    if(this.type==='trollface' && !this.dead && !this._tfNightmare && this.hp>0 && this.hp<this.maxHp*0.6 && !this._tfVictim){
      this._tfNightmare=true; this._tfBaseSize=this.size;
      _tfShedShell(this);   // 🥚 avatar thường nứt 3 mảnh bong ra — PHẢI gọi TRƯỚC khi đổi size (mảnh cắt theo cỡ cũ)
      this.size*=1.794;     // 1.3 → +15% → +20% theo anh dặn 1/11 = 1.3×1.15×1.2
      this.flash=24; addShake(12,18); koZoom=Math.max(koZoom,0.7);
      spawnParticles(this.x,this.y,'#b0bec5',24,false,true);
      spawnParticles(this.x,this.y,'#37474f',18,false,true);
      playSample('tf_nightmare',0.9);
    }
    // 👹 dạng CUỐI: TROLLGE ở 30% (từ dạng nhện)
    if(this.type==='trollface' && !this.dead && this._tfNightmare && !this._tg && this.hp>0 && this.hp<this.maxHp*TG_HP) _tgStart(this);
    // 😏 TROLL FACE: đang NGẬM địch trong người — đếm ngược 1.5s, mỗi giây rút 50 máu nạn nhân + tự hồi 30 máu.
    // Đặt Ở ĐÂY (update(), chạy mỗi tick kể cả lúc bị choáng) chứ không phải doAbility(): nếu Troll Face dính
    // choáng giữa lúc đang ngậm thì doAbility() bị bỏ qua hoàn toàn → nạn nhân kẹt trong bụng vĩnh viễn.
    if(this.type==='trollface' && this._tfVictim){
      const _tv=this._tfVictim;
      if(_tv.dead || _tv._tfSwallowed!==this || this.dead){
        if(_tv._tfSwallowed===this) _tv._tfSwallowed=null;
        this._tfVictim=null; this._tfSwallowT=0;
        if(this._tfChewSfx){ _stopLoopAudio(this._tfChewSfx); this._tfChewSfx=null; }
      } else {
        this._tfSwallowT=(this._tfSwallowT||0)-1;
        // 🔥 nuốt đúng mấy con có kỹ năng DOT → chính nó bốc cháy trong bụng: cắm thẳng vào hệ thống cháy
        // chung (this.burn) nên được luôn cả VFX burn, còn dame mỗi nhịp lấy ĐÚNG của con đó qua _burnDmg.
        if(TF_DOT_TYPES.has(_tv.type)){
          this.burn=Math.max(this.burn||0,45);
          this._burnDmg=_tv._burnDmg||20;
          this._burnSrc=_tv;
        }
        // (pha ngậm KHÔNG gây máu cho nạn nhân và cũng KHÔNG hồi máu cho Troll Face — toàn bộ sát thương
        //  dồn hết vào cú đập tường lúc bị nhổ ra)
        // 😋 hết cú chồm là bắt đầu NHAI → phát tiếng nhai đúng 1 lần cho cả pha ngậm. Giữ lại thẻ audio để
        // cắt ngay lúc nhổ ra, không cho tiếng ngân sang pha sau.
        if((this._tfMorphT||0)<=0 && !this._tfChewSfx){
          this._tfChewSfx = AUDIO_SAMPLES['tf_chew']?.cloneNode() || null;
          if(this._tfChewSfx){ this._tfChewSfx.volume=0.75; _mixRoute(this._tfChewSfx); this._tfChewSfx.play().catch(()=>{}); }
        }
        if(this._tfSwallowT<=0) this._tfSpitOut(_tv);
      }
    }
    if(this._sgSlowTimer>0) this._sgSlowTimer--;
    const _depressSlow = (this._depressDebuffTimer||0)>0 ? 0.8 : 1.0;
    // ❄️ SLOW chung: chuẩn hoá MỌI nguồn (mystery box/ice/Maxwell/Drooling/Catvader/Pakistan Guy/Smart Guy) còn -25% tốc di chuyển
    const _iceSlow = (this._iceSlowTimer>0) ? 0.75 : 1.0;
    const _mwSlow = ((this._maxwellSlowTimer||0)>0) ? 0.75 : 1.0;
    const _drSlow = (((this._droolSlowTimer||0)>0) ? 0.75 : 1.0) * ((this._dlWadeTick!=null && tick-this._dlWadeTick<=1) ? 0.7 : 1.0);   // 🌊 lội hồ Drooling Cat: −30%
    const _cvSlow = ((this._cvSlowTimer||0)>0) ? 0.75 : 1.0;
    const _pgSlow = (this._pakistanSlowTimer>0) ? 0.75 : 1.0;
    const _sgSlow = ((this._sgSlowTimer||0)>0) ? 0.75 : 1.0;
    const _esgSlow = (this.type==='epicsaxguy' && this._esgPhase==='play' && !this._esgStunned) ? 0.8 : 1.0;   // 🎷 đang thổi sax thì chạy chậm lại
    // 🥩 Maxwell ăn steak: +20% tốc di chuyển trong 1 khoảng thời gian
    const _mwSteakBuff = ((this.type==='maxwell' && (this._mwSteakSpeedTimer||0)>0)) ? 1.2 : 1.0;
    // 🟨 Rubik Cat — mặt vàng: +40% tốc di chuyển 4s
    const _rbHasteBuff = ((this._rbHasteTimer||0)>0) ? 1.4 : 1.0;
    // 🥊 hộp trợ giúp +30% tốc di chuyển, mọi mode (phần tốc đánh xem chỗ cộng trừ cooldown ở update())
    const _ffa3SpdBuff = ((this._ffa3SpeedBuffTimer||0)>0) ? 1.3 : 1.0;
    // ☭ Stalin Cat trong domain của chính mình: +15% tốc di chuyển
    const _slDomSpd = ((this._slDomainT||0)>0) ? 1.15 : 1.0;
    // 🧛 Vampire Cat hoá Dơi Khổng Lồ: +40% tốc chạy so với dạng mèo, vĩnh viễn (không phải buff hết giờ như mấy cái trên)
    const _vampBatSpd = (this.type==='vampirecat' && this._vampBatForm) ? 1.4 : 1.0;
    // 👹 Troll Face dạng ác mộng: tốc di chuyển ×3.30 (2.20 cũ rồi tăng tiếp +50% theo yêu cầu: 2.20×1.5)
    const _tfNightSpd = (this.type==='trollface' && this._tfNightmare) ? 3.30 : 1.0;
    // 😏 đang ngậm địch trong mồm: nặng nề hẳn, đi chậm còn một nửa
    const _tfHoldSpd = (this.type==='trollface' && this._tfVictim) ? 0.5 : 1.0;
    // 😾 Berserk Cat: mỗi 3% máu đã mất = chậm đi 1%
    const _bkSpd = (this.type==='berserkcat') ? Math.max(0, 1-_bkStacks(this)/100) : 1.0;
    // 💦 vũng nước đen Drooling Cat: địch đứng trong vũng sa lầy còn 20% tốc, chính chủ đứng trong thì +80% tốc
    const _wcSpd = (this.type==='scootercat' ? SC_SPD*(this._scRage?SC_RAGE_SPD:1) : 1);   // 🛵 Scooter Cat +20% tốc (dưới 50% máu thêm ×1.5)
    const _slowMult0 = ((this._slowTimer>0) ? 0.75 : 1.0) * (((this._ldSawSlowT||0)>0) ? LD_SLOW : 1) * _depressSlow * _iceSlow * _mwSlow * _drSlow * _cvSlow * _pgSlow * _sgSlow * _esgSlow * _mwSteakBuff * _rbHasteBuff * _slDomSpd * _ffa3SpdBuff * _mlemSlowMul(this) * _soulSlowMul(this) * _saSlowMul(this) * _vampBatSpd * _tfNightSpd * _tfHoldSpd * _bkSpd * _wcSpd * _cmSlow(this);   // 🎖️ Commander đang hồi tưởng: còn 10% tốc
    const slowMult = _bmOn(this) ? Math.max(1,_slowMult0) : _slowMult0;   // 🥊 Boxing Cat sau cú ≥500: không bị làm chậm
    // 🎵 mấy con nhạc sĩ (Piano/Guitar/Violin/Bongo dùng chung _pianoAudio, Damdam Didi dùng _dddMusic): dính
    // slow thì bài hát cũng CHƠI CHẬM LẠI theo đúng tỉ lệ — chỉ chậm đi, không tăng tốc dù đang haste (min(1,...)).
    // Một số bài có tốc phát GỐC riêng nhanh/chậm hơn bình thường (vd piano_giorno +15%, xem PIANO_CFG.rate) —
    // nhân thêm vào TRƯỚC khi áp slow, không thì slow-sync đè phắt playbackRate về đúng 1.0 mỗi tick, mất tốc riêng.
    { const _slowFactor=Math.max(0.3, Math.min(1, slowMult));
      const _pianoBaseRate=(PIANO_CFG[this._pianoSong]||{}).rate||1;
      if(this._pianoAudio && this._pianoAudio!=='fail') this._pianoAudio.playbackRate=_pianoBaseRate*_slowFactor;
      if(this._dddMusic) this._dddMusic.playbackRate=_slowFactor; }
    // 🦟 Mosquito Violin: chưa nối được dây nào thì +20% tốc (lao đi tìm mục tiêu), nối được rồi thì -40%
    // (đứng lại tập trung kéo đàn)
    const _mvSpd = (this.type==='mosquitoviolin') ? ((this._mvLinks&&this._mvLinks.length) ? 0.6 : 1.2) : 1;
    const effectiveTop = _mvSpd * ((this.type==='uiacat' && this.oiiaSpinTimer>0)
      ? this.topSpeed * 4.0
      : this._screamPushed ? this.topSpeed * 8  // giữ nguyên vận tốc scream push, không cap
      : this.topSpeed) * slowMult * _soloMoveMul() * (this.type==='poordog'?PD_SPD:1) * ((this.type==='mechaniccat'&&this._gd&&this._gd.on)?0.6:1) * _swSlowMul(this);   // 🕸️ dính tơ Spider Cat: −15%   // 🥣 Poor Dog lê bước rất chậm
    // 🔦 Supreme Cat: có spotlight → đi thẳng tới đó; đứng vào rồi thì đứng YÊN giữa vòng sáng (ngoại lực vẫn đẩy được, tắt dần)
    if(this.type==='supremearbiter' && this._saSpot){ const sp=this._saSpot, dx=sp.x-this.x, dy=sp.y-this.y, d=Math.hypot(dx,dy)||1;
      if(this._saOnSpot){ this.vx*=0.6; this.vy*=0.6; this.x+=this.vx+dx*0.12; this.y+=this.vy+dy*0.12; return; }
      const v=Math.min(d,effectiveTop*0.55); this.vx=dx/d*v; this.vy=dy/d*v; this.x+=this.vx; this.y+=this.vy; return; }
    // 🍞 Bread Cat đi lang thang NGẪU NHIÊN như meme thường (anh dặn 3/11 — trước đi thẳng tới lát bánh trông như bị hút), đi ngang qua lát bánh thì nhặt
    if(spd<effectiveTop*0.55){
      const angle = (this._lastAngle !== undefined) ? this._lastAngle : Math.random()*Math.PI*2;
      this.vx=Math.cos(angle)*effectiveTop*0.5; this.vy=Math.sin(angle)*effectiveTop*0.5;
    }
    if(spd>effectiveTop){ this.vx=this.vx/spd*effectiveTop; this.vy=this.vy/spd*effectiveTop; }
    const _hm=_hitMul(this);   // 💥 văng / khựng vì trúng đòn
    this.x+=this.vx*_hm; this.y+=this.vy*_hm;
  }
  _friction(){ this.vx*=0.992; this.vy*=0.992; }

  // 💬 BONG BÓNG THOẠI dùng CHUNG cho mọi nhân vật (đặt this._cgSay={text,life,maxLife,red}).
  // ⚠️ PHẢI tự vẽ kiểu này, KHÔNG đẩy qua floatTexts: loop() có bộ lọc toàn cục xoá sạch mọi floatText
  // không phải số dame (xem chỗ `if(!floatTexts[i].isDmg) floatTexts.splice`), nên chữ đẩy qua đó bị xoá
  // trước khi kịp hiện lên màn hình — đúng lỗi "Fine Dog nói THIS IS FINE mà không thấy chữ đâu".
  _drawSayBubble(s){
    if(!this._cgSay) return;
    const _sy=this._cgSay;
    const _sp = _sy.perm ? 1 : _sy.life/_sy.maxLife; // 🌬️ bong bóng vĩnh viễn (The Unknown Guy bị lốc xoáy hút) không mờ dần
    const _sAlpha=Math.min(1,_sp*4);                 // chỉ mờ dần ở cuối vòng đời, hiện lên thì tức thì
    const _sRise=(1-_sp)*10;                         // nổi dần lên trên
    ctx.save();
    ctx.globalAlpha=_sAlpha;
    ctx.font='bold 9px "Press Start 2P",monospace';
    ctx.textAlign='center'; ctx.textBaseline='middle';
    const _sw=ctx.measureText(_sy.text).width;
    const _sbx=this.x, _sby=this.y-s*1.05-64-_sRise;
    const _pw=_sw+16, _ph=20;
    ctx.fillStyle=_sy.red?'rgba(60,6,14,0.9)':'rgba(18,24,32,0.85)';
    ctx.strokeStyle=_sy.red?'#ff1744':'rgba(200,214,224,0.75)';
    ctx.lineWidth=2;
    ctx.beginPath(); ctx.roundRect(_sbx-_pw/2,_sby-_ph/2,_pw,_ph,7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); // đuôi bong bóng chỉ xuống đầu nhân vật
    ctx.moveTo(_sbx-5,_sby+_ph/2-1); ctx.lineTo(_sbx,_sby+_ph/2+6); ctx.lineTo(_sbx+5,_sby+_ph/2-1);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle=_sy.red?'#ff5252':'#e3ecf2';
    ctx.fillText(_sy.text,_sbx,_sby);
    ctx.restore();
  }

  // 💫 CHOÁNG NGẮT CHIÊU ĐANG VẬN: dính choáng (kể cả bị Rick Roll) là mọi chiêu đang tích lực/vận dở bị HUỶ HẲN,
  // không phải chỉ tạm dừng rồi vận tiếp. Trước đây mỗi chiêu một kiểu: Huh Cat tích lực nằm trong doAbility() nên
  // bị choáng thì ĐÓNG BĂNG rồi bắn tiếp sau; còn German Cat phát biểu / The Void nạp hố đen / Beluga gõ tin lại
  // nằm ở khối chạy-luôn của update() nên choáng KHÔNG cản được gì, vẫn vận xong như thường.
  // ⚠️ Đòn đã TUNG RA rồi (đạn đang bay) thì không đụng tới — choáng chỉ cắt phần còn đang vận.
  // 💫 "đang bị khống chế cứng" — dùng cho MỌI chỗ quyết định có được BẮT ĐẦU chiêu mới hay không.
  // Ngưỡng stun>2 chứ không phải >0: German Cat/The Void/Banana Cat TỰ đặt stun=2 mỗi tick để tự khoá chân
  // lúc đang vận chiêu, tính chúng là "bị choáng" thì chúng tự cấm chính mình. Cộng thêm cờ Rick Roll để
  // bịt nốt 2 tick cuối của vũ điệu (đo thực tế: Beluga bắt đầu gõ tin mới đúng lúc còn 2 tick nhảy).
  _isHardCC(){ return this.stun>2 || (this._rrDanceT||0)>0; }

  // 😿 DEPRESSED CAT — nhịp kêu than: 3s kêu (địch chậm 50% + 1 stack), nghỉ 1.5s. Đủ 5 stack → Shinra Tensei.
  //    Gọi từ update(), VÀ từ loop() lúc Friend tắt đèn đóng băng cả trận (_frSeqTick) → chiêu không bị kéo dài ra vì những lần đứng hình đó.
  _dpLamentTick(){
    for(const e5 of [...fighters.filter(o=>o.team!==this.team && !o.dead), ..._summonFoes(this.team)]) e5._depressDebuffTimer=Math.max(e5._depressDebuffTimer||0,6);   // 🌧️ cả sân, cả trận: mọi kẻ địch chậm 20%
    if(this._psPending && !frSeq && !psCine && !cbCine){ this._psPending=false; _dpFinGo(this); return; }
      this.sadLamentCD = Math.max(0, this.sadLamentCD - 1);
      if(this.sadLamentTimer > 0){
        this.sadLamentTimer--;
        this.vx *= 0.7; this.vy *= 0.7; // đứng yên khi kêu than
        // apply debuff 30% lên địch mỗi frame (timer 90f = 1.5s, refresh mỗi frame)
        if(this.sadLamentTimer === 0){
          if(!this._dpThunder1){ this._dpThunder1=true; playSample('thunder_big',0.7); dpWx.nextBolt=performance.now()+6600; }   // ⛈️ kêu xong lần đầu: tiếng sấm báo mây kéo tới
          this.sadLamentCD = 90; // 1.5s CD (giảm thêm 0.5s) — đếm từ lúc kêu than XONG
          // +1 emotional damage stack lên địch
          let _full=false;
          for(const _eStack of fighters){ if(_eStack.team===this.team || _eStack.dead) continue;   // +1 stack cho MỌI kẻ địch
            _eStack._emotionalStacks = (_eStack._emotionalStacks||0) + 1; if(_eStack._emotionalStacks>=5) _full=true; }
          if(_full){ for(const _o of fighters) if(_o.team!==this.team) _o._emotionalStacks=0;
            {
              this._dpFin=_dpPickFin(this); if(frSeq) this._psPending=true; else _dpFinGo(this);   // 🌀 kết liễu "Shinra Tensei" (đang trong bóng đêm Friend thì chờ đêm tan mới tung)
            }
          }
        }
      } else if(this.sadLamentCD <= 0 && !this._isHardCC()){   // ⚠️ đang bị khống chế cứng thì không bắt đầu màn kêu than mới
        this.sadLamentTimer = 180; // kêu than 3s
        this._shakeTimer = 28; // rung khi bắt đầu kêu
        playSample('sad_cat_cry', 0.9, 3000); this._dpCryT0=performance.now();   // 😿 GIF kêu than chạy cùng lúc với tiếng
      }
  }
  _breakChannels(){
    if(this.huhCharging){ this.huhCharging=false; this.huhChargeTimer=0; this.skill1AvatarTimer=0; }
    if(this.charging){ this.charging=false; this.chargeTimer=0; }
    if((this.germanSpeechTimer||0)>0){
      this.germanSpeechTimer=0;
      this.germanSpeechCD=Math.max(this.germanSpeechCD||0,120); // nghỉ 2s rồi mới phát biểu lại, không nói lại ngay
    }
    if((this.voidCharging||0)>0){
      this.voidCharging=0;
      this.voidBlackHoleCD=Math.max(this.voidBlackHoleCD||0,120); // nạp dở bị cắt → chờ rồi nạp lại từ đầu
    }
    if((this.belugaChatTimer||0)>0){
      this.belugaChatTimer=0; this._belugaPending=null;
      this.belugaChatCD=Math.max(this.belugaChatCD||0,60);
      if(this._belugaTypeSfx){ try{ this._belugaTypeSfx.pause(); this._belugaTypeSfx.currentTime=0; }catch(e){} this._belugaTypeSfx=null; }
    }
  }

  // 🦭 SKILL 1 — VA ĐẬP CẬN CHIẾN: chạm vào địch là 50 sát thương, lúc nào cũng vậy, kể cả khi đang đi bình
  // thường. Riêng phần HẤT VĂNG (kèm rơi cá) chỉ có khi nó ĐANG BAY VÀ ĐÃ DỘI TƯỜNG — húc thẳng chưa qua
  // tường thì chỉ đau chứ không đẩy lùi.
  _ykContact(){
    this._ykHitCD=Math.max(0,this._ykHitCD-1);
    if(this._ykHitCD>0) return;
    for(const _f of [...fighters, ..._summonFoes(this.team)]){   // va đập trúng cả quân triệu hồi
      if(_f===this || _f.dead || _f.team===this.team) continue;
      const _dx=_f.x-this.x, _dy=_f.y-this.y, _d=Math.hypot(_dx,_dy);
      if(_d >= this.size+(_f.size||20)+MELEE_REACH) continue;
      this._ykHitCD=24;
      _f.takeDamage(_ykImpactDmg(this), this);   // dame GỐC 50, bay càng nhanh húc càng đau
      // 🎯 giao cục dame phản đang mang theo — chỉ khi ĐANG BAY, tức đúng cú nảy sinh ra nó
      if(this._ykBounce>0 && (this._ykPending||0)>0){
        _ykReflecting=true;
        try{ _f.takeDamage(this._ykPending, this); } finally { _ykReflecting=false; }
        _hitParticles(_f.x,_f.y,'#ff5252',12,false,true);
        this._ykPending=0;
      }
      const _ux=_dx/(_d||1), _uy=_dy/(_d||1);
      _hitParticles(_f.x,_f.y,'#90caf9',10,false,true);
      playSample('yuki_hit',0.67);      // giam 30% so voi 0.95
      addShake(6,9);
      if(this._ykBounce>0 && this._ykWallHit){
        _f.vx+=_ux*20; _f.vy+=_uy*20;                       // hất văng — chỉ đẩy, KHÔNG kèm dame đập tường
        _f.x=Math.max(_f.size,Math.min(W-_f.size,_f.x+_ux*10));
        _f.y=Math.max(_f.size,Math.min(H-_f.size,_f.y+_uy*10));
        _ykDropFish(_f.x, _f.y, Math.atan2(_uy,_ux), _f);    // 🐟 cá bắn ra TỪ CON ĐỊCH, đúng hướng nó bị hất
        const _sp=Math.hypot(this._ykVx,this._ykVy);
        this._ykVx=-_ux*_sp; this._ykVy=-_uy*_sp;            // Yuki nảy ngược lại
      }
      break;
    }
  }
  // 🦭 vừa dội tường trong lúc đang bay: từ giờ cú húc mới có lực hất văng
  _ykWall(){
    // 🫠 đập tường thì cũng rung như thạch một nhịp ngắn — nhẹ hơn lúc ăn đòn, biên độ theo TỐC ĐỘ đang bay
    // (đâm tường lúc còn nhanh thì bẹp mạnh, lúc sắp hết đà thì chỉ rung nhẹ).
    { const _sp=Math.hypot(this._ykVx||0, this._ykVy||0);
      this._ykJelly=Math.max(this._ykJelly||0, 18);
      this._ykJellyMag=Math.max(this._ykJellyMag||0, Math.min(0.30, 0.08+_sp*0.014)); }
    if(this._ykWallHit){   // các lần dội sau (bay lâu hơn từ 12/12): tiếng nảy nhỏ, cách nhau ≥0.4s cho khỏi dày
      if(!(this._ykWallSndCD>0)){ this._ykWallSndCD=24; playSample('yuki_bounce',0.3,0.35); }
      return;
    }
    this._ykWallHit=true; this._ykWallSndCD=24;
    addShake(5,8);
    _hitParticles(this.x,this.y,'#90caf9',8,false,true);
    playSample('yuki_bounce',0.6);   // giam 30% so voi 0.85
  }
  bounceWalls(){
    if(this._mk) return;
    if(this.type==='angrycat' && (_acClinging(this) || _acTryGrab(this))){ const hw=_acHalfW(this); this.x=Math.max(hw,Math.min(W-hw,this.x)); this.y=Math.max(this.size,Math.min(H-this.size,this.y)); return; }   // 😾 bám tường: tay vươn chạm đúng mép sân
    if(this.type==='loooongcat'){ const t=_lcTh(this); this.x=Math.max(t,Math.min(W-t,this.x)); this.y=Math.max(t,Math.min(H-t,this.y)); return; }   // 🐱 thân bò sát tường: chỉ chặn theo bề dày thân
    // 🗿 Gigachad khổng lồ (anh dặn 30/10): KHÔNG bó thân trong sân — tường trái/phải/trên chỉ chặn theo cỡ lúc vừa hoá khổng lồ (sW),
    //    thân to hơn thì tràn ra ngoài sân (máy quay lùi ra, xem _camUpdate); tường DƯỚI vẫn chặn đủ size → chân luôn đứng trên sân
    const s=this.size, sW=this.type==='gigachad' ? Math.min(s,(this._gcBaseSize||s)*GIGACHAD_BIG_MUL) : s, sB=(this.type==='gigachad' && this._gcVis) ? Math.max(s,this._gcVis.y-this.y+this._gcVis.h/2) : s, D=0.85, _bx0=this.x, _by0=this.y;
    const isVertical=Math.abs(this.vx)<Math.abs(this.vy)*0.6, isHorizontal=Math.abs(this.vy)<Math.abs(this.vx)*0.6;   // (anh 30/11) gỡ kẹt nảy qua lại 1 đường: cả dọc lẫn NGANG
    const wasSlipping=this._slipTimer>0;
    const impactSpd=Math.sqrt(this.vx*this.vx+this.vy*this.vy);
    const _wc=(wx,wy,ang)=>{
      airCracks.push({x:wx,y:wy,angle:ang,life:28,maxLife:28,size:35+impactSpd*4.5,seed:Array.from({length:32},()=>Math.random())});
      addShake(4,6);
    };
    const _endSlip=()=>{ this._slipTimer=0; this._slipDir=null; this._slipStacks=0; };
    const _slipHitVfx=(wx,wy,ang)=>{ const _vimg=getLibVfxImg('Effect_SmallHit_1_516x46'); if(_vimg) playVFX(_vimg, wx, wy, ang, s*4.4); };
    // 🕷️ Spider Cat: mỗi lần chạm tường bật lại RẤT xa (khuếch đại lực nảy) + tăng vĩnh viễn 0.4 tốc di chuyển (không giới hạn) + hồi 10 HP
    // 🕷️ Spider Cat: mỗi lần chạm tường bật lại RẤT xa + tăng vĩnh viễn 0.4 tốc di chuyển + hồi 10 HP.
    // ⚠️ Phần HIỆU ỨNG (rung/hạt/tiếng) bị CHẶN TẦN SUẤT, còn phần VẬT LÝ thì giữ nguyên 100%.
    // Lý do: tốc độ không có trần nên sau ~40s vận tốc vượt xa bề rộng sàn → nhân vật nảy ĐÚNG MỖI FRAME
    // (đo được 600 lần chạm tường/10s = 60 lần/giây). Mỗi lần nảy đẻ 8 hạt + 1 tiếng động, dẫn tới ~39.000 hạt
    // còn sống sau 60s — đó mới là thứ làm tụt fps, không phải bản thân tốc độ.
    const _spiderWall=()=>{ if(this.type==='spidercat'){
      this.vx*=2.6; this.vy*=2.6; this.topSpeed=(this.topSpeed||1)+0.4; _swWall(this);   // 🕸️ giăng tơ
      const _spNow=performance.now();
      if(!this._spWallFxT || _spNow-this._spWallFxT>90){ // tối đa ~11 lần/giây, thay vì 60
        this._spWallFxT=_spNow;
        const _spk=_spK(this); addShake(5*(1-_spk)+1,8*(1-_spk)+3);   // nhanh thì gần như không rung màn hình
        if(_spk>0.3) spawnParticles(this.x,this.y,'#ece6ff',5,false,true); else spawnParticles(this.x,this.y,'#4a148c',8,false,true);
        playSample('spidercat_hit',0.28);
      }
    } };
    if(this.x-sW<0){ this.x=sW; this.vx=Math.abs(this.vx)*D; this.vy*=D; this._vertBounceCount=0; this._horzBounceCount=isHorizontal?(this._horzBounceCount||0)+1:0; this._meleeBounceStreak=(this._meleeBounceStreak||0)+1; if(this.type==='flyingcat') this.topSpeed*=1.05; _spiderWall(); _spkWallHit(this,3);
      if(this._screamPushed&&impactSpd>5){ const sd=Math.round(impactSpd*3.5); _dmgTu(this._screamBy); this.takeDamage(sd,null,false,true); _wc(sW,this.y,0); _slipHitVfx(0,this.y,0); (sd<=50?playSample('hit_light',0.15):sd<=150?playSample('hit_mid',0.3):playSample('hit_heavy',0.35)); this._screamPushed=false; }
    }
    if(this.x+sW>W){ this.x=W-sW; this.vx=-Math.abs(this.vx)*D; this.vy*=D; this._vertBounceCount=0; this._horzBounceCount=isHorizontal?(this._horzBounceCount||0)+1:0; this._meleeBounceStreak=(this._meleeBounceStreak||0)+1; if(this.type==='flyingcat') this.topSpeed*=1.05; _spiderWall(); _spkWallHit(this,1);
      if(this._screamPushed&&impactSpd>5){ const sd=Math.round(impactSpd*3.5); _dmgTu(this._screamBy); this.takeDamage(sd,null,false,true); _wc(W-sW,this.y,Math.PI); _slipHitVfx(W,this.y,Math.PI); (sd<=50?playSample('hit_light',0.15):sd<=150?playSample('hit_mid',0.3):playSample('hit_heavy',0.35)); this._screamPushed=false; }
    }
    if(this.y-sW<0){ this.y=sW; this.vy=Math.abs(this.vy)*D; this.vx*=D; this._vertBounceCount=isVertical?(this._vertBounceCount||0)+1:0; this._horzBounceCount=0; this._meleeBounceStreak=(this._meleeBounceStreak||0)+1; if(this.type==='flyingcat') this.topSpeed*=1.05; _spiderWall(); _spkWallHit(this,0);
      if(this._screamPushed&&impactSpd>5){ const sd=Math.round(impactSpd*3.5); _dmgTu(this._screamBy); this.takeDamage(sd,null,false,true); _wc(this.x,sW,Math.PI/2); _slipHitVfx(this.x,0,Math.PI/2); (sd<=50?playSample('hit_light',0.15):sd<=150?playSample('hit_mid',0.3):playSample('hit_heavy',0.35)); this._screamPushed=false; }
    }
    if(this.y+sB>H){ this.y=H-sB; this.vy=-Math.abs(this.vy)*D; this.vx*=D; this._vertBounceCount=isVertical?(this._vertBounceCount||0)+1:0; this._horzBounceCount=0; this._meleeBounceStreak=(this._meleeBounceStreak||0)+1; if(this.type==='flyingcat') this.topSpeed*=1.05; _spiderWall(); _spkWallHit(this,2);
      if(this._screamPushed&&impactSpd>5){ const sd=Math.round(impactSpd*3.5); _dmgTu(this._screamBy); this.takeDamage(sd,null,false,true); _wc(this.x,H-s,-Math.PI/2); _slipHitVfx(this.x,H,-Math.PI/2); (sd<=50?playSample('hit_light',0.15):sd<=150?playSample('hit_mid',0.3):playSample('hit_heavy',0.35)); this._screamPushed=false; }
    }
    if(wasSlipping && this._slipBanana && (this.x!==_bx0 || this.y!==_by0)){ this._slipBanana=false; this._slipTimer=0; this._slipDir=null; this._slipStacks=0; _pdSprawl(this,90,Math.sign(this.vx||1)); playSample('pd_fall',0.9); addShake(5,8); }   // 🍌 trượt đập tường → ngã ngửa sõng soài 1.5s như vỏ chuối Poor Dog
    // 🧱 (anh 04/12, học @CatMemeArena) meme đập tường → tiếng "bộp" gọn (không đổi cao độ = không rút số ngẫu nhiên → seed trận giữ nguyên)
    if((this.x!==_bx0 || this.y!==_by0) && impactSpd>1.2 && tick-(this._wallSndT??-99)>=WALL_SND_GAP && !this.dead && this.type!=='loooongcat'){ this._wallSndT=tick; playSample('wall_bump', Math.min(WALL_SND_VOL*1.6, WALL_SND_VOL*(0.6+impactSpd/8))); }
    if(this.x!==_bx0 || this.y!==_by0) _s3Va(this,_bx0-this.x,_by0-this.y,impactSpd);   // 📦 sân hộp: văng mạnh vào tường nào thì nứt tường đó (chỉ là hình)
    _mwHoleBlock(this);   // 🕳️ rãnh Hollow Purple = vật cản
    if(this.type==='catexe' && (this.x!==_bx0 || this.y!==_by0)) _cxWall(this);   // 💻 đập tường: +RAM (ngáo thì bẻ lái về phía địch)
    // 🛵 SCOOTER CAT va tường → bẻ lái quay đầu về phía SÂN RỘNG (giữa tâm sân và góc xa xe nhất), không cắm đầu vào góc cũ như meme khác
    if(this.type==='scootercat' && !this._scDrift && (this.x!==_bx0 || this.y!==_by0)){
      let fx=0, fy=0, fd=-1; for(const [cx,cy] of [[0,0],[W,0],[0,H],[W,H]]){ const d=(cx-this.x)**2+(cy-this.y)**2; if(d>fd){ fd=d; fx=cx; fy=cy; } }
      const tx=W/2+(fx-W/2)*0.5, ty=H/2+(fy-H/2)*0.5, a=Math.atan2(ty-this.y, tx-this.x)+(Math.random()-0.5)*0.35;
      const sp=Math.max(Math.hypot(this.vx,this.vy), (this.topSpeed||3)*0.6);
      this.vx=Math.cos(a)*sp; this.vy=Math.sin(a)*sp; this._lastAngle=a;
    }
  }

  // ⚔️ CATVADER: kiếm đang bay ra/bay về (state 'out'/'back') là vật đã tách khỏi người, bay ĐỘC LẬP —
  // choáng/slip/confuse... là chuyện riêng của Catvader (không tự tung đòn mới được), kiếm vẫn phải bay tiếp/quay về bình thường
  _cvSaberFlightTick(){
    if(this._cvSaberState==='idle' && this._cvSabOx!=null){ this._cvSaberX=this.x+this._cvSabOx; this._cvSaberY=this.y+this._cvSabOy; }   // kiếm trên tay luôn bám thân (cả lúc choáng, bị đẩy, thắng trận)
    if(this.type!=='catvader' || this.dead || !this._cvDrawn || this._cvIgniteT>0) return;
    if(this._cvSaberState==='out'){
      const _tg=this._cvSaberTarget;
      if(!_tg || _tg.dead || _tg.hp<=0){ this._cvSaberState='back'; return; }
      const _sdx=_tg.x-this._cvSaberX, _sdy=_tg.y-this._cvSaberY, _sd=Math.sqrt(_sdx*_sdx+_sdy*_sdy)||1;
      this._cvSaberAngle=Math.atan2(_sdy,_sdx);
      if(_sd<28){
        _tg.takeDamage(60,this,false,false);
        if(Math.random()<0.4){ _tg.burn=Math.max(_tg.burn,240); _tg._burnDmg=10; _tg._burnSrc=this; } // 40% gây cháy 20 dmg/s trong 4s — refresh, KHÔNG cộng dồn
        spawnParticles(_tg.x,_tg.y,'#ff1744',10,false,true);
        _cvClash(_tg.x-_sdx/_sd*(_tg.size||20)*0.5, _tg.y-_sdy/_sd*(_tg.size||20)*0.5, Math.atan2(-_sdy,-_sdx), this.size);
        playSample('lightsaber_clash_06',0.84); // +20% volume
        addShake(4,6);
        this._cvSaberState='back';
      } else {
        const _spd=16; this._cvSaberX+=_sdx/_sd*_spd; this._cvSaberY+=_sdy/_sd*_spd;
      }
    } else if(this._cvSaberState==='back'){
      const _e=this.enemy;
      let _idleX=this.x, _idleY=this.y;
      if(_e){
        const _dx=_e.x-this.x, _dy=_e.y-this.y, _fd=Math.sqrt(_dx*_dx+_dy*_dy)||1;
        _idleX=this.x+(_dx/_fd)*this.size*0.95; _idleY=this.y+(_dy/_fd)*this.size*0.4-this.size*0.15;
      }
      const _sdx=_idleX-this._cvSaberX, _sdy=_idleY-this._cvSaberY, _sd=Math.sqrt(_sdx*_sdx+_sdy*_sdy)||1;
      this._cvSaberAngle=Math.atan2(_sdy,_sdx);
      if(_sd<12){ this._cvSaberState='idle'; this._cvRangedCD=240; } // 4s CD RIÊNG cho phi kiếm — không đụng gì tới melee
      else { const _spd=16; this._cvSaberX+=_sdx/_sd*_spd; this._cvSaberY+=_sdy/_sd*_spd; }
    }
  }

  doAbility(){
    if(this._introLock>0){ this._introLock--; return; } // chờ đủ 1 CD sau khi vào trận
    if(this.type==='jotarocat') return;   // ⭐ Stand đánh bằng _jtTick
    if(this.type==='mitten') return;   // ♟️ không đánh thường — quân cờ đánh (_mtWorldTick)
    if(this.type==='crazydavecat') return;   // 🍳 cây đánh hộ (_cdvPlantTick), Dave chỉ gõ nồi khi chạm
    if(this.type==='unchillguy') return;   // 🐺 đánh bằng _ucTick
    if(this.type==='lasercat') return;   // 🔴 chỉ bắn laser bằng _lzTick
    if(this.type==='husscat') return;   // 🏋️ đánh bằng _hssTick
    if(this.type==='willemdafoe') return;   // 😱 đánh bằng _wdTick
    if(this.type==='sungjinchad') return;   // 🕶️ không tự đánh: bóng đánh thay
    if(this.type==='floppa') return;   // 🐈 đòn chạm / Fury đánh bằng _fpTick
    if(this.type==='chiyochichi') return;   // 🟡 đánh bằng _cyTick
    if(this.type==='robbierotten') return;   // 🎺 đánh bằng _robTick (theo lời bài)
    if(this.type==='catexe') return;   // 💻 Cat.exe không đánh thường — mọi dame đến từ cú húc (_cxBump)
    if(this.type==='summonercat') return;   // 📖 không đánh thường (quân triệu hồi đánh)
    if(this.type==='meowl') return;   // 🦉 không đánh thường (xem _mwlTick)
    if(this.type==='shieldcat') return;   // 🛡️ đánh bằng _shcTick
    if(this.type==='normallarry') return;   // 📺 đánh bằng _nlTick (VOL+)
    if(this.type==='steve') return;   // ⛏️ đánh bằng _stvTick
    if(this.type==='gigachadcat') return;   // 😼 Gigachad Cat không đánh thường (xem _gkTick)
    if(this.type==='crazedbattlecat') return;   // ⏱️ chỉ cắn khi chạm + quân từ cổng
    if(this.type==='battlecat') return;   // 🐱 Battle Cat không đánh thường — chỉ cắn khi chạm (_btcTick)
    // 🐶 SUS DOG: không có đòn đánh thường. Đêm thì ngủ (không làm gì); ngày mà đang cầm súng xạ thủ ném cho
    // thì bắn liền 3 viên về phía địch gần nhất, mỗi viên 50, hết 3 viên là mất súng.
    if(this.type==='susdog'){
      if((this._sdGun||0)>0 && --this._sdGunCD<=0){
        const _e=_findClosestEnemy(this.team,this.x,this.y);
        if(_e){
          const _a=Math.atan2(_e.y-this.y,_e.x-this.x);
          projectiles.push({x:this.x+Math.cos(_a)*this.size*1.3, y:this.y+Math.sin(_a)*this.size*1.3,
            vx:Math.cos(_a)*12, vy:Math.sin(_a)*12, team:this.team, owner:this, dmg:50, size:4, color:'#fff59d',
            life:70, sniper:false, isMcBullet:true});
          this._sdGun--; this._sdGunCD=18;
          _sdFxPush({k:'muzzle', x:this.x+Math.cos(_a)*this.size*1.55, y:this.y+Math.sin(_a)*this.size*1.55, a:_a, s:this.size, T:8});   // 💥 lửa đầu nòng
        } else this._sdGunCD=1;
      }
    }
    // 😋 MLEM CAT: nạn nhân bị liếm càng nhiều thì mọi thứ nhân vật đó TỰ LÀM mỗi tick — hồi chiêu, tích lực,
    // triệu hồi, đổi khung hoạt ảnh... — đều nằm bên trong doAbility() này. Cách tổng quát nhất để làm chậm
    // ĐỒNG LOẠT "mọi loại speed từ di chuyển tới CD, cast chiêu" mà không phải sửa riêng hàng chục bộ đếm của
    // từng nhân vật là THẮT VAN tần suất gọi cả hàm này lại — bỏ qua hẳn một số tick tỉ lệ với mức bị liếm.
    // Di chuyển KHÔNG bị đụng ở đây (nó có multiplier riêng trong slowMult của moveLogic()).
    if((this._mlemStacks||0)>0){
      this._mlemAccum=(this._mlemAccum||0)+_mlemSlowMul(this);
      if(this._mlemAccum<1) return;
      this._mlemAccum-=1;
    }
    // 🎁 RICK ROLL: không tấn công trực tiếp — cứ 4s thả 1 hộp quà ngẫu nhiên trên sàn (tối đa 3 hộp cùng lúc).
    // Đặt ở doAbility() (bị bỏ qua hoàn toàn lúc this.stun>0) nên tự động NGƯNG thả hộp mới trong lúc chính Rick
    // đang bị khoá nhảy theo nhạc — hộp CŨ đã thả vẫn nhặt được bình thường (xử lý riêng ở _rickrollTick(), chạy
    // trong loop() không phụ thuộc doAbility của Rick, xem giải thích ở đó).
    if(this.type==='commandercat'){ _cmRifle(this); return; }   // 🎖️ tỉnh táo thì bắn súng trường; đang hồi tưởng thì đứng hình (oanh kích tự chạy trong _cmTick)
    if(this.type==='sans') return;   // 💀 không có đòn đánh thường — chỉ có Gaster Blaster sau mỗi lần 24 khung hình
    if(this.type==='rickroll') return;   // 🎁 việc thả hộp đã chuyển hẳn sang _rickrollTick() (chạy cả lúc Rick đang bị khoá nhảy)
    // 🎹 PIANO CAT / 🎸 ELECTRIC GUITAR CAT: chơi nhạc + bắn theo NHỊP & CAO ĐỘ THẬT của bài — chạy TRƯỚC kiểm tra
    // địch → vẫn diễn kể cả khi không có mục tiêu. Cùng 1 engine FFT, chỉ khác thứ bắn ra: piano bắn NỐT NHẠC gây
    // dame thuần, guitar bắn SÓNG ÂM dame nhẹ nhưng ĐẨY LÙI (xem _shootSonicWave).
    if((this.type==='pianocat' || this.type==='electricguitarcat' || this.type==='mosquitoviolin' || this.type==='bongocat' || this.type==='violinbee') && !this.dead){
      // 🦟 Mosquito chỉ kéo đàn KHI ĐÃ nối được dây; chưa nối thì không tự khởi động nhạc ở đây
      // (phần khởi động của nó nằm trong khối Mosquito ở trên, kèm cờ chờ 1s giữa 2 bài).
      // 🥁 Bongo Cat phải KHỞI ĐỘNG xong 5 nhịp tay không (khối riêng bên dưới) mới được tự bật nhạc thật.
      // ⚠️ KHÔNG được return ở đây: khối Mosquito (nối dây / khởi động nhạc) nằm SAU khối này trong doAbility(),
      // return là nó không bao giờ chạy → không bao giờ nối được dây → kẹt cứng.
      if(this.type==='violinbee' && !this._pianoAudio && (this._vbWait=(this._vbWait||0)+1)<=41){}   // 🐝 chờ thêm ~0.7s (đo trong render-match: 30 tick → bắt đầu 0.82s) → khởi động bắt đầu đúng giây thứ 1 của trận (anh dặn 10/11)
      else if(!this._pianoAudio && this.type!=='mosquitoviolin') _startPiano(this);   // 🥁 (anh 05/12) Bongo Cat BỎ khởi động: vào trận là bốc nhạc trống luôn
      // 🥁 Bongo Cat: lật vòng 3 khung gõ trống ĐÚNG THEO NHỊP thật (chỉ đổi khung khi bắt được onset ở dưới,
      // không chạy tự do theo đồng hồ) — y hệt cách Electric Guitar Cat lật khung gảy đàn.
      if(this.type==='bongocat'){
        const _bgI=this.slotIdx;
        const _bgPool=[skill1AvatarImgs[_bgI], skill2AvatarImgs[_bgI], skill3AvatarImgs[_bgI]].filter(Boolean);
        this._bgPose = _bgPool.length ? _bgPool[(this._bgIdx||0)%_bgPool.length] : null;
      }
      // 🎹 Piano Cat: LẬT VÒNG 3 ảnh đánh đàn (ô Khung 1/2/3) ĐÚNG THEO NHỊP thật — y hệt Bongo Cat/Electric
      // Guitar Cat, chỉ đổi khung khi bắt được onset thật (xem chỗ tăng _pnIdx ngay dưới).
      if(this.type==='pianocat'){
        const _pnI=this.slotIdx;
        const _pnPool=[skill1AvatarImgs[_pnI], skill2AvatarImgs[_pnI], attackAvatarImgs[_pnI]].filter(Boolean);
        this._pnPose = _pnPool.length ? _pnPool[(this._pnIdx||0)%_pnPool.length] : null;
      }
      // 🎸 Electric Guitar Cat: LẬT VÒNG 3 ảnh đã upload (ô Khung 1/2/3) thành animation gảy đàn, chạy liên tục.
      // Tận dụng thẳng cơ chế đổi ảnh sẵn có của draw(): skill1/2/3AvatarTimer > 0 thì draw() tự lấy đúng ảnh đó.
      // Chỉ lật giữa những ô THẬT SỰ có ảnh → up 1 hay 2 ảnh vẫn chạy, không bị nháy về avatar thường.
      if(this.type==='electricguitarcat'){
        // 🎸 4 khung gảy đàn (ô Khung 1..4). Khung ĐỔI THEO NHỊP BÀI HÁT: mỗi lần engine bắt được 1 onset là
        // sang khung kế (xem chỗ tăng _egIdx ngay dưới), chứ không còn chạy theo đồng hồ cố định 8 tick nữa —
        // nhạc dồn dập thì tay gảy nhanh, đoạn thưa thì gảy chậm, khớp đúng bài đang chơi.
        // Chọn ảnh THẲNG vào _egPose thay vì mượn 3 skillAvatarTimer (cách cũ hay bị đè khung, giật hình).
        const _egI=this.slotIdx;
        const _egPool=_egLoopImgs(_egI);
        this._egPose = _egPool.length ? _egPool[(this._egIdx||0)%_egPool.length] : null;
        // nhạc đang tắt/đang bị khống chế → vẫn nhích chậm cho tay không đứng hình chết cứng
        if(_egPool.length && (!this._pianoAudio || this._pianoAudio==='fail' || this._pianoCCed)){
          this._egIdleT=(this._egIdleT||0)+1;
          if(this._egIdleT>=14){ this._egIdleT=0; this._egIdx=(this._egIdx||0)+1; }
        }
      }
      this._noteCD=Math.max(0,(this._noteCD||0)-1);
      const an=this._pianoAn, buf=this._pianoBuf;
      if(an && buf && (this.type!=='mosquitoviolin' || (this._mvLinks && this._mvLinks.length))){
        an.getByteFrequencyData(buf);
        const prev=this._pianoPrev||(this._pianoPrev=new Uint8Array(buf.length));
        let flux=0, maxV=0, maxI=0;
        for(let i=4;i<buf.length;i++){ const v=buf[i]; const d=v-prev[i]; if(d>0) flux+=d; if(v>maxV){ maxV=v; maxI=i; } prev[i]=v; }
        this._pianoFluxAvg = (this._pianoFluxAvg||flux)*0.88 + flux*0.12;
        const _cfg = PIANO_CFG[this._pianoSong] || {mult:1.5, gap:5};
        if(this._noteCD<=0 && maxV>85 && flux > this._pianoFluxAvg*_cfg.mult && flux > this._pianoFluxAvg*0.4+180){
          const freq = maxI * AC.sampleRate / an.fftSize;
          if(this.type==='mosquitoviolin') _mvPulse(this, freq);
          else if(this.type==='violinbee') _vbBeat(this);   // 🐝 khởi động: gọi ong · Bumblebee: thả ong + chích theo nhịp
          else if(this.type==='electricguitarcat'){ this._egIdx=(this._egIdx||0)+1; _shootSonicWave(this, freq); } // sang khung kế ĐÚNG mỗi nhịp
          else if(this.type==='bongocat'){ this._bgIdx=(this._bgIdx||0)+1; _bongoTap(this); } // sang khung kế ĐÚNG mỗi nhịp trống
          else { this._pnIdx=(this._pnIdx||0)+1; _shootNote(this, freq); } // 🎹 sang khung đánh đàn kế ĐÚNG mỗi nhịp
          this._noteCD=_cfg.gap;
          this._lastBeatT=tick;   // mốc "nhịp thật gần nhất", dùng cho chốt chặn bên dưới
        }
      }
      // 🛟 CHỐT CHẶN NHỊP: toàn bộ đòn đánh + hoạt ảnh của 4 con nhạc đều bám vào nhịp dò được từ audio đang
      // phát THẬT. Chỉ cần audio không chạy — analyser dựng lỗi, trình duyệt chặn autoplay, thẻ audio bị treo,
      // hay AUDIO_SAMPLES thiếu key ('fail') — là chúng đứng chơi suông cả trận: không nhạc, không hoạt ảnh,
      // không một điểm dame nào. Nên KHÔNG dò riêng từng nguyên nhân nữa mà canh THẲNG cái đích: quá 1.5s
      // không có nhịp thật nào thì tự đánh nhịp bằng đồng hồ game. Hễ nhịp thật quay lại (_lastBeatT được cập
      // nhật ở trên) là chốt chặn tự tắt, nên bài nhạc chạy bình thường không bị bắn nhịp thừa.
      if(this._lastBeatT===undefined) this._lastBeatT=tick;
      const _mucTieuOK = (this.type!=='mosquitoviolin' || (this._mvLinks && this._mvLinks.length));
      if(_mucTieuOK && this._noteCD<=0 && (tick-this._lastBeatT)>90){
        const _f0=220+Math.random()*660;   // tần số giả, chỉ để đổi cao độ hiệu ứng
        if(this.type==='mosquitoviolin') _mvPulse(this, _f0);
        else if(this.type==='violinbee') _vbBeat(this);
        else if(this.type==='electricguitarcat'){ this._egIdx=(this._egIdx||0)+1; _shootSonicWave(this,_f0); }
        else if(this.type==='bongocat'){ this._bgIdx=(this._bgIdx||0)+1; _bongoTap(this); }
        else { this._pnIdx=(this._pnIdx||0)+1; _shootNote(this,_f0); }
        this._noteCD=24;   // ~0.4s/nhịp (nhịp thật đo được ~0.35s, lấy thưa hơn chút cho chắc)
      }
    }
    // ===== 🐶 SCARED DOG: không tự đánh, chỉ đi lại né tránh bình thường (không có code riêng nào khác trong
    // doAbility()). Đúng 1s sau khi vào trận, triệu hồi 1 ma đen + 1 ma trắng — chạy TRƯỚC gate "không có địch thì
    // return" phía dưới vì việc triệu hồi không phụ thuộc có địch hay không. =====
    // 👻 tiếng ma ngẫu nhiên ~5-10s/lần — cùng khuôn mẫu với tiếng thở của Catvader
    if(this.type==='scareddog' && !this.dead){
      if(this._sdGhostCD===undefined) this._sdGhostCD=300+Math.random()*300;
      this._sdGhostCD--;
      if(this._sdGhostCD<=0){
        playSample('scareddog_ghost', 0.75);
        this._sdGhostCD=300+Math.random()*300; // 5-10s (300-600 frame)
      }
    }
    if(this.type==='scareddog' && !this.dead && !this._sdSummoned){
      this._sdSpawnCD=(this._sdSpawnCD===undefined?60:this._sdSpawnCD)-1; // 60 tick = 1s
      if(this._sdSpawnCD<=0){
        this._sdSummoned=true;
        const _sdMk=(color,ox)=>({
          id:'sg_'+Date.now()+'_'+color+'_'+Math.floor(Math.random()*99999),
          team:this.team, owner:this, color,
          x:Math.max(30,Math.min(W-30,this.x+ox)), y:Math.max(30,Math.min(H-30,this.y)),
          vx:0, vy:0, size:this.size*0.624*(color==='white'?1.1:1), // 0.72 → 0.612 (-15%) → 0.52 (-15% nữa) → 0.624 (+20% theo yêu cầu); ma trắng to thêm 10% (cả hình, va chạm lẫn vùng hồi máu 2×size)
          animTick:0, flash:0, cooldown:0, stun:0, _atkTimer:0,
          _lastAngle:Math.random()*Math.PI*2, _vertBounceCount:0, _meleeBounceStreak:0,
          _spawnT:20, // ma trận triệu hồi + "pop-in" khi vừa xuất hiện, y hệt Doge Knight
        });
        scaredGhosts.push(_sdMk('black',-this.size*1.3), _sdMk('white',this.size*1.3));
        playSample('scareddog_ghost', 0.95);   // 👻 tiếng ma của chính nó, ngay khoảnh khắc 2 con ma hiện ra đầu trận
        addShake(6,9);
        spawnParticles(this.x,this.y,'#9575cd',14,false,true);
        spawnParticles(this.x,this.y,'#ffffff',10,false,true);
        playSample('punch2',0.5);
      }
    }
    // ===== 🐕 CALM DOG: quả bom hẹn giờ. Không có đòn đánh nào khác — chỉ đi lại né tránh bình thường (giống hệt
    // Scared Dog ở khoản này). Đếm ngược 13s (_cdTimer, tick ở ĐÂY vì phải chạy MỖI TICK bất kể có địch hay không),
    // mỗi 100 dame nhận vào (cộng dồn ở takeDamage(), xem _cdDmgAccum) trừ thêm 1s. Về 0 → hú 1 phát 500 dame CHUẨN
    // cho MỌI địch còn sống trong trận (kể cả summon có HP). Sau mỗi lần hú, đồng hồ TỰ CHẠY LẠI TỪ ĐẦU (lặp vô hạn). =====
    if(this.type==='calmdog' && !this.dead){
      if(this._cdTimer===undefined) this._cdTimer=780; // 13s @ 60fps
      {
        this._cdTimer--;
        if(this._cdTimer<=0){
          playSample('calmdog_howl',1.0);
          // (chữ WOOF do chính hiệu ứng glitch vẽ, xem _cdRipT trong draw() — không dùng floatText nữa)
          // 💥 NỔ: toàn bộ lửa đang bám trên người BUNG RA XUNG QUANH gây dame, xong tắt sạch lửa và
          // đồng hồ kim CHẠY LẠI TỪ ĐẦU (chu kỳ lặp, KHÔNG khoá 1 lần/trận nữa).
          this._cdHowling=false;
          this._cdTimer=780;      // kim về mốc 0 → tự động về vùng xanh → _cdFireLv=0 → lửa biến mất ngay
          this._cdDmgAccum=0;      // dame tích luỹ cho lần rút ngắn kế tiếp cũng tính lại từ đầu
          addShake(10,14);
          // ⚡ QUÁ TẢI GIÁC QUAN: tiếng hú to đến mức "vỡ hình" — đảo màu cả khung + xô lệch từng lát ngang +
          // chữ WOOF tách kênh màu. Vẽ ngay trong draw() bằng _cdRipT, KHÔNG tạo đối tượng/mảng mới.
          // Thay cho gợn sóng đỏ cũ: vòng tròn đồng tâm đã trùng ngôn ngữ với Kermit/Rubik/King Cheems/Scream Cat,
          // lại đo được +12.1ms/frame vì 5 nét tròn to kèm shadowBlur + 2 gradient dựng mới mỗi frame.
          this._cdRipT=34;
          // 🩸 "xả stress" — giải phóng luôn đám lửa đỏ máu đang bám trên người bắn ly tâm ra ngoài
          for(let _fi=0;_fi<26;_fi++){
            const _fa=(_fi/26)*Math.PI*2 + Math.random()*0.2;
            const _fs=3.5+Math.random()*6;
            particles.push({ x:this.x, y:this.y, vx:Math.cos(_fa)*_fs, vy:Math.sin(_fa)*_fs,
              color:_fi%3===0?'#ff6056':_fi%3===1?'#ce0c20':'#8e0012', gravity:-0.008,
              life:24+Math.random()*14, maxLife:38, size:2+Math.random()*3 });
          }
          // AOE toàn sân — bán kính lớn hơn cả arena để chắc chắn không sót ai đứng xa mép
          const _cdR=Math.max(W,H)*1.5;
          // ⚠️ QUÉT QUÂN TRIỆU HỒI TRƯỚC, fighters SAU. Quét ngược lại thì thân chính của mấy con nhiều-thân
          // (Infinity Doge / Crying Cat / Capybara) sẽ "chết" rồi NHẢY sang một thân phụ lúc đó vẫn còn sống,
          // nên sau cú AOE quét sạch sàn vẫn sót lại đúng 1 thân sống rất vô lý.
          // (Và trước nữa thì chỉ quét mỗi `fighters`, quân triệu hồi đứng ngay cạnh vẫn sống nhăn.)
          for(const _arr of _hpSummonArrays()) for(const u of _arr){
            if(u.team===this.team || u.dead || u.hp<=0) continue;
            if(Math.sqrt((u.x-this.x)**2+(u.y-this.y)**2)<_cdR) u.takeDamage(500,this,false,false,'',null,false,true);
          }
          for(const f of fighters){
            if(f.team===this.team || f.dead) continue;
            if(Math.sqrt((f.x-this.x)**2+(f.y-this.y)**2)<_cdR) f.takeDamage(500,this,false,false,'',null,false,true);
          }
          for(const arr of _hpSummonArrays()){
            for(const s of arr){
              if(s.team===this.team || s.dead || s.hp<=0) continue;
              if(Math.sqrt((s.x-this.x)**2+(s.y-this.y)**2)<_cdR) s.takeDamage(500,this,false,false,'',null);
            }
          }
        }
      }
    }
    // 💃 DAMDAM DIDI CAT: hết _introLock (1s vào trận, mặc định) là bắt đầu nhảy tới hết trận — phát nhạc loop,
    // cứ 0.5s bắn 1 mũi tên theo hướng gần nhất trong 8 hướng về phía địch. Mỗi mũi tên trúng: dame mũi tên
    // KẾ TIẾP +10 (cộng dồn vô hạn cả trận, không reset khi trượt), kèm chữ combo Xn hiện lên (xem chỗ tăng
    // _dddCombo/floatTexts trong vòng va chạm đạn ở updateProjectiles).
    if(this.type==='damdamdidi' && !this.dead){
      if(!this._dddInit){
        this._dddInit=true; this._dddDancing=true; this._dddPhaseT=240;   // 💃 mỗi lượt nhảy 4s → nghỉ 2s → nhảy tiếp
        this._dddCombo=0;
        this._dddArrowCD=0;
        this._dddMusic=AUDIO_SAMPLES['damdamdidi']?.cloneNode();
        if(this._dddMusic){ this._dddMusic.loop=true; this._dddMusic.volume=0.9; _mixRoute(this._dddMusic); this._dddMusic.play().catch(()=>{}); }
      }
      this._dddPhaseT--;
      if(this._dddPhaseT<=0){
        this._dddDancing=!this._dddDancing; this._dddPhaseT=this._dddDancing?240:120;
        if(this._dddMusic){ try{ if(this._dddDancing) this._dddMusic.play().catch(()=>{}); else this._dddMusic.pause(); }catch(e){} }   // ⏸️ nghỉ thì tạm dừng nhạc, nhảy lại thì PHÁT TIẾP đúng chỗ đang dở
      }
      // 🔉 tự lặn nhạc nếu có nhân vật NHẠC NỀN DÀI khác (piano/guitar/violin) đang phát nhạc CÙNG LÚC — 2 bài
      // nhạc dài chồng lên nhau nghe rối, còn SFX ngắn (Yelling Women, tiếng hit...) không đụng tới nhánh này.
      if(this._dddMusic){
        const _dddClash = fighters.some(o=>o!==this && !o.dead && MUSIC_LOOP_CHARS.has(o.type) && o._pianoAudio && o._pianoAudio!=='fail');
        this._dddMusic.volume = _dddClash ? 0.45 : 0.9;
      }
      this._dddArrowCD=Math.max(0,(this._dddArrowCD||0)-1);
      if(this._dddDancing && this._dddArrowCD<=0 && this.enemy && !this.enemy.dead){
        this._dddArrowCD=36; // 0.6s
        const _dddTgt=this.enemy;
        const _dddRaw=Math.atan2(_dddTgt.y-this.y, _dddTgt.x-this.x);
        const _dddAng=Math.round(_dddRaw/(Math.PI/4))*(Math.PI/4); // snap về 1 trong 8 hướng
        const _dddDmg=10+10*(this._dddCombo||0);
        projectiles.push({x:this.x,y:this.y,vx:Math.cos(_dddAng)*3,vy:Math.sin(_dddAng)*3,
          team:this.team,owner:this,dmg:_dddDmg,size:23.4,life:200,isDddArrow:true,_dddDirAng:_dddAng});
        this.actionState='attack'; this.actionTimer=14; this.attackAvatarTimer=14;
      }
    }
    // 🥁 BONGO CAT: gõ trống liên tục theo NHỊP CỐ ĐỊNH (chưa có nhạc thật — sound user gửi sau; khi có sẽ
    // đổi sang bắt beat FFT thật như Piano/Guitar Cat). Mỗi nhịp: vòng sóng âm nhỏ gây dame MỌI địch (kể cả
    // quân triệu hồi) trong tầm trung quanh nó — CÀNG GẦN dame càng cao (80 sát nhất → 30 ở rìa tầm 190).
    // 🥁 BONGO CAT — KHỞI ĐỘNG: vào trận gõ tay không đủ 5 nhịp (đúng thứ tự tăng dần theo ĐỘ DÀI file sound),
    // kiểu khởi động CHẬM lúc đầu rồi giãn cách DÀI DẦN, gay cấn nhất ngay trước nhịp cuối (BONGO_PREP_GAPS)
    // trước khi bốc lên chơi hẳn 1 bài trống thật (_startPiano ở khối FFT phía trên). Mỗi nhịp khởi động CŨNG
    // gây dame AOE y hệt nhịp thật (dùng chung _bongoAoe), và cũng lật khung ảnh gõ trống theo đúng nhịp.
    // ⏸️ Sau nhịp khởi động CUỐI, đợi thêm 1s (BONGO_PREP_POST_GAP) rồi mới bốc nhạc thật, tránh chồng tiếng.
    if(false && this.type==='bongocat' && !this.dead && !this._bongoWarmedUp){   // ⛔ (anh 05/12) đã bỏ khởi động — giữ khối cho dễ bật lại
      this._bongoPrepCD=Math.max(0,(this._bongoPrepCD===undefined?0:this._bongoPrepCD)-1);
      if(this._bongoPrepStage===undefined) this._bongoPrepStage=0;
      if(this._bongoPrepStage<BONGO_PREP_KEYS.length){
        if(this._bongoPrepCD<=0){
          playSample(BONGO_PREP_KEYS[this._bongoPrepStage], 0.9);
          _bongoAoe(this);
          this._bgIdx=(this._bgIdx||0)+1;
          this._bongoPrepStage++;
          this._bongoPrepCD = (this._bongoPrepStage<BONGO_PREP_KEYS.length) ? BONGO_PREP_GAPS[this._bongoPrepStage-1] : BONGO_PREP_POST_GAP;
        }
      } else if(this._bongoPrepCD<=0){
        this._bongoWarmedUp=true; // hết khởi động + đã nghỉ xong → khối FFT phía trên tự bốc nhạc thật
      }
    }
    const e=this.enemy; if(!e) return;
    const dx=e.x-this.x, dy=e.y-this.y, dist=Math.sqrt(dx*dx+dy*dy);
    // 📏 TẦM MELEE CHUẨN — lấy Bibilabu làm mốc, MỌI đòn cận chiến trong game dùng đúng con số này.
    // Trước đây mỗi con một công thức (×1.1, ×1.15, ×1.2, +10, +16, +22...) nên có con với xa hơn hẳn con khác.
    const touching=dist<this.size+e.size+MELEE_REACH;
    if(this.type==='doorbellchud' && !this.dead) _dcAttack(this, e, dist);
    if(this.type==='samuraicheems' && !this.dead) _smAttack(this, e, dist);
    if(this.type==='alottadameguy' && !this.dead) _ldAttack(this, e, dist);   // 🔪 dao bấm (lúc đang cầm cưa thì không đâm)   // ⚔️🌊 chém nước / dứt điểm   // 🔔⛓️ rung chuông / quật xích
    // 😾⚔️ BERSERK CAT: vung đại kiếm. Chốt hướng + mục tiêu lúc bắt đầu nhát vung; dame rơi vào GIỮA nhát
    // (55% quãng vung) nếu mục tiêu vẫn còn trong tầm (nới 25% vì nó có thể lùi lại chút trong lúc vung).
    if(this.type==='berserkcat' && !this.dead && !_bkgOn(this)){
      if((this._bkSwingT||0)>0){
        this._bkSwingT--;
        if(!this._bkHitDone && 1-this._bkSwingT/BK_SWING_T>=0.55){
          this._bkHitDone=true;
          const _t=this._bkTarget;
          if(_t && !_t.dead && (_t.hp===undefined || _t.hp>0)
             && Math.hypot(_t.x-this.x,_t.y-this.y) < this.size+_t.size+_bkReach(this)*1.25){
            _t.takeDamage(Math.round(100*(1+0.03*_bkStacks(this))), this); _bkcTrung(this,_t);   // 🩸 phụt máu đen
            addShake(6,9);
            // đẩy lùi TÍ TI theo hướng nhát chém — chỉ đẩy, KHÔNG bật _slammed (không có dame đập tường)
            if(_t.vx!==undefined){
              const _ka=Math.atan2(_t.y-this.y,_t.x-this.x);
              _t.vx=Math.cos(_ka)*BK_KNOCK; _t.vy=Math.sin(_ka)*BK_KNOCK;
            }
            // ⚔️ tiếng chém trúng riêng — dame tăng bao nhiêu % thì to thêm MỘT NỬA số % đó (+3%/cộng dồn → +1.5%)
            playSample('bk_clang', 1.0*(1+0.015*_bkStacks(this)));
          }
        }
      } else if(e && !e.dead && this.cooldown<=0 && dist<this.size+e.size+_bkReach(this)){
        this._bkSwingT=BK_SWING_T; this._bkHitDone=false; this._bkTarget=e;
        this._bkAim=Math.atan2(e.y-this.y, e.x-this.x);
        this._bkDir=(e.x>=this.x)?1:-1; _bkcMo(this);
        this.cooldown=BK_ATK_CD/(1+_bkStacks(this)/100);   // mỗi 3% máu mất = +1% tốc đánh (hồi chiêu ngắn lại tương ứng)
        this.actionState='attack'; this.actionTimer=BK_SWING_T;
      }
      if(e && !(this._bkSwingT>0)) this._bkDir=(e.x>=this.x)?1:-1;   // kiếm sau lưng luôn đeo đúng phía lưng
    }
    const ricardoRageTouching=dist<this.size+e.size+MELEE_REACH;

    // HUH CAT: charge 0.5s then shoot
    if(this.type==='huhcat'){
      if(this.cooldown<=0 && !this.huhCharging && dist<340){
        this.huhCharging=true; this.huhChargeTimer=23; // wind-up (giảm 25% cho bắn nhanh hơn)
        this.skill1AvatarTimer=23; // hiện ảnh "Tích lực & bắn HUH" suốt lúc tích lực (trước đây chưa từng được bật)
      }
      if(this.huhCharging){
        this.huhChargeTimer--;
        // slow down while charging
        this.vx*=0.9; this.vy*=0.9;
        if(this.huhChargeTimer<=0){
          this.huhCharging=false;
          const baseAng=Math.atan2(dy,dx);
          projectiles.push({x:this.x,y:this.y,vx:Math.cos(baseAng)*8.47,vy:Math.sin(baseAng)*8.47,
            team:this.team,owner:this,dmg:90,size:26,color:'#ffffff',life:150,sniper:false,isHuh:true,
            _homingTarget:e}); // 🎯 bám thẳng địch → không né được
          this.cooldown=77; // 103 → 77 (tốc bắn +25%)
          this.animRecoil=28; this.animAngle=baseAng;
          this.actionState='attack'; this.actionTimer=40; this.attackAvatarTimer=40;
          playSound('huh');
        }
      }
    }

    // 🗿 GIGACHAD: húc cận chiến 75 dmg gốc × _gcDmgMul (cộng dồn +2% mỗi lần bị đánh trúng, xem takeDamage).
    // Dùng đúng chuẩn touching chung (this.size+e.size+MELEE_REACH) như mọi đòn cận chiến khác.
    // 🗿 GIGACHAD: phải CHẠM HẲN thân vào địch mới đánh được — không dùng tầm với cận chiến chung (MELEE_REACH).
    //    Dư 3px vì _bounceFighters() tách 2 thân ra đúng lúc vừa chạm, đòi lồng vào nhau là không bao giờ trúng.
    if(this.type==='gigachad' && !this._gt && dist<=this.size+e.size+3 && this.cooldown<=0){
      const _gcD=Math.round(75*(this._gcDmgMul||1)), _gcA=Math.atan2(e.y-this.y,e.x-this.x), _gcHx=e.x-Math.cos(_gcA)*e.size*0.6, _gcHy=e.y-Math.sin(_gcA)*e.size*0.6;
      _frBiteSilent=true;   // 🔇 tắt tiếng trúng đòn mặc định — cú đấm chỉ kêu tiếng kiểu Boxing Cat (1 nhịp 1 tiếng)
      try{
      const _gcH0=e.hp; e.takeDamage(_gcD, this);
      if(e.hp<_gcH0 || e.dead) _gcStack(this);   // 🗿 húc TRÚNG (thực sự gây dame) cũng +1 stack (+3% size, +3% dame) như lúc bị đánh — bị né/đỡ/bất tử thì không tính
      if(_gcBig(this)){   // 💥 dạng KHỔNG LỒ: cú đấm dội cả 1 vùng quanh điểm đấm (địch khác + quân triệu hồi có máu)
        const _gcR=Math.max(this.size*1.3, this.size*[0,1.25,1.8,1.6][_bxTier(_gcD)]);
        for(const u of fighters){ if(u===e||u===this||u.dead||u.team===this.team) continue; if(Math.hypot(u.x-_gcHx,u.y-_gcHy)<=_gcR+u.size) u.takeDamage(_gcD,this); }
        for(const arr of _hpSummonArrays()) for(const u of arr){ if(!u||u.dead||u===e||u.team===this.team||(u.hp!==undefined&&u.hp<=0)) continue; if(Math.hypot(u.x-_gcHx,u.y-_gcHy)<=_gcR+(u.size||20)) _summonTakeDamage(u,_gcD,this); } }
      } finally{ _frBiteSilent=false; }
      const _gcBigP=_gcBig(this), _gcDir=Math.cos(_gcA)<0?-1:1; this._gcPunchDir=_gcDir;   // dạng khổng lồ hiện ảnh đấm thẳng → VFX đặt ĐÚNG nắm đấm trong ảnh (u 0.93 · v 0.2 của ảnh rộng 2.66×size, cao 1.9×size)
      _bxFxAt(this, _gcBigP?this.x+_gcDir*0.43*2.66*this.size:_gcHx, _gcBigP?this.y-0.295*1.9*this.size:_gcHy, _gcA, _gcD);   // 🥊 hiệu ứng + tiếng y hệt Boxing Cat theo bậc dame (≥250 = đấm max)
      this.cooldown=45;
      this.actionState='attack'; this.actionTimer=24; this.attackAvatarTimer=24;
    }
    // POISON CAT: va chạm gây 90 dame + apply poison 4 giây
    if(this.type==='feuerkatze'&&touching&&this.cooldown<=0){
      e.takeDamage(50, this);   // dame tay: 50
      playSample('punch2',0.7);
      e.burn=240; e._burnBy={f:this, cu:e._burnSrc};   // 📒 ai đốt (chỉ để ghi sổ dame)
      e.burnTickCD=0;
      e._burnDmg=10;   // 🔥 Adolf Catler: 10 dame mỗi nhịp × 8 nhịp (4s) = 80 dame đốt tổng, các nguồn cháy khác vẫn 20
      e._burnSrc=this; // ghi lại Fighter thật đã đốt, để tick dame lửa sau này tính đúng vào DEALT của nó
      // ⚠️ ĐÃ BỎ vụ nổ lửa lúc chạm: địch đã có sẵn hiệu ứng CHÁY bám trên người rồi, thêm VFX lúc đánh nữa
      // là 2 hiệu ứng chồng lên nhau. Quy tắc chung: char nào đã gây hiệu ứng lên địch thì thôi VFX lúc tấn công.
      // ⚠️ ĐÃ BỎ khói độc màu xanh (spawnPoisonParticles + vòng sóng xanh + chữ "☠️ POISON!") — Adolf Catler
      // chỉ gây CHÁY, không hề gây độc, mấy thứ đó là tàn dư của bản cũ nên nhìn sai hẳn cơ chế.
      addShake(7,10);
      this.cooldown=30;
      this.actionState='attack'; this.actionTimer=28; this.attackAvatarTimer=28;
      playSound('fire');
      playSample('nein');
    }
    // feuerkatze cũng damage soldiers khi chạm
    if(this.type==='feuerkatze'&&this.cooldown<=0){
      for(const s of germanSoldiers){
        if(s.dead||s.hp<=0||s.team===this.team) continue;
        const sdx=s.x-this.x, sdy=s.y-this.y, sdist=Math.sqrt(sdx*sdx+sdy*sdy)||1;
        if(sdist<this.size+s.size+MELEE_REACH){
          _dlGhi(s,Math.min(50,s.hp),this,true); s.hp=Math.max(0,s.hp-50); s.flash=12; s.burn=240; s._burnBy={f:this};
          _matchStats[this.team].dmg+=50; _matchStats[this.team].hits++; // (dame vào lính không tính vào TAKEN của chủ lính)
          floatTexts.push(_ftFollow({x:s.x,y:s.y,text:'-50',color:'#ef5350',life:48,isDmg:true}, s));
          _hitParticles(s.x,s.y,'#ff7043',6);
          const snx=sdx/sdist, sny=sdy/sdist; s.vx+=snx*4; s.vy+=sny*4;
          this.cooldown=30; break;
        }
      }
    }
    // 😏 TROLL FACE: chạm được ai là ĐỔI DẠNG + NUỐT thẳng vào trong người (xem đồng hồ ngậm ở update(),
    // và _tfSpitOut() lo phần nhổ ra). Đang ngậm ai rồi thì không nuốt thêm.
    if(this.type==='trollface' && !this.dead && !this._tfNightmare && !this._tfVictim && touching && e && !e.dead
       && !e._tfSwallowed && !e._lbLeap && (this._tfCD||0)<=0 && !_ccChan(e)){   // 🏀 (anh 30/11) LeSunshine đang bay úp rổ: cú úp rổ ĐẬP XUỐNG gây dame trước, xong mới nuốt được
      this._tfVictim=e; this._tfSwallowT=90; this._tfDmgT=60;   // (anh 30/11) ngậm 1.5s (trước 2s)
      this._tfMorphT=30+Math.floor(Math.random()*13);   // 😈 ảnh DẠNG NUỐT chỉ hiện 0.5–0.7s rồi trả về avatar thường
      this._tfMorphMax=this._tfMorphT;
      this._tfLungeA=Math.atan2(e.y-this.y, e.x-this.x);   // hướng chồm tới — chốt TRƯỚC khi ghim nạn nhân vào người
      e._tfSwallowed=this; e.vx=0; e.vy=0;
      e._tfSpitT=0;                                  // huỷ cú nhổ cũ nếu còn sót
      this.actionState='attack'; this.actionTimer=120;
      // 🔇 KHÔNG phát tiếng hit ở đây: đớp không gây dame, tiếng hit chỉ dành cho lúc thực sự trúng đòn.
      // 😏 tiếng ĐỚP riêng (0.29s) — phát đúng lúc đớp, tiếng nhai (tf_chew) chỉ bắt đầu sau khi hết pha chồm
      // 0.5–0.7s nên gulp luôn nằm TRƯỚC nhai. Volume 1.5 = +50% (playSample tự khuếch đại qua gain node khi >1).
      playSample('tf_gulp',1.5);
      addShake(18,22); koZoom=Math.max(koZoom,0.7);
      hitStopFrames=Math.max(hitStopFrames,5);   // 😱 khựng hình 1 nhịp cho cú đớp đập thẳng vào mắt
      spawnParticles(this.x,this.y,'#cfd8dc',16,false,true);
      floatTexts.push({x:this.x,y:this.y-this.size-24,text:'😏 GULP',color:'#eceff1',life:50,big:true});
    }
    // 👹 TROLL FACE dạng ÁC MỘNG: không nuốt/nhổ gì nữa, chỉ lao vào CẮN — mỗi miếng 100 sát thương, dùng
    // chung spritesheet VFX cắn + 2 tiếng cắn của Vampire Cat (VAMP_BITE_VFX_IMG / vamp_bite1-2). Mỗi miếng 75 dmg.
    if(this.type==='trollface' && this._tfNightmare && !this._tg && !this.dead && touching && e && !e.dead && this.cooldown<=0){
      e.takeDamage(75, this);
      playVFX(VAMP_BITE_VFX_IMG, e.x, e.y, 0, e.size*2.2, null, {durFrames:24, follow:e});
      playSample(Math.random()<0.5?'vamp_bite1':'vamp_bite2', 0.7);
      _hitParticles(e.x,e.y,'#b0bec5',10,false,true);
      addShake(7,10);
      this.cooldown=45; this._tfBiteT=20;   // → draw() đổi sang ảnh "Ác mộng — lúc cắn" trong 20 tick
      this.actionState='attack'; this.actionTimer=20;
    }
    // 😋 MLEM CAT: cận chiến TẦM XA GẤP 3 tầm melee chuẩn (MELEE_REACH*3 làm mốc gốc), mỗi lần chạm liếm 1
    // phát — 60 dame + cộng thêm 1 nấc chậm KHÔNG GIỚI HẠN cho địch (xem _mlemSlowMul: hệ số nhân dồn 0.95
    // mỗi nấc, áp cho cả tốc di chuyển lẫn CD/cast của nạn nhân).
    // Mỗi lần liếm TRÚNG còn +5% tầm đánh, CỘNG DỒN KHÔNG GIỚI HẠN (nhân dồn vào phần MELEE_REACH*3 — phần
    // thân chạm thân giữ nguyên) — dùng riêng _mlemTouching thay cho biến touching chung vì tầm của riêng nó
    // lớn dần theo thời gian, không cố định như mọi đòn cận chiến khác.
    if(this.type==='mlemcat' && this.cooldown<=0){
      const _mlemReach = MELEE_REACH*3*(this._mlemRangeMul||1);
      const _mlemTouching = dist < this.size+e.size+_mlemReach;
      if(_mlemTouching){
        e.takeDamage(60, this);   // 👅 mỗi cú liếm 60 dame
        e._mlemStacks=(e._mlemStacks||0)+1;
        // 🧊 10% ĐÓNG BĂNG 1s: đứng im hẳn (dùng cơ chế choáng nhưng không có sao trên đầu), cả thân xanh buốt và
        // bị bọc trong khối băng — vẽ ở _drawIceEncase()
        if(!e.dead && Math.random()<MLEM_FREEZE_P){
          e.stun=Math.max(e.stun||0, MLEM_FREEZE_T); e._mlemFreezeT=MLEM_FREEZE_T; e._iceSeed=Math.random()*99;
          playSample('mlem_freeze',1.0);   // 🧊 tiếng đóng băng
        }
        this._mlemRangeMul=(this._mlemRangeMul||1)*1.05;
        // 👅 giật nhẹ địch về phía mình lúc lưỡi thu lại — chỉ 1 cú hẩy nhỏ, không phải hất bay
        const _plDx=this.x-e.x, _plDy=this.y-e.y, _plD=Math.hypot(_plDx,_plDy)||1;
        e.vx += _plDx/_plD*3; e.vy += _plDy/_plD*3;
        // 👅 lưỡi lè ra tới đúng điểm vừa liếm trúng — vẽ ở draw(), tầm càng lớn (range mul càng cao) thì
        // lưỡi vươn ra càng dài vì luôn nối thẳng tới đúng vị trí địch lúc trúng đòn.
        this._mlemTongueT=14; this._mlemTongueX=e.x; this._mlemTongueY=e.y;
        _hitParticles(e.x,e.y,'#ff80ab',8,false,true);
        floatTexts.push(_ftFollow({x:e.x,y:e.y-e.size-12,text:'👅',color:'#ff80ab',life:34}, e));
        playSample('mlem_lick',0.8);
        addShake(4,6);
        this.cooldown=32;
        this.actionState='attack'; this.actionTimer=20; this.attackAvatarTimer=20;
      }
    }
    // 🧛 VAMPIRE CAT: cận chiến 75 dame (dạng dơi 100) + hút 50% sát thương THẬT SỰ gây ra thành HP (đo hp trước/sau như
    // Mosquito Violin đo cục máu chạy trên dây — không hút theo số dame GỐC, để không hút khống khi địch có
    // giảm dame/khiên). Tốc đánh 0.5x ở dạng mèo (CD gấp đôi baseline 40); hoá Dơi Khổng Lồ thì "không còn
    // giới hạn tốc đánh" — trả về ĐÚNG baseline 40, không giữ mức gấp đôi nữa.
    if(this.type==='vampirecat' && touching && this.cooldown<=0 && !((this._vampDashT||0)>0)){
      const _vpHp0=e.hp;
      e.takeDamage(this._vampBatForm ? 100 : 75, this);   // 🧛 dạng mèo cắn 75, hoá Dơi Khổng Lồ cắn 100
      const _vpThuc=(_fanSkillOf(e)||{}).noSteal?0:Math.max(0, _vpHp0-e.hp);
      if(_vpThuc>0){
        const _vpHeal=Math.round(_vpThuc*0.5);
        this.hp=Math.min(this.maxHp, this.hp+_vpHeal);
        // 💚 hút máu: số + xanh + dấu + bay lên quanh người (hiệu ứng hồi máu chung) — chữ nổi thường bị bộ lọc
        // floatTexts xoá sạch mỗi frame nên trước đây KHÔNG BAO GIỜ hiện
        _healFloat(this.x,this.y,this.size,_vpHeal,this);
      }
      // 🦷 VFX răng nanh + máu bắn (spritesheet user cung cấp, 4x2=8 khung) — follow:e để LUÔN dính giữa
      // người bị cắn kể cả lúc nó đang bị đẩy lùi/di chuyển, durFrames=24 để kịp nhìn rõ nanh trước khi tắt.
      playVFX(VAMP_BITE_VFX_IMG, e.x, e.y, 0, e.size*2.2, null, {durFrames:24, follow:e});
      _hitParticles(e.x,e.y,'#7c4dff',10,false,true);
      playSample(Math.random()<0.5?'vamp_bite1':'vamp_bite2', 0.7); // 2 sound cắn, bốc ngẫu nhiên mỗi lần cho đỡ lặp
      addShake(6,9);
      this.cooldown = this._vampBatForm ? 40 : 80;
      this.actionState='attack'; this.actionTimer=24; this.attackAvatarTimer=24;
    }
    // 🚪 DA WAE: thi thoảng tự phát 1 câu thoại ngẫu nhiên (không gắn với đợt chạy nào cả — có thể vang lên
    // bất cứ lúc nào, kể cả lúc đàn chưa chạy), khoảng cách ngẫu nhiên 4-8s mỗi lần.
    if(this.type==='dawae' && !this.dead){
      this._dawaeVoiceCD=(this._dawaeVoiceCD===undefined?240+Math.random()*120:this._dawaeVoiceCD-1);
      if(this._dawaeVoiceCD<=0){
        this._dawaeVoiceCD=240+Math.random()*240; // 4-8s
        playSample('dawae_voice',0.85);
      }
    }
    // 🚪 DA WAE: cứ 3s gọi ra 1 ĐÁM ĐÔNG 20 con Da Wae nhỏ, kéo DÀI RA PHÍA SAU (chiều rộng đội giữ nguyên,
    // chỉ tăng khoảng "vào muộn" dọc theo đường đi) chạy LƯỢN SÓNG (không phải đường thẳng cứng) từ 1 CẠNH
    // SÀN NGẪU NHIÊN xuyên qua sân. Toàn bộ cơ chế đẩy/lôi-địch-đi/rỉ máu-khi-ép-tường/hành-quyết + hiệu ứng
    // bụi/nhún nhảy nằm ở vòng cập nhật riêng của dawaeSwarm (loop() chính, đường lượn sóng tính lại mỗi tick
    // từ u.dist) — ở đây chỉ lo phần SINH RA đám đông.
    if(this.type==='dawae' && !this.dead){
      this._dawaeCD=(this._dawaeCD||0)-1;
      if(this._dawaeCD<=0){
        this._dawaeCD=210; // 3.5s
        const _edge=(Math.random()*4)|0;
        let _ang,_bx,_by;
        if(_edge===0){ _ang=0; _bx=-30; _by=Math.random()*H; }
        else if(_edge===1){ _ang=Math.PI; _bx=W+30; _by=Math.random()*H; }
        else if(_edge===2){ _ang=Math.PI/2; _bx=Math.random()*W; _by=-30; }
        else { _ang=-Math.PI/2; _bx=Math.random()*W; _by=H+30; }
        const _N=20;
        // 🖼️ ĐÚNG 4 ảnh Da Wae nhỏ user upload riêng — KHÔNG đụng avatar chính nữa. Chia đều theo vòng
        // (i%4) rồi xáo Fisher-Yates: đảm bảo cả 4 mặt đều xuất hiện đủ số lượng trong đoàn 10 con (~2-3
        // mỗi mặt), chỉ ngẫu nhiên ở CHỖ ĐỨNG trong đoàn chứ không ngẫu nhiên thuần có thể lệch hẳn về 1 mặt.
        const _dwPool=[skill1AvatarImgs[this.slotIdx], skill2AvatarImgs[this.slotIdx], skill3AvatarImgs[this.slotIdx], attackAvatarImgs[this.slotIdx]].filter(Boolean);
        let _dwAssign=[];
        if(_dwPool.length){
          for(let i=0;i<_N;i++) _dwAssign.push(_dwPool[i%_dwPool.length]);
          for(let i=_dwAssign.length-1;i>0;i--){ const j=(Math.random()*(i+1))|0; const _t=_dwAssign[i]; _dwAssign[i]=_dwAssign[j]; _dwAssign[j]=_t; }
        } else _dwAssign=new Array(_N).fill(null);
        for(let _dk=0;_dk<_N;_dk++){
          // 🐍 CẢ ĐÁM dùng CHUNG 1 gốc (startX/startY/angle) + đường lượn sóng tính từ u.dist — mỗi con chỉ
          // khác nhau ở "vào cuộc trễ bao lâu" (dist khởi điểm ÂM, dồn trong khoảng 260px để kéo đoàn DÀI RA
          // theo yêu cầu) và lệch ngang riêng (lateralBias, giữ NGUYÊN khoảng ±55px cũ — chiều rộng đội không
          // đổi). Nhờ dùng chung 1 hàm sóng theo dist, con sau LUÔN vẽ lại đúng hình chữ S mà con trước đã vẽ,
          // trễ pha — hiệu ứng rắn bò/đám đông uốn lượn theo cùng 1 luồng chứ không phải mỗi con tự lượn riêng lẻ.
          dawaeSwarm.push({ owner:this, team:this.team,
            startX:_bx, startY:_by, angle:_ang,
            dist:-Math.random()*260, lateralBias:(Math.random()-0.5)*110,
            waveAmp:34+Math.random()*18, wavePhase:Math.random()*Math.PI*2,
            bobPhase:Math.random()*Math.PI*2, swayPhase:Math.random()*Math.PI*2,
            // ⚠️ dist khởi điểm ÂM (vào muộn, xem trên) khiến x/y TÍNH RA nằm ngoài sàn rất xa NGAY LÚC VỪA
            // SINH — nếu dọn theo toạ độ x/y thô như trước thì unit này bị xoá NGAY TICK ĐẦU, chưa kịp "bắt
            // kịp" đám đông. Chốt maxDist THEO dist (đường chéo sân + khoảng vào muộn tối đa + đệm biên độ
            // sóng) làm điều kiện thoát THẬT, độc lập với toạ độ tức thời.
            maxDist:Math.sqrt(W*W+H*H)+260+80,
            x:_bx, y:_by, size:this.size*0.42, life:600, img:_dwAssign[_dk] });
        }
        playSample('hit_mid',0.5);
        addShake(3,4);
      }
    }

    // PEPE: cận chiến, đấm nắm đấm xanh tầm ngắn. Rage <30%HP: dame+tốc độ tăng




    const ricardoIsRage = this.hp < this.maxHp*0.35;
    const ricardoCanAttack = this.type==='ricardo' && this.cooldown<=0 &&
      (ricardoIsRage ? ricardoRageTouching : touching) &&
      (ricardoIsRage || this.ricardoDanceTimer===0);
    if(ricardoCanAttack){
      e.takeDamage(this.ricardoDameBuff, this);
      for(const s of germanSoldiers){if(s.dead||s.hp<=0||s.team===this.team)continue;const sdx=s.x-this.x,sdy=s.y-this.y,sd=Math.sqrt(sdx*sdx+sdy*sdy)||1;if(sd<this.size+38+6){_dmgSoldier(s,this.ricardoDameBuff,'#ff69b4',this.x,this.y,undefined,undefined,this.team,this);}}
      _hitParticles(e.x,e.y,'#ff69b4',8);
      floatTexts.push({x:e.x,y:e.y-e.size-10,text:'💃'+this.ricardoDameBuff,color:'#ff69b4',life:48,huge:true});
      const pAngR=Math.atan2(e.y-this.y,e.x-this.x);
      fireBursts.push({x:e.x,y:e.y,angle:pAngR+(Math.random()-0.5)*0.6,life:20,maxLife:20,size:e.size*2.0});
      this.cooldown=30;
      this.actionState='attack'; this.actionTimer=28; this.attackAvatarTimer=28;
      playSample('punch2', 0.85);
    }


    // 😾 GRUMPY CAT: slap cận chiến hất văng + tích nộ (RAGE → mạnh hơn)
    if(this.type==='grumpycat' && this.cooldown<=0 && !this.dead && touching){
      const _raging=this._rageActive;
      e.takeDamage(60, this);
      const pAng=Math.atan2(dy,dx);
      const launchSpd=18*(_raging?2:1); // đẩy mạnh như Gigachad; RAGE → x2
      e.vx=Math.cos(pAng)*launchSpd; e.vy=Math.sin(pAng)*launchSpd; e._slammed=true;
      airCracks.push({x:e.x,y:e.y,angle:pAng,life:22,maxLife:22,size:this.size*3,seed:Array.from({length:32},()=>Math.random())});
      if(_raging){
        const _chidoriVimg=getLibVfxImg('chidori');
        if(_chidoriVimg) playVFX(_chidoriVimg, e.x, e.y, pAng, e.size*3.6);
        else _hitParticles(e.x,e.y,'#90a4ae',6);
      } else {
        _hitParticles(e.x,e.y,'#90a4ae',6);
      }
      addShake(4,6);
      this.cooldown = _raging ? 27 : 40; // RAGE: +50% tốc đánh
      this.actionState='attack'; this.actionTimer=14; this.attackAvatarTimer=14;
      _grumpyRage(this, 12); // +12 nộ mỗi đòn (tăng 20%)
    }

    // 😺👄 POP CAT: há mồm "POP" bắn ra 1 CÁI MỒM bay về phía địch — 40 dame, tầm phủ hết sàn. Mỗi phát tăng 10% tốc đánh (POP_SPD_K, trần 5 phát/s), kiểu LoL (hình: khối _pop* trong 14-susdog-berserkcat.js).
    if(this.type==='popcat' && !this.dead && this.cooldown<=0 && dist<700 && !(this._popCoughT>0)){
      const ang=Math.atan2(dy,dx), mx=this.x+Math.cos(ang)*this.size*0.5, my=this.y+Math.sin(ang)*this.size*0.5-this.size*0.08;
      projectiles.push({x:mx,y:my, vx:Math.cos(ang)*5.5, vy:Math.sin(ang)*5.5,
        team:this.team, owner:this, dmg:40, size:16, color:'#ffb347', life:400, sniper:false, isPopO:true,
        spawnX:mx, spawnY:my, _t:0, _n:this._popN=(this._popN||0)+1, _w:(42+20*_popHeat(this))*W/480 }); this._popLastN=tick;   // mồm to dần theo tốc bắn (chỉ hình, vùng trúng giữ nguyên)
      this.popcatCooldownMin=Math.min(5.0, this.popcatCooldownMin*POP_SPD_K);   // trần 5/s
      this.cooldown=Math.round(60/this.popcatCooldownMin);
      // 😮 há mồm CHỈ trong lúc phả (~45% khoảng cách giữa 2 phát, tối đa 8 tick) rồi NGẬM lại về avatar gốc —
      //    bắn càng nhanh thì đóng/mở càng dồn dập, đúng chất Pop Cat (trước để 12/24 tick nên lúc bắn nhanh mồm há suốt)
      { const _mo=Math.max(3, Math.min(8, Math.round(this.cooldown/0.85*0.45)));
        this.popcatMouthOpen=true; this.popcatMouthTimer=_mo;
        this.actionState='attack'; this.actionTimer=_mo; this.attackAvatarTimer=_mo; }
      playSample('popcat', 0.9);
      // 😮 POP QUÁ ĐÀ: tốc bắn từ 3 phát/s trở lên mà bắn LIÊN TỤC đủ 4s THẬT (2 phát cách nhau ≤0.6s mới tính
      //    là liền mạch) → TRẬT QUAI HÀM 1s: mồm kẹt há to, đứng khựng, không bắn được; hết 1s thì khớp lại
      { const _tps=60*GAME_SPEED*TIME_SCALE;
        if(this.popcatCooldownMin>=3){
          const gap=(this._popLastShot===undefined)?Infinity:(tick-this._popLastShot);
          this._popStreak = gap<=0.6*_tps ? (this._popStreak||0)+gap : 0;
          if(this._popStreak>=4*_tps){
            this._popStreak=0; this._popCoughT=Math.round(1*_tps);
            this.stun=Math.max(this.stun||0,this._popCoughT);   // đứng khựng (không hiện sao choáng — xem _fakeStun)
            playSample('tg_snap',0.9);   // 1 tiếng rắc
          }
        } else this._popStreak=0;
        this._popLastShot=tick; }
    }
    // 🤤💧 DROOLING CAT: đi chậm, dãi nhỏ từ mồm xuống chân liên tục (nhanh dần, lâu thì thành dòng) — đọng thành vũng (xem _dl*).
    if(this.type==='droolingcat' && !this.dead && this.cooldown<=0){
      _dlDrip(this);   // không đánh, không tư thế đánh, không tiếng — chỉ nhỏ dãi
    }
    // mouth close timer
    if(this.type==='popcat'&&this.popcatMouthTimer>0){
      this.popcatMouthTimer--;
      if(this.popcatMouthTimer===0) this.popcatMouthOpen=false;
    }

    // GIGA CHAD: Wall-Slam punch

    // Wall slam bonus damage — check every frame if enemy was slammed (Gigachad + Grumpy Cat)
    if(this.type==='grumpycat' && e && e._slammed){
      const s=e.size;
      const hitLeft  = e.x-s<=1;
      const hitRight = e.x+s>=W-1;
      const hitTop   = e.y-s<=1;
      const hitBot   = e.y+s>=H-1;
      if(hitLeft||hitRight||hitTop||hitBot){
        // distance-based bonus: closer to 0 = max bonus
        const distWall = Math.min(
          e.x-s, W-(e.x+s), e.y-s, H-(e.y+s)
        );
        const _wallBase = (this._rageActive?100:60); // Grumpy: 60, RAGE 100
        const bonus = Math.round(_wallBase * (1 - Math.min(1, distWall/80)));
        if(bonus>0){
          e.takeDamage(bonus, this);
          (bonus<=50?playSample('hit_light',0.15):bonus<=150?playSample('hit_mid',0.3):playSample('hit_heavy',0.35));
          floatTexts.push({x:e.x,y:e.y-e.size-10,text:'WALL! +'+bonus,color:'#ff8800',life:40,big:true});
          // crack at wall
          const wallAng = hitLeft||hitRight
            ? (hitLeft ? 0 : Math.PI)
            : (hitTop ? Math.PI/2 : -Math.PI/2);
          airCracks.push({
            x: hitLeft?s:(hitRight?W-s:e.x),
            y: hitTop?s:(hitBot?H-s:e.y),
            angle: wallAng, life:30, maxLife:30,
            size: 110 + bonus*0.8,
            seed: Array.from({length:32},()=>Math.random())
          });
          const _gcVimg=getLibVfxImg('Effect_SmallHit_1_516x46');
          if(_gcVimg) playVFX(_gcVimg, hitLeft?0:(hitRight?W:e.x), hitTop?0:(hitBot?H:e.y), wallAng, e.size*4.4);
          addShake(10,12);
        }
        e._slammed = false;
      }
      // clear flag if nearly stopped
      if(Math.abs(e.vx)<1 && Math.abs(e.vy)<1) e._slammed=false;
    }

    // DOGE: bắn text meme (normal) hoặc cận chiến (buffed)
    if(this.type==='doge'){
      if(!this.dogeBuffed && this.cooldown<=0 && dist<340){
        const texts=['wow','such aim','very shoot','much dmg','amaze','plz','so fast','many hurt','much wow','very hit','so pain','many meme'];
        const txt=texts[Math.floor(Math.random()*texts.length)];
        const ang=Math.atan2(dy,dx);
        projectiles.push({x:this.x,y:this.y,
          vx:Math.cos(ang)*6,vy:Math.sin(ang)*6,
          team:this.team,dmg:40,size:20,color:'#f4a460',
          life:120,sniper:false,isDogeText:true,dogeWord:txt,owner:this,target:e // nhắm mục tiêu — bám theo địch thay vì bay thẳng
        });
        this.cooldown=81;
        if((this._dogeHitCount=(this._dogeHitCount||0)+1)>=5){ this._dogeHitCount=0; this._dogeTransform(); }   // 🐕 (anh 30/12) cứ TUNG CHIÊU là thanh biến hình lên 1 nấc, bắn vào con gì cũng tính (trước: chỉ đòn trúng meme chính)
        this.actionState='attack'; this.actionTimer=24; this.attackAvatarTimer=24;
        playSound('shoot');
      } else if(this.dogeBuffed && this._dgHaki && this.cooldown<=0 && touching){   // 🖤 haki: CHỈ ĐẤM (đổi luân phiên 2 ảnh đấm), 145 dame, tiếng đấm Buff Doge của phim
        this._dgPunchI=(this._dgPunchI||0)^1;
        e.takeDamage(DG_HAKI_DMG,this);
        for(const s of germanSoldiers){if(s.dead||s.hp<=0||s.team===this.team)continue;const sdx=s.x-this.x,sdy=s.y-this.y,sd=Math.sqrt(sdx*sdx+sdy*sdy)||1;if(sd<this.size+38+6){_dmgSoldier(s,DG_HAKI_DMG,'#1a1a24',this.x,this.y,undefined,undefined,this.team,this);}}
        _hitParticles(e.x,e.y,'#1a1a24',5,false,true); _hitParticles(e.x,e.y,'#c9d3ff',3,false,true);
        addShake(7,9);
        this._dgAtk=28; _dgFx({k:'hpunch', x:e.x, y:e.y, s:Math.max(e.size,30), a:Math.atan2(e.y-this.y,e.x-this.x), T:20});
        this.cooldown=30;
        this.actionState='attack'; this.actionTimer=28; this.attackAvatarTimer=28;
        playSample('cine_strongpunch',0.9);
      }
    }

    // ===== 🐱 LOOOONG CAT: RẮN SĂN MỒI — đuôi ghim góc, đầu săn địch, thân là tường (xem _lcTick) =====
    // (🐱 Long Cat: vệt thân + cắn + dồn ép chạy ở tầng thế giới — xem _lcTick/_lcSqueeze sau _bounceFighters; đặt ở đây thì hễ không có mục tiêu là vệt ngừng ghi → thân bị nối chéo)

    // ===== FLYING CAT: dual laser (Star Wars) =====
    // ⚠️ ĐÃ BỎ đòn laser đôi (Flying Cat làm lại: đánh bằng 3 vệ tinh, xem _fcSatTick). Giữ khối để dễ bật lại.
    if(false && this.type==='flyingcat' && this.cooldown<=0 && dist<320){
      const _fcAng = Math.atan2(dy, dx);
      const _fcSpd = 13;
      const _perpX = -Math.sin(_fcAng)*11;
      const _perpY =  Math.cos(_fcAng)*11;
      projectiles.push({x:this.x+_perpX, y:this.y+_perpY,
        vx:Math.cos(_fcAng)*_fcSpd, vy:Math.sin(_fcAng)*_fcSpd,
        team:this.team, owner:this, dmg:20, life:70, maxLife:70, size:5,
        color:'#ff1744', isEnergy:true});
      projectiles.push({x:this.x-_perpX, y:this.y-_perpY,
        vx:Math.cos(_fcAng)*_fcSpd, vy:Math.sin(_fcAng)*_fcSpd,
        team:this.team, owner:this, dmg:20, life:70, maxLife:70, size:5,
        color:'#ff1744', isEnergy:true});
      playSample('flyingcat_laser', 0.8);
      spawnParticles(this.x, this.y, '#ff1744', 4, false, true);
      this.cooldown = 33; // tốc bắn gốc x1.8 (60/1.8)
      this.actionState='attack'; this.actionTimer=20; this.attackAvatarTimer=20;
    }

    // ===== ALIEN CAT: đánh thường bằng súng laze — tầm TOÀN BẢN ĐỒ =====
    // 👁️ MR. FOLK: KHÔNG còn súng laze nữa — chiếu 2 tia laze VÀNG thẳng từ 2 con mắt vào mục tiêu ở CỰ LY
    // TẦM TRUNG. Cơ chế khoá mục tiêu + tích dame theo thời gian giữ cự ly lấy y nguyên của henrry13devotina
    // bên Commenter Battle (10 dmg mỗi nhịp, mỗi giây giữ được tia thì +20), chỉ khác tầm tính theo MELEE:
    // gần nhất = đúng tầm cận chiến, xa nhất = gấp 2.24 lần tầm đó; lệch ra ngoài là mất khoá, dame tích reset.
    if(this.type==='aliencat' && !this.dead){
      const _mfMelee=this.size+(e?e.size:40)+MELEE_REACH;
      // mốc x4 ban đầu → giảm 30% → giảm tiếp 20% = x2.24 → (2026-09-19) size +15% (43→49.5) làm _mfMelee dài ra,
      // rồi giảm tầm thêm 10%: tầm xa thực tế 339.5 → 305.6 (tính với địch cỡ 44, 1vs1) ⇒ hệ số 1.89
      // (2026-09-22) +15% tầm theo yêu cầu: 1.89 × 1.15 = 2.17
      const _mfMin=_mfMelee, _mfMax=_mfMelee*2.17;
      let _mfT=this._mfTarget;
      if(_mfT && (_mfT.dead || (_mfT.hp!==undefined && _mfT.hp<=0))) _mfT=null;
      if(_mfT){ const _d=Math.hypot(_mfT.x-this.x,_mfT.y-this.y); if(_d<_mfMin || _d>_mfMax) _mfT=null; }
      if(!_mfT){
        let _best=null,_bd=Infinity;
        for(const o of [...fighters, ..._summonFoes(this.team)]){   // 👥 cả quân triệu hồi có máu
          if(o===this||o.team===this.team||o.dead) continue;
          const _d=Math.hypot(o.x-this.x,o.y-this.y);
          if(_d>=_mfMin && _d<=_mfMax && _d<_bd){ _best=o; _bd=_d; }
        }
        if(_best){ _mfT=_best; this._mfRangeT=0; }
      }
      this._mfTarget=_mfT;
      // 🔊 tia laze là chùm sáng LIÊN TỤC chứ không phải từng viên đạn → tiếng cũng phải LOOP suốt lúc còn
      // khoá, tắt hẳn ngay khi mất khoá (xem thêm _stopFighterSfx: chết/thoát trận cũng tự tắt).
      if(_mfT){
        if(!this._mfLaserSfx){
          this._mfLaserSfx = AUDIO_SAMPLES['mf_laser']?.cloneNode() || null;
          if(this._mfLaserSfx){ this._mfLaserSfx.loop=true; this._mfLaserSfx.volume=0.45; _mixRoute(this._mfLaserSfx); }
        }
        if(this._mfLaserSfx && this._mfLaserSfx.paused) this._mfLaserSfx.play().catch(()=>{});
      } else if(this._mfLaserSfx && !this._mfLaserSfx.paused){
        // chỉ TẠM DỪNG chứ không huỷ thẻ audio: huỷ rồi tạo lại thì lần khoá sau phải giải mã lại từ đầu,
        // tiếng vào trễ mất mấy phần mười giây. Dọn hẳn để ở _stopFighterSfx (chết / thoát trận).
        try{ this._mfLaserSfx.pause(); }catch(e){}
      }
      if(!_mfT) this._mfRangeT=0;
      else {
        this._mfRangeT=(this._mfRangeT||0)+1;
        this._mfHitCD=Math.max(0,(this._mfHitCD||0)-1);
        if(this._mfHitCD<=0){
          { const _md=10+20*Math.floor(this._mfRangeT/60); if(fighters.includes(_mfT)) _mfT.takeDamage(_md, this); else _summonTakeDamage(_mfT, _md, this); }
          this._mfHitCD=18;
        }
        this.actionState='attack'; this.actionTimer=10; this.attackAvatarTimer=10;
      }
    }

    // ===== ALIEN CAT: cứ 8s triệu hồi 1 đĩa bay từ mép sàn, bay tới trên đầu địch gần nhất rồi hút lên xoay 2s =====
    if(this.type==='aliencat' && !this.dead){
      if(this._acUfoCD===undefined) this._acUfoCD=180; // 3s đầu trận đã có đĩa bay đầu tiên, khỏi chờ đủ 8s
      this._acUfoCD--;
      if(this._acUfoCD<=0 && !alienUfos.some(u=>u.owner===this)){
        const _acTarget=e;
        // bay vào từ đúng mép sàn GẦN mục tiêu nhất (trái/phải theo vị trí mục tiêu so với tâm sàn)
        const _acFromX = _acTarget.x < W/2 ? -70 : W+70;
        const _acFromY = Math.max(70, Math.min(H-70, _acTarget.y-90+Math.random()*40));
        // 🔊 tiếng UFO phát SUỐT từ lúc xuất hiện tới khi biến mất — loop sẵn phòng khi bài nhạc ngắn hơn cả vòng đời đĩa bay,
        // dừng hẳn (không chỉ tạm ngưng) đúng lúc đĩa bay bị xoá khỏi mảng, xem chỗ alienUfos.splice() ở dưới
        const _acSnd = AUDIO_SAMPLES['ac_ufo_illuminati']?.cloneNode();
        if(_acSnd){ _acSnd.loop=true; _acSnd.volume=0.7; _registerBgMusic(_acSnd,0.7); _mixRoute(_acSnd); _acSnd.play().catch(()=>{}); }
        alienUfos.push({
          owner:this, team:this.team, target:_acTarget,
          x:_acFromX, y:_acFromY, state:'in', t:0,
          hoverX:_acTarget.x, hoverY:Math.max(50,_acTarget.y-_acTarget.size-46),
          sound:_acSnd,
        });
        this._acUfoCD=480; // 8s cho lượt kế tiếp
      }
    }


    // ===== SAD CAT: bắn nước mắt khi không đang kêu than =====



    // ===== KNIFE CAT =====
    if(this.type==='knifecat' && !this.dead){
      this._knifeCD = Math.max(0, this._knifeCD - 1);
      // Only throw if no boomerang from this fighter is active
      const _hasBoomerang = knifeBoomerangs.some(b => b.owner === this);
      if(this._knifeCD <= 0 && !_hasBoomerang && dist < 380){
        const _kAng = Math.atan2(dy, dx);
        // Curved arc: perpendicular offset so knife curves around enemy
        const _side = this.team === 0 ? 1 : -1;
        knifeBoomerangs.push({
          x: this.x, y: this.y,
          vx: Math.cos(_kAng)*6.6*KC_KNIFE_SPD, vy: Math.sin(_kAng)*6.6*KC_KNIFE_SPD,
          angle: _kAng, spin: 0,
          owner: this,
          team: this.team,
          size: 86,
          life: Math.round(140/KC_KNIFE_SPD), maxLife: Math.round(140/KC_KNIFE_SPD), // bay nhanh hơn → hết vòng sớm hơn, tầm lia giữ nguyên
          returning: false,
          hitTickCD: 0,           // damage tick cooldown
          _curveDir: _side,       // which way to curve
          _curveStr: 0.13*KC_KNIFE_SPD*KC_KNIFE_SPD,   // curve strength — wide arc (×tốc² để vòng cung giữ nguyên độ rộng)
        });
        playSample('wg_blade_throw', 0.7);   // 🔪 tiếng ném lưỡi (dùng chung với kiếm bay của The Unknown Guy)
        this._knifeCD = 110;     // ~1.8s CD (throw → wait for return)
        this.actionState='attack'; this.actionTimer=20; this.attackAvatarTimer=9999; // hold attack pose until knife returns
      }
    }

    // ===== CATVADER =====
    if(this.type==='catvader' && !this.dead){
      if(!this._cvDrawn){
        // rút lightsaber luôn lúc vào trận: đóng băng 1s, giữ tư thế + phát sound CÙNG LÚC, lưỡi kiếm bung dần ra từ chuôi
        this._cvDrawCD=Math.max(0,(this._cvDrawCD||18)-1); // 0.3s đầu trận
        if(this._cvDrawCD<=0){
          this._cvDrawn=true;
          this._cvIgniteT=60; // 1s — lưỡi kiếm bung dần ra từ chuôi (xem draw())
          battleFreezeTimer=Math.max(battleFreezeTimer,60); // 1s đóng băng
          this.vx=0; this.vy=0;
          this.actionState='attack'; this.actionTimer=60; this.skill1AvatarTimer=60; // giữ tư thế rút kiếm suốt 1s
          spawnParticles(this.x,this.y,'#e53935',12,false,true);
          addShake(5,8);
          playPrioritySample('lightsaber_on', 0.85, 1, 1); // sound rút kiếm — phát ngay, cùng lúc với đóng băng
        }
      }
      // 🫁 tiếng thở đặc trưng — ngẫu nhiên, ~5-10s/lần
      if(this._cvBreatheCD===undefined) this._cvBreatheCD=300+Math.random()*300;
      this._cvBreatheCD--;
      if(this._cvBreatheCD<=0){
        playSample('catvader_breathe', 0.8);
        this._cvBreatheCD=300+Math.random()*300; // 5-10s (300-600 frame)
      }
    }
    // ⚔️ CATVADER: lightsaber lơ lửng sau lưng — ĐỊCH GẦN (touching) → chém melee tại chỗ 80 dame;
    // ĐỊCH XA tầm melee → kiếm tự tách ra bay tới chém 60 dame + 40% chảy máu (không cộng dồn, DOT 4s tỉ lệ tốc độ di chuyển) rồi bay về.
    // CD DÙNG CHUNG cho cả 2 dạng đòn. PLACEHOLDER tự vẽ (xem draw()) — chờ ảnh thật để thay.
    // CHỜ hết hoạt cảnh rút kiếm (_cvIgniteT) mới bắt đầu — không thì cùng 1 frame vừa set _cvDrawn=true đã rơi thẳng xuống đây, tạo ra 2 thanh kiếm chồng nhau
    if(this.type==='catvader' && !this.dead && this._cvDrawn && !(this._cvIgniteT>0)){
      if(this._cvSaberState===undefined){ this._cvSaberState='idle'; this._cvRangedCD=0; this._cvMeleeCD=0; }
      const _fd=Math.sqrt(dx*dx+dy*dy)||1, _bx=dx/_fd, _by=dy/_fd; // hướng TRƯỚC MẶT = hướng về phía địch
      const _idleX=this.x+_bx*this.size*0.95, _idleY=this.y+_by*this.size*0.4-this.size*0.15;
      if(this._cvSaberState==='idle'){
        // 🗡️ đòn melee vừa chém xong → kiếm lao nhẹ về phía địch rồi rút lại (10 frame), không thì đứng yên tại vị trí idle
        this._cvMeleeLungeT=Math.max(0,(this._cvMeleeLungeT||0)-1);
        const _lungeP=this._cvMeleeLungeT/10;
        this._cvSaberX=_idleX+_bx*this.size*0.6*_lungeP; this._cvSaberY=_idleY+_by*this.size*0.6*_lungeP;
        this._cvSabOx=this._cvSaberX-this.x; this._cvSabOy=this._cvSaberY-this.y;   // kiếm cầm tay = vị trí SO VỚI THÂN → choáng / bị đẩy / nhảy mừng thắng kiếm vẫn đi theo
        this._cvSaberAngle=Math.atan2(_by,_bx)+Math.sin(Date.now()/450)*0.35; // lơ lửng đung đưa nhẹ
        if((this._cvSwingT||0)>0){ const _p=1-(--this._cvSwingT)/12, _e=_p*_p*(3-2*_p); this._cvSaberAngle=Math.atan2(_by,_bx)+(this._cvSwingSide||1)*(1.35-2.7*_e); }   // vung 1 nhát rộng ~150°
        this._cvMeleeCD=Math.max(0,(this._cvMeleeCD||0)-1);
        this._cvRangedCD=Math.max(0,(this._cvRangedCD||0)-1);
        if(e && !e.dead && e.hp>0){
          const _cvTouch = dist < (this.size + e.size + MELEE_REACH);
          if(_cvTouch && this._cvMeleeCD<=0){
            // ── MELEE: ĐỘC LẬP hoàn toàn với phi kiếm, tốc đánh y hệt Ninja Cat (1.5 AS = 40 frame), chém tại chỗ + lao nhẹ tới trước ──
            e.takeDamage(80,this,false,false,'','Blood Batch 1_Sprite');
            _hitParticles(e.x,e.y,'#e53935',5);
            this._cvSwingT=12; this._cvSwingSide=-(this._cvSwingSide||1);   // vung kiếm quét qua (luân phiên 2 chiều)
            _cvClash(e.x-_bx*e.size*0.55, e.y-_by*e.size*0.55, Math.atan2(-_by,-_bx), this.size);
            const _cvSounds=['lightsaber_whoosh_01','lightsaber_clash_06'];
            playSample(_cvSounds[Math.floor(Math.random()*_cvSounds.length)], 0.9); // +20% volume — bỏ 'ultimate_charge_2' khỏi pool, đó là sound charge CHUNG của mọi ultimate, lẫn vào đây nghe như bị lặp tiếng ult
            this.actionState='attack'; this.actionTimer=16; this.skill2AvatarTimer=16;
            this._cvMeleeCD=40; // 1.5 AS y hệt Ninja Cat
            this._cvMeleeLungeT=10; // lao nhẹ về phía địch rồi rút lại
          } else if(!_cvTouch && this._cvRangedCD<=0){
            // ── PHI KIẾM: ĐỘC LẬP, CD RIÊNG 4s, chỉ bắn khi địch NGOÀI tầm melee ──
            this._cvSaberState='out'; this._cvSaberTarget=e;
            this.skill2AvatarTimer=20; // tư thế phi kiếm
          }
        }
      }
      // state 'out'/'back' giờ chạy ĐỘC LẬP mỗi frame trong _cvSaberFlightTick() (gọi từ update(), không bị khựng khi Catvader choáng)
    }

    // ===== 🥷 NINJA CAT: địch ĐỨNG GẦN (tầm melee chuẩn) → rút kiếm Kusanagi chém; địch Ở XA → ném kunai. 2 CD riêng. =====
    if(this.type==='ninjacat' && !this.dead && !this._njGen && e && !e.dead && e.hp>0){
      this._njMeleeCD=Math.max(0,(this._njMeleeCD||0)-1); this._njKunaiCD=Math.max(0,(this._njKunaiCD||0)-1);
      if(touching){ if(this._njMeleeCD<=0) _njSlash(this,e); }
      else if(this._njKunaiCD<=0) _njThrow(this,e);
    }
    // ===== 🦫 SAIYAN MARMOT: chạm là xô (Super Saiyan: khựng 0.5s rồi bắn thẳng vào tường) =====
    if(this.type==='saiyanmarmot' && !this.dead && e && !e.dead && e.hp>0) _mmAttack(this,e,touching);

    // ===== 🐕 BIBILABU (làm lại 27/11): còn dao thì chém 60 / 1s — dấu cáo + chặn khiên ở _bbTick / _bbBlock =====
    if(this.type==='bibilabu' && !this.dead){
      if(e && !e.dead && e.hp>0) _bbMelee(this,e,dist);
    }

    // ===== 🔧 MECHANIC CAT: hòm đồ thả dù, cứ ĐÚNG MỖI 5s lại thử rơi 1 hòm mới vào 1 góc còn trống — HOÀN TOÀN ĐỘC LẬP
    // với việc các hòm trước đã được kích hoạt hay chưa (không còn kiểu "phải xong hòm cũ mới đếm giờ hòm mới" như trước,
    // đúng theo yêu cầu "trừ khi full 4 góc còn đâu vẫn ra chứ"). Có thể có NHIỀU hòm cùng lúc đang chờ kích hoạt ở nhiều góc
    // khác nhau — mỗi hòm là 1 phần tử độc lập trong mảng _mcPendingCrates, chỉ bỏ qua 1 lượt rơi khi CẢ 4 góc đều đã bận
    // (có hòm đang chờ HOẶC có ụ súng đang hoạt động ngay tại đó), lượt kế tiếp vẫn cứ đúng 5s sau lại tự thử tiếp.
    // Ụ súng KHÔNG có HP riêng (giống móc câu Bat Cat) — chỉ là trạng thái/hình vẽ gắn trên Mechanic Cat, không phải object riêng.
    if(this.type==='mechaniccat' && !this.dead) _gdTick(this);   // 🤖 lắp Gundam kiểu Super Sentai
    if(MC_OLD_TURRETS && this.type==='mechaniccat' && !this.dead){
      if(!this._mcPendingCrates) this._mcPendingCrates=[];
      if(this._mcNextCrateAt===undefined) this._mcNextCrateAt=1; // hòm đầu tiên rơi gần như ngay lúc vào trận
      this._mcNextCrateAt--;
      if(this._mcNextCrateAt<=0){
        this._mcNextCrateAt=300; // LUÔN đặt lại đúng 5s cho lượt thử tiếp theo, bất kể lượt này có rơi được hòm hay không
        // 📍 hòm chỉ rơi đúng 1 trong 4 GÓC VUÔNG của sàn, thân ụ súng nép SÁT vào đúng góc (gần mép thật cả 2 trục X/Y đều xa tâm gần bằng nhau)
        // → góc chĩa mặc định ra đúng chéo 45° vào giữa sân, KHÔNG bị lệch ngang đọc nhầm thành "gắn cạnh trái/phải" như bản trước (khi trục Y để quá gần tâm).
        const _mcCorners=[
          {x:W*0.06, y:H*0.05}, {x:W*0.94, y:H*0.05}, // 2 góc trên
          {x:W*0.06, y:H*0.96}, {x:W*0.94, y:H*0.96}, // 2 góc dưới
        ];
        // né góc nào đang có sẵn ụ súng HOẶC đang có hòm khác chờ sẵn rồi — hòm mới chỉ rơi vào góc còn trống hẳn
        const _mcOccupied=new Set([
          ...(this._mcTurrets||[]).map(t=>t.x+','+t.y),
          ...this._mcPendingCrates.map(c=>c.x+','+c.y),
        ]);
        const _mcFreeCorners=_mcCorners.filter(c=>!_mcOccupied.has(c.x+','+c.y));
        if(_mcFreeCorners.length){ // cả 4 góc đều bận thì bỏ qua đúng lượt này, 5s sau tự thử lại
          const _mcCorner=_mcFreeCorners[Math.floor(Math.random()*_mcFreeCorners.length)];
          this._mcPendingCrates.push({
            x:_mcCorner.x, y:_mcCorner.y,
            atTop:_mcCorner.y<H/2, // góc trên → thân ụ súng phải lật dọc để nép vào cạnh trên (xem chỗ vẽ Base + _mcMount)
            // hướng "chính diện" mặc định CHÉO vào giữa sân (góc thật từ tâm arena tới góc hòm rơi) — đối xứng cả 2 trục nên luôn ra đúng ~45°
            forwardAngle: Math.atan2(H/2-_mcCorner.y, W/2-_mcCorner.x), // ụ súng chỉ xoay lệch tối đa ±90° quanh hướng này (tổng cung 180°), không quay ngược ra sau
            dropTimer:78, // 1.3s rơi dù xuống
            wasAtCrate:false,
          });
        }
      }
      // từng hòm ĐANG CHỜ chạy hoàn toàn ĐỘC LẬP: rơi dù xong thì đứng chờ tới khi địch (hoặc vật triệu hồi của địch) đi vào vùng rada quanh nó
      for(let _pci=this._mcPendingCrates.length-1;_pci>=0;_pci--){
        const _pc=this._mcPendingCrates[_pci];
        if(_pc.dropTimer>0){ _pc.dropTimer--; continue; }
        let _mcAtCrate=false;
        for(const f of fighters){
          if(f.team===this.team||f.dead) continue;
          // 📡 CHẠM VÀNH LÀ ĂN: tính theo MÉP THÂN chứ không phải tâm. Trước đây đo tâm-tới-tâm nên
          //    con meme phải lấn sâu thêm đúng một bán kính thân mình mới kích hoạt — vùng ăn thật NHỎ HƠN
          //    hẳn vòng radar đang vẽ ra.
          { const _rr=MC_RADAR_R+(f.size||0);
            if((f.x-_pc.x)**2+(f.y-_pc.y)**2 < _rr*_rr){ _mcAtCrate=true; break; } }
        }
        if(!_mcAtCrate){
          outerMcRadar: for(const _arr of _hpSummonArrays()){
            for(const s of _arr){
              if(s.team===this.team||s.dead||s.hp<=0) continue;
              { const _rr=MC_RADAR_R+(s.size||0);
                if((s.x-_pc.x)**2+(s.y-_pc.y)**2 < _rr*_rr){ _mcAtCrate=true; break outerMcRadar; } }
            }
          }
        }
        if(_mcAtCrate && !_pc.wasAtCrate){
          // "túi xáo bài" (shuffle bag): đảm bảo đúng 25% mỗi loại và KHÔNG lặp lại loại nào cho tới khi cả 4 loại đã xuất hiện đủ hết 1 lượt trong trận
          if(!this._mcTypeBag || this._mcTypeBag.length===0){
            this._mcTypeBag=[1,3,4,5];
            for(let _si=this._mcTypeBag.length-1;_si>0;_si--){
              const _sj=Math.floor(Math.random()*(_si+1));
              const _tmp=this._mcTypeBag[_si]; this._mcTypeBag[_si]=this._mcTypeBag[_sj]; this._mcTypeBag[_sj]=_tmp;
            }
          }
          if(!this._mcTurrets) this._mcTurrets=[];
          this._mcTurrets.push({
            x:_pc.x, y:_pc.y, atTop:_pc.atTop, forwardAngle:_pc.forwardAngle,
            aimAngle:_pc.forwardAngle, fireCD:0, type:this._mcTypeBag.pop(), armTimer:480,
            revealDelay:60, powerUpTimer:0, poofTimer:90, muzzleFlash:0,
          });
          // 🔊 hòm tự lắp KHÔNG còn gắn với việc Mechanic Cat đứng yên tại chỗ nữa (nó chỉ di chuyển bình thường,
          // có thể đang ở tận đâu đó khác trên sàn) — tiếng "đang chế tạo" giờ chỉ phát 1 lần ngắn tại đúng chỗ hòm, không loop nữa
          const _mcCraftSfx = AUDIO_SAMPLES['mc_sfx_craft']?.cloneNode();
          if(_mcCraftSfx){ _mcCraftSfx.volume=0.8; _mixRoute(_mcCraftSfx); _mcCraftSfx.play().catch(()=>{}); }
          spawnParticles(_pc.x,_pc.y,'#90a4ae',8);
          addShake(3,5);
          this._mcPendingCrates.splice(_pci,1); // hòm đã dùng xong (đã hoá thành ụ súng riêng ở trên) — xoá khỏi danh sách chờ, không đụng các hòm/ụ khác
          continue;
        }
        _pc.wasAtCrate=_mcAtCrate;
      }

      // ===== từng Ụ SÚNG trong mảng _mcTurrets: reveal/power-up/nhắm/bắn/hết hạn — mỗi ụ chạy ĐỘC LẬP hoàn toàn với các ụ khác =====
      if(this._mcTurrets && this._mcTurrets.length){
        const _mcDefs = {
          1:{dmg:65,  cd:97,  range:9999}, // railgun: 1 viên xuyên, chậm, dame cao — tầm toàn map
          // ⚠️ 10 → 65: đạn xuyên xưa nay KHÔNG có danh sách "đã trúng ai" nên mỗi viên gây dame lại mỗi khung
          //    hình nó còn chồng lên địch (đo thực tế: railgun 6.4 khung, laser 5.29 khung → thực nhận ~64 và ~53).
          //    Nay mỗi mục tiêu chỉ ăn 1 lần, nên nâng dame/phát lên đúng mức cũ để sức mạnh không đổi.
          3:{dmg:10,  cd:9,   range:9999}, // machine gun: bắn liên thanh, tốc bắn rất nhanh — tầm toàn map
          4:{dmg:150, cd:126, range:9999}, // missile: chậm, dame rất cao, nổ to — tầm toàn map
          5:{dmg:55,  cd:31,  range:9999}, // laser: xuyên thẳng toàn bộ địch trên đường bay — tầm toàn map (10 → 55, xem ghi chú railgun)
        };
        for(let _ti=this._mcTurrets.length-1;_ti>=0;_ti--){
          const _t=this._mcTurrets[_ti];
          if(_t.poofTimer>0) _t.poofTimer--;
          if(_t.revealDelay>0){
            _t.revealDelay--;
            if(_t.revealDelay<=0){
              _t.powerUpTimer=30; // 0.5s cuối: súng lộ ra, cúi đầu rồi ngẩng lên đúng góc nhắm
              spawnParticles(_t.x,_t.y,'#90a4ae',10,false,true);
            }
          }
          if(_t.powerUpTimer>0) _t.powerUpTimer--;
          // đã lắp xong, đang đếm ngược 8s tồn tại — hết giờ thì biến mất, KHÔNG ảnh hưởng gì tới các ụ súng khác đang chạy song song
          _t.armTimer=Math.max(0,_t.armTimer-1);
          if(_t.armTimer<=0){
            spawnParticles(_t.x,_t.y,'#78909c',12,false,true);
            addShake(3,5);
            this._mcTurrets.splice(_ti,1);
            continue;
          }
          if(_t.revealDelay<=0 && _t.powerUpTimer<=0){
            // ⚠️ QUAN TRỌNG: mọi phép ngắm phải tính từ KHỚP XOAY CỦA NÒNG (_mcPivot), KHÔNG phải từ chân đế (_t.x,_t.y).
            // Nòng dài ~95px nên đầu nòng cách chân đế rất xa: nếu ngắm từ chân đế thì đạn bay ra từ đầu nòng
            // sẽ TRƯỢT HẲN mọi mục tiêu đứng gần ụ súng (lính/tượng/dao triệu hồi hay bị trượt kiểu này).
            const _mcMtAim=_mcMount(_t.type,_t.x,_t.y,MC_BASE_IMGS[_t.type],_t.atTop);
            const _mcMirrorAim = !_t.atTop && _t.x<W/2;
            const _mcPivot = _mcMirrorAim ? {x:2*_t.x-_mcMtAim.x, y:_mcMtAim.y, baseW:_mcMtAim.baseW} : _mcMtAim;
            const _mcPx=_mcPivot.x, _mcPy=_mcPivot.y;
            // nhắm theo địch GẦN NHẤT tính từ khớp nòng của ụ súng này — chỉ xoay được tối đa ±90° quanh hướng chính diện riêng của nó
            const _mcFwd=_t.forwardAngle;
            let _mcTarget=null, _mcTBest=Infinity;
            for(const f of fighters){
              if(f.team===this.team||f.dead) continue;
              const _fdx=f.x-_mcPx, _fdy=f.y-_mcPy;
              let _fAng=Math.atan2(_fdy,_fdx)-_mcFwd;
              while(_fAng>Math.PI) _fAng-=Math.PI*2; while(_fAng<-Math.PI) _fAng+=Math.PI*2;
              if(Math.abs(_fAng)>Math.PI/2+0.05) continue; // ngoài cung 180° trước mặt, ụ súng không xoay tới được
              const d=_fdx*_fdx+_fdy*_fdy;
              if(d<_mcTBest){ _mcTBest=d; _mcTarget=f; }
            }
            // ụ súng bắn TẤT CẢ mọi thứ có máu ở gần — kể cả đơn vị triệu hồi (lính Commander/Đức, Doge Knight, tượng Mewing, Capybara Dao)
            for(const _arr of _hpSummonArrays()){
              for(const s of _arr){
                if(s.team===this.team||s.dead||s.hp<=0) continue;
                const _sdx=s.x-_mcPx, _sdy=s.y-_mcPy;
                let _sAng=Math.atan2(_sdy,_sdx)-_mcFwd;
                while(_sAng>Math.PI) _sAng-=Math.PI*2; while(_sAng<-Math.PI) _sAng+=Math.PI*2;
                if(Math.abs(_sAng)>Math.PI/2+0.05) continue;
                const d=_sdx*_sdx+_sdy*_sdy;
                if(d<_mcTBest){ _mcTBest=d; _mcTarget=s; }
              }
            }
            if(_mcTarget){
              const _mtdx=_mcTarget.x-_mcPx, _mtdy=_mcTarget.y-_mcPy, _mtDist=Math.sqrt(_mtdx*_mtdx+_mtdy*_mtdy)||1;
              let _mcTargetAng=Math.atan2(_mtdy,_mtdx);
              let _fwdDelta=_mcTargetAng-_mcFwd;
              while(_fwdDelta>Math.PI) _fwdDelta-=Math.PI*2; while(_fwdDelta<-Math.PI) _fwdDelta+=Math.PI*2;
              _fwdDelta=Math.max(-Math.PI/2,Math.min(Math.PI/2,_fwdDelta));
              _mcTargetAng=_mcFwd+_fwdDelta;
              let _da=_mcTargetAng-_t.aimAngle;
              while(_da>Math.PI) _da-=Math.PI*2; while(_da<-Math.PI) _da+=Math.PI*2;
              _t.aimAngle=_t.aimAngle+_da*0.18; // xoay mượt về phía địch, không giật cứng
              _t.fireCD=Math.max(0,_t.fireCD-1);
              const _mcD=_mcDefs[_t.type];
              if(_mcD && _t.fireCD<=0 && _mtDist<_mcD.range){
                _t.fireCD=_mcD.cd;
                _t.muzzleFlash=8;
                const _mcTImg=MC_TOP_IMGS[_t.type];
                const _mcTopHReal=MC_TOP_H*(MC_TOP_H_MUL[_t.type]||1);
                const _mcTopW=_mcTopHReal*(_mcTImg&&_mcTImg.naturalWidth?(_mcTImg.naturalWidth/_mcTImg.naturalHeight):3);
                const _mcMz=_mcMuzzlePoint(_t.type,_mcPivot,_t.aimAngle,_mcTopW,_mcTopHReal,_mcMirrorAim);
                const _fx=_mcMz.x, _fy=_mcMz.y;
                // đường đạn tính lại từ ĐÚNG ĐẦU NÒNG tới mục tiêu (không dùng thẳng góc nòng) → mục tiêu đứng
                // sát ngay ụ súng vẫn ăn đạn. Lệch tối đa 0.35 rad so với hướng nòng để nhìn vẫn khớp với khẩu súng.
                let _shotAng=Math.atan2(_mcTarget.y-_fy, _mcTarget.x-_fx);
                { let _sd=_shotAng-_t.aimAngle;
                  while(_sd>Math.PI) _sd-=Math.PI*2; while(_sd<-Math.PI) _sd+=Math.PI*2;
                  _shotAng=_t.aimAngle+Math.max(-0.35,Math.min(0.35,_sd)); }
                if(_t.type===1){
                  projectiles.push({x:_fx,y:_fy,vx:Math.cos(_shotAng)*14,vy:Math.sin(_shotAng)*14,team:this.team,owner:this,dmg:_mcD.dmg,size:11,color:'#b0bec5',life:80,sniper:true,isMcRail:true});
                  playSample('mc_sfx_railgun',0.8);
                } else if(_t.type===3){
                  const spN=(Math.random()-0.5)*0.07;
                  projectiles.push({x:_fx,y:_fy,vx:Math.cos(_shotAng+spN)*11,vy:Math.sin(_shotAng+spN)*11,team:this.team,owner:this,dmg:_mcD.dmg,size:4,color:'#fff59d',life:40,sniper:false,isMcBullet:true});
                  playSample('mc_sfx_machinegun',0.5);
                } else if(_t.type===4){
                  projectiles.push({x:_fx,y:_fy,vx:Math.cos(_shotAng)*6,vy:Math.sin(_shotAng)*6,team:this.team,owner:this,dmg:_mcD.dmg,size:10,color:'#ff7043',life:100,sniper:false,isMcMissile:true,_homingTarget:_mcTarget});
                  playSample('mc_sfx_missile',0.7);
                } else if(_t.type===5){
                  projectiles.push({x:_fx,y:_fy,vx:Math.cos(_shotAng)*16,vy:Math.sin(_shotAng)*16,team:this.team,owner:this,dmg:_mcD.dmg,size:5,color:'#00e676',life:60,sniper:true,isMcLaser:true});
                  playSample('mc_sfx_laser',0.6);
                }
                addShake(2,3);
              }
            }
          }
          if(_t.muzzleFlash>0) _t.muzzleFlash--;
        }
      }
    }

    // ===== 🟨 RUBIK CAT: cứ 2.5s xoay ngẫu nhiên 1/6 mặt (trùng mặt cũ +15% tỉ lệ ra mặt còn thiếu, cộng dồn) — đủ 6 mặt → hố đen thắng luôn =====
    if(this.type==='rubikcat' && !this.dead){

      if(this._rbCollected===undefined){
        this._rbCollected=[false,false,false,false,false,false]; // 0=trắng 1=vàng 2=đỏ 3=lam 4=lục 5=tím
        this._rbBonusStack=0;
        this._rbChargeTimer=150; // 2.5s/vòng xoay
        this._rbFinisherPhase=null;
      }
      if(!this._rbFinisherPhase){
       if((this._rbRestTimer||0)>0){
        this._rbRestTimer--; // nghỉ 0.5s sau khi vừa xoay xong, chưa tụ vòng lại ngay
       } else {
        this._rbChargeTimer=Math.max(0,(this._rbChargeTimer===undefined?150:this._rbChargeTimer)-1);
        if(this._rbChargeTimer<=0){
          const _RB_W=[1,1,1,1,1,1];
          for(let i=0;i<6;i++){ if(!this._rbCollected[i]) _RB_W[i]=1+this._rbBonusStack*0.15; }
          const _totalW=_RB_W.reduce((a,b)=>a+b,0);
          let _r=Math.random()*_totalW, _picked=5;
          for(let i=0;i<6;i++){ _r-=_RB_W[i]; if(_r<=0){ _picked=i; break; } }
          const _isNew=!this._rbCollected[_picked];
          if(_isNew){ this._rbCollected[_picked]=true; this._rbBonusStack=0; }
          else { this._rbBonusStack++; }
          // xoay trúng màu nào thì cả khối rubik đổi hẳn thành màu đó (thay vì nhấp nháy ngẫu nhiên từng ô) — giữ 1 nhịp rồi mới cho vòng sóng nổ ra
          this._rbRevealColor=_picked; this._rbRevealTimer=26; _rbBurst(this,_picked);   // 💥 văng chùm khối nhỏ cùng màu
          this._rbRingQueue=(this._rbRingQueue||[]);
          if(_picked===5){ this._rbRingQueue.push(5,5,5); } // tím: 3 vòng liên tiếp
          else { this._rbRingQueue.push(_picked); }
          this._rbChargeTimer=150;
          this._rbRestTimer=30; // nghỉ 0.5s trước khi tụ vòng cho lượt xoay kế tiếp
          if(_isNew && this._rbCollected.every(c=>c)){
            this._rbFinisherPhase='windup'; this._rbFinisherTimer=90; // 1.5s tụ + 1.5s hút xoáy thu nhỏ = đúng 3s tổng (xem _rbFinisherTick)
            // 🧹 DỌN vòng sóng đang bay + hàng chờ NGAY tại đây. Cả khối cập nhật vòng sóng nằm trong `if(!this._rbFinisherPhase)`
            // nên từ giây phút này nó không chạy nữa: vòng nào đang dở sẽ ĐỨNG YÊN mãi ở bán kính lúc đó, mà draw() thì vẫn vẽ
            // → mấy ô vuông màu dính chặt vào người Rubik Cat suốt phần còn lại của trận (đúng lỗi đã gặp).
            this._rbRingActive=null; this._rbRingQueue=[]; this._rbRingLaunchCD=0;
            // hố đen hiện ngay TẠI VỊ TRÍ ĐỊCH (không phải chỗ Rubik Cat) — chốt cứng toạ độ world lúc kích hoạt, dùng chung cho cả windup lẫn pha xoáy hút
            this._rbFinisherX = e ? e.x : this.x;
            this._rbFinisherY = e ? e.y : this.y;
            // đóng băng toàn màn hình trong đúng 3s (180 tick) khớp với thời lượng cả chuỗi hố đen — mọi fighter khác đứng im, chỉ hố đen tự chạy tiếp (xem _rbFinisherTick)
            battleFreezeTimer=Math.max(battleFreezeTimer,180);
            playSample('blackhole',0.9);
            addShake(8,14);
          }
        }
       }
      }
      // hàng chờ vòng sóng màu (tím = 3 vòng cách nhau 1 nhịp ngắn)
      if(!this._rbRingActive && (this._rbRingQueue||[]).length>0 && (this._rbRingLaunchCD||0)<=0){
        const _col=this._rbRingQueue.shift();
        this._rbRingActive={color:_col, radius:0};
        this._rbRingLaunchCD=16;
        _playSpellSound(0.6); // đổi từ tiếng đấm (punch2) sang tiếng cast phép chung của mấy char phù thuỷ, hợp với vòng sóng AOE hơn
      }
      if((this._rbRingLaunchCD||0)>0) this._rbRingLaunchCD--;
      if((this._rbRevealTimer||0)>0) this._rbRevealTimer--;
      if(this._rbRingActive){
        const _ring=this._rbRingActive;
        _ring.radius+=13;
        // ⭕ AOE THẬT SỰ: vòng sóng quét trúng TẤT CẢ địch (mọi fighter, không riêng "e" gần nhất) + TẤT CẢ đơn vị triệu hồi (lính/tượng/dao...) nằm trong dải bán kính hiện tại,
        // mỗi mục tiêu chỉ dính 1 lần (hitSet) nhưng ring không dừng lại sau lần trúng đầu tiên như trước — trước đây chỉ khoá cứng vào 1 "e" rồi hasHit=true là xong, bỏ sót mọi thứ khác.
        if(!_ring.hitSet) _ring.hitSet=new Set();
        const _RB_DEFS=[{dmg:150,status:null},{dmg:50,status:'stun'},{dmg:50,status:'burn'},{dmg:30,status:'slow'},{dmg:30,status:'poison'},{dmg:30,status:'knock'}];
        const _rd=_RB_DEFS[_ring.color];
        const _RB_HEX=['#f5f5f5','#fdd835','#e53935','#1e88e5','#43a047','#8e24aa'];
        for(const f2 of fighters){
          if(f2.team===this.team || f2.dead || _ring.hitSet.has(f2)) continue;
          const _fd=Math.sqrt((f2.x-this.x)**2+(f2.y-this.y)**2);
          if(Math.abs(_fd-_ring.radius)>=22) continue;
          _ring.hitSet.add(f2);
          f2.takeDamage(_rd.dmg, this);
          if(_rd.status==='stun'){ f2.stun=Math.max(f2.stun||0,90); }
          else if(_rd.status==='burn'){ f2.burn=Math.max(f2.burn||0,180); f2.burnTickCD=0; f2._burnSrc=this; }
          else if(_rd.status==='slow'){ f2._droolSlowTimer=180; floatTexts.push({x:f2.x,y:f2.y-f2.size-28,text:'SLOW',color:'#1e88e5',life:40}); }
          else if(_rd.status==='poison'){ _applyPoison(f2,2,this); }
          else if(_rd.status==='knock'){ const _ka=Math.atan2(f2.y-this.y,f2.x-this.x); f2.vx=Math.cos(_ka)*11; f2.vy=Math.sin(_ka)*11; f2._slammed=true; }
          _hitParticles(f2.x,f2.y,_RB_HEX[_ring.color],10);
          addShake(4,7);
        }
        // đơn vị triệu hồi: chỉ áp dame+đẩy lùi (không stun/burn/slow/poison — các summon này không chạy vòng lặp DOT/status như Fighter nên gán vào cũng vô tác dụng)
        for(const _arr of _hpSummonArrays()){
          for(const s of _arr){
            if(s.team===this.team || s.dead || s.hp<=0 || _ring.hitSet.has(s)) continue;
            const _sd=Math.sqrt((s.x-this.x)**2+(s.y-this.y)**2);
            if(Math.abs(_sd-_ring.radius)>=22) continue;
            _ring.hitSet.add(s);
            s.takeDamage(_rd.dmg, this);
            if(_rd.status==='knock'){ const _ka2=Math.atan2(s.y-this.y,s.x-this.x); s.vx=Math.cos(_ka2)*11; s.vy=Math.sin(_ka2)*11; }
            _hitParticles(s.x,s.y,_RB_HEX[_ring.color],10);
          }
        }
        if(_ring.radius>560) this._rbRingActive=null;
      }
      // finisher: hố đen hiện ngay tại vị trí địch rồi hút xoáy tròn biến mất — tiến trình thật sự chạy trong _rbFinisherTick()
      // (gọi riêng từ loop() kể cả lúc battleFreezeTimer đang đóng băng toàn màn hình, xem chỗ set battleFreezeTimer ngay dưới đây)
    }

    // ===== 🍎 APPLE CAT: ngay khi vào trận + mỗi 4s thả 1 quả táo nảy khắp sân =====
    if(this.type==='applecat' && !this.dead){
      this._appleCD=(this._appleCD===undefined?20:this._appleCD)-1; // thả quả đầu tiên sớm sau khi vào trận
      if(this._appleCD<=0){
        this._appleCD=240; // 4s
        const _apAng=Math.random()*Math.PI*2;
        const _apSpd=(3+Math.random()*2)*1.15*1.10; // +15% tốc (cũ) + thêm 10% nữa
        apples.push({
          x:this.x, y:this.y,
          vx:Math.cos(_apAng)*_apSpd, vy:Math.sin(_apAng)*_apSpd,
          size:30, team:this.team, dmg:70, owner:this, rot:0, _hitCDs:{},
        });
        this.actionState='attack'; this.actionTimer=14; this.attackAvatarTimer=14;
        spawnParticles(this.x,this.y,'#e53935',6);
        playSample('punch2',0.5);
      }
    }

    // ☭ STALIN CAT: vào trận gọi ĐÚNG 1 liềm ra sân, dùng CHUNG hệ vật lý nảy với quả táo (mảng `apples`) —
    // không thả thêm lần nào nữa. Búa bắt đầu 'held' (trong tay) — xem khối quăng búa + _slHammerTick() riêng.
    // ⏱️ Liềm KHÔNG hiện ngay tại chỗ Stalin: hẹn 1s rồi mới bay vào từ một góc xa (xem _slHammerTick()).
    // Đẻ liềm ngay dưới chân thì nó chạm luôn quả búa vừa quăng → nổ chiêu kết hợp ngay giây đầu trận.
    if(this.type==='stalincat' && !this.dead && !this._slThrown){
      this._slThrown=true;
      this._slHammerState='held';
      this._slSickleT=60; // 1s
      this.actionState='attack'; this.actionTimer=14; this.attackAvatarTimer=14;
      spawnParticles(this.x,this.y,'#c62828',10);
      playSample('punch2',0.6);
    }
    // ☭ STALIN CAT — búa: hễ ĐANG CẦM trong tay là quăng thẳng về phía địch (100 dame + 10% choáng lúc trúng
    // — xem _slHammerTick() lo phần bay/va chạm/rơi/tự hút về). Quăng xong búa KHÔNG còn trong tay cho tới khi
    // nhặt lại hoặc liềm chạm vào nó.
    if(this.type==='stalincat' && !this.dead && this._slHammerState==='held'){
      this._slHammerCD=Math.max(0,(this._slHammerCD||0)-1);
      if(this._slHammerCD<=0){
        this._slHammerCD=90; // 1.5s tính từ lúc CÓ búa trong tay mới được quăng tiếp
        const _hAng=Math.atan2(e.y-this.y, e.x-this.x);
        this._slHammerState='flying'; this._slHammerRefl=null;
        this._slHammerX=this.x; this._slHammerY=this.y;
        this._slHammerVX=Math.cos(_hAng)*7; this._slHammerVY=Math.sin(_hAng)*7;
        this._slHammerRot=_hAng;
        this.actionState='attack'; this.actionTimer=16; this.attackAvatarTimer=16;
        playSample('stalin_hammer_return',0.85);
      }
    }

    // ===== 🐌 GARY: 3 MẠNG — mạng 1-2 ném quả TRÁI ĐẤT nảy khắp sân, mạng 3 hoá KHỔNG LỒ và đánh cận chiến =====
    if(this.type==='gary' && !this.dead){
      // 🌍 CHỈ có đúng 1 cơ chế: thả quả TRÁI ĐẤT nảy quanh sân, không có đòn đánh nào khác.
      // Va vào địch thì HÚT 7.5% máu tối đa + 5% kích thước của nó sang cho Gary, quả đất cũng to lên tương ứng
      // (xem chỗ xử lý va chạm trong vòng cập nhật `apples`).
      if(!apples.some(a=>a.owner===this)){
        const _gAng=Math.random()*Math.PI*2;
        const _gSpd=(CHAR_DEFS.gary.speed)*MOVE_MULT*1.15;   // nhanh hơn tốc thường 15%
        apples.push({
          x:this.x, y:this.y,
          vx:Math.cos(_gAng)*_gSpd, vy:Math.sin(_gAng)*_gSpd,
          size:26, _geBaseSize:26, team:this.team, dmg:0, owner:this, rot:0, _hitCDs:{}, emoji:'🌍', _garyEarth:true,
        });
        spawnParticles(this.x,this.y,'#4fc3f7',6);
        playSample('punch2',0.5);
      }
    }

    // ===== CHEEMS: gõ chày cận chiến — mỗi lần gõ trúng dame +5 cộng dồn, chày to thêm 5% (tầm đánh tăng theo) =====
    if(this.type==='cheems' && !this.dead){
      if(this._cheemsDmg===undefined){ this._cheemsDmg=20; this._cheemsScale=1; this._cheemsStacks=0; }
      const _chRange=(this.size+e.size+14)*this._cheemsScale;
      if(this.cooldown<=0 && dist<_chRange){
        // _cheemsDmg vẫn cộng dồn +3.5 mỗi lần (giữ độ mượt của đường tăng trưởng) NHƯNG làm tròn XUỐNG lúc gây dame
        // thật — tránh số lẻ kiểu 72.5 khó chịu khi xem, làm tròn ở ĐÚNG 1 chỗ duy nhất này (không làm tròn từng bước
        // cộng dồn, làm vậy sẽ lệch dần lên rất xa do luôn tròn .5 lên trên, cộng dồn qua 15 lần sẽ sai hẳn số cuối)
        e.takeDamage(Math.floor(this._cheemsDmg), this);
        addShake(4, 6);
        _hitParticles(e.x, e.y, '#c9a86a', 6);
        playSample('cheems_bongo', 0.85);
        e._chDent=Math.min(CH_DENT_MAX,(e._chDent||0)+1);   // 🔨 (anh 04/12) đầu lõm thêm 1 nấc
        chBonks.push({x:e.x+(this.x<e.x?-1:1)*e.size*0.25, y:e.y-e.size*0.95, t0:tick, fs:30*Math.pow(this._cheemsScale,1.8), rot:((tick*37)%9-4)*0.035});   // 💥 BONK! to theo chày (không dùng Math.random → trận giữ nguyên)
        // 15% tỉ lệ gõ choáng mỗi đòn thường
        if(Math.random()<0.15 && e.stun<=0){
          e.stun=45;   // 0.75s (trước là 90 tick = 1.5s)
          playSound('stun');
        }
        if(this._cheemsStacks<15){ // giới hạn tối đa 15 stack, đánh thêm sau đó không cộng dồn nữa
          this._cheemsDmg += 3.5; // giảm 30% tốc tăng trưởng mỗi stack (trước là +5)
          this._cheemsScale *= 1.035; // giảm 30% tốc tăng trưởng mỗi stack (trước là +5%/lần = *1.05)
          this._cheemsStacks++;
        }
        this.cooldown = 20; // AS 3 = 60/3 = 20 frame
        this.actionState='attack'; this.actionTimer=22; this.attackAvatarTimer=22;
      }
    }

    // ===== PAKISTAN GUY: mỗi 3s hét "I'm disappointed" — chữ bay ra từ hướng hét, tạo sóng âm bay thẳng về phía địch, trúng thì gây dame + chậm =====
    if(this.type==='pakistanguy' && !this.dead){
      this._pgCD = Math.max(0, this._pgCD - 1);
      if(this._pgCD<=0){
        this._pgCD = 180; // 3s
        const _pgAng = e ? Math.atan2(dy,dx) : (Math.random()*Math.PI*2);
        projectiles.push({x:this.x+Math.cos(_pgAng)*this.size*0.7, y:this.y+Math.sin(_pgAng)*this.size*0.7,
          vx:Math.cos(_pgAng)*7, vy:Math.sin(_pgAng)*7,
          team:this.team, owner:this, dmg:120, size:24, life:200, sniper:false, isPgWave:true,
          _homingTarget:e});
        addShake(4,6);
        playSample('pakistan_disappointed',0.9);
        this.actionState='attack'; this.actionTimer=30; this.attackAvatarTimer=30;
      }
    }

    // ===== YELLING WOMEN: tích lực y hệt cơ chế/tốc độ Huh Cat mỗi 3s rồi chửi — 30% roll ném mèo+salad thay vì bắn icon =====
    if(this.type==='yellingwomen' && !this.dead){
      if(!this._ywCharging){
        this._ywCD = Math.max(0, this._ywCD - 1);
        if(this._ywCD<=0 && dist<340){
          this._ywCharging=true; this._ywChargeTimer=23; // giống hệt tốc độ/cơ chế tích lực Huh Cat
          // 🎯 CƠ CHẾ BÙ: gốc 30%, mỗi lần tích lực mà KHÔNG ra vòng đỏ (không ném mèo) thì lần sau +5%.
          // Ném được mèo là reset về 30%. Nhờ vậy không bao giờ có chuỗi xui dài vô tận không thấy mèo đâu.
          const _ywChance = Math.min(1, 0.3 + (this._ywMissStreak||0)*0.05);
          this._ywRedMode = Math.random() < _ywChance;
          this._ywMissStreak = this._ywRedMode ? 0 : (this._ywMissStreak||0)+1;
        }
      }
      if(this._ywCharging){
        this._ywChargeTimer--;
        this.vx*=0.9; this.vy*=0.9; // đứng khựng lại y hệt Huh Cat lúc tích lực
        if(this._ywChargeTimer<=0){
          this._ywCharging=false;
          this._ywCD=157; // 157+23(charge) = 180f (3s) trọn 1 chu kỳ
          const baseAng=Math.atan2(dy,dx);
          if(this._ywRedMode && e){
            // bay vào từ góc arena XA NHẤT so với địch — giống cơ chế triệu hồi của Sus Cat, chỉ khác là bay như đạn thay vì hiện thẳng ra
            const _ywSz=28;
            const _ywCorners=[[_ywSz,_ywSz],[W-_ywSz,_ywSz],[_ywSz,H-_ywSz],[W-_ywSz,H-_ywSz]];
            _ywCorners.sort((a,b)=>(b[0]-e.x)**2+(b[1]-e.y)**2-(a[0]-e.x)**2-(a[1]-e.y)**2);
            const [_ywSx,_ywSy]=_ywCorners[0];
            const _ywAng=Math.atan2(e.y-_ywSy, e.x-_ywSx);
            // 🐱🐱 10%: ném LIỀN 2 con mèo thay vì 1. Con thứ 2 xuất phát lùi lại phía sau trên ĐÚNG đường bay đó
            // nên nó bay tới ngay sau con đầu — thành 2 phát liên tiếp, không phải 2 con dính nhau thành 1 cục.
            const _ywShoot=(back)=>{
              projectiles.push({x:_ywSx-Math.cos(_ywAng)*back, y:_ywSy-Math.sin(_ywAng)*back,
                vx:Math.cos(_ywAng)*5.93,vy:Math.sin(_ywAng)*5.93,
                team:this.team,dmg:180,size:22,color:'#ffffff',life:200,sniper:false,isYwCat:true,
                owner:this,ownerSlot:this.slotIdx,_homingTarget:e,isTrueDmg:true});
            };
            _ywShoot(0);
            if(Math.random()<0.10) _ywShoot(78);
            playSample('yw_attack',0.8);
          } else if(e){
            const n=12;
            const icons=['💢','🤬','😡','👿','💀','🖕','😤','‼️','💥','🗯️'];
            for(let k=0;k<n;k++){
              const ang=Math.random()*Math.PI*2; // toả khắp mọi hướng thay vì 1 chùm nhắm về địch
              const spd=5+Math.random()*3;
              projectiles.push({x:this.x,y:this.y,vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd,
                team:this.team,owner:this,dmg:50,size:15,life:75,sniper:false,isYwIcon:true,
                icon:icons[Math.floor(Math.random()*icons.length)]});
            }
            playSample('yw_attack',0.8);
          }
          this.animRecoil=28; this.animAngle=baseAng;
          this.actionState='attack'; this.actionTimer=40; this.attackAvatarTimer=40;
        }
      }
    }

    // ===== MAXWELL - THE CAT: xoay vòng vật phẩm Minecraft ngẫu nhiên, dùng tới khi hết bền thì xoay lại =====
    if(this.type==='maxwell' && !this.dead){
      const _mwDefs = {
        diamond_sword: { dmg:150, melee:true,  img:MAXWELL_DIAMOND_SWORD_IMG, color:'#4fc3f7' },
        wooden_sword:  { dmg:80,  melee:true,  img:MAXWELL_WOODEN_SWORD_IMG,  color:'#8d6e63' },
        lava_bucket:   { dmg:40,  melee:false, img:MAXWELL_LAVA_BUCKET_IMG,   color:'#616161' },
        bow:           { dmg:75,  melee:false, img:MAXWELL_BOW_IMG,          color:'#cfd8dc' },
        // 🔫 minigun: bắn liên thanh y hệt ụ SÚNG MÁY của Mechanic Cat (dmg 10, hồi 9 tick, đạn nhỏ vàng nhạt,
        //    lệch nòng nhẹ, tiếng mc_sfx_machinegun) — xem nhánh _isMinigun ở phần 'using' bên dưới.
        minigun:       { dmg:10,  melee:false, img:MAXWELL_MINIGUN_IMG,      color:'#b0bec5' },
        // ⚔️ lightsaber: chém cận chiến 75 + gây CHÁY (3s, dùng chung hệ thống burn)
        lightsaber:    { dmg:75,  melee:true,  img:MAXWELL_LIGHTSABER_IMG,   color:'#40c4ff', burn:true },
        // 🪓 rìu Leviathan: ném/găm/gọi về — xử lý riêng ở _lvThrow/_lvTick (dmg ở đây chỉ để đủ khung)
        leviathan:     { dmg:LV_SLOW_DMG, melee:false, axe:true, img:MAXWELL_LEVIATHAN_IMG, color:'#81d4fa' },
        // 📓 Death Note: viết tên địch 2s → 25/s tới hết trận (xử lý riêng ở _dnStart/_dnTick)
        deathnote:     { dmg:0, melee:false, note:true, img:MAXWELL_DEATHNOTE_IMG, color:'#212121' },
      };
      const _mwKeys=['diamond_sword','wooden_sword','lava_bucket','steak','tnt','bow','minigun','lightsaber','leviathan','deathnote','excalibur'];   // ⚔️ excalibur: 1 lần / trận (_mwXcUsed)
      _dnTick(this);   // 📓 đang viết tên vào Death Note
      _lvTick(this);   // 🪓 rìu Leviathan đang bay/găm/quay về (chạy cả khi đã hết thời gian cầm)
      if(this._xc && _xcIdle(this)){   // ⚔️ chạm Excalibur đang cắm: BỎ món đang cầm (vỡ vụn), dừng xoay → giằng co rút kiếm
        const _d=_mwDefs[this._mwItem];
        if(this._mwItem==='deathnote' && this._dnW) _dnEnd(this);
        if(this._mwPhase==='using' && _d) _spawnDeathShards(this.x, this.y, this.size*0.5, _d.color);
        this._mwItem=null; this._mwSpinIcon=null; this._mwUseTimer=0; this._mwPhase='excal';
      }
      // 🎵 nhạc quay vòng maxwell_dance (28s): PHÁT khi đang xoay/vừa hiện ra (spin/reveal — cùng lúc GIF đang chạy),
      // TẠM DỪNG (không reset currentTime) khi đang dùng đồ/ăn/chờ — phát TIẾP đúng chỗ cũ khi xoay lại
      const _mwSpinning = (this._mwPhase==='spin' || this._mwPhase==='reveal');
      if(_mwSpinning){
        if(!this._mwMusic){
          this._mwMusic = AUDIO_SAMPLES['maxwell_dance']?.cloneNode();
          if(this._mwMusic){ this._mwMusic.loop=true; this._mwMusic.volume=0.7; _registerBgMusic(this._mwMusic,0.7); _mixRoute(this._mwMusic); }
        }
        if(this._mwMusic && this._mwMusic.paused){ this._mwMusic.play().catch(()=>{}); }
      } else if(this._mwMusic && !this._mwMusic.paused){
        try{ this._mwMusic.pause(); }catch(e){}
      }
      if(this._mwPhase==='spin'){
        this._mwSpinTimer--;
        if(this._mwSpinTimer%6===0) this._mwSpinIcon=_mwKeys[Math.floor(Math.random()*_mwKeys.length)];
        if(this._mwSpinTimer<=0){
          this._mwPhase='reveal'; this._mwRevealTimer=18; // 0.3s dừng lại chọn
          this._mwRollN=(this._mwRollN||0)+1;
          const _dnOK=!this._mwDnUsed && _dnTargets(this).length;   // 📓 sổ Death Note: ĐÚNG 1 LẦN MỖI TRẬN (và còn địch chưa bị ghi tên)
          const _mwPool=_mwKeys.filter(k=>(k!=='deathnote' || (_dnOK && !this._nlHost)) && (k!=='excalibur' || (!this._mwXcUsed && !this._nlHost)));   // 📺 Larry hoá tạm 5s: không ra sổ / Excalibur (chuỗi dài)
          this._mwItem=_mwPickItem(this,_mwPool);   // 🎲 (anh 07/12) mọi món ngẫu nhiên đều nhau — bỏ luật 50% ra sổ ở lượt 1–2
          if(this._mwItem==='deathnote') this._mwDnUsed=true;
          if(this._mwItem==='excalibur') this._mwXcUsed=true;
          this._mwSpinIcon=this._mwItem;
        }
      } else if(this._mwPhase==='reveal'){
        this._mwRevealTimer--;
        if(this._mwRevealTimer<=0){
          if(this._mwItem==='steak'){
            // 🥩 hồi 100 máu — nếu đang đầy máu (hoặc gần đầy) thì phần dư biến thành KHIÊN, cộng dồn vượt qua maxHp
            // (trần khiên = maxHp+100, hiện số thật + màu xanh nước biển để phân biệt, xem draw())
            const _mwHealCap = this.maxHp + 100;
            const _mwHealAmt = Math.min(_mwHealCap - this.hp, 100);
            this.hp = Math.min(_mwHealCap, this.hp + 100);
            this._mwSteakSpeedTimer = 600; // 10s +20% tốc di chuyển
            _matchStats[this.team].healed += Math.max(0,_mwHealAmt);
            _healFloat(this.x, this.y, this.size, 100, this); // hiện cả khi đang đầy máu
            _healSfx(100);
            spawnParticles(this.x,this.y,'#8d6e63',6);
            playSample('eating_minecraft',0.8);
            this._mwPhase='eating'; this._mwEatTimer=96; // 1.6s vừa ăn vừa rung người kiểu Minecraft
          } else if(this._mwItem==='excalibur'){
            _xcStart(this); this._mwItem=null; this._mwPhase='postuse_wait'; this._mwPostUseTimer=60;   // ⚔️ kiếm văng ra cắm giữa sân rồi nằm chờ — Maxwell xoay món tiếp như thường (xem _xcIdle)
          } else if(this._mwItem==='tnt'){
            maxwellTnts.push({x:this.x,y:this.y,team:this.team,owner:this,id:Math.random()});
            floatTexts.push({x:this.x,y:this.y-this.size-16,text:'TNT SET',color:'#ff7043',life:50,big:true});
            spawnParticles(this.x,this.y,'#616161',6);
            this._mwPhase='postuse_wait'; this._mwPostUseTimer=60; // 1s rồi xoay lại
          } else {
            if(this._mwItem==='lightsaber') playSample('lightsaber_on',0.85);   // ⚔️ bật kiếm
            if(this._mwItem==='leviathan') this._lvHitN=0;                    // 🪓 đếm lại: lần 1 chậm, lần 2 đóng băng…
            if(this._mwItem==='deathnote'){ this._mwUseTimer=99999; if(!_dnStart(this)) _dnEnd(this); }   // 📓 mở sổ viết tên
            this._mwUseTimer=360; // 6s cầm vật phẩm — hết giờ tự vỡ, không cần đánh hết lượt
            this._mwAtkCD=0;
            this._mwPhase='using';
          }
        }
      } else if(this._mwPhase==='using'){
        const def=_mwDefs[this._mwItem];
        this._mwAtkCD=Math.max(0,this._mwAtkCD-1);
        this._mwUseTimer=Math.max(0,(this._mwUseTimer||0)-1);
        if(def && def.melee && this._mwAtkCD<=0 && touching){
          e.takeDamage(def.dmg, this);
          addShake(4,6); _hitParticles(e.x,e.y,'#90a4ae',6);
          playSample('punch2',0.55);
          if(def.burn){ e.burn=Math.max(e.burn||0,180); e.burnTickCD=0; e._burnSrc=this;   // ⚔️🔥 lightsaber: chém trúng là cháy
            _hitParticles(e.x,e.y,'#80d8ff',8,false,true); playSample('lightsaber_whoosh_01',0.8); playSample('lightsaber_clash_06',0.55); }   // ⚔️ tiếng vụt + tiếng chém lightsaber
          this._mwAtkCD=20; // AS 3 = 60/3 = 20 frame
          this.actionState='attack'; this.actionTimer=18; this.attackAvatarTimer=18;
        } else if(def && def.note){
          // 📓 đang viết — không đánh gì thêm, xem _dnTick
        } else if(def && def.axe){
          if(!this._lvAxe && this._mwAtkCD<=0 && dist<340 && e && !e.dead){ _lvThrow(this,e); this._mwAtkCD=12; this.actionState='attack'; this.actionTimer=16; this.attackAvatarTimer=16; }
        } else if(def && !def.melee && this._mwAtkCD<=0 && dist<340){
          const ang=Math.atan2(dy,dx);
          const _isBow=this._mwItem==='bow';
          const _isMinigun=this._mwItem==='minigun';
          if(_isMinigun){
            // 🔫 sao chép đúng thông số ụ súng máy Mechanic Cat (_mcDefs[3]): đạn nhỏ nhanh, lệch nòng ±0.035 rad
            const _mgSp=(Math.random()-0.5)*0.07;
            projectiles.push({x:this.x,y:this.y,vx:Math.cos(ang+_mgSp)*11,vy:Math.sin(ang+_mgSp)*11,
              team:this.team,owner:this,dmg:def.dmg,size:4,color:'#fff59d',life:40,sniper:false,isMcBullet:true});
          } else if(_isBow){
            projectiles.push({x:this.x,y:this.y,vx:Math.cos(ang)*11,vy:Math.sin(ang)*11,
              team:this.team,owner:this,dmg:def.dmg,size:9,color:'#cfd8dc',life:90,sniper:false,
              isMwArrow:true});
          } else {
            projectiles.push({x:this.x,y:this.y,vx:Math.cos(ang)*7,vy:Math.sin(ang)*7,
              team:this.team,owner:this,dmg:def.dmg,size:18,color:'#ff7043',life:120,sniper:false,
              isMwLava:true,_droolSub:'fire'});
          }
          this._mwAtkCD=_isMinigun?9:(_isBow?60:90); // minigun: 9 frame/viên y hệt ụ súng máy | cung: AS 1 = 60 frame
          this.actionState='attack'; this.actionTimer=_isMinigun?10:22; this.attackAvatarTimer=_isMinigun?10:22;
          if(_isMinigun){ _mgSfxKeep(this); addShake(2,3); }
          else if(_isBow) playSample('bow_shoot',0.7); else playSample('punch2',0.4);
        }
        if(def && this._mwUseTimer<=0){
          _spawnDeathShards(this.x+(dist?dx/dist:0)*this.size*0.6, this.y, this.size*0.5, def.color);
          this._mwItem=null; this._mwPhase='spin'; this._mwSpinTimer=120;
        }
      } else if(this._mwPhase==='excal'){
        if(_xcTick(this)){ this._mwItem=null; this._mwPhase='postuse_wait'; this._mwPostUseTimer=30; }
      } else if(this._mwPhase==='eating'){
        this._mwEatTimer--; // rung người kiểu Minecraft — xem draw()
        this.vx*=0.85; this.vy*=0.85; // đứng lại ăn, không lao đi lung tung
        if(this._mwEatTimer<=0){ this._mwPhase='postuse_wait'; this._mwPostUseTimer=60; }
      } else if(this._mwPhase==='postuse_wait'){
        this._mwPostUseTimer--;
        if(this._mwPostUseTimer<=0){ this._mwItem=null; this._mwPhase='spin'; this._mwSpinTimer=120; }
      }
    }

    // ===== KING CHEEMS: bắn laser mỗi 1s tới khi ≤50% HP thì ngừng hẳn tấn công, triệu hồi 2 Doge Knight rồi chỉ hồi máu cho Knight =====
    if(this.type==='kingcheems' && !this.dead){
      if(this._kcChatCD>0) this._kcChatCD--;
      if(this._kcPhase==='laser'){
        if(this.hp<=this.maxHp*0.5 && !this._kcSummoned){
          this._kcSummoned=true; // khoá vĩnh viễn — hết Knight thì quay về bắn laser, KHÔNG đẻ lứa mới
          // chuyển pha vĩnh viễn: triệu hồi 2 Doge Knight từ mép sàn GẦN NHẤT so với King (như đi ra từ sau lưng), tắt hẳn tấn công
          this._kcPhase='healaura';
          this._kcKnightIds=[];
          const _distL=this.x, _distR=W-this.x, _distT=this.y, _distB=H-this.y;
          const _minD=Math.min(_distL,_distR,_distT,_distB);
          for(let k=0;k<2;k++){
            let _kx,_ky;
            const _off=(k-0.5)*70;
            if(_minD===_distL){ _kx=-30; _ky=Math.max(30,Math.min(H-30,this.y+_off)); }
            else if(_minD===_distR){ _kx=W+30; _ky=Math.max(30,Math.min(H-30,this.y+_off)); }
            else if(_minD===_distT){ _kx=Math.max(30,Math.min(W-30,this.x+_off)); _ky=-30; }
            else { _kx=Math.max(30,Math.min(W-30,this.x+_off)); _ky=H+30; }
            const _kid='dk_'+Date.now()+'_'+k+'_'+Math.floor(Math.random()*99999);
            dogeKnights.push({
              id:_kid, team:this.team, owner:this,
              x:_kx, y:_ky, hp:250, maxHp:250, size:37, // +15% (32→37) theo yêu cầu
              vx:0, vy:0, cooldown:30, flash:0, dead:false, animTick:0,
              _lastAngle:0, _atkTimer:0, burn:0, _maxwellSlowTimer:0, _droolSlowTimer:0, stun:0, _slammed:false,
              _spawnT:20, // ma trận triệu hồi + hiệu ứng "pop-in" khi vừa xuất hiện
              type:'dogeknight',
              takeDamage(dmg,attacker,isHuh,isBurn,dotIcon,hitFx){ _summonTakeDamage(this, dmg, attacker, isHuh, isBurn, dotIcon, hitFx); },
            });
            this._kcKnightIds.push(_kid);
            // 🟡 ma trận triệu hồi vàng lan ra + nứt sàn + hạt bụi vàng ngay dưới chân từng Knight
            kingSummonFx.push({x:_kx,y:_ky,life:34,maxLife:34});
            airCracks.push({x:_kx,y:_ky,angle:0,life:24,maxLife:24,size:26,seed:Array.from({length:32},()=>Math.random())});
            spawnParticles(_kx,_ky,'#ffd700',12,false,true);
          }
          addShake(10,14); spawnParticles(this.x,this.y,'#ffd700',16,false,true); playSound('stun');
          playSample('king_knight_summon',0.85);
        } else {
          this._kcLaserCD = Math.max(0, this._kcLaserCD-1);
          if(this._kcLaserCD<=0 && e && !e.dead){
            e.takeDamage(75, this);
            this._kcLaserCD=120; // 2s (giảm tốc bắn, trước 1s hơi mạnh)
            // bắn ra từ đầu trượng — lệch lên trên + về phía đang quay mặt (ước lượng vị trí đầu trượng trong ảnh)
            // toạ độ đầu quyền trượng đo trực tiếp từ ảnh gốc (crop bbox), quy về tỉ lệ so với size, rồi lật theo đúng hướng avatar đang quay (facingDefault + vị trí địch) — không còn ước lượng
            const _kcFlipped = this.facingDefault==='right' ? (dx<0) : (dx>=0);
            const _kcOx=this.x+(_kcFlipped?1:-1)*this.size*0.65, _kcOy=this.y-this.size*0.24;
            kingLasers.push({x1:_kcOx,y1:_kcOy,x2:e.x,y2:e.y,life:16,maxLife:16});
            addShake(3,5); _hitParticles(e.x,e.y,'#ffd700',6,false,true);
            playSample('king_laser',0.7);
            this.actionState='attack'; this.actionTimer=18; this.attackAvatarTimer=18;
          }
        }
      } else if(this._kcPhase==='healaura'){
        this._kcHealCD = Math.max(0, this._kcHealCD-1);
        if(this._kcHealCD<=0){
          this._kcHealCD=240; // 4s
          dogeKnights.filter(k=>this._kcKnightIds.includes(k.id) && !k.dead && k.hp>0).forEach(k=>{
            k.hp=Math.min(k.maxHp, k.hp+50);
            _healFloat(k.x,k.y,k.size,50,k); // hiện cả khi đang đầy máu
          });
          kingHealRings.push({x:this.x,y:this.y,life:40,maxLife:40});
          _healSfx(50);
          spawnParticles(this.x,this.y,'#69f0ae',16,true,false); // hạt lấp lánh xanh lá bay lên (isFire=true → trôi lên, không rơi)
          playSample('punch2',0.3);
          this.skill2AvatarTimer=40; // hiện pose hào quang nếu char có upload ảnh riêng
        }
      }
    }

    // ===== KERMIT THE FROG: bắn sóng âm đẩy lùi mỗi 2.5s tới khi ≤40% HP thì biến Darkside vĩnh viễn —
    // rút lightsaber staff 2 lưỡi (lan ra từ giữa ra 2 đầu, xoay như gậy lúc đánh thay vì chém), sóng âm đổi thành hút địch =====
    if(this.type==='kermit' && !this.dead){
      if(this._kmPhase==='wave'){
        if(this.hp<=this.maxHp*0.4){
          // chuyển pha vĩnh viễn: Darkside Kermit — rút lightsaber staff, sound+VFX rút kiếm y hệt Catvader
          this._kmPhase='dark';
          this._kmSaberIgniteT=60; // 1s — lưỡi kiếm lan ra từ giữa ra 2 đầu (xem draw())
          battleFreezeTimer=Math.max(battleFreezeTimer,60);
          this.vx=0; this.vy=0;
          this.actionState='attack'; this.actionTimer=60;
          spawnParticles(this.x,this.y,'#ff1744',14,false,true);
          addShake(8,12);
          playPrioritySample('lightsaber_on',0.85,1,1); // sound rút kiếm — y hệt Catvader
        } else {
          this._kmWaveCD=Math.max(0,this._kmWaveCD-1);
          if(this._kmWaveCD<=0 && e && !e.dead && dist<360){
            const _wAng=Math.atan2(dy,dx);
            projectiles.push({x:this.x+Math.cos(_wAng)*this.size,y:this.y+Math.sin(_wAng)*this.size,
              vx:Math.cos(_wAng)*8, vy:Math.sin(_wAng)*8,
              team:this.team, owner:this, dmg:60, size:20, life:60, maxLife:60, isKmWave:true});
            this._kmWaveCD=120; // 2s
            addShake(3,5);
            playSample('kermit_wave_scream',0.8);
            this.actionState='attack'; this.actionTimer=20; this.attackAvatarTimer=20;
          }
        }
      } else if(this._kmPhase==='dark' && !(this._kmSaberIgniteT>0)){
        this._kmMeleeCD=Math.max(0,this._kmMeleeCD-1);
        this._kmAtkTimer=Math.max(0,this._kmAtkTimer-1);
        this._kmPullCD=Math.max(0,this._kmPullCD-1);
        // đang hút địch: mỗi frame kéo dần địch về điểm phía trước hướng Kermit đang đi tới
        if(this._kmPullTimer>0){
          this._kmPullTimer--;
          if(e && !e.dead){
            const _pdx=this._kmPullTargetX-e.x, _pdy=this._kmPullTargetY-e.y, _pd=Math.sqrt(_pdx*_pdx+_pdy*_pdy)||1;
            e.vx+=_pdx/_pd*1.7; e.vy+=_pdy/_pd*1.7;
          }
        }
        if(e && !e.dead){
          const _kmTouch = dist < (this.size+e.size+MELEE_REACH);
          if(_kmTouch && this._kmMeleeCD<=0){
            // cận chiến: CHỈ dùng sound y hệt Catvader, KHÔNG dùng VFX chém (khác kiểu cầm kiếm staff + animation xoay thay vì lao tới)
            e.takeDamage(100,this,false,false);
            _hitParticles(e.x,e.y,'#e53935',5);
            const _kmSounds=['lightsaber_whoosh_01','lightsaber_clash_06'];
            playSample(_kmSounds[Math.floor(Math.random()*_kmSounds.length)], 0.9);
            this.actionState='attack'; this.actionTimer=24;
            this._kmMeleeCD=40; // 1.5 AS, y hệt Catvader
            this._kmAtkTimer=24; // xoay gậy 1 vòng khi đánh (xem draw())
          } else if(!_kmTouch && this._kmPullCD<=0 && this._kmPullTimer<=0){
            // hút địch: kéo về điểm phía trước hướng Kermit ĐANG ĐI TỚI (không nhất thiết là vị trí hiện tại của Kermit)
            const _headAng=(this._lastAngle!==undefined)?this._lastAngle:Math.atan2(dy,dx);
            this._kmPullTargetX=this.x+Math.cos(_headAng)*this.size*3;
            this._kmPullTargetY=this.y+Math.sin(_headAng)*this.size*3;
            this._kmPullTimer=40; // ~0.67s kéo
            this._kmPullCD=180; // 3s cooldown
            this._kmPullWaveT=102; // vòng sóng âm đỏ CO LẠI về phía Kermit (giống Scream Cat nhưng đảo hướng) — xem draw()
            e.stun=Math.max(e.stun,90); // 1.5s: địch bị hút xong choáng luôn (thay vì dính chậm)
            addShake(4,6);
            _hitParticles(e.x,e.y,'#ff1744',10,false,true);
            playSample('kermit_pull',0.7);
          }
        }
      }
    }

    // ===== COUGH CAT: không cận chiến — ho trong 2s mỗi 1.5s cooldown, ho xong văng ra 3 mầm bệnh theo hình quạt =====
    if(this.type==='coughcat' && !this.dead){
      // 🎵 nhạc cough_meme (~6s): PHÁT khi đang ho, TẠM DỪNG (không reset) khi hết ho, phát tiếp đúng chỗ cũ lần ho sau, hết bài tự loop — giống Maxwell/Nyan Cat
      if(this._coughTimer>0){
        if(!this._coughMusic){
          this._coughMusic = AUDIO_SAMPLES['cough_meme']?.cloneNode();
          if(this._coughMusic){ this._coughMusic.loop=true; this._coughMusic.volume=0.75; _registerBgMusic(this._coughMusic,0.75); _mixRoute(this._coughMusic); }
        }
        if(this._coughMusic && this._coughMusic.paused){ this._coughMusic.play().catch(()=>{}); }
      } else if(this._coughMusic && !this._coughMusic.paused){
        try{ this._coughMusic.pause(); }catch(e){}
      }
      if(this._coughTimer>0){
        this._coughTimer--;
        this.vx*=0.85; this.vy*=0.85; // đứng khựng lại khi đang ho
        if(Math.random()<0.3) spawnParticles(this.x,this.y-this.size*0.5,'#aed581',1,true,false);
        if(this._coughTimer<=0){
          this._coughCD=90; // 1.5s tới lần ho tiếp theo (giảm từ 3s)
          // 🤮 ho xong nhổ ra 1 BỌC ĐỜM ĐỘC bay về phía địch gần nhất — bay giữa chừng thì VỠ RA thành 3 con virus
          // văng tung toé (xem chỗ vỡ bọc ở vòng lặp coughBlobs bên dưới), thay vì thả rơi/văng thẳng 3 con tại chỗ như trước
          const _cgE=this.enemy;
          const _cgBaseAng=_cgE ? Math.atan2(_cgE.y-this.y,_cgE.x-this.x) : (this._lastAngle!==undefined?this._lastAngle:Math.random()*Math.PI*2);
          const _cgDist=110+Math.random()*70;
          const _cgBx=Math.max(30,Math.min(W-30,this.x+Math.cos(_cgBaseAng)*_cgDist));
          const _cgBy=Math.max(30,Math.min(H-30,this.y+Math.sin(_cgBaseAng)*_cgDist));
          coughBlobs.push({startX:this.x,startY:this.y,x:this.x,y:this.y,toX:_cgBx,toY:_cgBy,team:this.team,owner:this,t:26,tMax:26});
          spawnParticles(this.x,this.y-this.size*0.4,'#8bc34a',8,true,false);
        }
      } else {
        this._coughCD=Math.max(0,this._coughCD-1);
        if(this._coughCD<=0){
          this._coughTimer=120; // ho trong 2s
          this.actionState='attack'; this.actionTimer=120; this.attackAvatarTimer=120;
          addShake(3,5);
          spawnParticles(this.x,this.y-this.size*0.6,'#8bc34a',10,true,false);
        }
      }
    }

    // (Wet Cat cũ: rải vệt dãi dọc đường + tự hồi máu — đã thay bằng skill nhổ dãi về giữa sàn, xem khối WET CAT ở doAbility)

    // ===== 😎 CHILL GUY: KHÔNG có đòn đánh thường. 2 SKILL ĐỘC LẬP, kích hoạt bởi 2 điều kiện KHÁC NHAU:
    //   SKILL 1 — SONG PHI: kích hoạt khi TỔNG dame đã chịu chạm mốc 1000 (_cgTaken). Mở khoá +25% tốc chạy
    //             + cú song phi 1000 dame chuẩn. 2 cờ nối tiếp: _cgAwake (đã mở khoá, chờ địch vào tầm) →
    //             _cgFlying (đang bay, vector đã khoá) — chạm tầm melee là BAY LÊN ĐÁ NGAY LẬP TỨC, không
    //             còn pha khựng đứng yên riêng nữa (CG_KICK_TRAVEL_F kéo dài chính cú bay cho kịp nhìn).
    //   SKILL 2 — BẤT TỬ: kích hoạt khi ĐÒN SẮP NHẬN LÀ ĐÒN CHÍ MẠNG (đưa máu về ≤0) — bất kể đang đá hay
    //             không, bất kể đã tích đủ 1000 dame hay chưa. CHỈ ghim máu ở 1 + bất tử 2s (_cgInvT), KHÔNG
    //             tăng tốc, không kèm hiệu ứng nào khác của skill 1.
    // Không dùng chung field/điều kiện nào giữa 2 skill — cố tình tách rời, không lồng vào nhau.
    if(this.type==='chillguy' && !this.dead){
      if((this._cgInvT||0)>0){
        this._cgInvT--;
        if(this._cgInvT===0) floatTexts.push({x:this.x,y:this.y-this.size-22,text:'...',color:'#ff5252',life:30,big:true});
      }
      // 🥊/🦵 thực thi THẬT SỰ đòn kết liễu (dame + VFX + sound + tư thế) — tách thành hàm dùng chung vì có 2
      // ĐƯỜNG gọi tới: bình thường gọi NGAY khi chạm tầm, hoặc bị TRÌ HOÃN thêm _cgKillWindT tick nếu đụng độ
      // với tiếng nổ bất tử (xem bên dưới). `e` là địch đang nhắm tới của TICK HIỆN TẠI (tham số doAbility()).
      const _cgExecuteFinisher=()=>{
        if(!e || e.dead) return;
        this._cgUppercut = (this._cgUppercut!==undefined) ? this._cgUppercut : (this.y > e.y);
        if(this._cgUppercut){
          // 🥊 ĐẤM MÓC: không bay xa từ khoảng cách, không lùi lấy đà — đánh THẲNG TẠI CHỖ (đã trong tầm rồi),
          // hiệu ứng/dame giống hệt đá ngang, chỉ khác âm thanh riêng + theo sau là 1 đoạn nảy thẳng đứng nhỏ.
          e.takeDamage(1000, this, false, false, '', null, false, true); // isTrue=true → sát thương CHUẨN
          { const _cgV=getLibVfxImg('chidori');
            if(_cgV) playVFX(_cgV, e.x, e.y, Math.atan2(e.y-this.y,e.x-this.x), e.size*4.6, null, {durFrames:22, follow:e}); }
          addShake(16,22); koZoom=Math.max(koZoom,1);
          _hitParticles(e.x,e.y,'#ffffff',22,false,true);
          _hitParticles(e.x,e.y,'#ff5252',16,false,true);
          spawnHitImpact(e.x,e.y,e.size*HIT_VFX_SCALE);
          // 🥊 tiếng shoryuken user cung cấp: gốc 0.85 +50% =1.275, +20% =1.53, +20% nữa =1.836 (0.85×1.5×1.2×1.2).
          // playPrioritySample tự kích hoạt gain boost thật qua Web Audio khi volume>1 (không bị chặn cứng ở
          // 1.0 như .volume thường), ĐỒNG THỜI lặn tạm mọi sound khác trong 1s để tiếng này nổi hẳn lên.
          playPrioritySample('chillguy_uppercut',1.836,1,1);
          this._cgSay={ text:'FLYING KICK!', life:70, maxLife:70, red:true };
          this._cgAwake=false; this._cgTaken=0;
          // 🔥 bùng lửa mạnh NGAY LÚC ĐẤM RA (giống ảnh Ken Shoryuken user gửi) — nổ tại nắm đấm giơ cao,
          // vệt lửa NHỎ TIẾP DIỄN suốt lúc nảy lên nằm ở nhánh _cgFlying/_cgUppercut phía dưới.
          spawnParticles(this.x, this.y-this.size*0.6, '#ff7043', 16, true);
          spawnParticles(this.x, this.y-this.size*0.6, '#ffca28', 12, true);
          spawnParticles(this.x, this.y-this.size*0.6, '#fff176', 6, true);
          // theo sau: nảy thẳng đứng lên 1 đoạn NHỎ (không cần lao xa như đá) — thời lượng ngắn hơn hẳn cú đá
          const _cgUpF=16; // ~0.27s — riêng phần NẢY LÊN (vật lý x/y) VÀ tư thế đấm móc
          this._cgFlyVx=0; this._cgFlyVy=-(this.size*0.9)/_cgUpF;
          this._cgFlying=true; this._cgFlyT=_cgUpF; this._cgFlyMaxT=_cgUpF;
          // ⚠️ tư thế đấm móc + freeze chỉ giữ ĐÚNG bằng lúc nảy lên (_cgUpF) — KHÔNG kéo dài theo slow-mo.
          // Dame đã xử xong ngay từ đầu (đấm tại chỗ), nên freeze dài hơn không còn tác dụng "khoá địch né đòn"
          // nào nữa — chỉ khiến skill1AvatarTimer (vốn không đếm lùi được lúc đang đóng băng) bị lì tư thế cũ
          // thêm một đoạn SAU KHI slow-mo đã hết hẳn (lý do gốc của bug "kết liễu xong không về lại tư thế cũ").
          // slow-mo (thuần hiệu ứng hình ảnh, không đụng gameplay) vẫn kéo dài riêng như cũ, không liên quan.
          this.actionState='attack'; this.actionTimer=_cgUpF;
          this.skill1AvatarTimer=_cgUpF;
          battleFreezeTimer=Math.max(battleFreezeTimer, _cgUpF+4);
          // vẫn quay chậm nhưng RÚT NGẮN 30% so với thời lượng slow-mo của đá song phi (CG_KICK_TRAVEL_F+10)
          slowMoTimer=Math.max(slowMoTimer, Math.round((CG_KICK_TRAVEL_F+10)*0.7));
        } else {
          // 🦵 ĐÁ NGANG: giữ nguyên hành vi cũ — lùi lấy đà rồi lao thẳng tới, KHÔNG còn khựng đứng yên riêng
          // (đúng lúc màn hình khựng lại là đã bay lên đá luôn, gộp làm 1 khoảnh khắc).
          const _cwA=Math.atan2(e.y-this.y, e.x-this.x);
          // ⚠️ cú phi được kích hoạt ở ĐÚNG tầm melee → địch đã sát ngay cạnh, nếu bay thẳng luôn thì chạm tức thì,
          // người xem không kịp thấy gì. Nên: BẬT LÙI lấy đà ra sau trước, rồi mới lao tới.
          this.x -= Math.cos(_cwA)*this.size*2.6;
          this.y -= Math.sin(_cwA)*this.size*2.6;
          this.x=Math.max(this.size, Math.min(W-this.size, this.x)); // không lùi lọt ra ngoài sàn
          this.y=Math.max(this.size, Math.min(H-this.size, this.y));
          // tốc bay = quãng đường lùi / CG_KICK_TRAVEL_F → LUÔN mất đúng chừng đó tick mới chạm mặt,
          // bất kể size to nhỏ, thay vì tốc cố định 10px/tick cũ (chạm mặt chỉ sau ~14 tick, quá nhanh).
          const _cgSpd=(this.size*2.6)/CG_KICK_TRAVEL_F;
          this._cgFlyVx=Math.cos(_cwA)*_cgSpd; this._cgFlyVy=Math.sin(_cwA)*_cgSpd;
          this._cgFlying=true;
          this._cgFlyT=CG_KICK_TRAVEL_F+10; // +10 tick đệm phòng địch né/di chuyển ra khỏi đường bay
          this._cgFlyMaxT=this._cgFlyT;     // để phần vẽ tính % tiến độ (nhún lấy đà → ngả người lao tới)
          this.actionState='attack'; this.actionTimer=this._cgFlyT;
          this.attackAvatarTimer=this._cgFlyT;
          battleFreezeTimer=Math.max(battleFreezeTimer, this._cgFlyT+4); // ⏸️ ngưng thời gian trọn cú phi
          slowMoTimer=Math.max(slowMoTimer, this._cgFlyT); // quay chậm suốt cú phi → nhìn rõ từng khung
        }
        this._cgSay={ text:"I'M NOT CHILL ANYMORE", life:75, maxLife:75, red:true };
        addShake(9,13);
        playSample('stun',0.7);
      };
      if(this._cgKillWindT>0){
        // ⏸️ đang khựng đúng 1 nhịp (khớp thời lượng tiếng nổ bất tử holy_thunder, ~1.05s) trước khi thực sự
        // ra đòn — xem lý do kích hoạt ở nhánh _cgAwake bên dưới. Đóng băng đã lo phần "đứng yên chờ".
        this._cgKillWindT--;
        if(this._cgKillWindT<=0) _cgExecuteFinisher();
      } else if(this._cgFlying && this._cgUppercut){
        // 🥊 đấm móc: đòn đã ăn NGAY LÚC TUNG CHIÊU (xem nhánh _cgAwake bên dưới) — ở đây chỉ còn lo phần
        // NẢY THẲNG LÊN theo phương đứng làm hiệu ứng theo đà cú đấm (giống sprite Shoryuken user gửi),
        // không kiểm tra va chạm/dame gì nữa, không lao xa như đá. Vị trí đã được moveLogic() cập nhật
        // (KHÔNG cập nhật lại ở đây — trước có 1 bug cộng trùng x/y 2 lần/tick khiến trôi lệch >120px).
        this._cgFlyT--;
        // 🔥 lửa cuộn theo nắm đấm suốt lúc nảy lên (giống ảnh Ken Shoryuken user gửi) — bám ĐÚNG vị trí nắm
        // đấm giơ cao (lệch lên trên đầu), phun liên tục mỗi tick để thành vệt lửa cuộn liền mạch chứ không đứt quãng.
        spawnParticles(this.x, this.y-this.size*0.75, '#ff7043', 3, true);
        spawnParticles(this.x, this.y-this.size*0.75, '#ffca28', 2, true);
        if(this._cgFlyT%3===0) spawnParticles(this.x, this.y-this.size*0.75, '#fff176', 1, true); // vài đốm lõi vàng sáng xen kẽ
        if(this._cgFlyT<=0) this._cgFlying=false;
      } else if(this._cgFlying){
        // đang song phi: bay thẳng, chạm địch là dứt điểm ngay (1000 dame CHUẨN = xuyên mọi giảm dame)
        this._cgFlyT--;
        if(e && !e.dead){
          const _cfx=e.x-this.x, _cfy=e.y-this.y, _cfd=Math.sqrt(_cfx*_cfx+_cfy*_cfy)||1;
          if(_cfd < this.size+e.size+12){
            e.takeDamage(1000, this, false, false, '', null, false, true); // isTrue=true → sát thương CHUẨN
            // ⚡ VFX cú đá: chidori (đã có sẵn trong kho vfx của user, Grumpy Cat cũng dùng) — bám theo thân địch để nổ đúng giữa người
            { const _cgV=getLibVfxImg('chidori');
              if(_cgV) playVFX(_cgV, e.x, e.y, Math.atan2(_cfy,_cfx), e.size*4.6, null, {durFrames:22, follow:e}); }
            addShake(16,22); koZoom=Math.max(koZoom,1);
            _hitParticles(e.x,e.y,'#ffffff',22,false,true);
            _hitParticles(e.x,e.y,'#ff5252',16,false,true);
            spawnHitImpact(e.x,e.y,e.size*HIT_VFX_SCALE);
            playSample('chillguy_kick',0.85); // 🥋 tiếng kung-fu, đúng khoảnh khắc đá trúng mặt
            this._cgSay={ text:'FLYING KICK!', life:70, maxLife:70, red:true };
            this._cgFlying=false; this._cgFlyT=0;
            // 🎬 giữ thêm 30 tick slow-mo NGAY LÚC CHẠM (0.5s thực — mỗi tick slow-mo ăn 2 khung hình thật,
            // xem loop()) để cảnh vừa đá trúng mặt có thêm khoảnh khắc lắng lại, không cắt ngay về tốc bình thường.
            slowMoTimer=Math.max(slowMoTimer, 30);
            // 🔄 đá TRÚNG xong → về lại trạng thái ngủ, tích thanh dame từ 0 — không được đá liên tục hễ cứ có địch
            // vào tầm là song phi tiếp; phải ăn đủ 1000 dame MỚI một lần nữa mới được thức tỉnh lại
            this._cgAwake=false; this._cgTaken=0;
          }
        }
        if(this._cgFlying && this._cgFlyT<=0) this._cgFlying=false; // phi trượt → hạ cánh, chờ địch vào tầm rồi phi tiếp
      } else if(this._cgAwake){
        // đã thức tỉnh: ĐỨNG CHỜ, chỉ khi địch thật sự bước vào TẦM CẬN CHIẾN mới kết liễu.
        // Dùng thẳng biến `touching` — đúng định nghĩa tầm melee dùng chung cho mọi char cận chiến khác trong game,
        // không tự đặt hệ số riêng để khỏi lệch chuẩn (trước đây dùng 1.55× nên kích hoạt sớm hơn tầm melee thật).
        if(e && !e.dead && touching){
          // ⏸️ ĐỤNG ĐỘ: nếu VỪA MỚI (tick này hoặc tick liền trước — cho phép lệch 1 tick vì thứ tự update
          // giữa 2 fighter khác nhau trong mảng fighters) Chill Guy kích hoạt bất tử (skill 2 "NOT TODAY") do
          // dính đòn chí mạng CÙNG LÚC đang tung chiêu kết liễu, thì tiếng nổ (holy_thunder, ~1.05s) và tiếng
          // shoryuken/kung-fu sẽ đè lên nhau nghe rối. Khựng đúng 1 nhịp = đúng thời lượng holy_thunder, đợi
          // nó phát xong hẳn rồi mới thực thi đòn kết liễu thật.
          if(this._cgInvJustTick!==undefined && (tick-this._cgInvJustTick)<=1){
            this._cgUppercut = this.y > e.y; // chốt trước loại đòn, để lúc thực thi khỏi tính lại (địch có thể đã chết/đổi vị trí)
            this._cgKillWindT=63; // ~1.05s khớp thời lượng holy_thunder
            battleFreezeTimer=Math.max(battleFreezeTimer, this._cgKillWindT+4);
          } else {
            _cgExecuteFinisher();
          }
        }
      }
      // (giai đoạn thường: KHÔNG có đòn đánh nào cả — cứ đi lại chill, ăn đòn, ghi sổ.
      //  Toàn bộ sát thương của Chill Guy dồn hết vào đúng 1 cú song phi dứt điểm sau khi thức tỉnh.)
    }

    // ===== FLOWER CAT: hoa chạm sàn đúng giây 3 (và 3s sau mỗi lần Siêu Việt) ở chỗ NGẪU NHIÊN — (anh 15/12) FLOWERY thả từ trên PHẦN TÊN:
    //   cd = 54 Flowery đi dọc dòng tên tới chỗ ngay trên điểm rơi (x kéo vào trong dòng tên), tay giơ hoa · cd = 30 (giây 2.5) thả, hoa rơi 0.5s · chạm sàn (giây 3) mới bắt đầu trôi (js/flowery.js)
    if(this.type==='flowercat' && !this.dead){
      const _hasFlower = flowers.some(fl=>fl.owner===this);
      if(!_hasFlower){
        this._flowerCD = Math.max(0, this._flowerCD-1);
        const _cd=this._flowerCD;
        if(_cd===FW_DROP_T+FW_FETCH_L || !this._flP){
          const _fm=44;
          const _r=_fwRow();   // (anh 15/12 tối) rơi xuống chỗ NGẪU NHIÊN (ngang: trong bề rộng dòng tên Flowery đứng · dọc: cả sân)
          this._flP={x:_r.x0+Math.random()*(_r.x1-_r.x0), y:_fm+Math.random()*(H-_fm*2)};
        }
        const _best=this._flP, _drop=_fwDropPlan(this,_cd,_best);
        if(_drop || _cd<=0){
          // hướng bay ban đầu ngẫu nhiên hoàn toàn (0-360°) — bắt đầu trôi khi hoa chạm sàn
          const _fAng = Math.random()*Math.PI*2;
          const _fSpd = (3+Math.random()*1.5)*1.3225; // +15% rồi lại +15% nữa theo yêu cầu (1.15 × 1.15)
          flowers.push({x:_best.x, y:_best.y, vx:Math.cos(_fAng)*_fSpd, vy:Math.sin(_fAng)*_fSpd, size:23*1.3225, rot:0, owner:this, team:this.team, drop:_drop||null});
          if(!_drop) spawnParticles(_best.x,_best.y,'#f8bbd0',10,true,false);
          this._flP=null;
        }
      }
    }

    // ===== LOADING CAT: xen kẽ ngẫu nhiên Loading (3-7s, đứng yên, mũi tên bay xuyên phá) / Di chuyển (3-5s, mũi tên cắm im vào tường) =====
    if(this.type==='loadingcat' && !this.dead){
      if(!this._loadPhase){
        this._loadPhase='loading';
        this._loadPhaseTimer=Math.round((3+Math.random()*4)*60); // 3-7s
      }
      this._loadPhaseTimer=Math.max(0,this._loadPhaseTimer-1);
      if(this._loadPhaseTimer<=0){
        if(this._loadPhase==='loading'){
          this._loadPhase='moving';
          this._loadPhaseTimer=Math.round((3+Math.random()*2)*60); // 3-5s
        } else {
          this._loadPhase='loading';
          this._loadPhaseTimer=Math.round((3+Math.random()*4)*60); // 3-7s
        }
      }
      // spawn mũi tên NẾU chưa có (chỉ 1 mũi/chủ, tồn tại vĩnh viễn tới khi chủ chết)
      if(!loadingArrows.some(a=>a.owner===this)){
        const _laAng=Math.random()*Math.PI*2;
        loadingArrows.push({x:this.x,y:this.y,vx:Math.cos(_laAng)*LA_SPD,vy:Math.sin(_laAng)*LA_SPD,angle:_laAng,
          owner:this,team:this.team,trail:[],_planted:false,_wallBounces:0});
      }
      if(this._loadPhase==='loading'){
        this.vx*=0.85; this.vy*=0.85; // đứng yên trong lúc loading
        this.attackAvatarTimer=6; // giữ pose "Đang Loading" (nếu có upload) suốt lúc loading
        // 🎵 nhạc loading_sound: PHÁT khi đang loading, TẠM DỪNG (không reset) khi đang di chuyển, phát tiếp đúng chỗ cũ, hết bài tự loop
        if(!this._loadMusic){
          this._loadMusic=AUDIO_SAMPLES['loading_sound']?.cloneNode();
          if(this._loadMusic){ this._loadMusic.loop=true; this._loadMusic.volume=0.7; _registerBgMusic(this._loadMusic,0.7); _mixRoute(this._loadMusic); }
        }
        if(this._loadMusic && this._loadMusic.paused){ this._loadMusic.play().catch(()=>{}); }
      } else if(this._loadMusic && !this._loadMusic.paused){
        try{ this._loadMusic.pause(); }catch(e){}
      }
    }

    // ===== 🐈 SLAP CAT =====
    // Vừa chạy vừa tích lực (_slapCD đếm xuống mỗi tick, KHÔNG cần đứng yên). Về 0 thì khựng lại đúng 0.35s
    // (_slapFreeze, chặn di chuyển ở moveLogic) và vả 1 phát qua cổng — trúng dù địch đứng đâu trên sàn.
    if(this.type==='boxingcat' && !this.dead) _bxTick(this);
    if(this.type==='bruceleecat' && !this.dead) _kfTick(this);   // 🥋 nguyên clip kung fu: mỗi cú đấm trong clip = 1 đòn combo, gồng cuối hồi máu
    if(this.type==='azel' && !this.dead) _azTick(this);   // 🎧 nguyên clip beatbox: mỗi nhịp của bài = 1 đòn           // 🎧🍳 mỗi nhịp dubstep = 1 bước nấu   // 🥊 đấm khởi động → tích dame → chạm là đấm

    if(this.type==='slapcat' && !this.dead){
      if(this._slapCD===undefined) this._slapCD=120;
      if((this._slapFreeze||0)>0) this._slapFreeze--;
      this._slapCD=Math.max(0,this._slapCD-1);
      if(this._slapCD<=0 && e && !e.dead){
        this._slapCD=120;                 // 2s
        this._slapFreeze=30;              // khựng lại đúng 0.5s lúc vung tay
        _slapOpen(this, e);
        this.actionState='attack'; this.actionTimer=24; this.attackAvatarTimer=24;
        playSample('punch2',0.6);
      }
    }

    // ===== 🦟 MOSQUITO VIOLIN =====
    // Chưa nối được dây nào: +20% tốc chạy (xem effectiveTop) + vo ve liên tục. LẦN ĐẦU chạm vào một kẻ địch thì
    // cắm 1 sợi dây vào con đó SUỐT TRẬN — chạm bao nhiêu con thì nối bấy nhiêu dây. Có dây đầu tiên là bắt đầu
    // kéo violin; mỗi nhịp bài nhạc bắn 1 xung âm chạy dọc dây (xem _mvPulse + vòng cập nhật mvPulses).
    if(this.type==='mosquitoviolin' && !this.dead){
      if(!this._mvLinks) this._mvLinks=[];
      // dọn mục tiêu đã chết khỏi danh sách dây
      for(let _i=this._mvLinks.length-1;_i>=0;_i--){
        const _t=this._mvLinks[_i];
        if(!_t || _t.dead || (_t.hp!==undefined && _t.hp<=0)) this._mvLinks.splice(_i,1);
      }
      // chạm vào địch (kể cả quân triệu hồi có máu) → nối dây, chỉ tính lần ĐẦU với mỗi con
      const _mvTry=(o)=>{
        if(!o || o.dead || (o.hp!==undefined && o.hp<=0) || o.team===this.team) return;
        if(this._mvLinks.indexOf(o)>=0) return;
        // 📏 DÙNG ĐÚNG chuẩn chạm cận chiến của cả game (MELEE_REACH, 16 chỗ khác đều xài) thay cho +4 tự chế.
        // +4 gần như TRÙNG KHÍT với khoảng cách mà _bounceFighters đã đẩy 2 thân ra → cửa sổ nối dây mỏng tới
        // mức đo được 20s chỉ lọt đúng 1 lần (gần nhất 76 trong khi cần 78), nên hết dây là Mosquito đứng
        // không suốt trận. Lỗi càng nặng ở 2vs2/LAST ONE STANDING vì thân nhỏ đi 20% kéo bán kính nhỏ theo.
        if(Math.hypot(o.x-this.x,o.y-this.y) > this.size+o.size+MELEE_REACH) return;
        this._mvLinks.push(o);
        spawnParticles(this.x,this.y,'#ff5252',12,false,true);
        floatTexts.push({x:this.x,y:this.y-this.size-20,text:'🎻',color:'#ff5252',life:40,big:true});
        playSample('punch1',0.4);
        addShake(4,6);
      };
      for(const _f of fighters) _mvTry(_f);
      for(const _arr of _hpSummonArrays()) for(const _u of _arr) _mvTry(_u);
      // âm thanh: chưa có dây thì vo ve loop; có dây rồi thì tắt vo ve, chuyển sang kéo violin
      if(this._mvLinks.length===0){
        if(!this._mvBuzz){
          this._mvBuzz = AUDIO_SAMPLES['mosquito_violin']?.cloneNode() || null;
          if(this._mvBuzz){ this._mvBuzz.loop=true; this._mvBuzz.volume=0.5; _registerBgMusic(this._mvBuzz,0.5); _mixRoute(this._mvBuzz); }
        }
        if(this._mvBuzz && this._mvBuzz.paused) this._mvBuzz.play().catch(()=>{});
      } else {
        if(this._mvBuzz){ try{ this._mvBuzz.pause(); }catch(e){} this._mvBuzz=null; }
        // đang trong 1s nghỉ giữa 2 bài thì KHÔNG gọi lại _startPiano (gọi lại là vào bài mới ngay, mất khoảng nghỉ)
        if(!this._pianoAudio && !this._mvWaiting) _startPiano(this);
      }
    }

    // ===== 🐕 INFINITY DOGE (thân gốc) =====
    // Không có đòn đánh riêng: VA vào địch là gây 60 dame (có nhịp nghỉ để không ăn dame mỗi frame).
    if(this.type==='infinitydoge' && !this.dead){
      if((this._idSplitFx||0)>0) this._idSplitFx--;
      this._idHitCD=Math.max(0,(this._idHitCD||0)-1);
      if(this._idHitCD<=0){
        const _t=_findClosestEnemy(this.team,this.x,this.y);
        if(_t && !_t.dead && Math.hypot(_t.x-this.x,_t.y-this.y) < this.size+_t.size+_idReach(this)){
          _t.takeDamage(ID_DMG,this);
          this._idHitCD=40;
          playSample('infdoge_bonk',0.85);
        }
      }
    }

    // ===== 😿 CRYING CAT TEAM — CÒN 1 MÌNH: chiêu "nối nước mắt" =====
    // Thay hẳn đòn đấm tay thường: cứ 2s bắn 1 sợi dây nước mắt nối tới địch gần nhất, dính đúng 3s
    // (2s < 3s nên sợi gần như luôn nối liên tục, mỗi 2s chỉ ngắm lại đúng mục tiêu), gây 25 dame mỗi 0.5s
    // suốt lúc dính. Dùng lại đúng phong cách vẽ sợi nước mắt phát sáng giữa 3 thân (xem vòng update cryCats),
    // chỉ đổi điểm cuối từ "thân đồng đội" sang "địch".
    if(this.type==='cryingcat' && !this.dead && this._ccAlone){
      // ⚠️ tên biến PHẢI khác _ccLinkCD: cái đó là nhịp hồi của SÁT THƯƠNG SỢI NỐI, ghim trên NẠN NHÂN.
      // Trùng tên thì mèo đơn độc đứng trúng sợi nối của đội Crying Cat khác sẽ bị ghi đè nhịp bắn tia của nó.
      this._ccBeamCD=Math.max(0,(this._ccBeamCD||0)-1);
      if(this._ccBeamCD<=0){
        const _ccE=this.enemy;
        if(_ccE){ this._ccLinkTarget=_ccE; this._ccLinkT=180; } // 3s
        this._ccBeamCD=120; // 2s tới lần ngắm lại kế tiếp
      }
      if(this._ccLinkT>0){
        this._ccLinkT--;
        const _lt=this._ccLinkTarget;
        if(!_lt || _lt.dead || (_lt.hp!==undefined && _lt.hp<=0)) this._ccLinkTarget=null;
        else {
          this._ccLinkDmgCD=Math.max(0,(this._ccLinkDmgCD||0)-1);
          if(this._ccLinkDmgCD<=0){
            _lt.takeDamage(25, this);
            _hitParticles(_lt.x,_lt.y,'#4fc3f7',5,false,true);
            this._ccLinkDmgCD=30; // 0.5s
          }
        }
      } else {
        this._ccLinkTarget=null;
      }
    }
    // ===== 😿 CRYING CAT TEAM =====
    // Thành viên 1 = chính Fighter này. 2 thành viên còn lại nằm trong cryCats, mỗi con 350 máu,
    // di chuyển/đánh nhau y như meme thường (xem vòng update riêng của cryCats).
    // 😿 THÂN CHÍNH cũng đánh y hệt 2 con kia: chạm địch là 40 dame, cùng nhịp hồi chiêu 0.8s.
    // Trước đây chỉ 2 con companion mới có đòn này, con đang điều khiển thì đụng vào địch chẳng làm gì.
    // ⚠️ CÒN 1 MÌNH (_ccAlone) thì KHÔNG đấm tay thường nữa — đã chuyển hẳn sang chiêu nối nước mắt ở trên.
    if(this.type==='cryingcat' && !this.dead && !this._ccAlone){
      this._ccAtkCD=Math.max(0,(this._ccAtkCD||0)-1);
      if(this._ccAtkCD<=0){
        // chạm con nào là con đó mất máu — quét MỌI địch đang chạm chứ không chỉ mục tiêu gần nhất
        let _trung=false;
        const _danh=(u)=>{
          if(!u || u.dead || u.team===this.team || (u.hp!==undefined && u.hp<=0)) return;
          if(Math.hypot(u.x-this.x, u.y-this.y) >= this.size+u.size+MELEE_REACH) return;
          u.takeDamage(40, this);
          _hitParticles(u.x,u.y,'#4fc3f7',6,false,true);
          _trung=true;
        };
        for(const _f of fighters) if(_f!==this) _danh(_f);
        for(const _arr of _hpSummonArrays()) for(const _u of _arr) _danh(_u);
        if(_trung){ playSample('punch1',0.5); this._ccAtkCD=48; this.flash=6; addShake(3,5); }
      }
    }
    if(this.type==='cryingcat' && !this.dead && !this._ccSpawned){
      this._ccSpawned=true;
      for(let _ci=0;_ci<2;_ci++){
        const _ca=(_ci===0?-1:1)*(Math.PI/3);
        cryCats.push({
          id:'cc_'+Date.now()+'_'+_ci+'_'+Math.floor(Math.random()*99999),
          team:this.team, owner:this, memberIdx:_ci+1,   // 1 → skill1AvatarImgs, 2 → skill2AvatarImgs
          x:Math.max(40,Math.min(W-40,this.x+Math.cos(_ca)*70)),
          y:Math.max(40,Math.min(H-40,this.y+Math.sin(_ca)*70)),
          hp:350, maxHp:350, size:this.size, vx:0, vy:0, flash:0, dead:false,
          _atkCD:35, type:'cryingcatmember',
          takeDamage(dmg,attacker,isHuh,isBurn,dotIcon,hitFx){ _summonTakeDamage(this, dmg, attacker, isHuh, isBurn, dotIcon, hitFx); },
        });
      }
    }

    // ===== CAPYBARA =====
    if(this.type==='capybara' && !this.dead){
      // 🐹♻️ KHÔNG GIỚI HẠN số lần tách/hợp: dạng dung hợp tụt xuống ≤20% máu là TÁCH RA luôn, không cần đợi
      // đòn chí mạng. Tách ra mà không con nào chết thì hết giờ lại hợp về đầy 500 máu → tách tiếp → vòng lặp
      // vô hạn. Chỉ khi MẤT HẲN 1 con (_cbLostBody) thì mới vĩnh viễn hết cửa hợp lại.
      if(this._cbFused && !this._cbLostBody && this.hp<=this.maxHp*0.2) _cbSplit(this);
      if(!this._cbFused){
        // ===== DẠNG TÁCH =====
        // Bình thường thân này dùng AVATAR CHÍNH = con KHÔNG cầm dao → không có đòn đánh nào, chỉ nảy qua nảy lại
        // (đòn chém nằm ở thân kia, xem vòng update của capybaraKnives). NHƯNG nếu con không dao đã gục thì thân
        // này đang MANG THÂN CON CẦM DAO (_cbIsKnife) → phải có đủ đòn chém + rung người y như nó.
        if(this._cbSplitFx>0) this._cbSplitFx--;
        this._cbSlashCD=Math.max(0,this._cbSlashCD-1);
        this._cbNearEnemy = !!(this._cbIsKnife && e && !e.dead && dist<(this.size+e.size+22));
        if(this._cbIsKnife && e && !e.dead && this._cbSlashCD<=0 && dist<(this.size+e.size+MELEE_REACH)){
          e.takeDamage(45,this);
          this._cbSlashCD=48;
          this.actionState='attack'; this.actionTimer=18; this.attackAvatarTimer=18;
          const _cbDir = (e.x<this.x) ? -1 : 1;
          playVFX(getLibVfxImg('Slash 3'), this.x+_cbDir*this.size*0.9, this.y, 0, this.size*3.0, null, {durFrames:18, flipX:_cbDir<0});
          addShake(4,7); _hitParticles(e.x,e.y,'#b0bec5',6);
          playSample('punch1',0.6);
        }
        // ⏳ hết bài nhạc tách mà chưa mất con nào → hợp lại làm 1 + hồi đầy 500 máu
        if(!this._cbLostBody){
          this._cbRejoinT=Math.max(0,(this._cbRejoinT||0)-1);
          // 🧲 1s CHÓT: 2 con bị HÚT NGƯỢC về phía nhau, càng gần lúc chập càng nhanh. Chạm nhau là hợp luôn,
          // không cần đợi hết giờ — nên khoảnh khắc dung hợp luôn rơi đúng lúc 2 thân chồng lên nhau.
          const _cbOther=capybaraKnives.find(k=>k.owner===this && !k.dead && k.hp>0);
          this._cbSucking = !!(_cbOther && this._cbRejoinT>0 && this._cbRejoinT<=CB_SUCK_T);
          if(this._cbSucking){
            // Chốt cứng ĐIỂM HẸN + vị trí xuất phát của cả 2 thân ngay tick đầu bị hút, rồi nội suy tuyệt đối
            // theo tiến độ. Nhờ vậy 2 con chạm nhau ĐÚNG lúc bài nhạc tách hết, không bị vật lý nảy kéo lệch.
            if(!this._cbSuckTo){
              this._cbSuckTo={x:(this.x+_cbOther.x)/2, y:(this.y+_cbOther.y)/2};
              this._cbSuckFrom={x:this.x, y:this.y};
              _cbOther._cbSuckFrom={x:_cbOther.x, y:_cbOther.y};
            }
            const _sp=1-this._cbRejoinT/CB_SUCK_T;                     // 0→1
            const _ez=_sp*_sp;                                          // đầu chậm, cuối rít lại rất nhanh
            const _T=this._cbSuckTo, _F=this._cbSuckFrom;
            this.x=_F.x+(_T.x-_F.x)*_ez; this.y=_F.y+(_T.y-_F.y)*_ez;
            this.vx=(_T.x-_F.x)*0.02; this.vy=(_T.y-_F.y)*0.02;
            if(tick%2===0){
              const _ta=Math.atan2(this.y-_T.y,this.x-_T.x)+(Math.random()-0.5)*0.8;
              particles.push({ x:this.x+Math.cos(_ta)*this.size*0.9, y:this.y+Math.sin(_ta)*this.size*0.9,
                vx:-Math.cos(_ta)*(1+_sp*3), vy:-Math.sin(_ta)*(1+_sp*3),
                color:_sp>0.6?'#ffd54f':'#c9a86a', gravity:0, life:12+Math.random()*8, maxLife:20, size:1.4+Math.random()*2.2 });
            }
          }
          if(this._cbRejoinT<=0){
            const _other=capybaraKnives.find(k=>k.owner===this && !k.dead && k.hp>0);
            if(_other) _cbTriggerFusion(this);
            else this._cbLostBody=true;
          } else if(this._cbRejoinT%60===0){
            floatTexts.push({x:this.x,y:this.y-this.size-20,text:String(Math.ceil(this._cbRejoinT/60)),color:'#ffd54f',life:34});
          }
        }
      } else {
        // ===== ĐÃ DUNG HỢP: CHỈ CÓ ĐÚNG 1 SKILL — lao húc. Không còn đòn chém cận chiến nào.
        // Nhịp: nghỉ 2.5s (150 tick) → đứng yên tích lực 1s (60 tick) → lao thẳng theo vector đã khoá.
        // Húc trúng: 150 dmg + ĐẨY VĂNG mạnh (văng vào tường còn ăn thêm dame). Trúng hay trượt đều nghỉ lại 3s.
        // Vào trận _cbChargeCD=150 nên 2.5s sau mới bắt đầu tích lực cho cú húc đầu tiên (đã giảm 0.5s chờ).
        if(this._cbFuseFlash>0) this._cbFuseFlash--;
        if(this._cbDashing){
          this._cbDashTimer--;
          if(e && !e.dead){
            const _cdx=e.x-this.x, _cdy=e.y-this.y, _cd=Math.sqrt(_cdx*_cdx+_cdy*_cdy)||1;
            if(_cd<this.size+e.size+10){
              e.takeDamage(150,this);
              const _cnx=_cdx/_cd, _cny=_cdy/_cd;
              e.vx+=_cnx*21; e.vy+=_cny*21;   // CHỈ đẩy văng — KHÔNG bật _slammed, tức không có dame đập tường
              _cbRamImpactFx(e, Math.atan2(_cdy,_cdx));
              playSample('punch2',0.8);
              this._cbDashing=false; this._cbDashTimer=0;
              this._cbChargeCD=150; // 2.5s (giảm 0.5s so với 3s ban đầu)
            }
          }
          if(this._cbDashing && this._cbDashTimer<=0){ this._cbDashing=false; this._cbChargeCD=150; } // húc trượt
        } else if(this._cbCharging){
          this._cbChargeTimer--;
          // 💨 hiệu ứng TÍCH LỰC: bụi bị hút về phía sau + tia sáng dồn vào thân, càng gần lúc lao càng dồn dập
          {
            const _cp=1-this._cbChargeTimer/60;                  // 0→1 tiến độ tích
            const _ang=e ? Math.atan2(e.y-this.y,e.x-this.x) : (this._lastAngle||0);
            if(tick%2===0){
              const _pa=_ang+Math.PI+(Math.random()-0.5)*1.1;    // bụi bắn ngược hướng sắp lao
              const _pd=this.size*(0.8+Math.random()*0.5);
              particles.push({ x:this.x+Math.cos(_pa)*_pd, y:this.y+Math.sin(_pa)*_pd,
                vx:Math.cos(_pa)*(1.4+Math.random()*2.2), vy:Math.sin(_pa)*(1.4+Math.random()*2.2)-0.4,
                color:_cp>0.6?'#ffd54f':'#c9a86a', gravity:0.02,
                life:14+Math.random()*10, maxLife:24, size:1.6+Math.random()*2.6*_cp });
            }
            if(this._cbChargeTimer===1){ addShake(6,8); playSample('punch1',0.45); }
          }
          if(this._cbChargeTimer<=0){
            this._cbCharging=false;
            if(e && !e.dead){
              const _cbAng=Math.atan2(e.y-this.y,e.x-this.x);
              this._cbDashVx=Math.cos(_cbAng)*13; this._cbDashVy=Math.sin(_cbAng)*13;
              this._cbDashing=true; this._cbDashTimer=26; // ~0.43s lao thẳng theo vector đã khoá — húc trượt nếu địch né kịp
              this.actionState='attack'; this.actionTimer=26; this.attackAvatarTimer=26;
            } else { this._cbChargeCD=60; }
          }
        } else {
          this._cbChargeCD=Math.max(0,this._cbChargeCD-1);
          // hết 3s nghỉ → đứng yên tích lực 1s rồi mới lao
          if(this._cbChargeCD<=0 && e && !e.dead){
            this._cbCharging=true; this._cbChargeTimer=60;
            floatTexts.push({x:this.x,y:this.y-this.size-18,text:'💢',color:'#ffd54f',life:40,big:true});
          }
        }
      }
    }

    // ⭐ FAN SERVICE: chạy skill riêng của người bình luận (nếu con này là nhân vật fan)
    { const _fs=_fanSkillOf(this); if(_fs && _fs.tick && !this.dead) _fs.tick(this, e, dist, touching); }

    // ===== 🦭 YUKI =====
    if(this.type==='yuki' && !this.dead && !(this._ykBounce>0)) this._ykContact();

    // ===== MEWING CAT =====
    if(this.type==='mewingcat' && !this.dead){
      // 🎵 nhạc mewing_song (~14s, dài hơn 1 lần mewing 1s nhiều): PHÁT khi đang mewing, TẠM DỪNG (không reset) khi đang dáng thường,
      // phát tiếp đúng chỗ cũ lần mewing sau, hết bài tự loop — giống hệt Nyan Cat/Maxwell
      if(this._mewPhase==='mewing' && !this._mwGojo){   // 🧿 đang/đã hoá Gojo: không bật lại nhạc mewing
        if(!this._mewMusic){
          this._mewMusic = AUDIO_SAMPLES['mewing_song']?.cloneNode();
          if(this._mewMusic){ this._mewMusic.loop=true; this._mewMusic.volume=0.75; _registerBgMusic(this._mewMusic,0.75); _mixRoute(this._mewMusic); }
        }
        if(this._mewMusic && this._mewMusic.paused){ this._mewMusic.play().catch(()=>{}); }
      } else if(this._mewMusic && !this._mewMusic.paused){
        try{ this._mewMusic.pause(); }catch(e){}
      }
      this._mewCD = Math.max(0, this._mewCD - 1);
      if(this._mewCD<=0){
        this._mewCD = 60; // 1s/lần đổi giữa dáng thường <-> mewing
        if(this._mewPhase==='normal'){
          this._mewPhase='mewing';
          // 🎲 mỗi lần bốc TRÚNG LẠI tư thế đã có, cơ hội vào tư thế CHƯA có được cộng thêm 25% cho lần sau (cộng dồn).
          // Bốc ra tư thế mới thì cộng dồn đó reset về 0.
          if(!this._mewPoses) this._mewPoses=[false,false,false,false];
          { const _need=[0,1,2,3].filter(i=>!this._mewPoses[i]);
            const _have=[0,1,2,3].filter(i=>this._mewPoses[i]);
            if(_need.length===0 || _have.length===0){
              this._mewPoseIdx = Math.floor(Math.random()*4);   // chưa có gì / đã đủ bộ → chia đều 25%
            } else {
              const _pNew = Math.min(1, _need.length/4 + (this._mewStreak||0)*0.25);
              const _pool = (Math.random() < _pNew) ? _need : _have;
              this._mewPoseIdx = _pool[Math.floor(Math.random()*_pool.length)];
            }
          }
          this.actionState='attack'; this.actionTimer=60;
          // hiện đúng 1 trong 4 ảnh mewing suốt 1s: 3 tư thế đầu dùng skill1/2/3AvatarTimer (chain có sẵn),
          // tư thế 4 mượn tạm mouthAvatarUrl (vốn của Pop Cat) — KHÔNG dùng attackAvatarUrl vì nó tự kích hoạt animation lao tới địch (_atkPop), không hợp với 1 pose đứng yên
          if(this._mewPoseIdx===0) this.skill1AvatarTimer=60;
          else if(this._mewPoseIdx===1) this.skill2AvatarTimer=60;
          else if(this._mewPoseIdx===2) this.skill3AvatarTimer=60;
          // pose 4 không cần timer riêng — nhánh vẽ tự kiểm tra _mewPhase==='mewing' && _mewPoseIdx===3 trực tiếp
          spawnParticles(this.x,this.y-this.size*0.5,'#8d6e63',10,true,false);
          addShake(3,5);
          // triệu hồi tượng đá — số lượng = _mewStatueCount, xuất hiện ngẫu nhiên từ NGOÀI mép sàn, lao vào
          const _mewStoneImgs=[MEWING_STONE_1_IMG, MEWING_STONE_2_IMG, MEWING_STONE_3_IMG];
          for(let si=0; si<Math.min(8,this._mewStatueCount*Math.pow(2,this._mewTier||0)); si++){   // 🗿 mỗi lần đủ bộ: số tượng ×2 (tối đa 8)
            const _edge=Math.floor(Math.random()*4);
            let sx,sy;
            if(_edge===0){ sx=-30; sy=Math.random()*H; }
            else if(_edge===1){ sx=W+30; sy=Math.random()*H; }
            else if(_edge===2){ sx=Math.random()*W; sy=-30; }
            else { sx=Math.random()*W; sy=H+30; }
            mewingStatues.push({
              id:'mew_'+Date.now()+'_'+si+'_'+Math.floor(Math.random()*99999),
              team:this.team, owner:this,
              x:sx, y:sy, hp:50*Math.pow(2,this._mewTier||0), maxHp:50*Math.pow(2,this._mewTier||0), size:26*Math.min(4,Math.pow(2,this._mewTier||0))*((this._mewTier||0)>=1?0.75:1),   // 🗿 mỗi lần đủ bộ: máu ×2, to ×2 (tối đa ×4) — tượng to nhỏ bớt 25%
              vx:0, vy:0, flash:0, dead:false,
              img:_mewStoneImgs[Math.floor(Math.random()*3)], // random cho đa dạng, KHÔNG liên quan tới _mewPoseIdx
              type:'mewingstatue',
              takeDamage(dmg,attacker,isHuh,isBurn,dotIcon,hitFx){ _summonTakeDamage(this, dmg, attacker, isHuh, isBurn, dotIcon, hitFx); },
            });
          }
          // 🎲 đánh dấu ô của ĐÚNG tư thế vừa bốc trúng. Bốc trùng tư thế cũ thì ô đó vốn đã sáng → không tiến thêm.
          // Chỉ khi sáng đủ CẢ 4 ô (tức đã ra đủ 4 tư thế khác nhau) mới reset thanh + tăng số tượng mỗi lần triệu hồi.
          if(!this._mewPoses) this._mewPoses=[false,false,false,false];
          const _mewNew = !this._mewPoses[this._mewPoseIdx];
          this._mewPoses[this._mewPoseIdx]=true;
          if(_mewNew){ this._mewStreak=0; spawnParticles(this.x,this.y-this.size*0.4,'#26c6da',8,false,true); }  // tư thế MỚI: reset cộng dồn + nháy hạt xanh
          else this._mewStreak=(this._mewStreak||0)+1;                                                                 // trùng tư thế cũ: +25% cho lần bốc sau
          if(this._mewPoses.every(Boolean)){
            this._mewPoses=[false,false,false,false];
            this._mewTier=(this._mewTier||0)+1;   // 🗿 đủ 4 tư thế → tượng gọi ra từ giờ TO ×2 + MÁU ×2 (thay cho tăng số tượng)
            if(this._mewTier===2 && !this._mwPurpleDone){ this._mwPurpleDone=true; if(this._mewEnd==='void') _ivStart(this); else _mwPurpleStart(this); }   // 🟣 lần thứ 2 đủ bộ → HOLLOW PURPLE · ♾️ thanh mới → INFINITE VOID
            floatTexts.push({x:this.x,y:this.y-this.size-26,text:'🗿 STATUES ×2',color:'#ffd54f',life:60,big:true});
            spawnParticles(this.x,this.y,'#ffd54f',22,false,true);   // đủ bộ 4 tư thế → nổ vàng + rung
            addShake(6,10);
          }
        } else {
          this._mewPhase='normal';
        }
      }
    }

    // ===== SMART GUY =====
    if(this.type==='smartguy' && !this.dead){
      if(this._sgResultTimer>0) this._sgResultTimer--;
      if(this._sgRestTimer>0){
        // đang nghỉ 1.5s SAU KHI tấn công/tự dame xong — chưa suy nghĩ (roll) lại, không hiện số IQ trên đầu
        this._sgRestTimer--;
        if(this._sgRestTimer<=0){
          this._sgIntervalCur = Math.round(24/(1+0.2*(this._sgThinkStacks||0)));
          this._sgCD = this._sgIntervalCur; // hết giờ nghỉ — bắt đầu chu kỳ suy nghĩ mới
        }
      } else if(this._sgProj){
        // số IQ đang bay thẳng về phía địch (đã chốt kết quả) — KHÔNG roll tiếp cho tới khi đập trúng
        const _p=this._sgProj;
        const _tgt = (e && !e.dead) ? e : null;
        if(_tgt){ _p.tx=_tgt.x; _p.ty=_tgt.y; } // bám đúng vị trí địch, luôn trúng
        const _pdx=_p.tx-_p.x, _pdy=_p.ty-_p.y, _pd=Math.sqrt(_pdx*_pdx+_pdy*_pdy)||1;
        const _pSpd=20;
        if(!_tgt || _pd<_pSpd+10){
          // ĐẬP TRÚNG — áp dụng toàn bộ hiệu ứng dựa trên _p.val
          if(_tgt){
            const _sgV=_p.val, _sgJackpot=_sgV===200, _sgDmg=_sgJackpot?_sgV*2:_sgV;
            _tgt.takeDamage(_sgDmg,this);
            _hitParticles(_tgt.x,_tgt.y, _sgJackpot?'#ffd700':'#4fc3f7', _sgJackpot?14:9, false, true);
            addShake(_sgJackpot?14:5, _sgJackpot?20:8);
            playSample(_sgJackpot?'holy_thunder':'punch2', _sgJackpot?0.9:0.6);
            if(_sgJackpot){
              const _fwColors=['#ff1744','#ffd700','#00e676','#2979ff','#ff6d00'];
              for(let fw=0; fw<5; fw++){ spawnParticles(_tgt.x+(Math.random()-0.5)*70, _tgt.y+(Math.random()-0.5)*70, _fwColors[fw], 16, false, true); }
            }
            if(_sgV<80){
              this._sgJackpotBonus=(this._sgJackpotBonus||0)+SG_LOW_BONUS; // LOW IQ: không còn tự làm chậm — thay vào đó +5% tỉ lệ ra 200 lần roll sau
            } else if(_sgV>150){
              floatTexts.push({x:this.x,y:this.y-this.size-30,text:(_sgV===200?'GENIUS':'HIGH IQ'),color:'#66bb6a',life:55,big:true});
              this._sgThinkStacks=(this._sgThinkStacks||0)+1;
              floatTexts.push({x:this.x,y:this.y-this.size-46,text:'+20% THINKING SPEED',color:'#42a5f5',life:55,big:true});
              if(_sgJackpot){
                this._sgJackpotBonus=0; // đã roll ra 200 thật — reset tỉ lệ cộng dồn
              } else {
                this._sgJackpotBonus=(this._sgJackpotBonus||0)+SG_HIGH_BONUS; // HIGH IQ (chưa phải 200) — +2% tỉ lệ ra 200 lần roll sau
              }
            } else {
              floatTexts.push({x:this.x,y:this.y-this.size-30,text:'AVERAGE IQ',color:'#bdbdbd',life:50,big:true});
            }
          }
          this._sgProj=null;
          this._sgDisplayVal=0; this._sgIsFinal=false;
          this._sgRestTimer=90; // 1.5s nghỉ trước khi suy nghĩ lại
        } else {
          _p.x+=_pdx/_pd*_pSpd; _p.y+=_pdy/_pd*_pSpd;
        }
      } else if(this._sgHoldTimer>0){
        // vừa chốt xong (giây 1.6) — GIỮ hiện số kết quả rõ ràng 0.4s nữa (không random thêm) rồi mới thực sự bắn đi/tự dame
        this._sgHoldTimer--;
        if(this._sgHoldTimer<=0){
          const _sgV=this._sgDisplayVal;
          if(_sgV===60){
            // ROLL TỆ NHẤT: tự dame + tự choáng ngay tại chỗ, không có gì để bắn đi cả
            this.takeDamage(60,null);
            this.stun=Math.max(this.stun,180); // 3s
            this._sgJackpotBonus=(this._sgJackpotBonus||0)+SG_LOW_BONUS; // 60 cũng là LOW IQ → +5% tỉ lệ ra 200
            addShake(10,16);
            spawnParticles(this.x,this.y,'#7f0000',20,false,true);
            playSample('stun',0.8);
            this._sgDisplayVal=0; this._sgIsFinal=false;
            this._sgRestTimer=90; // 1.5s nghỉ
          } else if(e && !e.dead){
            // số IQ tự bay thẳng về phía địch, đập trúng mới gây dame (xem nhánh _sgProj phía trên) — nghỉ 1.5s chỉ bắt đầu SAU KHI đập trúng
            this._sgProj = { x:this.x, y:_footY(this)+8, tx:e.x, ty:e.y, val:_sgV };
          } else {
            // không có địch để bắn — nghỉ luôn
            this._sgDisplayVal=0; this._sgIsFinal=false;
            this._sgRestTimer=90;
          }
        }
      } else if(this._sgSpinTimer>0){
        // đang quay 3 ô số (1.6s gốc, rút ngắn theo tốc suy nghĩ) — giá trị CHỐT đã roll SẴN ngay lúc bắt đầu quay,
        // 1.6s chỉ là hiệu ứng che/quay cho kịch tính (xem draw(): từng ô dừng lần lượt trái→phải theo % thời gian đã trôi)
        this._sgSpinTimer--;
        if(this._sgSpinTimer<=0){
          this._sgIsFinal=true;
          this._sgHoldTimer=24;
          this._sgResultTimer=24;
          this.actionState='attack'; this.actionTimer=20; this.attackAvatarTimer=20;
        }
      } else {
        this._sgCD = Math.max(0, this._sgCD-1);
        if(this._sgCD<=0){
          // tốc roll rút ngắn dần theo số lần đã roll >150 (thanh "tốc độ suy nghĩ"), cộng dồn không giới hạn
          const _sgSpinBase=96; // 1.6s gốc
          this._sgIntervalCur = Math.round(_sgSpinBase/(1+0.2*(this._sgThinkStacks||0)));
          this._sgSpinTimer = this._sgIntervalCur;
          // tỉ lệ ra đúng 200 (jackpot) = 1% gốc + _sgJackpotBonus (mỗi lần LOW IQ +5%, mỗi lần HIGH IQ +2%, reset khi ra 200 thật)
          this._sgDisplayVal = (Math.random()<SG_BASE_JACKPOT+(this._sgJackpotBonus||0)) ? 200 : (60 + Math.floor(Math.random()*140)); // 60-199 còn lại — CHỐT luôn từ đây, không đổi nữa trong lúc quay
          this._sgIsFinal = false;
          playSample('smartguy_roll', 0.7, this._sgIntervalCur/60, 96/this._sgIntervalCur); // cắt tiếng đúng lúc quay xong, quay nhanh thì tiếng cũng nhanh theo
        }
      }
    }

    // ===== HOLY CAT =====
    if(this.type==='holycat' && !this.dead && !this._holyAngel){   // ⚡ dạng thiên thần KHÔNG giật sét nữa (chỉ còn laze)
      this._holyCD = Math.max(0, this._holyCD - 1);
      this._holyCounterCD = Math.max(0, this._holyCounterCD - 1);
      if(this._holyCD <= 0){
        const _target = e;
        if(_target && !_target.dead){
          // đòn chính (đánh thường) LUÔN đánh trúng địch — 30% phản đòn CHỈ áp dụng cho skill phản đòn khi bị đánh (xem takeDamage())
          // Cứ đủ 5 lần giáng sét (thường + phản đòn cộng dồn) → lần CAST ĐÁNH THƯỜNG tiếp theo này biến thành 1 tia sét TO (250 dame + choáng 1s), phản đòn không bao giờ tự thành sét to
          const _holyBig = this._holyBigCount >= 5;
          const _holyDmg = _holyBig ? 250 : 120;
          _target.takeDamage(_holyDmg, this);
          if(_holyBig){ _target.stun = Math.max(_target.stun, 60); this._holyBigCount = 0; }
          else { this._holyBigCount++; }
          if(HOLY_LIGHTNING_VFX_IMG.complete && HOLY_LIGHTNING_VFX_IMG.naturalWidth>0) playVFX(HOLY_LIGHTNING_VFX_IMG, _target.x, _target.y-_target.size*0.4, 0, _target.size*6.6*(_holyBig?1.6:1), null, {durFrames:16});
          addShake(_holyBig?13:8, _holyBig?19:12);
          _hitParticles(_target.x, _target.y, '#fff176', _holyBig?26:16, false, true);
          if(_holyBig){
            floatTexts.push({x:_target.x,y:_target.y-_target.size-28,text:'JUDGMENT!',color:'#fff176',life:55,big:true});
            // 💥 thêm lực cho sét to: nứt đất tại chân mục tiêu + vòng sóng xung kích lan ra + 1 tia sét phụ lệch nhẹ cho dày
            airCracks.push({x:_target.x,y:_target.y+_target.size*0.7,angle:-Math.PI/2,life:30,maxLife:30,size:_target.size*2.2,seed:Array.from({length:32},()=>Math.random())});
            floatTexts.push({x:_target.x,y:_target.y,text:'',color:'#fff176',life:26,maxLife:26,isShockwave:true,shockR:8,maxR:_target.size*3.4});
            if(HOLY_LIGHTNING_VFX_IMG.complete && HOLY_LIGHTNING_VFX_IMG.naturalWidth>0) playVFX(HOLY_LIGHTNING_VFX_IMG, _target.x+(Math.random()<0.5?-1:1)*_target.size*0.5, _target.y-_target.size*0.3, (Math.random()-0.5)*0.3, _target.size*4.4, null, {durFrames:14});
          }
          playSample('holy_thunder', 0.85);
          this._holyCD = HOLY_BOLT_CD; // ⚡ đúng 3s thật mỗi lần giật sét
          this.actionState='attack'; this.actionTimer=30; this.attackAvatarTimer=30;
        }
      }
    }

    // ===== HECKER CAT (basic melee — main power is the reflect in takeDamage) =====
    if(this.type==='hecker' && !this.dead){
      this._heckerCD = Math.max(0, this._heckerCD - 1);
      // gục giữa chừng cũng phải cắt tiếng (khối này chỉ chạy khi còn sống → chốt chặn ở stopAllBattleMusic + takeDamage)
      this._heckerFlash = Math.max(0, this._heckerFlash - 1);
      // ⏱️ chu kỳ CỐ ĐỊNH 3s, không phụ thuộc có bị đánh hay không: hết giờ là chốt TỔNG dame đã nhận trong 3s đó,
      // đưa vào phép tính nhân/chia rồi bắt đầu gõ (2s). Cast 2s luôn kết thúc TRƯỚC khi chu kỳ 3s tiếp theo hết giờ
      // (2s < 3s) nên _heckerCalc không bao giờ bị đè — dame nhận vào TRONG lúc đang gõ vẫn được cộng dồn bình thường
      // cho chu kỳ MỚI (window đã reset ngay khi chu kỳ vừa chốt xong), đúng như yêu cầu.
      this._heckerCycleCD = Math.max(0, (this._heckerCycleCD===undefined?180:this._heckerCycleCD) - 1);
      if(this._heckerCycleCD<=0){
        this._heckerCycleCD = 180; // 3s
        const _hTotal = this._heckerDmgWindow.reduce((s,d)=>s+d.dmg,0);
        this._heckerDmgWindow = []; // đã tiêu thụ xong, chu kỳ mới tích lại từ 0
        if(_hTotal>0 && !this._heckerCalc){
          const _factor = 1.1 + 0.1*Math.floor(Math.random()*20); // 1.1 .. 3.0
          const _isMul = Math.random() < 0.5; // 50/50 nhân hay chia
          const _result = Math.round(_isMul ? _hTotal*_factor : _hTotal/_factor);
          this._heckerCalc = {
            text: `${_hTotal} ${_isMul?'×':'÷'} ${_factor.toFixed(1)} = ${_result}`,
            result: _result,
            age: 0, typed: 0, fired: false, hold: 0,
          };
          // 💻 tiếng máy tính bíp bíp trong SUỐT lúc đang tính. Bài dài 12s > 2s tính nên phải loop cho chắc,
          // và CẮT NGAY khi tính xong (xem chỗ _hc.fired) — không để nó ngân sang lúc đã bắn xong.
          _heckerStopCalcSfx(this);
          this._heckerCalcSfx = AUDIO_SAMPLES['hecker_calc']?.cloneNode();
          if(this._heckerCalcSfx){
            this._heckerCalcSfx.loop=true; this._heckerCalcSfx.volume=0.7;
            _registerBgMusic(this._heckerCalcSfx,0.7); _mixRoute(this._heckerCalcSfx);
            this._heckerCalcSfx.play().catch(()=>{});
          }
        }
      }
      // tính toán trong 2s (gõ phép tính) → bắn bolt mang kết quả về địch
      if(this._heckerCalc){
        const _hc=this._heckerCalc;
        const _CALC_DUR=120; // 2s tính toán
        if(!_hc.fired){
          _hc.age++;
          // gõ trải đều trong ~1.6s đầu, rồi giữ tới hết 2s
          _hc.typed = Math.min(_hc.text.length, (_hc.age/(_CALC_DUR*0.8))*_hc.text.length);
          if(_hc.age >= _CALC_DUR){
            _hc.fired = true;
            _heckerStopCalcSfx(this);   // 🔇 hết tính là cắt tiếng máy tính ngay lập tức
            const _hke=_findClosestEnemy(this.team, this.x, this.y);
            if(_hke && _hc.result>0){
              const _bAng=Math.atan2(_hke.y-this.y, _hke.x-this.x);
              heckerBolts.push({x:this.x, y:this.y-this.size*0.4,
                vx:Math.cos(_bAng)*11, vy:Math.sin(_bAng)*11,
                team:this.team, dmg:_hc.result, owner:this, target:_hke, life:120});
              addShake(3,5);
            }
          }
        } else {
          _hc.hold++;
          if(_hc.hold >= 26) this._heckerCalc = null; // xong, xoá để nhận đòn mới
        }
      }
      // ⛔ ĐÃ BỎ đòn cận chiến: Hecker không đánh tay đôi nữa, sát thương duy nhất là viên đạn kết quả phép tính.
    }

    // ===== 🤤 DROOLING CAT: triệu hồi 4 bản thể (độc/băng/lửa/thường), không tự đánh, hết cả 4 = thua =====
    // ===== 🦇 BAT CAT: mỗi 1s THẬT ném 2 BOOMERANG dơi — 1 cái vòng cung bên TRÁI, 1 cái bên PHẢI, cùng tự bám về địch
    //       (90 dame mỗi cái). Trên đường lướt dây móc thì ném thêm 1 BOOMERANG NỔ (xem _batThrowBoom / batRangs). =====
    if(this.type==='batcat' && !this.dead){
      this._brCD=Math.max(0,(this._brCD||0)-1);
      const _be=this.enemy;
      if(this._brCD<=0 && _be && !_be.dead && !this._isHardCC() && !(this._grappleDash>0)){
        const _base=Math.atan2(_be.y-this.y,_be.x-this.x);
        for(const _sd of [-1,1]) batRangs.push({ owner:this, team:this.team, x:this.x, y:this.y, ang:_base+_sd*1.15, side:_sd, target:_be, t:0, rot:0, boom:false });
        this._brCD=Math.round(1*60*GAME_SPEED*TIME_SCALE);
        this.actionState='attack'; this.actionTimer=14; this.attackAvatarTimer=14;
        playSample('wg_blade_throw',0.35);
      }
      // móc dây lướt về GÓC SÂN XA ĐỊCH NHẤT — cứ mỗi 5s 1 lần (hồi tính từ lúc lướt XONG, đang lướt thì đồng hồ đứng yên)
      if(!(this._grappleDash>0)) this._grappleCD = Math.max(0, this._grappleCD - 1);
      const _ge=this.enemy;
      if(_ge && !_ge.dead && this._grappleCD<=0 && this._grappleDash<=0 && !this._isHardCC()){
        { // → móc tới GÓC XA NHẤT so với địch
          const _pad=this.size+12;
          const _corners=[[_pad,_pad],[W-_pad,_pad],[_pad,H-_pad],[W-_pad,H-_pad]];
          let _far=_corners[0], _fd=-1;
          for(const [cx,cy] of _corners){ const d=(cx-_ge.x)**2+(cy-_ge.y)**2; if(d>_fd){_fd=d;_far=[cx,cy];} }
          this._grappleAnchor={x:_far[0],y:_far[1]};
          this._grappleTarget={x:_far[0],y:_far[1]};
          this._grappleDash=70;   // hồi 5s đặt lúc lướt XONG (xem nhánh lướt trong moveLogic)
          this._brBoomT=14;   // 💣 đang lướt được 1 đoạn thì ném boomerang nổ
          playSample('bat_grapple',1.0); addShake(3,4);
        }
      }
    }

    // ===== EVIL LARRY: Evil Mode (bất tử + phản đạn) + cận chiến =====
    // 💀 EVIL LARRY — PHÁP SƯ GỌI HỒN: cận chiến "nec 2" (50 dmg + độc); tầm xa mỗi 4s "nec 1" (30 dmg + độc)
    if(this.type==='evillarry' && !this.dead){
      // 🔊 2 tiếng nền chạy SONG SONG + loop suốt trận khi có Larry (tắt sạch ở stopAllBattleMusic)
      if(!this._elHorn){
        this._elHorn=AUDIO_SAMPLES['larry_horn']?.cloneNode()||null;
        if(this._elHorn){ this._elHorn.loop=true; this._elHorn.volume=0.55; _registerBgMusic(this._elHorn,0.55); _mixRoute(this._elHorn); }
      }
      // 🔀 2 bản whisper LUÂN PHIÊN (không loop từng bản): hết bản này tự nhảy sang bản kia → đỡ nghe lặp
      if(!this._elWhisper){
        const _elNextWhisper=()=>{
          this._elWhKey = (this._elWhKey==='larry_whisper') ? 'larry_whisper2' : 'larry_whisper';
          const a=AUDIO_SAMPLES[this._elWhKey]?.cloneNode()||null;
          if(!a){ this._elWhisper=null; return; }
          a.loop=false; a.volume=0.5; _registerBgMusic(a,0.5); _mixRoute(a);
          a.addEventListener('ended', ()=>{ if(!this.dead && this._elWhisper===a) _elNextWhisper(); });
          this._elWhisper=a; a.play().catch(()=>{});
        };
        this._elWhNext=_elNextWhisper;
        _elNextWhisper();
      }
      if(this._elHorn && this._elHorn.paused) this._elHorn.play().catch(()=>{});
      if(this._elWhisper && this._elWhisper.paused && this._elWhisper.currentTime===0) this._elWhisper.play().catch(()=>{});
      // 😈 KHÔNG đánh ai. Chỉ đi dọc đường vẽ ngôi sao quỷ; vẽ xong là MỌI KẺ ĐỊCH ăn 6666 (anh 20/12 tối: Larry không còn tự chết).
      if(!this._elPath){ this._elPath=_elBuildPath(this.size); this._elIdx=0; this._elDone=false; _elFontLoad(); }   // 🔥 nạp sẵn font số hiến tế
      // 🐢 tốc CỐ ĐỊNH = 75% quãng đường/tick của meme thường (đo thực tế), KHÔNG tăng dần nữa.
      // Bù lại: miễn nhiễm mọi đẩy lùi + đi xuyên qua meme khác (xem _NO_BOUNCE).
      this._elSpd=EL_SPD;
      // ✋ miễn nhiễm ĐẨY LÙI: xoá sạch vận tốc ngoại lực + cờ đập tường mỗi tick
      this.vx=0; this.vy=0; this._slammed=false;
      if(!this._elDone){
        const _tp=this._elPath[this._elIdx];
        if(!_tp){
          this._elDone=true;
          this._elBoom=42;   // ⭐ ngôi sao SÁNG BỪNG lên (xem chỗ vẽ vệt Larry)
          // ⚡ 1 tia sét đỏ vào TÂM SAO = vòng phép kích hoạt. 🐙 (anh 20/12, tham khảo nghi lễ hiến tế Cult of the Lamb)
          // CHƯA nổ ngay: cả trận đứng hình ~0.75s, xúc tu đen trồi từ hố đỏ dưới chân MỌI nạn nhân quấn chặt rồi
          // giật xuống — đúng lúc giật mới ăn 6666 (xem _elSeizeStart / _elSacrifice).
          _LIGHT_RED=true;
          _strikeLightning(W/2, H/2, 46);
          _LIGHT_RED=false;
          addShake(8,14);
          _elSeizeStart(this);
        } else {
          _elStamp(this);   // đóng dấu đoạn vừa đi qua vào bitmap vệt (xem _elStamp)
          const _dx=_tp.x-this.x, _dy=_tp.y-this.y, _d=Math.hypot(_dx,_dy);
          if(_d < Math.max(6, this.topSpeed*(this._elSpd||EL_SPD))){ const _ri=this._elIdx++; if(_ri>=6 && EL_GLYPH_AT.has(_ri-6)) _elGlyph(this,_ri); }   // 🔣 qua điểm vòng nào thì khắc chữ cổ ở đó
        }
      }
    }


  } // end doAbility

  _dogeTransform(){
    this.dogeBuffed=true;
    this._dogeBuffTimer=600; // 10s — hết giờ tự trở lại Doge thường
    this._dogeOrigTopSpeed=this.topSpeed;
    this._dogeOrigSize=this.size;
    this.topSpeed*=1.2;
    // +20% max HP — hồi máu giữ nguyên kể cả sau khi hết biến hình
    const bonus=Math.round(this.maxHp*0.2);
    this.maxHp+=bonus;
    this.hp+=bonus;
    _matchStats[this.team].healed += bonus;
    this.size*=1.5;
    this.dogeTransformFlash=40;
    addShake(10,20);
    this._dgTfN=(this._dgTfN||0)+1;
    const _hakiNew = this._dgTfN>=1 && !this._dgHaki;   // 🖤 thức tỉnh haki vũ trang NGAY lần biến hình ĐẦU (anh đổi 30/10; trước là lần 2) — giữ cho mọi lần buff sau
    floatTexts.push({x:this.x,y:this.y-this.size-30,text:_hakiNew?'ARMAMENT HAKI':'MUCH POWER',color:_hakiNew?'#c9d3ff':'#f4a460',life:80,huge:true});
    floatTexts.push({x:this.x,y:this.y-this.size-16,text:'+20% MAX HP',color:'#44ff88',life:50,big:true});
    if(_hakiNew){ this._dgHaki=true; this._dgHakiOn=performance.now(); battleFreezeTimer=Math.max(battleFreezeTimer,DG_HAKI_FREEZE);
      playSample('cine_haki',1.0); _dgFx({k:'hakion', f:this, T:DG_HAKI_FREEZE+50}); }   // (1 nhịp 1 tiếng: tiếng haki thay tiếng rage)
    else playSound('rage');
    if(!_hakiNew) _dgOnTransform(this);   // 💪 hoạt cảnh phồng cơ + nổ vàng (lần thức tỉnh haki: Doge TO SẴN, không phồng từ nhỏ, không hào quang vàng — haki lan trên 2 tay + toả HƠI NƯỚC kiểu Gear 2)
  }

  _dogeRevert(){
    this.dogeBuffed=false;
    this._dogeHitCount=0;
    if(this._dogeOrigTopSpeed!==undefined) this.topSpeed=this._dogeOrigTopSpeed;
    if(this._dogeOrigSize!==undefined) this.size=this._dogeOrigSize;
    floatTexts.push({x:this.x,y:this.y-this.size-16,text:'Doge Buff Ended',color:'#f4a460',life:50});
    _dgOnRevert(this);   // 🎈 xì hơi thu nhỏ + khói
  }

  // 📒 sổ dame (xem _dlGhi): đo máu trước / sau đòn, trừ phần đòn con lồng bên trong đã tự ghi
  takeDamage(...args){
    if(!(duoCtx||fanCtx)) return this._takeDamageGo(args);
    const by=_dmgBy, h0=this.hp, l0=this._fanLives, S={v:this, mat:null, da:0}; _dmgBy=null; _dlStk.push(S);
    try{ return this._takeDamageGo(args); }
    finally{ _dlStk.pop();
      const m=Math.max(0, S.mat!=null ? S.mat : (l0!==this._fanLives ? h0 : h0-this.hp-S.da));
      if(m>0){ _dlGhi(this, m, by||args[1]); for(let i=_dlStk.length-1;i>=0;i--) if(_dlStk[i].v===this){ _dlStk[i].da+=m; break; } } }
  }
  _takeDamageGo(args){
    if(this._dlVuc && !this._dlVuc.giet) return;   // 🕳️ đang bị kéo xuống vực: không ai chen vào được
    if(bjDuel && !bjDuel.xong && (bjDuel.b===this || bjDuel.j===this)) return;   // ⚔️ đang ĐỌ TAY: không ai mất máu vì chuyện khác, 2 con cùng tan ở cú cuối
    if(typeof jtStop!=='undefined' && jtStop && jtStop.f===this && jtStop.t>=0) return;   // ⭐ Jotaro Cat đang dừng thời gian: thế giới đứng yên, không gì chạm được Jotaro
    if(this._realType){ const rt=this._realType; this._realType=null; this.type=rt;   // 🔒 đang khoá: xử lý dame dưới đúng loại thật
      try{ return this._takeDamageCore(...args); } finally { this.type='__locked__'; this._realType=rt; } }
    return this._takeDamageCore(...args);
  }
  _takeDamageCore(dmg,attacker,isHuh=false,isBurn=false,dotIcon='',hitFx=null,isDot=false,isTrue=false){
    if(this.dead) return;
    if(this.type==='unchillguy' && _ucGone(this)) return;   // 🐺 đang tan biến: không gì đánh trúng
    if(this.type==='lebronsunshine' && _lbDamage(this,dmg,isBurn,isDot)) return;   // ☀️ 0 máu → mặt trời 3 vạch
    if(this._blLW) return;   // 😱 Beluga đang nói lời cuối: không ăn thêm đòn
    if(this._nlOff) return;   // 📺 Larry đang tắt TV
    if(this.type==='beluga' && dmg>0 && !this._blCry && _blGF(this)){ this._blCry=true; _blCryImg(); }   // 😭 dính đòn đầu trước Giant Friend → mếu khóc tới hết trận
    if(this.type==='breadcat' && this._bc && (this._bc.fused || (this._bc.px && this._bc.t>=BC_SPIN_T))) return;   // 🍞 đã vào trạng thái PHÁ HUỶ (xoay đủ 5s) / thành ổ bánh mì: không nhận dame, không hiện số dame (anh dặn 5/11)
    if(this.type==='breadcat' && this._bc && this._bc.px && dmg>0 && this._bc.t<BC_SPIN_T && !this._bc.fused){   /* xoay đủ 5s rồi thì không ngắt được nữa */   // 🍞 đang xoay: dính 3 đòn là gãy nghịch lý
      // dame LIÊN TỤC (cháy/độc/trọng lực Supreme/hố đen The Void…) giờ cũng tính: mỗi nguồn tối đa 1 đòn / 1s (anh dặn 12/11 "nhận dame 3 lần là mất" — trước DOT không tính → 4 thần thua Bread 8/8)
      let _cnt=true; if(isDot||isBurn){ const _src=(typeof _duoResolveAttacker==='function'?_duoResolveAttacker(attacker):attacker)||'dot', M=this._bc.dotT||(this._bc.dotT=new Map()); if(tick-(M.get(_src)??-999)<60) _cnt=false; else M.set(_src,tick); }
      if(_cnt){ this._bc.hits=(this._bc.hits||0)+1; if(this._bc.hits>=BC_BREAK_HITS) _bcBreak(this); } }
    if(this.type==='sans' && dmg>0 && !_susEjectKill && !_smExecKill && !_killSilent && _sxDodgeHit(this,attacker,isBurn||isDot)) return;   // 💀 25 lần né MISS mọi dạng dame, hết né mới mất máu (1 máu)
    if(_sdGone(this)) return;   // 🌑 Sus Dog đang ở trong bóng tối (rời sàn): không dính đòn nào
    if(this.type==='bibilabu' && _bbBlock(this,dmg,attacker,isBurn,isDot)) return;
    if(this.type==='shieldcat' && _shcBlock(this,dmg,attacker,isBurn,isDot)) return;   // 🛡️ đang gào: khiên chặn mọi dame (+1 kiếm)   // 🐕🛡️ 25% giơ khiên chặn (còn khiên)
    if(dmg>0 && !_susEjectKill && _btcImmune(this)){ if(!isBurn && !isDot && (this._btcImmT||0)!==tick){ this._btcImmT=tick; floatTexts.push({x:this.x,y:this.y-this.size-14,text:'IMMUNE',color:'#ffffff',life:24}); } return; }   // 🐱 Cat God đang hiện: bất tử
    // ⚔️ JONINN CHEEMS ĐỠ ĐÒN không phải đạn bay (cận chiến, AOE, tia...): cùng luật gạt — 30% / đang trong 1s đỡ liên tục, hết 1s nghỉ 4s.
    //    Đỡ được thì KHÔNG mất máu nhưng cũng KHÔNG phản lại. Cháy/độc (DOT) không đỡ; đạn đã tung xúc xắc lúc va chạm thì bỏ qua.
    if(this.type==='samuraicheems' && dmg>0 && !isBurn && !isDot && !_smExecKill && !_susEjectKill && attacker!==this && this._smRollTick!==tick
       && !this._smDash && !this._smPre && !this._smSheathe && _smRoll(this,false)){
      const _ax=(attacker && attacker.x!==undefined)?attacker.x:this.x+(this._lastFacingLeft?-1:1), _ay=(attacker && attacker.y!==undefined)?attacker.y:this.y;
      _smParryFx(this,_ax,_ay,true); return;
    }
    if(this.type==='ninjacat' && dmg>0 && !isBurn && !isDot && !isTrue && attacker && attacker!==this && attacker.team!==this.team && _njGenGuard(this,attacker)) return;   // 👁️ ảo thuật: đòn xuyên qua (Kamui)
    if(this.type==='feuerkatze' && dmg>0 && _fkSalute>0 && (this._fkSaluteNow||0)>0) dmg*=0.2;   // 🫡 đang chào cờ hát quốc ca: giảm 80% dame từ MỌI nguồn (anh dặn 10/11)
    // 🔢 CHUẨN HOÁ số dame về SỐ NGUYÊN ngay tại nguồn DUY NHẤT này — mọi đòn dame trong toàn bộ game (bất kể nhân vật/công
    // thức nào tính ra số lẻ) đều đi qua đúng 1 hàm takeDamage(), nên chặn ở đây là chặn được TẤT CẢ, không cần sửa từng
    // công thức riêng lẻ ở từng nhân vật. Làm tròn TRƯỚC khi trừ máu/hiện số nổi, không phải làm tròn sau khi hiển thị.
    if(this.type==='steve' && dmg>0 && !isTrue) dmg=_stvDef(this,dmg,isBurn||isDot);
    if(this.type==='floppa' && dmg>0 && !isTrue) dmg=_fpDmgIn(this,dmg);   // 🛡️ Floppa có bảo vật: khiên giảm 30% mọi dame   // ⛏️ giáp kim cương + khiên giảm dame
    if(this.type==='angrycat' && dmg>0) _acOnHit(this,isDot||isBurn);   // 😾 bị đánh +5 tức
    if(typeof dmg==='number') dmg=Math.round(dmg);
    // trận đã kết thúc (có người chết ở tick TRƯỚC) — người thắng miễn nhiễm. Chết CÙNG tick này thì vẫn cho qua, để 2 bên có thể cùng chết (double K.O.)
    // 🥊 3-Way Battle / 👥 2vs2: KHÔNG áp dụng — 1 người chết chỉ loại người đó, người khác vẫn phải đánh tiếp bình thường
    // (thiếu !duoCtx ở đây từng khiến 2vs2 hễ có 1 người chết là CẢ TRẬN ngừng nhận dame luôn, kể cả đồng đội còn sống)
    // ⭐ Commenter Battle cũng là trận NHIỀU người như 3-Way/2vs2: 1 con ngã không có nghĩa là hết trận,
    //    nên không được khoá dame. Thiếu !fanCtx ở đây làm cả sàn bất tử ngay sau cái chết đầu tiên.
    if(!ffa3Ctx && !duoCtx && !fanCtx && !bossCtx && !(this._smnOwner && this._smnOwner.dead) && fighters.some(f=>f.dead && !f._smnOwner && f._deathTick!==tick)) return;   // 👥 (06/12) quân Summoner mồ côi vẫn phải vỡ được (Team Battle kẹt: chủ chết, quân đứng mãi)   // 📖 quân triệu hồi của Summoner Cat chết KHÔNG khoá trận
    // 🥊 hộp trợ giúp +30% dame (Rick Roll dùng chung, mọi mode) — khuếch đại NGAY TẠI ĐÂY vì mọi đòn dame trong game
    // (mọi nhân vật) đều đi qua đúng 1 hàm này. ⚠️ hầu hết đạn bay (projectile) không truyền thẳng Fighter thật làm
    // attacker mà truyền tạm 1 object rỗng {team,x,y}, nên phải dùng _duoResolveAttacker() (Fighter thật thì trả thẳng,
    // placeholder thì đoán người gần nhất cùng team) — hàm này ĐÃ tổng quát cho cả team 1 người (Solo/Tournament/3-Way)
    // lẫn team nhiều người (2vs2/Commenter có thu phục), không cần tách riêng theo mode như trước nữa.
    if(attacker && attacker.team!=null && dmg>0 && !isTrue){
      const _dmgBuffAtkF = _duoResolveAttacker(attacker);
      if(_dmgBuffAtkF && (_dmgBuffAtkF._ffa3DmgBuffTimer||0)>0) dmg=Math.round(dmg*1.3);
    }
    // ⭐ FAN BATTLE: buff +% dame quay được áp cho CẢ PHE FAN (team 0 — con của fan và mọi con đã thu phục).
    // Phải tra theo .team chứ không theo attacker: đạn bay truyền attacker giả {team,x,y} nên đọc thuộc tính
    // trên attacker sẽ trượt sạch với mọi nhân vật đánh xa (đúng cái bẫy đã ghi ở khối trên).
    if(fanCtx && fanBuff && fanBuff.dmgMul>1 && attacker && attacker.team===0 && dmg>0 && !isTrue){
      dmg=Math.round(dmg*fanBuff.dmgMul);
    }
    if(bossCtx && attacker && attacker.team===1 && dmg>0 && !isTrue) dmg=Math.round(dmg*BOSS_DMG_MUL);   // 👹 Boss Raid: Evil Gary +50% dame
    if(dmg>0 && !isTrue) dmg=_egNerf(attacker,dmg);   // 🪦 Evil Gary: mọi sát thương gây ra −30%
    if(dmg>0 && typeof _wzMudSink==='function' && _wzMudSink(this)>0.5) dmg=Math.round(dmg*WZ.MUD_VULN);   // 🟤 (anh 10/12) đang lún bùn Wizard Cat: ăn thêm 20% MỌI dame
    // 🤖 Gundam đỡ trọn MỌI dame, kể cả sát thương chuẩn (anh báo 11/11: đòn chuẩn lọt thẳng vào mèo → chết thường, vỡ mảnh) · đòn giết ngay (_forceKill) → Gundam nổ luôn
    if(this.type==='mechaniccat' && this._gd && this._gd.on && dmg>0){ if(_killSilent) _gdExplode(this,attacker); else _gdArmorHit(this,dmg,attacker); return; }
    // 📊 cột TAKEN — ghi TRƯỚC mọi block/hấp thu/redirect để tính cả dame bị chặn, NHƯNG chỉ tính dame
    //    nhắm vào CHÍNH NHÂN VẬT NÀY. Dame mà quân triệu hồi của nó hứng hộ KHÔNG được cộng vào đây
    //    (xem _summonTakeDamage/_dmgSoldier), nếu không TAKEN sẽ vọt cao vô lý so với thanh máu.
    if(attacker && attacker.team!=null && dmg>0 && _matchStats[this.team]){ _matchStats[this.team].attempted += dmg; }
    // 👥 2vs2 / ⭐ Commenter: DEALT / TAKEN từng người ghi theo MÁU THẬT ở takeDamage() → _dlGhi
    // 🐌 GARY: đang trong hoạt ảnh biến hình khổng lồ → miễn nhiễm hoàn toàn, không thể bị giết giữa chừng.
    // ⚠️ phải chặn Ở ĐÂY (đầu hàm), KHÔNG phải ở khu vực kiểm tra chết phía dưới — dưới đó máu đã bị trừ mất rồi.
    if(this.type==='gary' && (this._gMorphT||0)>0 && dmg>0 && !_susEjectKill) return;
    // 😎 CHILL GUY: đang trong 2s bất tử (SKILL 2, xem chỗ kích hoạt phía dưới) — chặn dame ngay tại đây, TRƯỚC mọi thứ khác, kể cả true damage
    // 🦭 YUKI đang trong cú NẢY (bay nhanh sau khi ăn đòn) → cứng người hơn, chịu ít hơn 25% sát thương.
    // Đặt SỚM ở đây để mọi thứ phía sau (trừ máu, gom dame phản, rung thạch) đều dùng con số đã giảm.
    if(this.type==='yuki' && (this._ykBounce||0)>0 && dmg>0) dmg=Math.max(1, Math.round(dmg*0.75));
    // 🗿 GIGACHAD: đã đổi form (quá ngưỡng size) → -35% sát thương nhận từ MỌI nguồn (kể cả true damage, giống yuki ở trên).
    // Đặt SỚM để mọi thứ phía sau (trừ máu, thống kê TAKEN...) đều dùng đúng con số đã giảm.
    if(this.type==='gigachad' && dmg>0 && _gcBig(this)) dmg=Math.max(1, Math.round(dmg*0.65));
    // 👹 TROLL FACE dạng ÁC MỘNG: chịu ít hơn 25% sát thương từ MỌI nguồn (kể cả true damage/DOT) — đặt cùng
    // nhóm Yuki/Gigachad ở đây để mọi thứ phía sau (trừ máu, thống kê TAKEN...) đều dùng đúng con số đã giảm.
    if(this.type==='trollface' && this._tg && dmg>0) dmg=Math.max(1, Math.round(dmg*0.75));   // (anh 10/12) giảm 25% sát thương CHỈ còn ở dạng Trollge — dạng nhện không giảm
    // 😾 BERSERK CAT: mỗi 3% máu đã mất = giảm 1% sát thương nhận vào (mọi nguồn)
    if(this.type==='berserkcat' && dmg>0) dmg=Math.max(1, Math.round(dmg*(1-_bkStacks(this)/100)));
    // 🐶🗼 CHONKY DOG: đang hoá to / đang to (phình, đổ, nằm, dậy) → chịu ít hơn 50% sát thương
    if(this.type==='chonkydog' && this._cdgPhase && dmg>0) dmg=Math.max(1, Math.round(dmg*0.5));
    // 🎷 EPIC SAX GUY: đang thổi sax thì chịu ít hơn 35% sát thương từ mọi nguồn
    if(this.type==='epicsaxguy' && this._esgPhase==='play' && !this._esgStunned && dmg>0) dmg=Math.max(1, Math.round(dmg*0.65));
    // 🧛 VAMPIRE CAT: đặc biệt sợ LỬA — GẤP ĐÔI sát thương từ MỌI nguồn cháy/burn DOT (không riêng ai gây ra),
    // KHÔNG áp dụng cho độc/DOT khác (isDot chung) — chỉ đúng burn thôi.
    // Đặt sớm cùng nhóm Yuki/Gigachad để mọi thứ phía sau (trừ máu, thống kê) dùng đúng con số đã nhân.
    if(this.type==='vampirecat' && dmg>0 && isBurn) dmg=Math.round(dmg*2);
    if(_idTrueDmg>0){ dmg=_idTrueDmg; _idTrueDmg=0; }   // 🗡️ kiếm InaudibleDisc: bỏ qua mọi kiểu giảm dame ở trên
    // 🗿 GIGACHAD: MỖI LẦN thật sự ăn ĐÒN TẤN CÔNG từ đối thủ (dmg>0) → chính nó +2% size, ĐỐI THỦ VỪA ĐÁNH -2% size,
    // không giới hạn số lần cộng dồn. Phải dùng _duoResolveAttacker() vì đạn bay chỉ truyền {team,x,y} giả,
    // không truyền thẳng Fighter thật — không đoán ra được thì bỏ qua phần "thu nhỏ đối thủ" (không có ai để thu nhỏ).
    // ⚠️ LOẠI TRỪ isBurn/isDot: cháy/độc tự tích luỹ mỗi 0.5s là NHIỀU NHỊP DAME NHỎ của CÙNG 1 đòn đã trúng từ
    // trước, không phải "bị đánh trúng" thêm lần nào — đo thực tế trước khi sửa: đấu với Adolf Catler (đốt liên
    // tục) chỉ 8.7s là đã to gấp rưỡi, sau 30s to gấp 5.4 lần, ăn hẳn 41 "lần cộng dồn" chỉ từ 1 cú chạm ban đầu.
    if(this.type==='gigachad' && dmg>0 && attacker && !isBurn && !isDot){
      _gcStack(this);   // 🗿 mỗi đòn ăn được: +2% dame
      _gtOnHit(this);   // 🗿 đếm đòn tấn công đã ăn → đủ GT_HITS thì hoá TITAN
      const _gcAtkF=_duoResolveAttacker(attacker);
      // 🗿 ĐỐI THỦ vừa đánh chỉ bị THU NHỎ 3% (cộng dồn) — KHÔNG còn bị trừ dame nữa
      if(_gcAtkF && _gcAtkF!==this) _gcAtkF.size = Math.max(4, _gcAtkF.size*0.98);   // −2% (anh giảm 11/11, trước −3%)
    }
    // (Fan Battle mượn NGUYÊN cơ chế này qua buff "5s IMMORTAL" — cùng dùng _cgInvT nên được luôn cả
    //  hiệu ứng lửa đỏ và cách chặn dame, không viết lại gì)
    if((this._cgInvT||0)>0 && dmg>0 && !_susEjectKill && !_smExecKill){
      floatTexts.push({x:this.x,y:this.y-this.size-14,text:'😎',color:'#ffffff',life:26,big:true});
      return;
    }
    // 🧛 VAMPIRE CAT: đang tan thành đàn dơi bay né (xem _vampDashT ở moveLogic()) → miễn nhiễm hoàn toàn mọi
    // nguồn sát thương, kể cả true damage — thân đã tan ra thành dơi thì không còn gì để trúng đòn cả.
    if(this.type==='vampirecat' && (this._vampDashT||0)>0 && dmg>0 && !_susEjectKill) return;
    // 🐈‍⬛ FRIEND đang hoá bóng đêm lao xuyên → miễn nhiễm MỌI sát thương
    if(_FR_TYPES.has(this.type) && (this._frDashT||0)>0 && dmg>0 && !_susEjectKill) return;
    // 💂 SUS DOG — BẢO VỆ: miễn nhiễm trọn 2 lần nhận sát thương kế tiếp (mọi nguồn)
    if(this.type==='susdog' && (this._sdShield||0)>0 && dmg>0 && !_susEjectKill){
      this._sdShield--;
      floatTexts.push({x:this.x,y:this.y-this.size-14,text:'🛡️',color:'#90caf9',life:30,big:true});
      _sdFxPush({k:'shieldHit', o:this, T:16});   // 🛡️ khiên loé sáng
      return;
    }
    // 🐕 CALM DOG: mỗi 100 dame nhận vào (cộng dồn) trừ thêm 1s (60 tick) khỏi đồng hồ hẹn giờ (_cdTimer, xem doAbility()).
    // Dùng while để 1 đòn to (VD 350 dame) trừ đúng 3 lần liền (3s) chứ không bỏ sót phần dư — không dùng chung
    // biến với _cgTaken/_cdTimer của skill khác, hai skill này của Calm Dog cũng không lồng vào cơ chế nào khác.
    if(this.type==='calmdog' && dmg>0 && !this.dead && !this._cdHowling){ // đang hú thì không rút ngắn thêm nữa
      this._cdDmgAccum=(this._cdDmgAccum||0)+dmg;
      while(this._cdDmgAccum>=100){
        this._cdDmgAccum-=100;
        this._cdTimer=Math.max(0,(this._cdTimer===undefined?780:this._cdTimer)-60);
      }
    }
    // 😿 DEPRESSED CAT: thỉnh thoảng mếu máo 1 câu khi bị đánh (bong bóng thoại kiểu Chill Guy) — cách ít nhất 2.5s + 45% mới nói, đỡ dồn dập
    if(this.type==='depressedcat' && dmg>0 && !this.dead && !isBurn && !isDot && !psCine && !cbCine){
      const _now=performance.now();
      if(_now-(this._dpSayT||-1e9)>2500 && Math.random()<0.45){ this._dpSayT=_now;
        const _L=DEPRESSED_LINES[(Math.random()*DEPRESSED_LINES.length)|0]; this._cgSay={ text:_L, life:72, maxLife:72, red:false }; }
    }
    // 😎 CHILL GUY: GHI SỔ tổng dame đã ăn + buông 1 câu chill ngẫu nhiên mỗi lần trúng đòn (không tính DOT để đỡ spam chữ)
    if(this.type==='chillguy' && dmg>0 && !this.dead){
      this._cgTaken=(this._cgTaken||0)+dmg;
      if(!isBurn && !isDot){
        this._cgLineCD=Math.max(0,(this._cgLineCD||0)-1);
        if(this._cgLineCD<=0){
          this._cgLineCD=2; // cách 2 đòn mới thoại 1 lần — dày quá thì rối chữ
          const _cgL=CHILLGUY_LINES[(Math.random()*CHILLGUY_LINES.length)|0];
          this._cgSay={ text:_cgL, life:72, maxLife:72, red:false };
        }
      }
      // 😤 SKILL 1 — SONG PHI: kích hoạt khi TỔNG dame đã chịu chạm mốc 1000, KHÔNG liên quan gì tới máu hiện tại
      // hay skill bất tử. Chỉ mở khoá cú đá + tăng tốc. Bất tử (_cgInvT) là SKILL RIÊNG, xem chỗ khác trong
      // takeDamage() — kích hoạt bởi đòn chí mạng, hoàn toàn độc lập, KHÔNG được gán ở đây nữa.
      if(!this._cgAwake && this._cgTaken>=1000){
        this._cgAwake=true;
        this.topSpeed=(this.topSpeed||1)*1.25; // +25% tốc chạy
        this._cgLineCD=0;
        addShake(15,20); koZoom=Math.max(koZoom,0.9);
        spawnParticles(this.x,this.y,'#ff5252',26,false,true);
        spawnParticles(this.x,this.y,'#ffffff',16,false,true);
        this._cgSay={ text:'ENOUGH.', life:80, maxLife:80, red:true };
        playSample('holy_thunder',0.9);   // 😎 thức tỉnh — Chill Guy giữ tiếng sét
      }
    }
    // OIIA Cat: -25% sát thương khi đang xoay HOẶC đã vào dạng Hiphop vĩnh viễn (bỏ qua nếu là true damage)
    if(!isTrue && this.type==='uiacat' && (this.oiiaSpinTimer>0 || this._uiaHiphop)){
      dmg = Math.round(dmg * 0.75);
    }
    // German Cat: -25% sát thương khi đang phát biểu (bỏ qua nếu là true damage) — mọi char giảm dame tối đa chỉ -25%
    if(!isTrue && this.type==='germancat' && this.germanSpeechTimer>0){
      dmg = Math.round(dmg * 0.75);
    }
    // Spider Cat: giảm dame nhận vào theo tốc độ hiện tại (speed×3%, tối đa 50%) — CHO PHÉP vượt trần -25% chung vì đây là cơ chế đặc thù riêng, tốc càng cao càng khó trúng đòn nặng
    if(!isTrue && this.type==='spidercat'){
      const _spReduce=Math.min(50,(this.topSpeed||1)*3);
      dmg = Math.round(dmg * (1-_spReduce/100));
    }
    // 😱 Scream Cat: KHÔNG hét khi bị đánh nữa — chỉ GHI NHỚ dame lớn nhất từng nhận trong 1 đòn (hiện số trên đầu).
    //    Cứ mỗi 2s nó hét 1 lần với đúng con số đó (xem _scScream).
    if(this.type==='screamcat' && dmg>0 && !this.dead && dmg>(this._scMax||10)){ this._scMax=dmg; this._scPop=18; }
    // Hecker Cat: nhận dame KHÔNG phản ngay — chỉ CỘNG DỒN vào tổng của chu kỳ 3s hiện tại (xem _heckerCycleCD ở update()),
    // hết chu kỳ mới thật sự tính phép tính nhân/chia trên TỔNG đó rồi gõ 2s → bắn kết quả về địch.
    if(this.type==='hecker' && dmg>0 && !this.dead){
      this._heckerDmgWindow.push({dmg, t:Date.now()});
      this._heckerFlash = 32;
    }
    // ricardo dodge: 50% miss chance while dancing
    if(this.type==='ricardo' && this.ricardoDanceTimer>0 && !_smExecKill && Math.random()<0.5){
      return;
    }
    // ricardo rage: 30% dodge even when not dancing
    if(this.type==='ricardo' && this.hp<this.maxHp*0.35 && this.ricardoDanceTimer<=0 && !_smExecKill && Math.random()<0.3){
      return;
    }
    // 🧛 VAMPIRE CAT: 25% tỉ lệ né HOÀN TOÀN — tan thành 1 đàn dơi nhỏ (VAMP_SWARM_VFX_IMG), bay áp sát về
    // phía kẻ vừa đánh trong 16 tick rồi hợp lại thành hình cũ, giãn cách 2s (120 tick) giữa 2 lần né liên tiếp.
    if(this.type==='vampirecat' && dmg>0 && (this._vampDodgeCD||0)<=0 && !_smExecKill && Math.random()<0.25){
      this._vampDodgeCD=120;
      this._vampSmoke=16;
      this._vampDashDur=16; this._vampDashT=16;
      this._vampDashFromX=this.x; this._vampDashFromY=this.y;
      let _vToX=this.x, _vToY=this.y;
      if(attacker && attacker.x!==undefined && attacker.y!==undefined){
        const _vdx=attacker.x-this.x, _vdy=attacker.y-this.y, _vd=Math.hypot(_vdx,_vdy)||1;
        const _vDash=140;
        _vToX=Math.max(this.size, Math.min(W-this.size, this.x+_vdx/_vd*_vDash));
        _vToY=Math.max(this.size, Math.min(H-this.size, this.y+_vdy/_vd*_vDash));
      }
      this._vampDashToX=_vToX; this._vampDashToY=_vToY;
      playVFX(VAMP_SWARM_VFX_IMG, this.x, this.y, 0, this.size*2.6, null, {durFrames:16, follow:this});
      playSample('vamp_bat_fly', 0.7, 16/60); // file gốc dài 3s nhưng dash chỉ 16 tick (~0.27s) — cắt tiếng đúng lúc hợp lại thành mèo, không để ngân tiếp
      floatTexts.push({x:this.x,y:this.y-this.size-14,text:'💨 NÉ',color:'#b39ddb',life:32});
      spawnParticles(this.x,this.y,'#78909c',12,false,true);
      return;
    }
    // 😎 SKILL 2 — BẤT TỬ: kích hoạt khi ĐÒN NÀY LÀ ĐÒN CHÍ MẠNG (sẽ đưa máu về ≤0), HOÀN TOÀN ĐỘC LẬP với
    // skill song phi ở trên — không cần _cgAwake, không cần đã tích đủ 1000 dame, không quan tâm đang đá hay không.
    // (_cgInvT>0 đã được chặn damage NGAY ĐẦU hàm này rồi, nên tới được đây chắc chắn đang KHÔNG bất tử.)
    // ⚠️ CHỈ ĐƯỢC 1 LẦN MỖI TRẬN (_cgSaveUsed). Trước đây thiếu cờ này: hết 2s bất tử, đòn chí mạng TIẾP THEO
    // lại kích hoạt lại từ đầu → Chill Guy đứng 1 máu đánh mãi không chết, bất tử vĩnh viễn.
    if(this.type==='chillguy' && !this.dead && !this._cgSaveUsed && (this.hp-dmg)<=0 && !_susEjectKill && !_smExecKill){
      this._cgSaveUsed=true;
      this.hp=1;
      this._cgInvT=120; // bất tử 2s
      // 🔖 đánh dấu TICK vừa kích hoạt (không dùng _cgInvT===120 vì khối đếm ngược ở đầu doAbility() luôn trừ
      // 1 TRƯỚC khi chạy tới đây trong CÙNG tick, nên giá trị 120 không bao giờ còn nguyên lúc kiểm tra được
      // nữa) — xem chỗ dùng ở doAbility(), cho phép lệch 1 tick vì takeDamage()/doAbility() của 2 fighter khác
      // nhau có thể chạy trước/sau nhau tuỳ thứ tự trong mảng fighters.
      this._cgInvJustTick=tick;
      addShake(12,17); koZoom=Math.max(koZoom,0.85);
      spawnParticles(this.x,this.y,'#ff5252',22,false,true);
      spawnParticles(this.x,this.y,'#ffffff',14,false,true);
      this._cgSay={ text:'NOT TODAY.', life:70, maxLife:70, red:true };
      playSample('holy_thunder',0.9);   // 😎 từ chối gục — Chill Guy giữ tiếng sét
      return;
    }
    // 🧛 VAMPIRE CAT: đòn SẮP GIẾT (đưa máu về ≤0) mà CHƯA từng hoá Dơi Khổng Lồ lần nào → biến hình thay vì
    // chết. Hồi THẲNG 300 HP (không phải hồi đầy maxHp), bỏ giới hạn tốc đánh (xem doAbility(), CD trở lại
    // chuẩn thay vì gấp đôi), +40% tốc chạy so với dạng mèo (xem moveLogic()/slowMult). Avatar tự đổi qua
    // rageAvatarUrl nhờ isRaging (xem draw()). CHỈ 1 LẦN — _vampBatForm chặn không cho vào nhánh này lần 2,
    // hoá dơi rồi mà chết tiếp thì rơi thẳng xuống nhánh chết chung phía dưới như bình thường.
    // 👼 HOLY CAT gục lần đầu → hoá THIÊN THẦN với 500 máu mới (chỉ 1 lần). Đòn kết liễu Joninn Cheems không chặn được biến hình.
    if(this.type==='holycat' && !this.dead && !this._holyAngel && (this.hp-dmg)<=0 && !_susEjectKill){
      this._holyAngel=true; this.maxHp=HOLY_ANGEL_HP; this.hp=HOLY_ANGEL_HP; this._hlBaseSize=this.size; this.size*=HOLY_ANGEL_SIZE; this._hlCD=Math.round(HL_FIRST_S*_egTps());   // 👼 dạng thiên thần to hơn 10% · laze đầu tiên 2s sau khi hoá
      this.flash=24; addShake(12,18); koZoom=Math.max(koZoom,0.9);
      spawnParticles(this.x,this.y,'#fffde7',26,false,true); spawnParticles(this.x,this.y,'#fff176',14,false,true);
      floatTexts.push({x:this.x,y:this.y,text:'',color:'#fff9c4',life:30,maxLife:30,isShockwave:true,shockR:10,maxR:this.size*4});
      floatTexts.push({x:this.x,y:this.y-this.size-24,text:'👼 ANGEL FORM',color:'#fff59d',life:70,huge:true});
      playSample('hl_choir',1.0);   // 👼 hoá thiên thần: hợp xướng thiên thần (phát 1 lần; dài >3s nên tự tắt khi thoát/tạm dừng theo danh sách tiếng dài)
      return;
    }
    // 🦇 máu tụt xuống ≤100 → HOÁ DƠI (1 lần). Cú đánh vẫn ăn dame bình thường; đòn đủ chết từ trên 100 thì còn lại 1 máu (không chết luôn).
    if(this.type==='vampirecat' && !this.dead && !this._vampBatForm && !this._nlHost && dmg>0 && (this.hp-dmg)<=VAMP_BAT_HP && !_susEjectKill){
      this._vampBatForm=true;
      if(this.hp-dmg<=0) dmg=Math.max(0,this.hp-1);
      this.flash=24; addShake(14,20); koZoom=Math.max(koZoom,0.9);
      spawnParticles(this.x,this.y,'#4a148c',24,false,true);
      spawnParticles(this.x,this.y,'#000000',16,false,true);
      floatTexts.push({x:this.x,y:this.y-this.size-24,text:'🦇 GIANT BAT',color:'#7c4dff',life:70,huge:true});
      playSample('vamp_bat_fly',1.0,1.6);   // 🦇 hoá dơi: tiếng đàn dơi vỗ cánh (thay tiếng sét), cắt 1.6s cho gọn
    }
    // 😿 CRYING CAT TEAM: cả đội chỉ chết khi CẢ 3 con đều gục. Đòn chí mạng vào thân đang điều khiển mà vẫn còn
    // thành viên sống → nhảy sang thân đó (kế thừa vị trí + máu còn lại), thân cũ coi như gục. Nhờ vậy engine vẫn
    // chỉ thấy đúng 1 Fighter/đội như mọi chế độ đang giả định, mà vẫn đúng "3 con, mỗi con 350 máu".
    if(this.type==='cryingcat' && !this.dead && (this.hp-dmg)<=0 && !_susEjectKill){
      // ⚠️ PHẢI MANG THEO DAME THỪA. Không thì 1 cú AOE 1500 dame chỉ giết đúng 1 thân rồi bị chặn lại ở đây,
      // cả đội sống sót vô lý (đúng lỗi cú hú Calm Dog chỉ hạ được 2 con). Dame thừa lần lượt ăn tiếp qua từng
      // thân còn lại; hết thân mới thật sự chết.
      // ⚠️ KHÔNG mang dame thừa sang thân kế — mỗi đòn chỉ hạ ĐÚNG 1 thân (xem ghi chú ở Infinity Doge).
      const _next=cryCats.find(c=>c.owner===this && !c.dead && c.hp>0);
      if(_next){
        spawnParticles(_next.x,_next.y,'#4fc3f7',14,false,true);
        this.x=_next.x; this.y=_next.y; this.vx=_next.vx; this.vy=_next.vy;
        { const _S=_dlStk[_dlStk.length-1]; if(_S) _S.mat=this.hp; }   // 📒 mất trọn máu thân cũ
        this.hp=_next.hp;
        // 🖼️ GIỮ NGUYÊN HÌNH của con vừa nhảy sang: engine chỉ cho phép đúng 1 Fighter/đội nên phải "mượn xác"
        // đồng đội, nhưng nếu vẫn vẽ bằng avatar thì nhìn như con sống sót BIẾN THÀNH con đại diện — sai hẳn ý
        // "con nào chết là chuyện con đấy, con còn lại sống tiếp là chính nó".
        this._ccBody=_next.memberIdx;
        _next.dead=true; _next.hp=0;   // vòng update của cryCats sẽ tự dọn khỏi mảng ở tick sau
        this.flash=8;
        floatTexts.push({x:this.x,y:this.y-this.size-24,text:'😿',color:'#4fc3f7',life:40,big:true});
        return;
      }
    }
    // 🐕 INFINITY DOGE: cả đàn chỉ chết khi MỌI thân đều gục. Thân đang điều khiển ăn đòn chí mạng mà còn thân
    // khác sống thì nhảy sang thân đó, dame thừa ăn tiếp qua từng thân (không thì 1 cú AOE to chỉ giết được 1 thân).
    if(this.type==='infinitydoge' && !this.dead && (this.hp-dmg)<=0 && !_susEjectKill){
      // ⚠️ KHÔNG mang dame thừa sang thân kế. Mỗi đòn chỉ được hạ ĐÚNG 1 thân — thân này gục thì nhảy sang
      // thân còn sống kế tiếp với nguyên máu của nó. (Bản trước mang dame thừa nên 1 đòn Adolf Catler ~200 dame
      // quét sạch 4-5 thân 50 máu cùng lúc.) Đòn AOE diện rộng vẫn giết được hết vì nó tự quét qua TỪNG thân
      // trong _hpSummonArrays(), không cần dựa vào dame thừa.
      const _nx=dogeClones.find(c=>c.owner===this && !c.dead && c.hp>0);
      if(_nx){
        spawnParticles(this.x,this.y,'#ffb74d',10,false,true);
        this.x=_nx.x; this.y=_nx.y; this.vx=_nx.vx; this.vy=_nx.vy;
        { const _S=_dlStk[_dlStk.length-1]; if(_S) _S.mat=this.hp; }   // 📒 mất trọn máu thân cũ
        this.hp=_nx.hp; this.maxHp=_nx.maxHp; this.size=_nx.size;
        _nx.dead=true; _nx.hp=0;
        this.flash=8;
        return;
      }
    }
    // 🐹 CAPYBARA: đòn chí mạng lúc đang DUNG HỢP → không chết mà BẬT VĂNG ra 2 con (mỗi con 200 máu).
    // Đang ở dạng tách mà con cầm dao ăn đòn chí mạng, con kia còn sống → nhảy sang thân con kia; cả đội chỉ
    // chết khi CẢ HAI con đều gục (engine chỉ chấp nhận đúng 1 Fighter/đội nên phải làm kiểu đổi thân như vậy).
    if(this.type==='capybara' && !this.dead && (this.hp-dmg)<=0 && !_susEjectKill){
      if(this._cbFused){ const _S=_dlStk[_dlStk.length-1]; if(_S) _S.mat=this.hp; _cbSplit(this); return; }
      const _cbOther=capybaraKnives.find(k=>k.owner===this && !k.dead && k.hp>0);
      if(_cbOther){
        this._cbLostBody=true;                 // mất 1 con → vĩnh viễn hết cửa hợp lại
        spawnParticles(this.x,this.y,'#c9a86a',16,false,true);
        this.x=_cbOther.x; this.y=_cbOther.y; this.vx=_cbOther.vx; this.vy=_cbOther.vy;
        { const _S=_dlStk[_dlStk.length-1]; if(_S) _S.mat=this.hp; }   // 📒 mất trọn máu thân cũ
        this.hp=_cbOther.hp;
        // ⚠️ thân sống sót phải GIỮ NGUYÊN là CON CẦM DAO: kế thừa cả ảnh, cỡ thân và đòn chém của nó.
        // Thiếu 3 dòng này thì con không dao gục xong, con cầm dao trên màn hình đột nhiên biến thành con không dao
        // (vì engine chỉ có 1 Fighter, thân sống sót luôn là Fighter — mặc định vẽ bằng avatar chính).
        this._cbIsKnife=true;
        this.size=_cbOther.size;
        _cbOther.dead=true; _cbOther.hp=0;
        this.flash=8;
        return;
      }
    }
    // 🐱 LOOOONG CAT: chỉ ĐẦU ăn dame. Thân nằm CHẮN giữa người đánh và đầu → đòn đập vào tường thịt, mất trắng (và xoá hiệu ứng, xem _lcTick).
    //    Đạn bay đã bị thân chặn ngay lúc bay (_lcBlockShot) nên viên nào tới được đầu là trúng thật (_lcProjHit).
    if(this.type==='loooongcat' && this._lcTrail && dmg>0 && !isBurn && !isDot && !_lcProjHit && attacker && attacker!==this && attacker.x!==undefined){
      const _q=_lcRayBlock(this, attacker.x, attacker.y);
      if(_q){ this._lcBodyHitTick=tick; _hitParticles(_q.x,_q.y,'#f3efe6',4); return; }
    }
    // ⭐ FAN SERVICE: skill riêng được quyền xử lý đòn này trước (trả về true = chặn hẳn đòn)
    { const _fs=_fanSkillOf(this); if(_fs && _fs.onHurt && dmg>0 && (!_smExecKill || _fs.noInsta) && _fs.onHurt(this, dmg, attacker)) return; }
    // 🛡️ FAN BATTLE — buff "5s IMMORTAL": BÊ NGUYÊN skill cứu mạng của Chill Guy, chỉ đổi 2s thành 5s.
    // Đòn này sẽ hạ gục mà còn quỹ bất tử → ghim máu ở 1 rồi bật _cgInvT (chặn dame + lửa đỏ đã có sẵn).
    // 🧪 SUS DOG — LỌ XANH phù thuỷ: đòn này sẽ hạ gục → ghim 1 máu + bất tử 3s (_cgInvT: chặn dame + lửa đỏ
    // y hệt Chill Guy). Dùng 1 lần là hết lọ.
    if(this.type==='susdog' && !this.dead && this._sdWitchSave && (this.hp-dmg)<=0 && !_susEjectKill){
      this._sdWitchSave=false;
      this._cgInvT=180; this.hp=1;
      addShake(12,17); koZoom=Math.max(koZoom,0.85);
      spawnParticles(this.x,this.y,'#ff5252',22,false,true);
      spawnParticles(this.x,this.y,'#ffffff',14,false,true);
      playSample('spell_1',1.0);   // 🧪 phép của phù thuỷ (thay tiếng sét)
      return;
    }
    if(fanCtx && !this.dead && (this._fanInvLeft||0)>0 && (this.hp-dmg)<=0 && !_susEjectKill){
      this._cgInvT=this._fanInvLeft; this._fanInvLeft=0;
      this.hp=1;
      addShake(12,17); koZoom=Math.max(koZoom,0.85);
      spawnParticles(this.x,this.y,'#ff5252',22,false,true);
      spawnParticles(this.x,this.y,'#ffffff',14,false,true);
      playSample('spell_2',1.0);   // 🛡️ khiên bất tử bật lên (thay tiếng sét)
      return;
    }
    // 💚 FAN BATTLE — MẠNG: con của fan ăn đòn chí mạng mà vẫn còn mạng thì KHÔNG chết, trừ 1 mạng rồi
    // hồi đầy máu đứng dậy đánh tiếp. Chốt ở đây (trước khi hp về 0) nên mọi nguồn dame đều tính, kể cả
    // dame chuẩn xuyên giáp như cú hiến tế của Evil Larry.
    if(fanCtx && !this.dead && (this._fanLives||1)>1 && (this.hp-dmg)<=0 && !_susEjectKill){
      this._fanLives--;
      this.hp=this.maxHp;
      // 🛡️ Buff quay được áp cho MỌI mạng, không chỉ mạng đầu: hồi sinh là nạp lại quỹ bất tử 5s.
      //    (Các buff khác — máu tối đa, %dame, %tốc — vốn là chỉ số cố định nên đã theo sang mạng mới sẵn.)
      this._fanInvLeft = (fanBuff && fanBuff.invTicks) || 0;
      this.stun=0; this.burn=0; this.poisonStacks=0; this.poisonTimer=0;   // đứng dậy là sạch mọi hiệu ứng
      _restoreLook(this);   // 🦷 (anh 28/11) hồi sinh = PHỤC HỒI NGOẠI HÌNH: xoá vết Friend cắn / miếng thịt bị khoét
      this.flash=20;
      addShake(14,20);
      spawnParticles(this.x,this.y,'#69f0ae',26,false,true);
      spawnParticles(this.x,this.y,'#ffffff',14,false,true);
      { const _v=getLibVfxImg('Sonic Impact Burst');
        if(_v) playVFX(_v, this.x, this.y, 0, this.size*4.2, null, {durFrames:22, follow:this}); }
      _healFloat(this.x,this.y,this.size,this.maxHp,this); _healSfx(this.maxHp);   // hồi sinh: chỉ tiếng hồi máu (bỏ tiếng sét)
      return;
    }
    { const _h0=this.hp, _sa=(!isTrue && dmg>0 && (this._wzShield||0)>0) ? Math.min(this._wzShield,dmg) : 0; if(_sa) this._wzShield-=_sa; this.hp=Math.max(0,this.hp-(dmg-_sa));   // 🛡️ (anh 12/12) khiên (Wizard hô YSNP) ăn đòn TRƯỚC máu — đòn vẫn hiện số / nháy / văng như thường
      { const _S=_dlStk[_dlStk.length-1]; if(_S && _S.v===this) _S.mat=_h0-this.hp; }   // 📒 máu thật của đúng đòn này
      if(this.type==='battlecat' && dmg>0 && !isBurn && !isDot) _btcOnHit(this); if(this.type==='alottadameguy') this._ldTaken=(this._ldTaken||0)+(_h0-this.hp);
      if(this.type==='gigachadcat') _gkOnHurt(this,_h0-this.hp,attacker,isBurn||isDot);   // 😼 dame thật vừa nhận → sóng âm
      if(attacker && _FR_TYPES.has(attacker.type)) attacker._frDealt=(attacker._frDealt||0)+(_h0-this.hp); }   // 🐈‍⬛ đếm dame THỰC Friend gây ra   // 🪚 đếm máu THỰC mất → đủ 250 thì rút cưa
    // 💘 SUS DOG — THẦN TÌNH YÊU: đang nối dây thì địch bị nối ăn Y HỆT số dame Sus Dog vừa thực nhận
    // (_sdMirrorBusy chặn vòng lặp vô tận khi 2 Sus Dog nối dây với nhau)
    if(this.type==='susdog' && dmg>0 && this._sdLink && !this._sdLink.dead && (this._sdLinkT||0)>0 && !_sdMirrorBusy){
      _sdMirrorBusy=true;
      try{ this._sdLink.takeDamage(dmg, this); } finally { _sdMirrorBusy=false; }
      _sdFxPush({k:'hearts', x:this._sdLink.x, y:this._sdLink.y, s:this._sdLink.size, T:24});   // 💘 tim nổ ở con bị nối
    }
    // 🎯 CỌC GỖ tập luyện: bất tử — hết máu thì tự đầy lại ngay (không chết/nổ mảnh), mọi thứ TRƯỚC dòng này (số dame,hiệu ứng, hất văng, flash, hit-stop, particle, sound) vẫn chạy bình thường
    if(this.type==='trainingdummy' && this.hp<=0){
      this.hp=this.maxHp;
      return;
    }
    // 👑 KING CHEEMS: khiên bất tử — lẽ ra chết (hp≤0) mà còn ít nhất 1 Doge Knight của mình còn sống → dừng ở 1 máu, kích hoạt khiên
    // (chỉ chết thật khi CẢ 2 Knight đã bị diệt, xử lý ở vòng lặp dogeKnights trong loop())
    if(this.type==='kingcheems' && this.hp<=0 && !this.dead && !_susEjectKill && !_smExecKill){
      const _kcAliveKnights = dogeKnights.filter(k=>(this._kcKnightIds||[]).includes(k.id) && !k.dead && k.hp>0).length;
      if(_kcAliveKnights>0){
        this.hp=1;
        if(!this._kcShielded){
          this._kcShielded=true;
          addShake(8,12); spawnParticles(this.x,this.y,'#ffd700',18,false,true);
          playSound('stun');
        }
      }
    }
    // 📊 thống kê trận đấu: dame gây ra + số đòn (không tính DOT là 1 "đòn") theo TEAM của người gây dame — dùng cho bảng so sánh cuối trận
    if(this.type==='lasercat' && dmg>0 && !isBurn && !isDot && attacker && attacker!==this) _lzHurt(this);   // 🔴 bị địch đánh: mắt tắt, nạp lại 2s
    if(attacker && attacker.team!=null && dmg>0){ _matchStats[attacker.team].dmg+=dmg; if(!isBurn) _matchStats[attacker.team].hits++; }
    // 🥊 chống kẹt nảy tường: hễ chạm được địch (gây dame) → reset streak nảy tường không trúng của kẻ tấn công
    if(attacker && dmg>0) attacker._meleeBounceStreak=0;
    if(this.type==='grumpycat' && !isBurn) _grumpyRage(this,6); // 😾 ăn đòn +6 nộ (tăng 20%)
    // 👑 KING CHEEMS bị đánh: đôi khi 1 trong 2 Doge Knight bật bong bóng thoại bênh vực — không đồng thời cả 2, cách nhau ≥3s
    if(this.type==='kingcheems' && dmg>0 && !isBurn && this._kcChatCD<=0 && Math.random()<0.4){
      const _kcAlive = dogeKnights.filter(k=>this._kcKnightIds.includes(k.id) && !k.dead && k.hp>0);
      if(_kcAlive.length>0){
        const _kcLines=["DON'T ATTACK MY KING!","STOP ATTACKING HIM!","NOT MY KING!","PROTECT THE KING!","BACK OFF!","YOU'LL PAY FOR THIS!","HIT HIM HARDER!","NOT ENOUGH TO KILL HIM!"];
        const _kcPick=_kcAlive[Math.floor(Math.random()*_kcAlive.length)];
        _kcPick._chatText=_kcLines[Math.floor(Math.random()*_kcLines.length)];
        _kcPick._chatTimer=90; // 1.5s hiện bong bóng
        this._kcChatCD=180; // 3s cooldown chung cho cả 2 Knight
      }
    }
    // 👑 KING CHEEMS bị đánh: CẢ 2 Doge Knight vào "rage" 3s — tốc đánh x2 (cooldown giảm nửa) + di chuyển +35%, bật text + viền đỏ nhấp nháy nhẹ
    if(this.type==='kingcheems' && dmg>0 && !isBurn && !this.dead){
      const _kcRageKnights = dogeKnights.filter(k=>(this._kcKnightIds||[]).includes(k.id) && !k.dead && k.hp>0);
      _kcRageKnights.forEach(k=>{
        k._kcRageTimer=180; // 3s
      });
    }
    // (Holy Cat: ĐÃ BỎ sét phản đòn khi bị đánh — giờ chỉ giật sét theo hồi chiêu 3s)
    if(!isBurn){
      this.flash=12; this.actionState='hurt'; this.actionTimer=16;
      // 💥 (anh 01/12 tối "tăng effect để thể hiện rõ khi meme nhận sát thương" → "rung méo nhẹ + nhấp nháy là ổn" → "nhấp nháy nhanh ĐỎ, trắng khó nhìn") NHẤP NHÁY ĐỎ thân + nảy jelly nhẹ (ở phần vẽ).
      //    Bỏ qua dame liên tục (cháy / độc / DOT) và dame lẻ < 8 (khỏi nháy liên tục). Không dùng Math.random (giữ seed).
      if(!isDot){ _s3Trung(this,dmg,attacker); _hitReact(this,dmg,attacker); }   // 💥 văng theo dame / khựng nhẹ (kiểu Spenn)
      if(!isDot && dmg>=8) this._hitFl=Math.max(this._hitFl||0,8);   // nhấp nháy đỏ nhanh (bật 2 khung · tắt 2 khung × 2–3 lần)
      // micro hit-stop cho đòn nặng (không phá skill spam: có cooldown)
      if(dmg>=150 && hitStopCD<=0){ hitStopFrames=2; hitStopCD=18; }
    }
    // số dame: đòn mạnh (>=150) → số bự màu nóng kiểu manga
    const _strong = dmg>=150 && !isDot; // đòn 1 lần (kể cả va tường, dù isBurn=true) vẫn tính vàng nếu đủ mạnh; chỉ DOT thật (bleed/burn/poison/hút máu) mới loại trừ
    // 🌍 quả đất Gary KHÔNG nảy số dame: nó HÚT chỉ số chứ không phải đánh, hiện số đỏ là đọc sai bản chất
    if(attacker && attacker._uc && dmg>0 && !_geSilentDmg && !_killSilent) _ucGain(attacker,this);   // 🐺 chaos: nảy số dame là +3% mọi tốc độ
    if(!_geSilentDmg && !_killSilent)
    floatTexts.push(_ftFollow({x:this.x,y:this.y,text:''+dmg,   // DOT: chỉ hiện số dame, KHÔNG icon phía trước
      color:_strong?'#ffd23f':'#ef5350', life:_strong?60:48, isDmg:true, huge:_strong}, this));
    if(!isBurn){
      // 🚫 ĐÃ BỎ hạt văng ra lúc trúng đòn (theo yêu cầu). Số dame nổi + rung màn hình + hit VFX vẫn giữ nguyên.
      addShake(dmg>=150?6:dmg>80?4:2, dmg>=150?10:dmg>80?7:4);
    }
    // (đã GỠ HẲN vạch tốc độ + chớp sóng nền của đòn mạnh ≥150 khỏi game)
    // HUH stun: 25% chance
    if(isHuh && Math.random()<0.25 && this.stun<=0){
      this.stun=90;
      floatTexts.push({x:this.x,y:this.y-this.size-28,text:'?!?!',color:'#f59e0b',life:60});
      playSound('stun');
    }
    // 💥 IMPACT MẶC ĐỊNH khi nhận sát thương (random 1 effect trong sheet)
    if(!isBurn && !isDot && dmg>0 && !(attacker && CHARS_OWN_HIT_VFX.has(attacker.type)))
      spawnHitImpact(this.x, this.y, this.size*HIT_VFX_SCALE, hitFx, attacker);
    // 💻 HECKER: mọi sát thương nó gây ra dùng RIÊNG tiếng "error", KHÔNG dùng tiếng hit mặc định (kể cả dame to).
    // Dame nó bắn ra dao động cực rộng (vài chục → vài nghìn) nên âm lượng bám theo CĂN BẬC HAI của dame:
    // đòn nhỏ chỉ tạch nhẹ, đòn khủng nổ hết cỡ.
    const _hkSrc = !isBurn && dmg>0 && attacker && attacker.type==='hecker';
    if(_hkSrc) playSample('hecker_hit', Math.min(1, 0.15+Math.sqrt(dmg)/40));
    // TIẾNG HIT MẶC ĐỊNH theo bậc dmg — chỉ cho char KHÔNG có tiếng đánh riêng (ninja/holy/pop... thì bỏ qua), trừ khi dame to >150 thì vẫn giữ
    if(!isBurn && dmg>0 && !_hkSrc && !_frBiteSilent && !(attacker && attacker.type==='berserkcat') && (dmg>150 || !(attacker && CHARS_OWN_SOUND.has(attacker.type)))){
      if(_batBite){
        // dơi cắn: tiếng RIÊNG, rất nhỏ (giảm 10% so với mức hit_mid 0.6 nó từng bị lọt vào do thiếu nhánh riêng) + gated tối đa 2 tiếng/frame (cả bầy cắn cùng lúc)
        if(_batBiteSnd<2){ _batBiteSnd++; playSample('hit_light', 0.03); }
      }
      else if(dmg<=50) playSample('hit_light', 0.15);  // ≤50 → minecraft hit
      else if(dmg<150) playSample('hit_mid', 0.3);     // 51–149 → punching
      else playSample('hit_heavy', 0.35);               // >=150 → jojo punch   (anh 02/12 "làm LEAN sound của mình": 3 file hit_* đã cắt lặng đầu + cắt đuôi 0.3/0.4/0.5s + bỏ rền trầm)
    }
    // 🦭 YUKI — tròn như quả bóng, không đánh ai: ăn đòn nào là PHẢN LẠI 50% đòn đó ngay, đồng thời chính nó
    // bị hất bay đi và bắt đầu dội tường. Cờ _ykReflecting chặn vòng phản vô tận khi 2 con Yuki đánh nhau
    // hoặc khi kẻ tấn công cũng có cơ chế phản đòn.
    if(this.type==='yuki' && !this.dead && dmg>0 && !isBurn && !isDot && !_ykReflecting){
      // rung như thạch — đòn càng nặng biên độ càng lớn
      this._ykJelly=Math.round(26+Math.min(34, dmg*0.10));
      this._ykJellyMag=Math.min(0.55, 0.12+dmg/520);
      const _atk=attacker;
      const _ax=(_atk&&_atk.x!==undefined)?_atk.x:this.x, _ay=(_atk&&_atk.y!==undefined)?_atk.y:this.y;
      let _nx=this.x-_ax, _ny=this.y-_ay;
      const _nd=Math.hypot(_nx,_ny)||1; _nx/=_nd; _ny/=_nd;
      // bị hất bay (anh 12/12): đà CỘNG DỒN — đang bay chưa hết đà mà ăn thêm đòn thì càng lúc càng nhanh.
      // Đòn càng nặng cộng càng nhiều. Tốc độ thật tăng DẦN lên đích (xem nhánh bay trong move).
      const _fly=(this._ykBounce||0)>0;
      const _base=_fly ? Math.max(this._ykTgt||0, this._ykSpd||0) : YK_SPD_START;
      this._ykTgt=Math.min(YK_SPD_MAX, _base + 2.5 + Math.min(10, dmg*0.035));
      if(!_fly){ this._ykSpd=YK_SPD_END+0.5; this._ykWallHit=false; }   // bật đi ngay, rồi tăng tốc dần
      this._ykVx=_nx; this._ykVy=_ny;                 // hướng: văng ra xa kẻ vừa đánh (bi-a), độ lớn đặt trong move
      this._ykBounce=1; this._ykSinceHit=0; this._ykWalk=0;
      _hitParticles(this.x,this.y,'#90caf9',9,false,true);
      // 🎯 PHẢN 40% — KHÔNG nổ ngay tại chỗ. Nó được GOM vào "kho phản đòn" rồi bay theo Yuki: chỉ khi nó
      // húc trúng ai thì cục dame đó mới giao tận nơi. Bay hết đà mà không chạm được ai → MẤT TRẮNG.
      // (Trước đây phản ngay lúc bị đánh: địch ăn dame dù Yuki chưa chạm tới, sai hẳn ý đồ.)
      this._ykPending = (this._ykPending||0) + Math.max(1, Math.round(dmg*0.4));
    }
    // (🐌 Gary: đã BỎ cơ chế 3 mạng / hoá khổng lồ — nay chỉ còn quả trái đất hút máu+size, chết là chết)
    if(this.hp<=0 && !this.dead && this.type==='beluga' && !this._blLWDone && _blGF(this) && _camActive()){ this.hp=1; this._blLW={t:0,atk:attacker}; _stopFighterSfx(this); }   // 😱 hết máu trước Giant Friend: lời cuối + tan bụi
    if(this.hp<=0 && !this.dead && this._nlHost){ const _L=_nlRevert(this); if(_L) _nlOffStart(_L,attacker); return; }   // 📺 Larry đang hoá meme khác mà hết máu → về lại Larry rồi tắt TV
    if(this.hp<=0 && !this.dead && this.type==='normallarry' && !this._nlOffDone){ _nlOffStart(this,attacker); return; }   // 📺 Larry thua: không vỡ, ghim 1 máu → tắt TV
    if(this.hp<=0 && !this.dead){
      this.dead=true;
      if(this.type==='hecker') _heckerStopCalcSfx(this);   // 💻 chết giữa lúc đang tính → cắt tiếng máy tính ngay
      // 🗿 MEWING CAT: chính chủ chết cũng VỠ RA như tượng đá của nó, không chỉ mấy con tượng
      if(this.type==='mewingcat'){
        spawnParticles(this.x,this.y,'#78716c',22,false,true);   // tiếng vỡ dùng chung 'death_break' bên dưới
      }
      this._deathTick=tick; if(this.type==='droolingcat') _dlSharkFinish(this);   // 🦈 cá mập nghiến nốt ĐÚNG tick Drooling chết (cùng tick mới được tính hoà)
      // dấu mốc CHẾT ĐÚNG TICK NÀO — cho phép 2 bên cùng chết trong 1 tick (double KO), chỉ chặn dame ở các tick SAU khi trận đã thật sự kết thúc
      // Solo & Team Battle: bỏ zoom-punch/chớp sáng — vỡ tan là xong, không thêm hiệu ứng (quay Shorts liền mạch). Chỉ Random Tournament còn giữ.
      if(rtBattleCtx){ slowMoTimer=40; koZoom=1; }
      // stop Ricardo music if playing
      // 🔇 LUẬT CHUNG: chết là MỌI tiếng riêng của nhân vật đó im ngay lập tức (nhạc nền, tiếng loop,
      // và cả hẹn giờ tự bật lại nhạc). Trước đây chỉ Ricardo được xử lý nên các con khác vẫn ngân tiếp.
      _stopFighterSfx(this);
      // 🦟 muỗi chết thì dây hút máu và mấy cục máu đang chạy trên dây cũng biến mất theo
      if(this.type==='mosquitoviolin'){
        this._mvLinks=[];
        for(let _i=mvPulses.length-1;_i>=0;_i--) if(mvPulses[_i].owner===this) mvPulses.splice(_i,1);
      }
      // German Cat chết → toàn bộ lính của nó biến mất luôn (không để lại xác lỗi hình do mất chủ)
      if(this.type==='germancat'){
        for(let _gi=germanSoldiers.length-1;_gi>=0;_gi--){
          if(germanSoldiers[_gi].owner===this){ if(germanSoldiers[_gi]._tank) _gcmTankDie(germanSoldiers[_gi]); spawnParticles(germanSoldiers[_gi].x,germanSoldiers[_gi].y,'#bdbdbd',6); germanSoldiers.splice(_gi,1); }
        }
      }
      // 🤧 Cough Cat chết → mầm bệnh/bọc đờm CHƯA AI DẪM PHẢI của nó biến mất theo (độc đã dính vào nạn nhân thì vẫn giữ nguyên,
      // đúng như mô tả "vĩnh viễn tới chết" — chỉ dọn hazard còn nằm trống trên sân, không dọn debuff đã áp lên người khác)
      if(this.type==='coughcat'){
        for(let _ci=coughGerms.length-1;_ci>=0;_ci--) if(coughGerms[_ci].owner===this) coughGerms.splice(_ci,1);
        for(let _ci=coughBlobs.length-1;_ci>=0;_ci--) if(coughBlobs[_ci].owner===this) coughBlobs.splice(_ci,1);
      }
      // 🍎 Apple Cat / 🐌 Gary (dùng chung mảng `apples`) chết → quả đang nảy trên sân của nó biến mất theo, không để lại "mồ côi"
      if(this.type==='applecat' || this.type==='gary'){
        for(let _ai=apples.length-1;_ai>=0;_ai--) if(apples[_ai].owner===this) apples.splice(_ai,1);
      }
      // 🐶👻 Scared Dog chết → 2 con ma biến mất theo (đây là điều kiện DUY NHẤT khiến ma biến mất — ma không có
      // HP, không tự "chết" theo cách nào khác)
      if(this.type==='scareddog'){
        for(let _si=scaredGhosts.length-1;_si>=0;_si--) if(scaredGhosts[_si].owner===this){ spawnParticles(scaredGhosts[_si].x,scaredGhosts[_si].y,'#9575cd',10); scaredGhosts.splice(_si,1); }
      }
      if(this.type==='mechaniccat' && this._gd && this._gd.on && !this._gdBoom) _gdBoomFx(this);   // 🤖 chết khi đang lái Gundam → nổ tung
      if(!this._mwErased && !this._gdBoom && !this._blGone && !this._elTorn) _fighterDeathFx(this);   // 😱 Beluga đã tan bụi: không vỡ mảnh   // 🍫 Mewing Cat đứt làm đôi, còn lại vỡ mảnh (bị xoá sổ / nổ cùng Gundam thì thôi)
      if(!this._blGone && !this._elTorn) playSample(this._sxAshed?'sx_dust':'death_break',DEATH_BREAK_VOL);   // 🧱 tiếng vỡ tan chung cho MỌI meme (💀 cháy thành tro: tiếng bụi) bị kết liễu (+20% so với gốc)
      if(!this._mwErased && !this._blGone && !this._elTorn) addShake(10,18);   // (bị Hollow Purple / Shinra Tensei xoá sổ: không rung mạnh — rung >5 bật chớp trắng HÌNH VUÔNG cỡ sàn)
      if(rtBattleCtx) playSound('ko');
    }
  }

  // 🕳️ RƠI MẤT (anh 26/11): bị Cat God chưởng xuống lỗ / Cat.exe rơi vào vũ trụ → teo CẢ CỤM quanh tâm meme
  //    (thân + vũ khí + thanh máu + mọi thứ vẽ kèm) về gần 0, cuối pha mờ hẳn → chết thì biến mất êm (_fellAway, không vỡ mảnh)
  draw(){
    const _fk=(this.type==='catexe' && this._cx && this._cx.fall) ? Math.pow(this._cx.fall/CX_FALL_T,2) : 0;
    if(!(_fk>0)) return this._drawBody();
    const z=Math.max(0.01,1-_fk*0.99);
    ctx.save(); ctx.translate(this.x,this.y); ctx.scale(z,z); ctx.translate(-this.x,-this.y);
    if(_fk>0.6) ctx.globalAlpha*=Math.max(0,(1-_fk)/0.4);   // nhỏ dần rồi mờ hẳn → mất hút
    try{ this._drawBody(); } finally { ctx.restore(); }
  }
  _drawBody(){
    if(this._mk && !this._mwErased && !this._dpGone && !this._bcGone && !this._cbHide){ _mkDrawBody(this); return; }   // 📡 Morse chúa tể: cổ chất lỏng + đầu khổng lồ
    if(this._mwErased || this._dpGone || this._bcGone || this._cbHide) return;   // 🌑 _cbHide: Giant Friend đã bị nhốt kín trong phong ấn Chibaku
    if(this._blGone || this._elTorn) return; if(this._blLW && this._blLW.dust!=null){ _blDustDraw(this); return; }   // 😱 Beluga tan thành bụi   // 🍞 _bcGone: đã bị cuốn vào tâm xoáy Bread Cat · 🌀 _dpGone: Depressed Cat đã bị Kamui xoáy đi
    if(this.type==='infinitydoge' && this._idMito) return;   // 🟠 đang tách kiểu slime: vẽ bằng _idMitoDraw   // 🟣 đã bị Hollow Purple xoá sổ — không còn gì để vẽ
    _arPin(this);   // 🗿 đang là tượng: luôn vẽ đúng chỗ bị hoá
    // 😏 đang bị Troll Face NGẬM trong mồm → biến mất hẳn khỏi sàn: không vẽ thân, không vẽ cả thanh máu,
    // coi như đã nằm gọn trong bụng nó (số dame nổi vẫn bay ra bình thường vì nằm ở hệ floatTexts riêng).
    if(this._tfSwallowed) return;
    if(this.type==='frraid' || this._rfEaten) return;   // 👁️ Friend Raid: boss vẽ riêng ở _rfDrawBoss · meme đang trong miệng Friend
    if(this.type==='susdog' && this._sdHide && _sdHideK(this)>=0.999) return;   // 🌑 đã lẩn HẲN vào bóng tối ban đêm: biến mất (cả thân lẫn thanh máu)
    if(this.type==='evilgary' && this._egExit) return;
    if(this.type==='breadcat' && this._bc && this._bc.px && (this._bc.t<BC_BANG_AT || this._bc.fused)) return;   // anh 17/11: xoay tới điểm cuối rồi ẨN qua cả màn tối có vì sao (trước lộ ảnh thường + thanh máu 1 khung), màn trắng mới hiện ổ bánh mì đi lại   // 🍞 đang xoay vô cực: thân do _bcSpinDraw vẽ   // 🏆 đang xoay–chìm vào ngôi sao: thân do _egDrawExit vẽ
    // (đã bỏ đuôi cầu vồng sống bám sau mông Nyan theo yêu cầu — chỉ còn cầu vồng của skill)
    // đã kết liễu → không vẽ sprite nữa, mảnh vỡ (deathShards) tự vẽ riêng trong loop() chính
    if(this.dead){
      return;
    }
    ctx.save();
    // 🧛 VAMPIRE CAT: vừa né đòn hoá khói — mờ gần như tan biến rồi hiện lại ngay (toàn bộ khối vẽ sprite bên
    // dưới nằm trong save/restore này nên set 1 lần ở đây là đủ, không đụng gì các nhân vật khác).
    if(this.type==='vampirecat' && (this._vampSmoke||0)>0){ this._vampSmoke--; ctx.globalAlpha=0.12; }
    const s=this.size*((this.type==='boxingcat')?1.22:(this.type==='poordog')?1.3:(this.type==='chonkydog')?1.1:(this.type==='vampirecat'&&this._vampBatForm)?1.2:(this.type==='doge'&&this.dogeBuffed)?1.1:(this.type==='germancat'&&this.germanSpeechTimer>0)?1.32:(this.type==='evillarry'&&this.actionState==='attack')?1.2:(this.type==='grumpycat'&&this._rageActive)?1.3:(this.type==='maxwell'&&(this._mwPhase==='spin'||this._mwPhase==='reveal'))?1.2:(this.type==='uiacat'&&this.oiiaSpinTimer>0)?1.265:(this.type==='capybara'&&this._cbFused)?0.9:(this.type==='capybara'&&!this._cbFused&&!this._cbIsKnife)?0.8:1)*(1-(this._rbShrinkFrac||0)); // bị Rubik Cat hút vào hố đen thì thu nhỏ dần về 0 thay vì vỡ mảnh vụn
    let scaleX=1,scaleY=1,offX=0,offY=0,rotation=0;
    if(this._bcSuckK){ const z=Math.max(0.03,1-this._bcSuckK); scaleX*=z; scaleY*=z; }
    if(this._gkHeld && this._gkHeld._gk){ const _hd=this._gkHeld._gk.dir||1, _k=this._gkSpin||0; rotation+=_hd*(Math.PI/2+Math.PI*0.5*_k*_k); }
    else if(this._gkStuck){ const S=this._gkStuck, k=S.out<0?0:Math.min(1,S.out/GK_POP_T), ez=1-Math.pow(1-k,2); rotation+=S.dir*Math.PI*(1+ez); offY-=Math.sin(k*Math.PI)*s*0.9; }   // 😼 cắm ngược đầu → hết choáng bật lên lộn 1 vòng về tư thế cũ   // 😼 bị BÊ NGANG trên đầu → lúc quật xoay DỐC ĐẦU cắm xuống sàn (anh 26/11)
    if(this._lbDunkT!==undefined){ const _a=tick-this._lbDunkT; if(_a>=0 && _a<16){ const _k=Math.sin(_a/16*Math.PI)*(1-_a/16); scaleX*=1+0.3*_k; scaleY*=1-0.34*_k; } }   // 🏀 bị LeSunshine úp rổ: bẹp người 1 nhịp
    if(this.type==='summonercat' && this._smn && this._smn.glow>0){ const _k=Math.sin((1-this._smn.glow/SMN_GLOW_T)*Math.PI); scaleY*=1+0.07*_k; scaleX*=1-0.03*_k; offY-=this.size*0.08*_k; }   // 📖 vươn người giơ sách lúc niệm
    if(this.type==='meowl'){ const _mp=_mwlPose(this); if(_mp){ scaleX*=_mp[0]; scaleY*=_mp[1]; offX+=_mp[2]; offY+=_mp[3]; rotation+=_mp[4]; } }   // 🦉 vỗ cánh / lượn / bổ nhào / hát
    if(this.type==='shieldcat'){ const _sp=_shcPose(this); if(_sp){ scaleX*=_sp[0]; scaleY*=_sp[1]; offX+=_sp[2]; offY+=_sp[3]; rotation+=_sp[4]; } }   // 🛡️ rướn đâm / ngả húc
    if(this.type==='steve'){ const _sp=_stvPose(this); scaleX*=_sp[0]; scaleY*=_sp[1]; offX+=_sp[2]; offY+=_sp[3]; rotation+=_sp[4]; }   // ⛏️ bù tâm khung + nhảy chí mạng / bổ choáng
    if(this._stvFly){ const _fo=_stvFlyOff(this); if(_fo){ offY+=_fo[0]; rotation+=_fo[1]; } }   // 🌌 bay lên trời rồi rơi (Ngọc Ender / Iron Golem)
    if((this._mwlTrance||0)>0 && mwlSong && mwlSong.f){ rotation+=(Math.sign(mwlSong.f.x-this.x)||1)*(0.13+0.05*Math.sin(tick*0.11)); }   // 🎵 ngẩn ngơ: nghiêng người về phía tiếng hát
    if(this.type==='chiyochichi'){ _cyMeteorDraw(this); const _cp=_cyPose(this); if(_cp){ scaleX*=_cp[0]; scaleY*=_cp[1]; offX+=_cp[2]; offY+=_cp[3]; rotation+=_cp[4]; } }   // 🟡 lơ lửng nhún · HELLO nâng lên · lao thiên thạch chúi đầu
    if(this.type==='jotarocat'){ const _jp=_jtPose(this); if(_jp){ scaleX*=_jp[0]; scaleY*=_jp[1]; offX+=_jp[2]; offY+=_jp[3]; rotation+=_jp[4]; } }   // ⭐ ưỡn người lúc hô · chúi tới lúc lướt / đấm
    if(this._jtFly) rotation+=this._jtFly.rot||0;   // ⭐ bị Star Platinum đấm bay: lộn vòng
    if(this.type==='lasercat'){ const _lq=_lzPose(this); if(_lq){ scaleX*=_lq[0]; scaleY*=_lq[1]; offX+=_lq[2]; offY+=_lq[3]; rotation+=_lq[4]; } }   // 🔴 gồng nạp · giật lùi rồi chúi về phía địch lúc bắn
    if(this.type==='husscat'){ const _hq=_hssPose(this); if(_hq){ scaleX*=_hq[0]; scaleY*=_hq[1]; offX+=_hq[2]; offY+=_hq[3]; rotation+=_hq[4]; } }   // 🏋️ nhún theo rep · xoay theo tạ · té
    if(this._hssHeld||this._hssFly) rotation+=_hssHeldRot(this);   // 🏋️ đang bị Huss Cat đem làm tạ / ném vào tường
    if(this.type==='willemdafoe'){ const _wq=_wdPose(this); if(_wq){ scaleX*=_wq[0]; scaleY*=_wq[1]; offX+=_wq[2]; offY+=_wq[3]; rotation+=_wq[4]; } }   // 😱 run, rướn cổ
    if(this.type==='sungjinchad'){ const _sq=_sjPose(this); if(_sq){ scaleX*=_sq[0]; scaleY*=_sq[1]; offX+=_sq[2]; offY+=_sq[3]; rotation+=_sq[4]; } }   // 🕶️ đổi dáng · liếc · phẩy tay · quê
    if(this.type==='floppa'){ const _fq=_fpPose(this); if(_fq){ scaleX*=_fq[0]; scaleY*=_fq[1]; offX+=_fq[2]; offY+=_fq[3]; rotation+=_fq[4]; } }   // 🐈 chồm tát · cúi ăn · ngẩng meow
    if(this.type==='crazydavecat'){ const _cq=_cdvPose(this); if(_cq){ scaleX*=_cq[0]; scaleY*=_cq[1]; offX+=_cq[2]; offY+=_cq[3]; rotation+=_cq[4]; } }   // 🍳 nhún lúc nhặt mặt trời · bổ người gõ nồi
    if(this.type==='unchillguy'){ const _uq=_ucPose(this); if(_uq){ scaleX*=_uq[0]; scaleY*=_uq[1]; offX+=_uq[2]; offY+=_uq[3]; rotation+=_uq[4]; } }   // 🐺 dồn người theo hướng đòn · thân nghiêng theo đường lao
    if(this.type==='robbierotten'){ const _rp=_robPose(this); if(_rp){ scaleX*=_rp[0]; scaleY*=_rp[1]; offX+=_rp[2]; offY+=_rp[3]; rotation+=_rp[4]; } }   // 🎺 nhún theo phách · dồn người khi đá / lao
    if(this.type==='wizardcat'){ const _wp=_wzPose(this); if(_wp){ scaleX*=_wp[0]; scaleY*=_wp[1]; offX+=_wp[2]; offY+=_wp[3]; rotation+=_wp[4]; } }   // 🧙 ngả người niệm → dồn tới khi phép bay · cắm gậy YOU SHALL NOT PASS
    if(this.type==='gigachadcat'){ const _gp=_gkPose(this); if(_gp){ scaleX*=_gp[0]; scaleY*=_gp[1]; offX+=_gp[2]; offY+=_gp[3]; rotation+=_gp[4]; } }   // 😼 động tác thân khi nhổ sàn / tóm / ném / gầm
    if(this._gcm){ const _gq=_gcmPose(this); if(_gq){ scaleX*=_gq[0]; scaleY*=_gq[1]; offX+=_gq[2]; offY+=_gq[3]; rotation+=_gq[4]; } }   // 🎤 đứng trên bục: nhấp nhô theo giọng, đập bục, chồm chỉ tay ra lệnh
    if(this.type==='crazedbattlecat'){ const _cq=_cbcPose(this); if(_cq){ scaleX*=_cq[0]; scaleY*=_cq[1]; offX+=_cq[2]; offY+=_cq[3]; } }
    if(this.type==='battlecat' && this._btc && this._btc.sq>0){ const _bq=_btcSquash(this); scaleX*=_bq[0]; scaleY*=_bq[1]; }
    if(this.type==='battlecat' && this._btc && this._btc.lg){ const _l=this._btc.lg, _k=Math.sin(Math.min(1,_l.t/(BTC_PUNCH_T*1.4))*Math.PI); offX+=Math.cos(_l.a)*this.size*0.45*_k; offY+=Math.sin(_l.a)*this.size*0.35*_k; rotation+=Math.cos(_l.a)*0.35*_k; }   // 🐱 nghiêng người húc vào địch lúc cắn   // 🐱 nhún khi meow / cắn / gồng tung sóng
    if(this.type==='catexe' && this._cx && this._cx.fall){ const k=this._cx.fall/CX_FALL_T; rotation+=k*k*5; }   // 💻 rơi xuống vũ trụ: xoay thân (teo + mờ cả cụm làm ở draw())
    if(this._cxSqT!==undefined){ const a=tick-this._cxSqT; if(a>=0 && a<12){ const k=Math.sin(a/12*Math.PI)*(1-a/12); scaleX*=1+0.16*k; scaleY*=1-0.13*k; } }   // 🥊 cú húc làm bẹp mặt 1 nhịp   // 🍞 đang bị hút vào tâm xoáy: nhỏ dần
    // 😏 đang bị Troll Face ngậm → thu nhỏ lại còn 45%, nhìn như đang nằm gọn trong bụng nó
    // 😏 Troll Face đang ngậm địch: phình to thêm 30% (chỉ phần HÌNH, hitbox giữ nguyên). Riêng 0.5–0.7s ĐẦU
    // (_tfMorphT) là cú ĐỚP kiểu jumpscare: vọt to hẳn lên rồi xẹp dần về mức 1.3, đồng thời CHỒM người lên và
    // lao tới theo đúng hướng con mồi, hết cữ là trả về nguyên tư thế + avatar thường.
    // 🛵 SCOOTER CAT drift: nghiêng người vào trong khúc cua
    if(this.type==='scootercat' && !this.dead){
      // nghiêng VÀO PHÍA TRONG khúc cua (tâm cua = phía ngược chỗ phình của đường drift), mạnh nhất giữa cua, xoay quanh điểm bánh xe chạm đất
      let _tgt=0; const q=this._scDrift;
      if(q){ const ix=q.ix||0, iy=q.iy||0, fs=this.vx>=0?1:-1;
        _tgt=Math.max(-1,Math.min(1, ix+0.7*iy*fs))*SC_LEAN*Math.sin(Math.PI*Math.min(1,q.t/_scDriftT())); }
      this._scLean=(this._scLean||0)+(_tgt-(this._scLean||0))*0.3;
      const _th=this._scLean; rotation+=_th; offX+=s*Math.sin(_th); offY+=s-s*Math.cos(_th);
      // 🏍️ vặn ga (theo đoạn rú ga trong tiếng máy): BỐC ĐẦU nhẹ — xoay quanh bánh SAU chạm đất, đầu xe hếch lên
      const _rv=this._scDrift?0:_scRevAmt(); this._scWh=(this._scWh||0)+(_rv-(this._scWh||0))*0.25;
      if(this._scWh>0.01){ const fs=this._scFaceL?-1:1, w=-0.2*this._scWh*fs, px=-fs*0.56*s, py=0.72*s;
        rotation+=w; offX+=px-(px*Math.cos(w)-py*Math.sin(w)); offY+=py-(px*Math.sin(w)+py*Math.cos(w)); }
      // rung máy: giật nhẹ liên tục, chạy nhanh rung hơn chút
      const _vk=1+Math.min(1,Math.hypot(this.vx,this.vy)/8);
      offY+=Math.sin(tick*2.1)*s*SC_VIB*_vk; rotation+=Math.sin(tick*1.7+1)*0.012*_vk;
    }
    // 🐶🗼 CHONKY DOG: phình to + xoay quanh CHÂN (không quanh tâm) — toà tháp đổ phải ngã từ gốc
    if(this.type==='chonkydog' && this._cdgPhase){
      const _k=this._cdgK||1, _th=this._cdgRot||0, _R=s*_k;
      scaleX*=_k; scaleY*=_k; rotation+=_th;
      offX+=_R*Math.sin(_th); offY+=s-_R*Math.cos(_th);
    }
    if(this.type==='trollface' && (this._tfVictim || (this._tfSpitPoseT||0)>0)){
      // 😏 CỠ MẶT GIỮ NGUYÊN 1.3× cho CẢ 3 pha: lúc đớp (chồm lên), lúc ngậm trong mồm, và lúc nhổ ra —
      // trước đây cú chồm phình vọt lên 2.35× còn pha nhổ lại về 1.0×, nhìn 3 mặt to nhỏ khác hẳn nhau.
      // Cú chồm giờ chỉ diễn bằng DỜI NGƯỜI + NGHIÊNG, không đụng tới cỡ nữa.
      const _tfM=(this._tfMorphT||0)/(this._tfMorphMax||36);   // 1 → 0
      scaleX*=1.3; scaleY*=1.3;
      if(_tfM>0){
        const _tfLA=this._tfLungeA||0;
        offX+=Math.cos(_tfLA)*this.size*0.78*_tfM;
        offY+=Math.sin(_tfLA)*this.size*0.78*_tfM - this.size*0.72*_tfM;   // chồm LÊN + lao TỚI
        // 🙃 NGỬA ĐẦU LÊN chồm về phía con mồi: canvas có trục y hướng XUỐNG nên quay NGƯỢC chiều kim đồng hồ
        // (góc ÂM) mới là hất mõm LÊN khi địch ở bên phải; địch bên trái thì lật dấu cho đối xứng.
        // (bản trước để dấu ngược nên nó chúi mõm XUỐNG đất, sai hẳn với hình minh hoạ)
        rotation += (Math.cos(_tfLA)>=0 ? -1 : 1) * 0.52 * _tfM;
      }
    }

    // face toward enemy — flip based on default facing direction
    const e=this.enemy;
    let shouldFaceLeft = false;
    // 🏁 hết địch (vừa thắng / cuối cảnh): GIỮ NGUYÊN hướng nhìn địch lần cuối — trước đây quay theo vận tốc, meme đi
    //    loanh quanh là lật qua lật lại liên tục, skill đang diễn (Chonky đổ, ...) bị loạn hướng
    if(e){ shouldFaceLeft = e.x < this.x; this._lastFoeFaceLeft = shouldFaceLeft; }
    else if(this._lastFoeFaceLeft!==undefined) shouldFaceLeft = this._lastFoeFaceLeft;
    else { shouldFaceLeft = this.vx < 0; }
    // 🐈‍⬛ đang trong bóng đêm của Friend: con mồi cứ NHÌN CHẰM CHẰM về chỗ Friend đứng lúc chưa tắt đèn
    //    (nên Friend luồn ra sau lưng mới đúng là "sau lưng")
    if(frSeq && frSeq.target===this && frSeq.fx0!==undefined) shouldFaceLeft = frSeq.fx0 < this.x;
    if(this.type==='maxwell' && this._xc && this._xc.ph!=='fly') shouldFaceLeft = this._xc.fl;   // ⚔️ Excalibur: nhìn về phía kiếm, gồng / chém KHÔNG quay theo địch (anh 07/12)
    // 🫡 Catler đang giơ tay (chào cờ): ĐỨNG YÊN 1 hướng, không quay qua quay lại theo địch —
    //    chốt đúng hướng lúc bắt đầu giơ tay tới khi hạ tay
    if(this.type==='feuerkatze' && (this._fkSaluteNow||0)>0){ if(this._fkLockFace===undefined) this._fkLockFace=shouldFaceLeft; shouldFaceLeft=this._fkLockFace; }
    else if(this.type==='feuerkatze') this._fkLockFace=undefined;
    if(this.type==='samuraicheems' && this._smFaceAway && smCine && smCine.e) shouldFaceLeft = smCine.e.x > this.x;
    if(this.type==='samuraicheems' && this._jyFaceAway && jyEx && jyEx.e) shouldFaceLeft = jyEx.e.x > this.x;   // ⚔️ lướt xong: đứng quay LƯNG lại địch   // ⚔️ đứng quay LƯNG lại với địch
    if(this.type==='husscat' && this._hs && this._hs.fl!=null) shouldFaceLeft=this._hs.fl;   // 🏋️ quay theo hướng vung / ném / chạy nhặt tạ
    if(this.type==='unchillguy' && this._uc && this._uc.fl!=null) shouldFaceLeft=this._uc.fl;   // 🐺 quay theo hướng lao / đòn đang ra
    if(this.type==='angrycat' && _acClinging(this)) shouldFaceLeft=this._ac.left;   // 😾 ảnh gốc có cột ở bên phải → bám tường TRÁI thì lật cho tay bám quay vào tường, tay giơ quay ra sân
    if(this.type==='scootercat'){ if(Math.abs(this.vx)>0.4) this._scFaceL=this.vx<0; if(this._scFaceL!==undefined) shouldFaceLeft=this._scFaceL; }   // 🛵 xe quay đầu theo hướng đang chạy, không theo địch
    { const _nj=this._njFaceBy, _G=_nj && !_nj.dead && _nj._njGen; if(_G && _G.st==='stab' && _G.e===this) shouldFaceLeft=this._njFaceL; else if(_nj) this._njFaceBy=null; }   // 🥷 đang bị Ninja Cat đâm sau lưng: giữ nguyên hướng nhìn (không quay lại nhìn Ninja → kiếm luôn xuyên từ LƯNG)
    // if image faces right by default: flip when shouldFaceLeft
    // if image faces left by default: flip when NOT shouldFaceLeft
    if(hmWin && hmWin.fr===this) shouldFaceLeft = hmWin.f.x < this.x;   // 🐈‍⬛ màn thắng Friend + Hamster: Friend nhìn thẳng vào hamster
    let facingLeft = this.facingDefault==='right' ? shouldFaceLeft : !shouldFaceLeft;
    if(this.type==='crazydavecat') offX+=(facingLeft?-1:1)*0.158*this.size*2*CDV_VIS*_visK();   // 🍳 cán nồi chìa ra 1 bên → dời ảnh cho THÂN nằm giữa vòng va chạm
    // 🥊 Chill Guy — ảnh "Đấm móc kết liễu" (skill1AvatarUrl): user báo ảnh này bị lật NGƯỢC hướng địch dù
    // cùng chung công thức facingLeft với avatar thường — nghĩa là ảnh đấm được vẽ mặc định NGƯỢC chiều so
    // với avatar gốc (facingDefault chỉ đúng cho avatar thường, không đúng cho ảnh riêng này). Đảo lại RIÊNG
    // cho đúng ảnh này, không đụng gì tới facingDefault chung (avatar thường + đá song phi vẫn giữ nguyên).
    if(this.type==='chillguy' && this._cgUppercut && this.skill1AvatarTimer>0) facingLeft=!facingLeft;
    if(this.type==='doorbellchud' && DC_FR[0].naturalWidth) facingLeft=shouldFaceLeft;
    if(this.type==='gigachadcat') facingLeft = _gkGiga(this) && (_gkFrame(this)===2 || _gkFrame(this)===4) ? shouldFaceLeft : !shouldFaceLeft;   // 😼 (anh 29/12 "sao gigacat nó cứ quay mặt đi") ảnh mèo gốc + đứng / nâng / bê nhìn sang TRÁI; riêng khung NÉM + SUPLEX quay sang PHẢI
    { const _fs=_fanSkillOf(this); if(_fs && _fs.noFlip) facingLeft=false; }   // ⭐ ảnh đại diện là CHỮ (chữ C của cinarmeydan): không lật gương, không thì đọc ngược
    if(this.type==='bibilabu' && this._bb && this._bb.blk>0){ const _u=(BB_BLOCK_T-this._bb.blk), _k=Math.min(1,_u/4)*Math.min(1,this._bb.blk/8); rotation+=-(facingLeft?-1:1)*0.38*_k; offY-=this.size*0.1*_k; }   // 🐕🛡️ giơ khiên = ẢNH GỐC nghiêng ngửa lên phía khiên (anh 27/11)
    if(this._gcm && this._gcm.ph==='on') facingLeft=!shouldFaceLeft;   // 🎤 khung nói: mặt mèo ở bên TRÁI ảnh, thân ở bên phải → mặt luôn hướng về phía địch
    if(this.type==='sans') this._sxFL=facingLeft;
    if(this.type==='gigachad' && this.attackAvatarTimer>0 && GC_PUNCH.naturalWidth && _gcBig(this)) facingLeft=this._gcPunchDir ? this._gcPunchDir<0 : shouldFaceLeft;   // khoá theo hướng cú đấm vừa tung (địch gần nhất có thể đổi giữa chừng, vd Infinity Doge tách đôi)   // 🗿 ảnh đấm đánh sang PHẢI → lật về phía địch
    if(this.type==='alottadameguy' && LD_FR[0].naturalWidth) facingLeft=shouldFaceLeft;
    if(this.type==='arabiccat' && AR_FR[0].naturalWidth) facingLeft=shouldFaceLeft;   // 🐱 tay xoa đèn thò về bên PHẢI ảnh → lật về phía địch
    if(bjDuel && bjDuel.sd && (bjDuel.b===this || bjDuel.j===this)) facingLeft = bjDuel.sd>0;   // ⚔️ đọ tay: ghim nắm đấm nhìn nhau (khung TUNG ĐẤM nắm đấm ở mép TRÁI ảnh)
    else if(this.type==='boxingcat' && bxDeath && bxDeath.f===this) facingLeft = bxDeath.s && performance.now()-bxDeath.t0>=BXS.ve ? bxDeath.mir : bxDeath.u.x > this.x; else if(this.type==='boxingcat' && bxIsle && bxIsle.f===this && bxIsle.fl!=null) facingLeft=bxIsle.fl;   // 💀🥊 khung TUNG ĐẤM BX_V_25: nắm đấm ở mép TRÁI ảnh → địch bên phải thì lật, để nắm đấm luôn cắm về phía địch
    if(this.type==='scaredhamster' && _hmPose(this).img) facingLeft=_hmPose(this).flip;   // 🐹 khung chạy ngang quay mặt PHẢI → lật theo hướng chạy
    if(_arIsChick(this)) facingLeft = (this.vx||0)<0;   // 🐔 con gà Wind Guy quay đầu PHẢI → lật theo hướng đang chạy   // 🪚 khung dựng sẵn quay mặt PHẢI   // 🔔 khung hoạt ảnh dựng sẵn quay mặt PHẢI
    if(_pdSprawled(this) && this._pdSprawl.flip!=null) facingLeft=this._pdSprawl.flip;   // 🍌 đang nằm ngửa: giữ nguyên hướng ảnh lúc ngã (lật ảnh giữa chừng là mặt úp xuống đất)
    if(this.type==='sungjinchad') facingLeft=_sjFL(this);   // 🕶️ luôn quay mặt CHỖ KHÁC
    if((this._jtStopT||0)>0 || this._jtFly){ if(this._jtFL==null) this._jtFL=!!facingLeft; facingLeft=this._jtFL; } else this._jtFL=null;   // ⏱️ thời gian đang dừng: KHÔNG quay mặt theo Jotaro (bị đấm từ sau lưng mà không biết)
    this._lastShouldFaceLeft=shouldFaceLeft; this._lastFacingLeft=facingLeft;   // (Friend cắn sau lưng cần biết)

    // idle animation
    const idleAnimDef = IDLE_ANIMS.find(a=>a.key===this.idleAnimKey) || IDLE_ANIMS[0];
    const idleResult = this.type==='scootercat' ? {ox:0,oy:0,sx:1,sy:1,r:0} : idleAnimDef.fn(this.animTick, s);   // 🛵 xe không nhún kiểu meme
    offX += idleResult.ox; offY += idleResult.oy;
    scaleX *= idleResult.sx; scaleY *= idleResult.sy;
    rotation += idleResult.r;
    // movement lean — tilt in direction of travel
    const spd=Math.sqrt(this.vx*this.vx+this.vy*this.vy);
    if(spd>1 && this.stun<=0 && this.ricardoDanceTimer<=0 && this.type!=='scootercat'){
      const leanAmt=Math.min(0.2,spd/30);
      rotation += facingLeft ? leanAmt : -leanAmt;
      // squash horizontally when moving fast
      scaleX *= 1+leanAmt*0.3; scaleY *= 1-leanAmt*0.15;
    }

    // 🐹 CAPYBARA (thân KHÔNG dao, avatar chính): nó chẳng đánh đấm gì, chỉ lạch bạch đi qua đi lại — nên cho
    // hẳn một dáng đi ngộ nghĩnh: nhún nhảy từng bước, chạm đất thì bẹp xuống, thân lắc lư trái phải theo nhịp.
    // Pha chạy theo QUÃNG ĐƯỜNG đi được (không theo thời gian) nên đứng lại là nó đứng yên luôn, không nhún hụt.
    if(this.type==='capybara' && !this._cbFused && !this._cbIsKnife && this.stun<=0){
      this._cbWalk=(this._cbWalk||0)+spd;
      const _ph=this._cbWalk*0.055;                // ~1 bước nhảy mỗi 22 frame ở tốc thường — lạch bạch chứ không rung
      const _hop=Math.abs(Math.sin(_ph));         // 0 = chạm đất, 1 = đỉnh bước nhảy
      offY   -= _hop*s*0.17;                       // nhấc người lên
      const _sq=(1-_hop)*0.13;                     // càng sát đất càng bẹp
      scaleX *= 1+_sq; scaleY *= 1-_sq;
      rotation += Math.sin(_ph*0.5)*0.22;          // lắc lư: nửa nhịp → mỗi bước ngả một bên
    }

    // 🦭 YUKI — DÁNG ĐI HẢI CẨU: nó không có chân, cứ trườn lết nên cả người nhún theo từng nhịp và lớp mỡ
    // bụng rung nhè nhẹ. Pha chạy theo QUÃNG ĐƯỜNG đi được nên đứng lại là im hẳn, không rung tại chỗ.
    // Biên độ nhân thêm theo tốc hiện tại: đi chậm thì chỉ lắc lư, phi nhanh mới rung rõ.
    if(this.type==='yuki' && this.stun<=0){
      this._ykWalk=(this._ykWalk||0)+spd;
      const _yp=this._ykWalk*0.085;
      const _yk=Math.min(1, spd/3.2);
      offY   -= Math.abs(Math.sin(_yp))*s*0.055*_yk;      // nhún cả người theo nhịp trườn
      const _yw=Math.sin(_yp*2)*0.055*_yk;                // bụng bè ra rồi dẹt lại, nhịp gấp đôi
      scaleX *= 1+_yw; scaleY *= 1-_yw*0.8;
      rotation += Math.sin(_yp*0.5)*0.05*_yk;             // lắc lư rất nhẹ cho khỏi cứng
    }

    // 🦭 YUKI rung như THẠCH sau khi ăn đòn: bè ngang rồi dẹt dọc luân phiên, tắt dần.
    // Biên độ lấy theo độ nặng của đòn vừa ăn (xem _ykJellyMag) nên đòn to là rung bần bật.
    if(this.type==='yuki' && this._ykJelly>0){
      const _q=this._ykJelly/60;                         // tắt dần
      const _w=Math.sin(this._ykJelly*0.62)*(this._ykJellyMag||0.2)*Math.min(1,_q);
      scaleX *= 1+_w; scaleY *= 1-_w*0.85;
      offY   += _w*s*0.10;                               // hơi nhún theo cho có sức nặng
    }

    // dame shake — stronger, more violent
    // 🍮 (anh 01/12 tối "rung méo nhẹ thôi, kiểu jelly nhẹ nhàng, nhiều quá lố") trúng đòn = NẢY JELLY nhẹ: co giãn ~5% dao động tắt dần, KHÔNG dịch / xoay. Khống chế cứng thì đứng yên.
    if(this.flash>0 && !this._isHardCC()){
      const shakeT = Math.min(1,this.flash/12), _j=Math.sin((12-Math.min(12,this.flash))*1.3)*0.05*shakeT;   // jelly ~5% (anh 02/12)
      scaleX *= 1+_j; scaleY *= 1-_j*0.9;
    }

    // depressed lament shake — nhẹ nhàng hơn, rung ngang
    if((this._shakeTimer||0)>0){
      const st=this._shakeTimer;
      offX += Math.sin(st*2.8)*s*0.12*(st/28);
      offY += Math.cos(st*1.9)*s*0.05*(st/28);
    }

    // 😤 MEWING CAT tạo dáng kiểu CAPCUT: zoom giật vào rồi bật lại + rung lắc từng nhịp ngắt quãng (đầu mỗi tư thế)
    if(this.type==='mewingcat' && this._mewPhase==='mewing'){
      const age=60-(this._mewCD||0), step=Math.floor(age/3), rnd=k=>{ const v=Math.sin(step*12.9898+k*78.233)*43758.5453; return v-Math.floor(v)-0.5; };
      if(age<10){ const z=1+0.3*(1-age/10)*(1-age/10); scaleX*=z; scaleY*=z; }        // zoom giật
      const jit=age<30 ? 1 : Math.max(0,(60-age)/30)*0.35;                                // nửa giây đầu giật mạnh, sau đó dịu
      offX += rnd(1)*s*0.14*jit; offY += rnd(2)*s*0.1*jit; rotation += rnd(3)*0.09*jit;
    }
    if(this._dpFloat){ offY+=Math.sin(performance.now()/1000*2.6)*s*0.07; rotation+=Math.sin(performance.now()/1000*1.7)*0.05; }   // 🌌 lơ lửng giữa vũ trụ sau Shinra Tensei
    if(this._dpSuck>0){ const p=this._dpSuck; scaleX*=Math.max(0.02,1-p); scaleY*=Math.max(0.02,1-p); rotation+=p*p*7; }   // 🌀 bị Kamui hút: nhỏ dần + xoay vào tâm
    // MAXWELL: rung người nhẹ kiểu Minecraft lúc đang ăn steak
    if(this.type==='maxwell' && this._mwPhase==='eating'){
      offX += (Math.random()-0.5)*s*0.09;
      offY += (Math.random()-0.5)*s*0.06;
      rotation += (Math.random()-0.5)*0.05;
    }
    if(this.type==='bomber'&&this.animShake>0){ const t=this.animShake/14; offX+=Math.sin(this.animShake*1.8)*s*0.22*t; offY+=Math.cos(this.animShake*2.1)*s*0.1*t; }
    if(this.type==='dasher'&&this.animSquash>0){ const t=this.animSquash/12; scaleX=1+0.35*t; scaleY=1-0.3*t; rotation=this.animAngle; }
    else if(this.type==='dasher'&&this.dashActive){ const spd=Math.sqrt(this.vx*this.vx+this.vy*this.vy); const st=Math.min(0.4,spd/12); scaleX=1+st; scaleY=1-st*0.5; rotation=Math.atan2(this.vy,this.vx); }
    if(this.type==='sniper'&&this.animShot>0){ const t=this.animShot/14; offX+=-Math.cos(this.animAngle)*s*0.22*t; offY+=-Math.sin(this.animAngle)*s*0.22*t; scaleX*=1-0.15*t; scaleY*=1+0.15*t; }
    if(this.type==='sniper'&&this.charging){ const prog=1-this.chargeTimer/72; scaleX*=1-0.18*prog; scaleY*=1-0.18*prog; }
    if(this.type==='vampire'&&this.animPulse>0){ const pulse=1+0.28*Math.sin((this.animPulse/14)*Math.PI); scaleX*=pulse; scaleY*=pulse; }
    if(this.type==='tank'&&this.animBump>0){ const bump=1+0.2*Math.sin((this.animBump/10)*Math.PI); scaleX*=bump; scaleY*=bump; }
    if(this._hmGrab){ const g=this._hmGrab; scaleX*=g.sx||1; scaleY*=g.sy||1; offY-=g.lift||0; }
    { const _ps=this._pdSprawl, _pu=_ps?tick-_ps.t0:1e9; if(_ps && _pu<_ps.dur){ const A=_ps.air||0;
      if(_pu<A){ const p=_pu/A, e=p*p*(3-2*p); rotation+=_ps.dir*Math.PI/2*e; offY-=s*0.7*Math.sin(p*Math.PI); offX+=_ps.dir*s*0.25*p; }   // trượt chân: chân bay lên, người đổ NGANG
      else { const k=Math.min(1,(_ps.dur-_pu)/8); rotation+=_ps.dir*Math.PI/2*k; offY+=s*0.15*k+(_pu-A<5?s*0.08*(1-(_pu-A)/5):0); } } }   // 🍌 ngã NGỬA: nằm ngang (lưng song song cạnh trên/dưới sàn), mặt hướng lên trời, đầu về phía sau lưng
    if(this._pdHideK!=null){ scaleX*=this._pdHideK; scaleY*=this._pdHideK; rotation+=this._pdSpin||0; }   // 🌀 lọt portal
    { const _pq=this._pdSquash!=null?tick-this._pdSquash:1e9; if(_pq<24){ const k=1-_pq/24; scaleY*=1-0.45*k; scaleX*=1+0.3*k; offY+=s*0.3*k; } }   // 🎹 bị đàn đè bẹp
    { const _sg=this.dead?0:_saGravOn(this); if(_sg>0.02){ offX+=(Math.random()-0.5)*s*0.035*_sg; offY+=(Math.random()-0.5)*s*0.02*_sg; } }   // 😼 đứng dưới Supreme Cat: run rẩy nhẹ như gồng chịu áp lực (không bóp méo thân)   // 🐹 bị tay bóng tối bóp bẹp / nhấc bổng
    // 🎧 AZEL: giật tư thế ĐỘT NGỘT đúng mỗi nhịp (robot dubstep), nhịp đầu phách hơi nảy to lên
    // 🎧 Azel: hình đã là clip động thật → không giật tư thế bằng code nữa
    if(this.type==='duolingo' && this._duo && this._duo.ice>0){ const u=1-this._duo.ice/(this._duo.iceMax||1); offX+=Math.sin(tick*1.9)*s*(0.03+0.06*u); rotation+=Math.sin(tick*1.3)*(0.05+0.1*u); }   // 🧊 giãy giụa trong khối băng
    if(this.type==='duolingo'){ const _e=_duoPick(this); this._duoOffY=(_e.cy-0.47)*2*s*_e.mul; offY-=this._duoOffY; }   // 🦉 hào quang lửa bốc trên đầu → kéo ảnh lên cho THÂN đứng đúng chỗ   // 🍳 bị Azel lật chảo tung lên
    // CHEEMS: nghiêng cả người lúc gõ chày (chày đứng thẳng lúc nghỉ, xem block vẽ chày riêng ở dưới dùng lại đúng góc `rotation` này)
    let _cheemsTilt=0;
    if(this.type==='cheems' && this.attackAvatarTimer>0){
      const _chProg=1-this.attackAvatarTimer/22;
      _cheemsTilt = Math.sin(_chProg*Math.PI)*0.5;
      rotation += facingLeft ? _cheemsTilt : -_cheemsTilt;
    }
    if(this.type==='pepe'&&this.animRecoil>0){ const t=this.animRecoil/16; offX+=-Math.cos(this.animAngle)*s*0.18*t; offY+=-Math.sin(this.animAngle)*s*0.18*t; }
    // huhcat: nod forward when shooting (cúi đầu về phía địch)
    if(this.type==='huhcat'&&this.animRecoil>0){
      const t=this.animRecoil/28;
      const nodAngle = facingLeft ? 0.35*t : -0.35*t; // tilt toward enemy
      rotation += nodAngle;
      offY += s*0.15*t; // dip down slightly
    }
    // 🐹 Capybara dạng dung hợp: rung dồn nén lúc tích lực, chồm hẳn người về trước lúc đang lao
    if(this.type==='capybara' && this._cbFused){
      if(this._cbCharging){
        const _cp=1-(this._cbChargeTimer||0)/60;      // càng gần lúc lao càng rung mạnh
        offX += (Math.random()-0.5)*s*0.10*(0.4+_cp);
        offY += (Math.random()-0.5)*s*0.05*(0.4+_cp);
        scaleX *= 1+0.10*_cp; scaleY *= 1-0.09*_cp;   // ghì mình xuống lấy đà
      } else if(this._cbDashing){
        rotation += (shouldFaceLeft?-1:1)*0.3;
        scaleX *= 1.12; scaleY *= 0.93;
      }
    }
    // 🦟 MOSQUITO VIOLIN: bay vo ve — lắc ngang nhanh biên độ nhỏ + nhấp nhô nhẹ, nghiêng người theo nhịp lắc
    if(this.type==='mosquitoviolin' && !this.dead){
      const _mt=Date.now();
      offX += Math.sin(_mt/62)*s*0.075 + Math.sin(_mt/23)*s*0.022;
      offY += Math.cos(_mt/78)*s*0.055 + Math.sin(_mt/31)*s*0.018;
      rotation += Math.sin(_mt/70)*0.10;
    }
    // 🔪 Capybara đang mang thân con cầm dao: địch tới gần là rung người lên như đang vung dao
    if(this.type==='capybara' && this._cbNearEnemy){
      offX += Math.sin(Date.now()/38)*s*0.055 + (Math.random()-0.5)*s*0.035;
      offY += (Math.random()-0.5)*s*0.03;
      rotation += Math.sin(Date.now()/34)*0.09;
    }
    // 🐕 Infinity Doge vừa phân đôi: vòng sáng bung ra quanh thân
    if(this.type==='infinitydoge' && (this._idSplitFx||0)>0){
      // chỉ 1 nét tròn mảnh, ngắn — thay cho vòng sáng dày + 2 bản sao mờ của bản cũ
      const _sp=1-this._idSplitFx/26;
      ctx.save();
      ctx.globalAlpha=(1-_sp)*0.55;
      ctx.strokeStyle='#ffd54f'; ctx.lineWidth=1.5;
      ctx.beginPath(); ctx.arc(this.x,this.y,s*(0.8+_sp*1.4),0,Math.PI*2); ctx.stroke();
      ctx.restore();
    }
    // 🐹 Capybara vừa bị BẬT VĂNG ra khỏi dạng dung hợp: xoay lộn + méo người rồi ổn định lại
    if(this.type==='capybara' && (this._cbSplitFx||0)>0){
      const _sp=this._cbSplitFx/26;
      rotation += _sp*Math.PI*2*(this.vx>=0?1:-1);
      scaleX *= 1+_sp*0.18; scaleY *= 1-_sp*0.14;
    }
    // 🐌 GARY: hoạt ảnh BIẾN HÌNH — rung lắc dữ dội + phình/ép người, thân đã tự to dần qua this.size ở doAbility()
    if(this.type==='gary' && (this._gMorphT||0)>0){
      const _gmP=1-this._gMorphT/70;
      offX += (Math.random()-0.5)*s*0.3*(1-_gmP*0.5);
      offY += (Math.random()-0.5)*s*0.16*(1-_gmP*0.5);
      const _gmPulse=Math.sin(_gmP*Math.PI*5)*0.13*(1-_gmP);
      scaleX *= 1+_gmPulse; scaleY *= 1-_gmPulse;
      rotation += Math.sin(_gmP*Math.PI*7)*0.09;
      this.flash=Math.max(this.flash, (Math.floor(_gmP*22)%2)?10:0); // 🔆 NHẤP NHÁY trắng suốt lúc phóng to
    }
    // 😎 CHILL GUY — hoạt hoạ TỪ ĐÚNG 1 ẢNH DÁNG ĐỨNG, hoàn toàn bằng transform (không cần vẽ thêm khung hình nào):
    //   thức tỉnh → chồm người tới trước + rung nhẹ (chạy nhanh);
    //   song phi  → ngay khung ĐẦU TIÊN đã bắt đầu bật lên (không còn pha khựng đứng yên riêng), rồi NGẢ NGANG
    //   dần ~75° theo đúng hướng bay trong 1/4 đầu cú bay (mượt, không snap tức thì), kéo dài người ra như đang
    //   lao tới, chân hướng thẳng mặt địch, giữ nguyên dáng đó cho tới lúc chạm.
    if(this.type==='chillguy'){
      if(this._cgFlying && this._cgUppercut){
        // 🥊 đấm móc: KHÔNG xoay/kéo dãn gì cả — chỉ chuyển thẳng từ tư thế gốc sang ảnh đấm móc (đã tự chọn
        // ở skill1AvatarImgs, xem doAbility()) rồi lao thẳng người tới theo đúng vận tốc bay, giữ nguyên dáng đứng.
      } else if(this._cgFlying){
        const _cgA=Math.atan2(this._cgFlyVy||0, this._cgFlyVx||1);
        // Ảnh gốc là người ĐỨNG: trục ĐẦU→CHÂN trùng trục +y cục bộ (tức hướng 90° theo quy ước atan2 của canvas).
        // Sau khi xoay θ, chân chỉ về hướng (90° + θ). Muốn chân lao thẳng vào địch thì 90° + θ = hướng bay
        //   →  θ = hướng bay − 90°.  Công thức này đúng với MỌI góc, không cần chia trường hợp trái/phải.
        // ⚠️ TUYỆT ĐỐI KHÔNG nhân thêm (shouldFaceLeft ? -1 : 1): thứ tự transform là ctx.rotate() TRƯỚC ctx.scale(),
        //    nên phép lật ngang diễn ra trong hệ đã xoay và chỉ lật trục x — trục chân (+y) KHÔNG hề bị ảnh hưởng.
        //    Nhân thêm hệ số đó sẽ đảo dấu góc mỗi khi quay mặt sang trái → lao ĐẦU vào địch thay vì đá (bug đã gặp).
        const _cgP=1-(this._cgFlyT/(this._cgFlyMaxT||this._cgFlyT||1));  // 0 lúc vừa bật lên → 1 lúc sắp chạm
        const _cgEase=Math.min(1, _cgP*4);  // vào trọn dáng lao trong 1/4 đầu cú bay, mượt thay vì bật ngay lập tức
        rotation += (_cgA - Math.PI/2)*_cgEase;
        scaleX *= 1+0.22*_cgEase; scaleY *= 1-0.12*_cgEase; // kéo dài theo phương lao → cảm giác tốc độ
        offY -= s*0.42*_cgEase;                             // nhấc bổng dần khỏi mặt đất
        if(_cgEase<1){ // vài khung đầu vẫn còn dư ảnh nhún lấy đà (thay cho pha khựng cũ), mờ dần khi vào full dáng lao
          const _cwT=1-_cgEase;
          offY += s*0.14*Math.sin(_cwT*Math.PI)*_cwT;
          scaleY *= 1-0.1*Math.sin(_cwT*Math.PI)*_cwT;
        }
      } else if(this._cgAwake){
        // 🏃 chạy nhanh: LẮC người qua lại nhịp nhàng (không phải rung ngẫu nhiên) + chồm tới trước + nhấp nhô bước chân
        const _cgW=Math.sin(this.animTick*0.42);
        rotation += (shouldFaceLeft?-1:1)*0.16 + _cgW*0.3; // lắc thân trái-phải quanh dáng chồm tới
        offX += _cgW*s*0.17;                               // thân đảo qua lại theo cùng nhịp
        offY += Math.abs(Math.sin(this.animTick*0.84))*-s*0.09; // nhún bật lên mỗi bước
        scaleX *= 1+_cgW*0.05; scaleY *= 1-_cgW*0.04;      // ép/giãn nhẹ theo nhịp lắc cho có sức nặng
      }
    }
    // ricardo: hip shake during dance
    if(this.type==='ricardo'&&this.ricardoDanceTimer>0&&this.hp<this.maxHp*0.35){   // lắc hông chỉ khi nhảy dài (rage); nhảy ngắn đứng yên đổi tư thế cho dễ nhìn
      offX+=Math.sin(this.animTick*0.6)*s*0.28;
      rotation+=Math.sin(this.animTick*0.5)*0.2;
      scaleX*=1+Math.sin(this.animTick*0.8)*0.08;
      scaleY*=1-Math.sin(this.animTick*0.8)*0.06;
    }

    // SPIDER CAT: lắc qua lắc lại liên tục khi di chuyển — CHỈ xoay (rotation), KHÔNG scale/distort avatar, luôn nhìn rõ dù speed cao
    if(this.type==='spidercat'){
      const _spSpd=Math.sqrt(this.vx*this.vx+this.vy*this.vy);
      const _spWobbleFreq=0.25+Math.min(0.35,_spSpd*0.03), _spk=_spK(this);
      rotation += Math.sin(this.animTick*_spWobbleFreq)*0.32*(1-_spk);   // ⚡ càng nhanh càng thôi lắc (đỡ đau mắt)…
      rotation += Math.max(-1,Math.min(1,(this.vx||0)/Math.max(1,_spSpd)))*0.22*_spk;   // …thay bằng chúi người theo hướng lao
    }

    // 🛸 ALIEN CAT UFO: bất kỳ ai đang bị đĩa bay hút (mọi nhân vật, không riêng aliencat) — lơ lửng nhấc lên + xoay tròn tại chỗ
    if((this._acAbductTimer||0)>0){
      const _acP=this._acAbductTimer/120; // 1→0 trong 2s
      offY -= Math.sin((1-_acP)*Math.PI*0.5)*s*0.5; // nhấc dần lên rồi giữ nguyên độ cao
      rotation += (Date.now()/140)%(Math.PI*2); // xoay tròn liên tục tại chỗ
      scaleX *= 0.92; scaleY *= 0.92; // hơi thu nhỏ lại cho cảm giác đang bị "hút lên trời xa dần"
    }

    // COUGH CAT: nghiêng hẳn về phía trước theo TỪNG NHỊP ho rời rạc (giật nhanh tới rồi hồi lại) — không rung liên tục ngả ra sau nữa
    // 🥞 BẸP DÍ (bị Chonky đè trúng): ép dẹt xuống sát đất + bè ngang ra kiểu hoạt hình, chân vẫn dính mặt đất.
    //   4 tick đầu ép dẹt thật nhanh → nằm bẹp → 12 tick cuối PHỒNG BẬT lại, nảy vọt quá cỡ rồi về đúng dáng
    if((this._flatT||0)>0){
      const _ft=this._flatT, _fm=this._flatMax||60, _el=_fm-_ft;
      let _sy, _sx;
      // mức ép theo kiểu Tom bị đè phẳng lì: mỏng như tờ giấy, bè rộng ra gần gấp đôi
      const _FY=0.1, _FX=1.95;
      if(_el<4){ const q=_el/4; _sy=1-(1-_FY)*q; _sx=1+(_FX-1)*q; }            // ép xuống
      else if(_ft>12){ _sy=_FY+Math.sin(_el*0.5)*0.008; _sx=_FX; }              // nằm bẹp dí (rung rất khẽ)
      else { const q=1-_ft/12, b=Math.sin(q*Math.PI)*0.3;                     // phồng bật lại + nảy
             _sy=_FY+(1-_FY)*q+b; _sx=_FX-(_FX-1)*q-b*0.5; }
      scaleX*=_sx; scaleY*=_sy; offY+=s*(1-_sy)*0.95;                         // giữ chân dính mặt đất
    }
    if((this._cnCookT||0)>0) rotation += (this._cnTilt||0);
    if((this._cnHold||0)>0){ rotation += (this._cnHoldTilt||0); this._cnHold--; }
    // 🍳 Cornelius ném chảo: GIẬT ngả người tới trước thật nhanh rồi hồi lại (cùng chiều quy ước với Cough Cat:
    // rotate chạy trước khi lật hướng nên dương = ngả về phía đang quay mặt, quay trái hay phải đều đúng)
    if(this.type==='cornelius' && (this._cnThrowT||0)>0){
      const _p=1-this._cnThrowT/CN_THROW_LEAN_T;                 // 0→1 suốt cú ném
      const _lean=_p<0.3 ? _p/0.3 : Math.max(0,1-(_p-0.3)/0.7);  // 30% đầu ngả tới, 70% sau hồi về
      rotation += _lean*0.3; offY += _lean*s*0.05;
    }   // 🍳 Cornelius đang cầm chảo xóc   // 🍳 đang bị xóc trong chảo → nghiêng theo quán tính
    if(this.type==='popcat' && (this._popCoughT||0)>0 && !_hardCC(this)){ rotation+=-0.10+0.05*Math.sin(tick*1.1); offX+=Math.sin(tick*1.7)*s*0.02; }   // 😮 trật quai hàm: ngửa cổ, giật giật cố khớp lại
    if((this.type==='coughcat' && this._coughTimer>0) || this._fkCough>0){
      const _cgBeatLen=22; // ~0.37s/nhịp ho — 2s ho được ~5-6 nhịp
      const _cgBeatPhase = (this.animTick % _cgBeatLen) / _cgBeatLen; // 0→1 trong 1 nhịp
      // mỗi nhịp: giật NHANH về phía trước (25% đầu) rồi từ từ hồi lại (75% còn lại) — luôn 1 chiều, không đảo ngược
      const _cgLean = _cgBeatPhase<0.25 ? (_cgBeatPhase/0.25) : Math.max(0, 1-((_cgBeatPhase-0.25)/0.75));
      offY += _cgLean*s*0.14; // hơi cúi/gập người xuống theo nhịp
      rotation += _cgLean*0.24; // nghiêng về phía trước (cùng chiều đang quay mặt — xem transform: rotate() chạy trước flip nên tự động đúng chiều dù quay hướng nào)
      offX += (Math.random()-0.5)*s*0.03*_cgLean; // rung ngang rất nhẹ đúng đỉnh nhịp, cho có lực chứ không lấn át hướng nghiêng chính
    }

    // 🎁 RICK ROLL — CHỈ nạn nhân mới lắc + có đèn disco (Rick tự có 3 ảnh tư thế nhảy lật vòng riêng rồi, xem
    // nhánh chọn ảnh ở trên) — không đi/không ra chiêu (đã khoá bằng this.stun ở _rickrollTick()),
    // LẮC MẠNH tại chỗ theo nhịp CÓ QUY LUẬT: lắc 2 nhịp bên PHẢI rồi lắc 2 nhịp bên TRÁI, lặp lại — không phải
    // đung đưa đều đều 1 kiểu như trước. Mỗi nhịp tự vung từ giữa ra rồi về giữa (nửa sin), gộp 4 nhịp = 1 vòng.
    if(this._rrDanceT>0 && !this._rrIsRick){
      const _rrBeatLen=20/RR_SPEED; // nhịp lắc nhanh ×1.2 theo nhạc
      const _rrBeatIdx=Math.floor(this.animTick/_rrBeatLen)%4;
      const _rrDir=(_rrBeatIdx<2) ? 1 : -1; // 2 nhịp đầu phải, 2 nhịp sau trái
      const _rrPhase=(this.animTick%_rrBeatLen)/_rrBeatLen;
      rotation += _rrDir * Math.sin(_rrPhase*Math.PI) * 0.6;
    }

    // draw disco lights (below avatar so they appear behind)
    if(this._rrDanceT>0 && !this._rrIsRick){
      // 🪩 đèn disco chiếu TỪ TRÊN XUỐNG: quả cầu disco lơ lửng trên đầu + 3 CHÙM TIA màu cố định (đỏ/xanh lá/xanh
      // dương — đúng bộ màu đèn disco kinh điển, KHÔNG đổi hue liên tục như bản cũ vì 3 hue chồng nhau ở cùng 1 tâm
      // ra màu trắng nhoè, không thấy rõ đỏ/xanh nữa) — mỗi tia là 1 hình nón thật (tam giác nhoè dần) từ quả cầu
      // toả xuống 1 vũng sáng trên người, cả 3 vũng xoay vòng quanh thân theo thời gian.
      const _rrBallY=this.y-this.size-s*0.55;
      const _rrDiscoMul=1.2; // tăng size hiệu ứng disco thêm 20% theo yêu cầu
      ctx.save();
      const _rrT=Date.now()/260;
      ctx.globalCompositeOperation='lighter';
      const _rrColors=['#ff3b3b','#3dff7a','#3b8bff']; // đỏ, xanh lá, xanh dương
      for(let _di=0;_di<3;_di++){
        const _rrAng=_rrT+_di*(Math.PI*2/3);
        const _poolX=this.x+Math.cos(_rrAng)*s*0.5*_rrDiscoMul, _poolY=this.y-this.size*0.25+Math.sin(_rrAng)*s*0.25*_rrDiscoMul;
        const _dx=_poolX-this.x, _dy=_poolY-_rrBallY, _dd=Math.hypot(_dx,_dy)||1;
        const _px=-_dy/_dd, _py=_dx/_dd, _spread=s*0.28*_rrDiscoMul;
        ctx.beginPath();
        ctx.moveTo(this.x,_rrBallY);
        ctx.lineTo(_poolX+_px*_spread,_poolY+_py*_spread);
        ctx.lineTo(_poolX-_px*_spread,_poolY-_py*_spread);
        ctx.closePath();
        const _grdBeam=ctx.createLinearGradient(this.x,_rrBallY,_poolX,_poolY);
        _grdBeam.addColorStop(0,_rrColors[_di]+'66');
        _grdBeam.addColorStop(1,_rrColors[_di]+'00');
        ctx.fillStyle=_grdBeam; ctx.fill();
        const _grdPool=ctx.createRadialGradient(_poolX,_poolY,0,_poolX,_poolY,s*0.42*_rrDiscoMul);
        _grdPool.addColorStop(0,_rrColors[_di]+'cc');
        _grdPool.addColorStop(1,_rrColors[_di]+'00');
        ctx.beginPath(); ctx.arc(_poolX,_poolY,s*0.42*_rrDiscoMul,0,Math.PI*2);
        ctx.fillStyle=_grdPool; ctx.fill();
      }
      ctx.restore();
      // quả cầu disco nhỏ lơ lửng ngay trên đỉnh đầu, lấp lánh đổi màu
      ctx.save();
      ctx.font=`${Math.max(14,s*0.5*_rrDiscoMul)}px serif`; ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.fillText('🪩',this.x,_rrBallY);
      ctx.restore();
    }
    // === JUICE LAYER: walk-bounce, breathing, motion-smear, attack-lunge ===
    const _spd=Math.sqrt(this.vx*this.vx+this.vy*this.vy);
    // 🚀 nhập trận: lao vào từ phía của mình
    if(this._entryTimer>0){
      const _ep=1-this._entryTimer/28;
      const _ease=1-Math.pow(1-_ep,3);
      const _dir=this.team===0?-1:1;
      offX += _dir*(1-_ease)*230;
      scaleX *= 1+(1-_ease)*0.08; scaleY *= 1-(1-_ease)*0.05; // smear nhẹ khi lao
    }
    // 🏆 con thắng nhảy ăn mừng lúc KO
    if(hmWin && hmWin.f===this){ offX+=(Math.random()-0.5)*s*0.07; offY+=(Math.random()-0.5)*s*0.03; }   // 🐹 run bần bật
    if(this===koWinner && !this.dead && this.type==='depressedcat'){ offX+=(Math.random()-0.5)*s*0.05; offY+=(Math.random()-0.5)*s*0.025; }   // 😿 thắng: đứng rung nhẹ (dạng Pain) thay vì nhảy
    if(this.type==='sans' && this._sx && this._sx.flick>0){ const _k=Math.sin(Math.PI*this._sx.flick/12); offX+=Math.cos(this._sx.flickA)*s*0.3*_k; offY+=Math.sin(this._sx.flickA)*s*0.3*_k; }   // 💀 lách tia / đòn xa: giật thêm chút cho nhanh mắt (người đã lướt thật ở _sxTick)
    if(this.type==='snoozecat' && this._snDream==='hell' && snDream && snDream.t>=0){ const _w=tick*0.42; offX+=Math.sin(_w)*s*0.1+Math.sin(tick*2.1)*s*0.025; offY+=Math.abs(Math.sin(_w*1.3))*-s*0.05; rotation+=Math.sin(_w)*0.16+Math.sin(tick*1.7)*0.03; }   // 😴 ác mộng: giãy giụa, vặn mình qua lại (anh 18/11)
    if(this===koWinner && !this.dead && !(saWin && saWin.f===this) && !(hmWin && (hmWin.f===this || hmWin.fr===this)) && !(psCine && psCine.f===this) && this.type!=='depressedcat' && this.type!=='unchillguy'){   // (Arbiter / Hamster / Depressed Cat / Unchill Guy thắng: không nhảy)
      const _vt=Date.now();
      offY -= Math.abs(Math.sin(_vt/170))*s*0.55;   this._winHop=Math.min(1,(this._winHop||0)+0.09);   // 🩸 (24/12) thanh máu nâng lên trên đỉnh cú nhảy rồi đứng yên, không đè mặt
      rotation += Math.sin(_vt/140)*0.13;
      scaleX *= 1+0.05*Math.sin(_vt/120); scaleY *= 1-0.04*Math.sin(_vt/120);
    }
    const _noWalk=(this.type==='ricardo'&&this.ricardoDanceTimer>0)||this.dead||this.type==='scootercat'||(this.type==='unchillguy'&&(_urOn(this)||_ukOn(this)));   // 🦴 gắn khớp: chân tự guồng, không nhún cả ảnh   // 🛵 xe chạy chứ không bước
    const _bAmpMax=s*0.16;
    let _bounce=0;
    const _hcc=_hardCC(this)||_bxsDung(this);
    if(!_noWalk){
      this._walkPhase=(this._walkPhase||0)+Math.min(0.62,_spd*0.085);
      _bounce=_hcc?0:Math.abs(Math.sin(this._walkPhase))*Math.min(_bAmpMax,_spd*1.1);
    }
    // ☭ Stalin Cat đang mở domain: nhún nhảy nhẹ theo nhạc — cộng thêm vào nhịp nhún đi bộ, kể cả lúc đứng yên
    if(this.type==='stalincat' && (this._slDomainT||0)>0 && !this.dead){
      const _slBob=Math.abs(Math.sin(tick*0.16))*s*0.09;
      _bounce+=_slBob;
      rotation+=Math.sin(tick*0.16)*0.05;
      scaleY*=1+_slBob/(s*1.6); scaleX*=1-_slBob/(s*2.6); // hơi dún người xuống mỗi nhịp chạm đất
    }
    // idle breathing khi gần như đứng yên
    if(_spd<0.6 && this.attackAvatarTimer<=0 && !_noWalk){
      const _br=Math.sin(Date.now()/750)*0.022;
      scaleX*=1+_br; scaleY*=1-_br;
    }
    // attack: anticipation + lunge về phía địch (overshoot rồi settle)
    if((this._atkPop||0)>0){
      const _fwd=Math.sin((1-this._atkPop)*Math.PI); // 0→1→0
      const _ad=this._atkDir||0;
      offX+=Math.cos(_ad)*_fwd*s*0.3; offY+=Math.sin(_ad)*_fwd*s*0.3;
      scaleX*=1+_fwd*0.12; scaleY*=1-_fwd*0.09;
    }
    if((this._mlemFreezeT||0)>0){                                   // 🧊 đóng băng: cứng đơ ở đúng dáng lúc bị băng
      if(!this._icePose) this._icePose={rotation,offX,offY,scaleX,scaleY,b:_bounce};
      ({rotation,offX,offY,scaleX,scaleY}=this._icePose); _bounce=this._icePose.b;
    } else this._icePose=null;
    if(smCine && smCine.e===this && !this.dead){   // 😨 "Nani?!": địch giật mình rung lắc nhẹ, xong mới bị chém
      const _nm=performance.now()-smCine.t0;
      if(_nm>=SM_CINE.nani && _nm<SM_CINE.cuts0){ const _k=1-0.4*(_nm-SM_CINE.nani)/(SM_CINE.cuts0-SM_CINE.nani), _j=this.size*0.07*_k;
        offX+=(Math.random()-0.5)*_j*2; offY+=(Math.random()-0.5)*_j; rotation+=(Math.random()-0.5)*0.06*_k; }
    }
    if(this.type==='doorbellchud' && (this._dcShoutT||0)>0){ const _j=this.size*0.045; offX+=(Math.random()-0.5)*_j*2; offY+=(Math.random()-0.5)*_j; }   // 😡 hét: run bần bật
    if(this.type==='doorbellchud' || this.type==='scootercat') this._dcW0=ctx.getTransform().inverse();   // 🔔 ma trận màn hình → toạ độ sân (cho chuông/dây vẽ trong hệ riêng của thân)
    if(this.type==='doge' && !this.dead){   // 🐕 hoạt ảnh Doge: phồng cơ lúc biến hình, thở/gồng/bước nặng, vung búa, xì hơi
      if(this.dogeBuffed) _dogeAura(this,s);
      const _dg=_dogeAnim(this); offX+=_dg.ox; offY+=_dg.oy; rotation+=_dg.rot; scaleX*=_dg.sx; scaleY*=_dg.sy; }
    if(this.type==='friendeldritch' && this._feTen){ const _o=_feLungeOff(this); offX+=_o[0]; offY+=_o[1]; }
    if(this.type==='friendeldritch' && this._feForm===3){ scaleX*=1.2; scaleY*=1.2; }
    if(this.type==='friendeldritch' && this._feBomb && (this._feBomb.ph==='chg' || this._feBomb.ph==='fly')){ const B=this._feBomb, _a=Math.atan2(B.y-this.y,B.x-this.x), _s=this.size;   // 💪 (anh 01/12) chuyển động theo chiêu
      if(B.ph==='chg' && B.S0){ scaleX*=B.S0/this.size; scaleY*=B.S0/this.size; offX+=B.ax-this.x; offY+=B.ay-this.y; }   // hình đứng ĐÚNG chỗ chốt (va chạm có đẩy lệch 1px cũng không rung)   // size đang phình làm vùng trúng đòn → hình giữ cỡ cũ
      if(B.ph==='chg'){ /* (anh 09/12) cầu trên đầu: thân ĐỨNG VỮNG (luật meme liền mạch: không rung, không phình co) — đuôi mọc ra lo chuyển động */ }
      else if(B.t<12 && !B.paused){ const _r=1-B.t/12; offX-=Math.cos(_a)*_s*0.18*_r; rotation-=Math.sign(Math.cos(_a)||1)*0.12*_r; scaleY*=1+0.05*_r; } }   // phóng: giật ngược ra sau
   // 🧬 form cuối to nhất (chỉ hình, vùng va chạm giữ nguyên)
    if(this.type==='friendeldritch' && (this._feFormT||0)>0){ const _q=1-this._feFormT/FE_FORM_T, _p=Math.sin(_q*Math.PI)*(1-_q*0.4); scaleX*=1+0.22*_p; scaleY*=1+0.16*_p; }   // 🧬 phình bật lên rồi co lại khi biến form
    if(false && this.type==='beluga' && this._blLW && this._blLW.glare!=null){ const _k=Math.min(1,this._blLW.glare/BL_GLARE_T); offX+=(_skH(tick*3.1)-0.5)*this.size*0.3*_k; offY+=(_skH(tick*2.7)-0.5)*this.size*0.08*_k; }   // 😱 bị luồng sáng thổi: run bần bật
    if(this.type==='beluga' && !this.dead && !this._blLW && _blGF(this) && !this._isHardCC()){ const _k=(this._blAhT||0)>0?1:0.5, _s0=this.size;   // 😱 lắc qua lắc lại hoảng loạn (hét thì lắc mạnh)
      offX+=(Math.sin(tick*0.85)*0.13+(_skH(tick*1.7)-0.5)*0.08)*_s0*_k; offY+=(_skH(tick*2.3)-0.5)*0.05*_s0*_k; rotation+=Math.sin(tick*0.85+0.6)*0.1*_k; }
    if(this.type==='lebronsunshine'){ const _fc=this._lastFacingLeft?-1:1;   // ☀️ hoạt cảnh LeSunshine (chỉ dịch hình)
      if(this._lbSun){ const _k=1.5+0.06*Math.sin(tick*0.08); scaleX*=_k; scaleY*=_k; rotation+=tick*0.006; }   // mặt trời to, xoay chậm
      else if(this._lbMeme>0){ const _c=Math.min(1,this._lbMeme/LB_CHARGE_T), _k=1+0.35*_c+(this._lbMeme>=LB_CHARGE_T?0.08*Math.sin(tick*0.4):0); scaleX*=_k; scaleY*=_k; offX+=(_skH(tick*1.7)-0.5)*4*_c*(this._lbMeme<LB_CHARGE_T); }   // gom sáng: phình + rung
      else if(this._lbSpT>0){ const _P=_lbSpPose(this); offX+=_P.ox; offY+=_P.oy; rotation+=_P.rot; if(_P.sy){ scaleX*=_P.sx; scaleY*=_P.sy; } }   // 🏐 chài bóng nhún người · bật nhảy · vụt tay đập
      else if(this._lbThrowT>0){ const _t=LB_THROW_T-this._lbThrowT; if(_t<LB_THROW_REL){ const _u=_t/LB_THROW_REL; rotation-=0.14*_u*_fc; offX-=this.size*0.14*_u*_fc; } else { const _u=Math.min(1,(_t-LB_THROW_REL)/4), _d=1-(_t-LB_THROW_REL)/(LB_THROW_T-LB_THROW_REL); rotation+=0.1*_u*_d*_fc; offX+=this.size*0.12*_u*_d*_fc; } }   // ngả lấy đà → bật tới
      else offY+=Math.abs(Math.sin(tick*0.18))*-this.size*0.05;
      if(!this._lbSun && !(this._lbMeme>0)){ scaleX*=1.25; scaleY*=1.25; } }   // ảnh nửa người rộng (chừa tay + bóng) → vẽ to thêm cho thân bằng cỡ meme khác   // 👁️ lao người tới va địch (chỉ dịch hình)
    if(this._snHeld && snDream && snDream.kind==='hell' && snDream.t>=SN_HELL.dunk-SN_HELL.fall){ const _sv=snDream.vic.find(v=>v.u===this); if(_sv){ ctx.beginPath(); ctx.rect(-W,-H*2,W*3,_sv.oilY+H*2); ctx.clip(); } }   // 😈 đang bị dìm: phần dưới mặt dầu nằm TRONG vạc → cắt hẳn (anh 20/11: ảnh bè ngang như Beluga thò ra 2 bên vạc)
    if(this._gkStuck && (this._gkStuck.out<0 || this._gkStuck.out<GK_POP_T*0.5)){ const S=this._gkStuck, Ly=S.y+s/3; S.ly=Ly; S.s=s;   // 😼 1/3 phía đầu lún dưới mặt sàn
      ctx.beginPath(); ctx.moveTo(this.x-s*3,Ly-s*0.05); for(let i=0;i<=16;i++){ const q=i/16*2-1, X=this.x+q*s*1.3, lip=Math.sqrt(Math.max(0,1-q*q))*s*0.16;   // mép TRƯỚC của miệng hố: cong xuống phía máy (bầu dục), răng cưa đá
        ctx.lineTo(X,Ly-s*0.05+lip+(_gkH(S.seed+i*1.7)-0.5)*s*0.07); } ctx.lineTo(this.x+s*3,Ly-s*0.05); ctx.lineTo(this.x+s*3,Ly-H*3); ctx.lineTo(this.x-s*3,Ly-H*3); ctx.closePath(); ctx.clip(); }
    if(this._wzBub && typeof _wzBubLift==='function') offY-=_wzBubLift(this);
    if(this.type==='samuraicheems' && typeof _jyLeanRot==='function') rotation+=_jyLeanRot(this, shouldFaceLeft);   // ⚔️ (anh 15/12) đâm / lốc / tường: cả thân nghiêng về phía địch
    if(this._jyAir && typeof _jyAirLift==='function'){ offY-=_jyAirLift(this); if(typeof _jyAirSpin==='function') rotation+=_jyAirSpin(this); }   // 🌪️ (anh 15/12) bay lên, XOAY trên không 1 đoạn rồi mới rơi — ảnh vẫn 1 khung, chỉ xoay cả ảnh   // 🌪️ bị lốc Joninn cuốn tung lên rồi rơi (đứng 1 khung — _hardCC)   // 🫧 bị nhốt trong bong bóng sôi Wizard Cat: thân nhấc lên lơ lửng
    if(this._ucFear) offX+=_ucFearX(this);   // 😱 run lẩy bẩy vì tiếng hú của chaos
    if(this._ucFly) rotation+=_ucFlyRot(this);   // 🐺 bị Unchill Guy đá bay: ngả người (góc cố định)
    if(this._robSlip && typeof _robSlipPose==='function'){ const _L=_robSlipPose(this); if(_L){ rotation+=_L[0]; offY+=_L[1]; } }   // 🍌 trượt vỏ chuối Robbie: nằm ngang (đứng 1 khung)
    if(this._cbLay && typeof _cbLayPose==='function'){ const _L=_cbLayPose(this); if(_L){ rotation+=_L[0]; offY+=_L[1]; } }   // 🌑 Chibaku Tensei: bị aura chấn NẰM NGANG (đứng 1 khung — _cbHeld)
    { const _mk=typeof _wzMudSink==='function'?_wzMudSink(this):0; if(_mk>0.001){ const Ly=this.y+s*0.95; this._wzMudLy=Ly; this._wzMudS=s; offY+=s*0.55*_mk; offX+=Math.sin(tick*0.22)*s*0.025*_mk;   // 🟤 (anh 10/12) dính bùn Wizard Cat: LÚN NỬA NGƯỜI — thân tụt xuống, phần dưới mặt bùn cắt hẳn (vành bùn _wzMudRim phủ mép cắt)
      ctx.beginPath(); ctx.rect(this.x-s*4,Ly-H*3,s*8,H*3); ctx.clip(); } else this._wzMudLy=null; }
    if(this._gt) _gtDraw(this);   // 🗿 Gigachad Titan (toạ độ sân)
    if(this._tg) _tgDraw(this);   // 👹 Trollge (toạ độ sân, chân neo vào mép tường)
    ctx.translate(this.x+offX,this.y+offY-_bounce);
    if(this.type==='susdog' && this._sdHide) ctx.globalAlpha*=1-_sdHideK(this);   // 🌑 lẩn vào bóng tối: tan dần rồi biến mất hẳn
    if(this._soulT>0 && this._soulFrom){   // 👻 bị Giám Ngục hút hồn: GIỮ NGUYÊN tư thế (không xoay/méo), chỉ tái nhợt mờ đi — phần nhoè kéo về phía ma vẽ riêng
      const k=Math.min(1,this._soulT/8);
      ctx.globalAlpha*=1-0.3*k;   // màu tái nhợt: phủ ảnh _soulPale lên sprite (xem dưới), không dùng ctx.filter cho đỡ lag
    }
    if(this._hmGrab && this._hmGrab.ax!==undefined && (this._hmGrab.c!==1 || this._hmGrab.e!==1)){ const g=this._hmGrab; ctx.rotate(g.ax); ctx.scale(g.c,g.e); ctx.rotate(-g.ax); }   // 🐹 bị bóp: dẹp ĐÚNG theo chiều tay siết
    const _slipTilt = this._slipTimer>0 ? -0.82*Math.sign(Math.cos(this._slipDir||0)||1) : 0;
    ctx.rotate(rotation + _slipTilt);
    // flip to face enemy
    if(facingLeft) ctx.scale(-scaleX, scaleY);
    else ctx.scale(scaleX, scaleY);

    // Avatar selection: 6 slots
    // slot1=normal, slot2=attack(no rage), skill1, skill2, slot5=rage form, slot6=rage attack
    const i = this.slotIdx;
    const isRaging = (this.type==='ricardo' && this.hp<this.maxHp*0.35)
                  || (this.type==='doge' && this.dogeBuffed)
                  || (this.type==='kermit' && this._kmPhase==='dark')
                  || (this.type==='gary' && this._gGiant) // Gary mạng cuối → ảnh "Khổng lồ (đứng)"/"Khổng lồ (đánh)" tự được chọn
                  || (this.type==='gigachad' && _gcBig(this)) // 🗿 vượt ngưỡng GIGACHAD_BIG_MUL → ảnh "Gigachad To" (rageAvatarUrl)
                  || (this.type==='uiacat' && this._uiaHiphop) // 🕺 dưới 25% HP đã biến Hiphop vĩnh viễn → ảnh "Dạng Hiphop" (rageAvatarUrl)
                  || (this.type==='trollface' && (this._tfMorphT||0)>0) // 😏 chỉ 0.5–0.7s đầu lúc đớp → ảnh "Dạng nuốt" (rageAvatarUrl), sau đó về avatar thường
                  || (this.type==='vampirecat' && this._vampBatForm)
                  || (this.type==='holycat' && this._holyAngel)   // 👼 đã hoá thiên thần → ảnh "Dạng thiên thần" (rageAvatarUrl)
                  || (this.type==='doorbellchud' && this._dcChain); // ⛓️ đã giật dây chuông → ảnh "Dạng cầm xích" (rageAvatarUrl), lúc quật dùng "Quật xích" (rageAttackAvatarUrl) // 🧛 đòn lẽ ra kết liễu → hoá Dơi Khổng Lồ vĩnh viễn → ảnh "Dạng Dơi Khổng Lồ" (rageAvatarUrl)
    const isAttacking = this.attackAvatarTimer > 0
                  || (this.type==='kermit' && this._kmPhase==='dark' && this._kmAtkTimer>0)
                  || (this.type==='uiacat' && this.oiiaSpinTimer>0);
    const castingSkill1 = this.skill1AvatarTimer > 0;
    const castingSkill2 = this.skill2AvatarTimer > 0;
    const castingSkill3 = this.skill3AvatarTimer > 0;

    let img;
    if(this._gcm && this._gcm.ph==='on' && _gcmNoi(this)){
      img = _gcmNoi(this);   // 🎤 khung nói thật, khớp tiếng (bục vẽ riêng ở _gcmPod)
    } else if(this.type==='friendeldritch' && (this._feForm||0)>0 && FE_FORM[this._feForm-1].naturalWidth){
      img = FE_FORM[this._feForm-1];   // 🧬 form mới sau mỗi lần gầm
    } else if(this.type==='beluga' && this._blCry && !this._blLW && BL_CRY_IMG.naturalWidth){
      img = BL_CRY_IMG;   // 😭 mếu khóc trước Giant Friend (lời cuối: về lại ảnh thường)
    } else if(this.type==='mewingcat' && this._mwGojo && MEW_GOJO_IMG.complete && MEW_GOJO_IMG.naturalWidth){
      img = MEW_GOJO_IMG;   // 🧿 dáng Gojo lúc cast Hollow Purple
    } else if(_arIsChick(this) && WG_CHICKEN_IMGS[0].naturalWidth){
      img = WG_CHICKEN_IMGS[Math.floor(Date.now()/90)%5];   // 🐔 bị Arabic Cat hoá gà: thay hẳn hình bằng con gà chạy của Wind Guy
    } else if(this.type==='rickroll' && this._rrIsRick && (skill1AvatarImgs[i]||skill2AvatarImgs[i]||skill3AvatarImgs[i]||attackAvatarImgs[i]||rageAvatarImgs[i])){
      // 🎁 Rick đang nhảy cùng nạn nhân (đã bị lừa mở hộp) → lật vòng 5 ảnh tư thế nhảy (ô upload riêng) để giả
      // GIF nhảy, y hệt cách Mosquito Violin/Electric Guitar Cat lật vòng ảnh — thiếu ô nào thì bỏ qua ô đó,
      // upload 1-2 ảnh vẫn chạy được, không bị nháy về avatar thường.
      const _rrPose=[skill1AvatarImgs[i], skill2AvatarImgs[i], skill3AvatarImgs[i], attackAvatarImgs[i], rageAvatarImgs[i]].filter(Boolean);
      img = _rrPose[Math.floor(Date.now()/(140/RR_SPEED))%_rrPose.length];   // Rick nhảy nhanh ×1.2 theo nhạc
    } else if(this.type==='windguy'){
      // 🌬️ bình thường đứng avatar tĩnh; CÓ SỰ KIỆN mới chạy ĐÚNG 1 VÒNG qua 3 khung, chia đều trong suốt
      // 1.5s (_wgAnimMax) theo TIẾN ĐỘ _wgAnimT còn lại — không lặp lại nhiều vòng như trước.
      const _wgPose=[avatarImgs[i], skill1AvatarImgs[i], skill2AvatarImgs[i], skill3AvatarImgs[i]].filter(Boolean);
      if(this._wgAnimT>0 && _wgPose.length){
        const _wgProg=1-(this._wgAnimT/(this._wgAnimMax||90));
        img=_wgPose[Math.min(_wgPose.length-1, Math.floor(_wgProg*_wgPose.length))];
      } else img=avatarImgs[i];
    } else if(this.type==='damdamdidi'){
      // 💃 avatar tĩnh lúc chưa nhảy, chuyển hẳn sang sprite-sheet GIF nhảy (86 khung, đã crop khít union bbox để
      // KHỚP SIZE với avatar) khi bắt đầu nhảy — 2 ảnh đều NHÚNG SẴN, không qua hệ slot upload (như Scared Dog).
      // Khung hình do đúng nhánh dùng chung "(img._frames||1)>1" phía dưới tự chọn theo Date.now()/90, không cần code riêng.
      img = (this._dddDancing && DAMDAMDIDI_DANCE_IMG.complete && DAMDAMDIDI_DANCE_IMG.naturalWidth>0) ? DAMDAMDIDI_DANCE_IMG
          : (DAMDAMDIDI_AVATAR_IMG.complete && DAMDAMDIDI_AVATAR_IMG.naturalWidth>0) ? DAMDAMDIDI_AVATAR_IMG
          : avatarImgs[i];
    } else if(this.type==='bongocat' && this._bgPose){
      // 🥁 khung gõ trống ĐÚNG THEO NHỊP thật (chọn sẵn trong khối FFT của doAbility() theo onset, không chạy
      // tự do theo đồng hồ) — y hệt cách Electric Guitar Cat lật khung gảy đàn theo nhịp bài hát.
      img = this._bgPose;
    } else if(this.type==='pianocat' && this._pnPose){
      // 🎹 khung chơi đàn ĐÚNG THEO NHỊP thật — y hệt Bongo Cat/Electric Guitar Cat.
      img = this._pnPose;
    } else if(this.type==='cryingcat'){
      // 😿 vẽ theo ĐÚNG thành viên mà thân này đang là: chưa đổi thân = Thành viên 1 (ô rageAvatarUrl, thiếu thì
      // dùng tạm avatar đại diện); đã nhảy sang thân 2/3 thì giữ nguyên ảnh của con đó.
      const _ccB=this._ccBody||0;
      img = (_ccB===1 ? skill1AvatarImgs[i]
           : _ccB===2 ? skill2AvatarImgs[i]
           : (rageAvatarImgs[i]||avatarImgs[i])) || avatarImgs[i];
    } else if(this.type==='scaredhamster' && _hmPose(this).img){
      img=_hmPose(this).img;   // 🐹 dáng chạy theo hướng / sợ hãi nép góc (bộ ảnh dựng sẵn, không qua slot upload)
    } else if(this.type==='finedog' && (this._fdSipT||0)>0 && skill1AvatarImgs[i]){
      // 🐶 vừa lên nấc lửa → nhấp ĐÚNG 2 HỚP: uống → hạ ly → uống → hạ ly.
      // Chia theo TIẾN ĐỘ của _fdSipT (không theo Date.now()) nên lần nào cũng đúng 2 hớp, không lệ thuộc lúc bắt đầu.
      const _fdTien=1-(this._fdSipT/FD_SIP_TICKS);          // 0 → 1 suốt màn uống
      const _fdDoan=Math.min(3, Math.floor(_fdTien*4));     // 4 đoạn: uống, hạ, uống, hạ
      img = (_fdDoan%2===0) ? skill1AvatarImgs[i] : avatarImgs[i];
    } else if(this.type==='depressedcat' && ((psCine && psCine.f===this) || (cbCine && cbCine.f===this) || (this===koWinner && !this.dead)) && DP_PAIN_IMG.complete && DP_PAIN_IMG.naturalWidth>0){
      img = DP_PAIN_IMG;   // ☁️ dạng Pain: lúc tung Shinra Tensei + lúc thắng
    } else if(this.type==='depressedcat' && this._dpCryT0 && performance.now()-this._dpCryT0<DP_CRY_MS && DEPRESSED_CRY_IMG.complete && DEPRESSED_CRY_IMG.naturalWidth>0){
      img = DEPRESSED_CRY_IMG;   // 😿 đang kêu than: phát GIF khớp tiếng kêu
    } else if(this.type==='scareddog' && SCAREDDOG_IMG.complete && SCAREDDOG_IMG.naturalWidth>0){
      // 🐶 SCARED DOG: dùng GIF riêng (sprite-sheet 51 khung), KHÔNG qua hệ slot upload
      img = SCAREDDOG_IMG;
    } else if(this.type==='calmdog'){
      // 🐕 CALM DOG: 5 form ngẩng đầu tăng dần (do người dùng cung cấp, KHÔNG qua hệ slot upload) — mỗi ~2.6s (13s/5)
      // chuyển sang form kế tiếp, form cuối (há mồm hú) giữ nguyên sau khi đã phát nổ (_cdTimer kẹp ở 0).
      const _cdIdx=Math.max(0,Math.min(4,Math.floor((780-(this._cdTimer===undefined?780:this._cdTimer))/156)));
      if(CALMDOG_FORM_IMGS[_cdIdx] && CALMDOG_FORM_IMGS[_cdIdx].complete) img=CALMDOG_FORM_IMGS[_cdIdx];
      else img=avatarImgs[i];
    } else if(this.type==='droolingcat' && DL_FR[0].naturalWidth){
      // 🐱🐱 2 con mèo đứng thở: 6 khung lặp (~6 khung/giây)
      const _dli=Math.floor(tick/10)%DL_FR.length; this._dlFr=_dli; img=DL_FR[_dli].naturalWidth?DL_FR[_dli]:DL_FR[0];
    } else if(this.type==='poordog' && PD_FR[0].naturalWidth){ const _pi=_pdFrame(this); img=PD_FR[_pi].naturalWidth?PD_FR[_pi]:PD_FR[0];   // 🥣 nằm xuống từ từ / đứng dậy
    } else if(this.type==='chiyochichi' && CY_IMG.body.naturalWidth){ img=_cyFrame(this);   // 🟡 thân + 2 tay rời xoay quanh vai (bơi / vẫy tát / vả)
    } else if(this.type==='mitten' && MT_IMG.idle.naturalWidth){ img=_mtFrame(this);   // ♟️ "dehydrated Mittens" (LEVY CHILL) · GRANDMASTER mắt đỏ
    } else if(this.type==='unchillguy' && UC_IMG.CHILL.naturalWidth){ img=_ucFrame(this);   // 🐺 Chill Guy thường → bóng mực → chaos
    } else if(this.type==='lasercat' && LZ_IMG.idle.naturalWidth){ img=_lzFrame(this);   // 🔴 mắt đỏ dần theo mức nạp
    } else if(this.type==='husscat' && _hssFrame(this)){ img=_hssFrame(this);
    } else if(this.type==='willemdafoe' && _wdFrame(this)){ img=_wdFrame(this);
    } else if(this.type==='sungjinchad' && _sjFrame(this)){ img=_sjFrame(this);
    } else if(this.type==='floppa' && FP_IMG.idle.naturalWidth){ img=_fpFrame(this);   // 🐈 ảnh gốc: thường · há miệng (meow / ăn) · nhe nanh (đánh)
    } else if(this.type==='robbierotten' && ROB_IMG.point.naturalWidth){ img=_robFrame(this);   // 🎺 3 khung hát đổi theo phách · khung đòn lời bài
    } else if(this.type==='wizardcat' && WZ_IMG.idle.naturalWidth){ img=_wzFrame(this);   // 🧙 đứng / giơ gậy niệm phép
    } else if(this.type==='bruceleecat' && KF_V[0].naturalWidth){ const _ki=_kfFrame(this); img=KF_V[_ki].naturalWidth?KF_V[_ki]:KF_V[0];   // 🥋 khung clip khớp tiếng
    } else if(this.type==='azel' && AZ_V[0].naturalWidth){ const _zi=_azFrame(this); img=AZ_V[_zi].naturalWidth?AZ_V[_zi]:AZ_V[0];   // 🎧 chạy vòng 30 khung múa tay
    } else if(this.type==='gigachad' && this._gt){ img=TG_BLANK;   // 🗿 Titan vẽ riêng (_gtDraw) — thân thường trong suốt, thanh máu vẫn vẽ như cũ
    } else if(_slxAoOn(this)){   // 🧥 Stalin Cat mở domain: áo choàng dạ + mũ lông
      img=SLX_AO;
    } else if(this.type==='boxingcat' && BX_FR[0].naturalWidth){
      // 🥊 đang đấm khởi động: chạy vòng 9 khung (~7.5 khung/giây) · nghỉ: đứng ở khung 1
      // chạy HẾT 1 vòng: bộ đếm riêng bắt đầu từ khung 1 khi khởi động; hết khởi động (đấm/nghỉ) thì vẫn chạy tiếp cho tròn vòng rồi mới đứng ở khung 1
      const _bxw=this._bx && this._bx.st==='warm', _bxL=BX_LOOP; if(this._bxA===undefined) this._bxA=0;
      const _bxCC=(this.stun>0) || (this._isHardCC && this._isHardCC());   // bị choáng / khống chế: ĐỨNG HÌNH ở khung đang hiện (anh dặn 15/11)
      if(this._bxTk!==tick){ this._bxTk=tick; if(!_bxCC){ if(_bxw || this._bxA%_bxL!==0) this._bxA++; else this._bxA=0; } }
      let _bxT=this._bxA%_bxL, _bxI=0; while(_bxI<BX_DUR.length-1 && _bxT>=BX_DUR[_bxI]){ _bxT-=BX_DUR[_bxI]; _bxI++; }   /* khung nét giữ lâu, khung nhoè lướt nhanh */ img=BX_FR[_bxI].naturalWidth?BX_FR[_bxI]:BX_FR[0];
      if(_bxHoldK(this)>0 && BX_FR[BX_HOLD_FR].naturalWidth) img=BX_FR[BX_HOLD_FR];   // 💪 ≥800: thôi đấm gió, ĐỨNG YÊN dáng tụ lực tới lúc chạm địch (anh 30/11)
      if(bxDeath && bxDeath.f===this && !(bxDeath.s && performance.now()-bxDeath.t0>=BXS.ve)) img=BX_FR[bxDeath.s && performance.now()-bxDeath.t0<BXS.cut ? BX_HOLD_FR : 24]; if(bjDuel && bjDuel.sd && bjDuel.b===this) img=BX_FR[24];   // ⚔️ đọ tay · 💀 DEATH PUNCH: ĐỨNG HÌNH ở khung ĐANG TUNG ĐẤM (BX_V_25, anh chỉ 30/11) suốt cutscene — bóng / toon chụp đúng dáng này
    } else if(this.type==='slapcat' && (this._slapFreeze||0)>0){
      // 🐈 CHỈ chạy animation trong đúng 0.5s lúc vả (avatar → Khung 2 → Khung 3, chạy hết đúng 1 lượt).
      // Ngoài lúc đó đứng yên ở avatar như mọi meme bình thường.
      const _slPose=[avatarImgs[i], skill1AvatarImgs[i], skill2AvatarImgs[i]].filter(Boolean);
      if(_slPose.length>1){
        const _sp=1-this._slapFreeze/30;                                   // 0→1 trong 0.5s
        img=_slPose[Math.min(_slPose.length-1, Math.floor(_sp*_slPose.length))];
      } else img=avatarImgs[i];
    } else if(this.type==='clappingcat' && !this.dead && rageAvatarImgs[i] && fighters.some(o=>o.team!==this.team) && !fighters.some(o=>o.team!==this.team && !o.dead)){
      img=rageAvatarImgs[i];   // 🙌 THẮNG TRẬN (địch chết hết): giơ tay ăn mừng
    } else if(this.type==='clappingcat' && (this._clapAnim||0)>0){
      // 👏 3 ảnh vỗ tay chạy ĐÚNG 1 LƯỢT (Vỗ tay 1 → 2 → 3) khớp với 1 tiếng vỗ trong clap.mp3, xong về avatar
      const _cp=[skill1AvatarImgs[i], skill2AvatarImgs[i], skill3AvatarImgs[i]].filter(Boolean);
      const _tot=Math.max(1,Math.round(CLP_ANIM_S*_clpTps()));
      img=_cp.length ? _cp[Math.min(_cp.length-1, Math.floor((_tot-this._clapAnim)/_tot*_cp.length))] : avatarImgs[i];
    } else if(this.type==='electricguitarcat' && this._egPose){
      img = this._egPose;   // khung gảy đàn hiện tại, đã chọn theo nhịp ở doAbility()
    } else if(this.type==='snoozecat' && !(this.snoozeActive>0) && SN_IMG.AWAKE.naturalWidth){
      img = SN_IMG.AWAKE;   // 😴 lúc TỈNH: ngồi thẳng, mắt lim dim buồn ngủ (GPT vẽ theo 2 ảnh mèo mướp vàng anh gửi 18/11) · ngủ thì về ảnh gốc ngửa cổ
    } else if(this.type==='crunchycat' && CC_IDLE.complete && CC_IDLE.naturalWidth){
      img = this._ccEat ? (CC_CHEW[Math.floor(tick/4)%CC_CHEW.length].naturalWidth ? CC_CHEW[Math.floor(tick/4)%CC_CHEW.length] : CC_IDLE) : CC_IDLE;   // 🥣 nhai = hoạt cảnh GIF gốc (15 hình/s)
    } else if(this.type==='angrycat' && AC_IMG.CALM.complete && AC_IMG.CALM.naturalWidth){
      const _A=this._ac, _g=_acClinging(this) && AC_IMG.GRIP.complete && AC_IMG.GRIP.naturalWidth;
      img = _g ? AC_IMG.GRIP : AC_IMG.CALM;   // 😾 ở tường: tay vươn bám cột · đang đi về tường: dáng gốc
    } else if(this.type==='lebronsunshine'){
      const _ok=im=>im && im.complete && im.naturalWidth;   // ☀️ mặt trời · ✨ mặt meme (lúc loé) · 🏀 nửa người ném bóng (thường)
      img = (this._lbSun && _ok(LB_IMG.SUN)) ? LB_IMG.SUN : ((this._lbMeme>0) && _ok(LB_IMG.FACE)) ? LB_IMG.FACE : _ok(LB_IMG.THROW) ? LB_IMG.THROW : avatarImgs[i];
    } else if(_FR_LOOK.has(this.type)){
      // 🐈‍⬛ đang nuốt đạn → lật 3 khung (ô Skill 1–3) trong 0.3s; ô trống thì tự bỏ qua, không có ô nào thì giữ avatar
      const _frSw=[skill1AvatarImgs[i], skill2AvatarImgs[i], skill3AvatarImgs[i]].filter(Boolean);
      if(this.type==='friendeldritch' && (this._feRoar||0)>0 && _frSw.length) img=_frSw[_frSw.length-1];   // 👁️ đang gầm: há mồm
      else if((this._frSwallowT||0)>0 && _frSw.length){
        const _k=Math.min(_frSw.length-1, Math.floor((1-this._frSwallowT/FR_SWALLOW_T)*_frSw.length));
        img=_frSw[_k];
      } else img=avatarImgs[i];
    } else if(this.type==='susdog'){
      // 🐶 ban đêm đang ngủ → ảnh "lúc ngủ" (ô trống thì giữ avatar); ban ngày luôn là avatar
      img = avatarImgs[i];   // (07/12) đêm không ngủ nữa → luôn ảnh thường
    } else if(this.type==='berserkcat'){
      // 😾 đang vung kiếm → ảnh "Vung kiếm"; đang chạy → lật vòng 3 khung di chuyển; đứng yên → avatar.
      // Thiếu khung nào thì tự bỏ khung đó (filter) cho khỏi nháy về avatar.
      const _bkMv=[skill1AvatarImgs[i], skill2AvatarImgs[i], skill3AvatarImgs[i]].filter(Boolean);
      if(_bkgOn(this) && _bkgFace(this)) img=_bkgFace(this);
      else if((this._bkSwingT||0)>0 && attackAvatarImgs[i]) img=attackAvatarImgs[i];
      else if(_bkMv.length && Math.hypot(this.vx,this.vy)>=0.6) img=_bkMv[Math.floor(tick/7)%_bkMv.length];
      else img=avatarImgs[i];
    } else if(this.type==='trollface' && this._tfVictim && (this._tfMorphT||0)<=0
              && (skill4AvatarImgs[i]||skill5AvatarImgs[i])){
      // 😋 đã đớp xong, đang NGẬM trong mồm → lật qua lại 2 khung nhai. Thiếu 1 ô vẫn chạy được (chỉ đứng 1 hình),
      // không up ô nào thì rơi xuống nhánh dưới dùng avatar thường như cũ.
      const _tfCh=[skill4AvatarImgs[i], skill5AvatarImgs[i]].filter(Boolean);
      img=_tfCh[Math.floor(tick/8)%_tfCh.length];
    } else if(this.type==='trollface' && this._tg){
      img = TG_BLANK;   // 👹 Trollge vẽ riêng (_tgDraw) — thân thường trong suốt, thanh máu vẫn vẽ như cũ
    } else if(this.type==='trollface' && this._tfNightmare){
      // 👹 dạng ác mộng: lật vòng 4 khung hoạt cảnh di chuyển (3 ô skill + ô rageAttack). Dạng này KHÔNG còn
      // nuốt/nhổ nữa (chỉ cắn) nên không cần nhường chỗ cho ảnh dạng nuốt/dạng nhổ.
      if((this._tfBiteT||0)>0 && mouthAvatarImgs[i]){
        img = mouthAvatarImgs[i];           // 🦷 đang ngoạm một miếng
      } else {
        const _tnPool=[skill1AvatarImgs[i], skill2AvatarImgs[i], skill3AvatarImgs[i], rageAttackAvatarImgs[i]].filter(Boolean);
        img = _tnPool.length ? _tnPool[Math.floor(tick/7)%_tnPool.length] : avatarImgs[i];
      }
    } else if(this.type==='vampirecat' && this._vampBatForm){
      // 🦇 dạng Dơi Khổng Lồ đang bay: lật vòng 4 khung (rageAvatarUrl + skill1/2/3AvatarUrl) liên tục theo
      // nhịp cố định — luôn đập cánh bất kể đang tấn công hay đứng yên. Thiếu khung nào thì tự loại, còn ít
      // nhất khung 1 (rageAvatarUrl) là chắc chắn có ảnh nhờ đây vốn đã là ảnh đại diện dạng Dơi.
      const _vpPool=[rageAvatarImgs[i], skill1AvatarImgs[i], skill2AvatarImgs[i], skill3AvatarImgs[i]].filter(Boolean);
      img = _vpPool.length ? _vpPool[Math.floor(tick/6)%_vpPool.length] : avatarImgs[i];
    } else if(this.type==='mosquitoviolin' && this._mvLinks && this._mvLinks.length){
      // 🎻 đang kéo đàn → chạy vòng lặp 4 tư thế (đổi mỗi 8 tick), thiếu ô nào thì bỏ qua ô đó
      const _mvPose=[attackAvatarImgs[i], skill1AvatarImgs[i], skill2AvatarImgs[i], skill3AvatarImgs[i]].filter(Boolean);
      if(_mvPose.length) img=_mvPose[Math.floor(Date.now()/133)%_mvPose.length];
      else img=avatarImgs[i];
    } else if(this.type==='capybara' && !this._cbFused && this._cbIsKnife && skill1AvatarImgs[i]){
      // Capybara: thân sống sót đang là CON CẦM DAO → vẽ bằng ảnh ô phụ, không phải avatar chính
      img = skill1AvatarImgs[i];
    } else if(this.type==='infinitydoge' && (this.maxHp||0)<1000){
      // Infinity Doge: ảnh đổi theo NẤC MÁU hiện tại (xem _idImgFor)
      img = _idImgFor(i, this.maxHp||0) || avatarImgs[i];
    } else if(this.type==='samuraicheems' && this._smForm && rageAvatarImgs[i]){
      img = rageAvatarImgs[i];   // ⚔️ form kết liễu (ô "Avatar kết liễu")
    } else if(this.type==='samuraicheems' && _smDrawn(this) && _smIsAv(avatarImgs[i]) && SM_NOHILT.complete && SM_NOHILT._crop){
      img = SM_NOHILT;   // 🗡️ kiếm đã rút → avatar bản đã xoá chuôi khỏi vỏ
    } else if(this.type==='ricardo' && this.ricardoDanceTimer>0 && RC_FR[0].complete && RC_FR[0].naturalWidth && RC_RG[0].complete && RC_RG[0].naturalWidth){
      // 🕺 đang nhảy → 12 tư thế nhảy chuẩn. Nhảy ngắn: chạy mấy tư thế ĐẦU 1 lượt. Rage: mỗi NHỊP nhạc đổi 1 tư thế (đi kèm cú loé giật theo beat), hết 12 thì lặp
      img = this.hp<this.maxHp*0.35 ? RC_RG[Math.floor(Date.now()/RC_BEAT_MS)%RC_RG.length]   // rage: mỗi NHỊP đổi 1 tư thế, hết 15 thì lặp
          : RC_FR[Math.min(RC_SHORT_N-1, Math.floor((72-this.ricardoDanceTimer)/72*RC_SHORT_N))];   // nhảy ngắn: 4 tư thế chia ĐỀU trọn lượt, không lặp
    } else if(this.type==='arabiccat' && AR_FR[0].complete && AR_FR[0].naturalWidth){
      img = AR_FR[_arFrame(this)];   // 🐱 lắc lư theo nhạc / xoa đèn
    } else if(this.type==='alottadameguy' && LD_FR[0].complete && LD_FR[0].naturalWidth){
      img = LD_FR[_ldFrame(this)];   // 🪚 6 khung dựng sẵn: đứng / đâm dao / cầm cưa / giật dây ×2 / cưa
    } else if(this.type==='saiyanmarmot' && MM_FR[0].complete && MM_FR[0].naturalWidth && MM_FR[1].naturalWidth){
      img = MM_FR[_mmFrame(this)];   // 🦫 đứng / há mồm hét (gồng, biến hình, dồn khí, xô)
    } else if(this.type==='violinbee' && VB_FR[0].complete && VB_FR[0].naturalWidth && VB_FR[0]._crop){
      { const _a=this._pianoAudio, _on=_a && _a!=='fail' && !_a.paused, _fps=this._vbPhase==='song'?VB_BOW_FPS:VB_BOW_FPS_WARM;   // 🐝 tay kéo đàn bám THẲNG thời gian bài đang phát (cả khởi động lẫn Bumblebee) → nhạc tới đâu tay kéo tới đó, không trễ vì bắt nhịp (anh chê 11/11: nhạc lên mà vẫn đứng yên / bị delay)
        img = VB_FR[(_on ? Math.floor((_a.currentTime||0)*_fps) : (this._vbIdx||0))%VB_FR.length]; }
    } else if(this.type==='gigachadcat' && _gkGiga(this) && GK_FR.every(im=>im._crop)){
      img = GK_FR[_gkFrame(this)];   // 😼 dạng Gigachad: đứng · 2 tay nhấc qua đầu (cùng khổ → đổi tư thế không nhảy cỡ)
    } else if(this.type==='catexe' && CX_FR[0]._crop && CX_FR[1]._crop){
      img = CX_FR[(_cxNR(this) || (this._cx && this._cx.fall))?1:0];   // 💻 mặt nghiêm túc · Not Responding / đang rơi = mặt ngáo
    } else if(this.type==='commandercat' && CM_FR[0]._crop && CM_FR[1]._crop){
      img = CM_FR[_cmTilted(this)?1:0];   // 🎖️ hồi tưởng: ảnh gốc lệch mũ · pha tan khói thì mũ ngay lại
    } else if(this.type==='breadcat' && BC_FR[0].complete && BC_FR[0].naturalWidth){
      img = BC_FR[_bcFrame(this)];   // 🍞 thường / dính bánh mì bơ / dung hợp ổ bánh mì (thắng)
    } else if(this.type==='shieldcat' && SHC_SHEET.complete && SHC_SHEET.naturalWidth){
      img = SHC_SHEET;   // 🛡️ khung chọn theo trạng thái (_shcFrame) trong nhánh sheet chung
    } else if(this.type==='steve' && _stvPick(this)){
      img = _stvPick(this);   // ⛏️ khung theo tư thế + đồ đang cầm (+ giáp kim cương)
    } else if(this.type==='doorbellchud' && DC_FR[0].complete && DC_FR[0].naturalWidth){
      // 🔔 10 khung hoạt ảnh dựng sẵn: đứng → ngước → với tay → nắm dây → giật xuống; cầm dây thì khung 7/8 quật, 9 nghỉ
      img = DC_ALL[_dcFrame(this)];
    } else if(this.type==='capybara' && this._cbFused && skill2AvatarImgs[i]){
      // Capybara: đã dung hợp → dùng ảnh riêng "Dạng Dung Hợp" (skill2AvatarUrl), ưu tiên cao nhất
      img = skill2AvatarImgs[i];
    } else if(this.type==='epicsaxguy'){
      // 🎷 2 chuỗi khung hình nối vòng: đang thổi thì lật theo NHỊP, đang lấy hơi thì chạy 3 khung thở trong 2s
      const _esgPlay=[avatarImgs[i], skill1AvatarImgs[i], skill2AvatarImgs[i]].filter(Boolean);
      const _esgBr=[skill3AvatarImgs[i], skill4AvatarImgs[i], skill5AvatarImgs[i]].filter(Boolean);
      if(this._esgPhase==='breath' && _esgBr.length){
        const _k=Math.min(_esgBr.length-1, Math.floor((1-(this._esgT||0)/ESG_BREATH_T)*_esgBr.length));
        img=_esgColorMatched(_esgBr[_k], [ESG_SAX_IMG, avatarImgs[i]]);   // 🎨 ảnh thở nhạt bớt cho cùng tông với GIF + avatar, khỏi nhảy màu
      } else if(this._esgPhase==='play' && ESG_SAX_IMG.complete && ESG_SAX_IMG.naturalWidth){
        img=ESG_SAX_IMG;                       // 🎷 GIF thổi sax (đã cắt thành sheet), lật khung theo nhịp nhạc
      } else if(this._esgPhase==='play' && _esgPlay.length>1){
        img=_esgPlay[Math.floor((this._esgBeat||0)/(ESG_BEAT/2))%_esgPlay.length];
      } else img=avatarImgs[i];
    } else if(this.type==='feuerkatze' && avatarImgs[i]){
      img = avatarImgs[i];   // 🐈 luôn 1 ảnh; giơ tay = miếng tay rời thò ra từ sau người (_fkArmDraw)
    } else if(this.type==='morsecat' && MC_MOUTH.CLOSED.naturalWidth){
      // 📡 Morse Code Cat: khẩu hình theo nhịp mã Morse (ngậm khi nghỉ)
      const _mk=(this._mcMouthT||0)>0?this._mcMouth:'CLOSED'; img=(MC_MOUTH[_mk]&&MC_MOUTH[_mk].naturalWidth)?MC_MOUTH[_mk]:MC_MOUTH.CLOSED;
    } else if(this.type==='smartguy' && this.attackAvatarTimer>0 && attackAvatarImgs[i]){
      // Smart Guy: đúng lúc bắn IQ (vừa chốt kết quả, ~0.33s) → đổi sang tư thế "Đang bắn IQ" (ảnh upload riêng), ưu tiên hơn GIF suy nghĩ
      img = attackAvatarImgs[i];
    } else if(this.type==='smartguy' && (this._sgDisplayVal||0)>0){
      // Smart Guy: NGOÀI lúc bắn → GIF "đang suy nghĩ" (hardcoded, không qua slot upload), tiến độ đồng bộ vừa đúng 1 vòng trong chu kỳ roll 2s
      img = SMARTGUY_THINK_IMG;
    } else if(this.type==='popcat' && (this.popcatMouthOpen || (this._popCoughT||0)>0) && mouthAvatarImgs[i]){
      // popcat special: mouth open (mồm to dần theo tốc bắn · trật quai hàm = kẹt há to nhất)
      img = _popFace(this,mouthAvatarImgs[i]);
    } else if(this.type==='mewingcat' && this._mewPhase==='mewing' && this._mewPoseIdx===3 && mouthAvatarImgs[i]){
      // Mewing Cat tư thế 4 — mượn tạm slot mouthAvatarUrl (Pop Cat), không có timer riêng, chỉ cần đang ở đúng phase+pose
      img = mouthAvatarImgs[i];
    } else if(this.type==='maxwell' && (this._mwPhase==='spin'||this._mwPhase==='reveal') && rageAttackAvatarImgs[i]){
      // Maxwell: đang xoay vòng vật phẩm → dùng GIF chuyển động riêng (ô "Đang xoay vật phẩm"), KHÔNG rơi xuống nhánh rage chung (rageAvatarUrl của Maxwell đã dùng cho pose kiếm gỗ, không phải rage)
      img = rageAttackAvatarImgs[i];
    } else if(castingSkill3 && skill3AvatarImgs[i]){
      // skill 3 cast — ưu tiên cao nhất
      img = skill3AvatarImgs[i];
    } else if(castingSkill2 && skill2AvatarImgs[i]){
      // skill 2 cast — ưu tiên cao
      img = skill2AvatarImgs[i];
    } else if(castingSkill1 && skill1AvatarImgs[i]){
      // skill 1 cast — ưu tiên cao
      img = skill1AvatarImgs[i];
    } else if(this.type==='doge' && this.dogeBuffed && this._dgHaki && DG_HAKI.idle.naturalWidth){
      // 🖤 haki vũ trang: đứng = tay đen bóng · đánh = 2 ảnh đấm luân phiên · lúc mới thức tỉnh: haki LAN từ nắm đấm lên vai trong 1s
      const _hel=(performance.now()-(this._dgHakiOn||0))/1000;
      img = (_hel<DG_HAKI_WIPE && rageAvatarImgs[i] && rageAvatarImgs[i].naturalWidth && DG_HAKI.gear.naturalWidth) ? _dgHakiWipe(this,rageAvatarImgs[i],_hel/DG_HAKI_WIPE)   // đang thức tỉnh: luôn là cảnh haki lan
          : isAttacking ? (this._dgPunchI ? DG_HAKI.p5 : DG_HAKI.p1) : DG_HAKI.idle;
    } else if(isRaging && isAttacking && rageAttackAvatarImgs[i]){
      // slot 6: rage + attacking — có ảnh rage attack riêng
      img = rageAttackAvatarImgs[i];
    } else if(isRaging && isAttacking && attackAvatarImgs[i] && this.type!=='kermit' && !(this.type==='holycat' && rageAvatarImgs[i])){   // 👼 thiên thần có ảnh riêng thì không quay về ảnh đánh của dạng thường
      // rage + đánh nhưng không có ảnh rage attack riêng → dùng ảnh đánh thường (Kermit KHÔNG rơi vào đây — Darkside không bao giờ dùng avatar đánh thường của dạng bình thường)
      img = attackAvatarImgs[i];
    } else if(isRaging && rageAvatarImgs[i]){
      // slot 5: rage form (đứng yên, không đánh)
      img = rageAvatarImgs[i];
    } else if(!isRaging && isAttacking && attackAvatarImgs[i] && this.type!=='cheems' && this.type!=='maxwell'){   // (Catler: ô này là ảnh giơ tay — dùng CHUNG cho cả lúc chạm gây cháy)
      // slot 2: attack, not raging — Cheems dùng slot này làm ảnh CÁI CHÀY riêng (vẽ đè lên, không thay avatar), xem draw() bên dưới
      img = attackAvatarImgs[i];
    } else if(this.type==='sans' && _sxPose(this)){
      img = _sxPose(this);   // 💀 dạng pixel (thế giới Undertale) · thổi kèn theo nhịp (thế giới thật)
    } else {
      // slot 1: normal
      img = avatarImgs[i];
    }
    if(this.type==='bibilabu' && this._bb){ const _bf=_bbFrame(this,img,avatarImgs[i],attackAvatarImgs[i]); if(_bf) img=_bf; }   // 🐕🦊 mất khiên / mất dao / giơ khiên đỡ
    if(this.type==='sans') this._sxImg=img;   // 💀 ảnh cho khung phim 24 bước + bóng mờ lách đạn
    if(this.type==='duolingo'){ const _e=_duoPick(this); if(_e.im && _e.im.naturalWidth) img=_e.im; }   // 🦉 dạng theo đồng hồ học muộn
    // 🧊 bị đóng băng (hard CC): giữ NGUYÊN ảnh lúc bị đóng — không đổi dáng/ảnh tấn công, ảnh động cũng đứng ở 1 khung (xem _frzIdx)
    if(_hardCC(this)||_bxsDung(this)){ if(!this._frzSel) this._frzSel=img; else img=this._frzSel; } else this._frzSel=null;
    if(this.type==='boxingcat' && ((jtStop && jtStop.bj && jtStop.e===this && jtStop.t>=JT.BJ_MAT-1) || (bjDuel && bjDuel.b===this && !bjDuel.sd)) && BX_FR[JT_BXFR].naturalWidth) img=BX_FR[JT_BXFR];   // 👁️ (anh 25/12) Boxing PHÁ đóng băng The World: bật khỏi dáng đang đơ sang thế thủ, mắt đỏ (_jtMatDo)
    if(img){
      // Ricardo: thu nhỏ avatar lúc tấn công 15% | Screaming Marmot: GIF hét phóng to thêm 95% (1.5x rồi +30% nữa)
      if(_FR_TYPES.has(this.type) && (this._frBites||0)>0 && !((img._frames||1)>1)) img=_frBloody(img,Math.min(6,this._frBites));
      if(this._cxDents && this._cxDents.length && !((img._frames||1)>1)) img=_cxDented(this,img);   // 🥊 bị Cat.exe húc lúc lag: mặt méo lõm + bầm   // 🩸 răng Friend dính máu + vụn thịt, càng cắn nhiều càng đẫm
      if(this._nlMorph){ const _mi=_nlMorphFrame(this); if(_mi) img=_mi; }   // 🫠 Larry đang bẹo hình / nặn thành meme khác (khung dựng mỗi nhịp)
      const _avMul = (this.type==='husscat' && img && img._hsk) ? HS.VIS*img._hsk : (this.type==='willemdafoe' && img && img._wdv) ? WD.VIS : (this.type==='sungjinchad' && img && img._sjv) ? SJ.VIS*img._sjk : (this.type==='robbierotten' && _robWide(img)!==1) ? _robWide(img)   // 🎺 khung cười / cầm chuối rộng hơn → thân bằng khung đứng
                   : this.type==='crazydavecat' ? CDV_VIS   // 🍳 ảnh rộng vì cán nồi → phóng bù cho thân đúng cỡ
                   : (this.type==='unchillguy' && img && img._ucv) ? UC_VIS   // 🐺 khung chung chừa chỗ cho bờm / tay vươn → phóng bù
                   : this.type==='lasercat' ? LZ.VIS   // 🔴
                   : (this.type==='mitten' && img && img._mtv) ? MT_VIS_MUL : (this.type==='floppa' && img && img._fpv) ? FP_VIS_MUL   // 🐈 ảnh bán thân 2 tai xoè rộng → phóng cho đầu bằng cỡ meme khác
                   : (this.type==='wizardcat' && img===WZ_IMG.cast) ? WZ_CAST_MUL   // 🧙 khung giơ gậy cao hơn → thân bằng khung đứng
                   : (this.type==='bruceleecat' && img && img._kfv) ? KF_VIS   // 🥋 khung clip dọc cao → bù cho thân cỡ meme
                   : (this.type==='azel' && img && img._azv) ? AZ_FR_K   // 🎧 khung video rộng ngang → bù cho người cao bằng avatar
                   : (this.type==='gigachadcat' && GK_FR.includes(img)) ? GK_VIS_MUL   // 😼 5 khung cùng khổ, dáng đứng thấp hơn khung → bù
                   : (this.type==='doge' && img===DG_HAKI.p1) ? 1.1   // 🖤 ảnh đấm P1 ngang rộng → bù cho thân cùng cỡ ảnh đứng
                   : (this.type==='duolingo' && img._duoMul) ? img._duoMul   // 🦉 bù hào quang: thân Duo luôn cùng cỡ
                   : (this.type==='ricardo' && isAttacking && !RC_FR.includes(img) && !RC_RG.includes(img)) ? 0.85   // (tư thế nhảy giữ nguyên cỡ, không co lúc đánh)
                   : (this.type==='smartguy' && (this._sgDisplayVal||0)>0) ? 1.5
                   : (this.type==='ricardo' && RC_FR.includes(img)) ? RC_VIS_MUL   // 🕺 tư thế nhảy: phóng cho bằng cỡ avatar
                   : (this.type==='ricardo' && RC_RG.includes(img)) ? RC_VIS_MUL*RC_RG_MUL/1.5   // 🪩 tư thế rage: cùng cỡ người với nhảy ngắn
                   : (this.type==='shieldcat' && img===SHC_SHEET) ? SHC_VIS_MUL   // 🛡️ khung chừa chỗ cho kiếm giơ cao → phóng bù cho thân đúng cỡ
                   : (this.type==='steve' && img && img._stv) ? STV_VIS_MUL   // ⛏️ khung chung chừa chỗ cho đồ cầm / khiên → phóng bù cho thân đúng cỡ
                   : (this.type==='doorbellchud' && DC_ALL.includes(img)) ? DC_VIS_MUL*(DC_RG.includes(img)?DC_RG_MUL:1)   // 🔔 hình to thêm 25%; khung phẫn nộ rộng hơn → phóng bù để người cùng cỡ
                   : (this.type==='alottadameguy' && LD_FR.includes(img)) ? LD_VIS_MUL
                   : (this.type==='maxwell' && img===rageAttackAvatarImgs[i]) ? 1.1   // 🐈‍⬛ GIF xoay vật phẩm Maxwell to thêm 10%
                   : (this.type==='scaredhamster' && img===HM_IMG.SCARED) ? 1/1.1   // 🐹 thân to thêm 10% nhưng dáng đứng sợ hãi giữ đúng cỡ cũ
                   : (this.type==='saiyanmarmot' && (img===MM_FR[2] || img===MM_FR[7])) ? 1.2*1.15   // 🦫 ảnh Super Saiyan có tóc dựng cao → phóng thêm 15% để THÂN vẫn đúng cỡ dạng thường
                   : (this.type==='saiyanmarmot' && MM_FR.includes(img)) ? 1.2   // 🦫 ảnh đứng thẳng rất gầy → hình to thêm 20% cho cân với meme khác (hitbox giữ nguyên)
                   : (this.type==='electricguitarcat') ? (_egIsPose(img) ? 2.35 : 1.15)  // 🎸 ảnh to hơn 15% (chỉ phần HÌNH, hitbox giữ nguyên cho cân bằng) · ảnh tư thế chừa khoảng trống trong ô nên phóng riêng
                   : (this.type==='violinbee' && VB_FR.includes(img)) ? VB_VIS_MUL   // 🐝 khung chừa chỗ cho cánh
                   : (this.type==='pianocat' && img===attackAvatarImgs[i]) ? 1.1  // 🎹 khung 3 (Đánh đàn) nhìn bé hơn khung 1/2 → bù thêm 10%
                   : 1.0;
      const _rcSz = this.type==='ricardo' ? (img===avatarImgs[i] ? 1.1 : 1.05) : this.type==='gigachadcat' ? 1.1 : 1;   // 😼 (anh 03/12) Gigacat to thêm 10%, chỉ phần HÌNH   // 🕺 Ricardo: avatar thường to thêm 10%, mọi ảnh khác (nhảy/đánh) thêm 5% — chỉ phần HÌNH
      const _d = s*2*_avMul*_rcSz*_visK();
      const crop=img._crop;
      let dw,dh,_sx,_sy,_sw,_sh;
      if((img._frames||1)>1){
        // 🎞️ ảnh GIF-động đã tách thành sprite-sheet (đánh thường/skill...) → chọn khung theo thời gian thay vì vẽ nguyên tấm
        const _gCols=img._cols, _gRows=img._rows, _gFw=(img.naturalWidth||1)/_gCols, _gFh=(img.naturalHeight||1)/_gRows;
        // 🌀 OIIA CAT đang xoay: chạy khung theo TIẾN ĐỘ đòn đánh (0→hết khung đúng lúc oiiaSpinTimer về 0) thay vì nhịp cố định 90ms/khung,
        // để GIF luôn chạy vừa đủ 1 vòng trong đúng thời lượng xoay, bất kể GIF có bao nhiêu khung
        const _gIdx = (img===SHC_SHEET) ? _shcFrame(this)   // 🛡️ đứng ngơ / gào / húc theo trạng thái
          : (this.type==='epicsaxguy' && (img===ESG_SAX_IMG || img._ccOf===ESG_SAX_IMG))
          // 🎷 cả vòng GIF chạy vừa đúng ESG_SAX_BEATS nhịp nhạc → động tác đưa người luôn khớp nhịp
          ? Math.floor((this._esgBeat||0)/(ESG_BEAT*ESG_SAX_BEATS/img._frames))%img._frames
          : (this.type==='uiacat' && this.oiiaSpinTimer>0)
          ? Math.min(img._frames-1, Math.floor((1-this.oiiaSpinTimer/(this._oiiaSpinMax||120))*img._frames))
          : (img===DEPRESSED_CRY_IMG)
          ? Math.min(img._frames-1, Math.floor((performance.now()-(this._dpCryT0||0))/DP_CRY_MS*img._frames))   // 😿 khung chạy theo đúng thời gian tiếng kêu
          : (this.type==='smartguy' && img===SMARTGUY_THINK_IMG)
          ? Math.min(img._frames-1, Math.floor(Math.max(0,Math.min(1,1-this._sgSpinTimer/(this._sgIntervalCur||96)))*img._frames)) // GIF suy nghĩ chạy vừa đủ 1 vòng trong đúng lúc đang quay 3 ô số
          : Math.floor(Date.now()/90)%img._frames;
        // 🧊 bị Mlem Cat đóng băng → ĐỨNG HÌNH ở đúng khung lúc bị đóng (ảnh động không chạy tiếp; không thì lớp tuyết
        //    dựng theo cả tấm sheet đổi theo từng khung → nháy liên tục như tia sét)
        let _gI=_gIdx;
        if(_hardCC(this)||_bxsDung(this)){ if(this._frzImg!==img){ this._frzImg=img; this._frzIdx=_gIdx; } _gI=this._frzIdx%img._frames; }
        else this._frzImg=null;
        const asp=_gFw/_gFh;
        if(asp>=1){ dw=_d; dh=_d/asp; } else { dh=_d; dw=_d*asp; }
        _sx=(_gI%_gCols)*_gFw+1; _sy=Math.floor(_gI/_gCols)*_gFh+1; _sw=_gFw-2; _sh=_gFh-2;   // lùi vào 1px mỗi mép: phóng ảnh không lấy lẫn cột điểm ảnh của ô bên cạnh (thành VẠCH sau lưng Depressed Cat lúc chạy GIF)
      } else if(crop){
        const asp=crop.sw/crop.sh;
        if(asp>=1){ dw=_d; dh=_d/asp; } else { dh=_d; dw=_d*asp; }
        if(img._byH){ dh=_d*img._byH; dw=dh*asp; }   // ảnh dáng rộng ngang (Gigachad đấm): giữ thân to bằng avatar
        _sx=crop.sx; _sy=crop.sy; _sw=crop.sw; _sh=crop.sh;
      } else {
        const iw=img.naturalWidth||1,ih=img.naturalHeight||1,asp=iw/ih;
        if(asp>=1){ dw=_d; dh=_d/asp; } else { dh=_d; dw=_d*asp; }
        if(img._bkgH){ dh=_d*img._bkgH; dw=dh*asp; }   // 😾 dáng gầm đứng dạng chân + áo choàng tung: phóng cho đầu bằng dáng thường
        _sx=0; _sy=0; _sw=iw; _sh=ih;
      }
      // 📏 ẢNH HẸP NGANG (bề ngang < 80% chiều cao, đã cắt sát nội dung): cạnh dài bị kéo bằng 2×size nên con ảnh dọc
      //    trông bé hơn hẳn con ảnh vuông cùng size → phóng phần HÌNH thêm 10% (hitbox giữ nguyên). Chill Guy đã tăng size riêng.
      if(dw/dh < SLIM_ASP && this.type!=='chillguy' && !(fanCtx && this.slotIdx===0)){ dw*=SLIM_K; dh*=SLIM_K; }
      if(this._nlMorph && img && img._nlHalf!=null){ const _hh=dh*img._nlHalf*Math.abs(scaleY||1); this._visHalf=this._visHalf ? this._visHalf+(_hh-this._visHalf)*0.3 : _hh; } else   // 🫠 đang bẹo hình: thanh máu theo đỉnh hình đang nặn
      if(this.type==='unchillguy' && img && img._ucv){ this._visHalf=dh*_ucTop(this); } else   // 🐺 thanh máu đứng yên trên đỉnh thân, không nhảy theo khung
      if(this._gt && this._gtHalf!=null){ this._visHalf=this._gtHalf; } else   // 🗿 Titan: thanh máu trên đỉnh đầu
      if(this._tg && this._tgHalf!=null){ this._visHalf=this._visHalf ? this._visHalf+(this._tgHalf-this._visHalf)*0.25 : this._tgHalf; } else   // 👹 Trollge: thanh máu trên đỉnh con quái (tính ở _tgDraw)
      { const _hh=dh*Math.abs(scaleY||1)/2*(this.type==='electricguitarcat' && _egIsPose(img) ? 0.7 : 1);   // 🎸 ô ảnh chơi đàn trống ~15% phía trên → thanh máu bám đúng đỉnh đầu, không bay lơ lửng
        this._visHalf=this._visHalf ? this._visHalf+(_hh-this._visHalf)*0.15 : _hh; }   // 🩸 nửa chiều cao HÌNH thật (mượt) → thanh máu nằm trên đỉnh hình, không đè người (anh 04/12)
      if(this.type==='shieldcat') this._shcXf={x:this.x+offX, y:this.y+offY-_bounce, w:dw*scaleX, h:dh*scaleY, fl:facingLeft};   // 🛡️ khung vừa vẽ → miệng (chữ A) + mặt khiên (tia keng)
      if(this.type==='normallarry') this._nlVis={x:this.x+offX, y:this.y+offY-_bounce, w:dw*scaleX, h:dh*scaleY, fl:facingLeft};   // 📺 đầu điều khiển (đèn hồng ngoại)
      if(this.type==='wizardcat') this._wzVis={x:this.x+offX, y:this.y+offY-_bounce, w:dw*scaleX, h:dh*scaleY, fl:facingLeft};
      this._bodyVis={x:this.x+offX, y:this.y+offY-_bounce, w:dw*scaleX, h:dh*scaleY};   // 🖼️ (12/12) khung thân THẬT vừa vẽ của MỌI meme — CHỈ dùng để VẼ (vd vòng dây leo trói chân), logic không được đọc   // 🧙 khung vừa vẽ → bàn chân phép ra
      if(this.type==='bruceleecat') this._kfVis={x:this.x+offX, y:this.y+offY-_bounce, w:dw*scaleX, h:dh*scaleY, fl:facingLeft};   // 🥋 khung clip vừa vẽ → dải mực bám nắm đấm
      if(this.type==='gigachad' && !this._gt) this._gcVis={x:this.x+offX, y:this.y+offY-_bounce, w:dw*scaleX, h:dh*scaleY, fl:facingLeft, punch:img===GC_PUNCH};   // 🗿 khung hình THẬT vừa vẽ → máy quay / chân chạm sàn / VFX nắm đấm dùng
      // 👁️ MR. FOLK: chốt TOẠ ĐỘ THẾ GIỚI của 2 con mắt để tia laze bắn ra ĐÚNG từ mắt. Tỉ lệ (u,v) đo THẲNG
      // từ pixel ảnh avatar (lọc đúng đám pixel vàng cam của mắt trong hộp crop) chứ không ước lượng bằng mắt.
      // Tính lại mỗi frame bằng chính transform đang dùng để vẽ thân (lật hướng/nhún/xoay/rung) nên không bao
      // giờ lệch; khối vẽ tia ở loop() chỉ việc đọc this._mfEyes.
      if(this.type==='duolingo'){ const _r=rotation+_slipTilt; this._duoXf={cx:this.x+offX, cy:this.y+offY-_bounce, c:Math.cos(_r), s:Math.sin(_r), sx:(facingLeft?-1:1)*scaleX, sy:scaleY, dw, dh}; }   // 🦉 chốt phép biến đổi thân cho _duoEyes()
      if(this.type==='aliencat'){
        const _mfSx=(facingLeft?-1:1)*scaleX, _mfSy=scaleY;
        const _mfR=rotation+_slipTilt, _mfC=Math.cos(_mfR), _mfS=Math.sin(_mfR);
        const _mfCx=this.x+offX, _mfCy=this.y+offY-_bounce;
        this._mfEyes=[[0.4151,0.1344],[0.6392,0.1303]].map(([u,v])=>{
          const _lx=(u-0.5)*dw*_mfSx, _ly=(v-0.5)*dh*_mfSy;
          return { x:_mfCx+_lx*_mfC-_ly*_mfS, y:_mfCy+_lx*_mfS+_ly*_mfC };
        });
      }
      // 😏 TROLL FACE: mỗi tư thế up lên một tỉ lệ khác nhau (mặt troll thì bè ngang, tư thế chồm thì cao),
      // mà công thức chung chỉ ép CẠNH DÀI NHẤT về 1 mốc → ảnh bè ngang bị co còn nửa chiều cao, nhìn to nhỏ
      // lệch hẳn nhau. Ép lại theo TRUNG BÌNH NHÂN (rộng×cao) nên mọi tư thế choán chỗ như nhau, tỉ lệ ảnh
      // vẫn giữ nguyên không méo.
      // ⚠️ PHẢI đặt TRƯỚC khối vẽ viền bên dưới: viền dùng chung dw/dh, sửa sau thì viền lệch khỏi thân.
      if(this.type==='trollface' && dw>0 && dh>0){
        const _tfK=_d/Math.sqrt(dw*dh); dw*=_tfK; dh*=_tfK;
      }
      // DOGE: 2 ảnh Buff Doge (rageAvatarUrl/rageAttackAvatarUrl) được chụp/vẽ ngược hướng so với ảnh mặc định
      // → chỉ lật riêng khi ẢNH ĐANG VẼ thực sự là 1 trong 2 slot buff đó (không lật nhầm ảnh thường khi thiếu ảnh buff)
      const _dogeBuffMirror = this.type==='doge' && isRaging && (img===rageAvatarImgs[i] || img===rageAttackAvatarImgs[i] || img===DG_HAKI.idle || img===DG_HAKI.p5 || (img && img._dgWipe));   // 🖤 haki: đã thử trong trận — P5 phải lật thêm, P1 giữ nguyên thì mặt + nắm đấm mới hướng về địch
      if(this.type==='doge') this._dgFlipNow = (!!facingLeft) !== _dogeBuffMirror;   // hướng lật THẬT của ảnh (cho aura haki bám đúng dáng)
      if(_dogeBuffMirror){ ctx.save(); ctx.scale(-1,1); }
      // VIỀN theo màu team (P1 xanh / P2 đỏ) — ĐÚNG VỊ TRÍ viền trắng cũ (viền stamp ở RÌA, KHÔNG đè màu lên mặt avatar), có toả glow nhẹ quanh viền
      // ⭐ Fan Battle: con của fan vẽ thành QUẢ BÓNG (xem bên dưới) và bóng đã có viền tròn riêng —
      // bỏ viền-theo-hình-nhân-vật ở đây, không thì cái bóng người to lù lù thò ra ngoài quả bóng.
      if(this.type==='doorbellchud' && !this.dead && DC_RG.includes(img) && img.naturalWidth){   // 😡 quầng lửa rage sau lưng, đập theo nhịp
        const _au=_dcAura(img), _k=dw/img.naturalWidth, _pl=1+0.05*Math.sin(tick*0.25), _pw=(dw+_au.pad*2*_k)*_pl, _ph=(dh+_au.pad*2*_k)*_pl;
        ctx.save(); ctx.globalAlpha=0.7+0.25*Math.sin(tick*0.25);
        ctx.drawImage(_au.cv, -_pw/2, -_ph/2 - dh*0.03*(1+Math.sin(tick*0.25)), _pw, _ph);
        ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=0.25+0.15*Math.sin(tick*0.25); ctx.drawImage(_au.cv, -_pw/2, -_ph/2, _pw, _ph); ctx.restore();
      }
      if(!(fanCtx && this.slotIdx===0) && !(saWin && saWin.f===this) && !(hmWin && (hmWin.f===this || hmWin.fr===this)) && !(psCine && psCine.f===this) && !(this.type==='loooongcat' && (this._lcTrail || this._lcDiveT>0)) && !(this.type==='friendeldritch' && this._feForm===3)){   /* 🧬 form 3: nửa dưới mờ nhìn xuyên nền — viền màu đội lộ thành dải đỏ (anh 01/12) → bỏ, ảnh đã có viền trắng riêng */   // (cảnh "Pathetic." của Arbiter: bỏ viền đội) · 🐱 Loooong Cat vẽ cả con ở _lcDraw, viền theo avatar sẽ thành mảng màu đè lên đầu
        if(this.type==='sungjinchad') _sjAuraDraw(this,img,dw,dh);   // 🟣 lửa aura tím sau lưng, lớn dần theo aura
        if(this.type==='unchillguy') _uqKhi(this,img,dw,dh);   // 🩸 sát khí đỏ quanh người, đậm dần theo số lần gây dame
        const _mir = _rimMirror(this), _tc = MEME_RIM_SOLO && !_mir && !(duoCtx||ffa3Ctx) ? ((this.type==='unchillguy' && _uqVien(this)) || 'rgba(255,255,255,0.92)') : _teamColor(this.team);
        // 👥 2vs2: viền team tô đậm + toả sáng mạnh hơn hẳn để phân biệt rõ 2 đội (4 người cùng lúc, dễ rối)
        // 🧊 (anh 04/12: "không tô viền màu nữa, meme 3D nổi hơn trên sàn, viền trắng nhẹ") 1vs1: CHỈ viền TRẮNG mảnh, không bóng, không màu đội
        ctx.save(); if(MEME_RIM_SOLO && !(duoCtx||ffa3Ctx)){ /* không bóng (anh 04/12: Spenn không có bóng) */ } else { ctx.shadowColor=_tc; ctx.shadowBlur = (duoCtx||ffa3Ctx)?10:4; }
        // 🐶🗼 Chonky đang phình to: viền dựng sẵn ở cỡ thường rồi bị ctx.scale phóng 3× kiểu điểm ảnh thô → vỡ
        // răng cưa. Dựng viền ĐÚNG ở cỡ đã phình (bù ngược lại phần scale) cho sắc nét.
        const _olK=(this.type==='chonkydog' && (this._cdgK||1)>1.05) ? Math.round(this._cdgK*10)/10 : 1;
        if(_olK>1) ctx.scale(1/_olK,1/_olK);
        if(this.type==='feuerkatze' && !this.dead) _fkArmDraw(this,dw,dh,(MEME_RIM_SOLO && !(duoCtx||ffa3Ctx) ? (_mir ? Math.max(2, s*0.06) : Math.max(1, s*0.022)) : Math.max(1.2, s*0.036) * ((duoCtx||ffa3Ctx)?2.4:1)),_tc);   // 🐾 tay rời, nằm SAU thân
        const _olImg=_bodyMask(this,img,true);   // 🦷 bị Friend gặm: viền ôm theo vết khuyết, lỗ cắn trong suốt hẳn
        _drawStickerOutline(_olImg,_sx,_sy,_sw,_sh, dw*_olK,dh*_olK, (MEME_RIM_SOLO && !(duoCtx||ffa3Ctx) ? (_mir ? Math.max(2, s*0.06) : Math.max(1, s*0.022)) : Math.max(1.2, s*0.036) * ((duoCtx||ffa3Ctx)?2.4:1))*_olK, _tc);
        ctx.restore();
      }
      // 🧩 ghi lại ẢNH ĐANG HIỆN để lúc chết cắt ra thành mảnh vỡ đúng hình này (xem _spawnDeathShards)
      this._lastSprite={img, sx:_sx, sy:_sy, sw:_sw, sh:_sh, dw, dh, fl:!!facingLeft, xf:ctx.getTransform()};   // fl = đang vẽ lật ngang · xf = phép biến đổi THẬT lúc vẽ thân (dời / nhún / co giãn / xoay / lật) → bóng & toon của DEATH PUNCH trùng khít
      if(this.type==='loooongcat' && this._lcTrail && LC_IMG.HEAD2.naturalWidth){ const _h=LC_IMG.HEAD2, _w=this.size*LC_BODY_K*LC_HEAD_K; this._lastSprite={img:_h,sx:0,sy:0,sw:_h.naturalWidth,sh:_h.naturalHeight,dw:_w,dh:_w*_h.naturalHeight/_h.naturalWidth,fl:false,xf:ctx.getTransform()}; }   // 🐍 đã thành rắn 2D: chết thì vỡ ra từ cái đầu 2D, không phải mèo thật
      // 🐱 LOOOONG CAT: cả con mèo đã được VẼ KÉO DÀI dọc thân rắn ở khối riêng (xem chỗ vẽ _lcTrail),
      // nên ở đây không vẽ lại sprite nữa, không thì thành 2 cái đầu chồng nhau.
      const _lcRibbon = (this.type==='loooongcat' && (this._lcTrail || this._lcDiveT>0));   // đang chui cổng / đã thành rắn: không vẽ ảnh đứng
      // ⭐ FAN BATTLE: con của FAN không phải meme thường mà là NGƯỜI BÌNH LUẬN — vẽ thành QUẢ BÓNG tròn,
      // bên trong là ảnh đại diện của họ (cắt tròn, phủ kín), viền màu đội + chút ánh sáng cho ra khối cầu.
      // Không dùng _stickerMask ở đây: ảnh đại diện là ảnh vuông bình thường, cắt nền sẽ ăn mất mặt người.
      const _fanBall = (fanCtx && this.slotIdx===0);
      if(_fanBall){
        const _R=s;   // = this.size → mép bóng trùng đúng mép vùng va chạm, như mọi meme khác
        ctx.save();
        // bóng đổ dưới chân cho quả bóng có sức nặng
        ctx.globalAlpha=0.22; ctx.fillStyle='#000';
        ctx.beginPath(); ctx.ellipse(0, _R*0.92, _R*0.78, _R*0.20, 0, 0, Math.PI*2); ctx.fill();
        ctx.globalAlpha=1;
        // 🦷 (anh 28/11) bị Friend cắn → quả bóng KHUYẾT miếng (như bánh quy bị gặm): dựng bóng lên 1 canvas riêng (dùng lại, không tạo mỗi khung)
        //    rồi khoét đúng các vết _biteHoles (toạ độ 0..1 trên khung ảnh = trên đường kính bóng) + viền thịt đỏ thẫm, giống _biteMask của meme thường.
        const _ball=(g)=>{
        // ruột bóng = ảnh đại diện, cắt tròn theo kiểu PHỦ KÍN (cover) nên không méo dù ảnh không vuông
        g.save();
        g.beginPath(); g.arc(0,0,_R,0,Math.PI*2); g.clip();
        g.fillStyle='#12121f'; g.fillRect(-_R,-_R,_R*2,_R*2);
        // 🌀 skill nào cần QUAY thì đặt f._fsSpin — chỉ ruột bóng xoay, vành và ánh sáng đứng yên
        if(this._fsSpin) g.rotate(this._fsSpin);
        // Ảnh gần VUÔNG (đúng dạng avatar YouTube) → PHỦ KÍN vòng tròn, sát mép, y như ảnh đại diện trên YouTube.
        // Ảnh dài/cao hẳn (lỡ dùng ảnh nhân vật nguyên thân) → cho lọt trọn vào trong, khỏi bị cắt mất đầu.
        { const _ar=_sw/_sh, _vuong=(_ar>0.75 && _ar<1.34);
          let _cw,_ch;
          if(_vuong){ if(_ar>=1){ _ch=_R*2; _cw=_ch*_ar; } else { _cw=_R*2; _ch=_cw/_ar; } }
          else { const _D=_R*1.92; if(_ar>=1){ _cw=_D; _ch=_D/_ar; } else { _ch=_D; _cw=_D*_ar; } }
          g.drawImage(img, _sx,_sy,_sw,_sh, -_cw/2,-_ch/2, _cw,_ch); }
        // khối cầu: tối dần về mép dưới-phải + đốm sáng trên-trái
        { const _g=g.createRadialGradient(-_R*0.35,-_R*0.4,_R*0.1, 0,0,_R*1.15);
          _g.addColorStop(0,'rgba(255,255,255,0.30)');
          _g.addColorStop(0.45,'rgba(255,255,255,0)');
          _g.addColorStop(1,'rgba(0,0,0,0.45)');
          g.fillStyle=_g; g.beginPath(); g.arc(0,0,_R,0,Math.PI*2); g.fill(); }
        g.restore();
        // viền bóng: 1 nét đậm màu đội + 1 nét sáng mảnh bên trong
        g.lineWidth=Math.max(2, _R*0.10); g.strokeStyle=FFA_TEAM_COLORS[0];
        g.beginPath(); g.arc(0,0,_R,0,Math.PI*2); g.stroke();
        g.lineWidth=Math.max(1, _R*0.04); g.strokeStyle='rgba(255,255,255,0.55)';
        g.beginPath(); g.arc(0,0,_R*0.90,-2.5,-0.9); g.stroke();
        };
        const _bh=this._biteHoles;
        if(_bh && _bh.length){
          const _m=ctx.getTransform(), _k=Math.max(1,Math.hypot(_m.a,_m.b)), _P=Math.ceil(_R*1.12*_k), _N=_P*2;
          const cv=this._fanBiteCv||(this._fanBiteCv=document.createElement('canvas'));
          if(cv.width!==_N || cv.height!==_N){ cv.width=_N; cv.height=_N; }
          const g=cv.getContext('2d'); g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,_N,_N); g.setTransform(_k,0,0,_k,_P,_P);
          g.save(); _ball(g); g.restore();
          for(const h of _bh){ const cx=(h.x-0.5)*2*_R, cy=(h.y-0.5)*2*_R, Rr=h.r*2*_R;
            g.save(); g.globalCompositeOperation='destination-out'; _bitePath(g,cx,cy,Rr,h.sd); g.fill();
            g.globalCompositeOperation='source-atop';
            g.lineWidth=Rr*0.2; g.strokeStyle='rgba(110,10,14,0.85)'; _bitePath(g,cx,cy,Rr*1.04,h.sd); g.stroke();
            g.lineWidth=Rr*0.07; g.strokeStyle='rgba(200,40,40,0.7)'; _bitePath(g,cx,cy,Rr*1.01,h.sd); g.stroke();
            g.restore(); }
          ctx.drawImage(cv, -_P/_k, -_P/_k, _N/_k, _N/_k);
        } else _ball(ctx);
        ctx.restore();
      }
      else if(!_lcRibbon){ if(this.type==='boxingcat') _bxAuraDraw(this,img,_sx,_sy,_sw,_sh,dw,dh); else if(this.type==='angrycat') _acAuraDraw(this,img,_sx,_sy,_sw,_sh,dw,dh);   // 🥊🔥 hào quang lửa lúc tích dame (sau lưng thân)
        if(this.type==='steve') _stvShieldUnder(this,img,dw,dh);   // 🛡️ khiên tay trái (lớp riêng, sau thân)
        if(this.type==='chiyochichi') _cyNoodleUnder(this,img,dw,dh);   // 🍜 tay mì vươn dài (lớp riêng, sau thân — vai khuất sau người)
        ctx.drawImage(_bodyMask(this,img), _sx,_sy,_sw,_sh, -dw/2,-dh/2, dw,dh);   // 🦷 có vết Friend gặm thì vẽ bản đã khuyết
        if((this._hitFl||0)>0 && (this._hitFl>>1)%2===0 && !this.dead) _hitRedDraw(_bodyMask(this,img), _sx,_sy,_sw,_sh, dw,dh);   // 💥 NHẤP NHÁY ĐỎ nhanh lúc trúng đòn (anh 01/12 tối: trắng khó nhìn)
        if(this.type==='boxingcat') _bxHoldPost(this,img,dw,dh); }   // 🥊💪 giữ lực ≥800: bóng mặt + mắt sáng
      if(this.type==='catexe'){ this._cxXf=ctx.getTransform(); this._cxDraw={img,sx:_sx,sy:_sy,sw:_sw,sh:_sh,dw,dh}; }   // 💻 cho nhiễu RGB / loé sáng / bản sao bám đúng thân
      if(this.type==='droolingcat'){ this._dlXf=ctx.getTransform(); this._dlDW=dw; this._dlDH=dh; this._dlTick=tick; }   // 👄 chụp ĐÚNG phép biến hình đang vẽ ảnh (nhún, lắc, lật, phóng…) để dãi bám chuẩn mồm
      const _silImg=_bodyMask(this,img,true);   // 🦷 đã bị Friend gặm khuyết → bóng đen cũng khuyết
      if((this._wcZapT||0)>0 && !this.dead && !_lcRibbon && !_fanBall) _wcDrawZap(this,img,_sx,_sy,_sw,_sh,dw,dh);   // ⚡💀 bị sét Wet Cat đánh: giật sáng lòi xương
      if(psCine && psCine.f===this && psCine.sil>0.01 && !_lcRibbon && !_fanBall){ ctx.save(); ctx.globalAlpha*=0.96*psCine.sil; ctx.drawImage(_frDarkMask(_silImg), _sx,_sy,_sw,_sh, -dw/2,-dh/2, dw,dh); ctx.restore(); }
   // 🌀 Shinra Tensei: hoá BÓNG ĐEN
      if(this.type==='susdog' && this._sdHide && !_lcRibbon && !_fanBall){   // 🌑 chìm vào bóng tối: phủ bóng đen lên người
        const _hk=_sdHideK(this); if(_hk>0.01){ ctx.save(); ctx.globalAlpha*=0.92*_hk; ctx.drawImage(_frDarkMask(_silImg), _sx,_sy,_sw,_sh, -dw/2,-dh/2, dw,dh); ctx.restore(); }
      }
      if(this._soulT>0 && this._soulFrom && !_lcRibbon && !_fanBall){   // 👻 bị hút hồn: tái nhợt mất màu
        ctx.save(); ctx.globalAlpha*=Math.min(1,this._soulT/8); ctx.drawImage(_soulPale(img), _sx,_sy,_sw,_sh, -dw/2,-dh/2, dw,dh); ctx.restore();
      }
      // 🌫️ đang bị Depressed Cat than khóc: người ám xám u ám
      // ❄️ đang bị làm chậm: người ửng xanh lam RẤT NHẸ (đang đóng băng thì lớp băng bên dưới đã xanh rồi, bỏ qua)
      else if(!((this._mlemFreezeT||0)>0) && _isSlowedU(this) && !_lcRibbon && !_fanBall){
        ctx.save(); ctx.globalAlpha=0.2; ctx.drawImage(_slowTint(img), _sx,_sy,_sw,_sh, -dw/2,-dh/2, dw,dh); ctx.restore();
      }
      if(!_lcRibbon && !_fanBall) _slxFrost(this,img,_sx,_sy,_sw,_sh,dw,dh);   // 🥶 vỏ băng dâng dần theo phần tốc đã mất trong mùa đông của Stalin Cat
      // 🧊 bị Mlem Cat đóng băng: cả thân xanh buốt (phủ bản tô màu băng lên đúng hình avatar)
      if((this._mlemFreezeT||0)>0 && !this._slIce && !_lcRibbon && !_fanBall){
        ctx.save(); ctx.globalAlpha=Math.min(1,this._mlemFreezeT/8)*0.9;       // tan dần trong 8 tick cuối
        ctx.drawImage(_iceMask(img), _sx,_sy,_sw,_sh, -dw/2,-dh/2, dw,dh);
        const _ir=_iceRim(img), _kx=dw/_sw, _ky=dh/_sh;                     // viền băng: cùng tỉ lệ, nới đúng phần pad
        ctx.drawImage(_ir.cv, _sx,_sy,_sw+_ir.pad*2,_sh+_ir.pad*2, -dw/2-_ir.pad*_kx,-dh/2-_ir.pad*_ky, dw+_ir.pad*2*_kx, dh+_ir.pad*2*_ky);
        ctx.restore();
      }
      // 🗿 bị thần đèn hoá tượng: cả thân thành đá xám + nứt dần
      if(_arIsStone(this) && !_lcRibbon && !_fanBall){ const C=_arCement(img), _kx=dw/_sw, _ky=dh/_sh;
        _arDrawCement(this, C, _sx,_sy,_sw+C.pad*2,_sh+C.pad*2, -dw/2-C.pad*_kx,-dh/2-C.pad*_ky, dw+C.pad*2*_kx, dh+C.pad*2*_ky); _arDrawCracks(this, Math.min(dw,dh)/2); }
      // 🐈‍⬛ FRIEND đang lao xuyên: cả thân hoá bóng đêm đen kịt
      if(_FR_TYPES.has(this.type) && (this._frDashT||0)>0 && !_lcRibbon && !_fanBall){
        ctx.drawImage(_frDarkMask(img), _sx,_sy,_sw,_sh, -dw/2,-dh/2, dw,dh);
      }
      // 😾 BERSERK CAT: NHẤP NHÁY ĐỎ — càng mất máu càng đỏ đậm và nháy càng nhanh
      if(this.type==='berserkcat' && !_lcRibbon && !_fanBall){
        const _bkL=_bkLost(this);
        if(_bkL>0.001){
          const _hz=1.2+_bkL*5;
          const _pul=0.5+0.5*Math.sin(Date.now()/1000*_hz*Math.PI*2);
          ctx.save(); ctx.globalAlpha=Math.min(_bkgOn(this)?0.35:0.85, _bkL*(0.25+0.6*_pul));
          ctx.drawImage(_bkRedMask(img), _sx,_sy,_sw,_sh, -dw/2,-dh/2, dw,dh);
          ctx.restore();
        }
      }
      if(img && !_lcRibbon && !_fanBall) this._lastSprite={img,sx:_sx,sy:_sy,sw:_sw,sh:_sh,dw,dh,flip:!!this._lastFacingLeft,jm:(jtStop||jtFx.length)?ctx.getTransform():null};   // cho hiệu ứng nhoè dịch chuyển
      if(this.type==='lasercat') this._lzXf={m:ctx.getTransform(), dw, dh};   // 🔴 vị trí THẬT của 2 mắt → gốc tia laser (_lzEyes)
      if(this._swKen) this._swXf=ctx.getTransform();   // 🧵 kén tơ Spider Cat bó sát đúng dáng đang hiện (js/spidercat.js)
      if(this.type==='friendeldritch' && this._feBomb && !_lcRibbon && !_fanBall) _feHandsArm(this);   // 🖐️ 2 cánh tay bóng tối mọc từ vai (đè đứt viền trắng chỗ tay chui ra)
      // 🔪 KNIFE CAT: avatar chính KHÔNG có dao → vẽ con dao phay (đúng con dao đang ném) vào tay; dao đang bay thì tay trống
      if(this.type==='alottadameguy' && !this.dead && !_lcRibbon && !_fanBall && LD_FR.includes(img)) _ldDrawProps(this,img,dw,dh);   // 🪚 cưa máy + dây giật + khói, tay vẽ đè lên tay cầm
      if(this.type==='knifecat' && !this.dead && !_lcRibbon && !_fanBall && img===avatarImgs[i] && !knifeBoomerangs.some(b=>b.owner===this)) _kcDrawHeldKnife(img,_sx,_sy,_sw,_sh,dw,dh);
      if(this.type==='doorbellchud' && !this.dead && !_lcRibbon && !_fanBall && DC_ALL.includes(img)){
        // 🔔 chuông + dây: vẽ trong hệ toạ độ riêng của thân (đã lật/xoay) — đổi qua lại với toạ độ sân bằng ma trận hiện tại
        const _m=ctx.getTransform(), _mi=_m.inverse(), _w0=this._dcW0;
        const _toW=(x,y)=>{ const q=_m.transformPoint({x,y}), r=_w0.transformPoint(q); return [r.x,r.y]; };
        const _toL=(x,y)=>{ const q=_w0.inverse().transformPoint({x,y}), r=_mi.transformPoint(q); return [r.x,r.y]; };
        _dcDrawProp(this, dw, dh, _toL, _toW);
      }
      if(this.type==='samuraicheems' && !this.dead && !_fanBall && _smIsAv(img) && img!==rageAvatarImgs[i]) _smDrawSword(this,{sx:_sx,sy:_sy,sw:_sw,sh:_sh,dw,dh,nw:img.naturalWidth});   // 🗡️ katana rút ra
      if(_rcRage(this) && img && !_fanBall){   // ⚡ loé trắng + tách màu đỏ/xanh theo beat
        const _bk=_rcBeatK();
        if(_bk>0.02){ const o=s*0.12*_bk;
          ctx.save(); ctx.globalCompositeOperation='lighter';
          ctx.globalAlpha=0.55*_bk; ctx.drawImage(_tintMask(img,'#ff1f5a'),_sx,_sy,_sw,_sh,-dw/2-o,-dh/2,dw,dh);
          ctx.drawImage(_tintMask(img,'#16e0ff'),_sx,_sy,_sw,_sh,-dw/2+o,-dh/2,dw,dh);
          ctx.globalCompositeOperation='source-over'; ctx.globalAlpha=0.5*_bk; ctx.drawImage(_tintMask(img,'#ffffff'),_sx,_sy,_sw,_sh,-dw/2,-dh/2,dw,dh);
          ctx.restore(); }
      }
      if(this.type==='scootercat' && !this.dead && !_fanBall && this._dcW0){
        // 💨 ống xả nhả khói: chạy nhanh nhả dày hơn
        const _v=Math.hypot(this.vx,this.vy), _every=_v>2?5:9;
        if(tick%_every===0 && battleFreezeTimer<=0){
          const _q=ctx.getTransform().transformPoint({x:-dw/2+SC_EXH[0]*dw, y:-dh/2+SC_EXH[1]*dh}), _w=this._dcW0.transformPoint(_q);
          const _b=this._scFaceL?1:-1;   // khói bay ra phía sau xe
          scPuffs.push({x:_w.x,y:_w.y,vx:_b*(0.5+Math.random()*0.5)+this.vx*0.15,vy:-0.15-Math.random()*0.25,t:0,T:30+Math.floor(Math.random()*10),r:s*(0.07+Math.random()*0.04)});
        }
        if(this._scDrift && tick%2===0){   // 🌫️ drift: lốp sau miết đường toả khói trắng dày
          const _q=ctx.getTransform().transformPoint({x:-dw/2+SC_REAR[0]*dw, y:-dh/2+SC_REAR[1]*dh}), _w=this._dcW0.transformPoint(_q);
          scPuffs.push({x:_w.x+(Math.random()-0.5)*s*0.2,y:_w.y,vx:-this.vx*0.12+(Math.random()-0.5)*0.6,vy:-0.25-Math.random()*0.35,t:0,T:44+Math.floor(Math.random()*16),r:s*(0.13+Math.random()*0.07)});
        }
      }
      // ⚡ DỊCH CHUYỂN (Clapping Cat): cả người LOÉ SÁNG theo màu nhân vật + quầng toả quanh viền
      if((this._tpGlowA||0)>0.01 && !_lcRibbon && !_fanBall && img){
        const _tc=(CHAR_DEFS[this.type]&&CHAR_DEFS[this.type].color)||'#ffffff', _tm=_tintMask(img,_tc), _ga=this._tpGlowA;
        ctx.save(); ctx.globalCompositeOperation='screen';
        ctx.globalAlpha=_ga*0.15; ctx.drawImage(_tm,_sx,_sy,_sw,_sh,-dw*0.58,-dh*0.58,dw*1.16,dh*1.16);   // quầng toả nhẹ
        ctx.globalAlpha=_ga*0.35; ctx.drawImage(_tm,_sx,_sy,_sw,_sh,-dw/2,-dh/2,dw,dh);                   // sáng dịu màu nhân vật, vẫn rõ hình
        ctx.restore();
      }
      // ⭐ FAN SERVICE: phần vẽ thêm của skill riêng, nằm ngay trên quả bóng
      { const _fs=_fanSkillOf(this); if(_fs && _fs.draw) _fs.draw(this, s); }
      // 😈 EVIL LARRY: càng vẽ ngôi sao càng HOÁ sang dạng mắt đỏ — chồng ảnh đỏ lên avatar thường với độ mờ
      // đúng bằng tiến độ, nên nó "lên đồng" dần chứ không đổi ảnh đột ngột.
      if(this.type==='evillarry' && this._elPath && EVILLARRY_RED_IMG.complete && EVILLARRY_RED_IMG.naturalWidth>0){
        const _elP=this._elDone ? 1 : Math.max(0, Math.min(1, (this._elIdx||0)/Math.max(1,this._elPath.length-1)));
        if(_elP>0.01){
          const _ri=EVILLARRY_RED_IMG, _rc=_ri._crop||(_ri._crop=computeCropBox(_ri));
          const _rsx=_rc?_rc.sx:0, _rsy=_rc?_rc.sy:0;
          const _rsw=_rc?_rc.sw:_ri.naturalWidth, _rsh=_rc?_rc.sh:_ri.naturalHeight;
          const _rasp=_rsw/_rsh;
          let _rdw,_rdh;
          if(_rasp>=1){ _rdw=dw; _rdh=dw/_rasp; } else { _rdh=dh; _rdw=dh*_rasp; }
          ctx.save();
          ctx.globalAlpha=_elP;
          ctx.drawImage(_stickerMask(_ri), _rsx,_rsy,_rsw,_rsh, -_rdw/2,-_rdh/2, _rdw,_rdh);
          ctx.restore();
          // ✨ hiệu ứng trên chính 2 con mắt đỏ trong ảnh: nhân sáng + quầng toả, đập theo nhịp
          const _pu=0.72+0.28*Math.sin(Date.now()/150);
          ctx.save();
          ctx.globalCompositeOperation='lighter';
          for(const _e of [_EL_EYE_L,_EL_EYE_R]){
            const _ex=(_e.x-0.5)*_rdw, _ey=(_e.y-0.5)*_rdh;
            ctx.globalAlpha=_elP*_pu*0.55; ctx.fillStyle='#ff2a2a';
            ctx.beginPath(); ctx.arc(_ex,_ey,Math.max(3,_rdw*0.10),0,Math.PI*2); ctx.fill();
            ctx.globalAlpha=_elP*_pu*0.95; ctx.fillStyle='#ffb0b0';
            ctx.beginPath(); ctx.arc(_ex,_ey,Math.max(1.2,_rdw*0.035),0,Math.PI*2); ctx.fill();
          }
          ctx.restore();
        }
      }
      // 😾 GRUMPY CAT RAGE / 🥊 +30% DMG buff (mọi mode, kể cả hộp Rick Roll): nhấp nháy đỏ ĐÚNG HÌNH nhân vật (tô đỏ theo
      // silhouette, không phải ô vuông) — dùng CHUNG đúng 1 hiệu ứng cho cả 2 trường hợp, cùng ý nghĩa "đang mạnh hơn bình thường"
      if((this.type==='grumpycat' && this._rageActive) || ((this._ffa3DmgBuffTimer||0)>0)){
        const _rp=0.18+0.3*Math.abs(Math.sin(Date.now()/90));
        _outCtx.clearRect(0,0,_outCanvas.width,_outCanvas.height);
        _outCtx.globalCompositeOperation='source-over';
        _outCtx.drawImage(_stickerMask(img), _sx,_sy,_sw,_sh, 0,0, dw,dh);
        _outCtx.globalCompositeOperation='source-in';
        _outCtx.fillStyle='#ff1744'; _outCtx.fillRect(0,0,dw,dh);
        _outCtx.globalCompositeOperation='source-over';
        ctx.save(); if(_fanBall){ ctx.beginPath(); ctx.arc(0,0,s*0.95,0,Math.PI*2); ctx.clip(); }   // ⭐ commenter = quả bóng: chỉ tô trong vòng tròn, không ra ô vuông ảnh đại diện
        ctx.globalAlpha=_rp; ctx.shadowColor='#ff1744'; ctx.shadowBlur=8;
        ctx.drawImage(_outCanvas, 0,0,dw,dh, -dw/2,-dh/2, dw,dh);
        ctx.restore();
      }
      // ☠️ DÍNH ĐỘC: glow xanh lá bám gọn quanh avatar (nhấp nháy nhẹ) — dùng chung cho cả poison thường lẫn mầm bệnh Cough Cat
      if(((this.poisonTimer||0)>0 || (this._coughPoisonTimer||0)>0 || (this._egPsn||0)>0) && !this.dead){   // (+ độc vĩnh viễn của linh hồn Evil Gary)
        const _pg=0.18+0.16*Math.abs(Math.sin(Date.now()/200));
        _outCtx.clearRect(0,0,_outCanvas.width,_outCanvas.height);
        _outCtx.globalCompositeOperation='source-over';
        _outCtx.drawImage(_stickerMask(img), _sx,_sy,_sw,_sh, 0,0, dw,dh);
        _outCtx.globalCompositeOperation='source-in';
        _outCtx.fillStyle='#76ff03'; _outCtx.fillRect(0,0,dw,dh);
        _outCtx.globalCompositeOperation='source-over';
        ctx.save(); if(_fanBall){ ctx.beginPath(); ctx.arc(0,0,s*0.95,0,Math.PI*2); ctx.clip(); }   // ⭐ commenter = quả bóng: chỉ tô trong vòng tròn, không ra ô vuông ảnh đại diện
        ctx.globalAlpha=_pg; ctx.shadowColor='#76ff03'; ctx.shadowBlur=14;
        ctx.drawImage(_outCanvas, 0,0,dw,dh, -dw/2,-dh/2, dw,dh);
        ctx.restore();
      }
      if(_dogeBuffMirror) ctx.restore();
    } else {
      ctx.font=`${Math.round(s*1.8)}px serif`;
      ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.fillText(this.emoji,0,2);
    }
    ctx.restore(); ctx.save();

    // ===== CHEEMS: cái chày — bám chặt vào tay, KHÔNG bay lơ lửng như kiếm Catvader. Ưu tiên ảnh char tự upload (pose slot), không có thì dùng ảnh mặc định đã xoay sẵn đứng thẳng
    if(this.type==='cheems' && !this.dead){
      const _mImgRaw = attackAvatarImgs[i];
      const _mImg = (_mImgRaw && _mImgRaw.complete && _mImgRaw.naturalWidth) ? _mImgRaw : CHEEMS_MALLET_IMG;
      if(_mImg.complete && _mImg.naturalWidth){
        const _mScale=this._cheemsScale||1;
        const _mh=s*1.9*_mScale, _mw=_mh*(_mImg.naturalWidth/_mImg.naturalHeight);
        // bám theo ĐÚNG offset/bounce/lunge của thân người — không tự trôi/bay riêng
        // dùng shouldFaceLeft (hướng THẬT sự tới địch) chứ không dùng facingLeft (cờ lật ảnh avatar, phụ thuộc facingDefault từng char) — facingLeft từng làm chày lệch ra sau lưng khi facingDefault khác nhau
        const _mx=this.x+offX+(shouldFaceLeft?-1:1)*s*0.5, _my=this.y+offY-_bounce+s*0.8; // sát vào chân, chạm người — không còn cách xa lửng lơ
        const _mBaseTilt=(shouldFaceLeft?-1:1)*0.16; // nghiêng chéo nhẹ sẵn lúc nghỉ (không đứng thẳng đơ) cho giống đang tựa/cầm ở chân
        const _mExtraSwingTilt = _cheemsTilt * (0.524/0.5); // vung chày nghiêng xuống thêm ~30° nữa so với thân người
        const _mTilt = _mBaseTilt + (shouldFaceLeft?-1:1) * (_cheemsTilt + _mExtraSwingTilt); // nghiêng thêm về phía đối thủ khi vung
        ctx.save();
        ctx.translate(_mx,_my);
        ctx.rotate(_mTilt);
        ctx.drawImage(_mImg,0,0,_mImg.naturalWidth,_mImg.naturalHeight,-_mw/2,-_mh,_mw,_mh);
        ctx.restore();
      }
    }

    // ===== ALIEN CAT: súng laze CẦM RA TRƯỚC MẶT, sát người — bám theo thân người y hệt kiểu Cheems (offset cố định, không dò tay theo pixel).
    // ⚠️ GIỮ NGUYÊN GÓC ẢNH GỐC — pose khẩu súng trong ảnh vốn đã chuẩn sẵn, TUYỆT ĐỐI không ctx.rotate() thêm gì cả
    // (các bản trước tự xoay thêm 23° nên nòng bị hất chổng lên đỉnh đầu — đó chính là lỗi cần tránh lặp lại).
    // Vị trí (offX/offY) dò BẰNG PIXEL: quét lưới rồi so mask alpha THẬT của súng với mask avatar + vùng mắt,
    // chốt đúng cấu hình GẦN NHẤT mà vẫn 0 pixel đè lên mặt (kết quả đo được: khe hở = 0 → sát khít, đè mặt = 0).
    // Ưu tiên ảnh char tự upload (pose slot "Đang bắn súng laze"), không có thì dùng ảnh mặc định đã cung cấp.
    // (👽 khẩu súng laze cầm tay của Alien Cat đã BỎ — Mr. Folk bắn laze thẳng từ 2 mắt, xem this._mfEyes)

    // ===== MAXWELL - THE CAT: vật phẩm đang cầm (lúc 'using') + icon vật phẩm xoay/hiện trên đầu (lúc 'spin'/'reveal') =====
    if(this.type==='maxwell') _mgSfxCheck(this);   // 🔫 tắt tiếng minigun khi ngừng bắn (kiểm theo từng frame vẽ — cả lúc trận đóng băng)
    if(this.type==='maxwell' && !this.dead){
      const _mwItemImgMap = {
        diamond_sword: {img:MAXWELL_DIAMOND_SWORD_IMG, slot:attackAvatarImgs[i], scale:1.8, offMult:1.0, rot:0.35},
        wooden_sword:  {img:MAXWELL_WOODEN_SWORD_IMG,  slot:rageAvatarImgs[i],   scale:1.0, offMult:1.0, rot:0.35},
        lava_bucket:   {img:MAXWELL_LAVA_BUCKET_IMG,   slot:skill1AvatarImgs[i], scale:1.0, offMult:1.5, rot:0.35},
        // ảnh cung (500x500 vuông) đã vẽ SẴN chéo góc trong chính file ảnh (khác kiếm/gáo lửa là ảnh dọc, cán ở đáy) — không cầm/xoay kiểu kiếm được,
        // dùng pivot ở TÂM ảnh thay vì đáy, gần như không xoay thêm (rot~0) vì bản thân ảnh đã đúng góc chéo rồi
        bow:           {img:MAXWELL_BOW_IMG, scale:1.4, offMult:0.8, rot:0, centerPivot:true},
        // 🔫 minigun: ảnh NGANG, nòng đã chĩa phải sẵn → pivot tâm, không xoay thêm. yOff hạ tay cầm xuống
        // thấp hơn mấy món kia cho khớp ảnh mẫu (súng ôm ngang bụng chứ không giơ ngang mặt).
        minigun:       {img:MAXWELL_MINIGUN_IMG, scale:0.65, offMult:0.62, rot:0, centerPivot:true, yOff:0.34, artRight:true},
        lightsaber:    {img:MAXWELL_LIGHTSABER_IMG, scale:1.5, offMult:1.0, rot:0.35, saber:true},
        leviathan:     {img:MAXWELL_LEVIATHAN_IMG, scale:1.15, offMult:1.0, rot:0.35},
        deathnote:     {img:MAXWELL_DEATHNOTE_IMG, scale:0.62, offMult:0.85, rot:-0.12, centerPivot:true, noFlip:true, yOff:0.05},
      };
      if(this._mwPhase==='using' && this._mwItem && _mwItemImgMap[this._mwItem] && !(this._mwItem==='leviathan' && this._lvAxe)){   // rìu đang bay thì tay trống
        const _mwEntry=_mwItemImgMap[this._mwItem];
        const _mImgRaw=_mwEntry.slot;
        const _mImg=(_mImgRaw && _mImgRaw.complete && _mImgRaw.naturalWidth) ? _mImgRaw : _mwEntry.img;
        if(_mImg.complete && _mImg.naturalWidth){
          const _mh=s*1.3*(_mwEntry.scale||1), _mw=_mh*(_mImg.naturalWidth/_mImg.naturalHeight);
          // cầm nghiêng cố định, đẩy hẳn ra tay (không đè lên người) — vung xong tự về đúng vị trí nghỉ
          const _mSwingT=(this.attackAvatarTimer||0)>0 ? 1-this.attackAvatarTimer/20 : 0; // 0..1 tiến trình vung
          const _mwSwing=(this.attackAvatarTimer||0)>0 && !_mwEntry.centerPivot ? Math.sin(_mSwingT*Math.PI)*0.6 : 0; // cung không "vung" kiểu chém như kiếm, đứng yên đúng tư thế giương cung
          const _mShakeAmt=(this.attackAvatarTimer||0)>0 ? Math.sin(_mSwingT*Math.PI)*2.2 : 0; // rung nhẹ lúc vung, tắt dần về 2 đầu (kiểu Cheems)
          const _mShakeX=(Math.random()-0.5)*_mShakeAmt, _mShakeY=(Math.random()-0.5)*_mShakeAmt;
          const _mx=this.x+offX+(shouldFaceLeft?-1:1)*s*0.85*(_mwEntry.offMult||1)+_mShakeX, _my=this.y+offY-_bounce+s*(_mwEntry.yOff!==undefined?_mwEntry.yOff:0.1)+_mShakeY;
          ctx.save();
          ctx.translate(_mx,_my);
          // lật GƯƠNG thật (scale -1), thay vì chỉ đảo dấu góc xoay — đảo dấu góc không mirror được hình dạng bất đối xứng
          // (cánh cung, chuôi kiếm lệch...) nên trước đây quay phải bị trông "ngược/gãy" (bug y hệt lỗi nòng ụ súng Mechanic Cat).
          // Riêng ảnh cung: mũi tên trong ảnh gốc vốn đã chĩa sang TRÁI sẵn (khác kiếm/gáo lửa vẽ hướng khác) nên chiều lật phải ĐẢO NGƯỢC lại so với các vật phẩm kia.
          // artRight = ảnh gốc đã chĩa sang PHẢI (minigun) → lật theo quy tắc THƯỜNG. Cây cung thì ngược lại
          // (mũi tên trong ảnh vốn chĩa TRÁI) nên mới cần đảo. Để chung 1 quy tắc là súng bắn phải mà nòng quay sau.
          const _mwNeedFlip = _mwEntry.noFlip ? false : (_mwEntry.artRight ? shouldFaceLeft : (_mwEntry.centerPivot ? !shouldFaceLeft : shouldFaceLeft));   // 📓 sổ có chữ trên bìa → không lật gương
          if(_mwNeedFlip) ctx.scale(-1,1);
          ctx.rotate((_mwEntry.rot!==undefined?_mwEntry.rot:0.35)+_mwSwing);
          if(_mwEntry.centerPivot){
            // ⚠️ TRƯỚC ĐÂY ép vào Ô VUÔNG (s×s) — hợp với cây cung (ảnh gốc vuông 500×500) nhưng BÓP BẸP mọi ảnh
            // không vuông: minigun 420×194 bị nén còn 1/2 chiều ngang, nhìn sai hẳn tỉ lệ so với ảnh gốc.
            // Giữ đúng tỉ lệ ảnh gốc: lấy CHIỀU CAO làm chuẩn rồi suy ra chiều ngang.
            const _ch=s*1.3*(_mwEntry.scale||1);
            const _cw=_ch*(_mImg.naturalWidth/_mImg.naturalHeight);
            ctx.drawImage(_mImg,0,0,_mImg.naturalWidth,_mImg.naturalHeight,-_cw/2,-_ch/2,_cw,_ch);
          } else {
            // pivot ở CHUÔI kiếm (đáy ảnh) — lưỡi kiếm chĩa lên từ tay, giống đang cầm thật chứ không đè giữa người
            if(_mwEntry.saber){   // ⚔️ quầng sáng xanh rung rinh quanh lưỡi + vệt sáng lúc vung
              const _bl=_mh*0.66, _pu=0.8+0.2*Math.sin(Date.now()/40);
              ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.lineCap='round';
              for(const [lw,a] of [[_mw*3.2,0.16],[_mw*1.9,0.28],[_mw*1.1,0.45]]){ ctx.strokeStyle=`rgba(64,170,255,${a*_pu})`; ctx.lineWidth=lw; ctx.beginPath(); ctx.moveTo(0,-_mh+_bl+_mw*0.2); ctx.lineTo(0,-_mh+_mw*0.6); ctx.stroke(); }
              if(_mwSwing>0.05){ ctx.strokeStyle=`rgba(140,210,255,${0.5*_mwSwing})`; ctx.lineWidth=_mw*2.4; ctx.beginPath(); ctx.arc(0,0,_mh*0.78,-Math.PI/2-_mwSwing*1.4,-Math.PI/2); ctx.stroke(); }
              ctx.restore(); }
            ctx.drawImage(_mImg,0,0,_mImg.naturalWidth,_mImg.naturalHeight,-_mw/2,-_mh,_mw,_mh);
          }
          ctx.restore();
        }
      }
      // miếng steak cầm trước mặt lúc đang ăn (1.6s) — không thì biến mất không dấu vết trông vô lý
      if(this._mwPhase==='eating' && MAXWELL_STEAK_IMG.complete && MAXWELL_STEAK_IMG.naturalWidth){
        const _seh=s*1.1, _sew=_seh*(MAXWELL_STEAK_IMG.naturalWidth/MAXWELL_STEAK_IMG.naturalHeight);
        // giống vị trí cầm kiếm: đẩy hẳn ra tay, pivot ở đáy ảnh — không đè lên mặt
        const _sex=this.x+offX+(shouldFaceLeft?-1:1)*s*1.25, _sey=this.y+offY-_bounce+s*0.1;
        ctx.save();
        ctx.translate(_sex,_sey);
        if(shouldFaceLeft) ctx.scale(-1,1); // lật gương thật thay vì chỉ đảo dấu góc xoay — xem giải thích ở khối vật phẩm "using" phía trên
        ctx.rotate(0.35);
        ctx.drawImage(MAXWELL_STEAK_IMG,0,0,MAXWELL_STEAK_IMG.naturalWidth,MAXWELL_STEAK_IMG.naturalHeight,-_sew/2,-_seh,_sew,_seh);
        ctx.restore();
      }
      if(this._introLock<=0 && (this._mwPhase==='spin' || this._mwPhase==='reveal')){
        const _mwIconMap = { excalibur:MAXWELL_EXCALIBUR_IMG, diamond_sword:MAXWELL_DIAMOND_SWORD_IMG, wooden_sword:MAXWELL_WOODEN_SWORD_IMG, lava_bucket:MAXWELL_LAVA_BUCKET_IMG, steak:MAXWELL_STEAK_IMG, tnt:MAXWELL_TNT_IMG, bow:MAXWELL_BOW_IMG, minigun:MAXWELL_MINIGUN_IMG, lightsaber:MAXWELL_LIGHTSABER_IMG, leviathan:MAXWELL_LEVIATHAN_IMG, deathnote:MAXWELL_DEATHNOTE_IMG };
        const _mIconImg=_mwIconMap[this._mwSpinIcon];
        if(_mIconImg && _mIconImg.complete && _mIconImg.naturalWidth){
          const _isz=this._mwPhase==='reveal' ? s*0.85 : s*0.7;
          const _iasp=_mIconImg.naturalWidth/_mIconImg.naturalHeight;
          const _idw=_iasp>=1?_isz:_isz*_iasp, _idh=_iasp>=1?_isz/_iasp:_isz;
          const _iy=_footY(this)+_idh/2-4;
          ctx.save();
          if(this._mwPhase==='reveal'){ ctx.shadowColor='#ffd54f'; ctx.shadowBlur=14; }
          ctx.drawImage(_mIconImg,this.x-_idw/2,_iy-_idh/2,_idw,_idh);
          ctx.restore();
        }
      }
    }

    // ===== 🔧 MECHANIC CAT: hòm đồ đang chờ (thả dù/đứng chờ chạm) — vẽ tại VỊ TRÍ HÒM CỐ ĐỊNH, KHÔNG phải theo this.x/y đang di chuyển =====
    if(this.type==='mechaniccat' && this._mcPendingCrates && this._mcPendingCrates.length && !this.dead){
      for(const _pc of this._mcPendingCrates){
        if(_pc.dropTimer>0){
          // rơi dù: hạ dần từ trên cao xuống đúng vị trí hòm, hơi đung đưa qua lại, tắt dần lúc gần chạm đất
          const _dp=1-_pc.dropTimer/78;
          const _dEase=1-Math.pow(1-_dp,2);
          // 🪂 THẢ TỪ NGOÀI SÀN XUỐNG. Trước đây điểm rơi cố định y=22, mà 2 góc TRÊN nằm ở y=H*0.05≈23
          // → quãng rơi của chúng chỉ 1 pixel, nhìn như hòm đứng yên tự hiện ra chứ không hề thả dù.
          // Khung hình giờ rộng hơn sàn (chế độ cam) nên cho hòm xuất phát hẳn phía trên mép sàn là thả được thật.
          const _dropStartY=-110;
          const _dy=_dropStartY+(_pc.y-_dropStartY)*_dEase;
          const _sway=Math.sin(_dp*Math.PI*3)*18*(1-_dp);
          const _cx=_pc.x+_sway;
          const _cw=36*1.2;
          if(MECH_PARACHUTE_IMG.complete && MECH_PARACHUTE_IMG.naturalWidth){
            // ảnh dù đã có sẵn dây vẽ trong sprite — không vẽ thêm dây rời, chỉ gắn thẳng tán dù sát lên nóc hòm (hơi chồng mép để không có khoảng trống)
            const _pw=64*1.3, _ph=_pw*(MECH_PARACHUTE_IMG.naturalHeight/MECH_PARACHUTE_IMG.naturalWidth);
            const _crateTopY=_dy-_cw/2;
            ctx.drawImage(MECH_PARACHUTE_IMG,_cx-_pw/2,_crateTopY-_ph+6,_pw,_ph);
          }
          _mcDrawCrate(_cx,_dy,_cw,0);
        } else {
          // hòm đã hạ cánh, đang chờ kích hoạt — phát sáng nhẹ nhấp nháy + vòng rada đúng bằng bán kính kích hoạt THẬT
          const _cw=38*1.2;
          const _glow=0.7+0.3*Math.sin(Date.now()/220);
          _mcDrawRadarSweep(_pc.x,_pc.y,MC_RADAR_R);
          _mcDrawCrate(_pc.x,_pc.y,_cw,_glow);
        }
      }
    }
    // ===== 🔧 MECHANIC CAT: từng Ụ SÚNG đã lắp xong trong mảng _mcTurrets — vẽ ĐỘC LẬP tại vị trí riêng của từng ụ, có thể nhiều ụ cùng lúc =====
    if(this.type==='mechaniccat' && this._mcTurrets && this._mcTurrets.length && !this.dead){
      const _mcBaseMap=MC_BASE_IMGS, _mcTopMap=MC_TOP_IMGS;
      for(const _t of this._mcTurrets){
        // 🪞 góc DƯỚI-TRÁI = ẢNH GƯƠNG của góc DƯỚI-PHẢI: lật NGƯỢC PIXEL của chính 2 tấm ảnh (thân + nòng), KHÔNG lật cả khối hình học
        // (lật cả khối quanh trục _t.x — vốn rất sát mép sàn — làm nòng bị hụt/cắt mất phần thò ra ngoài mép, nhìn càng ngắn/xấu hơn;
        // lật riêng NỘI DUNG từng tấm ảnh tại đúng chỗ nó đang được vẽ thì vừa đúng ý "ảnh gương" vừa không đổi vị trí/kích thước/hướng bắn)
        const _mcMirror = !_t.atTop && _t.x < W/2;
        // đã lắp thân: vẽ Base cố định, không xoay
        const _bImg=_mcBaseMap[_t.type];
        const _mcMt=_mcMount(_t.type,_t.x,_t.y,_bImg,_t.atTop);
        if(_bImg && _bImg.complete && _bImg.naturalWidth){
          const _bImgShaded=_mcShaded(_bImg,_mcMt.baseW,MC_BASE_H,'base'+_t.type);
          ctx.save();
          // gắn ở góc TRÊN arena: lật dọc thân ụ súng quanh trục crateY để nép sát cạnh trên (thay vì đội ngược lên khỏi mép sàn như gắn ở góc dưới)
          if(_t.atTop){ ctx.translate(_t.x,_t.y); ctx.scale(1,-1); ctx.translate(-_t.x,-_t.y); }
          if(_mcMirror){
            // lật ngang NỘI DUNG ảnh thân, vẫn giữ nguyên đúng vùng chữ nhật đích cũ (không xê dịch/co giãn)
            ctx.translate(_t.x+_mcMt.baseW/2,0); ctx.scale(-1,1);
            ctx.drawImage(_bImgShaded,0,_t.y-MC_BASE_H*0.72,_mcMt.baseW,MC_BASE_H);
          } else {
            ctx.drawImage(_bImgShaded,_t.x-_mcMt.baseW/2,_t.y-MC_BASE_H*0.72,_mcMt.baseW,MC_BASE_H);
          }
          ctx.restore();
        }
        if(_t.revealDelay<=0){
          // lắp xong 1 phát là ra luôn cả Base lẫn Top — vẽ Top, xoay TỰ DO theo aimAngle của riêng ụ này (không chỉ trái/phải)
          const _tImg=_mcTopMap[_t.type];
          if(_tImg && _tImg.complete && _tImg.naturalWidth){
            const _topH=MC_TOP_H*(MC_TOP_H_MUL[_t.type]||1), _topW=_topH*(_tImg.naturalWidth/_tImg.naturalHeight);
            const _tMt=MC_TOP_MOUNT[_t.type]||{x:1,y:0.5};
            // vừa kích hoạt: cúi nòng xuống rồi tự ngẩng lên đúng góc nhắm (ease-out bậc 2)
            const _puP=_t.powerUpTimer>0 ? _t.powerUpTimer/30 : 0;
            const _droop=(Math.PI*0.4)*_puP*_puP;
            let _drawAng=_t.aimAngle+_droop;
            // kẹp lại góc VẼ THẬT SỰ trong đúng cung 180° quanh hướng chính diện riêng của ụ này
            {
              let _ddDelta=_drawAng-_t.forwardAngle;
              while(_ddDelta>Math.PI) _ddDelta-=Math.PI*2; while(_ddDelta<-Math.PI) _ddDelta+=Math.PI*2;
              _ddDelta=Math.max(-Math.PI/2,Math.min(Math.PI/2,_ddDelta));
              _drawAng=_t.forwardAngle+_ddDelta;
            }
            // khớp xoay của thân (MC_BASE_MOUNT) nhiều khẩu KHÔNG nằm giữa (vd máy bắn/sniper lệch hẳn sang phải ~0.72-0.85) —
            // thân đã lật NỘI DUNG nên lỗ khớp thật trên màn hình cũng dời sang phía đối xứng qua _t.x, nòng PHẢI neo đúng vào đó
            // (không thì nòng vẫn neo vào chỗ cũ, nhìn như đang cắm nhầm đuôi súng vào thân thay vì đúng mấu tròn)
            const _mcMtBarrel = _mcMirror ? {x:2*_t.x-_mcMt.x, y:_mcMt.y, baseW:_mcMt.baseW} : _mcMt;
            ctx.save();
            ctx.translate(_mcMtBarrel.x,_mcMtBarrel.y);
            if(_mcMirror){
              // lật ngang NỘI DUNG ảnh nòng quanh đúng khớp xoay (offset giữ nguyên vì gốc toạ độ bất động qua mọi phép scale) —
              // xoay quanh ảnh đã lật tương đương xoay NGƯỢC DẤU (R(θ)∘Scale = Scale∘R(-θ)), nên phải BỎ bớt đúng +180° gốc
              // (chỉ còn ctx.rotate(_drawAng)) thì hướng chĩa cuối cùng mới giữ đúng như bản gốc, không bị lệch thêm nửa vòng
              ctx.rotate(_drawAng);
              ctx.scale(-1,1);
              ctx.drawImage(_tImg,-_tMt.x*_topW,-_tMt.y*_topH,_topW,_topH);
            } else {
              // ảnh gốc: nòng chĩa sang TRÁI, gắn ở khớp xoay đo được trên đầu súng (_tMt) → pivot = đúng điểm đó, +180° để góc 0 nghĩa là "chĩa phải" đúng quy ước cos/sin toàn hệ thống
              ctx.rotate(_drawAng+Math.PI);
              ctx.drawImage(_tImg,-_tMt.x*_topW,-_tMt.y*_topH,_topW,_topH);
            }
            ctx.restore();
            const _mcMzD=_mcMuzzlePoint(_t.type,_mcMtBarrel,_drawAng,_topW,_topH,_mcMirror);
            const _muzzleX=_mcMzD.x, _muzzleY=_mcMzD.y;
            if(_t.muzzleFlash>0){
              ctx.save();
              ctx.globalCompositeOperation='lighter';
              const _fp=_t.muzzleFlash/8;
              const _fg=ctx.createRadialGradient(_muzzleX,_muzzleY,0,_muzzleX,_muzzleY,14*_fp);
              _fg.addColorStop(0,'rgba(255,241,200,0.9)'); _fg.addColorStop(1,'rgba(255,180,80,0)');
              ctx.fillStyle=_fg; ctx.beginPath(); ctx.arc(_muzzleX,_muzzleY,14*_fp,0,Math.PI*2); ctx.fill();
              ctx.restore();
            }
          }
        }
        // 🌫️ đám bụi che lúc "chế tạo" kiểu hoạt hình — đặc lúc đầu, tan nhanh về cuối, lộ ra ụ súng đã lắp xong bên dưới
        if(_t.poofTimer>0){
          const _pp=_t.poofTimer/90; // 1→0
          const _poofCx=_t.x, _poofCy=_t.y+(_t.atTop?18:-18); // góc trên: bụi toả xuống vào trong sân thay vì lên phía mép trên
          ctx.save();
          ctx.globalAlpha=Math.min(1,_pp*1.8); // giữ đặc gần hết thời lượng rồi tan nhanh cuối cùng
          const _puffN=7;
          for(let _pi=0;_pi<_puffN;_pi++){
            const _pa=(_pi/_puffN)*Math.PI*2+_pi*0.7;
            const _pGrow=(1-_pp)*22; // càng về sau càng toả rộng ra
            const _pr=18+Math.sin(_pi*2.3+Date.now()/90)*3;
            const _px=_poofCx+Math.cos(_pa)*(10+_pGrow);
            const _py=_poofCy+Math.sin(_pa)*(8+_pGrow*0.7)-(1-_pp)*14; // bay nhẹ lên trên như khói
            ctx.beginPath(); ctx.arc(_px,_py,_pr,0,Math.PI*2);
            ctx.fillStyle=_pi%2===0?'rgba(158,142,128,0.9)':'rgba(120,108,98,0.85)';
            ctx.fill();
          }
          // lõi giữa đặc hơn để che chắc phần hòm/ụ súng đang "lắp"
          ctx.beginPath(); ctx.arc(_poofCx,_poofCy,26,0,Math.PI*2);
          ctx.fillStyle='rgba(140,126,112,0.95)'; ctx.fill();
          ctx.restore();
          // vài tia lấp lánh "clang!" kiểu hoạt hình, bay vòng quanh đám bụi
          for(let _si=0;_si<3;_si++){
            const _sa=(_si/3)*Math.PI*2 - Date.now()/60;
            const _sr=30+_si*6;
            const _sx=_poofCx+Math.cos(_sa)*_sr, _sy=_poofCy+Math.sin(_sa)*_sr;
            ctx.save();
            ctx.globalAlpha=Math.min(1,_pp*1.5);
            ctx.translate(_sx,_sy); ctx.rotate(Date.now()/120+_si);
            ctx.fillStyle='#fff59d';
            ctx.beginPath();
            for(let _k=0;_k<4;_k++){ const _a2=(_k/4)*Math.PI*2; ctx.lineTo(Math.cos(_a2)*5,Math.sin(_a2)*5); ctx.lineTo(Math.cos(_a2+Math.PI/4)*1.6,Math.sin(_a2+Math.PI/4)*1.6); }
            ctx.closePath(); ctx.fill();
            ctx.restore();
          }
        }
        // ⚠️ ĐÃ XOÁ 1 ctx.restore() ở đây. Nó ghi chú là "khớp với save() lật gương ở đầu vòng lặp"
        //    nhưng cách lật gương đã đổi sang lật NỘI DUNG từng tấm ảnh, cái save() đó không còn nữa —
        //    restore() thành thừa, MỖI Ụ SÚNG MỖI KHUNG lại bung mất 1 tầng biến đổi của canvas.
        //    Hậu quả: mọi thứ vẽ sau đó (số dame, thanh máu...) bị lệch khỏi camera. Đo được: ngăn xếp
        //    tụt xuống -1358 sau 1358 khung có ụ súng, tương quan tuyệt đối.
      }
    }

    // ===== 🟨 RUBIK CAT: khối rubik 3D lơ lửng trên đầu + vòng sóng màu lan ra + vòng mặt đã xoay + hố đen kết liễu =====
    if(this.type==='rubikcat' && !this.dead){
      const _RB_HEX=['#f5f5f5','#fdd835','#e53935','#1e88e5','#43a047','#8e24aa'];
      // 🧊 khối rubik lơ lửng trên đầu — DỰNG SẴN thành ảnh (8 kiểu xáo màu + 6 kiểu 1 màu có sẵn quầng sáng), mỗi khung chỉ dán ảnh:
      //    không còn vẽ lại 27 ô + shadowBlur từng ô mỗi khung (nguồn lag cũ). Xoay trúng màu → cả khối đổi màu đó + NẢY bật lên.
      { const S=_rbSprites(), _rsz=s*0.55*0.8, _rcx=this.x, _rcy=this.y+s+28+_rsz;
        const rv=(this._rbRevealTimer||0)>0, img=rv ? S.solid[this._rbRevealColor] : S.mix[Math.floor(Date.now()/140)%S.mix.length];
        const pop=rv ? 1+0.28*Math.sin((1-this._rbRevealTimer/26)*Math.PI) : 1, D=_rsz*2*RB_SPR_K*pop;
        ctx.drawImage(img,_rcx-D/2,_rcy-D/2,D,D); }
      // hàng các mặt ĐÃ thu được — 6 khối nhỏ dưới chân (khối dựng sẵn, không shadowBlur)
      if(this._rbCollected){ const S=_rbSprites(), _fsz=8*1.2*1.25, _pitch=8*1.2*1.7, _rowY=this.y+s+16, _rowX0=this.x-(5*_pitch)/2;
        for(let i=0;i<6;i++){ const _fx=_rowX0+i*_pitch;
          if(this._rbCollected[i]) ctx.drawImage(S.bit[i],_fx-_fsz/2,_rowY-_fsz/2,_fsz,_fsz);
          else { ctx.strokeStyle='rgba(255,255,255,0.35)'; ctx.lineWidth=1; ctx.strokeRect(_fx-_fsz*0.4,_rowY-_fsz*0.4,_fsz*0.8,_fsz*0.8); } } }
      // ⭕ vòng sóng màu lan ra: 2 nét tròn mảnh (quầng màu + viền sáng) + 10 khối nhỏ dựng sẵn bay theo vòng — rẻ, không gradient/shadow mỗi khung
      if(this._rbRingActive && !this._rbFinisherPhase){   // chắn 2 lớp: đang chạy hố đen thì tuyệt đối không vẽ vòng sóng
        const _rr=this._rbRingActive.radius, ci=this._rbRingActive.color, a=Math.max(0,1-_rr/560);
        if(a>0){ const S=_rbSprites(); ctx.save(); ctx.globalAlpha=a;
          ctx.strokeStyle=_RB_HEX[ci]; ctx.lineWidth=8; ctx.globalAlpha=a*0.7; ctx.beginPath(); ctx.arc(this.x,this.y,_rr,0,Math.PI*2); ctx.stroke();
          ctx.globalAlpha=a*0.55; ctx.strokeStyle='#ffffff'; ctx.lineWidth=1.2; ctx.beginPath(); ctx.arc(this.x,this.y,_rr,0,Math.PI*2); ctx.stroke();
          const n=10, sp=Date.now()/600, bs=Math.min(16,7+_rr*0.02);
          ctx.globalAlpha=a; for(let k=0;k<n;k++){ const an=k/n*Math.PI*2+sp; ctx.drawImage(S.bit[ci],this.x+Math.cos(an)*_rr-bs/2,this.y+Math.sin(an)*_rr-bs/2,bs,bs); }
          ctx.restore(); } }
      // finisher: hố đen tím tụ lại rồi hút xoáy — hiện NGAY TẠI VỊ TRÍ ĐỊCH (_rbFinisherX/Y), không phải chỗ Rubik Cat đang đứng
      if(this._rbFinisherPhase==='windup' || this._rbFinisherPhase==='pulling'){
        const _bhx=this._rbFinisherX!==undefined?this._rbFinisherX:this.x, _bhy=this._rbFinisherY!==undefined?this._rbFinisherY:this.y;
        const _fp = this._rbFinisherPhase==='windup' ? 1-((this._rbFinisherTimer||0)/90) : 1;
        const _bhR=s*(1.2+_fp*1.6);
        // bóp méo không gian quanh hố đen: vài vòng tròn gợn sóng lồng nhau, xoay ngược chiều nhau, mép dao động theo sin — giả lập lực hấp dẫn bẻ cong không gian
        ctx.save();
        for(let _ring=0;_ring<3;_ring++){
          const _ringBaseR=_bhR*(1.7+_ring*0.55);
          const _rot=(Date.now()/900)*(_ring%2===0?1:-1);
          ctx.globalAlpha=0.32*(1-_ring*0.22);
          ctx.strokeStyle='#ce93d8'; ctx.lineWidth=1.6;
          ctx.beginPath();
          const _segs=36;
          for(let i=0;i<=_segs;i++){
            const _a=(i/_segs)*Math.PI*2;
            const _wobble=Math.sin(_a*6+Date.now()/220+_ring*2)*_bhR*0.1;
            const _rx=_bhx+Math.cos(_a+_rot)*(_ringBaseR+_wobble);
            const _ry=_bhy+Math.sin(_a+_rot)*(_ringBaseR+_wobble);
            if(i===0) ctx.moveTo(_rx,_ry); else ctx.lineTo(_rx,_ry);
          }
          ctx.closePath(); ctx.stroke();
        }
        ctx.restore();
        // lõi hố đen — dùng VFX thật "Null Singularity" từ kho, tự lặp khung liên tục suốt chuỗi (playVFX chỉ chạy hết 1 vòng rồi tự huỷ, không đủ giữ liên tục 3s nên vẽ tay ở đây)
        const _bhImg=getLibVfxImg('Null Singularity');
        if(_bhImg && _bhImg.complete && _bhImg.naturalWidth){
          const _bCols=_bhImg._cols||1, _bRows=_bhImg._rows||1, _bFrames=_bhImg._frames||(_bCols*_bRows);
          const _bfw=_bhImg.naturalWidth/_bCols, _bfh=_bhImg.naturalHeight/_bRows;
          const _bf=Math.floor(Date.now()/45)%_bFrames;
          const _bsx=(_bf%_bCols)*_bfw, _bsy=Math.floor(_bf/_bCols)*_bfh;
          const _bd=_bhR*2.4;
          ctx.save();
          if(_bhImg._additive) ctx.globalCompositeOperation='lighter';
          ctx.globalAlpha=Math.min(1,_fp*1.3);
          ctx.drawImage(_bhImg,_bsx,_bsy,_bfw,_bfh,_bhx-_bd/2,_bhy-_bd/2,_bd,_bd);
          ctx.restore();
        } else {
          // chưa có "Null Singularity" trong kho VFX của bạn — fallback gradient tím để không bị trống, thay đúng ảnh khi upload vào kho
          ctx.save();
          ctx.globalCompositeOperation='lighter';
          const _bhg=ctx.createRadialGradient(_bhx,_bhy,0,_bhx,_bhy,_bhR);
          _bhg.addColorStop(0,'rgba(20,4,30,0.95)'); _bhg.addColorStop(0.6,'rgba(142,36,170,0.55)'); _bhg.addColorStop(1,'rgba(142,36,170,0)');
          ctx.fillStyle=_bhg; ctx.beginPath(); ctx.arc(_bhx,_bhy,_bhR,0,Math.PI*2); ctx.fill();
          ctx.restore();
        }
      }
    }

    // (EVIL LARRY: đã bỏ aura tím + viền glow tím — chỉ giữ vòng lửa từ VFX kho)

    // ===== BAT CAT: dây móc lúc lướt =====
    if(this.type==='batcat' && this._grappleDash>0 && this._grappleAnchor && !this.dead){
      ctx.save();
      ctx.strokeStyle='#111'; ctx.lineWidth=2.5; ctx.lineCap='round';
      ctx.beginPath(); ctx.moveTo(this.x,this.y); ctx.lineTo(this._grappleAnchor.x,this._grappleAnchor.y); ctx.stroke();
      // đầu móc đen
      ctx.save(); ctx.translate(this._grappleAnchor.x,this._grappleAnchor.y);
      ctx.rotate(Math.atan2(this._grappleAnchor.y-this.y,this._grappleAnchor.x-this.x));
      ctx.fillStyle='#0a0a0a';
      ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(-7,-4); ctx.lineTo(-4,0); ctx.lineTo(-7,4); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.restore();
    }

    // ===== DEBUFF VFX dùng chung (con nào dính debuff thì hiện) =====
    if(!this.dead){
      const _dz=this.size*2.4;
      if(((this.poisonTimer||0)>0 || (this._coughPoisonTimer||0)>0 || (this._egPsn||0)>0) && debuffVfxImgs.poison) _drawDebuffFX(debuffVfxImgs.poison, this.x, this.y, _dz);
      if(((this.burn||0)>0 || (this._fdBurnFx||0)>0) && debuffVfxImgs.burn && !_sxBlueBurn(this) && !_fkBen(this)) _drawDebuffFX(debuffVfxImgs.burn, this.x, this.y, _dz);
      // ❄️ SLOW: mọi char đang bị slow (thường / băng / sao băng Maxwell / Mlem...) → bông tuyết li ti bám quanh người
      const _isSlowed = _isSlowedU(this);
      if(_isSlowed) _drawSlowFrost(this);
      if((this.stun||0)>0 && debuffVfxImgs.stun) _drawDebuffFX(debuffVfxImgs.stun, this.x, this.y-this.size*0.8, this.size*1.8);
    }

    // ===== HECKER CAT: bảng code Matrix chạy trên avatar =====
    if(this.type==='hecker' && !this.dead){
      const _hkNow=Date.now();
      const _hkActive=(this._heckerFlash||0)>0;
      const _hkR=s*0.96;
      // lazy-init columns
      if(!this._heckerCols){
        const _cw=6.5, _nc=Math.ceil(_hkR*2/_cw);
        this._heckerCols=[];
        for(let c=0;c<_nc;c++){
          this._heckerCols.push({
            head: Math.random()*_hkR*2,
            speed: 0.5+Math.random()*0.85,
            glyphs: Array.from({length:14},()=>Math.floor(Math.random()*60)),
          });
        }
      }
      ctx.beginPath(); ctx.arc(this.x,this.y,_hkR,0,Math.PI*2); ctx.clip();
      // dark backing
      ctx.globalAlpha=_hkActive?0.45:0.30;
      ctx.fillStyle=_hkActive?'#0a0000':'#001400';
      ctx.fillRect(this.x-_hkR,this.y-_hkR,_hkR*2,_hkR*2);
      // code rain
      const _cw=6.5, _fnt=8.5, _cycle=_hkR*2+18;
      ctx.font=`${_fnt}px monospace`;
      ctx.textAlign='center'; ctx.textBaseline='middle';
      const _spd=_hkActive?2.4:1.0;
      for(let c=0;c<this._heckerCols.length;c++){
        const _col=this._heckerCols[c];
        _col.head=(_col.head+_col.speed*_spd)%_cycle;
        const _cx=this.x-_hkR+c*_cw+_cw/2;
        for(let r=0;r<_col.glyphs.length;r++){
          const _cy=this.y-_hkR+((_col.head - r*_fnt)%_cycle+_cycle)%_cycle;
          // churn glyphs occasionally
          if(Math.random()<0.04) _col.glyphs[r]=Math.floor(Math.random()*60);
          const _code=_col.glyphs[r];
          const _ch=_code<10?String.fromCharCode(48+_code):String.fromCharCode(0x30A0+(_code-10));
          const _a=Math.max(0,1-r*0.13);
          ctx.globalAlpha=_a*(_hkActive?0.95:0.72);
          if(r===0){ ctx.fillStyle=_hkActive?'#ffdddd':'#ccffcc'; }
          else      { ctx.fillStyle=_hkActive?`rgb(255,${60-r*4|0},${60-r*4|0})`:`rgb(40,255,${120-r*6|0})`; }
          ctx.fillText(_ch,_cx,_cy);
        }
      }
      ctx.restore(); ctx.save();
      // subtle ring
      ctx.globalAlpha=_hkActive?0.8:0.4;
      ctx.strokeStyle=_hkActive?'#ff4444':'#33ff66';
      ctx.lineWidth=_hkActive?2.5:1.5;
      ctx.beginPath(); ctx.arc(this.x,this.y,_hkR,0,Math.PI*2); ctx.stroke();
      ctx.restore(); ctx.save();
    }






    // poison overlay — khói độc xanh lá
    // 🔥 ĐANG CHÁY — lửa procedural mềm (đốm glow bốc lên), chỉ vẽ khi không có sprite cháy upload
    // 😎 Chill Guy lúc BẤT TỬ dùng CHUNG bộ lửa này, chỉ đổi sang bảng màu ĐỎ MÁU — không viết lại hiệu ứng mới
    const _cgFire = ((this._cgInvT||0)>0);
    // 🐕 CALM DOG dùng CHUNG luôn bộ lửa đỏ này (không viết hiệu ứng mới) — nhưng CƯỜNG ĐỘ TĂNG DẦN theo tư thế:
    // tư thế 0 chưa cháy, càng về tư thế cuối (há mồm sắp hú) lửa càng dày, đúng nhịp với đồng hồ hẹn giờ.
    const _cdStage = (this.type==='calmdog' && !this.dead)
      ? Math.max(0,Math.min(4,Math.floor((780-(this._cdTimer===undefined?780:this._cdTimer))/156))) : -1;
    // Cháy theo ĐÚNG VÙNG MÀU của đồng hồ kim (5 vùng, cùng công thức chia với chỗ vẽ đồng hồ):
    //   vùng 0-1 (xanh lá) = CHƯA cháy · vùng 2 (vàng) = cháy nhỏ · vùng 3 (cam) = cháy vừa · vùng 4 (đỏ) = cháy FULL
    // Lúc đang hú thì ghim full luôn để ngọn lửa đạt đỉnh trước khi bung ra.
    // 😾 BERSERK CAT dùng chung luôn bộ lửa đỏ này: mức lửa = % máu đã mất (càng ít máu lửa càng dày, càng đậm)
    const _cdFireLv = (this.type==='berserkcat' && !this.dead) ? Math.max(_bkLost(this), _bkgOn(this)?0.45:0)
                    : (this.type==='calmdog' && this._cdHowling) ? 1
                    : _cdStage>=4 ? 1 : _cdStage===3 ? 0.65 : _cdStage===2 ? 0.35 : 0;
    const _cdFire = _cdFireLv>0;
    const _egFire = this.type==='electricguitarcat' && _egOnFire(this);   // 🎸🔥 còn ≤30% máu: đàn bốc cháy (lửa cam y như bị đốt)
    const _sxFire = _sxBlueBurn(this) && !this.dead;   // 💀💙 lửa xanh lam: cháy do trúng tia đầu rồng Sans (anh 24/11: bỏ aura lửa xanh tới hết trận)
    const _hwFire = (this._holyFireT||0)>0;   // 👼🔥 đang đứng trong vùng LỬA TRẮNG của Holy Cat thiên thần
    if(((this.burn>0 || (this._fdBurnFx||0)>0) && !debuffVfxImgs.burn && !_fkBen(this)) || _cgFire || _cdFire || _egFire || _hwFire || _sxFire){
      const _bn=Date.now();
      const _ba=_cgFire ? Math.min(1,(this._cgInvT||0)/20)
              : _cdFire ? _cdFireLv
              : this.burn>0 ? Math.min(1, this.burn/20) // đạt full lửa khi ≥20, chỉ mờ ở những frame cuối
              : 1;                                      // cháy do sàn Fine Dog: luôn full
      const _baseY=this.y+s*0.45;
      const _gasFire = 1;    // ⚠️ đã BỎ vụ lửa to gấp đôi khi có khí độc — cháy trong khí vẫn dùng VFX lửa thường
      const _fs = s;
      ctx.save();
      // ⚠️ lửa cam dùng 'lighter' (cộng sáng) mới rực được. Nhưng ĐỎ MÁU mà cộng sáng trên nền sàn XANH thì
      // ra hồng/tím nhạt (R cộng vào B của sàn) — mất hẳn chất "máu". Nên bản đỏ phải vẽ ĐÈ thường.
      ctx.globalCompositeOperation = (_cgFire||_cdFire) ? 'source-over' : 'lighter';
      // quầng nhiệt nền
      const _bgrd=ctx.createRadialGradient(this.x,_baseY,2,this.x,_baseY,_fs*1.5);
      _bgrd.addColorStop(0, (_cgFire||_cdFire) ? `rgba(150,0,18,${0.5*_ba})` : _sxFire ? `rgba(40,120,255,${0.34*_ba})` : _hwFire ? `rgba(255,255,235,${0.32*_ba})` : `rgba(255,140,30,${0.28*_ba})`);
      _bgrd.addColorStop(1, (_cgFire||_cdFire) ? 'rgba(140,0,15,0)' : _sxFire ? 'rgba(20,80,255,0)' : _hwFire ? 'rgba(210,230,255,0)' : 'rgba(255,60,0,0)');
      ctx.fillStyle=_bgrd; ctx.beginPath(); ctx.arc(this.x,_baseY,_fs*1.5,0,Math.PI*2); ctx.fill();
      // nhiều đốm lửa mềm bốc lên & tắt dần → trông như cháy thật
      // 🐕 Calm Dog: SỐ ngọn lửa cũng tăng theo tư thế (5 → 20), không chỉ độ đậm — tư thế cuối mới cháy dày nhất
      const _N=_cdFire ? Math.max(5,Math.round(20*_cdFireLv)) : Math.round(20*_gasFire);
      for(let i=0;i<_N;i++){
        const _sd=Math.sin(i*43.21);
        const _t=((_bn/620)+(i/_N))%1;           // 0→1 vòng đời (lên cao rồi tắt)
        const _life=1-_t;
        const _spread=_sd*_fs*0.7;                  // rải quanh chân
        const _wob=Math.sin(_bn/130+i*1.3)*_fs*0.18*_t;
        const _x=this.x+_spread*(1-_t*0.5)+_wob;  // hội tụ dần lên trên
        const _y=_baseY - _t*_fs*1.9;             // bốc lên
        const _r=Math.max(2,(0.42-_t*0.28)*_fs*(0.7+0.5*Math.abs(_sd))*((_cgFire||_cdFire)?1.15:1)); // bản đỏ to hơn chút cho ra chất bùng cháy, nhưng không phủ kín mất nhân vật
        // dưới trắng-vàng → giữa cam → trên đỏ
        let _col;
        if(_cgFire||_cdFire){
          // đỏ máu: lõi đỏ tươi rực → giữa đỏ thẫm → ngọn đỏ sẫm gần đen, KHÔNG có vàng/cam nào
          if(_t<0.28) _col=`rgba(255,96,86,${0.7*_life*_ba})`;
          else if(_t<0.6) _col=`rgba(206,12,32,${0.66*_life*_ba})`;
          else _col=`rgba(96,0,10,${0.55*_life*_ba})`;
        } else if(_sxFire){   // 💀💙 lửa XANH LAM: lõi trắng xanh → lam sáng → ngọn lam đậm
          if(_t<0.28) _col=`rgba(225,245,255,${0.8*_life*_ba})`;
          else if(_t<0.6) _col=`rgba(70,160,255,${0.66*_life*_ba})`;
          else _col=`rgba(25,70,230,${0.55*_life*_ba})`;
        } else if(_hwFire){   // 👼 lửa TRẮNG: lõi trắng tinh → kem nhạt → ngọn trắng xanh
          if(_t<0.28) _col=`rgba(255,255,255,${0.8*_life*_ba})`;
          else if(_t<0.6) _col=`rgba(255,250,220,${0.62*_life*_ba})`;
          else _col=`rgba(205,228,255,${0.5*_life*_ba})`;
        } else {
          if(_t<0.28) _col=`rgba(255,248,205,${0.75*_life*_ba})`;
          else if(_t<0.6) _col=`rgba(255,170,45,${0.6*_life*_ba})`;
          else _col=`rgba(255,65,15,${0.5*_life*_ba})`;
        }
        const g=ctx.createRadialGradient(_x,_y,0,_x,_y,_r);
        g.addColorStop(0,_col);
        g.addColorStop(1, (_cgFire||_cdFire) ? 'rgba(150,0,18,0)' : _sxFire ? 'rgba(20,70,255,0)' : _hwFire ? 'rgba(210,230,255,0)' : 'rgba(255,40,0,0)');
        ctx.fillStyle=g;
        ctx.beginPath(); ctx.arc(_x,_y,_r,0,Math.PI*2); ctx.fill();
      }
      // tàn lửa li ti bay lên
      for(let i=0;i<6*_gasFire;i++){
        const _ep=((_bn/560)+i*0.17)%1;
        const _ex=this.x+Math.sin(_bn/170+i*2.3)*_fs*0.6;
        const _ey=_baseY - _ep*_fs*2.5;
        const _er=(1-_ep)*1.8+0.4;
        ctx.globalAlpha=(1-_ep)*_ba*0.9;
        ctx.fillStyle=(_cgFire||_cdFire) ? `rgba(255,${(70-_ep*55)|0},${(80-_ep*60)|0},1)` : _sxFire ? `rgba(${(170-_ep*120)|0},${(220-_ep*90)|0},255,1)` : _hwFire ? 'rgba(255,255,245,1)' : `rgba(255,${(210-_ep*140)|0},60,1)`;
        ctx.beginPath(); ctx.arc(_ex,_ey,_er,0,Math.PI*2); ctx.fill();
      }
      ctx.restore();
    }

    // ricardo: disco aura + disco ball above + buff indicator
    if(this.type==='ricardo'){
      const now=Date.now();
      const hue3=(now/6)%360;

      // (VFX nhảy/disco vẽ ở _rcDrawUnder/_rcDrawOver)

      // buff counter always visible
      ctx.save();
      ctx.font='14px "Press Start 2P",monospace';
      ctx.fillStyle='#ff69b4'; ctx.textAlign='center';
      ctx.shadowColor='#ff69b4'; ctx.shadowBlur=8;
      ctx.strokeStyle='#000'; ctx.lineWidth=3;
      ctx.strokeText('💃'+this.ricardoDameBuff,this.x,_footY(this)+12);
      ctx.fillText('💃'+this.ricardoDameBuff,this.x,_footY(this)+12);
      ctx.shadowBlur=0;
      ctx.restore();
    }

    if(this.type==='sniper'&&this.charging){
      const prog=1-this.chargeTimer/72;
      ctx.beginPath(); ctx.arc(this.x,this.y,s+12,-Math.PI/2,-Math.PI/2+Math.PI*2*prog);
      ctx.strokeStyle='#f9a825'; ctx.lineWidth=3; ctx.shadowColor='#f9a825'; ctx.shadowBlur=8; ctx.stroke(); ctx.shadowBlur=0;
    }

    // THE VOID: dark aura
    if(this.type==='thevoid'){
      const now=Date.now();
      const pulse=0.5+0.5*Math.sin(now/180);
      const grd2=ctx.createRadialGradient(this.x,this.y,s*0.3,this.x,this.y,s+45);
      grd2.addColorStop(0,`rgba(50,0,80,${0.4*pulse+0.15})`);
      grd2.addColorStop(0.6,`rgba(20,0,40,${0.2*pulse})`);
      grd2.addColorStop(1,'rgba(0,0,0,0)');
      ctx.beginPath(); ctx.arc(this.x,this.y,s+45,0,Math.PI*2);
      ctx.fillStyle=grd2; ctx.fill();
      // void charging indicator
      if(this.voidCharging>0){
        const p2=1-this.voidCharging/30;
        ctx.save(); ctx.beginPath(); ctx.arc(this.x,this.y,s+12,-Math.PI/2,-Math.PI/2+Math.PI*2*p2);
        ctx.strokeStyle=`rgba(156,39,176,${0.8+0.2*pulse})`; ctx.lineWidth=3; ctx.shadowColor='#9c27b0'; ctx.shadowBlur=12; ctx.stroke(); ctx.shadowBlur=0; ctx.restore();
      }
    }

    // NYAN CAT: rainbow aura
    if(this.type==='nyancat'){
      const now=Date.now();
      if(this.nyanTracking){
        const pulse=0.6+0.4*Math.sin(now/100);
        ctx.save(); ctx.beginPath(); ctx.arc(this.x,this.y,s+10,0,Math.PI*2);
        ctx.strokeStyle=`hsla(${now/5%360},100%,65%,${0.8*pulse})`; ctx.lineWidth=3; ctx.shadowColor='#e040fb'; ctx.shadowBlur=10; ctx.stroke(); ctx.shadowBlur=0; ctx.restore();
      }
    }

    // (FLYING CAT: đã bỏ quầng sáng động cơ + đèn nhấp nháy đầu cánh)


    // SUS CAT: vote bubbles


    // DEPRESSED CAT: CỤC PIN 5 vạch (thời tiết theo nấc phủ cả sân — xem _dpRainUnder/_dpRainOver)
    // dưới chân nó: mỗi lần kêu than tụt 1 vạch (= stack trầm cảm cao nhất trong số kẻ địch), còn 1 vạch thì nháy đỏ
    if(this.type==='depressedcat' && !this.dead){
      let _mx=0; for(const _o of fighters) if(_o.team!==this.team && !_o.dead) _mx=Math.max(_mx,_o._emotionalStacks||0);
      if(_mx>0) _drawTearMeter(this,_mx);
    }

    // SNOOZE CAT: thought bubble dream visual
    if(this.type==='snoozecat' && this.snoozeActive>0 && !(this._snDream && snDream && snDream.f===this && snDream.t>=0)){   // 💭 vào giấc mơ là bong bóng biến mất (anh 18/11)
      const now=Date.now();
      const fadeIn=Math.min(1,((this._snSleepT||120)-this.snoozeActive)/(this._snDream?6:18));   // giấc mơ: bong bóng hiện ngay (chỉ có 0.5s)
      // dreamy flicker: slow sine pulse on alpha
      const dreamPulse = 0.78 + 0.22*Math.sin(now/260);
      ctx.save(); ctx.globalAlpha=fadeIn*dreamPulse;
      // pastel blue sleeping aura
      const grd4=ctx.createRadialGradient(this.x,this.y,s*0.3,this.x,this.y,s+30);
      grd4.addColorStop(0,'rgba(144,202,249,0.3)'); grd4.addColorStop(1,'rgba(144,202,249,0)');
      ctx.beginPath(); ctx.arc(this.x,this.y,s+30,0,Math.PI*2); ctx.fillStyle=grd4; ctx.fill();

      const dir = (this._facingRight===false ? -1 : 1);
      const headX = this.x;
      const headY = this.y - s; // top of avatar
      const bob = Math.sin(now/600)*3;

      // dreamy glow pulse for dots + cloud
      const glowR = 6 + 5*Math.sin(now/320);
      ctx.shadowColor='rgba(190,160,255,0.85)'; ctx.shadowBlur=glowR;

      // tail dots — đi thẳng lên từ đỉnh đầu, ít lệch ngang
      const dots=[
        {x:headX+dir*4,  y:headY-13+bob*0.2, r:3.5},
        {x:headX+dir*12, y:headY-26+bob*0.5, r:5},
        {x:headX+dir*22, y:headY-40+bob*0.7, r:6.5},
      ];
      dots.forEach(d=>{
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI*2);
        ctx.fillStyle='#fff'; ctx.fill();
        ctx.strokeStyle='#ccc'; ctx.lineWidth=1.6; ctx.stroke();
      });

      // cloud bubble
      const cloudX = headX + dir*36;
      const cloudY = headY - 64 + bob;
      ctx.save();
      ctx.translate(cloudX, cloudY);
      ctx.scale(0.8, 0.8);
      const _cloud=()=>{
        ctx.beginPath();
        ctx.arc(-18,  8, 18, Math.PI, 0);
        ctx.arc( -4,-10, 16, Math.PI, 0);
        ctx.arc( 14,-14, 18, Math.PI*1.1, -0.1);
        ctx.arc( 28,  4, 16, Math.PI*1.4,  0.2);
        ctx.arc( 20, 18, 12, -0.2, Math.PI*0.85);
        ctx.arc(-16, 18, 14, Math.PI*0.2, Math.PI);
        ctx.closePath();
      };
      _cloud(); ctx.fillStyle='#fff'; ctx.fill();
      ctx.strokeStyle='#ccc'; ctx.lineWidth=2.2; ctx.stroke();
      ctx.shadowBlur=0; // tắt glow trước khi clip để ảnh không bị ảnh hưởng
      // clip + draw image inside cloud with dreamy tint overlay
      _cloud(); ctx.clip();
      const _hp=SN_HAPPY.filter(i=>i.naturalWidth), _dImg=this._snDream==='heaven'&&_hp.length ? _hp[Math.floor(tick/5)%_hp.length] : this._snDream==='hell'&&SN_IMG.HELL.naturalWidth ? SN_IMG.HELL : _catDreamImg;   // 💭 mơ đẹp = mèo Happy nhảy · ác mộng = địa ngục
      if(_dImg.complete && _dImg.naturalWidth>0){
        if(_dImg===_catDreamImg) ctx.drawImage(_dImg, -44, -28, 88, 56); else { const _sc=Math.max(88/_dImg.naturalWidth,56/_dImg.naturalHeight); if(this._snDream==='hell') ctx.drawImage(_dImg,-_dImg.naturalWidth*_sc/2,-_dImg.naturalHeight*_sc*0.35,_dImg.naturalWidth*_sc,_dImg.naturalHeight*_sc); else { const _h=56, _w=_h*_dImg.naturalWidth/_dImg.naturalHeight; ctx.fillStyle='#fff8e6'; ctx.fillRect(-44,-28,88,56); ctx.drawImage(_dImg,-_w/2,-28+Math.abs(Math.sin(tick*0.25))*-4,_w,_h); } }
        // dreamy purple tint overlay trên ảnh
        ctx.fillStyle=`rgba(180,140,255,${0.10+0.08*Math.sin(now/260)})`;
        ctx.fillRect(-44,-28,88,56);
      }
      ctx.restore();

      ctx.restore();
    }

    // BELUGA: typing indicator bubble during chat phase
    if((this.type==='beluga' || (fanCtx && this._fanSkillKey==='hamodehw3u')) && this.belugaChatTimer>0 && this._belugaPending){
      const now3=Date.now();
      // nửa đầu (timer 84→42): gõ xong — nửa cuối (42→0): hiển thị full (đã tăng tốc 30%). Hamodeh gõ nhanh hơn khi ít máu → lấy nửa theo thời gian gõ riêng của nó
      const _btH=(this._belugaTypeT||84)/2;
      const isTypingPhase = this.belugaChatTimer > _btH;
      const typingProg = Math.min(1, Math.max(0, 1 - (this.belugaChatTimer - _btH) / _btH));
      const fullText = this._belugaPending.msgText;
      const isToxic = this._belugaPending.msgColor === '#ff1744';
      const fs = isToxic ? 12 : 11;
      ctx.save();
      ctx.font = `bold ${fs}px monospace`;
      // word-wrap tối đa 3 dòng
      const maxLineW = 148;
      const words = fullText.split(' ');
      const lines = [''];
      for(const w of words){
        const last = lines[lines.length-1];
        const test = last ? last+' '+w : w;
        if(ctx.measureText(test).width <= maxLineW || !last){ lines[lines.length-1]=test; }
        else if(lines.length < 3){ lines.push(w); }
        else { lines[lines.length-1]+=' '+w; }
      }
      const typedTotal = Math.floor(typingProg * fullText.length);
      const cursor = isTypingPhase && Math.floor(now3/220)%2===0 ? '|' : '';
      // build shown lines theo typedTotal ký tự
      let charsLeft=typedTotal, shownLines=[];
      for(const ln of lines){
        if(charsLeft<=0){ shownLines.push(''); }
        else if(charsLeft>=ln.length){ shownLines.push(ln); charsLeft-=ln.length+1; }
        else { shownLines.push(ln.slice(0,charsLeft)+(isTypingPhase?cursor:'')); charsLeft=0; }
      }
      if(isTypingPhase && charsLeft>0 && shownLines.length>0) shownLines[shownLines.length-1]+=cursor;
      const pad=10, lineH=fs+5;
      const bw2 = Math.max(64, Math.max(...lines.map(l=>ctx.measureText(l).width))) + pad*2;
      const bh2 = lineH*lines.length + pad*2;
      const bx3=this.x, by3=this.y-s-(this._blLW?40:72)-(lines.length-1)*(this._blLW?4:8);   // nằm TRÊN số máu; câu cuối của Beluga giữ chỗ cũ, thanh máu tạm xuống chân
      // bubble box
      ctx.fillStyle = isToxic ? '#fff0f0' : '#ffffff';
      ctx.strokeStyle = isToxic ? '#ff5252' : '#90caf9';
      ctx.lineWidth=1.5;
      ctx.beginPath(); ctx.roundRect(bx3-bw2/2, by3-bh2/2, bw2, bh2, 9); ctx.fill(); ctx.stroke();
      // tail
      ctx.beginPath(); ctx.moveTo(bx3-6,by3+bh2/2); ctx.lineTo(bx3,by3+bh2/2+9); ctx.lineTo(bx3+6,by3+bh2/2);
      ctx.fillStyle = isToxic ? '#fff0f0' : '#ffffff'; ctx.fill();
      ctx.beginPath(); ctx.moveTo(bx3-6,by3+bh2/2); ctx.lineTo(bx3,by3+bh2/2+9);
      ctx.strokeStyle = isToxic ? '#ff5252' : '#90caf9'; ctx.stroke();
      // text (center-aligned)
      ctx.fillStyle = isToxic ? '#c62828' : '#1a237e';
      ctx.textAlign='center'; ctx.textBaseline='middle';
      const startY = by3 - (lines.length-1)*lineH/2;
      shownLines.forEach((ln,i)=> ctx.fillText(ln, bx3, startY+i*lineH));
      ctx.restore();
    }

    // HUH charge wind-up ring
    if(this.type==='huhcat'&&this.huhCharging){
      const prog=1-this.huhChargeTimer/30;
      // pulsing ring
      const pulse=1+Math.sin(Date.now()/50)*0.15;
      ctx.save();
      ctx.beginPath(); ctx.arc(this.x,this.y,(s+14)*pulse,0,Math.PI*2);
      ctx.strokeStyle=`rgba(255,255,255,${0.3+prog*0.5})`; ctx.lineWidth=2+prog*3;
      ctx.shadowColor='#fff'; ctx.shadowBlur=10*prog; ctx.stroke(); ctx.shadowBlur=0;
      // charge particles orbiting
      for(let i=0;i<4;i++){
        const a=(i/4)*Math.PI*2 + Date.now()/150;
        const ox=Math.cos(a)*(s+20), oy=Math.sin(a)*(s+20);
        ctx.beginPath(); ctx.arc(this.x+ox,this.y+oy,3*prog,0,Math.PI*2);
        ctx.fillStyle='#e91e63'; ctx.fill();
      }
      ctx.restore();
    }

    // YELLING WOMEN charge ring — trắng bình thường, ĐỎ nếu roll trúng 30% (báo sắp ném mèo, không phải bắn icon)
    if(this.type==='yellingwomen' && this._ywCharging){
      const _ywProg=1-this._ywChargeTimer/23;
      const _ywPulse=1+Math.sin(Date.now()/50)*0.15;
      const _ywCol=this._ywRedMode?'#ff1744':'#ffffff';
      ctx.save();
      ctx.beginPath(); ctx.arc(this.x,this.y,(s+14)*_ywPulse,0,Math.PI*2);
      ctx.strokeStyle=this._ywRedMode?`rgba(255,23,68,${0.3+_ywProg*0.5})`:`rgba(255,255,255,${0.3+_ywProg*0.5})`;
      ctx.lineWidth=2+_ywProg*3;
      ctx.shadowColor=_ywCol; ctx.shadowBlur=10*_ywProg; ctx.stroke(); ctx.shadowBlur=0;
      for(let _ywI=0;_ywI<4;_ywI++){
        const a=(_ywI/4)*Math.PI*2 + Date.now()/150;
        const ox=Math.cos(a)*(s+20), oy=Math.sin(a)*(s+20);
        ctx.beginPath(); ctx.arc(this.x+ox,this.y+oy,3*_ywProg,0,Math.PI*2);
        ctx.fillStyle=_ywCol; ctx.fill();
      }
      ctx.restore();
    }

    // (đã BỎ vòng tròn motion-blur lúc OIIA Cat xoay theo yêu cầu)

    // (SCREAM CAT: vòng sóng trắng cũ đã thay bằng VFX Echo Slam — xem _scEchoSlam / _scEchoDrawOver)

    // 🐸 KERMIT (Darkside): vòng sóng âm ĐỎ — giống Scream Cat nhưng CO LẠI hướng về phía Kermit thay vì lan ra (lực hút)
    if(this.type==='kermit' && (this._kmPullWaveT||0)>0){
      const pct=1-this._kmPullWaveT/102;
      const maxR=Math.sqrt(W*W+H*H);
      ctx.save();
      for(let wi=0;wi<2;wi++){
        const offset=wi*0.14;
        const wR=maxR*((1-pct)-offset);
        if(wR<=0) continue;
        const alpha=Math.max(0,0.4*pct-wi*0.07);
        if(alpha<=0) continue;
        ctx.beginPath(); ctx.arc(this.x,this.y,wR,0,Math.PI*2);
        ctx.strokeStyle=`rgba(255,23,68,${alpha})`;
        ctx.lineWidth=3-wi*0.5;
        ctx.shadowColor='rgba(255,23,68,0.4)'; ctx.shadowBlur=6;
        ctx.stroke();
      }
      ctx.restore();
    }

    // DRIVER CAT: traffic light on top
    if(this.type==='drivercat'){
      const cd=this.driverCarCD, maxCD=DRV_CAR_CD;
      // pha đèn: xanh (0-30f sau attack), vàng (31-90f), đỏ (91-180f)
      const isGreen = cd >= maxCD-30; // vừa attack xong → xanh
      const isYellow = !isGreen && cd >= maxCD*0.5;
      let isRed = !isGreen && !isYellow;
      // pole
      ctx.save();
      ctx.translate(0,_footY(this)-4-(this.y-s-60));   // đèn giao thông nằm dưới chân (bỏ cột)
      // housing
      ctx.fillStyle='#222'; ctx.strokeStyle='#444'; ctx.lineWidth=1.5;
      ctx.beginPath(); ctx.roundRect(this.x-10,this.y-s-60,20,32,4); ctx.fill(); ctx.stroke();
      // 3 lights
      const lights=[{y:this.y-s-54,lit:isRed,on:'#f44336',off:'#4a0000'},
                    {y:this.y-s-44,lit:isYellow,on:'#ffeb3b',off:'#3d3000'},
                    {y:this.y-s-34,lit:isGreen,on:'#4caf50',off:'#003000'}];
      lights.forEach(l=>{
        ctx.beginPath(); ctx.arc(this.x,l.y,5,0,Math.PI*2);
        ctx.fillStyle=l.lit?l.on:l.off;
        if(l.lit){ ctx.shadowColor=l.on; ctx.shadowBlur=10; }
        ctx.fill(); ctx.shadowBlur=0;
      });
      ctx.restore();
    }

    // CONFUSE: spinning question marks overhead
    if(this._confuseTimer>0){
      const nowC=Date.now(), cT=this._confuseTimer/180;
      ctx.save(); ctx.font='16px serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
      for(let ci=0;ci<3;ci++){
        const ca=(ci/3)*Math.PI*2+nowC/150;
        const cr=s+14; const alpha=0.6+0.4*Math.sin(nowC/100+ci);
        ctx.globalAlpha=alpha*Math.min(1,cT*3);
        ctx.fillText('❓',this.x+Math.cos(ca)*cr,this.y+Math.sin(ca)*cr-s*0.2);
      }
      ctx.globalAlpha=1; ctx.restore();
    }

    // ⚔️ CATVADER: đang rút kiếm — lưỡi kiếm bung dần ra từ chuôi trong 1s (PLACEHOLDER tự vẽ)
    if(this.type==='catvader' && (this._cvIgniteT||0)>0){
      const _igP = 1 - this._cvIgniteT/60; // 0→1 tiến độ bung lưỡi
      const _bl=s*1.5*Math.min(1,_igP*1.15), _bw=s*0.16, _hl=s*0.38, _hw=s*0.18;
      ctx.save();
      ctx.translate(this.x, this.y - s*0.15);
      ctx.rotate(-Math.PI/2.6); // cầm chéo lên
      ctx.fillStyle='#3a3a3a'; // cán kiếm luôn hiện đủ ngay từ đầu
      ctx.fillRect(-_hl,-_hw/2,_hl,_hw);
      if(_igP>0.02){
        ctx.shadowColor='#ff1744'; ctx.shadowBlur=Math.max(6,s*0.35)*Math.min(1,_igP*2);
        ctx.fillStyle='rgba(255,23,68,0.55)';
        ctx.fillRect(0,-_bw*0.8,_bl,_bw*1.6);
        ctx.shadowBlur=0;
        ctx.fillStyle='#fff5f5';
        ctx.fillRect(0,-_bw*0.35,_bl,_bw*0.7);
      }
      ctx.restore();
    }
    // ⚔️ CATVADER: lightsaber bay lơ lửng — PLACEHOLDER tự vẽ (glow blade đỏ), chờ ảnh thật để thay vào chỗ này
    if(this.type==='catvader' && this._cvDrawn && this._cvSaberX!=null){
      const _cvHeld=(this._cvSaberState==='idle'||this._cvSaberState===undefined) && this._cvSabOx!=null;   // đang cầm: vẽ theo đúng chỗ thân đang vẽ (gồm nhún, nghiêng, nhảy mừng)
      const _sbx=_cvHeld?this.x+offX+this._cvSabOx:this._cvSaberX, _sby=_cvHeld?this.y+offY-_bounce+this._cvSabOy:this._cvSaberY, _sbA=this._cvSaberAngle||0, _L=s*1.6;
      _cvTrail(this,_sbx,_sby,_sbx+Math.cos(_sbA)*_L,_sby+Math.sin(_sbA)*_L,s);
      _cvBlade(_sbx,_sby,_sbA,_L,s*0.13);
    }
    // 🐸 KERMIT: đang biến hình Darkside (1s slow-mo cùng lúc battleFreezeTimer) — aura đỏ toả ra từ người, mạnh dần rồi tắt lúc lưỡi kiếm bung xong
    if(this.type==='kermit' && (this._kmSaberIgniteT||0)>0){
      const _trP=1-this._kmSaberIgniteT/60; // 0→1
      const _trPulse=Math.sin(_trP*Math.PI); // 0→1→0, đỉnh giữa hoạt cảnh
      ctx.save();
      const _trR=s*(1.3+_trPulse*0.9);
      const _trG=ctx.createRadialGradient(this.x,this.y,s*0.3,this.x,this.y,_trR);
      _trG.addColorStop(0,`rgba(255,23,68,${0.05+0.25*_trPulse})`);
      _trG.addColorStop(0.65,`rgba(255,23,68,${0.18*_trPulse})`);
      _trG.addColorStop(1,'rgba(255,23,68,0)');
      ctx.fillStyle=_trG;
      ctx.beginPath(); ctx.arc(this.x,this.y,_trR,0,Math.PI*2); ctx.fill();
      // vài tia lửa nhỏ xoáy quanh người trong lúc biến hình
      for(let _ti=0;_ti<6;_ti++){
        const _ta=(_trP*3+_ti/6)*Math.PI*2;
        const _tr2=s*(0.9+_trPulse*0.7);
        ctx.globalAlpha=0.5*_trPulse;
        ctx.fillStyle='#ff5252';
        ctx.beginPath(); ctx.arc(this.x+Math.cos(_ta)*_tr2, this.y+Math.sin(_ta)*_tr2, 2.2, 0, Math.PI*2); ctx.fill();
      }
      ctx.globalAlpha=1;
      ctx.restore();
    }
    // 🐹⚡ CAPYBARA: LOÉ SÁNG đúng lúc 2 con chập vào nhau — lõi trắng bùng to rồi tắt, kèm 1 vòng sáng bung ra.
    if(this.type==='capybara' && this._cbFused && (this._cbFuseFlash||0)>0){
      const _cbT=this._cbFuseFlash/30;              // 1→0
      ctx.save();
      ctx.globalCompositeOperation='lighter';
      ctx.globalAlpha=_cbT*_cbT*0.95;               // tắt nhanh, nhìn như một cú loé chứ không phải quầng sáng đứng lâu
      ctx.fillStyle='#ffffff';
      ctx.beginPath(); ctx.arc(this.x,this.y,s*(0.7+1.5*_cbT),0,Math.PI*2); ctx.fill();
      ctx.globalAlpha=_cbT*0.5; ctx.fillStyle='#ffd54f';
      ctx.beginPath(); ctx.arc(this.x,this.y,s*(1.1+2.2*_cbT),0,Math.PI*2); ctx.fill();
      ctx.globalCompositeOperation='source-over';
      ctx.globalAlpha=_cbT*0.8; ctx.strokeStyle='#fff8e1'; ctx.lineWidth=Math.max(1,s*0.09*_cbT);
      ctx.beginPath(); ctx.arc(this.x,this.y,s*(1.0+(1-_cbT)*2.6),0,Math.PI*2); ctx.stroke();
      ctx.globalAlpha=1;
      ctx.restore();
    }
    // 🌊 CALM DOG — GỢN SÓNG ĐỎ MÁU lan ra sau cú hú. Nhiều vòng đồng tâm nối đuôi nhau (như mặt nước gợn sóng),
    // mỗi vòng có gradient đỏ máu: lõi sáng → rìa thẫm rồi tan. Cả hiệu ứng chỉ tốn vài lệnh stroke/frame,
    // KHÔNG tạo mảng/đối tượng mới và KHÔNG cấp phát gradient mỗi vòng mỗi frame (gradient dựng đúng 1 lần/frame).
    // ⚡ CALM DOG — CÚ HÚ "VỠ HÌNH". 34 frame, chia 3 lớp, KHÔNG gradient, KHÔNG shadowBlur, không vòng tròn nào:
    //   1) ĐẢO MÀU cả khung (composite 'difference' + ô trắng) — 2 nhịp chớp rất ngắn ở đầu
    //   2) XÔ LỆCH từng lát ngang — blit lại chính canvas lên nó, mỗi lát dịch ngang một quãng ngẫu nhiên
    //   3) chữ WOOF pixel bung to, tách kênh đỏ/lơ như tín hiệu lỗi
    if(this.type==='calmdog' && (this._cdRipT||0)>0){
      this._cdRipT--;
      const _gp=1-this._cdRipT/34;                    // 0→1 tiến độ
      // ── 1) ĐẢO MÀU: nhịp 1 ở frame 0-3, nhịp 2 (ngắn hơn) ở frame 6-8 ──
      const _inv = (_gp<0.10) ? 1 : (_gp>=0.17 && _gp<0.25) ? 0.7 : 0;
      if(_inv>0){
        const _c=_fxCoverRect(1.06);   // lớp này không nằm trong phép xoay nào → phủ vừa khung là đủ, khỏi tô thừa 3.3 lần diện tích
        ctx.save();
        ctx.globalCompositeOperation='difference';
        ctx.globalAlpha=_inv;
        ctx.fillStyle='#ffffff';
        ctx.fillRect(_c[0],_c[1],_c[2],_c[3]);
        ctx.restore();
      }
      // ── 2) XÔ LỆCH LÁT NGANG: làm ở TOẠ ĐỘ MÀN HÌNH (bỏ biến đổi camera) để blit canvas lên chính nó cho đúng pixel ──
      // blit canvas lên chính nó là thao tác ĐẮT (Chrome phải sao chép texture) → chỉ cho chạy ~7 frame đầu,
      // 3 lát mỏng. Giật ngắn mà mạnh vẫn đọc ra "vỡ hình", kéo dài chỉ tổ tốn.
      if(_gp<0.22){
        const _sa=(1-_gp/0.22);                       // yếu dần
        ctx.save();
        ctx.setTransform(_ARENA_SS,0,0,_ARENA_SS,0,0);
        const _vw=(_viewW||W), _vh=(_viewH||H);
        const _slices=3;
        for(let _k=0;_k<_slices;_k++){
          const _sh=_vh*(0.022+Math.random()*0.032);  // lát mỏng, vị trí ngẫu nhiên mỗi frame → giật như tín hiệu lỗi
          const _sy=Math.random()*(_vh-_sh);
          const _dx=(Math.random()*2-1)*_vw*0.09*_sa;
          ctx.drawImage(canvas, 0,_sy*_ARENA_SS,_vw*_ARENA_SS,_sh*_ARENA_SS, _dx,_sy,_vw,_sh);
        }
        ctx.restore();
      }
      // ── 3) chữ WOOF: bung to rồi tan, tách kênh đỏ/lơ ──
      if(_gp>0.04){
        const _tp=Math.min(1,(_gp-0.04)/0.96);
        const _sc=0.55+(1-Math.pow(1-_tp,3))*1.9;     // bung nhanh rồi ghì lại
        const _ta=_tp<0.72 ? 1 : (1-_tp)/0.28;
        const _fs=Math.round(this.size*0.62*_sc);
        const _wy=this.y-this.size*1.15;
        const _off=Math.max(1.5,_fs*0.055)*(1-_tp*0.6);
        ctx.save();
        ctx.textAlign='center'; ctx.textBaseline='middle';
        ctx.font=`bold ${_fs}px "Press Start 2P",monospace`;
        ctx.globalAlpha=_ta;
        ctx.globalCompositeOperation='lighter';       // 2 kênh màu chồng nhau ra đúng chất tách kênh
        ctx.fillStyle='#ff2b2b'; ctx.fillText('WOOF', this.x-_off, _wy);
        ctx.fillStyle='#2bffe6'; ctx.fillText('WOOF', this.x+_off, _wy);
        ctx.globalCompositeOperation='source-over';
        ctx.lineJoin='round'; ctx.lineWidth=Math.max(3,_fs*0.16);
        ctx.strokeStyle='#000'; ctx.strokeText('WOOF', this.x, _wy);
        ctx.fillStyle='#ffffff'; ctx.fillText('WOOF', this.x, _wy);
        ctx.restore();
      }
    }
    // 🐕 CALM DOG: ĐỒNG HỒ KIM trên đầu — cung 5 vùng màu xanh→vàng→đỏ (đúng kiểu đồng hồ đo tốc độ), kim quét dần
    // và chạm HẾT VẠCH ĐỎ đúng khoảnh khắc bắt đầu hú. Chỉ dùng stroke() cung tròn, KHÔNG gradient (rẻ, xem bài học
    // hiệu năng ở Adolf Catler). Vẫn hiện suốt lúc đang hú (kim ghim ở max) rồi mới biến mất sau khi nổ.
    if(this.type==='calmdog' && !this.dead){
      const _cdgP = this._cdHowling ? 1 : Math.max(0,Math.min(1, 1-(this._cdTimer===undefined?780:this._cdTimer)/780));
      // đặt HẲN TRÊN thanh máu (thanh máu ở this.y-s-22, xem _hpBarTop) — cung vẽ nửa trên nên tâm phải nằm dưới
      // đỉnh cung đúng bằng bán kính, tính lùi ra để không đè lên thanh máu
      const _cdgR=s*0.42;
      const _cdgCx=this.x, _cdgCy=_footY(this)+_cdgR;
      const _cdgA0=Math.PI, _cdgSw=Math.PI; // nửa cung trên, quét từ trái sang phải
      const _cdgCols=['#2e9e4f','#8bc34a','#ffd54f','#ff9800','#e53935']; // 5 vùng y như ảnh mẫu
      ctx.save();
      // 5 vùng màu nền
      for(let _zi=0;_zi<5;_zi++){
        ctx.beginPath();
        ctx.arc(_cdgCx,_cdgCy,_cdgR,_cdgA0+_cdgSw*(_zi/5)+0.02,_cdgA0+_cdgSw*((_zi+1)/5)-0.02);
        ctx.strokeStyle=_cdgCols[_zi]; ctx.globalAlpha=0.92; ctx.lineWidth=Math.max(3,s*0.13); ctx.lineCap='butt';
        ctx.stroke();
      }
      // KIM — nét thẳng từ tâm, có viền đen cho nổi trên nền sáng
      const _cdgAng=_cdgA0+_cdgSw*_cdgP;
      const _cdgTipX=_cdgCx+Math.cos(_cdgAng)*_cdgR*0.94, _cdgTipY=_cdgCy+Math.sin(_cdgAng)*_cdgR*0.94;
      ctx.globalAlpha=1;
      ctx.lineCap='round';
      ctx.beginPath(); ctx.moveTo(_cdgCx,_cdgCy); ctx.lineTo(_cdgTipX,_cdgTipY);
      ctx.strokeStyle='rgba(0,0,0,0.85)'; ctx.lineWidth=Math.max(3.2,s*0.075); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(_cdgCx,_cdgCy); ctx.lineTo(_cdgTipX,_cdgTipY);
      ctx.strokeStyle='#ffffff'; ctx.lineWidth=Math.max(1.6,s*0.038); ctx.stroke();
      // trục kim
      ctx.beginPath(); ctx.arc(_cdgCx,_cdgCy,Math.max(2.4,s*0.055),0,Math.PI*2);
      ctx.fillStyle='#1a1a1a'; ctx.fill();
      ctx.strokeStyle='#ffffff'; ctx.lineWidth=1.4; ctx.stroke();
      ctx.restore();
    }
    // 😎 CHILL GUY: "SỔ GHI DAME" — dãy VẠCH ĐẾM (tally) thay cho kiểu icon + con số cũ.
    // 10 vạch = 1000 dame (mốc thức tỉnh), mỗi vạch 100. Không có hộp nền tối nên KHÔNG còn bị nhìn nhầm
    // thành "viền đậm" dính trên thanh máu nữa; đủ 10 vạch thì cả dãy chuyển đỏ và đập nhịp.
    if(this.type==='chillguy' && !this.dead){
      const _cgT=Math.round(this._cgTaken||0);
      const _cgAw=!!this._cgAwake;
      const _cgN=10, _cgFilled=Math.min(_cgN, Math.floor(_cgT/100));
      const _cgPartial=Math.min(1,(_cgT%100)/100);
      const _cgTw=s*1.5, _cgGap=_cgTw*0.035;
      const _cgSw=(_cgTw-_cgGap*(_cgN-1))/_cgN;
      const _cgY0=_gaugeY(this), _cgH=GAUGE_H;
      const _cgX0=this.x-_cgTw/2;
      const _cgPulse=_cgAw?(0.75+0.25*Math.abs(Math.sin(Date.now()/130))):1;
      ctx.save();
      for(let _i=0;_i<_cgN;_i++){
        const _x=_cgX0+_i*(_cgSw+_cgGap);
        // rãnh nền của từng vạch — rất mờ, chỉ để thấy còn bao nhiêu vạch chưa đầy
        ctx.globalAlpha=0.3;
        ctx.fillStyle='#0d1a24';
        ctx.beginPath(); ctx.roundRect(_x,_cgY0,_cgSw,_cgH,1.6); ctx.fill();
        let _fill=0;
        if(_i<_cgFilled) _fill=1;
        else if(_i===_cgFilled) _fill=_cgPartial;
        if(_fill>0){
          ctx.globalAlpha=(_i===_cgFilled&&_fill<1?0.75:1)*_cgPulse;
          ctx.fillStyle=_cgAw?'#ff1744':'#9fe8ff';
          ctx.shadowColor=_cgAw?'#ff1744':'#5cc8ff'; ctx.shadowBlur=_cgAw?7:4;
          ctx.beginPath(); ctx.roundRect(_x,_cgY0+_cgH*(1-_fill),_cgSw,_cgH*_fill,1.6); ctx.fill();
          ctx.shadowBlur=0;
        }
      }
      ctx.restore();
      // vệt tốc độ lúc đang song phi
      if(this._cgFlying){
        const _cgFa=Math.atan2(this._cgFlyVy||0,this._cgFlyVx||1);
        ctx.save();
        ctx.globalAlpha=0.5; ctx.strokeStyle='#ff5252'; ctx.lineCap='round';
        for(let _k=0;_k<4;_k++){
          const _o=(_k-1.5)*s*0.34;
          const _ox=Math.cos(_cgFa+Math.PI/2)*_o, _oy=Math.sin(_cgFa+Math.PI/2)*_o;
          ctx.lineWidth=2.6-_k*0.35;
          ctx.beginPath();
          ctx.moveTo(this.x+_ox-Math.cos(_cgFa)*s*(1.5+Math.random()*0.7), this.y+_oy-Math.sin(_cgFa)*s*(1.5+Math.random()*0.7));
          ctx.lineTo(this.x+_ox-Math.cos(_cgFa)*s*0.45, this.y+_oy-Math.sin(_cgFa)*s*0.45);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
    // 🐸 KERMIT (Darkside): đang rút lightsaber staff — lưỡi kiếm lan ra từ GIỮA ra 2 đầu (khác Catvader lan từ 1 đầu),
    // sound/VFX rút kiếm dùng chung với Catvader (xem doAbility())
    if(this.type==='kermit' && (this._kmSaberIgniteT||0)>0){
      const _igP = 1 - this._kmSaberIgniteT/60;
      const _bl=s*1.035*Math.min(1,_igP*1.15), _bw=s*0.16, _hLen=s*0.4, _hw=s*0.17;
      const _igE=this.enemy, _igFacR=!_igE || (_igE.x>=this.x);
      ctx.save();
      ctx.translate(this.x+(_igFacR?1:-1)*s*1.05, this.y - s*0.1);
      ctx.rotate(_igFacR? -Math.PI/2.6 : Math.PI+Math.PI/2.6);
      ctx.fillStyle='#2a2a2a';
      ctx.fillRect(-_hLen/2,-_hw/2,_hLen,_hw); // thân gậy (hilt) nằm GIỮA, luôn hiện đủ ngay từ đầu
      if(_igP>0.02){
        ctx.shadowColor='#ff1744'; ctx.shadowBlur=Math.max(6,s*0.35)*Math.min(1,_igP*2);
        ctx.fillStyle='rgba(255,23,68,0.55)';
        ctx.fillRect(_hLen/2,-_bw*0.8,_bl,_bw*1.6);
        ctx.fillRect(-_hLen/2-_bl,-_bw*0.8,_bl,_bw*1.6);
        ctx.shadowBlur=0;
        ctx.fillStyle='#fff5f5';
        ctx.fillRect(_hLen/2,-_bw*0.35,_bl,_bw*0.7);
        ctx.fillRect(-_hLen/2-_bl,-_bw*0.35,_bl,_bw*0.7);
      }
      ctx.restore();
    }
    // 🐸 KERMIT (Darkside): lightsaber staff cầm sẵn — XOAY như gậy lúc tấn công thay vì lao/chém như Catvader
    if(this.type==='kermit' && this._kmPhase==='dark' && !(this._kmSaberIgniteT>0)){
      const _bl=s*1.035, _bw=s*0.16, _hLen=s*0.4, _hw=s*0.17;
      const _kmE=this.enemy, _kmFacR=!_kmE || (_kmE.x>=this.x);
      const _spinP = this._kmAtkTimer>0 ? (1-this._kmAtkTimer/24) : 0;
      const _spinAng = this._kmAtkTimer>0 ? _spinP*Math.PI*2.4 : 0;
      // cố định hẳn 1 chỗ trước mặt theo hướng đang quay mặt (không nhắm/đuổi theo địch) — chỉ xoay tại chỗ khi tấn công, lúc thường đứng yên hẳn
      ctx.save();
      ctx.translate(this.x+(_kmFacR?1:-1)*s*1.05, this.y-s*0.25);
      ctx.rotate((_kmFacR? -Math.PI/2.6 : Math.PI+Math.PI/2.6)+_spinAng);
      ctx.fillStyle='#2a2a2a';
      ctx.fillRect(-_hLen/2,-_hw/2,_hLen,_hw);
      ctx.shadowColor='#ff1744'; ctx.shadowBlur=Math.max(6,s*0.35);
      ctx.fillStyle='rgba(255,23,68,0.55)';
      ctx.fillRect(_hLen/2,-_bw*0.8,_bl,_bw*1.6);
      ctx.fillRect(-_hLen/2-_bl,-_bw*0.8,_bl,_bw*1.6);
      ctx.shadowBlur=0;
      ctx.fillStyle='#fff5f5';
      ctx.fillRect(_hLen/2,-_bw*0.35,_bl,_bw*0.7);
      ctx.fillRect(-_hLen/2-_bl,-_bw*0.35,_bl,_bw*0.7);
      ctx.restore();
      // ✨ lúc xoay tấn công: vệt cung sáng quét theo + tia lửa bắn ra từ 2 đầu lưỡi — cho "ngầu" và rõ ràng đây là lightsaber
      if(this._kmAtkTimer>0){
        const _pivotX=this.x+(_kmFacR?1:-1)*s*1.05, _pivotY=this.y-s*0.25;
        const _tipR=_hLen/2+_bl;
        const _worldAng=(_kmFacR? -Math.PI/2.6 : Math.PI+Math.PI/2.6)+_spinAng;
        ctx.save();
        ctx.strokeStyle='rgba(255,23,68,0.5)'; ctx.lineWidth=_bw*1.4;
        ctx.shadowColor='#ff1744'; ctx.shadowBlur=Math.max(8,s*0.4);
        ctx.beginPath(); ctx.arc(_pivotX,_pivotY,_tipR,_worldAng-1.1,_worldAng); ctx.stroke();
        ctx.strokeStyle='rgba(255,255,255,0.4)'; ctx.lineWidth=_bw*0.5; ctx.shadowBlur=Math.max(4,s*0.2);
        ctx.beginPath(); ctx.arc(_pivotX,_pivotY,_tipR,_worldAng-0.7,_worldAng); ctx.stroke();
        ctx.shadowBlur=0;
        ctx.restore();
        if(this.animTick%2===0){
          const _tipX1=_pivotX+Math.cos(_worldAng)*_tipR, _tipY1=_pivotY+Math.sin(_worldAng)*_tipR;
          const _tipX2=_pivotX+Math.cos(_worldAng+Math.PI)*_tipR, _tipY2=_pivotY+Math.sin(_worldAng+Math.PI)*_tipR;
          spawnParticles(_tipX1,_tipY1,'#ff1744',1,false,true);
          spawnParticles(_tipX2,_tipY2,'#ff1744',1,false,true);
        }
      }
    }
    // 👑 KING CHEEMS: khiên bất tử đang kích hoạt — bọc sát quanh người, bám theo (vẽ lại mỗi frame tại vị trí hiện tại)
    if(this.type==='kingcheems' && this._kcShielded){
      const _shImg=getLibVfxImg('Shield Elliptic Magic Lo');
      if(_shImg) _drawDebuffFX(_shImg, this.x, this.y, s*2.3);
    }
    // SLOW: snail icon + blue tint overlay when slowed
    if(this._slowTimer>0){
      const nowS=Date.now(), sT=Math.min(1,this._slowTimer/60);
      ctx.save();
      ctx.globalAlpha=0.25*sT*(0.7+0.3*Math.sin(nowS/200));
      ctx.fillStyle='#80d8ff';
      ctx.beginPath(); ctx.arc(this.x,this.y,s+2,0,Math.PI*2); ctx.fill();
      ctx.globalAlpha=0.8*sT; ctx.font='13px serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.fillText('🐌',this.x,_footY2(this)+6);
      ctx.globalAlpha=1; ctx.restore();
    }

    if(this.type==='dasher'&&this.dashActive){
      const spd=Math.sqrt(this.vx*this.vx+this.vy*this.vy);
      if(spd>2){
        const ang=Math.atan2(this.vy,this.vx);
        ctx.strokeStyle='rgba(249,168,37,0.5)'; ctx.lineWidth=2;
        for(let i=0;i<3;i++){
          const perp=(i-1)*10, px=Math.cos(ang+Math.PI/2)*perp, py=Math.sin(ang+Math.PI/2)*perp;
          const len=12+Math.random()*8;
          ctx.beginPath(); ctx.moveTo(this.x+px-Math.cos(ang)*s,this.y+py-Math.sin(ang)*s);
          ctx.lineTo(this.x+px-Math.cos(ang)*(s+len),this.y+py-Math.sin(ang)*(s+len)); ctx.stroke();
        }
      }
    }

    // 👅 MLEM CAT: lưỡi lè ra tới đúng điểm vừa liếm trúng — lè hết cỡ nửa đầu thời gian rồi rụt lại nửa sau,
    // nối thẳng từ thân tới điểm liếm nên tầm càng lớn (range mul tích luỹ) thì lưỡi tự động vươn ra càng dài.
    if(this.type==='mlemcat' && (this._mlemTongueT||0)>0){
      const _mtProg=this._mlemTongueT/14; // 1 → 0 khi lưỡi rụt lại
      const _mtDx=this._mlemTongueX-this.x, _mtDy=this._mlemTongueY-this.y, _mtLen=Math.hypot(_mtDx,_mtDy)||1;
      const _mtAng=Math.atan2(_mtDy,_mtDx);
      const _mtReach = _mtProg>0.5 ? _mtLen : _mtLen*(_mtProg/0.5);
      ctx.save();
      ctx.translate(this.x,this.y); ctx.rotate(_mtAng);
      ctx.strokeStyle='#ff4081'; ctx.lineWidth=Math.max(3, s*0.14); ctx.lineCap='round';
      const _wob=Math.sin(Date.now()/40)*s*0.08;
      ctx.beginPath(); ctx.moveTo(0,0); ctx.quadraticCurveTo(_mtReach*0.5, _wob, _mtReach, 0); ctx.stroke();
      ctx.beginPath(); ctx.arc(_mtReach,0, Math.max(3,s*0.1), 0, Math.PI*2); ctx.fillStyle='#ff4081'; ctx.fill();
      ctx.restore();
    }

    if(this._gcm) _gcmPod(this);   // 🎤 bục gỗ che trước ngực mèo
    // HP bar — pill shape, smaller
    const _saNoBar=!!((saWin && saWin.f===this) || (hmWin && (hmWin.f===this || hmWin.fr===this)) || (psCine && psCine.f===this)); if(_saNoBar){ ctx.save(); ctx.globalAlpha=0; }   // ⚡😼 cảnh "Pathetic.": ẩn thanh máu khỏi mặt
    const _gcBigBar=this.type==='gigachad' && _gcBig(this);   // 🗿 khổng lồ: thanh máu giữ cỡ lúc vừa hoá to, nằm TRÊN ĐẦU (đầu được nhô khỏi sân)
    const barSize = _gcBigBar ? Math.min(s,(this._gcBaseSize||s)*GIGACHAD_BIG_MUL) : (this._feBomb && this._feBomb.ph==='chg' && this._feBomb.S0) ? this._feBomb.S0 : (this.type==='unchillguy' && this._uc && this._uc.form) ? (this._uc.S0||s) : (this._spawnSize && this.size<this._spawnSize*0.95 && !this._rbShrinkFrac) ? s/this.size*this._spawnSize*0.95 : s;   // 🩸 (anh 27/12 "khó nhìn") bị Gigachad làm teo người: thanh máu + số KHÔNG teo theo
      // 🐺 chaos to gấp đôi nhưng thanh máu giữ cỡ thường, không che mặt · 💣 Giant Friend tụ bom: hitbox phình ×1.7 nhưng thanh máu giữ cỡ cũ
    const _mH=2*barSize*_visK(), _px=!_duoHudOn() && !_sxUt() && HPB_STYLE!=='round', hbH=_px?Math.max(6,_mH*HPB_KH):HPB_H, hbN=_px?Math.max(10,_mH*HPB_KN):HPB_NUM;   // cỡ thanh / số theo chiều cao meme
    const _hpOld=_duoHudOn() || _sxUt(), bw=_px?_mH*HPB_KW:barSize*HP_BAR_W, bx=this.x-bw/2, _hyTop=_gcBigBar ? (this._gcVis ? this._gcVis.y-this._gcVis.h/2-14 : this.y-s-22) : Math.max(4, this.y-s-22);
    const _lcDv=this.type==='loooongcat' ? _lcDivePos(this) : null;   // 🐱 Long Cat đang chui cổng: thanh máu đi theo hình mèo
    const _hy=_lcDv ? _lcDv.y-this._lcGhost.dh*0.5-22 : _gcBigBar ? _hyTop-1 : this._blLW ? _footY(this)+34 : Math.max(this._cyAir&&this._cy&&this._cy.ult?-1e9:(this.type==='unchillguy'&&this._uc&&this._uc.form)?-24:6-(this===koWinner?30*(this._winHop||0):0),Math.min((this.type==='unchillguy'&&this._uc&&this._uc.form)?1e9:_hpBarY(this)-3 /* 🐺 chaos: vùng va chạm to hơn hình → bám đỉnh bờm */, this.y-(this._gcm?_gcmLift(this):0)-(this._wzBub&&typeof _wzBubLift==='function'?_wzBubLift(this):0)-(this._jyAir&&typeof _jyAirLift==='function'?_jyAirLift(this):0)-(this===koWinner?s*0.55*(this._winHop||0):0)-(this._visHalf||0)*0.94-hbH-(CD_OF[this.type]?hbH*0.45+6:0))), by=_hpOld ? _hyTop : _hy-hbN-1, bh=_hpOld ? 7 : hbH+hbN+1; this._hpTopY=by;   // _hy = mép trên thanh · by / bh = cả khối (số + thanh) → thanh nộ, số đếm… của từng meme tự né
    const br=bh/2; // pill border radius

    // Doge: thanh đếm 0-5 đòn ăn được trước lúc biến hình; đang biến hình thì đổi thành đếm ngược 10s
    if(this.type==='doge' && !this._hssHeld){ if(this.dogeBuffed) _gaugePaint(this,(this._dogeBuffTimer||0)/600,'#ff5252','#ffdd00'); else _gaugePaint(this,(this._dogeHitCount||0)/5,'#ff6600','#ffdd00'); }
    // 😾 GRUMPY CAT: thanh nộ DƯỚI thanh máu
    if(this.type==='grumpycat') _gaugePaint(this,(this._rage||0)/100,'#ff9800','#ff1744',this._rageActive?0.3+0.3*Math.sin(tick*0.5):0);
    // 💚 FAN BATTLE: số mạng còn lại hiện thành mấy trái tim nhỏ ngay trên thanh máu
    if(fanCtx && (this._fanLives||1)>1 && !this.dead){
      const _n=this._fanLives;
      ctx.save();
      ctx.font='9px serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
      for(let k=0;k<_n;k++) ctx.fillText('💚', this.x+(k-(_n-1)/2)*11, _footY(this)+4);
      ctx.restore();
    }
    // 😤 MEWING CAT: thanh 4 ô DƯỚI thanh máu, mỗi ô 1 màu — đủ 4 lần mewing thì reset + tăng số tượng đá mỗi lần triệu hồi
    if(this.type==='mewingcat'){
      const _mwN=4, _mwh=GAUGE_H, _mwx=bx, _mwy=_gaugeY(this), _mwGap=3, _mwSegW=(bw-_mwGap*(_mwN-1))/_mwN;
      const _mwVoid=this._mewEnd==='void';   // ♾️ THANH MỚI (kết Infinite Void): ô đen, sáng trắng → xanh lam; cảnh báo = đen + trắng xanh rực
      const _mwColors=_mwVoid?['#e6f6ff','#a8dcff','#62b4ff','#2f7bff']:['#26c6da','#ffb300','#ab47bc','#66bb6a'];
      // ☠️ PHASE 2 (đã đủ bộ 1 lần, chưa bắn Hollow Purple): thanh đổi sang CẢNH BÁO — đủ bộ lần nữa là HOLLOW PURPLE
      const _mwDanger=(this._mewTier||0)===1 && !this._mwPurpleDone, _mwCnt=(this._mewPoses||[]).filter(Boolean).length, _tm=performance.now()/1000;
      const _mwShk=_mwDanger&&_mwCnt>=3 ? 1.2 : 0, _jx=(Math.random()-0.5)*_mwShk, _jy=(Math.random()-0.5)*_mwShk;   // còn 1 vạch nữa → thanh rung
      for(let k=0;k<_mwN;k++){
        const _sx=_mwx+k*(_mwSegW+_mwGap)+_jx;
        const _filled=!!(this._mewPoses && this._mewPoses[k]);   // ô nào = tư thế nấy, sáng theo đúng tư thế đã bốc trúng
        if(!_mwDanger){
          ctx.fillStyle=_filled?_mwColors[k]:(_mwVoid?'#04060c':'#1a1a2a');
          ctx.strokeStyle=_filled?_mwColors[k]:(_mwVoid?'#24406e':'#3a3a4a'); ctx.lineWidth=1;
          ctx.beginPath(); ctx.roundRect(_sx,_mwy+_jy,_mwSegW,_mwh,2); ctx.fill(); ctx.stroke();
        } else {
          const pu=0.6+0.4*Math.sin(_tm*7+k);
          ctx.save();
          if(_filled){ const g=ctx.createLinearGradient(_sx,_mwy,_sx+_mwSegW,_mwy); if(_mwVoid){ g.addColorStop(0,'#0b1a3a'); g.addColorStop(0.5,'#eaf8ff'); g.addColorStop(1,'#3a9dff'); } else { g.addColorStop(0,'#7c3aed'); g.addColorStop(0.5,'#f5d0fe'); g.addColorStop(1,'#a855f7'); }
            ctx.fillStyle=g; ctx.shadowColor=_mwVoid?'#6cc8ff':'#c084fc'; ctx.shadowBlur=8+6*pu; }
          else { ctx.fillStyle=_mwVoid?'#02030a':'#14051f'; ctx.shadowColor=_mwVoid?'#2563eb':'#7c3aed'; ctx.shadowBlur=4*pu; }
          ctx.strokeStyle=_filled?(_mwVoid?'#e0f2fe':'#fae8ff'):(_mwVoid?`rgba(110,190,255,${0.5+0.5*pu})`:`rgba(192,132,252,${0.5+0.5*pu})`); ctx.lineWidth=1.2;
          ctx.beginPath(); ctx.roundRect(_sx,_mwy+_jy,_mwSegW,_mwh,2); ctx.fill(); ctx.stroke();
          ctx.restore();
        }
      }
      if(_mwDanger){
        ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.lineCap='round';   // ⚡ sét tím chạy dọc thanh — càng nhiều vạch sáng càng dày
        for(let k=0;k<1+_mwCnt*2;k++){ if(Math.random()<0.45) continue; let x=_mwx+Math.random()*bw, y=_mwy+_mwh/2; ctx.strokeStyle=_mwVoid?`rgba(170,220,255,${0.5+Math.random()*0.5})`:`rgba(216,180,254,${0.5+Math.random()*0.5})`; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(x,y);
          for(let s2=0;s2<4;s2++){ x+=(Math.random()-0.5)*10; y+=(Math.random()-0.5)*9; ctx.lineTo(x,y); } ctx.stroke(); }
        ctx.restore();
        ctx.save(); ctx.font='7px "Press Start 2P",monospace'; ctx.textAlign='center'; ctx.textBaseline='bottom';   // ⚠ cảnh báo trên đầu thanh
        const a=0.55+0.45*Math.abs(Math.sin(_tm*(_mwCnt>=3?9:4))), txt=(_mwVoid?'⚠ INFINITE VOID ':'⚠ HOLLOW PURPLE ')+_mwCnt+'/4';
        ctx.lineWidth=3; ctx.strokeStyle=_mwVoid?'#000510':'#12001f'; ctx.globalAlpha=a; ctx.strokeText(txt, bx+bw/2, _footY(this)+GAUGE_H+16);
        ctx.fillStyle=_mwVoid?(_mwCnt>=3?'#ffffff':'#bfe6ff'):(_mwCnt>=3?'#ff7ad9':'#d8b4fe'); ctx.shadowColor=_mwVoid?'#3b9bff':'#a855f7'; ctx.shadowBlur=8; ctx.fillText(txt, bx+bw/2, _footY(this)+GAUGE_H+16);
        ctx.restore();
        if(_mwCnt>=3){ ctx.save(); ctx.globalCompositeOperation='lighter'; const r=this.size*1.35, g=ctx.createRadialGradient(this.x,this.y,this.size*0.8,this.x,this.y,r);   // hào quang tím quanh mèo
          const _ac=_mwVoid?'80,160,255':'168,85,247'; g.addColorStop(0,`rgba(${_ac},0)`); g.addColorStop(0.6,`rgba(${_ac},${0.18+0.12*Math.sin(_tm*8)})`); g.addColorStop(1,`rgba(${_ac},0)`);
          ctx.fillStyle=g; ctx.beginPath(); ctx.arc(this.x,this.y,r,0,Math.PI*2); ctx.fill(); ctx.restore(); }
      }
    }
    // 🎰 SMART GUY: máy xèng 3 ô số kiểu sòng bài, nổi trên đầu — 3 ô dừng lần lượt trái→phải trong lúc quay, giữ sáng khi đã chốt
    // (tắt hẳn phần nổi trên đầu lúc số đã bay đi làm projectile — xem khối vẽ _sgProj riêng bên dưới)
    if(this.type==='smartguy' && !this._sgProj && (this._sgDisplayVal||0)>0){
      const _sgV=this._sgDisplayVal;
      const _sgY = _footY(this)+8;
      let _sgColor='#bdbdbd';
      if(_sgV===60) _sgColor='#ff1744';
      else if(_sgV===200) _sgColor='#ffd700';
      else if(_sgV<80) _sgColor='#ff7043';
      else if(_sgV>150) _sgColor='#66bb6a';
      const _sgDigits=[Math.floor(_sgV/100)%10, Math.floor(_sgV/10)%10, _sgV%10];
      const _sgBlank=[_sgV<100, false, false]; // ô trăm để trống nếu IQ chỉ 2 chữ số (60-99)
      // % thời gian đã trôi qua trong lượt quay hiện tại — 3 ô dừng lần lượt ở các mốc khác nhau, KHÔNG dừng cùng lúc (đúng chất máy xèng)
      const _sgElapsed = this._sgIsFinal ? 1 : Math.max(0,Math.min(1, 1-this._sgSpinTimer/(this._sgIntervalCur||96)));
      const _sgLockAt=[0.55,0.78,1.0];
      const _sgBoxW=15, _sgBoxH=19, _sgGap=2.5;
      const _sgLabelW=17; // chỗ dành cho chữ "IQ" đứng trước 3 ô số
      const _sgTotalW=_sgLabelW+_sgBoxW*3+_sgGap*2, _sgX0=this.x-_sgTotalW/2+_sgLabelW+_sgBoxW/2;
      ctx.save();
      ctx.textAlign='center'; ctx.textBaseline='middle';
      // hào quang vàng nhẹ nhấp nháy khi đã chốt hẳn, đang giữ kết quả chờ bắn
      if(this._sgIsFinal && (this._sgResultTimer||0)>0){
        ctx.save();
        ctx.globalAlpha=0.22+0.14*Math.sin(Date.now()/90);
        ctx.fillStyle=_sgColor;
        ctx.beginPath(); ctx.roundRect(this.x-_sgTotalW/2-4,_sgY-_sgBoxH/2-4,_sgTotalW+8,_sgBoxH+8,6); ctx.fill();
        ctx.restore();
      }
      // chữ "IQ" đứng trước 3 ô số
      ctx.font='bold 9px "Press Start 2P",monospace';
      ctx.fillStyle='#ffffff'; ctx.strokeStyle='#000'; ctx.lineWidth=2.5;
      ctx.strokeText('IQ', this.x-_sgTotalW/2+_sgLabelW/2, _sgY);
      ctx.fillText('IQ', this.x-_sgTotalW/2+_sgLabelW/2, _sgY);
      for(let bi=0; bi<3; bi++){
        const _locked=_sgElapsed>=_sgLockAt[bi];
        const _sinceLocked=_sgElapsed-_sgLockAt[bi];
        const _bPop=(_locked && _sinceLocked<0.08) ? 1+(0.08-_sinceLocked)/0.08*0.35 : 1;
        const _isGold=_locked && _sgV===200; // 200 IQ = cả 3 ô vàng kim luôn, kiểu "777" jackpot
        ctx.save();
        ctx.translate(_sgX0+bi*(_sgBoxW+_sgGap), _sgY);
        ctx.scale(_bPop,_bPop);
        if(_isGold){
          const _gg=ctx.createLinearGradient(0,-_sgBoxH/2,0,_sgBoxH/2);
          _gg.addColorStop(0,'#fff59d'); _gg.addColorStop(0.5,'#ffd700'); _gg.addColorStop(1,'#c9960a');
          ctx.fillStyle=_gg;
        } else {
          ctx.fillStyle='#12121c';
        }
        ctx.beginPath(); ctx.roundRect(-_sgBoxW/2,-_sgBoxH/2,_sgBoxW,_sgBoxH,3); ctx.fill();
        ctx.strokeStyle=_locked?_sgColor:'#c9a227'; ctx.lineWidth=1.6;
        ctx.beginPath(); ctx.roundRect(-_sgBoxW/2,-_sgBoxH/2,_sgBoxW,_sgBoxH,3); ctx.stroke();
        ctx.fillStyle=_isGold?'rgba(255,255,255,0.35)':'rgba(255,255,255,0.14)'; // dải sáng kính phía trên, cho ô có chiều sâu
        ctx.beginPath(); ctx.roundRect(-_sgBoxW/2+1.5,-_sgBoxH/2+1.5,_sgBoxW-3,_sgBoxH*0.32,2); ctx.fill();
        const _digitTxt = _locked ? (_sgBlank[bi]?'':String(_sgDigits[bi])) : String(Math.floor(Date.now()/45+bi*7)%10);
        if(_digitTxt){
          ctx.font='bold 11px "Press Start 2P",monospace';
          ctx.fillStyle=_isGold?'#3b1f00':(_locked?_sgColor:'#e0e0e0');
          ctx.shadowColor=_locked?_sgColor:'#888'; ctx.shadowBlur=_locked?6:2;
          ctx.fillText(_digitTxt,0,1);
          ctx.shadowBlur=0;
        }
        ctx.restore();
      }
      ctx.restore();
    }
    // 🎰 SMART GUY: 3 ô số (đã chốt hẳn) đang bay thẳng về phía địch sau khi quay xong (thay cho VFX) — bay tới đâu vẽ tới đó
    if(this.type==='smartguy' && this._sgProj){
      const _p=this._sgProj;
      let _pColor='#4fc3f7';
      if(_p.val===60) _pColor='#ff1744';
      else if(_p.val===200) _pColor='#ffd700';
      else if(_p.val<80) _pColor='#ff7043';
      else if(_p.val>150) _pColor='#66bb6a';
      const _pDigits=[Math.floor(_p.val/100)%10, Math.floor(_p.val/10)%10, _p.val%10];
      const _pBlank=_p.val<100;
      const _pBoxW=14, _pBoxH=17, _pGap=2, _pLabelW=15, _pTotalW=_pLabelW+_pBoxW*3+_pGap*2;
      ctx.save();
      ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.translate(_p.x,_p.y);
      ctx.font='bold 8px "Press Start 2P",monospace';
      ctx.fillStyle='#ffffff'; ctx.strokeStyle='#000'; ctx.lineWidth=2.2;
      ctx.strokeText('IQ', -_pTotalW/2+_pLabelW/2, 0);
      ctx.fillText('IQ', -_pTotalW/2+_pLabelW/2, 0);
      const _pIsGold=_p.val===200; // 200 IQ = cả 3 ô vàng kim luôn, kiểu "777" jackpot
      for(let bi=0; bi<3; bi++){
        if(bi===0 && _pBlank) continue;
        ctx.save();
        ctx.translate(-_pTotalW/2+_pLabelW+_pBoxW/2+bi*(_pBoxW+_pGap), 0);
        if(_pIsGold){
          const _pgg=ctx.createLinearGradient(0,-_pBoxH/2,0,_pBoxH/2);
          _pgg.addColorStop(0,'#fff59d'); _pgg.addColorStop(0.5,'#ffd700'); _pgg.addColorStop(1,'#c9960a');
          ctx.fillStyle=_pgg;
        } else {
          ctx.fillStyle='#12121c';
        }
        ctx.beginPath(); ctx.roundRect(-_pBoxW/2,-_pBoxH/2,_pBoxW,_pBoxH,3); ctx.fill();
        ctx.strokeStyle=_pColor; ctx.lineWidth=1.6; ctx.shadowColor=_pColor; ctx.shadowBlur=10;
        ctx.beginPath(); ctx.roundRect(-_pBoxW/2,-_pBoxH/2,_pBoxW,_pBoxH,3); ctx.stroke();
        ctx.shadowBlur=0;
        ctx.font='bold 10px "Press Start 2P",monospace';
        ctx.fillStyle=_pIsGold?'#3b1f00':_pColor; ctx.shadowColor=_pColor; ctx.shadowBlur=6;
        ctx.fillText(String(_pDigits[bi]),0,1);
        ctx.shadowBlur=0;
        ctx.restore();
      }
      ctx.restore();
    }
    if(this.type==='sans' && this._sx && !this.dead) _sxDodgeTag(this,bx,by,bw,bh);   // 💀 số lần né MISS còn lại
    if(_duoHudOn()){
      // 🏆 2vs2: thanh máu trong sân thu nhỏ 50%, KHÔNG có nền/rãnh nào cả — chỉ 1 khối màu
      // team, mất đều từ 2 đầu co dần về CHÍNH GIỮA theo % máu, hết máu là biến mất hẳn (không để lại vệt/nền đen).
      const _cx=bx+bw/2, _cy=by+bh/2, _hbw=bw*0.71, _hbh=bh*0.64;   // 2vs2 giữ đúng cỡ cũ
      const _pct2=Math.max(0,Math.min(1,this.hp/this.maxHp));
      const _fw2=_hbw*_pct2;
      if(_fw2>0.5){
        ctx.fillStyle=_teamColor(this.team);
        ctx.beginPath(); ctx.roundRect(_cx-_fw2/2, _cy-_hbh/2, _fw2, _hbh, Math.min(_hbh/2,_fw2/2)); ctx.fill();
      }
    } else if(_sxUt()){ _sxHpBar(this,bx,by,bw,bh);   // 💀 thế giới Undertale: thanh máu vàng / đỏ / KR tím
    } else {
    if(this._hpTrail===undefined) this._hpTrail=this.hp;   // vệt sáng tụt từ từ phía sau (kiểu fighting game)
    if(this._hpTrail>this.hp) this._hpTrail-=Math.max(1.5,(this._hpTrail-this.hp)*0.10);
    if(this._hpTrail<this.hp) this._hpTrail=this.hp;
    this._hbLast={x:_lcDv?_lcDv.x:this.x, hy:_hy, bw, h:hbH, n:hbN};   // ♾️ nhớ vị trí thanh máu (Infinite Void vẽ lại thanh máu trên lãnh địa)
    _hpBarPaint(_lcDv?_lcDv.x:this.x,_hy,bw,hbH,{hp:this.hp, max:this.maxHp, trail:this._hpTrail, num:hbN, sh:this._wzShield||0, ncol:(this.hp>this.maxHp || (this._wzShield||0)>0)?'#bbdefb':'#ffffff',   // vượt máu tối đa (khiên, vd Maxwell ăn steak): số xanh nhạt + đoạn xanh nối thêm
      shield:Math.min(1,Math.max(0,this.hp-this.maxHp)/this.maxHp+((this._wzShield||0)>0?this._wzShield/this.maxHp:0)),   // + khiên Wizard lúc hô YSNP
      col:(this.type==='catexe' && _cxNR(this)) ? '#1e5bff' : ffa3Ctx ? _teamColor(this.team) : _hpCol(this.hp/this.maxHp)});
    if(!_gcBigBar) _cdPaint(this,bx,_hy+hbH+hbH*0.45,bw);   // ⏱️ thanh hồi chiêu
      // 🏆 LAST ONE STANDING: mỗi con 1 màu riêng
    }
    // 🏆 2vs2 / LAST ONE STANDING: máu đã có HUD riêng ở đầu khung rồi → bỏ hẳn con số trên thanh máu nổi
    // trong sân cho sạch hình (yêu cầu của user). Các chế độ khác giữ nguyên.
    if(_duoHudOn() || !_hpOld){ ctx.restore(); }   // số máu đã vẽ trong _hpBarPaint
    else {
    // HP text — vượt maxHp (khiên, vd Maxwell ăn steak lúc đầy máu) vẫn ghi rõ số thật, chỉ đổi màu xanh nhạt để phân biệt
    ctx.font=`bold 7px "Press Start 2P",monospace`;
    ctx.fillStyle=this.hp>this.maxHp?'#bbdefb':'#fff'; ctx.textAlign='center'; ctx.textBaseline='middle';
    // viền nét (strokeText) thay cho shadowBlur mềm: chạy mỗi fighter mỗi frame nên rẻ hơn hẳn, lại SẮC hơn đúng chất pixel font
    ctx.lineJoin='round'; ctx.strokeStyle='rgba(0,0,0,0.85)'; ctx.lineWidth=2.5;
    ctx.strokeText(Math.ceil(this.hp), this.x, by+bh/2+0.5);
    ctx.fillText(Math.ceil(this.hp), this.x, by+bh/2+0.5);
    ctx.restore();
    }
    if(_saNoBar) ctx.restore();

    // Hecker: phép tính nhân/chia gõ kiểu terminal, ngay trên thanh máu
    if(this.type==='hecker' && this._heckerCalc && !this.dead){
      const _hc=this._heckerCalc;
      const _shown=_hc.text.slice(0, Math.floor(_hc.typed));
      const _cursor=(_hc.typed<_hc.text.length && Math.floor(Date.now()/250)%2===0)?'_':'';
      const _label=_shown+_cursor;
      ctx.save();
      ctx.font='8px "Press Start 2P",monospace';
      ctx.textAlign='center'; ctx.textBaseline='middle';
      const _tw=ctx.measureText(_label).width;
      const _ty=_footY(this)+6;
      // nền terminal
      ctx.globalAlpha=0.72;
      ctx.fillStyle='#001400';
      ctx.beginPath(); ctx.roundRect(this.x-_tw/2-5, _ty-7, _tw+10, 14, 3); ctx.fill();
      ctx.globalAlpha=1;
      ctx.fillStyle=_hc.fired?'#aaffaa':'#33ff66';
      ctx.shadowColor='#0a3a0a'; ctx.shadowBlur=3;
      ctx.fillText(_label, this.x, _ty);
      ctx.shadowBlur=0;
      ctx.restore();
    }

    // 💬 bong bóng thoại — vẽ cho MỌI nhân vật có this._cgSay (Chill Guy, Fine Dog...), xem _drawSayBubble()
    this._drawSayBubble(s);
    // VFX sao choáng (dùng chung mọi nhân vật gây stun) — vẽ SAU CÙNG (sau thanh máu) để không bao giờ bị đè che mất
    const _fakeStun = !!this._hssHeld||!!this._hssFly||!!this._dlVuc||!!this._swKen||((this._jtStopT||0)>0)||!!this._jtFly||((this._mwlTrance||0)>0)||((this._flatT||0)>0)||((this._popCoughT||0)>0)||((this._mlemFreezeT||0)>0)||(this._fkCough>0)||((this._cnCookT||0)>0)||((this._fkSaluteNow||0)>0)||(this.type==='germancat'&&this.germanSpeechTimer>0)||(this.type==='snoozecat'&&this.snoozeActive>0)||(this.type==='thevoid'&&this.stun<=10)||(this.type==='bananacat'&&(this._cryTimer||0)>0)||this._rrDanceT>0||_arIsChick(this)||_arIsStone(this);   // 🐔 đang là gà: không hiện sao choáng
    if(this.stun>0 && !_fakeStun && STUN_VFX_IMG.complete && STUN_VFX_IMG.naturalWidth){
      const _stCols=STUN_VFX_IMG._cols, _stRows=STUN_VFX_IMG._rows, _stFrames=STUN_VFX_IMG._frames;
      const _stFw=STUN_VFX_IMG.naturalWidth/_stCols, _stFh=STUN_VFX_IMG.naturalHeight/_stRows;
      const _stIdx=Math.floor(Date.now()/40)%_stFrames; // ~40ms/frame, khớp tốc phát GIF gốc, lặp liên tục suốt thời gian choáng
      const _stSx=(_stIdx%_stCols)*_stFw, _stSy=Math.floor(_stIdx/_stCols)*_stFh;
      const _ucBig=this.type==='unchillguy'&&this._uc&&this._uc.form, _stD=s*(_ucBig?1.5:2.3);   // 🐺 chaos: vùng va chạm to hơn hình → sao thu lại, bám đỉnh bờm
      ctx.save();
      ctx.globalAlpha=1; ctx.globalCompositeOperation='source-over'; ctx.shadowBlur=0; ctx.filter='none';
      ctx.drawImage(STUN_VFX_IMG,_stSx,_stSy,_stFw,_stFh, this.x-_stD/2, (this._gt && this._gtHeadY!=null ? this._gtHeadY-_stD*0.2 : this.y-(_ucBig ? (this._visHalf||s)-_stD*0.18 : this.size))-_stD*0.78, _stD,_stD);   // 🗿 Titan: sao quanh đầu
      ctx.restore();
    }

    // ☭ STALIN CAT: vẽ búa — 'held' cầm trước mặt, 'flying'/'returning' nghiêng theo hướng bay (quán tính), 'dropped' nằm dưới đất
    if(this.type==='stalincat' && !this.dead && STALIN_HAMMER_IMG.complete && STALIN_HAMMER_IMG.naturalWidth>0){
      const _hs=this.size*1.265;
      // ảnh gốc: đầu búa (đầu to) nằm ở góc trên-phải, cán (đầu nhỏ) ở góc dưới-trái, trục cán→đầu lệch khoảng -59.5°
      // (đo bằng PCA trên pixel alpha thật của ảnh, KHÔNG áng chừng bằng mắt) — bù góc này (+1.038 rad) để rotate(0) = đầu búa chỉ ngang phải.
      const _hFwd=1.038;
      _slxHamTrail(this,_hs);   // 🔥 vệt thép nung kéo sau búa
      if(this._slHammerState==='flying' || this._slHammerState==='returning'){
        ctx.save();
        ctx.translate(this._slHammerX, this._slHammerY);
        ctx.rotate((this._slHammerRot||0) + _hFwd);
        ctx.drawImage(STALIN_HAMMER_IMG, -_hs/2, -_hs/2, _hs, _hs); _slxHamHot(this,_hs);
        ctx.restore();
      } else if(this._slHammerState==='dropped'){
        ctx.save();
        ctx.globalAlpha=0.95;
        ctx.translate(this._slHammerX, this._slHammerY);
        ctx.rotate(_hFwd); // nằm ngang trên đất
        ctx.drawImage(STALIN_HAMMER_IMG, -_hs/2, -_hs/2, _hs, _hs); _slxHamHot(this,_hs);
        ctx.restore();
      } else {
        // cầm trong tay: đặt ở tầm TAY (dưới đầu, sát thân) chứ không phải ngang mặt, và cầm CHÉO lên — đầu búa
        // chếch lên-phía địch. Mốc vị trí lấy theo kiểu chày Cheems (lệch xuống dưới tâm, sát người).
        const _heldRad=(shouldFaceLeft?-125:-55)*Math.PI/180; // góc HIỂN THỊ mong muốn của trục cán→đầu búa
        ctx.save();
        ctx.translate(this.x + (shouldFaceLeft?-1:1)*this.size*0.55, this.y + this.size*0.3);
        ctx.rotate(_heldRad + _hFwd);
        ctx.drawImage(STALIN_HAMMER_IMG, -_hs*0.42, -_hs*0.42, _hs*0.84, _hs*0.84); _slxHamHot(this,_hs*0.84);
        ctx.restore();
      }
    }
  }
}
