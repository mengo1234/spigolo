// I lupi si muovono insieme: arrivano al coperto degli alberi, si allargano, ti girano attorno sempre più stretti, e se devono attaccano
// uno dopo l'altro. Il finale li comanda da fuori; quando fai fuori pista a lungo, invece, ti seguono e basta.
import { giro, limita } from './animali-corpo.js'
import { vivo } from './vivo.js'

export class Branco {
  constructor(animali, { x, z, quanti = 5, modo = 'accosta', guidato = false, da = 54 }) {
    this.A = animali; this.x = x; this.z = z; this.quanti = quanti; this.da = da; this.modo = modo; this.guidato = guidato; this.lupi = []; this.t = 0; this.tempo = 0; this.addosso = 0; this.raggio = modo === 'segue' ? 46 : 13; this.verso = Math.random() < 0.5 ? 1 : -1; this.guardaAvanti = false
    animali.branchi.push(this); this.nasci()
  }
  /** Compaiono dove gli alberi li nascondono, tutti dalla stessa parte. */
  nasci() {
    const { A, x, z } = this, muri = this.guidato && A.mondo.barriere; if (this.lupi.length || !A.disegno.specie.has('lupo')) return
    let meglio = -9, a0 = 0; for (let i = 0; i < 20; i++) { const a = i * 0.314, L = this.da + 4, u = x + Math.sin(a) * L, w = z + Math.cos(a) * L, c = A.mondo.coperto(u, w), p = (A.sgombro(u, w, 5) ? 1 : 0) + 1.4 * Math.max(0, c) - Math.abs(A.mondo.grezza(u, w) - A.mondo.grezza(x, z)) / L * 0.8 + 0.2 * Math.random() - (muri && muri.tocca(x,z,u,w) ? 4 : 0); if (p > meglio) { meglio = p; a0 = a } }
    for (let i = 0; i < this.quanti; i++) {
      let u = x, w = z; for (let k = 0; k < 14; k++) { const a = a0 + (i - (this.quanti - 1) / 2) * 0.12 + (Math.random() - 0.5) * 0.12 * k, r = this.da + 5 * (i % 3) + k * 1.5; u = x + Math.sin(a) * r; w = z + Math.cos(a) * r; if (A.sgombro(u, w, 3) && !A.mondo.urto(u, w) && !(muri && muri.tocca(x,z,u,w))) break }
      const b = A.nuovo('lupo', u, w, Math.random, null); b.branco = this; b.i = i; b.stato = 'branco'; b.k = b.C.k = i ? 0.94 + 0.1 * Math.random() : 1.08; b.rotta = b.verso = Math.atan2(x - u, z - w); b.C.posa(u, w, b.rotta); b.ang = Math.atan2(u - x, w - z); b.pausa = Math.random() * 2; this.lupi.push(b); A.vivi.push(b)
    }
    const b = this.lupi[0]; if (b) { this.ulula = 0.6; vivo.manda('paura', { x: b.x, z: b.z, r: 70, perche: 'lupi', da: A }) }
  }
  corre(x, z) { this.x = x; this.z = z }
  attacca() { if (this.modo !== 'attacca') { this.modo = 'attacca'; this.t = 0; for (const b of this.lupi) b.parte = b.i * 0.75 + 0.4 * Math.random() } }
  via() { this.modo = 'via'; this.t = 0; for (const b of this.lupi) b.presto = 0 }
  togli() { const { A } = this; for (const b of this.lupi) { const i = A.vivi.indexOf(b); if (i >= 0) A.vivi.splice(i, 1) } this.lupi.length = 0; const i = A.branchi.indexOf(this); if (i >= 0) A.branchi.splice(i, 1) }
  sente(perche, d) { if (perche === 'lupi') return; if (this.guidato) { for (const b of this.lupi) if (b.stato !== 'addosso') b.esita = 0.8 + Math.random() } else if (d < 250) this.via() }
  /** Un passo comandato da fuori: anche se il resto del mondo è fermo (il finale è un film). */
  passo(dt) {
    dt = Math.min(dt, 0.1); this.t += dt; this.tempo += dt; if (!this.lupi.length) this.nasci()
    const { A } = this, vivi = this.lupi.filter((b) => b.vivo).length
    if (this.ulula > 0 && (this.ulula -= dt) <= 0) {
      const b = this.lupi[0]
      if (b?.vivo && (this.guidato || !['via','attacca'].includes(this.modo))) {
        b.canta = 3.6
        b.voceInAttesa = !this.guidato
        if (this.guidato) this.canto(b)
      }
      this.ulula = this.modo === 'segue' ? 22 + 20 * Math.random() : 0
    }
    if (this.modo === 'accosta' && vivi && this.lupi.every((b) => !b.vivo || Math.hypot(b.x - this.x, b.z - this.z) < this.raggio + 6)) { this.modo = 'gira'; this.t = 0 }
    if (this.modo === 'gira') this.raggio = Math.max(6.5, this.raggio - dt * 0.30)
    this.addosso = 0; for (const b of this.lupi) if (b.stato === 'addosso') this.addosso++
    if (this.modo === 'via' && (this.t > 25 || this.lupi.every((b) => b.D > 150))) return this.togli()
    if (this.guidato) { for (const b of this.lupi) { A.uno(b, dt); this.stretta?.avvicina(b) } }
  }
  canto(b) {
    const A = this.A, d = Math.hypot(b.x - A.me.x, b.z - A.me.z), altro = this.lupi[1]
    A.voci.ululato(d, A.lato(b.x, b.z))
    if (altro?.vivo) A.voci.ululato(d + 40, A.lato(altro.x, altro.z), 1.16, 1.3)
  }
  pensa(b,dt) {
    this.intenzione(b,dt)
    // I tronchi sono già gestiti da Animali.cammina. Nel finale anche le
    // reti restano in piedi. Costeggiale dal lato che riporta al gruppo.
    const muri=this.guidato && this.A.mondo.barriere
    if(!muri || !(b.v || b.vuole)) return
    const L=.85+b.v*.24, sx=Math.sin(b.rotta), sz=Math.cos(b.rotta)
    const q=muri.tocca(b.x,b.z,b.x+sx*L,b.z+sz*L)
    if(!q)return
    const {nx,nz}=q, lato=Math.sign((b.gx-b.x)*nz-(b.gz-b.z)*nx)||1
    b.verso=Math.atan2(nz*lato+nx*.36,-nx*lato+nz*.36)
    const v=Math.max(0,(L*q.tempo-.1)/Math.max(.32,dt))
    b.v=Math.min(b.v,v); b.vuole=Math.min(b.vuole,v); b.girati=true
  }
  intenzione(b, dt) {
    const { A } = this, S = b.S, C = b.C, ex = this.x - b.x, ez = this.z - b.z, D = Math.hypot(ex, ez), h = Math.atan2(ex, ez); b.gx = this.x; b.gz = this.z; b.stato = b.stato === 'addosso' ? 'addosso' : 'branco'; let basso = 0, bocca = 0, ringhio = 0, agguato = 0
    if (!this.guidato && (this.modo === 'via' || this.modo === 'attacca' || b.esita > 0)) b.canta = 0
    if (b.canta > 0) {
      b.vuole = 0
      // Prima pianta le zampe, poi alza il muso e dà voce.
      const pronto = this.guidato || (b.v < .35 && C.piedi.filter(p => !p.su).length >= 3)
      if (pronto || !b.voceInAttesa) {
        C.ulula += ((b.canta > .5 ? 1 : 0) - C.ulula) * (this.guidato ? Math.min(1, dt * 3) : 1 - Math.exp(-dt * 4))
        if (b.voceInAttesa && C.ulula > .48) {
          b.voceInAttesa = false
          this.canto(b)
        }
        if (!b.voceInAttesa) b.canta -= dt
      }
      return
    }
    C.ulula *= Math.exp(-dt * 4)
    if (b.esita > 0) { b.esita -= dt; b.verso = h + 2.4 * (b.i & 1 ? 1 : -1); b.vuole = 5; return }
    if (this.modo === 'via') { b.vuole = S.corre * 0.7; if ((b.presto ?? 0) <= 0) { b.presto = 0.3; A.scegli(b, A.me.x, A.me.z) } return }
    if (this.modo === 'attacca') {
      if (this.stretta?.insegui(this,b,dt)) return
      if (b.stato === 'addosso') { b.vuole = 0; b.verso = h; bocca = 0.7 + 0.3 * Math.sin(A.t * 11 + b.i); ringhio = 1; basso = 0.35; C.scodinzola = 0; C.gYaw = 0.35 * Math.sin(A.t * 13 + b.i * 2); if (D > (this.t > b.parte + 2.5 ? 5 : 2.6)) b.stato = 'branco' }
      else if (this.t > b.parte) { b.vuole = D > 7 ? S.corre : Math.max(6.5, D * 1.6); if (D < 4) b.verso = h; else if (b.presto <= 0) { b.presto = 0.15; this.punta(b, this.x, this.z) } bocca = 0.9; ringhio = 1; if (D < 3.2 && !b.balzo) { b.balzo = 0.42; A.voci.ringhio(b.D, A.lato(b.x, b.z)) } if (D < 0.95 + 0.25 * (b.i % 3) || (D < 4.6 && this.t > b.parte + 2.5)) { // o più vicino di così non si arriva: c'è un muro
        b.stato = 'addosso'; b.v = 0; b.vuole = 0 } } else { this.attorno(b, dt, D); bocca = 0.4; ringhio = agguato = 1 }
      if (b.balzo > 0) { b.balzo -= dt; b.andatura = 'balzi' }
    } else if (this.modo === 'gira') { // in cerchio, bassi e lenti; ogni tanto uno scopre i denti, il capobranco più spesso
      this.attorno(b, dt, D); basso = 0.30; agguato = 1; if (Math.sin(A.t * 0.7 + b.i * 2) > (b.i ? 0.3 : -0.2)) { ringhio = 1; bocca = 0.30 + 0.10 * Math.sin(A.t * 9 + b.i) } }
    else if (this.modo === 'segue') { // da lontano, fra gli alberi; se ti fermi si fermano a guardarti
      const a = Math.atan2(b.x - this.x, b.z - this.z), r = this.raggio + 5 * (b.i % 3); if (D > r + 6) { b.vuole = limita((D - r) * 0.35, 1.2, S.corre * 0.85); if ((b.presto ?? 0) <= 0) { b.presto = 0.3; this.punta(b, this.x + Math.sin(a) * r, this.z + Math.cos(a) * r) } } else if (D < r - 12) { b.vuole = 3; b.verso = a } else b.vuole = 0; if (!b.vuole) b.verso = h
    } else { // accosta: vengono avanti uniti, bassi, a scatti e soste, e si aprono a ventaglio nell'ultimo tratto
      const a = b.ang + giro(this.lupi[0].ang + (b.i - (this.quanti - 1) / 2) * (6.283 / this.quanti) - b.ang) * limita((this.da * 0.8 - D) / (this.da * 0.45), 0, 1), r = this.raggio + 1.5 * (b.i % 2); b.pausa -= dt; if (b.pausa < -2.2 - 0.5 * b.i % 1.4) b.pausa = 0.5 + 0.7 * Math.random()
      if (b.presto <= 0) { b.presto = 0.25; this.punta(b, this.x + Math.sin(a) * r, this.z + Math.cos(a) * r) } b.vuole = b.pausa > 0 && D < 45 && D > r + 4 ? 0 : D > 45 ? 6.5 : D > r + (this.t > 18 ? 2 : 6) ? 3 : 1.5; agguato = D < r + 9 ? 1 : 0; /* chi è rimasto indietro trotta */ basso = D < 40 ? 0.45 : 0
    }
    C.accucciato += (basso - C.accucciato) * Math.min(1, dt * 3); C.bocca += (bocca - C.bocca) * Math.min(1, dt * 8)
    C.ringhio += (ringhio - C.ringhio) * Math.min(1, dt * 6); C.agguato += (agguato * limita(2.6 - b.v, 0, 1) - C.agguato) * Math.min(1, dt * 3) // se deve correre si rialza
  }
  /** In cerchio attorno alla preda, ognuno al suo posto. */
  attorno(b, dt, D) {
    const n = this.lupi.length, a = this.lupi[0].ang0 ??= Math.atan2(this.lupi[0].x - this.x, this.lupi[0].z - this.z); if (b.i === 0) b.ang0 = a + this.verso * dt * 1.5 / Math.max(5, this.raggio) * 1.0
    const w = this.lupi[0].ang0 + b.i * 6.283 / n + this.verso * 0.35, tx = this.x + Math.sin(w) * this.raggio, tz = this.z + Math.cos(w) * this.raggio, l = Math.hypot(tx - b.x, tz - b.z); this.punta(b, tx, tz, D); b.vuole = limita(l * 0.7, 0.7, l > 5 ? 4.5 : 1.7)
  }
  /** Verso un punto, girando attorno alla preda e ai tronchi, senza calpestarsi. */
  punta(b, tx, tz) {
    let dx = tx - b.x, dz = tz - b.z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l
    if (this.modo !== 'attacca') { const ex = b.x - this.x, ez = b.z - this.z, D = Math.hypot(ex, ez) || 1, k = limita((this.raggio * 0.85 - D) / 3, 0, 2); dx += ex / D * k; dz += ez / D * k }
    for (const q of this.lupi) if (q !== b && q.vivo) { const ex = b.x - q.x, ez = b.z - q.z, d = Math.hypot(ex, ez); if (d < 2.6 && d > 0.01) { dx += ex / d * (2.6 - d) * 0.6; dz += ez / d * (2.6 - d) * 0.6 } }
    let a = Math.atan2(dx, dz); const M = this.A.mondo; if (M.urto(b.x + Math.sin(a) * 2.6, b.z + Math.cos(a) * 2.6)) a += M.urto(b.x + Math.sin(a + 0.7) * 2.6, b.z + Math.cos(a + 0.7) * 2.6) ? -0.8 : 0.8
    b.verso = a
  }
}
