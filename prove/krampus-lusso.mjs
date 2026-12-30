// node prove/krampus-lusso.mjs — il materiale del lusso del villone si infila tutto in quello delle case e, se c'è glslangValidator, il programma intero si compila (senza browser).
import * as THREE from 'three'
import { spawnSync } from 'node:child_process'
import { writeFileSync, rmSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import '../src/luce.js'
import { muratura } from '../src/disegni.js'
import { inverno } from '../src/ombre.js'
import { reggia, conStanza } from '../src/krampus-lusso.js'
import { conPiede, svelto } from '../src/krampus-maglie.js'
let male = 0; const vero = (ok, ...t) => { if (!ok) male++; console.log(ok ? 'ok ' : 'NO ', ...t) }
const avvisi = [], w0 = console.warn; console.warn = (...a) => { avvisi.push(a.join(' ')) }
const nuovo = () => ({ uniforms: {}, vertexShader: THREE.ShaderLib.physical.vertexShader, fragmentShader: THREE.ShaderLib.physical.fragmentShader })
const apri = (f) => { for (let k = 0; k < 9; k++) f = f.replace(/^[ \t]*#include +<([\w\d./]+)>/gm, (_, n) => THREE.ShaderChunk[n] ?? (() => { throw new Error('manca ' + n) })()); return f }
const giri = (f) => f.replace(/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g, (_, a, b, c) => { let q = ''; for (let i = +a; i < +b; i++) q += c.replace(/\[\s*i\s*\]/g, `[ ${i} ]`).replace(/UNROLLED_LOOP_INDEX/g, i); return q })
const LUCI = { NUM_DIR_LIGHTS: 1, NUM_SPOT_LIGHTS: 0, NUM_SPOT_LIGHT_MAPS: 0, NUM_SPOT_LIGHT_COORDS: 0, NUM_RECT_AREA_LIGHTS: 0, NUM_POINT_LIGHTS: 0, NUM_HEMI_LIGHTS: 1, NUM_DIR_LIGHT_SHADOWS: 1, NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS: 0, NUM_SPOT_LIGHT_SHADOWS: 0, NUM_POINT_LIGHT_SHADOWS: 0, NUM_SUN_LIGHTS: 0, NUM_SUN_LIGHT_SHADOWS: 0, NUM_CLIPPING_PLANES: 0, UNION_CLIPPING_PLANES: 0 }
const chiude = (f) => giri(Object.entries(LUCI).reduce((t, [k, v]) => t.replaceAll(new RegExp(`\\b${k}\\b`, 'g'), v), apri(f)))
const TESTA = `#version 300 es
#define varying in
layout(location = 0) out highp vec4 pc_fragColor;
#define gl_FragColor pc_fragColor
#define gl_FragDepthEXT gl_FragDepth
#define texture2D texture
#define textureCube texture
#define texture2DLodEXT textureLod
#define textureCubeLodEXT textureLod
precision highp float; precision highp int; precision highp sampler2D; precision highp samplerCube; precision highp sampler3D; precision highp sampler2DArray; precision highp sampler2DShadow; precision highp samplerCubeShadow; precision highp sampler2DArrayShadow;
#define average media_
#define STANDARD
#define USE_FOG
#define NUM_LIGHT_PROBE_GRIDS 0
#define FOG_EXP2
#define USE_ENVMAP
#define ENVMAP_TYPE_CUBE_UV
#define ENVMAP_MODE_REFLECTION
#define ENVMAP_BLENDING_NONE
#define CUBEUV_TEXEL_WIDTH 0.00130
#define CUBEUV_TEXEL_HEIGHT 0.00097
#define CUBEUV_MAX_MIP 8.0
#define USE_COLOR
#define USE_COLOR_ALPHA
#define USE_SHADOWMAP
#define SHADOWMAP_TYPE_PCF
#define OPAQUE
uniform mat4 viewMatrix; uniform vec3 cameraPosition; uniform bool isOrthographic;
#define TONE_MAPPING
${THREE.ShaderChunk.tonemapping_pars_fragment.replace(/#ifndef saturate[\s\S]*?#endif/, '#define saturate(a) clamp(a,0.0,1.0)')}
vec3 toneMapping( vec3 color ) { return CustomToneMapping( color ); }
${THREE.ShaderChunk.colorspace_pars_fragment}
vec4 linearToOutputTexel( vec4 value ) { return sRGBTransferOETF( value ); }
`
const dir = mkdtempSync(join(tmpdir(), 'lusso-')), prova = (nome, f) => {
  const p = join(dir, nome + '.frag'), t = TESTA + chiude(f); writeFileSync(p, t); const r = spawnSync('glslangValidator', [p], { encoding: 'utf8' }); if (r.error) { console.log('     glslangValidator non c\'è: la compilazione non si prova'); return }
  vero(r.status === 0, `${nome}: si compila`); if (r.status) { const E = r.stdout.split('\n').filter((l) => l.startsWith('ERROR')).slice(0, 14), L = t.split('\n'); for (const e of E) { const n = +(e.match(/:(\d+):/)?.[1] ?? 0); console.log('    ', e.replace(p, ''), '\n        ', (L[n - 1] ?? '').trim().slice(0, 260)) } }
}
const base = inverno(muratura(), true), Q = reggia(base), s0 = nuovo(), s1 = nuovo(); base.onBeforeCompile(s0); Q.onBeforeCompile(s1)
vero(!avvisi.some((a) => a.includes('senza lusso')) && s1.fragmentShader.includes('rgFinestra') && s1.fragmentShader.length > s0.fragmentShader.length + 9000, 'il lusso si infila tutto nel materiale delle case', avvisi[0] ?? '')
vero(Q.customProgramCacheKey() !== base.customProgramCacheKey(), 'è un programma a parte')
prova('case', s0.fragmentShader); prova('reggia', s1.fragmentShader)
{ const f = svelto(conPiede(s1.fragmentShader)); vero(!!f, 'anche nella versione svelta'); if (f) prova('reggia-svelta', f) }
{ const s = nuovo(); const { aggancia } = await import('../src/luce.js'), m = new THREE.MeshStandardMaterial(); m.userData.insieme = [1, 0]; conStanza({ value: new THREE.Matrix4() }, -0.08, 2.1, 2.2, 40)(s); aggancia(m, s); prova('tenda', s.fragmentShader) }
rmSync(dir, { recursive: true, force: true }); console.log(male ? male + ' da rifare' : 'tutto bene'); process.exit(male ? 1 : 0)
