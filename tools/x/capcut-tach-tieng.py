#!/usr/bin/env python3
# 🎞️🔊 TÁCH HÌNH / TIẾNG NGAY TRONG DỰ ÁN CAPCUT ĐANG DỰNG (anh 14/12: "thay các đoạn không tiếng vào video gốc có tiếng, phân đoạn y hệt các phần t đang cut").
#   Phim dài giao 2 file riêng (CLAUDE.md): <tên> - chi hinh (khong tieng).mp4 + <tên> - chi tieng.m4a. Dự án CapCut đã cắt sẵn trên video GỘP →
#   python3 tools/x/capcut-tach-tieng.py --project 1212 --from "<video gộp>.mp4" --video "<chi hinh>.mp4" --audio "<chi tieng>.m4a"
#   → mọi đoạn hình đang trỏ video gộp đổi sang file CHỈ HÌNH (giữ nguyên điểm cắt, hiệu ứng, khung), thêm 1 track "Tiếng phim" gồm các đoạn
#     file TIẾNG cắt Y HỆT (cùng giây nguồn, cùng chỗ trên timeline, cùng âm lượng + mờ vào/ra của đoạn hình). Đổi tiếng sau này = chỉ thay file .m4a.
#   ⚠️ CapCut PHẢI TẮT. Sao lưu json của dự án vào <dự án>/_backup-tach-tieng-<giờ>/ trước khi sửa. File được hard link vào <dự án>/Resources/media
#      (CapCut chạy sandbox, không mở được file anh chưa từng chọn qua hộp thoại — xem capcut-draft.py).
import json, os, sys, shutil, subprocess, uuid, copy, time, argparse, glob

ROOT = os.path.expanduser('~/Movies/CapCut/User Data/Projects/com.lveditor.draft')
ap = argparse.ArgumentParser()
ap.add_argument('--project', required=True); ap.add_argument('--from', dest='src', required=True)
ap.add_argument('--video', required=True); ap.add_argument('--audio', required=True); ap.add_argument('--track-name', default='Tiếng phim')
A = ap.parse_args()
if subprocess.run(['pgrep', '-x', 'CapCut'], capture_output=True).returncode == 0: sys.exit('❌ CapCut đang mở — tắt CapCut rồi chạy lại')
P = os.path.join(ROOT, A.project)
U = lambda: str(uuid.uuid4()).upper()
def probe(p, kind):
    o = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration:stream=codec_type', '-of', 'json', p], capture_output=True, text=True).stdout)
    if kind and not any(s.get('codec_type') == kind for s in o.get('streams', [])): sys.exit(f'❌ {p} không có luồng {kind}')
    return int(round(float(o['format']['duration']) * 1e6))
src = os.path.abspath(A.src); vpath = os.path.abspath(A.video); apath = os.path.abspath(A.audio)
vdur, adur = probe(vpath, 'video'), probe(apath, 'audio')

FILES = [os.path.join(P, 'draft_info.json')] + glob.glob(os.path.join(P, 'Timelines', '*', 'draft_info.json'))
D = json.load(open(FILES[0])); M = D['materials']
byid = {}
for k, v in M.items():
    if isinstance(v, list):
        for x in v:
            if isinstance(x, dict) and 'id' in x: byid[x['id']] = (k, x)
mats = [m for m in M['videos'] if os.path.normpath(m.get('path', '')) == os.path.normpath(src) or os.path.basename(m.get('path', '')) == os.path.basename(src)]
if not mats: sys.exit(f'❌ dự án không có đoạn nào dùng {os.path.basename(src)}')
if any(t.get('name') == A.track_name for t in D['tracks']): sys.exit(f'❌ dự án đã có track "{A.track_name}" (đã chạy rồi?)')
atr0 = next((t for t in D['tracks'] if t['type'] == 'audio' and t['segments']), None)
if not atr0: sys.exit('❌ dự án chưa có đoạn tiếng nào để làm mẫu')
aseg0 = atr0['segments'][0]; amat0 = byid[aseg0['material_id']][1]

# sao lưu
bk = os.path.join(P, '_backup-tach-tieng-' + time.strftime('%d%m-%H%M%S')); os.makedirs(bk)
for f in FILES + [os.path.join(P, 'draft_meta_info.json')]: shutil.copy2(f, os.path.join(bk, os.path.relpath(f, P).replace('/', '__')))
# gom file vào dự án (hard link)
MED = os.path.join(P, 'Resources', 'media'); os.makedirs(MED, exist_ok=True)
def link(p):
    t = os.path.join(MED, os.path.basename(p))
    if os.path.exists(t): os.remove(t)
    try: os.link(p, t)
    except OSError: shutil.copy2(p, t)
    return t
vlink, alink = link(vpath), link(apath)

ids = {m['id'] for m in mats}
for m in mats: m.update(path=vlink, material_name=os.path.basename(vpath), has_audio=False, duration=vdur)
am = copy.deepcopy(amat0); am.update(id=U(), path=alink, name=os.path.basename(apath), duration=adur, music_id=str(uuid.uuid4()), local_material_id=str(uuid.uuid4()), wave_points=[])
M['audios'].append(am)
def clone(ref):
    k, x = byid[ref]; y = copy.deepcopy(x); y['id'] = U(); M[k].append(y); return y['id']
segs = []
for t in D['tracks']:
    if t['type'] != 'video': continue
    for s in t['segments']:
        if s['material_id'] not in ids: continue
        KEEP = ('speeds', 'audio_fades', 'sound_channel_mappings', 'vocal_separations')   # thuộc tính tiếng / tốc độ của CHÍNH đoạn hình → chép sang đoạn tiếng
        refs = [clone(r) for r in s['extra_material_refs'] if r in byid and byid[r][0] in KEEP]
        refs += [clone(r) for r in aseg0['extra_material_refs'] if r in byid and byid[r][0] not in KEEP]   # còn lại (beats, placeholder…) lấy theo đoạn tiếng mẫu
        a = copy.deepcopy(aseg0)
        a.update(id=U(), material_id=am['id'], source_timerange=copy.deepcopy(s['source_timerange']), target_timerange=copy.deepcopy(s['target_timerange']),
                 extra_material_refs=refs, volume=s.get('volume', 1.0), last_nonzero_volume=s.get('last_nonzero_volume', 1.0) or 1.0,
                 speed=s.get('speed', 1.0), visible=True)
        for k in ('keyframe_refs', 'common_keyframes'):
            if k in a: a[k] = []
        segs.append(a)
segs.sort(key=lambda s: s['target_timerange']['start'])
tr = copy.deepcopy(atr0); tr.update(id=U(), segments=segs, name=A.track_name, is_default_name=False)
D['tracks'].append(tr)
txt = json.dumps(D, ensure_ascii=False, separators=(',', ':'))
for f in FILES: open(f, 'w', encoding='utf-8').write(txt)
print(f'💾 sao lưu → {bk}')
print(f'✅ {len(mats)} vật liệu hình → {os.path.basename(vpath)} (không tiếng) · track "{A.track_name}": {len(segs)} đoạn tiếng cắt y hệt')
for a in segs: print(f"   {a['target_timerange']['start']/1e6:8.2f}s  dài {a['target_timerange']['duration']/1e6:7.2f}s  (nguồn từ {a['source_timerange']['start']/1e6:.2f}s)")
