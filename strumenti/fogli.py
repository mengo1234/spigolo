"""Fogli prima e dopo: python3 strumenti/fogli.py prove/uscite/prima prove/uscite/finale prove/fogli
Una riga per oggetto: a sinistra prima, a destra dopo, a 2, 8 e 40 metri. Le foto le fa prove/oggetti.mjs."""
import os, sys
from PIL import Image, ImageDraw, ImageFont
prima, dopo, dove = sys.argv[1:4]; os.makedirs(dove, exist_ok=True)
FOGLI = {
    'gare': ['partenza', 'partenza_piede', 'arrivo', 'arrivo_tempi', 'porta'], 'recinti': ['rete', 'corda', 'palina', 'striscione'],
    'cartelli': ['bollo', 'cartellone', 'frecce', 'avviso', 'bivio', 'rifugio', 'cartina', 'led'], 'macchine': ['ventola', 'lancia', 'gatto', 'motoslitta', 'akja'],
    'attrezzatura': ['slittino', 'rastrelliera', 'cestino', 'panchina', 'webcam'], 'giochi': ['moneta', 'cubo', 'pedana', 'stella'], 'snowpark': ['snowpark', 'salto', 'salto_fianco', 'box', 'tubo'],
}
W, H, T = 480, 360, 34; F = next((ImageFont.truetype(f, 20) for f in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 'arialbd.ttf'] if os.path.exists(f)), ImageFont.load_default())
for nome, cose in FOGLI.items():
    cose = [c for c in cose if os.path.exists(f'{dopo}/{c}_2.jpg')]; O = Image.new('RGB', (W * 6 + 12, T + (H + 6) * len(cose)), '#15233a'); g = ImageDraw.Draw(O)
    for k, t in enumerate(['PRIMA', 'DOPO']):
        for j, d in enumerate([2, 8, 40]): g.text((k * (W * 3 + 12) + j * W + 10, 6), f'{t} · {d} m', fill='white', font=F)
    for i, c in enumerate(cose):
        for k, da in enumerate([prima, dopo]):
            x0, y = k * (W * 3 + 12), T + i * (H + 6)
            for j, d in enumerate([2, 8, 40]):
                f = f'{da}/{c}_{d}.jpg'
                if os.path.exists(f):
                    m = Image.open(f); a = min(m.width, m.height * W / H); m = m.crop((int((m.width - a) / 2), int((m.height - a * H / W) / 2), int((m.width + a) / 2), int((m.height + a * H / W) / 2))); O.paste(m.resize((W, H), Image.LANCZOS), (x0 + j * W, y))
                elif j == 0: g.text((x0 + 20, y + H // 2), f'{c}: manca la foto di prima', fill='#8fa3c0', font=F)
        g.text((8, T + i * (H + 6) + 6), c, fill='white', font=F, stroke_width=3, stroke_fill='black')
    O.save(f'{dove}/{nome}.jpg', quality=84, optimize=True); print(nome, O.size, os.path.getsize(f'{dove}/{nome}.jpg') // 1024, 'KB')
