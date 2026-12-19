#!/usr/bin/env python3
# 🎬→✂️ DỰ ÁN CAPCUT TỪ NHIỀU PHẦN PHIM (anh 19/12: "up hết lên 4k và đẩy lên capcut dự án cho t, mai t tự ghép"). Chỉ Mac.
#   python3 tools/x/capcut-phim.py --name "Final Part 2" --template <dự án / thư mục mẫu có track hình + tiếng> "P1 hinh.mp4|P1 tieng.m4a" "P2 hinh.mp4|P2 tieng.m4a" …
# Ra: 1 dự án mới — track hình: các phần xếp nối nhau; track "Tiếng phim": tiếng từng phần nằm thẳng dưới hình. Kéo / cắt từng phần tự do.
# File được hard link vào <dự án>/Resources/media (CapCut chạy sandbox, không mở được file ngoài; hard link không tốn thêm ổ).
# ⚠️ CapCut PHẢI TẮT lúc chạy (nó ghi đè root_meta_info.json khi thoát). Sao lưu root_meta_info.json.bak-capcut-phim.
import json, os, sys, shutil, subprocess, uuid, copy, time, argparse, glob
from fractions import Fraction
ROOT = os.path.expanduser('~/Movies/CapCut/User Data/Projects/com.lveditor.draft')
ap = argparse.ArgumentParser(); ap.add_argument('phan', nargs='+'); ap.add_argument('--name', required=True); ap.add_argument('--template', required=True); ap.add_argument('--fps', type=float, default=24.0); A = ap.parse_args()
if subprocess.run(['pgrep', '-x', 'CapCut'], capture_output=True).returncode == 0: sys.exit('❌ CapCut đang mở — tắt rồi chạy lại')
U = lambda: str(uuid.uuid4()).upper(); tpl = A.template if os.path.isabs(A.template) else os.path.join(ROOT, A.template); dst = os.path.join(ROOT, A.name)
if os.path.exists(dst): sys.exit(f'❌ đã có dự án "{A.name}"')
def probe(p):
    o = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,width,height,nb_frames,r_frame_rate,duration:format=duration', '-of', 'json', p], capture_output=True, text=True, check=True).stdout)
    return o['streams'], float(o['format']['duration'])
D = json.load(open(os.path.join(tpl, 'draft_info.json'))); M0 = D['materials']; byid = {x['id']: (k, x) for k, v in M0.items() if isinstance(v, list) for x in v if isinstance(x, dict) and 'id' in x}
vtr = next(t for t in D['tracks'] if t['type'] == 'video' and t['segments']); atr = next(t for t in D['tracks'] if t['type'] == 'audio' and t['segments'])
BO = {'transitions', 'material_animations', 'video_effects', 'effects', 'audio_fades', 'audio_effects'}      # hiệu ứng riêng của dự án mẫu: không mang sang
M = {k: ([] if isinstance(v, list) else v) for k, v in M0.items()}
def doan(seg0, mat, a, d):
    refs = []
    for r in seg0['extra_material_refs']:
        if r not in byid or byid[r][0] in BO: continue
        k, x = byid[r]; y = copy.deepcopy(x); y['id'] = U(); M[k].append(y); refs.append(y['id'])
        if k == 'speeds': y.update(speed=1.0, curve_speed=None, mode=0)
    s = copy.deepcopy(seg0); s.update(id=U(), material_id=mat, source_timerange={'start': 0, 'duration': d}, target_timerange={'start': a, 'duration': d}, extra_material_refs=refs, volume=1.0, last_nonzero_volume=1.0, speed=1.0, keyframe_refs=[], common_keyframes=[])
    if s.get('clip'): s['clip'] = {'scale': {'x': 1.0, 'y': 1.0}, 'rotation': 0.0, 'transform': {'x': 0.0, 'y': 0.0}, 'flip': {'vertical': False, 'horizontal': False}, 'alpha': 1.0}
    return s
MED = os.path.join(dst, 'Resources', 'media'); vm0, am0 = byid[vtr['segments'][0]['material_id']][1], byid[atr['segments'][0]['material_id']][1]; vs, as_, fs, kh = [], [], [], 0
def moc(f): return round(f * 1e6 / A.fps)
def link(p): t = os.path.join(MED, os.path.basename(p)); fs.append((os.path.abspath(p), t)); return t
for x in A.phan:
    h, t = x.split('|'); st, dh = probe(h); v = next(s for s in st if s['codec_type'] == 'video'); n = int(v['nb_frames']); W_, H_ = v['width'], v['height']
    if Fraction(v['r_frame_rate']) != Fraction(A.fps): sys.exit(f'❌ {h}: {v["r_frame_rate"]} hình/giây')
    _, dt = probe(t); a, d = moc(kh), moc(kh + n) - moc(kh)
    if abs(dt - n / A.fps) > .06: sys.exit(f'❌ {t}: tiếng {dt:.3f}s, hình {n/A.fps:.3f}s')
    vm = copy.deepcopy(vm0); vm.update(id=U(), path=link(h), duration=round(dh * 1e6), width=W_, height=H_, has_audio=False, material_name=os.path.basename(h), local_material_id=str(uuid.uuid4())); M['videos'].append(vm); vs.append(doan(vtr['segments'][0], vm['id'], a, d))
    am = copy.deepcopy(am0); am.update(id=U(), path=link(t), name=os.path.basename(t), duration=round(dt * 1e6), music_id=str(uuid.uuid4()), local_material_id=str(uuid.uuid4()), wave_points=[]); M['audios'].append(am); as_.append(doan(atr['segments'][0], am['id'], a, min(d, round(dt * 1e6)))); kh += n
tong = moc(kh); T1 = copy.deepcopy(vtr); T1.update(id=U(), segments=vs); T2 = copy.deepcopy(atr); T2.update(id=U(), segments=as_, name='Tiếng phim', is_default_name=False)
shutil.copytree(tpl, dst, ignore=shutil.ignore_patterns('patch', '_backup*', '*.tmp', '*.bak', '*.bak-*', 'media')); os.makedirs(MED, exist_ok=True)
for p, t in fs:
    try: os.link(p, t)
    except OSError: shutil.copy2(p, t)
now = int(time.time() * 1e6); D2 = copy.deepcopy(D); D2.update(materials=M, tracks=[T1, T2], duration=tong, fps=A.fps, name='', create_time=now // 10**6, update_time=now // 10**6, canvas_config={**D['canvas_config'], 'ratio': 'original', 'width': W_, 'height': H_}, cover=None, retouch_cover=None, static_cover_image_path='')
for k, v in list((D2.get('keyframes') or {}).items()):
    if isinstance(v, list): D2['keyframes'][k] = []
for k in ('time_marks', 'relationships', 'keyframe_graph_list'):
    if isinstance(D2.get(k), list): D2[k] = []
for f in [os.path.join(dst, 'draft_info.json')] + glob.glob(os.path.join(dst, 'Timelines', '*', 'draft_info.json')): json.dump(D2, open(f, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
pj = os.path.join(dst, 'Timelines', 'project.json')
if os.path.exists(pj): P = json.load(open(pj)); P['id'] = U(); json.dump(P, open(pj, 'w'), ensure_ascii=False, separators=(',', ':'))
did = U(); mi = os.path.join(dst, 'draft_meta_info.json'); Mi = json.load(open(mi)); Mi.update(draft_id=did, draft_name=A.name, draft_fold_path=dst, draft_root_path=ROOT, tm_duration=tong, tm_draft_create=now, tm_draft_modified=now)
for g in Mi.get('draft_materials', []):
    g['value'] = [{'ai_group_type': '', 'create_time': now // 10**6, 'duration': m['duration'], 'enter_from': 0, 'extra_info': os.path.basename(m['path']), 'file_Path': m['path'], 'height': m.get('height', 0), 'id': m['local_material_id'], 'import_time': now // 10**6, 'import_time_ms': now, 'item_source': 1, 'material_color_tag': '', 'md5': '', 'metetype': 'video' if 'width' in m else 'music',
                   'roughcut_time_range': {'duration': m['duration'], 'start': 0}, 'sub_time_range': {'duration': -1, 'start': -1}, 'type': 0, 'width': m.get('width', 0)} for m in M['videos'] + M['audios']] if g.get('type') == 0 else []
json.dump(Mi, open(mi, 'w'), ensure_ascii=False, separators=(',', ':'))
vp = os.path.join(dst, 'draft_virtual_store.json')      # kho media bên trái = đúng các phần này, không còn mục của dự án mẫu
if os.path.exists(vp):
    Vs = json.load(open(vp))
    for g in Vs.get('draft_virtual_store', []):
        if g.get('type') == 1: g['value'] = [{'child_id': m['local_material_id'], 'parent_id': ''} for m in M['videos'] + M['audios']]
    json.dump(Vs, open(vp, 'w'), separators=(',', ':'))
ac = os.path.join(dst, 'draft_agency_config.json')
if os.path.exists(ac): Ac = json.load(open(ac)); Ac['marterials'] = []; json.dump(Ac, open(ac, 'w'))
if os.path.exists(os.path.join(dst, 'key_value.json')): open(os.path.join(dst, 'key_value.json'), 'w').write('{}')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-ss', '30', '-i', fs[0][0], '-frames:v', '1', '-vf', 'scale=640:-2', '-pix_fmt', 'yuvj420p', os.path.join(dst, 'draft_cover.jpg')])
rp = os.path.join(ROOT, 'root_meta_info.json'); R = json.load(open(rp)); shutil.copy(rp, rp + '.bak-capcut-phim'); e = copy.deepcopy(R['all_draft_store'][0])
e.update(draft_id=did, draft_name=A.name, draft_fold_path=dst, draft_json_file=os.path.join(dst, 'draft_info.json'), draft_cover=os.path.join(dst, 'draft_cover.jpg'), tm_duration=tong, tm_draft_create=now, tm_draft_modified=now)
R['all_draft_store'].insert(0, e); R['draft_ids'] = len(R['all_draft_store']); json.dump(R, open(rp, 'w'), ensure_ascii=False, separators=(',', ':'))
print(f'✅ dự án "{A.name}": {len(vs)} phần, {tong/1e6:.3f}s, {W_}×{H_} {A.fps:g} hình/giây')
for v, a in zip(vs, as_): print(f"   {v['target_timerange']['start']/1e6:8.3f}s  hình {v['target_timerange']['duration']/1e6:7.3f}  tiếng {a['target_timerange']['duration']/1e6:7.3f}")
