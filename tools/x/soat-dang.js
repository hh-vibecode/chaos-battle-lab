// 🧍 SOÁT TƯ THẾ (23/12/2026, anh: "tay chân khòe v m") — bắt dáng khoèo / sai khớp trong bảng RG_FORM (js/rig-limb.js). Luật: skill dang-nhan-vat.
//   node tools/x/soat-dang.js                → soát số (tức thì, không cần trình duyệt)
const fs = require('fs'), path = require('path'), vm = require('vm'), ROOT = path.resolve(__dirname, '../..');
const src = fs.readFileSync(path.join(ROOT, 'js/rig-limb.js'), 'utf8'), D = 180 / Math.PI;
const { RG_FORM, _rgForm, _rgAng } = vm.runInNewContext(src + ';({RG_FORM,_rgForm,_rgAng})', { Math, document: {} });
const K = { LEG: 270, AK: 58, AX: 22, UA: 138, FA: 134, L: 205, hF: [26, 2], hN: [-26, -6], sF: [0.72, -66], sN: [0.74, 70] };   // bộ xương chuẩn để đo
let bad = 0;
for (const n in RG_FORM) { const F = RG_FORM[n], f = _rgForm(n, K), L = [], E = [];
  const leg = (ft, o) => { const ax = ft[0] - K.AX * Math.cos(ft[2]) + K.AK * Math.sin(ft[2]), ay = ft[1] - K.AK * Math.cos(ft[2]) - K.AX * Math.sin(ft[2]), d = Math.hypot(ax - f.hx - o[0], ay - f.hy - o[1]) / K.LEG; return { d, x: ax, goi: 2 * Math.asin(Math.min(1, d)) * D, nhac: ft[1] < -8 }; };
  const s = leg(f.fn, K.hN), t = leg(f.ff, K.hF); L.push(`gối sau ${s.goi.toFixed(0)}° trước ${t.goi.toFixed(0)}°`);
  for (const [k, g] of [['sau', s], ['trước', t]]) { if (g.d > 0.997) E.push(`chân ${k} không với tới đất (${g.d.toFixed(2)})`); if (g.goi < 55) E.push(`gối ${k} gập quá (${g.goi.toFixed(0)}°)`); }
  if (!F.feet && !F.xom && s.goi < 120 && t.goi < 120 && !s.nhac && !t.nhac) E.push('CẢ 2 gối đều gập sâu → ngồi xổm khoèo (1 chân phải đạp duỗi ≥ 140°)');
  if (Math.abs(s.goi - t.goi) < 12) E.push('2 chân gập y nhau → dáng đối xứng, cứng');
  const cx = f.hx + Math.sin(F.lean) * K.L * 0.5 + f.bend * 0.3, a = Math.min(s.x, t.x) - 25, b = Math.max(s.x, t.x) + 75; if ((cx < a || cx > b) && !s.nhac && !t.nhac) E.push(`trọng tâm ${cx.toFixed(0)} ra ngoài 2 bàn chân (${a.toFixed(0)}…${b.toFixed(0)}) → đang ngã`);
  for (const [k, q] of [['gần', F.an], ['xa', F.af]]) { const g = _rgAng(q[0], q[1]), sau = Math.abs(_rgAng(Math.PI, q[0])) < 0.7; L.push(`khuỷu ${k} ${(-g * D).toFixed(0)}°`);
    if (g > 0.15 && !(sau && g > 0.9)) E.push(`khuỷu tay ${k} gập NGƯỢC (cẳng tay phải gập về phía mặt; ngoại lệ: giơ tay sau đầu lấy đà)`); if (g < -2.7) E.push(`khuỷu tay ${k} gập quá`);
    if (Math.abs(_rgAng(q[1], q[2])) > 1.2) E.push(`cổ tay ${k} bẻ quá 70°`); }
  if (Math.abs(_rgAng(F.an[0], F.af[0])) + Math.abs(_rgAng(F.an[1], F.af[1])) < 0.35) E.push('2 tay song song y nhau');
  bad += E.length; console.log(`${E.length ? '❌' : '✅'} ${n.padEnd(8)} ${L.join(' · ')}${E.map(x => '\n     → ' + x).join('')}`); }
console.log(bad ? `❌ ${bad} lỗi dáng` : '✅ dáng ổn (soát số xong vẫn phải NHÌN ảnh)');
process.exit(bad ? 1 : 0);
