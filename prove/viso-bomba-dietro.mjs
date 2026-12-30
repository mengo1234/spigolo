// Di spalle e col casco il viso di Bomba deve costare quasi zero; un taglio di camera sul viso lo riporta pieno nello stesso quadro. Senza grafica: node prove/viso-bomba-dietro.mjs
import * as T from 'three'
T.TextureLoader.prototype.loadAsync = async () => { const t = new T.Texture(); t.image = { width: 8, height: 8 }; return t }
await import('./giocatore-nodo.mjs')
const { Sciatore, posaIdeale } = await import('../src/sciatore.js'), { VisoBomba } = await import('../src/viso-bomba.js'); let male = 0; const ok = (v, che) => { if (!v) male++; console.log(v ? '  ok' : '  NO', che) }
const tu = new Sciatore('tu'); await tu.pronto; const B = await VisoBomba.nasce(tu); tu.applica({ ...posaIdeale(0), rotta: 0 }); tu.gruppo.updateMatrixWorld(true)
const o = tu.testa.localToWorld(new T.Vector3(0, -.05, -.06)), F = new T.Vector3(0, 0, -1).transformDirection(tu.testa.matrixWorld), c = new T.PerspectiveCamera(50, 1.78, .1, 100)
const guarda = (gradi, d) => { const a = Math.atan2(F.x, F.z) + gradi * Math.PI / 180; c.position.set(o.x + Math.sin(a) * d, o.y + .4, o.z + Math.cos(a) * d); c.lookAt(o); c.updateMatrixWorld(); B.passo(c); let t = 0, om = 0; const chi = []; for (const m of B.N.maglie) if (m.visible) { const n = Math.min(m.geometry.index.count, m.geometry.drawRange.count) / 3; t += n; if (m.castShadow) om += n; chi.push(m.name + ' ' + Math.round(n)) } console.log(`${gradi}° ${d} m: livello ${B.N.L}, triangoli ${Math.round(t)}, ombra ${Math.round(om)} · ${chi.join(', ')}`); return { t, om, chi: chi.join() } }
const viso = guarda(20, .9), gioco = guarda(175, 5.5); ok(gioco.t < viso.t * .12, 'di spalle col casco costa meno di un ottavo'); ok(!/occhio|bocca|ciglia/.test(gioco.chi), 'di spalle niente occhi né bocca')
const taglio = guarda(20, .9); ok(taglio.t === viso.t && taglio.om === viso.om, 'taglio di camera: pieno nello stesso quadro'); const lato = guarda(90, 5.5); ok(/occhio/.test(lato.chi), 'di lato gli occhi ci sono'); const vicino = guarda(175, 1); ok(vicino.t === viso.t, 'di spalle da vicino resta pieno')
tu.capo.forEach((x) => { x.visible = false }); tu.applica(tu.posa); const nudo = guarda(175, 5.5); ok(/capelli/.test(nudo.chi) && nudo.t > gioco.t * 1.5 && nudo.om === nudo.t, 'senza casco i capelli e la loro ombra tornano tutti')
console.log(male ? `non passa: ${male}` : 'passa'); process.exit(male ? 1 : 0)
