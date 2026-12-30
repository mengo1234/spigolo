// Fogli dello studio della gente ferma per il giro sui Mac: chi guida e chi lavora sui mezzi. Il gioco intero non serve. QUALI='slitta@1.5 gatto' per una parte sola
process.env.SOLO_DOPO ??= '1' // la figura vecchia è già fotografata: SOLO_DOPO= per rifarla
process.argv.splice(2, 99, process.env.USCITE ?? 'prove/uscite/ferma', ...(process.env.QUALI ?? 'auto:suv auto:compatta auto:carabinieri slitta gatto sceso auto:suv+ombra@1.5 auto:suv+sera@1.5 auto:suv+nero@1.5 slitta+sera@1.5 slitta+nero@1.5 gatto+sera@1.5 gatto+nero@1.5').split(' ')); await import('./ferma-studio.mjs')
