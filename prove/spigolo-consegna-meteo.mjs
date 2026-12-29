// Solo le scene del meteo rimaste al buio, a pagina fresca: nei giri 52539698839 e 52553905832 la scheda grafica del Mac si è persa arrivando alla Saxner.
process.env.SCENE ??= 'gente,schiarita,impianto,storia,banco'
await import('./spigolo-meteo.mjs')
