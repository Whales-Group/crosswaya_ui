import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'

function run(command, args, capture = false) {
  const result = spawnSync(command, args, {
    cwd: process.cwd(),
    encoding: 'utf8',
    stdio: capture ? ['ignore', 'pipe', 'pipe'] : 'inherit',
  })
  if (result.error) throw result.error
  if (result.status !== 0) {
    if (capture && result.stderr) process.stderr.write(result.stderr)
    process.exit(result.status ?? 1)
  }
  return capture ? result.stdout.trim() : ''
}

const current = JSON.parse(readFileSync('package.json', 'utf8')).version
const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(current)
if (!match) throw new Error('package.json must use an x.y.z version')

const requested = process.argv[2]
if (requested && !/^v?\d+\.\d+\.\d+$/.test(requested)) {
  throw new Error('Usage: npm run prep -- [x.y.z]. Omit the version to bump patch.')
}
const next = requested?.replace(/^v/, '') ?? `${match[1]}.${match[2]}.${Number(match[3]) + 1}`
const tag = `v${next}`

if (run('git', ['status', '--porcelain'], true)) {
  throw new Error('Commit or discard working tree changes before creating a release tag.')
}
if (run('git', ['tag', '--list', tag], true)) {
  throw new Error(`Tag ${tag} already exists.`)
}

run('npm', ['version', next, '--no-git-tag-version', '--ignore-scripts'])
run('npm', ['run', 'build'])
run('git', ['add', 'package.json', 'package-lock.json'])
run('git', ['commit', '-m', `Release ${tag}`])
run('git', ['tag', tag])
process.stdout.write(`Created ${tag}. Push the branch and tag when ready.\n`)
