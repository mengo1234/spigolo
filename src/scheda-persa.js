// La scheda grafica si è staccata (driver ripartito, lavoro troppo lungo, memoria finita): da lì in poi non si disegna più niente, e chi gioca restava davanti al nero col gioco che andava avanti sotto.
// Qui si salva, si ferma il gioco e si copre lo schermo. Se la scheda torna si riapre da soli; se non torna (su Metal non torna mai) c'è il tasto per riaprire.
// Sul telefono la scheda si perde ogni volta che si cambia app e poi torna: lì three.js e src/avvio-iphone.js riprendono senza riaprire, e il messaggio esce solo se non torna.
//   new SchedaPersa(tela, { riapre, salva, ferma, mostra(fase, riapri), togli, ... })   fase: 'attesa' | 'tasto'
export const ATTESA = 6000, TROPPO = 120000, CHIAVE = 'spigolo-scheda' // quanto si aspetta la scheda; due riaperture da sole più vicine di così sarebbero un giro senza fine: si chiede
const memo = { leggi: () => { try { return +sessionStorage.getItem(CHIAVE) || 0 } catch { return 0 } }, scrivi: (t) => { try { sessionStorage.setItem(CHIAVE, t) } catch { /* senza memoria si riapre lo stesso */ } } }
export class SchedaPersa {
  constructor(tela, { riapre = true, salva, ferma, mostra, togli, ricarica = () => location.reload(), memoria = memo, adesso = () => Date.now(), dopo = (f, ms) => setTimeout(f, ms), nascosta = () => !!globalThis.document?.hidden }) {
    Object.assign(this, { riapre, salva, ferma, mostra, togli, ricarica, memoria, adesso, dopo, nascosta }); this.via = false; this.persa = false; this.giro = 0; this.premuto = true
    tela.addEventListener('webglcontextlost', (e) => { e.preventDefault?.(); this.perde() }); tela.addEventListener('webglcontextrestored', () => this.torna())
  }
  /** Se cade tutto il processo della scheda l'avviso del browser può non arrivare (visto sul PC: il gioco restava lì senza dire niente). Si chiede anche direttamente, una volta al secondo. */
  sorveglia(gl, ogni = (f, ms) => setInterval(f, ms)) { return ogni(() => { let morta = false; try { morta = gl.isContextLost() } catch { morta = true } if (morta) this.perde(); else if (this.via && !this.chiesto) this.torna() }, 1000) }
  perde() {
    if (this.via) return; this.via = true; const n = ++this.giro
    try { this.salva?.() } catch (e) { console.warn('[scheda]', e) }
    if (this.riapre) { this.copri(); this.mostra?.('attesa', this.riapri) }
    const scade = () => { if (this.via && n === this.giro) { if (this.nascosta()) this.dopo(scade, ATTESA); else this.chiedi() } } // chi guarda altro non ha fretta: si conta quando torna
    this.dopo(scade, ATTESA)
  }
  torna() {
    if (!this.via) return
    if (!this.riapre) { this.via = false; this.giro++; if (this.persa) { this.persa = false; this.togli?.() } return }
    if (this.adesso() - this.memoria.leggi() < TROPPO) return this.chiedi() // si era appena riaperto da solo
    this.memoria.scrivi(this.adesso()); this.ricarica()
  }
  /** Da qui il gioco non va più avanti: chi fa i fotogrammi guarda `persa`. */
  copri() { if (this.persa) return; this.persa = true; try { this.ferma?.() } catch (e) { console.warn('[scheda]', e) } }
  chiedi() { this.giro++; this.copri(); this.mostra?.('tasto', this.riapri); this.chiesto = true }
  riapri = () => this.ricarica()
  /** Chi gioca col joypad non ha il mouse in mano: anche un suo tasto riapre. Si chiama a ogni fotogramma quando `persa`. */
  tasto(pad = globalThis.navigator?.getGamepads?.() ?? []) { if (!this.chiesto) return; const giu = [...pad].some((p) => p?.buttons?.[0]?.pressed); if (giu && !this.premuto) this.riapri(); this.premuto = giu }
}
/** Il messaggio, sopra a tutto: non passa dagli schermi del gioco, che possono ancora cambiare mentre qualcosa sta caricando. */
export function copertaScheda(doc = document) {
  let E = null
  return {
    mostra(fase, riapri) {
      if (!E) { E = doc.createElement('section'); E.id = 'schedaPersa'; E.setAttribute('role', 'alertdialog'); E.setAttribute('aria-live', 'assertive'); E.innerHTML = '<div class="foglio"><h2></h2><p></p><div class="coppia"><button class="grande">Riapri il gioco</button></div></div>'; doc.body.append(E) }
      const [t, p] = [E.querySelector('h2'), E.querySelector('p')], b = E.querySelector('button'), chiede = fase === 'tasto'
      t.textContent = 'La scheda grafica si è fermata'; p.textContent = chiede ? 'I tuoi progressi sono salvati. Riapri il gioco per continuare. Se succede spesso, abbassa la grafica nelle impostazioni.' : 'I tuoi progressi sono salvati. Provo a ripartire da solo.'
      b.hidden = !chiede; b.onclick = riapri; if (chiede) b.focus?.()
    },
    togli() { E?.remove(); E = null },
  }
}
