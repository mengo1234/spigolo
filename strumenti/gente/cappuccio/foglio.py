import sys; from PIL import Image,ImageDraw
o=sys.argv[1]; R=sys.argv[2:]; W=Image.new('RGB',(360*4,380*len(R)),'#15181d'); d=ImageDraw.Draw(W)
for j,n in enumerate(R):
    d.text((6,380*j+4),n,fill='white')
    for i,v in enumerate(('dietro','trequarti','lato','davanti')):
        try: W.paste(Image.open(f'prove/uscite/capp/{n}-{v}.png').convert('RGB'),(360*i,380*j+20))
        except Exception as e: print(n,v,e)
W.save(o,quality=88)
