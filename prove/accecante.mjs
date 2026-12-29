// L'accecante senza grafica: prende chi la guarda, non chi è di spalle o lontano o dietro il fumo; gli inseguitori perdono la vista e poi la riprendono. node prove/accecante.mjs
const { preso, accecaAgenti, ABBAGLIO } = await import('../src/abbaglio.js'), { Caccia } = await import('../src/inseguimento.js'), { VISTA } = await import('../src/vista-fumo.js')
let male = 0; const ok = (si, che, d = '') => { if (!si) male++; console.log(`${si ? 'ok ' : 'NO '} ${che}${d ? ' · ' + d : ''}`) }, l = { x: 0, y: 1.6, z: 0 }
const fronte = preso(l, 0, 1.6, 5, 0, -1), spalle = preso(l, 0, 1.6, 5, 0, 1); ok(fronte > 0.7 && spalle < 0.2 && spalle > 0, 'di fronte tanto, di spalle solo il riverbero', `${fronte.toFixed(2)} · ${spalle.toFixed(2)}`); ok(preso(l, 0, 1.6, 17, 0, -1) === 0, 'oltre i 16 m niente')
VISTA.copre = () => true; ok(preso(l, 0, 1.6, 5, 0, -1) === 0, 'dietro il fumo niente'); VISTA.copre = null
const K = new Caccia({ altezza: () => 0, coperto: () => 0, urto: () => null }, () => 0.5), d = { x: 0, z: -4 }, A = { tipo: 'sci', x: 0, z: 10, yaw: Math.PI }, D = { tipo: 'sci', x: 0, z: 30, yaw: Math.PI }; K.unita = [A, D]
ok(K.vista(A, d) && accecaAgenti(K, l) === 1 && !K.vista(A, d) && K.vista(D, d), 'l’agente vicino non ti vede più, quello lontano sì'); K.t += ABBAGLIO.cieca[1] + 0.1; ok(K.vista(A, d), 'poi ci vede di nuovo')
const { readFileSync } = await import('node:fs'), g = readFileSync(new URL('../src/granate.js', import.meta.url), 'utf8'), corpo = g.slice(g.indexOf('  lampeggia('), g.indexOf("  /** Lo scoppio.")); ok(!/travolto|ferito|cadi\(|colpisci/.test(corpo), 'non butta giù e non ferisce nessuno, protetti compresi')
console.log(male ? `${male} da sistemare` : 'tutto giusto'); process.exit(male ? 1 : 0)
