// Gli obiettivi si dicono sempre allo stesso modo: una striscia d'ardesia, il bordo del colore di come va, la figurina, che cos'è, quanto manca. La usano il telefono, la pausa e la pagina dello sciatore; lo stile sta in menu.css.
// Colori: oro dove hai scelto di andare e il premio · verde la missione e le cose fatte · ghiaccio il resto.
const ico = (n) => `<svg class="ico" aria-hidden="true"><use href="#i-${n}"/></svg>`
const pulito = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), virgola = (n) => String(n).replace('.', ',')

/** { figura | disegno, sotto, nome, conto, k 0..1 o null, tono: 'oro' | 'bene' | 'male' | '' } */
export const striscia = ({ figura, disegno, sotto = '', nome, conto = '', k = null, tono = '' }) => `<div class="ob ${tono}">${disegno ?? ico(figura)}<span>${sotto ? `<small>${pulito(sotto)}</small>` : ''}${pulito(nome)}</span>${conto === '' ? '' : `<b>${pulito(conto)}</b>`}${k == null ? '' : `<i style="--k:${Math.min(1, Math.max(0, k)).toFixed(3)}"></i>`}</div>`

/** Un traguardo o la sfida del giorno: { figura, nome, n, fino }. */
export const daTraguardo = (t, fatto, sotto = '', tono = '') => ({ figura: fatto ? 'coppa' : t.figura, sotto, nome: t.nome, conto: fatto ? '✓' : t.fino > 1 ? `${virgola(t.n)}/${virgola(t.fino)}` : '', k: fatto || t.fino <= 1 ? null : t.n / t.fino, tono: fatto ? 'bene' : tono })
export const daSfida = (s) => daTraguardo(s, s.fatta, s.fatta ? 'Sfida di oggi fatta' : 'Sfida di oggi', 'oro')

export const strada = (m) => (m > 995 ? `${virgola((m / 1000).toFixed(1))} km` : `${Math.max(10, Math.round(m / 10) * 10)} m`)

/** Quello che stai facendo adesso, e poi la sfida. ora: { titolo, compito }, meta: { nome, figura, lunga }; `disegna` fa la figurina delle missioni. */
export function obiettivi({ ora, meta, sfida, disegna }) {
  const L = []
  if (ora) { const c = ora.compito, t = c?.testo ?? '', corto = t.length < 9; L.push({ disegno: c?.figura && disegna ? disegna(c.figura) : undefined, figura: 'stella', sotto: corto ? 'Missione in corso' : t, nome: ora.titolo, conto: corto ? t : '', k: c?.k ?? null, tono: c?.tono === 'male' ? 'male' : 'bene' }) }
  else if (meta) L.push({ figura: meta.figura, sotto: 'Stai andando a', nome: meta.nome, conto: strada(meta.lunga), tono: 'oro' })
  if (sfida) L.push(daSfida(sfida)); return L
}

/** La targa di un nome sulla cartina: ardesia, taglio obliquo, il bordo colorato. (x, y) è l'angolo in alto a sinistra. */
export function targa(c, testo, x, y, w, h, colore = '#a9c7ea') {
  const s = h * 0.2, forma = (da, a) => { c.beginPath(); c.moveTo(da + s, y); c.lineTo(a, y); c.lineTo(a - s, y + h); c.lineTo(da, y + h); c.closePath() }
  c.save(); c.shadowColor = 'rgba(12,17,24,.45)'; c.shadowBlur = h * 0.25; c.shadowOffsetY = h * 0.08; c.fillStyle = '#0f151f'; forma(x, x + w); c.fill(); c.restore()
  c.fillStyle = colore; forma(x, x + h * 0.36); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(testo, x + h * 0.55, y + h * 0.54)
}
export const largaTarga = (c, testo, h) => c.measureText(testo).width + h * 0.95
