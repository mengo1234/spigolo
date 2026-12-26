import { mettiSci, afferraSci, chinoSci } from './sci-spalla.js'
// Le follie della festa: chi salta dal tetto con gli sci, il tavolo che crolla sotto chi balla, la corsa coi vassoi, la birra spruzzata,
// chi trema e corre a prendersi la coperta, la gara di ballo per chi arriva. Ognuna è un copione: recita(p, dt, motore) muove una persona sola.
import * as THREE from 'three'
import { AZIONI, B, balla, liscio, ridi, tieni } from './movimenti.js'
import { stringiCoperta } from './gesto-coperta.js'
import { Cantiere } from './edile.js'
import { posa as montaSubito } from './fabbrica.js'
const PI = Math.PI, H = { x: 0, y: 0, z: 0, g: 0 }, Q3 = { x: 0, y: 0, z: 0 }, M4 = new THREE.Matrix4(), M5 = new THREE.Matrix4(), P3 = new THREE.Vector3(), E3 = new THREE.Euler(0, 0, 0, 'YXZ'), Q4 = new THREE.Quaternion(), S1 = new THREE.Vector3(1, 1, 1)
const lerp = (a, b, t) => a + (b - a) * t, gira = (a) => Math.atan2(Math.sin(a), Math.cos(a)), VUOTO = {}
/** I piedi incollati sotto il corpo (sugli sci, in volo): niente passi. */
function incolla(c, y = c.y, avanti = 0) { for (let i = 0; i < 2; i++) { const f = c.piedi[i]; c.casa(i, H, avanti); f.x = f.x1 = H.x; f.z = f.z1 = H.z; f.g = f.g1 = c.giro; f.y = f.y1 = y; f.t = 1; f.punta = 0 } c.fermi = true }
/** Cammina verso un punto; torna quanto manca. */
function verso(p, x, z, v, dt) { const c = p.corpo, dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz) || 1e-6, k = Math.min(1, v * dt / d); c.vx = dx * k / dt; c.vz = dz * k / dt; c.x += dx * k; c.z += dz * k; const y = c.suolo(c.x, c.z); c.y += Math.max(-3 * dt, Math.min(3 * dt, y - c.y)); if (d > .05) c.giro += gira(Math.atan2(dx, dz) - c.giro) * Math.min(1, dt * 7); return d }
const volta = (c, g, dt, k = 5) => (c.giro += gira(g - c.giro) * Math.min(1, dt * k)), fermo = (c) => (c.vx = c.vz = 0)
/** Mette un oggetto in un punto del gruppo, girato di giro e inclinato di su (radianti). */
function posa(eng, g, h, x, y, z, giro, su = 0, rollio = 0, scala = S1, lontano = false) { if (!h) return; E3.set(su, giro, rollio); eng.cose.metti(h, M5.multiplyMatrices(g.G.matrixWorld, M4.compose(P3.set(x, y, z), Q4.setFromEuler(E3), scala)), 1, lontano) }
const cosa = (p, tipo, n = 0) => { for (const q of p.cose) if (q.tipo === tipo && n-- === 0) return q.h; return null }
const schizza = (eng, g, x, y, z, n, vel, alto, colori, r, terra = -.02) => { for (let i = 0; i < n; i++) { Q3.x = x; Q3.y = y; Q3.z = z; const V = eng.nelMondo(g, Q3); eng.schizzi.butta(V.x + (Math.random() - .5) * .3, V.y, V.z + (Math.random() - .5) * .3, (Math.random() - .5) * vel, alto * (.4 + Math.random() * .6), (Math.random() - .5) * vel, colori[i % colori.length], r * (.6 + Math.random() * .8), V.y + terra, 1.1) } }

// ───────── Giù dal tetto con gli sci
/** Una passerella porta dalla pedana alla gronda; da lì si sale al colmo e si scende con gli sci fino in mezzo alla festa. */
export function dalTetto(C, M, S, suolo, W, z = -2.85, zp = -2.15) {
  const cima = suolo.cima; if (!cima) return; let ue = 0, ur = 0, alto = -9
  for (let u = W / 2 + 1; u < W / 2 + 11.5; u += .25) { const y = cima(u, z); if (!ue && y > .7) ue = u + .15; if (ue && y > alto + .02) { alto = y; ur = u } }
  if (!ue || ur - ue < 4 || alto < 2 || cima(ue + .3, zp) < .6) return
  const x0 = W / 2 - .06, y1 = cima(ue + .35, zp) + .05, L = ue + .35 - x0, tavole = 4, assi = [M.vecchio, M.larice, M.scuro]
  for (let k = 0; k < tavole; k++) C.asta([x0, .02, zp - .27 + k * .18], [ue + .35, y1, zp - .27 + k * .18], .17, .045, assi[k % 3]); const n = Math.floor(L / .34); for (let k = 1; k < n; k++) C.scatola(.045, .03, .70, M.scuro, x0 + k / n * L, .055 + (y1 - .02) * k / n, zp)
  for (const s of [-1, 1]) { C.asta([x0 + L * .55, -2.2, zp + s * .3], [x0 + L * .55, (y1) * .55, zp + s * .3], .09, .09, M.scuro); C.tondo([x0 + .05, 0, zp + s * .40], [x0 + .05, 1.0, zp + s * .40], .035, M.vecchio, 7) } C.tondo([x0 + .05, .95, zp + .40], [ue + .3, y1 + .9, zp + .40], .022, M.vecchio, 6); C.tondo([ue + .3, y1 - .1, zp + .40], [ue + .3, y1 + .95, zp + .40], .035, M.vecchio, 7)
  const pia = (x, zz) => (x < x0 ? 0 : x < ue + .3 ? .04 + (y1 - .02) * (x - x0) / L : cima(x, zz) + .02), H0 = [W / 2 - .75, zp + .05], colmo = [ur - .35, z], yg = pia(ue + .3, z)
  S.uno('sciatore', 'sta', H0[0], H0[1], -PI / 2, { sul: true, y: 0, casco: true, cappello: 1, suolo: pia, cose: [['T', 'casco0', .115], ['X', 'scio'], ['X', 'scio']], recita(p, dt, eng) {
    const c = p.corpo, m = p.m, g = p.gruppo, a = cosa(p, 'scio', 0), b = cosa(p, 'scio', 1), T = c.T; m.f = (m.f ?? 0) + dt; if (m.f <= dt * 1.01) m.st = 0; m.st ??= 0; const via = (n) => { m.st = n; m.f = dt * 1.5 }; let sci = 'spalla'; c.posa.piega = 0
    if (m.st === 0) { fermo(c); volta(c, -PI / 2, dt); AZIONI.sta(c, p.t, VUOTO); T[B.sorriso] = .9; if (m.f > 6 + p.seme % 5) via(1) }
    else if (m.st === 1) { const d = verso(p, c.x < ue ? ue + .5 : ur - .35, zp, c.x < x0 || c.x > ue ? .85 : .62, dt); AZIONI.cammina(c, p.t, m); T[B.sx] += c.x > x0 ? 11 : 0; if (c.x > ue + .4 && d < .12 && c.x > ur - .6) via(2) }
    else if (m.st === 2) { const d = verso(p, colmo[0], colmo[1], .5, dt); AZIONI.cammina(c, p.t, m); if (d < .06) via(3) }
    else if (m.st === 3) { fermo(c); volta(c, -PI / 2, dt); const k = liscio(.72, 1.47, m.f) * (1 - liscio(2.6, 3.2, m.f)); AZIONI.sta(c, p.t, VUOTO); chinoSci(c,k,B); sci = m.f > 1.4 ? 'piedi' : 'spalla'; if (m.f > 3.2) { AZIONI.accoglie(c, p.t, { fa: 'acclama' }) } if (m.f > 1.4) incolla(c, c.suolo(c.x, c.z)); if (m.f > 5.6) { m.v = .4; via(4) } }
    else if (m.st === 4) { m.v += 2.9 * dt; c.x -= m.v * dt; c.y = pia(c.x, z); fermo(c); c.giro = -PI / 2; scia(c, p.t, .8); incolla(c); sci = 'piedi'; if (p.dist < 60) schizza(eng, g, c.x + .5, c.y + .03, z, 2, 1.4, .9, ['#f4f8fd', '#e6eef8'], .016); if (c.x < ue - .1) { m.vy = .35; c.y = yg; via(5) } }
    else if (m.st === 5) { m.vy -= 9.8 * dt; c.y += m.vy * dt; c.x -= m.v * dt; scia(c, p.t, .1); T[B.stupore] = 1; T[B.bocca] = .9; for (const i of [0, 1]) { const s = i ? -1 : 1; c.mano(i, s * .62, 1.62 + .10 * Math.sin(m.f * 17 + i), .05); c.palmo(i, s * .7, .5, .2, 0, -1, .2); c.dita(i, .1, .1) } incolla(c); sci = 'piedi'; if (c.y <= 0 && c.x < x0) { c.y = 0; schizza(eng, g, c.x, .04, z, 26, 3.6, 2.6, ['#f4f8fd', '#ffffff', '#d9e4f0'], .022); via(6) } }
    else if (m.st === 6) { m.v = Math.max(0, m.v - 11 * dt); c.x -= m.v * dt; const giu = liscio(.12, .5, m.f) * (1 - liscio(4.2, 5.3, m.f)); scia(c, p.t, 1 - liscio(.3, .8, m.f)); T[B.ginocchia] += .30 * (1 - liscio(0, .5, m.f)); if (giu > 0) { T[B.by] = -.62 * giu; T[B.bz] = -.34 * giu; T[B.sx] = 14 * giu; for (const i of [0, 1]) { const s = i ? -1 : 1; c.mano(i, s * lerp(.4, .34, giu), lerp(1.2, m.f > 1.3 ? 1.5 + .1 * Math.sin(p.t * 9 + i) : .12, giu), m.f > 1.3 ? .1 : -.42, 0); c.dita(i, .1, .1) } c.siede = 0 } ridi(c, p.t, liscio(.6, 1.2, m.f)); T[B.sx] = 12 * giu; incolla(c, 0); sci = 'piedi'; if (m.v > 1) schizza(eng, g, c.x - .6, .03, z, 3, 2, 1.2, ['#f4f8fd', '#d9e4f0'], .018); if (m.f > 6.2) via(7) }
    else if (m.f < 2.18) {
      fermo(c); AZIONI.sta(c, p.t, VUOTO)
      c.fermi=true // il piede resta piantato finché entrambe le code hanno lasciato il pavimento
      chinoSci(c, liscio(.02,.45,m.f) * (1-liscio(.86,1.51,m.f)), B)
      sci = m.f < 1.25 ? 'piedi' : 'spalla'
    } else if (Math.abs(gira(Math.atan2(H0[0]-c.x,H0[1]-c.z)-c.giro)) > .24) {
      // Fa perno sugli scarponi prima di partire. Una svolta istantanea
      // spazzerebbe la terrazza con la coda dello sci.
      fermo(c); AZIONI.sta(c,p.t,VUOTO)
      const delta = gira(Math.atan2(H0[0]-c.x,H0[1]-c.z)-c.giro)
      c.giro += Math.sign(delta)*Math.min(Math.abs(delta),dt*2.35)
    } else {
      const d = verso(p, H0[0], H0[1], .8, dt)
      AZIONI.cammina(c, p.t, m)
      if (d < .1) { m.f = 0; m.st = 0 }
    }
    if (sci === 'spalla') { c.mano(1, -.25, 1.32, .34); c.palmo(1, .3, .4, .7, .6, -.7, 0); c.dita(1, .8, .5); c.gomito(1, -.7, -1, -.1) }
    m.sci = sci; if (p.dist > eng.Q.cose * 2.4) { for (const h of [a, b]) if (h) eng.cose.nascondi(h); return }
    const u = m.st === 3 ? THREE.MathUtils.clamp((m.f-.1)/1.9,0,1) : m.st === 7 ? 1-THREE.MathUtils.clamp((m.f-.4)/1.69,0,1) : +(sci === 'piedi')
    const coppia = m.sciTetto ??= [{dx:0,dy:0,dz:0},{dx:0,dy:0,dz:0}]
    const guanti = m.guantiSci ??= p.spec?.capi.some(capo => capo.n === 'guanti') ?? true
    if (c.nuovo) { Q3.x = c.x-.20*c.k*Math.cos(c.giro); Q3.y = c.y+1.4*c.k; Q3.z = c.z+.20*c.k*Math.sin(c.giro) }
    else {
      c.posa.punto(Q3, 'R_UpperArm')
      const a = c.giro-c.posa.giro, dx = Q3.x-c.posa.x, dz = Q3.z-c.posa.z
      Q3.x = c.x + dx*Math.cos(a) + dz*Math.sin(a)
      Q3.z = c.z - dx*Math.sin(a) + dz*Math.cos(a)
      Q3.y += c.y-c.posa.y
    }
    for (const i of [0, 1]) {
      const h = i ? b : a
      if (!h) continue
      const f = c.piedi[i]
      const su = m.st === 4 || m.st === 3 ? Math.atan2(pia(f.x + .4, z) - pia(f.x - .4, z), .8) : m.st === 5 ? -.12 : 0
      const q = mettiSci(c, i, Q3, f, su, u, coppia[i]); q.h = h
      afferraSci(c, i, q, u, B, guanti)
      const limite = eng.Q.casco
      if (limite > 0 && h.v.inAttesa && p.dist < limite + 8) h.v.pronta ??= eng.cose.preparaVicino(h.v)
      q.lontano = limite <= 0 || p.dist > limite * (h.banda ? 1 : 1.15)
      if (u >= .975 || !eng.presa) posa(eng, g, h, q.x, q.y, q.z, c.giro, q.su, q.rollio, S1, q.lontano)
    }
  } })
}
/** In posizione sugli sci: ginocchia piegate, busto avanti, mani larghe. */
function scia(c, t, k) { c.riposo(); const T = c.T; T[B.ginocchia] = .10 + .16 * k; T[B.sx] = 16 + 16 * k; T[B.brx] = 8; T[B.tx] = -12 * k; T[B.largo] = .06; T[B.aperti] = 0; T[B.sorriso] = 1; T[B.bocca] = .5 + .3 * Math.sin(t * 7); for (const i of [0, 1]) { const s = i ? -1 : 1; c.mano(i, s * (.42 + .05 * Math.sin(t * 8 + i * 2)), 1.05 + .06 * Math.sin(t * 9 + i * 3), .30); c.palmo(i, s * .3, .2, .9, -s * .4, -.9, 0); c.dita(i, .5, .4) } }

// ───────── Il tavolo che crolla
/** Un tavolo da birreria coi due che ci ballano sopra: ogni tanto una gamba si chiude e il piano va giù da una parte. */
export function tavoloCheCrolla(C, M, S, x, z, giro, tipi, durata = 47) {
  const L = 2.1, k = Math.cos(giro), s = Math.sin(giro), P = (u, v) => [x + u * k + v * s, z - u * s + v * k], perno = L / 2 - .27, st = { f: 0, ang: 0 }
  C.entro(x, 0, z, giro, () => { for (const v of [-1, 1]) { C.scatola(L, .045, .27, M.arancioP ?? M.mieleP, 0, .45, v * .60); for (const u of [-.75, .75]) for (const q of [-1, 1]) C.asta([u, 0, v * .60 + q * .10], [u, .43, v * .60 + q * .08], .03, .03, M.verde) } })
  const D = new Cantiere(), G = new Cantiere(), G2 = new Cantiere(); for (let i = 0; i < 3; i++) D.scatola(L, .035, .52 / 3 - .006, M.arancioP ?? M.mieleP, -perno, .02, -.52 / 2 + (i + .5) * .52 / 3); for (const u of [-.7, 0, .7]) D.scatola(.06, .025, .48, M.verde, u - perno, -.01, 0)
  for (const g of [G, G2]) { for (const q of [-1, 1]) g.asta([0, 0, q * .17], [0, -.73, q * .22], .034, .034, M.verde); g.asta([0, -.38, -.19], [0, -.38, .19], .028, .028, M.verde) }
  const chiuso = (c) => montaSubito(c, { lato: 40, voxel: .2, suolo: -9 }), O = new THREE.Group(), piano = new THREE.Group(), gamba = new THREE.Group(), ferma = chiuso(G2); O.position.set(x, 0, z); O.rotation.y = giro; piano.position.set(perno, .73, 0); ferma.position.set(perno, .73, 0); gamba.position.set(-2 * perno, 0, 0); gamba.add(chiuso(G)); piano.add(chiuso(D), gamba); O.add(piano, ferma)
  const alto = (u) => .775 - (perno - u) * Math.sin(st.ang), max = Math.asin(.71 / (perno + L / 2))
  S.ostacoli.push({ x, z, w: L + .1, d: 1.5, giro }); for (const v of [-1, 1]) { const [px, pz] = P(0, v * .6); S.piani.push({ x: px, z: pz, w: L, d: .27, giro, y: .472 }) }
  S.mobili.push({ o: O, passo(g, dt, eng) {
    if (g.spaventati) { st.f = 0; st.ang = Math.min(max, st.ang + dt * 2.2) } else { st.f = (st.f + dt / durata) % 1; const f = st.f; if (f < .60) st.ang = Math.max(0, st.ang - dt * .5); else if (f < .64) st.ang = .02 * Math.abs(Math.sin(f * 900)); else if (f < .84) { const u = (f - .64) * durata; st.ang = Math.min(max, 2.6 * u * u); if (st.ang >= max) { if (!st.botta) { st.botta = true; const [a, b] = P(-L / 2, 0); schizza(eng, g, a, .06, b, 22, 3, 2.4, ['#e0a040', '#fff4dc', '#c97a12'], .012) } st.ang = max - .05 * Math.abs(Math.sin(u * 16)) * Math.exp(-u * 5) } } else { st.botta = false; st.ang = max * (1 - liscio(.86, .905, f)) } }
    piano.rotation.z = st.ang; gamba.rotation.z = st.ang * 3.6
  } })
  const uno = (tipo, u, basso, o) => { const [hx, hz] = P(u, 0), [ex, ez] = P(-L / 2 - .52, 0); S.uno(tipo, 'balla', hx, hz, giro + (basso ? .3 : PI + .4), { ...o, sul: true, y: .775, suolo: () => (basso && st.f > .64 && st.f < .95 ? 0 : alto(u)), recita(p, dt) {
    const c = p.corpo, m = p.m, f = st.f, t = p.t; fermo(c); const daBere = m.bicchiere ?? -1
    if (f < .60) { c.x = hx; c.z = hz; c.y = alto(u); volta(c, c.giroVoluto ?? p.d.giro, dt); balla(c, m.b, { coro: m.coro, hey: m.hey, sul: true, bicchiere: daBere }) }
    else if (f < .645) { const q = (f - .60) / .045; balla(c, m.b, { sul: true, bicchiere: daBere }); c.T[B.sz] += 24 * q * Math.sin(t * 10); c.T[B.brz] += 9 * q * Math.sin(t * 10 + .6); c.T[B.stupore] = q; c.y = alto(u) }
    else if (!basso) { c.y = alto(u); const q = liscio(.645, .665, f) * (1 - liscio(.90, .94, f)); AZIONI.sta(c, t, VUOTO); c.T[B.ginocchia] += .16 * q; c.T[B.largo] = .12; c.T[B.sz] = (f < .69 ? 14 * Math.sin(t * 8) : 0) * q; if (f < .70) { for (const i of [0, 1]) { const w = i ? -1 : 1; c.mano(i, w * .62, 1.42 + .14 * Math.sin(t * 9 + i * 2), .1); c.palmo(i, w * .8, .2, .2, 0, -1, 0); c.dita(i, .1, .1) } c.T[B.stupore] = 1; c.T[B.bocca] = .8 } else ridi(c, t, q); const [a, b] = P(-L / 2 - .5, 0); c.guarda(a, .8, b, q); volta(c, giro - PI / 2, dt) }
    else { // scivola giù col piano, resta seduto per terra a ridere, si alza, rialza il tavolo e ci risale
      const giu = liscio(.645, .662, f), su = liscio(.80, .835, f), sale = liscio(.925, .97, f), u2 = (f - .645) / .355; c.x = lerp(lerp(hx, ex, giu), hx, sale); c.z = lerp(lerp(hz, ez, giu), hz, sale); c.y = f < .665 ? alto(u) * (1 - giu) : sale > 0 ? .775 * liscio(.05, .75, sale) : 0; volta(c, f < .80 ? giro - PI / 2 : giro + PI / 2, dt, 6)
      if (f < .80) AZIONI.casca(c, t, { fase: Math.min(.60, .05 + u2 * 3.2) }); else if (f < .925) { c.siede = 0; AZIONI.sta(c, t, VUOTO); const h = .77 - (perno + L / 2) * Math.sin(st.ang), q = liscio(.835, .855, f) * (1 - liscio(.905, .92, f)); c.T[B.ginocchia] += .30 * q * (1 - h / .77); c.T[B.sx] += 46 * q * (1 - h / 1.1); c.T[B.sorriso] = .8; for (const i of [0, 1]) if (q > .05) { const w = i ? -1 : 1; c.mano(i, w * .20, lerp(.95, Math.max(.10, h - .02), q), lerp(.1, .47, q), q); c.palmo(i, 0, -.1, 1, 0, 1, 0); c.dita(i, .6, .4) } void su }
      else { AZIONI.sta(c, t, VUOTO); c.T[B.ginocchia] += .22 * Math.sin(PI * sale); c.T[B.sx] += 18 * Math.sin(PI * sale); for (const i of [0, 1]) { const w = i ? -1 : 1; c.mano(i, w * .5, 1.2, .1) } if (sale < 1) incolla(c, c.y); else c.siede = 0 }
    }
  } }) }
  uno(tipi[0], -.48, true, {}); uno(tipi[1], .50, false, { m: { bicchiere: 1 }, cose: [['R', 'boccale']] })
}

// ───────── La bottiglia agitata
/** Balla con la magnum in mano, ogni tanto la agita e la spruzza sulla pista (verso x, z). */
export function spruzza(S, tipo, x, z, giro, y, meta) {
  S.uno(tipo, 'balla', x, z, giro, { sul: true, y, energia: .9, cose: [['R', 'magnum']], recita(p, dt, eng) {
    const c = p.corpo, m = p.m, g = p.gruppo, t = p.t, T = c.T; m.f = (m.f ?? 0) + dt; const u = m.f % 17; c.y = y; fermo(c); const a = Math.atan2(meta[0] - c.x, meta[1] - c.z); volta(c, u < 9 ? c.giroVoluto ?? p.d.giro : a, dt)
    balla(c, m.b, { coro: m.coro, hey: u < 9 && m.hey, sul: true, bicchiere: 1 }); if (u < 9) { tieni(c, 1, -.30, 1.30, .26, 8); return }
    c.aria = 0; T[B.su] = 0; const q = liscio(9, 9.4, u) * (1 - liscio(16, 16.8, u)); T[B.sorriso] = 1; T[B.bocca] = .7; if (u < 11.2) { const s = Math.sin(t * 34) * .09; for (const i of [0, 1]) { const w = i ? -1 : 1; c.mano(i, w * .05 - .06, 1.16 + s + (i ? 0 : .13), .33); c.palmo(i, -w * .5, .2, .8, -w * .9, 0, -.3); c.dita(i, .7, .5) } T[B.ginocchia] += .05 } // agita
    else { const s = Math.sin(t * 2.3) * .3; T[B.sx] -= 10 * q; T[B.sy] += s * 30; c.mano(1, -.10, 1.30, .40); c.palmo(1, .9, -.1, .30, .2, .95, 0); c.dita(1, .7, .5); c.mano(0, .06, 1.24, .32); c.palmo(0, -.7, .2, .6, -.7, .5, -.2); c.dita(0, .7, .5)
      if (u < 15.8 && p.dist < 45) { c.posa.punto(Q3, 'R_Hand', 0, 0, 0); const w = c.giro + s, V = eng.nelMondo(g, Q3), gm = w + g.angolo, forza = 5.2 * (1 - liscio(13.5, 15.8, u) * .6); for (let i = 0; i < 3; i++) eng.schizzi.butta(V.x + Math.sin(gm) * .3, V.y + .16, V.z + Math.cos(gm) * .3, Math.sin(gm) * forza * (.8 + Math.random() * .3) + (Math.random() - .5) * .8, 2.3 + Math.random() * 1.1, Math.cos(gm) * forza * (.8 + Math.random() * .3) + (Math.random() - .5) * .8, i ? '#fffaf0' : '#f4dfa8', .007 + Math.random() * .010, V.y - 1.05 - y, 1.5) } }
  } })
}

// ───────── Trema, corre a prendere la coperta, si scalda, la riporta
export function coperta(C, M, S, x, z, gancio) {
  C.tondo([gancio[0], 0, gancio[1]], [gancio[0], 1.62, gancio[1]], .035, M.vecchio, 8, .028); C.scatola(.34, .035, .035, M.scuro, gancio[0], 1.56, gancio[1]); S.ostacoli.push({ x: gancio[0], z: gancio[1], w: .2, d: .2 })
  S.uno('bagnante', 'trema', x, z, -.4, { sul: true, y: 0, suolo: () => 0, cose: [['X', 'coperta']], recita(p, dt) {
    const c = p.corpo, m = p.m, t = p.t; m.f = (m.f ?? 0) + dt; if (m.f <= dt * 1.01 || m.st === undefined) m.st = 0; const via = (n) => { m.st = n; m.f = dt * 1.5 }, qx = gancio[0] - .42, qz = gancio[1]; let addosso = false; c.siede = 0
    if (m.st === 0) { fermo(c); volta(c, p.d.giro, dt); AZIONI.trema(c, t, m); if (m.f > 9) via(1) }
    else if (m.st === 1) {
      // La prima spinta e la frenata muovono il corpo prima che la mano
      // cerchi il gancio. Mantieni i 2,7 m/s solo nel tratto libero.
      const resta = Math.max(0, Math.hypot(qx - c.x, qz - c.z) - .04)
      const freno = Math.sqrt(12 * resta + 9 * dt * dt) - 3 * dt
      const v = Math.min(2.7, Math.hypot(c.vx, c.vz) + 7 * dt, freno)
      const d = verso(p, qx, qz, v, dt)
      AZIONI.corre(c, t, m); c.T[B.sorriso] = .7; c.T[B.broncio] = 0
      for (const i of [0, 1]) { const s = i ? -1 : 1; c.mano(i, -s * .10, 1.22, .17); c.dita(i, .4, .3) }
      if (d < .06 && v < .07) via(2)
    }
    else if (m.st === 2 || m.st === 6) {
      fermo(c); volta(c, PI / 2, dt, 8); AZIONI.sta(c, t, VUOTO)
      if (m.f >= 2.45) { addosso = m.st === 2; via(addosso ? 3 : 5) }
    }
    else if (m.st === 3) { addosso = true; const d = verso(p, qx - .05, qz + 1.0, .8, dt); if (d > .1) AZIONI.cammina(c, t, m); else { fermo(c); volta(c, PI * .9, dt); AZIONI.sta(c, t, VUOTO) } if (m.f > 15) via(4) }
    else if (m.st === 4) { addosso = m.f < 1.2 || verso(p, qx, qz, .9, dt) > .06; AZIONI.cammina(c, t, m); if (!addosso) via(6) }
    else { const d = verso(p, x, z, 1.1, dt); AZIONI.cammina(c, t, m); if (d < .12) { m.f = 0; m.st = 0 } }
    stringiCoperta(p, gancio, addosso)
  } })
}

// ───────── La corsa coi vassoi
/** Due in gara giù dal pendio seduti su un vassoio, poi su a piedi e da capo. libero(u, v) = neve sgombra; suolo = quota della neve. */
export function corsaVassoi(S, W, suolo, libero) {
  let meglio = null; for (const s of [-1, 1]) for (let u = W / 2 + 3.6; u < W / 2 + 7.2; u += .6) for (const [z0, lunga] of [[15.5, 12], [12, 12], [16.2, 8.8], [13, 8.8]]) { const z1 = z0 - lunga, x = s * u, x2 = s * (u + 1.25); let ok = true; for (let v = z1 - .4; v <= z0 + 1; v += .8) ok &&= libero(x, v) && libero(x2, v); if (!ok) continue; const cala = suolo(x, z0) - suolo(x, z1); if (cala > .9 && (!meglio || cala > meglio.cala)) meglio = { x, x2, z0, z1, cala } }
  if (!meglio) return null; const { z0, z1 } = meglio, st = { altri: null }
  const uno = (tipo, x, i) => S.uno(tipo, 'sta', x, z0, PI, { sul: true, y: suolo(x, z0), suolo: (a, b) => suolo(a, b), casco: true, cappello: 1, cose: [['T', 'casco' + (9 + i), .115], ['X', 'slitta']], recita(p, dt, eng) {
    const c = p.corpo, m = p.m, g = p.gruppo, h = cosa(p, 'slitta'), t = p.t, T = c.T; m.f = (m.f ?? 0) + dt; if (m.f <= dt * 1.01 || m.st === undefined) { m.st = 0; m.v = 0 } const via = (n) => { m.st = n; m.f = dt * 1.5 }; let sotto = true, pend = Math.atan2(suolo(c.x, c.z - .5) - suolo(c.x, c.z + .5), 1)
    if (m.st === 0) { fermo(c); c.giro = PI; seduto(c, t, 0); c.y = suolo(c.x, c.z); T[B.sy] = (i ? 1 : -1) * 22 * liscio(.3, .8, Math.sin(t * .9)); if (m.f > 3) { m.via = true; if (st.altri?.every((q) => q.via) || m.f > 40) for (const q of st.altri) q.parte = q.via; if (m.parte) { m.parte = m.via = false; m.v = .8; via(1) } } }
    else if (m.st === 1) { m.v = Math.min(6.2 - i * .4 + Math.sin(t * .7 + i) * .5, m.v + Math.max(1.2, -9.8 * Math.sin(pend) - .9) * dt); if (c.z < z1 + 2.2) m.v = Math.max(.0, m.v - 9 * dt); c.z -= m.v * dt; c.x = x + .22 * Math.sin(c.z * .9 + i * 2); c.y = suolo(c.x, c.z); c.giro = PI + .2 * Math.cos(c.z * .9 + i * 2); fermo(c); seduto(c, t, liscio(1, 4, m.v)); T[B.sz] = 10 * Math.sin(c.z * .9 + i * 2); if (p.dist < 60 && m.v > 1.5) schizza(eng, g, c.x, c.y + .04, c.z + .3, 2, 1.8, 1.2, ['#f4f8fd', '#e6eef8'], .017); if (m.v <= .05 || c.z < z1) via(2) }
    else if (m.st === 2) { fermo(c); seduto(c, t, 0); ridi(c, t, 1); for (const j of [0, 1]) { const s = j ? -1 : 1; c.mano(j, s * .28, 1.02 + .08 * Math.sin(t * 9 + j), .15) } if (m.f > 3.2) { c.siede = 0; via(3) } }
    else { sotto = false; c.siede = 0; const d = m.f < 1 ? 9 : verso(p, x + (i ? .55 : -.55) * Math.sign(x) * Math.min(1, m.f - 1) * (c.z < z0 - 1.5 ? 1 : 0), z0, 1.15, dt); if (m.f < 1) { fermo(c); AZIONI.sta(c, t, VUOTO) } else AZIONI.cammina(c, t, m); T[B.sx] += 9; if (d < .15) { m.f = 0 } }
    if (!h) return
    if (p.dist > eng.Q.cose * 2.4) { eng.cose.nascondi(h); return }
    const lontano = p.dist > eng.Q.casco * (h.banda ? 1 : 1.15)
    if (sotto) posa(eng, g, h, c.x, c.y + .015, c.z, c.giro, -pend, 0, S1, lontano)
    else {
      eng.presa(p, 'R', M4, .03, .10)
      const e = M4.elements
      posa(eng, g, h, e[12], e[13] - .20, e[14], c.giro, 0, PI / 2, S1, lontano)
    }
  } })
  const a = uno('piumino', meglio.x, 0), b = uno('montanaro', meglio.x2, 1); S.vassoi = [a, b]; S.quandoNasce.push((g) => { st.altri = S.vassoi.map((k) => g.gente[k].m) }); return meglio
}
/** Seduto sul vassoio: ginocchia su, piedi avanti, mani sulle maniglie. */
function seduto(c, t, k) { c.riposo(); const T = c.T; c.siede = 1; c.avanti = .56; c.piediSu = .03 + .10 * k; T[B.by] = .125 - c.posa.L.bacino; T[B.sx] = 14 - 26 * k; T[B.brx] = -10; T[B.largo] = .05; T[B.tx] = 4 + 8 * k; T[B.sorriso] = 1; T[B.bocca] = .2 + .6 * k; T[B.stupore] = .6 * k; for (const i of [0, 1]) { const s = i ? -1 : 1; c.mano(i, s * .27, .10, .04, 1); c.palmo(i, 0, -.8, .4, -s, 0, 0); c.dita(i, .7, .5) } for (let i = 0; i < 2; i++) { const f = c.piedi[i]; c.casa(i, H, c.avanti * c.k); f.x = H.x; f.z = H.z; f.g = c.giro; f.y = c.y + c.piediSu * c.k; f.t = 1; f.punta = -12 } c.fermi = true }

// ───────── La griglia
export function griglia(C, M, S, x, z, giro, cuoco = 'cameriere', lato = 1) {
  C.entro(x, 0, z, giro, () => { C.tondo([0, .62, 0], [0, .84, 0], .30, M.nero, 20, .42); C.tondo([0, .84, 0], [0, .87, 0], .435, M.ferro, 22); C.tondo([0, .845, 0], [0, .858, 0], .39, M.cenere, 18); for (let k = -5; k <= 5; k++) { const l = Math.sqrt(Math.max(.01, .16 - (k * .072) ** 2)); C.scatola(l * 2, .008, .008, M.zinco, 0, .882, k * .072) } for (let k = 0; k < 3; k++) { const a = k * 2 * PI / 3 + .5; C.tondo([Math.sin(a) * .40, 0, Math.cos(a) * .40], [Math.sin(a) * .20, .66, Math.cos(a) * .20], .018, M.ferro, 7) }
    for (let k = 0; k < 11; k++) C.metti(new THREE.CapsuleGeometry(.0145, .115, 4, 9).rotateZ(PI / 2).rotateY((k * 7 % 5 - 2) * .10), k % 3 ? M.salsiccia : M.rossiccio, -.20 + (k % 4) * .145 - (k > 7 ? -.07 : 0), .900, -.20 + Math.floor(k / 4) * .17); for (let k = 0; k < 4; k++) C.metti(new THREE.DodecahedronGeometry(.03, 0), M.brace, (k - 1.5) * .13, .868, .1 * (k % 2 ? 1 : -1)) })
  S.ostacoli.push({ x, z, w: .74, d: .74, giro }); S.fumi.push({ x, y: .95, z }); const px = x + Math.sin(giro) * .64 * lato, pz = z + Math.cos(giro) * .64 * lato
  S.uno(cuoco, 'sta', px, pz, giro + (lato > 0 ? PI : 0), { fisso: true, cose: [['R', 'forchetta']], recita(p, dt) { const c = p.corpo, t = p.t, T = c.T, u = (t * .31 + c.s) % 1, g = Math.sin(t * .8 + c.s); fermo(c); volta(c, p.d.giro, dt); AZIONI.sta(c, t, VUOTO); T[B.sx] += 13; T[B.tx] += 16; const giu = Math.abs(Math.sin(u * PI * 3)); c.mano(1, -.10 + .15 * g, 1.00 + .10 * giu, .52, 1); c.palmo(1, .25, -.55, .8, .4, -.6, -.5); c.dita(1, .7, .6); c.gomito(1, -1, -.3, -.2); c.mano(0, .27, 1.02, .12); c.palmo(0, -.6, -.6, .3, -.6, 0, -1); c.dita(0, .5, .4) } })
}

// ───────── La gara di ballo di chi arriva
/** Ci si ferma davanti alla festa e si ondeggia a tempo, col corpo o col joystick: conta quanto lo spigolo segue la musica, non il ritardo. */
export class GaraDiBallo {
  constructor() { this.stato = 'ferma'; this.t = 0; this.pausa = 0; this.eventi = []; this.azzera() }
  azzera() { this.a = this.b = this.c = this.d = this.n = 0 }
  /** davanti: si è fermi al bordo di una festa con la musica accesa; spigolo in gradi; b = battito. Torna gli eventi (sempre la stessa lista). */
  passo(dt, davanti, spigolo, b) {
    const E = this.eventi; E.length = 0; this.pausa -= dt; if (!davanti) { if (this.stato === 'balla') E.push({ tipo: 'lascia' }); this.stato = 'ferma'; this.t = 0; return E }
    if (this.pausa > 0) return E; this.t += dt
    if (this.stato === 'ferma') { if (this.t > 1.6) { this.stato = 'invito'; this.t = 0; E.push({ tipo: 'invito' }) } }
    else if (this.stato === 'invito') { if (Math.abs(spigolo) > 9) { this.stato = 'balla'; this.t = 0; this.via = b; this.quarto = 0; this.azzera(); E.push({ tipo: 'via' }) } else if (this.t > 14) { this.pausa = 60; this.stato = 'ferma'; this.t = 0 } }
    else { const f = PI * b, s = Math.max(-25, Math.min(25, spigolo)); this.a += s * Math.cos(f) * dt; this.b += s * Math.sin(f) * dt; this.c += s * Math.cos(f / 2) * dt; this.d += s * Math.sin(f / 2) * dt; this.n += Math.abs(s) * dt
      const q = Math.min(3, Math.floor((b - this.via) / 8)); if (q > this.quarto) { this.quarto = q; E.push({ tipo: 'tempo', voto: this.voto }) } if (b - this.via >= 32) { const voto = this.voto; E.push({ tipo: 'fine', voto, premio: voto > .72 ? 25 : voto > .45 ? 12 : 4 }); this.stato = 'ferma'; this.t = 0; this.pausa = 75 } }
    return E
  }
  /** 0..1: quanto l'ondeggiare sta sul tempo (un lato per battito o uno ogni due). Star fermi vale zero. */
  get voto() { if (this.n < 6 * .4) return 0; return Math.min(1, Math.max(Math.hypot(this.a, this.b), Math.hypot(this.c, this.d)) / this.n * 1.35) * Math.min(1, this.n / 45) }
}
