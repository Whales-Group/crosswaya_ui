import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
const required = [
  'dist/index.js',
  'dist/index.css',
  'dist/theme.css',
  'dist/types/index.d.ts',
]
const missing = required.filter(path => !existsSync(path))
if (missing.length) throw new Error(`Missing package output: ${missing.join(', ')}`)

const css = readFileSync('dist/index.css', 'utf8')
const theme = readFileSync('dist/theme.css', 'utf8')
if (!css.includes('.cw-button')) throw new Error('Component stylesheet is missing Button styles.')
if (!css.includes('--color-accent:') || !css.includes('--accent:')) {
  throw new Error('Component stylesheet is missing Crosswaya design tokens.')
}
if (!css.includes('.bg-surface{')) throw new Error('Component stylesheet is missing generated utilities used by UI components.')
if (css.includes('#app{')) throw new Error('Component stylesheet unexpectedly contains consumer app styles.')
if (!theme.includes('@theme {') || !theme.includes('--color-accent:')) {
  throw new Error('Tailwind theme export is missing its raw @theme declarations.')
}

const metadata = JSON.parse(readFileSync('package.json', 'utf8'))
for (const key of ['./style.css', './tokens.css', './theme.css']) {
  if (!metadata.exports[key]) throw new Error(`Missing package export ${key}.`)
}
for (const key of ['./style.css', './tokens.css', './theme.css']) {
  const outputPath = metadata.exports[key].replace(/^\.\//, '')
  if (!existsSync(outputPath)) throw new Error(`Package export ${key} points to missing output ${outputPath}.`)
}

const temp = join(tmpdir(), `crosswaya-ui-pack-${process.pid}`)
const cache = join(temp, 'npm-cache')
rmSync(temp, { recursive: true, force: true })
const packed = spawnSync('npm', ['pack', '--json', '--ignore-scripts', '--cache', cache, '--pack-destination', temp], { encoding: 'utf8' })
if (packed.status !== 0) throw new Error(packed.stderr || 'npm pack failed')
const tarball = JSON.parse(packed.stdout)[0]
const packedFiles = new Set(tarball.files.map(file => file.path))
for (const path of required) {
  if (!packedFiles.has(path)) throw new Error(`npm tarball is missing ${path}.`)
}
rmSync(temp, { recursive: true, force: true })
process.stdout.write(`Verified ${pkg.name}@${pkg.version} package outputs and npm tarball.\n`)
