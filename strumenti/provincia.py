# Leggere i dati liberi (CC0) della Provincia di Bolzano: lo usano alberi-laser.py e piste-laser.py.
import os, struct, subprocess, zlib
import numpy as np
CE, CN = 675715.46, 5191350.06             # l'origine del gioco in UTM 32 (EPSG:25832)

def prendi(cart, nome, url):
    f = os.path.join(cart, nome)
    if not os.path.exists(f): subprocess.run(['curl', '-sS', '-f', '-m', '100', '-o', f, url], check=True)
    return f

def tif(f):
    """GeoTIFF a 32 bit a tessere compresse, che PIL legge con i byte al contrario."""
    b = open(f, 'rb').read(); e = '>' if b[:2] == b'MM' else '<'; o = struct.unpack(e + 'I', b[4:8])[0]; T = {}
    F, Z = {3: 'H', 4: 'I', 12: 'd', 11: 'f'}, {3: 2, 4: 4, 12: 8, 11: 4}
    for i in range(struct.unpack(e + 'H', b[o:o + 2])[0]):
        k, t, c = struct.unpack(e + 'HHI', b[o + 2 + i * 12:o + 10 + i * 12]); z = Z.get(t, 1) * c; q = o + 10 + i * 12
        if z > 4: q = struct.unpack(e + 'I', b[q:q + 4])[0]
        if t in F: T[k] = struct.unpack(e + str(c) + F[t], b[q:q + z])
    w, h, tw, th = T[256][0], T[257][0], T[322][0], T[323][0]; assert T.get(317, (1,))[0] == 1
    A = np.zeros((h, w), np.float32); nx = -(-w // tw)
    for i, (p, l) in enumerate(zip(T[324], T[325])):
        a = np.frombuffer(zlib.decompress(b[p:p + l]), e + 'f4').reshape(th, tw)
        y, x = i // nx * th, i % nx * tw; A[y:y + th, x:x + tw] = a[:h - y, :w - x]
    m = T[34264]; return A, m[3] - CE, CN - m[7]
