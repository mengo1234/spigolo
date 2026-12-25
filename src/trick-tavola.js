// I trick della tavola: prese vere, col corpo di fianco. Davanti alla fotocamera conta quale mano scende; con le levette, la direzione.
// Le figure sono viste di lato, come ti vede il telefono: la punta della tavola è a sinistra.
const giu = (h) => h.alta < 0.28 || h.basso < 0.55
/** La mano davanti e quella dietro, per chi sta regular o goofy (in switch si scambiano). */
const mani = (m) => (m.davanti === 'D' ? [m.manoD, m.manoS] : [m.manoS, m.manoD])
const piega = (m) => (m.piegaS + m.piegaD) / 2
export const TRICK_TAVOLA = [
  { id: 'indy', nome: 'INDY', come: 'Mano dietro sulla tavola', presa: 'indy', leva: [1, 0], ok: (m) => { const [a, b] = mani(m); return giu(b) && a.alta > b.alta + 0.2 && piega(m) > 24 }, figura: { bs: 'M52 52 L30 44 L14 34', bd: 'M56 54 L70 80 L66 112', gs: 'M66 82 L42 88 L40 114', gd: 'M66 82 L86 92 L80 114' } },
  { id: 'melon', nome: 'MELON', come: 'Mano davanti sulla tavola', presa: 'melon', leva: [-1, 0], ok: (m) => { const [a, b] = mani(m); return giu(a) && b.alta > a.alta + 0.2 && piega(m) > 24 }, figura: { bs: 'M54 54 L44 80 L54 112', bd: 'M56 52 L82 44 L102 34', gs: 'M66 82 L42 88 L40 114', gd: 'M66 82 L86 92 L80 114' } },
  { id: 'method', nome: 'METHOD', come: 'Mano davanti giù, l’altra in alto', presa: 'method', leva: [0, 0], ok: (m) => { const [a, b] = mani(m); return a.alta < 0.45 && b.alta > 1.15 }, figura: { bs: 'M54 52 L46 78 L52 108', bd: 'M58 50 L74 28 L88 8', gs: 'M62 78 L48 96 L40 114', gd: 'M62 78 L80 98 L80 114' } },
  { id: 'nose', nome: 'NOSE', come: 'Mano davanti verso la punta', presa: 'nose', leva: [0, 1], ok: (m) => { const [a, b] = mani(m); return a.alta < 0.5 && a.larga > 0.5 && b.alta < a.alta + 0.9 }, figura: { bs: 'M52 54 L30 82 L14 110', bd: 'M56 52 L80 50 L100 42', gs: 'M64 82 L42 88 L40 114', gd: 'M64 82 L84 98 L80 114' } },
  { id: 'tail', nome: 'TAIL', come: 'Mano dietro verso la coda', presa: 'tail', leva: [0, -1], ok: (m) => { const [a, b] = mani(m); return b.alta < 0.5 && b.larga > 0.5 && a.alta < b.alta + 0.9 }, figura: { bs: 'M52 52 L34 48 L18 40', bd: 'M56 54 L82 82 L104 110', gs: 'M60 82 L42 98 L40 114', gd: 'M60 82 L82 88 L80 114' } },
  { id: 'giro', nome: '360', come: 'Gira le spalle', gira: true, ok: (m) => Math.abs(m.torsione ?? m.giroSpalle) > 24, figura: { bs: 'M60 50 L40 58 L24 46', bd: 'M60 50 L44 40 L26 32', gs: 'M60 78 L46 96 L40 114', gd: 'M60 78 L76 96 L80 114' } },
]
