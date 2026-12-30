// node prove/cappucci-tabella.mjs   Le forme del cappuccio alzato stanno in fondo alla tabella delle tinte: ci sono tutte, ogni punto al suo posto, e nessuna persona ci scrive sopra.
import { banco } from './gesti-nodo.mjs'
const B = await banco('.'), K = await B.usa('persone-corpo'), S = await B.usa('cappuccio-su'), F = await B.usa('cappuccio-forma'), { cappucciGiacca } = await B.usa('cappuccio-giacca')
let no = 0; const dice = (si, t) => { if (!si) no++; console.log((si ? 'ok ' : 'NO ') + t) }
cappucciGiacca(K.INDICE); const D = K.datiTinte, I = K.comune.tinteT.value.image, L = I.width, R = S.righeAlzate(L), da = K.PESO.posti * L * 4, due = (o) => D[o] + D[o + 1] * 256
dice(I.height === K.PESO.posti + R && D.length === I.width * I.height * 4, `tinteT ${I.width} × ${I.height}: ${K.PESO.posti} persone e ${R} righe di tela (${Math.round(D.byteLength / 1024)} KB)`)
let peggio = 0; const Q = (F.M + 1) * (F.N + 1); ['guscio', 'piumino'].forEach((f, q) => F.SU[f].forEach((t, h) => { const o = new Int16Array(Uint8Array.from(atob(t), (c) => c.charCodeAt(0)).buffer); for (let k = 0; k < Q; k++) for (let e = 0; e < 3; e++) peggio = Math.max(peggio, Math.abs(due(da + ((q * 3 + h) * Q + k) * 8 + e * 2) - 32768 - o[k * 3 + e])) }))
dice(peggio === 0, `la tela è quella di cappuccio-forma.js, scarto ${peggio}`)
const W = Array.from({ length: 40 * 28 * 3 }, (_, k) => { const v = due(da + k * 8 + 6); return v === 65535 ? 9 : v * 1e-5 }), tela = W.filter((v) => v < 9); dice(tela.length > 1000 && tela.every((v) => v > .05 && v < .5) && W.every((v) => v > 0), `${tela.length} direzioni con la stoffa, da ${Math.min(...tela).toFixed(3)} a ${Math.max(...tela).toFixed(3)} m`)
const prima = D.slice(da); for (let s = 0; s < L; s++) K.tingi(K.PESO.posti - 1, s, 0xffffff, 1); dice(prima.every((v, k) => v === D[da + k]), 'l’ultima persona non tocca la tela')
console.log(no ? `${no} NO` : 'tutto bene'); process.exit(no ? 1 : 0)
