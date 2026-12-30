// Il programma vero della gente è il più lungo di tutti: su Windows, mentre si prepara, quelli chiesti dopo aspettano anche mezzo minuto, e intanto neve, luci e chi scia restano com'erano.
// Qui aspetta il suo turno: parte quando tutti gli altri sono pronti e nella fila della guardia non c'è più nessuno, per `calma` ms di seguito. Nel frattempo la gente resta col programma svelto.
const pronto = (p) => { try { return p.isReady?.() ?? true } catch { return true } } // chi è stato fuso con un altro (fusione.js) non ha più un programma suo
/** Torna quando tocca a lui; dopo `tetto` ms passa comunque: girando sempre in posti nuovi la fila può non svuotarsi mai. */
export async function ultimo(r, guardia, { calma = 1500, tetto = 60000, ogni = 250, ora = () => performance.now(), dormi = (ms) => new Promise((f) => setTimeout(f, ms)) } = {}) {
  const t0 = ora(); let da = null
  while (ora() - t0 < tetto) {
    const quieta = !guardia.persa && !guardia.fila.length && !guardia.corso.length && r.info.programs.every(pronto)
    if (!quieta) da = null; else if (da === null) da = ora(); else if (ora() - da >= calma) return true
    await dormi(ogni)
  }
  return false
}
