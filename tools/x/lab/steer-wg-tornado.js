// 🌪️ (anh 08/12, cho can thiệp — meme SKILL NGẪU NHIÊN) Skyrim Guard (windguy) vs Sus Dog: "có rồng, LỐC xuất hiện từ giây 16 trở đi".
//    Sự kiện vẫn bốc ngẫu nhiên như game (tiêu đúng 1 Math.random như cũ), chỉ đổi kết quả: trước giây 16 bốc trúng lốc → thành RỒNG;
//    từ giây 16, lần gọi sự kiện ĐẦU TIÊN = LỐC. Phần đánh còn lại tự nhiên — lọc seed Skyrim thắng.
//    Dò:   node tools/x/sim.js windguy --vs susdog --n 10 --inject tools/x/lab/steer-wg-tornado.js --extra "__director()"
(() => {
  const T = 16, log = window.__wgLog = { dragon: [], tornado: [] }; let forced = false;
  const now = () => (typeof __vt !== 'undefined' ? __vt : tick / 60);
  window._wgFireEvent = function (guy) {
    const r = Math.random() * 100, t = now(); let kind;
    if (r < WG_P_DRAGON) kind = 'dragon'; else if (r < WG_P_DRAGON + WG_P_ITEM) kind = 'item'; else if (r < WG_P_DRAGON + WG_P_ITEM + WG_P_CHICKEN) kind = 'chicken'; else kind = 'tornado';
    if (t < T && kind === 'tornado') kind = 'dragon';
    if (t >= T && !forced) { kind = 'tornado'; forced = true; }
    if (kind === 'dragon') { log.dragon.push(t.toFixed(1)); _wgEventDragon(guy); }
    else if (kind === 'item') _wgEventFallItem(guy);
    else if (kind === 'chicken') _wgEventChicken(guy);
    else { log.tornado.push(t.toFixed(1)); _wgEventTornado(guy); return; }
    guy._wgAnimT = 90; guy._wgAnimMax = 90; playSample('wg_think', 0.8);
    if (!guy._cgSay || !guy._cgSay.perm) guy._cgSay = { text: "must've been the wind", life: 90, maxLife: 90, red: false };
  };
  window.__director = () => 'rồng ' + (log.dragon.join(',') || '-') + ' | lốc ' + (log.tornado.join(',') || '-');
})();
