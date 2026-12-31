
// ===================== ROSTER (localStorage) =====================
let roster = [];
// ⚠️ Lọc bỏ mục TẠM của Fan Battle (và cọc gỗ cũ) trước khi lưu: chúng do code tự dựng lúc vào trận,
// lưu xuống kho thì mỗi lần chơi lại đẻ thêm một mục rác trong danh sách nhân vật.
function saveRoster(){
  try{ storeSet('cbs_roster', JSON.stringify(roster.filter(c=>c && c.id!=='fan_char' && c.id!=='spotlight_dummy'))); }catch(e){}
}
function loadRoster(){
  try{
    const raw = storeGet('cbs_roster');
    if(raw){ roster = JSON.parse(raw); }
  }catch(e){}
  if(!roster.length){
    roster = [
{ id:'c5',  name:'Huh Cat',      charKey:'huhcat',      avatarUrl:null, idleAnim:'bounce' },
      { id:'c6',  name:'Pop Cat',      charKey:'popcat',      avatarUrl:null, idleAnim:'bounce' },
      { id:'c8',  name:'Ricardo Milos',charKey:'ricardo',     avatarUrl:null, idleAnim:'bounce' },
      { id:'c9',  name:'Doge',         charKey:'doge',        avatarUrl:null, idleAnim:'bounce' },
      { id:'c11', name:'Adolf Catler', charKey:'feuerkatze',  avatarUrl:null, idleAnim:'bounce' },
      { id:'c13', name:'German Cat',   charKey:'germancat',   avatarUrl:null, idleAnim:'bounce' },
      { id:'c14', name:'U I A Cat',    charKey:'uiacat',      avatarUrl:UIACAT_AVATAR_IMG.src, idleAnim:'bounce' },
      { id:'c15', name:'Beluga',       charKey:'beluga',      avatarUrl:null, idleAnim:'bounce' },
      { id:'c16', name:'Scream Cat',   charKey:'screamcat',   avatarUrl:null, idleAnim:'bounce' },
      { id:'c17', name:'The Void',     charKey:'thevoid',     avatarUrl:null, idleAnim:'bounce' },
      { id:'c18', name:'Banana Cat',   charKey:'bananacat',   avatarUrl:null, idleAnim:'bounce' },
      { id:'c19', name:'SUS Cat',      charKey:'suscat',      avatarUrl:null, idleAnim:'bounce' },
      { id:'c20', name:'Nyan Cat',     charKey:'nyancat',     avatarUrl:null, idleAnim:'bounce' },
      { id:'c21', name:'Loooong Cat',  charKey:'loooongcat',  avatarUrl:null, idleAnim:'bounce' },
      { id:'c22', name:'Flying Cat',   charKey:'flyingcat',   avatarUrl:null, idleAnim:'bounce' },
      { id:'c24', name:'Snooze Cat',   charKey:'snoozecat',   avatarUrl:null, idleAnim:'bounce' },
      { id:'c25', name:'Depressed Cat',charKey:'depressedcat',avatarUrl:null, idleAnim:'bounce' },
      { id:'c26', name:'Driver Cat',   charKey:'drivercat',   avatarUrl:null, idleAnim:'bounce' },
      { id:'c27', name:'Knife Cat',    charKey:'knifecat',    avatarUrl:null, idleAnim:'bounce' },
      { id:'c28', name:'Holy Cat',     charKey:'holycat',     avatarUrl:null, idleAnim:'bounce' },
      { id:'c29', name:'Hecker Cat',   charKey:'hecker',      avatarUrl:null, idleAnim:'bounce' },
      { id:'c30', name:'Commander Cat',charKey:'commandercat',avatarUrl:null, idleAnim:'bounce' },
      { id:'c31', name:'Bat Cat',      charKey:'batcat',      avatarUrl:null, idleAnim:'bounce' },
      { id:'c32', name:'Evil Larry',   charKey:'evillarry',   avatarUrl:null, idleAnim:'bounce' },
      { id:'c33', name:'Piano Cat',    charKey:'pianocat',    avatarUrl:null, idleAnim:'bounce' },
      { id:'c34', name:'Grumpy Cat',   charKey:'grumpycat',   avatarUrl:null, idleAnim:'bounce' },
      { id:'c35', name:'Catvader',     charKey:'catvader',    avatarUrl:null, idleAnim:'bounce' },
      { id:'c36', name:'Bibilabu',     charKey:'bibilabu',    avatarUrl:null, idleAnim:'bounce' },
      { id:'c37', name:'Apple Cat',    charKey:'applecat',    avatarUrl:null, idleAnim:'bounce' },
      { id:'c38', name:'Cheems',       charKey:'cheems',      avatarUrl:null, idleAnim:'bounce' },
      { id:'c39', name:'Maxwell - The Cat', charKey:'maxwell', avatarUrl:null, idleAnim:'bounce' },
      { id:'c40', name:'Yelling Women',charKey:'yellingwomen',avatarUrl:null, idleAnim:'bounce' },
      { id:'c41', name:'Pakistan Guy', charKey:'pakistanguy', avatarUrl:null, idleAnim:'bounce' },
      { id:'c42', name:'King Cheems',  charKey:'kingcheems',  avatarUrl:null, idleAnim:'bounce' },
      { id:'c43', name:'Kermit the Frog', charKey:'kermit',   avatarUrl:null, idleAnim:'bounce' },
      { id:'c44', name:'Cough Cat',    charKey:'coughcat',    avatarUrl:null, idleAnim:'bounce' },
      { id:'c45', name:'Spider Cat',   charKey:'spidercat',   avatarUrl:null, idleAnim:'bounce' },
      { id:'c46', name:'Flower Cat - The Transcendent One', charKey:'flowercat', avatarUrl:null, idleAnim:'bounce' },
      { id:'c47', name:'Loading Cat',  charKey:'loadingcat',  avatarUrl:null, idleAnim:'bounce' },
      { id:'c48', name:'Capybara',     charKey:'capybara',    avatarUrl:null, idleAnim:'bounce' },
      { id:'c49', name:'Mechanic Cat', charKey:'mechaniccat', avatarUrl:null, idleAnim:'bounce' },
      { id:'c50', name:'Rubik Cat',    charKey:'rubikcat',    avatarUrl:null, idleAnim:'bounce' },
      { id:'c51', name:'Mewing Cat - Never Skip Mewing Day',   charKey:'mewingcat',   avatarUrl:null, idleAnim:'bounce' },
      { id:'c52', name:'Smart Guy',    charKey:'smartguy',    avatarUrl:null, idleAnim:'bounce' },
      { id:'c53', name:'Mr. Folk', charKey:'aliencat', avatarUrl:ALIENCAT_AVATAR_IMG.src, idleAnim:'bounce' },
      { id:'c54', name:'Wet Cat',   charKey:'wetcat',   avatarUrl:null, idleAnim:'bounce' },
      { id:'c55', name:'Chill Guy', charKey:'chillguy', avatarUrl:CHILLGUY_AVATAR_IMG.src, idleAnim:'bounce' },
      { id:'c56', name:'Gary',      charKey:'gary',     avatarUrl:null, idleAnim:'bounce' },
      { id:'c57', name:'Electric Guitar Cat', charKey:'electricguitarcat', avatarUrl:null, idleAnim:'bounce' },
      { id:'c58', name:'Scared Dog', charKey:'scareddog', avatarUrl:null, idleAnim:'bounce' },
      { id:'c59', name:'Calm Dog', charKey:'calmdog', avatarUrl:null, idleAnim:'bounce' },
      { id:'c60', name:'Crying Cat Team', charKey:'cryingcat', avatarUrl:null, idleAnim:'bounce' },
      { id:'c61', name:'Infinity Doge', charKey:'infinitydoge', avatarUrl:null, idleAnim:'bounce' },
      { id:'c62', name:'Violin Mosquito', charKey:'mosquitoviolin', avatarUrl:null, idleAnim:'bounce' },
      { id:'c63', name:'Slap Cat', charKey:'slapcat', avatarUrl:null, idleAnim:'bounce' },
      { id:'c64', name:'Yuki - The Round One', charKey:'yuki', avatarUrl:null, idleAnim:'bounce' },
      { id:'c65', name:'Boxing Cat', charKey:'boxingcat', avatarUrl:'assets/avatars/boxingcat/avatarUrl.webp', idleAnim:'bounce' },
    ];
  }
  roster = roster.filter(c=>c.charKey!=='droolcat' && c.charKey!=='williamdafoe');   // 😱 William Dafoe đã bị xoá khỏi game   // 💦 Drooling Cat đã GỘP vào Pop Cat → xoá ô cũ khỏi kho
  // (đã bỏ bước đổi 'droolingcat' → 'wetcat' trên roster đã lưu: giờ Drooling Cat là nhân vật RIÊNG, nhận lại skill vũng dãi cũ của Wet Cat)
  roster.forEach(c=>{ if(c.charKey==='samuraicheems' && ['Samurai Cheems','Joninn Cheems','Jonin Cheems'].includes(c.name)) c.name='Samurai Cheems - The Exiled'; });   // ⚔️ (anh 15/12) Joninn Cheems → Samurai Cheems - The Exiled (roster đã lưu vẫn giữ tên cũ)
  roster.forEach(c=>{ if(c.charKey==='husscat' && c.name==='Huss Cat') c.name='Huss Huss Huss Cat'; });   // 🏋️ anh đặt tên 31/12
  roster.forEach(c=>{ if(c.charKey==='gigachadcat' && c.name==='Gigachad Cat') c.name='Gigacat'; });   // 😼 anh đổi tên Gigachad Cat → Gigacat (26/11) — roster đã lưu vẫn giữ tên cũ
  roster.forEach(c=>{ if(c.charKey==='mewingcat' && c.name==='Mewing Cat') c.name='Mewing Cat - Never Skip Mewing Day'; });   // 😤 thêm hậu tố vào tên Mewing Cat (roster đã lưu vẫn giữ tên cũ)
  roster.forEach(c=>{ if(c.charKey==='saiyanmarmot' && c.name==='Saiyan Marmot') c.name='Scream Marmot - The Last Saiyan'; });   // 🦫 đổi tên + biệt danh dưới tên (anh dặn 31/10)
  roster.forEach(c=>{ if(c.charKey==='mosquitoviolin' && c.name==='Mosquito Violin') c.name='Violin Mosquito'; if(c.charKey==='violinbee' && c.name==='Violin Bee') c.name='Violin Bumblebee'; if(c.charKey==='droolingcat' && c.name==='Drooling Cat') c.name='Drooling Cats'; });   // 🤤🤤 Drooling Cats: ảnh có 2 con (anh dặn 10/11)   // 🎻 2 meme violin: chữ Violin đứng đầu (anh dặn 4/11)
  roster.forEach(c=>{ if(c.charKey==='supremearbiter' && (c.name==='The Supreme Arbiter' || c.name==='Supreme Cat')) c.name='Supreme Cat - The One Cat Above All'; });   // 😼 đổi tên The Supreme Arbiter → Supreme Cat, thêm biệt danh dưới tên (anh dặn 30/10)
  // 🐈‍⬛ Loading Cat đổi ẢNH MỚI (mèo đen trắng, user gửi): ép MỌI roster đã lưu dùng ảnh mới + xoá ảnh cũ (kể cả ảnh tự upload,
  //    ảnh pose "Đang Loading") — chạy 1 lần (cờ cbs_lc_av2), sau đó user tự đổi ảnh thì giữ nguyên
  // 🐱🐱 Drooling Cat đổi sang ảnh 2 con mèo (user gửi): ép roster đã lưu dùng ảnh mới — chạy 1 lần (cờ cbs_dl_av2)
  { let _d=null; try{ _d=localStorage.getItem('cbs_dl_av2'); }catch(e){} if(!_d){ let _ch=false; roster.forEach(c=>{ if(c.charKey==='droolingcat'){ c.avatarUrl='assets/avatars/droolingcat/avatarUrl.webp'; _ch=true; } }); if(_ch){ try{ storeSet('cbs_roster', JSON.stringify(roster)); }catch(e){} } try{ localStorage.setItem('cbs_dl_av2','1'); }catch(e){} } }
  { let _lcDone=null; try{ _lcDone=localStorage.getItem('cbs_lc_av2'); }catch(e){}
    if(!_lcDone){ let _ch=false;
      roster.forEach(c=>{ if(c.charKey==='loadingcat'){ c.avatarUrl='assets/avatars/loadingcat/avatar_v2.webp';
        for(const _k of ['attackAvatarUrl','attackAvatarUrlGrid','introAvatarUrl','introAvatarUrlGrid']) c[_k]=null; _ch=true; } });
      if(_ch){ try{ storeSet('cbs_roster', JSON.stringify(roster)); }catch(e){} }
      try{ localStorage.setItem('cbs_lc_av2','1'); }catch(e){} } }   // ⚔️ đổi tên Samurai Cheems → Joninn Cheems (roster đã lưu vẫn giữ tên cũ)
  // 🆕 roster đã lưu từ TRƯỚC khi thêm nhân vật mới (đoạn seed ở trên chỉ chạy nếu roster CHƯA từng lưu) —
  // bổ sung ngay những charKey còn thiếu, không đụng gì tới các nhân vật/avatar đã lưu trước đó
  // ⚠️ Gigachad CHƯA có ảnh mặc định (chưa có nguồn ảnh phù hợp) — dùng emoji 🗿 tạm thời, người dùng tự upload
  // qua màn Add Character khi có ảnh (avatar chính + ảnh "Gigachad To" ở ô Khung 1, xem POSE_SLOT_DEFS.gigachad).
  const _FE_SLOTS={facing:'right', ...Object.fromEntries(['skill1','skill2','skill3','skill4','skill5','rage','rageAttack'].map(n=>[n+'AvatarUrl','assets/avatars/friend/'+n+'AvatarUrl.webp']))};   // 👁️ Friend Eldritch: chung ảnh Friend
  const _mcDefaultAvatars={ husscat:'assets/avatars/husscat/avatarUrl.webp', willemdafoe:'assets/avatars/willemdafoe/avatarUrl.webp', sungjinchad:'assets/avatars/sungjinchad/avatarUrl.webp', lasercat:'assets/avatars/lasercat/avatarUrl.webp', crazedbattlecat:'assets/avatars/crazedbattlecat/avatarUrl.webp', crazydavecat:'assets/avatars/crazydavecat/avatarUrl.webp', unchillguy:'assets/avatars/unchillguy/avatarUrl.webp', robbierotten:'assets/avatars/robbierotten/avatarUrl.webp', mitten:'assets/avatars/mitten/avatarUrl.webp', floppa:'assets/avatars/floppa/avatarUrl.webp', jotarocat:'assets/avatars/jotarocat/avatarUrl.webp', chiyochichi:'assets/avatars/chiyochichi/avatarUrl.webp', wizardcat:'assets/avatars/wizardcat/avatarUrl.webp', normallarry:'assets/avatars/normallarry/avatarUrl.webp', shieldcat:'assets/avatars/shieldcat/avatarUrl.webp', steve:'assets/avatars/steve/avatarUrl.webp', bruceleecat:'assets/avatars/bruceleecat/avatarUrl.webp', gigachadcat:'assets/avatars/gigachadcat/avatarUrl.webp', summonercat:'assets/avatars/summonercat/avatarUrl.webp', meowl:'assets/avatars/meowl/avatarUrl.webp', battlecat:'assets/avatars/battlecat/avatarUrl.webp', catexe:'assets/avatars/catexe/avatarUrl.webp', sans:'assets/avatars/sans/avatarUrl.webp', angrycat:'assets/avatars/angrycat/avatarUrl.webp', crunchycat:'assets/avatars/crunchycat/avatarUrl.webp', friendeldritch:'assets/avatars/friend/avatarUrl.webp', lebronsunshine:'assets/avatars/lebronsunshine/avatarUrl.webp', droolingcat: 'assets/avatars/droolingcat/avatarUrl.webp', boxingcat: 'assets/avatars/boxingcat/avatarUrl.webp', duolingo: 'assets/avatars/duolingo/avatarUrl.webp', azel: 'assets/avatars/azel/avatarUrl.webp', ninjacat: 'assets/avatars/ninjacat/avatarUrl.webp', saiyanmarmot: 'assets/avatars/saiyanmarmot/avatarUrl.png', breadcat: 'assets/avatars/breadcat/avatarUrl.png', violinbee: 'assets/avatars/violinbee/avatarUrl.png', poordog: 'assets/avatars/poordog/avatarUrl.webp', morsecat: 'assets/avatars/morsecat/avatarUrl.webp', supremearbiter: 'assets/avatars/supremearbiter/avatarUrl.webp', scaredhamster: 'assets/avatars/scaredhamster/avatarUrl.webp', evilgary: GP_EVIL_IMG.src, doorbellchud: DC_FR[0].src, alottadameguy: LD_FR[0].src, arabiccat: AR_FR[0].src, rickroll: RICKROLL_AVATAR_IMG.src, aliencat: ALIENCAT_AVATAR_IMG.src, chillguy: CHILLGUY_AVATAR_IMG.src, uiacat: UIACAT_AVATAR_IMG.src };
  // ⚙️ QUÉT TỰ ĐỘNG toàn bộ CHAR_DEFS thay vì liệt kê tay từng charKey — trước đây danh sách này hardcode
  // (['aliencat','wetcat','chillguy','gary','electricguitarcat']) nên MỖI LẦN thêm nhân vật mới mà quên cập nhật
  // là người đã có roster lưu sẵn sẽ KHÔNG thấy nhân vật đó xuất hiện. Giờ chỉ cần khai báo trong CHAR_DEFS là
  // tự vào roster + menu chọn, không phải sửa thêm chỗ nào.
  // Loại trừ 'trainingdummy': cọc gỗ nội bộ, cố ý KHÔNG nằm trong roster người chơi chọn.
  // Loại thêm 'fanchar': nhân vật của người bình luận CHỈ sống trong Fan Battle, không nằm trong roster chung.
  Object.keys(CHAR_DEFS).filter(k=>k!=='trainingdummy' && k!=='fanchar').forEach(k=>{
    const _existing=roster.find(c=>c.charKey===k);
    if(!_existing){
      const d=CHAR_DEFS[k];
      roster.push({ id:'c_'+k, name:d.defaultName, charKey:k, avatarUrl:_mcDefaultAvatars[k]||null, idleAnim:'bounce', ...(k==='evilgary'?{facing:'left'}:{}), ...(k==='friendeldritch'?_FE_SLOTS:{}) });   // ảnh Evil Gary quay mặt TRÁI
    } else if(!_existing.avatarUrl && _mcDefaultAvatars[k]){
      // roster đã có sẵn charKey này từ TRƯỚC lúc có avatar mặc định (vd đã thêm 'aliencat' ở phiên trước nhưng chưa có ảnh) — bổ sung ảnh ngay, không đụng gì khác đã lưu
      _existing.avatarUrl=_mcDefaultAvatars[k];
    }
  });
}
// loadRoster() — dời vào _boot() (chờ IndexedDB nạp xong)

let picks = [null, null]; // roster index for P1, P2

// ===================== ROSTER UI =====================
const MEME_CHARS  = ['huhcat','popcat','ricardo','doge','feuerkatze',
  'germancat','uiacat','beluga','screamcat','thevoid','bananacat','suscat',
  'nyancat','loooongcat','flyingcat','snoozecat','depressedcat','drivercat','pianocat','grumpycat','boxingcat'];
function charGroup(charKey){ return 'meme'; }

function renderRoster(){
  const gridMeme  = document.getElementById('rosterGridMeme');
  gridMeme.innerHTML  = '';

  roster.forEach((char, idx) => {
    // cọc gỗ + nhân vật Fan Battle là NỘI BỘ: không hiện trong lưới chọn của 1vs1
    if(char.charKey==='trainingdummy' || char.charKey==='fanchar') return;
    const def = CHAR_DEFS[char.charKey] || CHAR_DEFS.huhcat;
    const tile = document.createElement('div');
    tile.className = 'char-tile';
    if(picks[0]===idx) tile.classList.add('picked-p1');
    if(picks[1]===idx) tile.classList.add('picked-p2');

    // pick badges
    if(picks[0]===idx){ const b=document.createElement('div'); b.className='tile-pick-badge badge-p1'; b.textContent='P1'; tile.appendChild(b); }
    if(picks[1]===idx){ const b=document.createElement('div'); b.className='tile-pick-badge badge-p2'; b.textContent='P2'; tile.appendChild(b); }

    // delete btn
    const del = document.createElement('button');
    del.className = 'tile-delete'; del.textContent = '✕';
    del.onclick = (e) => { e.stopPropagation(); deleteChar(idx); };
    tile.appendChild(del);

    // edit btn
    const edit = document.createElement('button');
    edit.className = 'tile-delete';
    edit.style.cssText = 'left:auto;right:24px;color:#aaa;background:rgba(0,0,0,0.5);';
    edit.textContent = '✏️';
    edit.onclick = (e) => { e.stopPropagation(); openEditModal(idx); };
    tile.appendChild(edit);

    // avatar
    const av = document.createElement('div');
    av.className = 'tile-avatar';
    if(char.avatarUrl){ const img=document.createElement('img'); img.src=(window.ASSETS?ASSETS.thumb(char.avatarUrl):char.avatarUrl); av.appendChild(img); }   // 🖼️ ô chọn: ảnh thu nhỏ
    else { av.textContent = def.emoji; }
    tile.appendChild(av);

    const nm = document.createElement('div'); nm.className='tile-name'; nm.textContent=char.name; tile.appendChild(nm);
    const tp = document.createElement('div'); tp.className='tile-type'; tp.textContent=def.emoji+' '+def.key; tile.appendChild(tp);

    tile.onclick = () => pickChar(idx);

    gridMeme.appendChild(tile);
  });

  // Add new character tile
  const add = document.createElement('div');
  add.className = 'char-tile add-tile';
  add.innerHTML = '<div style="font-size:24px;margin-bottom:4px">➕</div><div style="font-size:0.65rem">New</div>';
  add.onclick = () => openAddModal('meme');
  gridMeme.appendChild(add);
}

function pickChar(idx){
  // 🔁 bấm LẠI đúng nhân vật đang chọn → GỠ nó ra (bỏ chọn), không phải chọn thêm lần nữa
  if(picks[0]===idx){ clearPick(0); renderRoster();
    const _b=document.getElementById('btnFight'); if(_b) _b.classList.remove('ready'); return; }
  if(picks[1]===idx){ clearPick(1); renderRoster();
    const _b=document.getElementById('btnFight'); if(_b) _b.classList.remove('ready'); return; }
  // sequential: fill P1 first, then P2, then cycle back to P1
  if(picks[0]===null){ picks[0]=idx; }
  else if(picks[1]===null){ picks[1]=idx; }
  else { picks[0]=idx; } // both filled, restart from P1
  updatePickBar(0); updatePickBar(1);
  renderRoster();
  const btn = document.getElementById('btnFight');
  if(picks[0]!==null && picks[1]!==null){ btn.classList.add('ready'); }
  else { btn.classList.remove('ready'); }
}

function clearPick(slot){
  picks[slot]=null;
  const bar=document.getElementById('pickBar'+slot);
  bar.classList.remove('has-pick');
  document.getElementById('pickAvatar'+slot).innerHTML=`<span id="pickEmoji${slot}">❓</span>`;
  document.getElementById('pickName'+slot).textContent='— not selected —';
  document.getElementById('pickType'+slot).textContent='';
  _selSideRender(slot);
  renderRoster();
  document.getElementById('btnFight').classList.remove('ready');
}

// 📖 BẢNG MÔ TẢ 2 BÊN màn chọn 1vs1: trái = P1, phải = P2 — avatar to (viền trắng như trong trận, quầng màu đội, nhún nhẹ,
//    quay mặt vào giữa) + tên + info ngắn + mô tả skill. Màn hình hẹp / điện thoại thì ẩn (xem css .sel-side).
function _selSideRender(slot){
  const el=document.getElementById('selSide'+slot); if(!el) return;
  const idx=picks[slot]; if(idx===null || !roster[idx]){ el.classList.remove('show'); el.innerHTML=''; return; }
  const ch=roster[idx], k=ch.charKey, def=CHAR_DEFS[k]||CHAR_DEFS.huhcat;
  const facesLeft=(k==='morsecat'||k==='ninjacat'||k==='poordog'||k==='saiyanmarmot'||k==='breadcat'||k==='gigachadcat'||ch.facing==='left'), flip=slot===0?facesLeft:!facesLeft;   // P1 nhìn sang PHẢI, P2 nhìn sang TRÁI
  const esc=t=>String(t||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const av=ch.avatarUrl?`<div class="sel-av-flip" style="transform:scaleX(${flip?-1:1})"><img src="${esc(ch.avatarUrl)}" alt=""></div>`:`<div class="sel-av-emoji">${def.emoji}</div>`;
  el.innerHTML=`<div class="sel-side-tag">${slot===0?'🔵 PLAYER 1':'🔴 PLAYER 2'}</div><div class="sel-av">${av}</div>
    <div class="sel-name">${esc(ch.name)}</div>${CHAR_BLURB_SHORT[k]?`<div class="sel-short">“${esc(CHAR_BLURB_SHORT[k])}”</div>`:''}
    <div class="sel-skill-h">SKILL</div><div class="sel-skill">${esc((CHAR_DEFS[k]&&CHAR_DEFS[k].skill)||CHAR_BLURB[k]||CHAR_BLURB._default||'')}</div>`;
  el.classList.add('show'); }
function updatePickBar(slot){
  const idx = picks[slot];
  if(idx===null) return;
  const char = roster[idx];
  const def = CHAR_DEFS[char.charKey] || CHAR_DEFS.huhcat;
  const bar = document.getElementById('pickBar'+slot);
  bar.classList.add('has-pick');
  const avWrap = document.getElementById('pickAvatar'+slot);
  avWrap.innerHTML = '';
  if(char.avatarUrl){ const img=document.createElement('img'); img.src=char.avatarUrl; avWrap.appendChild(img); }
  else { avWrap.textContent = def.emoji; }
  document.getElementById('pickName'+slot).textContent = char.name;
  document.getElementById('pickType'+slot).textContent = def.emoji + ' ' + def.key;
  _selSideRender(slot);
}

function deleteChar(idx){
  if(window.PLAY_ONLY) return;   // 🔒 bản online chỉ để chơi
  const _nm=(roster[idx] && roster[idx].name) ? roster[idx].name : 'this character';
  if(!confirm('Xoá "'+_nm+'"? (lần 1/2)')) return;
  if(!confirm('Chắc chắn xoá "'+_nm+'"? Không hoàn tác được đâu. (lần 2/2)')) return;
  roster.splice(idx,1);
  if(picks[0]===idx) picks[0]=null;
  if(picks[1]===idx) picks[1]=null;
  if(picks[0]>idx) picks[0]--;
  if(picks[1]>idx) picks[1]--;
  saveRoster(); renderRoster();
  const btn=document.getElementById('btnFight');
  if(picks[0]===null||picks[1]===null) btn.classList.remove('ready');
}

// renderRoster() — dời vào _boot()

// ===================== ADD CHAR MODAL =====================
let modalAvatarUrl = null;
let modalAvatarTouched = false;

// Các ô ảnh hành động/biến thân lưu theo field name (động theo nhân vật)
let modalSlots = {};        // field -> dataURL | null
let modalSlotsTouched = {}; // field -> bool
let modalSlotGrids = {};    // field -> "cols x rows" khi ảnh của ô đó là sprite-sheet chuyển từ GIF (đánh thường/skill... dùng GIF động)
let modalVfxGrid = '';      // lưới sprite-sheet VFX, vd "4x4" (trống = dải ngang)

// Định nghĩa ô ảnh skill theo từng nhân vật.
// field = tên thuộc tính lưu trên roster (cũng là khóa ảnh dùng trong trận)
const POSE_SLOT_DEFS = {
  crazydavecat: [],   // 🍳 cây vẽ từ CDV_PLANTS (js/crazydavecat.js)
  crazedbattlecat: [],   // ⏱️ js/crazedbattlecat.js
  unchillguy: [],   // 🐺 khung dựng sẵn UC_* (js/unchillguy.js)
  mitten: [],   // ♟️ ảnh dựng sẵn MT_IDLE / MT_GM (js/mitten.js)
  lasercat: [],   // 🔴 ảnh dựng sẵn LZ_IDLE, mắt sáng bằng code (js/lasercat.js)
  husscat: [],   // 🏋️ khung HS_IMG (js/husscat.js)
  willemdafoe: [],   // 😱 khung gif WD_FR (js/willemdafoe.js)
  sungjinchad: [],   // 🕶️ khung riêng SJ_IMG (js/sungjinchad.js)
  floppa: [],   // 🐈 ảnh gốc dựng sẵn FP_IDLE / FP_MEOW / FP_ATK (js/floppa.js)
  jotarocat: [],   // ⭐ ảnh dựng sẵn (js/jotarocat.js)
  chiyochichi: [],   // 🟡 khung cắt sẵn từ clip gốc CY_* (js/chiyochichi.js)
  robbierotten: [],   // 🎺 khung cắt sẵn từ video gốc RR_* (js/robbierotten.js)
  wizardcat: [],   // 🧙 khung dựng sẵn WZ_IDLE / WZ_CAST (js/wizardcat.js)
  crunchycat: [],      // 🥣 khung dựng sẵn: CC_IDLE + 12 khung nhai CC_CHEW (tách từ GIF tenor) — không cho upload
  fanchar: [],  // ⭐ nhân vật fan: chỉ 1 ảnh đại diện, không có khung hoạt ảnh
  morsecat: [{ field:'attackAvatarUrl', label:'Đang gõ (mắt loé trắng)', emoji:'📡', color:'#66bb6a' }],   // 📡 mỗi phím gõ hiện ảnh này 0.2s
  poordog: [],         // 🥣 avatar + 5 khung nằm xuống CỐ ĐỊNH (assets/img/poordog/PD_F1..5), không cho upload
  ninjacat: [],        // 🥷 chỉ 1 ảnh đại diện (kiếm Kusanagi + kunai vẽ bằng code)
  violinbee: [],       // 🐝 khung dựng sẵn VB_FR (6 khung kéo đàn, lật theo nhịp) — không cho upload
  breadcat: [],        // 🍞 khung dựng sẵn BC_FR (assets/img/breadcat): thường · dính bánh mì bơ · dung hợp ổ bánh mì (chỉ lúc thắng)
  saiyanmarmot: [],    // 🦫 khung dựng sẵn MM_FR (assets/img/saiyanmarmot): thường + Super Saiyan; hào quang/tia điện vẽ bằng code
  supremearbiter: [],  // 😼 1 ảnh đại diện (ngồi ngước mặt khinh khỉnh)
  scaredhamster: [],   // 🐹 dùng bộ ảnh dựng sẵn HM_IMG (sợ hãi + 4 dáng chạy), không qua slot upload
  finedog: [   // 🐶 avatar ngồi + ĐÚNG 1 khung uống nước — 2 cái nối lại thành vòng lặp 2 khung, chạy mỗi lần nó nói THIS IS FINE (lúc lửa mạnh thêm)
    { field:'skill1AvatarUrl', label:'Uống nước', emoji:'☕', color:'#ff8a3d' },
  ],
  gigachad: [ { field:'rageAvatarUrl', label:'Gigachad To (Titan — nguyên ảnh, gập cả thân nện xuống)', emoji:'🗿', color:'#8899aa' } ],
  windguy: [   // 🌬️ avatar + 3 khung hoạt ảnh nối vòng lặp (Kind 2) — không có tư thế riêng, chỉ đánh số khung
    { field:'skill1AvatarUrl', label:'Khung 2', emoji:'🌬️', color:'#b0bec5' },
    { field:'skill2AvatarUrl', label:'Khung 3', emoji:'🌬️', color:'#b0bec5' },
    { field:'skill3AvatarUrl', label:'Khung 4', emoji:'🌬️', color:'#b0bec5' },
  ],
  damdamdidi: [],   // 💃 avatar + GIF nhảy đều dùng ảnh NHÚNG SẴN (DAMDAMDIDI_AVATAR_IMG/DAMDAMDIDI_DANCE_IMG, xem draw()) — không qua hệ slot upload, giống Scared Dog/Calm Dog
  bongocat: [   // 🥁 avatar + 3 khung gõ trống nối vòng lặp (Kind 2) — gõ liên tục suốt trận, không có tư thế riêng
    { field:'skill1AvatarUrl', label:'Khung 2', emoji:'🥁', color:'#c98a4b' },
    { field:'skill2AvatarUrl', label:'Khung 3', emoji:'🥁', color:'#c98a4b' },
    { field:'skill3AvatarUrl', label:'Khung 4', emoji:'🥁', color:'#c98a4b' },
  ],
  stalincat: [],   // ☭ chỉ avatar — không có tư thế/hoạt ảnh riêng, mọi hành động là búa/liềm tự bay (Kind 1)
  rickroll: [   // 🕺 avatar chính + 5 ảnh tư thế nhảy — lật vòng giống Electric Guitar Cat/Mosquito Violin để giả GIF nhảy khi lừa được ai.
                // 2 ô cuối mượn field attack/rage: Rick không bao giờ bật isAttacking/isRaging nên không đụng gì logic đổi ảnh sẵn có.
    { field:'skill1AvatarUrl',     label:'Nhảy — Tư thế 1', emoji:'🕺', color:'#e8452a' },
    { field:'skill2AvatarUrl',     label:'Nhảy — Tư thế 2', emoji:'🕺', color:'#e8452a' },
    { field:'skill3AvatarUrl',     label:'Nhảy — Tư thế 3', emoji:'🕺', color:'#e8452a' },
    { field:'attackAvatarUrl',     label:'Nhảy — Tư thế 4', emoji:'🕺', color:'#e8452a' },
    { field:'rageAvatarUrl',       label:'Nhảy — Tư thế 5', emoji:'🕺', color:'#e8452a' },
  ],
  yuki: [],   // 🦭 chỉ avatar: nó không ra chiêu, mọi thứ xảy ra lúc BỊ đánh nên không cần khung hoạt ảnh riêng
huhcat: [
    { field:'attackAvatarUrl',     label:'Đánh thường',                 emoji:'👊', color:'#42a5f5' },
    { field:'skill1AvatarUrl',     label:'Tích lực & bắn "HUH"',        emoji:'😼', color:'#ab47bc' },
  ],
  popcat: [
    { field:'attackAvatarUrl',     label:'Đánh thường',                 emoji:'👊', color:'#42a5f5' },
    { field:'mouthAvatarUrl',      label:'Há mồm (lúc bắn)',            emoji:'😮', color:'#ffb347' },
  ],
  ricardo: [
    { field:'attackAvatarUrl',     label:'Đánh thường',                 emoji:'👊', color:'#42a5f5' },
  ],
  doge: [
    { field:'attackAvatarUrl',     label:'Bắn meme text',               emoji:'🐕', color:'#42a5f5' },
    { field:'rageAvatarUrl',       label:'Buff Doge (biến thân)',       emoji:'💪', color:'#76ff03' },
    { field:'rageAttackAvatarUrl', label:'Đánh lúc Buff Doge',          emoji:'🔥', color:'#ff6b35' },
  ],
  feuerkatze: [
    { field:'attackAvatarUrl',     label:'Giơ tay (chạm cháy / chào cờ)',  emoji:'🫡', color:'#9ccc65' },   // ô ảnh DUY NHẤT của Catler, dùng cho cả 3 lúc
  ],
  // ── 14 con mới — chỉ 1 ô đánh thường ──
  germancat:   [
    { field:'attackAvatarUrl', label:'Phát biểu (lúc triệu hồi)',  emoji:'🎤', color:'#42a5f5' },
    { field:'skill1AvatarUrl', label:'German Soldier (vật triệu hồi)', emoji:'🪖', color:'#bdbdbd' },
  ],
  uiacat:      [{ field:'attackAvatarUrl', label:'Đánh thường', emoji:'👊', color:'#42a5f5' },
                { field:'rageAvatarUrl',   label:'Dạng Hiphop (dưới 25% HP)', emoji:'🕺', color:'#ce93d8' }],
  beluga:      [{ field:'attackAvatarUrl', label:'Đánh thường', emoji:'👊', color:'#42a5f5' }],
  screamcat:   [{ field:'attackAvatarUrl', label:'Đánh thường', emoji:'👊', color:'#42a5f5' }],
  thevoid:     [{ field:'attackAvatarUrl', label:'Đánh thường', emoji:'👊', color:'#42a5f5' }],
  bananacat:   [{ field:'attackAvatarUrl', label:'Đánh thường', emoji:'👊', color:'#42a5f5' }],
  suscat:      [{ field:'attackAvatarUrl', label:'Đánh thường', emoji:'👊', color:'#42a5f5' }],
  nyancat:     [{ field:'attackAvatarUrl', label:'Đánh thường', emoji:'👊', color:'#42a5f5' }],
  loooongcat:  [], // con rắn 2D: đầu LC_HEAD2 + thân vẽ bằng code (js/game/56-loooongcat.js), không cho upload tư thế
  flyingcat:   [{ field:'attackAvatarUrl', label:'Đánh thường', emoji:'👊', color:'#42a5f5' }],
  snoozecat:   [{ field:'attackAvatarUrl', label:'Đánh thường', emoji:'👊', color:'#42a5f5' }],
  depressedcat:[{ field:'attackAvatarUrl', label:'Đánh thường', emoji:'👊', color:'#42a5f5' }],
  drivercat:   [{ field:'attackAvatarUrl', label:'Đánh thường', emoji:'👊', color:'#42a5f5' }],
  knifecat:    [{ field:'attackAvatarUrl', label:'Đánh thường', emoji:'👊', color:'#42a5f5' }],
  summonercat: [],   // 📖 ảnh mèo Xiêm cầm sách (GPT làm nét từ ảnh anh gửi 29/11)
  holycat:     [{ field:'attackAvatarUrl', label:'Đánh thường', emoji:'👊', color:'#42a5f5' }, { field:'rageAvatarUrl', label:'Dạng thiên thần', emoji:'👼', color:'#fffde7' }],
  hecker:      [{ field:'attackAvatarUrl', label:'Đánh thường', emoji:'👊', color:'#42a5f5' }],
  commandercat:[],   // 🎖️ ảnh thường + ảnh PTSD (lệch mũ) dựng sẵn trong code (CM_FR)
  batcat:      [{ field:'attackAvatarUrl', label:'Đánh thường', emoji:'👊', color:'#42a5f5' }],
  evillarry:   [{ field:'attackAvatarUrl', label:'Gọi hồn (tấn công)', emoji:'💀', color:'#8e24aa' }],
  pianocat: [   // 🎹 3 khung chơi đàn, lật vòng liên tục ĐÚNG NHỊP bài hát (giống hệt cơ chế _egPose của Electric Guitar Cat)
    { field:'skill1AvatarUrl', label:'Đánh đàn — khung 1', emoji:'🎹', color:'#8e24aa' },
    { field:'skill2AvatarUrl', label:'Đánh đàn — khung 2', emoji:'🎹', color:'#8e24aa' },
    { field:'attackAvatarUrl', label:'Đánh đàn — khung 3', emoji:'🎹', color:'#8e24aa' },
  ],
  grumpycat:   [{ field:'attackAvatarUrl', label:'Slap', emoji:'✋', color:'#607d8b' }],
  catvader: [
    { field:'skill1AvatarUrl', label:'Rút lightsaber',  emoji:'🗡️', color:'#e53935' },
    { field:'skill2AvatarUrl', label:'Chém kiếm (melee + phi kiếm)',emoji:'🗡️', color:'#7c4dff' },
  ],
  bibilabu: [{ field:'attackAvatarUrl', label:'Chém kiếm', emoji:'🗡️', color:'#a0522d' }],
  applecat: [{ field:'attackAvatarUrl', label:'Thả táo', emoji:'🍎', color:'#e53935' }],
  cheems: [{ field:'attackAvatarUrl', label:'Cái chày (ảnh riêng, đứng thẳng)', emoji:'🔨', color:'#c9a86a' }],
  maxwell: [
    { field:'attackAvatarUrl',     label:'Kiếm kim cương (cận chiến 100 dmg)', emoji:'⚔️', color:'#4fc3f7' },
    { field:'skill1AvatarUrl',     label:'Xô dung nham (ném xa 40 dmg+cháy)',  emoji:'🪣', color:'#ff7043' },
    { field:'skill2AvatarUrl',     label:'Thịt steak (ăn hồi 80 HP)',          emoji:'🥩', color:'#a1887f' },
    { field:'skill3AvatarUrl',     label:'Hòm TNT (đặt bẫy nổ)',               emoji:'🧨', color:'#616161' },
    { field:'rageAvatarUrl',       label:'Kiếm gỗ (cận chiến 50 dmg)',         emoji:'🗡️', color:'#8d6e63' },
    { field:'rageAttackAvatarUrl', label:'Đang xoay vật phẩm (GIF động)',      emoji:'🎰', color:'#ffd54f' },
  ],
  yellingwomen: [
    { field:'attackAvatarUrl', label:'Chửi (bắn icon)',              emoji:'💢', color:'#e91e63' },
    { field:'skill1AvatarUrl', label:'Mèo + đĩa salad (ném lúc đỏ)', emoji:'🐈', color:'#ff5252' },
  ],
  pakistanguy: [{ field:'attackAvatarUrl', label:'Thất vọng (hét "I\'m disappointed")', emoji:'😞', color:'#01411c' }],
  kingcheems: [
    { field:'attackAvatarUrl', label:'Bắn tia laser',                          emoji:'👑', color:'#ffd700' },
    { field:'skill1AvatarUrl', label:'Doge Knight (lính triệu hồi, có kiếm)',  emoji:'🐕', color:'#8d6e63' },
    { field:'skill2AvatarUrl', label:'Toả hào quang hồi máu',                  emoji:'💠', color:'#29b6f6' },
  ],
  kermit: [
    { field:'attackAvatarUrl', label:'Bắn sóng âm', emoji:'🐸', color:'#4caf50' },
    { field:'rageAvatarUrl', label:'Darkside Kermit (đứng yên)', emoji:'😈', color:'#b71c1c' },
    { field:'rageAttackAvatarUrl', label:'Darkside Kermit (đang tấn công)', emoji:'⚔️', color:'#b71c1c' },
  ],
  coughcat: [{ field:'attackAvatarUrl', label:'Đang ho', emoji:'🤧', color:'#8bc34a' }],
  spidercat: [{ field:'attackAvatarUrl', label:'Vừa va chạm', emoji:'💥', color:'#4a148c' }],
  flowercat: [{ field:'attackAvatarUrl', label:'Trạng thái Siêu Việt', emoji:'✨', color:'#f8bbd0' }],
  loadingcat: [{ field:'attackAvatarUrl', label:'Đang Loading (tuỳ chọn)', emoji:'⏳', color:'#90a4ae' }],
  meowl: [],   // 🦉 ảnh gốc Meowl (tách nền), động tác bằng code
  shieldcat: [],   // 🛡️ khung dựng sẵn từ video (assets/img/shieldcat/SC_SHEET.webp)
  steve: [],   // ⛏️ khung render 3D từ skin + texture gốc Minecraft (assets/img/steve), không cho upload
  gigachadcat: [],   // 😼 ảnh mèo gốc (avatar) + 2 khung Gigachad dựng sẵn (GK_FR), không cho upload
  battlecat: [],   // 🐱 ảnh gốc Battle Cats (avatar) + 7 mèo mua bằng xu dựng sẵn trong code, không cho upload
  catexe: [],   // 💻 2 khung dựng sẵn trong code (CX_FR: mặt nghiêm túc / mặt ngáo), không cho upload
  sans: [],   // 💀 khung ảnh dựng sẵn trong code (pixel + 3 khung thổi kèn), không cho upload
  capybara: [
    { field:'skill1AvatarUrl', label:'Con Cầm Dao', emoji:'🔪', color:'#5d4037' },
    { field:'skill2AvatarUrl', label:'Dạng Dung Hợp', emoji:'🌀', color:'#ff7043' },
  ],
  // mechaniccat: không có đòn đánh chủ động, không còn animation chế tạo (đã bỏ) → dùng ô mặc định của getPoseSlots()
  rubikcat: [{ field:'attackAvatarUrl', label:'Đánh thường', emoji:'👊', color:'#fbc02d' }],
  mewingcat: [
    { field:'skill1AvatarUrl', label:'Mewing tư thế 1', emoji:'😤', color:'#8d6e63' },
    { field:'skill2AvatarUrl', label:'Mewing tư thế 2', emoji:'😤', color:'#8d6e63' },
    { field:'skill3AvatarUrl', label:'Mewing tư thế 3', emoji:'😤', color:'#8d6e63' },
    { field:'mouthAvatarUrl', label:'Mewing tư thế 4', emoji:'😤', color:'#8d6e63' },
  ],
  smartguy: [
    { field:'attackAvatarUrl', label:'Đang bắn IQ', emoji:'🤓', color:'#5c6bc0' },
  ],
  aliencat: [
    { field:'attackAvatarUrl', label:'Đang chiếu laze mắt (tuỳ chọn)', emoji:'👁️', color:'#ffc400' },
  ],
  wetcat: [
    { field:'attackAvatarUrl', label:'Đánh thường', emoji:'👊', color:'#4fc3f7' },
  ],
  droolingcat: [],   // 🤤 chỉ avatar (mồm ở DL_MOUTH — chỉnh lại theo ảnh khi có)
  chillguy: [
    { field:'attackAvatarUrl', label:'Song phi (tuỳ chọn)', emoji:'🦵', color:'#ef5350' },
    // 🥊 dùng khi Chill Guy ở NỬA DƯỚI so với địch lúc tung chiêu kết liễu (đấm móc lên thay vì đá ngang)
    { field:'skill1AvatarUrl', label:'Đấm móc kết liễu (tuỳ chọn)', emoji:'🥊', color:'#ef5350' },
  ],
  // 🎸 3 ô = 3 KHUNG HÌNH, game tự lật vòng 1→2→3→1... suốt lúc chơi nhạc thành animation.
  // Thiếu ô nào cũng chạy được: chỉ lật vòng giữa những ô ĐÃ có ảnh (xem chỗ _egFrameT trong doAbility).
  scareddog: [], // chỉ dùng GIF làm avatar chính — không có đòn đánh/skill riêng nên KHÔNG cần slot pose nào cả
  // 🐈 Slap Cat: avatar chính + 1 tư thế vả (tay thò qua cổng)
  duolingo: [],    // 🦉 các dạng đã gắn sẵn trong game (DUO_F, đổi theo đồng hồ — xem _duoPick)
  bruceleecat: [],   // 🥋 avatar + NGUYÊN clip 116 khung CỐ ĐỊNH (assets/img/bruceleecat/KF_V_001..116), chạy theo tiếng kf_clip
  azel: [],        // 🎧 avatar + NGUYÊN clip 416 khung CỐ ĐỊNH (assets/img/azel/AZ_V_001..416), chạy theo đúng tiếng azel_beat
  boxingcat: [],   // 🥊 chỉ avatar — 20 khung khởi động đã gắn sẵn trong game (BX_FR)
  slapcat: [{ field:'skill1AvatarUrl', label:'Khung 2', emoji:'🐈', color:'#7c4dff' },
            { field:'skill2AvatarUrl', label:'Khung 3', emoji:'🐈', color:'#9575ff' }],
  // 👏 avatar + 3 ảnh vỗ tay (chạy VÒNG LẶP NHANH trong lúc vỗ) + 1 ảnh giơ tay lúc THẮNG.
  //    (rageAvatarUrl chỉ mượn làm ô chứa ảnh — Clapping Cat không có isRaging nên không tự đổi ảnh theo nó)
  evilgary: [],   // 😈 chỉ avatar (mặc định là ảnh Evil Gary user gửi)
  clappingcat: [{ field:'skill1AvatarUrl', label:'Vỗ tay 1', emoji:'👏', color:'#ffb74d' },
                { field:'skill2AvatarUrl', label:'Vỗ tay 2', emoji:'👏', color:'#ffa726' },
                { field:'skill3AvatarUrl', label:'Vỗ tay 3', emoji:'👏', color:'#fb8c00' },
                { field:'rageAvatarUrl',   label:'Giơ tay (lúc thắng)', emoji:'🙌', color:'#66bb6a' }],
  // 🦟 5 ô ảnh: avatar chính + 4 tư thế kéo đàn (chạy vòng lặp lúc đang kéo violin, kiểu Guitar Cat)
  mosquitoviolin: [{ field:'attackAvatarUrl', label:'Kéo Đàn 1', emoji:'🎻', color:'#ff5252' },
                   { field:'skill1AvatarUrl', label:'Kéo Đàn 2', emoji:'🎻', color:'#ff7043' },
                   { field:'skill2AvatarUrl', label:'Kéo Đàn 3', emoji:'🎻', color:'#ff8a65' },
                   { field:'skill3AvatarUrl', label:'Kéo Đàn 4', emoji:'🎻', color:'#ffab91' }],
  // 🐕 2 ô ảnh: avatar chính = thân gốc 1000 máu, ô phụ = ảnh dùng cho MỌI thân đã phân nhỏ
  infinitydoge: [{ field:'skill2AvatarUrl', label:'Form 500', emoji:'🐕', color:'#ffa726' },
                 { field:'skill1AvatarUrl', label:'Form ≤250', emoji:'🐕', color:'#ffb74d' }],
  // 🐱😿 3 SLOT ẢNH cho 3 thành viên: avatar chính = con số 1, 2 slot dưới = con số 2 và 3 (dùng lại skill1/skill2AvatarUrl làm ô ảnh chung)
  // 😿 CẢ 3 THÀNH VIÊN đều là mèo thật ra sân, mỗi con một ảnh riêng. Avatar chính chỉ dùng làm ảnh ĐẠI DIỆN
  // lúc chọn nhân vật (và làm ảnh dự phòng nếu chưa upload ô Thành viên 1).
  cryingcat: [{ field:'rageAvatarUrl',  label:'Thành viên 1', emoji:'😿', color:'#81d4fa' },
              { field:'skill1AvatarUrl', label:'Thành viên 2', emoji:'😿', color:'#4fc3f7' },
              { field:'skill2AvatarUrl', label:'Thành viên 3', emoji:'😿', color:'#29b6f6' }],
  calmdog: [], // không có đòn đánh/skill riêng nào khác ngoài quả bom hẹn giờ — không cần slot pose nào cả
  electricguitarcat: [
    { field:'skill1AvatarUrl', label:'Khung 1', emoji:'🎸', color:'#ec407a' },
    { field:'skill2AvatarUrl', label:'Khung 2', emoji:'🎸', color:'#f06292' },
    { field:'skill3AvatarUrl', label:'Khung 3', emoji:'🎸', color:'#f48fb1' },
    { field:'attackAvatarUrl', label:'Khung 4', emoji:'🎸', color:'#f8bbd0' },
  ],
  // Gary: 2 ô cho dạng KHỔNG LỒ (mạng cuối) — cắm thẳng vào cơ chế đổi ảnh isRaging/isAttacking có sẵn của draw()
  samuraicheems: [
    { field:'rageAvatarUrl', label:'Avatar kết liễu', emoji:'⚔️', color:'#29b6f6' },
  ], // vệt chém nước / phản đạn / katana vẽ bằng code; ảnh này chỉ hiện trong khung cut-in lúc kết liễu
  scootercat: [
    { field:'attackAvatarUrl', label:'Đang drift', emoji:'🛵', color:'#ff7043' },
  ],
  cornelius: [],
  epicsaxguy: [
    { field:'skill3AvatarUrl', label:'Lấy hơi — Khung 1',  emoji:'😮‍💨', color:'#90caf9' },
    { field:'skill4AvatarUrl', label:'Lấy hơi — Khung 2',  emoji:'😮‍💨', color:'#90caf9' },
    { field:'skill5AvatarUrl', label:'Lấy hơi — Khung 3',  emoji:'😮‍💨', color:'#90caf9' },
    { field:'rageAvatarUrl',   label:'Squirtle (đứng yên)', emoji:'🐢', color:'#4fc3f7' },
  ],
  arabiccat: [], // 6 khung (avatar · lắc lư ×4 · xoa đèn) đã nhúng sẵn (AR_FR); thần đèn / gà / sét vẽ bằng code
  alottadameguy: [], // 9 khung (đứng · đâm dao · cầm cưa · giật dây ×2 · cưa · xịt Flex Seal ×3) đã nhúng sẵn trong code (LD_FR); cưa máy vẽ bằng code
  normallarry: [],   // 📺 1 khung = avatar
  doorbellchud: [], // 10 khung giật dây + 5 tư thế phẫn nộ + chuông + dây đã nhúng sẵn trong code (DC_FR / DC_RG / DC_BELL_IMG / DC_CORD_IMG)
  chonkydog: [], // chỉ avatar — phình/bập bênh/đổ làm bằng biến hình trong code
  friend: [
    { field:'skill1AvatarUrl',     label:'Nuốt đạn — khung 1', emoji:'😋', color:'#7e57c2' },
    { field:'skill2AvatarUrl',     label:'Nuốt đạn — khung 2', emoji:'😋', color:'#7e57c2' },
    { field:'skill3AvatarUrl',     label:'Nuốt đạn — khung 3', emoji:'😋', color:'#7e57c2' },
    { field:'skill4AvatarUrl',     label:'Cắn trong bóng đêm — khung 1', emoji:'🌑', color:'#4a148c' },
    { field:'skill5AvatarUrl',     label:'Cắn trong bóng đêm — khung 2', emoji:'🌑', color:'#4a148c' },
    { field:'rageAvatarUrl',       label:'Cắn trong bóng đêm — khung 3', emoji:'🌑', color:'#4a148c' },
    { field:'rageAttackAvatarUrl', label:'Cắn trong bóng đêm — khung 4', emoji:'🌑', color:'#4a148c' },
    { field:'mouthAvatarUrl',      label:'Chân thân (cảnh easter egg)',   emoji:'👁️', color:'#311b92' },
  ],
  berserkcat: [
    { field:'skill1AvatarUrl', label:'Di chuyển — khung 1', emoji:'🏃', color:'#b71c1c' },
    { field:'skill2AvatarUrl', label:'Di chuyển — khung 2', emoji:'🏃', color:'#b71c1c' },
    { field:'skill3AvatarUrl', label:'Di chuyển — khung 3', emoji:'🏃', color:'#b71c1c' },
    { field:'attackAvatarUrl', label:'Vung kiếm', emoji:'⚔️', color:'#b71c1c' },
  ],
  // 🐶 Sus Dog: các ô dưới là ảnh cho DÂN LÀNG / MA SÓI / SÚNG — ô nào trống thì game tự vẽ emoji thay thế.
  susdog: [
    { field:'attackAvatarUrl',     label:'Sus Dog — lúc ngủ (ban đêm)', emoji:'💤', color:'#a1887f' },
    { field:'skill1AvatarUrl',     label:'Ma sói',                      emoji:'🐺', color:'#ff5252' },
    { field:'skill2AvatarUrl',     label:'Bác sĩ',                      emoji:'🧑‍⚕️', color:'#69f0ae' },
    { field:'skill3AvatarUrl',     label:'Bảo vệ',                      emoji:'💂', color:'#90caf9' },
    { field:'skill4AvatarUrl',     label:'Phù thuỷ',                    emoji:'🧙‍♀️', color:'#ce93d8' },
    { field:'skill5AvatarUrl',     label:'Xạ thủ',                      emoji:'🤠', color:'#ffcc80' },
    { field:'rageAvatarUrl',       label:'Thần tình yêu',               emoji:'👼', color:'#f48fb1' },
    { field:'rageAttackAvatarUrl', label:'Khẩu súng (xạ thủ ném cho)',  emoji:'🔫', color:'#ffcc80' },
  ],
  gary: [], // chỉ dùng avatar chính — đã bỏ hết ảnh tư thế cùng lúc đổi cơ chế
  // 🚪 Da Wae: avatar chính (dùng lúc chọn nhân vật/HUD) + 4 ảnh Da Wae nhỏ RIÊNG cho cả đoàn — đoàn chạy
  // qua sân KHÔNG dùng avatar chính nữa, chỉ bốc trong đúng 4 ảnh này (xem dawaeSwarm trong doAbility()/loop()).
  // Mượn field attackAvatarUrl làm ô thứ 4 — Da Wae không tự bật isAttacking nên không đụng logic đổi ảnh sẵn có
  // (đúng kiểu Rick Roll đã mượn attack/rage cho 5 tư thế nhảy).
  dawae: [
    { field:'skill1AvatarUrl', label:'Da Wae nhỏ (khung 1)', emoji:'🚪', color:'#4a7c3c' },
    { field:'skill2AvatarUrl', label:'Da Wae nhỏ (khung 2)', emoji:'🚪', color:'#4a7c3c' },
    { field:'skill3AvatarUrl', label:'Da Wae nhỏ (khung 3)', emoji:'🚪', color:'#4a7c3c' },
    { field:'attackAvatarUrl', label:'Da Wae nhỏ (khung 4)', emoji:'🚪', color:'#4a7c3c' },
  ],
  // 🧛 Vampire Cat: avatar chính (dạng mèo) + 1 ảnh Dơi Khổng Lồ — cắm vào cơ chế đổi ảnh isRaging có sẵn (xem draw())
  // 🦇 4 khung hoạt cảnh dơi bay lật vòng liên tục (xem draw()) — khung 1 (rageAvatarUrl) là ảnh đại diện
  // chung của dạng Dơi Khổng Lồ, cắm sẵn vào cơ chế đổi ảnh isRaging nên vẫn hiện đúng dù chưa upload đủ 4 khung.
  vampirecat: [
    { field:'rageAvatarUrl', label:'Dơi bay — Khung 1 (đại diện dạng Dơi)', emoji:'🦇', color:'#4a148c' },
    { field:'skill1AvatarUrl', label:'Dơi bay — Khung 2', emoji:'🦇', color:'#4a148c' },
    { field:'skill2AvatarUrl', label:'Dơi bay — Khung 3', emoji:'🦇', color:'#4a148c' },
    { field:'skill3AvatarUrl', label:'Dơi bay — Khung 4', emoji:'🦇', color:'#4a148c' },
  ],
  // 😋 Mlem Cat: avatar chính + 1 ảnh Lè Lưỡi — cắm vào cơ chế đổi ảnh isAttacking có sẵn (attackAvatarTimer
  // đã được set=20 mỗi lần liếm trúng, xem doAbility()), tự hiện đúng lúc liếm rồi tự trả về avatar thường.
  mlemcat: [ { field:'attackAvatarUrl', label:'Lè lưỡi (lúc liếm trúng địch)', emoji:'👅', color:'#ff8a65' } ],
  // 😏 Troll Face: avatar chính + 1 ảnh DẠNG NUỐT (lúc đang ngậm địch trong người) — cắm vào cơ chế đổi ảnh
  // isRaging có sẵn của draw(), tự hiện suốt 2s ngậm rồi tự trả về avatar thường khi nhổ ra.
  trollface: [
    { field:'rageAvatarUrl',   label:'Dạng nuốt (đang ngậm địch)', emoji:'😈', color:'#cfd8dc' },
    { field:'attackAvatarUrl', label:'Dạng nhổ (lúc phun địch ra)', emoji:'😤', color:'#cfd8dc' },
    { field:'skill1AvatarUrl',     label:'Ác mộng — khung 1', emoji:'👹', color:'#b0bec5' },
    { field:'skill2AvatarUrl',     label:'Ác mộng — khung 2', emoji:'👹', color:'#b0bec5' },
    { field:'skill3AvatarUrl',     label:'Ác mộng — khung 3', emoji:'👹', color:'#b0bec5' },
    { field:'rageAttackAvatarUrl', label:'Ác mộng — khung 4', emoji:'👹', color:'#b0bec5' },
    { field:'mouthAvatarUrl',      label:'Ác mộng — lúc cắn', emoji:'🦷', color:'#b0bec5' },
    { field:'skill4AvatarUrl',     label:'Nhai — khung 1 (đang ngậm địch)', emoji:'😋', color:'#cfd8dc' },
    { field:'skill5AvatarUrl',     label:'Nhai — khung 2 (đang ngậm địch)', emoji:'😋', color:'#cfd8dc' },
  ],
};
POSE_SLOT_DEFS.friendeldritch=POSE_SLOT_DEFS.friend;
POSE_SLOT_DEFS.angrycat=[];   // 😾 ảnh dựng sẵn (dáng ảnh gốc)
POSE_SLOT_DEFS.lebronsunshine=[];   // ☀️ ảnh dựng sẵn (mặt sáng loá + dạng mặt trời)   // 👁️ Friend Eldritch dùng chung bộ ảnh với Friend
// VFX hiệu ứng giờ lấy từ KHO (VFX Library) theo tên — xem CHAR_VFX. Không upload sprite-sheet per-char nữa.
function getPoseSlots(charKey){
  return POSE_SLOT_DEFS[charKey] || [
    { field:'attackAvatarUrl', label:'Đánh thường', emoji:'👊', color:'#42a5f5' },
    { field:'skill1AvatarUrl', label:'Skill 1',     emoji:'✨', color:'#ab47bc' },
    { field:'skill2AvatarUrl', label:'Skill 2',     emoji:'✨', color:'#5c6bc0' },
  ];
}

// Build các ô ảnh skill động theo nhân vật đang chọn
function renderPoseSlots(charKey){
  const container = document.getElementById('poseSlotsContainer');
  if(!container) return;
  container.innerHTML = '';
  getPoseSlots(charKey).forEach(slot=>{
    const url = modalSlots[slot.field] || null;
    // card gọn xếp NGANG (thumbnail + nhãn ngắn bên dưới) thay vì khối dọc dài kèm mô tả — áp dụng đồng loạt cho mọi nhân vật
    const section = document.createElement('div');
    section.style.cssText = 'display:flex;flex-direction:column;align-items:center;width:66px;gap:4px;';

    const row = document.createElement('div');
    row.style.cssText = 'display:flex;align-items:center;justify-content:center;';

    const box = document.createElement('div');
    box.className = 'modal-avatar-wrap';
    box.id = 'poseWrap_'+slot.field;
    box.style.cssText = 'width:60px;height:60px;border-color:'+slot.color+';position:relative;';

    const clearBtn = document.createElement('button');
    clearBtn.className = 'img-clear-btn';
    clearBtn.textContent = '✕';
    clearBtn.onclick = (e)=>{ e.stopPropagation(); clearPoseSlot(slot.field); };
    box.appendChild(clearBtn);

    const emo = document.createElement('span');
    emo.className = 'poseEmoji';
    emo.textContent = slot.emoji;
    box.appendChild(emo);

    const hint = document.createElement('div');
    hint.className = 'upload-hint'; hint.textContent = '📷';
    box.appendChild(hint);

    // 🎞️ badge nhỏ báo ô này đang dùng GIF động (sprite-sheet tự tách khung) thay vì ảnh tĩnh
    const gifBadge = document.createElement('div');
    gifBadge.textContent = 'GIF';
    gifBadge.style.cssText = 'position:absolute;bottom:2px;right:2px;background:#ff5252;color:#fff;font-size:0.5rem;font-weight:900;padding:1px 3px;border-radius:4px;line-height:1;display:none;pointer-events:none;';
    box.appendChild(gifBadge);

    const input = document.createElement('input');
    input.type = 'file'; input.accept = 'image/*,.gif';
    box.appendChild(input);

    if(url){
      emo.style.display='none';
      const img=document.createElement('img');
      img.style.cssText='width:100%;height:100%;object-fit:cover;border-radius:10px;';
      img.src=url; box.insertBefore(img, hint);
    }
    if(modalSlotGrids[slot.field]) gifBadge.style.display='block';

    box.addEventListener('click', ()=> input.click());
    input.addEventListener('change', (e)=>{
      const file=e.target.files[0]; if(!file) return;
      const isGif = file.type==='image/gif' || /\.gif$/i.test(file.name);
      const apply=(dataUrl, gridStr)=>{
        modalSlots[slot.field]=dataUrl;
        modalSlotsTouched[slot.field]=true;
        modalSlotGrids[slot.field]=gridStr||'';
        gifBadge.style.display = gridStr ? 'block' : 'none';
        emo.style.display='none';
        hint.textContent='📷';
        let img=box.querySelector('img');
        if(!img){ img=document.createElement('img'); img.style.cssText='width:100%;height:100%;object-fit:cover;border-radius:10px;'; box.insertBefore(img,hint); }
        img.src=dataUrl;
      };
      if(isGif){
        hint.textContent='⏳';
        _gifFileToSpriteSheet(file, (dataUrl,cols,rows,n)=>{
          _autoKeyBackgroundDataUrl(dataUrl, (keyed)=>{ apply(keyed||dataUrl, cols+'x'+rows); });
        }, (err)=>{ hint.textContent='📷'; alert('Không xử lý được GIF: '+err); });
      } else {
        const reader=new FileReader();
        reader.onload=(ev)=>{ _autoKeyBackgroundDataUrl(ev.target.result, (keyed)=>{ apply(keyed||ev.target.result, ''); }); };
        reader.readAsDataURL(file);
      }
    });

    row.appendChild(box);
    section.appendChild(row);

    const label = document.createElement('div');
    label.style.cssText = 'font-size:0.56rem;line-height:1.15;color:'+slot.color+';text-align:center;font-weight:700;word-break:break-word;';
    label.textContent = slot.emoji+' '+slot.label;
    label.title = (slot.field==='vfxUrl')
      ? 'Sprite-sheet hiệu ứng (PNG). Tự nhận diện lưới — chỉ cần upload.'
      : 'Tư thế lúc dùng "'+slot.label+'" (tùy chọn)';
    section.appendChild(label);

    // Ô nhập lưới cho VFX sprite-sheet
    if(slot.field==='vfxUrl'){
      const gridRow=document.createElement('div');
      gridRow.style.cssText='display:flex;flex-direction:column;align-items:center;gap:3px;margin-top:2px;';
      const gLabel=document.createElement('span');
      gLabel.style.cssText='font-size:0.55rem;color:#555;';
      gLabel.textContent='Ép lưới:';
      const gInput=document.createElement('input');
      gInput.type='text'; gInput.placeholder='auto';
      gInput.value=modalVfxGrid||'';
      gInput.style.cssText='width:56px;padding:4px 5px;border:1.5px solid '+slot.color+';border-radius:8px;font-size:0.7rem;text-align:center;';
      gInput.addEventListener('input',(e)=>{ modalVfxGrid=e.target.value.trim(); });
      gridRow.appendChild(gLabel); gridRow.appendChild(gInput);
      section.appendChild(gridRow);
    }

    container.appendChild(section);
  });
}

function clearPoseSlot(field){
  modalSlots[field]=null;
  modalSlotsTouched[field]=true;
  modalSlotGrids[field]='';
  const box=document.getElementById('poseWrap_'+field);
  if(box){
    const img=box.querySelector('img'); if(img) img.remove();
    const emo=box.querySelector('.poseEmoji'); if(emo) emo.style.display='block';
    const inp=box.querySelector('input[type=file]'); if(inp){ try{ inp.value=''; }catch(e){} }
    const badge=[...box.querySelectorAll('div')].find(d=>d.textContent==='GIF'); if(badge) badge.style.display='none';
  }
}

function onTypeChange(){
  renderPoseSlots(document.getElementById('modalType').value);
}



function openAddModal(group='meme'){
  if(window.PLAY_ONLY) return;   // 🔒 bản online chỉ để chơi
  editingIdx = null;
  modalAvatarUrl = null;
  modalAvatarTouched = false;
  modalSlots = {};
  modalSlotsTouched = {};
  modalSlotGrids = {};
  selectedAnimKey = 'bounce';
  selectedFacing = 'right';
  document.getElementById('modalTitle').textContent = '😹 New Meme Character';
  document.getElementById('modalName').value = '';

  // Pre-select first option
  const sel = document.getElementById('modalType');
  const defaultKey = 'huhcat';
  sel.value = defaultKey;

  const wrap=document.getElementById('modalAvatarWrap');
  wrap.querySelector('#modalAvatarEmoji').style.display='block';
  wrap.querySelector('#modalAvatarEmoji').textContent='📷';
  const existImg=wrap.querySelector('img'); if(existImg) existImg.remove();
  renderPoseSlots(defaultKey);
  document.getElementById('modalOverlay').classList.add('open');
  setTimeout(()=>{ buildAnimPicker(); setFacing(selectedFacing); }, 50);
}

function openEditModal(idx){
  if(window.PLAY_ONLY) return;   // 🔒 bản online chỉ để chơi
  editingIdx = idx;
  const char = roster[idx];
  selectedAnimKey = char.idleAnim || 'bounce';
  selectedFacing = char.facing || 'right';
  modalAvatarUrl = char.avatarUrl || null;
  modalAvatarTouched = false;

  const sel = document.getElementById('modalType');
  modalSlots = {
    attackAvatarUrl:     char.attackAvatarUrl     || null,
    skill1AvatarUrl:     char.skill1AvatarUrl     || null,
    skill2AvatarUrl:     char.skill2AvatarUrl     || null,
    skill3AvatarUrl:     char.skill3AvatarUrl     || null,
    skill4AvatarUrl:     char.skill4AvatarUrl     || null,
    skill5AvatarUrl:     char.skill5AvatarUrl     || null,
    rageAvatarUrl:       char.rageAvatarUrl       || null,
    rageAttackAvatarUrl: char.rageAttackAvatarUrl || null,
    mouthAvatarUrl:      char.mouthAvatarUrl      || null,
    vfxUrl:              char.vfxUrl              || null,
    vfxUrl2:             char.vfxUrl2             || null,
  };
  modalSlotGrids = {
    attackAvatarUrl:     char.attackAvatarUrlGrid     || '',
    skill1AvatarUrl:     char.skill1AvatarUrlGrid     || '',
    skill2AvatarUrl:     char.skill2AvatarUrlGrid     || '',
    skill3AvatarUrl:     char.skill3AvatarUrlGrid     || '',
    skill4AvatarUrl:     char.skill4AvatarUrlGrid     || '',
    skill5AvatarUrl:     char.skill5AvatarUrlGrid     || '',
    rageAvatarUrl:       char.rageAvatarUrlGrid       || '',
    rageAttackAvatarUrl: char.rageAttackAvatarUrlGrid || '',
    mouthAvatarUrl:      char.mouthAvatarUrlGrid      || '',
  };
  modalVfxGrid = char.vfxGrid || '';
  modalSlotsTouched = {};
  document.getElementById('modalTitle').textContent = '✏️ Edit Character';
  document.getElementById('modalName').value = char.name;
  document.getElementById('modalType').value = char.charKey;
  { const wrap2=document.getElementById('modalAvatarWrap');
    const existImg2=wrap2.querySelector('img'); if(existImg2) existImg2.remove();
    if(char.avatarUrl){ wrap2.querySelector('#modalAvatarEmoji').style.display='none'; const img3=document.createElement('img'); img3.style.cssText='width:100%;height:100%;object-fit:cover;border-radius:10px;'; img3.src=char.avatarUrl; wrap2.insertBefore(img3,wrap2.querySelector('.upload-hint')); }
    else { wrap2.querySelector('#modalAvatarEmoji').style.display='block'; wrap2.querySelector('#modalAvatarEmoji').textContent=(CHAR_DEFS[char.charKey]||CHAR_DEFS.huhcat).emoji; } }
  renderPoseSlots(char.charKey);
  document.getElementById('modalOverlay').classList.add('open');
  setTimeout(()=>{ buildAnimPicker(); setFacing(selectedFacing); }, 50);
}
function clearAvatarImg(wrapId, emojiId, defaultEmoji, varKey){
  // chỉ dùng cho avatar chính
  const wrap = document.getElementById(wrapId);
  const img = wrap.querySelector('img');
  if(img) img.remove();
  const emo = wrap.querySelector('#'+emojiId);
  if(emo){ emo.style.display='block'; emo.textContent=defaultEmoji; }
  modalAvatarUrl=null; modalAvatarTouched=true;
  const inputs = wrap.querySelectorAll('input[type=file]');
  inputs.forEach(i=>{ try{ i.value=''; }catch(e){} });
}
function closeModal(){ document.getElementById('modalOverlay').classList.remove('open'); }
