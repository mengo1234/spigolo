// Il file del villaggio (public/krampus/lontano.dat) si chiede solo entro 500 m, mai prima; e chi smonta il villaggio mentre arriva non lascia lavori in corso. node prove/krampus-scarica.mjs
import * as THREE from 'three'
import { readFileSync } from 'node:fs'
process.on('unhandledRejection', (e) => { if (!/BASE_URL/.test(e?.message)) throw e })
globalThis.Worker ??= class { postMessage() {} terminate() {} addEventListener() {} } // le case vere qui non servono
const { registerHooks } = await import('node:module'); registerHooks({ load(u, c, n) { const q = n(u, c); if (/\/src\/krampus-lontano\.js/.test(u)) q.source = String(q.source).replace('${import.meta.env.BASE_URL}', '/'); return q } })
const chiesti = []; globalThis.fetch = async (u) => { chiesti.push(String(u)); return new Response(readFileSync('public/krampus/lontano.dat')) }
const { villaggio, CENTRO } = await import('../src/krampus-villaggio.js'), err = [], dico = (ok, t) => { console.log(ok ? 'ok  ' : 'NO  ', t); if (!ok) err.push(t) }, dorme = (ms) => new Promise((f) => setTimeout(f, ms))
const nuovo = () => { const V = villaggio(() => 2000); let q; while (!(q = V.next()).done); return q.value }
const G = nuovo(); await dorme(600); dico(!chiesti.length, 'montato e nessuno vicino: niente scaricato'); for (const d of [900, 700, 501]) { G.userData.distanza(CENTRO.x + d, CENTRO.z); await dorme(400); dico(!chiesti.length, `a ${d} m: niente scaricato`) }
G.userData.distanza(CENTRO.x + 495, CENTRO.z); await dorme(400); dico(chiesti.length === 1 && /krampus\/lontano\.dat$/.test(chiesti[0]), `a 495 m: chiesto una volta (${chiesti})`)
G.getObjectByName('cantiere').userData.butta(); await dorme(300); dico(!G.children.some((o) => o.name === 'copia'), 'smontato mentre arrivava: non aggiunge più niente')
const H = nuovo(); H.getObjectByName('cantiere').userData.butta(); H.userData.distanza(CENTRO.x, CENTRO.z); dico(await Promise.race([H.userData.finito.then(() => true), dorme(500)]), 'smontato subito: chi aspetta non resta appeso')
console.log(err.length ? err.length + ' da rifare' : 'tutto bene'); process.exit(err.length ? 1 : 0)
