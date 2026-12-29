// La vetrina dell'armadio: sci, tavola o scarponi da soli, grandi, che girano; col dito si gira e si scorre dalla punta alla coda.
// Accanto, a icone, come si comporta (carattere.js) e un pulsante solo: compra, metti, oppure guarda come sta addosso.
import * as THREE from 'three'
import { materiaAttrezzi } from './attrezzi-materia.js'
import { TAVOLE, formaSci, formaTavola } from './attrezzi-grafiche.js'
import { attaccoTavola, geometriaAttrezzo } from './attacchi.js'
import { foglioScarpone } from './scarponi.js'
import { Scarpa, caratteri, lasciaFoglio, prendiFoglio } from './attrezzatura.js'
import { ATTACCHI, PASSO } from './tavola-3d.js'
import { tacche } from './carattere.js'
import { limita } from './corpo.js'

const DI_VETRINA = ['sci', 'tavola', 'scarponi', 'morbidi'], P2 = Math.PI / 2, R = Math.PI / 180, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), liscio = (t) => t * t * (3 - 2 * t)
const NOMI = { lamina: 'Tenuta di lamina', galla: 'Galleggia in fresca', curva: 'Curva stretta', peso: 'Peso', rigido: 'Rigidità' }
const ico = (n) => `<svg class="ico" aria-hidden="true"><use href="#i-${n}"/></svg>`

export class Vetrina {
  /** scena; vesti(): rimette in ordine lo sciatore quando torna in vista. */
  constructor({ scena }) {
    this.scena = scena; this.g = new THREE.Group(); this.g.visible = false; scena.vetrina = this; this.acceso = false; this.addosso = false; this.gira = 0; this.lungo = null; this.vel = 0; this.q = null
    const E = this.el = document.createElement('div'); E.id = 'pezzo'; E.hidden = true; const M = document.getElementById('mio'); M.prepend(E)
    // col dito: di lato gira, in su e in giù scorre lungo l'attrezzo
    let giu = null; M.addEventListener('pointerdown', (e) => { if (this.acceso && !this.addosso && !e.target.closest('.foglio, button')) { giu = [e.clientX, e.clientY, e.timeStamp]; M.setPointerCapture(e.pointerId) } })
    M.addEventListener('pointermove', (e) => { if (!giu) return; const dx = e.clientX - giu[0], dy = e.clientY - giu[1], ms = Math.max(8, e.timeStamp - giu[2]); giu = [e.clientX, e.clientY, e.timeStamp]; this.gira += dx * 0.011; this.vel = limita(dx * 11 / ms, -5, 5); this.lungo = limita((this.lungo ?? this.dove) + dy * 0.0032, -1, 1); this.ferma = 2.5 })
    for (const n of ['pointerup', 'pointercancel']) M.addEventListener(n, () => { giu = null })
    this.calmo = matchMedia('(prefers-reduced-motion: reduce)').matches
  }
  /** Un attrezzo che non è ancora tuo: la prima volta si guarda soltanto. Torna true se ci ha pensato lei. */
  guarda(fila, q, b) { if (!DI_VETRINA.includes(fila) || (this.acceso && this.q?.id === q.id)) return false; this.mostra(fila, q); this.segna(b); return true }
  /** Un capo scelto o messo. Tuta, casco e occhiali si guardano addosso. */
  scegli(fila, q) { this.scena.capo = fila; if (DI_VETRINA.includes(fila)) this.mostra(fila, q); else this.via(fila) }
  /** Il capo che stai guardando, fra quelli della fila. */
  segna(b) { for (const o of document.querySelectorAll('#armadio .guardato')) o.classList.remove('guardato'); b?.classList.add('guardato'); b?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: this.calmo ? 'auto' : 'smooth' }) }
  via(fila = null) { this.segna(null); this.acceso = false; this.q = null; this.g.visible = false; this.el.hidden = true; document.getElementById('mio').classList.remove('guarda'); this.scena.tu.gruppo.visible = true; if (!fila) this.scena.capo = null }

  mostra(fila, q) {
    const nuovo = this.q?.id !== q.id; this.q = q; this.fila = fila; this.acceso = true; this.scena.capo = fila; this.scena.inPiedi = { attrezzo: fila === 'tavola' || fila === 'morbidi' ? 'tavola' : 'sci', guardia: this.scena.inPiedi?.guardia }
    document.getElementById('mio').classList.add('guarda'); this.el.hidden = false; if (nuovo) { this.addosso = false; this.t = 0; this.lungo = null; this.dove = 0; this.gira = 0.5; this.vel = 0; this.ferma = 0; caratteri.then(() => this.q === q && this.monta()) }
    const T = tacche(q.id), stato = !q.mio ? (q.chiuso ? 'chiuso' : 'costa') : 'mio'
    this.el.innerHTML = `<b class="nome">${q.nome}</b><ul>${Object.entries(T).map(([k, n]) => `<li role="img" aria-label="${NOMI[k]}: ${n} su 5">${ico('q-' + k)}${'<i></i>'.repeat(n)}${'<u></u>'.repeat(5 - n)}</li>`).join('')}</ul>
      <button class="grande prendi ${stato}" aria-label="${stato === 'mio' ? 'Guarda come sta addosso' : stato === 'costa' ? `Compra ${q.nome}, ${q.costa} monete` : `Serve il grado ${q.da + 1}`}">${stato === 'mio' ? ico(this.addosso ? 'q-gira' : 'persona') : stato === 'costa' ? `${ico('moneta')}${q.costa}` : `Grado ${q.da + 1}`}</button>`
    const b = this.el.querySelector('button'); b.onclick = () => { if (stato === 'mio') { this.addosso = !this.addosso; this.scena.salta = true; b.innerHTML = ico(this.addosso ? 'q-gira' : 'persona'); b.ariaPressed = this.addosso } else this.prendi(this.fila, this.q, b) }
  }
  /** Costruisce il pezzo: al livello di finezza dello sciatore. */
  monta() {
    const { q: { id }, fila } = this, l = this.scena.tu.fine ?? 0, vecchio = this.foglio; this.g.clear(); this.foglio = null
    const mat = (this.mat ??= materiaAttrezzi(null, { neve: 0, consumo: 0.22 })), corpo = this.corpo = new THREE.Group(), maglia = (geo, m = mat) => { const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; if (geo.morphAttributes.position) o.morphTargetInfluences = [0, 0, 0]; return o }
    const una = (k, f) => { const M = (this.fatte ??= new Map()); if (!M.has(k)) M.set(k, f()); return M.get(k) }
    if (fila === 'sci') { // il paio in piedi, spalla a spalla: uno mostra il dorso, l'altro la soletta
      this.foglio = prendiFoglio(id, l); mat.map = this.foglio.t; const F = formaSci(id), geo = una(`${id},${l}`, () => geometriaAttrezzo(id, l)); this.alto = F.avanti + F.dietro; this.largo = 0.3
      for (const s of [-1, 1]) { const o = maglia(geo), p = new THREE.Group(); o.rotation.x = P2; o.position.y = F.dietro; o.morphTargetInfluences[0] = o.morphTargetInfluences[1] = -F.ponte / 0.025; p.add(o); p.position.x = s * 0.105; p.rotation.y = s > 0 ? 0 : Math.PI; corpo.add(p) }
    } else if (fila === 'tavola') {
      this.foglio = prendiFoglio(id, l); mat.map = this.foglio.t; const F = formaTavola(id), D = TAVOLE[id]; this.alto = F.avanti + F.dietro; this.largo = 0.34; const p = new THREE.Group(); p.add(maglia(una(`${id},${l}`, () => geometriaAttrezzo(id, l))))
      for (const i of [0, 1]) { const s = i ? 1 : -1, a = maglia(una(`a${s},${id},${l}`, () => attaccoTavola(s, l, D.c1, D.c2, F.alto < 0.01))); a.position.set(0, F.alto * 1.025, s * PASSO); a.rotation.y = -(90 - ATTACCHI[i]) * R; p.add(a) }
      p.rotation.x = P2; p.position.y = F.dietro; corpo.add(p)
    } else { // gli scarponi: il paio, leggermente aperto
      this.matS ??= materiaAttrezzi(null, { neve: 0, consumo: 0.2, scritte: true }); this.matS.userData.U.uScritte.value = foglioScarpone(id); this.matS.userData.U.uPieghe.value = 0.12; this.matS.userData.U.uSnodo.value.set(0.186, 0.048, fila === 'morbidi' ? 0 : 1); this.alto = 0.36; this.largo = 0.47
      for (const s of [-1, 1]) { const o = new Scarpa(s, this.matS, fila === 'morbidi'); o.forma(id, l, false); o.position.set(s * 0.09, 0, s * 0.02); o.rotation.y = -s * 0.2; corpo.add(o); o.ganci(1) }
    }
    if (vecchio) lasciaFoglio(vecchio); this.g.add(corpo); this.scena.salta = true
  }
  /** Ogni fotogramma, dall'armadio di scena.js. Torna false quando si guarda lo sciatore. */
  passo(x, z, dt) {
    const S = this.scena, su = this.acceso && !this.addosso && this.corpo; this.g.visible = !!su; S.tu.gruppo.visible = !su; if (!su) return false
    if (this.g.parent !== S.s) S.s.add(this.g)
    const L = S.verticale, w = innerWidth, h = innerHeight, y = S.mondo.altezza(x, z), lungo = this.alto > 0.6; this.t += dt
    this.ferma = Math.max(0, this.ferma - dt); this.vel += ((this.calmo ? 0 : this.ferma ? 0 : 0.5) - this.vel) * (1 - Math.exp(-dt * 2.2)); this.gira += this.vel * dt; if (!this.ferma && this.lungo !== null && this.t > 1) { this.lungo = null; this.t = 5.2 }
    this.corpo.rotation.y = this.gira; this.corpo.position.set(0, 0, 0); this.g.position.set(x, y + 0.05 + 0.012 * Math.sin(this.t * 1.4), z)
    if (this.fila === 'scarponi') { const q = 1 - liscio(limita((this.t - 1.1) / 0.45, 0, 1)); this.corpo.children.forEach((o, i) => o.ganci?.(i ? 1 - liscio(limita((this.t - 1.7) / 0.45, 0, 1)) : q)) } // i ganci si chiudono, uno scarpone alla volta
    // prima tutto intero, poi la camera ci va vicino e lo percorre dalla punta alla coda
    const giro = this.t % 17, vicino = !lungo ? 0 : this.lungo !== null ? 1 : this.calmo ? 0 : liscio(limita((giro - 2.2) / 1.6, 0, 1)) * (1 - liscio(limita((giro - 14.6) / 1.6, 0, 1))), u = this.lungo ?? Math.cos(limita((giro - 3) / 11.4, 0, 1) * Math.PI)
    this.dove = u; const foglio = document.getElementById('mioFoglio'), libero = L ? foglio.offsetTop / h : 1, fine = L ? w : w - foglio.offsetWidth, ul = this.el.children[1], inizio = (this.el.offsetLeft + (ul?.offsetWidth ?? 0)) * (lungo ? 1 : 0.55), spazio = (fine - inizio) / w, // il pezzo sta fra le tacche e il bordo
      tg = Math.tan(S.c.fov * R / 2), asp = w / h
    const D0 = Math.max(this.alto / (2 * tg * libero * 0.8), this.largo / (2 * tg * asp * spazio * 0.86)), D1 = Math.max(0.62, this.largo / (2 * tg * asp * spazio * 0.92)), D = D0 + (D1 - D0) * vicino
    const meta = this.alto / 2, q = meta + u * (meta - 0.16) * vicino, alza = lungo ? 0.1 + 0.14 * (1 - vicino) : 0.3, a = 0.55
    S.inquadra(V(x + Math.sin(a) * D * Math.cos(alza), y + 0.05 + q + D * Math.sin(alza), z - Math.cos(a) * D * Math.cos(alza)), V(x, y + 0.05 + q, z), dt, 7, 0)
    S.c.setViewOffset(w, h, w / 2 - (inizio + fine) / 2, h * (1 - libero) / 2, w, h)
    return true
  }
}
