// Gli impianti e il vento. Ogni linea guarda che cosa arriva in cima: prima avverte e la coda si esaurisce, poi non fa salire nessuno; quando l'ultimo è sceso si ferma.
// Passato il fronte riparte e si riempie dal basso. La cabinovia e la seggiovia di paese reggono: chi è in valle ha sempre una strada.
//   imp.vento = { stato: 'aperto' | 'avviso' | 'chiuso', fra: secondi alla chiusura o alla riapertura, soffia: 0..1 }   imp.va: il passo della fune (impianti.js)
//   imp.fermaDa, imp.riapreDa: i numeri della prima seggiola vuota e della prima di nuovo piena (chi-sale.js, `equipaggio`): linea, coda in basso e arrivi in cima vanno d'accordo da soli
import { CORRE, LUNGA } from './fronte.js'
const limita = (v, a, b) => Math.min(b, Math.max(a, v))
export const REGGE = { cabinovia: 2.62, seggiovia: 1.9 }, AVVISO = 13000, CHIUDE = 8000, RIAPRE = 1900, ULTIMI = 6 // vento retto · metri del fronte dalla cima · quante seggiole ci vogliono per chi è già in coda

export class ImpiantiVento {
  constructor(M) { this.M = M; this.T = {}; this.cambi = []; this.giri = this.led = 0 // quante volte qualcosa è cambiato, e a che punto è il tabellone
  }
  regge(imp) { return REGGE[imp.tipo === 'cabinovia' ? 'cabinovia' : 'seggiovia'] }
  /** Il vento che farà lassù nel mezzo della bufera. */
  atteso(F, imp) { const [x, z] = imp.monte, y = imp.quotaMonte ??= this.M.altezza(x, z), c = F.c, a = F.attivo; F.attivo = true; F.c = x * 0.8 - z * 0.6 + LUNGA / 2; const v = F.tempo({ vento: 1, foschia: 1e5, valle: 1e5 }, x, y, z, this.T).vento; F.c = c; F.attivo = a; return v }
  passo(dt, F) {
    for (const imp of this.M.impianti) {
      const w = imp.vento ??= { stato: 'aperto', fra: 0, soffia: 0 }, [x, z] = imp.monte, prima = w.stato, K = imp.corsa; w.atteso ??= this.atteso(F, imp)
      const D = F.dista(x, z), R = F.passata(x, z), troppo = F.attivo && w.atteso > this.regge(imp), corre = F.fretta * CORRE
      w.stato = troppo && D < CHIUDE && R < RIAPRE ? 'chiuso' : troppo && D < AVVISO && R < 0 ? 'avviso' : 'aperto'
      w.fra = w.stato === 'avviso' ? (D - CHIUDE) / corre : w.stato === 'chiuso' ? (F.tieni ? Infinity : (D + LUNGA + RIAPRE) / corre) : 0
      w.soffia += ((F.attivo ? F.dentro(x, z) * limita(w.atteso / 2.9, 0, 1) : 0) - w.soffia) * (1 - Math.exp(-dt * 0.7))
      if (w.stato !== prima) this.giri++, this.cambi.push({ imp, stato: w.stato, prima })
      if (!K || imp.tempo === undefined) continue
      const ora = Math.ceil((imp.tempo - K.quando(Math.max(0, -K.da))) / K.ogni), arrivo = (n) => imp.tempo - K.quando(imp.L - K.da) > n * K.ogni, salto = imp.tVento !== undefined && Math.abs(imp.tempo - imp.tVento) > 5; imp.tVento = imp.tempo // ora: la seggiola che sta per caricare
      if (w.stato !== 'aperto') { if (imp.fermaDa === undefined || imp.riapreDa !== undefined || salto) { imp.fermaDa = ora + (salto ? 4 : prima === 'aperto' && w.stato === 'chiuso' ? 0 : ULTIMI); imp.riapreDa = undefined } } // salto: ci sei salito tu e il convoglio si è rimesso in fase
      else if (imp.fermaDa !== undefined) { imp.riapreDa ??= ora + 1; if (salto || arrivo(imp.riapreDa)) imp.fermaDa = imp.riapreDa = undefined }
      // la fune: rallenta quando tira, e da chiusa porta su tutti prima di fermarsi
      const vuole = w.stato === 'chiuso' ? (arrivo(imp.fermaDa + 1) ? 0 : 1) : 1 - 0.3 * w.soffia
      if (vuole < 0.999 || imp.va !== undefined) { imp.va = (imp.va ?? 1) + limita(vuole - (imp.va ?? 1), -0.22 * dt, 0.22 * dt); if (vuole > 0.999 && imp.va > 0.999) imp.va = undefined }
    }
  }
  /** Si può salire adesso? Chi ci prova da chiuso lo viene a sapere (tempo-gioco.js). */
  apre(imp) { if (imp.vento?.stato !== 'chiuso') return true; this.nega = imp; return false }
}
