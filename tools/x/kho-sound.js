// 🔊 KHO SOUND cho Lab (anh 12/12: "thêm kho sound effect trong lab, đẩy tất cả sound mình có lên, chia theo nhóm chung, gắn tên cho sound —
//    vd sound gì của riêng meme, sound gì dùng chung cho effect (impact…)") → assets/audio/kho-sound.json (công khai trên trang game → Lab đọc qua /game/…)
//   node tools/x/kho-sound.js        (chạy lại mỗi khi thêm / đổi tiếng — chạy sau tools/x/sfx-catalog.js để có loại + mô tả mới nhất)
// Nguồn: tools/x/sfx-catalog.json (độ dài · mô tả · loại · nhãn tai máy) + js/asset-groups.js (tiếng thuộc meme nào) + CHAR_DEFS (tên meme).
// Chia: ① TIẾNG RIÊNG MEME (theo meme sở hữu: nhóm trong asset-groups, không có thì theo tiền tố tên đã biết của meme đó)
//       ② DÙNG CHUNG theo loại hiệu ứng (va chạm, nổ, vỡ, vút…) — tiếng phim / tiếng chung / chưa thuộc meme nào.
// Tên tiếng: mô tả trong AUDIO_SAMPLES (bỏ biểu tượng, bỏ phần nguồn trong ngoặc) → không có thì nhãn tai máy → không có thì tên khoá.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..'), rd = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const CAT = JSON.parse(rd('tools/x/sfx-catalog.json')).tieng, AG = rd('js/asset-groups.js'), G = require('./game-src.js').readGame(ROOT);
const grp = Object.fromEntries([...AG.matchAll(/"(assets\/audio\/[^"]+)":\s*"([^"]+)"/g)].map(m => [m[1], m[2]]));
const defs = {}; for (const m of G.matchAll(/^ {4}([a-z0-9]+):\s*\{\s*key:\s*'([a-z0-9]+)',\s*defaultName:\s*'([^']+)'/gm)) defs[m[2]] = m[3];
const NOT_MEME = new Set(['critical', 'common', 'film', 'cine', 'boot', 'ui', 'menu']);
// tiền tố → meme: học từ các tiếng đã có nhóm meme trong asset-groups (vd cy_ → chiyochichi)
const pre = {}; for (const [f, g] of Object.entries(grp)) { if (!defs[g]) continue; const k = path.basename(f, '.mp3'); if (k.includes('_')) { const p = k.split('_')[0]; (pre[p] = pre[p] || {})[g] = ((pre[p] || {})[g] || 0) + 1; } }
const preMeme = {}; for (const [p, c] of Object.entries(pre)) { const e = Object.entries(c).sort((a, b) => b[1] - a[1]); if (e.length === 1 || e[0][1] >= 3 * (e[1] ? e[1][1] : 0)) preMeme[p] = e[0][0]; }
// meme sở hữu theo NƠI GỌI trong code: dòng gọi tiếng có `type==='<meme>'` / module riêng của meme (js/wizardcat.js…) → bỏ phiếu
const MOD = { 'wizardcat.js': 'wizardcat', 'chibaku.js': 'depressedcat', 'trollge.js': 'trollface', 'robbierotten.js': 'robbierotten', 'chiyochichi.js': 'chiyochichi', 'raid-friend.js': 'friendeldritch' };
const SRC = fs.readdirSync(path.join(ROOT, 'js')).filter(f => f.endsWith('.js') && (f === 'game.js' || MOD[f])).map(f => [f, (f === 'game.js' ? G : rd('js/' + f)).split('\n')]);
function usedBy(k) { const v = {}, re = new RegExp("['\"]" + k + "['\"]");
  for (const [f, L] of SRC) for (const line of L) { if (!re.test(line) || /assets\/audio\//.test(line)) continue;
    if (MOD[f]) { v[MOD[f]] = (v[MOD[f]] || 0) + 3; continue; }
    for (const m of line.matchAll(/type\s*===\s*'([a-z0-9]+)'/g)) if (defs[m[1]]) v[m[1]] = (v[m[1]] || 0) + 1; }
  const e = Object.entries(v).sort((a, b) => b[1] - a[1]); return e.length && (e.length === 1 || e[0][1] >= 2 * e[1][1]) ? e[0][0] : null; }
// tiền tố viết tắt quen dùng trong game (không suy được từ tên meme)
const ABBR = { bl: 'beluga', bb: 'bibilabu', dl: 'droolingcat', bk: 'berserkcat', mx: 'maxwell', az: 'azel', duo: 'duolingo', dp: 'depressedcat', larry: 'evillarry', oiia: 'uiacat', cb: 'depressedcat', ps: 'depressedcat', wz: 'wizardcat', yuki: 'yuki', cy: 'chiyochichi' };
// chữ trong tên khoá trùng ĐẦU tên đúng 1 meme (≥4 chữ cái) → meme đó (beluga_typing → beluga, huh_sample → huhcat)
const tokMeme = k => { for (const t of k.split('_')) { if (t.length < 3 || /^\d+$/.test(t)) continue; const hit = Object.keys(defs).filter(d => d === t || (t.length >= 3 && d.startsWith(t) && d.length - t.length <= 4)); if (hit.length === 1) return hit[0]; } return null; };
// sửa tay nhóm dùng chung khi đoán sai
const FIXG = { se_kick: 'vacham', se_whoosh_fast: 'vut', se_swing_kick: 'vut', se_rock_break: 'vo', se_collapse: 'vo', se_collapse_b: 'vo', se_slowmo_end: 'nangluong', se_quake: 'rung', kn_explode_crunch: 'no', thunder_big: 'nangluong', se_pushback: 'vacham', se_step_in: 'vacham', mx_xc_dark: 'rung' };
const GENERIC = new Set(['se', 'sn', 'kn', 'hit', 'boom', 'whoosh', 'cine', 'ep3', 'l2p', 'fin', 'ed', 'vine', 'ui', 'sfx', 'duo', 'xm', 'rt', 'mc', 'music']);
// nhóm dùng chung: [id, tên hiện, biểu tượng, regex trên loại / mô tả / nhãn tai máy / khoá]
const SHARED = [
  ['nhac', 'Nhạc · theme', '🎵', /^nhạc$|music|theme|song|bgm|anthem/i],
  ['vacham', 'Va chạm · đấm · đá', '👊', /^va chạm$|punch|hit|impact|kick|slap|smack|bonk|thud|đấm|đá|va |slam|clang|clash/i],
  ['no', 'Nổ · bom', '💥', /^nổ$|explo|boom|blast|bomb|nổ/i],
  ['vo', 'Vỡ · sập · đá vụn', '🪨', /^vỡ$|break|glass|shatter|collapse|crack|rock|vỡ|sập|đổ/i],
  ['vut', 'Vút · lướt · chém gió', '💨', /^vút$|whoosh|swing|swish|dash|slash|katana|sword|blade|chém|vút|lướt|lightsaber/i],
  ['roi', 'Rơi từ trên cao', '⬇️', /^rơi$|drop|fall|rơi/i],
  ['nangluong', 'Năng lượng · phép · hào quang', '✨', /^năng lượng$|charge|aura|beam|laser|teleport|spell|magic|force|shield|glow|thunder|sét|phép|braam/i],
  ['rung', 'Rung đất · sóng chấn', '🌋', /^rung$|quake|tremor|rumble|shockwave|gogogo/i],
  ['giong', 'Giọng · tiếng kêu · câu nói', '🗣️', /^giọng$|speech|voice|scream|laugh|meow|roar|oof|cry|shout|giọng|hét|kêu|nói/i],
  ['nen', 'Nền · môi trường', '🌧️', /^nền$|ambient|rain|fire|crowd|wind|bell|chuông|santa|crow|quạ/i],
  ['ui', 'Giao diện · đếm giờ · thông báo', '🔔', /^máy móc$|ui|countdown|podium|ready|champion|fight|ko\b|beep|blip|click|coin|heal|morse/i],
  ['khac', 'Khác', '🎲', /./]];
const clean = s => String(s || '').replace(/^\/\/\s*/, '').replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]/gu, '').replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').replace(/^[\s:·—-]+/, '').split(/ — | · |\. |; /)[0].trim();
const nameOf = (k, v, owner) => { let n = clean(v.moTa).replace(/\.mp3\b/gi, '').replace(/myinstants\s*/gi, '').replace(/^["“]|["”]$/g, '').replace(/[-_]+/g, ' ').trim();
  if (n.length > 64) n = n.slice(0, 62).replace(/\s+\S*$/, '') + '…';
  if (n.length < 3) { const w = k.split('_'); if (w.length > 1 && (owner || GENERIC.has(w[0]))) w.shift(); n = w.join(' ').replace(/(\D)(\d+)$/, '$1 $2'); }   // không mô tả: lấy chữ trong tên khoá (bỏ tiền tố meme / nhóm)
  return n[0].toUpperCase() + n.slice(1); };
const meme = {}, shared = {};
for (const [k, v] of Object.entries(CAT)) {
  if (!fs.existsSync(path.join(ROOT, v.file))) continue;
  const g = grp[v.file], p = k.includes('_') ? k.split('_')[0] : null;
  const owner = (g && defs[g] && !NOT_MEME.has(g)) ? g : (p && !GENERIC.has(p) && preMeme[p]) || (defs[k] ? k : null) || (p && ABBR[p] && defs[ABBR[p]] ? ABBR[p] : null) || tokMeme(k) || (p && !GENERIC.has(p) ? usedBy(k) : null) || (p && !GENERIC.has(p) && Object.keys(defs).filter(d => d.startsWith(p) && p.length >= 4).length === 1 ? Object.keys(defs).find(d => d.startsWith(p)) : null);
  const it = { k, ten: nameOf(k, v, owner), phu: v.tai && v.tai[0] ? v.tai[0].replace(/\s*\d+%$/, '') : '', file: v.file, dai: v.dai, loai: v.loai !== '?' ? v.loai : '' };
  if (owner) (meme[owner] = meme[owner] || []).push(it);
  else { const top = v.tai && v.tai[0] && parseInt(v.tai[0].match(/(\d+)%$/)?.[1] || 0) >= 25 ? v.tai[0] : '', hay = [v.moTa, k, top].join(' | ');
    const s = FIXG[k] ? SHARED.find(x => x[0] === FIXG[k]) : /^ed_hit/.test(k) ? SHARED.find(x => x[0] === 'vacham') : (v.nhac || v.loai === 'nhạc') ? SHARED[0] : (v.loai && v.loai !== '?' && SHARED.find(([, , , re]) => re.test(v.loai))) || SHARED.slice(1).find(([, , , re]) => re.test(hay)); (shared[s[0]] = shared[s[0]] || []).push(it); }
}
const av = k => { for (const ext of ['webp', 'png']) { const f = `assets/avatars/${k}/avatarUrl.${ext}`; if (fs.existsSync(path.join(ROOT, f))) return f; } return null; };
const byName = (a, b) => a.ten.localeCompare(b.ten, 'vi');
const out = { ghiChu: 'Sinh bởi tools/x/sfx-catalog.js + tools/x/kho-sound.js — đừng sửa tay', ngay: new Date().toISOString().slice(0, 10),
  tong: Object.values(meme).flat().length + Object.values(shared).flat().length,
  meme: Object.entries(meme).map(([k, L]) => ({ id: k, ten: defs[k] || k, avatar: av(k), tieng: L.sort(byName) })).sort((a, b) => a.ten.localeCompare(b.ten, 'en')),
  chung: SHARED.filter(([id]) => shared[id]).map(([id, ten, ic]) => ({ id, ten, ic, tieng: shared[id].sort(byName) })) };
fs.writeFileSync(path.join(ROOT, 'assets/audio/kho-sound.json'), JSON.stringify(out));
console.log(`🔊 ${out.tong} tiếng → assets/audio/kho-sound.json · riêng meme: ${out.meme.length} meme / ${Object.values(meme).flat().length} tiếng · dùng chung: ` + out.chung.map(c => `${c.ten.split(' ·')[0]} ${c.tieng.length}`).join(', '));
