import { vivo as mondo } from './vivo.js'
import { SuoniMontagna } from './montagna-suoni.js'
import { Colonna } from './colonna.js'
import { SuoniFumo } from './fumo-suoni.js'
import { Luoghi } from './luoghi.js'
import { Radio } from './radio.js'
import { KrampusSuoni } from './krampus-suoni.js'
import { Campo } from './krampus-musica.js'
import { parlata } from './parlata.js'

// Gli eventi arrivano dal gioco anche se il banco e le pattuglie non sono
// visibili. Una discesa del livello di ricerca non fa chiamare altri rinforzi.
export function ascoltaEventi(voce, vivo = mondo) {
  let livello = 0
  const radio = testo => voce.di(testo, { ambiente:'radio', forza:false, priorita:2 })
  // l'orecchio è la camera: la passa `voce.intorno` a ogni fotogramma
  const suoni = voce.suono && new SuoniMontagna(voce.suono, () => { const e = voce.camera?.matrixWorld?.elements; return e && { x:e[12], y:e[13], z:e[14], destra:[e[0], e[2]] } })
  const via = [
    ...(suoni ? [suoni.ascolta(vivo), (voce.fumo = new SuoniFumo(voce.suono, (p) => suoni.dove(p))).ascolta(vivo)] : []),
    ...(voce.suono ? [(voce.colonna = new Colonna(voce.suono)).ascolta(vivo), (voce.luoghi = new Luoghi(voce.suono)).ascolta(vivo), (voce.radio = new Radio(voce.suono)).ascolta(vivo)] : []),
    ...(suoni && voce.luoghi ? [(voce.krampus = new KrampusSuoni(voce.suono, (p) => suoni.dove(p))).ascolta(vivo), (voce.campo = new Campo(voce.suono, (p) => suoni.dove(p))).ascolta(vivo)] : []),
    vivo.su('fumetto', ({n,testo}) => {
      const u = parlata.registro.at(-1)
      // la frase delle manette la dice già l'evento qui sotto
      if (voce.accesa && testo !== 'Lei viene con noi') voce.attorno.fumetto(n, testo, u?.testo === testo ? u.motivo : '')
    }),
    vivo.su('krampus:dice', (d) => { if (voce.accesa) voce.attorno.krampus(d) }),
    // ti hanno urtato o colpito: Bomba se ne lamenta
    vivo.su('colpito', ({chi}) => { if (chi === 'tu' && voce.accesa) voce.attorno.urtato() }),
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
  if (voce.luoghi && voce.krampus) voce.luoghi.scricchiola = (p) => voce.krampus.scricchiola(p)
  return () => { for (const f of via) f() }
}
