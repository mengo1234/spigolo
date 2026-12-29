// Lo schermo pulito: un tasto si vede solo quando fa qualcosa. Lo stile sta in src/pulito.css; qui si guarda, cinque volte al secondo, che cosa serve.
import './pulito.css'
import './armi.css' // dopo: con un'arma in mano i tasti si dispongono attorno al fuoco

/** Che cosa manca attorno a chi scia: `solo`, nessuno con cui parlare; `disarmato`, niente da puntare. */
export function serve(S) {
  const X = S.R?.extra ?? {}, H = X.vivi?.H, A = X.azione, I = H?.incontri
  return {
    solo: !(S.ancora || H?.dialogo || H?.storia?.ora || I?.q || (H?.d && H.vicino(15)) || (H?.d && I.fermoVicino(9))), // con la missione in corso «parla» chiede se lasciarla
    disarmato: !(A?.armi?.arma || A?.granate?.ho || X.giochi?.cubi?.ho),
  }
}
export function pulisci(S, leve) { const C = serve(S); for (const k in C) leve.classList.toggle(k, C[k]) }
