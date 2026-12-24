#!/usr/bin/env python3
# 🩹 VÁ 1 ĐOẠN KHUNG vào video trận đã quay / đã cắt đuôi, KHÔNG nén lại phần còn lại (24/12, tay Bill Cipher).
#   1) tìm khung khoá:  python3 tools/x/va-doan.py --khoa "<video>.mp4"   → chọn a = 1 khung khoá trước chỗ lỗi, b = khung ngay trước 1 khung khoá sau chỗ lỗi
#   2) quay lại đoạn đó: render-match out/va/moi.mp4 … (đúng seed / sân / inject / --w / --ofps cũ) --khung a-b
#   3) vá:              python3 tools/x/va-doan.py "<video>.mp4" out/va/moi.mp4 a "<video ra>.mp4"
#   Khung đếm từ 0 theo bản quay gốc (tính cả phần đầu bị ẩn bởi cắt QuickTime). Tiếng, chỗ cắt (edit list), khung khác: chép nguyên byte.
import sys, struct
U = lambda b, o: struct.unpack('>I', b[o:o+4])[0]
def boxes(b, s=0, e=None):
    e = len(b) if e is None else e
    while s + 8 <= e:
        n, t, h = U(b, s), b[s+4:s+8], 8
        if n == 1: n, h = struct.unpack('>Q', b[s+8:s+16])[0], 16
        if n == 0: n = e - s
        yield t, s, s + h, s + n; s += n
def find(b, path, s=0, e=None):
    for t, a, c, z in boxes(b, s, e):
        if t == path[0]: return (a, c, z) if len(path) == 1 else find(b, path[1:], c, z)
box = lambda t, d: struct.pack('>I', len(d) + 8) + t + d
def rle(v):
    o = []
    for x in v:
        if o and o[-1][1] == x: o[-1][0] += 1
        else: o.append([1, x])
    return o
class Trak:
    def __init__(s, b, a, c, z):
        s.b, s.a, s.c, s.z = b, a, c, z; m = find(b, [b'mdia'], c, z); s.kind = b[find(b, [b'hdlr'], m[1], m[2])[1] + 8:][:4]
        h = find(b, [b'mdhd'], m[1], m[2])[1]; s.ts = U(b, h + (12 if b[h] == 0 else 20)); s.stbl = find(b, [b'minf', b'stbl'], m[1], m[2]); T = {t: b[p:q] for t, _, p, q in boxes(b, s.stbl[1], s.stbl[2])}; s.T = T
        z0, n = U(T[b'stsz'], 4), U(T[b'stsz'], 8); s.size = [z0 or U(T[b'stsz'], 12 + 4*i) for i in range(n)]
        s.stts = [U(T[b'stts'], 12 + 8*i) for i in range(U(T[b'stts'], 4)) for _ in range(U(T[b'stts'], 8 + 8*i))]
        s.ctts = [struct.unpack('>i', T[b'ctts'][12 + 8*i:16 + 8*i])[0] for i in range(U(T[b'ctts'], 4)) for _ in range(U(T[b'ctts'], 8 + 8*i))] if b'ctts' in T else None
        s.key = [U(T[b'stss'], 8 + 4*i) - 1 for i in range(U(T[b'stss'], 4))] if b'stss' in T else None
        off = [U(T[b'stco'], 8 + 4*i) for i in range(U(T[b'stco'], 4))] if b'stco' in T else [struct.unpack('>Q', T[b'co64'][8 + 8*i:16 + 8*i])[0] for i in range(U(T[b'co64'], 4))]
        sc = [(U(T[b'stsc'], 8 + 12*i), U(T[b'stsc'], 12 + 12*i)) for i in range(U(T[b'stsc'], 4))]; s.data = []; k = j = 0
        for ci, o in enumerate(off, 1):
            while j + 1 < len(sc) and sc[j+1][0] <= ci: j += 1
            for _ in range(sc[j][1]): s.data.append(b[o:o + s.size[k]]); o += s.size[k]; k += 1
        assert k == n == len(s.stts), 'bảng mẫu lệch'
    def table(s, off):
        n = len(s.data); F = b'\0\0\0\0'; I = lambda *v: struct.pack('>%dI' % len(v), *v)
        r = box(b'stsd', s.T[b'stsd']) + box(b'stts', F + I(len(rle(s.stts))) + b''.join(I(c, v) for c, v in rle(s.stts)))
        if s.ctts: r += box(b'ctts', s.T[b'ctts'][:4] + I(len(rle(s.ctts))) + b''.join(struct.pack('>Ii', c, v) for c, v in rle(s.ctts)))
        if s.key is not None: r += box(b'stss', F + I(len(s.key), *[k + 1 for k in s.key]))
        return box(b'stbl', r + box(b'stsc', F + I(1, 1, 1, 1)) + box(b'stsz', F + I(0, n, *map(len, s.data))) + box(b'stco', F + I(n, *off)))
def load(p):
    b = open(p, 'rb').read(); mv = find(b, [b'moov']); return b, mv, [Trak(b, a, c, z) for t, a, c, z in boxes(b, mv[1], mv[2]) if t == b'trak']
def rebuild(b, s, e, sub):   # dựng lại cây hộp, thay hộp có trong sub {vị trí: bytes}
    o = b''
    for t, a, c, z in boxes(b, s, e): o += sub[a] if a in sub else box(t, rebuild(b, c, z, sub)) if t in (b'moov', b'trak', b'mdia', b'minf') else b[a:z]
    return o
if sys.argv[1] == '--khoa':
    v = [t for t in load(sys.argv[2])[2] if t.kind == b'vide'][0]; print(len(v.data), 'khung · khung khoá:', v.key); sys.exit()
src, new, A, out = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]
b, mv, tr = load(src); v = [t for t in tr if t.kind == b'vide'][0]; w = [t for t in load(new)[2] if t.kind == b'vide'][0]; N = max([k for k in w.key + [len(w.data)] if k and (A + k in v.key or A + k == len(v.data))], default=len(w.data)); B = A + N   # quay dư thì bỏ phần sau khung khoá cuối trùng nhau
w.data, w.ctts, w.key = w.data[:N], w.ctts[:N], [k for k in w.key if k < N]
assert A in v.key and (B in v.key or B == len(v.data)), f'đoạn {A}–{B-1} phải bắt đầu ở khung khoá và kết ngay trước khung khoá {v.key}'
assert w.key[0] == 0
def avcc(t): d = t.T[b'stsd']; i = d.index(b'avcC'); return d[i+4:i - 4 + U(d, i - 4)]
ca, cb = avcc(v), avcc(w); L = 6; sps = lambda d: d[6:]
if sps(ca) != sps(cb): sys.exit(f'❌ SPS/PPS khác nhau, không nối thẳng được:\n{ca.hex()}\n{cb.hex()}')
q = v.ts / w.ts; sh = v.ctts[A] - round(w.ctts[0] * q); v.data[A:B] = w.data; v.ctts[A:B] = [round(x * q) + sh for x in w.ctts]; v.key = [k for k in v.key if not A <= k < B] + [A + k for k in w.key]; v.key.sort()
order = []   # xen kẽ hình / tiếng theo giờ giải mã
for ti, t in enumerate(tr):
    d = 0
    for i, x in enumerate(t.data): order.append((d / t.ts, ti, i)); d += t.stts[i]
order.sort(); ft = find(b, [b'ftyp']); head = b[ft[0]:ft[2]]
def moov(base):
    off = [[0] * len(t.data) for t in tr]; p = base
    for _, ti, i in order: off[ti][i] = p; p += len(tr[ti].data[i])
    return rebuild(b, mv[0], mv[2], {t.stbl[0]: t.table(off[k]) for k, t in enumerate(tr)}), p - base
m, n = moov(0); m, n = moov(len(head) + len(m) + 8)
with open(out, 'wb') as f:
    f.write(head + m + struct.pack('>I', n + 8) + b'mdat')
    for _, ti, i in order: f.write(tr[ti].data[i])
print(f'✅ {out}: thay khung {A}–{B-1} ({N} khung), còn lại chép nguyên')
