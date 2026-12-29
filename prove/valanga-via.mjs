// La Slavina dall'ingresso alla fine, col filo vero del gioco (percorsi, aiuti alla guida, muro di neve) ma senza schermo: node prove/valanga-via.mjs
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { mondoVero } from './mondo-vero.mjs'
const M = await mondoVero(), { Percorsi } = await import('../src/percorsi-segreti.js'), { DiscesaLibera } = await import('../src/libero.js'), { Slavina } = await import('../src/slavina.js'), { Bosco } = await import('../src/alberi.js')
Bosco.prototype.scrolla = () => 0 // la neve sui rami qui non c'è
const P = new Percorsi(M), V = P.lista.find((v) => v.id === 'slavina'); V.vivo = new Slavina({ V, G: new THREE.Group(), altezza: (x, z) => M.altezza(x, z), mondo: { ...M, sole: { position: new THREE.Vector3(1, 1, 0), color: new THREE.Color(1, 1, 1) } } }); M.mira = (x, z, r) => P.mira(x, z, r)
const giro = (a) => Math.atan2(Math.sin(a), Math.cos(a)), corpo = (g = 0, q = 48) => ({ piegaS: q, piegaD: q, gambe: g, busto: 0, angolazione: g, spalle: 0, bustoAvanti: 30, caricoD: 0.5 - Math.sign(g) * 0.22, giroSpalle: 0, base: 0.85, visto: 1 })
const ATTESI = { niente: ['fine', 'sepolto'], lato: ['ricerca', 'schivata'], uovo: ['fine', 'seminata'], airbag: ['ricerca', 'galla'], lento: ['fine', 'sepolto'] }, righe = []
for (const come of Object.keys(ATTESI)) {
  const d = new DiscesaLibera(M), a = V.posto(-14), b = V.posto(-8), dt = 1 / 60, F = [], C = []; d.metti(a.x, a.z, Math.atan2(b.x - a.x, a.z - b.z)); d.v = 9; d.cade = true; P.lascia(); P.tregua = 0
  let t = 0, cadute = 0, giu = false
  while (t < 110 && !F.some((f) => ['fine', 'ricerca', 'lasciata'].includes(f))) {
    const A = P.attiva, L = V.vivo.L, corre = L?.corre && !L.esito; let c = corpo(0, come === 'uovo' ? 92 : 48)
    if (come !== 'niente') { const l = A?.l ?? 0, m = V.posto((A?.s ?? -12) + 7 + d.v * 0.5, come === 'lato' && corre ? l + Math.sign(l || 1) * 14 : l * 0.7), e = giro(Math.atan2(m.x - d.x, d.z - m.z) - d.rotta); c = corpo(Math.max(-26, Math.min(26, e * 60)), come === 'uovo' ? 92 : 48) }
    if (come === 'airbag' && L?.corre) { if (!L.esito) d.v = Math.min(d.v, 9); if (L.gap < 9) L.tira() } if (come === 'lento' && L?.corre) d.v = Math.min(d.v, 6)
    d.eventi.length = 0; d.passo(c, dt); const t0 = performance.now(), E = P.passo(dt, d, false); if (V.vivo.f !== null) C.push(performance.now() - t0); t += dt; for (const e of E) F.push(e.tipo); if (d.caduta && !giu) cadute++; giu = !!d.caduta
  }
  const [fine, esito] = ATTESI[come]; C.sort((a, b) => a - b); righe.push({ come, secondi: t.toFixed(1), esito: V.vivo.L.esito, finisce: F.at(-1), cadute, 'ms metà': C[C.length >> 1].toFixed(2), 'ms 95%': C[Math.floor(C.length * 0.95)].toFixed(2) })
  { const S = V.vivo, C = V.vivo.L.lei; if (fine === 'ricerca') { for (let i = 0; i < 360; i++) S.anima(t + i / 60, 1 / 60, d, null); const p = V.posto(C.s, C.l), su = S.sopra(p.x, p.z); S.copri(p.x, p.z, 0.95); const colmo = S.sopra(p.x, p.z); S.scava(p.x, p.z, 1); const buca = S.sopra(p.x, p.z); assert(su > 0.05 && colmo > 0.7 && buca < 0.15, `${come}: deposito ${su}, cumulo ${colmo}, buca ${buca}`) } else if (esito === 'sepolto') assert(S.righe > 50, `${come}: il deposito resta (${S.righe} file)`) }
  assert.equal(F.at(-1), fine, `${come}: finisce con ${F.at(-1)}`); assert.equal(V.vivo.L.esito, esito, come); assert(!F.includes('lasciata') && !F.includes('riporta'), `${come}: mai rimesso o lasciato mentre succede qualcosa`); assert(cadute <= 1, `${come}: una caduta sola`)
}
// La scena si gioca solo nel browser: qui si controlla almeno che ogni metodo che chiama su di sé esista.
{
  const { readFileSync } = await import('node:fs')
  for (const file of ['valanga-scena', 'valanga', 'ricerca-valanga']) {
    const testo = readFileSync(new URL(`../src/${file}.js`, import.meta.url), 'utf8')
    const mancano = [...new Set([...testo.matchAll(/\bthis\.(\w+)\(/g)].map((m) => m[1]))].filter((n) => !new RegExp(`(^|\\n)\\s*(get |static |async )?${n}\\(|this\\.${n} = |constructor\\([^)]*\\b${n}\\b`).test(testo))
    assert.deepEqual(mancano, [], `${file}: chiama metodi che non ha: ${mancano}`)
  }
}
console.table(righe); console.log('via della valanga: tutto a posto'); process.exit(0)
