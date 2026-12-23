from PIL import Image
i=Image.open('out/av4_c.png').convert('RGB'); a=Image.open('out/av4_a.png').convert('L').point(lambda v:max(0,min(255,int((v-60)*1.5)))); i.putalpha(a); i=i.crop(i.getbbox()); i.thumbnail((560,560),Image.LANCZOS); print(i.size)
d='/Users/hoanghai/Projects/chaos-battle-lab/assets/avatars/crazedbattlecat'; i.save(d+'/avatarUrl.webp',quality=94); t=i.copy(); t.thumbnail((256,256)); t.save(d+'/thumb.webp',quality=90)
S=Image.new('RGB',(600,600),(120,116,190)); S.paste(i,(10,10),i); S.save('out/av.jpg')
