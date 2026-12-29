# I due atleti (Microsoft Rocketbox, licenza MIT) letti come numeri: punti, pesi, ossa a riposo.
# Sistema di tutti i file di questa cartella: x = la sinistra della persona, y in alto, z davanti; metri; piedi a y = 0.
import json, numpy as np, os
QUI = os.path.dirname(os.path.abspath(__file__)); ATLETI = os.path.join(QUI, '..', '..', 'public', 'atleti')
TIPI = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}; N = dict(SCALAR=1, VEC2=2, VEC3=3, VEC4=4, MAT4=16)
def mat(n):
    M = np.eye(4)
    if 'matrix' in n: return np.array(n['matrix']).reshape(4, 4).T
    x, y, z, w = n.get('rotation', [0, 0, 0, 1]); s = n.get('scale', [1, 1, 1])
    R = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
    M[:3, :3] = R * np.array(s); M[:3, 3] = n.get('translation', [0, 0, 0]); return M
def leggi(nome):
    d = json.load(open(f'{ATLETI}/{nome}.gltf')); b = open(f"{ATLETI}/{d['buffers'][0]['uri']}", 'rb').read()
    def acc(i):
        a = d['accessors'][i]; v = d['bufferViews'][a['bufferView']]; T = TIPI[a['componentType']]; k = N[a['type']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride', 0)
        if st and st != k * T().nbytes: q = np.stack([np.frombuffer(b, T, k, o + r * st) for r in range(a['count'])])
        else: q = np.frombuffer(b, T, a['count'] * k, o).reshape(a['count'], k)
        q = q.astype(np.float64); return q / np.iinfo(T).max if a.get('normalized') else q
    padre = {}; [padre.__setitem__(c, i) for i, n in enumerate(d['nodes']) for c in n.get('children', [])]
    glob = {}
    def G(i):
        if i not in glob: glob[i] = (G(padre[i]) if i in padre else np.eye(4)) @ mat(d['nodes'][i])
        return glob[i]
    sk = d['skins'][0]; nomi = [d['nodes'][j]['name'] for j in sk['joints']]; ib = acc(sk['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1)
    Bj = [G(j) @ m for j, m in zip(sk['joints'], ib)]                      # posa di riposo: punti del legame -> mondo
    ossa = {n: G(j)[:3, 3] for n, j in zip(nomi, sk['joints'])}; pa = {n: (d['nodes'][padre[j]].get('name') if j in padre else None) for n, j in zip(nomi, sk['joints'])}
    out = {'ossa': ossa, 'padri': pa, 'nomi': nomi}
    for p in d['meshes'][0]['primitives']:
        a = p['attributes']; P = acc(a['POSITION']); Nn = acc(a['NORMAL']); J = [acc(a['JOINTS_0'])] + ([acc(a['JOINTS_1'])] if 'JOINTS_1' in a else []); W = [acc(a['WEIGHTS_0'])] + ([acc(a['WEIGHTS_1'])] if 'WEIGHTS_1' in a else [])
        J = np.concatenate(J, 1).astype(int); W = np.concatenate(W, 1); W = W / W.sum(1, keepdims=True); M = np.einsum('ij,ijkl->ikl', W, np.array(Bj)[J])
        Pm = np.einsum('ikl,il->ik', M, np.c_[P, np.ones(len(P))])[:, :3]; Nm = np.einsum('ikl,il->ik', M[:, :3, :3], Nn); Nm /= np.linalg.norm(Nm, axis=1, keepdims=True)
        D = np.zeros((len(P), len(nomi))); [np.add.at(D, (np.arange(len(P)), J[:, k]), W[:, k]) for k in range(J.shape[1])]
        out[d['materials'][p['material']]['name']] = dict(P=Pm, N=Nm, UV=acc(a['TEXCOORD_0']), W=D, I=acc(p['indices']).astype(int).reshape(-1, 3))
    return out
if __name__ == '__main__':
    A = {n: leggi(n) for n in ('tu', 'maestro')}
    for n, a in A.items():
        print(n, {k: (a[k]['P'].min(0).round(3).tolist(), a[k]['P'].max(0).round(3).tolist(), len(a[k]['P'])) for k in ('corpo', 'testa')})
    for o in A['tu']['nomi']: print(o.ljust(13), (A['tu']['padri'][o] or '').ljust(12), A['tu']['ossa'][o].round(3), A['maestro']['ossa'][o].round(3))
