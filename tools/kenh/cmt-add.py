#!/usr/bin/env python3
# 💬 gom 1 trang bình luận vidIQ (vidiq_video_comments channelId, order=time) vào out/bao-cao-kenh/comments/all.json — in ngày cũ nhất + token trang sau
import json, os, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); F = os.path.join(ROOT, 'out', 'bao-cao-kenh', 'comments', 'all.json')
os.makedirs(os.path.dirname(F), exist_ok=True)
cur = json.load(open(F)) if os.path.exists(F) else {}
d = json.load(open(sys.argv[1]))
for t in d['comments']:
    tc = t['topComment']
    cur[t['commentId']] = {'vid': t['videoId'], 'title': t.get('videoTitle'), 'text': tc['text'], 'likes': tc['likeCount'], 'at': tc['publishedAt'], 'owner': tc.get('byChannelOwner'),
                           'replies': [{'text': r.get('text'), 'likes': r.get('likeCount'), 'owner': r.get('byChannelOwner')} for r in (t.get('replies') or [])]}
json.dump(cur, open(F, 'w'), ensure_ascii=False)
print(len(cur), d['comments'][-1]['topComment']['publishedAt'] if d['comments'] else '-')
print(d.get('nextPageToken') or 'END')
