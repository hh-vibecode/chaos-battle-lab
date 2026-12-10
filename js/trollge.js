// ==================== 😏👹 TROLL FACE — DẠNG TROLLGE (anh 10/12) ====================
// Thay "dạng ác mộng" cũ: tụt dưới 50% máu → vỏ Troll Face nứt bong ra, con Trollge (ảnh anh gửi) TRỒI LÊN 1.5s kiểu phim kinh dị
// (tay chân mọc ra từng khúc, bẻ gập ngược khớp rồi rắc về chỗ, cổ gãy nghiêng — cả trận đứng hình xem).
// Xong nó bò ra MÉP SÂN, bám tường bò qua lại như nhện (cạnh trên = treo ngược, cạnh bên = xoay ngang, qua GÓC thì thân vòng theo cung bo tròn).
// Địch tới gần: vả vuốt; đủ hồi thì TÓM & QUẬT: 2 tay phóng ra chộp, nhấc bổng lên đầu, quật vào mép tường (≤0.9s, địch đứng hình).
// Địch đứng xa quá lâu → lao thẳng qua sàn vồ rồi bò về tường.
// ⚙️ KHUNG XƯƠNG CHẠY TRONG GAME (anh: "kiểu khớp model 3D", "di chuyển thật chứ không phải ghép"): 10 bộ phận cắt từ ảnh GPT vẽ lại (TG_PARTS.webp),
//   mỗi khung giải IK 2 khúc cho 4 chi · chân tay CẮM CỐ ĐỊNH xuống tường rồi mới nhấc bước (nhóm chéo: tay phải+chân trái / tay trái+chân phải) → không trượt chân;
//   vồ / tóm nội suy mượt giữa các tư thế khoá; biến hình cố ý giật cục 15 khung/s. Tư thế khoá + toạ độ khớp: sinh từ rig Python (_source/trollge).
// Đồng hồ theo tick (60/s) → sim.js / render-match ra cùng trận. Logic (bước chân, ghim địch) chạy trong tick; phần VẼ không dùng Math.random.
const TG_PARTS = new Image(); TG_PARTS.src = 'assets/img/trollface/TG_PARTS.webp';
const TG_RIG = {"parts":{"head":{"r":[629,2,304,319],"piv":[171.5,290.0]},"torso":{"r":[451,2,176,389],"shL":[13.0,11.0],"shR":[162.0,11.0],"neck":[87.5,7.0],"hipL":[26.0,379.0],"hipR":[149.0,379.0],"piv":[87.5,379.0]},"uaL":{"r":[935,2,37,311],"piv":[18.0,6.0],"end":[18.0,304.0]},"uaR":{"r":[974,2,37,311],"piv":[18.0,6.0],"end":[18.0,304.0]},"faL":{"r":[2,2,224,530],"piv":[115.0,6.0],"wrist":[109.5,275.0]},"faR":{"r":[228,2,221,522],"piv":[108.0,6.0],"wrist":[113.5,267.0]},"thL":{"r":[1013,2,37,228],"piv":[18.0,6.0],"end":[18.0,221.0]},"thR":{"r":[1052,2,37,228],"piv":[17.5,6.0],"end":[18.0,221.0]},"shL":{"r":[1182,2,89,210],"piv":[69.0,6.0],"wrist":[56.5,193.0]},"shR":{"r":[1091,2,89,211],"piv":[19.0,6.0],"wrist":[30.5,192.0]}},"len":{"ua":298.0,"th":215.0,"fa":265.1,"sh":186.9},"lw":1.45,"tw":1.3,"keys":{"morph":[{"hip":[0.0,-12.0],"T":0,"H":8,"tsy":0.35,"armL":[28,22,0,0],"armR":[-140,-5,0,0],"legL":[22,-8,0,0],"legR":[-22,4,0,0]},{"hip":[0.0,-12.0],"T":0,"H":-8,"tsy":0.35,"armL":[28,22,0,0],"armR":[-140,-5,0,0],"legL":[22,-8,0,0],"legR":[-22,4,0,0]},{"hip":[0.0,-14.0],"T":0,"H":-60,"tsy":0.6,"armL":[28,22,0,0],"armR":[-140,-5,0,0],"legL":[22,-8,0,0],"legR":[-22,4,0,0]},{"hip":[0.0,-14.0],"T":4,"H":-62,"tsy":0.6,"armL":[28,22,0,0],"armR":[-140,-5,0,0],"legL":[22,-8,0,0],"legR":[-22,4,0,0]},{"hip":[0.0,-14.0],"T":4,"H":-60,"tsy":0.62,"armL":[28,22,0,0],"armR":[-170,0,0.45,0],"legL":[22,-8,0,0],"legR":[-22,4,0,0]},{"hip":[0.0,-15.0],"T":6,"H":-55,"tsy":0.65,"armL":[28,22,0,0],"armR":[-150,150,1,0.5],"legL":[22,-8,0,0],"legR":[-22,4,0,0]},{"hip":[0.0,-15.0],"T":-4,"H":40,"tsy":0.66,"armL":[28,22,0,0],"armR":[-150,-20,1,1],"legL":[22,-8,0,0],"legR":[-22,4,0,0]},{"hip":[0.0,-16.0],"T":-4,"H":42,"tsy":0.68,"armL":[160,0,0.5,0],"armR":[-145,-22,1,1],"legL":[22,-8,0,0],"legR":[-22,4,0,0]},{"hip":[0.0,-16.0],"T":0,"H":35,"tsy":0.7,"armL":[130,-150,1,0.6],"armR":[-140,-25,1,1],"legL":[22,-8,0,0],"legR":[-22,4,0,0]},{"hip":[0.0,-18.0],"T":0,"H":30,"tsy":0.8,"armL":[130,30,1,1],"armR":[-140,-25,1,1],"legL":[22,-8,0,0],"legR":[-22,4,0,0]},{"hip":[0.0,-120.0],"T":-8,"H":25,"tsy":0.85,"armL":[110,30,1,1],"armR":[-120,-20,1,1],"legL":[60,0,0.5,0],"legR":[-60,0,0.5,0]},{"hip":[0.0,-230.0],"T":-8,"H":20,"tsy":0.92,"armL":[100,25,1,1],"armR":[-110,-15,1,1],"legL":[40,140,1,0.6],"legR":[-40,-140,1,0.6]},{"hip":[0.0,-385.0],"T":-8,"H":10,"tsy":1,"armL":[60,25,1,1],"armR":[-120,-10,1,1],"legL":[25,-15,1,1],"legR":[-25,10,1,1]},{"hip":[0.0,-388.0],"T":-4,"H":-90,"tsy":1,"armL":[50,20,1,1],"armR":[-125,-15,1,1],"legL":[25,-15,1,1],"legR":[-25,10,1,1]},{"hip":[0.0,-388.0],"T":-4,"H":-92,"tsy":1,"armL":[50,20,1,1],"armR":[-125,-70,1,1],"legL":[25,-15,1,1],"legR":[-25,10,1,1]},{"hip":[5.0,-390.0],"T":15,"H":22,"tsy":1,"armL":[40,10,1,1],"armR":[-125,-5,1,1],"legL":[25,-15,1,1],"legR":[-25,10,1,1]},{"hip":[-5.0,-395.0],"T":-20,"H":-20,"tsy":1,"armL":[160,40,1,1],"armR":[-160,-40,1,1],"legL":[28,-12,1,1],"legR":[-28,12,1,1]},{"hip":[-11.0,-395.0],"T":-22,"H":-15,"tsy":1,"armL":[158,45,1,1],"armR":[-162,-35,1,1],"legL":[28,-12,1,1],"legR":[-28,12,1,1]},{"hip":[1.0,-393.0],"T":-21,"H":-18,"tsy":1,"armL":[162,38,1,1],"armR":[-158,-42,1,1],"legL":[28,-12,1,1],"legR":[-28,12,1,1]},{"hip":[0.0,-400.0],"T":-8,"H":-14,"tsy":1,"armL":[28,22,1,1],"armR":[-140,-5,1,1],"legL":[22,-8,1,1],"legR":[-22,4,1,1]},{"hip":[0.0,-400.0],"T":-8,"H":-14,"tsy":1,"armL":[30,28,1,1],"armR":[-140,-12,1,1],"legL":[22,-8,1,1],"legR":[-22,4,1,1]},{"hip":[0.0,-400.0],"T":-8,"H":-18,"tsy":1,"armL":[28,22,1,1],"armR":[-140,-5,1,1],"legL":[22,-8,1,1],"legR":[-22,4,1,1]}],"atk":[{"hip":[0.0,-300.0],"T":60,"H":-30,"tsy":1,"armL":[140,150,1,1],"armR":[-150,-150,1,1],"legL":[43.2,9.4,1,1],"legR":[67.2,-72.0,1,1]},{"hip":[0.0,-300.0],"T":35,"H":-20,"tsy":1,"armL":[170,175,1,1],"armR":[-175,-170,1,1],"legL":[52.2,-5.5,1,1],"legR":[72.2,-58.1,1,1]},{"hip":[0.0,-315.0],"T":20,"H":-10,"tsy":1,"armL":[-170,-160,1,1],"armR":[-200,-190,1,1],"legL":[52.9,-9.0,1,1],"legR":[68.4,-50.5,1,1]},{"hip":[0.0,-315.0],"T":30,"H":5,"tsy":1,"armL":[-120,-90,1,1],"armR":[-100,-60,1,1],"legL":[49.1,-4.4,1,1],"legR":[69.3,-54.1,1,1]},{"hip":[0.0,-300.0],"T":45,"H":0,"tsy":1,"armL":[-95,-60,1,1],"armR":[-75,-35,1,1],"legL":[48.8,-0.3,1,1],"legR":[71.3,-63.0,1,1]},{"hip":[0.0,-300.0],"T":62,"H":-20,"tsy":1,"armL":[-60,-40,1,1],"armR":[-85,-50,1,1],"legL":[42.3,10.9,1,1],"legR":[66.4,-73.3,1,1]}],"grab":[{"hip":[0.0,-300.0],"T":50,"H":-30,"tsy":1,"armL":[150,160,1,1],"armR":[-160,-150,1,1],"legL":[47.0,2.7,1,1],"legR":[70.3,-65.8,1,1]},{"hip":[0.0,-310.0],"T":30,"H":-20,"tsy":1,"armL":[178,172,1,1],"armR":[-185,-175,1,1],"legL":[50.8,-5.6,1,1],"legR":[70.3,-54.7,1,1]},{"hip":[0.0,-315.0],"T":25,"H":-5,"tsy":1,"armL":[-92.4,-97.1,1,1],"armR":[-79.6,-144.6,1,1],"legL":[51.0,-6.8,1,1],"legR":[69.0,-52.2,1,1]},{"hip":[0.0,-315.0],"T":22,"H":0,"tsy":1,"armL":[-88.7,-93.0,1,1],"armR":[-82.8,-125.2,1,1],"legL":[52.1,-8.1,1,1],"legR":[68.6,-51.2,1,1]},{"hip":[0.0,-320.0],"T":15,"H":-15,"tsy":1,"armL":[-88.1,-135.6,1,1],"armR":[-89.1,-175.0,1,1],"legL":[53.3,-9.9,1,1],"legR":[66.6,-48.3,1,1]},{"hip":[0.0,-325.0],"T":5,"H":-35,"tsy":1,"armL":[-103.9,-166.9,1,1],"armR":[-115.2,160.6,1,1],"legL":[55.6,-12.3,1,1],"legR":[63.4,-45.0,1,1]},{"hip":[0.0,-325.0],"T":0,"H":-45,"tsy":1,"armL":[-110.3,-159.6,1,1],"armR":[-114.9,165.3,1,1],"legL":[57.6,-13.6,1,1],"legR":[62.1,-43.9,1,1]},{"hip":[0.0,-322.0],"T":10,"H":20,"tsy":1,"armL":[-102.7,-173.3,1,1],"armR":[-119.8,157.2,1,1],"legL":[54.6,-11.3,1,1],"legR":[65.2,-46.6,1,1]},{"hip":[0.0,-305.0],"T":45,"H":5,"tsy":1,"armL":[-40.1,-108.5,1,1],"armR":[-44.6,-152.6,1,1],"legL":[47.0,1.1,1,1],"legR":[70.4,-62.3,1,1]},{"hip":[0.0,-290.0],"T":70,"H":-10,"tsy":1,"armL":[-38.1,-43.0,1,1],"armR":[-15.2,-97.1,1,1],"legL":[44.0,12.6,1,1],"legR":[63.5,-80.9,1,1]},{"hip":[0.0,-270.0],"T":72,"H":-25,"tsy":1,"armL":[-39.7,-44.7,1,1],"armR":[-16.8,-102.1,1,1],"legL":[51.9,7.2,1,1],"legR":[63.2,-87.7,1,1]},{"hip":[0.0,-285.0],"T":68,"H":-40,"tsy":1,"armL":[-9.5,-47.6,1,1],"armR":[-3.4,-93.1,1,1],"legL":[47.0,9.3,1,1],"legR":[65.0,-80.6,1,1]},{"hip":[0.0,-300.0],"T":68,"H":-30.0,"tsy":1,"armL":[-13.1,-37.8,1,1],"armR":[-54.6,-59.5,1,1],"legL":[39.3,16.0,1,1],"legR":[63.7,-77.3,1,1]}]}};
const TG_HP = 0.3;          // mốc hoá Trollge — dạng CUỐI (anh 10/12: thường → nhện 60% → Trollge 30%)
const TG_MORPH = 90;        // 1.5s biến hình (tick) — cả trận đứng hình
const TG_ATK = 24, TG_ATK_HIT = 12, TG_CD = 30, TG_DMG = 90;   // vả vuốt
const TG_GRAB_DUR = [5, 4, 4, 3, 4, 4, 4, 3, 3, 3, 5, 4, 6];  // tóm & quật: thời lượng từng tư thế khoá (tick) = 52 tick ≈ 0.87s
const TG_GRAB_LATCH = 3, TG_GRAB_SLAM = 9, TG_GRAB_DMG = 160, TG_GRAB_CD = 300;
const TG_SPD = 4.4, TG_LEAP_SPD = 9.5, TG_LEAP_AFTER = 180, TG_LEAP_MAX = 80;
const TG_K = 0.0052;        // 1 đơn vị rig = size × hệ số (đứng thẳng ≈ 6 × size, bò ≈ 3.6 × size — anh: "to tí mới đáng sợ")
const TG_SIZE_K = 1.3;      // hitbox to hơn dạng thường 30%
const TG_RC = 120;           // bán kính bo góc đường bò (thân vòng qua góc sân mượt)
const TG_SNAPS = { 4: 'tg_crack', 7: 'tg_crack', 10: 'tg_crack', 13: 'tg_snap', 15: 'tg_snap', 16: 'tf_nightmare' };   // 16: giơ vuốt → tiếng gầm rình mồi cũ   // khung biến hình → tiếng rắc xương
const TG_FEET = { armR: { x: 770, st: 200, lift: 95, g: 0 }, legL: { x: -230, st: 130, lift: 70, g: 0 }, armL: { x: 590, st: 180, lift: 95, g: 1 }, legR: { x: 40, st: 130, lift: 70, g: 1 } };
const TG_BLANK = (() => { const im = new Image(); im._noMask = true; im.onload = () => { im._crop = { sx: 0, sy: 0, sw: 1, sh: 1 }; }; im.src = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII='; return im; })();   // thân thường vẽ "trong suốt" → pipeline vẫn vẽ thanh máu
const TG_LIGHT = 60, TG_DARK0 = 42, TG_DARK1 = 56, TG_JUMP = 47;   // 💡 (anh 10/12) đèn chập chờn mỗi 1s: sáng → nháy → TẮT phụt (đổi chỗ trong bóng tối) → bật lại
const TG_EYE = [[102, 81], [192, 78]];   // 2 mắt trên ảnh đầu (toạ độ ô bộ phận) → loé trắng trong bóng tối
let tgFx = [], tgSplat = [];
const TG_KB = 13;   // lực văng khi vả trúng
function _tgH(n) { n = (n ^ 61) ^ (n >>> 16); n = (n + (n << 3)) >>> 0; n ^= n >>> 4; n = Math.imul(n, 0x27d4eb2d) >>> 0; n ^= n >>> 15; return (n >>> 0) / 4294967296; }   // băm 0..1 (không đụng Math.random của trận)

// ---------- toán khung xương (độ, quy ước: góc 0 = chi chỉ thẳng XUỐNG, dương = quay chiều kim đồng hồ trên màn hình) ----------
const _tgR2 = Math.PI / 180;
function _tgDir(a) { const r = a * _tgR2; return [-Math.sin(r), Math.cos(r)]; }
function _tgAng(vx, vy) { return Math.atan2(-vx, vy) / _tgR2; }
function _tgXf(n, key, dst, a, sx, sy) { const P = TG_RIG.parts[n], pv = P.piv, q = P[key], r = a * _tgR2, c = Math.cos(r), s = Math.sin(r), lx = (q[0] - pv[0]) * sx, ly = (q[1] - pv[1]) * sy; return [dst[0] + c * lx - s * ly, dst[1] + s * lx + c * ly]; }
function _tgIK(root, tgt, l1, l2, bend) {
  const vx = tgt[0] - root[0], vy = tgt[1] - root[1]; let D = Math.hypot(vx, vy); D = Math.max(Math.abs(l1 - l2) + 1, Math.min(D, (l1 + l2) * 0.999));
  const al = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D)))) / _tgR2;
  const a1 = _tgAng(vx, vy) + bend * al, d = _tgDir(a1), ex = root[0] + l1 * d[0], ey = root[1] + l1 * d[1];
  return [a1, _tgAng(tgt[0] - ex, tgt[1] - ey)];
}
function _tgLerpA(a, b, k) { let d = b - a; while (d > 180) d -= 360; while (d < -180) d += 360; return a + d * k; }
function _tgEase(u) { return u * u * (3 - 2 * u); }
// tư thế: {hip:[x,y], T, H, tsy, armL:[a1,a2,s1,s2] | {t:[x,y], b}, ...} → khớp (rig cục bộ: gốc = điểm chạm tường, y xuống)
function _tgJoints(p) {
  const TW = TG_RIG.tw, j = {};
  for (const k of ['shL', 'shR', 'neck', 'hipL', 'hipR']) j[k] = _tgXf('torso', k, p.hip, p.T, TW, p.tsy || 1);
  const L = TG_RIG.len, limbs = {};
  for (const kind of ['arm', 'leg']) for (const sd of ['L', 'R']) {
    const nm = kind + sd, up = kind === 'arm' ? 'ua' : 'th', lo = kind === 'arm' ? 'fa' : 'sh', root = j[(kind === 'arm' ? 'sh' : 'hip') + sd], sp = p[nm];
    let a1, a2, s1 = 1, s2 = 1;
    if (sp && sp.t) { [a1, a2] = _tgIK(root, sp.t, L[up], L[lo], sp.b); } else { [a1, a2, s1, s2] = sp || [0, 0, 1, 1]; }
    const d1 = _tgDir(a1), el = [root[0] + L[up] * s1 * d1[0], root[1] + L[up] * s1 * d1[1]], d2 = _tgDir(a2);
    const hand = [el[0] + (L[lo] * s2 + 95) * d2[0], el[1] + (L[lo] * s2 + 95) * d2[1]];
    limbs[nm] = { root, el, a1, a2, s1, s2, up: up + sd, lo: lo + sd, hand };
  }
  return { j, limbs };
}
// tư thế khoá → nội suy (góc chi theo đường ngắn nhất)
function _tgMix(a, b, u) {
  const o = { hip: [a.hip[0] + (b.hip[0] - a.hip[0]) * u, a.hip[1] + (b.hip[1] - a.hip[1]) * u], T: _tgLerpA(a.T, b.T, u), H: _tgLerpA(a.H, b.H, u), tsy: a.tsy + (b.tsy - a.tsy) * u };
  for (const nm of ['armL', 'armR', 'legL', 'legR']) { const x = a[nm], y = b[nm]; o[nm] = [_tgLerpA(x[0], y[0], u), _tgLerpA(x[1], y[1], u), x[2] + (y[2] - x[2]) * u, x[3] + (y[3] - x[3]) * u]; }
  return o;
}
function _tgKeyAt(keys, durs, t) {   // t (tick) → tư thế nội suy mượt
  let acc = 0;
  for (let i = 0; i < keys.length - 1; i++) { const d = durs[i]; if (t < acc + d) return _tgMix(keys[i], keys[i + 1], _tgEase((t - acc) / d)); acc += d; }
  return keys[keys.length - 1];
}

// ---------- đường bò: chu vi sân, GÓC BO TRÒN (thân xoay liền mạch qua góc) ----------
const _tgEdgeN = [[0, -1], [1, 0], [0, 1], [-1, 0]];   // pháp tuyến hướng RA NGOÀI: trên, phải, dưới, trái
function _tgSharp(s) {   // điểm trên tường thật (chân tay cắm vào đây)
  const P = 2 * (W + H); s = ((s % P) + P) % P;
  if (s < W) return [s, 0]; s -= W; if (s < H) return [W, s]; s -= H; if (s < W) return [W - s, H]; s -= W; return [0, H - s];
}
function _tgPt(s) {   // điểm thân bám (bo góc) + pháp tuyến ngoài + góc xoay khung
  const P = 2 * (W + H); s = ((s % P) + P) % P;
  const C = [W, W + H, 2 * W + H, 2 * W + 2 * H], K = [[W, 0], [W, H], [0, H], [0, 0]], rc = Math.min(TG_RC, W / 4, H / 4);
  for (let i = 0; i < 4; i++) {
    let ds = s - C[i]; if (i === 3 && s < rc) ds = s;   // góc trên-trái nằm ở s = 0 / P
    if (Math.abs(ds) < rc) {
      const nA = _tgEdgeN[i], nB = _tgEdgeN[(i + 1) % 4], u = (ds + rc) / (2 * rc), ang0 = Math.atan2(nA[1], nA[0]);
      let dA = Math.atan2(nB[1], nB[0]) - ang0; while (dA > Math.PI) dA -= 2 * Math.PI; while (dA < -Math.PI) dA += 2 * Math.PI;
      const an = ang0 + dA * u, nx = Math.cos(an), ny = Math.sin(an), qx = K[i][0] - rc * nA[0] - rc * nB[0], qy = K[i][1] - rc * nA[1] - rc * nB[1];
      return { x: qx + rc * nx, y: qy + rc * ny, nx, ny, th: Math.atan2(-nx, ny) };
    }
  }
  const p = _tgSharp(s), e = s < W ? 0 : s < W + H ? 1 : s < 2 * W + H ? 2 : 3, n = _tgEdgeN[e];
  return { x: p[0], y: p[1], nx: n[0], ny: n[1], th: Math.atan2(-n[0], n[1]) };
}
function _tgProj(x, y) {
  const d = [y, W - x, H - y, x], k = d.indexOf(Math.min(d[0], d[1], d[2], d[3]));
  const cx = Math.max(0, Math.min(W, x)), cy = Math.max(0, Math.min(H, y));
  return k === 0 ? cx : k === 1 ? W + cy : k === 2 ? W + H + (W - cx) : 2 * W + H + (H - cy);
}
function _tgSdiff(a, b) { const P = 2 * (W + H); let d = b - a; if (d > P / 2) d -= P; if (d < -P / 2) d += P; return d; }
function _tgR(f) { return f.size; }   // tâm hitbox cách tường = đúng giới hạn kẹp của game (W−size)
function _tgK(f) { return f.size * TG_K; }
function _tgReach(f, e) { return f.size + (e.size || 30) + f.size * 1.2; }
// khung toạ độ: điểm chạm C, góc th, lật fl → đổi rig cục bộ ↔ sân
function _tgFrame(f) {
  const G = f._tg, R = _tgR(f), th = G.th, dn = [-Math.sin(th), Math.cos(th)];
  return { cx: f.x + dn[0] * R, cy: f.y + dn[1] * R, th, c: Math.cos(th), s: Math.sin(th), k: _tgK(f), fx: G.fl ? -1 : 1 };
}
function _tgToW(F, p) { const lx = p[0] * F.k * F.fx, ly = p[1] * F.k; return [F.cx + F.c * lx - F.s * ly, F.cy + F.s * lx + F.c * ly]; }
function _tgToL(F, x, y) { const dx = x - F.cx, dy = y - F.cy; return [(F.c * dx + F.s * dy) / (F.k * F.fx), (-F.s * dx + F.c * dy) / F.k]; }

// ---------- vào dạng ----------
function _tgOn(f) { return !!(f && f._tg); }
function _tgStart(f) {
  if (f._tg) return;
  f._tfNightmare = true;            // thôi nuốt/nhổ (−25% sát thương nhận giờ CHỈ dạng Trollge — xem takeDamage)
  _tfShedShell(f);                  // 🥚 vỏ Troll Face nứt 3 mảnh bong ra — gọi TRƯỚC khi đổi size
  f.size = (f._tfBaseSize || f.size) * TG_SIZE_K;   // từ dạng nhện (to ×1.794) về cỡ Trollge
  f._tg = { ph: 'morph', t: 0, s: 0, atk: 0, cd: 0, gcd: 60, gr: null, far: 0, mv: 0, spd: 0, th: 0, fl: false, leapT: 0, snd: {}, feet: null };
  f.vx = 0; f.vy = 0;
  battleFreezeTimer = Math.max(battleFreezeTimer || 0, TG_MORPH);
  playSample('tg_bell', 0.75, 1.6);   // 🔔 chuông Trollge (meme gốc) — vỏ vừa nứt
  addShake(8, 14);
}
function _tgMorphStep(f) {
  const G = f._tg; if (!G || G.ph !== 'morph') return;
  G.t++;
  const fr = Math.floor(G.t / TG_MORPH * TG_RIG.keys.morph.length);
  if (TG_SNAPS[fr] && !G.snd[fr]) { G.snd[fr] = 1; playSample(TG_SNAPS[fr], TG_SNAPS[fr] === 'tf_nightmare' ? 0.7 : 0.85, TG_SNAPS[fr] === 'tf_nightmare' ? 1.2 : null); addShake(4, 6); }
  if (G.t >= TG_MORPH) G.ph = 'go';
}
// ---------- bước chân: chi cắm cố định trên tường, lệch xa chỗ lý tưởng mới nhấc bước ----------
function _tgFeetInit(f) {
  const G = f._tg, dl = G.fl ? 1 : -1, k = _tgK(f); G.feet = {};
  for (const nm in TG_FEET) G.feet[nm] = { su: G.s + TG_FEET[nm].x * k * dl, t: -1, su0: 0, su1: 0, D: 1 };
}
function _tgFeetStep(f) {
  const G = f._tg; if (!G.feet) _tgFeetInit(f);
  const F = _tgFrame(f), busy = [0, 0];
  for (const nm in G.feet) if (G.feet[nm].t >= 0) busy[TG_FEET[nm].g]++;
  for (const nm in G.feet) {
    const ft = G.feet[nm], cf = TG_FEET[nm];
    if (ft.t >= 0) { ft.t++; const u = Math.min(1, ft.t / ft.D); ft.su = ft.su0 + _tgSdiff(ft.su0, ft.su1) * _tgEase(u); if (u >= 1) ft.t = -1; continue; }
    const p = _tgSharp(ft.su), lx = _tgToL(F, p[0], p[1])[0], err = lx - cf.x;
    if (Math.abs(err) > cf.st * 0.55 && !busy[1 - cf.g]) {
      const dl = G.fl ? 1 : -1, tx = cf.x - Math.sign(err) * cf.st * 0.4;
      ft.su0 = ft.su; ft.su1 = G.s + tx * F.k * dl; ft.t = 0; ft.D = Math.round(Math.max(6, Math.min(14, 14 - G.spd * 1.6))); busy[cf.g]++;
      if (nm === 'armR' && G.spd > 2.5 && (tick & 1)) playSample('tg_snap', 0.12, 0.12);   // tiếng tách nhỏ khi vuốt cắm xuống lúc chạy nhanh
    }
  }
}
function _tgHit(f, e, dmg, slam) {
  if (!e || e.dead) return;
  e.takeDamage(dmg, f);
  const a = Math.atan2(e.y - f.y, e.x - f.x), sd = ((tick * 2654435761) ^ (f.slotIdx * 97)) >>> 0;
  if (!slam && fighters.includes(e) && !_hardCC(e)) { e.vx += Math.cos(a) * TG_KB; e.vy += Math.sin(a) * TG_KB; }   // 💥 vả trúng là VĂNG đi
  hitStopFrames = Math.max(hitStopFrames || 0, slam ? 5 : 3);   // khựng hình 1 nhịp cho có lực
  tgFx.push({ e, x: e.x, y: e.y, a, s: e.size || 30, b: tick, sd });
  for (let i = 0; i < 3; i++) { const h = _tgH(sd + i * 13), d = (e.size || 30) * (0.6 + 0.9 * h); tgSplat.push({ x: e.x + Math.cos(a + (h - 0.5)) * d, y: e.y + Math.sin(a + (h - 0.5)) * d, r: (e.size || 30) * (0.18 + 0.2 * _tgH(sd + i * 7 + 1)), b: tick, sd: sd + i }); }
  if (tgSplat.length > 24) tgSplat.splice(0, tgSplat.length - 24);
  playSample('tg_claw', 0.8); addShake(slam ? 14 : 8, slam ? 16 : 10);
}
function _tgRelease(f) { const g = f._tg && f._tg.gr; if (g && g.e) { g.e._tgHeld = false; } if (f._tg) f._tg.gr = null; }
function _tgGrabPose(f) { const g = f._tg.gr; return _tgKeyAt(TG_RIG.keys.grab, TG_GRAB_DUR, g.t); }
function _tgHandW(f, pose) { const F = _tgFrame(f), J = _tgJoints(pose), a = J.limbs.armL.hand, b = J.limbs.armR.hand; return _tgToW(F, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); }
// 💡 ĐÈN CHẬP CHỜN (jumpscare): mỗi 1s đèn tắt phụt ~0.23s; giữa lúc tối nó ĐỔI CHỖ trên tường (sát lại phía địch, lúc trái lúc phải) → bật đèn lên đã ở chỗ khác
function _tgLight(f) {
  const G = f._tg; G.lt = (G.lt || 0) + 1; const t = G.lt % TG_LIGHT;
  if (t === TG_DARK0) playSample('tg_snap', 0.25, 0.1);   // tách — bóng đèn tắt
  if (t !== TG_JUMP || G.ph !== 'wall' || G.gr || G.atk > 0) return;
  const e = f.enemy; if (!e || e.dead) return;
  const n = (G.jn = (G.jn || 0) + 1), side = (n & 1) ? 1 : -1, near = n % 3 !== 0;
  const P = 2 * (W + H), sE = _tgProj(e.x, e.y), k = _tgK(f);
  G.s = (((near ? sE + side * (380 + 120 * ((n >> 1) % 2)) * k : G.s + side * P * 0.3) % P) + P) % P;   // 2/3 lần: hiện ngay cạnh địch · 1/3: dạt sang chỗ khác
  const c = _tgPt(G.s), R = _tgR(f); f.x = c.x - c.nx * R; f.y = c.y - c.ny * R; G.th = c.th;
  const F = _tgFrame(f); G.fl = ((e.x - F.cx) * F.c + (e.y - F.cy) * F.s) < 0;
  G.feet = null; _tgFeetInit(f); G.spd = 0;
}
function _tgDarkK(f) {
  const G = f._tg; if (!G || G.ph === 'morph' || f.dead) return 0; const t = (G.lt || 0) % TG_LIGHT;
  if (t >= TG_DARK0 && t < TG_DARK1) return 1;
  if (t >= 34 && t < TG_DARK0) return [0, 0.55, 0, 0.75, 0.2, 0.8, 0, 0.6][t - 34];   // bóng đèn sắp tắt: nháy
  if (t >= TG_DARK1) return [0.7, 0.2, 0.5, 0][t - TG_DARK1];                         // bật lại chập chờn
  return 0;
}
function _tgDarkDraw() {
  for (const f of fighters) {
    if (!f._tg || f.dead) continue; const D = _tgDarkK(f); if (D <= 0.01) continue;
    const B = Math.max(W, H) * 4;
    ctx.save(); ctx.fillStyle = `rgba(3,1,6,${0.92 * D})`; ctx.fillRect(-B, -B, B * 2 + W, B * 2 + H);
    if (f._tgEyes && D > 0.5) {   // 👀 chỉ còn 2 con mắt trắng lơ lửng trong bóng tối
      ctx.globalCompositeOperation = 'lighter';
      for (const q of f._tgEyes) { const r = f.size * 0.16, g = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], r); g.addColorStop(0, `rgba(255,255,255,${0.95 * D})`); g.addColorStop(0.35, `rgba(235,225,255,${0.5 * D})`); g.addColorStop(1, 'rgba(200,180,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.restore();
    if (!duoCtx) for (const o of fighters) {   // luật: thanh máu không biến mất → vẽ lại NỔI trên lớp tối
      const hb = o._hbLast; if (!hb || o.dead) continue;
      _hpBarPaint(hb.x, hb.hy, hb.bw, hb.h, { hp: Math.max(0, o.hp), max: o.maxHp, trail: Math.max(o.hp, o._hpTrail || o.hp), num: hb.n, ncol: '#ffffff', col: ffa3Ctx ? _teamColor(o.team) : _hpCol(Math.max(0, o.hp) / o.maxHp) });
      if (typeof _cdPaint === 'function') _cdPaint(o, hb.x - hb.bw / 2, hb.hy + hb.h + hb.h * 0.45, hb.bw);
    }
    break;
  }
}
// 🕷️ di chuyển — trả true để bỏ qua moveLogic thường
function _tgMove(f) {
  const G = f._tg; if (!G) return false;
  f.vx = 0; f.vy = 0;
  if (G.ph === 'morph') { _tgMorphStep(f); return true; }
  _tgLight(f);
  if ((f.stun || 0) > 0 || (typeof _hardCC === 'function' && _hardCC(f))) { _tgRelease(f); G.spd = 0; return true; }   // bị khống chế: buông địch, đứng 1 khung
  if (G.cd > 0) G.cd--; if (G.gcd > 0) G.gcd--;
  const e = f.enemy;
  if (G.gr) {   // ✋ TÓM & QUẬT
    const g = G.gr; g.t++;
    const acc = (n) => TG_GRAB_DUR.slice(0, n).reduce((a, b) => a + b, 0);
    if (g.t === acc(TG_GRAB_LATCH) && g.e && !g.e.dead && Math.hypot(g.e.x - f.x, g.e.y - f.y) < _tgReach(f, g.e) * 1.35) { g.held = true; g.e._tgHeld = true; playSample('tg_scare', 0.45, 0.55); }   // 😱 jumpscare (Scary Maze) đúng lúc chộp
    if (g.held && g.e) {
      if (g.e.dead) { _tgRelease(f); return true; }
      const h = _tgHandW(f, _tgGrabPose(f)), r = g.e.size || 30;
      g.e.x = Math.max(r, Math.min(W - r, h[0])); g.e.y = Math.max(r, Math.min(H - r, h[1])); g.e.vx = 0; g.e.vy = 0;
      if (g.t === acc(TG_GRAB_SLAM)) {
        g.e._tgHeld = false; g.held = false;
        _tgHit(f, g.e, TG_GRAB_DMG, true); g.e.stun = Math.max(g.e.stun || 0, 20);
        playSample('se_wall_break', 0.7, 0.6);
        if (typeof _fdAdd === 'function') _fdAdd('pit', g.e.x, g.e.y, (g.e.size || 30) * 1.1, tick * 7 + 3);
      }
    }
    if (g.t >= acc(TG_GRAB_DUR.length)) { _tgRelease(f); if (G.ph === 'leap') G.ph = 'go'; }
    if (G.ph === 'wall') _tgFeetStep(f);
    return true;
  }
  if (G.atk > 0) {   // vả vuốt
    G.atk--;
    if (G.atk === TG_ATK - TG_ATK_HIT && e && !e.dead && Math.hypot(e.x - f.x, e.y - f.y) < _tgReach(f, e) * 1.2) _tgHit(f, e, TG_DMG);
    if (G.atk === 0 && G.ph === 'leap') G.ph = 'go';
    if (G.ph === 'wall') _tgFeetStep(f);
    return true;
  }
  if (!e || e.dead) return true;
  const de = Math.hypot(e.x - f.x, e.y - f.y), reach = _tgReach(f, e);
  const face = () => { if (G.ph === 'wall') { const F = _tgFrame(f); G.fl = ((e.x - F.cx) * F.c + (e.y - F.cy) * F.s) < 0; } else G.fl = e.x < f.x; };   // quay mặt (trục dọc tường) về phía địch
  if (de < reach && G.gcd <= 0 && G.ph !== 'go') { face(); G.gr = { t: 0, e, held: false }; G.gcd = TG_GRAB_CD; G.cd = TG_CD; G.far = 0; G.spd = 0; return true; }
  if (de < reach && G.cd <= 0) { face(); G.atk = TG_ATK; G.cd = TG_CD; G.far = 0; G.spd = 0; return true; }
  const R = _tgR(f);
  if (G.ph === 'go' || G.ph === 'leap') {   // chạy thẳng qua sàn: về tường gần nhất / vồ địch
    let tx, ty;
    if (G.ph === 'go') { const s = _tgProj(f.x, f.y), c = _tgPt(s); tx = c.x - c.nx * R; ty = c.y - c.ny * R; G.s = s; }
    else { tx = e.x; ty = e.y; if (++G.leapT > TG_LEAP_MAX) G.ph = 'go'; }
    const dx = tx - f.x, dy = ty - f.y, d = Math.hypot(dx, dy), v = TG_LEAP_SPD;
    if (G.ph === 'go' && d <= v + 1.5) { f.x = tx; f.y = ty; G.ph = 'wall'; G.th = _tgPt(G.s).th; G.feet = null; _tgFeetInit(f); return true; }
    if (d > 0.01) { f.x += dx / d * Math.min(v, d); f.y += dy / d * Math.min(v, d); G.mv += Math.min(v, d); G.spd = v; G.fl = dx < 0; }
    G.th = _tgLerpA(G.th / _tgR2, 0, 0.3) * _tgR2;
    return true;
  }
  // 'wall': bò dọc chu vi về điểm gần địch nhất — nhịp rình: lao — khựng — lao (băm theo tick, không Math.random)
  const P = 2 * (W + H), ds = _tgSdiff(G.s, _tgProj(e.x, e.y));
  const ph = tick * 0.17 + f.slotIdx * 1.7, burst = Math.max(0, Math.sin(ph)) * 1.5 + Math.max(0, Math.sin(ph * 0.37 + 1)) * 0.6;
  const vT = Math.abs(ds) > 6 ? TG_SPD * burst : 0;
  G.spd += (vT - G.spd) * 0.35;
  if (G.spd > 0.15 && Math.abs(ds) > 2) { const m = Math.sign(ds) * Math.min(Math.abs(ds), G.spd), nf = m > 0; if (nf !== G.fl && Math.abs(ds) > 30) G.fl = nf; G.s = ((G.s + m) % P + P) % P; G.mv += Math.abs(m); }
  const c = _tgPt(G.s);
  f.x = c.x - c.nx * R; f.y = c.y - c.ny * R;
  G.th = c.th;   // góc đã bo tròn sẵn → liền mạch
  _tgFeetStep(f);
  if (++G.far > TG_LEAP_AFTER && de > reach * 1.5) { G.ph = 'leap'; G.leapT = 0; G.far = 0; }
  return true;
}
// ---------- dựng tư thế để vẽ ----------
function _tgPose(f, F) {
  const G = f._tg, KS = TG_RIG.keys;
  if (G.ph === 'morph') return KS.morph[Math.min(KS.morph.length - 1, Math.floor(G.t / TG_MORPH * KS.morph.length))];   // cố ý giật cục
  // thân: hạ thấp + chúi theo tốc độ, thở nhẹ, đầu nhìn theo địch + thỉnh thoảng bẻ cổ giật (băm theo tick)
  const sp = Math.min(1, G.spd / 5), hb = Math.floor(tick / 47), snap = ((hb * 2654435761) >>> 0) % 4 === 0 && tick % 47 < 9 ? (((hb >> 1) & 1) ? 48 : -55) : 0;
  let lift = 0; if (G.feet) for (const nm in G.feet) { const ft = G.feet[nm]; if (ft.t >= 0) lift += Math.sin(Math.PI * Math.min(1, ft.t / ft.D)); }
  // tới gần GÓC phía trước → chồm thẳng người (đầu quay vào giữa sân, không thò ra ngoài mép)
  let ck = 0; if (G.ph === 'wall') { const P = 2 * (W + H), dS = G.fl ? 1 : -1; let best = 1e9; for (const c of [0, W, W + H, 2 * W + H, P]) { const d = (c - G.s) * dS; const dd = d < 0 ? d + P : d; best = Math.min(best, dd); } ck = Math.max(0, Math.min(1, 1 - (best - 40) / 200)); }
  const base = { hip: [0, -300 + 26 * sp * (1 - ck) - 9 * lift + 4 * Math.sin(tick * 0.08) - 40 * ck], T: (62 + 10 * sp) * (1 - ck) + 12 * ck + 3 * Math.sin(tick * 0.05), H: -30 + snap + 6 * Math.sin(tick * 0.11), tsy: 1 };
  let p = base;
  if (G.gr) p = Object.assign({}, _tgGrabPose(f));
  else if (G.atk > 0) p = Object.assign({}, _tgKeyAt(KS.atk, [4, 4, 4, 4, 4, 4], TG_ATK - G.atk));
  else {   // tay đi theo bàn tay cắm trên tường
    p = Object.assign({}, base);
  }
  // chân tay cắm tường (IK theo điểm cắm thật); lúc vồ / tóm: chỉ CHÂN cắm, tay theo tư thế khoá
  for (const nm of ['armL', 'armR', 'legL', 'legR']) {
    if ((G.gr || G.atk > 0) && nm.startsWith('arm')) continue;
    let tgt;
    if (G.ph === 'wall' && G.feet) {
      const ft = G.feet[nm], w = _tgSharp(ft.su), l = _tgToL(F, w[0], w[1]), up = ft.t >= 0 ? Math.sin(Math.PI * Math.min(1, ft.t / ft.D)) * TG_FEET[nm].lift : 0;
      tgt = [l[0], Math.min(-28, l[1] - 28) - up];
    } else {   // chạy qua sàn: chu kỳ bước theo quãng đường
      const cf = TG_FEET[nm], phs = ((G.mv / (cf.st * F.k * 1.2)) + (cf.g ? 0.5 : 0) + (nm.startsWith('leg') ? 0.25 : 0)) % 1;
      const x = phs < 0.62 ? cf.x + cf.st * (0.5 - phs / 0.62) : cf.x + cf.st * (-0.5 + (phs - 0.62) / 0.38), y = phs < 0.62 ? -28 : -28 - cf.lift * Math.sin(Math.PI * (phs - 0.62) / 0.38);
      tgt = [x, y];
    }
    p[nm] = { t: tgt, b: 1 };
  }
  return p;
}
const TG_ORDER = ['armL', 'legL', 'torso', 'legR', 'head', 'armR'];
function _tgPart(n, x, y, a, sx, sy) {
  const P = TG_RIG.parts[n], r = P.r;
  ctx.save(); ctx.translate(x, y); ctx.rotate(a * _tgR2); ctx.scale(sx, sy);
  ctx.drawImage(TG_PARTS, r[0], r[1], r[2], r[3], -P.piv[0], -P.piv[1], r[2], r[3]); ctx.restore();
}
// 🎨 vẽ con Trollge (gọi trong _drawBody trước khi vẽ thân thường — thân thường là ảnh trong suốt TG_BLANK)
function _tgDraw(f) {
  const G = f._tg; if (!G || !TG_PARTS.complete || !TG_PARTS.naturalWidth || f.dead) return;
  let F = _tgFrame(f);
  if (G.ph === 'morph') { const k = Math.floor(G.t / 3); F = Object.assign({}, F, { cx: F.cx + ((k * 37) % 7 - 3) * f.size * 0.012 }); }   // rung bần bật lúc mọc tay chân
  const p = _tgPose(f, F), J = _tgJoints(p), LW = TG_RIG.lw, TW = TG_RIG.tw;
  ctx.save(); ctx.translate(F.cx, F.cy); ctx.rotate(F.th); ctx.scale(F.k * F.fx, F.k);
  for (const o of TG_ORDER) {
    if (o === 'torso') { _tgPart('torso', p.hip[0], p.hip[1], p.T, TW, p.tsy || 1); continue; }
    if (o === 'head') { _tgPart('head', J.j.neck[0], J.j.neck[1], p.T + p.H, 1, 1); continue; }
    for (const sd of ['L', 'R']) {
      if (o !== (o.startsWith('arm') ? 'arm' : 'leg') + sd) continue;
      const L = J.limbs[o]; if (L.s1 <= 0.01) continue;
      _tgPart(L.up, L.root[0], L.root[1], L.a1, LW, L.s1);
      if (L.s2 > 0.01) _tgPart(L.lo, L.el[0], L.el[1], L.a2, LW * (L.s2 < 1 ? Math.max(0.3, L.s2) : 1), L.s2);
    }
  }
  ctx.restore();
  { const hp = TG_RIG.parts.head.piv, ha = (p.T + p.H) * _tgR2, c = Math.cos(ha), sn = Math.sin(ha);   // 👀 vị trí 2 mắt (cho lúc tắt đèn)
    f._tgEyes = TG_EYE.map(q => { const lx = q[0] - hp[0], ly = q[1] - hp[1]; return _tgToW(F, [J.j.neck[0] + c * lx - sn * ly, J.j.neck[1] + sn * lx + c * ly]); }); }
  // 🩸 thanh máu trên đỉnh hình thật (đầu / tay đang giơ)
  let top = 1e9; const pts = [J.limbs.armL.hand, J.limbs.armR.hand, J.limbs.armL.el, J.limbs.armR.el];
  const hd = _tgDir(p.T + p.H + 180); pts.push([J.j.neck[0] + hd[0] * 300, J.j.neck[1] + hd[1] * 300]);
  for (const q of pts) top = Math.min(top, _tgToW(F, q)[1]);
  f._tgHalf = Math.max(f.size * 0.6, (f.y - top) / 0.94);
}
// 🩸 VẾT CÀO GORE (anh 10/12: "lực hơn, gore hơn"): 3 nhát rạch cong toạc ra nhanh (mép trắng nóng → thịt đỏ → viền máu thâm), máu phun theo hướng vả, bám theo địch đang văng
function _tgGash(x0, y0, x1, y1, bend, w, u, col, sd) {   // dải lưỡi liềm thon 2 đầu, MÉP RĂNG CƯA, toạc tới u (0..1)
  const N = 12, mx = (x0 + x1) / 2 - (y1 - y0) * bend, my = (y0 + y1) / 2 + (x1 - x0) * bend, L = [], R = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N * u, a = 1 - t, px = a * a * x0 + 2 * a * t * mx + t * t * x1, py = a * a * y0 + 2 * a * t * my + t * t * y1;
    const tx = 2 * a * (mx - x0) + 2 * t * (x1 - mx), ty = 2 * a * (my - y0) + 2 * t * (y1 - my), tl = Math.hypot(tx, ty) || 1, hw = w * Math.sin(Math.PI * Math.min(1, t / Math.max(0.35, u) * 0.999 + 0.001)) * 0.5, jl = 0.6 + 0.8 * _tgH(sd * 31 + i), jr = 0.6 + 0.8 * _tgH(sd * 37 + i + 99);
    L.push([px - ty / tl * hw * jl, py + tx / tl * hw * jl]); R.push([px + ty / tl * hw * jr, py - tx / tl * hw * jr]);
  }
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]); for (const q of L) ctx.lineTo(q[0], q[1]); for (let i = R.length - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]); ctx.closePath(); ctx.fill();
}
function _tgDrawFx() {
  if (!tgFx.length) return;
  tgFx = tgFx.filter(o => tick >= o.b && tick - o.b < 42);
  for (const o of tgFx) {
    const t = tick - o.b, u = Math.min(1, (t + 1) / 3), fade = t < 24 ? 1 : 1 - (t - 24) / 18, S = o.s;
    if (o.e && !o.e.dead && t < 30) { o.x = o.e.x; o.y = o.e.y; }
    ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.a + Math.PI / 2 + 0.55); ctx.globalAlpha = Math.max(0, fade);
    for (let k = -1; k <= 1; k++) {
      const ox = k * S * 0.34, L = S * (1.2 - 0.15 * Math.abs(k)), y0 = -L, y1 = L, b = 0.1 + 0.035 * k, W = S * (0.2 - 0.03 * Math.abs(k)), gs = o.sd + k * 5;
      _tgGash(ox - S * 0.1, y0, ox + S * 0.1, y1, b, W * 1.7, u, 'rgba(120,0,14,0.55)', gs);   // quầng máu loang quanh vết
      _tgGash(ox - S * 0.1, y0, ox + S * 0.1, y1, b, W, u, '#d1001c', gs + 1);                  // mép thịt đỏ tươi, răng cưa
      _tgGash(ox - S * 0.1, y0, ox + S * 0.1, y1, b, W * 0.5, u, t < 2 ? '#fff4ea' : '#240004', gs + 2);   // lòng vết sâu thâm đen (lúc toạc: trắng nóng)
    }
    ctx.restore();
    { // 🩸 máu nhỏ giọt từ vết rạch xuống (theo trục dọc màn hình)
      ctx.save(); ctx.globalAlpha = Math.max(0, fade); ctx.strokeStyle = '#8c0013'; ctx.lineCap = 'round';
      const ca = Math.cos(o.a + Math.PI / 2 + 0.55), sa = Math.sin(o.a + Math.PI / 2 + 0.55);
      for (let i = 0; i < 5; i++) { const h = _tgH(o.sd + i * 41), k = (i % 3) - 1, ly = (h - 0.5) * S * 1.6, lx = k * S * 0.34, px = o.x + ca * lx - sa * ly, py = o.y + sa * lx + ca * ly, len = S * (0.15 + 0.5 * h) * Math.min(1, t / 20);
        ctx.lineWidth = S * (0.05 + 0.04 * h); ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py + len); ctx.stroke(); ctx.fillStyle = '#8c0013'; ctx.beginPath(); ctx.arc(px, py + len, S * (0.04 + 0.03 * h), 0, Math.PI * 2); ctx.fill(); }
      ctx.restore(); }
    if (t < 26) {   // 💦 máu phun theo hướng vả
      ctx.save(); ctx.globalAlpha = Math.max(0, 1 - t / 26); ctx.lineCap = 'round';
      for (let i = 0; i < 22; i++) {
        const h1 = _tgH(o.sd + i * 31), h2 = _tgH(o.sd + i * 17 + 5), an = o.a + (h1 - 0.5) * 1.5, v = S * (0.09 + 0.2 * h2), tt = Math.min(t, 18);
        const px = o.x + Math.cos(an) * v * tt, py = o.y + Math.sin(an) * v * tt + 0.012 * S * tt * tt, r = S * (0.05 + 0.06 * _tgH(o.sd + i * 3));
        ctx.strokeStyle = i % 3 ? '#8a0012' : '#c4001c'; ctx.lineWidth = r * 2; ctx.beginPath(); ctx.moveTo(px - Math.cos(an) * v * 1.2, py - Math.sin(an) * v * 1.2); ctx.lineTo(px, py); ctx.stroke();
      }
      ctx.restore();
    }
  }
}
// 🩸 vũng máu bắn xuống SÀN (lớp mặt sàn — dưới meme), mờ dần trong 2.5s
function _tgDrawFloor() {
  if (!tgSplat.length) return;
  tgSplat = tgSplat.filter(o => tick >= o.b && tick - o.b < 150);
  for (const o of tgSplat) {
    const t = tick - o.b, k = Math.min(1, t / 6), a = t < 100 ? 0.78 : 0.78 * (1 - (t - 100) / 50);
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#5c000c';
    for (let i = 0; i < 4; i++) { const h = _tgH(o.sd * 7 + i), ang = h * Math.PI * 2, d = o.r * 0.7 * _tgH(o.sd + i * 5); ctx.beginPath(); ctx.ellipse(o.x + Math.cos(ang) * d, o.y + Math.sin(ang) * d * 0.6, o.r * k * (0.55 + 0.5 * h), o.r * k * (0.4 + 0.35 * h), ang, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
}
