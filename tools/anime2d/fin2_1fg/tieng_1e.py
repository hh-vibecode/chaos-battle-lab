# -*- coding: utf-8 -*-
"""TIẾNG cho clip 1E (HappyWan tạo ra CÂM): hiệu ứng từ kho sẵn có, đúng điểm chạm, không nhạc không giọng.  python3 tools/anime2d/fin2_1fg/tieng_1e.py <1e câm>.mp4 <ra>.mp4"""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); IN, OUT = sys.argv[1:3]; sys.argv = ['x']
from a2d import mix
CUES = [  # mốc đo trên clip: 1.33 mảnh vỡ loé · 2.0 vòng sóng · 2.2 tua đen phóng · 3.2 bóng phủ thành phố · 4.5 nụ cười · 5.83 dậm nứt đất · 6.7 lộ toàn thân · 8.2 tụ cầu
    ('l2p_rumble', 0, .5, {'len': 3.4, 'fin': .15, 'fout': .9}),
    ('ep3_shine', .55, .55, {'len': 1.0, 'fout': .5}),
    ('se_charge', .30, .55, {'ss': 1.4, 'len': 1.1, 'fin': .2, 'fout': .08}),
    ('kn_boom_low', 1.13, .9, {}), ('ep3_force', 1.34, .5, {}),
    ('se_shockwave', 1.72, .6, {'len': 1.5, 'fout': .6}),
    ('fr_thunder', 2.05, .28, {'len': 2.2, 'fout': 1.0}),
    ('se_machdash', 1.85, .6, {}), ('l2p_whoosh', 2.45, .35, {'len': 1.2, 'fout': .6}),
    ('ep3_dark', 3.1, .5, {'len': 1.45, 'fout': .2}), ('l2p_sub', 3.2, .3, {'len': 1.4, 'fout': .3}),
    ('cine_deep_impact', 4.48, .75, {'len': 1.4, 'fout': .7}),
    ('se_big_explode', 5.46, .9, {'len': 2.6, 'fout': 1.4}), ('se_rock_break', 5.55, .9, {'len': 3.0, 'fout': 1.2}), ('ep3_quake', 5.8, .6, {'len': 2.2, 'fout': 1.0}),
    ('fr_thunder', 6.75, .25, {'len': 2.2, 'fout': 1.2}),
    ('gf_charge', 8.0, 1.5, {'len': 1.95, 'fin': .15, 'fout': .05}), ('l2p_rumble', 7.9, .9, {'len': 2.05, 'fin': .3, 'fout': .05}),
]
mix(IN, [(k, t, v * .55, o) for k, t, v, o in CUES], OUT, 239 / 24)
