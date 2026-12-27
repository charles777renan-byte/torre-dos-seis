import sys, json
from PIL import Image, ImageDraw, ImageFont
n,l,a,z=sys.argv[1],*map(int,sys.argv[2:5])
o=Image.frombytes('RGB',(l,a),open(n+'.rgb','rb').read()).resize((l*z,a*z),0); d=ImageDraw.Draw(o)
for t in json.load(open(n+'.json',encoding='utf8')):
    f=ImageFont.truetype('C:/Windows/Fonts/'+('seguisb.ttf' if t.get('forte') else 'segoeui.ttf'),t.get('t',22)); x,y=t['x']*z,t['y']*z
    d.text((x,y),t['s'],font=f,fill=t.get('cor','#e9e4f5'),anchor=t.get('a','lt'),stroke_width=t.get('b',0),stroke_fill='#12142a')
o.save(n+'.png'); print(n,o.size)
