// 📒 SỔ DAME (30/12): nạp vào trận Commenter / 2vs2 để so bảng DEALT / TAKEN của game với MÁU THẬT mất.
//   node tools/x/sim.js trainkidd --fan --vs all --n 1 --par 3 --inject tools/x/lab/so-dame.js --extra "__soDame()"
// Máu thật đo bằng cách canh thuộc tính hp của từng con (mọi lần tụt, kể cả chỗ trừ thẳng không qua takeDamage).
(() => {
  const S = window.__SD = { v: new Map(), ngoai: {}, gia: {}, khong: {}, lech: {}, ctx: [], tuong: 0, cong: 0 };
  const dong = (bo = 0) => { const L = (new Error().stack || '').split('\n').slice(3 + bo).filter(l => !/__so|<anonymous>:\d+:\d+\)?$|takeDamage|_takeDamageCore|_summonTakeDamage/.test(l)); const m = L.slice(0, 2).map(l => { const q = /at (?:new )?([\w.$<>\[\] ]+)? ?\(?.*?\/?([\w-]+\.js)[^:]*:(\d+)/.exec(l); return q ? `${(q[1] || '').trim()}@${q[2]}:${q[3]}` : l.trim().slice(0, 60); }); return m.join(' < '); };
  const them = (o, k, n) => { const e = o[k] || (o[k] = [0, 0]); e[0]++; e[1] += Math.round(n); };
  const ten = f => f ? (f._realType || f.type) + '#' + f.slotIdx : '-';
  const gan = f => { if (S.v.has(f)) return; let hp = f.hp; const r = { mat: 0 }; S.v.set(f, r);
    Object.defineProperty(f, 'hp', { configurable: true, enumerable: true, get: () => hp, set(x) { if (x < hp) { const d = hp - Math.max(0, x); r.mat += d; if (!S.ctx.some(c => c.v === f)) { if (nlRew) { r.mat -= d; hp = x; return; } them(S.ngoai, ten(f).split('#')[0] + ' ⟵ ' + dong(), d); } } hp = x; } }); };
  const T = Fighter.prototype.takeDamage;
  Fighter.prototype.takeDamage = function (dmg, atk, isHuh, isBurn, ico, hfx, isDot, isTrue) {
    gan(this); const c = { v: this }, m0 = S.v.get(this).mat, h0 = this.hp, l0 = this._fanLives, t0 = this._duoTaken || 0, D0 = new Map(fighters.map(f => [f, f._duoDealt || 0]));
    S.ctx.push(c); try { return T.apply(this, arguments); } finally { S.ctx.pop();
      if (l0 !== this._fanLives) S.v.get(this).mat += h0;   // dùng 1 mạng: mất trọn thanh máu cũ
      if (!S.ctx.length) { const that = S.v.get(this).mat - m0, tk = (this._duoTaken || 0) - t0; const D = fighters.map(f => [f, (f._duoDealt || 0) - (D0.get(f) || 0)]).filter(x => x[1]);
        const dan = atk && !(atk instanceof Fighter) && !atk.owner ? (projectiles.filter(p => p.team === atk.team && !p.owner && Math.hypot(p.x - atk.x, p.y - atk.y) < 40).map(p => Object.keys(p).filter(k => /^(is|_)/.test(k)).join('/'))[0] || '') : ''; const loai = !atk ? 'KHÔNG CÓ' : atk instanceof Fighter ? 'meme' : atk.owner ? 'có owner' : 'giả';
        if (loai !== 'meme' && dmg > 0) them(S.gia, `${loai} ${dan} ⟵ ${dong()} → ${D.map(x => ten(x[0]).split('#')[0]).join('+') || 'không ai'}`, that);
        if (Math.abs(tk - that) > 1) them(S.lech, `TAKEN ${ten(this).split('#')[0]} ⟵ ${dong()}`, tk - that);
        const td = D.reduce((s, x) => s + x[1], 0), dich = atk && atk.team != null && atk.team !== this.team;
        if (td ? Math.abs(td - that) > 1 : dich && that > 1) them(S.lech, `DEALT lên ${ten(this).split('#')[0]} ⟵ ${dong()}`, td - that);
        else if (!td && that > 0) them(S.khong, `${ten(this).split('#')[0]}(đội ${this.team}) ⟵ ${dong()} · trong trận: ${fighters.map(f => f.type + f.team).join(',')}`, that); } } };
  const A = _summonTakeDamage; _summonTakeDamage = function (u, dmg, atk) { const h = u.hp, D0 = new Map(fighters.map(f => [f, f._duoDealt || 0])); A.apply(this, arguments); quan(u, h, D0, atk); };
  const B = _dmgSoldier; _dmgSoldier = function (u) { const h = u.hp, D0 = new Map(fighters.map(f => [f, f._duoDealt || 0])); B.apply(this, arguments); quan(u, h, D0, null, 1); };
  function quan(u, h, D0, atk, linh) { const that = Math.max(0, h) - Math.max(0, u.hp), D = fighters.map(f => [f, (f._duoDealt || 0) - (D0.get(f) || 0)]).filter(x => x[1]), td = D.reduce((s, x) => s + x[1], 0); S.tuong += that;
    if (!(atk instanceof Fighter)) them(S.gia, `QUÂN ${linh ? 'lính' : !atk ? 'KHÔNG CÓ' : atk.owner ? 'có owner' : 'giả'} ⟵ ${dong()} → ${D.map(x => ten(x[0]).split('#')[0]).join('+') || 'không ai'}`, that);
    if (!td && that > 0 && !linh && (!atk || atk.team === u.team)) them(S.khong, `QUÂN ${u.type || '?'}(đội ${u.team}) ⟵ ${dong()}`, that); else if (Math.abs(td - that) > 1) them(S.lech, `DEALT lên QUÂN ${u.type || '?'} ⟵ ${dong()}`, td - that); }
  const O = window.__STEP; window.__STEP = o => { for (const f of fighters) gan(f); return O(o); };
  for (const f of fighters) gan(f);
  window.__soDame = () => { const xep = o => Object.entries(o).sort((a, b) => Math.abs(b[1][1]) - Math.abs(a[1][1])).slice(0, 40).map(([k, v]) => [k, ...v]);
    return { bang: [...S.v].map(([f, r]) => ({ con: ten(f), team: f.team, gay: Math.round(f._duoDealt || 0), nhan: Math.round(f._duoTaken || 0), matThat: Math.round(r.mat) })), quanMat: Math.round(S.tuong), lech: xep(S.lech), ngoai: xep(S.ngoai), gia: xep(S.gia), khong: xep(S.khong) }; };
})();
