// Quanto si tengono gli sci: velocità, gobbe, ginocchia, curve. Senza grafica. node prove/controllo.mjs
import { controllo, presaRimasta } from '../src/controllo.js'
import { frenata } from '../src/gobbe-fisica.js'
let male = 0; const dico = (ok, s) => { if (!ok) male++; console.log(ok ? 'ok ' : 'NO ', s) }
/** 20 secondi di discesa: dopo quanti si cade (null: mai), quanto scappano gli sci. h: altezza delle gobbe, ogni 4,4 m. */
function prova({ kmh, h = 0, piega = 45, spigolo = 0, sbando = 0, raccolto = 0, aiuto = 0, curve = 0 }) {
  const d = { v: kmh / 3.6, onda: { h: 0, su: 0 }, spigolo, sbando, raccolto, aiuto, cade: true, rotta: 0, carattere: null }; let t = 0, via = null, max = 0, storto = 0
  while (t < 20 && via === null) { t += 1 / 60; const s = d.v * t; d.onda.su = Math.atan(h * Math.PI / 4.4 * Math.cos(s * 2 * Math.PI / 4.4) * (0.8 + 0.4 * Math.sin(s / 9))) * 57.3; if (curve) d.spigolo = curve * Math.sin(t * 2.4)
    d.rotta *= 1 - 1 / 60; controllo(d, piega, 1 / 60, (_, c) => { via = { t: +t.toFixed(1), c }; return true }); max = Math.max(max, d.perde); storto = Math.max(storto, Math.abs(d.rotta)) }
  return { via, perde: +max.toFixed(2), presa: +presaRimasta(d).toFixed(2), storto: +(storto * 57.3).toFixed(1) }
}
const C = {
  'pista liscia a 40': { kmh: 40 }, 'pista liscia a 60': { kmh: 60 }, 'liscia a 75': { kmh: 75 }, 'liscia a 75, gambe rigide': { kmh: 75, piega: 10 }, 'liscia a 90': { kmh: 90 }, 'liscia a 90 a uovo': { kmh: 90, piega: 80, raccolto: 1 }, 'liscia a 85 e curva tirata': { kmh: 85, spigolo: 32, sbando: 0.5 },
  'gobbe piccole a 30': { kmh: 30, h: 0.2 }, 'gobbe a 22, gambe pronte': { kmh: 22, h: 0.6, piega: 60, curve: 24 }, 'gobbe a 35, gambe pronte e curve': { kmh: 35, h: 0.6, piega: 62, curve: 26 }, 'gobbe a 35, dritto': { kmh: 35, h: 0.6 }, 'gobbe a 45, dritto e rigido': { kmh: 45, h: 0.6, piega: 12 }, 'gobbe a 60, dritto': { kmh: 60, h: 0.6 }, 'gobbe a 60, principiante aiutato': { kmh: 60, h: 0.6, aiuto: 1 },
}
const R = {}; for (const [n, o] of Object.entries(C)) { R[n] = prova(o); console.log(n.padEnd(36), JSON.stringify(R[n])) }
const su = (n) => !R[n].via, giu = (n, s) => R[n].via && R[n].via.t < s
dico(su('pista liscia a 40') && su('pista liscia a 60') && R['pista liscia a 60'].presa > 0.92, 'a velocità normali non cambia niente')
dico(su('liscia a 75') && R['liscia a 75'].presa < 0.95, 'a 75 gli sci si fanno sentire ma si resta su')
dico(R['liscia a 90'].perde > 1.6 * R['liscia a 75'].perde * 0.7 && su('liscia a 90 a uovo'), 'più si va forte più scappano; a uovo si resta dritti'); dico(giu('liscia a 85 e curva tirata', 6), 'tirare una curva a 85 scivolando fa cadere')
dico(su('gobbe piccole a 30') && su('gobbe a 22, gambe pronte') && su('gobbe a 35, gambe pronte e curve'), 'chi ammortizza e curva passa le gobbe'); dico(giu('gobbe a 45, dritto e rigido', 3), 'dritti e rigidi sulle gobbe si cade presto'); dico(giu('gobbe a 60, dritto', 5), 'dritti a 60 sulle gobbe si cade')
dico(!R['gobbe a 60, principiante aiutato'].via || R['gobbe a 60, principiante aiutato'].via.t > 1.5 * R['gobbe a 60, dritto'].via.t, 'chi è aiutato ha più tempo per rimediare')
const F = (o) => frenata({ v: 12, su: 20, ...o }); console.log('ruba al secondo', { rigido: F({ piega: 10 }).toFixed(2), normale: F({}).toFixed(2), pronto: F({ piega: 65 }).toFixed(2), pronto_e_curva: F({ piega: 65, spigolo: 26 }).toFixed(2) })
dico(F({ piega: 10 }) > 1.8 * F({ piega: 65 }) && F({ piega: 65, spigolo: 26 }) < F({ piega: 65 }) && F({ su: -20 }) === 0, 'il fianco frena, molto di più a gambe rigide; il rovescio no')
console.log(male ? `${male} da sistemare` : 'tutto giusto'); process.exit(male ? 1 : 0)
