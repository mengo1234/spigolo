// L'arma non entra mai nel corpo: per ogni arma, a piedi, sugli sci e in tavola, sulla schiena, mentre si imbraccia, in mira, nel colpo e in ogni momento della ricarica, conta quanto sta dentro tuta, zaino, casco, viso e mani.
// node prove/arma-corpo.mjs [arma,arma] [piedi,sci,tavola] [tutto]   — «tutto» scrive ogni momento
import { Group, Vector3 } from 'three'
import { tu, posaIdeale } from './giocatore-nodo.mjs'
import { vertici } from './disegna-nodo.mjs'
import { braccioNelBusto } from '../src/arma-corpo.js'
const { Armi, ARMI } = await import('../src/armi.js'), { Pedone } = await import('../src/a-piedi.js'), { Posa } = await import('../src/tavola-posa.js')
const no = () => {}, dt = 1 / 60, quali = process.argv[2]?.split(',') ?? Object.keys(ARMI), modi = process.argv[3]?.split(',') ?? ['piedi', 'sci', 'tavola'], tutto = process.argv[4] === 'tutto', LATO = .02
const suolo = { altezza: () => 0, foreste: new Map(), min: [0, 0], urto: () => null, normale: () => new Vector3(0, 1, 0) }
const visto = (o) => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true }
/** Quanto si tollera, in millimetri. La giacca e il guanto sono morbidi: il calcio ci affonda un po', il casco no. */
export // Due metri diversi, detti chiari. Da fermi (schiena, mira, colpo) l'arma può solo schiacciare la giacca imbottita: TIENE. Mentre si muove (imbraccia, ricarica, ripone) un contatto è ammesso
// solo di passaggio: mai oltre MOSSO mm e mai in più di un terzo dei quadri guardati. «Nel petto» si conta dall'asse del braccio, che è grosso 4,5 cm: 55 vuol dire un centimetro di giacca contro giacca.
const MOSSO = 65, FERME = /^(schiena|mira|colpo)/
const TIENE = { petto: 18, braccioD: 20, braccioS: 20, gambe: 10, collo: 6, zaino: 16, casco: 3, braccioSnelPetto: 55, braccioDnelPetto: 55, manoD: 12, manoS: 12 }
const osso = (n) => /Clavicle|UpperArm|Forearm|ForeArm|Hand|Finger/i.test(n) ? (/(^|_|\s)L(_|\s|$)|Left/i.test(n) ? 'braccioS' : 'braccioD') : /Thigh|Calf|Foot|Toe|Leg/i.test(n) ? 'gambe' : /Neck|Head/i.test(n) ? 'collo' : 'petto'
function parti(a) {
  const L = [], mani = tu.dita.pezzi.map((p) => p.mano), arma = new Set(); a.gruppo.traverse((o) => arma.add(o)); for (const k in a.maneggio.cose) a.maneggio.cose[k]?.traverse((o) => arma.add(o))
  tu.gruppo.traverse((o) => { if (!o.isMesh || !visto(o) || arma.has(o) || o.material.type === 'MeshBasicMaterial') return; const A = o.geometry.attributes; let nome = null, per = null
    if (o === tu.zaino.maglia) nome = 'zaino'; else if (A.mano) { const b = o.skeleton.bones.map((q) => q.name).join(' '); let q = o; for (; q && !mani.includes(q); q = q.parent); nome = q ? (mani.indexOf(q) ? 'manoD' : 'manoS') : null } else if (A.paramento) { const N = o.skeleton.bones.map((b) => osso(b.name)); per = (i) => { let m = 0, k = 0; for (let c = 0; c < 4; c++) { const w = A.skinWeight.getComponent(i, c); if (w > m) { m = w; k = A.skinIndex.getComponent(i, c) } } return N[k] } } else if (A.vento || A.orlo) nome = 'casco'
    if (nome || per) L.push({ o, nome, per }) })
  return L
}
/** Una griglia per ogni asse: i triangoli che un raggio lungo quell'asse può incontrare. */
class Solido {
  constructor(V, I, chi) { Object.assign(this, { V, I, chi, G: [new Map(), new Map(), new Map()] }); const n = I.length
    for (let j = 0; j < n; j += 3) for (let s = 0; s < 3; s++) { const u = (s + 1) % 3, v = (s + 2) % 3, a = I[j] * 3, b = I[j + 1] * 3, c = I[j + 2] * 3, m = (k) => Math.floor(Math.min(V[a + k], V[b + k], V[c + k]) / LATO), M = (k) => Math.floor(Math.max(V[a + k], V[b + k], V[c + k]) / LATO); for (let x = m(u); x <= M(u); x++) for (let y = m(v); y <= M(v); y++) { const k = x * 100003 + y; (this.G[s].get(k) ?? this.G[s].set(k, []).get(k)).push(j) } } }
  /** 0 se il punto è fuori; se è dentro, la strada più corta per uscire e la parte da cui esce. */
  dentro(p) { let voti = 0, m = 9, chi = null; const { V, I } = this
    for (let s = 0; s < 3; s++) { const u = (s + 1) % 3, v = (s + 2) % 3, L = this.G[s].get(Math.floor(p[u] / LATO) * 100003 + Math.floor(p[v] / LATO)); if (!L) return null; let su = 0, giu = 0
      for (const j of L) { const a = I[j] * 3, b = I[j + 1] * 3, c = I[j + 2] * 3, ar = (V[b + u] - V[a + u]) * (V[c + v] - V[a + v]) - (V[c + u] - V[a + u]) * (V[b + v] - V[a + v]); if (Math.abs(ar) < 1e-12) continue
        const k1 = ((V[b + u] - p[u]) * (V[c + v] - p[v]) - (V[c + u] - p[u]) * (V[b + v] - p[v])) / ar, k2 = ((V[c + u] - p[u]) * (V[a + v] - p[v]) - (V[a + u] - p[u]) * (V[c + v] - p[v])) / ar, k3 = 1 - k1 - k2; if (k1 < 0 || k2 < 0 || k3 < 0) continue
        const d = k1 * V[a + s] + k2 * V[b + s] + k3 * V[c + s] - p[s], g = Math.sign(ar); if (d > 0) su += g; else giu -= g; if ((d > 0) === (g > 0) && Math.abs(d) < m) { m = Math.abs(d); chi = this.chi(I[j]) } }
      if (su > 0 && giu > 0) voti++; else return null }
    return voti === 3 ? { m, chi } : null }
}
export function misura(a, ogni = 3) {
  tu.gruppo.updateMatrixWorld(true); const S = {}; if (![...a.gruppo.matrixWorld.elements, ...tu.atleta.braccia.flatMap((b) => [...b.spalla, ...b.gomito, ...b.polso])].every(Number.isFinite)) throw new Error('posizioni non valide: la misura non vale')
  for (const q of parti(a)) { q.o.skeleton?.update(); const V = vertici(q.o), I0 = q.o.geometry.index?.array ?? Uint32Array.from({ length: V.length / 3 }, (_, i) => i), r = q.o.geometry.drawRange, n = V.length / 3, g = S[q.nome === 'casco' ? 'casco' : q.nome ?? 'tuta'] ??= { V: [], I: [], P: [], n: 0 }; const N = q.per ? Array.from({ length: n }, (_, i) => q.per(i)) : null; g.V.push(V); g.P.push([g.n, N ?? q.nome]); const fine = Math.min(I0.length, r.start + r.count); for (let j = r.start; j < fine; j++) g.I.push(I0[j] + g.n); g.n += n }
  const R = {}, C = a.corpo; for (const i of [0, 1]) { const b = tu.atleta.braccia[i], C2 = { petto: C.petto, assS: C.assS, su: C.su, fronte: C.fronte, onda: C.onda }, m = braccioNelBusto(b.spalla, b.gomito, b.polso, C2) * 1000; if (m > 0) R[i ? 'braccioDnelPetto' : 'braccioSnelPetto'] = { mm: m, punti: 0, dove: [0, 0, 0], pezzo: 'il braccio' } }
  const T = Object.values(S).map((g) => { const V = new Float32Array(g.n * 3); g.V.forEach((v, i) => V.set(v, g.P[i][0] * 3)); return new Solido(V, g.I, (i) => { let k = g.P.length - 1; while (g.P[k][0] > i) k--; const N = g.P[k][1]; return typeof N === 'string' ? N : N[i - g.P[k][0]] }) })
  const guarda = (r, cosa) => r.traverse((o) => { if (!o.isMesh || !visto(o) || o.material.isShaderMaterial /* la fiammata */ || /cinghia|tessuto|corda|cuoio/.test(o.name)) return; const V = vertici(o); for (let i = 0; i < V.length; i += 3 * ogni) { const p = [V[i], V[i + 1], V[i + 2]]; for (const t of T) { const d = t.dentro(p); if (d) { const q = R[d.chi] ??= { mm: 0, punti: 0 }; q.punti++; if (d.m * 1000 > q.mm) { q.mm = d.m * 1000; q.dove = a.gruppo.worldToLocal(new Vector3(...p)).toArray().map((x) => +x.toFixed(3)); q.pezzo = (cosa ? cosa + '/' : '') + (o.name || 'senza nome in ' + o.parent?.name + ' ' + o.type + o.geometry.type) } } } } })
  guarda(a.gruppo, ''); const c = a.maneggio.S && a.maneggio.cose?.[a.arma.id]; if (c?.visible) { const q = c.getWorldPosition(new Vector3()), C = a.corpo, t = tu.gruppo.localToWorld(C.petto.clone().addScaledVector(C.assS, -.19).addScaledVector(C.su, -.36).addScaledVector(C.fronte, .19)); if (q.distanceTo(t) > .19) guarda(c, 'in mano') } /* quello che esce dalla tasca, nella tasca ci sta */; return R
}
export async function mondo(id, modo) {
 tu.zaino.riempi(1, true) // qui si misura la maglia dello zaino com'è salvata, cioè pieno: l'arma deve posarsi su quella
  const d = { attrezzo: modo === 'tavola' ? 'tavola' : 'sci', x: 0, z: 0, y: 0, s: 0, v: /sci|tavola/.test(modo) ? 11 : 0, vy: 0, rotta: 0, spigolo: 0, gradi: 15, raccolto: 0 }, S = { d }, scena = { tu, t: 0, fxAp: { zolle: { aggiorna: no, lancia: no }, sp: { lancia: no } }, allarga: no, inquadra: no, molleggia: no, scuoti: no }
  const a = new Armi({ mondo: suolo, suoni: { sparo: no, neve: no, momento: no, cade: no } }); a.crea(new Group()); a.mirino.metti = a.mirino.passo = no; a.getto = no; a.L = []; a.bersagli = no; a.palla = no; a.dai(id); await a.gruppo.userData.pronto
  const ped = !/sci|tavola/.test(modo) ? new Pedone({ ...suolo, min: undefined, foreste: undefined, piste: { vicina: () => ({ margine: 12 }) }, gelo: () => 0 }, { d }) : null; ped?.scendi(); suolo.pedone = ped; if (/ginocchio|steso/.test(modo)) ped.postura.vai(modo === 'steso' ? 2 : 1); d.vesti = (p) => a.vesti(p); const tav = modo === 'tavola' ? new Posa(tu) : null
  const giro = (n, f) => { for (let k = 0; k < n; k++) { scena.t += dt; a.passo(S, dt, scena, null); if (ped) { ped.passo({ passo: { x: 0, y: 0 } }, dt); ped.disegna(scena, dt) } else { d.spigolo = Math.sin(scena.t * 1.6) * 28; const p = { ...posaIdeale(d.spigolo), tempo: scena.t }; a.vesti(p); tav ? tav.applica(p, d, dt) : tu.applica(p); tu.colloca(0, 0, suolo, 0) } if (f?.(k) === false) return k } return n }
  return { a, d, giro, S }
}
let male = 0; if (process.env.SOLO) quali.length = 0
for (const id of quali) for (const modo of modi) {
  const { a, giro } = await mondo(id, modo), P = {}, N = {}, F = {}, nota = (fase) => { const R = misura(a), n0 = fase.split(' ')[0]; N[n0] = (N[n0] ?? 0) + 1; for (const k in R) { if (R[k].mm > TIENE[k]) F[n0 + k] = (F[n0 + k] ?? 0) + 1; const q = P[k] ??= {}; if (tutto && R[k].mm > TIENE[k]) console.log('   ', id, modo, fase, k, R[k].mm.toFixed(0) + ' mm', R[k].pezzo, R[k].dove.join(' ')); if (!q[fase.split(' ')[0]] || R[k].mm > q[fase.split(' ')[0]].mm) q[fase.split(' ')[0]] = { ...R[k], quando: fase } } }
  giro(60); giro(400, () => !!a.ric || a.kg > 0); giro(20); { const g = a.gruppo.position, v = g.clone(); g.copy(a.corpo.petto).addScaledVector(a.corpo.su, -.1); const R = misura(a); if (!(R.petto?.mm > 40)) throw new Error('la misura non vede un\'arma infilata apposta nel petto'); g.copy(v) }
  nota('schiena'); if (/sci|tavola/.test(modo)) { giro(60); nota('schiena curva') }
  a.comando({ che: 'mira', giu: true, dx: 0, dy: 0 }); giro(26, (k) => { if (k % 4 === 3) nota('imbraccia ' + (k * dt).toFixed(2)) }); giro(30)
  for (const [n, dx, dy] of [['dritto', 0, 0], ['destra', .8, 0], ['sinistra', -.8, 0], ['alto', 0, .6], ['basso', 0, -.6]]) { if (/ginocchio|steso/.test(modo) && dx) continue; // a piedi di lato gira tutto il corpo: comandi.js manda sempre 0
    a.comando({ che: 'mira', giu: true, dx, dy }); giro(40); nota('mira ' + n) }
  a.comando({ che: 'mira', giu: true, dx: 0, dy: 0 }); giro(40); a.comando({ che: 'spara', giu: true }); giro(48, (k) => { if (k % 6 === 2) nota('colpo ' + (k * dt).toFixed(2)) }); a.comando({ che: 'spara', giu: false }); giro(30)
  a.comando({ che: 'mira', giu: false }); a.arma.dentro = 0; a.arma.colpi = ARMI[id].colpi - 1; giro(90, () => !a.ric); let k = 0; giro(700, () => { if (k++ % 6 === 0) nota('ricarica ' + (a.kr < .95 ? 'arriva ' + a.kr.toFixed(1) : a.maneggio.t.toFixed(2))); return !!a.ric }); giro(50, (k) => { if (k % 6 === 5) nota('ripone ' + (k * dt).toFixed(2)) })
  const L = []; for (const p in P) for (const f in P[p]) if (P[p][f].mm > TIENE[p] && (FERME.test(f) || P[p][f].mm > MOSSO || F[f + p] > Math.max(1, N[f] / 3))) L.push(F[f + p] + '/' + N[f] + ' ' +`${p} ${P[p][f].mm.toFixed(0)} mm in ${P[p][f].quando} (${P[p][f].pezzo} ${P[p][f].dove.join(' ')}, ${P[p][f].punti} punti)`); male += L.length
  console.log(L.length ? 'NO ' : 'ok ', id, modo, '· al peggio ' + Object.entries(P).map(([p, F]) => p + ' ' + Math.max(...Object.values(F).map((q) => q.mm)).toFixed(0))  .join(', ') + ' mm' + L.map((x) => '\n     ' + x).join('')); a.via?.()
}
if (!process.env.SOLO) console.log(male ? `DA SISTEMARE: ${male}` : 'Arma e corpo: tutto a posto'); if (!process.env.SOLO) process.exit(male ? 1 : 0)
