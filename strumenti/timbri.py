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

    def stile(self, pesi, passo=None, intreccio=None):
        """passo: pesi a parte per il modo di scandire, se no gli stessi del colore. intreccio [seme, quota, pesi]: una parte dei 50 tratti del timbro viene da un'altra miscela."""
        from supertonic.core import Style
        assert abs(sum(pesi.values()) - 1) < 1e-6, pesi
        misto = lambda w, che: sum(p * getattr(self.serie[v], che) for v, p in w.items())
        ttl = misto(pesi, 'ttl')
        if intreccio:
            seme, quota, altri = intreccio
            tratti = np.random.default_rng(seme).random(ttl.shape[1]) < quota
            ttl = np.where(tratti[None, :, None], misto(altri, 'ttl'), ttl)
        return Style(ttl.astype(np.float32), misto(passo or pesi, 'dp').astype(np.float32))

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


def cerca(modello, dove, parte, quanti=150):
    """Molti timbri a caso ma sensati: colore, modo di scandire e corporatura scelti a parte. parte: ogni macchina ne prova di diversi."""
    import time
    S, O, caso, esito, da = Studio(modello), Orecchio(), np.random.default_rng(7000 + int(parte)), {}, time.time()
    M, F = ['M1', 'M2', 'M3', 'M4', 'M5'], ['F1', 'F2', 'F3', 'F4', 'F5']
    def mischia(sesso):
        miei, altri = (M, F) if sesso == 'M' else (F, M)
        chi = list(caso.permutation(miei)[:caso.integers(2, 4)])
        w = {str(chi[0]): caso.uniform(.7, 1.9), **{str(k): caso.uniform(-.9, .6) for k in chi[1:]}}
        if caso.random() < .5:
            w[str(caso.choice(altri))] = caso.uniform(-.5, .55)
        t = sum(w.values())
        return {k: round(float(x / t), 4) for k, x in w.items()} if .7 < t < 1.8 else mischia(sesso)
    def uno(w):  # la somma torna esattamente 1 dopo l'arrotondamento
        k = next(iter(w))
        w[k] = round(w[k] + 1 - sum(w.values()), 6)
        return w
    for n in range(int(quanti)):
        if time.time() - da > 40 * 60:
            break
        sesso = 'M' if caso.random() < .66 else 'F'
        pesi, passo, corpo = uno(mischia(sesso)), uno(mischia(sesso)), round(float(caso.uniform(.88, 1.17)), 3)
        intreccio = [int(caso.integers(1e6)), round(float(caso.uniform(.2, .5)), 2), uno(mischia(sesso))] if caso.random() < .5 else None
        y = S.dice(FRASE, S.stile(pesi, passo, intreccio), 11, corpo=corpo, passi=10)
        q = impronta(y)
        sentito, err = O.sente(y, FRASE)
        esito[f'{sesso}{parte}-{n}'] = {'sesso': sesso, 'pesi': pesi, 'passo': passo, 'intreccio': intreccio, 'corpo': corpo, 'f0': q['f0'], 'corsa': q['corsa'], 'pulita': q['pulita'], 'dura': q['dura'], 'picco': float(abs(y).max()),
                                        'errore': err, 'sentito': sentito, 'c': q['c'].round(3).tolist(), 'e': O.voce(y).round(4).tolist()}
        Path(dove).write_text(json.dumps(esito), encoding='utf8')
    print('parte', parte, len(esito), 'timbri in', round(time.time() - da), 's')


def buoni(misure):
    dura = np.median([q['dura'] for q in misure.values()])
    return {k: m for k, m in misure.items() if m['errore'] < .04 and m['pulita'] > .84 and m['picco'] > .1 and .7 < m['dura'] / dura < 1.45 and 3 < m['corsa'] < 20}


def scegli(misure, cast, giri=60000):
    """Dà a ogni personaggio un timbro: altezza e corporatura vicine alle sue, e il meno possibile somigliante a tutti gli altri."""
    pool, chi = buoni(misure), list(cast)
    N = list(pool)
    E = np.array([pool[k]['e'] for k in N])
    E /= np.linalg.norm(E, axis=1, keepdims=True)
    vicini = 10 * np.maximum(0, E @ E.T - .42)**2 + 60 * np.maximum(0, E @ E.T - .62)**2
    np.fill_diagonal(vicini, 1e3)  # nessun timbro a due persone
    costo = np.array([[1e3 if pool[k]['sesso'] != cast[c]['sesso'] else .05 * max(0, abs(12 * np.log2(pool[k]['f0'] / cast[c]['altezza'])) - 1.5)**2 + 8 * (pool[k]['corpo'] - cast[c]['corpo'])**2 for k in N] for c in chi])
    meglio, tot = None, 1e9
    for seme in range(4):
        caso = np.random.default_rng(seme)
        x = []
        for i in range(len(chi)):
            x.append(int(np.argmin(costo[i] + sum((vicini[j] for j in x), np.zeros(len(N))) + caso.random(len(N)) * .3)))
        x = np.array(x)
        ora = sum(costo[i, x[i]] for i in range(len(x))) + np.triu(vicini[np.ix_(x, x)], 1).sum()
        for g in range(giri):
            i, k = caso.integers(len(x)), caso.integers(len(N))
            altri = np.delete(x, i)
            d = costo[i, k] - costo[i, x[i]] + vicini[k, altri].sum() - vicini[x[i], altri].sum()
            if d < 0 or caso.random() < np.exp(-d / (1.5 * (1 - g / giri)**3 + 1e-6)):
                x[i] = k
                ora += d
        if ora < tot:
            meglio, tot = x.copy(), ora
    s = E[meglio] @ E[meglio].T
    np.fill_diagonal(s, 0)
    print(len(N), 'timbri buoni su', len(misure), '| somiglianza massima', round(float(s.max()), 2), '| media del più vicino', round(float(s.max(1).mean()), 2), flush=True)
    return {c: N[k] for c, k in zip(chi, meglio)}


def provini(modello, cartella, misure, dove, ciak=5, solo=None):
    """Tre letture con l'accento per ogni personaggio, una senza accento come riferimento. Tiene quella detta tutta e più viva."""
    import soundfile as sf
    sys.path.insert(0, str(Path(__file__).parent))
    from accenti import ACCENTI
    cast = json.loads((Path(__file__).parent / 'cast-timbri.json').read_text(encoding='utf8'))
    if solo:
        cast = {k: v for k, v in {**cast, **json.loads((Path(__file__).parent / 'cast-alternative.json').read_text(encoding='utf8'))}.items() if k in solo.split(',')}
    ciak = int(ciak)
    misure = {k: v for f in sorted(Path(misure).glob('**/*.json')) for k, v in json.loads(f.read_text(encoding='utf8')).items()}
    S, O, cartella, scelta, esito = Studio(modello), Orecchio(), Path(cartella), {k: v['timbro'] for k, v in cast.items()} if all('pesi' in v for v in cast.values()) else scegli(misure, cast), {}
    cartella.mkdir(parents=True, exist_ok=True)
    for chi, P in cast.items():
        T = P if 'pesi' in P else misure[scelta[chi]]
        pesi, passo, intreccio, corpo = (P['pesi'], P.get('passo'), P.get('intreccio'), P['corpo']) if 'pesi' in P else (T['pesi'], T['passo'], T['intreccio'], T['corpo'])
        st = S.stile(pesi, passo, intreccio)
        lingua, letto = ACCENTI[P['accento']](P['testo'])
        liscia = S.dice(P['testo'].replace('’', "'"), st, 40, 'it', P['ritmo'], 12, corpo)
        prese = []
        for n in range(ciak):
            y = S.dice(letto, st, 41 + n, lingua, P['ritmo'], 16, corpo)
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
        esito[chi] = {'miscela': scelta[chi], 'pesi': pesi, 'passo': passo, 'intreccio': intreccio, 'corpo': corpo, 'letto': letto, 'lingua': lingua, 'presa': n, 'liscia': O.sente(liscia, P['testo']), 'impronta': {k: v if isinstance(v, str) else (np.round(v, 4).tolist() if k in 'ce' else round(float(v), 3)) for k, v in q.items()}, 'errori': [round(p[3]['errore'], 3) for p in prese]}
        Path(dove).write_text(json.dumps(esito, ensure_ascii=False, indent=1), encoding='utf8')
    tabella(esito)


# umore scritto dalla trama: (ritmo, forza in dB, pausa dopo ogni frase, quanto deve muoversi la voce)
UMORI = {None: (1, 0, .3, .6), 'serio': (.95, -.5, .42, .3), 'sornione': (.96, -.5, .4, 1), 'felice': (1.05, 1, .24, 1), 'triste': (.88, -2.5, .55, -.3), 'preoccupato': (1.04, -1, .3, .5),
         'seccato': (1.08, 1.5, .22, .8), 'stupito': (1.02, 1, .32, 1), 'arrabbiato': (1.1, 3, .2, 1)}


def scena(modello, copione, cartella, ciak=4):
    """Una scena intera: ogni frase con la sua pausa, la presa migliore di ogni battuta, tutte in fila come in un dialogo."""
    import re
    import soundfile as sf
    sys.path.insert(0, str(Path(__file__).parent))
    from accenti import ACCENTI
    cast, righe = json.loads((Path(__file__).parent / 'cast-timbri.json').read_text(encoding='utf8')), json.loads(Path(copione).read_text(encoding='utf8'))
    S, O, cartella, fila, esito, t = Studio(modello), Orecchio(), Path(cartella), [], [], .3
    cartella.mkdir(parents=True, exist_ok=True)
    for i, q in enumerate(righe):
        P = cast[q['chi']]
        ritmo, forza, pausa, vivo = UMORI[q['umore']]
        st = S.stile(P['pesi'], P['passo'], P['intreccio'])
        frasi = [f.strip() for f in re.findall(r'[^.!?…]+[.!?…]+|[^.!?…]+$', q['testo']) if f.strip()]
        unite = []
        for f in frasi:  # una parola sola letta da sola esce male: resta attaccata alla frase dopo
            if unite and len(unite[-1]) < 14:
                unite[-1] += ' ' + f
            else:
                unite.append(f)
        prese = []
        for n in range(int(ciak)):
            pezzi = []
            for k, f in enumerate(unite):
                lingua, letto = ACCENTI[P['accento']](f)
                y = S.dice(letto, st, 900 + 37 * i + 7 * n + k, lingua, P['ritmo'] * ritmo, 16, P['corpo'])
                forte = np.flatnonzero(abs(y) > .012)
                y = y[max(0, forte[0] - 480):forte[-1] + 1900].copy()
                y[:240] *= np.linspace(0, 1, 240)
                y[-1400:] *= np.linspace(1, 0, 1400)**2
                pezzi += [y] + ([np.zeros(int(pausa * R), np.float32)] if k < len(unite) - 1 else [])
            y = np.concatenate(pezzi)
            v = impronta(y)
            sentito, err = O.sente(y, q['testo'])
            prese.append((vivo * min(v['corsa'], 14) / 14 + v['pulita'] - 5 * err, n, y, sentito, err, v))
        voto, n, y, sentito, err, v = max(prese, key=lambda p: p[0])
        parla = abs(y) > .02
        y = y * (10**((-19 + forza) / 20) / np.sqrt(np.mean(y[parla]**2)))
        y = np.where(abs(y) > .6, np.sign(y) * (.6 + .3 * np.tanh((abs(y) - .6) / .3)), y).astype(np.float32)
        sf.write(cartella / f"{i:02}-{q['chi']}.wav", y, R, subtype='PCM_16')
        fila.append((t, y))
        esito.append({**q, 'da': round(t, 2), 'dura': round(len(y) / R, 2), 'sentito': sentito, 'errore': round(err, 3), 'f0': round(v['f0']), 'presa': n})
        poi = righe[i + 1] if i + 1 < len(righe) else None
        t += len(y) / R + (.55 if poi and poi['chi'] == q['chi'] else .22 if q['testo'].endswith('?') or (poi and poi['umore'] in ('seccato', 'arrabbiato')) else .42)
        print(f"{q['chi']:7}{str(q['umore']):12}errore {err:.2f}  {sentito}", flush=True)
        (cartella / 'scena.json').write_text(json.dumps(esito, ensure_ascii=False, indent=1), encoding='utf8')
    tutto = np.zeros(int((t + .5) * R), np.float32)
    for da, y in fila:
        tutto[int(da * R):int(da * R) + len(y)] += y
    sf.write(cartella / 'scena.wav', tutto, R, subtype='PCM_16')



def tabella(esito):
    I = {k: {**v['impronta'], 'c': np.array(v['impronta']['c']), 'e': np.array(v['impronta']['e'])} for k, v in esito.items()}
    for k, v in esito.items():
        d, altro = min((distanza(I[k], I[a]), a) for a in I if a != k)
        q = v['impronta']
        print(f"{k:10} {v['miscela']:14} {q['f0']:5.0f} Hz  corsa {q['corsa']:4.1f}  tempo {q['tempo']:.2f}  errore {q['errore']:.2f} (liscia {v['liscia'][1]:.2f})  più vicino {altro} {d:.2f} (stessa persona {float(np.dot(I[k]['e'], I[altro]['e'])):.2f})\n{'':10} letto: {v['letto']}\n{'':10} sentito: {q['sentito']}")


def perse(vero, sentito):
    """Quota di parole che chi ascolta non ritrova. I nomi propri non contano: Whisper non li conosce. Due parole attaccate valgono come staccate."""
    from difflib import SequenceMatcher
    import re
    parole = re.findall(r"[A-Za-zÀ-ú']+", vero.replace('’', "'"))
    inizio = {m.start(1) for m in re.finditer(r"(?:^|[.!?…]\s*)([A-Za-zÀ-ú])", vero)}
    posti = [m.start() for m in re.finditer(r"[A-Za-zÀ-ú']+", vero.replace('’', "'"))]
    conta = [nudo(w) for w, q in zip(parole, posti) if q in inizio or not w[0].isupper()]
    tutto, da, male = nudo(sentito), 0, 0
    for w in filter(None, conta):
        zona, k = tutto[da:da + len(w) + 26], len(w)
        meglio = max(((SequenceMatcher(None, w, zona[i:i + k], False).ratio() - .004 * i, i) for i in range(max(1, len(zona) - k + 1))), default=(0, 0))
        if meglio[0] < .74 if k > 3 else meglio[0] < .6:
            male += 1
        else:
            da += meglio[1] + k - 1
    return male / max(1, len(conta))
# quanto forte, se il copione lo dice: decibel in più, quanto deve muoversi la voce, passo
FORZE = {'piano': (-3.5, -.3, .96), 'normale': (0, 0, 1), 'alta': (1.2, .3, 1.02), 'grido': (2.2, .7, 1.04)}


def incidi(modello, copione, cartella, parte, parti, rifai=None):
    """Le battute della storia, una per file. Tre prese con l'accento; se si perde una parola altre quattro, più leggere. Tiene la più chiara, e fra le chiare la più viva."""
    import re
    import soundfile as sf
    sys.path.insert(0, str(Path(__file__).parent))
    from importlib import import_module
    from accenti import ACCENTI, lieve, pulito
    distanza = import_module('controlla-incise').distanza
    cast, righe = json.loads((Path(__file__).parent / 'cast-timbri.json').read_text(encoding='utf8')), json.loads(Path(copione).read_text(encoding='utf8'))
    S, O, cartella, esito = Studio(modello), Orecchio(), Path(cartella), []
    cartella.mkdir(parents=True, exist_ok=True)
    toni = json.loads(Path(rifai).read_text(encoding='utf8')) if rifai else {}  # numero della battuta: tono e lettere al secondo abituali di chi parla
    for i, q in [(i, q) for i, q in enumerate(righe) if not rifai or str(i) in toni][int(parte)::int(parti)]:
        P = cast[q.get('timbro') or {'p0': 'luca', 'p1': 'marta', 'p2': 'samuel', 'p3': 'otto', 'p4': 'nives', 'p5': 'jonas'}.get(q['chi'], q['chi'])]  # timbro: chi presta la voce, quando chi parla è la folla
        ritmo, forza, pausa, vivo = UMORI[q['umore']]
        su, mossa, svelta = FORZE[q.get('forza') or 'normale']
        ritmo, forza, vivo = ritmo * svelta, forza + su, vivo + mossa
        st, tedesco = S.stile(P['pesi'], P['passo'], P['intreccio']), q['lingua'] == 'de'
        legge_tutto = q['testo'] if re.search(r'[.!?…]$', q['testo']) else q['testo'] + '.'  # una scelta scritta senza punto si legge comunque fino in fondo
        if q.get('lettura'):
            ritmo, vivo = ritmo * 1.05, vivo + .4  # la seconda lettura della stessa frase è un po' più svelta e più mossa
        unite = []
        for f in (f.strip() for f in re.findall(r'[^.!?…]*[.!?…]+|[^.!?…]+$', legge_tutto)):
            if not re.search(r'\w', f):
                continue
            if unite and len(unite[-1]) < 14:
                unite[-1] += ' ' + f
            else:
                unite.append(f)
        if len(unite) > 1 and len(unite[-1]) < 9:
            unite[-2:] = [unite[-2] + ' ' + unite[-1]]
        if rifai and len(toni[str(i)]) > 2:
            unite = [re.sub(r'[.!?…]+ (\w)', lambda m: ', ' + m[1].lower(), q['testo'])]  # «Grazie lo stesso.» da sola fa continuare la voce a vanvera: si dice tutto in un fiato
        prese = []
        def presa(n, legge, nome):
            pezzi = []
            modi = rifai and len(toni[str(i)]) > 2 and isinstance(toni[str(i)][2], list) and toni[str(i)][2]  # più modi di scriverla: certe frasi brevi scritte in un modo fanno delirare il modello, in un altro no
            for k, f in enumerate([modi[n % len(modi)]] if modi else unite):
                lingua, letto = ('de', f) if tedesco else legge(f)
                if q.get('suono') and k == 0 and n % 3 < 2:
                    letto = f"<{q['suono']}> {letto}"  # laugh, breath, sigh: li sa fare il modello; una presa su tre resta senza, se il suono si mangia le parole
                y = S.dice(letto, st, 5000 + 41 * i + 11 * n + k, lingua, P['ritmo'] * ritmo * ((.85, .92, 1, 1.08)[n // 4 % 4] if rifai else 1), 14, P['corpo'])
                forte = np.flatnonzero(abs(y) > .012)
                if not len(forte):
                    return
                y = y[max(0, forte[0] - 480):forte[-1] + 1900].copy()
                y[:240] *= np.linspace(0, 1, 240)
                y[-1400:] *= np.linspace(1, 0, 1400)**2
                pezzi += [y] + ([np.zeros(int(pausa * R), np.float32)] if k < len(unite) - 1 else [])
            y = np.concatenate(pezzi)
            v = impronta(y)
            sentito, err = O.sente(y, q['testo'], q['lingua'])
            via = 0 if tedesco else perse(q['testo'], sentito)
            fuori = 0
            if rifai or 'tono' in q:
                tono, passo = toni[str(i)][:2] if rifai else (q['tono'], q['passo'])
                corre = len(re.findall(r'\w', q['testo'])) / (len(y) / R) / passo
                fuori = max(0, abs(np.log2(max(v['f0'], 1) / tono)) - .2) + max(0, corre - (1.15 if rifai else 1.35)) + 3 * max(0, .6 - corre)
                via = distanza(q['testo'], sentito)  # sui suoni: un numero scritto in cifre non è un errore, una frase che continua a vanvera sì
            if q.get('sospesa'):  # la frase resta a metà, la chiude un altro: vince la presa che non scende alla fine
                fine = altezza(y[-int(.32 * R):])
                su_ = 12 * np.log2(max(float(np.median(fine[:, 0])), 1) / v['f0']) if len(fine) else -6
                fuori += .3 * max(0, 2 - min(2, max(-6, su_)))
            prese.append((-3 * fuori - 4 * via - 2 * err + .5 * vivo * min(v['corsa'], 14) / 14 + .5 * v['pulita'], n, y, sentito, err, via, v, nome, fuori))
        for n in range(20, 36) if rifai else [0, 1, 2, 40, 41, 42] if q.get('forza') in ('alta', 'grido') or q.get('dove', '').startswith('krampus sfida') else range(3):  # le frasi forti e le sfide hanno il doppio delle prove
            presa(n, ACCENTI[P['accento']], P['accento'])
        if P['accento'] != 'pulito' and min(p[5] + (p[8] if 'tono' in q and not rifai else 0) for p in prese) > .04:
            for n in range(36, 44) if rifai else range(3, 7):
                presa(n, lieve if P['accento'] == 'altoatesino' else pulito, 'lieve')
        elif min(p[5] for p in prese) > .04:
            for n in range(36, 44) if rifai else range(3, 6):
                presa(n, pulito, 'pulito')
        voto, n, y, sentito, err, via, v, nome, _ = max(prese, key=lambda p: p[0])
        y = y * (10**((-19 + forza) / 20) / np.sqrt(np.mean(y[abs(y) > .02]**2)))
        y = np.where(abs(y) > .6, np.sign(y) * (.6 + .3 * np.tanh((abs(y) - .6) / .3)), y).astype(np.float32)
        sf.write(cartella / f'{i:03}.wav', y, R, subtype='PCM_16')
        esito.append({**q, 'n': i, 'dura': round(len(y) / R, 3), 'sentito': sentito, 'errore': round(err, 3), 'perse': round(via, 3), 'f0': round(v['f0']), 'lettura': nome, 'presa': n})
        (cartella / f'parte-{parte}.json').write_text(json.dumps(esito, ensure_ascii=False, indent=1), encoding='utf8')
        print(f"{i:03} {q['chi']:9} {nome:12} perse {via:.2f}  {sentito}", flush=True)

if __name__ == '__main__' and sys.argv[1] in ('cerca', 'provini', 'scena', 'incidi'):
    globals()[sys.argv[1]](*sys.argv[2:])
