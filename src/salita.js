// La risalita vissuta da seduti: ci si siede, la barra scende, si prende velocità; la seggiola dondola come un pendolo e batte sulle
// rulliere dei piloni; la vista passa da fuori al tuo posto e torna fuori per l'arrivo; in cima si rallenta, ci si alza e si scivola via.
// `S` è giro.salita: { imp, s, velocita }. Qui dentro si aggiungono v, t, scende e quello che serve al dondolio.
import * as THREE from 'three'
import { siedi } from './tavola-scena.js'

const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
const V = (x, y, z) => new THREE.Vector3(x, y, z)
const DIST = 2.5, POSTO = 0.27, ALZARSI = 2.1 // secondi per alzarsi e scivolare via

/** Fa avanzare la salita. Restituisce 'cima' quando si riparte con gli sci. */
export function avanza(S, dt) {
  const L = S.imp.L, fine = L - 0.8
  S.t = (S.t ?? 0) + dt
  if (S.s >= fine) { S.scende = (S.scende ?? 0) + dt; S.v = 1.7; S.s = Math.min(L + 2.2, S.s + 1.7 * dt); return S.scende > ALZARSI ? 'cima' : null }
  // parte piano dal nastro, accelera, viaggia, e frena per arrivare a passo d'uomo
  const voluta = S.velocita ? Math.min(S.velocita, Math.sqrt(1.4 + 9 * Math.max(0, S.s - 1.5)), Math.sqrt(2.9 + 8.4 * Math.max(0, fine - S.s))) : 0
  const prima = S.s; S.v = voluta; S.s += voluta * dt
  // i piloni passati in questo passo: colpo in verticale e spinta al pendolo; `tocca` è il gancio per il suono delle rulliere
  for (const p of S.imp.piloni) {
    const d = Math.abs(S.s - p.s); if (prima < p.s - 2.2 && S.s >= p.s - 2.2) { S.tocca = Math.min(1, voluta / 16); S.wb = (S.wb ?? 0) + 0.07 + 0.14 * Math.min(0.5, Math.abs(S.imp.curve ? p.piega * 12 : 0.2)) }
    if (d < 2.6) S.rullo = Math.max(S.rullo ?? 0, 1 - d / 2.6)
  }
  dondola(S, dt); return null
}
/** Il pendolo: beccheggio b (avanti-indietro) e rollio r, spinti da accelerazione, piloni e refoli di vento. */
function dondola(S, dt) {
  const n = Math.max(1, Math.ceil(dt / 0.02)), h = dt / n, a = dt > 0 ? ((S.v - (S.vp ?? S.v)) / dt) : 0; S.vp = S.v
  S.b ??= 0; S.wb ??= 0; S.r ??= 0; S.wr ??= 0
  for (let i = 0; i < n; i++) {
    const vento = 0.011 * Math.sin(S.t * 0.7) + 0.008 * Math.sin(S.t * 1.9 + 1.3)
    S.wb += (-3.4 * (S.b - Math.max(-0.07, Math.min(0.07, a * 0.015))) - 0.55 * S.wb) * h; S.b += S.wb * h
    S.wr += (-3.9 * (S.r - vento * 1.6) - 0.5 * S.wr) * h; S.r += S.wr * h
  }
  S.b = Math.max(-0.16, Math.min(0.16, S.b)); S.rullo = Math.max(0, (S.rullo ?? 0) - dt * 3)
}

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), UNO = V(1, 1, 1)
/** Posa te e la camera. `scena` è Scena3D: si usano tu, inquadra, c, salta. */
export function guarda(scena, S, dt, posaIdeale) {
  const i = S.imp, K = i.tipo === 'cabinovia', fermo = S.velocita === 0, L = i.L, s = S.s, [px, pz] = scena.ap.puntoFune(i, Math.min(L + 2.2, s)), y = i.quota(Math.min(L - 3.4, Math.max(3.4, s))), yaw = Math.atan2(i.ux, i.uz), lx = i.uz, lz = -i.ux
  const alzato = S.scende ? smooth(0, 0.7, S.scende) : fermo ? 0 : 1 - smooth(0.3, 1.2, S.t ?? 9), batte = (S.rullo ?? 0) * 0.012 * Math.sin((S.t ?? 0) * 74)
  // la tua seggiola (o cabina) sta attaccata alla fune con questo assetto: la disegna impianti.js
  const mia = (i.mia ??= {}); mia.s = s; mia.dondola = -(S.b ?? 0); mia.rolla = S.r ?? 0; mia.su = batte
  mia.barra = fermo ? 0 : 1 - smooth(5, 13, s) * (1 - smooth(L - 26, L - 10, s)); const dentro = scatto(S, L, fermo)
  const chiusa = K ? 0 : dentro === 'seduto' ? 0 : smooth(0.62 * L, 0.62 * L + 30, s) * (1 - smooth(L - 60, L - 30, s)); mia.cupola = 1 - chiusa
  M.compose(V(px + lx * DIST, y + batte, pz + lz * DIST), Q.setFromEuler(E.set(mia.dondola, yaw, mia.rolla)), UNO)
  const nel = (x, y, z) => V(x, y, z).applyMatrix4(M), posto = nel(POSTO, -3.42, K ? -0.36 : 0)
  // in piedi sul nastro o sulla rampa → seduto
  const tu = scena.tu, giu = scena.ap.altezza(posto.x, posto.z), via = S.scende ? 0.6 * S.scende + 1.1 * S.scende ** 2 : 0
  siedi(scena, { ...posaIdeale(0), piega: 98 - 74 * alzato, bustoAvanti: 8 + 14 * alzato, rotta: 0, spigolo: 0 }, alzato, S.scende) // sci o tavola
  posto.x += i.ux * via; posto.z += i.uz * via; if (S.scende) posto.y += (scena.ap.altezza(posto.x, posto.z) + 0.03 - posto.y) * alzato; else posto.y += (Math.max(giu, posto.y - 0.35) - posto.y) * alzato * 0.8
  tu.gruppo.rotation.order = 'YXZ'; tu.gruppo.position.copy(posto); tu.gruppo.rotation.set(-mia.dondola * (1 - alzato), yaw + Math.PI, -mia.rolla * (1 - alzato)); tu.gruppo.updateMatrixWorld()
  // le inquadrature
  const F = (l, su, av) => V(px + lx * (DIST + l) + i.ux * av, y + su, pz + lz * (DIST + l) + i.uz * av)
  if (S.quadro !== dentro) { if (S.quadro) scena.salta = true; S.quadro = dentro; S.tq = 0 } S.tq = (S.tq ?? 0) + dt
  tu.gruppo.visible = !(K && dentro === 'seduto') // dentro la cabina non ci si guarda le proprie braccia da vicino
  let pos, mira, fov = scena.verticale ? 60 : 48, svelta = 60
  if (dentro === 'seduto') { // dagli occhi: la testa segue il pendolo a metà, lo sguardo gira piano sul panorama
    const giro = 0.34 * Math.sin(S.tq * 0.32) * smooth(0, 3, S.tq), su = -0.14 + 0.05 * Math.sin(S.tq * 0.21) - 0.5 * (1 - smooth(1.2, 3.6, S.tq))
    pos = nel(POSTO, K ? -2.62 : -2.45, K ? -0.3 : 0.26); mira = pos.clone().add(V(Math.sin(yaw + giro) * 8, su * 8 + 8 * Math.max(-0.2, Math.min(0.5, (i.quota(Math.min(L - 4, s + 24)) - y) / 24)) * 0.8, Math.cos(yaw + giro) * 8)); fov = scena.verticale ? 72 : 60; svelta = 90
  } else if (dentro === 'dietro') { // da dietro e di fianco: la linea che sale e la cima che arriva
    const g = Math.min(1, S.tq / 16); pos = F(4.6 - g * 1.2, 0.5 + g * 0.9, -6.4 - g * 1.4); mira = F(-0.4, -1.9, 5)
  } else if (dentro === 'arrivo') { // macchina ferma oltre la rampa, dentro il corridoio d'uscita: ti vede arrivare, alzarti e scivolarle accanto
    const [ax, az] = scena.ap.puntoFune(i, L), l = K ? 0.2 : 2.1, q = K ? 9 : 11; pos = V(ax + lx * l + i.ux * q, 0, az + lz * l + i.uz * q); pos.y = scena.ap.altezza(pos.x, pos.z) + 1.75; mira = F(0, -2.4, 0); if (S.scende) mira.lerp(posto.clone().add(V(0, 1.1, 0)), smooth(0, 0.6, S.scende)); fov = scena.verticale ? 58 : 42 } else { pos = F(4.6, -1.1, 6.2); mira = F(0, -2.6, -1.5) }
  if (Math.abs(fov - scena.c.fov) > 0.05) { scena.c.fov = scena.salta || dentro === 'seduto' ? fov : scena.c.fov + (fov - scena.c.fov) * (1 - Math.exp(-dt * 3)); scena.c.updateProjectionMatrix() }
  scena.inquadra(pos, mira, dt, svelta, dentro === 'seduto' ? mia.rolla * 0.5 : 0)
}
/** Quale inquadratura: fuori davanti, dal sedile, da dietro, l'arrivo. */
function scatto(S, L, fermo) {
  if (fermo && !S.vista) return 'fuori'
  if (S.vista) return S.vista // le prove possono sceglierla
  if (S.s > L - 34) return 'arrivo'
  return S.s < Math.max(60, 0.2 * L) ? 'fuori' : S.s < 0.62 * L ? 'seduto' : 'dietro'
}
/** Finita la salita: la tua seggiola torna nel convoglio. */
export function lascia(impianti, tu) { tu.gruppo.visible = true; for (const i of impianti) if (i.mia) i.mia = null }
