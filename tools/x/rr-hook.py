# Wire Robbie Rotten into game.js / index.html / asset-groups.js (each anchor must match exactly once)
import io
ROOT = __import__("os").path.dirname(__import__("os").path.dirname(__import__("os").path.dirname(__import__("os").path.abspath(__file__)))).replace("\\", "/") + "/"

def edit(path, reps, all_ok=()):
    p = ROOT + path
    s = io.open(p, encoding='utf-8', newline='').read()
    for a, b in reps:
        n = s.count(a)
        if a in all_ok:
            assert n >= 1, (path, a[:60]); s = s.replace(a, b)
        else:
            assert n == 1, (path, n, a[:70]); s = s.replace(a, b, 1)
    io.open(p, 'w', encoding='utf-8', newline='').write(s)
    print('ok', path, len(reps))

SKILL = ("Robbie Rotten (LazyTown) - meme We Are Number One. Danh THEO LOI BAI: ca tran phat 1 ban medley 26.6s cat tu 4 doan signature cua video goc, "
         "moc don = moc CHU trong bai. Binh thuong da theo PHACH (moi 2 phach, 26 dame). 'We / are / number' moi chu 1 don (16) + bo 3 tay sai bat ra sau lung, "
         "'ONE!' danh vang (70). 'Now look at the net... Go!' tay sai nem luoi: luoi chup dich dung hinh ~2s (55) - 30% tran luoi chup NHAM Robbie ('Throw it on him, not me!'). "
         "'Here's the deal' nem vo chuoi xuong chan dich -> 'SLIP' dich truot nga nam ngang (45) va 'SLIDE' truot dai, dap tuong them 40. "
         "Diep khuc cuoi 'We are number ONE' ca 4 cung danh (22 x3 + 110, vang manh). Het bai thi bai lap lai.")
B = "      "
edit('js/game.js', [
    ("    wizardcat:  { key:'wizardcat',",
     "    robbierotten: { key:'robbierotten', defaultName:'Robbie Rotten', emoji:'🎺', color:'#8e2a4a', hp:1000, speed:5, size:46, facing:'left', skill:'" + SKILL + "' },   // 🎺 (anh 10/12) js/robbierotten.js\n    wizardcat:  { key:'wizardcat',"),
    ("grumpycat:30, wizardcat:60,", "grumpycat:30, wizardcat:60, robbierotten:30,"),
    ("const _mcDefaultAvatars={ wizardcat:", "const _mcDefaultAvatars={ robbierotten:'assets/avatars/robbierotten/avatarUrl.webp', wizardcat:"),
    ("  wizardcat: [],   // 🧙", "  robbierotten: [],   // 🎺 khung cắt sẵn từ video gốc RR_* (js/robbierotten.js)\n  wizardcat: [],   // 🧙"),
    ("fe_roar: 'assets/audio/fe_roar.mp3', ", "fe_roar: 'assets/audio/fe_roar.mp3', rr_song: 'assets/audio/rr_song.mp3', "),
    ('const SND_MUSIC=new Set(["gf_bigshot", ', 'const SND_MUSIC=new Set(["rr_song", "gf_bigshot", '),
    ("const SND_LUFS={fe_roar:[-12.2,-3.1], ", "const SND_LUFS={rr_song:[-12.4,-0.3], fe_roar:[-12.2,-3.1], "),
    ('const BL_VS={"wizardcat":',
     'const BL_VS={"robbierotten": ["why r there 3 of u", "is ur net for catching fish", "pls dont throw it on me", "who left a banana here", "are u number one or number two", "why is ur hair so shiny"], "wizardcat":'),
    ('  wizardcat:[ "Wizard Cat started',
     '  robbierotten:[ "Robbie Rotten is the villain of the Icelandic kids show LazyTown, played by Stefan Karl Stefansson.", "\\"We Are Number One\\" is Robbie teaching three henchmen how to be villains. They throw the net on him.", "In 2016 the song became the biggest remix meme on YouTube: \\"We Are Number One but...\\".", "Fans used the meme to raise over $150,000 for Stefan Karl\'s cancer treatment.", "The three henchmen are all dressed exactly like Robbie. Nobody knows why." ],\n  wizardcat:[ "Wizard Cat started'),
    ('  wizardcat: "Casts a random',
     '  robbierotten: "Fights to his own song: every lyric is an attack. WE / ARE / NUMBER (16 each) and ONE! (70, knockback) with three henchmen. \\"Go!\\" throws a net that pins the foe ~2s (55) - 30% of the time it lands on Robbie. \\"Here\'s the deal\\" drops a banana peel: the foe slips and slides (45, +40 into a wall). Final chorus: 22 x3 + 110. Kicks on the beat (26).",\n  wizardcat: "Casts a random'),
    ('  wizardcat: "Two orbs. One very bad day.",', '  robbierotten: "Throw it on him. Not me.",\n  wizardcat: "Two orbs. One very bad day.",'),
    ("const CD_OF={ wizardcat:['_wz.cd'],", "const CD_OF={ robbierotten:['_rr.nx'], wizardcat:['_wz.cd'],"),
    ("const CHARS_OWN_SOUND = new Set(['normallarry','wizardcat',", "const CHARS_OWN_SOUND = new Set(['robbierotten','normallarry','wizardcat',"),
    ("    if(this.type==='wizardcat') _wzTick(this);", "    if(this.type==='robbierotten') _rrTick(this);   // 🎺 đánh theo lời bài We Are Number One (js/robbierotten.js)\n    if(this.type==='wizardcat') _wzTick(this);"),
    ("    if(this.type==='catexe') return;   // 💻", "    if(this.type==='robbierotten') return;   // 🎺 đánh bằng _rrTick (theo lời bài)\n    if(this.type==='catexe') return;   // 💻"),
    ("    if(this.type==='wizardcat' && _wzBusy(this) &&", "    if(this.type==='robbierotten' && _rrBusy(this)){ this.vx*=0.6; this.vy*=0.6; this.x+=this.vx; this.y+=this.vy; return; }   // 🎺 đang lao tới / đang diễn chữ\n    if(this.type==='wizardcat' && _wzBusy(this) &&"),
    ("    if(this.type==='wizardcat'){ const _wp=_wzPose(this);", "    if(this.type==='robbierotten'){ const _rp=_rrPose(this); if(_rp){ scaleX*=_rp[0]; scaleY*=_rp[1]; offX+=_rp[2]; offY+=_rp[3]; rotation+=_rp[4]; } }   // 🎺 nhún theo phách · dồn người khi đá / lao\n    if(this.type==='wizardcat'){ const _wp=_wzPose(this);"),
    ("    } else if(this.type==='wizardcat' && WZ_IMG.idle.naturalWidth){ img=_wzFrame(this);", "    } else if(this.type==='robbierotten' && RR_IMG.point.naturalWidth){ img=_rrFrame(this);   // 🎺 3 khung hát đổi theo phách · khung đòn lời bài\n    } else if(this.type==='wizardcat' && WZ_IMG.idle.naturalWidth){ img=_wzFrame(this);"),
    ("      const _avMul = (this.type==='wizardcat' && img===WZ_IMG.cast) ? WZ_CAST_MUL", "      const _avMul = (this.type==='robbierotten' && _rrWide(img)!==1) ? _rrWide(img)   // 🎺 khung cười / cầm chuối rộng hơn → thân bằng khung đứng\n                   : (this.type==='wizardcat' && img===WZ_IMG.cast) ? WZ_CAST_MUL"),
    ("|| !!f._cbHeld || !!f._wzBub); }", "|| !!f._cbHeld || !!f._wzBub || !!f._rrNet || !!f._rrSlip); }"),
    ("    if(this._cbLay && typeof _cbLayPose==='function'){", "    if(this._rrSlip && typeof _rrSlipPose==='function'){ const _L=_rrSlipPose(this); if(_L){ rotation+=_L[0]; offY+=_L[1]; } }   // 🍌 trượt vỏ chuối Robbie: nằm ngang (đứng 1 khung)\n    if(this._cbLay && typeof _cbLayPose==='function'){"),
    ("  _wzDrawOver();", "  _wzDrawOver();\n  _rrDrawOver();       // 🎺 bộ 3 tay sai · lưới · vỏ chuối · chữ lời bài"),
    ("      _bounceFighters(); // 💥", "      _rrWorldTick();   // 🎺 lưới bay / chụp · vỏ chuối · chữ lời bài\n      _bounceFighters(); // 💥"),
    ("pdTexts=[]; njSmoke=[];", "pdTexts=[]; njSmoke=[]; rrFx=[];"),
    ("'_dddMusic',", "'_dddMusic', '_rrMusic',"),
], all_ok=("pdTexts=[]; njSmoke=[];",))
edit('index.html', [("<script src=\"js/wizardcat.js?v=", "<script src=\"js/robbierotten.js?v=965\"></script>   <!-- 🎺 Robbie Rotten: đánh theo lời bài We Are Number One -->\n<script src=\"js/wizardcat.js?v=")])
lines = ['"assets/avatars/robbierotten/avatarUrl.webp": "robbierotten",', '"assets/avatars/robbierotten/thumb.webp": "critical",'] + \
        [f'"assets/img/robbierotten/{n}.webp": "robbierotten",' for n in ['RR_POINT', 'RR_SING', 'RR_SMIRK', 'RR_LAUGH', 'RR_BANANA', 'RR_TRIO', 'RR_PEEL']] + ['"assets/audio/rr_song.mp3": "robbierotten",']
a = '"assets/avatars/wizardcat/avatarUrl.webp": "wizardcat",'
s = io.open(ROOT + 'js/asset-groups.js', encoding='utf-8', newline='').read(); nl = '\r\n' if '\r\n' in s else '\n'
edit('js/asset-groups.js', [(a, nl.join(lines) + nl + a)])
