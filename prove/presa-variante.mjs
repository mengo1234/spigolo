// PRESA='{"method":{"busto":1.6}}' node --import ./prove/presa-variante.mjs prove/trick-misure.mjs tavola-method — prova una presa diversa senza toccare il gioco.
import './giocatore-nodo.mjs'
const { PRESE } = await import('../src/tavola-posa.js'); for (const [n, v] of Object.entries(JSON.parse(process.env.PRESA ?? '{}'))) Object.assign(PRESE[n], v)
