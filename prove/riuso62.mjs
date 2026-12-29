// node prove/riuso62.mjs   ·   modello numerico di gruppi, senza driver né GPU.
// Le ampiezze wave32/wave64 non sono limiti di vertici unici per gruppo.
// Si variano separatamente limite vertici, limite triangoli e allineamento
// dei gruppi primitivi. Nessuna ipotesi su quale scelga ANGLE/D3D11.
import assert from 'node:assert/strict'
import { magliaNeve } from '../src/indice-neve.js'

function costo(I, vertici, primitive, anticipo = 0) {
  let gruppo = 1, nuovi = 0, triangoli = anticipo, invocazioni = 0, wave32 = 0, wave64 = 0
  const usato = new Uint32Array(I.length)
  function chiudi() {
    invocazioni += nuovi
    wave32 += Math.ceil(nuovi / 32)
    wave64 += Math.ceil(nuovi / 64)
    gruppo++
    nuovi = triangoli = 0
  }
  for (let t = 0; t < I.length; t += 3) {
    const a = I[t], b = I[t+1], c = I[t+2]
    const manca = (usato[a] !== gruppo) + (usato[b] !== gruppo) + (usato[c] !== gruppo)
    if (triangoli >= primitive || nuovi + manca > vertici) chiudi()
    nuovi += (usato[a] !== gruppo) + (usato[b] !== gruppo) + (usato[c] !== gruppo)
    usato[a] = usato[b] = usato[c] = gruppo
    triangoli++
  }
  if (triangoli) chiudi()
  return { invocazioni, wave32, wave64, gruppi: gruppo - 1 }
}

const formati = [8, 16, 32, 64, 128]
const casi = []
for (const n of formati) {
  const A = magliaNeve(n, false), B = magliaNeve(n, true)
  assert.equal(A.length, B.length)
  assert.deepEqual(magliaNeve(n), n < 32 ? A : B)
  const minimo = (n+1)*(n+5)
  for (const v of [32, 64, 128, Infinity]) for (const p of [32, 64, 96, 124, 126, 128, 256, Infinity]) {
    const fasi = p === Infinity ? [0] : [0, 1, p>>2, p>>1, p-1]
    for (const offset of fasi) {
      const a = costo(A, v, p, offset), b = costo(B, v, p, offset)
      assert.ok(Math.min(a.invocazioni,b.invocazioni) >= minimo)
      assert.ok(Math.max(a.invocazioni, b.invocazioni) <= A.length)
      if (p === Infinity && v === Infinity) {
        assert.equal(a.invocazioni, minimo)
        assert.deepEqual(a,b)
      } else {
        if (n >= 32) {
          assert.ok(b.invocazioni < a.invocazioni)
          assert.ok(b.wave32 <= a.wave32 && b.wave64 <= a.wave64)
        }
        const perc = k => 100 * (b[k]/a[k] - 1)
        casi.push({ n, v, p, offset, a, b, delta: perc('invocazioni'), g: perc('gruppi'), w32: perc('wave32'), w64: perc('wave64') })
      }
    }
  }
}

for (const n of formati) {
  const C = casi.filter(x=>x.n === n)
  console.log(n + '×' + n, C.length, 'varianti')
  for (const k of ['delta', 'g', 'w32', 'w64']) {
    const v = C.map(x=>x[k]).sort((a,b)=>a-b)
    const m = [v[0], v[v.length>>1], v.at(-1)].map(x=>x.toFixed(2))
    console.log(k, 'min med max %', ...m, 'meglio/pari/peggio', v.filter(x=>x < 0).length, v.filter(x=>!x).length, v.filter(x=>x>0).length)
  }
}
for (const x of casi) if (x.n === 128 && !x.offset && [64,128,Infinity].includes(x.p)) {
  const {v,p,a,b,delta,w32,w64} = x
  console.log(v,p,'vertici',a.invocazioni,b.invocazioni,'Δ% vertici/wave32/wave64', ...[delta,w32,w64].map(x=>x.toFixed(2)))
}
