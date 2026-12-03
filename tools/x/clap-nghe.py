#!/usr/bin/env python3
# 🎧 TRANG NGHE + CHỌN TIẾNG từ kết quả CLAP (03/12/2026) — anh nghe tiếng hiện tại cạnh 3 ứng viên kho rồi tick chọn, bấm "Xuất lựa chọn"
#   → tải về file clap-chon.json (Claude đọc file đó để thay đúng tiếng anh chọn — KHÔNG tự thay khi anh chưa nghe).
# Lệnh: python tools/x/clap-nghe.py --clap out/clap-fin1.json --inv out/fin1-sfx.json --out out/clap-fin1-nghe.html [--all]
#   mặc định chỉ đưa chỗ cờ 🔴 + 🟡 (xếp tệ nhất lên đầu mỗi cảnh); --all = mọi mục.
# Mở trang bằng trình duyệt trên CHÍNH máy có file tiếng (đường dẫn file:/// tuyệt đối tới assets/audio + kho ngoài ổ D).
import json, argparse, os, html, pathlib

# cờ (03/12: ngưỡng cũ "điểm < 15 hoặc kém ≥ 15" báo đỏ 190/277 — quá chặt vì mốc là tiếng TỐT NHẤT trong 786 file kho)
#   🔴 tiếng hiện tại gần như không ăn nhập (điểm < 0) HOẶC đứng sau hạng 150 trong kho VÀ kém ứng viên tốt nhất ≥ 18 điểm
#   🟡 đứng sau hạng 60 VÀ kém ≥ 12 điểm
def flag(r):
    gap = (r.get('best') or 0) - r['score']
    if r['score'] < 0 or (r['rank'] > 150 and gap >= 18): return 'red'
    if r['rank'] > 60 and gap >= 12: return 'yellow'
    return ''

def furl(p):
    p = os.path.abspath(p)
    return pathlib.Path(p).as_uri()

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--clap', required=True); ap.add_argument('--inv', required=True); ap.add_argument('--out', required=True)
    ap.add_argument('--all', action='store_true')
    a = ap.parse_args()
    R = json.load(open(a.clap, encoding='utf-8')); I = json.load(open(a.inv, encoding='utf-8'))
    rows = []
    for r in R:
        fl = flag(r)
        if not a.all and not fl: continue
        src = I[r['i']].get('src') or ''
        cur = os.path.join('assets/audio', os.path.basename(src)) if src else ''
        rows.append(dict(r, flag=fl, cur=cur, dur=I[r['i']].get('dur')))
    order = {}
    for r in rows: order.setdefault(r['file'], []).append(r)
    nred = sum(r['flag'] == 'red' for r in rows); nyel = sum(r['flag'] == 'yellow' for r in rows)
    E = html.escape
    out = [f'''<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>Nghe + chọn tiếng — {E(os.path.basename(a.clap))}</title>
<style>
body{{font-family:Montserrat,Segoe UI,Arial,sans-serif;margin:0;background:#f4f4f6;color:#1b1b22}}
header{{position:sticky;top:0;background:#1b1b22;color:#fff;padding:12px 20px;display:flex;gap:16px;align-items:center;z-index:2}}
header h1{{font-size:16px;margin:0;font-weight:600}} header .sp{{flex:1}}
button{{font:inherit;padding:8px 14px;border:0;border-radius:6px;background:#3d6bd6;color:#fff;cursor:pointer}}
main{{padding:16px 20px 80px}} h2{{font-size:15px;margin:24px 0 8px}}
.it{{background:#fff;border-radius:8px;padding:12px 14px;margin:8px 0;border-left:5px solid #ccc}}
.it.red{{border-left-color:#d64545}} .it.yellow{{border-left-color:#e0a526}}
.hd{{display:flex;gap:12px;align-items:baseline;flex-wrap:wrap}} .hd b{{font-size:14px}} .mut{{color:#666;font-size:12px}}
.opts{{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:10px}}
.op{{border:1px solid #e2e2e8;border-radius:6px;padding:8px;font-size:12px}} .op.cur{{background:#f7f7fa}}
.op label{{display:flex;gap:6px;align-items:center;font-weight:600;margin-bottom:6px;word-break:break-all}}
.op audio{{width:100%;height:32px}} .sc{{float:right;font-variant-numeric:tabular-nums;color:#444}}
textarea{{width:100%;margin-top:8px;font:inherit;font-size:12px;border:1px solid #ddd;border-radius:6px;padding:6px;box-sizing:border-box}}
</style></head><body>
<header><h1>Nghe + chọn tiếng · {len(rows)} chỗ ({nred} đỏ · {nyel} vàng)</h1><span class="mut" style="color:#bbb">Mặc định giữ tiếng cũ. Tick ứng viên nào hợp hơn, ghi chú nếu cần. Ứng viên có thể là tiếng riêng của meme khác — bỏ qua những cái đó.</span><span class="sp"></span><span id="cnt" class="mut" style="color:#bbb"></span><button onclick="xuat()">Xuất lựa chọn</button></header><main>''']
    for f, L in order.items():
        L.sort(key=lambda r: (r['flag'] != 'red', -(r['rank'])))
        out.append(f'<h2>{E(f)} · {len(L)} chỗ</h2>')
        for r in L:
            nm = f"c{r['i']}"
            opts = [f'''<div class="op cur"><label><input type="radio" name="{nm}" value="" checked> Giữ: {E(r['key'])}</label><span class="sc">điểm {r['score']} · hạng {r['rank']}</span><br><audio controls preload="none" src="{E(furl(r['cur'])) if r['cur'] else ''}"></audio></div>''']
            for n, s, p in r['top']:
                opts.append(f'''<div class="op"><label><input type="radio" name="{nm}" value="{E(os.path.abspath(p))}"> {E(n)}</label><span class="sc">điểm {s}</span><br><audio controls preload="none" src="{E(furl(p))}"></audio></div>''')
            out.append(f'''<div class="it {r['flag']}" data-i="{r['i']}" data-file="{E(r['file'])}" data-line="{r['line']}" data-key="{E(r['key'])}">
<div class="hd"><b>{E(r['label'])}</b><span class="mut">dòng {r['line']} · giây {E(str(r['t']))} · dài {E(str(r['dur']))} · CLAP: “{E(r['desc'])}”</span></div>
<div class="opts">{''.join(opts)}</div><textarea rows="1" placeholder="ghi chú (vd: cắt ngắn hơn, to hơn, giữ nhưng bớt trầm…)"></textarea></div>''')
    out.append('''</main><script>
function pick(){ return [...document.querySelectorAll('.it')].map(el=>{ const c=el.querySelector('input:checked'), n=el.querySelector('textarea').value.trim();
  return {i:+el.dataset.i, file:el.dataset.file, line:+el.dataset.line, key:el.dataset.key, chon:c&&c.value?c.value:null, ghichu:n||null}; }).filter(o=>o.chon||o.ghichu); }
function dem(){ document.getElementById('cnt').textContent='đã chọn / ghi chú: '+pick().length; }
document.addEventListener('change',dem); document.addEventListener('input',dem); dem();
// nghe cái này thì dừng cái khác
document.addEventListener('play',e=>{ for(const a of document.querySelectorAll('audio')) if(a!==e.target) a.pause(); },true);
function xuat(){ const b=new Blob([JSON.stringify(pick(),null,1)],{type:'application/json'}); const a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download='clap-chon.json'; a.click(); }
</script></body></html>''')
    open(a.out, 'w', encoding='utf-8').write('\n'.join(out))
    print(f'xong: {a.out} · {len(rows)} chỗ ({nred} đỏ · {nyel} vàng) · {len(order)} cảnh')

if __name__ == '__main__':
    main()
