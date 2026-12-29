export const esceDiPista = (dist, soglia) => dist > soglia + 5

// La sagoma lontana alza il braccio con le due mosse di protesta di folla.
// Durante il cambio conserva il gesto anche quando esiste già il corpo vero.
// Scia() gira prima di veste(), quindi include il primo quadro in uscita.
export function gestoLontano(n, dist, soglia, tempo, altro) {
  const G = n.gesto, o = n.corpoVero
  if (!G || G.nome === 'afferra' || o && (n.salto || o.mix >= 1 && !esceDiPista(dist,soglia))) return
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
  for (let i=9; i<=10; i++) {
    if (!(pesi[i]>.003)) continue
    const f = mosse[i+1], zero = mosse[0]
    for (let j=0; j<X.length; j++) X[j] -= (f[j]-zero[j])*pesi[i]
  }
}

export function raccordaCambio(o) {
  const { X, lontano: base } = o
  // Mezzo decimo di margine sulla dissolvenza per il passo di 30 Hz.
  const t = Math.max(0,(o.mix-.30)/.70)
  const w = 1-t*t*(3-2*t)
  for (let j=0; j<21; j++) X[j] += (base[j]-X[j])*w
  for (let j=41; j<45; j++) X[j] += (base[j]-X[j])*w
  for (let j=59; j<74; j++) X[j] += (base[j]-X[j])*w
}
