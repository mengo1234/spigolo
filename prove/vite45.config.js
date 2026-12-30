// Il server delle misure: come quello del gioco, ma non guarda i file, così si può lavorare mentre una prova gira.
import base from '../vite.config.js'
export default { ...base, server: { ...base.server, hmr: false, watch: null } }
