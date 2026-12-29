// Le piste per nome, come strade su cui far succedere le cose. Di quelle spezzate vale il pezzo più lungo.
import { discese, percorso } from './gare-aperte.js'
export function vie(piste, quota) { const out = {}; for (const p of discese(piste, quota)) if (p.nome && p.lunga > 150 && !(out[p.nome]?.lunga > p.lunga)) out[p.nome] = Object.assign(percorso(p.punti, p.w), { nome: p.nome, c: p.c }); return out }
