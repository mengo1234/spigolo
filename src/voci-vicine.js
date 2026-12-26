// Due persone davvero presenti sulla pista o in terrazza si scambiano una battuta.
// Le posizioni sono in metri nel mondo, il lato è quello della camera.
import { legaBocca } from './labbra-voce.js'

const distanza = (a,b) => Math.hypot(a.x - b.x, a.z - b.z)
const libero = n => !(n.giu > 0) && !n.azione && !(n.parla > 0)
const fermo = n => n.vivo && libero(n) && n.stato === 'fermo' && !n.bimbo && n.ruolo !== 'allievo' && n.ruolo !== 'maestro'
const ospite = p => p.rif?.stato === 'festa' && !p.spec?.bambino && !p.d?.recita && ['sta','parla','mangia','beve','brinda','ride'].includes(p.d?.fa)
export function coppia(S) {
  const d = S.d
  let a, b, timbri, min = 24, zona = 'pista'
  function cerca(lista, filtra, posizione) {
    let vicino, primo, r = min
    for (const q of lista) {
      if (!filtra(q)) continue
      const p = posizione(q), l = distanza(p, d)
      if (l < r) { vicino = p; primo = q; r = l }
    }
    if (!vicino) return false
    let altro, secondo, spazio = 5
    for (const q of lista) {
      if (!filtra(q)) continue
      const p = posizione(q), l = distanza(p, vicino)
      if (l > .45 && l < spazio) { spazio = l; altro = p; secondo = q }
    }
    if (!altro) return false
    const voce = q => {
      const tipo = q.spec ?? q.stoffa
      return tipo ? tipo.donna ? 'F' : 'M' : ''
    }
    timbri = voce(primo) + voce(secondo)
    a = vicino; b = altro; min = r
    return true
  }
  for (const q of S.R?.extra?.festa?.posti ?? []) {
    const g = q.scena?.gruppo
    if (g?.pronto && !g.spaventati && distanza(q,d) < 38 && cerca(g.gente, ospite, p => p.rif)) zona = 'terrazza'
  }
  if (!a) cerca(S.gente?.lista ?? [], fermo, n => n)
  return a ? { a, b, zona, timbri } : null
}

export function proiezione(p, d, camera) {
  const r = distanza(p, d), e = camera.matrixWorld.elements
  const dx = p.x - camera.position.x, dz = p.z - camera.position.z
  const lato = (dx * e[0] + dz * e[2]) / Math.max(1, Math.hypot(dx,dz))
  const dietro = dx * e[8] + dz * e[10] > 0
  const vicino = Math.max(0, 1 - r / 30)
  return { r, pan: Math.max(-1,Math.min(1,lato)) * .88, volume: .62 * vicino ** 1.65, taglio: 700 + (dietro ? 3400 : 9200) * vicino ** 2 }
}

export class VociVicine {
  constructor(incisioni, scene, coppie = {}, frasi = {}) {
    this.frasi = frasi
    this.coppie = coppie
    this.banca = incisioni
    this.scene = scene
    this.ultime = new Map()
    this.ritardo = 0
  }

  // Un fumetto vive solo per pochi secondi. Se la voce arriva tardi si
  // scarta, altrimenti il passante parlerebbe quando è già lontano.
  fumetto(p, testo) {
    const agente = !!p.preso
    if (!agente && (p.bimbo || p.ruolo === 'allievo' || p.giu > 0)) return
    const ruolo = agente ? 'agente' : p.ruolo === 'maestro' ? 'istruttore' : p.stoffa?.donna ? 'pista-F' : 'pista-M'
    const chiave = ruolo + '/' + testo
    const taglio = this.frasi[chiave]?.[0]
    if (!taglio || this.ultimoTesto === testo) return
    if (!agente && (this.inVoce || this.risposta || this.avviso?.agente || this.silenzio > this.banca.suono.c.currentTime)) return
    this.avviso = { p, testo, taglio, ruolo, agente, scade:this.banca.suono.c.currentTime + .65 }
  }

  ferma() {
    this.avviso = null
    this.inVoce?.stacca?.()
    this.inVoce?.fonte.ferma()
    this.inVoce = this.risposta = null
  }

  passo(S, camera, dt, occupato) {
    const X = S.R?.extra
    const caccia = X?.azione?.carabinieri?.caccia?.stelle
    if (occupato || !S.giro || S.giro.salita || S.passi || S.fermati || S.d.caduta || X?.gare?.attiva || X?.gare?.griglia || X?.vivi?.H?.dialogo || (caccia && !this.avviso?.agente && !this.inVoce?.agente)) {
      this.ferma(); this.ritardo = 1.2
      return
    }
    const c = this.banca.suono.c
    if (this.avviso?.agente && this.inVoce && !this.inVoce.agente) {
      const salva = this.avviso
      this.ferma()
      this.avviso = salva
    }
    if (this.inVoce) {
      const { p, fonte, filtro, stereo, r, fumetto, agente } = this.inVoce
      const q = proiezione(p, S.d, camera)
      if (q.r >= 30 || (fumetto ? !(p.parla > 0) || agente !== !!p.preso : !libero(p)) || p.vivo === false) return this.ferma()
      const t = c.currentTime
      stereo.pan?.setTargetAtTime(q.pan, t, .045)
      filtro.frequency.setTargetAtTime(q.taglio, t, .08)
      fonte.gain.gain.setTargetAtTime(q.volume, t, .055)
      const velocita = (r - q.r) / Math.max(.01, dt)
      fonte.s.playbackRate.setTargetAtTime(1 + Math.max(-.045, Math.min(.045, velocita / 343)), t, .09)
      this.inVoce.r = q.r
      return
    }
    if (this.avviso) {
      const avviso = this.avviso
      const {p, testo, taglio, ruolo, agente, scade} = avviso
      this.avviso = null
      if (c.currentTime > scade || p.vivo === false || !(p.parla > 0) || distanza(p,S.d) >= 26 || agente !== !!p.preso) return
      if (!this.banca.pronte.has(taglio[0])) {
        this.avviso = avviso
        if (!avviso.attesa) {
          avviso.attesa = true
          this.banca.carica(taglio[0]).then(b => {
            if (!b && this.avviso === avviso) this.avviso = null
          })
        }
        return
      }
      this.silenzio = c.currentTime + 4
      this.ultimoTesto = testo
      this.risposta = null
      this.dici(p, taglio, S.d, camera)
      Object.assign(this.inVoce,{fumetto:true,agente})
      this.ritardo = 3
      if (ruolo === 'istruttore') {
        const allievi = S.gente?.allievi?.filter(n=>n.vivo && libero(n) && n.capo === p && distanza(n,S.d)<21)
        if (allievi?.length) {
          const b = allievi[Math.floor(Math.random()*allievi.length)]
          const lista = this.frasi['allievo/'+(b.i%4)]
          if (lista) {
            const taglio = lista.find(t=>t!==this.ultimaRisposta)
            this.risposta = { b, taglio }
            this.ultimaRisposta = taglio
          }
        }
      }
      return
    }
    if ((this.ritardo -= dt) > 0) return
    this.ritardo = .35
    if (this.risposta) {
      const { b, taglio } = this.risposta
      this.risposta = null
      if (distanza(b,S.d) < 26 && libero(b) && b.vivo !== false) this.dici(b, taglio, S.d, camera)
      this.ritardo = 5 + Math.random() * 6
      return
    }
    const vicini = coppia(S)
    if (!vicini) return
    const { a, b, zona, timbri } = vicini
    if (!this.banca.pronte.has(zona)) {
      if (!this.banca.inCorso.has(zona) && !(this.riprova?.[zona] > c.currentTime)) {
        this.riprova ??= {}
        this.riprova[zona] = c.currentTime + 30
        this.banca.carica(zona)
      }
      return
    }
    const lista = this.scene[zona]
    const precedenti = this.ultime.get(zona) ?? []
    const ruoli = this.coppie[zona]
    const abbinati = ruoli && timbri.length === 2
    const inversi = timbri.split('').reverse().join('')
    const possibili = lista.filter((x,i) => !precedenti.includes(x) && (!abbinati || ruoli[i] === timbri || ruoli[i] === inversi))
    if (!possibili.length) return
    const scena = possibili[Math.floor(Math.random() * possibili.length)]
    const scambia = abbinati && ruoli[lista.indexOf(scena)] !== timbri
    this.ultime.set(zona, [scena,...precedenti].slice(0, Math.min(3, lista.length-1)))
    this.dici(scambia ? b : a, scena[0], S.d, camera)
    this.risposta = { b: scambia ? a : b, taglio: scena[1] }
  }

  dici(p, taglio, d, camera) {
    const { c, fine } = this.banca.suono, q = proiezione(p,d,camera)
    const fonte = this.banca.crea(taglio)
    const filtro = c.createBiquadFilter(), stereo = c.createStereoPanner?.() ?? c.createGain()
    filtro.type = 'lowpass'; filtro.frequency.value = q.taglio
    if (stereo.pan) stereo.pan.value = q.pan
    fonte.gain.gain.value = q.volume
    fonte.gain.connect(filtro).connect(stereo).connect(fine)
    const stacca = legaBocca(p, c, fonte.s.buffer, taglio)
    this.inVoce = { fonte, p, filtro, stereo, r:q.r, stacca }
    fonte.parti(() => {
      stacca?.()
      filtro.disconnect(); stereo.disconnect()
      if (this.inVoce?.fonte === fonte) { this.inVoce = null; if (this.risposta) this.ritardo = .19 + Math.random() * .23 }
    })
  }
}
