// La regolazione della grafica provata a tavolino: dispositivi finti con fotogrammi lenti e veloci.
// node prove/qualita.mjs — deve scendere in fretta, salire piano, non fare avanti e indietro, e cedere sempre al corpo.
import { Regolatore, TACCHE, indovina, metti, perLivello, qualita, taccaDi } from '../src/qualita.js'
let male = 0
const vero = (cosa, si, nota = '') => { console.log(si ? 'ok  ' : 'MALE', cosa, nota); if (!si) male++ }
let seme = 7; const caso = () => (seme = (seme * 16807) % 2147483647) / 2147483647
/** Un dispositivo: costo(tacca, t) = millisecondi di lavoro; lo schermo arrotonda ai suoi 16,7. corpo(tacca, t) = ms di una lettura. */
function prova(R, secondi, costo, { corpo = () => 0, gpu = false, picchi = 0.01, dopo = 0 } = {}) {
  const storia = [[0, R.tacca]]; let t = 0
  while (t < secondi) {
    const c = costo(R.tacca, t + dopo) * (0.94 + 0.12 * caso()) + (caso() < picchi ? 30 : 0), ms = Math.max(1, Math.ceil(c / 16.7)) * 16.7
    const prima = R.tacca; R.passo(ms, { gpu: gpu && caso() < 0.2 ? c : 0, corpo: corpo(R.tacca, t + dopo) }); t += ms / 1000
    if (R.tacca !== prima) storia.push([+t.toFixed(1), R.tacca])
  }
  return storia
}
const cambi = (s, da) => s.filter(([t]) => t > da).length, peso = [5, 6.5, 8, 10, 12.5, 15, 20, 27, 34, 42]
{ const R = new Regolatore({ tacca: 5 }), s = prova(R, 60, (n) => peso[n] * 3); vero('telefono debole: scende', R.tacca <= 1, JSON.stringify(s)); vero('… e in fretta', s.some(([t, n]) => t < 6 && n <= 2)) }
{ const R = new Regolatore({ tacca: 2 }), s = prova(R, 150, (n) => peso[n] * 0.25, { gpu: true }); vero('PC forte: sale fino in cima', R.tacca === TACCHE.length - 1, JSON.stringify(s)); vero('… senza mai scendere', s.every(([, n], i) => !i || n > s[i - 1][1])) }
{ const R = new Regolatore({ tacca: 3 }), s = prova(R, 900, (n) => peso[n] * 1.2); vero('al limite: si ferma dove ce la fa', [4, 5].includes(R.tacca), JSON.stringify(s)); vero('… in 15 minuti pochi ripensamenti', cambi(s, 60) <= 8, `${cambi(s, 60)} cambi dopo il primo minuto`)
  const d = s.map(([t]) => t), su = d.filter((t, i) => i && s[i][1] > s[i - 1][1] && t > 60), pause = su.slice(1).map((t, i) => t - su[i]); vero('… e sempre più radi', pause.every((q, i) => !i || q >= pause[i - 1] * 1.2), JSON.stringify(pause.map(Math.round))) }
{ const R = new Regolatore({ tacca: 5 }), caldo = (n, t) => peso[n] * (t < 100 ? 0.95 : t < 400 ? 1.7 : 0.95), s = prova(R, 800, caldo); const mezzo = s.filter(([t]) => t < 400).at(-1)[1]; vero('si scalda: scende', mezzo <= 3, JSON.stringify(s)); vero('… si raffredda: risale', R.tacca >= 4); const fitti = Math.max(...s.map(([t]) => s.filter(([u]) => u >= t && u < t + 60).length)); vero('… senza sfarfallare', fitti <= 5 && s.length < 22, `${s.length - 1} cambi in 13 minuti con caldo e freddo, al più ${fitti} in un minuto`) }
{ const R = new Regolatore({ tacca: 6 }); R.corpoLibero(18); const s = prova(R, 60, () => 9, { corpo: (n) => 17 + n * n * 0.45 }); vero('il corpo rallenta anche se i fotogrammi vanno: cede la grafica', R.tacca <= 4 && 17 + R.tacca ** 2 * 0.45 < 24.5, JSON.stringify(s)) }
{ const R = new Regolatore({ tacca: 6 }); R.fissa(7, 6, 7); R.corpoLibero(18); prova(R, 40, () => 9, { corpo: (n) => 17 + n * n * 0.6 }); vero('livello scelto a mano: cede solo per il corpo', R.tacca < 6, `tacca ${R.tacca}`); const Q = new Regolatore(); Q.fissa(7, 6, 7); prova(Q, 60, (n) => peso[n] * 2); vero('… se no tocca solo la finezza', Q.tacca === 6) }
{ const R = new Regolatore({ tacca: 5 }); R.corpoLibero(18); prova(R, 120, () => 9, { corpo: () => 34 }); vero('riconoscimento lento per conto suo: non si spegne tutto per niente', R.tacca >= 2, `tacca ${R.tacca}`) }
{ const R = new Regolatore({ tacca: 4 }), s = prova(R, 120, (n) => peso[n], { picchi: 0.04 }); vero('qualche singhiozzo non fa scendere', s.every(([, n]) => n >= 4), JSON.stringify(s)) }
{ const R = new Regolatore({ tacca: 4 }); for (let i = 0; i < 20; i++) { prova(R, 3, () => 9); R.passo(5000) } vero('tornare nell’app non conta come lentezza', R.tacca >= 4) }
{ const parte = (ms, tacca = 5) => { const R = new Regolatore({ tacca }); return R.perIlCorpo(ms) }; vero('con la fotocamera si parte secondo il telefono', parte(12) === 5 && parte(24) === 4 && parte(33) === 2 && parte(60) === 0 && parte(12, 1) === 1)
  const R = new Regolatore({ tacca: 5 }); R.perIlCorpo(12); R.passo(16, { corpo: 12 }); R.sposta(3); for (let i = 0; i < 90; i++) R.passo(16, { corpo: 12 }); R.sposta(6); vero('… e da dove si era rimasti', R.perIlCorpo(12) === 3) }
const G = [['Pixel 10 (PowerVR)', { gpu: 'ANGLE (Imagination Technologies, PowerVR D-Series DXT-48-1536, OpenGL ES 3.2)', nuclei: 8, memoria: 8, telefono: true, trama: 16384 }, 'media'], ['Adreno 830', { gpu: 'Adreno (TM) 830', nuclei: 8, memoria: 8, telefono: true, trama: 16384 }, 'alta'], ['Mali-G52', { gpu: 'Mali-G52 MC2', nuclei: 8, memoria: 4, telefono: true, trama: 8192 }, 'leggera'], ['Radeon 890M', { gpu: 'ANGLE (AMD, AMD Radeon(TM) 890M Graphics Direct3D11)', nuclei: 24, memoria: 8, trama: 16384 }, 'alta'], ['RTX 4070', { gpu: 'ANGLE (NVIDIA, NVIDIA GeForce RTX 4070)', nuclei: 16, memoria: 8, trama: 16384 }, 'estrema'], ['RTX 2060', { gpu: 'ANGLE (NVIDIA, NVIDIA GeForce RTX 2060)', nuclei: 12, memoria: 8, trama: 16384 }, 'ultra'], ['Radeon RX 9070', { gpu: 'ANGLE (AMD, AMD Radeon RX 9070 XT Direct3D11)', nuclei: 16, memoria: 8, trama: 16384 }, 'estrema'], ['Intel UHD', { gpu: 'ANGLE (Intel, Intel(R) UHD Graphics 620)', nuclei: 8, memoria: 8, trama: 16384 }, 'media'], ['senza scheda', { gpu: 'ANGLE (Google, Vulkan (SwiftShader))', nuclei: 8, memoria: 8, trama: 8192 }, 'leggera'], ['nome nascosto, telefono', { gpu: 'WebKit WebGL', nuclei: 8, memoria: 8, telefono: true, trama: 8192 }, 'media']]
for (const [n, info, atteso] of G) vero(`partenza ${n}: ${TACCHE[indovina(info)].nome}`, TACCHE[indovina(info)].nome === atteso)
vero('le tacche tornano ai livelli', taccaDi('alta') === 5 && taccaDi('ultra', 0.8) === 6 && taccaDi('estrema') === TACCHE.length - 1)
{ const M = { vicine: 30, reti: 5 }; metti('alta'); const via = perLivello(M, { leggera: { vicine: 10 }, ultra: { vicine: 60 } }), gira = (n) => { metti(n); for (const f of qualita.avvisi()) f() }
  gira('ultra'); const u = M.vicine; gira('estrema'); vero('estrema: chi non la conosce usa i numeri di ultra', M.vicine === 60 && qualita.nome === 'ultra' && qualita.livello === 'estrema' && qualita.ora.oltre === 1.5); gira('leggera'); const l = M.vicine; gira('media'); vero('i numeri degli altri moduli seguono il livello', u === 60 && l === 10 && M.vicine === 30 && M.reti === 5, JSON.stringify([u, l, M])); via() }
console.log(male ? `${male} cose non vanno` : 'tutto bene'); process.exit(male ? 1 : 0)
