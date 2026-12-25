# Legge i piloni veri degli impianti dai dati OpenStreetMap già scaricati (ODbL) e scrive la tabella di src/linea.js.
# I vertici intermedi delle linee «aerialway» stanno sui sostegni: controllato sulle viste dall'alto.
# Uso: python -I strumenti/piloni.py <cartella Spigolo-dati>
import json, math, os, sys
NOMI = {'Ratschings-Jaufen - Racines-Giovo': 'Racines-Giovo', 'Kalcher Alm - Malga Calice': 'Malga Calice', 'Rinneralm - Malga Rinner': 'Rinneralm', 'Blosegg - Maso Blasegger': 'Blosegg'}
for e in json.load(open(os.path.join(sys.argv[1], 'scaricati', 'osm.json'), encoding='utf8'))['elements']:
    t = e.get('tags') or {}
    if t.get('aerialway') not in ('gondola', 'chair_lift'): continue
    g = e['geometry']; k = math.cos(math.radians(46.85)) * 111320
    P = [((q['lon'] - g[0]['lon']) * k, (q['lat'] - g[0]['lat']) * 111200) for q in g]
    L = math.hypot(*P[-1]); u, v = P[-1][0] / L, P[-1][1] / L
    print(f"  '{NOMI.get(t['name'], t['name'])}': [{', '.join(str(round((x * u + y * v) / L, 4)) for x, y in P[1:-1])}],")
