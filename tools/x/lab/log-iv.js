// ♾️ (anh 08/12) CHỈ GHI: Mewing Cat ra kết nào (Hollow Purple / Infinite Void) + lúc nào — lọc seed "Mewing thắng bằng Infinite Void".
(() => {
  const log = window.__ivLog = { iv: null, hp: null };
  const a = window._ivStart; if (typeof a === 'function') window._ivStart = function () { log.iv = (typeof __vt !== 'undefined' ? __vt : 0).toFixed(1); return a.apply(this, arguments); };
  const b = window._mwPurpleStart; if (typeof b === 'function') window._mwPurpleStart = function () { log.hp = (typeof __vt !== 'undefined' ? __vt : 0).toFixed(1); return b.apply(this, arguments); };
  window.__director = () => { const m = fighters.find(f => f.type === 'mewingcat'); return 'kết ' + (m ? m._mewEnd : '?') + ' | VOID ' + (log.iv || '-') + ' | PURPLE ' + (log.hp || '-'); };
})();
