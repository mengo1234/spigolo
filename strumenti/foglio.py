# Mette insieme delle foto in un foglio con le scritte. Uso: python3 foglio.py uscita.jpg colonne larghezza foto1[=scritta] foto2 ...
import sys
from PIL import Image, ImageDraw, ImageFont
out, col, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); L = []
for a in sys.argv[4:]:
    n, _, t = a.partition('='); i = Image.open(n).convert('RGB'); L.append((i.resize((w, round(i.height * w / i.width)), Image.LANCZOS), t or n.split('/')[-1].rsplit('.', 1)[0]))
h = max(i.height for i, _ in L); F = Image.new('RGB', (col * w, -(-len(L) // col) * h), '#222'); d = ImageDraw.Draw(F)
try: f = ImageFont.load_default(max(14, w // 34))
except TypeError: f = ImageFont.load_default()
for k, (i, t) in enumerate(L):
    x, y = k % col * w, k // col * h; F.paste(i, (x, y)); b = d.textbbox((0, 0), t, font=f); d.rectangle((x, y, x + b[2] + 12, y + b[3] + 8), fill='#000'); d.text((x + 6, y + 3), t, fill='#fff', font=f)
F.save(out, quality=88)
