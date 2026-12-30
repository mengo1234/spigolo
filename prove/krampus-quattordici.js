// I posti per quattordici: quelli veri di krampus-posti.js se ci sono già, se no i sette veri più sette di prova. Serve solo alle prove.
import { POSTI, nelMondo } from '../src/krampus-posti.js'
import { posti } from '../src/krampus-giornata.js'
const PI = Math.PI, F = POSTI.fuoco
const finte = [{ id: 'yurta', x: 246, z: 1343, giro: Math.atan2(-32, -21), w: 6.4, d: 6.4, letti: 4 }, { id: 'vagoncino', x: 238, z: 1324, giro: Math.atan2(-24, -2), w: 5.4, d: 3.6, letti: 3 }]
const letti = finte.flatMap((c) => Array.from({ length: c.letti }, (_, k) => { const a = (k - (c.letti - 1) / 2) * (c.w - 0.7) / c.letti, b = -c.d / 2 + 1.3; return { id: `${c.id}-${k + 1}`, capanna: c.id, ...nelMondo(c, a, b), alto: 0.48, lungo: 2.05, largo: 1.05, sponda: nelMondo(c, a + 0.2, b + 1.45, PI) } })), F2 = { x: 222, z: 1321 }
export const VERI = POSTI.letti.length >= 14
export const V14 = VERI ? POSTI : {
  ...POSTI, altre: (POSTI.altre ?? []).filter((q) => !finte.some((c) => Math.hypot(c.x - q.x, c.z - q.z) < 7)) /* dove ho messo le case finte non può esserci altro */, capanne: [...POSTI.capanne, ...finte], letti: [...POSTI.letti, ...letti], porte: { ...POSTI.porte, ...Object.fromEntries(finte.map((c) => [c.id, { dentro: nelMondo(c, 0, c.d / 2 - 0.7), fuori: nelMondo(c, 0, c.d / 2 + 1.1) }])) },
  fuoco: { ...F, sedute: [...F.sedute, ...Array.from({ length: 7 }, (_, k) => { const a = k * PI * 2 / 7 + 0.4; return { x: F2.x + Math.sin(a) * 2.35, z: F2.z + Math.cos(a) * 2.35, giro: Math.atan2(-Math.sin(a), -Math.cos(a)), alto: 0.44 } })] }, ingombri: [{ x: F2.x, z: F2.z, giro: 0, w: 1.9, d: 1.9 }],
  tavolo: { ...POSTI.tavolo, w: 7, sedute: [-1, 1].flatMap((l) => Array.from({ length: 7 }, (_, k) => ({ ...nelMondo({ ...POSTI.tavolo }, k - 3, l * 0.82, l > 0 ? PI : 0), alto: 0.45 }))) },
  lavori: { gidi: { x: 226, z: 1303, giro: 2 }, urschl: { x: 240, z: 1331, giro: 1 }, burga: { x: 213, z: 1313.5, giro: 0 }, nandl: { x: 194, z: 1328, giro: -1 }, vigil: { x: 219, z: 1331, giro: 3 }, murl: { x: 206, z: 1330, giro: 1 }, perchta: { x: 201, z: 1318, giro: -2 } },
}
export const P14 = () => posti(V14)
