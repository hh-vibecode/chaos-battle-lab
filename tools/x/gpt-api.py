#!/usr/bin/env python3
# Vẽ ảnh bằng OpenAI Images API — dùng TẠM lúc Codex (tools/x/gpt-image.sh) hết lượt (anh đưa khoá 31/12/2026). TỐN TIỀN API theo ảnh.
# Khoá: D:/tools/openai-key.txt (Mac ~/.config/chaos-battle-lab/openai-key.txt) — không in, không commit.
#   python3 tools/x/gpt-api.py --lay-khoa                             (máy CHƯA có khoá, vd Mac: lấy từ kho R2 riêng tư về đúng chỗ, rồi xoá bản trên kho)
#   python tools/x/gpt-api.py --xem                                   (miễn phí: khoá còn sống không + tên các model vẽ)
#   python tools/x/gpt-api.py "<câu lệnh>" ra.png [--ref a.png ...] [--size 1536x1024] [--quality low|medium|high] [--trong] [--model …]
import argparse, base64, json, mimetypes, os, shutil, subprocess, sys, urllib.error, urllib.request, uuid
MAC = os.path.expanduser('~/.config/chaos-battle-lab/openai-key.txt'); K = next((p for p in ('D:/tools/openai-key.txt', MAC) if os.path.exists(p)), None)
if '--lay-khoa' in sys.argv:
    if K: sys.exit('gpt-api: máy này có khoá rồi: ' + K)
    R2 = [shutil.which('node') or sys.exit('gpt-api: cần node'), os.path.join(os.path.dirname(os.path.abspath(__file__)), 'r2.js')]; T = 'rieng/openai-key.txt'
    u = subprocess.run(R2 + ['url', T, '60'], capture_output=True, text=True).stdout.strip().split('\n')[-1]
    try: k = urllib.request.urlopen(u, timeout=30).read().decode().strip()
    except Exception: sys.exit('gpt-api: không lấy được (kho không còn file, hoặc máy thiếu khoá R2)')
    if not k.startswith('sk-'): sys.exit('gpt-api: file lấy về không phải khoá')
    os.makedirs(os.path.dirname(MAC), exist_ok=True); open(os.open(MAC, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600), 'w').write(k); subprocess.run(R2 + ['rm', T], capture_output=True); sys.exit('gpt-api: đã lưu ' + MAC + ' và xoá bản trên kho. Chạy --xem để thử.')
if not K: sys.exit('gpt-api: máy chưa có khoá → chạy --lay-khoa')
H = {'Authorization': 'Bearer ' + open(K, encoding='utf8').read().strip()}
def goi(url, data=None, h={}):
    try: return json.load(urllib.request.urlopen(urllib.request.Request('https://api.openai.com/v1/' + url, data, {**H, **h}), timeout=280))
    except urllib.error.HTTPError as e:
        try: m = json.load(e).get('error', {})
        except Exception: m = {}
        sys.exit(f"gpt-api: lỗi {e.code} · {m.get('code') or m.get('type') or ''}")   # không in message: có thể lặp lại 1 phần khoá
def model(): return sorted(m['id'] for m in goi('models')['data'] if 'image' in m['id'])
ap = argparse.ArgumentParser(); ap.add_argument('lenh', nargs='?'); ap.add_argument('ra', nargs='?'); ap.add_argument('--ref', action='append', default=[]); ap.add_argument('--size', default='1024x1024'); ap.add_argument('--quality', default='medium'); ap.add_argument('--trong', action='store_true'); ap.add_argument('--model'); ap.add_argument('--xem', action='store_true'); a = ap.parse_args()
if a.xem: print('khoá chạy được · model vẽ:', ', '.join(model()) or 'không có'); sys.exit()
if not a.lenh or not a.ra: ap.error('thiếu câu lệnh / file ra')
if not a.model: sys.exit('gpt-api: thêm --model (xem tên bằng --xem)')
f = {'model': a.model, 'prompt': a.lenh, 'size': a.size, 'quality': a.quality, 'n': '1'}
if a.trong: f['background'] = 'transparent'
if a.ref:
    b = uuid.uuid4().hex; o = b''
    for k, v in f.items(): o += f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode()
    for r in a.ref: o += f'--{b}\r\nContent-Disposition: form-data; name="image[]"; filename="{os.path.basename(r)}"\r\nContent-Type: {mimetypes.guess_type(r)[0] or "image/png"}\r\n\r\n'.encode() + open(r, 'rb').read() + b'\r\n'
    d = goi('images/edits', o + f'--{b}--\r\n'.encode(), {'Content-Type': 'multipart/form-data; boundary=' + b})
else: f['n'] = 1; d = goi('images/generations', json.dumps(f).encode(), {'Content-Type': 'application/json'})
open(a.ra, 'wb').write(base64.b64decode(d['data'][0]['b64_json'])); print('xong', a.ra, 'token:', d.get('usage', {}).get('total_tokens'))
