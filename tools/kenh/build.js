// 📊 BÁO CÁO KÊNH hằng tuần (anh 29/11) — dựng report.json từ số liệu vidIQ đã lưu (raw/*.json) + leaderboard + tiêu đề Short.
//   node tools/kenh/build.js [YYYY-MM-DD]     (mặc định: thư mục mới nhất trong out/bao-cao-kenh/)
// ⛔ Số liệu kênh (view, doanh thu) là RIÊNG TƯ — chỉ nằm trong out/ (gitignore), KHÔNG commit, KHÔNG đưa vào game (repo + GitHub Pages công khai).
// raw/ do bước Claude (tools/kenh/prompt.md) ghi: daily.json · traffic-this.json · traffic-prev.json · stw-this.json · stw-prev.json · top-this.json
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..'), KD = path.join(ROOT, 'out', 'bao-cao-kenh');
const day = process.argv[2] || fs.readdirSync(KD).filter(d => /^\d{4}-\d\d-\d\d$/.test(d)).sort().pop();
const DIR = path.join(KD, day), RAW = path.join(DIR, 'raw');
const J = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return null; } };
const table = j => { if (!j || !j.rows) return []; const H = j.columnHeaders.map(c => c.name); return j.rows.map(r => Object.fromEntries(H.map((h, i) => [h, r[i]]))); };

// ── số theo ngày → 2 tuần: 7 ngày CUỐI có số = tuần này, 7 ngày trước đó = tuần trước (YouTube trả số chậm ~3 ngày)
const daily = table(J(path.join(RAW, 'daily.json'))).sort((a, b) => a.day.localeCompare(b.day));
if (daily.length < 14) throw new Error('daily.json cần ≥14 ngày, có ' + daily.length);
const W = daily.slice(-7), P = daily.slice(-14, -7);
const sum = (rows, k) => rows.reduce((s, r) => s + (+r[k] || 0), 0);
const KPI = [
  ['engagedViews', 'View thật (engaged)', 'int'], ['views', 'View (tính từ khung đầu)', 'int'], ['estimatedMinutesWatched', 'Phút xem', 'int'],
  ['subsNet', 'Sub tăng ròng', 'int'], ['likes', 'Like', 'int'], ['comments', 'Bình luận', 'int'], ['shares', 'Chia sẻ', 'int'],
  ['estimatedRevenue', 'Doanh thu (USD)', 'usd'], ['rpm', 'RPM (USD / 1000 view thật)', 'usd3'],
];
const agg = rows => { const o = {}; for (const [k] of KPI) o[k] = sum(rows, k);
  o.subsNet = sum(rows, 'subscribersGained') - sum(rows, 'subscribersLost'); o.rpm = o.engagedViews ? o.estimatedRevenue / o.engagedViews * 1000 : null; return o; };
const aw = agg(W), ap = agg(P);
const pct = (a, b) => (a == null || !b) ? null : (a - b) / Math.abs(b) * 100;
const kpi = KPI.map(([k, label, fmt]) => ({ k, label, fmt, this: aw[k], prev: ap[k], delta: pct(aw[k], ap[k]) }));

// ── ở lại xem (Shorts feed) — chỉ số quyết định feed đẩy bao nhiêu (mốc kênh: ≥72% = tốt)
const stwT = J(path.join(RAW, 'stw-this.json')), stwP = J(path.join(RAW, 'stw-prev.json'));
const tot = j => j && j.result && j.result.totals ? j.result.totals : null;
const stw = { this: tot(stwT) && tot(stwT).stayedToWatchPercentage, prev: tot(stwP) && tot(stwP).stayedToWatchPercentage,
  impThis: tot(stwT) && tot(stwT).shortsFeedImpressions, impPrev: tot(stwP) && tot(stwP).shortsFeedImpressions };
stw.impDelta = pct(stw.impThis, stw.impPrev);

// ── nguồn view
const LBL = { SHORTS: 'Feed Shorts', YT_CHANNEL: 'Trang kênh', SUBSCRIBER: 'Người đăng ký', YT_SEARCH: 'Tìm kiếm', YT_OTHER_PAGE: 'Trang YouTube khác', PLAYLIST: 'Danh sách phát', NOTIFICATION: 'Thông báo', SHORTS_CONTENT_LINKS: 'Liên kết trong Shorts', RELATED_VIDEO: 'Video đề xuất' };
const tw = table(J(path.join(RAW, 'traffic-this.json'))), tp = table(J(path.join(RAW, 'traffic-prev.json')));
const traffic = Object.keys(LBL).map(k => { const a = tw.find(r => r.insightTrafficSourceType === k), b = tp.find(r => r.insightTrafficSourceType === k);
  return { k, label: LBL[k], this: a ? a.engagedViews : 0, prev: b ? b.engagedViews : 0, delta: pct(a ? a.engagedViews : 0, b ? b.engagedViews : 0) }; })
  .filter(r => r.this || r.prev).sort((a, b) => b.this - a.this);

// ── từng Short tuần này (ở lại xem + lần hiện) + top view
const titles = Object.fromEntries((J(path.join(KD, 'shorts-latest.json')) || []).map(e => [e.id, e.title]));
const shorts = ((stwT && stwT.result && stwT.result.rows) || []).map(r => ({ id: r.videoId, title: titles[r.videoId] || r.videoId, stw: r.stayedToWatchPercentage, imp: r.shortsFeedImpressions, views: r.views }));
const top = table(J(path.join(RAW, 'top-this.json'))).map(r => ({ id: r.video, title: titles[r.video] || r.video, views: r.views, engaged: r.engagedViews, avp: r.averageViewPercentage, subs: r.subscribersGained, likes: r.likes, comments: r.comments, shares: r.shares }));

// ── 🇺🇸 view từ Mỹ (anh 29/11: "t cần view US") — 10 nước nhiều view nhất 2 tuần + Short người Mỹ xem nhiều
const gw = table(J(path.join(RAW, 'geo-this.json'))), gp = table(J(path.join(RAW, 'geo-prev.json')));
const usOf = g => { const r = g.find(x => x.country === 'US'); return r ? r.engagedViews : null; };
const us = { this: usOf(gw), prev: usOf(gp) }; us.delta = pct(us.this, us.prev);
us.shareThis = us.this != null && aw.engagedViews ? us.this / aw.engagedViews * 100 : null; us.sharePrev = us.prev != null && ap.engagedViews ? us.prev / ap.engagedViews * 100 : null;
us.rankThis = gw.findIndex(x => x.country === 'US') + 1 || null; us.rankPrev = gp.findIndex(x => x.country === 'US') + 1 || null;
const geo = gw.map((r, i) => { const b = gp.find(x => x.country === r.country); return { c: r.country, rank: i + 1, this: r.engagedViews, prev: b ? b.engagedViews : null, share: aw.engagedViews ? r.engagedViews / aw.engagedViews * 100 : null, delta: pct(r.engagedViews, b ? b.engagedViews : null) }; });
const usVideos = table(J(path.join(RAW, 'us-videos-this.json'))).map(r => { const t = top.find(x => x.id === r.video), sw = shorts.find(x => x.id === r.video);
  return { id: r.video, title: titles[r.video] || r.video, us: r.engagedViews, avp: r.averageViewPercentage, usShare: t && t.engaged ? r.engagedViews / t.engaged * 100 : null, stw: sw ? sw.stw : null }; });
const rep = { day, made: new Date().toISOString(), week: { start: W[0].day, end: W[6].day }, prev: { start: P[0].day, end: P[6].day },
  kpi, stw, us, geo, usVideos, traffic, shorts, top, daily: daily.slice(-14).map(r => ({ day: r.day, engagedViews: r.engagedViews, views: r.views, rev: r.estimatedRevenue })),
  lb: J(path.join(KD, 'leaderboard-latest.json')) };
fs.writeFileSync(path.join(DIR, 'report.json'), JSON.stringify(rep, null, 1));
// tóm tắt ngắn cho bước viết lời khuyên
const f = (x, d = 0) => x == null ? '—' : (+x).toLocaleString('en-US', { maximumFractionDigits: d });
console.log(`📊 Báo cáo ${day}: tuần ${rep.week.start}…${rep.week.end} so với ${rep.prev.start}…${rep.prev.end}`);
for (const r of kpi) console.log(`  ${r.label}: ${f(r.this, r.fmt === 'int' ? 0 : 3)} (trước ${f(r.prev, r.fmt === 'int' ? 0 : 3)}, ${r.delta == null ? '—' : (r.delta > 0 ? '+' : '') + r.delta.toFixed(1) + '%'})`);
console.log(`  Ở lại xem: ${f(stw.this, 2)}% (trước ${f(stw.prev, 2)}%) · lần hiện feed ${f(stw.impThis)} (trước ${f(stw.impPrev)}, ${stw.impDelta == null ? '—' : stw.impDelta.toFixed(1) + '%'})`);
console.log(`  🇺🇸 View thật từ Mỹ: ${f(us.this)} (trước ${f(us.prev)}, ${us.delta == null ? '—' : us.delta.toFixed(1) + '%'}) · ${f(us.shareThis, 1)}% kênh (trước ${f(us.sharePrev, 1)}%) · hạng ${us.rankThis || '—'} (trước ${us.rankPrev || '—'})`);
console.log('  Short người Mỹ xem nhiều: ' + usVideos.slice(0, 8).map(v => `${v.title} ${f(v.us)}${v.usShare ? ' (' + v.usShare.toFixed(0) + '% view của video)' : ''}`).join(' · '));
for (const r of traffic.slice(0, 5)) console.log(`  nguồn ${r.label}: ${f(r.this)} (trước ${f(r.prev)}, ${r.delta == null ? '—' : r.delta.toFixed(1) + '%'})`);
console.log('  Short ở lại xem cao nhất: ' + [...shorts].filter(s => s.imp >= 5000).sort((a, b) => b.stw - a.stw).slice(0, 6).map(s => `${s.title} ${s.stw}%`).join(' · '));
console.log('  thấp nhất: ' + [...shorts].filter(s => s.imp >= 5000).sort((a, b) => a.stw - b.stw).slice(0, 6).map(s => `${s.title} ${s.stw}%`).join(' · '));
console.log(`✅ ${path.relative(ROOT, path.join(DIR, 'report.json'))}`);
