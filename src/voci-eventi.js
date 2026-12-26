import { vivo as mondo } from './vivo.js'

// Gli eventi arrivano dal gioco anche se il banco e le pattuglie non sono
// visibili. Una discesa del livello di ricerca non fa chiamare altri rinforzi.
export function ascoltaEventi(voce, vivo = mondo) {
  let livello = 0
  const radio = testo => voce.di(testo, { ambiente:'radio', forza:false, priorita:2 })
  const via = [
    vivo.su('fumetto', ({n,testo}) => {
      if (voce.accesa && !voce.ora) voce.vicine.fumetto(n, testo)
    }),
    vivo.su('ricercato', ({stelle}) => {
      const prima = livello
      livello = stelle
      if (stelle > 0 && !prima) radio('Controllo in pista')
      else if (stelle >= 3 && prima < 3) radio('Servono rinforzi')
    }),
    vivo.su('manette', () => voce.di('Lei viene con noi', { ambiente:'valle', priorita:4 })),
    vivo.su('arresto', () => { livello = 0; radio('Pattuglia a valle') }),
    vivo.su('ballo', ({rifugio}) => {
      if (!voce.accesa || voce.ora || !voce.suono?.c) return
      voce.vicine.tifo = {nome:rifugio, fino:voce.suono.c.currentTime+1.4}
      voce.vicine.ritardo = 0
      voce.banca.carica('allegri26')
    }),
    vivo.su('brindisi', () => voce.di('Prost! Offre la casa', { forza:false, ambiente:'valle' })),
  ]
  return () => { for (const f of via) f() }
}
