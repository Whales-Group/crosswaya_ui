import { copyFileSync, existsSync, mkdirSync } from 'node:fs'

const source = 'src/theme.css'
const destination = 'dist/theme.css'

if (!existsSync(source)) throw new Error(`Missing Tailwind theme source: ${source}`)
mkdirSync('dist', { recursive: true })
copyFileSync(source, destination)
