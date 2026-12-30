// La scheda ha finito quello che le abbiamo dato? Un segno in fondo alla sua coda, guardato ogni tanto: chi lavora a passi (le fotografie per i riflessi) aspetta quello prima di dargliene altro.
// Senza, il lavoro si accumulava dietro alle quinte e il primo che le chiedeva qualcosa restava fermo finché non aveva smaltito tutto: da 9 a 17 secondi arrivando in paese, sui Mac.
const aspetta = (ms) => new Promise((f) => setTimeout(f, ms))
export async function smaltita(r, almeno = 60, tetto = 20000) {
  const g = r.getContext(), s = g.fenceSync?.(g.SYNC_GPU_COMMANDS_COMPLETE, 0), t = performance.now(); if (!s) return aspetta(almeno)
  g.flush(); await aspetta(almeno)
  while (!g.isContextLost() && performance.now() - t < tetto && g.getSyncParameter(s, g.SYNC_STATUS) !== g.SIGNALED) await aspetta(30) // chiedere del segno non fa aspettare
  g.deleteSync(s)
}
