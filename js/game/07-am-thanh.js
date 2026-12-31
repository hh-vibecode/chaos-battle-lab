
// ===================== SOUND ENGINE =====================
const AC = new (window.AudioContext||window.webkitAudioContext)();
function unlockAudio(){ AC.resume(); document.removeEventListener('click',unlockAudio); }
document.addEventListener('click',unlockAudio);


// ===================== AUDIO SAMPLES =====================
const AUDIO_SAMPLES = {};
(function loadSamples(){
  const samples = {
    wg_truck_horn: 'assets/audio/wg_truck_horn.mp3',
    wg_jockey_hit: 'assets/audio/wg_jockey_hit.mp3',
    stv_steve: 'assets/audio/stv_steve.mp3',
    shc_scream_long: 'assets/audio/shc_scream_long.mp3', shc_scream_med: 'assets/audio/shc_scream_med.mp3', shc_scream_short: 'assets/audio/shc_scream_short.mp3',   // 🛡️ Shield Cat: 3 đoạn gào của video gốc (0.17–2.26 / 3.41–4.52 / 5.37–5.92s)
    stv_craft: 'assets/audio/stv_craft.mp3',
    stv_flint: 'assets/audio/stv_flint.mp3',
    stv_armor: 'assets/audio/stv_armor.mp3',
    stv_jockey: 'assets/audio/stv_jockey.mp3',
    stv_pearl: 'assets/audio/stv_pearl.mp3',
    stv_tp: 'assets/audio/stv_tp.mp3',
    stv_oof: 'assets/audio/stv_oof.mp3',
    stv_dig: 'assets/audio/stv_dig.mp3',
    stv_pop: 'assets/audio/stv_pop.mp3',
    stv_lvl: 'assets/audio/stv_lvl.mp3',
    stv_orb: 'assets/audio/stv_orb.mp3',
    stv_eat: 'assets/audio/stv_eat.mp3',
    stv_bow: 'assets/audio/stv_bow.mp3',
    stv_anvil: 'assets/audio/stv_anvil.mp3',
    stv_lava: 'assets/audio/stv_lava.mp3',
    stv_swing: 'assets/audio/stv_swing.mp3',
    stv_break: 'assets/audio/stv_break.mp3',
    stv_crit: 'assets/audio/stv_crit.mp3',
    stv_hit: 'assets/audio/stv_hit.mp3',
    stv_shield: 'assets/audio/stv_shield.mp3',
    stv_equip: 'assets/audio/stv_equip.mp3',   // ⛏️ Steve: tiếng gốc Minecraft + câu phim A Minecraft Movie (I am Steve / This is a crafting table / Flint and steel / Chicken jockey / An ender pearl / Diamond armour full set)
    wg_chicken: 'assets/audio/wg_chicken.mp3',
    wg_tornado: 'assets/audio/wg_tornado.mp3',
    wg_dragon_roar: 'assets/audio/wg_dragon_roar.mp3',
    wg_blade_impact: 'assets/audio/wg_blade_impact.mp3',
    wg_blade_throw: 'assets/audio/wg_blade_throw.mp3',
    wg_axe_whoosh: 'assets/audio/wg_axe_whoosh.mp3',
    wg_cow_moo: 'assets/audio/wg_cow_moo.mp3',
    wg_dragon_impact: 'assets/audio/wg_dragon_impact.mp3',
    wg_chicken_spawn: 'assets/audio/wg_chicken_spawn.mp3',
    uia_remix_hiphop: 'assets/audio/uia_remix_hiphop.mp3',
    fd_crackle: 'assets/audio/fd_crackle.mp3',
    fd_roar: 'assets/audio/fd_roar.mp3',
    uia_tele_dbz: 'assets/audio/uia_tele_dbz.mp3',
    capy_fuse: 'assets/audio/capy_fuse.mp3',
    holy_thunder: 'assets/audio/holy_thunder.mp3',
    ninja_slash: 'assets/audio/ninja_slash.mp3',
    ninja_sub: 'assets/audio/ninja_sub.mp3',
    fight: 'assets/audio/fight.mp3',
    uiacat_spin: 'assets/audio/uiacat_spin.mp3',
    uia_teleport: 'assets/audio/uia_teleport.mp3',
    oiia_remix: 'assets/audio/oiia_remix.mp3',
    cry_banana_cat: 'assets/audio/cry_banana_cat.mp3',
    vine_boom: 'assets/audio/vine_boom.mp3',
    sad_cat_cry: 'assets/audio/sad_cat_cry.mp3',
    germancat_speech: 'assets/audio/germancat_speech.mp3',
    gcm_cheer: 'assets/audio/gcm_cheer.mp3',       // 🎤 đám đông reo hết bài phát biểu (myinstants crowd-cheer-and-applause, 0–1.9s)
    gcm_tank: 'assets/audio/gcm_tank.mp3',         // 📦 xe tăng bìa bắn (myinstants clash-of-panzer-tank-shot-sound, 0–1.5s)
    gcm_reload: 'assets/audio/gcm_reload.mp3',     // 🔫 lính lên đạn (myinstants reload-gun-sound, 0.15–0.95s)
    gcm_crumple: 'assets/audio/gcm_crumple.mp3',   // 📦 bìa nhàu (myinstants paper-crumpling, 1.6–2.7s)
    huh_sample: 'assets/audio/huh_sample.mp3',
    punch1: 'assets/audio/punch1.mp3',
    punch2: 'assets/audio/punch2.mp3',
    popcat: 'assets/audio/popcat.mp3',
    rickroll_song: 'assets/audio/rickroll_song.mp3',
    ricardo_music: 'assets/audio/ricardo_music.mp3',
    bonk: 'assets/audio/bonk.mp3',
    ko: 'assets/audio/ko.mp3',
    nein: 'assets/audio/nein.mp3',
    snooze: 'assets/audio/snooze.mp3',
    scream_attack: 'assets/audio/scream_attack.mp3',
    car_horn: 'assets/audio/car_horn.mp3',
    naruto_intro: 'assets/audio/naruto_intro.mp3',
    beluga_typing: 'assets/audio/beluga_typing.mp3',
    beluga_text: 'assets/audio/beluga_text.mp3',
    ci_ding: 'assets/audio/ci_ding.mp3',       // 🔔 ping Discord (myinstants) — cinarmeydan giật khung bình luận
    gb_gub: 'assets/audio/gb_gub.mp3', gb_evil: 'assets/audio/gb_evil.mp3',   // 🐰 tiếng Gubby Roblox (myinstants "gubby" / "gubby sound tuff") — gubby ra đời / hoá evil gubby
    rv_oof: 'assets/audio/rv_oof.mp3',         // 💀 "oof" Roblox (myinstants "og roblox death sound", 0.55s) — bản sao RoxzagVax bị hạ / Last Breath
    bl_fahhh: 'assets/audio/bl_fahhh.mp3',     // 😱 myinstants "actually good fahhhh sfx" (cắt 2.15s) — Beluga bị ánh bom vĩ thú phủ mặt
    gf_charge: 'assets/audio/gf_charge.mp3',   // 💣 tích tụ bom vĩ thú 5s = TRỌN pha tụ (anh 09/12 "kiếm sound rõ tí, tích tụ kiểu charge"): myinstants "magic charge up" 0.05–4.65s giãn ×1.08 (giữ cao độ) — dải năng lượng cao dần, không giọng người · to dần 0.35→1 · đỉnh đúng lúc phóng · KHÔNG khai SND_LUFS (cố ý: phát nguyên -12.9 LUFS cho rõ, không bị kéo về -14 / giảm khi có nhạc)
    gf_fire: 'assets/audio/gf_fire.mp3',       // 💣 phóng bom (効果音ラボ beamgun2)
    gf_boom: 'assets/audio/gf_boom.mp3',       // 💣 nổ (anh 01/12 tối, chấm lại bằng CLAP tools/x/clap-score.py: cũ hạng 8/30) = myinstants "Nuke Bomb!" 0–4.8s (hạng 1) + "Big Explosion" chồng ở 0.95s (cú cháy trắng của cutscene), mờ cuối 1.4s
    bl_ahh1: 'assets/audio/bl_ahh1.mp3',   // 😱 myinstants "k9kuro tom scream" (tiếng hét Tom & Jerry, cắt 1.0s) — Beluga gặp Giant Friend, câu ngắn
    bl_ahh2: 'assets/audio/bl_ahh2.mp3',   // 😱 myinstants "cat ahhh screaming" (cắt 1 tiếng hét 1.85s) — câu dài
    blackhole: 'assets/audio/blackhole.mp3',
    kermit_pull: 'assets/audio/kermit_pull.mp3',
    maxwell_dance: 'assets/audio/maxwell_dance.mp3',
    mw_iv_braam: 'assets/audio/mw_iv_braam.mp3',   // ♾️ Infinite Void mở lãnh địa: BRAAM điện ảnh (myinstants "BRAAM", cắt 0.08→2.5s) — anh 08/12 bỏ giọng Ryōiki Tenkai
    mx_xc_draw: 'assets/audio/mx_xc_draw.mp3',     // ⚔️ Excalibur rút khỏi đá: "shiing" ngân dài (myinstants "Katana samurai", cắt 0.3→1.54s) — anh 08/12 chê tiếng rút cũ chưa cool
    mx_xc_dark: 'assets/audio/mx_xc_dark.mp3',     // 🌑 màn tối om ập xuống lúc gồng (myinstants "Deep Impact", lọc <45Hz, cắt 0.4→2.2s)
    mx_xc_gather: 'assets/audio/mx_xc_gather.mp3', // ✨ năng lượng cả màn hình dồn về kiếm, dâng tới nhát chém (myinstants "CINEMATIC SUSPENSE RISER", cắt 3.6→6.42s, đỉnh ngay nhát chém)
    king_laser: 'assets/audio/king_laser.mp3',
    yw_attack: 'assets/audio/yw_attack.mp3',
    kermit_wave_scream: 'assets/audio/kermit_wave_scream.mp3',
    nyan_theme: 'assets/audio/nyan_theme.mp3',
    king_knight_summon: 'assets/audio/king_knight_summon.mp3',

    king_knight_hit: 'assets/audio/king_knight_hit.mp3', 
    mf_laser: 'assets/audio/mf_laser.mp3',

    tf_chew: 'assets/audio/tf_chew.mp3',    sus_meeting: 'assets/audio/sus_meeting.mp3',
    fk_anthem: 'assets/audio/fk_anthem.mp3',
    violin_5: 'assets/audio/violin_5.mp3',
    cdg_grow: 'assets/audio/cdg_grow.mp3',
    mlem_freeze: 'assets/audio/mlem_freeze.mp3',
    guitar_bluebird: 'assets/audio/guitar_bluebird.mp3',
    guitar_yousayrun: 'assets/audio/guitar_yousayrun.mp3',   // 🎸 (anh 01/12) You Say Run (My Hero Academia) — metal guitar cover anh gửi (0. meme)
    cn_ready: 'assets/audio/cn_ready.mp3',
    cn_pan_hit: 'assets/audio/cn_pan_hit.mp3',
    cn_cook: 'assets/audio/cn_cook.mp3',
    sax_breath: 'assets/audio/sax_breath.mp3',
    sax_song: 'assets/audio/sax_song.mp3',
    gas_leak: 'assets/audio/gas_leak.wav',
    sus_typing: 'assets/audio/sus_typing.mp3',   cough_meme: 'assets/audio/cough_meme.mp3',
    flower_transcend: 'assets/audio/flower_transcend.mp3',
    loading_sound: 'assets/audio/loading_sound.mp3',
    loading_arrow_fly: 'assets/audio/loading_arrow_fly.mp3',
    spidercat_hit: 'assets/audio/spidercat_hit.mp3',    violin_sad: 'assets/audio/violin_sad.mp3',
    violin_1: 'assets/audio/violin_1.mp3',
    violin_2: 'assets/audio/violin_2.mp3',
    death_break: 'assets/audio/death_break.mp3',
    wall_bump: 'assets/audio/wall_bump.mp3',   // 🧱 (anh 04/12) tiếng va tường kiểu @CatMemeArena
    violin_3: 'assets/audio/violin_3.mp3',
    violin_4: 'assets/audio/violin_4.mp3',
    larry_eye: 'assets/audio/larry_eye.mp3',
    hecker_calc: 'assets/audio/hecker_calc.mp3',
    hecker_hit: 'assets/audio/hecker_hit.mp3',
    yuki_bounce: 'assets/audio/yuki_bounce.mp3',
    yuki_hit: 'assets/audio/yuki_hit.mp3',
    cry_meow: 'assets/audio/cry_meow.mp3',
    fan_roulette: 'assets/audio/fan_roulette.mp3',
    xm_santa: 'assets/audio/xm_santa.mp3',   // 🎅 "ho ho ho" + chuông khi xe Noel bay qua (Commenter Battle, myinstants)
    xm_bells: 'assets/audio/xm_bells.mp3',   // 🔔 hồi chuông xe tuần lộc leng keng thỉnh thoảng (myinstants "sleigh bells 1")
    fan_slot: 'assets/audio/fan_slot.mp3',
    larry_hit: 'assets/audio/larry_hit.mp3',
    larry_horn: 'assets/audio/larry_horn.mp3',
    scareddog_ghost: 'assets/audio/scareddog_ghost.mp3',
    soul_steal: 'assets/audio/soul_steal.mp3',   // 👻 Giám Ngục (ma đen Scared Dog) hút hồn — user gửi
    larry_whisper2: 'assets/audio/larry_whisper2.mp3',
    larry_whisper: 'assets/audio/larry_whisper.mp3',
    mosquito_violin: 'assets/audio/mosquito_violin.mp3',
    infdoge_bonk: 'assets/audio/infdoge_bonk.mp3',
    calmdog_howl: 'assets/audio/calmdog_howl.mp3',

    smartguy_roll: 'assets/audio/smartguy_roll.mp3',
    mewing_statue_break: 'assets/audio/mewing_statue_break.mp3',
    dn_theme: 'assets/audio/dn_theme.mp3',             // 📓 nhạc Death Note — phát suốt lúc Maxwell cầm sổ (death-note-writing-theme-c.mp3)
    mw_gojo: 'assets/audio/mw_gojo.mp3',               // 🟣 Hollow Purple: dung hợp + bắn (gojo.mp3)
    mw_gojo_travel: 'assets/audio/mw_gojo_travel.mp3', // 🟣 Hollow Purple: cầu tím càn quét (gojo 2.mp3 nối x4 crossfade, phát loop)
    mw_ryoiki_tenkai: 'assets/audio/mw_ryoiki_tenkai.mp3', // 🗣️ giọng Gojo đọc "領域展開" (Ryōiki Tenkai, chậm trầm) — VOICEVOX:玄野武宏 (ノーマル, tốc 0.72, cao -0.1) · BẮT BUỘC ghi "VOICEVOX:玄野武宏" ở mô tả video
    mw_muryokusho: 'assets/audio/mw_muryokusho.mp3',       // 🗣️ giọng Gojo đọc "無量空処" (Muryōkūsho) — VOICEVOX:玄野武宏 (ノーマル, tốc 0.86, cao -0.1) · ghi nguồn như trên
    mw_murasaki: 'assets/audio/mw_murasaki.mp3',           // 🗣️ giọng Gojo đọc "虚式「茈」" = きょしき、むらさき (Hollow Purple) — VOICEVOX:玄野武宏 (ノーマル, tốc 0.86, cao -0.1) · ghi nguồn như trên
    ar_mini_die: 'assets/audio/ar_mini_die.mp3',       // 🧞✨ thần đèn nhỏ bị tiêu diệt (export_ofoct_uz3AV4x)
    ar_clone: 'assets/audio/ar_clone.mp3',             // 🧞🧞 2 thần đèn nhỏ xuất hiện (naruto_shadow_clones)
    ar_stone_on: 'assets/audio/ar_stone_on.mp3',       // 🗿 thần đèn hoá đá (kalsstockmedia horror jump scare 4)
    ar_stone_break: 'assets/audio/ar_stone_break.mp3', // 🗿 tượng xi măng vỡ (e-break-rock)
    mewing_song: 'assets/audio/mewing_song.mp3',
    marmot_scream: 'assets/audio/marmot_scream.mp3',
    marmot_ssj: 'assets/audio/marmot_ssj.mp3',
    marmot_scream_ssj: 'assets/audio/marmot_scream_ssj.mp3',   // 😱 lần hét cuối trước khi biến Super Saiyan: 4 nhịp to dần (nhịp cuối ngắn nhất), lấy hơi ngắn giữa các nhịp, dài đúng 3s = MM_SSJ_T (cắt từ marmot_scream)
    pewpew: 'assets/audio/pewpew.mp3',
    commander_anthem: 'assets/audio/commander_anthem.mp3',
    bat_grapple: 'assets/audio/bat_grapple.mp3',
    flyingcat_theme: 'assets/audio/flyingcat_theme.mp3',
    flyingcat_laser: 'assets/audio/flyingcat_laser.mp3',
    burn_loop: 'assets/audio/burn_loop.mp3',
    hit_light: 'assets/audio/hit_light.mp3',
    hit_mid: 'assets/audio/hit_mid.mp3',
    hit_heavy: 'assets/audio/hit_heavy.mp3',
    piano_rush: 'assets/audio/piano_rush.mp3',
    piano_halloween: 'assets/audio/piano_halloween.mp3',   // 🎹 nhạc phim kinh dị, bản piano (30/12)
    piano_megalovania: 'assets/audio/piano_megalovania.mp3',   // Undertale MEGALOVANIA, metal cover RichaadEB & ThunderScott (file anh cắt sẵn giây 4–60)
    titan_roar: 'assets/audio/titan_roar.mp3',
    piano_stilldre: 'assets/audio/piano_stilldre.mp3',
    piano_thousandmiles: 'assets/audio/piano_thousandmiles.mp3',
     piano_takeonme: 'assets/audio/piano_takeonme.mp3',

      piano_giorno: 'assets/audio/piano_giorno.mp3',     spell_1: 'assets/audio/spell_1.mp3',
     spell_2: 'assets/audio/spell_2.mp3',
     gunshot: 'assets/audio/gunshot.mp3',
     who_would_win: 'assets/audio/who_would_win.mp3',
     resensuken_sound: 'assets/audio/resensuken_sound.mp3',
      ultimate_charge_2: 'assets/audio/ultimate_charge_2.mp3',
      lightsaber_whoosh_01: 'assets/audio/lightsaber_whoosh_01.mp3',
      lightsaber_clash_06: 'assets/audio/lightsaber_clash_06.mp3',
      lightsaber_on: 'assets/audio/lightsaber_on.mp3',
      catvader_breathe: 'assets/audio/catvader_breathe.mp3',
      chidorii: 'assets/audio/chidorii.mp3',
      commander_solider_1: 'assets/audio/commander_solider_1.mp3',
      commander_solider_2: 'assets/audio/commander_solider_2.mp3',
      commander_solider_3: 'assets/audio/commander_solider_3.mp3',
      // 🎖️ Commander Cat hồi tưởng (myinstants, 23/11): giọng "why are we still here… just to suffer", ù tai, tim đập, còi báo động, máy bay, minigun, đạn pháo rít + nổ, bom nổ, lựu đạn nổ
      cx_error: 'assets/audio/cx_error.mp3', cx_crit: 'assets/audio/cx_crit.mp3', cx_shutdown: 'assets/audio/cx_shutdown.mp3',   // 💻 Cat.exe — myinstants: Windows XP Error · XP Critical Error · XP Shutdown (trọn file)
      cm_why: 'assets/audio/cm_why.mp3', cm_ring: 'assets/audio/cm_ring.mp3', cm_heart: 'assets/audio/cm_heart.mp3', cm_siren: 'assets/audio/cm_siren.mp3',
      cm_jet: 'assets/audio/cm_jet.mp3', cm_minigun: 'assets/audio/cm_minigun.mp3', cm_mortar: 'assets/audio/cm_mortar.mp3', cm_boom: 'assets/audio/cm_boom.mp3', cm_grenade: 'assets/audio/cm_grenade.mp3',
      bibilabu_sound: 'assets/audio/bibilabu_sound.mp3',
      wz_ysnp: 'assets/audio/wz_ysnp.mp3',
      wz_explosion: 'assets/audio/wz_explosion.mp3',
      wz_icast: 'assets/audio/wz_icast.mp3',
      wz_heal: 'assets/audio/wz_heal.mp3',
      wz_sizzle: 'assets/audio/wz_sizzle.mp3',
      wz_rock: 'assets/audio/wz_rock.mp3',
      wz_collapse: 'assets/audio/wz_collapse.mp3',
      wz_quake: 'assets/audio/wz_quake.mp3',
      wz_mud: 'assets/audio/wz_mud.mp3',
      wz_wave: 'assets/audio/wz_wave.mp3',
      wz_charge: 'assets/audio/wz_charge.mp3',
      wz_ice: 'assets/audio/wz_ice.mp3',   // 🧊 (11/12) mũi băng vỡ: cắt se_glass 0.33s, nâng giọng ×1.35
   // 🧙 Wizard Cat (myinstants, cắt 09/12 — xem docs/notes/wizardcat.md)
      kf_clip: 'assets/audio/kf_clip.mp3',   // 🥋 tiếng gốc clip TikTok @igreenscreenthings (mèo kung fu hô Bruce Lee, 7.78s) — phát khớp khung KF_V
      bb_kon: 'assets/audio/bb_kon.mp3',     // 🦊 myinstants "aki kon" — giọng Aki hô KON! (cắt 0.28→1.05s) — Bibilabu gọi Quỷ Cáo Doge
      bb_keng: 'assets/audio/bb_keng.mp3',   // 🛡️ myinstants "Sword Clash" — keng kim loại, ngắt ở 0.45s — Bibilabu giơ khiên chặn
      countdown_321: 'assets/audio/countdown_321.wav',
      rt_podium_win: 'assets/audio/rt_podium_win.mp3',
      choose_your_champion: 'assets/audio/choose_your_champion.wav',
      are_you_ready: 'assets/audio/are_you_ready.wav',
      apple_bop: 'assets/audio/apple_bop.mp3',
      cheems_bongo: 'assets/audio/cheems_bongo.mp3',
      eating_minecraft: 'assets/audio/eating_minecraft.mp3',
      creeper_explosion: 'assets/audio/creeper_explosion.mp3',
      pakistan_disappointed: 'assets/audio/pakistan_disappointed.mp3',
      bow_shoot: 'assets/audio/bow_shoot.mp3',
      mc_sfx_railgun: 'assets/audio/mc_sfx_railgun.mp3',
      mc_sfx_machinegun: 'assets/audio/mc_sfx_machinegun.mp3',
      mc_sfx_missile: 'assets/audio/mc_sfx_missile.mp3',
      mc_sfx_laser: 'assets/audio/mc_sfx_laser.mp3',
      mc_sfx_craft: 'assets/audio/mc_sfx_craft.mp3',
      gk_meow: 'assets/audio/gk_meow.mp3',   // 😼 Gigachad Cat — myinstants "DEEP MEOW!!!!!!!" (1.3s): sóng âm dạng mèo
      gk_meow_big: 'assets/audio/gk_meow_big.mp3',   // 😼 myinstants "Deep meow 2" (1.7s): meow to trước mỗi chiêu dạng Gigachad
      gk_meow_long: 'assets/audio/gk_meow_long.mp3',
      owl_newsoul: 'assets/audio/owl_newsoul.mp3',   // 🦉 myinstants "meowl" (bài New Soul tăng tốc, đoạn 0.7–4.9s) — Meowl hát
      owl_hoot: 'assets/audio/owl_hoot.mp3',         // 🦉 myinstants "owl hooting" — kết bài
      owl_flap: 'assets/audio/owl_flap.mp3',         // 🦉 myinstants "Wing flap" — cất cánh
      gf_bigshot: 'assets/audio/gf_bigshot.mp3',   // 🩸 (anh 01/12 tối: bỏ One-Winged Angel "không thích theme FF" → nhạc Deltarune nhận diện cao, bản GUITAR ĐIỆN cover, đoạn cao trào) BIG SHOT (Spamton NEO) — Metal Cover by RichaadEB (YouTube uAT3KUykOtA, 3.9tr view), 275.4–288.3s = cao trào cuối bài + hợp âm kết, chấm CLAP 'epic metal boss battle' 44 (OWA 14) — Giant Friend form 3 / sân Huyết Nguyệt
      gk_theme: 'assets/audio/gk_theme.mp3',   // 😼 myinstants "gigachad theme music" (Can You Feel My Heart, bản Gigachad) — (anh 02/12) TRẢ VỀ bản cũ Ver 761 (cắt 0–5.2s): lúc vừa hoá Gigachad khổng lồ xong, phát 1 lần không lặp
      gk_bell: 'assets/audio/gk_bell.mp3',     // 😼 myinstants "Wrestling Bell" (ding ding ding WWE), cắt 0–1.4s: suplex cắm đầu xuống sàn   // 😼 myinstants "cat has a crazy deep meow" (2.3s, phát chậm 0.82 → dài + trầm hơn): lúc hoá Gigachad
      btc_meow: 'assets/audio/btc_meow.mp3',   // 🐱 Battle Cat — myinstants "The battle cats meow" (trọn file 1.5s): tiếng kêu mỗi 10s, thần kêu trầm (rate 0.7)
      btc_coin: 'assets/audio/btc_coin.mp3',   // 🐱 myinstants "Subway Surfers coin collect" — xu tăng mỗi giây / lên bậc giá
      btc_buy: 'assets/audio/btc_buy.mp3',     // 🐱 myinstants "cash register meme" (cha-ching) — mua được mèo
      btc_drop: 'assets/audio/btc_drop.mp3',   // 🐱 myinstants "coins drop" — dính đòn văng xu
      btc_bite: 'assets/audio/btc_bite.mp3',   // 🐱 myinstants "Battle Cats Bite" (lặng 0.34s đầu → phát từ 0.3s, xem _btcBiteSnd)
      btc_crit: 'assets/audio/btc_crit.mp3',   // 🐱 myinstants "Critical Hit battle cats sfx" — đòn của Cat God
      btc_savage: 'assets/audio/btc_savage.mp3',   // 🐱 myinstants "Savage Blow sfx battle cats" — sóng xung kích + đòn Cat God
      btc_god_bgm: 'assets/audio/btc_god_bgm.mp3',   // 🐱 myinstants "Battle cats UL final boss theme" (59s) — nhạc lúc Cat God hạ xuống, tắt dần khi thần đi
      lb_swish: 'assets/audio/lb_swish.mp3',   // 🏀 myinstants "Basketball Swish", cắt 0.3–1.05s: bóng úp lọt lưới lúc SLAM DUNK (anh 26/11)
      hss_huss: 'assets/audio/hss_huss.mp3', hss_huss1: 'assets/audio/hss_huss1.mp3', hss_h3: 'assets/audio/hss_h3.mp3', hss_h3to: 'assets/audio/hss_h3to.mp3', hss_phonk: 'assets/audio/hss_phonk.mp3', hss_yeah: 'assets/audio/hss_yeah.mp3', hss_light: 'assets/audio/hss_light.mp3', hss_clank: 'assets/audio/hss_clank.mp3', hss_slam: 'assets/audio/hss_slam.mp3',   // 🏋️ Huss Cat: tiếng thở HUSS gốc của meme · HUSS HUSS HUSS PHONK (YouTube UKK6L1wCfJI, vào thẳng drop, 129.8 BPM) · Ronnie Coleman YEAH BUDDY / LIGHT WEIGHT (TBzu_pJ-k3U) · tạ rơi thật (HGxYhsODi5Y, Ts58QUrKEdo)
      lb_squeak: 'assets/audio/lb_squeak.mp3',   // 🏀 LeSunshine: giày rít sàn gỗ lúc chài bóng (YouTube 0nF9p4aKwCw) — thay tiếng huss, tiếng đó giờ là của Huss Cat (anh 31/12)
      lb_dribble: 'assets/audio/lb_dribble.mp3',   // 🏀 bóng rổ nảy sàn (myinstants basket-ball-bounce, 0→0.3s)
      lb_song: 'assets/audio/lb_song.mp3',   // ☀️ cả bài You Are My Sunshine (myinstants, 0.72→29.75s) — CHỈ khi hoá mặt trời, phát lặp
      lb_sing: 'assets/audio/lb_sing.mp3',   // ☀️ myinstants 'You Are My Sunshine Lebron James' 0.72→3.5s: "You are my sunshine"
      lb_ult: 'assets/audio/lb_ult.mp3',     // ☀️ cùng file 22.7→29.75s: câu cuối (chờ anh nghe lại cho đúng câu "please don't take my sunshine away")
      mc_gd_lock: 'assets/audio/mc_gd_lock.mp3',   // 🔩 cắt từ mc_sfx_craft 2.12→2.9s: cú 'cạch' khớp bộ phận Gundam
      mc_gd_fly: 'assets/audio/mc_gd_fly.mp3',     // 🔧 cắt từ mc_sfx_craft 0.03→1.05s: lạch cạch dụng cụ lúc bộ phận bay lên
      ac_ufo_illuminati: 'assets/audio/ac_ufo_illuminati.mp3',
      gary_titan_roar: 'assets/audio/gary_titan_roar.mp3',
      guitar_s1: 'assets/audio/guitar_s1.mp3',
      guitar_unravel: 'assets/audio/guitar_unravel.mp3',
      guitar_aot: 'assets/audio/guitar_aot.mp3',
      guitar_jojo: 'assets/audio/guitar_jojo.mp3',
      damdamdidi: 'assets/audio/damdamdidi.mp3',
      dawae_voice: 'assets/audio/dawae_voice.mp3',
      dawae_run: 'assets/audio/dawae_run.mp3',
      mlem_lick: 'assets/audio/mlem_lick.mp3',
      sc_terror: 'assets/audio/sc_terror.mp3', // 🎻 nền ghê rợn khối 'Quỷ trỗi dậy' từ lúc zoom (terror-fx.mp3, cắt 0.72s im lặng đầu)
      sc_laugh: 'assets/audio/sc_laugh.mp3', // 😈 tiếng cười lúc bay đi, khối 'Quỷ trỗi dậy' (evil-sounds-laugh.mp3, nguyên bản 2.5s)
      sc_wing: 'assets/audio/sc_wing.mp3', // 🦇 tiếng bung cánh khối 'Quỷ trỗi dậy' (wing-flap.mp3, nguyên bản)
      dc_bell: 'assets/audio/dc_bell.mp3',   // 🔔 Doorbell Chud giật dây — mỗi cú giật 1 tiếng (2 cú/lượt) (door-bell-soundbible.mp3, bản user đã cắt ngắn ~0.9s)
      sm_fin: 'assets/audio/sm_fin.mp3',   // ⚔️ mỗi nét chém kết liễu hiện trên người địch (finnish slash.mp3)
      sm_nani: 'assets/audio/sm_nani.mp3',   // ⚔️ địch kêu "Nani?!" trước khi bị chém (nani_aIc0958.mp3, 0.83s)
      sm_drip: 'assets/audio/sm_drip.mp3',   // 💧 Samurai Cheems — giọt nước rơi trước kết liễu (water-droplet-yes.mp3, giọt chạm ở ~0.28s)
      sm_slash: 'assets/audio/sm_slash.mp3',   // ⚔️ Samurai Cheems chém cận chiến (water-slash.mp3)
      eg_bgm: 'assets/audio/eg_bgm.mp3',   // 🪦 graveyard-cut.mp3 — nhạc nền Evil Gary (lặp suốt lúc nó còn trên sân)
      sa_phase1: 'assets/audio/sa_phase1.mp3',   // 😼 phase 1.mp3 — nhạc nền Supreme Arbiter, lặp; điểm cao ngạo càng cao càng to
      dp_rain: 'assets/audio/dp_rain.mp3',   // 🌧️ raininggggg.mp3 — tiếng mưa lặp theo nấc thời tiết Depressed Cat (mưa nhỏ: chậm + nhỏ, mưa to: đủ tốc + to)
      cb_chibaku: 'assets/audio/cb_chibaku.mp3',   // 🌑 giọng Pain "Chibaku Tensei" (myinstants, 0–1.35s)
      ps_shinra: 'assets/audio/ps_shinra.mp3',   // 🌀 pain-shinra-tensei-ha.mp3 — giọng Pain "Shinra Tensei" (0→1.45s) rồi tiếng nổ lực đẩy (từ 1.95s)
      dp_happy: 'assets/audio/dp_happy.mp3',   // 😸 happy-happy-happy-cat.mp3 — phim Depressed Cat Comes Home: ôm hoa đi trên phố
      hm_stalker: 'assets/audio/hm_stalker.mp3',
      hm_crawl: 'assets/audio/hm_crawl.mp3',
      hm_scared: 'assets/audio/hm_scared.mp3',   // 🐹 scared-girl-anime.mp3 — hamster hoảng sợ nép vào góc
      hm_claw1: 'assets/audio/hm_claw1.mp3',   // 🐹 sanity/hit_response_sanitycreature_1.mp3 (đã cắt lặng đầu) — tay bóng tối vồ trúng
      hm_claw2: 'assets/audio/hm_claw2.mp3',   // 🐹 sanity/hit_response_sanitycreature_2.mp3 (đã cắt lặng đầu)   // 🐹 sanity/nightlight_layer1.mp3 — tiếng 2 bàn tay bóng tối đang bò (lặp)
      hm_musicbox: 'assets/audio/hm_musicbox.mp3',   // 🐹 Don't Starve OST - Night hand music box — nhạc nền lặp suốt lúc tay bóng tối còn trên sàn   // 🐹 stalker.mp3 — Scared Hamster thắng: bóng tối vây quanh, mắt mở ra khắp nơi
      eg_necro: 'assets/audio/eg_necro.mp3',   // 😈 necromancy.mp3 — Evil Gary đủ 5 cánh sao: đứng hình, quỷ hiện sau lưng bung cánh
      br_tick: 'assets/audio/br_tick.mp3',   // ⏱️ ticking-bomb — phi tiêu nổ Bat Cat nhấp nháy chờ nổ (dài đúng 3s = đúng thời gian ngòi)
      br_boom: 'assets/audio/br_boom.mp3',   // 💣 creeper_explosion cắt từ ĐÚNG tiếng nổ (bỏ 1.37s xì châm ngòi đầu file) — phi tiêu nổ Bat Cat nổ là vang ngay
      hl_choir: 'assets/audio/hl_choir.mp3',   // 👼 angelchoirmarktreekort.mp3 — hợp xướng thiên thần lúc Holy Cat hoá thiên thần (phát 1 lần, không lặp)
      hl_laser: 'assets/audio/hl_laser.mp3',   // 👼 open-laser.mp3 — tiếng cột laze Holy Cat thiên thần (lặp suốt lúc chiếu; đã cắt đoạn nhỏ dần ở cuối cho lặp liền)
      drv_train: 'assets/audio/drv_train.mp3',   // 🚂 train-online-audio-converter.mp3 — tàu hoả Driver Cat (phát lúc tàu tới, nhỏ dần khi tàu ra khỏi sân)
      drv_bus: 'assets/audio/drv_bus.mp3',   // 🚌 battlebus.mp3 — còi xe bus Driver Cat (lấy tiếng còi đầu 0.28–1.74s)
      ld_shout: 'assets/audio/ld_shout.mp3',   // 😤 now-thats.mp3 — A Lotta Dame Guy hét khi ăn đủ 250 dame (đã cắt lặng đầu)
      ar_music: 'assets/audio/ar_music.mp3',   // 🐱 Arabian cat (ft. Panjabi MC) — nhạc lắc lư lặp của Arabic Cat (đã cắt 0.23s lặng đầu)
      ld_spray: 'assets/audio/ld_spray.mp3',   // 🧴 spray-first-aid.mp3 — mỗi lần xịt Flex Seal
      ld_heal1: 'assets/audio/ld_heal1.mp3',   // 🧴 lot dame heal 1.mp3 — câu thoại lúc xịt hồi máu (luân phiên với heal2)
      ld_heal2: 'assets/audio/ld_heal2.mp3',   // 🧴 lot dame heal 2.mp3
      ld_stab: 'assets/audio/ld_stab.mp3',   // 🔪 ouch.mp3 — A Lotta Dame Guy đâm dao bấm
      ld_start: 'assets/audio/ld_start.mp3',   // 🪚 chainsaw-sound-effects.mp3 — ghép lại cho 2 cú giật gọn trong 1s (cú 1 ở 0s, cú 2 ở ~0.45s) rồi nổ máy
      ld_saw: 'assets/audio/ld_saw.mp3',   // 🪚 chainsaw-on.mp3 — tiếng cưa lúc đang xẻ (đã cắt đầu/đuôi để lặp liền)
      sm_schwing: 'assets/audio/sm_schwing.mp3',   // ⚔️ katana-schwing.mp3 — Joninn Cheems lướt xuyên qua địch (đã cắt lặng đầu/đuôi)
      sm_parry: 'assets/audio/sm_parry.mp3',   // ⚔️ Samurai Cheems gạt bật 1 viên đạn (sword-deflected.mp3)
      sm_form: 'assets/audio/sm_form.mp3',   // ⚔️ Samurai Cheems chuyển sang form kết liễu (suprised-barbie.mp3)
      sm_omae: 'assets/audio/sm_omae.mp3',   // ⚔️ Samurai Cheems kết liễu — "Omae wa mou shindeiru" (omae-wa-mou-shindeiru.mp3, 2.88s)
      sc_motor: 'assets/audio/sc_motor.mp3',   // 🛵 Scooter Cat chạy xe bình thường — tiếng máy lặp (motor.mp3, có 2 đoạn vặn ga ~3.85s và ~9.55s)
      sc_gas: 'assets/audio/sc_gas.mp3',   // 🛵🎵 Scooter Cat dưới 50% máu — nhạc nền Gas Gas Gas (gas-gas-gaslq.mp3)
      sc_drift: 'assets/audio/sc_drift.mp3',   // 🛵 Scooter Cat drift (drift-sound-effect_56hbeZG.mp3)
      dc_chain: 'assets/audio/dc_chain.mp3',   // ➰ Doorbell Chud quật dây trúng địch (chain attack.mp3)
      dc_rock: 'assets/audio/dc_rock.mp3',   // 🔔💥 Doorbell Chud giật lần cuối — chuông VỠ (rock-broken-sound.mp3)
      dc_rage: 'assets/audio/dc_rage.mp3',   // 😡 Doorbell Chud hét phẫn nộ sau khi chuông vỡ (rage.mp3, ĐỦ 2.6s, phát đúng tốc gốc)
      clap_tele: 'assets/audio/clap_tele.mp3',
      cine_drop: 'assets/audio/cine_drop.mp3',     // 🎬 phim: tiếng vật rơi từ trên cao xuống (user gửi, đã cắt khoảng lặng)
      demon_roar1: 'assets/audio/demon_roar1.mp3', demon_roar2: 'assets/audio/demon_roar2.mp3', demon_roar3: 'assets/audio/demon_roar3.mp3',   // 🎬 phim: tiếng gầm riêng của con quỷ khổng lồ (reaper leviathan, user gửi — tách 3 tiếng, cắt khoảng lặng)
      cine_impact: 'assets/audio/cine_impact.mp3',
      zoro_blade: 'assets/audio/zoro_blade.mp3',
      tele_anime: 'assets/audio/tele_anime.mp3',   // 🎬 (anh 14/12 gửi, Desktop teleport-anime.mp3) tele / dịch chuyển nhanh kiểu anime, chớp gọn 0.9s — đang dùng: Ninja bật vọt (fin1f3)
      tele_magic: 'assets/audio/tele_magic.mp3',   // 🎬 (anh 14/12 gửi, universfield magic-teleport-whoosh, cắt 1.25–2.6s) vút dâng lên, ĐỈNH ở 0.48s = lúc tới nơi — đang dùng: Chill Guy hoá vệt sáng lao tới (fin1c6)   // 🎬 phim: tiếng chém kiếm kiểu Zoro (user gửi, đã cắt khoảng lặng cuối)
      cine_impact_jr1: 'assets/audio/cine_impact_jr1.mp3',
      cine_flesh: 'assets/audio/cine_flesh.mp3', cine_deep_impact: 'assets/audio/cine_deep_impact.mp3', cine_strongpunch: 'assets/audio/cine_strongpunch.mp3', cine_haki: 'assets/audio/cine_haki.mp3', cine_conq_haki: 'assets/audio/cine_conq_haki.mp3', cv_win: 'assets/audio/cv_win.mp3', cine_heavy_slow: 'assets/audio/cine_heavy_slow.mp3', cine_haki_hit: 'assets/audio/cine_haki_hit.mp3',   // 🎬 phim: đấm/đá thịt · chày nện đất (rền sâu) · cú đấm mạnh của Buff Doge   // 🎬 phim: impact rền dài (jr1 — vật khổng lồ đập đất) + impact ngắn chát (jr2 — cú đấm/chém) // 🎬 phim: tiếng va chạm / nổ lớn (user gửi, đã cắt khoảng lặng)
      clap_cat: 'assets/audio/clap_cat.mp3',
      pd_piano: 'assets/audio/pd_piano.mp3',
      pd_truck_crash: 'assets/audio/pd_truck_crash.mp3',   // 🚚 Poor Dog: xe tải đâm (myinstants car-crash-short, cắt 1.7s)   // 🎹 Poor Dog: đàn piano rơi đập vỡ (user gửi) — cú đập ở 0.09s
      mt_move: 'assets/audio/mt_move.mp3', mt_capture: 'assets/audio/mt_capture.mp3', mt_check: 'assets/audio/mt_check.mp3', mt_spawn: 'assets/audio/mt_spawn.mp3', mt_brilliant: 'assets/audio/mt_brilliant.mp3',   // ♟️ Mittens (myinstants: tiếng đi quân / ăn quân / chiếu / phong cấp chess.com · Brilliant move — cắt 21/12)
      lz_beam: 'assets/audio/lz_beam.mp3', lz_charge: 'assets/audio/lz_charge.mp3', lz_optic: 'assets/audio/lz_optic.mp3', sw_thwip: 'assets/audio/sw_thwip.mp3',   // 🔴 Omega Cat (lz_optic = myinstants cyclops-optic-energy-beam 0.2–2.55s; Plankton Eye Laser 0–0.62s · Laser beam charge and shoot 4.55–5.6s)
      wd_look: 'assets/audio/wd_look.mp3', wd_fall: 'assets/audio/wd_fall.mp3', wd_smash: 'assets/audio/wd_smash.mp3', wd_braam: 'assets/audio/wd_braam.mp3', wd_zeep: 'assets/audio/wd_zeep.mp3', wd_door: 'assets/audio/wd_door.mp3', wd_tie: 'assets/audio/wd_tie.mp3', wd_xwing: 'assets/audio/wd_xwing.mp3', wd_blast: 'assets/audio/wd_blast.mp3', wd_bell: 'assets/audio/wd_bell.mp3', wd_rumble: 'assets/audio/wd_rumble.mp3',   // 😱 Willem Dafoe (myinstants): giật mình · vật rơi · va đất · kèn Inception · Zeep Glorp (Alien Cat) · cửa tàu · TIE rú · súng X-Wing · laze dội sàn · chuông + mặt trăng rung (Majora's Mask)
      sj_beat: 'assets/audio/sj_beat.mp3', sj_beat_nho: 'assets/audio/sj_beat_nho.mp3', sj_mog: 'assets/audio/sj_mog.mp3', sj_arise: 'assets/audio/sj_arise.mp3', sj_que: 'assets/audio/sj_que.mp3',   // 🕶️ Sung Jin-Chad: beat = NO ERA AMOR Super Slowed (DJ Asul) đã bỏ giọng hát, 28 phách nền + 128 phách drop, 103.2 nhịp / phút · beat_nho = cùng bài, bỏ bass + nhỏ đi, phát lúc tụt aura · arise = câu ARISE gốc Solo Leveling · cam = sword-slash-1 (myinstants) · mog + que tự tổng hợp
      fp_meow1: 'assets/audio/fp_meow1.mp3', fp_meow2: 'assets/audio/fp_meow2.mp3', fp_pelmeni: 'assets/audio/fp_pelmeni.mp3', fp_growl: 'assets/audio/fp_growl.mp3',   // 🐈 Floppa (myinstants: floppa :3 · Raise A Floppa Meow · Пельмени · floppa_growling — cắt 21/12)
      fe_roar: 'assets/audio/fe_roar.mp3', rr_song: 'assets/audio/rr_song.mp3', cy_hello: 'assets/audio/cy_hello.mp3', cy_stretch: 'assets/audio/cy_stretch.mp3', cy_whip: 'assets/audio/cy_whip.mp3', cy_howareyou: 'assets/audio/cy_howareyou.mp3', cy_omg: 'assets/audio/cy_omg.mp3', cy_bird: 'assets/audio/cy_bird.mp3', cy_skyfall: 'assets/audio/cy_skyfall.mp3', cy_skyslam: 'assets/audio/cy_skyslam.mp3', jt_ora: 'assets/audio/jt_ora.mp3', jt_oraora: 'assets/audio/jt_oraora.mp3', jt_orafin: 'assets/audio/jt_orafin.mp3', jt_yare: 'assets/audio/jt_yare.mp3', jt_spcall: 'assets/audio/jt_spcall.mp3', jt_resume: 'assets/audio/jt_resume.mp3', jt_punch: 'assets/audio/jt_punch.mp3', jt_theme: 'assets/audio/jt_theme.mp3',   /* ⭐ Jotaro Cat (myinstants 14/12): Star Platinum Single ORA · Star Platinum Ora Ora Ora · Final Ora · "Yare Yare Daze" Jotaro · Star Platinum: The World! (giọng Jotaro, cắt khoảng lặng giữa 2 vế) · time resume · jojo punch · Jotaro theme (đoạn hay, 140 BPM) */   // 🐉 (anh 12/12 "xài lại sound ở Desktop, to lên, át các sound khác, cắt vừa tiếng gầm") NGUYÊN BẢN dragon-studio-epic-dragon-roar-364481 (Pixabay), KHÔNG chồng lớp, 0.20–1.75s (= 1 lần gầm 1.5s) + đuôi tắt 0.25s; phát bằng playPrioritySample ×2 → dìm tiếng khác
      pd_slip: 'assets/audio/pd_slip.mp3', pd_fall: 'assets/audio/pd_fall.mp3', pd_pot: 'assets/audio/pd_pot.mp3', duo_correct: 'assets/audio/duo_correct.mp3', azel_beat: 'assets/audio/azel_beat.mp3', ep3_blip: 'assets/audio/ep3_blip.mp3', ep3_shine: 'assets/audio/ep3_shine.mp3', ep3_glass: 'assets/audio/ep3_glass.mp3', ep3_charge: 'assets/audio/ep3_charge.mp3', ep3_quake: 'assets/audio/ep3_quake.mp3', ep3_titan: 'assets/audio/ep3_titan.mp3', ep3_explode: 'assets/audio/ep3_explode.mp3', ep3_chain: 'assets/audio/ep3_chain.mp3', ep3_pain4: 'assets/audio/ep3_pain4.mp3', ep3_kamui: 'assets/audio/ep3_kamui.mp3', ep3_end_boom: 'assets/audio/ep3_end_boom.mp3',   /* 💥 myinstants "super dramatic boom" (0→2.5s, nhỏ dần) — Grumpy mở mắt, hết tập 3 */   /* 🌀 myinstants "Kamui" (kamui_Mcbv97W) — tiếng xoáy không gian, cắt 1.9→4.15s (đỉnh ở cuối) */ fr_titan_roar: 'assets/audio/fr_titan_roar.mp3', bc_spin: 'assets/audio/bc_spin.mp3', bc_suck: 'assets/audio/bc_suck.mp3', bc_interstellar: 'assets/audio/bc_interstellar.mp3',   // 🌌 màn trắng sau Big Bang: Interstellar "Mountains" (anh tải 18/11, cả bài — Hans Zimmer, video có thể dính Content ID)
      bc_bang: 'assets/audio/bc_bang.mp3',   // 🍞 hút = tiếng nổ siêu tân tinh phát NGƯỢC (myinstants "Supernova Explosion" 0–2.6s, đỉnh ở 2.3s) · nổ = cùng tiếng đó phát xuôi 0–2.4s
      bc_zap: 'assets/audio/bc_zap.mp3', vb_warmup: 'assets/audio/vb_warmup6.mp3', vb_bumblebee: 'assets/audio/vb_bumblebee.mp3', vb_buzz: 'assets/audio/vb_buzz.wav', vb_swarm: 'assets/audio/vb_swarm.wav', vb_rush: 'assets/audio/vb_rush.wav', vb_sting: 'assets/audio/vb_sting.wav', rf_world_revolving: 'assets/audio/rf_world_revolving.mp3',   /* 👁️ Friend Raid phase 1: The World Revolving (Deltarune, myinstants full version 101s) */   /* 🐝 Violin Bee: bản khởi động + Flight of the Bumblebee (Katica Illényi) anh gửi · myinstants Bee Buzzing / BEES SWARMING / Bee Swarm / Cartoon Pinched or Pricked (cắt lại) */   /* 🍞 Bread Cat: động cơ rít (myinstants jet-engine-startup) · điện chập (myinstants electricity) */   /* 🎬 4s Pain theme lúc Akatsuki xuất hiện · 🐈‍⬛ tiếng gầm RIÊNG của Friend (hổ gầm hạ tông — không mượn gầm Gigachad) */   /* 🎬 Ep 3: có file nhưng trước đây QUÊN khai → phim bị câm ở các nhịp này */ ep3_lava: 'assets/audio/ep3_lava.mp3', ep3_rock: 'assets/audio/ep3_rock.mp3', ep3_whoosh: 'assets/audio/ep3_whoosh.mp3', ep3_dark: 'assets/audio/ep3_dark.mp3', ep3_ratchet: 'assets/audio/ep3_ratchet.mp3', ep3_klunk: 'assets/audio/ep3_klunk.mp3', ep4_step1:'assets/audio/ep4_step1.mp3', ep4_step2:'assets/audio/ep4_step2.mp3', ep4_step3:'assets/audio/ep4_step3.mp3',   /* 🦶 tập 4: bước chân lính trên sỏi (myinstants 'Walking on Gravel', cắt 3 bước) */ ep4_creak:'assets/audio/ep4_creak.mp3',   /* 🛏️ cáng gỗ kẽo kẹt (myinstants 'Wood Creaking' 1.35–2.55s) */ l2p_whoosh:'assets/audio/l2p_whoosh.mp3', l2p_sub:'assets/audio/l2p_sub.mp3', l2p_shimmer:'assets/audio/l2p_shimmer.mp3', l2p_riser:'assets/audio/l2p_riser.mp3', l2p_rumble:'assets/audio/l2p_rumble.mp3', l2p_crack:'assets/audio/l2p_crack.mp3', l2p_shatter:'assets/audio/l2p_shatter.mp3', l2p_explode:'assets/audio/l2p_explode.mp3', l2p_tentacle:'assets/audio/l2p_tentacle.mp3', l2p_chains:'assets/audio/l2p_chains.mp3', l2p_chime:'assets/audio/l2p_chime.mp3',   /* 🌌 Prologue: 7 tiếng tự tổng hợp bằng code (whoosh…shatter) + 4 tiếng chung myinstants (Very big explosion, Tentacle Groaning, Chains Rattling, Crystal Chime) */ ep3_arm: 'assets/audio/ep3_arm.mp3', ep3_hydraulic: 'assets/audio/ep3_hydraulic.mp3', ep3_breath: 'assets/audio/ep3_breath.mp3', ep3_force: 'assets/audio/ep3_force.mp3', ep3_choke: 'assets/audio/ep3_choke.mp3', ep3_boom: 'assets/audio/ep3_boom.mp3',   // 🌋 phim Meme Lore 2 tập 3 (myinstants)
      id_split: 'assets/audio/id_split.mp3', sa_spot_on: 'assets/audio/sa_spot_on.mp3', sa_menacing: 'assets/audio/sa_menacing.mp3', sa_pathetic: 'assets/audio/sa_pathetic.mp3', duo_win: 'assets/audio/duo_win.mp3', nj_sharingan: 'assets/audio/nj_sharingan.mp3', pd_whimper: 'assets/audio/pd_whimper.mp3', pd_th_pan: 'assets/audio/pd_th_pan.mp3', pd_th_slap: 'assets/audio/pd_th_slap.mp3', az_salt: 'assets/audio/az_salt.mp3', duo_wrong: 'assets/audio/duo_wrong.mp3', duo_mibombo: 'assets/audio/duo_mibombo.mp3', duo_eye_laser: 'assets/audio/duo_eye_laser.mp3', duo_big_laser: 'assets/audio/duo_big_laser.mp3', duo_ice_break: 'assets/audio/duo_ice_break.mp3', dl_shark_bite: 'assets/audio/dl_shark_bite.mp3', dl_vuc: 'assets/audio/dl_vuc.mp3', dl_vuc_xa: 'assets/audio/dl_vuc_xa.mp3', dl_drip: 'assets/audio/dl_drip.mp3', dl_giot: 'assets/audio/dl_giot.mp3',   // 🍌 Poor Dog: dẫm vỏ chuối — đoạn 1 trượt chân · đoạn 2 ngã đập lưng xuống đất (slipandfall — user gửi, tách 2 đoạn)
      ninja_kunai: 'assets/audio/ninja_kunai.mp3',   // 🥷 Ninja Cat ném kunai (ninja-star-throw — user gửi, đã cắt khoảng lặng)
      morse_dot: 'assets/audio/morse_dot.mp3',     // 📡 Morse Code Cat: bíp ngắn (dấu chấm)
      morse_dash: 'assets/audio/morse_dash.mp3',   // 📡 bíp dài (dấu gạch)
      bx_whitebeard: 'assets/audio/bx_whitebeard.mp3',   // 🥊 Boxing Cat: cú đấm Râu Trắng (user gửi)
      flower_jarona: 'assets/audio/flower_jarona.mp3',   // 🌸 Flower Cat: bông hoa SẮP chạm vào nó (Deltarune — user gửi)
      mk_dot: 'assets/audio/mk_dot.mp3', mk_dash: 'assets/audio/mk_dash.mp3', mk_melt: 'assets/audio/mk_melt.mp3', mk_rise: 'assets/audio/mk_rise.mp3',   // 📡🟢 Morse chúa tể: nốt bíp theo làn · vỡ lan · đầu mọc lên (tự tổng hợp 22/12)
      morse_dot1: 'assets/audio/morse_dot1.mp3', morse_dot2: 'assets/audio/morse_dot2.mp3', morse_dot3: 'assets/audio/morse_dot3.mp3',   // 📡 bíp Morse thật (user gửi) — 3 kiểu chấm
      morse_dash1: 'assets/audio/morse_dash1.mp3', morse_dash2: 'assets/audio/morse_dash2.mp3', morse_dash3: 'assets/audio/morse_dash3.mp3', morse_dash4: 'assets/audio/morse_dash4.mp3',   // 📡 4 kiểu gạch
      pain_theme: 'assets/audio/pain_theme.mp3',   // 🎵 Pain's Theme (Girei — user gửi) — phim Meme Lore 2 tập 2 từ lúc khung cảnh lớn mở ra
      dp_akatsuki: 'assets/audio/dp_akatsuki.mp3',   // 🎵 theme Akatsuki (user gửi) — phim Depressed Cat từ lúc mất điện tới hết
      dp_cloak: 'assets/audio/dp_cloak.mp3',   // 🧥 Depressed Cat (phim): tung áo Akatsuki vụt lên + khoác vào phạch 1 cái
      gp_break: 'assets/audio/gp_break.mp3',
      gp_souls: 'assets/audio/gp_souls.mp3',
      gp_meow: 'assets/audio/gp_meow.mp3',
      gp_evil_laugh: 'assets/audio/gp_evil_laugh.mp3',
      sc_tasty: 'assets/audio/sc_tasty.mp3', // 👿 câu thoại bóng quỷ khối 'Quỷ trỗi dậy' (candy-crush-tasty, cắt 0.5s im lặng đầu)
      fr_dash: 'assets/audio/fr_dash.mp3', // 💨 Friend lướt đâm trúng địch (angry-nyon.mp3, nguyên bản 0.39s)
      fr_song: 'assets/audio/fr_song.mp3', // 🎵 nhạc của Friend, phát từ lúc địch bị đánh dấu (MEOW! THATS RIGHT!, nguyên bản 40s, lặp)
      fr_bite: 'assets/audio/fr_bite.mp3', // 🦷 Friend ngoạm trong bóng đêm (bite-2_qdWg7LP, nguyên bản 0.26s)
      fr_chew: 'assets/audio/fr_chew.mp3', // 🍖 nhai nuốt cảnh chân thân Friend (chewing-flesh.mp3: bỏ 0.22s im đầu, cắt còn 1.8s + nhỏ dần 0.15s cuối)
      thunder_big: 'assets/audio/thunder_big.mp3',   // ⚡ thunder-sound-effect.mp3 (đã cắt 0.58s lặng đầu) — sét lớn 1 lần trong CẢNH PHIM (phim Depressed Cat, Supreme Cat thắng, chân thân Friend); sét ngắn holy_thunder để cho đòn đánh
      fr_thunder: 'assets/audio/fr_thunder.mp3', // ⚡ sét lúc chân thân Friend hiện ra (thunder-sound-effect_nnJumIi.mp3, nguyên bản)
      bk_clang: 'assets/audio/bk_clang.mp3', // ⚔️ Berserk Cat chém trúng (clangberserk.mp3, nguyên bản)
      bk_howl: 'assets/audio/bk_howl.mp3', // 🐺 Berserk Cat hú lên bùng hào quang, phá ảo thuật (myinstants eva-01-berserk-roar, nguyên bản) — phim Final trận phụ Ninja vs Berserk
      fin_meteor: 'assets/audio/fin_meteor.mp3', fin_brake_boom: 'assets/audio/fin_brake_boom.mp3',   // 🌠 phim Final: Friend xé toạc trần mây (Freesound CC0 #171255 Sliding Trailer Woosh) + phanh giữa trời (Freesound CC0 #255111 Cinematic Boom)
      dp_rinnegan: 'assets/audio/dp_rinnegan.mp3',   // 👁️ Rinnegan của Pain (Depressed) loé — myinstants rinnegan-sound-mix, cắt 0–2.4s
      fin_crow_caw: 'assets/audio/fin_crow_caw.mp3', // 🐦‍⬛ quạ kêu (myinstants raven-caw-caw) — phim Final: 2 nửa Ninja hoá bầy quạ (ảo thuật)
      fin_crow_fly: 'assets/audio/fin_crow_fly.mp3', // 🐦‍⬛ bầy quạ vỗ cánh bay tán loạn (myinstants crow-flying)
      sd_howl: 'assets/audio/sd_howl.mp3', // 🐺🌕 sói hú lúc trăng lên (wolf-howling.mp3, chỉ cắt 0.42s im lặng đầu, giữ nguyên đuôi)
      heal_one: 'assets/audio/heal_one.mp3', // 💚 tiếng hồi máu CHUNG cho mọi lần hồi 1 cục (undertale-healing.mp3, nguyên bản)
      tf_gulp: 'assets/audio/tf_gulp.mp3', // 😏 Troll Face ĐỚP đối thủ (gulp-gulp-drinking.mp3, nguyên bản không cắt)
      cb_pain_theme: 'assets/audio/cb_pain_theme.mp3',   // 🌑 Chibaku × Giant Friend: Pain theme (myinstants 'pain theme naruto' 0.7–4.7s) — từ lúc đuôi đâm ra
      cb_tentacle: 'assets/audio/cb_tentacle.mp3',       // 🌑 đuôi xúc tu đâm xuyên phong ấn (myinstants 'Tentacle Attack 1' 0–0.75s)
      cb_clack1: 'assets/audio/cb_clack1.mp3',           // 🪨 đá va đá lúc mảng sàn tụ vào khối cầu (myinstants 'Falling Rocks' 0.11–0.45s)
      cb_clack2: 'assets/audio/cb_clack2.mp3',           // 🪨 (cùng file, 1.27–1.6s)
      tg_claw: 'assets/audio/tg_claw.mp3',     // 👹 Trollge vả vuốt: tiếng vuốt rạch (myinstants 'wolverine claws' 0.05–0.5s)
      tg_bell: 'assets/audio/tg_bell.mp3',     // 👹 Trollge trồi lên: chuông Trollge (myinstants 'Trollge bell (majora\'s mask)' 0.36–2.3s)
      tg_scare: 'assets/audio/tg_scare.mp3',   // 👹 Trollge chộp tóm: tiếng hét jumpscare (myinstants 'Scary Maze Game Scream' 0.02–0.62s)
      tg_crack: 'assets/audio/tg_crack.mp3',   // 👹 Trollge mọc tay chân: tràng rắc xương (myinstants 'Bone crack meme' 0.12–0.72s)
      tg_snap: 'assets/audio/tg_snap.mp3',     // 👹 Trollge bẻ cổ: 1 tiếng rắc (cùng file, 0.13–0.36s)
      tf_nightmare: 'assets/audio/tf_nightmare.mp3', // 👹 Troll Face hoá dạng ác mộng (prowler-sound-effect-hd.mp3, chỉ cắt 0.2s im lặng đầu)
      ny_boing: 'assets/audio/ny_boing.mp3',   // 🌈🍮 Nyan Cat: địch nảy khỏi dải cầu vồng thạch — myinstants "BOING . MP3"
      ag_getoverhere: 'assets/audio/ag_getoverhere.mp3',   // 😾⛓️ Angry Cat phóng móc — myinstants "GET OVER HERE Scorpion" — nâng tông ×2.0 (asetrate) rồi chậm lại 10% (atempo 0.9), lọc trầm 500Hz — giọng non như mèo con, anh chọn 17/11 cho giọng mảnh như mèo (anh 17/11) (giọng Mortal Kombat, CÓ bản quyền → video dễ dính Content ID)
      cc_gulp: 'assets/audio/cc_gulp.mp3', cc_nom: 'assets/audio/cc_nom.mp3', cc_bite: 'assets/audio/cc_bite.mp3',   // 🥣 Crunchy Cat: nhai giòn (myinstants "Eating crunchy food ASMR" 0.45–2.5s, CHỈ của Crunchy) · meme khác ăn = mèo con nom nom ("Cat eating cat food" 3.6–5.4s) · CRUNCH lúc gây dame ("Crunchy Bite")
      sx_megalovania: 'assets/audio/sx_megalovania.mp3', sx_blaster: 'assets/audio/sx_blaster.mp3', sx_dust: 'assets/audio/sx_dust.mp3',   // 💀 Sans: Megalovania sax cover (anh tải 20/11, 0.1→60s) · myinstants "Undertale Gaster blaster" (0.12→2.1s, đỉnh 0.91s = lúc bắn) · myinstants "Undertale - Dust Swoosh"
      sn_dream: 'assets/audio/sn_dream.mp3', sn_heaven: 'assets/audio/sn_heaven.mp3', sn_laugh: 'assets/audio/sn_laugh.mp3', sn_fire: 'assets/audio/sn_fire.mp3', sn_sizzle: 'assets/audio/sn_sizzle.mp3', sn_splash: 'assets/audio/sn_splash.mp3', sn_pop: 'assets/audio/sn_pop.mp3',   // 😴💭 giấc mơ Snooze: đàn hạc vào mơ ("Dreamy Harp 1") · hợp xướng thiên đường ("Angel choirrr") · quỷ cười ("Evil Laugh - Deep") · lửa · dầu xèo · tõm vào vạc (myinstants)
      bj_goldenwind: 'assets/audio/bj_goldenwind.mp3',   // 🎵 Golden Wind (il vento d'oro, Yugo Kanno, giây 232.0–240.5) — nhạc đọ tay Boxing × Jotaro (anh 25/12)
      bj_dodo: 'assets/audio/bj_dodo.mp3',   // ⚔️ ドドドド menacing của kèo Boxing × Jotaro (myinstants menacing-sfx)
      bx_bell: 'assets/audio/bx_bell.mp3',
      bx_nostalgia: 'assets/audio/bx_nostalgia.mp3', bx_ysr: 'assets/audio/bx_ysr.mp3', bx_ysr_drop: 'assets/audio/bx_ysr_drop.mp3', bx_boom: 'assets/audio/bx_boom.mp3', bx_pu_smash: 'assets/audio/bx_pu_smash.mp3', bx_tap: 'assets/audio/bx_tap.mp3', bx_tink: 'assets/audio/bx_tink.mp3', bx_pu_boom: 'assets/audio/bx_pu_boom.mp3', bx_pu_charge: 'assets/audio/bx_pu_charge.mp3',   /* 🥊 (anh 30/11) bx_ysr_drop = bản myinstants 19s (anh 30/11: chỉ cần đoạn cao trào, KHÔNG dùng bản dài) · bx_boom = myinstants super-explosion + nuke-bomb (-5 dB) trộn · bx_pu_* = myinstants 'All Might Plus Ultra J-Dub' đã TÁCH GIỌNG (Demucs htdemucs 2 lượt): smash = cú va 12.81s, boom = cú va 13.68s + đuôi ầm, charge = đoạn ầm dâng 5–12.6s */ ltv_static: 'assets/audio/ltv_static.mp3', ltv_sigh: 'assets/audio/ltv_sigh.mp3', ltv_click: 'assets/audio/ltv_click.mp3', ltv_beep: 'assets/audio/ltv_beep.mp3', nl_vol: 'assets/audio/nl_vol.mp3', nl_rew_tape: 'assets/audio/nl_rew_tape.mp3', nl_off: 'assets/audio/nl_off.mp3', nl_morph: 'assets/audio/nl_morph.mp3', nl_unmorph: 'assets/audio/nl_unmorph.mp3', nl_pop: 'assets/audio/nl_pop.mp3', nl_max: 'assets/audio/nl_max.mp3',   /* 📺 Normal Larry: nl_vol = bíp TV cũ cắt 0.12s (ltv_beep) · nl_rewind = myinstants dj-rewind-sound-effect 0.85s · nl_off = myinstants tvturnoff-deltarune · nl_max = myinstants crt-tv-roars 0.65s */   // 📺 phim larrytv (anh 30/11): nhiễu TV · thở dài · bấm điều khiển · TV CRT chuyển kênh (myinstants)   // 🥊🎵 You Say Run (My Hero Academia OST, All Might — myinstants) khi DEATH PUNCH sẵn sàng / đoạn dồn lúc cutscene (anh 30/11)   // 🥊🎵 nhạc lúc Boxing Cat đấm gió tích dame — liljan2k1 "nostalgia.mp3" (SoundCloud, anh chọn 15/11; CÓ bản quyền → video dễ dính Content ID)     // 🥊🔔 Boxing Cat hết 2 lần né: chuông võ đài 3 tiếng — myinstants "Boxing Bell" (cắt 0–1.8s)
      lc_link: 'assets/audio/lc_link.mp3',     // 🐱📟 Loooong Cat nối đuôi vào cổng góc — myinstants "8 bit sound" (cắt 0.09–0.5s)
      lc_chomp: 'assets/audio/lc_chomp.mp3',   // 🐱 Loooong Cat cắn — myinstants "9. Cartoon Chomp" (cắt 0–0.3s)
      vamp_bite1: 'assets/audio/vamp_bite1.mp3',
      vamp_bite2: 'assets/audio/vamp_bite2.mp3',

      vamp_bat_fly: 'assets/audio/vamp_bat_fly.mp3',      dawae_run2: 'assets/audio/dawae_run2.mp3',
      wg_think: 'assets/audio/wg_think.mp3',
      music_hit: 'assets/audio/music_hit.mp3',
      bongo_prep1: 'assets/audio/bongo_prep1.mp3',
      bongo_prep2: 'assets/audio/bongo_prep2.mp3',
      bongo_prep3: 'assets/audio/bongo_prep3.mp3',
      bongo_prep4: 'assets/audio/bongo_prep4.mp3',
      tribe_1: 'assets/audio/tribe_1.mp3',
      tribe_2: 'assets/audio/tribe_2.mp3',
      tribe_3: 'assets/audio/tribe_3.mp3',
      guitar_deltarune: 'assets/audio/guitar_deltarune.mp3',
      stalin_hammer_return: 'assets/audio/stalin_hammer_return.mp3',
      stalin_hammer_hit: 'assets/audio/stalin_hammer_hit.mp3',
      stalin_sickle_hit: 'assets/audio/stalin_sickle_hit.mp3',
      stalin_domain: 'assets/audio/stalin_domain.mp3',
      cdv_sun: 'assets/audio/cdv_sun.mp3',   // 🍳 Crazy Dave Cat: nhặt mặt trời (tự tổng hợp)
      cdv_plant: 'assets/audio/cdv_plant.mp3',   // 🍳 Crazy Dave Cat: trồng cây / cây chết (tự tổng hợp)
      cdv_shot: 'assets/audio/cdv_shot.mp3',   // 🍳 Crazy Dave Cat: cây bắn (tự tổng hợp)
      cdv_hit: 'assets/audio/cdv_hit.mp3',   // 🍳 Crazy Dave Cat: hạt trúng địch (tự tổng hợp)
      cdv_ice: 'assets/audio/cdv_ice.mp3',   // 🍳 Crazy Dave Cat: đạn băng (tự tổng hợp)
      cdv_pot: 'assets/audio/cdv_pot.mp3',   // 🍳 Crazy Dave Cat: gõ nồi (tự tổng hợp)
      cdv_fuse: 'assets/audio/cdv_fuse.mp3',   // 🍳 Crazy Dave Cat: nấm bom đếm ngược (tự tổng hợp)
      cdv_nuke: 'assets/audio/cdv_nuke.mp3',   // 🍳 Crazy Dave Cat: nấm nổ (tự tổng hợp)
      cdv_yam: 'assets/audio/cdv_yam.mp3',   // 🍳 Crazy Dave Cat: củ mìn nổ (tự tổng hợp)
      uc_chill: 'assets/audio/uc_chill.mp3',       // 🐺 Unchill Guy mở trận: 0.66s đầu nhạc meme Chill Guy (myinstants chill-guy-song)
      uc_scratch: 'assets/audio/uc_scratch.mp3',   // 🐺 xước đĩa cắt ngang bài nhạc (myinstants record-scratch-2, 0.02→0.40)
      uc_stomp: 'assets/audio/uc_stomp.mp3',       // 🐺 dậm đất hoá chaos (Final 2 cảnh 2B, 9.49→10.44)
      uc_hit1: 'assets/audio/uc_hit1.mp3',         // 🐺 đòn chaos (Final 2 cảnh 2B: 20.32 / 20.71 / 21.51)
      uc_hit2: 'assets/audio/uc_hit2.mp3',
      uc_hit3: 'assets/audio/uc_hit3.mp3',
      uc_fin: 'assets/audio/uc_fin.mp3',           // 🐺 cú đá kết CRASHOUT (Final 2 cảnh 2B, 25.93→26.68)
      uc_howl: 'assets/audio/uc_howl.mp3',         // 🌕 chaos hú ghim địch: 2 tiếng hú sói / quái (myinstants wolf-howl + wolf-howl-horrible-creature) hạ trầm rồi trộn, 1.45s
      uc_bien: 'assets/audio/uc_bien.mp3',         // 🐺 biến hình chaos 1.5s: 3 nhịp tim + trầm dâng + vải rách (tự tổng hợp), nổ ra ở 0.8s bằng tiếng hú của chính nó hạ trầm
      uc_dash: 'assets/audio/uc_dash.mp3',         // 🐺 lướt: gió vụt trầm 0.22s (tự tổng hợp)
      chillguy_kick: 'assets/audio/chillguy_kick.mp3',
      gigachad_roar: 'assets/audio/gigachad_roar.mp3',
      gc_titan_morph: 'assets/audio/gc_titan_morph.mp3',   // 🗿 myinstants "eren titan transformation" (sét đánh + nổ biến hình), cắt 0.93→3.0s
      gc_aot_theme: 'assets/audio/gc_aot_theme.mp3', gc_aot_rise: 'assets/audio/gc_aot_rise.mp3',   // 🎼 (anh 15/12) 8 bài AOT cắt từ Short 'Best Attack On Titan Soundtrack/Ost's' (youtube.com/shorts/k445i6edL90), cắt đúng chỗ lặng giữa 2 bài, vào Kho Sound Lab
      gc_aot1: 'assets/audio/gc_aot1.mp3',   // AOT bài 1: Call of Silence, Hiroyuki Sawano
      gc_aot2: 'assets/audio/gc_aot2.mp3',   // AOT bài 2: YouSeeBIGGIRL/T:T, Hiroyuki Sawano
      gc_aot3: 'assets/audio/gc_aot3.mp3',   // AOT bài 3: Vogel im Käfig, Hiroyuki Sawano
      gc_aot4: 'assets/audio/gc_aot4.mp3',   // AOT bài 4: Attack on Titan, Hiroyuki Sawano  — 🎺 (anh 15/12) khúc DÂNG trước lúc Gigachad hoá Titan
      gc_aot5: 'assets/audio/gc_aot5.mp3',   // AOT bài 5: Ashes on the Fire, Hiroyuki Sawano
      gc_aot6: 'assets/audio/gc_aot6.mp3',   // AOT bài 6: The Reluctant Heroes, Hiroyuki Sawano
      gc_aot7: 'assets/audio/gc_aot7.mp3',   // AOT bài 7: Barricades, Hiroyuki Sawano
      gc_aot8: 'assets/audio/gc_aot8.mp3',   // AOT bài 8: Bauklötze, Hiroyuki Sawano
      jy_q: 'assets/audio/jy_q.mp3', jy_tornado: 'assets/audio/jy_tornado.mp3', jy_wall: 'assets/audio/jy_wall.mp3',   // ⚔️ Joninn: tiếng Q / Q3 lốc / gió (YouTube 'Q de Yasuo (Sound Effect)' + 'Yasuo Tornado and Shield Sound Effects')
      jy_hasagi: 'assets/audio/jy_hasagi.mp3', jy_omae_fast: 'assets/audio/jy_omae_fast.mp3', jy_sheath: 'assets/audio/jy_sheath.mp3', jy_koh: 'assets/audio/jy_koh.mp3',   // ⚔️ myinstants 'Hasagi' · sm_omae cắt sát + nói nhanh 1.5× (atempo, giữ giọng)       // 🗿 myinstants "attack ON titan" (OST AOT, Sawano) — nhạc cao trào lúc hoá Titan, cắt 0.12→9.0s
      chillguy_uppercut: 'assets/audio/chillguy_uppercut.mp3',
      // 🎬 TIẾNG PHIM DÙNG CHUNG (10/11) — kn_* = Kenney (kenney.nl, CC0, D:\tools\kenney-audio) · se_* = 効果音ラボ (soundeffect-lab.info: miễn phí, thương mại OK, không cần ghi nguồn;
      //    CẤM phân phối lại file / làm app nghe-tiếng, CẤM đăng ký Content ID; FAQ cho phép app trên GitHub chứa file mp3 "lộ" — đã đổi mp3, cắt lặng đầu, chuẩn đỉnh -1dB bằng sonniss-index.js --mp3)
      kn_punch_heavy: 'assets/audio/kn_punch_heavy.mp3',       // 👊 đấm nặng thịt, ngắn gọn 0.54s (Impact Sounds impactPunch_heavy_000)
      kn_boom_low: 'assets/audio/kn_boom_low.mp3',             // 💥 nổ trầm / sóng xung kích dội xa 2s, đỉnh 0.23s (Sci-fi Sounds lowFrequency_explosion_000)
      kn_explode_crunch: 'assets/audio/kn_explode_crunch.mp3', // 💥 nổ giòn vỡ vụn 1.36s, đỉnh ngay đầu (Sci-fi Sounds explosionCrunch_001)
      kn_forcefield: 'assets/audio/kn_forcefield.mp3',         // 🛡️ khiên / màng năng lượng bật lên 0.8s (Sci-fi Sounds forceField_000)
      kn_laser_big: 'assets/audio/kn_laser_big.mp3',           // 🔫 phát tia năng lượng ngắn 0.74s (Sci-fi Sounds laserLarge_002)
      se_super_hit: 'assets/audio/se_super_hit.mp3',           // 👊💥 đòn tất sát trúng — đấm cực nặng kiểu anime 1.3s, đỉnh 0.27s (必殺技ヒット super-arts-hit1)
      se_impact_stop: 'assets/audio/se_impact_stop.mp3',       // ✋ đỡ / chặn cú đấm — va chạm khựng 0.44s (パンチを受け止める punch-stop1)
      se_whoosh_fast: 'assets/audio/se_whoosh_fast.mp3',       // 💨 vút nhanh, gió cắt gắt 0.47s, đỉnh 0.15s (パンチの素振り3 punch-real-swing3)
      se_slash: 'assets/audio/se_slash.mp3',                   // ⚔️ chém 1 nhát kiểu rút kiếm (iai) 1.6s, đỉnh 0.14s (居合抜き1 iainuki1, cắt 1.6s)
      se_charge: 'assets/audio/se_charge.mp3',                 // ⚡ gồng / nạp năng lượng dâng dần 3.9s (ビーム砲チャージ beam-gun-charge1)
      se_big_explode: 'assets/audio/se_big_explode.mp3',       // 💥💥 nổ lớn rền dài, đỉnh 0.39s (大爆発1 big-explosion1, cắt 6s + nhỏ dần)
      se_shockwave: 'assets/audio/se_shockwave.mp3',           // 🌊 cú dội / sóng xung kích kiểu trailer "ドギュン" 2.1s, đỉnh 0.28s (文字表示の衝撃音2 text-impact2)
      se_quake: 'assets/audio/se_quake.mp3',                   // 🌋 rung đất, nứt nền 4.8s, đỉnh 2.65s (地震魔法2 magic-quake2, cắt 5s)
      se_collapse: 'assets/audio/se_collapse.mp3',             // 🏚️ toà nhà sập, mảnh lớn rơi 6s, đỉnh 3.9s (建物が大きく崩れる2 building-collapse2, cắt 6s)
      se_glass: 'assets/audio/se_glass.mp3',                   // 🪟 kính lớn vỡ tung 1.76s, đỉnh ngay đầu (ガラスが割れる1 glass-break1)
      se_teleport: 'assets/audio/se_teleport.mp3',             // ⚡ dịch chuyển tức thời "シュン" 1.2s (高速移動 highspeed-movement1)
      se_beam: 'assets/audio/se_beam.mp3',                     // 🔆 tia năng lượng bắn dài "ギュウウン" 2.3s, đỉnh 0.31s (ビーム砲2 beamgun2, cắt 2.4s)
      // ⚔️ BỘ TIẾNG ĐÁNH NHAU KIỂU ANIME (12/11, 効果音ラボ, cùng giấy phép trên — LUFS đo bằng tools/x/sfx-measure.html) — dùng cho trận phụ Final 1
      se_sword_clash: 'assets/audio/se_sword_clash.mp3',       // ⚔️ KIẾM VA KIẾM "キィン" ngân dài 1.95s, đỉnh ngay đầu (剣で打ち合う3 sword-clash3) — tiếng va chính của mọi pha đỡ kiếm
      se_katana_a: 'assets/audio/se_katana_a.mp3',             // 🗡️ chém katana gọn 0.56s, đỉnh 0.14s (刀で斬る2 katana-slash2) — nhát chém nhẹ / nhanh
      se_katana_b: 'assets/audio/se_katana_b.mp3',             // 🗡️ chém katana xé thịt 0.82s, đỉnh 0.27s (刀で斬る5 katana-slash5) — nhát chém trúng
      se_big_slash: 'assets/audio/se_big_slash.mp3',           // 🪓 ĐẠI KIẾM vung nặng "ブォン" 1.7s, đỉnh 0.6s (大きな剣で斬る1 large-sword-slash1) — kiếm to lấy đà / quét
      se_kick: 'assets/audio/se_kick.mp3',                     // 🦵 đá trúng mạnh 1.2s, đỉnh 0.32s (キック（高） kick-high1)
      se_swing_kick: 'assets/audio/se_swing_kick.mp3',         // 💨 vung chân / tay hụt gió 1s, đỉnh 0.22s (キックの素振り2 kick-real-swing2)
      se_punch_heavy: 'assets/audio/se_punch_heavy.mp3',       // 👊 đấm nặng trúng thân 1s, đỉnh 0.25s (パンチ（強） punch-heavy1)
      se_punch_high: 'assets/audio/se_punch_high.mp3',         // 👊 đấm trúng mặt bốp gắt 1.26s, đỉnh 0.2s (パンチ（高） punch-high2)
      se_machdash: 'assets/audio/se_machdash.mp3',             // 💨 LAO tốc độ cao xé gió 1.6s, đỉnh 0.37s (マッハダッシュ machdash1)
      se_step_in: 'assets/audio/se_step_in.mp3',               // 🦶 DẬM CHÂN lao vào (đạp đất lấy đà) 1.25s, đỉnh 0.09s (最高の踏み込み1 best-step-into1)
      se_pushback: 'assets/audio/se_pushback.mp3',             // 🧱 bị đẩy lùi, chân trượt trên đất 3.7s, đỉnh 1.0s (押し戻される1 pushed-back1)
      se_rock_break: 'assets/audio/se_rock_break.mp3',         // 🪨 đá / bê tông vỡ vụn rơi 5.5s, đỉnh 0.3s (岩が砕ける1 rock-break1)
      se_wall_break: 'assets/audio/se_wall_break.mp3',         // 🧱 xuyên / phá tường 4.9s, đỉnh 0.19s (壁を破壊1 wall-destruction1)
      se_collapse_b: 'assets/audio/se_collapse_b.mp3',         // 🏚️ nhà đổ rền dài 11s, đỉnh 8.2s, mở nhỏ (建物崩壊1 building-collapse1) — nền cho cảnh sập lâu
      se_slowmo_end: 'assets/audio/se_slowmo_end.mp3',         // ⏱️ hút ngược vào rồi bật lại tốc độ thường 1.9s, đỉnh 1.83s (スローモーション終わり slow-motion-end1) — đặt sao cho đỉnh rơi đúng lúc va
      ed_hit1: 'assets/audio/ed_hit1.wav',   // 🎬 tiếng edit ra chiêu (cắt từ short "When you win in UNO", không giọng người, có lẫn nhạc nền của edit): tụ lực → bùng ở cuối (đỉnh 1.29s), chuyển sang màn đỏ
      ed_hit2: 'assets/audio/ed_hit2.wav',   // 🎬 tiếng edit ra chiêu (cắt từ short "When you win in UNO", không giọng người, có lẫn nhạc nền của edit): impact trầm giữa tràng impact frame (đỉnh 0.6s)
      ed_hit3: 'assets/audio/ed_hit3.wav',   // 🎬 tiếng edit ra chiêu (cắt từ short "When you win in UNO", không giọng người, có lẫn nhạc nền của edit): tụ lực → nổ (đỉnh 1.3s), mắt loé
      ed_hit4: 'assets/audio/ed_hit4.wav',   // 🎬 tiếng edit ra chiêu (cắt từ short "When you win in UNO", không giọng người, có lẫn nhạc nền của edit): cú đập trầm ngay đầu (đỉnh 0.09s), chuyển cảnh trắng → mặt
      ed_hit5: 'assets/audio/ed_hit5.wav',   // 🎬 tiếng edit ra chiêu (cắt từ short "When you win in UNO", không giọng người, có lẫn nhạc nền của edit): impact bùng tràng màu (đỉnh 0.24s)
      ed_hit6: 'assets/audio/ed_hit6.wav',   // 🎬 tiếng edit ra chiêu (cắt từ short "When you win in UNO", không giọng người, có lẫn nhạc nền của edit): bùng sáng cháy trắng (đỉnh 0.36s)
      ed_hit7: 'assets/audio/ed_hit7.wav',   // 🎬 tiếng edit ra chiêu (cắt từ short "When you win in UNO", không giọng người, có lẫn nhạc nền của edit): cú đập nặng (đỉnh 0.24s)
      ed_hit8: 'assets/audio/ed_hit8.wav',   // 🎬 tiếng edit ra chiêu (cắt từ short "When you win in UNO", không giọng người, có lẫn nhạc nền của edit): cú va trầm (đỉnh 0.27s)
      ed_hit9: 'assets/audio/ed_hit9.wav',   // 🎬 tiếng edit ra chiêu (cắt từ short "When you win in UNO", không giọng người, có lẫn nhạc nền của edit): tụ lực rồi nổ (đỉnh 1.0s), slow-mo → bùng
      ed_hit10: 'assets/audio/ed_hit10.wav',   // 🎬 tiếng edit ra chiêu (cắt từ short "When you win in UNO", không giọng người, có lẫn nhạc nền của edit): nổ trầm to (đỉnh 0.35s)
      se_tremor: 'assets/audio/se_tremor.mp3',                 // 🌋 đất rung âm ỉ 10.8s (地鳴り1 earth-tremor1) — nền căng thẳng / sức ép
      se_aura: 'assets/audio/se_aura.mp3',                     // 🔥 hào quang bùng / khí toả 9.4s, dâng tới đỉnh 5.6s (オーラ1 aura1)
      se_gogogo: 'assets/audio/se_gogogo.mp3',                 // 「ゴゴゴ」 sức ép đe doạ kiểu manga 11.5s (ゴゴゴゴ1 gogogogo1) — đối mặt, khí thế áp đảo
      se_bomb: 'assets/audio/se_bomb.mp3',                     // 💣 bom nổ gọn 4.7s, đỉnh 0.15s (爆弾3 bomb3)
  };
  for(const [k,v] of Object.entries(samples)){
    const audio = new Audio();
    ASSETS.regAudio(audio, v);   // 📦 bộ nạp quyết định tải ngay (tiếng chung) hay để dành tới khi nhân vật vào trận
    audio._sndKey = k;
    const _cl = audio.cloneNode.bind(audio);
    audio.cloneNode = function(deep){ const c=_cl(deep); c._sndKey=k; return c; };   // bản sao mang theo tên sound (chuẩn hoá âm lượng)
    AUDIO_SAMPLES[k] = audio;
  }
})();

// 🎙️ Route audio qua Web Audio (bus _mixGain) để cơ chế lặn tiếng (_duckMix) áp dụng được lên mọi sound
let _mixGain=null;
function _ensureMix(){ if(_mixGain) return; try{ _mixGain=AC.createGain(); _mixGain.connect(AC.destination);
  // 💤 GIỮ BUS LUÔN THỨC: Chrome cho GainNode "ngủ" khi không có tiếng nào chạy qua — mốc hẹn giờ (ramp) rơi đúng lúc ngủ bị BỎ QUA
  //    → lặn tiếng xong không hồi, mọi sound kẹt nhỏ 22% tới tận lần lặn sau (lỗi 2026-10-09, trận A Lotta Dame Guy vs Troll Face).
  //    1 nguồn hằng số = 0 (im lặng tuyệt đối) nối vào bus để nó luôn được xử lý.
  try{ const k=AC.createConstantSource(); k.offset.value=0; k.connect(_mixGain); k.start(); }catch(e){}
}catch(e){} }
// 🧹 dọn rác AudioNode: mỗi sound 1 lần bắn tạo MediaElementSource+Gain mới nhưng KHÔNG BAO GIỜ disconnect →
// tích luỹ hàng nghìn node treo lơ lửng sau vài trận → AudioContext ì ạch rồi im bặt hẳn (phải F5). Dọn ngay khi phát xong (ended/pause).
// 🔌 SỔ NÚT ÂM THANH — QUY TẮC BẮT BUỘC: mọi nút WebAudio tạo ra cho 1 tiếng (nguồn, gain, limiter, analyser...) PHẢI ghi vào sổ
//    của chính tiếng đó bằng _auReg(el, ...nút); phát xong / dừng / tắt thì _auRelease(el) gỡ HẾT. Nút nào treo lại trên bộ trộn
//    thì trình duyệt vẫn phải xử lý nó mãi → càng chơi càng nhiều nút treo → tụt FPS dần (lỗi đã gặp 2026-10-08: mỗi tiếng có
//    limiter để lại 1 gain + 1 compressor vĩnh viễn, trận Bat Cat 40s treo 165 compressor).
const _auAll=new Set();   // mọi tiếng đang giữ nút trên bộ trộn (lưới vét an toàn)
function _auReg(el, ...nodes){ if(!el) return; (el._auNodes||(el._auNodes=[])).push(...nodes.filter(Boolean)); _auAll.add(el); }
// 🧹 lưới vét: định kỳ gỡ nút của tiếng đã PHÁT HẾT; force=true (hết trận / ra menu) gỡ luôn cả tiếng đang dừng.
//    (không đụng tiếng đang tạm dừng bởi nút ⏸ khi chưa force — để bấm tiếp tục vẫn nghe được)
function _auSweep(force){ for(const el of _auAll){ if(el.ended || (force && el.paused)) _auRelease(el); } }
setInterval(()=>_auSweep(false), 5000);
function _auRelease(el){
  if(!el) return;
  for(const n of (el._auNodes||[])){ try{ n.disconnect(); }catch(e){} }
  for(const k of ['_srcNode','_gainNode','_normNode','_limNode']){ try{ if(el[k]) el[k].disconnect(); }catch(e){} }
  el._auNodes=[]; _auAll.delete(el);
}
function _cleanupAudioNode(el){
  if(!el) return;
  const _clean=()=>_auRelease(el);
  el.addEventListener('ended', _clean, {once:true});
  el.addEventListener('pause', _clean, {once:true}); // phòng khi bị .pause() thủ công (duration timeout) mà không bắn 'ended'
}
// chuỗi nút: nguồn → gain chuẩn hoá → (limiter nếu cần) → bus trộn
function _sndConnect(s, gainVal, el){
  const gn=AC.createGain(); gn.gain.value=gainVal; s.connect(gn); _auReg(el, gn);
  if(el._sndLimit){
    const lim=AC.createDynamicsCompressor();
    lim.threshold.value=-2; lim.knee.value=0; lim.ratio.value=20; lim.attack.value=0.002; lim.release.value=0.12;
    gn.connect(lim); lim.connect(_mixGain); el._limNode=lim; _auReg(el, lim);
  } else gn.connect(_mixGain);
  return gn;
}
// 🎚️ CHUẨN HOÁ ÂM LƯỢNG TOÀN BỘ SOUND (đo bằng ffmpeg ebur128 trên chính file đang nhúng):
//   • mọi file về cùng mức -14 LUFS (mức YouTube tự cân mọi video) → không còn file gốc nào to/nhỏ bất thường
//   • sound gốc nhỏ mà có đỉnh cao → nâng đủ mức nhưng đi qua bộ chặn đỉnh (limiter) để không vỡ tiếng
//   • NHẠC NỀN: bỏ luôn mức âm lượng riêng mà code đặt cho từng bài → bài nào phát ra cũng to đúng bằng nhau
//   • SOUND EFFECT: giữ mức trộn của code (đòn nhẹ nhỏ hơn đòn nặng…); đang có nhạc nền phát thì còn 75%
// Không sửa file gốc nào — chỉ là hệ số nhân ở bus âm thanh. Tắt hẳn: SND_NORMALIZE=false.
const SND_NORMALIZE=true;
const SND_TARGET_LUFS=-14;
const SND_SFX_DUCK=0.75;   const SND_NO_DUCK=new Set(['jy_omae_fast','jy_sheath','zoro_blade']);   // tiếng KHÔNG bị nhạc nền ép nhỏ (Joninn kết liễu trên nền King of Hell)
const SG_BASE_JACKPOT=0.01, SG_LOW_BONUS=0.05, SG_HIGH_BONUS=0.02;   // 🤓 Smart Guy: tỉ lệ gốc ra đúng 200 IQ · +5% mỗi lần IQ thấp (<80) · +2% mỗi lần IQ cao (>150)
const SND_LUFS={piano_halloween:[-18.6,-1.9], wd_tie:[-12.9,-1.4], wd_xwing:[-8.4,-0.4], wd_blast:[-10,0.2], wd_bell:[-19.6,-6.9], wd_rumble:[-16.1,-5.1], wd_look:[-11.5,-0.3], wd_fall:[-8.2,-6.8], wd_smash:[-7.5,0], wd_braam:[-7.6,-0.2], wd_zeep:[-11.9,-0.8], wd_door:[-10.1,-0.1], gcm_cheer:[-10.6,-1.4], gcm_tank:[-8.9,-0.5], gcm_reload:[-14.8,-0.6], gcm_crumple:[-19.5,-5.2], ci_ding:[-13.6,-2.1], gb_gub:[-13.9,-2.2], gb_evil:[-12.2,-4.8], sj_beat:[-9,-0.1], sj_beat_nho:[-9,-0.1], sj_mog:[-10,-1.3], sj_arise:[-16.1,-2], sj_que:[-6.7,-2.4], bj_goldenwind:[-9.2,0.3], bj_dodo:[-17.7,-8.1], lz_beam:[-7.2,0.7], lz_charge:[-15.9,-6.1], lz_optic:[-14.0,-1.8], sw_thwip:[-9.1,1.5], cdv_sun:[-17,-1.8], cdv_plant:[-17,-1.9], cdv_shot:[-17,-1.3], cdv_hit:[-17,-1.8], cdv_ice:[-17,-1.0], cdv_pot:[-19.8,-1.9], cdv_fuse:[-9.9,-1.8], cdv_nuke:[-19.9,-3.0], cdv_yam:[-20.2,-3.8], uc_chill:[-16.6,-5.3], uc_scratch:[-10.9,-1.1], uc_stomp:[-16.6,-2.3], uc_hit1:[-14.8,-2.3], uc_hit2:[-16.5,-2.4], uc_hit3:[-14.6,-2.1], uc_fin:[-14.9,-2.2], uc_howl:[-12.2,-0.8], uc_bien:[-12.2,-1.8], uc_dash:[-20.0,-3.3], mk_dot:[-11.9,-3.5], mk_dash:[-10.8,-3.5], mk_melt:[-16.1,-1.9], mk_rise:[-12.3,-1.9], rr_song:[-12.4,-0.3], mt_move:[-27.0,-3.8], mt_capture:[-27.0,-3.3], mt_check:[-24.0,-7.0], mt_spawn:[-28.0,-4.1], mt_brilliant:[-22.0,-7.1], fp_meow1:[-17.1,-5.3], fp_meow2:[-21.5,-7.9], fp_pelmeni:[-15.8,-5.0], fp_growl:[-25.0,-12.9], nl_morph:[-12.2,-6.5], nl_unmorph:[-18.9,-10.5], nl_pop:[-15.4,-0.8], cy_stretch:[-23.3,-11.7], cy_whip:[-12.5,-2.9], gc_aot1:[-11.6,-0.3], gc_aot2:[-12.4,-1.3], gc_aot3:[-12.4,-1.6], gc_aot4:[-11.5,-0.8], gc_aot5:[-10.4,-1.3], gc_aot6:[-12.5,-3.6], gc_aot7:[-11.9,-2.8], gc_aot8:[-9.0,-1.0], jy_koh:[-13.7,-4.1], tele_anime:[-8.5,-2.6], tele_magic:[-14.8,-4.1], jt_ora:[-13.3,-5.8], jt_oraora:[-18.8,-14.5], jt_orafin:[-19.2,-11.7], jt_yare:[-13.8,-3.8], jt_spcall:[-10.5,-0.4], jt_resume:[-13.2,-3.1], jt_punch:[-14.6,-3.6], jt_theme:[-20.8,-10.3], cy_hello:[-14.0,-5.1], cy_howareyou:[-13.7,-5.1], cy_omg:[-12.1,-6.3], cy_bird:[-12.7,-4.5], cy_skyfall:[-21.0,-8.1], cy_skyslam:[-18.5,-5.2], cb_pain_theme:[-14.7,-3.3], cb_tentacle:[-4.7,0.0], cb_clack1:[-16.0,-5.7], cb_clack2:[-16.0,-5.5], tg_claw:[-13.9,-0.5], tg_bell:[-8.5,-1.9], tg_scare:[-5.0,1.7], tg_crack:[-20.2,-1.4], tg_snap:[-18.0,-1.9], fe_roar:[-6.0,-0.8], cb_chibaku:[-19.4,-8.6], wz_ysnp:[-14.8,-5.0], wz_explosion:[-20.5,-11.9], wz_icast:[-13.8,-2.9], wz_heal:[-16.0,-4.7], wz_sizzle:[-10.9,1.0], wz_rock:[-19.7,-0.7], wz_collapse:[-11.4,-0.2], wz_quake:[-14.4,-4.9], wz_mud:[-11.9,-0.9], wz_wave:[-24.2,-0.8], wz_charge:[-7.4,2.5], wz_ice:[-18.0,-2.2],   /* 🧙 ffmpeg ebur128 09/12 */ mw_iv_braam:[-8.0,-0.4], mx_xc_draw:[-2.5,3.9], mx_xc_dark:[-14.7,-4.2], mx_xc_gather:[-11.9,-0.5], shc_scream_long:[-21.4,-9.4], shc_scream_med:[-21.1,-8.0], shc_scream_short:[-21.3,-8.7], stv_anvil:[-6.6,0.5], stv_armor:[-4.8,3.7], stv_bow:[-21.8,-0.5], stv_break:[-23.3,-1.0], stv_craft:[-30.0,-12.8], stv_crit:[-15.8,0.5], stv_dig:[-27.0,-4.3], stv_eat:[-20.2,-5.5], stv_equip:[-28.6,-8.0], stv_flint:[-21.5,-5.7], stv_hit:[-17.4,2.3], stv_jockey:[-15.5,-2.0], stv_lava:[-26.1,-5.0], stv_lvl:[-14.6,-0.1], stv_oof:[-19.8,-3.4], stv_orb:[-19.3,-3.0], stv_pearl:[-17.4,-2.7], stv_pop:[-23.4,1.6], stv_shield:[-13.4,2.2], stv_steve:[-16.3,-0.4], stv_swing:[-27.9,-7.7], stv_tp:[-20.5,-0.4], btc_coin:[-18.7,-9.4], btc_buy:[-21.7,-3.3], btc_drop:[-18.8,-8.5], rv_oof:[-6.7,-0.5], gf_bigshot:[-7.3,1.7], bl_fahhh:[-14.5,0.1], gf_fire:[-11.5,-1.4], gf_boom:[-8.3,-0.2], bl_ahh1:[-13.2,-1.4], bl_ahh2:[-2.8,4.2], bx_pu_smash:[-23.4,-12.0], bx_tap:[-17,-1.0], bx_tink:[-15.9,-1.9], bx_pu_boom:[-23.2,-10.5], bx_pu_charge:[-21.0,-8.5],   /* 🥊 ffmpeg ebur128 30/11 · bx_boom CỐ Ý không khai: phát nguyên độ to (-8.6 LUFS ≈ ngang nhạc You Say Run) — khai vào là bị kéo về -14 rồi còn 75% khi có nhạc, chìm như ep3_explode cũ */ owl_newsoul:[-16.3,-5.1], owl_hoot:[-6.1,-1.2], owl_flap:[-22.2,-3.6], kf_clip:[-14.8,-4.0], bb_kon:[-27.4,-12.5], bb_keng:[-12.2,0.7], lb_swish:[-23.6,-0.0], gk_meow:[-15.0,-1.1], gk_meow_big:[-15.2,-0.1], gk_meow_long:[-17.2,-0.4], gk_theme:[-19.8,-8.3], gk_bell:[-8.0,-0.6], btc_meow:[-13.2,-3.0], btc_bite:[-19.2,-3.4], btc_crit:[-17.2,-0.0], btc_savage:[-10.5,0.0], btc_god_bgm:[-13.9,0.0], lb_squeak:[-16,-3.1], hss_huss:[-12.5,-4.3], hss_huss1:[-18.6,-5.3], hss_h3:[-11.1,-4.4], hss_h3to:[-9.8,-4.2], hss_phonk:[-13.3,-7.5], hss_yeah:[-13.4,-6.1], hss_light:[-13.7,-4.5], hss_clank:[-15,-2.9], hss_slam:[-15.7,-3.4], lb_dribble:[-18.1,-0.3], fin_meteor:[-11.3,-0.4], fin_brake_boom:[-15.0,-0.7], dp_rinnegan:[-9.8,0.1], cx_error:[-14.1,-1.2], cx_crit:[-17.9,-3.5], cx_shutdown:[-17.3,-5.8], ed_hit1:[-16.5,-2.1], ed_hit2:[-17.4,-1.2], ed_hit3:[-16.5,-1.1], ed_hit4:[-15.6,-1.7], ed_hit5:[-16.4,-1.1], ed_hit6:[-15.5,-2.5], ed_hit7:[-14,-1.2], ed_hit8:[-15.8,-2], ed_hit9:[-14.1,-1.5], ed_hit10:[-11.2,-1.1], se_sword_clash:[-19.1,-9.5], se_katana_a:[-18.3,-6.6], se_katana_b:[-21.2,-9.3], se_big_slash:[-20.8,-8.3], se_kick:[-17.2,-6.9], se_swing_kick:[-15.8,-3.6], se_punch_heavy:[-18.9,-7.7], se_punch_high:[-16.4,-7.0], se_machdash:[-21.3,-6.9], se_step_in:[-22.0,-7.0], se_pushback:[-20.3,-9.2], se_rock_break:[-19.8,-5.9], se_wall_break:[-20.8,-7.0], se_collapse_b:[-33.8,-5.7], se_slowmo_end:[-26.6,-6.3], se_tremor:[-23.4,-7.4], se_aura:[-22.4,-10.2], se_gogogo:[-16.6,-7.2], se_bomb:[-22.7,-8.4], lb_song:[-12.6,-1.3], lb_sing:[-13.8,-5.1], lb_ult:[-13.8,-2.2], mc_gd_lock:[-19.1,-2.9], mc_gd_fly:[-24.6,-4.8], rf_world_revolving:[-13.5,0.2], vb_warmup:[-11.6,-3.0], vb_bumblebee:[-24.5,-7.5], vb_buzz:[-17.0,-6.0], vb_swarm:[-19.0,-6.4], vb_rush:[-17.3,-0.6], vb_sting:[-17.0,-3.0], xm_santa:[-18.4,0.1], xm_bells:[-22.5,-3.7],   /* 🐝 đo RMS trong trình duyệt (máy Windows không có tim-sound) — ước lượng gần đúng LUFS */ l2p_explode:[-8.0,1.6], l2p_tentacle:[-21.5,-1.0], l2p_chains:[-35.1,-17.7], l2p_chime:[-24.6,-17.8], l2p_whoosh:[-11.1,-1.2], l2p_sub:[-16.0,-1.5], l2p_shimmer:[-11.0,-1.3], l2p_riser:[-14.2,-1.8], l2p_rumble:[-18.3,-1.5], l2p_crack:[-18.0,-1.6], l2p_shatter:[-11.6,0.3], ep4_step1:[-27.2,-7.7], ep4_step2:[-28.6,-7.9], ep4_step3:[-26.0,-9.1], ep4_creak:[-26.2,-13.2], piano_megalovania:[-7.5,2.5], ep3_end_boom:[-15.8,-1.0], bc_suck:[-8.7,-0.2], bc_interstellar:[-13.1,-1.3], bc_bang:[-8.5,-0.1], ep3_kamui:[-13.7,-3.9], ep3_pain4:[-13.5,-2.7], fr_titan_roar:[-12.9,-1.9], ep3_shine:[-15.4,-2.5], ep3_glass:[-8.0,-1.3], ep3_charge:[-13.4,-0.8], ep3_quake:[-14.5,-1.8], ep3_titan:[-13.3,-2.3], ep3_explode:[-11.1,-1.9], ep3_chain:[-10.9,-2.7], pd_truck_crash:[-8.4,-0.7], azel_beat:[-11.0,-3.5], ep3_blip:[-32,-25.6], ep3_lava:[-27.5,-7.6], ep3_rock:[-22.2,-5.6], ep3_whoosh:[-15.0,-3.8], ep3_dark:[-17.7,-4.2], ep3_ratchet:[-19.3,-8.9], ep3_klunk:[-18.1,-2.6], ep3_arm:[-14.7,-1.3], ep3_hydraulic:[-20.8,-7.5], ep3_breath:[-18.0,-0.5], ep3_force:[-15.3,-3.4], ep3_choke:[-18.1,-2.3], ep3_boom:[-16.5,-1.0], id_split:[-19.6,-5.3], sa_spot_on:[-15.9,-1.7], sa_menacing:[-13.1,-2.7], sa_pathetic:[-12.3,-0.7], duo_win:[-17.0,-8.1], nj_sharingan:[-12.8,-2.9], pd_whimper:[-14.7,-5.0], pd_th_pan:[-14.4,-1.5], pd_th_slap:[-7.8,-1.1], az_salt:[-14.7,-4.1], duo_wrong:[-24.7,-11.5], duo_mibombo:[-9.7,-4.2], duo_eye_laser:[-15.0,-5.3], duo_big_laser:[-13.3,-4.7], duo_ice_break:[-22.7,-10.5], dl_shark_bite:[-17.7,-1.0], dl_vuc:[-11.6,-1.1], dl_vuc_xa:[-16.8,-1.1], dl_drip:[-13.7,-1.5], dl_giot:[-12.1,-3], duo_correct:[-21.5,-7.9], pd_pot:[-9.0,-0.8], pd_piano:[-16.2,-4.8], pd_slip:[-17.2,-10.9], pd_fall:[-24.4,-14.0], pain_theme:[-13.3,-1.5], ninja_kunai:[-17.2,-2.8], bx_whitebeard:[-18.1,-8.6], flower_jarona:[-15.2,-5.2], cine_haki:[-15.4,-5.2], cine_conq_haki:[-16.3,-6.5], cv_win:[-20.1,-3.8], cine_heavy_slow:[-7.2,0.3], cine_haki_hit:[-15.0,-1.0], cine_flesh:[-10.5,-0.3], cine_deep_impact:[-15.8,-4.0], cine_strongpunch:[-6.8,-1.4], zoro_blade:[-12.6,-2.8], cine_impact_jr1:[-15.2,-1.8], demon_roar1:[-13.0,-2.1], demon_roar2:[-12.8,-2.2], demon_roar3:[-12.8,-2.6], cine_drop:[-26.6,-17.5], cine_impact:[-22.9,-11.3], dn_theme:[-6.8,1.6], mw_gojo:[-20.8,-12.2], mw_gojo_travel:[-19.0,-11.0], mw_ryoiki_tenkai:[-22.3,-1.0], mw_muryokusho:[-20.2,-1.0], mw_murasaki:[-21.8,-1.0],   /* 🗣️ giọng VOICEVOX: đo BS.1770 bằng Node (Windows) */ ar_mini_die:[-17.2,-5.5], ar_clone:[-16.2,-3.7], ar_stone_on:[-14.2,-3.6], ar_stone_break:[-10.4,-0.8], eg_necro:[-12.4,-2.7], hm_stalker:[-15.0,-0.5], dp_happy:[-9.3,-0.4], ps_shinra:[-20.2,-8.2], dp_rain:[-17.1,-0.5], thunder_big:[-12.9,1.0], sa_phase1:[-18.8,-6.4], hm_crawl:[-23.0,-0.4], hm_claw1:[-14.4,0.2], hm_scared:[-2.7,3.5], hm_claw2:[-14.2,0.4], hm_musicbox:[-21.1,-5.9], eg_bgm:[-15.5,-2.2], br_tick:[-17.9,-5.7], br_boom:[-12.9,1.2], hl_choir:[-14.9,-4.2], hl_laser:[-10.8,-2.0], drv_train:[-14.1,-0.9], drv_bus:[-22.0,-12.0], ld_shout:[-16.4,-12.2], ld_stab:[-18.3,-12.2], ld_spray:[-21.9,-15.2], ar_music:[-14.5,0.6], ld_heal1:[-20.4,-10.3], ld_heal2:[-21.8,-11.8], ld_start:[-11.7,-0.1], ld_saw:[-11.1,-6.7], sm_schwing:[-8.5,4.1], sm_fin:[-10.1,-0.6], sm_nani:[-10.0,-2.8], sm_drip:[-30.1,-5.9], sm_slash:[-4.8,2.8], sm_parry:[-11.0,-2.0], sm_form:[-16.2,-5.5], sm_omae:[-12.2,-2.3], sc_motor:[-9.3,2.7], sc_gas:[-8.2,2.3], sc_drift:[-13.9,-4.4], dc_chain:[-14.9,-5.5], dc_rock:[-20.3,-7.0], dc_bell:[-19.5,-1.9], dc_rage:[-13.9,-5.8], clap_tele:[-9.0,-2.3], clap_cat:[-21.2,-3.7], gp_break:[-14.3,0.0], gp_souls:[-21.0,-9.1], gp_meow:[-11.1,-0.1], gp_evil_laugh:[-15.4,-0.9], cdg_grow:[-6.0,-0.2], mlem_freeze:[-14.7,0.5], guitar_bluebird:[-11.3,0.4], guitar_yousayrun:[-7.9,1.7], cn_ready:[-12.8,-1.5], cn_pan_hit:[-10.2,0.5], cn_cook:[-19.9,-2.5], ac_ufo_illuminati:[-14.8,-2.2], apple_bop:[-15.0,2.4], are_you_ready:[-27.1,-7.9], bat_grapple:[-25.7,-10.2], beluga_text:[-13.0,2.1], beluga_typing:[-28.4,1.0], bibilabu_sound:[-11.5,2.2], bk_clang:[-22.6,-13.1], blackhole:[-14.5,1.1], bongo_prep1:[-18.4,1.6], bongo_prep2:[-19.6,2.1], bongo_prep3:[-20.7,2.1], bongo_prep4:[-21.1,-1.8], bonk:[-15.9,-0.9], bow_shoot:[-21.8,-0.4], burn_loop:[-24.2,-8.6], calmdog_howl:[-11.7,2.4], capy_fuse:[-12.5,4.1], car_horn:[-13.8,-3.4], catvader_breathe:[-7.2,2.6], cheems_bongo:[-13.4,-1.5], chidorii:[-3.9,4.1], chillguy_kick:[-13.6,-2.4], chillguy_uppercut:[-23.0,-12.1], choose_your_champion:[-27.9,-8.3], commander_anthem:[-5.1,6.1], commander_solider_1:[-7.9,1.1], commander_solider_2:[-10.3,0.6], commander_solider_3:[-9.2,1.7], cm_why:[-16.5,-1.5], cm_ring:[-8.1,-2.1], cm_heart:[-23.6,-2.7], cm_siren:[-27.8,-18.5], cm_jet:[-18.0,-3.2], cm_minigun:[-6.0,0.0], cm_mortar:[-11.9,0.0], cm_boom:[-18.5,-3.5], cm_grenade:[-9.7,0.0],cough_meme:[-13.5,2.7], countdown_321:[-33.6,-15.6], creeper_explosion:[-13.7,3.4], cry_banana_cat:[-17.1,-5.1], cry_meow:[-13.4,-1.6], damdamdidi:[-10.4,2.6], dawae_run:[-12.1,1.7], dawae_run2:[-17.7,1.3], dawae_voice:[-7.2,1.9], death_break:[-19.2,-0.3], eating_minecraft:[-21.2,-3.9], fan_roulette:[-14.0,-1.2], fan_slot:[-8.6,2.8], fd_crackle:[-34.6,-1.5], fd_roar:[-16.4,-2.4], fight:[-12.8,2.4], fk_anthem:[-11.3,0.9], flower_transcend:[-13.6,0.0], flyingcat_laser:[-15.8,-6.1], flyingcat_theme:[-16.2,-3.0], fr_bite:[-9.2,1.6], fr_chew:[-29.5,-1.6], fr_dash:[-18.3,-5.8], fr_song:[-10.9,3.2], fr_thunder:[-12.3,3.3], gary_titan_roar:[-13.4,-1.9], gas_leak:[-10.4,-0.9], germancat_speech:[-10.3,-1.0], gigachad_roar:[-13.4,-1.9], guitar_aot:[-10.0,3.1], guitar_deltarune:[-15.8,-0.6], guitar_jojo:[-17.9,-5.0], guitar_s1:[-9.2,3.1], guitar_unravel:[-10.7,3.1], gunshot:[-14.5,-2.5], heal_one:[-21.0,-11.8], hecker_calc:[-32.5,-19.0], hecker_hit:[-13.6,-0.8], hit_heavy:[-15.6,-1.5], hit_light:[-17.5,2.5], hit_mid:[-15.9,0.3], holy_thunder:[-7.9,3.6], huh_sample:[-4.6,2.8], infdoge_bonk:[-12.7,3.0], kermit_pull:[-13.8,-2.5], kermit_wave_scream:[-11.8,-4.2], king_knight_hit:[-22.2,-4.4], king_knight_summon:[-17.1,-3.0], king_laser:[-9.7,0.5], ko:[-5.1,3.3], larry_eye:[-11.2,2.5], larry_hit:[-14.6,-2.1], larry_horn:[-13.2,3.8], larry_whisper:[-35.6,-19.9], larry_whisper2:[-22.3,-5.9], lightsaber_clash_06:[-17.3,-6.1], lightsaber_on:[-14.7,-3.0], lightsaber_whoosh_01:[-15.6,-5.6], loading_arrow_fly:[-18.0,-1.5], loading_sound:[-26.9,-17.9], marmot_scream:[-10.9,0.8], marmot_ssj:[-13.7,-0.7], marmot_scream_ssj:[-15.2,-2.1], maxwell_dance:[-18.2,-1.9], mc_sfx_craft:[-21.8,0.1], mc_sfx_laser:[-18.8,-7.4], mc_sfx_machinegun:[-15.2,-1.4], mc_sfx_missile:[-13.8,-0.0], mc_sfx_railgun:[-14.5,-2.5], mewing_song:[-12.7,-0.4], mewing_statue_break:[-20.2,-1.6], mf_laser:[-17.1,-11.1], mlem_lick:[-16.2,-1.7], mosquito_violin:[-18.0,-4.6], music_hit:[-10.2,0.0], naruto_intro:[-11.1,2.3], nein:[-9.2,-0.1], ninja_slash:[-13.6,-2.1], ninja_sub:[-12.5,-1.5], nyan_theme:[-12.4,0.6], oiia_remix:[-14.4,-1.0], pakistan_disappointed:[-16.3,-1.4], pewpew:[-14.1,1.3], piano_giorno:[-13.4,2.1], piano_rush:[-14.8,-1.7], piano_stilldre:[-17.6,0.3], piano_takeonme:[-10.1,3.5], piano_thousandmiles:[-15.8,-0.5], popcat:[-27.0,-9.9], punch2:[-11.1,-0.5], resensuken_sound:[-11.4,0.7], ricardo_music:[-21.7,-11.9], rickroll_song:[-16.8,-1.0], rt_podium_win:[-32.1,-22.2], sad_cat_cry:[-13.6,-2.8], sax_breath:[-25.3,-7.3], sax_song:[-19.6,-8.2], sc_laugh:[-8.3,3.6], sc_tasty:[-15.7,-1.5], sc_terror:[-8.5,2.5], sc_wing:[-21.7,-3.2], scareddog_ghost:[-15.7,-4.5], soul_steal:[-24.2,-10.0], scream_attack:[-17.0,-6.2], sd_howl:[-23.0,-11.3], smartguy_roll:[-8.6,1.4], snooze:[-19.0,-1.2], spell_1:[-11.4,-0.4], spell_2:[-13.8,-2.5], spidercat_hit:[-9.7,0.5], stalin_domain:[-13.2,-1.0], stalin_hammer_hit:[-10.2,-0.8], stalin_hammer_return:[-20.3,-7.1], stalin_sickle_hit:[-22.2,-4.4], sus_meeting:[-16.9,-5.1], sus_typing:[-28.1,-1.4], tf_chew:[-14.2,1.4], tf_gulp:[-16.8,2.6], tf_nightmare:[-14.7,-2.2], titan_roar:[-13.4,-1.9], tribe_1:[-18.4,1.6], tribe_2:[-20.6,1.6], tribe_3:[-23.9,-4.4], uia_remix_hiphop:[-4.7,5.5], uia_tele_dbz:[-8.5,0.6], uia_teleport:[-9.4,0.7], uiacat_spin:[-14.9,0.8], ultimate_charge_2:[-6.2,2.6], vamp_bat_fly:[-26.9,-7.5], lc_chomp:[-11.0,0.0], bx_bell:[-10.7,-2.5], ag_getoverhere:[-16.6,-1.3], cc_gulp:[-12.6,-1.0], cc_nom:[-31.3,-4.4], cc_bite:[-19.2,-4.0], sn_dream:[-18.1,-9.1], sn_heaven:[-7.1,-0.3], sn_laugh:[-9.8,-0.5], sn_fire:[-12.7,-1.7], sn_sizzle:[-18.6,-2.0], sn_splash:[-16.0,-5.1], sn_pop:[-16,-0.6], ny_boing:[-15.8,-4.4], bx_nostalgia:[-14.5,-0.8], lc_link:[-14.0,-5.0], vamp_bite1:[-16.6,-2.2], vamp_bite2:[-8.5,0.7], vine_boom:[-8.9,2.5], violin_1:[-11.1,-1.4], violin_2:[-5.8,3.2], violin_3:[-7.7,3.4], violin_4:[-10.1,2.7], violin_5:[-10.2,-0.3], violin_sad:[-15.0,0.3], wg_axe_whoosh:[-16.0,2.5], wg_blade_impact:[-22.2,-4.4], wg_blade_throw:[-17.6,-2.5], wg_chicken:[-14.9,2.6], wg_chicken_spawn:[-32.1,-22.2], wg_cow_moo:[-7.4,2.4], wg_dragon_impact:[-11.1,1.1], wg_dragon_roar:[-4.5,3.1], wg_jockey_hit:[-17.5,2.5], wg_think:[-17.0,-4.9], wg_tornado:[-13.2,1.5], wg_truck_horn:[-11.3,1.5], who_would_win:[-12.2,2.5], yuki_bounce:[-18.5,0.1], yuki_hit:[-16.0,-1.5], yw_attack:[-28.0,-10.0],   /* 🎬 Kenney + 効果音ラボ: đo BS.1770 bằng sonniss-index.js --mp3 (10/11) */ kn_punch_heavy:[-20.9,-1.0], kn_boom_low:[-18.4,-1.0], kn_explode_crunch:[-15.0,-1.0], kn_forcefield:[-11.4,-1.0], kn_laser_big:[-17.5,-1.0], se_super_hit:[-11.1,-1.0], se_impact_stop:[-10.7,-1.0], se_whoosh_fast:[-18.0,-1.0], se_slash:[-12.4,-1.0], se_charge:[-14.9,-1.0], se_big_explode:[-13.5,-1.0], se_shockwave:[-18.8,-1.0], se_quake:[-11.9,-1.0], se_collapse:[-16.2,-1.0], se_glass:[-14.9,-1.0], se_teleport:[-20.8,-1.0], se_beam:[-12.1,-1.0], sx_megalovania:[-9.6,-2.0], sx_blaster:[-14.5,-3.5], sx_dust:[-10.5,-0.4], gc_titan_morph:[-12.3,-1.8], gc_aot_theme:[-10.2,-1.0], gc_aot_rise:[-9.5,0.0], jy_q:[-17.1,-6.4], jy_tornado:[-11.9,-1.8], jy_wall:[-28.4,-17.2], jy_hasagi:[-8.2,-1.1], jy_omae_fast:[-12.3,-3.1], jy_sheath:[-9.5,0.0]};   // key: [LUFS gốc, đỉnh dBFS]
const SND_MUSIC=new Set(["hss_phonk", "piano_halloween", "sj_beat", "sj_beat_nho", "bj_goldenwind", "rr_song", "gc_aot1", "gc_aot2", "gc_aot3", "gc_aot4", "gc_aot5", "gc_aot6", "gc_aot7", "gc_aot8", "jy_koh", "jt_theme", "cb_pain_theme", "gf_bigshot", "kf_clip", "owl_newsoul", "gk_theme", "btc_god_bgm", "sx_megalovania", "bx_nostalgia", "lb_song", "rf_world_revolving", "vb_warmup", "vb_bumblebee", "piano_megalovania", "ep3_pain4", "azel_beat", "pain_theme", "ar_music", "sc_gas", "guitar_bluebird", "guitar_yousayrun", "guitar_aot", "guitar_s1", "guitar_deltarune", "guitar_unravel", "guitar_jojo", "piano_giorno", "piano_takeonme", "piano_rush", "piano_stilldre", "piano_thousandmiles", "violin_sad", "violin_1", "violin_2", "violin_3", "violin_4", "violin_5", "stalin_domain", "uia_remix_hiphop", "oiia_remix", "fr_song", "maxwell_dance", "flyingcat_theme", "nyan_theme", "damdamdidi", "commander_anthem", "tribe_1", "tribe_2", "tribe_3", "naruto_intro", "ricardo_music", "sax_song", "rickroll_song", "cough_meme", "mewing_song", "fk_anthem", "hm_musicbox", "eg_bgm", "gc_aot_theme","gc_aot_rise"]);
const SND_MUSIC_BOOST={ hss_phonk:1.4, sj_beat:1.4, sj_beat_nho:1.4, gc_aot4:1.6, gc_aot_theme:1.6 };   // 🎺 (anh 15/12 "nhạc phát to hẳn lên") nhạc AOT của Gigachad TO HƠN nhạc nền thường ~4 dB (vẫn qua bộ chặn đỉnh)
let _sndMusicEls=new Set();
function _sndMusicPlaying(){
  for(const e of _sndMusicEls){ if(e.ended){ _sndMusicEls.delete(e); continue; } if(!e.paused) return true; }
  return false;
}
function _sndNormGain(el){
  if(!SND_NORMALIZE || !el) return 1;
  const k=el._sndKey, m=k&&SND_LUFS[k];
  if(!m) return 1;
  let g=Math.pow(10,(SND_TARGET_LUFS-m[0])/20)*(SND_MUSIC_BOOST[k]||1);
  g=Math.max(0.05, Math.min(8, g));
  // nâng lên mà đỉnh sóng vượt -1 dBFS → cần bộ chặn đỉnh (limiter) để đủ độ to mà không vỡ tiếng
  el._sndLimit = (g>1 && m[1]+20*Math.log10(g) > -1);
  if(SND_MUSIC.has(k)){ _sndMusicEls.add(el); g=g/Math.max(0.05, el.volume||1); }   // nhạc nền: bằng nhau tuyệt đối
  else if(_sndMusicPlaying() && !SND_NO_DUCK.has(k)) g*=SND_SFX_DUCK;                                     // có nhạc nền → hiệu ứng còn 75%
  return g;
}
function _mixRoute(el){
  if(!el || el._routed) return;
  el._routed=true;
  try{ if(AC.state==='suspended') AC.resume(); _ensureMix(); const s=AC.createMediaElementSource(el); _auReg(el, s);
    const _ng=_sndNormGain(el);
    if(Math.abs(_ng-1)>0.01 || el._sndLimit) el._normNode=_sndConnect(s,_ng,el);
    else s.connect(_mixGain);
    el._srcNode=s; if(!el.loop) _cleanupAudioNode(el); }catch(e){}
}
// 🎚️ LẶN BỚT nhạc nền dài (Ricardo nhảy, Mechanic Cat chế tạo, Mewing, ho khói, v.v.) khi có bản KHÁC vừa bắt đầu phát cùng lúc —
// nhiều nhân vật cùng lúc (đặc biệt 4-Way Battle) dễ chồng nhiều tiếng "nhạc nền" nghe loạn. Gọi NGAY sau khi set el.loop=true; el.volume=<base>;
// và TRƯỚC _mixRoute()/play(). Chỉ lặn (nhân 0.6, không tắt hẳn) các bản ĐANG THẬT SỰ CHẠY (không paused/ended), không đụng vào bản vừa mới gọi.
let _bgMusicList = [];
function _registerBgMusic(el, baseVol){
  if(!el) return;
  _bgMusicList = _bgMusicList.filter(o=>o.el!==el && !o.el.paused && !o.el.ended);
  for(const o of _bgMusicList){ o.el.volume = Math.max(0.08, o.el.volume*0.6); }
  _bgMusicList.push({el});
  el.volume = baseVol;
}
// KHUẾCH ĐẠI vượt ngưỡng 1.0 qua gain node (loa to lên)
const WALL_SND_VOL=0.55, WALL_SND_GAP=12;   // 🧱 tiếng va tường: độ to · cách nhau tối thiểu 12 nhịp (0.2s) mỗi meme
const DEATH_BREAK_VOL=2.0;   // 🧱 (anh 04/12: "tăng tiếng lego vỡ lên, cho mọi người biết là có con thua") 1.2 → 2.0 (~+4.4 dB)
const _LOUD = { bat_grapple: 1.3, shc_scream_long: 2.2, shc_scream_med: 2.2, shc_scream_short: 2.2 };   // 🛡️ (anh 06/12) tiếng gào Shield Cat bị chìm giữa trận → to vượt chuẩn // hệ số > 1.0 cho tiếng cần to hơn max
function _playLoud(el, gainVal){
  try{ if(AC.state==='suspended') AC.resume(); _ensureMix(); if(!_mixGain) return false;
    const s=AC.createMediaElementSource(el); _auReg(el, s);
    const gn=_sndConnect(s, SND_MUSIC.has(el._sndKey) ? _sndNormGain(el) : gainVal*_sndNormGain(el), el);   // nhạc nền bỏ mức riêng, hiệu ứng giữ mức trộn
    el._routed=true; el._srcNode=s; el._gainNode=gn; if(!el.loop) _cleanupAudioNode(el); return true;
  }catch(e){ return false; }
}
// 🔇 MỌI tiếng DÀI (>3s) phát qua playSample đều được ghi sổ ở đây, để thoát ra menu / vào trận mới / bấm tạm dừng
// là tắt hoặc dừng được hết — trước đây mấy tiếng này phát xong là mất dấu, cứ thế kêu tiếp ngoài menu.
const LONG_SFX_MIN=3;            // giây
let _longSfx=new Set();
function _trackLongSfx(clip, key){
  try{
    const src=AUDIO_SAMPLES[key];
    const d=(src&&isFinite(src.duration))?src.duration:(isFinite(clip.duration)?clip.duration:0);
    if(d<LONG_SFX_MIN) return;
    _longSfx.add(clip);
    clip.addEventListener('ended', ()=>_longSfx.delete(clip), {once:true});
  }catch(e){}
}
function stopAllLongSfx(){
  for(const c of _longSfx){ try{ c.pause(); c.currentTime=0; }catch(e){} }
  _longSfx.clear();
}
function pauseAllLongSfx(on){
  for(const c of _longSfx){ try{ on ? c.pause() : c.play().catch(()=>{}); }catch(e){} }
}
const SND_NO_PITCH=new Set(['hss_phonk','hss_yeah','hss_light','hss_huss','hss_huss1','wd_zeep','wd_braam','wd_bell','wd_tie','germancat_speech','sj_beat','sj_beat_nho','sj_mog','sj_arise','bj_goldenwind','bj_dodo','cdv_fuse','uc_chill','uc_scratch','mk_dot','mk_dash','gc_aot1','gc_aot2','gc_aot3','gc_aot4','gc_aot5','gc_aot6','gc_aot7','gc_aot8','jy_koh','jy_sheath','gc_aot_theme','gc_aot_rise','jy_omae_fast','zoro_blade','jt_theme','jt_spcall','jt_yare','jt_oraora','jt_orafin','cb_chibaku','stv_steve','wz_ysnp','wz_explosion','wz_icast','stv_craft','stv_flint','stv_armor','stv_jockey','stv_pearl','wall_bump','bx_pu_charge','bx_pu_boom','btc_god_bgm','cm_why','marmot_scream_ssj','ep3_breath','ep3_choke','ep3_blip','sa_pathetic','duo_win','duo_correct','duo_wrong','duo_mibombo','dp_akatsuki','ps_shinra','dp_happy','sad_cat_cry','hm_stalker','mw_gojo','mw_gojo_travel','ar_clone','dc_rage','sm_omae','sm_nani','ld_stab','ld_shout','ld_heal1','ld_heal2','mw_ryoiki_tenkai','mw_muryokusho','mw_murasaki']);   // phát ĐÚNG tốc gốc, không biến điệu ±6%
// 🎲 (30/11) playSample rút 1 số Math.random (lệch cao độ) — trận có seed (sim.js / lab-video) mà BỚT 1 tiếng là xáo cả diễn biến sau đó.
//    Bỏ 1 tiếng cũ mà muốn trận y hệt (quay lại seed cũ) → gọi hàm này đúng chỗ đó để vẫn rút số như cũ.
function _sndRngKeep(key){ if(AUDIO_SAMPLES[key] && !SND_NO_PITCH.has(key)) Math.random(); }
function playSample(key, volume=1.0, duration=null, rateMul=1){
  if(nlHushUntil>0 && tick<nlHushUntil && !/^(nl_|ltv_)/.test(key)) return;   // 📺 Larry MUTE / tắt TV: cả sân im
  if(typeof cbHush!=='undefined' && cbHush && !cbSndOn) return;   // 🌑 Chibaku đã chấn: cả trận câm, chỉ còn tiếng của chiêu (js/chibaku.js _cbSnd)
  if(key==='punch2') return; // 🔇 tắt hết tiếng "uỵch" (đòn đánh/va chạm) theo yêu cầu — xoá dòng này để bật lại
  const a = AUDIO_SAMPLES[key];
  if(!a) return;
  if(typeof _rfSndVol==='function'){ volume=_rfSndVol(key,volume); if(volume<=0) return; }   // 👁️ Friend Raid
  try{
    const clone = a.cloneNode();
    clone.volume = Math.min(1, volume);
    clone.playbackRate = (SND_NO_PITCH.has(key) ? 1 : (0.94 + Math.random()*0.12)) * rateMul; // biến điệu pitch ±6% → đỡ lặp máy móc, nhân thêm rateMul nếu cần nhanh/chậm hẳn
    const _loudGain = volume>1 ? volume : _LOUD[key]; // volume>1 (vd 1.8) tự kích hoạt khuếch đại qua gain node, không cần khai báo riêng trong _LOUD
    if(_loudGain){ if(!_playLoud(clone,_loudGain)) _mixRoute(clone); } else _mixRoute(clone);
    clone.play().catch(()=>{});
    _trackLongSfx(clone, key);     // tiếng dài thì ghi sổ để còn tắt được lúc thoát trận / tạm dừng
    if(duration) setTimeout(()=>{ try{ clone.pause(); clone.currentTime=0; }catch(e){} _longSfx.delete(clone); }, duration*1000);
    return clone;
  } catch(e){}
}
// ===== ƯU TIÊN SOUND ULTIMATE: phát qua bus RIÊNG (không bị lặn theo _mixGain) + tự làm lặn tạm mọi sound khác trong lúc nó phát =====
let _priorityGain=null;
function _ensurePriorityGain(){
  if(_priorityGain) return;
  try{ _priorityGain=AC.createGain(); _priorityGain.gain.value=1; _priorityGain.connect(AC.destination); }catch(e){}
}
// 🛟 lưới an toàn: hết hạn lặn tiếng (và không đang im lặng kiểu Joninn) mà bus vẫn chưa về 1 → tự kéo về 1
let _duckEndMs=0, _mixSilent=false;
setInterval(()=>{ try{ if(!_mixGain || _mixSilent || performance.now()<_duckEndMs+150) return; const g=_mixGain.gain;
  if(g.value<0.98){ const now=AC.currentTime; g.cancelScheduledValues(now); g.setValueAtTime(g.value,now); g.linearRampToValueAtTime(1,now+0.1); } }catch(e){} }, 400);
function _duckMix(durSec){
  _ensureMix(); if(!_mixGain) return; _duckEndMs=Math.max(_duckEndMs, performance.now()+durSec*1000);
  try{
    const now=AC.currentTime, g=_mixGain.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(0.22, now+0.08); // lặn nhanh
    g.setValueAtTime(0.22, Math.max(now+0.08, now+durSec-0.2));
    g.linearRampToValueAtTime(1, now+durSec); // hồi dần về bình thường
  }catch(e){}
}
function playPrioritySample(key, volume=1.0, rateMul=1, duckSec=1){
  const a = AUDIO_SAMPLES[key];
  if(!a) return;
  try{
    _ensurePriorityGain();
    const clone=a.cloneNode();
    clone.volume=Math.min(1,volume);
    clone.playbackRate=SND_NO_PITCH.has(key)?rateMul:(0.94+Math.random()*0.12)*rateMul;   // giọng nói (SND_NO_PITCH) giữ đúng tốc gốc
    if(AC.state==='suspended') AC.resume();
    let _routed=false;
    if(_priorityGain){
      try{
        const s=AC.createMediaElementSource(clone);
        const gn=AC.createGain(); gn.gain.value=(volume>1?volume:1)*_sndNormGain(clone);   // 🎚️ chuẩn hoá âm lượng
        s.connect(gn); _auReg(clone, s, gn);
        if(clone._sndLimit){ const lim=AC.createDynamicsCompressor(); lim.threshold.value=-2; lim.knee.value=0; lim.ratio.value=20; lim.attack.value=0.002; lim.release.value=0.12; gn.connect(lim); lim.connect(_priorityGain); _auReg(clone, lim); }
        else gn.connect(_priorityGain);
        clone._routed=true; _routed=true; clone._srcNode=s; clone._gainNode=gn;
        if(!clone.loop) _cleanupAudioNode(clone);
      }catch(e){}
    }
    if(!_routed) _mixRoute(clone);
    clone.play().catch(()=>{});
    _duckMix(duckSec); // các sound khác lặn xuống tạm trong lúc sound ultimate này phát
  }catch(e){}
}

function playSound(type){
  if(AC.state==='suspended') AC.resume();
  const t=AC.currentTime;
  _ensureMix();
  const g=AC.createGain(); g.connect(_mixGain||AC.destination);
  setTimeout(()=>{ try{ g.disconnect(); }catch(e){} }, 4000);   // 🔌 tiếng tổng hợp ngắn: 4s sau gỡ nút khỏi bộ trộn (không thì mỗi lần gọi treo lại 1 gain)

  function osc(freq,type='square',dur=0.12,vol=0.18){
    const o=AC.createOscillator(); o.type=type;
    o.connect(g); o.frequency.setValueAtTime(freq,t);
    g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(0.001,t+dur);
    o.start(t); o.stop(t+dur);
  }
  function sweep(f1,f2,type='square',dur=0.15,vol=0.15){
    const o=AC.createOscillator(); o.type=type;
    o.connect(g); o.frequency.setValueAtTime(f1,t); o.frequency.linearRampToValueAtTime(f2,t+dur);
    g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(0.001,t+dur);
    o.start(t); o.stop(t+dur);
  }
  function noise(dur=0.1,vol=0.12){
    const buf=AC.createBuffer(1,AC.sampleRate*dur,AC.sampleRate);
    const d=buf.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
    const src=AC.createBufferSource(); src.buffer=buf;
    const f=AC.createBiquadFilter(); f.type='bandpass'; f.frequency.value=400;
    src.connect(f); f.connect(g);
    g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(0.001,t+dur);
    src.start(t); src.stop(t+dur);
  }

  const rv=Math.random();

  switch(type){
    case 'shoot':
      if(rv<0.33) sweep(700,280,'square',0.08,0.11);
      else if(rv<0.66) sweep(500,200,'sawtooth',0.1,0.1);
      else { osc(800,'square',0.03,0.1); sweep(600,100,'square',0.07,0.09); }
      break;
    case 'explode':
      playSample('vine_boom', 0.9);
      break;
    case 'bomb':  noise(0.35,0.22); sweep(120,40,'sawtooth',0.35,0.18); break;
    case 'dash':
      if(rv<0.5) sweep(200,500,'sawtooth',0.1,0.2);
      else sweep(150,600,'square',0.08,0.22);
      break;
    case 'vampire': sweep(300,150,'sine',0.18,0.14); osc(200,'sine',0.12,0.1); break;
    case 'tank':  noise(0.12,0.2); osc(80,'square',0.15,0.2); break;
    case 'hit':
      // Thicker hit — noise burst + pitched thud + high crack
      noise(0.12,0.08);
      if(rv<0.33){ sweep(300,80,'square',0.18,0.08); osc(120,'sine',0.15,0.06); }
      else if(rv<0.66){ sweep(250,60,'sawtooth',0.2,0.09); noise(0.08,0.05); }
      else { osc(200,'square',0.15,0.07); sweep(400,100,'square',0.12,0.08); }
      break;
    case 'ko':
      playSample('ko', 0.42);
      break;
    case 'huh':
      playSample('huh_sample', 0.9);
      break;
    case 'win': {
      const notes=[523,659,784,1047];
      notes.forEach((f,i)=>{ const o=AC.createOscillator(); o.type='square'; o.connect(g); o.frequency.setValueAtTime(f,t+i*0.12); g.gain.setValueAtTime(0.15,t+i*0.12); g.gain.exponentialRampToValueAtTime(0.001,t+i*0.12+0.18); o.start(t+i*0.12); o.stop(t+i*0.12+0.2); });
      break; }
    case 'fire':  sweep(300,150,'sawtooth',0.08,0.08); break;
    case 'punch':
      // Thicker punch — meaty thud
      noise(0.15,0.12);
      if(rv<0.33){ sweep(180,60,'sine',0.25,0.12); osc(100,'square',0.12,0.1); }
      else if(rv<0.66){ sweep(220,70,'sawtooth',0.22,0.14); noise(0.1,0.08); }
      else { osc(160,'square',0.2,0.1); sweep(300,80,'square',0.15,0.12); }
      break;
    case 'rage':  sweep(100,400,'sawtooth',0.3,0.25); osc(300,'square',0.15,0.2); break;
    case 'stun':  sweep(500,800,'sine',0.2,0.14); break;
    case 'disco': {
      // funky disco beat — bass + high hat + melody
      // bass thump
      const bass=AC.createOscillator(); bass.type='sine'; bass.connect(g);
      bass.frequency.setValueAtTime(80,t); bass.frequency.exponentialRampToValueAtTime(40,t+0.15);
      g.gain.setValueAtTime(0.3,t); g.gain.exponentialRampToValueAtTime(0.001,t+0.2);
      bass.start(t); bass.stop(t+0.2);
      // hi-hat
      [0.05,0.15,0.25,0.35].forEach(d=>{ noise(0.04,0.08); });
      // melody: funky 4-note riff
      [0,0.12,0.22,0.32].forEach((d,i)=>{
        const o=AC.createOscillator(); o.type='square'; o.connect(g);
        o.frequency.setValueAtTime([440,550,494,587][i],t+d);
        g.gain.setValueAtTime(0.12,t+d); g.gain.exponentialRampToValueAtTime(0.001,t+d+0.1);
        o.start(t+d); o.stop(t+d+0.12);
      });
      break; }
    case 'intro_drum': {
      noise(0.15,0.25);
      const bd=AC.createOscillator(); bd.type='sine'; bd.connect(g);
      bd.frequency.setValueAtTime(150,t); bd.frequency.exponentialRampToValueAtTime(40,t+0.15);
      g.gain.setValueAtTime(0.3,t); g.gain.exponentialRampToValueAtTime(0.001,t+0.18);
      bd.start(t); bd.stop(t+0.2);
      break; }
    case 'intro_vs': {
      noise(0.08,0.3);
      [0,0.05,0.12].forEach((d,i)=>{ const o=AC.createOscillator(); o.type='sawtooth'; o.connect(g); o.frequency.setValueAtTime([80,120,200][i],t+d); g.gain.setValueAtTime(0.25,t+d); g.gain.exponentialRampToValueAtTime(0.001,t+d+0.2); o.start(t+d); o.stop(t+d+0.22); });
      sweep(200,900,'square',0.28,0.18);
      break; }
    case 'intro_whoosh': {
      sweep(80,400,'sawtooth',0.2,0.15);
      sweep(100,600,'sine',0.15,0.1);
      break; }
    case 'disco_beat': {
      // hi-hat + light bass tick
      noise(0.03,0.06);
      const hh=AC.createOscillator(); hh.type='square'; hh.connect(g);
      hh.frequency.setValueAtTime(60,t);
      g.gain.setValueAtTime(0.08,t); g.gain.exponentialRampToValueAtTime(0.001,t+0.06);
      hh.start(t); hh.stop(t+0.07);
      break; }
    case 'fight': {
      // MP3 sample + synthesis impact layer
      playSample('fight', 1.0);
      // add synthesis punch underneath
      noise(0.06,0.3);
      sweep(100,400,'sawtooth',0.15,0.2);
      break; }
  }
}
