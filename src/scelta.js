// Dopo «Entra»: come giochi e cosa hai ai piedi. Due tocchi, quasi senza parole, e sullo sfondo lo sciatore cambia davanti ai tuoi occhi.
// Si ricorda per la volta dopo; si torna qui dal menu di pausa.
const FIGURE = {
  corpo: `<svg viewBox="0 0 160 130" aria-hidden="true"><g class="muove"><circle cx="62" cy="24" r="13" fill="#fff"/><path d="M62 42L56 78M61 48L38 60L28 44M61 48L86 58L98 42M56 78L36 92L42 118M56 78L80 90L74 118" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></g><g><rect x="112" y="62" width="34" height="58" rx="7" fill="#0b2a52" stroke="#fff" stroke-width="4"/><circle cx="129" cy="74" r="4.5" fill="#ffc62b"/><path d="M108 78L92 70M108 92H88M108 106L92 114" stroke="#ffc62b" stroke-width="4" stroke-linecap="round" class="raggi"/></g></svg>`,
  joystick: `<svg viewBox="0 0 160 130" aria-hidden="true"><path d="M46 34h68c22 0 33 20 37 48 3 21-4 32-15 32-13 0-17-20-29-20H53c-12 0-16 20-29 20-11 0-18-11-15-32 4-28 15-48 37-48z" fill="#fff"/><path d="M46 34h68c22 0 33 20 37 48-6-20-17-31-37-31H46c-20 0-31 11-37 31 4-28 15-48 37-48z" fill="#cfe0f7"/><g class="pomo1"><circle cx="50" cy="70" r="16" fill="#0b2a52"/><circle cx="50" cy="67" r="10.500" fill="#45a0ff"/></g><g class="pomo2"><circle cx="93" cy="84" r="12" fill="#0b2a52"/><circle cx="93" cy="82" r="7.500" fill="#45a0ff"/></g><circle cx="118" cy="54" r="6.500" fill="#ffc62b"/><circle cx="118" cy="76" r="6.500" fill="#35d583"/><circle cx="107" cy="65" r="6.500" fill="#45a0ff"/><circle cx="129" cy="65" r="6.500" fill="#ff5146"/></svg>`,
  sci: `<svg viewBox="0 0 160 130" aria-hidden="true"><g stroke-linecap="round" stroke-linejoin="round"><path d="M20 20L46 112M140 20L114 112" stroke="#cfe0f7" stroke-width="5"/><path d="M36 100l18-5M106 95l18 5" stroke="#0b2a52" stroke-width="6"/><path d="M18 14l5 16M142 14l-5 16" stroke="#0b2a52" stroke-width="10"/></g>${[-1, 1].map((s) => `<g transform="translate(${80 + s * 15} 0) rotate(${s * 7} 0 65)"><path d="M-9 20Q-9 4 0 2Q9 4 9 20L7 66L9 126H-9L-7 66Z" fill="#fff"/><path d="M-9 20Q-9 4 0 2Q9 4 9 20L8.300 34L-8.300 26Z" fill="#ff7a1f"/><path d="M-8.300 98L8.300 106L9 126H-9Z" fill="#1669d8"/><rect x="-7.500" y="52" width="15" height="9" rx="2.500" fill="#0b2a52"/><rect x="-8" y="76" width="16" height="13" rx="3" fill="#0b2a52"/></g>`).join('')}</svg>`,
  tavola: `<svg viewBox="0 0 160 130" aria-hidden="true"><g transform="translate(80 65) rotate(58)"><path d="M-19-58C-18-76 18-76 19-58L15 0L19 58C18 76-18 76-19 58L-15 0Z" fill="#fff"/><path d="M-19-58C-18-76 18-76 19-58L17.300-32L6-44L-4-30L-17-42Z" fill="#ff7a1f"/><path d="M-17 34L-6 26L4 38L17.200 30L19 58C18 76-18 76-19 58Z" fill="#1669d8"/>${[-22, 22].map((y, i) => `<g transform="translate(0 ${y}) rotate(${i ? -9 : 15})"><rect x="-17" y="-8" width="34" height="16" rx="6" fill="#0b2a52"/><path d="M-15-12v24" stroke="#0b2a52" stroke-width="7" stroke-linecap="round"/><path d="M-3-9v18M9-8v16" stroke="#ffc62b" stroke-width="5" stroke-linecap="round"/></g>`).join('')}</g></svg>`,
}
const NOMI = { corpo: 'Corpo', joystick: 'Levette', sci: 'Sci', tavola: 'Snowboard' }
const PIEDI = `<svg viewBox="0 0 64 40" aria-hidden="true"><rect x="2" y="13" width="60" height="14" rx="7" fill="#fff" opacity=".35"/><g fill="currentColor"><path class="avanti" d="M15 6c6 0 7 6 6 13s-1 15-6 15-5-8-6-15 0-13 6-13z"/><path d="M49 8c5 0 6 5 5 12s-1 13-5 13-4-6-5-13 0-12 5-12z" opacity=".6"/></g><path d="M8 20H0m0 0l5-5m-5 5l5 5" stroke="#ffc62b" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`

export class Scelta {
  /** io: la memoria; prova(attrezzo, guardia): mostralo sullo sfondo; suono: il clic. */
  constructor({ io, prova, clic }) {
    this.io = io; this.prova = prova; this.clic = clic
    const E = this.el = Object.assign(document.createElement('section'), { id: 'scelta', className: 'schermo' })
    const gruppo = (campo, nome, voci) => `<div class="coppia-s" role="radiogroup" aria-label="${nome}">${voci.map((v) => `<button class="pezzo p-${v}" role="radio" data-campo="${campo}" data-v="${v}">${FIGURE[v]}<b>${NOMI[v]}</b></button>`).join('')}</div>`
    E.innerHTML = `<button class="tondo indietro-s" aria-label="Indietro"><svg class="ico"><use href="#i-indietro"/></svg></button><div class="banco">${gruppo('modo', 'Come giochi', ['corpo', 'joystick'])}${gruppo('attrezzo', 'Cosa hai ai piedi', ['sci', 'tavola'])}<div class="fondo-s"><button class="piede" aria-label="Piede avanti">${PIEDI}<b></b></button><button class="grande gioca via-s" aria-label="Via"><svg class="ico"><use href="#i-via"/></svg></button></div></div>`
    document.getElementById('casa').after(E)
    for (const b of E.querySelectorAll('.pezzo')) b.onclick = () => { this[b.dataset.campo] = b.dataset.v; this.clic(); this.mostra(); b.classList.remove('botto'); void b.offsetWidth; b.classList.add('botto') }
    E.querySelector('.piede').onclick = () => { this.guardia = this.guardia === 'goofy' ? 'regular' : 'goofy'; this.clic(); this.mostra() }
    E.querySelector('.via-s').onclick = () => { const prima = { modo: io.modo, attrezzo: io.attrezzo, guardia: io.guardia }; Object.assign(io, { modo: this.modo, attrezzo: this.attrezzo, guardia: this.guardia, scelto: true }); this.fine(prima) }
    E.querySelector('.indietro-s').onclick = () => this.torna()
  }
  /** fine(prima): si va; torna(): si rinuncia. */
  apri(fine, torna) { const io = this.io; this.fine = fine; this.torna = torna; this.modo = io.modo ?? 'corpo'; this.attrezzo = io.attrezzo ?? 'sci'; this.guardia = io.guardia ?? 'regular'; document.body.dataset.schermo = 'scelta'; this.mostra() }
  mostra() {
    for (const b of this.el.querySelectorAll('.pezzo')) b.ariaChecked = this[b.dataset.campo] === b.dataset.v
    const p = this.el.querySelector('.piede'); p.classList.toggle('su', this.attrezzo === 'tavola'); p.classList.toggle('goofy', this.guardia === 'goofy'); p.querySelector('b').textContent = this.guardia === 'goofy' ? 'Goofy' : 'Regular'
    this.prova(this.attrezzo, this.guardia)
  }
}
