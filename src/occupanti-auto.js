// Chi c'è a bordo di un'auto e che cosa fa quando gliela rubano. Solo decisioni, prese dal seme: la stessa auto ha sempre la stessa gente, con lo stesso carattere.
// Regola fissa: con un bambino a bordo l'auto non si ruba con le persone dentro. Il comando non compare e nessuno viene toccato.
//   aBordo({ seme, chi, cose, s, dietro })  → { bimbo, guida, altri: [{ posto, tipo, fa, … }] }
//   rubabile(B)                             → vero se il comando può comparire
//   passeggero(P, t, o)                     → che cosa fa adesso: { fase: 'siede' | 'scende' | 'fuori', u, dice }
const caso = (n, k) => { const x = Math.sin(n * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x) }
/** Il seggiolino nell'abitacolo (abitacolo.js, `cose`): se c'è, su quell'auto in marcia viaggia un bambino. */
export const SEGGIOLINO = 2 ** 12
const UOMO = ['piumino', 'montanaro', 'sciatore', 'nonno'], DONNA = ['sciatrice', 'piumino', 'anni80', 'nonna']
export const FANNO = ['scappa', 'protesta', 'aiuta', 'telefona', 'resta']
/** Quanto aspetta chi è al volante con una persona alla portiera, in secondi. */
export const PAZIENZA = { riparte: 1.2, altri: 7 }

export const FRASI = {
  strattone: ['Ehi! Ma che fai?', 'Lasciami! La macchina è mia!'], aggrappa: ['No! Non scendo!', 'Mollami! Aiuto!'], mani: ['Va bene, va bene! Prendila!', 'Calma! Scendo, scendo!'],
  scende: ['Desidera?… Oh no, la mia auto!', 'Serve aiuto? Ehi, fermo!'], reagisce: ['Giù le mani!', 'Adesso ti faccio vedere io!'],
  scappa: ['Via, via!', 'Aiuto!'], protesta: ['Ma si vergogni!', 'Torni subito qui!', 'Ho visto la sua faccia!'], aiuta: ['Ti sei fatto male?', 'Vieni, ti tiro su!'], telefona: ['Pronto, carabinieri? Ci rubano l’auto!'],
  riprende: ['Ridammi la macchina!', 'Scendi subito!', 'Apri! Apri questa portiera!', 'Fermo! È mia!'],
  ripresa: ['Giù le mani dalla mia auto! Me la riprendo e me ne vado.', 'Ecco, adesso torno a casa. E ti denuncio!', 'Questa è mia! Non ci provare più.'], sali: ['Salite, svelti! Andiamo via!', 'Forza, tutti dentro!'], torna: ['Arrivo, aspettami!', 'Non partire senza di me!'], via: ['Si tolga di lì!', 'Mi fa passare?'],
  resta: ['Mi faccia scendere!', 'Si fermi! Si fermi subito!', 'Ma dove mi porta?'], saluto: ['Sì? Dica.', 'Ha bisogno?', 'Attento alla portiera!'], riparte: ['Non ho tempo, scusi!'], ancora: ['Ancora lei! Questa volta no!', 'Quello è il ladro! Via!'],
}
export const frase = (che, n) => { const L = FRASI[che]; return L ? L[Math.floor(caso(n, 41) * L.length)] : '' }

/** `chi`: posa.chi del traffico ([chi guida, chi siede accanto o −1]); manca per un'auto parcheggiata, che è vuota. `ladro`: il proprietario ti ha già visto rubare. */
export function aBordo({ seme, chi, cose = 0, s = 0, dietro = false, ladro = false }) {
  if (!chi) return { vuota: true, bimbo: false, guida: null, altri: [] }
  const bimbo = !!(cose & SEGGIOLINO), r = caso(seme, 3), eta = caso(seme, 5) < 0.14, g = (uomo, k, vecchio) => (uomo ? UOMO : DONNA)[vecchio ? 3 : Math.floor(caso(seme, k) * 3)]
  const uomo = chi[0] % 2 === 1, come = ladro ? 'riparte' : eta ? (r < 0.5 ? 'mani' : 'scende') : r < 0.30 ? 'strattone' : r < 0.48 ? 'aggrappa' : r < 0.62 ? 'mani' : r < 0.74 ? 'scende' : r < 0.90 ? 'reagisce' : 'riparte'
  const altri = [], uno = (posto, k) => { const q = caso(seme, k), P = { posto, tipo: g(caso(seme, k + 1) < 0.5, k + 2, false), fa: FANNO[Math.floor(caso(seme, k + 3) * FANNO.length)], ritardo: 0.25 + 0.9 * caso(seme, k + 4), seme: seme * 31 + k }; void q; altri.push(P) }
  if (chi[1] > 0) uno('d', 20)
  if (dietro && !bimbo && (s * 5.31) % 1 > 0.62) { if (caso(seme, 30) < 0.30) uno('ds', 50); if (caso(seme, 31) < 0.30) uno('dd', 60) } // solo dietro ai vetri scuri: da fuori non si sapeva
  if (altri.filter((p) => p.fa === 'aiuta').length > 1) altri.at(-1).fa = 'telefona'
  return { vuota: false, bimbo, guida: { tipo: g(uomo, 7, eta), come, cade: !eta && caso(seme, 9) < (come === 'mani' || come === 'scende' ? 0 : 0.85), dopo: dopo(seme, come, eta), seme: seme * 31 + 1 }, altri }
}
/** Buttato fuori, che cosa fa: quasi sempre prova a riprendersela, se no urla, telefona o scappa. */
const dopo = (seme, come, eta) => { const r = caso(seme, 11); return eta ? 'telefona' : come === 'mani' ? 'scappa' : come === 'reagisce' ? 'riprende' : come === 'scende' ? (r < 0.4 ? 'riprende' : 'telefona') : r < 0.85 ? 'riprende' : r < 0.93 ? 'protesta' : 'scappa' }
/** Il comando compare solo qui. Un'auto vuota è solo un'auto: il seggiolino vuoto non cambia niente. */
export const rubabile = (B) => !!B && (B.vuota || !B.bimbo)
/** Porte delle auto parcheggiate: qualcuna è rimasta accostata, qualcuna aperta, molte sono chiuse a chiave. */
export function serratura(seme) { const r = caso(seme, 71); return r < 0.45 ? 'chiusa' : r < 0.86 ? 'aperta' : 'accostata' }

/** Che cosa decide un passeggero. o: { afferra, siede, parte: istanti della scena (parte = quando l'auto si muove, o null), ferma: secondi da cui l'auto rubata è di nuovo ferma } */
export function passeggero(P, t, o, dura = 3.1) {
  const da = P.fa === 'resta' ? null : o.afferra + P.ritardo + (P.fa === 'telefona' ? 0.5 : 0), tardi = o.siede - 0.6
  if (P.uscito !== undefined) { const u = t - P.uscito; return u < dura ? { fase: 'scende', u } : { fase: 'fuori', u: u - dura } }
  if (o.occupata) return { fase: 'siede', u: 0 } // da quella parte c'è già qualcuno: si aspetta il proprio turno
  if (da !== null && da < tardi && t >= da && o.parte == null) { P.uscito = t; return { fase: 'scende', u: 0 } }
  if (o.parte != null && o.ferma > 0.7 + P.ritardo * 0.5) { P.uscito = t; P.fa = P.fa === 'aiuta' || P.fa === 'resta' ? 'scappa' : P.fa; return { fase: 'scende', u: 0 } } // appena ti fermi, scende
  return { fase: 'siede', u: 0 }
}
/** Chi si ricorda: il proprietario riconosce il ladro per un po' (ore di gioco vero, in secondi). */
export class Ricordi {
  constructor(dura = 1800) { this.dura = dura; this.visti = new Map() }
  segna(seme, ora) { this.visti.set(seme, ora) }
  ladro(seme, ora) { const t = this.visti.get(seme); return t !== undefined && ora - t < this.dura }
  /** I vicini che hanno visto: chi arriva poco dopo in quella strada è più sospettoso. */
  recenti(ora, entro = 90) { let n = 0; for (const t of this.visti.values()) if (ora - t < entro) n++; return n }
}
