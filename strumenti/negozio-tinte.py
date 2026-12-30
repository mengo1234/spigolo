"""Cambia colori e classi dei materiali nella stanza già cotta (public/interni/negozio.bin), senza rifare la luce: serve per provare le tinte in fretta.
  python strumenti/negozio-tinte.py            le legge da negozio.py; la cottura vera poi rifà tutto"""
import gzip, json, os, re, struct
QUI = os.path.dirname(os.path.abspath(__file__)); F = os.path.join(QUI, '..', 'public', 'interni', 'negozio.bin'); T = open(os.path.join(QUI, 'negozio.py'), encoding='utf8').read()
CL = {'rovere': 20, 'rovereS': 20, 'faggio': 20, 'muro': 21, 'passatoia': 22, 'passatoiaB': 22, 'piano': 23}
lin = lambda h: [round((c/12.92 if c <= .04045 else ((c+.055)/1.055)**2.4), 4) for c in (int(h[i:i+2], 16)/255 for i in (1, 3, 5))]
b = gzip.decompress(open(F, 'rb').read()); n = struct.unpack('<I', b[:4])[0]; t = json.loads(b[4:4+n])
for m in t['materie']:
    q = re.search(r"mat\('%s', '(#\w{6})', ([\d.]+)([^)]*)\)" % re.escape(m['nome']), T)
    if m['nome'] in CL: m['cl'] = CL[m['nome']]
    if q: c2 = re.search(r"col2='(#\w{6})'", q[3]); m['col'] = lin(q[1]); m['col2'] = lin(c2[1] if c2 else q[1]); m['ru'] = float(q[2])
h = json.dumps(t, separators=(',', ':')).encode(); h += b' '*(-len(h) % 4); open(F, 'wb').write(gzip.compress(struct.pack('<I', len(h))+h+b[4+n:], 6, mtime=0)); print('materie', len(t['materie']), [m['nome'] for m in t['materie'] if m['cl'] >= 20])
