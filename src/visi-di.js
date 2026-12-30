// Chi decide il viso di chi: uomini, donne e anziani, bambini. Ogni gruppo ha il suo file, e il motore (visi-forme.js, visi-cuce.js, visi-vicini.js) non va toccato per aggiungere una forma o una pelle.
// Ogni file può esportare, tutto facoltativo:
//   ricetta(r, chi, R)      cambia R = { f: { forma: quanto }, s: { forma: di più a sinistra }, origine, ciglia: 1 }. r: il dado di quella persona (r(), r.fra, r.uno, r.si); chi: { donna, vecchio, bambino, robusto }. Tutto ciò che sta in R deve potersi copiare (numeri e parole): va all'operaio che cuce.
//                           R.zone = { occhi, naso, bocca, orecchie, mento, resto: 'nome di una testa vera' }: quella zona arriva da quella testa sola, coi bordi fusi; dove non dici niente vale R.f. `mischia` di visi-forme.js le sceglie: dalle solo teste di età vicina.
//   ritocca(p, R, lato)     sposta un punto a riposo, in metri: p[0] ≥ 0 dal mezzo in fuori, bocca y 1.617, naso 1.650, occhi 1.686, mento 1.580; lato 1 sinistra, -1 destra. Vale insieme per testa vicina, testa lontana, capelli, barbe e cappelli: deve essere morbido e spegnersi sul collo (y < 1.52) e in cima.
//   pelle(spec, a, seme)    cambia come si vede da vicino: i campi di `a` sono spiegati in visi-vicini.js (veste).
//   pacchetto = 'nome'      forme nuove misurate: public/gente/teste/gente-nome.* e campo-nome.* (strumenti/volti-nuovi/LEGGIMI.md). Poi si usano per nome nella ricetta.
//   foto = [{ nome, media }]  altre foto della pelle: public/gente/teste/nome_c.jpg e nome_n.jpg, e il colore lineare medio della guancia. 11 MB di scheda ciascuna: poche.
import * as uomini from './visi-uomini.js'
import * as donne from './visi-donne.js'
import * as bambini from './visi-bambini.js'
export const DI = { uomini, donne, bambini }
/** Di che gruppo è una persona. Gli anziani, uomini e donne, stanno con le donne: li cura la stessa mano. */
export const gruppoDi = ({ donna, vecchio, bambino }) => bambino ? 'bambini' : donna || vecchio ? 'donne' : 'uomini'
export const PACCHETTI = Object.values(DI).map((m) => m.pacchetto).filter(Boolean)
export const FOTO_IN_PIU = Object.values(DI).flatMap((m) => m.foto ?? [])
