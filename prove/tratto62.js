// Un solo valore uniforme a zero lascerebbe in esecuzione i calcoli nuovi.
// Nella variante A il compilatore può eliminarli. I materiali delle due
// varianti leggono gli stessi uniform e la stessa storia temporale.
const scene = new WeakMap()
export function tratto62(s, prima) {
  let lista = scene.get(s)
  if (!lista && !prima) return
  if (!lista) {
    lista = [[s.finitura,'mFine'],[s.nitida,'mFilo'],[s.nitida,'mFiloRete']].map(([o,k])=>{
      const b = o[k]
      if (!b.fragmentShader.includes(',uTratto;')) throw Error('Filtro senza uTratto')
      const a = new b.constructor()
      a.fragmentShader = b.fragmentShader.replace(',uTratto;', '; const float uTratto=0.;')
      a.vertexShader = b.vertexShader
      a.uniforms = b.uniforms
      a.defines = { ...b.defines }
      for (const nome of ['toneMapped','depthTest','depthWrite','blending','transparent','glslVersion','precision']) a[nome] = b[nome]
      return { o,k,a,b }
    })
    scene.set(s,lista)
  }
  for (const {o,k,a,b} of lista) o[k] = prima ? a : b
}
