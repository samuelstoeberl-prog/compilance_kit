// Setzt das Datum der letzten automatischen Prüfung in src/data/meta.json (nur im Review-PR).
import { readFileSync, writeFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const p = resolve(dirname(fileURLToPath(import.meta.url)), '../src/data/meta.json')
const meta = JSON.parse(readFileSync(p, 'utf-8'))
meta.letzte_automatische_pruefung = new Date().toISOString().slice(0, 10)
writeFileSync(p, JSON.stringify(meta, null, 2) + '\n')
console.log(`meta.json: letzte_automatische_pruefung = ${meta.letzte_automatische_pruefung}`)
