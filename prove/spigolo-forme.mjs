// Chi trattiene le forme in memoria: i dieci minuti di spigolo-unito, segnando dove nasce ogni forma che non viene buttata.
process.env.FORME = '1'; process.argv.splice(2, 9, 'dopo', 'dieci'); await import('./spigolo-unito.mjs')
