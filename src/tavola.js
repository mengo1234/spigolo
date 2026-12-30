// Lo snowboard: una tavola sola, di fianco, con due lamine (punte e talloni) e due capi uguali.
// Qui la velocità è un vettore vero: lungo la tavola si scivola, di traverso la neve frena quanto regge la lamina.
// Da questa sola regola escono la conduzione, la derapata, la foglia morta, la frenata di traverso e la contro-lamina.
import { leggiTuffo, spostaTuffo } from './tuffo.js'
import { frenoSu, sullaLastra } from './lastra.js'
import { controllo, presaRimasta } from './controllo.js'
import { sulleGobbe } from './gobbe-fisica.js'
import { limita } from './corpo.js'
import { PERCHE, cadi, equilibrio } from './caduta.js'
import { chinato, spigoloDa } from './fisica.js'
import { sogliaUrto } from './aiuto.js'
import { NEUTRO, vibra } from './carattere.js'
import { GALLA, frenoNeve, neveSotto, tenutaNeve } from './neve.js'

const g = 9.81, RAD = Math.PI / 180, DI_LATO = Math.PI / 2
const giro = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
PERCHE.controlamina = 'Contro-lamina!'

/** Da che parte guarda il petto rispetto a dove si va: +1 a destra, −1 a sinistra. Regular ha il sinistro avanti e guarda a destra; in switch si rovescia. */
export const faccia = (d) => (d.guardia === 'goofy' ? -1 : 1) * (d.fakie ? -1 : 1)
/** Su che lamina stai: 'punte', 'talloni' o null se la tavola è piatta. */
export const lamina = (d, soglia = 6) => Math.abs(d.spigolo) < soglia ? null : d.spigolo * faccia(d) > 0 ? 'punte' : 'talloni'
/** Di traverso la lamina gratta: quanto frena, in m/s². Sul ghiaccio scivola via. */
const gratta = (d, e, piano) => g * piano * (0.1 + 1.15 * Math.sin(e)) * Math.max(0.4, frenoSu(d)) + d.fresca * 4.5

/**
 * Un passo. Oltre alle misure degli sci legge, se ci sono:
 *   traverso 0..1  quanto metti la tavola di traverso · verso −1/+1 da che parte va la punta
 *   foglia −1..1   di traverso, verso che lato lasciarsi andare (+ = destra di chi guarda a valle)
 *   lamina         gradi di lamina mentre sei di traverso · spinta 0..1 il piede dietro che spinge sul piano · avvita −1..1 il giro in volo
 */
export function passoTavola(d, m, dt) {
  dt = Math.min(dt, 0.05)
  if (d.trattieni) { d.trattieni = false; d.v = 0; d.spigolo *= 0.9; d.corsa = undefined; return }
  if (d.caduta && d.corsa !== undefined) { d.caduta.direzione ??= d.corsa; d.corsa = undefined }
  if (equilibrio(d, null, dt)) { d.trav = 0; d.derapata = 0; d.spinge = d.piedeFuori = 0; return d.scivola(dt) }
  const tuffo = leggiTuffo(d, m, dt); if (tuffo) d.corsa = d.moto = undefined // giù da un precipizio: src/tuffo.js
  const C = d.carattere ?? NEUTRO, M = d.mondo, piega = m ? (m.piegaS != null ? (m.piegaS + m.piegaD) / 2 : 45) : 45, detta = d.corsa ?? d.rotta, prima = d.moto !== undefined && Math.abs(giro(d.moto - detta)) < 0.03 ? d.moto : detta, aria0 = d.aria
  d.pieg = piega
  let corsa = prima, th = d.rotta, vx = Math.sin(corsa) * d.v, vz = -Math.cos(corsa) * d.v
  // il pendio e la neve
  const gx = (M.altezza(d.x + 1.2, d.z) - M.altezza(d.x - 1.2, d.z)) / 2.4, gz = (M.altezza(d.x, d.z + 1.2) - M.altezza(d.x, d.z - 1.2)) / 2.4
  const G = Math.hypot(gx, gz), piano = 1 / Math.hypot(1, G), massima = G > 0.004 ? Math.atan2(-gx, gz) : corsa
  const p = M.piste.vicina(d.x, d.z, d.dove); neveSotto(d, M, p, dt, C.galla ?? GALLA.tavola); const neve = d.fresca // src/neve.js: una tavola larga galleggia prima

  // ── di traverso: quanto e da che parte
  const chiesto = m && !(d.trick && !d.trick.libera) && !d.aria ? limita(m.traverso ?? 0, 0, 1) : 0
  d.trav = (d.trav ?? 0) + limita(chiesto - (d.trav ?? 0), -dt * 6, dt * 8); const tr = d.trav
  // chi taglia già il pendio e vuole fermarsi gira la punta a monte: di traverso al suo moto, non solo alla montagna
  const w = liscio(0.5, 0.95, tr) * Math.min(1, G * 9) * (1 - 0.58 * liscio(1, 4, d.v)), taglia = giro(massima - corsa), rif = d.v < 0.6 ? massima : corsa + giro(massima - corsa) * w, storta = giro(th - rif)
  let s = Math.sign(m?.verso ?? 0) || Math.sign(d.spigolo) || -faccia(d)
  if (Math.abs(taglia) > 0.7 && G > 0.06) s = -Math.sign(taglia)
  else if (tr > 0.45 && Math.abs(storta) > 0.6) s = Math.sign(storta) // già di traverso: si resta su quel lato, si passa dall'altro solo tornando dritti
  // ── la lamina
  const taglio = m ? spigoloDa(m) : 0, piena = s * Math.max(12, m?.lamina ?? 34)
  const voluto = d.aria ? 0 : taglio + (piena - taglio) * liscio(0.06, 0.4, tr)
  d.spigolo += (voluto - d.spigolo) * (1 - Math.exp(-dt * (d.aria ? 9 : 17)))
  const lato = Math.sign(d.spigolo) || 1, e = Math.min(1.1, Math.abs(d.spigolo) * RAD), presa = Math.min(1, e / (0.5 * C.entra)), piatta = 1 - presa
  const tenuta = (0.86 + 0.14 * Math.min(1, piega / 45)) * (d.fakie ? 0.92 : 1), massimo = tenutaNeve(d, e, piano) * tenuta * (1 - vibra(C, d.v)) * presaRimasta(d)

  // ── la tavola gira: la sciancratura in conduzione, le spalle quando la butti di traverso
  if (d.aria) { // in volo gira chi si avvita; negli ultimi istanti la tavola cerca da sola il verso di marcia
    const x = tuffo || d.trick && !d.trick.libera ? 0 : limita(m?.avvita ?? 0, -1, 1), alto = d.y - d.terreno(d.x, d.s), tocca = (d.vy + Math.sqrt(Math.max(0, d.vy * d.vy + 19.6 * Math.max(0, alto)))) / g
    d.gira = (d.gira ?? 0) + (x * 4.6 * C.gira * liscio(0.12, 0.35, d.aria) - (d.gira ?? 0)) * (1 - Math.exp(-dt * 9)); th += d.gira * dt
    if (tocca < 0.3 && Math.abs(x) < 0.3) { let q = giro(corsa - th); if (Math.abs(q) > DI_LATO) q = giro(q + Math.PI); if (Math.abs(q) < 1.05) th += q * (1 - Math.exp(-dt * 11)) }
  } else {
    d.gira = 0; const va = vx * Math.sin(th) - vz * Math.cos(th), raggio = Math.max(6, 10.5 * Math.cos(e)) * C.raggio * (1 + 0.25 * neve)
    const conduce = lato * presa * Math.min(Math.abs(va) / raggio, (1.04 + (0.5 - 2.5 * C.ghiaccio) * d.gelo) * massimo / Math.max(2, d.v))
    const ferma = 1 - liscio(0.6, 2.2, d.v), segue = giro(corsa - th) * (1 - ferma) * 4.2 * (1 - 0.45 * presa) + Math.sin(massima - th) * (Math.min(1, G * 4) * piatta * (0.45 + 1.6 * ferma)) // piatta: torna in linea e cerca la massima pendenza
    let gira = conduce + segue
    if (tr > 0.02) { // si va all'angolo chiesto; i due capi si equivalgono
      let q = giro(rif + s * tr * DI_LATO - (m?.foglia ?? 0) * 0.44 * w - th); if (Math.abs(q) > DI_LATO + 0.25) q = giro(q + Math.PI)
      const k = liscio(0, 0.25, tr); gira = gira * (1 - k) + limita(q * 10, -6.5, 6.5) * k
    }
    th += gira * dt
  }
  // ── la guida: con la tavola piatta si segue la pista, o la mira di gare e percorsi (gira tutto: tavola e moto)
  let porta = 0
  if (piatta > 0.1 && tr < 0.05 && !d.aria) {
    const via = d.via?.mira(d.x, d.z) ?? (d.via = null), mira = via ?? M.mira?.(d.x, d.z, th) // scesi dalla seggiovia si segue l'uscita della stazione
    if (mira != null) porta = giro(mira - th) * Math.min(1, 3 * piatta * dt)
    else if (p.margine > -7) {
      let a = Math.atan2(p.tx, -p.tz), verso = 1; if (Math.cos(a - th) < -0.25) { a += Math.PI; verso = -1 }
      const scarto = giro(a + limita(p.lat * verso / p.w * 1.4, -0.5, 0.5) - th); if (Math.abs(scarto) < 2) porta = scarto * (p.margine > 0 ? 1.15 : 0.65) * piatta * dt
    }
  }
  const fx = Math.max(M.min[0] + 80 - d.x, d.x - M.max[0] + 80), fz = Math.max(M.min[1] + 80 - d.z, d.z - M.max[1] + 80), fuori = Math.max(fx, fz)
  if (fuori > 0) porta += giro(Math.atan2((M.min[0] + M.max[0]) / 2 - d.x, d.z - (M.min[1] + M.max[1]) / 2) - th) * Math.min(3, fuori / 12) * dt
  const giu = -(gx * Math.sin(th) - gz * Math.cos(th)) // quanto scende la neve dove punta la tavola
  if (giu < -0.05 && d.v < 2.6 && tr < 0.05 && !d.aria) porta += (Math.sign(giro(massima - th)) || 1) * 1.8 * dt // in salita ci si ferma e ci si gira
  if (porta) { th += porta; const c = Math.cos(porta), q = Math.sin(porta); [vx, vz] = [vx * c - vz * q, vx * q + vz * c] }

  // ── le forze: gravità, attrito lungo la tavola, tenuta di traverso
  d.raccolto = limita((piega - 55) / 25, 0, 1)
  const forma = (piega > 55 ? 1 - 0.32 * d.raccolto : 1 + 0.3 * limita((30 - piega) / 25, 0, 1)) * chinato(m), ax = Math.sin(th), az = -Math.cos(th)
  let va, vn
  if (d.aria) { const k = 1 - 0.0048 * d.v * forma * dt; vx *= k; vz *= k; va = vx * ax + vz * az; vn = -vx * az + vz * ax } else {
    vx -= g * gx * piano * dt; vz -= g * gz * piano * dt
    va = vx * ax + vz * az; vn = -vx * az + vz * ax // vn: verso il fianco destro della tavola
    const ferma = massimo + (gratta(d, e, piano) - massimo) * liscio(0.5, 2.4, Math.abs(vn))
    vn -= limita(vn, -ferma * dt, ferma * dt)
    const freno = frenoNeve(d, piano, va) + 0.0076 * va * va * forma + 0.045 * Math.abs(vn) + Math.min(2, Math.abs(d.giro)) * Math.min(1, d.v / 4) * (0.4 + 0.35 * neve) + tr * tr * (1 - Math.min(1, Math.abs(m?.foglia ?? 0) * 3)) * 2.6 * (1 - liscio(1.2, 3, d.v)) // ormai lento, chi frena punta la lamina e si ferma
    va -= limita(va, -freno * dt, freno * dt)
    // ── sul piano non ci sono bastoni: si sgancia il piede dietro e si spinge
    const lento = (d.via ? 4.2 : p.margine > 0 ? 2.7 : 2) + (1.3 + 2.6 * (m?.ritmo ?? 0)) * (m?.spinta ?? 0), serve = tr < 0.05 && giu < 0.07 && d.v < lento + 0.6
    d.spinge = limita((d.spinge ?? 0) + (serve ? dt * 2.4 : -dt * 3), 0, 1)
    if (d.spinge > 0.3 && va < lento) { d.passata = ((d.passata ?? 0) + dt * (1.25 + 0.95 * (m?.ritmo ?? 0))) % 1; va += Math.min(lento - va, dt * (2 + (1.6 + 2 * (m?.ritmo ?? 0)) * (m?.spinta ?? 0)) * (0.35 + 1.3 * Math.max(0, Math.sin(d.passata * 6.283)))) } else if (d.spinge <= 0) d.passata = 0
    else if (tr < 0.05 && va < 1.6) va = Math.min(1.6, va + 2 * dt)
    vx = va * ax - vn * az; vz = va * az + vn * ax
  }
  if (d.aria) d.spinge = Math.max(0, (d.spinge ?? 0) - dt * 5)
  d.piedeFuori = d.spinge
  let v = Math.min(27, Math.hypot(vx, vz))
  if (v > 1e-4) corsa = Math.atan2(vx, -vz)
  // ── contro-lamina: la neve ti viene incontro di fianco e tu hai giù la lamina sbagliata
  const contro = vn * Math.sign(d.spigolo), aiuto = d.aiuto ?? 0
  if (d.cade && !d.aria && !(d.immune > 0) && v > 5 && contro > 2.8 + aiuto && Math.abs(d.spigolo) > 8 + 4 * aiuto && (m?.visto ?? 1) > 0.5) {
    d.rischio = limita((d.rischio ?? 0) + dt * (1.4 + (6 + 1.2 * (contro - 2.8)) * (1 - 0.55 * aiuto)), 0, 1); d.colpa = 'controlamina'
    if (d.rischio >= 1) { cadi(d, 'controlamina', lato); d.caduta.v0 = v }
  }
  // chi guida la tavola adesso è la coda: da qui sei in switch
  if (v > 0.35 && !d.aria && Math.cos(corsa - th) < -0.12) { th += Math.PI; d.fakie = !d.fakie; d.spigolo = -d.spigolo; vn = -vn; d.eventi.push({ tipo: 'switch', fakie: d.fakie }) }
  th = giro(th); const beta = giro(th - corsa), larga = Math.abs(beta)

  const x0 = d.x, z0 = d.z; d.x += Math.sin(corsa) * v * dt; d.z -= Math.cos(corsa) * v * dt; if (tuffo) { const q = spostaTuffo(d, dt); d.x += q[0]; d.z += q[1] } d.v = v; d.rotta = th; d.moto = corsa // la direzione vera, anche quando la differenza è troppo piccola per mostrarla
  if (v < 0.6 && tr > 0.5 && G > 0.04) corsa += limita(giro(massima - corsa), -dt * 2.6, dt * 2.6) // fermo di traverso si guarda a valle, e la camera con te
  d.corsa = Math.abs(giro(th - corsa)) > 0.02 && !(v < 0.2 && tr < 0.05) ? corsa : undefined
  d.sbando = d.aria ? 0 : limita(Math.abs(vn) / 4, 0, 1); d.spazza = 0
  d.derapata = d.aria ? 0 : Math.sign(beta) * liscio(0.3, 1.25, Math.min(larga, Math.PI - larga)) // per spruzzi, suono e camera
  d.giro += (giro(corsa - prima) / dt - d.giro) * Math.min(1, dt * 14)
  if (sullaLastra(d, piega, dt, { gx, gz, giu, piano })) return // src/lastra.js: il ghiaccio
  const u = M.urti ? M.urti.sciatore(d, x0, z0, dt) : !d.aria && M.urto(d.x, d.z)
  if (u) {
    const dx = d.x - u[0], dz = d.z - u[1], L = Math.hypot(dx, dz) || 1, R = L < 3 ? 1.9 : 7.7
    d.x = u[0] + dx / L * R; d.z = u[1] + dz / L * R; d.rotta += (Math.sign(giro(massima - th)) || 1) * 0.5; d.corsa = undefined
    if (v > sogliaUrto(d) && !cadi(d, 'urto')) d.eventi.push({ tipo: 'urto' })
    if (!d.caduta) d.v = 2.4
  }
  M.barriere?.ferma(d, x0, z0, dt, massima)
  d.s = -d.z; d.max = Math.max(d.max, d.v); d.ripido = Math.max(0, Math.atan(G) / RAD)
  M.gobbe?.sotto(d, dt); sulleGobbe(d, piega, dt); controllo(d, piega, dt, cadi); d.verticale(dt, piega)
  if (aria0 > 0.5 && !d.aria && !d.caduta && d.v > 5) { const q = Math.abs(Math.sin(giro(d.rotta - corsa))); if (q > 0.8) cadi(d, 'controlamina', Math.sign(giro(d.rotta - corsa)) || 1) } // atterrare di traverso
  d.piega = Math.atan(d.v * Math.abs(d.giro) / g) / RAD * (Math.sign(d.giro) || lato)
}
