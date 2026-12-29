// Anteprima del muretto delle strade senza browser: node strumenti/anteprima-muro.mjs <cartella>
// Scrive il programma grafico (muro.frag, da dare a glslangValidator) e due viste in .ppm con lo stesso calcolo della profondità. Il giudizio resta alle foto in partita.
import { writeFileSync } from 'node:fs'
import * as THREE from 'three'
const lib = THREE.ShaderLib.standard
globalThis.document ??= { createElement: () => ({ width: 0, height: 0, getContext: () => new Proxy({}, { get: (_, k) => (k === 'createImageData' || k === 'getImageData' ? (w, h, a, b) => ({ data: new Uint8ClampedArray((a ?? w) * (b ?? h) * 4) }) : k.startsWith?.('create') ? () => ({ addColorStop() {} }) : () => {}), set: () => true }) }) }
const { sassi, materialiStrade } = await import('../src/strade.js'), cartella = process.argv[2]
const t0 = performance.now(), T = sassi(), I = T.image; console.log('mappa', I.width, I.height, (performance.now() - t0).toFixed(0), 'ms')
const s = { vertexShader: lib.vertexShader, fragmentShader: lib.fragmentShader, uniforms: {} }; materialiStrade().muro.onBeforeCompile(s)
const apri = (g) => g.replace(/^[ \t]*#include +<([\w\d./]+)>/gm, (_, k) => apri(THREE.ShaderChunk[k])), cicli = (g) => g.replace(/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g, (_, a, b, c) => { let o = ''; for (let i = +a; i < +b; i++) o += c.replace(/\[\s*i\s*\]/g, `[ ${i} ]`).replace(/UNROLLED_LOOP_INDEX/g, i); return o })
const numeri = (g) => g.replace(/NUM_DIR_LIGHTS/g, 1).replace(/NUM_\w+(LIGHTS|SHADOWS|MAPS\w*|COORDS|GRIDS|PLANES)/g, 0)
const testa = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp samplerCube; precision highp sampler3D; precision highp sampler2DArray;
#define STANDARD
#define USE_MAP
#define USE_COLOR
#define DOUBLE_SIDED
#define MAP_UV uv
#define varying in
#define texture2D texture
#define texture2DLodEXT textureLod
#define gl_FragColor pc_fragColor
#define OPAQUE
#define average media3
layout(location = 0) out highp vec4 pc_fragColor;
uniform mat4 viewMatrix; uniform vec3 cameraPosition; uniform bool isOrthographic; uniform float toneMappingExposure;
vec4 linearToOutputTexel( vec4 v ) { return v; }
`
writeFileSync(cartella + '/muro.frag', testa + cicli(numeri(apri(s.fragmentShader))))
// le viste: un muro alto 80 cm, di fronte a 1,2 m e di striscio come dalla strada
const W = 900, H = 600, D = I.data, leggi = (u, v, k) => { const x = (((u % 1) + 1) % 1) * I.width - 0.5, y = (((v % 1) + 1) % 1) * I.height - 0.5, i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, g = (p, q) => D[((((q % I.height) + I.height) % I.height) * I.width + ((p % I.width) + I.width) % I.width) * 4 + k] / 255; return (g(i, j) * (1 - a) + g(i + 1, j) * a) * (1 - b) + (g(i, j + 1) * (1 - a) + g(i + 1, j + 1) * a) * b }
const F = 0.055, sole = [-0.5, 0.62, 0.6]
for (const [nome, C, giro] of [['fronte', [1.5, 0.75, 1.25], 0], ['striscio', [0, 0.95, 0.75], 0.95]]) {
  const o = Buffer.alloc(W * H * 3)
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    let x = (i / W - 0.5) * 1.35, y = (0.5 - j / H) * 0.9 - 0.18, z = -1; [x, z] = [x * Math.cos(giro) - z * Math.sin(giro), x * Math.sin(giro) + z * Math.cos(giro)]
    let c = [150, 175, 215]; if (z < -0.02) { const t = C[2] / -z; let X = C[0] + x * t, Y = C[1] + y * t
      if (Y > 0.9) c = [150, 175, 215]; else if (Y < 0) c = [225, 230, 240]; else {
        const n = 30, dx = x / -z * F / n, dy = y / -z * F / n; let q = 1, h = leggi(X / 3.2, Y / 1.6, 3); for (let k = 0; k < n && h < q; k++) { q -= 1 / n; X += dx; Y += dy; h = leggi(X / 3.2, Y / 1.6, 3) }
        const e = 0.003, gx = (leggi((X + e) / 3.2, Y / 1.6, 3) - leggi((X - e) / 3.2, Y / 1.6, 3)) * F / (2 * e), gy = (leggi(X / 3.2, (Y + e) / 1.6, 3) - leggi(X / 3.2, (Y - e) / 1.6, 3)) * F / (2 * e), l = Math.hypot(gx, gy, 1)
        let om = 0; for (let k = 1; k <= 8; k++) { const a = k / 8 * (1 - h); om = Math.max(om, leggi((X + sole[0] / sole[2] * F * a) / 3.2, (Y + sole[1] / sole[2] * F * a) / 1.6, 3) - h - a) }
        const luce = Math.max(0, (-gx * sole[0] - gy * sole[1] + sole[2]) / l) * (1 - Math.min(1, om * 7) * 0.9) * 1.15 + 0.42, ao = 0.34 + 0.66 * Math.min(1, Math.max(0, (h - 0.1) / 0.45)); c = [0, 1, 2].map((k) => 255 * Math.min(1, (leggi(X / 3.2, Y / 1.6, k) ** 2.2 * luce * ao)) ** (1 / 2.2)) } }
    c.forEach((v, k) => { o[(j * W + i) * 3 + k] = v })
  }
  writeFileSync(`${cartella}/${nome}.ppm`, Buffer.concat([Buffer.from(`P6 ${W} ${H} 255\n`), o]))
}
