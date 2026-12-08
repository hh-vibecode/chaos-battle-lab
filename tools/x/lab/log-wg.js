// 🐉🌪️ (anh 08/12) CHỈ GHI (không can thiệp): Skyrim Guard (windguy) gọi RỒNG / LỐC lúc nào — lọc seed "có rồng, lốc từ giây 16 trở đi".
//    node tools/x/sim.js windguy --vs susdog --n 10 --inject tools/x/lab/log-wg.js --extra "__director()"
(() => {
  const log = window.__wgLog = { dragon: [], tornado: [] };
  for (const [fn, k] of [['_wgEventDragon', 'dragon'], ['_wgEventTornado', 'tornado']]) {
    const o = window[fn]; if (typeof o !== 'function') continue;
    window[fn] = function () { log[k].push((typeof __vt !== 'undefined' ? __vt : tick / 60).toFixed(1)); return o.apply(this, arguments); };
  }
  window.__director = () => 'rồng ' + (log.dragon.join(',') || '-') + ' | lốc ' + (log.tornado.join(',') || '-');
})();
