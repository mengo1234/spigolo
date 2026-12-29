// Due persone davvero presenti sulla pista o in terrazza si scambiano una battuta.
// Le posizioni sono in metri nel mondo, il lato è quello della camera.
import { parlata } from './parlata.js'
import { legaBocca } from './labbra-voce.js'
import { registro, timbro, presaScena } from './profili-voci.js'
import { uscitaVoce, coperto } from './acustica-voci.js'
import { parlaOra } from './chi-parla.js'

// Punteggiatura finale delle incisioni ambientali, nello stesso ordine del copione.
const intonazione = {
  pista:'?!!!..?!!.?!?!!!.!?!!.?!.!?!',
  terrazza:'?!?!!??.!!?!!!?.?!.!?!?!?!?!',
}
const distanza = (a,b) => Math.hypot(a.x - b.x, a.z - b.z)
const parla = p => p.ruolo === 'festa' ? p.fum?.visible && p.fum.userData.fino > 0 : p.parla > 0
const libero = n => !(n.giu > 0) && !n.azione && !(n.parla > 0)
const serena = n => !n.guaio && !n.staccato && (n.classe?.stato === 'scende' || n.classe?.stato === 'parte') &&
  n.classe.maestro?.vivo && libero(n.classe.maestro) && !n.classe.allievi.some(p=>p.vivo && (p.giu || p.guaio || p.parla > 0))
// Sui falsopiani due compagni possono parlarsi anche procedendo piano.
// Non dipende dalla visibilità della maglia nella camera.
const ascoltabile = n => n.stato === 'fermo' || (n.stato === 'scia' && n.gruppo && n.vc >= 0 && n.vc < 4)
const fermo = n => n.vivo && libero(n) && ascoltabile(n) && !n.bimbo && n.ruolo !== 'allievo' && n.ruolo !== 'maestro'
const attivita = new Set(['sta','parla','mangia','beve','brinda','ride'])
const ospite = p => p.rif?.stato === 'festa' && !p.spec?.bambino && !p.rif.bambino && !p.d?.recita && !p.allarme &&
  attivita.has(p.d?.fa === 'siede' ? p.d.fa2 : p.d?.fa)
const voce = q => {
  const tipo = q.spec ?? q.stoffa
  return tipo ? tipo.donna ? 'F' : 'M' : ''
}

export function coppia(S) {
  const d = S.d, festa = S.R?.extra?.festa
  let scelta = null, min = 24
  function cerca(lista, filtra, gruppo) {
    // Solo i candidati a portata di voce, compresi quelli appena oltre il
    // limite che possono rispondere a una persona più vicina.
    const vicini = []
    for (const q of lista) {
      if (!filtra(q)) continue
      const p = gruppo ? q.rif : q, r = distanza(p, d)
      if (r < min + 5) vicini.push({p,q,r})
    }
    vicini.sort((a,b)=>a.r-b.r)
    for (const primo of vicini) {
      if (primo.r >= min) break
      let altro, spazio = 5
      for (const candidato of vicini) {
        if (primo === candidato) continue
        if (!gruppo && primo.q.gruppo !== candidato.q.gruppo && (primo.q.gruppo || candidato.q.gruppo)) continue
        const l = distanza(primo.p, candidato.p)
        if (l > .45 && l < spazio) { spazio = l; altro = candidato }
      }
      if (!altro) continue
      min = primo.r
      const timbri = voce(primo.q)+voce(altro.q)
      const identificati = timbri.length === 2 && (gruppo
        ? Number.isInteger(primo.q.seme) && Number.isInteger(altro.q.seme)
        : Number.isInteger(primo.p.i) && Number.isInteger(altro.p.i))
      scelta = { a:primo.p, b:altro.p, zona:gruppo?'terrazza':'pista', gruppo, timbri,
        parti:identificati ? [registro(primo.q),registro(altro.q)] : null }
      break
    }
  }
  // Persone comprende anche i tavoli dei rifugi senza un palco.
  function terrazza(g) {
    if (g?.pronto && !g.spaventati && !(g.visto > 48)) cerca(g.gente, ospite, g)
  }
  if (festa?.persone?.gruppi) {
    for (const g of festa.persone.gruppi) terrazza(g)
  } else {
    for (const q of festa?.posti ?? []) if (distanza(q,d) < 38) terrazza(q.scena?.gruppo)
  }
  if (!scelta) cerca(S.gente?.lista ?? [], fermo)
  return scelta
}

function disponibile(p, gruppo) {
  return gruppo ? gruppo.pronto && !gruppo.spaventati && p.stato === 'festa' : fermo(p)
}

export function proiezione(p, d, camera) {
  const r = distanza(p, d), e = camera.matrixWorld.elements
  const dx = p.x - camera.position.x, dz = p.z - camera.position.z
  const lato = (dx * e[0] + dz * e[2]) / Math.max(1, Math.hypot(dx,dz))
  // Il padiglione dell'orecchio attenua le alte alle spalle. Si passa
  // gradualmente da davanti a dietro, senza spegnere le consonanti.
  const dietro = Math.max(0, Math.min(1, (dx * e[8] + dz * e[10]) / Math.max(1, Math.hypot(dx,dz))))
  const agente = !!p.preso || p.ruolo === 'pattuglia'
  const vicino = Math.max(0, 1 - r / (agente ? 35 : 30))
  return { r, pan: Math.max(-1,Math.min(1,lato)) * .88,
    volume: (agente ? .83 : .68) * vicino ** 1.28,
    taglio: 1650 + (9400 - 4650 * dietro) * vicino ** 1.35 }
}

// Il fumetto della festa è figlio della pedana e riporta coordinate locali.
// Si risale al commensale solo quando apre bocca, prima del test di distanza.
// Il riferimento mondiale segue il corpo anche mentre l'ospite si muove.
export function alTavolo(chi, festa) {
  const G = chi.fum?.parent
  if (!G) return chi
  const gruppo = festa?.persone?.gruppi?.find(g=>g.G===G) ??
    festa?.posti?.find(q=>q.scena?.G===G)?.scena.gruppo
  let vicino, minimo = .36
  for (const p of gruppo?.gente ?? []) {
    const d = distanza(chi,p.corpo)
    if (d < minimo) { vicino = p; minimo = d }
  }
  if (vicino) {
    const {rif,spec} = vicino
    return { ruolo:'festa', persona:vicino, fum:chi.fum, id:rif.id, stoffa:spec, parlante:rif,
      profiloVoce:Number.isInteger(vicino.seme) ? registro(vicino) : registro(rif),
      get vivo() { return rif.stato==='festa' && !rif.bambino && !spec.bambino },
      get x() { return rif.x }, get z() { return rif.z } }
  }
  // Anche il richiamo del palco, privo di personaggio, viene dal suo punto.
  const e = G.matrixWorld?.elements
  if (!e) return chi
  return { ...chi, x:chi.x*e[0] + chi.z*e[8] + e[12], z:chi.x*e[2] + chi.z*e[10] + e[14] }
}

function battuta(frasi, p, testo, ruolo) {
  const lato = p.stoffa?.donna ? 'F' : 'M'
  if (ruolo === 'festa' && p.stoffa) {
    const altra = frasi['tavolo-' + timbro('terrazza',lato,registro(p)) + '/' + testo]?.[0]
    if (altra) return altra
  }
  if (ruolo === 'agente' && p.servizio) {
    const timbro = registro(p) % 2 ? 'M4' : 'M3'
    const altra = frasi['servizio-' + timbro + '/' + testo]?.[0]
    if (altra) return altra
  }
  if (ruolo === 'pista-' + lato && registro(p) % 2) {
    const altra = frasi['compagno-' + lato + '/' + testo]?.[0]
    if (altra) return altra
  }
  const lista = frasi[ruolo + '/' + testo] ??
    (ruolo === 'agente' || ruolo === 'istruttore' ? frasi['pista-' + lato + '/' + testo] : null)
  return lista?.[lista[0]?.[0] === 'ordini-est-ovest' ? registro(p) % lista.length : 0]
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
    const agente = !!p.preso || p.ruolo === 'pattuglia'
    const ruolo = agente ? 'agente' : p.ruolo === 'festa' ? 'festa' :
      p.bimbo || p.ruolo === 'allievo' ? 'scuola' : p.ruolo === 'maestro' ? 'istruttore' : p.stoffa?.donna ? 'pista-F' : 'pista-M'
    const taglio = battuta(this.frasi, p, testo, ruolo), ora = this.banca.suono.c.currentTime
    if (!taglio || (this.ultimoTesto === testo && this.silenzio > ora)) return
    const segue = this.prossima
    const replica = segue?.n === p && segue.testo === testo && ora < segue.fino
    if (this.inVoce?.allegria || this.inVoce?.scambio || this.risposta?.scambio) this.ferma()
    if (!agente && (this.avviso?.agente || this.risposta || !replica && (this.inVoce || this.silenzio > ora))) return
    this.avviso = { p, testo, taglio, ruolo, agente, replica, scade:ora + .65 }
  }

  // Una risata nasce nella fila che sta sciando. Un bambino caduto o in
  // difficoltà, una spiegazione e un allarme fermano la classe intera.
  allegria(S, camera) {
    const t = this.banca.suono.c.currentTime
    const festa = S.R?.extra?.festa
    if (parlata.allarme > 0 || parlata.zitti > 0 || festa?.tace > 0 || t < this.silenzio) return false
    const palco = this.tifo && this.tifo.fino >= t && festa?.posti?.find(q=>q.nome===this.tifo.nome && distanza(q,S.d)<22)
    let p = palco || null, r = 19
    if (!p && !(t < this.prossimaRisata)) {
      for (const n of S.gente?.lista ?? []) {
        if (!n.bimbo || n.ruolo !== 'allievo' || !n.vivo || !libero(n) || !serena(n)) continue
        const l = distanza(n, S.d)
        if (l < r) { p = n; r = l }
      }
    }
    if (!p) return false
    if (!this.banca.pronte.has('allegri26')) {
      if (!(t < this.ritentaFesta)) {
        this.ritentaFesta = t+12
        this.banca.carica('allegri26')
      }
      return false
    }
    let i = 3
    if (!palco) {
      const scelte = (p.classe.stato === 'parte' || p.vc > 5 ? [0,1,2] : [0,1]).filter(x=>x!==this.ultimaRisata)
      this.ultimaRisata = i = scelte[Math.floor(Math.random()*scelte.length)]
      this.prossimaRisata = t + 16 + Math.random()*14
    } else this.tifo = null
    if (!this.dici(p,['allegri26',i*1.7,[1.44,1.35,1.53,.91][i]],S.d,camera)) return false
    this.inVoce.allegria = true
    this.inVoce.scuola = !palco
    this.ritardo = 3.5
    return true
  }

  ferma() {
    this.preparata = null
    this.prossima = null
    this.tifo = null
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
    if (this.inVoce?.fumetto && !this.inVoce.agente &&
        (this.avviso?.replica || this.prossima && !parla(this.inVoce.p))) {
      // La battuta lunga può finire dopo il fumetto. Sfuma solo chi ha
      // appena parlato, senza cancellare la replica della sua compagnia.
      this.inVoce.stacca?.()
      this.inVoce.fonte.ferma()
      this.inVoce = null
    }
    if (this.avviso?.agente && this.inVoce && !this.inVoce.agente) {
      const salva = this.avviso
      this.ferma()
      this.avviso = salva
    }
    if (this.inVoce) {
      const { p, fonte, filtro, stereo, r, fumetto, agente } = this.inVoce
      const q = proiezione(p, S.d, camera)
      if (this.inVoce.allegria && (parlata.allarme > 0 || parlata.zitti > 0 || X?.festa?.tace > 0 ||
          this.inVoce.scuola && !serena(p))) return this.ferma()
      if (this.inVoce.scambio && !disponibile(p,this.inVoce.gruppo)) return this.ferma()
      if (q.r >= (agente ? 35 : 30) || (fumetto ? !parla(p) || agente !== (!!p.preso || p.ruolo === 'pattuglia') : !libero(p)) || p.vivo === false) return this.ferma()
      const t = c.currentTime
      // un muro o una roccia in mezzo si controlla quattro volte al secondo
      if ((this.inVoce.guarda -= dt) <= 0) { this.inVoce.guarda = .25; this.inVoce.muro = coperto(S.d.mondo, p, S.d) }
      const muro = this.inVoce.muro
      stereo.pan?.setTargetAtTime(q.pan, t, .045)
      filtro.frequency.setTargetAtTime(q.taglio * (1 - .6*muro), t, .08)
      fonte.gain.gain.setTargetAtTime(q.volume * (1 - .38*muro), t, .055)
      const velocita = (r - q.r) / Math.max(.01, dt)
      fonte.s.playbackRate.setTargetAtTime(1 + Math.max(-.045, Math.min(.045, velocita / 343)), t, .09)
      this.inVoce.r = q.r
      return
    }
    if (this.avviso) {
      const avviso = this.avviso
      if (avviso.ruolo === 'festa' && !avviso.attesa) {
        avviso.p = alTavolo(avviso.p, X?.festa)
        avviso.taglio = battuta(this.frasi, avviso.p, avviso.testo, 'festa')
      }
      const {p, testo, taglio, ruolo, agente, scade} = avviso
      this.avviso = null
      if (c.currentTime > scade || p.vivo === false || !parla(p) || distanza(p,S.d) >= (agente ? 34 : 29) || agente !== (!!p.preso || p.ruolo === 'pattuglia')) return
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
      if (!this.dici(p, taglio, S.d, camera, testo)) return
      Object.assign(this.inVoce,{fumetto:true,agente})
      // gruppi-pista programma la replica a 2,4 s. È la stessa conversazione,
      // quindi non deve cadere nel silenzio di quattro secondi fra estranei.
      // Si prepara la traccia, ma si aspetta il fumetto effettivo per suonarla.
      const turno = p.gruppo?.battute?.[0]
      this.prossima = null
      if (turno?.testo && turno.n && turno.n !== p && turno.n.gruppo === p.gruppo) {
        this.prossima = { n:turno.n, testo:turno.testo, fino:c.currentTime + 3.5 }
        const ruolo = turno.n.bimbo ? 'scuola' : agente ? 'agente' : turno.n.stoffa?.donna ? 'pista-F' : 'pista-M'
        const taglio = battuta(this.frasi, turno.n, turno.testo, ruolo)
        if (taglio) this.banca.carica(taglio[0])
      }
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
            // L'allievo sta in un pacchetto suo: si prepara mentre parla il maestro.
            this.banca.carica(taglio[0])
          }
        }
      }
      return
    }
    if ((this.ritardo -= dt) > 0) return
    this.ritardo = .35
    if (this.risposta) {
      const { b, taglio, scambio, gruppo, parte, testo } = this.risposta
      this.risposta = null
      if (distanza(b,S.d) < 26 && libero(b) && b.vivo !== false && (!scambio || disponibile(b,gruppo))) {
        // Se il pacchetto non è arrivato in tempo, o è già uscito dalla memoria, non si risponde.
        if (this.dici(b, taglio, S.d, camera, testo, parte)) Object.assign(this.inVoce,{scambio,gruppo})
      }
      this.ritardo = 5 + Math.random() * 6
      return
    }
    if (this.allegria(S,camera)) return
    const vicini = coppia(S)
    if (!vicini) return
    const { a, b, zona, timbri, gruppo, parti } = vicini
    const lista = this.scene[zona]
    const precedenti = this.ultime.get(zona) ?? []
    const ruoli = this.coppie[zona]
    const abbinati = ruoli && timbri.length === 2
    const inversi = timbri.split('').reverse().join('')
    const possibili = lista.filter((x,i) => !precedenti.includes(x) && (!abbinati || ruoli[i] === timbri || ruoli[i] === inversi))
    if (!possibili.length) return
    const preparata = this.preparata
    const scena = preparata?.a === a && preparata.b === b ? preparata.scena :
      possibili[Math.floor(Math.random() * possibili.length)]
    const indice = lista.indexOf(scena), scambia = abbinati && ruoli[indice] !== timbri
    const primo = scambia ? 1 : 0, altro = 1 - primo
    const tagli = parti ? [
      presaScena(this.frasi,zona,indice*2,timbri[primo],parti[primo],scena[0]),
      presaScena(this.frasi,zona,indice*2+1,timbri[altro],parti[altro],scena[1]),
    ] : scena
    // Si aspetta la medesima coppia di battute. Nessun nuovo sorteggio
    // durante il download, nessuna risposta assegnata a un altro timbro.
    let pronta = true
    for (const [nome] of tagli) {
      if (this.banca.pronte.has(nome)) continue
      pronta = false
      if (!this.banca.inCorso.has(nome) && !(this.riprova?.[nome] > c.currentTime)) {
        this.riprova ??= {}
        this.riprova[nome] = c.currentTime + 30
        this.banca.carica(nome)
      }
    }
    if (!pronta) { this.preparata = {a,b,scena}; return }
    this.preparata = null
    this.ultime.set(zona, [scena,...precedenti].slice(0, Math.min(3, lista.length-1)))
    const segni = intonazione[zona]
    if (!this.dici(scambia ? b : a, tagli[0], S.d, camera, segni[indice*2], parti?.[primo])) return
    Object.assign(this.inVoce,{scambio:true,gruppo})
    this.risposta = { b: scambia ? a : b, taglio: tagli[1], scambio:true, gruppo,
      parte:parti?.[altro], testo:segni[indice*2+1] }
  }

  // Falso se la traccia non è in memoria: resta zitto, il gioco va avanti.
  dici(p, taglio, d, camera, testo = '', profilo) {
    const parte = taglio[0] === 'allegri26' ? undefined : profilo ?? registro(p)
    const fonte = this.banca.crea(taglio, parte, testo)
    if (!fonte) return false
    const { c } = this.banca.suono, q = proiezione(p,d,camera), muro = coperto(d.mondo, p, d)
    const fine = uscitaVoce(this.banca.suono, p.stato === 'festa' || p.ruolo === 'festa' ? 'rifugio' : 'valle')
    const filtro = c.createBiquadFilter(), stereo = c.createStereoPanner?.() ?? c.createGain()
    filtro.type = 'lowpass'; filtro.frequency.value = q.taglio * (1 - .6*muro)
    if (stereo.pan) stereo.pan.value = q.pan
    fonte.gain.gain.value = q.volume * (1 - .38*muro)
    fonte.gain.connect(filtro).connect(stereo).connect(fine)
    const stacca = legaBocca(p.parlante ?? p, c, fonte.s.buffer, fonte.taglio ?? taglio, undefined, fonte.ritmo)
    this.inVoce = { fonte, p, filtro, stereo, r:q.r, stacca, muro, guarda:.25 }
    // da vicino la musica fa posto; una chiacchiera lontana resta sullo sfondo
    if (q.r < 14) parlaOra(this.banca.suono, fonte, true)
    fonte.parti(() => {
      parlaOra(this.banca.suono, fonte, false)
      stacca?.()
      filtro.disconnect(); stereo.disconnect()
      if (this.inVoce?.fonte === fonte) { this.inVoce = null; if (this.risposta) this.ritardo = .19 + Math.random() * .23 }
    })
    return true
  }
}
