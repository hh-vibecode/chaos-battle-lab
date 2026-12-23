import json,os,sys; os.chdir(sys.argv[1])
from PIL import Image
os.makedirs('up/in',exist_ok=True)
for i in range(91,100):
    d=json.load(open(f'u/{i}/a'))
    for f in range(3):
        L=d[f][0].split('\n'); n=int(L[3]); names=[(k,x.split(',')[4]) for k,x in enumerate(L[4:4+n]) if len(x.split(','))>4]
        sh=[x for x in names if '影' in x[1]]
        im=Image.open(f'u/{i}/c{f}.png').convert('RGBA'); w=Image.new('RGBA',im.size,(255,255,255,255)); w.alpha_composite(im)
        w.convert('RGB').save(f'up/in/{i}_{f}_c.png'); im.getchannel('A').convert('RGB').save(f'up/in/{i}_{f}_a.png')
        def ln(t): return int([l for l in t.split('\n')][2])
        print(i,f,im.size,'bóng',sh)
