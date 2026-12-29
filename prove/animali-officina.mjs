// Accesso locale agli stessi .dat, pesi e materiali che usa il gioco. Nessun server o browser.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
export async function officina(base = '.') {
  const radice = resolve(base), src = (file) => import(pathToFileURL(resolve(radice, file)))
  const three = await import('three') // lo stesso modulo del gioco, anche nelle copie di lavoro
  const { scaricaAnimale, Disegno, QUANTI } = await src('src/animali-disegno.js')
  const { SPECIE, TERRA } = await src('src/animali-specie.js')
  const { Ossatura, Corpo } = await src('src/animali-corpo.js')
  const { Volatile, OssaturaAli } = await src('src/animali-volo.js')
  const memoria = new Map()
  async function carica(nome) {
    if (memoria.has(nome)) return memoria.get(nome)
    const loader = three.TextureLoader.prototype, salva = loader.loadAsync, remoto = globalThis.fetch
    let F
    try {
      globalThis.fetch = async (file) => new Response(readFileSync(file))
      loader.loadAsync = async () => new three.Texture()
      F = await scaricaAnimale(nome, resolve(radice, 'public/animali') + '/')
    } finally { globalThis.fetch = remoto; loader.loadAsync = salva }
    const S = SPECIE[nome], O = F.uccello ? new OssaturaAli(F.giunti, S) : new Ossatura(F.giunti, S, F.muso)
    const posa = (stato = {}) => {
      if (F.uccello) {
        const C = Object.assign(new Volatile(O), { t: 1.25, w: 1.25 }, stato)
        const ossa = new Float32Array(384)
        C.posa(0, 0, 0, stato.terra ? O.alto : 0)
        C.scrivi(ossa, 0, 0, 0, 0)
        return { C, ossa }
      }
      const C = Object.assign(new Corpo(O), { fase: 0.3, t: 1.25 }, stato)
      const v = stato.v ?? 0, n = v ? 90 : 30
      function corri() {
        C.posa(0, -v * n / 60, 0)
        for (let i = 1; i <= n; i++) C.muovi(1 / 60, 0, v * (i - n) / 60, 0, v, stato.andatura ?? 'passo', () => 0, () => 0)
      }
      if (v) { corri(); C.fase = (2 * stato.fase + 2 - C.fase) % 1 }
      corri()
      const ossa = new Float32Array(384)
      C.scrivi(ossa, 0, 0, 0, 0)
      return { C, ossa }
    }
    const dati = { F, S, O, posa, mappa: resolve(radice, 'public/animali', nome + '.webp') }
    memoria.set(nome, dati)
    return dati
  }
  return { carica, SPECIE, TERRA, Corpo, Volatile, Disegno, QUANTI, three }
}
