// Quanto costa la giornata: il paese vero con tutta la sua gente in vista, con e senza (giornata, mestieri, storie), a giri alternati. Node, senza disegno.
// node prove/giornata-ms.mjs [ora]
import { paeseVivo } from './giornata-banco.mjs'
const h = +(process.argv[2] ?? 10), cpu = process.threadCpuUsage?.bind(process) ?? process.cpuUsage.bind(process), T = { con: [], senza: [] }, vivi = { con: 0, senza: 0 }
for (let giro = 0; giro < 6; giro++) for (const modo of giro % 2 ? ['con', 'senza'] : ['senza', 'con']) {
  const b = paeseVivo({ h, seme: 3 + giro, hz: 60 }); if (modo === 'senza') { const G = b.V.giornata; G.passo = () => {}; G.nota = () => false; G.piano = () => null }
  b.camera.position.set(250, b.V.P.quota(250, -1325) + 8, -1322); b.camera.lookAt(250, b.V.P.quota(250, -1345), -1346); b.camera.updateMatrixWorld(true); b.eroe.set(250, 0, -1336); b.va(6)
  for (let i = 0; i < 12; i++) { const t = cpu(); b.va(1); const d = cpu(t); T[modo].push((d.user + d.system) / 60000); vivi[modo] += b.g.gente.filter((p) => p.rif.stato !== 'via').length / 72 }
}
const medio = (L) => { L = [...L].sort((a, b) => a - b); return L[L.length >> 1] }, c = medio(T.con), s = medio(T.senza)
console.log(`ore ${h}: senza ${s.toFixed(3)} ms a fotogramma (${vivi.senza.toFixed(0)} persone fuori), con ${c.toFixed(3)} ms (${vivi.con.toFixed(0)} fuori), differenza ${(c - s).toFixed(3)} ms`); process.exit(c - s < 0.35 ? 0 : 1)
