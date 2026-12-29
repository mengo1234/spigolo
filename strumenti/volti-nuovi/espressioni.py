# Le medie delle 20 espressioni con nome del modello Google (60 campioni l'una) -> espressioni.npy; poi mosse.py ne fa le mosse del gioco
import gnm, numpy as np
d = np.load('../scaricati/gnm/expression_decoder_model.npz'); r = np.random.default_rng(0)
def dec(z, c):
    x = np.concatenate([z, np.eye(20)[c]]).astype(np.float32)
    for i, a in enumerate(d['activations']):
        x = x @ d[f'kernel_{i}'] + d[f'bias_{i}']
        if a == 'relu': x = np.maximum(x, 0)
    return x
np.save('espressioni.npy', np.array([np.mean([dec(r.normal(size=64) * .7, c) for _ in range(60)], 0) for c in range(20)]))
