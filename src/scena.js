// Regia 3D: mondo, sciatori, camera, qualità adattiva.
import { ultimo } from './ultimo-in-fila.js'
import { Guardia } from './guardia.js'
import { CODA, primaLaTesta } from './visi-vicini.js'
import { AvvioIphone } from './avvio-iphone.js'
import { Anticipo } from './anticipo.js'
import { orlaCorpo } from './controluce.js'
import { corpoFrena } from './corpo-frena.js'
import { corica, posaCaduta } from './caduta.js'
import { ruzzolaTavola } from './tavola-cade.js'
import { posaMale, soffri } from './male.js'
import { cascoVia } from './casco-via.js'
import { cameraA } from './atterraggio.js'
import { giraTuffo, inquadraTuffo, posaTuffo, vediChiCade } from './tuffo.js'
import { giraTrick, posaTrick } from './trick.js'
import * as THREE from 'three'
import { VISTA } from './ordine-triangoli.js'
import { LUCE, senzaPiede } from './luce.js'
import { Finitura } from './finitura.js'
import { nitide } from './aspetto.js'
import { Mondo, centro, SOLE } from './mondo.js'
import { Effetti } from './effetti.js'
import { Tracce } from './tracce.js'
import { primaDelCoperchio } from './solchi.js'
import { Scie } from './scie.js'
import { GRANELLO, NUVOLA } from './spruzzi.js'
import { Meteo, velo } from './meteo.js'
import { Sciatore, posaIdeale } from './sciatore.js'
import { limita } from './corpo.js'
import { equilibra } from './vita.js'
import { gira, guarda, lascia, raccorda } from './salita.js'
import { inStacco } from './stacco.js'
import { Anima } from './anima.js'
import { Nitidezza } from './nitidezza.js'
import { comune, SCHEDA } from './persone-corpo.js'
import { rilievoMuri, risaliMuri } from './disegni.js'
import { StoffeTelefono } from './stoffe-telefono.js'
import { COPIA, unaCopia } from './una-copia.js'
import { daTenere } from './tu-elenchi-dati.js'
import { bordiPC } from './bordi-rgb.js'
import { primoVertice } from './primo-vertice.js'
import { ricorda } from './memoria-gl.js'
import { ombreNude } from './ombre-nude.js'
import { OmbreMagre } from './ombre-magre.js'
import { senzaDomande } from './senza-domande.js'
import { disegnaMagri } from './magri.js'
import { Magazzino, posePiccole } from './magazzino.js'
import { Fusione, serve as serveFusione } from './fusione.js'
import { FATTORI, Respiro, misura } from './risoluzione.js'
import { qualita, metti, macchina, indovina, taccaDi, TACCHE, LIVELLI, Regolatore, Cronometro, calma, turno } from './qualita.js'
import { ritaglia } from './ombre-lontane.js'
import { grana } from './grana.js'
import { chiCompila } from './ombre.js'
import { regolaNatura } from './natura.js'
import { regolaPaesaggio } from './paesaggio-misure.js'
import { MISURE } from './misure.js'
import { apriSarto } from './sarto-fuori.js'
import { apriOfficina } from './officina.js'
import { folla } from './folla.js'

// Impianti e bordi pista: le misure del livello alto, che ogni livello allunga o accorcia.
const PIENE = { ...MISURE }, regolaMisure = (k) => { for (const n of ['piloniVicini', 'piloniLontani', 'cabineVicine', 'seggioleVicine', 'veicoliLontani', 'minuterie', 'figuranti', 'palineVicine', 'palineLontane', 'reti', 'corde', 'cartelloni', 'treccia', 'cannoni', 'guardrail', 'paramassi']) MISURE[n] = PIENE[n] * k; MISURE.veicoliVicini = Math.min(23, Math.round(PIENE.veicoliVicini * k)) }

const FILM = new THREE.Vector3()
const passate = (Q) => Q.ao || Q.bagliore || Q.raggi || Q.sfocato
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }

const respiro = (ms = 0) => new Promise((si) => setTimeout(si, ms))
import { bracciaTavola, armadio, casaTavola, inTavola, posaDi, sciaTavola, togliTavola, vetrina } from './tavola-scena.js'
export class Scena {
  /** scelta: { livello: 'auto' o il nome, tacca: quella dell'ultima volta su questo dispositivo, adagio: la si costruisce scorrendo `passi`, così la copertina resta viva } */
  constructor(tela, scelta = {}) {
    this.r = new THREE.WebGLRenderer({ canvas: tela, antialias: /android|iphone|ipad|mobile/i.test(navigator.userAgent), powerPreference: 'high-performance' }); ricorda(this.r); primoVertice(this.r); senzaDomande(this.r)
    this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFShadowMap
    this.r.toneMapping = THREE.CustomToneMapping; this.r.toneMappingExposure = 0.76
    this.r.debug.checkShaderErrors = import.meta.env.DEV // in produzione non si aspetta il compilatore per leggere errori che non ci sono
    this.macchina = macchina(this.r.getContext()); this.liscia = !this.r.getContextAttributes().antialias; // sul computer lo schermo non ha campioni suoi: quelli che servono li ha già la foto (src/finitura.js), qui erano 110 MB e una copia in più a ogni quadro
    bordiPC(this.r, this.macchina)
    if (!this.macchina.telefono) { unaCopia(this.r); COPIA.serve = () => daTenere(this.tu?.gruppo) } this.crono = new Cronometro(this.r.getContext()); this.regola = new Regolatore(); this.lavori = []; this.fusione = !this.macchina.telefono && serveFusione(this.r.getContext()) ? new Fusione(this.r) : null; this.guardia = new Guardia(this.r); if (!this.macchina.telefono) SCHEDA.guardia = this.guardia; ombreNude(this.r); disegnaMagri(this.r); this.magre = this.macchina.telefono ? new OmbreMagre(this.r) : null; if (this.macchina.telefono) posePiccole(this.r); this.magazzino = this.macchina.telefono ? new Magazzino(this.r, this.guardia) : null; this.stoffe = this.macchina.telefono ? new StoffeTelefono(this.guardia, [() => comune.rilievo, rilievoMuri]) : null; if (this.stoffe) this.r.domElement.addEventListener('webglcontextlost', risaliMuri); this.anticipo = this.macchina.telefono ? null : new Anticipo(this.r); this.finitura = new Finitura(this.r); this.nitida = new Nitidezza(this.r); this.respiro = new Respiro(); this.ingrandisce = scelta.ingrandisce ?? 'spento'; this.risoluzione = scelta.risoluzione ?? 0; this.chiaro = 1; this.campo = 0; this.qualita = qualita
    if (this.macchina.apple) this.iphone = new AvvioIphone(this.r, this.guardia)
    this.regola.tacca = scelta.tacca ?? indovina(this.macchina); metti(TACCHE[this.regola.tacca].nome)
    this.s = new THREE.Scene(); this.c = new THREE.PerspectiveCamera(52, 1, 0.2, 6000); this.c.userData.parole = () => this.ap /* da qui si leggono le parole della gente (fumetto.js), non dagli specchi */
    this.passi = this.nasce(scelta); if (!scelta.adagio) for (const _ of this.passi);
  }
  *nasce(scelta) {
    yield; this.mondo = new Mondo(this.s, this.r, true); for (const _ of this.mondo.passi) yield
    yield; this.tu = new Sciatore('tu'); yield; this.maestro = new Sciatore('maestro'); yield; this.s.add(this.tu.gruppo, this.maestro.gruppo); if (!this.macchina.telefono) this.guardia.mio = this.tu.gruppo
    this.fx = new Effetti(this.s, this.mondo, SOLE); this.meteo = new Meteo(this.s, SOLE, this.fx.sp, this.mondo, 640); this.trMa = new Tracce(this.s, this.mondo, SOLE, 420); this.velo = velo(); yield; this.giu = 0; this.giuV = 0
    this.modo = 'casa'; this.t = 0; this.scala = 1; this.media = 16
    this.pos = V(); this.mira = V(); this.gradi = 13; this.anima = new Anima(); this.salta = true; this.casa = 210; this.evid = { parte: null, f: 0 }
    this.scegli(scelta.livello ?? 'auto'); this.ingrandimento(this.ingrandisce); yield
    apriOfficina(); apriSarto(); chiCompila((o) => this.compila([o], this.scenaAp ?? this.s).then((l) => this.carica(l)))
    addEventListener('resize', () => { this.scala = this.finezza(); this.dimensiona() })
  }

  dimensiona() {
    const w = innerWidth, h = innerHeight
    const su = this.ingrandita; this.r.setPixelRatio(su ? this.finale() : this.scala); this.r.setSize(w, h, false); this.finitura.campioni = !su && this.scala > devicePixelRatio * 1.3 ? 2 : 4 // più fitto dello schermo: i bordi li pulisce già il monitor
    if (su) { const { x: W, y: H } = this.r.getDrawingBufferSize(LUCE.uSchermo.value); this.nitida.misura(Math.min(W, Math.round(w * this.scala)), Math.min(H, Math.round(h * this.scala)), W, H, qualita.livello !== 'leggera') } else this.nitida.libera()
    this.c.aspect = w / h; this.verticale = h > w; this.c.fov = this.verticale ? 62 : 48; this.c.updateProjectionMatrix(); this.salta = true
  }

  // ───────── Qualità (src/qualita.js decide, qui si applica)
  get conFinitura() { return !!passate(qualita.ora) }
  get nomeQualita() { return qualita.livello }
  misure() { const T = TACCHE[this.regola.tacca]; return misura({ Q: LIVELLI[T.nome], k: T.k, dpr: devicePixelRatio, w: innerWidth, h: innerHeight, telefono: this.macchina.telefono, risoluzione: this.risoluzione, upscaling: this.ingrandita ? this.ingrandisce : 'spento', stretta: this.respiro.stretta, lato: Math.min(8192, this.macchina.trama) }) }
  finezza() { return this.misure().disegna }
  /** Quanta parte dei punti dello schermo si disegna adesso (1 = tutti), nei numeri delle impostazioni: per src/prova-scheda.js. */
  misuraPiena() { return this.finezza() / devicePixelRatio }
  /** Con l'ingrandimento (src/nitidezza.js): quanti punti si mostrano. Sul telefono fino ai suoi; sui monitor da PC anche di più, e il browser li riduce: bordi e rami più netti. */
  finale() { return this.misure().mostra }
  /** Solo se uno lo accende dalle impostazioni. */
  get ingrandita() { return !!FATTORI[this.ingrandisce] && this.nitida.pronta }
  ingrandimento(come) { this.ingrandisce = come; if (FATTORI[come]) this.nitida.prepara().then(() => this.applica()); this.applica() }
  /** 'auto' o un livello scelto a mano: allora si tocca solo la finezza (e di più solo se soffre il riconoscimento del corpo). */
  /** Durante il conto alla rovescia, a scena ferma: spazio al riconoscimento del corpo. */
  perIlCorpo(ms) { const R = this.regola, prima = R.tacca; if (R.perIlCorpo(ms) !== prima) this.applica(true) }
  /** Le impostazioni una per una sono cambiate: si rimettono i numeri del livello di adesso, a gioco fermo. */
  rifai() { metti(TACCHE[this.regola.tacca].nome); this.applica(true) }
  scegli(nome) {
    const R = this.regola; if (LIVELLI[nome] && !LIVELLI[this.scelta]) this.trovata = R.sicura // la tacca che l'automatico aveva trovato: ci si torna
    this.scelta = nome; if (FATTORI[this.ingrandisce] && !this.nitida.pronta) this.nitida.prepara().then(() => this.applica())
    if (LIVELLI[nome]) R.fissa(taccaDi(nome), taccaDi(nome, 0.8), taccaDi(nome)); else { R.fissa(this.trovata ?? R.sicura, 0, this.macchina.telefono ? taccaDi('ultra') : TACCHE.length - 1); this.trovata = null }
    this.applica(true)
  }
  /** I numeri del livello arrivano a chi disegna. Tranquillo: siamo fermi e si può fare tutto adesso; se no un pezzetto per fotogramma. */
  applica(tranquillo = false) {
    const T = TACCHE[this.regola.tacca]; if (qualita.livello !== T.nome || tranquillo) metti(T.nome)
    const Q = qualita.ora, M = this.mondo, A = this.ap, scala = this.finezza(), su = `${this.ingrandita && this.ingrandisce + T.nome}${this.risoluzione}` // acceso, come, e per quale livello
    if (Math.abs(scala - this.scala) > 0.01 || !this.pronto_ || su !== this.eraSu) { this.eraSu = su; const s = this.salta, f = this.c.fov, gia = this.pronto_; this.scala = scala; this.dimensiona(); this.salta = s || !gia; this.pronto_ = true; if (gia && !s) { this.c.fov = f; this.c.updateProjectionMatrix() } }
    if (this.livelloMesso === T.nome && !tranquillo) return
    this.livelloMesso = T.nome
    if (passate(Q)) this.finitura.prepara(); else if (tranquillo) this.finitura.libera()
    this.lavori = [
      () => { ritaglia(M.sole, Q, tranquillo); if (A?.sole) ritaglia(A.sole, Q, tranquillo) },
      () => { if (A?.dettaglio) A.dettaglio.value = Q.dettaglio; for (const m of [this.meteo, this.meteoAp]) m?.quanti(Q.fiocchi, Q.nevicata); for (const f of [this.fx, this.fxAp]) f?.quanto(Q.particelle, Q.tracce) },
      () => { if (A?.boschi) regolaNatura(A, Q.natura) }, () => { if (A?.boschi) regolaPaesaggio(A, Q.paesaggio) }, () => regolaMisure(Q.impianti), () => { if (tranquillo) for (const o of [this.tu, this.maestro]) if (o.fine !== Q.corpo) o.dettaglio(Q.corpo) /* rifà casco e materiali: mai mentre si scia */ }, () => A?.ombre?.regola(Q, tranquillo), ...qualita.avvisi(),
    ]
    qualita.ferma = tranquillo; if (tranquillo) { this.nitide(Q.aniso, Q.trame); for (const f of this.lavori) f(); this.lavori = [] }
  }
  /** Trame più nitide di sbieco: si cambia il numero sulla scheda grafica, senza ricaricare le immagini. */
  nitide(n, terra) {
    const r = this.r, g = r.getContext(), e = g.getExtension('EXT_texture_filter_anisotropic'); if (!e) return
    const tetto = r.capabilities.getMaxAnisotropy(), viste = new Set()
    const una = (t) => { if (!t?.isTexture || viste.has(t) || !(t.generateMipmaps || t.mipmaps?.length)) return; viste.add(t); const max = Math.min(tetto, nitide.has(t) ? terra : n); if (t.anisotropy === max) return; const p = r.properties.get(t); t.anisotropy = max; if (p.__webglTexture) { r.state.bindTexture(g.TEXTURE_2D, p.__webglTexture); g.texParameterf(g.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, max) } }
    una(grana(r).value); nitide.forEach(una); una(this.scenaAp && this.ap?.paesaggio?.U.uOrizzonte.value); for (const s of [this.s, this.scenaAp]) s?.traverse((o) => { for (const m of [o.material].flat()) if (m) for (const k of ['map', 'normalMap', 'roughnessMap']) una(m[k]) })
    r.state.unbindTexture()
  }
  /** Prepara i programmi della scheda grafica tutti insieme, senza fermare la pagina: prima si aspettavano uno a uno al primo disegno. */
  async compila(radici, scena, { nascosti = true, pausa = 0, cede = false, urgente = false } = {}) {
    const visti = new Set(), lista = [], prendi = (o) => {
      if (!o.material || !(o.isMesh || o.isPoints || o.isLine || o.isSprite)) return
      const a = o.geometry?.attributes ?? {}
      for (const m of [o.material].flat()) if (m.transparent && !m.depthWrite && m.polygonOffset) m.forceSinglePass = true // tinte stese a terra: dritto e rovescio insieme, metà disegni e metà programmi
      for (const m of [o.material].flat()) { const k = [m.uuid, o.isInstancedMesh ? 1 : 0, o.instanceColor ? 1 : 0, o.isSkinnedMesh ? 1 : 0, Object.values(o.geometry?.morphAttributes ?? {}).map((v) => v.length), o.receiveShadow ? 1 : 0, a.color?.itemSize, a.uv ? 1 : 0, a.uv1 ? 1 : 0, a.normal ? 1 : 0, a.tangent ? 1 : 0].join(); if (!visti.has(k)) { visti.add(k); lista.push(o) } }
    }
    for (const q of radici) if (nascosti) q.traverse(prendi); else q.traverseVisible(prendi)
    const attese = [], cam = this.c, piano = this.iphone // sull'iPhone cinque per volta: tutti insieme tenevano occupata la scheda così a lungo che il telefono la staccava
    for (let i = 0; i < lista.length; i += 5) { if (cede) await turno(); const pezzo = lista.slice(i, i + 5); if (piano) await this.iphone.prepara(pezzo, cam, scena, urgente); else attese.push(this.r.compileAsync({ traverse: (f) => pezzo.forEach(f), traverseVisible() {} }, cam, scena)); await respiro(pausa) }
    await Promise.all(attese)
    const scheda = this.r.info.programs
    for (const q of [...scheda]) if (this.r.info.programs === scheda && !q.usato && q.isReady()) { /* chi è ancora in cottura l'ha chiesto qualcun altro (la gente, qui sotto): su Windows ci mette mezzo minuto, e pretenderlo adesso fermava la pagina finché non era pronto. Lo finisce la guardia */ if (cede) await turno(); if (this.r.info.programs !== scheda) break; q.usato = true; await this.guardia.quando(() => { q.getUniforms(); q.getAttributes() }); await (pausa ? respiro(pausa) : calma()) } // anche la prima chiacchierata con la scheda si fa adesso
    return lista
  }
  /** Mentre la montagna cresce la scheda grafica prepara già i programmi dei pezzi arrivati: due lavori insieme invece che in fila. */
  anticipa(mondo) { if (this.iphone) return // arreda prepara già tutta la scena, senza ripeterla per ogni pezzo
    this.fila_ = (this.fila_ ?? Promise.resolve()).then(() => this.compila(this.scenaAp === mondo.scena ? [mondo.scena, this.tu.gruppo] : [mondo.scena], mondo.scena, { cede: true })).catch((e) => console.warn('[programmi]', e)) }
  /** Le immagini salgono sulla scheda grafica una per volta. */
  async carica(lista, aperto = false) {
    // In montagna Guardia vede gli oggetti effettivamente in campo e invia le
    // loro immagini prima del disegno. Evita quelle di posti ancora lontani.
    if (this.iphone && aperto) { this.guardia.pronti(lista); return }
    const viste = new Set()
    for (const o of lista) { for (const m of [o.material].flat()) for (const t of [...Object.values(m), ...Object.values(this.r.properties.get(m).uniforms ?? {}).map((u) => u?.value)]) if (t?.isTexture && !t.isRenderTargetTexture && t.image && t.image.complete !== false && !viste.has(t)) { viste.add(t); if (!this.r.properties.get(t).__webglTexture) { await this.guardia.quando(() => this.r.initTexture(t)); await respiro() } }; this.guardia.pronti([o]) }
  }
  /** Prima di mostrare la valle si disegna qualche fotogramma di prova: compila() non conosce le ombre né l'immagine su cui si disegna davvero, e quei programmi si pretendevano tutti al primo fotogramma, fermando la pagina da 4 a 9 secondi.
   *  Così li prepara la guardia, senza aspettarne nessuno; da qui in poi resta accesa anche in copertina. */
  async anteprima(tetto = 20000) {
    const G = this.guardia, t0 = performance.now(); G.anteprima = true
    try { if (this.modo === 'casa') this.passo(.001); do { this.disegna(0); await respiro(8) } while (this.modo === 'casa' && (G.mancano || !G.libera) && performance.now() - t0 < tetto) } finally { G.anteprima = false; G.inCasa = true }
  }
  /** La copertina: appena ha i suoi pezzi si preparano i programmi di quello che si vede; il resto dopo, senza fretta. */
  async copertina() {
    await this.mondo.pronto; await Promise.race([this.tu.pronto, respiro(6000)]); orlaCorpo(this.tu.gruppo) // il bordo di luna del finale è un programma diverso: aggiunto a metà partita faceva sparire testa, casco e attrezzi finché non era pronto
    await this.carica(await this.compila([this.s], this.s, { nascosti: false }))
    if (this.iphone) { await this.iphone.copertina(this); return }
    await this.anteprima()
    this.maestro.pronto?.then(() => respiro(1500)).then(() => this.compila([this.s], this.s, { pausa: 60, cede: true })).catch((e) => console.warn('[programmi]', e))
  }

  /** Dietro al sipario: i programmi della tavola e degli scarponi morbidi. Nascevano al primo uso, e sul PC gli scarponi mancavano per sei secondi. Serve un quadro già disegnato: prima la guardia non sa su che immagine si disegna. */
  preparaTavola() { const G = this.guardia, T = posaDi(this).T; if (!G.camera || !T.pronta) return; this.tavolaPronta = true; G.prepara([T.lama, ...T.attacchi, ...T.scarponi.map((q) => q.maglia)], this.scenaAp, G.camera) }

  /** La montagna aperta: i suoi effetti, il cielo, e tutti i programmi pronti prima di entrarci. */
  async arreda(mondo, x, z) {
    if (!this.macchina.telefono) posaDi(this) // la tavola nasce durante il caricamento, anche se si parte con gli sci
    if (!this.tuLeggero) (this.macchina.telefono ? respiro(20000) : Promise.resolve()).then(() => import('./tu-leggero.js')).then(({ TuLeggero }) => { this.tuLeggero ??= new TuLeggero(this.tu, null, this.macchina.telefono ? .8 : undefined) }).catch((e) => console.warn('[chi scia leggero]', e)) // gli elenchi corti li fa un operaio a parte; fino ad allora resta pieno
    orlaCorpo(this.tu.gruppo); this.vesti(mondo); await respiro(); for (const _ of mondo.accosta(x, z)) await calma(); await mondo.rilievo.pronto; mondo.prepara(x, z); await respiro()
    this.applica(true)
    if (!this.macchina.telefono && !this.visoBomba) this.visoBomba = import('./viso-bomba.js').then(({ VisoBomba }) => VisoBomba.nasce(this.tu, { prepara: async (g) => this.carica(await this.compila([g], mondo.scena, { pausa: 40 }), true) })).catch((e) => console.warn('[viso di Bomba]', e)).then(async () => { const { TuLeggero } = await import('./tu-leggero.js'), L = new TuLeggero(this.tu); this.tuLeggero = L }).catch((e) => console.warn('[chi scia leggero]', e)) // il suo viso arriva dietro al caricamento: finché i programmi non sono pronti resta quello di prima
    const monta = async (urgente) => this.carica(await this.compila([mondo.scena, this.tu.gruppo], mondo.scena, { urgente }), true), tutta = this.iphone ? this.iphone.subito(() => monta(true)) : null // sull'iPhone la fila è una sola: prima quello che serve per entrare, poi la gente
    if (mondo.persone?.provino) { // i due materiali più pesanti (la gente e i suoi attrezzi) partono per primi, e non li aspetta nessuno
      CODA.aspetta = true; const prepara = (L) => this.iphone ? this.iphone.prepara(L, this.c, mondo.scena) : this.r.compileAsync({ traverse: (f) => L.forEach(f), traverseVisible() {} }, this.c, mondo.scena); if (!this.macchina.telefono) mondo.persone.leggera(); prepara([...mondo.persone.provino]).then(() => mondo.persone.provaSci()).then(prepara).then(() => { this.gentePronta = performance.now(); return respiro(3000) }).then(() => primaLaTesta(mondo.persone.livello)) /* la testa da vicino è corta: prima dell'intero, che è il più lungo */.then(() => mondo.persone.intera(async (L) => { if (!this.macchina.telefono) await ultimo(this.r, this.guardia); return prepara(L) })).catch((e) => console.warn('[programmi]', e)).finally(() => { CODA.aspetta = false })
    }
    await (tutta ?? monta(false))
    folla().then((F) => F.muoviti()).then(() => respiro(300)).then(() => this.compila([mondo.scena, ...(mondo.persone?.provino ?? [])], mondo.scena, { pausa: 40 })).then((l) => this.carica(l, true)).catch((e) => console.warn('[programmi]', e)) // gli altri sciatori arrivano dopo
  }
  vesti(mondo) {
    if (this.scenaAp === mondo.scena) return
    this.ap = mondo; this.scenaAp = mondo.scena; const sole = this.soleAp = mondo.volta.material.uniforms?.uSole?.value ?? V(-0.56, 0.47, 0.68).normalize()
    this.fxAp = new Effetti(mondo.scena, mondo, sole); this.fxAp.corpo = this.tu; mondo.fx = this.fxAp; mondo.spruzzi = this.fxAp.sp; mondo.scie = new Scie(mondo.scena, mondo, sole); mondo.boschi?.carico.collega(this.fxAp); // la scia degli altri: src/scie.js
    this.trAp = this.fxAp.tr // main.js alza la matita da qui
    mondo.mossa.monta(mondo.scena, mondo.matNeve, (x, z) => this.trAp.pendio(x, z), ((q) => (x, z) => mondo.piste.vicina(x, z, q))({}))
    this.meteoAp = new Meteo(mondo.scena, sole, this.fxAp.sp, mondo, LIVELLI.estrema.fiocchi, (x, z) => this.fxAp.tr.quota(x, z), (x, z) => this.fxAp.tr.quotaNodo(x, z))
  }

  /** Racines aperta: un'altra scena, con il suo cielo; lo sciatore ci si trasferisce. */
  libero(mondo, giro) {
    this.modo = 'libero'; this.salta = true; this.ap = mondo; this.giro = giro; this.d = giro.d; this.anima.gioco = true; this.maestro.gruppo.visible = false
    this.vesti(mondo)
    mondo.scena.add(this.tu.gruppo); senzaPiede(this.tu.gruppo); primaDelCoperchio(this.tu.gruppo); this.fxAp.salto(); this.c.near = 0.4; this.c.far = 70000; this.c.updateProjectionMatrix()
    mondo.prepara(giro.d.x, giro.d.z); this.applica(true)
  }
  lascia() {
    togliTavola(this)
    if (this.tu.gruppo.parent === this.s) return
    this.s.add(this.tu.gruppo); this.c.near = 0.2; this.c.far = 6000; this.c.updateProjectionMatrix()
  }

  /** Prepara una pista. */
  pista(lezione, discesa) {
    this.lascia(); this.d = discesa; this.modo = 'sci'; this.salta = true; this.lez = lezione
    this.mondo.passoPorte = lezione.pista?.l
    this.anima.gioco = false; this.mondo.rifugiVeri = null; this.mondo.zona('alpi')
    this.mondo.prepara({ pendenza: lezione.pendenza, gobbe: lezione.molla ? 0.55 : 0, linea: lezione.pista?.a ? (s) => discesa.linea(s) : null, porte: lezione.porte })
    this.pulisci(); this.faseM = 0; this.spM = 0
    this.maestro.gruppo.visible = !!lezione.pista
  }
  /** Una pista del gioco: pendenze vere, rampe, porte, gettoni, arrivo. */
  gara(pista, discesa, profilo) {
    this.lascia(); this.d = discesa; this.modo = 'sci'; this.salta = true; this.lez = { pista: null }
    this.mondo.prepara({ profilo, salti: pista.salti, oggetti: pista.oggetti, fine: pista.lunga, impianti: pista.impianti })
    this.mondo.rifugiVeri = pista.zona ? pista.rifugi : null; this.mondo.zona(pista.zona ?? 'alpi'); this.anima.gioco = true; this.mondo.rotta = pista.rotta ?? null
    this.pulisci(); this.maestro.gruppo.visible = false
  }
  vaiCasa() { this.lascia(); this.modo = 'casa'; this.salta = true; this.mondo.rifugiVeri = null; this.mondo.zona('racines'); this.mondo.prepara({ pendenza: 13 }); this.pulisci(); this.maestro.gruppo.visible = false }
  vaiProfilo() { this.lascia(); this.modo = 'profilo'; this.salta = true; this.mondo.prepara({ pendenza: 13 }); this.pulisci(); this.maestro.gruppo.visible = true }
  vaiConfronto(tua, spigolo, solo = false) { this.solo = solo; this.lascia(); this.modo = 'confronto'; this.salta = true; this.mondo.prepara({ pendenza: 13 }); this.pulisci(); this.tua = tua; this.spC = spigolo; this.maestro.gruppo.visible = !solo }

  /** Neve intatta e aria pulita: comincia un'altra pista. */
  pulisci() { this.fx.salto(); this.fx.tr.svuota(); this.trMa.svuota(); this.giu = this.giuV = 0 }

  evidenzia(parte, bene) { this.evid = { parte, bene, f: 1 } }

  /** posa: quella dello sciatore; v: velocità ecc. dalla fisica */
  passo(dt, posa) {
    this.t += dt; dt = Math.min(dt, 0.05)
    this.evid.f = this.d?.caduta || this.d?.aria || this.d?.tuffo ? 0 : Math.max(0, this.evid.f - dt / 2.6)
    this.tu.evidenzia(this.evid.parte, this.evid.f > 0 ? this.evid.f * (0.55 + 0.35 * Math.sin(this.t * 9)) : 0, this.evid.bene)
    if (this.modo === 'libero') {
      this.scorri(dt, posa); this.fxAp.sp.eroe.copy(this.tu.gruppo.position).y += 0.9; this.fxAp.sp.aggiorna(dt, this.c.position); this.meteoAp.aggiorna(dt, this.c, this.t); this.ap.mossa.passo(dt, this.d.x, this.d.z); this.fxAp.ricorda(this.d.x, this.d.z)
      this.velo(this.giro.salita ? 0.2 : 0.3 + 0.7 * liscio(7, 23, this.d.v))
      this.ap.aggiorna(this.c, this.tu.gruppo.position, this.t)
      return this.disegna(dt)
    }
    if (this.modo === 'sci') this.scia(dt, posa); else this.fermo(dt, posa)
    this.fx.sp.eroe.copy(this.tu.gruppo.position).y += 0.9; this.fx.sp.aggiorna(dt, this.c.position); this.meteo.aggiorna(dt, this.c, this.t); this.velo(this.modo === 'sci' ? 0.3 + 0.7 * liscio(7, 23, this.d.v) : 0)
    this.mondo.aggiorna(this.c, this.sVista, this.t)
    this.disegna(dt)
  }

  /** Sci libero: camera dietro le spalle che segue la rotta; in seggiovia guarda la salita. */
  scorri(dt, posa) {
    const d = this.d, M = this.ap, S = this.giro.salita, Z = this.tu.zaino; if (!S) Z.sulleGinocchia?.(false) // sulla seggiola lo zaino si toglie dalle spalle e si tiene sulle ginocchia
    if (S && !S.sciando) {
      guarda(this, S, dt, posaIdeale); Z.sulleGinocchia?.(!S.via && (S.t ?? 9) > 0.8, this.tu.gruppo, this.tu.atleta?.gambe); this.trAp.ult = null; this.saliva = true; this.tu.chi = null // la salita, la camera e il dondolio: src/salita.js
      this.libera?.applica(this.c, S.quadro === 'sedile' ? null : this.tu.gruppo.position.clone().setY(this.tu.gruppo.position.y + 0.8), (a, b) => M.altezza(a, b))
      return
    }
    if (this.giro.mezzo) { this.giro.mezzo.scena(this, dt, posaIdeale); return } // alla guida: src/guidare.js
    if (this.saliva) lascia(M.impianti, this.tu, this); this.saliva = false; this.tu.chi = d; this.tu.gruppo.rotation.order = 'XYZ'
    if (d.piedi && !this.giro.stacco) return d.piedi.disegna(this, dt) // src/a-piedi.js
    const rot = d.rotta, x = d.x, z = d.z, suolo = M.altezza(x, z), quota = d.y ?? suolo
    const p = raccorda(this, S, { ...this.anima.passo(posa, d, dt), spigolo: limita(d.spigolo * 0.55 + (d.piega ?? 0) * 0.45, -62, 62), rotta: 0, spazza: d.spazza ?? 0 }, dt); equilibra(this, d, p, posa, dt) // src/vita.js
    const sue = p.braccia; soffri(d, dt); posaMale(p, d, dt); d.vesti?.(p); d.posaCubi?.(p); if (d.caduta || d.trick || d.aria) this.gesto?.via(); this.gesto?.posa(p) // armi in mano, braccio che lancia (src/azione.js)
    if (d.attrezzo === 'tavola') bracciaTavola(p, posa, sue)
    const K = inStacco(this, this.giro.stacco, p, dt), T = !K && inTavola(this, d, d.tuffo ? posaTuffo(p, d) : p, posa, dt); if (!T && !K) { const q = posaCaduta(posaTuffo(posaTrick(p, posa, d.trick, d), d), d.caduta); this.tu.applica(d.ritocca?.(q, dt) ?? q) } // src/tavola-scena.js, sopravvivi.js
    d.dopoPosa?.(this.tu) // la palla che si sta lanciando: src/cubi.js
    this.gesto?.segui(this.tu) // il telefono: src/gesto-telefono.js
    this.tu.colloca(x, z, M, rot, quota - (d.affondo ?? 0)); if (T) ruzzolaTavola(this.tu.gruppo, d.caduta, this.posaT); giraTrick(this.tu.gruppo, d.trick, d); giraTuffo(this.tu.gruppo, d, dt, T ? null : this.tu.piedi); cascoVia(this.tu, d, M) // nella neve fresca sci e scarponi spariscono sotto
    const piedi = this.tu.piedi.map((f) => { const q = f.getWorldPosition(V()); if (d.tuffo && !d.aria) q.y = Math.min(q.y, M.altezza(q.x, q.z)); return q }) /* di testa la neve scoppia a terra, non agli sci */, dir = V(Math.sin(rot), 0, -Math.cos(rot))
    if (!T) this.sbuffi(p, this.fxAp.sp, dt); d.passoSci = T || K || d.caduta || d.aria ? null : this.tu.passo
    if (this.salta) this.fxAp.salto(); else this.colpo(T ? sciaTavola(this.fxAp, this.posaT.T, dt, d, this.tu.gruppo.localToWorld(V()), dir, p.uovo) : this.fxAp.scia(dt, d, piedi, dir, p.uovo))
    this.fxAp.scrolla(dt, d, this.tu); if (this.salta) this.yaw = rot
    const vai = d.bada ?? d.corsa ?? rot; d.bada = null // frenando la camera guarda dove scivoli, e vedi gli sci di traverso; bada: chi ti fissa (imprese.js)
    this.yaw += Math.atan2(Math.sin(vai - this.yaw), Math.cos(vai - this.yaw)) * (1 - Math.exp(-dt * 3.4))
    const fx = Math.sin(this.yaw), fz = -Math.cos(this.yaw), die = (this.verticale ? 5.6 : 4.9) - 0.6 * p.uovo - 0.45 * liscio(8, 23, d.v), alt = (this.verticale ? 2.3 : 1.9) - 0.22 * p.uovo - 0.28 * liscio(8, 23, d.v) /* a uovo e in velocità la camera si abbassa con te */
    const avanti = (M.altezza(x + fx * 14, z + fz * 14) - suolo) / 14
    this.pendio = this.salta || this.pendio === undefined ? avanti : this.pendio + (avanti - this.pendio) * (1 - Math.exp(-dt * 2.2))
    const piano = quota - 0.8 * (d.onda?.h ?? 0) // la camera viaggia sul piano della pista: è l'omino che sale sulla gobba e scende nella conca
    const giu = this.molleggia(dt)
    const px = x - fx * die, pz = z - fz * die, m = limita(this.pendio, -0.6, 0.35)
    const pos = V(px, Math.max(piano - die * m * 0.62 + alt, M.altezza(px, pz) + 1.2), pz), mira = V(x + fx * 5, piano + 5 * m + (this.verticale ? 0.75 : 1.05), z + fz * 5)
    const cade = inquadraTuffo(d, this.yaw, x, quota, z, pos, mira, dt); if (cade || d.vistaTuffo) pos.y = Math.max(pos.y, M.altezza(pos.x, pos.z) + 1.2); this.allarga(dt, d.v + (d.turbo ?? 0) * 12 + cade) // la spinta delle pedane allarga il mondo, la caduta anche: src/tuffo.js
    M.paesaggio?.sagome?.sguardo(pos, V(x, quota + 1.2, z)) // sopra le rocce, mai dentro
    vediChiCade(d, M, this.yaw, x, quota, z, pos, mira, dt) // a terra contro un masso: la camera gira dove la persona si vede
    gira(this, dt, pos, mira, x, z) // appena scesi dalla seggiovia
    this.giro.stacco?.inquadra?.(this, pos, mira) // gli attacchi da vicino: src/sgancio.js
    d.regia?.(pos, mira) // valanga e botti spostano la camera (giochi.js)
    this.fissa = !!d.ripresa?.(pos, mira) // rifugio e finale hanno la loro inquadratura (sopravvivi.js)
    this.inquadra(pos, mira, dt, this.film?.nome === 'valanga' ? 24 : 9, d.spigolo * -0.0016 - (d.derapata ?? 0) * 0.018 + (d.rollio ?? 0)); this.scuoti(d, giu); if (!this.fissa) this.libera?.applica(this.c, V(x, quota + 1.1, z), (a, b) => M.altezza(a, b)) // camera-libera.js: non nelle scene
  }

  scia(dt, posa) {
    const d = this.d, x = centro(d.s) + d.x, z = -d.s, dc = (centro(d.s + 1) - centro(d.s - 1)) / 2, rot = d.rotta + Math.atan(dc)
    this.sVista = d.s
    const p = { ...this.anima.passo(posa, d, dt), spigolo: limita(d.spigolo * 0.55 + (d.piega ?? 0) * 0.45, -62, 62), rotta: d.rotta / Math.PI * 180, spazza: d.spazza ?? 0 }; if (this.anima.gioco) corpoFrena(this, d, p, dt) // nelle lezioni la posa resta la tua
    this.tu.applica(posaCaduta(posaTrick(p, posa, d.trick, d), d.caduta)); const suolo = this.mondo.altezza(x, z), quota = d.aria ? d.y : suolo; this.tu.colloca(x, z, this.mondo, rot, quota); corica(this.tu.gruppo, d.caduta); giraTrick(this.tu.gruppo, d.trick, d)
    this.sbuffi(p, this.fx.sp, dt)
    const piedi = this.tu.piedi.map((f) => f.getWorldPosition(V())), dir = V(Math.sin(rot), 0, -Math.cos(rot))
    if (this.salta) this.fx.salto(); else this.colpo(this.fx.scia(dt, d, piedi, dir, p.uovo))
    if (this.maestro.gruppo.visible) {
      const sm = d.s + 9.5 + d.v * 0.22, L = (s) => centro(s) + d.linea(s), k = 1.2
      const xm = L(sm), rm = Math.atan2(L(sm + k) - L(sm - k), 2 * k), curvat = (Math.atan2(L(sm + 2 * k) - L(sm), 2 * k) - Math.atan2(L(sm) - L(sm - 2 * k), 2 * k)) / (2 * k)
      const voluto = this.lez.pista?.a ? limita(Math.atan(d.v * d.v * curvat / 9.81) * 57.3 * 1.25, -56, 56) : 0
      this.spM += (voluto - this.spM) * (1 - Math.exp(-dt * 7))
      const fase = this.lez.molla ? 16 * Math.cos(sm * 0.2992) * -1 : -8 * Math.exp(-((this.spM / 12) ** 2))
      this.maestro.applica({ ...posaIdeale(this.spM, fase), rotta: (rm - Math.atan(dc)) * 57.3 }); this.maestro.colloca(xm, -sm, this.mondo, rm)
      const pm = this.maestro.piedi.map((f) => f.getWorldPosition(V())), dm = V(Math.sin(rm), 0, -Math.cos(rm)); this.trMa.aggiungi(pm, dm, { largo: 0, fresca: 0, spigolo: this.spM / 55, botta: 0 })
      const w = Math.abs(this.spM) / 60 * d.v / 13, lm = Math.sign(this.spM)
      for (let i = 0; i < 60 * dt * 5 * w + Math.random() - 0.5; i++) { const f = pm[this.spM > 0 ? 0 : 1], grosso = Math.random() < 0.2; this.fx.sp.lancia(f.x, f.y + 0.05, f.z, dm.x * d.v * 0.45 + dm.z * lm * 2.5 * Math.random(), 0.6 + Math.random() * 1.6, dm.z * d.v * 0.45 - dm.x * lm * 2.5 * Math.random(), grosso ? 0.13 : 0.035, grosso ? NUVOLA : GRANELLO, f.y - 0.05) }
    }
    // Camera: dietro e sopra, guarda dove vai.
    this.gradi += (d.gradi - this.gradi) * (1 - Math.exp(-dt * 3))
    const tan = Math.tan(this.gradi * Math.PI / 180), die = (this.verticale ? 5.4 : 4.7) - 0.6 * p.uovo, alt = (this.verticale ? 2.35 : 1.95) - 0.22 * p.uovo, r = rot * 0.45, y = quota
    // Più vai forte, più il mondo si allarga: la velocità si sente.
    this.allarga(dt, d.v)
    const giu = this.molleggia(dt)
    const px = x - Math.sin(r) * die, pz = z + Math.cos(r) * die
    const pos = V(px, Math.max(y + die * tan * 0.62 + alt, this.mondo.altezza(px, pz) + 1), pz), mira = V(x + Math.sin(r) * 5, y - 5 * tan + (this.verticale ? 0.75 : 1.05), z - Math.cos(r) * 5)
    this.inquadra(pos, mira, dt, 7, d.spigolo * -0.0016 - (d.derapata ?? 0) * 0.018); this.scuoti(d, giu)
  }

  /** Più vai forte, più il mondo si allarga: la velocità si sente. */
  allarga(dt, v) {
    const fov = (this.verticale ? 60 : 46) + this.campo + Math.max(0, v - 7) * 0.85 - (this.d?.zoom ?? 0)
    if (Math.abs(fov - this.c.fov) > 0.05) { this.c.fov += (fov - this.c.fov) * (1 - Math.exp(-dt * (this.d?.zoom ? 7 : 3))); this.c.updateProjectionMatrix() }
  }
  /** All'atterraggio la camera cede sulle ginocchia insieme a te. */
  colpo(forza) { if (forza) this.giuV -= 1.9 * forza * (1 - 0.8 * (this.d?.tonfo?.soffice ?? 0)) }
  molleggia(dt) { this.giuV += (-140 * this.giu - 15 * this.giuV) * dt; this.giu += this.giuV * dt; const T = this.d?.tonfo; this.trema = 0; if (!T) return this.giu; const [y, t] = cameraA(T, T.t); this.trema = t; return this.giu - y } // src/atterraggio.js
  /** Il fondo che passa sotto gli sci arriva alla camera: poco sul battuto, di più se raschi o sei nella fresca. */
  scuoti(d, giu) {
    const b = d.botta; if (b) { this.c.translateZ(b.dietro); this.c.rotateX(b.su); this.c.rotateZ(b.gira) } // il rinculo: armi.js
    const q = d.aria || d.caduta ? 0 : liscio(8, 24, d.v) * (0.011 + 0.022 * (d.sbando ?? 0) + 0.02 * Math.abs(d.derapata ?? 0) + 0.012 * (d.fresca ?? 0) + 0.045 * Math.min(1, d.perde ?? 0)) + (this.trema ?? 0), t = this.t, p = this.c.position
    p.y += giu + q * (0.6 * Math.sin(t * 71) + 0.4 * Math.sin(t * 43 + 1.7)); p.x += q * 0.6 * Math.sin(t * 57 + 0.6); p.z += q * 0.6 * Math.sin(t * 49 + 2.2)
    const w = d.raffica ?? 0; if (w > 0.02) { p.x += w * (0.045 * Math.sin(t * 5.1) + 0.018 * Math.sin(t * 13.7 + 1)); p.y += w * 0.02 * Math.sin(t * 7.3 + 2); p.z += w * (0.045 * Math.sin(t * 4.3 + 1.2) + 0.018 * Math.sin(t * 11.9)) } // la raffica: src/bufera.js
  }

  /** Il puntale che entra nella neve ne alza uno sbuffo. */
  sbuffi(p, polvere, dt) {
    for (const i of [0, 1]) {
      const forza = Math.max(p.spinge ?? 0, p.punta?.[i] ?? 0), q = this.tu.punti.punte?.[i]
      const morde = forza >= 0.3 && q && q.y <= 0.09 && !this.d.aria, w = morde && this.tu.gruppo.localToWorld(q.clone()); if (polvere === this.fxAp?.sp) this.fxAp.puntale(i, w, this.d)
      if (!morde) continue
      for (let n = 0; n < (this.d.v < 8 ? 70 : 45) * dt * forza + Math.random() - 0.5; n++) polvere.lancia(w.x, w.y + 0.05, w.z, (Math.random() - 0.5) * 1.3, 0.4 + Math.random() * 1.1, (Math.random() - 0.5) * 1.3, 0.014 + 0.018 * Math.random(), GRANELLO, w.y - 0.05)
    }
  }

  fermo(dt, posa) {
    const s = this.casa, x = centro(s), z = -s; this.sVista = s
    const lato = this.verticale
    if (this.modo === 'casa') {
      const r = { ...posaIdeale(26 * Math.sin(this.t * 0.55)), rotta: 0 }; r.piega += 3 * Math.sin(this.t * 1.3)
      if (!casaTavola(this, r)) this.tu.applica(r); this.tu.colloca(x, z, this.mondo, 0)
      if (document.body.dataset.schermo === 'scelta') return vetrina(this, x, z, dt)
      const a = -0.62 + 0.13 * Math.sin(this.t * 0.11), libera = !document.body.classList.contains('aScuola'), D = lato ? (libera ? 4.1 : 4.6) : 4.3, y = this.mondo.altezza(x, z) // libera: la copertina, con l'omino fra il logo e il pulsante
      this.inquadra(V(x + Math.sin(a) * D, y + (lato ? 1.45 : 1.55), z + Math.cos(a) * D), lato ? V(x + 0.1, y + (libera ? 1.02 : -0.55), z) : V(x - 1.5, y + 0.62, z - 0.6), dt, 3, 0)
    } else if (this.modo === 'profilo') {
      this.tu.applica({ ...posa, spigolo: 0, rotta: 0 }); this.tu.colloca(x, z, this.mondo, 0)
      this.maestro.applica(posaIdeale(0)); this.maestro.colloca(x, z - 2.1, this.mondo, 0)
      const y = this.mondo.altezza(x, z), D = lato ? 6.6 : 5
      this.inquadra(V(x - D, y + 1.0, z - 1.05), V(x, y + (lato ? 0.4 : 1.15), z - 1.05), dt, 3, 0)
    } else if (this.solo) { // l'armadio: ai piedi quello che scegli, e la camera ci va vicino
      if (!casaTavola(this, posaIdeale(0))) this.tu.applica({ ...this.tua, spigolo: this.spC, rotta: 0, tempo: this.t }); this.tu.colloca(x, z, this.mondo, 0); if (!this.vetrina?.passo(x, z, dt)) armadio(this, x, z, dt)
    } else {
      this.tu.applica({ ...this.tua, spigolo: this.spC, rotta: 0 }); this.tu.colloca(x + 0.95, z, this.mondo, 0)
      this.maestro.applica(posaIdeale(this.spC)); this.maestro.colloca(x - 0.95, z, this.mondo, 0)
      const a = Math.PI + 0.5 * Math.sin(this.t * 0.35), D = lato ? 8.2 : 5.6, y = this.mondo.altezza(x, z)
      this.inquadra(V(x + Math.sin(a) * D, y + 0.9 , z + Math.cos(a) * D), V(x, y + (lato ? -1.6 : 0.6), z), dt, 3, 0)
      if (!lato) this.c.setViewOffset(innerWidth, innerHeight, innerWidth * 0.17, 0, innerWidth, innerHeight)
    }
  }

  inquadra(pos, mira, dt, k, rollio) {
    if (this.modo !== 'confronto' && this.c.view?.enabled) this.c.clearViewOffset()
    const f = this.salta ? 1 : 1 - Math.exp(-dt * k)
    if (this.modo === 'libero' && !this.salta) { this.pos.lerp(pos, Math.min(1, f * 1.6)); this.mira.lerp(mira, Math.min(1, f * 2.2)) } else if (this.salta || this.modo !== 'sci') { this.pos.lerp(pos, f); this.mira.lerp(mira, f) } else { // in discesa il ritardo vale solo di lato, non lungo la pista
      this.pos.set(this.pos.x + (pos.x - this.pos.x) * f, this.pos.y + (pos.y - this.pos.y) * Math.min(1, f * 1.8), pos.z); this.mira.set(this.mira.x + (mira.x - this.mira.x) * Math.min(1, f * 1.5), this.mira.y + (mira.y - this.mira.y) * Math.min(1, f * 1.8), mira.z)
    }
    this.salta = false; this.c.position.copy(this.pos); this.c.up.set(Math.sin(-rollio), Math.cos(rollio), 0)
    if (this.film) { FILM.copy(this.mira); this.film.trema(this.pos, FILM); this.c.lookAt(FILM) } else this.c.lookAt(this.mira) // nelle scene la camera è a mano: cinema.js
  }

  /** Una foto: il mondo aperto con la luce comune (src/luce.js), la Scuola con la sua di sempre; ai livelli alti con le passate di src/finitura.js. */
  ritrae() {
    VISTA.alto = this.r.domElement.height; this.tu.testaMia?.passo?.(this.c); this.tuLeggero?.passo(this.c, VISTA.alto)
    const fuori = this.modo === 'libero', s = fuori ? this.ap.scena : this.s, r = this.r, L = LUCE, Q = qualita.ora
    L.uInsieme.value = L.uPresa.value.x = fuori ? 1 : 0; r.toneMappingExposure = fuori ? this.ap.cielo.esposizione * (this.ap.cielo.occhio ?? 1) : 0.76; L.uEspo.value = r.toneMappingExposure; r.toneMappingExposure *= this.chiaro // la luminosità scelta da chi gioca
    const N = this.nitida, grande = !!N.foto; if (grande) { L.uSchermo.value.set(N.w, N.h); if (this.eraFuori !== fuori) N.vale = false; this.eraFuori = fuori } else r.getDrawingBufferSize(L.uSchermo.value)
    N.prima = !!this.contrastoPrima
    this.finitura.incidi = N.prima || N.filo < .5 ? 0 : N.filo > 1 ? .86 : .52
    L.uPassoStampa.value = grande && N.tempo && !N.prima ? Math.min(.42, 1 - N.w / N.W) : 0
    L.uScarto.value = grande && N.tempo ? Math.log2(N.w / N.W) : 0
    if (fuori && !((this.conta = (this.conta ?? 0) + 1) & 31)) { senzaPiede(this.tu.gruppo); primaDelCoperchio(this.tu.gruppo) } // sci, tavola e bastoncini arrivano quando sono pronti: la neve del posto non gli si attacca
    if (fuori) this.ap.ombre.alleggerisci(r)
    if (fuori) L.uPixel.value = Math.min(1.6, Math.max(0.25, 1400 / (this.c.projectionMatrix.elements[5] * (grande ? N.H : L.uSchermo.value.y))))
    const tu = grande && this.tu.gruppo.visible ? this.tu.gruppo.position : null; if (tu) (fuori ? this.ap : this.mondo).normale(tu.x, tu.z, this.sottoTu ??= V()) // chi scia, sullo schermo, si muove con la camera
    if (!passate(Q) || !this.finitura.pronta) {
      if (!grande) return this.liscia ? this.finitura.dritto(s, this.c) : r.render(s, this.c)
      N.sposta(this.c); r.setRenderTarget(N.foto); r.render(s, this.c); return N.mostra(this.c, N.foto.texture, N.foto.depthTexture, tu, this.sottoTu, this.tu, s)
    }
    const su = fuori && Q.sfocato && this.giro?.salita && this.tu.gruppo.visible // sfondo sfocato solo in seggiovia
    const scenaVera = fuori && Q.sfocato && this.film && !su && this.film.nome !== 'valanga' // nelle scene è a fuoco quello che si guarda
    if (grande) N.sposta(this.c)
    this.finitura.ritrae(s, this.c, Q, fuori, su ? Math.max(1.2, this.c.position.distanceTo(this.tu.gruppo.position)) : scenaVera ? Math.max(0.6, this.aFuoco ?? this.pos.distanceTo(this.mira)) : 0, grande ? N.quadro : null)
    if (grande) N.mostra(this.c, N.quadro.texture, this.finitura.foto.depthTexture, tu, this.sottoTu, this.tu, s)
  }

  disegna(dt) {
    const libero = this.modo === 'libero', r = this.r, ora = performance.now()
    const ms = ora - (this.oraPrima ?? ora - 16); this.oraPrima = ora; if (ms < 400) this.media = this.media * 0.96 + ms * 0.04
    // La fluidità viene prima, e prima ancora il corpo, che deve comandare senza ritardo: qui si decide se scendere o salire. Si fa prima di disegnare, perché cambiando misura il quadro si svuota.
    const calmo = this.modo !== 'casa' && this.guardia.libera && !document.body.classList.contains('sipario') // mentre si preparano pezzi nuovi i tempi non fanno testo: prima si scendeva di qualità per niente
    if (!this.bloccaQualita && calmo) {
      const R = this.regola, prima = R.tacca; R.inScena(!!this.bella && libero, this.macchina.telefono ? prima | 1 : undefined) // sul telefono solo più fitta l'immagine: le persone sono già piene
      const gpu = this.crono.leggi(); if (this.ingrandita && this.ingrandisce === 'fluido' && !this.bella && this.respiro.passo(ms, gpu)) this.applica(false)
      if (R.passo(ms, { gpu, corpo: this.corpoMs ?? 0, sali: libero || this.modo === 'sci' }) !== prima) this.applica(false)
      if (this.scelta === 'auto' && R.sicura !== this.ultimaSicura) { this.ultimaSicura = R.sicura; this.suTacca?.(R.sicura) }
    }
    this.lavori.shift()?.(); if (this.magre) { this.magre.punto ||= 2 * qualita.ora.raggio / qualita.ora.ombra; this.magre.passo(this.modo === 'casa' || document.body.classList.contains('sipario') ? 6 : limita(ms * .04, 1, 5)) } // tanto solo dove non si vede: mentre si gioca un millesimo
    if (!this.bloccaQualita) this.crono.via()
    r.info.autoReset = false; r.info.reset()
    const G = this.guardia, sipario = document.body.classList.contains('sipario')
    if (G.persa) { this.crono.stop(); return }
    G.ora = libero ? this.scenaAp : this.s; G.viva = (this.modo !== 'casa' || G.anteprima || G.inCasa || G.ripresa) && !G.spenta; G.accesa = G.viva && !(G.inCasa && this.modo === 'casa') // in copertina chi prepara la montagna non aspetta il suo turno: non si sta giocando
    G.dietro = sipario; G.fretta = this.macchina.telefono; G.piano = this.macchina.apple && (sipario || G.anteprima || G.ripresa) || this.macchina.mac && sipario // anche sui Mac un programma pronto costa al primo disegno: tutti insieme tenevano ferma la scheda 10-13 secondi
    const quanti = G.piano ? 4 : sipario || G.anteprima || this.modo === 'casa' ? 6 : 1
    if (sipario && libero && !this.tavolaPronta && !this.macchina.telefono) this.preparaTavola()
    G.finisci(quanti); this.stoffe?.passo(); if (libero) this.anticipo?.passo(this.scenaAp, this.c, quanti); if (libero && !sipario && this.magazzino) { this.magazzino.passo(this.scenaAp, this.c); if (this.s !== this.scenaAp) { this.magazzino.carta(this.mondo.sole); if (!this.lasciata && this.magazzino.giri > 3) { this.lasciata = true; this.magazzino.lascia(this.s) } } } else if (!libero) this.lasciata = false
    const via = libero ? G.assaggia(this.scenaAp, this.c, (this.sorso = !this.sorso) ? 1 : 0, ms) : null // i programmi mai usati, prima che la camera ci arrivi: guardia.js
    try { this.ritrae() } finally { via?.() } G.viva = false; G.passo(quanti); this.fusione?.passo()
    if (G.ripresa && G.libera && !G.mancano) G.ripresa = false
    this.sopra?.(this.r, dt) // lo zaino aperto si disegna sopra il gioco: src/sacca.js
    this.dopo?.() // la dissolvenza della salita copia il fotogramma appena disegnato
    this.crono.stop()
  }
}
