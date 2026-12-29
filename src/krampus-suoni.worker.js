import { cuoci } from './krampus-ricette.js'
onmessage = ({ data: [nome, v] }) => { const y = cuoci(nome, v); postMessage([nome, v, y], [y.buffer]) }
