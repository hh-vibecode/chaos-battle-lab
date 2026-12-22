// 🛒 Trang chủ shop: node tools/pod/web/dung.js <thư mục ảnh | anh.json> <ra.html> [--xem products.json]
// anh.json = {tên: link ảnh trên shop}. --xem = chạy thử Liquid bằng sản phẩm thật để mở trên máy (cần liquidjs)
const fs = require('fs'), path = require('path'), [A, O, x, P] = process.argv.slice(2);
const anh = A.endsWith('.json') ? JSON.parse(fs.readFileSync(A)) : null;
let s = fs.readFileSync(path.join(__dirname, 'trang-chu.html'), 'utf8').replace(/§/g, '.mitm-{{ section.id }}').replace(/@@(\w+)@@/g, (_, n) => { const u = anh ? anh[n] : 'file://' + path.resolve(A, n + '.webp'); if (!u) throw Error('thiếu ảnh ' + n); return u; });
(async () => { if (x === '--xem') { const { Liquid } = require('liquidjs'), e = new Liquid(), R = JSON.parse(fs.readFileSync(P)).results;
    e.registerFilter('money', v => '$' + v.toFixed(2)); e.registerFilter('localized_url', v => v); e.registerFilter('img_url', v => v);
    const products = R.map(p => ({ title: p.name, url: '/products/' + p.slug, price: p.variants[0].unitPrice.value, images: p.images.map(i => i.url), featured_image: p.images[0].url }));
    s = '<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><body style="margin:0">' + await e.parseAndRender(s, { section: { id: 'thu1' }, collections: { all: { products, products_count: products.length } } }); }
  fs.writeFileSync(O, s); console.log(O, (s.length / 1024).toFixed(0) + ' KB'); })();
