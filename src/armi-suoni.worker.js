// Il lavoratore che cuoce i suoni delle armi (src/armi-sintesi.js) fuori dal filo del gioco: riceve una ricetta, restituisce i campioni.
import { cuoci } from './armi-ricette.js'
self.onmessage = ({ data: { n, R, ricetta } }) => { const L = cuoci(R, ricetta); self.postMessage({ n, L }, L.map((y) => y.buffer)) }
