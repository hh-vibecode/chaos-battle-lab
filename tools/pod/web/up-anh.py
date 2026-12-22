#!/usr/bin/env python3
"""Up ảnh lên thư viện ảnh của shop Fourthwall → anh.json {tên: link}. Dùng: up-anh.py <anh.json> <ảnh…>   (ảnh đã có trong anh.json thì bỏ qua)
Khoá: ~/.config/chaos-battle-lab/fourthwall.txt (username= / password=) — KHÔNG in, KHÔNG commit."""
import sys, os, json, base64, urllib.request
from PIL import Image
d = dict((k.strip().lower(), v.strip()) for k, v in (l.split('=', 1) for l in open(os.path.expanduser('~/.config/chaos-battle-lab/fourthwall.txt'), encoding='utf-8-sig') if '=' in l))
A = 'Basic ' + base64.b64encode(f"{d['username']}:{d['password']}".encode()).decode()
def api(p, b):
    return json.load(urllib.request.urlopen(urllib.request.Request('https://api.fourthwall.com/open-api/v1.0/' + p, json.dumps(b).encode(), {'Authorization': A, 'User-Agent': 'shop-tool/1.0', 'Content-Type': 'application/json'}), timeout=30))
O, F = sys.argv[1], sys.argv[2:]; K = json.load(open(O)) if os.path.exists(O) else {}
for f in F:
    n, e = os.path.splitext(os.path.basename(f))
    if n in K: continue
    b = open(f, 'rb').read(); t = 'image/' + {'jpg': 'jpeg'}.get(e[1:], e[1:]); w, h = Image.open(f).size
    u = api('media/upload-url', {'fileName': 'mitm-' + n + e, 'contentType': t, 'size': len(b)})
    urllib.request.urlopen(urllib.request.Request(u['uploadUrl'], b, {'Content-Type': t, 'x-goog-content-length-range': f'0,{len(b)}'}, method='PUT'), timeout=60)
    r = api('media/images', {'fileUrl': u['fileUrl'], 'width': w, 'height': h}); K[n] = r.get('uri') or u['fileUrl']; json.dump(K, open(O, 'w'), indent=1); print(n, r.get('id'), K[n])
