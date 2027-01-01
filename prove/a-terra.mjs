// Accovacciarsi e sdraiarsi: comando, tempi, posto, appoggi sulla neve, canna, fermezza, tracce e quanto ti vedono. node prove/a-terra.mjs
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { mondo, sotto } from './a-terra-nodo.mjs'
import { tu } from './giocatore-nodo.mjs'
import { vivo } from '../src/vivo.js'
import { STRISCIA, TENUTO } from '../src/a-terra.js'
const { Caccia: Inseguimento } = await import('../src/inseguimento.js'), tasto = (giu) => vivo.manda('comando', { che: 'china', giu }), ok = (s) => console.log('ok  ' + s)
const chiudi = (w) => { w.a?.gruppo.removeFromParent(); vivo.orecchie.delete('comando') }
{ // un solo comando
  const w = mondo(null), { B, giro } = w; giro(.3); tasto(true); giro(.1); tasto(false); giro(.6); assert.equal(B.q, 1, 'un tocco accovaccia')
  tasto(true); giro(.1); tasto(false); giro(.7); assert.equal(B.q, 0, 'un altro tocco rialza'); tasto(true); giro(TENUTO + .05); assert.equal(B.vuole, 2, 'tenuto sdraia'); tasto(false); giro(2); assert.equal(B.q, 2)
  tasto(true); giro(.1); tasto(false); giro(1.4); assert.equal(B.q, 1, 'da sdraiato un tocco porta in ginocchio'); B.vai(2); giro(2); w.ped.passo({ passo: { x: 0, y: 0, salto: true } }, 1 / 60); assert.equal(B.vuole, 1, 'il salto alza, non salta'); assert(!w.d.aria); ok('un tocco in ginocchio, tenuto sdraiato, il salto rialza'); chiudi(w)
}
for (const [pend, lato] of [[0, 0], [.35, 0], [-.3, 0], [.1, .25]]) { // il corpo segue il pendio, appoggia e non affonda
  const w = mondo('cecchino', pend, lato); await w.a.gruppo.userData.pronto; w.giro(.4); w.B.vai(2); w.giro(2.2); w.a.comando({ che: 'mira', giu: true, dx: 0, dy: 0 }); w.giro(2)
  const L = sotto(w.suolo), g = w.a.gruppo, h = (p) => (p.y - w.suolo.altezza(p.x, p.z)) * 100, dove = (p) => h(tu.gruppo.localToWorld(p.clone())); let min = 99, qui = ''; for (const k in L) if (!k.startsWith('arma') && L[k] < min) { min = L[k]; qui = k }
  const go = tu.atleta.braccia.map((b) => dove(b.gomito)), bacino = dove(tu.punti.anche), canna = [0, -.3, -.6, -.85].map((z) => h(g.localToWorld(new Vector3(0, .056, z)))), arma = Math.min(...Object.entries(L).filter(([k]) => k.startsWith('arma')).map(([, v]) => v)), oc = g.worldToLocal(tu.gruppo.localToWorld(tu.atleta.W.Head.p.clone().add(new Vector3(.075, .085, -.032).applyQuaternion(tu.atleta.W.Head.q))))
  assert.equal(w.B.q, 2, `si sdraia con pendenza ${pend} ${lato}`); assert(min > -8, `affonda ${min} (${qui})`); for (const q of go) assert(q > 2 && q < 17, 'gomito a ' + q); assert(bacino < 20, 'bacino a ' + bacino); assert(Math.min(...canna) > 5, 'canna nella neve ' + canna); assert(arma > (lato ? -7.5 : -6) && arma < 2, 'il bipiede tocca: ' + arma); assert(Math.abs(oc.x) < .06 && Math.abs(oc.y - .108) < .025, 'occhio fuori dall’ottica ' + oc.toArray())
  assert(w.B.fermezza === .2); ok(`pendio ${pend} di lato ${lato}: gomiti ${go.map((v) => v.toFixed(0))} cm, bacino ${bacino.toFixed(0)}, canna almeno ${Math.min(...canna).toFixed(0)}, piedi del bipiede ${arma.toFixed(1)}, più giù ${min.toFixed(1)}`); chiudi(w)
}
{ // striscia piano e lascia la traccia
  const w = mondo(null); w.giro(.3); w.B.vai(2); w.giro(2); const n = w.premute.length, z = w.d.z; assert(n >= 5, 'nessuna impronta del corpo'); let peggio = 9; w.giro(4, { x: 0, y: 1 }, (k) => { if (k % 12 === 0) peggio = Math.min(peggio, ...Object.values(sotto(w.suolo))) }); const fatti = Math.hypot(w.d.z - z)
  assert(w.d.v <= STRISCIA + .02 && fatti > 1.2, `striscia ${w.d.v} m/s, ${fatti} m`); assert(w.premute.length > n + 20); assert(peggio > -9, 'strisciando affonda ' + peggio); ok(`striscia a ${w.d.v.toFixed(2)} m/s, ${fatti.toFixed(1)} m, ${w.premute.length} segni, più giù ${peggio.toFixed(1)} cm`); chiudi(w)
}
{ // dove non si può
  const w = mondo(null), { B, d } = w; w.giro(.3); w.suolo.altezza = (x, z) => .9 * z; w.ped.M.altezza = w.suolo.altezza; assert.notEqual(B.vai(2), 2, 'troppo ripido'); w.ped.M.altezza = (x, z) => 0; w.ped.M.lago = { vale: true, aperta: () => true, quota: (x, z, h) => h }; B.vuole = 0; assert.notEqual(B.vai(2), 2, 'acqua'); w.ped.M.lago = null; const P = d.piedi; P.terreno = (x, z) => Math.floor(z / .3) * .17; P.duro = true; B.vuole = 0; assert.notEqual(B.vai(2), 2, 'scale'); assert(B.avviso); P.terreno = null; P.duro = false; P.muro = () => true; B.vuole = 0; assert.notEqual(B.vai(2), 2, 'muro'); P.muro = null
  d.piedi = null; d.v = 0; B.vuole = 0; B.premuto = false; tasto(true); B.passo(TENUTO + .1); assert.equal(B.vuole, 1, 'con gli sci solo accovacciati'); tasto(false); d.v = 9; B.passo(.1); assert.equal(B.vuole, 0, 'in corsa ci si rialza'); d.piedi = P; ok('niente sdraiato su ripido, acqua, scale, muri; con gli sci solo accovacciato e da fermo'); chiudi(w)
}
{ // colpito da sdraiato resta giù
  const w = mondo(null); w.giro(.3); w.B.vai(2); w.giro(2); w.B.colpito(); w.B.vai(0); w.giro(1.2); assert(w.B.q > 1.95, 'si rialza di scatto'); w.giro(4); assert.equal(w.B.q, 0); ok('colpito da sdraiato resta giù un momento'); chiudi(w)
}
{ // chi cerca ti vede da meno lontano
  const I = Object.create(Inseguimento.prototype); I.t = 0; I.T = { altezza: () => 0, coperto: () => 0 }; const fin = (basso) => { let l = 1; while (I.vista({ x: 0, z: 0, tipo: 'sci' }, { x: l, z: 0, basso })) l++; return l - 1 }, [a, b, c] = [0, 1, 2].map(fin); assert(a > b && b > c && c > 25); ok(`ti vedono da ${a} m in piedi, ${b} accovacciato, ${c} sdraiato`)
}
console.log('Postura: tutto a posto'); process.exit(0)
