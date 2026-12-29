import { cuoci } from './krampus-ricette.js'
import { GIRI, incidi } from './krampus-musica.js'
onmessage = ({ data: [nome, v] }) => { const y = GIRI.includes(nome) ? incidi(nome) : cuoci(nome, v); postMessage([nome, v, y], [y.buffer]) }
