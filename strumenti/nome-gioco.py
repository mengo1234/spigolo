# Il nome del gioco: ogni lettera è un poligono disegnato da noi, con gli angoli smussati. python -I strumenti/nome-gioco.py src/caricamento/nome.svg anteprima.png
import sys
from PIL import Image,ImageDraw,ImageChops,ImageFilter
# lettere GTA: alte 100. fuori e buchi
G=[[(12,0),(58,0),(66,8),(66,34),(42,34),(42,24),(38,20),(29,20),(25,24),(25,76),(29,80),(38,80),(42,76),(42,64),(34,64),(34,46),(66,46),(66,92),(58,100),(12,100),(0,88),(0,12)]]
T=[[(0,0),(62,0),(62,24),(44,24),(44,100),(18,100),(18,24),(0,24)]]
A=[[(18,0),(50,0),(68,100),(43,100),(40.5,82),(27.5,82),(25,100),(0,100)],[(34,24),(29.6,62),(38.4,62)]]
# numeri: alti 150, con le grazie tagliate di sbieco
V=[[(-6,0),(44,0),(44,20),(37,20),(52,96),(67,20),(60,20),(60,0),(108,0),(108,20),(99,20),(70,150),(31,150),(3,20),(-6,20)]]
I=[[(0,0),(50,0),(50,20),(42,20),(42,130),(50,130),(50,150),(0,150),(0,130),(8,130),(8,20),(0,20)]]
P=[('g',G,0,46),('g',T,71,46),('g',A,134,46),('n',V,212,0),('n',I,326,0),('n',I,387,0)]
def d(L,x,y): return ''.join('M'+'L'.join(f'{round(a+x,1):g} {round(b+y,1):g}' for a,b in q)+'Z' for q in L)
g=''.join(d(L,x,y) for t,L,x,y in P if t=='g'); n=''.join(d(L,x,y) for t,L,x,y in P if t=='n')
svg=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -18 480 192"><defs><linearGradient id="t" x1="0" y1="0" x2="0" y2="150" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffd95c"/><stop offset=".36" stop-color="#ff9a4d"/><stop offset=".66" stop-color="#ef5f86"/><stop offset="1" stop-color="#8d47b8"/></linearGradient></defs><g stroke-linejoin="round" fill-rule="evenodd"><path d="{n}{g}" transform="translate(4 6)" stroke="#0b1018" stroke-width="24" fill="#0b1018"/><path d="{n}" stroke="#0b1018" stroke-width="20" fill="#0b1018"/><path d="{n}" stroke="#fff" stroke-width="9" fill="#fff"/><path d="{n}" fill="url(#t)"/><path d="{g}" stroke="#0b1018" stroke-width="20" fill="#0b1018"/><path d="{g}" fill="#fff"/></g></svg>'''
open(sys.argv[1],'w',encoding='utf8',newline='\n').write(svg+'\n')
k=4;W,H=480*k,192*k
def ms(t,w,dx=0,dy=0):
    m=Image.new('L',(W,H),0);D=ImageDraw.Draw(m)
    for q,L,x,y in P:
        if q not in t: continue
        o=[[((a+x+20+dx)*k,(b+y+18+dy)*k) for a,b in r] for r in L]
        lm=Image.new('L',(W,H),0);l=ImageDraw.Draw(lm);l.polygon(o[0],fill=255)
        for h in o[1:]: l.polygon(h,fill=0)
        if w:
            for r in o:
                l.line(r+[r[0],r[1]],fill=255,width=int(w*k),joint='curve')
        m=ImageChops.lighter(m,lm)
    return m
o=Image.new('RGB',(W,H),'#e58c78');gr=Image.new('RGB',(1,H))
S_=[(0,(255,217,92)),(.36,(255,154,77)),(.66,(239,95,134)),(1,(141,71,184))]
for y in range(H):
    u=min(1,max(0,(y/k-18)/150))
    for (a,p),(b,q) in zip(S_,S_[1:]):
        if a<=u<=b: gr.putpixel((0,y),tuple(int(p[i]+(q[i]-p[i])*(u-a)/(b-a)) for i in range(3)))
for t,w,c,dx,dy in (('gn',24,'#0b1018',4,6),('n',20,'#0b1018',0,0),('n',9,'#fff',0,0),('n',0,gr.resize((W,H)),0,0),('g',20,'#0b1018',0,0),('g',0,'#fff',0,0)):
    o.paste(c if not isinstance(c,str) else Image.new('RGB',(W,H),c),(0,0),ms(t,w,dx,dy))
o.resize((W//2,H//2),Image.LANCZOS).save(sys.argv[2])
