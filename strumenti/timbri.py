"""Timbri nuovi per Spigolo, ricavati mescolando i dieci di serie di Supertonic 3. Nessuna registrazione di persone, nessun clone.

python strumenti/timbri.py esplora MODELLO CIAK   incide la stessa frase con molte miscele e la misura
Un timbro è { 'M1': 0.7, 'M4': 0.3 }: pesi con somma 1. Un peso negativo allontana da quel timbro.
"""
import json
import os
import sys
from pathlib import Path

import numpy as np
from scipy import fft, signal

R = 24000


class Studio:
    def __init__(self, modello):
        import onnxruntime as rt
        rt.disable_telemetry_events()
        from supertonic import TTS
        self.tts = TTS(model_dir=str(modello), auto_download=False, intra_op_num_threads=int(os.getenv('FILI_VOCE', '6')), inter_op_num_threads=1)
        self.serie = {v: self.tts.get_voice_style(v) for v in ('F1', 'F2', 'F3', 'F4', 'F5', 'M1', 'M2', 'M3', 'M4', 'M5')}

    def stile(self, pesi):
        from supertonic.core import Style
        assert abs(sum(pesi.values()) - 1) < 1e-6, pesi
        return Style(sum(p * self.serie[v].ttl for v, p in pesi.items()).astype(np.float32), sum(p * self.serie[v].dp for v, p in pesi.items()).astype(np.float32))

    def dice(self, testo, stile, seme=1, lingua='it', ritmo=1.0, passi=8, corpo=1.0):
        """corpo > 1: gola più lunga, voce più grande e grave. Il ritmo resta quello chiesto."""
        np.random.seed(seme % 2**32)
        y, _ = self.tts.synthesize(testo, stile, lang=lingua, total_steps=passi, speed=float(np.clip(ritmo * corpo, .7, 2)))
        return signal.resample_poly(y.ravel(), round(R * corpo / 100), round(self.tts.sample_rate / 100)).astype(np.float32)


def altezza(y):
    """Altezza ogni 10 ms dove la voce c'è. Autocorrelazione normalizzata, 65-450 Hz."""
    n, o = 960, []
    for a in range(0, len(y) - 2 * n, 480):
        w = y[a:a + 2 * n] - y[a:a + 2 * n].mean()
        if np.sqrt(np.mean(w**2)) < .012:
            continue
        F = fft.rfft(w * np.hanning(2 * n), 4 * n)
        r = fft.irfft(abs(F)**2)[:n]
        h = fft.irfft(abs(fft.rfft(np.hanning(2 * n), 4 * n))**2)[:n]
        r = r / r[0] / (h / h[0])
        lo, hi = R // 450, R // 65
        k = lo + int(np.argmax(r[lo:hi]))
        if r[k] > .55:
            while k // 2 >= lo and r[k // 2 - 1:k // 2 + 2].max() > .88 * r[k]:
                k = k // 2
            o.append((R / k, r[k]))
    return np.array(o) if o else np.zeros((1, 2))


def mel(y, bande=26):
    n = 600
    f, t, S = signal.stft(y, R, nperseg=n, noverlap=n - 240)
    P = abs(S)**2
    m = lambda h: 2595 * np.log10(1 + h / 700)
    c = 700 * (10**(np.linspace(m(90), m(9000), bande + 2) / 2595) - 1)
    B = np.array([np.clip(np.minimum((f - a) / (b - a), (d - f) / (d - b)), 0, None) for a, b, d in zip(c, c[1:], c[2:])])
    e = P.sum(0)
    return fft.dct(np.log(B @ P + 1e-9), axis=0, norm='ortho')[:14].T, e > e.max() * 1e-3


class Orecchio:
    """Riascolta con due modelli aperti: uno scrive che cosa ha sentito (Whisper), l'altro dice quanto due voci sembrano la stessa persona (CAM++)."""
    def __init__(self, parole='small', voci=os.getenv('MODELLO_VOCI')):
        from faster_whisper import WhisperModel
        import sherpa_onnx
        self.w = WhisperModel(parole, device='cpu', compute_type='int8', cpu_threads=4)
        self.v = sherpa_onnx.SpeakerEmbeddingExtractor(sherpa_onnx.SpeakerEmbeddingExtractorConfig(model=voci, num_threads=2))

    def voce(self, y):
        s = self.v.create_stream()
        s.accept_waveform(16000, signal.resample_poly(y, 2, 3).astype(np.float32))
        s.input_finished()
        e = np.array(self.v.compute(s))
        return e / np.linalg.norm(e)

    def sente(self, y, testo, lingua='it'):
        """(testo sentito, errore sulle lettere 0..1)"""
        pezzi, _ = self.w.transcribe(signal.resample_poly(y, 2, 3).astype(np.float32), language=lingua, beam_size=5, condition_on_previous_text=False, temperature=0)
        t = ' '.join(p.text.strip() for p in pezzi)
        return t, errore(testo, t)


def nudo(t):
    import re
    import unicodedata
    t = unicodedata.normalize('NFD', t.lower())
    for n, p in {'72': 'settantadue', '89': 'ottantanove'}.items():
        t = t.replace(n, p)
    return re.sub(r'[^a-z]', '', t)


def errore(vero, sentito):
    a, b = nudo(vero), nudo(sentito)
    r = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        q = [i]
        for j, z in enumerate(b, 1):
            q.append(min(q[-1] + 1, r[j] + 1, r[j - 1] + (x != z)))
        r = q
    return r[-1] / max(1, len(a))


def impronta(y):
    C, vivi = mel(y)
    a = altezza(y)
    f = 12 * np.log2(np.maximum(a[:, 0], 1) / 100)
    return {'c': C[vivi][:, 1:].mean(0), 'f0': float(np.median(a[:, 0])), 'corsa': float(np.percentile(f, 90) - np.percentile(f, 10)), 'pulita': float(np.median(a[:, 1])), 'dura': len(y) / R}


def distanza(a, b):
    """Quanto due voci suonano diverse: colore più altezza. 1 è circa la distanza media fra i timbri di serie."""
    colore = (1 - float(np.dot(a['e'], b['e']))) / .5 if 'e' in a and 'e' in b else np.linalg.norm(a['c'] - b['c']) / 6
    return float(np.hypot(colore, 12 * np.log2(a['f0'] / b['f0']) / 6))


def stesso_testo(a, b):
    """Distanza media lungo il miglior allineamento fra due letture: alta se una salta o cambia parole."""
    A, va = mel(a)
    B, vb = mel(b)
    A, B = A[va][::2, 1:], B[vb][::2, 1:]
    A, B = (A - A.mean(0)) / (A.std(0) + 1e-6), (B - B.mean(0)) / (B.std(0) + 1e-6)
    D = np.sqrt(((A[:, None] - B[None])**2).mean(2))
    T = np.full((len(A) + 1, len(B) + 1), np.inf)
    T[0, 0] = 0
    for i in range(len(A)):
        for j in range(len(B)):
            T[i + 1, j + 1] = D[i, j] + min(T[i, j], T[i, j + 1], T[i + 1, j])
    return float(T[-1, -1] / (len(A) + len(B)))


FRASE = 'Oggi la neve tiene bene. Se passi dal bosco, guarda dove metti gli sci.'


def esplora(modello, cartella):
    import soundfile as sf
    import time
    S, cartella = Studio(modello), Path(cartella)
    cartella.mkdir(parents=True, exist_ok=True)
    M, F, prove = ['M1', 'M2', 'M3', 'M4', 'M5'], ['F1', 'F2', 'F3', 'F4', 'F5'], {}
    for v in M + F:
        prove[v] = {v: 1}
    for G in (M, F):
        for a in G:
            for b in G:
                if a != b:
                    prove[f'{a}-lontano-{b}'] = {a: 1.55, b: -.55}
                if a < b:
                    prove[f'{a}+{b}'] = {a: .5, b: .5}
    for a in M:
        for b in F:
            prove[f'{a}~{b}'] = {a: .72, b: .28}
            prove[f'{b}~{a}'] = {b: .72, a: .28}
    esito, da, O = {}, time.time(), Orecchio()
    for k, p in prove.items():
        y = S.dice(FRASE, S.stile(p), 11)
        sf.write(cartella / f'{k}.wav', y, R)
        q = impronta(y)
        esito[k] = {**{n: round(v, 3) for n, v in q.items() if n != 'c'}, 'c': [round(float(x), 3) for x in q['c']], 'pesi': p, 'picco': round(float(abs(y).max()), 3), 'e': [round(float(x), 4) for x in O.voce(y)]}
        esito[k]['sentito'], esito[k]['errore'] = O.sente(y, FRASE)
        (cartella / 'misure.json').write_text(json.dumps(esito), encoding='utf8')
    print(len(prove), 'miscele in', round(time.time() - da), 's')


if __name__ == '__main__' and sys.argv[1] == 'esplora':
    esplora(sys.argv[2], sys.argv[3])


def scegli(misure, cast):
    """Assegna a ogni personaggio la miscela dall'altezza giusta che resta più lontana da tutte quelle già prese."""
    pool = [{'nome': k, **m, 'c': np.array(m['c']), 'e': np.array(m['e'])} for k, m in misure.items() if m['errore'] < .12 and m['pulita'] > .8 and m['picco'] > .1 and .75 < m['dura'] / np.median([q['dura'] for q in misure.values()]) < 1.35]
    presi, scelta = [], {}
    # prima chi ha l'altezza più estrema: ha meno candidati
    centro = {'M': 120, 'F': 195}
    for chi, P in sorted(cast.items(), key=lambda q: -abs(np.log(q[1]['altezza'] / centro[q[1]['sesso']]))):
        def voto(m):
            f = m['f0'] / P['corpo']
            fuori = abs(12 * np.log2(f / P['altezza']))
            vicino = min((distanza({**m, 'f0': f}, q) for q in presi), default=2)
            return min(vicino, 2) - .35 * max(0, fuori - 1) - .5 * (m['pulita'] < .88)
        m = max((m for m in pool if m['nome'][0] == P['sesso'] and m['nome'] not in scelta.values()), key=voto)
        scelta[chi] = m['nome']
        presi.append({**m, 'f0': m['f0'] / P['corpo']})
    return scelta


def provini(modello, cartella, misure, dove, ciak=5):
    """Tre letture con l'accento per ogni personaggio, una senza accento come riferimento. Tiene quella detta tutta e più viva."""
    import soundfile as sf
    sys.path.insert(0, str(Path(__file__).parent))
    from accenti import ACCENTI
    cast = json.loads((Path(__file__).parent / 'cast-timbri.json').read_text(encoding='utf8'))
    misure = json.loads(Path(misure).read_text(encoding='utf8'))
    S, O, cartella, scelta, esito = Studio(modello), Orecchio(), Path(cartella), scegli(misure, cast), {}
    cartella.mkdir(parents=True, exist_ok=True)
    for chi, P in cast.items():
        pesi = P.get('pesi') or misure[scelta[chi]]['pesi']
        st = S.stile(pesi)
        lingua, letto = ACCENTI[P['accento']](P['testo'])
        liscia = S.dice(P['testo'].replace('’', "'"), st, 40, 'it', P['ritmo'], 12, P['corpo'])
        prese = []
        for n in range(ciak):
            y = S.dice(letto, st, 41 + n, lingua, P['ritmo'], 16, P['corpo'])
            q = impronta(y)
            q['scarto'] = stesso_testo(y, liscia)
            q['tempo'] = len(y) / len(liscia)
            q['sentito'], q['errore'] = O.sente(y, P['testo'])
            q['e'] = O.voce(y)
            q['voto'] = min(q['corsa'], 9) / 9 + q['pulita'] - 5 * q['errore'] - 2 * max(0, abs(q['tempo'] - 1) - .25)
            sf.write(cartella / f'{chi}-presa{n}.wav', y, R, subtype='PCM_16')
            prese.append((q['voto'], n, y, q))
        voto, n, y, q = max(prese, key=lambda p: p[0])
        sf.write(cartella / f'{chi}.wav', y, R, subtype='FLOAT')
        sf.write(cartella / f'{chi}-liscia.wav', liscia, R, subtype='FLOAT')
        esito[chi] = {'miscela': scelta[chi], 'pesi': pesi, 'letto': letto, 'lingua': lingua, 'presa': n, 'liscia': O.sente(liscia, P['testo']), 'impronta': {k: v if isinstance(v, str) else (np.round(v, 4).tolist() if k in 'ce' else round(float(v), 3)) for k, v in q.items()}, 'errori': [round(p[3]['errore'], 3) for p in prese]}
        Path(dove).write_text(json.dumps(esito, ensure_ascii=False, indent=1), encoding='utf8')
    tabella(esito)


def tabella(esito):
    I = {k: {**v['impronta'], 'c': np.array(v['impronta']['c']), 'e': np.array(v['impronta']['e'])} for k, v in esito.items()}
    for k, v in esito.items():
        d, altro = min((distanza(I[k], I[a]), a) for a in I if a != k)
        q = v['impronta']
        print(f"{k:10} {v['miscela']:14} {q['f0']:5.0f} Hz  corsa {q['corsa']:4.1f}  tempo {q['tempo']:.2f}  errore {q['errore']:.2f} (liscia {v['liscia'][1]:.2f})  più vicino {altro} {d:.2f} (stessa persona {float(np.dot(I[k]['e'], I[altro]['e'])):.2f})\n{'':10} letto: {v['letto']}\n{'':10} sentito: {q['sentito']}")


if __name__ == '__main__' and sys.argv[1] == 'provini':
    provini(*sys.argv[2:6])
