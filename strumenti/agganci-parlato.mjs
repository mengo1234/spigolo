// Le righe da aggiungere fuori dal tema «parlato» perché la bocca nuova si veda nel gioco. Un posto solo: le legge la prova in partita (prove/spigolo-parlato.mjs,
// che le mette al volo se mancano) e le scrive nei file la regia: node strumenti/agganci-parlato.mjs [--scrivi]
import { readFileSync, writeFileSync } from 'node:fs'

/** file → [riga di adesso, riga nuova, 'forse' se può mancare]. `fatto`: se c'è già, l'aggancio è a posto. */
export const AGGANCI = {
  // A audio (H): il taglio dice da dove viene nella registrazione intera, così i tempi preparati valgono anche dopo la cadenza e l'accento.
  'src/incisioni.js': { fatto: 'orologio', cambi: [
    ["    let campione = b\n", "    let campione = b, passoVoce = 1; const origine = taglio // labbra-voce.js\n"],
    ["if (reso) { campione = reso.buffer; taglio = reso.taglio }", "if (reso) { campione = reso.buffer; taglio = reso.taglio; passoVoce = fattore }"],
    ["      s, gain, ritmo, taglio, durata:durata / ritmo,", "      s, gain, ritmo, durata:durata / ritmo,\n      taglio:Object.assign([...taglio],{ orologio:{ da:origine[1], dura:origine[2], passo:passoVoce, parte, testo, sorgente:s } }),"],
  ] },
  // A chi tiene attori.js: la bocca nuova lavora per ultima sul viso, e la testa segue gli accenti della frase invece di un'onda fissa.
  'src/attori.js': { fatto: 'BoccaParla', cambi: [
    ["import { labbra } from './labbra-voce.js'\n", "import { labbra } from './labbra-voce.js'\nimport { BoccaParla } from './bocca-parla.js'\n"],
    ["this.teste = daiVolto(this.s, chi); ", "this.teste = daiVolto(this.s, chi); this.bocca = new BoccaParla(this.teste, chi.voce?.timbro ?? 1); "],
    ["    this.chi = chi; this.s = new Sciatore(chi.base); ", "    this.chi = chi; this.vuole = new Float32Array(9); this.s = new Sciatore(chi.base); "], // vuole: il viso prima della voce; viso: quello che si vede, che muove anche la barba
    ["    const v = this.viso, U = C.umore", "    const v = this.vuole, U = C.umore"],
    ["(parla ? 2.4 * Math.sin(t * 6.1) : 0)", "0", 'forse'], // il tema gesti l'ha già tolta
    ["testaG: P.no, testaS: P.su + 5, testaL: P.piegata", "testaG: P.no + (this.bocca?.cenno.no ?? 0), testaS: P.su + 5 + (this.bocca?.cenno.su ?? 0), testaL: P.piegata + (this.bocca?.cenno.lato ?? 0)"],
    ["    for (const m of this.teste) for (let i = 0; i < 9; i++) m.morphTargetInfluences[i] = v[i]\n", "    const w = this.viso; w.set(v); if (parla) { w[M.apri] = 0; w[M.stretta] = 0; w[M.sorriso] = Math.min(w[M.sorriso], U.sorriso * 0.85) } // la voce la mette bocca-parla.js\n    this.bocca.passo(dt, { detto: parla ? C.detto : null, umore: U, viso: w })\n"],
  ] },
  // A chi tiene palco.js: quando la battuta è di Bomba, è la sua bocca a dirla.
  'src/palco.js': { fatto: 'BombaParla', cambi: [
    ["import { Compagnia } from './attori.js'\n", "import { Compagnia } from './attori.js'\nimport { BombaParla } from './bocca-parla.js'\n"],
    ["    pulsanteInvito(this, camera, A)\n", "    pulsanteInvito(this, camera, A); (this.bomba ??= new BombaParla(this.scena.tu)).passo(dt, H.dialogo?.riga?.chi === 'bomba' ? H.dialogo.riga : null)\n"],
    ["giroSpalle: m(p.giroSpalle, 0), braccia: b }", "giroSpalle: m(p.giroSpalle, 0), braccia: b, testaS: (p.testaS ?? 0) + (this.bomba?.cenno.su ?? 0), testaG: (p.testaG ?? 0) + (this.bomba?.cenno.no ?? 0) }"],
  ] },
  // A audio (H): la prova delle voci voleva la bocca spalancata appena c'è suono. Adesso dipende dalla lettera: si chiede che segua la registrazione giusta.
  'prove/voci.mjs': { fatto: 'labbra(C.detto).forma)', cambi: [
    ["  assert.equal(labbra(C.detto).apertura,1)\n", "  assert.ok(labbra(C.detto).forma)\n"],
    ["assert.equal(bocca(),.75)\ndati.fill(0)\nassert.equal(bocca(),0)\ndati.fill(.15)\noste.parole=-1\nassert.equal(bocca(),.75)\nl.dici('Torna presto!')\nassert.equal(bocca(),.75)\n", "c.currentTime+=.2\nassert.ok(bocca()>.02)\noste.parole=-1\nassert.ok(bocca()>.02)\nl.dici('Torna presto!')\nc.currentTime+=.2\nassert.ok(bocca()>.02)\n"],
    ["assert.equal(labbra(fraseDoppia).apertura,0)\n", "assert.ok(labbra(fraseDoppia).apertura<.2) // si prepara già\n"],
    ["assert.equal(labbra(istruttore).apertura,1)\n", "assert.ok(labbra(istruttore).forma)\n"],
    ["assert.equal(labbra(chiParla).apertura,1)\n", "assert.ok(labbra(chiParla).forma)\n"],
  ] },
  // A audio (H): la voce di Bomba, quando ci sarà, guida la sua bocca.
  'src/regia.js': { fatto: 'detto:C?.detto ?? riga', cambi: [["detto:C?.detto, interprete", "detto:C?.detto ?? riga, interprete"]] },
}
/** Il testo con gli agganci. Se una riga non si trova lo dice, invece di lasciarne metà. */
export function aggancia(file, testo) {
  const A = AGGANCI[file]; if (!A || testo.includes(A.fatto)) return { testo, stato: A ? 'già a posto' : 'niente' }
  const capo = testo.includes('\r\n'); let t = capo ? testo.replaceAll('\r\n', '\n') : testo
  for (const [cerca, metti, forse] of A.cambi) { if (forse && !t.includes(cerca)) continue; if (t.split(cerca).length !== 2) return { testo, stato: 'riga cambiata: ' + cerca.trim().slice(0, 70) }; t = t.replace(cerca, () => metti) }
  return { testo: capo ? t.replaceAll('\n', '\r\n') : t, stato: 'agganciato' }
}
if (process.argv[1]?.replaceAll('\\', '/').endsWith('/agganci-parlato.mjs')) for (const file of Object.keys(AGGANCI).filter((f) => !process.argv.slice(2).some((x) => x in AGGANCI) || process.argv.includes(f))) { const era = readFileSync(file, 'utf8'), q = aggancia(file, era); console.log(file, q.stato); if (process.argv.includes('--scrivi') && q.testo !== era) writeFileSync(file, q.testo); if (q.stato.startsWith('riga')) process.exitCode = 1 }
