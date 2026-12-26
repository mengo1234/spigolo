"""python3 strumenti/angolazione-sci.py percorso/rsif20250951_si_002.zip > src/angoli-registrati.js
Legge soltanto JointAngle_Spine.mat. Attribuzione e metodo in public/gente/LICENZA.md.
"""
import io
import sys
import zipfile

import numpy as np
from scipy.io import loadmat
from scipy.signal import butter, sosfiltfilt


with zipfile.ZipFile(sys.argv[1]) as z:
    dati = z.read('Example of SO-SEE/JointAngle_Spine.mat')
a = loadmat(io.BytesIO(dati), simplify_cells=True)['JointAngle_Spine']
t = a['Time']
assert len(t) == 24001 and np.allclose(np.diff(t), .001)
assert all(np.isfinite(v).all() and len(v) == len(t) for v in a.values())
filtro = butter(4, 6, fs=1000, output='sos')


def gradi(radianti):
    return np.degrees(sosfiltfilt(filtro, radianti))


def lombari(asse):
    v = [v for k, v in a.items() if k.startswith('L') and k.endswith(asse)]
    assert len(v) == 5
    return gradi(sum(v))


# Il modello SO-SEE ha estensione positiva su AX, piegamento a destra positivo su AY.
# AZ al ginocchio è sempre negativo. Ne conserviamo l'ampiezza, senza
# trasferire gli assi locali dell'arto o le angolazioni nulle delle caviglie.
flessione, lato = -lombari('AX'), lombari('AY')
destra, sinistra = -gradi(a['Knee_rAZ']), -gradi(a['Knee_lAZ'])
assert np.all(destra > 0) and np.all(sinistra > 0)
passaggi = np.flatnonzero((lato[:-1] * lato[1:] < 0) & (t[1:] <= 20))
assert len(passaggi) == 8
print('Zeri della flessione laterale, s', t[passaggi], file=sys.stderr)
cicli = {1: [], -1: []}
for i, j in zip(passaggi, passaggi[1:]):
    verso = int(np.sign(lato[(i + j) // 2]))
    pos = np.rint(np.linspace(i, j, 9)).astype(int)
    # Il tronco si piega dalla parte della gamba che si allunga.
    interna, esterna = (destra, sinistra) if verso < 0 else (sinistra, destra)
    assert interna[pos].mean() > esterna[pos].mean()
    cicli[verso].append(np.column_stack((flessione[pos], verso * lato[pos], interna[pos], esterna[pos])))

# I versi hanno ampiezze diverse. Ponderarli alla pari, specchiare e
# congiungere le due gambe attraverso il cambio di spigolo senza gradino.
profilo = sum(np.mean(c, axis=0) for c in cicli.values()) / 2
profilo[[0, -1], 0] = profilo[[0, -1], 0].mean()
profilo[[0, -1], 1] = 0
for h, k in [(2, 3), (3, 2)]:
    profilo[0, h] = profilo[-1, k] = (profilo[0, h] + profilo[-1, k]) / 2
print("""// Gao et al., Example of SO-SEE, https://doi.org/10.6084/m9.figshare.32150592.v1
// CC BY 4.0, https://creativecommons.org/licenses/by/4.0/ — elaborazione in strumenti/angolazione-sci.py
// Una semionda, in gradi: flessione lombare, piegamento verso l'esterno, ginocchio interno, esterno.
export const ANGOLI = [""")
for riga in profilo:
    print('  ' + ', '.join(f'{v:.1f}' for v in riga) + ',')
print(']')
