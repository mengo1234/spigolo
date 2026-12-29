export const esceDiPista = (dist, soglia) => dist > soglia + 5

// Con la figura media già al suo posto le braccia le muove stile(), come nel
// corpo vero: la protesta della sagoma si sommerebbe al gesto.
export const conMani = n => n.corpoVero ? !!n.corpoVero.daMedia : n.media?.mix >= 1

// La sagoma lontana alza il braccio con le due mosse di protesta di folla.
// Durante il cambio conserva il gesto anche quando esiste già il corpo vero.
// Scia() gira prima di veste(), quindi include il primo quadro in uscita.
export function gestoLontano(n, dist, soglia, tempo, altro) {
  const G = n.gesto, o = n.corpoVero
  if (!G || G.nome === 'afferra' || conMani(n) || o && (n.salto || o.mix >= 1 && !esceDiPista(dist,soglia))) return
  const a = .5 + .5*Math.sin(tempo*9)
  const g = .7*Math.min(1,G.t*5,Math.max(0,G.dura-G.t)*4)
  altro.protesta = g*a
  altro.protestaB = g*(1-a)
}

// Con il braccio in movimento il cambio dura un terzo di secondo. Prima
// avviene la dissolvenza delle maglie a parità di posa. Poi si allargano
// le mani e si avvia la spinta. In uscita vale l'ordine inverso.
export const cambioInPista = n => n.stato === 'scia' && !n.giu && !n.salto
export const fineDissolvenza = .25

// Il busto e le braccia lontani si ricavano dai punti delle stesse mosse
// della sagoma. Togliendo la protesta prima di stile(), la mano vicina
// riceve il gesto una sola volta e pesoPista non eredita slanci fittizi.
export function preparaCambio(o, pesi, mosse) {
  const { X } = o
  const base = o.lontano ??= new Float32Array(X.length)
  base.set(X)
  abbassa(o, base)
  for (let i=9; i<=10; i++) {
    if (!(pesi[i]>.003)) continue
    const f = mosse[i+1], zero = mosse[0]
    for (let j=0; j<X.length; j++) X[j] -= (f[j]-zero[j])*pesi[i]
  }
}

// La sagoma lontana è più bassa delle sue pose: misure-sagome.js le abbassa
// bacino e capo. Senza la stessa quota, durante la dissolvenza si vedevano
// due teste, una tredici centimetri sopra l'altra. Qui scende il bacino di
// quanto serve al capo, e le ginocchia si piegano da sole.
function abbassa(o, X) {
  const testa = o.n?.misura?.testa, P = o.P
  if (!testa || o.tavola || !P?.L) return
  const terra = (X[28]+X[31])/2, gamba = (P.L.coscia+P.L.stinco)*.995*P.scala
  const corte = Math.min(1, gamba/(.866*o.k))
  const dritto = X[4]/Math.hypot(X[3],X[4],X[5])
  const sua = terra+(X[1]-terra)*corte+.77*P.scala*dritto // il centro del casco, non l'osso alla base del cranio
  const d = Math.max(-.28, Math.min(.12, testa-sua))/corte
  X[1] += d
  X[16] += .7*d
  X[19] += .7*d
}

export function raccordaCambio(o) {
  const { X, lontano: base } = o
  // Mezzo decimo di margine sulla dissolvenza per il passo di 30 Hz.
  const t = Math.max(0,(o.mix-.30)/.70)
  const w = 1-t*t*(3-2*t)
  // Anche gambe, sci e tavola: la tecnica di ognuno raddrizza le ginocchia, e
  // partendo di colpo si vedeva. Il pugno e gli attrezzi persi restano veri.
  for (let j=0; j<X.length; j++) if (j<74 || j>77 || o.tavola && j>75) X[j] += (base[j]-X[j])*w
}

// Chi scia porta con sé slancio, passo, stile e gesti a metà. Passando dalla
// figura media al corpo vero, e ritorno, quel ricordo va con lui: altrimenti
// la nuova figura riparte da capo e si vede uno scatto (gente-media.js).
const STATO = ['forma', 'fatta', 'da', 'leva', 'scioglie', 'stile', 'peso', 'passo', 'tecnica', 'pianta', 'prese',
  'presaTavola', 'guidaTavola', 'anticipoTavola', 'rientroTavola', 'palmiTavola', 'molli', 'tempo', 'quotaSuola']
export function passaStato(da, a) { for (const k of STATO) a[k] = da[k] }
