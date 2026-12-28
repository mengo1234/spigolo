// node prove/patina-mobile-web.mjs · WebGL2 su una tela isolata, senza caricare la montagna.
// Una riga di punti contiene una sequenza a 60 Hz. Ogni punto corrisponde allo stesso
// frammento di superficie prima, durante e dopo due tratti percorsi a 20 m/s.
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import puppeteer from 'puppeteer-core'
import { ShaderChunk as C } from 'three'
import '../src/luce.js'
import { tramaRumore } from '../src/paesaggio-trame.js'

export function sorgentiPatina() {
  const campioni = 166, { image } = tramaRumore()
  // Il ramo statico è esattamente il calcolo usato prima anche sui mobili.
  const vecchio = C.fog_pars_fragment.replace(/#ifdef MOSSO[^#]*vec2 q = vPosa\.xy[^#]+#else\s+(vec2 q = abs\( N.y \)[^;]+;)\s+#endif/, '$1')
  assert.notEqual(vecchio, C.fog_pars_fragment)
  const testa = mosso => '#version 300 es\nprecision highp float;\n#define USE_FOG\n' + (mosso ? '#define MOSSO\n' : '')
  const vertice = mosso => testa(mosso) + `
    #define varying out
    ${C.fog_pars_vertex}
    uniform int prova;
    flat out float angolo;
    void main() {
      float i = float(gl_VertexID);
      // 15 intervalli fermi, 60 in movimento, 15 fermi, 60 in moto, 15 fermi.
      float strada = (clamp(i-15.,0.,60.) + clamp(i-90.,0.,60.)) / 3.;
      vec3 position = vec3(1.,0.,0.);
      if (prova == 1) position.z -= strada;
      vec4 mvPosition = vec4(1.,0.,-strada,1.);
      mat4 viewMatrix = mat4(1.), modelMatrix = mat4(1.);
      angolo = prova == 2 ? i * .06 : -1.;
      ${C.fog_vertex}
      gl_PointSize = 1.;
      gl_Position = vec4((i+.5) * 2. / ${campioni}.-1.,0.,0.,1.);
    }`
  const frammento = (mosso, prima) => testa(mosso) + `
    #define varying in
    #define texture2D texture
    const mat4 viewMatrix = mat4(1.);
    const vec3 cameraPosition = vec3(0.);
    flat in float angolo;
    out vec4 risultato;
    ${prima ? vecchio : C.fog_pars_fragment}
    void main() {
      vec3 colore = vec3(.5);
      float ruvido = .62, metallo = 0.;
      vec3 n = angolo < 0. ? vec3(0.,1.,0.) : vec3(cos(angolo),0.,sin(angolo));
      insieme_(colore,ruvido,metallo,n);
      risultato = vec4(colore.r, ruvido, step(.62,ruvido), 1.);
    }`
  const prove = [false,true].flatMap(mosso => [true,false].map(prima => ({
    mosso, prima, vertice: vertice(mosso), frammento: frammento(mosso, prima)
  })))
  return { campioni, prove, n: image.width, rumore: Buffer.from(image.data).toString('base64') }
}

export async function verificaPatina(pagina) {
  const esiti = await pagina.evaluate(({campioni, prove, n, rumore}) => {
    const tela = document.createElement('canvas')
    tela.width = campioni; tela.height = 1
    const gl = tela.getContext('webgl2', { antialias:false })
    if (!gl) throw Error('WebGL2 assente')
    gl.disable(gl.DITHER)
    const t = gl.createTexture(), t2 = gl.TEXTURE_2D
    gl.bindTexture(t2,t)
    gl.texImage2D(t2,0,gl.RGBA8,n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,Uint8Array.from(atob(rumore), c => c.charCodeAt(0)))
    gl.texParameteri(t2,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
    gl.texParameteri(t2,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
    const righe = []
    for (const q of prove) {
      const prog = gl.createProgram()
      for (const [tipo, testo] of [[gl.VERTEX_SHADER,q.vertice],[gl.FRAGMENT_SHADER,q.frammento]]) {
        const s = gl.createShader(tipo)
        gl.shaderSource(s,testo); gl.compileShader(s)
        if (!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s))
        gl.attachShader(prog,s); gl.deleteShader(s)
      }
      gl.linkProgram(prog)
      if (!gl.getProgramParameter(prog,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog))
      gl.useProgram(prog)
      gl.uniform3f(gl.getUniformLocation(prog,'uMateria'),1,q.mosso ? 0 : 1,1)
      gl.uniform4f(gl.getUniformLocation(prog,'uMontiDove'),0,1,0,1)
      for (const fine of [0,1,2]) for (const caso of [0,1,2]) {
        gl.uniform1f(gl.getUniformLocation(prog,'uFine'),fine)
        gl.uniform1i(gl.getUniformLocation(prog,'prova'),caso)
        gl.clear(gl.COLOR_BUFFER_BIT)
        gl.drawArrays(gl.POINTS,0,campioni)
        const dati = new Uint8Array(campioni*4)
        gl.readPixels(0,0,campioni,1,gl.RGBA,gl.UNSIGNED_BYTE,dati)
        if (gl.getError() !== gl.NO_ERROR || dati.some((v,i)=>i%4===3 && v!==255)) throw Error('Lettura incompleta')
        righe.push([q.mosso,q.prima,fine,caso,Array.from(new Uint32Array(dati.buffer))])
      }
      gl.deleteProgram(prog)
    }
    gl.deleteTexture(t)
    return righe
  }, sorgentiPatina())
  for (const [mobile,prima,fine,caso,primaRiga] of esiti) {
    if (!prima) continue
    const dopo = esiti.find(([m,p,l,c])=>m===mobile && !p && l===fine && c===caso)[4]
    if (!mobile || !fine) { assert.deepEqual(dopo,primaRiga); continue }
    if (caso === 1) {
      assert(new Set(dopo).size > 10, 'trama appiattita sulla superficie')
    } else {
      assert(new Set(primaRiga).size > 10, 'la prova non riproduce il difetto')
      assert.equal(new Set(dopo).size,1,'la patina scorre ancora')
      console.log('Finezza',fine,caso===0?'moto e soste':'rotazione','colori e ruvidità distinti',new Set(primaRiga).size,'→ 1')
    }
  }
  console.log('Patina mobile stabile. Statici e livello senza patina invariati punto per punto.')
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const linux = process.platform === 'linux'
  const chrome = await puppeteer.launch({
    executablePath: process.env.CHROME || (linux ? '/usr/bin/chromium' : 'C:/Program Files/Google/Chrome/Application/chrome.exe'),
    headless:true, args: ['--enable-gpu','--ignore-gpu-blocklist',
      ...(linux ? ['--use-angle=swiftshader','--enable-unsafe-swiftshader',...(process.getuid()===0?['--no-sandbox']:[])] : ['--use-angle=' + (process.env.ANGOLO ?? 'default')])]
  })
  try { await verificaPatina(await chrome.newPage()) } finally { await chrome.close() }
}
