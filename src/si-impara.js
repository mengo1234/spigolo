// I comandi a piedi si imparano quando servono: un avviso breve, uno per volta, una volta sola nella vita. Chi un comando l'ha già usato da sé non se lo sente spiegare.
// Sul telefono la scritta sta sopra i pulsanti e quello giusto pulsa; su PC e pad sta in basso, dove stanno gli altri avvisi, e se lì c'è già scritto il comando non si ripete.
// Logica e memoria qui, le misure del gioco arrivano da comandi.js (`vede`). Prova: node prove/si-impara.mjs
const CHIAVE = 'spigolo-impara'
export const DURA = 3.4, RESPIRO = 7 // secondi: quanto resta, e quanta pace prima del prossimo

/** In ordine di urgenza. serve(v): adesso servirebbe · da: per quanti secondi di fila · fatto(v): lo sa già fare · tasto: quale pulsante · dice: [telefono, tastiera e pad]; senza il secondo, lì non si dice. */
export const COSE = [
  { id: 'arrenditi', tasto: 'resa', da: 0.8, serve: (v) => v.visto, fatto: (v) => v.siArrende, dice: ['Tieni premuto: ti arrendi'] },
  { id: 'buttati', tasto: 'china', da: 0.6, serve: (v) => v.addosso && v.veloce, fatto: (v) => v.scivola, dice: ['Di corsa: ti butti a terra'] },
  { id: 'scavalca', tasto: 'salto', da: 0.25, serve: (v) => !!v.ostacolo, fatto: (v) => v.scavalca, dice: ['Ostacolo basso: lo scavalchi'] },
  { id: 'tira', tasto: 'spara', da: 0.4, serve: (v) => v.palla, fatto: (v) => v.tira, dice: ['Tira la palla di neve', 'Tira la palla di neve'] },
  { id: 'corri', tasto: 'trick', da: 1.6, serve: (v) => v.cammina && !v.corre, fatto: (v) => v.corre, dice: ['Un tocco: corri', 'Tieni: corri'] },
  { id: 'giu', tasto: 'china', da: 1.5, serve: (v) => v.arma && v.fermo, fatto: (v) => v.basso, dice: ['Abbassati: la mira è più ferma', 'Abbassati: la mira è più ferma'] },
  { id: 'neve', tasto: 'usa', da: 3, serve: (v) => v.fermo && v.libere && !v.addosso && !v.mezzo, fatto: (v) => v.palla, dice: ['Raccogli una palla di neve', 'Raccogli una palla di neve'] },
]
const leggi = () => { try { return new Set(JSON.parse(localStorage.getItem(CHIAVE)) ?? []) } catch { return new Set() } }

export class Impara {
  /** mostra({ id, tasto, testo }) e togli(): le disegna chi chiama. */
  constructor({ mostra, togli, sa = leggi() }) { Object.assign(this, { mostra, togli, sa, ora: null, t: 0, pace: 2, da: {} }) }
  segna(id, si = true) { if (this.sa.has(id) === si) return; if (si) this.sa.add(id); else this.sa.delete(id); try { localStorage.setItem(CHIAVE, JSON.stringify([...this.sa])) } catch { /* si ricorda finché dura la partita */ } }
  via() { if (!this.ora) return; this.ora = null; this.pace = RESPIRO; this.togli() }
  /** v: che cosa succede adesso, o null quando non è il momento (dialogo, caduta, altri avvisi, pausa). tocco: ci sono i pulsanti sullo schermo. */
  passo(dt, v, tocco) {
    if (this.sa.size >= COSE.length && !this.ora) return
    if (!v) { this.da = {}; this.pace = Math.max(Math.min(this.pace, 1), this.pace - dt); /* la pace scorre anche mentre parlano; alla fine resta un secondo di calma */ if (this.ora) { if (this.t < 1) this.segna(this.ora.id, false); this.via(); this.pace = 2 } return } // interrotto prima di poterlo leggere: si ridirà
    for (const c of COSE) if (!this.sa.has(c.id) || this.ora === c) if (c.fatto(v)) { this.segna(c.id); if (this.ora === c) this.via() }
    if (this.ora) { if ((this.t += dt) > DURA) this.via(); return }
    this.pace = Math.max(0, this.pace - dt)
    for (const c of COSE) { if (this.sa.has(c.id)) continue; const testo = c.dice[tocco ? 0 : 1]; this.da[c.id] = testo && c.serve(v) ? (this.da[c.id] ?? 0) + dt : 0; if (this.da[c.id] < c.da || (this.pace && !(c.id === 'arrenditi' && this.pace < RESPIRO - 1.5))) continue
      this.segna(c.id); this.ora = c; this.t = 0; this.da = {}; this.mostra({ id: c.id, tasto: c.tasto, testo }); return }
  }
}
